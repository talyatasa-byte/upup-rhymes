{
const $ = id => document.getElementById(id);
const st = $('st');
let K = 1; const BGSTRIP = 'img/wall-strip.png', FLOORC = '#2c6abb';
function fit(){ K = Math.min(innerWidth/1101, innerHeight/826); const ox = Math.round((innerWidth-1101*K)/2), oy = Math.round((innerHeight-826*K)/2); st.style.transform = `translate(${ox}px,${oy}px) scale(${K})`; document.body.style.background = `url(${BGSTRIP}) ${ox}px ${oy}px / ${2202*K}px ${826*K}px repeat-x, linear-gradient(${FLOORC},${FLOORC}) 0 ${oy + 824*K}px / 100% ${innerHeight}px no-repeat, #fff`; }
addEventListener('resize', fit); fit();

const IMG = {book:{src:'img/items/book.webp?v=202612271741',w:70,h:82},hook:{src:'img/items/hook.webp?v=202612271741',w:35,h:54},dish:{src:'img/items/dish.webp?v=202612271741',w:88,h:31},fish:{src:'img/items/fish.webp?v=202612271741',w:61,h:39},box:{src:'img/items/box.webp?v=202612271741',w:75,h:85},rake:{src:'img/items/rake.webp?v=202612271741',w:59,h:200},cake:{src:'img/items/cake.webp?v=202612271741',w:58,h:48},fox:{src:'img/items/fox.webp?v=202612271741',w:47,h:78}};
const PAIRS = [
  { a: 'cat', b: 'hat', no: 'fish', own: true },
  { a: 'dish', b: 'fish', no: 'cake', slot: [724, 345] }   /* the dish lies on his right glove */,
  { a: 'rake', b: 'cake', no: 'box', slot: [460, 268] },   /* the rake comes first, the cake lands on top of it */
  { a: 'box', b: 'fox', no: 'hook', slot: [462, 512] },
  { a: 'book', b: 'hook', no: 'rake', slot: [688, 476] } ];
const HATTOP = [601, 200];
/* what the recogniser often writes when a child (with an Israeli accent) says the word */
const ACCEPT = { fish:['fish','fishes','fist','fit','fresh','feesh','fiche','phish'], rake:['rake','rakes','rack','wreck','rick','rate','raid','race'], fox:['fox','foxes','foxs','fax','faxes','folks','fogs','fog','fucks','fuck','fux','vox','focks','fock','fawks','faux','fuchs','fooks','fork','forks','fokes','fos','fogs','socks','facts','fx','fxs','fs','f'],
  hook:['hook','hooks','hooked','hug','huck','hulk','hood','hoop','huk','hok','hawk','hoke','hoek','look','looks','cook','took','hoot','hoof','whoop','who','hooke','hooker','hope','hopes','hop','hole','hold','hull','huge','hugh','hoods','hooky','hookah','hock','hockey','hawks','huh','uk','ok','oak','hoke','whoa','hooch','hoo'], cat:['cat','cats','kat','cut','kit'], dish:['dish','dishes','this','deesh','dis','ditch','dash','fish dish','tish','diss'], cake:['cake','cakes','kate','keck','kick','cave','case','gate','cape','cak','caked'],
  box:['box','boxes','bocks','bucks','backs','pox'], book:['book','books','buck'], hat:['hat','hats','that','hut','hot','had','haat','hatt','head'] };
/* fuzzy match: a heard word counts for the option it is clearly closest to (never for the cat's own question word) */
function lev(a, b){ const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1)); return d[m][n]; }
function nearest(w, opts, avoid, right){
  if (!w) return null;
  /* hook is hard for the recogniser: in its round anything starting with an h- or wh- sound (and not rake) counts */
  if (right === 'hook' && opts.includes('hook') && /^(h[aeiouwy]|wh|oo)/.test(w) && !(ACCEPT.rake || []).includes(w)) return 'hook'; let best = null, bd = 1;
  for (const c of [...opts, avoid]) for (const v of (ACCEPT[c] || [c])) { const d = v === w ? 0 : lev(w, v) / Math.max(w.length, v.length); if (d < bd) { bd = d; best = c; } }
  if (!best || best === avoid) return null;
  if (bd === 0) return best;
  /* soft or half-heard speech: a word one sound away from the right answer still counts (fsh, cak, fishy...) */
  if (best === right && w.length >= 4 && bd <= .25) return best;
  return (w.length >= 5 && bd <= .2) ? best : null; }
let round = 0, playing = false, waiting = false, mode = 'click', choice = [], T0 = performance.now(), wob = 1;

/* her pick: Microsoft Mark (US English) in the "playful cat" style; elsewhere the default US voice */
try { speechSynthesis.getVoices(); } catch(e) {}
let catQuietAt = 0;   /* when the cat last stopped talking: the microphone ignores what it hears while he talks and just after */
function catTalking(){ return speechSynthesis.speaking || performance.now() - catQuietAt < 900; }
function speak(w, done){ try { const u = catVoice(new SpeechSynthesisUtterance(w)); let ok = false; const f = () => { if (!ok) { ok = true; done && done(); } }; u.onend = () => { catQuietAt = performance.now(); f(); }; catQuietAt = performance.now() + 60000; speechSynthesis.cancel(); speechSynthesis.speak(u); setTimeout(() => { if (catQuietAt > performance.now()) catQuietAt = performance.now(); f(); }, 700 + w.length*90); } catch(e) { catQuietAt = 0; done && done(); } }
function sfx(t, x, y){ const d = document.createElement('div'); d.className = 'sfx'; d.style.left = x+'px'; d.style.top = y+'px'; d.innerHTML = [...t].map((c,i) => `<b style="transform:rotate(${i%2?8:-8}deg) translateY(${(i%3)*6-6}px)">${c}</b>`).join(''); st.appendChild(d); setTimeout(() => d.remove(), 1250); }
function dots(){ $('dots').innerHTML = PAIRS.map((_, i) => `<i class="${i < round ? 'on' : ''}"></i>`).join(''); }

/* ---- things fall from above and land on him ---- */
/* where a thing rests on the one under it: the fish lies IN the dish, the cake sits on the rake's teeth */
const BASE = {};
const SINK = { fish: 10, cake: 2, fox: 13 };   /* how far a thing settles into the one under it (the cake sits just on the rake, the fox down on the box) */
function restOn(bn, by, bh, tn, th){
  const surf = bn === 'dish' ? by - bh*0.08 : bn === 'rake' ? by - bh/2 + 12 : by - bh/2 + 4;
  return surf - th/2 + (SINK[tn] || 4);
}
function drop(name, xy, level, parent, pi, done){
  const el = document.createElement('div'); el.className = 'it';
  const im = IMG[name];
  if (im) { el.innerHTML = `<img src="${im.src}" alt="" style="width:100%;height:100%;display:block">`; el.style.width = im.w+'px'; el.style.height = im.h+'px'; el.style.margin = `${-im.h/2}px 0 0 ${-im.w/2}px`; }
    el.dataset.pi = pi; el.dataset.lv = level;
  const OFF = { rake: [-3, 40] }[name] || [0, 0];   /* the rake's handle runs through his left glove, as if he holds it */
  let x = xy[0] + OFF[0], y = xy[1] + OFF[1];
  const h = im ? im.h : 60; el.dataset.h = h; el.dataset.nm = name;
  if (level === 0) BASE[pi] = { x, y, h, name };
  else if (BASE[pi]) { const b = BASE[pi]; x = b.x; y = restOn(b.name, b.y, b.h, name, h); }
  else y -= level*58;
  el.style.left = x+'px'; el.style.top = (y - 760)+'px';
  el.style.transition = 'top .8s cubic-bezier(.5,0,.55,1.22), transform .5s cubic-bezier(.3,1.6,.5,1)';
  (parent || $('items')).appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.style.top = y+'px'));
  setTimeout(() => { el.style.transform = `rotate(${(Math.random()-.5)*12}deg)`; hop(); done && done(); }, 820);
}
let hopT = -10, hatOn = 0;
const HATLAND = { x: 3.84, y: 36.8, r: 0 };
let lastBop = 0;
function hop(quiet){ hopT = performance.now(); if (!quiet && hopT - lastBop > 140) { lastBop = hopT; try { window.FX && FX.play('bounce'); } catch(e) {} } }
/* sound and options from the site (shared/fx.js); silent and unchanged without it */
const PLAY = (n, a) => { try { window.FX && FX.play(n, a); } catch(e) {} }, OPT = (k, d) => window.FX ? FX.opt(k) : d;
let CARDS = OPT('cards', '1');
/* her boxes: where each word sits (centre, in % of the screen) and how big; DEV ✎ מילים lets her drag and resize them */
const CLAY0 = { c0: { x: 31, y: 50, s: 1 }, c1: { x: 69, y: 50, s: 1 } };   /* closer to the cat, after her note */
const CLAYKEY = 'cardLayout2';
function clay(){ try { return JSON.parse(localStorage.getItem(CLAYKEY) || 'null') || CLAY0; } catch(e) { return CLAY0; } }
function applyClay(L){ for (const c of ['c0', 'c1']) { const v = L[c] || CLAY0[c], el = $(c); el.style.setProperty('--x', v.x + 'vw'); el.style.setProperty('--y', v.y + 'vh'); el.style.setProperty('--s', v.s); } }
const cardsHome = $('cards').parentNode, cardsNext = $('cards').nextSibling;
function setCards(v){ CARDS = v; const H = document.documentElement; [...H.classList].filter(c => /^cards-/.test(c)).forEach(c => H.classList.remove(c)); H.classList.add('cards-' + v);
  if (v === '4' || v === '5' || v === '6') { document.body.appendChild($('cards')); applyClay(clay()); } else if ($('cards').parentNode !== cardsHome) cardsHome.insertBefore($('cards'), cardsNext); }
setCards(CARDS);
try { window.FX && FX.on((k, v) => { if (k === 'cards') setCards(v); }); } catch(e) {}   /* the panel changes it at once */
{
  const bar = document.createElement('div'); bar.id = 'cedit';
  bar.innerHTML = '<button data-a="edit">✎ מילים</button><button data-a="save">שמירה</button><button data-a="copy">העתקת מיקומים</button><button data-a="reset">איפוס</button>';
  document.body.appendChild(bar);
  let editing = false, drag = null, shown = '';
  const read = () => { const L = {}; for (const c of ['c0', 'c1']) { const el = $(c); L[c] = { x: +parseFloat(el.style.getPropertyValue('--x')).toFixed(2), y: +parseFloat(el.style.getPropertyValue('--y')).toFixed(2), s: +(+el.style.getPropertyValue('--s') || 1).toFixed(3) }; } return L; };
  bar.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; ev.stopPropagation(); const a = b.dataset.a;
    if (a === 'edit') { editing = !editing; b.classList.toggle('on', editing); $('cards').classList.toggle('editing', editing);
      if (editing) { shown = $('cards').style.display; $('cards').style.display = 'block'; if (!$('c0').textContent) { $('c0').textContent = 'fish'; $('c1').textContent = 'hook'; } }
      else $('cards').style.display = shown; }
    if (a === 'save') { try { localStorage.setItem(CLAYKEY, JSON.stringify(read())); } catch(e) {} b.textContent = 'נשמר ✓'; setTimeout(() => b.textContent = 'שמירה', 1200); }
    if (a === 'copy') { const tx = JSON.stringify(read()); (navigator.clipboard ? navigator.clipboard.writeText(tx) : Promise.reject()).then(() => { b.textContent = 'הועתק ✓'; }, () => prompt('העתיקי:', tx)); setTimeout(() => b.textContent = 'העתקת מיקומים', 1500); }
    if (a === 'reset') { try { localStorage.removeItem(CLAYKEY); } catch(e) {} applyClay(CLAY0); } });
  for (const c of ['c0', 'c1']) { const el = $(c);
    el.addEventListener('pointerdown', ev => { if (!editing) return; ev.preventDefault(); ev.stopImmediatePropagation(); el.setPointerCapture(ev.pointerId); drag = { el, x: ev.clientX, y: ev.clientY }; }, true);
    el.addEventListener('pointermove', ev => { if (!drag || drag.el !== el) return; const dx = (ev.clientX - drag.x)/innerWidth*100, dy = (ev.clientY - drag.y)/innerHeight*100; drag.x = ev.clientX; drag.y = ev.clientY;
      el.style.setProperty('--x', (parseFloat(el.style.getPropertyValue('--x')) + dx) + 'vw'); el.style.setProperty('--y', (parseFloat(el.style.getPropertyValue('--y')) + dy) + 'vh'); });
    el.addEventListener('pointerup', () => { drag = null; });
    el.addEventListener('click', ev => { if (editing) ev.stopImmediatePropagation(); }, true);
    el.addEventListener('wheel', ev => { if (!editing) return; ev.preventDefault(); const s0 = +el.style.getPropertyValue('--s') || 1; el.style.setProperty('--s', Math.max(.3, Math.min(3, s0*(ev.deltaY < 0 ? 1.05 : 1/1.05)))); }, { passive: false }); } }

function nextRound(){
  const r = PAIRS[round];
  $('cards').style.display = 'none'; $('ask').style.display = 'none'; $('heard').textContent = '';
  const ask = () => speak(r.a, () => {
    choice = Math.random() < .5 ? [r.b, r.no] : [r.no, r.b];
    $('c0').textContent = choice[0]; $('c1').textContent = choice[1];
    for (const c of ['c0','c1']) $(c).className = 'card' + (mode === 'click' || DEV_CLICK ? ' click' : '');
    $('cards').style.display = 'flex'; $('ask').style.display = 'flex';
    $('ask').innerHTML = (mode === 'mic' ? `<span class="sv">אמרו בקול:</span>&nbsp;מה מתחרז עם <b dir="ltr">${r.a}</b>?` : `לחצו על המילה שמתחרזת עם <b dir="ltr">${r.a}</b>`) + `<svg class="wv l" viewBox="0 0 46 60" aria-hidden="true"><path d="M6 22 Q12 30 6 38"/><path d="M17 14 Q27 30 17 46"/><path d="M28 6 Q42 30 28 54"/></svg><svg class="wv r" viewBox="0 0 46 60" aria-hidden="true"><path d="M6 22 Q12 30 6 38"/><path d="M17 14 Q27 30 17 46"/><path d="M28 6 Q42 30 28 54"/></svg>`;
    waiting = true;
    if (mode === 'mic') { startListen(); vuShow(true);
      const t = performance.now(); let early = null; for (const [ts, w] of recent) if (t - ts < 1500) { const c = nearest(w, choice, r.a, r.b); if (c) early = c; }
      recent.length = 0; if (early) setTimeout(() => judge(early), 150); }
  });
  if (r.own) { hop(); setTimeout(ask, 400); }
  else drop(r.a, r.slot, 0, null, round, ask);
}
function judge(word){
  if (!waiting) return;
  const r = PAIRS[round];
  const okIdx = choice.indexOf(r.b);
  if (word === r.b) {
    waiting = false;
    $('c' + okIdx).classList.add('good');
    PLAY('win'); speak(`${r.a}, ${r.b}!`);
    setTimeout(() => {
      $('cards').style.display = 'none'; $('ask').style.display = 'none';
      const land = () => {
        const p = r.own ? [600, 250] : [r.slot[0], r.slot[1] - 58];
        sfx('PLOP!', p[0] - 110, p[1] - 120);
        round++; dots(); wob += .9;
        setTimeout(() => { if (round >= PAIRS.length) finale(); else setTimeout(nextRound, 600); }, 900);
      };
      if (r.own) { hatOn = performance.now(); setTimeout(() => { hop(); land(); }, 520); } else drop(r.b, r.slot, 1, null, round, land);
    }, 700);
  } else if (word === r.no) {
    $('c' + (1 - okIdx)).classList.remove('bad'); void $('c0').offsetWidth; $('c' + (1 - okIdx)).classList.add('bad');
    sfx('BUMP!', 430, 560); wob += .4; PLAY('oops');
  }
}
/* DEV ONLY: clicking a word counts as saying it, for quick editing. Set DEV_CLICK to false (or delete these two lines) before submitting */
const DEV_CLICK = window.DEV;   /* ?dev: click a word instead of saying it */
for (const c of ['c0','c1']) $(c).addEventListener('click', () => { if (mode === 'click' || DEV_CLICK) judge($(c).textContent); });

/* ---- reading aloud ---- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, listening = false; const recent = [];
/* ONE recogniser for the whole game: approved once, it keeps listening from word to word (no new prompt each round);
   between rounds it simply ignores what it hears */
function startListen(){
  if (!SR) return toClick('הדפדפן לא מזהה דיבור כאן');
  listening = true;
  if (rec) return;
  try {
    rec = new SR(); rec.lang = 'en-US'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 5;
    rec.onstart = () => $('mic').classList.add('on');
    rec.onresult = e => {
      const words = [];
      for (let i = e.resultIndex; i < e.results.length; i++) for (let j = 0; j < e.results[i].length; j++) words.push(...e.results[i][j].transcript.toLowerCase().split(/\s+/).map(w => /^f\*+/.test(w) ? 'fox' : w.replace(/[^a-z]/g, '')));
      if (catTalking()) return;
      const now = performance.now(); words.filter(Boolean).forEach(w => recent.push([now, w])); while (recent.length > 20) recent.shift();
      if (!waiting) return;
      const r = PAIRS[round];
      /* the answer counts the moment it shows up, even as a half-finished (interim) guess; the last word said wins */
      let hit = null; for (const w of words) { const c = nearest(w, choice, r.a, r.b); if (c === r.b) { hit = c; break; } if (c) hit = c; }
      if (hit) judge(hit);

    };
    rec.onerror = ev => { if (['not-allowed','service-not-allowed','audio-capture'].includes(ev.error)) { listening = false; $('heard').textContent = 'המיקרופון לא נפתח. אשרו מיקרופון ונסו שוב'; } };
    rec.onend = () => { $('mic').classList.remove('on'); if (listening) setTimeout(() => { listening && recGo(); }, 30); };
    recGo();
  } catch(e) { $('heard').textContent = 'המיקרופון לא נפתח כאן'; }
}
/* the recogniser listens to the microphone track the site already has (approved once), so the browser never asks again;
   where start(track) is not supported it falls back to the plain start() */
let recTrack = null, boostTrack = null;
/* a quiet, normal voice is made louder (gain + a soft limiter) before the recogniser hears it */
function boosted(t){
  if (boostTrack && boostTrack.readyState === 'live') return boostTrack;
  try {
    const host = (parent !== window && parent.AudioContext) ? parent : window;
    const ctx = new (host.AudioContext || host.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
    const src = ctx.createMediaStreamSource(new MediaStream([t])), g = ctx.createGain(); g.gain.value = 2.4;
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -14; lim.knee.value = 8; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .15;
    const out = ctx.createMediaStreamDestination(); src.connect(g).connect(lim).connect(out);
    boostTrack = out.stream.getAudioTracks()[0] || null; return boostTrack || t;
  } catch(e) { return t; }
}
async function recGo(){
  try { if (!recTrack || recTrack.readyState !== 'live') { const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); recTrack = s.getAudioTracks()[0] || null; } } catch(e) {}
  if (!rec || !listening) return;
  try { if (recTrack) { rec.start(boosted(recTrack)); return; } } catch(e) { if (e && e.name === 'InvalidStateError') return; }
  try { if (recTrack) { rec.start(recTrack); return; } } catch(e) { if (e && e.name === 'InvalidStateError') return; }
  try { rec.start(); } catch(e) {}
}
function stopListen(){ listening = false; vuShow(false); try { rec && rec.abort(); } catch(e) {} rec = null; $('mic').classList.remove('on'); }
function toClick(msg){ mode = 'click'; stopListen(); $('mic').style.display = 'none'; for (const c of ['c0','c1']) $(c).classList.add('click'); $('heard').textContent = msg; }


/* ---- the voice meter: hat stripes on the side, rising with the child's voice ---- */
/* which "say it out loud" look (1 grow, 2 waves, 3 jumping words); DEV picker bottom-right, remembered */
let VSTYLE = '4'; try { VSTYLE = new URLSearchParams(location.search).get('voice') || localStorage.getItem('voiceStyle4') || '4'; } catch(e) {}   /* her pick: 4, the pulsing words */
addEventListener('DOMContentLoaded', () => {});
(function(){ const d = document.createElement('div'); d.id = 'vpick'; d.innerHTML = 'קול: <button>1</button><button>2</button><button>3</button><button>4</button>';
  document.body.appendChild(d);
  const mark = () => d.querySelectorAll('button').forEach(b => b.classList.toggle('cur', b.textContent === VSTYLE)); mark();
  d.querySelectorAll('button').forEach(b => b.addEventListener('click', ev => { ev.stopPropagation(); VSTYLE = b.textContent; try { localStorage.setItem('voiceStyle4', VSTYLE); } catch(e) {} mark(); })); })();
const VUN = 14; $('vu').innerHTML = '<i></i>'.repeat(VUN);
let vuAn = null, vuBuf = null, vuLv = 0, vuTried = false;
async function vuStart(){
  if (vuTried) return; vuTried = true;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const host = (parent !== window && parent.AudioContext) ? parent : window;
    const ctx = new (host.AudioContext || host.webkitAudioContext)();
    if (ctx.state === 'suspended') { try { await ctx.resume(); } catch(e) {} addEventListener('pointerdown', () => ctx.resume(), { once: true }); }
    const src = ctx.createMediaStreamSource(stream); vuAn = ctx.createAnalyser(); vuAn.fftSize = 1024; src.connect(vuAn);
    vuBuf = new Float32Array(vuAn.fftSize);
  } catch(e) { vuAn = null; }
}
function vuShow(on){ $('vu').classList.toggle('show', on); if (on) vuStart(); }
(function vuTick(){
  let lv = 0;
  if (vuAn) { vuAn.getFloatTimeDomainData(vuBuf); let r = 0; for (const v of vuBuf) r += v*v; r = Math.sqrt(r/vuBuf.length); lv = Math.min(1, Math.max(0, (r - .012) * 9)); }
  vuLv = lv > vuLv ? vuLv + (lv - vuLv)*.6 : vuLv*.9;
  const n = Math.round(vuLv * VUN), bars = $('vu').children, idle = n === 0 && $('vu').classList.contains('show');
  for (let i = 0; i < VUN; i++) { bars[i].classList.toggle('on', i < n); bars[i].classList.toggle('breathe', idle && i < 2); }
  $('vu').classList.toggle('loud', n >= VUN - 1);
  const A = $('ask'); A.dataset.v = VSTYLE; A.style.setProperty('--lv', vuLv.toFixed(3)); A.classList.toggle('quiet', vuLv < .08 && waiting);
  const k = vuLv > .55 ? 3 : vuLv > .28 ? 2 : vuLv > .08 ? 1 : 0;
  A.querySelectorAll('.wv').forEach(w => [...w.children].forEach((p, j) => p.classList.toggle('on', j < k)));
  requestAnimationFrame(vuTick);
})();

/* ---- the wobble and the hop ---- */
(function tick(now){
  const t = (now - T0)/1000;
  if (playing) {
    const h = Math.max(0, 1 - (now - hopT)/450);
    const up = Math.sin(h*Math.PI) * -26 + Math.abs(Math.sin(t*2.6)) * -5;
    $('cat').style.transform = `translateY(${up}px) rotate(${Math.sin(t*2.2)*wob}deg)`;
    $('ballw').style.transform = `scale(${1 + (up > -3 ? .04 : 0)}, ${1 - (up > -3 ? .05 : 0)}) rotate(${Math.sin(t*1.5)*3}deg)`;
    const hw = $('hatw');
    if (!hatOn) { hw.style.visibility = 'hidden'; }
    else {
      hw.style.visibility = 'visible';
      const f = Math.min(1, (now - hatOn)/700), y0 = -560;
      let y;
      if (f < .72) { const g = f/.72; y = y0 + (HATLAND.y - y0)*g*g; }
      else { const g = (f - .72)/.28; y = HATLAND.y - Math.sin(g*Math.PI)*14; }
      const r = f < .72 ? 25 - (25 - HATLAND.r)*(f/.72) : HATLAND.r;
      hw.style.transform = `translate(${HATLAND.x}px,${y}px) rotate(${r}deg)`;
    }
  }
  requestAnimationFrame(tick);
})(performance.now());

/* ---- the ending: he did it. calm down, set everything on the floor, hop off ---- */
function finale(){
  $('cards').style.display = 'none'; $('ask').style.display = 'none'; $('heard').textContent = ''; $('heard').style.display = 'none'; stopListen();
  setTimeout(() => {
    $('say').classList.add('on'); speak('Look at me!'); PLAY('win');
    let n = 0; const hops = setInterval(() => { hop(); if (++n >= 6) clearInterval(hops); }, 520); hop();
    setTimeout(() => { $('say').classList.remove('on'); calmDown(); }, 3400);
  }, 500);
}
/* the way out of stage 1: after TA-DA he gives one big hop on the floor, and as he lands the blue floor rises and fills the screen;
   game 2's sky is the same blue, so the site simply carries on in it (no "stage done" card) */
const FLOOR_BLUE = FLOORC || '#2C6ABB';
function floodOut(){
  if (OPT('drop', '1') === '5' || OPT('drop', '1') === '6') return machineRun();
  $('say').classList.remove('on');
  $('cat').animate([
    { transform: 'translate(-250px,86px) rotate(0deg)' },
    { transform: 'translate(-250px,96px) rotate(0deg) scaleY(.9)', offset: .15 },
    { transform: 'translate(-250px,-70px) rotate(-4deg)', offset: .55 },
    { transform: 'translate(-250px,98px) rotate(0deg) scaleY(.9)', offset: .9 },
    { transform: 'translate(-250px,86px) rotate(0deg)' } ], { duration: 900, easing: 'ease-in-out', fill: 'forwards' });
  setTimeout(() => { sfx('BOING!', 260, 480); PLAY('bounce'); }, 120);
  setTimeout(liftOff, 150);
}
/* option "המכונה של החתול" (drop 5): her machine drives in and shoves everything off the floor, the cat jumps in and sits, and off they go; then the rise */
const MACHINE = { src: 'img/machine.webp?v=202612271741', front: 'img/machine-front.webp?v=202612271741', w: 678, h: 460, y: 346, stop: 380, enter: 1500, jump: 750, exit: 1000,
  seat: { x: 402, y: -126, s: 1 }, pile: { x: 10, y: 330, w: 150, h: 80 }, itemScale: .7, ballScale: .55, ballAt: { x: 78, y: 428 } };   /* her lab settings, 27.12 */
function machineRun(){
  $('say').classList.remove('on');
  const sp = ms => window.FX ? FX.sp(ms) : ms;
  /* her machine in two layers: the back, then the cat, then the red front with the scoop (the cat sits inside, from the white–red line down) */
  const lay = (id, src, z) => { const d = document.createElement('div'); d.id = id;
    d.style.cssText = `position:absolute;left:0;top:0;width:${MACHINE.w}px;height:${MACHINE.h}px;z-index:${z};will-change:transform`;
    d.innerHTML = `<img src="${src}" alt="" style="position:absolute;left:0;top:0;width:100%;height:100%;display:block">`; st.appendChild(d); return d; };
  const m = lay('machine', MACHINE.src, 40), mf = lay('machinef', MACHINE.front, 42);
  mf.firstElementChild.style.zIndex = 1;
  const pile = document.createElement('div'); pile.style.cssText = 'position:absolute;left:0;top:0;z-index:3'; mf.appendChild(pile);
  const setM = (x, y) => { m.style.transform = mf.style.transform = `translate(${x}px,${y}px)`; };
  setM(1140, MACHINE.y);
  const cat = $('cat'); cat.style.zIndex = 43;   /* standing on the floor: in front of the whole machine */
  const ENTER = sp(MACHINE.enter), JUMP = sp(MACHINE.jump), EXIT = sp(MACHINE.exit), P = MACHINE.pile;
  /* drive in; whatever the scoop reaches hops into it and piles up (her lab settings) */
  const sr0 = st.getBoundingClientRect(), K0 = sr0.width/st.offsetWidth;
  const box = el => { const r = el.getBoundingClientRect(); return { x: (r.left - sr0.left)/K0, y: (r.top - sr0.top)/K0, w: r.width/K0, h: r.height/K0 }; };
  const ballImg = $('ballw').querySelector('img') || $('ballw').firstElementChild;
  const its = [...document.querySelectorAll('.it')].map(el => ({ el, b: box(el) }));
  if (ballImg) its.push({ el: ballImg, b: box(ballImg), ball: true });
  let k = 0, curX = 1140;
  function collect(o){
    o.got = true; const { w, h, x: sx, y: sy } = o.b, s = o.ball ? MACHINE.ballScale : MACHINE.itemScale;
    const cols = Math.max(1, Math.floor(P.w/(45*MACHINE.itemScale))), c = k % cols, r = Math.floor(k/cols);
    const to = { x: P.x + (c + .5)*P.w/cols - w*s/2 + (Math.random() - .5)*10, y: P.y + P.h - h*s - r*34*MACHINE.itemScale + (Math.random() - .5)*8, a: (Math.random() - .5)*40 };
    if (o.ball) { to.x = MACHINE.ballAt.x - w*s/2; to.y = MACHINE.ballAt.y - h*s; to.a = 0; }   /* the ball shrinks a little and sits down inside the scoop, behind its front lip */   /* the ball sits down inside the scoop, behind its front lip */
    const e = o.el.cloneNode(true); e.removeAttribute('id');
    e.style.cssText = `position:absolute;left:${to.x}px;top:${to.y}px;width:${w}px;height:${h}px;margin:0;transition:none;transform-origin:0 0;z-index:${o.ball ? 0 : 3 + k++}`;
    (o.ball ? mf : pile).appendChild(e);
    (o.ball ? $('ballw') : o.el).style.visibility = 'hidden';
    if (o.ball) { const sh = document.querySelector('#rig > .sp'); sh && sh.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }); }
    const fx = sx - curX, fy = sy - MACHINE.y;   /* where it is now, seen from the machine */
    e.animate([{ transform: `translate(${fx - to.x}px,${fy - to.y}px)` }, { transform: `translate(${(fx - to.x)/2}px,${(fy - to.y)/2 - 60}px) rotate(${to.a/2}deg) scale(${(1 + s)/2})`, offset: .5 },
      { transform: `rotate(${to.a}deg) scale(${s})` }], { duration: sp(380), easing: 'ease-out', fill: 'forwards' });
    PLAY(o.ball ? 'bounce' : 'tidy');
  }
  PLAY('motor', ENTER);
  const t0 = performance.now(), x0 = 1140, x1 = MACHINE.stop;
  (function drive(now){
    const u = Math.min(1, (now - t0)/ENTER), e = 1 - Math.pow(1 - u, 3), x = x0 + (x1 - x0)*e; curX = x;
    setM(x, MACHINE.y + Math.sin(now/45)*2);   /* a little engine shake */
    its.forEach(o => { if (!o.got && x + P.x + P.w*.5 <= o.b.x + o.b.w/2) collect(o); });
    if (u < 1) requestAnimationFrame(drive); else seat();
  })(t0);
  /* the cat jumps in and sits inside, behind the red front */
  function seat(){
    setM(x1, MACHINE.y);
    const tx = x1 + MACHINE.seat.x - 432, ty = MACHINE.y + MACHINE.seat.y - 191, S = MACHINE.seat.s || 1;
    const a = cat.animate([{ transform: 'translate(-250px,86px)' }, { transform: `translate(${(-250 + tx)/2}px,${Math.min(86, ty) - 200}px) rotate(8deg)`, offset: .5 }, { transform: `translate(${tx}px,${ty}px) scale(${S})` }],
      { duration: JUMP, easing: 'ease-in-out', fill: 'forwards' });
    setTimeout(() => { sfx('BOING!', 330, 470); PLAY('bounce'); }, 60);
    setTimeout(() => { cat.style.zIndex = 41;   /* he's in: now the red front hides him from the line down */
      [m, mf].forEach(el => el.animate([{ translate: '0 0' }, { translate: '0 8px' }, { translate: '0 0' }], { duration: 220 })); PLAY('land'); }, JUMP - 30);
    setTimeout(() => drive2(tx, ty, S), JUMP + sp(250));
  }
  /* and off they go, out to the left, with the cat and the full scoop */
  function drive2(tx, ty, S){
    PLAY('motor', EXIT); PLAY('whoosh', EXIT);
    const sr = st.getBoundingClientRect(), margin = sr.left/(sr.width/st.offsetWidth);   /* the screen can be wider than the stage */
    const X2 = -margin - Math.max(MACHINE.w, MACHINE.seat.x + 340) - 80, ez = 'cubic-bezier(.5,0,.9,.6)';   /* far enough that the cat and the machine are both gone */
    [m, mf].forEach(el => el.animate([{ transform: `translate(${x1}px,${MACHINE.y}px)` }, { transform: `translate(${X2}px,${MACHINE.y}px)` }], { duration: EXIT, easing: ez, fill: 'forwards' }));
    cat.animate([{ transform: `translate(${tx}px,${ty}px) scale(${S})` }, { transform: `translate(${tx + X2 - x1}px,${ty}px) scale(${S})` }], { duration: EXIT, easing: ez, fill: 'forwards' });
    setTimeout(OPT('drop', '1') === '6' ? boxRun : liftOff, OPT('drop', '1') === '6' ? EXIT + sp(150) : EXIT*.6);   /* the box only once they've driven right out */
  }
}
/* option 6: her big red box drops from the sky, lands with a bump, and the site opens its door and flies us through into the kites' sky */
const BOX = { frame: 'img/box-frame2.webp?v=202612271741', door: 'img/box-door2.webp?v=202612271741', hook: 'img/box-hook2.webp?v=202612271741', open: 'img/box-open.webp?v=202612271741', hole: [[0.0934, 0.1461], [0.0913, 0.3745], [0.0851, 0.4195], [0.083, 0.5543], [0.0851, 0.8464], [0.2718, 0.8502], [0.3008, 0.8446], [0.4336, 0.8408], [0.5622, 0.8502], [0.7075, 0.8502], [0.7386, 0.8539], [0.8402, 0.8521], [0.8402, 0.8258], [0.8237, 0.6592], [0.8216, 0.485], [0.8154, 0.4419], [0.8154, 0.3127], [0.8237, 0.1404], [0.7988, 0.1404], [0.7635, 0.1461], [0.6079, 0.1461], [0.5249, 0.1386], [0.2427, 0.1386], [0.1909, 0.1461]], w: 482, h: 534, y: 806 - 534, poly: [[0.9121, 0.1033], [0.8665, 0.1085], [0.6965, 0.1085], [0.5821, 0.1025], [0.5149, 0.1033], [0.4851, 0.1033], [0.2396, 0.1063], [0.0456, 0.1138], [0.0224, 0.1108], [0.029, 0.1475], [0.0307, 0.1819], [0.0199, 0.2829], [0.024, 0.4169], [0.0207, 0.5644], [0.0224, 0.6834], [0.0091, 0.8061], [0.0083, 0.8436], [0.0149, 0.9019], [0.0323, 0.9034], [0.0738, 0.9004], [0.0788, 0.8331], [0.0804, 0.8997], [0.0854, 0.9019], [0.097, 0.8997], [0.097, 0.8645], [0.102, 0.8196], [0.1036, 0.9019], [0.1227, 0.9012], [0.1227, 0.872], [0.1277, 0.8443], [0.1269, 0.899], [0.1294, 0.9034], [0.3823, 0.9109], [0.4461, 0.9094], [0.5763, 0.9162], [0.6434, 0.9124], [0.7529, 0.9117], [0.9005, 0.9027], [0.903, 0.8945], [0.893, 0.6789], [0.8789, 0.7567], [0.8698, 0.7874], [0.869, 0.7807], [0.8839, 0.7021], [0.8922, 0.637], [0.8905, 0.503], [0.893, 0.4109]], hingeY: 0.9162, hookBox: [220, 27, 269, 121], hookPin: [22.5, 11], eye: 'img/box-eye.webp?v=202612271741', eyeBox: [230, 27, 255, 47] };
function boxRun(){
  const sp = ms => window.FX ? FX.sp(ms) : ms, x = 550 - BOX.w/2;
  const b = document.createElement('div'); b.id = 'bigbox';
  b.style.cssText = `position:absolute;left:0;top:0;width:${BOX.w}px;height:${BOX.h}px;z-index:45;transform-origin:50% 100%`;
  b.innerHTML = `<img src="${BOX.frame}" alt="" style="position:absolute;inset:0;width:100%;height:100%"><img src="${BOX.door}" alt="" style="position:absolute;inset:0;width:100%;height:100%"><img src="${BOX.hook}" alt="" style="position:absolute;left:${BOX.hookBox[0]}px;top:${BOX.hookBox[1]}px;width:${BOX.hookBox[2] - BOX.hookBox[0]}px;height:${BOX.hookBox[3] - BOX.hookBox[1]}px">`;
  st.appendChild(b); PLAY('fall');
  const FALL = sp(560);
  b.animate([{ transform: `translate(${x}px,-760px)` }, { transform: `translate(${x}px,${BOX.y}px)` }], { duration: FALL, easing: 'cubic-bezier(.55,0,1,.45)', fill: 'forwards' });
  setTimeout(() => {
    PLAY('land'); sfx('BUMP!', x + BOX.w*.85, BOX.y + 40);
    b.animate([{ transform: `translate(${x}px,${BOX.y}px) scale(1.06,.9)` }, { transform: `translate(${x}px,${BOX.y}px) scale(.98,1.03)` }, { transform: `translate(${x}px,${BOX.y}px)` }], { duration: 300, easing: 'ease-out' });
    st.animate([{ translate: '0 0' }, { translate: '0 7px' }, { translate: '0 -3px' }, { translate: '0 0' }], { duration: 260 });
  }, FALL);
  setTimeout(() => {   /* hand the box over to the site, which cuts a doorway through this whole page */
    const r = b.getBoundingClientRect(), abs = s => new URL(s, location.href).href; let ok = false;
    try { ok = parent !== window && typeof parent.__boxOpen === 'function' && parent.__boxOpen({ x: r.left, y: r.top, w: r.width, h: r.height, frame: abs(BOX.frame), door: abs(BOX.door), hook: abs(BOX.hook), eye: abs(BOX.eye), eyeBox: BOX.eyeBox.map((v, i) => v/(i % 2 ? BOX.h : BOX.w)), open: abs(BOX.open), hole: BOX.hole, hookBox: BOX.hookBox.map((v, i) => v/(i % 2 ? BOX.h : BOX.w)), hookPin: [BOX.hookPin[0]/(BOX.hookBox[2] - BOX.hookBox[0]), BOX.hookPin[1]/(BOX.hookBox[3] - BOX.hookBox[1])], poly: BOX.poly, hingeY: BOX.hingeY }); } catch(e) {}
    if (!ok) liftOff();   /* the site hides this box itself, once its own copy is drawn */
  }, FALL + sp(450));
}
function liftOff(){
  /* as he jumps, the whole screen slides up; inside the site the parent lifts this game and game 2 (kites and all) together */
  {
    let lifted = false; try { lifted = parent !== window && typeof parent.__rise === 'function' && parent.__rise(); } catch(e) {}
    if (lifted) return;
    document.documentElement.style.background = FLOORC;
    const B = document.body; B.style.transition = 'transform 1.2s cubic-bezier(.55,0,.35,1)'; B.style.willChange = 'transform';
    void B.offsetWidth; B.style.transform = `translateY(${-innerHeight - 20}px)`;
    setTimeout(() => { try { parent.postMessage({ rhyme: 'done', stars: 3, flood: FLOOR_BLUE }, '*'); } catch(e) {} }, 1250);
  }
}
/* the site's rise into game 2 asks for this first: everything on the floor falls away (or pops) as the screen goes up.
   Returns how long to wait before the rise starts */
window.__dropAll = function(style){
  if (style === '0' || style === '5' || style === '6') return 0;
  const its = [...document.querySelectorAll('.it')]; if (!its.length) return 0;
  const sp = ms => window.FX ? FX.sp(ms) : ms;
  its.forEach((el, i) => {
    const r0 = (el.style.transform.match(/-?[\d.]+(?=deg)/) || [0])[0], dx = (Math.random() - .5)*2, spin = (Math.random() < .5 ? -1 : 1);
    let kf, dur;
    if (style === '2') { kf = [{ transform: `rotate(${r0}deg)` }, { transform: `translate(${dx*90}px,${-220 - Math.random()*120}px) rotate(${spin*200}deg)`, offset: .38, easing: 'cubic-bezier(.3,0,.7,1)' },
                              { transform: `translate(${dx*200}px,1150px) rotate(${spin*620}deg)` }]; dur = sp(1300); }
    else if (style === '3') { kf = [{ transform: `rotate(${r0}deg) scale(1)` }, { transform: `rotate(${spin*20}deg) scale(1.35)`, offset: .45 }, { transform: `rotate(${spin*90}deg) scale(0)` }]; dur = sp(420); }
    else { kf = [{ transform: `rotate(${r0}deg)` }, { transform: `translate(${dx*20}px,-34px) rotate(${r0 - spin*10}deg)`, offset: .2, easing: 'cubic-bezier(.55,0,1,.6)' },
                 { transform: `translate(${dx*80}px,1100px) rotate(${spin*300}deg)` }]; dur = sp(1050); }
    const delay = i * sp(style === '3' ? 110 : 75);
    el.animate(kf, { duration: dur, delay, fill: 'forwards', easing: style === '3' ? 'cubic-bezier(.3,1.4,.6,1)' : 'linear' });
    if (style === '3' || i % 3 === 0) setTimeout(() => PLAY(style === '3' ? 'pop' : 'fall'), delay + (style === '2' ? dur*.3 : 0));   /* not every one whistles, so it stays fun, not noisy */
  });
  return style === '3' ? its.length * sp(110) + sp(250) : sp(380);   /* the rise starts while they fall, so they drop off the bottom as the room goes up */
};
function calmDown(){
  const w0 = wob, t0 = performance.now();
  (function calm(now){ const f = Math.min(1, (now - t0)/1400); wob = w0*(1 - f); if (f < 1) requestAnimationFrame(calm); else tidy(); })(t0);
}
function tidy(){
  playing = false;
  $('cat').style.transform = 'none'; $('ballw').style.transform = 'none';
  document.querySelectorAll('.tag').forEach(t => { t.style.transition = 'opacity .4s'; t.style.opacity = 0; });
  const sr = st.getBoundingClientRect();
  /* he clears each pile from the top down (the fox before the box, the cake before the rake) and puts every thing
     down on its own spot on the floor, spread out in two loose rows */
  const its = [...document.querySelectorAll('.it')];
  const lift = el => { const r = el.getBoundingClientRect(); el.style.transition = 'none';
    el.style.left = ((r.left + r.width/2 - sr.left)/K) + 'px'; el.style.top = ((r.top + r.height/2 - sr.top)/K) + 'px';
    el.style.zIndex = 25; st.appendChild(el); void el.offsetWidth; };
  const move = (el, x, y, z) => { el.style.transition = 'left .6s ease-in-out, top .6s cubic-bezier(.4,-.6,.6,1), transform .6s';
    el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.transform = `rotate(${(Math.random() - .5)*8}deg)`; el.style.zIndex = z; hop(true); setTimeout(() => PLAY('tidy'), 560); };   /* a light plop as each thing lands on the floor, not the ball's bounce */
  const order = [];
  [...new Set(its.map(e => e.dataset.pi))].sort((p, q) => p - q).forEach(pi =>
    its.filter(e => e.dataset.pi === pi).sort((p, q) => q.dataset.lv - p.dataset.lv).forEach(e => order.push(e)));
  const SPOTS = [[772, 770], [818, 808], [866, 772], [912, 808], [960, 770], [1006, 808], [1052, 772], [1072, 812]];
  let tt = 300;
  order.forEach((el, i) => { const sp = SPOTS[i % SPOTS.length];
    setTimeout(() => { lift(el); const h = +el.dataset.h || 60; move(el, sp[0], sp[1] - h/2, sp[1] > 790 ? 27 : 25); }, tt); tt += 380; });
  const T = tt + 600;
  setTimeout(() => {
    try { if (parent !== window) parent.postMessage({ rhyme: 'soon' }, '*'); } catch(e) {}   /* the site starts loading game 2 under the floor */
    speak('Look at me now!');
    $('cat').animate([
      { transform: 'translate(0,0) rotate(0deg)' },
      { transform: 'translate(-40px,12px) rotate(0deg) scaleY(.94)', offset: .15 },
      { transform: 'translate(-140px,-150px) rotate(-6deg)', offset: .5 },
      { transform: 'translate(-250px,96px) rotate(0deg) scaleY(.95)', offset: .85 },
      { transform: 'translate(-250px,86px) rotate(0deg)' } ], { duration: 1400, easing: 'ease-in-out', fill: 'forwards' });
    $('ballw').animate([{ transform: 'none' }, { transform: 'translateX(40px) rotate(40deg)' }, { transform: 'translateX(30px) rotate(28deg)' }], { duration: 1600, delay: 150, easing: 'ease-out', fill: 'forwards' });
    setTimeout(() => {
      $('say').innerHTML = 'TA-DA!'; $('say').classList.add('tada'); requestAnimationFrame(() => $('say').classList.add('on')); PLAY('stage');
      $('cat').animate([{ transform: 'translate(-250px,86px) rotate(0deg)' }, { transform: 'translate(-250px,92px) rotate(10deg)' }, { transform: 'translate(-250px,86px) rotate(0deg)' }], { duration: 900, delay: 200, fill: 'forwards' });
      setTimeout(() => {
        if (parent !== window) { floodOut(); return; }   /* inside the site: one more hop, and the blue floor rises into game 2 */
        const o = document.createElement('div'); o.className = 'over end';
        o.innerHTML = `<div class="card2"><h1>Look at me now!</h1><p>הוא לא נפל! ירד מהכדור בזהירות וסידר הכל על הרצפה.<br>קראתם בקול את כל חמשת החרוזים של היום.</p><button class="btn">עוד פעם!</button></div>`;
        st.appendChild(o);
        o.querySelector('button').addEventListener('click', () => { o.remove(); reset(); begin(); });
      }, 1300);
    }, 1450);
  }, T);
}
function reset(){
  document.querySelectorAll('.it, .tag').forEach(e => e.remove());
  round = 0; wob = 1;
  $('say').className = ''; $('say').innerHTML = 'LOOK AT<br>me!';
  for (const id of ['cat','ballw']) { $(id).getAnimations().forEach(a => a.cancel()); $(id).style.transition = 'none'; }
}
function begin(){ playing = true; dots(); setTimeout(nextRound, 700); }

/* ---- the child's face ---- */
async function startFace(){
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 960 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false }); }
  catch(e) { $('fph').textContent = 'אין מצלמה כאן'; return; }
  const v = $('vid'); v.srcObject = stream; await v.play();
  let fd;
  try {
    const mp = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14');
    const fs = await mp.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
    const opts = d => ({ baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite', delegate: d }, runningMode: 'VIDEO' });
    try { fd = await mp.FaceDetector.createFromOptions(fs, opts('GPU')); } catch(_) { fd = await mp.FaceDetector.createFromOptions(fs, opts('CPU')); }
  } catch(e) { fd = null; }
  $('fph').style.display = 'none';
  const cx = $('fc').getContext('2d'), VW = v.videoWidth || 960, VH = v.videoHeight || 720;
  let box = { x: VW/2 - VH*.3, y: VH*.15, s: VH*.6 }, lastT = -1;
  (function loop(){
    if (v.currentTime !== lastT) {
      lastT = v.currentTime;
      if (fd) {
        const r = fd.detectForVideo(v, performance.now());
        const d = r.detections && r.detections[0];
        if (d) { const b = d.boundingBox, s = Math.max(b.width, b.height) * 1.55; const nx = b.originX + b.width/2 - s/2, ny = b.originY + b.height/2 - s/2 - b.height*.12; box = { x: box.x*.6 + nx*.4, y: box.y*.6 + ny*.4, s: box.s*.6 + s*.4 }; }
      }
      cx.save(); cx.clearRect(0, 0, 192, 192); cx.translate(192, 0); cx.scale(-1, 1);
      cx.drawImage(v, box.x, box.y, box.s, box.s, 0, 0, 192, 192); cx.restore();
    }
    requestAnimationFrame(loop);
  })();
}

/* no start screen: the cat invites you in, and the game begins */
mode = SR ? 'mic' : 'click'; $('mic').style.display = 'none';
/* no camera here any more: the cat keeps his own face */
/* arriving through the door: first only the cat and the floor, then the rest fades in */
st.classList.add('arrive');
/* through the door the room is empty; then the ball rolls in and the cat leaps onto it */
function arrive(){
  $('cat').style.visibility = ''; $('ballw').style.visibility = ''; const sh1 = document.querySelector('#rig > .sp'); if (sh1) sh1.style.visibility = '';
const shd = document.querySelector('#rig > .sp');
const ease = 'cubic-bezier(.2,.8,.3,1)';
$('ballw').animate([{ translate: '760px 0', rotate: '300deg' }, { translate: '-18px 0', rotate: '-8deg', offset: .8 }, { translate: '0 0', rotate: '0deg' }], { duration: 900, delay: 250, easing: ease, fill: 'backwards' });
if (shd) shd.animate([{ translate: '760px 0', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 760, delay: 250, easing: ease, fill: 'backwards' });
$('cat').animate([
  { translate: '-560px -760px', rotate: '-30deg', scale: '1 1' },
  { translate: '-200px -330px', rotate: '-12deg', scale: '1 1', offset: .55 },
  { translate: '0 14px', rotate: '0deg', scale: '1.07 .9', offset: .82 },
  { translate: '0 -10px', rotate: '0deg', scale: '.97 1.04', offset: .92 },
  { translate: '0 0', rotate: '0deg', scale: '1 1' } ], { duration: 950, delay: 900, easing: 'cubic-bezier(.35,0,.5,1)', fill: 'backwards' });
setTimeout(() => { sfx('BOING!', 640, 470); PLAY('bounce'); }, 1690);
setTimeout(() => { st.classList.remove('arrive'); begin(); }, 2100);
}
/* inside the site the room loads early behind the hat's door (so the doorway never shows an empty white page);
   the ball and the cat come in only when the door opens */
if (/[?&]demo=rise/.test(location.search)) {   /* DEV preview of 1 -> 2: everything already on the floor, he hops off, the screen rises */
  try { parent.postMessage({ rhyme: 'soon' }, '*'); } catch(e) {}
  const SPOTS = [[772, 770], [818, 808], [866, 772], [912, 808], [960, 770], [1006, 808], [1052, 772], [1072, 812]];
  ['dish', 'fish', 'rake', 'cake', 'box', 'fox', 'book', 'hook'].forEach((n, i) => { const im = IMG[n]; if (!im) return; const el = document.createElement('div'); el.className = 'it';
    el.innerHTML = `<img src="${im.src}" alt="" style="width:100%;height:100%;display:block">`; el.style.cssText = `width:${im.w}px;height:${im.h}px;margin:${-im.h/2}px 0 0 ${-im.w/2}px;left:${SPOTS[i][0]}px;top:${SPOTS[i][1] - im.h/2}px;z-index:${SPOTS[i][1] > 790 ? 27 : 25};transform:rotate(${(Math.random() - .5)*8}deg)`;
    el.dataset.h = im.h; st.appendChild(el); });
  playing = true; hatOn = performance.now() - 3000;
  setTimeout(() => { playing = false; $('cat').style.transform = 'none'; $('cat').animate([{ transform: 'translate(-250px,86px)' }, { transform: 'translate(-250px,86px)' }], { duration: 1, fill: 'forwards' });
    $('ballw').animate([{ transform: 'translateX(30px) rotate(28deg)' }, { transform: 'translateX(30px) rotate(28deg)' }], { duration: 1, fill: 'forwards' }); }, 120);
  setTimeout(floodOut, 1300);
} else if ((function(){ try { const f = window.frameElement; return !!(f && (f.name === 'pre' || f.dataset.pre === '1')); } catch(e) { return false; } })()) {
  $('cat').style.visibility = 'hidden'; $('ballw').style.visibility = 'hidden'; const sh0 = document.querySelector('#rig > .sp'); if (sh0) sh0.style.visibility = 'hidden';
  addEventListener('message', function go(e){ if (e.data && e.data.go) { removeEventListener('message', go); arrive(); } });
} else arrive();
dots();
}

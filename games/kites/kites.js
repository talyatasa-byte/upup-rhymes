{
const $ = id => document.getElementById(id);
const st = $('st');
let K = 1, ox = 0, oy = 0;
const PLAY = (n, a) => { try { window.FX && FX.play(n, a); } catch(e) {} }, OPT = (k, d) => window.FX ? FX.opt(k) : d, SPD = ms => window.FX ? FX.sp(ms) : ms;
let FRAME = OPT('frame', '0'); document.documentElement.classList.add('frame-' + FRAME);
function fit(){ K = Math.min(innerWidth/935, innerHeight/728) * (FRAME === '2' ? .9 : 1); ox = (innerWidth-935*K)/2; oy = (innerHeight-728*K)/2; st.style.transform = `translate(${ox}px,${oy}px) scale(${K})`; }
addEventListener('resize', fit); fit();

/* ---- items, drawn in her language: brush-black outline, red and white only ---- */
const O = 'stroke="#0A0A0B" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
const T = 'stroke="#0A0A0B" stroke-width="1.6" stroke-linecap="round"';
const R = '#C62A20';
const ICON = {
  cat: `<path d="M30 92 Q22 60 36 48 L64 48 Q78 60 70 92 Z" fill="#fff" ${O}/><path d="M70 86 Q92 84 88 64 Q86 56 80 60" fill="none" ${O}/><path d="M28 22 L36 40 M72 22 L64 40" ${O}/><path d="M32 46 Q24 18 30 14 L42 26 Q50 23 58 26 L70 14 Q76 18 68 46 Q50 58 32 46 Z" fill="#fff" ${O}/><circle cx="42" cy="36" r="3.4" fill="#0A0A0B"/><circle cx="58" cy="36" r="3.4" fill="#0A0A0B"/><path d="M47 42 h6 l-3 4 Z" fill="${R}" stroke="#0A0A0B" stroke-width="1.5"/><path d="M36 50 Q50 58 64 50" fill="none" stroke="${R}" stroke-width="5"/><path d="M38 66 l6 10 M50 64 l4 12" ${T}/>`,
  fish: `<path d="M12 50 Q38 22 68 44 L90 28 L86 72 L68 56 Q38 78 12 50 Z" fill="${R}" ${O}/><circle cx="30" cy="46" r="6" fill="#fff" stroke="#0A0A0B" stroke-width="2.5"/><circle cx="31" cy="46" r="2.4" fill="#0A0A0B"/><path d="M44 36 q8 14 0 28 M54 38 q7 12 0 24" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M74 44 l8 -4 M74 52 l10 0 M74 58 l8 4" ${T}/>`,
  dish: `<ellipse cx="50" cy="56" rx="42" ry="18" fill="#fff" ${O}/><ellipse cx="50" cy="54" rx="26" ry="9" fill="none" stroke="${R}" stroke-width="5"/><path d="M14 64 Q50 80 86 64" fill="none" ${T}/><path d="M22 66 l4 6 M34 70 l3 6 M66 70 l-3 6 M78 66 l-4 6" ${T}/>`,
  ball: `<circle cx="50" cy="52" r="36" fill="#fff" ${O}/><path d="M18 36 Q50 52 84 38 L86 58 Q50 74 16 58 Z" fill="${R}" stroke="#0A0A0B" stroke-width="3" stroke-linejoin="round"/><path d="M50 40 l4 9 l10 0 l-8 6 l3 10 l-9 -6 l-9 6 l3 -10 l-8 -6 l10 0 Z" fill="#fff" stroke="#0A0A0B" stroke-width="2"/><path d="M66 22 q12 6 16 18" fill="none" ${T}/>`,
  rake: `<path d="M24 94 L66 26" ${O} stroke-width="7"/><path d="M48 18 L88 42 L80 52 L42 28 Z" fill="${R}" ${O}/><path d="M50 32 l-8 14 M60 38 l-8 14 M70 44 l-8 14 M80 50 l-8 14" ${O} stroke-width="4"/>`,
  cup: `<path d="M24 32 L76 32 L70 86 Q50 92 30 86 Z" fill="#fff" ${O}/><path d="M26 50 L74 50 L73 62 L27 62 Z" fill="${R}"/><path d="M76 42 Q94 44 90 60 Q86 72 72 70" fill="none" ${O}/><path d="M24 32 L76 32" ${O}/><path d="M40 22 q-6 -8 0 -14 M54 22 q-6 -8 0 -14" fill="none" ${O} stroke-width="3"/><path d="M34 70 l4 10 M44 72 l3 10" ${T}/>`,
  fox: `<path d="M12 14 L36 34 L64 34 L88 14 L80 52 Q50 96 20 52 Z" fill="${R}" ${O}/><path d="M20 52 Q34 56 40 46 L50 74 L60 46 Q66 56 80 52 Q50 96 20 52 Z" fill="#fff" stroke="#0A0A0B" stroke-width="3" stroke-linejoin="round"/><path d="M22 24 l8 8 M78 24 l-8 8" ${T}/><circle cx="38" cy="44" r="3.4" fill="#0A0A0B"/><circle cx="62" cy="44" r="3.4" fill="#0A0A0B"/><circle cx="50" cy="73" r="4.5" fill="#0A0A0B"/>`,
  net: `<path d="M18 94 L50 50" ${O} stroke-width="7"/><ellipse cx="64" cy="34" rx="26" ry="18" transform="rotate(-30 64 34)" fill="#fff" stroke="${R}" stroke-width="6"/><path d="M46 46 Q60 84 88 50" fill="#fff" ${O}/><path d="M52 52 l24 -10 M56 62 l26 -12 M62 70 l22 -14 M58 46 l12 26 M68 42 l12 22 M78 40 l8 14" ${T}/>`,
  hook: `<rect x="34" y="8" width="32" height="22" rx="6" fill="${R}" ${O}/><circle cx="42" cy="19" r="2.5" fill="#fff"/><circle cx="58" cy="19" r="2.5" fill="#fff"/><path d="M50 30 L50 62 Q50 88 30 84 Q16 80 20 66" fill="none" ${O} stroke-width="8"/><path d="M50 30 L50 62 Q50 88 30 84 Q16 80 20 66" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
  kite: `<path d="M56 8 L84 36 L46 80 L20 30 Z" fill="#fff" ${O}/><path d="M56 8 L84 36 L52 44 Z" fill="${R}"/><path d="M20 30 L46 80 L52 44 Z" fill="${R}"/><path d="M56 8 L84 36 L46 80 L20 30 Z" fill="none" ${O}/><path d="M56 8 L46 80 M20 30 L84 36" ${T} stroke-width="2.6"/><path d="M46 80 q-8 6 -2 10 q6 4 -2 8" fill="none" stroke="#0A0A0B" stroke-width="3" stroke-linecap="round"/><path d="M58 18 l14 12 M54 24 l12 10" ${T}/>`
};

/* her own drawings from game 1 */
ICON.hat=`<image href="img/words/hat.webp?v=202612271741" x="7.1" y="0.0" width="85.8" height="100.0"/>`;
ICON.cat=`<image href="img/words/cat.webp?v=202612271741" x="11.8" y="0.0" width="76.3" height="100.0"/>`;
ICON.fish=`<image href="img/words/fish.webp?v=202612271741" x="0.0" y="17.8" width="100.0" height="64.5"/>`;
ICON.dish=`<image href="img/words/dish.webp?v=202612271741" x="0.0" y="32.3" width="100.0" height="35.5"/>`;
ICON.ball=`<image href="img/words/ball.webp?v=202612271741" x="0.0" y="0.3" width="100.0" height="99.4"/>`;
ICON.rake=`<image href="img/words/rake.webp?v=202612271741" x="0.0" y="5.2" width="100.0" height="89.6"/>`;
ICON.fox=`<image href="img/words/fox.webp?v=202612271741" x="19.7" y="0.0" width="60.5" height="100.0"/>`;
ICON.hook=`<image href="img/words/hook.webp?v=202612271741" x="17.4" y="0.0" width="65.2" height="100.0"/>`;
ICON.box=`<image href="img/words/box.webp?v=202612271741" x="5.7" y="0.0" width="88.7" height="100.0"/>`;
const SET = [
  { w: 'cat', yes: 'hat', no: 'fish' },
  { w: 'fish', yes: 'dish', no: 'ball' },
  { w: 'cake', yes: 'rake', no: 'box' },
  { w: 'box', yes: 'fox', no: 'hook' },
  { w: 'book', yes: 'hook', no: 'rake' } ];

/* ---- the two kites ---- */
const S = {
  L: { k: $('kL'), sh: $('shL'), it: $('itL'), wl: $('wL'), str: $('sL'), hd: $('hdL'), hint: $('nL'), A: [236, 240], H: [266, 676], dir: 1, ph: 0, p: 0, held: false, pull: 0, gone: 0, busy: false, word: '' },
  R: { k: $('kR'), sh: $('shR'), it: $('itR'), wl: $('wR'), str: $('sR'), hd: $('hdR'), hint: $('nR'), A: [711, 234], H: [674, 676], dir: -1, ph: 2.1, p: 0, held: false, pull: 0, gone: 0, busy: false, word: '' } };
let round = 0, good = 'L', miss = 0, live = false, hinted = false, T0 = performance.now();

/* her pick: Microsoft Mark (US English) in the "playful cat" style; elsewhere the default US voice */
try { speechSynthesis.getVoices(); } catch(e) {}
function speak(w){ try { const u = catVoice(new SpeechSynthesisUtterance(w)); speechSynthesis.cancel(); speechSynthesis.speak(u); } catch(e) {} }
function sfx(t, x, y){ const d = document.createElement('div'); d.className = 'sfx'; d.style.left = x+'px'; d.style.top = y+'px'; d.innerHTML = [...t].map((c,i) => `<b style="transform:rotate(${i%2?8:-8}deg) translateY(${(i%3)*6-6}px)">${c}</b>`).join(''); st.appendChild(d); setTimeout(() => d.remove(), 1150); }
function dots(){ $('top').innerHTML = SET.map((_, i) => `<i class="${i < round ? 'on' : i === round ? 'now' : ''}"></i>`).join(''); }

/* string: a wavy brush line from kite to hand that goes taut while you pull */
function stringPts(s, A, H, t){
  const dx = H[0]-A[0], dy = H[1]-A[1], len = Math.hypot(dx, dy), nx = -dy/len, ny = dx/len;
  const slack = (s.held ? 10 : 78) * Math.min(1, len/380);
  const pts = [];
  for (let i = 0; i <= 44; i++) {
    const u = i/44, env = Math.pow(Math.sin(Math.PI*u), .8);
    const w = Math.sin(2*Math.PI*(1.55*u) + s.ph + t*1.3) * slack * env * s.dir;
    pts.push([A[0] + dx*u + nx*w, A[1] + dy*u + ny*w]);
  }
  return pts;
}
function pathD(p){ let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`; for (let i = 1; i < p.length-1; i++) { const mx = (p[i][0]+p[i+1][0])/2, my = (p[i][1]+p[i+1][1])/2; d += ` Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`; } return d; }

/* the way out of stage 2: the kite's wavy string pulls straight, then the kite flies up and drags the whole screen up with it,
   from the hand at the bottom where the string is held. Under it, stage 3 is already waiting */
function frame(s, t){
  const p = Math.max(0, Math.min(1, s.p));
  const sway = s.gone ? 0 : 1;
  let tx = (Math.sin(t*0.9 + s.ph)*14)*sway + s.dir*46*p + s.gone*s.dir*-420;
  let ty = (Math.sin(t*1.3 + s.ph)*9)*sway + 170*p - s.gone*560;
  let rot = Math.sin(t*1.1 + s.ph)*4*sway + s.gone*s.dir*-280;
  const sc = 1 - p*.12;
  /* flying in and out between rounds: up = 1 is gone above the screen, -1 is waiting below it */
  if (s.up) { if (KSTYLE === '2') { tx -= Math.abs(s.up)*760*s.dir; ty -= s.up*300; } else ty -= s.up*940; rot += s.up*s.dir*-22; }
  const en = s.enter || 0; ty += en;   /* coming in from the box: kites and hands rise together */
  s.k.style.transformOrigin = `${s.A[0]}px ${s.A[1]}px`;
  s.k.style.transform = `translate(${tx}px,${ty}px) rotate(${rot}deg) scale(${sc})`;
  const A = [s.A[0]+tx, s.A[1]+ty];
  const H = s.camH ? [s.camH[0], s.camH[1] + en] : [s.H[0], s.H[1] + s.pull + en];
  s.hd.style.transform = `translateY(${s.pull + en}px)`;
  if (s.gone || s.up < -.12) { s.str.setAttribute('d', ''); s.sh.style.transform = `translate(${A[0]}px,${A[1]+20}px) rotate(${rot}deg)`; return; }
  const pts = stringPts(s, A, H, t);
  s.str.setAttribute('d', pathD(pts));
  const q = pts[6], q2 = pts[8], ang = Math.atan2(q2[1]-q[1], q2[0]-q[0]);
  s.sh.style.transform = `translate(${q[0]}px,${q[1]-4}px) rotate(${Math.sin(t*1.7+s.ph)*6}deg) scale(${sc*1.2})`;
}

function addPull(k, dy){
  const s = S[k]; if (!live || s.busy) return;
  if (dy > 0) s.p += dy / 330;
  s.pull = Math.max(0, Math.min(26, s.pull + dy*.5));
  if (!hinted && s.p > .1) { hinted = true; S.L.hint && S.L.hint.classList.add('hide'); S.R.hint && S.R.hint.classList.add('hide'); }
  if (s.p >= 1) land(k);
}

function newRound(){
  const r = SET[round];
  good = Math.random() < .5 ? 'L' : 'R';
  const bad = good === 'L' ? 'R' : 'L';
  S[good].word = r.yes; S[bad].word = r.no;
  for (const k of ['L','R']) { const s = S[k]; s.p = 0; s.busy = false; s.gone = 0; s.sh.classList.remove('win'); s.it.innerHTML = ICON[s.word]; s.wl.textContent = s.word; }
  $('target').textContent = r.w;
  dots();
  if (HOLD) return;   /* loaded early by the site: everything is drawn, the game waits for its turn */
  live = true;
  setTimeout(() => speak(r.w), 350);
}
/* inside the site, game 2 can load early under game 1 and rise into view with it; it starts when the site says go */
let HOLD = (function(){ try { const f = window.frameElement; return !!(f && (f.name === 'pre' || f.dataset.pre === '1')); } catch(e) { return false; } })();
/* between rounds the kites fly away up and new ones fly in (options panel: kites); 0 = they just change in place */
let KSTYLE = OPT('kites', '0');
try { window.FX && FX.on((k, v) => {   /* the panel changes it at once */
  if (k === 'kites') KSTYLE = v;
  if (k === 'frame') { const H = document.documentElement; H.classList.remove('frame-' + FRAME); FRAME = v; H.classList.add('frame-' + v); fit(); } }); } catch(e) {}
S.L.up = S.R.up = 0;
function kitesTo(a, b, ms, done){
  const t0 = performance.now(), back = u => { const c = 1.5; return 1 + (c + 1)*Math.pow(u - 1, 3) + c*Math.pow(u - 1, 2); };
  (function f(now){ const u = Math.min(1, (now - t0)/ms), e = b > a ? u*u : back(u);
    S.L.up = S.R.up = a + (b - a)*e; if (u < 1) requestAnimationFrame(f); else { S.L.up = S.R.up = b; done && done(); } })(t0);
}
function flyIn(then){ S.L.up = S.R.up = -1; PLAY('fly'); kitesTo(-1, 0, SPD(1000), then); }
if (HOLD && KSTYLE !== '0' && !/[?&]demo=end/.test(location.search)) S.L.up = S.R.up = -1;   /* loaded early: the kites wait below and fly in when the game starts */
addEventListener('message', e => { if (e.data && e.data.go && HOLD) { HOLD = false;
  if (e.data.rise) {   /* through her box: the kites fly up from below with the hands holding them */
    const D = 900, T = SPD(1100), t0 = performance.now(); S.L.up = S.R.up = 0; S.L.enter = S.R.enter = D; PLAY('fly');
    (function f(now){ const u = Math.min(1, (now - t0)/T), c = 1.4, b = 1 + (c + 1)*Math.pow(u - 1, 3) + c*Math.pow(u - 1, 2);
      S.L.enter = S.R.enter = D*(1 - b); if (u < 1) requestAnimationFrame(f); else { S.L.enter = S.R.enter = 0; live = true; speak(SET[round].w); } })(t0);
    return; }
  if (KSTYLE !== '0') { setTimeout(() => flyIn(() => { live = true; speak(SET[round].w); }), 150); }
  else { live = true; setTimeout(() => speak(SET[round].w), 350); } } });

function land(k){
  const s = S[k], r = SET[round];
  s.busy = true; s.held = false; live = false;
  if (k === good) {
    s.p = 1; s.sh.classList.add('win');
    sfx('PLOP!', k === 'L' ? 150 : 560, 330);
    PLAY('win'); speak(`${r.w}, ${r.yes}!`);
    round++;
    if (round >= SET.length) setTimeout(finish, 1800);
    else if (KSTYLE === '0') setTimeout(newRound, 1800);
    else setTimeout(() => { PLAY('whoosh', SPD(750)); kitesTo(0, 1, SPD(750), () => { newRound(); live = false; flyIn(() => { live = true; }); }); }, 1300);
  } else {
    sfx('SNAP!', k === 'L' ? 120 : 540, 300); PLAY('oops'); setTimeout(() => PLAY('fly'), 250);
    speak(`${r.w}, ${r.no}? No!`);
    miss++;
    const t0 = performance.now();
    (function fly(now){ const f = Math.min(1, (now - t0)/900); s.gone = f*f; if (f < 1) requestAnimationFrame(fly); else setTimeout(back, 250); })(t0);
    function back(){ s.p = 0; const t1 = performance.now(); (function ret(now){ const f = Math.min(1, (now - t1)/800); s.gone = 1 - (1 - Math.pow(1-f, 3)); if (f < 1) requestAnimationFrame(ret); else { s.gone = 0; s.busy = false; live = true; } })(t1); }
  }
}

/* for the site's hallway transition: the parent takes over this kite (it lets go of the string and flies off through the house) */
function releaseKite(k){
  window.__stopTrack = true;
  const s = S[k], img = s.k.querySelector('img'), r = img.getBoundingClientRect();
  s.k.style.visibility = 'hidden'; s.str.style.visibility = 'hidden'; s.sh.style.visibility = 'hidden';
  return { src: img.src, x: r.left, y: r.top, w: r.width, h: r.height };
}
function finish(){
  dots(); PLAY('stage');
  const stars = miss === 0 ? 3 : miss <= 2 ? 2 : 1;
  try { if (parent !== window) parent.postMessage({ rhyme: 'done', stars: stars }, '*'); } catch(e) {}
  if (parent !== window) return;   /* inside the site the shared stage card takes over */
  const o = document.createElement('div'); o.className = 'over';
  o.innerHTML = `<h1>${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</h1><p>${miss === 0 ? 'כל חמשת העפיפונים, בלי אף טעות!' : `משכתם את כל החמישה, עם ${miss === 1 ? 'טעות אחת' : miss + ' טעויות'}.`}<br>אותן מילים מחכות לכם במשחק הבא.</p><button class="btn">עוד סיבוב</button>`;
  st.appendChild(o);
  o.querySelector('button').addEventListener('click', () => { o.remove(); round = 0; miss = 0; newRound(); });
}

st.addEventListener('click', e => { const b = e.target.closest('.mic'); if (b) speak(S[b.dataset.s].word); });

/* ---- main loop: wind pulls a half-pulled kite back up ---- */
let last = performance.now();
(function tick(now){
  const dt = Math.min(.05, (now-last)/1000); last = now; const t = (now - T0)/1000;
  for (const k of ['L','R']) { const s = S[k]; if (live && !s.busy && !s.held && s.p > 0) s.p = Math.max(0, s.p - dt*.14); if (!s.held) s.pull *= .85; frame(s, t); }
  requestAnimationFrame(tick);
})(last);

/* ---- camera mode: the child's real hands appear as her red drawn hands, holding the strings ---- */
let camOn = false, tutOn = false, tutPull = 0;
const HCV = $('hcv'), HX = HCV.getContext('2d'); HX.scale(2, 2);
const BASE = { L: [262, 714], R: [672, 714] };
const HS = { L: { closed: false, sz: 0, y: 0, sm: null, w0: null, ref: 0, miss: 99 }, R: { closed: false, sz: 0, y: 0, sm: null, w0: null, ref: 0, miss: 99 } };
const BONES = [[0,1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]];
function showTut(on){ tutOn = on; $('tut').style.display = on ? 'flex' : 'none'; if (on) live = false; }
function drawHand(P, w){
  const palm = [0,1,5,9,13,17];
  for (const pass of [0,1]) {
    const lw = pass ? w : w + 9, col = pass ? '#C62A20' : '#0A0A0B';
    HX.strokeStyle = col; HX.fillStyle = col; HX.lineCap = 'round'; HX.lineJoin = 'round';
    HX.beginPath(); palm.forEach((i, j) => j ? HX.lineTo(P[i][0], P[i][1]) : HX.moveTo(P[i][0], P[i][1])); HX.closePath(); HX.lineWidth = lw; HX.fill(); HX.stroke();
    for (const bone of BONES) { HX.beginPath(); bone.forEach((i, j) => j ? HX.lineTo(P[i][0], P[i][1]) : HX.moveTo(P[i][0], P[i][1])); HX.lineWidth = bone[0] === 0 ? lw*1.05 : lw; HX.stroke(); }
    if (!pass) { HX.beginPath(); HX.moveTo(P[0][0], P[0][1]); HX.lineTo(P[0][0] + (P[0][0]-P[9][0])*.5, P[0][1] + (P[0][1]-P[9][1])*.5); HX.lineWidth = lw*1.25; HX.stroke(); }
    else { HX.beginPath(); HX.moveTo(P[0][0], P[0][1]); HX.lineTo(P[0][0] + (P[0][0]-P[9][0])*.5, P[0][1] + (P[0][1]-P[9][1])*.5); HX.lineWidth = w*1.25; HX.stroke(); }
  }
  HX.strokeStyle = '#0A0A0B'; HX.lineWidth = 1.6;
  for (const i of [6,10,14]) { HX.beginPath(); HX.arc(P[i][0], P[i][1], w*.28, .6, 2.4); HX.stroke(); }
}
let kcState = '', kcPull = 0, kcDone = false;
/* the instruction lives in the game's own box: short steps until the first real pull, then the task itself, which stays */
function coach(state){
  if (kcDone && state === 'pull') state = 'done';
  if (state === 'done') kcDone = true;
  if (state === kcState) return; kcState = state;
  const T = { load: 'רגע, המצלמה נפתחת…', hands: 'הרימו ידיים מול המצלמה', pull: 'סגרו אגרוף על החוט ומשכו אליכם', done: 'משכו אליכם את העפיפון שמתחרז', nocam: 'צריך מצלמה כדי לשחק' };
  $('kct').textContent = T[state]; $('kc').classList.remove('demo'); $('kc').classList.add('on');
}
async function startCam(){
  coach('load');
  const msg = { set textContent(t){ coach('nocam'); } };
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user', frameRate: { ideal: 30 } }, audio: false }); }
  catch(e) { msg.textContent = 'המצלמה לא נפתחת בתוך קלוד. כדי לשחק עם הידיים, פתחו את הקובץ בכרום במחשב ואשרו גישה למצלמה.'; return; }
  const v = $('vid'); v.srcObject = stream; await v.play();
  coach('load');
  let lm;
  try {
    const mp = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14');
    const fs = await mp.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
    const opts = d => ({ baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', delegate: d }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: .35, minHandPresenceConfidence: .35, minTrackingConfidence: .35 });
    try { lm = await mp.HandLandmarker.createFromOptions(fs, opts('GPU')); } catch(_) { lm = await mp.HandLandmarker.createFromOptions(fs, opts('CPU')); }
  } catch(e) { msg.textContent = 'לא הצלחתי לטעון את זיהוי הידיים. צריך חיבור לאינטרנט.'; return; }
  camOn = true;
  $('hdL').style.opacity = $('hdR').style.opacity = '.3';
  const VW = v.videoWidth || 1280, VH = v.videoHeight || 720;
  let lastT = -1;
  (function loop(){
    if (window.__stopTrack) return;   /* the site's hallway flight: hand tracking stops so the camera move stays smooth */
    if (v.currentTime !== lastT) {
      lastT = v.currentTime;
      const res = lm.detectForVideo(v, performance.now());
      const hands = (res.landmarks || []).map(h => h.map(p => [(1 - p.x) * VW, p.y * VH]));
      hands.sort((a, b) => a[0][0] - b[0][0]);
      const seen = { L: null, R: null };
      if (hands.length >= 2) { seen.L = hands[0]; seen.R = hands[hands.length-1]; }
      else if (hands.length === 1) seen[hands[0][0][0] < VW/2 ? 'L' : 'R'] = hands[0];
      HX.clearRect(0, 0, 935, 728);
      for (const k of ['L','R']) {
        const raw = seen[k], hs = HS[k];
        let pullAmt = 0;
        if (raw) {
          hs.miss = 0;
          hs.sm = hs.sm ? hs.sm.map((p, i) => [p[0]*.45 + raw[i][0]*.55, p[1]*.45 + raw[i][1]*.55]) : raw.map(p => p.slice());
          const h = hs.sm, W0 = h[0];
          const palm = Math.hypot(W0[0]-h[9][0], W0[1]-h[9][1]) || 1;
          const tips = [8,12,16,20].reduce((a,i) => a + Math.hypot(h[i][0]-W0[0], h[i][1]-W0[1]), 0) / 4 / palm;
          const closed = hs.closed ? tips < 1.6 : tips < 1.3;
          if (closed && hs.closed && hs.sz) {
            const shrink = (hs.sz - palm) / hs.sz, down = (W0[1] - hs.y) / VH;
            if (shrink > .004) pullAmt += shrink * 3.4;
            if (down > .002) pullAmt += down * 1.6;
          }
          hs.sz = palm; hs.y = W0[1]; hs.closed = closed;
          hs.ref = hs.ref ? hs.ref*.985 + palm*.015 : palm;
          hs.w0 = hs.w0 ? [hs.w0[0]*.97 + W0[0]*.03, hs.w0[1]*.97 + W0[1]*.03] : W0.slice();
          const f = Math.max(.6, Math.min(1.5, palm / hs.ref));
          const k2 = 52 * f / palm;
          const ox2 = Math.max(-55, Math.min(55, (W0[0] - hs.w0[0]) * k2 * .5));
          const oy2 = Math.max(-45, Math.min(30, (W0[1] - hs.w0[1]) * k2 * .5));
          const P = h.map(p => [BASE[k][0] + ox2 + (p[0] - W0[0]) * k2, BASE[k][1] + oy2 + (p[1] - W0[1]) * k2]);
          drawHand(P, 15 * f);
          S[k].camH = [(P[5][0] + P[2][0]) / 2, (P[5][1] + P[2][1]) / 2];
          S[k].held = closed;
        } else {
          hs.miss++; if (hs.miss > 6) { hs.sm = null; hs.closed = false; hs.sz = 0; S[k].camH = null; S[k].held = false; }
        }
        $('hd' + k).style.opacity = S[k].camH ? '0' : '.3';
        if (tutOn) tutPull += pullAmt;
        else if (pullAmt > 0) { addPull(k, pullAmt * 330); kcPull += pullAmt; }
      }
      if (!tutOn) { if (!seen.L && !seen.R) coach('hands'); else coach('pull'); if (kcPull > .5) coach('done'); }
      if (tutOn) {
        if (seen.L) $('c1').classList.add('ok');
        if (seen.R) $('c2').classList.add('ok');
        if (tutPull > .35) $('c3').classList.add('ok');
        const all = ['c1','c2','c3'].every(id => $(id).classList.contains('ok'));
        $('tutGo').disabled = !all;
        $('tutMsg').textContent = all ? 'מעולה! ככה מושכים. לחצו "מתחילים!"' : (!seen.L || !seen.R) ? 'הרימו את שתי הידיים מול המצלמה. הן יופיעו למטה כמו ציור, מחזיקות את החוטים.' : 'עכשיו נסו: פתחו יד קדימה, סגרו אגרוף, ומשכו אחורה אליכם.';
      }
    }
    requestAnimationFrame(loop);
  })();
}
$('tutGo').addEventListener('click', () => { showTut(false); if ($('start')) { $('start').remove(); newRound(); } else live = true; });
$('tutSkip').addEventListener('click', () => { showTut(false); if ($('start')) { $('start').remove(); newRound(); } else live = true; });
/* no start screen: the round starts, the camera opens, and a small coach shows the move until the first real pull */
newRound(); startCam();
dots(); $('target').textContent = SET[0].w;
}

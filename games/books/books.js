{
const $ = id => document.getElementById(id);
const st = $('st');
let K = 1, ox = 0, oy = 0;
function fit(){ K = Math.min(innerWidth/1101, innerHeight/826); ox = (innerWidth-1101*K)/2; oy = (innerHeight-826*K)/2; st.style.transform = `translate(${ox}px,${oy}px) scale(${K})`;
  /* her floor line runs past the stage to both edges of the window */
  const fx = document.getElementById('fx'), fx2 = document.getElementById('fx2'), lw = Math.max(1.5, 2.2*K);
  if (fx) { fx.style.left = '0px'; fx.style.width = (ox + 2) + 'px'; fx.style.top = (oy + 474.2*K) + 'px'; fx.style.height = lw + 'px'; }
  if (fx2) { fx2.style.left = (ox + 1101*K - 2) + 'px'; fx2.style.right = '0px'; fx2.style.top = (oy + 472.1*K) + 'px'; fx2.style.height = lw + 'px'; } }
addEventListener('resize', fit); fit();

const IMG = { open: 'img/glove-open.png?v=202612271741', grab: 'img/glove-grab.png?v=202612271741' };
/* DEV ONLY: switch the rustling pages on and off (remembered); remove before submitting, keeping the choice she likes */
let FLUTTER = true; try { const v = localStorage.getItem('pagesFlutter'); if (v !== null) FLUTTER = v === '1'; } catch(e) {}
document.documentElement.classList.toggle('flutter', FLUTTER);
(function(){ const b = document.createElement('button'); b.id = 'pgpick';
  const paint = () => { b.textContent = 'דפים זזים: ' + (FLUTTER ? 'כן' : 'לא'); b.classList.toggle('on', FLUTTER); }; paint();
  b.addEventListener('click', ev => { ev.stopPropagation(); FLUTTER = !FLUTTER; try { localStorage.setItem('pagesFlutter', FLUTTER ? '1' : '0'); } catch(e) {}
    document.documentElement.classList.toggle('flutter', FLUTTER); paint(); });
  addEventListener('DOMContentLoaded', () => document.body.appendChild(b)); if (document.body) document.body.appendChild(b); })();
const BOOKS = [{"bsrc": "img/book0-cover.webp?v=202612271741", "psrc": "img/book0-pages.webp?v=202612271741", "px": 68.0, "py": 22.7, "x": 250, "y": 690, "w": 200, "h": 113}, {"bsrc": "img/book1-cover.webp?v=202612271741", "psrc": "img/book1-pages.webp?v=202612271741", "px": 73.2, "py": 42.3, "x": 900, "y": 560, "w": 168, "h": 109}, {"bsrc": "img/book2-cover.webp?v=202612271741", "psrc": "img/book2-pages.webp?v=202612271741", "px": 57.9, "py": 62.3, "x": 500, "y": 600, "w": 178, "h": 134}, {"bsrc": "img/book3-cover.webp?v=202612271741", "psrc": "img/book3-pages.webp?v=202612271741", "px": 74.7, "py": 44.7, "x": 175, "y": 545, "w": 204, "h": 128}, {"bsrc": "img/book4-cover.webp?v=202612271741", "psrc": "img/book4-pages.webp?v=202612271741", "px": 66.0, "py": 33.8, "x": 770, "y": 680, "w": 173, "h": 112}];
const PEEK = {"cat": "img/words/cat.png?v=202612271741", "fish": "img/words/fish.png?v=202612271741", "cake": "img/words/cake.png?v=202612271741", "box": "img/words/box.png?v=202612271741", "book": "img/words/book.png?v=202612271741"};   /* her own drawings of the book words, from game 1 */
const PLAY = (n, a) => { try { window.FX && FX.opt('snd3') !== '0' && FX.play(n, a); } catch(e) {} }, OPT = (k, d) => window.FX ? FX.opt(k) : d;
let BSTYLE = OPT('books', '1'); if (BSTYLE === '4') BSTYLE = '1';   /* her own new books replaced the drawing-on-the-cover option */ document.documentElement.classList.add('books-' + BSTYLE);
const TILT = [-5, 4, -2, 6, -4], SCL = [1, .92, 1.07, .96, 1.03];
document.querySelectorAll('.dgo').forEach(i => i.src = 'img/glove-open.png?v=202612271741'); document.querySelectorAll('.dgg').forEach(i => i.src = 'img/glove-grab.png?v=202612271741');
const GO = [117, 158, 57, 154], GG = [120, 87, 17, 85];
const PAIRS = [['cat','hat'],['fish','dish'],['cake','rake'],['box','fox'],['book','hook']];
const SPX = [270, 405, 540, 675, 810], SPY = 234;
let books = [], spks = [], matched = 0, miss = 0, live = false, mode = 'mouse', T0 = performance.now();

/* her pick: Microsoft Mark (US English) in the "playful cat" style; elsewhere the default US voice */
try { speechSynthesis.getVoices(); } catch(e) {}
function speak(w){ try { const u = catVoice(new SpeechSynthesisUtterance(w)); speechSynthesis.cancel(); speechSynthesis.speak(u); } catch(e) {} }
function sfx(t, x, y){ const d = document.createElement('div'); d.className = 'sfx'; d.style.left = x+'px'; d.style.top = y+'px'; d.innerHTML = [...t].map((c,i) => `<b style="transform:rotate(${i%2?8:-8}deg) translateY(${(i%3)*6-6}px)">${c}</b>`).join(''); st.appendChild(d); setTimeout(() => d.remove(), 1150); }
const shuffle = a => { for (let i = a.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function score(){ $('score').innerHTML = PAIRS.map((_, i) => `<i class="${i < matched ? 'on' : ''}"></i>`).join(''); }

const SPK_SVG = `<svg width="54" height="54" viewBox="0 0 54 54"><circle class="b" cx="27" cy="27" r="22" fill="#fff" stroke="#0A0A0B" stroke-width="4"/><path d="M15 23 h6 l8 -7 v22 l-8 -7 h-6 Z" fill="#0A0A0B"/><g class="w" fill="none" stroke="#C62A20" stroke-width="3" stroke-linecap="round" style="transform-origin:30px 27px"><path d="M33 21 q5 6 0 12"/><path d="M37 17 q9 10 0 20"/></g></svg>`;

function setup(){
  $('layer').innerHTML = '';
  const sw = shuffle(PAIRS.map(p => p[1])), slots = shuffle(BOOKS.slice());
  spks = sw.map((w, i) => { const el = document.createElement('div'); el.className = 'spk'; el.style.left = SPX[i]+'px'; el.style.top = SPY+'px'; el.innerHTML = SPK_SVG; $('layer').appendChild(el); return { w, x: SPX[i], y: SPY, el, done: false }; });
  books = PAIRS.map((p, i) => { const s = slots[i]; const el = document.createElement('div'); el.className = 'book home'; el.style.width = s.w+'px'; el.style.height = s.h+'px'; el.innerHTML = ((BSTYLE === '2' || BSTYLE === '3') && PEEK[p[0]] ? `<img class="peek" src="${PEEK[p[0]]}" alt="">` : '') + (s.psrc ?  `<img src="${s.bsrc}" alt="">${BSTYLE === '4' && PEEK[p[0]] ? `<img class="cov" src="${PEEK[p[0]]}" alt="">` : ''}<img class="pg" src="${s.psrc}" alt="" style="transform-origin:${s.px}% ${s.py}%">` : `<img src="${s.src}" alt="">`); $('layer').appendChild(el); const b = { w: p[0], bw: s.w, bh: s.h, hx: s.x, hy: s.y, x: s.x, y: s.y, el, held: null, done: false, tilt: BSTYLE !== '1' ? TILT[i] : 0, scl: BSTYLE !== '1' ? SCL[i] : 1 }; place(b); return b; });
  matched = 0; miss = 0; score(); live = true;
}
/* the panel changes the books' look at once: tilt, the peeking drawing or the drawing on the cover */
function restyleBooks(v){ if (v === '4') v = '1'; const H = document.documentElement; H.classList.remove('books-' + BSTYLE); BSTYLE = v; H.classList.add('books-' + v);
  books.forEach((b, i) => { b.el.querySelectorAll('.peek,.cov').forEach(x => x.remove()); const src = PEEK[b.w]; b.tilt = v !== '1' ? TILT[i] : 0; b.scl = v !== '1' ? SCL[i] : 1;
    if (src && (v === '2' || v === '3')) b.el.insertAdjacentHTML('afterbegin', `<img class="peek" src="${src}" alt="">`);
    if (src && v === '4') { const pg = b.el.querySelector('.pg'); pg && pg.insertAdjacentHTML('beforebegin', `<img class="cov" src="${src}" alt="">`); }
    if (!b.held && !b.done) place(b); }); }
try { window.FX && FX.on((k, v) => { if (k === 'books') restyleBooks(v); }); } catch(e) {}
function place(b, rot = b.tilt || 0, sc = b.scl || 1){ b.el.style.left = b.x+'px'; b.el.style.top = b.y+'px'; b.el.style.transform = `rotate(${rot}deg) scale(${sc})`; }
const rhymes = (bw, sw) => PAIRS.some(p => p[0] === bw && p[1] === sw);

/* ---- hands: mouse gives one, camera gives up to two ---- */
const HANDS = [ { on: false, x: 500, y: 600, pinch: false, was: false, held: null, hov: null, dwell: 0, said: null, base: [470, 1250] },
                { on: false, x: 650, y: 600, pinch: false, was: false, held: null, hov: null, dwell: 0, said: null, base: [660, 1250] } ];
function targetAt(h){
  if (h.held) { let best = null, bd = 64; for (const s of spks) { if (s.done) continue; const d = Math.hypot(h.x - s.x, h.y - s.y); if (d < bd) { bd = d; best = s; } } return best; }
  let best = null, bd = 1e9;
  for (const s of spks) { if (s.done) continue; const d = Math.hypot(h.x - s.x, h.y - s.y); if (d < 40 && d < bd) { bd = d; best = s; } }
  if (best) return best;
  for (const b of books) { if (b.done || b.held) continue; if (h.x > b.x - 6 && h.x < b.x + b.bw + 6 && h.y > b.y - 6 && h.y < b.y + b.bh + 6) { const d = Math.hypot(h.x - b.x - b.bw/2, h.y - b.y - b.bh/2); if (d < bd) { bd = d; best = b; } } }
  return best;
}
function grab(h){
  const t = h.hov; if (!t || !books.includes(t) || t.held || t.done) return;
  h.held = t; t.held = h; t.el.classList.remove('home'); t.el.classList.add('held'); PLAY('pop'); speak(t.w); h.said = t;
  $('tip').textContent = 'הביאו את הספר לרמקול שמתחרז, ופתחו את היד'; coach(3);
}
function release(h){
  const b = h.held; if (!b) return;
  h.held = null; b.held = null; b.el.classList.remove('held');
  const s = targetAt(h);
  if (s && spks.includes(s)) {
    if (rhymes(b.w, s.w)) {
      b.done = true; s.done = true; s.el.classList.add('done'); s.el.classList.remove('play');
      b.el.classList.add('home'); const sc = 78 / b.bw; b.x = s.x - b.bw/2; b.y = SPY - b.bh + 6; place(b, 0, sc); b.el.style.zIndex = 2;
      b.el.classList.add('done'); sfx('PLOP!', s.x - 80, SPY - 190); PLAY('win'); speak(`${b.w}, ${s.w}!`);
      matched++; score(); coach(5);
      $('tip').textContent = matched < 5 ? 'יפה! עוד ספר' : 'כל הספרים במקום!';
      if (matched === 5) { live = false; setTimeout(finish, 1500); }
      return;
    }
    miss++; sfx('BUMP!', s.x - 80, SPY - 150); PLAY('oops'); speak(`${b.w}, ${s.w}? No!`);
    $('tip').textContent = 'זה לא מתחרז. הקשיבו שוב ונסו רמקול אחר';
  }
  b.el.classList.add('home'); b.x = b.hx; b.y = b.hy; place(b);
}
function finish(){
  const stars = miss === 0 ? 3 : miss <= 2 ? 2 : 1;
  try { if (parent !== window) parent.postMessage({ rhyme: 'done', stars: stars }, '*'); } catch(e) {}
  if (parent !== window) return;   /* inside the site the shared stage card takes over */
  const o = document.createElement('div'); o.className = 'over';
  o.innerHTML = `<h1>${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</h1><p>${miss === 0 ? 'כל חמשת הספרים, בלי אף טעות!' : `סידרתם את כל הספרים, עם ${miss === 1 ? 'טעות אחת' : miss + ' טעויות'}.`}<br>אלה אותן מילים מהעפיפונים. מכירים אותן כבר?</p><button class="btn">עוד סיבוב</button>`;
  st.appendChild(o); st.classList.add('free');
  o.querySelector('button').addEventListener('click', () => { o.remove(); if (mode === 'mouse') st.classList.remove('free'); setup(); });
}

/* ---- the arm: her own drawing of the hose and glove, two poses (open / holding a book).
   The drawing is pinned at its hose end below the stage and turned and stretched so the glove reaches the hand. ---- */
const ARM = {"open": {"w": 555, "h": 482, "B": [136.5, 481.5], "P": [481.5, 66.8]}, "open_m": {"w": 555, "h": 482, "B": [418.5, 481.5], "P": [73.5, 66.8]}, "hold": {"w": 442, "h": 578, "B": [136.5, 578.2], "P": [351.0, 5.2]}, "hold_m": {"w": 442, "h": 578, "B": [305.5, 578.2], "P": [91.0, 5.2]}}, ARMIMG = {"open": "img/arm-open.webp?v=202612271741", "open_m": "img/arm-open_m.webp?v=202612271741", "hold": "img/arm-hold.webp?v=202612271741", "hold_m": "img/arm-hold_m.webp?v=202612271741"};
const armEls = [0, 1].map(() => {
  const o = {};
  for (const k of ['open', 'hold', 'open_m', 'hold_m']) {
    const el = document.createElement('img'); el.className = 'armimg'; el.alt = ''; el.src = ARMIMG[k];
    el.style.width = ARM[k].w + 'px'; el.style.height = ARM[k].h + 'px'; el.style.opacity = 0;
    st.appendChild(el); o[k] = { el, a: ARM[k] };
  }
  return o;
});
/* no stretching: the drawing keeps its shape and only turns (so the hose heads down toward its base) and grows or
   shrinks as one piece. Near you (low on the screen) it is a little bigger and the screen's bottom hides more of the hose;
   up at the dresser it is a touch smaller and you see the whole arm, its end always just below the screen */
const depth = y => Math.max(0, Math.min(1, (y - 234) / (720 - 234)));
function armPose(o, S, T, on){
  const A = o.a, v0x = A.P[0] - A.B[0], v0y = A.P[1] - A.B[1], vx = T[0] - S[0], vy = T[1] - S[1];
  const th0 = Math.atan2(v0y, v0x), ang = Math.atan2(vy, vx) - th0, L = Math.hypot(v0x, v0y), d = Math.hypot(vx, vy) || 1;
  const need = (826 + 24 - T[1]) / (L * Math.max(.3, -vy / d));      /* just long enough that the hose's end stays off screen */
  const s = Math.max(1.0 + .2*depth(T[1]), need);
  o.el.style.transform = `translate(${T[0]}px,${T[1]}px) rotate(${ang}rad) scale(${s}) translate(${-A.P[0]}px,${-A.P[1]}px)`;
  o.el.style.opacity = on ? 1 : 0;
  return ang;
}
let armLast = performance.now();
function drawArms(t){
  const now = performance.now(), dt = Math.min(.05, (now - armLast) / 1000); armLast = now;
  HANDS.forEach((h, i) => {
    const g = $('g' + i); g.style.display = 'none';
    const E = armEls[i];
    if (!h.on) { for (const k in E) E[k].el.style.opacity = 0; return; }
    const held = !!h.held, bob = Math.sin(t*2.1 + i)*3;
    const T = held ? [h.x + 20, h.y + 10 + bob] : [h.x, h.y + 30 + bob];
    if (!h.sm) h.sm = T.slice();
    const f = 1 - Math.exp(-dt * 14);                 // the glove trails the hand a touch, so the swing reads as natural
    h.sm[0] += (T[0] - h.sm[0]) * f; h.sm[1] += (T[1] - h.sm[1]) * f;
    const S = [h.base[0] + Math.sin(t*.8 + i)*8, h.base[1]];
    /* her drawing leans right; when the hand goes left of the hose end, the mirrored drawing takes over so the glove stays upright */
    if (h.mir === undefined) h.mir = i === 1;
    if (h.sm[0] < S[0] - 60) h.mir = true; else if (h.sm[0] > S[0] + 60) h.mir = false;
    let ang = 0;
    for (const k of ['open', 'hold', 'open_m', 'hold_m']) {
      const on = (k.startsWith('hold') === held) && (k.endsWith('_m') === h.mir);
      const a = armPose(E[k], S, h.sm, on); if (on) ang = a;
    }
    if (held) { const b = h.held; b.x = h.sm[0] - b.bw/2; b.y = h.sm[1] - b.bh + 6; const d = depth(h.sm[1]); place(b, Math.max(-14, Math.min(14, ang * 57.3 * .5)), (78 / b.bw) + (.92 - 78 / b.bw)*d); b.el.style.zIndex = 8; }
  });
  $('arms').innerHTML = '';
}

/* ---- listening: rest on a book or a speaker and it speaks ---- */
const ring = $('ring'), rc = ring.querySelector('circle');
function listen(dt){
  let showRing = false;
  for (const s of spks) s.el.classList.remove('hot', 'play');
  for (const b of books) b.el.classList.remove('hot');
  HANDS.forEach(h => {
    if (!h.on || !live) return;
    if (mode === 'cam' && h.pinch && !h.held) return;
    const t = targetAt(h);
    if (t !== h.hov) { h.hov = t; h.dwell = 0; if (t !== h.said) h.said = null; if (t && books.includes(t) && !h.held && (FLUTTER || BSTYLE !== '1')) PLAY('flip'); }
    if (!t) return;
    t.el.classList.add('hot');
    if (spks.includes(t) && speechSynthesis.speaking && h.said === t) t.el.classList.add('play');
    if (h.said !== t) {
      h.dwell += dt; showRing = true;
      ring.style.left = h.x+'px'; ring.style.top = h.y+'px'; rc.style.strokeDashoffset = 188.5 * (1 - Math.min(1, h.dwell/.6));
      if (h.dwell >= .6) { h.said = t; speak(t.w); if (spks.includes(t)) { t.el.classList.add('heard'); if (h.held) coach(4); } else coach(2); }
    }
  });
  ring.style.display = showRing ? 'block' : 'none';
}

let last = performance.now();
(function tick(now){ const dt = Math.min(.05, (now-last)/1000); last = now; const t = (now-T0)/1000; listen(dt); drawArms(t); requestAnimationFrame(tick); })(last);

/* ---- camera: index tip + thumb tip, pinch to grab ---- */
let SIDE = 'Right';
let pracOn = false, pstep = 0, pcount = 0;
function pracShow(){ pracOn = true; pstep = 0; pcount = 0; $('prac').style.display = 'flex'; $('tip').style.visibility = 'hidden'; pmark(); }
function pmark(){ ['p0','p1','p2'].forEach((id, i) => { $(id).className = i < pstep ? 'ok' : i === pstep ? 'now' : ''; }); }
function pracEnd(){ if (!pracOn) return; pracOn = false; $('prac').style.display = 'none'; $('tip').style.visibility = 'visible'; }
$('pskip').addEventListener('click', pracEnd);
function pracFrame(v, hand, isClosed){
  const c = $('pc').getContext('2d'), VW = v.videoWidth || 1280, VH = v.videoHeight || 720;
  const sw = VW, sh = VW * 250 / 400, sy = (VH - sh) / 2;
  c.save(); c.translate(400, 0); c.scale(-1, 1); c.drawImage(v, 0, Math.max(0, sy), sw, Math.min(VH, sh), 0, 0, 400, 250); c.restore();
  const g = $('pg');
  if (!hand) { g.style.display = 'none'; $('pwait').innerHTML = '<span>הרימו את ' + (SIDE === 'Right' ? 'יד ימין' : 'יד שמאל') + ' מול המצלמה</span>'; pcount = 0; return; }
  $('pwait').innerHTML = '';
  g.src = isClosed ? IMG.grab : IMG.open; g.style.display = 'block';
  const sy0 = Math.max(0, sy), sh0 = Math.min(VH, sh);
  g.style.left = (hand[0] * 400) + 'px'; g.style.top = ((hand[1] * VH - sy0) / sh0 * 250) + 'px';
  g.style.transform = `translate(-50%,-80%) scale(${isClosed ? .92 : 1})`;
  if (pstep >= 3) return;
  const want = pstep === 1;                       // step 1 wants a fist, steps 0 and 2 an open hand
  pcount = (isClosed === want) ? pcount + 1 : 0;
  if (pcount > 8) {
    pstep++; pcount = 0; pmark();
    if (pstep === 3) { $('ph').textContent = 'Great!'; speak('Great!'); setTimeout(pracEnd, 1300); }
  }
}
async function startCam(){
  const tip = $('tip');
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: false }); }
  catch(e) { noCam(); return; }
  const v = $('vid'); v.srcObject = stream; await v.play();
  tip.textContent = 'טוען זיהוי ידיים…';
  let lm;
  try {
    const mp = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14');
    const fs = await mp.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
    const opts = d => ({ baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', delegate: d }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: .35, minHandPresenceConfidence: .35, minTrackingConfidence: .35 });
    try { lm = await mp.HandLandmarker.createFromOptions(fs, opts('GPU')); } catch(_) { lm = await mp.HandLandmarker.createFromOptions(fs, opts('CPU')); }
  } catch(e) { noCam(); return; }
  mode = 'cam'; st.classList.add('free');
  coach(0);
  const VW = v.videoWidth || 1280, VH = v.videoHeight || 720;
  const H = HANDS[0];
  let lost = 0, lastT = -1, sm = null, closed = false, openFor = 0;
  (function loop(){
    if (v.currentTime !== lastT) {
      lastT = v.currentTime;
      const res = lm.detectForVideo(v, performance.now());
      const all = res.landmarks || [];
      // which hand is it? look where the thumb side is: wrist -> index knuckle vs wrist -> little-finger knuckle (mirrored view)
      let h = null, best = 1e9;
      for (const lmk of all) {
        const w = lmk[0], ix = lmk[5], pk = lmk[17];
        const z = ((1-ix.x)-(1-w.x))*(pk.y-w.y) - (ix.y-w.y)*((1-pk.x)-(1-w.x));
        const isRight = z > 0;
        if (SIDE !== 'Any' && isRight !== (SIDE === 'Right')) continue;   // with a chosen hand, the other is ignored
        const d = sm ? Math.hypot((1-w.x) - sm[0][0], w.y - sm[0][1]) : 0;
        if (d < best) { best = d; h = lmk; }
      }
      if (pracOn && !h) pracFrame(v, null, false);
      if (!h) { if (++lost > (H.held ? 18 : 8)) {   /* holding a book: a short loss of the hand does not drop it */ if (H.held) release(H); H.on = false; sm = null; } }
      else {
        lost = 0;
        const P = h.map(p => [(1 - p.x), p.y]);
        sm = sm ? sm.map((q, i) => [q[0]*.5 + P[i][0]*.5, q[1]*.5 + P[i][1]*.5]) : P;
        const c = [0,5,9,13,17].reduce((a, i) => [a[0] + sm[i][0]/5, a[1] + sm[i][1]/5], [0, 0]);
        const tx = Math.max(0, Math.min(1101, (c[0] - .2) / .6 * 1101)),   /* the far sides are reached without the hand leaving the camera */ ty = Math.max(0, Math.min(826, (c[1] - .1) / .7 * 826));
        if (!H.on) { H.x = tx; H.y = ty; } H.on = true;
        H.x += (tx - H.x) * .5; H.y += (ty - H.y) * .5;
        const w = sm[0], palm = Math.hypot((w[0]-sm[9][0])*VW, (w[1]-sm[9][1])*VH) || 1;
        const tips = [8,12,16,20].reduce((a, i) => a + Math.hypot((sm[i][0]-w[0])*VW, (sm[i][1]-w[1])*VH), 0) / 4 / palm;
        const now = closed ? tips < 1.6 : tips < 1.3;
        if (pracOn) { pracFrame(v, c, now); closed = now; H.pinch = now; H.on = false; return requestAnimationFrame(loop); }
        if (now && !closed && live) { H.hov = targetAt(H); grab(H); }
        openFor = now ? 0 : openFor + 1;
        if (!now && closed && openFor < 3) { H.pinch = true; return requestAnimationFrame(loop); }   /* the hand must stay open a moment before the book drops */
        if (!now && closed) release(H);
        closed = now; H.pinch = now;
        if (cstep === 0) coach(1);
      }
    }
    requestAnimationFrame(loop);
  })();
}
let cstep = -1;
function coach(n){
  if (n <= cstep && n !== 0) return; cstep = n;
  const cam = mode === 'cam';
  const T = cam ? ['הרימו יד מול המצלמה', 'יד פתוחה על ספר, ושומעים אותו', 'סגרו אגרוף כדי לתפוס', 'קרבו את הספר לרמקולים', 'שמעתם חרוז? פתחו את היד']
                : ['', 'עמדו עם העכבר על ספר, כדי לשמוע אותו', 'לחצו כדי לתפוס אותו', 'עברו עם הספר ליד הרמקולים, והקשיבו', 'שמעתם חרוז? לחצו כדי להניח'];
  if (n >= 5) { $('bc').classList.remove('on'); $('tip').style.visibility = 'visible'; return; }
  $('tip').style.visibility = 'hidden';
  $('bct').textContent = T[n]; const g = n === 2 ? IMG.grab : IMG.open;
  $('bci').src = g; $('bci').style.display = cam ? 'block' : 'none'; $('bci').classList.toggle('pulse', n === 2 || n === 4);
  $('bc').classList.add('on');
}
function noCam(){ $('tip').style.visibility = 'hidden'; $('bct').textContent = 'צריך מצלמה כדי לשחק'; $('bc').classList.add('on'); }
/* no start screen and no choosing a hand: whichever hand comes up first plays; a coach shows one step at a time */
SIDE = 'Any'; setup();
/* inside the site this room loads while the kite is still flying down the hallway: the camera and hand tracking
   (heavy to start) wait until the camera has arrived, so the flight stays smooth */
if ((function(){ try { const f = window.frameElement; return !!(f && (f.name === 'pre' || f.dataset.pre === '1')); } catch(e) { return false; } })()) addEventListener('message', function go(e){ if (e.data && e.data.go) { removeEventListener('message', go); startCam(); } });
else startCam();
}

{
const $ = id => document.getElementById(id);
const st = $('st');
function fit(){ if (!st) return; const K = Math.min(innerWidth/1101, innerHeight/826); st.style.transform = `translate(${(innerWidth-1101*K)/2}px,${(innerHeight-826*K)/2}px) scale(${K})`; }
addEventListener('resize', fit); fit();

const GAMES = [ { file: 'games/cat/?v=202612271741', name: 'Up Up with the Cat', skill: 'דיבור' },
                { file: 'games/kites/?v=202612271741', name: 'Kite Rhymes', skill: 'קריאה' },
                { file: 'games/books/?v=202612271741', name: 'What a Mess!', skill: 'שמיעה' } ];
const today = new Date().toISOString().slice(0, 10);
let done = [false, false, false];
try { const s = JSON.parse(localStorage.getItem('rhymes-' + today) || 'null'); if (Array.isArray(s)) done = s; } catch(e) {}
function save(){ try { localStorage.setItem('rhymes-' + today, JSON.stringify(done)); } catch(e) {} }
function paint(){}
let daily = false, cur = -1;
function setSrc(el, i){ el.src = GAMES[i].file; }
function open(i){
  cur = i; $('fr').name = ''; delete $('fr').dataset.pre; $('fr').src = GAMES[i].file;
  $('home').style.display = 'none'; $('play').style.display = 'block'; $('next').style.display = 'none';
  document.querySelectorAll('#jump button').forEach(x => x.classList.toggle('cur', +x.dataset.g === i));
}
/* ---- stage 2 -> 3, her hallway: the left kite lets go of the string and flies off to the left; the camera follows it
   through the hallway she drew (lamp, picture, wall light, the stool with the flowers, the spilled bottle, the ball);
   at the stool the kite shoots up to the ceiling, and we carry on until the camera stops in the books room, where game 3 starts.
   World = [books room][hallway][kites room], laid out left to right in the books game's own stage units. ---- */
const HALL = 'assets/hallway/hallway.webp', KITEFLY = 'assets/hallway/flying-kite.png';   /* the flying kite: her left kite without the string's tie line */
/* ---- the hallway after the kites: her things in their "before" poses; as the kite passes each one it moves to where she drew it after (option 'hall' 3) ---- */
const HP = {"parts": {"picture": {"box": [902.4, 91.2, 994.8, 255.2], "p": [953.6, 92.8], "pe": [940.19, 92.71], "A": 9.5}, "lamp": {"box": [727.6, 169.6, 877.2, 515.6], "p": [876.0, 515.6], "pe": [875.6, 515.6], "A": 0.0}, "sconce_rest": {"box": [558.8, 24.8, 674.4, 140.4], "p": [612.0, 120.0], "pe": [621.31, 119.89], "A": 14.5}, "shade": {"box": [642.0, 27.2, 675.2, 59.6], "p": [659.6, 44.8], "pe": [688.94, 51.53], "A": -101.0}, "vase": {"box": [442.4, 227.6, 543.6, 391.2], "p": [472.0, 388.8], "pe": [498.51, 380.08], "A": 45.5}, "stool": {"box": [467.6, 370.0, 544.0, 504.8], "p": [540.0, 504.8], "pe": [533.15, 511.74], "A": -17.5}, "bottle": {"box": [560.8, 553.2, 604.0, 668.0], "p": [562.4, 667.2], "pe": [571.8, 669.87], "A": 105.5}, "ball": {"box": [815.6, 615.6, 941.2, 739.2], "p": [878.0, 738.4], "pe": [895.53, 736.72], "A": 13.5}}, "after": {"picture": [898.8, 91.2, 990.8, 259.6], "lamp": [728.0, 170.0, 876.8, 515.2], "sconce": [554.8, 31.2, 707.2, 139.6], "stool": [385.6, 242.8, 571.6, 497.2], "bottle": [398.4, 632.8, 567.2, 764.4], "ball": [820.4, 615.2, 943.2, 738.8]}, "neck": [458.53, 680.52]}, HPATH = 'assets/hallway/parts/';
function hallMess(hall, left, top, K){
  hall.src = HPATH + 'base.webp';   /* the hallway without the things */
  const el = document.createElement('div');
  el.style.cssText = `position:absolute;left:${left}px;top:${top}px;width:1101px;height:826px;transform-origin:0 0;transform:scale(${K});pointer-events:none`;
  const im = (src, b, z) => { const i = document.createElement('img'); i.src = HPATH + src; i.alt = '';
    i.style.cssText = `position:absolute;left:${b[0]}px;top:${b[1]}px;width:${b[2] - b[0]}px;height:${b[3] - b[1]}px;z-index:${z}`; el.appendChild(i); return i; };
  const ORDER = ['lamp', 'picture', 'sconce_rest', 'shade', 'ball', 'stool', 'vase', 'bottle'];
  const P = {}, AFT = {};
  ORDER.forEach(k => { const d = HP.parts[k], i = im(k + '.webp', d.box, k === 'lamp' ? 1 : 2); i.style.transformOrigin = `${d.p[0] - d.box[0]}px ${d.p[1] - d.box[1]}px`; P[k] = { i, d, t: null }; });
  Object.entries(HP.after).forEach(([g, b]) => { AFT[g] = im('after_' + g + '.webp', b, 3); AFT[g].style.opacity = 0; });
  const nk = HP.neck, ab = HP.after.bottle;
  /* her pick, "lively": how long each takes, and where the kite sets it off */
  const DUR = { picture: 1300, sconce_rest: 1300, shade: 1300, lamp: 1100, ball: 1000, stool: 1000, vase: 1000, bottle: 1300 }, DELAY = { stool: 200 };
  const TRIG = { picture: 954, ball: 878, lamp: 800, bottle: 590, stool: 520, vase: 505 }, LEAD = 40;
  const GRP = { sconce_rest: 'sconce', shade: 'sconce', vase: 'stool', stool: 'stool' };
  const cl = x => Math.max(0, Math.min(1, x)), eio = x => x*x*(3 - 2*x), back = (x, s) => { x -= 1; return 1 + x*x*((s + 1)*x + s); };
  const damped = (x, f, d) => 1 - Math.exp(-d*x)*Math.cos(f*2*Math.PI*x);
  function pose(k, s){ const { A, p, pe } = P[k].d; let ang = 0, px = p[0], py = p[1];
    const go = g => { px = p[0] + (pe[0] - p[0])*g; py = p[1] + (pe[1] - p[1])*g; };
    if (k === 'picture') { ang = s > 0 ? A*damped(s, 1.7, 4) : 0; go(eio(s)); }
    else if (k === 'sconce_rest') { ang = s > 0 ? A*damped(s, 1.3, 4) : 0; go(eio(s)); }
    else if (k === 'lamp') ang = s > 0 && s < 1 ? -7*Math.abs(Math.sin(Math.PI*2*s))*(1 - s) : 0;   /* rocks onto one leg and back */
    else if (k === 'ball') { ang = A*eio(s); go(eio(s)); if (s > 0) py -= 22*Math.sin(Math.PI*Math.min(1, s*1.6)); }
    else if (k === 'shade') { const j = cl(s/.3), f = cl((s - .3)/.7);   /* jiggles, pops off, tumbles to where she drew it */
      ang = (f === 0 ? 12*Math.sin(j*Math.PI*3) : 0) + A*eio(f) + (f ? 140*Math.sin(Math.PI*f) : 0); go(eio(f)); py -= 90*4*f*(1 - f); }
    else if (k === 'vase' || k === 'stool') { const g = s > 0 ? back(s, 2) : 0; ang = A*g; go(Math.min(1, g)); }   /* almost falls, catches itself */
    else if (k === 'bottle') { const w = cl(s/.25), f = cl((s - .25)/.45), b = cl((s - .7)/.3);
      ang = (f === 0 ? 9*Math.sin(w*Math.PI*2) : 0) + A*f*f + (b ? -5*Math.sin(b*Math.PI) : 0); go(f*f); if (b) py -= 10*Math.sin(b*Math.PI); }
    return `translate(${px - p[0]}px,${py - p[1]}px) rotate(${-ang}deg)`; }
  let last = null, sounds = {};
  function draw(now){
    const gf = {};
    ORDER.forEach(k => { const o = P[k], s = o.t === null ? 0 : cl((now - o.t)/SP(DUR[k])); o.s = s; o.i.style.transform = pose(k, s);
      const g = GRP[k] || k; gf[g] = Math.min(gf[g] ?? 1, cl((s - .88)/.12)); });
    ORDER.forEach(k => { const g = GRP[k] || k; P[k].i.style.opacity = 1 - gf[g]; });
    Object.entries(gf).forEach(([g, f]) => { const a = AFT[g]; a.style.opacity = f > 0 ? 1 : 0;
      if (g === 'bottle') { const r = 30 + 260*f, mx = nk[0] - ab[0] - 16, my = nk[1] - ab[1] + 12;   /* the spill spreads out of the neck */
        a.style.webkitMaskImage = a.style.maskImage = `radial-gradient(circle at ${mx}px ${my}px, #000 ${r}px, transparent ${r + 18}px)`; }
      else a.style.opacity = f; });
    return ORDER.every(k => P[k].s >= 1);
  }
  const SND = { picture: 'boing', lamp: 'bounce', ball: 'bounce', shade: 'pop', vase: 'whoosh', bottle: 'land' };
  const start = (k, now) => { if (P[k].t !== null) return; P[k].t = now + SP(DELAY[k] || 0); SND[k] && setTimeout(() => PLAY(SND[k]), SP(k === 'bottle' ? 700 : 120)); };
  let looping = false;
  const loop = now => { if (!el.isConnected) return; if (!draw(now)) requestAnimationFrame(loop); else looping = false; };
  draw(performance.now());
  return { el, tick(kx, ky, rising){ const now = performance.now();
    Object.entries(TRIG).forEach(([k, x]) => { if (kx <= x + LEAD) start(k, now); });
    if (rising && ky <= 150) { start('sconce_rest', now); start('shade', now); }   /* the wall lamp only as the kite goes up past it */
    if (!looping) { looping = true; requestAnimationFrame(loop); } } };
}
function hallway(){
  const W = innerWidth, H = innerHeight, K = Math.min(W/1101, H/826), ox = (W - 1101*K)/2, oy = (H - 826*K)/2;
  const PX = 871.2;                                   /* her hallway sits here, right after the dresser (stage units) */
  const X0 = Math.round(ox + (PX + 1101)*K);          /* where the kites room begins */
  const old = $('fr'), play = $('play');
  let kite = null;
  const pan = document.createElement('div');
  pan.style.cssText = 'position:absolute;inset:0;overflow:hidden;background:#fff';
  const inner = document.createElement('div');
  inner.style.cssText = `position:absolute;left:0;top:0;width:${X0 + W}px;height:${H}px;transform:translateX(${-X0}px);will-change:transform`;
  const nf = document.createElement('iframe');
  nf.title = 'משחק'; nf.allow = 'camera; microphone; autoplay'; nf.name = 'pre';   /* its camera starts only when we arrive */
  nf.style.cssText = `position:absolute;left:0;right:auto;top:0;width:${W}px;height:${H}px;border:0`;
  nf.src = GAMES[2].file;
  const blue = document.createElement('div');
  blue.style.cssText = `position:absolute;left:${ox + (PX + 1030)*K}px;top:0;width:${X0 - (ox + (PX + 1030)*K) + 4}px;height:${H}px;background:#2c6abb`;
  const hall = document.createElement('img');
  hall.src = HALL; hall.alt = '';
  hall.style.cssText = `position:absolute;left:${ox + PX*K}px;top:${oy}px;width:${1101*K}px;height:${826*K}px;pointer-events:none`;
  const mess = window.FX && FX.opt('hall') === '3' ? hallMess(hall, ox + PX*K, oy, K) : null;
  inner.append(blue, hall); mess && inner.append(mess.el); inner.append(nf); pan.appendChild(inner); play.insertBefore(pan, old);   /* the room is on top; its see-through sides show the hallway going on */
  old.style.willChange = 'transform';
  /* while the books room loads out of sight, the cat cheers; the kite lets go as he finishes */
  let started = false;
  const start = () => { if (started || !pan.isConnected) return; started = true;
    try { kite = old.contentWindow.releaseKite && old.contentWindow.releaseKite('L'); } catch(err) {}
    PLAY('fly'); setTimeout(() => PLAY('whoosh', SP(1800)), SP(900)); flight(); };
  try { const u = catVoice(new SpeechSynthesisUtterance('Wow! That is not all!')); u.onend = () => setTimeout(start, 150);
    speechSynthesis.cancel(); speechSynthesis.speak(u); } catch(e) {}
  setTimeout(start, 3600);
  function flight(){
  let fly = null;
  if (kite) { fly = document.createElement('img'); fly.src = KITEFLY; fly.alt = '';
    fly.style.cssText = `position:fixed;left:0;top:0;width:${kite.w}px;height:${kite.h}px;z-index:30;pointer-events:none;transform-origin:50% 25%`;
    document.body.appendChild(fly); }
  const ease = x => x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3)/2, cl = x => Math.max(0, Math.min(1, x));
  const T = SP(6300), Q = T/6300, t0 = performance.now();   /* every time below follows the chosen pace */
  const kx0 = kite ? X0 + kite.x : 0, ky0 = kite ? kite.y : 0;
  const HALLHITS = [{ u: .18, w: 'SWISH!', s: 'whoosh', p: .6, dy: -60 }, { u: .42, w: 'BUMP!', s: 'bounce', p: 1, dy: -40 }, { u: .66, w: 'WOBBLE!', s: 'boing', p: .8, dy: 60 }, { u: .9, w: 'CRASH!', s: 'land', p: 1.4, dy: 80 }];
  const sx = ox + (PX + 518)*K - (kite ? kite.w/2 : 0), sy = oy + 300*K - (kite ? kite.h*.3 : 0);   /* above the stool with the flowers */
  document.querySelectorAll('#jump button').forEach(x => x.classList.toggle('cur', +x.dataset.g === 2));
  (function step(now){
    if (!pan.isConnected) { fly && fly.remove(); return; }   /* a dev preview button cut it short */
    const ms = (now - t0)/Q, c = X0*ease(cl((ms - 350)/6300));
    inner.style.transform = `translateX(${c - X0}px)`; old.style.transform = `translateX(${c}px)`;
    if (fly) {
      const u = ease(cl((ms - 150)/4400)), v = cl((ms - 4150)/1250);
      let x = kx0 + (sx - kx0)*u, y = ky0 + (sy - ky0)*u + Math.sin(ms/330)*14*K*(1 - v);
      if (v > 0 && !fly.up) { fly.up = 1; PLAY('fly'); }
      if (window.FX && FX.opt('hall') === '2') HALLHITS.forEach(h => { if (!h.done && u >= h.u) { h.done = true;
        const fx = x - X0 + c + kite.w/2, fy = y + kite.h*.3;
        hsfx(h.w, fx + (h.dx || 0)*K, fy + (h.dy || 0)*K, 'kn'); PLAY(h.s);
        pan.animate([{ translate: '0 0' }, { translate: `${-7*h.p}px ${4*h.p}px` }, { translate: `${6*h.p}px ${-4*h.p}px` }, { translate: `${-3*h.p}px ${2*h.p}px` }, { translate: '0 0' }], { duration: 320 }); } });
      let r = -8 + Math.sin(ms/330)*9 - u*10;
      y -= v*v*(sy + kite.h + 160); x -= v*90*K; r += v*25;
      fly.style.transform = `translate(${x - X0 + c}px,${y}px) rotate(${r}deg)`;
      mess && mess.tick((x + kite.w/2 - ox - PX*K)/K, (y + kite.h*.3 - oy)/K, v > 0);
    }
    if (!fly && mess) { const u2 = ease(cl((ms - 150)/4400)); mess.tick(1180 + (518 - 1180)*u2, ms > 4150 ? 100 : 300, ms > 4150); }
    if (ms < 6300 + 400) requestAnimationFrame(step);
    else {   /* arrived: the books room is the game now */
      old.remove(); fly && fly.remove();   /* the hallway stays: it is the same world, just off to the right */
      nf.id = 'fr'; cur = 2;
      try { nf.contentWindow.postMessage({ go: true }, '*'); } catch(e) {}
    }
  })(t0);
  }
}

/* ---- DEV ONLY: the goodbye's hand layout. Each piece keeps its left/top (in % of the screen) and its size; the stripes keep their colours ---- */
const ENDLAY_KEY = 'endLayout1';
const END_LAYOUT = {"cat":{"x":15.36,"y":22.69,"w":0,"s":1},"title":{"x":22,"y":29.36,"w":56,"s":1},"he":{"x":22,"y":39.86,"w":56,"s":0.735},"stripes":"wrwrwrwrwr"};   /* her arrangement, for every visitor */
function endLayout(){ try { return JSON.parse(localStorage.getItem(ENDLAY_KEY) || 'null') || END_LAYOUT; } catch(e) { return END_LAYOUT; } }
const STRIPES0 = 'wrwrwrwrwr';
function paintStripes(p){ document.querySelectorAll('#end .sp').forEach((d, i) => { d.style.background = (p || STRIPES0)[i] === 'r' ? 'var(--red)' : '#FBF8F1'; }); }
function applyEndLayout(L){
  document.querySelectorAll('#end [data-k]').forEach(el => { const v = L && L[el.dataset.k]; el.style.left = el.style.top = el.style.right = el.style.bottom = el.style.marginTop = el.style.width = el.style.scale = '';
    if (!v) return;
    el.style.left = v.x + 'vw'; el.style.top = v.y + 'vh'; el.style.right = 'auto'; el.style.bottom = 'auto'; el.style.marginTop = '0';
    if (v.w) el.style.width = v.w + 'vw'; el.style.scale = v.s || 1; });
  paintStripes(L && L.stripes);
}
function readEndLayout(){ const L = {};
  document.querySelectorAll('#end [data-k]').forEach(el => { const sc = parseFloat(el.style.scale) || 1, r = el.getBoundingClientRect();
    const w = r.width / sc, h = r.height / sc, cx = r.left + r.width/2, cy = r.top + r.height/2;
    L[el.dataset.k] = { x: +((cx - w/2) / innerWidth * 100).toFixed(2), y: +((cy - h/2) / innerHeight * 100).toFixed(2), w: el.dataset.k === 'cat' || el.dataset.k === 'home' ? 0 : +(w / innerWidth * 100).toFixed(2), s: +sc.toFixed(3) }; });
  L.stripes = [...document.querySelectorAll('#end .sp')].map(d => /red/.test(d.style.background) ? 'r' : 'w').join('');
  return L; }
(function(){
  const E = $('end'), bar = $('edbar'); let drag = null; const sel = new Set();
  const markSel = () => document.querySelectorAll('#end [data-k]').forEach(el => el.classList.toggle('sel', sel.has(el)));
  const box = el => el.getBoundingClientRect();
  const moveBy = (el, dx, dy) => { const L = readEndLayout()[el.dataset.k];
    el.style.left = (L.x + dx / innerWidth * 100) + 'vw'; el.style.top = (L.y + dy / innerHeight * 100) + 'vh'; el.style.right = el.style.bottom = 'auto'; el.style.marginTop = '0'; };
  const scaleBy = (el, f) => { el.style.scale = Math.max(.3, Math.min(3, (parseFloat(el.style.scale) || 1) * f)); };
  bar.addEventListener('click', ev => { const t = ev.target.closest('button'); const a = t && t.dataset.a; if (!a) return; ev.stopPropagation();
    const picked = [...sel];
    if (a === 'edit') { const on = !E.classList.contains('editing');
      if (on) { applyEndLayout(readEndLayout()); E.classList.add('in', 'txt', 'cat', 'bye'); } else { sel.clear(); markSel(); }
      E.classList.toggle('editing', on); t.classList.toggle('on', on); }
    if (a === 'bigger' || a === 'smaller') picked.forEach(el => scaleBy(el, a === 'bigger' ? 1.08 : 1/1.08));
    if (a === 'alignX' && picked.length > 1) { const c0 = box(picked[0]), cx = c0.left + c0.width/2; picked.slice(1).forEach(el => { const r = box(el); moveBy(el, cx - (r.left + r.width/2), 0); }); }
    if (a === 'alignY' && picked.length > 1) { const c0 = box(picked[0]), cy = c0.top + c0.height/2; picked.slice(1).forEach(el => { const r = box(el); moveBy(el, 0, cy - (r.top + r.height/2)); }); }
    if (a === 'centerX') picked.forEach(el => { const r = box(el); moveBy(el, innerWidth/2 - (r.left + r.width/2), 0); });
    if (a === 'flip') document.querySelectorAll('#end .sp').forEach(d => { d.style.background = /red/.test(d.style.background) ? '#FBF8F1' : 'var(--red)'; });
    if (a === 'save') { try { localStorage.setItem(ENDLAY_KEY, JSON.stringify(readEndLayout())); } catch(e) {} t.textContent = 'נשמר ✓'; setTimeout(() => t.textContent = 'שמירה', 1200); }
    if (a === 'copy') { const tx = JSON.stringify(readEndLayout()); (navigator.clipboard ? navigator.clipboard.writeText(tx) : Promise.reject()).then(() => { t.textContent = 'הועתק ✓'; }, () => { prompt('העתיקי:', tx); }); setTimeout(() => t.textContent = 'העתקת מיקומים', 1500); }
    if (a === 'reset') { try { localStorage.removeItem(ENDLAY_KEY); } catch(e) {} applyEndLayout(END_LAYOUT); }
  });
  E.addEventListener('pointerdown', ev => { if (!E.classList.contains('editing') || ev.target.closest('#edbar')) return;
    const el = ev.target.closest('[data-k]');
    if (!el) { const sp = ev.target.closest('.sp'); if (sp) sp.style.background = /red/.test(sp.style.background) ? '#FBF8F1' : 'var(--red)'; sel.clear(); markSel(); return; }
    ev.preventDefault();
    if (ev.shiftKey) { sel.has(el) ? sel.delete(el) : sel.add(el); } else if (!sel.has(el)) { sel.clear(); sel.add(el); }
    markSel();
    el.setPointerCapture(ev.pointerId); drag = { x: ev.clientX, y: ev.clientY, els: [...sel] }; });
  E.addEventListener('pointermove', ev => { if (!drag) return; const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; drag.x = ev.clientX; drag.y = ev.clientY;
    drag.els.forEach(el => moveBy(el, dx, dy)); });
  E.addEventListener('pointerup', () => { drag = null; });
  E.addEventListener('wheel', ev => { if (!E.classList.contains('editing')) return; const el = ev.target.closest('[data-k]'); if (!el) return; ev.preventDefault();
    (sel.has(el) ? [...sel] : [el]).forEach(x => scaleBy(x, ev.deltaY < 0 ? 1.05 : 1/1.05)); }, { passive: false });
  addEventListener('keydown', ev => { if (!E.classList.contains('editing') || !sel.size) return; const st = ev.shiftKey ? 10 : 2;
    const d = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[ev.key]; if (!d) return; ev.preventDefault(); sel.forEach(el => moveBy(el, d[0], d[1])); });
  E.querySelector('.eh').addEventListener('click', ev => { if (E.classList.contains('editing')) ev.stopImmediatePropagation(); }, true);
})();
function endScreen(){
  const E = $('end'), box = E.querySelector('.sps'); box.innerHTML = '';
  for (let i = 0; i < 10; i++) { const d = document.createElement('div'); d.className = 'sp';
    d.style.top = (i*10) + 'vh'; d.style.setProperty('--from', (i % 2 ? '' : '-') + '101%'); d.style.transitionDelay = (i*.09) + 's'; box.appendChild(d); }
  E.className = ''; E.style.display = 'block'; applyEndLayout(endLayout()); $('edbar').querySelector('[data-a="edit"]').classList.remove('on'); void E.offsetWidth;
  E.classList.add('in'); PLAY('whoosh', 900);                   /* the stripes come in, one after another */
  setTimeout(() => PLAY('stage'), 1450);                        /* the whole house cheers */
  setTimeout(() => E.classList.add('txt'), 1500);               /* That is that! */
  setTimeout(() => E.classList.add('cat'), 2100);               /* her cat rises from the bottom */
  setTimeout(() => sayEnd('That is that! See you tomorrow!'), 2700);
  setTimeout(() => E.classList.add('bye'), 3300);               /* נתראה מחר! and the home button */
}
function home(){ $('end').style.display = 'none'; $('fr').src = 'about:blank'; $('play').style.display = 'none'; $('next').style.display = 'none'; $('home').style.display = 'block'; daily = false; paint(); fit(); intro(); }
/* the opening: her hat, the sentence on the crown, a glide down the stripes, knocks on the door; open it and step into game 1 */
const HAT = $('hat');
/* the door swings open (her pick of three tries) */
const doorClass = () => { HAT.classList.add('d3'); };
/* DEV ONLY: switch the teaser off while editing (remembered) */
(function(){ const d = document.createElement('div'); d.id = 'dpick'; d.innerHTML = '<button class="tz" style="width:auto;padding:0 8px;border-radius:999px"></button>';
  $('home').appendChild(d);
  const tzb = d.querySelector('.tz'), tzp = () => { tzb.textContent = 'טיזר: ' + (localStorage.getItem('teaserOn') === '1' ? 'כן' : 'לא'); }; tzp();
  tzb.addEventListener('click', ev => { ev.stopPropagation(); try { localStorage.setItem('teaserOn', localStorage.getItem('teaserOn') === '1' ? '0' : '1'); } catch(e) {} tzp(); }); })();
/* soft door knocks, made in the browser (no audio files) */
const KNOCK = { taps: 2, gap: .22, f: 90, band: 380, dec: .12, vol: 1 };   /* her pick: muffled; louder after her note */
let KCTX = null;
function kctx(){ if (!KCTX) { try { KCTX = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {} } if (KCTX && KCTX.state === 'suspended') KCTX.resume(); return KCTX; }
['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => kctx(), { passive: true }));   // browsers only play sound after a first tap
function knockSound(taps){
  if (window.FX) { FX.play('knock', taps || KNOCK.taps); return; }   /* the version picked in the panel */
  const k = KNOCK, c = kctx(); if (!c) return;
  for (let i = 0; i < (taps || k.taps); i++) {
    const t = c.currentTime + .005 + i*k.gap, accent = i === k.taps - 1 ? 1 : .8;
    const o = c.createOscillator(), og = c.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(k.f*1.6, t); o.frequency.exponentialRampToValueAtTime(k.f, t + .03);
    og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(k.vol*accent, t + .004); og.gain.exponentialRampToValueAtTime(.001, t + k.dec);
    o.connect(og).connect(c.destination); o.start(t); o.stop(t + k.dec + .02);
    const n = c.createBufferSource(), buf = c.createBuffer(1, c.sampleRate*.08, c.sampleRate), d = buf.getChannelData(0);
    for (let j = 0; j < d.length; j++) d[j] = (Math.random()*2 - 1) * Math.pow(1 - j/d.length, 6);
    n.buffer = buf; const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = k.band; fl.Q.value = 1.2;
    const ng = c.createGain(); ng.gain.value = k.vol*.9*accent; n.connect(fl).connect(ng).connect(c.destination); n.start(t);
    /* the wood itself: a short knock around 200-900 Hz, which small speakers can play (the deep thump alone was too quiet on a laptop) */
    const w = c.createOscillator(), wg = c.createGain(); w.type = 'triangle'; w.frequency.setValueAtTime(240, t); w.frequency.exponentialRampToValueAtTime(170, t + .05);
    wg.gain.setValueAtTime(0, t); wg.gain.linearRampToValueAtTime(.55*accent, t + .003); wg.gain.exponentialRampToValueAtTime(.001, t + .09); w.connect(wg).connect(c.destination); w.start(t); w.stop(t + .12);
    const n2 = c.createBufferSource(); n2.buffer = buf; const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 850; f2.Q.value = 2.5;
    const g2 = c.createGain(); g2.gain.value = .9*accent; n2.connect(f2).connect(g2).connect(c.destination); n2.start(t);
  }
}
kctx();   // ready the sound early; it plays at once wherever the browser allows
/* the cat's own goodbye, said out loud with a happy lilt */
/* her pick: Microsoft Mark (US English) in the "playful cat" style; elsewhere the default US voice */
try { speechSynthesis.getVoices(); } catch(e) {}
function sayEnd(w){ try { const u = catVoice(new SpeechSynthesisUtterance(w)); speechSynthesis.cancel(); speechSynthesis.speak(u); } catch(e) {} }
function hsfx(t, x, y, cls){ const d = document.createElement('div'); d.className = 'sfx' + (cls ? ' ' + cls : ''); d.textContent = t; d.style.left = x+'px'; d.style.top = y+'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 1050); }
const htimers = [], hat = (ms, f) => htimers.push(setTimeout(f, ms));
/* sound and pace come from the shared options (shared/fx.js); without it everything still works, silently, at the old pace */
const SP = ms => window.FX ? FX.sp(ms) : ms, PLAY = (n, a) => { try { window.FX && FX.play(n, a); } catch(e) {} };
let opened = false;
/* stage 1 loads quietly behind the hat from the start, waiting (no cat yet); the door click tells it to begin */
let pre1ok = false;
function preload1(){
  const fr = $('fr'), play = $('play'); pre1ok = false;
  fr.name = 'pre'; fr.style.transition = 'none'; fr.style.opacity = 1; fr.style.visibility = 'visible';
  fr.addEventListener('load', () => { pre1ok = true; }, { once: true });
  setSrc(fr, 0); play.style.display = 'block'; $('home').style.zIndex = 3;
}
function go1(){ const fr = $('fr'), send = () => { try { fr.contentWindow.postMessage({ go: true }, '*'); } catch(e) {} };
  if (pre1ok) send(); else fr.addEventListener('load', () => setTimeout(send, 50), { once: true }); }
function intro(){
  preload1();
  htimers.forEach(clearTimeout); htimers.length = 0; opened = false;
  HAT.className = ''; doorClass(); HAT.style.transition = ''; HAT.style.transform = 'none';
  const ws = [...document.querySelectorAll('#tease span')]; ws.forEach(w => w.classList.remove('on'));
  const gap = SP(220), GL = SP(3000);   /* her note: the words come, then a quick ride down */   /* the chosen pace sets the words' rhythm and the glide down the stripes */
  ws.forEach((w, i) => hat(SP(400) + i*gap, () => { w.classList.add('on'); PLAY('pop'); }));
  let t = SP(400) + ws.length*gap + SP(700);
  hat(t, () => { HAT.style.transition = `transform ${GL/1000}s cubic-bezier(.6,0,.25,1)`; HAT.classList.add('scroll'); HAT.style.transform = 'translateY(-107.4vh)'; PLAY('whoosh', Math.min(GL, 1400)); });
  hat(t + GL - 60, () => { PLAY('land'); HAT.animate([{ translate: '0 0' }, { translate: '0 1.2vh' }, { translate: '0 0' }], { duration: 260, easing: 'ease-out' }); });   /* it lands on the door with a little bump */
  /* the knocks start the moment the glide down settles on the door, on a fixed clock so they never wait */
  hat(t + GL + 150, knock);
}
/* each KNOCK! = its word, one bump of the door and one tap of sound, on the same beat */
let knockMuted = false;
function beat(r, dx, dy){
  HAT.classList.remove('knock'); void $('dc').offsetWidth; HAT.classList.add('knock');
  hsfx('KNOCK!', r.right + r.width*dx, Math.max(8, r.top - r.height*.02) + r.height*dy, 'kn');
  const c = kctx(); if (c && c.state === 'running') knockSound(1); else knockMuted = true;
}
function knock(){
  if (opened || $('home').style.display === 'none') return;
  const r = $('hit').getBoundingClientRect();
  beat(r, -.08, 0);
  setTimeout(() => beat(r, .22, .13), 480);
  setTimeout(() => { HAT.classList.remove('knock'); HAT.classList.add('ready'); }, 900);
  hat(4200, knock);
}
/* browsers keep sound off until the first tap or key on the page. If the knocks were silent, the first tap knocks again at once, with sound */
['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => {
  if (!knockMuted || opened) return; knockMuted = false;
  const c = kctx(); if (c) c.resume().then(() => { if (!opened && HAT.classList.contains('ready')) { htimers.forEach(clearTimeout); htimers.length = 0; knock(); } });
}, { passive: true }));
function startDaily(){ daily = true; if (done.every(Boolean)) done = [false, false, false]; const first = done.indexOf(false); open(first); }
/* ONE permission for the whole visit: the door click asks for camera + microphone together, the stream stays open,
   and every game gets copies of its tracks (see the shim in mkgames.py), so no game asks again */
let MEDIA = null, mediaP = null;
window.__getMedia = () => {
  if (MEDIA && MEDIA.getTracks().every(t => t.readyState === 'live')) return Promise.resolve(MEDIA);
  return mediaP || (mediaP = navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' }, audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } })
    .then(s => { MEDIA = s; mediaP = null; return s; }, e => { mediaP = null; throw e; }));
};
$('hit').addEventListener('click', () => {
  if (!HAT.classList.contains('ready') || opened) return; opened = true;
  htimers.forEach(clearTimeout); HAT.classList.add('open');
  /* the real stage 1 loads right away BEHIND the hat; the doorway is a window onto it. As we walk in, the doorway grows
     past the screen's edges and the whole room is revealed from the sides: no cut, no fade, no jump */
  daily = true; cur = 0; const home = $('home');
  $('next').style.display = 'none'; home.style.zIndex = 3; home.classList.add('window');
  PLAY('pop'); setTimeout(() => PLAY('whoosh', SP(1300)), SP(850));
  setTimeout(go1, SP(1400));   /* the ball and the cat come in as we finish walking through; he only starts talking once we are inside */
  document.querySelectorAll('#jump button').forEach(x => x.classList.toggle('cur', +x.dataset.g === 0));
  setTimeout(() => { HAT.classList.remove('scroll'); HAT.classList.add('zoom'); HAT.style.transition = `transform ${SP(1450)/1000}s cubic-bezier(.6,0,.4,1)`; HAT.style.transform = 'translateY(-100.2vh) scale(13)'; }, SP(900));   /* deep enough that the doorway's edges leave the screen before the hat is gone */
  setTimeout(() => {
    home.style.display = 'none'; home.style.zIndex = ''; home.classList.remove('window');
    /* ONE prompt for camera + microphone, only once we are already inside stage 1 (never during the door) */
    setTimeout(() => window.__getMedia().catch(() => camHelp('כדי לשחק צריך מצלמה ומיקרופון.')), 600);
  }, SP(900) + SP(1450) + 70);
});
/* ---- the teaser v2: a bouncy 8-bar tune (made in the browser, no audio file) and pictures cut on the beat.
   It never names the day's things: it only hints at the idea (words that end the same, the cat, up into the sky)
   and the energy, and ends on the hat's top frame, where the opening simply carries on. A play button starts it,
   since browsers only allow sound after a tap (that same tap also lets the knocks and the cat's voice be heard). ---- */
let TEASER = true; try { const q = new URLSearchParams(location.search).get('teaser'); TEASER = q !== null ? q !== '0' : localStorage.getItem('teaserOn') === '1';   /* after the critique: the site opens straight on the hat; the teaser waits at ?teaser=1 */ } catch(e) {}
const BPM = 104, BEAT = 60 / BPM;   /* an easy, friendly pace a child can follow */
const tAt = (bar, beat, half) => ((bar - 1)*4 + (beat - 1) + (half ? .5 : 0)) * BEAT;   /* seconds from the start */
function teaserMusic(c, t0){
  const out = c.createGain(); out.gain.value = .55; out.connect(c.destination);
  const mtof = m => 440 * Math.pow(2, (m - 69)/12);
  const tone = (m, t, len, type, vol, atk, dest) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = mtof(m);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (atk || .005)); g.gain.exponentialRampToValueAtTime(.0008, t + len);
    o.connect(g).connect(dest || out); o.start(t); o.stop(t + len + .05); };
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.connect(out);
  const noise = (t, len, f, q, vol, type) => { const n = c.createBufferSource(), buf = c.createBuffer(1, c.sampleRate*len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1; n.buffer = buf; const fl = c.createBiquadFilter(); fl.type = type || 'bandpass'; fl.frequency.value = f; fl.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); n.connect(fl).connect(g).connect(out); n.start(t); };
  const kick = t => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + .12);
    g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g).connect(out); o.start(t); o.stop(t + .25); };
  const snare = t => noise(t, .14, 1800, .7, .5);
  const block = (t, hi) => tone(hi ? 88 : 83, t, .05, 'sine', .22);                     /* the woodblock tick on every half beat */
  const slide = (t, f0, f1, len) => { const o = c.createOscillator(), g = c.createGain(), v = c.createOscillator(), vg = c.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); v.frequency.value = 9; vg.gain.value = 18; v.connect(vg).connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.28, t + .03); g.gain.setValueAtTime(.28, t + len*.8); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(out); o.start(t); v.start(t); o.stop(t + len + .05); v.stop(t + len + .05); };
  /* chords (root note) per bar, an oom-pah tuba, plucked chords on 2 and 4, a xylophone tune */
  const ROOT = [48, 48, 53, 48, 55, 55, 48], TRI = { 48: [60, 64, 67], 53: [60, 65, 69], 55: [59, 62, 67] };
  const MEL = [ [],
    [67, null, 72, null, 76, null, 79, null],
    [81, null, 79, 77, 76, null, 72, null],
    [76, 76, null, 76, 79, null, 76, null],
    [74, 74, null, 74, 79, null, 74, null],
    [77, 76, 74, 72, 71, 72, 74, null] ];
  /* bar 1: one "ting" for every stripe that comes in, climbing up the scale */
  [72, 74, 76, 77, 79, 81, 83, 84, 86, 88].forEach((m, i) => { const t = t0 + i*BEAT*.4; tone(m, t, .5, 'sine', .34); tone(m + 12, t, .18, 'triangle', .08); });
  for (let bar = 1; bar <= 6; bar++) { const r = ROOT[bar - 1];
    for (let beat = 1; beat <= 4; beat++) { const t = t0 + tAt(bar, beat);
      if (beat === 1 || beat === 3) { kick(t); tone(beat === 1 ? r - 12 : r - 5, t, BEAT*.9, 'sawtooth', .5, .01, lp); }
      if (beat === 2 || beat === 4) { if (bar > 1) snare(t); TRI[r].forEach(m => tone(m, t, .18, 'triangle', .09)); }
      block(t, beat === 1); if (bar > 1) block(t + BEAT/2, false); }
    (MEL[bar - 1] || []).forEach((m, i) => { if (m) { const t = t0 + tAt(bar, 1) + i*BEAT/2; tone(m, t, .32, 'sine', .3); tone(m + 12, t, .12, 'triangle', .06); } });
  }
  slide(t0 + tAt(3, 4, 1), 380, 1500, .3);                          /* whistle up: here comes the cat */
  const end = t0 + tAt(7, 1);                                       /* into the hat: a soft ta-da chord */
  [60, 64, 67, 72, 76].forEach((m, i) => { tone(m, end + i*.04, 2.2, 'triangle', .13, .02); tone(m - 12, end, 2.2, 'sine', .07, .02); });
  tone(36, end, 1.6, 'sawtooth', .4, .01, lp); kick(end);
  return end - t0;
}
function teaser(done){
  const T = $('teaser'), tm = [];
  let over = false, ctx = null;
  const finish = () => { if (over) return; over = true; tm.forEach(clearTimeout); T.style.display = 'none'; T.innerHTML = ''; done(); };
  T.innerHTML = `<button class="tplay" aria-label="להתחיל"><span>▶</span></button><p class="tnote">פרויקט סטודנטים לא מסחרי בהשראת ד״ר סוס · אין קשר לבעלי הזכויות</p><button id="tskip">דלג ›</button>`;
  T.className = 'gate'; T.style.display = 'block'; T.style.opacity = 1; T.style.transition = '';
  $('tskip').addEventListener('click', () => { try { ctx && ctx.close(); } catch(e) {} T.style.transition = 'opacity .4s'; T.style.opacity = 0; setTimeout(finish, 400); });
  T.querySelector('.tplay').addEventListener('click', () => {
    ctx = kctx(); if (!ctx) { finish(); return; }
    const t0 = ctx.currentTime + .15, p0 = performance.now() + 150 - (ctx.outputLatency || 0)*1000;
    teaserMusic(ctx, t0);
    const at = (sec, f) => tm.push(setTimeout(f, Math.max(0, p0 + sec*1000 - performance.now())));
    T.className = ''; T.querySelector('.tplay').remove(); T.querySelector('.tnote').remove();
    play(at);
  });
  function play(at){
    T.insertAdjacentHTML('afterbegin', `<div class="tbg"></div><div class="tsps"></div>`);
    const bg = T.querySelector('.tbg'), box = T.querySelector('.tsps'), sps = [];
    for (let i = 0; i < 10; i++) { const d = document.createElement('div'); d.className = 'tsp'; d.style.top = (i*10) + 'vh';   /* the same stripes as the goodbye screen */
      d.style.background = i % 2 ? 'var(--red)' : '#FBF8F1'; d.style.setProperty('--from', (i % 2 ? '' : '-') + '101%'); box.appendChild(d); sps.push(d); }
    const word = (txt, cls, css) => { const d = document.createElement('div'); d.className = 'tw ' + (cls || ''); d.innerHTML = txt; d.style.cssText = css || ''; T.appendChild(d);
      requestAnimationFrame(() => d.classList.add('on')); return d; };
    const gone = d => { if (!d) return; d.classList.add('off'); setTimeout(() => d.remove(), 300); };
    const pulse = () => {};   /* (the whole-screen beat pulse read as a jump; the beat now lives in the words and the music) */
    /* bar 1: the stripes come in one by one, one on every "ting" */
    sps.forEach((d, k) => at(k * BEAT*.4, () => { d.classList.add('in'); }));
    /* bars 2-3: the question, one word per beat, each sitting inside a red stripe at the stripe's own height, popping in
       the same way the opening's words do; then it stays a whole bar so a child can read it */
    const QW = ['WHAT', 'RHYMES', 'WITH', 'YOU?'];
    /* one word in each red stripe, from the top: 2nd, 4th, 6th and 8th stripes */
    QW.forEach((t, i) => at(tAt(2, i + 1), () => { const row = sps[i*2 + 1]; row.classList.add('words');
      const sw = document.createElement('span'); sw.className = 'sw'; sw.textContent = t; row.appendChild(sw);
      requestAnimationFrame(() => sw.classList.add('on')); }));
    /* bars 4-5: the stripes slide off, her cat comes in at the side and holds up the changing first letter on his glove.
       The end of the word stays put, only the start changes on the beat: same ending, new word */
    let cat, stem;
    const palm = () => { const r = cat.getBoundingClientRect(); return [r.left + r.width*.875, r.top + r.height*.57]; };
    /* the word is placed once per bar: the changing letter sits in a fixed-width slot centred above the glove, with air between them,
       so nothing shifts when the letter changes */
    const place = () => { if (!stem || !cat) return; const h = stem.querySelector('.h1'), p = palm();   /* offsets ignore the pop-in scaling */
      stem.style.left = (p[0] - h.offsetLeft - h.offsetWidth/2) + 'px'; stem.style.top = (p[1] - stem.offsetHeight*1.08) + 'px'; };
    at(tAt(4, 1) - .3, () => { sps.forEach((d, i) => { d.style.transitionDelay = (i*.03) + 's'; d.classList.remove('in'); }); bg.className = 'tbg room';
      cat = document.createElement('img'); cat.src = 'assets/end/cat-goodbye.webp'; cat.alt = ''; cat.className = 'tcat';
      const L = endLayout(), c = L && L.cat; if (c) { cat.style.left = c.x + 'vw'; cat.style.top = c.y + 'vh'; cat.style.scale = c.s || 1; }   /* the goodbye screen's own spot */
      T.appendChild(cat); });
    const flip = (bar, end, starts, color) => { at(tAt(bar, 1) - .01, () => { gone(stem); bg.className = 'tbg ' + color;
        stem = word(`<span class="h1">${starts[0]}</span><span class="h2">${end}</span>`, 'stem'); place(); });
      starts.forEach((s0, i) => at(tAt(bar, i + 1), () => { const h = stem && stem.querySelector('.h1'); if (!h) return; h.textContent = s0;
        h.classList.remove('flip'); void h.offsetWidth; h.classList.add('flip'); pulse(); })); };
    flip(4, 'AT', ['C', 'H', 'B', 'S'], 'red');
    flip(5, 'AY', ['D', 'W', 'PL', 'Y'], 'blue');
    /* bar 6: the question to the child, in Hebrew */
    at(tAt(6, 1), () => { gone(stem); word('מוכנים?', 'heb', 'left:22vw;right:auto;width:56vw;top:29.36vh'); pulse(); });
    /* bar 7: on the last chord the picture melts straight into the opening's first frame (the top of the hat). No jump */
    at(tAt(7, 1) - .35, () => { T.querySelectorAll('.tw,.tcat').forEach(e => { e.style.transition = 'opacity .3s'; e.style.opacity = 0; }); bg.className = 'tbg home'; T.style.background = '#046EC0'; });
    at(tAt(7, 1), () => { HAT.className = ''; doorClass(); HAT.style.transform = 'none';
      HAT.animate([{ transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 1000, easing: 'cubic-bezier(.2,.7,.3,1)' });
      T.style.transition = 'opacity .8s ease'; T.style.opacity = 0; });
    at(tAt(7, 1) + .85, finish);
  }
}

if (TEASER) { $('home').style.display = 'block'; teaser(intro); } else intro();
function camHelp(why){
  $('nextCard').innerHTML = `<div class="big" style="font-size:54px">Camera?</div><p>${why}</p>
    <ol class="help"><li>לחצו על הסמל שליד הכתובת למעלה (מנעול או מצלמה), ובחרו <b>אפשר</b> למצלמה ולמיקרופון</li><li>במק: הגדרות המערכת ← פרטיות ואבטחה ← מצלמה, ואותו דבר במיקרופון: להדליק את Google Chrome</li><li>לרענן את הדף (F5) וללחוץ START שוב</li></ol>
    <div class="row"><button class="btn" id="tryAgain">לנסות שוב</button></div>`;
  $('next').classList.remove('fin'); $('next').style.setProperty('--nbg', '#2D6BBA'); $('next').style.display = 'flex';
  $('tryAgain').addEventListener('click', async () => { try { await window.__getMedia(); $('next').style.display = 'none'; startDaily(); } catch (e) { $('nextCard').querySelector('p').textContent = 'עדיין אין אישור. בדקו את ההגדרות למעלה, ונסו שוב.'; } });
}
$('homeBtn').addEventListener('click', home);
document.querySelector('#end .eh').addEventListener('click', home);
$('jumpEnd').addEventListener('click', () => endScreen());
/* DEV ONLY: watch a transition again without playing the game (the buttons under מעבר:) */
document.body.appendChild($('jump')); $('jump').style.zIndex = 90;   /* the dev buttons stay on top, on the hat screen too */
const withQ = (f, q) => f + (f.includes('?') ? '&' : '?') + q;
function resetPlay(){ document.querySelectorAll('#play iframe:not(#fr)').forEach(x => x.remove()); [...$('play').children].forEach(x => { if (x.tagName === 'DIV' && !x.id) x.remove(); });
  document.querySelectorAll('body > img').forEach(x => x.remove()); pre2 = null; gapEl = null; $('end').style.display = 'none'; $('next').style.display = 'none';
  const fr = $('fr'); fr.style.transform = fr.style.transition = ''; fr.style.position = ''; fr.style.opacity = 1; fr.style.visibility = 'visible'; }
function doorNow(){   /* the hat already down at the door, ready to open */
  resetPlay(); home(); htimers.forEach(clearTimeout); htimers.length = 0;
  document.querySelectorAll('#tease span').forEach(w => w.classList.add('on'));
  HAT.style.transition = 'none'; HAT.classList.add('scroll'); HAT.style.transform = 'translateY(-107.4vh)'; void HAT.offsetWidth; hat(300, knock);
}
document.querySelectorAll('#jump .jx').forEach(x => x.addEventListener('click', ev => { ev.stopPropagation(); const k = x.dataset.x;
  if (k === 'door') return doorNow();
  if (k === '3e') { resetPlay(); return endScreen(); }
  resetPlay(); htimers.forEach(clearTimeout); daily = true; $('home').style.display = 'none'; $('play').style.display = 'block';
  const fr = $('fr');
  if (k === '12') { cur = 0; fr.name = ''; delete fr.dataset.pre; fr.src = withQ(GAMES[0].file, 'demo=rise'); }   /* game 1 jumps to its last moment and hops into the rise */
  if (k === '23') { cur = 1; fr.name = 'pre'; fr.src = withQ(GAMES[1].file, 'demo=end');
    fr.addEventListener('load', () => setTimeout(() => { cur = 1; daily = true; hallway(); }, 900), { once: true }); }
}));
document.querySelectorAll('#jump button[data-g]').forEach(x => x.addEventListener('click', () => { daily = true; const fr = $('fr'); fr.style.opacity = 1; fr.style.visibility = 'visible'; $('next').classList.remove('fin'); open(+x.dataset.g); }));

/* ---- stage 1 -> 2: game 2 loads early, hidden just below the screen; when the cat jumps, both games slide up
   together, so the kites rise into view with the blue (no fade) ---- */
let pre2 = null, pre2ok = false, gapEl = null;
const RISE_GAP = .4;   /* clean blue between the two games, as a share of the screen height */
function preload2(){
  if (pre2) return; const play = $('play'), H = innerHeight, G = Math.round(H*RISE_GAP);
  /* a blue band sits between the games and tucks a little under both, so no seam or white line can ever show */
  gapEl = document.createElement('div');
  gapEl.style.cssText = `position:absolute;left:0;top:${H - 3}px;width:100%;height:${G + 6}px;background:#2c6abb;z-index:0`;
  pre2 = document.createElement('iframe'); pre2.name = 'pre'; pre2.title = 'משחק'; pre2.allow = 'camera; microphone; autoplay';
  pre2.style.cssText = `position:absolute;left:0;right:auto;top:0;width:100%;height:100%;border:0;z-index:1;background:#2c6abb;transform:translateY(${H + G}px)`;
  pre2ok = false; pre2.addEventListener('load', () => { pre2ok = true; }, { once: true });
  setSrc(pre2, 1); play.append(gapEl, pre2);
}
/* "בלגן": while the screen goes up, her things burst in from every side, tumble across and fly out, like the cat let them all loose */
function chaos(old){
  let srcs = []; try { srcs = [...old.contentDocument.querySelectorAll('.it img')].map(i => i.src); } catch(e) {}
  srcs.push('assets/hallway/flying-kite.png', 'assets/hallway/flying-kite.png'); if (srcs.length < 3) return;
  const W = innerWidth, H = innerHeight, box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:40;pointer-events:none;overflow:hidden'; document.body.appendChild(box);
  const N = 16, D = SP(2300);
  for (let i = 0; i < N; i++) {
    const im = document.createElement('img'); im.src = srcs[i % srcs.length]; im.alt = '';
    const sz = H*(.08 + Math.random()*.08); im.style.cssText = `position:absolute;left:0;top:0;height:${sz}px;will-change:transform`;
    box.appendChild(im);
    const side = i % 4, r = Math.random;   /* 0 left, 1 right, 2 bottom, 3 top */
    const from = [[-sz*1.5, H*r()], [W + sz*.5, H*r()], [W*r(), H + sz], [W*r(), -sz*1.5]][side];
    const to   = [[W + sz, H*r()*.7], [-sz*1.5, H*r()*.7], [W*r(), -sz*1.8], [W*r(), H + sz]][side];
    const mid = [W*(.2 + r()*.6), H*(.15 + r()*.5)], spin = (r() < .5 ? -1 : 1)*(360 + r()*540), big = .8 + r()*.5;
    im.animate([{ transform: `translate(${from[0]}px,${from[1]}px) rotate(0deg) scale(.6)` },
                { transform: `translate(${mid[0]}px,${mid[1]}px) rotate(${spin/2}deg) scale(${big})`, offset: .5 },
                { transform: `translate(${to[0]}px,${to[1]}px) rotate(${spin}deg) scale(.8)` }],
               { duration: D*(.55 + r()*.4), delay: i*D*.035, easing: 'cubic-bezier(.4,.1,.6,.9)', fill: 'both' });
    if (i % 3 === 0) setTimeout(() => PLAY(i % 2 ? 'pop' : 'bounce'), i*D*.035 + 150);
  }
  $('play').animate([{ translate: '0 0' }, { translate: '-6px 4px' }, { translate: '5px -3px' }, { translate: '-3px 2px' }, { translate: '0 0' }], { duration: 380, iterations: 2 });
  setTimeout(() => box.remove(), D*1.5 + 200);
}
/* the box (her drawing) has opened in game 1: r is the open doorway on screen. Game 2, already loaded, shows inside the
   doorway, and we fly in until it fills the screen — the hat's door in reverse */
/* stage 1 -> 2 through her red box (option drop 6): game 1 hands over the box's place; its door swings open onto game 2, already waiting
   behind a doorway cut through game 1, and we fly in through it (the opposite of the hat at the start) */
window.__boxOpen = info => {
  if (!daily || cur !== 0) return false;
  preload2();
  const old = $('fr'), nf = pre2, gp = gapEl, play = $('play'), W = innerWidth, H = innerHeight;
  const ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:30;pointer-events:none;perspective:1400px';
  let blueIn = null;
  const im = (src, extra) => { const i = document.createElement('img'); i.src = src; i.alt = ''; i.style.cssText = `position:absolute;left:${info.x}px;top:${info.y}px;width:${info.w}px;height:${info.h}px;${extra || ''}`; return i; };
  const frame = im(info.open || info.frame), door = im(info.door, `transform-origin:50% ${(info.hingeY || 1)*100}%`);
  let hook = null;
  if (info.hook) { const hb = info.hookBox; hook = document.createElement('img'); hook.src = info.hook; hook.alt = '';
    hook.style.cssText = `position:absolute;left:${info.x + hb[0]*info.w}px;top:${info.y + hb[1]*info.h}px;width:${(hb[2] - hb[0])*info.w}px;height:${(hb[3] - hb[1])*info.h}px;transform-origin:${info.hookPin[0]*100}% ${info.hookPin[1]*100}%`; }
  let eye = null;   /* the round eye is part of the box: it stays put while the hook swings off it */
  if (info.eye) { const eb = info.eyeBox; eye = document.createElement('img'); eye.src = info.eye; eye.alt = '';
    eye.style.cssText = `position:absolute;left:${info.x + eb[0]*info.w}px;top:${info.y + eb[1]*info.h}px;width:${(eb[2] - eb[0])*info.w}px;height:${(eb[3] - eb[1])*info.h}px`; }
  ov.append(frame, door); hook && ov.append(hook); eye && ov.append(eye); document.body.appendChild(ov);
  const start = () => {
    if (gp) gp.style.display = 'none';
    nf.style.transition = 'none'; nf.style.transform = 'none'; nf.style.zIndex = 0;
    /* her way: behind the door there is only blue; we go into the blue, and only there does the kites' game appear */
    blueIn = document.createElement('div'); blueIn.style.cssText = 'position:fixed;inset:0;background:#2c6abb;z-index:1;pointer-events:none';
    old.parentNode.insertBefore(blueIn, old);
    old.style.position = 'absolute'; old.style.zIndex = 2;
    const pts = (info.hole || info.poly).map(([u, v]) => `${(info.x + u*info.w).toFixed(1)} ${(info.y + v*info.h).toFixed(1)}`);
    old.style.clipPath = `path(evenodd, "M0 0 H${W} V${H} H0 Z M${pts.join(' L')} Z")`;
    /* her marks: the hook swings up to the right, and then the door falls open forward, towards us, on its bottom edge */
    const UNHOOK = hook ? SP(520) : 0, OPEN = SP(900);
    if (hook) { PLAY('pop');
      hook.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(12deg)', offset: .18 }, { transform: 'rotate(-128deg)', offset: .72 }, { transform: 'rotate(-104deg)' }],
        { duration: UNHOOK, easing: 'ease-in-out', fill: 'forwards' }); }
    setTimeout(() => { PLAY('whoosh', 700);
      door.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-4deg)', offset: .12 }, { transform: 'rotateX(-88deg)', offset: .75 }, { transform: 'rotateX(-78deg)', offset: .88 }, { transform: 'rotateX(-86deg)' }],
        { duration: OPEN, easing: 'cubic-bezier(.45,0,.6,1)', fill: 'forwards' });
      if (eye) {   /* it belongs to the door: it falls away with it */
        const eb = info.eyeBox; eye.style.transformOrigin = `${(0.5 - eb[0])*info.w}px ${((info.hingeY || 1) - eb[1])*info.h}px`;
        eye.animate(door.getAnimations()[0].effect.getKeyframes().map(k => ({ transform: k.transform, offset: k.computedOffset })), { duration: OPEN, easing: 'cubic-bezier(.45,0,.6,1)', fill: 'forwards' }); }
      setTimeout(() => PLAY('land'), OPEN*.72); }, UNHOOK);
    setTimeout(zoom, UNHOOK + OPEN*.8);
  };
  const zoom = () => {
    /* zoom only until the box's opening fills the screen, like the door into game 1: no stretch of empty blue */
    const hp = (info.hole || info.poly).map(([u, v]) => [info.x + u*info.w, info.y + v*info.h]);
    const hx0 = Math.min(...hp.map(p => p[0])), hx1 = Math.max(...hp.map(p => p[0])), hy0 = Math.min(...hp.map(p => p[1])), hy1 = Math.max(...hp.map(p => p[1]));
    const cx = (hx0 + hx1)/2, cy = (hy0 + hy1)/2, W2 = innerWidth, H2 = innerHeight;
    const Z = 1.3*Math.max(cx/(cx - hx0), (W2 - cx)/(hx1 - cx), cy/(cy - hy0), (H2 - cy)/(hy1 - cy));
    const ZT = SP(950), ez = `transform ${ZT/1000}s cubic-bezier(.55,0,.8,.55)`;
    [old, ov].forEach(el => { el.style.transformOrigin = `${cx}px ${cy}px`; el.style.transition = ez; el.style.willChange = 'transform'; });
    void old.offsetWidth; old.style.transform = ov.style.transform = `scale(${Z})`;
    /* as we go in, the kites' game rises from below and the blue clears, so we arrive straight into it */
    try { nf.contentWindow.postMessage({ go: true, rise: true }, '*'); } catch(e) {}
    blueIn && blueIn.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ZT*.6, delay: ZT*.1, easing: 'ease-in', fill: 'forwards' });
    PLAY('whoosh', ZT);
    setTimeout(() => {
      done[0] = true; save();
      old.remove(); ov.remove(); if (gp) gp.remove();
      blueIn && blueIn.remove();
      nf.id = 'fr'; nf.style.transition = nf.style.willChange = ''; nf.style.transform = ''; nf.style.zIndex = '';
      pre2 = null; gapEl = null; cur = 1;
      document.querySelectorAll('#jump button').forEach(x => x.classList.toggle('cur', +x.dataset.g === 1));
      try { nf.contentWindow.postMessage({ go: true }, '*'); } catch(e) {}
    }, ZT + 50);
  };
  /* swap the boxes only once the site's copy is decoded and game 2 is loaded, so nothing ever blinks */
  const ready = Promise.all([frame.decode(), door.decode()]).catch(() => {});
  const begin = () => ready.then(() => { try { old.contentDocument.getElementById('bigbox').style.visibility = 'hidden'; } catch(e) {} start(); });
  if (pre2ok) begin(); else { let ran = false; const once = () => { if (!ran) { ran = true; begin(); } }; nf.addEventListener('load', () => setTimeout(once, 100), { once: true }); setTimeout(once, 3500); }
  return true;
};
window.__rise = () => {
  if (!daily || cur !== 0) return false;
  preload2();
  const old = $('fr'), nf = pre2, gp = gapEl, play = $('play'), H = innerHeight, D = H + Math.round(H*RISE_GAP);
  const go = () => {
    /* her idea at the critique: as the screen goes up, everything he set on the floor falls and is gone */
    let wait = 0; try { wait = old.contentWindow.__dropAll ? old.contentWindow.__dropAll(window.FX ? FX.opt('drop') : '1') : 0; } catch(e) {}
    setTimeout(rise, wait);
    if (window.FX && FX.opt('drop') === '4') chaos(old);
  };
  const rise = () => {
    const RT = SP(1600), ez = `transform ${RT/1000}s cubic-bezier(.55,0,.35,1)`;
    PLAY('whoosh', RT);
    play.style.background = '#2c6abb'; old.style.position = 'absolute'; old.style.zIndex = 1;
    [old, nf, gp].forEach(el => { el.style.willChange = 'transform'; el.style.transition = ez; }); void nf.offsetWidth;
    old.style.transform = `translateY(${-D}px)`; gp.style.transform = `translateY(${-D}px)`; nf.style.transform = 'translateY(0)';
    setTimeout(() => {
      done[0] = true; save();
      old.remove(); gp.remove(); play.style.background = '';
      nf.id = 'fr'; nf.style.transition = nf.style.willChange = ''; nf.style.transform = '';
      pre2 = null; gapEl = null; cur = 1;
      document.querySelectorAll('#jump button').forEach(x => x.classList.toggle('cur', +x.dataset.g === 1));
      try { nf.contentWindow.postMessage({ go: true }, '*'); } catch(e) {}
    }, RT + 50);
  };
  if (pre2ok) go(); else { let ran = false; const once = () => { if (!ran) { ran = true; go(); } }; nf.addEventListener('load', () => setTimeout(once, 100), { once: true }); setTimeout(once, 3500); }
  return true;
};
addEventListener('message', e => {
  if (e.data && e.data.rhyme === 'soon' && cur === 0 && daily) { preload2(); return; }
  if (!e.data || e.data.rhyme !== 'done' || cur < 0) return;
  done[cur] = true; save();
  if (!daily) return;
  if (cur === 1) { hallway(); return; }                              /* stage 2 -> 3: the kite lets go and we follow it down the hallway */
  if (cur === 2) { setTimeout(endScreen, 1200); return; }            /* the last stage goes straight into the striped goodbye */
  if (cur === 0) open(1);                                            /* (normally stage 1 -> 2 is the shared rise, see __rise) */
});
}

/* sound effects and the options to choose between (all made in the browser, no audio files).
   Inside the site every game uses the site's own copy, so one sound system and one set of choices serves all pages.
   The options panel shows only in editing mode (?dev), bottom-left: ⚙ אופציות. Choices are remembered in this browser. */
(function(){
try { if (parent !== window && parent.FX) { window.FX = parent.FX; return; } } catch(e) {}

/* ---------- the options ---------- */
const OPTS = [
  { k: 'sound', t: 'סאונד', v: [['A', 'קהל מריע'], ['B', 'צעצועים'], ['C', 'עדין'], ['0', 'בלי']] },
  { k: 'speed', t: 'קצב מעברים', v: [['1', 'רגיל'], ['2', 'מהיר'], ['3', 'מטורף']] },
  { k: 'drop',  t: 'שלב 1←2: החפצים', v: [['4', 'בלגן: נכנסים מכל הצדדים'], ['1', 'נופלים'], ['2', 'קופצים ונופלים'], ['3', 'נעלמים בפוף'], ['0', 'נשארים']] },
  { k: 'hall', t: 'מסדרון (שלב 2←3)', v: [['2', 'רעידות + מילים קומיות'], ['1', 'רגיל']] },
  { k: 'kites', t: 'עפיפונים בין סיבובים', v: [['1', 'עפים למעלה'], ['2', 'עפים לצדדים'], ['0', 'מתחלפים במקום']] },
  { k: 'cards', t: 'כרטיסי מילים (שלב 1)', v: [['4', 'בריבועים: כרטיס'], ['5', 'בריבועים: מילה חופשית'], ['2', 'גדול למטה'], ['3', 'ענק למטה'], ['1', 'רגיל']] },
  { k: 'frame', t: 'עפיפון חתוך (שלב 2)', v: [['1', 'בלי חיתוך'], ['2', 'בלי חיתוך + קטן יותר'], ['0', 'כמו קודם']] },
  { k: 'books', t: 'ספרים (שלב 3)', v: [['4', 'ציור על הכריכה'], ['2', 'ציור מציץ במגע'], ['3', 'ציור מציץ תמיד'], ['1', 'כמו קודם']] } ];
const DEF = { sound: 'A', speed: '2', drop: '4', hall: '2', kites: '1', cards: '4', frame: '1', books: '4' };
const KEY = 'fxOpt2';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch(e) { return {}; } };
function opt(k){ try { const q = new URLSearchParams(location.search).get(k); if (q) return q; } catch(e) {} const o = read(); return o[k] !== undefined ? o[k] : DEF[k]; }
function setOpt(k, v){ const o = read(); o[k] = v; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch(e) {} }
const SPEED = { '1': 1, '2': .65, '3': .45 };
const sp = ms => ms * (SPEED[opt('speed')] || 1);   /* a duration scaled by the chosen pace */

/* ---------- the sound engine ---------- */
let C = null, OUT = null, NB = null;
function ctx(){
  if (!C) { try { C = new (window.AudioContext || window.webkitAudioContext)();
    const comp = C.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
    OUT = C.createGain(); OUT.gain.value = .9; OUT.connect(comp).connect(C.destination);
    NB = C.createBuffer(1, C.sampleRate*2, C.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1;
  } catch(e) { C = null; } }
  if (C && C.state === 'suspended') C.resume();
  return C;
}
['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, () => ctx(), { passive: true }));
const R = (a, b) => a + Math.random()*(b - a);
function gainEnv(t, a, peak, hold, rel, dest){ const g = C.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(.0008, t + a + hold + rel); g.connect(dest || OUT); return g; }
function tone(f, t, len, o = {}){
  const s = C.createOscillator(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t);
  if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || len));
  if (o.vib) { const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = o.vibF || 6; lg.gain.value = f*o.vib; l.connect(lg).connect(s.frequency); l.start(t); l.stop(t + len + .3); }
  const g = gainEnv(t, o.a || .005, o.vol || .2, o.hold || 0, Math.max(.02, len - (o.hold || 0)), o.dest);
  if (o.lp) { const f2 = C.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; s.connect(f2).connect(g); } else s.connect(g);
  s.start(t); s.stop(t + len + .35); return s;
}
function noise(t, len, o = {}){
  const n = C.createBufferSource(); n.buffer = NB; n.loop = true; const f = C.createBiquadFilter(); f.type = o.type || 'bandpass';
  f.frequency.setValueAtTime(o.f || 1000, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + len); f.Q.value = o.q || 1;
  const g = gainEnv(t, o.a || .002, o.vol || .2, o.hold || 0, Math.max(.01, len - (o.hold || 0) - (o.a || .002)), o.dest);
  n.connect(f).connect(g); n.start(t, Math.random()*1.5); n.stop(t + len + .3); return g;
}
const clap = t => { noise(t, .03, { f: R(1100, 2300), q: 1.3, vol: R(.12, .3) }); noise(t + .008, .06, { f: R(800, 1400), q: 2, vol: .06 }); };
/* a crowd: a roar of many mouths, kids' voices going "yaaay" (their vowel slides from ee to ah), and claps */
function crowd(t, dur, big){
  const g = gainEnv(t, .2, big ? .42 : .3, dur, 1.1);
  const lfo = C.createOscillator(), lg = C.createGain(); lfo.frequency.value = 4.3; lg.gain.value = .08; lfo.connect(lg).connect(g.gain); lfo.start(t); lfo.stop(t + dur + 1.5);
  noise(t, dur + 1.2, { f: 1100, q: .6, vol: .55, a: .2, hold: dur, dest: g }); noise(t, dur + 1.2, { f: 2600, q: 1, vol: .22, a: .25, hold: dur * .8, dest: g });
  const N = big ? 22 : 14;
  for (let i = 0; i < N; i++) {
    const t0 = t + R(0, .25), len = (dur + .6)*R(.6, 1), f0 = R(330, 640);
    const s = C.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(f0, t0); s.frequency.linearRampToValueAtTime(f0*R(1.15, 1.35), t0 + .25); s.frequency.linearRampToValueAtTime(f0*R(.95, 1.1), t0 + len);
    const l = C.createOscillator(), lgv = C.createGain(); l.frequency.value = R(5, 7); lgv.gain.value = f0*.025; l.connect(lgv).connect(s.frequency); l.start(t0); l.stop(t0 + len + .4);
    const vg = gainEnv(t0, .06, R(.012, .03), len*.6, len*.4 + .2);
    const f1 = C.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 5; f1.frequency.setValueAtTime(350, t0); f1.frequency.linearRampToValueAtTime(820, t0 + .12);
    const f2 = C.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 6; f2.frequency.setValueAtTime(2300, t0); f2.frequency.linearRampToValueAtTime(1250, t0 + .14);
    s.connect(f1).connect(vg); s.connect(f2).connect(vg); s.start(t0); s.stop(t0 + len + .4);
  }
  const claps = big ? 70 : 28; for (let i = 0; i < claps; i++) clap(t + R(.05, dur + .7));
  if (big) tone(1900, t + .3, .7, { to: 2700, glide: .25, vib: .03, vibF: 9, vol: .06 });   /* someone whistles */
}
const bell = (f, t, vol, len) => { tone(f, t, len || .9, { type: 'sine', vol }); tone(f*2.76, t, (len || .9)*.4, { vol: vol*.25 }); tone(f*5.4, t, (len || .9)*.2, { vol: vol*.12 }); };
const kazoo = (f, t, len, vol) => { tone(f, t, len, { type: 'sawtooth', vol: vol || .07, vib: .02, vibF: 6, lp: 1600, a: .02, hold: len*.7 }); tone(f*1.005, t, len, { type: 'square', vol: (vol || .07)*.4, lp: 1200, a: .02, hold: len*.7 }); };
const midi = m => 440*Math.pow(2, (m - 69)/12);

const SND = {
  win(){ const s = opt('sound'), t = C.currentTime + .02;
    if (s === 'A') crowd(t, .55, false);
    if (s === 'B') { tone(600, t, .35, { to: 1800, vib: .03, vibF: 12, vol: .12 }); [84, 88, 91, 96].forEach((m, i) => bell(midi(m), t + .28 + i*.07, .1, .6)); }
    if (s === 'C') { bell(midi(88), t, .14); bell(midi(95), t + .12, .12); for (let i = 0; i < 7; i++) clap(t + .1 + i*.09 + R(0, .03)); } },
  stage(){ const s = opt('sound'), t = C.currentTime + .02;
    if (s === 'A') { crowd(t, 1.7, true); [67, 72, 76, 79].forEach((m, i) => kazoo(midi(m), t + i*.13, i === 3 ? .7 : .14, .05)); }
    if (s === 'B') { [67, 72, 76, 79].forEach((m, i) => kazoo(midi(m), t + i*.15, i === 3 ? .8 : .16)); for (let i = 0; i < 30; i++) clap(t + .5 + R(0, 1.4)); [84, 88, 91, 96, 100].forEach((m, i) => bell(midi(m), t + .7 + i*.06, .08, .7)); }
    if (s === 'C') { [72, 76, 79, 84].forEach((m, i) => bell(midi(m), t + i*.12, .13, 1.2)); crowd(t + .3, .9, false); } },
  oops(){ const t = C.currentTime + .02;   /* a sad little trombone, "wah-wah" */
    tone(311, t, .26, { type: 'sawtooth', to: 294, lp: 900, vol: .13, a: .02, hold: .15 });
    tone(262, t + .3, .55, { type: 'sawtooth', to: 233, glide: .5, lp: 800, vol: .13, a: .02, hold: .35, vib: .025, vibF: 7 }); },
  whoosh(len){ const t = C.currentTime + .01, L = (len || 600)/1000;
    noise(t, L, { f: 300, to: 3200, q: 1.4, vol: .35, a: L*.55 }); noise(t, L, { type: 'lowpass', f: 500, to: 1400, q: .7, vol: .2, a: L*.5 }); },
  land(){ const t = C.currentTime + .01; tone(140, t, .18, { to: 48, vol: .4 }); noise(t, .09, { type: 'lowpass', f: 380, q: .8, vol: .3 }); },
  bounce(){ const t = C.currentTime + .005;   /* a rubber ball: a round 'bop' that drops in pitch, with a hollow ring */
    tone(330, t, .16, { to: 150, glide: .09, vol: .32 }); tone(880, t, .09, { to: 620, vol: .06 }); noise(t, .04, { type: 'lowpass', f: 600, q: .7, vol: .14 }); },
  boing(){ const t = C.currentTime + .01; tone(160, t, .5, { to: 420, glide: .12, vib: .12, vibF: 14, vol: .16 }); },
  pop(){ const t = C.currentTime + .01; tone(380, t, .09, { to: 950, vol: .18 }); },
  fly(){ const t = C.currentTime + .01;   /* a kite catching the wind: a soft rising whistle that flutters */
    const g = gainEnv(t, .15, .12, .35, .4); const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = 16; lg.gain.value = .06; l.connect(lg).connect(g.gain); l.start(t); l.stop(t + 1.2);
    tone(520, t, .9, { to: 1400, glide: .7, vol: .6, dest: g, a: .1 }); noise(t, .9, { f: 900, to: 2400, q: 2, vol: .5, a: .3, dest: g }); },
  fall(){ const t = C.currentTime + .01; tone(1500, t, .55, { to: 280, vol: .07, vib: .02, vibF: 10 }); },
  flip(){ const t = C.currentTime + .01; for (let i = 0; i < 5; i++) noise(t + i*.035 + R(0, .01), .03, { type: 'highpass', f: R(1800, 3500), q: .7, vol: R(.06, .12) }); }
};
function play(name, arg){ if (opt('sound') === '0') return; if (!ctx() || !SND[name]) return; try { SND[name](arg); } catch(e) {} }

window.FX = { opt, setOpt, sp, play, OPTS, DEF };

/* ---------- the options panel (editing mode only, on the site's top page) ---------- */
if (window !== top) return;
function panel(){
  if (!document.documentElement.classList.contains('dev') || document.getElementById('fxopts')) return;
  const P = document.createElement('div'); P.id = 'fxopts';
  P.innerHTML = `<style>
#fxopts{position:fixed;left:10px;top:10px;z-index:200;direction:rtl;font:400 14px 'FrankG',serif;color:#0A0A0B}
#fxopts>button{background:#fff;border:2px solid #0A0A0B;border-radius:999px;padding:3px 12px;cursor:pointer;font:inherit;box-shadow:2px 2px 0 #0A0A0B}
#fxopts .box{display:none;margin-top:8px;background:#fff;border:2px solid #0A0A0B;border-radius:12px;padding:8px 10px;box-shadow:3px 3px 0 #0A0A0B;max-height:80vh;overflow:auto}
#fxopts.open .box{display:block}
#fxopts .row{margin:4px 0 8px}#fxopts .row b{display:block;font-weight:700;margin-bottom:3px}
#fxopts .row button{font:inherit;font-size:13px;border:1.5px solid #0A0A0B;border-radius:999px;background:#fff;padding:1px 9px;margin:0 0 3px 3px;cursor:pointer}
#fxopts .row button.cur{background:#FFE15A;font-weight:700}
#fxopts .try button{font:inherit;font-size:12px;border:0;background:#eee;border-radius:6px;padding:2px 7px;margin:0 0 3px 3px;cursor:pointer}
#fxopts .note{font-size:12px;opacity:.7;max-width:270px}</style>
<div class="box">${OPTS.map(o => `<div class="row" data-k="${o.k}"><b>${o.t}</b>${o.v.map(([v, l]) => `<button data-v="${v}">${l}</button>`).join('')}</div>`).join('')}
<div class="try"><b style="font-weight:700">להקשיב:</b><br>${[['win', 'חרוז נכון'], ['stage', 'סוף שלב'], ['oops', 'טעות'], ['whoosh', 'ווש'], ['land', 'נחיתה'], ['bounce', 'כדור קופץ'], ['boing', 'בוינג'], ['fly', 'עפיפון'], ['fall', 'נפילה'], ['pop', 'פופ'], ['flip', 'דפים']].map(([n, l]) => `<button data-p="${n}">${l}</button>`).join('')}</div>
<p class="note">הבחירה נשמרת בדפדפן הזה. שינוי בשלב שכבר פתוח יחול מהפעם הבאה שהוא נטען.</p></div>`;
  P.insertAdjacentHTML('afterbegin', '<button class="tg">⚙ אופציות</button>');
  document.body.appendChild(P);
  const mark = () => P.querySelectorAll('.row').forEach(r => r.querySelectorAll('button').forEach(b => b.classList.toggle('cur', b.dataset.v === opt(r.dataset.k))));
  mark();
  P.addEventListener('click', ev => { ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return;
    if (b.classList.contains('tg')) { P.classList.toggle('open'); return; }
    if (b.dataset.p) { play(b.dataset.p, 700); return; }
    const r = b.closest('.row'); if (r) { setOpt(r.dataset.k, b.dataset.v); mark(); if (r.dataset.k === 'sound' && b.dataset.v !== '0') play('win'); } });
  ['pointerdown', 'pointerup', 'keydown'].forEach(e => P.addEventListener(e, ev => ev.stopPropagation()));
}
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', panel); else panel();
})();

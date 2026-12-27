/* sound effects and the options to choose between (all made in the browser, no audio files).
   Inside the site every game uses the site's own copy, so one sound system and one set of choices serves all pages.
   The options panel shows only in editing mode (?dev), bottom-left: ⚙ אופציות. Choices are remembered in this browser. */
(function(){
try { if (parent !== window && parent.FX) { window.FX = parent.FX; return; } } catch(e) {}

/* ---------- the options ---------- */
const OPTS = [
  { k: 'sound', t: 'סאונד', v: [['1', 'כן'], ['0', 'בלי']] },
  { k: 'speed', t: 'קצב מעברים', v: [['1', 'רגיל'], ['2', 'מהיר'], ['3', 'מטורף']] },
  { k: 'drop',  t: 'שלב 1←2: החפצים', v: [['6', 'מכונה + קופסה'], ['5', 'מכונה + עלייה'], ['4', 'בלגן: נכנסים מכל הצדדים'], ['1', 'נופלים'], ['2', 'קופצים ונופלים'], ['3', 'נעלמים בפוף'], ['0', 'נשארים']] },
  { k: 'hall', t: 'מסדרון (שלב 2←3)', v: [['3', 'העפיפון עושה בלגן (החפצים שלך זזים)'], ['2', 'רעידות + מילים קומיות'], ['1', 'רגיל']] },
  { k: 'kites', t: 'עפיפונים בין סיבובים', v: [['1', 'עפים למעלה'], ['2', 'עפים לצדדים'], ['0', 'מתחלפים במקום']] },
  { k: 'cards', t: 'כרטיסי מילים (שלב 1)', v: [['5', 'מילה + קו מתחת'], ['6', 'מילה בלבד'], ['4', 'כרטיס'], ['2', 'גדול למטה'], ['3', 'ענק למטה'], ['1', 'רגיל']] },
  { k: 'frame', t: 'גודל שלב 2', v: [['1', 'רגיל'], ['2', 'קטן יותר']] },
  { k: 'snd3', t: 'צלילים בשלב 3', v: [['0', 'בלי'], ['1', 'כן']] },
  { k: 'books', t: 'ספרים (שלב 3)', v: [['1', 'הספרים שלך'], ['2', 'ציור מציץ במגע'], ['3', 'ציור מציץ תמיד']] } ];
const DEF = { books: '1', s_motor: '1', v_bounce: '0.45', s_tidy: '1', s_win: '1', s_stage: '1', s_oops: '1', s_knock: '1', s_whoosh: '1', s_bounce: '1', s_land: '1', s_boing: '1', s_pop: '1', s_fly: '1', s_fall: '1', s_flip: '1', sound: '1', speed: '2', drop: '6', hall: '3', kites: '1', cards: '5', snd3: '0', frame: '1' };
const KEY = 'fxOpt5';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch(e) { return {}; } };
function opt(k){ try { const q = new URLSearchParams(location.search).get(k); if (q) return q; } catch(e) {} const o = read(); return o[k] !== undefined ? o[k] : DEF[k]; }
try { if (!localStorage.getItem('hallMess1')) { const o = read(); delete o.hall; localStorage.setItem(KEY, JSON.stringify(o)); localStorage.setItem('hallMess1', '1'); } } catch(e) {}   /* once: her new hallway becomes the choice */
const LIS = [];   /* pages that want to hear about a change at once (each game registers itself) */
function on(fn){ LIS.push(fn); }
function setOpt(k, v){ const o = read(); o[k] = v; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch(e) {}
  for (let i = LIS.length - 1; i >= 0; i--) { try { LIS[i](k, v); } catch(e) { LIS.splice(i, 1); } } }   /* a closed game's listener throws and is dropped */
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

/* every sound in three versions; the panel picks one per sound (v = '1' | '2' | '3') */
const SNDS = [
  ['win', 'חרוז נכון', ['קהל מריע', 'צעצועים', 'פעמונים ומחיאות']],
  ['stage', 'סוף שלב', ['קהל ענק + חצוצרה', 'חצוצרה + מחיאות', 'פעמונים + קהל']],
  ['oops', 'טעות', ['טרומבון וואה-וואה', 'בופ-בופ יורד', 'צפצוף מצחיק']],
  ['knock', 'דפיקות בדלת', ['עמום + עץ', 'עץ בהיר', 'עמוק וחזק']],
  ['whoosh', 'ווש (מעברים)', ['רוח', 'שריקה דקה', 'ווש עמוק']],
  ['bounce', 'כדור קופץ', ['שלך: באס', 'שלך: קצר', 'שלך: קפיצה', 'כדור כדורסל', 'כדור גומי', 'קפיץ קצר', 'פונג גבוה', 'בופ רך']],
  ['motor', 'מנוע המכונה', ['טרטור', 'זמזום', 'פוט-פוט']],
  ['tidy', 'חפצים יורדים מהחתול', ['פלופ', 'פופ רך', 'טיק קליל']],
  ['land', 'נחיתה', ['חבטה', 'פלופ', 'טק של עץ']],
  ['boing', 'בוינג', ['קפיץ', 'נבל פה', 'משרוקית עולה']],
  ['pop', 'פופ', ['בועה', 'פקק', 'פריטה']],
  ['fly', 'עפיפון עף', ['שריקה מרפרפת', 'משב רוח', 'פעמונים עולים']],
  ['fall', 'נפילה', ['שריקה יורדת', 'מגלשה + בונק', 'פיו יורד']],
  ['flip', 'דפים', ['רשרוש', 'פלאפ-פלאפ', 'סוויש של דף']] ];
const V = n => opt('s_' + n);
/* recorded sounds she brought (assets/sfx), found next to this script wherever the page is */
const BASE = (document.currentScript && document.currentScript.src) || location.href;
const FILES = { bounce1: 'bounce-bass.mp3', bounce2: 'bounce-short.mp3', bounce3: 'bounce-jump.mp3' };
const BUF = {};
function file(name){ const url = new URL('../assets/sfx/' + name, BASE).href, dest = OUT;   /* keep this sound's own volume, even if the file arrives later */
  const go = b => { const n = C.createBufferSource(); n.buffer = b; n.connect(dest); n.start(); };
  if (BUF[url] instanceof AudioBuffer) return go(BUF[url]);
  if (!BUF[url]) BUF[url] = fetch(url).then(r => r.arrayBuffer()).then(a => C.decodeAudioData(a)).then(b => (BUF[url] = b));
  BUF[url].then && BUF[url].then(go, () => {}); }
const SND = {
  win(){ const s = V('win'), t = C.currentTime + .02;
    if (s === '1') crowd(t, .55, false);
    if (s === '2') { tone(600, t, .35, { to: 1800, vib: .03, vibF: 12, vol: .12 }); [84, 88, 91, 96].forEach((m, i) => bell(midi(m), t + .28 + i*.07, .1, .6)); }
    if (s === '3') { bell(midi(88), t, .14); bell(midi(95), t + .12, .12); for (let i = 0; i < 7; i++) clap(t + .1 + i*.09 + R(0, .03)); } },
  stage(){ const s = V('stage'), t = C.currentTime + .02;
    if (s === '1') { crowd(t, 1.7, true); [67, 72, 76, 79].forEach((m, i) => kazoo(midi(m), t + i*.13, i === 3 ? .7 : .14, .05)); }
    if (s === '2') { [67, 72, 76, 79].forEach((m, i) => kazoo(midi(m), t + i*.15, i === 3 ? .8 : .16)); for (let i = 0; i < 30; i++) clap(t + .5 + R(0, 1.4)); [84, 88, 91, 96, 100].forEach((m, i) => bell(midi(m), t + .7 + i*.06, .08, .7)); }
    if (s === '3') { [72, 76, 79, 84].forEach((m, i) => bell(midi(m), t + i*.12, .13, 1.2)); crowd(t + .3, .9, false); } },
  oops(){ const s = V('oops'), t = C.currentTime + .02;
    if (s === '1') { tone(311, t, .26, { type: 'sawtooth', to: 294, lp: 900, vol: .13, a: .02, hold: .15 }); tone(262, t + .3, .55, { type: 'sawtooth', to: 233, glide: .5, lp: 800, vol: .13, a: .02, hold: .35, vib: .025, vibF: 7 }); }
    if (s === '2') { tone(520, t, .12, { to: 440, vol: .2 }); tone(330, t + .16, .22, { to: 220, vol: .2 }); }
    if (s === '3') { tone(180, t, .32, { type: 'square', lp: 700, vol: .1, vib: .05, vibF: 18, hold: .2 }); tone(184, t, .32, { type: 'sawtooth', lp: 600, vol: .07, hold: .2 }); } },
  knock(taps){ const s = V('knock'), t0 = C.currentTime + .005;
    for (let i = 0; i < (taps || 1); i++) { const t = t0 + i*.22;
      if (s === '1') { tone(144, t, .12, { to: 90, glide: .03, vol: .8 }); noise(t, .08, { type: 'lowpass', f: 380, q: 1.2, vol: .8 }); tone(240, t, .09, { type: 'triangle', to: 170, glide: .05, vol: .5 }); noise(t, .07, { f: 850, q: 2.5, vol: .8 }); }
      if (s === '2') { tone(520, t, .07, { type: 'triangle', to: 380, vol: .55 }); noise(t, .05, { f: 1600, q: 3, vol: .9 }); tone(260, t, .1, { to: 200, vol: .35 }); }
      if (s === '3') { tone(110, t, .22, { to: 55, vol: 1 }); noise(t, .12, { type: 'lowpass', f: 300, q: 1, vol: 1 }); tone(200, t, .12, { type: 'triangle', to: 140, vol: .55 }); } } },
  whoosh(len){ const s = V('whoosh'), t = C.currentTime + .01, L = (len || 600)/1000;
    if (s === '1') { noise(t, L, { f: 300, to: 3200, q: 1.4, vol: .35, a: L*.55 }); noise(t, L, { type: 'lowpass', f: 500, to: 1400, q: .7, vol: .2, a: L*.5 }); }
    if (s === '2') { noise(t, L*.8, { f: 2000, to: 7000, q: 4, vol: .3, a: L*.6 }); tone(900, t, L*.8, { to: 2400, vol: .03, a: L*.5 }); }
    if (s === '3') { noise(t, L, { type: 'lowpass', f: 200, to: 900, q: 2, vol: .55, a: L*.5 }); noise(t, L, { f: 600, to: 1500, q: 1, vol: .15, a: L*.6 }); } },
  bounce(){ let s = V('bounce'); const t = C.currentTime + .005;
    if (FILES['bounce' + s]) return file(FILES['bounce' + s]);   /* her own recorded sounds */
    s = String(+s - 3);
    if (s === '1') { tone(95, t, .14, { to: 60, glide: .1, vol: .7 }); noise(t, .05, { type: 'lowpass', f: 900, q: .9, vol: .5 }); noise(t, .09, { f: 420, q: 6, vol: .35 }); tone(420, t, .07, { to: 360, vol: .06 }); }   /* a real ball on a floor: a dull thud with a short hollow ring */
    if (s === '5') { tone(240, t, .12, { to: 110, glide: .07, vol: .28 }); noise(t, .03, { type: 'lowpass', f: 400, vol: .1 }); }
    if (s === '2') { tone(330, t, .16, { to: 150, glide: .09, vol: .32 }); tone(880, t, .09, { to: 620, vol: .06 }); noise(t, .04, { type: 'lowpass', f: 600, q: .7, vol: .14 }); }
    if (s === '3') { tone(200, t, .28, { to: 360, glide: .06, vib: .1, vibF: 22, vol: .2 }); noise(t, .03, { type: 'lowpass', f: 500, vol: .12 }); }
    if (s === '4') { tone(660, t, .2, { to: 520, vol: .22 }); tone(1320, t, .1, { vol: .05 }); } },
  motor(len){ const s = V('motor'), t = C.currentTime + .01, L = Math.max(.4, (len || 1000)/1000);
    if (s === '1') { const n = Math.floor(L*14); for (let i = 0; i < n; i++) { tone(70 + i%3*6, t + i/14, .06, { type: 'sawtooth', lp: 500, vol: .12 }); noise(t + i/14, .04, { type: 'lowpass', f: 300, vol: .08 }); } }
    if (s === '2') { tone(110, t, L, { type: 'sawtooth', to: 150, glide: L, lp: 900, vib: .04, vibF: 22, vol: .07, a: .08, hold: L*.7 }); }
    if (s === '3') { const n = Math.floor(L*7); for (let i = 0; i < n; i++) tone(180 + (i%2)*40, t + i/7, .09, { type: 'square', lp: 1200, to: 120, vol: .07 }); } },
  tidy(){ const s = V('tidy'), t = C.currentTime + .01;   /* light, so it doesn't sound like the ball */
    if (s === '1') { tone(240, t, .14, { to: 700, glide: .08, vol: .2 }); noise(t, .06, { type: 'lowpass', f: 900, vol: .15 }); }
    if (s === '2') tone(500, t, .08, { to: 1100, vol: .14 });
    if (s === '3') { tone(1200, t, .05, { type: 'triangle', to: 1000, vol: .14 }); noise(t, .025, { f: 3000, q: 3, vol: .2 }); } },
  land(){ const s = V('land'), t = C.currentTime + .01;
    if (s === '1') { tone(140, t, .18, { to: 48, vol: .4 }); noise(t, .09, { type: 'lowpass', f: 380, q: .8, vol: .3 }); }
    if (s === '2') { tone(240, t, .14, { to: 700, glide: .08, vol: .2 }); noise(t, .06, { type: 'lowpass', f: 900, vol: .15 }); }
    if (s === '3') { tone(900, t, .06, { type: 'triangle', to: 700, vol: .35 }); noise(t, .04, { f: 2000, q: 3, vol: .5 }); } },
  boing(){ const s = V('boing'), t = C.currentTime + .01;
    if (s === '1') tone(160, t, .5, { to: 420, glide: .12, vib: .12, vibF: 14, vol: .16 });
    if (s === '2') { tone(110, t, .6, { type: 'sawtooth', lp: 1500, vib: .08, vibF: 9, vol: .1 }); tone(220, t, .5, { type: 'square', lp: 900, to: 260, vol: .05 }); }
    if (s === '3') tone(500, t, .45, { to: 2000, glide: .4, vib: .03, vibF: 8, vol: .12 }); },
  pop(){ const s = V('pop'), t = C.currentTime + .01;
    if (s === '1') tone(380, t, .09, { to: 950, vol: .18 });
    if (s === '2') { noise(t, .05, { f: 700, q: 1.5, vol: .5 }); tone(240, t, .07, { to: 120, vol: .25 }); }
    if (s === '3') { tone(784, t, .3, { type: 'triangle', vol: .18 }); tone(1568, t, .12, { vol: .05 }); } },
  fly(){ const s = V('fly'), t = C.currentTime + .01;
    if (s === '1') { const g = gainEnv(t, .15, .12, .35, .4); const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = 16; lg.gain.value = .06; l.connect(lg).connect(g.gain); l.start(t); l.stop(t + 1.2);
      tone(520, t, .9, { to: 1400, glide: .7, vol: .6, dest: g, a: .1 }); noise(t, .9, { f: 900, to: 2400, q: 2, vol: .5, a: .3, dest: g }); }
    if (s === '2') noise(t, 1.1, { f: 500, to: 1800, q: .8, vol: .3, a: .45 });
    if (s === '3') [79, 83, 86, 91, 95].forEach((m, i) => bell(midi(m), t + i*.08, .07, .6)); },
  fall(){ const s = V('fall'), t = C.currentTime + .01;
    if (s === '1') tone(1500, t, .55, { to: 280, vol: .07, vib: .02, vibF: 10 });
    if (s === '2') { tone(900, t, .4, { to: 200, vol: .08 }); tone(120, t + .42, .15, { to: 60, vol: .3 }); noise(t + .42, .06, { type: 'lowpass', f: 400, vol: .2 }); }
    if (s === '3') tone(1800, t, .25, { type: 'square', to: 300, lp: 2500, vol: .05 }); },
  flip(){ const s = V('flip'), t = C.currentTime + .01;
    if (s === '1') for (let i = 0; i < 5; i++) noise(t + i*.035 + R(0, .01), .03, { type: 'highpass', f: R(1800, 3500), q: .7, vol: R(.06, .12) });
    if (s === '2') for (let i = 0; i < 3; i++) noise(t + i*.09, .06, { f: 900, q: 1, vol: .2 });
    if (s === '3') noise(t, .25, { type: 'highpass', f: 1500, to: 5000, q: .8, vol: .12, a: .1 }); }
};
/* each sound has its own volume (0-200%), set by double-clicking it in the panel */
const vol = name => { const v = parseFloat(opt('v_' + name)); return isNaN(v) ? 1 : v; };
function play(name, arg, volNow){ if (opt('sound') === '0') return; if (!ctx() || !SND[name]) return;
  const MAIN = OUT, g = C.createGain(); g.gain.value = volNow !== undefined ? volNow : vol(name); g.connect(MAIN); OUT = g;
  try { SND[name](arg); } catch(e) {} OUT = MAIN; }
window.FX = { opt, setOpt, sp, play, on, OPTS, DEF, SNDS };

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
#fxopts h4{margin:10px 0 4px;font-size:15px;border-top:2px solid #0A0A0B;padding-top:8px}
#fxopts .snd b{display:inline;margin-left:6px}
#fxopts .vl{font-style:normal;font-size:11px;opacity:.65;margin-left:6px}
#fxopts .volbox{display:flex;align-items:center;gap:6px;margin:4px 0 2px;padding:6px 8px;background:#FFF6C8;border:1.5px solid #0A0A0B;border-radius:10px}
#fxopts .volbox input{flex:1;accent-color:#CE2C21;direction:ltr}
#fxopts .volbox span{min-width:42px;text-align:center;font-weight:700}
#fxopts .volbox button{font:inherit;font-size:13px;border:1.5px solid #0A0A0B;border-radius:999px;background:#fff;padding:1px 9px;cursor:pointer}
#fxopts .volbox button.ok{background:#CE2C21;color:#fff}
#fxopts .note{font-size:12px;opacity:.7;max-width:270px}</style>
<div class="box">${OPTS.map(o => `<div class="row" data-k="${o.k}"><b>${o.t}</b>${o.v.map(([v, l]) => `<button data-v="${v}">${l}</button>`).join('')}</div>`).join('')}
<h4>צלילים: לחיצה בוחרת ומשמיעה · לחיצה כפולה פותחת עוצמה</h4>${SNDS.map(([n, t, vs]) => `<div class="row snd" data-k="s_${n}" data-p="${n}"><b>${t}</b><i class="vl"></i>${vs.map((l, i) => `<button data-v="${i + 1}">${i + 1}. ${l}</button>`).join('')}</div>`).join('')}
<p class="note">הבחירה נשמרת בדפדפן הזה ומשתנה מיד, גם בשלב שפתוח עכשיו.</p><button class="cp" style="font:inherit;font-size:13px;border:1.5px solid #0A0A0B;border-radius:999px;background:#FFE15A;padding:2px 12px;cursor:pointer">📋 העתקת הבחירות שלי (לשלוח לClaude)</button></div>`;
  P.insertAdjacentHTML('afterbegin', '<button class="tg">⚙ אופציות</button>');
  document.body.appendChild(P);
  const mark = () => P.querySelectorAll('.row').forEach(r => r.querySelectorAll('button').forEach(b => b.classList.toggle('cur', b.dataset.v === opt(r.dataset.k))));
  const vmark = () => P.querySelectorAll('.snd').forEach(r => { const v = Math.round(vol(r.dataset.p)*100); r.querySelector('.vl').textContent = v === 100 ? '' : `(עוצמה ${v}%)`; });
  mark(); vmark();
  P.addEventListener('dblclick', ev => { const r = ev.target.closest('.snd'); if (!r) return; ev.stopPropagation();
    P.querySelectorAll('.volbox').forEach(x => x.remove()); const n = r.dataset.p, v0 = Math.round(vol(n)*100);
    r.insertAdjacentHTML('beforeend', `<div class="volbox"><span>${v0}%</span><input type="range" min="0" max="200" step="5" value="${v0}"><button class="ok">אישור</button><button class="no">ביטול</button></div>`);
    const box = r.querySelector('.volbox'), rg = box.querySelector('input'), lab = box.querySelector('span'); let tm = null;
    rg.addEventListener('input', () => { lab.textContent = rg.value + '%'; clearTimeout(tm); tm = setTimeout(() => play(n, n === 'knock' ? 2 : 700, rg.value/100), 120); });   /* hear it at the new level while sliding */
    box.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('ok')) { setOpt('v_' + n, String(rg.value/100)); vmark(); }
      box.remove(); }); });
  P.querySelector('.cp').addEventListener('click', ev => { ev.stopPropagation(); const b = ev.currentTarget, tx = JSON.stringify(read());
    (navigator.clipboard ? navigator.clipboard.writeText(tx) : Promise.reject()).then(() => { b.textContent = 'הועתק ✓ אפשר להדביק בצ׳אט'; }, () => prompt('העתיקי:', tx)); setTimeout(() => b.textContent = '📋 העתקת הבחירות שלי (לשלוח לClaude)', 2500); });
  P.addEventListener('click', ev => { if (ev.target.closest('.volbox')) return; ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return;
    if (b.classList.contains('tg')) { P.classList.toggle('open'); return; }
    const r = b.closest('.row'); if (!r) return; setOpt(r.dataset.k, b.dataset.v); mark();
    if (r.dataset.p) play(r.dataset.p, r.dataset.p === 'knock' ? 2 : 700); else if (r.dataset.k === 'sound' && b.dataset.v !== '0') play('win'); });
  ['pointerdown', 'pointerup', 'keydown'].forEach(e => P.addEventListener(e, ev => ev.stopPropagation()));
}
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', panel); else panel();
})();

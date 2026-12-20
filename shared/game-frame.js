/* every game: inside the site it borrows the site's camera, microphone and voices (allowed once, at the door) */
/* inside the site the games borrow the top page's camera, microphone and speech recognition, which Chrome has already allowed */
try { if (parent !== window && parent.navigator.mediaDevices) { const P = parent;
  /* the site opened one camera+microphone stream at the door; each game takes copies of the tracks it needs, so no new prompt */
  navigator.mediaDevices.getUserMedia = async c => { const s = P.__getMedia ? await P.__getMedia() : await P.navigator.mediaDevices.getUserMedia(c); const out = new P.MediaStream();
    if (c && c.video) s.getVideoTracks().forEach(t => out.addTrack(t.clone())); if (c && c.audio) s.getAudioTracks().forEach(t => out.addTrack(t.clone())); return out; };
  const R = P.SpeechRecognition || P.webkitSpeechRecognition; if (R) { window.SpeechRecognition = R; window.webkitSpeechRecognition = R; }
  if (P.speechSynthesis) { Object.defineProperty(window, 'speechSynthesis', { value: P.speechSynthesis, configurable: true }); window.SpeechSynthesisUtterance = P.SpeechSynthesisUtterance; } } } catch (e) {}
/* inside the site the page itself is see-through where the game wants it, and בס"ד goes to the corner */
try { if (parent !== window) document.documentElement.classList.add('insite'); } catch(e) {}
addEventListener('DOMContentLoaded', () => { const b = document.querySelector('.bsd'); b && document.body.appendChild(b); });

/* the cat's voice everywhere: Microsoft Mark (US English) in her "playful cat" style; elsewhere the default US voice */
function catVoice(u){ try { const vs = speechSynthesis.getVoices(); u.voice = vs.find(v => /Microsoft Mark/i.test(v.name)) || vs.find(v => v.lang === 'en-US' && v.default) || vs.find(v => /^en[-_]US/i.test(v.lang)) || null; } catch(e) {} u.lang = 'en-US'; u.rate = .95; u.pitch = 1.45; u.volume = 1; return u; }
try { speechSynthesis.getVoices(); } catch(e) {}

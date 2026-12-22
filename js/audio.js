// Tiny chiptune sequencer + sound effects (WebAudio). Starts only after a user gesture.
RP.Audio = (() => {
  let ac = null, master = null, track = null, step = 0, next = 0;
  let muted = false;
  try { muted = localStorage.getItem('rally-mute') === '1'; } catch (e) {}
  const TR = {
    town: {
      bpm: 116,
      lead: [72, 0, 76, 79, 76, 0, 74, 72, 74, 0, 77, 81, 79, 0, 77, 76, 72, 0, 76, 79, 81, 79, 77, 76, 74, 76, 77, 74, 72, 0, 0, 0],
      bass: [48, 0, 55, 0, 48, 0, 55, 0, 50, 0, 57, 0, 55, 0, 59, 0, 48, 0, 55, 0, 53, 0, 57, 0, 55, 0, 55, 0, 48, 0, 43, 0]
    },
    match: {
      bpm: 140,
      lead: [69, 72, 76, 72, 74, 72, 71, 72, 69, 72, 76, 79, 77, 76, 74, 76, 72, 74, 76, 77, 79, 77, 76, 74, 72, 71, 69, 71, 72, 0, 69, 0],
      bass: [45, 0, 45, 57, 43, 0, 43, 55, 41, 0, 41, 53, 40, 0, 40, 52, 45, 0, 45, 57, 43, 0, 43, 55, 41, 0, 40, 0, 45, 0, 45, 0]
    },
    beach: {
      bpm: 104,
      lead: [76, 0, 74, 76, 79, 0, 76, 0, 74, 72, 0, 69, 72, 0, 0, 0, 77, 0, 76, 77, 81, 0, 77, 0, 76, 74, 0, 72, 74, 0, 0, 0],
      bass: [45, 0, 52, 45, 0, 52, 45, 0, 50, 0, 57, 50, 0, 57, 50, 0, 41, 0, 48, 41, 0, 48, 41, 0, 43, 0, 50, 43, 0, 50, 43, 0]
    },
    mountain: {
      bpm: 92,
      lead: [69, 0, 72, 0, 76, 0, 74, 72, 71, 0, 0, 0, 67, 0, 71, 74, 72, 0, 76, 0, 79, 0, 77, 76, 74, 0, 0, 0, 71, 0, 0, 0],
      bass: [45, 0, 0, 0, 52, 0, 0, 0, 43, 0, 0, 0, 50, 0, 0, 0, 41, 0, 0, 0, 48, 0, 0, 0, 40, 0, 0, 0, 47, 0, 44, 0]
    },
    arena: {
      bpm: 128,
      lead: [64, 0, 67, 71, 72, 71, 67, 0, 64, 0, 67, 71, 74, 72, 71, 0, 69, 0, 72, 76, 77, 76, 72, 0, 71, 72, 74, 76, 79, 0, 0, 0],
      bass: [40, 40, 0, 40, 40, 0, 40, 0, 43, 43, 0, 43, 43, 0, 43, 0, 45, 45, 0, 45, 45, 0, 45, 0, 47, 47, 0, 47, 47, 0, 47, 0]
    },
    win: { bpm: 150, once: true, lead: [72, 76, 79, 84, 0, 79, 84, 0], bass: [48, 0, 55, 0, 60, 0, 48, 0] }
  };
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  function tone(f, t, d, type, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
  }
  let nbuf = null;
  function noise(freq, d, vol, q, att = 0.002) {
    if (!ac || ac.state !== 'running') return;
    if (!nbuf) { nbuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const a = nbuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = nbuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + att + d);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.4); s.stop(t + att + d + 0.02);
  }
  function drop(f0, f1, d, vol) {
    if (!ac || ac.state !== 'running') return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
  }
  function tick() {
    if (!ac || !track) return;
    const T = TR[track], sp = 60 / T.bpm / 2;
    while (next < ac.currentTime + 0.2) {
      if (next < ac.currentTime) next = ac.currentTime + 0.02;
      if (T.once && step >= T.lead.length) { track = null; return; }
      const i = step % T.lead.length;
      if (T.lead[i]) { tone(hz(T.lead[i]), next, sp * 0.85, 'triangle', 0.055); tone(hz(T.lead[i]+12), next, sp * 0.38, 'sine', 0.012); if(i%4===0) tone(hz(T.lead[i]-5),next,sp*1.6,'sine',0.019); }
      if(i%4===0) tone(58,next,0.09,'sine',0.055);
      if(i%4===2) tone(145,next,0.045,'triangle',0.018);
      if (T.bass[i]) tone(hz(T.bass[i]), next, sp * 1.7, 'triangle', 0.1);
      step++; next += sp;
    }
  }
  return {
    init() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ac.destination);
        setInterval(tick, 50);
        next = ac.currentTime + 0.05;
      } catch (e) { ac = null; }
    },
    play(name) { if (track === name) return; track = name; step = 0; if (ac) next = ac.currentTime + 0.05; },
    sfx(f, d = 0.06, vol = 0.06, type = 'square') { if (!ac) return; try { tone(f, ac.currentTime, d, type, vol); } catch (e) {} },
    // racket hit, court bounce and crowd: filtered noise plus a short falling tone
    hit(k = 0.5) { noise(1500 + k * 1700, 0.05 + k * 0.03, 0.2 + k * 0.16, 1.1); drop(420 + k * 330, 170, 0.07, 0.13); },
    bounce() { noise(620, 0.04, 0.1, 1.4); drop(190, 95, 0.06, 0.08); },
    crowd(k = 0.5) { noise(900, 0.7 + k * 0.8, 0.05 + k * 0.09, 0.5, 0.14); noise(2300, 0.5 + k * 0.7, 0.015 + k * 0.035, 0.7, 0.2); },
    toggle() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      try { localStorage.setItem('rally-mute', muted ? '1' : '0'); } catch (e) {}
      return muted;
    },
    get muted() { return muted; }
  };
})();

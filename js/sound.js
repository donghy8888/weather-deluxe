/* Web Audio ASMR / Fidget Sound Engine — pure local, iOS unlock */
(function (global) {
  'use strict';
  const STYLES = {
    crystal: { name: '水晶水滴', tickBase: 980, clickBase: 620, chord: [523.25, 659.25, 783.99], noise: 'glass' },
    wood: { name: '机械木鱼', tickBase: 220, clickBase: 160, chord: [196, 246.94, 293.66], noise: 'wood' },
    chime: { name: '风铃玉石', tickBase: 1320, clickBase: 880, chord: [659.25, 830.61, 987.77, 1174.66], noise: 'chime' },
    mute: { name: '静音', mute: true }
  };

  let ctx = null, unlocked = false, styleKey = 'crystal', master = null, ambientGain = null;
  let ambientNodes = null, ambientOn = false, ambientVol = 0.22;
  let lastTick = 0;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(ctx.destination);
      ambientGain = ctx.createGain();
      ambientGain.gain.value = 0;
      ambientGain.connect(master);
    }
    return ctx;
  }

  function unlock() {
    ensure();
    if (ctx.state === 'suspended') ctx.resume();
    unlocked = true;
    // silent buffer nudge for iOS
    const b = ctx.createBuffer(1, 1, 22050);
    const s = ctx.createBufferSource();
    s.buffer = b; s.connect(ctx.destination); s.start(0);
  }

  function style() { return STYLES[styleKey] || STYLES.crystal; }

  function noiseBuffer(sec, type) {
    const n = Math.floor(ctx.sampleRate * sec);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) {
      let v = Math.random() * 2 - 1;
      if (type === 'wood') v *= Math.exp(-i / (n * 0.08));
      if (type === 'glass') v *= Math.exp(-i / (n * 0.18));
      d[i] = v;
    }
    return buf;
  }

  function tone(freq, dur, type, gain, dest) {
    if (style().mute) return;
    ensure();
    const t0 = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.2, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest || master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }

  function burstNoise(dur, gain, filterFreq, type) {
    if (style().mute) return;
    ensure();
    const t0 = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(dur, type || style().noise);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = filterFreq || 1200;
    f.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.15, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + dur + 0.02);
  }

  const API = {
    STYLES,
    getStyle() { return styleKey; },
    setStyle(k) {
      styleKey = STYLES[k] ? k : 'crystal';
      if (styleKey === 'mute') API.setAmbient(false);
      else API.playClick();
    },
    unlock,
    playModule() {
      if (style().mute) return;
      ensure();
      const chord = style().chord;
      chord.forEach((f, i) => {
        setTimeout(() => tone(f, 0.55, 'triangle', 0.12 * (1 - i * 0.12)), i * 55);
      });
      burstNoise(0.18, 0.08, 2400, 'glass');
    },
    playCard() {
      if (style().mute) return;
      ensure();
      if (styleKey === 'wood') {
        burstNoise(0.09, 0.28, 420, 'wood');
        tone(180, 0.08, 'square', 0.05);
      } else if (styleKey === 'chime') {
        tone(880, 0.35, 'sine', 0.14);
        tone(1320, 0.45, 'sine', 0.08);
      } else {
        burstNoise(0.07, 0.18, 1800, 'glass');
        tone(720, 0.12, 'sine', 0.1);
      }
    },
    playTick(norm) {
      if (style().mute) return;
      const now = performance.now();
      if (now - lastTick < 38) return;
      lastTick = now;
      ensure();
      const n = Math.max(0, Math.min(1, norm == null ? 0.5 : norm));
      const base = style().tickBase;
      const f = base * (0.72 + n * 0.7);
      if (styleKey === 'wood') {
        burstNoise(0.035, 0.16 + n * 0.08, 280 + n * 220, 'wood');
        tone(f * 0.35, 0.04, 'triangle', 0.05);
      } else if (styleKey === 'chime') {
        tone(f, 0.12, 'sine', 0.08);
        tone(f * 1.5, 0.16, 'sine', 0.04);
      } else {
        burstNoise(0.04, 0.12, 1400 + n * 900, 'glass');
        tone(f, 0.07, 'sine', 0.09);
      }
    },
    playClick() {
      if (style().mute) return;
      ensure();
      if (styleKey === 'wood') {
        burstNoise(0.05, 0.22, 360, 'wood');
      } else if (styleKey === 'chime') {
        tone(987.77, 0.28, 'sine', 0.12);
        tone(1318.5, 0.35, 'sine', 0.06);
      } else {
        // water droplet plop
        const t0 = ctx.currentTime;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(780, t0);
        o.frequency.exponentialRampToValueAtTime(220, t0 + 0.14);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
        o.connect(g); g.connect(master);
        o.start(t0); o.stop(t0 + 0.2);
        burstNoise(0.05, 0.08, 2200, 'glass');
      }
    },
    playCanvas(kind) {
      if (style().mute) return;
      ensure();
      if (kind === 'thunder') {
        burstNoise(0.55, 0.35, 120, 'wood');
        burstNoise(0.35, 0.2, 80, 'wood');
      } else if (kind === 'rain') {
        burstNoise(0.12, 0.14, 2600, 'glass');
        tone(640, 0.08, 'sine', 0.06);
      } else if (kind === 'wind') {
        burstNoise(0.4, 0.16, 600, 'glass');
      } else if (kind === 'ice') {
        tone(1480, 0.2, 'triangle', 0.1);
        tone(2100, 0.25, 'sine', 0.05);
      } else {
        API.playClick();
      }
    },
    setAmbient(on) {
      ambientOn = !!on;
      ensure();
      if (!ambientOn) {
        ambientGain.gain.cancelScheduledValues(ctx.currentTime);
        ambientGain.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
        return;
      }
      if (!ambientNodes) {
        // procedural rain/wind bed
        const noise = ctx.createBufferSource();
        const n = ctx.sampleRate * 3;
        const buf = ctx.createBuffer(1, n, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        noise.buffer = buf; noise.loop = true;
        const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 400;
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.6;
        const lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 0.07;
        const lfoG = ctx.createGain(); lfoG.gain.value = 400;
        lfo.connect(lfoG); lfoG.connect(bp.frequency);
        noise.connect(hp); hp.connect(bp); bp.connect(ambientGain);
        noise.start(); lfo.start();
        // distant thunder pulses
        const pulse = () => {
          if (!ambientOn || style().mute) return;
          const delay = 6000 + Math.random() * 10000;
          setTimeout(() => {
            if (!ambientOn || style().mute) { pulse(); return; }
            const src = ctx.createBufferSource();
            src.buffer = noiseBuffer(0.8, 'wood');
            const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 140;
            const g = ctx.createGain();
            const t0 = ctx.currentTime;
            g.gain.setValueAtTime(0.0001, t0);
            g.gain.exponentialRampToValueAtTime(0.18 * ambientVol, t0 + 0.08);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2);
            src.connect(f); f.connect(g); g.connect(ambientGain);
            src.start(t0); src.stop(t0 + 1.3);
            pulse();
          }, delay);
        };
        pulse();
        ambientNodes = { noise };
      }
      ambientGain.gain.setTargetAtTime(ambientVol * 0.35, ctx.currentTime, 0.3);
    },
    setAmbientVolume(v) {
      ambientVol = Math.max(0, Math.min(1, v));
      if (ambientOn && ctx) ambientGain.gain.setTargetAtTime(ambientVol * 0.35, ctx.currentTime, 0.15);
    },
    isAmbientOn() { return ambientOn; }
  };

  function bindUnlock() {
    const once = () => { unlock(); API.playClick(); };
    window.addEventListener('pointerdown', once, { once: true, passive: true });
    window.addEventListener('touchstart', once, { once: true, passive: true });
  }
  bindUnlock();
  global.WXSound = API;
})(window);

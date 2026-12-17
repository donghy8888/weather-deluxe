/* Full-viewport ambient weather particles — adapts to active module */
(function (global) {
  'use strict';
  let canvas, ctx, w, h, dpr = 1, mode = 'fronts', particles = [], raf = 0, last = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    spawn();
  }

  function spawn() {
    const n = mode === 'typhoon' ? 90 : mode === 'precip' ? 120 : mode === 'convection' ? 70 : 55;
    particles = [];
    for (let i = 0; i < n; i++) {
      particles.push({
        x: Math.random() * w, y: Math.random() * h,
        r: 0.6 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.4,
        vy: 0.3 + Math.random() * 1.6,
        a: 0.15 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function color() {
    if (mode === 'typhoon') return '56,189,248';
    if (mode === 'precip') return '125,211,252';
    if (mode === 'convection') return '251,191,36';
    if (mode === 'clouds') return '226,232,240';
    if (mode === 'circulation') return '192,132,252';
    if (mode === 'fogoptics') return '234,184,102';
    if (mode === 'synoptic') return '52,211,153';
    return '56,189,248';
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(32, t - last || 16) / 16; last = t;
    ctx.clearRect(0, 0, w, h);
    // subtle vignette gradient
    const g = ctx.createRadialGradient(w * 0.5, h * 0.2, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    g.addColorStop(0, 'rgba(14,28,58,0.35)');
    g.addColorStop(1, 'rgba(5,9,20,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

    const rgb = color();
    for (const p of particles) {
      p.phase += 0.02 * dt;
      if (mode === 'typhoon') {
        const cx = w * 0.5, cy = h * 0.45;
        const ang = Math.atan2(p.y - cy, p.x - cx) + 0.01 * dt;
        const dist = Math.hypot(p.x - cx, p.y - cy) || 1;
        p.x = cx + Math.cos(ang) * dist; p.y = cy + Math.sin(ang) * dist * 0.85;
        if (dist > Math.max(w, h) * 0.6) { p.x = cx + (Math.random() - 0.5) * 80; p.y = cy + (Math.random() - 0.5) * 80; }
      } else if (mode === 'convection') {
        p.y -= (0.8 + p.r) * dt; p.x += Math.sin(p.phase) * 0.4 * dt;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      } else {
        p.x += (p.vx + Math.sin(p.phase) * 0.15) * dt;
        p.y += p.vy * dt * (mode === 'precip' ? 1.6 : 1);
        if (p.y > h + 8) { p.y = -8; p.x = Math.random() * w; }
        if (p.x < -8) p.x = w + 8; if (p.x > w + 8) p.x = -8;
      }
      ctx.beginPath();
      if (mode === 'precip') {
        ctx.strokeStyle = 'rgba(' + rgb + ',' + p.a + ')';
        ctx.lineWidth = 1;
        ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 0.5, p.y + 8 + p.r * 2); ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(' + rgb + ',' + p.a + ')';
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  global.WXAmbient = {
    mount(el) {
      canvas = el; ctx = canvas.getContext('2d');
      resize();
      window.addEventListener('resize', resize, { passive: true });
      raf = requestAnimationFrame(frame);
    },
    setMode(m) { mode = m || 'fronts'; spawn(); }
  };
})(window);

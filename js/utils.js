/* Shared helpers for labs */
(function (global) {
  'use strict';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  // HiDPI-safe sizing: read the canvas's own CSS box (locked by CSS height),
  // never write inline width/height (that fed the parent border-box back into
  // itself and grew the canvas ~2px per frame), only touch the bitmap when it differs.
  function fitCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = canvas.clientWidth;
    let h = canvas.clientHeight;
    if (!w || !h) {
      const par = canvas.parentElement;
      w = w || (par ? par.clientWidth : 320);
      h = h || (par ? par.clientHeight : 220);
    }
    w = Math.max(1, Math.floor(w));
    h = Math.max(1, Math.floor(h));
    const bw = Math.round(w * dpr), bh = Math.round(h * dpr);
    if (canvas.width !== bw) canvas.width = bw;
    if (canvas.height !== bh) canvas.height = bh;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h, dpr };
  }
  function drawPanelBg(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0b1730'); g.addColorStop(1, '#050914');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
  function label(ctx, text, x, y, color) {
    ctx.fillStyle = color || 'rgba(232,238,252,0.9)';
    ctx.font = '12px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif';
    ctx.fillText(text, x, y);
  }
  function arrow(ctx, x1, y1, x2, y2, color) {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = color || '#7dd3fc';
    ctx.fillStyle = color || '#7dd3fc';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 8 * Math.cos(ang - 0.4), y2 - 8 * Math.sin(ang - 0.4));
    ctx.lineTo(x2 - 8 * Math.cos(ang + 0.4), y2 - 8 * Math.sin(ang + 0.4));
    ctx.closePath(); ctx.fill();
  }
  function makeSlider(host, conf, onChange) {
    const el = document.createElement('div');
    el.className = 'slider';
    el.innerHTML = '<div class="top"><span>' + conf.label + '</span><span class="val"></span></div>' +
      '<input type="range" min="' + conf.min + '" max="' + conf.max + '" step="' + (conf.step || 1) + '" value="' + conf.value + '">';
    const input = el.querySelector('input');
    const val = el.querySelector('.val');
    const fmt = conf.fmt || (v => v + (conf.unit || ''));
    const sync = () => { val.textContent = fmt(+input.value); };
    sync();
    input.addEventListener('input', () => {
      sync();
      const n = (input.value - conf.min) / (conf.max - conf.min);
      if (window.WXSound) WXSound.playTick(n);
      onChange(+input.value, conf.key);
    });
    host.appendChild(el);
    return { el, input, get: () => +input.value, set: (v) => { input.value = v; sync(); } };
  }
  function makeButtons(host, items, onPick, activeIdx) {
    host.innerHTML = '';
    items.forEach((it, i) => {
      const b = document.createElement('button');
      b.className = 'chip' + (i === (activeIdx || 0) ? ' active' : '');
      b.type = 'button';
      b.textContent = it.label;
      b.addEventListener('click', () => {
        host.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        if (window.WXSound) WXSound.playClick();
        onPick(it, i);
      });
      host.appendChild(b);
    });
  }
  function telemetry(host, rows) {
    if (!host) return;
    const html = rows.map(r => '<div class="tel"><span class="k">' + r.k + '</span><span class="v">' + r.v + '</span></div>').join('');
    if (host.__lastHtml === html) return;
    host.__lastHtml = html;
    host.innerHTML = html;
  }
  function ripple(e) {
    const r = document.createElement('div');
    r.className = 'ripple';
    const s = 120;
    r.style.width = r.style.height = s + 'px';
    r.style.left = (e.clientX - s / 2) + 'px';
    r.style.top = (e.clientY - s / 2) + 'px';
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 560);
  }
  global.WXUtil = { clamp, lerp, fitCanvas, drawPanelBg, label, arrow, makeSlider, makeButtons, telemetry, ripple };
})(window);

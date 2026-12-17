/* Lab 4: 十属云 — rich sky + dramatic LCL/inversion/thermals */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;
  let state = { heat: 50, rh: 65, shear: 30, inv: 20 };
  let canvas, anim = 0, t = 0, highlight = null, hitBoxes = [];
  const thermals = [];

  function lclKm() {
    const tTd = U().lerp(18, 1, state.rh / 100);
    return U().clamp((tTd * 0.125) * (1.15 - state.heat / 250), 0.3, 3.5);
  }
  function ensureTh(n) {
    while (thermals.length < n) thermals.push({ x: Math.random(), y: 1, s: 0.4 + Math.random() });
    while (thermals.length > n) thermals.pop();
  }

  function draw() {
    if (!canvas) return;
    const { ctx, w, h } = U().fitCanvas(canvas);
    t += 0.016;
    const top = 16, ground = h - 28, span = ground - top;
    const yOf = z => ground - (z / 15) * span;
    // sky gradient
    const sg = ctx.createLinearGradient(0, 0, 0, ground);
    sg.addColorStop(0, '#0c1a3a'); sg.addColorStop(0.5, '#122448'); sg.addColorStop(1, '#1a2f4a');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, w, ground);
    // sun glow from heat
    ctx.fillStyle = 'rgba(251,191,36,' + (0.08 + state.heat / 400) + ')';
    ctx.beginPath(); ctx.arc(w * 0.82, top + 20, 18 + state.heat / 8, 0, Math.PI * 2); ctx.fill();

    for (let z = 0; z <= 15; z += 3) {
      const y = yOf(z);
      ctx.strokeStyle = 'rgba(155,176,208,0.22)';
      ctx.beginPath(); ctx.moveTo(48, y); ctx.lineTo(w - 8, y); ctx.stroke();
      U().label(ctx, z + ' km', 6, y + 3, '#9bb0d0', 10);
    }
    // ground
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, ground, w, h - ground);
    ctx.fillStyle = '#14532d';
    for (let i = 0; i < 8; i++) {
      const tx = 50 + i * (w - 60) / 8;
      ctx.beginPath(); ctx.moveTo(tx, ground); ctx.lineTo(tx - 5, ground - 8 - state.heat / 30); ctx.lineTo(tx + 5, ground - 8 - state.heat / 30); ctx.fill();
    }

    // inversion cap — thickness & height from inv
    if (state.inv > 8) {
      const iy = yOf(2.2 + state.inv / 35);
      const th = 6 + state.inv / 8;
      ctx.fillStyle = 'rgba(251,191,36,' + (0.1 + state.inv / 220) + ')';
      ctx.fillRect(48, iy - th / 2, w - 56, th);
      ctx.strokeStyle = 'rgba(251,191,36,0.55)'; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(48, iy); ctx.lineTo(w - 8, iy); ctx.stroke(); ctx.setLineDash([]);
      U().label(ctx, '逆温盖', w - 52, iy - th / 2 - 4, '#fbbf24', 10);
    }

    // LCL — moves with RH/heat
    const lcl = lclKm();
    const ly = yOf(lcl);
    ctx.strokeStyle = '#eab866'; ctx.setLineDash([5, 3]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(48, ly); ctx.lineTo(w - 8, ly); ctx.stroke();
    ctx.setLineDash([]); ctx.lineWidth = 1;
    U().label(ctx, 'LCL ≈ ' + lcl.toFixed(2) + ' km', w - 108, ly - 5, '#eab866', 10);

    // rising thermals from heat
    const nTh = Math.floor(state.heat / 12);
    ensureTh(nTh);
    for (const th of thermals) {
      th.y -= (0.004 + state.heat / 8000) * th.s;
      if (th.y < 0) { th.y = 1; th.x = Math.random(); }
      // squash below inversion
      let yy = ground - th.y * (ground - top);
      if (state.inv > 40) {
        const cap = yOf(2.2 + state.inv / 35);
        if (yy < cap + 8) yy = cap + 8 + Math.sin(t * 3 + th.x * 10) * 3;
      }
      const xx = 60 + th.x * (w - 80);
      ctx.fillStyle = 'rgba(248,113,113,' + (0.15 + state.heat / 400) + ')';
      ctx.beginPath(); ctx.ellipse(xx, yy, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
    }

    hitBoxes = [];
    const k = Math.min(1, h / 280);
    function puff(x, y, rw, rh, col, id, name) {
      rw *= Math.max(0.7, k); rh = Math.max(4, rh * Math.max(0.75, k));
      U().cloudBlob(ctx, x, y, rw, rh, col);
      if (highlight === id) { ctx.strokeStyle = '#eab866'; ctx.lineWidth = 2; ctx.strokeRect(x - rw - 3, y - rh - 3, rw * 2 + 6, rh * 2 + 6); }
      if (name) {
        ctx.font = (h < 250 ? 10 : 11) + 'px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif';
        ctx.fillStyle = highlight === id ? '#eab866' : '#e2e8f0';
        const tw = ctx.measureText(name).width;
        let lx = x - tw / 2, ly2 = y - rh - 5;
        if (id === 'Cc' || id === 'Cs') ly2 = y + rh + 11;
        lx = Math.max(50, Math.min(w - tw - 4, lx));
        ctx.fillText(name, lx, ly2);
      }
      hitBoxes.push({ id, name, x0: x - rw, y0: y - rh, x1: x + rw, y1: y + rh });
    }

    const drift = (state.shear / 100) * t * 18;
    const cover = state.rh / 100;
    puff(w * 0.22 + Math.sin(t) * 6 + drift * 0.3, yOf(12), 45 + cover * 10, 7, 'rgba(241,245,249,' + (0.45 + cover * 0.35) + ')', 'Ci', '卷云 Ci');
    // cirrus stretch with shear
    ctx.strokeStyle = 'rgba(241,245,249,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(w * 0.22 + drift * 0.3, yOf(12)); ctx.lineTo(w * 0.22 + drift * 0.3 + 40 + state.shear * 0.8, yOf(12) - 4); ctx.stroke();
    puff(w * 0.52 + drift * 0.2, yOf(11), 70 * cover + 20, 5, 'rgba(226,232,240,' + (0.2 + cover * 0.3) + ')', 'Cs', '卷层云 Cs');
    for (let i = 0; i < 5; i++) puff(w * 0.68 + i * 14 + drift * 0.15, yOf(10) + Math.sin(t + i) * 2, 7, 4, 'rgba(226,232,240,0.65)', 'Cc', i === 2 ? '卷积云 Cc' : '');
    puff(w * 0.28, yOf(6.5), 35 + cover * 10, 11, 'rgba(203,213,225,' + (0.45 + cover * 0.3) + ')', 'Ac', '高积云 Ac');
    puff(w * 0.58, yOf(5.5), 70 * cover + 25, 12, 'rgba(148,163,184,' + (0.3 + cover * 0.35) + ')', 'As', '高层云 As');
    if (state.rh > 52) puff(w * 0.42, yOf(3.2), 80 * cover + 20, 16, 'rgba(100,116,139,' + (0.45 + cover * 0.35) + ')', 'Ns', '雨层云 Ns');
    puff(w * 0.2, yOf(2.2), 45, 12, 'rgba(148,163,184,0.7)', 'Sc', '层积云 Sc');
    if (state.rh > 78) puff(w * 0.72, yOf(0.8), 55, 8, 'rgba(148,163,184,0.5)', 'St', '层云 St');

    const cuTop = Math.min(14, lcl + 0.6 + state.heat / 18);
    const invY = yOf(2.2 + state.inv / 35);
    if (state.heat > 32 && state.rh > 38) {
      if (state.heat > 68 && state.inv < 55 && state.rh > 48) {
        let topY = yOf(Math.min(13, cuTop + 2));
        if (state.inv > 45) topY = Math.max(topY, invY + 10); // squash
        const base = yOf(lcl);
        ctx.fillStyle = 'rgba(226,232,240,0.88)';
        ctx.beginPath(); ctx.moveTo(w * 0.46, base); ctx.lineTo(w * 0.5, topY + 24); ctx.lineTo(w * 0.6, topY + 16); ctx.lineTo(w * 0.56, base); ctx.fill();
        // anvil stretched by shear
        ctx.beginPath();
        ctx.moveTo(w * 0.42, topY + 22);
        ctx.quadraticCurveTo(w * 0.58, topY - 6, w * 0.72 + state.shear * 0.6, topY + 18);
        ctx.quadraticCurveTo(w * 0.58, topY + 10, w * 0.42, topY + 22); ctx.fill();
        U().label(ctx, '积雨云 Cb 铁砧', w * 0.52, topY - 4, '#eab866', 10);
        hitBoxes.push({ id: 'Cb', name: '积雨云', x0: w * 0.42, y0: topY, x1: w * 0.72, y1: base });
        // rain shaft
        ctx.strokeStyle = 'rgba(125,211,252,0.55)';
        for (let i = 0; i < 15; i++) {
          const x = w * 0.48 + Math.random() * 30;
          ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x - 1, ground - 4); ctx.stroke();
        }
      } else {
        let cy = yOf(Math.min(cuTop, state.inv > 45 ? 3.0 : cuTop));
        if (state.inv > 50 && cy < invY) cy = invY + 12; // flattened top
        puff(w * 0.5, cy, 24, state.inv > 50 ? 14 : 28, 'rgba(241,245,249,0.88)', 'Cu', state.inv > 50 ? '积云(被逆温压扁)' : '积云 Cu');
      }
    }
    if (state.shear > 50) puff(w * 0.78, yOf(7), 32, 9, 'rgba(226,232,240,0.7)', 'lent', '荚状云');
    if (state.heat > 58 && state.inv > 28) {
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = 'rgba(148,163,184,0.7)';
        ctx.beginPath(); ctx.ellipse(w * 0.55 + i * 16, yOf(5) + 8, 7, 11, 0, 0, Math.PI * 2); ctx.fill();
      }
      U().label(ctx, '乳状云', w * 0.58, yOf(5) + 28, '#94a3b8', 10);
    }

    U().arrow(ctx, w - 40, yOf(12), w - 40 - state.shear * 0.7, yOf(12), '#38bdf8', 1.3);
    U().label(ctx, '高空风/切变', w - 120, yOf(12) - 8, '#7dd3fc', 10);

    if (global._clTel) U().telemetry(global._clTel, [
      { k: '抬升凝结高度 LCL', v: lcl.toFixed(2) + ' km' },
      { k: '对流潜力', v: state.heat > 65 && state.inv < 50 ? '强（Cb可能）' : '中/弱' },
      { k: '逆温抑制', v: state.inv + '%' },
      { k: '点选云属', v: highlight || '点击云体查看' }
    ]);
  }
  function loop() { draw(); anim = requestAnimationFrame(loop); }

  global.WXLabs = global.WXLabs || {};
  global.WXLabs.clouds = {
    id: 'clouds', title: '十属云彩图谱',
    mount(root) {
      root.innerHTML = '<div class="panel glass"><div class="panel-h"><h2>十属云彩图谱与大气层结实验室</h2><span class="hint">点击云体高亮百科；调节湿度看 LCL 升降</span></div>' +
        '<div class="preset-row" id="c-preset"></div>' +
        '<div class="lab-grid"><div><div class="canvas-wrap"><canvas id="c-cv"></canvas></div><div class="telemetry" id="c-tel"></div></div>' +
        '<div class="controls" id="c-ctrl"></div></div><div class="cards" id="c-cards"></div></div>';
      canvas = root.querySelector('#c-cv'); global._clTel = root.querySelector('#c-tel');
      const ctrl = root.querySelector('#c-ctrl');
      U().makeButtons(root.querySelector('#c-preset'), [
        { label: '晴热淡积云', s: { heat: 55, rh: 45, shear: 20, inv: 15 } },
        { label: '雷暴积雨云', s: { heat: 85, rh: 75, shear: 40, inv: 10 } },
        { label: '强逆温压对流', s: { heat: 70, rh: 60, shear: 25, inv: 80 } },
        { label: '高湿低云雾层', s: { heat: 20, rh: 95, shear: 10, inv: 40 } }
      ], it => { Object.assign(state, it.s); sync(); });
      const S = [
        U().makeSlider(ctrl, { label: '地表加热强度', min: 0, max: 100, value: 50, unit: '%' }, v => state.heat = v),
        U().makeSlider(ctrl, { label: '露点 / 相对湿度', min: 20, max: 100, value: 65, unit: '%' }, v => state.rh = v),
        U().makeSlider(ctrl, { label: '高空风速 / 切变', min: 0, max: 100, value: 30, unit: '%' }, v => state.shear = v),
        U().makeSlider(ctrl, { label: '逆温层强度', min: 0, max: 100, value: 20, unit: '%' }, v => state.inv = v)
      ];
      function sync() { S[0].set(state.heat); S[1].set(state.rh); S[2].set(state.shear); S[3].set(state.inv); }
      canvas.addEventListener('pointerdown', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left, y = e.clientY - rect.top;
        const hit = hitBoxes.find(b => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1);
        if (hit) {
          highlight = hit.id;
          if (WXSound) WXSound.playCard();
          root.querySelectorAll('#c-cards .card').forEach(c => {
            if (c.textContent.includes(hit.name.slice(0, 2)) || c.textContent.includes('十大云属') || c.textContent.includes(hit.name)) c.classList.add('open');
          });
        } else if (WXSound) WXSound.playCanvas('wind');
      });
      global.WXApp.renderCards(root.querySelector('#c-cards'), 'clouds');
      cancelAnimationFrame(anim); loop();
    },
    unmount() { cancelAnimationFrame(anim); }
  };
})(window);

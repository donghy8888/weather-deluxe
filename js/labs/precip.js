/* Lab 3: 降水实验室 */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;
  let state = { mode: 'mech', rainType: 'conv', moisture: 70, terrain: 50, wind: 40, temp: 20,
    tg: 2, warm: 2, coldDepth: 800, updraft: 15 };
  let canvas, anim = 0, t = 0;
  const hydros = [];

  function phase() {
    // determine precipitation type from vertical profile
    if (state.updraft > 28 && state.tg < 8) return '冰雹';
    if (state.tg <= 0 && state.warm <= 0) return '雪花';
    if (state.tg > 0 && state.warm > 1 && state.coldDepth > 400 && state.tg <= 2) return '冻雨';
    if (state.tg <= 2 && state.warm <= 1) return '雨夹雪';
    if (state.tg < 1 && state.warm < 2) return '冰粒';
    return '雨滴';
  }

  function drawMech(ctx, w, h) {
    U().drawPanelBg(ctx, w, h);
    const ground = h * 0.8;
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, ground, w, h - ground);
    if (state.rainType === 'oro') {
      // mountain
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.moveTo(w * 0.35, ground); ctx.lineTo(w * 0.55, ground - 40 - state.terrain * 2.2); ctx.lineTo(w * 0.78, ground); ctx.fill();
      U().label(ctx, '迎风坡抬升凝结', w * 0.38, ground - 50 - state.terrain * 2, '#7dd3fc');
      U().label(ctx, '背风坡焚风干燥增温', w * 0.62, ground - 30, '#fbbf24');
      U().arrow(ctx, 40, ground - 80, w * 0.45, ground - 100 - state.terrain, '#38bdf8');
      U().arrow(ctx, w * 0.6, ground - 120, w * 0.85, ground - 40, '#f87171');
      // rain windward only
      ctx.strokeStyle = 'rgba(125,211,252,0.7)';
      for (let i = 0; i < state.moisture / 2; i++) {
        const x = w * 0.3 + Math.random() * w * 0.25;
        const y = 80 + Math.random() * (ground - 120);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 1, y + 9); ctx.stroke();
      }
    } else {
      const labelMap = { conv: '对流雨：热力抬升', front: '锋面雨：锋面抬升', ty: '台风雨：眼墙/雨带' };
      U().label(ctx, labelMap[state.rainType] || '降水', 20, 28, '#eab866');
      // clouds
      ctx.fillStyle = 'rgba(203,213,225,0.75)';
      const ccy = Math.max(52, h * 0.36);
      const crx = Math.min(120, w * 0.30), cry = Math.min(state.rainType === 'conv' ? 70 : 36, h * 0.20);
      ctx.beginPath(); ctx.ellipse(w * 0.5, ccy, crx, cry, 0, 0, Math.PI * 2); ctx.fill();
      if (state.rainType === 'conv') {
        ctx.beginPath(); ctx.moveTo(w * 0.5 - crx * 0.6, ccy - cry * 0.3); ctx.lineTo(w * 0.5, Math.max(34, ccy - cry * 1.6)); ctx.lineTo(w * 0.5 + crx * 0.8, ccy - cry * 0.45); ctx.fill();
        U().arrow(ctx, w * 0.5, ground - 8, w * 0.5, ccy + cry + 4, '#fbbf24');
      }
      ctx.strokeStyle = 'rgba(125,211,252,0.75)';
      const n = state.moisture * (state.rainType === 'ty' ? 1.4 : 1);
      for (let i = 0; i < n; i++) {
        const x = w * 0.25 + Math.random() * w * 0.5;
        const y = h * 0.55 + Math.random() * Math.max(10, ground - 22 - h * 0.55);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (state.wind / 80), y + 10); ctx.stroke();
      }
    }
    U().label(ctx, '水汽 ' + state.moisture + '%｜地形 ' + state.terrain + '｜风速 ' + state.wind + '｜气温 ' + state.temp + '°C', 16, h - 14, '#9bb0d0');
  }

  function ensureHydros() {
    while (hydros.length < 28) {
      hydros.push({ x: Math.random(), y: Math.random(), v: 0.4 + Math.random(), size: 4 + Math.random() * 8, spin: Math.random() * 6, ring: 0 });
    }
  }

  function drawPhase(ctx, w, h) {
    U().drawPanelBg(ctx, w, h);
    ensureHydros();
    const ground = h * 0.88;
    // layers
    const warmTop = Math.max(58, ground - Math.min(140, h * 0.46));
    const coldTop = ground - (state.coldDepth / 2000) * (ground - 100);
    ctx.fillStyle = 'rgba(248,113,113,0.12)';
    ctx.fillRect(60, warmTop - Math.min(40, h * 0.16), w - 80, Math.min(70, h * 0.28));
    U().label(ctx, '高空暖层 ' + state.warm.toFixed(1) + '°C', 70, warmTop - Math.min(20, h * 0.08) + 4, '#fca5a5');
    ctx.fillStyle = 'rgba(56,189,248,0.12)';
    ctx.fillRect(60, coldTop, w - 80, ground - coldTop);
    U().label(ctx, '低空冷垫 厚 ' + state.coldDepth + ' m｜地面 ' + state.tg.toFixed(1) + '°C', 70, coldTop + 18, '#7dd3fc');
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, ground, w, h - ground);

    const ph = phase();
    U().label(ctx, '当前相态：' + ph, w - 118, 18, '#eab866');
    if (state.updraft > 5) U().arrow(ctx, 40, ground - 20, 40, 80, '#fbbf24');

    for (const p of hydros) {
      // motion
      const up = state.updraft / 35;
      p.y += (p.v * 0.01 - up * 0.018) * (ph === '雪花' ? 0.5 : 1);
      if (ph === '冰雹' && up > 0.6) { p.y -= 0.01; p.ring = (p.ring + 0.02) % 3; }
      if (p.y > 1) { p.y = 0; p.x = Math.random(); p.size = 4 + Math.random() * 8; }
      if (p.y < 0) { p.y = 1; p.ring++; }
      const x = 80 + p.x * (w - 120);
      const y = 60 + p.y * (ground - 80);
      if (ph === '雪花') {
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
        for (let k = 0; k < 3; k++) {
          const a = p.spin + k * Math.PI / 3;
          ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * p.size, y - Math.sin(a) * p.size); ctx.lineTo(x + Math.cos(a) * p.size, y + Math.sin(a) * p.size); ctx.stroke();
        }
      } else if (ph === '冰雹') {
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath(); ctx.arc(x, y, p.size * 0.7 + p.ring, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath(); ctx.arc(x, y, (p.size * 0.7 + p.ring) * 0.6, 0, Math.PI * 2); ctx.stroke();
      } else if (ph === '冻雨' || ph === '雨滴') {
        // hamburger bun flattening with size
        const flat = U().clamp(p.size / 14, 0.3, 1);
        ctx.fillStyle = ph === '冻雨' ? 'rgba(165,243,252,0.85)' : 'rgba(56,189,248,0.8)';
        ctx.beginPath(); ctx.ellipse(x, y, p.size * (0.6 + flat * 0.5), p.size * (0.7 - flat * 0.25), 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.arc(x, y, p.size * 0.45, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function draw() {
    if (!canvas) return;
    const { ctx, w, h } = U().fitCanvas(canvas);
    t += 0.02;
    if (state.mode === 'mech') drawMech(ctx, w, h); else drawPhase(ctx, w, h);
    if (global._prTel) U().telemetry(global._prTel, state.mode === 'mech' ? [
      { k: '机制', v: ({ conv: '对流雨', oro: '地形雨', front: '锋面雨', ty: '台风雨' })[state.rainType] },
      { k: '水汽条件', v: state.moisture + '%' },
      { k: '抬升强度', v: (state.terrain / 2 + state.wind / 3).toFixed(0) },
      { k: '焚风风险', v: state.rainType === 'oro' && state.terrain > 60 ? '高' : '低' }
    ] : [
      { k: '地面温度', v: state.tg.toFixed(1) + ' °C' },
      { k: '高空暖层', v: state.warm.toFixed(1) + ' °C' },
      { k: '冷垫厚度', v: state.coldDepth + ' m' },
      { k: '相态判别', v: phase() }
    ]);
  }
  function loop() { draw(); anim = requestAnimationFrame(loop); }

  global.WXLabs = global.WXLabs || {};
  global.WXLabs.precip = {
    id: 'precip', title: '降水的全部知识',
    mount(root) {
      root.innerHTML = '<div class="panel glass"><div class="panel-h"><h2>降水机制 · 垂直相态与微物理</h2><span class="hint">切换两大实验室，看雨雪雹冻雨实时变形</span></div>' +
        '<div class="mode-row" id="p-mode"></div><div class="preset-row" id="p-preset"></div>' +
        '<div class="lab-grid"><div><div class="canvas-wrap"><canvas id="p-cv"></canvas></div><div class="telemetry" id="p-tel"></div></div>' +
        '<div class="controls" id="p-ctrl"></div></div><div class="cards" id="p-cards"></div></div>';
      canvas = root.querySelector('#p-cv'); global._prTel = root.querySelector('#p-tel');
      const ctrl = root.querySelector('#p-ctrl');
      function rebuildSliders() {
        ctrl.innerHTML = '';
        if (state.mode === 'mech') {
          U().makeSlider(ctrl, { label: '水汽含量', min: 20, max: 100, value: state.moisture, unit: '%' }, v => state.moisture = v);
          U().makeSlider(ctrl, { label: '地形高度 / 抬升速度', min: 0, max: 100, value: state.terrain, unit: '%' }, v => state.terrain = v);
          U().makeSlider(ctrl, { label: '风速', min: 0, max: 100, value: state.wind, unit: '' }, v => state.wind = v);
          U().makeSlider(ctrl, { label: '气温', min: -5, max: 35, value: state.temp, unit: ' °C' }, v => state.temp = v);
        } else {
          U().makeSlider(ctrl, { label: '地面温度', min: -10, max: 15, step: 0.5, value: state.tg, fmt: v => v.toFixed(1) + ' °C' }, v => state.tg = v);
          U().makeSlider(ctrl, { label: '高空暖层温度', min: -5, max: 8, step: 0.5, value: state.warm, fmt: v => v.toFixed(1) + ' °C' }, v => state.warm = v);
          U().makeSlider(ctrl, { label: '低空冷垫厚度', min: 0, max: 2000, step: 50, value: state.coldDepth, unit: ' m' }, v => state.coldDepth = v);
          U().makeSlider(ctrl, { label: '上升气流强度', min: 0, max: 35, value: state.updraft, unit: ' m/s' }, v => state.updraft = v);
        }
      }
      U().makeButtons(root.querySelector('#p-mode'), [
        { label: '四大降水机制', mode: 'mech' }, { label: '垂直温层与雨雪雹冻雨相态', mode: 'phase' }
      ], it => { state.mode = it.mode; rebuildSliders(); rebuildPresets(); if (WXSound) WXSound.playModule(); });
      function rebuildPresets() {
        const host = root.querySelector('#p-preset');
        if (state.mode === 'mech') {
          U().makeButtons(host, [
            { label: '对流雨', rainType: 'conv' }, { label: '地形雨+焚风', rainType: 'oro' },
            { label: '锋面雨', rainType: 'front' }, { label: '台风雨', rainType: 'ty' }
          ], it => { state.rainType = it.rainType; });
        } else {
          U().makeButtons(host, [
            { label: '纯雪', s: { tg: -6, warm: -3, coldDepth: 0, updraft: 5 } },
            { label: '冻雨', s: { tg: 0.5, warm: 4, coldDepth: 1200, updraft: 8 } },
            { label: '冰雹循环', s: { tg: 8, warm: 2, coldDepth: 200, updraft: 32 } },
            { label: '大雨滴', s: { tg: 12, warm: 3, coldDepth: 0, updraft: 4 } }
          ], it => { Object.assign(state, it.s); rebuildSliders(); });
        }
      }
      rebuildSliders(); rebuildPresets();
      canvas.addEventListener('pointerdown', () => WXSound && WXSound.playCanvas(phase() === '冰雹' ? 'ice' : 'rain'));
      global.WXApp.renderCards(root.querySelector('#p-cards'), 'precip');
      cancelAnimationFrame(anim); loop();
    },
    unmount() { cancelAnimationFrame(anim); }
  };
})(window);

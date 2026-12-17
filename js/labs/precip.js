/* Lab 3: 降水 — mechanisms + vertical phase with live T(z) */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;
  let state = { mode: 'mech', rainType: 'conv', moisture: 70, terrain: 50, wind: 40, temp: 20,
    tg: 2, warm: 2, coldDepth: 800, updraft: 15 };
  let canvas, anim = 0, t = 0;
  const hydros = [];

  function phase() {
    if (state.updraft > 28 && state.tg < 8) return '冰雹';
    if (state.tg <= 0 && state.warm <= 0) return '雪花';
    if (state.tg > 0 && state.warm > 1 && state.coldDepth > 400 && state.tg <= 2) return '冻雨';
    if (state.tg <= 2 && state.warm <= 1) return '雨夹雪';
    if (state.tg < 1 && state.warm < 2) return '冰粒';
    return '雨滴';
  }

  function drawMech(ctx, w, h) {
    U().drawPanelBg(ctx, w, h);
    const ground = h * 0.82;
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, ground, w, h - ground);
    const moist = state.moisture / 100;
    const wind = state.wind / 100;

    if (state.rainType === 'oro') {
      const peakH = 8 + state.terrain * 2.15;
      const mx = w * 0.52;
      // windward green / leeward golden
      ctx.fillStyle = '#166534';
      ctx.beginPath(); ctx.moveTo(w * 0.18, ground); ctx.lineTo(mx, ground - peakH); ctx.lineTo(mx, ground); ctx.fill();
      ctx.fillStyle = '#a16207';
      ctx.beginPath(); ctx.moveTo(mx, ground); ctx.lineTo(mx, ground - peakH); ctx.lineTo(w * 0.88, ground); ctx.fill();
      // snowcap
      ctx.fillStyle = 'rgba(241,245,249,0.85)';
      ctx.beginPath(); ctx.moveTo(mx - 12, ground - peakH * 0.75); ctx.lineTo(mx, ground - peakH); ctx.lineTo(mx + 12, ground - peakH * 0.75); ctx.fill();
      U().label(ctx, '迎风坡抬升凝结', w * 0.22, ground - peakH * 0.55, '#86efac', 10);
      U().label(ctx, '背风坡焚风', mx + 18, ground - peakH * 0.4, '#fbbf24', 10);

      // parcel streamline with temp callouts
      const t0 = state.temp;
      const tLift = t0 - peakH * 0.08 - moist * 4;
      const tFoehn = tLift + peakH * 0.12 + (1 - moist) * 6;
      ctx.strokeStyle = 'rgba(56,189,248,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, ground - 30);
      ctx.quadraticCurveTo(w * 0.35, ground - 40 - moist * 20, mx - 8, ground - peakH + 10);
      ctx.quadraticCurveTo(mx + 40, ground - peakH * 0.3, w - 20, ground - 25);
      ctx.stroke();
      U().arrow(ctx, w * 0.28, ground - 50 - moist * 10, mx - 20, ground - peakH + 20, '#38bdf8', 1.4);
      U().arrow(ctx, mx + 15, ground - peakH + 25, w * 0.78, ground - 30, '#f87171', 1.4);
      U().label(ctx, t0.toFixed(0) + '°C → ' + tLift.toFixed(0) + '°C → ' + tFoehn.toFixed(0) + '°C 焚风', 16, 16, '#eab866', 10);

      // windward cloud & rain — moisture & terrain
      U().cloudBlob(ctx, w * 0.36, ground - peakH * 0.7, 40 + moist * 30, 14 + moist * 10, 'rgba(226,232,240,' + (0.4 + moist * 0.45) + ')');
      ctx.strokeStyle = 'rgba(125,211,252,0.75)';
      for (let i = 0; i < moist * 35 + state.terrain / 2.2; i++) {
        const x = w * 0.22 + Math.random() * w * 0.28;
        const y = 50 + Math.random() * (ground - 70);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - wind * 4, y + 7); ctx.stroke();
      }
      // leeward dry clear
      ctx.fillStyle = 'rgba(251,191,36,' + (0.05 + (1 - moist) * 0.12) + ')';
      ctx.fillRect(mx, tropish(ctx, ground, peakH), w - mx, ground - tropish(ctx, ground, peakH));
    } else {
      const labelMap = { conv: '对流雨：热力抬升', front: '锋面雨：锋面抬升', ty: '台风雨：眼墙/雨带' };
      U().label(ctx, labelMap[state.rainType] || '降水', 12, 16, '#eab866', 11);
      const ccy = Math.max(48, h * 0.34);
      const cry = Math.min(state.rainType === 'conv' ? 55 + moist * 25 : 28 + moist * 12, h * 0.22);
      U().cloudBlob(ctx, w * 0.5, ccy, Math.min(110, w * 0.28) + moist * 20, cry, 'rgba(203,213,225,' + (0.45 + moist * 0.4) + ')');
      if (state.rainType === 'conv') {
        ctx.fillStyle = 'rgba(226,232,240,' + (0.5 + moist * 0.35) + ')';
        ctx.beginPath();
        ctx.moveTo(w * 0.42, ccy - cry * 0.2);
        ctx.lineTo(w * 0.5, Math.max(28, ccy - cry * 1.8 - state.temp / 4));
        ctx.lineTo(w * 0.68, ccy - cry * 0.3);
        ctx.fill();
        U().arrow(ctx, w * 0.5, ground - 8, w * 0.5, ccy + cry, '#fbbf24', 1.5);
        if (Math.sin(t * 8) > 0.9) {
          ctx.strokeStyle = '#fde68a'; ctx.beginPath();
          ctx.moveTo(w * 0.5, ccy); ctx.lineTo(w * 0.48, ground - 10); ctx.stroke();
        }
      } else if (state.rainType === 'front') {
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(w * 0.25, ground); ctx.lineTo(w * 0.55, 40); ctx.stroke();
      } else if (state.rainType === 'ty') {
        ctx.strokeStyle = 'rgba(226,232,240,0.4)'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(w * 0.5, ccy, 50 + moist * 20, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(125,211,252,0.75)';
      const n = moist * (state.rainType === 'ty' ? 70 : 45) * (0.5 + state.temp / 40);
      for (let i = 0; i < n; i++) {
        const x = w * 0.22 + Math.random() * w * 0.55;
        const y = ccy + cry + Math.random() * (ground - ccy - cry - 10);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - wind * 5, y + 8); ctx.stroke();
      }
    }
    U().label(ctx, '水汽 ' + state.moisture + '%｜地形 ' + state.terrain + '｜风速 ' + state.wind + '｜气温 ' + state.temp + '°C', 10, h - 8, '#9bb0d0', 10);
  }
  function tropish(ctx, ground, peakH) { return ground - peakH * 0.5; }

  function ensureHydros() {
    while (hydros.length < 32) hydros.push({ x: Math.random(), y: Math.random(), v: 0.4 + Math.random(), size: 4 + Math.random() * 8, spin: Math.random() * 6, ring: 0 });
  }

  function tempProfile(zNorm) {
    // zNorm 0 ground → 1 top
    // ground tg, then cold cushion, then warm layer, then cold aloft
    const coldFrac = state.coldDepth / 2000;
    if (zNorm < coldFrac * 0.35) return state.tg + zNorm * 5;
    if (zNorm < coldFrac * 0.35 + 0.25) {
      // warm layer aloft
      const u = (zNorm - coldFrac * 0.35) / 0.25;
      return U().lerp(state.tg, state.warm, u);
    }
    return state.warm - (zNorm - coldFrac * 0.35 - 0.25) * 18;
  }

  function drawPhase(ctx, w, h) {
    U().drawPanelBg(ctx, w, h);
    ensureHydros();
    const ground = h * 0.88;
    const graphW = Math.min(70, w * 0.22);
    const plotL = 8, plotR = plotL + graphW;
    const plotTop = 22, plotBot = ground - 4;

    // colored freezing bands behind
    for (let y = plotTop; y < plotBot; y += 2) {
      const zn = 1 - (y - plotTop) / (plotBot - plotTop);
      const T = tempProfile(zn);
      ctx.fillStyle = T < 0 ? 'rgba(56,189,248,0.12)' : 'rgba(251,191,36,0.10)';
      ctx.fillRect(plotR + 4, y, w - plotR - 10, 2);
    }

    // T(z) graph
    ctx.fillStyle = 'rgba(8,16,32,0.55)';
    ctx.fillRect(plotL, plotTop, graphW, plotBot - plotTop);
    ctx.strokeStyle = 'rgba(148,163,184,0.4)'; ctx.strokeRect(plotL, plotTop, graphW, plotBot - plotTop);
    // 0°C line
    const tMin = -15, tMax = 15;
    const xOfT = (T) => plotL + ((T - tMin) / (tMax - tMin)) * graphW;
    const zeroX = xOfT(0);
    ctx.strokeStyle = 'rgba(248,113,113,0.8)'; ctx.setLineDash([3, 2]);
    ctx.beginPath(); ctx.moveTo(zeroX, plotTop); ctx.lineTo(zeroX, plotBot); ctx.stroke();
    ctx.setLineDash([]);
    U().label(ctx, '0°C', zeroX - 8, plotTop + 10, '#fca5a5', 9);

    // glowing temperature curve — bends with sliders
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.2; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 6;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const zn = i / 40;
      const T = tempProfile(zn);
      const x = xOfT(U().clamp(T, tMin, tMax));
      const y = plotBot - zn * (plotBot - plotTop);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke(); ctx.shadowBlur = 0;
    U().label(ctx, 'T(z)', plotL + 4, plotTop + 12, '#7dd3fc', 9);

    // warm / cold layer labels in main area
    const coldFrac = state.coldDepth / 2000;
    const warmTop = plotBot - (coldFrac * 0.35 + 0.25) * (plotBot - plotTop);
    const coldTop = plotBot - coldFrac * 0.35 * (plotBot - plotTop);
    ctx.fillStyle = 'rgba(248,113,113,0.12)';
    ctx.fillRect(plotR + 6, warmTop - 8, w - plotR - 14, Math.max(12, coldTop - warmTop + 16));
    U().label(ctx, '高空暖层 ' + state.warm.toFixed(1) + '°C', plotR + 10, warmTop + 4, '#fca5a5', 10);
    ctx.fillStyle = 'rgba(56,189,248,0.14)';
    ctx.fillRect(plotR + 6, coldTop, w - plotR - 14, plotBot - coldTop);
    U().label(ctx, '冷垫 ' + state.coldDepth + ' m｜地面 ' + state.tg.toFixed(1) + '°C', plotR + 10, coldTop + 14, '#7dd3fc', 10);

    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, ground, w, h - ground);
    // icy tree / powerline for freezing rain
    const ph = phase();
    if (ph === '冻雨') {
      ctx.strokeStyle = 'rgba(165,243,252,0.85)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(w * 0.75, ground); ctx.lineTo(w * 0.75, ground - 40); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * 0.75, ground - 30); ctx.lineTo(w * 0.82, ground - 38); ctx.stroke();
      ctx.fillStyle = 'rgba(186,230,253,0.7)';
      ctx.beginPath(); ctx.arc(w * 0.82, ground - 38, 4, 0, Math.PI * 2); ctx.fill();
      U().label(ctx, '导线积冰', w * 0.78, ground - 48, '#a5f3fc', 9);
    }

    U().label(ctx, '当前相态：' + ph, w - 100, 16, '#eab866', 11);
    if (state.updraft > 5) U().arrow(ctx, plotR + 18, ground - 8, plotR + 18, plotTop + 20, '#fbbf24', 1.5);

    for (const p of hydros) {
      const up = state.updraft / 35;
      p.y += (p.v * 0.01 - up * 0.018) * (ph === '雪花' ? 0.45 : 1);
      if (ph === '冰雹' && up > 0.55) { p.y -= 0.012; p.ring = (p.ring + 0.025) % 4; }
      if (p.y > 1) { p.y = 0; p.x = Math.random(); p.size = 4 + Math.random() * 8; }
      if (p.y < 0) { p.y = 1; p.ring++; }
      const x = plotR + 20 + p.x * (w - plotR - 40);
      const y = plotTop + 10 + p.y * (ground - plotTop - 20);
      if (ph === '雪花') {
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
        for (let k = 0; k < 3; k++) {
          const a = p.spin + k * Math.PI / 3;
          ctx.beginPath();
          ctx.moveTo(x - Math.cos(a) * p.size, y - Math.sin(a) * p.size);
          ctx.lineTo(x + Math.cos(a) * p.size, y + Math.sin(a) * p.size); ctx.stroke();
        }
      } else if (ph === '冰雹') {
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath(); ctx.arc(x, y, p.size * 0.55 + p.ring * 0.8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath(); ctx.arc(x, y, (p.size * 0.55 + p.ring * 0.8) * 0.55, 0, Math.PI * 2); ctx.stroke();
      } else if (ph === '冻雨' || ph === '雨滴') {
        const flat = U().clamp(p.size / 12, 0.25, 1);
        ctx.fillStyle = ph === '冻雨' ? 'rgba(165,243,252,0.9)' : 'rgba(56,189,248,0.85)';
        ctx.beginPath(); ctx.ellipse(x, y, p.size * (0.55 + flat * 0.55), p.size * (0.72 - flat * 0.28), 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.arc(x, y, p.size * 0.4, 0, Math.PI * 2); ctx.fill();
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

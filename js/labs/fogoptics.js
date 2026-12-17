/* Lab 7: 雾霾光学 — detailed visibility + rainbow/halo */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;
  let state = { mode: 'fog', sun: 25, humidity: 85, pm: 40, wind: 10, inv: 40 };
  let canvas, anim = 0, t = 0;

  function fogType() {
    if (state.pm > 120 && state.humidity < 80) return '霾为主';
    if (state.wind < 15 && state.humidity > 90 && state.sun < 20) return '辐射雾';
    if (state.wind > 25 && state.humidity > 85) return '平流雾倾向';
    if (state.humidity > 95 && state.wind < 8) return '团雾风险';
    return '轻雾 / 薄霭';
  }
  function visMeters() {
    const fog = Math.max(0, state.humidity - 60) / 40;
    const haze = state.pm / 250;
    const windClear = state.wind / 100;
    const invTrap = state.inv / 100;
    const score = U().clamp(1 - fog * 0.7 - haze * 0.8 + windClear * 0.35 - invTrap * 0.25, 0.02, 1);
    if (score > 0.85) return 10000;
    if (score > 0.6) return 1000;
    if (score > 0.35) return 200;
    return 50;
  }

  function drawFog(ctx, w, h) {
    const elev = state.sun;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    if (elev < 12) { g.addColorStop(0, '#1e1b4b'); g.addColorStop(0.5, '#7f1d1d'); g.addColorStop(1, '#1c1917'); }
    else { g.addColorStop(0, '#0c4a6e'); g.addColorStop(1, '#1e293b'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

    // sun disc moves with elevation
    const sy = h * 0.55 - elev * 3.2;
    ctx.fillStyle = elev < 12 ? '#fb923c' : '#fde68a';
    ctx.beginPath(); ctx.arc(w * 0.78, sy, 14 + elev / 10, 0, Math.PI * 2); ctx.fill();

    // city skyline
    const vis = visMeters();
    const alpha = U().clamp(vis / 8000, 0.15, 1);
    ctx.fillStyle = 'rgba(51,65,85,' + alpha + ')';
    const buildings = [[0.12, 0.45], [0.2, 0.55], [0.28, 0.38], [0.38, 0.6], [0.48, 0.42], [0.58, 0.52], [0.7, 0.35]];
    for (const [bx, bh] of buildings) {
      ctx.fillRect(w * bx, h * (1 - bh * 0.55), w * 0.06, h * bh * 0.55);
    }
    // streetlamps with halos stronger in fog
    for (let i = 0; i < 4; i++) {
      const lx = w * (0.18 + i * 0.18);
      ctx.fillStyle = 'rgba(148,163,184,' + alpha + ')';
      ctx.fillRect(lx, h * 0.72, 2, h * 0.12);
      const halo = 6 + state.humidity / 12;
      ctx.fillStyle = 'rgba(254,243,199,' + (0.15 + state.humidity / 250) + ')';
      ctx.beginPath(); ctx.arc(lx + 1, h * 0.72, halo, 0, Math.PI * 2); ctx.fill();
    }

    // fog / haze layers
    const isHaze = state.pm > 100 && state.humidity < 82;
    const fogA = U().clamp(state.humidity / 100 * 0.5 + state.inv / 250 + (isHaze ? state.pm / 400 : 0), 0, 0.82);
    // wind drifts layers
    const drift = (t * state.wind * 0.4) % w;
    for (let layer = 0; layer < 3; layer++) {
      ctx.fillStyle = isHaze
        ? 'rgba(120,90,60,' + (fogA * (0.35 + layer * 0.15)) + ')'
        : 'rgba(226,232,240,' + (fogA * (0.3 + layer * 0.18)) + ')';
      const y0 = h * (0.4 + layer * 0.12);
      ctx.beginPath();
      ctx.moveTo(-20, y0);
      for (let x = 0; x <= w + 40; x += 20) {
        ctx.lineTo(x, y0 + Math.sin((x + drift) * 0.02 + layer) * 8);
      }
      ctx.lineTo(w + 20, h); ctx.lineTo(-20, h); ctx.fill();
    }
    // strong wind clears radiation fog
    if (state.wind > 40 && state.humidity > 80) {
      ctx.fillStyle = 'rgba(14,165,233,0.08)';
      ctx.fillRect(0, 0, w, h * 0.5);
      U().label(ctx, '风速升高·辐射雾消散中', 10, 40, '#7dd3fc', 10);
    }
    // frost / dew on grass
    if (state.humidity > 82 && state.sun < 18) {
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = state.sun < 6 ? 'rgba(186,230,253,0.8)' : 'rgba(125,211,252,0.55)';
        ctx.fillRect(20 + i * 14, h - 12, 3, 3);
      }
      U().label(ctx, state.sun < 6 ? '霜晶' : '露珠', 10, h - 16, '#a5f3fc', 9);
    }

    // visibility markers
    const vm = visMeters();
    U().label(ctx, fogType() + '｜能见度 ≈ ' + (vm >= 1000 ? (vm / 1000) + ' km' : vm + ' m'), 10, 16, '#eab866', 11);
    U().label(ctx, 'PM2.5 ' + state.pm + '｜湿度 ' + state.humidity + '%｜逆温 ' + state.inv + '%', 10, 30, '#9bb0d0', 10);
    // distance posts
    ['50m', '200m', '1km', '10km'].forEach((lab, i) => {
      const x = w * (0.2 + i * 0.18);
      ctx.strokeStyle = 'rgba(234,184,102,0.4)';
      ctx.beginPath(); ctx.moveTo(x, h * 0.68); ctx.lineTo(x, h * 0.72); ctx.stroke();
      U().label(ctx, lab, x - 10, h * 0.67, vm > [50, 200, 1000, 10000][i] * 0.8 ? '#eab866' : '#475569', 9);
    });
  }

  function drawOptics(ctx, w, h) {
    const elev = state.sun;
    const sg = ctx.createLinearGradient(0, 0, 0, h);
    // Rayleigh: low sun = crimson, high = blue
    if (elev < 12) { sg.addColorStop(0, '#1e1b4b'); sg.addColorStop(0.45, '#9f1239'); sg.addColorStop(1, '#fb923c'); }
    else if (elev < 30) { sg.addColorStop(0, '#0369a1'); sg.addColorStop(1, '#fdba74'); }
    else { sg.addColorStop(0, '#0284c7'); sg.addColorStop(1, '#e0f2fe'); }
    ctx.fillStyle = sg; ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const sunY = h * 0.12 + (60 - elev) * 0.6;
    ctx.fillStyle = elev < 12 ? '#fdba74' : '#fde68a';
    ctx.beginPath(); ctx.arc(cx, sunY, 16, 0, Math.PI * 2); ctx.fill();

    // rainbow when humidity high & sun mid — arc height from sun elev
    if (elev > 5 && elev < 48 && state.humidity > 45 && state.pm < 160) {
      const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];
      const cy = h * 0.95 - elev * 2.5;
      const bright = U().clamp(state.humidity / 100, 0.35, 1);
      colors.forEach((c, i) => {
        ctx.strokeStyle = c; ctx.globalAlpha = bright * 0.85; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(cx, cy, 100 - i * 4.5 - elev * 0.3, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      });
      // secondary reverse
      ctx.globalAlpha = bright * 0.4;
      colors.slice().reverse().forEach((c, i) => {
        ctx.strokeStyle = c; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(cx, cy, 128 - i * 3.5 - elev * 0.25, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      });
      ctx.globalAlpha = 1;
      // Alexander dark band
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.beginPath();
      ctx.arc(cx, cy, 115 - elev * 0.28, Math.PI * 1.15, Math.PI * 1.85);
      ctx.arc(cx, cy, 105 - elev * 0.28, Math.PI * 1.85, Math.PI * 1.15, true);
      ctx.fill();
      U().label(ctx, '主虹≈42°', cx + 70, cy - 90, '#fff', 10);
      U().label(ctx, '副霓≈51°', cx + 85, cy - 120, '#e2e8f0', 10);
    }

    // 22° halo + sundogs when ice crystals (lower humidity proxy / higher inv or mid humidity)
    if (state.humidity > 35 && state.humidity < 95) {
      ctx.strokeStyle = 'rgba(253,224,71,0.75)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx, sunY, 55, 0, Math.PI * 2); ctx.stroke();
      U().label(ctx, '22°日晕', cx + 60, sunY, '#fde68a', 10);
      ctx.fillStyle = 'rgba(253,224,71,0.85)';
      ctx.beginPath(); ctx.arc(cx - 55, sunY, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 55, sunY, 5, 0, Math.PI * 2); ctx.fill();
      U().label(ctx, '幻日', cx + 62, sunY + 14, '#fde68a', 9);
    }

    // mirage stronger with high sun + weak inv (strong inv suppresses near-ground refraction contrast)
    const mirage = elev > 25 && state.inv < 55;
    if (mirage) {
      const amp = U().clamp((55 - state.inv) / 55, 0.15, 1) * (0.4 + elev / 80);
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.25 + amp * 0.5) + ')';
      ctx.lineWidth = 1 + amp * 2;
      ctx.beginPath(); ctx.ellipse(cx, h * 0.82, 40 + amp * 50, 5 + amp * 8, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, h * 0.82 + 6, 30 + amp * 35, 3 + amp * 4, 0, 0, Math.PI * 2); ctx.stroke();
      U().label(ctx, '海市蜃楼（逆温弱时更明显）', cx - 55, h * 0.82 + 20, '#cbd5e1', 10);
    }
    // wind drifts ice-crystal / spray streaks that feed halo / rainbow
    const wind = state.wind;
    for (let i = 0; i < Math.floor(wind / 8); i++) {
      const y = 30 + (i * 17 + t * wind * 0.5) % (h * 0.5);
      ctx.strokeStyle = 'rgba(226,232,240,' + (0.15 + wind / 250) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(30 + wind * 0.8, y - 2); ctx.stroke();
    }
    if (wind > 20) U().label(ctx, '高空风速 ' + wind.toFixed(0) + ' · 冰晶/水滴平流', 10, h - 10, '#bae6fd', 10);
    if (state.inv > 60) {
      ctx.fillStyle = 'rgba(251,191,36,' + (state.inv / 400) + ')';
      ctx.fillRect(0, h * 0.7, w, h * 0.08);
      U().label(ctx, '强逆温层', 10, h * 0.7 - 4, '#fbbf24', 10);
    }
    U().label(ctx, elev < 12 ? '瑞利散射：长路径红霞' : '瑞利散射：蓝天', 10, 16, '#eab866', 11);
  }

  function draw() {
    if (!canvas) return;
    const { ctx, w, h } = U().fitCanvas(canvas);
    t += 0.02;
    // sync wind from inv slider combined control (as before): last slider sets inv and inverse wind-ish
    if (state.mode === 'fog') drawFog(ctx, w, h); else drawOptics(ctx, w, h);
    if (global._fogTel) U().telemetry(global._fogTel, state.mode === 'fog' ? [
      { k: '现象判别', v: fogType() },
      { k: '湿度', v: state.humidity + '%' },
      { k: 'PM2.5', v: String(state.pm) },
      { k: '能见度', v: (() => { const v = visMeters(); return v >= 1000 ? (v / 1000) + ' km' : v + ' m'; })() }
    ] : [
      { k: '太阳高度角', v: state.sun + '°' },
      { k: '主虹', v: '≈42°' },
      { k: '副霓', v: '≈51°' },
      { k: '日晕', v: '≈22°' }
    ]);
  }
  function loop() { draw(); anim = requestAnimationFrame(loop); }

  global.WXLabs = global.WXLabs || {};
  global.WXLabs.fogoptics = {
    id: 'fogoptics', title: '雾霾霜露与光学',
    mount(root) {
      root.innerHTML = '<div class="panel glass"><div class="panel-h"><h2>雾、霾、霜、露与大气光学奇观</h2><span class="hint">切换能见度 / 光学模式，调参看彩虹日晕</span></div>' +
        '<div class="mode-row" id="o-mode"></div><div class="preset-row" id="o-preset"></div>' +
        '<div class="lab-grid"><div><div class="canvas-wrap"><canvas id="o-cv"></canvas></div><div class="telemetry" id="o-tel"></div></div>' +
        '<div class="controls" id="o-ctrl"></div></div><div class="cards" id="o-cards"></div></div>';
      canvas = root.querySelector('#o-cv'); global._fogTel = root.querySelector('#o-tel');
      const ctrl = root.querySelector('#o-ctrl');
      U().makeButtons(root.querySelector('#o-mode'), [
        { label: '近地面凝结与能见度', mode: 'fog' }, { label: '大气光学奇观', mode: 'optics' }
      ], it => { state.mode = it.mode; if (WXSound) WXSound.playClick(); });
      U().makeButtons(root.querySelector('#o-preset'), [
        { label: '辐射雾清晨', s: { mode: 'fog', sun: 8, humidity: 96, pm: 30, wind: 5, inv: 70 } },
        { label: '重霾', s: { mode: 'fog', sun: 30, humidity: 55, pm: 180, wind: 8, inv: 80 } },
        { label: '雨后彩虹', s: { mode: 'optics', sun: 28, humidity: 80, pm: 20, wind: 15, inv: 20 } },
        { label: '卷层云日晕', s: { mode: 'optics', sun: 40, humidity: 60, pm: 15, wind: 20, inv: 10 } }
      ], it => { Object.assign(state, it.s); sync(); });
      const S = [
        U().makeSlider(ctrl, { label: '太阳高度角', min: 0, max: 60, value: 25, unit: ' °' }, v => state.sun = v),
        U().makeSlider(ctrl, { label: '空气湿度 / 辐射降温', min: 20, max: 100, value: 85, unit: '%' }, v => state.humidity = v),
        U().makeSlider(ctrl, { label: '粒子 / PM2.5 浓度', min: 0, max: 250, value: 40, unit: '' }, v => state.pm = v),
        U().makeSlider(ctrl, { label: '风速 / 逆温强度', min: 0, max: 100, value: 40, unit: '' }, v => { state.inv = v; state.wind = Math.max(0, 100 - v); })
      ];
      function sync() { S[0].set(state.sun); S[1].set(state.humidity); S[2].set(state.pm); S[3].set(state.inv); }
      canvas.addEventListener('pointerdown', () => WXSound && WXSound.playCanvas('ice'));
      global.WXApp.renderCards(root.querySelector('#o-cards'), 'fogoptics');
      cancelAnimationFrame(anim); loop();
    },
    unmount() { cancelAnimationFrame(anim); }
  };
})(window);

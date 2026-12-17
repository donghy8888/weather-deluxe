/* Lab 2: 台风 — rich radar spiral + cross-section */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;
  let state = { view: 'sat', sst: 29, shear: 5, lat: 18, pmin: 940, friction: 0 };
  let canvas, anim = 0, ang = 0;
  const particles = [];

  function category() {
    if (state.pmin > 1000) return '热带低压 TD';
    if (state.pmin > 990) return '热带风暴 TS';
    if (state.pmin > 975) return '强热带风暴 STS';
    if (state.pmin > 960) return '台风 TY';
    if (state.pmin > 940) return '强台风 STY';
    return '超强台风 SuperTY';
  }
  function intensity() {
    const sstF = U().clamp((state.sst - 24) / 8, 0, 1);
    const shearF = 1 - U().clamp(state.shear / 25, 0, 1);
    const corF = U().clamp((state.lat - 5) / 20, 0.2, 1);
    const frF = 1 - state.friction / 130;
    const pF = U().clamp((1008 - state.pmin) / 128, 0, 1);
    return U().clamp(0.12 + 0.88 * sstF * shearF * corF * frF * (0.35 + 0.65 * pF), 0, 1);
  }
  function ensureP(n) {
    while (particles.length < n) particles.push({ a: Math.random() * Math.PI * 2, r: 20 + Math.random() * 160, s: 0.5 + Math.random() });
    while (particles.length > n) particles.pop();
  }

  function oceanColor() {
    // SST: deep blue → turquoise → warm amber-teal
    const t = (state.sst - 24) / 8;
    const r = Math.round(5 + t * 40);
    const g = Math.round(40 + t * 90);
    const b = Math.round(80 - t * 20);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function drawSat(ctx, w, h, I) {
    const cx = w * 0.42, cy = h * 0.48;
    // ocean
    const og = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.7);
    og.addColorStop(0, oceanColor());
    og.addColorStop(1, '#041018');
    ctx.fillStyle = og; ctx.fillRect(0, 0, w, h);

    // land encroaches with friction
    const landX = w - state.friction / 100 * w * 0.55;
    if (state.friction > 5) {
      ctx.fillStyle = '#3f6212';
      ctx.beginPath();
      ctx.moveTo(landX, 0);
      ctx.lineTo(w, 0); ctx.lineTo(w, h); ctx.lineTo(landX - 10, h);
      ctx.quadraticCurveTo(landX - 30, h * 0.6, landX, h * 0.3);
      ctx.closePath(); ctx.fill();
      // mountains
      ctx.fillStyle = '#365314';
      const mBase = landX + 20;
      ctx.beginPath();
      ctx.moveTo(mBase, h * 0.7);
      ctx.lineTo(mBase + 25, h * 0.35 - state.friction * 0.3);
      ctx.lineTo(mBase + 50, h * 0.65);
      ctx.lineTo(mBase + 80, h * 0.28 - state.friction * 0.2);
      ctx.lineTo(w, h * 0.55); ctx.lineTo(w, h); ctx.lineTo(mBase, h);
      ctx.closePath(); ctx.fill();
      U().label(ctx, '登陆陆地/山脉', landX + 8, 16, '#bbf7d0', 10);
      // orographic rain on coast
      ctx.strokeStyle = 'rgba(125,211,252,0.55)';
      for (let i = 0; i < state.friction / 4; i++) {
        const x = landX - 10 + Math.random() * 40;
        const y = 40 + Math.random() * (h - 60);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 1, y + 6); ctx.stroke();
      }
    }

    // rotation speed from Coriolis/lat
    const spin = 0.01 + (state.lat / 35) * 0.035 * I;
    ang += spin;
    const shearShift = state.shear * 2.2;
    // spiral tightness from lat
    const tight = U().lerp(1.35, 0.72, U().clamp((state.lat - 5) / 30, 0, 1));
    const eyeR = U().lerp(32, 8, U().clamp((1008 - state.pmin) / 120, 0, 1)) * (1 + state.shear / 55) * (1 + (1 - I) * 0.4);

    // multi-band spiral arms with radar colors
    const bands = 4 + Math.floor(I * 4) + Math.floor((state.sst - 24) / 3);
    for (let b = 0; b < bands; b++) {
      const intens = I * (1 - b / (bands + 1));
      let col;
      if (intens > 0.75) col = 'rgba(192,38,211,' + (0.25 + intens * 0.45) + ')';
      else if (intens > 0.5) col = 'rgba(239,68,68,' + (0.2 + intens * 0.4) + ')';
      else if (intens > 0.3) col = 'rgba(250,204,21,' + (0.18 + intens * 0.35) + ')';
      else col = 'rgba(165,243,252,' + (0.15 + intens * 0.35) + ')';
      ctx.strokeStyle = col;
      ctx.lineWidth = 7 + b * 2 + I * 6;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 2.4; a += 0.06) {
        const r = eyeR + 18 + b * (22 * tight) + a * (14 + I * 12) * tight;
        // shear breaks upper canopy: shift outer bands
        const sh = shearShift * (b / bands) * (a / 6);
        const x = cx + sh + Math.cos(a + ang + b * 0.55) * r;
        const y = cy + Math.sin(a + ang + b * 0.55) * r * 0.86;
        if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // wind streamline particles
    ensureP(40 + Math.floor(I * 50));
    for (const p of particles) {
      p.a += spin * p.s * (0.8 + state.lat / 40);
      const rr = p.r * tight;
      const sh = shearShift * (rr / 200);
      const x = cx + sh + Math.cos(p.a + ang) * rr;
      const y = cy + Math.sin(p.a + ang) * rr * 0.86;
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(x, y, 1.5, 1.5);
    }

    // double eyewall
    if (I > 0.78 && state.pmin < 945) {
      ctx.strokeStyle = 'rgba(253,224,71,0.55)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(cx, cy, eyeR + 42, (eyeR + 42) * 0.9, 0, 0, Math.PI * 2); ctx.stroke();
      U().label(ctx, '双眼墙·置换中', cx - 40, cy - eyeR - 52, '#eab866', 10);
    }

    // eyewall
    const ewCol = state.pmin < 920 ? 'rgba(216,180,254,0.9)' : state.pmin < 950 ? 'rgba(252,165,165,0.85)' : 'rgba(254,240,138,0.8)';
    ctx.strokeStyle = ewCol; ctx.lineWidth = 10 + I * 12;
    ctx.beginPath(); ctx.ellipse(cx + shearShift * 0.12, cy, eyeR + 14, (eyeR + 14) * 0.9, 0, 0, Math.PI * 2); ctx.stroke();

    // clear eye
    ctx.fillStyle = '#0369a1';
    ctx.beginPath(); ctx.ellipse(cx + shearShift * 0.08, cy, eyeR, eyeR * 0.9, 0, 0, Math.PI * 2); ctx.fill();
    if (state.shear > 14) U().label(ctx, '强切变·眼区撕裂不对称', 8, 14, '#f87171', 10);
    else U().label(ctx, '台风眼', cx - 16, cy + 3, '#e0f2fe', 10);

    // wind radius rings
    const rings = [{ r: eyeR + 55, lab: '12级' }, { r: eyeR + 90, lab: '10级' }, { r: eyeR + 130, lab: '7级' }];
    ctx.setLineDash([3, 3]);
    for (const ring of rings) {
      const rr = ring.r * (0.7 + I * 0.5) * (1 - state.friction / 250);
      ctx.strokeStyle = 'rgba(226,232,240,0.28)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(cx, cy, rr, rr * 0.86, 0, 0, Math.PI * 2); ctx.stroke();
      U().label(ctx, ring.lab, cx + rr * 0.7, cy - rr * 0.5, '#94a3b8', 9);
    }
    ctx.setLineDash([]);

    // shear arrows across top
    if (state.shear > 3) {
      for (let i = 0; i < 3; i++) {
        U().arrow(ctx, w * 0.1 + i * 30, 28, w * 0.1 + i * 30 + 20 + state.shear, 28 - state.shear * 0.3, '#fbbf24', 1.3);
      }
      U().label(ctx, '上层风切变 ' + state.shear + ' m/s', w * 0.1, 18, '#fbbf24', 10);
    }

    U().label(ctx, category() + '｜' + state.pmin + ' hPa｜SST ' + state.sst.toFixed(1) + '°C', 8, h - 8, '#eab866', 10);
  }

  function drawCross(ctx, w, h, I) {
    U().drawPanelBg(ctx, w, h);
    const sea = h * 0.82;
    // ocean with SST color + surge
    ctx.fillStyle = oceanColor();
    ctx.fillRect(0, sea, w, h - sea);
    const surge = I * (35 + (1008 - state.pmin) / 8) * (1 - state.friction / 140);
    ctx.fillStyle = 'rgba(56,189,248,0.45)';
    ctx.beginPath();
    ctx.moveTo(w * 0.55, sea);
    ctx.quadraticCurveTo(w * 0.72, sea - surge, w, sea + 6);
    ctx.lineTo(w, h); ctx.lineTo(w * 0.55, h); ctx.closePath(); ctx.fill();
    // spray
    for (let i = 0; i < surge / 3; i++) {
      ctx.fillStyle = 'rgba(186,230,253,0.5)';
      ctx.fillRect(w * 0.65 + Math.random() * 80, sea - surge + Math.random() * 20, 2, 2);
    }
    U().label(ctx, '风暴潮 +' + surge.toFixed(0) + ' cm', w * 0.7, sea - surge - 6, '#7dd3fc', 10);

    const cx = w * 0.45;
    const eyeR = U().lerp(28, 8, U().clamp((1008 - state.pmin) / 120, 0, 1));
    const shearTilt = state.shear * 1.8;

    // warm core glow — stronger with low pmin / high SST
    const wg = ctx.createRadialGradient(cx, sea - 90, 8, cx, sea - 80, 120 + I * 40);
    wg.addColorStop(0, 'rgba(248,113,113,' + (0.2 + I * 0.35) + ')');
    wg.addColorStop(1, 'transparent');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, w, sea);
    U().label(ctx, '暖心', cx - 12, sea - 120, '#fca5a5', 10);

    // eye subsidence
    U().arrow(ctx, cx, 40, cx, sea - 35, '#fbbf24', 1.5);
    U().label(ctx, '下沉晴空', cx + 6, 70, '#fbbf24', 10);

    // eyewall towers — tilt with shear
    for (const side of [-1, 1]) {
      const x = cx + side * (eyeR + 28) + (side > 0 ? shearTilt * 0.3 : -shearTilt * 0.15);
      const topX = x + side * shearTilt * 0.5;
      ctx.fillStyle = 'rgba(226,232,240,' + (0.55 + I * 0.35) + ')';
      ctx.beginPath();
      ctx.moveTo(x - 18, sea);
      ctx.lineTo(topX - 22, 50);
      ctx.lineTo(topX + 28, 42);
      ctx.lineTo(x + 20, sea);
      ctx.fill();
      U().arrow(ctx, x, sea - 15, topX, 60, '#38bdf8', 1.3);
    }
    U().label(ctx, '眼墙上升', cx + eyeR + 40, 90, '#7dd3fc', 10);

    // outflow cirrus
    ctx.strokeStyle = 'rgba(186,230,253,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - 40 + i * 20, 36);
      ctx.quadraticCurveTo(cx + 60 + shearTilt, 20, w - 10, 30 + i * 8);
      ctx.stroke();
    }
    U().label(ctx, '高空流出卷云', w - 90, 22, '#bae6fd', 10);

    if (state.friction > 40) U().label(ctx, '登陆摩擦衰减中', 8, 16, '#f87171', 10);
    U().label(ctx, '台风眼墙垂直剖面', 8, h - 8, '#9bb0d0', 10);
  }

  function draw() {
    if (!canvas) return;
    const { ctx, w, h } = U().fitCanvas(canvas);
    const I = intensity();
    if (state.view === 'sat') drawSat(ctx, w, h, I); else drawCross(ctx, w, h, I);
    if (global._tyTel) U().telemetry(global._tyTel, [
      { k: '强度指数', v: (I * 100).toFixed(0) + ' %' },
      { k: '等级判别', v: category() },
      { k: '眼半径示意', v: (U().lerp(32, 8, U().clamp((1008 - state.pmin) / 120, 0, 1))).toFixed(0) },
      { k: '切变/登陆', v: (state.shear > 15 ? '眼区不对称' : '结构对称') + (state.friction > 40 ? '·登陆衰减' : '') }
    ]);
  }
  function loop() { draw(); anim = requestAnimationFrame(loop); }

  global.WXLabs = global.WXLabs || {};
  global.WXLabs.typhoon = {
    id: 'typhoon', title: '台风与热带气旋',
    mount(root) {
      root.innerHTML = '<div class="panel glass"><div class="panel-h"><h2>台风与热带气旋全实验室</h2><span class="hint">切换俯视/剖面，调 SST 与切变看眼墙演化</span></div>' +
        '<button type="button" class="btn-history" id="ty-hist-btn" style="margin-top:8px">📜 打开历史回顾：2026白海豚/巴威 · 2021郑州7·20</button>' +
        '<div class="mode-row" id="t-mode"></div><div class="preset-row" id="t-preset"></div>' +
        '<div class="lab-grid"><div><div class="canvas-wrap"><canvas id="t-cv"></canvas></div><div class="telemetry" id="t-tel"></div></div>' +
        '<div class="controls" id="t-ctrl"></div></div><div class="cards" id="t-cards"></div></div>';
      canvas = root.querySelector('#t-cv'); global._tyTel = root.querySelector('#t-tel');
      const ctrl = root.querySelector('#t-ctrl');
      U().makeButtons(root.querySelector('#t-mode'), [
        { label: '卫星螺旋云系俯视图', view: 'sat' }, { label: '台风眼墙垂直剖面图', view: 'cross' }
      ], it => { state.view = it.view; if (WXSound) WXSound.playClick(); });
      U().makeButtons(root.querySelector('#t-preset'), [
        { label: '超级台风暖海弱切变', s: { sst: 31, shear: 3, lat: 16, pmin: 900, friction: 0 } },
        { label: '强切变撕裂', s: { sst: 28, shear: 22, lat: 20, pmin: 970, friction: 0 } },
        { label: '眼墙置换', s: { sst: 30, shear: 6, lat: 18, pmin: 920, friction: 0 } },
        { label: '登陆衰减', s: { sst: 27, shear: 8, lat: 23, pmin: 955, friction: 80 } }
      ], it => { Object.assign(state, it.s); sync(); });
      const S = [
        U().makeSlider(ctrl, { label: '海表温度 SST', min: 24, max: 32, step: 0.1, value: 29, fmt: v => v.toFixed(1) + ' °C' }, v => state.sst = v),
        U().makeSlider(ctrl, { label: '垂直风切变', min: 0, max: 25, value: 5, unit: ' m/s' }, v => state.shear = v),
        U().makeSlider(ctrl, { label: '所在纬度 / 科氏力', min: 5, max: 35, value: 18, unit: ' °N' }, v => state.lat = v),
        U().makeSlider(ctrl, { label: '中心最低气压', min: 880, max: 1008, value: 940, unit: ' hPa' }, v => state.pmin = v),
        U().makeSlider(ctrl, { label: '登陆地形摩擦', min: 0, max: 100, value: 0, unit: '%' }, v => state.friction = v)
      ];
      function sync() { S[0].set(state.sst); S[1].set(state.shear); S[2].set(state.lat); S[3].set(state.pmin); S[4].set(state.friction); }
      canvas.addEventListener('pointerdown', () => WXSound && WXSound.playCanvas('wind'));
      global.WXApp.renderCards(root.querySelector('#t-cards'), 'typhoon');
      const hb = root.querySelector('#ty-hist-btn');
      if (hb) hb.addEventListener('click', () => { if (global.WXApp && WXApp.openHistory) WXApp.openHistory(); });
      cancelAnimationFrame(anim); loop();
    },
    unmount() { cancelAnimationFrame(anim); }
  };
})(window);

/* Lab 2: 台风实验室 */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;
  let state = { view: 'sat', sst: 29, shear: 5, lat: 18, pmin: 940, friction: 0 };
  let canvas, anim = 0, ang = 0;

  function category() {
    // rough from pmin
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
    return U().clamp(0.15 + 0.85 * sstF * shearF * corF * frF * (0.4 + 0.6 * pF), 0, 1);
  }

  function draw() {
    if (!canvas) return;
    const { ctx, w, h } = U().fitCanvas(canvas);
    U().drawPanelBg(ctx, w, h);
    ang += 0.012 + intensity() * 0.03;
    const cx = w * 0.5, cy = h * 0.48;
    const I = intensity();
    const eyeR = U().lerp(28, 10, I) * (1 + state.shear / 60);
    const shearShift = state.shear * 1.8;

    if (state.view === 'sat') {
      // ocean
      const og = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.55);
      og.addColorStop(0, '#0c4a6e'); og.addColorStop(1, '#052033');
      ctx.fillStyle = og; ctx.fillRect(0, 0, w, h);

      // spiral bands
      for (let b = 0; b < 5; b++) {
        ctx.strokeStyle = 'rgba(226,232,240,' + (0.15 + I * 0.25) + ')';
        ctx.lineWidth = 10 + b * 3;
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 2.2; a += 0.08) {
          const r = eyeR + 25 + b * 28 + a * (18 + I * 10);
          const x = cx + shearShift * 0.3 + Math.cos(a + ang + b * 0.7) * r;
          const y = cy + Math.sin(a + ang + b * 0.7) * r * 0.88;
          if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // outflow cirrus
      ctx.strokeStyle = 'rgba(186,230,253,0.25)'; ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const a0 = ang * 0.3 + i * Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a0) * (eyeR + 90), cy + Math.sin(a0) * (eyeR + 80));
        ctx.quadraticCurveTo(cx + Math.cos(a0) * 200, cy + Math.sin(a0) * 160, cx + Math.cos(a0 + 0.5) * 260, cy + Math.sin(a0 + 0.5) * 200);
        ctx.stroke();
      }
      // eyewall
      ctx.strokeStyle = 'rgba(248,250,252,0.85)'; ctx.lineWidth = 14 + I * 10;
      ctx.beginPath(); ctx.ellipse(cx + shearShift * 0.15, cy, eyeR + 18, (eyeR + 18) * 0.9, 0, 0, Math.PI * 2); ctx.stroke();
      // double eyewall
      if (I > 0.78 && state.pmin < 945) {
        ctx.strokeStyle = 'rgba(203,213,225,0.55)'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.ellipse(cx, cy, eyeR + 48, (eyeR + 48) * 0.9, 0, 0, Math.PI * 2); ctx.stroke();
        U().label(ctx, '双眼墙 · 眼墙置换中', cx - 60, cy - eyeR - 60, '#eab866');
      }
      // eye
      ctx.fillStyle = '#0369a1';
      ctx.beginPath(); ctx.ellipse(cx + shearShift * 0.1, cy, eyeR, eyeR * 0.9, 0, 0, Math.PI * 2); ctx.fill();
      if (state.shear > 15) {
        U().label(ctx, '强切变 · 眼区撕裂不对称', cx - 70, 28, '#f87171');
      } else {
        U().label(ctx, '台风眼', cx - 20, cy + 4, '#e0f2fe');
      }
      U().label(ctx, category() + '｜中心 ' + state.pmin + ' hPa', 16, 24, '#eab866');
      U().label(ctx, '卫星螺旋云系俯视图', 16, h - 16, '#9bb0d0');
    } else {
      // cross section
      ctx.fillStyle = '#0a1628'; ctx.fillRect(0, 0, w, h);
      const sea = h * 0.82;
      ctx.fillStyle = '#0c4a6e'; ctx.fillRect(0, sea, w, h - sea);
      U().label(ctx, '海洋', 20, h - 12, '#7dd3fc');
      // warm core
      const wg = ctx.createRadialGradient(cx, sea - 120, 10, cx, sea - 100, 160);
      wg.addColorStop(0, 'rgba(248,113,113,0.35)'); wg.addColorStop(1, 'transparent');
      ctx.fillStyle = wg; ctx.fillRect(0, 0, w, sea);
      U().label(ctx, '暖心', cx - 14, sea - 130, '#fca5a5');
      // eye subsidence
      U().arrow(ctx, cx, 80, cx, sea - 40, '#fbbf24');
      U().label(ctx, '下沉', cx + 8, 120, '#fbbf24');
      // eyewall updrafts
      for (const side of [-1, 1]) {
        const x = cx + side * (eyeR + 35);
        U().arrow(ctx, x, sea - 20, x + side * 10, 70, '#38bdf8');
        // tower clouds
        ctx.fillStyle = 'rgba(226,232,240,0.8)';
        ctx.beginPath(); ctx.moveTo(x - 20, sea); ctx.lineTo(x - 25, 90); ctx.lineTo(x + 30, 70); ctx.lineTo(x + 22, sea); ctx.fill();
      }
      U().label(ctx, '眼墙上升气流', cx + eyeR + 50, 100, '#7dd3fc');
      // storm surge
      const surge = I * 40 * (1 - state.friction / 150);
      ctx.fillStyle = 'rgba(56,189,248,0.45)';
      ctx.beginPath(); ctx.moveTo(cx + 40, sea); ctx.quadraticCurveTo(cx + 120, sea - surge, w, sea + 10); ctx.lineTo(w, sea); ctx.fill();
      U().label(ctx, '风暴潮 +' + surge.toFixed(0) + ' cm级示意', cx + 80, sea - surge - 8, '#38bdf8');
      if (state.friction > 50) U().label(ctx, '登陆摩擦衰减中', 16, 28, '#f87171');
      U().label(ctx, '台风眼墙垂直剖面图', 16, h - 16, '#9bb0d0');
    }

    if (global._tyTel) U().telemetry(global._tyTel, [
      { k: '强度指数', v: (I * 100).toFixed(0) + ' %' },
      { k: '等级判别', v: category() },
      { k: '眼半径示意', v: eyeR.toFixed(0) + ' px∝km' },
      { k: '切变影响', v: state.shear > 15 ? '眼区不对称' : '结构对称良好' }
    ]);
  }
  function loop() { draw(); anim = requestAnimationFrame(loop); }

  global.WXLabs = global.WXLabs || {};
  global.WXLabs.typhoon = {
    id: 'typhoon', title: '台风与热带气旋',
    mount(root) {
      root.innerHTML = '<div class="panel glass"><div class="panel-h"><h2>台风与热带气旋全实验室</h2><span class="hint">切换俯视/剖面，调 SST 与切变看眼墙演化</span></div>' +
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
      cancelAnimationFrame(anim); loop();
    },
    unmount() { cancelAnimationFrame(anim); }
  };
})(window);

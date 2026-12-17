/* Lab 5: 强对流 — detailed supercell / tornado / downburst */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;
  let state = { cape: 2500, shear: 20, lcl: 1000, dry: 40, mode: 'super' };
  let canvas, anim = 0, t = 0, bolts = [];

  function regime() {
    if (state.mode === 'down') return '下击暴流';
    if (state.cape < 800) return '普通单体内电较弱';
    if (state.shear < 12) return '多单体 / 普通雷暴';
    if (state.shear > 18 && state.cape > 1500) return '超级单体 · 龙卷风险';
    return '飑线型组织化对流';
  }
  function ef() {
    const score = (state.cape / 5000) * 0.45 + (state.shear / 35) * 0.35 + (1 - state.lcl / 2500) * 0.25 - state.dry / 500;
    if (score > 0.85) return 'EF5';
    if (score > 0.72) return 'EF4';
    if (score > 0.58) return 'EF3';
    if (score > 0.44) return 'EF2';
    if (score > 0.3) return 'EF1';
    if (score > 0.18) return 'EF0';
    return '无持续龙卷';
  }

  function draw() {
    if (!canvas) return;
    const { ctx, w, h } = U().fitCanvas(canvas);
    U().drawPanelBg(ctx, w, h);
    t += 0.02;
    const ground = h * 0.82;
    ctx.fillStyle = '#111827'; ctx.fillRect(0, ground, w, h - ground);
    // ground scrub
    ctx.fillStyle = '#1c1917';
    for (let i = 0; i < 20; i++) ctx.fillRect(i * (w / 20), ground, 2, 3);
    const cx = w * 0.46;

    if (state.mode === 'down' || state.dry > 70) {
      // microburst triggered by dry air
      const strength = U().clamp(state.dry / 100 * 0.6 + state.cape / 8000, 0.2, 1);
      U().cloudBlob(ctx, cx, 70, 70 + strength * 20, 28, 'rgba(148,163,184,0.85)');
      U().arrow(ctx, cx, 110, cx, ground - 8, '#fbbf24', 2);
      U().arrow(ctx, cx, ground - 6, cx - 80 * strength, ground - 6, '#f87171', 1.8);
      U().arrow(ctx, cx, ground - 6, cx + 80 * strength, ground - 6, '#f87171', 1.8);
      // dust ring
      ctx.strokeStyle = 'rgba(234,184,102,' + (0.4 + strength * 0.5) + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, ground - 4, 50 + strength * 50 + Math.sin(t * 4) * 6, 8 + strength * 6, 0, 0, Math.PI * 2); ctx.stroke();
      U().label(ctx, '下击暴流尘环 / 干夹卷', cx - 50, ground - 22, '#eab866', 10);
      // evaporating notch
      ctx.fillStyle = 'rgba(15,23,42,0.55)';
      ctx.beginPath(); ctx.ellipse(cx + 40, 100, 25, 18, 0, 0, Math.PI * 2); ctx.fill();
      U().label(ctx, '干空气入侵缺口', cx + 20, 88, '#94a3b8', 9);
      ctx.strokeStyle = 'rgba(125,211,252,0.55)';
      for (let i = 0; i < 25 * strength; i++) {
        const x = cx - 25 + Math.random() * 50;
        ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, ground - 8); ctx.stroke();
      }
      if (state.mode !== 'down') U().label(ctx, '高干空气→微下击暴流主导', 10, 16, '#fbbf24', 10);
    } else {
      const tilt = state.shear * 1.6;
      const top = Math.max(24, ground - 40 - (state.cape / 5000) * (ground - 70));
      const baseY = ground - 18 - (2500 - state.lcl) / 80; // LCL controls cloud base
      // storm body
      ctx.fillStyle = 'rgba(226,232,240,0.88)';
      ctx.beginPath();
      ctx.moveTo(cx - 36, baseY);
      ctx.lineTo(cx - 28 + tilt, top + 32);
      ctx.lineTo(cx + 70 + tilt, top + 18);
      ctx.lineTo(cx + 42, baseY);
      ctx.fill();
      // overshooting top from CAPE
      if (state.cape > 2800) {
        ctx.beginPath();
        ctx.ellipse(cx + tilt * 0.5, top + 10, 16, 12 + state.cape / 800, 0, 0, Math.PI * 2);
        ctx.fill();
        U().label(ctx, '过冲顶', cx + tilt * 0.5 - 10, top - 2, '#eab866', 9);
      }
      // anvil + mammatus
      ctx.beginPath();
      ctx.moveTo(cx - 16 + tilt, top + 30);
      ctx.quadraticCurveTo(cx + 70 + tilt, top - 8, cx + 170 + tilt + state.shear, top + 26);
      ctx.quadraticCurveTo(cx + 70 + tilt, top + 14, cx - 16 + tilt, top + 30);
      ctx.fill();
      if (state.cape > 1800) {
        for (let i = 0; i < 7; i++) {
          ctx.fillStyle = 'rgba(148,163,184,0.75)';
          ctx.beginPath(); ctx.ellipse(cx + 40 + tilt + i * 16, top + 34, 6, 10, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
      // mesocyclone striations — shear
      if (state.shear > 14) {
        ctx.strokeStyle = 'rgba(192,132,252,0.55)'; ctx.lineWidth = 1.4;
        for (let i = 0; i < 5; i++) {
          const yy = baseY - 20 - i * 16;
          ctx.beginPath();
          ctx.arc(cx + 8 + tilt * 0.3, yy, 14 + i * 2, t + i, t + i + Math.PI * 1.2);
          ctx.stroke();
        }
        U().label(ctx, '中气旋', cx + 40 + tilt, top + 80, '#c084fc', 10);
      }
      U().arrow(ctx, cx - 55, ground - 8, cx + tilt * 0.4, top + 70, '#38bdf8', 1.4);
      U().label(ctx, '倾斜上升气流', cx + tilt * 0.2, top + 90, '#7dd3fc', 10);

      // wall cloud & tornado — LCL + shear + CAPE
      if (state.shear > 14 && state.cape > 1400) {
        const wallY = baseY + 8;
        ctx.fillStyle = 'rgba(71,85,105,0.92)';
        ctx.beginPath(); ctx.ellipse(cx + 8, wallY, 36, 14, 0, 0, Math.PI * 2); ctx.fill();
        U().label(ctx, '壁云', cx - 8, wallY - 16, '#cbd5e1', 10);
        const touch = state.lcl < 1400; // low LCL → touchdown
        const score = (state.cape / 5000) * (state.shear / 35) * (1.15 - state.lcl / 2800);
        const funnelH = U().clamp(score * (ground - wallY - 5), 0, ground - wallY - 4);
        const width = 6 + score * (ef().startsWith('EF5') || ef().startsWith('EF4') ? 48 : ef().startsWith('EF3') ? 32 : 18);
        if (funnelH > 20 && touch) {
          ctx.fillStyle = 'rgba(51,65,85,0.9)';
          ctx.beginPath();
          ctx.moveTo(cx + 4, wallY);
          ctx.lineTo(cx - width / 2 - Math.sin(t * 5) * 3, wallY + funnelH);
          ctx.lineTo(cx + width / 2 + Math.sin(t * 5) * 3, wallY + funnelH);
          ctx.closePath(); ctx.fill();
          // debris cloud
          ctx.fillStyle = 'rgba(120,113,108,0.7)';
          ctx.beginPath(); ctx.ellipse(cx, wallY + funnelH, width * 0.9, 6 + score * 8, 0, 0, Math.PI * 2); ctx.fill();
          for (let i = 0; i < 14; i++) {
            const a = t * 6 + i;
            ctx.fillStyle = '#a3a3a3';
            ctx.fillRect(cx + Math.cos(a) * width * 0.6, wallY + funnelH - 4 + Math.sin(a * 2) * 5, 2, 2);
          }
          U().label(ctx, ef() + ' 龙卷涡旋', cx + width / 2 + 8, wallY + funnelH / 2, '#f87171', 10);
        } else if (funnelH > 15) {
          ctx.strokeStyle = 'rgba(71,85,105,0.8)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(cx + 4, wallY); ctx.lineTo(cx, wallY + funnelH * 0.6); ctx.stroke();
          U().label(ctx, '漏斗云(高LCL未接地)', cx + 10, wallY + 20, '#94a3b8', 9);
        }
      }

      // lightning frequency from CAPE
      if (Math.random() < 0.02 + state.cape / 12000) {
        bolts.push({ x: cx + tilt * 0.35 + (Math.random() - 0.5) * 50, life: 1, y0: top + 40 });
        if (WXSound && Math.random() > 0.75) WXSound.playCanvas('thunder');
      }
      bolts = bolts.filter(b => b.life > 0);
      for (const b of bolts) {
        b.life -= 0.07;
        ctx.strokeStyle = 'rgba(253,224,71,' + b.life + ')'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(b.x, b.y0);
        let x = b.x, y = b.y0;
        while (y < ground - 8) {
          x += (Math.random() - 0.5) * 20; y += 16 + Math.random() * 14;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // hail from high CAPE
      if (state.cape > 3200) {
        ctx.fillStyle = '#e2e8f0';
        for (let i = 0; i < 8; i++) ctx.fillRect(cx + 20 + Math.random() * 30, baseY + Math.random() * 40, 2, 2);
      }
    }
    U().label(ctx, regime(), 10, 14, '#eab866', 10);
    if (global._cvTel) U().telemetry(global._cvTel, [
      { k: 'CAPE', v: state.cape + ' J/kg' },
      { k: '0–6km 切变', v: state.shear + ' m/s' },
      { k: '风暴型态', v: regime() },
      { k: '龙卷估测', v: state.mode === 'down' || state.dry > 70 ? '—' : ef() }
    ]);
  }
  function loop() { draw(); anim = requestAnimationFrame(loop); }

  global.WXLabs = global.WXLabs || {};
  global.WXLabs.convection = {
    id: 'convection', title: '强对流风暴',
    mount(root) {
      root.innerHTML = '<div class="panel glass"><div class="panel-h"><h2>强对流风暴：雷暴 / 龙卷 / 冰雹 / 下击暴流</h2><span class="hint">拉高 CAPE 与切变，看超级单体与漏斗云生成</span></div>' +
        '<div class="mode-row" id="v-mode"></div><div class="preset-row" id="v-preset"></div>' +
        '<div class="lab-grid"><div><div class="canvas-wrap"><canvas id="v-cv"></canvas></div><div class="telemetry" id="v-tel"></div></div>' +
        '<div class="controls" id="v-ctrl"></div></div><div class="cards" id="v-cards"></div></div>';
      canvas = root.querySelector('#v-cv'); global._cvTel = root.querySelector('#v-tel');
      const ctrl = root.querySelector('#v-ctrl');
      U().makeButtons(root.querySelector('#v-mode'), [
        { label: '超级单体 / 龙卷', mode: 'super' }, { label: '下击暴流', mode: 'down' }
      ], it => { state.mode = it.mode; if (WXSound) WXSound.playClick(); });
      U().makeButtons(root.querySelector('#v-preset'), [
        { label: '普通单体', s: { cape: 900, shear: 8, lcl: 1200, dry: 30, mode: 'super' } },
        { label: '强切变超级单体', s: { cape: 3500, shear: 28, lcl: 700, dry: 35, mode: 'super' } },
        { label: '干夹卷下击暴流', s: { cape: 2000, shear: 12, lcl: 1500, dry: 85, mode: 'down' } },
        { label: '高CAPE低LCL', s: { cape: 4500, shear: 25, lcl: 400, dry: 25, mode: 'super' } }
      ], it => { Object.assign(state, it.s); sync(); });
      const S = [
        U().makeSlider(ctrl, { label: 'CAPE 对流有效位能', min: 0, max: 5000, step: 50, value: 2500, unit: ' J/kg' }, v => state.cape = v),
        U().makeSlider(ctrl, { label: '0–6km 垂直风切变', min: 0, max: 35, value: 20, unit: ' m/s' }, v => state.shear = v),
        U().makeSlider(ctrl, { label: '抬升凝结高度 LCL', min: 300, max: 2500, step: 50, value: 1000, unit: ' m' }, v => state.lcl = v),
        U().makeSlider(ctrl, { label: '中层干空气夹卷', min: 0, max: 100, value: 40, unit: '%' }, v => state.dry = v)
      ];
      function sync() { S[0].set(state.cape); S[1].set(state.shear); S[2].set(state.lcl); S[3].set(state.dry); }
      canvas.addEventListener('pointerdown', () => WXSound && WXSound.playCanvas('thunder'));
      global.WXApp.renderCards(root.querySelector('#v-cards'), 'convection');
      cancelAnimationFrame(anim); loop();
    },
    unmount() { cancelAnimationFrame(anim); }
  };
})(window);

/* Lab 5: 强对流 */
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
    const score = (state.cape / 5000) * 0.5 + (state.shear / 35) * 0.4 + (1 - state.lcl / 2500) * 0.2 - state.dry / 400;
    if (score > 0.85) return 'EF4–EF5';
    if (score > 0.7) return 'EF3';
    if (score > 0.55) return 'EF2';
    if (score > 0.4) return 'EF1';
    if (score > 0.25) return 'EF0';
    return '无持续龙卷';
  }

  function draw() {
    if (!canvas) return;
    const { ctx, w, h } = U().fitCanvas(canvas);
    U().drawPanelBg(ctx, w, h);
    t += 0.02;
    const ground = h * 0.82;
    ctx.fillStyle = '#111827'; ctx.fillRect(0, ground, w, h - ground);
    const cx = w * 0.48;

    if (state.mode === 'down') {
      // microburst
      ctx.fillStyle = 'rgba(148,163,184,0.8)';
      ctx.beginPath(); ctx.ellipse(cx, 120, 80, 40, 0, 0, Math.PI * 2); ctx.fill();
      U().arrow(ctx, cx, 160, cx, ground - 10, '#fbbf24');
      U().arrow(ctx, cx, ground - 8, cx - 100, ground - 8, '#f87171');
      U().arrow(ctx, cx, ground - 8, cx + 100, ground - 8, '#f87171');
      ctx.strokeStyle = 'rgba(234,184,102,0.7)';
      ctx.beginPath(); ctx.ellipse(cx, ground - 5, 90 + Math.sin(t * 3) * 8, 12, 0, 0, Math.PI * 2); ctx.stroke();
      U().label(ctx, '下击暴流尘环 / 辐散大风', cx - 70, ground - 28, '#eab866');
      // rain shaft
      ctx.strokeStyle = 'rgba(125,211,252,0.7)';
      for (let i = 0; i < 40; i++) {
        const x = cx - 30 + Math.random() * 60;
        const y = 160 + Math.random() * (ground - 180);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 10); ctx.stroke();
      }
    } else {
      // storm tower tilted by shear
      const tilt = state.shear * 1.5;
      const top = Math.max(30, ground - 46 - (state.cape / 5000) * (ground - 90));
      ctx.fillStyle = 'rgba(226,232,240,0.85)';
      ctx.beginPath();
      ctx.moveTo(cx - 40, ground - 20);
      ctx.lineTo(cx - 30 + tilt, top + 40);
      ctx.lineTo(cx + 90 + tilt, top + 20);
      ctx.lineTo(cx + 50, ground - 20);
      ctx.fill();
      // anvil
      ctx.beginPath();
      ctx.moveTo(cx - 20 + tilt, top + 36);
      ctx.quadraticCurveTo(cx + 80 + tilt, top - 10, cx + 200 + tilt, top + 30);
      ctx.quadraticCurveTo(cx + 80 + tilt, top + 18, cx - 20 + tilt, top + 36);
      ctx.fill();
      U().label(ctx, '倾斜上升气流', cx + tilt, top + 60, '#7dd3fc');
      U().arrow(ctx, cx - 60, ground - 10, cx + tilt * 0.5, top + 80, '#38bdf8');

      if (state.shear > 15 && state.cape > 1500) {
        // wall cloud + funnel
        ctx.fillStyle = 'rgba(71,85,105,0.9)';
        ctx.beginPath(); ctx.ellipse(cx + 10, ground - 70, 40, 18, 0, 0, Math.PI * 2); ctx.fill();
        U().label(ctx, '壁云', cx - 10, ground - 95, '#cbd5e1');
        const funnelH = U().clamp((state.cape / 5000) * (state.shear / 35) * (1.2 - state.lcl / 3000) * 160, 0, ground - 120);
        if (funnelH > 30) {
          ctx.fillStyle = 'rgba(51,65,85,0.85)';
          ctx.beginPath();
          ctx.moveTo(cx + 5, ground - 70);
          ctx.lineTo(cx - 8 - Math.sin(t * 4) * 4, ground - 70 + funnelH);
          ctx.lineTo(cx + 18 + Math.sin(t * 4) * 4, ground - 70 + funnelH);
          ctx.closePath(); ctx.fill();
          // debris
          ctx.fillStyle = '#a3a3a3';
          for (let i = 0; i < 12; i++) {
            const a = t * 5 + i;
            ctx.fillRect(cx + Math.cos(a) * 16, ground - 70 + funnelH - 5 + Math.sin(a * 2) * 4, 3, 3);
          }
          U().label(ctx, ef() + ' 龙卷涡旋', cx + 30, ground - 70 + funnelH / 2, '#f87171');
        }
        U().label(ctx, '中气旋', cx + 40 + tilt, top + 100, '#c084fc');
      } else if (state.shear > 12) {
        U().label(ctx, '飑线组织化', cx, 40, '#eab866');
      }

      // lightning
      if (Math.random() < 0.03 + state.cape / 20000) {
        bolts.push({ x: cx + tilt * 0.4 + (Math.random() - 0.5) * 40, life: 1, y0: top + 50 });
        if (WXSound && Math.random() > 0.7) WXSound.playCanvas('thunder');
      }
      bolts = bolts.filter(b => b.life > 0);
      for (const b of bolts) {
        b.life -= 0.08;
        ctx.strokeStyle = 'rgba(253,224,71,' + b.life + ')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(b.x, b.y0);
        let x = b.x, y = b.y0;
        while (y < ground - 10) {
          x += (Math.random() - 0.5) * 22; y += 18 + Math.random() * 16;
          ctx.lineTo(x, y);
          if (Math.random() > 0.7) { ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 30, y + 10); ctx.moveTo(x, y); }
        }
        ctx.stroke();
      }
    }
    U().label(ctx, regime(), 16, 26, '#eab866');
    if (global._cvTel) U().telemetry(global._cvTel, [
      { k: 'CAPE', v: state.cape + ' J/kg' },
      { k: '0–6km 切变', v: state.shear + ' m/s' },
      { k: '风暴型态', v: regime() },
      { k: '龙卷估测', v: state.mode === 'down' ? '—' : ef() }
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

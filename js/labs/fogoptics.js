/* Lab 7: 雾霾霜露与大气光学 */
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

  function draw() {
    if (!canvas) return;
    const { ctx, w, h } = U().fitCanvas(canvas);
    t += 0.02;
    if (state.mode === 'fog') {
      const vis = U().clamp(1 - state.humidity / 140 - state.pm / 250 + state.wind / 200 - state.inv / 300, 0.05, 1);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0b172e'); g.addColorStop(1, '#1e293b');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // sun glow
      const sy = h * 0.25 - state.sun;
      ctx.fillStyle = 'rgba(251,191,36,' + (0.2 + state.sun / 120) + ')';
      ctx.beginPath(); ctx.arc(w * 0.75, sy, 30, 0, Math.PI * 2); ctx.fill();
      // ground objects fading with visibility
      ctx.fillStyle = 'rgba(148,163,184,' + vis + ')';
      ctx.fillRect(w * 0.2, h * 0.55, 40, h * 0.25);
      ctx.fillRect(w * 0.35, h * 0.48, 30, h * 0.32);
      ctx.fillRect(w * 0.5, h * 0.6, 50, h * 0.2);
      // fog layer
      const fogA = U().clamp(state.humidity / 100 * 0.55 + state.inv / 200, 0, 0.75);
      ctx.fillStyle = state.pm > 100 ? 'rgba(120,113,108,' + fogA + ')' : 'rgba(226,232,240,' + fogA + ')';
      ctx.fillRect(0, h * 0.35, w, h * 0.65);
      // dew / frost markers
      if (state.humidity > 80 && state.sun < 15) {
        U().label(ctx, state.sun < 5 && state.humidity > 90 ? '霜冻风险（凝华）' : '近地结露', 20, h - 40, '#eab866');
      }
      U().label(ctx, fogType() + '｜能见度指数 ' + (vis * 10).toFixed(1), 16, 28, '#eab866');
      U().label(ctx, 'PM2.5 示意 ' + state.pm + '｜湿度 ' + state.humidity + '%', 16, 48, '#9bb0d0');
    } else {
      // optics
      U().drawPanelBg(ctx, w, h);
      const cx = w * 0.5, cy = h * 0.55;
      // sky gradient by sun elevation / Rayleigh
      const sg = ctx.createLinearGradient(0, 0, 0, h);
      const elev = state.sun;
      if (elev < 12) { sg.addColorStop(0, '#1e1b4b'); sg.addColorStop(0.5, '#9f1239'); sg.addColorStop(1, '#fb923c'); }
      else { sg.addColorStop(0, '#0ea5e9'); sg.addColorStop(1, '#e0f2fe'); }
      ctx.fillStyle = sg; ctx.fillRect(0, 0, w, h);
      // sun
      ctx.fillStyle = elev < 12 ? '#fdba74' : '#fde68a';
      ctx.beginPath(); ctx.arc(cx, h * 0.2, 26, 0, Math.PI * 2); ctx.fill();
      // rainbow 42 / 51
      if (elev > 5 && elev < 45 && state.humidity > 50) {
        const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];
        colors.forEach((c, i) => {
          ctx.strokeStyle = c; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(cx, cy + 80, 120 - i * 5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        });
        U().label(ctx, '主虹 ≈42°', cx + 90, cy - 40, '#fff');
        // secondary
        ctx.globalAlpha = 0.45;
        colors.slice().reverse().forEach((c, i) => {
          ctx.strokeStyle = c; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(cx, cy + 80, 150 - i * 4, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
        });
        ctx.globalAlpha = 1;
        U().label(ctx, '副霓 ≈51°', cx + 110, cy - 80, '#e2e8f0');
      }
      // 22° halo
      if (state.humidity > 40) {
        ctx.strokeStyle = 'rgba(253,224,71,0.7)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, h * 0.2, 70, 0, Math.PI * 2); ctx.stroke();
        U().label(ctx, '22°日晕', cx + 76, h * 0.2, '#fde68a');
        // parhelia
        ctx.fillStyle = 'rgba(253,224,71,0.8)';
        ctx.beginPath(); ctx.arc(cx - 70, h * 0.2, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 70, h * 0.2, 6, 0, Math.PI * 2); ctx.fill();
        U().label(ctx, '幻日', cx + 80, h * 0.2 + 18, '#fde68a');
      }
      // mirage
      if (elev > 35 && state.inv < 30) {
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.ellipse(cx, h * 0.78, 80, 10, 0, 0, Math.PI * 2); ctx.stroke();
        U().label(ctx, '海市蜃楼示意（折射）', cx - 60, h * 0.78 + 24, '#cbd5e1');
      }
      U().label(ctx, elev < 12 ? '瑞利散射：长路径红霞' : '瑞利散射：蓝天', 16, 28, '#eab866');
    }
    if (global._fogTel) U().telemetry(global._fogTel, state.mode === 'fog' ? [
      { k: '现象判别', v: fogType() },
      { k: '湿度', v: state.humidity + '%' },
      { k: 'PM2.5', v: String(state.pm) },
      { k: '逆温', v: state.inv + '%' }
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
        U().makeSlider(ctrl, { label: '风速 / 逆温强度', min: 0, max: 100, value: 40, unit: '' }, v => { state.inv = v; state.wind = 100 - v; })
      ];
      function sync() { S[0].set(state.sun); S[1].set(state.humidity); S[2].set(state.pm); S[3].set(state.inv); }
      canvas.addEventListener('pointerdown', () => WXSound && WXSound.playCanvas('ice'));
      global.WXApp.renderCards(root.querySelector('#o-cards'), 'fogoptics');
      cancelAnimationFrame(anim); loop();
    },
    unmount() { cancelAnimationFrame(anim); }
  };
})(window);

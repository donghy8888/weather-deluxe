/* Lab 6: 全球环流 / 季风 / ENSO */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;
  let state = { season: 15, landsea: 60, spin: 70, enso: 0 };
  let canvas, anim = 0, t = 0;

  function draw() {
    if (!canvas) return;
    const { ctx, w, h } = U().fitCanvas(canvas);
    U().drawPanelBg(ctx, w, h);
    t += 0.01;
    const cx = w * 0.32, cy = h * 0.5, R = Math.min(w, h) * 0.32;
    // Earth disk
    const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, 10, cx, cy, R);
    g.addColorStop(0, '#1d4ed8'); g.addColorStop(1, '#0f172a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(234,184,102,0.35)'; ctx.stroke();

    const sol = state.season; // declination
    const shift = sol / 23.5 * 0.22 * R;
    // cells
    function cell(y0, y1, dir, name, col) {
      const yy0 = cy + y0 * R + shift * (name === '哈得来' ? 1 : 0.3);
      const yy1 = cy + y1 * R + shift * (name === '哈得来' ? 1 : 0.3);
      ctx.strokeStyle = col; ctx.lineWidth = 2;
      ctx.beginPath();
      const xm = cx + dir * R * 0.55;
      ctx.moveTo(cx + 10, yy0); ctx.bezierCurveTo(xm, yy0, xm, yy1, cx + 10, yy1);
      ctx.stroke();
      U().arrow(ctx, cx + 10, (yy0 + yy1) / 2, cx + dir * 30, (yy0 + yy1) / 2 - dir * 10, col);
      U().label(ctx, name, cx + dir * 36, (yy0 + yy1) / 2, col);
    }
    cell(-0.85, -0.25, 1, '极地', '#a5b4fc');
    cell(-0.35, 0.15, -1, '费雷尔', '#c084fc');
    cell(0.05, 0.75, 1, '哈得来', '#38bdf8');
    // ITCZ
    const itcz = cy + shift + R * 0.05;
    ctx.strokeStyle = '#f87171'; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(cx - R, itcz); ctx.lineTo(cx + R, itcz); ctx.stroke(); ctx.setLineDash([]);
    U().label(ctx, 'ITCZ / 太阳直射≈' + sol.toFixed(1) + '°', cx - 40, itcz - 8, '#fca5a5');
    // pressure belts labels
    U().label(ctx, '副高', cx - 70, cy - R * 0.25 + shift, '#eab866');
    U().label(ctx, '赤道低压', cx - 80, itcz + 16, '#f87171');

    // East Asia monsoon panel
    const mx = w * 0.68, my = h * 0.28;
    ctx.strokeStyle = 'rgba(56,189,248,0.35)';
    ctx.strokeRect(mx - 90, my - 70, 180, 140);
    U().label(ctx, '东亚季风风向', mx - 50, my - 78, '#eab866');
    const summer = sol > 0;
    if (summer) {
      U().arrow(ctx, mx - 40, my + 30, mx + 20, my - 20, '#38bdf8');
      U().label(ctx, '夏季风 海洋→陆地', mx - 70, my + 50, '#7dd3fc');
      U().label(ctx, '雨带北跳', mx - 30, my - 30, '#34d399');
    } else {
      U().arrow(ctx, mx + 30, my - 30, mx - 30, my + 30, '#fbbf24');
      U().label(ctx, '冬季风 陆地→海洋', mx - 70, my + 50, '#fbbf24');
    }
    // subtropical high shift
    const subY = my - 10 - sol * 1.2;
    ctx.fillStyle = 'rgba(234,184,102,0.25)';
    ctx.beginPath(); ctx.ellipse(mx + 40, subY, 28, 16, 0, 0, Math.PI * 2); ctx.fill();
    U().label(ctx, '副高', mx + 28, subY + 4, '#eab866');

    // Walker / ENSO
    const ex = w * 0.68, ey = h * 0.72;
    ctx.strokeStyle = 'rgba(192,132,252,0.35)';
    ctx.strokeRect(ex - 90, ey - 70, 180, 120);
    U().label(ctx, 'Walker 环流 / ENSO ' + state.enso.toFixed(1), ex - 80, ey - 78, '#c084fc');
    const elNino = state.enso > 0.5;
    const laNina = state.enso < -0.5;
    // ocean thermocline
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
    ctx.beginPath();
    if (elNino) { ctx.moveTo(ex - 70, ey + 20); ctx.lineTo(ex + 70, ey + 10); }
    else if (laNina) { ctx.moveTo(ex - 70, ey); ctx.lineTo(ex + 70, ey + 30); }
    else { ctx.moveTo(ex - 70, ey + 10); ctx.lineTo(ex + 70, ey + 20); }
    ctx.stroke();
    U().label(ctx, '温跃层', ex - 20, ey + 40, '#7dd3fc');
    if (elNino) {
      U().arrow(ctx, ex - 50, ey - 30, ex + 40, ey - 30, '#f87171');
      U().label(ctx, '厄尔尼诺：东太平洋变暖', ex - 80, ey - 45, '#fca5a5');
    } else if (laNina) {
      U().arrow(ctx, ex + 50, ey - 30, ex - 40, ey - 30, '#38bdf8');
      U().label(ctx, '拉尼娜：信风加强冷水上涌', ex - 80, ey - 45, '#7dd3fc');
    } else {
      U().label(ctx, '中性', ex - 10, ey - 40, '#9bb0d0');
    }

    if (global._cirTel) U().telemetry(global._cirTel, [
      { k: '太阳直射点', v: sol.toFixed(1) + '°' },
      { k: '季节示意', v: summer ? '北半球夏半年' : '北半球冬半年' },
      { k: 'ENSO', v: elNino ? '厄尔尼诺' : laNina ? '拉尼娜' : '中性' },
      { k: '副高位置', v: summer ? '偏北' : '偏南' }
    ]);
  }
  function loop() { draw(); anim = requestAnimationFrame(loop); }

  global.WXLabs = global.WXLabs || {};
  global.WXLabs.circulation = {
    id: 'circulation', title: '全球大气环流',
    mount(root) {
      root.innerHTML = '<div class="panel glass"><div class="panel-h"><h2>全球大气环流、季风与厄尔尼诺</h2><span class="hint">拨动季节与 ENSO，看三圈环流与沃克环流连动</span></div>' +
        '<div class="preset-row" id="g-preset"></div>' +
        '<div class="lab-grid"><div><div class="canvas-wrap"><canvas id="g-cv"></canvas></div><div class="telemetry" id="g-tel"></div></div>' +
        '<div class="controls" id="g-ctrl"></div></div><div class="cards" id="g-cards"></div></div>';
      canvas = root.querySelector('#g-cv'); global._cirTel = root.querySelector('#g-tel');
      const ctrl = root.querySelector('#g-ctrl');
      U().makeButtons(root.querySelector('#g-preset'), [
        { label: '盛夏副高北抬', s: { season: 23, landsea: 80, spin: 70, enso: 0 } },
        { label: '隆冬季风', s: { season: -20, landsea: 80, spin: 70, enso: 0 } },
        { label: '强厄尔尼诺', s: { season: 5, landsea: 50, spin: 70, enso: 2.2 } },
        { label: '强拉尼娜', s: { season: 5, landsea: 50, spin: 70, enso: -2.2 } }
      ], it => { Object.assign(state, it.s); sync(); });
      const S = [
        U().makeSlider(ctrl, { label: '季节 / 太阳直射点', min: -23.5, max: 23.5, step: 0.5, value: 15, fmt: v => v.toFixed(1) + ' °' }, v => state.season = v),
        U().makeSlider(ctrl, { label: '海陆热力对比', min: 0, max: 100, value: 60, unit: '%' }, v => state.landsea = v),
        U().makeSlider(ctrl, { label: '地球自转 / 科氏力', min: 0, max: 100, value: 70, unit: '%' }, v => state.spin = v),
        U().makeSlider(ctrl, { label: 'ENSO 指数', min: -2.5, max: 2.5, step: 0.1, value: 0, fmt: v => v.toFixed(1) }, v => state.enso = v)
      ];
      function sync() { S[0].set(state.season); S[1].set(state.landsea); S[2].set(state.spin); S[3].set(state.enso); }
      canvas.addEventListener('pointerdown', () => WXSound && WXSound.playCanvas('wind'));
      global.WXApp.renderCards(root.querySelector('#g-cards'), 'circulation');
      cancelAnimationFrame(anim); loop();
    },
    unmount() { cancelAnimationFrame(anim); }
  };
})(window);

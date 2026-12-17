/* Lab 6: 全球环流 / 季风 / ENSO — dramatic seasonal & ENSO visuals */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;
  let state = { season: 15, landsea: 60, spin: 70, enso: 0 };
  let canvas, anim = 0, t = 0;

  function draw() {
    if (!canvas) return;
    const { ctx, w, h } = U().fitCanvas(canvas);
    U().drawPanelBg(ctx, w, h);
    t += 0.012;
    const sol = state.season;
    const summer = sol > 0;
    const narrow = w < 560 || h < 270;
    const leftW = narrow ? w * 0.48 : w * 0.58;
    const cx = narrow ? leftW * 0.5 : w * 0.3;
    const cy = h * 0.5;
    const R = narrow ? Math.min(leftW * 0.42, h * 0.38) : Math.min(w, h) * 0.3;
    const shift = sol / 23.5 * 0.22 * R;

    // Earth
    const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, 8, cx, cy, R);
    g.addColorStop(0, '#1d4ed8'); g.addColorStop(1, '#0f172a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(234,184,102,0.35)'; ctx.stroke();

    // sun rays angle from season
    const sunAng = -Math.PI / 2 + sol / 23.5 * 0.55;
    const sunX = cx + Math.cos(sunAng) * (R + 28);
    const sunY = cy + Math.sin(sunAng) * (R + 28);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(sunX, sunY, 8, 0, Math.PI * 2); ctx.fill();
    for (let i = -2; i <= 2; i++) {
      ctx.strokeStyle = 'rgba(251,191,36,0.35)';
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(cx + Math.cos(sunAng + i * 0.15) * R * 0.85, cy + Math.sin(sunAng + i * 0.15) * R * 0.85);
      ctx.stroke();
    }
    U().label(ctx, '直射 ' + sol.toFixed(1) + '°', sunX - 20, sunY - 10, '#fde68a', 9);

    // three cells — Coriolis (spin) affects deflection of arrows
    const defl = state.spin / 100;
    function cell(y0, y1, dir, name, col) {
      const yy0 = cy + y0 * R + shift * (name === '哈得来' ? 1 : 0.25);
      const yy1 = cy + y1 * R + shift * (name === '哈得来' ? 1 : 0.25);
      ctx.strokeStyle = col; ctx.lineWidth = 2;
      ctx.beginPath();
      const xm = cx + dir * R * (0.45 + defl * 0.2);
      ctx.moveTo(cx + 8, yy0); ctx.bezierCurveTo(xm, yy0, xm, yy1, cx + 8, yy1); ctx.stroke();
      U().arrow(ctx, cx + dir * R * 0.2, (yy0 + yy1) / 2, cx + dir * R * 0.55, (yy0 + yy1) / 2 - dir * 6 * defl, col, 1.3);
      U().label(ctx, name, dir > 0 ? cx + 12 : cx - 36, (yy0 + yy1) / 2 + 3, col, 10);
    }
    cell(-0.85, -0.28, 1, '极地', '#a5b4fc');
    cell(-0.35, 0.12, -1, '费雷尔', '#c084fc');
    cell(0.05, 0.78, 1, '哈得来', '#38bdf8');

    // ITCZ + subtropical high shift with season
    const itcz = cy + shift + R * 0.05;
    ctx.strokeStyle = '#f87171'; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(cx - R, itcz); ctx.lineTo(cx + R, itcz); ctx.stroke(); ctx.setLineDash([]);
    U().label(ctx, 'ITCZ', Math.max(4, cx - R), itcz - 6, '#fca5a5', 10);
    // rainband along ITCZ
    ctx.fillStyle = 'rgba(56,189,248,0.25)';
    ctx.fillRect(cx - R * 0.8, itcz - 4, R * 1.6, 8);

    const subY = cy - R * 0.28 + shift;
    ctx.fillStyle = 'rgba(234,184,102,0.3)';
    ctx.beginPath(); ctx.ellipse(cx - R * 0.55, subY, 16, 9, 0, 0, Math.PI * 2); ctx.fill();
    U().label(ctx, '副高', cx - R * 0.7, subY - 10, '#eab866', 9);

    // Rossby wave jet meander from spin
    ctx.strokeStyle = 'rgba(167,139,250,0.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const x = cx - R + (i / 20) * R * 2;
      const y = cy - R * 0.55 + Math.sin(i * 0.6 + t + state.spin / 30) * (6 + defl * 14);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    U().label(ctx, '急流/罗斯贝波', cx - 30, cy - R * 0.7, '#c4b5fd', 9);

    // East Asia monsoon panel
    const pL = narrow ? leftW + 4 : w * 0.62;
    const pR = w - 6;
    const pW = pR - pL;
    const mx = (pL + pR) / 2;
    const my = narrow ? h * 0.26 : h * 0.26;
    const mh = narrow ? h * 0.38 : h * 0.36;
    ctx.strokeStyle = 'rgba(56,189,248,0.35)';
    ctx.strokeRect(pL, my - mh / 2, pW, mh);
    U().label(ctx, '东亚季风', pL + 4, my - mh / 2 - 3, '#eab866', 10);
    // continent thermal glow from landsea
    const landGlow = state.landsea / 100;
    ctx.fillStyle = summer
      ? 'rgba(248,113,113,' + (0.08 + landGlow * 0.25) + ')'
      : 'rgba(125,211,252,' + (0.08 + landGlow * 0.22) + ')';
    ctx.fillRect(pL + 4, my - mh / 2 + 4, pW * 0.45, mh - 8);
    const windAmp = 12 + landGlow * 48;
    if (summer) {
      U().arrow(ctx, mx - windAmp * 0.55, my + 20, mx + windAmp * 0.35, my - 18, '#38bdf8', 1.4 + landGlow);
      U().arrow(ctx, mx - windAmp * 0.35, my + 28, mx + windAmp * 0.2, my - 6, 'rgba(56,189,248,0.45)', 1.1);
      U().label(ctx, '夏季风 SE→ 强度' + Math.round(landGlow * 100) + '%', pL + 4, my + mh / 2 - 4, '#7dd3fc', 9);
      U().label(ctx, '陆地热低压', pL + 6, my - 4, '#fca5a5', 9);
    } else {
      U().arrow(ctx, mx + windAmp * 0.4, my - 18, mx - windAmp * 0.5, my + 20, '#fbbf24', 1.4 + landGlow);
      U().arrow(ctx, mx + windAmp * 0.25, my - 8, mx - windAmp * 0.35, my + 28, 'rgba(251,191,36,0.45)', 1.1);
      U().label(ctx, '冬季风 NW→ 强度' + Math.round(landGlow * 100) + '%', pL + 4, my + mh / 2 - 4, '#fbbf24', 9);
      U().label(ctx, '陆地冷高压', pL + 6, my - 4, '#7dd3fc', 9);
    }
    // ocean vs land temp callout scales with landsea
    ctx.fillStyle = summer ? 'rgba(248,113,113,' + (0.12 + landGlow * 0.35) + ')' : 'rgba(125,211,252,' + (0.12 + landGlow * 0.3) + ')';
    ctx.fillRect(pL + pW * 0.52, my - mh / 2 + 6, pW * 0.42, mh * 0.35);
    U().label(ctx, summer ? ('海凉陆热 Δ' + Math.round(landGlow * 12) + '°') : ('陆冷海暖 Δ' + Math.round(landGlow * 12) + '°'), pL + pW * 0.54, my - mh / 2 + 20, '#e2e8f0', 9);
    // subtropical high N/S
    const subY2 = my - sol * 1.1;
    ctx.fillStyle = 'rgba(234,184,102,0.3)';
    ctx.beginPath(); ctx.ellipse(mx + pW * 0.22, subY2, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
    U().label(ctx, '副高', mx + pW * 0.12, subY2 + 3, '#eab866', 9);

    // Walker / ENSO ocean cross-section
    const ey = narrow ? h * 0.76 : h * 0.74;
    const eh = narrow ? h * 0.36 : h * 0.38;
    ctx.strokeStyle = 'rgba(192,132,252,0.4)';
    ctx.strokeRect(pL, ey - eh / 2, pW, eh);
    U().label(ctx, 'Walker/ENSO ' + state.enso.toFixed(1), pL + 4, ey - eh / 2 - 3, '#c084fc', 10);
    const elNino = state.enso > 0.5;
    const laNina = state.enso < -0.5;
    // warm pool / cold tongue
    const warmShift = state.enso * 12;
    const wg = ctx.createLinearGradient(pL, 0, pR, 0);
    if (elNino) {
      wg.addColorStop(0, 'rgba(56,189,248,0.25)');
      wg.addColorStop(0.4, 'rgba(248,113,113,0.35)');
      wg.addColorStop(1, 'rgba(248,113,113,0.55)');
    } else if (laNina) {
      wg.addColorStop(0, 'rgba(248,113,113,0.45)');
      wg.addColorStop(0.55, 'rgba(56,189,248,0.25)');
      wg.addColorStop(1, 'rgba(30,64,175,0.55)');
    } else {
      wg.addColorStop(0, 'rgba(248,113,113,0.35)');
      wg.addColorStop(0.7, 'rgba(56,189,248,0.3)');
      wg.addColorStop(1, 'rgba(56,189,248,0.4)');
    }
    ctx.fillStyle = wg;
    ctx.fillRect(pL + 2, ey - 4, pW - 4, eh / 2 - 4);

    // thermocline tilt
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (elNino) { ctx.moveTo(pL + 8, ey + eh * 0.25); ctx.lineTo(pR - 8, ey + eh * 0.05); }
    else if (laNina) { ctx.moveTo(pL + 8, ey); ctx.lineTo(pR - 8, ey + eh * 0.32); }
    else { ctx.moveTo(pL + 8, ey + eh * 0.12); ctx.lineTo(pR - 8, ey + eh * 0.22); }
    ctx.stroke();
    U().label(ctx, '温跃层', mx - 14, ey + eh / 2 - 6, '#7dd3fc', 9);

    // Walker circulation flip
    if (elNino) {
      U().arrow(ctx, pL + 16, ey - eh * 0.28, pR - 20, ey - eh * 0.28, '#f87171', 1.5);
      U().arrow(ctx, pR - 24, ey + eh * 0.15, pL + 20, ey + eh * 0.15, '#38bdf8', 1.3);
      U().label(ctx, '厄尔尼诺·暖池东移', pL + 6, ey - eh * 0.15, '#fca5a5', 9);
    } else if (laNina) {
      U().arrow(ctx, pR - 16, ey - eh * 0.28, pL + 20, ey - eh * 0.28, '#38bdf8', 1.5);
      U().arrow(ctx, pL + 20, ey + eh * 0.15, pR - 24, ey + eh * 0.15, '#f87171', 1.3);
      U().label(ctx, '拉尼娜·冷舌加强', pL + 6, ey - eh * 0.15, '#7dd3fc', 9);
    } else {
      U().arrow(ctx, pL + 24, ey - eh * 0.22, pR - 28, ey - eh * 0.22, 'rgba(148,163,184,0.5)', 1.2);
      U().label(ctx, '中性 Walker', mx - 28, ey - eh * 0.12, '#9bb0d0', 10);
    }
    // ENSO thermometer bar
    const barW = pW - 16;
    ctx.fillStyle = 'rgba(15,23,42,0.5)';
    ctx.fillRect(pL + 8, ey + eh / 2 - 14, barW, 8);
    const ensoX = pL + 8 + ((state.enso + 2.5) / 5) * barW;
    ctx.fillStyle = state.enso > 0 ? '#f87171' : state.enso < 0 ? '#38bdf8' : '#94a3b8';
    ctx.fillRect(pL + 8, ey + eh / 2 - 14, ((state.enso + 2.5) / 5) * barW, 8);
    ctx.beginPath(); ctx.arc(ensoX, ey + eh / 2 - 10, 5, 0, Math.PI * 2); ctx.fill();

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

/* Lab 4: 十属云彩与层结 */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;
  let state = { heat: 50, rh: 65, shear: 30, inv: 20 };
  let canvas, anim = 0, t = 0, highlight = null;
  const CLOUDS = [
    { id:'Ci', name:'卷云', z:12, tag:'clouds' }, { id:'Cs', name:'卷层云', z:11, tag:'clouds' },
    { id:'Cc', name:'卷积云', z:10, tag:'clouds' }, { id:'Ac', name:'高积云', z:6.5, tag:'clouds' },
    { id:'As', name:'高层云', z:5.5, tag:'clouds' }, { id:'Ns', name:'雨层云', z:3.5, tag:'clouds' },
    { id:'Sc', name:'层积云', z:2.2, tag:'clouds' }, { id:'St', name:'层云', z:0.8, tag:'clouds' },
    { id:'Cu', name:'积云', z:1.5, tag:'clouds' }, { id:'Cb', name:'积雨云', z:8, tag:'clouds' },
    { id:'lent', name:'荚状云', z:7, tag:'rare' }, { id:'mam', name:'乳状云', z:5, tag:'rare' }
  ];
  let hitBoxes = [];

  function lclKm() {
    // crude: higher RH → lower LCL; heat raises parcel
    const tTd = U().lerp(18, 1, state.rh / 100);
    return U().clamp((tTd * 0.125) * (1.15 - state.heat / 250), 0.3, 3.5);
  }

  function draw() {
    if (!canvas) return;
    const { ctx, w, h } = U().fitCanvas(canvas);
    U().drawPanelBg(ctx, w, h);
    t += 0.015;
    const top = 30, ground = h - 36, span = ground - top;
    const yOf = z => ground - (z / 15) * span;
    // grid
    ctx.strokeStyle = 'rgba(155,176,208,0.25)';
    for (let z = 0; z <= 15; z += 3) {
      const y = yOf(z);
      ctx.beginPath(); ctx.moveTo(70, y); ctx.lineTo(w - 16, y); ctx.stroke();
      U().label(ctx, z + ' km', 18, y + 4, '#9bb0d0');
    }
    ctx.fillStyle = '#1e293b'; ctx.fillRect(70, ground, w - 86, h - ground);
    // inversion cap
    if (state.inv > 10) {
      const iy = yOf(2.5 + state.inv / 40);
      ctx.fillStyle = 'rgba(251,191,36,' + (0.08 + state.inv / 300) + ')';
      ctx.fillRect(70, iy - 8, w - 86, 16);
      U().label(ctx, '逆温盖', w - 80, iy - 10, '#fbbf24');
    }
    // LCL line
    const lcl = lclKm();
    const ly = yOf(lcl);
    ctx.strokeStyle = '#eab866'; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.moveTo(70, ly); ctx.lineTo(w - 16, ly); ctx.stroke();
    ctx.setLineDash([]);
    U().label(ctx, 'LCL ≈ ' + lcl.toFixed(2) + ' km', w - 118, ly - 5, '#eab866');

    hitBoxes = [];
    const k = Math.min(1, h / 300);
    function puff(x, y, rw, rh, col, id, name) {
      rw = rw * Math.max(0.7, k); rh = Math.max(4, rh * Math.max(0.75, k));
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - rw * 0.45, y + 3, rw * 0.5, rh * 0.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + rw * 0.4, y + 2, rw * 0.55, rh * 0.65, 0, 0, Math.PI * 2); ctx.fill();
      if (highlight === id) {
        ctx.strokeStyle = '#eab866'; ctx.lineWidth = 2;
        ctx.strokeRect(x - rw - 4, y - rh - 4, rw * 2 + 8, rh * 2 + 8);
      }
      if (name) {
        ctx.font = (h < 260 ? 10 : 12) + 'px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif';
        ctx.fillStyle = highlight === id ? '#eab866' : '#e2e8f0';
        const tw = ctx.measureText(name).width;
        let lx = x - tw / 2, ly = y - rh - 5;
        if (id === 'Cc') { lx = x - 4; ly = y + rh + 12; }
        if (id === 'Cs') { ly = y + rh + 12; }
        if (id === 'As') { lx = x + rw * 0.6; ly = y + 4; }
        if (id === 'Ns') { lx = x - rw - tw - 4; ly = y + 4; }
        if (id === 'Ac') { lx = x - rw - tw - 4; ly = y + 4; }
        lx = Math.max(72, Math.min(w - tw - 6, lx));
        ly = Math.max(12, ly);
        ctx.fillText(name, lx, ly);
      }
      hitBoxes.push({ id, name, x0: x - rw, y0: y - rh, x1: x + rw, y1: y + rh });
    }

    const shearWave = state.shear / 100;
    puff(w * 0.25 + Math.sin(t) * 8, yOf(12), 50, 8, 'rgba(241,245,249,0.7)', 'Ci', '卷云 Ci');
    puff(w * 0.55, yOf(11), 80, 6, 'rgba(226,232,240,0.35)', 'Cs', '卷层云 Cs');
    for (let i = 0; i < 5; i++) puff(w * 0.7 + i * 16, yOf(10) + Math.sin(t + i) * 2, 8, 5, 'rgba(226,232,240,0.65)', 'Cc', i === 2 ? '卷积云 Cc' : '');
    puff(w * 0.3, yOf(6.5), 40, 12, 'rgba(203,213,225,0.7)', 'Ac', '高积云 Ac');
    puff(w * 0.6, yOf(5.5), 90, 14, 'rgba(148,163,184,0.45)', 'As', '高层云 As');
    if (state.rh > 55) puff(w * 0.45, yOf(3.2), 100, 20, 'rgba(100,116,139,0.7)', 'Ns', '雨层云 Ns');
    puff(w * 0.22, yOf(2.2), 55, 14, 'rgba(148,163,184,0.75)', 'Sc', '层积云 Sc');
    if (state.rh > 75) puff(w * 0.75, yOf(0.8), 70, 10, 'rgba(148,163,184,0.5)', 'St', '层云 St');

    // Cu / Cb depending on heat & inversion
    const cuTop = Math.min(14, lcl + 0.8 + state.heat / 20);
    const capped = state.inv > 45 && cuTop > 3;
    if (state.heat > 35 && state.rh > 40) {
      if (state.heat > 70 && state.inv < 55 && state.rh > 50) {
        // Cb anvil
        const base = yOf(lcl), topY = yOf(capped ? 4 : 13);
        ctx.fillStyle = 'rgba(226,232,240,0.88)';
        ctx.beginPath(); ctx.moveTo(w * 0.48, base); ctx.lineTo(w * 0.5, topY + 30); ctx.lineTo(w * 0.62, topY + 20); ctx.lineTo(w * 0.58, base); ctx.fill();
        ctx.beginPath(); ctx.moveTo(w * 0.42, topY + 28); ctx.quadraticCurveTo(w * 0.6, topY - 10, w * 0.82, topY + 24); ctx.quadraticCurveTo(w * 0.6, topY + 10, w * 0.42, topY + 28); ctx.fill();
        U().label(ctx, '积雨云 Cb 铁砧', w * 0.55, topY - 8, '#eab866');
        hitBoxes.push({ id: 'Cb', name: '积雨云', x0: w * 0.45, y0: topY, x1: w * 0.75, y1: base });
      } else {
        puff(w * 0.5, yOf(Math.min(cuTop, capped ? 3.2 : cuTop)), 28, 30, 'rgba(241,245,249,0.85)', 'Cu', '积云 Cu');
      }
    }
    if (state.shear > 55) puff(w * 0.78, yOf(7), 36, 10, 'rgba(226,232,240,0.7)', 'lent', '荚状云');
    if (state.heat > 60 && state.inv > 30) {
      // mammatus under anvil-ish
      for (let i = 0; i < 6; i++) {
        const x = w * 0.55 + i * 18;
        ctx.fillStyle = 'rgba(148,163,184,0.7)';
        ctx.beginPath(); ctx.ellipse(x, yOf(5) + 10, 8, 12, 0, 0, Math.PI * 2); ctx.fill();
      }
      U().label(ctx, '乳状云', w * 0.6, yOf(5) + 30, '#94a3b8');
      hitBoxes.push({ id: 'mam', name: '乳状云', x0: w * 0.55, y0: yOf(5), x1: w * 0.75, y1: yOf(5) + 30 });
    }
    // shear arrows
    U().arrow(ctx, w - 50, yOf(12), w - 50 - shearWave * 80, yOf(12), '#38bdf8');
    U().label(ctx, '高空风/切变', w - 140, yOf(12) - 10, '#7dd3fc');

    if (global._clTel) U().telemetry(global._clTel, [
      { k: '抬升凝结高度 LCL', v: lcl.toFixed(2) + ' km' },
      { k: '对流潜力', v: state.heat > 65 && state.inv < 50 ? '强（Cb可能）' : '中/弱' },
      { k: '逆温抑制', v: state.inv + '%' },
      { k: '点选云属', v: highlight ? highlight : '点击云体查看' }
    ]);
  }
  function loop() { draw(); anim = requestAnimationFrame(loop); }

  global.WXLabs = global.WXLabs || {};
  global.WXLabs.clouds = {
    id: 'clouds', title: '十属云彩图谱',
    mount(root) {
      root.innerHTML = '<div class="panel glass"><div class="panel-h"><h2>十属云彩图谱与大气层结实验室</h2><span class="hint">点击云体高亮百科；调节湿度看 LCL 升降</span></div>' +
        '<div class="preset-row" id="c-preset"></div>' +
        '<div class="lab-grid"><div><div class="canvas-wrap"><canvas id="c-cv"></canvas></div><div class="telemetry" id="c-tel"></div></div>' +
        '<div class="controls" id="c-ctrl"></div></div><div class="cards" id="c-cards"></div></div>';
      canvas = root.querySelector('#c-cv'); global._clTel = root.querySelector('#c-tel');
      const ctrl = root.querySelector('#c-ctrl');
      U().makeButtons(root.querySelector('#c-preset'), [
        { label: '晴热淡积云', s: { heat: 55, rh: 45, shear: 20, inv: 15 } },
        { label: '雷暴积雨云', s: { heat: 85, rh: 75, shear: 40, inv: 10 } },
        { label: '强逆温压对流', s: { heat: 70, rh: 60, shear: 25, inv: 80 } },
        { label: '高湿低云雾层', s: { heat: 20, rh: 95, shear: 10, inv: 40 } }
      ], it => { Object.assign(state, it.s); sync(); });
      const S = [
        U().makeSlider(ctrl, { label: '地表加热强度', min: 0, max: 100, value: 50, unit: '%' }, v => state.heat = v),
        U().makeSlider(ctrl, { label: '露点 / 相对湿度', min: 20, max: 100, value: 65, unit: '%' }, v => state.rh = v),
        U().makeSlider(ctrl, { label: '高空风速 / 切变', min: 0, max: 100, value: 30, unit: '%' }, v => state.shear = v),
        U().makeSlider(ctrl, { label: '逆温层强度', min: 0, max: 100, value: 20, unit: '%' }, v => state.inv = v)
      ];
      function sync() { S[0].set(state.heat); S[1].set(state.rh); S[2].set(state.shear); S[3].set(state.inv); }
      canvas.addEventListener('pointerdown', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left);
        const y = (e.clientY - rect.top);
        const hit = hitBoxes.find(b => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1);
        if (hit) {
          highlight = hit.id;
          if (WXSound) WXSound.playCard();
          const card = root.querySelector('#c-cards .card[data-cloud="' + hit.id + '"]') || root.querySelector('#c-cards .card');
          // open matching encyclopedia by name keyword
          root.querySelectorAll('#c-cards .card').forEach(c => {
            if (c.textContent.includes(hit.name.slice(0, 2)) || c.textContent.includes('十大云属') || c.textContent.includes(hit.name)) {
              c.classList.add('open');
            }
          });
        } else if (WXSound) WXSound.playCanvas('wind');
      });
      global.WXApp.renderCards(root.querySelector('#c-cards'), 'clouds');
      cancelAnimationFrame(anim); loop();
    },
    unmount() { cancelAnimationFrame(anim); }
  };
})(window);

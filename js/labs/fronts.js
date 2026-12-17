/* Lab 1: 锋面系统 */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;
  let state = { mode: 'cold', speed: 40, dT: 12, moisture: 70, slopeCtrl: 40 };
  let canvas, anim = 0, t = 0;

  function slopeRatio() {
    // higher speed & dT → steeper; terrain block flattens / stalls
    const base = state.mode === 'warm' ? 150 : state.mode === 'stat' ? 220 : state.mode === 'occ' ? 100 : 70;
    const steepen = 1 - state.speed / 200 - state.dT / 80 + state.slopeCtrl / 200;
    return Math.round(U().clamp(base * steepen, 40, 280));
  }

  function weatherJudge() {
    if (state.mode === 'cold') {
      if (state.speed > 55 && state.dT > 14 && state.moisture > 60) return '快行冷锋·强对流/暴雪风险';
      if (state.speed < 25) return '慢行冷锋·降水带宽';
      return '典型冷锋过境天气';
    }
    if (state.mode === 'warm') return state.moisture > 65 ? '暖锋连续性阴雨' : '暖锋弱降水/云系';
    if (state.mode === 'stat') return '准静止锋·持久阴雨（梅雨型）';
    return '锢囚锋·复杂降水/气旋衰老';
  }

  function draw() {
    if (!canvas) return;
    const { ctx, w, h } = U().fitCanvas(canvas);
    U().drawPanelBg(ctx, w, h);
    t += 0.02;
    const ground = h * 0.78;
    // altitude scale
    ctx.strokeStyle = 'rgba(155,176,208,0.35)'; ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const y = ground - i * (ground - 40) / 4;
      ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(w - 20, y); ctx.stroke();
      U().label(ctx, (i * 2) + ' km', 8, y + 4, '#9bb0d0');
    }
    ctx.fillStyle = '#1a2740'; ctx.fillRect(0, ground, w, h - ground);
    U().label(ctx, '地面', 48, h - 12, '#9bb0d0');

    const ratio = slopeRatio();
    const noseX = state.mode === 'warm' ? w * 0.62 : state.mode === 'stat' ? w * 0.5 : w * 0.38;
    const advance = (t * state.speed * 0.15) % (w * 0.25);
    const frontX = state.mode === 'stat' ? noseX : (state.mode === 'warm' ? noseX - advance * 0.3 : noseX + advance * 0.5);
    const steep = (ground - 50) / (ratio * 0.35);
    const tipY = ground;
    const topX = state.mode === 'warm' ? frontX + steep * 2.2 : frontX - steep * 2.2;

    // cold air wedge
    ctx.beginPath();
    if (state.mode === 'warm') {
      ctx.moveTo(0, ground); ctx.lineTo(frontX, ground); ctx.lineTo(Math.min(w, topX + 80), 50); ctx.lineTo(0, 50);
    } else if (state.mode === 'occ') {
      ctx.moveTo(0, ground); ctx.lineTo(w, ground); ctx.lineTo(w, ground - 40); ctx.lineTo(frontX, ground - 90); ctx.lineTo(0, ground - 50);
    } else {
      ctx.moveTo(0, ground); ctx.lineTo(frontX, ground); ctx.lineTo(Math.max(0, topX), 55); ctx.lineTo(0, 55);
    }
    ctx.closePath();
    const cg = ctx.createLinearGradient(0, 50, 0, ground);
    cg.addColorStop(0, 'rgba(56,189,248,0.15)'); cg.addColorStop(1, 'rgba(56,189,248,0.38)');
    ctx.fillStyle = cg; ctx.fill();
    U().label(ctx, '冷气团', 56, ground - 24, '#7dd3fc');

    // warm air
    ctx.fillStyle = 'rgba(248,113,113,0.12)';
    ctx.fillRect(state.mode === 'warm' ? 0 : frontX - 10, 40, w, ground - 40);
    U().label(ctx, '暖气团', w - 90, 70, '#fca5a5');

    // front line
    ctx.strokeStyle = state.mode === 'warm' ? '#f87171' : state.mode === 'stat' ? '#c084fc' : '#38bdf8';
    ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(frontX, tipY);
    ctx.lineTo(state.mode === 'warm' ? frontX + steep * 2 : frontX - steep * 2, 55);
    ctx.stroke();

    // symbols along front
    for (let i = 0; i < 5; i++) {
      const yy = ground - 20 - i * 36;
      const xx = state.mode === 'warm' ? frontX + (ground - yy) * 0.55 : frontX - (ground - yy) * 0.55;
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath();
      if (state.mode === 'warm') ctx.arc(xx, yy, 5, Math.PI, 0);
      else if (state.mode === 'stat') { if (i % 2) ctx.arc(xx, yy, 5, Math.PI, 0); else { ctx.moveTo(xx, yy - 6); ctx.lineTo(xx - 5, yy + 4); ctx.lineTo(xx + 5, yy + 4); } }
      else { ctx.moveTo(xx, yy - 6); ctx.lineTo(xx - 5, yy + 4); ctx.lineTo(xx + 5, yy + 4); }
      ctx.fill();
    }

    // uplift trajectory & clouds
    const lift = 0.4 + state.moisture / 120 + state.dT / 40;
    const cb = state.mode === 'cold' && state.speed > 45 && state.moisture > 55;
    const rainX0 = state.mode === 'warm' ? frontX - 180 : state.mode === 'stat' ? frontX - 100 : frontX - 40;
    const rainX1 = state.mode === 'warm' ? frontX - 20 : state.mode === 'stat' ? frontX + 100 : frontX + 130;

    // cloud morph
    function cloud(x, y, rw, rh, col) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - rw * 0.5, y + 4, rw * 0.55, rh * 0.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + rw * 0.45, y + 2, rw * 0.5, rh * 0.65, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (cb) {
      // cumulonimbus anvil
      cloud(frontX + 30, 110, 36, 50, 'rgba(226,232,240,0.85)');
      ctx.fillStyle = 'rgba(226,232,240,0.75)';
      ctx.beginPath(); ctx.moveTo(frontX - 10, 70); ctx.quadraticCurveTo(frontX + 80, 40, frontX + 160, 65); ctx.quadraticCurveTo(frontX + 80, 55, frontX - 10, 70); ctx.fill();
      U().label(ctx, '积雨云铁砧', frontX + 70, 36, '#eab866');
      // lightning
      if (Math.sin(t * 8) > 0.92) {
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(frontX + 30, 140); ctx.lineTo(frontX + 18, 190); ctx.lineTo(frontX + 34, 200); ctx.lineTo(frontX + 22, ground - 10); ctx.stroke();
      }
    } else {
      cloud(frontX - 40, 100, 70, 22, 'rgba(203,213,225,0.7)');
      cloud(frontX + 50, 130, 60, 18, 'rgba(148,163,184,0.65)');
      U().label(ctx, state.mode === 'warm' ? '雨层云 / 高层云' : '层状云系', frontX - 20, 78, '#cbd5e1');
    }

    // rain
    const inten = (state.moisture / 100) * (0.5 + state.dT / 30) * (cb ? 1.6 : 1);
    ctx.strokeStyle = 'rgba(125,211,252,' + U().clamp(0.25 + inten * 0.35, 0.2, 0.85) + ')';
    ctx.lineWidth = 1;
    for (let i = 0; i < 40 * inten; i++) {
      const rx = rainX0 + Math.random() * (rainX1 - rainX0);
      const ry = 160 + Math.random() * (ground - 180);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 1, ry + 8); ctx.stroke();
    }
    U().label(ctx, state.mode === 'warm' ? '雨区：锋前' : state.mode === 'stat' ? '雨区：滞留两侧' : '雨区：锋后', rainX0, ground - 8, '#7dd3fc');

    // airflow arrows
    U().arrow(ctx, frontX + 120, ground - 30, frontX + 40, ground - 120, '#fca5a5');
    U().label(ctx, '暖湿抬升', frontX + 70, ground - 130, '#fca5a5');
    if (state.mode !== 'warm') U().arrow(ctx, 80, ground - 20, frontX - 20, ground - 20, '#7dd3fc');

    // gust front
    if (cb) {
      ctx.strokeStyle = 'rgba(251,191,36,0.8)'; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(frontX + 90, ground); ctx.quadraticCurveTo(frontX + 120, ground - 25, frontX + 160, ground); ctx.stroke();
      ctx.setLineDash([]); U().label(ctx, '阵风锋', frontX + 120, ground - 30, '#fbbf24');
    }

    U().label(ctx, '锋面坡度约 1/' + ratio, w - 150, 24, '#eab866');
    U().label(ctx, weatherJudge(), w / 2 - 80, 24, '#38bdf8');

    const wSpeed = U().clamp((state.moisture / 100) * (state.dT / 10) * (cb ? 12 : 4), 0.5, 40);
    const up = (state.speed / 40) * (state.dT / 10) * lift;
    if (global._frontTel) U().telemetry(global._frontTel, [
      { k: '锋面坡度比', v: '1 / ' + ratio },
      { k: '垂直上升速度', v: up.toFixed(1) + ' m/s' },
      { k: '降水强度', v: (inten * 8).toFixed(1) + ' mm/h' },
      { k: '当前天气判别', v: weatherJudge() }
    ]);
  }

  function loop() { draw(); anim = requestAnimationFrame(loop); }

  global.WXLabs = global.WXLabs || {};
  global.WXLabs.fronts = {
    id: 'fronts', title: '锋面系统与天气演变',
    mount(root) {
      root.innerHTML = '<div class="panel glass"><div class="panel-h"><h2>锋面系统与天气演变</h2><span class="hint">拖动参数，观察冷暖楔与云雨形态实时变化</span></div>' +
        '<div class="mode-row" id="f-mode"></div><div class="preset-row" id="f-preset"></div>' +
        '<div class="lab-grid"><div><div class="canvas-wrap"><canvas id="f-cv"></canvas></div><div class="telemetry" id="f-tel"></div></div>' +
        '<div class="controls" id="f-ctrl"></div></div><div class="cards" id="f-cards"></div></div>';
      canvas = root.querySelector('#f-cv');
      global._frontTel = root.querySelector('#f-tel');
      const ctrl = root.querySelector('#f-ctrl');
      U().makeButtons(root.querySelector('#f-mode'), [
        { label: '冷锋', mode: 'cold' }, { label: '暖锋', mode: 'warm' },
        { label: '准静止锋', mode: 'stat' }, { label: '锢囚锋', mode: 'occ' }
      ], (it) => { state.mode = it.mode; if (WXSound) WXSound.playModule(); }, 0);
      U().makeButtons(root.querySelector('#f-preset'), [
        { label: '寒潮暴雪快行冷锋', s: { mode: 'cold', speed: 70, dT: 20, moisture: 85, slopeCtrl: 20 } },
        { label: '春雨绵绵暖锋', s: { mode: 'warm', speed: 25, dT: 8, moisture: 80, slopeCtrl: 60 } },
        { label: '江淮梅雨准静止锋', s: { mode: 'stat', speed: 12, dT: 6, moisture: 90, slopeCtrl: 80 } },
        { label: '温带气旋锢囚', s: { mode: 'occ', speed: 35, dT: 14, moisture: 75, slopeCtrl: 45 } }
      ], (it) => { Object.assign(state, it.s); syncSliders(); });
      const sliders = [
        U().makeSlider(ctrl, { key: 'speed', label: '冷气团移速', min: 10, max: 80, value: 40, unit: ' km/h' }, v => state.speed = v),
        U().makeSlider(ctrl, { key: 'dT', label: '冷暖温差 ΔT', min: 2, max: 24, value: 12, unit: ' °C' }, v => state.dT = v),
        U().makeSlider(ctrl, { key: 'moisture', label: '暖气团水汽含量', min: 20, max: 100, value: 70, unit: '%' }, v => state.moisture = v),
        U().makeSlider(ctrl, { key: 'slopeCtrl', label: '锋面坡度 / 地形阻挡', min: 0, max: 100, value: 40, unit: '%' }, v => state.slopeCtrl = v)
      ];
      function syncSliders() { sliders[0].set(state.speed); sliders[1].set(state.dT); sliders[2].set(state.moisture); sliders[3].set(state.slopeCtrl); }
      canvas.addEventListener('pointerdown', () => { if (WXSound) WXSound.playCanvas(state.speed > 55 ? 'thunder' : 'rain'); });
      global.WXApp.renderCards(root.querySelector('#f-cards'), 'fronts');
      cancelAnimationFrame(anim); loop();
    },
    unmount() { cancelAnimationFrame(anim); }
  };
})(window);

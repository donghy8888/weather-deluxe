/* Lab 1: 锋面系统 — museum-grade cross-section */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;
  let state = { mode: 'cold', speed: 40, dT: 12, moisture: 70, slopeCtrl: 40 };
  let canvas, anim = 0, t = 0;
  const stream = [];

  function ensureStream(n) {
    while (stream.length < n) stream.push({ x: Math.random(), y: Math.random(), p: Math.random() });
    while (stream.length > n) stream.pop();
  }

  function slopeRatio() {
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
    t += 0.016 + state.speed / 900;
    const ground = h * 0.78;
    const tropY = 18;
    // sky gradient: deeper blue when cold, warmer amber-violet when large ΔT
    const sky = ctx.createLinearGradient(0, 0, 0, ground);
    const warmBias = state.dT / 24;
    sky.addColorStop(0, 'rgb(' + Math.round(8 + warmBias * 30) + ',' + Math.round(18 + (1 - warmBias) * 20) + ',' + Math.round(42 + warmBias * 10) + ')');
    sky.addColorStop(0.5, '#0a162c');
    sky.addColorStop(1, '#0c1a30');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, ground);

    // tropopause
    ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(234,184,102,0.55)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(52, tropY); ctx.lineTo(w - 8, tropY); ctx.stroke();
    ctx.setLineDash([]);
    U().label(ctx, '对流层顶', w - 58, tropY + 11, '#eab866', 10);

    // altitude grid — leave left pad so labels aren't clipped
    const leftPad = 42;
    for (let i = 0; i < 5; i++) {
      const y = ground - i * (ground - tropY - 8) / 4;
      ctx.strokeStyle = 'rgba(155,176,208,0.22)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(leftPad, y); ctx.lineTo(w - 6, y); ctx.stroke();
      U().label(ctx, (i * 2) + ' km', 6, y + 3, '#9bb0d0', 10);
    }

    // mountain / terrain barrier from slopeCtrl
    const mH = state.slopeCtrl / 100 * (ground - tropY - 30) * 0.85;
    if (mH > 8) {
      const mx = state.mode === 'warm' ? w * 0.18 : w * 0.78;
      ctx.fillStyle = '#243044';
      ctx.beginPath();
      ctx.moveTo(mx - 55, ground);
      ctx.lineTo(mx - 18, ground - mH * 0.55);
      ctx.lineTo(mx, ground - mH);
      ctx.lineTo(mx + 22, ground - mH * 0.62);
      ctx.lineTo(mx + 58, ground);
      ctx.closePath(); ctx.fill();
      // snow cap if cold
      if (state.dT > 10) {
        ctx.fillStyle = 'rgba(226,232,240,0.75)';
        ctx.beginPath();
        ctx.moveTo(mx - 8, ground - mH * 0.72);
        ctx.lineTo(mx, ground - mH);
        ctx.lineTo(mx + 10, ground - mH * 0.72);
        ctx.closePath(); ctx.fill();
      }
      U().label(ctx, '地形阻挡', mx - 22, ground - mH - 6, '#cbd5e1', 10);
    }

    // ground strip with hills/trees/radar
    const gnd = ctx.createLinearGradient(0, ground, 0, h);
    gnd.addColorStop(0, '#1a2740'); gnd.addColorStop(1, '#0f172a');
    ctx.fillStyle = gnd; ctx.fillRect(0, ground, w, h - ground);
    // subtle hills
    ctx.fillStyle = '#223049';
    ctx.beginPath(); ctx.moveTo(0, ground);
    for (let x = 0; x <= w; x += 18) ctx.lineTo(x, ground - 3 - Math.sin(x * 0.04 + t) * 2);
    ctx.lineTo(w, ground); ctx.closePath(); ctx.fill();
    // trees
    for (let i = 0; i < 7; i++) {
      const tx = 60 + i * (w - 100) / 7;
      ctx.fillStyle = '#14532d';
      ctx.fillRect(tx - 1, ground - 10, 2, 10);
      ctx.beginPath(); ctx.moveTo(tx, ground - 22); ctx.lineTo(tx - 6, ground - 10); ctx.lineTo(tx + 6, ground - 10); ctx.fill();
    }
    // radar dome
    const rx = w * 0.12;
    ctx.fillStyle = '#334155'; ctx.fillRect(rx - 3, ground - 14, 6, 14);
    ctx.beginPath(); ctx.arc(rx, ground - 16, 7, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(56,189,248,0.35)'; ctx.beginPath();
    ctx.arc(rx, ground - 16, 11 + (t * 8) % 10, 0, Math.PI * 2); ctx.stroke();

    const ratio = slopeRatio();
    const advance = (t * state.speed * 0.18) % (w * 0.22);
    const noseX = state.mode === 'warm' ? w * 0.58 : state.mode === 'stat' ? w * 0.5 : w * 0.36;
    const frontX = state.mode === 'stat' ? noseX : (state.mode === 'warm' ? noseX - advance * 0.25 : noseX + advance * 0.45);
    const steep = (ground - tropY - 20) / (ratio * 0.32);

    // cold / warm air masses — contrast scales with ΔT
    const coldA = 0.18 + state.dT / 50;
    const warmA = 0.10 + state.dT / 70;
    ctx.beginPath();
    if (state.mode === 'warm') {
      ctx.moveTo(0, ground); ctx.lineTo(frontX, ground); ctx.lineTo(Math.min(w, frontX + steep * 2.4), tropY + 8); ctx.lineTo(0, tropY + 8);
    } else if (state.mode === 'occ') {
      ctx.moveTo(0, ground); ctx.lineTo(w, ground); ctx.lineTo(w, ground - 28); ctx.lineTo(frontX, ground - 70 - state.dT); ctx.lineTo(0, ground - 40);
    } else {
      ctx.moveTo(0, ground); ctx.lineTo(frontX, ground); ctx.lineTo(Math.max(leftPad, frontX - steep * 2.2), tropY + 10); ctx.lineTo(0, tropY + 10);
    }
    ctx.closePath();
    const cg = ctx.createLinearGradient(0, tropY, 0, ground);
    cg.addColorStop(0, 'rgba(56,189,248,' + (coldA * 0.55) + ')');
    cg.addColorStop(1, 'rgba(14,116,144,' + coldA + ')');
    ctx.fillStyle = cg; ctx.fill();
    U().label(ctx, '冷气团', leftPad + 8, ground - 14, '#7dd3fc', 11);

    const warmX0 = state.mode === 'warm' ? 0 : frontX - 8;
    const wg = ctx.createLinearGradient(0, tropY, 0, ground);
    wg.addColorStop(0, 'rgba(251,146,60,' + (warmA * 0.5) + ')');
    wg.addColorStop(1, 'rgba(248,113,113,' + warmA + ')');
    ctx.fillStyle = wg;
    ctx.fillRect(warmX0, tropY + 6, w - warmX0, ground - tropY - 6);
    U().label(ctx, '暖气团', w - 54, tropY + 22, '#fca5a5', 11);

    // frontal boundary
    const fCol = state.mode === 'warm' ? '#f87171' : state.mode === 'stat' ? '#c084fc' : '#38bdf8';
    ctx.strokeStyle = fCol; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(frontX, ground);
    const topFX = state.mode === 'warm' ? frontX + steep * 2.2 : frontX - steep * 2.2;
    ctx.lineTo(U().clamp(topFX, leftPad, w - 8), tropY + 12);
    ctx.stroke();

    // front symbols
    for (let i = 0; i < 6; i++) {
      const yy = ground - 14 - i * Math.min(28, (ground - tropY - 30) / 6);
      const xx = state.mode === 'warm' ? frontX + (ground - yy) * 0.5 : frontX - (ground - yy) * 0.5;
      if (xx < leftPad || xx > w - 8) continue;
      ctx.fillStyle = fCol;
      ctx.beginPath();
      if (state.mode === 'warm') ctx.arc(xx, yy, 4.5, Math.PI, 0);
      else if (state.mode === 'stat') {
        if (i % 2) ctx.arc(xx, yy, 4.5, Math.PI, 0);
        else { ctx.moveTo(xx, yy - 5); ctx.lineTo(xx - 4.5, yy + 3.5); ctx.lineTo(xx + 4.5, yy + 3.5); }
      } else { ctx.moveTo(xx, yy - 5); ctx.lineTo(xx - 4.5, yy + 3.5); ctx.lineTo(xx + 4.5, yy + 3.5); }
      ctx.fill();
    }

    // animated streamlines — speed controls velocity
    const nStream = 18 + Math.floor(state.speed / 6);
    ensureStream(nStream);
    const spd = 0.004 + state.speed / 6000;
    for (const s of stream) {
      s.x += spd * (state.mode === 'warm' ? -0.6 : 1);
      s.y += Math.sin(s.p + t * 2) * 0.002;
      if (s.x > 1) s.x = 0; if (s.x < 0) s.x = 1;
      const sx = leftPad + s.x * (w - leftPad - 10);
      const sy = tropY + 20 + s.y * (ground - tropY - 40);
      // cold vs warm coloring by side of front
      const onCold = state.mode === 'warm' ? sx < frontX : sx < frontX;
      ctx.strokeStyle = onCold ? 'rgba(125,211,252,0.55)' : 'rgba(252,165,165,0.5)';
      ctx.lineWidth = 1.2;
      const dx = (state.mode === 'warm' ? -10 : 10) * (0.6 + state.speed / 100);
      const dy = onCold ? -2 : -8 - state.dT * 0.3;
      U().arrow(ctx, sx, sy, sx + dx, sy + dy, ctx.strokeStyle, 1.1);
    }

    // clouds — moisture density + ΔT height
    const dens = state.moisture / 100;
    const cb = state.mode === 'cold' && state.speed > 48 && state.moisture > 52 && state.dT > 10;
    const cloudTop = tropY + 8 + (1 - dens) * 30 - state.dT * 0.8;
    const rainX0 = state.mode === 'warm' ? frontX - 160 : state.mode === 'stat' ? frontX - 90 : frontX - 30;
    const rainX1 = state.mode === 'warm' ? frontX - 10 : state.mode === 'stat' ? frontX + 90 : frontX + 120 + state.speed;

    if (cb) {
      // towering Cb with anvil to tropopause
      const bx = frontX + 20;
      const baseY = ground - 20 - dens * 20;
      const topY = Math.max(tropY + 6, cloudTop);
      U().cloudBlob(ctx, bx, (baseY + topY) / 2, 28 + dens * 18, (baseY - topY) / 2.2, 'rgba(226,232,240,' + (0.55 + dens * 0.35) + ')');
      // anvil
      ctx.fillStyle = 'rgba(226,232,240,' + (0.5 + dens * 0.35) + ')';
      ctx.beginPath();
      ctx.moveTo(bx - 20, topY + 16);
      ctx.quadraticCurveTo(bx + 40, tropY + 2, bx + 110 + state.dT * 2, topY + 14);
      ctx.quadraticCurveTo(bx + 40, topY + 8, bx - 20, topY + 16);
      ctx.fill();
      U().label(ctx, '积雨云铁砧', bx + 40, tropY + 14, '#eab866', 10);
      // lightning when high ΔT
      if (state.dT > 14 && Math.sin(t * 10 + state.dT) > 0.88) {
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 1.8;
        ctx.beginPath();
        let lx = bx, ly = topY + 30;
        ctx.moveTo(lx, ly);
        while (ly < ground - 8) {
          lx += (Math.random() - 0.5) * 18; ly += 14 + Math.random() * 10;
          ctx.lineTo(lx, ly);
        }
        ctx.stroke();
      }
      // hail streaks at very high ΔT
      if (state.dT > 18) {
        ctx.fillStyle = 'rgba(226,232,240,0.8)';
        for (let i = 0; i < 10; i++) {
          ctx.beginPath();
          ctx.arc(bx - 10 + Math.random() * 40, topY + 40 + Math.random() * (ground - topY - 50), 1.5 + Math.random(), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // gust front roll cloud pushed by speed
      const gf = frontX + 60 + state.speed * 0.8;
      ctx.fillStyle = 'rgba(148,163,184,0.55)';
      U().cloudBlob(ctx, gf, ground - 18, 28, 10, 'rgba(148,163,184,0.6)');
      ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(251,191,36,0.8)';
      ctx.beginPath(); ctx.moveTo(gf - 20, ground); ctx.quadraticCurveTo(gf, ground - 16, gf + 30, ground); ctx.stroke();
      ctx.setLineDash([]);
      U().label(ctx, '阵风锋', gf - 10, ground - 28, '#fbbf24', 10);
    } else {
      // layered stratus / nimbostratus — opacity from moisture
      const layers = 2 + Math.floor(dens * 3);
      for (let i = 0; i < layers; i++) {
        U().cloudBlob(ctx, frontX - 30 + i * 36, 55 + i * 18 + (1 - dens) * 20, 50 + dens * 30, 10 + dens * 8,
          'rgba(' + (180 - i * 20) + ',' + (190 - i * 15) + ',' + (210 - i * 10) + ',' + (0.25 + dens * 0.45) + ')');
      }
      U().label(ctx, state.mode === 'warm' ? '雨层云/高层云' : '层状云系', frontX - 20, 48, '#cbd5e1', 10);
    }

    // precipitation — density & slant from moisture & speed
    const inten = dens * (0.45 + state.dT / 28) * (cb ? 1.7 : 1);
    const nDrop = Math.floor(12 + inten * 55);
    const slant = state.speed / 25;
    const isSnow = state.dT > 16 && state.mode === 'cold';
    for (let i = 0; i < nDrop; i++) {
      const rx = rainX0 + Math.random() * Math.max(20, rainX1 - rainX0);
      const ry = 70 + Math.random() * (ground - 90);
      if (isSnow) {
        ctx.strokeStyle = 'rgba(226,232,240,0.75)'; ctx.lineWidth = 1;
        const a = t + i;
        ctx.beginPath();
        ctx.moveTo(rx - 2, ry); ctx.lineTo(rx + 2, ry);
        ctx.moveTo(rx, ry - 2); ctx.lineTo(rx, ry + 2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(125,211,252,' + U().clamp(0.25 + inten * 0.4, 0.2, 0.9) + ')';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - slant, ry + 7 + dens * 3); ctx.stroke();
      }
    }
    // ground puddles / mist when moist
    if (dens > 0.55) {
      ctx.fillStyle = 'rgba(56,189,248,' + (dens - 0.5) * 0.35 + ')';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(rainX0 + 20 + i * 22, ground + 4, 10 + dens * 8, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (dens > 0.8) {
        ctx.fillStyle = 'rgba(226,232,240,' + (dens - 0.75) + ')';
        ctx.fillRect(rainX0, ground - 12, Math.max(40, rainX1 - rainX0), 12);
      }
    }
    U().label(ctx, state.mode === 'warm' ? '雨区：锋前' : state.mode === 'stat' ? '雨区：滞留两侧' : (isSnow ? '雪区：锋后' : '雨区：锋后'),
      Math.max(leftPad, rainX0), ground - 4, '#7dd3fc', 10);

    U().label(ctx, '锋面坡度约 1/' + ratio, w - 108, 12, '#eab866', 10);
    U().label(ctx, weatherJudge(), leftPad, 12, '#38bdf8', 10);

    const up = (state.speed / 40) * (state.dT / 10) * (0.4 + dens);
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

/* Lab 8: 天气图识图 — detailed isobars, fronts, wind barbs */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;
  let state = { grad: 50, dp: 20, lat: 35, friction: 40 };
  let canvas, anim = 0, t = 0, selected = null;
  const features = [
    { id: 'H', x: 0.22, y: 0.35, label: 'H 高压' },
    { id: 'L', x: 0.62, y: 0.55, label: 'L 低压' },
    { id: 'cold', x: 0.48, y: 0.62, label: '冷锋' },
    { id: 'warm', x: 0.72, y: 0.48, label: '暖锋' },
    { id: 'stat', x: 0.40, y: 0.78, label: '准静止锋' },
    { id: 'trough', x: 0.55, y: 0.32, label: '槽线' },
    { id: 'ridge', x: 0.28, y: 0.22, label: '脊线' }
  ];

  function drawBarb(ctx, x, y, speed, dir) {
    const rad = (dir - 90) * Math.PI / 180;
    const len = 20;
    const x2 = x + Math.cos(rad) * len;
    const y2 = y + Math.sin(rad) * len;
    ctx.strokeStyle = '#e2e8f0'; ctx.fillStyle = '#e2e8f0'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
    let rem = Math.round(speed / 2) * 2;
    let pos = 0;
    while (rem >= 20) {
      const px = x2 - Math.cos(rad) * pos, py = y2 - Math.sin(rad) * pos;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - Math.cos(rad - 1.05) * 9, py - Math.sin(rad - 1.05) * 9);
      ctx.lineTo(px - Math.cos(rad) * 5, py - Math.sin(rad) * 5);
      ctx.closePath(); ctx.fill();
      rem -= 20; pos += 6;
    }
    while (rem >= 4) {
      const px = x2 - Math.cos(rad) * pos, py = y2 - Math.sin(rad) * pos;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - Math.cos(rad - 1.15) * 9, py - Math.sin(rad - 1.15) * 9);
      ctx.stroke();
      rem -= 4; pos += 4.5;
    }
    if (rem >= 2) {
      const px = x2 - Math.cos(rad) * pos, py = y2 - Math.sin(rad) * pos;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - Math.cos(rad - 1.15) * 5, py - Math.sin(rad - 1.15) * 5);
      ctx.stroke();
    }
  }

  function draw() {
    if (!canvas) return;
    const { ctx, w, h } = U().fitCanvas(canvas);
    U().drawPanelBg(ctx, w, h);
    t += 0.01;

    // Real East Asia coastlines (Natural Earth via WXCoast), equirectangular [105–145E, 15–45N]
    (function drawRealCoast() {
      const coast = global.WXCoast;
      if (!coast || !coast.LAND) return;
      const lon0 = 105, lon1 = 145, lat0 = 15, lat1 = 45;
      const toXY = (lon, lat) => [
        ((lon - lon0) / (lon1 - lon0)) * w,
        ((lat1 - lat) / (lat1 - lat0)) * h
      ];
      ctx.fillStyle = 'rgba(22,78,62,0.45)';
      ctx.strokeStyle = 'rgba(110,231,183,0.45)';
      ctx.lineWidth = 1;
      for (const ring of coast.LAND) {
        let any = false;
        for (let i = 0; i < ring.length; i++) {
          const lon = ring[i][0], lat = ring[i][1];
          if (lon >= lon0 - 1 && lon <= lon1 + 1 && lat >= lat0 - 1 && lat <= lat1 + 1) { any = true; break; }
        }
        if (!any) continue;
        ctx.beginPath();
        for (let i = 0; i < ring.length; i++) {
          const p = toXY(ring[i][0], ring[i][1]);
          if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      U().label(ctx, '中国大陆', w * 0.28, h * 0.42, '#86efac', 9);
      U().label(ctx, '日本', w * 0.82, h * 0.28, '#86efac', 8);
      U().label(ctx, '朝鲜半岛', w * 0.62, h * 0.30, '#86efac', 8);
    })();

    const Hx = w * 0.22, Hy = h * 0.35, Lx = w * 0.62, Ly = h * 0.55;
    // spacing from gradient strength
    const spacing = U().lerp(32, 8, state.grad / 100);
    const rings = 3 + Math.floor(state.dp / 10);
    const hP = 1020 + state.dp / 2;
    const lP = 1000 - state.dp / 2;

    // gradient shading between H and L
    const shade = ctx.createLinearGradient(Hx, Hy, Lx, Ly);
    shade.addColorStop(0, 'rgba(248,113,113,0.08)');
    shade.addColorStop(1, 'rgba(56,189,248,0.12)');
    ctx.fillStyle = shade; ctx.fillRect(0, 0, w, h);

    ctx.lineWidth = 1.2;
    for (let i = 1; i <= rings; i++) {
      ctx.strokeStyle = 'rgba(252,165,165,0.55)';
      ctx.beginPath(); ctx.ellipse(Hx, Hy, i * spacing * 1.05, i * spacing * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
      const pLabel = Math.round(hP - i * 4);
      U().label(ctx, String(pLabel), Hx + i * spacing * 0.7, Hy - 4, '#fca5a5', 8);

      ctx.strokeStyle = 'rgba(125,211,252,0.55)';
      ctx.beginPath(); ctx.ellipse(Lx, Ly, i * spacing * (0.9 + state.dp / 90), i * spacing * (0.72 + state.dp / 110), 0, 0, Math.PI * 2); ctx.stroke();
      U().label(ctx, String(Math.round(lP + i * 4)), Lx + i * spacing * 0.65, Ly - 4, '#7dd3fc', 8);
    }

    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = '#f87171'; ctx.fillText('H', Hx - 10, Hy + 10);
    ctx.fillStyle = '#38bdf8'; ctx.fillText('L', Lx - 10, Ly + 10);
    U().label(ctx, Math.round(hP) + ' hPa', Hx - 16, Hy + 24, '#fca5a5', 9);
    U().label(ctx, Math.round(lP) + ' hPa', Lx - 16, Ly + 24, '#7dd3fc', 9);

    // cold front
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(w * 0.42, h * 0.42); ctx.quadraticCurveTo(w * 0.4, h * 0.6, w * 0.55, h * 0.78); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const tt = i / 5, x = w * 0.42 + (w * 0.13) * tt, y = h * 0.42 + (h * 0.36) * tt;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 8); ctx.lineTo(x + 5, y + 8); ctx.fill();
    }
    // warm front
    ctx.strokeStyle = '#f87171';
    ctx.beginPath(); ctx.moveTo(Lx, Ly); ctx.quadraticCurveTo(w * 0.78, h * 0.48, w * 0.88, h * 0.32); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const x = Lx + 28 + i * 18, y = Ly - 8 - i * 10;
      ctx.fillStyle = '#f87171';
      ctx.beginPath(); ctx.arc(x, y, 4.5, Math.PI, 0); ctx.fill();
    }
    // stationary
    ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(w * 0.18, h * 0.78); ctx.lineTo(w * 0.52, h * 0.82); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const x = w * 0.22 + i * 28;
      ctx.fillStyle = '#c084fc';
      if (i % 2) { ctx.beginPath(); ctx.arc(x, h * 0.8, 4, Math.PI, 0); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(x, h * 0.8 - 5); ctx.lineTo(x - 4, h * 0.8 + 3); ctx.lineTo(x + 4, h * 0.8 + 3); ctx.fill(); }
    }
    // trough / ridge
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#eab866';
    ctx.beginPath(); ctx.moveTo(w * 0.48, h * 0.12); ctx.quadraticCurveTo(w * 0.56, h * 0.28, w * 0.5, h * 0.42); ctx.stroke();
    U().label(ctx, '槽线', w * 0.52, h * 0.26, '#eab866', 10);
    ctx.strokeStyle = '#34d399';
    ctx.beginPath(); ctx.moveTo(w * 0.1, h * 0.14); ctx.quadraticCurveTo(w * 0.22, h * 0.16, w * 0.28, h * 0.28); ctx.stroke();
    ctx.setLineDash([]);
    U().label(ctx, '脊线', w * 0.12, h * 0.12, '#34d399', 10);

    // wind barbs — speed from grad+dp, angle from lat (geostrophic) + friction cross-isobar
    const cor = state.lat / 90;
    const spd = 3 + state.grad / 4.5 + state.dp / 3.5;
    const fr = state.friction / 100;
    // around H: clockwise in NH, friction outward
    // around L: counterclockwise, friction inward
    const barbs = [
      { x: Hx + spacing * 2.1, y: Hy, dir: 0 + fr * 40 },
      { x: Hx, y: Hy + spacing * 2.1, dir: 90 + fr * 40 },
      { x: Hx - spacing * 2.1, y: Hy, dir: 180 + fr * 40 },
      { x: Hx, y: Hy - spacing * 2.1, dir: 270 + fr * 40 },
      { x: Lx + spacing * 2.2, y: Ly, dir: 180 - fr * 45 },
      { x: Lx, y: Ly - spacing * 2.1, dir: 90 - fr * 45 },
      { x: Lx - spacing * 2.1, y: Ly, dir: 0 - fr * 45 },
      { x: Lx, y: Ly + spacing * 2.0, dir: 270 - fr * 45 }
    ];
    // latitude rotates barbs toward parallel (more geostrophic)
    const geoBias = cor * 25;
    for (const b of barbs) {
      drawBarb(ctx, b.x, b.y, spd * (0.65 + cor), b.dir + (b.x < (Hx + Lx) / 2 ? geoBias * 0.2 : -geoBias * 0.2));
      // friction vector arrow inward/outward
      if (fr > 0.15) {
        const towardL = Math.hypot(b.x - Lx, b.y - Ly) < Math.hypot(b.x - Hx, b.y - Hy);
        const tx = towardL ? Lx : Hx;
        const ty = towardL ? Ly : Hy;
        const ang = Math.atan2(ty - b.y, tx - b.x);
        const sign = towardL ? 1 : -1; // inward to L, outward from H means away from H = sign for H is -1 toward H? 
        // outward from H: away from H; inward to L: toward L
        const sx = towardL ? 1 : -1;
        U().arrow(ctx, b.x, b.y, b.x + Math.cos(ang) * 12 * fr * sx, b.y + Math.sin(ang) * 12 * fr * sx, 'rgba(234,184,102,0.7)', 1);
      }
    }

    if (selected) {
      const f = features.find(x => x.id === selected);
      if (f) {
        ctx.strokeStyle = '#eab866'; ctx.lineWidth = 2;
        ctx.strokeRect(f.x * w - 28, f.y * h - 16, 86, 26);
        U().label(ctx, '已选：' + f.label, 10, h - 8, '#eab866', 10);
      }
    } else {
      U().label(ctx, '点击 H/L/锋面/槽脊/风羽 学习符号', 10, h - 8, '#9bb0d0', 10);
    }

    if (global._syTel) U().telemetry(global._syTel, [
      { k: '气压梯度', v: state.grad + '%' },
      { k: '中心气压差', v: String(state.dp) },
      { k: '风力示意', v: spd.toFixed(0) + ' m/s 级' },
      { k: '摩擦交角', v: (fr * 40).toFixed(0) + '°' }
    ]);
  }
  function loop() { draw(); anim = requestAnimationFrame(loop); }

  function renderSearch(root) {
    const q = root.querySelector('#enc-q').value;
    const mod = root.querySelector('#enc-mod').value;
    const list = global.WXEnc.search(q, mod);
    const host = root.querySelector('#enc-results');
    host.innerHTML = '';
    list.forEach(item => {
      const c = document.createElement('div');
      c.className = 'card';
      c.innerHTML = '<span class="tag">' + item.tag + '</span><h3>' + item.title + '</h3><p class="sum">' + item.sum + '</p><div class="body">' + item.body + '</div>';
      c.addEventListener('click', () => { c.classList.toggle('open'); if (WXSound) WXSound.playCard(); });
      host.appendChild(c);
    });
  }
  function renderFlip(root) {
    const host = root.querySelector('#flip-grid');
    host.innerHTML = '';
    global.WXEnc.flash.forEach((f, i) => {
      const el = document.createElement('div');
      el.className = 'flip';
      el.innerHTML = '<div class="flip-inner"><div class="flip-face flip-front"><div class="tag">速记 ' + (i + 1) + '</div><h3 style="margin:8px 0 0;font-size:.92rem;color:#eab866">' + f.q + '</h3></div>' +
        '<div class="flip-face flip-back">' + f.a + '</div></div>';
      el.addEventListener('click', () => { el.classList.toggle('flipped'); if (WXSound) WXSound.playCard(); });
      host.appendChild(el);
    });
  }

  global.WXLabs = global.WXLabs || {};
  global.WXLabs.synoptic = {
    id: 'synoptic', title: '天气图与百科',
    mount(root) {
      root.innerHTML = '<div class="panel glass"><div class="panel-h"><h2>天气图识图与全站气象百科检索</h2><span class="hint">互动天气图 + 搜索百科 + 解压翻卡速记</span></div>' +
        '<div class="preset-row" id="s-preset"></div>' +
        '<div class="lab-grid"><div><div class="canvas-wrap"><canvas id="s-cv"></canvas></div><div class="telemetry" id="s-tel"></div></div>' +
        '<div class="controls" id="s-ctrl"></div></div>' +
        '<h2 style="margin:18px 0 10px;color:#eab866;font-size:1.05rem">全站百科检索</h2>' +
        '<div class="searchbar"><input id="enc-q" placeholder="搜索：锋面、台风眼、贝吉龙、日晕…"><select id="enc-mod" class="chip">' +
        '<option value="all">全部模块</option><option value="fronts">锋面</option><option value="typhoon">台风</option><option value="precip">降水</option>' +
        '<option value="clouds">云</option><option value="convection">强对流</option><option value="circulation">环流</option><option value="fogoptics">雾光学</option><option value="synoptic">识图</option></select>' +
        '<button class="btn gold" type="button" id="enc-go">检索</button></div>' +
        '<div class="cards" id="enc-results"></div>' +
        '<h2 style="margin:18px 0 10px;color:#eab866;font-size:1.05rem">解压翻卡速记</h2>' +
        '<div class="flip-grid" id="flip-grid"></div></div>';
      canvas = root.querySelector('#s-cv'); global._syTel = root.querySelector('#s-tel');
      const ctrl = root.querySelector('#s-ctrl');
      U().makeButtons(root.querySelector('#s-preset'), [
        { label: '强梯度大风', s: { grad: 90, dp: 30, lat: 45, friction: 20 } },
        { label: '弱梯度静稳', s: { grad: 15, dp: 8, lat: 30, friction: 60 } },
        { label: '高纬地转', s: { grad: 55, dp: 22, lat: 60, friction: 15 } },
        { label: '强摩擦边界层', s: { grad: 60, dp: 18, lat: 25, friction: 90 } }
      ], it => { Object.assign(state, it.s); sync(); });
      const S = [
        U().makeSlider(ctrl, { label: '气压梯度强度', min: 0, max: 100, value: 50, unit: '%' }, v => state.grad = v),
        U().makeSlider(ctrl, { label: '中心气压差', min: 0, max: 40, value: 20, unit: '' }, v => state.dp = v),
        U().makeSlider(ctrl, { label: '纬度 / 地转偏向', min: 5, max: 70, value: 35, unit: ' °' }, v => state.lat = v),
        U().makeSlider(ctrl, { label: '地面摩擦', min: 0, max: 100, value: 40, unit: '%' }, v => state.friction = v)
      ];
      function sync() { S[0].set(state.grad); S[1].set(state.dp); S[2].set(state.lat); S[3].set(state.friction); }
      canvas.addEventListener('pointerdown', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        let best = null, bd = 1;
        features.forEach(f => { const d = Math.hypot(f.x - x, f.y - y); if (d < bd) { bd = d; best = f; } });
        if (best && bd < 0.12) {
          selected = best.id;
          if (WXSound) WXSound.playCard();
          root.querySelector('#enc-q').value = best.label.replace(/H |L /, '');
          renderSearch(root);
        } else if (WXSound) WXSound.playClick();
      });
      root.querySelector('#enc-go').addEventListener('click', () => { if (WXSound) WXSound.playClick(); renderSearch(root); });
      root.querySelector('#enc-q').addEventListener('input', () => renderSearch(root));
      root.querySelector('#enc-mod').addEventListener('change', () => { if (WXSound) WXSound.playClick(); renderSearch(root); });
      renderSearch(root); renderFlip(root);
      cancelAnimationFrame(anim); loop();
    },
    unmount() { cancelAnimationFrame(anim); }
  };
})(window);

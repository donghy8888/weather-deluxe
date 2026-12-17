/* Main app shell */
(function (global) {
  'use strict';
  const MODULES = [
    { id: 'fronts', ico: '❄️', t: '锋面系统', s: '冷暖静锢形态实验室' },
    { id: 'typhoon', ico: '🌀', t: '台风气旋', s: '眼墙·螺旋·登陆' },
    { id: 'precip', ico: '🌧️', t: '降水相态', s: '机制与雨雪雹冻雨' },
    { id: 'clouds', ico: '☁️', t: '十属云彩', s: '层结与 LCL' },
    { id: 'convection', ico: '⚡', t: '强对流', s: '雷暴龙卷下击暴流' },
    { id: 'circulation', ico: '🌍', t: '行星环流', s: '季风与 ENSO' },
    { id: 'fogoptics', ico: '🌈', t: '雾霾光学', s: '能见度与光象' },
    { id: 'synoptic', ico: '🗺️', t: '天气图百科', s: '识图检索翻卡' }
  ];
  let current = null;

  function renderCards(host, mod) {
    if (!host || !global.WXEnc) return;
    host.innerHTML = '';
    global.WXEnc.byMod(mod).forEach(item => {
      const c = document.createElement('div');
      c.className = 'card';
      c.innerHTML = '<span class="tag">' + item.tag + '</span><h3>' + item.title + '</h3><p class="sum">' + item.sum + '</p><div class="body">' + item.body + '</div>';
      c.addEventListener('click', (e) => {
        c.classList.toggle('open');
        if (global.WXSound) WXSound.playCard();
        if (global.WXUtil) WXUtil.ripple(e);
      });
      host.appendChild(c);
    });
  }

  function switchModule(id) {
    const lab = global.WXLabs && global.WXLabs[id];
    if (!lab) return;
    if (current && global.WXLabs[current] && global.WXLabs[current].unmount) {
      global.WXLabs[current].unmount();
    }
    current = id;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.id === id));
    const main = document.getElementById('main');
    main.innerHTML = '';
    lab.mount(main);
    if (global.WXAmbient) WXAmbient.setMode(id);
    if (global.WXSound) WXSound.playModule();
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
  }

  function buildNav() {
    const nav = document.getElementById('nav');
    nav.innerHTML = '';
    MODULES.forEach((m, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'nav-btn' + (i === 0 ? ' active' : '');
      b.dataset.id = m.id;
      b.innerHTML = '<span class="ico">' + m.ico + '</span><span class="t">' + m.t + '</span><span class="s">' + m.s + '</span>';
      b.addEventListener('click', (e) => {
        switchModule(m.id);
        if (global.WXUtil) WXUtil.ripple(e);
      });
      nav.appendChild(b);
    });
  }

  function openHistory() {
    if (current && global.WXLabs[current] && global.WXLabs[current].unmount) {
      try { global.WXLabs[current].unmount(); } catch (e) {}
    }
    if (global.WXHistory) global.WXHistory.open();
    try { history.replaceState(null, '', '#history'); } catch (e) {}
  }

  function bindHeader() {
    const histBtn = document.getElementById('btn-history');
    if (histBtn) histBtn.addEventListener('click', (e) => {
      openHistory();
      if (global.WXUtil) WXUtil.ripple(e);
    });

    const styleSel = document.getElementById('sound-style');
    Object.keys(WXSound.STYLES).forEach(k => {
      const opt = document.createElement('option');
      opt.value = k; opt.textContent = WXSound.STYLES[k].name;
      styleSel.appendChild(opt);
    });
    styleSel.value = 'crystal';
    styleSel.addEventListener('change', () => WXSound.setStyle(styleSel.value));

    const ambBtn = document.getElementById('amb-toggle');
    ambBtn.addEventListener('click', () => {
      const on = !WXSound.isAmbientOn();
      WXSound.setAmbient(on);
      ambBtn.classList.toggle('active', on);
      ambBtn.textContent = on ? '环境白噪音：开' : '环境白噪音：关';
      if (WXSound) WXSound.playClick();
    });
    const vol = document.getElementById('amb-vol');
    vol.addEventListener('input', () => {
      WXSound.setAmbientVolume(+vol.value / 100);
      if (WXSound) WXSound.playTick(+vol.value / 100);
    });
  }

  global.WXApp = {
    renderCards,
    openHistory,
    switchModule,
    init() {
      if (global.WXAmbient) WXAmbient.mount(document.getElementById('ambient'));
      buildNav();
      bindHeader();
      document.body.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.chip,.btn,.nav-btn,.card,.flip')) {
          if (global.WXUtil) WXUtil.ripple(e);
        }
      }, { passive: true });
      const hash = (location.hash || '').replace('#', '');
      if (hash === 'history') openHistory();
      else switchModule(MODULES.some(m => m.id === hash) ? hash : 'fronts');
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => global.WXApp.init());
  } else {
    global.WXApp.init();
  }
})(window);

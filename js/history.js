/* 历史回顾复盘室 — 2020 白海豚 & 巴威
 * Track points: JMA best track via Digital Typhoon (agora.ex.nii.ac.jp), times shown in UTC+8.
 * Synoptic narrative cross-checked with Wikipedia Typhoon Bavi (2020), HKO Sep 2020 overview,
 * Frontiers Earth Science numerical study on Bavi–westerly trough interaction (2022).
 */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;

  // JMA class: 2 TD, 3 TS, 4 STS, 5 TY, 6 ET. Wind kt → m/s ≈ *0.514
  function kt2ms(kt) { return kt ? Math.round(kt * 0.514) : 0; }
  function gradeFrom(cls, pmin, windKt) {
    if (cls === 6) return 'ET';
    if (cls === 5 || (windKt >= 64) || pmin <= 970) return windKt >= 85 || pmin <= 950 ? 'STY' : 'TY';
    if (cls === 4 || windKt >= 48) return 'STS';
    if (cls === 3 || windKt >= 34) return 'TS';
    return 'TD';
  }
  function gradeColor(g) {
    return ({ TD: '#38bdf8', TS: '#22d3ee', STS: '#facc15', TY: '#fb923c', STY: '#ef4444', ET: '#a78bfa' })[g] || '#94a3b8';
  }
  function gradeZh(g) {
    return ({ TD: '热带低压', TS: '热带风暴', STS: '强热带风暴', TY: '台风', STY: '强台风', ET: '温带气旋' })[g] || g;
  }

  // ---- Verified tracks (selected 6–12h JMA points; UTC stored as UTC+8 label strings) ----
  const STORMS = {
    dolphin: {
      id: 'dolphin',
      title: '2020 第12号 · 白海豚 (Dolphin)',
      short: '白海豚',
      emoji: '🐬',
      intl: 'T2012 / 12W',
      peak: 'STS · 975 hPa · ~31 m/s（JMA 10分钟）',
      note2015: '勿与 2015 年第7号超强台风「白海豚」(Dolphin) 混淆——2015 年那次是西北太平洋超强台风；本复盘以 2020 年 9 月 STS 白海豚为主。',
      sources: 'JMA Best Track (Digital Typhoon 202012)；香港天文台《2020年9月热带气旋概述》',
      // lon/lat/pmin/windKt/cls ; t = hours from genesis for scrubbing
      points: [
        { t: 0,  time: '9/19 20:00', lat: 21.6, lon: 135.0, p: 1010, w: 0,  cls: 2, note: '生成' },
        { t: 12, time: '9/20 08:00', lat: 22.9, lon: 134.2, p: 1008, w: 0,  cls: 2, note: '西北移整理' },
        { t: 24, time: '9/20 20:00', lat: 24.0, lon: 134.3, p: 1004, w: 0,  cls: 2, note: '缓慢北上' },
        { t: 36, time: '9/21 08:00', lat: 24.9, lon: 134.8, p: 996,  w: 40, cls: 3, note: '命名为白海豚' },
        { t: 48, time: '9/21 20:00', lat: 25.7, lon: 135.0, p: 996,  w: 40, cls: 3, note: '北北东缓移' },
        { t: 60, time: '9/22 08:00', lat: 26.9, lon: 135.3, p: 985,  w: 50, cls: 4, note: '加强为STS' },
        { t: 66, time: '9/22 14:00', lat: 28.1, lon: 135.8, p: 975,  w: 60, cls: 4, note: '强度峰值' },
        { t: 72, time: '9/22 20:00', lat: 29.3, lon: 136.3, p: 975,  w: 60, cls: 4, note: '北上加速' },
        { t: 84, time: '9/23 08:00', lat: 31.2, lon: 137.9, p: 975,  w: 60, cls: 4, note: '逼近本州南方' },
        { t: 90, time: '9/23 14:00', lat: 32.1, lon: 139.3, p: 980,  w: 55, cls: 4, note: '开始东折' },
        { t: 96, time: '9/23 20:00', lat: 32.9, lon: 140.8, p: 985,  w: 50, cls: 4, note: '关东以东滞留' },
        { t: 108,time: '9/24 08:00', lat: 32.9, lon: 141.8, p: 990,  w: 45, cls: 3, note: '滞留减弱' },
        { t: 114,time: '9/24 14:00', lat: 32.7, lon: 142.4, p: 992,  w: 0,  cls: 6, note: '温带变性' },
        { t: 132,time: '9/25 08:00', lat: 34.0, lon: 141.7, p: 1000, w: 0,  cls: 6, note: '沿日本东岸' },
        { t: 144,time: '9/25 20:00', lat: 37.2, lon: 142.8, p: 1000, w: 0,  cls: 6, note: '东北加速' },
        { t: 168,time: '9/26 20:00', lat: 40.9, lon: 146.0, p: 1004, w: 0,  cls: 6, note: '千岛近海' },
        { t: 204,time: '9/28 08:00', lat: 47.3, lon: 151.7, p: 990,  w: 0,  cls: 6, note: '远东洋面' },
        { t: 228,time: '9/29 08:00', lat: 50.7, lon: 161.9, p: 996,  w: 0,  cls: 6, note: '消散阶段' }
      ],
      phases: [
        {
          id: 'd1', t: 0, title: '① 生成与环境整理',
          core: '2020年9月19–20日，扰动在日本以南、约21–24°N / 134–135°E 洋面组织成热带低压。此时西太平洋副高呈带状，主体偏东，引导气流偏弱偏北，系统以缓慢北—西北路径整理环流。',
          secondary: 'β漂移使低压缓慢极向移动；周边垂直风切变中等偏低，有利于对流包裹低层涡旋，但高空流出通道尚不完整，故加强节奏偏慢。',
          intensity: '海温约28–29°C，足以维持对流，但未进入黑潮主轴最暖核，因此早期以结构组织为主、爆发性增强并不突出。',
          next: '一旦环流闭合并获得命名级风速，将在副高西侧偏南气流与弱西风带南缘之间，转为更清晰的北北东路径。'
        },
        {
          id: 'd2', t: 36, title: '② 命名加强 · 北北东缓移',
          core: '9月21日前后 JMA 将其命名为「白海豚」(Dolphin)。副高西侧引导气流指向北北东，风暴沿着副高边缘缓慢北上，移速不快。',
          secondary: '日本以南海域处于副高与大陆/中纬系统之间的相对弱梯度区，移速慢有利于继续组织，但也埋下后续“滞留/急转”的伏笔。',
          intensity: '气压降至约996 hPa、风力达热带风暴级；云团变得更对称，但尚未达到台风阈值。',
          next: '若副高东退或西风槽南逼，路径将更偏东；若水汽与流出改善，可继续加强为强热带风暴。'
        },
        {
          id: 'd3', t: 66, title: '③ 峰值 STS · 北上加速',
          core: '9月22日白海豚达到生命史峰值（JMA：约975 hPa、50–60 kt，强热带风暴）。引导气流仍以副高西/西北侧为主，路径稳定北—北北东，移速较前一日加快。',
          secondary: '中层转向气流加深，低层与500 hPa引导更一致；地形尚远，摩擦影响可忽略。',
          intensity: '高空流出改善、垂直风切变暂时可控，对流核更紧实。HKO 亦记载其峰值中心附近持续风速约105 km/h。',
          next: '逼近本州南方后，将逐渐感受到中纬西风带与高空槽的影响，东折与变性条件开始累积。'
        },
        {
          id: 'd4', t: 90, title: '④ 关东以东急转东折',
          core: '9月23日，白海豚在本州南方至关东以东海域明显转为东—东北路径。副高东退/断裂使西侧偏南引导减弱，西风槽前西南西—西风引导接管，风暴“被拽”向日本以东洋面。',
          secondary: '路径急转常伴随引导层转换：浅薄阶段更听低层，加深后更听500–300 hPa西风。白海豚在此阶段表现出典型的中纬槽前转向。',
          intensity: '气压略回升至980–985 hPa，结构开始受到西风带垂直风切变增大的侵蚀。',
          next: '东移后若陷入弱梯度“鞍型”区，移速会骤降，出现滞留摆动。'
        },
        {
          id: 'd5', t: 108, title: '⑤ 关东以东滞留减弱',
          core: '9月23夜–24日，中心长期徘徊在约32.7–32.9°N、141–142°E（关东以东）。副高、大陆高压与西风槽之间形成鞍型场，引导风速很小，路径几乎停滞并略有南掉/东漂。',
          secondary: '鞍型场滞留是白海豚最“戏剧”的转折之一：不是单纯直线东移，而是先被“卡住”，再被槽前气流带走。',
          intensity: '切变增大、干冷空气渗透，对流核被撕裂，风力回落到热带风暴级并持续减弱。',
          next: '西风槽完全接管后，将完成温带变性并加速北北东远去。'
        },
        {
          id: 'd6', t: 114, title: '⑥ 温带变性与东北加速',
          core: '9月24日 JMA 将其判定为温带气旋（Digital Typhoon class=6）。此后系统沿日本东岸—千岛近海加速北北东，进入西风带锋生区。',
          secondary: '冷空气从西/西北侵入环流西侧，暖湿舌被抬离中心，典型温带变性（ET）结构成型。',
          intensity: '中心气压不再是“热带深涡”逻辑，而是锋面气旋逻辑；局地大风大雨仍可能发生，但暖心台风结构已瓦解。',
          next: '残涡继续向东北太平洋远去并逐渐填塞消散。'
        },
        {
          id: 'd7', t: 168, title: '⑦ 远东消散',
          core: '9月26–29日，温带残涡经千岛—远东洋面继续东北移，中心气压在990–1008 hPa间波动，最终失去热带气旋身份后的可辨识涡旋。',
          secondary: '高纬强西风与海温降低使系统难以重整为热带或亚热带风暴。',
          intensity: '以锋面云带和残余环流为主，影响转为远洋大浪与中高纬天气系统。',
          next: '生命史结束。可切到「巴威」对比：白海豚是“日本以南转向—滞留—变性”，巴威是“东中国海北上登陆朝中边境”。'
        }
      ]
    },
    bavi: {
      id: 'bavi',
      title: '2020 第8号 · 巴威 (Bavi)',
      short: '巴威',
      emoji: '🌀',
      intl: 'T2008 / 09W · PAGASA: Igme',
      peak: 'TY · 950 hPa · ~44 m/s（JMA 10分钟；JTWC 一度达 CAT3 量级）',
      note2015: '',
      sources: 'JMA Best Track (Digital Typhoon 202008)；Wikipedia Typhoon Bavi (2020)；Frontiers Earth Science (2022) 关于中纬高空槽对巴威路径与强度影响的数值研究',
      points: [
        { t: 0,  time: '8/21 02:00', lat: 18.7, lon: 122.8, p: 1006, w: 0,  cls: 2, note: '菲律宾东北生成' },
        { t: 12, time: '8/21 14:00', lat: 21.3, lon: 123.2, p: 1006, w: 0,  cls: 2, note: '北上组织' },
        { t: 24, time: '8/22 08:00', lat: 23.4, lon: 122.6, p: 1000, w: 35, cls: 3, note: '命名巴威' },
        { t: 36, time: '8/22 20:00', lat: 25.3, lon: 123.8, p: 990,  w: 55, cls: 4, note: '掠过琉球近海' },
        { t: 48, time: '8/23 08:00', lat: 26.3, lon: 123.9, p: 990,  w: 55, cls: 4, note: '东中国海南部' },
        { t: 60, time: '8/23 20:00', lat: 26.8, lon: 125.0, p: 985,  w: 60, cls: 4, note: '缓慢北东移' },
        { t: 72, time: '8/24 08:00', lat: 27.3, lon: 126.1, p: 980,  w: 65, cls: 5, note: '升级为台风' },
        { t: 84, time: '8/24 20:00', lat: 28.4, lon: 126.3, p: 970,  w: 70, cls: 5, note: '黑潮暖水加强' },
        { t: 96, time: '8/25 08:00', lat: 29.2, lon: 125.7, p: 955,  w: 80, cls: 5, note: '显著增强' },
        { t: 108,time: '8/25 20:00', lat: 30.6, lon: 125.2, p: 955,  w: 80, cls: 5, note: '转向偏北' },
        { t: 120,time: '8/26 08:00', lat: 32.4, lon: 124.5, p: 950,  w: 85, cls: 5, note: '峰值·近济州' },
        { t: 132,time: '8/26 20:00', lat: 35.0, lon: 124.4, p: 955,  w: 80, cls: 5, note: '黄海加速北上' },
        { t: 144,time: '8/27 08:00', lat: 39.1, lon: 125.3, p: 980,  w: 55, cls: 4, note: '登陆朝鲜' },
        { t: 150,time: '8/27 14:00', lat: 42.0, lon: 125.0, p: 992,  w: 0,  cls: 6, note: '东北变性' },
        { t: 168,time: '8/28 08:00', lat: 45.0, lon: 126.1, p: 1002, w: 0,  cls: 6, note: '东北内地' },
        { t: 192,time: '8/29 08:00', lat: 46.4, lon: 124.6, p: 1006, w: 0,  cls: 6, note: '填塞消散' }
      ],
      phases: [
        {
          id: 'b1', t: 0, title: '① 菲律宾以东生成',
          core: '2020年8月20–21日，低压在菲律宾群岛东北洋面组织（JMA 最初点约18.7°N, 122.8°E）。副高呈带状位于其北侧，引导气流偏北—北北东，系统离开低纬后进入东中国海—琉球西侧通道。',
          secondary: '季风槽/东风波扰动提供初始涡度；低层水汽充沛，有利于对流爆发。',
          intensity: '初期为热带低压，海温高、切变不大，具备快速组织潜力。',
          next: '命名后将沿副高南缘/西缘北上，并在琉球—东中国海获得黑潮暖水能量。'
        },
        {
          id: 'b2', t: 24, title: '② 命名并掠过台湾/琉球近海',
          core: '8月22日 JMA 命名「巴威」。路径先略偏北再转向北东，贴着台湾以东、琉球西侧北上。副高西伸脊点与其相对位置决定了“贴岸但不登陆台湾”的走法。',
          secondary: '地形摩擦尚弱；岛屿与狭窄海域造成的中尺度扰动可带来路径小幅摆动。',
          intensity: '迅速升至热带风暴并很快达强热带风暴（约990 hPa、55 kt），对流包裹改善。',
          next: '进入东中国海后，若切变保持偏弱且海温高，将迎来台风级加强窗口。'
        },
        {
          id: 'b3', t: 72, title: '③ 东中国海升级台风 · 黑潮助攻',
          core: '8月24日巴威正式达台风级。此时它位于副高西南侧，引导气流转为更偏北分量；东中国海/黑潮延伸体提供高海温与高海洋热含量，支撑深层对流。',
          secondary: '垂直风切变暂时不大，高空流出较好；强度与路径开始“互相耦合”——更深涡旋更听从中高层引导。',
          intensity: '气压一路降至970 hPa以下，风力达台风级并继续增强。',
          next: '副高若东退或西风槽东移，北上通道将被彻底打开，移速将加快。'
        },
        {
          id: 'b4', t: 120, title: '④ 峰值强度 · 济州附近急转北上',
          core: '8月26日前后巴威达到峰值（JMA：950 hPa、约85 kt）。路径在东中国海—黄海由北东转为更明显的偏北，直指朝鲜半岛西部。副高东退/减弱与中纬西风槽逼近，使引导气流转为槽前西南—南风主导的“北上加速”。',
          secondary: 'Frontiers (2022) 数值研究强调：中纬高空槽/切断低压可通过改变高空流出与引导气流，显著调制巴威的路径与强度；槽前抽吸有利于北上，但干冷空气侵入也会在后期导致迅速减弱。',
          intensity: '峰值后很快面临高纬切变与较凉海水，强度开始下降，但环流仍深。',
          next: '黄海北上登陆前后，冷空气与地形摩擦将使其快速减弱并启动温带变性。'
        },
        {
          id: 'b5', t: 144, title: '⑤ 登陆朝鲜平安北道 · 扫入东北',
          core: '约 8月27日 00:30 UTC（北京时间约08:30），减弱中的巴威在朝鲜平安北道一带登陆（近中朝边境/丹东方向）。登陆后穿越半岛北部进入中国东北，迅速转为温带气旋。',
          secondary: '地形摩擦、水汽切断、干冷空气卷夹三重打击；引导层完全被西风槽接管，路径继续偏北并略折向东北内地。',
          intensity: '登陆时已明显减弱（JMA 约980 hPa、55 kt量级），数小时内失去热带结构。',
          next: '东北地区将经历一次温带气旋式的风雨过程，随后系统填塞。'
        },
        {
          id: 'b6', t: 168, title: '⑥ 东北填塞消散',
          core: '8月27夜–29日，温带残涡在东北—内蒙古东部一带回旋填塞，气压回升至1000 hPa以上，环流瓦解。',
          secondary: '陆面摩擦与冷空气 wrapping 使云系锋面化后迅速衰减。',
          intensity: '影响转为区域性降水与阵风，不再具备台风暖心结构。',
          next: '可对比「白海豚」：巴威是“副高引导北上→槽前加速→登陆朝鲜→东北变性”；白海豚是“日本以南北上→槽前东折→关东以东滞留→海上变性”。'
        }
      ]
    }
  };

  let stormId = 'bavi';
  let scrub = 0; // 0..1000
  let playing = false;
  let raf = 0;
  let canvas = null;
  let rootEl = null;
  let lastTick = 0;

  function storm() { return STORMS[stormId]; }
  function maxT() {
    const pts = storm().points;
    return pts[pts.length - 1].t;
  }
  function scrubToT(s) {
    return (s / 1000) * maxT();
  }

  function interpAt(tVal) {
    const pts = storm().points;
    if (tVal <= pts[0].t) return { ...pts[0], g: gradeFrom(pts[0].cls, pts[0].p, pts[0].w) };
    if (tVal >= pts[pts.length - 1].t) {
      const p = pts[pts.length - 1];
      return { ...p, g: gradeFrom(p.cls, p.p, p.w) };
    }
    let i = 0;
    while (i < pts.length - 1 && pts[i + 1].t < tVal) i++;
    const a = pts[i], b = pts[i + 1];
    const u = (tVal - a.t) / (b.t - a.t);
    const lerp = (x, y) => x + (y - x) * u;
    const p = Math.round(lerp(a.p, b.p));
    const w = Math.round(lerp(a.w, b.w));
    const cls = u < 0.5 ? a.cls : b.cls;
    return {
      t: tVal,
      time: u < 0.5 ? a.time : b.time,
      lat: lerp(a.lat, b.lat),
      lon: lerp(a.lon, b.lon),
      p, w, cls,
      note: u < 0.5 ? a.note : b.note,
      g: gradeFrom(cls, p, w),
      u, i
    };
  }

  function phaseAt(tVal) {
    const phases = storm().phases;
    let cur = phases[0];
    for (const ph of phases) if (tVal >= ph.t) cur = ph;
    return cur;
  }

  // Map projection: NW Pacific
  const LON0 = 115, LON1 = 165, LAT0 = 15, LAT1 = 52;
  function xy(lon, lat, w, h, pad) {
    pad = pad || 18;
    const x = pad + ((lon - LON0) / (LON1 - LON0)) * (w - pad * 2);
    const y = pad + ((LAT1 - lat) / (LAT1 - LAT0)) * (h - pad * 2);
    return [x, y];
  }

  function drawMap(ctx, w, h, cur) {
    // ocean
    const og = ctx.createLinearGradient(0, 0, 0, h);
    og.addColorStop(0, '#071525'); og.addColorStop(1, '#0a1f33');
    ctx.fillStyle = og; ctx.fillRect(0, 0, w, h);

    // Kuroshio warm ribbon (schematic)
    ctx.strokeStyle = 'rgba(251,146,60,0.35)'; ctx.lineWidth = 10;
    ctx.beginPath();
    let [kx, ky] = xy(122, 22, w, h);
    ctx.moveTo(kx, ky);
    [[126, 26], [129, 30], [132, 34], [138, 36], [145, 38]].forEach(([lo, la]) => {
      const p = xy(lo, la, w, h); ctx.lineTo(p[0], p[1]);
    });
    ctx.stroke();
    U().label(ctx, '黑潮暖流示意', xy(132, 33, w, h)[0], xy(132, 33, w, h)[1] - 8, '#fdba74', 9);

    // graticule
    ctx.strokeStyle = 'rgba(148,163,184,0.15)'; ctx.lineWidth = 1;
    for (let lon = 120; lon <= 160; lon += 10) {
      const [x1, y1] = xy(lon, LAT0, w, h), [x2, y2] = xy(lon, LAT1, w, h);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      U().label(ctx, lon + '°E', x1 + 2, h - 6, '#64748b', 8);
    }
    for (let lat = 20; lat <= 50; lat += 10) {
      const [x1, y1] = xy(LON0, lat, w, h), [x2, y2] = xy(LON1, lat, w, h);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      U().label(ctx, lat + '°N', 4, y1 - 2, '#64748b', 8);
    }

    // land masses (schematic polygons)
    function poly(pts, fill) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      pts.forEach((p, i) => {
        const [x, y] = xy(p[0], p[1], w, h);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.closePath(); ctx.fill();
    }
    // China coast-ish
    poly([[115, 20], [118, 22], [120, 26], [121, 30], [119, 34], [117, 38], [115, 42], [115, 20]], 'rgba(34,70,40,0.55)');
    // Korea
    poly([[124.5, 34], [126.5, 34.5], [129.5, 35.5], [129, 38], [127, 40], [124.5, 40], [124, 37], [124.5, 34]], 'rgba(40,80,48,0.65)');
    // Japan arcs
    poly([[130, 31], [131, 33], [135, 34], [140, 36], [141, 38], [140, 41], [142, 43], [145, 43], [146, 41], [142, 38], [139, 35], [135, 33], [131, 31]], 'rgba(40,80,48,0.55)');
    // Taiwan
    poly([[120, 22], [121, 22], [121.5, 24], [121, 25.5], [120, 25], [120, 22]], 'rgba(40,80,48,0.7)');
    U().label(ctx, '中国', xy(116, 32, w, h)[0], xy(116, 32, w, h)[1], '#86efac', 9);
    U().label(ctx, '朝鲜半岛', xy(126.2, 38.5, w, h)[0], xy(126.2, 38.5, w, h)[1], '#86efac', 8);
    U().label(ctx, '日本', xy(138, 37, w, h)[0], xy(138, 37, w, h)[1], '#86efac', 9);
    U().label(ctx, '台湾', xy(119.2, 23.5, w, h)[0], xy(119.2, 23.5, w, h)[1], '#86efac', 8);

    // subtropical high overlay — morphs with scrub phase
    const ph = phaseAt(cur.t);
    const phaseIdx = storm().phases.findIndex(p => p.id === ph.id);
    drawSubhigh(ctx, w, h, stormId, phaseIdx, cur);
    drawTrough(ctx, w, h, stormId, phaseIdx, cur);
    drawSteerArrow(ctx, w, h, stormId, phaseIdx, cur);

    // full track
    const pts = storm().points;
    ctx.lineWidth = 2.5;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const ga = gradeFrom(a.cls, a.p, a.w);
      ctx.strokeStyle = gradeColor(ga);
      const [x1, y1] = xy(a.lon, a.lat, w, h);
      const [x2, y2] = xy(b.lon, b.lat, w, h);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    // milestone dots
    pts.forEach((p, i) => {
      const [x, y] = xy(p.lon, p.lat, w, h);
      const g = gradeFrom(p.cls, p.p, p.w);
      ctx.fillStyle = gradeColor(g);
      ctx.beginPath(); ctx.arc(x, y, (i === 0 || i === pts.length - 1) ? 4 : 2.8, 0, Math.PI * 2); ctx.fill();
    });

    // current vortex
    const [cx, cy] = xy(cur.lon, cur.lat, w, h);
    const R = 8 + (cur.w || (1010 - cur.p) * 0.15) * 0.25;
    ctx.strokeStyle = gradeColor(cur.g);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.6, 0, Math.PI * 2);
    ctx.strokeStyle = gradeColor(cur.g) + '88'; ctx.stroke();
    // spin mark
    const ang = performance.now() / 400;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.7, ang, ang + 1.8); ctx.stroke();

    // bubble annotation
    const bubble = cur.note || ph.title;
    ctx.fillStyle = 'rgba(8,16,32,0.75)';
    const bw = Math.min(w * 0.55, 200);
    ctx.fillRect(cx + 10, cy - 28, bw, 22);
    U().label(ctx, bubble, cx + 14, cy - 13, '#eab866', 10);

    U().label(ctx, storm().short + ' · JMA最佳路径复盘（时间UTC+8）', 10, 14, '#e2e8f0', 10);
  }

  function drawSubhigh(ctx, w, h, id, phaseIdx, cur) {
    // schematic 5880-like polygon that shifts by phase
    let lonC = 145, latC = 28, rx = 18, ry = 8;
    if (id === 'bavi') {
      lonC = 140 - phaseIdx * 2.2; latC = 30 + phaseIdx * 0.8; rx = 16 + phaseIdx; ry = 7;
      if (phaseIdx >= 3) { lonC = 148; latC = 32; rx = 14; } // retreat east
      if (phaseIdx >= 4) { lonC = 152; latC = 30; rx = 12; }
    } else {
      lonC = 148 - phaseIdx * 1.5; latC = 27 + phaseIdx * 1.2; rx = 15; ry = 7;
      if (phaseIdx >= 3) { lonC = 152; latC = 29; rx = 12; }
      if (phaseIdx >= 4) { lonC = 155; latC = 28; rx = 10; }
    }
    ctx.fillStyle = 'rgba(248,113,113,0.12)';
    ctx.strokeStyle = 'rgba(248,113,113,0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const [x, y] = xy(lonC + Math.cos(a) * rx, latC + Math.sin(a) * ry, w, h);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    const [hx, hy] = xy(lonC, latC, w, h);
    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('H', hx - 6, hy + 5);
    U().label(ctx, '副高(示意5880)', hx - 28, hy + 18, '#fca5a5', 8);
  }

  function drawTrough(ctx, w, h, id, phaseIdx, cur) {
    if (phaseIdx < 2) return;
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(96,165,250,0.7)'; ctx.lineWidth = 2;
    let pts;
    if (id === 'bavi') {
      const shift = Math.min(phaseIdx, 5) * 3;
      pts = [[118, 48], [122, 42 - shift * 0.3], [125, 36], [124.5, 32]];
      if (phaseIdx >= 4) pts = [[120, 48], [124, 42], [126, 38], [125.5, 34]];
    } else {
      pts = [[130, 48], [136, 42], [140, 36], [142, 32]];
      if (phaseIdx >= 4) pts = [[134, 48], [140, 42], [144, 36], [146, 30]];
    }
    ctx.beginPath();
    pts.forEach((p, i) => {
      const [x, y] = xy(p[0], p[1], w, h);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    // cold arrows
    const [ax, ay] = xy(pts[1][0], pts[1][1], w, h);
    U().arrow(ctx, ax - 20, ay - 10, ax + 5, ay + 25, '#60a5fa', 1.5);
    U().label(ctx, '西风槽/冷空气', ax - 40, ay - 14, '#93c5fd', 9);
  }

  function drawSteerArrow(ctx, w, h, id, phaseIdx, cur) {
    const [cx, cy] = xy(cur.lon, cur.lat, w, h);
    // steering direction by phase
    let ang = -Math.PI / 2; // north
    let lab = '引导气流：偏北';
    if (id === 'bavi') {
      if (phaseIdx <= 1) { ang = -Math.PI / 2 + 0.35; lab = '引导：北北东（副高西侧）'; }
      else if (phaseIdx === 2) { ang = -Math.PI / 2 + 0.15; lab = '引导：偏北（副高西南侧）'; }
      else if (phaseIdx === 3) { ang = -Math.PI / 2 - 0.1; lab = '引导：北上加速（槽前）'; }
      else { ang = -Math.PI / 2 + 0.25; lab = '引导：北—北东（槽前+登陆）'; }
    } else {
      if (phaseIdx <= 1) { ang = -Math.PI / 2 + 0.4; lab = '引导：北北东缓移'; }
      else if (phaseIdx === 2) { ang = -Math.PI / 2 + 0.5; lab = '引导：北—北东'; }
      else if (phaseIdx === 3) { ang = 0.15; lab = '引导：东折（槽前西风）'; }
      else if (phaseIdx === 4) { ang = 0.4; lab = '引导：极弱·鞍型滞留'; }
      else { ang = -Math.PI / 2 + 0.7; lab = '引导：东北加速（西风带）'; }
    }
    const len = phaseIdx === 4 && id === 'dolphin' ? 18 : 36;
    U().arrow(ctx, cx, cy, cx + Math.cos(ang) * len, cy + Math.sin(ang) * len, '#eab866', 2.2);
    U().label(ctx, lab, 10, h - 10, '#eab866', 10);
  }

  function updateUI() {
    if (!rootEl) return;
    const tVal = scrubToT(scrub);
    const cur = interpAt(tVal);
    const ph = phaseAt(tVal);
    const tel = rootEl.querySelector('#hist-tel');
    if (tel) U().telemetry(tel, [
      { k: '时间(UTC+8)', v: '2020/' + cur.time },
      { k: '中心位置', v: cur.lat.toFixed(1) + '°N ' + cur.lon.toFixed(1) + '°E' },
      { k: '强度', v: gradeZh(cur.g) + ' · ' + cur.p + ' hPa' },
      { k: '最大风速', v: (cur.w ? kt2ms(cur.w) + ' m/s' : '—') + (cur.w ? ' (' + cur.w + ' kt)' : '') },
      { k: '阶段备注', v: cur.note }
    ]);
    const box = rootEl.querySelector('#hist-cause');
    if (box) {
      box.innerHTML =
        '<div class="hist-phase-title">' + ph.title + '</div>' +
        '<div class="hist-cause-grid">' +
        '<div class="hist-cause-card"><div class="k">🧭 核心引导机制</div><p>' + ph.core + '</p></div>' +
        '<div class="hist-cause-card"><div class="k">⚙️ 次级动力与局地转向</div><p>' + ph.secondary + '</p></div>' +
        '<div class="hist-cause-card"><div class="k">🌊 强度与结构联动</div><p>' + ph.intensity + '</p></div>' +
        '<div class="hist-cause-card"><div class="k">🔭 下一阶段转折预告</div><p>' + ph.next + '</p></div>' +
        '</div>';
    }
    rootEl.querySelectorAll('.hist-stage').forEach(el => {
      el.classList.toggle('active', el.dataset.pid === ph.id);
    });
    const slider = rootEl.querySelector('#hist-scrub');
    if (slider && +slider.value !== scrub) slider.value = String(scrub);
    const read = rootEl.querySelector('#hist-scrub-read');
    if (read) read.textContent = '2020/' + cur.time + ' · ' + gradeZh(cur.g);
  }

  function frame() {
    if (!canvas) return;
    const { ctx, w, h } = U().fitCanvas(canvas);
    const cur = interpAt(scrubToT(scrub));
    drawMap(ctx, w, h, cur);
    if (playing) {
      scrub = Math.min(1000, scrub + 1.2);
      if (scrub >= 1000) { playing = false; const btn = rootEl && rootEl.querySelector('#hist-play'); if (btn) btn.textContent = '▶ 自动演示'; }
      updateUI();
    }
    raf = requestAnimationFrame(frame);
  }

  function setStorm(id) {
    stormId = id;
    scrub = 0;
    buildStagePills();
    updateUI();
    if (WXSound) WXSound.playModule();
  }

  function buildStagePills() {
    const host = rootEl.querySelector('#hist-stages');
    if (!host) return;
    host.innerHTML = '';
    storm().phases.forEach(ph => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip hist-stage';
      b.dataset.pid = ph.id;
      b.textContent = ph.title.replace(/^[①-⑨]\s*/, '').slice(0, 14);
      b.title = ph.title;
      b.addEventListener('click', () => {
        scrub = (ph.t / maxT()) * 1000;
        updateUI();
        if (WXSound) WXSound.playClick();
      });
      host.appendChild(b);
    });
  }

  function open() {
    if (rootEl) { rootEl.classList.add('open'); document.body.classList.add('hist-open'); return; }
    const wrap = document.createElement('div');
    wrap.id = 'history-studio';
    wrap.className = 'history-studio open';
    wrap.innerHTML =
      '<div class="history-panel glass">' +
      '<div class="history-top">' +
      '<div><h2>📜 历史回顾复盘室</h2><p class="hint">JMA最佳路径 · 副高/西风槽引导 · 可手动拨动时间轴</p></div>' +
      '<button type="button" class="btn" id="hist-back">← 返回实验室</button>' +
      '</div>' +
      '<div class="hist-switch" id="hist-switch"></div>' +
      '<div class="hist-note" id="hist-note"></div>' +
      '<div class="hist-lab-grid">' +
      '<div><div class="canvas-wrap hist-canvas-wrap"><canvas id="hist-cv"></canvas></div>' +
      '<div class="telemetry" id="hist-tel"></div></div>' +
      '<div class="hist-side">' +
      '<div class="hist-transport">' +
      '<button type="button" class="chip" id="hist-prev">◀ 上一转折</button>' +
      '<button type="button" class="btn gold" id="hist-play">▶ 自动演示</button>' +
      '<button type="button" class="chip" id="hist-next">下一转折 ▶</button>' +
      '</div>' +
      '<div class="slider hist-scrubber"><div class="top"><span>手动拨动时间轴</span><span class="val" id="hist-scrub-read"></span></div>' +
      '<input id="hist-scrub" type="range" min="0" max="1000" value="0"></div>' +
      '<div class="preset-row" id="hist-stages"></div>' +
      '</div></div>' +
      '<div id="hist-cause" class="hist-cause"></div>' +
      '<div class="hist-sources" id="hist-sources"></div>' +
      '</div>';
    document.body.appendChild(wrap);
    rootEl = wrap;
    canvas = wrap.querySelector('#hist-cv');

    // storm switch
    const sw = wrap.querySelector('#hist-switch');
    U().makeButtons(sw, [
      { label: '🌀 2020 第8号 · 巴威 (Bavi)', id: 'bavi' },
      { label: '🐬 2020 第12号 · 白海豚 (Dolphin)', id: 'dolphin' }
    ], (it) => {
      setStorm(it.id);
      wrap.querySelector('#hist-note').innerHTML = storm().note2015
        ? '<b>说明：</b>' + storm().note2015
        : '<b>峰值：</b>' + storm().peak + ' · <b>国际编号：</b>' + storm().intl;
      wrap.querySelector('#hist-sources').textContent = '数据来源：' + storm().sources;
    }, 0);
    wrap.querySelector('#hist-note').innerHTML = '<b>峰值：</b>' + storm().peak + ' · <b>国际编号：</b>' + storm().intl;
    wrap.querySelector('#hist-sources').textContent = '数据来源：' + storm().sources;

    buildStagePills();

    const scrubber = wrap.querySelector('#hist-scrub');
    scrubber.addEventListener('input', () => {
      scrub = +scrubber.value;
      playing = false;
      wrap.querySelector('#hist-play').textContent = '▶ 自动演示';
      const n = scrub / 1000;
      if (WXSound) WXSound.playTick(n);
      updateUI();
    });

    wrap.querySelector('#hist-play').addEventListener('click', () => {
      playing = !playing;
      wrap.querySelector('#hist-play').textContent = playing ? '⏸ 暂停' : '▶ 自动演示';
      if (scrub >= 1000) scrub = 0;
      if (WXSound) WXSound.playClick();
    });
    wrap.querySelector('#hist-prev').addEventListener('click', () => {
      const phases = storm().phases;
      const tVal = scrubToT(scrub);
      let prev = phases[0];
      for (const ph of phases) { if (ph.t < tVal - 0.5) prev = ph; }
      scrub = (prev.t / maxT()) * 1000;
      updateUI();
      if (WXSound) WXSound.playClick();
    });
    wrap.querySelector('#hist-next').addEventListener('click', () => {
      const phases = storm().phases;
      const tVal = scrubToT(scrub);
      const next = phases.find(ph => ph.t > tVal + 0.5) || phases[phases.length - 1];
      scrub = (next.t / maxT()) * 1000;
      updateUI();
      if (WXSound) WXSound.playClick();
    });
    wrap.querySelector('#hist-back').addEventListener('click', () => close());

    document.body.classList.add('hist-open');
    updateUI();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
    if (WXSound) WXSound.playModule();
  }

  function close() {
    playing = false;
    if (rootEl) {
      rootEl.classList.remove('open');
      rootEl.remove();
      rootEl = null;
      canvas = null;
    }
    document.body.classList.remove('hist-open');
    cancelAnimationFrame(raf);
    if (WXSound) WXSound.playClick();
    // Remount current lab so returning feels seamless
    try {
      const hash = (location.hash || '').replace('#', '');
      const id = (hash && hash !== 'history' && global.WXLabs && global.WXLabs[hash]) ? hash : 'typhoon';
      if (global.WXApp && typeof global.WXApp.switchModule === 'function') global.WXApp.switchModule(id);
      else if (global.WXLabs && global.WXLabs[id]) {
        const main = document.getElementById('main');
        if (main) { main.innerHTML = ''; global.WXLabs[id].mount(main); }
        try { history.replaceState(null, '', '#' + id); } catch (e) {}
      }
    } catch (e) {}
  }

  global.WXHistory = { open, close, STORMS };
})(window);

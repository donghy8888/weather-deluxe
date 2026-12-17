/* 历史回顾复盘室 — 2026白海豚 & 2026巴威 & 2021郑州7·20
 * Typhoon tracks: JMA Best Track via Digital Typhoon 202609/202613 (UTC→UTC+8)
 * Zhengzhou rain: CMA / 国务院调查报告公开数据（201.9 mm/h 等）
 * Coastlines: Natural Earth 50m land via WXCoast
 */
(function (global) {
  'use strict';
  const U = () => global.WXUtil;

  function kt2ms(kt) { return kt ? Math.round(kt * 0.514) : 0; }
  function gradeFrom(cls, pmin, windKt) {
    if (cls === 6) return 'ET';
    if (windKt >= 105 || pmin <= 920) return 'SuperTY';
    if (windKt >= 85 || pmin <= 945) return 'STY';
    if (cls === 5 || windKt >= 64 || pmin <= 970) return 'TY';
    if (cls === 4 || windKt >= 48) return 'STS';
    if (cls === 3 || windKt >= 34) return 'TS';
    return 'TD';
  }
  function gradeColor(g) {
    return ({ TD:'#38bdf8', TS:'#22d3ee', STS:'#facc15', TY:'#fb923c', STY:'#ef4444', SuperTY:'#e11d48', ET:'#a78bfa', RAIN:'#38bdf8' })[g] || '#94a3b8';
  }
  function gradeZh(g) {
    return ({ TD:'热带低压', TS:'热带风暴', STS:'强热带风暴', TY:'台风', STY:'强台风', SuperTY:'超强台风', ET:'温带气旋', RAIN:'极端暴雨' })[g] || g;
  }
  function rainGrade(r) {
    if (r >= 150) return 'RAIN';
    if (r >= 50) return 'STY';
    if (r >= 20) return 'TY';
    if (r >= 8) return 'STS';
    if (r >= 2) return 'TS';
    return 'TD';
  }

  const STORMS = {
    bavi: {
      id: 'bavi', kind: 'typhoon',
      title: '2026 第9号 · 巴威 (Bavi)',
      short: '巴威', emoji: '🌀',
      intl: 'T2609 / 09W · Digital Typhoon 202609',
      peak: '超强台风 · 900 hPa · ~59 m/s（JMA 10分钟 115 kt）',
      note2015: '',
      sources: 'JMA Best Track（Digital Typhoon 202609，订正2026-10-22）；浙江省气象台/新华社：7月11日23:20前后以台风级（13级/40 m/s、955 hPa）登陆浙江台州玉环坎门。',
      bounds: { lon0: 112, lon1: 170, lat0: 5, lat1: 45 },
      points: [{"t": 0, "time": "7/1 02:00", "lat": 8.8, "lon": 164.5, "p": 1002, "w": 0, "cls": 2, "note": "远洋扰动生成"}, {"t": 24, "time": "7/2 02:00", "lat": 10.5, "lon": 161.0, "p": 998, "w": 35, "cls": 3, "note": "命名为巴威"}, {"t": 48, "time": "7/3 02:00", "lat": 12.7, "lon": 156.7, "p": 985, "w": 60, "cls": 4, "note": "加强为STS"}, {"t": 72, "time": "7/4 02:00", "lat": 12.7, "lon": 152.3, "p": 935, "w": 100, "cls": 5, "note": "升级台风并快速增强"}, {"t": 90, "time": "7/4 20:00", "lat": 12.6, "lon": 150.3, "p": 910, "w": 110, "cls": 5, "note": "接近峰值"}, {"t": 120, "time": "7/6 02:00", "lat": 14.0, "lon": 146.1, "p": 900, "w": 115, "cls": 5, "note": "生命史峰值 900hPa"}, {"t": 132, "time": "7/6 14:00", "lat": 14.9, "lon": 144.0, "p": 900, "w": 115, "cls": 5, "note": "维持超强并西行"}, {"t": 168, "time": "7/8 02:00", "lat": 16.8, "lon": 135.3, "p": 925, "w": 100, "cls": 5, "note": "副高南侧稳定西行"}, {"t": 192, "time": "7/9 02:00", "lat": 17.7, "lon": 130.8, "p": 925, "w": 100, "cls": 5, "note": "西行逼近菲律宾海西部"}, {"t": 216, "time": "7/10 02:00", "lat": 20.0, "lon": 128.3, "p": 945, "w": 80, "cls": 5, "note": "开始北折加速"}, {"t": 234, "time": "7/10 20:00", "lat": 22.8, "lon": 126.1, "p": 950, "w": 75, "cls": 5, "note": "东海加速北上"}, {"t": 246, "time": "7/11 08:00", "lat": 25.0, "lon": 124.6, "p": 950, "w": 75, "cls": 5, "note": "逼近浙闽近海"}, {"t": 258, "time": "7/11 20:00", "lat": 27.5, "lon": 121.9, "p": 955, "w": 70, "cls": 5, "note": "登陆前夕玉环沿海"}, {"t": 264, "time": "7/12 02:00", "lat": 28.6, "lon": 120.5, "p": 970, "w": 50, "cls": 4, "note": "登陆后减弱(玉环坎门)"}, {"t": 270, "time": "7/12 08:00", "lat": 30.1, "lon": 119.5, "p": 980, "w": 40, "cls": 3, "note": "深入浙皖"}, {"t": 282, "time": "7/12 20:00", "lat": 31.9, "lon": 118.2, "p": 990, "w": 35, "cls": 3, "note": "江淮残涡"}, {"t": 306, "time": "7/13 20:00", "lat": 34.9, "lon": 118.8, "p": 994, "w": 0, "cls": 2, "note": "北上黄淮"}, {"t": 330, "time": "7/14 20:00", "lat": 38.9, "lon": 124.6, "p": 994, "w": 0, "cls": 2, "note": "黄海近海残涡"}, {"t": 348, "time": "7/15 14:00", "lat": 41.2, "lon": 133.7, "p": 990, "w": 0, "cls": 6, "note": "温带变性消散"}],
      phases: [
        {
          id: 'b1', t: 0, title: '① 马里亚纳以东生成并命名',
          core: '2026年6月30日–7月1日，扰动在约8.8°N / 164.5°E（马里亚纳以东远洋）组织。7–8月西北太平洋副热带高压异常强盛，呈东西向带状盘踞我国东部至日本以南。副高南侧偏东气流形成“大气传送带”，系统一经组织即被引导稳定西行。7月2日前后加强为热带风暴并获名「巴威」。',
          secondary: '低纬高海温与较弱垂直风切变为初始涡度集中提供条件；β效应与季风槽残余有利于环流闭合，但早期移速由副高南侧急流主导，路径几乎笔直西行。',
          intensity: '命名后快速加深：7月3日已达台风级，气压自998 hPa骤降至935 hPa量级，显示高热含量洋面与良好高空流出通道。',
          next: '若副高脊线维持，巴威将继续沿副高南缘西进并可能达到超强台风。'
        },
        {
          id: 'b2', t: 90, title: '② 爆发增强 · 生命史峰值',
          core: '7月4–6日巴威完成爆发性增强，JMA最佳路径显示最低中心气压达900 hPa、最大风速115 kt（约59 m/s），属超强台风。引导气流仍以副高南侧偏东—东南气流为主，路径稳定西行略北抬。',
          secondary: '深对流核与眼墙结构成熟后，转向层加深，500–300 hPa引导与低层更一致；马里亚纳海域开阔无地形摩擦。',
          intensity: '24小时气压降幅可达约55 hPa量级（Digital Typhoon统计最大降压），高空辐散与低层辐合耦合极强；随后略有波动但仍维持超强档。',
          next: '继续沿副高南缘西进菲律宾海，强度在西行过程中缓慢调整。'
        },
        {
          id: 'b3', t: 168, title: '③ 副高南侧长途西行',
          core: '7月7–9日，巴威在菲律宾海沿副高南侧“传送带”稳定西行，中心自约135°E西移至130°E附近，强度维持在台风—强台风档（约925–945 hPa）。浙江省气象台指出：生成时恰好处在副高南侧偏东气流上，因此走出西行路径。',
          secondary: '移速偏快、属于“快进快出”型；鞍型场不明显，路径摆动较小。',
          intensity: '西行途中略有减弱（眼墙调整/中等切变），但仍保持台风级核心，为登陆浙江保存动能。',
          next: '接近琉球—东海后，副高西伸形态变化将使其转偏北分量，加速指向浙闽沿海。'
        },
        {
          id: 'b4', t: 234, title: '④ 东海加速北上逼近浙江',
          core: '7月10–11日，巴威进入东海后北分量显著加大，自约23°N/126°E加速北上至浙闽近海。副高西侧转向气流与槽前西南—偏南引导共同作用，移速明显加快。',
          secondary: '近岸浅水与陆地摩擦开始作用于外围环流，但核心仍在海上；地形诱生中尺度辐合将放大风雨。',
          intensity: '中心气压约950–955 hPa、风力台风级；登陆前夕仍维持紧实结构。',
          next: '即将在浙江玉环沿海登陆，登陆后迅速减弱并深入内陆。'
        },
        {
          id: 'b5', t: 264, title: '⑤ 玉环坎门登陆并深入内陆',
          core: '据浙江省气象台/新华社：第9号台风「巴威」中心于7月11日23时20分前后在浙江台州玉环坎门登陆，登陆时中心附近最大风力13级（40 m/s）、中心最低气压955 hPa（台风级）。登陆后向西北深入浙皖，强度迅速减弱为热带风暴。报道称其一小时内发生两次登陆过程。',
          secondary: '登陆后地形摩擦与水汽切断导致填塞加速；低层环流可继续北上，远距离水汽输送影响黄淮、华北乃至东北。',
          intensity: 'JMA路径显示登陆后气压升至970–990 hPa，风力降至强热带风暴—热带风暴；残涡北上过程中对流不对称。',
          next: '残涡继续北上黄淮—黄海一带，最终温带变性消散。'
        },
        {
          id: 'b6', t: 306, title: '⑥ 残涡北上与温带变性',
          core: '7月13–15日，低压残涡经黄淮转向黄海北部至日本海西侧，JMA于7月15日将其标注为温带气旋（class 6）。西风带与中纬斜压区接管引导，路径转为东北。',
          secondary: '冷空气侵入使系统斜压化，暖心结构瓦解；移速加快、风雨带北抬。',
          intensity: '中心气压回升至约990–994 hPa，已无台风级风力，但大范围降水风险仍在。',
          next: '生命史结束。可切换至「白海豚」对比同一副高背景下的长途西行与更慢登陆过程。'
        }
      ]
    },
    dolphin: {
      id: 'dolphin', kind: 'typhoon',
      title: '2026 第13号 · 白海豚 (Dolphin)',
      short: '白海豚', emoji: '🐬',
      intl: 'T2613 / 13W · Digital Typhoon 202613',
      peak: '超强台风 · 915 hPa · ~57 m/s（JMA 10分钟 110 kt）',
      note2015: '本复盘为2026年第13号台风「白海豚」，与2015/2020年同名台风无关。',
      sources: 'JMA Best Track（Digital Typhoon 202613）；浙江省气象台：8月9日17:30前后以强台风级（14级/42 m/s、945 hPa）登陆玉环坎门；CMA：约18:40乐清翁垟二次登陆；新华社对比巴威/白海豚副高传送带机制。',
      bounds: { lon0: 110, lon1: 185, lat0: 8, lat1: 36 },
      points: [{"t": 0, "time": "7/26 20:00", "lat": 12.7, "lon": 181.3, "p": 1006, "w": 0, "cls": 7, "note": "日界线附近扰动"}, {"t": 12, "time": "7/27 08:00", "lat": 13.2, "lon": 178.4, "p": 1002, "w": 35, "cls": 3, "note": "命名为白海豚"}, {"t": 24, "time": "7/27 20:00", "lat": 13.5, "lon": 175.2, "p": 998, "w": 40, "cls": 3, "note": "西行组织加强"}, {"t": 48, "time": "7/28 20:00", "lat": 13.5, "lon": 170.7, "p": 975, "w": 75, "cls": 5, "note": "升级台风"}, {"t": 72, "time": "7/29 20:00", "lat": 15.2, "lon": 167.6, "p": 955, "w": 90, "cls": 5, "note": "继续西行增强"}, {"t": 84, "time": "7/30 08:00", "lat": 16.4, "lon": 165.7, "p": 915, "w": 110, "cls": 5, "note": "生命史峰值 915hPa"}, {"t": 96, "time": "7/30 20:00", "lat": 17.5, "lon": 163.9, "p": 915, "w": 110, "cls": 5, "note": "维持超强西行"}, {"t": 120, "time": "7/31 20:00", "lat": 19.2, "lon": 160.2, "p": 920, "w": 105, "cls": 5, "note": "长途奔袭西进"}, {"t": 144, "time": "8/1 20:00", "lat": 21.6, "lon": 156.2, "p": 935, "w": 95, "cls": 5, "note": "副高南侧西偏北"}, {"t": 168, "time": "8/2 20:00", "lat": 23.6, "lon": 150.8, "p": 945, "w": 85, "cls": 5, "note": "强度波动(眼墙置换期)"}, {"t": 192, "time": "8/3 20:00", "lat": 25.0, "lon": 145.7, "p": 950, "w": 80, "cls": 5, "note": "接近日本以南洋面"}, {"t": 216, "time": "8/4 20:00", "lat": 25.2, "lon": 140.6, "p": 935, "w": 90, "cls": 5, "note": "西进并再增强"}, {"t": 240, "time": "8/5 20:00", "lat": 26.0, "lon": 136.2, "p": 940, "w": 85, "cls": 5, "note": "进入琉球海域"}, {"t": 264, "time": "8/6 20:00", "lat": 26.5, "lon": 131.4, "p": 950, "w": 70, "cls": 5, "note": "东海缓慢西行"}, {"t": 288, "time": "8/7 20:00", "lat": 27.2, "lon": 127.2, "p": 945, "w": 85, "cls": 5, "note": "强度拉锯"}, {"t": 312, "time": "8/8 20:00", "lat": 27.0, "lon": 124.8, "p": 945, "w": 75, "cls": 5, "note": "逼近浙江沿海减速"}, {"t": 324, "time": "8/9 08:00", "lat": 27.8, "lon": 123.2, "p": 950, "w": 70, "cls": 5, "note": "登陆前夕"}, {"t": 336, "time": "8/9 20:00", "lat": 28.1, "lon": 120.8, "p": 965, "w": 65, "cls": 5, "note": "登陆浙江玉环前后"}, {"t": 342, "time": "8/10 02:00", "lat": 27.7, "lon": 119.6, "p": 980, "w": 45, "cls": 3, "note": "二次登陆后减弱"}, {"t": 348, "time": "8/10 08:00", "lat": 28.2, "lon": 118.6, "p": 988, "w": 0, "cls": 2, "note": "深入浙闽赣"}, {"t": 360, "time": "8/10 20:00", "lat": 29.7, "lon": 117.0, "p": 992, "w": 0, "cls": 2, "note": "内陆填塞"}, {"t": 384, "time": "8/11 20:00", "lat": 30.6, "lon": 113.1, "p": 996, "w": 0, "cls": 2, "note": "江汉残涡"}, {"t": 414, "time": "8/13 02:00", "lat": 28.4, "lon": 116.0, "p": 998, "w": 0, "cls": 2, "note": "消散阶段"}],
      phases: [
        {
          id: 'd1', t: 0, title: '① 日界线附近生成 · 超长西行起点',
          core: '2026年7月26–27日，白海豚在约12.7°N / 181°E（日界线附近，较巴威生成点更偏东）组织并命名。新华社引浙江省气象台：它与巴威同样处在强盛副高南侧偏东“大气传送带”上，因此长途西行；但生成更偏东，海上续航更久。',
          secondary: '初始移速西行，β漂移提供缓慢北抬；广阔暖池为其后续爆发增强预留时间。',
          intensity: '命名后迅速加强，7月28日已达台风级（约975 hPa / 75 kt）。',
          next: '在高海温远洋将继续爆发增强，可能达到超强台风并多次眼墙置换。'
        },
        {
          id: 'd2', t: 84, title: '② 爆发增强达峰值 · 眼墙置换拉锯',
          core: '7月30日前后白海豚达到生命史峰值：JMA 915 hPa、110 kt。新华社指出其生命史中多次眼墙置换，强度在强台风与超强台风之间反复拉锯，环流直径一度超过1000公里，并与西南季风对接，水汽通道通畅。',
          secondary: '庞大环流使其转向层更深，但仍受副高南侧东风带约束，整体西行略北抬。',
          intensity: '峰值后维持超强—强台风档西进，强度波动对应眼墙置换周期。',
          next: '继续沿副高南缘奔袭琉球—东海，接近我国东部沿海。'
        },
        {
          id: 'd3', t: 216, title: '③ 西进琉球海域 · 强度再波动',
          core: '8月4–7日，白海豚西进至140°E–127°E一带（日本以南至琉球），强度在约935–950 hPa之间波动，多次出现再增强。引导气流仍以副高南侧为主，路径西—西偏北。',
          secondary: '岛屿链与中尺度环境可引起短时路径摆动；环流大、移速相对巴威偏慢。',
          intensity: '眼墙置换与季风水汽使其风雨圈偏大，极端短时强降水潜力高。',
          next: '接近东海时副高若减弱断裂，移速将进一步放缓，登陆风雨更持久。'
        },
        {
          id: 'd4', t: 312, title: '④ 副高减弱断裂 · 东海减速逼近',
          core: '8月8–9日白天，白海豚在东海西行逼近浙江。新华社引周玲丽：接近东海时恰逢副热带高压有所减弱断裂，引导气流不稳定，移速放缓（约15–20 km/h），“走得慢”意味着累计风雨更大。中央气象台一度发布台风红色预警。',
          secondary: '鞍型场/断裂副高使路径摆动与减速并存；近岸地形摩擦作用于庞大外围环流。',
          intensity: '登陆前仍维持强台风级核心（中方登陆评定14级/945 hPa），结构不对称但动能充足。',
          next: '即将在玉环—乐清一带双登陆，随后减弱深入内陆。'
        },
        {
          id: 'd5', t: 336, title: '⑤ 玉环坎门登陆 · 乐清二次登陆',
          core: '浙江省气象台：第13号台风「白海豚」中心于8月9日17时30分前后在台州玉环市坎门街道沿海登陆，登陆时强台风级、14级（42 m/s）、945 hPa。CMA英文稿：约18:40在温州乐清市翁垟街道沿海二次登陆。登陆后向西偏北减弱。',
          secondary: '双登陆间隔短，风雨在浙东南叠加；庞大环流使浙北、苏沪亦受外围影响。',
          intensity: '登陆后迅速降为热带风暴并填塞（JMA路径气压升至980–992 hPa）。',
          next: '残涡西进江西北部—湖北一带填塞消散。'
        },
        {
          id: 'd6', t: 360, title: '⑥ 内陆残涡填塞消散',
          core: '8月10–12日，低压残涡西进至赣鄂湘交界一带并逐渐填塞，JMA路径终点约28.4°N / 116°E、998 hPa。与巴威残涡北上黄淮不同，白海豚登陆后整体更偏西深入内陆。',
          secondary: '水汽与地形抬升仍可造成流域性暴雨，但系统已无台风级风力。',
          intensity: '暖心瓦解、气压回升，生命史结束。',
          next: '对比巴威：同为副高传送带西行并登陆玉环，但白海豚生成更东、移速更慢、环流更大、登陆更强。'
        }
      ]
    },
    zhengzhou: {
      id: 'zhengzhou', kind: 'rain',
      title: '2021 郑州「7·20」特大暴雨',
      short: '郑州7·20', emoji: '🌧️',
      intl: '「21·7」河南极端暴雨 · 郑州国家气象站',
      peak: '小时雨强 201.9 mm（7/20 16–17时）· 最大24h 645.6 mm',
      note2015: '数据引自中国气象局公开披露及国务院河南郑州“7·20”特大暴雨灾害调查报告相关公开内容；小时序列参考郑州国家站公开图表。',
      sources: '国务院调查报告（应急管理部公开）；中国气象局；维基百科汇总的郑州国家站小时雨量（含16–17时201.9 mm）；水汽机制参见IAP/JGR等关于烟花+副高与查帕卡远距离水汽输送研究。',
      bounds: { lon0: 104, lon1: 136.5, lat0: 17.5, lat1: 43 },
      points: [{"t": 0, "time": "7/17 00:00", "lat": 34.72, "lon": 113.65, "p": 1008, "w": 0, "cls": 2, "rain": 0, "note": "降水酝酿开始"}, {"t": 24, "time": "7/18 00:00", "lat": 34.72, "lon": 113.65, "p": 1006, "w": 0, "cls": 2, "rain": 5, "note": "水汽通道建立"}, {"t": 48, "time": "7/19 00:00", "lat": 34.72, "lon": 113.65, "p": 1004, "w": 0, "cls": 3, "rain": 20, "note": "暴雨逐渐加强"}, {"t": 62, "time": "7/19 14:00", "lat": 34.72, "lon": 113.65, "p": 1002, "w": 0, "cls": 3, "rain": 40, "note": "19日午后雨势加大"}, {"t": 72, "time": "7/20 00:00", "lat": 34.72, "lon": 113.65, "p": 1000, "w": 0, "cls": 4, "rain": 55, "note": "20日凌晨持续暴雨"}, {"t": 82, "time": "7/20 10:00", "lat": 34.72, "lon": 113.65, "p": 998, "w": 0, "cls": 4, "rain": 80, "note": "上午对流组织"}, {"t": 86, "time": "7/20 14:00", "lat": 34.72, "lon": 113.65, "p": 996, "w": 0, "cls": 5, "rain": 120, "note": "午后雨带合并"}, {"t": 87, "time": "7/20 15:00", "lat": 34.72, "lon": 113.65, "p": 995, "w": 0, "cls": 5, "rain": 160, "note": "15–16时 60.6mm"}, {"t": 88, "time": "7/20 16:00", "lat": 34.72, "lon": 113.65, "p": 994, "w": 0, "cls": 5, "rain": 201.9, "note": "16–17时 201.9mm 破纪录"}, {"t": 89, "time": "7/20 17:00", "lat": 34.72, "lon": 113.65, "p": 994, "w": 0, "cls": 5, "rain": 48.3, "note": "极值小时后仍暴雨"}, {"t": 92, "time": "7/20 20:00", "lat": 34.72, "lon": 113.65, "p": 996, "w": 0, "cls": 4, "rain": 25, "note": "夜间持续强降水"}, {"t": 100, "time": "7/21 04:00", "lat": 34.72, "lon": 113.65, "p": 998, "w": 0, "cls": 4, "rain": 15, "note": "24h累计达645.6mm"}, {"t": 108, "time": "7/21 12:00", "lat": 35.3, "lon": 113.9, "p": 999, "w": 0, "cls": 3, "rain": 10, "note": "雨带北抬新乡鹤壁"}, {"t": 120, "time": "7/22 00:00", "lat": 35.5, "lon": 114.2, "p": 1002, "w": 0, "cls": 2, "rain": 3, "note": "过程减弱收尾"}, {"t": 132, "time": "7/22 12:00", "lat": 35.6, "lon": 114.3, "p": 1005, "w": 0, "cls": 2, "rain": 0, "note": "强降水基本结束"}],
      phases: [
        {
          id: 'z1', t: 0, title: '① 异常环流与水汽引擎启动',
          core: '2021年7月中旬，西太平洋副热带高压异常偏北偏强。第6号台风「烟花」(In-Fa) 在东海一带活动，其与副高之间形成强盛东南—偏东低空急流；南海第7号台风「查帕卡」(Cempaka) 同时引导偏南气流。两条水汽输送带在黄淮—河南上空汇合，为中国气象局所称「21·7」河南极端暴雨提供超级水汽引擎。',
          secondary: '河南地处太行山、伏牛山与嵩山围合的喇叭口地形：偏东暖湿气流在山地迎风坡被迫抬升，边界层风速辐合增强。',
          intensity: '7月17日起郑州及周边开始出现降水并逐步加强；全省多站连续暴雨。',
          next: '水汽通量持续加大，黄淮低涡与切变线将停滞，雨带在郑州附近列车效应叠加。'
        },
        {
          id: 'z2', t: 48, title: '② 黄淮低涡停滞 · 雨带列车效应',
          core: '7月19–20日，黄淮低涡/切变线在河南中北部缓慢移动甚至停滞，中尺度对流系统（MCS）沿急流入口区反复生成东移，形成“列车效应”：多单体对流连续扫过同一区域。',
          secondary: '地形强迫使气流在郑州西侧山地前减速辐合；冷池出流边界触发新生对流，维持雨带几乎原地踏步。',
          intensity: '郑州19日14时至20日14时平均降水量达253 mm（公开报道）。过程累计雨量快速攀升。',
          next: '20日午后对流合并，16–17时将出现大陆小时雨强纪录级爆发。'
        },
        {
          id: 'z3', t: 86, title: '③ 16–17时极端暴雨核 · 201.9 mm/h',
          core: '7月20日16时至17时，郑州国家气象站测得小时雨量201.9 mm，突破中国大陆有气象记录以来小时雨强极值（国务院调查报告及中国气象局公开披露）。同日15–16时已达60.6 mm，显示极端雨核在合并停滞阶段突然加强。',
          secondary: '中尺度上：孤立强对流与雨带合并、低空急流核耦合、山地喇叭口辐合抬升叠加；低层高比湿（925 hPa ≥15 g/kg量级）使降水效率极高。',
          intensity: '据公开资料：7月17日20时–20日20时郑州三天雨量617.1 mm；20日04时–21日04时最大24小时雨量645.6 mm，接近当地年平均降水量（约640.8 mm）。',
          next: '极值小时后雨势仍强，城市内涝与地铁/隧道等次生灾害风险急剧升高。'
        },
        {
          id: 'z4', t: 100, title: '④ 雨带北抬 · 新乡鹤壁持续极端',
          core: '7月21日，强降水中心北抬至新乡、鹤壁一带；牧野站等出现2小时267.4 mm量级降水。双台风远距离水汽输送与副高南侧急流仍维持，系统缓慢东移北抬。',
          secondary: '太行山东麓迎风坡持续抬升，鹤壁等地过程累计面雨量居全省前列。',
          intensity: '河南多个国家级气象站刷新建站以来日/三日降水极值。',
          next: '22日起环流调整，水汽通道减弱，强降水过程收尾。'
        },
        {
          id: 'z5', t: 120, title: '⑤ 过程减弱与复盘启示',
          core: '7月22日前后，随着烟花东移、副高形态调整，偏东急流减弱，河南强降水过程趋于结束。国务院调查报告系统复盘了「7·20」灾害的极端性、致灾链条与城市防洪薄弱环节。',
          secondary: '气象学启示：远距离台风水汽+异常偏北副高+地形喇叭口+中尺度停滞，可在内陆城市群制造“年雨量级别”的短时降水。',
          intensity: '郑州国家站小时/24小时雨量均破1951年建站以来纪录。',
          next: '可切换至2026「巴威」「白海豚」对比副高传送带与登陆台风路径机制。'
        }
      ]
    }
  };

  let stormId = 'bavi';
  let scrub = 0, playing = false, raf = 0, canvas = null, rootEl = null;

  function storm() { return STORMS[stormId]; }
  function maxT() { const pts = storm().points; return pts[pts.length - 1].t; }
  function scrubToT(s) { return (s / 1000) * maxT(); }

  function interpAt(tVal) {
    const pts = storm().points;
    const kind = storm().kind;
    function pack(p) {
      if (kind === 'rain') {
        return Object.assign({}, p, { g: rainGrade(p.rain || 0), w: 0 });
      }
      return Object.assign({}, p, { g: gradeFrom(p.cls, p.p, p.w) });
    }
    if (tVal <= pts[0].t) return pack(pts[0]);
    if (tVal >= pts[pts.length - 1].t) return pack(pts[pts.length - 1]);
    let i = 0;
    while (i < pts.length - 1 && pts[i + 1].t < tVal) i++;
    const a = pts[i], b = pts[i + 1];
    const u = (tVal - a.t) / (b.t - a.t);
    const lerp = (x, y) => x + (y - x) * u;
    const base = {
      t: tVal, time: u < 0.5 ? a.time : b.time,
      lat: lerp(a.lat, b.lat), lon: lerp(a.lon, b.lon),
      p: Math.round(lerp(a.p, b.p)),
      w: Math.round(lerp(a.w || 0, b.w || 0)),
      cls: u < 0.5 ? a.cls : b.cls,
      note: u < 0.5 ? a.note : b.note,
      rain: (u < 0.5 ? (a.rain || 0) : (b.rain || 0)),
      u, i
    };
    return pack(base);
  }

  function phaseAt(tVal) {
    const phases = storm().phases;
    let cur = phases[0];
    for (const ph of phases) if (tVal >= ph.t) cur = ph;
    return cur;
  }

  function mapBounds() {
    const b = storm().bounds;
    return { lon0: b.lon0, lon1: b.lon1, lat0: b.lat0, lat1: b.lat1 };
  }

  function xy(lon, lat, w, h) {
    const b = mapBounds();
    const pad = 8;
    const x = pad + ((lon - b.lon0) / (b.lon1 - b.lon0)) * (w - pad * 2);
    const y = pad + ((b.lat1 - lat) / (b.lat1 - b.lat0)) * (h - pad * 2);
    return [x, y];
  }

  function drawCoast(ctx, w, h) {
    const coast = global.WXCoast;
    if (!coast || !coast.LAND) return;
    const b = mapBounds();
    ctx.fillStyle = 'rgba(22, 78, 62, 0.72)';
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.85)';
    ctx.lineWidth = 1.05;
    for (const ring of coast.LAND) {
      let any = false;
      for (let i = 0; i < ring.length; i++) {
        const lon = ring[i][0], lat = ring[i][1];
        if (lon >= b.lon0 - 1 && lon <= b.lon1 + 1 && lat >= b.lat0 - 1 && lat <= b.lat1 + 1) { any = true; break; }
      }
      if (!any) continue;
      ctx.beginPath();
      for (let i = 0; i < ring.length; i++) {
        const pt = xy(ring[i][0], ring[i][1], w, h);
        if (i === 0) ctx.moveTo(pt[0], pt[1]); else ctx.lineTo(pt[0], pt[1]);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  function pill(ctx, text, x, y, color, size, w, h) {
    size = size || 10;
    ctx.font = '600 ' + size + 'px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = tw + 10, ph = size + 7;
    let px = x, py = y;
    if (w) px = Math.max(3, Math.min(px, w - pw - 3));
    if (h) py = Math.max(3, Math.min(py, h - ph - 3));
    ctx.fillStyle = 'rgba(6,10,20,0.78)';
    ctx.strokeStyle = 'rgba(186,198,214,0.35)';
    ctx.lineWidth = 1;
    const r = 5;
    ctx.beginPath();
    ctx.moveTo(px + r, py);
    ctx.arcTo(px + pw, py, px + pw, py + ph, r);
    ctx.arcTo(px + pw, py + ph, px, py + ph, r);
    ctx.arcTo(px, py + ph, px, py, r);
    ctx.arcTo(px, py, px + pw, py, r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color || '#e2e8f0';
    ctx.fillText(text, px + 5, py + ph - 5);
    return { x: px, y: py, w: pw, h: ph };
  }

  function lerpTrack(track, t) {
    if (t <= track[0][0]) return track[0].slice(1);
    if (t >= track[track.length - 1][0]) return track[track.length - 1].slice(1);
    let i = 0;
    while (i < track.length - 1 && track[i + 1][0] < t) i++;
    const a = track[i], b = track[i + 1];
    const u = (t - a[0]) / (b[0] - a[0]);
    return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  }

  // JMA best track via Digital Typhoon, converted to hours from 2021-07-17 00:00 BJT
  const INFA = [
    [8, 20.7, 134.3], [20, 22.1, 133.0], [32, 22.6, 132.5], [44, 23.7, 132.1],
    [56, 23.9, 131.9], [68, 24.2, 131.2], [80, 24.5, 130.8], [86, 24.7, 129.8],
    [92, 24.6, 129.0], [98, 24.2, 128.2], [104, 24.2, 127.9], [116, 24.0, 126.6],
    [128, 23.3, 126.0], [140, 23.7, 125.5]
  ];
  const CEMPAKA = [
    [8, 18.9, 117.1], [20, 19.9, 115.8], [32, 20.3, 115.4], [44, 20.9, 113.6],
    [56, 20.9, 113.2], [68, 21.2, 112.5], [80, 21.3, 112.4], [92, 21.6, 112.1],
    [104, 21.9, 111.0], [116, 22.2, 110.0], [128, 22.2, 108.8], [140, 21.4, 107.3]
  ];

  // Zhengzhou national station hourly rain, hour-ending labels.
  // 7/20 01h through 7/21 12h, from the published station series (peak 16–17h = 201.9).
  const ZZ_HOURLY = [
    4.1, 2.5, 1.3, 8.1, 11.3, 20.7, 6.8, 6.6, 10.2, 11.9, 18.2, 7,
    13.6, 30.6, 12.3, 60.6, 201.9, 48.3, 28.7, 22.5, 27.7, 25, 21.9, 11.1,
    13.4, 3, 15.3, 17, 10.3, 6.1, 4.2, 3.3, 10, 2.8, 0, 0
  ];

  function drawGeoOverlays(ctx, w, h) {
    const coast = global.WXCoast;
    if (!coast) return;
    if (coast.HENAN) {
      ctx.save();
      ctx.shadowColor = 'rgba(250, 204, 21, 0.55)';
      ctx.shadowBlur = 8;
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.fillStyle = 'rgba(250, 204, 21, 0.06)';
      coast.HENAN.forEach(function (ring) {
        ctx.beginPath();
        ring.forEach(function (pt, i) {
          const q = xy(pt[0], pt[1], w, h);
          if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }
    if (coast.YELLOW) {
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.7)';
      ctx.lineWidth = 1.5;
      coast.YELLOW.forEach(function (line) {
        ctx.beginPath();
        line.forEach(function (pt, i) {
          const q = xy(pt[0], pt[1], w, h);
          if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
        });
        ctx.stroke();
      });
    }
  }

  function drawTerrainHenan(ctx, w, h) {
    function ridge(pts, width, color) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      pts.forEach(function (p, i) {
        const q = xy(p[0], p[1], w, h);
        if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
      });
      ctx.stroke();
    }
    // layered relief: outer umber glow, inner ochre crest
    const taihang = [[112.6, 39.2], [113.1, 38.2], [113.4, 37.2], [113.6, 36.3], [113.5, 35.5], [113.2, 35.15]];
    const funiu = [[110.6, 33.55], [111.4, 33.7], [112.2, 33.55], [112.9, 33.35], [113.3, 33.15]];
    const song = [[112.75, 34.42], [113.05, 34.52], [113.28, 34.46]];
    ridge(taihang, 16, 'rgba(92, 58, 28, 0.28)');
    ridge(taihang, 9, 'rgba(161, 106, 52, 0.42)');
    ridge(taihang, 3.2, 'rgba(232, 184, 110, 0.75)');
    ridge(funiu, 15, 'rgba(92, 58, 28, 0.26)');
    ridge(funiu, 8, 'rgba(161, 106, 52, 0.40)');
    ridge(funiu, 3, 'rgba(232, 184, 110, 0.72)');
    ridge(song, 12, 'rgba(120, 72, 32, 0.35)');
    ridge(song, 4, 'rgba(245, 196, 120, 0.85)');

    // funnel opening eastward
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.28)';
    ctx.lineWidth = 1.2;
    const mouth = [[113.3, 35.3], [114.6, 34.8], [113.2, 33.4]];
    ctx.beginPath();
    mouth.forEach(function (p, i) {
      const q = xy(p[0], p[1], w, h);
      if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawSpiral(ctx, x, y, R, color, spin) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    for (let arm = 0; arm < 3; arm++) {
      ctx.beginPath();
      for (let i = 0; i <= 28; i++) {
        const a = arm * (Math.PI * 2 / 3) + i * 0.22;
        const rr = 1.6 + i * (R / 28);
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr * 0.92;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function bezierPoint(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return [
      u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0],
      u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]
    ];
  }

  function drawMoistureRiver(ctx, p0, p1, p2, p3, color, width, phase) {
    ctx.save();
    ctx.lineCap = 'round';
    for (let k = -1; k <= 1; k++) {
      ctx.strokeStyle = color;
      ctx.globalAlpha = k === 0 ? 0.55 : 0.22;
      ctx.lineWidth = k === 0 ? width : width * 0.45;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const pt = bezierPoint(p0, p1, p2, p3, t);
        const nx = -(p3[1] - p0[1]), ny = (p3[0] - p0[0]);
        const nl = Math.hypot(nx, ny) || 1;
        const off = k * 3.2;
        const x = pt[0] + nx / nl * off;
        const y = pt[1] + ny / nl * off;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#a5f3fc';
    const now = performance.now() / 1400;
    for (let i = 0; i < 9; i++) {
      const t = (i / 9 + now + phase) % 1;
      const pt = bezierPoint(p0, p1, p2, p3, t);
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function radarColor(dbz, a) {
    if (dbz >= 60) return 'rgba(192, 38, 211,' + a + ')';
    if (dbz >= 50) return 'rgba(239, 68, 68,' + a + ')';
    if (dbz >= 40) return 'rgba(249, 115, 22,' + a + ')';
    if (dbz >= 30) return 'rgba(250, 204, 21,' + a + ')';
    return 'rgba(34, 197, 94,' + a + ')';
  }

  function drawRadar(ctx, w, h, cur) {
    const t = cur.t;
    const cells = [];
    // evolve: early slope showers, train, peak core, northward shift
    if (t < 48) {
      cells.push([112.7, 35.3, 0.55, 28], [112.4, 33.7, 0.45, 26], [113.1, 34.6, 0.35, 32]);
    } else if (t < 72) {
      cells.push([112.9, 35.4, 0.8, 36], [112.6, 33.8, 0.7, 34], [113.4, 34.8, 0.85, 42], [114.1, 34.6, 0.6, 38]);
    } else if (t < 86) {
      cells.push([113.2, 35.1, 0.9, 42], [113.6, 34.7, 1.0, 46], [114.2, 34.5, 0.8, 40], [112.8, 34.2, 0.7, 38]);
    } else if (t < 90) {
      const pulse = 0.85 + 0.15 * Math.sin(performance.now() / 220);
      cells.push([113.65, 34.72, 1.15 * pulse, 66], [113.3, 34.9, 0.7, 50], [114.0, 34.5, 0.65, 45], [113.5, 34.3, 0.55, 40]);
    } else if (t < 108) {
      cells.push([113.7, 34.8, 0.8, 42], [114.0, 35.3, 0.9, 48], [114.3, 35.6, 0.7, 40]);
    } else {
      cells.push([114.2, 35.6, 0.7, 34], [114.5, 36.0, 0.55, 28], [113.9, 35.2, 0.45, 26]);
    }
    cells.forEach(function (c) {
      const q = xy(c[0], c[1], w, h);
      const R = (10 + c[2] * 16) * (w < 420 ? 0.85 : 1);
      const g = ctx.createRadialGradient(q[0], q[1], 1, q[0], q[1], R);
      g.addColorStop(0, radarColor(c[3], 0.82));
      g.addColorStop(0.45, radarColor(Math.max(25, c[3] - 12), 0.45));
      g.addColorStop(1, 'rgba(34,197,94,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(q[0], q[1], R * 1.15, R * 0.85, -0.3, 0, Math.PI * 2);
      ctx.fill();
    });
    if (t >= 86 && t < 90) {
      const zz = xy(113.65, 34.72, w, h);
      ctx.strokeStyle = 'rgba(251, 207, 232, 0.9)';
      ctx.lineWidth = 1.6;
      const rr = 16 + 3 * Math.sin(performance.now() / 180);
      ctx.beginPath(); ctx.arc(zz[0], zz[1], rr, 0, Math.PI * 2); ctx.stroke();
      // convergence arrows
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + 0.4;
        const x1 = zz[0] + Math.cos(a) * 28;
        const y1 = zz[1] + Math.sin(a) * 22;
        const x2 = zz[0] + Math.cos(a) * 14;
        const y2 = zz[1] + Math.sin(a) * 11;
        U().arrow(ctx, x1, y1, x2, y2, 'rgba(253,224,71,0.85)', 1.3);
      }
    }
  }

  function drawSparkline(ctx, w, h, cur) {
    const mobile = w < 480;
    const bw = mobile ? 118 : 168;
    const bh = mobile ? 46 : 58;
    const x0 = w - bw - 6;
    const y0 = h - bh - 6;
    ctx.fillStyle = 'rgba(6,10,20,0.78)';
    ctx.strokeStyle = 'rgba(234,184,102,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.rect(x0, y0, bw, bh);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = (mobile ? 8 : 9) + 'px sans-serif';
    ctx.fillText('郑州小时雨量 mm/h', x0 + 5, y0 + 10);

    const n = ZZ_HOURLY.length;
    const maxR = 201.9;
    const plotX = x0 + 4;
    const plotY = y0 + 14;
    const plotW = bw - 8;
    const plotH = bh - 18;
    const gap = 1;
    const barW = Math.max(1.2, (plotW - gap * n) / n);
    // highlight hour: interval ending
    let hi = -1;
    if (cur.t >= 72 && cur.t < 72 + n) hi = Math.min(n - 1, Math.floor(cur.t - 72));
    for (let i = 0; i < n; i++) {
      const val = ZZ_HOURLY[i];
      const bhgt = (val / maxR) * plotH;
      const x = plotX + i * (barW + gap);
      const y = plotY + plotH - bhgt;
      ctx.fillStyle = i === hi ? (val >= 150 ? '#e879f9' : '#fbbf24') : 'rgba(56,189,248,0.55)';
      ctx.fillRect(x, y, barW, Math.max(0.6, bhgt));
    }
  }

  function drawRainSystems(ctx, w, h, cur, phaseIdx) {
    const mobile = w < 480;
    const spin = performance.now() / 500;

    // subtropical high, north of the moisture corridor
    const lonC = 128.5, latC = 34.2, rx = 6.2, ry = 3.4;
    ctx.fillStyle = 'rgba(248,113,113,0.13)';
    ctx.strokeStyle = 'rgba(248,113,113,0.62)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const p = xy(lonC + Math.cos(a) * rx, latC + Math.sin(a) * ry, w, h);
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    const hp = xy(lonC, latC, w, h);
    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('H', hp[0] - 5, hp[1] + 4);

    const infaLL = lerpTrack(INFA, cur.t);
    const cemLL = lerpTrack(CEMPAKA, cur.t);
    const infa = xy(infaLL[1], infaLL[0], w, h);
    const cem = xy(cemLL[1], cemLL[0], w, h);
    drawSpiral(ctx, infa[0], infa[1], mobile ? 11 : 15, '#fdba74', spin);
    drawSpiral(ctx, cem[0], cem[1], mobile ? 9 : 12, '#7dd3fc', -spin * 0.9);

    const zz = xy(113.65, 34.72, w, h);

    // curved easterly moisture river: In-Fa -> south of subtropical high -> Henan
    const e0 = [infa[0] - 6, infa[1] - 2];
    const e3 = [zz[0] + 10, zz[1] + 2];
    const e1 = xy(Math.min(infaLL[1] - 2.2, 126), infaLL[0] + 2.4, w, h);
    const e2 = xy(118.2, 33.6, w, h);
    drawMoistureRiver(ctx, e0, e1, e2, e3, '#22d3ee', mobile ? 5 : 7, 0);

    // southerly feed from Cempaka
    const s0 = [cem[0], cem[1] - 6];
    const s3 = [zz[0] - 2, zz[1] + 8];
    const s1 = xy(cemLL[1] + 0.4, cemLL[0] + 4.5, w, h);
    const s2 = xy(113.2, 29.5, w, h);
    drawMoistureRiver(ctx, s0, s1, s2, s3, '#38bdf8', mobile ? 3.4 : 4.6, 0.35);

    // Huang-Huai vortex
    const vor = xy(114.6, 35.6, w, h);
    ctx.strokeStyle = 'rgba(196,181,253,0.8)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.arc(vor[0], vor[1], mobile ? 8 : 11, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    drawRadar(ctx, w, h, cur);

    // Zhengzhou star
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(zz[0], zz[1], 2.6, 0, Math.PI * 2);
    ctx.fill();

    // labels — separated pills
    pill(ctx, '郑州 ★', zz[0] + 10, zz[1] + 10, '#fde68a', mobile ? 9 : 11, w, h);
    const mtn = xy(110.6, 37.4, w, h);
    pill(ctx, mobile ? '太行/伏牛山' : '太行山 · 伏牛山', mtn[0], mtn[1], '#fcd34d', mobile ? 9 : 10, w, h);
    // keep 台风烟花 left of the vortex and above the sparkline
    pill(ctx, '台风烟花', infa[0] - (mobile ? 4 : 62), infa[1] - (mobile ? 42 : 26), '#fdba74', mobile ? 9 : 10, w, h);
    pill(ctx, '查帕卡', cem[0] + 12, cem[1] + 6, '#7dd3fc', mobile ? 9 : 10, w, h);
    pill(ctx, '偏北副高 H', hp[0] - 18, hp[1] - 30, '#fca5a5', mobile ? 9 : 10, w, h);
    const jet = bezierPoint(e0, e1, e2, e3, 0.42);
    pill(ctx, '偏东水汽急流', jet[0] - 8, jet[1] + 12, '#67e8f9', mobile ? 9 : 10, w, h);
    if (!mobile) {
      const yr = xy(116.6, 37.2, w, h);
      pill(ctx, '黄河', yr[0], yr[1], '#7dd3fc', 9, w, h);
      const hn = xy(111.2, 32.6, w, h);
      pill(ctx, '河南省', hn[0], hn[1], '#fde68a', 9, w, h);
      pill(ctx, '黄淮低涡', vor[0] + 14, vor[1] + 8, '#c4b5fd', 9, w, h);
    }

    drawSparkline(ctx, w, h, cur);
  }

  function drawMap(ctx, w, h, cur) {
    const og = ctx.createLinearGradient(0, 0, 0, h);
    og.addColorStop(0, '#06101f'); og.addColorStop(0.55, '#0a1a30'); og.addColorStop(1, '#071525');
    ctx.fillStyle = og; ctx.fillRect(0, 0, w, h);

    const b = mapBounds();
    ctx.strokeStyle = 'rgba(148,163,184,0.16)'; ctx.lineWidth = 1;
    for (let lon = Math.ceil(b.lon0 / 5) * 5; lon <= b.lon1; lon += 5) {
      const a = xy(lon, b.lat0, w, h), c = xy(lon, b.lat1, w, h);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
      if (lon % 10 === 0) U().label(ctx, lon + '°E', a[0] + 2, h - 6, '#64748b', 8);
    }
    for (let lat = Math.ceil(b.lat0 / 5) * 5; lat <= b.lat1; lat += 5) {
      const a = xy(b.lon0, lat, w, h), c = xy(b.lon1, lat, w, h);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
      U().label(ctx, lat + '°N', 4, a[1] - 2, '#64748b', 8);
    }

    if (storm().kind !== 'rain') {
      ctx.strokeStyle = 'rgba(251,146,60,0.32)'; ctx.lineWidth = 7;
      ctx.beginPath();
      [[122,22],[126,26],[130,30],[135,34],[140,36],[148,38]].forEach(function (p, i) {
        const q = xy(p[0], p[1], w, h);
        if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
      });
      ctx.stroke();
      const k = xy(132, 32, w, h);
      U().label(ctx, '黑潮暖流', k[0], k[1] - 6, '#fdba74', 9);
    }

    drawCoast(ctx, w, h);

    if (storm().kind === 'rain') {
      drawGeoOverlays(ctx, w, h);
    } else {
      [[108, 32, '中国大陆'], [120.5, 23.5, '台湾'], [110, 19, '海南'],
       [122, 12, '菲律宾'], [127.5, 37.5, '朝鲜半岛'], [138, 36, '日本']].forEach(function (row) {
        const lo = row[0], la = row[1], tx = row[2];
        if (lo < b.lon0 || lo > b.lon1 || la < b.lat0 || la > b.lat1) return;
        const q = xy(lo, la, w, h);
        U().label(ctx, tx, q[0], q[1], '#86efac', 9);
      });
    }

    const ph = phaseAt(cur.t);
    const phaseIdx = storm().phases.findIndex(function (p) { return p.id === ph.id; });

    if (storm().kind === 'rain') {
      drawTerrainHenan(ctx, w, h);
      drawRainSystems(ctx, w, h, cur, phaseIdx);
    } else {
      drawSubhigh(ctx, w, h, stormId, phaseIdx, cur);
      drawTrough(ctx, w, h, stormId, phaseIdx, cur);
      drawSteerArrow(ctx, w, h, stormId, phaseIdx, cur);
      const pts = storm().points;
      ctx.lineWidth = 2.4;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b2 = pts[i + 1];
        ctx.strokeStyle = gradeColor(gradeFrom(a.cls, a.p, a.w));
        const p1 = xy(a.lon, a.lat, w, h), p2 = xy(b2.lon, b2.lat, w, h);
        ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
      }
      pts.forEach(function (p, i) {
        const q = xy(p.lon, p.lat, w, h);
        ctx.fillStyle = gradeColor(gradeFrom(p.cls, p.p, p.w));
        ctx.beginPath(); ctx.arc(q[0], q[1], (i === 0 || i === pts.length - 1) ? 4 : 2.6, 0, Math.PI * 2); ctx.fill();
      });
      const cxy = xy(cur.lon, cur.lat, w, h);
      const R = 8 + (cur.w || (1010 - cur.p) * 0.12) * 0.22;
      ctx.strokeStyle = gradeColor(cur.g);
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cxy[0], cxy[1], R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const ang = performance.now() / 400;
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cxy[0], cxy[1], R * 0.7, ang, ang + 1.8); ctx.stroke();
      const bubble = cur.note || ph.title;
      ctx.fillStyle = 'rgba(8,16,32,0.78)';
      const bw = Math.min(w * 0.58, 220);
      ctx.fillRect(Math.min(cxy[0] + 10, w - bw - 4), Math.max(4, cxy[1] - 28), bw, 22);
      U().label(ctx, bubble, Math.min(cxy[0] + 14, w - bw), Math.max(18, cxy[1] - 13), '#eab866', 10);
    }

    const title = storm().kind === 'rain'
      ? '郑州7·20 · 真实海岸 · 地形喇叭口 · 双台风水汽'
      : (storm().short + ' · 2026 JMA最佳路径（时间UTC+8）');
    pill(ctx, title, 6, 4, '#e2e8f0', w < 480 ? 8 : 10, w, h);
  }

  function drawSubhigh(ctx, w, h, id, phaseIdx, cur) {
    let lonC = 145, latC = 28, rx = 18, ry = 8;
    if (id === 'bavi') {
      lonC = 148 - phaseIdx * 2.5; latC = 30 + phaseIdx * 0.6; rx = 20; ry = 7;
      if (phaseIdx >= 3) { lonC = 142; latC = 32; rx = 16; }
      if (phaseIdx >= 4) { lonC = 150; latC = 30; rx = 12; }
    } else {
      lonC = 155 - phaseIdx * 3; latC = 28 + phaseIdx * 0.5; rx = 22; ry = 8;
      if (phaseIdx >= 3) { lonC = 140; latC = 30; rx = 14; }
      if (phaseIdx >= 4) { lonC = 148; latC = 29; rx = 10; }
    }
    ctx.fillStyle = 'rgba(248,113,113,0.12)';
    ctx.strokeStyle = 'rgba(248,113,113,0.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const p = xy(lonC + Math.cos(a) * rx, latC + Math.sin(a) * ry, w, h);
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    const hp = xy(lonC, latC, w, h);
    ctx.fillStyle = '#f87171'; ctx.font = 'bold 14px sans-serif';
    ctx.fillText('H', hp[0] - 6, hp[1] + 5);
    U().label(ctx, '副高 5880', hp[0] - 22, hp[1] + 18, '#fca5a5', 8);
  }

  function drawTrough(ctx, w, h, id, phaseIdx, cur) {
    if (phaseIdx < 3) return;
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(96,165,250,0.7)'; ctx.lineWidth = 2;
    let pts = id === 'bavi'
      ? [[112, 48], [116, 42], [118, 36], [120, 30]]
      : [[118, 40], [122, 34], [124, 30], [125, 26]];
    if (id === 'bavi' && phaseIdx >= 5) pts = [[118, 48], [122, 42], [126, 36], [130, 32]];
    ctx.beginPath();
    pts.forEach(function (p, i) {
      const q = xy(p[0], p[1], w, h);
      if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
    });
    ctx.stroke(); ctx.setLineDash([]);
    const a = xy(pts[1][0], pts[1][1], w, h);
    U().arrow(ctx, a[0] - 18, a[1] - 8, a[0] + 4, a[1] + 22, '#60a5fa', 1.5);
    U().label(ctx, '西风槽/冷空气', a[0] - 36, a[1] - 12, '#93c5fd', 9);
  }

  function drawSteerArrow(ctx, w, h, id, phaseIdx, cur) {
    const c = xy(cur.lon, cur.lat, w, h);
    let ang = Math.PI, lab = '引导气流：偏西', len = 34;
    if (id === 'bavi') {
      if (phaseIdx <= 2) { ang = Math.PI + 0.15; lab = '引导：偏西（副高南侧）'; }
      else if (phaseIdx === 3) { ang = -Math.PI / 2 + 0.35; lab = '引导：北北西（东海加速）'; }
      else if (phaseIdx === 4) { ang = -Math.PI / 2 - 0.4; lab = '引导：西北（登陆深入）'; }
      else { ang = -Math.PI / 2 + 0.7; lab = '引导：东北（残涡变性）'; }
    } else {
      if (phaseIdx <= 2) { ang = Math.PI + 0.2; lab = '引导：西—西偏北'; }
      else if (phaseIdx === 3) { ang = Math.PI + 0.35; lab = '引导：西偏北减速'; len = 22; }
      else if (phaseIdx === 4) { ang = Math.PI + 0.45; lab = '引导：西偏北登陆'; }
      else { ang = Math.PI + 0.2; lab = '引导：偏西内陆填塞'; }
    }
    U().arrow(ctx, c[0], c[1], c[0] + Math.cos(ang) * len, c[1] + Math.sin(ang) * len, '#eab866', 2.2);
    U().label(ctx, lab, 10, h - 10, '#eab866', 10);
  }

  function updateUI() {
    if (!rootEl) return;
    const tVal = scrubToT(scrub);
    const cur = interpAt(tVal);
    const ph = phaseAt(tVal);
    const tel = rootEl.querySelector('#hist-tel');
    if (tel) {
      if (storm().kind === 'rain') {
        U().telemetry(tel, [
          { k: '时间(北京时)', v: '2021/' + cur.time },
          { k: '焦点', v: '郑州国家站 · 34.7°N 113.7°E' },
          { k: '小时雨强', v: (cur.rain || 0).toFixed(1) + ' mm/h' },
          { k: '阶段', v: gradeZh(cur.g) },
          { k: '备注', v: cur.note || '—' }
        ]);
      } else {
        U().telemetry(tel, [
          { k: '时间(UTC+8)', v: '2026/' + cur.time },
          { k: '中心位置', v: cur.lat.toFixed(1) + '°N ' + cur.lon.toFixed(1) + '°E' },
          { k: '强度', v: gradeZh(cur.g) + ' · ' + cur.p + ' hPa' },
          { k: '最大风速', v: (cur.w ? kt2ms(cur.w) + ' m/s' : '—') + (cur.w ? ' (' + cur.w + ' kt)' : '') },
          { k: '阶段备注', v: cur.note || '—' }
        ]);
      }
    }
    const box = rootEl.querySelector('#hist-cause');
    if (box) {
      const k1 = storm().kind === 'rain' ? '🧭 核心环流与水汽引擎' : '🧭 核心引导机制';
      const k2 = storm().kind === 'rain' ? '⛰️ 地形强迫与低空急流' : '⚙️ 次级动力与局地转向';
      const k3 = storm().kind === 'rain' ? '📡 中尺度爆发机制' : '🌊 强度与结构联动';
      const k4 = storm().kind === 'rain' ? '📊 实测雨量与下一阶段' : '🔭 下一阶段转折预告';
      box.innerHTML =
        '<div class="hist-phase-title">' + ph.title + '</div>' +
        '<div class="hist-cause-grid">' +
        '<div class="hist-cause-card"><div class="k">' + k1 + '</div><p>' + ph.core + '</p></div>' +
        '<div class="hist-cause-card"><div class="k">' + k2 + '</div><p>' + ph.secondary + '</p></div>' +
        '<div class="hist-cause-card"><div class="k">' + k3 + '</div><p>' + ph.intensity + '</p></div>' +
        '<div class="hist-cause-card"><div class="k">' + k4 + '</div><p>' + ph.next + '</p></div>' +
        '</div>';
    }
    rootEl.querySelectorAll('.hist-stage').forEach(function (el) {
      el.classList.toggle('active', el.dataset.pid === ph.id);
    });
    const slider = rootEl.querySelector('#hist-scrub');
    if (slider && +slider.value !== scrub) slider.value = String(scrub);
    const read = rootEl.querySelector('#hist-scrub-read');
    if (read) {
      const yr = storm().kind === 'rain' ? '2021/' : '2026/';
      read.textContent = yr + cur.time + ' · ' + (storm().kind === 'rain' ? ((cur.rain || 0).toFixed(1) + ' mm/h') : gradeZh(cur.g));
    }
  }

  function frame() {
    if (!canvas) return;
    const fit = U().fitCanvas(canvas);
    drawMap(fit.ctx, fit.w, fit.h, interpAt(scrubToT(scrub)));
    if (playing) {
      scrub = Math.min(1000, scrub + 1.15);
      if (scrub >= 1000) { playing = false; const btn = rootEl && rootEl.querySelector('#hist-play'); if (btn) btn.textContent = '▶ 自动演示'; }
      updateUI();
    }
    raf = requestAnimationFrame(frame);
  }

  function setStorm(id) {
    stormId = id; scrub = 0; buildStagePills(); updateUI();
    if (global.WXSound) WXSound.playModule();
  }

  function buildStagePills() {
    const host = rootEl.querySelector('#hist-stages');
    if (!host) return;
    host.innerHTML = '';
    storm().phases.forEach(function (ph) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip hist-stage'; b.dataset.pid = ph.id;
      b.textContent = ph.title.replace(/^[①-⑨]\s*/, '').slice(0, 14);
      b.title = ph.title;
      b.addEventListener('click', function () {
        scrub = (ph.t / maxT()) * 1000; updateUI();
        if (global.WXSound) WXSound.playClick();
      });
      host.appendChild(b);
    });
  }

  function open() {
    if (rootEl) { rootEl.classList.add('open'); document.body.classList.add('hist-open'); return; }
    const wrap = document.createElement('div');
    wrap.id = 'history-studio'; wrap.className = 'history-studio open';
    wrap.innerHTML =
      '<div class="history-panel glass">' +
      '<div class="history-top">' +
      '<div><h2>📜 历史回顾复盘室</h2><p class="hint">2026台风 · 2021郑州7·20 · Natural Earth真实海岸 · 可手动拨动</p></div>' +
      '<button type="button" class="btn" id="hist-back">← 返回实验室</button></div>' +
      '<div class="hist-switch" id="hist-switch"></div>' +
      '<div class="hist-note" id="hist-note"></div>' +
      '<div class="hist-lab-grid">' +
      '<div><div class="canvas-wrap hist-canvas-wrap"><canvas id="hist-cv"></canvas></div>' +
      '<div class="telemetry" id="hist-tel"></div></div>' +
      '<div class="hist-side">' +
      '<div class="hist-transport">' +
      '<button type="button" class="chip" id="hist-prev">◀ 上一转折</button>' +
      '<button type="button" class="btn gold" id="hist-play">▶ 自动演示</button>' +
      '<button type="button" class="chip" id="hist-next">下一转折 ▶</button></div>' +
      '<div class="slider hist-scrubber"><div class="top"><span>手动拨动时间轴</span><span class="val" id="hist-scrub-read"></span></div>' +
      '<input id="hist-scrub" type="range" min="0" max="1000" value="0"></div>' +
      '<div class="preset-row" id="hist-stages"></div></div></div>' +
      '<div id="hist-cause" class="hist-cause"></div>' +
      '<div class="hist-sources" id="hist-sources"></div></div>';
    document.body.appendChild(wrap);
    rootEl = wrap; canvas = wrap.querySelector('#hist-cv');

    U().makeButtons(wrap.querySelector('#hist-switch'), [
      { label: '🌀 2026 第9号 · 巴威', id: 'bavi' },
      { label: '🐬 2026 第13号 · 白海豚', id: 'dolphin' },
      { label: '🌧️ 2021 郑州「7·20」', id: 'zhengzhou' }
    ], function (it) {
      setStorm(it.id);
      wrap.querySelector('#hist-note').innerHTML = storm().note2015
        ? '<b>说明：</b>' + storm().note2015
        : '<b>峰值：</b>' + storm().peak + ' · <b>编号：</b>' + storm().intl;
      wrap.querySelector('#hist-sources').textContent = '数据来源：' + storm().sources;
    }, 0);

    wrap.querySelector('#hist-note').innerHTML = '<b>峰值：</b>' + storm().peak + ' · <b>编号：</b>' + storm().intl;
    wrap.querySelector('#hist-sources').textContent = '数据来源：' + storm().sources;
    buildStagePills();

    const scrubber = wrap.querySelector('#hist-scrub');
    scrubber.addEventListener('input', function () {
      scrub = +scrubber.value; playing = false;
      wrap.querySelector('#hist-play').textContent = '▶ 自动演示';
      if (global.WXSound) WXSound.playTick(scrub / 1000);
      updateUI();
    });
    wrap.querySelector('#hist-play').addEventListener('click', function () {
      playing = !playing;
      wrap.querySelector('#hist-play').textContent = playing ? '⏸ 暂停' : '▶ 自动演示';
      if (scrub >= 1000) scrub = 0;
      if (global.WXSound) WXSound.playClick();
    });
    wrap.querySelector('#hist-prev').addEventListener('click', function () {
      const phases = storm().phases, tVal = scrubToT(scrub);
      let prev = phases[0];
      for (const ph of phases) { if (ph.t < tVal - 0.5) prev = ph; }
      scrub = (prev.t / maxT()) * 1000; updateUI();
      if (global.WXSound) WXSound.playClick();
    });
    wrap.querySelector('#hist-next').addEventListener('click', function () {
      const phases = storm().phases, tVal = scrubToT(scrub);
      const next = phases.find(function (ph) { return ph.t > tVal + 0.5; }) || phases[phases.length - 1];
      scrub = (next.t / maxT()) * 1000; updateUI();
      if (global.WXSound) WXSound.playClick();
    });
    wrap.querySelector('#hist-back').addEventListener('click', function () { close(); });

    document.body.classList.add('hist-open');
    updateUI(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    if (global.WXSound) WXSound.playModule();
  }

  function close() {
    playing = false;
    if (rootEl) { rootEl.classList.remove('open'); rootEl.remove(); rootEl = null; canvas = null; }
    document.body.classList.remove('hist-open'); cancelAnimationFrame(raf);
    if (global.WXSound) WXSound.playClick();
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

  global.WXHistory = { open: open, close: close, STORMS: STORMS };
})(window);

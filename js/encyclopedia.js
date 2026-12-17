/* 全站气象百科知识库 */
(function (global) {
  'use strict';
  const DB = [
    // 锋面
    { id:'cold-front', mod:'fronts', tag:'锋面', title:'冷锋（快行 / 慢行与寒潮）', sum:'冷气团主动推进，暖湿空气被强烈抬升。',
      body:'<p><b>冷锋</b>是冷气团主动向暖气团推进形成的锋面。快行冷锋坡度陡、抬升猛烈，常伴雷暴、冰雹、大风；慢行冷锋坡度缓，降水带较宽。</p><p>中国冬半年寒潮南下就是典型快行冷锋：锋后偏北大风、剧烈降温、雨雪。锋面坡度大致 1/50～1/100。</p><ul><li>降水主要在<strong>锋后</strong></li><li>云系：积雨云→雨层云→层积云</li><li>过境：气温骤降、气压升、风向突变</li></ul>' },
    { id:'warm-front', mod:'fronts', tag:'锋面', title:'暖锋', sum:'暖气团沿冷气团缓缓爬升，雨区宽广绵长。',
      body:'<p><b>暖锋</b>是暖气团主动爬上冷气团。坡度约 1/100～1/200，云系自远而近：卷云→卷层云→高层云→雨层云，连续性降水多在<strong>锋前</strong>。</p><p>春季江南“春雨绵绵”常与暖锋或切变线有关。过境后气温升高、湿度增加。</p>' },
    { id:'stationary-front', mod:'fronts', tag:'锋面', title:'准静止锋（江淮梅雨与昆明准静止锋）', sum:'冷暖势力相当，锋面徘徊，阴雨持久。',
      body:'<p>冷暖气团势力相当，锋面移动缓慢或来回摆动，称为<strong>准静止锋</strong>。</p><table><tr><th>名称</th><th>特征</th></tr><tr><td>江淮准静止锋</td><td>梅雨季节，持续阴雨，暴雨带摆动</td></tr><tr><td>昆明准静止锋</td><td>云贵高原冬季，贵阳阴冷、昆明晴暖</td></tr></table><p>地形阻挡也会使锋面停滞，形成地形准静止锋。</p>' },
    { id:'occluded-front', mod:'fronts', tag:'锋面', title:'锢囚锋', sum:'冷锋追上暖锋，暖空气被抬离地面。',
      body:'<p>在温带气旋成熟到衰老阶段，冷锋追上暖锋，暖气团被抬离地面，形成<strong>锢囚锋</strong>。地面附近是两股冷空气相遇，降水复杂、云系深厚。</p><p>常出现在气旋中心附近，标志系统开始填塞衰减。</p>' },
    { id:'front-compare', mod:'fronts', tag:'对比', title:'四大锋面特征对比表', sum:'冷暖静锢：坡度、雨区、天气一表看懂。',
      body:'<table><tr><th>类型</th><th>坡度</th><th>雨区</th><th>典型天气</th></tr><tr><td>冷锋</td><td>陡</td><td>锋后为主</td><td>雷暴/大风/降温</td></tr><tr><td>暖锋</td><td>缓</td><td>锋前为主</td><td>连续性阴雨</td></tr><tr><td>准静止锋</td><td>很缓</td><td>锋面两侧</td><td>持久阴雨</td></tr><tr><td>锢囚锋</td><td>复杂</td><td>中心附近</td><td>复杂降水</td></tr></table>' },
    { id:'cyclone-life', mod:'fronts', tag:'系统', title:'温带气旋生命周期', sum:'波动→成熟→锢囚→填塞消亡。',
      body:'<p>极锋上的波动扰动发展成温带气旋：</p><ol><li>初始波动：冷暖锋萌芽</li><li>青年期：冷暖锋分明，降水加强</li><li>成熟期：中心气压最低，风雨最大</li><li>锢囚期：冷锋追上暖锋</li><li>消亡：系统填塞，气压回升</li></ol>' },
    // 台风
    { id:'ty-genesis', mod:'typhoon', tag:'台风', title:'台风生成六大条件', sum:'暖海、湿层、弱切变、科氏力、扰动、流出通道。',
      body:'<ol><li>海表温度 SST ≳ 26.5°C，暖水层够深</li><li>整层水汽充沛</li><li>垂直风切变较弱</li><li>离赤道足够远（≳5°）以提供科氏力</li><li>有初始扰动（如东风波）</li><li>高空有良好流出通道</li></ol><p>任一条件破坏（如强切变、冷水或登陆摩擦）都会抑制发展。</p>' },
    { id:'ty-scale-cn', mod:'typhoon', tag:'等级', title:'中国台风等级标准表', sum:'TD→TS→STS→TY→STY→SuperTY。',
      body:'<table><tr><th>等级</th><th>中心附近最大风力</th></tr><tr><td>热带低压 TD</td><td>6–7 级</td></tr><tr><td>热带风暴 TS</td><td>8–9 级</td></tr><tr><td>强热带风暴 STS</td><td>10–11 级</td></tr><tr><td>台风 TY</td><td>12–13 级</td></tr><tr><td>强台风 STY</td><td>14–15 级</td></tr><tr><td>超强台风 SuperTY</td><td>≥16 级</td></tr></table>' },
    { id:'ty-eye', mod:'typhoon', tag:'结构', title:'台风眼为何风平浪静', sum:'眼区下沉增温，云消雨散。',
      body:'<p>台风眼是中心下沉气流区：空气下沉绝热增温，云消散，风力很弱甚至静风，与眼墙狂风暴雨形成鲜明对比。眼越圆越小，通常强度越强。</p>' },
    { id:'eyewall-replace', mod:'typhoon', tag:'结构', title:'眼墙置换', sum:'外眼墙吞并内眼墙，强度短暂波动。',
      body:'<p>超强台风常出现<strong>眼墙置换循环（ERC）</strong>：外眼墙形成并收缩，切断内眼墙水汽，内眼墙崩溃，外眼墙成为新眼墙。期间强度可短暂减弱，完成后或再度增强。</p>' },
    { id:'fujiwhara', mod:'typhoon', tag:'路径', title:'副高引导与藤原效应', sum:'副高是方向盘；双台风会互旋。',
      body:'<p>西北太平洋台风主要受<strong>副热带高压</strong>南侧东风/东南气流引导。双台风靠近时可能互旋、吸引或排斥，即<strong>藤原效应</strong>，使路径异常难预报。</p>' },
    { id:'landfall-decay', mod:'typhoon', tag:'登陆', title:'登陆衰减与台风倒槽暴雨', sum:'切断暖海能源，地形摩擦与水汽共同作用。',
      body:'<p>登陆后失去海洋热源，加之地形摩擦，环流迅速衰减。但倒槽、地形抬升与西南急流叠加，仍可造成极端暴雨（如华北台风暴雨）。</p>' },
    // 降水
    { id:'warm-vs-bergeron', mod:'precip', tag:'微物理', title:'暖云碰并 vs 贝吉龙冰晶效应', sum:'两种成雨核心机制。',
      body:'<p><b>暖云碰并</b>：云内全是液滴，大滴追赶并吞并小滴长大降落。</p><p><b>贝吉龙（冰晶）效应</b>：混合云中，冰面饱和水汽压低于水面，水汽向冰晶凝华，冰晶长大成雪晶，融化则成雨。</p>' },
    { id:'rain-grades', mod:'precip', tag:'等级', title:'24小时降雨量等级表', sum:'小雨到特大暴雨的国标分级。',
      body:'<table><tr><th>等级</th><th>24h 雨量</th></tr><tr><td>小雨</td><td>&lt;10 mm</td></tr><tr><td>中雨</td><td>10–24.9</td></tr><tr><td>大雨</td><td>25–49.9</td></tr><tr><td>暴雨</td><td>50–99.9</td></tr><tr><td>大暴雨</td><td>100–249.9</td></tr><tr><td>特大暴雨</td><td>≥250</td></tr></table>' },
    { id:'four-rain', mod:'precip', tag:'对比', title:'四大降水对比', sum:'对流、地形、锋面、台风雨。',
      body:'<table><tr><th>类型</th><th>抬升方式</th><th>特征</th></tr><tr><td>对流雨</td><td>热力对流</td><td>短时强、雷电</td></tr><tr><td>地形雨</td><td>迎风坡抬升</td><td>迎风多雨、背风焚风</td></tr><tr><td>锋面雨</td><td>锋面抬升</td><td>范围广、可持续</td></tr><tr><td>台风雨</td><td>螺旋雨带/眼墙</td><td>极端强度、风暴潮</td></tr></table>' },
    { id:'foehn', mod:'precip', tag:'地形', title:'地形雨与焚风效应', sum:'迎风凝结降雨，背风下沉增温变干。',
      body:'<p>湿空气沿迎风坡抬升冷却凝结致雨；翻过山脊后下沉绝热增温，湿度骤降，形成干热的<strong>焚风</strong>。中国有“焚风走廊”现象。</p>' },
    { id:'freezing-rain', mod:'precip', tag:'相态', title:'冻雨成因与危害', sum:'雪→暖层融成雨→冷垫过冷水→触物即冻。',
      body:'<p>典型垂直结构：高层冰晶/雪 → 中层暖层融化成雨 → 近地冷垫保持过冷水滴，触及导线、路面立刻结冰。危害：道路结冰、电线积冰折断、树木损毁。</p>' },
    { id:'cloud-seeding', mod:'precip', tag:'应用', title:'人工增雨原理', sum:'播撒碘化银等核，催化冰晶/碰并过程。',
      body:'<p>向云中播撒碘化银、干冰或吸湿性核，增加冰核或凝结核，促进贝吉龙过程或碰并增长，使云水转化为降水。效果依赖云况，并非“呼风唤雨”。</p>' },
    { id:'ccn-acid', mod:'precip', tag:'化学', title:'凝结核与酸雨', sum:'没有核就难成云；污染物可致酸雨。',
      body:'<p>水汽需附着在<strong>凝结核</b>（盐粒、尘埃、污染颗粒）上才能成滴。SO₂、NOₓ 经氧化后被雨水吸收，形成硫酸/硝酸型<strong>酸雨</strong>（pH&lt;5.6）。</p>' },
    // 云
    { id:'wmo10', mod:'clouds', tag:'分类', title:'WMO 十大云属分类表', sum:'高中低云 + 直展云的经典十属。',
      body:'<table><tr><th>云属</th><th>高度带</th><th>特征</th></tr><tr><td>卷云 Ci</td><td>高</td><td>丝缕冰晶</td></tr><tr><td>卷层云 Cs</td><td>高</td><td>薄幕、日晕</td></tr><tr><td>卷积云 Cc</td><td>高</td><td>细鳞片</td></tr><tr><td>高积云 Ac</td><td>中</td><td>絮块/波状</td></tr><tr><td>高层云 As</td><td>中</td><td>灰幕</td></tr><tr><td>雨层云 Ns</td><td>中低</td><td>连续性降水</td></tr><tr><td>层积云 Sc</td><td>低</td><td>团块层状</td></tr><tr><td>层云 St</td><td>低</td><td>均匀灰幕</td></tr><tr><td>积云 Cu</td><td>直展</td><td>淡积/浓积</td></tr><tr><td>积雨云 Cb</td><td>直展</td><td>铁砧、雷暴</td></tr></table>' },
    { id:'lcl', mod:'clouds', tag:'层结', title:'云底高度估算（LCL）', sum:'地面温度与露点差决定抬升凝结高度。',
      body:'<p><b>抬升凝结高度 LCL</b> 近似：每 1°C 的（T−Td）对应约 125 m。温差越大，云底越高。干热下午常见高云底淡积云。</p>' },
    { id:'inversion', mod:'clouds', tag:'稳定度', title:'逆温层与大气稳定度', sum:'逆温像锅盖，抑制对流发展。',
      body:'<p>温度随高度升高的<strong>逆温层</strong>是强稳定层结，抑制垂直运动，利于雾霾积聚；被加热或动力抬升突破后，对流可爆发性发展。</p>' },
    { id:'rare-clouds', mod:'clouds', tag:'奇观', title:'奇观云：乳状云 / 荚状云 / 糙面云 / 夜光云', sum:'不稳定、波动与中间层冰晶。',
      body:'<ul><li><b>乳状云</b>：云底向下凸起的袋状，常预示强对流</li><li><b>荚状云</b>：山波驻波形成的透镜状云</li><li><b>糙面云</b>：极罕见，云顶不规则泡状</li><li><b>夜光云</b>：中间层冰晶，日落后银蓝色</li></ul>' },
    // 强对流
    { id:'lightning', mod:'convection', tag:'雷电', title:'雷电起电与正负地闪', sum:'电荷分离产生闪电，正闪更危险。',
      body:'<p>积雨云内冰晶与霰碰撞起电：上部正电荷、中下部负电荷。负地闪最常见；正地闪电流更大、危害更重，常见于砧状云或风暴消散阶段。</p>' },
    { id:'supercell', mod:'convection', tag:'风暴', title:'超级单体结构', sum:'持久旋转上升气流 = 超级单体。',
      body:'<p><b>超级单体</b>拥有深厚持久的中气旋（mesocyclone）。结构含：倾斜上升气流、壁云、入库气流、前侧下沉与后侧下沉气流。最易产生强龙卷、巨型冰雹。</p>' },
    { id:'ef-scale', mod:'convection', tag:'龙卷', title:'EF0–EF5 藤田级数表', sum:'按破坏程度估测龙卷强度。',
      body:'<table><tr><th>等级</th><th>估测风速</th><th>破坏</th></tr><tr><td>EF0</td><td>105–137 km/h</td><td>轻微</td></tr><tr><td>EF1</td><td>138–177</td><td>中等</td></tr><tr><td>EF2</td><td>178–217</td><td>可观</td></tr><tr><td>EF3</td><td>218–266</td><td>严重</td></tr><tr><td>EF4</td><td>267–322</td><td>毁灭</td></tr><tr><td>EF5</td><td>&gt;322</td><td>难以置信</td></tr></table>' },
    { id:'hail-onion', mod:'convection', tag:'冰雹', title:'冰雹洋葱分层结构', sum:'反复升降凝冻，形成明暗冰层。',
      body:'<p>雹胚在强上升气流中反复升降：在过冷水区碰并冻结形成透明/不透明交替的冰层，切开如洋葱。上升气流越强，雹块越大。</p>' },
    { id:'downburst', mod:'convection', tag:'下击暴流', title:'下击暴流与航空安全', sum:'强烈下沉气流冲击地面外散。',
      body:'<p><b>下击暴流/微下击暴流</b>造成地面强辐散大风，飞机进近时先遇逆风后突顺风，升力骤失，是重大航空风险。地面可见沙尘环、直雨帘。</p>' },
    { id:'warning-colors', mod:'convection', tag:'预警', title:'强对流预警信号（蓝黄橙红）', sum:'中国气象预警四级颜色。',
      body:'<table><tr><th>颜色</th><th>含义</th></tr><tr><td>蓝</td><td>较轻，注意</td></tr><tr><td>黄</td><td>较重，警惕</td></tr><tr><td>橙</td><td>严重，避险</td></tr><tr><td>红</td><td>特别严重，紧急</td></tr></table>' },
    // 环流
    { id:'three-cells', mod:'circulation', tag:'环流', title:'三圈环流与气压带风带', sum:'哈得来 / 费雷尔 / 极地环流。',
      body:'<p>地球因受热不均与自转形成三圈：低纬哈得来、中纬费雷尔、高纬极地。对应赤道低压、副高、副极地低压、极地高压及信风、西风、极地东风。</p>' },
    { id:'pgf-coriolis', mod:'circulation', tag:'动力', title:'气压梯度力与地转偏向力', sum:'风为什么不直吹向低压。',
      body:'<p>空气受<strong>气压梯度力</strong>从高压指向低压；同时受地球自转产生的<strong>科氏力</strong>（北半球向右偏）影响，高空近似地转风沿等压线吹。</p>' },
    { id:'jet-rossby', mod:'circulation', tag:'波动', title:'西风急流与罗斯贝波', sum:'急流引导天气系统，大槽大脊波动。',
      body:'<p>对流层顶附近的<strong>西风急流</strong>是锋面气旋的“高速公路”。大尺度罗斯贝波的槽脊摆动，决定冷空气南下与暖空气北上。</p>' },
    { id:'monsoon', mod:'circulation', tag:'季风', title:'东亚与南亚季风', sum:'海陆热力差异驱动风向季节对调。',
      body:'<p>夏季陆地热低压、海洋高压，风从海洋吹向陆地带来雨季；冬季相反。东亚季风影响中国雨带北跳；南亚季风与印度洋、青藏高原密切相关。</p>' },
    { id:'enso-china', mod:'circulation', tag:'ENSO', title:'厄尔尼诺与拉尼娜对中国天气的影响', sum:'赤道太平洋海温异常的遥相关。',
      body:'<p><b>厄尔尼诺</b>年：西太平洋对流偏弱，西太平洋副高易异常，中国可能南涝北旱、台风路径偏向。<b>拉尼娜</b>年：信风增强，冷水上涌，常利冷冬与台风活跃，但个例差异大，需结合季节预报。</p>' },
    // 雾光学
    { id:'fog-haze', mod:'fogoptics', tag:'能见度', title:'雾与霾的本质区别', sum:'雾是水滴，霾是干气溶胶。',
      body:'<table><tr><th></th><th>雾</th><th>霾</th></tr><tr><td>成分</td><td>水滴/冰晶</td><td>干颗粒物</td></tr><tr><td>相对湿度</td><td>通常&gt;90%</td><td>通常&lt;80%</td></tr><tr><td>颜色</td><td>白</td><td>灰黄</td></tr><tr><td>消散</td><td>增温/风</td><td>需扩散条件</td></tr></table>' },
    { id:'fog-types', mod:'fogoptics', tag:'雾', title:'辐射雾 / 平流雾 / 团雾', sum:'夜间冷却、暖湿平流与局地突变。',
      body:'<ul><li><b>辐射雾</b>：晴夜地面辐射冷却</li><li><b>平流雾</b>：暖湿空气流经冷地面/海面</li><li><b>团雾</b>：局地突然变浓，高速路高风险</li></ul>' },
    { id:'dew-frost', mod:'fogoptics', tag:'凝结', title:'露点与霜冻', sum:'空气冷却到露点：露；到 0°C 以下：霜。',
      body:'<p><b>露点</b>是空气冷却到饱和时的温度。地面温度降到露点以上凝结为露；降到 0°C 以下且水汽直接凝华则为霜。霜冻可严重伤害作物。</p>' },
    { id:'scattering', mod:'fogoptics', tag:'光学', title:'瑞利散射与米氏散射', sum:'蓝天、红霞与灰白雾霾的光学根源。',
      body:'<p><b>瑞利散射</b>：分子散射，短波（蓝）更强 → 蓝天；日出日落长路径 → 红霞。<b>米氏散射</b>：气溶胶/云滴散射，各色近似均等 → 天空发白、能见度下降。</p>' },
    { id:'rainbow-halo', mod:'fogoptics', tag:'光学', title:'彩虹与日晕光学原理', sum:'折射 + 反射：42° 主虹；冰晶：22° 晕。',
      body:'<p>阳光在雨滴中折射—反射—再折射，主虹约 <b>42°</b>，副霓约 <b>51°</b> 且色序相反。日晕多由卷层云六棱冰晶折射形成约 <b>22°</b> 光环，可伴幻日。</p>' },
    // 天气图
    { id:'synoptic-symbols', mod:'synoptic', tag:'识图', title:'天气图基本符号速查', sum:'H/L、锋面、槽脊、风羽。',
      body:'<ul><li><b>H / 高</b>：高压中心，下沉晴好</li><li><b>L / 低</b>：低压中心，上升阴雨</li><li>冷锋：三角；暖锋：半圆；准静止：交替</li><li>槽线：低压槽，常有阴雨</li><li>风羽：杆指来向，短羽 2 m/s，长羽 4 m/s，三角旗 20 m/s</li></ul>' },
    { id:'isobar-wind', mod:'synoptic', tag:'识图', title:'等压线疏密与风力', sum:'等压线越密，气压梯度越大，风越强。',
      body:'<p>等压线密集处气压梯度力大，地转风更强。地面风因摩擦跨越等压线指向低压，交角约 20°–40°。</p>' }
  ];

  const FLASH = [
    { q:'冷锋降水主要在？', a:'锋后' },
    { q:'暖锋坡度更？', a:'缓（约1/100–1/200）' },
    { q:'台风生成 SST 门槛？', a:'约 ≥26.5°C' },
    { q:'中国超强台风风力？', a:'≥16 级' },
    { q:'贝吉龙效应关键？', a:'冰晶与过冷水共存' },
    { q:'暴雨 24h 雨量？', a:'50–99.9 mm' },
    { q:'LCL 粗算？', a:'(T−Td)×125 m' },
    { q:'超级单体核心？', a:'持久中气旋' },
    { q:'主虹角度？', a:'约 42°' },
    { q:'雾与霾湿度？', a:'雾高湿，霾相对偏低' },
    { q:'北半球科氏力？', a:'向右偏' },
    { q:'副高南侧引导台风？', a:'偏东/东南气流西行' },
    { q:'EF5 风速？', a:'>322 km/h' },
    { q:'下击暴流地面风场？', a:'强辐散外吹' },
    { q:'拉尼娜赤道东太平洋？', a:'海温异常偏冷' }
  ];

  global.WXEnc = {
    all: DB,
    byMod(m) { return DB.filter(x => x.mod === m); },
    search(q, mod) {
      const s = (q || '').trim().toLowerCase();
      return DB.filter(x => {
        if (mod && mod !== 'all' && x.mod !== mod) return false;
        if (!s) return true;
        return (x.title + x.sum + x.tag + x.body).toLowerCase().includes(s);
      });
    },
    flash: FLASH
  };
})(window);

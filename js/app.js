// HGDSJ 船用起重机参数化计算生成器 — 界面与成册逻辑
// 计算公式核心在 js/calc.js（浏览器与 Node 共用）；本文件负责参数、汇总、预览、Excel 与建模参数导出。
// 全部代码为本项目自写；页面结构参考同类计算书生成器的通用布局。
(function(){
'use strict';
var C = (typeof module==='object' && module.exports) ? require('./calc.js')
      : (typeof window!=='undefined' ? window.HGDSJ : null);

// ---------- 默认参数（3T22M 参考算例，加强后口径） ----------
var DEFAULTS = {
  // 项目信息
  project:'（项目/船名待填）', model:'3T22M', docNo:'HGDSJ-3T22M-JS', version:'v1.0',
  author:'', checker:'', approver:'', craneType:'telescopic',
  // 主要性能
  swl:3, swlRadius:22, rMin:3, rMax:22, liftHeight:90, hoistSpeed:10, slewSpeed:0.6, motorKw:74,
  // 作业条件与专项
  seaArea:'harbour', hs:0.5, loadChart:'22,3\n15,8\n5,15',
  chkPersonnel:false, chkSubsea:false, chkAHC:false,
  // 常用参数
  hook:0.35, falls:1, ropeDia:32, ropeBreak:882,
  cylCount:2, designPressure:25, bore:220, rod:160,
  raceDia:2000, raceFaAllow:6000, raceMAllow:6500,
  material:'AH36', fy:355, boomWeight:115, craneMass:19,
  ixMain:4.90, zMain:456, selfMain:380, rootMain:0,
  ix1:2.61, z1:399, add1:2, self1:430, root1:4.5,
  ix2:1.313, z2:362, add2:3, self2:240, root2:8.5,
  ix3:1.25, z3:337, self3:130, root3:13,
  pedestalDia:1800, pedestalWall:25,
  // 高级 1 作业条件与 DAF
  psiD:1.05, psiH:1.10, apiCv:1.33, extraWeight:0, windSpeed:20, heel:5, trim:2,
  // 高级 2 起升机构与液压
  drumDia:600, layers:3, groove:34, eta:0.98, guides:1, gearboxRated:85, gearboxSF:1.05, hoistEta:0.85,
  // 高级 3 油缸几何推力
  rodAlong:4.875, rodPerp:-0.43, baseX:1.543, baseY:-1.698, alphaMin:0, alphaMax:71, cylLen:4200,
  teleWeight:25, teleMu:0.1, teleFriction:8, teleBore:140,
  mainLen:10, jibLen:8, mainAng:60, jibAng:20, knuckleArm:1.2, mainWeight:60, jibWeight:30,
  // 高级 4 回转机构
  boltN:48, boltD:30, boltCircle:1.891, selfMoment:860, otherMoment:285, slewFs:1.45, boltAllow:540,
  // 高级 5 电机和液压泵
  motorCount:2, motorEach:37, pumpRated:28,
  // 高级 6 结构材料与载荷组合
  allowDiv:1.5, allowFactor:1.022, offleadAngle:3,
  // 高级 7 塔身/臂架/基柱截面
  towerIx:8.0, towerZ:900,
  // 高级 8 主要零件与轴承
  pinD:175, pinPlanes:2, pinThick:40, pinPlates:2, pinAllow:300,
  sliderOverlap:1.7, sliderLen:200, sliderWidth:180, sliderAllow:20,
  drumWidth:500, fleetDist:8000, plateT:14, plateB:450,
  // 高级 9 搁置状态
  stowWind:55, stowArea:40, stowC:1.6, stowCg:8
};
var TYPE_NAMES = {telescopic:'直臂伸缩吊', knuckle:'折臂吊', straight:'直臂吊', knuckleTelescopic:'折臂伸缩吊'};
var TORQUE = {24:[850,748],27:[1250,1100],30:[1700,1496],33:[2200,1936],36:[2800,2464]};

// ---------- 字段配置（key, 标签, 类型） ----------
var F_PROJECT = [
  ['project','项目 / 船名','text'],['model','吊机型号','text'],['docNo','计算书编号','text'],['version','版本','text'],
  ['author','编制','text'],['checker','校对','text'],['approver','审核','text'],
  ['craneType','机型','select:telescopic=直臂伸缩吊,knuckle=折臂吊,straight=直臂吊,knuckleTelescopic=折臂伸缩吊']
];
var F_PERF = [
  ['swl','额定 SWL (t)','number'],['swlRadius','对应半径 (m)','number'],
  ['rMin','最小半径 Rmin (m)','number'],['rMax','最大半径 Rmax (m)','number'],
  ['liftHeight','起升高度 (m)','number'],['hoistSpeed','起升速度 (m/min)','number'],
  ['slewSpeed','回转速度 (r/min)','number'],['motorKw','主电机总功率 (kW)','number']
];
var F_COND = [
  ['seaArea','海域','select:harbour=港区遮蔽,offshore=近海'],
  ['hs','有义波高 Hs (m)','number'],
  ['loadChart','载荷表（每行：半径m,SWL t）','textarea']
];
var F_CHECKS = [
  ['chkPersonnel','载人核算（专项初筛）'],['chkSubsea','水下吊装（专项初筛）'],['chkAHC','恒张力初筛']
];
var F_COMMON = [
  ['hook','吊钩索具重 (t)','number'],['falls','起升倍率','number'],
  ['ropeDia','钢丝绳直径 (mm)','number'],['ropeBreak','钢丝绳破断拉力 (kN)','number'],
  ['cylCount','变幅油缸数量','number'],['designPressure','液压设计压力 (MPa)','number'],
  ['bore','变幅缸缸径 (mm)','number'],['rod','变幅缸杆径 (mm)','number'],
  ['raceDia','回转支承滚道直径 (mm)','number'],['raceFaAllow','支承许用轴向力 Fa (kN，厂家曲线)','number'],
  ['raceMAllow','支承许用倾覆力矩 M (kN·m，厂家曲线)','number'],
  ['material','材料牌号','text'],['fy','材料屈服强度 (MPa)','number'],
  ['boomWeight','臂架总重 (kN)','number'],['craneMass','整机质量 (t)','number'],
  ['ixMain','主臂 Ix (1e9 mm⁴)','number'],['zMain','主臂 Zmax (mm)','number'],
  ['selfMain','主臂自重弯矩@Rmax (kN·m)','number'],['rootMain','主臂根部半径 (m)','number'],
  ['ix1','伸一臂 Ix (1e9 mm⁴)','number'],['z1','伸一臂 Zmax (mm)','number'],
  ['add1','伸一翼缘加厚 (mm)','number'],['self1','伸一自重弯矩@Rmax (kN·m)','number'],['root1','伸一根部半径 (m)','number'],
  ['ix2','伸二臂 Ix (1e9 mm⁴)','number'],['z2','伸二臂 Zmax (mm)','number'],
  ['add2','伸二翼缘加厚 (mm)','number'],['self2','伸二自重弯矩@Rmax (kN·m)','number'],['root2','伸二根部半径 (m)','number'],
  ['ix3','伸三臂 Ix (1e9 mm⁴)','number'],['z3','伸三臂 Zmax (mm)','number'],
  ['self3','伸三自重弯矩@Rmax (kN·m)','number'],['root3','伸三根部半径 (m)','number'],
  ['pedestalDia','基柱筒体外径 (mm)','number'],['pedestalWall','基柱筒体壁厚 (mm)','number']
];
var F_ADV = [
  ['1 · 作业条件与 DAF 口径', [
    ['psiD','BV 作业系数 ψd','number'],['psiH','BV 起升系数 ψh','number'],
    ['apiCv','API 2C 动载系数 Cv','number'],['extraWeight','附加重量 (t)','number'],
    ['windSpeed','工作风速 (m/s)','number'],['heel','横倾 (°)','number'],['trim','纵倾 (°)','number']],
   'BV 合成系数 ψd·ψh 与 API Cv 是两套口径的总倍数，取大者控制，不叠加相乘。港区遮蔽可按规范取小；近海作业应按 Hs 复核 ψh 与 Cv 后再填。'],
  ['2 · 起升机构与液压', [
    ['drumDia','卷筒底径 (mm)','number'],['layers','卷筒层数','number'],['groove','绳槽节距 (mm)','number'],
    ['eta','单滑轮效率 η','number'],['guides','导向滑轮数','number'],
    ['gearboxRated','起升减速机额定扭矩 (kN·m)','number'],['gearboxSF','减速机使用系数','number'],
    ['hoistEta','起升传动总效率','number']],
   '绳张力按最大 SWL 工况算；减速机按卷筒扭矩×使用系数选型。绳槽长度为容绳初筛，卷筒实际长度须对图纸。'],
  ['3 · 油缸几何推力', [
    ['rodAlong','缸杆铰点沿臂距 (m)','number'],['rodPerp','缸杆铰点垂直偏移 (m)','number'],
    ['baseX','缸筒铰点 X (m)','number'],['baseY','缸筒铰点 Y (m)','number'],
    ['alphaMin','仰角扫描下限 (°)','number'],['alphaMax','仰角扫描上限 (°)','number'],
    ['cylLen','变幅缸计算长度 (mm，屈曲用)','number'],
    ['teleWeight','伸缩单节重量 (kN)','number'],['teleMu','伸缩摩擦系数 μ','number'],
    ['teleFriction','滑块摩擦力 (kN)','number'],['teleBore','伸缩缸缸径 (mm)','number'],
    ['mainLen','折臂主臂长 (m)','number'],['jibLen','折臂前臂长 (m)','number'],
    ['mainAng','折臂主臂仰角 (°)','number'],['jibAng','折臂前臂仰角 (°)','number'],
    ['knuckleArm','折臂缸力臂 (m)','number'],['mainWeight','折臂主臂重 (kN)','number'],['jibWeight','折臂前臂重 (kN)','number']],
   '变幅推力按铰点坐标逐仰角扫描取最大；坐标原点为臂架铰点，X 向外、Y 向上。折臂参数仅折臂/折臂伸缩机型使用。'],
  ['4 · 回转机构', [
    ['boltN','回转螺栓数量','number'],['boltD','螺栓规格 M','number'],['boltCircle','螺栓分布圆直径 (m)','number'],
    ['selfMoment','自重倾覆力矩 (kN·m)','number'],['otherMoment','风/倾斜/惯性力矩 (kN·m)','number'],
    ['slewFs','支承当量载荷系数 fs','number'],['boltAllow','螺栓许用应力 (MPa)','number']],
   '倾覆力矩 = 设计载荷力矩 + 自重力矩 + 风/倾斜/惯性力矩；当量载荷 Fa′/M′ 须落入厂家滚道与螺栓双曲线。'],
  ['5 · 电机和液压泵', [
    ['motorCount','电机台数','number'],['motorEach','单台电机功率 (kW)','number'],
    ['pumpRated','泵/溢流额定压力 (MPa)','number']],
   '起升功率为稳态初筛（载荷×速度/效率），未计同时动作组合；同时动作须在控制逻辑中锁定或另行核算。'],
  ['6 · 结构材料与载荷组合', [
    ['allowDiv','许用应力安全除数','number'],['allowFactor','许用应力修正系数','number'],
    ['offleadAngle','偏摆角 (°)','number']],
   '许用应力 [σ]=fy/(安全除数×修正系数)。工况组合口径：Ⅰ 正常作业、Ⅱ 特殊/试验、Ⅳ 搁置风载，送审时按 BV NR526 现行版逐条对齐。'],
  ['7 · 塔身 / 臂架 / 基柱截面', [
    ['towerIx','塔身 Ix (1e9 mm⁴)','number'],['towerZ','塔身 Zmax (mm)','number']],
   '基柱筒体按薄壁圆筒弯曲+轴压组合应力初筛；塔身截面供建模参数导出，强度以框架/FEA 模型为准。'],
  ['8 · 主要零件与轴承', [
    ['pinD','销轴直径 (mm)','number'],['pinPlanes','销轴剪切面数','number'],
    ['pinThick','耳板单板厚 (mm)','number'],['pinPlates','耳板数','number'],['pinAllow','销轴许用剪应力 (MPa)','number'],
    ['sliderOverlap','伸缩搭接长度 (m)','number'],['sliderLen','滑块长 (mm)','number'],
    ['sliderWidth','滑块宽 (mm)','number'],['sliderAllow','滑块许用比压 (MPa，厂家确认)','number'],
    ['drumWidth','卷筒宽度 (mm)','number'],['fleetDist','卷筒至导向滑轮距 (mm)','number'],
    ['plateT','翼缘板厚 (mm)','number'],['plateB','翼缘无支撑宽 (mm)','number']],
   '销轴按变幅缸总推力估算（铰点反力须框架模型复核）；滑块比压许用值须滑块材料厂家确认。'],
  ['9 · 搁置状态', [
    ['stowWind','搁置风速 (m/s)','number'],['stowArea','搁置迎风面积 (m²)','number'],
    ['stowC','风力系数 C','number'],['stowCg','风载合力高 (m)','number']],
   '搁置工况（工况Ⅳ）风压 q=0.613v²，结果供基座与搁置支座校核输入。']
];

// ---------- 工具 ----------
function num(v,d){ var n=parseFloat(v); return isFinite(n)?n:(d||0); }
function f(n,d){ return Number(n).toFixed(d==null?1:d); }
function parseChart(text){
  var rows=[];
  String(text||'').split(/\n+/).forEach(function(line){
    var m=line.replace(/，/g,',').match(/([\d.]+)\s*[, ]\s*([\d.]+)/);
    if(m) rows.push({radius_m:parseFloat(m[1]), swl_t:parseFloat(m[2])});
  });
  return rows.length?rows:[{radius_m:22,swl_t:3}];
}
function row(cat,item,formula,result,unit,verdict,pass){
  return {cat:cat,item:item,formula:formula,result:result,unit:unit,verdict:verdict,pass:pass};
}

// ---------- 计算（纯函数，Node 可测） ----------
function compute(p){
  var chart=parseChart(p.loadChart);
  var bvPhi=num(p.psiD,1.05)*num(p.psiH,1.10);
  var phi=Math.max(bvPhi,num(p.apiCv,1.33));
  var allow=num(p.fy,355)/(num(p.allowDiv,1.5)*num(p.allowFactor,1.022));
  var hook=num(p.hook)+num(p.extraWeight);
  var rMax=Math.max.apply(null,chart.map(function(c){return c.radius_m}));
  // 各节臂截面（翼缘加厚按 Ix 增量近似：伸一 6.5%/mm、伸二 7.5%/mm，向内加厚外形不变）
  var secs=[
    {name:'主臂', Ix:num(p.ixMain)*1e9, Z:num(p.zMain), self22:num(p.selfMain), root:num(p.rootMain)},
    {name:'伸一臂', Ix:num(p.ix1)*1e9*(1+0.065*num(p.add1)), Z:num(p.z1), self22:num(p.self1), root:num(p.root1)},
    {name:'伸二臂', Ix:num(p.ix2)*1e9*(1+0.075*num(p.add2)), Z:num(p.z2), self22:num(p.self2), root:num(p.root2)},
    {name:'伸三臂', Ix:num(p.ix3)*1e9, Z:num(p.z3), self22:num(p.self3), root:num(p.root3)}
  ];
  var type=p.craneType||'telescopic';
  var isTele=(type==='telescopic'||type==='knuckleTelescopic');
  var isKnuckle=(type==='knuckle'||type==='knuckleTelescopic');
  var activeSecs = type==='straight' ? [secs[0]] : secs;

  // 逐工况臂架校核 + 倾覆力矩
  var caseResults=chart.map(function(c){
    var scale=Math.pow(Math.min(c.radius_m,rMax)/rMax,1.15); // 自重弯矩随伸出程度缩放（模板近似）
    var sIn=activeSecs.map(function(s){
      return {name:s.name,Ix_mm4:s.Ix,Z_mm:s.Z,root_m:s.root,selfMoment_kNm:s.self22*scale};
    });
    var all=C.boomCase({swl_t:c.swl_t,hook_t:hook,radius_m:c.radius_m,phi:phi,sections:sIn,allow_MPa:allow});
    var used=all.filter(function(r,i){ return c.radius_m-activeSecs[i].root>2; });
    if(!used.length) used=[all[0]];
    var maxUtil=Math.max.apply(null,used.map(function(r){return r.util}));
    var ctrlSec=used.filter(function(r){return r.util===maxUtil})[0];
    var slew=C.slew({phi:phi,swl_t:c.swl_t,hook_t:hook,radius_m:c.radius_m,
      selfMoment_kNm:num(p.selfMoment)+num(p.otherMoment),craneMass_t:num(p.craneMass),
      boltCount:num(p.boltN),boltCircle_m:num(p.boltCircle)});
    return {swl_t:c.swl_t,radius_m:c.radius_m,sections:used,maxUtil:maxUtil,ctrlSection:ctrlSec.name,
      overturn_kNm:slew.overturn_kNm,vertical_kN:slew.vertical_kN,boltLoad_kN:slew.boltLoad_kN,
      boomLen_m:Math.max(10.5,c.radius_m+0.6)};
  });
  var ctrl=caseResults.slice().sort(function(a,b){return b.maxUtil-a.maxUtil})[0];
  var maxOverturn=caseResults.slice().sort(function(a,b){return b.overturn_kNm-a.overturn_kNm})[0];
  var maxSwl=chart.slice().sort(function(a,b){return b.swl_t-a.swl_t})[0];

  // 起升绳 / 卷筒（最大 SWL 工况）
  var rope=C.rope({phi:phi,swl_t:maxSwl.swl_t,hook_t:hook,falls:num(p.falls,1),
    eta:num(p.eta,0.98),guides:num(p.guides,1),breaking_kN:num(p.ropeBreak),
    drumPitch_mm:num(p.drumDia)+(2*num(p.layers)-1)*num(p.ropeDia),
    liftHeight_m:num(p.liftHeight),drumDia_mm:num(p.drumDia),layers:num(p.layers),
    ropeDia_mm:num(p.ropeDia),groovePitch_mm:num(p.groove)});
  var fleet=C.fleetAngle({drumWidth_mm:num(p.drumWidth),distance_mm:num(p.fleetDist)});

  // 变幅油缸（逐工况仰角扫描取包络）
  var luffs=caseResults.map(function(c){
    return C.luffing({phi:phi,swl_t:c.swl_t,hook_t:hook,boomLen_m:c.boomLen_m,
      boomWeight_kN:num(p.boomWeight),boomCg_m:c.boomLen_m*0.42,
      rodAlong_m:num(p.rodAlong),rodPerp_m:num(p.rodPerp),baseX_m:num(p.baseX),baseY_m:num(p.baseY),
      alphaMin:num(p.alphaMin),alphaMax:num(p.alphaMax)});
  });
  var luffCtrl=luffs.slice().sort(function(a,b){return b.Tmax_kN-a.Tmax_kN})[0];
  var cyl=C.cylinder({thrust_kN:luffCtrl.Tmax_kN,bore_mm:num(p.bore),rod_mm:num(p.rod),
    count:num(p.cylCount,1),length_mm:num(p.cylLen)});

  // 回转（倾覆最大工况）
  var seq=C.slewEquivalent({vertical_kN:maxOverturn.vertical_kN,overturn_kNm:maxOverturn.overturn_kNm,fs:num(p.slewFs,1.45)});
  var boltArea=Math.PI*Math.pow(num(p.boltD)*0.85,2)/4; // 螺纹应力截面近似
  var boltSigma=maxOverturn.boltLoad_kN*1000/boltArea;
  var tq=TORQUE[num(p.boltD)]||['—','—'];

  // 机型专项
  var tele=null, kn=null;
  if(isTele){
    tele=C.telescopicCyl({sectionWeight_kN:num(p.teleWeight),alpha_deg:38,mu:num(p.teleMu),sliderFriction_kN:num(p.teleFriction)});
    tele.pressure_MPa=tele.thrust_kN*1000/(Math.PI*Math.pow(num(p.teleBore),2)/4);
  }
  if(isKnuckle){
    kn=C.knuckle({phi:phi,swl_t:ctrl.swl_t,hook_t:hook,mainLen_m:num(p.mainLen),jibLen_m:num(p.jibLen),
      mainAngle_deg:num(p.mainAng),jibAngle_deg:num(p.jibAng),knuckleArm_m:num(p.knuckleArm),
      jibWeight_kN:num(p.jibWeight),mainWeight_kN:num(p.mainWeight),
      jibIx_mm4:secs[2].Ix,jibZ_mm:secs[2].Z,mainIx_mm4:secs[0].Ix,mainZ_mm:secs[0].Z});
  }

  // 零件
  var pinR=C.pin({load_kN:luffCtrl.Tmax_kN,d_mm:num(p.pinD),shearPlanes:num(p.pinPlanes,2),
    thickness_mm:num(p.pinThick),plates:num(p.pinPlates,2)});
  var ctrlSecMoment=ctrl.sections.filter(function(r){return r.name===ctrl.ctrlSection})[0].M_kNm;
  var sld=C.slider({moment_kNm:ctrlSecMoment,overlap_m:num(p.sliderOverlap),
    length_mm:num(p.sliderLen),width_mm:num(p.sliderWidth)});
  var pb=C.plateBuckling({stressRatio:1,t_mm:num(p.plateT),b_mm:num(p.plateB)});
  var maxSigma=Math.max.apply(null,caseResults.reduce(function(a,c){
    return a.concat(c.sections.map(function(r){return r.sigma_MPa}));},[0]));
  var off=C.offlead({phi:phi,swl_t:ctrl.swl_t,hook_t:hook,angle_deg:num(p.offleadAngle),radius_m:ctrl.radius_m});
  // 基柱筒体组合应力
  var D=num(p.pedestalDia),tw=num(p.pedestalWall),di=D-2*tw;
  var pedW=Math.PI*(Math.pow(D,4)-Math.pow(di,4))/(32*D);
  var pedA=Math.PI*(D*D-di*di)/4;
  var pedSigma=maxOverturn.overturn_kNm*1e6/pedW+maxOverturn.vertical_kN*1000/pedA;
  // 电机功率初筛
  var hoistKw=(maxSwl.swl_t+hook)*9.81*(num(p.hoistSpeed)/60)/num(p.hoistEta,0.85);
  var motorTotal=num(p.motorCount)*num(p.motorEach);
  // 搁置
  var st=C.stowed({wind_ms:num(p.stowWind),C:num(p.stowC),area_m2:num(p.stowArea),cgHeight_m:num(p.stowCg)});
  var proof=chart.map(function(c){return C.testLoad({swl_t:c.swl_t}).proof_t});

  // ---------- 成册行 ----------
  var ch1=[],ch2=[],ch3=[];
  ch1.push(row('动载口径','BV 合成系数 ψd·ψh',f(num(p.psiD),2)+'×'+f(num(p.psiH),2),f(bvPhi,3),'—','—',null));
  ch1.push(row('动载口径','API 2C 动载系数 Cv','合同补充口径，取大者控制不叠加',f(num(p.apiCv),2),'—','—',null));
  ch1.push(row('动载口径','设计动载系数 φ','max(BV 合成, API Cv)',f(phi,3),'—',phi===num(p.apiCv)?'API 控制':'BV 控制',null));
  ch1.push(row('总体','控制工况','载荷表逐行校核取利用率最大',ctrl.swl_t+'t @ '+ctrl.radius_m+'m（'+ctrl.ctrlSection+'）','—','—',null));
  ch1.push(row('起升机构','钢丝绳最大张力 Smax','φ(SW​L+钩重)g/倍率/η^导向，'+maxSwl.swl_t+'t 工况',f(rope.Smax_kN,0),'kN','—',null));
  ch1.push(row('起升机构','钢丝绳安全系数','破断拉力 '+f(num(p.ropeBreak),0)+' / Smax',f(rope.safety,2),'—',
    rope.safety>=4?'满足（≥4）':'不满足（<4）',rope.safety>=4));
  ch1.push(row('起升机构','卷筒扭矩','Smax×节圆半径',f(rope.drumTorque_kNm,1),'kN·m','—',null));
  ch1.push(row('起升机构','起升减速机选型','扭矩×使用系数 '+f(num(p.gearboxSF),2)+' ≤ 额定 '+f(num(p.gearboxRated),0),
    f(rope.drumTorque_kNm*num(p.gearboxSF),1),'kN·m',
    rope.drumTorque_kNm*num(p.gearboxSF)<=num(p.gearboxRated)?'满足':'不满足',
    rope.drumTorque_kNm*num(p.gearboxSF)<=num(p.gearboxRated)));
  ch1.push(row('起升机构','卷筒绳槽长度（容绳初筛）','起升高度 '+f(num(p.liftHeight),0)+'m、'+num(p.layers)+' 层',f(rope.grooveLength_mm,0),'mm','对图纸核对',null));
  ch1.push(row('起升机构','卷筒入绳偏角','atan((筒宽/2)/导向距)',f(fleet.angle_deg,2),'°',
    fleet.angle_deg<=2?'满足（≤2°）':'不满足（>2°）',fleet.angle_deg<=2));
  ch1.push(row('变幅机构','变幅缸最大推力（仰角扫描）','铰点坐标逐角扫描，'+num(p.alphaMin)+'°~'+num(p.alphaMax)+'°',
    f(luffCtrl.Tmax_kN,0),'kN','@'+luffCtrl.alphaAtMax+'°',null));
  ch1.push(row('变幅机构','变幅缸行程','铰点距极差',f(luffCtrl.stroke_m,2),'m','—',null));
  ch1.push(row('变幅机构','变幅工作压力','推力/('+num(p.cylCount)+'×缸面积 Ø'+num(p.bore)+')',f(cyl.pressure_MPa,1),'MPa',
    cyl.pressure_MPa<=num(p.designPressure)?'满足（≤设计压力）':'不满足',cyl.pressure_MPa<=num(p.designPressure)));
  ch1.push(row('变幅机构','活塞杆屈曲安全系数','欧拉临界/推力，杆 Ø'+num(p.rod),f(cyl.bucklingSF,2),'—',
    cyl.bucklingSF>=3.5?'满足（≥3.5）':'不满足（<3.5）',cyl.bucklingSF>=3.5));
  if(tele){
    ch1.push(row('伸缩机构','伸缩缸推力估算（单节）','节重(sinα+μcosα)+滑块摩擦',f(tele.thrust_kN,0),'kN','—',null));
    ch1.push(row('伸缩机构','伸缩缸工作压力','推力/缸面积 Ø'+num(p.teleBore),f(tele.pressure_MPa,1),'MPa',
      tele.pressure_MPa<=num(p.designPressure)?'满足':'不满足',tele.pressure_MPa<=num(p.designPressure)));
  }
  if(kn){
    ch1.push(row('折臂机构','折臂铰点弯矩','φ(SW​L+钩重)g·前臂水平距+前臂自重',f(kn.knuckleMoment_kNm,0),'kN·m','—',null));
    ch1.push(row('折臂机构','折臂缸推力','铰点弯矩/力臂 '+f(num(p.knuckleArm),1)+'m',f(kn.knuckleThrust_kN,0),'kN','—',null));
    ch1.push(row('折臂机构','折臂工作半径','主臂+前臂水平投影',f(kn.radius_m,1),'m','—',null));
  }
  if(type==='straight'){
    ch1.push(row('机型说明','直臂吊','无伸缩/折臂机构，仅变幅+起升+回转；臂架按主臂单节校核','—','—','—',null));
  }
  ch1.push(row('回转机构','最大倾覆力矩','φ(SW​L+钩重)gR+自重+风/倾斜/惯性，'+maxOverturn.swl_t+'t@'+maxOverturn.radius_m+'m',
    f(maxOverturn.overturn_kNm,0),'kN·m','—',null));
  ch1.push(row('回转机构','垂直载荷 V','(整机+SWL+钩重)g',f(maxOverturn.vertical_kN,0),'kN','—',null));
  ch1.push(row('回转机构','回转支承当量载荷 Fa′/M′','fs='+f(num(p.slewFs),2)+' 放大',f(seq.FaPrime_kN,0)+' / '+f(seq.MPrime_kNm,0),'kN / kN·m','落厂家双曲线',null));
  ch1.push(row('回转机构','支承轴向力校核','Fa′ ≤ 许用 '+f(num(p.raceFaAllow),0)+'（厂家曲线模板值）',f(seq.FaPrime_kN,0),'kN',
    seq.FaPrime_kN<=num(p.raceFaAllow)?'满足':'不满足',seq.FaPrime_kN<=num(p.raceFaAllow)));
  ch1.push(row('回转机构','支承倾覆力矩校核','M′ ≤ 许用 '+f(num(p.raceMAllow),0)+'（厂家曲线模板值）',f(seq.MPrime_kNm,0),'kN·m',
    seq.MPrime_kNm<=num(p.raceMAllow)?'满足':'不满足',seq.MPrime_kNm<=num(p.raceMAllow)));
  ch1.push(row('回转机构','单栓最大载荷','4M/(n·D)−V/n，'+num(p.boltN)+'×M'+num(p.boltD),f(maxOverturn.boltLoad_kN,0),'kN',
    '预紧力矩干/油 '+tq[0]+'/'+tq[1]+' N·m',null));
  ch1.push(row('回转机构','螺栓拉应力','单栓载荷/应力截面',f(boltSigma,0),'MPa',
    boltSigma<=num(p.boltAllow)?'满足':'不满足',boltSigma<=num(p.boltAllow)));
  ch1.push(row('电机泵站','起升功率初筛','(SWL+钩重)g·v/η，'+maxSwl.swl_t+'t@'+num(p.hoistSpeed)+'m/min',f(hoistKw,1),'kW',
    hoistKw<=motorTotal?'满足（≤'+motorTotal+'kW）':'不满足',hoistKw<=motorTotal));
  ch1.push(row('电机泵站','泵/溢流压力等级','设计压力 ≤ 额定',f(num(p.designPressure),0),'MPa',
    num(p.designPressure)<=num(p.pumpRated)?'满足（额定 '+num(p.pumpRated)+'MPa）':'不满足',
    num(p.designPressure)<=num(p.pumpRated)));
  ch1.push(row('试验与限制','负荷试验载荷','各工况 1.25SWL 口径（≤20t）',proof.map(function(v){return f(v,2)}).join(' / '),'t','试验大纲定版',null));
  ch1.push(row('试验与限制','力矩限制器定值','与载荷表联动','90% 报警 / 105% 切断','—','—',null));
  if(p.chkPersonnel) ch1.push(row('专项初筛','载人核算','已勾选：须按载人专项规范另行计算（冗余/制动/安全系数），本页不判定','—','—','专项计算',null));
  if(p.chkSubsea) ch1.push(row('专项初筛','水下吊装','已勾选：须计入附加质量/阻力与飞溅区动载专项计算，本页不判定','—','—','专项计算',null));
  if(p.chkAHC) ch1.push(row('专项初筛','恒张力初筛','已勾选：须按补偿行程/响应专项计算，本页不判定','—','—','专项计算',null));

  ch2.push(row('材料','许用应力 [σ]','fy/(除数×系数) = '+num(p.fy)+'/('+num(p.allowDiv)+'×'+num(p.allowFactor)+')',f(allow,1),'MPa',p.material,null));
  caseResults.forEach(function(c){
    c.sections.forEach(function(r){
      ch2.push(row('臂架强度',c.swl_t+'t@'+c.radius_m+'m '+r.name,
        'M='+f(r.M_kNm,0)+'kN·m，σ=M/W，W='+f(r.W_mm3/1e6,2)+'×10⁶mm³',
        f(r.sigma_MPa,0)+'（利用率 '+f(r.util,2)+'）','MPa',r.pass?'满足':'不满足',r.pass));
    });
  });
  if(kn){
    ch2.push(row('折臂结构','前臂应力','铰点弯矩/前臂 W',f(kn.jibSigma_MPa,0)+'（利用率 '+f(kn.jibSigma_MPa/allow,2)+'）','MPa',
      kn.jibSigma_MPa<=allow?'满足':'不满足',kn.jibSigma_MPa<=allow));
    ch2.push(row('折臂结构','主臂根部应力','根部弯矩 '+f(kn.mainMoment_kNm,0)+'kN·m / 主臂 W',
      f(kn.mainSigma_MPa,0)+'（利用率 '+f(kn.mainSigma_MPa/allow,2)+'）','MPa',
      kn.mainSigma_MPa<=allow?'满足':'不满足',kn.mainSigma_MPa<=allow));
  }
  ch2.push(row('局部稳定','翼缘板局部屈曲临界应力','kc·π²E/(12(1−ν²))·(t/b)²，t='+num(p.plateT)+' b='+num(p.plateB),
    f(pb.sigmaCr_MPa,0),'MPa',pb.sigmaCr_MPa>=maxSigma?'满足（≥最大工作应力 '+f(maxSigma,0)+'）':'不满足',
    pb.sigmaCr_MPa>=maxSigma));
  ch2.push(row('偏摆','偏摆侧向力/侧向弯矩',f(num(p.offleadAngle),0)+'° 偏摆，控制工况',
    f(off.sideForce_kN,0)+' / '+f(off.sideMoment_kNm,0),'kN / kN·m','弱轴校核输入',null));
  ch2.push(row('零件','变幅销轴剪应力','总推力/('+num(p.pinPlanes)+' 剪面 Ø'+num(p.pinD)+')',f(pinR.shear_MPa,0),'MPa',
    pinR.shear_MPa<=num(p.pinAllow)?'满足':'不满足',pinR.shear_MPa<=num(p.pinAllow)));
  ch2.push(row('零件','耳板挤压应力','总推力/(d·t·板数)',f(pinR.bearing_MPa,0),'MPa','许用按材料复核',null));
  if(isTele) ch2.push(row('零件','伸缩滑块比压','控制截面弯矩/搭接长/滑块面积',f(sld.pressure_MPa,1),'MPa',
    sld.pressure_MPa<=num(p.sliderAllow)?'满足（厂家确认许用）':'不满足',sld.pressure_MPa<=num(p.sliderAllow)));
  ch2.push(row('基柱','基柱筒体组合应力','M/W+V/A，Ø'+num(p.pedestalDia)+'×'+num(p.pedestalWall),f(pedSigma,0)+'（利用率 '+f(pedSigma/allow,2)+'）','MPa',
    pedSigma<=allow?'满足':'不满足',pedSigma<=allow));

  ch3.push(row('搁置风载','风压 q','0.613v²，v='+num(p.stowWind)+'m/s',f(st.q_Pa,0),'Pa','—',null));
  ch3.push(row('搁置风载','风力 F','C·q·A，C='+num(p.stowC)+' A='+num(p.stowArea)+'m²',f(st.windForce_kN,0),'kN','—',null));
  ch3.push(row('搁置风载','搁置倾覆力矩','F×合力高 '+num(p.stowCg)+'m',f(st.moment_kNm,0),'kN·m',
    st.moment_kNm<=maxOverturn.overturn_kNm?'满足（≤作业倾覆力矩）':'不满足',st.moment_kNm<=maxOverturn.overturn_kNm));

  var chapters=[
    {title:'1 总体与机构', rows:ch1},
    {title:'2 结构与零件', rows:ch2},
    {title:'3 搁置状态', rows:ch3}
  ];
  var allRows=ch1.concat(ch2).concat(ch3);
  var passN=allRows.filter(function(r){return r.pass===true}).length;
  var failN=allRows.filter(function(r){return r.pass===false}).length;

  var appendix={
    loadRows:caseResults.map(function(c){
      return {case:c.swl_t+'t @ '+c.radius_m+'m', ctrlSection:c.ctrlSection, util:c.maxUtil,
        overturn:c.overturn_kNm, bolt:c.boltLoad_kN, pass:c.maxUtil<=1};
    }),
    norms:[
      ['BV NR526','船用起重设备入级规范（现行版）','动载系数、结构与机构校核主路线'],
      ['API Spec 2C','海上平台起重机规范（第8版）','动载系数 Cv 合同补充口径，与 BV 取包络不叠加'],
      ['CCS《船舶与海上设施起重设备规范》','中国船级社起重设备规范','国内送审/检验口径对照'],
      ['SOLAS II-1/3-13、MSC.1/Circ.1663','起重设备试验与检验','负荷试验载荷与力矩限制器定值口径']
    ],
    pending:[
      '电制确认（电压/频率，如 AC440V 60Hz 或 380V 50Hz）— 电机与泵站选型',
      '安装船型与基座接口尺寸、甲板承重与船体加强',
      '各节臂截面尺寸与翼缘宽度按原图纸复核（Ix/Z 为模板值）',
      '回转支承厂家滚道/螺栓载荷曲线确认（许用值为模板值）',
      '滑块材料许用比压厂家确认；卷筒/滑轮绳槽与 32mm 绳匹配核对',
      '疲劳、焊缝与局部屈曲详细计算及 FEA（送审前补齐）',
      '遥控/驾驶室配置、涂装等级、预算与交期'
    ]
  };

  var model={
    project:p.project, model:p.model, docNo:p.docNo, version:p.version,
    craneType:type, craneTypeName:TYPE_NAMES[type],
    loadChart:chart, phi:+f(phi,3), bvPhi:+f(bvPhi,3),
    material:{grade:p.material, fy_MPa:num(p.fy), allow_MPa:+f(allow,1)},
    boomSections:secs.map(function(s){return {name:s.name,height_mm:s.Z*2,
      Ix_mm4:Math.round(s.Ix),W_mm3:Math.round(s.Ix/s.Z),rootRadius_m:s.root};}),
    strengthening:{section1_flangeAdd_mm:num(p.add1),section2_flangeAdd_mm:num(p.add2),note:'向内加厚，外形不变'},
    tower:{Ix_mm4:Math.round(num(p.towerIx)*1e9),Z_mm:num(p.towerZ)},
    pedestal:{dia_mm:num(p.pedestalDia),wall_mm:num(p.pedestalWall)},
    hoist:{ropeDia_mm:num(p.ropeDia),breaking_kN:num(p.ropeBreak),falls:num(p.falls),
      drumDia_mm:num(p.drumDia),grooveLength_mm:Math.round(rope.grooveLength_mm),
      gearboxMin_kNm:Math.round(rope.drumTorque_kNm*num(p.gearboxSF))},
    luffingCylinder:{bore_mm:num(p.bore),rod_mm:num(p.rod),count:num(p.cylCount),
      stroke_mm:Math.round(luffCtrl.stroke_m*1000),Tmax_kN:Math.round(luffCtrl.Tmax_kN)},
    slew:{raceDia_mm:num(p.raceDia),boltCount:num(p.boltN),boltSpec:'M'+num(p.boltD)+' 10.9',
      boltCircle_m:num(p.boltCircle),torqueDry_Nm:tq[0],torqueLub_Nm:tq[1],
      overturn_kNm:Math.round(maxOverturn.overturn_kNm)},
    hydraulics:{designPressure_MPa:num(p.designPressure)},
    summary:{controlCase:ctrl.swl_t+'t@'+ctrl.radius_m+'m',maxUtil:+f(ctrl.maxUtil,3),
      ropeSF:+f(rope.safety,2),luffingTmax_kN:Math.round(luffCtrl.Tmax_kN),
      overturn_kNm:Math.round(maxOverturn.overturn_kNm),pass:passN,fail:failN}
  };

  return {p:p,chart:chart,phi:phi,bvPhi:bvPhi,allow:allow,secs:secs,caseResults:caseResults,
    ctrl:ctrl,maxOverturn:maxOverturn,maxSwl:maxSwl,rope:rope,luffCtrl:luffCtrl,cyl:cyl,
    chapters:chapters,appendix:appendix,passN:passN,failN:failN,model:model,
    kn:kn,tele:tele,stowed:st};
}

// ---------- Excel（SpreadsheetML，无外部库） ----------
function xmlEsc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function xlCell(v,style){
  var t=(typeof v==='number'&&isFinite(v))?'Number':'String';
  return '<Cell'+(style?' ss:StyleID="'+style+'"':'')+'><Data ss:Type="'+t+'">'+xmlEsc(v)+'</Data></Cell>';
}
function xlRow(cells){return '<Row>'+cells.join('')+'</Row>'}
function buildExcel(p,res,dateStr){
  var sheets=[];
  var cover=[
    xlRow([xlCell('HGDSJ 船用起重机计算书','title')]),
    xlRow([xlCell('型号'),xlCell(p.model),xlCell('机型'),xlCell(TYPE_NAMES[p.craneType]||p.craneType)]),
    xlRow([xlCell('项目/船名'),xlCell(p.project),xlCell('计算书编号'),xlCell(p.docNo)]),
    xlRow([xlCell('版本'),xlCell(p.version),xlCell('日期'),xlCell(dateStr)]),
    xlRow([xlCell('编制'),xlCell(p.author||''),xlCell('校对'),xlCell(p.checker||''),xlCell('审核'),xlCell(p.approver||'')]),
    xlRow([xlCell('载荷表'),xlCell(res.chart.map(function(c){return c.swl_t+'t@'+c.radius_m+'m'}).join(' / '))]),
    xlRow([xlCell('控制工况'),xlCell(res.ctrl.swl_t+'t @ '+res.ctrl.radius_m+'m（'+res.ctrl.ctrlSection+'，利用率 '+f(res.ctrl.maxUtil,2)+'）')]),
    xlRow([xlCell('校核结论'),xlCell(res.passN+' 项满足 / '+res.failN+' 项不满足')]),
    xlRow([xlCell('免责声明'),xlCell('初步核算辅助，不替代有限元分析、详细图纸、持证工程师校核与船级社送审。规范只引条款号，模板默认值须按图纸与厂家资料核对。')])
  ];
  sheets.push({name:'封面',rows:cover,widths:[110,260,110,220]});
  var paramRows=[xlRow([xlCell('参数','hdr'),xlCell('值','hdr')])];
  Object.keys(DEFAULTS).forEach(function(k){ paramRows.push(xlRow([xlCell(k),xlCell(p[k])])); });
  sheets.push({name:'参数',rows:paramRows,widths:[200,420]});
  res.chapters.forEach(function(ch){
    var rows=[xlRow([xlCell('类别','hdr'),xlCell('项目','hdr'),xlCell('公式','hdr'),
      xlCell('结果','hdr'),xlCell('单位','hdr'),xlCell('结论','hdr')])];
    ch.rows.forEach(function(r){
      rows.push(xlRow([xlCell(r.cat),xlCell(r.item),xlCell(r.formula),xlCell(r.result),xlCell(r.unit),
        xlCell(r.verdict, r.pass===false?'fail':(r.pass===true?'ok':null))]));
    });
    sheets.push({name:ch.title.replace(/\s/g,''),rows:rows,widths:[90,190,330,130,70,170]});
  });
  var ap=[xlRow([xlCell('多工况载荷表逐行结果','title')]),
    xlRow([xlCell('工况','hdr'),xlCell('控制截面','hdr'),xlCell('最大利用率','hdr'),
      xlCell('倾覆力矩 kN·m','hdr'),xlCell('单栓载荷 kN','hdr'),xlCell('结论','hdr')])];
  res.appendix.loadRows.forEach(function(r){
    ap.push(xlRow([xlCell(r.case),xlCell(r.ctrlSection),xlCell(+f(r.util,3)),
      xlCell(Math.round(r.overturn)),xlCell(Math.round(r.bolt)),
      xlCell(r.pass?'满足':'不满足',r.pass?'ok':'fail')]));
  });
  ap.push(xlRow([xlCell('校核结论汇总','title')]),
    xlRow([xlCell('满足项数'),xlCell(res.passN),xlCell('不满足项数'),xlCell(res.failN)]),
    xlRow([xlCell('规范出处（只引条款号）','title')]),
    xlRow([xlCell('规范','hdr'),xlCell('名称','hdr'),xlCell('本计算书用途','hdr')]));
  res.appendix.norms.forEach(function(n){ ap.push(xlRow([xlCell(n[0]),xlCell(n[1]),xlCell(n[2])])); });
  ap.push(xlRow([xlCell('待确认清单','title')]));
  res.appendix.pending.forEach(function(t,i){ ap.push(xlRow([xlCell(i+1),xlCell(t)])); });
  sheets.push({name:'4附录',rows:ap,widths:[150,150,110,130,110,110]});

  var xml='<?xml version="1.0" encoding="UTF-8"?>\n<?mso-application progid="Excel.Sheet"?>\n'
    +'<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" '
    +'xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">'
    +'<Styles>'
    +'<Style ss:ID="title"><Font ss:Bold="1" ss:Size="15" ss:Color="#14532D"/></Style>'
    +'<Style ss:ID="hdr"><Font ss:Bold="1" ss:Color="#14532D"/><Interior ss:Color="#E3EFE6" ss:Pattern="Solid"/></Style>'
    +'<Style ss:ID="ok"><Font ss:Bold="1" ss:Color="#137333"/></Style>'
    +'<Style ss:ID="fail"><Font ss:Bold="1" ss:Color="#B3261E"/></Style>'
    +'</Styles>';
  sheets.forEach(function(s){
    xml+='<Worksheet ss:Name="'+xmlEsc(s.name)+'"><Table>'
      +s.widths.map(function(w){return '<Column ss:Width="'+w+'"/>'}).join('')
      +s.rows.join('')+'</Table></Worksheet>';
  });
  return xml+'</Workbook>';
}

// ---------- Node 导出（自检用） ----------
if(typeof module==='object' && module.exports){
  module.exports={DEFAULTS:DEFAULTS,compute:compute,buildExcel:buildExcel,parseChart:parseChart};
  return;
}

// ---------- 浏览器界面 ----------
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function fieldHtml(f){
  var key=f[0],label=f[1],type=f[2],v=DEFAULTS[key];
  if(type.indexOf('select:')===0){
    var opts=type.slice(7).split(',').map(function(o){
      var kv=o.split('=');return '<option value="'+kv[0]+'"'+(kv[0]===v?' selected':'')+'>'+kv[1]+'</option>';
    }).join('');
    return '<label class="f">'+label+'<select id="p_'+key+'" data-key="'+key+'">'+opts+'</select></label>';
  }
  if(type==='textarea')
    return '<label class="f">'+label+'<textarea id="p_'+key+'" data-key="'+key+'">'+esc(v)+'</textarea></label>';
  if(type==='text')
    return '<label class="f">'+label+'<input id="p_'+key+'" data-key="'+key+'" type="text" value="'+esc(v)+'"></label>';
  return '<label class="f">'+label+'<input id="p_'+key+'" data-key="'+key+'" type="number" step="any" value="'+v+'"></label>';
}
function fillFields(){
  $('fProject').innerHTML=F_PROJECT.map(fieldHtml).join('');
  $('fPerf').innerHTML=F_PERF.map(fieldHtml).join('');
  $('fCond').innerHTML=F_COND.map(fieldHtml).join('');
  $('fChecks').innerHTML=F_CHECKS.map(function(c){
    return '<label><input type="checkbox" id="p_'+c[0]+'" data-key="'+c[0]+'"'+(DEFAULTS[c[0]]?' checked':'')+'>'+c[1]+'</label>';
  }).join('');
  $('fCommon').innerHTML=F_COMMON.map(fieldHtml).join('');
  $('fAdv').innerHTML=F_ADV.map(function(g){
    return '<h3>'+g[0]+'</h3><div class="grid">'+g[1].map(fieldHtml).join('')
      +'</div><p class="note">'+g[2]+'</p>';
  }).join('');
}
function collect(){
  var p={};
  Object.keys(DEFAULTS).forEach(function(k){
    var el=$('p_'+k);
    if(!el){ p[k]=DEFAULTS[k]; return; }
    if(el.type==='checkbox') p[k]=el.checked;
    else if(typeof DEFAULTS[k]==='number') p[k]=num(el.value,DEFAULTS[k]);
    else p[k]=el.value;
  });
  return p;
}
function applyParams(p){
  Object.keys(DEFAULTS).forEach(function(k){
    var el=$('p_'+k); if(!el||p[k]==null) return;
    if(el.type==='checkbox') el.checked=!!p[k]; else el.value=p[k];
  });
}
var lastRes=null,lastP=null;
function metric(k,v,bad){
  return '<div class="metric"><div class="k">'+k+'</div><div class="v'+(bad?' bad':'')+'">'+v+'</div></div>';
}
function renderSummary(p,res){
  $('metrics').innerHTML=
    metric('额定 SWL / 半径',p.swl+'t @ '+p.swlRadius+'m')
    +metric('控制工况',res.ctrl.swl_t+'t @ '+res.ctrl.radius_m+'m')
    +metric('最大利用率（'+res.ctrl.ctrlSection+'）',f(res.ctrl.maxUtil,2),res.ctrl.maxUtil>1)
    +metric('变幅缸最大推力',f(res.luffCtrl.Tmax_kN,0)+' kN')
    +metric('最大倾覆力矩',f(res.maxOverturn.overturn_kNm,0)+' kN·m')
    +metric('钢丝绳安全系数',f(res.rope.safety,2),res.rope.safety<4)
    +metric('设计动载系数 φ',f(res.phi,2))
    +metric('校核结论',res.passN+' 满足 / '+res.failN+' 不满足',res.failN>0);
  var vl=$('verdictLine');
  if(res.failN===0){ vl.className='ok';
    vl.textContent='✓ 全部校核项满足（初步核算，送审前须按图纸与厂家资料复核模板参数）。';
  }else{ vl.className='bad';
    vl.textContent='✗ 有 '+res.failN+' 项不满足（预览中红色标出），请调整参数或加强结构后重算。';
  }
}
function renderGA(p,res){
  var W=920,H=380,s=Math.min(30,760/Math.max(10,res.chart.reduce(function(a,c){return Math.max(a,c.radius_m)},0)+4));
  var ox=80,oy=330,cols=['#166534','#b45309','#1d4ed8','#7c3aed','#be123c'],g='';
  res.caseResults.forEach(function(c,i){
    var col=cols[i%cols.length];
    var cosA=Math.min(0.98,Math.max(0.1,(c.radius_m-0.4)/c.boomLen_m));
    var sinA=Math.sqrt(1-cosA*cosA);
    var tx=0.4+c.boomLen_m*cosA,ty=3.6+c.boomLen_m*sinA;
    g+='<line x1="'+(ox+0.4*s)+'" y1="'+(oy-3.6*s)+'" x2="'+(ox+tx*s)+'" y2="'+(oy-ty*s)+'" stroke="'+col+'" stroke-width="6" opacity=".8" stroke-linecap="round"/>'
      +'<line x1="'+(ox+c.radius_m*s)+'" y1="'+(oy-ty*s)+'" x2="'+(ox+c.radius_m*s)+'" y2="'+(oy-1.2*s)+'" stroke="'+col+'" stroke-dasharray="4"/>'
      +'<rect x="'+(ox+c.radius_m*s-7)+'" y="'+(oy-1.2*s)+'" width="14" height="12" fill="'+col+'"/>'
      +'<text x="'+(ox+tx*s+6)+'" y="'+(oy-ty*s)+'" fill="'+col+'" font-size="14" font-weight="600">'+c.swl_t+'t @ R'+c.radius_m+'m</text>'
      +'<line x1="'+ox+'" y1="'+(oy+16+i*0)+'" x2="'+(ox+c.radius_m*s)+'" y2="'+(oy+16)+'" stroke="'+col+'" stroke-width="1" opacity=".45"/>'
      +'<text x="'+(ox+c.radius_m*s-14)+'" y="'+(oy+32)+'" fill="'+col+'" font-size="12">R'+c.radius_m+'</text>';
  });
  $('gaSvg').innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="侧视总布置示意">'
    +'<rect x="'+(ox-1.0*s)+'" y="'+(oy-2.6*s)+'" width="'+2.0*s+'" height="'+2.6*s+'" fill="#e3efe6" stroke="#14532d" stroke-width="2"/>'
    +'<line x1="16" y1="'+oy+'" x2="'+(W-16)+'" y2="'+oy+'" stroke="#44564c" stroke-width="2"/>'+g
    +'<text x="'+(ox-30)+'" y="'+(oy+16)+'" font-size="12" fill="#44564c">回转中心</text>'
    +'<text x="'+(ox-1.0*s)+'" y="'+(oy-2.8*s)+'" font-size="12" fill="#44564c">基柱 Ø'+num(p.pedestalDia)+' · 支承滚道 Ø'+num(p.raceDia)+'</text></svg>';
  // 载荷曲线
  var pts=res.chart.slice().sort(function(a,b){return a.radius_m-b.radius_m});
  var maxR=Math.max.apply(null,pts.map(function(c){return c.radius_m}))*1.15;
  var maxS=Math.max.apply(null,pts.map(function(c){return c.swl_t}))*1.2;
  var cw=920,ch=300,cx=70,cy=250,cw2=800,ch2=200;
  var line=pts.map(function(c){
    return (cx+c.radius_m/maxR*cw2)+','+(cy-c.swl_t/maxS*ch2);
  }).join(' ');
  var dots=pts.map(function(c){
    var x=cx+c.radius_m/maxR*cw2,y=cy-c.swl_t/maxS*ch2;
    return '<circle cx="'+x+'" cy="'+y+'" r="5" fill="#166534"/>'
      +'<text x="'+(x+8)+'" y="'+(y-6)+'" font-size="13" fill="#14532d">'+c.swl_t+'t @ '+c.radius_m+'m</text>';
  }).join('');
  $('curveSvg').innerHTML='<svg viewBox="0 0 '+cw+' '+ch+'" role="img" aria-label="载荷曲线">'
    +'<line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+cw2)+'" y2="'+cy+'" stroke="#44564c"/>'
    +'<line x1="'+cx+'" y1="'+cy+'" x2="'+cx+'" y2="'+(cy-ch2-20)+'" stroke="#44564c"/>'
    +'<polyline points="'+line+'" fill="none" stroke="#166534" stroke-width="2.5"/>'+dots
    +'<text x="'+(cx+cw2-90)+'" y="'+(cy+22)+'" font-size="12" fill="#44564c">工作半径 R (m)</text>'
    +'<text x="'+(cx-8)+'" y="'+(cy-ch2-28)+'" font-size="12" fill="#44564c">SWL (t)</text></svg>';
}
function rowsTable(rows){
  return '<table><tr><th>类别</th><th>项目</th><th>公式</th><th>结果</th><th>单位</th><th>结论</th></tr>'
    +rows.map(function(r){
      var cls=r.pass===false?'bad':(r.pass===true?'ok':'info');
      return '<tr><td>'+esc(r.cat)+'</td><td>'+esc(r.item)+'</td><td>'+esc(r.formula)+'</td>'
        +'<td>'+esc(r.result)+'</td><td>'+esc(r.unit)+'</td><td class="'+cls+'">'+esc(r.verdict)+'</td></tr>';
    }).join('')+'</table>';
}
function renderBook(p,res){
  var d=new Date(),dateStr=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  var h='<div class="bookcover"><h2>'+esc(p.model)+' '+(TYPE_NAMES[p.craneType]||'')+' 计算书</h2>'
    +'<div class="meta">项目/船名：'+esc(p.project)+' · 编号：'+esc(p.docNo)+' · 版本：'+esc(p.version)+' · 日期：'+dateStr+'</div>'
    +'<div class="meta">编制：'+esc(p.author||'—')+'　校对：'+esc(p.checker||'—')+'　审核：'+esc(p.approver||'—')+'</div>'
    +'<div class="meta">载荷表：'+res.chart.map(function(c){return c.swl_t+'t@'+c.radius_m+'m'}).join(' / ')
    +' · '+(p.seaArea==='offshore'?'近海':'港区遮蔽')+' · Hs='+p.hs+'m</div></div>'
    +'<div class="toc"><strong>目录</strong><ol><li>总体与机构</li><li>结构与零件</li><li>搁置状态</li><li>附录</li></ol></div>';
  res.chapters.forEach(function(ch){
    h+='<div class="chapter"><h3>'+esc(ch.title)+'</h3>'+rowsTable(ch.rows)+'</div>';
  });
  h+='<div class="chapter"><h3>4 附录</h3><h4>4.1 多工况载荷表逐行结果</h4>'
    +'<table><tr><th>工况</th><th>控制截面</th><th>最大利用率</th><th>倾覆力矩 (kN·m)</th><th>单栓载荷 (kN)</th><th>结论</th></tr>'
    +res.appendix.loadRows.map(function(r){
      return '<tr><td>'+r.case+'</td><td>'+r.ctrlSection+'</td><td>'+f(r.util,2)+'</td><td>'
        +f(r.overturn,0)+'</td><td>'+f(r.bolt,0)+'</td><td class="'+(r.pass?'ok':'bad')+'">'
        +(r.pass?'满足':'不满足')+'</td></tr>';
    }).join('')+'</table>'
    +'<h4>4.2 校核结论汇总</h4><table><tr><th>满足项数</th><th>不满足项数</th><th>总判定</th></tr>'
    +'<tr><td>'+res.passN+'</td><td>'+res.failN+'</td><td class="'+(res.failN?'bad':'ok')+'">'
    +(res.failN?'有不满足项，须整改后重算':'全部满足（初步核算）')+'</td></tr></table>'
    +'<h4>4.3 规范出处（只引条款号）</h4><table><tr><th>规范</th><th>名称</th><th>本计算书用途</th></tr>'
    +res.appendix.norms.map(function(n){
      return '<tr><td>'+esc(n[0])+'</td><td>'+esc(n[1])+'</td><td>'+esc(n[2])+'</td></tr>';
    }).join('')+'</table>'
    +'<h4>4.4 待确认清单</h4><ol>'
    +res.appendix.pending.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ol></div>';
  $('book').innerHTML=h;
}
function run(){
  lastP=collect();
  lastRes=compute(lastP);
  renderSummary(lastP,lastRes);
  renderGA(lastP,lastRes);
  renderBook(lastP,lastRes);
}
function dl(name,text,type){
  var a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:type}));
  a.download=name; a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
}
function todayStr(){
  var d=new Date();
  return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
}
fillFields();
var timer=null;
document.addEventListener('input',function(){
  clearTimeout(timer); timer=setTimeout(run,300);
});
$('btnRefresh').onclick=run;
$('btnPrint').onclick=function(){ run(); window.print(); };
$('btnExcel').onclick=function(){
  run();
  var d=new Date(),ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  dl('HGDSJ-'+(lastP.model||'crane')+'-计算书-'+todayStr()+'.xls',
     buildExcel(lastP,lastRes,ds),'application/vnd.ms-excel');
};
$('btnModelJson').onclick=function(){ run();
  dl('HGDSJ-'+(lastP.model||'crane')+'-建模参数.json',JSON.stringify(lastRes.model,null,2),'application/json'); };
$('btnModelCsv').onclick=function(){ run();
  var rows=[['item','value']];
  (function walk(o,pre){ Object.keys(o).forEach(function(k){
    var v=o[k];
    if(v&&typeof v==='object') walk(v,pre+k+'.');
    else rows.push([pre+k,String(v).replace(/,/g,';')]);
  }); })(lastRes.model,'');
  dl('HGDSJ-'+(lastP.model||'crane')+'-建模参数.csv',
     rows.map(function(r){return r.join(',')}).join('\n'),'text/csv'); };
$('btnSaveParams').onclick=function(){ run();
  dl('HGDSJ-'+(lastP.model||'crane')+'-参数.json',JSON.stringify(lastP,null,2),'application/json'); };
$('btnImportParams').onclick=function(){ $('fileImport').click(); };
$('fileImport').onchange=function(ev){
  var file=ev.target.files[0]; if(!file) return;
  var rd=new FileReader();
  rd.onload=function(){
    try{ applyParams(JSON.parse(rd.result)); run(); }
    catch(e){ alert('参数文件解析失败：'+e.message); }
  };
  rd.readAsText(file);
};
run(); // 打开页面即按默认参数算好显示
})();

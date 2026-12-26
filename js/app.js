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
  author:'', checker:'', approver:'', craneType:'telescopic', boomSections:4,
  // 主要性能
  swl:3, swlRadius:22, rMin:3, rMax:22, liftHeight:90, hoistSpeed:10, slewSpeed:0.6, motorKw:74,
  // 作业条件与专项
  seaArea:'harbour', hs:0.5, loadChart:'5,15\n15,8\n22,3',
  chkPersonnel:false, chkSubsea:false, chkAHC:false,
  // 常用参数
  hook:0.35, falls:1, ropeDia:32, ropeBreak:882,
  cylCount:2, designPressure:25, bore:220, rod:160,
  raceDia:2000, slewGearType:'013', slewBearingMode:'auto', slewBearingModel:'013.60.2000', slewSync:true,
  material:'AH36', fy:355, rm:490, boomWeight:115, craneMass:19,
  secSelMode:'manual', lenMode:'custom', // 臂长：custom 自定义每节长度 / recommended 按推荐公式 // 臂架截面选型：manual 手动填 Ix 模板值（默认，结论不变）/ auto 自动选 b/h/板厚
  secTargetUtil:0.85, secAspectMin:0.65, secAspectMax:0.90, secStep:10,
  secGap:30, secOverlapRatio:0.25, secMinPlate:6, secPlateSeries:'6,8,10,12,14,16,20,25,30',
  secHMin:300, secHMax:1600, secSelfFactor:1.35, secSliderWidthRatio:0.4, secChamferRatio:0.18,
  ixMain:4.90, zMain:456, selfMain:380, rootMain:0, lenMain:7, matMain:'follow', tfMain:14, twMain:8,
  ix1:2.61, z1:399, add1:2, self1:430, root1:4.5, len1:7, mat1:'follow', tf1:12, tw1:6,
  ix2:1.313, z2:362, add2:3, self2:240, root2:8.5, len2:7, mat2:'follow', tf2:10, tw2:6,
  ix3:1.25, z3:337, add3:0, self3:130, root3:13, len3:7, mat3:'follow', tf3:8, tw3:6,
  // 伸四~伸七：节数>4 时的模板默认值（按截面逐节递减生成，非图纸值，须按图纸核对）
  ix4:0.78, z4:315, add4:0, self4:85, root4:16.5, len4:6, mat4:'follow', tf4:8, tw4:6,
  ix5:0.48, z5:295, add5:0, self5:55, root5:19.5, len5:6, mat5:'follow', tf5:6, tw5:6,
  ix6:0.30, z6:275, add6:0, self6:35, root6:22, len6:6, mat6:'follow', tf6:6, tw6:6,
  ix7:0.18, z7:255, add7:0, self7:20, root7:24.5, len7:6, mat7:'follow', tf7:6, tw7:6,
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
  stowWind:55, stowArea:40, stowC:1.6, stowCg:8,
  // DAF / 专项
  alphaUp:1.30, alphaDown:2.00, psiCZ:1.15, ropeKgM:4.5, payoutUp:30, payoutDown:80,
  personnelTotal:0.6, ctLoad:2, ctSpeed:0.5, ctEta:0.8,
  // 起升深化
  ropeSfReq:4, diameterRatio:18, sheaveDia:640, gearRatio:80, gearEta:0.95, motorDp:25,
  // 油缸深化
  luffManualT:0, extendTime:90, retractTime:60, teleRod:90,
  // 回转深化
  frictionModel:'rolling', muSimple:0.01, muRoll:0.005, windAreaWork:40, windC:1.6,
  windRadius:10, cgRadius:2, inertia:2200000, accelTime:5, driveCount:2,
  reducerRatio:80, reducerRated:160, ringTeeth:100, pinionTeeth:15, gearForceAllow:350,
  brakeRated:400, slewMotorDp:25, boltYield:900, boltStressArea:561, torqueK:0.2,
  // 电机泵
  kSimulPower:0.75, kSimulFlow:0.8, pumpCount:2, pumpDisp:100, pumpSpeed:1450, pumpVolEta:0.95,
  // 结构截面
  boomWindArea:15, towerB:900, towerH:900, towerTf:25, towerTw:20, towerL:6000, towerMu:1,
  boomB:700, boomH:912, boomTfTop:14, boomTfBot:18, boomTw:10, boomL:10000, boomMu:1,
  shellKnockdown:0.35,
  // 零件深化
  boomPinD:220, boomPinSpan:550, boomPinPlateT:50, sheavePinD:120, sheavePinSpan:300,
  sheavePlateT:40, cylPinD:160, cylPinSpan:500, cylPlateT:40, pinBearingAllow:300,
  bearingC0:2500, bearingC:1800, bearingSfReq:1.5,
  // 搁置深化
  stowMass:24.7, stowTilt:5, stowAVert:0.3, stowAHoriz:0.15, stowBoomWeight:115,
  stowCgDist:12, stowSupportDist:18, stowPinD:80, stowPinSpan:300, stowPlateT:25
};
var TYPE_NAMES = {telescopic:'直臂伸缩吊', knuckle:'折臂吊', straight:'直臂吊', knuckleTelescopic:'折臂伸缩吊'};
var TORQUE = {20:[450,396],24:[850,748],27:[1250,1100],30:[1700,1496],33:[2200,1936],36:[2800,2464],42:[4200,3696]};

// ---------- 回转支承样本库（单排四点接触球式 01 系列：013 内齿默认 / 011 外齿） ----------
// 尺寸/齿轮/重量为公开厂家样本表标准尺寸（徐州罗特艾德/科运/丰禾 01 系列样本表，
// 机械设计手册转盘轴承基本参数表同源；013 与 011 同滚道同外形尺寸、内齿参数不同，
// 内齿齿数/圆周力取样本表内齿式一栏）；C0a 为厂家样本额定静载荷（同滚道同球径
// 内外齿相同）。样本数据为公开标准尺寸，
// 订货以厂家样本/承载曲线确认为准。齿轮圆周力为样本最大圆周力（正火 Z / 调质 T），
// 额定圆周力为其 1/2；选型按峰值阻力矩对调质最大圆周力校核，额定值一并显示。
// 承载判定近似：静载承载曲线以 C0a 为轴向截距、M0=C0a·DL/4 为力矩截距作线性包络
// （Fa′+4M′/DL≤C0a），非厂家精确曲线，订货须厂家按承载曲线复核。
var SLEW_CATALOG_011=[
 {model:'011.40.800', ball:40,DL:800, D:922, d:678, H:100,D1:878, D2:722, n:30,hole:22,bolt:20,m:8, z:118,gearZ:80, gearT:111,C0a:3130, weight:220},
 {model:'011.40.900', ball:40,DL:900, D:1022,d:778, H:100,D1:978, D2:822, n:30,hole:22,bolt:20,m:8, z:130,gearZ:80, gearT:111,C0a:3550, weight:240},
 {model:'011.40.1000',ball:40,DL:1000,D:1122,d:878, H:100,D1:1078,D2:922, n:36,hole:22,bolt:20,m:10,z:116,gearZ:100,gearT:140,C0a:3940, weight:270},
 {model:'011.40.1120',ball:40,DL:1120,D:1242,d:998, H:100,D1:1198,D2:1042,n:36,hole:22,bolt:20,m:10,z:127,gearZ:100,gearT:140,C0a:4430, weight:300},
 {model:'011.45.1250',ball:45,DL:1250,D:1390,d:1110,H:110,D1:1337,D2:1163,n:40,hole:26,bolt:24,m:12,z:118,gearZ:135,gearT:188,C0a:5540, weight:420},
 {model:'011.45.1400',ball:45,DL:1400,D:1540,d:1260,H:110,D1:1487,D2:1313,n:40,hole:26,bolt:24,m:12,z:131,gearZ:135,gearT:188,C0a:6170, weight:480},
 {model:'011.45.1600',ball:45,DL:1600,D:1740,d:1460,H:110,D1:1687,D2:1513,n:45,hole:26,bolt:24,m:14,z:127,gearZ:158,gearT:219,C0a:7020, weight:550},
 {model:'011.45.1800',ball:45,DL:1800,D:1940,d:1660,H:110,D1:1887,D2:1713,n:45,hole:26,bolt:24,m:14,z:141,gearZ:158,gearT:219,C0a:7930, weight:610},
 {model:'011.60.2000',ball:60,DL:2000,D:2178,d:1825,H:144,D1:2110,D2:1891,n:48,hole:33,bolt:30,m:16,z:139,gearZ:241,gearT:333,C0a:12100,weight:1100},
 {model:'011.60.2240',ball:60,DL:2240,D:2418,d:2065,H:144,D1:2350,D2:2131,n:48,hole:33,bolt:30,m:16,z:153,gearZ:241,gearT:333,C0a:13500,weight:1250},
 {model:'011.60.2500',ball:60,DL:2500,D:2678,d:2325,H:144,D1:2610,D2:2391,n:56,hole:33,bolt:30,m:18,z:151,gearZ:271,gearT:375,C0a:15000,weight:1400},
 {model:'011.60.2800',ball:60,DL:2800,D:2978,d:2625,H:144,D1:2910,D2:2691,n:56,hole:33,bolt:30,m:18,z:168,gearZ:271,gearT:375,C0a:16800,weight:1600},
 {model:'011.75.3150',ball:75,DL:3150,D:3376,d:2922,H:174,D1:3286,D2:3014,n:56,hole:45,bolt:42,m:20,z:171,gearZ:377,gearT:522,C0a:23800,weight:2800}
];
SLEW_CATALOG_011.forEach(function(b){b.gearType='011';b.gearName='外齿';});
// 013 内齿：与 011 对应规格同 DL/D/d/H/D1/D2/n/孔径/螺栓/C0a/重量，
// 内齿模数与 011 相同、齿数取样本表内齿式一栏（节圆 ØmZ 小于外齿），
// 齿轮圆周力许用（正火/调质）样本表内外齿同值。
var SLEW_CATALOG_013=[
 {model:'013.40.800', ball:40,DL:800, D:922, d:678, H:100,D1:878, D2:722, n:30,hole:22,bolt:20,m:8, z:80, gearZ:80, gearT:111,C0a:3130, weight:220},
 {model:'013.40.900', ball:40,DL:900, D:1022,d:778, H:100,D1:978, D2:822, n:30,hole:22,bolt:20,m:8, z:93, gearZ:80, gearT:111,C0a:3550, weight:240},
 {model:'013.40.1000',ball:40,DL:1000,D:1122,d:878, H:100,D1:1078,D2:922, n:36,hole:22,bolt:20,m:10,z:83, gearZ:100,gearT:140,C0a:3940, weight:270},
 {model:'013.40.1120',ball:40,DL:1120,D:1242,d:998, H:100,D1:1198,D2:1042,n:36,hole:22,bolt:20,m:10,z:95, gearZ:100,gearT:140,C0a:4430, weight:300},
 {model:'013.45.1250',ball:45,DL:1250,D:1390,d:1110,H:110,D1:1337,D2:1163,n:40,hole:26,bolt:24,m:12,z:88, gearZ:135,gearT:188,C0a:5540, weight:420},
 {model:'013.45.1400',ball:45,DL:1400,D:1540,d:1260,H:110,D1:1487,D2:1313,n:40,hole:26,bolt:24,m:12,z:100,gearZ:135,gearT:188,C0a:6170, weight:480},
 {model:'013.45.1600',ball:45,DL:1600,D:1740,d:1460,H:110,D1:1687,D2:1513,n:45,hole:26,bolt:24,m:14,z:100,gearZ:158,gearT:219,C0a:7020, weight:550},
 {model:'013.45.1800',ball:45,DL:1800,D:1940,d:1660,H:110,D1:1887,D2:1713,n:45,hole:26,bolt:24,m:14,z:113,gearZ:158,gearT:219,C0a:7930, weight:610},
 // 参照计算书原选型 013.40.2000（球径40档）：外形/内齿同 013.60.2000，C0a 样本表未单列，
 // 按同球径 40 档 C0a 随 DL 近似正比外推估算（4430×2000/1120≈7900kN），待厂家确认；
 // 自动选型会先校核它，承载不足时升 60 档，不硬凑参照型号。
 {model:'013.40.2000',ball:40,DL:2000,D:2178,d:1825,H:144,D1:2110,D2:1891,n:48,hole:33,bolt:30,m:16,z:109,gearZ:241,gearT:333,C0a:7900,weight:1100,c0aEstimated:true},
 {model:'013.60.2000',ball:60,DL:2000,D:2178,d:1825,H:144,D1:2110,D2:1891,n:48,hole:33,bolt:30,m:16,z:109,gearZ:241,gearT:333,C0a:12100,weight:1100},
 {model:'013.60.2240',ball:60,DL:2240,D:2418,d:2065,H:144,D1:2350,D2:2131,n:48,hole:33,bolt:30,m:16,z:125,gearZ:241,gearT:333,C0a:13500,weight:1250},
 {model:'013.60.2500',ball:60,DL:2500,D:2678,d:2325,H:144,D1:2610,D2:2391,n:56,hole:33,bolt:30,m:18,z:125,gearZ:271,gearT:375,C0a:15000,weight:1400},
 {model:'013.60.2800',ball:60,DL:2800,D:2978,d:2625,H:144,D1:2910,D2:2691,n:56,hole:33,bolt:30,m:18,z:141,gearZ:271,gearT:375,C0a:16800,weight:1600},
 {model:'013.75.3150',ball:75,DL:3150,D:3376,d:2922,H:174,D1:3286,D2:3014,n:56,hole:45,bolt:42,m:20,z:142,gearZ:377,gearT:522,C0a:23800,weight:2800}
];
SLEW_CATALOG_013.forEach(function(b){b.gearType='013';b.gearName='内齿';});
var SLEW_CATALOG=SLEW_CATALOG_013.concat(SLEW_CATALOG_011);
function slewCatalogFor(gearType){
  return gearType==='011'?SLEW_CATALOG_011:SLEW_CATALOG_013;
}
var BOLT_STRESS_AREA={20:245,24:353,27:459,30:561,33:694,36:817,42:1121}; // 螺纹应力面积 mm²（粗牙）
function slewBearingByModel(model){
  for(var i=0;i<SLEW_CATALOG.length;i++)if(SLEW_CATALOG[i].model===model)return SLEW_CATALOG[i];
  return null;
}
// 当量载荷（CB/T 3669 船用起重机回转支承选型口径）：
// 法Ⅰ(α=60°)：Fa′=(Fa+5.046Fr)·fs，M′=M·fs；法Ⅱ(α=45°)：Fa′=(1.225Fa+2.676Fr)·fs，M′=1.225M·fs。
// 任一法落入承载包络即满足，取利用率小者。包络：Fa′+4M′/(DL/1000)≤C0a（线性近似，见样本库注）。
function slewBearingCheck(b,fa,fr,m,fs){
  var dl=b.DL/1000;
  var faI=(fa+5.046*fr)*fs, mI=m*fs;
  var faII=(1.225*fa+2.676*fr)*fs, mII=1.225*m*fs;
  var utilI=(faI+4*mI/dl)/b.C0a, utilII=(faII+4*mII/dl)/b.C0a;
  return {faI:faI,mI:mI,faII:faII,mII:mII,utilI:utilI,utilII:utilII,
    util:Math.min(utilI,utilII),method:utilI<=utilII?'I':'II'};
}
// 选型：cases=[{fa_kN,fr_kN,m_kNm}] 逐工况；resist_kNm 回转峰值阻力矩（齿轮力校核）。
// auto 取满足滚道承载+齿轮圆周力（调质最大）的最小型号；manual 只校核指定型号不重选。
function selectSlewBearing(cases,fs,resist_kNm,mode,manualModel,gearType){
  var catalog=slewCatalogFor(gearType||'013');
  var cands=catalog.map(function(b){
    var worst=null,worstIdx=0;
    cases.forEach(function(c,i){
      var chk=slewBearingCheck(b,c.fa_kN,c.fr_kN,c.m_kNm,fs);
      if(!worst||chk.util>worst.util){worst=chk;worstIdx=i;}
    });
    var pitchDia=b.m*b.z; // 齿圈节圆直径 mm
    var resist=(typeof resist_kNm==='function')?resist_kNm(b):resist_kNm; // 可按候选型号滚道径算摩擦阻力矩，与第6章复算一致
    var gearForce=resist/(pitchDia/2000);
    var gearUtil=gearForce/b.gearT;
    return {bearing:b,check:worst,caseIdx:worstIdx,bearingUtil:worst.util,resist_kNm:resist,
      pitchDia_mm:pitchDia,gearForce_kN:gearForce,gearUtil:gearUtil,
      pass:worst.util<=1&&gearUtil<=1,
      marginBearing:(1-worst.util)*100,marginGear:(1-gearUtil)*100};
  });
  var selected=null,overLimit=false,manualInvalid=false;
  if(mode==='manual'){
    selected=cands.filter(function(c){return c.bearing.model===manualModel;})[0]||null;
    if(!selected)manualInvalid=true;
  }else{
    // C0a 为估算值的型号（如参照型号 013.40.2000）不进自动选型，只可手动指定复核，避免拿估算值作推荐结论
    selected=cands.filter(function(c){return c.pass&&!c.bearing.c0aEstimated;})[0]||null;
    if(!selected)overLimit=true;
  }
  var alternative=null;
  if(selected){
    // 备选大一号：同系列中 DL 更大（或同 DL 球径/C0a 更大）的下一个满足型号
    alternative=cands.filter(function(c){
      return c.pass&&!c.bearing.c0aEstimated&&(c.bearing.DL>selected.bearing.DL
        ||(c.bearing.DL===selected.bearing.DL&&c.bearing.C0a>selected.bearing.C0a));
    })[0]||null;
  }
  return {mode:mode||'auto',gearType:gearType||'013',catalog:catalog,candidates:cands,selected:selected,alternative:alternative,
    overLimit:overLimit,manualInvalid:manualInvalid,
    message:overLimit?'样本库无满足型号，需厂家定制/三排滚柱':(manualInvalid?'手动型号不在样本库':'')};
}


// ---------- 字段配置（key, 标签, 类型） ----------
var F_PROJECT = [
  ['project','项目 / 船名','text'],['model','吊机型号','text'],['docNo','计算书编号','text'],['version','版本','text'],
  ['author','编制','text'],['checker','校对','text'],['approver','审核','text'],
  ['craneType','机型','select:telescopic=直臂伸缩吊,knuckle=折臂吊,straight=直臂吊,knuckleTelescopic=折臂伸缩吊'],
  ['boomSections','伸缩臂总节数（含主臂，2~8）','number']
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
  ['slewGearType','回转支承齿型','select:013=013 内齿（默认）,011=011 外齿'],
  ['slewBearingMode','回转支承选型方式','select:auto=按载荷自动选型,manual=手动指定型号'],
  ['slewBearingModel','手动指定支承型号（按所选齿型过滤）','select:'+SLEW_CATALOG.map(function(b){return b.model+'='+b.model+' DL'+b.DL}).join(',')],
  ['slewSync','所选支承同步螺栓/齿轮参数（第6/11章引用）','checkbox'],
  ['raceDia','回转支承滚道直径 (mm，未同步/无满足型号时)','number'],
  ['material','臂架材料牌号（选牌号自动带 fy/Rm）','select:Q235=Q235（235MPa）,Q355=Q355（355MPa）,AH32=AH32（315MPa）,AH36=AH36（355MPa）,AH40=AH40（390MPa）,Q460=Q460（460MPa）,Q550=Q550（550MPa）,Q690=Q690（690MPa）,S355=S355（355MPa）,S690=S690（690MPa）,custom=自定义'],['fy','屈服强度 fy (MPa)','number'],['rm','抗拉强度 Rm (MPa)','number'],
  ['secSelMode','臂架截面选型方式','select:manual=手动填各节 Ix（默认）,auto=按载荷自动选截面尺寸/板厚'],
  ['lenMode','每节臂架长度方式','select:custom=自定义（各节长度栏填写）,recommended=推荐长度（按最大半径/节数/搭接比自动算）'],
  ['boomWeight','臂架总重 (kN)','number'],['craneMass','整机质量 (t)','number'],
  ['pedestalDia','基柱筒体外径 (mm)','number'],['pedestalWall','基柱筒体壁厚 (mm)','number']
];
var F_ADV = [
  ['1 · 作业条件与 DAF 口径', [
    ['psiD','BV 作业系数 ψd','number'],['psiH','BV 起升系数 ψh','number'],
    ['apiCv','API 2C 动载系数 Cv','number'],['extraWeight','附加重量 (t)','number'],
    ['windSpeed','工作风速 (m/s)','number'],['heel','横倾 (°)','number'],['trim','纵倾 (°)','number'],['alphaUp','BV αCZ 水上','number'],['alphaDown','BV αCZ 水下','number'],['psiCZ','BV ΨCZ','number'],['ropeKgM','钢丝绳线密度 (kg/m)','number'],['payoutUp','水上放绳长度 (m)','number'],['payoutDown','水下放绳长度 (m)','number']],
   'BV 合成系数 ψd·ψh 与 API Cv 是两套口径的总倍数，取大者控制，不叠加相乘。港区遮蔽可按规范取小；近海作业应按 Hs 复核 ψh 与 Cv 后再填。'],
  ['2 · 起升机构与液压', [
    ['drumDia','卷筒底径 (mm)','number'],['layers','卷筒层数','number'],['groove','绳槽节距 (mm)','number'],
    ['eta','单滑轮效率 η','number'],['guides','导向滑轮数','number'],
    ['gearboxRated','起升减速机额定扭矩 (kN·m)','number'],['gearboxSF','减速机使用系数','number'],
    ['hoistEta','起升传动总效率','number'],['ropeSfReq','绳安全系数要求','number'],['diameterRatio','绳轮直径比 e','number'],['sheaveDia','滑轮直径 (mm)','number'],['gearRatio','起升减速机速比 i','number'],['gearEta','减速机效率','number'],['motorDp','起升马达压差 (MPa)','number']],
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
    ['knuckleArm','折臂缸力臂 (m)','number'],['mainWeight','折臂主臂重 (kN)','number'],['jibWeight','折臂前臂重 (kN)','number'],['luffManualT','变幅推力手动覆盖 (kN，0=几何自动)','number'],['extendTime','变幅伸出时间 (s)','number'],['retractTime','变幅缩回时间 (s)','number'],['teleRod','伸缩缸杆径 (mm)','number']],
   '变幅推力按铰点坐标逐仰角扫描取最大；坐标原点为臂架铰点，X 向外、Y 向上。折臂参数仅折臂/折臂伸缩机型使用。'],
  ['4 · 回转机构', [
    ['boltN','回转螺栓数量','number'],['boltD','螺栓规格 M','number'],['boltCircle','螺栓分布圆直径 (m)','number'],
    ['selfMoment','自重倾覆力矩 (kN·m)','number'],['otherMoment','风/倾斜/惯性力矩 (kN·m)','number'],
    ['slewFs','支承当量载荷系数 fs','number'],['boltAllow','螺栓许用应力 (MPa)','number'],['frictionModel','回转摩擦模型','select:rolling=滚动体正压力,simple=简式'],['muSimple','简式摩擦系数 μ','number'],['muRoll','滚动摩擦系数','number'],['windAreaWork','工作迎风面积 (m²)','number'],['windC','风力系数 C','number'],['windRadius','风载合力半径 (m)','number'],['cgRadius','整机重心半径 (m)','number'],['inertia','回转转动惯量 (kg·m²)','number'],['accelTime','启制动时间 (s)','number'],['driveCount','回转驱动数','number'],['reducerRatio','回转减速机速比','number'],['reducerRated','回转减速机额定扭矩 (kN·m/台)','number'],['ringTeeth','齿圈齿数 Z2','number'],['pinionTeeth','小齿轮齿数 Z1','number'],['gearForceAllow','许用齿轮圆周力 (kN)','number'],['brakeRated','制动器额定扭矩 (N·m/台)','number'],['slewMotorDp','回转马达压差 (MPa)','number'],['boltYield','螺栓屈服强度 (MPa)','number'],['boltStressArea','螺栓应力面积 (mm²)','number'],['torqueK','预紧扭矩系数 K','number']],
   '倾覆力矩 = 设计载荷力矩 + 自重力矩 + 风/倾斜/惯性力矩；当量载荷 Fa′/M′ 须落入厂家滚道与螺栓双曲线。'],
  ['5 · 电机和液压泵', [
    ['motorCount','电机台数','number'],['motorEach','单台电机功率 (kW)','number'],
    ['pumpRated','泵/溢流额定压力 (MPa)','number'],['kSimulPower','同时工作功率系数','number'],['kSimulFlow','流量同时系数','number'],['pumpCount','泵数量','number'],['pumpDisp','单泵排量 (cm³/r)','number'],['pumpSpeed','泵转速 (r/min)','number'],['pumpVolEta','泵容积效率','number']],
   '起升功率为稳态初筛（载荷×速度/效率），未计同时动作组合；同时动作须在控制逻辑中锁定或另行核算。'],
  ['6 · 结构材料与载荷组合', [
    ['allowDiv','许用应力安全系数 n','number'],['allowFactor','屈强比修正 β','number'],['boomWindArea','臂架迎风面积 (m²)','number'],
    ['offleadAngle','偏摆角 (°)','number']],
   '许用应力 [σ]=fy/(安全除数×修正系数)。工况组合口径：Ⅰ 正常作业、Ⅱ 特殊/试验、Ⅳ 搁置风载，送审时按 BV NR526 现行版逐条对齐。'],
  ['7 · 塔身 / 臂架 / 基柱截面', [
    ['towerIx','塔身 Ix 对照值 (1e9 mm⁴，计算按箱型几何)','number'],['towerZ','塔身 Zmax 对照值 (mm，计算按箱型几何)','number'],
    ['towerB','塔身箱宽 b (mm)','number'],['towerH','塔身箱高 h (mm)','number'],
    ['towerTf','塔身翼缘厚 (mm)','number'],['towerTw','塔身腹板厚单侧 (mm)','number'],
    ['towerL','塔身计算长度 (mm)','number'],['towerMu','塔身长度系数 μ','number'],
    ['boomB','主臂箱宽 b (mm)','number'],['boomH','主臂箱高 h (mm)','number'],
    ['boomTfTop','主臂上翼缘厚 (mm)','number'],['boomTfBot','主臂下翼缘厚 (mm)','number'],
    ['boomTw','主臂腹板厚单侧 (mm)','number'],['boomL','主臂计算长度 (mm)','number'],
    ['boomMu','主臂长度系数 μ','number'],['shellKnockdown','圆筒壳屈曲折减系数','number']],
   '箱型截面 A/I/W 按几何自动算（含上下翼缘不等厚形心偏移）；基柱按圆筒壳屈曲+组合应力初筛。截面为模板值，须按图纸核对。'],
  ['8 · 主要零件与轴承', [
    ['pinD','销轴直径 (mm)','number'],['pinPlanes','销轴剪切面数','number'],
    ['pinThick','耳板单板厚 (mm)','number'],['pinPlates','耳板数','number'],['pinAllow','销轴许用剪应力 (MPa)','number'],
    ['sliderOverlap','伸缩搭接长度 (m)','number'],['sliderLen','滑块长 (mm)','number'],
    ['sliderWidth','滑块宽 (mm)','number'],['sliderAllow','滑块许用比压 (MPa，厂家确认)','number'],
    ['drumWidth','卷筒宽度 (mm)','number'],['fleetDist','卷筒至导向滑轮距 (mm)','number'],
    ['plateT','翼缘板厚 (mm)','number'],['plateB','翼缘无支撑宽 (mm)','number'],['boomPinD','臂架支撑轴径 (mm)','number'],['boomPinSpan','支撑轴支承跨距 (mm)','number'],['boomPinPlateT','支撑座侧板厚 (mm)','number'],['sheavePinD','滑轮轴径 (mm)','number'],['sheavePinSpan','滑轮轴跨距 (mm)','number'],['sheavePlateT','滑轮支撑板厚 (mm)','number'],['cylPinD','油缸轴径 (mm)','number'],['cylPinSpan','油缸轴跨距 (mm)','number'],['cylPlateT','油缸座侧板厚 (mm)','number'],['pinBearingAllow','耳板许用挤压 (MPa)','number'],['bearingC0','轴承额定静载荷 C0 (kN)','number'],['bearingC','轴承额定动载荷 C (kN)','number'],['bearingSfReq','轴承静载安全系数要求','number']],
   '销轴按变幅缸总推力估算（铰点反力须框架模型复核）；滑块比压许用值须滑块材料厂家确认。'],
  ['9 · 搁置状态（工况Ⅲ）', [
    ['stowWind','搁置风速 (m/s)','number'],['stowArea','搁置迎风面积 (m²)','number'],
    ['stowC','风力系数 C','number'],['stowCg','风载合力高 (m)','number'],
    ['stowMass','搁置总质量 (t)','number'],['stowTilt','倾斜角 θ (°)','number'],
    ['stowAVert','垂向加速度 (g)','number'],['stowAHoriz','水平加速度 (g)','number'],
    ['stowBoomWeight','臂架重量 (kN)','number'],['stowCgDist','臂架重心距铰点 (m)','number'],
    ['stowSupportDist','搁置支座距铰点 (m)','number'],['stowPinD','搁置销径 (mm)','number'],
    ['stowPinSpan','搁置销跨距 (mm)','number'],['stowPlateT','支座侧板厚 (mm)','number']],
   '搁置工况Ⅲ：风压 q=0.613v²，船体运动加速度与倾斜角可调（港区模板值，海上搁置须按规范加大），工况 A 横向 / B 纵向分量合成。'],
  ['10 · 专项（勾选后判定）', [
    ['personnelTotal','载人实际总重 (t，含吊篮人员)','number'],
    ['ctLoad','恒张力载荷 (t)','number'],['ctSpeed','补偿速度 (m/s)','number'],['ctEta','恒张力效率','number']],
   '基本参数区勾选载人/水下/恒张力后，本组参数参与判定：载人上限 50%SWL、绳系数下限 MAX(2×要求,8)；水下上限 K(SWL+q上)−q下；恒张力功率 T·v/η 初筛。'],
  ['11 · 臂架截面选型约束', [
    ['secTargetUtil','目标利用率上限','number'],['secAspectMin','截面宽高比下限 b/h','number'],
    ['secAspectMax','截面宽高比上限 b/h','number'],['secStep','截面尺寸步进 (mm)','number'],
    ['secGap','节间单边间隙含滑块 (mm)','number'],['secOverlapRatio','搭接长度比例（搭接/节长）','number'],
    ['secMinPlate','最小板厚 (mm)','number'],['secPlateSeries','标准板厚系列 (mm，逗号分隔)','text'],
    ['secHMin','截面高下限 (mm)','number'],['secHMax','截面高上限 (mm)','number'],
    ['secSelfFactor','自重附件系数（加强/附件/油缸分摊）','number'],
    ['secSliderWidthRatio','滑块宽占内节宽比','number'],['secChamferRatio','八边形切角比（切角边/min(b,h)）','number']],
   '选型逐节搜索八边形箱形截面宽 b/高 h/翼缘厚 tf/腹板厚 tw（斜板厚=腹板厚），约束：弯曲+轴向+剪切利用率≤目标、翼缘/腹板局部屈曲临界≥fy、滑块比压≤许用、内节套入外节内腔留间隙、板厚取标准规格，目标总重最轻。默认手动模式只预览选型结果不改变计算结论；切自动模式或点「应用选型结果」后各节 Ix/Z/自重弯矩同步选出尺寸。初步选型未含侧向稳定/扭转/焊缝/疲劳，定版须图纸与 FEA 复核。']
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
function row(cat,item,formula,result,unit,verdict,pass,xl){
  var r={cat:cat,item:item,formula:formula,result:result,unit:unit,verdict:verdict,pass:pass};
  if(xl){r.xlF=xl.f||null;r.xlVerdictF=xl.vf||null;r.resultNum=xl.num;r.fmt=xl.fmt||null;}
  return r;
}
// 字段中文名（校验报错与参数表用）
var LABELS={};
[F_PROJECT,F_PERF,F_COND,F_COMMON].forEach(function(g){g.forEach(function(f){LABELS[f[0]]=f[1];});});
F_ADV.forEach(function(g){g[1].forEach(function(f){LABELS[f[0]]=f[1];});});
F_CHECKS.forEach(function(c){LABELS[c[0]]=c[1];});
// ---------- 伸缩臂节数（总节数含主臂，默认4=主臂+伸一/二/三，范围2~8） ----------
var SEC_NAMES=['主臂','伸一臂','伸二臂','伸三臂','伸四臂','伸五臂','伸六臂','伸七臂'];
var SEC_SUFFIX=['Main','1','2','3','4','5','6','7'];
function secKeys(i){var x=SEC_SUFFIX[i];
  return {ix:'ix'+x,z:'z'+x,add:i===0?null:'add'+x,self:'self'+x,root:'root'+x,len:'len'+x,mat:'mat'+x,tf:'tf'+x,tw:'tw'+x};}
function isTeleType(t){return t==='telescopic'||t==='knuckleTelescopic';}
// 实际参与计算的节数：伸缩机型按 boomSections；直臂1节；折臂沿用模板4节（前臂取伸二截面）
function effectiveSections(p){
  var t=(p&&p.craneType)||'telescopic';
  if(t==='straight')return 1;
  if(t==='knuckle')return 4;
  var n=parseInt(p&&p.boomSections,10);
  if(!isFinite(n))n=4;
  return Math.min(8,Math.max(2,n));
}
function sectionFields(n){
  var out=[];
  for(var i=0;i<n;i++){var k=secKeys(i),nm=SEC_NAMES[i];
    out.push([k.ix,nm+' Ix 自定义 (×10⁹ mm⁴，按图纸填)','number'],[k.z,nm+' Zmax 自定义 (mm，按图纸填)','number']);
    if(k.add)out.push([k.add,nm+'翼缘加厚 (mm)','number']);
    out.push([k.self,nm+'自重弯矩@Rmax (kN·m)','number'],[k.root,nm+'根部半径 (m)','number']);
    out.push([k.len,nm+'长度 (m)','number'],
      [k.mat,nm+'材料','select:follow=跟随全局材料,Q235=Q235,Q355=Q355,AH32=AH32,AH36=AH36,AH40=AH40,Q460=Q460,Q550=Q550,Q690=Q690,S355=S355,S690=S690'],
      [k.tf,nm+'翼缘板厚 tf (mm)','number'],[k.tw,nm+'腹板板厚 tw (mm)','number']);
  }
  return out;
}
sectionFields(8).forEach(function(f){LABELS[f[0]]=f[1];});
// 旧版参数 JSON 兼容：缺失字段用默认值补齐（无 boomSections 时默认4节）
function normalizeParams(p){
  var out={},src=p||{};
  Object.keys(DEFAULTS).forEach(function(k){out[k]=src[k]==null?DEFAULTS[k]:src[k];});
  // 旧版参数 JSON 无齿型字段：手动型号是 011 时保留外齿；其余默认 013 内齿
  // （旧默认自动选型 011.60.2000 因此变为 013.60.2000，滚道/螺栓不变、齿轮节圆变小）
  if(src.slewGearType==null&&typeof src.slewBearingModel==='string'
     &&src.slewBearingModel.indexOf('011.')===0&&src.slewBearingMode==='manual')
    out.slewGearType='011';
  return out;
}
// 节截面递减只警告不拦截
function validateWarnings(pIn){
  var p=normalizeParams(pIn),warnings=[],n=effectiveSections(p);
  if(isTeleType(p.craneType)){
    var prev=null;
    for(var i=0;i<n;i++){var k=secKeys(i);
      var ix=num(p[k.ix])*(k.add?1+0.07*num(p[k.add]):1);
      if(prev!=null&&ix>prev)warnings.push(SEC_NAMES[i]+' Ix 大于上一节，伸缩臂截面通常逐节递减，请核对（仅警告，不拦截计算）');
      prev=ix;
    }
  }
  // 一致性提醒（不拦截）：双处填写/对照值与计算口径不一致时提示，避免改一处漏一处
  var chartW=parseChartStrict(p.loadChart).rows;
  if(chartW.length&&!chartW.some(function(c){return Math.abs(c.radius_m-num(p.swlRadius))<1e-9&&Math.abs(c.swl_t-num(p.swl))<1e-9;}))
    warnings.push('额定 SWL/对应半径（'+num(p.swl)+'t @ '+num(p.swlRadius)+'m）在载荷表中无对应工况行：载人/水下专项按额定 SWL 算，臂架/绳按载荷表算，请核对两处是否一致');
  if(Math.abs(num(p.motorKw)-num(p.motorCount)*num(p.motorEach))>0.01)
    warnings.push('主电机总功率 '+num(p.motorKw)+'kW 与电机台数×单台功率 '+(num(p.motorCount)*num(p.motorEach))+'kW 不一致：功率校核按台数×单台算，请同步两处');
  var towerGeom=C?C.boxSection({b_mm:num(p.towerB),h_mm:num(p.towerH),tfTop_mm:num(p.towerTf),tfBot_mm:num(p.towerTf),tw_mm:num(p.towerTw)}):null;
  if(towerGeom){
    var geomIx=towerGeom.I_mm4/1e9,geomZ=towerGeom.I_mm4/towerGeom.Wmin_mm3;
    if(Math.abs(num(p.towerIx)-geomIx)/geomIx>0.05||Math.abs(num(p.towerZ)-geomZ)/geomZ>0.05)
      warnings.push('塔身 Ix/Zmax 对照值（'+num(p.towerIx)+'e9 mm⁴ / '+num(p.towerZ)+'mm）与箱型几何算得（'+geomIx.toFixed(2)+'e9 mm⁴ / '+Math.round(geomZ)+'mm）相差超过 5%：塔身校核按箱型几何算，对照值仅供核对图纸，请确认截面尺寸');
  }
  if(num(p.diameterRatio)<19)
    warnings.push('绳轮直径比 e='+num(p.diameterRatio)+' 小于 CCS 3.2.25.3 滑轮径比 19（已知差异，仅标注）：实际滑轮径比 '+(num(p.ropeDia)>0?(num(p.sheaveDia)/num(p.ropeDia)).toFixed(1):'—')+'，送审前确认直径比口径');
  if(p.seaArea==='offshore'&&num(p.hs)<=0)
    warnings.push('海域选近海但 Hs=0：近海动载系数 αCZ/ΨCZ/Cv 与搁置加速度须按 Hs 复核，现为模板值');
  return warnings;
}
// 严格载荷表解析：每行「半径,SWL」，半径严格递增、SWL 不递增
function parseChartStrict(text){
  var rows=[],errors=[],lines=String(text||'').split(/\n/);
  lines.forEach(function(line,i){
    var t=line.trim(); if(!t)return;
    var m=t.match(/^(\d+(?:\.\d+)?)\s*[,，]\s*(\d+(?:\.\d+)?)$/);
    if(!m){errors.push('载荷表第 '+(i+1)+' 行格式错误：「'+t+'」，应为「半径m,SWL t」如 15,8');return;}
    var r=parseFloat(m[1]),w=parseFloat(m[2]);
    if(!(r>0))errors.push('载荷表第 '+(i+1)+' 行半径须为正数');
    if(!(w>0))errors.push('载荷表第 '+(i+1)+' 行 SWL 须为正数');
    rows.push({radius_m:r,swl_t:w});
  });
  if(!rows.length&&!errors.length)errors.push('载荷表不能为空，至少填一行「半径m,SWL t」');
  for(var i=1;i<rows.length;i++){
    if(!(rows[i].radius_m>rows[i-1].radius_m))
      errors.push('载荷表半径须严格递增：第 '+(i+1)+' 行半径 '+rows[i].radius_m+'m 不大于上一行 '+rows[i-1].radius_m+'m（请按半径从小到大排）');
    if(rows[i].swl_t>rows[i-1].swl_t)
      errors.push('载荷表 SWL 随半径增大不应增大：第 '+(i+1)+' 行 '+rows[i].swl_t+'t 大于上一行 '+rows[i-1].swl_t+'t');
  }
  return {rows:rows,errors:errors};
}
// 标准板厚系列解析："6,8,10" -> [6,8,10]（去重升序）；非法返回空数组
function parsePlateSeries(text){
  var out=[];
  String(text==null?'':text).split(/[,，\s]+/).forEach(function(t){
    if(!t)return; var v=parseFloat(t);
    if(isFinite(v)&&v>0&&out.indexOf(v)<0)out.push(v);
  });
  return out.sort(function(a,b){return a-b;});
}
// 参数中文校验：p 为原始值对象（数字字段可为字符串），返回 [{key,msg}]
function validateParams(pIn){
  var p=normalizeParams(pIn); // 缺失字段补默认值（旧版 JSON），空字符串仍报错
  var errors=[];
  function lab(k){return LABELS[k]||k;}
  function val(k){var v=p[k];return typeof v==='number'?v:parseFloat(v);}
  var NONNEG={extraWeight:1,hs:1,add1:1,add2:1,add3:1,add4:1,add5:1,add6:1,add7:1,root1:1,root2:1,root3:1,root4:1,root5:1,root6:1,root7:1,luffManualT:1,heel:1,trim:1,stowAVert:1,stowAHoriz:1,stowTilt:1,rootMain:1,alphaMin:1,secGap:1,secChamferRatio:1};
  var ANYNUM={rodPerp:1,baseX:1,baseY:1,jibAng:1};
  var INTS={falls:1,layers:1,guides:1,cylCount:1,boltN:1,driveCount:1,motorCount:1,pumpCount:1,
    ringTeeth:1,pinionTeeth:1,pinPlanes:1,pinPlates:1};
  var effN=effectiveSections(p);
  var activeSecKeys={};
  sectionFields(effN).forEach(function(f){activeSecKeys[f[0]]=1;});
  var allSecKeys={};
  sectionFields(8).forEach(function(f){allSecKeys[f[0]]=1;});
  Object.keys(DEFAULTS).forEach(function(k){
    if(typeof DEFAULTS[k]!=='number')return;
    if(p[k]==null)return; // 旧版 JSON 缺失字段：normalizeParams 补默认值，不报错
    if(allSecKeys[k]&&!activeSecKeys[k])return; // 未生效节的参数不校验
    var raw=p[k],v=val(k);
    if(raw===''||raw==null||!isFinite(v)){errors.push({key:k,msg:lab(k)+'：须填数字，不能为空'});return;}
    if(ANYNUM[k])return;
    if(NONNEG[k]){if(v<0)errors.push({key:k,msg:lab(k)+'：不能为负数（当前 '+v+'）'});}
    else if(!(v>0))errors.push({key:k,msg:lab(k)+'：须为正数（当前 '+v+'）'});
    if(INTS[k]&&Math.floor(v)!==v)errors.push({key:k,msg:lab(k)+'：须为整数（当前 '+v+'）'});
  });
  function chk(cond,key,msg){if(!cond)errors.push({key:key,msg:msg});}
  var v=function(k){return val(k);};
  ['eta','gearEta','hoistEta','pumpVolEta','ctEta'].forEach(function(k){
    chk(v(k)>0&&v(k)<=1,k,lab(k)+'：效率须在 0~1 之间（当前 '+v(k)+'）');});
  chk(v('rod')<v('bore'),'rod','变幅缸杆径须小于缸径（杆径 '+v('rod')+' ≥ 缸径 '+v('bore')+'）');
  chk(v('teleRod')<v('teleBore'),'teleRod','伸缩缸杆径须小于伸缩缸缸径');
  chk(v('rMin')<v('rMax'),'rMin','最小半径 Rmin 须小于最大半径 Rmax（'+v('rMin')+' ≥ '+v('rMax')+'）');
  chk(v('swlRadius')>=v('rMin')&&v('swlRadius')<=v('rMax'),'swlRadius',
    'SWL 对应半径须在 Rmin~Rmax 之间（当前 '+v('swlRadius')+'m）');
  chk(v('alphaMin')<v('alphaMax'),'alphaMin','仰角扫描下限须小于上限');
  chk(v('alphaMax')<=90&&v('alphaMin')>=-10,'alphaMax','仰角扫描范围应在 -10°~90° 内');
  chk(v('heel')<=45&&v('trim')<=45,'heel','横倾/纵倾不应超过 45°');
  chk(v('fy')>=100&&v('fy')<=1200,'fy','材料屈服强度应在 100~1200 MPa（当前 '+v('fy')+'）');
  for(var vi=0;vi<8;vi++){var vk=secKeys(vi);
    chk(v(vk.len)>=0.5&&v(vk.len)<=40,vk.len,SEC_NAMES[vi]+'长度应在 0.5~40 m（当前 '+v(vk.len)+'）');
    chk(v(vk.tf)>=3&&v(vk.tf)<=80,vk.tf,SEC_NAMES[vi]+'翼缘板厚应在 3~80 mm（当前 '+v(vk.tf)+'）');
    chk(v(vk.tw)>=3&&v(vk.tw)<=80,vk.tw,SEC_NAMES[vi]+'腹板板厚应在 3~80 mm（当前 '+v(vk.tw)+'）');
    if(p[vk.mat]!=='follow'&&!C.MATERIALS[p[vk.mat]])errors.push({key:vk.mat,msg:SEC_NAMES[vi]+'材料「'+p[vk.mat]+'」不在可选范围内'});}
  chk(v('groove')>v('ropeDia'),'groove','绳槽节距须大于钢丝绳直径');
  chk(v('pedestalWall')*2<v('pedestalDia'),'pedestalWall','基柱壁厚×2 须小于筒体外径');
  chk(v('boomTfTop')+v('boomTfBot')<v('boomH'),'boomTfTop','主臂上下翼缘厚之和须小于箱高');
  chk(v('towerTf')*2<v('towerH'),'towerTf','塔身翼缘厚×2 须小于箱高');
  if(p.boomSections!=null){
    chk(Math.floor(v('boomSections'))===v('boomSections'),'boomSections',
      '伸缩臂总节数（含主臂）须为整数（当前 '+p.boomSections+'）');
    chk(v('boomSections')>=2&&v('boomSections')<=8,'boomSections',
      '伸缩臂总节数（含主臂）须在 2~8 之间（当前 '+v('boomSections')+'，默认4=主臂+3节伸缩）');
  }
  chk(v('alphaDown')>=v('alphaUp'),'alphaDown','BV αCZ 水下不应小于水上（水下动载更大）');
  // 合理范围（防误填数量级把判定算反；超出多半是单位/小数点错误）
  [['psiD',0.5,2],['psiH',0.5,2.5],['apiCv',0.5,3],['alphaUp',0.5,3],['alphaDown',0.5,4],['psiCZ',0.5,2.5],
   ['windSpeed',0.1,80],['stowWind',0.1,100],['offleadAngle',0.01,15],['stowTilt',0,45],
   ['mainAng',1,89],['jibAng',-30,89],['allowDiv',1,3],['allowFactor',0.8,1.3],
   ['muSimple',0.0001,0.2],['muRoll',0.0001,0.05],['teleMu',0.001,1],['torqueK',0.05,0.5],
   ['kSimulPower',0.01,1],['kSimulFlow',0.01,1],['shellKnockdown',0.01,1],
   ['slewFs',1,3],['gearboxSF',1,3],['bearingSfReq',0.5,5],['ropeSfReq',1,15],
   ['diameterRatio',5,60],['falls',1,20],['layers',1,12],['guides',1,20],
   ['stowAVert',0,3],['stowAHoriz',0,3],['windC',0.1,3],['stowC',0.1,3],
   ['secTargetUtil',0.3,1],['secAspectMin',0.3,1.2],['secAspectMax',0.3,1.5],
   ['secStep',1,100],['secGap',0,200],['secOverlapRatio',0.05,0.6],
   ['secMinPlate',3,60],['secHMin',100,3000],['secHMax',200,4000],
   ['secSelfFactor',1,3],['secSliderWidthRatio',0.05,1],['secChamferRatio',0,0.45]
  ].forEach(function(rg){
    chk(v(rg[0])>=rg[1]&&v(rg[0])<=rg[2],rg[0],lab(rg[0])+'：应在 '+rg[1]+'~'+rg[2]+' 之间（当前 '+v(rg[0])+'，请核对单位/数量级）');
  });
  // 枚举字段（导入 JSON 写错时拦截，不静默按默认口径算）
  [['craneType',['telescopic','knuckle','straight','knuckleTelescopic'],'机型'],
   ['seaArea',['harbour','offshore'],'海域'],
   ['material',Object.keys(C.MATERIALS),'材料牌号'],
   ['frictionModel',['rolling','simple'],'回转摩擦模型']].forEach(function(en){
    if(en[1].indexOf(p[en[0]])<0)errors.push({key:en[0],msg:en[2]+'「'+p[en[0]]+'」不在可选范围内（'+en[1].join('/')+'），请重选'});
  });
  if(p.lenMode!=null&&p.lenMode!=='custom'&&p.lenMode!=='recommended')
    errors.push({key:'lenMode',msg:'臂架长度方式须为自定义或推荐长度'});
  if(p.secSelMode!=null&&p.secSelMode!=='manual'&&p.secSelMode!=='auto')
    errors.push({key:'secSelMode',msg:'臂架截面选型方式须为手动填 Ix 或按载荷自动选型'});
  chk(v('secAspectMin')<v('secAspectMax'),'secAspectMin','截面宽高比下限须小于上限（'+v('secAspectMin')+' ≥ '+v('secAspectMax')+'）');
  chk(v('secHMin')<v('secHMax'),'secHMin','截面高下限须小于上限（'+v('secHMin')+' ≥ '+v('secHMax')+'mm）');
  var platesChk=parsePlateSeries(p.secPlateSeries);
  if(!platesChk.length||platesChk.some(function(t){return t<3||t>80;}))
    errors.push({key:'secPlateSeries',msg:'标准板厚系列格式错误：「'+(p.secPlateSeries||'（空）')
      +'」，应为逗号分隔的板厚如 6,8,10,12,14,16,20,25,30（单值 3~80mm）'});
  else if(!platesChk.some(function(t){return t>=v('secMinPlate');}))
    errors.push({key:'secPlateSeries',msg:'标准板厚系列中没有 ≥ 最小板厚 '+v('secMinPlate')+'mm 的规格，请补规格或调小最小板厚'});
  if(p.slewGearType!=null&&p.slewGearType!=='013'&&p.slewGearType!=='011')
    errors.push({key:'slewGearType',msg:'回转支承齿型须为 013 内齿或 011 外齿'});
  if(p.slewBearingMode!=null&&p.slewBearingMode!=='auto'&&p.slewBearingMode!=='manual')
    errors.push({key:'slewBearingMode',msg:'回转支承选型方式须为自动选型或手动指定型号'});
  if(p.slewBearingMode==='manual'){
    var mb=slewBearingByModel(p.slewBearingModel);
    var gt=p.slewGearType||'013';
    if(!mb)errors.push({key:'slewBearingModel',msg:'手动指定支承型号「'+(p.slewBearingModel||'（空）')
      +'」不在样本库（013 内齿/011 外齿共 '+SLEW_CATALOG.length+' 个型号），请从下拉中选或改自动选型'});
    else if(mb.gearType!==gt)errors.push({key:'slewBearingModel',msg:'手动指定支承型号「'+mb.model
      +'」是 '+mb.gearType+' '+mb.gearName+'，与所选齿型 '+gt+' 不一致，请改齿型或重选型号'});
  }
  var chart=parseChartStrict(p.loadChart);
  chart.errors.forEach(function(m){errors.push({key:'loadChart',msg:m});});
  if(chart.rows.length){
    var maxR=Math.max.apply(null,chart.rows.map(function(c){return c.radius_m}));
    var minR=Math.min.apply(null,chart.rows.map(function(c){return c.radius_m}));
    chk(maxR<=v('rMax')+1e-9,'loadChart','载荷表最大半径 '+maxR+'m 超过 Rmax '+v('rMax')+'m');
    chk(minR>=v('rMin')-1e-9,'loadChart','载荷表最小半径 '+minR+'m 小于 Rmin '+v('rMin')+'m');
  }
  return errors;
}

// ---------- 计算（纯函数，Node 可测） ----------
function compute(pIn){
  var p=normalizeParams(pIn);
  var chart=parseChart(p.loadChart);
  var bvPhi=num(p.psiD,1.05)*num(p.psiH,1.10);
  var phi=Math.max(bvPhi,num(p.apiCv,1.33));
  var allow=Math.min(num(p.fy,355)/(num(p.allowDiv,1.5)*num(p.allowFactor,1.022)),0.67*Math.min(num(p.fy,355),(num(p.rm,0)||1e9)/1.2)); // CCS 与 BV 取严，高强钢 BV Re=min(fy,Rm/1.2) 可能控制
  // 载荷组合分工况许用（BV η 与 CCS n 取严；LC1 与现行 allow 一致，搁置保留 LC1 口径不放宽）
  var loadCaseList=C.loadCases({fy_MPa:num(p.fy,355),beta:num(p.allowFactor,1.022),
    allowDiv:num(p.allowDiv,1.5),rm_MPa:num(p.rm,0)||null});
  var allowByLc={};loadCaseList.forEach(function(x){allowByLc[x.id]=x.adoptedForCheck_MPa;});
  var hook=num(p.hook)+num(p.extraWeight);
  var rMax=Math.max.apply(null,chart.map(function(c){return c.radius_m}));
  // 各节臂截面（按总节数动态生成；翼缘加厚按 Ix 增量近似：伸一 6.5%/mm、伸二 7.5%/mm、其余 7%/mm，向内加厚外形不变）
  var secCount=effectiveSections(p);
  var secs=[];
  for(var si=0;si<secCount;si++){var sk=secKeys(si);
    var addRate=si===1?0.065:(si===2?0.075:0.07);
    var matG=p[sk.mat]&&p[sk.mat]!=='follow'?p[sk.mat]:p.material;
    var matDef=C.MATERIALS[matG]||{};
    var secFy=matG===p.material?num(p.fy,355):(matDef.fy||num(p.fy,355));
    var secRm=matG===p.material?(num(p.rm,0)||1e9):(matDef.rm||1e9);
    var secAllow=Math.min(secFy/(num(p.allowDiv,1.5)*num(p.allowFactor,1.022)),0.67*Math.min(secFy,secRm/1.2));
    secs.push({name:SEC_NAMES[si],index:si,
      Ix:num(p[sk.ix])*1e9*(sk.add?1+addRate*num(p[sk.add]):1),
      Z:num(p[sk.z]),self22:num(p[sk.self]),root:num(p[sk.root]),
      len:num(p[sk.len],7),material:matG,fy:secFy,allow:secAllow,
      tf:num(p[sk.tf],10),tw:num(p[sk.tw],8)});
  }
  var type=p.craneType||'telescopic';
  var isTele=(type==='telescopic'||type==='knuckleTelescopic');
  var isKnuckle=(type==='knuckle'||type==='knuckleTelescopic');
  var activeSecs = type==='straight' ? [secs[0]] : secs;

  // ---------- 臂架截面自动选型（预览始终算；auto 模式同步到强度计算） ----------
  var boomLenRmax=Math.max(10.5,rMax+0.6);
  var secLen=isTele?boomLenRmax/(secCount-(secCount-1)*num(p.secOverlapRatio,0.25))
    :(type==='straight'?boomLenRmax:0);
  var overlapSel=isTele?num(p.secOverlapRatio,0.25)*secLen:num(p.sliderOverlap);
  if(p.lenMode==='recommended'){secs.forEach(function(s){s.len=+secLen.toFixed(2);});}
  var selMembers;
  if(isKnuckle&&type==='knuckle'){
    var maxSwl0=chart.slice().sort(function(a,b){return b.swl_t-a.swl_t})[0];
    var kn0=C.knuckle({phi:phi,swl_t:maxSwl0.swl_t,hook_t:hook,mainLen_m:num(p.mainLen),
      jibLen_m:num(p.jibLen),mainAngle_deg:num(p.mainAng),jibAngle_deg:num(p.jibAng),
      knuckleArm_m:num(p.knuckleArm),jibWeight_kN:num(p.jibWeight),mainWeight_kN:num(p.mainWeight),
      jibIx_mm4:secs[2].Ix,jibZ_mm:secs[2].Z,mainIx_mm4:secs[0].Ix,mainZ_mm:secs[0].Z});
    var knQ=phi*(maxSwl0.swl_t+hook)*9.81;
    selMembers=[
      {name:'主臂',index:0,root_m:0,cgRadius_m:0,cgDist_m:0,length_m:num(p.mainLen),slider:false,
       cases:[{label:maxSwl0.swl_t+'t 折臂根部',Q_kN:knQ,lever_m:0,scale:1,sinAlpha:1,used:true,
         fixedMoment_kNm:kn0.mainMoment_kNm}]},
      {name:'前臂',index:2,root_m:0,cgRadius_m:0,cgDist_m:0,length_m:num(p.jibLen),slider:false,
       cases:[{label:maxSwl0.swl_t+'t 折臂铰点',Q_kN:knQ,lever_m:0,scale:1,sinAlpha:1,used:true,
         fixedMoment_kNm:kn0.knuckleMoment_kNm}]}
    ];
  }else{
    selMembers=activeSecs.map(function(sec,i){
      var nextRoot=i<activeSecs.length-1?activeSecs[i+1].root:rMax;
      var cgR=(sec.root+nextRoot)/2;
      var cases=chart.map(function(c){
        var bl=Math.max(10.5,c.radius_m+0.6);
        var cosA=Math.min(0.98,Math.max(0.1,(c.radius_m-0.4)/bl));
        return {label:c.swl_t+'t@'+c.radius_m+'m',
          Q_kN:phi*(c.swl_t+hook)*9.81,lever_m:Math.max(0,c.radius_m-sec.root),
          scale:Math.pow(Math.min(c.radius_m,rMax)/rMax,1.15),
          sinAlpha:Math.sqrt(1-cosA*cosA),used:c.radius_m-sec.root>2};
      });
      if(!cases.some(function(c){return c.used;}))cases[cases.length-1].used=true;
      return {name:sec.name,index:sec.index,root_m:sec.root,cgRadius_m:cgR,
        cgDist_m:cgR-sec.root,length_m:sec.len||secLen,slider:isTele&&i>0,cases:cases};
    });
  }
  var secSelResult=C.selectBoomSections({members:selMembers,allow_MPa:allow,fy_MPa:num(p.fy),
    targetUtil:num(p.secTargetUtil,0.85),aspectMin:num(p.secAspectMin,0.65),
    aspectMax:num(p.secAspectMax,0.90),step_mm:Math.max(1,num(p.secStep,10)),
    gap_mm:num(p.secGap,30),overlap_m:overlapSel,minPlate_mm:num(p.secMinPlate,6),
    plates:parsePlateSeries(p.secPlateSeries),hMin_mm:num(p.secHMin,300),
    hMax_mm:num(p.secHMax,1600),selfFactor:num(p.secSelfFactor,1.35),
    sliderLen_mm:num(p.sliderLen),sliderWidthRatio:num(p.secSliderWidthRatio,0.4),
    sliderAllow_MPa:num(p.sliderAllow),chamferRatio:num(p.secChamferRatio,0.18)});
  var templateIxList=secs.map(function(x){return x.Ix;});
  var secSelApplied=(p.secSelMode==='auto'&&secSelResult.ok);
  if(secSelApplied){
    secSelResult.sections.forEach(function(sel){
      if(!sel)return;
      var old=secs[sel.index];
      secs[sel.index]={name:old.name,index:old.index,Ix:sel.Ix_mm4,Z:sel.Z_mm,
        self22:type==='knuckle'?old.self22:sel.selfMomentAtRmax_kNm,
        root:old.root,len:old.len,material:old.material,fy:old.fy,allow:old.allow,
        tf:sel.tf_mm,tw:sel.tw_mm,geom:sel};
    });
    activeSecs=type==='straight'?[secs[0]]:secs;
  }
  var effBoom=(secSelApplied&&secs[0].geom)
    ?{b:secs[0].geom.b_mm,h:secs[0].geom.h_mm,tfTop:secs[0].geom.tf_mm,
      tfBot:secs[0].geom.tf_mm,tw:secs[0].geom.tw_mm,source:'截面选型'}
    :{b:num(p.boomB),h:num(p.boomH),tfTop:num(p.boomTfTop),tfBot:num(p.boomTfBot),
      tw:num(p.boomTw),source:'模板参数'};
  var secSelInfo={mode:p.secSelMode||'manual',applied:secSelApplied,result:secSelResult,
    sectionLength_m:secLen,overlap_m:overlapSel,
    templateIx:templateIxList};

  // 逐工况臂架校核 + 倾覆力矩
  var caseResults=chart.map(function(c){
    var scale=Math.pow(Math.min(c.radius_m,rMax)/rMax,1.15); // 自重弯矩随伸出程度缩放（模板近似）
    var sIn=activeSecs.map(function(s){
      return {name:s.name,Ix_mm4:s.Ix,Z_mm:s.Z,root_m:s.root,selfMoment_kNm:s.self22*scale,allow_MPa:s.allow};
    });
    var all=C.boomCase({swl_t:c.swl_t,hook_t:hook,radius_m:c.radius_m,phi:phi,sections:sIn,allow_MPa:allow});
    all.forEach(function(r,i){r.index=activeSecs[i].index;});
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

  // ---------- 回转支承选型（按载荷参数自动选 / 手动指定） ----------
  // 逐工况 Fa=垂向力 V；Fr=工作风力与偏摆侧向力的合力（模板口径）；M=倾覆力矩。
  var windWorkF0=num(p.windC)*0.613*Math.pow(num(p.windSpeed),2)*num(p.windAreaWork)/1000;
  caseResults.forEach(function(c){
    var side=phi*(c.swl_t+hook)*9.81*Math.tan(num(p.offleadAngle)*Math.PI/180);
    c.fa_kN=c.vertical_kN; c.fr_kN=Math.hypot(windWorkF0,side); c.m_kNm=c.overturn_kNm;
    c.side_kN=side;
  });
  // 齿轮力校核用峰值阻力矩（先按填入滚道径估摩擦，选定后第6章按所选节圆复算）
  var slewPre=C.slewFull({slewSpeed_rpm:num(p.slewSpeed),windForce_kN:windWorkF0,
    windRadius_m:num(p.windRadius),vertical_kN:maxOverturn.vertical_kN,heel_deg:num(p.heel),
    cgRadius_m:num(p.cgRadius),inertia_kgm2:num(p.inertia),accelTime_s:num(p.accelTime),
    frictionModel:p.frictionModel,muSimple:num(p.muSimple),muRoll:num(p.muRoll),
    overturn_kNm:maxOverturn.overturn_kNm,raceDia_mm:num(p.raceDia),
    reducerRatio:num(p.reducerRatio),ringTeeth:num(p.ringTeeth),pinionTeeth:num(p.pinionTeeth),
    driveCount:num(p.driveCount,1),motorDp_MPa:num(p.slewMotorDp),brakeRated_Nm:num(p.brakeRated)});
  var slewSel=selectSlewBearing(caseResults,num(p.slewFs,1.45),function(b){
      return C.slewFull({slewSpeed_rpm:num(p.slewSpeed),windForce_kN:windWorkF0,
        windRadius_m:num(p.windRadius),vertical_kN:maxOverturn.vertical_kN,heel_deg:num(p.heel),
        cgRadius_m:num(p.cgRadius),inertia_kgm2:num(p.inertia),accelTime_s:num(p.accelTime),
        frictionModel:p.frictionModel,muSimple:num(p.muSimple),muRoll:num(p.muRoll),
        overturn_kNm:maxOverturn.overturn_kNm,raceDia_mm:b.DL,
        reducerRatio:num(p.reducerRatio),ringTeeth:b.z,pinionTeeth:num(p.pinionTeeth),
        driveCount:num(p.driveCount,1),motorDp_MPa:num(p.slewMotorDp),brakeRated_Nm:num(p.brakeRated)}).Mresist_kNm;
    },
    p.slewBearingMode||'auto',p.slewBearingModel,p.slewGearType||'013');
  var selB=slewSel.selected?slewSel.selected.bearing:null;
  // 同步开关开且有选定型号：第4/6/11章引用所选支承（孔数/内圈节圆D2/螺栓/齿数/齿轮许用）；
  // 关或无满足型号：用高级参数填入值（可覆盖）。螺栓载荷按内圈节圆 D2（偏保守）。
  var syncOn=!!p.slewSync&&!!selB;
  var eff={
    raceDia:syncOn?selB.DL:num(p.raceDia),
    boltN:syncOn?selB.n:num(p.boltN),
    boltD:syncOn?selB.bolt:num(p.boltD),
    boltCircle:syncOn?selB.D2/1000:num(p.boltCircle),
    ringTeeth:syncOn?selB.z:num(p.ringTeeth),
    gearPitchDia:syncOn?selB.m*selB.z:null,
    gearForceAllow:syncOn?selB.gearT:num(p.gearForceAllow),
    boltStressArea:syncOn?(BOLT_STRESS_AREA[selB.bolt]||num(p.boltStressArea)):num(p.boltStressArea)
  };
  caseResults.forEach(function(c){
    c.boltLoad_kN=4*c.overturn_kNm/(eff.boltN*eff.boltCircle)-c.vertical_kN/eff.boltN;
  });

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
  var luffCtrlIdx=luffs.map(function(l,i){return i;}).sort(function(a,b){return luffs[b].Tmax_kN-luffs[a].Tmax_kN})[0];
  var luffCtrl=luffs[luffCtrlIdx];
  var luffThrust=num(p.luffManualT)>0?num(p.luffManualT):luffCtrl.Tmax_kN;
  var cyl=C.cylinder({thrust_kN:luffThrust,bore_mm:num(p.bore),rod_mm:num(p.rod),
    count:num(p.cylCount,1),length_mm:num(p.cylLen)});

  // 回转（倾覆最大工况）
  var seq=C.slewEquivalent({vertical_kN:maxOverturn.vertical_kN,radial_kN:maxOverturn.fr_kN,
    overturn_kNm:maxOverturn.overturn_kNm,fs:num(p.slewFs,1.45)});
  var boltArea=Math.PI*Math.pow(eff.boltD*0.85,2)/4; // 螺纹应力截面近似
  var boltSigma=maxOverturn.boltLoad_kN*1000/boltArea;
  var tq=TORQUE[eff.boltD]||[Math.round(1700*Math.pow(eff.boltD/30,3)),Math.round(1496*Math.pow(eff.boltD/30,3))];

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
      jibIx_mm4:(secs[2]||secs[secs.length-1]).Ix,jibZ_mm:(secs[2]||secs[secs.length-1]).Z,mainIx_mm4:secs[0].Ix,mainZ_mm:secs[0].Z});
  }

  // 零件
  var pinR=C.pin({load_kN:luffThrust,d_mm:num(p.pinD),shearPlanes:num(p.pinPlanes,2),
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

  // ---------- 深化计算 ----------
  var maxSwlIdx=chart.indexOf(maxSwl), ctrlIdx=caseResults.indexOf(ctrl),
      overturnIdx=caseResults.indexOf(maxOverturn);
  var dafR=C.daf({alphaUp:num(p.alphaUp),alphaDown:num(p.alphaDown),psiCZ:num(p.psiCZ),
    swl_t:num(p.swl),qUp_t:hook+num(p.ropeKgM)*num(p.payoutUp)/1000,
    qDown_t:hook+num(p.ropeKgM)*num(p.payoutDown)/1000});
  var chartDetail=C.chartRows({chart:chart,hook_t:hook,ropeKgM:num(p.ropeKgM),
    payoutUp_m:num(p.payoutUp),payoutDown_m:num(p.payoutDown),K:dafR.K});
  var pers=C.personnel({swl_t:num(p.swl),total_t:num(p.personnelTotal),
    ropeBreak_kN:num(p.ropeBreak),falls:num(p.falls,1),eta:num(p.eta,0.98),
    guides:num(p.guides,1),phi:phi,ropeSfReq:num(p.ropeSfReq)});
  var ct=C.constantTension({load_t:num(p.ctLoad),speed_ms:num(p.ctSpeed),eta:num(p.ctEta,0.8)});
  var hoistR=C.hoist({phi:phi,swl_t:maxSwl.swl_t,hook_t:hook,falls:num(p.falls,1),
    eta:num(p.eta,0.98),guides:num(p.guides,1),ropeBreak_kN:num(p.ropeBreak),
    ropeSfReq:num(p.ropeSfReq),diameterRatio:num(p.diameterRatio),ropeDia_mm:num(p.ropeDia),
    drumDia_mm:num(p.drumDia),layers:num(p.layers),hoistSpeed_mmin:num(p.hoistSpeed),
    gearRatio:num(p.gearRatio),gearEta:num(p.gearEta),hoistEta:num(p.hoistEta,0.85),
    motorDp_MPa:num(p.motorDp)});
  var cylF=C.cylinderFull({thrust_kN:luffThrust,bore_mm:num(p.bore),rod_mm:num(p.rod),
    count:num(p.cylCount,1),designPressure_MPa:num(p.designPressure),length_mm:num(p.cylLen),
    stroke_mm:luffCtrl.stroke_m*1000,extendTime_s:num(p.extendTime),retractTime_s:num(p.retractTime)});
  var windWorkF=num(p.windC)*0.613*Math.pow(num(p.windSpeed),2)*num(p.windAreaWork)/1000;
  var slewF=C.slewFull({slewSpeed_rpm:num(p.slewSpeed),windForce_kN:windWorkF,
    windRadius_m:num(p.windRadius),vertical_kN:maxOverturn.vertical_kN,heel_deg:num(p.heel),
    cgRadius_m:num(p.cgRadius),inertia_kgm2:num(p.inertia),accelTime_s:num(p.accelTime),
    frictionModel:p.frictionModel,muSimple:num(p.muSimple),muRoll:num(p.muRoll),
    overturn_kNm:maxOverturn.overturn_kNm,raceDia_mm:eff.raceDia,gearPitchDia_mm:eff.gearPitchDia,
    reducerRatio:num(p.reducerRatio),ringTeeth:eff.ringTeeth,pinionTeeth:num(p.pinionTeeth),
    driveCount:num(p.driveCount,1),motorDp_MPa:num(p.slewMotorDp),brakeRated_Nm:num(p.brakeRated)});
  var preload=C.boltPreload({torque_Nm:tq[0],K:num(p.torqueK),
    d_mm:eff.boltD,stressArea_mm2:eff.boltStressArea,yield_MPa:num(p.boltYield),
    boltLoad_kN:maxOverturn.boltLoad_kN});
  var pp=C.powerPump({hoistPower_kW:hoistR.power_kW,cylPower_kW:cylF.power_kW,
    slewPower_kW:slewF.power_kW,kSimulPower:num(p.kSimulPower),
    hoistFlow_Lmin:hoistR.flow_Lmin,cylFlow_Lmin:cylF.flowExtend_Lmin,
    slewFlow_Lmin:slewF.flow_Lmin,kSimulFlow:num(p.kSimulFlow),
    pumpCount:num(p.pumpCount),pumpDisp_cm3:num(p.pumpDisp),pumpSpeed_rpm:num(p.pumpSpeed),
    pumpVolEta:num(p.pumpVolEta),hoistDp_MPa:num(p.motorDp),
    cylPressure_MPa:cylF.pressure_MPa,slewDp_MPa:num(p.slewMotorDp)});
  var towerSec=C.boxSection({b_mm:num(p.towerB),h_mm:num(p.towerH),
    tfTop_mm:num(p.towerTf),tfBot_mm:num(p.towerTf),tw_mm:num(p.towerTw)});
  var towerComb=C.combinedStress({N_kN:maxOverturn.vertical_kN,M_kNm:maxOverturn.overturn_kNm,
    V_kN:off.sideForce_kN,A_mm2:towerSec.A_mm2,W_mm3:towerSec.Wmin_mm3,
    shearArea_mm2:towerSec.webArea_mm2,allow_MPa:allow});
  var towerBuck=C.columnBuckling({mu:num(p.towerMu),L_mm:num(p.towerL),r_mm:towerSec.r_mm,
    fy_MPa:num(p.fy),allow_MPa:allow});
  var boomSec=secSelApplied&&secs[0].geom
    ?{A_mm2:secs[0].geom.A_mm2,I_mm4:secs[0].geom.Ix_mm4,Wmin_mm3:secs[0].geom.W_mm3,
      yc_mm:secs[0].geom.h_mm/2,r_mm:Math.sqrt(secs[0].geom.Ix_mm4/secs[0].geom.A_mm2),
      webArea_mm2:2*secs[0].geom.webHeight_mm*secs[0].geom.tw_mm}
    :C.boxSection({b_mm:effBoom.b,h_mm:effBoom.h,
      tfTop_mm:effBoom.tfTop,tfBot_mm:effBoom.tfBot,tw_mm:effBoom.tw});
  var ctrlAlphaCos=Math.min(0.98,Math.max(0.1,(ctrl.radius_m-0.4)/ctrl.boomLen_m));
  var ctrlAlphaSin=Math.sqrt(1-ctrlAlphaCos*ctrlAlphaCos);
  var boomAxial=phi*(ctrl.swl_t+hook)*9.81/Math.max(ctrlAlphaSin,0.2);
  var mainSecMoment=(ctrl.sections.filter(function(r){return r.name==='主臂'})[0]||{}).M_kNm||ctrlSecMoment;
  var boomComb=C.combinedStress({N_kN:boomAxial,M_kNm:mainSecMoment,
    V_kN:phi*(ctrl.swl_t+hook)*9.81,A_mm2:boomSec.A_mm2,W_mm3:boomSec.Wmin_mm3,
    shearArea_mm2:boomSec.webArea_mm2,allow_MPa:allow});
  var boomBuck=C.columnBuckling({mu:num(p.boomMu),L_mm:num(p.boomL),r_mm:boomSec.r_mm,
    fy_MPa:num(p.fy),allow_MPa:allow});
  var shell=C.shellBuckling({D_mm:num(p.pedestalDia),t_mm:num(p.pedestalWall),
    knockdown:num(p.shellKnockdown)});
  var shaftAllow=num(p.fy)/1.5;
  var boomPin=C.shaftCheck({load_kN:luffThrust,d_mm:num(p.boomPinD),span_mm:num(p.boomPinSpan),
    plateT_mm:num(p.boomPinPlateT),plateN:2});
  var sheavePin=C.shaftCheck({load_kN:2*rope.Smax_kN,d_mm:num(p.sheavePinD),
    span_mm:num(p.sheavePinSpan),plateT_mm:num(p.sheavePlateT),plateN:2});
  var cylPin=C.shaftCheck({load_kN:luffThrust/num(p.cylCount,1),d_mm:num(p.cylPinD),
    span_mm:num(p.cylPinSpan),plateT_mm:num(p.cylPlateT),plateN:2});
  var bearing=C.bearingStatic({C0_kN:num(p.bearingC0),load_kN:luffThrust});
  var stowF=C.stowedFull({wind_ms:num(p.stowWind),C:num(p.stowC),area_m2:num(p.stowArea),
    mass_t:num(p.stowMass),tilt_deg:num(p.stowTilt),aVert_g:num(p.stowAVert),
    aHoriz_g:num(p.stowAHoriz),cgHeight_m:num(p.stowCg),A_mm2:pedA,W_mm3:pedW});
  var stowSup=C.stowSupport({boomWeight_kN:num(p.stowBoomWeight),cgDist_m:num(p.stowCgDist),
    supportDist_m:num(p.stowSupportDist),windMoment_kNm:st.moment_kNm,
    pinD_mm:num(p.stowPinD),pinSpan_mm:num(p.stowPinSpan),plateT_mm:num(p.stowPlateT),plateN:2});
  // 载荷组合工况 I/II/IV（控制截面）
  var windBoomM=num(p.windC)*0.613*Math.pow(num(p.windSpeed),2)*num(p.boomWindArea)/1000*(ctrl.boomLen_m/2);
  var ctrlW=ctrl.sections.filter(function(r){return r.name===ctrl.ctrlSection})[0].W_mm3;
  var sigmaCaseII=(ctrlSecMoment+windBoomM)*1e6/ctrlW;
  var proofCase=C.boomCase({swl_t:C.testLoad({swl_t:ctrl.swl_t}).proof_t,hook_t:hook,radius_m:ctrl.radius_m,phi:1,
    sections:activeSecs.map(function(s2){return{name:s2.name,Ix_mm4:s2.Ix,Z_mm:s2.Z,root_m:s2.root,allow_MPa:s2.allow,
      selfMoment_kNm:s2.self22*Math.pow(Math.min(ctrl.radius_m,rMax)/rMax,1.15)};}),
    allow_MPa:allow});
  var sigmaCaseIV=Math.max.apply(null,proofCase.map(function(r){return r.sigma_MPa}));
  var GRADE_FY={};Object.keys(C.MATERIALS).forEach(function(g){GRADE_FY[g]=C.MATERIALS[g].fy;});
  // ---------- 基座/甲板接口载荷（船厂甲板加强校核用） ----------
  var proofCases=chart.map(function(c,i){
    var pt=proof[i];
    return {label:'试验载荷 '+f(pt,2)+'t @ '+c.radius_m+'m',proof_t:pt,radius_m:c.radius_m,
      Fz_kN:(num(p.craneMass)+pt+hook)*9.81,
      overturn_kNm:(pt+hook)*9.81*c.radius_m+num(p.selfMoment)};
  });
  var proofCtrl=proofCases.slice().sort(function(a,b){return b.overturn_kNm-a.overturn_kNm})[0];
  var deckIface=C.deckInterface({
    working:{caseLabel:maxOverturn.swl_t+'t@'+maxOverturn.radius_m+'m',
      Fz_kN:maxOverturn.vertical_kN,overturn_kNm:maxOverturn.overturn_kNm,
      wind_kN:windWorkF,side_kN:maxOverturn.side_kN,
      tiltHeel_kN:maxOverturn.vertical_kN*Math.sin(num(p.heel)*Math.PI/180),
      tiltTrim_kN:maxOverturn.vertical_kN*Math.sin(num(p.trim)*Math.PI/180),
      inertiaTangential_kN:slewF.Minertia_kNm/Math.max(num(p.cgRadius),0.5),
      windHeight_m:num(p.towerL)/1000,Mz_kNm:slewF.Mresist_kNm,
      brakeHold_kNm:slewF.Mwind_kNm+slewF.Mtilt_kNm},
    test:{caseLabel:proofCtrl.label,Fz_kN:proofCtrl.Fz_kN,overturn_kNm:proofCtrl.overturn_kNm,
      tiltHeel_kN:proofCtrl.Fz_kN*Math.sin(num(p.heel)*Math.PI/180),
      tiltTrim_kN:proofCtrl.Fz_kN*Math.sin(num(p.trim)*Math.PI/180)},
    stowed:{Fz_kN:stowF.Q_kN,
      Fx_kN:Math.max(stowF.caseA.Fx_kN,stowF.caseB.Fy_kN),
      Fy_kN:Math.max(stowF.caseA.Fy_kN,stowF.caseB.Fy_kN),
      M_kNm:Math.max(stowF.caseA.M_kNm,stowF.caseB.M_kNm)}
  });
  // Excel 活公式片段（占位符由 xlsx 生成器替换为参数表单元格）
  var XL_PHI='MAX({P:psiD}*{P:psiH},{P:apiCv})';
  var XL_HOOK='({P:hook}+{P:extraWeight})';
  var XL_SMAX=XL_PHI+'*({C:'+maxSwlIdx+':swl}+'+XL_HOOK+')*9.81/{P:falls}/POWER({P:eta},{P:guides})';
  var XL_ALLOW='{P:fy}/({P:allowDiv}*{P:allowFactor})';
  function xlOverturn(i){return XL_PHI+'*({C:'+i+':swl}+'+XL_HOOK+')*9.81*{C:'+i+':radius}+{P:selfMoment}+{P:otherMoment}';}
  function xlVertical(i){return '({P:craneMass}+{C:'+i+':swl}+'+XL_HOOK+')*9.81';}
  // 支承当量载荷活公式（法Ⅰ）：Fr=√(风力²+偏摆侧向力²)，Fa′=(Fa+5.046Fr)fs，M′=M·fs
  function xlFr(i){return 'SQRT(({P:windC}*0.613*{P:windSpeed}^2*{P:windAreaWork}/1000)^2+('+XL_PHI
    +'*({C:'+i+':swl}+'+XL_HOOK+')*9.81*TAN({P:offleadAngle}*PI()/180))^2)';}
  function xlFaPrime(i){return '(('+xlVertical(i)+')+5.046*'+xlFr(i)+')*{P:slewFs}';}
  function xlMPrime(i){return '('+xlOverturn(i)+')*{P:slewFs}';}
  function xlSectionSigma(caseIdx,sec){
    var k=secKeys(sec.index==null?SEC_NAMES.indexOf(sec.name):sec.index);
    var addRate=sec.index===1?0.065:(sec.index===2?0.075:0.07);
    var addF=k.add?'*(1+'+addRate+'*{P:'+k.add+'})':'';
    return '('+XL_PHI+'*({C:'+caseIdx+':swl}+'+XL_HOOK+')*9.81*MAX(0,{C:'+caseIdx+':radius}-{P:'+k.root+'})'
      +'+{P:'+k.self+'}*POWER(MIN({C:'+caseIdx+':radius},{P:rMaxGen})/{P:rMaxGen},1.15))*1000000'
      +'/({P:'+k.ix+'}*1000000000'+addF+'/{P:'+k.z+'})';
  }
  // ---------- 成册行 ----------
  var ch1=[],ch2=[],ch3=[];
  ch1.push(row('动载口径','BV 合成系数 ψd·ψh',f(num(p.psiD),2)+'×'+f(num(p.psiH),2)+'（ψd/ψh 为 CCS 3.2.4/3.2.5 口径；BV 港区 ψ0·αCZ·ΨCZ≈1.185~1.219，见附录C）',f(bvPhi,3),'—','—',null));
  ch1.push(row('动载口径','API 2C 动载系数 Cv','合同补充口径，取大者控制不叠加',f(num(p.apiCv),2),'—','—',null));
  ch1.push(row('动载口径','设计动载系数 φ','max(ψd·ψh, API Cv)，两口径取大不叠加',f(phi,3),'—',phi===num(p.apiCv)?'API 控制':'BV 控制',null,{f:XL_PHI,num:phi,fmt:'n3'}));
  ch1.push(row('总体','控制工况','载荷表逐行校核取利用率最大',ctrl.swl_t+'t @ '+ctrl.radius_m+'m（'+ctrl.ctrlSection+'）','—','—',null));
  ch1.push(row('起升机构','钢丝绳最大张力 Smax','φ(SWL+钩重)g/倍率/η^导向，'+maxSwl.swl_t+'t 工况',f(rope.Smax_kN,0),'kN','—',null,{f:XL_SMAX,num:rope.Smax_kN,fmt:'n0'}));
  ch1.push(row('起升机构','钢丝绳安全系数','破断拉力 '+f(num(p.ropeBreak),0)+'kN / Smax，要求 ≥'+num(p.ropeSfReq),f(rope.safety,2),'—',
    rope.safety>=num(p.ropeSfReq)?'满足（静张力口径约 '+f(rope.safety*phi,2)+'，BV/CCS 要求对静张力）':'不满足',rope.safety>=num(p.ropeSfReq),
    {f:'{P:ropeBreak}/('+XL_SMAX+')',num:rope.safety,vf:'IF({D}>={P:ropeSfReq},"满足","不满足")'}));
  ch1.push(row('起升机构','卷筒扭矩','Smax×节圆半径',f(rope.drumTorque_kNm,1),'kN·m','—',null,{f:'('+XL_SMAX+')*({P:drumDia}+(2*{P:layers}-1)*{P:ropeDia})/2000',num:rope.drumTorque_kNm,fmt:'n1'}));
  ch1.push(row('起升机构','起升减速机选型','扭矩×使用系数 '+f(num(p.gearboxSF),2)+' ≤ 额定 '+f(num(p.gearboxRated),0),
    f(rope.drumTorque_kNm*num(p.gearboxSF),1),'kN·m',
    rope.drumTorque_kNm*num(p.gearboxSF)<=num(p.gearboxRated)?'满足':'不满足',
    rope.drumTorque_kNm*num(p.gearboxSF)<=num(p.gearboxRated),
    {f:'('+XL_SMAX+')*({P:drumDia}+(2*{P:layers}-1)*{P:ropeDia})/2000*{P:gearboxSF}',
     num:rope.drumTorque_kNm*num(p.gearboxSF),fmt:'n1',vf:'IF({D}<={P:gearboxRated},"满足","不满足")'}));
  ch1.push(row('起升机构','卷筒绳槽长度（容绳初筛）','起升高度 '+f(num(p.liftHeight),0)+'m、'+num(p.layers)+' 层',f(rope.grooveLength_mm,0),'mm','对图纸核对',null));
  ch1.push(row('起升机构','卷筒入绳偏角','atan((筒宽/2)/导向距)，要求 ≤2°',f(fleet.angle_deg,2),'°',
    fleet.angle_deg<=2?'满足':'不满足',fleet.angle_deg<=2,
    {f:'ATAN(({P:drumWidth}/2)/{P:fleetDist})*180/PI()',num:fleet.angle_deg,vf:'IF({D}<=2,"满足","不满足")'}));
  ch1.push(row('变幅机构','变幅缸最大推力（仰角扫描）','铰点坐标逐角扫描 '+num(p.alphaMin)+'°~'+num(p.alphaMax)+'°'
    +(num(p.luffManualT)>0?'；已手动覆盖为 '+num(p.luffManualT)+'kN':''),
    f(luffThrust,0),'kN','@'+luffCtrl.alphaAtMax+'°',null,{f:'{P:tmaxGen}',num:luffThrust,fmt:'n0'}));
  ch1.push(row('变幅机构','变幅缸行程','铰点距极差（生成值，改几何回网页重生成）',f(luffCtrl.stroke_m,2),'m','—',null,{f:'{P:strokeGen}',num:luffCtrl.stroke_m}));
  ch1.push(row('变幅机构','变幅工作压力','推力/('+num(p.cylCount)+'×缸面积 Ø'+num(p.bore)+')，≤设计压力',f(cyl.pressure_MPa,1),'MPa',
    cyl.pressure_MPa<=num(p.designPressure)?'满足':'不满足',cyl.pressure_MPa<=num(p.designPressure),
    {f:'{P:tmaxGen}*1000/({P:cylCount}*PI()*{P:bore}^2/4)',num:cyl.pressure_MPa,fmt:'n1',
     vf:'IF({D}<={P:designPressure},"满足","不满足")'}));
  ch1.push(row('变幅机构','活塞杆屈曲安全系数','欧拉临界/推力，杆 Ø'+num(p.rod)+'，要求 ≥3.5',f(cyl.bucklingSF,2),'—',
    cyl.bucklingSF>=3.5?'满足':'不满足',cyl.bucklingSF>=3.5,
    {f:'{P:cylCount}*PI()^2*206000*(PI()*{P:rod}^4/64)/{P:cylLen}^2/1000/{P:tmaxGen}',
     num:cyl.bucklingSF,vf:'IF({D}>=3.5,"满足","不满足")'}));
  if(tele){
    ch1.push(row('伸缩机构','伸缩缸推力估算（单节）','总节数 '+secCount+' 节（含主臂，伸缩 '+(secCount-1)+' 节）；按最重单节：节重(sinα+μcosα)+滑块摩擦',f(tele.thrust_kN,0),'kN','—',null));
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
    f(maxOverturn.overturn_kNm,0),'kN·m','—',null,
    {f:xlOverturn(overturnIdx),num:maxOverturn.overturn_kNm,fmt:'n0'}));
  ch1.push(row('回转机构','垂直载荷 V','(整机+SWL+钩重)g',f(maxOverturn.vertical_kN,0),'kN','—',null,{f:xlVertical(overturnIdx),num:maxOverturn.vertical_kN,fmt:'n0'}));
  var selCand=slewSel.selected, altCand=slewSel.alternative;
  var selName=selB?selB.model:'（无满足型号）';
  ch1.push(row('回转机构','回转支承当量载荷 Fa′/M′',
    '法Ⅰ Fa′=(Fa+5.046Fr)·fs、M′=M·fs，fs='+f(num(p.slewFs),2)+'，控制工况 '
    +maxOverturn.swl_t+'t@'+maxOverturn.radius_m+'m（Fa='+f(maxOverturn.fa_kN,0)
    +'kN，Fr='+f(maxOverturn.fr_kN,1)+'kN，M='+f(maxOverturn.m_kNm,0)+'kN·m）',
    f(seq.FaPrime_kN,0)+' / '+f(seq.MPrime_kNm,0),'kN / kN·m',
    '选型输入（Excel 数值格为 Fa′ 活公式，M′ 见公式列）',null,{f:xlFaPrime(overturnIdx),num:seq.FaPrime_kN,fmt:'n0'}));
  ch1.push(row('回转机构','支承滚道承载校核',
    selB?('所选 '+selName+'（DL'+selB.DL+'，C0a='+selB.C0a+'kN）：Fa′+4M′/DL≤C0a 线性包络近似'
      +'（法Ⅰ/Ⅱ取小，控制法'+(selCand?selCand.check.method:'Ⅰ')+'；非厂家精确曲线）')
      :'样本库无满足型号，需厂家定制/三排滚柱',
    selCand?f(selCand.bearingUtil,3):'—','利用率',
    selCand?(selCand.bearingUtil<=1?'满足（裕量 '+f(selCand.marginBearing,1)+'%）':'不满足'):'不满足',
    !!(selCand&&selCand.bearingUtil<=1),
    {f:'MAX('+chart.map(function(c,ci){
        return 'MIN(('+xlFaPrime(ci)+'+4*'+xlMPrime(ci)+'/{P:bearingDLGen})/{P:bearingC0aGen},'
          +'((1.225*('+xlVertical(ci)+')+2.676*'+xlFr(ci)+')*{P:slewFs}'
          +'+4*1.225*'+xlMPrime(ci)+'/{P:bearingDLGen})/{P:bearingC0aGen})';
      }).join(',')+')',
     num:selCand?selCand.bearingUtil:9.999,fmt:'n3',vf:'IF({D}<=1,"满足","不满足")'}));
  ch1.push(row('回转机构','支承选型满足性',
    slewSel.manualInvalid?'手动指定型号不在样本库，请重选或改自动选型'
      :slewSel.overLimit?'样本库无满足型号，需厂家定制/三排滚柱（不硬选）'
      :((p.slewBearingMode==='manual'?'手动指定 ':'自动选型 ')+selName
        +'：滚道裕量 '+f(selCand.marginBearing,1)+'%、齿轮裕量 '+f(selCand.marginGear,1)+'%'
        +(altCand?'；备选大一号 '+altCand.bearing.model+'（滚道裕量 '+f(altCand.marginBearing,1)
          +'%、齿轮裕量 '+f(altCand.marginGear,1)+'%）':'')),
    selCand?f(Math.min(selCand.marginBearing,selCand.marginGear),1):'—','% 最小裕量',
    selCand&&selCand.pass?'满足':'不满足',!!(selCand&&selCand.pass),
    {f:'{P:bearingMarginGen}',num:selCand?Math.min(selCand.marginBearing,selCand.marginGear):-999,
     fmt:'n1',vf:'IF({D}>=0,"满足","不满足")'}));
  ch1.push(row('回转机构','单栓最大载荷','4M/(n·D)−V/n，'+eff.boltN+'×M'+eff.boltD
    +(syncOn?'（所选支承内圈节圆 D2='+selB.D2+'mm）':'（填入参数）'),f(maxOverturn.boltLoad_kN,0),'kN',
    '预紧力矩干/油 '+tq[0]+'/'+tq[1]+' N·m',null,
    {f:'4*('+xlOverturn(overturnIdx)+')/({P:boltN}*{P:boltCircle})-('+xlVertical(overturnIdx)+')/{P:boltN}',
     num:maxOverturn.boltLoad_kN,fmt:'n0'}));
  ch1.push(row('回转机构','螺栓拉应力','单栓载荷/应力截面',f(boltSigma,0),'MPa',
    boltSigma<=num(p.boltAllow)?'满足':'不满足',boltSigma<=num(p.boltAllow),
    {f:'(4*('+xlOverturn(overturnIdx)+')/({P:boltN}*{P:boltCircle})-('+xlVertical(overturnIdx)+')/{P:boltN})*1000/(PI()*({P:boltD}*0.85)^2/4)',
     num:boltSigma,fmt:'n0',vf:'IF({D}<={P:boltAllow},"满足","不满足")'}));
  ch1.push(row('电机泵站','起升功率初筛','(SWL+钩重)g·v/η，'+maxSwl.swl_t+'t@'+num(p.hoistSpeed)+'m/min',f(hoistKw,1),'kW',
    hoistKw<=motorTotal?'满足':'不满足',hoistKw<=motorTotal,
    {f:'({C:'+maxSwlIdx+':swl}+'+XL_HOOK+')*9.81*{P:hoistSpeed}/60/{P:hoistEta}',num:hoistKw,fmt:'n1',
     vf:'IF({D}<={P:motorCount}*{P:motorEach},"满足","不满足")'}));
  ch1.push(row('电机泵站','泵/溢流压力等级','设计压力 ≤ 额定',f(num(p.designPressure),0),'MPa',
    num(p.designPressure)<=num(p.pumpRated)?'满足（额定 '+num(p.pumpRated)+'MPa）':'不满足',
    num(p.designPressure)<=num(p.pumpRated)));
  ch1.push(row('试验与限制','负荷试验载荷','分档口径：SWL≤20t 取 1.25SWL，20~50t 取 SWL+5t，>50t 取 1.1SWL',proof.map(function(v){return f(v,2)}).join(' / '),'t','试验大纲定版',null));
  ch1.push(row('试验与限制','力矩限制器定值','与载荷表联动','90% 报警 / 105% 切断','—','—',null));

  ch2.push(row('材料','许用应力 [σ]','[σ]=σs/(β·n) = '+num(p.fy)+'/('+num(p.allowFactor)+'×'+num(p.allowDiv)+')',f(allow,1),'MPa',p.material,null,
    {f:XL_ALLOW,num:allow,fmt:'n1'}));
  caseResults.forEach(function(c,ci){
    c.sections.forEach(function(r){
      ch2.push(row('臂架强度',c.swl_t+'t@'+c.radius_m+'m '+r.name,
        'M='+f(r.M_kNm,0)+'kN·m，σ=M/W，W='+f(r.W_mm3/1e6,2)+'×10⁶mm³，利用率 '+f(r.util,2),
        f(r.sigma_MPa,0),'MPa',r.pass?'满足':'不满足',r.pass,
        {f:xlSectionSigma(ci,r),num:r.sigma_MPa,fmt:'n0',
         vf:'IF({D}<='+XL_ALLOW+',"满足","不满足")'}));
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
  ch2.push(row('基柱','基柱筒体组合应力','M/W+V/A，Ø'+num(p.pedestalDia)+'×'+num(p.pedestalWall)+'，利用率 '+f(pedSigma/allow,2),f(pedSigma,0),'MPa',
    pedSigma<=allow?'满足':'不满足',pedSigma<=allow,
    {f:'('+xlOverturn(overturnIdx)+')*1000000/(PI()*({P:pedestalDia}^4-({P:pedestalDia}-2*{P:pedestalWall})^4)/(32*{P:pedestalDia}))'
      +'+('+xlVertical(overturnIdx)+')*1000/(PI()*({P:pedestalDia}^2-({P:pedestalDia}-2*{P:pedestalWall})^2)/4)',
     num:pedSigma,fmt:'n0',vf:'IF({D}<='+XL_ALLOW+',"满足","不满足")'}));

  ch3.push(row('搁置风载','风压 q','0.613v²，v='+num(p.stowWind)+'m/s',f(st.q_Pa,0),'Pa','—',null,{f:'0.613*{P:stowWind}^2',num:st.q_Pa,fmt:'n0'}));
  ch3.push(row('搁置风载','风力 F','C·q·A，C='+num(p.stowC)+' A='+num(p.stowArea)+'m²',f(st.windForce_kN,0),'kN','—',null,{f:'{P:stowC}*0.613*{P:stowWind}^2*{P:stowArea}/1000',num:st.windForce_kN,fmt:'n0'}));
  ch3.push(row('搁置风载','搁置倾覆力矩','F×合力高 '+num(p.stowCg)+'m，≤作业倾覆力矩',f(st.moment_kNm,0),'kN·m',
    st.moment_kNm<=maxOverturn.overturn_kNm?'满足':'不满足',st.moment_kNm<=maxOverturn.overturn_kNm,
    {f:'{P:stowC}*0.613*{P:stowWind}^2*{P:stowArea}/1000*{P:stowCg}',num:st.moment_kNm,fmt:'n0',
     vf:'IF({D}<='+xlOverturn(overturnIdx)+',"满足","不满足")'}));


  // ---------- 新增校核行 ----------
  ch1.push(row('动载口径','BV 折减系数 K','K=α上/α下 = '+num(p.alphaUp)+'/'+num(p.alphaDown),f(dafR.K,3),'—','水下/载人折减用',null,
    {f:'{P:alphaUp}/{P:alphaDown}',num:dafR.K,fmt:'n3'}));
  ch1.push(row('动载口径','BV 总倍数 α上·ΨCZ','与 API Cv 并行比较不叠加（主 φ 取 ψd·ψh 与 Cv 大者）',f(dafR.bvTotal,3),'—','—',null,
    {f:'{P:alphaUp}*{P:psiCZ}',num:dafR.bvTotal,fmt:'n3'}));
  if(p.chkSubsea){
    ch1.push(row('专项判定','水下 SWL 上限（额定半径）','K(SWL+q上)−q下，q 含钩具+绳重放绳修正',
      f(dafR.subseaLimit_t,2),'t',dafR.subseaLimit_t>0?'满足':'不满足',dafR.subseaLimit_t>0,
      {f:'{P:alphaUp}/{P:alphaDown}*({P:swl}+{P:hook}+{P:extraWeight}+{P:ropeKgM}*{P:payoutUp}/1000)'
        +'-({P:hook}+{P:extraWeight}+{P:ropeKgM}*{P:payoutDown}/1000)',
       num:dafR.subseaLimit_t,vf:'IF({D}>0,"满足","不满足")'}));
  }
  if(p.chkPersonnel){
    ch1.push(row('专项判定','载人总重上限','50%×SWL，实际总重 '+num(p.personnelTotal)+'t',
      f(pers.limit_t,2),'t',pers.passLoad?'满足':'不满足',pers.passLoad,
      {f:'0.5*{P:swl}',num:pers.limit_t,vf:'IF({P:personnelTotal}<={D},"满足","不满足")'}));
    ch1.push(row('专项判定','载人绳安全系数','要求 ≥MAX(2×'+num(p.ropeSfReq)+',8)='+pers.ropeSfReq,
      f(pers.ropeSF,1),'—',pers.passRope?'满足':'不满足',pers.passRope));
  }
  if(p.chkAHC){
    ch1.push(row('专项判定','恒张力功率初筛','P=T·v/η = '+num(p.ctLoad)+'t×'+num(p.ctSpeed)+'m/s/'+num(p.ctEta),
      f(ct.power_kW,1),'kW',ct.power_kW<=motorTotal?'满足':'不满足',ct.power_kW<=motorTotal,
      {f:'{P:ctLoad}*9.81*{P:ctSpeed}/{P:ctEta}',num:ct.power_kW,fmt:'n1',
       vf:'IF({D}<={P:motorCount}*{P:motorEach},"满足","不满足")'}));
  }
  ch1.push(row('起升机构','静载荷 Q0','(SWL+钩重)g，'+maxSwl.swl_t+'t 工况',f(hoistR.Q0_kN,0),'kN','—',null));
  ch1.push(row('起升机构','钢丝绳破断需求','安全系数要求 '+num(p.ropeSfReq)+'×Smax ≤ 破断 '+num(p.ropeBreak)+'kN',
    f(hoistR.breakDemand_kN,0),'kN',hoistR.breakDemand_kN<=num(p.ropeBreak)?'满足':'不满足',
    hoistR.breakDemand_kN<=num(p.ropeBreak),
    {f:'{P:ropeSfReq}*('+XL_SMAX+')',num:hoistR.breakDemand_kN,fmt:'n0',
     vf:'IF({D}<={P:ropeBreak},"满足","不满足")'}));
  ch1.push(row('起升机构','滑轮最小直径','直径比 e='+num(p.diameterRatio)+'×绳径，实际 Ø'+num(p.sheaveDia),
    f(hoistR.minSheaveDia_mm,0),'mm',num(p.sheaveDia)>=hoistR.minSheaveDia_mm?'满足':'不满足',
    num(p.sheaveDia)>=hoistR.minSheaveDia_mm,
    {f:'{P:diameterRatio}*{P:ropeDia}',num:hoistR.minSheaveDia_mm,fmt:'n0',
     vf:'IF({P:sheaveDia}>={D},"满足","不满足")'}));
  ch1.push(row('起升机构','卷筒最小直径','e×绳径，实际底径 Ø'+num(p.drumDia),
    f(hoistR.minDrumDia_mm,0),'mm',num(p.drumDia)>=hoistR.minDrumDia_mm?'满足':'不满足',
    num(p.drumDia)>=hoistR.minDrumDia_mm,
    {f:'{P:diameterRatio}*{P:ropeDia}',num:hoistR.minDrumDia_mm,fmt:'n0',
     vf:'IF({P:drumDia}>={D},"满足","不满足")'}));
  ch1.push(row('起升机构','卷筒转速','v·倍率/(π·节圆直径)',f(hoistR.drumRpm,2),'r/min','—',null));
  ch1.push(row('起升机构','起升马达扭矩/转速','卷筒扭矩/(速比×效率)；转速=卷筒转速×速比',
    f(hoistR.motorTorque_Nm,0)+' / '+f(hoistR.motorRpm,0),'N·m / r/min','—',null));
  ch1.push(row('起升机构','起升马达排量/流量','V=2πT/(Δp·ηm)，Δp='+num(p.motorDp)+'MPa',
    f(hoistR.motorDisp_cm3,0)+' / '+f(hoistR.flow_Lmin,0),'cm³/rev / L/min','选型需求',null));
  ch1.push(row('变幅机构','变幅缸需求缸径','√(4T/(n·π·p设计))，实际 Ø'+num(p.bore),
    f(cylF.reqBore_mm,0),'mm',num(p.bore)>=cylF.reqBore_mm?'满足':'不满足',
    num(p.bore)>=cylF.reqBore_mm,
    {f:'SQRT(4*{P:tmaxGen}*1000/({P:cylCount}*PI()*{P:designPressure}))',num:cylF.reqBore_mm,fmt:'n0',
     vf:'IF({P:bore}>={D},"满足","不满足")'}));
  ch1.push(row('变幅机构','变幅伸/缩流量','缸面积×行程/时间（'+num(p.extendTime)+'s/'+num(p.retractTime)+'s）',
    f(cylF.flowExtend_Lmin,0)+' / '+f(cylF.flowRetract_Lmin,0),'L/min','泵流量输入',null));
  // 控制仰角 T(α) 活公式复算（Excel 内独立复算几何推力）
  var aGen=luffCtrl.alphaAtMax;
  var xlAx='({P:rodAlong}*COS({P:alphaGen}*PI()/180)-{P:rodPerp}*SIN({P:alphaGen}*PI()/180))';
  var xlAy='({P:rodAlong}*SIN({P:alphaGen}*PI()/180)+{P:rodPerp}*COS({P:alphaGen}*PI()/180))';
  var xlDx='({P:baseX}-'+xlAx+')', xlDy='({P:baseY}-'+xlAy+')';
  var xlArm='ABS('+xlAx+'*'+xlDy+'/SQRT('+xlDx+'^2+'+xlDy+'^2)-'+xlAy+'*'+xlDx+'/SQRT('+xlDx+'^2+'+xlDy+'^2))';
  var xlTalpha='('+XL_PHI+'*({P:ctrlSwlGen}+'+XL_HOOK+')*9.81*{P:boomLenGen}*COS({P:alphaGen}*PI()/180)'
    +'+{P:boomWeight}*{P:boomLenGen}*0.42*COS({P:alphaGen}*PI()/180))/'+xlArm;
  ch1.push(row('变幅机构','T(α) 控制仰角复算','力矩平衡 T=ΣM/h(α)，α='+aGen+'°（Excel 活公式独立复算，改几何回网页重生成）',
    f(luffCtrl.Tmax_kN,0),'kN','与扫描 Tmax 对照',null,{f:xlTalpha,num:luffCtrl.Tmax_kN,fmt:'n0'}));
  ch1.push(row('回转机构','回转摩擦阻力矩',slewF.fricNote,f(slewF.Mfric_kNm,1),'kN·m','—',null));
  ch1.push(row('回转机构','风/倾斜/惯性阻力矩','风 '+f(slewF.Mwind_kNm,0)+' + 倾斜 '+f(slewF.Mtilt_kNm,0)+' + 惯性 '+f(slewF.Minertia_kNm,0),
    f(slewF.Mwind_kNm+slewF.Mtilt_kNm+slewF.Minertia_kNm,0),'kN·m','—',null));
  ch1.push(row('回转机构','回转总阻力矩','摩擦+风+倾斜+惯性',f(slewF.Mresist_kNm,0),'kN·m','—',null));
  ch1.push(row('回转机构','回转减速机扭矩','总阻力矩/'+num(p.driveCount)+' 台 ≤ 额定 '+num(p.reducerRated)+'kN·m',
    f(slewF.reducerTorque_kNm,0),'kN·m',slewF.reducerTorque_kNm<=num(p.reducerRated)?'满足':'不满足',
    slewF.reducerTorque_kNm<=num(p.reducerRated)));
  ch1.push(row('回转机构','齿轮圆周力',
    (syncOn?('所选 '+selName+' 齿轮 m'+selB.m+'×Z'+selB.z+'，节圆 Ø'+eff.gearPitchDia
      +'：总阻力矩/节圆半径 ≤ 调质最大圆周力 '+eff.gearForceAllow+'kN（正火 '+selB.gearZ
      +'kN，额定圆周力为最大之半 '+(eff.gearForceAllow/2)+'kN）')
      :'总阻力矩/滚道半径 ≤ 许用 '+eff.gearForceAllow+'kN'),
    f(slewF.gearForce_kN,0),'kN',slewF.gearForce_kN<=eff.gearForceAllow?'满足':'不满足',
    slewF.gearForce_kN<=eff.gearForceAllow));
  ch1.push(row('回转机构','制动器安全系数','额定 '+num(p.brakeRated)+'N·m / 保持扭矩 '+f(slewF.brakeReq_Nm,0)+'N·m，要求 ≥1.5',
    f(slewF.brakeSF,2),'—',slewF.brakeSF>=1.5?'满足':'不满足',slewF.brakeSF>=1.5));
  ch1.push(row('回转机构','回转马达扭矩/转速/排量/流量','总速比 '+f(slewF.totalRatio,0)+'（减速机×齿圈 Z'+eff.ringTeeth+'/小齿轮 Z'+num(p.pinionTeeth)+'）',
    f(slewF.motorTorque_Nm,0)+' / '+f(slewF.motorRpm,0)+' / '+f(slewF.motorDisp_cm3,0)+' / '+f(slewF.flow_Lmin,0),
    'N·m/r/min/cm³/rev/L/min','选型需求',null));
  ch1.push(row('回转机构','螺栓预紧力','F=T/(K·d)，干扭矩 '+tq[0]+'N·m',f(preload.preload_kN,0),'kN',
    '预紧/屈服载荷 '+f(preload.preloadRatio,2),null));
  ch1.push(row('回转机构','预紧比校核','预紧力/屈服载荷 ≤0.7',f(preload.preloadRatio,2),'—',
    preload.preloadRatio<=0.7?'满足上限（低于 BV 70% 下限，见待确认）':'不满足',preload.preloadRatio<=0.7));
  ch1.push(row('回转机构','接合面分离安全系数','预紧力/单栓最大载荷，要求 ≥1.2',f(preload.separationSF,2),'—',
    preload.separationSF>=1.2?'满足':'不满足',preload.separationSF>=1.2));
  ch1.push(row('电机泵站','各机构功率汇总','起升 '+f(hoistR.power_kW,1)+' + 变幅 '+f(cylF.power_kW,1)+' + 回转 '+f(slewF.power_kW,1),
    f(pp.shaftSum_kW,1),'kW','—',null));
  ch1.push(row('电机泵站','同时工作功率校核','汇总×同时系数 '+num(p.kSimulPower)+' ≤ 电机总功率 '+motorTotal+'kW',
    f(pp.demandPower_kW,1),'kW',pp.demandPower_kW<=motorTotal?'满足':'不满足',
    pp.demandPower_kW<=motorTotal));
  ch1.push(row('电机泵站','泵流量校核','需求（同时系数 '+num(p.kSimulFlow)+'）'+f(pp.demandFlow_Lmin,0)
    +' ≤ 泵供 '+f(pp.pumpFlow_Lmin,0)+' L/min',f(pp.demandFlow_Lmin,0),'L/min',
    pp.demandFlow_Lmin<=pp.pumpFlow_Lmin?'满足':'不满足',pp.demandFlow_Lmin<=pp.pumpFlow_Lmin));
  ch1.push(row('电机泵站','泵需求排量','需求流量/(泵数×转速×容积效率) ≤ 单泵 '+num(p.pumpDisp)+'cm³/r',
    f(pp.reqPumpDisp_cm3,0),'cm³/r',pp.reqPumpDisp_cm3<=num(p.pumpDisp)?'满足':'不满足',
    pp.reqPumpDisp_cm3<=num(p.pumpDisp)));
  ch1.push(row('电机泵站','系统压力校核','各机构最高工作压力 ≤ 泵额定 '+num(p.pumpRated)+'MPa',
    f(pp.systemPressure_MPa,1),'MPa',pp.systemPressure_MPa<=num(p.pumpRated)?'满足':'不满足',
    pp.systemPressure_MPa<=num(p.pumpRated)));

  ch2.push(row('材料','牌号与屈服强度对照',p.material+' 名义 σs='+(GRADE_FY[p.material]||'—')+'MPa，填入 fy='+num(p.fy),
    f(num(p.fy),0),'MPa',GRADE_FY[p.material]===num(p.fy)?'满足':'不满足',
    GRADE_FY[p.material]===num(p.fy)));
  ch2.push(row('载荷组合','工况Ⅰ 正常作业（控制截面）','LC1 工作无风（BV Ia/Ib、CCS 工况1），动载 φ 口径，利用率 '+f(ctrl.maxUtil,2)
    +'，许用 '+f(allowByLc.LC1,1)+'MPa（CCS n=1.5 与 BV η=0.67 取严）',
    f(ctrl.maxUtil*allow,0),'MPa',ctrl.maxUtil<=1?'满足':'不满足',ctrl.maxUtil<=1));
  ch2.push(row('载荷组合','工况Ⅱ 动载+风载（控制截面）','LC2 工作有风（BV II+风、CCS 工况2）：σ=(M+风弯矩 '+f(windBoomM,0)
    +'kN·m)/W，许用 '+f(allowByLc.LC2,1)+'MPa（CCS n=1.33 与 BV η=0.75 取严）',
    f(sigmaCaseII,0),'MPa',sigmaCaseII<=allowByLc.LC2?'满足':'不满足',sigmaCaseII<=allowByLc.LC2));
  ch2.push(row('载荷组合','工况Ⅳ 静载试验（控制工况）','LC4 试验/特殊（CCS 工况4、BV 异常载荷）：试验载荷（分档）静载逐截面取最大 σ，许用 '
    +f(allowByLc.LC4,1)+'MPa（CCS n=1.15 与 BV η=0.90 取严）',
    f(sigmaCaseIV,0),'MPa',sigmaCaseIV<=allowByLc.LC4?'满足':'不满足',sigmaCaseIV<=allowByLc.LC4));
  ch2.push(row('塔身','塔身截面几何','箱 '+num(p.towerB)+'×'+num(p.towerH)+'，A='+f(towerSec.A_mm2/100,0)+'cm²，W='
    +f(towerSec.Wmin_mm3/1e6,2)+'×10⁶mm³，r='+f(towerSec.r_mm,0)+'mm',
    f(towerSec.I_mm4/1e9,2),'1e9 mm⁴','模板截面',null));
  ch2.push(row('塔身','塔身组合应力 σcp','√(σ²+3τ²)，N/M 取倾覆最大工况，利用率 '+f(towerComb.util,2),
    f(towerComb.sigmaCp_MPa,0),'MPa',towerComb.pass?'满足':'不满足',towerComb.pass));
  ch2.push(row('塔身','塔身整体屈曲','λ=μL/r='+f(towerBuck.lambda,1)+'，折减后许用 '+f(towerBuck.allowBuckling_MPa,0)+'MPa',
    f(towerComb.sigma_MPa,0),'MPa',towerComb.sigma_MPa<=towerBuck.allowBuckling_MPa?'满足':'不满足',
    towerComb.sigma_MPa<=towerBuck.allowBuckling_MPa));
  ch2.push(row('主臂截面','主臂箱型截面几何','箱 '+effBoom.b+'×'+effBoom.h+' 翼缘 '+effBoom.tfTop+'/'+effBoom.tfBot
    +' 腹板 '+effBoom.tw+'（'+effBoom.source+'），形心偏移 yc='+f(boomSec.yc_mm,0)+'mm，Wmin='+f(boomSec.Wmin_mm3/1e6,2)+'×10⁶mm³',
    f(boomSec.I_mm4/1e9,2),'1e9 mm⁴',effBoom.source,null));
  ch2.push(row('主臂截面','主臂组合应力 σcp','轴力 '+f(boomAxial,0)+'kN+弯矩+剪力，利用率 '+f(boomComb.util,2),
    f(boomComb.sigmaCp_MPa,0),'MPa',boomComb.pass?'满足':'不满足',boomComb.pass));
  ch2.push(row('主臂截面','主臂整体屈曲','λ=μL/r='+f(boomBuck.lambda,1)+'，折减后许用 '+f(boomBuck.allowBuckling_MPa,0)+'MPa',
    f(boomComb.sigma_MPa,0),'MPa',boomComb.sigma_MPa<=boomBuck.allowBuckling_MPa?'满足':'不满足',
    boomComb.sigma_MPa<=boomBuck.allowBuckling_MPa));
  ch2.push(row('基柱','圆筒壳屈曲临界应力','0.605E·t/R×折减 '+num(p.shellKnockdown)+'，R/t='+f(shell.Rt,0),
    f(shell.sigmaCr_MPa,0),'MPa',pedSigma<=shell.sigmaCr_MPa?'满足':'不满足',
    pedSigma<=shell.sigmaCr_MPa));
  ch2.push(row('零件','臂架支撑轴弯曲应力','简支 M=F·L/4，Ø'+num(p.boomPinD)+' 跨距 '+num(p.boomPinSpan),
    f(boomPin.sigma_MPa,0),'MPa',boomPin.sigma_MPa<=shaftAllow?'满足':'不满足',
    boomPin.sigma_MPa<=shaftAllow));
  ch2.push(row('零件','臂架支撑轴剪/挤压','τ='+f(boomPin.tau_MPa,0)+'MPa，挤压许用 '+num(p.pinBearingAllow)+'MPa',
    f(boomPin.bearing_MPa,0),'MPa',boomPin.bearing_MPa<=num(p.pinBearingAllow)?'满足':'不满足',
    boomPin.bearing_MPa<=num(p.pinBearingAllow)));
  ch2.push(row('零件','滑轮轴弯曲应力','载荷 2Smax，Ø'+num(p.sheavePinD)+' 跨距 '+num(p.sheavePinSpan),
    f(sheavePin.sigma_MPa,0),'MPa',sheavePin.sigma_MPa<=shaftAllow?'满足':'不满足',
    sheavePin.sigma_MPa<=shaftAllow));
  ch2.push(row('零件','滑轮轴挤压','挤压许用 '+num(p.pinBearingAllow)+'MPa',
    f(sheavePin.bearing_MPa,0),'MPa',sheavePin.bearing_MPa<=num(p.pinBearingAllow)?'满足':'不满足',
    sheavePin.bearing_MPa<=num(p.pinBearingAllow)));
  ch2.push(row('零件','变幅油缸轴弯曲应力','单缸推力，Ø'+num(p.cylPinD)+' 跨距 '+num(p.cylPinSpan),
    f(cylPin.sigma_MPa,0),'MPa',cylPin.sigma_MPa<=shaftAllow?'满足':'不满足',
    cylPin.sigma_MPa<=shaftAllow));
  ch2.push(row('零件','臂架轴承静载安全系数','C0='+num(p.bearingC0)+'kN / 载荷，要求 ≥'+num(p.bearingSfReq),
    f(bearing.SF,2),'—',bearing.SF>=num(p.bearingSfReq)?'满足':'不满足',
    bearing.SF>=num(p.bearingSfReq)));

  ch3.push(row('搁置工况Ⅲ','垂向合力 Q','(cosθ+a垂)·mg，θ='+num(p.stowTilt)+'° a垂='+num(p.stowAVert)+'g',
    f(stowF.Q_kN,0),'kN','—',null));
  ch3.push(row('搁置工况Ⅲ','工况A 横向剪力/弯矩','Fx=a水·mg+风力，M=风+水平惯性',
    f(stowF.caseA.Fx_kN,0)+' / '+f(stowF.caseA.M_kNm,0),'kN / kN·m','—',null));
  ch3.push(row('搁置工况Ⅲ','工况A 截面 σcp','基柱截面 √(σ²+3τ²)',
    f(stowF.caseA.sec.sigmaCp_MPa,1),'MPa',stowF.caseA.sec.sigmaCp_MPa<=allow?'满足':'不满足',
    stowF.caseA.sec.sigmaCp_MPa<=allow));
  ch3.push(row('搁置工况Ⅲ','工况B 纵向剪力/弯矩','Fy=(sinθ+a水)·mg+风力',
    f(stowF.caseB.Fy_kN,0)+' / '+f(stowF.caseB.M_kNm,0),'kN / kN·m','—',null));
  ch3.push(row('搁置工况Ⅲ','工况B 截面 σcp','基柱截面 √(σ²+3τ²)',
    f(stowF.caseB.sec.sigmaCp_MPa,1),'MPa',stowF.caseB.sec.sigmaCp_MPa<=allow?'满足':'不满足',
    stowF.caseB.sec.sigmaCp_MPa<=allow));
  ch3.push(row('搁置工况Ⅲ','搁置支座反力','臂架重×重心距/支座距+风弯矩/支座距',
    f(stowSup.reaction_kN,0),'kN','—',null));
  ch3.push(row('搁置工况Ⅲ','搁置销弯曲应力','简支 M=R·L/4，Ø'+num(p.stowPinD),
    f(stowSup.pinSigma_MPa,0),'MPa',stowSup.pinSigma_MPa<=shaftAllow?'满足':'不满足',
    stowSup.pinSigma_MPa<=shaftAllow));
  ch3.push(row('搁置工况Ⅲ','搁置支座侧板挤压','挤压许用 '+num(p.pinBearingAllow)+'MPa',
    f(stowSup.bearing_MPa,0),'MPa',stowSup.bearing_MPa<=num(p.pinBearingAllow)?'满足':'不满足',
    stowSup.bearing_MPa<=num(p.pinBearingAllow)));

  var chapters=[
    {title:'1 总体与机构', rows:ch1},
    {title:'2 结构与零件', rows:ch2},
    {title:'3 搁置状态', rows:ch3}
  ];
  var allRows=ch1.concat(ch2).concat(ch3);
  // 逐项标注所属载荷组合工况（LC1 工作无风/LC2 工作有风/LC3 搁置/LC4 试验特殊/LC5 专项）
  allRows.forEach(function(r){
    if(r.cat==='专项判定')r.lc='LC5';
    else if(r.cat.indexOf('搁置')>=0)r.lc='LC3';
    else if(r.item.indexOf('工况Ⅱ')>=0||r.item.indexOf('齿轮圆周力')>=0
      ||r.item.indexOf('制动器')>=0)r.lc='LC2';
    else if(r.item.indexOf('工况Ⅳ')>=0||r.item.indexOf('负荷试验')>=0)r.lc='LC4';
    else r.lc='LC1';
  });
  var passN=allRows.filter(function(r){return r.pass===true}).length;
  var failN=allRows.filter(function(r){return r.pass===false}).length;
  var verdictByLc=loadCaseList.map(function(x){
    var rows=allRows.filter(function(r){return r.lc===x.id&&r.pass!=null;});
    return {id:x.id,name:x.name,pass:rows.filter(function(r){return r.pass===true}).length,
      fail:rows.filter(function(r){return r.pass===false}).length};
  });

  var appendix={
    loadCases:loadCaseList,deckInterface:deckIface,verdictByLc:verdictByLc,
    loadRows:caseResults.map(function(c,ci){
      var cs=c.sections.filter(function(r){return r.name===c.ctrlSection})[0];
      var det=chartDetail[ci]||{};
      return {case:c.swl_t+'t @ '+c.radius_m+'m', ctrlSection:c.ctrlSection, util:c.maxUtil,
        overturn:c.overturn_kNm, bolt:c.boltLoad_kN, pass:c.maxUtil<=1,
        qUp_t:det.qUp_t,qDown_t:det.qDown_t,subseaLimit_t:det.subseaLimit_t,
        effectiveK:det.effectiveK,personnelLimit_t:det.personnelLimit_t,
        xlUtilF:'('+xlSectionSigma(ci,cs)+')/('+XL_ALLOW+')',
        xlOverturnF:xlOverturn(ci),
        xlBoltF:'4*('+xlOverturn(ci)+')/({P:boltN}*{P:boltCircle})-('+xlVertical(ci)+')/{P:boltN}'};
    }),
    norms:[
      ['BV NR526 R05（2026-01）','Lifting Appliances onboard Ships and Offshore Units','主认证路线：Ch.2 设计载荷/结构/绳索/绞车/液压，Ch.3 近海/水下/载人，Ch.5 试验'],
      ['CCS《船舶与海上设施起重设备规范》2007','2008-04-01 生效；2016 年第 1 次变更通告（新增 3.11 自卸设备）','国内送审口径：3.2 普通起重机系数/许用应力/绳索/试验第 7 章'],
      ['CCS《材料与焊接规范》2025','R002-2025，2025-07-01 生效','材料牌号（第1篇第3章）、钢丝绳（第1篇第10章第4节）、焊接（第3篇）'],
      ['API Spec 2C','动载系数 Cv（无原文，只引条款号）','合同补充口径，与 BV/CCS 取包络不叠加；Cv 版本与取值须持证版确认'],
      ['SOLAS II-1/3-13、MSC.1/Circ.1663','起重设备试验与检验','负荷试验与检验簿口径']
    ],
    // 逐章规范对应：[章/校核项, BV NR526, CCS 起重设备2007(+2016), CCS 材料与焊接2025, 采用值, 一致性]
    normMap:[
      ['1 概述/送审资料','Ch.1 Sec.1[1]-[3]、Sec.2[3]','1.1/1.3.3/1.4（2016 改 1.3.6）','第1篇第1章通则','BV 主 + CCS 对照','一致'],
      ['1 作业系数','Ch.2 Sec.2[1.2] ψ0 港区 I1.00/II1.03/III1.06/IV1.20','3.2.4.1 表 φd 物料1.0/甲板1.05/抓斗1.20','—','ψd=1.05（CCS 甲板口径）','BV II 类 1.03/III 类 1.06，1.05 居中'],
      ['1 起升系数','Ch.2 Sec.2[2.1.3] ΨCZ=1+0.3aV，a=1，V 下限 0.5（SWL≤50t）→≥1.15','3.2.5.1 φh=1+0.3V，臂架式下限 1.10','—','ψh=1.10，合成 1.155','BV 港区合成 ψ0·αCZ·ΨCZ≈1.185~1.219 更严；API Cv=1.33 控制，判定不变'],
      ['1 环境 DAF αCZ','港区 Ch.2 Sec.2[3.3.1] αCZ=1；近海 Ch.3 Sec.1[2.3] 公式/[2.3.2] 图','3.3.3 近海 φh 公式','—','α上1.30/α下2.00/ΨCZ1.15（专项折减）','近海指导量级；α下2.00 为模板值，BV Ch.3 Sec.2[2.2] 要求按海况分析定'],
      ['1 倾斜/风速','Ch.2 Sec.2[3.2.1] 横倾5°纵倾2°；近海风 Ch.3 Sec.1[2.6.1] 作业25/搁置63 m/s','1.2.1(8) 横倾5°纵倾2°风速≤20m/s；3.2.12.1 q=0.613V² 作业20/放置55','—','横倾5/纵倾2，作业风20，搁置风55','倾斜一致；风速 =CCS，BV 近海更严（港区不适用）'],
      ['1/2 材料 AH36','Ch.2 Sec.1[2.2.1] AH36 fy355，[2.2.2] 板厚选级','3.2.24/6.2 轧制钢','第1篇第3章第3节 AH36 fy355 Rm490~630','AH36 fy355','一致；板厚>25 BV 选 DH、>40 EH，待按厚确认'],
      ['1 许用应力','Ch.2 Sec.3[2.3.2] η0.67/0.75/0.90，基柱0.63；[2.3.3] Re=min(ReH,Rm/1.2)','3.2.16.1 [σ]=σs/(βn)，β表2.3.5，n=1.5/1.33/1.15/1.15；基座3.6.2.1 n=2.0/1.75/1.6','第1篇第3章第3节 fy/Rm','分工况取严：LC1 231.6/LC2 261.2/LC4 302.1（AH36 默认）','LC1=CCS 工况1 严于 BV(237.9)；基柱专用许用更严(CCS173.7/BV223.7)，基柱σ低判定不变'],
      ['1.6 载荷组合工况','Ch.2 Sec.2[4.2] 工况Ia/Ib/II，[4.2.3] II+作业风；Sec.3[2.3.2] η 分组合','3.2.14 工况1无风/2有风/3放置/4特殊（含试验），3.2.16.1 表 n 分工况','—','LC1工作无风/LC2工作有风/LC3搁置/LC4试验特殊/LC5专项，逐项标注+附录分组','对应关系一致；LC3 判定保留 LC1 许用不放宽（口径不改），LC2/LC4 按本工况许用'],
      ['2 主要技术参数','Ch.2 Sec.2[1.1.3] 须明示 SWL/半径/倾斜/自重/速度/风速/DAF','3.2.1.2 性能明示','—','载荷表/速度/电制待确认','一致'],
      ['3 变幅力/臂架强度','Ch.2 Sec.2[4] 工况Ia/Ib/II；Sec.3[2.3.4/2.3.5] 衡准、[2.4] ω、[3.6] 臂架、[2.2.3] 防跳臂','3.2.14 工况1~4、3.2.16~3.2.21、附录1','第3篇第5/6章结构焊接','φ=1.33 包络，控制利用率见摘要','偏严于两规范港区值；BV ω 逐节放大未计入，送审对齐'],
      ['3 截面自动选型','Ch.2 Sec.3[3.6] 臂架、[2.5]+App.4 板屈曲','3.2.16 许用应力、3.2.20/3.2.21 局部稳定','第1篇第3章钢板','目标利用率≤'+num(p.secTargetUtil,0.85)+'，八边形箱形逐节搜索 b/h/tf/tw，屈曲临界≥fy，套叠留间隙','初步选型口径；侧向稳定/扭转/焊缝/疲劳未含，定版按图纸+FEA'],
      ['3 板局部屈曲','Ch.2 Sec.1[3.5]、Sec.3[2.5]+App.4','3.2.20/3.2.21','—','kc 公式临界应力','方法对照，送审按 App.4/CCS 复核'],
      ['4 回转支承/倾覆','Ch.2 Sec.3[3.2] 支承选型+厂家证明、[3.1] 基柱','3.6 基座、3.10 支撑结构','—','Fa′/M′ fs 放大后按样本库选型','fs 为厂家口径非规范值，须厂家曲线确认'],
      ['4 支承自动选型','Ch.2 Sec.3[3.2] 选型须厂家证明','3.6 基座（支承/螺栓）','—','01系列样本库013内齿（默认）/011外齿，当量法Ⅰ/Ⅱ+线性包络近似，齿轮力对调质最大圆周力','样本为公开标准尺寸，订货以厂家样本/承载曲线确认为准；CB/T 3669 当量口径'],
      ['5 起升/钢丝绳','Ch.2 Sec.5[2.1] MBF≥ηT（T 静张力），η 动索 SWL≤10t 为5.0、10~160t 公式；Sec.6 绞车；App.2 效率','3.2.25.1 n 公式限3~5（对静载 W），3.2.25.3 滑轮径比≥19，3.2.26 制动≥1.5','第1篇第10章第4节钢丝绳','SF 对动张力 Smax，要求≥4','规范对静张力（BV η≈4.91/CCS n=5），现等效静口径约5.75 实际满足；直径比参数18<19 须改，实际滑轮径比20 满足'],
      ['6 回转机构','Ch.2 Sec.2[2.2] 回转加速度（未知 γ0=0.6m/s²@Rmax）；Sec.8 控制安全','3.2.9 惯性1.5倍、4.3 控制保安','—','阻力矩汇总，制动 SF 要求1.5','制动要求借 CCS 起升/变幅口径'],
      ['7 变幅油缸/液压','Ch.2 Sec.7[3.1] 液压系统、[3.2] 液压缸','4.1 机械电气控制、1.3.6(7)(8) 液压图纸(2016)','第1篇第4章钢管、第3篇第9章压力管系焊接','工作压力≤设计压力，杆屈曲 SF 要求3.5','3.5 为工程口径非规范明文'],
      ['8/10 销轴/耳板','Ch.2 Sec.3[3.5] σAll=0.65Re、τAll=0.34Re；[3.4]+App.3 耳板','5.2 固定零部件、3.2.22 接头许用','第1篇第5章锻钢件','销剪/耳板挤压按模板许用','实际应力远低于 BV 许用判定不变；App.3 撕裂/Hertz 未算'],
      ['9 基柱/塔身','Ch.2 Sec.1[3.4] D/t、Sec.3[3.1] η0.63/替代0.60Re','3.6 基座、3.10 支撑结构','第3篇第6章海上设施焊接','筒体组合应力+壳屈曲','对最严 CCS 基座许用利用率低，判定不变'],
      ['9.5 甲板接口载荷','Ch.2 Sec.3[3.1] 基柱、[3.2] 支承（接口反力供船体校核）','3.6 基座、3.10 支撑结构','第3篇第6章海上设施焊接','逐工况 Fz/Fx/Fy/Mx/My/Mz（θ0/90°），原点回转中心法兰面','未含船体运动加速度与疲劳谱，海况版/船厂另算；搁置口径差异同附录搁置行'],
      ['11 螺栓','Ch.2 Sec.3[3.3] 等级≥8.8、预紧70~90%屈服、扭矩 Cmin/max 公式','3.2.23 支承螺栓、3.2.22.2 螺栓许用','—','所选支承螺栓（默认48×M30），预紧比/扭矩见第11章','⚠ 预紧比与扭矩低于 BV 下限，须确认后调整（见待确认）'],
      ['附录 试验','Ch.5 Sec.1[11.3] SWL≤20t 1.25SWL、20~50 SWL+5、≥50 1.1SWL','7.4.2 表7.4.1.1 同分界（196kN/490kN）','—','1.25SWL（≤20t）','两规范一致'],
      ['附录 载人专项','Ch.3 Sec.3[3.1.1] ≤50%货SWL、[4.1.1] 绳SF=2×Sec.5、吊篮10:1','3.1.4 参照3.2/3.3/3.5+第4章','—','50%上限、绳SF MAX(2η,8)','现口径偏严于 BV 2η'],
      ['附录 水下专项','Ch.3 Sec.2[2.2] αCZ 按海况分析','3.4 潜水器吊放绳SF','—','K=α上/α下 折减','工程口径，BV 无固定 K 公式，送审分析定'],
      ['附录 搁置','近海 Ch.3 Sec.1[2.6.1] 搁置风63m/s','3.2.11.1 放置：垂向±1.0g/水平±0.5g/静横倾30°/风55；3.2.14.4 工况3','—','风55、倾斜5°、a垂0.3g/a水0.15g','⚠ 加速度/倾斜远小于 CCS 放置组合，现判定不代表 CCS 工况3，须复算或注明系固条件'],
      ['焊接/焊缝','Ch.2 Sec.1[2.3]、Ch.5 制造检验','6.5 焊接、3.2.22.1 焊缝许用表','第3篇第2/3/4/5/6章+附录1无损检测','未逐焊缝校核','缺口，送审补齐'],
      ['API 2C','—','—','—','Cv 用户填（现1.33）','无原文，只引条款号，持证版确认']
    ],
    pending:(function(){
      var list=[
        '电制确认（电压/频率，如 AC440V 60Hz 或 380V 50Hz）— 电机与泵站选型',
        '安装船型与基座接口尺寸、甲板承重与船体加强（接口载荷见第9.5节，船厂按 Fz/Fx/Fy/Mx/My/Mz 校核甲板加强，未含船体运动加速度与疲劳谱）',
        '各节臂/塔身/主臂截面尺寸按原图纸复核（Ix/Z/箱型尺寸为模板校准值，非图纸值）',
        '回转支承订货确认：所选型号滚道/螺栓承载曲线与齿轮热处理（调质/正火）须厂家按样本复核（现为公开标准尺寸+线性包络近似选型）',
        '规范版本确认：BV NR526 证书版次（现按 R05 2026-01 对应）、CCS 是否双证（起重设备2007+2016变更/材料与焊接2025）、API Spec 2C 持证版与 Cv 取值（现填 Cv='+num(p.apiCv)+'）',
        '搁置工况按 CCS 3.2.11.1 放置组合（±1.0g/±0.5g/静横倾30°/风55）复算，或书面注明港区系固条件（现模板加速度偏小）',
        '回转支承螺栓预紧按 BV NR526 Ch.2 Sec.3[3.3.4] 70~90% 屈服与扭矩下限确认（现预紧比/扭矩偏低，须厂家确认后调整）',
        '滑块材料许用比压厂家确认；卷筒/滑轮绳槽与 '+num(p.ropeDia)+'mm 绳匹配核对',
        '臂架截面选型尺寸（b/h/翼缘/腹板厚）为初步选型：侧向稳定、扭转、滑块实际尺寸与位置、焊缝与疲劳须按图纸/FEA 定版复核',
        '疲劳、焊缝与局部屈曲详细计算及 FEA（送审前补齐）',
        '遥控/驾驶室配置、涂装等级、预算与交期'
      ];
      if((p.slewGearType||'013')==='013')list.push('参照型号 013.40.2000 的额定静载荷 C0a 样本表未单列，现按同球径 40 档外推估算约 7900kN，订货/复核须厂家确认实际 C0a 与承载曲线（自动选型不推荐估算型号，仅可手动指定复核）');
      if(p.seaArea==='offshore')list.push('近海工况：Hs='+num(p.hs)+'m 下 αCZ/ΨCZ/Cv 与搁置加速度须按规范复核（现为模板值）');
      if(p.chkPersonnel)list.push('载人专项：吊篮额定、冗余制动、环境上限（Hs/风速）与恒张力/AHC 载人锁定确认');
      if(p.chkSubsea)list.push('水下专项：附加质量/水动力阻力、飞溅区动载、放绳长度与绳重实测确认');
      if(p.chkAHC)list.push('恒张力专项：补偿行程/响应速度、恒张力型式与失效模式确认');
      if(isKnuckle)list.push('折臂专项：折臂/变幅双油缸联动几何与铰点坐标按图纸确认（现单控制油缸口径）');
      if(isTele)list.push('伸缩专项：各节滑块位置/搭接长度与伸缩缸行程按图纸确认');
      return list;
    })()
  };

  // ---------- 传统计算书版式重组（章节编号/灰底结果格/红字关键值/结论"安全"） ----------
  // 只重排版式：判定行与上面 ch1/ch2/ch3 一一对应（pick 标记已用），不增不减判定项；
  // 新增的均为参数/中间量信息行（pass=null）。公式口径保持 BV NR526 + API 2C 包络。
  var usedSrc=[];
  function pick(cat,item){
    for(var i=0;i<allRows.length;i++){
      if(allRows[i].cat===cat&&allRows[i].item===item&&usedSrc.indexOf(allRows[i])<0){
        usedSrc.push(allRows[i]);return allRows[i];
      }
    }
    return null;
  }
  function brow(no,src,opts){
    if(!src)return null;
    var r={no:no,cat:src.cat,item:src.item,formula:src.formula,result:src.result,
      unit:src.unit,pass:src.pass,key:!!(opts&&opts.key),
      verdict:src.pass===true?'安全':(src.pass===false?'不安全':src.verdict),lc:src.lc||null};
    if(src.xlF)r.xlF=src.xlF;
    if(src.xlVerdictF)r.xlVerdictF=src.xlVerdictF;
    if(src.resultNum!=null)r.resultNum=src.resultNum;
    if(src.fmt)r.fmt=src.fmt;
    if(opts&&opts.item)r.item=opts.item;
    if(opts&&opts.formula)r.formula=opts.formula;
    return r;
  }
  function irow(no,item,formula,result,unit,key){
    return {no:no,cat:'',item:item,formula:formula,result:result,unit:unit,
      verdict:'—',pass:null,key:!!key};
  }
  function P(no,cat,item,opts){return brow(no,pick(cat,item),opts);}
  function H(no,title,red){return {type:'heading',no:no,title:title,red:!!red};}
  function RB(rows){return {type:'rows',rows:rows.filter(function(r){return !!r;})};}
  function FIG(fig,title,data){return {type:'fig',fig:fig,title:title,data:data||{}};}
  function NOTE(text){return {type:'note',text:text};}
  function secGeom(sec){
    if(sec.geom)return {b:sec.geom.b_mm,h:sec.geom.h_mm,tfTop:sec.geom.tf_mm,
      tfBot:sec.geom.tf_mm,tw:sec.geom.tw_mm,add:0,A:sec.geom.A_mm2,W:sec.geom.W_mm3,
      selected:true};
    var scale=sec.Z/num(p.zMain,456);
    var b=Math.round(num(p.boomB)*scale),h=sec.Z*2;
    var k=secKeys(sec.index),add=k.add?num(p[k.add]):0;
    var tfT=sec.tf||Math.round((num(p.boomTfTop)*scale+add)*10)/10;
    var tfB=tfT;
    var twS=sec.tw||Math.round(num(p.boomTw)*scale*10)/10;
    var A=2*b*((tfT+tfB)/2)+2*Math.max(h-tfT-tfB,0)*twS;
    return {b:b,h:h,tfTop:tfT,tfBot:tfB,tw:twS,add:add,A:A,W:sec.Ix/sec.Z};
  }
  var bookChapters=[];
  function chapter(no,title,sheet,blocks){
    bookChapters.push({no:no,title:title,sheet:sheet,blocks:blocks});
  }
  // ----- 1 概述 -----
  chapter('1','概述','1概述与参数',[
    H('1.1','规范依据'),
    NOTE('本计算书按 BV NR526 R05（2026-01）口径编制，CCS《船舶与海上设施起重设备规范》2007（+2016变更）与《材料与焊接规范》2025 逐章对应见附录C-2，动载系数与 API Spec 2C '
      +'Cv 并行比较取包络；CCS《船舶与海上设施起重设备规范》作国内送审口径对照；'
      +'负荷试验与检验参照 SOLAS II-1/3-13。规范只引条款号，条文以持证版原文为准（见附录规范出处表）。'),
    RB([
      irow('1.1.1','起重机型式','液压'+TYPE_NAMES[type]+(isTele?'，伸缩臂总节数 '+secCount+' 节（含主臂）':''),
        p.model,'—'),
      irow('1.1.2','作业区域',p.seaArea==='offshore'?'近海作业':'港区遮蔽水域作业',
        'Hs = '+num(p.hs),'m'),
      irow('1.1.3','工作风速','作业风速上限（模板值，按合同/规范确认）',f(num(p.windSpeed),0),'m/s'),
      irow('1.1.4','船体倾斜','横倾 / 纵倾（作业状态）',num(p.heel)+' / '+num(p.trim),'°')
    ]),
    H('1.2','动载系数'),
    NOTE('作业系数 ψd 按甲板起重机口径取 '+f(num(p.psiD),2)+'（抓斗作业另行加大）；起升系数 ψh='
      +f(num(p.psiH),2)+'。BV 合成系数 ψd·ψh 与 API Cv 是两套口径的总倍数，取大者控制，不叠加相乘。'),
    RB([
      P('1.2.1','动载口径','BV 合成系数 ψd·ψh'),
      P('1.2.2','动载口径','API 2C 动载系数 Cv'),
      P('1.2.3','动载口径','设计动载系数 φ',{key:true}),
      P('1.2.4','动载口径','BV 折减系数 K'),
      P('1.2.5','动载口径','BV 总倍数 α上·ΨCZ')
    ]),
    H('1.3','材料与许用应力'),
    RB([
      irow('1.3.1','臂架材料','牌号（模板值，按材料证书确认）',p.material+' fy='+num(p.fy)+' Rm='+num(p.rm)+'MPa','—'),
      P('1.3.2','材料','牌号与屈服强度对照'),
      irow('1.3.3','屈服强度 σs','σs',f(num(p.fy),0),'MPa'),
      P('1.3.4','材料','许用应力 [σ]',{key:true})
    ]),
    H('1.4','控制工况'),
    RB([P('1.4.1','总体','控制工况')]),
    H('1.5','专项开关判定（勾选后计入）'),
    RB([
      P('1.5.1','专项判定','水下 SWL 上限（额定半径）'),
      P('1.5.2','专项判定','载人总重上限'),
      P('1.5.3','专项判定','载人绳安全系数'),
      P('1.5.4','专项判定','恒张力功率初筛')
    ]),
    H('1.6','载荷组合工况与分工况许用应力'),
    NOTE('工况划分：BV NR526 Ch.2 Sec.2[4.2] 工况 Ia/Ib/II（II 另加作业风，[4.2.3]）与 CCS 3.2.14 '
      +'工况1 无风/2 有风/3 放置/4 特殊（含试验负荷）对应为 LC1 工作无风/LC2 工作有风/LC3 搁置/'
      +'LC4 试验特殊，载人/水下/恒张力专项为 LC5。许用应力分工况取严：CCS [σ]=σs/(β·n)'
      +'（3.2.16.1，n=1.5/1.33/1.15/1.15）与 BV η·Re（Ch.2 Sec.3[2.3.2]，η=0.67/0.75/0.90，'
      +'Re=min(σs,Rm/1.2)，Rm 未填取 σs）。LC1 采用许用与原全章许用一致，臂架/塔身/基柱等'
      +'工作校核按 LC1；LC2 动载+风载、LC4 静载试验按本工况许用判定；LC3 搁置判定保留 LC1 '
      +'许用不放宽（搁置口径不改，与 CCS 3.2.11.1 放置组合差异见附录C-2 标注）。'
      +'各判定行项目后标注所属工况，附录B 按工况分组汇总。'),
    RB(loadCaseList.map(function(x,i){
      return irow('1.6.'+(i+1),x.id+' '+x.name+'许用应力',
        'BV '+x.bvCase+'；CCS '+x.ccsCase+'；'+x.loads
        +(x.ccsN!=null?('；CCS n='+x.ccsN+' 许用 '+f(x.allowCCS_MPa,1)
          +'MPa，BV η='+x.bvEta+' 许用 '+f(x.allowBV_MPa,1)+'MPa，取严'):'；专项限值判定'),
        x.allow_MPa!=null?f(x.allow_MPa,1):'—','MPa',x.id==='LC1');
    }))
  ]);
  // ----- 2 主要技术参数 -----
  var ch2blocks=[RB(chart.map(function(c,i){
      return irow('2.1.'+(i+1),'安全工作载荷 SWL（工况 '+(i+1)+'）',
        'SWL @ R = '+c.radius_m+' m',f(c.swl_t,1),'t',true);
    }).concat([
      irow('2.2','工作半径','Rmin ~ Rmax',num(p.rMin)+' ~ '+num(p.rMax),'m'),
      irow('2.3','起升高度','吊钩行程（甲板以上）',f(num(p.liftHeight),0),'m'),
      irow('2.4','起升速度','满载起升速度',f(num(p.hoistSpeed),0),'m/min'),
      irow('2.5','回转速度','回转速度',f(num(p.slewSpeed),2),'r/min'),
      irow('2.6','回转角度','360° 全回转',360,'°'),
      irow('2.7','臂架仰角范围','变幅仰角扫描范围',num(p.alphaMin)+' ~ '+num(p.alphaMax),'°'),
      irow('2.8','横倾 / 纵倾','作业状态',num(p.heel)+' / '+num(p.trim),'°'),
      irow('2.9','整机重量','含臂架、基柱、泵站（模板值）',f(num(p.craneMass),1),'t'),
      irow('2.10','主电机功率',num(p.motorCount)+' 台 × '+num(p.motorEach)+' kW',
        f(motorTotal,0),'kW'),
      irow('2.11','电制','待确认（见待确认清单）','AC 440V/60Hz 或 380V/50Hz','—'),
      irow('2.12','液压系统设计压力','p',f(num(p.designPressure),0),'MPa')
    ])),
    H('2.13','负荷试验与力矩限制'),
    RB([
      P('2.13.1','试验与限制','负荷试验载荷'),
      P('2.13.2','试验与限制','力矩限制器定值')
    ])];
  chapter('2','主要技术参数','1概述与参数',ch2blocks);
  // ----- 3 臂架强度计算 -----
  var ch3blocks=[];
  var armAtCtrl=null;
  (function(){
    var a=luffCtrl.alphaAtMax*Math.PI/180;
    var Ax=num(p.rodAlong)*Math.cos(a)-num(p.rodPerp)*Math.sin(a);
    var Ay=num(p.rodAlong)*Math.sin(a)+num(p.rodPerp)*Math.cos(a);
    var dx=num(p.baseX)-Ax,dy=num(p.baseY)-Ay,L=Math.hypot(dx,dy);
    armAtCtrl=Math.abs(Ax*dy/L-Ay*dx/L);
  })();
  ch3blocks.push(H('3.1','变幅力计算'));
  ch3blocks.push(FIG('luffGeo','图 3-1 变幅机构几何（铰点 O/A/B）',{}));
  ch3blocks.push(RB([
    irow('3.1.1','缸筒铰点 B 横距 a','a = |xB|（臂架铰点 O 为原点）',f(Math.abs(num(p.baseX)),3),'m'),
    irow('3.1.2','缸筒铰点 B 纵距 b','b = |yB|',f(Math.abs(num(p.baseY)),3),'m'),
    irow('3.1.3','缸杆铰点 A 垂直偏距 c','c = |垂直偏移|',f(Math.abs(num(p.rodPerp)),3),'m'),
    irow('3.1.4','缸杆铰点 A 沿臂距 d','d',f(num(p.rodAlong),3),'m'),
    irow('3.1.5','控制仰角 α','推力包络工况仰角扫描取最大',f(luffCtrl.alphaAtMax,0),'°'),
    irow('3.1.6','油缸力臂 h(α)','h = |Ax·(yB−Ay) − Ay·(xB−Ax)| / |AB|',f(armAtCtrl,3),'m'),
    P('3.1.7','变幅机构','变幅缸最大推力（仰角扫描）',{key:true,item:'变幅缸最大推力 Tmax'}),
    P('3.1.8','变幅机构','T(α) 控制仰角复算'),
    P('3.1.9','变幅机构','变幅缸行程')
  ]));
  var caseNo=1;
  caseResults.forEach(function(c,ci){
    caseNo++;
    ch3blocks.push(H('3.'+caseNo,'起升半径 '+c.radius_m+' m、载荷 '+c.swl_t+' t 时各节臂强度',true));
    ch3blocks.push(FIG('boomSide','图 3-'+caseNo+' 臂架侧视图（'+c.swl_t+'t @ '+c.radius_m+'m）',
      {caseIdx:ci}));
    c.sections.forEach(function(r,ri){
      var sec=secs[r.index],g=secGeom(sec);
      var sub='3.'+caseNo+'.'+(ri+1);
      var Qd=phi*(c.swl_t+hook)*9.81;
      var lever=Math.max(0,c.radius_m-sec.root);
      var Mload=Qd*lever,Mself=r.M_kNm-Mload;
      ch3blocks.push(H(sub,sec.name));
      ch3blocks.push(FIG('section','图 '+sub+' '+sec.name+'截面',{secIdx:sec.index}));
      ch3blocks.push(H(sub+'.1','截面特性'));
      ch3blocks.push(RB([
        irow(sub+'.1.1','截面宽 × 高','b × h（'+(g.selected?'截面选型尺寸':'模板截面尺寸，须按图纸核对')+'）',
          g.b+' × '+g.h,'mm'),
        irow(sub+'.1.2','翼缘厚（上/下）','tf 上 / tf 下'+(g.add?'（含向内加厚 '+g.add+'mm）':''),
          g.tfTop+' / '+g.tfBot,'mm'),
        irow(sub+'.1.3','腹板厚（单侧）','tw',g.tw,'mm'),
        irow(sub+'.1.4','截面面积 A','A ≈ 2b·tf + 2(h−tf上−tf下)·tw',f(g.A/100,1),'cm²'),
        irow(sub+'.1.5','惯性矩 Ix','Ix（强度计算采用值）',f(sec.Ix/1e9,3),'×10⁹ mm⁴'),
        irow(sub+'.1.6','抗弯截面模量 W','W = Ix / Zmax，Zmax = '+sec.Z+' mm',
          f(g.W/1e6,3),'×10⁶ mm³'),
        irow(sub+'.1.7','本节长度 / 材料','长度 '+f(sec.len,2)+' m；材料 '+sec.material+' fy='+sec.fy+'MPa，许用 [σ]='+f(sec.allow,1)+'MPa（CCS/BV 取严）',
          f(sec.len,2),'m')
      ]));
      ch3blocks.push(H(sub+'.2','弯矩计算'));
      ch3blocks.push(RB([
        irow(sub+'.2.1','设计吊载 Q','Q = φ(SWL+钩重)g = '+f(phi,2)+'×('+c.swl_t+'+'+f(hook,2)+')×9.81',
          f(Qd,1),'kN'),
        irow(sub+'.2.2','吊载力臂','R − 根部半径 = '+c.radius_m+' − '+sec.root,f(lever,2),'m'),
        irow(sub+'.2.3','吊载弯矩','M1 = Q × 力臂',f(Mload,0),'kN·m'),
        irow(sub+'.2.4','臂架自重弯矩','M2（自重弯矩@Rmax 随伸出程度缩放，模板近似）',
          f(Mself,0),'kN·m'),
        irow(sub+'.2.5','截面总弯矩 M','M = M1 + M2',f(r.M_kNm,0),'kN·m',true)
      ]));
      ch3blocks.push(H(sub+'.3','强度校核'));
      ch3blocks.push(RB([
        brow(sub+'.3.1',pick('臂架强度',c.swl_t+'t@'+c.radius_m+'m '+r.name),
          {key:true,item:sec.name+'弯曲应力 σ'}),
        irow(sub+'.3.2','许用应力 [σ]','[σ] = σs/(β·n)',f(allow,1),'MPa'),
        irow(sub+'.3.3','利用率','σ / [σ]',f(r.util,3),'—',true)
      ]));
    });
  });
  var next3=caseNo+1;
  if(kn){
    ch3blocks.push(H('3.'+next3,'折臂机构专项',true));
    ch3blocks.push(RB([
      P('3.'+next3+'.1','折臂机构','折臂铰点弯矩'),
      P('3.'+next3+'.2','折臂机构','折臂缸推力',{key:true}),
      P('3.'+next3+'.3','折臂机构','折臂工作半径'),
      P('3.'+next3+'.4','折臂结构','前臂应力',{key:true}),
      P('3.'+next3+'.5','折臂结构','主臂根部应力',{key:true})
    ]));
    next3++;
  }
  if(type==='straight'){
    ch3blocks.push(H('3.'+next3,'机型说明'));
    ch3blocks.push(RB([P('3.'+next3+'.1','机型说明','直臂吊')]));
    next3++;
  }
  ch3blocks.push(H('3.'+next3,'主臂截面复核与载荷组合'));
  ch3blocks.push(RB([
    P('3.'+next3+'.1','主臂截面','主臂箱型截面几何'),
    P('3.'+next3+'.2','主臂截面','主臂组合应力 σcp',{key:true}),
    P('3.'+next3+'.3','主臂截面','主臂整体屈曲'),
    P('3.'+next3+'.4','局部稳定','翼缘板局部屈曲临界应力'),
    P('3.'+next3+'.5','偏摆','偏摆侧向力/侧向弯矩'),
    P('3.'+next3+'.6','载荷组合','工况Ⅰ 正常作业（控制截面）'),
    P('3.'+next3+'.7','载荷组合','工况Ⅱ 动载+风载（控制截面）'),
    P('3.'+next3+'.8','载荷组合','工况Ⅳ 静载试验（控制工况）')
  ]));
  next3++;
  if(isTele){
    ch3blocks.push(H('3.'+next3,'伸缩机构与滑块'));
    ch3blocks.push(RB([
      P('3.'+next3+'.1','伸缩机构','伸缩缸推力估算（单节）'),
      P('3.'+next3+'.2','伸缩机构','伸缩缸工作压力'),
      P('3.'+next3+'.3','零件','伸缩滑块比压')
    ]));
    next3++;
  }
  // 截面自动选型小节（信息行，不增判定项；auto 模式已同步上方强度计算）
  ch3blocks.push(H('3.'+next3,'臂架截面自动选型（板厚与截面长宽）'));
  ch3blocks.push(NOTE('选型口径：逐节搜索八边形箱形截面宽 b/高 h/翼缘厚 tf/腹板厚 tw（斜板厚=腹板厚，切角比 '
    +num(p.secChamferRatio,0.18)+'），板厚取标准规格 '+parsePlateSeries(p.secPlateSeries).join('/')
    +'mm，尺寸步进 '+num(p.secStep,10)+'mm，宽高比 '+num(p.secAspectMin,0.65)+'~'+num(p.secAspectMax,0.90)
    +'。约束：各工况弯曲+轴向+剪切组合利用率≤'+num(p.secTargetUtil,0.85)
    +'、翼缘/腹板局部屈曲临界应力≥fy、滑块比压≤'+num(p.sliderAllow)+'MPa（滑块宽='
    +num(p.secSliderWidthRatio,0.4)+'×内节宽）、内节套入外节内腔单边间隙≥'+num(p.secGap,30)
    +'mm；自重按选出截面迭代（附件系数 '+num(p.secSelfFactor,1.35)+'，节长 '
    +f(secLen,2)+'m，搭接 '+f(overlapSel,2)+'m），目标总重最轻（由内向外顺序选型）。'
    +(secSelInfo.applied?'当前为自动模式：上方各节强度已按选出尺寸计算。'
      :'当前为手动模式：下表为选型预览，未改变上方强度结论；切自动模式或点「应用选型结果」后同步。')
    +'初步选型未含侧向稳定/扭转/焊缝/疲劳，定版须图纸与 FEA 复核。'
    +(secSelResult.ok?'':'⚠ 无解：'+secSelResult.message+'（详见下行建议，不硬凑尺寸）。')));
  var selRows=[];
  secSelResult.sections.forEach(function(x,i){
    if(!x)return;
    selRows.push(irow('3.'+next3+'.'+(i+1),x.name+'选型截面 b×h / tf / tw',
      '控制工况 '+x.ctrlLabel+'；A='+f(x.A_mm2/100,1)+'cm²，Ix='+f(x.Ix_mm4/1e9,3)
      +'×10⁹mm⁴（模板 Ix '+f(templateIxList[x.index]/1e9,3)+'），W='+f(x.W_mm3/1e6,2)
      +'×10⁶mm³，自重弯矩@Rmax '+f(x.selfMomentAtRmax_kNm,0)+'kN·m，钢重 '
      +f(x.weight_kg,0)+'kg'+(x.sliderPressure_MPa!=null?'，滑块比压 '+f(x.sliderPressure_MPa,1)+'MPa':''),
      x.b_mm+'×'+x.h_mm+' / '+x.tf_mm+' / '+x.tw_mm+'（利用率 '+f(x.util,3)+'）','mm',true));
  });
  secSelResult.failures.forEach(function(fl,i){
    var r=irow('3.'+next3+'.F'+(i+1),fl.name+'无解：'+fl.constraint,
      fl.detail+'；建议：'+fl.suggestion,'无解','—',true);
    r.verdict='无解';selRows.push(r);
  });
  if(secSelResult.ok)selRows.push(irow('3.'+next3+'.'+(secSelResult.sections.length+1),
    '选型总钢重','各节钢重合计（不含附件/油缸/滑块）',f(secSelResult.totalWeight_kg,0),'kg',true));
  ch3blocks.push(RB(selRows));
  secSelResult.sections.forEach(function(x){
    if(x)ch3blocks.push(FIG('section','图 3.'+next3+' '+x.name+'选型截面 '+x.b_mm+'×'+x.h_mm
      +' tf'+x.tf_mm+' tw'+x.tw_mm,{secIdx:x.index,sel:true}));
  });
  chapter('3','臂架强度计算','3臂架强度',ch3blocks);
  // ----- 4 回转支承与倾覆力矩 -----
  var slewLoadRows=caseResults.map(function(c,i){
    return irow('4.1.'+(i+1),'工况 '+c.swl_t+'t @ '+c.radius_m+'m 载荷 Fa/Fr/M',
      'Fa=V；Fr=√(风力²+偏摆侧向力²)；M=倾覆力矩'+(c===maxOverturn?'（控制工况）':''),
      f(c.fa_kN,0)+' / '+f(c.fr_kN,1)+' / '+f(c.m_kNm,0),'kN/kN/kN·m',c===maxOverturn);
  });
  chapter('4','回转支承与倾覆力矩','4回转支承',[
    H('4.1','载荷谱（逐工况 Fa/Fr/M）'),
    RB(slewLoadRows.concat([
      P('4.1.'+(caseResults.length+1),'回转机构','最大倾覆力矩',{key:true}),
      P('4.1.'+(caseResults.length+2),'回转机构','垂直载荷 V')
    ])),
    H('4.2','支承选型（当量载荷法）'),
    NOTE('选型口径：CB/T 3669 当量法Ⅰ（α=60°）Fa′=(Fa+5.046Fr)·fs、M′=M·fs 与法Ⅱ（α=45°）'
      +'Fa′=(1.225Fa+2.676Fr)·fs、M′=1.225M·fs 任一满足即可（取利用率小者）；fs='
      +f(num(p.slewFs),2)+'（船用起重机静载 1.0~1.45）。承载包络以额定静载荷 C0a 为轴向截距、'
      +'C0a·DL/4 为力矩截距作线性近似（Fa′+4M′/DL≤C0a），非厂家精确承载曲线；'
      +'样本数据为公开标准尺寸，订货以厂家样本/承载曲线确认为准。'
      +(slewSel.overLimit?'⚠ 样本库无满足型号，需厂家定制/三排滚柱（不硬选）。':'')),
    RB([
      P('4.2.1','回转机构','回转支承当量载荷 Fa′/M′'),
      P('4.2.2','回转机构','支承滚道承载校核',{key:true}),
      P('4.2.3','回转机构','支承选型满足性',{key:true})
    ]),
    FIG('slewCurve','图 4-1 回转支承静载承载包络与工作点（线性近似）',{}),
    H('4.3','所选支承参数'),
    RB(selB?[
      irow('4.3.1','支承型号',(p.slewBearingMode==='manual'?'手动指定':'按载荷自动选型')
        +'（单排四点接触球式'+selB.gearName+' '+selB.gearType+'）',selB.model,'—',true),
      irow('4.3.2','滚道中心径 DL / 外径 D / 内径 d / 高 H','DL / D / d / H',
        selB.DL+' / '+selB.D+' / '+selB.d+' / '+selB.H,'mm'),
      irow('4.3.3','安装孔节圆 D1/D2','外圈 D1 / 内圈 D2（螺栓载荷按 D2）',
        selB.D1+' / '+selB.D2,'mm'),
      irow('4.3.4','安装孔','n × Ø孔径（螺栓规格）',
        selB.n+' × Ø'+selB.hole+'（M'+selB.bolt+'）','—'),
      irow('4.3.5','齿轮参数','模数 m × 齿数 Z（节圆 ØmZ）',
        'm'+selB.m+' × Z'+selB.z+'（Ø'+(selB.m*selB.z)+'）','mm'),
      irow('4.3.6','齿轮圆周力许用','最大圆周力 正火/调质（额定为最大之半）',
        selB.gearZ+' / '+selB.gearT,'kN'),
      irow('4.3.7','额定静载荷 C0a / 参考重量','C0a / 重量',selB.C0a+' / '+selB.weight,'kN / kg'),
      irow('4.3.8','备选大一号',altCand?'滚道裕量 '+f(altCand.marginBearing,1)
        +'%、齿轮裕量 '+f(altCand.marginGear,1)+'%':'已是样本库最大型号',
        altCand?altCand.bearing.model:'—','—'),
      irow('4.3.9','参数同步',syncOn?'第6章齿轮/第11章螺栓引用所选支承（关同步开关可覆盖）'
        :'同步关闭：第6/11章用填入参数','同步 '+(syncOn?'开':'关'),'—'),
      irow('4.3.10','参照型号对照','参照计算书原选型 013.40.2000（球径40档，C0a≈7900kN 为同球径外推估算，待厂家确认）：'
        +(function(){var c40=slewSel.candidates.filter(function(c){return c.bearing.model==='013.40.2000';})[0];
          return c40?('滚道利用率 '+f(c40.bearingUtil,3)+'（'+(c40.bearingUtil<=1?'满足':'不足，须升60档球径，C0a=12100kN')+'）')
            :'当前齿型非013，不对照';})(),
        selB.gearType==='013'?'013.40.2000 对照见左':'—','—')
    ]:[
      irow('4.3.1','支承型号','样本库无满足型号，需厂家定制/三排滚柱','（未选定）','—',true),
      irow('4.3.2','滚道直径（填入值）','支承滚道中心圆直径',f(num(p.raceDia),0),'mm'),
      irow('4.3.3','联接螺栓（填入值）','数量 × 规格',num(p.boltN)+' × M'+num(p.boltD),'—'),
      irow('4.3.4','螺栓分布圆直径（填入值）','D',f(num(p.boltCircle),3),'m')
    ]),
    H('4.4','螺栓载荷'),
    RB([P('4.4.1','回转机构','单栓最大载荷',{key:true})])
  ]);
  // ----- 5 起升机构 -----
  chapter('5','起升机构','5起升机构',[
    H('5.1','钢丝绳拉力'),
    RB([
      P('5.1.1','起升机构','静载荷 Q0'),
      P('5.1.2','起升机构','钢丝绳最大张力 Smax',{key:true}),
      P('5.1.3','起升机构','钢丝绳安全系数',{key:true}),
      P('5.1.4','起升机构','钢丝绳破断需求')
    ]),
    H('5.2','卷筒'),
    RB([
      P('5.2.1','起升机构','卷筒最小直径'),
      P('5.2.2','起升机构','滑轮最小直径'),
      P('5.2.3','起升机构','卷筒扭矩',{key:true}),
      P('5.2.4','起升机构','卷筒绳槽长度（容绳初筛）'),
      P('5.2.5','起升机构','卷筒入绳偏角'),
      P('5.2.6','起升机构','卷筒转速')
    ]),
    H('5.3','减速机'),
    RB([P('5.3.1','起升机构','起升减速机选型')]),
    H('5.4','起升马达'),
    RB([
      P('5.4.1','起升机构','起升马达扭矩/转速'),
      P('5.4.2','起升机构','起升马达排量/流量')
    ]),
    H('5.5','功率与流量'),
    RB([P('5.5.1','电机泵站','起升功率初筛')]),
    H('5.6','电机与液压泵'),
    RB([
      P('5.6.1','电机泵站','各机构功率汇总'),
      P('5.6.2','电机泵站','同时工作功率校核'),
      P('5.6.3','电机泵站','泵流量校核'),
      P('5.6.4','电机泵站','泵需求排量'),
      P('5.6.5','电机泵站','系统压力校核'),
      P('5.6.6','电机泵站','泵/溢流压力等级')
    ])
  ]);
  // ----- 6 回转机构 -----
  chapter('6','回转机构','6回转机构',[
    H('6.1','回转阻力矩'),
    RB([
      P('6.1.1','回转机构','回转摩擦阻力矩'),
      P('6.1.2','回转机构','风/倾斜/惯性阻力矩'),
      P('6.1.3','回转机构','回转总阻力矩',{key:true})
    ]),
    H('6.2','减速机与齿轮'),
    RB([
      P('6.2.1','回转机构','回转减速机扭矩'),
      P('6.2.2','回转机构','齿轮圆周力')
    ]),
    H('6.3','回转马达'),
    RB([P('6.3.1','回转机构','回转马达扭矩/转速/排量/流量')]),
    H('6.4','制动器'),
    RB([P('6.4.1','回转机构','制动器安全系数',{key:true})]),
    H('6.5','回转功率'),
    RB([irow('6.5.1','回转功率','阻力矩 × 回转角速度 / 效率（初筛）',
      f(slewF.power_kW,1),'kW')])
  ]);
  // ----- 7 变幅油缸 -----
  chapter('7','变幅油缸','7变幅油缸',[
    FIG('cylForce','图 7-1 变幅油缸受力',{}),
    H('7.1','油缸推力'),
    RB([
      irow('7.1.1','变幅缸最大推力 Tmax','见 3.1.7（仰角扫描包络）',
        f(luffThrust,0),'kN',true),
      irow('7.1.2','油缸数量 / 缸径 / 杆径','n × ØD / Ød',
        num(p.cylCount)+' × Ø'+num(p.bore)+' / Ø'+num(p.rod),'mm')
    ]),
    H('7.2','缸径与工作压力'),
    RB([
      P('7.2.1','变幅机构','变幅缸需求缸径'),
      P('7.2.2','变幅机构','变幅工作压力',{key:true})
    ]),
    H('7.3','活塞杆屈曲'),
    RB([P('7.3.1','变幅机构','活塞杆屈曲安全系数',{key:true})]),
    H('7.4','流量与速度'),
    RB([
      P('7.4.1','变幅机构','变幅伸/缩流量'),
      irow('7.4.2','变幅行程 / 伸缩时间','行程（3.1.9）/ 伸出·缩回时间',
        f(luffCtrl.stroke_m,2)+' m / '+num(p.extendTime)+'·'+num(p.retractTime)+' s','—')
    ])
  ]);
  // ----- 8 钢丝绳与轴 -----
  var ropeCaseRows=caseResults.map(function(c,i){
    var S=phi*(c.swl_t+hook)*9.81/num(p.falls,1)/Math.pow(num(p.eta,0.98),num(p.guides,1));
    return irow('8.1.'+(i+1),'工况 '+c.swl_t+'t @ '+c.radius_m+'m 绳张力 / 安全系数',
      'S = φ(SWL+钩重)g/倍率/η^导向；SF = 破断/S',
      f(S,0)+' kN / '+f(num(p.ropeBreak)/S,2),'—',c.swl_t===maxSwl.swl_t);
  });
  chapter('8','钢丝绳与轴','8钢丝绳与轴',[
    H('8.1','钢丝绳安全系数（逐工况）'),
    RB(ropeCaseRows.concat([
      irow('8.1.'+(caseResults.length+1),'钢丝绳规格','直径 / 破断拉力 / 要求安全系数',
        'Ø'+num(p.ropeDia)+' / '+num(p.ropeBreak)+'kN / ≥'+num(p.ropeSfReq),'—')
    ])),
    H('8.2','滑轮轴'),
    RB([
      P('8.2.1','零件','滑轮轴弯曲应力'),
      P('8.2.2','零件','滑轮轴挤压')
    ])
  ]);
  // ----- 9 基柱与塔身 -----
  chapter('9','基柱强度','9基柱与塔身',[
    H('9.1','基柱截面特性'),
    FIG('pedestal','图 9-1 基柱筒体截面',{}),
    RB([
      irow('9.1.1','筒体外径 × 壁厚','D × t',num(p.pedestalDia)+' × '+num(p.pedestalWall),'mm'),
      irow('9.1.2','截面面积 A','A = π(D²−d²)/4',f(pedA/100,1),'cm²'),
      irow('9.1.3','抗弯截面模量 W','W = π(D⁴−d⁴)/(32D)',f(pedW/1e6,2),'×10⁶ mm³')
    ]),
    H('9.2','压弯组合应力'),
    RB([P('9.2.1','基柱','基柱筒体组合应力',{key:true})]),
    H('9.3','圆筒壳屈曲'),
    RB([P('9.3.1','基柱','圆筒壳屈曲临界应力')]),
    H('9.4','塔身'),
    RB([
      P('9.4.1','塔身','塔身截面几何'),
      P('9.4.2','塔身','塔身组合应力 σcp',{key:true}),
      P('9.4.3','塔身','塔身整体屈曲')
    ]),
    H('9.5','基座/甲板接口载荷（供船厂甲板加强校核）'),
    NOTE('坐标系：原点在回转中心基座底法兰面，Z 向上；回转方位角 θ=0° 臂架沿 +X，θ=90° 沿 +Y。'
      +'逐工况给垂向力 Fz、水平剪力 Fx/Fy、倾覆力矩 Mx/My、扭矩 Mz（θ0/θ90 两向，'
      +'其余方位角按分量旋转合成，Mx/My 包络取大值）。工作工况含自重、设计载荷（动载 φ 包络）、'
      +'风/倾斜/偏摆/回转惯性分量；试验为试验载荷静载+自重、无风不回转；搁置为工况Ⅲ现口径'
      +'（与 CCS 3.2.11.1 放置组合差异见标注）。未含船体运动加速度（海况版另算）与疲劳谱，'
      +'甲板加强与基座焊缝由船厂/送审按本表复核。'),
    FIG('interfaceCoord','图 9-2 甲板接口坐标系与载荷方向（θ=0°/90°）',{}),
    RB(deckIface.reduce(function(rows,x,i){
      var no='9.5.'+(i+1);
      var r1=irow(no,x.id+' '+x.name+' Fz / Fx / Fy',
        'Fz 垂向力；Fx/Fy 水平剪力（θ0° / θ90°）；'+x.note,
        f(x.Fz_kN,0)+' / '+f(x.Fx0_kN,0)+'·'+f(x.Fx90_kN,0)
        +' / '+f(x.Fy0_kN,0)+'·'+f(x.Fy90_kN,0),'kN',x.id==='LC2');
      var r2=irow(no+'b',x.id+' Mx / My / Mz',
        'Mx/My 倾覆力矩（θ0° / θ90°）；Mz 扭矩（回转阻力/锁定）',
        f(x.Mx0_kNm,0)+'·'+f(x.Mx90_kNm,0)+' / '+f(x.My0_kNm,0)+'·'+f(x.My90_kNm,0)
        +' / '+f(x.Mz_kNm,0),'kN·m',x.id==='LC2');
      if(x.id==='LC2'){
        r1.xlF=xlVertical(overturnIdx);r1.resultNum=x.Fz_kN;r1.fmt='n0';
        r2.xlF=xlOverturn(overturnIdx);r2.resultNum=x.My0_kNm;r2.fmt='n0';
      }
      if(x.id==='LC4'){
        r1.xlF='{P:ifaceTestFzGen}';r1.resultNum=x.Fz_kN;r1.fmt='n0';
        r2.xlF='{P:ifaceTestMGen}';r2.resultNum=x.My0_kNm;r2.fmt='n0';
      }
      if(x.id==='LC3'){
        r1.xlF='{P:ifaceStowFzGen}';r1.resultNum=x.Fz_kN;r1.fmt='n0';
        r2.xlF='{P:ifaceStowMGen}';r2.resultNum=x.Mx0_kNm;r2.fmt='n0';
      }
      return rows.concat([r1,r2]);
    },[]))
  ]);
  // ----- 10 耳板与销轴 -----
  chapter('10','耳板与销轴','10耳板与销轴',[
    FIG('earPin','图 10-1 耳板与销轴示意',{}),
    H('10.1','变幅销轴与耳板'),
    RB([
      P('10.1.1','零件','变幅销轴剪应力',{key:true}),
      P('10.1.2','零件','耳板挤压应力')
    ]),
    H('10.2','臂架支撑轴'),
    RB([
      P('10.2.1','零件','臂架支撑轴弯曲应力'),
      P('10.2.2','零件','臂架支撑轴剪/挤压')
    ]),
    H('10.3','油缸轴与轴承'),
    RB([
      P('10.3.1','零件','变幅油缸轴弯曲应力'),
      P('10.3.2','零件','臂架轴承静载安全系数')
    ])
  ]);
  // ----- 11 回转支承螺栓 -----
  chapter('11','回转支承螺栓','11支承螺栓',[
    H('11.1','预紧力与预紧力矩'),
    RB([
      P('11.1.1','回转机构','螺栓预紧力'),
      irow('11.1.2','预紧力矩（干 / 润滑）',eff.boltN+'×M'+eff.boltD+' 10.9 级（模板表值'+(syncOn?'，螺栓规格同步自所选支承':'')+'）',
        tq[0]+' / '+tq[1],'N·m'),
      P('11.1.3','回转机构','预紧比校核')
    ]),
    H('11.2','螺栓应力与接合面'),
    RB([
      P('11.2.1','回转机构','螺栓拉应力',{key:true}),
      P('11.2.2','回转机构','接合面分离安全系数')
    ])
  ]);
  // ----- 12 搁置状态（工况Ⅲ，独立章） -----
  chapter('12','搁置状态（工况Ⅲ）','12搁置状态',[
    FIG('stowed','图 12-1 搁置状态',{}),
    H('12.1','搁置风载'),
    RB([
      P('12.1.1','搁置风载','风压 q'),
      P('12.1.2','搁置风载','风力 F'),
      P('12.1.3','搁置风载','搁置倾覆力矩',{key:true})
    ]),
    H('12.2','船体运动合成'),
    RB([
      P('12.2.1','搁置工况Ⅲ','垂向合力 Q'),
      P('12.2.2','搁置工况Ⅲ','工况A 横向剪力/弯矩'),
      P('12.2.3','搁置工况Ⅲ','工况A 截面 σcp'),
      P('12.2.4','搁置工况Ⅲ','工况B 纵向剪力/弯矩'),
      P('12.2.5','搁置工况Ⅲ','工况B 截面 σcp')
    ]),
    H('12.3','搁置支座与销'),
    RB([
      P('12.3.1','搁置工况Ⅲ','搁置支座反力'),
      P('12.3.2','搁置工况Ⅲ','搁置销弯曲应力'),
      P('12.3.3','搁置工况Ⅲ','搁置支座侧板挤压')
    ])
  ]);
  var bookUnused=allRows.filter(function(r){return usedSrc.indexOf(r)<0;});
  var bookVerdictRows=[];
  bookChapters.forEach(function(ch){ch.blocks.forEach(function(b){
    if(b.type==='rows')b.rows.forEach(function(r){if(r.pass!=null)bookVerdictRows.push(r);});
  });});


  var model={
    project:p.project, model:p.model, docNo:p.docNo, version:p.version,
    craneType:type, craneTypeName:TYPE_NAMES[type],
    loadChart:chart, phi:+f(phi,3), bvPhi:+f(bvPhi,3),
    material:{grade:p.material, fy_MPa:num(p.fy), rm_MPa:num(p.rm), standard:(C.MATERIALS[p.material]||{}).std||'', allow_MPa:+f(allow,1)},
    boomSectionCount:secCount, lengthMode:p.lenMode||'custom', recommendedSectionLength_m:+f(secLen,2),
    boomSections:secs.map(function(s){var k=secKeys(s.index);var g=secGeom(s);
      return {name:s.name,b_mm:g.b,h_mm:g.h,height_mm:g.h,
      heightNote:g.selected?'截面选型尺寸':'按模板 Zmax 缩放估算，实际箱高按图纸',
      tfTop_mm:g.tfTop,tfBot_mm:g.tfBot,tw_mm:g.tw,td_mm:g.tw,
      A_mm2:Math.round(g.A),Ix_mm4:Math.round(s.Ix),W_mm3:Math.round(s.Ix/s.Z),
      length_m:s.len,material:s.material,fy_MPa:s.fy,allow_MPa:+f(s.allow,1),rootRadius_m:s.root,flangeAdd_mm:s.geom?0:(k.add?num(p[k.add]):0),
      selfMomentAtRmax_kNm:Math.round(s.self22*10)/10,
      source:s.geom?'auto-selected':'manual-template'};}),
    sectionSelection:{mode:secSelInfo.mode,appliedToCalc:secSelInfo.applied,
      ok:secSelResult.ok,message:secSelResult.message,
      targetUtil:num(p.secTargetUtil,0.85),sectionLength_m:+f(secLen,2),
      overlap_m:+f(overlapSel,2),gap_mm:num(p.secGap,30),
      plateSeries:parsePlateSeries(p.secPlateSeries),
      totalSteelWeight_kg:Math.round(secSelResult.totalWeight_kg),
      sections:secSelResult.sections.map(function(x){return x?{name:x.name,b_mm:x.b_mm,
        h_mm:x.h_mm,tf_mm:x.tf_mm,tw_mm:x.tw_mm,td_mm:x.td_mm,
        A_mm2:Math.round(x.A_mm2),Ix_mm4:Math.round(x.Ix_mm4),W_mm3:Math.round(x.W_mm3),
        util:+f(x.util,3),ctrlCase:x.ctrlLabel,
        sliderPressure_MPa:x.sliderPressure_MPa==null?null:+f(x.sliderPressure_MPa,1),
        weight_kg:Math.round(x.weight_kg),length_m:+f(x.length_m,2),
        selfMomentAtRmax_kNm:+f(x.selfMomentAtRmax_kNm,1),
        templateIx_mm4:Math.round(templateIxList[x.index])}:null;}),
      failures:secSelResult.failures,
      note:'八边形箱形初步选型（斜板厚=腹板厚）；未含侧向稳定/扭转/焊缝/疲劳，定版须图纸与 FEA 复核'},
    strengthening:{section1_flangeAdd_mm:num(p.add1),section2_flangeAdd_mm:num(p.add2),note:'向内加厚，外形不变'},
    tower:{Ix_mm4:Math.round(towerSec.I_mm4),Z_mm:Math.round(towerSec.I_mm4/towerSec.Wmin_mm3),b_mm:num(p.towerB),h_mm:num(p.towerH),note:'按箱型几何算，与塔身校核一致；Ix/Zmax 对照值见参数表'},
    pedestal:{dia_mm:num(p.pedestalDia),wall_mm:num(p.pedestalWall)},
    hoist:{ropeDia_mm:num(p.ropeDia),breaking_kN:num(p.ropeBreak),falls:num(p.falls),
      drumDia_mm:num(p.drumDia),grooveLength_mm:Math.round(rope.grooveLength_mm),
      gearboxMin_kNm:Math.round(rope.drumTorque_kNm*num(p.gearboxSF))},
    luffingCylinder:{bore_mm:num(p.bore),rod_mm:num(p.rod),count:num(p.cylCount),
      stroke_mm:Math.round(luffCtrl.stroke_m*1000),Tmax_kN:Math.round(luffThrust),manualOverride:num(p.luffManualT)>0},
    slew:{raceDia_mm:eff.raceDia,boltCount:eff.boltN,boltSpec:'M'+eff.boltD+' 10.9',
      boltCircle_m:eff.boltCircle,torqueDry_Nm:tq[0],torqueLub_Nm:tq[1],
      overturn_kNm:Math.round(maxOverturn.overturn_kNm),
      bearing:selB?{model:selB.model,type:'单排四点接触球式'+selB.gearName+' '+selB.gearType+'系列',gearType:selB.gearType,
        selectionMode:p.slewBearingMode||'auto',sync:!!p.slewSync,
        DL_mm:selB.DL,D_mm:selB.D,d_mm:selB.d,H_mm:selB.H,D1_mm:selB.D1,D2_mm:selB.D2,
        holeCount:selB.n,holeDia_mm:selB.hole,boltSpec:'M'+selB.bolt,
        gearModule:selB.m,gearTeeth:selB.z,gearPitchDia_mm:selB.m*selB.z,
        gearForceAllowNormalized_kN:selB.gearZ,gearForceAllowTempered_kN:selB.gearT,
        C0a_kN:selB.C0a,weight_kg:selB.weight,
        bearingUtil:+f(selCand.bearingUtil,3),gearUtil:+f(selCand.gearUtil,3),
        marginBearing_pct:+f(selCand.marginBearing,1),marginGear_pct:+f(selCand.marginGear,1),
        alternativeModel:altCand?altCand.bearing.model:null,
        note:'样本数据为公开标准尺寸，订货以厂家样本/承载曲线确认为准'}
        :{model:null,gearType:p.slewGearType||'013',selectionMode:p.slewBearingMode||'auto',
          note:'样本库无满足型号，需厂家定制/三排滚柱'}},
    hydraulics:{designPressure_MPa:num(p.designPressure)},
    loadCases:loadCaseList.map(function(x){return {id:x.id,name:x.name,bvCase:x.bvCase,
      ccsCase:x.ccsCase,ccsN:x.ccsN,bvEta:x.bvEta,
      allow_MPa:x.allow_MPa==null?null:+f(x.allow_MPa,1),
      adoptedForCheck_MPa:x.adoptedForCheck_MPa==null?null:+f(x.adoptedForCheck_MPa,1),
      loads:x.loads};}),
    deckInterface:{coordinate:'原点在回转中心基座底法兰面，Z向上；θ=0°臂架沿+X，θ=90°沿+Y；Mx/My包络取大值',
      rows:deckIface.map(function(x){return {id:x.id,name:x.name,
        Fz_kN:+f(x.Fz_kN,1),Fx0_kN:+f(x.Fx0_kN,1),Fy0_kN:+f(x.Fy0_kN,1),
        Fx90_kN:+f(x.Fx90_kN,1),Fy90_kN:+f(x.Fy90_kN,1),
        Mx0_kNm:+f(x.Mx0_kNm,1),My0_kNm:+f(x.My0_kNm,1),
        Mx90_kNm:+f(x.Mx90_kNm,1),My90_kNm:+f(x.My90_kNm,1),Mz_kNm:+f(x.Mz_kNm,1),
        note:x.note};}),
      note:'供船厂甲板加强校核；未含船体运动加速度（海况版另算）与疲劳谱'},
    summary:{controlCase:ctrl.swl_t+'t@'+ctrl.radius_m+'m',maxUtil:+f(ctrl.maxUtil,3),
      ropeSF:+f(rope.safety,2),luffingTmax_kN:Math.round(luffThrust),
      overturn_kNm:Math.round(maxOverturn.overturn_kNm),pass:passN,fail:failN}
  };

  return {p:p,secCount:secCount,chart:chart,phi:phi,bvPhi:bvPhi,allow:allow,secs:secs,caseResults:caseResults,
    ctrl:ctrl,maxOverturn:maxOverturn,maxSwl:maxSwl,rope:rope,luffCtrl:luffCtrl,cyl:cyl,
    chapters:chapters,appendix:appendix,passN:passN,failN:failN,model:model,
    kn:kn,tele:tele,stowed:st,luffThrust:luffThrust,bookChapters:bookChapters,bookUnused:bookUnused,bookVerdictRows:bookVerdictRows,secGeom:secGeom,daf:dafR,chartDetail:chartDetail,
    hoist:hoistR,cylFull:cylF,slewFull:slewF,powerPump:pp,stowedFull:stowF,
    personnel:pers,constantTension:ct,towerSec:towerSec,boomSec:boomSec,luffCtrlIdx:luffCtrlIdx,stowSupport:stowSup,
    slewBearing:slewSel,eff:eff,seq:seq,sectionSelection:secSelInfo,effBoom:effBoom,
    loadCases:loadCaseList,deckInterface:deckIface,verdictByLc:verdictByLc};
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
    xlRow([xlCell('校核结论'),xlCell(res.passN+' 项安全 / '+res.failN+' 项不安全')]),
    xlRow([xlCell('免责声明'),xlCell('初步核算辅助，不替代有限元分析、详细图纸、持证工程师校核与船级社送审。规范只引条款号，模板默认值须按图纸与厂家资料核对。')])
  ];
  sheets.push({name:'封面',rows:cover,widths:[110,260,110,220]});
  var paramRows=[xlRow([xlCell('参数','hdr'),xlCell('值','hdr')])];
  var effN1=effectiveSections(p),act1={};
  sectionFields(effN1).forEach(function(fl){act1[fl[0]]=1;});
  var allSec1={};sectionFields(8).forEach(function(fl){allSec1[fl[0]]=1;});
  var xlsSecMap={};
  if(res.sectionSelection&&res.sectionSelection.applied){
    xlsSecMap={boomB:res.effBoom.b,boomH:res.effBoom.h,boomTfTop:res.effBoom.tfTop,
      boomTfBot:res.effBoom.tfBot,boomTw:res.effBoom.tw};
    res.sectionSelection.result.sections.forEach(function(x){
      if(!x)return;var kk=secKeys(x.index);
      xlsSecMap[kk.ix]=+(x.Ix_mm4/1e9).toFixed(4);xlsSecMap[kk.z]=x.Z_mm;
      if(kk.add)xlsSecMap[kk.add]=0;
      if(p.craneType!=='knuckle')xlsSecMap[kk.self]=+x.selfMomentAtRmax_kNm.toFixed(1);
    });
  }
  Object.keys(DEFAULTS).forEach(function(k){
    if(allSec1[k]&&!act1[k])return;
    paramRows.push(xlRow([xlCell(LABELS[k]||k),
      xlCell(xlsSecMap[k]!=null?xlsSecMap[k]:p[k])])); });
  sheets.push({name:'参数',rows:paramRows,widths:[200,420]});
  // 传统版式：按章拆表（1/2 章同表），列=编号/项目/符号或公式/数值/单位/结论
  var groups=[],byName={};
  (res.bookChapters||[]).forEach(function(ch){
    if(!byName[ch.sheet]){byName[ch.sheet]={name:ch.sheet,rows:[
      xlRow([xlCell('编号','hdr'),xlCell('项目','hdr'),xlCell('符号或公式','hdr'),
        xlCell('数值','hdr'),xlCell('单位','hdr'),xlCell('结论','hdr')])],
      widths:[70,190,330,130,80,90]};groups.push(byName[ch.sheet]);}
    var sh=byName[ch.sheet];
    sh.rows.push(xlRow([xlCell(ch.no,'chap'),xlCell(ch.title,'chap')]));
    ch.blocks.forEach(function(b){
      if(b.type==='heading')sh.rows.push(xlRow([xlCell(b.no,b.red?'headRed':'sub'),xlCell(b.title,b.red?'headRed':'sub')]));
      else if(b.type==='note')sh.rows.push(xlRow([xlCell('说明','note'),xlCell(b.text,'note')]));
      else if(b.type==='fig')sh.rows.push(xlRow([xlCell('图','note'),xlCell(b.title,'note'),
        xlCell('示意图见网页版计算书预览（Excel 未内嵌图片）','note')]));
      else if(b.type==='rows')b.rows.forEach(function(r){
        sh.rows.push(xlRow([xlCell(r.no),xlCell(r.item),xlCell(r.formula),
          xlCell(r.result,r.key?'key':'res'),xlCell(r.unit),
          xlCell(r.verdict,r.pass===false?'fail':(r.pass===true?'ok':null))]));
      });
    });
  });
  groups.forEach(function(g){sheets.push(g);});
  var ap=[xlRow([xlCell('附录','title')]),xlRow([xlCell('附录A 多工况载荷表逐行结果','title')]),
    xlRow([xlCell('工况','hdr'),xlCell('控制截面','hdr'),xlCell('最大利用率','hdr'),
      xlCell('倾覆力矩 kN·m','hdr'),xlCell('单栓载荷 kN','hdr'),xlCell('结论','hdr')])];
  res.appendix.loadRows.forEach(function(r){
    ap.push(xlRow([xlCell(r.case),xlCell(r.ctrlSection),xlCell(+f(r.util,3)),
      xlCell(Math.round(r.overturn)),xlCell(Math.round(r.bolt)),
      xlCell(r.pass?'安全':'不安全',r.pass?'ok':'fail')]));
  });
  ap.push(xlRow([xlCell('附录B 校核结论汇总（按载荷组合工况分组）','title')]),
    xlRow([xlCell('工况','hdr'),xlCell('安全项数','hdr'),xlCell('不安全项数','hdr')]));
  (res.appendix.verdictByLc||[]).forEach(function(g){
    ap.push(xlRow([xlCell(g.id+' '+g.name),xlCell(g.pass),xlCell(g.fail)]));});
  ap.push(xlRow([xlCell('甲板接口载荷（第9.5节，原点回转中心法兰面，θ0/90°）','title')]),
    xlRow([xlCell('工况','hdr'),xlCell('Fz kN','hdr'),xlCell('Fx θ0/θ90 kN','hdr'),
      xlCell('Fy θ0/θ90 kN','hdr'),xlCell('Mx θ0/θ90 kN·m','hdr'),xlCell('My θ0/θ90 kN·m','hdr'),xlCell('Mz kN·m','hdr')]));
  (res.appendix.deckInterface||[]).forEach(function(x){
    ap.push(xlRow([xlCell(x.id+' '+x.name),xlCell(Math.round(x.Fz_kN)),
      xlCell(Math.round(x.Fx0_kN)+'/'+Math.round(x.Fx90_kN)),
      xlCell(Math.round(x.Fy0_kN)+'/'+Math.round(x.Fy90_kN)),
      xlCell(Math.round(x.Mx0_kNm)+'/'+Math.round(x.Mx90_kNm)),
      xlCell(Math.round(x.My0_kNm)+'/'+Math.round(x.My90_kNm)),
      xlCell(Math.round(x.Mz_kNm))]));});
  ap.push(xlRow([xlCell('安全项数'),xlCell(res.passN),xlCell('不安全项数'),xlCell(res.failN)]),
    xlRow([xlCell('附录C 规范出处（只引条款号）','title')]),
    xlRow([xlCell('规范','hdr'),xlCell('名称','hdr'),xlCell('本计算书用途','hdr')]));
  res.appendix.norms.forEach(function(n){ ap.push(xlRow([xlCell(n[0]),xlCell(n[1]),xlCell(n[2])])); });
  ap.push(xlRow([xlCell('附录C-2 逐章规范对应表（只引条款号与系数）','title')]),
    xlRow([xlCell('章/校核项','hdr'),xlCell('BV NR526 R05 2026-01','hdr'),xlCell('CCS 起重设备2007(+2016)','hdr'),
      xlCell('CCS 材料与焊接2025','hdr'),xlCell('采用值','hdr'),xlCell('一致性','hdr')]));
  (res.appendix.normMap||[]).forEach(function(n){ ap.push(xlRow(n.map(function(c){return xlCell(c)}))); });
  ap.push(xlRow([xlCell('附录D 待确认清单','title')]));
  res.appendix.pending.forEach(function(t,i){ ap.push(xlRow([xlCell(i+1),xlCell(t)])); });
  sheets.push({name:'附录',rows:ap,widths:[150,150,110,130,110,110]});

  var xml='<?xml version="1.0" encoding="UTF-8"?>\n<?mso-application progid="Excel.Sheet"?>\n'
    +'<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" '
    +'xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">'
    +'<Styles>'
    +'<Style ss:ID="title"><Font ss:Bold="1" ss:Size="15" ss:Color="#14532D"/></Style>'
    +'<Style ss:ID="hdr"><Font ss:Bold="1" ss:Color="#14532D"/><Interior ss:Color="#E3EFE6" ss:Pattern="Solid"/></Style>'
    +'<Style ss:ID="ok"><Font ss:Bold="1" ss:Color="#137333"/></Style>'
    +'<Style ss:ID="fail"><Font ss:Bold="1" ss:Color="#B3261E"/></Style>'
    +'<Style ss:ID="res"><Interior ss:Color="#D9D9D9" ss:Pattern="Solid"/><Alignment ss:Horizontal="Right"/></Style>'
    +'<Style ss:ID="key"><Font ss:Bold="1" ss:Color="#C00000"/><Interior ss:Color="#D9D9D9" ss:Pattern="Solid"/><Alignment ss:Horizontal="Right"/></Style>'
    +'<Style ss:ID="chap"><Font ss:Bold="1" ss:Size="13" ss:Color="#FFFFFF"/><Interior ss:Color="#166534" ss:Pattern="Solid"/></Style>'
    +'<Style ss:ID="sub"><Font ss:Bold="1"/><Interior ss:Color="#DCE8DE" ss:Pattern="Solid"/></Style>'
    +'<Style ss:ID="headRed"><Font ss:Bold="1" ss:Size="12" ss:Color="#C00000"/><Interior ss:Color="#F2F2F2" ss:Pattern="Solid"/></Style>'
    +'<Style ss:ID="note"><Interior ss:Color="#F2F2F2" ss:Pattern="Solid"/></Style>'
    +'</Styles>';
  sheets.forEach(function(s){
    xml+='<Worksheet ss:Name="'+xmlEsc(s.name)+'"><Table>'
      +s.widths.map(function(w){return '<Column ss:Width="'+w+'"/>'}).join('')
      +s.rows.join('')+'</Table></Worksheet>';
  });
  return xml+'</Workbook>';
}

// ---------- 真 .xlsx 组装（活公式引用参数表） ----------
var XLSX_LIB=(typeof module==='object'&&module.exports)?require('./xlsx.js')
  :(typeof window!=='undefined'?window.HGDSJXlsx:null);
function buildXlsxBook(p,res,dateStr){
  var params=[];
  var effN=effectiveSections(p),actSec={};
  sectionFields(effN).forEach(function(fl){actSec[fl[0]]=1;});
  var allSec={};sectionFields(8).forEach(function(fl){allSec[fl[0]]=1;});
  Object.keys(DEFAULTS).forEach(function(k){
    if(k==='loadChart')return;
    if(allSec[k]&&!actSec[k])return; // 只生成当前节数的每节参数行
    var label=LABELS[k]||k,unit='';
    var m=label.match(/[（(]([^）)]*)[）)]\s*$/);
    if(m&&/[a-zA-Z°²³⁴/]/.test(m[1])&&m[1].length<=12){unit=m[1];label=label.slice(0,m.index).trim();}
    var v=p[k];
    if(typeof v==='boolean')v=v?1:0;
    var effMap={raceDia:res.eff.raceDia,boltN:res.eff.boltN,boltD:res.eff.boltD,
      boltCircle:res.eff.boltCircle,ringTeeth:res.eff.ringTeeth,
      gearForceAllow:res.eff.gearForceAllow,boltStressArea:res.eff.boltStressArea};
    var synced=res.slewBearing.selected&&p.slewSync&&effMap[k]!=null&&effMap[k]!==v;
    if(effMap[k]!=null&&res.slewBearing.selected&&p.slewSync)v=effMap[k];
    var secSynced=false;
    if(res.sectionSelection&&res.sectionSelection.applied){
      var secMap={boomB:res.effBoom.b,boomH:res.effBoom.h,boomTfTop:res.effBoom.tfTop,
        boomTfBot:res.effBoom.tfBot,boomTw:res.effBoom.tw};
      res.sectionSelection.result.sections.forEach(function(x){
        if(!x)return;var kk=secKeys(x.index);
        secMap[kk.ix]=+(x.Ix_mm4/1e9).toFixed(4);secMap[kk.z]=x.Z_mm;
        if(kk.add)secMap[kk.add]=0;
        if(p.craneType!=='knuckle')secMap[kk.self]=+x.selfMomentAtRmax_kNm.toFixed(1);
      });
      if(secMap[k]!=null&&secMap[k]!==v){v=secMap[k];secSynced=true;}
    }
    var NONNEG_XL={extraWeight:1,hs:1,add1:1,add2:1,add3:1,add4:1,add5:1,add6:1,add7:1,root1:1,root2:1,root3:1,root4:1,root5:1,root6:1,root7:1,luffManualT:1,heel:1,trim:1,stowAVert:1,stowAHoriz:1,stowTilt:1,rootMain:1,alphaMin:1};
    var ANY_XL={rodPerp:1,baseX:1,baseY:1,jibAng:1};
    params.push({key:k,label:label+' ['+k+']',value:v,unit:unit,
      allowZero:!!NONNEG_XL[k],allowAny:!!ANY_XL[k],
      note:k==='boomSections'?'总节数含主臂；Excel内改节数不增减行，改节数须回网页重新生成'
        :(secSynced?'同步自臂架截面选型，改载荷/约束回网页重选'
        :(synced?'同步自所选回转支承，改载荷回网页重选'
        :(typeof DEFAULTS[k]==='number'?'黄色可改，改后活公式重算':''))),
      gen:typeof DEFAULTS[k]!=='number'});
  });
  params.push({key:'tmaxGen',label:'变幅推力 Tmax 生成值 [tmaxGen]',value:Math.round(res.luffThrust),
    unit:'kN',note:'仰角扫描/手动覆盖生成值，改几何回网页重生成',gen:true});
  params.push({key:'strokeGen',label:'变幅行程生成值 [strokeGen]',value:+res.luffCtrl.stroke_m.toFixed(3),
    unit:'m',note:'生成值',gen:true});
  params.push({key:'alphaGen',label:'控制仰角 [alphaGen]',value:res.luffCtrl.alphaAtMax,
    unit:'°',note:'T(α) 复算用',gen:true});
  params.push({key:'boomLenGen',label:'控制工况臂长 [boomLenGen]',
    value:+res.caseResults[res.luffCtrlIdx].boomLen_m.toFixed(2),
    unit:'m',note:'T(α) 复算用（推力包络工况臂长近似）',gen:true});
  params.push({key:'ctrlSwlGen',label:'推力包络工况 SWL [ctrlSwlGen]',
    value:res.caseResults[res.luffCtrlIdx].swl_t,
    unit:'t',note:'T(α) 复算用',gen:true});
  var selGen=res.slewBearing.selected;
  params.push({key:'bearingModelGen',label:'所选回转支承型号 [bearingModelGen]',
    value:selGen?selGen.bearing.model:'样本库无满足型号，需厂家定制/三排滚柱',
    unit:'',note:'选型生成值，改载荷回网页重选',gen:true});
  params.push({key:'bearingDLGen',label:'所选支承滚道中心径 DL [bearingDLGen]',
    value:selGen?selGen.bearing.DL/1000:1,unit:'m',note:'承载校核活公式引用',gen:true});
  params.push({key:'bearingC0aGen',label:'所选支承额定静载荷 C0a [bearingC0aGen]',
    value:selGen?selGen.bearing.C0a:1,unit:'kN',note:'承载校核活公式引用',gen:true});
  params.push({key:'bearingMarginGen',label:'选型最小裕量 [bearingMarginGen]',
    value:selGen?+Math.min(selGen.marginBearing,selGen.marginGear).toFixed(1):-999,
    unit:'%',note:'生成值，改载荷回网页重选',gen:true});
  if(res.sectionSelection){
    res.sectionSelection.result.sections.forEach(function(x){
      if(!x)return;
      params.push({key:'secSelGen'+x.index,
        label:x.name+'选型截面 b×h/tf/tw [secSelGen'+x.index+']',
        value:x.b_mm+'×'+x.h_mm+' / tf'+x.tf_mm+' / tw'+x.tw_mm,unit:'mm',
        note:'选型生成值（利用率 '+x.util.toFixed(3)+'，钢重 '+Math.round(x.weight_kg)
          +'kg），改载荷/约束回网页重选',gen:true});
      params.push({key:'secSelUtilGen'+x.index,
        label:x.name+'选型利用率 [secSelUtilGen'+x.index+']',
        value:+x.util.toFixed(3),unit:'—',
        note:'目标 ≤'+num(p.secTargetUtil,0.85)+'；生成值，改参数回网页重选',gen:true});
    });
    if(!res.sectionSelection.result.ok)
      params.push({key:'secSelGenFail',label:'截面选型无解 [secSelGenFail]',
        value:res.sectionSelection.result.message,unit:'',
        note:res.sectionSelection.result.failures.map(function(fl){
          return fl.name+fl.constraint+'：'+fl.suggestion;}).join('；'),gen:true});
  }
  var ifaceById={};(res.deckInterface||[]).forEach(function(x){ifaceById[x.id]=x;});
  params.push({key:'ifaceTestFzGen',label:'接口试验工况 Fz 生成值 [ifaceTestFzGen]',
    value:ifaceById.LC4?+ifaceById.LC4.Fz_kN.toFixed(1):0,unit:'kN',
    note:'第9.5节活公式引用，改载荷表回网页重生成',gen:true});
  params.push({key:'ifaceTestMGen',label:'接口试验工况倾覆力矩生成值 [ifaceTestMGen]',
    value:ifaceById.LC4?+ifaceById.LC4.My0_kNm.toFixed(1):0,unit:'kN·m',note:'生成值',gen:true});
  params.push({key:'ifaceStowFzGen',label:'接口搁置工况 Fz 生成值 [ifaceStowFzGen]',
    value:ifaceById.LC3?+ifaceById.LC3.Fz_kN.toFixed(1):0,unit:'kN',note:'生成值',gen:true});
  params.push({key:'ifaceStowMGen',label:'接口搁置工况倾覆力矩生成值 [ifaceStowMGen]',
    value:ifaceById.LC3?+ifaceById.LC3.Mx0_kNm.toFixed(1):0,unit:'kN·m',note:'生成值',gen:true});
  params.push({key:'rMaxGen',label:'载荷表最大半径 [rMaxGen]',
    value:Math.max.apply(null,res.chart.map(function(c){return c.radius_m})),
    unit:'m',note:'自重弯矩缩放用',gen:true});
  return XLSX_LIB.buildXlsx({
    meta:{model:p.model,craneTypeName:TYPE_NAMES[p.craneType]||p.craneType,project:p.project,
      docNo:p.docNo,version:p.version,date:dateStr,author:p.author,checker:p.checker,
      approver:p.approver,controlCase:res.ctrl.swl_t+'t @ '+res.ctrl.radius_m+'m（'+res.ctrl.ctrlSection
        +'，利用率 '+f(res.ctrl.maxUtil,2)+'）',
      summaryText:res.passN+' 项安全 / '+res.failN+' 项不安全',passN:res.passN,failN:res.failN},
    params:params,chart:res.chart,chapters:res.chapters,bookChapters:res.bookChapters,
    appendixRows:res.appendix.loadRows,norms:res.appendix.norms,normMap:res.appendix.normMap,pending:res.appendix.pending,
    verdictByLc:res.appendix.verdictByLc,deckInterface:res.appendix.deckInterface,loadCases:res.appendix.loadCases});
}

// ---------- Node 导出（自检用） ----------
if(typeof module==='object' && module.exports){
  module.exports={DEFAULTS:DEFAULTS,compute:compute,buildExcel:buildExcel,parseChart:parseChart,
    parseChartStrict:parseChartStrict,validateParams:validateParams,validateWarnings:validateWarnings,
    normalizeParams:normalizeParams,effectiveSections:effectiveSections,sectionFields:sectionFields,
    buildXlsxBook:buildXlsxBook,LABELS:LABELS,SLEW_CATALOG:SLEW_CATALOG,
    SLEW_CATALOG_013:SLEW_CATALOG_013,SLEW_CATALOG_011:SLEW_CATALOG_011,slewCatalogFor:slewCatalogFor,
    selectSlewBearing:selectSlewBearing,slewBearingCheck:slewBearingCheck,slewBearingByModel:slewBearingByModel,
    parsePlateSeries:parsePlateSeries};
  return;
}

// ---------- 浏览器界面 ----------
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
var valueCache={};
function fieldHtml(f){
  var key=f[0],label=f[1],type=f[2];
  var v=valueCache[key]!=null?valueCache[key]:DEFAULTS[key];
  if(type.indexOf('select:')===0){
    var opts=type.slice(7).split(',').map(function(o){
      var kv=o.split('=');return '<option value="'+kv[0]+'"'+(kv[0]===v?' selected':'')+'>'+kv[1]+'</option>';
    }).join('');
    return '<label class="f">'+label+'<select id="p_'+key+'" data-key="'+key+'">'+opts+'</select></label>';
  }
  if(type==='checkbox')
    return '<label class="f">'+label+'<input id="p_'+key+'" data-key="'+key+'" type="checkbox"'+(v?' checked':'')+'></label>';
  if(type==='textarea')
    return '<label class="f">'+label+'<textarea id="p_'+key+'" data-key="'+key+'">'+esc(v)+'</textarea></label>';
  if(type==='text')
    return '<label class="f">'+label+'<input id="p_'+key+'" data-key="'+key+'" type="text" value="'+esc(v)+'"></label>';
  var extra=key==='boomSections'?' min="2" max="8" step="1"':' step="any"';
  return '<label class="f">'+label+'<input id="p_'+key+'" data-key="'+key+'" type="number"'+extra+' value="'+v+'"></label>';
}
function fillFields(){
  $('fProject').innerHTML=F_PROJECT.map(fieldHtml).join('');
  $('fPerf').innerHTML=F_PERF.map(fieldHtml).join('');
  $('fCond').innerHTML=F_COND.map(fieldHtml).join('');
  $('fChecks').innerHTML=F_CHECKS.map(function(c){
    return '<label><input type="checkbox" id="p_'+c[0]+'" data-key="'+c[0]+'"'+(DEFAULTS[c[0]]?' checked':'')+'>'+c[1]+'</label>';
  }).join('');
  $('fCommon').innerHTML=F_COMMON.map(fieldHtml).join('');
  renderSlewModelOptions();
  renderSectionFields();
  $('fAdv').innerHTML=F_ADV.map(function(g){
    return '<h3>'+g[0]+'</h3><div class="grid">'+g[1].map(fieldHtml).join('')
      +'</div><p class="note">'+g[2]+'</p>';
  }).join('');
}
function cacheDomValues(){
  document.querySelectorAll('[data-key]').forEach(function(el){
    valueCache[el.getAttribute('data-key')]=el.type==='checkbox'?el.checked:el.value;
  });
}
function renderSlewModelOptions(){
  var sel=$('p_slewBearingModel'); if(!sel)return;
  var gt=(valueCache.slewGearType||DEFAULTS.slewGearType);
  var cur=valueCache.slewBearingModel||DEFAULTS.slewBearingModel;
  var list=slewCatalogFor(gt);
  if(!list.some(function(b){return b.model===cur;}))
    cur=(list.filter(function(b){return b.DL===2000&&b.ball===60;})[0]||list[0]).model;
  sel.innerHTML=list.map(function(b){
    return '<option value="'+b.model+'"'+(b.model===cur?' selected':'')+'>'+b.model+' DL'+b.DL+'</option>';
  }).join('');
  sel.value=cur; valueCache.slewBearingModel=cur;
}
function renderSectionFields(){
  cacheDomValues();
  var type=valueCache.craneType||DEFAULTS.craneType;
  var n=effectiveSections({craneType:type,boomSections:valueCache.boomSections});
  var tele=isTeleType(type);
  var bs=$('p_boomSections');
  if(bs){bs.disabled=!tele;bs.title=tele?'总节数含主臂，默认4':'直臂/折臂机型不适用伸缩节数';}
  var box=$('fSections'); if(!box)return;
  var title=tele?('各节臂参数（总节数 '+n+' 节含主臂，伸缩 '+(n-1)+' 节；模板值须按图纸核对）')
    :(type==='straight'?'主臂参数（直臂机型，伸缩节数不适用）':'各节臂模板参数（折臂机型，伸缩节数不适用；前臂取伸二截面）');
  box.innerHTML='<h3>'+title+'</h3><div class="grid">'
    +sectionFields(n).map(fieldHtml).join('')+'</div>'
    +'<p class="note">每节长度两种方式（常用参数里选）：自定义逐节填，或推荐长度按 (最大半径+0.6)/(节数−(节数−1)×搭接比) 自动算各节等长。每节 Ix/Zmax 可按图纸自定义填写，强度按你给的 Ix 算（W=Ix/Zmax 自动联动，截面图与计算书同步显示）；翼缘加厚会在自定义 Ix 基础上按比例增益，不想计加厚就把加厚填 0。改总节数后各节参数行自动增减；新增节按截面逐节递减给模板默认值，减少节数时已填值保留、加回来恢复。'
    +'小半径工况只校核根部半径+2m 以内的节（未伸出节不参与），推广到任意节数。</p>';
}
function collectRaw(){
  var p={};
  Object.keys(DEFAULTS).forEach(function(k){
    var el=$('p_'+k);
    if(!el){ p[k]=valueCache[k]!=null?valueCache[k]:DEFAULTS[k]; return; }
    if(el.type==='checkbox') p[k]=el.checked;
    else p[k]=el.value;
  });
  return p;
}
function collect(){
  var raw=collectRaw(),p={};
  Object.keys(DEFAULTS).forEach(function(k){
    p[k]=typeof DEFAULTS[k]==='number'?num(raw[k],DEFAULTS[k]):raw[k];
  });
  return p;
}
function showErrors(errors){
  var box=$('errBox');
  document.querySelectorAll('.invalid').forEach(function(el){el.classList.remove('invalid');});
  if(!errors.length){box.style.display='none';box.innerHTML='';return;}
  errors.forEach(function(e){var el=$('p_'+e.key);if(el)el.classList.add('invalid');});
  box.style.display='block';
  box.innerHTML='<strong>参数校验未通过（'+errors.length+' 项），修正后自动重算；校验未通过不生成 Excel：</strong><ul>'
    +errors.map(function(e){return '<li>'+esc(e.msg)+'</li>';}).join('')+'</ul>';
}
function applyParams(pIn){
  var p=normalizeParams(pIn); // 旧版 JSON 无 boomSections 时默认4节
  Object.keys(DEFAULTS).forEach(function(k){ valueCache[k]=p[k]; });
  Object.keys(DEFAULTS).forEach(function(k){
    var el=$('p_'+k); if(!el) return;
    if(el.type==='checkbox') el.checked=!!p[k]; else el.value=p[k];
  });
  renderSlewModelOptions();
  renderSectionFields();
}
var lastRes=null,lastP=null;
function metric(k,v,bad){
  return '<div class="metric"><div class="k">'+k+'</div><div class="v'+(bad?' bad':'')+'">'+v+'</div></div>';
}
function renderSummary(p,res){
  $('metrics').innerHTML=
    metric('额定 SWL / 半径',p.swl+'t @ '+p.swlRadius+'m')
    +(isTeleType(p.craneType)?metric('伸缩臂总节数（含主臂）',res.secCount+' 节（伸缩 '+(res.secCount-1)+' 节）'):'')
    +metric('控制工况',res.ctrl.swl_t+'t @ '+res.ctrl.radius_m+'m')
    +metric('最大利用率（'+res.ctrl.ctrlSection+'）',f(res.ctrl.maxUtil,2),res.ctrl.maxUtil>1)
    +metric('变幅缸最大推力'+(num(p.luffManualT)>0?'（手动覆盖）':''),f(res.luffThrust,0)+' kN')
    +metric('最大倾覆力矩',f(res.maxOverturn.overturn_kNm,0)+' kN·m')
    +metric('甲板接口倾覆力矩（LC2 My）',f(res.deckInterface[1].My0_kNm,0)+' kN·m')
    +metric('回转支承选型',res.slewBearing.selected?res.slewBearing.selected.bearing.model:'无满足型号',
      !res.slewBearing.selected||!res.slewBearing.selected.pass)
    +metric('臂架截面选型'+(res.sectionSelection.applied?'（已同步计算）':'（预览）'),
      res.sectionSelection.result.ok
        ?res.sectionSelection.result.sections.filter(function(x){return !!x;})
          .map(function(x){return x.b_mm+'×'+x.h_mm;}).join(' / ')
        :'无解',!res.sectionSelection.result.ok)
    +metric('钢丝绳安全系数（要求 ≥'+num(p.ropeSfReq)+'）',f(res.rope.safety,2),res.rope.safety<num(p.ropeSfReq))
    +metric('设计动载系数 φ',f(res.phi,2))
    +metric('校核结论',res.passN+' 安全 / '+res.failN+' 不安全',res.failN>0);
  var vl=$('verdictLine');
  if(res.failN===0){ vl.className='ok';
    vl.textContent='✓ 全部校核项安全（初步核算，送审前须按图纸与厂家资料复核模板参数）。';
  }else{ vl.className='bad';
    vl.textContent='✗ 有 '+res.failN+' 项不安全（预览中红色标出），请调整参数或加强结构后重算。';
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
  // 最长工况臂架按节分段标注（节界按根部半径占工况半径比例）
  var seg='';
  if(isTeleType(p.craneType)&&res.secs.length>1){
    var lc=res.caseResults.reduce(function(a,c){return c.radius_m>a.radius_m?c:a;},res.caseResults[0]);
    var cosL=Math.min(0.98,Math.max(0.1,(lc.radius_m-0.4)/lc.boomLen_m));
    var sinL=Math.sqrt(1-cosL*cosL);
    res.secs.forEach(function(sec,i){
      var fr=Math.min(1,Math.max(0,sec.root/lc.radius_m));
      var bx=ox+(0.4+lc.boomLen_m*cosL*fr)*s, by=oy-(3.6+lc.boomLen_m*sinL*fr)*s;
      seg+='<line x1="'+(bx-5)+'" y1="'+(by+8)+'" x2="'+(bx+5)+'" y2="'+(by-8)+'" stroke="#111827" stroke-width="2"/>'
        +'<text x="'+(bx+7)+'" y="'+(by+16)+'" font-size="11" fill="#111827">'+sec.name+'</text>';
    });
    seg+='<text x="'+(ox+10)+'" y="24" font-size="13" fill="#111827" font-weight="600">伸缩臂总节数 '+res.secCount+' 节（含主臂）</text>';
  }
  $('gaSvg').innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="侧视总布置示意">'
    +'<rect x="'+(ox-1.0*s)+'" y="'+(oy-2.6*s)+'" width="'+2.0*s+'" height="'+2.6*s+'" fill="#e3efe6" stroke="#14532d" stroke-width="2"/>'
    +'<line x1="16" y1="'+oy+'" x2="'+(W-16)+'" y2="'+oy+'" stroke="#44564c" stroke-width="2"/>'+g
    +'<text x="'+(ox-30)+'" y="'+(oy+16)+'" font-size="12" fill="#44564c">回转中心</text>'
    +'<text x="'+(ox-1.0*s)+'" y="'+(oy-2.8*s)+'" font-size="12" fill="#44564c">基柱 Ø'+num(p.pedestalDia)+' · 支承滚道 Ø'+res.eff.raceDia+'</text>'+seg+'</svg>';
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
function svgWrap(inner,label){
  return '<svg viewBox="0 0 920 300" role="img" aria-label="'+label+'">'+inner+'</svg>';
}
function renderFigures(p,res){
  var g='#166534',ink='#44564c';
  // 图1 起升机构
  $('fig1').innerHTML=svgWrap(
    '<circle cx="180" cy="200" r="62" fill="#e3efe6" stroke="'+g+'" stroke-width="3"/>'
    +'<circle cx="180" cy="200" r="40" fill="none" stroke="'+g+'" stroke-dasharray="5"/>'
    +'<text x="120" y="285" font-size="13" fill="'+ink+'">卷筒 Ø'+num(p.drumDia)+' · '+num(p.layers)+'层 · 绳槽长 '+f(res.rope.grooveLength_mm,0)+'mm</text>'
    +'<line x1="215" y1="150" x2="640" y2="70" stroke="'+ink+'" stroke-width="2"/>'
    +'<circle cx="660" cy="66" r="30" fill="#e3efe6" stroke="'+g+'" stroke-width="3"/>'
    +'<text x="600" y="30" font-size="13" fill="'+ink+'">滑轮 Ø'+num(p.sheaveDia)+'（最小 '+f(res.hoist.minSheaveDia_mm,0)+'）</text>'
    +'<line x1="690" y1="66" x2="690" y2="210" stroke="'+ink+'" stroke-width="2"/>'
    +'<rect x="668" y="210" width="44" height="30" fill="'+g+'"/>'
    +'<text x="620" y="268" font-size="13" fill="'+ink+'">吊钩 '+num(p.hook)+'t · 绳 Ø'+num(p.ropeDia)+' · 倍率 '+num(p.falls)+'</text>'
    +'<text x="330" y="120" font-size="14" fill="'+g+'" font-weight="600">Smax '+f(res.rope.Smax_kN,0)+' kN · 安全系数 '+f(res.rope.safety,2)+'</text>'
    +'<text x="330" y="145" font-size="13" fill="'+ink+'">卷筒扭矩 '+f(res.rope.drumTorque_kNm,1)+' kN·m · 马达 '+f(res.hoist.motorDisp_cm3,0)+' cm³/rev</text>',
    '起升机构示意');
  // 图3 油缸受力
  $('fig3').innerHTML=svgWrap(
    '<rect x="140" y="110" width="360" height="80" rx="10" fill="#e3efe6" stroke="'+g+'" stroke-width="3"/>'
    +'<rect x="500" y="138" width="240" height="24" fill="#b9c8be" stroke="'+ink+'"/>'
    +'<circle cx="140" cy="150" r="12" fill="#fff" stroke="'+ink+'" stroke-width="3"/>'
    +'<circle cx="760" cy="150" r="12" fill="#fff" stroke="'+ink+'" stroke-width="3"/>'
    +'<line x1="90" y1="150" x2="140" y2="150" stroke="#b3261e" stroke-width="4"/>'
    +'<polygon points="140,142 140,158 158,150" fill="#b3261e"/>'
    +'<line x1="760" y1="150" x2="830" y2="150" stroke="#b3261e" stroke-width="4"/>'
    +'<polygon points="760,142 760,158 742,150" fill="#b3261e"/>'
    +'<text x="300" y="90" font-size="14" fill="'+g+'" font-weight="600">变幅缸 ×'+num(p.cylCount)+' 缸径 Ø'+num(p.bore)+' 杆径 Ø'+num(p.rod)+'</text>'
    +'<text x="300" y="235" font-size="13" fill="'+ink+'">推力 '+f(res.luffThrust,0)+' kN · 工作压力 '+f(res.cyl.pressure_MPa,1)+' MPa · 行程 '+f(res.luffCtrl.stroke_m,2)+' m</text>'
    +'<text x="300" y="260" font-size="13" fill="'+ink+'">活塞杆屈曲安全系数 '+f(res.cyl.bucklingSF,2)+' · 伸/缩流量 '+f(res.cylFull.flowExtend_Lmin,0)+'/'+f(res.cylFull.flowRetract_Lmin,0)+' L/min</text>',
    '油缸受力示意');
  // 图4 倾覆力矩柱（载荷曲线在 curveSvg，合并展示）
  var maxM=Math.max.apply(null,res.caseResults.map(function(c){return c.overturn_kNm}));
  var bars=res.caseResults.map(function(c,i){
    var x=140+i*240,h=180*c.overturn_kNm/maxM;
    return '<rect x="'+x+'" y="'+(240-h)+'" width="110" height="'+h+'" fill="'+(c===res.maxOverturn?'#b45309':g)+'"/>'
      +'<text x="'+x+'" y="'+(228-h)+'" font-size="13" fill="'+ink+'">'+f(c.overturn_kNm,0)+' kN·m</text>'
      +'<text x="'+x+'" y="262" font-size="13" fill="'+ink+'">'+c.swl_t+'t @ '+c.radius_m+'m</text>';
  }).join('');
  $('fig4').innerHTML=svgWrap('<line x1="80" y1="240" x2="880" y2="240" stroke="'+ink+'"/>'+bars
    +'<text x="80" y="30" font-size="13" fill="'+ink+'">各工况倾覆力矩（橙色为最大）· 支承当量 M′ 见计算书</text>',
    '载荷与倾覆力矩示意');
  // 图5 截面剖面（主臂箱型 + 各节嵌套轮廓按 Zmax 缩放）
  var bw=Math.min(320,num(p.boomB)*0.45),bh=Math.min(230,num(p.boomH)*0.25);
  var tfT=Math.max(4,num(p.boomTfTop)*0.25),tfB=Math.max(4,num(p.boomTfBot)*0.25),tw2=Math.max(4,num(p.boomTw)*0.45);
  var x0=300,y0=35;
  var nested=res.secs.map(function(sec,i){
    if(i===0)return '';
    var sc=sec.Z/res.secs[0].Z, w2=bw*sc, h2=bh*sc;
    var nx=x0+(bw-w2)/2, ny=y0+bh-h2;
    return '<rect x="'+nx+'" y="'+ny+'" width="'+w2+'" height="'+h2+'" fill="none" stroke="#b45309" stroke-width="1.5" stroke-dasharray="5"/>'
      +'<text x="'+(nx+w2+6)+'" y="'+(ny+12)+'" font-size="11" fill="#b45309">'+sec.name+' Z'+sec.Z+'</text>';
  }).join('');
  $('fig5').innerHTML=svgWrap(
    '<rect x="'+x0+'" y="'+y0+'" width="'+bw+'" height="'+tfT+'" fill="'+g+'"/>'
    +'<rect x="'+x0+'" y="'+(y0+bh-tfB)+'" width="'+bw+'" height="'+tfB+'" fill="'+g+'"/>'
    +'<rect x="'+x0+'" y="'+y0+'" width="'+tw2+'" height="'+bh+'" fill="#7fb08c"/>'
    +'<rect x="'+(x0+bw-tw2)+'" y="'+y0+'" width="'+tw2+'" height="'+bh+'" fill="#7fb08c"/>'
    +nested
    +'<line x1="'+(x0-30)+'" y1="'+(y0+bh-res.boomSec.yc_mm*0.25)+'" x2="'+(x0+bw+30)+'" y2="'+(y0+bh-res.boomSec.yc_mm*0.25)+'" stroke="#b45309" stroke-dasharray="6"/>'
    +'<text x="'+(x0+bw+40)+'" y="'+(y0+bh-res.boomSec.yc_mm*0.25)+'" font-size="13" fill="#b45309">形心轴</text>'
    +'<text x="'+x0+'" y="'+(y0+bh+28)+'" font-size="13" fill="'+ink+'">主臂箱 '+num(p.boomB)+'×'+num(p.boomH)+' 翼缘 '+num(p.boomTfTop)+'/'+num(p.boomTfBot)+' 腹板 '+num(p.boomTw)
    +(isTeleType(p.craneType)?' · 共 '+res.secCount+' 节（含主臂），虚线为各伸缩节嵌套轮廓':'')+'</text>'
    +'<text x="'+x0+'" y="'+(y0+bh+52)+'" font-size="13" fill="'+ink+'">A='+f(res.boomSec.A_mm2/100,0)+'cm² I='+f(res.boomSec.I_mm4/1e9,2)+'×10⁹mm⁴ Wmin='+f(res.boomSec.Wmin_mm3/1e6,2)+'×10⁶mm³</text>',
    '截面剖面示意');
  // 图6 搁置状态
  $('fig6').innerHTML=svgWrap(
    '<rect x="120" y="120" width="90" height="130" fill="#e3efe6" stroke="'+g+'" stroke-width="2"/>'
    +'<line x1="165" y1="120" x2="760" y2="95" stroke="'+g+'" stroke-width="10" stroke-linecap="round"/>'
    +'<line x1="620" y1="100" x2="620" y2="250" stroke="'+ink+'" stroke-width="5"/>'
    +'<rect x="580" y="250" width="80" height="14" fill="'+ink+'"/>'
    +'<line x1="40" y1="250" x2="880" y2="250" stroke="'+ink+'" stroke-width="2"/>'
    +[0,1,2].map(function(i){return '<line x1="820" y1="'+(50+i*35)+'" x2="740" y2="'+(50+i*35)+'" stroke="#1d4ed8" stroke-width="2"/>'
      +'<polygon points="740,'+(44+i*35)+' 740,'+(56+i*35)+' 726,'+(50+i*35)+'" fill="#1d4ed8"/>';}).join('')
    +'<text x="726" y="36" font-size="13" fill="#1d4ed8">搁置风 '+num(p.stowWind)+' m/s</text>'
    +'<text x="120" y="285" font-size="13" fill="'+ink+'">搁置支座反力 '+f(res.stowSupport.reaction_kN,0)+' kN</text>'
    +'<text x="330" y="285" font-size="13" fill="'+ink+'">风压 q='+f(res.stowed.q_Pa,0)+' Pa · 风力 '+f(res.stowed.windForce_kN,0)+' kN · 倾斜 '+num(p.stowTilt)+'°</text>',
    '搁置状态示意');
}
function bookTable(rows){
  return '<table class="booktable"><tr><th class="c-no">编号</th><th>项目</th><th>符号或公式</th>'
    +'<th class="c-res">数值</th><th class="c-unit">单位</th><th class="c-verd">结论</th></tr>'
    +rows.map(function(r){
      var cls=r.pass===false?'bad':(r.pass===true?'ok':'info');
      return '<tr><td class="c-no">'+esc(r.no||'')+'</td><td>'+esc(r.item)+'</td><td>'+esc(r.formula)+'</td>'
        +'<td class="rescell'+(r.key?' key':'')+'">'+esc(r.result)+'</td><td class="c-unit">'+esc(r.unit)
        +'</td><td class="c-verd '+cls+'">'+esc(r.verdict)+'</td></tr>';
    }).join('')+'</table>';
}
function figSectionSvg(p,res,secIdx,useSel){
  var sec=res.secs[secIdx],g=res.secGeom(sec);
  if(useSel&&res.sectionSelection&&res.sectionSelection.result.ok){
    var x=res.sectionSelection.result.sections.filter(function(y){return y&&y.index===secIdx;})[0];
    if(x){sec={name:x.name,Ix:x.Ix_mm4};
      g={b:x.b_mm,h:x.h_mm,tfTop:x.tf_mm,tfBot:x.tf_mm,tw:x.tw_mm,add:0,
        A:x.A_mm2,W:x.W_mm3,selected:true};}
  }
  var W=480,H=370,cx=205,cy=185;
  var sc=Math.min(215/g.h,280/g.b),w=g.b*sc,h=g.h*sc,ch=Math.min(w,h)*0.22;
  var x=cx-w/2,y=cy-h/2;
  var pts=[[x+ch,y],[x+w-ch,y],[x+w,y+ch],[x+w,y+h-ch],[x+w-ch,y+h],[x+ch,y+h],[x,y+h-ch],[x,y+ch]]
    .map(function(q){return q[0].toFixed(0)+','+q[1].toFixed(0)}).join(' ');
  var tfT=Math.max(3,g.tfTop*sc),tfB=Math.max(3,g.tfBot*sc),tw=Math.max(3,g.tw*sc);
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+sec.name+'截面">'
    +'<polygon points="'+pts+'" fill="#eef3f0" stroke="#22302a" stroke-width="2.5"/>'
    +'<rect x="'+(x+ch*0.4)+'" y="'+y+'" width="'+(w-ch*0.8)+'" height="'+tfT+'" fill="#7fb08c"/>'
    +'<rect x="'+(x+ch*0.4)+'" y="'+(y+h-tfB)+'" width="'+(w-ch*0.8)+'" height="'+tfB+'" fill="#7fb08c"/>'
    +'<rect x="'+x+'" y="'+(y+ch*0.4)+'" width="'+tw+'" height="'+(h-ch*0.8)+'" fill="#b9c8be"/>'
    +'<rect x="'+(x+w-tw)+'" y="'+(y+ch*0.4)+'" width="'+tw+'" height="'+(h-ch*0.8)+'" fill="#b9c8be"/>'
    +'<line x1="'+(cx-w/2-26)+'" y1="'+cy+'" x2="'+(cx+w/2+26)+'" y2="'+cy+'" stroke="#b45309" stroke-dasharray="7 4"/>'
    +'<line x1="'+cx+'" y1="'+(cy-h/2-22)+'" x2="'+cx+'" y2="'+(cy+h/2+22)+'" stroke="#b45309" stroke-dasharray="7 4"/>'
    +'<line x1="'+x+'" y1="'+(y+h+18)+'" x2="'+(x+w)+'" y2="'+(y+h+18)+'" stroke="#44564c"/>'
    +'<text x="'+(cx-34)+'" y="'+(y+h+36)+'" font-size="13" fill="#44564c">b = '+g.b+' mm</text>'
    +'<line x1="'+(x+w+20)+'" y1="'+y+'" x2="'+(x+w+20)+'" y2="'+(y+h)+'" stroke="#44564c"/>'
    +'<text x="'+(x+w+26)+'" y="'+(cy+4)+'" font-size="13" fill="#44564c">h = '+g.h+'</text>'
    +'<text x="18" y="26" font-size="14" font-weight="700" fill="#14532d">'+sec.name+'箱型截面（八边形）</text>'
    +'<text x="18" y="48" font-size="12" fill="#44564c">翼缘 '+g.tfTop+'/'+g.tfBot+' · 腹板 '+g.tw
    +(g.add?' · 翼缘向内加厚 '+g.add+'mm':'')+'</text>'
    +'<text x="18" y="'+(H-16)+'" font-size="12" fill="#44564c">Ix = '+f(sec.Ix/1e9,3)
    +'×10⁹mm⁴ · W = '+f(g.W/1e6,3)+'×10⁶mm³</text></svg>';
}
function figBoomSideSvg(p,res,caseIdx){
  var c=res.caseResults[caseIdx],W=920,H=330;
  var s=Math.min(30,740/Math.max(12,c.radius_m+3)),ox=90,oy=280;
  var cosA=Math.min(0.98,Math.max(0.1,(c.radius_m-0.4)/c.boomLen_m));
  var sinA=Math.sqrt(1-cosA*cosA);
  var bx=ox+0.4*s,by=oy-3.6*s,tx=ox+(0.4+c.boomLen_m*cosA)*s,ty=oy-(3.6+c.boomLen_m*sinA)*s;
  var g='<rect x="'+(ox-1.0*s)+'" y="'+(oy-2.6*s)+'" width="'+2.0*s+'" height="'+2.6*s+'" fill="#e3efe6" stroke="#14532d" stroke-width="2"/>'
    +'<line x1="16" y1="'+oy+'" x2="'+(W-16)+'" y2="'+oy+'" stroke="#44564c" stroke-width="2"/>'
    +'<line x1="'+bx+'" y1="'+by+'" x2="'+tx+'" y2="'+ty+'" stroke="#166534" stroke-width="9" stroke-linecap="round" opacity=".85"/>';
  res.secs.forEach(function(sec){
    var fr=Math.min(1,Math.max(0,sec.root/Math.max(c.radius_m,1)));
    var px=bx+(tx-bx)*fr,py=by+(ty-by)*fr;
    g+='<line x1="'+(px-6)+'" y1="'+(py+9)+'" x2="'+(px+6)+'" y2="'+(py-9)+'" stroke="#111827" stroke-width="2"/>'
      +'<text x="'+(px+8)+'" y="'+(py+18)+'" font-size="12" fill="#111827">'+sec.name+'</text>';
  });
  c.sections.forEach(function(r,i){
    var sec=res.secs[r.index];
    var fr=Math.min(0.92,Math.max(0.06,(sec.root+2)/Math.max(c.radius_m,1)));
    var px=bx+(tx-bx)*fr,py=by+(ty-by)*fr;
    g+='<line x1="'+px+'" y1="'+py+'" x2="'+px+'" y2="'+(py+34)+'" stroke="#44564c" stroke-width="2"/>'
      +'<polygon points="'+(px-5)+','+(py+34)+' '+(px+5)+','+(py+34)+' '+px+','+(py+46)+'" fill="#44564c"/>'
      +'<text x="'+(px-16)+'" y="'+(py+62)+'" font-size="11" fill="#44564c">G'+(i+1)+'</text>';
  });
  var hx=ox+c.radius_m*s;
  g+='<line x1="'+tx+'" y1="'+ty+'" x2="'+hx+'" y2="'+ty+'" stroke="#44564c" stroke-dasharray="4"/>'
    +'<line x1="'+hx+'" y1="'+ty+'" x2="'+hx+'" y2="'+(oy-1.5*s)+'" stroke="#b3261e" stroke-width="2.5"/>'
    +'<rect x="'+(hx-16)+'" y="'+(oy-1.5*s)+'" width="32" height="20" fill="#b3261e"/>'
    +'<text x="'+(hx-30)+'" y="'+(oy-1.5*s-10)+'" font-size="13" fill="#b3261e" font-weight="600">Q = '
    +c.swl_t+'t + 钩重</text>'
    +'<line x1="'+ox+'" y1="'+(oy+18)+'" x2="'+hx+'" y2="'+(oy+18)+'" stroke="#44564c"/>'
    +'<text x="'+((ox+hx)/2-40)+'" y="'+(oy+36)+'" font-size="13" fill="#44564c">工作半径 R = '+c.radius_m+' m</text>'
    +'<text x="18" y="26" font-size="13" fill="#44564c">臂架侧视图 · '+c.swl_t+'t @ '+c.radius_m
    +'m · 控制截面 '+c.ctrlSection+'（利用率 '+f(c.maxUtil,2)+'）</text>';
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="臂架侧视图">'+g+'</svg>';
}
function figLuffGeoSvg(p,res){
  var W=720,H=360,ox=190,oy=270,s=34;
  var a=res.luffCtrl.alphaAtMax*Math.PI/180;
  var Ax=num(p.rodAlong)*Math.cos(a)-num(p.rodPerp)*Math.sin(a);
  var Ay=num(p.rodAlong)*Math.sin(a)+num(p.rodPerp)*Math.cos(a);
  var tipX=11*Math.cos(a),tipY=11*Math.sin(a);
  function X(v){return ox+v*s} function Y(v){return oy-v*s}
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="变幅几何">'
    +'<line x1="30" y1="'+oy+'" x2="'+(W-30)+'" y2="'+oy+'" stroke="#44564c" stroke-width="2"/>'
    +'<line x1="'+ox+'" y1="'+oy+'" x2="'+X(tipX)+'" y2="'+Y(tipY)+'" stroke="#166534" stroke-width="8" stroke-linecap="round"/>'
    +'<line x1="'+X(num(p.baseX))+'" y1="'+Y(num(p.baseY))+'" x2="'+X(Ax)+'" y2="'+Y(Ay)+'" stroke="#b45309" stroke-width="6"/>'
    +'<circle cx="'+ox+'" cy="'+oy+'" r="7" fill="#fff" stroke="#111827" stroke-width="3"/>'
    +'<circle cx="'+X(Ax)+'" cy="'+Y(Ay)+'" r="6" fill="#fff" stroke="#b45309" stroke-width="3"/>'
    +'<circle cx="'+X(num(p.baseX))+'" cy="'+Y(num(p.baseY))+'" r="6" fill="#fff" stroke="#b45309" stroke-width="3"/>'
    +'<text x="'+(ox-24)+'" y="'+(oy+22)+'" font-size="14">O 臂架铰点</text>'
    +'<text x="'+(X(Ax)+10)+'" y="'+Y(Ay)+'" font-size="14" fill="#b45309">A 缸杆铰点（d='+num(p.rodAlong)+'m）</text>'
    +'<text x="'+(X(num(p.baseX))+10)+'" y="'+(Y(num(p.baseY))+18)+'" font-size="14" fill="#b45309">B 缸筒铰点</text>'
    +'<text x="30" y="30" font-size="13" fill="#44564c">α = '+res.luffCtrl.alphaAtMax+'° · Tmax = '
    +f(res.luffThrust,0)+' kN · a='+f(Math.abs(num(p.baseX)),2)+' b='+f(Math.abs(num(p.baseY)),2)
    +' c='+f(Math.abs(num(p.rodPerp)),2)+' d='+num(p.rodAlong)+' m</text></svg>';
}
function figSimpleSvg(p,res,kind){
  var g='#166534',ink='#44564c';
  if(kind==='interfaceCoord')return svgWrap(
    '<circle cx="300" cy="150" r="85" fill="#eef3f0" stroke="#22302a" stroke-width="3"/>'
    +'<circle cx="300" cy="150" r="62" fill="#fff" stroke="#44564c" stroke-dasharray="5 4"/>'
    +'<line x1="300" y1="150" x2="470" y2="150" stroke="#b3261e" stroke-width="3"/>'
    +'<polygon points="470,142 470,158 492,150" fill="#b3261e"/>'
    +'<line x1="300" y1="150" x2="300" y2="30" stroke="#1d4ed8" stroke-width="3"/>'
    +'<polygon points="292,30 308,30 300,10" fill="#1d4ed8"/>'
    +'<text x="500" y="146" font-size="15" fill="#b3261e" font-weight="600">+X 臂架 θ=0°</text>'
    +'<text x="500" y="170" font-size="13" fill="'+ink+'">My='+f(res.deckInterface[1].My0_kNm,0)+' kN·m · Fx='+f(res.deckInterface[1].Fx0_kN,0)+' kN</text>'
    +'<text x="318" y="40" font-size="15" fill="#1d4ed8" font-weight="600">+Y 臂架 θ=90°</text>'
    +'<text x="318" y="64" font-size="13" fill="'+ink+'">Mx='+f(res.deckInterface[1].Mx90_kNm,0)+' kN·m</text>'
    +'<circle cx="300" cy="150" r="7" fill="#111827"/>'
    +'<text x="150" y="275" font-size="13" fill="'+ink+'">原点：回转中心法兰面 · Z 向上（Fz='
    +f(res.deckInterface[1].Fz_kN,0)+' kN 向下作用于甲板）· Mz='+f(res.deckInterface[1].Mz_kNm,0)+' kN·m</text>'
    +'<text x="560" y="110" font-size="13" fill="'+ink+'">基座 Ø'+num(p.pedestalDia)+' · 支承滚道 Ø'+res.eff.raceDia+'</text>',
    '甲板接口坐标系');
  if(kind==='cylForce')return svgWrap(
    '<rect x="140" y="110" width="360" height="80" rx="10" fill="#e3efe6" stroke="'+g+'" stroke-width="3"/>'
    +'<rect x="500" y="138" width="240" height="24" fill="#b9c8be" stroke="'+ink+'"/>'
    +'<circle cx="140" cy="150" r="12" fill="#fff" stroke="'+ink+'" stroke-width="3"/>'
    +'<circle cx="760" cy="150" r="12" fill="#fff" stroke="'+ink+'" stroke-width="3"/>'
    +'<line x1="80" y1="150" x2="140" y2="150" stroke="#b3261e" stroke-width="4"/>'
    +'<line x1="760" y1="150" x2="840" y2="150" stroke="#b3261e" stroke-width="4"/>'
    +'<text x="300" y="90" font-size="14" fill="'+g+'" font-weight="600">变幅缸 ×'+num(p.cylCount)
    +' Ø'+num(p.bore)+' / 杆 Ø'+num(p.rod)+'</text>'
    +'<text x="280" y="240" font-size="13" fill="'+ink+'">Tmax '+f(res.luffThrust,0)+' kN · 压力 '
    +f(res.cyl.pressure_MPa,1)+' MPa · 屈曲安全系数 '+f(res.cyl.bucklingSF,2)+'</text>','油缸受力');
  if(kind==='pedestal')return '<svg viewBox="0 0 520 300" role="img" aria-label="基柱截面">'
    +'<circle cx="220" cy="145" r="105" fill="#eef3f0" stroke="#22302a" stroke-width="3"/>'
    +'<circle cx="220" cy="145" r="'+(105*(num(p.pedestalDia)-2*num(p.pedestalWall))/num(p.pedestalDia))+'" fill="#fff" stroke="#44564c" stroke-width="2"/>'
    +'<line x1="115" y1="145" x2="325" y2="145" stroke="#b45309" stroke-dasharray="7 4"/>'
    +'<text x="150" y="278" font-size="13" fill="'+ink+'">基柱筒体 Ø'+num(p.pedestalDia)+' × t'+num(p.pedestalWall)+'</text>'
    +'<text x="345" y="140" font-size="13" fill="'+ink+'">M = '+f(res.maxOverturn.overturn_kNm,0)+' kN·m</text>'
    +'<text x="345" y="164" font-size="13" fill="'+ink+'">V = '+f(res.maxOverturn.vertical_kN,0)+' kN</text></svg>';
  if(kind==='earPin')return svgWrap(
    '<rect x="300" y="50" width="34" height="200" fill="#b9c8be" stroke="'+ink+'"/>'
    +'<rect x="430" y="50" width="34" height="200" fill="#b9c8be" stroke="'+ink+'"/>'
    +'<rect x="334" y="70" width="96" height="160" fill="#e3efe6" stroke="'+g+'" stroke-width="2"/>'
    +'<circle cx="382" cy="150" r="42" fill="#fff" stroke="#111827" stroke-width="3"/>'
    +'<circle cx="382" cy="150" r="6" fill="#111827"/>'
    +'<line x1="382" y1="20" x2="382" y2="104" stroke="#b3261e" stroke-width="4"/>'
    +'<polygon points="372,104 392,104 382,122" fill="#b3261e"/>'
    +'<text x="400" y="36" font-size="14" fill="#b3261e" font-weight="600">F = '+f(res.luffThrust,0)+' kN</text>'
    +'<text x="240" y="285" font-size="13" fill="'+ink+'">耳板 ×'+num(p.pinPlanes)+' 剪面 · 销 Ø'+num(p.pinD)
    +' · 单板厚 '+num(p.pinThick)+'mm</text>','耳板与销轴');
  // stowed
  return svgWrap(
    '<rect x="120" y="120" width="90" height="130" fill="#e3efe6" stroke="'+g+'" stroke-width="2"/>'
    +'<line x1="165" y1="120" x2="760" y2="95" stroke="'+g+'" stroke-width="10" stroke-linecap="round"/>'
    +'<line x1="620" y1="100" x2="620" y2="250" stroke="'+ink+'" stroke-width="5"/>'
    +'<rect x="580" y="250" width="80" height="14" fill="'+ink+'"/>'
    +'<line x1="40" y1="250" x2="880" y2="250" stroke="'+ink+'" stroke-width="2"/>'
    +[0,1,2].map(function(i){return '<line x1="820" y1="'+(50+i*35)+'" x2="740" y2="'+(50+i*35)+'" stroke="#1d4ed8" stroke-width="2"/>'
      +'<polygon points="740,'+(44+i*35)+' 740,'+(56+i*35)+' 726,'+(50+i*35)+'" fill="#1d4ed8"/>';}).join('')
    +'<text x="700" y="36" font-size="13" fill="#1d4ed8">搁置风 '+num(p.stowWind)+' m/s</text>'
    +'<text x="120" y="285" font-size="13" fill="'+ink+'">搁置支座反力 '+f(res.stowSupport.reaction_kN,0)
    +' kN · 风压 q='+f(res.stowed.q_Pa,0)+' Pa · 风力 '+f(res.stowed.windForce_kN,0)+' kN</text>','搁置状态');
}
function figSlewCurveSvg(p,res){
  var sel=res.slewBearing.selected;
  var W=720,H=360,ox=80,oy=310,cw=560,ch=240;
  if(!sel)return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="承载包络">'
    +'<text x="80" y="160" font-size="16" fill="#b3261e" font-weight="700">样本库无满足型号，需厂家定制/三排滚柱</text></svg>';
  var b=sel.bearing,dl=b.DL/1000;
  var mMax=b.C0a*dl/4*1.15, faMax=b.C0a*1.15;
  function X(m){return ox+m/mMax*cw} function Y(fa){return oy-fa/faMax*ch}
  var pts=res.caseResults.map(function(c){
    var chk=slewBearingCheck(b,c.fa_kN,c.fr_kN,c.m_kNm,num(p.slewFs,1.45));
    var fa=chk.method==='I'?chk.faI:chk.faII, m=chk.method==='I'?chk.mI:chk.mII;
    return '<circle cx="'+X(m)+'" cy="'+Y(fa)+'" r="6" fill="#b3261e"/>'
      +'<text x="'+(X(m)+10)+'" y="'+(Y(fa)-6)+'" font-size="12" fill="#b3261e">'
      +c.swl_t+'t@'+c.radius_m+'m</text>';
  }).join('');
  var alt=res.slewBearing.alternative,altLine='';
  if(alt){var ab=alt.bearing,adl=ab.DL/1000;
    altLine='<line x1="'+X(0)+'" y1="'+Y(ab.C0a)+'" x2="'+X(ab.C0a*adl/4)+'" y2="'+Y(0)
      +'" stroke="#9aa79e" stroke-dasharray="6 4"/>'
      +'<text x="'+(X(ab.C0a*adl/4)-150)+'" y="'+(Y(0)-8)+'" font-size="12" fill="#5b6f62">备选 '
      +ab.model+' 包络</text>';}
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="回转支承承载包络与工作点">'
    +'<line x1="'+ox+'" y1="'+oy+'" x2="'+(ox+cw+30)+'" y2="'+oy+'" stroke="#44564c"/>'
    +'<line x1="'+ox+'" y1="'+oy+'" x2="'+ox+'" y2="'+(oy-ch-30)+'" stroke="#44564c"/>'
    +'<polygon points="'+X(0)+','+Y(0)+' '+X(0)+','+Y(b.C0a)+' '+X(b.C0a*dl/4)+','+Y(0)
    +'" fill="#e3efe6" opacity=".8"/>'
    +'<line x1="'+X(0)+'" y1="'+Y(b.C0a)+'" x2="'+X(b.C0a*dl/4)+'" y2="'+Y(0)
    +'" stroke="#166534" stroke-width="2.5"/>'+altLine+pts
    +'<text x="'+(ox+cw-120)+'" y="'+(oy+24)+'" font-size="12" fill="#44564c">M′ (kN·m)</text>'
    +'<text x="'+(ox-8)+'" y="'+(oy-ch-38)+'" font-size="12" fill="#44564c">Fa′ (kN)</text>'
    +'<text x="'+(ox+10)+'" y="'+(Y(b.C0a)-8)+'" font-size="13" fill="#14532d" font-weight="600">'
    +b.model+' C0a='+b.C0a+'kN，M0=C0a·DL/4='+f(b.C0a*dl/4,0)+'kN·m（线性包络近似）</text>'
    +'<text x="'+(ox+10)+'" y="'+(oy+24)+'" font-size="12" fill="#44564c">红点=各工况当量工作点（法Ⅰ/Ⅱ取小），须在包络内</text></svg>';
}
function renderSlewCard(p,res){
  var box=$('slewCard'); if(!box)return;
  var sel=res.slewBearing.selected,alt=res.slewBearing.alternative;
  if(!sel){
    box.innerHTML='<div class="slewcard bad"><strong>回转支承选型：样本库无满足型号，需厂家定制/三排滚柱</strong>'
      +'<p class="note">当前载荷当量 Fa′/M′ 或齿轮圆周力超过样本库最大型号 '+(p.slewGearType==='011'?'011':'013')+'.75.3150，未硬选。'
      +'请减小载荷/倾覆力矩，或按厂家定制/三排滚柱式另行选型。</p></div>';
    return;
  }
  var b=sel.bearing;
  box.innerHTML='<div class="slewcard'+(sel.pass?'':' bad')+'"><strong>回转支承选型（'
    +(p.slewBearingMode==='manual'?'手动指定':'按载荷自动选型')+'）：'+b.model+'</strong>'
    +(sel.pass?'':' <span class="bad">不满足承载/齿轮校核，请换大一号或改自动选型</span>')
    +'<div class="slewgrid">'
    +'<span>滚道 DL '+b.DL+' · 外径 '+b.D+' · 内径 '+b.d+' · 高 '+b.H+' mm</span>'
    +'<span>安装孔 '+b.n+'×Ø'+b.hole+'（M'+b.bolt+'），节圆 D1 '+b.D1+' / D2 '+b.D2+'</span>'
    +'<span>齿轮 m'+b.m+'×Z'+b.z+'，节圆 Ø'+(b.m*b.z)+'，圆周力 '+f(sel.gearForce_kN,0)
    +' / 调质许用 '+b.gearT+' kN</span>'
    +'<span>C0a '+b.C0a+' kN · 重量 '+b.weight+' kg</span>'
    +'<span>滚道裕量 '+f(sel.marginBearing,1)+'% · 齿轮裕量 '+f(sel.marginGear,1)+'%</span>'
    +'<span>备选大一号 '+(alt?alt.bearing.model+'（滚道裕量 '+f(alt.marginBearing,1)
      +'%、齿轮裕量 '+f(alt.marginGear,1)+'%）':'—（已最大）')+'</span>'
    +'</div><p class="note">样本数据为公开标准尺寸（01 系列 '+(p.slewGearType||'013')+' '
    +(p.slewGearType==='011'?'外齿':'内齿')+'，DL800~3150 共 '
    +slewCatalogFor(p.slewGearType).length+' 个型号），订货以厂家样本/承载曲线确认为准；'
    +(p.slewSync?'第6章齿轮与第11章螺栓已同步引用所选支承，关同步开关可用填入参数覆盖。'
      :'同步已关：第6/11章用填入参数。')+'</p></div>';
}
function renderSecCard(p,res){
  var box=$('secCard'); if(!box)return;
  var info=res.sectionSelection,result=info.result;
  if(!result.ok){
    box.innerHTML='<div class="slewcard bad"><strong>臂架截面选型：无解（不硬凑尺寸）</strong>'
      +'<ul>'+result.failures.map(function(fl){
        return '<li>'+esc(fl.name)+'：'+esc(fl.constraint)+'卡住——'+esc(fl.detail)
          +'。建议：'+esc(fl.suggestion)+'。</li>';}).join('')+'</ul>'
      +'<p class="note">约束在高级参数 11 组调整（目标利用率/宽高比/板厚系列/截面高上限/间隙/搭接比例等）。'
      +(info.mode==='auto'?'当前自动模式无解，强度计算暂按手动模板截面，请调整约束或载荷。':'')+'</p></div>';
    return;
  }
  box.innerHTML='<div class="slewcard"><strong>臂架截面选型（'
    +(info.applied?'自动模式，已同步强度计算':'手动模式预览，未改变计算结论')+'）</strong>'
    +'<div class="slewgrid">'
    +result.sections.filter(function(x){return !!x;}).map(function(x){
      return '<span>'+esc(x.name)+' <strong>'+x.b_mm+'×'+x.h_mm+'</strong> 翼缘 tf'+x.tf_mm
        +' 腹板/斜板 tw'+x.tw_mm+' · 利用率 '+f(x.util,2)+'（'+esc(x.ctrlLabel)+'）'
        +(x.sliderPressure_MPa!=null?' · 滑块比压 '+f(x.sliderPressure_MPa,1)+'MPa':'')
        +' · 钢重 '+f(x.weight_kg,0)+'kg</span>';
    }).join('')
    +'</div><p class="note">目标利用率≤'+num(p.secTargetUtil,0.85)+'，板厚取标准规格，'
    +'套叠单边间隙 '+num(p.secGap,30)+'mm，节长 '+f(info.sectionLength_m,2)+'m，搭接 '
    +f(info.overlap_m,2)+'m，总钢重 '+f(result.totalWeight_kg,0)+'kg（不含附件）。'
    +'初步选型未含侧向稳定/扭转/焊缝/疲劳，定版须图纸与 FEA 复核；约束在高级参数 11 组。</p>'
    +(info.applied?'':'<button id="btnApplySec" type="button">应用选型结果到各节参数（转手动，可再改）</button>')
    +'</div>';
}
function bookFigHtml(p,res,b){
  var inner='';
  if(b.fig==='section')inner=figSectionSvg(p,res,b.data.secIdx,b.data.sel);
  else if(b.fig==='boomSide')inner=figBoomSideSvg(p,res,b.data.caseIdx);
  else if(b.fig==='luffGeo')inner=figLuffGeoSvg(p,res);
  else if(b.fig==='slewCurve')inner=figSlewCurveSvg(p,res);
  else inner=figSimpleSvg(p,res,b.fig);
  return '<figure class="bookfig">'+inner+'<figcaption>'+esc(b.title)+'</figcaption></figure>';
}
function renderBook(p,res){
  var d=new Date(),dateStr=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  var h='<div class="bookcover"><h2>'+esc(p.model)+' '+(TYPE_NAMES[p.craneType]||'')+' 计算书</h2>'
    +'<div class="meta">项目/船名：'+esc(p.project)+' · 编号：'+esc(p.docNo)+' · 版本：'+esc(p.version)+' · 日期：'+dateStr+'</div>'
    +'<div class="meta">编制：'+esc(p.author||'—')+'　校对：'+esc(p.checker||'—')+'　审核：'+esc(p.approver||'—')+'</div>'
    +'<div class="meta">载荷表：'+res.chart.map(function(c){return c.swl_t+'t@'+c.radius_m+'m'}).join(' / ')
    +(isTeleType(p.craneType)?' · 伸缩臂总节数 '+res.secCount+' 节（含主臂）':'')
    +' · '+(p.seaArea==='offshore'?'近海':'港区遮蔽')+' · Hs='+p.hs+'m</div>'
    +'<div class="meta">校核结论：'+res.passN+' 项安全 / '+res.failN+' 项不安全</div></div>'
    +'<div class="toc"><strong>目录</strong><ol>'
    +res.bookChapters.map(function(ch){return '<li>'+esc(ch.no)+' '+esc(ch.title)+'</li>';}).join('')
    +'<li>附录（多工况汇总 / 结论汇总 / 规范出处 / 待确认清单）</li></ol></div>';
  res.bookChapters.forEach(function(ch){
    h+='<div class="chapter"><h3 class="chap-title">'+esc(ch.no)+'　'+esc(ch.title)+'</h3>';
    ch.blocks.forEach(function(b){
      if(b.type==='heading')h+='<h4 class="sec-title'+(b.red?' red':'')+'">'+esc(b.no)+'　'+esc(b.title)+'</h4>';
      else if(b.type==='note')h+='<p class="booknote">'+esc(b.text)+'</p>';
      else if(b.type==='fig')h+=bookFigHtml(p,res,b);
      else if(b.type==='rows')h+=bookTable(b.rows);
    });
    h+='</div>';
  });
  h+='<div class="chapter"><h3 class="chap-title">附录</h3>'
    +'<h4 class="sec-title">附录A　多工况载荷表逐行结果（含绳重 q 修正）</h4>'
    +'<table class="booktable"><tr><th>工况</th><th>控制截面</th><th>最大利用率</th><th>倾覆力矩 (kN·m)</th><th>单栓载荷 (kN)</th>'
    +'<th>q上/q下 (t)</th><th>水下上限 (t)</th><th>有效 K</th><th>载人上限 (t)</th><th>结论</th></tr>'
    +res.appendix.loadRows.map(function(r){
      return '<tr><td>'+r.case+'</td><td>'+r.ctrlSection+'</td><td class="rescell key">'+f(r.util,2)
        +'</td><td class="rescell">'+f(r.overturn,0)+'</td><td class="rescell">'+f(r.bolt,0)
        +'</td><td class="rescell">'+f(r.qUp_t,2)+' / '+f(r.qDown_t,2)+'</td><td class="rescell">'
        +f(r.subseaLimit_t,2)+'</td><td class="rescell">'+f(r.effectiveK,2)+'</td><td class="rescell">'
        +f(r.personnelLimit_t,2)+'</td><td class="c-verd '+(r.pass?'ok':'bad')+'">'
        +(r.pass?'安全':'不安全')+'</td></tr>';
    }).join('')+'</table>'
    +'<h4 class="sec-title">附录B　校核结论汇总（按载荷组合工况分组）</h4>'
    +'<table class="booktable"><tr><th>工况</th><th>安全项数</th><th>不安全项数</th></tr>'
    +(res.appendix.verdictByLc||[]).map(function(g){
      return '<tr><td>'+esc(g.id+' '+g.name)+'</td><td class="rescell">'+g.pass
        +'</td><td class="rescell">'+g.fail+'</td></tr>';}).join('')+'</table>'
    +'<table class="booktable"><tr><th>安全项数</th><th>不安全项数</th><th>总判定</th></tr>'
    +'<tr><td class="rescell">'+res.passN+'</td><td class="rescell">'+res.failN
    +'</td><td class="c-verd '+(res.failN?'bad':'ok')+'">'
    +(res.failN?'不安全（有不安全项，须整改后重算）':'安全（全部安全，初步核算）')+'</td></tr></table>'
    +'<h4 class="sec-title">附录C　规范出处（只引条款号）</h4>'
    +'<table class="booktable"><tr><th>规范</th><th>名称</th><th>本计算书用途</th></tr>'
    +res.appendix.norms.map(function(n){
      return '<tr><td>'+esc(n[0])+'</td><td>'+esc(n[1])+'</td><td>'+esc(n[2])+'</td></tr>';
    }).join('')+'</table>'
    +'<h4 class="sec-title">附录C-2　逐章规范对应表（只引条款号与系数）</h4>'
    +'<table class="booktable"><tr><th>章/校核项</th><th>BV NR526 R05 2026-01</th>'
    +'<th>CCS 起重设备2007(+2016)</th><th>CCS 材料与焊接2025</th><th>采用值</th><th>一致性</th></tr>'
    +(res.appendix.normMap||[]).map(function(n){
      return '<tr>'+n.map(function(c){return '<td>'+esc(c)+'</td>';}).join('')+'</tr>';
    }).join('')+'</table>'
    +'<h4 class="sec-title">附录D　待确认清单</h4><ol>'
    +res.appendix.pending.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ol></div>';
  $('book').innerHTML=h;
}
// 变化高亮：与上次计算对比，变了的结果标黄；改过的输入框标蓝
function snapshotResults(){
  var snap={};
  document.querySelectorAll('#metrics .metric').forEach(function(el){
    var k=el.querySelector('.k'),v=el.querySelector('.v');
    if(k&&v)snap['m:'+k.textContent]=v.textContent;});
  document.querySelectorAll('#book td.rescell').forEach(function(el){
    var tr=el.parentNode,cells=tr?tr.querySelectorAll('td'):[];
    var key='b:'+(cells[0]?cells[0].textContent:'')+'|'+(cells[1]?cells[1].textContent:'');
    snap[key]=el.textContent;});
  ['slewCard','secCard'].forEach(function(id){var el=$(id);
    if(el)snap['c:'+id]=el.textContent.replace(/\s+/g,' ');});
  return snap;
}
function highlightChanges(prev){
  var snap=snapshotResults();
  window.__hgdsjSnap=snap;
  // 输入框：与默认值不同标蓝
  document.querySelectorAll('[data-key]').forEach(function(el){
    var k=el.getAttribute('data-key');
    var def=DEFAULTS[k];
    var cur=el.type==='checkbox'?el.checked:el.value;
    var diff=def!=null&&String(cur)!==String(def);
    el.classList.toggle('modified',!!diff);
  });
  if(!prev)return;
  var nChg=0;
  document.querySelectorAll('#metrics .metric').forEach(function(el){
    var k=el.querySelector('.k'),v=el.querySelector('.v');
    if(k&&v&&prev['m:'+k.textContent]!=null&&prev['m:'+k.textContent]!==v.textContent){
      el.classList.add('chg');nChg++;}});
  document.querySelectorAll('#book td.rescell').forEach(function(el){
    var tr=el.parentNode,cells=tr?tr.querySelectorAll('td'):[];
    var key='b:'+(cells[0]?cells[0].textContent:'')+'|'+(cells[1]?cells[1].textContent:'');
    if(prev[key]!=null&&prev[key]!==el.textContent){el.classList.add('chg');nChg++;}});
  ['slewCard','secCard'].forEach(function(id){var el=$(id);
    if(el&&prev['c:'+id]!=null&&prev['c:'+id]!==snap['c:'+id])el.classList.add('chgcard');
    else if(el)el.classList.remove('chgcard');});
  var lg=$('chgLegend');
  if(lg)lg.textContent=nChg?('本次参数变化影响了 '+nChg+' 处计算结果，已用黄色标出；蓝色边框为已改动的参数。')
    :'本次重算结果无变化；蓝色边框为已改动的参数。';
}
function run(){
  var raw=collectRaw();
  var errors=validateParams(raw);
  var warnings=errors.length?[]:validateWarnings(collect());
  showErrors(errors);
  var wb=$('warnBox');
  if(wb){ if(warnings.length){wb.style.display='block';
      wb.innerHTML='<strong>警告（不拦截计算）：</strong><ul>'
        +warnings.map(function(m){return '<li>'+esc(m)+'</li>';}).join('')+'</ul>';}
    else{wb.style.display='none';wb.innerHTML='';} }
  lastP=collect();
  if(errors.length){
    var vl=$('verdictLine');vl.className='bad';
    vl.textContent='✗ 参数校验未通过 '+errors.length+' 项（见上方红色提示），修正后自动重算。';
    return false;
  }
  lastRes=compute(lastP);
  var prevSnap=window.__hgdsjSnap||null;
  renderSummary(lastP,lastRes);
  renderSlewCard(lastP,lastRes);
  renderSecCard(lastP,lastRes);
  renderGA(lastP,lastRes);
  renderFigures(lastP,lastRes);
  renderBook(lastP,lastRes);
  highlightChanges(prevSnap);
  return true;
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
document.addEventListener('input',function(ev){
  var k=ev.target&&ev.target.getAttribute&&ev.target.getAttribute('data-key');
  if(k==='craneType'||k==='boomSections')renderSectionFields();
  if(k==='slewGearType'){cacheDomValues();renderSlewModelOptions();}
  if(k==='material'){var m=C.MATERIALS[ev.target.value];
    if(m&&m.fy){if($('p_fy'))$('p_fy').value=m.fy;if($('p_rm'))$('p_rm').value=m.rm;}}
  clearTimeout(timer); timer=setTimeout(run,300);
});
document.addEventListener('click',function(ev){
  if(!ev.target||ev.target.id!=='btnApplySec'||!lastRes)return;
  var result=lastRes.sectionSelection.result;
  if(!result.ok)return;
  result.sections.forEach(function(x){
    if(!x)return;var k=secKeys(x.index);
    valueCache[k.ix]=+(x.Ix_mm4/1e9).toFixed(4);valueCache[k.z]=x.Z_mm;
    if(k.add)valueCache[k.add]=0;
    if(lastP.craneType!=='knuckle')valueCache[k.self]=+x.selfMomentAtRmax_kNm.toFixed(1);
  });
  var main=result.sections.filter(function(x){return x&&x.index===0;})[0];
  if(main){valueCache.boomB=main.b_mm;valueCache.boomH=main.h_mm;
    valueCache.boomTfTop=main.tf_mm;valueCache.boomTfBot=main.tf_mm;valueCache.boomTw=main.tw_mm;}
  if(isTeleType(lastP.craneType))valueCache.sliderOverlap=+lastRes.sectionSelection.overlap_m.toFixed(2);
  valueCache.secSelMode='manual';
  Object.keys(valueCache).forEach(function(k){
    var el=$('p_'+k);if(!el)return;
    if(el.type==='checkbox')el.checked=!!valueCache[k];else el.value=valueCache[k];
  });
  renderSectionFields();run();
});
$('btnRefresh').onclick=run;
$('btnPrint').onclick=function(){ if(!run()){alert('参数校验未通过，已在页面标出错误字段，修正后再打印。');return;} window.print(); };
$('btnExcel').onclick=function(){
  if(!run()){alert('参数校验未通过，已在页面标出错误字段，修正后再生成 Excel。');return;}
  var d=new Date(),ds=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  var bytes=buildXlsxBook(lastP,lastRes,ds);
  var a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([bytes],
    {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  a.download='HGDSJ-'+(lastP.model||'crane')+'-计算书-'+todayStr()+'.xlsx';
  a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
};
$('btnModelJson').onclick=function(){ if(!run()){alert('参数校验未通过，修正后再导出建模参数。');return;}
  dl('HGDSJ-'+(lastP.model||'crane')+'-建模参数.json',JSON.stringify(lastRes.model,null,2),'application/json'); };
$('btnModelCsv').onclick=function(){ if(!run()){alert('参数校验未通过，修正后再导出建模参数。');return;}
  var rows=[['item','value']];
  (function walk(o,pre){ Object.keys(o).forEach(function(k){
    var v=o[k];
    if(v&&typeof v==='object') walk(v,pre+k+'.');
    else rows.push([pre+k,String(v).replace(/,/g,';')]);
  }); })(lastRes.model,'');
  dl('HGDSJ-'+(lastP.model||'crane')+'-建模参数.csv',
     rows.map(function(r){return r.join(',')}).join('\n'),'text/csv'); };
$('btnSaveParams').onclick=function(){ if(!run()){alert('参数校验未通过，修正后再保存参数（避免把误填值存成参数文件）。');return;}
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

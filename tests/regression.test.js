// HGDSJ 回归测试：匿名数值算例（node tests/regression.test.js）
'use strict';
var C=require('../js/calc.js'), app=require('../js/app.js');
var n=0,fail=0;
function ok(cond,name){n++;if(!cond){fail++;console.log('FAIL',name);}}
function approx(a,b,tol,name){ok(Math.abs(a-b)<=tol,name+' got='+a+' want~'+b);}

// ---- 计算核心纯函数 ----
var bc=C.boomCase({swl_t:8,hook_t:0.35,radius_m:15,phi:1.33,allow_MPa:231.6,
  sections:[{name:'s',Ix_mm4:1.608e9,Z_mm:362,root_m:8.5,selfMoment_kNm:155}]});
approx(bc[0].W_mm3,4.443e6,2000,'boomCase W');
ok(bc[0].pass===true,'boomCase pass');
var rp=C.rope({phi:1.33,swl_t:15,hook_t:0.35,falls:1,eta:0.98,guides:1,breaking_kN:882,
  drumPitch_mm:760,liftHeight_m:90,drumDia_mm:600,layers:3,ropeDia_mm:32,groovePitch_mm:34});
approx(rp.Smax_kN,204.4,0.5,'rope Smax');approx(rp.safety,4.32,0.01,'rope SF');
approx(rp.drumTorque_kNm,77.7,0.3,'rope drum torque');approx(rp.grooveLength_mm,599,3,'rope groove');
var lf=C.luffing({phi:1.33,swl_t:15,hook_t:0.35,boomLen_m:10.5,boomWeight_kN:115,boomCg_m:4.41,
  rodAlong_m:4.875,rodPerp_m:-0.43,baseX_m:1.543,baseY_m:-1.698,alphaMin:0,alphaMax:71});
approx(lf.Tmax_kN,1222,3,'luffing Tmax');approx(lf.stroke_m,2.62,0.03,'luffing stroke');
ok(lf.alphaAtMax===0,'luffing alpha at max');
var sw=C.slew({phi:1.33,swl_t:8,hook_t:0.35,radius_m:15,selfMoment_kNm:1145,
  craneMass_t:19,boltCount:48,boltCircle_m:1.891});
approx(sw.overturn_kNm,2779,3,'slew overturn');approx(sw.boltLoad_kN,116.9,0.5,'slew bolt');
approx(C.pipeWall({P_MPa:25,D_mm:36,K_MPa:100}).t_mm,5.5,1.2,'pipe wall ballpark');
var cy=C.cylinder({thrust_kN:1222,bore_mm:220,rod_mm:160,count:2,length_mm:4200});
approx(cy.pressure_MPa,16.07,0.05,'cyl pressure');approx(cy.bucklingSF,6.07,0.05,'cyl buckling SF');
var kn=C.knuckle({phi:1.33,swl_t:8,hook_t:0.35,mainLen_m:10,jibLen_m:8,mainAngle_deg:60,
  jibAngle_deg:20,knuckleArm_m:1.2,jibWeight_kN:30,mainWeight_kN:60,
  jibIx_mm4:1.608e9,jibZ_mm:362,mainIx_mm4:4.9e9,mainZ_mm:456});
ok(kn.radius_m>12&&kn.radius_m<13,'knuckle radius');ok(kn.knuckleThrust_kN>700,'knuckle thrust');
approx(C.telescopicCyl({sectionWeight_kN:25,alpha_deg:38,mu:0.1,sliderFriction_kN:8}).thrust_kN,25.4,0.5,'tele cyl');
approx(C.stowed({wind_ms:55,C:1.6,area_m2:40,cgHeight_m:8}).q_Pa,1854,2,'stowed q');
approx(C.offlead({phi:1.33,swl_t:8,hook_t:0.35,angle_deg:3,radius_m:15}).sideForce_kN,5.7,0.2,'offlead');
approx(C.slewEquivalent({vertical_kN:268,overturn_kNm:2779,fs:1.45}).MPrime_kNm,4030,5,'slew equiv M');
ok(C.pin({load_kN:1222,d_mm:175,shearPlanes:2,thickness_mm:40,plates:2}).shear_MPa<30,'pin shear');
ok(C.slider({moment_kNm:863,overlap_m:1.7,length_mm:200,width_mm:180}).pressure_MPa<20,'slider pressure');
approx(C.fleetAngle({drumWidth_mm:500,distance_mm:8000}).angle_deg,1.79,0.02,'fleet angle');
approx(C.testLoad({swl_t:8}).proof_t,10,0.001,'proof 8t');
approx(C.testLoad({swl_t:30}).proof_t,35,0.001,'proof 30t');
approx(C.testLoad({swl_t:60}).proof_t,66,0.001,'proof 60t');
ok(C.plateBuckling({stressRatio:1,t_mm:14,b_mm:450}).sigmaCr_MPa>600,'plate buckling');
// DAF / 专项
var daf=C.daf({alphaUp:1.3,alphaDown:2,psiCZ:1.15,swl_t:3,qUp_t:0.485,qDown_t:0.71});
approx(daf.K,0.65,0.001,'DAF K');approx(daf.bvTotal,1.495,0.001,'DAF bv total');
approx(daf.subseaLimit_t,1.555,0.01,'subsea limit');approx(daf.personnelLimit_t,1.5,0.001,'personnel limit');
var pers=C.personnel({swl_t:3,total_t:0.6,ropeBreak_kN:882,falls:1,eta:0.98,guides:1,phi:1.33,ropeSfReq:4});
ok(pers.passLoad&&pers.passRope,'personnel pass');ok(pers.ropeSfReq===8,'personnel sf req MAX(2x,8)');
ok(!C.personnel({swl_t:3,total_t:2,ropeBreak_kN:882,falls:1,eta:0.98,guides:1,phi:1.33,ropeSfReq:4}).passLoad,'personnel overload fails');
approx(C.constantTension({load_t:2,speed_ms:0.5,eta:0.8}).power_kW,12.26,0.05,'CT power');
// 起升深化
var ho=C.hoist({phi:1.33,swl_t:15,hook_t:0.35,falls:1,eta:0.98,guides:1,ropeBreak_kN:882,
  ropeSfReq:4,diameterRatio:18,ropeDia_mm:32,drumDia_mm:600,layers:3,hoistSpeed_mmin:10,
  gearRatio:80,gearEta:0.95,hoistEta:0.85,motorDp_MPa:25});
approx(ho.Q0_kN,150.6,0.3,'hoist Q0');approx(ho.breakDemand_kN,817,2,'break demand');
ok(ho.minSheaveDia_mm===576,'min sheave dia');approx(ho.drumRpm,4.19,0.02,'drum rpm');
approx(ho.power_kW,29.5,0.2,'hoist power');approx(ho.motorTorque_Nm,1022,5,'hoist motor torque');
approx(ho.motorRpm,335,2,'hoist motor rpm');approx(ho.motorDisp_cm3,279,3,'hoist motor disp');
approx(ho.flow_Lmin,98.5,1,'hoist flow');
// 油缸深化
var cf=C.cylinderFull({thrust_kN:1222,bore_mm:220,rod_mm:160,count:2,designPressure_MPa:25,
  length_mm:4200,stroke_mm:2620,extendTime_s:90,retractTime_s:60});
approx(cf.reqBore_mm,176.4,0.5,'req bore');approx(cf.flowExtend_Lmin,132.8,1,'flow extend');
approx(cf.flowRetract_Lmin,93.8,1,'flow retract');approx(cf.power_kW,39.5,0.5,'cyl power');
// 回转深化
var sf=C.slewFull({slewSpeed_rpm:0.6,windForce_kN:15.7,windRadius_m:10,vertical_kN:268,
  heel_deg:5,cgRadius_m:2,inertia_kgm2:2.2e6,accelTime_s:5,frictionModel:'rolling',muRoll:0.005,
  overturn_kNm:2779,raceDia_mm:2000,reducerRatio:80,ringTeeth:100,pinionTeeth:15,
  driveCount:2,motorDp_MPa:25,brakeRated_Nm:400});
approx(sf.Mfric_kNm,29.1,0.5,'slew friction rolling');approx(sf.Mresist_kNm,260,3,'slew resist');
approx(sf.reducerTorque_kNm,130,2,'reducer torque');approx(sf.gearForce_kN,260,3,'gear force');
approx(sf.brakeSF,2.09,0.05,'brake SF');approx(sf.motorRpm,320,1,'slew motor rpm');
var sf2=C.slewFull({slewSpeed_rpm:0.6,windForce_kN:0,windRadius_m:10,vertical_kN:268,
  heel_deg:0,cgRadius_m:2,inertia_kgm2:0,accelTime_s:5,frictionModel:'simple',muSimple:0.01,
  overturn_kNm:2779,raceDia_mm:2000,reducerRatio:80,ringTeeth:100,pinionTeeth:15,
  driveCount:2,motorDp_MPa:25,brakeRated_Nm:400});
approx(sf2.Mfric_kNm,2.68,0.05,'slew friction simple');
var bp=C.boltPreload({torque_Nm:1700,K:0.2,d_mm:30,stressArea_mm2:561,yield_MPa:900,boltLoad_kN:117});
approx(bp.preload_kN,283,2,'bolt preload');approx(bp.preloadRatio,0.56,0.02,'preload ratio');
approx(bp.separationSF,2.42,0.05,'separation SF');
// 电机泵
var pp=C.powerPump({hoistPower_kW:29.5,cylPower_kW:39.5,slewPower_kW:19.3,kSimulPower:0.75,
  hoistFlow_Lmin:98.5,cylFlow_Lmin:132.8,slewFlow_Lmin:49.9,kSimulFlow:0.8,
  pumpCount:2,pumpDisp_cm3:100,pumpSpeed_rpm:1450,pumpVolEta:0.95,
  hoistDp_MPa:25,cylPressure_MPa:16.1,slewDp_MPa:25});
approx(pp.demandPower_kW,66.2,0.5,'demand power');approx(pp.pumpFlow_Lmin,275.5,1,'pump flow');
ok(pp.demandFlow_Lmin<pp.pumpFlow_Lmin,'flow ok');ok(pp.systemPressure_MPa===25,'system pressure');
// 截面
var box=C.boxSection({b_mm:900,h_mm:900,tfTop_mm:25,tfBot_mm:25,tw_mm:20});
ok(box.A_mm2===79000,'box A');approx(box.Wmin_mm3,2.369e7,1e5,'box W');approx(box.yc_mm,450,0.1,'box yc sym');
var box2=C.boxSection({b_mm:600,h_mm:724,tfTop_mm:10,tfBot_mm:13,tw_mm:8});
ok(box2.yc_mm<362,'box yc offset toward thick flange');ok(box2.Wtop_mm3<box2.Wbot_mm3,'box Wmin top');
var tube=C.tubeSection({D_mm:1800,t_mm:25});
approx(tube.A_mm2,139486,500,'tube A');approx(tube.W_mm3,6.1e7,2e6,'tube W');
var cs=C.combinedStress({N_kN:268,M_kNm:2779,V_kN:5.7,A_mm2:79000,W_mm3:2.369e7,
  shearArea_mm2:34000,allow_MPa:231.6});
approx(cs.sigmaCp_MPa,121,2,'combined sigma');ok(cs.pass,'combined pass');
var col=C.columnBuckling({mu:1,L_mm:6000,r_mm:367,fy_MPa:355,allow_MPa:231.6});
approx(col.lambda,16.3,0.2,'column lambda');ok(col.phi>0.9&&col.phi<=1,'column phi');
var col2=C.columnBuckling({mu:1,L_mm:20000,r_mm:200,fy_MPa:355,allow_MPa:231.6});
ok(col2.phi<col.phi,'slender phi smaller');
approx(C.shellBuckling({D_mm:1800,t_mm:25,knockdown:0.35}).sigmaCr_MPa,1212,10,'shell buckling');
var sh=C.shaftCheck({load_kN:1222,d_mm:220,span_mm:550,plateT_mm:50,plateN:2});
approx(sh.sigma_MPa,161,3,'shaft sigma');approx(sh.bearing_MPa,55.5,1,'shaft bearing');
approx(C.bearingStatic({C0_kN:2500,load_kN:1222}).SF,2.05,0.02,'bearing SF');
// 搁置 III
var st=C.stowedFull({wind_ms:55,C:1.6,area_m2:40,mass_t:24.7,tilt_deg:5,aVert_g:0.3,
  aHoriz_g:0.15,cgHeight_m:8,A_mm2:139486,W_mm3:6.1e7});
approx(st.q_Pa,1854,2,'stowIII q');approx(st.Q_kN,314,2,'stowIII Q');
ok(st.caseA.sec.sigmaCp_MPa<30&&st.caseB.sec.sigmaCp_MPa<30,'stowIII sigma low');
ok(st.caseB.Fy_kN>st.caseA.Fx_kN,'stowIII caseB shear bigger');
var sup=C.stowSupport({boomWeight_kN:115,cgDist_m:12,supportDist_m:18,windMoment_kNm:949,
  pinD_mm:80,pinSpan_mm:300,plateT_mm:25,plateN:2});
approx(sup.reaction_kN,129.4,1,'stow support reaction');ok(sup.pinSigma_MPa<237,'stow pin sigma');
// 逐行 q
var rows=C.chartRows({chart:[{radius_m:5,swl_t:15},{radius_m:22,swl_t:3}],hook_t:0.35,
  ropeKgM:4.5,payoutUp_m:30,payoutDown_m:80,K:0.65});
approx(rows[0].qUp_t,0.485,0.001,'qUp');approx(rows[0].qDown_t,0.71,0.001,'qDown');
ok(rows[0].subseaLimit_t>rows[1].subseaLimit_t,'subsea rows order');
approx(rows[1].personnelLimit_t,1.5,0.001,'personnel row limit');

// ---- 整机 compute（默认 3T22M）----
var r=app.compute(app.DEFAULTS);
approx(r.phi,1.33,0.001,'phi API controls');approx(r.allow,231.6,0.5,'allow');
ok(r.ctrl.swl_t===8&&r.ctrl.radius_m===15,'control case 8t@15m');
approx(r.ctrl.maxUtil,0.838,0.005,'max util 0.838');ok(r.ctrl.maxUtil<=0.88,'util <=0.88');
approx(r.rope.safety,4.32,0.01,'SF 4.32');approx(r.luffCtrl.Tmax_kN,1222,3,'Tmax 1222');
approx(r.luffCtrl.stroke_m,2.62,0.03,'stroke 2.62');
approx(r.maxOverturn.overturn_kNm,2779,3,'overturn 2779');
ok(r.failN===0,'default 0 fail');ok(r.passN>=50,'default pass>=50 got '+r.passN);
['telescopic','knuckle','straight','knuckleTelescopic'].forEach(function(t){
  var rr=app.compute(Object.assign({},app.DEFAULTS,{craneType:t}));
  ok(rr.failN===0,t+' 0 fail (pass '+rr.passN+')');
});
var rs=app.compute(Object.assign({},app.DEFAULTS,{chkPersonnel:true,chkSubsea:true,chkAHC:true}));
ok(rs.failN===0&&rs.passN===r.passN+4,'specials on +4 checks pass');
var bad=app.compute(Object.assign({},app.DEFAULTS,{loadChart:'5,15\n15,8\n22,6'}));
ok(bad.failN>0&&bad.ctrl.maxUtil>1,'overload chart fails honestly');
var man=app.compute(Object.assign({},app.DEFAULTS,{luffManualT:900}));
approx(man.luffThrust,900,0.001,'manual thrust override');
ok(man.cyl.pressure_MPa<r.cyl.pressure_MPa,'manual thrust lowers pressure');
ok(r.appendix.loadRows.length===3,'appendix 3 rows');
ok(r.appendix.pending.length>=8,'pending list');
ok(r.model.summary.pass===r.passN,'model summary pass');
ok(r.chapters.length===3,'3 chapters');
// ---- 校验 ----
function errs(patch){return app.validateParams(Object.assign({},app.DEFAULTS,patch));}
ok(errs({}).length===0,'validate defaults clean');
ok(errs({rod:220}).some(function(e){return e.key==='rod'}),'validate rod<bore');
ok(errs({rMin:25}).length>0,'validate rMin<rMax');
ok(errs({swl:-1}).length>0,'validate positive');
ok(errs({swl:''}).length>0,'validate empty');
ok(errs({eta:1.5}).length>0,'validate eta range');
ok(errs({falls:1.5}).length>0,'validate integer falls');
ok(errs({loadChart:'15,8\n5,15'}).some(function(e){return /递增/.test(e.msg)}),'validate chart radius order');
ok(errs({loadChart:'5,8\n15,15'}).some(function(e){return /SWL/.test(e.msg)}),'validate chart swl order');
ok(errs({loadChart:'abc'}).length>0,'validate chart format');
ok(errs({loadChart:'5,15\n30,3'}).length>0,'validate chart exceeds Rmax');
ok(errs({alphaDown:1.0}).length>0,'validate alphaDown>=alphaUp');
ok(errs({fy:50}).length>0,'validate fy range');
var pc=app.parseChartStrict('5,15\n15，8\n22,3');
ok(pc.rows.length===3&&pc.errors.length===0,'parseChartStrict fullwidth comma');

// ---- 伸缩臂总节数（含主臂，默认4，2~8） ----
ok(app.DEFAULTS.boomSections===4,'boomSections default 4');
ok(app.effectiveSections(app.DEFAULTS)===4,'effectiveSections telescopic 4');
ok(app.effectiveSections(Object.assign({},app.DEFAULTS,{craneType:'straight',boomSections:8}))===1,'straight ignores sections');
ok(app.effectiveSections(Object.assign({},app.DEFAULTS,{craneType:'knuckle',boomSections:8}))===4,'knuckle template 4');
ok(app.effectiveSections(Object.assign({},app.DEFAULTS,{craneType:'knuckleTelescopic',boomSections:6}))===6,'knuckleTelescopic sections');
var r2=app.compute(Object.assign({},app.DEFAULTS,{boomSections:2}));
ok(r2.secCount===2&&r2.secs.length===2&&r2.secs[1].name==='伸一臂','2 sections compute');
ok(r2.model.boomSectionCount===2&&r2.model.boomSections.length===2,'2 sections model');
var r8=app.compute(Object.assign({},app.DEFAULTS,{boomSections:8}));
ok(r8.secCount===8&&r8.secs.length===8&&r8.secs[7].name==='伸七臂','8 sections compute');
ok(r8.failN===0,'8 sections no fail');
ok(r8.model.boomSections.length===8,'8 sections model');
approx(r8.ctrl.maxUtil,0.838,0.002,'8 sections util unchanged');
var r4=app.compute(app.DEFAULTS);
ok(r4.passN===56&&r4.failN===0,'default 4 sections 56/0');
approx(r4.ctrl.maxUtil,0.838,0.002,'default util 0.838');
approx(r4.rope.safety,4.32,0.01,'default rope SF 4.32');
approx(r4.luffCtrl.Tmax_kN,1222,3,'default Tmax 1222');
approx(r4.maxOverturn.overturn_kNm,2779,3,'default overturn 2779');
ok(errs({boomSections:9}).some(function(e){return e.key==='boomSections'}),'validate sections max 8');
ok(errs({boomSections:1}).some(function(e){return e.key==='boomSections'}),'validate sections min 2');
ok(errs({boomSections:2.5}).some(function(e){return e.key==='boomSections'}),'validate sections integer');
ok(app.validateWarnings(Object.assign({},app.DEFAULTS,{ix1:9})).length>0,'section Ix increase warns');
ok(!app.validateWarnings(app.DEFAULTS).some(function(w){return /Ix 大于上一节/.test(w);}),'default no section Ix warning');
ok(app.validateWarnings(app.DEFAULTS).some(function(w){return /直径比/.test(w);}),'default diameter-ratio diff warned (annotate only)');
ok(app.validateWarnings(app.DEFAULTS).some(function(w){return /塔身 Ix/.test(w);}),'default tower Ix/Z mismatch warned');
// 旧版参数 JSON 无节数字段：默认4节不报错
var oldP=Object.assign({},app.DEFAULTS);delete oldP.boomSections;delete oldP.ix4;delete oldP.ix7;
ok(app.validateParams(oldP).length===0,'old JSON validate clean');
ok(app.compute(oldP).secCount===4,'old JSON compute defaults 4');
ok(app.normalizeParams(oldP).boomSections===4,'normalize fills 4');
// 未生效节参数填错不拦截生效计算
ok(errs({boomSections:2,ix7:-1}).length===0,'inactive section not validated');
ok(errs({boomSections:8,ix7:-1}).length>0,'active section validated');

// ---- 传统计算书版式（章节编号/逐工况逐节/结论"安全"） ----
ok(r.bookChapters.length===12,'book 12 chapters');
ok(r.bookChapters.map(function(c){return c.no}).join(',')==='1,2,3,4,5,6,7,8,9,10,11,12','book chapter numbers 1-12');
ok(r.bookChapters[2].title==='臂架强度计算'&&r.bookChapters[11].title.indexOf('搁置')>=0,'book ch3/ch12 titles');
ok(r.bookVerdictRows.length===r.passN+r.failN,'book verdict rows = pass+fail ('+r.bookVerdictRows.length+')');
ok(r.bookUnused.length===0,'book no unused source rows');
ok(r.bookVerdictRows.every(function(x){return x.verdict==='安全'||x.verdict==='不安全'}),'book verdicts 安全/不安全');
var caseHeads=r.bookChapters[2].blocks.filter(function(b){return b.type==='heading'&&b.red});
ok(caseHeads.length===r.chart.length,'book case headings = load chart rows ('+caseHeads.length+')');
ok(caseHeads[0].title.indexOf('起升半径')>=0,'book case heading format');
var secHeads=r.bookChapters[2].blocks.filter(function(b){return b.type==='heading'&&/截面特性/.test(b.title)});
var usedSecs=r.caseResults.reduce(function(a,c){return a+c.sections.length},0);
ok(secHeads.length===usedSecs,'book section subsections = used sections ('+secHeads.length+'='+usedSecs+')');
var figBlocks=[];r.bookChapters.forEach(function(c){c.blocks.forEach(function(b){if(b.type==='fig')figBlocks.push(b.fig)});});
ok(figBlocks.filter(function(x){return x==='section'}).length===usedSecs+r.sectionSelection.result.sections.filter(function(x){return !!x;}).length,'book section figs per used section + selection figs');
ok(figBlocks.filter(function(x){return x==='boomSide'}).length===r.chart.length,'book boom side figs per case');
['luffGeo','cylForce','pedestal','earPin','stowed'].forEach(function(k){
  ok(figBlocks.indexOf(k)>=0,'book fig '+k);});
var keyRows=[];r.bookChapters.forEach(function(c){c.blocks.forEach(function(b){
  if(b.type==='rows')b.rows.forEach(function(x){if(x.key)keyRows.push(x)});});});
ok(keyRows.length>=15,'book key red rows >=15 got '+keyRows.length);
['telescopic','knuckle','straight','knuckleTelescopic'].forEach(function(t){
  var rr=app.compute(Object.assign({},app.DEFAULTS,{craneType:t}));
  ok(rr.bookVerdictRows.length===rr.passN+rr.failN&&rr.bookUnused.length===0,t+' book verdict mapping complete');
});
[2,8].forEach(function(nSec){
  var rr=app.compute(Object.assign({},app.DEFAULTS,{boomSections:nSec}));
  ok(rr.bookVerdictRows.length===rr.passN+rr.failN&&rr.bookUnused.length===0,nSec+' sections book mapping complete');
});
var badBook=app.compute(Object.assign({},app.DEFAULTS,{loadChart:'5,15\n15,8\n22,6'}));
ok(badBook.bookVerdictRows.some(function(x){return x.verdict==='不安全'}),'overload book shows 不安全');

// ---- 规范对应（2026-12-25 四份规范核对） ----
var nm=app.compute(app.DEFAULTS).appendix.normMap;
ok(nm.length>=20,'normMap rows>=20 got '+nm.length);
ok(nm.every(function(r){return r.length===6;}),'normMap 6 cols');
var nmText=nm.map(function(r){return r.join(' ');}).join('\n');
['Ch.2 Sec.2[3.3.1]','Ch.2 Sec.3[2.3.2]','Ch.2 Sec.5[2.1]','Ch.5 Sec.1[11.3]',
 '3.2.4.1','3.2.16.1','3.2.25.1','3.2.11.1','7.4.2','第1篇第3章第3节','第3篇']
 .forEach(function(t){ok(nmText.indexOf(t)>=0,'normMap clause '+t);});
var rrN=app.compute(app.DEFAULTS);ok(rrN.passN===56&&rrN.failN===0,'norm integration verdicts unchanged 56/0');

// ---- 回转支承自动选型（01系列样本库） ----
ok(app.SLEW_CATALOG_013.length>=13&&app.SLEW_CATALOG_011.length>=13,'slew catalog 013/011 >=13 each');
ok(app.DEFAULTS.slewGearType==='013','default gear type 013 internal');
ok(app.SLEW_CATALOG[0].DL===800&&app.SLEW_CATALOG[app.SLEW_CATALOG.length-1].DL===3150,'catalog DL 800~3150');
ok(app.SLEW_CATALOG.every(function(b){return b.C0a>0&&b.n>0&&b.bolt>0&&b.m>0&&b.z>0&&b.gearT>0&&b.weight>0;}),'catalog fields complete');
// 小载荷选小号 / 大载荷选大号（纯选型函数）
var selSmall=app.selectSlewBearing([{fa_kN:100,fr_kN:5,m_kNm:100}],1.45,20,'auto');
ok(selSmall.selected&&selSmall.selected.bearing.model==='013.40.800','small load selects 013.40.800 (default 013)');
var selSmall011=app.selectSlewBearing([{fa_kN:100,fr_kN:5,m_kNm:100}],1.45,20,'auto',null,'011');
ok(selSmall011.selected.bearing.model==='011.40.800','011 gear type selects 011.40.800');
var selBig=app.selectSlewBearing([{fa_kN:800,fr_kN:30,m_kNm:6000}],1.45,400,'auto');
ok(selBig.selected&&selBig.selected.bearing.DL>=2500,'big load selects large DL got '+(selBig.selected&&selBig.selected.bearing.model));
ok(selBig.alternative&&selBig.alternative.bearing.DL>selBig.selected.bearing.DL,'alternative is next size up');
// 超限不硬选
var selOver=app.selectSlewBearing([{fa_kN:3000,fr_kN:200,m_kNm:30000}],1.45,2000,'auto');
ok(selOver.selected===null&&selOver.overLimit===true,'over-limit no forced selection');
ok(/样本库无满足型号，需厂家定制\/三排滚柱/.test(selOver.message),'over-limit message');
// 手动覆盖：指定小号只校核不重选（不满足如实判定）
var selMan=app.selectSlewBearing([{fa_kN:268,fr_kN:17,m_kNm:2779}],1.45,260,'manual','013.45.1600','013');
ok(selMan.selected&&selMan.selected.bearing.model==='013.45.1600'&&selMan.selected.pass===false,'manual 013 override checks only');
var selManBad=app.selectSlewBearing([{fa_kN:100,fr_kN:5,m_kNm:100}],1.45,20,'manual','999.99.9999');
ok(selManBad.selected===null&&selManBad.manualInvalid===true,'manual model not in catalog flagged');
ok(errs({slewBearingMode:'manual',slewBearingModel:'999.99.9999'}).some(function(e){return e.key==='slewBearingModel';}),'validate manual model in catalog');
ok(errs({slewBearingMode:'manual',slewBearingModel:'013.60.2240'}).length===0,'validate manual valid 013 model clean');
ok(errs({slewGearType:'013',slewBearingMode:'manual',slewBearingModel:'011.60.2240'}).some(function(e){return e.key==='slewBearingModel';}),'validate manual model gear-type mismatch');
ok(errs({slewGearType:'999'}).some(function(e){return e.key==='slewGearType';}),'validate gear type value');
// 默认 3T22M 选型结果与裕量（与原 48×M30 口径对照）
var rSel=app.compute(app.DEFAULTS);
ok(rSel.slewBearing.selected&&rSel.slewBearing.selected.bearing.model==='013.60.2000','default selects 013.60.2000');
approx(rSel.slewBearing.selected.marginBearing,29.2,1.5,'default bearing margin ~29%');
approx(rSel.slewBearing.selected.marginGear,10.3,1.5,'default 013 gear margin ~10% (internal pitch dia smaller)');
ok(rSel.slewBearing.alternative.bearing.model==='013.60.2240','default alternative 013.60.2240');
var c40=rSel.slewBearing.candidates.filter(function(c){return c.bearing.model==='013.40.2000';})[0];
ok(c40&&c40.bearingUtil>1&&c40.pass===false,'reference 013.40.2000 insufficient util='+ (c40&&c40.bearingUtil.toFixed(3)));
ok(rSel.eff.boltN===48&&rSel.eff.boltD===30&&Math.abs(rSel.eff.boltCircle-1.891)<1e-9,'default bolts sync 48xM30 D2=1.891');
ok(rSel.eff.raceDia===2000&&rSel.eff.ringTeeth===109&&rSel.eff.gearPitchDia===1744,'default race/internal teeth sync');
approx(rSel.maxOverturn.boltLoad_kN,116.9,0.5,'default bolt load unchanged');
ok(rSel.passN===56&&rSel.failN===0,'selection keeps 56/0');
approx(rSel.ctrl.maxUtil,0.838,0.002,'selection util 0.838 no drift');
approx(rSel.rope.safety,4.32,0.01,'selection rope SF no drift');
approx(rSel.luffCtrl.Tmax_kN,1222,3,'selection Tmax no drift');
approx(rSel.maxOverturn.overturn_kNm,2779,3,'selection overturn no drift');
ok(rSel.model.slew.bearing&&rSel.model.slew.bearing.model==='013.60.2000'&&rSel.model.slew.bearing.gearType==='013'&&rSel.model.slew.bearing.DL_mm===2000,'model export bearing dims');
ok(rSel.caseResults.every(function(c){return c.fa_kN>0&&c.fr_kN>0&&c.m_kNm>0;}),'per-case Fa/Fr/M present');
// 手动指定大一号：同步螺栓/齿数随之变，关同步则用填入值
var rMan=app.compute(Object.assign({},app.DEFAULTS,{slewBearingMode:'manual',slewBearingModel:'013.60.2500'}));
ok(rMan.slewBearing.selected.bearing.model==='013.60.2500'&&rMan.eff.boltN===56&&rMan.eff.ringTeeth===125,'manual 013 2500 syncs bolts/teeth');
var r011=app.compute(Object.assign({},app.DEFAULTS,{slewGearType:'011',slewBearingModel:'011.60.2000'}));
ok(r011.slewBearing.selected.bearing.model==='011.60.2000'&&r011.eff.ringTeeth===139,'switch 011 selects 011.60.2000');
approx(r011.slewBearing.selected.marginGear,29.7,1.5,'011 gear margin ~30%');
var rNoSync=app.compute(Object.assign({},app.DEFAULTS,{slewSync:false,boltN:40,ringTeeth:90}));
ok(rNoSync.eff.boltN===40&&rNoSync.eff.ringTeeth===90,'sync off uses entered params');
// 超限整机：明确提示且判定不安全
var rOver=app.compute(Object.assign({},app.DEFAULTS,{loadChart:'10,200\n30,80',rMax:30,craneMass:150,selfMoment:8000,otherMoment:2000,inertia:2e7}));
ok(rOver.slewBearing.selected===null&&rOver.slewBearing.overLimit,'compute over-limit flagged');
ok(rOver.failN>0,'compute over-limit fails honestly');
ok(rOver.model.slew.bearing.model===null,'model export over-limit null bearing');
// 旧版参数 JSON 无选型字段：默认自动选型
var oldSel=Object.assign({},app.DEFAULTS);delete oldSel.slewBearingMode;delete oldSel.slewBearingModel;delete oldSel.slewSync;
ok(app.validateParams(oldSel).length===0,'old JSON no slew fields validate clean');
ok(app.compute(oldSel).slewBearing.selected.bearing.model==='013.60.2000','old JSON auto-selects 013 default');
var oldMan011=Object.assign({},app.DEFAULTS,{slewBearingMode:'manual',slewBearingModel:'011.60.2240'});delete oldMan011.slewGearType;
ok(app.normalizeParams(oldMan011).slewGearType==='011','old JSON manual 011 keeps gear type');
ok(app.compute(oldMan011).slewBearing.selected.bearing.model==='011.60.2240','old JSON manual 011 preserved');
// 第4章选型小节与承载曲线图
var ch4=rSel.bookChapters[3];
var ch4Text=JSON.stringify(ch4);
ok(ch4Text.indexOf('载荷谱')>=0&&ch4Text.indexOf('013.60.2000')>=0&&ch4Text.indexOf('013.40.2000')>=0,'book ch4 load spectrum + selected + reference model');
ok(ch4.blocks.some(function(b){return b.type==='fig'&&b.fig==='slewCurve';}),'book ch4 capacity curve fig');
ok(rSel.appendix.normMap.some(function(x){return x[0].indexOf('支承自动选型')>=0;}),'normMap slew selection row');

// ---- 全面复查修复（2026-12-25） ----
// 旧版/缺失字段 JSON 校验不误报；枚举与数量级拦截
ok(app.validateParams({}).length===0,'validate empty old JSON clean');
ok(errs({craneType:'foo'}).some(function(e){return e.key==='craneType';}),'validate craneType enum');
ok(errs({material:'X'}).some(function(e){return e.key==='material';}),'validate material enum');
ok(errs({windSpeed:1000}).some(function(e){return e.key==='windSpeed';}),'validate windSpeed range');
ok(errs({allowDiv:0.001}).some(function(e){return e.key==='allowDiv';}),'validate allowDiv range (no fake pass)');
ok(errs({loadChart:'2,15\n22,3'}).some(function(e){return e.key==='loadChart';}),'validate chart radius >= Rmin');
// 手动型号无效 compute 不崩溃、如实不安全
var rBadMan=app.compute(Object.assign({},app.DEFAULTS,{slewBearingMode:'manual',slewBearingModel:'999'}));
ok(rBadMan.slewBearing.manualInvalid&&rBadMan.failN>0,'manual invalid compute no crash');
// 估算 C0a 型号不进自动选型（小载荷也不推荐 013.40.2000）
var rSmall=app.compute(Object.assign({},app.DEFAULTS,{loadChart:'5,2\n10,1',swl:1,selfMoment:50,otherMoment:10,craneMass:5,boomWeight:30}));
ok(!rSmall.slewBearing.selected||!rSmall.slewBearing.selected.bearing.c0aEstimated,'auto selection never recommends estimated-C0a model');
// 选型齿轮裕量与第6章齿轮力一致（同阻力矩口径）
var gearRow=rSel.chapters[0].rows.filter(function(x){return x.item==='齿轮圆周力';})[0];
approx(parseFloat(gearRow.result),rSel.slewBearing.selected.gearForce_kN,1,'selection gear force = ch6 gear force');
// 手动推力覆盖同步摘要/建模参数
var rManualT=app.compute(Object.assign({},app.DEFAULTS,{luffManualT:2000}));
ok(rManualT.luffThrust===2000&&rManualT.model.luffingCylinder.Tmax_kN===2000&&rManualT.model.summary.luffingTmax_kN===2000,'manual thrust syncs model/summary');
// 试验载荷分档（>20t 不再 1.25 倍）
ok(C.testLoad({swl_t:30}).proof_t===35,'proof tier 30t = SWL+5');
// 一致性警告：SWL 与载荷表、电机双填
ok(app.validateWarnings(Object.assign({},app.DEFAULTS,{swl:100})).some(function(w){return /载荷表中无对应工况/.test(w);}),'warn SWL/chart mismatch');
ok(app.validateWarnings(Object.assign({},app.DEFAULTS,{motorKw:100})).some(function(w){return /主电机总功率/.test(w);}),'warn motorKw mismatch');
// 待确认含 013.40.2000 C0a
ok(rSel.appendix.pending.join('').indexOf('013.40.2000')>=0,'pending 013.40.2000 C0a confirm');
// 边界矩阵无 NaN/Infinity（四机型/节数/专项/极小极大）
[['telescopic',4],['knuckle',4],['straight',4],['knuckleTelescopic',2],['telescopic',8]].forEach(function(tc){
  var rr=app.compute(Object.assign({},app.DEFAULTS,{craneType:tc[0],boomSections:tc[1],chkPersonnel:true,chkSubsea:true,chkAHC:true}));
  var txt=JSON.stringify(rr.chapters);
  ok(txt.indexOf('NaN')<0&&txt.indexOf('Infinity')<0,'no NaN/Infinity '+tc[0]+'/'+tc[1]);
});

// ---- 臂架截面自动选型 ----
var oct=C.octBoxSection({b_mm:700,h_mm:912,tf_mm:16,tw_mm:10});
approx(oct.I_mm4/1e9,4.467,0.02,'oct box Ix');approx(oct.W_mm3/1e6,9.80,0.05,'oct box W');
ok(JSON.stringify(app.parsePlateSeries('6,8,10,12'))==='[6,8,10,12]','parse plate series');
var rSec=app.compute(app.DEFAULTS),sel=rSec.sectionSelection;
ok(sel.mode==='manual'&&!sel.applied&&sel.result.ok,'section selection manual preview ok');
ok(rSec.passN===56&&rSec.failN===0,'section preview keeps 56/0');
approx(rSec.ctrl.maxUtil,0.838,0.002,'section preview util no drift');
var selSecs=sel.result.sections;
ok(selSecs.length===4&&selSecs.every(function(x){return x&&x.util<=0.85;}),'default selection util<=0.85 all sections');
ok(selSecs[0].h_mm>=900&&selSecs[0].h_mm<=1150,'default main h 900-1150 got '+selSecs[0].h_mm);
ok(selSecs.every(function(x){return [6,8,10,12,14,16,20,25,30].indexOf(x.tf_mm)>=0
  &&[6,8,10,12,14,16,20,25,30].indexOf(x.tw_mm)>=0&&x.tf_mm>=x.tw_mm;}),'selection plates from standard series');
for(var si2=1;si2<selSecs.length;si2++){
  ok(selSecs[si2].b_mm+60<=selSecs[si2-1].b_mm-2*selSecs[si2-1].tw_mm
    &&selSecs[si2].h_mm+60<=selSecs[si2-1].h_mm-2*selSecs[si2-1].tf_mm,
    'nesting gap section '+si2);
  ok(selSecs[si2].b_mm<selSecs[si2-1].b_mm&&selSecs[si2].h_mm<selSecs[si2-1].h_mm,
    'sections decreasing '+si2);
  ok(selSecs[si2].sliderPressure_MPa<=20,'slider pressure section '+si2);
}
ok(sel.result.totalWeight_kg>3000&&sel.result.totalWeight_kg<7000,'selection total steel weight sane');
ok(rSec.model.sectionSelection.ok&&rSec.model.boomSections[0].b_mm>0
  &&rSec.model.sectionSelection.sections[0].tf_mm===selSecs[0].tf_mm,'model export selection dims');
// 自动模式同步强度计算且达标
var rAuto=app.compute(Object.assign({},app.DEFAULTS,{secSelMode:'auto'}));
ok(rAuto.sectionSelection.applied&&rAuto.failN===0,'auto selection applied 0 fail');
ok(rAuto.ctrl.maxUtil<=0.85,'auto max util<=0.85 got '+rAuto.ctrl.maxUtil);
approx(rAuto.secs[0].Ix,selSecs[0].Ix_mm4,1,'auto main Ix synced');
ok(rAuto.effBoom.b===selSecs[0].b_mm&&rAuto.effBoom.h===selSecs[0].h_mm,'auto effBoom synced');
// 应用选型结果（模拟一键应用写回手动参数）
var appliedP=Object.assign({},app.DEFAULTS);
selSecs.forEach(function(x){var k=['Main','1','2','3'][x.index];
  appliedP['ix'+k]=+(x.Ix_mm4/1e9).toFixed(4);appliedP['z'+k]=x.Z_mm;
  if(x.index>0)appliedP['add'+k]=0;appliedP['self'+k]=+x.selfMomentAtRmax_kNm.toFixed(1);});
var rApplied=app.compute(appliedP);
ok(rApplied.failN===0&&rApplied.ctrl.maxUtil<=0.85,'applied selection util ok');
// 小载荷选小截面、大载荷选大截面
var rSmall=app.compute(Object.assign({},app.DEFAULTS,{loadChart:'5,3\n10,2\n15,1',swl:1,swlRadius:15,rMax:15}));
ok(rSmall.sectionSelection.result.ok
  &&rSmall.sectionSelection.result.sections[0].h_mm<selSecs[0].h_mm,'small load smaller section');
var rBig=app.compute(Object.assign({},app.DEFAULTS,{loadChart:'5,30\n15,16\n22,6',swl:6}));
ok(!rBig.sectionSelection.result.ok||rBig.sectionSelection.result.sections[0].h_mm>selSecs[0].h_mm,
  'big load bigger section or infeasible reported');
// 无解提示不硬凑
var rNo=app.compute(Object.assign({},app.DEFAULTS,{loadChart:'5,60\n15,40\n22,20'}));
ok(!rNo.sectionSelection.result.ok&&rNo.sectionSelection.result.failures.length>0
  &&rNo.sectionSelection.result.failures[0].suggestion.length>0,'infeasible reported with suggestion');
var rNoAuto=app.compute(Object.assign({},app.DEFAULTS,{loadChart:'5,60\n15,40\n22,20',secSelMode:'auto'}));
ok(!rNoAuto.sectionSelection.applied,'infeasible auto falls back to template');
// 校验：板厚系列/宽高比/目标利用率
ok(app.validateParams(Object.assign({},app.DEFAULTS,{secPlateSeries:'abc'})).length>0,'validate plate series');
ok(app.validateParams(Object.assign({},app.DEFAULTS,{secAspectMin:0.95,secAspectMax:0.9})).length>0,'validate aspect range');
ok(app.validateParams(Object.assign({},app.DEFAULTS,{secTargetUtil:1.2})).length>0,'validate target util');
ok(app.validateParams(Object.assign({},app.DEFAULTS,{secSelMode:'auto'})).length===0,'validate auto mode clean');
// 旧 JSON 无选型字段默认手动
var oldSec=Object.assign({},app.DEFAULTS);delete oldSec.secSelMode;delete oldSec.secTargetUtil;
ok(app.compute(oldSec).sectionSelection.mode==='manual','old JSON section mode manual');
// 第3章选型小节
var ch3Text=JSON.stringify(rSec.bookChapters[2]);
ok(ch3Text.indexOf('臂架截面自动选型')>=0&&ch3Text.indexOf(selSecs[0].b_mm+'×'+selSecs[0].h_mm)>=0,
  'book ch3 selection subsection');
ok(rSec.appendix.normMap.some(function(x){return x[0].indexOf('截面自动选型')>=0;}),'normMap section selection row');

// ---- 载荷组合分工况许用 + 甲板接口载荷 ----
var lcs=C.loadCases({fy_MPa:355,beta:1.022,allowDiv:1.5});
approx(lcs[0].allow_MPa,231.6,0.2,'LC1 allow = CCS n1.5 stricter than BV eta0.67');
approx(lcs[1].allow_MPa,261.2,0.2,'LC2 allow CCS n1.33');
approx(lcs[3].allow_MPa,302.1,0.2,'LC4 allow CCS n1.15');
approx(lcs[2].allow_MPa,302.1,0.2,'LC3 allow table value');
approx(lcs[2].adoptedForCheck_MPa,231.6,0.2,'LC3 check keeps LC1 allow (basis unchanged)');
ok(lcs[4].allow_MPa===null,'LC5 special no allow');
var rLC=app.compute(app.DEFAULTS);
ok(rLC.passN===56&&rLC.failN===0,'LC integration verdicts unchanged 56/0');
approx(rLC.ctrl.maxUtil,0.838,0.002,'LC maxUtil unchanged');
ok(rLC.verdictByLc.reduce(function(a,g){return a+g.pass+g.fail;},0)===56,'verdictByLc sums to 56');
ok(rLC.verdictByLc[2].pass===5,'LC3 stowed 5 pass');
var rSp=app.compute(Object.assign({},app.DEFAULTS,{chkPersonnel:true,chkSubsea:true,chkAHC:true}));
ok(rSp.verdictByLc[4].pass===4,'LC5 specials 4 pass when on');
ok(rLC.chapters.reduce(function(a,c){return a.concat(c.rows);},[]).every(function(r){return !!r.lc;}),
  'all rows tagged LC');
var bookTextLC=JSON.stringify(rLC.bookChapters);
ok(bookTextLC.indexOf('载荷组合工况与分工况许用应力')>=0,'book ch1 load case table');
ok(bookTextLC.indexOf('基座/甲板接口载荷')>=0,'book ch9 interface subsection');
ok(rLC.appendix.normMap.some(function(x){return x[0].indexOf('载荷组合工况')>=0;}),'normMap LC row');
ok(rLC.appendix.normMap.some(function(x){return x[0].indexOf('甲板接口载荷')>=0;}),'normMap interface row');
// 接口载荷对照：LC2 My=倾覆2779、Fz=V=268；试验/搁置量级
var di=rLC.deckInterface;
approx(di[1].My0_kNm,2779,2,'interface LC2 My = overturn');
approx(di[1].Mx90_kNm,2779,2,'interface LC2 Mx90 = overturn');
approx(di[1].Fz_kN,268,1,'interface LC2 Fz = V');
approx(di[1].Fz_kN,rLC.maxOverturn.fa_kN,0.01,'interface Fz = bearing Fa');
approx(di[2].My0_kNm,2383,3,'interface test overturn 10t@15m');
approx(di[2].Fz_kN,288,1,'interface test Fz');
approx(di[3].Mx0_kNm,1240,2,'interface stowed M');
approx(di[3].Fz_kN,314,1,'interface stowed Fz=Q');
ok(di[1].Fx90_kN===di[1].Fy0_kN&&di[1].Fy90_kN===di[1].Fx0_kN,'interface azimuth swap shear');
ok(di[2].Mz_kNm===0&&di[3].Mz_kNm===0,'interface test/stowed Mz=0');
ok(rLC.model.deckInterface.rows.length===4&&rLC.model.loadCases.length===5,'model LC/interface export');
// 分工况许用改变判定边界：风弯矩大时 LC2 许用高于 LC1（261>232）
ok(rLC.loadCases[1].adoptedForCheck_MPa>rLC.loadCases[0].adoptedForCheck_MPa,'LC2 allow > LC1');

// 材料牌号库：Q690 许用随 fy/Rm 联动，BV Re=min(fy,Rm/1.2) 控制
ok(C.MATERIALS.Q690.fy===690&&C.MATERIALS.AH36.rm===490&&C.MATERIALS.Q355.fy===355,'materials table');
var lc690=C.loadCases({fy_MPa:690,rm_MPa:770,beta:1.022,allowDiv:1.5});
approx(lc690[0].adoptedForCheck_MPa,429.9,0.5,'Q690 LC1 allow BV-controlled');
var rQ690=app.compute(Object.assign({},app.DEFAULTS,{material:'Q690',fy:690,rm:770}));
ok(rQ690.ctrl.maxUtil<rLC.ctrl.maxUtil&&Math.abs(rQ690.allow-429.9)<0.5,'Q690 lowers boom utilisation vs AH36');
// 每节臂长度/材料/板厚：单节换 Q690 后控制节转移，换 Q235 判红
var rSec690=app.compute(Object.assign({},app.DEFAULTS,{mat2:'Q690'}));
ok(rSec690.ctrl.maxUtil<rLC.ctrl.maxUtil,'per-section Q690 lowers ctrl util');
var rSec235=app.compute(Object.assign({},app.DEFAULTS,{mat2:'Q235'}));
ok(rSec235.failN>0,'per-section Q235 fails');
ok(rLC.model.boomSections[0].length_m===7&&rLC.model.boomSections[1].tfTop_mm===12,'section len/tf in model');
var rLenRec=app.compute(Object.assign({},app.DEFAULTS,{lenMode:'recommended'}));
ok(Math.abs(rLenRec.model.boomSections[0].length_m-6.95)<0.01,'recommended section length');
console.log('regression: '+n+' assertions, '+fail+' failed');
process.exit(fail?1:0);

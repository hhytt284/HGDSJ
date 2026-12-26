// HGDSJ 计算核心（浏览器与 Node 共用，纯函数，无 DOM 依赖）
// 全部公式为本项目自写通用机械/结构公式；规范只引条款号，口径见网页与 README。
(function(root,factory){ if(typeof module==='object'&&module.exports) module.exports=factory(); else root.HGDSJ=factory(); })(typeof self!=='undefined'?self:this,function(){
var G=9.81, E=206000; // MPa

// ---------- 臂架逐工况（原有，勿改口径） ----------
function boomCase(o){
  var Q=o.phi*(o.swl_t+o.hook_t)*G;
  return o.sections.map(function(s){
    var W=s.Ix_mm4/s.Z_mm;
    var M=Q*Math.max(0,o.radius_m-(s.root_m||0)) + (s.selfMoment_kNm||0);
    var sigma=M*1e6/W;
    var al=s.allow_MPa||o.allow_MPa;
    return {name:s.name,W_mm3:W,M_kNm:M,sigma_MPa:sigma,allow_MPa:al,util:sigma/al,pass:sigma<=al};
  });
}
function rope(o){ var S=o.phi*(o.swl_t+o.hook_t)*G/(o.falls||1)/Math.pow(o.eta||0.98,o.guides||1);
  return {Smax_kN:S,safety:o.breaking_kN/S,drumTorque_kNm:S*(o.drumPitch_mm/1000)/2,
    grooveLength_mm:(o.liftHeight_m*1000*(o.falls||1)/(Math.PI*(o.drumDia_mm*o.layers+(2*o.layers-1)*o.ropeDia_mm))+3)*o.groovePitch_mm}; }
function luffing(o){ var best=null,samples=[];
  for(var a=o.alphaMin;a<=o.alphaMax;a+=1){ var r=a*Math.PI/180,cos=Math.cos(r),sin=Math.sin(r);
    var M=o.phi*(o.swl_t+o.hook_t)*G*o.boomLen_m*cos + o.boomWeight_kN*o.boomCg_m*cos;
    var Ax=o.rodAlong_m*cos-o.rodPerp_m*sin, Ay=o.rodAlong_m*sin+o.rodPerp_m*cos;
    var dx=o.baseX_m-Ax, dy=o.baseY_m-Ay, L=Math.hypot(dx,dy);
    var arm=Math.abs(Ax*dy/L-Ay*dx/L), T=M/arm;
    samples.push({alpha:a,T_kN:T,arm_m:arm,len_m:L});
    if(!best||T>best.T_kN) best=samples[samples.length-1]; }
  var lens=samples.map(function(s){return s.len_m});
  return {Tmax_kN:best.T_kN,alphaAtMax:best.alpha,arm_m:best.arm_m,
    lenAtMax_m:best.len_m,stroke_m:Math.max.apply(null,lens)-Math.min.apply(null,lens),samples:samples}; }
function slew(o){ var M=o.phi*(o.swl_t+o.hook_t)*G*o.radius_m + o.selfMoment_kNm;
  var V=(o.craneMass_t+o.swl_t+o.hook_t)*G;
  var boltP=4*M/(o.boltCount*o.boltCircle_m)-V/o.boltCount;
  return {overturn_kNm:M,vertical_kN:V,boltLoad_kN:boltP}; }
function pipeWall(o){ var to=o.P_MPa*o.D_mm/(2*o.K_MPa*(o.e||1)+o.P_MPa);
  var t=(to+to/10+(o.c_mm||0.3))/(1-(o.a_pct||12.5)/100);
  return {to_mm:to,t_mm:t}; }
function cylinder(o){ var A=Math.PI*o.bore_mm*o.bore_mm/4*o.count;
  var p=o.thrust_kN*1000/A; var J=Math.PI*Math.pow(o.rod_mm,4)/64;
  var Pk=Math.PI*Math.PI*E*J/Math.pow((o.mu||1)*o.length_mm,2)/1000;
  return {pressure_MPa:p,buckling_kN:Pk*o.count,bucklingSF:Pk*o.count/o.thrust_kN}; }
function knuckle(o){
  var Q=o.phi*(o.swl_t+o.hook_t)*G;
  var a1=o.mainAngle_deg*Math.PI/180, a2=o.jibAngle_deg*Math.PI/180;
  var tipX=o.mainLen_m*Math.cos(a1)+o.jibLen_m*Math.cos(a2);
  var Mknuckle=Q*o.jibLen_m*Math.cos(a2)+o.jibWeight_kN*(o.jibLen_m/2)*Math.cos(a2);
  var Tjib=Mknuckle/o.knuckleArm_m;
  var Mmain=Q*tipX+o.mainWeight_kN*(o.mainLen_m/2)*Math.cos(a1)+o.jibWeight_kN*(o.mainLen_m*Math.cos(a1)+(o.jibLen_m/2)*Math.cos(a2));
  return {radius_m:tipX,knuckleMoment_kNm:Mknuckle,knuckleThrust_kN:Tjib,mainMoment_kNm:Mmain,
    jibSigma_MPa:Mknuckle*1e6/(o.jibIx_mm4/o.jibZ_mm),mainSigma_MPa:Mmain*1e6/(o.mainIx_mm4/o.mainZ_mm)}; }
function telescopicCyl(o){
  var F=o.sectionWeight_kN*(Math.sin(o.alpha_deg*Math.PI/180)+o.mu*Math.cos(o.alpha_deg*Math.PI/180))+o.sliderFriction_kN;
  return {thrust_kN:F}; }
function stowed(o){ var q=0.613*o.wind_ms*o.wind_ms; var F=o.C*q*o.area_m2/1000;
  return {q_Pa:q,windForce_kN:F,moment_kNm:F*o.cgHeight_m}; }
function offlead(o){ var F=o.phi*(o.swl_t+o.hook_t)*G*Math.tan(o.angle_deg*Math.PI/180);
  return {sideForce_kN:F,sideMoment_kNm:F*o.radius_m}; }
function slewEquivalent(o){ var fs=o.fs||1.45;
  return {FaPrime_kN:(o.vertical_kN+5.046*(o.radial_kN||0))*fs,MPrime_kNm:o.overturn_kNm*fs,fs:fs}; }
function pin(o){ var A=Math.PI*o.d_mm*o.d_mm/4;
  return {shear_MPa:o.load_kN*1000/(o.shearPlanes*A),bearing_MPa:o.load_kN*1000/(o.d_mm*o.thickness_mm*o.plates)}; }
function slider(o){ var F=o.moment_kNm/o.overlap_m; return {force_kN:F,pressure_MPa:F*1000/(o.length_mm*o.width_mm)}; }
function fleetAngle(o){ return {angle_deg:Math.atan((o.drumWidth_mm/2)/o.distance_mm)*180/Math.PI}; }
function testLoad(o){ var swl=o.swl_t; return {proof_t: swl<=20?1.25*swl:(swl<=50?swl+5:1.10*swl)}; }
function plateBuckling(o){ var kc=7.59/(o.stressRatio+1.1);
  var scr=kc*Math.PI*Math.PI*E/(12*(1-0.3*0.3))*Math.pow(o.t_mm/o.b_mm,2);
  return {kc:kc,sigmaCr_MPa:scr}; }

// ---------- DAF / 专项（水下、载人、恒张力） ----------
// K=α上/α下；水下上限=K(SWL+q上)−q下（q 含钩具与绳重修正）
function daf(o){
  var K=o.alphaUp/o.alphaDown;
  return {K:K, bvTotal:o.alphaUp*o.psiCZ,
    subseaLimit_t:K*(o.swl_t+o.qUp_t)-o.qDown_t,
    personnelLimit_t:0.5*o.swl_t};
}
function personnel(o){ // o: swl_t,total_t,ropeBreak_kN,falls,eta,guides,phi,ropeSfReq
  var S=o.phi*o.total_t*G/(o.falls||1)/Math.pow(o.eta||0.98,o.guides||1);
  var sfReq=Math.max(2*(o.ropeSfReq||4),8);
  return {limit_t:0.5*o.swl_t, ropeS_kN:S, ropeSF:o.ropeBreak_kN/S, ropeSfReq:sfReq,
    passLoad:o.total_t<=0.5*o.swl_t, passRope:o.ropeBreak_kN/S>=sfReq};
}
function constantTension(o){ // 功率初筛 P=T·v/η
  return {power_kW:o.load_t*G*o.speed_ms/(o.eta||0.8)};
}

// ---------- 起升机构深化 ----------
function hoist(o){
  var Q0=(o.swl_t+o.hook_t)*G;                       // 静载荷 kN
  var S=o.phi*Q0/(o.falls||1)/Math.pow(o.eta||0.98,o.guides||1);
  var pitchD=o.drumDia_mm+(2*o.layers-1)*o.ropeDia_mm; // 节圆直径
  var drumTorque=S*pitchD/2000;                       // kN·m
  var drumRpm=o.hoistSpeed_mmin*(o.falls||1)/(Math.PI*pitchD/1000);
  var motorRpm=drumRpm*o.gearRatio;
  var motorTorque=drumTorque*1000/(o.gearRatio*(o.gearEta||0.95)); // N·m
  var disp=2*Math.PI*motorTorque/(o.motorDp_MPa*(o.motorMechEta||0.92)); // cm³/rev
  var flow=disp*motorRpm/1000/(o.motorVolEta||0.95);  // L/min
  return {Q0_kN:Q0,Smax_kN:S,breakDemand_kN:(o.ropeSfReq||4)*S,safety:o.ropeBreak_kN/S,
    minSheaveDia_mm:(o.diameterRatio||18)*o.ropeDia_mm,minDrumDia_mm:(o.diameterRatio||18)*o.ropeDia_mm,
    pitchDia_mm:pitchD,drumTorque_kNm:drumTorque,drumRpm:drumRpm,
    power_kW:Q0*(o.hoistSpeed_mmin/60)/(o.hoistEta||0.85),
    motorTorque_Nm:motorTorque,motorRpm:motorRpm,motorDisp_cm3:disp,flow_Lmin:flow};
}

// ---------- 油缸深化 ----------
function cylinderFull(o){
  var A1=Math.PI*o.bore_mm*o.bore_mm/4, A2=Math.PI*(o.bore_mm*o.bore_mm-o.rod_mm*o.rod_mm)/4;
  var p=o.thrust_kN*1000/(A1*o.count);
  var reqBore=Math.sqrt(4*o.thrust_kN*1000/(o.count*Math.PI*o.designPressure_MPa));
  var J=Math.PI*Math.pow(o.rod_mm,4)/64;
  var Pk=Math.PI*Math.PI*E*J/Math.pow((o.mu||1)*o.length_mm,2)/1000;
  var vExt=o.stroke_mm/(o.extendTime_s||90), vRet=o.stroke_mm/(o.retractTime_s||60); // mm/s
  return {pressure_MPa:p,reqBore_mm:reqBore,areaCap_mm2:A1*o.count,areaRod_mm2:A2*o.count,
    buckling_kN:Pk*o.count,bucklingSF:Pk*o.count/o.thrust_kN,
    flowExtend_Lmin:A1*o.count*vExt*60/1e6,flowRetract_Lmin:A2*o.count*vRet*60/1e6,
    power_kW:p*(A1*o.count*vExt*60/1e6)/60/(o.cylEta||0.9)};
}

// ---------- 回转机构深化 ----------
function slewFull(o){
  var omega=o.slewSpeed_rpm*2*Math.PI/60;
  var Mwind=o.windForce_kN*o.windRadius_m;
  var Mtilt=o.vertical_kN*Math.sin(o.heel_deg*Math.PI/180)*o.cgRadius_m;
  var alpha=omega/(o.accelTime_s||5);
  var Minertia=o.inertia_kgm2*alpha/1000; // kN·m
  var Mfric;
  if(o.frictionModel==='rolling'){
    var Neq=o.vertical_kN+4*o.overturn_kNm/(o.raceDia_mm/1000); // 滚动体等效正压力近似
    Mfric=(o.muRoll||0.005)*Neq*(o.raceDia_mm/2000);
    var fricNote='滚动体正压力模型';
  }else{
    Mfric=(o.muSimple||0.01)*o.vertical_kN*(o.raceDia_mm/2000);
    var fricNote='简式摩擦模型';
  }
  var Mresist=Mfric+Mwind+Mtilt+Minertia;
  var totalRatio=o.reducerRatio*(o.ringTeeth/o.pinionTeeth);
  var motorTorque=Mresist*1000/(o.driveCount*totalRatio*(o.slewEta||0.9));
  var motorRpm=o.slewSpeed_rpm*totalRatio;
  var disp=2*Math.PI*motorTorque/(o.motorDp_MPa*(o.motorMechEta||0.92));
  var flow=disp*motorRpm/1000/(o.motorVolEta||0.95)*o.driveCount;
  var brakeReq=(Mwind+Mtilt)*1000/(o.driveCount*totalRatio); // 制动器轴端保持扭矩 N·m
  return {omega_rads:omega,Mfric_kNm:Mfric,fricNote:fricNote,Mwind_kNm:Mwind,Mtilt_kNm:Mtilt,
    Minertia_kNm:Minertia,Mresist_kNm:Mresist,totalRatio:totalRatio,
    reducerTorque_kNm:Mresist/o.driveCount,
    gearForce_kN:Mresist/((o.gearPitchDia_mm||o.raceDia_mm)/2000), // 齿轮圆周力按齿圈节圆半径（无节圆时退回滚道半径）
    brakeReq_Nm:brakeReq,brakeSF:o.brakeRated_Nm/brakeReq,
    motorTorque_Nm:motorTorque,motorRpm:motorRpm,motorDisp_cm3:disp,flow_Lmin:flow,
    power_kW:Mresist*omega/(o.slewEta||0.85)};
}
function boltPreload(o){ // 预紧力 F=T/(K·d)，K 扭矩系数
  var F=o.torque_Nm/((o.K||0.2)*o.d_mm/1000)/1000; // kN
  var yieldLoad=o.stressArea_mm2*o.yield_MPa/1000;  // kN
  return {preload_kN:F,yieldLoad_kN:yieldLoad,preloadRatio:F/yieldLoad,
    separationSF:F/Math.max(o.boltLoad_kN,0.001)};
}

// ---------- 电机与液压泵汇总 ----------
function powerPump(o){
  var shaft=o.hoistPower_kW+o.cylPower_kW+o.slewPower_kW;
  var demandPower=shaft*(o.kSimulPower||0.75);
  var demandFlow=(o.hoistFlow_Lmin+o.cylFlow_Lmin+o.slewFlow_Lmin)*(o.kSimulFlow||0.8);
  var pumpFlow=o.pumpCount*o.pumpDisp_cm3*o.pumpSpeed_rpm*(o.pumpVolEta||0.95)/1000;
  var reqDisp=demandFlow*1000/(o.pumpCount*o.pumpSpeed_rpm*(o.pumpVolEta||0.95));
  return {shaftSum_kW:shaft,demandPower_kW:demandPower,demandFlow_Lmin:demandFlow,
    pumpFlow_Lmin:pumpFlow,reqPumpDisp_cm3:reqDisp,
    systemPressure_MPa:Math.max(o.hoistDp_MPa,o.cylPressure_MPa,o.slewDp_MPa)};
}

// ---------- 截面几何（箱型含上下翼缘不等厚形心偏移 / 圆管） ----------
function boxSection(o){ // b,h 外形；tfTop/tfBot 翼缘厚；tw 单侧腹板厚
  var b=o.b_mm,h=o.h_mm,tft=o.tfTop_mm,tfb=o.tfBot_mm,tw=o.tw_mm;
  var hw=h-tft-tfb;
  var A1=b*tft,A2=b*tfb,A3=2*tw*hw,A=A1+A2+A3;
  var y1=h-tft/2,y2=tfb/2,y3=tfb+hw/2;
  var yc=(A1*y1+A2*y2+A3*y3)/A; // 形心距底面
  var I=b*Math.pow(tft,3)/12+A1*Math.pow(y1-yc,2)
      + b*Math.pow(tfb,3)/12+A2*Math.pow(y2-yc,2)
      + 2*(tw*Math.pow(hw,3)/12)+A3*Math.pow(y3-yc,2);
  var zTop=h-yc,zBot=yc;
  return {A_mm2:A,I_mm4:I,yc_mm:yc,zTop_mm:zTop,zBot_mm:zBot,
    Wtop_mm3:I/zTop,Wbot_mm3:I/zBot,Wmin_mm3:I/Math.max(zTop,zBot),
    r_mm:Math.sqrt(I/A),webArea_mm2:A3};
}
function tubeSection(o){
  var D=o.D_mm,d=D-2*o.t_mm;
  var A=Math.PI*(D*D-d*d)/4;
  var I=Math.PI*(Math.pow(D,4)-Math.pow(d,4))/64;
  return {A_mm2:A,I_mm4:I,W_mm3:I/(D/2),r_mm:Math.sqrt(I/A),d_mm:d};
}
// 轴力+弯矩+剪力组合应力 σcp=√(σ²+3τ²)
function combinedStress(o){ // N kN 压正，M kN·m，V kN
  var sigma=Math.abs(o.N_kN)*1000/o.A_mm2+Math.abs(o.M_kNm)*1e6/o.W_mm3;
  var tau=Math.abs(o.V_kN)*1000/(o.shearArea_mm2||o.A_mm2);
  var scp=Math.sqrt(sigma*sigma+3*tau*tau);
  return {sigma_MPa:sigma,tau_MPa:tau,sigmaCp_MPa:scp,
    util:o.allow_MPa?scp/o.allow_MPa:null,pass:o.allow_MPa?scp<=o.allow_MPa:null};
}
// 整体屈曲：λ=μL/r，欧拉临界 + 折减系数（通用柱曲线近似）
function columnBuckling(o){
  var lambda=(o.mu||1)*o.L_mm/o.r_mm;
  var sigmaE=Math.PI*Math.PI*E/(lambda*lambda);
  var lamBar=lambda/Math.PI*Math.sqrt(o.fy_MPa/E);
  var phi=lamBar<=0.2?1:1/(0.5+Math.sqrt(Math.max(0.25,0.25+0.65*lamBar*lamBar))+0.65*lamBar*lamBar)*1.0;
  phi=Math.min(1,phi);
  var sigmaCr=Math.min(o.fy_MPa,sigmaE);
  return {lambda:lambda,sigmaEuler_MPa:sigmaE,lambdaBar:lamBar,phi:phi,
    sigmaCr_MPa:sigmaCr,allowBuckling_MPa:phi*(o.allow_MPa||o.fy_MPa/1.5)};
}
// 基柱圆筒壳屈曲（轴压薄壳经典临界，含折减）
function shellBuckling(o){
  var R=o.D_mm/2;
  var sigmaCr=0.605*E*o.t_mm/R*(o.knockdown||0.35);
  return {sigmaCr_MPa:sigmaCr,Rt:R/o.t_mm};
}
// 轴类零件：弯+剪+挤压
function shaftCheck(o){ // 简支集中载荷 M=F·L/4
  var M=o.load_kN*o.span_mm/4; // kN·mm
  var W=Math.PI*Math.pow(o.d_mm,3)/32;
  var A=Math.PI*o.d_mm*o.d_mm/4;
  return {M_kNmm:M,sigma_MPa:M*1000/W,tau_MPa:(o.load_kN/2)*1000/A,
    bearing_MPa:o.load_kN*1000/(o.d_mm*o.plateT_mm*o.plateN)};
}
function bearingStatic(o){ return {SF:o.C0_kN/o.load_kN}; }

// ---------- 搁置工况 III（风+船体运动加速度+倾斜，工况 A 横向 / B 纵向） ----------
function stowedFull(o){
  var q=0.613*o.wind_ms*o.wind_ms;
  var Fwind=o.C*q*o.area_m2/1000; // kN
  var W=o.mass_t*G;
  var th=o.tilt_deg*Math.PI/180;
  var Q=(Math.cos(th)+o.aVert_g)*W;                       // 垂向合力
  var FxA=o.aHoriz_g*W+Fwind;                             // 工况A 横向剪力
  var FyA=Math.sin(th)*W;
  var FyB=(Math.sin(th)+o.aHoriz_g)*W+Fwind;              // 工况B 纵向剪力
  var MA=Fwind*o.cgHeight_m+o.aHoriz_g*W*o.cgHeight_m;    // 截面弯矩（风+水平惯性）
  var MB=MA;
  function sec(N,V,M){
    var sigma=N*1000/o.A_mm2+M*1e6/o.W_mm3;
    var tau=V*1000/o.A_mm2;
    return {sigma_MPa:sigma,tau_MPa:tau,sigmaCp_MPa:Math.sqrt(sigma*sigma+3*tau*tau)};
  }
  return {q_Pa:q,windForce_kN:Fwind,weight_kN:W,Q_kN:Q,
    caseA:{Fx_kN:FxA,Fy_kN:FyA,M_kNm:MA,sec:sec(Q,FxA,MA)},
    caseB:{Fy_kN:FyB,M_kNm:MB,sec:sec(Q,FyB,MB)}};
}
function stowSupport(o){ // 搁置支座反力（杠杆平衡）+ 销/侧板
  var R=o.boomWeight_kN*o.cgDist_m/o.supportDist_m+(o.windMoment_kNm||0)/o.supportDist_m;
  var pinR=shaftCheck({load_kN:R,d_mm:o.pinD_mm,span_mm:o.pinSpan_mm,
    plateT_mm:o.plateT_mm,plateN:o.plateN});
  return {reaction_kN:R,pinSigma_MPa:pinR.sigma_MPa,pinTau_MPa:pinR.tau_MPa,
    bearing_MPa:pinR.bearing_MPa};
}

// ---------- 多工况逐行（含绳重 q 修正） ----------
function chartRows(o){ // o.chart[{radius_m,swl_t}], hook_t, ropeKgM, payoutUp_m, payoutDown_m, K
  return o.chart.map(function(c){
    var qUp=o.hook_t+o.ropeKgM*o.payoutUp_m/1000;
    var qDown=o.hook_t+o.ropeKgM*o.payoutDown_m/1000;
    var sub=o.K*(c.swl_t+qUp)-qDown;
    return {radius_m:c.radius_m,swl_t:c.swl_t,qUp_t:qUp,qDown_t:qDown,
      subseaLimit_t:sub,effectiveK:sub/c.swl_t,personnelLimit_t:0.5*c.swl_t};
  });
}

// ---------- 八边形箱形截面（上下翼缘 + 双腹板 + 四斜板，斜板厚=腹板厚） ----------
// chamferRatio：切角直角边 a 与 min(b,h) 之比。A/Ix 按板件组合近似（忽略角部重叠与焊缝）。
function octBoxSection(o){
  var b=o.b_mm,h=o.h_mm,tf=o.tf_mm,tw=o.tw_mm;
  var a=(o.chamferRatio==null?0.18:o.chamferRatio)*Math.min(b,h);
  var bf=b-2*a, hw=h-2*a, ld=a*Math.SQRT2;
  var Af=bf*tf, Aw=hw*tw, Ad=ld*tw;
  var A=2*Af+2*Aw+4*Ad;
  var I=2*(bf*Math.pow(tf,3)/12+Af*Math.pow(h/2-tf/2,2))
      + 2*(tw*Math.pow(hw,3)/12)
      + 4*((ld*tw/12)*((tw*tw+ld*ld)/2)+Ad*Math.pow(h/2-a/2,2));
  return {A_mm2:A,I_mm4:I,W_mm3:I/(h/2),Z_mm:h/2,r_mm:Math.sqrt(I/A),
    chamfer_mm:a,flangeWidth_mm:bf,webHeight_mm:hw,diagLen_mm:ld,webArea_mm2:2*Aw};
}
// 板局部屈曲临界应力（kc：翼缘受压板取 3.614=7.59/(1+1.1)；腹板纯弯取 23.9）
function plateCr(kc,t,b){
  return kc*Math.PI*Math.PI*E/(12*(1-0.3*0.3))*Math.pow(t/b,2);
}

// ---------- 臂架截面自动选型（逐节搜索 b/h/tf/tw，目标截面积最小） ----------
// members：由外到内排列 [{name,index,root_m,length_m,cgDist_m,slider:bool,
//   cases:[{label,Q_kN,lever_m,scale,sinAlpha,used,fixedMoment_kNm}]}]
//   fixedMoment_kNm 给定时该工况弯矩取定值（折臂主臂/前臂），不再叠加自重迭代。
// 约束：①弯曲+轴向+剪切组合利用率 ≤ targetUtil；②翼缘/腹板局部屈曲临界 ≥ fy；
// ③滑块比压 ≤ sliderAllow（滑块宽=sliderWidthRatio×内节宽）；
// ④套叠：内节 b/h + 2×gap ≤ 外节内腔（b−2tw / h−2tf）；⑤板厚取标准规格且 tf≥tw。
// 自重：钢重=A·L·7850，自重弯矩乘 selfFactor（附件/加强/油缸分摊 allowance）迭代；
// 逐节由内向外选（内节先定，外节须套得下内节），顺序贪心非全局最优，初步选型用。
// 无解时返回 failures（哪节/哪项约束/建议放宽什么），不硬凑。
function selectBoomSections(o){
  var plates=(o.plates||[]).filter(function(t){return t>=o.minPlate_mm;})
    .sort(function(a,b){return a-b;});
  var failures=[],sel=new Array(o.members.length),inner=null;
  var outboard=[]; // 已选内节 {i,W_kN}（含 selfFactor 的等效自重）
  if(!plates.length){
    return {ok:false,sections:[],totalWeight_kg:0,
      failures:[{name:'全部',constraint:'板厚规格',detail:'标准板厚系列为空或全部小于最小板厚',
        suggestion:'在高级参数 11 组填入标准板厚系列，或调小最小板厚'}],
      message:'板厚规格系列为空'};
  }
  for(var mi=o.members.length-1;mi>=0;mi--){
    var m=o.members[mi];
    var selfOut=0,wOut=0;
    outboard.forEach(function(x){
      selfOut+=x.W_kN*(o.members[x.i].cgRadius_m-m.root_m); wOut+=x.W_kN;});
    var best=null,diag={maxW:0,sliderMinP:Infinity,utilMin:Infinity,nestBlocked:false};
    for(var h=o.hMin_mm;h<=o.hMax_mm;h+=o.step_mm){
      for(var ar=o.aspectMin;ar<=o.aspectMax+1e-9;ar+=0.05){
        var b=Math.round(h*ar/o.step_mm)*o.step_mm;
        if(b<=0||b/h<o.aspectMin-0.01||b/h>o.aspectMax+0.01)continue;
        for(var fi=0;fi<plates.length;fi++){
          var tf=plates[fi];
          for(var wi=0;wi<plates.length;wi++){
            var tw=plates[wi];
            if(tf<tw)continue;
            var g=octBoxSection({b_mm:b,h_mm:h,tf_mm:tf,tw_mm:tw,chamferRatio:o.chamferRatio});
            if(g.flangeWidth_mm<=0||g.webHeight_mm<=0)continue;
            if(plateCr(3.614,tf,g.flangeWidth_mm)<o.fy_MPa)continue;
            if(plateCr(23.9,tw,g.webHeight_mm)<o.fy_MPa)continue;
            if(g.W_mm3>diag.maxW)diag.maxW=g.W_mm3;
            var steelKg=g.A_mm2*m.length_m*0.00785;
            var Wself=steelKg*9.81/1000*o.selfFactor;
            var util=0,ctrl=null,sliderP=0,self22=selfOut+Wself*m.cgDist_m;
            for(var ci=0;ci<m.cases.length;ci++){
              var c=m.cases[ci]; if(!c.used)continue;
              var M=c.fixedMoment_kNm!=null?c.fixedMoment_kNm
                :c.Q_kN*c.lever_m+c.scale*self22;
              var N=(c.Q_kN+wOut+Wself)/Math.max(c.sinAlpha||1,0.2);
              var sigma=M*1e6/g.W_mm3+(c.fixedMoment_kNm!=null?0:N*1000/g.A_mm2);
              var tau=c.Q_kN*1000/(2*g.webHeight_mm*tw);
              var u=Math.sqrt(sigma*sigma+3*tau*tau)/o.allow_MPa;
              if(u>util){util=u;ctrl=c;}
              if(m.slider&&o.overlap_m>0){
                var p=(M/o.overlap_m)*1000/(o.sliderLen_mm*o.sliderWidthRatio*b);
                if(p>sliderP)sliderP=p;
              }
            }
            if(util<diag.utilMin)diag.utilMin=util;
            if(m.slider&&sliderP<diag.sliderMinP)diag.sliderMinP=sliderP;
            if(inner&&(inner.b_mm+2*o.gap_mm>b-2*tw||inner.h_mm+2*o.gap_mm>h-2*tf)){
              diag.nestBlocked=true;continue;}
            if(util>o.targetUtil)continue;
            if(m.slider&&sliderP>o.sliderAllow_MPa)continue;
            if(!best||g.A_mm2<best.A_mm2-1e-9
               ||(Math.abs(g.A_mm2-best.A_mm2)<=1e-9&&h<best.h_mm)){
              best={name:m.name,index:m.index,b_mm:b,h_mm:h,tf_mm:tf,tw_mm:tw,td_mm:tw,
                A_mm2:g.A_mm2,Ix_mm4:g.I_mm4,W_mm3:g.W_mm3,Z_mm:g.Z_mm,
                flangeWidth_mm:g.flangeWidth_mm,webHeight_mm:g.webHeight_mm,
                chamfer_mm:g.chamfer_mm,util:util,ctrlLabel:ctrl?ctrl.label:'',
                sliderPressure_MPa:m.slider?sliderP:null,
                weight_kg:steelKg,length_m:m.length_m,selfMomentAtRmax_kNm:self22,
                root_m:m.root_m};
            }
          }
        }
      }
    }
    if(!best){
      var reasons=[];
      if(diag.nestBlocked&&inner&&(inner.b_mm+2*o.gap_mm>o.aspectMax*o.hMax_mm
         ||inner.h_mm+2*o.gap_mm>o.hMax_mm))
        reasons.push({constraint:'套叠间隙',detail:'内节 '+inner.b_mm+'×'+inner.h_mm
          +' 加单边间隙 '+o.gap_mm+'mm 后超过截面高上限 '+o.hMax_mm+'mm 可套范围',
          suggestion:'加大截面高上限、减小节间间隙，或增加伸缩节数减小单节截面'});
      if(diag.utilMin>o.targetUtil)
        reasons.push({constraint:'强度利用率',detail:'最大截面（h≤'+o.hMax_mm+'mm）下最低利用率仍 '
          +diag.utilMin.toFixed(2)+' > 目标 '+o.targetUtil,
          suggestion:'加大截面高上限、放宽目标利用率（≤1.0）、减小载荷，或增加节数/改材料'});
      if(m.slider&&diag.sliderMinP>o.sliderAllow_MPa)
        reasons.push({constraint:'滑块比压',detail:'最低滑块比压 '+diag.sliderMinP.toFixed(1)
          +'MPa > 许用 '+o.sliderAllow_MPa+'MPa（比压主要由弯矩/搭接长决定，加大截面基本无效）',
          suggestion:'加大搭接长度比例、滑块长或滑块宽比，或提高滑块许用比压（厂家确认）'});
      if(!reasons.length)
        reasons.push({constraint:'约束组合',detail:'宽高比/板厚规格/局部屈曲/套叠组合下无满足截面',
          suggestion:'放宽宽高比范围、补板厚规格，或加大截面高上限'});
      reasons.forEach(function(r){failures.push({name:m.name,constraint:r.constraint,
        detail:r.detail,suggestion:r.suggestion});});
      sel[mi]=null;
      // 本节无解则外节套叠基准缺失，停止向外选，避免给出误导尺寸
      break;
    }
    sel[mi]=best;inner=best;
    outboard.push({i:mi,W_kN:best.weight_kg*9.81/1000*o.selfFactor});
  }
  var ok=failures.length===0&&sel.every(function(x){return !!x;});
  var total=sel.reduce(function(s,x){return s+(x?x.weight_kg:0);},0);
  return {ok:ok,sections:sel,totalWeight_kg:total,failures:failures,
    message:ok?'':failures.map(function(x){return x.name+'：'+x.constraint+'卡住';}).join('；')};
}


// ---------- 载荷组合分工况许用（BV NR526 Ch.2 Sec.2[4]/Sec.3[2.3.2] 与 CCS 3.2.14/3.2.16.1 对应） ----------
// LC1 工作无风：BV Ia/Ib、CCS 工况1，n=1.5、η=0.67；LC2 工作有风：BV II+风、CCS 工况2，n=1.33、η=0.75；
// LC3 搁置：CCS 工况3、BV 异常载荷，n=1.15、η=0.90（判定保留 LC1 许用不改口径，见 adoptedForCheck）；
// LC4 试验/特殊：CCS 工况4（含试验负荷）、BV 异常载荷，n=1.15、η=0.90；LC5 专项（载人/水下/恒张力开关）。
// CCS 许用 fy/(β·n)，n 按用户 allowDiv（LC1 基准）等比缩放；BV 许用 η·Re，Re=min(fy,Rm/1.2)，Rm 未填取 fy。
// 采用许用取两规范严者。只引条款号与系数。
function loadCases(o){
  var fy=o.fy_MPa,beta=o.beta||1.022,div=o.allowDiv||1.5;
  var Re=o.rm_MPa?Math.min(fy,o.rm_MPa/1.2):fy;
  var defs=[
    {id:'LC1',name:'工作无风',bvCase:'Ia/Ib ψ0(SZ±SX)',ccsCase:'工况1',ccsN:1.5,bvEta:0.67,
     loads:'自重+(起升载荷+倾斜水平分力)φh+回转水平力+自重倾斜分量，合成×φd；动载 φ 取包络'},
    {id:'LC2',name:'工作有风',bvCase:'II ψ0(SZ+SY)+作业风',ccsCase:'工况2',ccsN:1.33,bvEta:0.75,
     loads:'LC1 组合+最不利作业风载荷'},
    {id:'LC3',name:'搁置',bvCase:'异常载荷（搁置风/系固）',ccsCase:'工况3',ccsN:1.15,bvEta:0.90,
     loads:'倾斜+船体运动力+搁置风（现模板加速度偏小，与 CCS 3.2.11.1 差异已标注，判定口径不改）'},
    {id:'LC4',name:'试验/特殊',bvCase:'异常载荷/试验',ccsCase:'工况4',ccsN:1.15,bvEta:0.90,
     loads:'试验负荷（分档 1.25SWL/SWL+5/1.1SWL）静载；碰撞/绳破断等特殊载荷未逐项算'},
    {id:'LC5',name:'专项',bvCase:'Ch.3 近海/水下/载人',ccsCase:'3.3/3.4/载人参照',ccsN:null,bvEta:null,
     loads:'载人≤50%SWL、水下 K 折减、恒张力功率（勾选开关后判定）'}
  ];
  var lc1Allow=Math.min(fy/(beta*div),0.67*Re);
  return defs.map(function(d){
    if(d.ccsN==null)return {id:d.id,name:d.name,bvCase:d.bvCase,ccsCase:d.ccsCase,ccsN:null,
      bvEta:null,allowCCS_MPa:null,allowBV_MPa:null,allow_MPa:null,adoptedForCheck_MPa:null,loads:d.loads};
    var n=div*d.ccsN/1.5;
    var aCCS=fy/(beta*n),aBV=d.bvEta*Re,a=Math.min(aCCS,aBV);
    return {id:d.id,name:d.name,bvCase:d.bvCase,ccsCase:d.ccsCase,ccsN:d.ccsN,bvEta:d.bvEta,
      allowCCS_MPa:aCCS,allowBV_MPa:aBV,allow_MPa:a,
      // 搁置判定保留现行 LC1 许用（严于 LC3 许用），不因分工况放宽；其余工况用本工况采用许用
      adoptedForCheck_MPa:d.id==='LC3'?lc1Allow:a,loads:d.loads};
  });
}

// ---------- 基座/甲板接口载荷（坐标：原点在回转中心法兰面，Z 向上，θ=0 臂架沿 +X，θ=90° 沿 +Y） ----------
// 输入各工况分量（kN/kN·m），输出逐工况 Fz/Fx/Fy（θ0/θ90）/Mx/My（θ0/θ90）/Mz。
// 工作工况：Fx(θ0)=纵倾分量+风力（风在臂架平面最不利），Fy(θ0)=横倾分量+偏摆侧向力+回转惯性切向力；
// θ90 时横/纵倾互换、侧向与惯性转到 X 向。My(θ0)=倾覆力矩，Mx(θ0)=侧向风弯矩（风力×风载作用高，模板）；
// θ90 时 Mx/My 互换。Mz=回转峰值阻力矩（制动保持扭矩另注）。试验不回转 Mz=0；搁置回转锁定 Mz=0，
// 风向任意 Mx/My 取包络同值。未含船体运动加速度（海况版另算）与疲劳谱。
function deckInterface(o){
  var w=o.working,t=o.test,s=o.stowed;
  var lat=w.tiltHeel_kN+w.side_kN+w.inertiaTangential_kN;
  var lon=w.tiltTrim_kN+w.wind_kN;
  var lonNoWind=w.tiltTrim_kN;
  var mxLat=w.wind_kN*w.windHeight_m;
  return [
    {id:'LC1',name:'工作无风（控制工况 '+w.caseLabel+'）',Fz_kN:w.Fz_kN,
     Fx0_kN:lonNoWind,Fy0_kN:lat,Fx90_kN:lat,Fy90_kN:lonNoWind,
     Mx0_kNm:0,My0_kNm:w.overturn_kNm,Mx90_kNm:w.overturn_kNm,My90_kNm:0,Mz_kNm:w.Mz_kNm,
     note:'倾覆含自重+风/倾斜/惯性力矩包络（otherMoment），无风剪力不含风力'},
    {id:'LC2',name:'工作有风（控制工况 '+w.caseLabel+'）',Fz_kN:w.Fz_kN,
     Fx0_kN:lon,Fy0_kN:lat,Fx90_kN:lat,Fy90_kN:lon,
     Mx0_kNm:mxLat,My0_kNm:w.overturn_kNm,Mx90_kNm:w.overturn_kNm,My90_kNm:mxLat,Mz_kNm:w.Mz_kNm,
     note:'Mz 为回转峰值阻力矩，制动保持扭矩 '+Math.round(w.brakeHold_kNm)+'kN·m'},
    {id:'LC4',name:'试验（'+t.caseLabel+'）',Fz_kN:t.Fz_kN,
     Fx0_kN:t.tiltTrim_kN,Fy0_kN:t.tiltHeel_kN,Fx90_kN:t.tiltHeel_kN,Fy90_kN:t.tiltTrim_kN,
     Mx0_kNm:0,My0_kNm:t.overturn_kNm,Mx90_kNm:t.overturn_kNm,My90_kNm:0,Mz_kNm:0,
     note:'试验载荷静载+自重倾覆，无风、试验不回转'},
    {id:'LC3',name:'搁置（工况Ⅲ现口径）',Fz_kN:s.Fz_kN,
     Fx0_kN:s.Fx_kN,Fy0_kN:s.Fy_kN,Fx90_kN:s.Fy_kN,Fy90_kN:s.Fx_kN,
     Mx0_kNm:s.M_kNm,My0_kNm:s.M_kNm,Mx90_kNm:s.M_kNm,My90_kNm:s.M_kNm,Mz_kNm:0,
     note:'Fx/Fy 取搁置 A/B 两向包络，风向任意 Mx/My 包络同值；回转锁定 Mz=0；加速度口径与 CCS 3.2.11.1 差异见标注'}
  ];
}

var MATERIALS={
 Q235:{fy:235,rm:370,std:'GB/T 700',note:'普通碳素钢'},
 Q355:{fy:355,rm:470,std:'GB/T 1591',note:'低合金高强钢，臂架常用'},
 AH32:{fy:315,rm:440,std:'船级社高强钢',note:'船体高强钢'},
 AH36:{fy:355,rm:490,std:'船级社高强钢',note:'船体高强钢，参考算例'},
 AH40:{fy:390,rm:510,std:'船级社高强钢',note:'船体高强钢'},
 Q460:{fy:460,rm:550,std:'GB/T 1591',note:'高强钢'},
 Q550:{fy:550,rm:670,std:'GB/T 1591',note:'高强钢'},
 Q690:{fy:690,rm:770,std:'GB/T 1591',note:'调质高强钢，焊接工艺要求高'},
 S355:{fy:355,rm:470,std:'EN 10025',note:'欧标结构钢'},
 S690:{fy:690,rm:770,std:'EN 10025-6',note:'欧标调质高强钢'},
 custom:{fy:null,rm:null,std:'自定义',note:'手动填 fy/Rm'}};
return {G:G,boomCase:boomCase,rope:rope,luffing:luffing,slew:slew,pipeWall:pipeWall,
  cylinder:cylinder,knuckle:knuckle,telescopicCyl:telescopicCyl,stowed:stowed,
  offlead:offlead,slewEquivalent:slewEquivalent,pin:pin,slider:slider,
  fleetAngle:fleetAngle,testLoad:testLoad,plateBuckling:plateBuckling,
  daf:daf,personnel:personnel,constantTension:constantTension,hoist:hoist,
  cylinderFull:cylinderFull,slewFull:slewFull,boltPreload:boltPreload,
  powerPump:powerPump,boxSection:boxSection,tubeSection:tubeSection,
  combinedStress:combinedStress,columnBuckling:columnBuckling,
  shellBuckling:shellBuckling,shaftCheck:shaftCheck,bearingStatic:bearingStatic,
  stowedFull:stowedFull,stowSupport:stowSupport,chartRows:chartRows,
  octBoxSection:octBoxSection,plateCr:plateCr,selectBoomSections:selectBoomSections,
  MATERIALS:MATERIALS,
  loadCases:loadCases,deckInterface:deckInterface};
});

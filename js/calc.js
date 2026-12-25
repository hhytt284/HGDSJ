// HGDSJ calc core (browser + node)
(function(root,factory){ if(typeof module==='object'&&module.exports) module.exports=factory(); else root.HGDSJ=factory(); })(typeof self!=='undefined'?self:this,function(){
function boomCase(o){ // o: swl_t, hook_t, radius_m, phi, sections[{name,Ix_mm4,Z_mm,mass_kg,cg_m}], allow_MPa
  var Q=o.phi*(o.swl_t+o.hook_t)*9.81; // kN design hook load
  return o.sections.map(function(s){
    var W=s.Ix_mm4/s.Z_mm; // mm3
    // moment at section root approx: Q*(radius - s.root_m) + self weight moment
    var M=Q*Math.max(0,o.radius_m-(s.root_m||0)) + (s.selfMoment_kNm||0);
    var sigma=M*1e6/W; // MPa (kNm->Nmm / mm3)
    return {name:s.name,W_mm3:W,M_kNm:M,sigma_MPa:sigma,util:sigma/o.allow_MPa,pass:sigma<=o.allow_MPa};
  });
}
function rope(o){ var S=o.phi*(o.swl_t+o.hook_t)*9.81/(o.falls||1)/Math.pow(o.eta||0.98,o.guides||1);
  return {Smax_kN:S,safety:o.breaking_kN/S,drumTorque_kNm:S*(o.drumPitch_mm/1000)/2,
    grooveLength_mm:(o.liftHeight_m*1000*(o.falls||1)/(Math.PI*(o.drumDia_mm*o.layers+(2*o.layers-1)*o.ropeDia_mm))+3)*o.groovePitch_mm}; }
function luffing(o){ var best=null,samples=[];
  for(var a=o.alphaMin;a<=o.alphaMax;a+=1){ var r=a*Math.PI/180,cos=Math.cos(r),sin=Math.sin(r);
    var M=o.phi*(o.swl_t+o.hook_t)*9.81*o.boomLen_m*cos + o.boomWeight_kN*o.boomCg_m*cos;
    var Ax=o.rodAlong_m*cos-o.rodPerp_m*sin, Ay=o.rodAlong_m*sin+o.rodPerp_m*cos;
    var dx=o.baseX_m-Ax, dy=o.baseY_m-Ay, L=Math.hypot(dx,dy);
    var arm=Math.abs(Ax*dy/L-Ay*dx/L), T=M/arm;
    samples.push({alpha:a,T_kN:T,arm_m:arm,len_m:L});
    if(!best||T>best.T_kN) best=samples[samples.length-1]; }
  var lens=samples.map(s=>s.len_m);
  return {Tmax_kN:best.T_kN,alphaAtMax:best.alpha,arm_m:best.arm_m,stroke_m:Math.max(...lens)-Math.min(...lens),samples:samples}; }
function slew(o){ var M=o.phi*(o.swl_t+o.hook_t)*9.81*o.radius_m + o.selfMoment_kNm;
  var V=(o.craneMass_t+o.swl_t+o.hook_t)*9.81;
  var boltP=4*M/(o.boltCount*o.boltCircle_m)-V/o.boltCount;
  return {overturn_kNm:M,vertical_kN:V,boltLoad_kN:boltP}; }
function pipeWall(o){ var to=o.P_MPa*o.D_mm/(2*o.K_MPa*(o.e||1)+o.P_MPa);
  var t=(to+to/10+(o.c_mm||0.3))/(1-(o.a_pct||12.5)/100);
  return {to_mm:to,t_mm:t}; }
function cylinder(o){ var A=Math.PI*o.bore_mm*o.bore_mm/4*o.count;
  var p=o.thrust_kN*1000/A; var J=Math.PI*Math.pow(o.rod_mm,4)/64;
  var Pk=Math.PI*Math.PI*206000*J/Math.pow((o.mu||1)*o.length_mm,2)/1000; // kN per cyl
  return {pressure_MPa:p,buckling_kN:Pk*o.count,bucklingSF:Pk*o.count/o.thrust_kN}; }
function knuckle(o){ // main boom + jib, knuckle cylinder thrust about knuckle pin
  var Q=o.phi*(o.swl_t+o.hook_t)*9.81;
  var a1=o.mainAngle_deg*Math.PI/180, a2=o.jibAngle_deg*Math.PI/180;
  var tipX=o.mainLen_m*Math.cos(a1)+o.jibLen_m*Math.cos(a2);
  var Mknuckle=Q*o.jibLen_m*Math.cos(a2)+o.jibWeight_kN*(o.jibLen_m/2)*Math.cos(a2);
  var Tjib=Mknuckle/o.knuckleArm_m;
  var Mmain=Q*tipX+o.mainWeight_kN*(o.mainLen_m/2)*Math.cos(a1)+o.jibWeight_kN*(o.mainLen_m*Math.cos(a1)+(o.jibLen_m/2)*Math.cos(a2));
  return {radius_m:tipX,knuckleMoment_kNm:Mknuckle,knuckleThrust_kN:Tjib,mainMoment_kNm:Mmain,
    jibSigma_MPa:Mknuckle*1e6/(o.jibIx_mm4/o.jibZ_mm),mainSigma_MPa:Mmain*1e6/(o.mainIx_mm4/o.mainZ_mm)}; }
function telescopicCyl(o){ // friction + inclination component
  var F=o.sectionWeight_kN*(Math.sin(o.alpha_deg*Math.PI/180)+o.mu*Math.cos(o.alpha_deg*Math.PI/180))+o.sliderFriction_kN;
  return {thrust_kN:F}; }
function stowed(o){ var q=0.613*o.wind_ms*o.wind_ms; var F=o.C*q*o.area_m2/1000;
  return {q_Pa:q,windForce_kN:F,moment_kNm:F*o.cgHeight_m}; }
function offlead(o){ var F=o.phi*(o.swl_t+o.hook_t)*9.81*Math.tan(o.angle_deg*Math.PI/180);
  return {sideForce_kN:F,sideMoment_kNm:F*o.radius_m}; }
function slewEquivalent(o){ var fs=o.fs||1.45;
  return {FaPrime_kN:(o.vertical_kN+5.046*(o.radial_kN||0))*fs,MPrime_kNm:o.overturn_kNm*fs,fs:fs}; }
function pin(o){ var A=Math.PI*o.d_mm*o.d_mm/4;
  return {shear_MPa:o.load_kN*1000/(o.shearPlanes*A),bearing_MPa:o.load_kN*1000/(o.d_mm*o.thickness_mm*o.plates)}; }
function slider(o){ var F=o.moment_kNm/o.overlap_m; return {force_kN:F,pressure_MPa:F*1000/(o.length_mm*o.width_mm)}; }
function fleetAngle(o){ return {angle_deg:Math.atan((o.drumWidth_mm/2)/o.distance_mm)*180/Math.PI}; }
function testLoad(o){ var swl=o.swl_t; return {proof_t: swl<=20?1.25*swl:(swl<=50?swl+5:1.10*swl)}; }
function plateBuckling(o){ var kc=7.59/(o.stressRatio+1.1);
  var scr=kc*Math.PI*Math.PI*206000/(12*(1-0.3*0.3))*Math.pow(o.t_mm/o.b_mm,2);
  return {kc:kc,sigmaCr_MPa:scr}; }
return {offlead:offlead,slewEquivalent:slewEquivalent,pin:pin,slider:slider,fleetAngle:fleetAngle,testLoad:testLoad,plateBuckling:plateBuckling,boomCase:boomCase,rope:rope,luffing:luffing,slew:slew,pipeWall:pipeWall,cylinder:cylinder,knuckle:knuckle,telescopicCyl:telescopicCyl,stowed:stowed};
});

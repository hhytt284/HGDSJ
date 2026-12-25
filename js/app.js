var FIELDS=[
 ['swl1','工况1 SWL (t)',3],['r1','工况1 半径 (m)',22],['swl2','工况2 SWL (t)',8],['r2','工况2 半径 (m)',15],
 ['swl3','工况3 SWL (t)',15],['r3','工况3 半径 (m)',5],['hook','吊钩自重 (t)',0.35],
 ['phi','动载系数 φ (API Cv)',1.33],['allow','许用应力 (MPa)',231.6],['fy','材料屈服 (MPa) AH36',355],
 ['ropeDia','钢丝绳直径 (mm)',32],['ropeBreak','绳破断拉力 (kN)',882],['liftH','起升高度 (m)',90],
 ['drumDia','卷筒底径 (mm)',600],['layers','卷筒层数',3],['groove','绳槽节距 (mm)',34],
 ['bore','变幅缸缸径 (mm)',220],['rod','变幅缸杆径 (mm)',160],['cylCount','变幅缸数量',2],
 ['boomW','臂架总重 (kN)',115],['craneMass','整机质量 (t)',19],
 ['boltN','回转螺栓数量',48],['boltD','螺栓规格 M',30],['boltCircle','螺栓分布圆 (m)',1.891],
 ['pipeP','液压设计压力 (MPa)',25],['pipeD','主压管外径 (mm)',36],['pipeK','管材许用应力 (MPa)',94.44],
 ['ixMain','主臂 Ix (1e9 mm4)',4.20],['zMain','主臂 Zmax (mm)',456],
 ['ix1','伸一臂 Ix (1e9 mm4)',2.12],['z1','伸一臂 Zmax (mm)',399],['add1','伸一翼缘加厚 (mm)',2],
 ['ix2','伸二臂 Ix (1e9 mm4)',1.31],['z2','伸二臂 Zmax (mm)',362],['add2','伸二翼缘加厚 (mm)',3],
 ['ix3','伸三臂 Ix (1e9 mm4)',0.95],['z3','伸三臂 Zmax (mm)',337]];
var TORQUE={24:[850,748],27:[1250,1100],30:[1700,1496],33:[2200,1936],36:[2800,2464]};
var $=function(id){return document.getElementById(id)};
$('params').innerHTML=FIELDS.map(function(f){return '<label>'+f[1]+'<input id="p_'+f[0]+'" type="number" step="any" value="'+f[2]+'"></label>'}).join('');
function P(){var o={};FIELDS.forEach(function(f){o[f[0]]=parseFloat($('p_'+f[0]).value)});
 ['mainLen','jibLen','mainAng','jibAng','stowWind','stowArea'].forEach(function(k){o[k]=parseFloat($('p_'+k).value)});
 o.type=$('craneType').value;return o}
function fmt(n,d){return Number(n).toFixed(d==null?1:d)}
var lastModel=null;
function run(){
 var p=P(),C=window.HGDSJ;
 // strengthened Ix approx: flange add -> +6.5% per mm (伸一) / +7.5% per mm (伸二)
 var secs=[
  {name:'主臂',Ix_mm4:p.ixMain*1e9,Z_mm:p.zMain,root_m:0,selfMoment_kNm:420},
  {name:'伸一臂',Ix_mm4:p.ix1*1e9*(1+0.065*p.add1),Z_mm:p.z1,root_m:4.5,selfMoment_kNm:260},
  {name:'伸二臂',Ix_mm4:p.ix2*1e9*(1+0.075*p.add2),Z_mm:p.z2,root_m:8.5,selfMoment_kNm:150},
  {name:'伸三臂',Ix_mm4:p.ix3*1e9,Z_mm:p.z3,root_m:13,selfMoment_kNm:60}];
 var cases=[[p.swl1,p.r1],[p.swl2,p.r2],[p.swl3,p.r3]],rows='';
 cases.forEach(function(c,i){
   C.boomCase({swl_t:c[0],hook_t:p.hook,radius_m:c[1],phi:p.phi,sections:secs,allow_MPa:p.allow})
   .forEach(function(r){ if(c[1]-(secs.find(s=>s.name===r.name).root_m)>2)
     rows+='<tr><td>'+c[0]+'t@'+c[1]+'m</td><td>'+r.name+'</td><td>'+fmt(r.M_kNm,0)+'</td><td>'+fmt(r.sigma_MPa,0)+'</td><td>'+fmt(r.util,2)+'</td><td class="'+(r.pass?'ok':'bad')+'">'+(r.pass?'通过':'超限')+'</td></tr>';});
 });
 var rope=C.rope({phi:p.phi,swl_t:p.swl3,hook_t:p.hook,breaking_kN:p.ropeBreak,drumPitch_mm:p.drumDia+(2*p.layers-1)*p.ropeDia,liftHeight_m:p.liftH,drumDia_mm:p.drumDia,layers:p.layers,ropeDia_mm:p.ropeDia,groovePitch_mm:p.groove});
 var luff=[ [p.swl1,22.6],[p.swl2,15.6],[p.swl3,10.5] ].map(function(c){
   return C.luffing({phi:p.phi,swl_t:c[0],hook_t:p.hook,boomLen_m:c[1],boomWeight_kN:p.boomW,boomCg_m:c[1]*0.42,rodAlong_m:4.875,rodPerp_m:-0.43,baseX_m:1.543,baseY_m:-1.698,alphaMin:0,alphaMax:71});});
 var Tmax=Math.max.apply(null,luff.map(l=>l.Tmax_kN));
 var cyl=C.cylinder({thrust_kN:Tmax,bore_mm:p.bore,rod_mm:p.rod,count:p.cylCount,length_mm:6180});
 var slew=C.slew({phi:p.phi,swl_t:p.swl2,hook_t:p.hook,radius_m:p.r2,selfMoment_kNm:860,craneMass_t:p.craneMass,boltCount:p.boltN,boltCircle_m:p.boltCircle});
 var pipe=C.pipeWall({P_MPa:p.pipeP,D_mm:p.pipeD,K_MPa:p.pipeK,c_mm:0.15,a_pct:10});
 var tq=TORQUE[p.boltD]||['-','-'];
 $('results').innerHTML='<table><tr><th>工况</th><th>截面</th><th>弯矩 kN·m</th><th>应力 MPa</th><th>利用率</th><th>结论</th></tr>'+rows+'</table>'
 +'<table style="margin-top:12px"><tr><th>项目</th><th>结果</th><th>判定</th></tr>'
 +'<tr><td>钢丝绳最大张力 / 安全系数</td><td>'+fmt(rope.Smax_kN,0)+' kN / '+fmt(rope.safety,2)+'</td><td class="'+(rope.safety>=4?'ok':'bad')+'">'+(rope.safety>=4?'通过':'偏低')+'</td></tr>'
 +'<tr><td>卷筒扭矩 / 绳槽长度</td><td>'+fmt(rope.drumTorque_kNm,1)+' kN·m / '+fmt(rope.grooveLength_mm,0)+' mm</td><td>减速机 ≥'+fmt(rope.drumTorque_kNm*1.1,0)+' kN·m</td></tr>'
 +'<tr><td>变幅缸最大推力（仰角扫描）</td><td>'+fmt(Tmax,0)+' kN，行程 '+fmt(luff[0].stroke_m,2)+' m</td><td>工作压力 '+fmt(cyl.pressure_MPa,1)+' MPa</td></tr>'
 +'<tr><td>活塞杆屈曲安全系数</td><td>'+fmt(cyl.bucklingSF,2)+'</td><td class="'+(cyl.bucklingSF>=3.5?'ok':'bad')+'">'+(cyl.bucklingSF>=3.5?'通过':'不足')+'</td></tr>'
 +'<tr><td>回转倾覆力矩 / 单栓载荷</td><td>'+fmt(slew.overturn_kNm,0)+' kN·m / '+fmt(slew.boltLoad_kN,0)+' kN</td><td>M'+p.boltD+' 10.9级预紧 '+tq[0]+'/'+tq[1]+' N·m</td></tr>'
 +'<tr><td>主压管壁厚需求</td><td>'+fmt(pipe.t_mm,2)+' mm（Ø'+p.pipeD+'）</td><td>选 ≥'+Math.ceil(pipe.t_mm*2)/2+' mm</td></tr></table>';
 var typeHtml='',typeName={telescopic:'直臂伸缩吊',knuckle:'折臂吊',straight:'直臂吊',knuckleTelescopic:'折臂伸缩吊'}[p.type];
 if(p.type==='knuckle'||p.type==='knuckleTelescopic'){
   var kn=C.knuckle({phi:p.phi,swl_t:p.swl2,hook_t:p.hook,mainLen_m:p.mainLen,jibLen_m:p.jibLen,mainAngle_deg:p.mainAng,jibAngle_deg:p.jibAng,knuckleArm_m:1.2,jibWeight_kN:30,mainWeight_kN:60,jibIx_mm4:p.ix2*1e9,jibZ_mm:p.z2,mainIx_mm4:p.ixMain*1e9,mainZ_mm:p.zMain});
   typeHtml='<tr><td>'+typeName+'：折臂铰点弯矩/折臂缸推力</td><td>'+fmt(kn.knuckleMoment_kNm,0)+' kN·m / '+fmt(kn.knuckleThrust_kN,0)+' kN</td><td>前臂应力 '+fmt(kn.jibSigma_MPa,0)+' MPa</td></tr>'
   +'<tr><td>'+typeName+'：主臂根部弯矩/应力，工作半径</td><td>'+fmt(kn.mainMoment_kNm,0)+' kN·m / '+fmt(kn.mainSigma_MPa,0)+' MPa，R='+fmt(kn.radius_m,1)+' m</td><td class="'+(kn.mainSigma_MPa<=p.allow?'ok':'bad')+'">'+(kn.mainSigma_MPa<=p.allow?'通过':'超限')+'</td></tr>';
 }
 if(p.type==='telescopic'||p.type==='knuckleTelescopic'){
   var tc=C.telescopicCyl({sectionWeight_kN:25,alpha_deg:38,mu:0.1,sliderFriction_kN:8});
   typeHtml+='<tr><td>'+typeName+'：伸缩缸推力估算（单节）</td><td>'+fmt(tc.thrust_kN,0)+' kN</td><td>含摩擦与倾角分量</td></tr>';
 }
 if(p.type==='straight'){
   typeHtml+='<tr><td>直臂吊：无伸缩/折臂机构</td><td>仅变幅+起升+回转</td><td>臂架按主臂截面单节校核</td></tr>';
 }
 var st=C.stowed({wind_ms:p.stowWind,C:1.6,area_m2:p.stowArea,cgHeight_m:8});
 typeHtml+='<tr><td>搁置状态风载（工况Ⅲ）</td><td>q='+fmt(st.q_Pa,0)+' Pa，F='+fmt(st.windForce_kN,0)+' kN，M='+fmt(st.moment_kNm,0)+' kN·m</td><td>基座/搁置支座校核输入</td></tr>';
 $('results').innerHTML=$('results').innerHTML.replace('</table>','') ; // noop safeguard
 var off=C.offlead({phi:p.phi,swl_t:p.swl2,hook_t:p.hook,angle_deg:3,radius_m:p.r2});
 var seq=C.slewEquivalent({vertical_kN:slew.vertical_kN,overturn_kNm:slew.overturn_kNm,fs:1.45});
 var pinR=C.pin({load_kN:Tmax/2,d_mm:175,shearPlanes:2,thickness_mm:40,plates:2});
 var sld=C.slider({moment_kNm:900,overlap_m:1.7,length_mm:200,width_mm:150});
 var flt=C.fleetAngle({drumWidth_mm:600,distance_mm:6000});
 var tst=[p.swl1,p.swl2,p.swl3].map(function(w){return fmt(C.testLoad({swl_t:w}).proof_t,2)+'t'}).join(' / ');
 var pb=C.plateBuckling({stressRatio:1,t_mm:14,b_mm:450});
 typeHtml+='<tr><td>偏摆侧向力（3°）/侧向弯矩</td><td>'+fmt(off.sideForce_kN,0)+' kN / '+fmt(off.sideMoment_kNm,0)+' kN·m</td><td>弱轴校核输入</td></tr>'
 +'<tr><td>回转支承当量载荷 Fa′/M′（fs=1.45）</td><td>'+fmt(seq.FaPrime_kN,0)+' kN / '+fmt(seq.MPrime_kNm,0)+' kN·m</td><td>落厂家滚道+螺栓双曲线</td></tr>'
 +'<tr><td>变幅销轴剪切/耳板挤压</td><td>'+fmt(pinR.shear_MPa,0)+' / '+fmt(pinR.bearing_MPa,0)+' MPa</td><td>Ø175 双剪</td></tr>'
 +'<tr><td>伸缩滑块比压估算</td><td>'+fmt(sld.pressure_MPa,1)+' MPa</td><td>须厂家材料许用确认</td></tr>'
 +'<tr><td>卷筒入绳偏角</td><td>'+fmt(flt.angle_deg,2)+'°</td><td class="'+(flt.angle_deg<=2?'ok':'bad')+'">'+(flt.angle_deg<=2?'通过':'偏大')+'</td></tr>'
 +'<tr><td>翼缘板局部屈曲临界应力</td><td>'+fmt(pb.sigmaCr_MPa,0)+' MPa</td><td>与工作应力比较</td></tr>'
 +'<tr><td>负荷试验载荷（三工况）</td><td>'+tst+'</td><td>SOLAS/MSC.1/Circ.1663 口径</td></tr>'
 +'<tr><td>力矩限制器定值</td><td>90% 报警 / 105% 切断</td><td>与载荷表联动</td></tr>';
 $('results').insertAdjacentHTML('beforeend','<table style="margin-top:12px"><tr><th>机型专项计算（'+typeName+'）</th><th>结果</th><th>判定/说明</th></tr>'+typeHtml+'</table>');
 lastModel={project:'HGDSJ',craneType:p.type,craneTypeName:typeName,loadChart:cases.map(c=>({swl_t:c[0],radius_m:c[1]})),phi:p.phi,material:{grade:'AH36',fy_MPa:p.fy,allow_MPa:p.allow},
  boomSections:secs.map(s=>({name:s.name,height_mm:s.Z_mm*2,Ix_mm4:Math.round(s.Ix_mm4),W_mm3:Math.round(s.Ix_mm4/s.Z_mm)})),
  strengthening:{section1_flangeAdd_mm:p.add1,section2_flangeAdd_mm:p.add2,note:'向内加厚，外形不变'},
  hoist:{ropeDia_mm:p.ropeDia,breaking_kN:p.ropeBreak,drumDia_mm:p.drumDia,grooveLength_mm:Math.round(rope.grooveLength_mm),gearboxMin_kNm:Math.round(rope.drumTorque_kNm*1.1)},
  luffingCylinder:{bore_mm:p.bore,rod_mm:p.rod,count:p.cylCount,stroke_mm:Math.round(luff[0].stroke_m*1000),Tmax_kN:Math.round(Tmax)},
  slew:{boltCount:p.boltN,boltSpec:'M'+p.boltD+' 10.9',boltCircle_m:p.boltCircle,torqueDry_Nm:tq[0],torqueLub_Nm:tq[1],overturn_kNm:Math.round(slew.overturn_kNm)},
  hydraulics:{designPressure_MPa:p.pipeP,mainPipe:{od_mm:p.pipeD,wallMin_mm:+pipe.t_mm.toFixed(2)}}};
 $('modeling').innerHTML='<pre>'+JSON.stringify(lastModel,null,2)+'</pre>';
 drawGA(p);
}
function drawGA(p){
 var W=980,H=420,s=34,ox=90,oy=360;
 function pt(x,y){return (ox+x*s)+','+(oy-y*s)}
 var cols=['#c0392b','#e67e22','#27ae60'],cases=[[p.swl1,p.r1,22.6,0],[p.swl2,p.r2,15.6,38],[p.swl3,p.r3,10.5,71]],g='';
 cases.forEach(function(c,i){var a=c[3]*Math.PI/180,tx=0.4+c[2]*Math.cos(a),ty=3.6+c[2]*Math.sin(a);
   g+='<line x1="'+(ox+0.4*s)+'" y1="'+(oy-3.6*s)+'" x2="'+(ox+tx*s)+'" y2="'+(oy-ty*s)+'" stroke="'+cols[i]+'" stroke-width="6" opacity=".75"/>'
     +'<line x1="'+(ox+c[1]*s)+'" y1="'+(oy-ty*s)+'" x2="'+(ox+c[1]*s)+'" y2="'+(oy-1*s)+'" stroke="'+cols[i]+'" stroke-dasharray="4"/>'
     +'<text x="'+(ox+tx*s+6)+'" y="'+(oy-ty*s)+'" fill="'+cols[i]+'" font-size="14">'+c[0]+'t @ R'+c[1]+'m</text>';});
 $('ga').innerHTML='<svg viewBox="0 0 '+W+' '+H+'" style="width:100%">'
 +'<rect x="'+(ox-1.1*s)+'" y="'+(oy-2.6*s)+'" width="'+2.2*s+'" height="'+2.6*s+'" fill="none" stroke="#333" stroke-width="2"/>'
 +'<line x1="20" y1="'+oy+'" x2="'+(W-20)+'" y2="'+oy+'" stroke="#333" stroke-width="2"/>'+g
 +'<text x="'+ox+'" y="'+(oy+22)+'" font-size="13">回转中心 · 基座/回转支承 Ø'+Math.round(p.boltCircle*1000)+' 螺栓圆</text></svg>';
}
function dl(name,text,type){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type}));a.download=name;a.click()}
$('calc').onclick=run;
$('dlJson').onclick=function(){if(!lastModel)run();dl('HGDSJ-modeling-params.json',JSON.stringify(lastModel,null,2),'application/json')};
$('dlCsv').onclick=function(){if(!lastModel)run();var rows=[['item','value']];
 (function walk(o,pre){Object.keys(o).forEach(function(k){var v=o[k];if(v&&typeof v==='object')walk(v,pre+k+'.');else rows.push([pre+k,v])})})(lastModel,'');
 dl('HGDSJ-modeling-params.csv',rows.map(r=>r.join(',')).join('\n'),'text/csv')};
run();

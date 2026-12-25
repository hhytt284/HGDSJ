// HGDSJ Excel 导出测试：xlsx 结构 / 活公式 / 改 SWL 联动求值（node tests/export.test.js）
'use strict';
var app=require('../js/app.js');
var n=0,fail=0;
function ok(cond,name){n++;if(!cond){fail++;console.log('FAIL',name);}}
function approx(a,b,tol,name){ok(Math.abs(a-b)<=tol,name+' got='+a+' want~'+b);}

// 解 zip（stored）
function unzip(bytes){
  var files={},pos=0;
  while(pos+30<=bytes.length){
    var dv=new DataView(bytes.buffer,bytes.byteOffset+pos,30);
    if(dv.getUint32(0,true)!==0x04034b50)break;
    var nameLen=dv.getUint16(26,true),extraLen=dv.getUint16(28,true),size=dv.getUint32(18,true);
    var name=new TextDecoder().decode(bytes.slice(pos+30,pos+30+nameLen));
    var data=bytes.slice(pos+30+nameLen+extraLen,pos+30+nameLen+extraLen+size);
    files[name]=new TextDecoder().decode(data);
    pos+=30+nameLen+extraLen+size;
  }
  return files;
}
function cellValue(sheetXml,ref){
  var re=new RegExp('<c r="'+ref+'"[^>]*>(?:<f>[^<]*</f>)?<v>([^<]*)</v>');
  var m=sheetXml.match(re);return m?parseFloat(m[1]):null;
}
function cellFormula(sheetXml,ref){
  var re=new RegExp('<c r="'+ref+'"[^>]*><f>([^<]*)</f>');
  var m=sheetXml.match(re);return m?m[1].replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'):null;
}
// 参数表值映射 B/C 列
function paramValues(sheetXml){
  var vals={},re=/<c r="([BC]\d+)"[^>]*>(?:<f>[^<]*<\/f>)?<v>([^<]*)<\/v>/g,m;
  while((m=re.exec(sheetXml)))vals[m[1]]=parseFloat(m[2]);
  return vals;
}
// 公式求值（本项目公式子集）
function evalFormula(formula,vals){
  var js=formula.replace(/'参数表'!\$([BC])\$(\d+)/g,function(m,c,r){
      var v=vals[c+r];if(v==null)throw new Error('missing cell '+c+r);return '('+v+')';})
    .replace(/MAX\(/g,'Math.max(').replace(/MIN\(/g,'Math.min(')
    .replace(/POWER\(/g,'Math.pow(').replace(/SQRT\(/g,'Math.sqrt(')
    .replace(/ABS\(/g,'Math.abs(').replace(/ATAN\(/g,'Math.atan(')
    .replace(/COS\(/g,'Math.cos(').replace(/SIN\(/g,'Math.sin(').replace(/TAN\(/g,'Math.tan(')
    .replace(/PI\(\)/g,'Math.PI').replace(/\^/g,'**');
  return Function('"use strict";return ('+js+');')();
}

var res=app.compute(app.DEFAULTS);
var bytes=app.buildXlsxBook(app.DEFAULTS,res,'2026-12-25');
ok(bytes.length>20000,'xlsx size '+bytes.length);
ok(bytes[0]===0x50&&bytes[1]===0x4B,'xlsx zip magic PK');
var files=unzip(bytes);
['[Content_Types].xml','_rels/.rels','xl/workbook.xml','xl/styles.xml',
 'xl/worksheets/sheet1.xml','xl/worksheets/sheet17.xml','docProps/core.xml']
 .forEach(function(f){ok(!!files[f],'has '+f);});
var wb=files['xl/workbook.xml'];
['封面','目录','参数表','1概述与参数','3臂架强度','4回转支承','5起升机构','6回转机构',
 '7变幅油缸','8钢丝绳与轴','9基柱与塔身','10耳板与销轴','11支承螺栓','12搁置状态','接口载荷','附录','规范对应']
 .forEach(function(name){ok(wb.indexOf('name="'+name+'"')>=0,'sheet '+name);});
ok(wb.indexOf('fullCalcOnLoad="1"')>=0,'fullCalcOnLoad');
ok(wb.indexOf('_xlnm.Print_Titles')>=0,'print titles defined');
var toc=files['xl/worksheets/sheet2.xml'];
ok(toc.indexOf('<hyperlink')>=0&&toc.indexOf("location=\"'参数表'!A1\"")>=0,'toc hyperlinks');
var param=files['xl/worksheets/sheet3.xml'];
ok(param.indexOf('dataValidation')>=0,'param data validations');
ok((param.match(/s="3"/g)||[]).length>50,'yellow input cells >50');
var chSheets=[];for(var si=4;si<=14;si++)chSheets.push(files['xl/worksheets/sheet'+si+'.xml']);
var ch1=chSheets[0],ch3=chSheets[1],ap=files['xl/worksheets/sheet16.xml'];
chSheets.forEach(function(x,i){
  ok(!!x&&x.indexOf('conditionalFormatting')>=0,'sheet'+(i+4)+' conditional formatting');
  ok(x.indexOf('paperSize="9"')>=0,'sheet'+(i+4)+' A4');
  ok(x.indexOf('oddHeader')>=0&&x.indexOf('oddFooter')>=0,'sheet'+(i+4)+' header/footer');
});
var allXml=chSheets.join('');
// 传统版式要素：编号列头/工况红标题/灰底结果格/红字关键值/结论"安全"
ok(ch3.indexOf('编号')>0&&ch3.indexOf('符号或公式')>0,'traditional columns 编号/符号或公式');
ok(ch3.indexOf('起升半径 22 m、载荷 3 t 时各节臂强度')>0,'case heading 3.x in xlsx');
ok(ch3.indexOf('截面特性')>0&&ch3.indexOf('弯矩计算')>0&&ch3.indexOf('强度校核')>0,'section subsections in xlsx');
ok(/s="1[5-8]"/.test(allXml),'gray result cells style present');
ok(/s="2[0-3]"/.test(allXml),'red key cells style present');
ok(allXml.indexOf('<v>安全</v>')>0,'cached verdict 安全 present');
ok(allXml.indexOf('不满足')<0,'no legacy 不满足 wording');
var formulaCount=(allXml.match(/<f>/g)||[]).length;
ok(formulaCount>=30,'live formulas >=30 got '+formulaCount);
ok((allXml.match(/IF\(/g)||[]).length>=15,'IF verdicts >=15');
ok(allXml.indexOf("'参数表'!")>=0,'formulas reference 参数表');
// 缓存值与计算核心一致
var vals=paramValues(param);
// 附录利用率行（第5行=8t@15m 工况，C 列利用率公式；第1行附录标题/第2行附录A/第3行表头）
var utilF=cellFormula(ap,'C5');
ok(!!utilF,'appendix util formula exists');
approx(evalFormula(utilF,vals),res.ctrl.maxUtil,0.002,'appendix util eval = core');
approx(cellValue(ap,'C5'),res.ctrl.maxUtil,0.002,'appendix util cached = core');
var overF=cellFormula(ap,'D5');
approx(evalFormula(overF,vals),res.maxOverturn.overturn_kNm,1,'appendix overturn eval = core');
// 改 SWL 联动：找到载荷表 8t 所在 C 单元格，改 12 后利用率应 >1
var chartSwlRef=null;
var re=/<c r="A(\d+)"[^>]*t="inlineStr"><is><t[^>]*>工况 2<\/t>/;
var m=param.match(re);ok(!!m,'chart case2 row found');
chartSwlRef='C'+m[1];
ok(vals[chartSwlRef]===8,'chart case2 SWL=8');
var vals2=Object.assign({},vals);vals2[chartSwlRef]=12;
var util2=evalFormula(utilF,vals2);
ok(util2>1.1,'SWL 8->12 util rises >1.1 got '+util2.toFixed(3));
var over2=evalFormula(overF,vals2);
ok(over2>3400,'SWL 8->12 overturn rises got '+Math.round(over2));
// 结论 IF 公式存在且引用结果格
var verdictF=cellFormula(ap,'F5');
ok(!!verdictF&&verdictF.indexOf('IF(C5<=1')===0,'appendix verdict IF');
// 默认 0 不满足（缓存结论）
ok((ap.match(/<v>不安全<\/v>/g)||[]).length===0,'appendix no cached fail');
ok((allXml.match(/<v>不安全<\/v>/g)||[]).length===0,'chapters no cached fail');
// 参数校验报错（导出前拦截依据）
ok(app.validateParams(Object.assign({},app.DEFAULTS,{rod:999})).length>0,'validation blocks bad rod');
ok(app.validateParams(app.DEFAULTS).length===0,'validation defaults clean');
// 专项开关生成仍可导出
var res2=app.compute(Object.assign({},app.DEFAULTS,{chkPersonnel:true,chkSubsea:true,chkAHC:true}));
var bytes2=app.buildXlsxBook(Object.assign({},app.DEFAULTS,{chkPersonnel:true,chkSubsea:true,chkAHC:true}),res2,'2026-12-25');
ok(bytes2.length>20000,'xlsx with specials size');

// ---- 节数：参数行数随节数变，活公式引用对应节 ----
function paramSheetFor(nSec){
  var pp=Object.assign({},app.DEFAULTS,{boomSections:nSec});
  var rr=app.compute(pp);
  var bb=app.buildXlsxBook(pp,rr,'2026-12-25');
  var ff=unzip(bb);
  var kk=Object.keys(ff).filter(function(x){return /worksheets\/sheet\d+\.xml/.test(x);});
  var paramXml=null,ch2Xml=null;
  kk.forEach(function(x){ if(ff[x].indexOf('boomSections')>0)paramXml=ff[x];
    if(ff[x].indexOf('臂架强度')>0&&ff[x].indexOf('逐章规范对应表')<0)ch2Xml=ff[x]; });
  return {files:ff,param:paramXml,ch2:ch2Xml,res:rr,bytes:bb};
}
var s2=paramSheetFor(2),s4=paramSheetFor(4),s8=paramSheetFor(8);
ok(!!s2.param&&!!s8.param,'section param sheet found');
ok(s2.param.indexOf('[ix1]')>0&&s2.param.indexOf('[ix2]')<0,'2 sections params only main+1');
ok(s4.param.indexOf('[ix3]')>0&&s4.param.indexOf('[ix4]')<0,'4 sections params main+3');
ok(s8.param.indexOf('[ix7]')>0,'8 sections params up to ix7');
ok(s8.bytes.length>s2.bytes.length,'xlsx grows with sections');
ok(s2.ch2.indexOf('伸二臂')<0,'2 sections ch3 no section2 rows');
ok(s8.ch2.indexOf('伸四臂')>0,'8 sections ch3 has section4 rows (sec7 root beyond radius, not participating)');
ok(s4.param.indexOf('回网页重新生成')>0,'boomSections note regenerate');

// ---- 规范对应 ----
ok(res.appendix.normMap.length>=20,'normMap rows '+res.appendix.normMap.length);
var normXml=Object.keys(files).map(function(k){return files[k];}).join('');
['NR526 R05','Ch.2 Sec.3[2.3.2]','3.2.16.1','3.2.25.1','3.2.11.1','材料与焊接规范','R002-2025','逐章规范对应表']
 .forEach(function(t){ok(normXml.indexOf(t)>=0,'norm text '+t);});
ok(res.appendix.pending.join('').indexOf('规范版本确认')>=0,'pending norm version');
ok(res.appendix.pending.join('').indexOf('CCS 3.2.11.1')>=0,'pending stowed diff');

// ---- 回转支承选型导出 ----
ok(param.indexOf('bearingModelGen')>0&&param.indexOf('013.60.2000')>0,'xlsx param selected bearing model');
ok(param.indexOf('bearingC0aGen')>0&&param.indexOf('改载荷回网页重选')>0,'xlsx bearing gen rows + note');
var ch4Xml=chSheets[2];
ok(ch4Xml.indexOf('载荷谱')>0&&ch4Xml.indexOf('支承滚道承载校核')>0,'xlsx ch4 spectrum + bearing check');
ok(ch4Xml.indexOf('013.60.2000')>0,'xlsx ch4 selected model');
// 承载利用率活公式求值 ≈ 计算核心
var utilRowF=null;
ch4Xml.split('<row').forEach(function(seg){
  if(seg.indexOf('支承滚道承载校核')>0){var mm=seg.match(/<c r="D\d+"[^>]*><f>([^<]*)<\/f>/);if(mm)utilRowF=mm[1];}
});
ok(!!utilRowF,'xlsx bearing util live formula exists');
if(utilRowF)approx(evalFormula(utilRowF.replace(/&quot;/g,'"'),vals),
  res.slewBearing.selected.bearingUtil,0.01,'xlsx bearing util eval = core');
ok(normXml.indexOf('支承自动选型')>0,'xlsx normMap slew selection row');

// ---- 全面复查修复：目录含规范对应、参数校验允许 0/负偏移、附录单栓活公式 ----
ok(normXml.indexOf('规范对应')>0,'toc/norm sheet present');
ok(param.indexOf('greaterThanOrEqual')>0,'xlsx validation allows zero for nonneg params');
var apXml=Object.keys(files).map(function(k){return files[k];}).join('');
ok(apXml.indexOf('附录A')>0,'appendix present');

// ---- 臂架截面选型导出 ----
ok(param.indexOf('secSelGen0')>0&&param.indexOf('选型截面')>0,'xlsx param selection gen rows');
ok(param.indexOf('secSelUtilGen0')>0,'xlsx selection util gen row');
var ch3Xml=chSheets[1];
ok(ch3Xml.indexOf('臂架截面自动选型')>0,'xlsx ch3 selection subsection');
ok(normXml.indexOf('截面自动选型')>0,'xlsx normMap section selection row');

// ---- 载荷组合分工况 + 甲板接口载荷导出 ----
var ifaceXml=files['xl/worksheets/sheet15.xml'];
ok(!!ifaceXml&&ifaceXml.indexOf('甲板接口载荷')>0,'xlsx interface sheet');
ok(ifaceXml.indexOf('LC2 工作有风')>0&&ifaceXml.indexOf('2779')>0,'xlsx interface LC2 My 2779');
ok(ifaceXml.indexOf('载荷组合工况与分工况许用')>0&&ifaceXml.indexOf('261.2')>0,'xlsx load case allow LC2');
ok(param.indexOf('ifaceTestFzGen')>0&&param.indexOf('ifaceStowMGen')>0,'xlsx interface gen params');
ok(ap.indexOf('按载荷组合工况分组')>0&&ap.indexOf('LC1 工作无风')>0,'xlsx appendix verdict by LC');
ok(allXml.indexOf('[LC1]')>0&&allXml.indexOf('[LC3]')>0,'xlsx rows tagged LC');
ok(normXml.indexOf('载荷组合工况')>0&&normXml.indexOf('甲板接口载荷')>0,'xlsx normMap LC/interface rows');
var ch9Xml=chSheets[7];
ok(ch9Xml.indexOf('基座/甲板接口载荷')>0,'xlsx ch9 interface subsection');
// 接口试验 Fz 活公式求值 = 核心
var ifaceF=null;
ifaceXml.split('<row').forEach(function(seg){
  if(seg.indexOf('LC4 试验')>0){var mm=seg.match(/<c r="B\d+"[^>]*><f>([^<]*)<\/f>/);if(mm)ifaceF=mm[1];}
});
ok(!!ifaceF,'xlsx interface test Fz live formula');
if(ifaceF)approx(evalFormula(ifaceF,vals),res.deckInterface[2].Fz_kN,1,'xlsx interface test Fz eval = core');

console.log('export: '+n+' assertions, '+fail+' failed');
process.exit(fail?1:0);

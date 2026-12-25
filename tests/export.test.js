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
    .replace(/COS\(/g,'Math.cos(').replace(/SIN\(/g,'Math.sin(')
    .replace(/PI\(\)/g,'Math.PI').replace(/\^/g,'**');
  return Function('"use strict";return ('+js+');')();
}

var res=app.compute(app.DEFAULTS);
var bytes=app.buildXlsxBook(app.DEFAULTS,res,'2026-12-25');
ok(bytes.length>20000,'xlsx size '+bytes.length);
ok(bytes[0]===0x50&&bytes[1]===0x4B,'xlsx zip magic PK');
var files=unzip(bytes);
['[Content_Types].xml','_rels/.rels','xl/workbook.xml','xl/styles.xml',
 'xl/worksheets/sheet1.xml','xl/worksheets/sheet7.xml','docProps/core.xml']
 .forEach(function(f){ok(!!files[f],'has '+f);});
var wb=files['xl/workbook.xml'];
['封面','目录','参数表','1总体与机构','2结构与零件','3搁置状态','4附录']
 .forEach(function(name){ok(wb.indexOf('name="'+name+'"')>=0,'sheet '+name);});
ok(wb.indexOf('fullCalcOnLoad="1"')>=0,'fullCalcOnLoad');
ok(wb.indexOf('_xlnm.Print_Titles')>=0,'print titles defined');
var toc=files['xl/worksheets/sheet2.xml'];
ok(toc.indexOf('<hyperlink')>=0&&toc.indexOf("location=\"'参数表'!A1\"")>=0,'toc hyperlinks');
var param=files['xl/worksheets/sheet3.xml'];
ok(param.indexOf('dataValidation')>=0,'param data validations');
ok((param.match(/s="3"/g)||[]).length>50,'yellow input cells >50');
var ch1=files['xl/worksheets/sheet4.xml'],ch2=files['xl/worksheets/sheet5.xml'],
    ch3=files['xl/worksheets/sheet6.xml'],ap=files['xl/worksheets/sheet7.xml'];
[ch1,ch2,ch3,ap].forEach(function(x,i){
  ok(x.indexOf('conditionalFormatting')>=0,'sheet'+(i+4)+' conditional formatting');
  ok(x.indexOf('paperSize="9"')>=0,'sheet'+(i+4)+' A4');
  ok(x.indexOf('oddHeader')>=0&&x.indexOf('oddFooter')>=0,'sheet'+(i+4)+' header/footer');
});
var allXml=ch1+ch2+ch3+ap;
var formulaCount=(allXml.match(/<f>/g)||[]).length;
ok(formulaCount>=30,'live formulas >=30 got '+formulaCount);
ok((allXml.match(/IF\(/g)||[]).length>=15,'IF verdicts >=15');
ok(allXml.indexOf("'参数表'!")>=0,'formulas reference 参数表');
// 缓存值与计算核心一致
var vals=paramValues(param);
// 附录利用率行（第4行=8t@15m 工况，C 列利用率公式）
var utilF=cellFormula(ap,'C4');
ok(!!utilF,'appendix util formula exists');
approx(evalFormula(utilF,vals),res.ctrl.maxUtil,0.002,'appendix util eval = core');
approx(cellValue(ap,'C4'),res.ctrl.maxUtil,0.002,'appendix util cached = core');
var overF=cellFormula(ap,'D4');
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
var verdictF=cellFormula(ap,'F4');
ok(!!verdictF&&verdictF.indexOf('IF(C4<=1')===0,'appendix verdict IF');
// 默认 0 不满足（缓存结论）
ok(ap.indexOf('不满足')<0||(ap.match(/<v>不满足<\/v>/g)||[]).length===0,'appendix no cached fail');
ok((ch1.match(/<v>不满足<\/v>/g)||[]).length===0,'ch1 no cached fail');
ok((ch2.match(/<v>不满足<\/v>/g)||[]).length===0,'ch2 no cached fail');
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
    if(ff[x].indexOf('臂架强度')>0)ch2Xml=ff[x]; });
  return {files:ff,param:paramXml,ch2:ch2Xml,res:rr,bytes:bb};
}
var s2=paramSheetFor(2),s4=paramSheetFor(4),s8=paramSheetFor(8);
ok(!!s2.param&&!!s8.param,'section param sheet found');
ok(s2.param.indexOf('[ix1]')>0&&s2.param.indexOf('[ix2]')<0,'2 sections params only main+1');
ok(s4.param.indexOf('[ix3]')>0&&s4.param.indexOf('[ix4]')<0,'4 sections params main+3');
ok(s8.param.indexOf('[ix7]')>0,'8 sections params up to ix7');
ok(s8.bytes.length>s2.bytes.length,'xlsx grows with sections');
ok(s2.ch2.indexOf('伸二臂')<0,'2 sections ch2 no section2 rows');
ok(s8.ch2.indexOf('伸四臂')>0,'8 sections ch2 has section4 rows (sec7 root beyond radius, not participating)');
ok(s4.param.indexOf('回网页重新生成')>0,'boomSections note regenerate');

console.log('export: '+n+' assertions, '+fail+' failed');
process.exit(fail?1:0);

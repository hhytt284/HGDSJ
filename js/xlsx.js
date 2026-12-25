// HGDSJ 真 .xlsx 生成器（手写 OOXML，zip stored，无第三方库，浏览器与 Node 共用）
// 活公式引用「参数表」黄色单元格；结论列 IF 判定 + 条件格式红/绿；A4 打印设置。
(function(root,factory){ if(typeof module==='object'&&module.exports) module.exports=factory(); else root.HGDSJXlsx=factory(); })(typeof self!=='undefined'?self:this,function(){
'use strict';
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function colName(n){var s='';n++;while(n>0){var m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=(n-m-1)/26;}return s;}
// CRC32
var CRC_TABLE=null;
function crc32(bytes){
  if(!CRC_TABLE){CRC_TABLE=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRC_TABLE[n]=c>>>0;}}
  var crc=0xFFFFFFFF;
  for(var i=0;i<bytes.length;i++)crc=CRC_TABLE[(crc^bytes[i])&0xFF]^(crc>>>8);
  return (crc^0xFFFFFFFF)>>>0;
}
function zipStore(files){ // files:[{name,text}] -> Uint8Array
  var enc=new TextEncoder(),parts=[],central=[],offset=0;
  files.forEach(function(fl){
    var name=enc.encode(fl.name),data=enc.encode(fl.text),crc=crc32(data);
    var lh=new DataView(new ArrayBuffer(30));
    lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);
    lh.setUint16(8,0,true);lh.setUint16(10,0,true);lh.setUint16(12,0x21,true);
    lh.setUint32(14,crc,true);lh.setUint32(18,data.length,true);lh.setUint32(22,data.length,true);
    lh.setUint16(26,name.length,true);lh.setUint16(28,0,true);
    parts.push(new Uint8Array(lh.buffer),name,data);
    var ch=new DataView(new ArrayBuffer(46));
    ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);
    ch.setUint16(8,0x0800,true);ch.setUint16(10,0,true);ch.setUint16(12,0,true);ch.setUint16(14,0x21,true);
    ch.setUint32(16,crc,true);ch.setUint32(20,data.length,true);ch.setUint32(24,data.length,true);
    ch.setUint16(28,name.length,true);ch.setUint32(42,offset,true);
    central.push(new Uint8Array(ch.buffer),name);
    offset+=30+name.length+data.length;
  });
  var centralSize=central.reduce(function(a,p){return a+p.length},0);
  var end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);
  end.setUint32(12,centralSize,true);end.setUint32(16,offset,true);
  parts=parts.concat(central);parts.push(new Uint8Array(end.buffer));
  var total=parts.reduce(function(a,p){return a+p.length},0),out=new Uint8Array(total),pos=0;
  parts.forEach(function(p){out.set(p,pos);pos+=p.length;});
  return out;
}
// 样式索引
var ST={normal:0,title:1,hdr:2,input:3,gen:4,ok:5,fail:6,label:7,
  n0:8,n1:9,n2:10,n3:11,wrap:12,link:13,
  res:14,res0:15,res1:16,res2:17,res3:18,key:19,key0:20,key1:21,key2:22,key3:23,
  chap:24,sub:25,headRed:26,note:27};
function resStyle(fmt,key){
  if(key)return fmt==='n0'?ST.key0:fmt==='n1'?ST.key1:fmt==='n3'?ST.key3:fmt==='n2'?ST.key2:ST.key;
  return fmt==='n0'?ST.res0:fmt==='n1'?ST.res1:fmt==='n3'?ST.res3:fmt==='n2'?ST.res2:ST.res;
}
function stylesXml(){
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
  +'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
  +'<numFmts count="4"><numFmt numFmtId="167" formatCode="0.0"/><numFmt numFmtId="164" formatCode="#,##0"/><numFmt numFmtId="165" formatCode="0.00"/><numFmt numFmtId="166" formatCode="0.000"/></numFmts>'
  +'<fonts count="10">'
  +'<font><sz val="11"/><name val="Microsoft YaHei"/></font>'
  +'<font><b/><sz val="16"/><color rgb="FF14532D"/><name val="Microsoft YaHei"/></font>'
  +'<font><b/><sz val="11"/><color rgb="FF14532D"/><name val="Microsoft YaHei"/></font>'
  +'<font><b/><sz val="11"/><color rgb="FF137333"/><name val="Microsoft YaHei"/></font>'
  +'<font><b/><sz val="11"/><color rgb="FFB3261E"/><name val="Microsoft YaHei"/></font>'
  +'<font><u/><sz val="11"/><color rgb="FF1D4ED8"/><name val="Microsoft YaHei"/></font>'
  +'<font><b/><sz val="11"/><color rgb="FFC00000"/><name val="Microsoft YaHei"/></font>'
  +'<font><b/><sz val="13"/><color rgb="FFFFFFFF"/><name val="Microsoft YaHei"/></font>'
  +'<font><b/><sz val="11"/><color rgb="FF22302A"/><name val="Microsoft YaHei"/></font>'
  +'<font><b/><sz val="12"/><color rgb="FFC00000"/><name val="Microsoft YaHei"/></font>'
  +'</fonts>'
  +'<fills count="10"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'
  +'<fill><patternFill patternType="solid"><fgColor rgb="FFE3EFE6"/></patternFill></fill>'
  +'<fill><patternFill patternType="solid"><fgColor rgb="FFFFF3B0"/></patternFill></fill>'
  +'<fill><patternFill patternType="solid"><fgColor rgb="FFEFF3F0"/></patternFill></fill>'
  +'<fill><patternFill patternType="solid"><fgColor rgb="FFFDE8E8"/></patternFill></fill>'
  +'<fill><patternFill patternType="solid"><fgColor rgb="FFD9D9D9"/></patternFill></fill>'
  +'<fill><patternFill patternType="solid"><fgColor rgb="FF166534"/></patternFill></fill>'
  +'<fill><patternFill patternType="solid"><fgColor rgb="FFDCE8DE"/></patternFill></fill>'
  +'<fill><patternFill patternType="solid"><fgColor rgb="FFF2F2F2"/></patternFill></fill></fills>'
  +'<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>'
  +'<border><left style="thin"><color rgb="FFD5DED8"/></left><right style="thin"><color rgb="FFD5DED8"/></right>'
  +'<top style="thin"><color rgb="FFD5DED8"/></top><bottom style="thin"><color rgb="FFD5DED8"/></bottom><diagonal/></border></borders>'
  +'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
  +'<cellXfs count="28">'
  +'<xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf>'
  +'<xf numFmtId="0" fontId="1" fillId="0" borderId="0" applyFont="1"/>'
  +'<xf numFmtId="0" fontId="2" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="center" vertical="center"/></xf>'
  +'<xf numFmtId="0" fontId="0" fillId="3" borderId="1" applyFill="1" applyBorder="1"><alignment horizontal="center"/></xf>'
  +'<xf numFmtId="0" fontId="0" fillId="4" borderId="1" applyFill="1" applyBorder="1"><alignment horizontal="center"/></xf>'
  +'<xf numFmtId="0" fontId="3" fillId="0" borderId="1" applyFont="1" applyBorder="1"><alignment horizontal="center"/></xf>'
  +'<xf numFmtId="0" fontId="4" fillId="5" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="center"/></xf>'
  +'<xf numFmtId="0" fontId="2" fillId="0" borderId="1" applyFont="1" applyBorder="1"/>'
  +'<xf numFmtId="164" fontId="0" fillId="0" borderId="1" applyNumberFormat="1" applyBorder="1"><alignment horizontal="center"/></xf>'
  +'<xf numFmtId="167" fontId="0" fillId="0" borderId="1" applyNumberFormat="1" applyBorder="1"><alignment horizontal="center"/></xf>'
  +'<xf numFmtId="165" fontId="0" fillId="0" borderId="1" applyNumberFormat="1" applyBorder="1"><alignment horizontal="center"/></xf>'
  +'<xf numFmtId="166" fontId="0" fillId="0" borderId="1" applyNumberFormat="1" applyBorder="1"><alignment horizontal="center"/></xf>'
  +'<xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf>'
  +'<xf numFmtId="0" fontId="5" fillId="0" borderId="1" applyFont="1" applyBorder="1"/>'
  // 14-18 结果格灰底（传统计算书式），19-23 关键值红字加粗灰底
  +'<xf numFmtId="0" fontId="0" fillId="6" borderId="1" applyFill="1" applyBorder="1"><alignment horizontal="right"/></xf>'
  +'<xf numFmtId="164" fontId="0" fillId="6" borderId="1" applyNumberFormat="1" applyFill="1" applyBorder="1"><alignment horizontal="right"/></xf>'
  +'<xf numFmtId="167" fontId="0" fillId="6" borderId="1" applyNumberFormat="1" applyFill="1" applyBorder="1"><alignment horizontal="right"/></xf>'
  +'<xf numFmtId="165" fontId="0" fillId="6" borderId="1" applyNumberFormat="1" applyFill="1" applyBorder="1"><alignment horizontal="right"/></xf>'
  +'<xf numFmtId="166" fontId="0" fillId="6" borderId="1" applyNumberFormat="1" applyFill="1" applyBorder="1"><alignment horizontal="right"/></xf>'
  +'<xf numFmtId="0" fontId="6" fillId="6" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="right"/></xf>'
  +'<xf numFmtId="164" fontId="6" fillId="6" borderId="1" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="right"/></xf>'
  +'<xf numFmtId="167" fontId="6" fillId="6" borderId="1" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="right"/></xf>'
  +'<xf numFmtId="165" fontId="6" fillId="6" borderId="1" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="right"/></xf>'
  +'<xf numFmtId="166" fontId="6" fillId="6" borderId="1" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="right"/></xf>'
  // 24 章标题（白字绿底）25 节标题（浅绿底）26 工况标题红字 27 说明行
  +'<xf numFmtId="0" fontId="7" fillId="7" borderId="1" applyFont="1" applyFill="1" applyBorder="1"/>'
  +'<xf numFmtId="0" fontId="8" fillId="8" borderId="1" applyFont="1" applyFill="1" applyBorder="1"/>'
  +'<xf numFmtId="0" fontId="9" fillId="9" borderId="1" applyFont="1" applyFill="1" applyBorder="1"/>'
  +'<xf numFmtId="0" fontId="0" fillId="9" borderId="1" applyFill="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf>'
  +'</cellXfs>'
  +'<dxfs count="2">'
  +'<dxf><font><b/><color rgb="FFB3261E"/></font><fill><patternFill><bgColor rgb="FFFDE8E8"/></patternFill></fill></dxf>'
  +'<dxf><font><b/><color rgb="FF137333"/></font><fill><patternFill><bgColor rgb="FFE6F4EA"/></patternFill></fill></dxf>'
  +'</dxfs></styleSheet>';
}
function cellXml(r,c,v,style,formula){
  var ref=colName(c)+(r+1),s=style!=null?' s="'+style+'"':'';
  if(formula!=null){
    if(typeof v==='string')return '<c r="'+ref+'"'+s+' t="str"><f>'+esc(formula)+'</f><v>'+esc(v)+'</v></c>';
    return '<c r="'+ref+'"'+s+'><f>'+esc(formula)+'</f><v>'+(isFinite(v)?v:0)+'</v></c>';
  }
  if(v==null||v==='')return '<c r="'+ref+'"'+s+'/>';
  if(typeof v==='number'&&isFinite(v))return '<c r="'+ref+'"'+s+'><v>'+v+'</v></c>';
  return '<c r="'+ref+'"'+s+' t="inlineStr"><is><t xml:space="preserve">'+esc(v)+'</t></is></c>';
}
function sheetXml(sh,projectName){
  var rows=sh.rows.map(function(cells,r){
    return '<row r="'+(r+1)+'"'+(sh.rowHeights&&sh.rowHeights[r]?' ht="'+sh.rowHeights[r]+'" customHeight="1"':'')+'>'
      +cells.map(function(cell,c){
        if(cell==null)return '';
        if(typeof cell==='object')return cellXml(r,c,cell.v,cell.s,cell.f);
        return cellXml(r,c,cell,ST.normal);
      }).join('')+'</row>';
  }).join('');
  var cols=(sh.widths||[]).map(function(w,i){
    return '<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>';
  }).join('');
  var links=(sh.hyperlinks||[]).map(function(h){
    return '<hyperlink ref="'+h.ref+'" location="'+esc(h.location)+'" display="'+esc(h.display)+'"/>';
  }).join('');
  var cf='';
  if(sh.condVerdictCol!=null&&sh.rows.length>2){
    var col=colName(sh.condVerdictCol),range=col+'2:'+col+sh.rows.length;
    cf='<conditionalFormatting sqref="'+range+'">'
      +'<cfRule type="expression" dxfId="0" priority="1"><formula>LEFT($'+col+'2,3)="不安全"</formula></cfRule>'
      +'<cfRule type="expression" dxfId="1" priority="2"><formula>LEFT($'+col+'2,2)="安全"</formula></cfRule>'
      +'</conditionalFormatting>';
  }
  var dv='';
  if(sh.validations&&sh.validations.length){
    dv='<dataValidations count="'+sh.validations.length+'">'
      +sh.validations.map(function(v){
        var o=(typeof v==='string')?{ref:v,op:'greaterThan',msg:'须填正数，填错请回网页修正后重新生成'}:v;
        return '<dataValidation type="decimal" operator="'+o.op+'" allowBlank="0" showErrorMessage="1" '
          +'errorTitle="参数校验" error="'+esc(o.msg)+'" sqref="'+o.ref+'"><formula1>0</formula1></dataValidation>';
      }).join('')+'</dataValidations>';
  }
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    +'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
    +'<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'
    +'<sheetViews><sheetView workbookViewId="0">'
    +(sh.freeze?'<pane ySplit="'+sh.freeze+'" topLeftCell="A'+(sh.freeze+1)+'" activePane="bottomLeft" state="frozen"/>':'')
    +'</sheetView></sheetViews>'
    +'<sheetFormatPr defaultRowHeight="16"/>'
    +'<cols>'+cols+'</cols><sheetData>'+rows+'</sheetData>'
    +(links?'<hyperlinks>'+links+'</hyperlinks>':'')+cf+dv
    +'<pageSetup paperSize="9" orientation="'+(sh.orientation||'landscape')+'" fitToWidth="1" fitToHeight="0"/>'
    +'<pageMargins left="0.4" right="0.4" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>'
    +'<headerFooter><oddHeader><center>'+esc(projectName||'HGDSJ 计算书')+'</center></oddHeader>'
    +'<oddFooter><center>第 &amp;P 页 / 共 &amp;N 页</center></oddFooter></headerFooter>'
    +'</worksheet>';
}
// 主入口：book={meta,params,chart,chapters,appendixRows,norms,pending,summary}
// params:[{key,label,value,unit,note,gen}] gen=true 为生成值（灰），否则黄色可改
// 行 xlF/xlVerdictF 中占位符 {P:key} {C:i:radius|swl} {D}（本行结果格）
function buildXlsx(book){
  var meta=book.meta||{};
  // ---- 参数表布局（先定行号，公式占位符据此替换）----
  var paramRows=[],cellOf={},validations=[];
  paramRows.push([{v:'参数',s:ST.hdr},{v:'值（黄色可改，改后各章活公式自动重算）',s:ST.hdr},{v:'单位',s:ST.hdr},{v:'说明',s:ST.hdr}]);
  book.params.forEach(function(pr){
    var r=paramRows.length;
    cellOf[pr.key]="'参数表'!$B$"+(r+1);
    if(!pr.gen&&typeof pr.value==='number'&&!pr.allowAny)
      validations.push({ref:'B'+(r+1),op:pr.allowZero?'greaterThanOrEqual':'greaterThan',
        msg:pr.allowZero?'须填非负数，填错请回网页修正后重新生成':'须填正数，填错请回网页修正后重新生成'});
    paramRows.push([{v:pr.label,s:ST.label},
      {v:pr.value,s:pr.gen?ST.gen:ST.input},
      {v:pr.unit||'',s:ST.normal},{v:pr.note||'',s:ST.wrap}]);
  });
  paramRows.push([{v:'载荷表（黄色可改）',s:ST.title}]);
  paramRows.push([{v:'工况',s:ST.hdr},{v:'半径 R',s:ST.hdr},{v:'SWL',s:ST.hdr},{v:'单位：m / t',s:ST.hdr}]);
  var chartCells=book.chart.map(function(c,i){
    var r=paramRows.length;
    validations.push('B'+(r+1),'C'+(r+1));
    paramRows.push([{v:'工况 '+(i+1),s:ST.label},{v:c.radius_m,s:ST.input},{v:c.swl_t,s:ST.input},{v:'',s:ST.normal}]);
    return {radius:"'参数表'!$B$"+(r+1),swl:"'参数表'!$C$"+(r+1)};
  });
  function subst(formula,rowRef){
    if(!formula)return null;
    return formula.replace(/\{P:([A-Za-z0-9_]+)\}/g,function(m,k){return cellOf[k]||'0';})
      .replace(/\{C:(\d+):(radius|swl)\}/g,function(m,i,f){return chartCells[+i][f];})
      .replace(/\{D\}/g,rowRef||'D2');
  }
  function verdictFormula(f){
    return f?f.replace(/不满足/g,'不安全').replace(/"满足"/g,'"安全"'):f;
  }
  function bookRow(rw,r){
    var resultRef='D'+(r+1);
    var st=resStyle(rw.fmt,rw.key);
    var resultCell;
    if(rw.xlF)resultCell={v:(typeof rw.resultNum==='number'?rw.resultNum:0),s:st,f:subst(rw.xlF,resultRef)};
    else resultCell={v:rw.result,s:st};
    var verdictCell;
    if(rw.xlVerdictF)verdictCell={v:rw.verdict,s:rw.pass===false?ST.fail:ST.ok,
      f:subst(verdictFormula(rw.xlVerdictF),resultRef)};
    else verdictCell={v:rw.verdict,s:rw.pass===false?ST.fail:(rw.pass===true?ST.ok:ST.normal)};
    return [{v:rw.no||'',s:ST.normal},{v:rw.item+(rw.lc?' ['+rw.lc+']':''),s:ST.normal},{v:rw.formula,s:ST.wrap},
      resultCell,{v:rw.unit,s:ST.normal},verdictCell];
  }
  var HDR=['编号','项目','符号或公式','数值','单位','结论'].map(function(h){return{v:h,s:ST.hdr};});
  function chapterSheet(ch){
    var rows=[HDR];
    ch.rows.forEach(function(rw){
      rows.push(bookRow({no:'',item:rw.item,formula:rw.formula,result:rw.result,unit:rw.unit,
        verdict:rw.pass===true?'安全':(rw.pass===false?'不安全':rw.verdict),pass:rw.pass,
        xlF:rw.xlF,xlVerdictF:rw.xlVerdictF,resultNum:rw.resultNum,fmt:rw.fmt},rows.length));
    });
    return {name:ch.title.replace(/\s/g,''),rows:rows,widths:[12,30,52,16,12,16],
      freeze:1,condVerdictCol:5,orientation:'landscape'};
  }
  // 传统版式：bookChapters 按 sheet 分组（1/2 章同表，其余一章一表）
  function bookSheets(){
    var groups=[],byName={};
    (book.bookChapters||[]).forEach(function(ch){
      if(!byName[ch.sheet]){byName[ch.sheet]={name:ch.sheet,rows:[HDR],widths:[12,30,52,16,12,16],
        freeze:1,condVerdictCol:5,orientation:'landscape'};groups.push(byName[ch.sheet]);}
      var sh=byName[ch.sheet];
      sh.rows.push([{v:ch.no,s:ST.chap},{v:ch.title,s:ST.chap},
        {v:'',s:ST.chap},{v:'',s:ST.chap},{v:'',s:ST.chap},{v:'',s:ST.chap}]);
      ch.blocks.forEach(function(b){
        if(b.type==='heading'){
          var st=b.red?ST.headRed:ST.sub;
          sh.rows.push([{v:b.no,s:st},{v:b.title,s:st},{v:'',s:st},{v:'',s:st},{v:'',s:st},{v:'',s:st}]);
        }else if(b.type==='note'){
          sh.rows.push([{v:'说明',s:ST.note},{v:b.text,s:ST.note},
            {v:'',s:ST.note},{v:'',s:ST.note},{v:'',s:ST.note},{v:'',s:ST.note}]);
        }else if(b.type==='fig'){
          sh.rows.push([{v:'图',s:ST.note},{v:b.title,s:ST.note},
            {v:'示意图见网页版计算书预览（Excel 未内嵌图片）',s:ST.note},
            {v:'',s:ST.note},{v:'',s:ST.note},{v:'',s:ST.note}]);
        }else if(b.type==='rows'){
          b.rows.forEach(function(rw){sh.rows.push(bookRow(rw,sh.rows.length));});
        }
      });
    });
    return groups;
  }
  var chapterSheets=(book.bookChapters&&book.bookChapters.length)?bookSheets():book.chapters.map(chapterSheet);
  // ---- 封面 ----
  var coverRows=[
    [{v:'HGDSJ 船用起重机计算书',s:ST.title}],
    [{v:'型号',s:ST.label},{v:meta.model,s:ST.normal},{v:'机型',s:ST.label},{v:meta.craneTypeName,s:ST.normal}],
    [{v:'项目/船名',s:ST.label},{v:meta.project,s:ST.normal},{v:'计算书编号',s:ST.label},{v:meta.docNo,s:ST.normal}],
    [{v:'版本',s:ST.label},{v:meta.version,s:ST.normal},{v:'日期',s:ST.label},{v:meta.date,s:ST.normal}],
    [{v:'编制',s:ST.label},{v:meta.author||'',s:ST.normal},{v:'校对',s:ST.label},{v:meta.checker||'',s:ST.normal}],
    [{v:'审核',s:ST.label},{v:meta.approver||'',s:ST.normal}],
    [{v:'载荷表',s:ST.label},{v:book.chart.map(function(c){return c.swl_t+'t@'+c.radius_m+'m';}).join(' / '),s:ST.normal}],
    [{v:'控制工况',s:ST.label},{v:meta.controlCase,s:ST.normal}],
    [{v:'校核结论',s:ST.label},{v:meta.summaryText,s:meta.failN?ST.fail:ST.ok}],
    [{v:'使用说明',s:ST.label},{v:'改「参数表」黄色单元格，各章关键结果与结论按活公式自动重算；几何 Tmax 扫描值为生成时状态（参数表灰色格），改铰点几何后请回网页重新生成；控制仰角处 T(α) 已在第3章以活公式复算校验。示意图见网页预览（本文件未内嵌图片）。',s:ST.wrap}],
    [{v:'免责声明',s:ST.label},{v:'初步核算辅助，不替代有限元分析、详细图纸、持证工程师校核与船级社送审。规范只引条款号，模板默认值须按图纸与厂家资料核对。',s:ST.wrap}]
  ];
  // ---- 目录（超链接跳工作表）----
  var tocNames=['封面','参数表'].concat(chapterSheets.map(function(s){return s.name})).concat(['接口载荷','附录','规范对应']);
  var tocRows=[[{v:'目录（点击跳转工作表）',s:ST.title}]],tocLinks=[];
  tocNames.forEach(function(n,i){
    tocRows.push([{v:(i+1)+'. '+n,s:ST.link}]);
    tocLinks.push({ref:'A'+(i+2),location:"'"+n+"'!A1",display:n});
  });
  // ---- 附录 ----
  var apRows=[[{v:'附录',s:ST.title}],[{v:'附录A 多工况载荷表逐行结果',s:ST.sub}],
    ['工况','控制截面','最大利用率','倾覆力矩 kN·m','单栓载荷 kN','结论'].map(function(h){return{v:h,s:ST.hdr};})];
  book.appendixRows.forEach(function(rw,i){
    var r=apRows.length;
    apRows.push([{v:rw.case,s:ST.normal},{v:rw.ctrlSection,s:ST.normal},
      rw.xlUtilF?{v:rw.util,s:ST.n2,f:subst(rw.xlUtilF,'C'+(r+1))}:{v:+rw.util.toFixed(3),s:ST.n2},
      rw.xlOverturnF?{v:Math.round(rw.overturn),s:ST.n0,f:subst(rw.xlOverturnF,'D'+(r+1))}:{v:Math.round(rw.overturn),s:ST.n0},
      rw.xlBoltF?{v:Math.round(rw.bolt),s:ST.n0,f:subst(rw.xlBoltF,'E'+(r+1))}:{v:Math.round(rw.bolt),s:ST.n0},
      rw.xlUtilF?{v:rw.pass?'安全':'不安全',s:rw.pass?ST.ok:ST.fail,
        f:'IF(C'+(r+1)+'<=1,"安全","不安全")'}:{v:rw.pass?'安全':'不安全',s:rw.pass?ST.ok:ST.fail}]);
  });
  apRows.push([{v:'附录B 校核结论汇总（按载荷组合工况分组）',s:ST.title}],
    ['工况','安全项数','不安全项数'].map(function(h){return{v:h,s:ST.hdr};}));
  (book.verdictByLc||[]).forEach(function(g){
    apRows.push([{v:g.id+' '+g.name,s:ST.normal},{v:g.pass,s:ST.n0},{v:g.fail,s:ST.n0}]);});
  apRows.push([{v:'安全项数',s:ST.label},{v:meta.passN,s:ST.n0},{v:'不安全项数',s:ST.label},{v:meta.failN,s:ST.n0}],
    [{v:'附录C 规范出处（只引条款号）',s:ST.title}],
    ['规范','名称','本计算书用途'].map(function(h){return{v:h,s:ST.hdr};}));
  book.norms.forEach(function(n){apRows.push([{v:n[0],s:ST.normal},{v:n[1],s:ST.wrap},{v:n[2],s:ST.wrap}]);});
  apRows.push([{v:'附录D 厂家确认 / 待确认清单（按当前输入与开关自动生成）',s:ST.title}]);
  book.pending.forEach(function(t,i){apRows.push([{v:i+1,s:ST.n0},{v:t,s:ST.wrap}]);});

  // ---- 甲板接口载荷 sheet（活公式引用参数表/载荷表） ----
  var ifaceRows=[[{v:'基座/甲板接口载荷（供船厂甲板加强校核）',s:ST.title}],
    [{v:'坐标系：原点在回转中心基座底法兰面，Z 向上；θ=0° 臂架沿 +X，θ=90° 沿 +Y。未含船体运动加速度（海况版另算）与疲劳谱。',s:ST.wrap}],
    ['工况','Fz (kN)','Fx θ0/θ90 (kN)','Fy θ0/θ90 (kN)','Mx θ0/θ90 (kN·m)','My θ0/θ90 (kN·m)','Mz (kN·m)','说明']
      .map(function(h){return{v:h,s:ST.hdr};})];
  (book.deckInterface||[]).forEach(function(x){
    var r=ifaceRows.length;
    var fzCell={v:Math.round(x.Fz_kN),s:ST.n0};
    var myCell={v:Math.round(x.My0_kNm),s:ST.n0};
    // LC2 Fz/My 活公式在第9章 9.5 节（引用倾覆/垂向活公式）；本表试验/搁置引用参数表生成值
    if(x.id==='LC4'){fzCell.f=subst('{P:ifaceTestFzGen}','B'+(r+1));myCell.f=subst('{P:ifaceTestMGen}','F'+(r+1));}
    if(x.id==='LC3'){fzCell.f=subst('{P:ifaceStowFzGen}','B'+(r+1));myCell.f=subst('{P:ifaceStowMGen}','F'+(r+1));}
    ifaceRows.push([{v:x.id+' '+x.name,s:ST.normal},fzCell,
      {v:Math.round(x.Fx0_kN)+'/'+Math.round(x.Fx90_kN),s:ST.normal},
      {v:Math.round(x.Fy0_kN)+'/'+Math.round(x.Fy90_kN),s:ST.normal},
      {v:Math.round(x.Mx0_kNm)+'/'+Math.round(x.Mx90_kNm),s:ST.normal},
      myCell,{v:Math.round(x.Mz_kNm),s:ST.n0},{v:x.note,s:ST.wrap}]);
  });
  ifaceRows.push([{v:'载荷组合工况与分工况许用（BV η 与 CCS n 取严，搁置判定保留 LC1 许用）',s:ST.title}],
    ['工况','BV 工况','CCS 工况','CCS n','BV η','采用许用 (MPa)','判定采用 (MPa)','载荷组合']
      .map(function(h){return{v:h,s:ST.hdr};}));
  (book.loadCases||[]).forEach(function(x){
    ifaceRows.push([{v:x.id+' '+x.name,s:ST.normal},{v:x.bvCase,s:ST.wrap},{v:x.ccsCase,s:ST.normal},
      {v:x.ccsN==null?'—':x.ccsN,s:ST.normal},{v:x.bvEta==null?'—':x.bvEta,s:ST.normal},
      {v:x.allow_MPa==null?'—':Math.round(x.allow_MPa*10)/10,s:ST.normal},
      {v:x.adoptedForCheck_MPa==null?'—':Math.round(x.adoptedForCheck_MPa*10)/10,s:ST.normal},
      {v:x.loads,s:ST.wrap}]);
  });
  var sheets=[
    {name:'封面',rows:coverRows,widths:[18,44,18,30],orientation:'portrait'},
    {name:'目录',rows:tocRows,widths:[40],hyperlinks:tocLinks,orientation:'portrait'},
    {name:'参数表',rows:paramRows,widths:[38,30,14,52],freeze:1,validations:validations,orientation:'portrait'}
  ].concat(chapterSheets).concat([
    {name:'接口载荷',rows:ifaceRows,widths:[34,14,18,18,20,20,14,52],freeze:3,orientation:'landscape'},
    {name:'附录',rows:apRows,widths:[20,18,16,18,16,16],freeze:2,condVerdictCol:5,orientation:'landscape'},
    {name:'规范对应',rows:[[{v:'逐章规范对应表（只引条款号与系数，条文以持证版原文为准）',s:ST.title}],
      ['章/校核项','BV NR526 R05 2026-01','CCS 起重设备2007(+2016)','CCS 材料与焊接2025','采用值','一致性']
        .map(function(h){return{v:h,s:ST.hdr};})]
      .concat((book.normMap||[]).map(function(n){return n.map(function(c){return{v:c,s:ST.wrap};});})),
     widths:[22,42,42,30,30,44],freeze:2,orientation:'landscape'}
  ]);

  var projectName=(meta.model||'HGDSJ')+' 计算书 '+(meta.docNo||'');
  var files=[];
  files.push({name:'[Content_Types].xml',text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    +'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    +'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    +'<Default Extension="xml" ContentType="application/xml"/>'
    +'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
    +sheets.map(function(s,i){return '<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';}).join('')
    +'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
    +'<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
    +'</Types>'});
  files.push({name:'_rels/.rels',text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    +'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
    +'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
    +'</Relationships>'});
  var printTitles=sheets.map(function(s,i){
    return s.freeze?'<definedName name="_xlnm.Print_Titles" localSheetId="'+i+'">\''+s.name+'\'!$1:$'+s.freeze+'</definedName>':'';
  }).join('');
  files.push({name:'xl/workbook.xml',text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    +'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
    +'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'
    +sheets.map(function(s,i){return '<sheet name="'+esc(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>';}).join('')
    +'</sheets><definedNames>'+printTitles+'</definedNames>'
    +'<calcPr fullCalcOnLoad="1"/></workbook>'});
  files.push({name:'xl/_rels/workbook.xml.rels',text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    +'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    +sheets.map(function(s,i){return '<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>';}).join('')
    +'<Relationship Id="rId'+(sheets.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
    +'</Relationships>'});
  files.push({name:'xl/styles.xml',text:stylesXml()});
  sheets.forEach(function(s,i){
    files.push({name:'xl/worksheets/sheet'+(i+1)+'.xml',text:sheetXml(s,projectName)});
  });
  files.push({name:'docProps/core.xml',text:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    +'<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
    +'xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>'+esc(projectName)+'</dc:title>'
    +'<dc:creator>HGDSJ 参数化计算生成器</dc:creator></cp:coreProperties>'});
  return zipStore(files);
}
return {buildXlsx:buildXlsx,zipStore:zipStore,crc32:crc32};
});

#!/usr/bin/env python3
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
import os
OUT=os.path.expanduser("~/workspace/your_files/3T22M直臂伸缩船用起重机-计算书v1.0-BV-API2C.xlsx")
wb=Workbook(); NAVY="1F3864"; LIGHT="D9E2F3"; YEL="FFF2CC"; GREY="F2F2F2"; RED="FCE4EC"; GREEN="E2EFDA"
thin=Side(style="thin",color="B0B0B0"); border=Border(left=thin,right=thin,top=thin,bottom=thin)
def setup(ws,widths,title):
    ws.title=title; ws.sheet_properties.pageSetUpPr.fitToPage=True
    ws.page_setup.orientation="landscape"; ws.page_setup.fitToWidth=1; ws.page_setup.fitToHeight=0; ws.page_setup.paperSize=ws.PAPERSIZE_A3
    for i,w in enumerate(widths,1): ws.column_dimensions[get_column_letter(i)].width=w
    ws.freeze_panes="A4"
def put(ws,r,c,v,bold=False,fill=None,fmt=None):
    cell=ws.cell(row=r,column=c,value=v); cell.font=Font(bold=bold,size=11)
    cell.alignment=Alignment(vertical="center",wrap_text=True,horizontal="left" if c<=2 else "center"); cell.border=border
    if fill: cell.fill=PatternFill("solid",fgColor=fill)
    if fmt: cell.number_format=fmt
    return cell
def head(ws,title,sub,cols,heads):
    ws.merge_cells(start_row=1,start_column=1,end_row=1,end_column=cols)
    put(ws,1,1,title,bold=True,fill=NAVY); ws.cell(row=1,column=1).font=Font(color="FFFFFF",bold=True,size=15); ws.row_dimensions[1].height=28
    ws.merge_cells(start_row=2,start_column=1,end_row=2,end_column=cols); put(ws,2,1,sub,fill=YEL); ws.row_dimensions[2].height=44
    for c,v in enumerate(heads,1):
        put(ws,3,c,v,bold=True,fill=NAVY); ws.cell(row=3,column=c).font=Font(color="FFFFFF",bold=True)
def rows(ws,data,start=4,h=30):
    r=start
    for row in data:
        for c,v in enumerate(row,1):
            fill=RED if (isinstance(v,str) and "超限" in v) else (GREEN if (isinstance(v,str) and v.startswith("通过")) else None)
            fmt="0.0" if isinstance(v,float) else None
            put(ws,r,c,v,bold=(c==1),fill=fill,fmt=fmt)
        ws.row_dimensions[r].height=h; r+=1
    return r

# 封面
ws=wb.active; setup(ws,[30,95],"封面与结论")
head(ws,"3T22M 直臂伸缩船用起重机 计算书 v1.0","参照：用户提供的 JE-3T22M-TB-00JS 计算书（BV 2011版口径）。本版按 BV NR526（2026-01+2026-07修订）为主认证路线、API Spec 2C 第8版为合同补充，动载取包络复核。方案/送审前计算，不能直接下料制造。",2,["项目","内容"])
rows(ws,[
 ["型式","液压直臂伸缩（主臂+伸一+伸二+伸三），360°回转，港内作业，无载人"],
 ["载荷表（参照书）","3t@22m / 8t@15m / 15t@5m，最小半径3m"],
 ["主结论","3t@22m与15t@5m工况API包络下通过；8t@15m工况伸二臂超限（利用率1.05），须加强截面或降额至约7.5t@15m，二选一后才能送审"],
 ["连带超限/裕量不足","钢丝绳安全系数降至3.87（建议改32mm绳）；回转减速机扭矩裕量几乎为零（建议升一档）；起升压力升至约24MPa（泵/溢流阀须复核）"],
 ["参照书审计","发现多处公式引用错误（见审计表），参照书数值不能整表照抄送审"],
 ["下一步","确认：①8t@15m保留（加强）还是降额 ②电制440V/60Hz是否沿用 ③安装船型/基座接口尺寸。确认后出GA图+详细计算书送BV预审"],
],h=40)

# 设计依据
ws=wb.create_sheet(); setup(ws,[34,22,16,62],"1-2设计依据与参数")
head(ws,"1 概述 / 2 主要技术参数","黄色为可改输入。BV港内口径：作业系数ψd=1.05、起升系数ψh=1.10（下限），合成1.155；API 2C onboard动载系数下限1.33。包络取1.33，即载荷部分放大1.152倍。",4,["参数","数值","单位","依据/说明"])
data=[
 ["SWL @22m",3,"t","参照书2.1"],
 ["SWL @15m",8,"t","参照书2.1，控制工况"],
 ["SWL @5m",15,"t","参照书2.1"],
 ["最小半径",3,"m",""],
 ["起升速度 15t / 3t","10 / 15","m/min","参照书2.3"],
 ["起升高度",90,"m","绳长/卷筒容量须复核"],
 ["回转速度 / 角度","0.6 / 360","r/min / °",""],
 ["变幅时间","~75","s","参照书计算79s"],
 ["横倾 / 纵倾","5 / 2","°","BV港内最低要求"],
 ["工作风速",20,"m/s","风压0.245kPa"],
 ["电机","2×37kW Y225S-4-H","AC440V 60Hz","电制待确认，IP44/F级/S1"],
 ["BV合成系数 ψd·ψh",1.155,"-","1.05×1.10"],
 ["API包络系数 Cv",1.33,"-","onboard下限，港内补充口径"],
 ["载荷放大比",1.152,"-","1.33/1.155"],
 ["臂架材料 AH36 fy",355,"MPa","许用[σ]=355/(1.5×1.022)=231.6MPa（参照书口径，送审按NR526现行版复核）"],
 ["吊钩自重",350,"kg",""],
]
r=rows(ws,data,h=24)
for i in range(4,4+len(data)): ws.cell(row=i,column=2).fill=PatternFill("solid",fgColor=YEL)

# 吊臂
ws=wb.create_sheet(); setup(ws,[26,18,18,18,18,44],"3吊臂强度")
head(ws,"3 吊臂强度与稳定性（API包络复核）","参照书应力为BV旧口径；本版载荷弯矩部分×1.152、自重部分不变。许用231.6MPa。",6,["工况/截面","参照书应力MPa","API包络应力MPa","利用率","判定","整改"])
rows(ws,[
 ["3t@22 伸三臂",125.2,141.0,0.61,"通过","—"],
 ["3t@22 伸二臂",162.3,180.1,0.78,"通过","—"],
 ["3t@22 伸一臂",174.7,191.3,0.83,"通过","—"],
 ["3t@22 主臂",133.2,142.7,0.62,"通过","—"],
 ["8t@15 伸二臂",214.3,242.4,1.05,"超限","截面Ix至少+5%（建议翼缘加厚2mm并重算自重/滑块力），或降额至7.5t@15m"],
 ["8t@15 伸一臂",191.2,214.2,0.93,"通过（裕量小）","加强伸二时一并复核，目标利用率≤0.90"],
 ["8t@15 主臂",169.7,186.1,0.80,"通过","—"],
 ["15t@5 主臂",88.7,98.8,0.43,"通过","—"],
 ["滑块挤压","12.2MPa","—","—","通过","参照书3.3.5，滑块材料许用须厂家确认"],
 ["臂架自重","主臂6747+伸一1428+伸二1112+伸三1230+油缸1330kg","—","—","—","整机估重约18~20t（含基座/机构），甲板承重须校核"],
],h=34)

# 回转支承
ws=wb.create_sheet(); setup(ws,[34,20,20,58],"4回转支承")
head(ws,"4 回转支承受力与选型","参照书4章。倾覆力矩由8t@15m控制。",4,["项目","参照书值","API包络估值","说明"])
rows(ws,[
 ["自重倾覆力矩 M1","860 kN·m","860","不变"],
 ["起升倾覆力矩 M2 (8t@15)","1418 kN·m","1634","×1.152"],
 ["惯性/风/倾斜 M3+M4+M5","253 kN·m","~285","倾斜项随载荷放大"],
 ["总倾覆力矩 M倾","2531 kN·m","~2779","回转支承选型按此复核厂家载荷曲线"],
 ["垂直载荷 V","289 kN","~305",""],
 ["回转支承型号","013.40.2000","待厂家复核","Z=109,m=16,内圈螺栓圆1891mm,48×M30 10.9级"],
 ["螺栓最大载荷/应力","105.5kN / 188MPa","~116kN / 207MPa","10.9级屈服900MPa，通过；预紧力/防松按厂家工艺"],
 ["回转阻力矩 M阻","312 kN·m","~340","倾斜阻力矩194kN·m占大头"],
],h=30)

# 机构
ws=wb.create_sheet(); setup(ws,[34,24,24,52],"5-6起升回转机构")
head(ws,"5 起升机构 / 6 回转机构选型","参照书5-6章，API包络下压力/扭矩同比例上升。",4,["项目","参照书选型","API包络复核","判定/整改"])
rows(ws,[
 ["钢丝绳","35W×K7-30-2160 单倍率，MBL775kN","Smax 165→200kN，安全系数4.55→3.87","超限风险：改32mm绳（MBL约882kN，SF约4.4）并复核卷筒/滑轮绳槽，或改双倍率"],
 ["卷筒/减速机","D600mm，扭矩62kN·m，选70kN·m","扭矩约75kN·m","超限：减速机升一档（≥85kN·m）"],
 ["起升马达","A6WM170，ΔP20.0MPa","ΔP约24.2MPa","泵额定/溢流设定须≥28MPa档复核"],
 ["起升速度","12.4~14.7m/min","不变","满足10m/min（15t）要求"],
 ["起升功率","57.8kW","约70kW","2×37=74kW，裕量小；同时动作组合须锁定"],
 ["回转减速机×2","扭矩22.6kN·m，选25kN·m","约24.6kN·m","裕量≈0：升一档（≥32kN·m）"],
 ["回转马达","90M55S1×2，ΔP20.1MPa","约21.9MPa","复核"],
 ["回转速度","0.55r/min","不变","接近0.6要求"],
],h=38)

# 油缸
ws=wb.create_sheet(); setup(ws,[30,26,22,22,40],"7-10油缸")
head(ws,"7 变幅油缸 / 8-10 伸缩油缸","参照书7-10章。稳定性安全系数要求n=3.5（参照书BV口径）。",5,["油缸","型号（参照书）","推力kN","稳定系数","判定"])
rows(ws,[
 ["变幅×2","HSGL220/160-2615",1504,6.36,"通过；但推力来源公式有误（审计表#1），须按三工况重算后定版"],
 ["伸三","HSGL110/90-4100",52.6,7.40,"通过"],
 ["伸二","HSGL125/100-4000",93.8,6.65,"通过；8t工况滑块力须随加强方案重算"],
 ["伸一","HSGL140/110-4000",158.8,5.75,"通过"],
 ["泵站","XPI47×2，电机2×37kW","最大压力20.7MPa","—","API包络下约24.7MPa，泵/阀/管路压力等级升档复核"],
],h=36)

# 零部件
ws=wb.create_sheet(); setup(ws,[34,24,24,52],"11-15零部件")
head(ws,"11 泵站 / 12 零部件 / 13-15 螺栓与立柱","参照书11-15章。",4,["项目","参照书结果","复核","判定"])
rows(ws,[
 ["吊臂前支点轴B","40Cr调质 d120，应力305MPa","许用590MPa","通过（许用口径送审复核）"],
 ["吊臂后支点轴A","40Cr调质 d175，应力270MPa","许用590MPa","通过"],
 ["基座筒体","H36，应力56MPa","许用267MPa","通过，裕量大"],
 ["回转支承螺栓","48×M30 10.9，应力188MPa","API包络207MPa","通过"],
 ["绞车底脚螺栓","12×M30 8.8，合成应力46MPa","许用256MPa","通过；扭矩随绳拉力上升仍裕量充足"],
 ["回转立柱","组合应力33MPa","许用267MPa","通过"],
 ["试验载荷","—","3t工况3.75t / 8t工况10t / 15t工况18.75t（1.25SWL港内口径）","试验大纲按BV+SOLAS定版"],
],h=34)

# 审计
ws=wb.create_sheet(); setup(ws,[8,52,52,30],"参照书审计清单")
head(ws,"参照计算书审计清单（不能照抄的原因）","以下为公式级核查结果。参照书框架与参数可参照，数值须逐项重算。",4,["#","问题","影响","处理"])
rows(ws,[
 ["1","3.1.2变幅力计算引用15t载荷（C57）算3t工况，又混用cos47°与15m半径","变幅油缸推力1504kN来源不可信","三工况分别重算取包络"],
 ["2","3.3.3伸一臂弯矩首项为ψψ·G0·G1（量纲错误，因G1≈L1数值巧合未爆）","8t伸一应力数值偶然接近","改ψψ·G0·L1重算"],
 ["3","4.1.5倾斜力矩M5=(M1+M2)×Δ（Δ为米，量纲错误）","倾覆力矩偏差约10%量级","按合成倾角5.39°重算"],
 ["4","全书按BV 2011版+CCS 2007版许用应力法","与现行NR526体系不一致","送审按NR526现行版逐条对齐"],
 ["5","未计API 2C动载1.33","8t伸二、钢丝绳、减速机三处超限/无裕量","本版包络复核，整改见各表"],
 ["6","无疲劳、局部屈曲、焊缝、船体接口加强计算","BV送审必缺项","详细设计阶段补齐"],
],h=40)

# 待确认
ws=wb.create_sheet(); setup(ws,[8,56,56],"待确认与下一步")
head(ws,"待确认与下一步","确认后进入阶段2：GA总布置图+详细计算书（框架/FEA）+BV预审资料清单。",3,["#","问题","影响"])
rows(ws,[
 ["1","8t@15m保留（加强伸二臂）还是降额7.5t@15m？","决定截面修改与载荷表"],
 ["2","电制沿用AC440V/60Hz，还是380V/50Hz？","电机/泵站选型"],
 ["3","装什么船？基座高度/甲板接口/停放姿态限制？","总布置与船体加强"],
 ["4","无线遥控/驾驶室？涂装等级？","配置与报价"],
 ["5","预算与交期？国产件比例？","选型档次"],
],h=32)

wb.save(OUT); print(OUT)

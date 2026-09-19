// Editorial serif figure, following the user's technical-handbook reference.
// Precise vector paths and live Times New Roman text; monochrome transcript memory.
const fs=require('fs'),path=require('path'),rough=require('roughjs');
const out=__dirname,W=1800,H=1636,g=rough.generator(),items=[];
const widths=require('./font-widths.json');
function measure(s,size,font='LabelRegular'){return [...s].reduce((n,c)=>n+(widths[font][c.codePointAt(0)]??500),0)*size/1000;}
function wrap(s,max,size){let rows=[],r='';for(const word of s.split(' ')){if(r && measure(r+' '+word,size)>max){rows.push(r);r=word;}else r+=(r?' ':'')+word;}if(r)rows.push(r);return rows;}
const INK='#202124',GRAY='#5f6062',PALE='#96979a',WHITE='#ffffff',METAL='#e5e5e5';
const YELLOW='#f5f3ed',GREEN='#edf3ee',RED='#f7eeed';
let seed=27628;
function shape(k,a,o={}){const d=g[k](...a,{stroke:INK,...o,strokeWidth:o.exactStroke??Math.min(o.strokeWidth??1.3,1.5),roughness:0,bowing:0,disableMultiStroke:true,disableMultiStrokeFill:true,seed:seed++});items.push({type:'shape',paths:g.toPaths(d),sets:d.sets,options:d.options});}
function line(x1,y1,x2,y2,o={}){shape('line',[x1,y1,x2,y2],o);}
function curve(d,o={}){shape('path',[d],o);}
function ellipse(x,y,w,h,o={}){shape('ellipse',[x,y,w,h],o);}
function card(x,y,w,h,o={}){const r=Math.min(o.radius??2,3);curve(`M ${x+r} ${y} Q ${x} ${y} ${x} ${y+r} L ${x} ${y+h-r} Q ${x} ${y+h} ${x+r} ${y+h} L ${x+w-r} ${y+h} Q ${x+w} ${y+h} ${x+w} ${y+h-r} L ${x+w} ${y+r} Q ${x+w} ${y} ${x+w-r} ${y} Z`,{fill:WHITE,fillStyle:'solid',...o});}
// Font-size revision: titles gain 3 pt; all other labels gain 2 pt.
const titleLabels=new Set(['POLO','Transcript memory','Structured, Self-Authored,','State Memory','Department Budget','Student Allowance','Expense Approver','Payments','Financial Coordinator','APPROVED','PENDING REVIEW','RULE UPDATED','Memory']);
function text(x,y,value,size=22,color=INK,anchor='middle',bold=false,font=null,sizeAdjusted=false){if(!sizeAdjusted)size+=titleLabels.has(value)?3:2;items.push({type:'text',x,y,text:value,size,color,anchor,bold,font:font||(bold?'LabelBold':'LabelRegular')});}
function tip(x,y,a,color=INK){for(const d of [-.46,.46])line(x,y,x-12*Math.cos(a+d),y-12*Math.sin(a+d),{stroke:color,strokeWidth:2.8,roughness:.8});}
function arrow(x1,y1,x2,y2,color=INK,dashed=false){line(x1,y1,x2,y2,{stroke:color,strokeWidth:2.7,...(dashed?{strokeLineDash:[7,6]}:{})});tip(x2,y2,Math.atan2(y2-y1,x2-x1),color);}
function lock(cx,cy,s=1){curve(`M${cx-7*s} ${cy} L${cx-7*s} ${cy-7*s} C${cx-7*s} ${cy-19*s} ${cx+7*s} ${cy-19*s} ${cx+7*s} ${cy-7*s} L${cx+7*s} ${cy}`,{strokeWidth:2.7,roughness:.55});card(cx-11*s,cy,22*s,22*s,{fill:INK,strokeWidth:1.2,roughness:.6,radius:3});ellipse(cx,cy+7*s,4*s,5*s,{fill:WHITE,stroke:WHITE,fillStyle:'solid',roughness:.15,strokeWidth:1});line(cx,cy+8*s,cx,cy+15*s,{stroke:WHITE,strokeWidth:1.8,roughness:.2});}
function pencil(x,y){curve(`M${x} ${y+15} L${x+13} ${y-6} Q${x+17} ${y-11} ${x+21} ${y-6} L${x+7} ${y+16} L${x} ${y+20} Z`,{fill:WHITE,fillStyle:'solid',strokeWidth:1.7,roughness:.6});line(x+4,y+13,x+16,y-5,{strokeWidth:1,roughness:.4});}
function bubble(x,y,w,h,label,tail='left',size=21,fill=YELLOW){
 const r=6;
 let d=`M${x+r} ${y} Q${x} ${y} ${x} ${y+r}`;
 if(tail==='left')d+=` L${x} ${y+h*.48} L${x-9} ${y+h*.64} L${x} ${y+h*.70}`;
 d+=` L${x} ${y+h-r} Q${x} ${y+h} ${x+r} ${y+h} L${x+w-r} ${y+h} Q${x+w} ${y+h} ${x+w} ${y+h-r} L${x+w} ${y+r} Q${x+w} ${y} ${x+w-r} ${y} Z`;
 curve(d,{fill,fillStyle:'solid',strokeWidth:1.2});
 text(x+w/2,y+h*.68,label,Math.min(size,(w-16)/measure(label,1,'LabelRegular')),INK,'middle');
}

function person(x,y){ellipse(x,y-36,13,14,{fill:INK,fillStyle:'solid',roughness:.7});line(x,y-25,x,y+2,{strokeWidth:4});line(x,y-22,x-12,y-4,{strokeWidth:3});line(x,y-22,x+12,y-5,{strokeWidth:3});line(x,y,x-12,y+22,{strokeWidth:3});line(x,y,x+11,y+22,{strokeWidth:3});}
function receipt(x,y){curve(`M${x} ${y} L${x+28} ${y-4} L${x+23} ${y+35} L${x-5} ${y+39} Z`,{fill:WHITE,fillStyle:'solid',strokeWidth:1.8});for(let i=0;i<4;i++)line(x+3,y+7+i*7,x+21,y+5+i*7,{strokeWidth:1.3,roughness:.7});}
// Illustrated robot with curved shell, dark face, white eyes, torso and articulated arms.
function robot(cx,cy,s=1,prop='none',headOnly=false){
 const X=v=>cx+v*s,Y=v=>cy+v*s;
 const p=(d,o={})=>curve(d,{strokeWidth:2.5,roughness:.65,...o});
 if(!headOnly){
  // Neck, body and feet, drawn behind the head.
  card(X(-13),Y(34),26*s,17*s,{fill:METAL,strokeWidth:2.1,roughness:.5,radius:5});
  p(`M${X(-22)} ${Y(47)} C${X(-38)} ${Y(65)} ${X(-34)} ${Y(104)} ${X(-21)} ${Y(120)} Q${X(0)} ${Y(134)} ${X(23)} ${Y(115)} C${X(35)} ${Y(85)} ${X(36)} ${Y(65)} ${X(22)} ${Y(47)} Z`,{fill:WHITE,fillStyle:'solid'});
  p(`M${X(-27)} ${Y(51)} C${X(-54)} ${Y(59)} ${X(-56)} ${Y(84)} ${X(-49)} ${Y(106)} Q${X(-43)} ${Y(116)} ${X(-35)} ${Y(107)} C${X(-41)} ${Y(84)} ${X(-35)} ${Y(73)} ${X(-23)} ${Y(70)}`,{fill:WHITE,fillStyle:'solid'});
  ellipse(X(-40),Y(110),20*s,23*s,{fill:METAL,fillStyle:'solid',roughness:.6});
  ellipse(X(-39),Y(110),9*s,11*s,{fill:WHITE,fillStyle:'solid',roughness:.5,strokeWidth:1.3});
  p(`M${X(26)} ${Y(55)} Q${X(49)} ${Y(61)} ${X(48)} ${Y(85)} L${X(39)} ${Y(92)} Q${X(34)} ${Y(73)} ${X(24)} ${Y(70)}`,{fill:WHITE,fillStyle:'solid'});
  if(prop==='check'){
   p(`M${X(-38)} ${Y(62)} Q${X(-64)} ${Y(53)} ${X(-73)} ${Y(64)} Q${X(-69)} ${Y(95)} ${X(-47)} ${Y(106)} Q${X(-27)} ${Y(89)} ${X(-26)} ${Y(67)} Z`,{fill:WHITE,fillStyle:'solid',strokeWidth:2.8});
   line(X(-62),Y(78),X(-51),Y(88),{strokeWidth:3.4});line(X(-51),Y(88),X(-36),Y(68),{strokeWidth:3.4});
   p(`M${X(43)} ${Y(60)} L${X(65)} ${Y(65)} L${X(55)} ${Y(100)} L${X(32)} ${Y(94)} Z`,{fill:WHITE,fillStyle:'solid',strokeWidth:1.8});
   line(X(45),Y(72),X(60),Y(76),{strokeWidth:1.1});ellipse(X(46),Y(91),4*s,4*s,{roughness:.5});
  }else if(prop==='calculator'){
   card(X(29),Y(57),37*s,51*s,{fill:WHITE,roughness:.7,strokeWidth:2.2,radius:4});card(X(34),Y(63),26*s,12*s,{fill:METAL,strokeWidth:1.2,roughness:.3,radius:2});
   for(let a=0;a<3;a++)for(let b=0;b<3;b++)card(X(35+a*9),Y(80+b*8),5*s,4*s,{fill:b===2&&a===2?INK:WHITE,strokeWidth:1,roughness:.3,radius:1});
  }else if(prop==='clipboard'){
   p(`M${X(29)} ${Y(55)} L${X(64)} ${Y(57)} L${X(59)} ${Y(108)} L${X(24)} ${Y(104)} Z`,{fill:WHITE,fillStyle:'solid',strokeWidth:2.3});
   card(X(39),Y(51),14*s,10*s,{fill:METAL,strokeWidth:1.5,roughness:.5,radius:2});
   for(let i=0;i<4;i++)line(X(33),Y(70+i*8),X(54),Y(71+i*8),{strokeWidth:1.5,roughness:.7});
  }
 }
 // Oval outer shell and dark faceplate, with subtle monochrome shell depth.
 p(`M${X(-44)} ${Y(9)} C${X(-49)} ${Y(-31)} ${X(-22)} ${Y(-47)} ${X(7)} ${Y(-43)} C${X(38)} ${Y(-43)} ${X(49)} ${Y(-23)} ${X(46)} ${Y(10)} C${X(43)} ${Y(38)} ${X(-33)} ${Y(43)} ${X(-44)} ${Y(9)} Z`,{fill:WHITE,fillStyle:'solid',strokeWidth:3.2});
 ellipse(X(0),Y(0),71*s,57*s,{fill:INK,fillStyle:'solid',strokeWidth:2.2,roughness:.55});
 ellipse(X(-15),Y(-5),8*s,15*s,{fill:WHITE,stroke:WHITE,fillStyle:'solid',strokeWidth:1,roughness:.3});
 ellipse(X(14),Y(-6),8*s,15*s,{fill:WHITE,stroke:WHITE,fillStyle:'solid',strokeWidth:1,roughness:.3});
 p(`M${X(-8)} ${Y(14)} Q${X(1)} ${Y(20)} ${X(11)} ${Y(13)}`,{stroke:WHITE,strokeWidth:1.6,roughness:.35});
 for(const side of [-1,1]){ellipse(X(side*46),Y(4),15*s,28*s,{fill:METAL,fillStyle:'solid',strokeWidth:2.2,roughness:.7});line(X(side*47),Y(-4),X(side*47),Y(12),{stroke:GRAY,strokeWidth:1.1,roughness:.5});}
 line(X(-4),Y(-43),X(-9),Y(-66),{strokeWidth:3,roughness:.65});ellipse(X(-10),Y(-71),12*s,13*s,{fill:METAL,fillStyle:'solid',strokeWidth:2.4,roughness:.7});
}
function note(x,y,w,h,lines){card(x,y,w,h,{stroke:PALE,strokeWidth:1.15,roughness:.6});pencil(x+11,y+15);text(x+38,y+25,'Definition:',18,GRAY,'start');let rows=lines.flatMap(line=>wrap(line,w-24,17.5));if(49+(rows.length-1)*20>h-6)throw new Error('Definition overflow: '+lines);rows.forEach((t,i)=>text(x+12,y+49+i*20,t,17.5,INK,'start'));}
function state(x,y,w,h,lines){card(x,y,w,h,{stroke:GRAY,strokeWidth:1.3,roughness:.8});lock(x+22,y+16,.8);text(x+42,y+31,'Private state:',19,GRAY,'start');lines.forEach((t,i)=>text(x+w/2,y+61+i*27,t,23));}
function group(x,y,w,h){card(x,y,w,h,{radius:14,stroke:'#aaa9ab',strokeWidth:1.2,roughness:.65});}
function outcome(x,y,label){const size=label==='APPROVED'?28:30,color=label==='APPROVED'?'#245e36':'#735014';text(x,y,label,size,color,'middle',true);if(label==='APPROVED')return;const half=measure(label,size,'LabelBold')/2;for(const side of [-1,1])for(let j=-1;j<=1;j++)line(x+side*(half+10),y-10+j*12,x+side*(half+20),y-10+j*16,{strokeWidth:2.2,roughness:1});}
// Two expense events followed by a live definition change on the same time axis.
function cogwheel(cx,cy,r=21){
 const pts=[];
 for(let i=0;i<48;i++){
  const angle=i*Math.PI/24,rad=(i%6===0||i%6===5)?r*.77:r;
  pts.push([cx+rad*Math.cos(angle),cy+rad*Math.sin(angle)]);
 }
 shape('polygon',[pts],{fill:'#4c00ff',fillStyle:'solid',stroke:WHITE,strokeWidth:2.4,roughness:.55});
 ellipse(cx,cy,16,16,{fill:'#4c00ff',fillStyle:'solid',stroke:WHITE,strokeWidth:2,roughness:.4});
}
function italic(x,y,label,size=18,color=GRAY,anchor='middle'){text(x,y,label,size,color,anchor,false,'LabelItalic');}
// Vector recreation of the user's selected outlined robot icon.
function agentIcon(cx,cy,role='approve'){
 const o={stroke:INK,fill:'#e9edef',fillStyle:'solid',exactStroke:2.5};
 const rounded=(x,y,w,h,r)=>curve(`M${x+r} ${y} H${x+w-r} Q${x+w} ${y} ${x+w} ${y+r} V${y+h-r} Q${x+w} ${y+h} ${x+w-r} ${y+h} H${x+r} Q${x} ${y+h} ${x} ${y+h-r} V${y+r} Q${x} ${y} ${x+r} ${y} Z`,o);
 line(cx,cy-13,cx,cy-24,{stroke:INK,exactStroke:2.5});
 ellipse(cx,cy-29,10,10,o);
 rounded(cx-29,cy-4,8,18,1.5);rounded(cx+21,cy-4,8,18,1.5);
 rounded(cx-21,cy-13,42,36,4);
 ellipse(cx-10.5,cy+5,7,7,{...o,fill:WHITE});ellipse(cx+10.5,cy+5,7,7,{...o,fill:WHITE});
}
// Syntax-colored JSON with a quiet background and explicit changed-row highlights.
function jsonState(x,y,rows,size=16,leading=21,style={}){
 size+=2;leading+=2;
 JSON.parse(rows.join('\n').replaceAll('\\n','\n'));
 const blockW=style.width??(Math.max(...rows.map(row=>measure(row,size,'Mono')))+16);
 const blockH=(rows.length-1)*leading+size+13;
 card(x-8,y-size-6,blockW,blockH,{fill:'#f2f5f7',stroke:'#dce3e8',strokeWidth:.65,radius:4});
 for(const i of style.changed??[]){
  shape('rectangle',[x-3,y+i*leading-size+1,blockW-10,leading],{fill:style.highlight??'#e0eee5',fillStyle:'solid',stroke:'none'});
 }

 rows.forEach((row,i)=>{
  let px=x;
  for(const token of row.match(/"[^"\\]*(?:\\.[^"\\]*)*"|-?\d+(?:\.\d+)?|[^"\d]+/g)||[]){
   const color=token.startsWith('"')?'#365a75':/^-?\d/.test(token)?'#765270':'#616a72';
   text(px,y+i*leading,token,size,color,'start',false,'Mono',true);px+=measure(token,size,'Mono');
  }
 });
}
function privateLabel(x,y){lock(x,y-10,.45);italic(x+17,y,'private state',17,GRAY,'start');}
function timelineMessage(x,y,w,h,fill){
 // iMessage silhouette: round shoulders and a curved, tapered incoming tail.
 const r=25,k=r*.55228475;
 curve(`M${x+r} ${y} H${x+w-r} C${x+w-r+k} ${y} ${x+w} ${y+r-k} ${x+w} ${y+r} V${y+h-r} C${x+w} ${y+h-r+k} ${x+w-r+k} ${y+h} ${x+w-r} ${y+h} H${x+r} C${x+16} ${y+h} ${x+10} ${y+h-2} ${x+6} ${y+h-7} C${x+2} ${y+h-1} ${x-6} ${y+h+1} ${x-12} ${y+h+1} C${x-3} ${y+h-4} ${x} ${y+h-11} ${x} ${y+h-25} V${y+r} C${x} ${y+r-k} ${x+r-k} ${y} ${x+r} ${y} Z`,{fill,fillStyle:'solid',stroke:'none'});
}
// Taller print layout: workflow stages use the full width; memory comparison is below.
function edge(d,tx,ty,angle,active){
 const ink=active?'#ff6d00':'#d8dde1';curve(d,{stroke:ink,exactStroke:active?2.1:1});tip(tx,ty,angle,ink);
}
// Rounded orthogonal routing: fixed ports, clear lanes, a shared corner radius.
function routedEdge(points,active,radius=12){
 let d=`M${points[0][0]} ${points[0][1]}`;
 for(let i=1;i<points.length-1;i++){
  const a=points[i-1],b=points[i],c=points[i+1];
  const l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]);
  const r=Math.min(radius,l1/2,l2/2);
  const before=[b[0]+(a[0]-b[0])*r/l1,b[1]+(a[1]-b[1])*r/l1];
  const after=[b[0]+(c[0]-b[0])*r/l2,b[1]+(c[1]-b[1])*r/l2];
  d+=` L${before[0]} ${before[1]} Q${b[0]} ${b[1]} ${after[0]} ${after[1]}`;
 }
 const end=points.at(-1),prev=points.at(-2);
 d+=` L${end[0]} ${end[1]}`;
 edge(d,end[0],end[1],Math.atan2(end[1]-prev[1],end[0]-prev[0]),active);
}
function edgeLabel(x,y,label){
 const w=measure(label,24,'LabelItalic')+14;
 shape('rectangle',[x-w/2,y-23,w,31],{fill:WHITE,fillStyle:'solid',stroke:'none'});
 italic(x,y,label,22,INK);
}
function printNode(x,y,title,role,rows,stage){
 const twoLines=role==='budget'||role==='allowance'||role==='queue';
 const titles=twoLines?title.split(' '):[title];
 const titleW=Math.max(...titles.map(t=>measure(t,32,'LabelBold')))+12;
 shape('rectangle',[x-titleW/2,y-(twoLines?90:69),titleW,twoLines?63:37],{fill:WHITE,fillStyle:'solid',stroke:'none'});
 titles.forEach((t,i)=>text(x,y-(twoLines?72:43)+i*34,t,32,INK,'middle',true,'LabelBold',true));agentIcon(x,y,role);
 const size=23,leading=28;
 const w=Math.max(...rows.map(row=>measure(row,size,'Mono')))+18;
 const sx=x-w/2+8,sy=y+80;
 shape('rectangle',[sx-6,sy-48,w,32],{fill:WHITE,fillStyle:'solid',stroke:'none'});
 lock(sx+10,sy-51,.52);italic(sx+31,sy-38,'private state',19,GRAY,'start');
 let changed=[];
 if(stage===1&&role==='allowance')changed=[1];
 if(stage===2&&role!=='allowance'&&role!=='payment'&&role!=='budget')changed=rows.map((_,i)=>i).filter(i=>i>0&&i<rows.length-1);
 if(stage===3)changed=rows.map((_,i)=>i).filter(i=>i>0&&i<rows.length-1);
 jsonState(sx,sy,rows,21,26,{changed,highlight:stage===1?'#e0eee5':stage===2?'#fff0d8':'#ece2ff'});
}
for(const [x,label] of [[35,'3 March'],[635,'26 March']]){
 timelineMessage(x,20,525,85,'#1768ff');
 text(x+25,52,`Maya | ${label}`,24,WHITE,'start',true,'Emphasis');
 text(x+25,88,'$200 expense',30,WHITE,'start',true,'Emphasis');
}
timelineMessage(1235,20,525,85,'#4c00ff');cogwheel(1268,66,22);
text(1306,52,'Modification | 27 March',24,WHITE,'start',true,'Emphasis');
text(1306,88,'$600 allowance for first conference',24,WHITE,'start',true,'Emphasis');
shape('polygon',[[[20,128],[1710,128],[1710,115],[1740,141],[1710,167],[1710,154],[20,154]]],{fill:INK,fillStyle:'solid',stroke:'none'});
italic(1772,149,'Time',22,INK);
for(const [x,n] of [[300,'1'],[900,'2'],[1500,'3']]){
 ellipse(x,141,37,37,{fill:WHITE,fillStyle:'solid',strokeWidth:1});text(x,150,n,25);
}
for(const x of [600,1200])line(x,192,x,1178,{stroke:'#c8ced4',strokeWidth:1});
function snapshot(ox,stage){
 const B={x:ox+140,y:925},A={x:ox+450,y:275},S={x:ox+160,y:275},P={x:ox+300,y:628},C={x:ox+460,y:925};
 const first=stage===1,second=stage===2,modified=stage===3;
 // Timeline arrows stay attached to the numbered events.
 if(!modified)routedEdge([[ox+300,160],[ox+300,181],[A.x,181],[A.x,200]],true,8);
 if(modified)routedEdge([[ox+300,160],[ox+300,175],[S.x,175],[S.x,183]],true,8);
 const graphStart=items.length;
 const allowanceRoute=[[A.x-36,A.y+2],[S.x+36,S.y+2]];
 routedEdge(modified?allowanceRoute.toReversed():allowanceRoute,true,8);
 routedEdge([[A.x,423],[A.x,P.y+7],[P.x+36,P.y+7]],first||modified);
 if(!modified)routedEdge([[ox+390,423],[ox+390,550],[ox+30,550],[ox+30,B.y],[B.x-36,B.y]],first);
 const approverRight=A.x+(measure(second?'  "pending": [200]':'  "pending": []',23,'Mono')+18)/2;
 routedEdge([[approverRight+2,371],[ox+590,371],[ox+590,C.y],[C.x+36,C.y]],second||modified);
 routedEdge([[P.x,780],[P.x,B.y],[B.x+36,B.y]],first||modified);
 printNode(B.x,B.y,'Department Budget','budget',['{',`  "budget": ${[7350,4400,1800][stage-1]}`,'}'],stage);
 printNode(S.x,S.y,'Student Allowance','allowance',['{',`  "Maya/conf1": ${modified?580:380},`,`  "limit": ${modified?600:500}`,'}'],stage);
 printNode(A.x,A.y,'Expense Approver','approve',['{',`  "pending": ${second?'[200]':'[]'}`,'}'],stage);
 printNode(P.x,P.y,'Payments','payment',['{',`  "paid": ${[180,380,580][stage-1]}`,'}'],stage);
 printNode(C.x,C.y,'Financial Coordinator','queue',!second?['{','  "queue": []','}']:['{','  "queue": [','    {"Maya": 200}','  ]','}'],stage);
 if(first){edgeLabel(ox+242,815,'Paid $200');edgeLabel(ox+505,520,'Pay $200');edgeLabel(ox+112,680,'Budget check');}
 if(first||second)edgeLabel(ox+300,259,'Check $200');
 if(second)edgeLabel(ox+505,656,'Please review');
 if(modified){edgeLabel(ox+505,520,'Pay $200');edgeLabel(ox+300,259,'I approve $200');edgeLabel(ox+505,815,'Cancel review');edgeLabel(ox+242,815,'Paid $200');}
 if(second){
  const warning='$380 + $200 > $500',w=measure(warning,27,'LabelItalic')+22;
  card(ox+160-w/2,452,w,40,{fill:'#a9575d',stroke:'none',radius:3});
  italic(ox+160,480,warning,25,WHITE);
 }else italic(ox+160,480,first?'$180 → $380':'$380 → $580',25,'#755375');
 text(ox+300,1185,first?'APPROVED':second?'PENDING REVIEW':'RULE UPDATED',29,first?'#365d42':second?'#725c39':'#755375','middle',true,'Emphasis');
 // Keep timeline anchors fixed while lowering each complete agent graph.
 for(const it of items.slice(graphStart)){
  if(it.type==='text')it.y+=5;
  else{for(const set of it.sets)for(const op of set.ops)for(let i=1;i<op.data.length;i+=2)op.data[i]+=5;it.paths=g.toPaths({sets:it.sets,options:it.options});}
 }

}
snapshot(0,1);snapshot(600,2);snapshot(1200,3);
const memoryStart=items.length;
line(25,1080,1775,1080,{stroke:'#b8c0c5',strokeWidth:1});
line(1200,1110,1200,1490,{stroke:'#b8c0c5',strokeWidth:1});
text(30,1130,'POLO',32,INK,'start',true);
italic(145,1130,'Software defined in natural language',25,GRAY,'start');
function documentIcon(x,y){
 curve(`M${x} ${y} H${x+27} L${x+39} ${y+12} V${y+52} H${x} Z`,{fill:'#f2f5f7',fillStyle:'solid',stroke:'#42596a',strokeWidth:1.5});
 line(x+27,y,x+27,y+12,{stroke:'#42596a'});line(x+27,y+12,x+39,y+12,{stroke:'#42596a'});
 for(let i=0;i<4;i++)line(x+7,y+23+i*6,x+31,y+23+i*6,{stroke:'#42596a'});
}
documentIcon(30,1190);
text(85,1207,'“Track Maya’s first',24,INK,'start');
text(85,1238,'conference spending.',24,INK,'start');
text(85,1269,'Escalate above $500.”',24,INK,'start');
arrow(335,1231,372,1231,'#53616c');agentIcon(417,1226);
text(390,1348,'Reads the definition',23,INK,'middle',true,'Emphasis');
text(390,1379,'authors its own schema',23,INK,'middle',true,'Emphasis');
arrow(457,1231,529,1231,'#53616c');
italic(690,1178,'Initial state',24,GRAY);italic(1040,1178,'Updated state',24,GRAY);
jsonState(554,1220,['{','  "Maya/conf1": 0,','  "limit": 500','}'],22,26,{width:292});
jsonState(875,1220,['{','  "Maya/conf1": 380,','  "limit": 500','}'],22,26,{changed:[1]});
arrow(841,1260,862,1260,'#53616c');italic(855,1178,'event',21,GRAY);
text(600,1444,'Structured, Self-Authored, State Memory',28,INK,'middle',true,'Emphasis');
text(1235,1130,'Transcript memory',30,INK,'start',true);
italic(1235,1167,'Reconstruct the current situation',23,GRAY,'start');
card(1235,1190,540,250,{fill:'#fafbfc',stroke:'#d5dce1',strokeWidth:1});
shape('rectangle',[1236,1191,538,32],{fill:'#edf0f2',fillStyle:'solid',stroke:'none'});
text(1250,1216,'Memory',19,GRAY,'start',false,'Mono');
shape('rectangle',[1236,1224,45,215],{fill:'#f0f2f4',fillStyle:'solid',stroke:'none'});
line(1282,1224,1282,1439,{stroke:'#dce1e5'});
const history=[['Maya: $80',INK],['Noah: $45 / lunch',GRAY],['...',GRAY],['Maya: $100',INK],['tool: email sent',GRAY],['...',GRAY],['Maya: $200',INK]];
history.forEach(([t,c],i)=>{text(1273,1253+i*28,String(41+i),19,'#919aa2','end',false,'Mono');text(1300,1253+i*28,t,22,c,'start',false,'Mono');});
italic(1440,1478,'filter + sum',25,INK);arrow(1240,1497,1630,1497,'#53616c');text(1720,1503,'$380',34,INK,'middle',true);
// Keep the memory comparison below the workflow.
function translateItems(group,dy){
 for(const it of group){
  if(it.type==='text')it.y+=dy;
  else{for(const set of it.sets)for(const op of set.ops)for(let i=1;i<op.data.length;i+=2)op.data[i]+=dy;it.paths=g.toPaths({sets:it.sets,options:it.options});}
 }
}
translateItems(items.slice(memoryStart),150);
// Crop the empty strip above the timeline messages.
translateItems(items,-20);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fonts={Message:'/System/Library/Fonts/Supplemental/Arial.ttf',Emphasis:'/System/Library/Fonts/Supplemental/Arial Bold.ttf',LabelRegular:'/System/Library/Fonts/Supplemental/Times New Roman.ttf',LabelBold:'/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf',LabelItalic:'/System/Library/Fonts/Supplemental/Times New Roman Italic.ttf',Mono:path.join(out,'IBMPlexMono-Regular.ttf')};
let style=Object.entries(fonts).map(([name,file])=>`@font-face{font-family:${name};src:url(data:font/ttf;base64,${fs.readFileSync(file).toString('base64')}) format('truetype');}`).join('');
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="A running reimbursement program of persistent LLM-objects"><style>${style}</style><rect width="100%" height="100%" fill="white"/>`;
for(const it of items){if(it.type==='text')svg+=`<text x="${it.x}" y="${it.y}" font-family="${it.font}" font-size="${it.size}" text-anchor="${it.anchor}" fill="${it.color}">${esc(it.text)}</text>`;else for(const p of it.paths)svg+=`<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}"${it.options.strokeLineDash&&p.stroke!=='none'?` stroke-dasharray="${it.options.strokeLineDash.join(' ')}"`:''}/>`;}
fs.writeFileSync(path.join(out,'polo-intro-timeline.svg'),svg+'</svg>');fs.writeFileSync(path.join(out,'polo-intro-timeline.json'),JSON.stringify({width:W,height:H,items}));
console.log('Wrote illustrated timeline with selectable vector text.');

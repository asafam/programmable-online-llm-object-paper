// Editorial serif figure, following the user's technical-handbook reference.
// Precise vector paths and live Times New Roman text; monochrome transcript memory.
const fs=require('fs'),path=require('path'),rough=require('roughjs');
const out=__dirname,W=2240,H=810,g=rough.generator(),items=[];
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
const titleLabels=new Set(['POLO','Transcript memory','Structured, Self-Authored,','State Memory','Department Budget','Student Allowance','Expense Approver','Payments','Coordinator','APPROVED','PENDING REVIEW','RULE UPDATED','Memory']);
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
// Three events, each followed by the same five-agent topology.
for(const [x,label] of [[85,'3 March'],[685,'26 March']]){
 timelineMessage(x,26,415,66,'#1768ff');text(x+25,51,`Maya | ${label}`,16,WHITE,'start',true,'Emphasis');text(x+25,78,'$200 expense',24,WHITE,'start',true,'Emphasis');
}
timelineMessage(1285,26,435,66,'#4c00ff');cogwheel(1315,59,17);
text(1346,51,'Modification',15,WHITE,'start',true,'Emphasis');text(1346,78,'$600 allowance for conf1',23,WHITE,'start',true,'Emphasis');
shape('polygon',[[[35,111],[1734,111],[1734,101],[1770,123],[1734,145],[1734,133],[35,133]]],{fill:INK,fillStyle:'solid',strokeWidth:1});
italic(1805,129,'Time',16,INK);
for(const [x,n] of [[295,'1'],[895,'2'],[1495,'3']]){ellipse(x,123,30,30,{fill:WHITE,fillStyle:'solid',strokeWidth:1});text(x,130,n,20);}
for(const x of [600,1200])line(x,166,x,747,{stroke:'#d6d9dc',strokeWidth:.65});
function edge(d,tx,ty,angle,active,color='#526471'){
 const ink=active?'#ff6d00':'#d8dde1';curve(d,{stroke:ink,strokeWidth:active?1.35:.8});tip(tx,ty,angle,ink);
}
function edgeLabel(x,y,label,color=GRAY){
 const w=measure(label,18,'LabelItalic')+12;
 shape('rectangle',[x-w/2,y-18,w,24],{fill:WHITE,fillStyle:'solid',stroke:'none'});italic(x,y,label,16,color);
}
function node(x,y,title,role,rows){
 // White knockouts keep graph edges clear of labels and JSON, without visible boxes.
 const titleW=measure(title,22,'LabelBold')+8;
 shape('rectangle',[x-titleW/2,y-62,titleW,26],{fill:WHITE,fillStyle:'solid',stroke:'none'});
 text(x,y-42,title,19,INK,'middle',true);agentIcon(x,y,role);
 const sx=role==='approve'?x-65:(role==='budget'||role==='payment'?x-70:x-99);
 const sy=role==='approve'?y+78:y+72;
 shape('rectangle',[sx-3,sy-39,130,23],{fill:WHITE,fillStyle:'solid',stroke:'none'});
 const codeW=Math.max(...rows.map(row=>measure(row,15.2,'Mono')))+8;
 shape('rectangle',[sx-3,sy-17,codeW,(rows.length-1)*20+24],{fill:WHITE,fillStyle:'solid',stroke:'none'});
 lock(sx+8,sy-32,.38);italic(sx+20,sy-23,'private state',14,GRAY,'start');
 const stage=Math.floor(x/600)+1;
 let changed=[];
 if(stage===1&&role==='allowance')changed=[1];
 if(stage===2&&role!=='allowance')changed=rows.map((_,i)=>i).filter(i=>i>0&&i<rows.length-1);
 if(stage===3)changed=rows.map((_,i)=>i).filter(i=>i>0&&i<rows.length-1);
 jsonState(sx,sy,rows,13.2,18,{changed,highlight:stage===1?'#e0eee5':stage===2?'#fff0d8':'#ece2ff'});
}

function snapshot(ox,stage){
 const B={x:ox+100,y:231},S={x:ox+500,y:231},A={x:ox+300,y:405},P={x:ox+100,y:604},C={x:ox+500,y:604};
 const first=stage===1,second=stage===2,modified=stage===3;
 // Incoming expense messages enter through the Expense Approver.
 if(first||second)edge(`M${ox+295} 139 L${A.x} 338`,A.x,338,Math.PI/2,true);
 // One connection per communicating agent pair; replies share that connection.
 if(!modified)edge(`M${A.x-35} ${A.y-8} C${ox+240} 340 ${ox+205} 270 ${B.x+35} ${B.y+2}`,B.x+35,B.y+2,-2.3,first);
 if(modified)edge(`M${S.x-36} ${S.y+2} C${ox+365} 258 ${ox+370} 335 ${A.x+34} ${A.y-9}`,A.x+34,A.y-9,2.104,true);
 else edge(`M${A.x+34} ${A.y-9} C${ox+370} 335 ${ox+365} 258 ${S.x-36} ${S.y+2}`,S.x-36,S.y+2,-.9,true);
 edge(`M${A.x-36} ${A.y+25} C${ox+213} 467 ${ox+157} 539 ${P.x+30} ${P.y-14}`,P.x+30,P.y-14,2.18,first||modified);
 edge(`M${A.x+36} ${A.y+24} C${ox+450} 440 ${ox+450} 540 ${C.x-30} ${C.y-14}`,C.x-30,C.y-14,.95,second||modified);
 // Payment confirmations update the department budget through its own interface.
 edge(`M${P.x-33} ${P.y-8} C${ox+8} 500 ${ox+8} 320 ${B.x-33} ${B.y+25}`,B.x-33,B.y+25,-1,first||modified);
 node(B.x,B.y,'Department Budget','budget',['{',`  "spend": ${[1800,4400,7350][stage-1]}`,'}']);
 node(S.x,S.y,'Student Allowance','allowance',['{',`  "Maya/conf1": ${modified?580:380},`,`  "limit": ${modified?600:500}`,'}']);
 node(A.x,A.y,'Expense Approver','approve',['{',`  "pending": ${second?'[200]':'[]'}`,'}']);
 node(P.x,P.y,'Payments','payment',['{',`  "paid": ${[180,380,580][stage-1]}`,'}']);
 node(C.x,C.y,'Coordinator','queue',!second?['{','  "queue": []','}']:['{','  "queue": [','    {"Maya": 200}','  ]','}']);
 if(first){
  edgeLabel(ox+90,454,'Paid $200');
  edgeLabel(ox+215,291,'Budget check');edgeLabel(ox+355,294,'Check $200');
  edgeLabel(ox+192,526,'Pay $200');italic(ox+500,389,'$180 → $380',18,'#365a75');
  text(ox+300,792,'APPROVED',20,'#365d42','middle',true,'Emphasis');
 }else if(second){
  edgeLabel(ox+355,294,'Check $200');edgeLabel(ox+510,493,'Please review');
  italic(ox+500,389,'$380 + $200 > $500',15);
  text(ox+300,792,'PENDING REVIEW',20,'#725c39','middle',true,'Emphasis');
 }else{
  edge(`M${ox+295} 139 L${ox+295} 143 Q${ox+295} 153 ${ox+305} 153 L${ox+568} 153 Q${ox+594} 153 ${ox+594} 178 L${ox+594} 216 Q${ox+594} 232 ${ox+575} 232 L${S.x+36} 232`,S.x+36,232,Math.PI,true,'#755375');
  edgeLabel(ox+335,294,'I approve $200');
  edgeLabel(ox+510,493,'Cancel review');
  edgeLabel(ox+90,454,'Paid $200');
  italic(ox+500,389,'$380 → $580',18,'#755375');
  text(ox+300,792,'RULE UPDATED',20,'#755375','middle',true,'Emphasis');
 }
}
snapshot(0,1);snapshot(600,2);snapshot(1200,3);
// Move all timeline and network geometry into the right-hand region.
for(const item of items){
 if(item.type==='text')item.x+=380;
 else{
  for(const set of item.sets)for(const op of set.ops)for(let i=0;i<op.data.length;i+=2)op.data[i]+=380;
  item.paths=g.toPaths({sets:item.sets,options:item.options});
 }
}
// Left column: document -> agent -> authored state -> updated state -> read.
function documentIcon(x,y){
 curve(`M${x+3} ${y} H${x+20} L${x+29} ${y+9} V${y+37} H${x} V${y+3} Q${x} ${y} ${x+3} ${y} Z`,{fill:'#f2f5f7',fillStyle:'solid',stroke:'#42596a',strokeWidth:1.2});
 line(x+20,y,x+20,y+9,{stroke:'#42596a',strokeWidth:1});line(x+20,y+9,x+29,y+9,{stroke:'#42596a',strokeWidth:1});
 for(let i=0;i<4;i++)line(x+6,y+15+i*5,x+23,y+15+i*5,{stroke:'#42596a',strokeWidth:1});
}
line(358,25,358,775,{stroke:'#b8c0c5',strokeWidth:.8});
text(28,43,'POLO',25,INK,'start',true);
italic(28,68,'Software defined in natural language',16,GRAY,'start');
documentIcon(30,89);
text(73,98,'“Track Maya’s first',17,INK,'start');
text(73,117,'conference spending.',17,INK,'start');
text(73,136,'Escalate above $500.”',17,INK,'start');
arrow(44,146,44,164,'#53616c');agentIcon(44,202);
text(98,193,'Reads the definition;',16,INK,'start',true,'Emphasis');
text(98,214,'authors its own schema',16,INK,'start',true,'Emphasis');
arrow(44,232,44,245,'#53616c');
italic(30,260,'Self-authored initial state',15,GRAY,'start');
jsonState(30,287,['{','  "Maya/conf1": 0,','  "limit": 500','}'],14.3,18,{width:294});
arrow(44,360,44,377,'#53616c');italic(84,373,'Events update values',16,INK,'start');
jsonState(30,402,['{','  "Maya/conf1": 380,','  "limit": 500','}'],14.3,18,{width:294,changed:[1]});
text(174,488,'Structured, Self-Authored,',18,INK,'middle',true,'Emphasis');
text(174,510,'State Memory',18,INK,'middle',true,'Emphasis');
line(28,523,328,523,{stroke:'#c5cbd0',strokeWidth:.7});
text(28,554,'Transcript memory',22,INK,'start',true);
italic(28,578,'Keep the history; reconstruct',16,GRAY,'start');italic(28,598,'the current situation at each decision',16,GRAY,'start');
const history=[['Maya: $80',INK],['Noah: $45 / lunch',GRAY],['...',GRAY],['Maya: $100',INK],['tool: email sent',GRAY],['...',GRAY],['Maya: $200',INK]];
// Editor-like memory view: line numbers are visual references, not stored fields.
card(28,611,300,148,{fill:'#fafbfc',stroke:'#d5dce1',strokeWidth:.8});
shape('rectangle',[29,612,298,22],{fill:'#edf0f2',fillStyle:'solid',stroke:'none'});
text(40,627,'Memory',12,GRAY,'start',false,'Mono');
shape('rectangle',[29,635,33,123],{fill:'#f0f2f4',fillStyle:'solid',stroke:'none'});
line(63,635,63,758,{stroke:'#dce1e5',strokeWidth:.65});
history.forEach(([t,c],i)=>{
 text(55,650+i*17,String(41+i),11.7,'#919aa2','end',false,'Mono');
 text(75,650+i*17,t,13.3,c,'start',false,'Mono');
});
italic(128,777,'filter + sum',17,INK);arrow(30,787,239,787,'#53616c');text(290,790,'$380',25,INK,'middle',true);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fonts={Message:'/System/Library/Fonts/Supplemental/Arial.ttf',Emphasis:'/System/Library/Fonts/Supplemental/Arial Bold.ttf',LabelRegular:'/System/Library/Fonts/Supplemental/Times New Roman.ttf',LabelBold:'/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf',LabelItalic:'/System/Library/Fonts/Supplemental/Times New Roman Italic.ttf',Mono:path.join(out,'IBMPlexMono-Regular.ttf')};
let style=Object.entries(fonts).map(([name,file])=>`@font-face{font-family:${name};src:url(data:font/ttf;base64,${fs.readFileSync(file).toString('base64')}) format('truetype');}`).join('');
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="A running reimbursement program of persistent LLM-objects"><style>${style}</style><rect width="100%" height="100%" fill="white"/>`;
for(const it of items){if(it.type==='text')svg+=`<text x="${it.x}" y="${it.y}" font-family="${it.font}" font-size="${it.size}" text-anchor="${it.anchor}" fill="${it.color}">${esc(it.text)}</text>`;else for(const p of it.paths)svg+=`<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}"${it.options.strokeLineDash&&p.stroke!=='none'?` stroke-dasharray="${it.options.strokeLineDash.join(' ')}"`:''}/>`;}
fs.writeFileSync(path.join(out,'polo-intro-timeline.svg'),svg+'</svg>');fs.writeFileSync(path.join(out,'polo-intro-timeline.json'),JSON.stringify({width:W,height:H,items}));
console.log('Wrote illustrated timeline with selectable vector text.');

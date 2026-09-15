const fs=require('fs'),path=require('path'),rough=require('roughjs');
const W=1500,H=650,g=rough.generator(),items=[];
const INK='#273c4b',ACCENT='#5b7b87',LIGHT='#ecf1f3',GRAY='#6c7379';
function shape(k,a,o={}){const d=g[k](...a,{stroke:INK,strokeWidth:1.7,fillStyle:'solid',roughness:0,disableMultiStroke:true,disableMultiStrokeFill:true,...o});items.push({type:'shape',paths:g.toPaths(d),sets:d.sets,options:d.options});}
function line(a,b,c,d,o={}){shape('line',[a,b,c,d],o);}
function ellipse(x,y,w,h,o={}){shape('ellipse',[x,y,w,h],o);}
function curve(d,o={}){shape('path',[d],o);}
function text(x,y,t,size=20,font='LabelRegular',color=INK,anchor='middle'){items.push({type:'text',x,y,text:t,size,font,color,anchor});}
function roundRect(x,y,w,h,r,o={}){curve(`M${x+r} ${y} H${x+w-r} Q${x+w} ${y} ${x+w} ${y+r} V${y+h-r} Q${x+w} ${y+h} ${x+w-r} ${y+h} H${x+r} Q${x} ${y+h} ${x} ${y+h-r} V${y+r} Q${x} ${y} ${x+r} ${y} Z`,o);}
function spark(x,y,r,o={}){curve(`M${x} ${y-r} Q${x+r*.18} ${y-r*.18} ${x+r} ${y} Q${x+r*.18} ${y+r*.18} ${x} ${y+r} Q${x-r*.18} ${y+r*.18} ${x-r} ${y} Q${x-r*.18} ${y-r*.18} ${x} ${y-r} Z`,o);}
function icon(type,cx,cy,s){
 const X=v=>cx+v*s,Y=v=>cy+v*s;
 const p=(d,o={})=>curve(d,{strokeWidth:1.5*s,...o});
 const e=(x,y,w,h,o={})=>ellipse(X(x),Y(y),w*s,h*s,{strokeWidth:1.5*s,...o});
 if(type===1){ // Soft, purpose-built digital assistant. No human body or visor.
  roundRect(X(-28),Y(-9),6*s,18*s,3*s,{fill:LIGHT,stroke:ACCENT,strokeWidth:1.2*s});
  roundRect(X(22),Y(-9),6*s,18*s,3*s,{fill:LIGHT,stroke:ACCENT,strokeWidth:1.2*s});
  p(`M${X(-22)} ${Y(-12)} Q${X(-17)} ${Y(-23)} ${X(0)} ${Y(-23)} Q${X(17)} ${Y(-23)} ${X(22)} ${Y(-12)} L${X(22)} ${Y(10)} Q${X(20)} ${Y(22)} ${X(0)} ${Y(22)} Q${X(-20)} ${Y(22)} ${X(-22)} ${Y(10)} Z`,{fill:LIGHT});
  e(-8,-1,5,9,{fill:INK,stroke:'none'});e(8,-1,5,9,{fill:INK,stroke:'none'});
  p(`M${X(-5)} ${Y(11)} Q${X(0)} ${Y(13)} ${X(5)} ${Y(11)}`,{stroke:ACCENT,strokeWidth:1*s});
  spark(X(22),Y(-23),6*s,{fill:ACCENT,stroke:'none'});
 }else if(type===2){ // Floating agent, without a robotic faceplate.
  e(0,0,46,46,{fill:LIGHT});
  p(`M${X(-20)} ${Y(13)} C${X(-43)} ${Y(10)} ${X(-28)} ${Y(-18)} ${X(10)} ${Y(-21)} C${X(38)} ${Y(-23)} ${X(40)} ${Y(-4)} ${X(22)} ${Y(8)}`,{stroke:ACCENT,strokeWidth:1.2*s});
  e(-7,1,4.5,7,{fill:INK,stroke:'none'});e(7,1,4.5,7,{fill:INK,stroke:'none'});
  e(25,-15,5,5,{fill:ACCENT,stroke:'none'});
  p(`M${X(-9)} ${Y(-14)} Q${X(-4)} ${Y(-18)} ${X(3)} ${Y(-17)}`,{stroke:WHITE,strokeWidth:2*s});
 }else if(type===3){ // Abstract intelligence, with five interacting lobes.
  const points=[];for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2;points.push([Math.cos(a)*23,Math.sin(a)*23]);}
  for(let i=0;i<5;i++){const a=points[i],b=points[(i+2)%5];line(X(a[0]),Y(a[1]),X(b[0]),Y(b[1]),{stroke:'#b3c4cc',strokeWidth:1*s});}
  for(const [x,y] of points)e(x,y,12,12,{fill:LIGHT,stroke:ACCENT,strokeWidth:1.25*s});
  e(0,0,23,23,{fill:WHITE,stroke:INK});spark(cx,cy,7*s,{fill:ACCENT,stroke:'none'});
 }else if(type===4){ // Natural-language interaction as the identity of the agent.
  p(`M${X(-11)} ${Y(-21)} H${X(20)} Q${X(27)} ${Y(-21)} ${X(27)} ${Y(-13)} V${Y(8)} Q${X(27)} ${Y(15)} ${X(20)} ${Y(15)} L${X(24)} ${Y(24)} L${X(10)} ${Y(15)} H${X(-11)} Z`,{fill:LIGHT,stroke:ACCENT,strokeWidth:1.3*s});
  p(`M${X(-20)} ${Y(-14)} H${X(9)} Q${X(18)} ${Y(-14)} ${X(18)} ${Y(-5)} V${Y(11)} Q${X(18)} ${Y(19)} ${X(9)} ${Y(19)} H${X(-9)} L${X(-23)} ${Y(28)} L${X(-20)} ${Y(19)} Q${X(-28)} ${Y(19)} ${X(-28)} ${Y(11)} V${Y(-5)} Q${X(-28)} ${Y(-14)} ${X(-20)} ${Y(-14)} Z`,{fill:WHITE});
  spark(X(-5),Y(2),9*s,{fill:ACCENT,stroke:'none'});
 }else if(type===5){ // A compact computational agent, with curved circuit paths.
  roundRect(X(-20),Y(-20),40*s,40*s,11*s,{fill:LIGHT,strokeWidth:1.5*s});
  for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
   line(X(dx*20),Y(dy*20),X(dx*29),Y(dy*29),{stroke:ACCENT,strokeWidth:1.2*s});e(dx*31,dy*31,4,4,{fill:ACCENT,stroke:'none'});
  }
  p(`M${X(-12)} ${Y(4)} Q${X(-9)} ${Y(-12)} ${X(2)} ${Y(-10)} Q${X(14)} ${Y(-8)} ${X(10)} ${Y(4)} Q${X(6)} ${Y(14)} ${X(-4)} ${Y(9)} Q${X(-12)} ${Y(4)} ${X(-3)} ${Y(-1)} Q${X(2)} ${Y(-4)} ${X(4)} ${Y(1)}`,{stroke:INK,strokeWidth:1.8*s});
 }
}
const WHITE='#ffffff';
text(48,50,'Five agent icon directions',30,'LabelBold',INK,'start');
text(48,80,'Same palette; enlarged above, shown at diagram size below.',18,'LabelItalic',GRAY,'start');
const names=['Companion','Halo','Neural','Dialogue','Core'];
const descriptions=['A soft digital assistant','A light, floating presence','An abstract network of thought','An agent defined by conversation','A compact computational identity'];
for(let i=0;i<5;i++){
 const x=150+i*300;
 if(i)line(i*300,113,i*300,609,{stroke:'#d7dce0',strokeWidth:.7});
 text(x,133,String(i+1).padStart(2,'0'),14,'Mono',GRAY);
 icon(i+1,x,225,1.9);
 text(x,323,names[i],23,'LabelBold');text(x,353,descriptions[i],16,'LabelItalic',GRAY);
 text(x,414,'At figure size',15,'LabelItalic',GRAY);
 for(const [dx,dy] of [[-80,-33],[74,-47],[78,46]]){
  line(x+dx,500+dy,x+dx*.40,500+dy*.40,{stroke:'#c0c9d0',strokeWidth:1});
  ellipse(x+dx,500+dy,7,7,{fill:'#dce3e8',stroke:'none'});
 }
 icon(i+1,x,500,1);
 text(x,557,'Expense Approver',18,'LabelBold');text(x,586,'{"pending": []}',13,'Mono','#526b7a');
}
const fonts={LabelRegular:'/System/Library/Fonts/Supplemental/Times New Roman.ttf',LabelBold:'/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf',LabelItalic:'/System/Library/Fonts/Supplemental/Times New Roman Italic.ttf',Mono:path.join(__dirname,'IBMPlexMono-Regular.ttf')};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let style=Object.entries(fonts).map(([n,f])=>`@font-face{font-family:${n};src:url(data:font/ttf;base64,${fs.readFileSync(f).toString('base64')}) format('truetype');}`).join('');
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>${style}</style><rect width="100%" height="100%" fill="white"/>`;
for(const it of items){if(it.type==='text')svg+=`<text x="${it.x}" y="${it.y}" font-family="${it.font}" font-size="${it.size}" text-anchor="${it.anchor}" fill="${it.color}">${esc(it.text)}</text>`;else for(const p of it.paths)svg+=`<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}"/>`;}
fs.writeFileSync(path.join(__dirname,'agent-styles.svg'),svg+'</svg>');fs.writeFileSync(path.join(__dirname,'agent-styles.json'),JSON.stringify({width:W,height:H,items}));

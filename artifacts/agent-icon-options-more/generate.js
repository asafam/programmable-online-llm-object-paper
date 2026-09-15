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
 if(type===1){ // Messenger: an agent face contained in a speech form.
  p(`M${X(-20)} ${Y(-22)} H${X(17)} Q${X(28)} ${Y(-22)} ${X(28)} ${Y(-10)} V${Y(9)} Q${X(28)} ${Y(20)} ${X(17)} ${Y(20)} H${X(-6)} L${X(-23)} ${Y(30)} L${X(-20)} ${Y(20)} Q${X(-29)} ${Y(18)} ${X(-29)} ${Y(8)} V${Y(-10)} Q${X(-29)} ${Y(-22)} ${X(-20)} ${Y(-22)} Z`,{fill:LIGHT});
  e(-9,-1,5,8,{fill:INK,stroke:'none'});e(8,-1,5,8,{fill:INK,stroke:'none'});
  p(`M${X(-4)} ${Y(10)} Q${X(1)} ${Y(12)} ${X(5)} ${Y(9)}`,{stroke:ACCENT,strokeWidth:1*s});
 }else if(type===2){ // Wisp: a soft, floating assistant rather than a robot.
  p(`M${X(-24)} ${Y(8)} C${X(-31)} ${Y(-5)} ${X(-17)} ${Y(-29)} ${X(2)} ${Y(-28)} C${X(26)} ${Y(-27)} ${X(33)} ${Y(-4)} ${X(22)} ${Y(11)} Q${X(18)} ${Y(19)} ${X(7)} ${Y(21)} Q${X(-5)} ${Y(30)} ${X(-20)} ${Y(27)} Q${X(-13)} ${Y(20)} ${X(-24)} ${Y(8)} Z`,{fill:LIGHT});
  e(-6,-3,4.5,8,{fill:INK,stroke:'none'});e(9,-3,4.5,8,{fill:INK,stroke:'none'});
  e(27,-27,5,5,{fill:ACCENT,stroke:'none'});
 }else if(type===3){ // Constellation: a central intelligence with asymmetric connections.
  const nodes=[[-25,-13],[18,-26],[30,12],[-8,29]];
  for(const [x,y] of nodes){line(cx,cy,X(x),Y(y),{stroke:ACCENT,strokeWidth:1.1*s});e(x,y,8,8,{fill:LIGHT,stroke:ACCENT});}
  e(0,0,29,29,{fill:WHITE});
  spark(cx,cy,9*s,{fill:ACCENT,stroke:'none'});
  p(`M${X(-20)} ${Y(-21)} Q${X(-3)} ${Y(-33)} ${X(9)} ${Y(-29)}`,{stroke:'#b6c7ce',strokeWidth:.9*s});
 }else if(type===4){ // Bloom: four smooth interlocking lobes, without a face.
  const petals=[`M0 -4 C-29 -32 -33 -2 -7 4 C-2 4 0 0 0 -4 Z`,`M4 0 C32 -29 2 -33 -4 -7 C-4 -2 0 0 4 0 Z`,`M0 4 C29 32 33 2 7 -4 C2 -4 0 0 0 4 Z`,`M-4 0 C-32 29 -2 33 4 7 C4 2 0 0 -4 0 Z`];
  // Explicit curves preserve the four-lobed silhouette at small sizes.
  p(`M${X(0)} ${Y(-4)} C${X(-29)} ${Y(-32)} ${X(-33)} ${Y(-2)} ${X(-7)} ${Y(4)} Q${X(0)} ${Y(4)} ${X(0)} ${Y(-4)} Z`,{fill:LIGHT,stroke:ACCENT});
  p(`M${X(4)} ${Y(0)} C${X(32)} ${Y(-29)} ${X(2)} ${Y(-33)} ${X(-4)} ${Y(-7)} Q${X(-4)} ${Y(0)} ${X(4)} ${Y(0)} Z`,{fill:LIGHT,stroke:ACCENT});
  p(`M${X(0)} ${Y(4)} C${X(29)} ${Y(32)} ${X(33)} ${Y(2)} ${X(7)} ${Y(-4)} Q${X(0)} ${Y(-4)} ${X(0)} ${Y(4)} Z`,{fill:LIGHT,stroke:ACCENT});
  p(`M${X(-4)} ${Y(0)} C${X(-32)} ${Y(29)} ${X(-2)} ${Y(33)} ${X(4)} ${Y(7)} Q${X(4)} ${Y(0)} ${X(-4)} ${Y(0)} Z`,{fill:LIGHT,stroke:ACCENT});
  e(0,0,9,9,{fill:INK,stroke:'none'});
 }else if(type===5){ // Capsule: precision hardware softened into an assistant.
  roundRect(X(-23),Y(-28),46*s,56*s,20*s,{fill:LIGHT,strokeWidth:1.5*s});
  p(`M${X(-16)} ${Y(-8)} Q${X(0)} ${Y(-16)} ${X(16)} ${Y(-8)}`,{stroke:ACCENT,strokeWidth:1*s});
  e(-7,0,4,7,{fill:INK,stroke:'none'});e(7,0,4,7,{fill:INK,stroke:'none'});
  line(X(-7),Y(17),X(7),Y(17),{stroke:ACCENT,strokeWidth:1.2*s});
  e(25,-22,8,8,{fill:WHITE,stroke:ACCENT,strokeWidth:1*s});
 }else if(type===6){ // Loom: an abstract agent composed of linked, looping paths.
  p(`M${X(-23)} ${Y(-13)} C${X(-8)} ${Y(-38)} ${X(18)} ${Y(-27)} ${X(18)} ${Y(-9)} C${X(18)} ${Y(6)} ${X(-4)} ${Y(17)} ${X(-14)} ${Y(7)} C${X(-25)} ${Y(-4)} ${X(-8)} ${Y(-20)} ${X(7)} ${Y(-9)} C${X(25)} ${Y(5)} ${X(20)} ${Y(26)} ${X(1)} ${Y(28)} C${X(-17)} ${Y(29)} ${X(-29)} ${Y(9)} ${X(-17)} ${Y(-3)}`,{stroke:ACCENT,strokeWidth:3*s});
  e(-23,-13,5,5,{fill:INK,stroke:'none'});e(-17,-3,5,5,{fill:INK,stroke:'none'});
 }
}
const WHITE='#ffffff';
text(48,50,'Six more agent icon directions',30,'LabelBold',INK,'start');
text(48,80,'Same palette; enlarged above, shown at diagram size below.',18,'LabelItalic',GRAY,'start');
const names=['Messenger','Wisp','Constellation','Bloom','Capsule','Loom'];
const descriptions=['Conversational and clear','Soft and weightless','Connected intelligence','Organic and abstract','A minimal assistant','Interwoven reasoning'];
for(let i=0;i<6;i++){
 const x=125+i*250;
 if(i)line(i*250,113,i*250,609,{stroke:'#d7dce0',strokeWidth:.7});
 text(x,133,String(i+6).padStart(2,'0'),14,'Mono',GRAY);
 icon(i+1,x,225,1.65);
 text(x,323,names[i],22,'LabelBold');text(x,353,descriptions[i],16,'LabelItalic',GRAY);
 text(x,414,'At figure size',15,'LabelItalic',GRAY);
 for(const [dx,dy] of [[-75,-33],[69,-47],[73,46]]){
  line(x+dx,500+dy,x+dx*.44,500+dy*.44,{stroke:'#c0c9d0',strokeWidth:1});
  ellipse(x+dx,500+dy,7,7,{fill:'#dce3e8',stroke:'none'});
 }
 icon(i+1,x,500,.9);
 text(x,557,'Expense Approver',17,'LabelBold');text(x,586,'{"pending": []}',12,'Mono','#526b7a');
}
const fonts={LabelRegular:'/System/Library/Fonts/Supplemental/Times New Roman.ttf',LabelBold:'/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf',LabelItalic:'/System/Library/Fonts/Supplemental/Times New Roman Italic.ttf',Mono:path.join(__dirname,'IBMPlexMono-Regular.ttf')};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let style=Object.entries(fonts).map(([n,f])=>`@font-face{font-family:${n};src:url(data:font/ttf;base64,${fs.readFileSync(f).toString('base64')}) format('truetype');}`).join('');
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>${style}</style><rect width="100%" height="100%" fill="white"/>`;
for(const it of items){if(it.type==='text')svg+=`<text x="${it.x}" y="${it.y}" font-family="${it.font}" font-size="${it.size}" text-anchor="${it.anchor}" fill="${it.color}">${esc(it.text)}</text>`;else for(const p of it.paths)svg+=`<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}"/>`;}
fs.writeFileSync(path.join(__dirname,'agent-styles.svg'),svg+'</svg>');fs.writeFileSync(path.join(__dirname,'agent-styles.json'),JSON.stringify({width:W,height:H,items}));

// Expense-program graph, using the Rough.js style of figure_hand_generator.js.
// Rebuild: npm install roughjs@4.6.6 && node expense-object-graph-hand.js
// Then: python expense-object-graph-hand.py (requires reportlab).
// ArchitectsDaughter.ttf was recovered from the user-provided reference SVG.
const fs = require('fs');
const path = require('path');
const rough = require('roughjs');
const out = __dirname;
const W = 1180, H = 665;
const gen = rough.generator();
const items = [];
let seed = 4471;
const INK='#1f2430', PAPER='#ffffff';
const MUTED='#8a8e97', EXTERNAL='#686c75', STATE='#50535b';
const base={roughness:1.35,bowing:1.2,stroke:INK,strokeWidth:1.35};
function shape(kind,args,opts={}) {
  const drawing=gen[kind](...args,{...base,...opts,seed:seed++});
  items.push({type:'shape',paths:gen.toPaths(drawing),sets:drawing.sets,options:drawing.options});
}
function card(x,y,w,h,opts={}) {
  const r=Math.min(9,w/6,h/6);
  shape('path',[`M ${x+r} ${y} H ${x+w-r} Q ${x+w} ${y} ${x+w} ${y+r} V ${y+h-r} Q ${x+w} ${y+h} ${x+w-r} ${y+h} H ${x+r} Q ${x} ${y+h} ${x} ${y+h-r} V ${y+r} Q ${x} ${y} ${x+r} ${y} Z`],{fill:PAPER,fillStyle:'solid',...opts});
}
function line(a,b,opts={}){shape('line',[...a,...b],{roughness:1.4,bowing:1.2,...opts});}
function label(x,y,text,size=17,color=INK,anchor='middle',bold=false){items.push({type:'text',x,y,text,size,color,anchor,bold});}
function arrow(points,{both=false,head=true,color=INK,dashed=false}={}){
  const opts={stroke:color,strokeWidth:1.6,roughness:1.1,bowing:0.8,...(dashed?{strokeLineDash:[7,5]}:{})};
  for(let i=1;i<points.length;i++)line(points[i-1],points[i],opts);
  function tip(p,q){
    const angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
    for(const delta of [-0.48,0.48])line(p,[p[0]+9*Math.cos(angle+delta),p[1]+9*Math.sin(angle+delta)],{stroke:color,strokeWidth:1.6,roughness:0.8,bowing:0.5});
  }
  if(head)tip(points.at(-1),points.at(-2));
  if(both)tip(points[0],points[1]);
}
// Hand-drawn program boundary and headings.
card(13,15,905,595,{stroke:'#b7b9be',strokeWidth:0.9,roughness:1.3});
label(35,49,'LLM-object program',22,INK,'start',true);
label(1055,49,'University systems',19,INK,'middle',true);

// Principal object messages. Each two-headed edge includes the reply.
arrow([[232,300],[268,300]]);
arrow([[365,245],[365,195]],{both:true});
arrow([[462,140],[708,140]],{both:true});
arrow([[365,355],[365,425]],{both:true});
arrow([[268,320],[250,320],[250,465],[232,465]],{both:true});
arrow([[462,300],[488,300]]);
arrow([[682,300],[708,300]],{both:true});
label(585,123,'current allowance',16);
label(380,225,'check / record',15,INK,'start');
label(380,398,'check / record',15,INK,'start');
label(135,406,'review / decision',15);

// Notification requests: payment updates enter from the left; the other
// three senders share a quiet route below the decision objects.
arrow([[38,322],[29,322],[29,579],[805,579],[805,535]],{color:MUTED});
arrow([[232,505],[250,505],[250,579]],{head:false,color:MUTED});
arrow([[435,355],[435,373],[510,373],[510,579]],{head:false,color:MUTED});
arrow([[585,355],[585,480],[708,480]],{color:MUTED});
for(const x of [250,510])shape('circle',[x,579,3],{stroke:MUTED,fill:MUTED,fillStyle:'solid',roughness:0.7});
label(646,567,'notification requests',14,MUTED);

// External university interfaces.
arrow([[902,140],[952,140]],{both:true,color:EXTERNAL,dashed:true});
arrow([[902,300],[952,300]],{both:true,color:EXTERNAL,dashed:true});
const objects=[
 ['intake',135,300,['Expense Intake'],['expenses awaiting details']],
 ['approver',365,300,['Expense Approver'],['queue; active checks']],
 ['allowance',365,140,['Student','Allowance'],['approved totals','per student / conference']],
 ['funding',805,140,['University','Funding Check'],['unfinished','university queries']],
 ['budget',365,480,['Lab Budget'],['month; approved total']],
 ['review',135,480,['Travel and','Reimbursements'],['pending reviews;','deadlines; reminder flags']],
 ['payments',585,300,['Payment','Coordinator'],['pending payments;','references; current status']],
 ['erp',805,300,['Finance ERP'],['unresolved ERP requests']],
 ['notifications',805,480,['Student','Notifications'],['undelivered messages']],
];
for(const [id,cx,cy,title,state] of objects){
 const x=cx-95,y=cy-53,w=190;
 // Rounded white cards, with restrained hand-drawn borders and separators.
 card(x,y,w,106);
 line([x+9,y+52],[x+w-9,y+52],{stroke:'#a3a5ac',strokeWidth:0.95,roughness:1.1});
 title.forEach((s,i)=>label(cx,y+32-(title.length-1)*10+i*21,s,18,INK,'middle',true));
 state.forEach((s,i)=>label(cx,y+85-(state.length-1)*9+i*19,s,13.5,STATE));
}
for(const [cy,title,sub] of [[140,['Academic records','and funding policy'],'current allowance'],[300,['University','finance ERP'],'payments and status']]){
 card(955,cy-49,207,98,{stroke:EXTERNAL,strokeWidth:1.1});
 title.forEach((s,i)=>label(1058.5,cy-18+i*21,s,17,INK,'middle',true));
 label(1058.5,cy+32,sub,15,EXTERNAL);
}
// Compact legend: all graphical strokes retain the sketch style.
arrow([[35,641],[70,641]]);label(80,646,'message',15,INK,'start');
arrow([[225,641],[260,641]],{both:true});label(270,646,'request + reply',15,INK,'start');
arrow([[480,641],[520,641]],{both:true,color:EXTERNAL,dashed:true});label(530,646,'external system',15,INK,'start');
card(790,628,25,23,{strokeWidth:1.1});
line([790,638],[815,638]);
label(828,646,'state below divider',15,INK,'start');

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const font=fs.readFileSync(path.join(out,'ArchitectsDaughter.ttf')).toString('base64');
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>@font-face{font-family:ArchitectHand;src:url(data:font/ttf;base64,${font}) format('truetype');}</style><rect width="100%" height="100%" fill="white"/>`;
for(const it of items){
 if(it.type==='text')svg+=`<text x="${it.x}" y="${it.y}" font-family="ArchitectHand" font-size="${it.size}" text-anchor="${it.anchor}" fill="${it.color}"${it.bold?` stroke="${it.color}" stroke-width="0.25"`:''}>${esc(it.text)}</text>`;
 else for(const p of it.paths)svg+=`<path d="${p.d}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}"${it.options.strokeLineDash&&p.stroke!=='none'?` stroke-dasharray="${it.options.strokeLineDash.join(' ')}"`:''}/>`;
}
svg+='</svg>';
fs.writeFileSync(path.join(out,'expense-object-graph-hand.svg'),svg);
fs.writeFileSync(path.join(out,'expense-object-graph-hand.json'),JSON.stringify({width:W,height:H,items}));
console.log('Wrote deterministic SVG and vector drawing data.');

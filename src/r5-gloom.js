/* ================================================================
   THE GLOOMLANDS (region 5): a piece of the monster world that landed
   on the northeast corner of town. Every part has its own colors.
     west       Mushroom Woods, the Flamingo Army, the radio station
     middle     the goo lake, the giant bones, the crystals, THE RIFT
     northeast  the sky field and its upside-down playground
     east       the tentacle garden, a camp, the museum, up-rain, golf
     south      Grumbleton (the monster village) and the Big Eye
   ================================================================ */
(()=>{
const TAU=6.283,{sin,cos,PI,abs,hypot,min,max,floor}=Math;
const clear=(hex,a)=>`rgba(${[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(',')},${a})`;
const far=(x,y)=>hypot(P.x-x,P.y-y);

/* ---------- helpers: painting the ground ---------- */
// a soft round glow that is painted once
function glow(g,x,y,r,col,a){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,clear(col,a));q.addColorStop(1,clear(col,0));g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);}
function poly(g,pts){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();}
// follow a list of points with a smooth line
function curve(g,pts){g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length-1;i++)g.quadraticCurveTo(...pts[i],(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2);g.lineTo(...pts[pts.length-1]);}
// land: a big wobbly island of ground with its own color. bits() paints the little details on it
const LANDS=[];
function land(o){
 const s=o.seed||o.x+o.y,p=o.p||3,wob=a=>1+.045*sin(a*3+s)+.03*sin(a*7+s*2)+.018*sin(a*13+s*3);
 o.in=(x,y,m)=>{const u=(x-o.x)/o.rx,v=(y-o.y)/o.ry;return(abs(u)**p+abs(v)**p)**(1/p)<wob(Math.atan2(v,u))*(m||1);};
 const pts=[];for(let i=0;i<120;i++){const a=i/120*TAU,c=cos(a),d=sin(a),k=wob(a)/(abs(c)**p+abs(d)**p)**(1/p);pts.push([o.x+c*k*o.rx,o.y+d*k*o.ry]);}
 LANDS.push(o);mapArt(g=>{g.fillStyle=o.col;poly(g,pts);g.fill();});
 paint('object',o.x-o.rx*1.1-50,o.y-o.ry*1.1-50,o.rx*2.2+100,o.ry*2.2+100,(g,x0,y0,x1,y1)=>{
  poly(g,pts);g.lineJoin='round';g.strokeStyle=clear(o.rim,.16);g.lineWidth=70;g.stroke();g.strokeStyle=clear(o.rim,.3);g.lineWidth=34;g.stroke();
  g.strokeStyle=o.edge||'rgba(20,8,40,.55)';g.lineWidth=11;g.stroke();g.fillStyle=o.col;g.fill();
  g.save();g.clip();g.strokeStyle=clear(o.rim,.45);g.lineWidth=9;g.stroke();
  const each=(step,fn)=>{for(let cy=floor((y0-70)/step);cy<=floor((y1+70)/step);cy++)for(let cx=floor((x0-70)/step);cx<=floor((x1+70)/step);cx++)fn(cx*step,cy*step,seeded(cx*7919+cy*104729+floor(s)*31+step));};
  each(180,(a,b,R)=>{for(let i=0;i<3;i++){g.fillStyle=R()<.5?o.lo:o.hi;g.beginPath();g.ellipse(a+R()*180,b+R()*180,35+R()*60,20+R()*40,R()*3,0,TAU);g.fill();}});
  if(o.under)o.under(g);
  each(90,(a,b,R)=>{for(let i=0;i<(o.n||5);i++){const x=a+R()*90,y=b+R()*90,k=R();if(o.in(x,y,.95))o.bits(g,x,y,k,R);}});
  g.restore();
 });
}
// little details for the ground
const tuft=(g,x,y,col)=>{g.strokeStyle=col;g.lineWidth=2;g.lineCap='round';for(const k of[-1,0,1]){g.beginPath();g.moveTo(x+k*2,y);g.lineTo(x+k*5,y-7+abs(k)*2);g.stroke();}};
const pebble=(g,x,y,r,col)=>{gOval(g,x+1,y+2,r+1,r*.7,'rgba(10,0,25,.3)');gOval(g,x,y,r,r*.7,col);};
const shroom=(g,x,y,s,col)=>{g.fillStyle='#f1e6d6';g.fillRect(x-s*.2,y-s*.5,s*.4,s*.7);g.beginPath();g.arc(x,y-s*.4,s*.6,PI,0);g.closePath();gInk(g,col,1.5);};
const zig=(g,x,y,R,col,n,step)=>{g.beginPath();g.moveTo(x,y);for(let i=0;i<n;i++){x+=(R()-.5)*step*2;y+=(R()-.4)*step;g.lineTo(x,y);}g.lineCap=g.lineJoin='round';g.strokeStyle=clear(col,.25);g.lineWidth=7;g.stroke();g.strokeStyle=col;g.lineWidth=2.2;g.stroke();};
// all footpaths are drawn together: first every edge, then every top, so crossings look clean
const PATHS=[];
function way(pts,w,col,edge,dot){
 PATHS.push({pts,w,col:col||'#a99bcb',edge:edge||'#54407c',dot:dot||'#7dffe0'});
 for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[c,d]=pts[i],n=Math.ceil(hypot(c-a,d-b)/60);for(let k=0;k<=n;k++)keepClear(a+(c-a)*k/n-w/2-8,b+(d-b)*k/n-w/2-8,w+16,w+16);}
 mapArt(g=>{g.strokeStyle=col||'#a99bcb';g.lineWidth=w+8;g.lineJoin='round';curve(g,pts);g.stroke();});
}
function layPaths(){
 joinTrails(PATHS,ROADS);
 const glow=c=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.87+33).toString(16).padStart(2,'0')).join('');
 for(const top of[false,true])for(const t of PATHS){
  const{pts,w,col,edge,dot}=t,[x,y,W2,H2]=trailBox(t);
  paint('object',x,y,W2,H2,g=>{
   g.save();g.beginPath();for(const r of ROADS){const e=r[4]==='hwy'?22:14;if(r[0]<4000)continue;g.rect(x-50,y-50,W2+100,H2+100);g.rect(r[0]-e,r[1]-e,r[2]+e*2,r[3]+e*2);g.clip('evenodd');g.beginPath();}   // stop neatly at the edge of a road
   if(!top){trailShape(g,t,edge,9);g.restore();return;}
   trailShape(g,t,col,0);trailShape(g,{...t,w:w*.5,join:[],tint:t.tint.map(k=>({...k,col:glow(k.col)}))},glow(col),0);
   const R=seeded(x+y*3);for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[c,d]=pts[i],n=hypot(c-a,d-b)/22;for(let k=0;k<n;k++){const t=k/n,u=a+(c-a)*t+(R()-.5)*w*.6,v=b+(d-b)*t+(R()-.5)*w*.6;gOval(g,u,v,2+R()*3,1.5+R()*2,R()<.25?dot:'rgba(70,50,110,.35)');}}
   g.restore();});}
}
// fill a lake or a hole with rows of blocks. gap = [x0,x1] stays open (for a bridge)
function blockOval(cx,cy,rx,ry,gap){for(let y=cy-ry;y<cy+ry;y+=26){const h=min(26,cy+ry-y),v=(abs(y+h/2-cy))/ry,q=rx*Math.sqrt(max(0,1-v*v));if(q<20)continue;
 if(gap&&cx-q<gap[0]&&cx+q>gap[1]){wall(cx-q,y,gap[0]-cx+q,h,'water');wall(gap[1],y,cx+q-gap[1],h,'water');}else wall(cx-q,y,q*2,h,'water');}}

/* ---------- helpers: standing things ---------- */
// a prop that also keeps trees from growing in front of its picture
function stand(o){if(o.key)o.key='gloom '+o.key;prop(o);if(o.h>50)keepClear(o.x-o.w/2-14,o.y-o.h+20,o.w+28,o.h+50);return o;}
const PAPER='#fff6dc';
// a sign on a post
function sign(x,y,text,w,col){stand({x,y,w:w+16,h:64,key:'sign '+text,paint(g){gShadow(g,4,3,w*.3,5);rr(g,-4,-34,8,36,2);gInk(g,'#7a4f2e');text.split('|').forEach((t,i,L)=>{if(!i){rr(g,-w/2,-32-L.length*15,w,L.length*15+9,4);gInk(g,col||'#e9c98f',2.5);}gText(g,t,0,-32-L.length*15+15+i*15,12,'#2a1430','900 ');});}});}
// a scrap of paper on a stick: one of the kids' notes
function note(x,y,who,text){
 stand({x,y,w:44,h:46,key:'kidnote',paint(g){gShadow(g,2,3,9,4);g.fillStyle='#8a5a32';g.fillRect(-2.5,-20,5,22);g.save();g.translate(0,-28);g.rotate(-.08);rr(g,-15,-13,30,27,2);gInk(g,PAPER,2.2);g.strokeStyle='#6f7fb5';g.lineWidth=1.6;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-10,-6+i*5);g.lineTo(i===3?2:10,-6+i*5);g.stroke();}g.fillStyle='#ff6b8b';g.fillRect(-5,-16,10,6);g.restore();}});
 thing({x,y,verb:'Read',up:52,title:'Note from '+who,text});light(x,y-20,70,.6,'#ffe9b0');
}
// one mushroom, (0,0) at the foot of the stem
function mushroom(g,w,h,col,dots,face){
 g.beginPath();g.moveTo(-w*.12,0);g.quadraticCurveTo(-w*.05,-h*.3,-w*.1,-h*.6);g.lineTo(w*.1,-h*.6);g.quadraticCurveTo(w*.06,-h*.3,w*.13,0);g.quadraticCurveTo(0,h*.05,-w*.12,0);gInk(g,'#eadfd2',2.6);
 g.strokeStyle='rgba(90,60,110,.25)';g.lineWidth=2;for(const k of[-.03,.03]){g.beginPath();g.moveTo(w*k,-h*.06);g.lineTo(w*k*.8,-h*.42);g.stroke();}
 g.beginPath();g.moveTo(-w*.48,-h*.52);g.bezierCurveTo(-w*.5,-h*1.12,w*.5,-h*1.12,w*.48,-h*.52);g.quadraticCurveTo(0,-h*.36,-w*.48,-h*.52);gInk(g,col,3);
 g.save();g.clip();gOval(g,0,-h*.46,w*.5,h*.1,darker(col,.38));g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1.4;for(let i=-5;i<6;i++){g.beginPath();g.moveTo(i*w*.03,-h*.53);g.lineTo(i*w*.09,-h*.42);g.stroke();}
 gOval(g,-w*.16,-h*.85,w*.2,h*.09,'rgba(255,255,255,.28)');for(const[a,b,r]of[[-.3,-.66,.05],[.02,-.78,.075],[.27,-.68,.06],[-.1,-.6,.035],[.14,-.9,.035]])gOval(g,a*w,b*h,r*w,r*w*.75,dots);g.restore();
}
// a bunch of crystals
function crystals(g,list,col){
 for(const[x,y,w,h,t]of list){g.save();g.translate(x,y);g.rotate(t);
  poly(g,[[-w/2,0],[-w/2,-h*.75],[-w*.1,-h],[w/2,-h*.7],[w/2,0]]);gInk(g,col,2.6);
  poly(g,[[-w/2,-2],[-w/2,-h*.75],[-w*.1,-h],[-w*.1,-2]]);g.fillStyle=lighter(col,.45);g.fill();
  poly(g,[[w*.2,-2],[w*.2,-h*.85],[w/2,-h*.7],[w/2,-2]]);g.fillStyle=darker(col,.25);g.fill();
  g.fillStyle='rgba(255,255,255,.75)';g.fillRect(-w*.36,-h*.65,w*.1,h*.3);g.restore();}
}
// floating dust, drawn after the darkness so it shines at night
function dust(x,y,w,h,n,cols,rise){
 const R=seeded(x+y),L=[];for(let i=0;i<n;i++)L.push([R()*w,R()*h,1.3+R()*2,cols[floor(R()*cols.length)],R()*9]);
 live({x,y,w,h,z:'glow',draw(g){for(const[a,b,r,c,o]of L){const X=x-w/2+a+sin(T*.5+o)*26,Y=y+h/2-((b+T*rise)%h);if(X<camX||Y<camY||X>camX+W/zoom||Y>camY+H/zoom)continue;g.globalAlpha=(.45+.4*sin(T*2+o))*(night()?1:.75);circle(X,Y,r,c);}g.globalAlpha=1;}});
}

/* ---------- the monsters who live here. They are neighbors, not enemies ---------- */
const SHAPES={blob:[18,19],tall:[13,30],wide:[27,17],tiny:[10,11],box:[17,19],cone:[19,25]};
function monster(o){
 const[w,h]=SHAPES[o.shape||'blob'];o.hop=0;o.ph=o.x*.7;
 live({get x(){return o.x},get y(){return o.y},w:130,h:150,get sortY(){return o.y},update(dt){o.hop=max(0,o.hop-dt);if(o.move)o.move(o,dt);},draw(){
  const lift=o.hop>0?abs(sin(o.hop*9))*13:0,b=sin(T*2.4+o.ph),q=1+b*.03,dx=clamp((P.x-o.x)/90,-1,1),dy=clamp((P.y-o.y)/90,-1,1);
  o.lt=o.lt||lighter(o.col,.3);o.dk=o.dk||darker(o.col,.25);
  oval(o.x+2,o.y+1,w*1.05,6,'rgba(10,0,25,.3)');ctx.translate(o.x,o.y-lift);
  for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(s*w*.45,-1,5.5,3.6,0,0,TAU);inked(o.dk,2);}
  for(const s of[-1,1]){const up=o.hop>0?-14:b*2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(s*w*.8,-h*.9);ctx.quadraticCurveTo(s*(w+8),-h*.7,s*(w+7),-h*.45+up);ctx.strokeStyle=OUT;ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle=o.dk;ctx.lineWidth=4.4;ctx.stroke();}
  ctx.save();ctx.scale(1/q,q);ctx.beginPath();
  if(o.shape==='tall'||o.shape==='box')ctx.roundRect(-w,-h*2,w*2,h*2-2,o.shape==='box'?6:w);
  else if(o.shape==='cone'){ctx.moveTo(-w,-5);ctx.quadraticCurveTo(-w*.5,-h*1.2,0,-h*2);ctx.quadraticCurveTo(w*.5,-h*1.2,w,-5);ctx.quadraticCurveTo(0,4,-w,-5);}
  else ctx.ellipse(0,-h,w,h,0,0,TAU);
  inked(o.col,2.6);oval(0,-h*.55,w*.58,h*.4,o.lt);circle(-w*.5,-h*1.2,2.4,o.dk);circle(w*.55,-h*.9,3,o.dk);
  const n=o.eyes||2,er=n===1?8:n===2?5.6:4.4,ey=-h*(o.shape==='cone'?1.05:1.35),shut=(T*.3+o.ph)%1<.03;
  for(let i=0;i<n;i++){const ex=(i-(n-1)/2)*er*2.1,yy=ey-(n===3&&i===1?5:0);ctx.beginPath();ctx.arc(ex,yy,er,0,TAU);inked(shut?o.dk:'#fffbe8',1.8);if(!shut)circle(ex+dx*er*.4,yy+dy*er*.35,er*.45,'#1a0d2b');}
  const my=ey+er+4;ctx.beginPath();if(o.hop>0)ctx.ellipse(0,my+2,5,4,0,0,TAU);else ctx.arc(0,my-3,6,.35,2.8);if(o.hop>0){ctx.fillStyle='#5a1030';ctx.fill();}ctx.strokeStyle=OUT;ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(1.5,my+.6-(o.hop>0?2:0),3,3.4);
  ctx.translate(0,-h*2);if(HATS[o.hat])HATS[o.hat](w);ctx.restore();if(o.item)o.item(ctx,w,h);
 }});
 if(!o.move){solid(o.x,o.y-5,min(16,w*.75));keepClear(o.x-60,o.y-80,120,150);}
 if(o.lines)o.thing=thing({x:o.x,y:o.y,r:70,up:h*2+(o.hat?26:12),verb:o.verb||'Talk',title:o.name,text:o.lines,act(){o.hop=.7;if(o.act)o.act(o);}});
 return o;
}
const HATS={
 cone(){ctx.beginPath();ctx.moveTo(-10,3);ctx.lineTo(0,-20);ctx.lineTo(10,3);ctx.closePath();inked('#ff7a2b',2);ctx.fillStyle='#fff';ctx.fillRect(-6,-7,12,4);},
 pot(){ctx.beginPath();ctx.roundRect(-13,-10,26,13,3);inked('#b9c0cf',2);ctx.fillStyle='#8790a6';ctx.fillRect(12,-7,11,3.5);},
 bow(){for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(s*12,-6);ctx.lineTo(s*12,7);ctx.closePath();inked('#ff5fa8',1.8);}circle(0,1,3.4,'#ffd0e6');},
 crown(){poly(ctx,[[-11,3],[-13,-10],[-5,-4],[0,-13],[5,-4],[13,-10],[11,3]]);inked('#ffcf3b',2);},
 horns(w){for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*w*.3,2);ctx.quadraticCurveTo(s*w*.9,-4,s*w*.8,-16);ctx.quadraticCurveTo(s*w*.3,-10,s*w*.1,1);ctx.closePath();inked('#f4e6c4',2);}},
 lamp(){ctx.beginPath();ctx.moveTo(-14,4);ctx.lineTo(-8,-14);ctx.lineTo(8,-14);ctx.lineTo(14,4);ctx.closePath();inked('#ffe49a',2);ctx.fillStyle='#ff9f5a';ctx.fillRect(-12,-1,24,3);},
 cap(){ctx.beginPath();ctx.arc(0,3,12,PI,0);ctx.closePath();inked('#2e6bff',2);ctx.beginPath();ctx.ellipse(12,3,9,3,0,0,TAU);inked('#1e4fc7',1.8);},
 leaf(){for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(s*7,-7,8,4,s*-.7,0,TAU);inked('#8fe04a',1.8);}},
 plunger(){ctx.fillStyle='#c98f4e';ctx.fillRect(-2,-26,4,20);ctx.beginPath();ctx.arc(0,2,10,PI,0);ctx.closePath();inked('#e84a4a',2);},
 sock(){ctx.beginPath();ctx.roundRect(-8,-18,14,21,4);inked('#fff',2);ctx.fillStyle='#e84a4a';ctx.fillRect(-7,-15,12,3);ctx.fillRect(-7,-9,12,3);},
};

/* ================================================================
   THE GROUND: all the lands, each with its own colors
   ================================================================ */
// the wilds in between: washes of color, and small strange plants
const WASH=[[6300,-1500,620,'#2a9fc0'],[6500,-1150,420,'#ff7a5a'],[6150,-560,420,'#2ac0a0'],[6650,-60,460,'#ff5f8f'],[5900,-60,380,'#ff9a3d'],[4880,-820,360,'#ffb45a'],[8420,-1050,480,'#ff5fa8'],[8450,-1800,460,'#3df5c8'],[7250,-950,330,'#ffb45a'],[9450,-950,420,'#ffcf3b'],[8450,-450,430,'#3a7bff'],[7400,220,520,'#2ac0c0'],[8050,220,430,'#ff5fa8'],[8950,120,620,'#ff9a3d'],[9450,620,480,'#3df5c8'],[8650,1080,360,'#8fe04a'],[9400,1520,420,'#ff5fa8'],[8640,1500,380,'#3a9bff'],[7350,1540,480,'#3df5c8'],[8150,1560,430,'#ff9a3d'],[7500,2350,460,'#8fe04a'],[8800,2350,520,'#ff7a5a'],[9500,2100,380,'#3a9bff']];
for(const[x,y,r,c]of WASH)paint('object',x-r,y-r,r*2,r*2,g=>{glow(g,x,y,r,c,.38);const R=seeded(x+y*7);
 for(let i=0;i<r/9;i++){const a=R()*TAU,q=Math.sqrt(R())*r*.95,u=x+cos(a)*q,v=y+sin(a)*q,k=R();if(u<4830||(v>-20&&u<7220)||ROADS.some(o=>u>o[0]-26&&u<o[0]+o[2]+26&&v>o[1]-26&&v<o[1]+o[3]+26))continue;
  if(k<.3)tuft(g,u,v,c);else if(k<.5){for(let j=0;j<5;j++)gOval(g,u+cos(j*1.256)*5,v+sin(j*1.256)*4,3.6,3,c);gOval(g,u,v,3,2.6,'#fff');}else if(k<.68){g.lineCap='round';for(const[e,w]of[[OUT,6],[c,3]]){g.strokeStyle=e;g.lineWidth=w;g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u-8,v-14,u+1,v-20);g.quadraticCurveTo(u+9,v-24,u+8,v-15);g.stroke();}}else if(k<.8)shroom(g,u,v,9+R()*6,c);else if(k<.9){glow(g,u,v,16,c,.7);gOval(g,u,v,3,3,'#fff');}else pebble(g,u,v,5+R()*6,'#8a80a8');}});
// Mushroom Woods: deep teal moss
land({x:5400,y:-1370,rx:500,ry:510,col:'#1f5a5c',rim:'#3df5c8',lo:'rgba(8,40,56,.4)',hi:'rgba(70,170,140,.22)',bits(g,x,y,k,R){
 if(k<.16)shroom(g,x,y,7+R()*9,['#ff9a3d','#ff5fa8','#8ff0d0'][floor(R()*3)]);else if(k<.6)tuft(g,x,y,k<.4?'#4fb58d':'#12444c');else if(k<.75){gOval(g,x,y,8,6,'rgba(125,255,224,.16)');gOval(g,x,y,2.4,2,'#a8ffe9');}else if(k<.82)pebble(g,x,y,5+R()*4,'#5b7f8a');}});
// the Flamingo Army's field: coral lawn
land({x:5410,y:-420,rx:540,ry:315,col:'#c65a72',rim:'#ffb27a',lo:'rgba(140,40,90,.32)',hi:'rgba(255,180,130,.2)',bits(g,x,y,k,R){
 if(k<.7)tuft(g,x,y,k<.35?'#ff9a8a':'#8f3560');else if(k<.76){for(let i=0;i<5;i++){const a=i*1.256;gOval(g,x+cos(a)*4,y+sin(a)*3.4,3,2.6,'#ffe27a');}gOval(g,x,y,2.4,2.2,'#fff');}else if(k<.82){g.strokeStyle='#7e2c55';g.lineWidth=2;g.beginPath();g.moveTo(x-5,y-5);g.lineTo(x,y);g.lineTo(x-5,y+5);g.moveTo(x-6,y);g.lineTo(x+5,y);g.stroke();}}});
// around the goo lake: lime mud
land({x:6650,y:-480,rx:355,ry:275,p:2.4,col:'#6d9a34',rim:'#d8ff6b',lo:'rgba(50,90,30,.4)',hi:'rgba(200,240,90,.22)',bits(g,x,y,k,R){
 if(k<.5)tuft(g,x,y,k<.25?'#c9f25a':'#3f6a26');else if(k<.68){gOval(g,x,y,4+R()*7,3+R()*4,'#b6ff3b');gOval(g,x-2,y-1.5,2,1.2,'#f3ffd0');}else if(k<.74)shroom(g,x,y,10,'#ff5fa8');}});
// the giant bones: pale sand
land({x:6980,y:-1430,rx:275,ry:455,col:'#cdb999',rim:'#ffe9c4',lo:'rgba(150,110,120,.28)',hi:'rgba(255,245,215,.35)',bits(g,x,y,k,R){
 if(k<.25){g.strokeStyle='rgba(120,85,100,.35)';g.lineWidth=2;g.beginPath();g.moveTo(x-16,y);g.quadraticCurveTo(x,y-6,x+16,y);g.stroke();}else if(k<.4)pebble(g,x,y,4+R()*5,'#f3e8d2');else if(k<.5)tuft(g,x,y,'#8a9a5a');else if(k<.53){g.save();g.translate(x,y);g.rotate(R()*3);rr(g,-10,-2.5,20,5,2.5);gInk(g,'#fff8e6',1.6);for(const s of[-10,10])for(const t of[-3,3])gOval(g,s,t,3,3,'#fff8e6');g.restore();}}});
// crystals: midnight blue
land({x:7850,y:-1420,rx:480,ry:425,col:'#1f2f7c',rim:'#4fd8ff',lo:'rgba(8,12,60,.45)',hi:'rgba(80,130,255,.22)',bits(g,x,y,k,R){
 if(k<.2){const s=6+R()*9;poly(g,[[x-s*.4,y],[x-s*.3,y-s],[x+s*.1,y-s*1.4],[x+s*.4,y]]);gInk(g,['#6fe3ff','#c79bff','#ff8fd0','#a8fff0'][floor(R()*4)],1.5);}else if(k<.45){g.strokeStyle='rgba(120,190,255,.4)';g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+18,y-9);g.lineTo(x+26,y+7);g.closePath();g.stroke();}else if(k<.6)gOval(g,x,y,1.8,1.8,'#d8f6ff');}});
// the sky field: the ground here is the sky. Best not to think about it
land({x:8980,y:-1420,rx:425,ry:420,col:'#62bdf0',rim:'#ffffff',edge:'rgba(255,255,255,.6)',lo:'rgba(60,140,225,.3)',hi:'rgba(190,240,255,.35)',n:2,bits(g,x,y,k,R){
 if(k<.1){g.fillStyle='rgba(255,255,255,.88)';for(const[a,b,r]of[[-24,2,12],[-8,-5,16],[12,-3,14],[27,3,10],[0,5,14]]){g.beginPath();g.ellipse(x+a,y+b,r,r*.7,0,0,TAU);g.fill();}g.fillStyle='rgba(150,200,240,.5)';g.beginPath();g.ellipse(x+2,y+11,30,4,0,0,TAU);g.fill();}
 else if(k<.17){g.strokeStyle='#2c5a8c';g.lineWidth=2.4;g.beginPath();g.moveTo(x-9,y-3);g.quadraticCurveTo(x-4,y-7,x,y);g.quadraticCurveTo(x+4,y-7,x+9,y-3);g.stroke();}else if(k<.3)gOval(g,x,y,2.2,2.2,'rgba(255,255,255,.8)');},
 under(g){glow(g,8780,-1650,150,'#fff3a0',.9);gOval(g,8780,-1650,46,46,'#ffe45a');for(let i=0;i<12;i++){const a=i*.5236;g.strokeStyle='#ffe45a';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(8780+cos(a)*58,-1650+sin(a)*58);g.lineTo(8780+cos(a)*76,-1650+sin(a)*76);g.stroke();}
  g.lineWidth=11;['#ff6b6b','#ffb13b','#fff27a','#7de08a','#6fa8ff','#c78bff'].forEach((c,i)=>{g.strokeStyle=clear(c,.65);g.beginPath();g.arc(9130,-1250,200-i*11,PI*.95,PI*1.75);g.stroke();});}});
// the tentacle garden: bright moss in neat garden beds
land({x:9000,y:-470,rx:435,ry:325,col:'#4d8f3c',rim:'#ff9a3d',lo:'rgba(20,70,50,.35)',hi:'rgba(180,230,90,.25)',bits(g,x,y,k,R){
 if(k<.55)tuft(g,x,y,k<.3?'#9be05a':'#2c6637');else if(k<.63){g.strokeStyle='#ff5fa8';g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-6,y-9,x+2,y-14);g.quadraticCurveTo(x+7,y-17,x+7,y-11);g.stroke();}else if(k<.7)pebble(g,x,y,5+R()*3,'#c4a3d9');}});
// around the museum: orange tiles
land({x:8860,y:700,rx:320,ry:235,p:5,col:'#d98a4a',rim:'#ffd66b',lo:'rgba(150,70,50,.25)',hi:'rgba(255,220,150,.22)',n:1,bits(g,x,y,k){if(k<.3)pebble(g,x,y,4,'#ffd9a0');},
 under(g){g.strokeStyle='rgba(110,45,50,.3)';g.lineWidth=2;for(let a=8520;a<9220;a+=40){g.beginPath();g.moveTo(a,440);g.lineTo(a,960);g.stroke();}for(let b=440;b<960;b+=40){g.beginPath();g.moveTo(8500,b);g.lineTo(9220,b);g.stroke();}}});
// the place where it rains up
land({x:9040,y:1235,rx:350,ry:215,p:2.2,col:'#2a6f94',rim:'#8fe8ff',lo:'rgba(10,40,90,.35)',hi:'rgba(140,230,255,.2)',bits(g,x,y,k,R){
 if(k<.3){g.strokeStyle='rgba(190,245,255,.5)';g.lineWidth=2;g.beginPath();g.ellipse(x,y,9+R()*14,4+R()*5,0,0,TAU);g.stroke();}else if(k<.42)tuft(g,x,y,'#7de0d0');else if(k<.5){gOval(g,x,y,9,6,'#4fd0a0');gOval(g,x+3,y-3,3,3,'#ffb0e0');}}});
// gravity golf: very short, very green
land({x:9020,y:1930,rx:420,ry:325,col:'#2fae6a',rim:'#f6ff8a',lo:'rgba(10,110,80,.25)',hi:'rgba(150,255,170,.2)',n:3,bits(g,x,y,k){if(k<.35)tuft(g,x,y,'#64dc90');else if(k<.4){gOval(g,x,y+2,5,3,'rgba(0,30,20,.3)');gOval(g,x,y-1,4,4,'#fff');}}});
// Grumbleton: warm trodden clay
land({x:7735,y:900,rx:470,ry:520,p:4,col:'#a8623f',rim:'#ffb13b',lo:'rgba(90,40,50,.3)',hi:'rgba(255,190,110,.18)',bits(g,x,y,k,R){
 if(k<.25)pebble(g,x,y,3+R()*4,R()<.5?'#d99a6a':'#7c4338');else if(k<.4){g.fillStyle='rgba(80,30,45,.35)';for(const s of[-5,5]){g.beginPath();g.ellipse(x+s,y+s*.7,4,2.6,.6,0,TAU);g.fill();}}else if(k<.47)tuft(g,x,y,'#d7a24a');}});
// the Big Eye's field: bone white with little eyes peeking out
land({x:7735,y:1960,rx:445,ry:330,p:2.6,col:'#d9c9d6',rim:'#ff8fb8',lo:'rgba(190,120,160,.25)',hi:'rgba(255,255,255,.3)',bits(g,x,y,k,R){
 if(k<.22){g.strokeStyle='rgba(225,70,110,.45)';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+12,y-8,x+20,y+3);g.quadraticCurveTo(x+26,y+10,x+38,y+4);g.stroke();}
 else if(k<.27){gOval(g,x,y+3,9,5,'rgba(90,30,70,.3)');g.beginPath();g.arc(x,y,7,0,TAU);gInk(g,'#fff',1.8);gOval(g,x+R()*3-1.5,y+R()*3-1.5,3,3,['#2aa0a0','#b04ad0','#e07a20'][floor(R()*3)]);}else if(k<.4)pebble(g,x,y,3+R()*3,'#f6ecf2');}});

/* ================================================================
   THE RIFT: a crater as wide as three houses, and the hole in the sky
   ================================================================ */
const C=RIFT,HOLE={x:C.x,y:C.y+10,rx:290,ry:175};
const crater=(g,rx,ry,dy,s)=>{g.beginPath();for(let i=0;i<=90;i++){const a=i/90*TAU,k=1+.03*sin(a*5+s)+.022*sin(a*11+s*2)+.012*sin(a*23);g.lineTo(C.x+cos(a)*rx*k,C.y+dy+sin(a)*ry*k);}g.closePath();};
paint('object',C.x-740,C.y-560,1480,1120,(g,x0,y0,x1,y1)=>{
 const R=seeded(88);
 // the bite it took out of the highway
 for(const[x,y,r]of[[8330,-90,120],[8440,-70,100],[8250,-160,110]]){gOval(g,x,y,r+10,r*.62+8,'#2a1a3c');gOval(g,x,y,r,r*.6,'#6b4a5e');}
 // cracks running out across the ground
 for(let i=0;i<22;i++){let a=i/22*TAU+R()*.2,q=1;g.beginPath();for(let k=0;k<4;k++){g.lineTo(C.x+cos(a)*640*q,C.y+sin(a)*440*q);q+=.045+R()*.04;a+=(R()-.5)*.09;}g.lineCap=g.lineJoin='round';g.strokeStyle='rgba(255,110,60,.3)';g.lineWidth=12;g.stroke();g.strokeStyle='#ffb13b';g.lineWidth=3;g.stroke();}
 crater(g,655,455,0,1);g.fillStyle='#2a1a3c';g.fill();crater(g,640,440,-5,1);g.fillStyle='#8a5e62';g.fill();            // the rim: torn up earth
 g.save();g.clip();for(let i=0;i<150;i++){const a=R()*TAU,q=.86+R()*.14;pebble(g,C.x+cos(a)*640*q,C.y+sin(a)*440*q,3+R()*8,['#b98676','#6b4552','#d9a78a'][i%3]);}g.restore();
 // layers of rock going down: each step is a different color
 [['#3b2347','#c9566a',560,378,6],['#2b1b45','#7a3a8c',530,352,16],['#1a1838','#2f4f9a',490,322,26]].forEach(([dk,col,rx,ry,dy],i)=>{crater(g,rx,ry,dy-16,2+i);g.fillStyle=dk;g.fill();crater(g,rx-4,ry-5,dy,2+i);g.fillStyle=col;g.fill();});
 // the floor: black glass with fire and starlight in the cracks
 crater(g,462,300,34,5);g.fillStyle='#15122e';g.fill();g.save();g.clip();
 glow(g,C.x,C.y,480,'#2ab8d8',.42);glow(g,C.x-260,C.y+130,200,'#ff4fa0',.35);glow(g,C.x+280,C.y+110,200,'#ff9a3d',.3);
 for(let i=0;i<60;i++){const a=R()*TAU,q=.66+R()*.32;zig(g,C.x+cos(a)*462*q,C.y+30+sin(a)*300*q,R,['#ff5fa8','#ff9a3d','#3df5c8'][i%3],4,15);}
 for(let i=0;i<70;i++){const a=R()*TAU,q=.65+R()*.35,x=C.x+cos(a)*462*q,y=C.y+30+sin(a)*300*q;poly(g,[[x,y],[x+10+R()*18,y-6],[x+16+R()*10,y+7]]);g.fillStyle='rgba(180,220,255,.16)';g.fill();}
 g.restore();
 // the hole, with rock teeth hanging down its far side
 const H=HOLE;g.beginPath();g.ellipse(H.x,H.y,H.rx+12,H.ry+10,0,0,TAU);g.fillStyle='#4de6ff';g.fill();g.beginPath();g.ellipse(H.x,H.y,H.rx,H.ry,0,0,TAU);g.fillStyle='#070418';g.fill();g.save();g.clip();
 for(let i=0;i<34;i++){const a=PI+i/33*PI,x=H.x+cos(a)*(H.rx+4),y=H.y+sin(a)*(H.ry+4),l=40+R()*50;poly(g,[[x-14,y-6],[x+14,y-6],[x+6,y+l*.6],[x,y+l]]);g.fillStyle=['#33407c','#4b2f78','#2a6a8a'][i%3];g.fill();}
 glow(g,H.x,H.y+60,230,'#7a2bd6',.75);glow(g,H.x-60,H.y+70,120,'#ff4fa0',.5);glow(g,H.x+90,H.y+40,120,'#2ad8d0',.5);
 for(let i=0;i<110;i++){gOval(g,H.x+(R()-.5)*H.rx*1.9,H.y+(R()-.25)*H.ry*1.6,1+R()*1.8,1+R()*1.8,['#fff','#ffd9f0','#bff6ff'][i%3]);}
 g.restore();
});
blockOval(HOLE.x,HOLE.y,HOLE.rx,HOLE.ry);keepClear(7000,-890,1400,960);keepClear(8180,-260,340,260);
mapArt(g=>{gOval(g,C.x,C.y,640,440,'#8a5e62');gOval(g,C.x,C.y+20,480,310,'#1a1838');gOval(g,C.x,C.y,290,180,'#4de6ff');gOval(g,C.x,C.y,220,130,'#fff');});
for(const[a,c]of[[-2.6,'#ff5fa8'],[-.5,'#ff9a3d'],[.6,'#3df5c8'],[1.57,'#4de6ff'],[2.5,'#ff5fa8']])light(C.x+cos(a)*400,C.y+sin(a)*270,230,.6,c);
light(C.x,C.y-60,430,.9,'#8fd8ff');light(7470,70,170,.6,'#ffb45a');light(7880,80,190,.6,'#bff0ff');light(8390,20,170,.7,'#ffcf3b');light(7700,-850,200,.5,'#9fb8ff');

/* ---------- footpaths: they tie all the places together ---------- */
way([[4800,-1130],[5000,-1160],[5200,-1230],[5420,-1290],[5620,-1130],[5820,-1010],[6095,-960]],46,'#8fb8a8','#16383f','#ffd66b');
way([[6040,-400],[5760,-390],[5560,-300],[5330,-330]],42,'#e8a08a','#8f3560','#fff2b0');
way([[6095,-905],[5960,-880],[5880,-850]],36);
way([[6095,-900],[6095,-1080]],58);
way([[6095,-930],[6250,-930],[6380,-990]],38);
way([[6380,-990],[6470,-1030],[6560,-1150],[6540,-1390]],32);
way([[6145,-300],[6300,-230],[6480,-190],[6650,-215]],40,'#c9b46a','#3f5a26');
way([[6095,-930],[6330,-890],[6560,-900],[6760,-905],[6980,-900],[7110,-790],[7190,-690]],44);
way([[6790,-690],[6880,-800],[6930,-895]],36,'#c9b46a','#3f5a26');
way([[6690,-205],[6900,-180],[7120,-200]],38);
way([[6980,-1000],[6980,-1500],[6990,-1800],[7180,-1830],[7400,-1640],[7600,-1520]],46,'#e6d6b4','#9a7f74','#fff');
way([[7600,-1520],[7740,-1370],[7960,-1370],[8160,-1450],[8420,-1420],[8620,-1400]],44,'#7f9be0','#111c56','#fff');
way([[7800,-1360],[7850,-1100],[7830,-850]],40,'#7f9be0','#111c56','#fff');
way([[8620,-1400],[8800,-1440],[8980,-1400],[9130,-1190]],40,'#e8f7ff','#8fc8ee','#ffd66b');
way([[8980,-1400],[8960,-1100],[8900,-920],[8950,-760]],40,'#d5d0ee','#6b5a9a');
way([[8500,-40],[8640,-120],[8780,-250],[8960,-340],[9020,-480],[8960,-650],[8950,-760]],42,'#e2c08a','#5a4632','#ff8fd0');
way([[9010,-420],[9200,-400],[9300,-380]],34,'#e2c08a','#5a4632','#ff8fd0');
way([[8500,150],[8700,170],[8900,200],[9040,230]],38);
way([[8502,890],[8660,880],[8860,860],[8860,815]],50,'#f2d3a0','#8a4a3a');
way([[8860,870],[8960,980],[9010,1060]],38,'#d8c0c0','#6b4a6a');
way([[9040,1450],[8960,1560],[8830,1660],[8760,1760]],38,'#e8dc9a','#4a7a4a');
way([[8502,2010],[8640,1960],[8730,1880]],42,'#e8dc9a','#4a7a4a');
way([[8278,900],[8080,905],[7740,910],[7480,905],[7230,890]],62,'#d9a06a','#6b3530','#ffcf3b');
way([[7700,60],[7690,240],[7735,420],[7735,900],[7740,1180],[7735,1420],[7735,1640]],54,'#d9a06a','#6b3530','#ffcf3b');
way([[7735,1640],[7600,1740],[7480,1900],[7560,2110],[7735,2150],[7920,2100],[8080,2010],[8278,2010]],46,'#f2dfe8','#a87a98','#ff6b9a');
way([[7735,1640],[7880,1740],[8000,1880],[8080,2010]],40,'#f2dfe8','#a87a98','#ff6b9a');
openEnd(4800,-1130);openEnd(6095,-1080);
layPaths();

// pieces of the town that went up and never came down. All of them circle the tear
const FLOAT=[
 {key:'halfhouse',w:200,h:190,a:0,d(g){
  poly(g,[[-80,40],[-60,66],[-30,58],[0,86],[30,60],[64,70],[80,40]]);gInk(g,'#7a5340',3);poly(g,[[-80,40],[80,40],[74,50],[-76,50]]);g.fillStyle='#5fa34a';g.fill();
  rr(g,-66,-30,132,72,2);gInk(g,'#f3e6c8',3);
  // the open side: you can see right into the rooms
  poly(g,[[4,-30],[66,-30],[66,42],[8,42],[16,24],[2,10],[14,-8]]);gInk(g,'#7fb6c9',2.4);g.fillStyle='#d9835f';g.fillRect(18,8,46,33);g.fillStyle=OUT;g.fillRect(12,5,54,4);
  rr(g,30,-20,28,14,3);gInk(g,'#fff',1.8);g.fillStyle='#6fa8ff';g.fillRect(38,-14,20,8);rr(g,28,20,26,15,3);gInk(g,'#ffcf3b',1.8);
  rr(g,-54,-18,20,20,2);gInk(g,'#ffd66b',2.4);rr(g,-22,2,20,38,2);gInk(g,'#c0504d',2.4);
  poly(g,[[-80,-28],[-10,-82],[30,-54],[18,-46],[34,-36],[24,-28]]);gInk(g,'#4f81bd',3);g.strokeStyle='rgba(20,5,40,.25)';g.lineWidth=2;for(let i=1;i<4;i++){g.beginPath();g.moveTo(-80+i*18,-28-i*13);g.lineTo(26,-28-i*10);g.stroke();}
  rr(g,-52,-80,16,28,1);gInk(g,'#8f5d48',2.4);}},
 {key:'flcar',w:110,h:80,a:1.05,d(g){g.rotate(-.35);rr(g,-44,-10,88,24,9);gInk(g,'#ff6b4a',3);poly(g,[[-26,-10],[-16,-28],[16,-28],[28,-10]]);gInk(g,'#bfe8ff',2.6);g.fillStyle='#ff6b4a';g.fillRect(-2,-28,5,18);for(const x of[-25,25]){g.beginPath();g.arc(x,14,10,0,TAU);gInk(g,'#2a2440',2.4);gOval(g,x,14,4,4,'#c9cdd6');}gOval(g,42,-2,4,4,'#fff6b0');}},
 {key:'cow',w:110,h:100,a:2.1,cow:true,d(g){
  g.lineCap='round';for(const x of[-24,-14,12,22]){rr(g,x-4,8,8,24,3);gInk(g,'#fff',2.2);g.fillStyle='#5a4a50';g.fillRect(x-3,27,6,4);}
  g.beginPath();g.ellipse(0,0,36,20,0,0,TAU);gInk(g,'#fff',2.8);g.save();g.clip();gOval(g,-18,-8,13,10,'#4a3a48');gOval(g,12,6,12,9,'#4a3a48');gOval(g,2,-18,8,7,'#4a3a48');g.restore();
  gOval(g,-6,20,9,6,'#ffb0c8');g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.moveTo(-35,-6);g.quadraticCurveTo(-48,-2,-44,12);g.stroke();
  for(const s of[-1,1]){g.beginPath();g.ellipse(40+s*15,-22,8,4.5,s*.4,0,TAU);gInk(g,'#ffd9e4',2);}rr(g,28,-32,24,28,10);gInk(g,'#fff',2.6);rr(g,26,-14,28,14,7);gInk(g,'#ffb0c8',2.2);for(const s of[-5,5]){gOval(g,40+s,-22,2.6,3.4,OUT);gOval(g,40+s,-7,1.8,2.4,'#a8506a');}
  g.strokeStyle='#5fa34a';g.lineWidth=2.5;g.beginPath();g.moveTo(47,-1);g.quadraticCurveTo(54,-2,58,3);g.stroke();}},
 {key:'fltub',w:90,h:70,a:3.1,d(g){g.rotate(.18);rr(g,-34,-8,68,28,12);gInk(g,'#fff',2.8);gOval(g,0,-7,30,7,'#8fdcf5');for(const[x,y]of[[-16,-12],[-4,-15],[12,-11]])gOval(g,x,y,8,7,'rgba(255,255,255,.95)');g.beginPath();g.arc(20,-16,6,0,TAU);gInk(g,'#ffd94a',1.8);gOval(g,27,-15,4,2,'#ff8a3d');}},
 {key:'flpicnic',w:100,h:70,a:4.1,d(g){g.rotate(-.12);for(const x of[-24,24]){g.strokeStyle=OUT;g.lineWidth=8;g.beginPath();g.moveTo(x,-4);g.lineTo(x*1.4,24);g.stroke();g.strokeStyle='#a8743f';g.lineWidth=4;g.stroke();}rr(g,-40,-12,80,12,2);gInk(g,'#c98f4e',2.6);poly(g,[[-26,-13],[28,-13],[36,4],[-34,4]]);gInk(g,'#ff6b6b',2);for(let i=0;i<4;i++){g.fillStyle='#fff';g.fillRect(-26+i*15,-11,7,13);}gOval(g,-10,-15,10,5,'#ffd66b');gOval(g,14,-17,7,7,'#5ccf6a');}},
 {key:'flbus',w:76,h:130,a:5.2,d(g){g.rotate(.2);rr(g,-3,-12,6,66,2);gInk(g,'#8790a6',2.4);rr(g,-17,-56,34,62,6);gInk(g,'#ffcf3b',2.8);['#e84a4a','#ffb13b','#4fd06a'].forEach((c,i)=>{g.beginPath();g.arc(0,-43+i*18,7,0,TAU);gInk(g,c,1.8);});}},
];
const RIFTS={wave:0,moo:0};
live({x:C.x,y:C.y-60,w:1300,h:1000,z:'glow',update(dt){RIFTS.wave=max(0,RIFTS.wave-dt);RIFTS.moo=max(0,RIFTS.moo-dt);},draw(g){
 const tx=C.x,ty=C.y-65,put=(o,back)=>{const a=o.a+T*.045,sn=sin(a);if((sn<0)!==back)return;const x=tx+cos(a)*400,y=C.y-60+sn*215,k=.82+sn*.2,lift=Math.sin(T*.9+o.a*3)*9;
  oval(x,y+118,o.w*.3*k,10*k,'rgba(5,0,20,.35)');const s=sprite('gloom '+o.key,o.w,o.h,q=>{q.translate(o.w/2,o.h/2);o.d(q);});g.save();g.translate(x,y+lift);g.rotate(sin(T*.4+o.a)*.12);g.scale(k,k);g.drawImage(s.c,-o.w/2,-o.h/2,o.w,o.h);g.restore();if(o.cow){o.x=x;o.y=y+lift;if(RIFTS.moo>0)label(RIFTS.moo>1.4?'moo.':'(it is fine)',x,y-46,'#fff',17);}};
 for(const o of FLOAT)put(o,true);
 // the halo and the ribbons of light around the tear (the soft part is one saved picture)
 const h=sprite('gloom rifthalo',620,520,q=>{q.translate(310,260);q.scale(1,.84);glow(q,0,0,305,'#5a6bff',.55);glow(q,0,0,230,'#ff5fc0',.6);glow(q,0,0,150,'#d8fff8',.8);});const pu=1+sin(T*1.3)*.03;g.save();g.translate(tx,ty);g.save();g.scale(pu,pu);g.drawImage(h.c,-310,-260,620,520);g.restore();
 g.lineCap='round';['#3df5c8','#ff5fa8','#ffcf3b','#7fa8ff','#ff9a5a','#c9fff2'].forEach((c,i)=>{const s=i%2?1:-1,a=T*s*(.55-i*.05)+i*1.1;g.strokeStyle=c;g.globalAlpha=.75-i*.07;g.lineWidth=9-i;g.beginPath();g.ellipse(0,0,150+i*24,112+i*17,-.2,a,a+1.7);g.stroke();g.beginPath();g.ellipse(0,0,150+i*24,112+i*17,-.2,a+3.1,a+4);g.stroke();});g.globalAlpha=1;
 // the tear itself: a ragged window into the monster world
 const edge=(k)=>{g.beginPath();for(let i=0;i<=36;i++){const a=i/36*TAU,r=1+.09*sin(a*7+T*1.6)+.06*sin(a*13-T*2.3);const px=cos(a),py=sin(a);g.lineTo(px*78*k*r*(1-.35*abs(py)),py*142*k*r);}g.closePath();};
 g.rotate(.28+sin(T*.5)*.03);edge(1.16);g.fillStyle='rgba(255,95,192,.7)';g.fill();edge(1.07);g.fillStyle='#fff';g.fill();edge(1);g.save();g.clip();
 const s=sprite('gloom riftview',220,330,q=>{const v=q.createLinearGradient(0,0,0,330);v.addColorStop(0,'#0d2a5c');v.addColorStop(.45,'#157a8c');v.addColorStop(.75,'#ff8a5a');v.addColorStop(1,'#ffd66b');q.fillStyle=v;q.fillRect(0,0,220,330);const R=seeded(5);for(let i=0;i<40;i++)gOval(q,R()*220,R()*170,1.4,1.4,'#fff');
  gOval(q,140,90,30,30,'#ff8fc8');gOval(q,132,82,20,18,'#ffc0e0');q.strokeStyle='#ffe9b0';q.lineWidth=4;q.beginPath();q.ellipse(140,90,46,10,-.3,0,TAU);q.stroke();gOval(q,72,135,13,13,'#b6ff3b');
  q.fillStyle='#3a1a5c';q.beginPath();q.moveTo(0,250);q.lineTo(40,215);q.lineTo(70,245);q.lineTo(105,190);q.lineTo(140,240);q.lineTo(180,205);q.lineTo(220,250);q.lineTo(220,330);q.lineTo(0,330);q.fill();
  for(const[x,y,w,h]of[[78,232,22,50],[106,212,18,70],[128,240,26,42]]){rr(q,x,y,w,h,8);q.fillStyle='#22103c';q.fill();q.fillStyle='#ffe45a';q.fillRect(x+5,y+12,5,7);q.fillRect(x+w-10,y+24,5,7);}});
 g.rotate(-.28);g.drawImage(s.c,-110,-165+sin(T*.7)*5,220,330);
 g.restore();
 // someone on the other side waves back
 if(RIFTS.wave>0){const t=min(1,RIFTS.wave,(4-RIFTS.wave)*2),wv=sin(T*7)*.3;g.save();g.rotate(-.28);g.translate(10,130-t*70);g.rotate(wv);g.lineCap='round';g.strokeStyle=OUT;g.lineWidth=42;g.beginPath();g.moveTo(0,70);g.lineTo(0,0);g.stroke();g.strokeStyle='#ff9a3d';g.lineWidth=34;g.stroke();for(let i=0;i<4;i++){const a=-2.3+i*.5;g.strokeStyle=OUT;g.lineWidth=20;g.beginPath();g.moveTo(cos(a)*16,sin(a)*16);g.lineTo(cos(a)*52,sin(a)*52);g.stroke();g.strokeStyle='#ff9a3d';g.lineWidth=13;g.stroke();circle(cos(a)*52,sin(a)*52,5,'#fff2d0');}g.beginPath();g.arc(0,0,28,0,TAU);g.fillStyle='#ff9a3d';g.fill();circle(0,2,12,'#ffc98a');g.restore();}
 g.restore();
 // sparks being pulled in
 for(let i=0;i<14;i++){const q=(T*.22+i/14)%1,a=i*2.4+q*2.5,r=(1-q)*330+30;g.globalAlpha=min(1,q*3);circle(tx+cos(a)*r,ty+20+sin(a)*r*.7,3.4-q*2,['#fff','#ffd66b','#8ffff0'][i%3]);}g.globalAlpha=1;
 for(const o of FLOAT)put(o,false);
}});
sight(7700,-90,190,'The Rift','The sky is torn open. Somebody lost a cow.');
think(7700,60,170,'Whoa. That is... the sky. Broken.');
thing({x:7560,y:-130,r:90,verb:'Wave',title:'You wave at the hole in the sky',text:['Something waves back. It has good manners.','It waves again. It has been waiting all day for this.'],act(){RIFTS.wave=4;}});
thing({x:7850,y:75,r:75,verb:'Moo',title:'COW VIEWING AREA',text:['You moo at the cow. The cow moos back. The cow is fine.','The cow has seen both worlds. The cow prefers grass.'],act(){RIFTS.moo=2.6;}});
sign(7850,80,'COW VIEWING|AREA',118,'#bff0ff');
// a bench for looking at the end of the world
stand({x:7930,y:110,w:110,h:50,box:[-42,-14,84,16],key:'gbench',paint:g=>{gShadow(g,4,2,46,7);for(const x of[-36,36]){rr(g,x-3,-16,6,18,1);gInk(g,'#5c6370');}rr(g,-46,-38,92,12,3);gInk(g,'#c98f4e');rr(g,-46,-22,92,10,3);gInk(g,'#e0ab66');}});
monster({x:7480,y:95,shape:'wide',col:'#ff9a5a',eyes:3,hat:'cap',name:'Tourist',lines:['We drove nine hours to see this hole. Worth it.','Would you take our picture? You have the good kind of thumbs.','The gift shop is just a sock. I bought the sock.'],item(g,w,h){g.beginPath();g.roundRect(-9,-14,18,12,2);inked('#3a3550',2);circle(0,-8,4,'#9fe8ff');}});
monster({x:7415,y:105,shape:'tiny',col:'#ffd35a',eyes:1,name:'Tiny tourist',lines:['Are we home yet?','I dropped my ice cream in the hole. It fell UP.']});
// a telescope on the north lip
stand({x:8210,y:-862,w:80,h:84,r:12,key:'gscope',paint(g){gShadow(g,3,2,20,6);for(const x of[-14,0,14]){g.strokeStyle=OUT;g.lineWidth=6;g.beginPath();g.moveTo(0,-36);g.lineTo(x,0);g.stroke();g.strokeStyle='#c9cdd6';g.lineWidth=3;g.stroke();}g.save();g.translate(0,-44);g.rotate(.5);rr(g,-30,-9,56,18,5);gInk(g,'#ffcf3b',2.6);rr(g,-40,-12,14,24,3);gInk(g,'#e0852f',2.4);g.restore();}});
thing({x:8210,y:-850,up:92,title:'Telescope',text:['You can see Maple Street. The sprinkler is STILL running.','You can see Glord snoring through the gym roof. He sleeps with a teddy.','You can see your own treehouse. It looks very small and very far.','Someone drew a smiley face on the lens.']});
// the end of Route 9: the road just goes up
for(let i=0;i<5;i++){const q=i;live({x:8330-i*62,y:-150-i*58,w:150,h:110,z:'glow',draw(g){const y=this.y+sin(T*1.1+q)*6,k=1-q*.12;oval(this.x,y+60-q*4,46*k,9*k,'rgba(5,0,20,.3)');g.translate(this.x,y);g.rotate(-.2+sin(T*.7+q)*.06);g.scale(k,k);poly(g,[[-58,-18],[-20,-30],[44,-24],[60,6],[22,26],[-46,20]]);inked('#565069',3);poly(g,[[-58,-18],[-46,20],[22,26],[60,6],[60,18],[22,40],[-46,34],[-58,-4]]);inked('#4a2f45',2.6);g.fillStyle='#ffcf3b';g.fillRect(-30,-4,24,5);g.fillRect(12,-4,24,5);}});}
paint('object',8250,-140,280,260,g=>{const R=seeded(4);for(let i=0;i<9;i++){const x=8290+R()*190,y=-105+R()*60,s=10+R()*16;poly(g,[[x-s,y],[x-s*.3,y-s*.7],[x+s,y-s*.2],[x+s*.5,y+s*.6]]);gInk(g,['#565069','#6d6878'][i%2],2.2);}zig(g,8340,-60,R,'#ff9a3d',7,24);zig(g,8440,-50,R,'#ff5fa8',7,24);paintBarricade(g,8330,30,'THE END');paintBarricade(g,8450,30,'SORRY');});
wall(8302,16,56,30,'rail');wall(8422,16,56,30,'rail');
CARS.push([8306,110,36,74,'#5ab0c9']);
thing({x:8324,y:147,r:75,verb:'Read',title:'Parking ticket on a minivan',text:'VIOLATION: Parked next to a hole. FINE: 11 goo. The driver also left the radio on. It is playing a banjo.'});

/* ================================================================
   THE WEST: Mushroom Woods
   ================================================================ */
treeKind('gcap',84,104,(g,i)=>{gShadow(g,5,3,26,8);mushroom(g,80,100,['#ff8a3d','#ff5fa8','#25c2b0'][i],['#ffe9a8','#ffe0f0','#c9fff2'][i]);},.35);
treeKind('gcapbig',150,190,(g,i)=>{gShadow(g,8,4,44,12);mushroom(g,146,184,['#2fb8c9','#f2703a','#8fcf3a'][i],['#d8fbff','#ffe49a','#f4ffc0'][i]);g.strokeStyle='#eadfd2';mushroom(g,40,46,'#ff9ad1','#fff');},.45);
treeKind('gcoral',86,110,(g,i)=>{gShadow(g,5,3,24,7);const c=['#ff5f8f','#ff9a4a','#36c9b4'][i],br=(x,y,a,l,w)=>{const u=x+cos(a)*l,v=y+sin(a)*l;for(const[k,q]of[[OUT,w+4],[c,w]]){g.strokeStyle=k;g.lineWidth=q;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();}if(w>4)for(const s of[-.55,.5])br(u,v,a+s,l*.72,w*.68);else gOval(g,u,v,4,4,lighter(c,.6));};br(0,2,-1.57,32,12);},.3);
treeKind('gcurl',70,120,(g,i)=>{gShadow(g,4,3,18,6);const c=['#5b4fc4','#2f7fa8','#7a3f9a'][i],d=['#ffcf3b','#ff8fd0','#b6ff3b'][i],path=()=>{g.beginPath();g.moveTo(0,2);g.bezierCurveTo(-18,-40,16,-60,4,-92);g.bezierCurveTo(-4,-112,-28,-104,-22,-88);g.bezierCurveTo(-18,-78,-6,-82,-9,-90);};g.lineCap='round';path();g.strokeStyle=OUT;g.lineWidth=13;g.stroke();path();g.strokeStyle=c;g.lineWidth=8;g.stroke();for(const[x,y]of[[-14,-34],[16,-54],[22,-88]]){g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.moveTo(x*.3,y-6);g.lineTo(x,y);g.stroke();g.beginPath();g.arc(x,y+5,8,0,TAU);gInk(g,d,2);gOval(g,x-2,y+2,2.6,2.6,'#fff');}},.3);
const onLand=(x,y)=>LANDS.some(l=>l.in(x,y,1.04)),inMush=(x,y)=>LANDS[0].in(x,y,.97);
keepClear(5180,-1480,360,150);keepClear(5230,-1290,330,190);keepClear(5560,-1330,280,230);
grove({x:4880,y:-1900,w:1040,h:1060,n:34,kinds:['gcapbig'],size:[27,36],gap:44,inside:inMush,seed:3});
grove({x:4880,y:-1900,w:1040,h:1060,n:62,kinds:['gcap'],size:[20,34],gap:20,inside:inMush,seed:4});
grove({x:4830,y:-1950,w:4700,h:1930,n:120,kinds:['gcoral','gcurl','gcap'],size:[22,34],gap:46,inside:(x,y)=>!onLand(x,y),seed:5});
grove({x:7230,y:20,w:2300,h:2340,n:85,kinds:['gcoral','gcurl','gcap'],size:[22,34],gap:46,inside:(x,y)=>!onLand(x,y),seed:6});
area('Mushroom Woods',4900,-1900,1020,1050);
dust(5400,-1370,1000,1000,70,['#7dffe0','#ffd66b','#ff9ad1'],14);
for(const[x,y,c]of[[5080,-1200,'#ff9a3d'],[5250,-1640,'#3df5c8'],[5620,-1640,'#ff5fa8'],[5700,-1080,'#ff9a3d'],[5160,-960,'#3df5c8'],[5780,-1430,'#3df5c8']])light(x,y,190,.55,c);
// the King Cap: a mushroom so big that somebody runs a hotel in it
stand({x:5360,y:-1400,w:470,h:470,box:[-74,-46,148,50],key:'kingcap',paint(g){
 gShadow(g,14,4,130,24);
 g.beginPath();g.moveTo(-88,4);g.quadraticCurveTo(-58,-90,-66,-240);g.lineTo(66,-240);g.quadraticCurveTo(58,-90,90,4);g.quadraticCurveTo(0,20,-88,4);gInk(g,'#f0e2cf',4);g.strokeStyle='rgba(120,80,110,.25)';g.lineWidth=4;for(const x of[-44,-20,24,46]){g.beginPath();g.moveTo(x*1.2,-4);g.quadraticCurveTo(x*.8,-100,x,-220);g.stroke();}
 g.beginPath();g.moveTo(-226,-226);g.bezierCurveTo(-240,-500,240,-500,226,-226);g.quadraticCurveTo(0,-150,-226,-226);gInk(g,'#ff7043',4.5);g.save();g.clip();
 g.beginPath();g.ellipse(0,-206,232,46,0,0,TAU);g.fillStyle='#a83a4a';g.fill();g.strokeStyle='rgba(255,200,170,.45)';g.lineWidth=2.5;for(let i=-12;i<13;i++){g.beginPath();g.moveTo(i*8,-222);g.lineTo(i*18,-168);g.stroke();}
 gOval(g,-90,-372,90,40,'rgba(255,255,255,.22)');for(const[x,y,r]of[[-150,-300,26],[-50,-350,38],[70,-320,30],[160,-290,24],[20,-410,22],[-110,-400,16],[120,-380,17]]){gOval(g,x+3,y+4,r,r*.75,'rgba(120,20,40,.35)');gOval(g,x,y,r,r*.75,'#ffeec4');}g.restore();
 // round windows, door, balcony and sign
 for(const[x,y]of[[-30,-190],[30,-190],[34,-112]]){g.beginPath();g.arc(x,y,15,0,TAU);gInk(g,'#ffe27a',3.4);g.strokeStyle=OUT;g.lineWidth=2;g.beginPath();g.moveTo(x-15,y);g.lineTo(x+15,y);g.moveTo(x,y-15);g.lineTo(x,y+15);g.stroke();}
 g.beginPath();g.moveTo(-40,3);g.lineTo(-40,-50);g.arc(-16,-50,24,PI,0);g.lineTo(8,3);g.closePath();gInk(g,'#2f8f9a',3.4);gOval(g,1,-28,3.4,3.4,'#ffcf3b');gOval(g,-16,-54,9,9,'#bff6ff');
 rr(g,-68,-106,94,24,4);gInk(g,'#fff6dc',2.8);gText(g,'SHROOM HOTEL',-21,-90,10.5,'#5a1f3a','900 ');}});
light(5350,-1440,260,.8,'#ffcf7a');
monster({x:5420,y:-1330,shape:'cone',col:'#58c9b0',eyes:2,hat:'cap',name:'Hotel keeper',lines:['Welcome! Rooms cost one shoe a night. Left shoes only.','Every room is damp. That is the BEST part.','Three kids stayed here. They made the beds. Very strange kids.']});
sight(5360,-1300,150,'The Shroom Hotel','Five stars. All of the stars are mold.');
// bouncy caps: step on one and fly
const PADS=[[5620,-1290],[5700,-1230],[5780,-1290],[5730,-1160],[5630,-1190],[5040,-1330],[5120,-1390],[5240,-1000]].map(([x,y],i)=>({x,y,t:0,c:['#ff5fa8','#ffcf3b','#3df5c8'][i%3]}));
for(const p of PADS)live({x:p.x,y:p.y,w:90,h:70,z:'under',draw(g){const q=p.t>0?1-sin(p.t*14)*p.t*.7:1;oval(p.x+3,p.y+12,36,14,'rgba(5,10,30,.35)');g.translate(p.x,p.y+10);g.scale(2-q,q);g.beginPath();g.moveTo(-34,0);g.bezierCurveTo(-34,-34,34,-34,34,0);g.quadraticCurveTo(0,14,-34,0);inked(p.c,3);oval(-10,-17,10,4,'rgba(255,255,255,.5)');circle(12,-12,5,'#fff');circle(-20,-5,4,'#fff');circle(2,-4,3.4,'#fff');}});
let boingN=0;
// this one runs everywhere: it finishes Eli's bounces, and makes glowing things shine after dark
const SHINY=[];
live({get x(){return P.x},get y(){return P.y},w:9000,h:9000,z:'glow',
 update(dt){
  if(P.air>0){P.air-=dt;P.x+=P.face.x*150*dt;P.y+=P.face.y*150*dt;collide(P);if(P.air<=0){P.air=0;P.iT=max(P.iT,.05);}}
  for(const p of PADS){p.t=max(0,p.t-dt);if(!(P.air>0)&&P.rollT<=0&&hypot(P.x-p.x,(P.y-p.y)*1.5)<32){P.air=P.airT=.75;p.t=.6;float(p.x,p.y-26,['boing!','BOING!','sproing!','ba-doing!'][boingN++%4],p.c,1);if(boingN===5)say('Boing champion!','Five bounces. Your stomach files a complaint.');}}
 },
 draw(g){
  const d=darkness();if(d<.1||(P.x<4000||P.y>2500))return;const L=camX-160,R=camX+W/zoom+160,U=camY-20,D=camY+H/zoom+200;
  const dim=(x,y,w,h)=>P.y>y-6&&P.y<y+44&&abs(P.x-x)<w/2+14||P.y<y&&P.y>y-h&&abs(P.x-x)<w/2?.12:1;   // never cover Eli
  for(const t of trees){if(!t.sprite||t.x<L||t.x>R||t.y<U||t.y>D||!(t.sprite==='gcap'||t.sprite==='gcapbig'||t.sprite==='gcoral'||t.sprite==='gcurl'))continue;const k=KIT.treeKinds[t.sprite],s=sprites.get('tree '+t.sprite+floor(abs(t.x))%3),z=t.r/30;if(!s)continue;g.globalAlpha=d*.62*dim(t.x,t.y,k.w*z,k.h*z);g.drawImage(s.c,t.x-k.w*z/2+sin(T*1.2+t.x*.013)*1.3,t.y-k.h*z+t.r*.4,k.w*z,(k.h+14)*z);}
  for(const o of SHINY){if(o.x<L-100||o.x>R+100||o.y<U||o.y-o.h>D)continue;const s=sprites.get(o.key);if(!s)continue;g.globalAlpha=d*.7*dim(o.x,o.y,o.w,o.h);g.drawImage(s.c,o.x-o.w/2,o.y-o.h,o.w,o.h+o.down);}
  g.globalAlpha=1;
 }});
const shine=o=>{SHINY.push(stand(o));return o;};
think(4960,-1130,130,'These mushrooms are bigger than my house.');
monster({x:5130,y:-1250,shape:'tiny',col:'#ff9ad1',hat:'leaf',name:'Mushroom picker',lines:['I pick the small ones. The big ones pick YOU.','If a cap is wide and shiny, jump on it. That is science.']});
sign(4900,-1190,'YOU ARE LEAVING|NORMAL',134,'#bfe8c4');


/* ---------- the Flamingo Army ---------- */
// They only creep closer when Eli isn't looking.

const FLAMS=[];
for(let r=0;r<5;r++)for(let c=0;c<8;c++){if((r*8+c)%13===5)continue;FLAMS.push({hx:4990+c*78+(r%2)*34,hy:-610+r*76,x:0,y:0,h:r*c%3});}
for(const f of FLAMS){f.x=f.hx;f.y=f.hy;live({get x(){return f.x},get y(){return f.y},w:60,h:90,update(dt){
  const dx=P.x-f.x,dy=P.y-f.y,d=hypot(dx,dy)||1,watch=(P.face.x*-dx+P.face.y*-dy)/d>.25;f.go=d<420&&d>90&&!watch;
  if(f.go&&hypot(f.x+dx/d*3-f.hx,f.y+dy/d*3-f.hy)<130){f.x+=dx/d*26*dt;f.y+=dy/d*26*dt;}},
 draw(g){const s=sprite('gloom flam'+f.h,52,78,q=>{q.translate(22,70);gShadow(q,4,2,13,4);q.strokeStyle='#4a3a55';q.lineWidth=2.6;for(const x of[-3,4]){q.beginPath();q.moveTo(x,1);q.lineTo(x,-28);q.stroke();}
   q.beginPath();q.moveTo(-19,-36);q.quadraticCurveTo(-6,-50,9,-40);q.quadraticCurveTo(13,-26,-2,-25);q.quadraticCurveTo(-13,-25,-19,-36);gInk(q,'#ff7ab8',2.4);q.beginPath();q.moveTo(-15,-36);q.quadraticCurveTo(-4,-42,3,-34);q.quadraticCurveTo(-5,-28,-15,-36);q.fillStyle='#ffb0d6';q.fill();
   for(const[c,w]of[[OUT,9.5],['#ff7ab8',5.5]]){q.strokeStyle=c;q.lineWidth=w;q.lineCap='round';q.beginPath();q.moveTo(7,-38);q.bezierCurveTo(22,-44,2,-56,12,-62);q.stroke();}q.beginPath();q.arc(13,-62,6,0,TAU);gInk(q,'#ff7ab8',2.2);poly(q,[[18,-65],[27,-58],[20,-56]]);gInk(q,'#ffe27a',1.6);gOval(q,14,-63,1.8,1.8,'#111');q.fillStyle='#ff7ab8';q.fillRect(7,-60,6,5);
   if(f.h===1){q.beginPath();q.arc(12,-65,8,PI,0);q.closePath();gInk(q,'#6d8a4a',2);}});
  const L=P.x<f.x?-1:1,w=f.go?sin(T*22+f.hx)*.09:0;g.translate(f.x,f.y);g.rotate(w);g.scale(L,1);g.drawImage(s.c,-22,-70,52,78);}});}
// their general rides a golf cart
stand({x:5710,y:-500,w:140,h:130,box:[-48,-22,96,26],key:'golfcart',paint(g){gShadow(g,6,3,56,10);for(const x of[-32,32]){g.beginPath();g.arc(x,-7,12,0,TAU);gInk(g,'#2a2440',2.6);gOval(g,x,-7,5,5,'#d8dce6');}rr(g,-52,-38,104,26,7);gInk(g,'#fff6e8',3);g.fillStyle='#3aa06a';g.fillRect(-49,-22,98,6);rr(g,-26,-56,34,20,4);gInk(g,'#d9534f',2.4);for(const x of[-42,38]){g.strokeStyle=OUT;g.lineWidth=6;g.beginPath();g.moveTo(x,-38);g.lineTo(x,-88);g.stroke();g.strokeStyle='#c9cdd6';g.lineWidth=3;g.stroke();}rr(g,-54,-100,108,14,6);gInk(g,'#3aa06a',3);
 g.strokeStyle=OUT;g.lineWidth=9;g.beginPath();g.moveTo(-6,-50);g.quadraticCurveTo(10,-62,-4,-74);g.stroke();g.strokeStyle='#ff7ab8';g.lineWidth=5;g.stroke();g.beginPath();g.ellipse(-10,-50,14,9,0,0,TAU);gInk(g,'#ff7ab8',2.4);g.beginPath();g.arc(-3,-75,6,0,TAU);gInk(g,'#ff7ab8',2);poly(g,[[2,-78],[12,-72],[4,-70]]);gInk(g,'#ffe27a',1.6);gOval(g,-2,-76,1.7,1.7,'#111');rr(g,-12,-88,18,7,2);gInk(g,'#2e4a8a',2);gOval(g,-3,-85,2,2,'#ffcf3b');}});
thing({x:5710,y:-490,r:80,up:110,verb:'Salute',title:'The Flamingo General',text:['It says nothing. It is plastic. But it nods. You are SURE it nodded.','You salute. Forty plastic heads turn. Nobody breathes.','A tiny map on the dashboard says TODAY: LAWNS. TOMORROW: PONDS.'],act(){for(const f of FLAMS)float(f.x,f.y-72,'!','#fff',.9);}});
sight(5330,-420,200,'The Flamingo Army','They stood on lawns once. Do not turn around.');
think(5600,-330,110,"I'm not turning my back on those.");
sign(5880,-330,'KEEP OFF|THE GRASS',100,'#ffd0dc');
light(5710,-520,160,.6,'#ffd66b');light(5250,-430,260,.45,'#ff8fb8');

/* ---------- the end of Station Road ---------- */
CAMPS.push({x:5870,y:-850,name:'Last Stop Camp'});

// the bus stop. Somebody is still waiting
stand({x:6230,y:-560,w:130,h:104,box:[[-54,-34,108,12],[-54,-34,8,34],[46,-34,8,34]],key:'gbusstop',paint(g){gShadow(g,6,2,58,8);rr(g,-54,-78,108,54,3);g.fillStyle='rgba(160,225,255,.45)';g.fill();g.lineWidth=2.6;g.strokeStyle=OUT;g.stroke();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=4;g.beginPath();g.moveTo(-40,-32);g.lineTo(-16,-70);g.stroke();for(const x of[-54,48]){rr(g,x,-84,7,86,2);gInk(g,'#5c6370',2.2);}rr(g,-62,-98,124,18,5);gInk(g,'#ff7a5a',3);gText(g,'BUS STOP',0,-85,12,'#fff','900 ');rr(g,-36,-22,72,9,2);gInk(g,'#c98f4e',2.2);}});
monster({x:6235,y:-548,shape:'box',col:'#7fa0ff',eyes:2,hat:'sock',name:'Someone waiting',lines:['The bus is three weeks late. I will give it five more minutes.','Is it Tuesday? I have a dentist thing on Tuesday. I have 90 teeth.','A yellow bus went by once. Everyone on it was screaming. Looked fun!']});
stand({x:6012,y:-470,w:40,h:52,r:8,key:'gmail',paint(g){gShadow(g,3,2,10,4);g.fillStyle='#8a5a32';g.fillRect(-3,-22,6,24);rr(g,-13,-42,26,20,8);gInk(g,'#4f81bd',2.6);g.fillStyle='#e84a4a';g.fillRect(12,-44,4,12);}});
thing({x:6012,y:-465,up:56,verb:'Open',title:'Mailbox',text:['A birthday card for someone named Gary. There are five goo coins drawn on it. Drawn.','A tongue. It licks an envelope and goes back in.','A coupon: ONE FREE HAIRCUT. It has teeth marks.']});
// Station: the hut where the kids stayed, and the tower
const HUT={x:5940,y:-1330},R5=k=>SAVE.flags[k];
let radioOn=false;

room({x:HUT.x,y:HUT.y,w:320,h:240,doors:[{side:'s',at:125,w:60}],sign:'RADIO 88.8 FM',roofCol:'#2f9a9a',wallCol:'#f2d5a8',floorCol:'#a5794c',floor(g){
 const{x,y}=HUT;gOval(g,x+158,y+168,78,42,'#7c3f8c');gOval(g,x+158,y+168,64,33,'#c96a9a');gOval(g,x+158,y+168,38,19,'#ffcf6b');
 // four beds. One has Eli's name on it
 [['MAYA','#ff8fb0'],['JUN','#7fc8ff'],['DEV','#ffc35a'],['ELI','#8fe07a']].forEach(([n,c],i)=>{const a=x+24+i*42;rr(g,a,y+50,36,62,5);gInk(g,'#8a5a32',2.2);rr(g,a+3,y+53,30,56,4);gInk(g,'#fff',1.4);rr(g,a+3,y+70,30,39,4);gInk(g,c,1.8);rr(g,a+7,y+55,22,12,4);gInk(g,'#f4f4fa',1.4);gText(g,n,a+18,y+93,9.5,'#2a1430','900 ');});
 // the radio desk
 rr(g,x+200,y+48,102,38,3);gInk(g,'#8a5a32',2.6);rr(g,x+208,y+34,60,38,4);gInk(g,'#3b4a6b',2.6);g.fillStyle='#b6ff3b';g.fillRect(x+214,y+40,30,13);for(let i=0;i<3;i++)gOval(g,x+219+i*11,y+62,3.4,3.4,['#ff6b6b','#ffcf3b','#7fd8ff'][i]);gOval(g,x+257,y+52,7,7,'#1c1830');g.strokeStyle='#c9cdd6';g.lineWidth=2;g.beginPath();g.moveTo(x+264,y+34);g.lineTo(x+280,y+20);g.stroke();
 rr(g,x+280,y+50,16,20,3);gInk(g,'#ff8a3d',2);gOval(g,x+288,y+56,4,3,'#ffe0b0');
 // Jun's bench of gadgets
 rr(g,x+258,y+118,42,84,3);gInk(g,'#6d6478',2.6);paintBike(g,x+278,y+136,'#ff5f7a',.2);gOval(g,x+270,y+160,8,8,'#ffcf3b');gOval(g,x+270,y+160,3,3,OUT);rr(g,x+280,y+154,13,16,2);gInk(g,'#7fd8ff',1.8);g.strokeStyle='#e84a4a';g.lineWidth=2.4;g.beginPath();g.moveTo(x+264,y+184);g.bezierCurveTo(x+276,y+170,x+280,y+198,x+294,y+182);g.stroke();
 // the map table
 rr(g,x+30,y+148,76,50,3);gInk(g,'#a8743f',2.6);rr(g,x+36,y+153,64,38,1);gInk(g,'#f6e7b8',1.8);g.strokeStyle='#e84a4a';g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();g.moveTo(x+42,y+180);g.lineTo(x+60,y+164);g.lineTo(x+76,y+182);g.lineTo(x+92,y+160);g.stroke();g.setLineDash([]);
 gText(g,'WE CAN DO THIS',x+68,y+35,11,'#7c3f5c','900 ');for(let i=0;i<5;i++)rr(g,x+126+i*9,y+202,7,10,2),gInk(g,['#ff8a3d','#7fd8ff','#ffcf3b'][i%3],1.2);}});
wall(5964,-1282,164,50,'room');wall(6140,-1290,102,46,'room');wall(6198,-1212,44,84,'room');wall(5970,-1182,76,46,'room');
light(6100,-1190,210,.9,'#ffcf7a');
live({x:6180,y:-1290,w:80,h:60,sortY:-1284,draw(g){if(!radioOn)return;g.fillStyle='#0f2a18';g.fillRect(6154,-1290,30,13);g.strokeStyle='#d8ff8a';g.lineWidth=1.8;g.beginPath();for(let i=0;i<8;i++)g.lineTo(6155+i*4,-1283.5+sin(T*13+i*1.7)*5);g.stroke();for(let i=0;i<3;i++){const q=(T*.6+i/3)%1;g.globalAlpha=1-q;label('♪',6200+i*9+sin(T*3+i)*4,-1300-q*28,'#ffcf3b',13);}g.globalAlpha=1;}});
thing({x:6190,y:-1236,r:60,up:62,verb:'Tune',title:'The radio',text:['"...kids of Maplewood, we are all safe at the lake. We saved you pancakes. Over."','"...this is Monster FM. Traffic: a cow. Weather: sideways. Now, nine hours of burping."','"...Eli? If you hear this: Mom says wear a jacket. We are coming back for you. Over."','"...send more socks. That is not code. We just really like socks. Over."','(Static. Then, very quietly, somebody practicing the kazoo.)'],act(){radioOn=true;poof(6172,-1290,'#ffcf3b',5);}});
thing({x:6042,y:-1155,r:62,up:46,verb:'Look',title:"Maya's map",text:"A red line runs from the woods to the farms, then downtown, then here. After here there's just a big question mark. And a smiley face."});
thing({x:6040,y:-1222,r:50,up:44,verb:'Read',title:'Note on the 4th bed',text:'Eli! Somebody ANSWERED us! We went to find a stronger battery. This bed is yours. Leave the light on, so we can find you. Maya, Jun and Dev',act(){SAVE.flags.gloomNote=1;}});
thing({x:6184,y:-1160,r:52,up:40,verb:'Flip',title:"Jun's big switch",text:['LABEL: "Tower lights. Do NOT flip. OK, flip it. It looks awesome. Jun"','The whole tower goes dark. Aw.'],act(o){SAVE.flags.towerLights=SAVE.flags.towerLights?0:1;o.n=SAVE.flags.towerLights?0:1;shake=4;float(6184,-1200,SAVE.flags.towerLights?'click! Look outside!':'click.','#ffcf3b',2);saveGame();}});
sight(6095,-1140,70,'The Radio Station','Somebody is still on the air.');
think(6095,-1010,60,'Four beds. They saved me a bed!');
// the tower. 800 units tall!
const TW={x:6400,y:-1060,h:800};
stand({x:TW.x,y:TW.y,w:230,h:TW.h+60,box:[[-92,-20,28,22],[64,-20,28,22]],key:'radiotower',fade:false,paint(g){
 gShadow(g,10,3,110,14);const h=TW.h,at=k=>78*(1-k)+9*k,bar=(a,b,c,d,w,col)=>{for(const[q,z]of[[OUT,w+4],[col,w]]){g.strokeStyle=q;g.lineWidth=z;g.lineCap='round';g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();}};
 const n=13;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,p=at(a),q=at(b),c=i%2?'#f4f0ea':'#e8503f',y=-a*h,z=-b*h;bar(-p,y,q,z,3,'#a5abc0');bar(p,y,-q,z,3,'#a5abc0');bar(-q,z,q,z,4,c);bar(-p,y,-q,z,7,c);bar(p,y,q,z,7,c);}
 bar(0,-h,0,-h-44,6,'#e8503f');for(const x of[-78,78]){rr(g,x-14,-8,28,14,3);gInk(g,'#8f899c',2.6);}
 // dishes, and a sign halfway up
 for(const[x,y,s]of[[-52,-330,1],[40,-520,-1]]){g.beginPath();g.ellipse(x,y,17,25,s*.35,0,TAU);gInk(g,'#fff',3);g.beginPath();g.ellipse(x-s*4,y,10,17,s*.35,0,TAU);g.fillStyle='#c9cde0';g.fill();g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x-s*17,y-4);g.stroke();gOval(g,x-s*18,y-4,4,4,'#ff6b6b');}
 rr(g,-46,-214,92,40,5);gInk(g,'#ffcf3b',3);gText(g,'88.8',0,-186,26,'#5a1430','900 ');}});
live({x:TW.x,y:TW.y-TW.h/2,w:260,h:TW.h+180,z:'glow',draw(g){
 const top=TW.y-TW.h-46,on=sin(T*2.6)>0;circle(TW.x,top,8,on?'#ff3b4a':'#7a1a2a');if(on){g.globalAlpha=.3;circle(TW.x,top,24,'#ff5a5a');g.globalAlpha=.14;circle(TW.x,top,46,'#ff5a5a');g.globalAlpha=1;}
 for(let i=0;i<3;i++){const q=(T*.5+i/3)%1;g.globalAlpha=(1-q)*.5;g.strokeStyle='#ffd0c0';g.lineWidth=3;for(const s of[0,PI]){g.beginPath();g.arc(TW.x,top,30+q*70,s-.5,s+.5);g.stroke();}}g.globalAlpha=1;
 if(R5('towerLights'))for(let i=0;i<26;i++){const k=i/26,w=70*(1-k)+9,x=TW.x+sin(k*26)*w,y=TW.y-20-k*(TW.h-30);g.globalAlpha=.3;circle(x,y,10,['#ff5fa8','#ffcf3b','#3df5c8','#7fa8ff'][i%4]);g.globalAlpha=.6+.4*sin(T*4+i);circle(x,y,4.6,['#ffb0d8','#fff0a0','#c0fff0','#cfe0ff'][i%4]);}g.globalAlpha=1;}});
light(TW.x,TW.y-TW.h-46,200,.7,'#ff5a5a');light(TW.x,TW.y-120,150,.5,'#ffcf7a');
note(6190,-160,'Dev','See the blinking red light way up north? Jun says a tower that tall MUST have a snack machine. I am in. DEV');
// a snack machine that hums all by itself (Dev was right)
stand({x:6520,y:-1420,w:80,h:112,box:[-28,-26,56,28],key:'gvend',paint(g){gShadow(g,6,2,34,8);rr(g,-30,-100,60,102,5);gInk(g,'#e8434f',3);rr(g,-24,-92,36,64,3);gInk(g,'#bff4ff',2.4);const c=['#ffcf3b','#b6ff3b','#ff8fd0','#7a5bff'];for(let i=0;i<12;i++){rr(g,-21+i%3*11,-89+floor(i/3)*15,8,11,2);gInk(g,c[(i*3)%4],1.2);}rr(g,16,-76,9,22,2);gInk(g,'#2a2440',1.6);rr(g,-22,-20,34,13,2);gInk(g,'#2a1430',2);gText(g,'SNAX',0,-103+17,0.1,'#fff');}});
light(6520,-1450,170,.85,'#bff4ff');
thing({x:6520,y:-1410,up:116,verb:'Press',title:'Vending machine',text:['You get: a can of fog. It is open. It is empty. It was never full.','You get: one warm potato chip. ONE.','You get: a smaller vending machine. It also hums.','You get: a note that says "nice try, Dev".'],act(){poof(6515,-1412,['#ffcf3b','#b6ff3b','#ff8fd0'][floor(T)%3],9);float(6520,-1530,'ka-CHUNK','#fff',1.1);}});


/* ================================================================
   THE MIDDLE: the goo lake and its bridge, the bones, the crystals
   ================================================================ */
const LK={x:6650,y:-470,rx:290,ry:205};
paint('object',LK.x-330,LK.y-250,660,500,g=>{const e=(k,dy,c)=>{g.beginPath();for(let i=0;i<=80;i++){const a=i/80*TAU,w=1+.025*sin(a*6)+.02*sin(a*11+1);g.lineTo(LK.x+cos(a)*(LK.rx+k)*w,LK.y+dy+sin(a)*(LK.ry+k)*w);}g.closePath();g.fillStyle=c;g.fill();};
 e(26,4,'#3a5a24');e(16,0,'#efff9a');e(6,3,'#4a2068');e(2,6,'#e0409a');g.save();g.clip();glow(g,LK.x-120,LK.y-60,190,'#ff9ad8',.8);glow(g,LK.x+150,LK.y+80,190,'#ffa04a',.6);const R=seeded(6);
 for(let i=0;i<46;i++){const x=LK.x+(R()-.5)*560,y=LK.y+(R()-.5)*390;g.strokeStyle=['rgba(255,220,240,.45)','rgba(120,10,90,.3)'][i%2];g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(x-20,y);g.bezierCurveTo(x-8,y-9,x+8,y+9,x+22,y);g.stroke();}g.restore();
 // the tongue: the only bridge in town that tastes you back
 const t=(k,c)=>{g.beginPath();g.moveTo(LK.x-46-k,LK.y-265);g.bezierCurveTo(LK.x-62-k,LK.y-100,LK.x-40-k,LK.y+80,LK.x-56-k,LK.y+200);g.bezierCurveTo(LK.x-50-k,LK.y+270+k,LK.x+50+k,LK.y+270+k,LK.x+56+k,LK.y+200);g.bezierCurveTo(LK.x+40+k,LK.y+80,LK.x+62+k,LK.y-100,LK.x+46+k,LK.y-265);g.closePath();g.fillStyle=c;g.fill();};
 g.save();g.translate(9,12);t(2,'rgba(60,0,60,.4)');g.restore();t(4,OUT);t(0,'#ff6f7f');t(-14,'#ff929a');g.strokeStyle='#c93f5c';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(LK.x,LK.y-250);g.bezierCurveTo(LK.x-14,LK.y-90,LK.x+12,LK.y+60,LK.x,LK.y+190);g.stroke();
 for(let i=0;i<60;i++){const y=LK.y-225+R()*440,s=R()<.5?-1:1;gOval(g,LK.x+s*(12+R()*24),y,3,2.2,'#ffc0c0');}});
blockOval(LK.x,LK.y,LK.rx,LK.ry,[LK.x-52,LK.x+52]);keepClear(LK.x-340,LK.y-330,680,620);
mapArt(g=>{gOval(g,LK.x,LK.y,LK.rx,LK.ry,'#e0409a');g.fillStyle='#ffb0b0';g.fillRect(LK.x-46,LK.y-260,92,500);});
let burp=0;
// the owner of the tongue
stand({x:LK.x,y:-715,w:330,h:210,down:20,box:[[-150,-44,300,40]],key:'tongueface',paint(g){
 gShadow(g,12,2,150,20);g.beginPath();g.moveTo(-150,4);g.bezierCurveTo(-178,-130,-110,-184,0,-186);g.bezierCurveTo(110,-184,178,-130,150,4);g.closePath();gInk(g,'#2f9fb0',4);g.save();g.clip();gOval(g,-60,-150,70,28,'rgba(255,255,255,.25)');for(const[x,y,r]of[[-120,-90,14],[124,-104,17],[100,-150,9],[-96,-140,10]])gOval(g,x,y,r,r*.8,'#1f7a8c');g.restore();
 g.beginPath();g.moveTo(-104,-52);g.quadraticCurveTo(0,-84,104,-52);g.quadraticCurveTo(112,8,70,16);g.lineTo(-70,16);g.quadraticCurveTo(-112,8,-104,-52);gInk(g,'#4a1036',3.6);g.beginPath();g.moveTo(-48,18);g.quadraticCurveTo(-50,-30,0,-32);g.quadraticCurveTo(50,-30,48,18);g.fillStyle='#ff6f7f';g.fill();g.beginPath();g.moveTo(-33,20);g.quadraticCurveTo(-34,-16,0,-18);g.quadraticCurveTo(34,-16,33,20);g.fillStyle='#ff929a';g.fill();g.strokeStyle='#c93f5c';g.lineWidth=5;g.beginPath();g.moveTo(0,-12);g.lineTo(-1,20);g.stroke();
 for(const x of[-78,-40,34,74]){poly(g,[[x-13,-62-(39-abs(x)/2)*.2],[x+13,-62-(39-abs(x)/2)*.2],[x+4,-38]]);gInk(g,'#fffbe8',2.4);}
 for(const s of[-1,1]){g.beginPath();g.moveTo(s*70-10,-170);g.quadraticCurveTo(s*90,-200,s*104,-208);g.quadraticCurveTo(s*108,-180,s*92,-160);g.closePath();gInk(g,'#ffe0a8',3);}}});
live({x:LK.x,y:-800,w:260,h:140,sortY:-714,update(dt){burp=max(0,burp-dt);},draw(g){for(const s of[-1,1]){const x=LK.x+s*52,y=-835,sh=burp>0||(T*.21)%1<.03;g.beginPath();g.arc(x,y,24,0,TAU);inked(sh?'#268294':'#fffbe8',3.4);if(sh){g.strokeStyle=OUT;g.lineWidth=3.4;g.beginPath();g.arc(x,y-4,15,.4,2.7);g.stroke();}else{const d=far(x,y)||1;circle(x+(P.x-x)/d*9,y+(P.y-y)/d*9,11,'#ff8a3d');circle(x+(P.x-x)/d*11,y+(P.y-y)/d*11,6,OUT);}}}});
thing({x:LK.x,y:-640,r:75,up:20,verb:'Tickle',title:'The Tongue Bridge',text:['HEE HEE HEE! Stop! There is a TOLL for tickling!','BUUURP. Excuse me. That was a canoe.','You taste like cheese crackers. That is a compliment.'],act(){burp=1.6;shake=9;float(LK.x,-880,['HEE HEE!','BUUURP','slurp'][this.n%3],'#fff',1.6);for(let i=0;i<4;i++)poof(LK.x-60+i*40,-690,'#ff9ad8',5);}});
sight(LK.x,-420,90,'The Tongue Bridge','It is a tongue. You are walking on it.');
think(LK.x,-225,80,'Squishy. Warm. Why is it WARM?');
note(6750,-165,'Dev','Best bridge ever. It licked my shoe and now my shoe is clean. ONE shoe. Head for the big bones next! DEV');
// bubbles in the goo
live({x:LK.x,y:LK.y,w:600,h:430,z:'under',draw(g){for(let i=0;i<11;i++){const q=(T*.3+i*.37)%1,s=i%2?1:-1,x=LK.x+s*(85+(i*53)%170),y=LK.y-110+(i*71)%225,r=(4+i%4*4)*q;if(q<.9){g.globalAlpha=.9;g.beginPath();g.arc(x,y-r*.5,r,0,TAU);g.fillStyle='#ffa6dc';g.fill();g.lineWidth=2;g.strokeStyle='#a01f70';g.stroke();circle(x-r*.35,y-r*.85,r*.25,'#fff');}else{g.globalAlpha=(1-q)*9;g.strokeStyle='#fff';g.lineWidth=2.4;g.beginPath();g.ellipse(x,y,r*1.6,r*.8,0,0,TAU);g.stroke();}g.globalAlpha=1;}}});
light(LK.x-150,LK.y-40,220,.6,'#ff7ac8');light(LK.x+150,LK.y+50,220,.6,'#ffa04a');

critters('frog',6420,-260,60,4);
// a perfectly normal living room, outdoors
let tv=0;
paint('object',6330,-190,260,180,g=>{rr(g,6350,-150,200,112,6);gInk(g,'#b5484f',2.6);rr(g,6362,-140,176,92,4);g.strokeStyle='#ffd9a0';g.lineWidth=4;g.stroke();gOval(g,6450,-94,34,20,'#ffd9a0');});
stand({x:6450,y:-30,w:130,h:52,box:[-54,-24,108,26],key:'gcouch',paint(g){gShadow(g,5,2,58,8);rr(g,-58,-42,116,42,10);gInk(g,'#3f8f7a',3);rr(g,-46,-26,44,22,5);gInk(g,'#5fb89c',2);rr(g,2,-26,44,22,5);gInk(g,'#5fb89c',2);}});
for(const[x,s,c]of[[6426,'tiny','#ffb13b'],[6452,'blob','#c77bff'],[6480,'tiny','#7fe08a']])live({x,y:-60,w:60,h:70,sortY:-29,draw(g){const h=s==='tiny'?11:17,y=-52+sin(T*2+x)*1.2;g.beginPath();g.ellipse(x,y-h*.6,h*.9,h,0,0,TAU);inked(c,2.4);for(const k of[-1,1])circle(x+k*h*.35,y-h*1.3,1.6,OUT);circle(x,y-h*.75,2.4,'rgba(20,0,40,.3)');}});
stand({x:6450,y:-128,w:70,h:62,box:[-28,-18,56,20],key:'gtv',paint(g){gShadow(g,4,2,30,6);rr(g,-30,-14,60,14,2);gInk(g,'#8a5a32',2.4);rr(g,-27,-52,54,40,5);gInk(g,'#4a4560',2.8);rr(g,-22,-47,36,30,5);gInk(g,'#9fe0ff',2);gOval(g,20,-40,3,3,'#ffcf3b');gOval(g,20,-30,3,3,'#ff6b6b');}});
live({x:6446,y:-160,w:50,h:50,sortY:-127,draw(g){g.beginPath();g.roundRect(6429,-174,34,28,4);g.clip();const m=tv%4;g.fillStyle=['#8fd4ff','#ffcf6b','#2a1a4a','#ff9ac0'][m];g.fillRect(6429,-174,34,28);if(m===0){circle(6446+sin(T*2)*9,-160+abs(sin(T*5))*-6,5,'#ff5f5f');}else if(m===1){for(let i=0;i<3;i++)g.fillRect(6429,-174,0,0);circle(6446,-160,8,'#fff');circle(6446,-160,3+sin(T*4),'#e0852f');}else if(m===2){for(let i=0;i<9;i++)circle(6431+(i*17+floor(T*12)*7)%31,-172+(i*11+floor(T*12)*5)%25,1.8,'#fff');}else{heart(6446,-170,14+sin(T*6)*2,'#e8304f');}}});
thing({x:6450,y:-95,r:62,up:86,verb:'Channel',title:'A family watching TV',text:['CLICK. "Will the ball bounce again? Stay tuned."','CLICK. A show about an egg. The family leans forward.','CLICK. Just static. "Ooh, my favorite," says the big one.','CLICK. A love story. Everyone sniffles. One of them eats the tissue box.'],act(){tv++;}});
light(6450,-130,190,.8,'#9fe0ff');

/* ---------- the giant bones ---------- */
const bone='#f6ead2';
// ribs you walk through, from the skull up to the tail
for(let i=0;i<9;i++){const y=-1090-i*88,w=350-abs(i-3)*18-i*6,h=250-i*13;
 stand({x:6980,y,w:w+40,h:h+30,box:[[-w/2-14,-18,30,22],[w/2-16,-18,30,22]],key:'rib'+i,paint(g){gShadow(g,-w/2+8,3,24,7);gShadow(g,w/2+8,3,24,7);
  for(const s of[-1,1]){g.beginPath();g.moveTo(s*(w/2-14),4);g.bezierCurveTo(s*(w/2+26),-h*.45,s*(w/2-10),-h*.95,0,-h);g.lineTo(0,-h+26);g.bezierCurveTo(s*(w/2-46),-h*.86,s*(w/2-16),-h*.42,s*(w/2+12),4);g.closePath();gInk(g,s<0?bone:'#e6d4b8',3.4);g.strokeStyle='rgba(150,110,110,.35)';g.lineWidth=3;g.beginPath();g.moveTo(s*(w/2-2),-20);g.quadraticCurveTo(s*(w/2+8),-h*.45,s*w*.36,-h*.76);g.stroke();}
  rr(g,-24,-h-14,48,46,12);gInk(g,bone,3.4);g.beginPath();g.moveTo(-9,-h-10);g.lineTo(0,-h-28);g.lineTo(9,-h-10);gInk(g,bone,3);gOval(g,-8,-h+2,7,5,'#fffaf0');
  if(i%3===1){g.fillStyle='#7fae4a';for(let k=0;k<7;k++){g.beginPath();g.arc(-w*.3+k*9,-h*.83-k*4,5,0,TAU);g.fill();}gOval(g,-w*.3+20,-h*.86,4,4,'#ff8fb8');}}});}
// the skull. Go on in, the mouth is open
stand({x:6980,y:-985,w:460,h:360,box:[[-190,-62,122,62],[68,-62,122,62]],key:'bigskull',paint(g){
 gShadow(g,-120,2,90,14);gShadow(g,140,2,90,14);
 g.beginPath();g.moveTo(-176,4);g.quadraticCurveTo(-206,-70,-190,-130);g.bezierCurveTo(-240,-300,-110,-352,0,-352);g.bezierCurveTo(110,-352,240,-300,190,-130);g.quadraticCurveTo(206,-70,176,4);g.lineTo(70,4);g.quadraticCurveTo(78,-106,0,-110);g.quadraticCurveTo(-78,-106,-70,4);g.closePath();gInk(g,bone,4.5);
 g.save();g.clip();gOval(g,-90,-300,90,34,'#fffaf0');g.fillStyle='rgba(190,140,130,.3)';g.beginPath();g.ellipse(150,-120,70,170,0,0,TAU);g.fill();g.strokeStyle='rgba(120,80,90,.5)';g.lineWidth=3.4;g.beginPath();g.moveTo(40,-350);g.lineTo(56,-318);g.lineTo(44,-296);g.lineTo(66,-272);g.stroke();g.restore();
 for(const s of[-1,1]){g.beginPath();g.ellipse(s*88,-196,50,46,s*.15,0,TAU);gInk(g,'#3a2140',4);gOval(g,s*88+4,-186,38,32,'#241230');}
 for(const s of[-1,1]){g.beginPath();g.ellipse(s*13,-140,8,16,s*.25,0,TAU);gInk(g,'#3a2140',2.6);}
 for(const x of[-58,-34,-11,12,35,58]){const y=-112+x*x*.013;rr(g,x-11,y,22,30-abs(x)*.14,6);gInk(g,'#fffdf2',3);}
 for(const s of[-1,1])for(let k=0;k<3;k++){rr(g,s*(92+k*28)-11,-26,22,26,6);gInk(g,'#fffdf2',2.6);}
 // a nest in one eye, and a flower pot in the other
 g.strokeStyle='#a8743f';g.lineWidth=5;for(let k=0;k<6;k++){g.beginPath();g.moveTo(-128,-170+k*3);g.quadraticCurveTo(-88,-152+k*4,-48,-172+k*3);g.stroke();}for(const x of[-104,-90,-76])gOval(g,x,-172,7,9,'#bfe8ff');
 for(const[x,c]of[[70,'#ff6b8b'],[90,'#ffcf3b'],[108,'#7fd8ff']]){g.strokeStyle='#4f9a3a';g.lineWidth=3;g.beginPath();g.moveTo(90,-158);g.lineTo(x,-196);g.stroke();for(let k=0;k<5;k++)gOval(g,x+cos(k*1.256)*6,-198+sin(k*1.256)*6,4.5,4.5,c);gOval(g,x,-198,4,4,'#fff');}poly(g,[[74,-170],[106,-170],[100,-150],[80,-150]]);gInk(g,'#d9703f',2.6);}});
live({x:6890,y:-1180,w:80,h:70,sortY:-984,draw(g){const b=max(0,sin(T*4))*4;g.translate(6892,-1174-b);g.beginPath();g.ellipse(0,0,13,10,0,0,TAU);inked('#5ac8ff',2.4);g.beginPath();g.arc(9,-10,7.5,0,TAU);inked('#5ac8ff',2.2);circle(11,-11,1.8,OUT);g.beginPath();g.moveTo(15,-11);g.lineTo(b>1?24:23,-8);g.lineTo(15,-6);g.closePath();inked('#ffb03b',1.6);if(b>2)label('tweet',12,-26,'#fff',11);}});
// Jun's swing hangs from the fourth rib
let swingT=0;
live({x:6905,y:-1290,w:170,h:220,sortY:-1351,update(dt){swingT=max(0,swingT-dt);},draw(g){const a=sin(T*2.6)*(.05+min(1,swingT*.4)*.5),x=6905,y=-1500,l=132,u=x+sin(a)*l,v=y+cos(a)*l;for(const s of[-15,15]){g.strokeStyle=OUT;g.lineWidth=4.5;g.beginPath();g.moveTo(x+s,y);g.lineTo(u+s,v);g.stroke();g.strokeStyle='#e8c98a';g.lineWidth=2.2;g.stroke();}oval(u,-1350,18,5,'rgba(30,10,40,.25)');g.beginPath();g.roundRect(u-21,v-3,42,9,3);inked('#ff6b4a',2.4);}});
thing({x:6905,y:-1340,r:60,up:60,verb:'Push',title:'A swing',text:['"Tested by Jun. Safe up to one Dev."','It squeaks. The bones hum along. It sounds happy.'],act(){swingT=5;}});
note(7075,-1235,'Jun','These bones are NOT scary. Dev counted 9 ribs, 40 teeth and 1 bird. I hung a swing. Follow the blinky light to the tower. JUN');
sight(6980,-1130,120,'The Big Sleeper','It lay down for a nap ages ago. Birds moved in.');
critters('crow',6980,-1830,70,4);critters('butterfly',7000,-1450,90,5);
light(6980,-1010,220,.6,'#ffe9c4');light(6980,-1450,230,.5,'#ffe9c4');


/* ---------- the singing crystals ---------- */
const NOTECOL=['#6fe3ff','#ff8fd0','#c79bff','#a8fff0','#ffe27a'],CRY=[];
const CSHAPE=[[[-14,0,20,52,-.35],[14,0,18,46,.4],[0,4,26,84,0]],[[-10,0,18,44,-.3],[8,3,24,66,.12]],[[-20,0,16,40,-.5],[20,0,16,44,.5],[-6,2,22,72,-.1],[10,4,18,54,.2]]];
[[7470,-1640],[7520,-1480],[7440,-1330],[7560,-1240],[7480,-1130],[7640,-1090],[7600,-1720],[7690,-1600],[7760,-1780],[7930,-1740],[8060,-1640],[8180,-1540],[8120,-1360],[8230,-1250],[8080,-1180],[7930,-1080],[7780,-1190],[7680,-1330],[8010,-1290],[8240,-1420]].forEach(([x,y],i)=>{const c=i%5,k=i%3;CRY.push({x,y,c:NOTECOL[c],t:0,i});shine({x,y,w:90,h:100,r:18,key:'cry'+c+k,paint(g){gShadow(g,6,3,28,8);crystals(g,CSHAPE[k],['#35b8ea','#ee62b4','#9a66f0','#3fd9b4','#f2b83a'][c]);}});light(x,y-30,90,.5,NOTECOL[c]);});
live({x:7850,y:-1430,w:1000,h:900,z:'glow',update(dt){for(const c of CRY){const d=far(c.x,c.y);c.t=max(0,c.t-dt);if(d<78&&!c.near){c.near=true;c.t=1.4;float(c.x,c.y-92,['♪ ting','♫ tong','♪ tiing','♫ dinng','♪ plink'][c.i%5],c.c,1.3);}if(d>110)c.near=false;}},
 draw(g){for(const c of CRY)if(c.t>0){const q=1.4-c.t;for(const k of[0,.25])if(q>k){g.globalAlpha=max(0,c.t/1.4)*.8;g.strokeStyle=c.c;g.lineWidth=4;g.beginPath();g.ellipse(c.x,c.y-6,24+(q-k)*70,(24+(q-k)*70)*.5,0,0,TAU);g.stroke();}g.globalAlpha=c.t*.35;circle(c.x,c.y-40,38,c.c);g.globalAlpha=1;}}});
// the Queen: the biggest crystal
shine({x:7860,y:-1440,w:330,h:400,box:[-100,-40,200,46],key:'queencry',paint(g){gShadow(g,16,4,130,22);crystals(g,[[-92,0,46,150,-.42],[96,0,44,170,.42],[-48,4,58,250,-.16],[54,4,56,270,.18],[0,8,84,380,0]],'#3f7dff');crystals(g,[[-112,8,26,60,-.5],[-20,12,30,90,-.2],[40,12,26,70,.25],[118,8,24,64,.5]],'#ff6fc4');}});
light(7860,-1520,300,.8,'#6fb0ff');
thing({x:7860,y:-1410,r:95,up:60,verb:'Sing',title:'The Queen crystal',text:['You hum one note. The whole field hums it back, but better.','You sing the pizza song. The crystals LOVE the pizza song.','You burp by accident. Twenty crystals burp in harmony.'],act(){[...CRY].sort((a,b)=>hypot(a.x-7860,a.y+1440)-hypot(b.x-7860,b.y+1440)).forEach((c,i)=>setTimeout(()=>{c.t=1.4;},i*110));}});
sight(7860,-1330,150,'The Singing Crystals','Every step is a note. You are a song now.');
think(7560,-1560,110,'It goes ding when I walk. I love it.');
dust(7850,-1420,900,800,34,['#fff','#9fe8ff','#ffb8e4'],9);

monster({x:8050,y:-1460,shape:'tall',col:'#6fe0c8',eyes:1,hat:'horns',name:'Piano tuner',lines:['That one is flat. That one is round. That one is a rock. Oops.','Shhh. The blue ones are shy.']});

/* ================================================================
   THE SKY FIELD (northeast)
   ================================================================ */

// an upside-down swing set, held up by nothing
let udS=0,udM=0;
live({x:8800,y:-1330,w:220,h:230,sortY:-1262,update(dt){udS=max(0,udS-dt);udM=max(0,udM-dt*.35);},draw(g){const x=8800,y=-1275+sin(T*1.4)*5;oval(x+6,-1256,86,12,'rgba(20,60,120,.28)');g.lineCap='round';
 for(const[c,w]of[[OUT,11],['#ff6b4a',6]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x-80,y);g.lineTo(x+80,y);for(const s of[-1,1]){g.moveTo(x+s*78,y);g.lineTo(x+s*98,y-128);g.moveTo(x+s*78,y);g.lineTo(x+s*58,y-128);}g.stroke();}
 for(const s of[-34,34]){const a=sin(T*2.4+s)*(.1+min(1,udS)*.45),u=x+s+sin(a)*92,v=y-cos(a)*92;g.strokeStyle='#6b5a7a';g.lineWidth=2.6;for(const k of[-11,11]){g.beginPath();g.moveTo(x+s+k,y);g.lineTo(u+k,v);g.stroke();}g.beginPath();g.roundRect(u-17,v-7,34,8,3);inked(s<0?'#ffcf3b':'#3fc8a0',2.4);}}});
wall(8722,-1282,156,24,'rail');
thing({x:8800,y:-1250,r:80,up:150,verb:'Swing',title:'Upside-down swing',text:['You hold on. You fall up a little. Your juice box falls up a lot.','WHEEE, but the other way.'],act(){udS=5;P.air=P.airT=.9;}});
// upside-down slide
stand({x:9130,y:-1500,w:190,h:190,box:[-26,-20,52,24],key:'udslide',paint(g){gOval(g,4,2,60,9,'rgba(20,60,120,.28)');g.translate(0,-184);g.scale(1,-1);const L=(p,c,w)=>{for(const[a,b]of[[OUT,w+5],[c,w]]){g.strokeStyle=a;g.lineWidth=b;g.lineCap='butt';curve(g,p);g.stroke();}};L([[40,0],[40,-120]],'#6fa8ff',7);L([[70,0],[70,-120]],'#6fa8ff',7);for(let i=1;i<7;i++)L([[40,-i*17],[70,-i*17]],'#cfe0ff',4);L([[56,-128],[20,-126],[-20,-60],[-76,-26]],'#ffcf3b',24);L([[56,-134],[20,-132],[-20,-66],[-76,-32]],'#fff0a8',7);}});
// upside-down merry-go-round
live({x:8920,y:-1640,w:190,h:150,sortY:-1600,draw(g){const x=8920,y=-1690+sin(T*1.1)*5,sp=T*(.4+udM*6);oval(x,-1612,56,13,'rgba(20,60,120,.28)');g.strokeStyle=OUT;g.lineWidth=11;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-46);g.stroke();g.strokeStyle='#c9cdd6';g.lineWidth=6;g.stroke();g.beginPath();g.ellipse(x,y,64,24,0,0,TAU);inked('#ff5fa8',3.4);for(let i=0;i<6;i++){const a=sp+i*1.047;g.beginPath();g.moveTo(x,y);g.ellipse(x,y,64,24,0,a,a+.52);g.closePath();g.fillStyle='#ffe27a';g.fill();}for(let i=0;i<6;i++){const a=sp+i*1.047+.26,u=x+cos(a)*56,v=y+sin(a)*20;g.strokeStyle=OUT;g.lineWidth=5;g.beginPath();g.moveTo(u,v);g.lineTo(u,v+27);g.stroke();g.strokeStyle='#fff';g.lineWidth=2.4;g.stroke();}}});
thing({x:8920,y:-1590,r:80,up:30,verb:'Spin',title:'Upside-down merry-go-round',text:['It spins. The clouds spin. Your lunch considers its options.','Faster! A tiny voice from above says "again, again!"'],act(){udM=1;float(8920,-1730,'wheeeee','#fff',1.5);}});
monster({x:9010,y:-1580,shape:'blob',col:'#ffd35a',eyes:2,hat:'bow',name:'Kid monster',lines:['You are standing on the ceiling! Weird!','I can go SO high. Look, my foot is on a cloud.','Tag. You are it. Forever. No tag-backs.']});
sight(8900,-1520,150,'Upside-Down Playground','Careful. The ground is 900 feet down.');
think(8690,-1395,80,'I am walking on the sky. Okay. Okay.');
// the stairs to nowhere
const ST={x:9270,y:-1090};let knock=0;
stand({x:ST.x,y:ST.y,w:290,h:480,box:[-120,-14,66,16],key:'gstairs',fade:false,paint(g){gOval(g,-86,4,44,9,'rgba(20,40,90,.3)');for(let i=0;i<13;i++){const x=-88+i*15.5,y=-14-i*29,w=66-i*1.2;poly(g,[[x-w/2,y],[x+w/2,y],[x+w/2-5,y+13],[x-w/2+9,y+15]]);gInk(g,'#7a86a8',2.8);rr(g,x-w/2-2,y-8,w+4,10,3);gInk(g,i%2?'#fff0c0':'#f4f8ff',2.8);g.fillStyle='#e8506a';g.fillRect(x-w*.26,y-8,w*.52,9);}rr(g,62,-394,82,14,4);gInk(g,'#f4f8ff',3);}});
live({x:ST.x+100,y:ST.y-430,w:120,h:130,sortY:ST.y+1,update(dt){knock=max(0,knock-dt);},draw(g){const x=ST.x+103,y=ST.y-392;g.beginPath();g.roundRect(x-25,y-76,50,77,4);inked('#8a5a32',3.4);const o=min(1,knock*2);g.fillStyle=o>0?'#fff3b0':'#3a5fd0';g.fillRect(x-19,y-70,38,70);if(o>0){for(const s of[-1,1]){g.beginPath();g.arc(x+4+s*6,y-38,6.4,0,TAU);inked('#fff',2);circle(x+2+s*6,y-35,3,OUT);}g.fillStyle='#3a5fd0';g.fillRect(x-19,y-70,9,70);}else{circle(x+12,y-34,3.4,'#ffcf3b');g.strokeStyle='#2a3f90';g.lineWidth=2.4;g.strokeRect(x-13,y-62,26,22);}}});
thing({x:ST.x-88,y:ST.y+10,r:80,up:40,verb:'Climb',title:'Stairs to nowhere',text:['You climb and climb. You are back at the bottom. How?','A sign on step 4: "ELEVATOR BROKEN SINCE FOREVER".','You climb backward this time. Now you are here yesterday.'],act(){knock=3.5;P.air=P.airT=.75;float(ST.x+103,ST.y-490,["We're closed!",'Wrong floor!','Not you again.'][this.n%3],'#fff',2.6);}});
sight(ST.x-88,ST.y+30,130,'Stairs to Nowhere','Somebody lives up there. They are not happy about it.');
light(8800,-1320,220,.5,'#fff3b0');light(8930,-1620,200,.5,'#ffd0e8');light(ST.x,ST.y-60,170,.6,'#fff3b0');light(9250,-1350,200,.4,'#bfe8ff');

/* ================================================================
   THE EAST: tentacle garden, camp, museum, up-rain, golf
   ================================================================ */
// raised garden beds and paths

let wave5=0;
const tent=(x,y,h,col,k)=>{
 paint('object',x-50,y-34,104,64,g=>{g.beginPath();g.ellipse(x,y,42,20,0,0,TAU);gInk(g,'#8a5a3a',2.6);g.beginPath();g.ellipse(x,y-3,35,14,0,0,TAU);g.fillStyle='#4a2c2a';g.fill();for(let i=0;i<9;i++){const a=i*.7;pebble(g,x+cos(a)*39,y+sin(a)*18,5,'#f2e2d0');}});
 solid(x,y-2,26);keepClear(x-60,y-60,120,100);let near=0;
 live({x,y:y-h/2,w:170,h:h+70,sortY:y+4,update(dt){near+=((far(x,y)<170||wave5>0?1:0)-near)*dt*4;},draw(g){const n=12,A=[],B=[],sp=T*(1.3+near*.1)+k;let px=x,py=y-2,a=-1.57;
  for(let i=0;i<=n;i++){const q=i/n,w=(1-q)*h*.115+4;A.push([px-sin(a)*-w,py+cos(a)*-w]);B.push([px+sin(a)*-w,py-cos(a)*-w]);a=-1.57+sin(sp*(1+near)+q*3)*(.25+near*.5)*q*1.9+(k%2?.5:-.5)*q;px+=cos(a)*h/n;py+=sin(a)*h/n;}
  g.beginPath();A.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));B.reverse().forEach(p=>g.lineTo(...p));g.closePath();inked(col,3.2);B.reverse();
  for(let i=1;i<n;i+=1){const r=(1-i/n)*h*.035+2;oval(A[i][0]*.72+B[i][0]*.28,A[i][1]*.72+B[i][1]*.28,r,r*.8,'rgba(255,255,255,.75)');}
  circle(px,py,3.4+near*2,'#fff6c0');}});
};
[[8740,-560,170,'#ff5fa8',0],[8840,-640,130,'#ff9a3d',1],[8700,-380,120,'#25b8b0',2],[8860,-470,150,'#6a7bff',3],[9130,-640,190,'#25b8b0',4],[9250,-560,140,'#ff5fa8',5],[9130,-300,130,'#ff9a3d',6],[9330,-460,180,'#8fcf3a',7],[8920,-230,120,'#ff5fa8',8],[9280,-270,110,'#6a7bff',9]].forEach(a=>tent(...a));
monster({x:9050,y:-540,shape:'blob',col:'#c9e05a',eyes:3,hat:'leaf',name:'Gardener',lines:['Meet my petunias! They bite, but in a loving way.','I water them with soup. They water ME with compliments.','That tall one won first prize at the fair. Then it ate the fair.'],item(g,w){g.beginPath();g.roundRect(w+2,-22,16,14,3);inked('#6fa8d9',2);g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.moveTo(w+18,-18);g.lineTo(w+27,-25);g.stroke();}});
thing({x:8960,y:-420,r:75,up:30,verb:'High five',title:'The petunias',text:['Ten slimy high fives. Your hand smells like the sea now.','They start doing the wave. Like at a ball game!'],act(){wave5=4;poof(8960,-450,'#ff9ad1',12);float(8960,-480,'splat!','#fff',1.2);}});
live({x:8960,y:-420,w:10,h:10,z:'under',update(dt){wave5=max(0,wave5-dt);},draw(){}});
sight(8950,-520,130,'The Petunias','They wave back. They always wave back.');
sign(8690,-190,'DO NOT FEED|THE PETUNIAS',128,'#d8f5b0');
// lights, and the gardener's gnomes (they face the wrong way on purpose)
[[8800,-330],[9060,-250],[9210,-430]].forEach(([x,y],i)=>stand({x,y,w:36,h:46,r:7,key:'gnome'+i,paint(g){gShadow(g,2,2,10,4);rr(g,-9,-20,18,21,6);gInk(g,['#4f81bd','#c0504d','#3aa06a'][i],2.2);g.beginPath();g.ellipse(0,-17,8,9,0,0,TAU);gInk(g,'#fff',1.8);gOval(g,0,-24,5,4,'#f6c9a0');poly(g,[[-9,-25],[2,-44],[9,-25]]);gInk(g,'#ff5a4a',2.2);}}));
light(8800,-480,230,.55,'#ff8fd0');light(9200,-480,240,.55,'#7dffd8');light(8960,-280,170,.5,'#ffb45a');
critters('butterfly',9000,-420,150,7);

/* ---------- the far camp ---------- */
CAMPS.push({x:9130,y:190,name:'Lost Couch Camp'});
paint('object',8960,60,350,270,g=>{softPatch(g,9000,100,260,180,'#6b4a3f',12);softPatch(g,9020,118,220,144,'#8a6450',13);});
[[9010,170,'#e0a13a'],[9250,185,'#5a8fd0']].forEach(([x,y,c],i)=>stand({x,y,w:74,h:64,box:[-28,-28,56,30],key:'armchair'+i,paint(g){gShadow(g,4,2,30,7);rr(g,-28,-52,56,40,10);gInk(g,c,2.8);rr(g,-32,-32,14,32,6);gInk(g,lighter(c,.15),2.4);rr(g,18,-32,14,32,6);gInk(g,lighter(c,.15),2.4);rr(g,-18,-24,36,20,4);gInk(g,lighter(c,.3),2);}}));

thing({x:9010,y:190,r:60,verb:'Check',title:'Couch cushions',text:['You find: 2 buttons, a popcorn, and a very small monster asleep. You tuck it back in.','You find: someone else\'s homework. They got a B.']});
sign(8590,120,'COUCHES|THIS WAY',96);
// a monster hitching a ride where no car will ever come
monster({x:8560,y:330,shape:'cone',col:'#ff7f6a',eyes:2,hat:'plunger',name:'Hitchhiker',lines:['Going south? Or down? Either is good.','I have been hitchhiking for 40 years. I have moved nine feet.']});

/* ---------- the Museum of Human Things ---------- */
const MU={x:8640,y:520,w:440,h:290};let toast=0,brella=0;
const case_=(g,x,y,fn)=>{rr(g,x-27,y-10,54,30,3);gInk(g,'#e9e2f2',2.6);g.fillStyle='rgba(120,90,160,.3)';g.fillRect(x-25,y+10,50,8);g.save();g.translate(x,y-8);fn(g);g.restore();rr(g,x-23,y-38,46,38,3);g.fillStyle='rgba(190,240,255,.25)';g.fill();g.lineWidth=2;g.strokeStyle='rgba(255,255,255,.8)';g.stroke();rr(g,x-18,y+6,36,8,1);gInk(g,'#ffcf3b',1.2);};
room({...MU,doors:[{side:'s',at:188,w:64},{side:'w',at:120,w:60}],sign:'MUSEUM OF HUMAN THINGS',wallCol:'#f0e6d8',roofCol:'#b5527c',floorCol:'#8fb8b4',plain:true,floor(g){
 const{x,y}=MU;for(let a=0;a<11;a++)for(let b=0;b<7;b++)if((a+b)%2){g.fillStyle='#d6e8e0';g.fillRect(x+a*40,y+b*40+10,40,40);}rr(g,x+196,y+60,48,230,2);g.fillStyle='#c03a5a';g.fill();g.strokeStyle='#ffcf6b';g.lineWidth=3;g.stroke();
 case_(g,x+64,y+92,q=>{rr(q,-15,-20,30,20,5);gInk(q,'#c9cdd6',2.2);q.fillStyle=OUT;q.fillRect(-9,-19,18,3);});
 case_(g,x+146,y+92,q=>{rr(q,-13,-14,26,12,5);gInk(q,'#fff',2);rr(q,-11,-27,22,13,3);gInk(q,'#fff',2);gOval(q,0,-10,8,3,'#9fd8ff');});
 case_(g,x+220,y+92,q=>{});   // the sash hangs in this one: sash.js
 case_(g,x+294,y+92,q=>{rr(q,-19,-13,38,6,3);gInk(q,'#ff6b4a',2);for(const s of[-11,11]){q.beginPath();q.arc(s,-4,4,0,TAU);gInk(q,'#ffcf3b',1.8);}});
 case_(g,x+376,y+92,q=>{q.beginPath();q.arc(0,-13,10,0,TAU);gInk(q,'#ff5f5f',2.2);gOval(q,0,-13,7,7,'#fff');q.strokeStyle=OUT;q.lineWidth=2;q.beginPath();q.moveTo(0,-18);q.lineTo(0,-13);q.lineTo(4,-11);q.stroke();for(const s of[-8,8])gOval(q,s,-24,4,3.4,'#ffcf3b');});
 case_(g,x+78,y+196,q=>{q.strokeStyle=OUT;q.lineWidth=3;q.beginPath();q.moveTo(0,0);q.lineTo(0,-22);q.stroke();q.beginPath();q.arc(0,-14,17,PI,0);q.closePath();gInk(q,'#6a7bff',2.2);});
 case_(g,x+366,y+196,q=>{rr(q,-6,-28,12,27,3);gInk(q,'#3a3550',2.2);for(let i=0;i<6;i++)gOval(q,-2.5+i%2*5,-22+floor(i/2)*6,1.6,1.6,['#ff6b6b','#fff'][i%2]);});}});
for(const[a,b]of[[64,92],[146,92],[294,92],[376,92],[78,196],[366,196]])wall(MU.x+a-27,MU.y+b-12,54,34,'room');
const exhibit=(a,b,title,text,act,verb)=>thing({x:MU.x+a,y:MU.y+b+36,r:46,up:78,verb:verb||'Read',title,text,act});
exhibit(64,92,'BREAD LAUNCHER','Humans load it with flat bread. Then they wait. Then: FEAR. A brave way to begin each day.',()=>{toast=1.5;},'Push');
exhibit(146,92,'FANCY CHAIR','Every human home has one, in its own tiny room. They sit and think. Very wise creatures.');
exhibit(294,92,'SHORT BUS','Seats one human. Has no brakes. Falling off is part of the ticket price.');
exhibit(376,92,'ANGRY SUN','It screams each morning until a human hits it. This is called "getting up".',()=>{shake=5;float(MU.x+376,MU.y+30,'BRRRING!','#ffcf3b',1.2);});
exhibit(78,196,'SKY LID','Humans hate being washed by the sky. They carry this lid, and leave it on buses.');
exhibit(366,196,'MAGIC WAND (BROKEN)','Humans point it at the glowing wall and shout "WHERE IS THE OTHER ONE". No magic was ever seen.');
live({x:MU.x+64,y:MU.y+60,w:60,h:180,sortY:MU.y+93,update(dt){toast=max(0,toast-dt);},draw(g){if(toast<=0)return;const q=1.5-toast,y=MU.y+64-sin(q/1.5*PI)*66;for(const s of[-6,6]){g.save();g.translate(MU.x+64+s*(1+q),y);g.rotate(q*7*s*.2);g.beginPath();g.roundRect(-7,-7,14,14,3);inked('#e0a050',2);g.restore();}}});
monster({x:MU.x+282,y:MU.y+225,shape:'tall',col:'#9a7bff',eyes:2,hat:'horns',name:'Museum guide',lines:['Please do not lick the art. I already did. It is fine.','We are 100 percent sure about all of these labels.','A real human! Stand still, I need to write you a sign.'],item(g,w,h){for(const s of[-6,6]){g.beginPath();g.arc(s,-h*1.35,8,0,TAU);g.strokeStyle='#ffcf3b';g.lineWidth=2.4;g.stroke();}}});
sight(MU.x+220,MU.y+250,80,'Museum of Human Things','Every single label is wrong.');
light(MU.x+220,MU.y+150,260,.9,'#fff0d0');light(MU.x+220,MU.y+330,150,.6,'#ffcf7a');
// outside: a shopping cart on a pedestal
stand({x:9140,y:700,w:90,h:120,box:[-34,-26,68,28],key:'gcart',paint(g){gShadow(g,5,2,38,8);rr(g,-34,-30,68,32,3);gInk(g,'#e9e2f2',2.8);poly(g,[[-26,-82],[30,-82],[22,-54],[-18,-54]]);gInk(g,'#d8dfea',2.6);g.strokeStyle='#8790a6';g.lineWidth=1.8;for(let i=1;i<5;i++){g.beginPath();g.moveTo(-26+i*11,-82);g.lineTo(-18+i*8,-54);g.stroke();}g.strokeStyle='#e84a4a';g.lineWidth=5;g.beginPath();g.moveTo(-38,-90);g.lineTo(-26,-82);g.stroke();for(const x of[-14,18]){g.beginPath();g.arc(x,-40,5,0,TAU);gInk(g,'#2a2440',2);}}});
thing({x:9140,y:715,up:104,title:'BABY HORSE',text:'Humans push the baby horse through food caves. One wheel always screams. It is hungry.'});


/* ---------- where it rains up ---------- */
const RA={x:9040,y:1235};
paint('object',RA.x-250,RA.y-140,500,280,g=>{gOval(g,RA.x,RA.y+4,222,112,'#1c5a80');gOval(g,RA.x,RA.y,214,105,'#7fdcf2');gOval(g,RA.x-20,RA.y-8,170,76,'#a8ecfa');g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=3;for(const[a,b,r]of[[-90,-20,30],[60,30,40],[110,-30,22]]){g.beginPath();g.ellipse(RA.x+a,RA.y+b,r,r*.45,0,0,TAU);g.stroke();}});
{const R=seeded(71),D=[];for(let i=0;i<110;i++){const a=R()*TAU,r=Math.sqrt(R());D.push([RA.x+cos(a)*r*205,RA.y+sin(a)*r*98,R(),.8+R()*.5]);}
live({x:RA.x,y:RA.y-130,w:460,h:480,z:'glow',draw(g){g.lineCap='round';for(const c of[0,1]){g.strokeStyle=c?'rgba(255,255,255,.95)':'rgba(120,230,255,.95)';g.lineWidth=c?2.6:3.6;g.beginPath();for(let i=c;i<D.length;i+=2){const[x,y,o,v]=D[i],q=(T*v+o)%1,h=q*q*330;g.moveTo(x,y-h);g.lineTo(x,y-h-10-q*16);}g.stroke();}g.lineWidth=2;for(let i=0;i<12;i++){const[x,y,o,v]=D[i*4],q=(T*v+o)%1;if(q<.4){g.globalAlpha=1-q*2.5;g.strokeStyle='#fff';g.beginPath();g.ellipse(x,y,5+q*30,2+q*12,0,0,TAU);g.stroke();}}g.globalAlpha=1;
 if(hypot((P.x-RA.x)/215,(P.y-RA.y)/108)<1){if(sin(T*9)>.6)circle(P.x+sin(T*31)*9,P.y-30-(T*60%26),2.2,'#9fe8ff');}}});}
sight(RA.x,RA.y,150,'The Up-Rain','Your socks are wet. Your hair is dry.');
think(RA.x,RA.y+110,100,'It is raining. From the FLOOR.');
monster({x:9250,y:1310,shape:'wide',col:'#5a7bd8',eyes:2,name:'Rain fan',lines:['I stand ON my umbrella. How do YOU do it?','Lovely weather. My feet have never been cleaner.','The puddle is moving out. One drop at a time.'],item(g){g.beginPath();g.arc(0,-2,34,0,PI);g.closePath();inked('#ff6b8b',2.6);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=3;for(const x of[-14,12]){g.beginPath();g.moveTo(x,0);g.lineTo(x*.6,28);g.stroke();}}});
light(RA.x,RA.y,270,.65,'#9fe8ff');critters('frog',8830,1330,50,4);

/* ---------- gravity golf ---------- */

paint('object',8640,1660,800,560,g=>{
 // three lanes that make no sense
 const lane=(p,w)=>{for(const[c,k]of[['#1a5a3a',w+22],['#f2f2e0',w+14],['#7df08a',w],['#9bffa4',w*.45]]){g.lineCap=g.lineJoin='round';g.strokeStyle=c;g.lineWidth=k;curve(g,p);g.stroke();}};
 lane([[8760,1800],[8860,1800],[8900,1760],[8960,1840],[9040,1800],[9130,1900]],44);lane([[8760,2080],[8850,2020],[8800,1960],[8880,1930],[8970,1960],[9060,2080]],40);lane([[9180,2080],[9300,2090],[9340,1990],[9290,1900],[9330,1800]],42);
 for(const[x,y]of[[9130,1900],[9060,2080],[9330,1800]]){gOval(g,x,y,11,8,'#0e2a1c');}for(const[x,y]of[[8760,1800],[8760,2080],[9180,2080]]){rr(g,x-13,y-9,26,18,4);gInk(g,'#e8506a',2);gOval(g,x,y,4,4,'#fff');}
 gText(g,'1',8760,1762,15,'#fff','900 ');gText(g,'2',8760,2042,15,'#fff','900 ');gText(g,'9',9180,2042,15,'#fff','900 ');});
for(const[x,y,c]of[[9130,1896,'#ff5f7a'],[9060,2076,'#ffcf3b'],[9330,1796,'#6fa8ff']])live({x,y:y-34,w:70,h:90,sortY:y,draw(g){g.strokeStyle=OUT;g.lineWidth=5;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-62);g.stroke();g.strokeStyle='#fff';g.lineWidth=2.4;g.stroke();const s=sin(T*4+x)*3;poly(g,[[x+1,y-62],[x+28,y-53+s],[x+1,y-42]]);inked(c,2.2);}});
// a windmill made from a water tower and four doors
stand({x:9170,y:1790,w:150,h:230,box:[-40,-30,80,34],key:'gmill',paint(g){gShadow(g,8,3,54,11);poly(g,[[-44,3],[-30,-150],[30,-150],[44,3]]);gInk(g,'#ffcf7a',3.4);for(let i=0;i<4;i++){g.fillStyle='rgba(200,90,60,.35)';g.fillRect(-42+i*3,-24-i*36,84-i*6,14);}g.beginPath();g.moveTo(-40,-148);g.quadraticCurveTo(0,-222,40,-148);g.closePath();gInk(g,'#e8506a',3.4);g.beginPath();g.moveTo(-16,3);g.lineTo(-16,-28);g.arc(0,-28,16,PI,0);g.lineTo(16,3);gInk(g,'#4a2038',2.8);g.beginPath();g.arc(0,-84,11,0,TAU);gInk(g,'#9fe8ff',2.6);}});
live({x:9170,y:1640,w:220,h:220,sortY:1791,draw(g){g.translate(9170,1636);g.rotate(T*(golf>0?3:.5));for(let i=0;i<4;i++){g.rotate(PI/2);g.beginPath();g.roundRect(-13,-92,26,74,3);inked(['#6fa8ff','#ff8f5a','#8fe07a','#ff9ad1'][i],2.6);circle(7,-56,2.8,'#ffcf3b');g.strokeStyle=OUT;g.lineWidth=5;g.beginPath();g.moveTo(0,-20);g.lineTo(0,0);g.stroke();}circle(0,0,9,OUT);circle(0,0,5.5,'#ffcf3b');}});
let golf=0;
live({x:9000,y:1760,w:900,h:700,z:'over',update(dt){golf=max(0,golf-dt);},draw(g){if(golf<=0)return;const q=1-golf/4;let x,y;if(q<.25){x=8760+q*4*200;y=1800;}else if(q<.8){const k=(q-.25)/.55,a=PI+k*TAU*2;x=9170+cos(a)*(210-k*150);y=1800-k*220+sin(a)*60;}else{const k=(q-.8)/.2;x=9170-k*40;y=1580+k*k*318;}oval(x,max(y+8,1800),6,3,'rgba(0,30,20,.3)');g.beginPath();g.arc(x,y,6,0,TAU);inked('#fff',2);}});
thing({x:8760,y:1822,r:75,up:50,verb:'Putt',title:'GRAVITY GOLF, hole 1',text:['The ball rolls uphill, orbits the windmill twice, and drops in the hole. Par is 11. You got 1!','The ball looks both ways first. Smart ball.','Hole in one! Again! Nobody has ever missed. That is the problem with gravity golf.'],act(){golf=4;}});
monster({x:8850,y:2150,shape:'box',col:'#ff8fb0',eyes:1,hat:'cap',name:'Golf pro',lines:['We skipped holes 3 to 8. They are too heavy.','My ball went up in spring. It is due back in June.'],item(g,w){g.strokeStyle=OUT;g.lineWidth=5;g.beginPath();g.moveTo(w+8,-20);g.lineTo(w+16,2);g.lineTo(w+25,2);g.stroke();g.strokeStyle='#d8dfea';g.lineWidth=2.4;g.stroke();}});
sight(8800,1840,130,'Gravity Golf','Every ball comes down. Sooner or later.');
sign(8700,1720,'GRAVITY GOLF|NO FALLING UP',134,'#fff2a0');
light(8780,1800,190,.6,'#d8ff9a');light(9170,1740,230,.6,'#ffcf7a');light(9080,1960,180,.5,'#9bffa4');light(9320,1950,170,.5,'#9bffa4');

/* ================================================================
   THE SOUTH: Grumbleton, the monster village
   ================================================================ */
area('Grumbleton',7260,370,950,1050);

paint('object',7570,750,340,320,g=>{g.beginPath();g.ellipse(7740,905,165,125,0,0,TAU);gInk(g,'#7c4338',3);g.beginPath();g.ellipse(7740,905,154,115,0,0,TAU);g.fillStyle='#e6b47a';g.fill();g.strokeStyle='rgba(120,60,50,.4)';g.lineWidth=2.5;for(const k of[.75,.5]){g.beginPath();g.ellipse(7740,905,154*k,115*k,0,0,TAU);g.stroke();}for(let i=0;i<14;i++){const a=i*.4488;g.beginPath();g.moveTo(7740+cos(a)*77,905+sin(a)*57);g.lineTo(7740+cos(a+.1)*152,905+sin(a+.1)*113);g.stroke();}});
mapArt(g=>gOval(g,7740,905,150,115,'#f2c890'));
// the statue of Glord: half done, and that is not his nose
let nose=0;
const NOSES=['#ff7a2b','#ff4d5a','#ffd94a','#8f6bff'];
stand({x:7740,y:900,w:220,h:270,box:[-60,-44,120,48],key:'glordstatue',paint(g){gShadow(g,10,4,84,15);rr(g,-66,-40,132,44,4);gInk(g,'#9a94ac',3.4);rr(g,-56,-52,112,16,3);gInk(g,'#b8b2c9',3);rr(g,-46,-30,92,20,2);gInk(g,'#ffcf3b',2);gText(g,'GLORD THE GRATE',0,-16,9.6,'#4a2010','900 ');
 for(let i=0;i<5;i++){const a=-2.42+i*.43;poly(g,[[cos(a-.16)*58,-128+sin(a-.16)*58],[cos(a)*92,-128+sin(a)*92],[cos(a+.16)*58,-128+sin(a+.16)*58]]);gInk(g,i<3?'#cfcadd':'#e8dcc4',3);}
 g.beginPath();g.ellipse(0,-122,68,72,0,0,TAU);gInk(g,'#c4bfd4',4);g.save();g.clip();gOval(g,-26,-158,34,22,'#e2dff0');g.beginPath();g.moveTo(14,-210);g.lineTo(26,-170);g.lineTo(12,-140);g.lineTo(30,-100);g.lineTo(18,-40);g.lineTo(90,-40);g.lineTo(90,-210);g.fillStyle='#d9b888';g.fill();g.strokeStyle='#a8845a';g.lineWidth=3;g.stroke();for(let i=0;i<9;i++){g.strokeStyle='rgba(120,80,50,.4)';g.lineWidth=2;g.beginPath();g.moveTo(34+i%3*12,-180+i*14);g.lineTo(44+i%3*12,-176+i*14);g.stroke();}g.restore();
 g.beginPath();g.arc(-4,-138,24,0,TAU);gInk(g,'#f2eff8',3.4);gOval(g,-2,-136,9,9,'#8a84a0');
 g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.moveTo(-34,-86);g.quadraticCurveTo(-4,-66,22,-84);g.stroke();for(const x of[-22,-4,12]){poly(g,[[x-6,-80],[x+6,-80],[x,-68]]);gInk(g,'#fff',2);}
 // scaffolding
 for(const x of[62,96]){rr(g,x,-196,6,198,2);gInk(g,'#c98f4e',2);}for(const y of[-150,-84]){rr(g,54,y,52,7,2);gInk(g,'#e0ab66',2);}gOval(g,82,-158,8,6,'#4f81bd');}});
live({x:7740,y:785,w:90,h:80,sortY:901,draw(g){const n=nose%4,x=7738,y=792;g.beginPath();if(n===0){poly(g,[[x-9,y-7],[x+44,y+3],[x-9,y+9]]);inked('#ff8a2b',2.8);}else if(n===1){g.arc(x+4,y+1,14,0,TAU);inked('#ff4d5a',2.8);circle(x,y-4,4,'#ffb0b0');}else if(n===2){g.moveTo(x-9,y-6);g.quadraticCurveTo(x+22,y+22,x+34,y-10);g.quadraticCurveTo(x+18,y+6,x-3,y-14);g.closePath();inked('#ffd94a',2.8);}else{g.roundRect(x-5,y-9,30,17,8);inked('#b8b2c9',2.8);circle(x+20,y-3,2.4,OUT);circle(x+20,y+3,2.4,OUT);}}});
thing({x:7740,y:925,r:75,up:20,verb:'Fix nose',title:'Statue of Glord (not finished)',text:['You put on a clown nose. Perfect. Noble. Yes.','You put on a banana. The crowd gasps. The crowd claps.','You put on a pig nose. He would hate it. Leave it.','Back to the carrot. A classic.'],act(){nose++;poof(7745,795,NOSES[nose%4],10);}});
monster({x:7850,y:935,shape:'tiny',col:'#ffb45a',eyes:2,hat:'pot',name:'Sculptor',lines:['Nobody has seen his nose up close and stayed awake to draw it.','He paid me in trophies. They are HIS trophies. He wants them back.','It says GRATE on purpose. He is made of cheese, inside.']});
sight(7740,985,130,'Grumbleton','Population: 41 monsters and one toaster.');
think(7990,905,110,"They have a TOWN? They're... nice?");

// market stalls
function stall(x,y,cols,name,goods,seller){
 stand({x,y,w:140,h:128,box:[-52,-26,104,28],key:'stall '+name,paint(g){gShadow(g,6,3,60,10);for(const s of[-52,46]){rr(g,s,-96,6,98,2);gInk(g,'#8a5a32',2.2);}rr(g,-54,-34,108,36,3);gInk(g,'#b9793f',3);g.fillStyle='rgba(60,20,20,.25)';g.fillRect(-52,-20,104,3);rr(g,-58,-42,116,12,3);gInk(g,'#e0ab66',2.6);
  g.save();goods(g);g.restore();for(let i=0;i<8;i++){g.beginPath();g.moveTo(-64+i*16,-114);g.lineTo(-48+i*16,-114);g.lineTo(-48+i*16,-86);g.arc(-56+i*16,-86,8,0,PI);g.closePath();gInk(g,cols[i%2],2.2);}rr(g,-46,-14,92,14,2);gInk(g,'#fff6dc',1.8);gText(g,name,0,-3.4,10,'#4a1430','900 ');}});
 light(x,y-30,130,.7,'#ffcf7a');monster({x:x-4,y:y-30,thing:0,...seller,lines:null});thing({x,y:y+16,r:66,up:128,verb:seller.verb||'Shop',title:seller.name,text:seller.lines,act:seller.act});
}
stall(7500,850,['#ff6b8b','#fff2e0'],'SOUP?',g=>{for(const[x,c]of[[-34,'#b6ff3b'],[0,'#ff8a3d'],[34,'#7fd8ff']]){g.beginPath();g.arc(x,-50,13,0,PI);g.closePath();gInk(g,'#fff',2);gOval(g,x,-50,13,4,c);}},{shape:'blob',col:'#7fcf6a',eyes:3,name:'Soup seller',verb:'Slurp',lines:['Soup of the day: yesterday.','You try a sip. It tastes like purple. The good purple.','Two kinds! Hot, and looking at you.'],act(){float(7500,760,'slurp',"#fff",1);}});
stall(7510,1080,['#3fc8a0','#fff2e0'],'ONE SOCK',g=>{[['#ff6b6b',-38],['#6fa8ff',-16],['#ffcf3b',8],['#c77bff',32]].forEach(([c,x])=>{g.beginPath();g.moveTo(x-6,-66);g.lineTo(x+5,-66);g.lineTo(x+5,-52);g.lineTo(x+13,-48);g.lineTo(x+11,-42);g.lineTo(x-6,-43);g.closePath();gInk(g,c,2);});},{shape:'tall',col:'#ff9a6a',eyes:2,name:'Sock seller',lines:['We only sell ONE of each sock. The other one is at your house.','You thought the dryer ate them? No. That was my cousin Terry.']});
stall(7970,1080,['#7f8fff','#fff2e0'],'HATS (MAYBE)',g=>{g.beginPath();g.arc(-32,-43,13,PI,0);g.closePath();gInk(g,'#c9cdd6',2);poly(g,[[-10,-43],[0,-68],[10,-43]]);gInk(g,'#ff7a2b',2);rr(g,22,-60,24,17,3);gInk(g,'#e8d8b0',2);gOval(g,34,-60,12,4,'#a8845a');},{shape:'cone',col:'#5ac0e0',eyes:1,name:'Hat seller',lines:['That is a bowl. That is a cone. That is a bucket. HATS, all of them.','You already have a hat? Then you need a second hat. For the hat.']});
stall(7980,850,['#ffcf3b','#c0405a'],'FRUIT-ISH',g=>{for(const[x,c]of[[-38,'#b04ad0'],[-20,'#ff8a3d'],[0,'#3fc8a0'],[20,'#ff5f8f'],[38,'#d8e04a']]){g.beginPath();g.arc(x,-52,10,0,TAU);gInk(g,c,2);gOval(g,x-3,-54,2.6,2.6,'#fff');gOval(g,x+4,-54,2.6,2.6,'#fff');gOval(g,x-2.4,-54,1.2,1.2,OUT);gOval(g,x+4.4,-54,1.2,1.2,OUT);}},{shape:'wide',col:'#e06a8a',eyes:2,name:'Fruit seller',lines:['Fresh fruit! Well. Awake fruit.','Do not squeeze the melons. The melons will squeeze back.']});
// the price list, written in goo
stand({x:7630,y:1215,w:130,h:130,box:[-46,-10,92,12],key:'pricelist',paint(g){gShadow(g,5,2,46,7);for(const x of[-42,36]){rr(g,x,-30,6,32,1);gInk(g,'#8a5a32',2);}rr(g,-54,-122,108,96,4);gInk(g,'#2a2440',3.4);['PRICES','sock .... 2 goo','soup ... 1 burp','hat ... your hat','advice ... free'].forEach((t,i)=>gText(g,t,0,-104+i*18,i?11.5:14,i?'#c9ff6b':'#ff9ad1','900 '));g.fillStyle='#b6ff3b';for(const[x,h]of[[-40,14],[-12,22],[28,12]]){rr(g,x,-28,5,h,2.5);g.fill();}}});
thing({x:7630,y:1228,up:128,verb:'Read',title:'Price list',text:'Written in goo. The goo is still moving. The price of soup went up while you were reading.'});
note(7870,1190,'Maya','Map update: the monsters here are NICE. Buy the soup. Do not ask about the soup. The bones and the tower are north, past the big hole. MAYA');
// tiny houses, made from whatever fell out of the town
const HOMES=[
 ['dryer',7330,790,112,120,g=>{rr(g,-46,-104,92,106,7);gInk(g,'#f4f4fa',3.2);g.fillStyle='#c9cde0';g.fillRect(-43,-101,86,15);gOval(g,-30,-93,4,4,'#ff6b6b');gOval(g,-18,-93,4,4,'#6fa8ff');g.beginPath();g.arc(0,-40,31,0,TAU);gInk(g,'#9aa3b5',3);g.beginPath();g.arc(0,-40,22,0,TAU);gInk(g,'#ffe27a',2.6);rr(g,-9,-34,18,16,2);gInk(g,'#8a3f5a',2);chim(g,28,-104);}],
 ['sneaker',7340,1010,168,120,g=>{g.beginPath();g.moveTo(-70,0);g.lineTo(-72,-92);g.quadraticCurveTo(-46,-104,-20,-92);g.quadraticCurveTo(0,-52,44,-46);g.quadraticCurveTo(78,-40,76,0);g.closePath();gInk(g,'#e8434f',3.4);rr(g,-76,-13,156,15,7);gInk(g,'#fff',3);g.strokeStyle='#fff';g.lineWidth=5;g.lineCap='round';for(let i=0;i<4;i++){g.beginPath();g.moveTo(-20+i*13,-82+i*13);g.lineTo(-4+i*13,-72+i*10);g.stroke();}rr(g,-52,-50,26,38,12);gInk(g,'#5a2f6b',2.8);g.beginPath();g.arc(8,-32,10,0,TAU);gInk(g,'#ffe27a',2.6);chim(g,-56,-94);}],
 ['mailhouse',7340,1230,104,126,g=>{g.beginPath();g.moveTo(-40,0);g.lineTo(-40,-66);g.arc(0,-66,40,PI,0);g.lineTo(40,0);g.closePath();gInk(g,'#3f78d0',3.4);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(-34,-70,8,62);rr(g,-22,-80,44,8,3);gInk(g,'#1a2f5a',2);rr(g,-12,-40,24,41,10);gInk(g,'#ffcf3b',2.8);gOval(g,6,-20,2.4,2.4,OUT);gText(g,'MAIL ME',0,-54,10,'#fff','900 ');chim(g,20,-98);}],
 ['conehouse',7520,1300,110,150,g=>{poly(g,[[-36,-6],[-7,-132],[7,-132],[36,-6]]);gInk(g,'#ff7a2b',3.4);g.save();poly(g,[[-36,-6],[-7,-132],[7,-132],[36,-6]]);g.clip();g.fillStyle='#fff';g.fillRect(-40,-100,80,20);g.fillRect(-40,-62,80,20);g.restore();rr(g,-48,-10,96,12,3);gInk(g,'#e0601a',3);rr(g,-11,-36,22,30,10);gInk(g,'#3a1a40',2.6);g.beginPath();g.arc(0,-72,7,0,TAU);gInk(g,'#ffe27a',2.4);}],
 ['teapot',7930,1310,170,130,g=>{g.strokeStyle=OUT;g.lineWidth=17;g.beginPath();g.arc(56,-50,24,-1.5,1.7);g.stroke();g.strokeStyle='#7fd0c0';g.lineWidth=10;g.stroke();poly(g,[[-46,-28],[-78,-78],[-64,-84],[-38,-56]]);gInk(g,'#7fd0c0',3.2);g.beginPath();g.ellipse(0,-48,56,50,0,0,TAU);gInk(g,'#8fe0d0',3.4);gOval(g,-22,-74,16,9,'rgba(255,255,255,.5)');g.beginPath();g.ellipse(0,-94,26,9,0,0,TAU);gInk(g,'#6fc0b0',3);g.beginPath();g.arc(0,-107,7,0,TAU);gInk(g,'#ff8fb0',2.6);rr(g,-13,-36,26,38,12);gInk(g,'#8a3f6a',2.8);for(const x of[-32,32]){g.beginPath();g.arc(x,-46,9,0,TAU);gInk(g,'#ffe27a',2.6);}}],
 ['fridge',8140,1240,96,150,g=>{rr(g,-36,-132,72,134,8);gInk(g,'#ffe6b8',3.4);g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.moveTo(-36,-88);g.lineTo(36,-88);g.stroke();rr(g,20,-118,6,22,3);gInk(g,'#c9cdd6',2);rr(g,-14,-44,28,45,4);gInk(g,'#4a8a6a',2.8);rr(g,-26,-120,24,20,2);gInk(g,'#bff0ff',2.4);for(const[x,y,c]of[[-24,-74,'#ff6b6b'],[-10,-66,'#6fa8ff'],[24,-72,'#b04ad0']])gOval(g,x,y,5,5,c);chim(g,16,-132);}],
 ['tvhouse',8150,1060,116,124,g=>{g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.moveTo(-4,-82);g.lineTo(-26,-114);g.moveTo(4,-82);g.lineTo(22,-112);g.stroke();rr(g,-50,-84,100,86,8);gInk(g,'#9a5a3a',3.4);rr(g,-41,-74,62,50,10);gInk(g,'#bff4c0',3);gOval(g,-20,-52,5,6,OUT);gOval(g,2,-52,5,6,OUT);g.strokeStyle=OUT;g.lineWidth=2.8;g.beginPath();g.arc(-9,-44,8,.3,2.8);g.stroke();for(const y of[-64,-48])gOval(g,34,y,5,5,'#ffcf3b');rr(g,24,-32,20,34,3);gInk(g,'#4a2f6b',2.6);}],
];
const chim=(g,x,y)=>{rr(g,x-6,y-15,12,18,1);gInk(g,'#8f5d48',2.4);};
for(const[k,x,y,w,h,fn]of HOMES){stand({x,y,w:w+20,h:h+12,box:[-w*.38,-30,w*.76,32],key:'home'+k,paint(g){gShadow(g,8,3,w*.46,11);fn(g);}});light(x,y-20,100,.6,'#ffe27a');}
// smoke from the chimneys, and knocking on doors
live({x:7740,y:1000,w:1000,h:900,z:'over',draw(g){for(const[a,b]of[[7358,670],[7284,900],[7360,1116],[8156,1092]])for(let i=0;i<3;i++){const q=(T*.28+i/3+a*.01)%1;g.globalAlpha=(1-q)*.5;circle(a+sin(q*5+a)*9,b-q*52,4+q*9,'#ffd9f0');}g.globalAlpha=1;}});
[[7330,790,'Dryer house',['Knock knock. "WHO TOOK MY OTHER SOCK." Wrong house, sorry.','It is warm and it smells like laundry. You are jealous.']],[7340,1010,'Sneaker house',['A voice says "Wipe your feet." In a SHOE.','They keep the toe as a guest room.']],[7930,1310,'Teapot house',['Knock knock. Something whistles. Then it says "Tea is ready!"','The spout is a slide. The kids here are very lucky.']]].forEach(([x,y,t,text])=>thing({x,y:y+18,r:60,up:60,verb:'Knock',title:t,text,act(){float(x,y-50,'knock knock','#fff',1.1);}}));
// strings of lamps over the square
for(const[x,y]of[[7580,1010],[7900,1010],[7580,790],[7900,790]])stand({x,y,w:24,h:130,r:6,fade:false,key:'lamppole',paint(g){gShadow(g,2,2,8,3);rr(g,-3.5,-124,7,126,2);gInk(g,'#7a4f2e',2.4);gOval(g,0,-124,6,6,'#ffcf3b');}});
live({x:7740,y:800,w:380,h:360,z:'glow',draw(g){const S=[[7580,666,7900,666],[7580,886,7900,886],[7580,666,7580,886],[7900,666,7900,886]];g.lineWidth=2.4;g.strokeStyle=OUT;S.forEach(([a,b,c,d],j)=>{g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+c)/2,(b+d)/2+34,c,d);g.stroke();for(let i=1;i<7;i++){const t=i/7,u=1-t,x=u*u*a+2*u*t*(a+c)/2+t*t*c,y=u*u*b+2*u*t*((b+d)/2+34)+t*t*d+6;circle(x,y,6,OUT);g.globalAlpha=.75+.25*sin(T*3+i*2+j);circle(x,y,4.4,['#ff8fb0','#ffe27a','#8fffe0','#ffb45a'][(i+j)%4]);g.globalAlpha=1;}});}});
light(7740,900,300,.75,'#ffcf7a');
// two kids playing tag around the statue
for(let k=0;k<2;k++)monster({x:7740,y:905,shape:'tiny',col:k?'#8fe07a':'#ff7fb0',eyes:k?1:2,hat:k?'':'bow',move(o){const a=T*.75+k*.75+sin(T*.9)*.25;o.x=7740+cos(a)*118;o.y=905+sin(a)*78;if(o.hop<=0&&far(o.x,o.y)<60)o.hop=.5;}});

/* ---------- the monster school ---------- */
const SC={x:7290,y:450,w:310,h:220};
room({...SC,doors:[{side:'s',at:200,w:62}],sign:'MONSTER SCHOOL',wallCol:'#e8b0a0',roofCol:'#7a55c0',floorCol:'#c9965f',floor(g){const{x,y}=SC;
 rr(g,x+36,y+12,176,52,3);gInk(g,'#2f6a52',3);gText(g,'TODAY: HOW TO ROAR',x+124,y+30,12,'#e8ffe0','900 ');gText(g,'1. breathe in  2. roar',x+124,y+45,10.5,'#e8ffe0');gText(g,'3. say sorry',x+124,y+58,10.5,'#ffd0e0');
 for(const[a,b]of[[60,116],[136,116],[60,170],[136,170]]){rr(g,x+a-22,y+b-12,44,24,3);gInk(g,'#e0a85a',2.4);rr(g,x+a-10,y+b-8,16,12,1);gInk(g,'#fff',1.4);}
 for(let i=0;i<5;i++){rr(g,x+226+i*14,y+18,11,15,1);gInk(g,['#ff8fb0','#ffe27a','#8fe0ff','#c79bff','#9be07a'][i],1.4);}}});
for(const[a,b]of[[60,116],[136,116],[60,170],[136,170]])wall(SC.x+a-22,SC.y+b-10,44,22,'room');
monster({x:SC.x+258,y:SC.y+110,shape:'tall',col:'#58b0c0',eyes:3,hat:'horns',name:'Teacher',lines:['Class, this is a HUMAN. Look how few eyes it has. Be kind.','Homework: scare one person, then help them find their keys.','You missed the bus? So did I. In 1987. Now I teach here.']});
for(const[a,b,c,s]of[[60,102,'#ff9a5a','tiny'],[136,102,'#c77bff','tiny'],[60,156,'#8fe07a','tiny']])monster({x:SC.x+a,y:SC.y+b,shape:s,col:c,eyes:1+floor(a/70)});
thing({x:SC.x+98,y:SC.y+146,r:58,up:40,verb:'Roar',title:'Roar practice',text:['You roar. The class writes it down. You get a B plus!','The class roars back. Your hair almost comes off.'],act(){shake=10;float(SC.x+98,SC.y+80,'ROAR!!','#ffcf3b',1.4);for(const[a,b]of[[60,80],[136,80],[60,135]])setTimeout(()=>float(SC.x+a,SC.y+b,'roar!','#fff',1.2),500);}});
light(SC.x+155,SC.y+110,200,.85,'#ffe0b0');
/* ---------- the Glord fan club ---------- */
const FC={x:7950,y:450,w:240,h:210};
room({...FC,doors:[{side:'s',at:90,w:60}],sign:'GLORD FAN CLUB',wallCol:'#c9a0ff',roofCol:'#4fae5a',floorCol:'#6b3f8c',plain:true,floor(g){const{x,y}=FC;
 for(let a=0;a<6;a++)for(let b=0;b<5;b++)if((a+b)%2)star5(g,x+24+a*40,y+60+b*36,9,'rgba(255,207,59,.45)');
 [['BEST EYE',30],['NICE TEETH',98],['MY KING',166]].forEach(([t,a],i)=>{rr(g,x+a,y+10,46,46,2);gInk(g,['#ffb0d0','#b0e8ff','#fff0a0'][i],2.4);g.beginPath();g.arc(x+a+23,y+30,12,0,TAU);gInk(g,'#7a35c0',2);gOval(g,x+a+23,y+28,6,6,'#fff');gOval(g,x+a+23,y+28,3,3,OUT);gText(g,t,x+a+23,y+53,7,'#3a1440','900 ');});
 rr(g,x+62,y+82,116,42,4);gInk(g,'#ffd0e0',2.6);gOval(g,x+120,y+94,26,12,'#fff');rr(g,x+98,y+74,44,22,4);gInk(g,'#8f5bd8',2.4);for(let i=0;i<3;i++){g.fillStyle=['#ff6b6b','#ffcf3b','#7fe0ff'][i];g.fillRect(x+106+i*12,y+64,4,11);}gText(g,'glord',x+120,y+90,11,'#fff','900 ');}});
const star5=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=i*.6283-1.57,q=i%2?r*.45:r;g.lineTo(x+cos(a)*q,y+sin(a)*q);}g.closePath();g.fill();};
wall(FC.x+62,FC.y+74,116,48,'room');
monster({x:FC.x+42,y:FC.y+150,shape:'blob',col:'#b6e04a',eyes:1,hat:'crown',name:'Fan club president',lines:['Our king sleeps in your gym! He is SO tall. Lying down.','He wants a crown, a snack and one bedtime story. Same as all of us.','We sent him 300 letters. He ate them. He LOVED them.']});
thing({x:FC.x+180,y:FC.y+150,r:60,up:60,verb:'Cheer',title:'The cheer button',text:['GLORD! GLORD! HE IS LARGE! WHO PUT HIM IN CHARGE?','GIVE ME A G! ... Nobody here can spell the rest.'],act(){for(let i=0;i<4;i++)poof(FC.x+40+i*50,FC.y+110,['#ff6b8b','#ffcf3b','#7fe0ff','#b6ff3b'][i],7);float(FC.x+120,FC.y+60,'GLORD! GLORD!','#ffcf3b',1.8);}});
light(FC.x+120,FC.y+110,190,.85,'#e0b0ff');
// the billboard on Route 9
stand({x:8180,y:1590,w:270,h:200,box:[[-90,-12,18,14],[72,-12,18,14]],key:'billboard',paint(g){gShadow(g,8,2,110,9);for(const x of[-88,74]){rr(g,x,-70,14,72,2);gInk(g,'#6d6478',2.8);}rr(g,-128,-190,256,126,5);gInk(g,'#fff6dc',4);g.fillStyle='#8fd4f5';g.fillRect(-122,-184,244,60);gOval(g,84,-160,17,17,'#ffe27a');g.fillStyle='#7fc06a';g.fillRect(-122,-136,244,16);for(const x of[-98,-62,-26]){g.fillStyle='#c0504d';poly(g,[[x-14,-146],[x,-160],[x+14,-146]]);g.fill();g.fillStyle='#fff2d8';g.fillRect(x-11,-146,22,16);}gText(g,'WELCOME TO MAPLEWOOD',0,-101,17,'#3a2050','900 ');gText(g,'Nothing ever happens here!',0,-80,14,'#a03a5a','800 ');g.save();g.translate(64,-90);g.rotate(-.12);g.restore();gVine(g,[[128,-64],[110,-100],[122,-140],[96,-176],[104,-198]],7,9);}});
think(8390,1560,100,"'Nothing ever happens here.' Ha. HA.");
light(8180,1500,170,.7,'#fff0c0');

/* ================================================================
   THE BIG EYE
   ================================================================ */
const EY={x:7735,y:1950,px:0,py:0,lid:0,stare:0};

paint('object',7510,1790,450,330,g=>{gOval(g,EY.x,EY.y+12,208,136,'rgba(80,20,60,.35)');g.beginPath();g.ellipse(EY.x,EY.y,204,130,0,0,TAU);gInk(g,'#d98aa8',4);g.strokeStyle='#a8557a';g.lineWidth=3;for(let i=0;i<16;i++){const a=i*.3927+.2;g.beginPath();g.moveTo(EY.x+cos(a)*184,EY.y+sin(a)*116);g.lineTo(EY.x+cos(a+.04)*201,EY.y+sin(a+.04)*127);g.stroke();}
 g.beginPath();g.ellipse(EY.x,EY.y,176,106,0,0,TAU);gInk(g,'#fffdf4',4);g.save();g.clip();const R=seeded(9);for(let i=0;i<20;i++){const a=i*.314;g.beginPath();g.moveTo(EY.x+cos(a)*178,EY.y+sin(a)*108);let r=1;for(let k=0;k<3;k++){r-=.1;const b=a+(R()-.5)*.2;g.lineTo(EY.x+cos(b)*178*r,EY.y+sin(b)*108*r);}g.strokeStyle='rgba(235,70,100,.5)';g.lineWidth=2.4;g.stroke();}g.restore();});
blockOval(EY.x,EY.y,182,112);keepClear(7520,1810,430,290);mapArt(g=>{gOval(g,EY.x,EY.y,180,120,'#fff');gOval(g,EY.x,EY.y,70,70,'#25b8b0');});
live({x:EY.x,y:EY.y,w:380,h:260,z:'under',update(dt){const d=far(EY.x,EY.y)||1,k=min(1,d/260);EY.px+=((P.x-EY.x)/d*88*k-EY.px)*min(1,dt*5);EY.py+=((P.y-EY.y)/d*42*k-EY.py)*min(1,dt*5);
  if(EY.stare>0){EY.stare-=dt;if(EY.stare<=0){EY.lid=.5;say('You win!','The Big Eye blinked first. It wants a rematch.');}}else if((T*.13)%1<.004)EY.lid=.45;EY.lid=max(0,EY.lid-dt);},
 draw(g){const x=EY.x+EY.px,y=EY.y+EY.py,wide=EY.stare>0;g.save();g.beginPath();g.ellipse(EY.x,EY.y,174,104,0,0,TAU);g.clip();g.beginPath();g.ellipse(x,y,62,58,0,0,TAU);inked('#22b5ae',4);g.strokeStyle='#8ff5e0';g.lineWidth=3;g.beginPath();for(let i=0;i<16;i++){const a=i*.3927;g.moveTo(x+cos(a)*32,y+sin(a)*30);g.lineTo(x+cos(a)*53,y+sin(a)*49);}g.stroke();const pr=wide?18+sin(T*20)*1.5:29+sin(T)*2;circle(x,y,pr,'#160a26');circle(x-19,y-20,10,'#fff');circle(x+16,y+17,5,'rgba(255,255,255,.8)');
  if(EY.lid>0){const q=sin(EY.lid/.5*PI);g.fillStyle='#d98aa8';g.fillRect(EY.x-180,EY.y-108,360,110*q);g.fillRect(EY.x-180,EY.y+108-110*q,360,110*q);g.strokeStyle='#8a3f64';g.lineWidth=5;g.beginPath();g.moveTo(EY.x-178,EY.y-108+110*q);g.lineTo(EY.x+178,EY.y-108+110*q);g.stroke();}g.restore();if(wide)label(Math.ceil(EY.stare)+'...',EY.x,EY.y-130,'#fff',22);}});
thing({x:EY.x,y:2090,r:95,up:20,verb:'Stare',title:'Staring contest!',text:['Do not blink. Do NOT blink. It has never lost.','Rematch! It has been practicing. On a wall.'],act(){EY.stare=4;}});
sight(EY.x,2110,150,'The Big Eye','It sees you. It thinks your hair is neat.');
think(7600,1700,120,'Is that... is it looking at ME?');
// eye flowers that turn to follow Eli
[[7440,1760],[7390,1990],[7460,2170],[7660,2220],[7860,2215],[8040,2130],[8090,1850],[7960,1720]].forEach(([x,y],i)=>{const h=44+i%3*18,c=['#ff9a3d','#7a5bff','#ff5fa8','#3fb87a'][i%4];solid(x,y-4,9);live({x,y:y-h/2,w:70,h:h+60,sortY:y,draw(g){const s=sin(T*1.6+i)*5,d=far(x,y-h)||1,ex=x+s,ey=y-h;oval(x+3,y+1,13,4,'rgba(60,10,50,.3)');for(const[q,w]of[[OUT,9],['#5a9a5a',5]]){g.strokeStyle=q;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-s*2,y-h*.5,ex,ey);g.stroke();}for(let k=0;k<7;k++)circle(ex+cos(k*.8976+.4)*15,ey+sin(k*.8976+.4)*15,7,c);g.beginPath();g.arc(ex,ey,13,0,TAU);inked('#fffdf4',2.6);circle(ex+(P.x-x)/d*5,ey+(P.y-y+h)/d*5,6,OUT);}});});
light(EY.x,EY.y,270,.75,'#ffd0e4');light(7440,2100,150,.5,'#ff9ad1');light(8050,1900,150,.5,'#ff9ad1');

/* ================================================================
   HIDDEN CHESTS, AND THE MONSTERS WHO ARE NOT SO FRIENDLY
   ================================================================ */
CHESTS.push({x:4990,y:-1800,goo:50},{x:7885,y:-1500,goo:50},{x:9172,y:1738,goo:50});
SPAWNS.push(
 ['crit',5660,-1770],['crit',5690,-1745],['spit',5740,-1790],            // deep in the mushrooms, after the damp spots
 ['sham',5000,-130],['sham',5050,-105],                                   // poking the back row of flamingos
 ['armor',6480,-1830],['spit',6560,-1850],                                // sulking behind the tower, nobody gave them a radio
 ['armor',8130,-1760],['spit',8070,-1800],                                // trying to eat a crystal
 ['armor',9380,-900],['spit',9330,-850],                                  // kicked out of the garden
 ['crit',9400,880],['crit',9430,910],
 ['armor',7330,1560],['sham',7390,1590],['crit',7300,1600],               // on the way home from the market
 ['armor',8640,2265],['armor',8710,2275],['spit',8570,2270]);             // they want to play golf and nobody asked them
})();

/* ================================================================
   ART: everything below only DRAWS. No game rules live here, so it is
   safe to play with colors and shapes. (Made by the art pack in v1.)
   ================================================================ */
function glowAt(x,y,r,col,a,add){
 let s=GFX.glow[col];
 if(!s){s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=gr;g.fillRect(0,0,64,64);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,64,64);GFX.glow[col]=s;}
 // where does it land on screen? skip it when it is off screen
 const m=ctx.getTransform(),cw=ctx.canvas.width,ch=ctx.canvas.height,sx=m.a*x+m.c*y+m.e,sy=m.b*x+m.d*y+m.f,sr=r*Math.hypot(m.a,m.b);
 if(sx<-sr||sy<-sr||sx>cw+sr||sy>ch+sr)return;
 const al=ctx.globalAlpha*(a==null?1:a);if(al<.02)return;
 if(sr>cw*.03)return; // big soft glows are slow on iPads and barely show in daylight, so skip them
 const pa=ctx.globalAlpha;ctx.globalAlpha=al;if(add)ctx.globalCompositeOperation='lighter';
 ctx.drawImage(s,x-r,y-r,r*2,r*2);
 ctx.globalAlpha=pa;if(add)ctx.globalCompositeOperation='source-over';
}
function oval(x,y,rx,ry,col,rot){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot||0,0,6.283);ctx.fill();}
function inked(col,lw){ctx.fillStyle=col;ctx.fill();ctx.lineWidth=lw||2.2;ctx.strokeStyle=OUT;ctx.lineJoin='round';ctx.stroke();}
function star(x,y,r,col,rot){ctx.fillStyle=col;ctx.beginPath();for(let i=0;i<10;i++){const a=(rot||0)+i*.6283,q=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}ctx.closePath();ctx.fill();}
function dizzyStars(x,y,rx,n){for(let i=0;i<(n||3);i++){const a=T*5+i*6.283/(n||3);star(x+Math.cos(a)*rx,y+Math.sin(a)*rx*.35,5,GOLD,T*3);}}
function bang(x,y,size){const s=size||24,p=1+Math.max(0,Math.sin(T*18))*.12;ctx.save();ctx.translate(x,y);ctx.scale(p,p);ctx.font=s+"px 'Luckiest Guy',Impact,sans-serif";ctx.textAlign='center';ctx.lineWidth=5;ctx.lineJoin='round';ctx.strokeStyle=OUT;ctx.strokeText('!',0,0);ctx.fillStyle=GOLD;ctx.fillText('!',0,0);ctx.restore();}
function hpPip(x,y,frac){rr(ctx,x-18,y-4,36,7,3.5);ctx.fillStyle='rgba(15,5,30,.8)';ctx.fill();if(frac>0){rr(ctx,x-16.5,y-2.5,33*frac,4,2);ctx.fillStyle='#ff6b8b';ctx.fill();}}
function circle(x,y,r,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();}
function blob(x,y,r,col,lw){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();ctx.lineWidth=lw||3;ctx.strokeStyle=OUT;ctx.stroke();}
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);}
function label(t,x,y,col,size){ctx.font=`800 ${size||13}px Nunito,sans-serif`;ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(15,5,30,.85)';ctx.lineJoin='round';ctx.strokeText(t,x,y);ctx.fillStyle=col||'#fff';ctx.fillText(t,x,y);}
function heart(x,y,s,col){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y+s*.35);ctx.bezierCurveTo(x,y-s*.1,x-s*.6,y-s*.1,x-s*.6,y+s*.3);ctx.bezierCurveTo(x-s*.6,y+s*.6,x,y+s*.8,x,y+s);ctx.bezierCurveTo(x,y+s*.8,x+s*.6,y+s*.6,x+s*.6,y+s*.3);ctx.bezierCurveTo(x+s*.6,y-s*.1,x,y-s*.1,x,y+s*.35);ctx.fill();}
function bolt(x,y,s,col){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x+s*.15,y);ctx.lineTo(x-s*.4,y+s*.55);ctx.lineTo(x,y+s*.55);ctx.lineTo(x-s*.15,y+s);ctx.lineTo(x+s*.4,y+s*.4);ctx.lineTo(x,y+s*.4);ctx.closePath();ctx.fill();}
function eyes(x,y,s,lx,ly,col){for(const o of[-1,1]){blob(x+o*s,y,s*.8,col||'#fff',1.5);circle(x+o*s+lx*s*.3,y+ly*s*.3,s*.4,'#111');}}
function mixCol(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),Bc=p(b);return'rgb('+A.map((v,i)=>Math.round(v+(Bc[i]-v)*t)).join(',')+')';}
function gInk(g,col,lw){g.fillStyle=col;g.fill();g.lineWidth=lw||2;g.strokeStyle=OUT;g.lineJoin='round';g.stroke();}
function gOval(g,x,y,rx,ry,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.283);g.fill();}
function gShadow(g,x,y,rx,ry){gOval(g,x,y,rx,ry,'rgba(10,0,25,.28)');}
function gText(g,t,x,y,size,col,font){g.font=(font||'800 ')+size+'px Nunito,sans-serif';g.textAlign='center';g.fillStyle=col;g.fillText(t,x,y);}
function gVine(g,pts,lw,seed){ // a twisting purple vine with thorns and little glowing buds
 let s=seed||7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 g.lineCap='round';g.lineJoin='round';
 const path=()=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));};
 path();g.strokeStyle=OUT;g.lineWidth=lw+3;g.stroke();path();g.strokeStyle='#5a1fb3';g.lineWidth=lw;g.stroke();
 path();g.strokeStyle='rgba(190,140,255,.45)';g.lineWidth=lw*.3;g.stroke();
 for(let i=1;i<pts.length;i+=2){const [x,y]=pts[i],a=R()*6.283;
  g.beginPath();g.moveTo(x+Math.cos(a)*lw*.4,y+Math.sin(a)*lw*.4);g.lineTo(x+Math.cos(a)*(lw*.5+5),y+Math.sin(a)*(lw*.5+5));g.lineTo(x+Math.cos(a+.5)*lw*.4,y+Math.sin(a+.5)*lw*.4);g.fillStyle='#f3e4ff';g.fill();
  if(R()<.35){g.beginPath();g.arc(x+Math.cos(a+3)*(lw*.6+2),y+Math.sin(a+3)*(lw*.6+2),2.6,0,6.283);gInk(g,'#ff7ad9',1.4);}}
}
const GFX={glow:{},trail:[],splats:[],tree:{},lastWalk:0,moving:false};
const SKIN='#f6c9a0',LIME='#b6ff3b',GOLD='#ffcf3b',TEAL='#3df5c8';
const lighter=(c,t)=>mixCol(c,'#ffffff',t),darker=(c,t)=>mixCol(c,'#1a0d2b',t);
const WALL_COLS=['#f3e6c8','#dfe9f2','#f2d9d0','#e3eecf','#e9dff2'],DOOR_COLS=['#c0504d','#2e6bff','#2b9a6e','#8a5a32'],ROOF_COLS=['#c0504d','#4f81bd','#9bbb59','#d38b3a','#8064a2'];
function drawMelee(kind,hx,hy,ang,charge,k){
 k=k||1;const c=Math.cos(ang)*k,s=Math.sin(ang)*k;ctx.save();ctx.translate(hx,hy);ctx.rotate(ang);ctx.scale(k,k);if(P.pw&&P.pw.fire>0)glowAt(30,0,13+Math.sin(T*30)*2,'#ff8a3d',.8,true);ctx.lineCap='round';
 if(kind==='hammer'){
  ctx.strokeStyle=OUT;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(27,0);ctx.stroke();ctx.strokeStyle='#8a5a32';ctx.lineWidth=3.5;ctx.stroke();
  rr(ctx,22,-10,14,20,3);inked('#9aa3b5');ctx.fillStyle='#c9d1e0';ctx.fillRect(24,-8,4,16);ctx.fillStyle='#ff6b8b';ctx.fillRect(22,-2,14,4);
 }else if(kind==='stick'){
  ctx.strokeStyle=OUT;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(36,0);ctx.stroke();ctx.strokeStyle='#e8e2d4';ctx.lineWidth=4.5;ctx.stroke();
  ctx.beginPath();ctx.moveTo(36,0);ctx.quadraticCurveTo(42,1,43,8);ctx.strokeStyle=OUT;ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle='#2e6bff';ctx.lineWidth=4.5;ctx.stroke();
  ctx.strokeStyle='#ff4d6d';ctx.lineWidth=4.5;for(const k of[6,12]){ctx.beginPath();ctx.moveTo(k,-.1);ctx.lineTo(k+2,.1);ctx.stroke();}
 }else if(kind==='plunger'){ // a toilet plunger: a wooden stick and a red rubber cup
  ctx.strokeStyle=OUT;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(27,0);ctx.stroke();ctx.strokeStyle='#e0b070';ctx.lineWidth=3.6;ctx.stroke();
  ctx.beginPath();ctx.moveTo(25,-3.5);ctx.quadraticCurveTo(27,-9.5,36,-10.5);ctx.lineTo(36,10.5);ctx.quadraticCurveTo(27,9.5,25,3.5);ctx.closePath();inked(MELEE.plunger.isPlus?'#ffc62e':'#e8404a',2.2);
  rr(ctx,34.5,-12,5,24,2.4);inked(MELEE.plunger.isPlus?'#d98a1e':'#b8283a',2);ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(28.5,-5.5);ctx.lineTo(33,-7.2);ctx.stroke();
 }else if(kind==='broom'){ // a broken broom: a stick with a few straws left
  ctx.strokeStyle=OUT;ctx.lineWidth=6.5;ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(30,0);ctx.stroke();ctx.strokeStyle='#c9a06a';ctx.lineWidth=3.2;ctx.stroke();
  ctx.beginPath();ctx.moveTo(28,-4);ctx.lineTo(38,-7);ctx.lineTo(39,5);ctx.lineTo(28,4);ctx.closePath();inked('#e8c860',1.8);
  ctx.strokeStyle='#b8902e';ctx.lineWidth=1;for(const k of[-3,0,3]){ctx.beginPath();ctx.moveTo(30,k);ctx.lineTo(38,k*1.6);ctx.stroke();}
 }else{ // the trusty bat with nails
  ctx.beginPath();ctx.moveTo(-3,-2);ctx.lineTo(18,-3.2);ctx.quadraticCurveTo(36,-5.5,36,0);ctx.quadraticCurveTo(36,5.5,18,3.2);ctx.lineTo(-3,2);ctx.closePath();inked('#c08a52',2.4);
  ctx.strokeStyle='rgba(255,235,200,.55)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(8,-1.3);ctx.lineTo(31,-2.4);ctx.stroke();
  ctx.fillStyle='#e9eef5';for(const k of[13,17]){ctx.fillRect(k,-3.6,2.6,7.2);}                                   // tape
  ctx.strokeStyle='#dfe6ee';ctx.lineWidth=1.6;for(const[k,d]of[[24,-1],[28,1],[32,-1]]){ctx.beginPath();ctx.moveTo(k,d*3);ctx.lineTo(k+1.5,d*8);ctx.stroke();} // nails
 }
 if(charge>0){ctx.restore();glowAt(hx+c*32,hy+s*32,10+charge*16,GOLD,.5+charge*.4,true);return;}
 ctx.restore();
}
function drawRanged(kind,gx,gy,f){
 const a=Math.atan2(f.y,f.x);ctx.save();ctx.translate(gx,gy);ctx.rotate(a);if(Math.abs(a)>1.571)ctx.scale(1,-1);
 if(kind==='blaster'){drawGoozooka();ctx.restore();return;}
 const col=RANGED[kind]?RANGED[kind].col:'#7fd8ff';
 rr(ctx,-2,-3.4,kind==='spread'?13:16,6.8,2.5);inked(col,2);
 ctx.fillStyle='#fff';ctx.fillRect(1,-2,6,1.6);if(gunPart()){ctx.fillStyle=GUNPARTS[gunPart()].col;ctx.fillRect(7,-3,3,6);}
 if(kind==='spread'){ctx.beginPath();ctx.moveTo(11,-3.4);ctx.lineTo(18,-6.5);ctx.lineTo(18,6.5);ctx.lineTo(11,3.4);ctx.closePath();inked('#ffcf3b',2);}
 else if(kind==='bouncer'){ctx.beginPath();ctx.arc(15,0,4.6,0,6.283);inked('#eaffc4',2);}
 else{ctx.fillStyle='#fff27a';ctx.fillRect(13,-1.6,3,3.2);}
 rr(ctx,0,2,5,6,1.5);inked('#2b3a6b',1.8);
 ctx.restore();
}
/* ---------- Eli ----------
   Change his colors here. */
const ELI={skin:'#ffd9bd',hair:'#85592f',hairLight:'#b98a56',hairDark:'#553719',hairShort:'#987049',eyes:'#8fb8a2',freckle:'#c98659',
 shirt:'#4b4a5a',shirtLight:'#6a6980',shirtDark:'#34333f',print:'#35bdf2',jeans:'#4d78bd',shoes:'#f4f4fa',
 bear:'#5fa4f0',bearTummy:'#d3e6fb',scarf:'#f0353f',scarfDark:'#b81f33',glove:'#2f2d3c',laces:'#ff4d6d'};
// his messy hair: long and swept over on top, short at the sides. bx,by nudge the tips so it bounces when he moves
// topOnly = just the outline over the top, without the fringe
function drawEliHair(hx,hy,f,bx,by,topOnly){
 const away=f.y<-.3,side=Math.abs(f.x),s=f.x<-.3?-1:1,R=10.6;
 ctx.beginPath();
 // the messy outline, from his left ear over the top to the right one
 const tips=[[-2.9,.9],[-2.48,2.4],[-2.0,2.7],[-1.5,3.7],[-1.0,3],[-.52,2.6],[-.14,1.2]];
 ctx.moveTo(hx-R*s,hy+1);
 for(const[a0,t]of tips){const a=s>0?a0:-Math.PI-a0,lean=.24*s;
  const v=a-.2*s,u=a+.02*s;ctx.lineTo(hx+Math.cos(v)*(R-.2),hy+Math.sin(v)*(R-.2));
  ctx.quadraticCurveTo(hx+Math.cos(u)*(R+t+.6),hy+Math.sin(u)*(R+t+.6),hx+Math.cos(a+lean)*(R+t)+bx*t*.4,hy+Math.sin(a+lean)*(R+t)+by*t*.35);}
 if(topOnly){ctx.lineTo(hx+R*s,hy+1);return;}
 // the bottom edge: hair falling over his forehead, or down the back of his head
 const edge=away?[[1,1],[.72,4.6],[.5,2.6],[.2,5.4],[-.1,3],[-.4,5.2],[-.62,2.8],[-.85,4.4],[-1,1]]
  :side>.55?[[1.02,-3.4],[.86,.4],[.66,-2.6],[.42,-.4],[.2,-3.2],[-.05,-1],[-.24,-2.2],[-.42,.6],[-.66,4.6],[-.8,3],[-1,3.6]]
  :[[1,0],[.84,2.4],[.6,-1.2],[.42,1.2],[.16,-2.8],[-.06,-.8],[-.34,-3.8],[-.6,-2.2],[-.84,-1.6],[-1,1]];
 const pts=edge.map(([x,y])=>[hx+x*R*s,hy+y+(away?0:f.y*1.2)]);
 for(const q of pts)ctx.lineTo(q[0],q[1]);
 ctx.closePath();
}
// just his head. now = what he's busy with (left out on the campfire screen)
function drawEliHead(hx,hy,f,hat,now){
 const{busy,swinging,mv,w}=now||{busy:false,swinging:false,mv:0,w:0},away=f.y<-.3;
 const ear=(x,y)=>{ctx.beginPath();ctx.ellipse(x,y,2.4,3,0,0,6.283);ctx.fillStyle=ELI.skin;ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#b8745a';ctx.stroke();oval(x,y+.3,1,1.5,'#eda98c');};
 const side=Math.abs(f.x),sideways=side>.55;
 if(!sideways)for(const o of[-1,1]){ctx.beginPath();ctx.ellipse(hx+o*10.4-f.x*3,hy+2.6,2.4,3,0,0,6.283);inked(ELI.skin,1.9);}
 ctx.beginPath();ctx.arc(hx,hy,10.2,0,6.283);inked(ELI.skin,2.4);
 // short hair at the sides and back
 ctx.save();ctx.beginPath();ctx.arc(hx,hy,9.1,0,6.283);ctx.clip();
 ctx.fillStyle=ELI.hairShort;
 if(away)ctx.fillRect(hx-12,hy-12,24,19.5);
 else if(sideways){ctx.beginPath();ctx.ellipse(hx-f.x*8.4,hy-2.5,7.6,9.6,0,0,6.283);ctx.fill();}
 else for(const o of[-1,1])ctx.fillRect(hx+o*9-1.6,hy-6,3.2,7.4);
 ctx.restore();
 if(f.y>-.55){ // face
  ctx.save();ctx.beginPath();ctx.arc(hx,hy,9.2,0,6.283);ctx.clip();
  const ex=hx+f.x*3.5,ey=hy+2.5+f.y*1.6,blinkNow=(T*.37+.2)%1<.035,ouch=A.hurt>0,squint=busy?.72:1;
  ctx.fillStyle='rgba(255,120,120,.42)';for(const o of[-1,1]){ctx.beginPath();ctx.ellipse(ex+o*6,ey+3,2.1,1.4,0,0,6.283);ctx.fill();}
  // freckles over his nose and cheeks
  for(const[a,b]of[[-6.6,2.3],[-5.1,3.3],[-3.9,2.5],[-1.1,1.9],[.7,2.4],[3.7,2.6],[5,3.4],[6.4,2.3]])circle(ex+a,ey+b,.62,ELI.freckle);
  ctx.lineCap='round';
  if(ouch){ctx.strokeStyle='#24152e';ctx.lineWidth=1.6;for(const o of[-1,1]){ctx.beginPath();ctx.moveTo(ex+o*5,ey-2);ctx.lineTo(ex+o*2.2,ey);ctx.lineTo(ex+o*5,ey+2);ctx.stroke();}oval(ex,ey+4.7,2.2,1.8,'#7a2d3a');}
  else{
   for(const o of[-1,1]){const x=ex+o*3.7;
    if(blinkNow){ctx.strokeStyle='#24152e';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x-1.8,ey+.4);ctx.lineTo(x+1.8,ey+.4);ctx.stroke();continue;}
    oval(x,ey,2.35,2.75*squint,'#24152e');oval(x+f.x*.25,ey+.35,1.65,1.95*squint,ELI.eyes);oval(x+f.x*.4,ey+.2,1.05,1.35*squint,'#1b1422');circle(x+.8,ey-1*squint,.72,'#fff');}
   if(busy){ctx.strokeStyle=ELI.hairDark;ctx.lineWidth=1.5;for(const o of[-1,1]){ctx.beginPath();ctx.moveTo(ex+o*5.8,ey-4.6);ctx.lineTo(ex+o*1.9,ey-3);ctx.stroke();}
    if(swinging)oval(ex,ey+4.9,2.5,2,'#7a2d3a');else{rr(ctx,ex-2.8,ey+3.6,5.6,2.6,1);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#24152e';ctx.lineWidth=1;ctx.stroke();}}
   else if(P.healT>0||A.tired>.4)oval(ex,ey+4.6,1.4+A.tired*.8,1.6+A.tired*.6*Math.sin(T*9),'#7a2d3a');
   else{ // a big toothy grin, a bit crooked, and one eyebrow up
    ctx.strokeStyle=ELI.hairDark;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(ex-5.6,ey-3.3);ctx.lineTo(ex-1.9,ey-3.1);ctx.moveTo(ex+1.9,ey-3.6);ctx.quadraticCurveTo(ex+4,ey-5.4,ex+5.8,ey-4);ctx.stroke();
    ctx.save();ctx.translate(ex,ey+4);ctx.rotate(-.15);ctx.translate(-ex,-ey-4);
    const m=ey+3.4,g=()=>{ctx.beginPath();ctx.moveTo(ex-3.7,m);ctx.quadraticCurveTo(ex,m+1,ex+3.7,m);ctx.quadraticCurveTo(ex+2.6,m+3.6,ex,m+3.6);ctx.quadraticCurveTo(ex-2.6,m+3.6,ex-3.7,m);ctx.closePath();};
    g();ctx.fillStyle='#8a3340';ctx.fill();ctx.save();ctx.clip();ctx.fillStyle='#fff';ctx.fillRect(ex-4,m-.5,8,2.5);ctx.restore();g();ctx.lineWidth=1;ctx.strokeStyle='#5c2030';ctx.stroke();ctx.restore();}
  }
  ctx.restore();
 }
 // the messy hair on top, and a hat if he's wearing one
 const hbx=-A.leanX*1.6+Math.sin(T*1.9)*.25,hby=Math.sin(w*2-1.4)*1.3*mv-A.sq*6;
 drawEliHair(hx,hy,f,hbx,hby);ctx.fillStyle=ELI.hair;ctx.fill();ctx.lineJoin='round';ctx.lineWidth=1;ctx.strokeStyle='#38200f';ctx.stroke();ctx.beginPath();drawEliHair(hx,hy,f,hbx,hby,true);ctx.lineWidth=2.3;ctx.strokeStyle=OUT;ctx.stroke();
 ctx.save();drawEliHair(hx,hy,f,hbx,hby);ctx.clip();ctx.lineCap='round';
 {const q=f.x<-.3?-1:1;ctx.strokeStyle=ELI.hairLight;ctx.lineWidth=1.7;for(const[a,b,c,d]of[[-6,-7,-2,-11.5],[-2.5,-5.5,3,-10.5],[2.5,-4.5,7.5,-7.5]]){ctx.beginPath();ctx.moveTo(hx+a*q,hy+b);ctx.quadraticCurveTo(hx+(a+.6)*q,hy+d,hx+c*q+2*q,hy+d+1);ctx.stroke();}
  ctx.strokeStyle=ELI.hairDark;ctx.lineWidth=1;for(const[a,b,c,d]of[[-4.5,-4,-1,-8.5],[1,-2.5,5,-7]]){ctx.beginPath();ctx.moveTo(hx+a*q,hy+b);ctx.quadraticCurveTo(hx+a*q,hy+d,hx+c*q,hy+d);ctx.stroke();}}
 ctx.restore();
 if(sideways)ear(hx+(away?f.x*6.4:-Math.sign(f.x)*(11.4-7*side)),hy+3.4);
 if(hat)drawHat(hat,hx,hy-Math.max(0,-hby)*.5,f,hbx+A.leanX*-1.5);else wornLamp(hx,hy,f);
}
function drawEli(){
 drawCharge();
 if(phase==='dead')return;
 if(crawl){drawCrawl();return;}
 const{x,y}=P,f=A.look,rolling=P.rollT>0,S=P.swing,M=MELEE[P.melee];
 // speed ghosts while rolling
 if(rolling||slipK()>0){const g=GFX.trail,l=g[g.length-1];if(!l||Math.hypot(l.x-x,l.y-y)>9)g.push({x,y,t0:T});}
 for(const g of GFX.trail){const a=.2-(T-g.t0);if(a>0){ctx.globalAlpha=a*2;oval(g.x,g.y-2,10,11,'#8fdcf7');}}ctx.globalAlpha=1;
 GFX.trail=GFX.trail.filter(g=>T-g.t0<.2);
 // jumping for the hammer's ground pound
 const air=A.air,flip=S&&S.pound&&S.started&&S.t<S.act?ease(S.t/S.act)*6.283*(P.face.x<0?-1:1):0;
 oval(x,y+12,12-air*.12,4.6-air*.05,'rgba(10,0,25,.32)');
 drawSwoosh();
 if(P.iT>0&&!rolling&&A.hurt<=.2&&Math.floor(T*20)%2)return;
 if(rolling){drawScarf(0,0);drawEliBall();label('Eli',x,y-33,'#fff',12);return;}
 const away=f.y<-.3,wu=windingUp(),swinging=!!S&&S.t<S.act+.1&&!wu,winding=wu>0||P.charging&&P.charge>.03,full=P.chargeFull||wu>.7,mv=A.mv;
 const jg=P.jog*mv,w=P.walk,bob=-Math.abs(Math.sin(w))*(2.6+2.2*jg)*mv+Math.sin(T*2.6)*.45*(1-mv)+A.push*P.face.y*.45,charge=wu?.6+wu*.6:winding?Math.min(1,P.charge/TUNE.chargeTime):0;
 const sq=clamp(A.sq+charge*.13+A.tired*.05*(1+Math.sin(T*9)),-.3,.35),shiver=full?Math.sin(T*70)*.7:0,jig=stop>0&&A.hurt>.25?(Math.random()-.5)*4:0;
 ctx.save();ctx.translate(x+shiver+jig,y-air+12);ctx.rotate(A.leanX*(.09+.1*jg)+slipK()*(P.slipDir||1)*.75-(winding?f.x*.1*charge:0)+(S&&S.started&&S.t<S.act+.12?f.x*.12:0)-(A.hurt>0?f.x*.22*A.hurt/.35:0));ctx.scale(1+sq*.8,1-sq);ctx.translate(0,-12);
 if(flip){ctx.translate(0,-3);ctx.rotate(flip);ctx.translate(0,3);}   // a flip on the way down with the hammer
 // his joints. The hips and chest move ahead of the feet, and the head follows a beat later
 const lx=A.leanX*2+A.push*P.face.x,ly=A.leanY*(1.2+1.2*jg)+A.push*P.face.y*.5,hb=-Math.abs(Math.sin(w-.5))*2.2*mv,sway=Math.sin(w)*mv,cy=bob-1;
 const ang=A.ang,busy=swinging||winding,reach=swinging?13:busy?9:7.5,sd=f.x>=0?1:-1,wide=Math.abs(f.y),side=Math.abs(f.x)>.55;
 const Y=STYLE[P.melee],sp=S&&S.started?clamp(S.t/S.act,0,1):0,arcY=M.slam?0:swinging?-Y.high*Math.pow(2*sp-1,2)+Y.low*(1-Math.pow(2*sp-1,2)):winding?-Y.high:0;   // the hands go down and up again
 const mix=(a,b)=>({x:a.x+(b.x-a.x)*A.busy,y:a.y+(b.y-a.y)*A.busy}),step=Math.sin(w)*mv;
 // shoulders: far apart when he looks at us, close together from the side. W = the arm with the weapon, O = the other one
 const tw=A.twist*1.5,W={x:lx-sd*wide*6.2+f.x*(side?.6:0)+tw*.5,y:cy-5.2+(side?.7:0)},O={x:lx+sd*wide*6.2+f.x*(side?1.6:0)-tw*.5,y:cy-5.2-(side?.5:0)};
 // ---- hands ----
 const wh=mix({x:lx-sd*wide*9+f.x*(5.6-step*1.4),y:cy+3.4-wide*step*1.6-jg*(1.5+step*2)},
  {x:lx+Math.cos(ang)*reach*(.4+.6*A.k),y:bob-1+Math.sin(ang)*reach*.8*A.k+(M.slam&&Math.sin(ang)<0?-7:1)+arcY});
 // hands held up high go next to his head, so his arms don't vanish behind it
 const lift=away?0:clamp(-Math.sin(ang)*1.4-.2,0,1)*A.busy;if(lift){const to=lx+(M.slam?-sd:clamp(Math.cos(ang)*3,-1,1))*12;if(M.slam||Math.abs(wh.x-lx)<12)wh.x+=(to-wh.x)*lift;}
 const gunOut=A.gunT>0&&P.ranged!=='none'&&!busy,gf=P.face;
 const oh=gunOut?{x:lx+gf.x*(13-A.recoil*5),y:cy-1.5+gf.y*9-A.recoil}
  :busy?{x:wh.x+Math.cos(ang)*5*A.k,y:wh.y+Math.sin(ang)*5*A.k}                    // both hands on the handle
  :{x:lx+sd*wide*(9.4-1.5*jg)-f.x*(1-3*jg+step*(6.5+1.5*jg)),y:cy+5-Math.abs(step)*1.4+wide*step*(2+2*jg)-jg*(3.6-(1-wide)*step*2.6)};
 // an arm: shoulder, elbow, hand. The elbow bends away from his body, or down when he reaches
 const arm=(s,h,out)=>{const d=Math.hypot(h.x-s.x,h.y-s.y),l=Math.max(6,d*.53),e=elbow(s,h,l,l,(h.x-s.x)*.2+out*(h.y>s.y?1:-1)*3>0?-1:1);if(e.y<Math.min(s.y,h.y)-1){e.y=Math.min(s.y,h.y)-1;}
  const c=lerp2(s,e,.56);ctx.lineCap='round';ctx.lineJoin='round';
  bendPath(s,e,h);ctx.strokeStyle=OUT;ctx.lineWidth=6.1;ctx.stroke();ctx.strokeStyle=ELI.skin;ctx.lineWidth=3.7;ctx.stroke();
  ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(c.x,c.y);ctx.strokeStyle=OUT;ctx.lineWidth=7.2;ctx.stroke();ctx.strokeStyle=ELI.shirt;ctx.lineWidth=4.9;ctx.stroke();            // the T-shirt sleeve
  ctx.save();ctx.translate(-.7,-.8);ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(c.x,c.y);ctx.strokeStyle=ELI.shirtLight;ctx.lineWidth=1.5;ctx.stroke();ctx.restore();};
 // a fist in a glove, with his fingers around whatever lies at angle a
 const hand=(h,a)=>{ctx.save();ctx.translate(h.x,h.y);ctx.rotate(a||0);rr(ctx,-3,-3.1,6,6.2,2.6);inked(ELI.glove,1.8);rr(ctx,-2.5,.1,5,2.7,1.3);ctx.fillStyle=ELI.skin;ctx.fill();ctx.strokeStyle='#b8745a';ctx.lineWidth=.6;ctx.beginPath();for(const k of[-.9,.8]){ctx.moveTo(k,.5);ctx.lineTo(k,2.5);}ctx.stroke();ctx.restore();};
 const wBehind=busy?Math.sin(ang)<-.15:!away;
 const weapon=()=>{const big=(M.len/37)*(swinging&&!M.slam?1.18:1);drawSlamStreak(wh.x,wh.y,M.len*1.05);
  // see-through copies of the weapon where it just was
  if(S&&S.started&&S.t<S.act)for(const[n,o]of[[3,.18],[2,.34]]){const q=A.trail[A.trail.length-n];if(!q)continue;ctx.save();ctx.globalAlpha=o;ctx.translate(wh.x,wh.y);ctx.rotate(q.a);ctx.scale(q.k,1);drawMelee(P.melee,0,0,0,0,big);ctx.restore();}
  ctx.save();ctx.translate(wh.x,wh.y);ctx.rotate(ang);ctx.scale(A.k,1);ctx.translate(-wh.x,-wh.y);drawMelee(P.melee,wh.x-(busy?0:3),wh.y,0,wu||(full?1:0),big);ctx.restore();
  if(A.glint>0){const g=A.glint/.3,L=M.len*A.k;star(wh.x+Math.cos(ang)*L,wh.y+Math.sin(ang)*L,16*Math.sin(g*Math.PI)+3,'#fff',T*6);}};
 // ---- head, worked out early: raised arms must know where his face is ----
 const hx=lx*1.3+f.x*1.5+(A.hurt>0?-f.x*3*A.hurt/.35:0),hy=-18.2+hb+ly*.4+A.tired*1.5;
 const mainHand=()=>{arm(W,wh,-sd);hand(wh,busy?ang:-.3*sd);},offHand=()=>{arm(O,oh,sd);if(gunOut){drawRanged(P.ranged,oh.x,oh.y,gf);if(A.recoil>.55)star(oh.x+gf.x*22,oh.y+gf.y*22,11,'#fff7c2',T*9);}hand(oh,gunOut?Math.atan2(gf.y,gf.x):busy?ang:.3*sd);};
 // when each arm gets drawn: 0 = behind his body, 1 = over his body but behind his head, 2 = over everything
 const over=(s,h)=>!away&&hidesFace(s.x,s.y,(s.x+h.x)/2,(s.y+h.y)/2,h.x,h.y,7,hx,hy+2,8,7)?1:2;
 const wWhen=busy?wBehind?0:over(W,wh):over(W,wh),oWhen=gunOut?gf.y<-.2?0:over(O,oh):busy?wBehind?0:over(O,oh):away||side?0:over(O,oh);
 if(wBehind)weapon();
 if(!oWhen)offHand();if(!wWhen)mainHand();
 // ---- legs: the feet swing along the way he's walking, and the knees bend ----
 {const vx=mv>.05?A.leanX:0,vy=mv>.05?A.leanY:0,vl=Math.hypot(vx,vy)||1,ux=vx/vl,uy=vy/vl,spread=winding||swinging?1.4:1,legs=[];
 for(const o of[-1,1]){const ph=w+(o>0?Math.PI:0),st=Math.sin(ph)*(6.8+3*jg)*mv,up=Math.max(0,Math.cos(ph))*(4.6+3.4*jg)*mv;
  const stance=A.busy*(1-mv)*(S?1:.7),px=o*(2.4+wide*1.7)*spread+o*P.face.x*4.4*stance,py=-o*f.x*1.2+o*P.face.y*2.2*stance;   // one foot in front when he fights
  legs.push({h:{x:lx*.8+o*(1.4+wide*1.7),y:3.6+bob*.7},k:up,f:{x:px+ux*st+f.x*.8,y:11+py+uy*st*.55-up}});}
 legs.sort((a,b)=>a.f.y-b.f.y);
 for(const l of legs){const an={x:l.f.x-f.x*.4,y:l.f.y-2.6},kn={x:(l.h.x+an.x)/2+f.x*(.5+l.k*.7),y:(l.h.y+an.y)/2-l.k*.25};ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(l.h.x,l.h.y);ctx.quadraticCurveTo(kn.x,kn.y,an.x,an.y);ctx.strokeStyle=OUT;ctx.lineWidth=7.4;ctx.stroke();ctx.strokeStyle=ELI.jeans;ctx.lineWidth=4.7;ctx.stroke();
  // red high-tops with white soles and toes
  const X=l.f.x+f.x*1.3,Yf=l.f.y;ctx.beginPath();ctx.ellipse(X,Yf-.2,3.5+Math.abs(f.x)*.9,3,0,0,6.283);inked(ELI.scarf,1.8);
  ctx.save();ctx.clip();ctx.fillStyle='#fff';ctx.fillRect(X-6,Yf+1.1,12,3);if(!away)oval(X+f.x*3.2,Yf+1.2,2.3,1.7,'#fff');ctx.restore();}}
 // ---- body, a little behind the bounce ----
 const packY=Math.sin(w*2-1)*1.1*mv;
 // Bear Bear, his blue teddy, rides along in the backpack and looks out over his shoulder
 const bear=()=>{const front=!away&&!side,x=lx+(front?10.4*sd:away?f.x*-8:-f.x*11.5),y=cy-(front?9:away?11:10.5)+packY*1.6;
  for(const o of[-1,1]){ctx.beginPath();ctx.arc(x+o*3.7,y-3.4,2.1,0,6.283);inked(ELI.bear,1.7);}
  ctx.beginPath();ctx.ellipse(x,y,4.9,4.5,0,0,6.283);inked(ELI.bear,1.9);oval(x-1.4,y-2.4,1.9,1,'rgba(255,255,255,.4)');
  const m=away?0:f.x*-.6;oval(x+m,y+1.7,2.5,1.9,'#e9dfcc');oval(x+m,y+.9,1,.7,OUT);for(const o of[-1,1])circle(x+m+o*2.1,y-.9,.75,OUT);};
 const pack=()=>{const px=lx-f.x*7.4,py=cy-2+packY,pw=away?12.5:side?9:15;bear();rr(ctx,px-pw/2,py-6,pw,12.4,4);inked('#2b9a6e',2.2);if(away||side){ctx.fillStyle='#237a57';ctx.fillRect(px-pw/2+2,py+1,pw-4,3.6);ctx.fillStyle=GOLD;ctx.fillRect(px-1,py-3.4,2,2);}
  if(P.ranged!=='none'&&!gunOut){ctx.save();ctx.translate(px-(away?-4:3)*sd,py-2);ctx.scale(.62,.62);drawRanged(P.ranged,0,0,{x:.25*sd,y:.97});ctx.restore();}};   // the blaster hangs on his pack
 if(!away){pack();drawScarf(x,y);}
 ctx.save();ctx.translate(lx,cy);ctx.rotate(sway*.05+A.twist*.12);
 // wide at the shoulders, narrow at the waist. From the side he's slimmer
 const sh=5+wide*2.4,wa=4.6+wide*1.1,bx=f.x*.5;
 shape([[-sh+2,-8.4],[-sh-.3,-8.2,-sh,-5],[-wa,-1,-wa,5.2],[0,6.8,wa,5.2],[wa,-1,sh,-5],[sh+.3,-8.2,sh-2,-8.4]]);inked(ELI.shirt,2.3);
 ctx.save();ctx.clip();ctx.fillStyle=ELI.shirtDark;ctx.fillRect(wa-2,-9,6,16);ctx.fillRect(-9,3.6,18,1.1);ctx.restore();
 ctx.fillStyle=ELI.shirtLight;rr(ctx,-sh+1.3,-5.4,1.6,6.4,.8);ctx.fill();
 if(!away){ // a bright blue lightning bolt on his chest. It slides around as his shoulders turn
  const cx=bx+f.x*2+A.twist*1.4;ctx.beginPath();for(const[a,b]of[[1.7,-4.4],[-2.7,.3],[-.5,.4],[-1.5,4],[2.8,-.9],[.7,-1]])ctx.lineTo(cx+a,b);ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=.9;ctx.strokeStyle='#1d5f8f';ctx.stroke();ctx.fillStyle=ELI.print;ctx.fill();}
 if(!away&&!side){ctx.strokeStyle='#2b9a6e';ctx.lineWidth=1.9;ctx.lineCap='butt';for(const o of[-1,1]){ctx.beginPath();ctx.moveTo(o*4.7+bx,-8);ctx.quadraticCurveTo(o*4.6+bx,-2.5,o*5.6+bx,1);ctx.stroke();}}
 ctx.restore();
 if(away)pack();
 if(wWhen===1)mainHand();if(oWhen===1)offHand();
 // the scarf around his neck
 ctx.beginPath();ctx.ellipse(lx+f.x*.8,cy-8,7.4-Math.abs(f.x)*.9,2.9,sway*.05,0,6.283);inked(ELI.scarf,2.1);
 if(!away){ctx.beginPath();ctx.ellipse(lx+f.x*2+sd*3.2,cy-6.5,2.2,1.9,0,0,6.283);inked(ELI.scarf,1.5);}
 else drawScarf(x,y);
 ctx.save();ctx.translate(hx,hy);ctx.scale(.9,.9);drawEliHead(0,0,f,P.hats.on,{busy,swinging,mv,w});ctx.restore();
 if(!wBehind)weapon();
 if(wWhen===2)mainHand();if(oWhen===2)offHand();
 if(busy&&!wBehind){if(wWhen===1)hand(wh,ang);if(oWhen===1)hand(oh,ang);}   // his fists always go around the handle
 ctx.restore();
 // out of breath: little sweat drops
 if(A.tired>.3)for(let i=0;i<2;i++){const q=(T*1.6+i/2)%1;ctx.globalAlpha=(1-q)*A.tired;oval(x+(i?11:-11)*(1+q*.4),y-26+q*q*14,1.8,2.8,'#8fdcff');}ctx.globalAlpha=1;
 if(P.healT>0){const jx=x+f.x*5+7,jy=y-18;rr(ctx,jx-4,jy-5,9,12,2);inked('#ff6b8b',2);ctx.fillStyle='#fff';ctx.fillRect(jx-2,jy-1,5,3);ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(jx-1,jy-5);ctx.lineTo(jx-4,jy-8);ctx.stroke();
  for(let i=0;i<3;i++){const p=(T*1.4+i/3)%1;ctx.globalAlpha=1-p;heart(x-10+i*10,y-31-p*16,6,'#7dff9b');}ctx.globalAlpha=1;}
 if(phase!=='title')label('Eli',x,y-air-35-(P.hats.on&&HATBOX[P.hats.on].tall||0),'#fff',12);
}
// a big Eli on the title screen. hero.js draws him
function drawTitleEli(){
 const c=$('titleEli'),game=ctx,tall=(P.hats.on&&HATBOX[P.hats.on].tall||0)>8,z=tall?2.25:2.62;ctx=c.getContext('2d');
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,330,330);ctx.setTransform(z,0,0,z,161,309);oval(0,1,24,4.5,'rgba(10,0,25,.4)');
 try{drawHero('stand',{item:h=>drawMelee('bat',h.x,h.y,-1.2,0,1.6)});}finally{ctx=game;}
}
// a somersault: chin on his chest, arms around his knees
function drawEliBall(){
 const p=1-P.rollT/TUNE.rollTime,s=P.rollDir.x<0?-1:1,hop=Math.sin(Math.min(1,p*1.25)*Math.PI)*7,st=.1*Math.sin(p*Math.PI);
 ctx.save();ctx.translate(P.x,P.y-1-hop);ctx.scale(s*(1+st),1-st);ctx.rotate((p*p*.35+p*.65)*6.283);ctx.translate(-1,1);
 rr(ctx,-13,-6,8,13,4);inked('#2b9a6e',2.2);ctx.fillStyle='#237a57';ctx.fillRect(-11.4,0,3,5);
 ctx.beginPath();ctx.ellipse(-2,1.6,7.6,8.6,-.35,0,6.283);inked(ELI.shirt,2.3);ctx.strokeStyle=ELI.shirtLight;ctx.lineWidth=1.6;ctx.lineCap='round';ctx.beginPath();ctx.arc(-2,1.6,5.6,2.7,3.9);ctx.stroke();
 ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-1,8);ctx.lineTo(8,3.4);ctx.lineTo(5,10.4);ctx.strokeStyle=OUT;ctx.lineWidth=7.4;ctx.stroke();ctx.strokeStyle=ELI.jeans;ctx.lineWidth=4.7;ctx.stroke();   // knees up
 ctx.beginPath();ctx.ellipse(6.6,12,4.3,3,.1,0,6.283);inked(ELI.scarf,1.8);ctx.save();ctx.clip();ctx.fillStyle='#fff';ctx.fillRect(0,13.3,14,3);oval(10.2,12.8,2,1.8,'#fff');ctx.restore();
 ctx.save();ctx.translate(4.4,-6.6);ctx.rotate(.45);ctx.scale(.84,.84);drawEliHead(0,0,{x:.95,y:.25},P.hats.on,{busy:true,swinging:false,mv:0,w:0});ctx.restore();
 ctx.beginPath();ctx.ellipse(-1.4,-3,4.6,2.4,.7,0,6.283);inked(ELI.scarf,1.6);
 bendPath({x:-2.6,y:0},{x:1.6,y:5.4},{x:8,y:5});ctx.strokeStyle=OUT;ctx.lineWidth=6.1;ctx.stroke();ctx.strokeStyle=ELI.skin;ctx.lineWidth=3.7;ctx.stroke();
 ctx.beginPath();ctx.moveTo(-2.6,0);ctx.lineTo(.2,3.4);ctx.strokeStyle=OUT;ctx.lineWidth=7.2;ctx.stroke();ctx.strokeStyle=ELI.shirt;ctx.lineWidth=4.9;ctx.stroke();
 rr(ctx,6,2.2,6,6,2.6);inked(ELI.glove,1.8);rr(ctx,8.6,2.8,2.8,4.8,1.3);ctx.fillStyle=ELI.skin;ctx.fill();
 ctx.restore();
}
function drawCharge(){
 if(P.charge<.12)return;const k=Math.min(1,(P.charge-.12)/(TUNE.chargeTime-.12)),full=P.chargeFull,R=28;
 ctx.save();ctx.lineCap='round';
 ctx.fillStyle='rgba(10,0,25,.25)';ctx.beginPath();ctx.ellipse(P.x,P.y+6,R+4,(R+4)*.45,0,0,6.283);ctx.fill();
 ctx.lineWidth=9;ctx.strokeStyle='rgba(26,13,43,.7)';ctx.beginPath();ctx.arc(P.x,P.y,R,0,6.283);ctx.stroke();
 if(full)glowAt(P.x,P.y,R*1.9,'#ffcf3b',.55+.2*Math.sin(T*18),true);
 const col=full?(Math.sin(T*24)>0?'#fff27a':'#ffcf3b'):'#ffcf3b';
 ctx.lineWidth=6;ctx.strokeStyle=col;ctx.beginPath();ctx.arc(P.x,P.y,R,-1.571,-1.571+6.283*k);ctx.stroke();
 ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(P.x,P.y,R-1.5,-1.571,-1.571+6.283*k*.98);ctx.stroke();
 // a bright dot rides the end of the ring while it fills
 if(!full){const a=-1.571+6.283*k;circle(P.x+Math.cos(a)*R,P.y+Math.sin(a)*R,4.2,'#fff');}
 else{
  for(let i=0;i<4;i++){const a=T*6+i*1.571,r2=R+6+Math.sin(T*12+i)*3;star(P.x+Math.cos(a)*r2,P.y+Math.sin(a)*r2,4.6,'#fff7c2',T*8+i);}
  ctx.globalAlpha=.5+.5*Math.sin(T*18);ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.beginPath();ctx.arc(P.x,P.y,R+7+Math.sin(T*9)*2,0,6.283);ctx.stroke();ctx.globalAlpha=1;
 }
 ctx.restore();
}
// does an arm (from a to b, bending through m) pass in front of a face? Then it has to be drawn behind the body.
// The face is an oval in the middle of fx,fy, rx wide and ry tall. w is how thick the arm is
function hidesFace(ax,ay,mx,my,bx,by,w,fx,fy,rx,ry){
 for(let i=0;i<=10;i++){const t=i/10,u=1-t,x=u*u*ax+2*u*t*mx+t*t*bx,y=u*u*ay+2*u*t*my+t*t*by;if(Math.pow((x-fx)/(rx+w),2)+Math.pow((y-fy)/(ry+w),2)<1)return true;}
 return false;
}
const SHIRTS=[['#6b5a9a','#544680','#8573b8'],['#3f7f8c','#2f616c','#5fa3ae'],['#a8663f','#824c2d','#c98a5f']];   // so a group isn't all twins
function drawShambler(e,C,lx,ly){
 const sw=sweeping(e)||e.state==='spin',swA=sw?sweepAngle(e):0;if(e.state==='spin'){lx=Math.cos(swA);ly=Math.sin(swA);}else if(sw||e.brain&&e.state==='wind'){lx=e.dir.x;ly=e.dir.y;}
 const wind=e.state==='wind'||sw,wob=e.wob||0,wk=e.wk||0,mv=e.mv||0,up=e.up||0,atk=e.atkT||0,rest=e.state==='rec'||e.state==='kneel',seed=Math.floor(wob*7);
 const down=atk>0?Math.min(1,atk/.15)*(1-up):0,swipe=clamp((atk-.24)/.16,0,1);    // arms slamming down, and the streak they leave
 const bob=-Math.abs(Math.sin(wk))*3*mv+Math.sin(T*2.4+wob)*.8*(1-mv)+(rest?2:0),st=1+up*.09-down*.12,quake=up>.85?Math.sin(T*60)*.8:0;
 const sway=e.sway=Math.sin(wk)*.13*mv+Math.sin(T*1.6+wob)*.03-lx*.12*up+lx*.2*down+(rest?lx*.08:0);
 const skin=C(wind?'#d9725f':'#86a877'),skinD=C(wind?'#b4533f':'#6a8c5c'),skinL=C(wind?'#ee9a86':'#a6c595'),shirt=(e.double?['#3b3560','#282348','#ffcf3b']:e.golf?['#ff7ab8','#d94f92','#ffe08a']:e.wide?['#8f7fe0','#6a59bd','#f4efff']:SHIRTS[seed%3]).map(C);
 ctx.save();ctx.translate(e.x+quake,e.y);
 // feet in torn trousers
 for(const o of[-1,1]){const ph=wk+(o>0?Math.PI:0),x=o*7+lx*Math.sin(ph)*5*mv,y=15+ly*Math.sin(ph)*3*mv-Math.max(0,Math.cos(ph))*4*mv;
  ctx.beginPath();ctx.ellipse(x+lx*1.5,y,6.4,3.8,0,0,6.283);inked(skinD,2);for(const k of[-1,1])circle(x+lx*4+k*2.4,y+1,1.1,skinL);
  rr(ctx,x-5,y-8,10,6.5,2);inked(C('#3d3a5c'),1.8);}
 ctx.translate(0,bob);ctx.rotate(sway);ctx.translate(0,16);ctx.scale(1/st,st);ctx.translate(0,-16);
 // where the face is, and where both arms go. "near" is the arm on our side when it stands sideways
 const ex=lx*5,ey=-11+ly*3,front=ly>-.6,arms=[];
 for(const o of[-1,1]){
  const px=-ly*o,py=lx*o,near=Math.max(0,py),far=Math.max(0,-py),wav=Math.sin(wk+o*1.3)*3.5*mv+Math.sin(T*2.2+wob+o)*1.5*(1-mv);
  let sx=px*13-lx*3*near+lx*5*far,sy=-1+py*7;
  const L=(20+Math.abs(lx)*9)*(rest?.62:1);
  let hx=sx+lx*L+px*4,hy=sy+ly*L*.8+wav+(rest?8:0);                                                    // reaching for Eli
  const ux=px*22-lx*(near*13-far*3),uy=-33-far*3,dx=px*10+lx*(near*33+far*37),dy=(ly>0?ly*25:ly*20)+py*4+7;   // up in the air, and slammed down
  sx+=(px*15-lx*13*near-sx)*up*.9;sy+=(-3-sy)*up*.7;
  const arc=atk>0?4*up*(1-up):0;
  hx+=(ux-hx)*up+arc*lx*26;hy+=(uy-hy)*up-arc*12;hx+=(dx-hx)*down;hy+=(dy-hy)*down;
  if(sw){ // both long arms out to one side, then all the way around
   const L2=(e.state==='sweep'||e.state==='spin'?(e.sign?52:92):44)+o*5,qx=-Math.sin(swA),qy=Math.cos(swA);sx=Math.cos(swA)*9+qx*o*5;sy=-2+Math.sin(swA)*6;hx=Math.cos(swA)*L2+qx*o*7;hy=Math.sin(swA)*L2+qy*o*6;}
  const mx=(sx+hx)/2+px*7*(1-down*.5),my=(sy+hy)/2+5*(1-up)+near*3;
  arms.push({sx,sy,mx,my,hx,hy,back:!front||(ly<0&&far>0)||hidesFace(sx,sy,mx,my,hx,hy,5,ex,ey+1,12,11)||hidesFace(hx,hy,hx,hy,hx,hy,8,ex,ey+1,12,11)});
 }
 const arm=a=>{
  ctx.lineCap='round';ctx.strokeStyle=OUT;ctx.lineWidth=9.8;ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.quadraticCurveTo(a.mx,a.my,a.hx,a.hy);ctx.stroke();ctx.strokeStyle=skinD;ctx.lineWidth=5.8;ctx.stroke();
  // a torn sleeve
  const qx=a.sx+(a.mx-a.sx)*.62,qy=a.sy+(a.my-a.sy)*.62;ctx.strokeStyle=OUT;ctx.lineWidth=12;ctx.lineCap='butt';ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(qx,qy);ctx.stroke();ctx.lineCap='round';ctx.strokeStyle=shirt[1];ctx.lineWidth=7.8;ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(a.sx+(qx-a.sx)*.72,a.sy+(qy-a.sy)*.72);ctx.stroke();
  // a big paw with three stubby fingers
  const g=Math.atan2(a.hy-a.my,a.hx-a.mx);for(const k of[-.75,0,.75]){ctx.beginPath();ctx.arc(a.hx+Math.cos(g+k)*6,a.hy+Math.sin(g+k)*6,2.5,0,6.283);inked(skin,1.7);}
  ctx.beginPath();ctx.arc(a.hx,a.hy,5.3,0,6.283);inked(skin,2);circle(a.hx+Math.cos(g)*2.6,a.hy+Math.sin(g)*2.6,2.6,skin);circle(a.hx-1.5,a.hy-1.8,1.5,skinL);};
 for(const a of arms)if(a.back)arm(a);
 // pear-shaped body
 const body=()=>{ctx.beginPath();ctx.moveTo(0,-23);ctx.bezierCurveTo(15,-23,13,-7,17,3);ctx.bezierCurveTo(20,14,9,16,0,16);ctx.bezierCurveTo(-9,16,-20,14,-17,3);ctx.bezierCurveTo(-13,-7,-15,-23,0,-23);ctx.closePath();};
 // hair goes behind the head
 ctx.strokeStyle=OUT;ctx.lineCap='round';ctx.lineWidth=2.4;for(const k of seed%2?[-1,0,1]:[-1.5,-.5,.5,1.5]){ctx.beginPath();ctx.moveTo(k*3,-22);ctx.quadraticCurveTo(k*4,-28,k*6+Math.sin(T*3+k)*1.5-lx*mv*3,-28);ctx.stroke();}
 body();inked(skin,2.8);
 ctx.save();body();ctx.clip();
 oval(lx*-7,17,24,9,skinD);oval(-6,-16,8,5,skinL,-.4);
 ctx.fillStyle=shirt[0];ctx.beginPath();ctx.moveTo(-22,1);ctx.quadraticCurveTo(lx*4,front?6:0,22,1);ctx.lineTo(22,10);for(let k=5;k>=-5;k--)ctx.lineTo(k*4,k%2?14:9);ctx.lineTo(-22,10);ctx.closePath();ctx.fill();
 ctx.strokeStyle=shirt[1];ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-22,1.5);ctx.quadraticCurveTo(lx*4,front?6.5:.5,22,1.5);ctx.stroke();
 // a sewn-on patch
 ctx.fillStyle=shirt[2];ctx.fillRect(lx*6-9,6,6,5);ctx.strokeStyle='rgba(20,8,35,.6)';ctx.lineWidth=1;ctx.setLineDash([1.6,1.4]);ctx.strokeRect(lx*6-9,6,6,5);ctx.setLineDash([]);
 if(!front){circle(-6,-11,2.6,skinD);circle(4,-15,1.9,skinD);circle(7,-7,2.2,skinD);}else circle(-lx*11-(Math.abs(lx)<.4?12:0),-4,2,skinD);
 ctx.restore();
 // a gloom mushroom growing on its head
 if(e.wide)drawNightcap(C,lx);else if(!e.golf){const mx=seed%2?9:-9,sz=.8+(seed%3)*.12;ctx.save();ctx.translate(mx-lx*4,-19);ctx.rotate(mx*.05);ctx.scale(sz,sz);rr(ctx,-2,-5,4,7,1.5);inked(C('#efe3ff'),1.6);ctx.beginPath();ctx.ellipse(0,-5,6,4.4,0,Math.PI,0);ctx.closePath();inked(C('#b26bff'),1.8);circle(-2,-7,1.1,'#fff');circle(2.2,-6.4,.9,'#fff');ctx.restore();}
 if(front){ // googly eyes with sleepy lids, and a jaw with two teeth
  const lid=wind||e.wide&&e.state!=='kneel'?0:down>.2||rest?.5:(T*.31+wob)%1<.03?1:.24;
  for(const[ox,oy,r,pr]of[[-6,0,6,2.6],[6,1,4.6,2]]){const x=ex+ox,y=ey+oy;ctx.beginPath();ctx.arc(x,y,r,0,6.283);inked('#fffbe0',1.8);
   circle(x+lx*r*.42+Math.sin(T*3+wob+ox)*.5,y+ly*r*.36+lid*1.2,wind?pr*.72:pr,'#111');
   glowEye(e,x,y,r-.6);if(lid>0&&!e.rare){ctx.save();ctx.beginPath();ctx.arc(x,y,r-.7,0,6.283);ctx.clip();ctx.fillStyle=skin;ctx.fillRect(x-r,y-r,r*2,r*2*lid);ctx.fillStyle=OUT;ctx.fillRect(x-r,y-r+r*2*lid,r*2,1.4);ctx.restore();}}
  ctx.strokeStyle=OUT;ctx.lineCap='round';ctx.lineWidth=2.2;
  if(wind){ctx.beginPath();ctx.moveTo(ex-12,ey-8);ctx.lineTo(ex-3,ey-5);ctx.moveTo(ex+11,ey-6);ctx.lineTo(ex+3,ey-4);ctx.stroke();}
  const open=wind?4.8:down>.2?1.6:2.6+Math.sin(T*2+wob)*.8,mw=wind?6.4:5.6,my=ey+9.4;
  ctx.beginPath();ctx.ellipse(ex,my,mw,open,0,0,6.283);inked('#3a1430',1.7);
  if(open>3.6)oval(ex,my+open*.45,3.4,1.7,'#e0708a');
  ctx.fillStyle='#fffbe0';ctx.fillRect(ex-3.4,my-open+.6,2.6,Math.min(3,open));if(open>1.8)ctx.fillRect(ex+1.4,my+open-2.8,2.2,2.2);
 }
 if(e.golf)drawVisor(ex*.6,ey-6,lx,C,e.double);
 for(const a of arms)if(!a.back)arm(a);
 if(e.golf){const a=arms[1];drawPutter(ctx,a.hx,a.hy,signAngle(e,lx,ly,up,down,null));}   // Big Bogey's putter
 if(e.sign){const a=arms[1];drawStopSign(ctx,a.hx,a.hy,signAngle(e,lx,ly,up,down,sw?swA:null),1);}   // Stan's stop sign
 // the streak of the slam, out past the body
 if(swipe>0){const a0=Math.atan2(ly,lx),R=43,n=10;ctx.fillStyle=`rgba(255,244,214,${swipe*.8})`;ctx.beginPath();
  for(let i=0;i<=n;i++){const a=a0-.95+1.9*i/n;ctx.lineTo(lx*4+Math.cos(a)*R,ly*4+Math.sin(a)*R*.85);}for(let i=n;i>=0;i--){const a=a0-.95+1.9*i/n,q=R-13*Math.sin(i/n*Math.PI)*swipe;ctx.lineTo(lx*4+Math.cos(a)*q,ly*4+Math.sin(a)*q*.85);}ctx.closePath();ctx.fill();}
 ctx.restore();
 if(wind)bang(e.x,e.y-48);
}
function drawCritter(e,C,lx,ly){
 const wind=e.state==='wind',lunge=e.state==='lunge',wob=e.wob||0,r=e.r;
 if(wind){ // where it is about to jump
  const a=Math.atan2(e.dir.y,e.dir.x);ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);
  ctx.strokeStyle='rgba(255,60,80,.75)';ctx.lineWidth=4;ctx.lineCap='round';ctx.setLineDash([9,7]);ctx.lineDashOffset=-T*60;ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(100,0);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='rgba(255,60,80,.85)';ctx.beginPath();ctx.moveTo(116,0);ctx.lineTo(100,-9);ctx.lineTo(100,9);ctx.fill();ctx.restore();}
 const hp=Math.abs(Math.sin(e.wk||0)),hop=wind||lunge?0:e.state==='rec'?0:hp*(3+(e.mv||0)*8),wp=wind?clamp(1-e.t/.6,0,1):0;
 if(hop>3)oval(e.x,e.y+r*.82,r*.7,r*.28,'rgba(10,0,25,.25)');
 ctx.save();ctx.translate(e.x,e.y-hop);
 if(lunge){ctx.rotate(Math.atan2(e.dir.y,e.dir.x));ctx.scale(1.35,.78);ctx.rotate(-Math.atan2(e.dir.y,e.dir.x));}
 else if(wind){ctx.translate(Math.sin(T*50)*(.4+wp*1.4)-e.dir.x*wp*5,3+wp*2-e.dir.y*wp*4);ctx.scale(1.08+wp*.24,.92-wp*.28);}
 else if(e.state==='rec'){const q=1+Math.sin(T*12)*.06;ctx.translate(0,3);ctx.scale(1.12*q,.86/q);}
 else{const q=1+(hp-.45)*.28*(.4+(e.mv||0)*.6);ctx.translate(0,r);ctx.scale(1/q,q);ctx.translate(0,-r);ctx.rotate(lx*.12*Math.cos(e.wk||0));}
 // spinning leaf spikes
 for(let i=0;i<6;i++){const a=i/6*6.283+T*(wind?9:2.2);ctx.save();ctx.rotate(a);ctx.beginPath();ctx.moveTo(r*.7,-4);ctx.quadraticCurveTo(r+6,-4,r+10,0);ctx.quadraticCurveTo(r+6,4,r*.7,4);ctx.closePath();inked(C('#4fbf3a'),1.6);ctx.strokeStyle=C('#2f8a26');ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(r*.8,0);ctx.lineTo(r+7,0);ctx.stroke();ctx.restore();}
 ctx.beginPath();ctx.arc(0,0,r,0,6.283);inked(C(wind?'#ff5fa0':'#9d4dff'),2.4);
 oval(-3,-4,4.6,3,'rgba(255,255,255,.3)',-.5);oval(2,5,6,3,'rgba(40,0,80,.2)');
 // curly sprout on top
 ctx.strokeStyle=OUT;ctx.lineWidth=3.4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,-r+1);ctx.quadraticCurveTo(1,-r-7,6+Math.sin(T*6+wob)*1.5,-r-6);ctx.stroke();ctx.strokeStyle=C('#4fbf3a');ctx.lineWidth=1.8;ctx.stroke();
 // angry little face
 const ex=lx*3,ey=ly*2.4-.5;
 for(const o of[-1,1]){ctx.beginPath();ctx.arc(ex+o*3.6,ey,2.9,0,6.283);inked('#ff3b3b',1.4);circle(ex+o*3.6+lx,ey+ly,1.2,'#fff3a0');glowEye(e,ex+o*3.6,ey,3);}
 ctx.strokeStyle=OUT;ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(ex-7.4,ey-4.6);ctx.lineTo(ex-1.4,ey-2.4);ctx.moveTo(ex+7.4,ey-4.6);ctx.lineTo(ex+1.4,ey-2.4);ctx.stroke();
 ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(ex-3.4,ey+4);ctx.lineTo(ex-2,ey+7);ctx.lineTo(ex-.6,ey+4);ctx.moveTo(ex+.6,ey+4);ctx.lineTo(ex+2,ey+7);ctx.lineTo(ex+3.4,ey+4);ctx.fill();
 ctx.restore();
}
function lungeLine(e,len){ // dashed red arrow that shows where a monster is about to jump
 const a=Math.atan2(e.dir.y,e.dir.x);ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);
 ctx.strokeStyle='rgba(255,60,80,.75)';ctx.lineWidth=4;ctx.lineCap='round';ctx.setLineDash([9,7]);ctx.lineDashOffset=-T*60;ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(len,0);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='rgba(255,60,80,.85)';ctx.beginPath();ctx.moveTo(len+16,0);ctx.lineTo(len,-9);ctx.lineTo(len,9);ctx.fill();ctx.restore();
}
function drawGlord(b){
 b=b||B;if(b.dead)return;
 const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1,lx=dx/d,ly=dy/d,r=b.r,fl=b.flash>0,C=c=>fl?'#fff':c,mad=b.phase2,sp=mad?1.35:1;
 const dizzy=b.stun>0||kneeling(b)||(b.state==='rec'&&b.hitWall&&b.t>0);
 // warnings painted on the floor
 if(b.active&&b.state==='slamW'){const pr=clamp(1-b.t/(.95/sp),0,1);
  ctx.fillStyle=`rgba(255,40,60,${.12+pr*.28})`;ctx.beginPath();ctx.arc(b.x,b.y,150,0,6.283);ctx.fill();
  ctx.strokeStyle='#ff3b5b';ctx.lineWidth=5;ctx.setLineDash([18,10]);ctx.lineDashOffset=T*40;ctx.beginPath();ctx.arc(b.x,b.y,150,0,6.283);ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle='rgba(255,220,220,.9)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(b.x,b.y,150*pr,0,6.283);ctx.stroke();}
 if(b.active&&b.state==='chargeW'){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.dir.y,b.dir.x));
  ctx.fillStyle=`rgba(255,40,60,${.2+Math.sin(T*20)*.08})`;ctx.fillRect(0,-r,520,r*2);ctx.strokeStyle='#ff3b5b';ctx.lineWidth=3;ctx.strokeRect(0,-r,520,r*2);
  ctx.strokeStyle='rgba(255,230,230,.75)';ctx.lineWidth=6;ctx.lineJoin='miter';for(let k=0;k<6;k++){const cx=70+((k*80+T*220)%480);ctx.beginPath();ctx.moveTo(cx-16,-r*.6);ctx.lineTo(cx+8,0);ctx.lineTo(cx-16,r*.6);ctx.stroke();}
  ctx.restore();}
 if(mad&&b.active)glowAt(b.x,b.y,r*2.3+Math.sin(T*9)*6,'#ff2b5b',.4,true);
 ctx.fillStyle='rgba(10,0,25,.38)';ctx.beginPath();ctx.ellipse(b.x,b.y+r*.8,r*1.15,r*.42,0,0,6.283);ctx.fill();
 const up=b.up||0,sl=(b.slamT||0)/.4,moving=b.active&&(b.state==='rec'||b.state==='charge'),wad=moving?Math.sin(b.wk||0):0;
 const asleep=!b.active,breathe=Math.sin(T*(asleep?1.6:3))*2.2,sq=kneeling(b)?.8:b.state==='slamW'?.88:b.state==='roar'?1.08:b.state==='charge'?.92:1+breathe*.006;
 const body=C(mad?'#8a1d52':'#55208c'),bodyD=C(mad?'#5c0f36':'#36105e'),bodyL=C(mad?'#c04a80':'#7c3fc0');
 ctx.save();ctx.translate(b.x+(stop>0&&b.hitT>.1?(Math.random()-.5)*4:0),b.y+r*.8);ctx.rotate(wad*.05+(b.tilt||0)*.35+(b.state==='chargeW'?-b.dir.x*.12:b.state==='charge'?b.dir.x*.16:0));{const s=clamp(b.sq||0,-.2,.25)*.7;ctx.scale(1+s,1-s);}ctx.translate(0,-r*.8-Math.abs(wad)*5);
 // big fists
 const fa=Math.atan2(ly,lx),spread=b.state==='slamW'?2.1:b.state==='charge'||b.state==='chargeW'?.55:1.15;
 const fists=[-1,1].map(o=>{const a=fa+o*spread,sd=ly<-.2?o:-o,mix=(p,q,t)=>p+(q-p)*t,wave=Math.sin(T*3+o)*3+wad*o*6-Math.sin(T*30)*2*up;
  let ax=Math.cos(a)*r*.86,ay=Math.sin(a)*r*.8,fx=Math.cos(a)*(r+22),fy=Math.sin(a)*(r+16)+wave;
  const u=Math.max(up,Math.min(1,sl*2.5));ax=mix(ax,sd*r*.84,u);ay=mix(ay,sl>0?r*.25:-4,u);   // both arms move to his sides for a slam
  fx=mix(fx,sd*(r+(sl>0?20:14)),u);fy=mix(fy,sl>0?r*.95:-r*1.05+wave,u);
  const mx=(ax+fx)/2+sd*10*u+Math.cos(a)*4*(1-u),my=(ay+fy)/2+6*(1-u);
  return{a:u>.5?Math.atan2(fy-ay,fx-ax):a,ax,ay,mx,my,fx,fy,back:Math.sin(a)<0&&u<.5||hidesFace(ax,ay,mx,my,fx,fy,12,0,3,25,30)};});
 const fist=q=>{const{a,ax,ay,mx,my,fx,fy}=q;
  ctx.lineCap='round';ctx.strokeStyle=OUT;ctx.lineWidth=22;ctx.beginPath();ctx.moveTo(ax,ay);ctx.quadraticCurveTo(mx,my,fx,fy);ctx.stroke();ctx.strokeStyle=bodyD;ctx.lineWidth=16;ctx.stroke();
  ctx.beginPath();ctx.arc(fx,fy,16,0,6.283);inked(body,3);oval(fx-5,fy-6,6,4,'rgba(255,255,255,.2)',-.5);
  for(const k of[-1,0,1]){const g=a+k*.62;ctx.beginPath();ctx.arc(fx+Math.cos(g)*13,fy+Math.sin(g)*13,4.6,0,6.283);inked(C(LIME),2);}};   // spiky knuckles that match his crown
 for(const q of fists)if(q.back)fist(q);
 ctx.save();ctx.scale(2-sq,sq);
 // blobby body with slime drips
 const shape=()=>{ctx.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.283,drip=Math.sin(a)>.35?Math.max(0,Math.sin(a*7+1))*7*Math.sin(a):0,q=r+breathe+Math.sin(a*5+T*2)*1.6+drip;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q*.96);}ctx.closePath();};
 // crown of spikes goes behind the head
 for(let i=0;i<5;i++){const a=-2.42+i*.43,w=.16;ctx.beginPath();ctx.moveTo(Math.cos(a-w)*(r-5),Math.sin(a-w)*(r-5));ctx.lineTo(Math.cos(a)*(r+24+(i===2?7:0)),Math.sin(a)*(r+24+(i===2?7:0)));ctx.lineTo(Math.cos(a+w)*(r-5),Math.sin(a+w)*(r-5));ctx.closePath();inked(C(LIME),2.8);
  ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(Math.cos(a-w*.5)*(r+2),Math.sin(a-w*.5)*(r+2));ctx.lineTo(Math.cos(a-.02)*(r+17),Math.sin(a-.02)*(r+17));ctx.stroke();}
 shape();inked(body,4);
 ctx.save();shape();ctx.clip();
 oval(-r*.35,-r*.45,r*.6,r*.42,bodyL,-.5);oval(0,r*.75,r*.95,r*.5,bodyD);oval(0,r*.3,r*.62,r*.5,C(mad?'#a83a6a':'#6b2fa3'));
 for(const[sx,sy,sr]of[[-.7,.1,.09],[.72,-.2,.07],[.55,.45,.1],[-.5,.6,.06],[.2,-.82,.05]])circle(sx*r,sy*r,sr*r,bodyD);
 ctx.restore();
 // the one huge eye
 const ex=lx*3,ey=-10+ly*2,er=19;
 ctx.beginPath();ctx.arc(ex,ey,er,0,6.283);inked('#fffbe0',3);
 ctx.save();ctx.beginPath();ctx.arc(ex,ey,er-1.5,0,6.283);ctx.clip();
 if(mad){ctx.strokeStyle='rgba(230,40,60,.7)';ctx.lineWidth=1.3;for(let k=0;k<7;k++){const a=k*.9+.3;ctx.beginPath();ctx.moveTo(ex+Math.cos(a)*er,ey+Math.sin(a)*er);ctx.quadraticCurveTo(ex+Math.cos(a+.3)*er*.7,ey+Math.sin(a+.3)*er*.7,ex+Math.cos(a)*er*.5,ey+Math.sin(a)*er*.5);ctx.stroke();}}
 if(dizzy){ctx.strokeStyle='#111';ctx.lineWidth=3;ctx.beginPath();for(let k=0;k<40;k++){const a=k*.45+T*8,q=k*.36;ctx.lineTo(ex+Math.cos(a)*q,ey+Math.sin(a)*q);}ctx.stroke();}
 else{const ix=ex+lx*7,iy=ey+ly*6;circle(ix,iy,10.5,mad?'#ff3b3b':GOLD);ctx.strokeStyle=mad?'#a80f2a':'#d98a1a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(ix,iy,9.5,0,6.283);ctx.stroke();
  oval(ix+lx*1.5,iy+ly*1.5,mad?2.6:5,5.4,'#111');circle(ix-3.4,iy-3.6,2.6,'#fff');circle(ix+3,iy+2.6,1.2,'rgba(255,255,255,.8)');}
 // eyelids: closed when asleep, angry when mad, a blink now and then
 const blinkNow=(T*.23)%1<.03,lid=asleep?1:blinkNow?1:b.state==='slamW'||b.state==='chargeW'?.42:mad?.34:.16;
 ctx.fillStyle=body;ctx.beginPath();ctx.rect(ex-er,ey-er,er*2,er*2*lid);ctx.fill();
 if(lid<1&&(mad||b.state==='chargeW'||b.state==='slamW')){ctx.beginPath();ctx.moveTo(ex-er,ey-er);ctx.lineTo(ex+er,ey-er);ctx.lineTo(ex+er,ey-er*.9);ctx.lineTo(ex,ey-er+er*2*lid+5);ctx.lineTo(ex-er,ey-er*.9);ctx.fill();}
 ctx.restore();
 if(asleep){ctx.strokeStyle=OUT;ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.arc(ex,ey-4,er*.7,.5,2.64);ctx.stroke();}
 // toothy mouth
 const open=b.state==='roar'?15:asleep?3+Math.sin(T*1.6)*2:b.state==='slamW'?9:6,my=21;
 ctx.beginPath();ctx.ellipse(0,my,23,open,0,0,6.283);inked('#1a0430',2.8);
 if(open>8){ctx.save();ctx.beginPath();ctx.ellipse(0,my,22,open-1,0,0,6.283);ctx.clip();oval(0,my+open*.7,12,7,'#ff5f8a');ctx.restore();}
 ctx.fillStyle='#fffbe0';for(let i=-3;i<=3;i++){const tx=i*6.2,ed=Math.sqrt(Math.max(0,1-(tx/23)*(tx/23)))*open;ctx.beginPath();ctx.moveTo(tx-3,my-ed);ctx.lineTo(tx,my-ed+Math.min(7,open));ctx.lineTo(tx+3,my-ed);ctx.fill();
  if(open>8&&i%2){ctx.beginPath();ctx.moveTo(tx-3,my+ed);ctx.lineTo(tx,my+ed-5);ctx.lineTo(tx+3,my+ed);ctx.fill();}}
 ctx.restore();
 for(const q of fists)if(!q.back)fist(q);
 ctx.restore();
 if(b.state==='roar'&&b.active){for(let i=0;i<3;i++){const q=(T*1.4+i/3)%1;ctx.strokeStyle=`rgba(255,255,255,${.55*(1-q)})`;ctx.lineWidth=5*(1-q)+1;ctx.beginPath();ctx.arc(b.x,b.y,r+q*150,0,6.283);ctx.stroke();}}
 if(dizzy)dizzyStars(b.x,b.y-r-22,r*.7,4);
 if(mad&&b.active&&!fl){for(let i=0;i<4;i++){const q=(T*.9+i/4)%1;ctx.globalAlpha=(1-q)*.6;oval(b.x+Math.sin(i*2.4)*r*.8,b.y-r*.6-q*46,5-q*3,7-q*4,'#ff6b6b');}ctx.globalAlpha=1;}
 if(asleep){ctx.font="20px 'Luckiest Guy',Impact,sans-serif";ctx.textAlign='center';for(let i=0;i<3;i++){const q=(T*.5+i/3)%1;ctx.globalAlpha=1-q;ctx.fillStyle='#fff';ctx.font=(12+q*14)+"px 'Luckiest Guy',Impact,sans-serif";ctx.fillText('z',b.x+34+q*26+Math.sin(q*6)*5,b.y-r-4-q*40);}ctx.globalAlpha=1;}
}
function poof(x,y,col,n){
 n=n||14;
 for(let i=0;i<n;i++){const a=Math.random()*6.28,s=60+Math.random()*180;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.5+Math.random()*.4,col:Math.random()<.5?col:LIME,r:3+Math.random()*5});}
 parts.push({x,y,vx:0,vy:0,t:.35,col,r:8+n,ring:true});
 if(n>=10){GFX.splats.push({x,y,r:10+n*.7,col,t:14,seed:Math.random()*9});if(GFX.splats.length>40)GFX.splats.shift();}
}
function drawSplats(){
 drawCracks();
 for(const s of GFX.splats){s.t-=1/60;if(s.t<=0)continue;ctx.globalAlpha=Math.min(.5,s.t*.25);
  ctx.fillStyle=LIME;ctx.beginPath();for(let i=0;i<=14;i++){const a=i/14*6.283,q=s.r*(.7+.3*Math.sin(a*3+s.seed)+.15*Math.sin(a*7+s.seed*2));ctx.lineTo(s.x+Math.cos(a)*q,s.y+Math.sin(a)*q*.62);}ctx.fill();
  for(let i=0;i<4;i++){const a=s.seed+i*1.7;circle(s.x+Math.cos(a)*s.r*1.25,s.y+Math.sin(a)*s.r*.8,2+i%2*1.5,LIME);}
  ctx.globalAlpha*=.8;oval(s.x-s.r*.25,s.y-s.r*.15,s.r*.3,s.r*.13,'#eaffc4');}
 ctx.globalAlpha=1;GFX.splats=GFX.splats.filter(s=>s.t>0);
}
function drawParts(){
 for(const p of parts){
  if(p.pow){const k=1-p.t/p.life;ctx.globalAlpha=1-k*k;star(p.x,p.y,p.r*(.7+k*.8),OUT,p.rot);star(p.x,p.y,p.r*(.7+k*.8)*.86,p.col,p.rot);star(p.x,p.y,p.r*(.5+k*.3)*.6,'#fff',p.rot);continue;}
  if(p.spark){ctx.globalAlpha=Math.min(1,p.t*9);ctx.strokeStyle=p.col;ctx.lineWidth=p.r;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.05,p.y-p.vy*.05);ctx.stroke();continue;}
  if(p.ring){const k=1-p.t/.35;ctx.globalAlpha=Math.max(0,1-k);ctx.strokeStyle='#fff';ctx.lineWidth=5*(1-k)+1;ctx.beginPath();ctx.ellipse(p.x,p.y,p.r*(1+k*2.4),p.r*(1+k*2.4)*.7,0,0,6.283);ctx.stroke();continue;}
  const a=Math.min(1,p.t*2.5),r=p.r*(.55+Math.min(1,p.t*2)*.45);ctx.globalAlpha=a;
  if(p.col[0]==='r'){circle(p.x,p.y,r*(1.6-a*.5),p.col);continue;}            // dust: soft and see-through
  ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,r,0,6.283);ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle='rgba(26,13,43,.55)';ctx.stroke();
  if(r>2.5)circle(p.x-r*.3,p.y-r*.35,r*.3,'rgba(255,255,255,.65)');
 }
 ctx.globalAlpha=1;
}
function drawTexts(){
 for(const t of texts){const pop=t.t>.85&&t.t<=1&&!t.long?1+(t.t-.85)*5:1;ctx.globalAlpha=Math.min(1,t.t*2.5);ctx.save();ctx.translate(t.x,t.y);ctx.scale(pop,pop);label(t.txt,0,0,t.col,t.size||15);ctx.restore();}
 ctx.globalAlpha=1;
}
function drawPile(){
 if(!pile)return;const r=13+Math.sin(T*5)*2;
 glowAt(pile.x,pile.y,r*3.4,LIME,.55+Math.sin(T*5)*.15,true);
 ctx.beginPath();for(let i=0;i<=16;i++){const a=i/16*6.283,q=r*(1+.14*Math.sin(a*4+T*4));ctx.lineTo(pile.x+Math.cos(a)*q,pile.y+Math.sin(a)*q*.8);}ctx.closePath();inked(LIME,2.5);
 oval(pile.x-4,pile.y-4,4,2.4,'#eaffc4',-.5);
 for(let i=0;i<3;i++){const q=(T*.8+i/3)%1;ctx.globalAlpha=1-q;circle(pile.x-8+i*8,pile.y-8-q*22,2.5-q,LIME);}ctx.globalAlpha=1;
 label('Your goo ('+pile.amt+')',pile.x,pile.y-28,LIME,12);
}
function drawChest(ch,open){
 const{x,y}=ch;oval(x+2,y+11,19,6,'rgba(10,0,25,.3)');
 if(open){rr(ctx,x-16,y-8,32,20,3);inked('#7a4f2e',2.4);ctx.fillStyle='#22140a';ctx.fillRect(x-13,y-6,26,8);rr(ctx,x-16,y-20,32,10,3);inked('#8a5a32',2.4);return;}
 glowAt(x,y-2,52,GOLD,.45+Math.sin(T*4)*.15,true);
 rr(ctx,x-16,y-4,32,17,3);inked('#a8743f',2.4);ctx.beginPath();ctx.moveTo(x-16,y-3);ctx.quadraticCurveTo(x-16,y-17,x,y-17);ctx.quadraticCurveTo(x+16,y-17,x+16,y-3);ctx.closePath();inked('#c08a52',2.4);
 ctx.fillStyle=GOLD;ctx.fillRect(x-16,y-5,32,3.4);for(const o of[-10,10])ctx.fillRect(x+o-1.6,y-16,3.2,28);rr(ctx,x-3.4,y-7,6.8,8,1.5);inked(GOLD,1.6);circle(x,y-2.6,1.2,OUT);
 ctx.strokeStyle='rgba(255,240,200,.5)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x-11,y-13);ctx.quadraticCurveTo(x-6,y-15.5,x,y-15.5);ctx.stroke();
 if(Math.sin(T*6+x)>.5)star(x+13,y-18,4,'#fff',T*2);
}
function treeSprite(kind,v){
 const key=kind+v;if(GFX.tree[key])return GFX.tree[key];
 const c=document.createElement('canvas');c.width=220;c.height=260;const g=c.getContext('2d');g.scale(2,2);
 let s=v*31+7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 const cx=55,cy=52,dead=kind[0]==='d',sick=kind==='sick';
 g.fillStyle='rgba(10,0,25,.3)';g.beginPath();g.ellipse(cx+4,104,dead?22:36,dead?8:13,0,0,6.283);g.fill();
 // trunk
 g.beginPath();g.moveTo(cx-7,104);g.quadraticCurveTo(cx-5,84,cx-6,60);g.lineTo(cx+6,60);g.quadraticCurveTo(cx+5,84,cx+8,104);g.quadraticCurveTo(cx,108,cx-7,104);g.closePath();
 g.fillStyle=sick?'#4b3350':dead?'#4a3a48':'#6b4a2e';g.fill();g.lineWidth=2.5;g.strokeStyle=OUT;g.lineJoin='round';g.stroke();
 g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1.5;g.beginPath();g.moveTo(cx-2,100);g.lineTo(cx-1,72);g.moveTo(cx+3,96);g.lineTo(cx+2,80);g.stroke();
 if(dead){g.lineCap='round';const br=(x1,y1,x2,y2,w)=>{g.strokeStyle=OUT;g.lineWidth=w+3;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.strokeStyle='#4a3a48';g.lineWidth=w;g.stroke();};
  br(cx,64,cx,30,6);br(cx,52,cx-24,30,4);br(cx,46,cx+22,24,4);br(cx-14,39,cx-18,18,2.5);br(cx+12,34,cx+30,34,2.5);br(cx,34,cx+6,12,3);
  for(const[a,b]of[[cx-24,30],[cx+22,24],[cx+6,12]]){g.fillStyle=kind==='deadc'?'rgba(61,245,200,.35)':'rgba(199,139,255,.35)';g.beginPath();g.arc(a,b,7,0,6.283);g.fill();g.fillStyle=kind==='deadc'?'#eafff9':'#e2c6ff';g.beginPath();g.arc(a,b,2.6,0,6.283);g.fill();}
  return GFX.tree[key]=c;}
 // leafy top: a bunch of overlapping puffs
 const lobes=[[0,0,34]];for(let i=0;i<6;i++){const a=i/6*6.283+R(),d=20+R()*8;lobes.push([Math.cos(a)*d,Math.sin(a)*d*.82,17+R()*7]);}
 const dk=sick?'#2a3f4a':'#27512a',md=sick?'#3a5a62':'#377a35',lt=sick?'#58808a':'#56a348',hi=sick?'#7fa8ad':'#7cc462';
 g.fillStyle=OUT;for(const[a,b,r]of lobes){g.beginPath();g.arc(cx+a,cy+b,r+2.6,0,6.283);g.fill();}
 g.fillStyle=dk;for(const[a,b,r]of lobes){g.beginPath();g.arc(cx+a,cy+b,r,0,6.283);g.fill();}
 g.fillStyle=md;for(const[a,b,r]of lobes){g.beginPath();g.arc(cx+a-r*.12,cy+b-r*.16,r*.84,0,6.283);g.fill();}
 g.fillStyle=lt;for(const[a,b,r]of lobes){g.beginPath();g.arc(cx+a-r*.3,cy+b-r*.36,r*.48,0,6.283);g.fill();}
 g.fillStyle=hi;for(const[a,b,r]of lobes.slice(1,5)){g.beginPath();g.arc(cx+a-r*.42,cy+b-r*.5,r*.2,0,6.283);g.fill();}
 g.strokeStyle='rgba(15,40,20,.35)';g.lineWidth=1.6;g.lineCap='round';for(let i=0;i<12;i++){const a=R()*6.283,d=R()*30,px=cx+Math.cos(a)*d,py=cy+Math.sin(a)*d*.85+6;g.beginPath();g.arc(px,py,5,.3,2.6);g.stroke();}
 if(sick){g.strokeStyle='#5a1fb3';g.lineWidth=5;g.beginPath();g.moveTo(cx-34,cy+8);g.bezierCurveTo(cx-10,cy+34,cx+14,cy-4,cx+36,cy+14);g.stroke();g.strokeStyle='#9d4dff';g.lineWidth=2.5;g.stroke();
  for(const[a,b]of[[cx-18,cy+17],[cx+10,cy+8],[cx+30,cy+12],[cx-4,cy-20]]){g.fillStyle='rgba(226,198,255,.4)';g.beginPath();g.arc(a,b,7,0,6.283);g.fill();g.fillStyle='#f3e4ff';g.beginPath();g.arc(a,b,2.6,0,6.283);g.fill();}}
 else if(v===1){for(let i=0;i<5;i++){const a=R()*6.283,d=R()*26;g.fillStyle='#e84a4a';g.beginPath();g.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d*.8,3,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(cx+Math.cos(a)*d-1,cy+Math.sin(a)*d*.8-1,1,0,6.283);g.fill();}}
 return GFX.tree[key]=c;
}
function drawTree(t){
 if(t.sprite){drawKitTree(t);return;}
 const kind=t.dead?'dead':gloomAt(t.x,t.y)>.45?'sick':'leafy',sp=treeSprite(kind,Math.floor(t.x)%3),k=t.r/34;
 // the sprite is 110x130 with the trunk base at (55,104); the tree's bump circle sits around the trunk
 const hide=!t.dead&&Math.hypot(P.x-t.x,P.y-12-(t.y-t.r*.5))<t.r*1.15+10;
 // sway by sliding a little sideways (rotating a picture is slow on phones)
 ctx.save();ctx.translate(t.x+Math.sin(T*1.3+t.x*.013)*(t.dead?.6:1.6),t.y+t.r*.8);ctx.scale(k,k);
 if(hide)ctx.globalAlpha=.5;
 ctx.drawImage(sp,-55,-104,110,130);ctx.restore();ctx.globalAlpha=1;
}
function drawCampfire(fx,fy){
 glowAt(fx,fy-4,120,'#ffb13b',.4+Math.sin(T*11)*.05+Math.sin(T*17)*.03);
 glowAt(fx,fy-6,60,'#ffb13b',.4+Math.sin(T*11)*.06,true);
 for(let i=0;i<8;i++){const a=i/8*6.283;ctx.beginPath();ctx.ellipse(fx+Math.cos(a)*16,fy+Math.sin(a)*9+3,4.4,3.4,0,0,6.283);inked('#9a94a8',1.8);}
 ctx.lineCap='round';for(const[a,b]of[[-.5,1],[.5,-1]]){ctx.strokeStyle=OUT;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(fx-12,fy+a*6+2);ctx.lineTo(fx+12,fy+b*5+2);ctx.stroke();ctx.strokeStyle='#7a4f2e';ctx.lineWidth=4.6;ctx.stroke();}
 for(let i=0;i<3;i++){const w=Math.sin(T*10+i*2.1)*2.4,hgt=24-i*6+Math.sin(T*13+i)*3.5,wd=10-i*2.8;ctx.fillStyle=['#ff6b2b','#ffb13b','#fff27a'][i];ctx.beginPath();ctx.moveTo(fx-wd,fy+2);ctx.quadraticCurveTo(fx-wd*1.25,fy-hgt*.5,fx+w,fy-hgt);ctx.quadraticCurveTo(fx+wd*1.25,fy-hgt*.5,fx+wd,fy+2);ctx.closePath();ctx.fill();}
 for(let i=0;i<5;i++){const q=(T*.7+i/5+fx*.01)%1;ctx.globalAlpha=1-q;circle(fx+Math.sin(q*7+i*2)*8,fy-18-q*40,1.6,'#ffd94a');}ctx.globalAlpha=1;
}
function drawTreehouseTop(){
 const{x,y}=TREEHOUSE;
 ctx.fillStyle='rgba(10,0,25,.3)';ctx.beginPath();ctx.ellipse(x+6,y+56,74,26,0,0,6.283);ctx.fill();
 // the big tree
 ctx.beginPath();ctx.moveTo(x-16,y+62);ctx.quadraticCurveTo(x-10,y+30,x-13,y);ctx.lineTo(x+13,y);ctx.quadraticCurveTo(x+10,y+30,x+18,y+62);ctx.quadraticCurveTo(x,y+68,x-16,y+62);inked('#6b4a2e',3);
 const lobes=[[0,-22,62],[-46,-6,36],[46,-10,38],[-28,-52,36],[30,-54,34],[-58,-36,24],[58,-40,24],[0,-74,30]];
 ctx.fillStyle=OUT;for(const[a,b,r]of lobes){ctx.beginPath();ctx.arc(x+a,y+b,r+3.5,0,6.283);ctx.fill();}
 for(const[a,b,r]of lobes)circle(x+a,y+b,r,'#27512a');for(const[a,b,r]of lobes)circle(x+a-r*.12,y+b-r*.16,r*.84,'#377a35');for(const[a,b,r]of lobes)circle(x+a-r*.3,y+b-r*.36,r*.46,'#56a348');
 // ladder
 ctx.strokeStyle=OUT;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x-9,y+14);ctx.lineTo(x-9,y+64);ctx.moveTo(x+9,y+14);ctx.lineTo(x+9,y+64);ctx.stroke();ctx.strokeStyle='#d9b27a';ctx.lineWidth=2.5;ctx.stroke();
 for(let i=0;i<5;i++){ctx.strokeStyle=OUT;ctx.lineWidth=4.5;ctx.beginPath();ctx.moveTo(x-9,y+22+i*9);ctx.lineTo(x+9,y+22+i*9);ctx.stroke();ctx.strokeStyle='#d9b27a';ctx.lineWidth=2.2;ctx.stroke();}
 // the little house
 rr(ctx,x-46,y+8,92,9,3);inked('#7a4f2e',2.6);
 rr(ctx,x-38,y-36,76,46,4);inked('#a8743f',3);
 ctx.strokeStyle='rgba(70,40,15,.45)';ctx.lineWidth=1.5;for(let i=1;i<5;i++){ctx.beginPath();ctx.moveTo(x-37,y-36+i*9.2);ctx.lineTo(x+37,y-36+i*9.2);ctx.stroke();}
 ctx.fillStyle='rgba(255,230,190,.2)';ctx.fillRect(x-36,y-34,72,6);
 glowAt(x+16,y-14,26,'#ffd66b',.6+Math.sin(T*3)*.08,true);
 rr(ctx,x+7,y-24,18,18,3);inked('#ffd66b',2.6);ctx.strokeStyle=OUT;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+16,y-24);ctx.lineTo(x+16,y-6);ctx.moveTo(x+7,y-15);ctx.lineTo(x+25,y-15);ctx.stroke();
 rr(ctx,x-26,y-20,18,30,3);inked('#8a5a32',2.6);circle(x-12,y-4,1.8,GOLD);
 ctx.beginPath();ctx.moveTo(x-50,y-34);ctx.lineTo(x,y-70);ctx.lineTo(x+50,y-34);ctx.closePath();inked('#c0504d',3);
 ctx.strokeStyle='rgba(60,10,20,.3)';ctx.lineWidth=1.5;for(let i=1;i<4;i++){const yy=y-34-i*9,hw=50-i*12.5;ctx.beginPath();ctx.moveTo(x-hw,yy);ctx.lineTo(x+hw,yy);ctx.stroke();}
 ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-40,y-39);ctx.lineTo(x-4,y-65);ctx.stroke();
 // flag
 ctx.strokeStyle=OUT;ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+30,y-50);ctx.lineTo(x+30,y-98);ctx.stroke();ctx.strokeStyle='#8a5a32';ctx.lineWidth=2.5;ctx.stroke();
 ctx.beginPath();ctx.moveTo(x+31,y-97);for(let i=1;i<=6;i++)ctx.lineTo(x+31+i*5,y-97+i*1.2+Math.sin(T*5-i*.8)*2.4*i/6);for(let i=6;i>=1;i--)ctx.lineTo(x+31+i*5,y-80-i*1.2+Math.sin(T*5-i*.8)*2.4*i/6);ctx.lineTo(x+31,y-80);ctx.closePath();inked(LIME,2.2);
 homeOutside(x,y);   // what he has built: home-eli.js
 drawAntenna(x,y);   // quests.js
 drawCampfire(x+52,y+60,true);
 label('Treehouse',x,y+90,'#fff',15);
}
function magicDoor(d,col,rgb){
 glowAt(d.x+d.w/2,d.y+d.h/2,70,col,.3,true);
 ctx.fillStyle=`rgba(${rgb},${.62+Math.sin(T*6)*.2})`;ctx.fillRect(d.x,d.y,d.w,d.h);
 ctx.strokeStyle='#fff';ctx.globalAlpha=.8;ctx.lineWidth=2.5;ctx.lineCap='round';for(let i=0;i<5;i++){const yy=d.y+((i*26+T*50)%d.h);ctx.beginPath();ctx.moveTo(d.x+3,yy);ctx.lineTo(d.x+d.w/2+Math.sin(T*9+i)*6,yy-7);ctx.lineTo(d.x+d.w-3,yy);ctx.stroke();}ctx.globalAlpha=1;
 ctx.lineWidth=3;ctx.strokeStyle=OUT;ctx.strokeRect(d.x,d.y,d.w,d.h);
}
function swirl(px,py,s,rgbf,glow){
 glowAt(px,py,150*s+Math.sin(T*2)*10,glow,.5,true);
 for(let i=5;i>0;i--){ctx.strokeStyle=rgbf(i);ctx.lineWidth=(8-i*.6)*s;ctx.lineCap='round';ctx.beginPath();ctx.ellipse(px,py,(34+i*15)*s,(18+i*8)*s,T*(i%2?1:-1)*(.5+i*.12),0,4.4);ctx.stroke();}
 oval(px,py,30*s,17*s,'#0d0418');
 for(let i=0;i<6;i++){const q=(T*.5+i/6)%1,an=i*1.05+T;ctx.globalAlpha=q;circle(px+Math.cos(an)*(1-q)*110*s,py+Math.sin(an)*(1-q)*56*s,2.5,'#fff');}ctx.globalAlpha=1;
}
function paintHouse(g,h,i){
 const[x,y,w,hh]=h,col=ROOF_COLS[i%ROOF_COLS.length],wallH=36,ry=y+hh-wallH,ridge=y+(hh-wallH)*.4,south=h[4],gloom=gloomAt(x,y);
 const wall=WALL_COLS[i%WALL_COLS.length];
 g.fillStyle='rgba(10,0,25,.34)';g.beginPath();g.moveTo(x+6,y+hh);g.lineTo(x+w,y+hh);g.lineTo(x+w,y+6);g.lineTo(x+w+16,y+22);g.lineTo(x+w+16,y+hh+14);g.lineTo(x+20,y+hh+14);g.fill();
 // front wall with windows and a door
 g.fillStyle=wall;g.fillRect(x+4,ry,w-8,wallH);
 g.strokeStyle='rgba(60,40,70,.16)';g.lineWidth=1;for(let yy=ry+6;yy<y+hh-5;yy+=6){g.beginPath();g.moveTo(x+4,yy);g.lineTo(x+w-4,yy);g.stroke();}
 g.fillStyle='rgba(20,5,40,.28)';g.fillRect(x+4,ry,w-8,7);g.fillStyle='#6d6478';g.fillRect(x+4,y+hh-5,w-8,5);
 const doorX=x+w*.35,slots=[];for(let k=0;k<4;k++){const wx=x+18+k*(w-36)/3;if(!south||Math.abs(wx-doorX)>22)slots.push(wx);}
 slots.forEach((wx,k)=>{const lit=(i*3+k*5)%7<4-gloom*3,boarded=(i+k)%5===0&&gloom>.3;
  if(lit){const lg=g.createRadialGradient(wx,ry+18,2,wx,ry+18,34);lg.addColorStop(0,'rgba(255,214,107,.45)');lg.addColorStop(1,'rgba(255,214,107,0)');g.fillStyle=lg;g.fillRect(wx-34,ry-10,68,60);}
  g.fillStyle=lit?'#ffd66b':'#3b3a5c';rr(g,wx-9,ry+10,18,17,2);g.fill();g.lineWidth=2.5;g.strokeStyle='#fff';g.stroke();g.lineWidth=1.5;g.strokeStyle=OUT;rr(g,wx-10.5,ry+8.5,21,20,3);g.stroke();
  g.strokeStyle='#fff';g.lineWidth=1.6;g.beginPath();g.moveTo(wx,ry+10);g.lineTo(wx,ry+27);g.moveTo(wx-9,ry+18);g.lineTo(wx+9,ry+18);g.stroke();
  if(lit){g.fillStyle='rgba(255,255,255,.5)';g.fillRect(wx-7,ry+12,3,5);}
  else{g.strokeStyle='rgba(200,210,255,.6)';g.lineWidth=1;g.beginPath();g.moveTo(wx-6,ry+13);g.lineTo(wx-1,ry+20);g.lineTo(wx-4,ry+25);g.moveTo(wx-1,ry+20);g.lineTo(wx+5,ry+22);g.stroke();}
  if(boarded){g.fillStyle='#a8743f';g.strokeStyle=OUT;g.lineWidth=1.5;for(const[a,r]of[[ry+13,.12],[ry+21,-.1]]){g.save();g.translate(wx,a);g.rotate(r);g.fillRect(-13,-2.5,26,5);g.strokeRect(-13,-2.5,26,5);g.restore();}}
  g.fillStyle=mixCol('#c0504d','#5b4a7a',gloom);rr(g,wx-11,ry+28,22,4,1.5);g.fill();    // flower box
 });
 if(south){const dc=DOOR_COLS[i%DOOR_COLS.length];g.fillStyle=dc;rr(g,doorX-9,ry+7,18,29,3);g.fill();g.lineWidth=2.5;g.strokeStyle=OUT;g.stroke();
  g.fillStyle=lighter(dc,.25);g.fillRect(doorX-6,ry+10,12,8);g.fillRect(doorX-6,ry+21,12,11);g.fillStyle=GOLD;g.beginPath();g.arc(doorX+5,ry+22,1.8,0,6.283);g.fill();}
 g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x+4,ry,w-8,wallH);
 // roof: back slope catches the light, front slope is in shade
 g.fillStyle=lighter(col,.14);g.fillRect(x,y,w,ridge-y);g.fillStyle=darker(col,.12);g.fillRect(x,ridge,w,ry+5-ridge);
 g.save();g.beginPath();g.rect(x,y,w,ry+5-y);g.clip();
 g.strokeStyle='rgba(20,5,40,.2)';g.lineWidth=1.4;
 for(let yy=y+9,row=0;yy<ry+5;yy+=9,row++){g.beginPath();g.moveTo(x,yy);g.lineTo(x+w,yy);g.stroke();for(let xx=x+(row%2?7:0);xx<x+w;xx+=14){g.beginPath();g.moveTo(xx,yy);g.lineTo(xx,yy+9);g.stroke();}}
 let s=i*77+5;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let k=0;k<26;k++){g.fillStyle=R()<.5?'rgba(255,255,255,.1)':'rgba(20,5,40,.13)';g.fillRect(x+Math.floor(R()*w/14)*14,y+Math.floor(R()*(ry-y)/9)*9,14,9);}
 g.restore();
 g.fillStyle=lighter(col,.4);g.fillRect(x+3,ridge-2.5,w-6,5);g.fillStyle=darker(col,.4);g.fillRect(x,ry+1,w,4);
 g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x,y,w,ry+5-y);
 // chimney
 const cx=x+w*.72,cy=y+10;g.fillStyle='#6b4334';g.fillRect(cx,cy+16,20,9);g.fillStyle='#8f5d48';g.fillRect(cx,cy,20,18);g.strokeStyle='rgba(40,15,20,.35)';g.lineWidth=1;for(let k=1;k<4;k++){g.beginPath();g.moveTo(cx,cy+16+k*3);g.lineTo(cx+20,cy+16+k*3);g.stroke();}
 g.lineWidth=2.5;g.strokeStyle=OUT;g.strokeRect(cx,cy,20,25);g.beginPath();g.moveTo(cx,cy+17);g.lineTo(cx+20,cy+17);g.stroke();g.fillStyle='#22141c';rr(g,cx+4.5,cy+4.5,11,9,2);g.fill();
 // glowing vines crawling over the roof
 g.lineCap='round';g.lineJoin='round';
 for(const v of roofVines(h,i,gloom)){const path=()=>{g.beginPath();v.forEach(([a,b],j)=>j?g.lineTo(a,b):g.moveTo(a,b));};
  g.strokeStyle=OUT;g.lineWidth=9;path();g.stroke();g.strokeStyle='#5a1fb3';g.lineWidth=6;path();g.stroke();g.strokeStyle='#9d4dff';g.lineWidth=3;path();g.stroke();
  v.forEach(([a,b],j)=>{g.fillStyle='#7a3bd6';g.beginPath();g.ellipse(a+6,b+2,6,3,.6,0,6.283);g.fill();g.fillStyle='#c78bff';g.beginPath();g.ellipse(a+6,b+1.4,3.4,1.5,.6,0,6.283);g.fill();
   if(j%2){g.fillStyle='rgba(226,198,255,.35)';g.beginPath();g.arc(a-3,b,7,0,6.283);g.fill();g.fillStyle='#f3e4ff';g.beginPath();g.arc(a-3,b,2.6,0,6.283);g.fill();}});}
}
function paintYard(g,h,i){
 const[x,y,w,hh]=h,X=x-40,Y=y-36,Wd=w+80,Hd=hh+72;
 g.save();rr(g,X,Y,Wd,Hd,16);g.fillStyle='#62a84c';g.fill();g.clip();
 for(let k=-Hd;k<Wd;k+=28){g.fillStyle='rgba(255,255,255,.055)';g.beginPath();g.moveTo(X+k,Y);g.lineTo(X+k+14,Y);g.lineTo(X+k+14+Hd,Y+Hd);g.lineTo(X+k+Hd,Y+Hd);g.fill();}   // mowing stripes
 g.restore();
 // a few round bushes against the front corners of the house
 const sick=gloomAt(x,y),keep=[4,17,w-17,w-4].filter((a,k)=>(i+k)%5).map(a=>[x+a,y+hh+7]);
 for(const[a,b]of keep){g.fillStyle='rgba(10,0,25,.25)';g.beginPath();g.ellipse(a+3,b+5,9,6,0,0,6.283);g.fill();}
 for(const[a,b]of keep){g.fillStyle='#1c3d1f';g.beginPath();g.arc(a,b,9.5,0,6.283);g.fill();}
 for(const[a,b]of keep){const q=(a*3+b*5)%7;g.fillStyle=q<sick*6?'#5b4a7a':q%2?'#2f6a2c':'#357532';g.beginPath();g.arc(a,b,7.5,0,6.283);g.fill();g.fillStyle=q<sick*6?'#7b68a6':'#55a047';g.beginPath();g.arc(a-2,b-2.5,3.2,0,6.283);g.fill();}
}
function paintCar(g,x,y,w,h,col,vined,doorOpen){
 const horiz=w>h;g.save();g.translate(x+w/2,y+h/2);if(!horiz)g.rotate(Math.PI/2);const L=Math.max(w,h),S=Math.min(w,h);
 g.fillStyle='rgba(10,0,25,.35)';rr(g,-L/2+5,-S/2+7,L,S,9);g.fill();
 g.fillStyle='#1d1a26';for(const a of[-L*.3,L*.28])for(const b of[-S/2-2,S/2-3]){rr(g,a-7,b,14,5,2);g.fill();}          // wheels
 if(doorOpen){g.save();g.translate(L*.02,S/2-1);g.rotate(.8);g.fillStyle=darker(col,.15);rr(g,0,-2.5,L*.27,5,2);g.fill();g.strokeStyle=OUT;g.lineWidth=2;g.stroke();g.restore();}
 g.fillStyle=col;rr(g,-L/2,-S/2,L,S,9);g.fill();g.lineWidth=3;g.strokeStyle=OUT;g.stroke();
 g.fillStyle=lighter(col,.25);rr(g,-L/2+4,-S/2+3,L-8,5,3);g.fill();g.fillStyle=darker(col,.2);rr(g,-L/2+4,S/2-7,L-8,4,2);g.fill();
 g.fillStyle='#2a2440';rr(g,-L*.3,-S/2+4,L*.56,S-8,6);g.fill();                                                                 // glass all around
 g.fillStyle='#9fd2ee';rr(g,L*.13,-S/2+5.5,L*.11,S-11,3);g.fill();g.fillStyle='#7fb6d6';rr(g,-L*.28,-S/2+5.5,L*.08,S-11,3);g.fill();
 g.fillStyle=lighter(col,.1);rr(g,-L*.18,-S/2+6,L*.29,S-12,4);g.fill();g.fillStyle='rgba(255,255,255,.3)';rr(g,-L*.15,-S/2+7.5,L*.2,3,1.5);g.fill();   // roof
 g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.5;g.beginPath();g.moveTo(L*.16,-S/2+7);g.lineTo(L*.22,S/2-9);g.stroke();
 g.fillStyle='#fff6b0';rr(g,L/2-5,-S/2+4,4,7,1.5);g.fill();rr(g,L/2-5,S/2-11,4,7,1.5);g.fill();g.fillStyle='#ff4d4d';rr(g,-L/2+1,-S/2+4,4,7,1.5);g.fill();rr(g,-L/2+1,S/2-11,4,7,1.5);g.fill();
 if(vined){g.lineCap='round';g.strokeStyle=OUT;g.lineWidth=8;g.beginPath();g.moveTo(-L/2-6,S/2);g.quadraticCurveTo(-L*.1,-S*.3,L*.24,S/2+4);g.stroke();g.strokeStyle='#5a1fb3';g.lineWidth=5;g.stroke();g.strokeStyle='#9d4dff';g.lineWidth=2.5;g.stroke();
  g.fillStyle='#f3e4ff';g.beginPath();g.arc(-L*.06,-S*.05,2.6,0,6.283);g.fill();}
 g.restore();
}
function paintBus(g){
 const[x,y,w,h]=[2000,1290,210,58]; // drawn at the old spot, then slid into placeg.fillStyle='rgba(10,0,25,.35)';rr(g,x+7,y+10,w,h,9);g.fill();
 g.fillStyle='#1d1a26';for(const a of[x+34,x+w-50])for(const b of[y-3,y+h-3]){rr(g,a,b,20,6,2);g.fill();}
 g.fillStyle='#ffc61a';rr(g,x,y,w,h,9);g.fill();g.lineWidth=3;g.strokeStyle=OUT;g.stroke();
 g.fillStyle='#ffe07a';rr(g,x+6,y+3,w-12,6,3);g.fill();g.fillStyle='#e0a200';rr(g,x+6,y+h-8,w-12,5,2);g.fill();
 g.fillStyle='#f4b800';rr(g,x+14,y+9,w-34,h-18,6);g.fill();g.strokeStyle='rgba(120,80,0,.35)';g.lineWidth=1.5;for(let i=1;i<7;i++){g.beginPath();g.moveTo(x+14+i*25,y+9);g.lineTo(x+14+i*25,y+h-9);g.stroke();}
 g.fillStyle='#1d1d26';g.fillRect(x+4,y+h/2-1.5,6,3);
 g.fillStyle='#9fd2ee';rr(g,x+w-17,y+7,10,h-14,3);g.fill();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.5;g.beginPath();g.moveTo(x+w-14,y+10);g.lineTo(x+w-10,y+h-12);g.stroke();
 g.fillStyle='#ff4d4d';rr(g,x+w-5,y+5,4,7,1.5);g.fill();rr(g,x+w-5,y+h-12,4,7,1.5);g.fill();
 g.font="800 13px Nunito,sans-serif";g.textAlign='center';g.fillStyle='#1d1d26';g.fillText('SCHOOL BUS',x+w/2-6,y+h/2+5);
 g.lineCap='round';g.strokeStyle=OUT;g.lineWidth=9;g.beginPath();g.moveTo(x+30,y+h+6);g.bezierCurveTo(x+60,y-10,x+120,y+h,x+150,y-8);g.stroke();g.strokeStyle='#5a1fb3';g.lineWidth=6;g.stroke();g.strokeStyle='#9d4dff';g.lineWidth=3;g.stroke();
 for(const[a,b]of[[x+62,y+16],[x+112,y+34]]){g.fillStyle='rgba(226,198,255,.4)';g.beginPath();g.arc(a,b,7,0,6.283);g.fill();g.fillStyle='#f3e4ff';g.beginPath();g.arc(a,b,2.6,0,6.283);g.fill();}
}
function yardProp(g,kind,x,y){
 g.lineWidth=2;g.strokeStyle=OUT;
 if(kind===0){g.fillStyle='#fff';g.beginPath();g.arc(x,y,16,0,6.283);g.fill();g.stroke();g.fillStyle='#5ec8f2';g.beginPath();g.arc(x,y,12,0,6.283);g.fill();g.fillStyle='#ffd94a';g.beginPath();g.ellipse(x+4,y-3,5,3,0,0,6.283);g.fill();}// kiddie pool + duck
 else if(kind===1){g.fillStyle='#2e6bff';g.beginPath();g.arc(x,y,18,0,6.283);g.fill();g.stroke();g.fillStyle='#1a1a24';g.beginPath();g.arc(x,y,13,0,6.283);g.fill();}// trampoline
 else if(kind===2){g.fillStyle='#7a4f2e';g.fillRect(x-16,y-14,32,28);g.strokeRect(x-16,y-14,32,28);for(let i=0;i<3;i++){g.fillStyle='#5a3a20';g.fillRect(x-14,y-11+i*9,28,4);for(let j=0;j<4;j++){g.fillStyle=j%2?'#ff6b4a':'#4fbf3a';g.beginPath();g.arc(x-10+j*7,y-9+i*9,2.5,0,6.283);g.fill();}}}// garden
 else if(kind===3){g.fillStyle='#8a5a32';g.fillRect(x-16,y-12,32,24);g.fillStyle='#ecd08e';g.fillRect(x-13,y-9,26,18);g.fillStyle='#e84a4a';g.fillRect(x+2,y-4,6,7);g.fillStyle='#ffd94a';g.beginPath();g.arc(x-6,y+2,3,0,6.283);g.fill();}// sandbox
 else if(kind===4){g.strokeStyle='#c9cdd6';g.lineWidth=4;g.beginPath();g.moveTo(x-20,y);g.lineTo(x+20,y);g.stroke();g.lineWidth=1.5;g.strokeStyle='#888';for(const o of[-9,9]){g.beginPath();g.moveTo(x+o,y);g.lineTo(x+o,y+12);g.stroke();g.fillStyle=o<0?'#e84a4a':'#4f81bd';g.fillRect(x+o-5,y+11,10,4);}}// swing set
 else if(kind===5){g.fillStyle='#c0504d';g.fillRect(x-11,y-9,22,18);g.strokeRect(x-11,y-9,22,18);g.strokeStyle='rgba(0,0,0,.3)';g.beginPath();g.moveTo(x-11,y);g.lineTo(x+11,y);g.stroke();g.fillStyle='#4f81bd';g.beginPath();g.arc(x+18,y+6,4,0,6.283);g.fill();}// dog house + bowl
 else{g.fillStyle='#22222c';g.beginPath();g.arc(x,y,9,0,6.283);g.fill();g.stroke();g.strokeStyle='#666';g.lineWidth=1;for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(x-6,y+i*3);g.lineTo(x+6,y+i*3);g.stroke();}g.fillStyle='#e84a4a';g.beginPath();g.moveTo(x+16,y-8);g.lineTo(x+20,y+4);g.lineTo(x+12,y+4);g.fill();}// grill + gnome
}
function paintBike(g,x,y,col,ang){g.save();g.translate(x,y);g.rotate(ang||0);g.strokeStyle=OUT;g.lineWidth=2;for(const o of[-9,9]){g.beginPath();g.arc(o,0,6,0,6.283);g.stroke();}g.strokeStyle=col;g.lineWidth=3;g.beginPath();g.moveTo(-9,0);g.lineTo(0,-1);g.lineTo(9,0);g.moveTo(0,-1);g.lineTo(6,-6);g.stroke();g.restore();}
function signPost(g,x,y,t,w){g.fillStyle='#5b3a1e';g.fillRect(x-2,y,4,16);g.fillStyle='#c9965a';rr(g,x-w/2,y-20,w,22,3);g.fill();g.lineWidth=2;g.strokeStyle=OUT;g.stroke();g.font="800 11px Nunito,sans-serif";g.textAlign='center';g.fillStyle='#3a220e';g.fillText(t,x,y-5);}
function sprayText(g,t,x,y,col,size,rot){g.save();g.translate(x,y);g.rotate(rot||0);g.font=`${size}px 'Luckiest Guy',Impact,sans-serif`;g.textAlign='center';g.globalAlpha=.85;g.fillStyle=col;g.fillText(t,0,0);g.globalAlpha=1;g.restore();}
function paintBarricade(g,x,y,txt){ // striped sawhorse sign
 gShadow(g,x,y+16,30,5);
 g.strokeStyle=OUT;g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(x-22,y+16);g.lineTo(x-16,y-2);g.moveTo(x+22,y+16);g.lineTo(x+16,y-2);g.stroke();
 g.strokeStyle='#c9965a';g.lineWidth=2.6;g.stroke();
 rr(g,x-30,y-16,60,16,3);g.save();g.clip();g.fillStyle='#fff';g.fillRect(x-30,y-16,60,16);g.fillStyle='#ff6b3d';for(let k=-40;k<40;k+=14){g.beginPath();g.moveTo(x+k,y-16);g.lineTo(x+k+7,y-16);g.lineTo(x+k-1,y);g.lineTo(x+k-8,y);g.fill();}g.restore();
 rr(g,x-30,y-16,60,16,3);g.lineWidth=2;g.strokeStyle=OUT;g.stroke();
 if(txt){rr(g,x-26,y-34,52,15,3);gInk(g,'#ffcf3b',2);gText(g,txt,x,y-23,8.5,'#3a220e','900 ');}
 gOval(g,x-24,y-18,3,3,'#ffe36b');gOval(g,x+24,y-18,3,3,'#ffe36b');
}
function paintRubble(g,w){
 let sd=Math.floor(w.x*7+w.y)|1;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
 g.fillStyle='rgba(10,0,25,.3)';g.beginPath();g.ellipse(w.x+w.w/2+4,w.y+w.h/2+8,w.w*.75,w.h*.58,0,0,6.283);g.fill();
 const n=Math.ceil(w.w*w.h/420),cols=[['#b7b1a2','#8a8577'],['#a29d8e','#77726a'],['#c4bcae','#948d80'],['#9a8f88','#6e6560']];
 const list=[];for(let k=0;k<n;k++)list.push({x:w.x+R()*w.w,y:w.y+R()*w.h,r:9+R()*13,c:cols[k%4],a:R()*.6-.3});
 list.sort((a,b)=>a.y-b.y);
 for(const s of list){const h=s.r*.6;g.save();g.translate(s.x,s.y);g.rotate(s.a);
  // a chunky slab: darker front face, lighter top
  g.beginPath();g.moveTo(-s.r,-h*.3);g.lineTo(s.r*.9,-h*.5);g.lineTo(s.r,h*.5);g.lineTo(-s.r*.9,h*.6);g.closePath();gInk(g,s.c[1],2);
  g.beginPath();g.moveTo(-s.r,-h*.3);g.lineTo(-s.r*.6,-h*1.2);g.lineTo(s.r*.8,-h*1.3);g.lineTo(s.r*.9,-h*.5);g.closePath();gInk(g,s.c[0],2);
  g.strokeStyle='rgba(40,30,30,.35)';g.lineWidth=1.2;g.beginPath();g.moveTo(-s.r*.2,-h*1.2);g.lineTo(0,-h*.7);g.lineTo(-s.r*.15,-h*.4);g.stroke();
  if(R()<.4){g.strokeStyle='#8a4a2a';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(s.r*.3,-h*.9);g.lineTo(s.r*.6+R()*8,-h*2-R()*8);g.stroke();}
  g.restore();}
 for(let k=0;k<n/2;k++)gOval(g,w.x+R()*w.w,w.y+w.h+R()*8-4,2+R()*2,1.5+R(),'#8a8577');
}
function drawJoy(){
 if(phase!=='play')return;
 const ox=joy?joy.ox:SA.l+(W<560?90:110),oy=joy?joy.oy:H-SA.b-(W<560?100:110);
 let kx=0,ky=0;if(joy&&!slidOff()){kx=joy.x-joy.ox;ky=joy.y-joy.oy;const d=Math.hypot(kx,ky);if(d>JR){kx=kx/d*JR;ky=ky/d*JR;}}
 ctx.globalAlpha=joy?.9:.5;
 ctx.fillStyle='rgba(25,10,45,.45)';ctx.beginPath();ctx.arc(ox,oy,JR+14,0,6.283);ctx.fill();
 ctx.strokeStyle='rgba(182,255,59,.8)';ctx.lineWidth=3;ctx.stroke();
 ctx.fillStyle='rgba(182,255,59,.7)';for(let i=0;i<4;i++){const a=i*Math.PI/2;ctx.save();ctx.translate(ox+Math.cos(a)*(JR+2),oy+Math.sin(a)*(JR+2));ctx.rotate(a);ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(-3,-6);ctx.lineTo(-3,6);ctx.fill();ctx.restore();}
 ctx.fillStyle='#b6ff3b';ctx.beginPath();ctx.arc(ox+kx,oy+ky,26,0,6.283);ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=3;ctx.stroke();
 if(!joy){ctx.font='800 13px Nunito,sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('Move',ox,oy+JR+32);}
 ctx.globalAlpha=1;
}

// purple vines on a roof: more of them the deeper into the monster realm the house is
function roofVines(h,i,gloom){
 let sd=i*131+7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;const out=[];
 for(let k=0;k<Math.round(gloom*3);k++){const pts=[];let x=h[0]+R()*h[2],y=h[1];for(let j=0;j<6;j++){pts.push([clamp(x,h[0],h[0]+h[2]),clamp(y,h[1],h[1]+h[3])]);x+=(R()-.5)*40;y+=h[3]/5;}out.push(pts);}
 return out;
}
/* ---------- Minmin and Momo ---------- */
const CAT_EYE='#6fc95a',CAT_EYE_DK='#2f6b2a',CAT_PUPIL='#1b1d17',CAT_PINK='#ff9fb4',CAT_BLUSH='rgba(255,110,140,.45)',CAT_WHITE='#fbf4e6';
function heartIcon(x,y,s){ctx.fillStyle='#ff6b8b';ctx.beginPath();ctx.moveTo(x,y+s*.9);ctx.bezierCurveTo(x-s*1.4,y,x-s*.7,y-s*.9,x,y-s*.25);ctx.bezierCurveTo(x+s*.7,y-s*.9,x+s*1.4,y,x,y+s*.9);ctx.fill();}
/* The cats: a huge soft head on a tiny body, little nubs for paws, a small face low down.
   hr = head size. They're drawn about half as tall as Eli. How they behave is in kit.js. */
const CAT_LINE='#3a2130';
function catHead(g,hx,hy,hr,cs,fat,m,look,away,ears){
 const w=hr*(fat?1.24:1.12),h=hr*.92,lx=(look||0)*hr*.17,fold=ears||0;
 const ink=k=>{g.lineWidth=k||1.7;g.strokeStyle=CAT_LINE;g.lineJoin=g.lineCap='round';g.stroke();};
 const ov=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.283);g.fill();};
 // small round-tipped ears, far apart. They fold back when it runs
 for(const o of[-1,1]){g.save();g.translate(hx+o*w*.62+lx*.3,hy-h*.62);g.rotate(o*(.3+fold*.7));
  g.beginPath();g.moveTo(-hr*.38,hr*.2);g.quadraticCurveTo(-hr*.18,-hr*.62,0,-hr*.62);g.quadraticCurveTo(hr*.18,-hr*.62,hr*.38,hr*.2);g.closePath();g.fillStyle=cs.col;g.fill();ink();
  if(!away){g.beginPath();g.moveTo(-hr*.18,hr*.14);g.quadraticCurveTo(-hr*.06,-hr*.36,0,-hr*.36);g.quadraticCurveTo(hr*.06,-hr*.36,hr*.18,hr*.14);g.closePath();g.fillStyle=CAT_PINK;g.fill();}g.restore();}
 // the head is a soft rice ball: flat top, cheeks that sag
 g.beginPath();g.moveTo(hx,hy-h);g.bezierCurveTo(hx+w*.72,hy-h,hx+w,hy-h*.42,hx+w,hy+h*.16);g.bezierCurveTo(hx+w,hy+h*.82,hx+w*.5,hy+h*.92,hx,hy+h*.92);
 g.bezierCurveTo(hx-w*.5,hy+h*.92,hx-w,hy+h*.82,hx-w,hy+h*.16);g.bezierCurveTo(hx-w,hy-h*.42,hx-w*.72,hy-h,hx,hy-h);g.closePath();g.fillStyle=cs.col;g.fill();ink(1.9);
 // three tabby marks on top, two on each cheek
 g.strokeStyle=cs.stripe;g.lineCap='round';g.lineWidth=hr*.2;g.beginPath();
 for(const k of[-.34,0,.34]){g.moveTo(hx+lx*.6+hr*k,hy-h*.8);g.lineTo(hx+lx*.6+hr*k*.92,hy-h*(k?.56:.42));}g.stroke();
 if(away){g.lineWidth=hr*.16;g.beginPath();for(const k of[-.05,.3]){g.moveTo(hx-hr*(.45-k*.4),hy+h*k);g.quadraticCurveTo(hx,hy+h*(k+.16),hx+hr*(.45-k*.4),hy+h*k);}g.stroke();return;}
 const x=hx+lx,y=hy+h*.24,sp=hr*(fat?.6:.56),er=hr*.25;
 // white muzzle, pink cheeks
 ov(x-hr*.17,y+hr*.27,hr*.27,hr*.22,CAT_WHITE);ov(x+hr*.17,y+hr*.27,hr*.27,hr*.22,CAT_WHITE);ov(x,y+hr*.4,hr*.24,hr*.16,CAT_WHITE);
 for(const o of[-1,1])ov(x+o*hr*.84,y+hr*.3,hr*.19,hr*.13,'rgba(255,112,132,.72)');
 // eyes
 for(const o of[-1,1]){const ex=x+o*sp;
  g.strokeStyle=CAT_LINE;g.lineCap='round';g.lineWidth=Math.max(1.1,hr*.15);
  if(m==='happy'||m==='sleep'){g.beginPath();const u=m==='happy'?1:-1;g.moveTo(ex-er*.95,y+u*er*.3);g.quadraticCurveTo(ex,y-u*er*.95,ex+er*.95,y+u*er*.3);g.stroke();}
  else if(m==='blink'){g.beginPath();g.moveTo(ex-er*.9,y);g.lineTo(ex+er*.9,y);g.stroke();}
  else if(m==='fierce'){g.beginPath();g.moveTo(ex-o*-er*.9,y-er*.8);g.lineTo(ex-o*er*.7,y);g.lineTo(ex-o*-er*.9,y+er*.8);g.stroke();}
  else{ // big shiny eyes, green at the bottom
   ov(ex,y,er*1.12,er*1.35,CAT_LINE);ov(ex,y+er*.42,er*.86,er*.78,CAT_EYE);ov(ex,y-er*.02,er*.68,er*.86,CAT_PUPIL);
   ov(ex-er*.3,y-er*.5,er*.44,er*.46,'#fff');ov(ex+er*.42,y+er*.55,er*.2,er*.2,'#fff');}}
 // a tiny nose and a w for a mouth
 ov(x,y+hr*.12,hr*.09,hr*.065,'#e8748c');g.strokeStyle=CAT_LINE;g.lineWidth=Math.max(.8,hr*.09);
 if(m==='fierce'||m==='happy'){g.beginPath();g.moveTo(x-hr*.15,y+hr*.24);g.quadraticCurveTo(x,y+hr*.3,x+hr*.15,y+hr*.24);g.quadraticCurveTo(x+hr*.11,y+hr*.54,x,y+hr*.54);g.quadraticCurveTo(x-hr*.11,y+hr*.54,x-hr*.15,y+hr*.24);g.closePath();g.fillStyle='#e8566f';g.fill();g.stroke();}
 else{g.beginPath();g.moveTo(x-hr*.2,y+hr*.23);g.quadraticCurveTo(x-hr*.1,y+hr*.36,x,y+hr*.22);g.quadraticCurveTo(x+hr*.1,y+hr*.36,x+hr*.2,y+hr*.23);g.stroke();}
 // whiskers that stick out past the cheeks
 g.strokeStyle=CAT_LINE;g.lineWidth=.8;g.beginPath();for(const o of[-1,1])for(const k of[.1,.34]){g.moveTo(hx+o*w*.9,hy+h*k);g.lineTo(hx+o*w*1.22,hy+h*(k*1.5-.06));}g.stroke();
}
function drawCat(c){
 const cs=CATS[c.kind],f=c.face,r=cs.r,fat=cs.fat;
 if(Math.abs(f.x)>.25)c.dir=f.x<0?-1:1;const dir=c.dir||1;
 const sit=c.state==='sit',run=c.state==='run',hit=c.swipeT>0&&c.state==='swipe',nap=sit&&c.idle>(fat?7:12),away=!sit&&!hit&&f.y<-.75,walk=c.walk||0;
 const hr=r*(fat?.98:1.18),bw=r*(fat?1.12:.86),bh=r*(fat?.84:.7);
 // the pounce: k goes from 0 to 1. A quick leap onto the monster, a slap, and a hop back
 const k=hit?clamp(c.atk??1-c.swipeT/.32,0,1):0,out=hit?Math.sin(Math.pow(Math.min(1,k+.12),.7)*Math.PI):0;
 const px=c.x+f.x*out*13,py=c.y+f.y*out*10,air=hit?out*9:run?Math.max(0,Math.sin(walk))*3:sit?0:Math.abs(Math.sin(walk))*1.3;
 const breathe=Math.sin(T*(nap?1.8:2.8)+(fat?2:0))*.025,land=run?Math.sin(walk)*.09:0;
 oval(px,py+r*.8,(fat?bw*1.25:bw*1.4)*(1-air*.025),r*.38,'rgba(10,0,25,.28)');
 ctx.save();ctx.translate(px,py+r*.8-air);ctx.scale(dir*(1-breathe-land),1+breathe+land);   // 0,0 is the ground under it
 const ink=w=>{ctx.lineWidth=w||1.8;ctx.strokeStyle=CAT_LINE;ctx.lineJoin=ctx.lineCap='round';ctx.stroke();};
 const nub=(x,y,rx,ry,rot,col)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot||0,0,6.283);ctx.fillStyle=col||CAT_WHITE;ctx.fill();ink(1.4);};
 const tail=(x0,y0,x1,y1,x2,y2)=>{const tw=r*(fat?.46:.38);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(x1,y1,x2,y2);ctx.strokeStyle=CAT_LINE;ctx.lineWidth=tw+2.8;ctx.stroke();ctx.strokeStyle=cs.col;ctx.lineWidth=tw;ctx.stroke();
  ctx.strokeStyle=cs.stripe;ctx.lineCap='butt';ctx.setLineDash([tw*.5,tw*.8]);ctx.stroke();ctx.setLineDash([]);};
 const wag=Math.sin(T*(run?10:nap?1:4))*r*.28,stripes=(x,y,d,n)=>{ctx.strokeStyle=cs.stripe;ctx.lineWidth=r*.17;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<n;i++){ctx.moveTo(x+i*r*.36,y);ctx.lineTo(x+i*r*.36-r*.04,y+d);}ctx.stroke();};
 let hx,hy,mood,fold=0,look=.9;
 if(nap){ // a loaf, fast asleep
  tail(-bw*.8,-bh*.4,-bw*1.7,-bh*.2,-bw*.9+wag*.2,-r*.08);
  ctx.beginPath();ctx.ellipse(-bw*.2,-bh*.62,bw*1.22,bh*.78,0,0,6.283);ctx.fillStyle=cs.col;ctx.fill();ink();stripes(-bw*1,-bh*1.22,bh*.34,2);
  hx=bw*.5;hy=-hr*.74;mood='sleep';look=.3;
 }else if(sit){ // sitting up like a little person, paws on its tummy
  tail(-bw*.4,-r*.2,-bw*1.9,-r*.05,-bw*1.45+wag*.5,-r*.95);
  nub(-bw*.42,-r*.12,r*.3,r*.2);nub(bw*.42,-r*.12,r*.3,r*.2);
  ctx.beginPath();ctx.moveTo(-bw*.5,-bh*1.7);ctx.bezierCurveTo(-bw*1.15,-bh*.7,-bw*1.05,-r*.08,-bw*.45,-r*.08);ctx.lineTo(bw*.45,-r*.08);ctx.bezierCurveTo(bw*1.05,-r*.08,bw*1.15,-bh*.7,bw*.5,-bh*1.7);ctx.closePath();ctx.fillStyle=cs.col;ctx.fill();ink();
  oval(0,-bh*.55,bw*.58,bh*.62,CAT_WHITE);
  for(const o of[-1,1])nub(o*bw*.5,-bh*.98,r*.2,r*.3,o*.55,cs.col);
  hx=0;hy=-bh*1.25-hr*.72;mood=c.idle%6>3.4?'happy':'open';look=.5;
 }else{ // on four stubby legs, or flying through the air with its paws out
  const st=run?.42:.26,leg=(x,ph,back)=>{const s=hit?(x>0?.5:-.55)*r*out:Math.sin(walk+ph)*r*st,up=hit?r*.15:Math.max(0,Math.cos(walk+ph))*r*.2;nub(x+s,-r*.18-up,r*.22,r*.3,hit?(x>0?-1:1)*out:0,back?darker(cs.col,.16):CAT_WHITE);};
  const tilt=hit?-.35*out:run?Math.sin(walk)*.08:0;
  if(away){tail(0,-bh*.9,wag*1.4,-bh*2.2,wag*2,-bh*3-hr*.2);}
  else tail(-bw*.8,-bh*1,-bw*(run?2:1.75),-bh*(run?1.5:1.2),-bw*1.35+wag,-bh*(run?1.7:2.9));
  leg(-bw*.6,Math.PI,true);leg(bw*.45,0,true);
  ctx.save();ctx.rotate(tilt);ctx.beginPath();ctx.ellipse(0,-bh*.98,bw*(run||hit?1.14:1.02),bh*.86,0,0,6.283);ctx.fillStyle=cs.col;ctx.fill();ink();
  oval(bw*.2,-bh*.46,bw*.62,bh*.3,CAT_WHITE);if(!away)stripes(-bw*.72,-bh*1.66,bh*.5,2);ctx.restore();
  leg(-bw*.36,0);leg(bw*.66,Math.PI);
  hx=away?0:bw*.52+(hit?out*r*.3:0);hy=-bh*1.02-hr*.66+(run?Math.sin(walk-.7)*1:Math.sin(walk*2-.6)*.5)-(hit?out*2:0);
  fold=hit?.9:run?.55:0;mood=hit?'fierce':'open';if(away)hy-=1;
 }
 if(mood==='open'&&(T*.29+(fat?.5:0))%1<.035)mood='blink';
 catHead(ctx,hx,hy,hr,cs,fat,mood,look,away,fold);
 if(away)tail(0,-bh*.5,wag*1.4,-bh*1.4,wag*1.8,-bh*1.9);
 if(hit){ // the slap: one paw comes down
  const a=-1.3+2.2*Math.min(1,k*2.2);nub(hx+hr*1.05+Math.cos(a)*r*.35,hy+hr*.35+Math.sin(a)*r*.8,r*.34,r*.3,a);
 }
 ctx.restore();
 if(hit&&k<.7){ // three claw marks in the air
  ctx.save();ctx.translate(px+f.x*(r+9),py+f.y*(r+6)-r*.7);ctx.rotate(Math.atan2(f.y,f.x));ctx.globalAlpha=1-k/.7;ctx.lineCap='round';
  for(const q of[-5,0,5]){ctx.beginPath();ctx.arc(-9,q,12,-.75,-.75+1.5*Math.min(1,k*3.5));ctx.strokeStyle=CAT_LINE;ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=2.2;ctx.stroke();}ctx.restore();ctx.globalAlpha=1;}
 const top=py-air+r*.8+hy-hr*1.5;
 if(nap){ctx.fillStyle='#fff';ctx.strokeStyle='rgba(15,5,30,.8)';ctx.lineWidth=2.5;ctx.textAlign='center';for(let i=0;i<2;i++){const q=(T*.45+i*.5)%1;ctx.globalAlpha=Math.sin(q*Math.PI);ctx.font=`800 ${6+q*5}px Nunito,sans-serif`;ctx.strokeText('z',px+dir*(hr*.9+q*7),top+5-q*11);ctx.fillText('z',px+dir*(hr*.9+q*7),top+5-q*11);}ctx.globalAlpha=1;}
 else if(sit&&mood==='happy'){const q=(T*.9)%1;ctx.globalAlpha=1-q;heartIcon(px+dir*hr*1.1,top+4-q*11,2.6+q*1.6);ctx.globalAlpha=1;}
 if(!nap&&!hit&&!run)label(cs.name,px,top-2,'#ffd9a8',9);
}

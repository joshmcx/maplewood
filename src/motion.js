/* ================================================================
   MOTION: what makes moving and hitting feel good.
   Nothing here changes who wins a fight. It only makes things squash,
   stretch, lean, shake and fly, so every hit looks like a hit.
   ================================================================ */
const A={ang:-2,k:1,look:{x:1,y:0},mv:0,sq:0,sqv:0,leanX:0,leanY:0,gunT:0,recoil:0,hurt:0,glint:0,noSt:0,stGhost:100,kickX:0,kickY:0,foot:0,tired:0,trail:[]};
let falls=[],cracks=[];

const ease=p=>1-Math.pow(1-p,2.3);                               // starts fast, ends soft: like a whip
const turn=(a,b)=>{let d=(b-a)%6.283;if(d>Math.PI)d-=6.283;if(d<-Math.PI)d+=6.283;return d;};   // shortest way from angle a to b
const toward=(v,to,rate,dt)=>v+(to-v)*(1-Math.exp(-rate*dt));   // glide toward a number
// a springy squash: sq above 0 is squashed flat, below 0 is stretched tall. Push it by adding to sqv
function spring(o,dt){for(let n=dt>.017?3:1,h=dt/n;n--;){o.sqv+=(-420*o.sq-20*o.sqv)*h;o.sq=clamp(o.sq+o.sqv*h,-.38,.42);}}

/* ---------- effects ---------- */
function kick(dx,dy,n){A.kickX=clamp(A.kickX+dx*n,-14,14);A.kickY=clamp(A.kickY+dy*n,-14,14);}   // the camera gets bumped
function dust(x,y,n,speed){for(let i=0;i<n;i++){const a=Math.random()*6.283,s=(speed||45)*(.5+Math.random()*.7);parts.push({x:x+Math.cos(a)*3,y:y+Math.sin(a)*2,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.55-12,t:.25+Math.random()*.25,col:'rgba(214,202,180,.6)',r:2.5+Math.random()*3});}}
function crack(x,y,r){cracks.push({x,y,r,t:2.5,seed:Math.random()*9});if(cracks.length>8)cracks.shift();parts.push({x,y,vx:0,vy:0,t:.35,col:'#fff',r:r*.45,ring:true});}
// something got hit: freeze for a blink, bump the camera, throw sparks the way the hit went
function hitFx(e,dx,dy,dmg,kb,small){
 const S=P.swing,first=small||!S||S.hits.size<=1,big=dmg>=30;
 stop=Math.max(stop,small?.02:first?Math.min(.12,.012+dmg*.0022):.015);
 e.sqv=(e.sqv||0)+(big?15:9);e.hitT=.16;e.tilt=dx*(big?.5:.28);
 if(!small){kick(dx,dy,clamp(dmg*.22,2.5,10));if(big)shake=Math.max(shake,6);}
 const x=e.x-dx*e.r*.7,y=e.y-dy*e.r*.5-6;
 parts.push({x,y,vx:0,vy:0,t:.16,life:.16,col:big?GOLD:'#fff',r:(small?9:15)+Math.min(16,dmg*.35),pow:true,rot:Math.random()*6});
 const a=Math.atan2(dy,dx);for(let i=0;i<(small?2:big?9:5);i++){const b=a+(Math.random()-.5)*1.5,s=220+Math.random()*(big?380:240);parts.push({x,y,vx:Math.cos(b)*s,vy:Math.sin(b)*s,t:.16+Math.random()*.14,col:i%2?'#fff':GOLD,r:2+Math.random()*1.5,spark:true});}
 texts.push({x:e.x+(Math.random()-.5)*14,y:e.y-e.r-10,txt:Math.round(dmg),col:big?'#ffa62b':'#ffcf3b',t:1,size:big?24:16});
}
// a beaten monster gets launched, tumbles, then pops into goo
function knockOut(e,dx,dy,kb){
 falls.push({e:{...e,state:'idle',flash:0,armor:0,hp:e.maxHp,stun:0},t:0,dur:.3+Math.min(.12,kb*.03),vx:dx*(150+90*kb),vy:dy*(110+60*kb),spin:(dx<0?-1:1)*(3+kb)});
 stop=Math.max(stop,.07);
}
function popFall(f){
 const e=f.e;poof(e.x,e.y,e.type==='crit'?'#9d4dff':e.type==='spit'?'#e07ad0':e.type==='mow'?'#e84a4a':e.type==='jelly'||e.type==='mini'?'#46cdd2':e.type==='horn'?'#f2b53a':'#86a877',e.type==='crit'?12:18);shake=Math.max(shake,3);
 for(let i=0;i<Math.min(6,e.goo+1);i++){const a=Math.random()*6.283;parts.push({x:e.x,y:e.y,vx:Math.cos(a)*170,vy:Math.sin(a)*130-50,t:1.2,home:.22+i*.04,col:LIME,r:4});}
}
// drops of goo hop out, then fly to Eli
function gooFly(p,dt){
 p.t-=dt;p.home-=dt;if(p.home>0){p.vx*=.93;p.vy*=.93;}
 else{const dx=P.x-p.x,dy=P.y-6-p.y,d=Math.hypot(dx,dy)||1,s=520;p.vx=toward(p.vx,dx/d*s,12,dt);p.vy=toward(p.vy,dy/d*s,12,dt);if(d<16)p.t=0;}
 p.x+=p.vx*dt;p.y+=p.vy*dt;
}

/* ---------- every frame ---------- */
function animate(dt){
 spring(A,dt);
 for(const k of['hurt','glint','noSt','gunT','recoil'])A[k]=Math.max(0,A[k]-dt*(k==='recoil'?6:1));
 A.kickX=toward(A.kickX,0,16,dt);A.kickY=toward(A.kickY,0,16,dt);
 A.stGhost=A.stGhost<P.st?P.st:Math.max(P.st,A.stGhost-dt*55);
 A.tired=toward(A.tired,P.st<=0?1:0,P.st<=0?14:5,dt);
 // how fast Eli is really going, and which way he leans
 const v=P.rollT>0||phase!=='play'?0:Math.hypot(P.vx,P.vy);A.mv=toward(A.mv,Math.min(1,v/TUNE.eliSpeed),16,dt);
 A.leanX=toward(A.leanX,v>8?P.vx/TUNE.eliSpeed:0,12,dt);A.leanY=toward(A.leanY,v>8?P.vy/TUNE.eliSpeed:0,12,dt);
 const f=Math.floor(P.walk/Math.PI);if(f!==A.foot){A.foot=f;if(A.mv>.7)dust(P.x-A.leanX*6,P.y+11,1,20);}
 // he turns his head and body instead of snapping around
 const S=P.swing,M=MELEE[P.melee],base=Math.atan2(P.face.y,P.face.x);
 let la=Math.atan2(A.look.y,A.look.x);
 if(S&&S.spin&&S.t>0&&S.t<S.act)la=S.a0+S.dir*S.arc*ease(S.t/S.act);
 else la+=turn(la,base+(S&&S.started&&!S.slam&&S.t<S.act+.1?S.dir*.35:0))*(1-Math.exp(-24*dt));
 A.look={x:Math.cos(la),y:Math.sin(la)};
 // where the weapon points. A.ang is its angle on screen, A.k makes it look shorter when it points at the camera
 const side=(P.combo+(P.charging?1:0))%2?1:-1;
 const lift=phi=>{const x=P.face.x*Math.sin(phi),y=P.face.y*Math.sin(phi)*.85-Math.cos(phi);return[Math.atan2(y,x),clamp(Math.hypot(x,y),.45,1)];};   // straight overhead swing
 let to,k=1,rate=16;
 if(S&&S.slam){
  const p=S.t<0?0:clamp(S.t/S.act,0,1);[to,k]=lift(S.t<0?-.95:-.95+2.65*(S.pound?p*p*p:p*p));rate=S.t<0?22:999;if(S.t>S.act+.22)rate=0;
 }else if(S){
  if(S.t<0||!S.started){to=base-S.dir*(S.arc/2+.35);rate=34;}
  else{to=S.a0+S.dir*(S.arc*ease(clamp(S.t/S.act,0,1))+.4*ease(clamp((S.t-S.act)/.16,0,1)));rate=999;}
 }else if(P.charging){
  if(M.slam)[to,k]=lift(-.95);else to=base-side*(M.arc/2+.45+Math.min(.45,P.charge));rate=26;
  if(P.chargeFull)to+=Math.sin(T*70)*.05;
 }else{ // carrying it over the shoulder
  const s=A.look.x>=0?1:-1;to=-1.571-s*(.72+A.mv*.25)+Math.sin(P.walk*2)*.07*A.mv+Math.sin(T*2.4)*.03;rate=T-P.lastSwing<.6?11:15;
 }
 if(rate>900){A.ang=to;A.k=k;}else{A.ang+=turn(A.ang,to)*(1-Math.exp(-rate*dt));A.k=toward(A.k,k,rate,dt);}
 // the trail behind a swinging weapon
 if(S&&S.started&&S.t<=S.act+.08)A.trail.push({a:A.ang,k:A.k,t:0});
 for(const q of A.trail)q.t+=dt;A.trail=A.trail.filter(q=>q.t<.13);
 // monsters
 for(const e of enemies){
  if(e.dead||Math.abs(e.x-P.x)>1100||Math.abs(e.y-P.y)>900)continue;
  if(e.sq===undefined)Object.assign(e,{sq:0,sqv:0,tilt:0,hitT:0,atkT:0,wk:e.wob,px:e.x,py:e.y,mv:0,up:0});
  if(e.brain)poseStan(e);
  spring(e,dt);e.hitT=Math.max(0,e.hitT-dt);e.atkT=Math.max(0,e.atkT-dt);e.tilt=toward(e.tilt,0,9,dt);
  const m=Math.min(40,Math.hypot(e.x-e.px,e.y-e.py));e.px=e.x;e.py=e.y;e.mv=toward(e.mv,Math.min(1,m/dt/45),8,dt);
  e.wk+=e.type==='crit'?dt*(4+6*e.mv):m*.11+dt*.5;
  e.up=toward(e.up,e.state==='wind'&&e.move!=='sweep'&&e.move!=='flop'?1:0,e.state==='wind'?14:26,dt);   // arms going up before a hit
 }
 if(B.sq===undefined)Object.assign(B,{sq:0,sqv:0,tilt:0,hitT:0,slamT:0,up:0,wk:0,px:B.x,py:B.y});
 spring(B,dt);B.tilt=toward(B.tilt,0,9,dt);B.hitT=Math.max(0,B.hitT-dt);B.slamT=Math.max(0,B.slamT-dt);
 B.wk+=Math.min(30,Math.hypot(B.x-B.px,B.y-B.py))*.06;B.px=B.x;B.py=B.y;B.up=toward(B.up,B.state==='slamW'?1:0,B.state==='slamW'?6:40,dt);
 // beaten monsters in the air
 for(const f of falls){f.t+=dt;f.e.x+=f.vx*dt;f.e.y+=f.vy*dt;collide(f.e);if(f.t>=f.dur){f.done=true;popFall(f);}}
 falls=falls.filter(f=>!f.done);
 for(const c of cracks)c.t-=dt;cracks=cracks.filter(c=>c.t>0);
}

/* ---------- drawing helpers ---------- */
// draw a monster squashed, tilted or shaking, with its feet staying on the ground
function drawMoving(e){
 if(e.sq===undefined){drawEnemy(e);return;}
 const fy=e.y+e.r*.8,jx=stop>0&&e.hitT>.1?(Math.random()-.5)*5:0,s=clamp(e.sq,-.3,.35);
 const r0=e.r,big=e.champ&&e.type!=='jelly'?e.champ.size:1;   // the tough ones with names are drawn bigger
 ctx.save();ctx.translate(e.x+jx,fy-(e.lift||0));ctx.rotate(e.tilt);ctx.scale((1+s*.8)*big,(1-s)*big);ctx.translate(-e.x,-fy);if(big>1)e.r=ETYPES[e.type].r;drawEnemy(e);e.r=r0;ctx.restore();if(e.champ)drawChampName(e);
}
function drawFall(f){
 const e=f.e,p=f.t/f.dur,up=Math.sin(p*Math.PI)*34;
 oval(e.x,e.y+e.r*.8,e.r*(1-.3*Math.sin(p*Math.PI)),e.r*.35,'rgba(10,0,25,.3)');
 ctx.save();ctx.translate(e.x,e.y-up);ctx.rotate(f.spin*p*.6);const s=1-p*.25;ctx.scale(s,s);ctx.translate(-e.x,-e.y);e.flash=f.t<.09?.02:0;e.gone=true;drawEnemy(e);ctx.restore();
}
function drawCracks(){
 for(const c of cracks){ctx.globalAlpha=Math.min(.75,c.t*.7);ctx.strokeStyle='#2a1a35';ctx.lineCap='round';ctx.lineJoin='round';
  for(let i=0;i<8;i++){const a=c.seed+i*.785,l=c.r*(.65+.35*Math.sin(c.seed*3+i*2.1));ctx.lineWidth=i%2?2:3.2;ctx.beginPath();ctx.moveTo(c.x+Math.cos(a)*c.r*.12,c.y+Math.sin(a)*c.r*.09);ctx.lineTo(c.x+Math.cos(a+.16)*l*.5,c.y+Math.sin(a+.16)*l*.4);ctx.lineTo(c.x+Math.cos(a-.05)*l,c.y+Math.sin(a-.05)*l*.78);ctx.stroke();}}
 ctx.globalAlpha=1;
}
// the bright crescent behind a swing. Its outer edge is exactly how far the swing reaches
function drawSwoosh(){
 const S=P.swing;if(!S||!S.started||S.slam)return;
 const M=MELEE[P.melee],pr=clamp(S.t/S.act,0,1),fade=clamp(1-(S.t-S.act)/.13,0,1);if(fade<=0)return;
 const head=S.arc*ease(pr),tail=S.arc*Math.max(ease(clamp((S.t-S.act*.55)/S.act,0,1)),S.spin?ease(pr)-3.6/S.arc:0),R=S.range,n=14;if(head-tail<.03)return;
 const at=(i,r)=>{const a=S.a0+S.dir*(tail+(head-tail)*i/n);ctx.lineTo(P.x+Math.cos(a)*r,P.y-2+Math.sin(a)*r);},col=S.heavy||S.spin?'255,207,59':M.trail;
 const moon=(out,thick)=>{ctx.beginPath();for(let i=0;i<=n;i++)at(i,out);for(let i=n;i>=0;i--)at(i,out-thick*Math.pow(i/n,1.3));ctx.closePath();ctx.fill();};
 ctx.fillStyle=`rgba(${col},${.34*fade})`;moon(R,R*.52);
 ctx.fillStyle=`rgba(${col},${.6*fade})`;moon(R,R*.27);
 ctx.fillStyle=`rgba(255,255,255,${.95*fade})`;moon(R,R*.09);
}
// the streak behind an overhead slam
function drawSlamStreak(hx,hy,len){
 const q=A.trail;if(q.length<2||!P.swing||!P.swing.slam)return;
 ctx.fillStyle='rgba(255,226,150,.6)';ctx.beginPath();
 for(const s of q)ctx.lineTo(hx+Math.cos(s.a)*s.k*len,hy+Math.sin(s.a)*s.k*len);
 for(let i=q.length-1;i>=0;i--){const s=q[i],w=.55+.4*(1-i/q.length);ctx.lineTo(hx+Math.cos(s.a)*s.k*len*w,hy+Math.sin(s.a)*s.k*len*w);}
 ctx.closePath();ctx.fill();
}

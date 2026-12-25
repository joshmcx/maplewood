/* ================================================================
   MAMA WOBBLE, the boss of Whisper Woods
   Her babies ARE her health. Hit her and they pop out, then they run home to her. Every one that gets
   home heals her, so Eli has to choose: keep hitting Mama, or squish the runaways first?
   The more she loses, the smaller and faster she gets.
     POUNCE   She jumps on Eli, twice. In the second half three times, and she hangs in the air on the last one.
     RIPPLE   She smacks the ground and a wave rolls out. Roll through it. Two waves in the second half.
     BABY TOSS She throws three babies at Eli. That costs her health, if none of them make it home!
     SLURP    She sucks in everything around her, Eli and babies too, and then CHOMP. Get away and she's left dizzy.
   At half health she falls apart: all her babies scatter, then run back to the puddle to build her again.
   Every one Eli squishes makes the new Mama weaker.
   Red on the ground is exactly where she hits. Change the numbers and see what happens!
   ================================================================ */
const MAMA={
 see:310, speed:[62,120],                  // how close Eli has to be, and how fast she slides: when she's full, when she's nearly empty
 size:[1.9,1],                             // how big she is when she's full, and when she's nearly empty
 think:[.6,1.05], wakeThink:[.35,.7],      // seconds between attacks: shortest, longest
 pounce:{far:330,wind:.6,next:.34,air:.62,hang:1.15,size:80,rest:1.15,power:1.1},     // hang = seconds in the air on the last one in the second half
 ripple:{wind:.85,next:.55,speed:215,far:300,thick:15,rest:1.25,power:1},             // speed and far = how fast and how far the wave rolls
 toss:{wind:.75,cost:.05,count:3,gap:.24,air:.85,size:44,rest:1,power:.8,wait:6},              // wait = seconds before she may do it again
 slurp:{wind:.65,time:1.7,pull:112,babyPull:230,near:62,rest:2.2,power:1.5,wait:8},   // pull = how hard she sucks Eli in. near = how far past her edge the chomp reaches
 baby:{every:.09,heals:.09,most:8,daze:1.25,speed:92},   // one pops out for every 9% of her health she loses, and heals 9% when it gets home
 apart:{count:10,far:215,daze:1.5,speed:74,time:9,least:.17,each:.035},                 // the second half starts with 17% health, plus 3.5% for every baby that made it
 balance:105, quick:.5, heavy:.9, brave:24, shot:1, calm:2.5, calmDown:9, kneel:3,    // these work like Stan's
};
CAMPS.push({x:1900,y:-20,name:'Lookout Camp'});keepClear(1840,-80,120,120);keepClear(2110,-500,560,215);

const theMama=()=>enemies.find(e=>e.champ&&/^mama2?$/.test(e.champ.id)&&!e.dead);
const babies=()=>enemies.filter(o=>o.baby&&!o.dead);
const MAMABRAIN={
 upd:updMama,hit:mamaHit,hurt:mamaHurt,floor:drawMamaFloor,pose:poseMama,top:drawMamaTop,balance:MAMA.balance,
 reset(e){Object.assign(e,{half:false,bal:0,met:false,dizzy:false,move:'',owed:0,rings:[],tossed:[],flat:false});mamaSize(e);for(const o of babies())o.dead=true;},
};
function makeMama(e){Object.assign(e,{brain:MAMABRAIN,bal:0,balT:-9,tossT:3,slurpT:5,last:'',lift:0,owed:0,rings:[],tossed:[]});e.stats.see=MAMA.see;mamaSize(e);}
const mamaMix=(e,[full,empty])=>empty+(full-empty)*clamp(e.hp/e.maxHp,0,1);
function mamaSize(e){e.r=ETYPES.jelly.r*mamaMix(e,MAMA.size);}

/* ---------- her babies ---------- */
function dropBaby(e,x,y,daze){
 const a=Math.atan2(y-e.y,x-e.x),k=makeMonster('mini',x,y,true);
 Object.assign(k,{baby:true,minion:false,hp:1,maxHp:1,goo:0,state:'chase',alert:6,cd:99,hx:e.hx,hy:e.hy,daze:daze+Math.random()*.5,vx:Math.cos(a)*120,vy:Math.sin(a)*120,sq:0,sqv:12,tilt:0,hitT:0,atkT:0,wk:k.wob,px:x,py:y,mv:0,up:0});
 collide(k);enemies.push(k);return k;
}
function popBaby(e){
 if(babies().length>=MAMA.baby.most)return;
 const a=Math.atan2(e.y-P.y,e.x-P.x)+(Math.random()-.5)*2.6,k=dropBaby(e,e.x+Math.cos(a)*e.r,e.y+Math.sin(a)*e.r*.8,MAMA.baby.daze);k.vx*=4;k.vy*=4;
}
function updBaby(k,m,dt){
 const e=theMama();if(!e){k.dead=true;poof(k.x,k.y,'#46cdd2',8);return;}
 const dx=e.x-k.x,dy=e.y-k.y,d=Math.hypot(dx,dy)||1;k.alert=6;
 if(k.daze>0){k.daze-=dt;if(k.daze<=0)k.sqv+=8;return;}
 const sucked=e.state==='slurp',v=sucked?MAMA.slurp.babyPull:e.state==='apart'?MAMA.apart.speed:MAMA.baby.speed;
 const w=!sucked&&!clearLine(k.x,k.y,e.x,e.y)?turnAround(k,dx/d,dy/d):{x:dx/d,y:dy/d};
 k.x+=w.x*v*dt;k.y+=w.y*v*dt;
 if(d<e.r+k.r+7&&!e.inAir&&e.state!=='kneel'){ // home!
  k.dead=true;e.sqv=(e.sqv||0)+7;parts.push({x:e.x,y:e.y,vx:0,vy:0,t:.3,col:'#7dffb0',r:e.r,ring:true});
  if(e.state==='apart'){e.home++;return;}
  const n=Math.min(e.maxHp*(e.half?.5:1)-e.hp,e.maxHp*MAMA.baby.heals);if(n>0){e.hp+=n;float(e.x+e.r+16,e.y-e.r,'+'+Math.round(n),'#7dffb0');}mamaSize(e);
 }
}
// something is in the way: slide along it
function turnAround(k,x,y){const s=k.wob>3?1:-1;return k.hitWall||k.side>T?(k.side=k.side>T?k.side:T+.5,{x:x*.35-y*s*.94,y:y*.35+x*s*.94}):{x,y};}

/* ---------- getting hit ---------- */
function mamaHit(e,dmg,fromBullet){
 const S=P.swing;
 if(e.state==='apart')return 0;           // just a puddle. Get the babies!
 if(e.state==='kneel'){if(fromBullet)return dmg;mamaRest(e,1.1);e.bal=0;return dmg*critHit(e);}
 if(e.inAir)return dmg;
 let n=fromBullet||!S?MAMA.shot:S.cost*(S.heavy?MAMA.heavy:MAMA.quick);
 if(!fromBullet&&P.brave>T){P.brave=0;n+=MAMA.brave;parts.push({x:e.x,y:e.y,vx:0,vy:0,t:.3,col:'#fff',r:e.r,ring:true});}
 e.bal+=n;e.balT=T;
 if(e.bal>=MAMA.balance){e.bal=MAMA.balance;e.state='kneel';e.t=MAMA.kneel;e.move='';e.dizzy=false;shake=Math.max(shake,9);slow=Math.max(slow,.35);dust(e.x,e.y+16,12,120);}
 return dmg;
}
// called after her health went down
function mamaHurt(e,dmg){
 if(!e.half&&e.hp<=e.maxHp/2){fallApart(e);return;}
 e.owed+=dmg;const one=e.maxHp*MAMA.baby.every;while(e.owed>=one&&e.hp>0){e.owed-=one;popBaby(e);}
 mamaSize(e);
}
function fallApart(e){
 const A=MAMA.apart;for(const o of babies())o.dead=true;
 Object.assign(e,{hp:e.maxHp/2,half:true,bal:0,owed:0,move:'',state:'apart',t:A.time,home:0,flat:true,dizzy:false,inAir:false,lift:0,rings:[],tossed:[]});
 shake=14;slow=Math.max(slow,.5);poof(e.x,e.y-10,'#46cdd2',26);dust(e.x,e.y,14,160);e.r=ETYPES.jelly.r;say('Mama falls apart!');
 const a0=Math.random()*6.283;for(let i=0;i<A.count;i++){const a=a0+i/A.count*6.283,k=dropBaby(e,e.x+Math.cos(a)*30,e.y+Math.sin(a)*24,A.daze);k.vx=Math.cos(a)*A.far*5.2;k.vy=Math.sin(a)*A.far*5.2;}
}

/* ---------- what she does ---------- */
function mamaRest(e,secs){e.state='rec';e.move='';e.t=secs;const c=e.half?MAMA.wakeThink:MAMA.think;e.cd=secs+c[0]+Math.random()*(c[1]-c[0]);}
function mamaPick(e,m){
 if(!clearLine(e.x,e.y,P.x,P.y))return m.d<MAMA.pounce.far?'pounce':'';
 if(m.d>MAMA.pounce.far)return'';
 const can=['pounce'];if(m.d<230)can.push('ripple');if(e.tossT<=0)can.push('toss');if(e.slurpT<=0&&m.d<240)can.push('slurp','slurp');
 const list=can.filter(k=>k!==e.last);return list.length?list[Math.floor(Math.random()*list.length)]:'pounce';
}
function mamaStart(e,m,k){
 e.last=e.move=k;e.again=0;e.state='wind';e.t=e.t0=MAMA[k].wind;e.dir={x:m.ux,y:m.uy};
 if(k==='pounce'){e.tx=P.x;e.ty=P.y;}
 if(k==='toss'){e.tossT=MAMA.toss.wait;e.thrown=0;}
 if(k==='slurp')e.slurpT=MAMA.slurp.wait;
}
const chompSize=e=>e.r+MAMA.slurp.near;
function updMama(e,m,dt){
 e.alert=6;e.tossT-=dt;e.slurpT-=dt;
 if(T-e.balT>MAMA.calm&&e.state!=='kneel')e.bal=Math.max(0,e.bal-MAMA.calmDown*dt);
 // waves that are rolling, and babies that are flying
 for(const w of e.rings){w.r+=MAMA.ripple.speed*dt;const d=Math.hypot(P.x-w.x,P.y-w.y);if(!w.hit&&Math.abs(d-w.r)<MAMA.ripple.thick*.5+P.r*.5){w.hit=true;hurtEli(e.dmg*MAMA.ripple.power,w);}}
 e.rings=e.rings.filter(w=>w.r<MAMA.ripple.far);
 for(const b of e.tossed){b.t+=dt;if(b.t>=b.dur){if(Math.hypot(P.x-b.x,P.y-b.y)<MAMA.toss.size+P.r*.4)hurtEli(e.dmg*MAMA.toss.power,b);dust(b.x,b.y+6,6,90);dropBaby(e,b.x,b.y,MAMA.baby.daze);}}
 e.tossed=e.tossed.filter(b=>b.t<b.dur);
 if(e.state==='chase'){
  if(phase!=='play'||m.d>720||m.home>800){e.state='home';for(const o of babies())o.dead=true;return;}
  if(e.cd<=0){const k=mamaPick(e,m);if(k){mamaStart(e,m,k);return;}}
  if(m.d>e.r+40)m.step(m.ux,m.uy,mamaMix(e,MAMA.speed)/m.S.spd);
 }
 else if(e.state==='wind'){
  if(e.move==='pounce'){e.tx=toward(e.tx,P.x+P.vx*.2,10,dt);e.ty=toward(e.ty,P.y+P.vy*.2,10,dt);}
  if(e.t>0)return;
  if(e.move==='pounce'){const hang=e.half&&e.again===2;e.state='leap';jump(e,e.tx,e.ty,hang?MAMA.pounce.hang:MAMA.pounce.air);}
  else if(e.move==='ripple'){
   e.rings.push({x:e.x,y:e.y,r:e.r*.8,hit:false});e.sqv=(e.sqv||0)+18;shake=Math.max(shake,8);dust(e.x,e.y+12,12,150);
   if(e.half&&++e.again<2)e.t=e.t0=MAMA.ripple.next;else mamaRest(e,MAMA.ripple.rest);
  }
  else if(e.move==='toss'){
   const n=e.thrown++,a=n*2.1+e.wob,off=n?46:0,x=P.x+P.vx*.35+Math.cos(a)*off,y=P.y+P.vy*.35+Math.sin(a)*off;
   e.tossed.push({x0:e.x,y0:e.y-e.r,x,y,t:0,dur:MAMA.toss.air});e.sqv=(e.sqv||0)-8;
   e.hp=Math.max(e.maxHp*.05,e.hp-e.maxHp*MAMA.toss.cost);mamaSize(e);
   if(!e.half&&e.hp<=e.maxHp/2){fallApart(e);return;}
   if(e.thrown<MAMA.toss.count)e.t=MAMA.toss.gap;else mamaRest(e,MAMA.toss.rest);
  }
  else if(e.move==='slurp'){e.state='slurp';e.t=e.t0=MAMA.slurp.time;}
 }
 else if(e.state==='leap'){
  if(flying(e,MAMA.pounce.size)){
   if(Math.hypot(P.x-e.x,P.y-e.y)<MAMA.pounce.size+P.r*.4)hurtEli(e.dmg*MAMA.pounce.power,e);
   if(m.d<e.r+P.r)push(m.ux||1,m.uy,e.r+P.r+14-m.d);
   if(++e.again<(e.half?3:2)){e.state='wind';e.t=e.t0=MAMA.pounce.next;e.tx=P.x;e.ty=P.y;}else mamaRest(e,MAMA.pounce.rest);
  }
 }
 else if(e.state==='slurp'){
  if(m.d>e.r+P.r&&P.rollT<=0&&m.d<330){const v=MAMA.slurp.pull*dt;P.x-=m.ux*v;P.y-=m.uy*v;collide(P);}
  if(Math.random()<dt*50){const a=Math.random()*6.283,q=150+Math.random()*90;parts.push({x:e.x+Math.cos(a)*q,y:e.y+Math.sin(a)*q,vx:-Math.cos(a)*q*2.4,vy:-Math.sin(a)*q*2.4,t:.36,col:'rgba(220,255,250,.9)',r:3});}
  if(e.t<=0){
   e.sqv=(e.sqv||0)+18;shake=Math.max(shake,11);float(e.x,e.y+e.r+20,'CHOMP!','#fff',.9);const got=m.d<chompSize(e)+P.r*.4&&P.rollT<=0;
   if(m.d<chompSize(e)+P.r*.4)hurtEli(e.dmg*MAMA.slurp.power,e);
   mamaRest(e,got?1:MAMA.slurp.rest);e.dizzy=!got;
  }
 }
 else if(e.state==='apart'){
  e.r=ETYPES.jelly.r*(1+e.home*.05);
  if(e.t<=0||e.t<MAMA.apart.time-1&&!babies().length){ // whoever made it is Mama now
   for(const o of babies())o.dead=true;
   e.hp=e.maxHp*(MAMA.apart.least+MAMA.apart.each*e.home);e.flat=false;mamaSize(e);e.sqv=(e.sqv||0)-16;shake=12;poof(e.x,e.y-10,'#46cdd2',18);float(e.x,e.y-e.r*2-64,'MY BABIES!','#ff8a3d',1.2);
   if(m.d<90)push(m.ux,m.uy,70);mamaRest(e,.7);e.cd=.9;e.last='';
  }
 }
 else if(e.state==='kneel'){if(e.t<=0){e.bal=0;mamaRest(e,.4);}}
 else if(e.state==='rec'){if(e.t<=0){e.state='chase';e.dizzy=false;}}
}

/* ---------- how it looks ---------- */
function redRing(x,y,R,p){
 ctx.beginPath();ctx.arc(x,y,R,0,6.283);ctx.fillStyle=hitRed(.13);ctx.fill();ctx.strokeStyle=hitRed(.85);ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.lineDashOffset=-T*70;ctx.stroke();ctx.setLineDash([]);
 ctx.beginPath();ctx.arc(x,y,R*clamp(p,0,1),0,6.283);ctx.fillStyle=hitRed(.22);ctx.fill();
}
function drawMamaFloor(e){
 for(const w of e.rings){const f=clamp((MAMA.ripple.far-w.r)/60,0,1);
  for(const[lw,c]of[[MAMA.ripple.thick+7,`rgba(255,60,80,${.5*f})`],[MAMA.ripple.thick,`rgba(70,205,210,${.85*f})`],[4,`rgba(230,255,250,${.9*f})`]]){ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.arc(w.x,w.y,w.r,0,6.283);ctx.stroke();}}
 for(const b of e.tossed)redRing(b.x,b.y,MAMA.toss.size,b.t/b.dur);
 if(e.move==='pounce'&&(e.state==='wind'||e.state==='leap'))redRing(e.tx,e.ty,MAMA.pounce.size,e.state==='leap'?1-e.t/e.air:0);
 else if(e.move==='ripple'&&e.state==='wind'){ // how far the wave will go
  const p=1-e.t/e.t0;ctx.strokeStyle=hitRed(.75);ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.beginPath();ctx.arc(e.x,e.y,MAMA.ripple.far,0,6.283);ctx.stroke();ctx.setLineDash([]);redRing(e.x,e.y,e.r+14,p);}
 else if(e.move==='slurp'&&(e.state==='wind'||e.state==='slurp'))redRing(e.x,e.y,chompSize(e),e.state==='slurp'?1-e.t/e.t0:0);
 if(e.inAir)oval(e.x,e.y+16,e.r,e.r*.4,'rgba(10,0,25,.35)');
 return true;
}
// how squashed she is, before she gets drawn
function poseMama(e){
 let to=0,sq=null;const p=e.state==='wind'?1-e.t/e.t0:0;
 if(e.state==='wind')sq=e.move==='ripple'?-.28*p:e.move==='slurp'?.1:.28*p;   // she stretches up tall before a ripple, and squats before a pounce
 else if(e.state==='slurp')sq=.08+Math.sin(T*26)*.03;
 else if(e.state==='kneel'){sq=.34;to=Math.sin(T*2.4)*.05;}
 else if(e.dizzy)to=Math.sin(T*6)*.14;
 else if(e.state==='leap')sq=-.12;
 if(sq!==null)e.sq+=(sq-e.sq)*.3;if(to)e.tilt+=(to-e.tilt)*.2;
}
// babies in the air fly in front of everything
function drawMamaTop(e){
 for(const b of e.tossed){const k=b.t/b.dur,x=b.x0+(b.x-b.x0)*k,y=b.y0+(b.y-b.y0)*k-Math.sin(k*Math.PI)*80;ctx.save();ctx.translate(x,y);ctx.rotate(k*9);
  ctx.beginPath();ctx.ellipse(0,0,12,10,0,0,6.283);inked('rgba(70,205,210,.95)',2);for(const o of[-1,1]){circle(o*4,-2,3,'#fffbe0');circle(o*4,-2,1.4,'#111');}ctx.restore();}
}
// her bow, her pearls and that enormous mouth. Drawn on top of a Wobbler, with (0,0) at the middle of her feet
function mamaFace(e,C,r,ex,ey,es){
 const open=e.gape>0?e.gape:e.state==='slurp'?1:e.move==='slurp'&&e.state==='wind'?1-e.t/e.t0:0;
 if(open>0){ctx.beginPath();ctx.ellipse(ex,ey+es*2.1+open*r*.16,es*(1+open*2),es*(.6+open*2.2),0,0,6.283);inked('#3a1038',2.4);oval(ex,ey+es*2.4+open*r*.3,es*open*1.3,es*open*.8,'#ff6f9c');
  if(e.hungry)for(const s of[-1,1])for(let i=-2;i<=2;i++){const w=es*(1+open*2),h=es*(.6+open*2.2),x=ex+i*w*.32,y=ey+es*2.1+open*r*.16+s*h*Math.sqrt(1-(i*.32)**2);ctx.beginPath();ctx.moveTo(x-w*.13,y);ctx.lineTo(x,y-s*h*.42);ctx.lineTo(x+w*.13,y);ctx.closePath();inked('#fffbe0',1.4);}}
 else{ctx.beginPath();ctx.ellipse(ex,ey+es*1.8,es*1.15,es*(e.state==='wind'?.9:.5),0,0,6.283);inked('#ff4d7d',1.6);oval(ex,ey+es*1.8,es*.6,es*.2,'#5a1030');}
 for(const o of[-1,1])for(const q of[0,1]){ctx.strokeStyle=OUT;ctx.lineWidth=1.8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(ex+o*es*(1.9+q*.4),ey-es*(.8-q*.4));ctx.lineTo(ex+o*es*(2.7+q*.3),ey-es*(1.35-q*.6));ctx.stroke();}
 for(let i=0;i<9;i++){const a=.35+i/8*2.44;ctx.beginPath();ctx.arc(Math.cos(a)*r*.86,-r*.52+Math.sin(a)*r*.36,r*.075,0,6.283);inked(C('#fffbe0'),1.3);}
 ctx.save();ctx.translate(-r*.34,-r*1.55);ctx.rotate(-.3+Math.sin(T*3)*.05);const s=r*.034;ctx.scale(s,s);
 for(const o of[-1,1]){ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(o*6,-11,o*17,-10,o*15,0);ctx.bezierCurveTo(o*17,10,o*6,11,0,0);ctx.closePath();inked(C('#ff5fa2'),2.2);}
 ctx.beginPath();ctx.arc(0,0,4.2,0,6.283);inked(C('#ffd23f'),2);ctx.restore();
}

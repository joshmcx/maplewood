/* ================================================================
   OLD RUSTY, the boss of the farms
   He hides in the tall wheat like a shark. All Eli can see is his straw hat, sliding along.
   Hit the hat and he tumbles out! But he mows down his own hiding places every time he attacks,
   and Eli's swings cut the wheat too. No wheat, no hiding.
     AMBUSH   His lights come on, then he shoots out of the wheat in a straight line, turns around and does it again.
              In the second half three times, and he waits longer before the last one.
     DONUTS   If Eli stands too close he spins around with his blades out. Then he is dizzy.
   His front is metal, so hit him from behind, or when he is dizzy.
   At half health his engine catches fire, and the paths he mows keep burning for a while.
   Red on the ground is exactly where he hits. Change the numbers and see what happens!
   ================================================================ */
const RUSTY={
 see:320, prowl:185, wakeProwl:235, roll:95,           // how close Eli has to be, how fast he sneaks through the wheat (and in the second half), and how fast he drives in the open
 think:[1.7,2.7], wakeThink:[1.1,2],                    // seconds of sneaking around between attacks: shortest, longest
 ambush:{from:350,wind:.72,next:.5,trick:1.1,lock:.2,turn:4,speed:480,time:1,wide:27,rest:1.9,power:1},   // trick = the long wait before the last one in the second half. lock = he stops turning this long before he goes
 donut:{from:120,wind:.8,time:1.1,reach:94,speed:48,rest:2,power:.9,wait:7,patience:.9},
 // patience = how long Eli may stand close to him before he starts spinning
 fire:{lasts:3.2,size:19,power:.35,every:24},          // how long the ground burns, how big each flame is, how much it hurts, and how far apart they are
 found:1.3, bonk:2.1,                                  // seconds he is dizzy after Eli hits the hat, or after he drives into something
 balance:85,  quick:.5, heavy:.9, brave:24, shot:1, calm:2.5, calmDown:9, kneel:3,    // these work like Stan's
};
CAMPS.push({x:2790,y:4440,name:'Dining Car Camp'});keepClear(2730,4385,120,120);

const theRusty=()=>enemies.find(e=>e.champ&&/^rusty2?$/.test(e.champ.id)&&!e.dead);
const RUSTYBRAIN={upd:updRusty,hit:rustyHit,hurt:rustyHurt,floor:drawRustyFloor,pose:poseRusty,balance:RUSTY.balance,
 reset(e){Object.assign(e,{half:false,bal:0,met:false,dizzy:false,move:'',hidden:false,fires:[]});growWheat();}};
function makeRusty(e){Object.assign(e,{brain:RUSTYBRAIN,bal:0,balT:-9,donutT:0,last:'',lift:0,fires:[],hidden:false});e.stats.see=RUSTY.see;growWheat();}

/* ---------- the wheat ---------- */
const WHEAT=[];   // filled the first time it's needed, once the farms exist
const findWheat=()=>{if(!WHEAT.length)for(const o of KIT.props)if(/^wheat\d/.test(o.key))WHEAT.push(Object.assign(o,{tall:o.key,paintTall:o.paint}));};
function stubble(g){g.fillStyle='rgba(120,80,20,.25)';rr(g,-44,-12,88,14,7);g.fill();for(let i=0;i<17;i++){const x=-41+i*5;g.strokeStyle=i%3?'#c99c3a':'#a87c28';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(x,1);g.lineTo(x+1,-4-(i*7%4));g.stroke();}}
function growWheat(){findWheat();for(const o of WHEAT)if(o.cut){o.cut=false;o.key=o.tall;o.paint=o.paintTall;}}
function cutWheat(x,y,r){
 for(const o of WHEAT)if(!o.cut&&Math.abs(o.x-x)<r+34&&Math.abs(o.y-8-y)<r*.8+6){o.cut=true;o.key='stubble';o.paint=stubble;
  for(let i=0;i<5;i++)parts.push({x:o.x+(Math.random()-.5)*80,y:o.y-14-Math.random()*18,vx:(Math.random()-.5)*170,vy:-60-Math.random()*110,t:.6,col:i%2?'#f5d673':'#d9ac3e',r:3});}
}
const inWheat=(x,y)=>WHEAT.some(o=>!o.cut&&Math.abs(o.x-x)<54&&Math.abs(o.y-8-y)<22);

/* ---------- getting hit ---------- */
function rustyHit(e,dmg,fromBullet){
 const S=P.swing;
 if(e.hidden&&!fromBullet){e.hidden=false;rustyDizzy(e,RUSTY.found);e.stance=0;float(e.x,e.y-e.r-40,'BONK!','#ffcf3b',1.1);shake=Math.max(shake,7);cutWheat(e.x,e.y,34);}
 if(e.state==='kneel'){if(fromBullet)return dmg;rustyRest(e,1.1);e.bal=0;return dmg*critHit(e);}
 let n=fromBullet||!S?RUSTY.shot:S.cost*(S.heavy?RUSTY.heavy:RUSTY.quick);
 if(!fromBullet&&P.brave>T){P.brave=0;n+=RUSTY.brave;parts.push({x:e.x,y:e.y,vx:0,vy:0,t:.3,col:'#fff',r:e.r,ring:true});}
 e.bal+=n;e.balT=T;
 if(e.bal>=RUSTY.balance){e.bal=RUSTY.balance;e.state='kneel';e.t=RUSTY.kneel;e.move='';e.dizzy=false;shake=Math.max(shake,9);slow=Math.max(slow,.35);dust(e.x,e.y+16,12,120);}
 return dmg;
}
// called after his health went down
function rustyHurt(e){
 if(e.half||e.hp>e.maxHp/2)return;
 Object.assign(e,{hp:e.maxHp/2,half:true,bal:0,move:'',state:'change',t:1.3,dizzy:false});say('Rusty is on fire!');shake=12;poof(e.x,e.y-10,'#ff8a3d',22);
}

/* ---------- what he does ---------- */
function rustyRest(e,secs){e.state='rec';e.move='';e.again=0;e.t=secs;const c=e.half?RUSTY.wakeThink:RUSTY.think;e.cd=secs+c[0]+Math.random()*(c[1]-c[0]);}
function rustyDizzy(e,secs){rustyRest(e,secs);e.dizzy=true;}
function rustyStart(e,m,k){
 e.last=e.move=k;e.again=0;e.state='wind';e.hidden=false;e.t=e.t0=RUSTY[k].wind;
 if(k==='donut')e.donutT=RUSTY.donut.wait;else e.dir={x:m.ux,y:m.uy};
}
// somewhere in the tall wheat, not too near and not too far from Eli
function hideSpot(e){
 const ok=WHEAT.filter(o=>{if(o.cut)return false;const d=Math.hypot(o.x-P.x,o.y-P.y);return d>135&&d<300;});
 if(ok.length>3)return ok[Math.floor(Math.random()*ok.length)];
 // none like that? Then back to the nearest wheat, unless there's hardly any left
 const left=WHEAT.filter(o=>!o.cut&&Math.hypot(o.x-P.x,o.y-P.y)>90);if(left.length<14)return null;
 return left.sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[Math.floor(Math.random()*6)];
}
// he never goes far from his field, and never into the corn
const outside=e=>e.x<2725||e.x>3410+ROAM||e.y<3620-ROAM||e.y>4210+ROAM,ROAM=130;
function updRusty(e,m,dt){
 e.alert=6;e.donutT-=dt;
 if(T-e.balT>RUSTY.calm&&e.state!=='kneel')e.bal=Math.max(0,e.bal-RUSTY.calmDown*dt);
 for(const f of e.fires){f.t-=dt;if(P.rollT<=0&&Math.hypot(P.x-f.x,P.y-f.y)<RUSTY.fire.size)hurtEli(e.dmg*RUSTY.fire.power,f);}
 e.fires=e.fires.filter(f=>f.t>0);
 if(P.swing&&P.swing.started)cutWheat(P.x+P.face.x*24,P.y+P.face.y*24,26);
 if(e.half&&!e.hidden&&Math.random()<dt*22)parts.push({x:e.x-e.dir.x*10+(Math.random()-.5)*14,y:e.y-26,vx:(Math.random()-.5)*20,vy:-70,t:.5,col:Math.random()<.5?'#ff8a3d':'#ffcf3b',r:4});
 if(e.state==='chase'){
  if(phase!=='play'||m.d>760||m.home>850){e.state='home';e.hidden=false;return;}
  e.closeT=m.d<RUSTY.donut.from?(e.closeT||0)+dt:0;
  if(e.closeT>RUSTY.donut.patience&&e.donutT<=0){rustyStart(e,m,'donut');return;}
  if(e.cd<=0&&m.d<RUSTY.ambush.from&&m.d>70&&clearLine(e.x,e.y,P.x,P.y)){rustyStart(e,m,'ambush');return;}
  if(!e.spot||e.spot.cut||Math.hypot(e.spot.x-e.x,e.spot.y-8-e.y)<16||e.spotT<T){e.spot=hideSpot(e);e.spotT=T+2;}
  if(e.spot){ // sneaking through the wheat
   const dx=e.spot.x-e.x,dy=e.spot.y-8-e.y,d=Math.hypot(dx,dy)||1,v=(e.half?RUSTY.wakeProwl:RUSTY.prowl)*(e.hidden?1:1.45)*dt;e.dir={x:dx/d,y:dy/d};e.x+=dx/d*v;e.y+=dy/d*v;
  }else{ // nowhere left to hide
   faceEli(e,m,2.6*dt);if(m.d>220)m.step(m.ux,m.uy,RUSTY.roll*1.4/m.S.spd);else if(m.d<130)m.step(-m.ux,-m.uy,RUSTY.roll/m.S.spd);
  }
  e.hidden=inWheat(e.x,e.y);
  if(e.hidden&&Math.random()<dt*26)parts.push({x:e.x+(Math.random()-.5)*50,y:e.y-24-Math.random()*20,vx:(Math.random()-.5)*60,vy:-40,t:.4,col:'#f5d673',r:2.5});
 }
 else if(e.state==='wind'){
  const A=RUSTY.ambush;
  if(e.move==='ambush'){
   if(e.t>A.lock)faceEli(e,m,A.turn*dt);
   if(Math.random()<dt*20)dust(e.x-e.dir.x*28,e.y-e.dir.y*20+8,1);
   if(e.t<=0){e.state='charge';e.t=A.time;e.hitP=false;e.fireD=0;}
  }else if(e.t<=0){e.state='donut';e.t=RUSTY.donut.time;e.hitP=false;}
 }
 else if(e.state==='charge'){
  const A=RUSTY.ambush,v=A.speed*dt;e.x+=e.dir.x*v;e.y+=e.dir.y*v;cutWheat(e.x,e.y,A.wide);
  if(Math.random()<dt*30)dust(e.x-e.dir.x*28,e.y+10,1);
  if(e.half&&(e.fireD+=v)>RUSTY.fire.every){e.fireD=0;e.fires.push({x:e.x-e.dir.x*30,y:e.y-e.dir.y*30+6,t:RUSTY.fire.lasts,s:Math.random()*6});}
  if(!e.hitP&&m.d<e.r+P.r+4){e.hitP=true;hurtEli(e.dmg*A.power,e);}
  collide(e);
  if(e.hitWall){shake=Math.max(shake,9);dust(e.x,e.y,10,120);float(e.x,e.y-e.r-40,'BONK!','#ffcf3b');rustyDizzy(e,RUSTY.bonk);}
  else if(e.t<=0||outside(e)){
   const last=e.half?3:2;if(++e.again<last&&m.d<520){e.state='wind';e.t=e.t0=e.half&&e.again===2?A.trick:A.next;}
   else rustyRest(e,A.rest);
  }
 }
 else if(e.state==='donut'){
  const D=RUSTY.donut,a=Math.atan2(e.dir.y,e.dir.x)+dt*15;e.dir={x:Math.cos(a),y:Math.sin(a)};
  if(m.d>20){e.x+=m.ux*D.speed*dt;e.y+=m.uy*D.speed*dt;}
  cutWheat(e.x,e.y,D.reach*.75);if(Math.random()<dt*40)dust(e.x+(Math.random()-.5)*90,e.y+14,1);
  if(!e.hitP&&m.d<D.reach+P.r*.4){if(P.rollT<=0)e.hitP=true;hurtEli(e.dmg*D.power,e);}
  if(e.t<=0)rustyDizzy(e,D.rest);
 }
 else if(e.state==='change'){if(e.t<=0){e.state='chase';e.cd=.4;}}
 else if(e.state==='kneel'){if(e.t<=0){e.bal=0;rustyRest(e,.4);}}
 else if(e.state==='rec'){if(e.t<=0){e.state='chase';e.dizzy=false;}}
}

/* ---------- how it looks ---------- */
function drawRustyFloor(e){
 for(const f of e.fires){const k=Math.min(1,f.t*2),s=RUSTY.fire.size;oval(f.x,f.y,s,s*.7,`rgba(255,60,40,${.32*k})`);
  for(const[q,c]of[[1,'#ff6a2b'],[.6,'#ffcf3b']]){const h=(17+Math.sin(T*13+f.s)*5)*k*q,w=8*q;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(f.x-w,f.y+3);ctx.quadraticCurveTo(f.x-w,f.y-h*.5,f.x+Math.sin(T*9+f.s)*3,f.y-h);ctx.quadraticCurveTo(f.x+w,f.y-h*.5,f.x+w,f.y+3);ctx.closePath();ctx.fill();}}
 return true;
}
// the red is drawn on top of the wheat, or nobody would see it
function drawRustyRed(e){
 if(e.move==='ambush'&&(e.state==='wind'||e.state==='charge')){
  const A=RUSTY.ambush,W=A.wide+6,go=e.state==='charge',L=A.speed*(go?Math.max(0,e.t):A.time)+20,p=go?1:clamp(1-e.t/e.t0,0,1);
  ctx.save();ctx.translate(e.x,e.y+6);ctx.rotate(Math.atan2(e.dir.y,e.dir.x));
  ctx.fillStyle=hitRed(.13);ctx.fillRect(18,-W,L,W*2);ctx.fillStyle=hitRed(.24);ctx.fillRect(18,-W,L*p,W*2);
  ctx.strokeStyle=hitRed(.85);ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.lineDashOffset=-T*90;ctx.beginPath();ctx.moveTo(18,-W);ctx.lineTo(18+L,-W);ctx.moveTo(18,W);ctx.lineTo(18+L,W);ctx.stroke();ctx.setLineDash([]);ctx.restore();
 }
 if(e.move==='donut'&&(e.state==='wind'||e.state==='donut'))redRing(e.x,e.y,RUSTY.donut.reach,e.state==='donut'?1:1-e.t/e.t0);
}
live({x:3080,y:3900,w:2600,h:2400,z:'over',draw(){const e=theRusty();if(e)drawRustyRed(e);}});
function poseRusty(e){
 if(e.state==='kneel'){e.tilt+=(.2+Math.sin(T*2.4)*.03-e.tilt)*.2;e.sq=Math.max(e.sq,.18);}
 else if(e.dizzy)e.tilt+=(Math.sin(T*6)*.13-e.tilt)*.2;
}
// his straw hat. Over the wheat it's all Eli can see of him
function drawRustyHat(x,y,C,tilt){
 ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
 ctx.beginPath();ctx.ellipse(0,0,19,6.5,0,0,6.283);inked(C('#e8c860'),2.2);
 ctx.beginPath();ctx.moveTo(-10,-1);ctx.quadraticCurveTo(-10,-14,0,-14);ctx.quadraticCurveTo(10,-14,10,-1);ctx.closePath();inked(C('#f0d678'),2.2);
 ctx.strokeStyle=C('#c0504d');ctx.lineWidth=3.4;ctx.beginPath();ctx.moveTo(-9.6,-3.4);ctx.quadraticCurveTo(0,-.6,9.6,-3.4);ctx.stroke();
 ctx.strokeStyle=C('#b98a2c');ctx.lineWidth=1.3;for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*15,1);ctx.lineTo(s*21,3.4);ctx.stroke();}
 ctx.restore();
}

/* ================================================================
   SLOWPOKE STAN, the boss of Old Town
   A fight to learn: lose, notice what he did, go straight back in.
     ONE-TWO      Two quick slams. Don't relax after the first one.
     THE SLOW ONE He yawns with his arms up and WAITS. Roll too early and it lands on you.
     SWEEP        Both arms go around. Roll through him, not sideways.
     BELLY FLOP   If Eli is far away, Stan jumps on him. Then he lies there: free hits!
     SIGN SPIN    Only in the second half. Run, then hit him while he's dizzy.
   BALANCE: the white bar under his health. Hits fill it, heavy hits fill it faster, and the first hit
   after rolling through an attack fills it a lot. Full bar: he drops to a knee, and the next hit is huge.
   At half health he hops over to the stop sign, rips it out of the ground and fights with that.
   Red on the ground is exactly where he hits. Change the numbers and see what happens!
   ================================================================ */
const STAN={
 see:300, speed:64, wakeSpeed:98,           // how close Eli has to be, how fast he walks, and how fast in the second half
 think:[.55,1], wakeThink:[.25,.6],         // seconds between attacks: shortest, longest
 slam:{reach:122,wide:.85,wind:.62,next:.5,rest:1.05,power:1},           // next = seconds until the slam after it
 slow:{reach:132,wide:1.05,wind:1.4,rest:1.5,power:1.35},
 sweep:{reach:142,wide:1.8,wind:.95,time:.32,power:1.15,turn:1.7,step:120,lock:.22,rest:1.35,back:.6},   // back = in the second half his arms come back the other way after this long
 flop:{from:185,wind:.55,air:.75,size:88,rest:1.7,power:1.25,wait:4},    // wait = seconds before he may flop again
 bored:1.6,                                 // if he can't get at Eli for this many seconds he flops anyway, over cars, hedges and everything else
 leash:850, longLeash:1500,                 // how far from his corner he goes. The long one is for when Eli is still close by
 spin:{reach:138,wind:.9,time:2,speed:128,rest:2.1,power:.8,wait:7},
 signReach:1.18,                            // the stop sign makes his slams and sweeps reach this much farther
 lock:.2, turn:3.2, step:210,               // he stops turning this long before a slam. Until then he turns this fast, and steps in this fast
 balance:120, quick:.6, heavy:.9, brave:24, shot:2,   // a hit fills the balance bar by its stamina cost times quick or heavy. brave = extra after rolling through an attack
 calm:2.5, calmDown:9,                      // after calm seconds without a hit the bar drains
 kneel:3.4,                                 // seconds on his knee. The critical hit is in stance.js
};
const SIGNPOST={x:2812,y:2012};             // where the stop sign stands before he takes it
keepClear(2530,1690,560,460);              // no trees in the way of the fight

const stanBeaten=()=>!!SAVE.flags.stanBeaten;
const bossFight=()=>enemies.some(e=>e.brain&&!e.dead&&e.state!=='idle'&&e.state!=='home');
const theStan=()=>enemies.find(e=>e.champ&&e.champ.id==='stan'&&!e.dead);
// what makes a monster a boss. Every boss has one of these: upd = what it does, hit = how much a hit hurts, hurt = after a hit,
// floor = the red on the ground, pose = how it leans, reset = when Eli ran away
const STANBRAIN={upd:updStan,hit:stanHit,hurt:stanHurt,floor:drawStanFloor,pose:poseStan,balance:STAN.balance,
 reset(e){Object.assign(e,{half:false,sign:false,bal:0,met:false,dizzy:false,lying:0,move:''});}};
function makeStan(e){Object.assign(e,{brain:STANBRAIN,sweep:STAN.sweep,bal:0,balT:-9,flopT:0,spinT:0,last:'',lift:0});e.stats.see=STAN.see;}

/* ---------- getting hit ---------- */
function stanHit(e,dmg,fromBullet){
 const S=P.swing;
 if(e.state==='kneel'){
  if(fromBullet)return dmg;
  e.state='rec';e.t=1.2;e.cd=.4;e.bal=0;e.tilt=0;return dmg*critHit(e);
 }
 if(e.state==='change'||e.inAir)return dmg;
 let n=fromBullet||!S?STAN.shot:S.cost*(S.heavy?STAN.heavy:STAN.quick);
 if(!fromBullet&&P.brave>T){P.brave=0;n+=STAN.brave;e.sqv=(e.sqv||0)+10;parts.push({x:e.x,y:e.y,vx:0,vy:0,t:.3,col:'#fff',r:20,ring:true});}
 e.bal+=n;e.balT=T;
 if(e.bal>=STAN.balance){
  e.bal=STAN.balance;e.state='kneel';e.t=STAN.kneel;e.move='';e.again=0;shake=Math.max(shake,9);slow=Math.max(slow,.35);dust(e.x,e.y+16,12,120);
 }
 return dmg;
}
// called after his health went down
function stanHurt(e){
 if(e.half||e.hp>e.maxHp/2)return;
 e.hp=e.maxHp/2;e.half=true;e.bal=0;e.move='';e.again=0;e.state='change';jump(e,SIGNPOST.x,SIGNPOST.y-24,.8);say('Stan is wide awake!');
}

/* ---------- what he does ---------- */
function jump(e,x,y,air){e.inAir=true;e.t=e.air=air;e.x0=e.x;e.y0=e.y;e.tx=x;e.ty=y;e.vx=e.vy=0;e.sqv=(e.sqv||0)-9;dust(e.x,e.y+14,8,90);}
// moves him along the jump. True when he lands
function flying(e,size){
 const k=clamp(1-e.t/e.air,0,1);e.x=e.x0+(e.tx-e.x0)*k;e.y=e.y0+(e.ty-e.y0)*k;e.lift=Math.sin(k*Math.PI)*95;
 if(k<1)return false;e.inAir=false;e.lift=0;e.sqv=(e.sqv||0)+16;shake=Math.max(shake,10);crack(e.x,e.y+12,(size||STAN.flop.size)*.8);dust(e.x,e.y+12,14,150);return true;
}
// a boss who gives up jumps all the way home, over anything in between, and is as good as new when he lands
function bossHome(e,home){
 if(!e.inAir){e.hidden=e.away=false;jump(e,e.hx,e.hy,clamp(home/800,.4,1.3));}
 const was=shake;if(!flying(e,40))return;
 if(Math.hypot(P.x-e.x,P.y-e.y)>500)shake=was;
 e.state='idle';e.hp=e.maxHp;e.brain.reset(e);
}
// No safe spots! If Eli stands in one place for a while and nothing hits him there, any boss jumps on him
const LEAP={patience:4.5,wind:.7,air:.75,size:84,power:1,rest:1.4};
function bossLeap(e,m,dt){
 if(e.leap){
  if(e.state!==e.leap){if(e.state!=='change'){e.inAir=false;e.lift=0;}e.leap='';return false;}   // something knocked him out of it
  if(e.leap==='leapW'){
   e.tx=toward(e.tx,P.x,10,dt);e.ty=toward(e.ty,P.y,10,dt);if(e.t<=0){e.leap=e.state='leapUp';jump(e,e.tx,e.ty,LEAP.air);}
  }else if(flying(e,LEAP.size)){
   if(Math.hypot(P.x-e.x,P.y-e.y)<LEAP.size+P.r*.4)hurtEli(e.dmg*LEAP.power,e);if(m.d<e.r+P.r)push(m.ux,m.uy,40);e.leap='';e.state='rec';e.t=LEAP.rest;e.cd=LEAP.rest+.5;
  }
  return true;
 }
 // staying put, and not getting hit? Rolling or walking off starts the clock again. The Hall Monitor never jumps in from off the screen
 if(P.iT>0||P.rollT>0||phase!=='play'||m.d>620||e===INV.on&&(!e.seen||e.hail>0||!inView(e))||Math.hypot(P.x-(e.safeX||0),P.y-(e.safeY||0))>60){e.safeX=P.x;e.safeY=P.y;e.safeT=0;return false;}
 e.safeT+=dt;if(e.safeT<LEAP.patience||e.state!=='chase')return false;
 e.safeT=0;e.hidden=false;e.move='';e.leap=e.state='leapW';e.t=e.t0=LEAP.wind;e.tx=P.x;e.ty=P.y;return true;
}
function drawLeapFloor(e){redRing(e.tx,e.ty,LEAP.size,e.state==='leapUp'?1-e.t/e.air:0);if(e.inAir)oval(e.x,e.y+16,30,11,'rgba(10,0,25,.35)');return true;}
function stanPick(e,m){
 const far=m.d>STAN.flop.from,see=clearLine(e.x,e.y,P.x,P.y);
 if(e.flopT<=0&&(far||!see))return'flop';               // running, drinking juice or hiding behind a house won't help
 if(e.boredT>STAN.bored)return'flop';
 if(!see&&m.d>STAN.slam.reach-8||m.d>STAN.slam.reach+20)return'';   // over a hedge is fine, if he can reach
 const can=['slam','slow','sweep'];if(e.sign&&e.spinT<=0)can.push('spin','spin');
 const list=can.filter(k=>k!==e.last);return list[Math.floor(Math.random()*list.length)];   // never the same one twice in a row
}
function stanStart(e,m,k){
 e.last=k;e.again=0;e.back=false;e.boredT=0;e.hitP=false;e.dir={x:m.ux,y:m.uy};
 if(k==='sweep'){startSweep(e,m);e.t=e.t0=STAN.sweep.wind;return;}
 e.move=k;e.state='wind';e.t=e.t0=STAN[k].wind;
 if(k==='slow')float(e.x,e.y-e.r-62,'yaaawn...','#fff',1.1);
 if(k==='flop'){e.flopT=STAN.flop.wait;e.tx=P.x;e.ty=P.y;}
 if(k==='spin')e.spinT=STAN.spin.wait;
}
const stanReach=(e,k)=>STAN[k].reach*(e.sign&&k!=='spin'?STAN.signReach:1);
// is Eli inside the red slice in front of him?
function inSlice(e,m,k){return m.d<stanReach(e,k)+P.r*.4&&(m.d<e.r+P.r||Math.abs(turn(Math.atan2(e.dir.y,e.dir.x),Math.atan2(m.uy,m.ux)))<STAN[k].wide+.08);}
function stanRest(e,secs){e.state='rec';e.move='';e.t=secs;const c=e.half?STAN.wakeThink:STAN.think;e.cd=secs+c[0]+Math.random()*(c[1]-c[0]);}
function updStan(e,m,dt){
 e.alert=6;e.flopT-=dt;e.spinT-=dt;
 if(T-e.balT>STAN.calm&&e.state!=='kneel')e.bal=Math.max(0,e.bal-STAN.calmDown*dt);
 if(e.state==='chase'){
  if(phase!=='play'||m.d>720||m.home>(m.d<450?STAN.longLeash:STAN.leash)){e.state='home';return;}
  if(e.cd<=0)e.boredT=(e.boredT||0)+dt;
  if(e.cd<=0){const k=stanPick(e,m);if(k){stanStart(e,m,k);return;}}
  if(m.d>62)m.step(m.ux,m.uy,(e.half?STAN.wakeSpeed:STAN.speed)/m.S.spd);
 }
 else if(e.state==='wind'){
  if(e.move==='sweep'){updSweep(e,m,dt);return;}
  if(e.move==='flop'){
   e.tx=toward(e.tx,P.x+P.vx*.25,10,dt);e.ty=toward(e.ty,P.y+P.vy*.25,10,dt);faceEli(e,m,9*dt);
   if(e.t<=0){e.state='flop';jump(e,e.tx,e.ty,STAN.flop.air);}return;
  }
  if(e.move==='spin'){if(e.t<=0){e.state='spin';e.t=STAN.spin.time;e.tick=0;}return;}
  // the slams: turn and step toward Eli, then hold still for the last bit
  if(e.t>STAN.lock){faceEli(e,m,STAN.turn*dt);if(m.d>74&&(e.t<.55||e.move==='slow')){const s=STAN.step*(e.move==='slow'?.45:1)*dt;e.x+=m.ux*s;e.y+=m.uy*s;}}
  if(e.t<=0)stanSlam(e,m);
 }
 else if(e.state==='sweep'){
  updSweep(e,m,dt);
  if(e.state==='rec'){
   if(e.half&&!e.back){e.back=true;const s=-e.side;startSweep(e,m);e.side=s;e.t=e.t0=STAN.sweep.back;}
   else stanRest(e,STAN.sweep.rest);
  }
 }
 else if(e.state==='flop'){
  if(flying(e)){if(Math.hypot(P.x-e.x,P.y-e.y)<STAN.flop.size+P.r*.4)hurtEli(e.dmg*STAN.flop.power,e);if(m.d<e.r+P.r)push(-e.dir.x,-e.dir.y,e.r+P.r+14-m.d);stanRest(e,STAN.flop.rest);e.lying=e.dir.x<0?-1:1;}
 }
 else if(e.state==='spin'){
  e.spinA=(e.spinA||0)+dt*13;e.tick-=dt;if(m.d>20){e.x+=m.ux*STAN.spin.speed*dt;e.y+=m.uy*STAN.spin.speed*dt;}
  if(Math.random()<dt*30)dust(e.x+(Math.random()-.5)*60,e.y+18,1);
  if(e.tick<=0&&m.d<STAN.spin.reach+P.r*.4){e.tick=TUNE.hurtTime;hurtEli(e.dmg*STAN.spin.power,e);}
  if(e.t<=0){stanRest(e,STAN.spin.rest);e.dizzy=true;}
 }
 else if(e.state==='kneel'){if(e.t<=0){e.bal=0;stanRest(e,.5);}}
 else if(e.state==='change'){
  if(e.inAir){if(flying(e)){e.t=1.5;if(Math.hypot(P.x-e.x,P.y-e.y)<80)push(m.ux,m.uy,70);}}
  else if(!e.sign&&e.t<.8){e.sign=true;shake=12;poof(SIGNPOST.x,SIGNPOST.y,'#c9cdd6',14);dust(SIGNPOST.x,SIGNPOST.y,14,140);float(e.x,e.y-e.r-62,'GRRRAAAH!','#ff8a3d',1.2);}
  else if(e.t<=0){e.state='chase';e.cd=.4;e.last='';}
 }
 else if(e.state==='rec'){
  if(e.lying&&e.t<.45)e.lying=0;
  if(e.t<=0){e.state='chase';e.dizzy=false;}
 }
}
function stanSlam(e,m){
 const k=e.move;e.atkT=.4;e.sqv=(e.sqv||0)+9;
 const r=stanReach(e,k)*.62,x=e.x+e.dir.x*r,y=e.y+e.dir.y*r;crack(x,y,k==='slow'?62:40);dust(x,y,k==='slow'?14:8,120);shake=Math.max(shake,k==='slow'?11:6);
 if(inSlice(e,m,k))hurtEli(e.dmg*STAN[k].power,e);
 // one-two. In the second half there is a third one, and it's the slow one
 e.again++;
 if(k==='slam'&&e.again<2){e.t=e.t0=STAN.slam.next;return;}
 if(k==='slam'&&e.half){e.move='slow';e.t=e.t0=STAN.slow.wind*.75;return;}
 stanRest(e,STAN[k].rest);
}

/* ---------- how it looks ---------- */
const hitRed=a=>`rgba(255,60,80,${a})`;
// the slow one's red grows, stops, and then snaps shut
const stanFill=e=>e.move==='slow'?(e.t>.22?Math.min(.5,(e.t0-e.t)*1.6):1-e.t/.22*.5):clamp(1-e.t/e.t0,0,1);
function drawStanFloor(e){ // true if he drew his own
 if(e.move==='sweep')return false;
 const ring=(x,y,R,p)=>{ctx.beginPath();ctx.arc(x,y,R,0,6.283);ctx.fillStyle=hitRed(.13);ctx.fill();ctx.strokeStyle=hitRed(.85);ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.lineDashOffset=-T*70;ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(x,y,R*clamp(p,0,1),0,6.283);ctx.fillStyle=hitRed(.22);ctx.fill();};
 if(e.move==='flop'&&(e.state==='wind'||e.state==='flop'))ring(e.tx,e.ty,STAN.flop.size,e.state==='flop'?1-e.t/e.air:0);
 else if(e.move==='spin'&&(e.state==='wind'||e.state==='spin'))ring(e.x,e.y,STAN.spin.reach,e.state==='spin'?1:1-e.t/e.t0);
 else if(e.state==='wind'){
  const a=Math.atan2(e.dir.y,e.dir.x),R=stanReach(e,e.move),w=STAN[e.move].wide,slice=r=>{ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.arc(e.x,e.y,r,a-w,a+w);ctx.closePath();};
  slice(R);ctx.fillStyle=hitRed(.14);ctx.fill();ctx.strokeStyle=hitRed(.85);ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.stroke();ctx.setLineDash([]);slice(R*stanFill(e));ctx.fillStyle=hitRed(.24);ctx.fill();
 }
 if(e.inAir)oval(e.x,e.y+16,30,11,'rgba(10,0,25,.35)');
 return true;
}
// how he leans, before he gets drawn
function poseStan(e){
 const wob=Math.sin(T*2.2)*.03;let to=0,rate=.2;
 if(e.lying)to=e.lying*1.35;
 else if(e.state==='kneel')to=.2+wob;
 else if(e.dizzy)to=Math.sin(T*6)*.16;
 else if(e.state==='wind'&&e.move==='slow')to=-Math.sign(e.dir.x||1)*.2+Math.sin(T*3)*.04;
 else if(e.state==='wind'&&e.move==='flop')e.sq=.24;
 else if(e.inAir)to=(e.tx>e.x0?1:-1)*(e.state==='flop'?1.3*clamp(1.4-e.t/e.air*1.6,0,1):0);
 else return;
 e.tilt+=(to-e.tilt)*rate;if(e.state==='kneel')e.sq=Math.max(e.sq,.16);
}
// the stop sign. (x,y) is his hand, a is where the pole points
function drawStopSign(g,x,y,a,s){
 g.save();g.translate(x,y);g.rotate(a+1.571);g.scale(s,s);g.lineCap='round';
 for(const[w,c]of[[8,OUT],[4.4,'#c9cdd6']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(0,12);g.lineTo(0,-34);g.stroke();}
 g.beginPath();for(let i=0;i<8;i++){const q=.3927+i*.7854;g.lineTo(Math.cos(q)*17,-42+Math.sin(q)*17);}g.closePath();gInk(g,'#e83a4a',2.6);
 g.beginPath();for(let i=0;i<8;i++){const q=.3927+i*.7854;g.lineTo(Math.cos(q)*14,-42+Math.sin(q)*14);}g.closePath();g.lineWidth=1.4;g.strokeStyle='#fff';g.stroke();gText(g,'STOP',0,-38.5,9.5,'#fff','900 ');
 g.restore();
}
// which way he holds it: over his shoulder, up in the air, down on the ground, or out to the side
function signAngle(e,lx,ly,up,down,out){
 if(out!==null)return out;
 const rest=-1.571-(lx<0?-1:1)*.5,d=Math.atan2(ly,lx);
 const high=-1.571-(lx<0?-1:1)*.35*up;return down>.05?high+turn(high,d)*down:rest+(high-rest)*up;
}
function drawBossBars(e){
 if(e.hidden)return;
 if(e.brain.top)e.brain.top(e);
 const tall=e.type==='jelly'?(e.flat?.6:1.55)*e.r+18:58,y=e.y-e.r-tall-(e.lift||0)-(e.barUp||0),w=130;label(e.champ.name,e.x,y-8,(e.champ.col||BADGES[e.champ.badge].col),17);levelTag(e.level,e.x,y-28,14);
 rr(ctx,e.x-w/2-3,y-3,w+6,19,6);ctx.fillStyle=OUT;ctx.fill();
 rr(ctx,e.x-w/2,y,Math.max(3,w*Math.max(0,e.hp)/e.maxHp),7,3);ctx.fillStyle=e.half?'#ff3b6b':'#ff5a78';ctx.fill();
 const k=e.state==='kneel'?1:e.bal/e.brain.balance;if(k>.02){rr(ctx,e.x-w/2,y+9,w*k,4,2);ctx.fillStyle=e.state==='kneel'&&Math.sin(T*24)>0?GOLD:'#fff';ctx.fill();}
 if(e.state==='kneel'||e.dizzy)dizzyStars(e.x,e.y-e.r-(e.type==='jelly'?e.r*.6:38),30,4);
}
// the sign on its corner. He takes it with him, and leaves it lying there once he's beaten
live({x:SIGNPOST.x,y:SIGNPOST.y-30,w:170,h:150,sortY:SIGNPOST.y,draw(g){
 const{x,y}=SIGNPOST,s=theStan();if(s&&s.sign||theWide())return;
 if(stanBeaten()){drawStopSign(g,x-20,y+4,.12,1.3);return;}
 oval(x,y,14,5,'rgba(10,0,25,.3)');drawStopSign(g,x,y-16,-1.571,1.45);
}});

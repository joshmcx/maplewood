/* ================================================================
   CLAWDIA, the boss of Barnacle Bay
   She is a hermit crab, and she wears whatever washes up on the beach.
   Her trick: the shell she wears is how she fights! Break it, and she has to run and find another one.
     BUCKET   She throws wet sand where Eli stands, again and again. Keep moving.
     BOAT     She rams in a straight line. Step to the side.
     BELL     BONG! It hits everything around her, except right next to her. Stay close!
     SNAP     Her claw. She can do this one in any shell.
   The white bar is her shell. When it's full the shell breaks and she sits there with nothing on: hit her!
   Then she runs for the nearest empty shell. But Eli can smash those too, any time he likes. If there are none
   left when hers breaks, she has nowhere to go, until the sea brings new ones.
   At half health the tide comes in, and every shell gets an extra attack.
   Red on the ground is exactly where it hits. Change the numbers and see what happens!
   ================================================================ */
const CLAW={
 see:300, speed:78, wakeSpeed:100, run:178,             // how close Eli has to be, how fast she walks, how fast in the second half, and how fast she runs with nothing on
 think:[.55,1], wakeThink:[.3,.7],                      // seconds between attacks: shortest, longest
 snap:{reach:120,wide:.8,wind:.62,rest:.95,power:1},
 bucket:{from:460,wind:.6,balls:3,wakeBalls:5,gap:.42,fall:.78,size:58,rest:1.2,power:.85},   // gap = seconds between throws, fall = how long the sand is in the air
 boat:{from:420,wind:.85,long:400,wide:40,speed:640,rest:1.5,power:1.25,turn:4,lock:.25,again:.5},   // again = in the second half she turns around and does it once more
 bell:{from:235,wind:.95,inner:98,reach:245,rest:1.35,power:1.1,after:.8,afterReach:112},     // everything between inner and reach gets hit. after = in the second half the middle gets hit this much later
 inShell:.5,                                            // a hit on the shell only does this much to her
 balance:78, quick:.5, heavy:.85, brave:20, shot:1.5, calm:4, calmDown:6,                     // hits fill the bar, like Stan's
 bare:1.7, lost:3,                                      // seconds she sits there when her shell breaks, and how long when there is no other shell
 tough:3, heavySmash:3,                                 // an empty shell takes this many hits. A heavy one counts for this many
};
const SHELLSPOTS=[[2150,6120],[2600,6070],[2420,6200],[2270,5985]];   // the last one is only for her comeback (queen.js)
const SHELLKINDS=['bucket','boat','bell'];

const theClaw=()=>enemies.find(e=>e.champ&&/^claw2?$/.test(e.champ.id)&&!e.dead);
const CLAWBRAIN={upd:updClaw,hit:clawHit,hurt:clawHurt,floor:drawClawFloor,pose:poseClaw,draw:drawClawdia,balance:CLAW.balance,
 reset(e){Object.assign(e,{half:false,bal:0,met:false,dizzy:false,move:'',balls:[],shell:'bucket'});freshShells(e);}};
function makeClaw(e){Object.assign(e,{brain:CLAWBRAIN,bal:0,balT:-9,last:'',lift:0,balls:[],shell:'bucket',tide:0});e.stats.see=CLAW.see;freshShells(e);}
// one of every kind, except the one she is wearing
function freshShells(e){e.shells=(e.queen?[...SHELLKINDS,'lamp']:SHELLKINDS).map((k,i)=>({k,x:SHELLSPOTS[i][0],y:SHELLSPOTS[i][1],hp:CLAW.tough,wob:0})).filter(s=>s.k!==e.shell);}

/* ---------- getting hit ---------- */
function clawHit(e,dmg,from){
 const S=P.swing;
 if(e.state==='kneel'){if(from)return dmg;e.state='rec';e.t=.35;e.bal=0;return dmg*critHit(e);}
 if(!e.shell)return dmg;
 if(e.state==='change')return dmg*CLAW.inShell;
 let n=from||!S?CLAW.shot:S.cost*(S.heavy?CLAW.heavy:CLAW.quick);
 if(!from&&P.brave>T){P.brave=0;n+=CLAW.brave;parts.push({x:e.x,y:e.y,vx:0,vy:0,t:.3,col:'#fff',r:e.r,ring:true});}
 e.bal+=n;e.balT=T;dmg*=CLAW.inShell;
 if(e.bal>=CLAW.balance){
  smash(e.shell,e.x,e.y-14);e.shell='';slow=Math.max(slow,.35);float(e.x,e.y-e.r-92,'EEK!','#ffd0dc',1.2);bareNow(e,CLAW.bare);
 }
 return dmg;
}
function bareNow(e,secs){Object.assign(e,{state:'kneel',t:secs,bal:CLAW.balance,move:'',dizzy:false,balls:[]});}
// called after her health went down
function clawHurt(e){
 if(e.half||e.hp>e.maxHp/2)return;
 Object.assign(e,{hp:e.maxHp/2,half:true,bal:0,move:'',dizzy:false,balls:[]});highTide(e);say('High tide!');
}
function highTide(e){
 e.state='change';e.t=1.7;e.tide=1.7;shake=Math.max(shake,8);freshShells(e);
 for(const s of e.shells)s.wet=1.1;
}
const SHELLCOL={bucket:'#ffcf3b',boat:'#e8705a',bell:'#e8b84a'};
function smash(k,x,y){poof(x,y,SHELLCOL[k],16);dust(x,y+16,10,130);shake=Math.max(shake,9);stop=Math.max(stop,.06);for(let i=0;i<9;i++){const a=i*.7;parts.push({x,y,vx:Math.cos(a)*210,vy:Math.sin(a)*170-60,t:.4,col:SHELLCOL[k],r:4});}}
// Eli can break the empty ones. Every swing hits a shell once
function hitShells(e){
 const S=P.swing;if(!S||!S.started||S===e.seen)return;e.seen=S;
 for(const s of [...e.shells]){
  const dx=s.x-P.x,dy=s.y-P.y,d=Math.hypot(dx,dy);if(d>S.range+26||s.wet>0)continue;
  if(d>38&&Math.abs(turn(Math.atan2(P.face.y,P.face.x),Math.atan2(dy,dx)))>S.arc/2+.35)continue;
  s.hp-=S.heavy?CLAW.heavySmash:1;s.wob=.35;shake=Math.max(shake,3);dust(s.x,s.y+8,5,90);
  if(s.hp<=0){smash(s.k,s.x,s.y-14);e.shells.splice(e.shells.indexOf(s),1);if(e.shell&&e.state!=='idle')float(e.x,e.y-e.r-92,'HEY!','#fff',1);}
 }
}

/* ---------- what she does ---------- */
function clawRest(e,secs){e.state='rec';e.move='';e.t=secs;const c=e.half?CLAW.wakeThink:CLAW.think;e.cd=secs+c[0]+Math.random()*(c[1]-c[0]);}
function clawStart(e,m,k){e.last=e.move=k;e.state='wind';e.t=e.t0=CLAW[k].wind;e.dir={x:m.ux,y:m.uy};e.again=0;}
const nextShell=e=>e.shells.filter(s=>!(s.wet>0)).sort((a,b)=>(b.k==='lamp')-(a.k==='lamp')||Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y))[0];
function updClaw(e,m,dt){
 e.alert=6;hitShells(e);if(e.tide>0)e.tide-=dt;for(const s of e.shells){s.wob=Math.max(0,s.wob-dt);if(s.wet>0)s.wet-=dt;}
 updSand(e,dt);
 if(T-e.balT>CLAW.calm&&e.state!=='kneel')e.bal=Math.max(0,e.bal-CLAW.calmDown*dt);
 if(e.state==='chase'){
  if(phase!=='play'||m.d>740||m.home>640){e.state='home';e.balls=[];return;}
  if(!e.shell){e.state='run';e.runT=0;return;}
  if(e.cd<=0){
   const own=e.shell,K=CLAW[own];
   if(m.d<CLAW.snap.reach-6&&e.last!=='snap'&&(own!=='bell'||Math.random()<.5)){clawStart(e,m,'snap');return;}
   if(m.d<K.from&&(own==='bucket'||clearLine(e.x,e.y,P.x,P.y))){clawStart(e,m,own);return;}
  }
  if(m.d>70)m.step(m.ux,m.uy,(e.half?CLAW.wakeSpeed:CLAW.speed)/m.S.spd);
 }
 else if(e.state==='wind'){
  const k=e.move,K=CLAW[k];
  if(k==='snap'&&e.t>.2){faceEli(e,m,3*dt);if(m.d>70){e.x+=m.ux*150*dt;e.y+=m.uy*150*dt;}}
  if(k==='boat'&&e.t>K.lock)faceEli(e,m,K.turn*dt);
  if(e.t>0)return;
  e.atkT=.4;e.sqv=(e.sqv||0)+9;
  if(k==='snap'){if(inSnap(e,m))hurtEli(e.dmg*K.power,e);shake=Math.max(shake,5);clawRest(e,K.rest);}
  else if(k==='bucket'){e.state='throw';e.left=e.half?K.wakeBalls:K.balls;e.t=0;}
  else if(k==='boat'){e.state='ram';e.hitP=false;e.t=e.t0=K.long/K.speed;}
  else bong(e,m);
 }
 else if(e.state==='throw'){
  if(e.t<=0){
   if(e.left<=0){clawRest(e,CLAW.bucket.rest);return;}
   const K=CLAW.bucket;e.left--;e.t=K.gap;e.atkT=.25;e.balls.push({x:P.x,y:P.y,x0:e.x,y0:e.y-30,t:K.fall,t0:K.fall,r:K.size});e.dir={x:m.ux,y:m.uy};
  }
 }
 else if(e.state==='ram'){
  const K=CLAW.boat;e.x+=e.dir.x*K.speed*dt;e.y+=e.dir.y*K.speed*dt;if(Math.random()<dt*50)dust(e.x,e.y+16,2,80);
  if(!e.hitP&&m.d<K.wide+P.r*.5){e.hitP=true;hurtEli(e.dmg*K.power,e);}
  const px=e.x,py=e.y;collide(e);const bonk=Math.hypot(e.x-px,e.y-py)>K.speed*dt*.6;
  if(bonk||e.t<=0){
   if(bonk){shake=Math.max(shake,11);dust(e.x,e.y,12,150);}
   if(e.half&&!e.again&&!bonk){e.again=1;e.state='wind';e.move='boat';e.t=e.t0=K.again;e.dir={x:m.ux,y:m.uy};}
   else{clawRest(e,K.rest*(bonk?1.4:1));e.dizzy=true;}
  }
 }
 else if(e.state==='kneel'){
  if(e.t<=0){e.bal=0;if(e.lost){e.lost=false;highTide(e);}else{e.state='run';e.runT=0;}}
 }
 else if(e.state==='run'){
  const s=nextShell(e);e.runT+=dt;
  if(!s||e.runT>5){if(e.tide>0)return;e.lost=true;float(e.x,e.y-e.r-92,'No shells?!','#ffd0dc',1.3);bareNow(e,CLAW.lost);return;}
  const dx=s.x-e.x,dy=s.y-e.y,d=Math.hypot(dx,dy)||1;
  if(d>12){m.step(dx/d,dy/d,CLAW.run/m.S.spd);e.dir={x:dx/d,y:dy/d};if(Math.random()<dt*18)dust(e.x,e.y+16,1);return;}
  e.shell=s.k;e.shells.splice(e.shells.indexOf(s),1);e.bal=0;e.sqv=(e.sqv||0)+14;e.state='rec';e.t=.45;e.cd=.7;e.last='snap';shake=Math.max(shake,5);dust(e.x,e.y+14,10,110);
 }
 else if(e.state==='change'){if(e.t<=0){e.state='chase';e.cd=.4;}}
 else if(e.state==='rec'){if(e.t<=0){e.state=e.shell?'chase':'run';e.runT=0;e.dizzy=false;}}
}
const inSnap=(e,m)=>m.d<CLAW.snap.reach+P.r*.4&&(m.d<e.r+P.r||Math.abs(turn(Math.atan2(e.dir.y,e.dir.x),Math.atan2(m.uy,m.ux)))<CLAW.snap.wide+.08);
function bong(e,m){
 const K=CLAW.bell;shake=Math.max(shake,11);parts.push({x:e.x,y:e.y,vx:0,vy:0,t:.4,col:GOLD,r:K.reach*.7,ring:true});
 if(e.again){if(m.d<K.afterReach+P.r*.4)hurtEli(e.dmg*K.power,e);clawRest(e,K.rest);return;}
 float(e.x,e.y-e.r-92,'BONG!',GOLD,1);if(m.d>K.inner&&m.d<K.reach+P.r*.4)hurtEli(e.dmg*K.power,e);
 if(e.half){e.again=1;e.state='wind';e.t=e.t0=K.after;}else clawRest(e,K.rest);
}
function updSand(e,dt){
 for(const b of e.balls){b.t-=dt;if(b.t>0)continue;b.gone=true;dust(b.x,b.y,14,150);crack(b.x,b.y+4,b.r*.5);shake=Math.max(shake,4);if(Math.hypot(P.x-b.x,P.y-b.y)<b.r+P.r*.4)hurtEli(e.dmg*CLAW.bucket.power,b);}
 e.balls=e.balls.filter(b=>!b.gone);
}

/* ---------- how it looks ---------- */
function drawClawFloor(e){
 if(e.tide>0){ // the sea comes up the beach, and slides back
  const k=Math.sin(clamp(1-e.tide/1.7,0,1)*Math.PI),top=6270-k*330;ctx.beginPath();ctx.moveTo(1900,6330);for(let x=1900;x<=2860;x+=24){const q=(x-1900)/960;ctx.lineTo(x,6290-(6290-top)*Math.sin(q*Math.PI)**.5+Math.sin(x/40+T*3)*7);}ctx.lineTo(2860,6330);ctx.closePath();ctx.fillStyle='rgba(127,211,220,.62)';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.stroke();
 }
 for(const b of e.balls)redRing(b.x,b.y,b.r,1-b.t/b.t0);
 if(e.state==='wind'){
  const p=clamp(1-e.t/e.t0,0,1),a=Math.atan2(e.dir.y,e.dir.x);
  const dash=()=>{ctx.fillStyle=hitRed(.14);ctx.fill();ctx.strokeStyle=hitRed(.85);ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.stroke();ctx.setLineDash([]);};
  if(e.move==='snap'){const R=CLAW.snap.reach,w=CLAW.snap.wide,sl=r=>{ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.arc(e.x,e.y,r,a-w,a+w);ctx.closePath();};sl(R);dash();sl(R*p);ctx.fillStyle=hitRed(.24);ctx.fill();}
  else if(e.move==='boat'){const K=CLAW.boat;ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);ctx.beginPath();ctx.rect(0,-K.wide,K.long+K.wide,K.wide*2);dash();ctx.fillStyle=hitRed(.24);ctx.fillRect(0,-K.wide,(K.long+K.wide)*p,K.wide*2);ctx.restore();}
  else if(e.move==='bell'){
   const K=CLAW.bell;if(e.again)redRing(e.x,e.y,K.afterReach,p);
   else{for(const[r,f]of[[K.reach,.14],[K.inner+(K.reach-K.inner)*p,.22]]){ctx.beginPath();ctx.arc(e.x,e.y,r,0,6.283);ctx.arc(e.x,e.y,K.inner,0,6.283,true);ctx.fillStyle=hitRed(f);ctx.fill();}
    ctx.strokeStyle=hitRed(.85);ctx.lineWidth=3;ctx.setLineDash([12,9]);for(const r of[K.reach,K.inner]){ctx.beginPath();ctx.arc(e.x,e.y,r,0,6.283);ctx.stroke();}ctx.setLineDash([]);}
  }
 }
 return true;
}
function poseClaw(e){
 if(e.state==='kneel'){e.tilt+=(Math.sin(T*22)*.05-e.tilt)*.4;e.sq=Math.max(e.sq,.1);}
 else if(e.dizzy)e.tilt+=(Math.sin(T*6)*.15-e.tilt)*.2;
}
// the things she wears. (x,y) is the middle of the bottom, hurt = how cracked it is, from 0 to 1
function drawShell(g,k,x,y,hurt,C){
 C=C||(c=>c);g.save();g.translate(x,y);g.lineJoin=g.lineCap='round';
 const path=(pts,c,w)=>{g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();gInk(g,C(c),w||2.8);};
 if(k==='lamp')lampShell(g,C);
 else if(k==='bucket'){
  g.strokeStyle=OUT;g.lineWidth=5;g.beginPath();g.ellipse(0,-6,38,15,0,.15,3);g.stroke();g.strokeStyle='#fff';g.lineWidth=2.4;g.stroke();
  path([[-34,0],[-24,-50],[24,-50],[34,0]],'#ffcf3b');rr(g,-37,-8,74,11,5);gInk(g,C('#ff9a3d'),2.6);g.beginPath();g.ellipse(0,-50,24,6,0,0,6.283);gInk(g,C('#ffe27a'),2.4);
  g.fillStyle='#e84a4a';g.beginPath();for(let i=0;i<10;i++){const a=-1.571+i*.6283,q=i%2?5:12;g.lineTo(Math.cos(a)*q,-27+Math.sin(a)*q);}g.closePath();g.fill();
 }else if(k==='boat'){
  g.beginPath();g.moveTo(-50,0);g.quadraticCurveTo(-46,-34,-6,-44);g.quadraticCurveTo(38,-46,56,-4);g.lineTo(50,2);g.closePath();gInk(g,C('#e8705a'),2.8);
  g.beginPath();g.moveTo(-49,-6);g.quadraticCurveTo(0,-16,54,-8);g.lineTo(50,2);g.lineTo(-50,0);g.closePath();gInk(g,C('#fff'),2.4);
  g.strokeStyle='rgba(60,20,30,.45)';g.lineWidth=2;for(const q of[-24,-33]){g.beginPath();g.moveTo(-38,q+6);g.quadraticCurveTo(0,q-6,44,q+8);g.stroke();}
  g.strokeStyle=OUT;g.lineWidth=6;g.beginPath();g.moveTo(-30,-32);g.quadraticCurveTo(0,-50,30,-38);g.stroke();g.strokeStyle='#8a3b32';g.lineWidth=2.6;g.stroke();gText(g,'OOPS 2',2,-1,9,'#8a3b32','900 ');
 }else{
  g.beginPath();g.moveTo(-36,0);g.quadraticCurveTo(-26,-12,-25,-32);g.quadraticCurveTo(-22,-58,0,-58);g.quadraticCurveTo(22,-58,25,-32);g.quadraticCurveTo(26,-12,36,0);g.closePath();gInk(g,C('#e8b84a'),2.8);
  g.strokeStyle='#a87a20';g.lineWidth=3;g.beginPath();g.moveTo(-28,-13);g.quadraticCurveTo(0,-7,28,-13);g.stroke();g.beginPath();g.arc(0,-62,6,0,6.283);g.lineWidth=5;g.strokeStyle=OUT;g.stroke();g.lineWidth=2.4;g.strokeStyle='#e8b84a';g.stroke();
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=4;g.beginPath();g.moveTo(-15,-22);g.quadraticCurveTo(-15,-42,-6,-49);g.stroke();
 }
 if(hurt>.25){g.strokeStyle=OUT;g.lineWidth=2.4;const L=[[[-6,-46],[2,-34],[-5,-26],[4,-14]],[[14,-38],[8,-28],[17,-18]],[[-20,-34],[-13,-24],[-21,-14]]];L.slice(0,hurt>.75?3:hurt>.5?2:1).forEach(l=>{g.beginPath();l.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();});}
 g.restore();
}
// the crab. (e.x,e.y) is her middle
function drawClawdia(e,C,lx,ly){
 const wind=e.state==='wind',bare=!e.shell,down=e.state==='kneel',run=e.state==='run',x=e.x,y=e.y,k=wind?clamp(1-e.t/e.t0,0,1):0,red=e.half;
 const main=C(wind?'#ff5a4a':red?'#f0503c':'#ff8a5c'),dark=C(wind?'#c22f35':red?'#b8322e':'#d9603c'),pale=C('#ffd2b0'),go=(e.mv||0)>.1||run||e.state==='ram';
 const jump=wind&&e.move==='bell'?Math.sin(Math.min(1,k*1.15)*Math.PI)*34:0,Y=y-jump;e.lift=jump;
 // legs
 ctx.lineCap='round';for(const s of[-1,1])for(let i=0;i<3;i++){const q=go?Math.sin(T*(run?34:16)+i*2.1+s)*5:0,a=[x+s*14,Y+4+i*3],b=[x+s*(31-i*2),Y-3+i*7+q*.5],c=[x+s*(38-i*4),Y+15+i*5+q];for(const[w,col]of[[8,OUT],[4.6,dark]]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.stroke();}}
 // her soft back, or what she's wearing
 if(bare){ctx.beginPath();ctx.ellipse(x-lx*12,Y-14,15,13,0,0,6.283);inked(C('#ffb3c4'),2.6);ctx.beginPath();ctx.ellipse(x-lx*21,Y-25,9,8,0,0,6.283);inked(C('#ffc6d3'),2.4);ctx.beginPath();ctx.arc(x-lx*24,Y-33,4.5,0,6.283);inked(C('#ffd9e2'),2.2);}
 if(!bare&&ly>=-.35)drawShell(ctx,e.shell,x-lx*4,Y+3,e.bal/CLAW.balance,C);
 // body and face
 ctx.beginPath();ctx.ellipse(x,Y+7,23,15,0,0,6.283);inked(main,2.8);ctx.beginPath();ctx.ellipse(x,Y+13,14,6,0,0,6.283);ctx.fillStyle=pale;ctx.fill();
 if(ly>-.35||bare){
  const ex=x+lx*6;for(const o of[-1,1]){const a=ex+o*8,b=Y-8-(down?-3:3)+ly*2;ctx.strokeStyle=OUT;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(ex+o*6,Y+1);ctx.lineTo(a,b);ctx.stroke();ctx.strokeStyle=main;ctx.lineWidth=3.4;ctx.stroke();
   ctx.beginPath();ctx.arc(a,b-3,bare?7:6,0,6.283);inked('#fff',2);circle(a+lx*2.2,b-3+ly*1.8,bare?2:3,'#1b1340');
   if(wind){ctx.strokeStyle=OUT;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(a-o*6,b-6);ctx.lineTo(a+o*6,b-12);ctx.stroke();}}
  ctx.beginPath();if(bare)ctx.ellipse(ex,Y+9,3.4,4.4,0,0,6.283);else ctx.ellipse(ex,Y+9,wind?6:4,wind?3.6:1.8,0,0,6.283);inked('#5a1424',1.8);
  if(bare)for(const o of[-1,1])circle(ex+o*13,Y+6,3.6,'rgba(255,90,130,.6)');
 }
 if(!bare&&ly<-.35)drawShell(ctx,e.shell,x,Y+10,e.bal/CLAW.balance,C);
 // claws: one big, one small. Up before a snap, over her face when she has nothing on
 const out=(e.atkT||0)>0?1:0,A0=Math.atan2(e.dir.y,e.dir.x);
 for(const o of[-1,1]){
  const s=o>0?1.15:.85;let hx=x+o*(34-k*4),hy=Y-4-k*22+Math.sin(T*3+o)*2,a=-1.571+o*.35;
  if(bare){hx=x+o*(run?30:15);hy=Y+(run?-22+Math.sin(T*24+o)*7:16);}
  else if(out&&e.last==='snap'&&o>0){hx=x+Math.cos(A0)*58;hy=Y+Math.sin(A0)*50;a=A0;}
  for(const[w,c]of[[10,OUT],[6,dark]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x+o*17,Y+5);ctx.lineTo(hx,hy);ctx.stroke();}
  const open=wind?.5+Math.sin(T*26)*.14:bare?.15:out?.05:.28;ctx.save();ctx.translate(hx,hy);ctx.rotate(a);ctx.scale(s,s);
  for(const q of[-1,1]){ctx.save();ctx.rotate(q*open);ctx.beginPath();ctx.moveTo(-7,0);ctx.quadraticCurveTo(2,q*17,26,q*3);ctx.quadraticCurveTo(12,q*2,-7,0);ctx.closePath();inked(main,2.4);ctx.restore();}
  ctx.beginPath();ctx.arc(-3,0,8,0,6.283);inked(main,2.4);ctx.restore();
 }
 // wet sand in the air
 for(const b of e.balls){const q=1-b.t/b.t0,bx=b.x0+(b.x-b.x0)*q,by=b.y0+(b.y-b.y0)*q-Math.sin(q*Math.PI)*120;ctx.beginPath();ctx.arc(bx,by,12,0,6.283);inked('#c9a869',2.6);circle(bx-3,by-4,3.5,'#ecd39a');}
 if(wind)bang(x,Y-112);
}
// the empty ones lie around on the beach, also before the fight
SHELLSPOTS.forEach(([x,y],i)=>live({x,y:y-24,w:140,h:130,sortY:y,draw(g){
 const e=theClaw(),s=e&&e.shells.find(s=>s.x===x&&s.y===y);if(!s)return;
 const up=s.wet>0?s.wet*90:0;oval(x,y+3,36,10,'rgba(10,0,25,.28)');g.translate(x+Math.sin(s.wob*60)*s.wob*14,y+up*.8);g.rotate((i-1)*.08);drawShell(g,s.k,0,0,1-s.hp/CLAW.tough);
}}));

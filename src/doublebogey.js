/* ================================================================
   DOUBLE BOGEY, the comeback of Big Bogey (how comebacks work: again.js)
   He practiced. He still does everything from bogey.js, and he has one new trick:
     THE BIG ONE  A giant golf ball that rolls after Eli, while Bogey keeps on playing.
              Hit it, and it rolls off the way Eli is looking. So look at Bogey first!
              If it runs him over he's dizzy for a long time. In the second half it's faster.
   A red glow means it will hit Eli. White means Eli hit it last. Change the numbers and see what happens!
   ================================================================ */
const DOUBLE={
 hp:52000, dmg:145, goo:16000, see:250, guns:2.2,
 big:{size:36,wind:1.05,wait:[8,11],from:440,speed:165,wakeSpeed:205,steer:1.7,life:11,power:1.05,   // steer = how well it turns after Eli
  hit:560,heavy:700,mine:1.5,aim:.5,dmg:110,dizzy:2.8,reach:20},                             // hit = how fast it rolls when Eli hits it. aim = how far off he may look and still get Bogey
};
const DOUBLEBRAIN={upd:updDouble,hit:(e,dmg,from)=>bogeyHit(e,evenGuns(DOUBLE,dmg,from),from),hurt:doubleHurt,floor:drawDoubleFloor,pose:poseBogey,balance:BOGEY.balance,
 reset(e){BOGEYBRAIN.reset(e);Object.assign(e,{big:null,bigT:3});}};
function makeDouble(e){makeBogey(e);e.double=true;comeBack(e,DOUBLEBRAIN,DOUBLE);}
function doubleHurt(e){const was=e.half;bogeyHurt(e);if(e.half!==was)popBig(e);}
function popBig(e){if(!e.big)return;poof(e.big.x,e.big.y,'#fff',16);e.big=null;}

function updBig(e,dt){
 const K=DOUBLE.big,b=e.big,S=P.swing;b.t-=dt;if(b.t<=0){popBig(e);return;}
 let dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy)||1;
 // Eli hits it
 if(S&&S.started&&b.S!==S&&d<Math.min(S.range,95)+K.reach+K.size&&(S.slam?S.t>S.act*.2&&S.t<S.act+.24:S.t<S.act+.07)){
  b.S=S;let a=Math.atan2(P.face.y,P.face.x);const to=Math.atan2(e.y-b.y,e.x-b.x);if(Math.abs(turn(a,to))<K.aim)a=to;
  const v=S.heavy?K.heavy:K.hit;b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.mine=K.mine;b.t=Math.max(b.t,2);P.iT=Math.max(P.iT,.15);
  float(b.x,b.y-54,S.heavy?'SMASH!':'WHACK!',S.heavy?GOLD:'#fff',.9);parts.push({x:b.x,y:b.y,vx:0,vy:0,t:.2,life:.2,col:'#fff',r:40,pow:true,rot:Math.random()*6});shake=Math.max(shake,7);stop=Math.max(stop,.06);sfx('golf');
 }
 if(b.mine>0)b.mine-=dt;
 else{const v=e.half?K.wakeSpeed:K.speed;b.vx=toward(b.vx,dx/d*v,K.steer,dt);b.vy=toward(b.vy,dy/d*v,K.steer,dt);}
 // it bounces off walls
 const R=K.size*.8;if(blocked(b.x+Math.sign(b.vx)*R+b.vx*dt,b.y)){b.vx*=-.85;shake=Math.max(shake,3);dust(b.x,b.y+18,4,80);}if(blocked(b.x,b.y+Math.sign(b.vy)*R+b.vy*dt)){b.vy*=-.85;shake=Math.max(shake,3);dust(b.x,b.y+18,4,80);}
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.spin+=(b.vx+b.vy*.4)*dt/K.size;if(Math.random()<dt*14)dust(b.x,b.y+K.size*.8,1,50);
 if(b.mine>0){
  if(e.inAir||e.state==='change'||Math.hypot(e.x-b.x,e.y-b.y)>e.r+K.size)return;
  const was=e.half;popBig(e);float(e.x,e.y-e.r-96,'HOLE IN ONE!',GOLD,1.4);shake=Math.max(shake,13);sfx('clang');hit(e,K.dmg*eliPower()/shotOn(e),.5,1,{golf:true,x:b.x,y:b.y});
  if(e.dead||e.half!==was||e.state==='kneel')return;
  bogeyRest(e,K.dizzy);e.dizzy=true;return;
 }
 dx=P.x-b.x;dy=P.y-b.y;d=Math.hypot(dx,dy)||1;
 if(d<P.r+K.size-5){const roll=P.rollT>0;hurtEli(e.dmg*K.power,b);if(!roll){b.vx=-dx/d*190;b.vy=-dy/d*190;}}
}
function updDouble(e,m,dt){
 const K=DOUBLE.big;if(e.state!=='chase'||phase==='play')e.bigT-=dt;
 if(e.big){if(phase!=='play')popBig(e);else updBig(e,dt);if(e.dead)return;}
 if(e.state==='wind'&&e.move==='big'){
  e.alert=6;updBalls(e,dt);if(e.dead||e.state!=='wind')return;faceEli(e,m,5*dt);
  if(e.t<=0){const s=e.r+K.size;e.big={golf:true,x:e.x+e.dir.x*s,y:e.y+e.dir.y*s,vx:e.dir.x*K.speed*1.3,vy:e.dir.y*K.speed*1.3,t:K.life,mine:0,spin:0,S:P.swing};
   e.bigT=K.life+K.wait[0]-6+Math.random()*(K.wait[1]-K.wait[0]);e.atkT=.4;sfx('golf');kick(-e.dir.x,-e.dir.y,5);dust(e.big.x,e.big.y+14,10,120);bogeyRest(e,.8);}
  return;
 }
 if(e.state==='chase'&&phase==='play'&&e.cd<=0&&e.bigT<=0&&!e.big&&!e.hopNext&&m.d<K.from&&m.d>110&&clearLine(e.x,e.y,P.x,P.y)){
  e.last=e.move='big';e.state='wind';e.t=e.t0=K.wind;e.dir={x:m.ux,y:m.uy};float(e.x,e.y-e.r-92,'The BIG one!','#ffcf3b',1.1);return;
 }
 updBogey(e,m,dt);
}

/* ---------- how it looks ---------- */
function drawDoubleFloor(e){
 if(e.state!=='wind'||e.move!=='big')return drawBogeyFloor(e);
 for(const c of e.chips)redRing(c.x,c.y,BOGEY.chip.size,1-c.t/BOGEY.chip.air);
 const K=DOUBLE.big,p=clamp(1-e.t/e.t0,0,1);ctx.save();ctx.translate(e.x,e.y);ctx.rotate(Math.atan2(e.dir.y,e.dir.x));
 ctx.fillStyle=hitRed(.13);ctx.fillRect(e.r,-K.size,260,K.size*2);ctx.fillStyle=hitRed(.24);ctx.fillRect(e.r,-K.size,260*p,K.size*2);ctx.strokeStyle=hitRed(.85);ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.strokeRect(e.r,-K.size,260,K.size*2);ctx.setLineDash([]);ctx.restore();return true;
}
live({x:5850,y:3750,w:2600,h:2400,z:'over',draw(){
 const e=theBogey(),K=DOUBLE.big;if(!e||!e.double)return;
 if(e.state==='wind'&&e.move==='big'){const p=clamp(1-e.t/e.t0,0,1);golfBall(ctx,e.x+e.dir.x*(e.r+K.size*p),e.y+e.dir.y*(e.r+K.size*p)-8,K.size*(.3+.7*p),e.hot,0);}
 const b=e.big;if(!b)return;oval(b.x,b.y+K.size*.85,K.size*.95,K.size*.35,'rgba(10,0,25,.35)');circle(b.x,b.y,K.size+8,b.mine>0?'rgba(255,255,255,.5)':hitRed(.45));
 ctx.globalAlpha=b.t<1.5&&Math.sin(T*26)>0?.5:1;golfBall(ctx,b.x,b.y,K.size,e.hot,b.spin);ctx.globalAlpha=1;
}});

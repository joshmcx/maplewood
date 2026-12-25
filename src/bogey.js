/* ================================================================
   BIG BOGEY, the boss of Downtown
   A monster who will not stop playing mini golf. Eli is the hole.
   His trick: swing at his golf balls and Eli knocks them right back at him!
     DRIVE    A fast ball down the red line. FORE!
     PUTT     Looks the same at first, but the ball comes slowly. Swing too early and you miss.
     CHIP     If Eli hides or runs far off, the ball comes down from the sky. This one can't be hit back.
     SWAT     If Eli stands close he swats with his putter, then hops away to play on.
   A ball that hits him makes him dizzy and fills his balance bar a lot. Swinging over and over only
   nicks the ball: it flies off to nowhere. So wait for it!
   At half health he dips his golf balls in the volcano. Now he hits Eli's shots back, faster every time.
   Win the rally and he drops to a knee. A heavy hit counts double in a rally.
   Red on the ground is exactly where he hits. Change the numbers and see what happens!
   ================================================================ */
const BOGEY={
 see:290, speed:62, wakeSpeed:78,                       // how close Eli has to be, how fast he walks, and how fast in the second half
 think:[.5,.95], wakeThink:[.3,.7],                     // seconds between attacks: shortest, longest
 drive:{wind:.95,next:.62,speed:400,power:.7,rest:1.6,far:430},      // next = seconds until the ball after it. far = he won't try from farther away
 putt:{wind:.95,speed:205,power:.7},                     // chance of a putt instead of a drive is below
 puttChance:.38,
 chip:{wind:.7,air:1.05,size:62,power:1.1,rest:1,from:340,wait:5},
 swat:{from:118,reach:134,wide:1.25,wind:.62,rest:.85,power:1},
 hop:{far:[185,245],air:.55},                           // how far from Eli he lands
 ball:{size:12,lock:.18,life:2.6},                      // lock = the red line stops moving this long before he hits the ball
 back:{speed:560,dmg:42,bar:42,dizzy:1.7,reach:16},     // Eli's return: how fast, how hard, how much balance, and how much farther than normal his swing reaches a ball
 mash:.8,                                               // after a swing that missed the ball, a swing sooner than this only nicks it
 rally:{goal:3,speed:330,faster:55,wind:.16},           // hits Eli needs to win a rally, how fast the ball comes back, and how much faster every time
 balance:110, quick:.4, heavy:.85, brave:22, shot:1, calm:3, calmDown:7, kneel:3.2,   // these work like Stan's
};
const COURSE={x:5400,y:3545,w:760,h:390},VOLCANO={x:5920,y:3726};   // where he likes to land, and where he heats his golf balls

const theBogey=()=>enemies.find(e=>e.champ&&/^bogey2?$/.test(e.champ.id)&&!e.dead);
const BOGEYBRAIN={upd:updBogey,hit:bogeyHit,hurt:bogeyHurt,floor:drawBogeyFloor,pose:poseBogey,balance:BOGEY.balance,
 reset(e){Object.assign(e,{half:false,bal:0,met:false,dizzy:false,move:'',hot:false,balls:[],chips:[]});}};
function makeBogey(e){Object.assign(e,{brain:BOGEYBRAIN,golf:true,bal:0,balT:-9,chipT:0,last:'',lift:0,balls:[],chips:[]});e.stats.see=BOGEY.see;}

/* ---------- getting hit ---------- */
function bogeyBar(e,n){
 e.bal+=n;e.balT=T;if(e.bal<BOGEY.balance||e.state==='kneel')return;
 Object.assign(e,{bal:BOGEY.balance,state:'kneel',t:BOGEY.kneel,move:'',dizzy:false,balls:[]});shake=Math.max(shake,9);slow=Math.max(slow,.35);dust(e.x,e.y+16,12,120);
}
function bogeyHit(e,dmg,from){
 const S=P.swing;
 if(e.state==='kneel'){if(from)return dmg;bogeyRest(e,1);e.bal=0;e.hopNext=true;return dmg*critHit(e);}
 if(e.state==='change'||e.inAir)return dmg;
 let n=from?(from.golf?BOGEY.back.bar:BOGEY.shot):!S?BOGEY.shot:S.cost*(S.heavy?BOGEY.heavy:BOGEY.quick);
 if(!from&&P.brave>T){P.brave=0;n+=BOGEY.brave;parts.push({x:e.x,y:e.y,vx:0,vy:0,t:.3,col:'#fff',r:e.r,ring:true});}
 bogeyBar(e,n);return dmg;
}
// called after his health went down
function bogeyHurt(e){
 if(e.half||e.hp>e.maxHp/2)return;
 Object.assign(e,{hp:e.maxHp/2,half:true,bal:0,move:'',state:'change',dizzy:false,balls:[],chips:[],hot:false});jump(e,VOLCANO.x-62,VOLCANO.y+26,.8);say('Bogey heats up his golf balls!');
}

/* ---------- the golf balls ---------- */
function teeOff(e,speed,power,hits){
 sfx('golf');
 const s=e.r+10,b={golf:true,x:e.x+e.dir.x*s,y:e.y+e.dir.y*s,vx:e.dir.x*speed,vy:e.dir.y*speed,t:BOGEY.ball.life,dmg:e.dmg*power,back:false,hits:hits||0,tail:[],S:null};
 e.balls.push(b);e.atkT=.4;e.sqv=(e.sqv||0)+7;dust(b.x,b.y+8,5,80);kick(-e.dir.x,-e.dir.y,3);
}
// is Eli's weapon where the ball is, right now?
function swingMeets(b){
 const S=P.swing;if(!S||!S.started||b.S===S)return false;
 const d=Math.hypot(b.x-P.x,b.y-P.y);if(d>Math.min(S.range,90)+BOGEY.back.reach+BOGEY.ball.size)return false;
 return S.slam?S.t>S.act*.2&&S.t<S.act+.24:S.t<S.act+.07;
}
function knockBack(e,b){
 const S=P.swing;b.S=S;P.iT=Math.max(P.iT,.12);
 if(e.gap<BOGEY.mash&&!S.heavy){ // only nicked it
  const a=Math.atan2(b.vy,b.vx)+(Math.random()<.5?1:-1)*(1.9+Math.random()*.5);b.vx=Math.cos(a)*300;b.vy=Math.sin(a)*300;b.nick=true;b.t=.5;float(b.x,b.y-26,'tick','#c9cdd6');return;
 }
 e.swungAt=-9;b.back=true;b.t=2;b.hits+=S.heavy?2:1;b.tail=[];
 parts.push({x:b.x,y:b.y,vx:0,vy:0,t:.18,life:.18,col:S.heavy?GOLD:'#fff',r:26,pow:true,rot:Math.random()*6});
 float(b.x,b.y-34,S.heavy?'SMASH!':'WHACK!',S.heavy?GOLD:'#fff',.8);shake=Math.max(shake,S.heavy?8:5);stop=Math.max(stop,S.heavy?.08:.05);
}
function updBalls(e,dt){
 const R=BOGEY.ball.size;if(P.swing&&P.swing!==e.seen){e.seen=P.swing;e.gap=T-(e.swungAt??-9);e.swungAt=T;}
 for(const b of e.balls){
  b.t-=dt;b.tail.push([b.x,b.y]);if(b.tail.length>9)b.tail.shift();
  if(b.back){const dx=e.x-b.x,dy=e.y-6-b.y,d=Math.hypot(dx,dy)||1,v=BOGEY.back.speed;b.vx=dx/d*v;b.vy=dy/d*v;}   // his own ball always finds him
  b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(b.nick)continue;
  if(b.back){
   if(Math.hypot(e.x-b.x,e.y-6-b.y)>e.r+R)continue;
   if(e.inAir||e.state==='change'){b.t=0;poof(b.x,b.y,'#fff',6);continue;}
   if(e.half&&b.hits<BOGEY.rally.goal&&e.state!=='kneel'&&!e.dizzy){ // he hits it back!
    b.t=0;const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;e.dir={x:dx/d,y:dy/d};e.again=9;e.move='';e.state='rally';e.t=.9;
    teeOff(e,BOGEY.rally.speed+BOGEY.rally.faster*b.hits,BOGEY.drive.power,b.hits);float(e.x,e.y-e.r-92,b.hits>1?'Grrr!':'Ha!','#ff8a3d',.7);
    parts.push({x:b.x,y:b.y,vx:0,vy:0,t:.16,life:.16,col:'#ff8a3d',r:22,pow:true,rot:Math.random()*6});continue;
   }
   b.t=0;bogeyBonk(e,b);continue;
  }
  if(swingMeets(b)){knockBack(e,b);continue;}
  if(blocked(b.x,b.y)){b.t=0;poof(b.x,b.y,'#fff',7);continue;}
  if(Math.hypot(P.x-b.x,P.y-b.y)<P.r+R-3){hurtEli(b.dmg,b);if(P.rollT<=0)b.t=0;}
 }
 e.balls=e.balls.filter(b=>b.t>0);
 for(const c of e.chips){c.t-=dt;if(c.t<=0){crack(c.x,c.y,40);dust(c.x,c.y,10,130);shake=Math.max(shake,6);if(Math.hypot(P.x-c.x,P.y-c.y)<BOGEY.chip.size+P.r*.4)hurtEli(c.dmg,c);}}
 e.chips=e.chips.filter(c=>c.t>0);
}
function bogeyBonk(e,b){
 const K=BOGEY.back,rally=e.half&&b.hits>=BOGEY.rally.goal,was=e.half;
 float(e.x,e.y-e.r-96,rally?'HOLE IN ONE!':'BONK!',GOLD,1.2);shake=Math.max(shake,rally?13:8);
 hit(e,K.dmg*eliPower()/shotOn(e),.5,1,b);
 if(e.dead||e.half!==was||e.state==='kneel')return;
 if(rally)bogeyBar(e,BOGEY.balance);else{bogeyRest(e,K.dizzy);e.dizzy=true;}
}

/* ---------- what he does ---------- */
function bogeyRest(e,secs){e.state='rec';e.move='';e.again=0;e.t=secs;const c=e.half?BOGEY.wakeThink:BOGEY.think;e.cd=secs+c[0]+Math.random()*(c[1]-c[0]);}
function bogeyStart(e,m,k){
 e.last=e.move=k;e.state='wind';e.t=e.t0=BOGEY[k].wind;e.dir={x:m.ux,y:m.uy};
 if(k==='chip'){e.chipT=BOGEY.chip.wait;e.tx=P.x;e.ty=P.y;}
}
const nextBall=()=>Math.random()<BOGEY.puttChance?'putt':'drive';
// a good place to play from: open, not too near Eli, and on the golf course if he can
function teeSpot(){
 let best=null,bs=-1e9;const H=BOGEY.hop.far;
 for(let i=0;i<18;i++){const a=i/18*6.283+Math.random()*.3,d=H[0]+Math.random()*(H[1]-H[0]),x=P.x+Math.cos(a)*d,y=P.y+Math.sin(a)*d;
  if(blocked(x,y)||blocked(x+28,y)||blocked(x-28,y)||blocked(x,y+24)||!clearLine(x,y,P.x,P.y))continue;
  const cx=clamp(x,COURSE.x,COURSE.x+COURSE.w),cy=clamp(y,COURSE.y,COURSE.y+COURSE.h),s=Math.random()*60-Math.hypot(x-cx,y-cy);if(s>bs){bs=s;best={x,y};}}
 return best;
}
function bogeyHop(e){const s=teeSpot();e.hopNext=false;if(!s)return false;e.move='hop';e.state='hop';jump(e,s.x,s.y,BOGEY.hop.air);return true;}
function updBogey(e,m,dt){
 e.alert=6;e.chipT-=dt;updBalls(e,dt);if(e.dead||phase!=='play'&&e.state!=='chase')return;
 if(T-e.balT>BOGEY.calm&&e.state!=='kneel')e.bal=Math.max(0,e.bal-BOGEY.calmDown*dt);
 if(e.state==='chase'){
  if(phase!=='play'||m.d>740||m.home>850){e.state='home';e.balls=[];e.chips=[];return;}
  if(e.hopNext&&m.d<170&&bogeyHop(e))return;
  const see=clearLine(e.x,e.y,P.x,P.y);
  if(e.cd<=0){
   if(m.d<BOGEY.swat.from){bogeyStart(e,m,'swat');return;}
   if(see&&m.d<BOGEY.drive.far&&m.d>130){e.count=e.half?1:2;bogeyStart(e,m,nextBall());return;}
   if(e.chipT<=0&&(!see||m.d>BOGEY.chip.from)){bogeyStart(e,m,'chip');return;}
   if(see&&m.d<=130&&bogeyHop(e))return;
  }
  if(!see||m.d>250)m.step(m.ux,m.uy,(e.half?BOGEY.wakeSpeed:BOGEY.speed)/m.S.spd);else faceEli(e,m,4*dt);
 }
 else if(e.state==='wind'){
  if(e.move==='swat'){
   if(e.t>.2){faceEli(e,m,3*dt);if(m.d>70){e.x+=m.ux*210*dt;e.y+=m.uy*210*dt;}}
   if(e.t<=0){
    const W=BOGEY.swat;e.atkT=.4;e.sqv=(e.sqv||0)+9;crack(e.x+e.dir.x*64,e.y+e.dir.y*64,38);dust(e.x+e.dir.x*64,e.y+e.dir.y*64,8,120);shake=Math.max(shake,6);
    if(inSwat(e,m))hurtEli(e.dmg*W.power,e);bogeyRest(e,W.rest);e.hopNext=true;
   }
  }else if(e.move==='chip'){
   e.tx=toward(e.tx,P.x+P.vx*.3,7,dt);e.ty=toward(e.ty,P.y+P.vy*.3,7,dt);faceEli(e,m,6*dt);
   if(e.t<=0){const C=BOGEY.chip;e.chips.push({x:e.tx,y:e.ty,x0:e.x,y0:e.y,t:C.air,dmg:e.dmg*C.power});e.atkT=.4;bogeyRest(e,C.rest);}
  }else{
   if(e.t>BOGEY.ball.lock)faceEli(e,m,5*dt);
   if(e.t<=0){
    const k=BOGEY[e.move];if(e.move==='drive')float(e.x,e.y-e.r-92,'FORE!','#fff',.8);
    teeOff(e,k.speed*(e.half?1.08:1),k.power);
    if(--e.count>0){e.move=nextBall();e.t=e.t0=BOGEY.drive.next+(e.move==='putt'?.1:0);}
    else{bogeyRest(e,BOGEY.drive.rest);if(e.half)e.t=.9;}
   }
  }
 }
 else if(e.state==='hop'){if(flying(e,46)){e.state='chase';e.move='';e.cd=Math.min(e.cd,.25);}}
 else if(e.state==='rally'){e.dir={x:m.ux,y:m.uy};if(!e.balls.length&&e.t<=0)bogeyRest(e,.7);}   // waiting for the ball to come back
 else if(e.state==='kneel'){if(e.t<=0){e.bal=0;e.hopNext=true;bogeyRest(e,.4);}}
 else if(e.state==='change'){
  if(e.inAir){if(flying(e,46))e.t=1.4;}
  else{e.dir={x:.95,y:-.3};
   if(!e.hot&&e.t<.75){e.hot=true;shake=12;poof(VOLCANO.x,VOLCANO.y-70,'#ff8a3d',26);for(let i=0;i<14;i++)parts.push({x:VOLCANO.x,y:VOLCANO.y-68,vx:(Math.random()-.5)*190,vy:-120-Math.random()*130,t:.8,col:i%2?'#ff6a2b':'#ffcf3b',r:4});}
   else if(e.t<=0){e.state='chase';e.cd=.4;e.hopNext=true;}}
 }
 else if(e.state==='rec'){if(e.t<=0){e.state='chase';e.dizzy=false;}}
}
const inSwat=(e,m)=>m.d<BOGEY.swat.reach+P.r*.4&&(m.d<e.r+P.r||Math.abs(turn(Math.atan2(e.dir.y,e.dir.x),Math.atan2(m.uy,m.ux)))<BOGEY.swat.wide+.08);

/* ---------- how it looks ---------- */
function drawBogeyFloor(e){
 for(const c of e.chips)redRing(c.x,c.y,BOGEY.chip.size,1-c.t/BOGEY.chip.air);
 if(e.inAir)oval(e.x,e.y+16,30,11,'rgba(10,0,25,.35)');
 if(e.state!=='wind')return true;
 const a=Math.atan2(e.dir.y,e.dir.x),p=clamp(1-e.t/e.t0,0,1);
 if(e.move==='chip')redRing(e.tx,e.ty,BOGEY.chip.size,0);
 else if(e.move==='swat'){
  const R=BOGEY.swat.reach,w=BOGEY.swat.wide,slice=r=>{ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.arc(e.x,e.y,r,a-w,a+w);ctx.closePath();};
  slice(R);ctx.fillStyle=hitRed(.14);ctx.fill();ctx.strokeStyle=hitRed(.85);ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.stroke();ctx.setLineDash([]);slice(R*p);ctx.fillStyle=hitRed(.24);ctx.fill();
 }else{ // the line the ball will take
  const W=BOGEY.ball.size+2,L=BOGEY.drive.far;ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);
  ctx.fillStyle=hitRed(.13);ctx.fillRect(e.r,-W,L,W*2);ctx.fillStyle=hitRed(.26);ctx.fillRect(e.r,-W,L*p,W*2);
  ctx.strokeStyle=hitRed(.85);ctx.lineWidth=2.6;ctx.setLineDash([12,9]);ctx.lineDashOffset=-T*90;ctx.beginPath();ctx.moveTo(e.r,-W);ctx.lineTo(e.r+L,-W);ctx.moveTo(e.r,W);ctx.lineTo(e.r+L,W);ctx.stroke();ctx.setLineDash([]);ctx.restore();
 }
 return true;
}
function golfBall(g,x,y,r,hot,spin){
 g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,6.283);gInk(g,hot?'#ff9a3d':'#fffdf2',2.8);
 g.rotate(spin);for(const[a,b]of[[-.4,-.35],[.3,-.45],[0,.05],[-.5,.3],[.45,.25],[0,.6]]){g.beginPath();g.arc(a*r,b*r,r*.14,0,6.283);g.fillStyle=hot?'#ffe08a':'#c9c6d8';g.fill();}
 g.restore();
}
// the balls fly over everything. A red glow means it will hit Eli, a white one means it's on its way back
function drawBogeyBalls(e){
 const R=BOGEY.ball.size;
 if(e.state==='wind'&&(e.move==='drive'||e.move==='putt'))golfBall(ctx,e.x+e.dir.x*(e.r+10),e.y+e.dir.y*(e.r+10)+6,R,e.hot,0);
 for(const b of e.balls){
  oval(b.x,b.y+13,R*.9,R*.4,'rgba(10,0,25,.32)');
  b.tail.forEach(([x,y],i)=>{ctx.globalAlpha=(i+1)/b.tail.length*.45;circle(x,y,R*(.35+.6*i/b.tail.length),b.nick?'#c9cdd6':b.back?'#fff':e.hot?'#ff6a2b':'#ff3c50');});ctx.globalAlpha=1;
  if(!b.nick)circle(b.x,b.y,R+6,b.back?'rgba(255,255,255,.45)':hitRed(.45));
  golfBall(ctx,b.x,b.y,R,e.hot,T*14);
 }
 for(const c of e.chips){const k=1-c.t/BOGEY.chip.air,x=c.x0+(c.x-c.x0)*k,y=c.y0+(c.y-c.y0)*k;oval(x,y+4,R*.8,R*.35,'rgba(10,0,25,.3)');golfBall(ctx,x,y-Math.sin(k*Math.PI)*210,R,e.hot,T*14);}
}
live({x:5850,y:3750,w:2600,h:2400,z:'over',draw(){const e=theBogey();if(e)drawBogeyBalls(e);}});
function poseBogey(e){
 if(e.state==='kneel'){e.tilt+=(.2+Math.sin(T*2.4)*.03-e.tilt)*.2;e.sq=Math.max(e.sq,.16);}
 else if(e.dizzy)e.tilt+=(Math.sin(T*6)*.15-e.tilt)*.2;
 else if(e.inAir)e.tilt+=((e.tx>e.x0?.25:-.25)-e.tilt)*.2;
}
// his sun visor with a pompom, and the putter. (hx,hy) is his hand, a is where the putter points
function drawVisor(x,y,lx,C,gold){
 ctx.save();ctx.translate(x,y);ctx.rotate(lx*.08);
 ctx.beginPath();ctx.moveTo(-13,0);ctx.quadraticCurveTo(-13,-12,0,-12.5);ctx.quadraticCurveTo(13,-12,13,0);ctx.closePath();inked(C(gold?'#ffcf3b':'#ff7ab8'),2.4);
 ctx.strokeStyle=C('#fff');ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-12,-3);ctx.quadraticCurveTo(0,-1,12,-3);ctx.stroke();
 ctx.beginPath();ctx.ellipse(lx*9,1,14,4.2,0,0,6.283);inked(C(gold?'#d99a1f':'#e0559a'),2.2);ctx.beginPath();ctx.arc(0,-14,4.4,0,6.283);inked(C('#fff6dc'),2);
 ctx.restore();
}
function drawPutter(g,x,y,a){
 g.save();g.translate(x,y);g.rotate(a+1.571);g.lineCap='round';
 for(const[w,c]of[[7,OUT],[3.6,'#c9cdd6']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(0,10);g.lineTo(0,-38);g.stroke();}
 g.strokeStyle='#5b3a8a';g.lineWidth=4.4;g.beginPath();g.moveTo(0,9);g.lineTo(0,-3);g.stroke();
 g.beginPath();g.rect(-4,-45,20,9);gInk(g,'#ffcf3b',2.6);g.restore();
}

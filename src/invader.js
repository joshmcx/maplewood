/* ================================================================
   THE HALL MONITOR, who hunts Eli
   Every other monster waits in its own spot. This one comes looking for him, anywhere in the world.
   Eli missed the bus, so he is out without a hall pass, and the Hall Monitor takes that personally.
   The only warning is a whistle from far away. Then he walks in and fights the way Eli does:
     HE ROLLS    Hit him while he's ready and he takes one hit, then rolls away from the next ones.
                 He gets tired of rolling, just like Eli. When he drips with sweat, he can't.
     SCRIBBLE    Two swipes with his giant pencil. Afterwards he is worn out: that's the time to hit him.
     ROLL POKE   He rolls to where Eli stands and swings all the way around. Drinking juice makes him do it.
     SLIPS       If Eli stays far away, he throws three detention slips.
     JUICE       He has a juice box too. When he's hurt he backs off and drinks it. Hit him and he spills it!
   Resting at a campfire makes him give up. He'll be back.
   Red on the ground is exactly where he hits. Change the numbers and see what happens!
   ================================================================ */
const MONITOR={
 fromLevel:3,                               // he doesn't bother with Eli before this level
 first:45, again:[280,440], sooner:[110,170],   // seconds of walking around before he first comes, before the next visit, and after Eli got away by resting
 levels:[2,1],                              // he is as strong as the monsters around here, but at most this many levels below or above Eli
 mercy:.4,                                  // he waits while Eli has less than this much of his health
 hp:6, dmg:1.4, dmgPerLevel:.15, goo:1.2,   // times a shambler's health and power. goo = this much of what the next upgrade costs
 from:480, far:860,                         // how far away he starts, always off the screen
 early:1.8,                                 // seconds between the first whistle and when he starts walking
 run:200, walk:112, near:132,               // speed while he's looking for Eli, speed in a fight, and how close he stays between attacks
 think:[.45,.9],                            // seconds between attacks: shortest, longest
 rolls:2, rollBack:2.7, roll:{time:.34,speed:410}, react:.13, spots:.5,   // how many rolls he has, seconds to get one back, how fast he reacts to a hit, and how often he sees a heavy hit coming
 swipe:{from:112,reach:104,wide:1.05,wind:.55,next:.42,rest:1.15,power:1,step:200,turn:3.4,lock:.16},
 poke:{from:330,wind:.55,air:.36,lock:.16,size:82,after:.12,rest:1.25,power:1.05},
 slips:{from:420,wind:.7,lock:.18,fan:.2,speed:290,life:1.8,rest:.8,power:.6},
 juice:{boxes:1,under:.45,time:1.7,heals:.28,dizzy:1.7,bar:34},   // under = how little health he has left when he wants it. dizzy, bar = what spilling it does to him
 balance:105, quick:.45, heavy:.9, brave:24, shot:2, calm:2.5, calmDown:9, kneel:3,   // these work like Stan's
};
const HALLWAY={id:'monitor',name:'The Hall Monitor',col:'#ff9a3d',size:1.15};   // his name bar
const INV={wait:MONITOR.first,on:null,tweet:0,tw:0,deaths:0};
const theMonitor=()=>enemies.find(e=>e.champ===HALLWAY&&!e.dead);
const hunted=()=>!!INV.on&&!INV.on.dead;    // other groups stay out of it while he's around: see roomFor in monsters.js
const between=([a,b])=>a+Math.random()*(b-a);

/* ---------- when he comes ---------- */
function updInvader(dt){
 INV.tw-=dt;
 const e=theMonitor();
 if(!e){
  if(INV.on){INV.wait=between(INV.on.dead||SAVE.deaths>INV.deaths?MONITOR.again:MONITOR.sooner);INV.on=null;}   // beaten, or he got Eli, or Eli went to a campfire
  const calm=eliLevel()>=MONITOR.fromLevel&&!B.active&&!inArena(P)&&!noteAt&&!CAMPS.some(c=>Math.hypot(c.x-P.x,c.y-P.y)<420);
  if(calm)INV.wait-=dt;
  if(INV.wait<=0&&calm&&chasersNow<1&&P.hp>P.maxHp*MONITOR.mercy&&!bossFight()&&!KIT.rooms.some(r=>inRoom(P,r))&&!champsLeft().some(c=>Math.hypot(c.x-P.x,c.y-P.y)<1000)&&!monitorComes())INV.wait=4;
  return;
 }
 // another boss woke up, or Eli went into the gym: not his problem
 if(B.active||inArena(P)||enemies.some(o=>o!==e&&o.brain&&!o.dead&&o.state!=='idle'&&o.state!=='home')){monitorLeaves(e);return;}
 const d=Math.hypot(e.x-P.x,e.y-P.y);
 INV.tweet-=dt;if(!e.seen&&inView(e))INV.tw=Math.min(INV.tw,.2);else if(d>300&&!inView(e)&&INV.tweet<=0){INV.tweet=2.3;INV.tw=1.5;}
 if((d<390||onScreen(e.x,e.y,-90))&&!e.seen){e.seen=true;INV.tw=0;say('The Hall Monitor','"Where is your hall pass?"');float(e.x,e.y-62,'TWEEEET!',HALLWAY.col,1.3);e.cd=Math.max(e.cd,.9);}
 // stuck behind something, or left behind: he takes another way
 e.lost=d>400?(e.lost||0)+dt:0;
 if(e.lost>13){e.lost=0;e.tries=(e.tries||0)+1;const s=e.tries<4&&monitorSpot();if(s){e.x=s.x;e.y=s.y;}else monitorLeaves(e);}
}
// a spot out of sight that he can really walk here from
function monitorSpot(){
 spreadFlow();const can=[];
 for(const k of flow.keys()){const[a,b]=k.split(',').map(Number),x=(a+.5)*CELL,y=(b+.5)*CELL,d=Math.hypot(x-P.x,y-P.y);
  if(d>MONITOR.from&&d<MONITOR.far&&!onScreen(x,y,40)&&openCell(a,b)&&!enemies.some(o=>!o.dead&&Math.hypot(o.x-x,o.y-y)<120))can.push({x,y});}
 return can[Math.floor(Math.random()*can.length)];
}
function monitorComes(){
 const s=monitorSpot();if(!s)return false;
 const lv=eliLevel(),level=Math.max(1,Math.round(clamp(dangerAt(P.x,P.y),lv-MONITOR.levels[0],lv+MONITOR.levels[1]))),e=makeMonster('sham',s.x,s.y),up=level-1,S=ETYPES.sham;
 e.level=level;e.hp=e.maxHp=Math.round(S.hp*(1+TUNE.monsterHealthPerLevel*up)*MONITOR.hp);e.dmg=S.dmg*(1+MONITOR.dmgPerLevel*up)*MONITOR.dmg;
 Object.assign(e,{champ:HALLWAY,brain:MONITORBRAIN,stats:{...S,see:9999},goo:upgradeCost()*MONITOR.goo,state:'chase',cd:.6,met:true,bal:0,balT:-9,move:'',last:'',rolls:MONITOR.rolls,puff:0,early:MONITOR.early,juice:MONITOR.juice.boxes,way:1,lift:0});
 enemies.push(e);INV.on=e;INV.tweet=2.3;INV.tw=1.5;INV.deaths=SAVE.deaths;
 if(!SAVE.flags.monitorHeard){SAVE.flags.monitorHeard=1;float(P.x,P.y-48,'Did somebody just whistle?','#fff',2.4);}
 return true;
}
function monitorLeaves(e){e.dead=true;e.goo=0;INV.on=null;INV.tw=0;INV.wait=between(MONITOR.sooner);poof(e.x,e.y-10,HALLWAY.col,12);}
const MONITORBRAIN={upd:updMonitor,hit:monitorHit,hurt(e){if(e.state==='chase'&&!(e.flee>0))e.flee=MONITOR.react;},floor:drawMonitorFloor,pose:poseMonitor,draw:drawMonitor,balance:MONITOR.balance,reset(){},
 beaten(){SAVE.flags.monitorBeaten=(SAVE.flags.monitorBeaten||0)+1;felled(1,HALLWAY.name);saveGame();}};

/* ---------- getting hit ---------- */
function monitorHit(e,dmg,from){
 const S=P.swing;
 if(e.state==='kneel'){if(from)return dmg;monitorRest(e,1);e.bal=0;return dmg*critHit(e);}
 let n=from||!S?MONITOR.shot:S.cost*(S.heavy?MONITOR.heavy:MONITOR.quick);
 if(!from&&P.brave>T){P.brave=0;n+=MONITOR.brave;parts.push({x:e.x,y:e.y,vx:0,vy:0,t:.3,col:'#fff',r:e.r,ring:true});}
 if(e.state==='wind'&&e.move==='drink'){ // all over his nice shirt
  e.juice--;n+=MONITOR.juice.bar;monitorRest(e,MONITOR.juice.dizzy);e.dizzy=true;poof(e.x,e.y-16,'#ff6b8b',16);float(e.x,e.y-70,'SPILLED IT!','#ff9ab0',1.2);shake=Math.max(shake,6);
 }
 e.bal+=n;e.balT=T;
 if(e.bal>=MONITOR.balance){Object.assign(e,{bal:MONITOR.balance,state:'kneel',t:MONITOR.kneel,move:'',dizzy:false,flee:0});shake=Math.max(shake,9);slow=Math.max(slow,.35);dust(e.x,e.y+16,12,120);}
 return dmg;
}

/* ---------- what he does ---------- */
// he never attacks from outside the screen, also not on a small phone
const onScreen=(x,y,more)=>Math.abs(x-P.x)<W/zoom/2+more&&Math.abs(y-P.y)<H/zoom/2+more;
const inView=e=>onScreen(e.x,e.y,-36);
function monitorRest(e,secs){e.state='rec';e.move='';e.t=secs;e.flee=0;e.cd=secs+between(MONITOR.think);}
function monitorStart(e,m,k){e.last=e.move=k;e.state='wind';e.t=e.t0=k==='drink'?MONITOR.juice.time:MONITOR[k].wind;e.dir={x:m.ux,y:m.uy};e.again=0;e.side=Math.random()<.5?1:-1;e.flee=0;if(k==='poke'){e.tx=P.x;e.ty=P.y;}}
// roll out of the way: to the side and a bit back, wherever there's room
function monitorRoll(e,m,back){
 const w=Math.random()<.5?1:-1;
 for(const s of[w,-w,0]){const x=-m.uy*s-m.ux*(back?1.6:.7),y=m.ux*s-m.uy*(back?1.6:.7),l=Math.hypot(x,y)||1;
  if(!s||clearLine(e.x,e.y,e.x+x/l*120,e.y+y/l*120)){e.dir={x:x/l,y:y/l};break;}}
 e.state='roll';e.t=e.t0=MONITOR.roll.time;e.away=true;e.rolls--;e.flee=0;e.vx=e.vy=0;dust(e.x,e.y+11,6);
}
function updMonitor(e,m,dt){
 const M=MONITOR;e.alert=6;if(e.early>0){e.early-=dt;return;}if(e.swT>0)e.swT-=dt;
 if(e.rolls<M.rolls){e.puff+=dt;if(e.puff>=M.rollBack){e.puff=0;e.rolls++;}}
 if(T-e.balT>M.calm&&e.state!=='kneel')e.bal=Math.max(0,e.bal-M.calmDown*dt);
 if(e.state==='chase'){
  const see=clearLine(e.x,e.y,P.x,P.y);
  // he watches what Eli does
  if(e.flee>0){e.flee-=dt;if(e.flee<=0&&e.rolls>0){monitorRoll(e,m);return;}}
  if(P.charging&&P.charge>.2&&m.d<130){if(!e.guess){e.guess=Math.random()<M.spots?1:2;if(e.guess===1&&e.rolls>0){monitorRoll(e,m);return;}}}else if(!P.charging)e.guess=0;
  if(e.juice>0&&e.hp<e.maxHp*M.juice.under&&see){if(m.d<165&&e.rolls>0){monitorRoll(e,m,true);return;}if(m.d>120){monitorStart(e,m,'drink');return;}}
  if(e.cd<=0&&see&&inView(e)){
   const k=m.d<M.swipe.from?'swipe':P.healT>0&&m.d<M.poke.from?'poke':m.d<M.poke.from&&(e.last!=='poke'||m.d<200&&Math.random()<.4)?'poke':m.d<M.slips.from?'slips':'';
   if(k){monitorStart(e,m,k);return;}
  }
  const go=(x,y,v)=>{v*=night()?TUNE.nightSpeed:1;e.x+=x*v*dt;e.y+=y*v*dt;};
  if(!see||m.d>M.near+60){const w=wayTo(e,m.d,m.ux,m.uy);go(w.x,w.y,m.d>300?M.run:M.walk*1.25);}
  else{ // circling, a bit closer when he's ready
   const to=e.cd<.25?80:M.near,pull=clamp((m.d-to)/40,-1,1),x=-m.uy*e.way*.8+m.ux*pull,y=m.ux*e.way*.8+m.uy*pull,l=Math.hypot(x,y)||1;
   if(blocked(e.x+x/l*22,e.y+y/l*22))e.way*=-1;else go(x/l,y/l,M.walk);
  }
 }
 else if(e.state==='wind'){
  const K=M[e.move];
  if(e.move==='drink'){if(m.d<100)faceEli(e,m,9);if(e.t<=0){e.juice--;const n=Math.round(e.maxHp*M.juice.heals);e.hp=Math.min(e.maxHp,e.hp+n);float(e.x,e.y-66,'+'+n,'#ff9ab0',1.1);monitorRest(e,.25);e.cd=.4;}return;}
  if(e.t>K.lock){
   if(e.move==='swipe'){faceEli(e,m,K.turn*dt);if(m.d>58){e.x+=m.ux*K.step*dt;e.y+=m.uy*K.step*dt;}}
   else faceEli(e,m,8*dt);
   if(e.move==='poke'){const d=Math.min(m.d,M.poke.from-60);e.tx=e.x+m.ux*d;e.ty=e.y+m.uy*d;}
  }
  if(e.t>0)return;
  if(e.move==='swipe'){
   e.swT=.2;e.sqv=(e.sqv||0)+7;dust(e.x+e.dir.x*50,e.y+e.dir.y*50,5,90);
   if(m.d<K.reach+P.r*.4&&(m.d<e.r+P.r||Math.abs(turn(Math.atan2(e.dir.y,e.dir.x),Math.atan2(m.uy,m.ux)))<K.wide+.08))monitorHurts(e,K.power);
   if(++e.again<2){e.t=e.t0=K.next;e.side*=-1;}else monitorRest(e,K.rest);
  }else if(e.move==='poke'){
   e.state='roll';e.t=e.t0=K.air;e.away=true;e.px0=e.x;e.py0=e.y;e.vx=e.vy=0;dust(e.x,e.y+11,6);
  }else{
   const a=Math.atan2(e.dir.y,e.dir.x);e.swT=.2;
   for(const o of[-1,0,1])bullets.push({x:e.x+Math.cos(a)*20,y:e.y-4+Math.sin(a)*20,vx:Math.cos(a+o*K.fan)*K.speed,vy:Math.sin(a+o*K.fan)*K.speed,life:K.life,dmg:e.dmg*K.power,r:8,col:'#ff9ad1',mine:false,slip:Math.random()*6});
   monitorRest(e,K.rest);
  }
 }
 else if(e.state==='roll'){
  if(Math.random()<dt*25)dust(e.x,e.y+11,1);
  if(e.move==='poke'){const v=1/M.poke.air;e.x+=(e.tx-e.px0)*v*dt;e.y+=(e.ty-e.py0)*v*dt;}
  else{const v=M.roll.speed*(.55+.9*Math.max(0,e.t)/e.t0);e.x+=e.dir.x*v*dt;e.y+=e.dir.y*v*dt;}
  if(e.t<=0){
   e.away=false;e.sqv=(e.sqv||0)+8;
   if(e.move==='poke'){e.state='spin';e.t=e.t0=M.poke.after;}
   else{e.state='chase';e.cd=Math.min(e.cd,.3);}   // and now it's his turn
  }
 }
 else if(e.state==='spin'){
  if(e.t<=0){e.swT=.24;shake=Math.max(shake,5);dust(e.x,e.y+10,10,140);if(m.d<M.poke.size+P.r*.4)monitorHurts(e,M.poke.power);if(m.d<e.r+P.r)push(m.ux,m.uy,26);monitorRest(e,M.poke.rest);e.spun=true;}
 }
 else if(e.state==='kneel'){if(e.t<=0){e.bal=0;monitorRest(e,.4);}}
 else if(e.state==='rec'){if(e.t<=0){e.state='chase';e.dizzy=e.spun=false;}}
}
function monitorHurts(e,power){hurtEli(e.dmg*power,e);if(phase==='dead')float(e.x,e.y-70,'Tardy!',HALLWAY.col,2);}

/* ---------- how it looks ---------- */
function drawMonitorFloor(e){
 const p=e.state==='wind'?clamp(1-e.t/e.t0,0,1):1,a=Math.atan2(e.dir.y,e.dir.x),M=MONITOR;
 if(e.move==='swipe'&&e.state==='wind'){
  const w=M.swipe.wide,slice=r=>{ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.arc(e.x,e.y,r,a-w,a+w);ctx.closePath();};
  slice(M.swipe.reach);ctx.fillStyle=hitRed(.14);ctx.fill();ctx.strokeStyle=hitRed(.85);ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.stroke();ctx.setLineDash([]);slice(M.swipe.reach*p);ctx.fillStyle=hitRed(.24);ctx.fill();
 }else if(e.move==='poke'&&(e.state==='wind'||e.state==='roll'||e.state==='spin'))redRing(e.state==='spin'?e.x:e.tx,e.state==='spin'?e.y:e.ty,M.poke.size,e.state==='wind'?p*.5:e.state==='roll'?.5+.5*(1-e.t/e.t0):1);
 else if(e.move==='slips'&&e.state==='wind'){
  ctx.strokeStyle=hitRed(.35+p*.5);ctx.lineWidth=4;ctx.setLineDash([14,10]);ctx.lineDashOffset=-T*90;
  for(const o of[-1,0,1]){const q=a+o*M.slips.fan;ctx.beginPath();ctx.moveTo(e.x+Math.cos(q)*26,e.y+Math.sin(q)*26);ctx.lineTo(e.x+Math.cos(q)*430,e.y+Math.sin(q)*430);ctx.stroke();}ctx.setLineDash([]);
 }
 return true;
}
function poseMonitor(e){
 e.barUp=e.state==='wind'&&e.move==='drink'?34:0;   // room for the juice box
 if(e.state==='kneel'){e.tilt+=(.22+Math.sin(T*2.4)*.03-e.tilt)*.2;e.sq=Math.max(e.sq,.16);}
 else if(e.dizzy)e.tilt+=(Math.sin(T*6)*.15-e.tilt)*.2;
}
// his pencil: a is where the point goes
function drawPencil(x,y,a,C){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineJoin='round';
 rr(ctx,-14,-4,7,8,2.5);inked(C('#ff8fa8'),2);rr(ctx,-8,-4,4,8,0);inked(C('#c9cdd6'),1.6);
 ctx.beginPath();ctx.rect(-4,-4,36,8);inked(C('#ffcf3b'),2.2);ctx.fillStyle=C('#e8a52e');ctx.fillRect(-3,1,34,2.2);
 ctx.beginPath();ctx.moveTo(32,-4);ctx.lineTo(44,0);ctx.lineTo(32,4);ctx.closePath();inked(C('#f6d9a8'),2);ctx.beginPath();ctx.moveTo(40,-1.5);ctx.lineTo(44.5,0);ctx.lineTo(40,1.5);ctx.closePath();ctx.fillStyle=OUT;ctx.fill();
 ctx.restore();
}
function monitorCap(C,lx,ly){
 ctx.beginPath();ctx.moveTo(-11.5,-24);ctx.bezierCurveTo(-13,-37,13,-37,11.5,-24);ctx.closePath();inked(C('#2f3f86'),2.2);
 ctx.beginPath();ctx.rect(-11.6,-26.5,23.2,4);ctx.fillStyle=C('#ff9a3d');ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=OUT;ctx.stroke();
 if(ly>-.5){ctx.beginPath();ctx.ellipse(lx*7,-22+ly*1.5,10,3.4,lx*.12,0,6.283);inked(C('#22306b'),2);circle(lx*5,-30,2.6,C(GOLD));}
}
function drawMonitor(e,C,lx,ly){
 const wind=e.state==='wind',drink=wind&&e.move==='drink',down=e.state==='kneel',rest=e.state==='rec'||down,wk=e.wk||0,mv=e.mv||0;
 if(e.state==='roll'){ // a ball of sash and elbows
  ctx.save();ctx.translate(e.x,e.y-2-Math.sin(clamp(1-e.t/e.t0,0,1)*Math.PI)*8);ctx.rotate((e.dir.x<0?-1:1)*(1-e.t/e.t0)*6.283);
  ctx.beginPath();ctx.arc(0,0,14,0,6.283);inked(C('#f1ecff'),2.4);ctx.save();ctx.beginPath();ctx.arc(0,0,12.6,0,6.283);ctx.clip();ctx.fillStyle=C('#3a3560');ctx.fillRect(-14,5,28,12);ctx.rotate(-.7);ctx.fillStyle=C('#ff9a3d');ctx.fillRect(-16,-4,32,7);ctx.restore();
  ctx.beginPath();ctx.arc(6,-7,7.5,0,6.283);inked(C('#a99bd0'),2);ctx.beginPath();ctx.arc(7,-10,7,3.3,6.4);ctx.closePath();inked(C('#2f3f86'),2);ctx.restore();return;
 }
 if((wind&&!drink)||e.state==='spin'){lx=e.dir.x;ly=e.dir.y;}
 const bob=-Math.abs(Math.sin(wk))*2.6*mv+Math.sin(T*2.6)*.7*(1-mv)+(rest?2:0),skin=C(wind&&!drink?'#d98a9c':'#a99bd0'),skinD=C(wind&&!drink?'#b0607a':'#8576b3'),s=lx>=0?1:-1,face=Math.atan2(ly,lx);
 // where the pencil points: over his shoulder, pulled back, or all the way around
 const sw=e.swT>0?1-e.swT/(e.spun?.24:.2):-1,w=MONITOR.swipe.wide;let pa=-1.571+s*.5,out=0;
 if(sw>=0){out=1;pa=e.spun?face+sw*6.283:face+(e.again===1?1:-1)*(e.side||1)*(-w+2*w*sw);if(e.last==='slips'){pa=face;}}
 else if(wind&&!drink){out=clamp((e.t0-e.t)/.2,0,1);pa=pa+turn(pa,e.move==='swipe'?face-(e.side||1)*w*1.15:face-s*2.2)*out;}
 else if(rest){pa=1.571-s*.9;out=.4;}
 const hx=s*14*(1-out)+Math.cos(pa)*(13+7*Math.max(0,sw>=0?1:0))*out,hy=2+Math.sin(pa)*9*out,behind=Math.sin(pa)<-.15;
 ctx.save();ctx.translate(e.x,e.y);
 for(const o of[-1,1]){const ph=wk+(o>0?Math.PI:0),x=o*5+lx*Math.sin(ph)*6*mv,y=15+ly*Math.sin(ph)*3*mv-Math.max(0,Math.cos(ph))*4*mv;   // long legs, white sneakers
  ctx.lineCap='round';ctx.beginPath();ctx.moveTo(o*4,4+bob);ctx.lineTo(x,y-2);ctx.strokeStyle=OUT;ctx.lineWidth=9;ctx.stroke();ctx.strokeStyle=C('#3a3560');ctx.lineWidth=5.4;ctx.stroke();ctx.beginPath();ctx.ellipse(x+lx*2,y,6,3.4,0,0,6.283);inked(C('#fff'),1.9);}
 ctx.translate(0,bob);
 const arm=(x0,x1,y1)=>{ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x0,-4);ctx.quadraticCurveTo((x0+x1)/2+s*2,(y1-4)/2+5,x1,y1);ctx.strokeStyle=OUT;ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle=skin;ctx.lineWidth=4.4;ctx.stroke();circle(x1,y1,3.6,skin);ctx.lineWidth=1.8;ctx.strokeStyle=OUT;ctx.beginPath();ctx.arc(x1,y1,3.6,0,6.283);ctx.stroke();};
 const tool=()=>{drawPencil(hx,hy,pa,C);arm(s*8,hx,hy);};
 if(behind)tool();
 // white shirt, orange sash, a badge he made himself
 rr(ctx,-10,-9,20,18,6);inked(C('#f1ecff'),2.4);
 ctx.save();rr(ctx,-9,-8,18,16,5);ctx.clip();ctx.beginPath();if(ly>-.5){ctx.moveTo(-11,-10);ctx.lineTo(-4,-10);ctx.lineTo(11,5);ctx.lineTo(11,12);}else{ctx.moveTo(11,-10);ctx.lineTo(4,-10);ctx.lineTo(-11,5);ctx.lineTo(-11,12);}ctx.closePath();ctx.fillStyle=C('#ff9a3d');ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle=C('#c9661a');ctx.stroke();ctx.restore();
 if(ly>-.5)star(-1+lx*2,-3,4,C(GOLD),.3);
 if(drink){const k=Math.sin(T*16)*.6;arm(-s*8,-s*7+lx*3,-7);ctx.save();ctx.translate(-s*7+lx*4,-10+k);rr(ctx,-4,-6,8,11,2);inked(C('#ff6b8b'),1.9);ctx.strokeStyle='#fff';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(1,-6);ctx.lineTo(s*4,-11);ctx.stroke();ctx.restore();}
 else arm(-s*8,-s*(rest?9:12),rest?9:5+Math.sin(wk)*3*mv);
 // a long, unimpressed head
 for(const o of[-1,1]){ctx.beginPath();ctx.ellipse(o*11-lx*2,-18,2.6,3.6,0,0,6.283);inked(skinD,1.8);}
 ctx.beginPath();ctx.ellipse(0,-19,11,11.5,0,0,6.283);inked(skin,2.4);
 if(ly>-.5){
  const ex=lx*4,ey=-17+ly*1.6;
  for(const o of[-1,1]){rr(ctx,ex+o*5-4,ey-3.6,8,7,2);inked(C('#eafcff'),1.8);if(down||e.dizzy){ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(ex+o*5-2,ey-2);ctx.lineTo(ex+o*5+2,ey+2);ctx.moveTo(ex+o*5+2,ey-2);ctx.lineTo(ex+o*5-2,ey+2);ctx.stroke();}else circle(ex+o*5+lx*1.4,ey+.4+ly,1.7,wind&&!drink?'#e8304f':'#1b1422');}
  ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(ex-1,ey-1);ctx.lineTo(ex+1,ey-1);ctx.stroke();
  if(!drink){ctx.lineWidth=1.8;ctx.beginPath();if(rest)ctx.ellipse(ex,ey+7.4,2.6,2.2,0,0,6.283);else{ctx.moveTo(ex-3.4,ey+7.6);ctx.quadraticCurveTo(ex,ey+5.6,ex+3.4,ey+7.6);}ctx.stroke();}
 }
 monitorCap(C,lx,ly);
 if(ly>-.5&&!drink){ctx.strokeStyle=C('#e84a4a');ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-5,-8);ctx.quadraticCurveTo(lx*2,-1,5,-8);ctx.stroke();circle(lx*2,-2.6,2.5,C('#c9cdd6'));}   // the whistle
 if(!behind)tool();
 // out of rolls: he's sweating
 if(!e.gone&&e.rolls<1)for(let i=0;i<3;i++){const q=(T*1.5+i/3)%1;ctx.globalAlpha=1-q;oval((i-1)*13,-32-q*9+Math.abs(i-1)*5,2,3,'#7fd8ff');}ctx.globalAlpha=1;
 if(sw>=0&&e.last!=='slips'){const r0=e.spun?0:face-w,r1=e.spun?6.283:face+w,R=e.spun?MONITOR.poke.size:MONITOR.swipe.reach;ctx.globalAlpha=(1-sw)*.6;ctx.fillStyle='#fff4d6';ctx.beginPath();ctx.arc(0,0,R/HALLWAY.size,r0,r1);ctx.arc(0,0,R*.62/HALLWAY.size,r1,r0,true);ctx.closePath();ctx.fill();ctx.globalAlpha=1;}
 ctx.restore();
 if(wind&&!drink&&!e.gone)bang(e.x,e.y-50);
 if(drink&&!e.gone){ // a big juice box over his head, getting emptier. That's how long Eli has
  const k=clamp(e.t/e.t0,0,1),x=e.x,y=e.y-52+Math.sin(T*14)*1.2,p=1+Math.sin(T*10)*.05;ctx.save();ctx.translate(x,y);ctx.scale(p,p);
  ctx.strokeStyle=OUT;ctx.lineWidth=5.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(3,-10);ctx.lineTo(9,-19);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=2.6;ctx.stroke();
  rr(ctx,-9,-11,18,23,3);inked('#fff',2.6);ctx.save();rr(ctx,-7.6,-9.6,15.2,20.2,2);ctx.clip();ctx.fillStyle='#ff6b8b';ctx.fillRect(-9,10.6-20.2*k,18,22);ctx.restore();ctx.restore();
  label('slurp',x+(Math.sin(T*9)>0?25:-25),y+2,'#ff9ab0',12);
 }
}
// a pink detention slip, flapping along
function drawSlip(b){
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.slip+T*9);ctx.scale(1,.75+.25*Math.sin(T*20+b.slip));rr(ctx,-8,-10,16,20,2);inked('#ff9ad1',2.2);
 ctx.strokeStyle='#a83c78';ctx.lineWidth=1.8;for(const y of[-5,-1,3]){ctx.beginPath();ctx.moveTo(-5,y);ctx.lineTo(y>2?1:5,y);ctx.stroke();}ctx.restore();
}
// the whistle from far away, written at the edge of the screen on the side he comes from
function drawWhistle(){
 const e=INV.on;if(!e||INV.tw<=0||phase!=='play')return;
 const k=INV.tw/1.5,x0=(P.x-camX)*zoom,y0=(P.y-camY)*zoom,a=Math.atan2((e.y-P.y),(e.x-P.x)),c=Math.cos(a),s=Math.sin(a),mx=W<600?74:110,my=H<500?60:110;
 const q=Math.min(c>0?(W-mx-x0)/c:c<0?(mx-x0)/c:1e9,s>0?(H-my-y0)/s:s<0?(my-y0)/s:1e9);
 const x=x0+c*q;let y=y0+s*q;if(x-mx<hudBox.x+hudBox.w)y=Math.max(y,hudBox.y+hudBox.h+60);   // not under the health panel
 ctx.save();ctx.translate(x+Math.sin(T*55)*2*k,y);ctx.rotate(Math.sin(T*6)*.04-.06);ctx.globalAlpha=clamp(Math.min(k*3,(1-k)*8),0,1);
 ctx.font=`${W<600?22:30}px 'Luckiest Guy',Impact,sans-serif`;ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=7;ctx.strokeStyle=OUT;ctx.strokeText('tweeeet!',0,0);ctx.fillStyle=HALLWAY.col;ctx.fillText('tweeeet!',0,0);ctx.restore();
}

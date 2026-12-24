/* ================================================================
   THE HALL MONITOR, who hunts Eli
   Every other monster waits in its own spot. This one comes looking for him, anywhere in the world.
   Eli missed the bus, so he is out without a hall pass, and the Hall Monitor takes that personally.
   First he whistles from far away, three times, louder each time. Then he runs in, stops, and says hello.
   Only after that he fights, the way Eli does:
     HE ROLLS    Hit him while he's ready and he takes one hit, then rolls away from the next ones.
                 He gets tired of rolling, just like Eli. When he drips with sweat, he can't.
     SCRIBBLE    Two swipes with his giant pencil. Afterwards he is worn out: that's the time to hit him.
     ROLL POKE   He rolls to where Eli stands and swings all the way around. Drinking juice makes him do it.
     SLIPS       If Eli stays far away, he throws three detention slips.
     JUICE       He has a juice box too. When he's hurt he backs off and drinks it. Hit him and he spills it!
   Resting at a campfire makes him give up. He'll be back.
   He comes in THREE ROUNDS, each one stronger. Eli has to win a round to get to the next one:
   if he falls or gets away, the same round comes back later. After round 3 he never comes again.
     ROUND 2     He got promoted. A third swipe, and he rolls at Eli twice in a row.
     ROUND 3     He brings the Super Plunger. Every hit slurps health back into him, and he throws it
                 on a rope to YANK Eli over. When he misses, it sticks to the ground: hit him while he pulls!
                 Eli gets the plunger when he wins.
   Red on the ground is exactly where he hits. Change the numbers and see what happens!
   ================================================================ */
const MONITOR={
 // from = Eli's level when this round can start. hp, dmg = times a shambler's. goo = times what the next upgrade costs.
 // bar = how much it takes to bring him to his knees. swipes, pokes = how many in a row. hello, back, bye = what he says when he comes,
 // when he comes again after beating Eli, and when he loses
 rounds:[
  {name:'The Hall Monitor',      from:3,hp:6,  dmg:1.4, goo:3,  bar:105,swipes:2,pokes:1,slips:3,size:1.15,sash:'#ff9a3d',edge:'#c9661a',cap:'#2f3f86',brim:'#22306b',
   hello:'Where is your hall pass?',back:'Still no hall pass? Tsk tsk.',bye:["No fair! I'm telling!","And I'll be BACK!"]},
  {name:'Captain Hall Monitor',  from:5,hp:7.2,dmg:1.45,goo:4,  bar:115,swipes:3,pokes:2,slips:3,size:1.24,sash:'#e8404a',edge:'#9c2230',cap:'#7a2440',brim:'#56162c',
   hello:"Remember me? I got PROMOTED.",back:'Captains never give up, Eli.',bye:['Again?! That does it!','Next time I bring THE PLUNGER!']},
  {name:'Super Hall Monitor',    from:8,hp:7.5,dmg:1.42,goo:5,  bar:125,swipes:3,pokes:2,slips:5,size:1.34,sash:'#ffd23d',edge:'#b98a12',cap:'#3a2a5c',brim:'#241840',plunger:true,cape:'#6b3fc0',
   hello:'No more warnings. Meet the PLUNGER.',back:'The plunger is still hungry!',bye:['Okay! OKAY! You win.',"Here. You've earned your hall pass."]},
 ],
 first:45, won:[420,600], again:[220,340], sooner:[110,170],   // seconds of walking around before he first comes, before the next round, before he tries again after beating Eli, and after Eli got away by resting
 levels:[2,1],                              // he is as strong as the monsters around here, but at most this many levels below or above Eli
 most:.34,                                  // one normal hit never takes more than this much of Eli's full health (at night a bit more), however strong they both are
 mercy:.5,                                  // he waits while Eli has less than this much of his health
 dmgPerLevel:.15,                           // how much more his hits hurt for every level
 from:480, far:860,                         // how far away he starts, always off the screen
 whistles:3, gap:2,                         // how many times he whistles before he starts running, and the seconds from one to the next
 hail:1.5,                                  // seconds he stands there saying hello before he fights. Hit him and he starts right away
 run:200, walk:112, near:132,               // speed while he's looking for Eli, speed in a fight, and how close he stays between attacks
 think:[.45,.9],                            // seconds between attacks: shortest, longest
 rolls:2, rollBack:2.7, roll:{time:.34,speed:410}, react:.13, spots:.5,   // how many rolls he has, seconds to get one back, how fast he reacts to a hit, and how often he sees a heavy hit coming
 swipe:{from:112,reach:104,wide:1.05,wind:.55,next:.42,third:.58,rest:1.15,power:1,step:200,turn:3.4,lock:.16},
 poke:{from:330,wind:.55,air:.36,lock:.16,size:82,after:.12,rest:1.25,power:1.05,next:.5},   // next = the warning before the second one
 slips:{from:420,wind:.7,lock:.18,fan:.2,speed:290,life:1.8,rest:.8,power:.6},
 yank:{from:380,wind:.8,lock:.22,reach:400,wide:24,speed:820,pull:640,close:74,stuck:1.9,power:.5},   // stuck = how long he pulls when he misses
 slurp:.025,                                // round 3: every hit gives him back this much of his health
 juice:{boxes:1,under:.45,time:1.7,heals:.28,dizzy:1.7,bar:34},   // under = how little health he has left when he wants it. dizzy, bar = what spilling it does to him
 quick:.45, heavy:.9, brave:24, shot:2, calm:2.5, calmDown:9, kneel:3,   // these work like Stan's
};
const HALLWAY={id:'monitor',name:'The Hall Monitor',col:'#ff9a3d',size:1.15};   // his name bar. The name and size change every round
const roundsWon=()=>SAVE.flags.monitorWins??Math.min(1,SAVE.flags.monitorBeaten||0);   // an older save that beat him before there were rounds starts at round 2
// the Super Plunger: the first one is a new weapon, the second one makes it a +1
const PLUNGER=MELEE.plunger,PLUNGER1={...PLUNGER,...PLUNGER.plus,heavy:{...PLUNGER.heavy,...PLUNGER.plus.heavy},isPlus:true};
const plungerNow=()=>{MELEE.plunger=SAVE.flags.plungerPlus?PLUNGER1:PLUNGER;};
function getPlunger(wait){
 const second=P.owned.melee.includes('plunger');let back=0;if(second){const lv=weaponLv('plunger');SAVE.flags.plungerPlus=1;SAVE.flags['weapon plunger']=lv;if(!raiseWeapon('plunger')){back=weaponPrice('plunger',WEAPONUP.most-1);P.goo+=back;}}else P.owned.melee.push('plunger');
 plungerNow();P.melee='plunger';const t=tadaWeapon('melee','plunger');tadaSoon({...t,...(second?{top:'Two plungers! Upgraded!',text:back?`Slurps more health back. It was already +${WEAPONUP.most}, so you get ${back} goo too.`:'Hits harder and slurps more health back.'}:{}),wait});
}
const INV={bye:null,wait:MONITOR.first,on:null,tweet:0,tw:0,n:0,deaths:0};
const theMonitor=()=>enemies.find(e=>e.champ===HALLWAY&&!e.dead);
const hunted=()=>!!INV.on&&!INV.on.dead;    // other groups stay out of it while he's around: see roomFor in monsters.js
const between=([a,b])=>a+Math.random()*(b-a);

/* ---------- when he comes ---------- */
function updInvader(dt){
 INV.tw-=dt;plungerNow();updBye(dt);
 const e=theMonitor(),R=MONITOR.rounds[roundsWon()];
 if(!R){INV.on=null;return;}   // three times is enough
 if(!e){
  if(INV.on){INV.wait=between(INV.on.dead?MONITOR.won:SAVE.deaths>INV.deaths?MONITOR.again:MONITOR.sooner);INV.on=null;}   // beaten, or he got Eli, or Eli went to a campfire
  const calm=eliLevel()>=R.from&&!INV.bye&&!B.active&&!inArena(P)&&!noteAt&&!CAMPS.some(c=>Math.hypot(c.x-P.x,c.y-P.y)<420);
  if(calm)INV.wait-=dt;
  if(INV.wait<=0&&calm&&chasersNow<1&&P.hp>P.maxHp*MONITOR.mercy&&!bossFight()&&!KIT.rooms.some(r=>inRoom(P,r))&&!champsLeft().some(c=>Math.hypot(c.x-P.x,c.y-P.y)<1000)&&!monitorComes())INV.wait=4;
  return;
 }
 // another boss woke up, or Eli went into the gym: not his problem
 if(B.active||inArena(P)||enemies.some(o=>o!==e&&o.brain&&!o.dead&&o.state!=='idle'&&o.state!=='home')){monitorLeaves(e);return;}
 const d=Math.hypot(e.x-P.x,e.y-P.y);
 INV.tweet-=dt;if(!e.seen&&inView(e))INV.tw=Math.min(INV.tw,.2);else if(!inView(e)&&INV.tweet<=0)whistle();
 if(!e.seen&&onScreen(e.x,e.y,-60)&&clearLine(e.x,e.y,P.x,P.y)){e.seen=true;INV.tw=0;e.early=0;e.hail=MONITOR.hail;e.hp0=e.hp;sfx('whistle');say(e.R.name,'"'+(SAVE.flags.monitorWon?e.R.back:e.R.hello)+'"');float(e.x,e.y-62,'TWEEEET!',HALLWAY.col,1.3);e.cd=Math.max(e.cd,.6);}
 // stuck behind something, or left behind: he takes another way
 e.lost=d>400&&!(e.early>0)?(e.lost||0)+dt:0;
 if(e.lost>13){e.lost=0;e.tries=(e.tries||0)+1;const s=e.tries<4&&monitorSpot();if(s){e.x=s.x;e.y=s.y;}else monitorLeaves(e);}
}
// a spot out of sight that he can really walk here from
function monitorSpot(){
 spreadFlow();const can=[];
 for(const k of flow.keys()){const[a,b]=k.split(',').map(Number),x=(a+.5)*CELL,y=(b+.5)*CELL,d=Math.hypot(x-P.x,y-P.y);
  if(d>MONITOR.from&&d<MONITOR.far&&!onScreen(x,y,40)&&openCell(a,b)&&!enemies.some(o=>!o.dead&&Math.hypot(o.x-x,o.y-y)<120))can.push({x,y});}
 return can[Math.floor(Math.random()*can.length)];
}
// every whistle is louder and bigger than the one before, and Eli looks up
function whistle(){const n=Math.min(1,INV.n++/(MONITOR.whistles-1));INV.tweet=MONITOR.gap;INV.tw=1.5;INV.big=n;sfx('whistle',.35+.5*n);}
function monitorComes(){
 const s=monitorSpot();if(!s)return false;
 const lv=eliLevel(),level=Math.max(1,Math.round(clamp(dangerAt(P.x,P.y),lv-MONITOR.levels[0],lv+MONITOR.levels[1]))),e=makeMonster('sham',s.x,s.y),up=level-1,S=ETYPES.sham,R=MONITOR.rounds[roundsWon()];
 HALLWAY.name=R.name;HALLWAY.size=R.size;
 e.level=level;e.hp=e.maxHp=Math.round(S.hp*bossTough(level)*R.hp);e.dmg=Math.min(S.dmg*(1+MONITOR.dmgPerLevel*up)*R.dmg,P.maxHp*MONITOR.most);
 Object.assign(e,{R,champ:HALLWAY,brain:{...MONITORBRAIN,balance:R.bar},stats:{...S,see:9999},goo:upgradeCost()*R.goo,state:'chase',cd:.6,met:true,bal:0,balT:-9,move:'',last:'',rolls:MONITOR.rolls,puff:0,early:MONITOR.whistles*MONITOR.gap,juice:MONITOR.juice.boxes,way:1,lift:0});
 enemies.push(e);INV.on=e;INV.n=0;whistle();INV.deaths=SAVE.deaths;
 if(!SAVE.flags.monitorHeard){SAVE.flags.monitorHeard=1;float(P.x,P.y-96,'Did somebody just whistle?','#fff',2.4);}
 return true;
}
function monitorLeaves(e){e.dead=true;e.goo=0;INV.on=null;INV.tw=0;INV.wait=between(MONITOR.sooner);poof(e.x,e.y-10,HALLWAY.col,12);}
const MONITORBRAIN={upd:updMonitor,hit:monitorHit,hurt(e){if(e.state==='chase'&&!(e.flee>0))e.flee=MONITOR.react;},floor:drawMonitorFloor,pose:poseMonitor,draw:drawMonitor,reset(){},
 beaten(e){
  const n=roundsWon()+1,last=!!e.R.plunger;SAVE.flags.monitorWins=n;SAVE.flags.monitorWon=0;falls.pop();   // he doesn't go flying, he has something to say
  INV.bye={e:{...e,dead:false,state:'rec',move:'',hp:e.maxHp,flash:0,rolls:2,dizzy:true,spun:false,yank:null,vx:0,vy:0,swT:0,mv:0},t:0,at:last?FELLED.time-.2:.7,lines:e.R.bye.slice(),x0:e.x,y0:e.y,last};
  if(!last)say('You beat him! Round '+n+' of '+MONITOR.rounds.length);
  else{felled(1,e.R.name);
   INV.bye.drop=INV.bye.e.empty=true;getPlunger(FELLED.time+4.2);}
  saveGame();
 }};

/* ---------- when he loses: he catches his breath, says something and rolls off ---------- */
const BYE={line:2,run:1};   // seconds for each line, and for the way out
function updBye(dt){
 const b=INV.bye;if(!b)return;const e=b.e;b.t+=dt;byeShow.x=bubbleShow.x=e.x;byeShow.y=bubbleShow.y=e.y;byeShow.sortY=e.y+14;const q=b.t-b.at-BYE.line*b.lines.length;
 if(q<0)return;
 if(!b.dir){ // away from Eli, where there's room
  let best=-1e9;const m=Math.atan2(e.y-P.y,e.x-P.x);for(let i=0;i<12;i++){const a=m+i/12*6.283,v=Math.cos(a-m)+(clearLine(e.x,e.y,e.x+Math.cos(a)*260,e.y+Math.sin(a)*260)?3:0);if(v>best){best=v;b.dir={x:Math.cos(a),y:Math.sin(a)};}}
  e.dizzy=false;e.dir=b.dir;}
 e.state='roll';e.move='';e.t0=.34;e.t=.34-(q%.34);e.x+=b.dir.x*330*dt;e.y+=b.dir.y*330*dt;collide(e);if(Math.random()<dt*25)dust(e.x,e.y+11,1);
 if(q>BYE.run){poof(e.x,e.y-10,HALLWAY.col,14);b.gone=true;if(!b.drop||tada||!tadaNext)INV.bye=null;}
}
const byeShow=live({x:0,y:0,w:200,h:240,draw(){const b=INV.bye;if(!b||b.gone)return;const e=b.e,k=e.R.size,lx=P.x-e.x,ly=P.y-e.y,d=Math.hypot(lx,ly)||1;
 oval(e.x,e.y+16*k,15*k,5*k,'rgba(10,0,25,.3)');ctx.save();ctx.translate(e.x,e.y);ctx.scale(k,k);ctx.translate(-e.x,-e.y);drawMonitor(e,c=>c,lx/d,Math.max(.2,ly/d));ctx.restore();}});
const bubbleShow=live({x:0,y:0,w:1600,h:1200,z:'over',draw(){const b=INV.bye;if(!b)return;
 if(b.drop){const y=b.y0+18-Math.abs(Math.cos(Math.min(1,b.t/.6)*4.7))*26*Math.max(0,1-b.t/.6);oval(b.x0+34,b.y0+20,13,4,'rgba(10,0,25,.3)');drawMelee('plunger',b.x0+34,y-34,1.571,0,1.2);if(Math.sin(T*5)>.4)star(b.x0+42,b.y0-14,5,'#fff',T);}
 const n=Math.floor((b.t-b.at)/BYE.line);if(b.t>b.at&&b.lines[n]&&!b.gone)sayBubble(b.e.x,b.e.y-56*b.e.R.size,b.lines[n],(b.t-b.at)%BYE.line);}});
// a speech bubble. x,y = the tip. It stays on the screen, and the words stay big enough on a phone
function sayBubble(x,y,txt,t){
 const z=1/zoom,s=16*z,p=popIn(t,0,.25);if(p<=0)return;ctx.save();ctx.font=`800 ${s}px Nunito,sans-serif`;
 const w=ctx.measureText(txt).width+22*z,h=31*z,l=camX+w/2+8*z,rt=camX+W*z-w/2-8*z,cx=l<rt?clamp(x,l,rt):camX+W*z/2,cy=Math.max(y-h/2-9*z,camY+(banner.t>0?bannerY()+58:40)*z);
 ctx.translate(cx,cy);ctx.scale(p,p);ctx.lineJoin='round';
 rr(ctx,-w/2,-h/2,w,h,11*z);ctx.lineWidth=5*z;ctx.strokeStyle=OUT;ctx.stroke();const tx=clamp(x-cx,-w/2+16*z,w/2-16*z);
 ctx.beginPath();ctx.moveTo(tx-7*z,h/2-2*z);ctx.lineTo(tx,h/2+10*z);ctx.lineTo(tx+7*z,h/2-2*z);ctx.closePath();ctx.stroke();ctx.fillStyle='#fff';ctx.fill();rr(ctx,-w/2,-h/2,w,h,11*z);ctx.fill();
 ctx.textAlign='center';ctx.fillStyle=OUT;ctx.fillText(txt,0,s*.34);ctx.restore();
}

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
 if(e.bal>=e.R.bar){Object.assign(e,{bal:e.R.bar,yank:null,state:'kneel',t:MONITOR.kneel,move:'',dizzy:false,flee:0});shake=Math.max(shake,9);slow=Math.max(slow,.35);dust(e.x,e.y+16,12,120);}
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
 const M=MONITOR;e.alert=6;if(e.early>0){e.early-=dt;return;}
 if(e.hail>0){e.hail-=dt;faceEli(e,m,9);if(e.hp<e.hp0)e.hail=0;return;}   // hello first
 if(e.swT>0)e.swT-=dt;
 if(e.rolls<M.rolls){e.puff+=dt;if(e.puff>=M.rollBack){e.puff=0;e.rolls++;}}
 if(T-e.balT>M.calm&&e.state!=='kneel')e.bal=Math.max(0,e.bal-M.calmDown*dt);
 if(e.state==='chase'){
  const see=clearLine(e.x,e.y,P.x,P.y);
  // he watches what Eli does
  if(e.flee>0){e.flee-=dt;if(e.flee<=0&&e.rolls>0){monitorRoll(e,m);return;}}
  if(P.charging&&P.charge>.2&&m.d<130){if(!e.guess){e.guess=Math.random()<M.spots?1:2;if(e.guess===1&&e.rolls>0){monitorRoll(e,m);return;}}}else if(!P.charging)e.guess=0;
  if(e.juice>0&&e.hp<e.maxHp*M.juice.under&&see){if(m.d<165&&e.rolls>0){monitorRoll(e,m,true);return;}if(m.d>120){monitorStart(e,m,'drink');return;}}
  if(e.cd<=0&&e.seen&&see&&inView(e)){
   const far=e.R.plunger&&m.d>150&&m.d<M.yank.from&&e.last!=='yank'&&Math.random()<.6,k=far?'yank':m.d<M.swipe.from?'swipe':P.healT>0&&m.d<M.poke.from?'poke':m.d<M.poke.from&&(e.last!=='poke'||m.d<200&&Math.random()<.4)?'poke':m.d<M.slips.from?'slips':'';
   if(k){e.more=e.R.pokes-1;monitorStart(e,m,k);return;}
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
   if(++e.again<e.R.swipes){e.t=e.t0=e.again>1?K.third:K.next;e.side*=-1;}else monitorRest(e,K.rest);
  }else if(e.move==='yank'){
   e.state='yank';e.t=9;e.yank={x:e.x+e.dir.x*30,y:e.y+e.dir.y*30,go:30,got:false,stuck:false};e.sqv=(e.sqv||0)+7;
  }else if(e.move==='poke'){
   e.state='roll';e.t=e.t0=K.air;e.away=true;e.px0=e.x;e.py0=e.y;e.vx=e.vy=0;dust(e.x,e.y+11,6);
  }else{
   const a=Math.atan2(e.dir.y,e.dir.x);e.swT=.2;
   for(const o of slipFan(e))bullets.push({x:e.x+Math.cos(a)*20,y:e.y-4+Math.sin(a)*20,vx:Math.cos(a+o*K.fan)*K.speed,vy:Math.sin(a+o*K.fan)*K.speed,life:K.life,dmg:e.dmg*K.power,r:8,col:'#ff9ad1',mine:false,slip:Math.random()*6});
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
 else if(e.state==='yank')updYank(e,m,dt);
 else if(e.state==='spin'){
  if(e.t<=0){e.swT=.24;shake=Math.max(shake,5);dust(e.x,e.y+10,10,140);if(m.d<M.poke.size+P.r*.4)monitorHurts(e,M.poke.power);if(m.d<e.r+P.r)push(m.ux,m.uy,26);
   if(e.more>0&&phase==='play'){e.more--;monitorStart(e,m,'poke');e.t=e.t0=M.poke.next;}   // round 2 and up: once more!
   else{monitorRest(e,M.poke.rest);}e.spun=true;}
 }
 else if(e.state==='kneel'){if(e.t<=0){e.bal=0;monitorRest(e,.4);}}
 else if(e.state==='rec'){if(e.yank)e.dir={x:(e.yank.x-e.x)/(Math.hypot(e.yank.x-e.x,e.yank.y-e.y)||1),y:(e.yank.y-e.y)/(Math.hypot(e.yank.x-e.x,e.yank.y-e.y)||1)};if(e.t<=0){e.state='chase';e.dizzy=e.spun=false;e.yank=null;}}
}
const slipFan=e=>Array.from({length:e.R.slips},(_,i)=>i-(e.R.slips-1)/2);
// the plunger flies out on its rope. If it gets Eli, he comes along
function updYank(e,m,dt){
 const M=MONITOR.yank,y=e.yank;
 if(y.got){ // reel him in
  const d=Math.min(M.pull*dt,Math.max(0,m.d-M.close));P.x-=m.ux*d;P.y-=m.uy*d;collide(P);y.x=P.x;y.y=P.y-6;y.t+=dt;
  if(m.d<=M.close+4||y.t>.8||phase!=='play'){e.yank=null;if(phase==='play')monitorStart(e,m,'swipe');else monitorRest(e,1);}
  return;}
 const step=M.speed*dt;y.go+=step;y.x+=e.dir.x*step;y.y+=e.dir.y*step;
 if(Math.hypot(y.x-P.x,y.y-P.y)<P.r+M.wide*.6&&!y.miss){const hp=P.hp;monitorHurts(e,M.power);if(P.hp<hp){y.got=true;y.t=0;P.kx=P.ky=0;float(P.x,P.y-50,'SHLUP!','#ff9ab0',1.1);return;}y.miss=true;}
 if(y.go>=M.reach||blocked(y.x,y.y)){y.stuck=true;dust(y.x,y.y,8,90);shake=Math.max(shake,4);monitorRest(e,M.stuck);}   // stuck to the ground
}
function monitorHurts(e,power){
 const hp=P.hp;hurtEli(e.dmg*power,e);
 if(P.hp<hp&&e.R.plunger&&e.hp>0){const n=Math.min(e.maxHp-e.hp,Math.round(e.maxHp*MONITOR.slurp));if(n>0){e.hp+=n;float(e.x,e.y-76,'slurp +'+n,'#ff9ab0',1.1);}}
 if(phase==='dead'||phase==='crawl'){SAVE.flags.monitorWon=1;saveGame();float(e.x,e.y-70,'Tardy!',HALLWAY.col,2);}
}

/* ---------- how it looks ---------- */
function drawMonitorFloor(e){
 const p=e.state==='wind'?clamp(1-e.t/e.t0,0,1):1,a=Math.atan2(e.dir.y,e.dir.x),M=MONITOR;
 if(e.move==='swipe'&&e.state==='wind'){
  const w=M.swipe.wide,slice=r=>{ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.arc(e.x,e.y,r,a-w,a+w);ctx.closePath();};
  slice(M.swipe.reach);ctx.fillStyle=hitRed(.14);ctx.fill();ctx.strokeStyle=hitRed(.85);ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.stroke();ctx.setLineDash([]);slice(M.swipe.reach*p);ctx.fillStyle=hitRed(.24);ctx.fill();
 }else if(e.move==='poke'&&(e.state==='wind'||e.state==='roll'||e.state==='spin'))redRing(e.state==='spin'?e.x:e.tx,e.state==='spin'?e.y:e.ty,M.poke.size,e.state==='wind'?p*.5:e.state==='roll'?.5+.5*(1-e.t/e.t0):1);
 else if(e.move==='slips'&&e.state==='wind'){
  ctx.strokeStyle=hitRed(.35+p*.5);ctx.lineWidth=4;ctx.setLineDash([14,10]);ctx.lineDashOffset=-T*90;
  for(const o of slipFan(e)){const q=a+o*M.slips.fan;ctx.beginPath();ctx.moveTo(e.x+Math.cos(q)*26,e.y+Math.sin(q)*26);ctx.lineTo(e.x+Math.cos(q)*430,e.y+Math.sin(q)*430);ctx.stroke();}ctx.setLineDash([]);
 }else if(e.move==='yank'&&e.state==='wind'){ // the lane the plunger flies through
  ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);const Y=M.yank,h=Y.wide;ctx.fillStyle=hitRed(.14);ctx.fillRect(18,-h,Y.reach,h*2);ctx.strokeStyle=hitRed(.85);ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.strokeRect(18,-h,Y.reach,h*2);ctx.setLineDash([]);ctx.fillStyle=hitRed(.24);ctx.fillRect(18,-h,Y.reach*p,h*2);ctx.restore();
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
function monitorCap(C,lx,ly,R){
 ctx.beginPath();ctx.moveTo(-11.5,-24);ctx.bezierCurveTo(-13,-37,13,-37,11.5,-24);ctx.closePath();inked(C(R.cap),2.2);
 ctx.beginPath();ctx.rect(-11.6,-26.5,23.2,4);ctx.fillStyle=C(R.sash);ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle=OUT;ctx.stroke();
 if(ly>-.5){ctx.beginPath();ctx.ellipse(lx*7,-22+ly*1.5,10,3.4,lx*.12,0,6.283);inked(C(R.brim),2);circle(lx*5,-30,2.6,C(GOLD));}
}
function drawMonitor(e,C,lx,ly){
 const wind=e.state==='wind',drink=wind&&e.move==='drink',down=e.state==='kneel',rest=e.state==='rec'||down,R=e.R,won=MONITOR.rounds.indexOf(R),rope=e.yank,wk=e.wk||0,mv=e.mv||0;
 if(e.state==='roll'){ // a ball of sash and elbows
  ctx.save();ctx.translate(e.x,e.y-2-Math.sin(clamp(1-e.t/e.t0,0,1)*Math.PI)*8);ctx.rotate((e.dir.x<0?-1:1)*(1-e.t/e.t0)*6.283);
  ctx.beginPath();ctx.arc(0,0,14,0,6.283);inked(C('#f1ecff'),2.4);ctx.save();ctx.beginPath();ctx.arc(0,0,12.6,0,6.283);ctx.clip();ctx.fillStyle=C('#3a3560');ctx.fillRect(-14,5,28,12);ctx.rotate(-.7);ctx.fillStyle=C(R.sash);ctx.fillRect(-16,-4,32,7);ctx.restore();
  ctx.beginPath();ctx.arc(6,-7,7.5,0,6.283);inked(C('#a99bd0'),2);ctx.beginPath();ctx.arc(7,-10,7,3.3,6.4);ctx.closePath();inked(C(R.cap),2);ctx.restore();return;
 }
 if((wind&&!drink)||e.state==='spin'||rope){lx=e.dir.x;ly=e.dir.y;}
 const bob=-Math.abs(Math.sin(wk))*2.6*mv+Math.sin(T*2.6)*.7*(1-mv)+(rest?2:0),skin=C(wind&&!drink?'#d98a9c':'#a99bd0'),skinD=C(wind&&!drink?'#b0607a':'#8576b3'),s=lx>=0?1:-1,face=Math.atan2(ly,lx);
 // where the pencil points: over his shoulder, pulled back, or all the way around
 const sw=e.swT>0?1-e.swT/(e.spun?.24:.2):-1,w=MONITOR.swipe.wide;let pa=-1.571+s*.5,out=0;
 if(sw>=0){out=1;pa=e.spun?face+sw*6.283:face+(e.again%2?1:-1)*(e.side||1)*(-w+2*w*sw);if(e.last==='slips'){pa=face;}}
 else if(wind&&!drink){out=clamp((e.t0-e.t)/.2,0,1);pa=pa+turn(pa,e.move==='swipe'?face-(e.side||1)*w*1.15:face-s*2.2)*out;}
 else if(rest){pa=1.571-s*.9;out=.4;}
 const hx=s*14*(1-out)+Math.cos(pa)*(13+7*Math.max(0,sw>=0?1:0))*out,hy=2+Math.sin(pa)*9*out,behind=Math.sin(pa)<-.15;
 ctx.save();ctx.translate(e.x,e.y);
 if(R.cape){const f=Math.sin(T*5+wk)*2.5;ctx.beginPath();ctx.moveTo(-9,-9);ctx.lineTo(9,-9);ctx.quadraticCurveTo(15-lx*4,4,13-lx*9+f,17);ctx.quadraticCurveTo(-lx*8,13+Math.abs(f)*.6,-13-lx*9+f,17);ctx.quadraticCurveTo(-15-lx*4,4,-9,-9);ctx.closePath();inked(C(R.cape),2.2);}   // round 3 wears a cape
 for(const o of[-1,1]){const ph=wk+(o>0?Math.PI:0),x=o*5+lx*Math.sin(ph)*6*mv,y=15+ly*Math.sin(ph)*3*mv-Math.max(0,Math.cos(ph))*4*mv;   // long legs, white sneakers
  ctx.lineCap='round';ctx.beginPath();ctx.moveTo(o*4,4+bob);ctx.lineTo(x,y-2);ctx.strokeStyle=OUT;ctx.lineWidth=9;ctx.stroke();ctx.strokeStyle=C('#3a3560');ctx.lineWidth=5.4;ctx.stroke();ctx.beginPath();ctx.ellipse(x+lx*2,y,6,3.4,0,0,6.283);inked(C('#fff'),1.9);}
 ctx.translate(0,bob);
 const arm=(x0,x1,y1)=>{ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x0,-4);ctx.quadraticCurveTo((x0+x1)/2+s*2,(y1-4)/2+5,x1,y1);ctx.strokeStyle=OUT;ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle=skin;ctx.lineWidth=4.4;ctx.stroke();circle(x1,y1,3.6,skin);ctx.lineWidth=1.8;ctx.strokeStyle=OUT;ctx.beginPath();ctx.arc(x1,y1,3.6,0,6.283);ctx.stroke();};
 const tool=()=>{if(e.empty){arm(s*8,s*12,7);return;}if(rope){arm(s*8,lx*17,1+ly*8+(rope.stuck?Math.sin(T*22)*1.6:0));return;}if(R.plunger)drawMelee('plunger',hx,hy,pa,0,1.25);else drawPencil(hx,hy,pa,C);arm(s*8,hx,hy);};
 if(behind)tool();
 // white shirt, orange sash, a badge he made himself
 rr(ctx,-10,-9,20,18,6);inked(C('#f1ecff'),2.4);
 ctx.save();rr(ctx,-9,-8,18,16,5);ctx.clip();ctx.beginPath();if(ly>-.5){ctx.moveTo(-11,-10);ctx.lineTo(-4,-10);ctx.lineTo(11,5);ctx.lineTo(11,12);}else{ctx.moveTo(11,-10);ctx.lineTo(4,-10);ctx.lineTo(-11,5);ctx.lineTo(-11,12);}ctx.closePath();ctx.fillStyle=C(R.sash);ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle=C(R.edge);ctx.stroke();ctx.restore();
 if(ly>-.5)for(let i=0;i<=won;i++)star(-1+lx*2+(i-won/2)*6.4,-3+(i-won/2)*4.4,won?3.4:4,C(won===2?'#fff':GOLD),.3);   // one star for every round
 if(won&&ly>-.5)for(const o of[-1,1]){ctx.beginPath();ctx.ellipse(o*10,-7.5,4.4,2.4,0,0,6.283);inked(C(GOLD),1.6);}   // shoulder pads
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
 monitorCap(C,lx,ly,R);
 if(won&&ly>-.5){ctx.save();ctx.translate(-6+lx*3,-12);ctx.rotate(.5);rr(ctx,-4,-1.6,8,3.2,1.4);inked(C('#ffd9b0'),1.2);ctx.restore();}   // a bandage from last time
 if(ly>-.5&&!drink){ctx.strokeStyle=C('#e84a4a');ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-5,-8);ctx.quadraticCurveTo(lx*2,-1,5,-8);ctx.stroke();circle(lx*2,-2.6,2.5,C('#c9cdd6'));}   // the whistle
 if(!behind)tool();
 // out of rolls: he's sweating
 if(!e.gone&&e.rolls<1)for(let i=0;i<3;i++){const q=(T*1.5+i/3)%1;ctx.globalAlpha=1-q;oval((i-1)*13,-32-q*9+Math.abs(i-1)*5,2,3,'#7fd8ff');}ctx.globalAlpha=1;
 if(sw>=0&&e.last!=='slips'){const r0=e.spun?0:face-w,r1=e.spun?6.283:face+w,R=e.spun?MONITOR.poke.size:MONITOR.swipe.reach;ctx.globalAlpha=(1-sw)*.6;ctx.fillStyle='#fff4d6';ctx.beginPath();ctx.arc(0,0,R/HALLWAY.size,r0,r1);ctx.arc(0,0,R*.62/HALLWAY.size,r1,r0,true);ctx.closePath();ctx.fill();ctx.globalAlpha=1;}
 ctx.restore();
 if(rope&&!e.gone){ // the rope and the flying plunger
  const x0=e.x+lx*17,y0=e.y+2+ly*8,a=Math.atan2(rope.y-y0,rope.x-x0),sag=rope.stuck?Math.sin(T*22)*3:8;
  for(const[w,c]of[[5.5,OUT],[2.6,'#f3e2b8']]){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo((x0+rope.x)/2,(y0+rope.y)/2+sag,rope.x-Math.cos(a)*30,rope.y-Math.sin(a)*30);ctx.stroke();}
  drawMelee('plunger',rope.x-Math.cos(a)*32,rope.y-Math.sin(a)*32,a,0,1);
 }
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
 const k=INV.tw/1.5,big=INV.big||0,word=big<.4?'tweet?':big<.9?'tweeeet!':'TWEEEEEET!',x0=(P.x-camX)*zoom,y0=(P.y-camY)*zoom,a=Math.atan2((e.y-P.y),(e.x-P.x)),c=Math.cos(a),s=Math.sin(a),mx=(W<600?74:110)*(1+big*.5),my=(H<500?60:110)*(1+big*.5);
 const q=Math.min(c>0?(W-mx-x0)/c:c<0?(mx-x0)/c:1e9,s>0?(H-my-y0)/s:s<0?(my-y0)/s:1e9);
 const x=x0+c*q;let y=y0+s*q;if(x-mx<hudBox.x+hudBox.w)y=Math.max(y,hudBox.y+hudBox.h+60);   // not under the health panel
 ctx.save();ctx.translate(x+Math.sin(T*55)*2*k,y);ctx.rotate(Math.sin(T*6)*.04-.06);ctx.scale(.75+big*.75,.75+big*.75);ctx.globalAlpha=clamp(Math.min(k*3,(1-k)*8),0,1);
 ctx.font=`${W<600?22:30}px 'Luckiest Guy',Impact,sans-serif`;ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=7;ctx.strokeStyle=OUT;ctx.strokeText(word,0,0);ctx.fillStyle=HALLWAY.col;ctx.fillText(word,0,0);ctx.restore();
 if(!e.seen){ctx.save();ctx.translate(x0,y0);ctx.scale(zoom,zoom);bang(0,-56-Math.abs(Math.sin(T*9))*5,38);ctx.restore();}   // Eli heard it
}

/* ================================================================
   BADGES: what makes one Eli fight differently from another.
   Every badge is good at one thing and has no downside: the limit is how many he can wear. That's two,
   or three once he finds the sash (sash.js). He swaps them at any campfire. They never stack and never level up.
   Each badge is held by a tough monster with a name (CHAMPS). Beat it and the badge is his for good.
   Want to change one? The numbers are right here. Want a new one? Add it to BADGES, give it a
   champ, and ask wears('its name') wherever it should change the rules.
   ================================================================ */
const BADGES={
 slippery:{name:'Slippery',col:'#7fd8ff',good:'About 1 in 4 attacks slide right off you and miss',
  chance:.25, slide:22, time:.4},                  // chance = how often an attack misses. slide = how far he slips aside. time = how long the slip shows
 big:     {name:'Big Swing',col:'#ffb347',good:'Heavy hits stop any attack, even a charge',
  dizzy:1.1, glordRest:9},           // glordRest = Glord can only be stopped once in this many seconds
 bowling: {name:'Bowling',col:'#b6ff3b',good:'Monsters you knock away hurt the ones they bump into',
  bump:.7, shove:1.5},                             // bump = how much of your hit the next monster takes
 trick:   {name:'Trick Shot',col:'#ff9ad1',good:'Shoot a monster while it winds up and it gets dizzy',
  dizzy:1.4, bar:16, glordRest:9},          // bar = a boss can't be stopped, but his balance bar fills this much
 last:    {name:'Last Kid Standing',col:'#ff6b6b',good:'Nearly out of health, you hit much harder',
  low:.3, hit:1.8},                                // low = how little health he needs to have left. hit = how much harder
 cats:    {name:'Cat Pack',col:'#ffa94d',good:'Your cats fight hard beside you, even against bosses',
  every:2.4, dmg:2.2, run:3, hold:.5, bar:8, far:330},   // every = seconds between pounces. dmg = how much harder than a normal swipe. run = how fast they get there. hold = how long an ordinary monster is stuck. bar = how much a pounce fills the white bar
};
const BADGE_SLOTS=2;                               // and one more with the sash: badgeSlots()
const CHAMPS=[
 {id:'stan', badge:'slippery',type:'sham', name:'Slowpoke Stan',where:'Pine Street',  x:2830,y:1915,hp:10, dmg:1,  size:1.5,room:0},   // the boss of Old Town. His moves are in stan.js
 {id:'mama', badge:'bowling', type:'jelly',name:'Mama Wobble',  where:'Whisper Woods',x:2420,y:-400,hp:6,  dmg:1.5,size:1.5,room:0},   // the boss of Whisper Woods: mama.js
 {id:'rusty',badge:'big',     type:'mow',  name:'Old Rusty',    where:'the wheat field',x:3050,y:3900,hp:4.3,dmg:1.25,size:1.4,room:0},   // the boss of the farms: rusty.js
 {id:'bogey',badge:'trick',type:'sham',name:'Big Bogey',    where:'the mini golf',x:5760,y:3600,hp:7,dmg:1,size:1.5,room:0},   // the boss of Downtown: bogey.js
 {id:'echo', badge:'last', type:'sham', name:'Echo Echo',    where:'the Singing Crystals',x:7840,y:-1235,hp:8.1,dmg:1.25,size:1.5,room:0,clear:950},   // the boss of the Gloomlands: echo.js
 {id:'claw', badge:'cats', type:'sham', name:'Clawdia',      where:'the big beach',x:2370,y:6065,hp:7,dmg:1.25,size:1.5,room:0},   // the boss of Barnacle Bay: clawdia.js
 // the ones who come back. after = what Eli has to have done first (again.js)
 {id:'stan2',badge:'slippery',type:'sham',name:'Wide-Awake Stan',where:'Pine Street',x:2830,y:1915,hp:10,dmg:1,size:1.6,room:0,level:50,after:['stanBeaten','glordBeaten']},
 {id:'mama2', badge:'bowling',type:'jelly',name:'Hungry Mama',where:'Whisper Woods',x:2420,y:-400,hp:6,dmg:1,size:1.5,room:0,level:51,after:['mamaBeaten','glordBeaten']},   // hungry.js
 {id:'rusty2',badge:'big',type:'mow',name:'Turbo Rusty',where:'the wheat field',x:3050,y:3900,hp:4,dmg:1,size:1.4,room:0,level:52,after:['rustyBeaten','glordBeaten']},   // turbo.js
 {id:'bogey2',badge:'trick',type:'sham',name:'Double Bogey',where:'the mini golf',x:5760,y:3600,hp:7,dmg:1,size:1.6,room:0,level:53,after:['bogeyBeaten','glordBeaten']},   // doublebogey.js
 {id:'claw2', badge:'cats',type:'sham',name:'Queen Clawdia',where:'the big beach',x:2370,y:6065,hp:7,dmg:1,size:1.6,room:0,level:54,after:['clawBeaten','glordBeaten']},   // queen.js
 {id:'echo2', badge:'last',type:'sham',name:'Echo Echo Echo',where:'the Singing Crystals',x:7840,y:-1235,hp:8,dmg:1,size:1.5,room:0,level:56,clear:950,after:['echoBeaten','glordBeaten']},   // thirdecho.js
 {id:'krank',type:'golem',name:'Krankor, the Rust Titan',where:'the Fallen City',x:4180,y:9320,hp:1,dmg:1,size:1,room:0,col:'#ff8a3d',level:55,after:['glordBeaten'],quiet:true},   // the boss of the Fallen City. He holds no badge: krankor.js
];
const wears=id=>P.badges.on.includes(id);

/* ---------- the monsters that hold them ---------- */
function makeChamp(c){
 const e=makeMonster(c.type,c.x,c.y),S=ETYPES[c.type];
 e.champ=c;e.hp=e.maxHp=Math.round(S.hp*bossTough(e.level)*c.hp);e.dmg=S.dmg*(1+TUNE.bossPowerPerLevel*(e.level-1))*c.dmg;e.r=Math.round(S.r*c.size);e.goo=TUNE.bossGoo+TUNE.bossGooGrows*(e.level-1);
 e.stats={...S,see:S.see+60,reach:(S.reach||0)*1.3};if(BOSSES[c.id])BOSSES[c.id](e);return e;
}
const BOSSES={stan:makeStan,mama:makeMama,rusty:makeRusty,bogey:makeBogey,echo:makeEcho,claw:makeClaw,stan2:makeWide,mama2:makeHungry,rusty2:makeTurbo,bogey2:makeDouble,claw2:makeQueen,echo2:makeThird,krank:makeKrank};   // the ones with their own fight
const champsLeft=()=>CHAMPS.filter(c=>c.after&&!c.after.every(k=>SAVE.flags[k])?false:BOSSES[c.id]?!SAVE.flags[c.id+'Beaten']:!P.badges.own.includes(c.badge));   // a boss who got new moves comes back once in older saved games
// a tough monster gets space for a proper fight: only the two closest ordinary monsters stay near it until it's beaten (room sets another number, clear how far away the others have to stay)
function giveRoom(list){
 const gone=new Set();
 for(const c of champsLeft())list.map(e=>[Math.hypot(e.x-c.x,e.y-c.y),e]).filter(q=>q[0]<(c.clear||620)).sort((a,b)=>a[0]-b[0]).slice(c.room??2).forEach(q=>gone.add(q[1]));
 return list.filter(e=>!gone.has(e));
}
function winBadge(c){
 felled(2,c.name);
 const b=BADGES[c.badge];if(BOSSES[c.id])SAVE.flags[c.id+'Beaten']=1;
 if(P.badges.own.includes(c.badge)){saveGame();return;}
 P.badges.own.push(c.badge);if(P.badges.on.length<badgeSlots())P.badges.on.push(c.badge);
 tadaSoon({...tadaBadge(c.badge),wait:FELLED.time+.2});for(let i=0;i<3;i++)poof(P.x,P.y-20,b.col,12);saveGame();
}
function wearBadge(id){ // tap to wear, tap again to take off. One too many takes the place of the first
 const on=P.badges.on;if(!P.badges.own.includes(id))return;
 if(on.includes(id))on.splice(on.indexOf(id),1);else{on.push(id);while(on.length>badgeSlots())on.shift();}
}
const maxAmmo=()=>gunHolds(P.ranged);   // gun.js

/* ---------- what they do ---------- */
// how hard a swing hits, before it starts
function badgeSwing(){
 return lastKid()?BADGES.last.hit:1;
}
const lastKid=()=>wears('last')&&P.hp<=P.maxHp*BADGES.last.low;
// Slippery: pure luck, no button. Eli slips out of an attack that should have hit him. True if it missed
function slipAway(from){
 const K=BADGES.slippery;if(!wears('slippery')||Math.random()>=K.chance)return false;
 let ux=-P.face.y,uy=P.face.x;if(from){const dx=P.x-from.x,dy=P.y-from.y,d=Math.hypot(dx,dy);if(d>1){ux=-dy/d;uy=dx/d;}}
 if(Math.random()<.5){ux=-ux;uy=-uy;}
 P.safeT=Math.max(P.safeT||0,T+TUNE.hurtTime);   // as long as after a real hit, so standing in fire doesn't roll the dice every frame
 P.slipAt=T;P.slipDir=ux<0?-1:1;push(ux,uy,K.slide);
 texts.push({x:P.x,y:P.y-40,txt:'Miss!',col:K.col,t:1.1,long:true,size:26});
 for(let i=0;i<8;i++){const a=Math.random()*6.283;parts.push({x:P.x,y:P.y+4,vx:Math.cos(a)*130-ux*90,vy:Math.sin(a)*90-uy*90,t:.35,col:i%2?'#fff':K.col,r:3});}
 return true;
}
const slipK=()=>clamp(1-(T-(P.slipAt??-9))/BADGES.slippery.time,0,1);   // 1 = just slipped, 0 = standing again
// a heavy hit with Big Swing stops whatever the monster was doing
const BUSY={wind:1,rwind:1,rdash:1,sweep:1,lunge:1,charge:1,hop:1};
function bigStop(e){
 if(!wears('big')||!P.swing||!P.swing.heavy||!BUSY[e.state])return false;
 if(e.brain){e.bal+=12;return false;}   // you can't just stop a boss, but it rattles him
 e.state='rec';e.t=.3;e.cd=Math.max(e.cd,1.5);e.stun=BADGES.big.dizzy;shake=Math.max(shake,7);float(e.x,e.y-e.r-34,'STOPPED!',BADGES.big.col,1.2);return true;
}
// Trick Shot: a shot that lands while a monster winds up
function trickShot(e){
 const K=BADGES.trick;if(!wears('trick')||e.stun>0)return;
 if(e===B){
  if(!(B.state==='slamW'||B.state==='chargeW')||B.bigT>T)return;
  B.bigT=T+K.glordRest;B.state='rec';B.t=.4;
 }else if(e.state!=='wind'&&e.state!=='rwind')return;
 else if(e.brain){if(e.trickT>T)return;e.trickT=T+.6;e.bal+=K.bar;e.balT=T;float(e.x,e.y-e.r-96,'Trick shot!',K.col);return;}
 else{e.state='rec';e.t=.3;e.cd=Math.max(e.cd,1.5);}
 e.stun=K.dizzy;shake=Math.max(shake,5);float(e.x,e.y-e.r-34,'TRICK SHOT!',K.col,1.2);
}
function bigStopGlord(){
 if(!wears('big')||!P.swing||!P.swing.heavy||!(B.state==='slamW'||B.state==='chargeW'||B.state==='charge')||B.bigT>T)return;
 B.bigT=T+BADGES.big.glordRest;B.state='rec';B.t=.4;B.stun=BADGES.big.dizzy;shake=12;float(B.x,B.y-B.r-34,'STOPPED!',BADGES.big.col,1.4);
}
// Cat Pack: a cat jumps on whatever Eli hit last. True while the cat is busy with it
function catPounce(c,S,dt){
 const K=BADGES.cats;c.pounceT=(c.pounceT||0)-dt;const e=P.foe;
 if(!wears('cats')||c.post||c.pounceT>0||!e||e.dead||e.away||e.hidden||P.foeT<T-4||Math.hypot(e.x-P.x,e.y-P.y)>K.far)return false;
 const dx=e.x-c.x,dy=e.y-c.y,d=Math.hypot(dx,dy)||1;c.face={x:dx/d,y:dy/d};c.idle=0;c.go=null;c.foe=null;c.state='run';c.walk+=dt*22;
 if(d>e.r+S.r+8){c.x+=dx/d*S.spd*K.run*dt;c.y+=dy/d*S.spd*K.run*dt;return true;}
 c.pounceT=K.every;c.swipeT=.32;c.atk=0;c.state='swipe';poof(e.x,e.y-14,K.col,7);parts.push({x:e.x-dx/d*e.r*.5,y:e.y-14,vx:0,vy:0,t:.22,life:.22,col:K.col,r:S.fat?34:24,pow:true,rot:Math.random()*6});
 const boss=e===B||e.brain;hit(e,S.dmg*K.dmg*(1+.15*(eliLevel()-1)),0,.3,{cat:true,x:c.x,y:c.y});
 if(e.dead)return true;
 // the white bar: cats fill it nearly to the top, and Eli's own hit tips it over
 if(e.brain){if(e.state!=='kneel'&&e.state!=='change'){e.bal=Math.max(e.bal,Math.min(e.brain.balance-1,e.bal+K.bar));e.balT=T;}}
 else if(stanceMax(e)&&!kneeling(e)){e.stance=Math.max(e.stance||0,Math.min(stanceMax(e)-1,(e.stance||0)+K.bar));e.stanceT=T;}
 if(!boss&&e.r>12&&!kneeling(e)){e.stun=Math.max(e.stun||0,K.hold);float(e.x,e.y-e.r-34,'Mrrrow!',K.col,.9);}
 return true;
}
// with Bowling, a hit sends the monster off like a bowling ball if there is somebody to hit behind it
function bowlShove(e,ux,uy,dmg,shove){
 if(!wears('bowling')||e.champ)return shove;
 for(const o of enemies)if(o!==e&&!o.dead){const dx=o.x-e.x,dy=o.y-e.y,d=Math.hypot(dx,dy);if(d<150&&d>0&&(dx*ux+dy*uy)/d>.55){if(e.state!=='wind'&&e.state!=='sweep')shove=Math.max(shove,BADGES.bowling.shove);e.roll={t:.4,dmg:dmg*BADGES.bowling.bump,hit:new Set([e])};break;}}
 return shove;
}
function bump(o,x,y,roll){
 roll.hit.add(o);const dx=o.x-x,dy=o.y-y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
 o.hp-=roll.dmg*(o.armor>0?.3:1);o.flash=.12;o.sqv=(o.sqv||0)+12;if(!o.champ&&o.state!=='wind'){o.vx+=ux*260;o.vy+=uy*260;}
 float(o.x,o.y-o.r-22,'Bonk! '+Math.round(roll.dmg),BADGES.bowling.col);parts.push({x:(o.x+x)/2,y:(o.y+y)/2,vx:0,vy:0,t:.16,life:.16,col:BADGES.bowling.col,r:18,pow:true,rot:Math.random()*6});
 ambush(o,true);if(o.hp<=0&&!o.dead)beat(o,ux,uy,1.6);
}
function updBadges(dt){
 if(lastKid()&&Math.random()<dt*24)parts.push({x:P.x+(Math.random()-.5)*24,y:P.y+4-Math.random()*20,vx:0,vy:-70,t:.4,col:Math.random()<.5?'#ff6b6b':'#ffcf3b',r:3});
 for(const e of [...enemies]){
  if(e.champ&&!e.dead&&!e.met&&e.state!=='idle'&&e.state!=='home'){e.met=true;say(e.champ.name);}
  if(!e.roll)continue;e.roll.t-=dt;if(e.roll.t<=0||e.dead){e.roll=null;continue;}
  for(const o of [...enemies])if(e.roll&&!o.dead&&!e.roll.hit.has(o)&&Math.hypot(o.x-e.x,o.y-e.y)<o.r+e.r+7)bump(o,e.x,e.y,e.roll);
 }
 // beaten monsters fly too, and bowl over whoever they land on
 if(wears('bowling'))for(const f of [...falls]){if(!f.roll)f.roll={dmg:(f.e.lastDmg||12)*BADGES.bowling.bump,hit:new Set()};
  for(const o of [...enemies])if(!o.dead&&!f.roll.hit.has(o)&&Math.hypot(o.x-f.e.x,o.y-f.e.y)<o.r+f.e.r+6)bump(o,f.e.x,f.e.y,f.roll);}
}

/* ---------- how they look ---------- */
function drawBadge(g,id,x,y,r){
 const b=BADGES[id];g.save();g.translate(x,y);g.lineJoin=g.lineCap='round';
 g.beginPath();for(let i=0;i<24;i++){const a=i/24*6.283,q=r*(i%2?.9:1.02);g.lineTo(Math.cos(a)*q,Math.sin(a)*q);}g.closePath();g.fillStyle=b.col;g.fill();g.lineWidth=r*.16;g.strokeStyle=OUT;g.stroke();
 g.strokeStyle=OUT;g.fillStyle=OUT;g.lineWidth=r*.2;g.beginPath();
 if(id==='slippery'){g.moveTo(0,-r*.62);g.bezierCurveTo(r*.18,-r*.25,r*.45,-r*.02,r*.45,r*.2);g.arc(0,r*.2,r*.45,0,3.1416);g.bezierCurveTo(-r*.45,-r*.02,-r*.18,-r*.25,0,-r*.62);g.fill();g.strokeStyle=b.col;g.lineWidth=r*.12;g.beginPath();g.arc(0,r*.2,r*.25,1.8,2.9);g.stroke();}
 else if(id==='big'){g.moveTo(-r*.5,r*.5);g.lineTo(r*.12,-r*.12);g.stroke();g.lineWidth=r*.42;g.beginPath();g.moveTo(r*.1,-r*.1);g.lineTo(r*.42,-r*.42);g.stroke();}
 else if(id==='trick'){g.lineWidth=r*.15;g.arc(0,0,r*.42,0,6.283);g.stroke();for(let i=0;i<4;i++){const a=i*1.571;g.beginPath();g.moveTo(Math.cos(a)*r*.3,Math.sin(a)*r*.3);g.lineTo(Math.cos(a)*r*.68,Math.sin(a)*r*.68);g.stroke();}g.beginPath();g.arc(0,0,r*.13,0,6.283);g.fill();}
 else if(id==='last'){for(const s of[-1,1]){g.moveTo(0,r*.55);g.bezierCurveTo(s*r*.9,-r*.05,s*r*.45,-r*.75,0,-r*.22);}g.fill();g.strokeStyle=b.col;g.lineWidth=r*.13;g.beginPath();g.moveTo(r*.06,-r*.3);g.lineTo(-r*.14,-r*.02);g.lineTo(r*.12,r*.08);g.lineTo(-r*.04,r*.5);g.stroke();}
 else if(id==='cats'){g.ellipse(0,r*.22,r*.32,r*.26,0,0,6.283);g.fill();for(const[a,c]of[[-.42,-.02],[-.16,-.32],[.16,-.32],[.42,-.02]]){g.beginPath();g.ellipse(r*a,r*c,r*.12,r*.16,0,0,6.283);g.fill();}}
 else{g.arc(-r*.08,0,r*.5,0,6.283);g.fill();g.fillStyle=b.col;for(const[a,c]of[[.02,-.24],[-.24,-.16],[-.02,.02]]){g.beginPath();g.arc(r*a,r*c,r*.09,0,6.283);g.fill();}}
 g.restore();
}
function drawChampName(e){
 // see-through when Eli is standing behind it, so he never gets lost in a fight
 if(P.y<e.y-e.r*.4&&P.y>e.y-e.r-95&&Math.abs(P.x-e.x)<85&&!e.faint){e.faint=true;ctx.save();ctx.globalAlpha=.3;drawChampName(e);ctx.restore();e.faint=false;return;}
 if(e.brain){drawBossBars(e);return;}
 const y=e.y-e.r*(e.type==='jelly'?2.5:1)-(e.type==='jelly'?16:46);label(e.champ.name,e.x,y-8,BADGES[e.champ.badge].col,15);
 const w=90;rr(ctx,e.x-w/2-2,y-3,w+4,10,5);ctx.fillStyle=OUT;ctx.fill();rr(ctx,e.x-w/2,y-1,Math.max(3,w*e.hp/e.maxHp),6,3);ctx.fillStyle='#ff5a78';ctx.fill();
 stanceBar(e.x,y+9,w,e);
}

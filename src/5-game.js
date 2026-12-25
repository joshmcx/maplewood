/* ================================================================
   GAME STATE
   ================================================================ */
let phase='title',T=0,shake=0,stop=0,slow=0,deadT=0,winT=0,banner={t:0,txt:'',sub:''};
let enemies=[],bullets=[],lobs=[],parts=[],texts=[],pile=null,doorClosed=false,camX=0,camY=0,camReady=false;
// things that stay the same after Eli gets gooed: what he found and opened
const SAVE={gates:{},chests:{},camps:{0:true},seen:new Uint8Array(SEEN.w*SEEN.h),sights:{},cats:{},flags:{},deaths:0,time:0,clock:.05};
const P={x:0,y:0,r:13,face:{x:1,y:0},hp:100,maxHp:100,st:100,maxSt:100,stWait:0,juice:2,ammo:0,goo:0,
 lvl:{hp:0,st:0,pw:0,dx:0},badges:{own:[],on:[]},melee:'broom',ranged:'none',owned:{melee:['broom'],ranged:['none']},camp:0,
 rollT:0,rollDir:{x:1,y:0},rollEnd:-9,swingT:0,swingDur:.2,swingCd:0,shootCd:0,heavy:false,spin:false,charge:0,charging:false,chargeFull:false,
 combo:0,lastSwing:-9,vx:0,vy:0,kx:0,ky:0,swing:null,wantSwing:0,wantRoll:0,wantJuice:0,held:0,iT:0,healT:0,walk:0,jog:0,jogT:0,air:0,smashT:0,pw:{},load:0,hurtF:0,area:0,perfectUsed:false};
const B={x:6520,y:1200,r:48,hp:650,maxHp:650,state:'rec',t:0,active:false,dead:false,phase2:false,flash:0,stun:0,dir:{x:1,y:0},n:0,touchT:0,spinA:0};

/* ================= DAY AND NIGHT =================
   clock goes from 0 to 1 over a whole day. Sunset starts at .6, it's night from about .76, and the sun is back up at .98. */
function darkness(){const t=SAVE.clock;if(t<.72)return 0;if(t<.79)return (t-.72)/.07*.72;if(t<.92)return .72;if(t<.98)return (.98-t)/.06*.72;return 0;}
const night=()=>darkness()>.4;
// how orange the light is, 0 to 1: a long sunset, and a short, softer sunrise
function sunGlow(){const t=SAVE.clock,up=(a,b)=>clamp((t-a)/(b-a),0,1);return t<.9?(t<.1?.5*(1-up(0,.03)):up(.6,.7)*(1-up(.72,.8))):.5*up(.92,.97);}
let wasNight=false,wasSunset=false;
function updClock(dt){
 SAVE.clock=(SAVE.clock+dt/TUNE.dayLength)%1;
 const s=SAVE.clock>.6&&SAVE.clock<.76;if(s!==wasSunset){wasSunset=s;if(s)say('Sunset','It will be dark soon');}
 const n=night();if(n!==wasNight){wasNight=n;say(n?'Night falls':'Morning!',n?'Monsters hit harder and move faster at night':'The monsters calm down');}
}
const nightK=k=>night()?k:1;

/* ================= LITTLE HELPERS ================= */
function say(txt,sub){banner={t:3,txt,sub:sub||''};}
function float(x,y,txt,col,t){texts.push({x,y,txt,col,t:t||1,long:t>1});}
// a boss pops, and goo flies everywhere
function gooBurst(x,y){for(let i=0;i<34;i++){const a=Math.random()*6.283,s=90+Math.random()*330;parts.push({x,y:y-14,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7-70,t:.5+Math.random()*.6,col:i%4?LIME:'#eaffb0',r:3+Math.random()*5});}}
function addGoo(n,x,y){P.goo+=n;float(x,y-20,'+'+n+' goo',LIME);sfx('goo');}
// Eli's level is 1, plus one for every upgrade he bought. statSum('speed') adds up what all his stats give him of one thing (STATS in 1-tune.js)
const eliLevel=()=>{let n=1;for(const k in STATS)n+=P.lvl[k]||0;return n;},statSum=what=>{let n=0;for(const k in STATS)n+=statAt(k,what,P.lvl[k]||0);return n;};
// what a stat gives at a level, and what the next level adds
const statAt=(k,what,n)=>(STATS[k].gives[what]||0)*n+((STATS[k].grows||{})[what]||0)*n*n,statStep=(k,what)=>statAt(k,what,(P.lvl[k]||0)+1)-statAt(k,what,P.lvl[k]||0);
// how many times a level 1 boss's health a boss of this level has
const bossTough=level=>1+TUNE.bossHealthPerLevel*(level-1)+TUNE.bossHealthCurve*(level-1)*(level-1);
const eliPower=()=>1+statSum('damage'),swingSpeed=()=>1+statSum('speed'),atTop=k=>!STATS[k].noTop&&(P.lvl[k]||0)>=TUNE.maxUpgrade;
const upgradeCost=()=>{const n=eliLevel()-1;return Math.round(TUNE.upgradeCost+TUNE.upgradeCostGrows*n+TUNE.upgradeCostCurve*n*n);};
function stats(){P.maxHp=TUNE.health+statSum('health');P.maxSt=TUNE.stamina+statSum('stamina');}
function refill(){stats();P.crawled=false;P.hp=P.maxHp;P.st=P.maxSt;P.juice=maxJuice();newGoal();juiceFly=null;P.ammo=maxAmmo();}
// stamina can dip below empty. Eli then has to catch his breath before the next swing or roll
function useStamina(n,wait){P.st-=n;P.stWait=Math.max(P.stWait,wait||TUNE.staminaWait);}
// hitting things up close puts shots back in the gun: gun.js
function reload(st){addLoad(st/TUNE.staminaPerAmmo,true);}

/* ================================================================
   ELI: moving, swinging, shooting, rolling, drinking juice
   ================================================================ */
function moveInput(){
 let mx=(K.right?1:0)-(K.left?1:0),my=(K.down?1:0)-(K.up?1:0);
 if(joy&&!slidOff()){const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=Math.hypot(dx,dy);if(d>JDEAD){const k=Math.min(1,(d-JDEAD)/(joy.r-JDEAD));mx=dx/d*k;my=dy/d*k;}}
 const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l;}return {x:mx,y:my,l:Math.min(1,l)};
}
// the nearest monster (or Glord) Eli could be aiming at
function targets(){const t=enemies.filter(e=>!e.dead&&!e.away&&(!B.active||e.minion||inArena(e)));if(B.active&&!B.dead)t.push(B);return t;}
function nearestTarget(maxD,needFront){
 let best=null,bd=maxD;
 for(const e of targets()){const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)-e.r+(inBones(e)?40:0);if(d>bd)continue;   // somebody standing up matters more than a pile of bones
 
  if(needFront&&(dx*P.face.x+dy*P.face.y)/(d+e.r||1)<.2)continue;best=e;bd=d;}
 return best;
}
// a quick shove that fades out: steps into a swing, getting hit. dist is about how far it moves him
function push(dx,dy,dist){P.kx+=dx*dist*12;P.ky+=dy*dist*12;}
// Eli breaks into a jog when he keeps moving for a while and no fight is going on. P.jog glides from 0 (walking) to 1 (jogging)
const afterEli=e=>!e.dead&&e.state!=='idle'&&e.state!=='home'&&e.state!=='search'&&Math.hypot(e.x-P.x,e.y-P.y)<TUNE.jogFoe;
function updJog(dt,push){   // push = how far the stick is pushed. A light push stays a walk
 const free=!P.swing&&P.swingT<=0&&!P.charging&&A.gunT<=0&&!(B.active&&!B.dead)&&!enemies.some(afterEli);
 if(!free)P.jogT=0;else P.jogT=push>.85?Math.min(TUNE.jogAfter+.5,P.jogT+dt):Math.max(0,P.jogT-dt*6);   // turning around for a moment doesn't stop him
 const on=P.jogT>TUNE.jogAfter;P.jog=toward(P.jog,on?1:0,on?3.5:push>.1&&!P.swing?4:14,dt);if(P.jog<.01&&!on)P.jog=0;
}
function updEli(dt){
 const M=MELEE[P.melee],inp=moveInput();
 P.iT=Math.max(0,P.iT-dt);P.swingCd-=dt;P.shootCd-=dt;addLoad(dt/TUNE.ammoEvery);P.hurtF=Math.max(0,P.hurtF-dt*1.5);
 // stamina comes back once a swing or roll is over, but not while Eli is charging up a heavy hit
 P.stWait-=dt;if(P.stWait<=0&&!(P.charging&&P.charge>.1))P.st=Math.min(P.maxSt,P.st+TUNE.staminaRefill*(1+statSum('refill'))*Math.min(dt,-P.stWait));
 // shoves fade out
 if(P.kx||P.ky){P.x+=P.kx*dt;P.y+=P.ky*dt;const k=Math.exp(-12*dt);P.kx*=k;P.ky*=k;if(Math.hypot(P.kx,P.ky)<4)P.kx=P.ky=0;collide(P);}
 // a button pressed a moment too early is remembered
 P.wantSwing-=dt;P.wantRoll-=dt;
 if(act.swing){P.wantSwing=TUNE.swingBuffer;if(P.st<=0)A.noSt=.3;}
 if(act.roll){P.wantRoll=TUNE.swingBuffer;if(P.st<=0)A.noSt=.3;}

 // drinking juice: Eli stands still for a moment
 if(P.healT>0){dt=Math.min(dt,P.healT);P.healT-=dt;P.vx=P.vy=0;P.hp=Math.min(P.maxHp,P.hp+P.maxHp*TUNE.juiceHeal*dt/TUNE.juiceTime);return;}
 P.wantJuice-=dt;if(act.juice)P.wantJuice=TUNE.rollTime+.05;   // pressing Heal in the middle of a roll counts too
 if(P.wantJuice>0&&(P.juice<=0||P.hp>=P.maxHp)){P.wantJuice=0;float(P.x,P.y-40,P.juice<=0?'No juice left!':'Health is full','#ff9ab0',1.1);}   // say why nothing happens
 if(P.wantJuice>0&&P.rollT<=0){P.wantJuice=0;P.juice--;P.healT=TUNE.juiceTime;P.jog=P.jogT=0;P.charging=false;P.charge=0;P.swing=null;P.swingT=0;return;}

 // rolling: a fast push-off that slows down at the end
 if(P.rollT>0){
  const sp=TUNE.rollSpeed*(1+TUNE.jogRoll*P.jog)*(.55+.9*P.rollT/TUNE.rollTime);
  P.rollT-=dt;P.x+=P.rollDir.x*sp*dt;P.y+=P.rollDir.y*sp*dt;collide(P);
  if(P.rollT<=0){P.rollEnd=T;const out=150+(TUNE.eliSpeed*TUNE.jogSpeed-150)*P.jog;P.vx=P.rollDir.x*out;P.vy=P.rollDir.y*out;A.sqv+=8;dust(P.x,P.y+11,5);}
  else if(Math.random()<dt*25)dust(P.x,P.y+11,1);
  return;
 }
 const S=P.swing,committed=M.commit&&S&&S.t<S.act;   // the hammer can't be stopped once it's swinging
 if(P.wantRoll>0&&P.st>0&&!committed){
  const d=inp.l>.2?{x:inp.x/inp.l,y:inp.y/inp.l}:{...P.face};
  P.rollDir=d;P.face={...d};P.rollT=TUNE.rollTime;P.swingT=0;P.swing=null;P.charging=false;P.charge=0;P.wantRoll=0;P.perfectUsed=false;useStamina(TUNE.rollCost*(1-statSum('roll')));dust(P.x-d.x*8,P.y+11,6);return;
 }

 updJog(dt,inp.l);
 // walking. He speeds up and slows down over a few frames, so it feels like he has weight
 const slowK=P.swingT>0?(M.commit?.2:.45):P.charging&&P.charge>.1?.55:1,sp=S&&S.foe&&!S.landedBig?0:TUNE.eliSpeed*(1+(TUNE.jogSpeed-1)*P.jog)*slowK,k=1-Math.exp(-(inp.l>.1?18:24)*dt);
 P.vx+=((inp.l>.1?inp.x*sp:0)-P.vx)*k;P.vy+=((inp.l>.1?inp.y*sp:0)-P.vy)*k;
 const v=Math.hypot(P.vx,P.vy);
 if(v>6){P.x+=P.vx*dt;P.y+=P.vy*dt;P.walk+=dt*v*.1*(1-.2*P.jog);}
 if(inp.l>.1&&P.swingT<=0&&!P.charging)P.face={x:inp.x/inp.l,y:inp.y/inp.l};
 collide(P);
 updSwing(dt);

 // swing: tap for a quick hit, hold to charge a heavy hit. Pressing pulls the weapon back, letting go swings it
 if(P.wantSwing>0&&!P.charging&&P.swingCd<=.12&&P.st>0){P.charging=true;P.charge=0;P.wantSwing=0;aim(M.range+50);}
 if(P.charging){
  P.charge+=dt*swingSpeed();const was=P.chargeFull;P.chargeFull=P.charge>=TUNE.chargeTime;if(P.chargeFull&&!was)A.glint=.3;
  if(inp.l>.1&&P.charge>.15)P.face={x:inp.x/inp.l,y:inp.y/inp.l};
  if(!hold.swing&&P.swingCd<=0){P.charging=false;swing(P.chargeFull);P.charge=0;P.chargeFull=false;}
 }
 // shoot. Holding the button keeps shooting
 if((act.shoot||hold.shoot)&&P.ranged!=='none'&&P.shootCd<=0&&!windingUp()){if(P.ammo>=shotCost())shoot();else if(act.shoot)float(P.x,P.y-36,P.ammo>0?'That needs '+shotCost()+' ammo':'Out of ammo! Hit monsters up close to refill faster','#7fd8ff');}
 // explore: remember where Eli has been, for the map
 const cx=Math.floor((P.x-WORLD.x)/100),cy=Math.floor((P.y-WORLD.y)/100);for(let y=cy-4;y<=cy+4;y++)for(let x=cx-5;x<=cx+5;x++)if(x>=0&&y>=0&&x<SEEN.w&&y<SEEN.h)SAVE.seen[y*SEEN.w+x]=1;
}
// turn toward a nearby monster, so it's easy to hit things on a touchscreen
function aim(far){const tg=nearestTarget(far,false);if(tg){const dx=tg.x-P.x,dy=tg.y-P.y,d=Math.hypot(dx,dy)||1;P.face={x:dx/d,y:dy/d};}return tg;}
/* A swing has three parts: wind (pull back), act (the weapon sweeps and hits what it touches), then a follow-through.
   Holding the button already pulls the weapon back, so letting go hits right away. */
function swing(heavy){
 const M=MELEE[P.melee],Hv=M.heavy;
 if(P.st<=0)return;
 const rollSlash=T-P.rollEnd<.3;
 P.combo=T-P.lastSwing<.9?P.combo+1:1;
 const spin=!heavy&&!!M.combo&&P.combo%3===0;
 const foe=kneeler(M.range+50),quick=foe?1:swingSpeed();   // the big one on a kneeling monster (crit.js) keeps its own time
 const S=P.swing={heavy,spin,slam:!!M.slam,dir:P.combo%2?1:-1,t:-Math.max(0,M.wind-P.charge)/quick,
  act:M.act*(spin?1.9:heavy?(M.slam?2.2:1.35):1)/quick,arc:spin?6.283:heavy?(Hv.arc||M.arc):M.arc,range:(heavy?M.range*1.3:M.range)+(spin?10:0),
  dmg:(heavy?Hv.dmg:M.dmg)*(rollSlash?1.3:1)*eliPower()*weaponK(P.melee)*badgeSwing(),kb:heavy?(Hv.kb||M.kb*1.6):M.kb,crack:heavy?M.armor*2:M.armor,cost:(heavy?Hv.st:M.st),
  pound:heavy&&Hv.pound||0,base:0,a0:0,hits:new Set(),started:false,landed:false,rollSlash};
 if(foe)startBigOne(S,foe);              // it's on its knee: crit.js
 P.swingCd=(heavy?Hv.cd:M.cd)/quick+(foe?S.windup:0);P.heavy=heavy;P.spin=S.spin;P.lastSwing=T;
 useStamina(S.cost,P.swingCd);
 if(rollSlash)float(P.x,P.y-40,'Roll slash!','#7fd8ff');
 updSwing(0);
}
function updSwing(dt){
 const S=P.swing,M=MELEE[P.melee];if(!S){P.swingT=0;return;}
 S.t+=dt;if(S.foe)updBigOne(S,dt);P.swingT=Math.max(0,S.act+.05-S.t);
 if(S.t<0)return;
 if(!S.started){ // the weapon starts to move: aim, and step in toward the monster
  S.started=true;const tg=S.foe||aim(M.range+50),gap=tg?Math.hypot(tg.x-P.x,tg.y-P.y)-tg.r-P.r-8:0;
  const go=tg?clamp(gap,0,M.step*(S.heavy?1.6:1)):moveInput().l>.3?M.step*.6:3;
  if(!S.pound&&!S.foe)push(P.face.x,P.face.y,S.rollSlash?go+22:go);
  S.base=Math.atan2(P.face.y,P.face.x);S.a0=S.base-S.dir*(S.spin?1:S.arc/2);
  if(!S.slam)A.sqv-=S.heavy?7:4;
  swish(S);   // every sound is in sound.js
  swingFx(S);
 }
 const pr=clamp(S.t/S.act,0,1),e=ease(pr);
 if(S.slam){if(pr>=1&&!S.landed){S.landed=true;slamLand(S);}}
 else if(S.t<=S.act+dt)for(const o of targets()){   // hit whatever the weapon has swept over so far
  if(S.hits.has(o)||o===S.foe&&pr<.5)continue;
  const dx=o.x-P.x,dy=o.y-P.y,d=Math.hypot(dx,dy);if(d>S.range+o.r&&o!==S.foe)continue;
  const slack=.35,rel=(((S.dir*(Math.atan2(dy,dx)-S.a0)+slack)%6.283)+6.283)%6.283;
  if(rel<=S.arc*e+slack*(1+e)||(pr>.3&&d<o.r+P.r+4)||o===S.foe){S.hits.add(o);hit(o,S.dmg,S.kb,S.crack);}
 }
 if(pr>=.5&&!S.chests){S.chests=true;hitCages(S);hitTraps(S);for(const ch of CHESTS)if(!SAVE.chests[ch.id]&&!ch.cost&&Math.hypot(ch.x-P.x,ch.y-P.y)<S.range+20)openChest(ch);}
 if(S.t>S.act+.3)P.swing=null;
}
// the sledgehammer comes down
function slamLand(S){
 const gx=S.pound?P.x:P.x+P.face.x*S.range*.72,gy=S.pound?P.y+8:P.y+P.face.y*S.range*.72+6;
 for(const o of targets()){
  const dx=o.x-P.x,dy=o.y-P.y,d=Math.hypot(dx,dy);
  let da=Math.abs(Math.atan2(dy,dx)-S.base);if(da>Math.PI)da=6.283-da;
  if(o===S.foe||(S.pound?d<S.pound+o.r:d<=S.range+o.r&&(da<=S.arc/2+.25||d<o.r+P.r+4))){S.hits.add(o);hit(o,S.dmg,S.kb,S.crack);}
 }
 rubble(gx,gy,S.pound?12:6,S.pound?34:12);crack(gx,gy,S.pound||34);dust(gx,gy,S.pound?18:9,S.pound?190:110);shake=Math.max(shake,S.pound?13:6);kick(0,1,S.pound?9:5);A.sqv+=S.pound?14:9;stop=Math.max(stop,.03);
}
// a weapon with leech slurps health out of what it hits. Only health the monster really had counts
function slurp(e,dmg){
 const S=P.swing,M=MELEE[P.melee],part=S&&S.heavy?M.heavy.leech:M.leech;if(!part||!S)return;
 const n=Math.min(Math.min(dmg,Math.max(0,e.hp))*part,P.maxHp*(M.leechMost||TUNE.leechMost)-(S.slurped||0),P.maxHp-P.hp);if(n<=0)return;
 S.slurped=(S.slurped||0)+n;P.hp+=n;slurpFx(e,n);
}
// a monster (or Glord) gets hit
function hit(e,dmg,kb,crack,fromBullet){
 const trapped=fromBullet&&fromBullet.trap;   // a trap got it, not Eli: traps.js
 if(fromBullet&&(e===B||e.brain))dmg*=shotOn(e);
 if(fromBullet&&!trapped&&!fromBullet.golf&&!fromBullet.echo&&!fromBullet.cat&&!fromBullet.splash&&!e.dead)trickShot(e);
 if(!(fromBullet&&(fromBullet.cat||trapped))){P.foe=e;P.foeT=T;}
 if(e===B){hitBoss(dmg,fromBullet);return;}
 if(e.dead)return;
 if(inBones(e)){hitPile(e,e.x-P.x,e.y-P.y,fromBullet);return;}
 if(e.type==='fizz'){launchFizz(e,...hitWay(e,fromBullet),fromBullet);if(!fromBullet)reload(P.swing?P.swing.cost:0);noise(e.x,e.y,200);return;}   // tricksters.js
 const sneak=trapped?0:ambush(e,fromBullet);if(sneak)dmg*=sneak;   // it hadn't seen him coming: sight.js
 const poke=fromBullet&&fromBullet.part==='straw';   // the Pointy Straw goes through lids and helmets
 if(!sneak&&!poke&&!trapped&&blockHit(e,crack||1,fromBullet))return;
 const stopped=!fromBullet&&bigStop(e);
 if(e.type==='mow'){const from=fromBullet||P;dmg=mowGuard(e,dmg,crack||1,from.x,from.y);}
 if(e.type==='mail'&&!sneak)dmg=lidGuard(e,dmg,crack||1);
 if(e.armor>0){
  e.armor-=crack||1;dmg*=poke?GUNPARTS.straw.armor:.2;sfx('clang',.7);float(e.x,e.y-e.r-30,'clank','#c9cdd6');
  if(e.armor<=0){e.armor=0;poof(e.x,e.y-e.r,'#9aa3b5',12);float(e.x,e.y-e.r-40,'Armor cracked!','#fff');}
 }
 dmg=e.brain?e.brain.hit(e,dmg,fromBullet):stanceHit(e,dmg,fromBullet);   // stan.js, mama.js, stance.js
 if(!fromBullet)slurp(e,dmg);
 e.hp-=dmg;e.flash=.12;e.lastDmg=dmg;if(e.brain)e.brain.hurt(e,dmg);
 const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1,big=e.r>12;   // little ones always get knocked around
 let shove=e.champ?kb*.2:!big?kb:(e.state==='wind'||e.state==='sweep')&&(kb<TUNE.toughOut||stanceMax(e))?0:e.shoved>T-1.2&&kb<TUNE.toughOut?kb*TUNE.shoveAgain:kb;
 const again=big&&e.shoved>T-1.2;e.shoved=T;if(!fromBullet)shove=bowlShove(e,dx/d,dy/d,dmg,shove);
 e.vx+=dx/d*170*shove;e.vy+=dy/d*170*shove;
 hitFx(e,dx/d,dy/d,dmg,kb,fromBullet);
 if(e.state==='chase'&&!again)e.flinch=.14;   // a short stagger
 if((e.state==='wind'||e.state==='sweep')&&e.type!=='mow'&&!stopped&&(kb>=TUNE.toughOut&&!e.champ&&!stanceMax(e)||e.type==='horn')){e.state='rec';e.t=.5;e.cd=Math.max(e.cd,2);}   // big knockback interrupts an attack, but one with a stance keeps going until that breaks. Any hit shuts up a Hollerhorn
 if(!fromBullet)reload(P.swing?P.swing.cost:0);
 friendsHear(e);
 if(e.type==='boo'&&e.hp>0)popBehind(e);
 if(e.hp<=0)beat(e,dx/d,dy/d,kb);
}
// a monster is beaten: it goes flying and drops its goo
function beat(e,dx,dy,kb){
 if(fallsApart(e))return;   // Rattlebones needs one more hit: bones.js
 e.dead=true;knockOut(e,dx,dy,kb);
 juicePay(e);if(e.rare)rareBeaten(e);if(e.boing)questGot('antenna','spring');
 const times=streakBeat(e);   // the goo streak: streak.js
 if(e.goo)addGoo(Math.round(e.goo*nightK(1.25)*mercy()*times),e.x,e.y);
 if(e.type==='jelly'&&!e.brain)split(e);
 if(e.champ){if(e.brain&&e.brain.beaten)e.brain.beaten(e);else winBadge(e.champ);gooBurst(e.x,e.y);}
}
function hurtEli(dmg,from){
 if(phase!=='play')return;
 if(P.rollT>0){ // rolling through an attack is safe, and right at the start of a roll it's a perfect dodge
  if(from)dodgedThrough();
  if(TUNE.rollTime-P.rollT<TUNE.perfectWindow&&!P.perfectUsed){P.perfectUsed=true;slow=.6;sfx('perfect');float(P.x,P.y-40,'Perfect!','#7fd8ff');}
  return;}
 if(P.iT>0||cantTouchEli()||slipAway(from))return;
 dmg=Math.round(dmg*nightK(TUNE.nightPower));
 const saved=dmg>=P.hp&&P.hp>=P.maxHp*TUNE.secondChance.over;if(saved)dmg=P.hp-1;   // a hit that would have knocked him out all at once
 P.hp-=dmg;streakHit();sfx('ouch');P.iT=saved?TUNE.secondChance.safe:TUNE.hurtTime;P.hurtF=.6;shake=Math.max(shake,8);P.charging=false;P.charge=0;
 float(P.x,P.y-30,'-'+dmg,'#ff4d6d');if(saved)float(P.x,P.y-62,'Second chance!',GOLD,1.5);
 if(from){const dx=P.x-from.x,dy=P.y-from.y,d=Math.hypot(dx,dy)||1;push(dx/d,dy/d,20);kick(dx/d,dy/d,8);}
 stop=Math.max(stop,.06);P.jog=P.jogT=0;A.hurt=.35;A.sqv+=9;if(P.swing&&!MELEE[P.melee].commit)P.swing=null;P.wantSwing=0;
 if(P.hp<=0){fellTo(from);die();}
}
const chestGoo=c=>Math.round(c.goo*TUNE.chestGoo*(1+TUNE.monsterGooPerLevel*(dangerAt(c.x,c.y)-1)));
const mercy=()=>1+Math.min(TUNE.mercyMax,TUNE.mercyGoo*Math.max(0,(SAVE.flags.falls||0)-TUNE.mercyAfter+1));
function die(){
 if(startCrawl())return;   // close to a campfire he gets one chance to crawl there: crawl.js
 SAVE.flags.falls=(SAVE.flags.falls||0)+1;
 P.hp=0;phase='dead';sfx('fall');deadT=FALLCARD.time;SAVE.deaths++;poof(P.x,P.y,'#35bdf2',20);
 $('deadTxt').textContent=P.goo>0?'Your goo is still where you fell. Go back and grab it before you fall again.':pile?'The goo you left behind is gone.':'You had no goo to lose.';
 if(mercy()>1)$('deadTxt').textContent+=' Monsters are carrying extra goo until your next upgrade.';
 pile=P.goo>0?{x:P.x,y:P.y,amt:P.goo}:null;P.goo=0;fallCard();show('ovDead');saveGame();
}
function respawn(){
 const c=CAMPS[P.camp];P.x=c.x+(c.tree?90:0);P.y=c.y+(c.tree?100:50);P.rollT=P.swingT=P.healT=P.vx=P.vy=P.kx=P.ky=P.wantSwing=P.wantRoll=P.wantJuice=0;P.swing=null;P.iT=1;P.charging=false;
 refill();spawnMonsters();resetBoss();bullets=[];lobs=[];phase='play';show(null);resetCats();
}
function openChest(ch){
 if(SAVE.chests[ch.id])return;SAVE.chests[ch.id]=true;poof(ch.x,ch.y-6,GOLD,16);sfx('chest');
 if(ch.goo){const n=chestGoo(ch);addGoo(n,ch.x,ch.y);say('Goo stash!','+'+n+' goo');return;}
 if(ch.melee==='plunger')getPlunger(0);
 else if(ch.melee){P.owned.melee.push(ch.melee);P.melee=ch.melee;tadaSoon(tadaWeapon('melee',ch.melee));}
 if(ch.ranged){P.owned.ranged.push(ch.ranged);P.ranged=ch.ranged;P.ammo=maxAmmo();if(ch.ranged==='blaster')SAVE.flags.goozooka=1;tadaSoon(tadaWeapon('ranged',ch.ranged));}
 saveGame();
}

/* ================================================================
   MONSTER BRAINS
   ================================================================ */
function makeMonster(type,x,y,minion){
 const s=ETYPES[type],level=dangerAt(x,y),up=level-1,hp=Math.round(s.hp*(1+TUNE.monsterHealthPerLevel*up));
 return {type,x,y,level,hx:x,hy:y,r:s.r,hp,maxHp:hp,dmg:s.dmg*(1+TUNE.monsterPowerPerLevel*up),armor:s.armor||0,maxArmor:s.armor||0,goo:minion?0:s.goo*(1+TUNE.monsterGooPerLevel*up),state:'idle',t:0,vx:0,vy:0,flash:0,stun:0,
  wob:Math.random()*6,dir:{x:1,y:0},cd:1+Math.random(),minion:!!minion,dead:false,...(y>CITY.from?cityMonster(type,level,minion):{})};
}
function spawnMonsters(){streak=0;settlePacks();enemies=giveRoom(SPAWNS.concat(PACKS).map(s=>Object.assign(makeMonster(s[0],s[1],s[2]),{group:s[3]}))).concat(champsLeft().map(makeChamp));pickRares();startRoam();questMonsters();}
function updMonsters(dt){
 const nt=night(),real=dt;countAttackers();
 for(const e of enemies){const dt=real*coldK(e);   // a cold monster does everything slower: gun.js
  if(e.dead)continue;
  const dP=Math.hypot(P.x-e.x,P.y-e.y);if(dP>(e.state==='idle'?1000:1500)&&!e.minion)continue;   // far away monsters wait
  const S=e.stats||ETYPES[e.type],spd=S.spd*(nt?TUNE.nightSpeed:1)*(e.hype>0?1.4:1);
  if(e.hype>0)e.hype-=dt;if(e.alert>0)e.alert-=dt;
  e.flash=Math.max(0,e.flash-dt);e.t-=dt;e.cd-=dt;if(!e.brain)updStance(e,dt);
  // sliding from knockback
  e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=Math.pow(.004,dt);e.vy*=Math.pow(.004,dt);
  if(e.stun>0){e.stun-=dt;collide(e);continue;}
  const dx=P.x-e.x,dy=P.y-e.y,d=dP||1,ux=dx/d,uy=dy/d,home=Math.hypot(e.hx-e.x,e.hy-e.y);
  const sees=phase==='play'&&d<(e.alert>0?620:S.see*(nt?1.25:1))&&(e.minion||(!inArena(P)&&!inArena(e)));   // Glord's helpers fight inside the gym, everybody else stays out
  if(e.flinch>0)e.flinch-=dt;
  const lurch=(e.type==='sham'||e.type==='armor'?1+.55*Math.sin((e.wk||0)*2):1)*(e.flinch>0?.2:1);   // shamblers walk in lurches
  const step=(sx,sy,k)=>{k=(k||1)*lurch;if(sx===ux&&sy===uy&&!(k<0)){const w=wayTo(e,d,ux,uy);sx=w.x;sy=w.y;}e.x+=sx*spd*k*dt;e.y+=sy*spd*k*dt;};
  if(e.brain&&e.state==='home')bossHome(e,home);
  else if(playsMailbox(e))updMailbox(e,{d,ux,uy,home});   // it's only a mailbox: tricksters.js
  else if(unaware(e))updLook(e,{d,ux,uy,step,home},dt);   // it hasn't seen Eli: sight.js
  else if(e.state==='idle'||e.state==='home'){
   if(sees&&(home<700||e.minion)&&notices(e,d)){if(e.state==='idle'||e.state==='home')chasersNow++;e.state='chase';wakePack(e,230);if(!e.brain&&!seenTypes[e.type]){seenTypes[e.type]=1;float(P.x,P.y-46,SCARED[e.type],'#fff');}}
   else if(home>20){const hd=home||1;step((e.hx-e.x)/hd,(e.hy-e.y)/hd,.8);if(home<30&&e.state==='home'){e.state='idle';e.hp=e.maxHp;e.stance=0;if(e.brain)e.brain.reset(e);}}
   else{e.x+=Math.sin(T*.7+e.wob)*8*dt;e.y+=Math.cos(T*.5+e.wob)*6*dt;}   // shuffling around at rest
  }
  else if(kneeling(e)&&!e.brain){}   // waiting for the critical hit: stance.js
  else if(updRare(e,{d,ux,uy},dt)){}   // glowing eyes: rare.js
  else if(e.brain&&bossLeap(e,{d,ux,uy},dt)){}   // Eli found a spot where nothing reaches him: stan.js
  else if(e.brain)e.brain.upd(e,{d,ux,uy,step,S,home,dt},dt);   // the bosses: stan.js, mama.js
  else if(e.baby)updBaby(e,{d,ux,uy},dt);   // Mama Wobble's
  else if(e.state==='chase'){
   if(looksAround(e)?!keepsTrack(e,{d,ux,uy,home},dt):!sees||(home>800&&!e.minion)){if(!looksAround(e))e.state='home';}
   else if(e.type==='sham'||e.type==='armor'){if(d<MOVES.sweep.from&&wantsSweep(e)&&clearLine(e.x,e.y,P.x,P.y)&&mayAttack(e))startSweep(e,{ux,uy});else if(d>=S.reach+P.r)step(ux,uy);else if(e.type==='armor'&&e.armor>0&&e.cd>0){}   // waiting behind its lid: see moves.js
    else if(mayAttack(e)){e.thought=false;e.move=e.lastMove='slam';e.state='wind';e.t=windUp(e,S.wind)/nightK(1.15);}else step(-uy*Math.sign(Math.sin(e.wob)),ux*Math.sign(Math.sin(e.wob)),.7);}
   else if(e.type==='crit')updCritter(e,{d,ux,uy,step,S});
   else if(e.type==='spit'){
    if(d<170)step(-ux,-uy,1.2);else if(d>300)step(ux,uy);else step(-uy*Math.sin(e.wob),ux*Math.sin(e.wob),.6);
    if(e.cd<=0&&d<360){e.state='wind';e.t=windUp(e,S.wind);}
   }
   else BRAINS[e.type](e,{d,ux,uy,step,S,dt},dt);
  }
  else if(BRAINS[e.type]&&e.state!=='rec')BRAINS[e.type](e,{d,ux,uy,step,S,dt},dt);   // the tricky ones: monsters.js
  else if(sweeping(e))updSweep(e,{d,ux,uy},dt);
  else if(e.state==='wind'){
   if((e.type==='sham'||e.type==='armor')&&e.t<.3&&d>S.reach){e.x+=ux*TUNE.shamStep*dt;e.y+=uy*TUNE.shamStep*dt;}   // stepping into the swing
   if(e.type==='crit')e.dir={x:e.dir.x*.9+ux*.1,y:e.dir.y*.9+uy*.1};
   if(e.t<=0){
    if(e.type==='crit'){e.state='lunge';e.t=.32;e.hitP=false;}
    else if(e.type==='spit'){ // lob a ball of goo where Eli is heading
     const tx=P.x+(P.rollT>0?0:moveInput().x*60),ty=P.y+(P.rollT>0?0:moveInput().y*60);
     lobs.push({x0:e.x,y0:e.y-14,x:tx,y:ty,t:0,dur:.9,dmg:e.dmg});rareLobs(e,tx,ty);sfx('spit',loudAt(e.x,e.y));e.sqv+=12;e.atkT=.25;e.state='chase';e.cd=2.4+Math.random()*.6;
    }else{ // shamblers swing their arms
     e.atkT=.4;dust(e.x+ux*28,e.y+uy*24+8,5);if(d<S.reach+P.r+12)hurtEli(e.dmg,e);e.state='rec';e.t=.8;if(e.type==='armor')e.cd=.8+MOVES.block.hold;
    }
   }
  }
  else if(e.state==='lunge'){
   e.x+=e.dir.x*430*dt;e.y+=e.dir.y*430*dt;
   if(!e.hitP&&d<e.r+P.r+4){e.hitP=true;hurtEli(e.dmg,e);}
   if(e.t<=0){e.state='rec';e.t=1;e.cd=1.4;e.sqv+=10;dust(e.x,e.y+8,4);}
  }
  else if(e.state==='rec'){if(e.t<=0)e.state='chase';}
  if(!e.inAir)collide(e);
 }
 // monsters don't stack on top of each other
 const act2=enemies.filter(e=>!e.dead&&!inBones(e)&&Math.abs(e.x-P.x)<800&&Math.abs(e.y-P.y)<600);
 for(let i=0;i<act2.length;i++)for(let j=i+1;j<act2.length;j++){const a=act2[i],b=act2[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r;if(d<m&&d>0){const k=(m-d)/2/d;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k;}}
 // flying balls of goo from spitters
 for(const l of lobs){l.t+=dt;if(l.t>=l.dur&&!l.done){l.done=true;poof(l.x,l.y,l.rock?'#98938a':'#e07ad0',10);if(l.rock)crack(l.x,l.y,l.rock*.8);else sfx('splat',loudAt(l.x,l.y));if(Math.hypot(P.x-l.x,P.y-l.y)<(l.rock||36)+P.r)hurtEli(l.dmg,l);}}
 lobs=lobs.filter(l=>l.t<l.dur+.1);
}
// what the banner says about the monsters in a new place
// the first time Eli meets each kind of monster, he says something
const SCARED={sham:'Eek! A shambler!',crit:'What is THAT?!',spit:'It spits goo?!',armor:'That one has a helmet...',mow:'That lawnmower has TEETH!',jelly:'It ate somebody\'s sock!',mini:'There are more of them!',horn:'Why is it yelling?!',bones:'Is that a DECORATION?!',rat:'That rat is bigger than Momo!',bat:'Flap flap? WHO is flapping?',golem:'The sidewalk just stood up!'},seenTypes={};
const inArena=o=>o.x>ARENA.x&&o.x<ARENA.x+ARENA.w&&o.y>ARENA.y&&o.y<ARENA.y+ARENA.h;

/* ================================================================
   GLORD, King of the Gloom
   ================================================================ */
function resetBoss(){
 Object.assign(B,{stance:0,x:6520,y:1200,hp:TUNE.glordHealth,maxHp:TUNE.glordHealth,state:'rec',t:1.2,active:false,phase2:false,flash:0,stun:0,n:0});
 doorClosed=false;enemies=enemies.filter(e=>!e.minion);
}
function hitBoss(dmg,fromBullet){
 if(!B.active||B.dead)return;
 if(!fromBullet)bigStopGlord();
 if(B.stun>0)dmg*=1.5;dmg=stanceHit(B,dmg,fromBullet);   // hit him while he's dizzy for extra damage
 if(!fromBullet)slurp(B,dmg);
 B.hp-=dmg;B.flash=.12;const bd=Math.hypot(B.x-P.x,B.y-P.y)||1;hitFx(B,(B.x-P.x)/bd,(B.y-P.y)/bd,dmg,.3,fromBullet);
 if(!fromBullet)reload(P.swing?P.swing.cost:0);
 if(!B.phase2&&B.hp<B.maxHp/2){B.phase2=true;say('Glord is angry!','He attacks faster now');}
 if(B.hp<=0){B.dead=true;gooBurst(B.x,B.y);addGoo(TUNE.glordGoo,B.x,B.y-60);felled(3,'Glord, King of the Gloom');SAVE.flags.glordBeaten=1;B.active=false;doorClosed=false;shake=20;for(let i=0;i<5;i++)poof(B.x+(Math.random()-.5)*80,B.y+(Math.random()-.5)*80,'#55208c',24);winT=FELLED.time+.6;enemies.forEach(e=>{if(e.minion)e.dead=true;});}
}
function bossShot(a,sp){bullets.push({x:B.x+Math.cos(a)*B.r,y:B.y+Math.sin(a)*B.r,vx:Math.cos(a)*(sp||185),vy:Math.sin(a)*(sp||185),life:4,dmg:10*TUNE.glordPower,r:7,col:'#c060ff',mine:false});sfx('spit',.6);}
function updBoss(dt){
 if(B.dead)return;dt*=coldK(B);
 if(!B.active){if(inArena(P)&&phase==='play'){B.active=true;doorClosed=true;say('GLORD wakes up!','King of the Gloom');B.state='rec';B.t=1.2;}return;}
 const sp=B.phase2?1.35:1,dx=P.x-B.x,dy=P.y-B.y,d=Math.hypot(dx,dy)||1;
 B.flash=Math.max(0,B.flash-dt);B.t-=dt;B.touchT-=dt;
 updStance(B,dt);if(kneeling(B))return;
 if(B.stun>0){B.stun-=dt;return;}
 if(d<B.r+P.r&&B.touchT<=0){B.touchT=.8;hurtEli(18*TUNE.glordPower,B);}
 if(B.state==='rec'){
  B.x+=dx/d*TUNE.glordSpeed*sp*dt;B.y+=dy/d*TUNE.glordSpeed*sp*dt;
  if(B.t<=0){const pick=['slam','charge','spin','slam','charge',B.n%3===2?'roar':'spin'][B.n%6];B.n++;
   if(pick==='slam'){B.state='slamW';B.t=.95/sp;}
   else if(pick==='charge'){B.state='chargeW';B.t=.8/sp;B.dir={x:dx/d,y:dy/d};}
   else if(pick==='spin'){B.state='spin';B.t=2.4;B.spinA=Math.random()*6;B.shotT=0;}
   else{B.state='roar';B.t=1;}}
 }
 else if(B.state==='slamW'){if(B.t<=0){shake=16;B.slamT=.4;B.sqv=(B.sqv||0)+8;crack(B.x,B.y+20,120);dust(B.x,B.y+30,14,150);if(d<150+P.r)hurtEli(28*TUNE.glordPower,B);const n=B.phase2?16:12;for(let i=0;i<n;i++)bossShot(i/n*6.283);B.state='rec';B.t=1/sp;}}
 else if(B.state==='chargeW'){B.dir={x:B.dir.x*.95+dx/d*.05,y:B.dir.y*.95+dy/d*.05};if(B.t<=0){B.state='charge';B.t=1.4;B.hitP=false;}}
 else if(B.state==='charge'){
  B.x+=B.dir.x*520*dt;B.y+=B.dir.y*520*dt;
  if(!B.hitP&&d<B.r+P.r){B.hitP=true;hurtEli(25*TUNE.glordPower,B);}
  const ox=B.x,oy=B.y;B.x=clamp(B.x,ARENA.x+B.r,ARENA.x+ARENA.w-B.r);B.y=clamp(B.y,ARENA.y+B.r,ARENA.y+ARENA.h-B.r);
  if(ox!==B.x||oy!==B.y){B.stun=1.6;shake=14;gymLights(LIGHTSOUT.back);float(B.x,B.y-B.r-20,'BONK!','#ffcf3b');B.state='rec';B.t=.6;}
  else if(B.t<=0){B.state='rec';B.t=.8/sp;}
 }
 else if(B.state==='spin'){B.spinA+=dt*1.6;B.shotT-=dt;if(B.shotT<=0){B.shotT=.13;const arms=B.phase2?3:2;for(let k=0;k<arms;k++)bossShot(B.spinA+k*6.283/arms);}if(B.t<=0){B.state='rec';B.t=1/sp;}}
 else if(B.state==='roar'){if(B.t<=0){const n=B.phase2?3:2,alive=enemies.filter(e=>e.minion&&!e.dead).length;for(let i=0;i<n&&alive+i<4;i++){const a=Math.random()*6.283,m=makeMonster('crit',B.x+Math.cos(a)*90,B.y+Math.sin(a)*90,true);m.state='chase';enemies.push(m);}B.state='rec';B.t=1/sp;}}
 B.x=clamp(B.x,ARENA.x+B.r,ARENA.x+ARENA.w-B.r);B.y=clamp(B.y,ARENA.y+B.r,ARENA.y+ARENA.h-B.r);
}

/* ================================================================
   BULLETS, GATES, CAMPFIRES, PICKUPS
   ================================================================ */
function updBullets(dt){
 for(const b of bullets){
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
  if(blocked(b.x,b.y)||(doorClosed&&inArena({x:b.x,y:b.y})===false&&!b.mine)){if(!(b.mine&&gunWall(b,dt)))b.life=0;continue;}
  if(b.mine){for(const e of targets())if(canHit(b,e)&&Math.hypot(e.x-b.x,e.y-b.y)<e.r+b.r){gunHit(b,e);break;}}
  else if(Math.hypot(P.x-b.x,P.y-b.y)<P.r+b.r-2){hurtEli(b.dmg,b);if(P.rollT<=0)b.life=0;}
 }
 bullets=bullets.filter(b=>b.life>0);
}
function updWorld(dt){
 // shortcuts open when Eli walks up to them from the far side
 for(const g of GATES)if(!SAVE.gates[g.id]&&Math.hypot(P.x-g.openFrom.x,P.y-g.openFrom.y)<110){SAVE.gates[g.id]=true;walls=walls.filter(w=>w.gate!==g);buildGrid();shake=8;poof(g.x+g.w/2,g.y+g.h/2,'#a8743f',16);say('Shortcut opened!',g.name==='Fallen tree'?'You rolled the fallen tree off the bridge':'You unlocked the school gate');}
 // walking into a chest opens it
 CHESTS.forEach(ch=>{if(!SAVE.chests[ch.id]&&!ch.cost&&Math.hypot(ch.x-P.x,ch.y-P.y)<40)openChest(ch);});
 // getting your goo back
 if(pile&&phase==='play'&&Math.hypot(pile.x-P.x,pile.y-P.y)<30){addGoo(pile.amt,pile.x,pile.y);say('Got your goo back!');pile=null;saveGame();}
 // a new area
 const a=areaAt(P.x,P.y);if(a!==P.area&&a>=0){P.area=a;if(banner.t<=0)say(AREAS[a].name);}
 updKit(dt);
 // first hints: the buttons and nothing else
 if(hintI>=0&&hintI<HINTS.length){hintT-=dt;if(hintT<=0){hintI++;hintT=6;}}
}
const HINTS=['Drag on the left side to move','Tap Swing to hit. Hold it, then let go, for a heavy hit','Roll to dodge. Swings and rolls both use stamina','Tap Heal to drink a juice box'];
// the same hints for a computer with a keyboard (hint() picks the right list)
const KEYHINTS=['W A S D or the arrow keys to move','J to swing. Hold it, then let go, for a heavy hit','Space to roll. Swings and rolls both use stamina','H to heal with a juice box'];
const hint=()=>(isTouch?HINTS:KEYHINTS)[hintI];
let hintI=-1,hintT=0;
function nearCamp(){if(questReady('antenna')&&Math.hypot(P.x-TREEHOUSE.x,P.y-TREEHOUSE.y)<100)return -1;   // the antenna goes up first: quests.js
 return CAMPS.findIndex(c=>Math.hypot(P.x-c.x,P.y-c.y)<(c.tree?120:100));}
// the first press at a new camp only lights the fire. Eli comes back here if he falls, and nothing else stops or changes
function lightCamp(i){
 const c=CAMPS[i];SAVE.camps[i]=true;P.camp=i;sfx('fire');poof(c.x,c.y-8,'#ffb03b',14);say('Campfire lit!','Eli comes back here if he falls');saveGame();radioSoon();crowSoon();
}
// the next press rests: full health and juice, upgrades, and the monsters come back
function rest(i){
 P.camp=i;refill();spawnMonsters();resetBoss();bullets=[];lobs=[];
 phase='rest';sfx('rest');renderRest();show('ovRest');saveGame();
}

/* ================================================================
   GAME LOOP
   ================================================================ */
function update(dt){
 SAVE.time+=dt;if(homeIn){updHome(dt);updJar();return;}   // up in the treehouse the world outside stands still: home.js
 updClock(dt);updJar();updRunners(dt);
 updEli(dt);updRoam(dt);updMonsters(dt);updTraps(dt);updBadges(dt);updJuice(dt);updBoss(dt);updBullets(dt);updWorld(dt);updInvader(dt);updRadio(dt);updQuests(dt);updGossip(dt);updCrow(dt);crowMoved();
 if(act.rest&&!B.active&&atLadder())enterHome();
 else if(act.rest&&!B.active){const i=nearCamp();if(i>=0)SAVE.camps[i]?rest(i):lightCamp(i);else if(nearThing)useThing(nearThing);}
 if(winT>0){winT-=dt;if(winT<=0)win();}
}
function updFx(dt){
 updBigFx(dt);
 shake=Math.max(0,shake-dt*40);banner.t-=dt;
 for(const p of parts){if(p.home!==undefined){gooFly(p,dt);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9;p.t-=dt;}parts=parts.filter(p=>p.t>0);
 for(const t of texts){t.y-=(t.long?10:30)*dt;t.t-=dt;}texts=texts.filter(t=>t.t>0);
}
function win(){
 phase='win';const m=Math.floor(SAVE.time/60),s=Math.floor(SAVE.time%60);
 $('winStats').textContent=`Time: ${m}:${String(s).padStart(2,'0')}. Times gooed: ${SAVE.deaths}.`;show('ovWin');
}
let last=performance.now();
function loop(now){
 let dt=Math.min(.05,(now-last)/1000);last=now;
 if(slow>0){slow-=dt;dt*=.35;}
 T+=dt;
 const frozen=phase==='play'&&stop>0;   // a hit freezes the game for a few frames
 if(phase==='play'){if(frozen)stop-=dt;else{update(dt);animate(dt);}}
 else animate(dt);
 if(phase==='crawl')updCrawl(dt);
 if(phase==='dead'){deadT-=dt;if(deadT<=0)respawn();}
 updFx(dt);updSound();hushRadio();
 if(!frozen)for(const k in act)act[k]=false;   // a tap during a hit freeze still counts
 updButtons();draw();updTada(dt);if(phase==='title')drawTitleEli();requestAnimationFrame(loop);
}

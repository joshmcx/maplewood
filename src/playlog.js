/* ================================================================
   THE PLAY LOG: notes about how the game gets played, so we know what to make better
   ================================================================ */
// It counts things while Eli plays: time, places, fights, falls, upgrades. It stays in this browser. Nothing is sent anywhere:
// the player opens Play log on the title or pause screen, looks at it, and copies it or saves it as a file.
// It holds no names. It does hold the days and times of play and the size of the screen, and the page says so. Off stops it.
// tools/readlog.mjs turns a shared log into a report.
// This file only watches: watch(...) wraps a function of the game and looks at what changed. Take the file out and the game plays the same.
const LOGKEY=SAVEKEY+'-log',LOGSWITCH='eli-vs-glord-playlog',LOGCELL=400;   // the map is counted in squares of 400 by 400 steps
const newLog=()=>({v:1,id:Math.random().toString(36).slice(2,6),since:logNow(),sec:0,visits:[],visitN:0,   // id: four random letters, to tell two devices' logs apart
 levels:{},gaps:{},places:{},cells:{},foes:{},fights:{},bosses:{},weapons:{},falls:[],fallN:0,story:[],count:{},goo:{got:0,back:0,lost:0,spent:0,most:0}});
const logNow=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);};
let LOG=newLog(),logging=true;
try{logging=localStorage.getItem(LOGSWITCH)!=='off';const l=JSON.parse(localStorage.getItem(LOGKEY));if(l&&l.v===1)LOG={...LOG,...l};}catch(e){}
const logAdd=(o,k,n=1)=>{o[k]=Math.round(((o[k]||0)+n)*100)/100;},logRow=(table,k)=>table[k]||(table[k]={});
const logCount=(k,n)=>{if(logging)logAdd(LOG.count,k,n);};
function saveLog(){if(!logging||!logVisit)return;try{localStorage.setItem(LOGKEY,JSON.stringify(LOG));}catch(e){}}
// how a monster's level compares with Eli's, in the same steps as the colors over their heads (skull, red, yellow, green), and green cut in two
const logGap=n=>n>=TUNE.levelSkull?'skull':n>=TUNE.levelHard?'red':n>=TUNE.levelMedium?'yellow':n>=-7?'green':'far below';
const logName=e=>e.trap?e.trap:e===B?'Glord':e.champ?e.champ.name:(e.rare?'Glowing ':'')+(e.baby?'Mama Wobble\'s baby':(ETYPES[e.type]||{name:'?'}).name);
const logArea=()=>homeIn?'Treehouse':AREAS[areaAt(P.x,P.y)]?.name||'The edge';
// who did that? A shot or a flame doesn't say whose it is. Then it's the boss that is awake, or else a Spitter
function logWho(from){
 if(from&&(from===B||from.trap||from.type&&from.maxHp))return from;
 if(B.active&&!B.dead)return B;
 return enemies.find(e=>e.champ&&!e.dead&&logAwake(e))||enemies.filter(e=>e.type==='spit'&&!e.dead).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0]||null;
}
const logAwake=e=>e.state!=='idle'&&e.state!=='home'&&e.state!=='search';

/* ---------- time, places, bosses: a look around four times a second ---------- */
let logVisit=null,logAt=0,logT=0,logStill=0,logFrame=0,logSaveT=0,logHave=null,logGoo=0,logGot=0,logHit=null,logRest=false,logFell=-1,logBosses=new Map();
function startVisit(){
 LOG.visitN++;logVisit={at:logNow(),game:VERSION,sec:0,from:eliLevel(),to:eliLevel(),kills:0,falls:0};LOG.visits.push(logVisit);LOG.visits=LOG.visits.slice(-60);
 logHave=logThings();logGoo=P.goo;logGot=0;logFell=-1;
}
function lookAround(dt){
 const now=Date.now();if(!logVisit||now-logAt>15*6e4)startVisit();logAt=now;   // back after 15 minutes counts as a new visit. Phones keep pages open for days
 const busy=Math.abs(P.vx)+Math.abs(P.vy)>5||P.swing||P.rollT>0||homeIn&&moveInput().l>.1;logStill=busy?0:logStill+dt;
 if(logStill<45){   // a phone left lying around isn't playing
  const lv=eliLevel(),gap=dangerAt(P.x,P.y)-lv;LOG.sec+=dt;logVisit.sec=Math.round((logVisit.sec+dt)*100)/100;logAdd(logRow(LOG.levels,lv),'sec',dt);
  const place=logRow(LOG.places,logArea());logAdd(place,'sec',dt);
  if(!homeIn){logAdd(place,'gap',gap*dt);logAdd(LOG.gaps,logGap(gap),dt);const c=logCell();c[0]=Math.round((c[0]+dt)*10)/10;}
 }
 const spent=logGoo+logGot-P.goo;if(spent>0)LOG.goo.spent+=spent;logGoo=P.goo;logGot=0;LOG.goo.most=Math.max(LOG.goo.most,P.goo);
 Object.assign(logVisit,{to:eliLevel(),goo:P.goo,end:logArea()});if(logFell>=0)logVisit.afterFall=Math.round(logVisit.sec-logFell);   // did he stop right after a fall?
 for(const e of enemies)if(!e.dead)e.logSeen=logAwake(e)&&Math.hypot(e.x-P.x,e.y-P.y)<600?e.logSeen??LOG.sec:undefined;   // since when it's after him
 lookAtBosses();
 const have=logThings();for(const t of have)if(!logHave.has(t))LOG.story.push([Math.round(LOG.sec/6)/10,eliLevel(),t]);logHave=have;if(LOG.story.length>150)LOG.story=LOG.story.slice(-150);
 if((logSaveT+=dt)>20){logSaveT=0;saveLog();}
}
// one square of the map: seconds, kills, hits he took, falls
const logCell=()=>{const k=Math.floor((P.y-WORLD.y)/LOGCELL)*Math.ceil(WORLD.w/LOGCELL)+Math.floor((P.x-WORLD.x)/LOGCELL);return LOG.cells[k]||(LOG.cells[k]=[0,0,0,0]);};
// everything worth a line in the story of this game. A new one gets written down with the time
function logThings(){
 const s=new Set();for(const k in STATS)if(P.lvl[k])s.add(STATS[k].name+' '+P.lvl[k]);
 for(const k of[...P.owned.melee,...P.owned.ranged])if(k!=='none'&&k!=='broom')s.add('found '+(MELEE[k]||RANGED[k]).name);
 for(const k in WEAPONUP.cost)if(weaponLv(k))s.add((MELEE[k]||RANGED[k]).name+' +'+weaponLv(k));
 CAMPS.forEach((c,i)=>{if(SAVE.camps[i]&&!c.tree)s.add('lit '+c.name);});for(const k of P.badges.own)s.add('badge '+BADGES[k].name);
 for(const q of QUESTS){if(SAVE.flags['quest '+q.id])s.add('quest '+q.name);if(questOver(q.id))s.add('quest done '+q.name);}
 return s;
}
function lookAtBosses(){
 for(const e of[...enemies.filter(e=>e.champ),B])if(!logBosses.has(e)&&!e.dead&&(e===B?B.active:logAwake(e))){logBosses.set(e,LOG.sec);logAdd(logRow(LOG.bosses,logName(e)),'tries');}
 for(const[e,t]of logBosses){
  const b=logRow(LOG.bosses,logName(e)),share=Math.round(clamp(e.hp/e.maxHp,0,1)*100);if(!e.dead&&share<=(e.logLow??100))e.logLow=share;
  if(!e.dead&&(e===B?B.active:enemies.includes(e)&&logAwake(e)))continue;
  logBosses.delete(e);logAdd(b,'sec',LOG.sec-t);
  if(e.logWon){b.won=(b.won||0)+1;b.wonLevel=eliLevel();b.wonSec=Math.round(LOG.sec-t);b.level=e.level;}
  else{b.level=e.level;b.least=Math.min(b.least??100,e.logLow??100);}   // least: the least health it had left in a fight he didn't win
  e.logLow=undefined;e.logWon=false;
 }
}

/* ---------- watching the game's own functions ---------- */
// watch(fn, before, after): a function that does what fn did, with a look before and after it. If the log ever breaks, the game goes on
function watch(fn,before,after){
 return(...a)=>{
  let was;if(logging)try{was=before&&before(...a);}catch(e){}
  const r=fn(...a);if(logging)try{after&&after(was,r,...a);}catch(e){}
  return r;};
}
update=watch(update,null,(_,r,dt)=>{
 const now=performance.now(),ms=now-logFrame;logFrame=now;if(ms<1000){logAdd(LOG.count,'frames');if(ms>40)logAdd(LOG.count,'slow frames');}   // how smooth it runs
 if(logRest){logRest=false;if(P.goo>=upgradeCost())logCount('rests that left an upgrade unbought');}
 logT+=dt;if(logT>=.25){lookAround(logT);logT=0;}
});
updEli=watch(updEli,()=>[P.rollT,P.healT,P.perfectUsed,P.swing],([roll,heal,perfect,sw])=>{
 if(P.rollT>roll)logCount('rolls');if(P.healT>heal)logCount('juice');if(P.perfectUsed&&!perfect)logCount('perfect dodges');
});
swing=watch(swing,()=>P.swing,(was,r,heavy)=>{if(P.swing&&P.swing!==was)logAdd(logRow(LOG.weapons,P.melee),heavy?'heavy':'swings');});
shoot=watch(shoot,null,()=>logAdd(logRow(LOG.weapons,P.ranged),'swings'));
// Eli hits something
let logBy='';
hit=watch(hit,(e,d,kb,crack,shot)=>{logBy=shot?shot.cat?'cats':shot.kind||'other':P.melee;return{hp:e.hp,dead:e.dead};},(was,r,e)=>{
 const took=was.hp-Math.max(0,e.hp);if(took<=0||was.dead)return;const w=logRow(LOG.weapons,logBy);
 logAdd(w,'hits');logAdd(w,'dmg',Math.round(took));if(!e.dead){e.logFrom=e.logFrom??LOG.sec+logT;e.logHits=(e.logHits||0)+1;}
 if(e===B&&B.dead)logKill(B);
});
beat=watch(beat,e=>e.dead,(dead,r,e)=>{if(!dead&&e.dead)logKill(e);});
function logKill(e){
 e.logWon=true;const sec=e.logFrom===undefined?0:Math.max(0,LOG.sec+logT-e.logFrom),lv=eliLevel();
 const rows=[logRow(LOG.foes,logName(e)),logRow(LOG.levels,lv),logRow(LOG.places,logArea())];if(!e.champ&&e!==B)rows.push(logRow(LOG.fights,logGap(e.level-lv)));
 for(const o of rows){logAdd(o,'kills');logAdd(o,'killSec',sec);if(!e.logHits)logAdd(o,'oneHit');}   // oneHit: gone with the first hit
 logAdd(logRow(LOG.weapons,logBy),'kills');logCell()[1]++;if(logVisit)logVisit.kills++;
}
// something hits Eli
hurtEli=watch(hurtEli,(dmg,from)=>{
 if(phase!=='play')return null;const e=logWho(from);
 return logHit={hp:P.hp,e,who:e?logName(e):'?',level:e&&e!==B?e.level:0,warn:e&&e.logSeen!==undefined?Math.round((LOG.sec+logT-e.logSeen)*10)/10:0};
},was=>{
 if(!was)return;const took=was.took??was.hp-P.hp;if(!(took>0))return;const share=Math.min(1,took/P.maxHp),lv=eliLevel();
 const rows=[logRow(LOG.foes,was.who),logRow(LOG.levels,lv),logRow(LOG.places,logArea())];if(was.e&&!was.e.champ&&!was.e.trap&&was.e!==B)rows.push(logRow(LOG.fights,logGap(was.level-lv)));
 for(const o of rows){logAdd(o,'hurt');logAdd(o,'lost',share);if(share>=.5)logAdd(o,'big');}   // lost: in full health bars. big: half of it or more in one hit
 logCell()[2]++;
});
startCrawl=watch(startCrawl,()=>{if(logHit&&P.hp<=0&&logHit.took===undefined)logHit.took=logHit.hp-P.hp;},(_,r)=>{if(r)logCount('crawls');});   // die() asks this first, so here the last hit is known
backUp=watch(backUp,null,()=>logCount('crawls that made it'));
die=watch(die,()=>({n:SAVE.deaths,goo:P.goo,juice:P.juice}),was=>{
 if(SAVE.deaths===was.n)return;const h=logHit||{who:'?',level:0,warn:0,hp:0,took:0},lv=eliLevel();
 LOG.fallN++;LOG.falls.push({min:Math.round(LOG.sec/6)/10,by:h.who,level:h.level,eli:lv,x:Math.round(P.x),y:Math.round(P.y),had:Math.round(h.hp/P.maxHp*100),took:Math.round((h.took||0)/P.maxHp*100),warn:h.warn,juice:was.juice,goo:was.goo,night:night()?1:0});LOG.falls=LOG.falls.slice(-40);
 const rows=[logRow(LOG.foes,h.who),logRow(LOG.levels,lv),logRow(LOG.places,logArea())];if(h.e&&!h.e.champ&&!h.e.trap&&h.e!==B)rows.push(logRow(LOG.fights,logGap(h.level-lv)));for(const o of rows)logAdd(o,'falls');
 LOG.goo.lost+=was.goo;logGoo-=was.goo;logCell()[3]++;if(logVisit){logVisit.falls++;logFell=logVisit.sec;}
});
addGoo=watch(addGoo,n=>{const back=pile&&n===pile.amt&&Math.hypot(pile.x-P.x,pile.y-P.y)<30;logGot+=n;LOG.goo[back?'back':'got']+=n;});
rest=watch(rest,null,()=>{logCount('rests');logRest=true;});
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveLog();});addEventListener('pagehide',saveLog);

/* ---------- the page where the player sees it and shares it ---------- */
const logTime=s=>s<90?Math.round(s)+' seconds':s<5400?Math.round(s/60)+' minutes':(s/3600).toFixed(1)+' hours';
const logTop=(table,k)=>Object.entries(table).filter(q=>q[1][k]).sort((a,b)=>b[1][k]-a[1][k])[0];
// what the player gets to read. No places he hasn't found: finding them is the game
function logLines(){
 const all=k=>Object.values(LOG.foes).reduce((n,f)=>n+(f[k]||0),0),kills=all('kills'),by=logTop(LOG.foes,'falls'),w=logTop(LOG.weapons,'kills'),name=k=>k==='cats'?'the cats':(MELEE[k]||RANGED[k]||{name:'something else'}).name,at=logTop(LOG.places,'sec'),n=(k,one)=>`${k} ${one}${k===1?'':'s'}`;
 return[`Played ${logTime(LOG.sec)} in ${n(LOG.visitN,'visit')}. Eli is level ${eliLevel()}.`,
  kills?`Beat ${n(kills,'monster')}, about ${(all('killSec')/kills).toFixed(1)} seconds each.`:'No monsters beaten yet.',
  `Got hit ${n(all('hurt'),'time')} and fell ${n(LOG.fallN,'time')}${by?`, mostly to: ${by[0]}`:''}.`,
  ...(w?[`Most monsters beaten with: ${name(w[0])}.`]:[]),...(at?[`Most time spent in: ${at[0]}.`]:[])];
}
// the log and how strong Eli is right now, for whoever reads it
const logAll=()=>({...LOG,sec:Math.round(LOG.sec),at:logNow(),game:VERSION,screen:[innerWidth,innerHeight,isTouch?1:0],now:{level:eliLevel(),lvl:P.lvl,goo:P.goo,next:upgradeCost(),health:P.maxHp,power:Math.round(eliPower()*100)/100,speed:Math.round(swingSpeed()*100)/100,juice:maxJuice(),
 melee:P.melee,ranged:P.ranged,owned:P.owned,ups:Object.fromEntries(Object.keys(WEAPONUP.cost).filter(k=>weaponLv(k)).map(k=>[k,weaponLv(k)])),badges:P.badges,camps:CAMPS.filter((c,i)=>SAVE.camps[i]).map(c=>c.name),played:Math.round(SAVE.time),deaths:SAVE.deaths,beaten:Object.keys(SAVE.flags).filter(k=>/Beaten$/.test(k)),sights:KIT.sights.map(s=>SAVE.sights[s.id]?1:0).join('')}});
async function logText(){
 const raw=new window.TextEncoder().encode(JSON.stringify(logAll()));let b=raw,how='0';
 try{b=new Uint8Array(await new window.Response(new Blob([raw]).stream().pipeThrough(new window.CompressionStream('deflate-raw'))).arrayBuffer());how='z';}catch(e){}   // older phones can't squeeze it, so it stays long
 let s='';for(const c of b)s+=String.fromCharCode(c);const code=btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 return`Eli vs. Glord: a play log\n${bkDay(Date.now())}\n${logLines().join('\n')}\n\n[eli-vs-glord-log.${how}.${bkLine(code)}.${code}]\n`;
}
async function showLog(){
 saveLog();const text=await logText();if(!bkIsOpen())return;
 const list=bkNode('p','','bkTells');logLines().forEach((l,i)=>{if(i)list.append(document.createElement('br'));list.append(l);});
 const gone=bkButton('Erase the log',false,()=>{if(!gone.dataset.sure){gone.dataset.sure=1;gone.textContent='Tap again to erase it';return;}LOG=newLog();logVisit=null;logBosses.clear();try{localStorage.removeItem(LOGKEY);}catch(e){}showLog();});
 bkBox().replaceChildren(bkNode('h2','Play log'),bkNode('p','The game counts how you play, to help make it better: when and how long, where you go, your fights, falls and upgrades, and your screen size. No names. It stays on this device until you share it.'),
  list,...(LOG.visitN?bkGive(text,`eli-vs-glord-log-${new Date().toLocaleDateString('en-CA')}.txt`,{copyFirst:true,copied:'Copied. Now paste it into a message to whoever makes the game.'}):[]),...(LOG.visitN?[gone]:[]),bkButton('Done',false,closeBackup));
}
function setLogging(on){
 if(!on)saveLog();logging=on;try{localStorage.setItem(LOGSWITCH,on?'on':'off');}catch(e){}
 logGoo=P.goo;logGot=0;logT=0;logBosses.clear();if(logVisit)logHave=logThings();showLogging();
}
function showLogging(){document.querySelectorAll('[data-log=on],[data-log=off]').forEach(b=>{const on=(b.dataset.log==='on')===logging;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on);});}
document.querySelectorAll('[data-log]').forEach(b=>b.addEventListener('click',()=>b.dataset.log==='see'?openBackup('log'):setLogging(b.dataset.log==='on')));
showLogging();

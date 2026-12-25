/* ================================================================
   WHO GOT ELI: when he falls, the screen says who did it. For a boss it says how much health was left,
   and if that was the closest he ever got. So close! One more try?
   It doesn't say what to do better. Finding that out is the game.
   Don't want it? Set on to false.
   ================================================================ */
const FALLCARD={
 on:true,
 time:3,         // seconds until he's back at the campfire...
 skip:.7,        // ...or sooner: after this many seconds a tap or a key does it
};
let fellWho=null;
const fallName=e=>e===B?'Glord':e.champ?e.champ.name:e.R?e.R.name:e.baby?'One of Mama Wobble\'s babies':(e.rare?'Gloom-Eyed ':'')+(ETYPES[e.type]||{name:'monster'}).name;
const fallAwake=e=>!e.dead&&!['idle','home','search'].includes(e.state)&&Math.hypot(e.x-P.x,e.y-P.y)<900;
// hurtEli() calls this with whoever did it, before anything resets. A ball of goo doesn't say who threw it, so then it's the boss who is awake, or nobody
function fellTo(from){
 const boss=B.active&&!B.dead?B:enemies.find(e=>(e.champ||e.R)&&fallAwake(e)),who=from&&(from===B||from.type&&from.maxHp)?from:boss||null;
 fellWho=null;if(!who&&!boss)return;
 fellWho={name:who?fallName(who):'',level:who&&who!==B&&!who.champ&&!who.brain&&!who.baby?who.level:0};
 if(!boss)return;
 // a boss with two halves only has one health bar, so this is simply what's left of it
 const left=clamp(Math.ceil(boss.hp/boss.maxHp*100),1,100),key='best '+(boss===B?'glord':boss.champ?boss.champ.id:''),best=SAVE.flags[key];
 fellWho.boss=fallName(boss);fellWho.left=left;if(boss.R)return;   // the Hall Monitor has rounds, so no records for him
 fellWho.record=best!==undefined&&left<best;if(best===undefined||left<best)SAVE.flags[key]=left;
}
function fallCard(){
 const w=FALLCARD.on?fellWho:null;fellWho=null;let t='';
 if(w&&w.boss)t=`<b>${w.boss}</b> had ${w.left}% health left.${w.record?' That\'s your closest try yet!':''}`;
 else if(w&&w.name)t=`<b>${w.name}</b>${w.level?`, level ${w.level},`:''} got you. You are level ${eliLevel()}.`;
 $('deadWho').innerHTML=t;$('deadWho').style.display=t?'':'none';
 $('deadSkip').textContent=FALLCARD.on?isTouch?'Tap to get back up':'Press any key to get back up':'';
}
function skipFall(){if(FALLCARD.on&&phase==='dead'&&deadT>0&&FALLCARD.time-deadT>FALLCARD.skip)deadT=0;}
addEventListener('pointerdown',skipFall);addEventListener('keydown',e=>{if(!e.repeat)skipFall();});

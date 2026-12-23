/* ================================================================
   STANCE: how to knock a big monster off its feet
   Heavy hits, and hits right after rolling through an attack, wear down a monster's stance.
   The white bar under its health shows how close it is. When it breaks, the monster drops to a knee
   and stops whatever it was doing. The next hit up close is a CRITICAL hit. crit.js makes it big.
   Quick taps barely count, and the bar drains if Eli leaves the monster alone.
   Little monsters have no stance: they fall over anyway. Slowpoke Stan has his own numbers in stan.js.
   ================================================================ */
const STANCE={
 max:{sham:30,armor:40,mow:42,jelly:38},    // how much each kind can take. Not in the list = no stance
 named:1.8,                                 // the ones with names can take this much more
 glord:110,                                 // and so can the King of the Gloom
 quick:.15, heavy:.9,                       // a hit wears it down by its stamina cost times this
 dodge:26, dodgeTime:1.6,                   // extra for the first hit after rolling through an attack, and how long Eli has to land it
 calm:2.5, bigCalm:6, drain:14,             // after this many seconds without a hit it recovers, this much a second. Glord and the named ones wait longer
 kneel:2.6, glordKneel:3.2,                 // seconds on its knee
 crit:2.5, slickCrit:1.35,                  // how much harder a critical hit is. The small one is for a Slippery hit, which is already 3 times as hard
};
const stanceMax=e=>e===B?STANCE.glord:(STANCE.max[e.type]||0)*(e.champ?STANCE.named:1);
const kneeling=e=>e.state==='kneel';
// Eli rolled through an attack: his next hit rattles whoever he hits
function dodgedThrough(){P.brave=T+STANCE.dodgeTime;}
// the crash of a critical hit. Returns how much harder it is
function critHit(e){
 const big=P.swing&&P.swing.foe===e;                                  // the full wind-up: crit.js
 const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1,x=e.x-dx/d*e.r*.5,y=e.y-dy/d*e.r*.5-6;
 P.brave=0;shake=Math.max(shake,13);stop=Math.max(stop,.16);kick(dx/d,dy/d,12);crack(e.x,e.y+e.r*.6,40+e.r);dust(e.x,e.y+10,12,150);
 if(!big)parts.push({x,y,vx:0,vy:0,t:.28,life:.28,col:GOLD,r:46,pow:true,rot:Math.random()*6});
 for(let i=0;i<12;i++){const a=i*.5236,s=260+Math.random()*160;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.3,col:i%2?'#fff':GOLD,r:3,spark:true});}
 if(big)bigOneLands(e,dx/d,dy/d,x,y);
 texts.push({x:e.x,y:e.y-e.r-(big?52:44),txt:'CRITICAL!',col:GOLD,t:big?1.5:1.1,size:big?33:26});
 return P.boost>1?STANCE.slickCrit:STANCE.crit;
}
// a hit up close or a shot. Returns the damage, bigger for a critical hit
function stanceHit(e,dmg,fromBullet){
 const max=stanceMax(e),S=P.swing;if(!max||fromBullet||!S)return dmg;
 if(kneeling(e)){
  const k=critHit(e);e.stance=0;e.state='rec';e.t=.9;e.cd=Math.max(e.cd||0,1.4);
  if(e.armor>0){e.armor=0;poof(e.x,e.y-e.r,'#9aa3b5',12);}   // there goes the helmet
  return dmg*k;
 }
 if(e.state==='hop'||e.state==='charge')return dmg;          // too fast to trip
 let n=S.cost*(S.heavy?STANCE.heavy:STANCE.quick);
 if(P.brave>T){P.brave=0;n+=STANCE.dodge;parts.push({x:e.x,y:e.y,vx:0,vy:0,t:.3,col:'#fff',r:e.r*.7,ring:true});}
 e.stance=(e.stance||0)+n;e.stanceT=T;
 if(e.stance>=max&&e.hp>dmg){                                // it breaks
  e.stance=max;e.state='kneel';e.t=e===B?STANCE.glordKneel:STANCE.kneel;e.move='';e.fake=e.again=e.thought=false;e.stun=0;e.vx=e.vy=0;
  shake=Math.max(shake,8);stop=Math.max(stop,.08);dust(e.x,e.y+e.r*.7,10,120);parts.push({x:e.x,y:e.y,vx:0,vy:0,t:.4,col:'#fff',r:e.r,ring:true});
 }
 return dmg;
}
function updStance(e,dt){
 if(kneeling(e)){if(e.t<=0){e.stance=0;e.state='rec';e.t=.35;}}
 else if(e.stance>0&&T-e.stanceT>(e===B||e.champ?STANCE.bigCalm:STANCE.calm))e.stance=Math.max(0,e.stance-STANCE.drain*dt);
}

/* ---------- how it looks ---------- */
// sagging to one side with its head down
function poseKneel(e){
 if(!kneeling(e))return;
 e.tilt+=((e.type==='jelly'?.1:.24)*(Math.sin(e.wob||0)<0?-1:1)+Math.sin(T*2.4)*.03-e.tilt)*.2;e.sq=Math.max(e.sq,e.type==='jelly'?.34:.2);
}
// the white bar. It only shows once the stance is hurt
function stanceBar(x,y,w,e){
 const k=kneeling(e)?1:clamp((e.stance||0)/stanceMax(e),0,1);if(!(k>.02))return;
 rr(ctx,x-w/2-1.5,y-1.5,w+3,6,3);ctx.fillStyle='rgba(15,5,30,.8)';ctx.fill();
 rr(ctx,x-w/2,y,Math.max(3,w*k),3,1.5);ctx.fillStyle=kneeling(e)&&Math.sin(T*24)>0?GOLD:'#fff';ctx.fill();
}

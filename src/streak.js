/* ================================================================
   THE GOO STREAK: beat monsters without getting hit and they pay more.
   One hit and it's back to normal. So is resting at a campfire, because that brings the monsters back.
   So Eli has to choose: go back and spend his goo, or push on while everything pays more?
   A roll or a lucky "Miss!" keeps it going, and so does lighting a new fire without resting.
   Bosses, the Hall Monitor and glowing-eyed monsters count for the streak, but always pay the same: that's a lot already.
   Little Wobblers don't count, and neither do Glord's helpers.
   ================================================================ */
const STREAK={
 steps:[[3,1.5],[8,2],[15,2.5],[25,3]],   // after this many monsters, goo is worth this many times as much
 rare:3,                                   // a monster with glowing eyes counts as this many
};
let streak=0,streakPop=0;   // not saved: loading the game starts at a campfire, and that's a rest
const streakAt=n=>{let k=1;for(const[need,times]of STREAK.steps)if(n>=need)k=times;return k;},gooTimes=()=>streakAt(streak);
// beat() asks this for every monster: how many times its goo is it worth? The monster itself counts already
function streakBeat(e){
 if(e.minion||e.baby)return 1;
 if(e.type!=='mini'||e.champ){
  const was=gooTimes();streak+=e.rare?STREAK.rare:1;
  if(gooTimes()>was){streakPop=T+.5;float(P.x,P.y-56,'x'+gooTimes()+' goo!',GOLD,1.4);}
 }
 return e.champ||e.rare?1:gooTimes();
}
function streakHit(){if(gooTimes()>1)float(P.x,P.y-52,'Streak over','#c9cdd6',1.2);streak=0;}   // Eli got hit
// the number next to his goo, with a thin line that fills up toward the next step
const streakText=()=>gooTimes()>1?'x'+gooTimes():'';
function drawStreak(x,y,gooW){
 const next=STREAK.steps.find(s=>s[0]>streak),from=[...STREAK.steps].reverse().find(s=>s[0]<=streak)||[0];
 if(streak){const k=next?(streak-from[0])/(next[0]-from[0]):1;if(k>0){rr(ctx,x-gooW-1,y+4,gooW*k,2.5,1.2);ctx.fillStyle=GOLD;ctx.fill();}}
 const txt=streakText();if(!txt)return;
 const s=1+.5*clamp((streakPop-T)/.5,0,1);ctx.save();ctx.translate(x+7,y);ctx.scale(s,s);ctx.textAlign='left';ctx.fillStyle=GOLD;ctx.fillText(txt,0,0);ctx.restore();
}

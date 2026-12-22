/* ================================================================
   MONSTER MOVES: tricks that stop one dodge from beating everything
     Shambler   SWEEP. It pulls both arms back and a red half circle grows in
                front of it. Rolling sideways isn't enough: roll THROUGH it to
                get behind, or roll back out of the red.
   Every move warns first, and the red on the ground is exactly where it hits.
   ================================================================ */
const MOVES={
 fromLevel:3,       // the shamblers on the first streets don't know these tricks
 sweep:{chance:.6,  // how often a shambler sweeps instead of slamming (never twice in a row)
  from:125,         // it can start this far away, and walks in while it winds up
  power:1.25,       // it hits this much harder than a slam
  wind:.95,         // seconds of warning
  reach:124,        // how far the long arms go
  wide:1.8,         // how far around to each side (1.57 would be exactly a half circle)
  time:.3,          // seconds for the arms to go around
  turn:1.7, step:120, lock:.22,   // while it winds up it turns and walks toward Eli, then holds still for the last bit
  rest:1.25},       // how long it is worn out afterwards: a good time to hit it
};
// does this shambler sweep this time? It makes up its mind once before every attack. Only one of them sweeps at a time, so there is always a way out
function wantsSweep(e){
 if(e.type!=='sham'||e.champ||e.minion||e.level<MOVES.fromLevel||e.thought||e.stun>0)return false;
 if(enemies.some(o=>o!==e&&!o.dead&&sweeping(o)&&Math.hypot(o.x-e.x,o.y-e.y)<400))return false;
 e.thought=true;return e.lastMove!=='sweep'&&Math.random()<MOVES.sweep.chance;
}
const sweeping=e=>e.move==='sweep'&&(e.state==='wind'||e.state==='sweep');
function startSweep(e,m){e.thought=false;e.move=e.lastMove='sweep';e.state='wind';e.t=e.t0=windUp(e,MOVES.sweep.wind);e.dir={x:m.ux,y:m.uy};e.side=Math.random()<.5?1:-1;e.hitP=false;}
function updSweep(e,m,dt){
 const W=MOVES.sweep;
 if(e.state==='wind'){
  if(e.t>W.lock){faceEli(e,m,W.turn*dt);if(m.d>62){e.x+=m.ux*W.step*dt;e.y+=m.uy*W.step*dt;}}
  if(e.t<=0){e.state='sweep';e.t=W.time;dust(e.x,e.y+10,5);}
  return;
 }
 // the arms go around. They can only hit Eli at the moment they pass him
 const k=clamp(1-e.t/W.time,0,1),off=turn(Math.atan2(e.dir.y,e.dir.x),Math.atan2(m.uy,m.ux))*e.side;
 if(!e.hitP&&off<=-W.wide+2*W.wide*k){e.hitP=true;if(Math.abs(off)<=W.wide&&m.d<W.reach+P.r*.5)hurtEli(e.dmg*W.power,e);}
 if(e.t<=0){e.state='rec';e.t=W.rest;e.move='';e.sqv=(e.sqv||0)+8;}
}
// which way the arms point during a sweep
function sweepAngle(e){
 const a=Math.atan2(e.dir.y,e.dir.x),W=MOVES.sweep;
 return a+e.side*(e.state==='sweep'?-W.wide+2*W.wide*clamp(1-e.t/W.time,0,1):-W.wide*Math.min(1,(e.t0-e.t)/.3));
}
function drawSweepFloor(e){
 if(!sweeping(e))return;
 const W=MOVES.sweep,a=Math.atan2(e.dir.y,e.dir.x),p=e.state==='wind'?clamp(1-e.t/e.t0,0,1):1,R=W.reach;
 const slice=r=>{ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.arc(e.x,e.y,r,a-W.wide,a+W.wide);ctx.closePath();};
 slice(R);ctx.fillStyle=`rgba(255,60,80,${.1+p*.1})`;ctx.fill();
 if(e.state==='wind'){slice(R*p);ctx.fillStyle='rgba(255,60,80,.22)';ctx.fill();}
 slice(R);ctx.strokeStyle='rgba(255,60,80,.85)';ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.lineDashOffset=-T*70*e.side;ctx.stroke();ctx.setLineDash([]);
 if(e.state==='sweep'){ // the streak behind the arms
  const to=sweepAngle(e),from=a-e.side*W.wide;for(let i=0;i<4;i++){const f=from+(to-from)*i/4;ctx.fillStyle=`rgba(255,244,214,${.14+i*.06})`;ctx.beginPath();ctx.arc(e.x,e.y,R,f,to,e.side<0);ctx.arc(e.x,e.y,R*.55,to,f,e.side>0);ctx.closePath();ctx.fill();}}
}

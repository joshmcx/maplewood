/* ================================================================
   MONSTER MOVES: tricks that stop one dodge from beating everything
     Shambler   SWEEP. It pulls both arms back and a red half circle grows in
                front of it. Rolling sideways isn't enough: roll THROUGH it to
                get behind, or roll back out of the red.
     Mowbeast   FAKE START. If the lane on the ground is short and yellow, the
                engine is only coughing. Wait for the long red one, then roll.
     Critters   TAKE TURNS. They run circles around Eli and jump one by one.
                Watch for the one that turns pink.
     Helmet     BLOCK. It holds a trash can lid in front. Quick taps bounce off.
     shambler   A heavy hit knocks the lid aside, or hit it right after it swings.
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
 fake:{chance:.45,fromLevel:5,time:.65,then:.75},   // Mowbeast: seconds of coughing, then seconds of real warning
 circle:{far:112,speed:.8,gap:.55},                 // critters: how wide they circle, how fast, and the seconds between two jumps
 block:{far:190,hold:1.1,dizzy:1.3,crack:3},        // helmet shambler: how close Eli is when the lid goes up, how long it hides behind it between swings, how long a broken block leaves it dizzy, extra armor cracked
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
 const W=e.sweep||MOVES.sweep;
 if(e.state==='wind'){
  if(e.t>W.lock){faceEli(e,m,W.turn*dt);if(m.d>62){e.x+=m.ux*W.step*dt;e.y+=m.uy*W.step*dt;}}
  if(e.t<=0){e.state='sweep';e.t=W.time;dust(e.x,e.y+10,5);}
  return;
 }
 // the arms go around. They can only hit Eli at the moment they pass him
 const k=clamp(1-e.t/W.time,0,1),off=turn(Math.atan2(e.dir.y,e.dir.x),Math.atan2(m.uy,m.ux))*e.side;
 if(!e.hitP&&off<=-W.wide+2*W.wide*k){e.hitP=true;if(Math.abs(off)<=W.wide&&m.d<sweepReach(e)+P.r*.5)hurtEli(e.dmg*W.power,e);}
 if(e.t<=0){e.state='rec';e.t=W.rest;e.move='';e.sqv=(e.sqv||0)+8;}
}
const sweepReach=e=>e.brain?stanReach(e,'sweep'):MOVES.sweep.reach;
// which way the arms point during a sweep
function sweepAngle(e){
 if(e.state==='spin')return e.spinA;
 const a=Math.atan2(e.dir.y,e.dir.x),W=e.sweep||MOVES.sweep;
 return a+e.side*(e.state==='sweep'?-W.wide+2*W.wide*clamp(1-e.t/W.time,0,1):-W.wide*Math.min(1,(e.t0-e.t)/.3));
}
function drawSweepFloor(e){
 if(e.leap?drawLeapFloor(e):e.brain&&e.brain.floor(e))return;
 if(!sweeping(e))return;
 const W=e.sweep||MOVES.sweep,a=Math.atan2(e.dir.y,e.dir.x),p=e.state==='wind'?clamp(1-e.t/e.t0,0,1):1,R=sweepReach(e);
 const slice=r=>{ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.arc(e.x,e.y,r,a-W.wide,a+W.wide);ctx.closePath();};
 slice(R);ctx.fillStyle=`rgba(255,60,80,${.1+p*.1})`;ctx.fill();
 if(e.state==='wind'){slice(R*p);ctx.fillStyle='rgba(255,60,80,.22)';ctx.fill();}
 slice(R);ctx.strokeStyle='rgba(255,60,80,.85)';ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.lineDashOffset=-T*70*e.side;ctx.stroke();ctx.setLineDash([]);
 if(e.state==='sweep'){ // the streak behind the arms
  const to=sweepAngle(e),from=a-e.side*W.wide;for(let i=0;i<4;i++){const f=from+(to-from)*i/4;ctx.fillStyle=`rgba(255,244,214,${.14+i*.06})`;ctx.beginPath();ctx.arc(e.x,e.y,R,f,to,e.side<0);ctx.arc(e.x,e.y,R*.55,to,f,e.side>0);ctx.closePath();ctx.fill();}}
}

/* ---------- critters take turns ---------- */
let critNext=0;
function updCritter(e,m){
 const C=MOVES.circle;if(critNext>T+3)critNext=0;
 if(e.minion){if(m.d<180&&e.cd<=0&&mayAttack(e)){e.state='wind';e.t=windUp(e,m.S.wind);e.dir={x:m.ux,y:m.uy};}else m.step(m.ux,m.uy,m.d<180?.3:1);return;}   // Glord's helpers just go for it
 if(m.d<190&&e.cd<=0&&T>=critNext&&clearLine(e.x,e.y,P.x,P.y)&&mayAttack(e)){critNext=T+C.gap;e.state='wind';e.t=windUp(e,m.S.wind);e.dir={x:m.ux,y:m.uy};return;}
 if(m.d>C.far+50||!clearLine(e.x,e.y,P.x,P.y)){m.step(m.ux,m.uy);return;}
 const way=Math.sin(e.wob)>0?1:-1,pull=clamp((m.d-C.far)/40,-1,1),x=-m.uy*way+m.ux*pull,y=m.ux*way+m.uy*pull,l=Math.hypot(x,y)||1;
 const x0=e.x,y0=e.y;m.step(x/l,y/l,C.speed);if(blocked(e.x+x/l*14,e.y+y/l*14)){e.x=x0;e.y=y0;e.wob+=Math.PI;}   // turn around at a wall
}

/* ---------- the helmet shambler's block ---------- */
const blocking=e=>e.type==='armor'&&e.armor>0&&e.state==='chase'&&!(e.stun>0)&&Math.hypot(P.x-e.x,P.y-e.y)<MOVES.block.far;
// returns true if the hit bounced off
function blockHit(e,crackN,fromBullet){
 if(!blocking(e))return false;
 const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,x=e.x+dx/d*18,y=e.y+dy/d*14+4;
 if(!fromBullet&&(P.swing&&P.swing.heavy||crackN>=5)){ // a slammer
  e.stun=MOVES.block.dizzy;e.armor=Math.max(1,e.armor-MOVES.block.crack);shake=Math.max(shake,7);float(e.x,e.y-e.r-44,'Block broken!','#ffcf3b',1.2);dust(x,y,8,120);return false;
 }
 sfx('clang');e.lidT=.18;parts.push({x,y,vx:0,vy:0,t:.14,life:.14,col:'#e8eefc',r:15,pow:true,rot:Math.random()*6});
 float(x,y-26,'clang!','#c9cdd6');if(!fromBullet)push(dx/d,dy/d,9);return true;
}
function drawLid(e,C,lx,ly){
 e.lidUp=toward(e.lidUp||0,blocking(e)?1:0,12,1/60);if(e.lidT>0)e.lidT-=1/60;
 const u=e.lidUp,k=e.lidT>0?e.lidT/.18:0,side=lx>=0?-1:1,bob=-Math.abs(Math.sin(e.wk||0))*2*(e.mv||0);
 const x=e.x+(lx*19)*u+side*17*(1-u)-lx*k*6,y=e.y+(9+ly*7)*u+10*(1-u)+bob-ly*k*5;
 ctx.save();ctx.translate(x,y);ctx.rotate(k*Math.sin(T*70)*.12);
 const w=(8+Math.abs(ly)*7)*u+7*(1-u),h=13*u+10*(1-u);
 ctx.beginPath();ctx.ellipse(0,0,w,h,0,0,6.283);inked(k>0?'#fff':C('#9aa3b5'),2.4);
 ctx.beginPath();ctx.ellipse(-lx*1.5,-1,w*.68,h*.68,0,0,6.283);ctx.fillStyle=C('#c9d1e0');ctx.fill();
 rr(ctx,-3+lx*2,-4,6,8,2);inked(C('#6f7787'),1.6);ctx.restore();
}

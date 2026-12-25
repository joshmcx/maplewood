/* ================================================================
   THE THREE TRICKY MONSTERS
   Each one asks Eli to fight in a different way:
     Mowbeast     WHERE you stand matters. Its front is all metal teeth, so
                  dodge its charge and hit it from behind. If it charges into
                  a wall (or a car, or a tree) it gets dizzy: free hits!
     Wobbler      WHERE you pop it matters. It splits into three little ones.
     Hollerhorn   WHO you hit first matters. It can't hurt you, but its
                  yelling makes every monster near it faster and meaner.
   Their numbers are in ETYPES (1-tune.js). Where they live is in packs.js.
   ================================================================ */

/* ---------- fighting in groups ---------- */
// only a few monsters may attack at the same moment. The rest circle and wait, so a big group is hard but fair
const ATTACKING={wind:1,sweep:1,lunge:1,charge:1,hop:1};
let attackersNow=0;
let chasersNow=0;
function countAttackers(){attackersNow=chasersNow=0;for(const e of enemies)if(!e.dead&&!e.minion){if(e.type!=='horn'&&ATTACKING[e.state])attackersNow++;if(e.type!=='mini'&&e.state!=='idle'&&e.state!=='home')chasersNow++;}}
// groups fight one at a time: a new group only joins in if there's room for all of it. Otherwise only the ones Eli walks right up to do
const roomFor=e=>!hunted()&&(chasersNow<1||chasersNow+enemies.filter(o=>!o.dead&&sameGroup(o,e)&&(o.state==='idle'||o.state==='home')).length<=TUNE.crowd);   // hunted = the Hall Monitor is here: invader.js
function notices(e,d){return e.minion||e.champ||d<TUNE.crowdNear||roomFor(e);}
const sameGroup=(a,b)=>a.group!==undefined&&a.group===b.group;
function mayAttack(e){
 if(e.minion)return true;                                   // Glord's helpers don't wait for anybody
 if(attackersNow>=TUNE.attackers+(night()?1:0))return false;
 attackersNow++;return true;
}
// when one monster spots Eli, its friends look up too
function wakePack(e,far){if(!e.champ&&!roomFor(e))return;for(const o of enemies)if(o!==e&&!o.dead&&o.state==='idle'&&!playsMailbox(o)&&sameGroup(o,e)&&Math.hypot(o.x-e.x,o.y-e.y)<far){o.state='chase';o.notice=1;o.lostT=0;chasersNow++;o.alert=5;o.cd=Math.max(o.cd,.4+Math.random());}}
const windUp=(e,secs)=>secs*(e.hype>0?.78:1);               // yelled-at monsters attack sooner
// is the way from a to b free of walls?
function clearLine(ax,ay,bx,by){const d=Math.hypot(bx-ax,by-ay),n=Math.ceil(d/30);for(let i=1;i<n;i++)if(blocked(ax+(bx-ax)*i/n,ay+(by-ay)*i/n))return false;return true;}

/* ---------- finding a way around houses and fences ----------
   Like water spreading out from Eli: every open square remembers how many squares it is from him.
   A monster that can't walk straight at Eli steps to the neighbor square with the smallest number. */
const CELL=40,openCells=new Map();
let flow=new Map(),flowAt='',flowT=-9;
function openCell(cx,cy){
 const k=cx+','+cy;let v=openCells.get(k);
 if(v===undefined){const x=(cx+.5)*CELL,y=(cy+.5)*CELL;v=true;for(const w of nearby(x,y,18))if(w.w!==undefined?Math.hypot(x-clamp(x,w.x,w.x+w.w),y-clamp(y,w.y,w.y+w.h))<17:Math.hypot(x-w.x,y-w.y)<w.r+17){v=false;break;}openCells.set(k,v);}
 return v;
}
// right next to Eli the squares may be tight (he can stand against a wall), but never let the path go through something solid
function squeeze(x,y,u,v,n){const m=c=>(c+.5)*CELL;return!blocked(m(u),m(v))&&(n<1?clearLine(P.x,P.y,m(u),m(v)):clearLine(m(x),m(y),m(u),m(v)));}
function spreadFlow(){
 const px=Math.floor(P.x/CELL),py=Math.floor(P.y/CELL),at=px+','+py;if(at===flowAt&&T-flowT<2&&T>=flowT)return;
 flowAt=at;flowT=T;flow=new Map([[at,0]]);const q=[[px,py]];
 for(let i=0;i<q.length;i++){const[x,y]=q[i],n=flow.get(x+','+y);
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b,k=u+','+v;if(flow.has(k)||Math.abs(u-px)>17||Math.abs(v-py)>17||!(openCell(u,v)||n<2&&squeeze(x,y,u,v,n)))continue;flow.set(k,n+1);q.push([u,v]);}}
}
// can it walk straight to Eli?
function straight(e,d){const n=Math.ceil(d/24);for(let i=1;i<n;i++){const x=e.x+(P.x-e.x)*i/n,y=e.y+(P.y-e.y)*i/n;if(i*24>30&&d-i*24>30&&!openCell(Math.floor(x/CELL),Math.floor(y/CELL)))return false;}return true;}
function wayTo(e,d,ux,uy){
 if(!(e.wayT>T&&e.wayT<T+1)){e.wayT=T+.2+Math.random()*.1;e.around=d>70&&!(straight(e,d)&&clearLine(e.x,e.y,P.x,P.y));}
 if(!e.around)return{x:ux,y:uy};
 spreadFlow();
 const cx=Math.floor(e.x/CELL),cy=Math.floor(e.y/CELL);let best=flow.get(cx+','+cy)??999,bx=0,by=0;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const n=flow.get((cx+a)+','+(cy+b));if(n===undefined||n>=best)continue;
  if(a&&b&&!(flow.has((cx+a)+','+cy)&&flow.has(cx+','+(cy+b))))continue;best=n;bx=a;by=b;}
 if(!bx&&!by)return{x:ux,y:uy};
 const x=(cx+bx+.5)*CELL-e.x,y=(cy+by+.5)*CELL-e.y,l=Math.hypot(x,y)||1;return{x:x/l,y:y/l};
}

/* ---------- brains ----------
   m has: d = how far Eli is, ux,uy = which way Eli is, step(x,y,speed) = walk, S = this monster's numbers */
const BRAINS={
 mow(e,m,dt){
  if(e.state==='chase'){ // roll into position, always turning its teeth toward Eli
   faceEli(e,m,2.4*dt);
   if(m.d>250||!clearLine(e.x,e.y,P.x,P.y))m.step(m.ux,m.uy);   // too far away, or something is in the way
   else if(m.d<120)m.step(-m.ux,-m.uy,.8);
   if(e.cd<=0&&m.d<330&&clearLine(e.x,e.y,P.x,P.y)&&mayAttack(e)){e.state='wind';const f=MOVES.fake;e.fake=!e.champ&&!e.faked&&e.level>=f.fromLevel&&Math.random()<f.chance;e.faked=e.fake;e.t=e.t0=windUp(e,e.fake?f.time:m.S.wind);}
  }else if(e.state==='wind'){ // rev the engine. It stops turning just before it goes, and that's the moment to roll
   if(e.t>.25)faceEli(e,m,3.5*dt);
   if(Math.random()<dt*20)dust(e.x-e.dir.x*22,e.y-e.dir.y*16+8,1);
   if(e.t<=0&&e.fake){e.fake=false;e.t=e.t0=windUp(e,MOVES.fake.then);e.vx+=e.dir.x*190;e.vy+=e.dir.y*190;e.sqv=(e.sqv||0)+9;dust(e.x-e.dir.x*20,e.y+8,7);float(e.x,e.y-e.r-26,'putt putt','#ffcf3b');}   // that was only the fake start: see moves.js
   else if(e.t<=0){e.state='charge';e.t=1.05;e.hitP=false;e.bowled=new Set();}
  }else if(e.state==='charge'){
   e.x+=e.dir.x*430*dt;e.y+=e.dir.y*430*dt;
   if(Math.random()<dt*30)dust(e.x-e.dir.x*20,e.y+10,1);
   if(!e.hitP&&m.d<e.r+P.r+3){e.hitP=true;hurtEli(e.dmg,e);}
   // it doesn't care who is in the way, so Eli can trick it into bowling over its friends
   for(const o of enemies)if(o!==e&&!o.dead&&!e.bowled.has(o)&&Math.abs(o.x-e.x)<60&&Math.hypot(o.x-e.x,o.y-e.y)<e.r+o.r+4){e.bowled.add(o);bowlOver(o,e);}
   collide(e);
   if(e.hitWall){e.state='rec';e.t=.4;e.cd=1.6;e.stun=1.9;e.sqv+=16;shake=Math.max(shake,8);dust(e.x,e.y,10,120);float(e.x,e.y-e.r-26,'BONK!','#ffcf3b');}
   else if(e.t<=0){if((e.champ||e.rare)&&!e.again){e.again=true;e.state='wind';e.t=.6;}else{e.again=false;e.state='rec';e.t=1.1;e.cd=1.6;}}   // Old Rusty turns around for a second go
  }
 },
 jelly(e,m){hopper(e,m,190,.5,e.champ?84:56);},
 mini(e,m){hopper(e,m,120,.36,28);},
 horn(e,m,dt){
  const pals=enemies.filter(o=>o!==e&&!o.dead&&o.type!=='horn'&&(sameGroup(o,e)||o.state!=='idle'&&o.state!=='home')&&Math.hypot(o.x-e.x,o.y-e.y)<HOLLER);
  if(e.state==='chase'){
   if(!pals.length){ // nobody left to yell at. Run away!
    if(!e.scared){e.scared=true;float(e.x,e.y-34,'Uh oh.','#ffcf3b',1.4);}
    m.step(-m.ux,-m.uy,1.7);return;
   }
   if(m.d<210)m.step(-m.ux,-m.uy,1.25);else if(m.d>330)m.step(m.ux,m.uy);else m.step(-m.uy*Math.sin(e.wob),m.ux*Math.sin(e.wob),.5);
   if(e.cd<=0){e.state='wind';e.t=m.S.wind;}
  }else if(e.state==='wind'&&e.t<=0){
   e.state='chase';e.cd=6.5;e.atkT=.5;e.sqv-=9;e.holler=.5;
   float(e.x,e.y-36,'GET HIM!!','#ff8a3d',1.4);
   for(const o of pals){o.hype=5;o.sqv=(o.sqv||0)-6;if(o.state==='idle'||o.state==='home'){o.state='chase';}o.alert=6;}
  }
 },
};
const HOLLER=320;   // how far a Hollerhorn's yell reaches
// turn toward Eli, but only so fast. That's why rolling around behind it works
function faceEli(e,m,most){const a=Math.atan2(e.dir.y,e.dir.x),b=a+clamp(turn(a,Math.atan2(m.uy,m.ux)),-most,most);e.dir={x:Math.cos(b),y:Math.sin(b)};}
// Wobblers of both sizes: creep closer, squash down, then jump to where Eli is standing
function hopper(e,m,far,air,splash){
 if(e.state==='chase'){
  if(m.d<far&&e.cd<=0&&mayAttack(e)){e.state='wind';e.t=windUp(e,m.S.wind);e.tx=P.x;e.ty=P.y;}
  else if(m.d<far*.55)m.step(-m.uy*Math.sin(e.wob),m.ux*Math.sin(e.wob),.7);
  else m.step(m.ux,m.uy);
 }else if(e.state==='wind'){
  if(e.t>.12){const lead=P.rollT>0?0:air*.55;e.tx=toward(e.tx,P.x+P.vx*lead,14,m.dt);e.ty=toward(e.ty,P.y+P.vy*lead,14,m.dt);}   // it guesses where Eli is going, then makes up its mind
  if(e.t<=0){e.state='hop';e.t=e.air=air;e.vx=e.vy=0;e.hx0=(e.tx-e.x)/air;e.hy0=(e.ty-e.y)/air;e.splash=splash;}
 }else if(e.state==='hop'){
  const dt=m.dt;e.x+=e.hx0*dt;e.y+=e.hy0*dt;
  if(e.t<=0){
   e.state='rec';e.t=.9;e.cd=1.3+Math.random()*.8;e.sqv+=e.type==='jelly'?15:10;dust(e.x,e.y+8,e.type==='jelly'?10:4,80);
   if(e.type==='jelly'){shake=Math.max(shake,4);parts.push({x:e.x,y:e.y+6,vx:0,vy:0,t:.35,col:'#fff',r:splash*.4,ring:true});}
   if(Math.hypot(P.x-e.x,P.y-e.y)<splash+P.r*.6)hurtEli(e.dmg,e);
  }
 }
}
// a Mowbeast ran into another monster
function bowlOver(o,by){
 const a=Math.atan2(o.y-by.y,o.x-by.x);if(o.type==='fizz'){launchFizz(o,o.x-by.x,o.y-by.y,by);return;}o.vx+=Math.cos(a)*420;o.vy+=Math.sin(a)*420;o.flash=.12;o.hp-=by.dmg;o.sqv=(o.sqv||0)+14;
 float(o.x,o.y-o.r-22,'Oof!','#fff');
 if(o.hp<=0)beat(o,Math.cos(a),Math.sin(a),2);else if(o.type!=='mow'){o.state='rec';o.t=.8;}
}
// a Mowbeast's front is metal. Hits there barely count, unless it's dizzy or the hit is a real slammer
function mowGuard(e,dmg,crackN,fromX,fromY){
 if(kneeling(e)||e.hidden||e.dizzy)return dmg;   // on its knee or dizzy it can't guard
 if(e.stun>0)return dmg*1.5;
 const dx=fromX-e.x,dy=fromY-e.y,d=Math.hypot(dx,dy)||1;
 if((dx*e.dir.x+dy*e.dir.y)/d<.25||crackN>=5)return dmg;
 sfx('clang',.6);if(!(e.clankT>T)){e.clankT=T+.5;float(e.x,e.y-e.r-30,seenTypes.mowTip?'clank':'Hit it from behind!','#c9cdd6',seenTypes.mowTip?1:1.6);seenTypes.mowTip=1;}
 return dmg*.3;
}
// a big Wobbler pops into three little ones
function split(e){
 const a0=Math.random()*6.283;
 const n=e.champ?5:3;for(let i=0;i<n;i++){const a=a0+i*6.283/n,k=makeMonster('mini',e.x+Math.cos(a)*14,e.y+Math.sin(a)*14);
  k.hx=e.hx;k.hy=e.hy;k.vx=Math.cos(a)*240;k.vy=Math.sin(a)*240;k.state='chase';k.alert=6;k.stun=.35;k.cd=.35+i*.35;collide(k);enemies.push(k);}
}

/* ================================================================
   HOW THEY LOOK
   ================================================================ */
// a lawnmower that grew teeth. It turns, so you can always see which end is the dangerous one
function drawMow(e,C,lx,ly){
 if(e.hats)return;   // turbo.js draws all three
 if(e.hidden){drawRustyHat(e.x,e.y-34+Math.sin(T*9)*1.5,C,Math.sin(T*5)*.1);return;}
 const fake=e.state==='wind'&&e.fake,wind=e.state==='wind'&&!fake,go=e.state==='charge',a=Math.atan2(e.dir.y,e.dir.x),c=Math.cos(a),s=Math.sin(a),K=.78;
 const q=wind?Math.sin(T*70)*1.6:go?Math.sin(T*50)*1.1:Math.sin(T*22)*.5;
 if(wind&&!e.brain){ // the lane it will charge down
  const p=clamp(1-e.t/(e.t0||ETYPES.mow.wind),0,1);ctx.save();ctx.translate(e.x,e.y+6);ctx.rotate(a);
  ctx.fillStyle=`rgba(255,60,80,${.1+p*.16})`;ctx.fillRect(18,-20,380,40);ctx.fillStyle='rgba(255,60,80,.28)';ctx.fillRect(18,-20,380*p,40);
  ctx.strokeStyle='rgba(255,60,80,.8)';ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.lineDashOffset=-T*90;ctx.beginPath();ctx.moveTo(18,-20);ctx.lineTo(398,-20);ctx.moveTo(18,20);ctx.lineTo(398,20);ctx.stroke();ctx.setLineDash([]);ctx.restore();}
 if(fake){ // only coughing: a short yellow lane, and no exclamation mark
  ctx.save();ctx.translate(e.x,e.y+6);ctx.rotate(a);ctx.fillStyle='rgba(255,207,59,.2)';ctx.fillRect(18,-20,92,40);ctx.strokeStyle='rgba(255,207,59,.9)';ctx.lineWidth=3;ctx.setLineDash([5,10]);ctx.strokeRect(18,-20,92,40);ctx.setLineDash([]);ctx.restore();}
 // at(forward,sideways,up): a spot on the mower, whichever way it is facing
 const at=(f,w,u)=>[e.x+q+c*f-s*w,e.y+6+(s*f+c*w)*K-(u||0)];
 const shape=(pts,col,lw)=>{ctx.beginPath();for(const p of pts)ctx.lineTo(...at(...p));ctx.closePath();inked(col,lw);};
 const handle=()=>{ctx.lineCap='round';ctx.lineJoin='round';for(const[w,col]of[[7,OUT],[3.4,C('#c9cdd6')]]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(...at(-14,-10,8));ctx.lineTo(...at(-34,-9,30));ctx.lineTo(...at(-34,9,30));ctx.lineTo(...at(-14,10,8));ctx.stroke();}
  ctx.strokeStyle=C('#2a2440');ctx.lineWidth=5.5;ctx.beginPath();ctx.moveTo(...at(-34,-6,30));ctx.lineTo(...at(-34,6,30));ctx.stroke();};
 const wheel=(f,w)=>{const[x,y]=at(f,w,-1);ctx.beginPath();ctx.ellipse(x,y,6.5,7,0,0,6.283);inked(C('#2a2440'),2);circle(x,y,2.6,C('#ffcf3b'));};
 const teeth=()=>{const o=go||wind?6+Math.sin(T*40)*2.5:4;shape([[17,-17,9],[25,-15,2],[25,15,2],[17,17,9]],'#3a1430',2.2);
  for(let i=-2;i<=2;i++){const w=i*6.2;ctx.beginPath();ctx.moveTo(...at(18,w-3,9));ctx.lineTo(...at(24+o*.6,w,4));ctx.lineTo(...at(18,w+3,9));ctx.closePath();inked(C('#fffbe0'),1.4);}};
 if(s>0)handle();                       // the far end gets drawn first
 if(s<=0)teeth();
 const ws=[[-13,-17],[-13,17],[13,-17],[13,17]].sort((m,n)=>(s*m[0]+c*m[1])-(s*n[0]+c*n[1]));wheel(...ws[0]);wheel(...ws[1]);
 const red=C(e.stun>0?'#d98a7a':e.turbo?'#4a5170':e.brain?'#b8623a':'#e84a4a'),deck=[[-18,-14],[-13,-18],[14,-18],[20,-12],[20,12],[14,18],[-13,18],[-18,14]];
 shape(deck.map(p=>[...p,2]),C(e.turbo?'#262a40':e.brain?'#7d3f28':'#a82f3a'),2.6);shape(deck.map(p=>[p[0]*.97,p[1]*.97,10]),red,2.2);
 if(e.turbo){for(const w of[-11,11])shape([[17,w-3.5,10.5],[-2,w-6,10.5],[-12,w,10.5],[-2,w+6,10.5],[17,w+3.5,10.5]],C('#ff8a3d'),1.6);   // flames painted on, and real ones out of his pipes
  for(const w of[-9,9]){const[x,y]=at(-20,w,9),h=8+Math.random()*7+(wind||go?12:0);for(const[q,col]of[[1,'#ff6a2b'],[.55,'#ffe27a']])circle(x-c*h*.5*q,y-s*h*.4*q,h*.42*q,col);}}
 wheel(...ws[2]);wheel(...ws[3]);
 {const[x,y]=at(-5,0,14);ctx.beginPath();ctx.ellipse(x,y,9.5,8,0,0,6.283);inked(C('#5c6370'),2);ctx.beginPath();ctx.ellipse(x,y-5,6,3.6,0,0,6.283);inked(C('#22222c'),1.6);  // the engine
  for(let i=0;i<3;i++){const g=(T*(wind||go?2.4:.8)+i/3)%1;circle(x-c*g*12+Math.sin(i*9+T)*2,y-8-g*20,2+g*4,`rgba(90,80,110,${(1-g)*.45})`);}}
 for(let i=0;i<4;i++){const[x,y]=at(-15+i*2,-9+i*6,10);ctx.strokeStyle=C('#4fbf3a');ctx.lineWidth=2.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(i-1.5)*2.4,y-6);ctx.stroke();}  // grass stuck on top
 if(s>0)teeth();
 if(s<=0)handle();
 if(s>-.75)for(const o of[-1,1]){const[x,y]=at(9,o*7.5,17);ctx.beginPath();ctx.arc(x,y,5.6,0,6.283);inked('#fffbe0',1.8);
  if(e.stun>0){ctx.strokeStyle='#111';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(x-2.5,y-2.5);ctx.lineTo(x+2.5,y+2.5);ctx.moveTo(x+2.5,y-2.5);ctx.lineTo(x-2.5,y+2.5);ctx.stroke();}
  else{circle(x+c*2.2,y+s*2,2.4,wind||go?'#ff2b2b':'#111');glowEye(e,x,y,5.2);ctx.strokeStyle=OUT;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(x-5,y-(o*(c>=0?1:1)>0?4:7));ctx.lineTo(x+5,y-(o>0?7:4));ctx.stroke();}}
 if(e.brain)drawRustyHat(...at(-5,0,30),C,c*.12);
 if(wind)bang(e.x,e.y-(e.brain?62:46));
}
// a big see-through jelly. Look inside: that's three little ones waiting to pop out (and a sock)
function drawJelly(e,C,lx,ly){
 const big=e.type==='jelly',r=e.r,wind=e.state==='wind',hop=e.state==='hop',k=hop?1-e.t/e.air:0,up=hop?Math.sin(k*Math.PI)*(big?70:34):0,wb=Math.sin(T*4+e.wob);
 if((wind||hop)&&!e.brain){const R=(e.champ?84:big?56:28),p=wind?clamp(1-e.t/ETYPES[e.type].wind,0,1)*.5:.5+k*.5;ctx.strokeStyle='rgba(255,60,80,.8)';ctx.lineWidth=2.5;ctx.setLineDash([7,6]);ctx.beginPath();ctx.ellipse(e.tx,e.ty+6,R,R*.8,0,0,6.283);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='rgba(255,60,80,.24)';ctx.beginPath();ctx.ellipse(e.tx,e.ty+6,R*p,R*.8*p,0,0,6.283);ctx.fill();}
 const walk=Math.abs(Math.sin(e.wk||0))*(e.mv||0),sq=e.flat?.72:e.brain?wb*.045+walk*.1:wind?.28:hop?-.16:wb*.045+walk*.12-(e.state==='rec'?-.1:0);
 ctx.save();ctx.translate(e.x,e.y+r*.75-up);ctx.scale(1+sq*.8,1-sq);
 const dome=()=>{ctx.beginPath();ctx.moveTo(-r*1.08,-r*.25);ctx.bezierCurveTo(-r*1.1,-r*2.1,r*1.1,-r*2.1,r*1.08,-r*.25);ctx.bezierCurveTo(r*1.05,r*.16,r*.5,r*.02,r*.36,r*.1);ctx.bezierCurveTo(r*.1,r*.22,-r*.2,r*.02,-r*.4,r*.1);ctx.bezierCurveTo(-r*.7,r*.18,-r*1.05,r*.12,-r*1.08,-r*.25);ctx.closePath();};
 dome();ctx.fillStyle=C(wind?'rgba(255,140,170,.86)':e.hungry?e.held?'rgba(150,80,215,.5)':'rgba(150,80,215,.86)':'rgba(70,205,210,.82)');ctx.fill();
 if(e.held)drawInBelly(r);
 if(big&&!(e.flash>0)&&!e.held){
  const n=e.brain?Math.max(1,Math.round(e.hp/e.maxHp*9)):3;for(let i=0;i<n;i++){const a=T*.7+i*6.283/n+e.wob,x=Math.cos(a)*r*.52,y=-r*.62+Math.sin(a)*r*.22;circle(x,y,5.6,'rgba(18,120,140,.75)');circle(x-1.8,y-1,1.2,'#eaffff');circle(x+1.8,y-1,1.2,'#eaffff');}
  ctx.save();ctx.translate(r*.42,-r*1.12+wb*1.5);ctx.rotate(.5+wb*.1);ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(-2.5,-6,5,9);ctx.fillRect(-2.5,1,9,4.5);ctx.fillStyle='#e84a4a';ctx.fillRect(-2.5,-5,5,2);ctx.restore();}
 dome();ctx.lineWidth=big?2.6:2;ctx.strokeStyle=OUT;ctx.stroke();
 oval(-r*.45,-r*1.15,r*.26,r*.13,'rgba(255,255,255,.75)',-.6);circle(-r*.72,-r*.72,r*.07,'rgba(255,255,255,.7)');
 const ex=lx*r*.24,ey=-r*(big?1.02:.85)+ly*r*.12,es=e.brain?r*.17:big?4.6:2.9;
 for(const o of[-1,1]){ctx.beginPath();ctx.arc(ex+o*es*1.45,ey,es,0,6.283);inked('#fffbe0',1.6);circle(ex+o*es*1.45+lx*es*.4,ey+ly*es*.35,es*.5,'#111');glowEye(e,ex+o*es*1.45,ey,es);}
 if(e.brain&&!e.flat)mamaFace(e,C,r,ex,ey,es);else{ctx.beginPath();ctx.ellipse(ex,ey+es*1.75,es*(wind?.9:.75),es*(wind||hop?.8:.35),0,0,6.283);ctx.fillStyle='#17414f';ctx.fill();}
 ctx.restore();
 if(wind&&big)bang(e.x,e.y-r*2-12);
}
// a small round loudmouth with a traffic cone for a megaphone
function drawHorn(e,C,lx,ly){
 const wind=e.state==='wind',p=wind?clamp(1-e.t/ETYPES.horn.wind,0,1):0,wk=(e.wk||0)*1.5,mv=e.mv||0,bob=Math.abs(Math.sin(wk))*4*mv+Math.sin(T*3+e.wob)*.8,puff=1+p*.32-(e.atkT||0)*.4,run=e.scared;
 if(wind){ctx.strokeStyle=`rgba(255,160,60,${.35+p*.4})`;ctx.lineWidth=2.5;ctx.setLineDash([10,10]);ctx.lineDashOffset=T*30;ctx.beginPath();ctx.arc(e.x,e.y,HOLLER*(1-p*.0),0,6.283);ctx.stroke();ctx.setLineDash([]);}
 if(e.holler>0){e.holler-=1/60;const k=1-e.holler/.5;for(let i=0;i<3;i++){const R=HOLLER*Math.max(0,k-i*.13);ctx.strokeStyle=`rgba(255,190,80,${(1-k)*.8})`;ctx.lineWidth=6-i*1.5;ctx.beginPath();ctx.arc(e.x,e.y,R,0,6.283);ctx.stroke();}}
 const dx=run?-lx:lx,dy=run?-ly:ly;
 ctx.save();ctx.translate(e.x+(wind?Math.sin(T*60)*p*1.5:0),e.y);
 for(const o of[-1,1]){ctx.beginPath();ctx.ellipse(o*6+dx*Math.sin(wk+o)*4*mv,13-Math.max(0,Math.sin(wk+(o>0?3.14:0)))*4*mv,5,3.2,0,0,6.283);inked(C('#b85a1e'),1.8);}
 ctx.translate(0,-bob);
 const cone=()=>{const f=(run?.35:1)*(1+p*.25+(e.atkT||0)*.6);ctx.save();ctx.translate(dx*13,-1+dy*8+Math.abs(dx)*4);ctx.rotate(Math.atan2(dy*.85,dx));ctx.scale(f,f);
  ctx.beginPath();ctx.moveTo(-2,-3.5);ctx.lineTo(19,-10);ctx.lineTo(19,10);ctx.lineTo(-2,3.5);ctx.closePath();inked(C('#ff6b2b'),2.2);
  ctx.beginPath();ctx.moveTo(6,-6);ctx.lineTo(12,-7.8);ctx.lineTo(12,7.8);ctx.lineTo(6,6);ctx.closePath();ctx.fillStyle=C('#fff');ctx.fill();
  ctx.beginPath();ctx.ellipse(19,0,4,11,0,0,6.283);inked(C('#8a2f10'),2);
  for(const o of[-1,1]){ctx.beginPath();ctx.arc(3,o*6,3.6/Math.max(.6,f),0,6.283);inked(C(wind?'#ff8a5a':'#f2b53a'),1.8);}   // two little hands holding it
  ctx.restore();};
 if(dy<0)cone();
 ctx.save();ctx.scale(puff,puff);
 ctx.beginPath();ctx.ellipse(0,-3,e.r,e.r*.98,0,0,6.283);inked(C(wind?'#ff8a5a':'#f2b53a'),2.6);
 oval(-5,-10,5,3,'rgba(255,255,255,.4)',-.5);
 for(const[x,y]of[[-9,3],[8,5],[3,-14]])circle(x,y,2,'rgba(150,80,0,.35)');
 // hair sticking up and a whistle on a string
 ctx.strokeStyle=OUT;ctx.lineWidth=2.4;ctx.lineCap='round';for(const o of[-1,0,1]){ctx.beginPath();ctx.moveTo(o*3,-17);ctx.lineTo(o*6,-24+Math.sin(T*5+o));ctx.stroke();}
 if(dy>-.7){for(const o of[-1,1]){const x=dx*4+o*5.5,y=-9+dy*2;ctx.beginPath();ctx.arc(x,y,run?5:4.2,0,6.283);inked('#fffbe0',1.6);circle(x+dx*1.5,y+dy*1.4,run?1.4:2,'#111');}
  if(!run){ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(dx*4-10,-15);ctx.lineTo(dx*4-3,-12);ctx.moveTo(dx*4+10,-15);ctx.lineTo(dx*4+3,-12);ctx.stroke();}}
 ctx.restore();
 if(dy>=0)cone();
 ctx.restore();
 if(wind)bang(e.x,e.y-44);
}
// little angry marks over a monster that has been yelled at
function drawHype(e,top){
 const y=e.y-e.r-top-6+Math.sin(T*9+e.wob)*1.5;ctx.lineCap='round';ctx.lineJoin='round';
 for(const[w,col]of[[5.5,OUT],[2.6,'#ff8a3d']]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();for(const o of[-1,1]){ctx.moveTo(e.x+o*15,y+9);ctx.lineTo(e.x+o*20,y+4);ctx.lineTo(e.x+o*16,y+1);ctx.lineTo(e.x+o*21,y-5);}ctx.stroke();}
}

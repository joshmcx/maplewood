/* ================================================================
   QUEEN CLAWDIA, the comeback of Clawdia (how comebacks work: again.js)
   The top of the lighthouse washed up on the beach, and guess who is wearing it.
   She still does everything from clawdia.js, and she has one new trick:
     THE LAMP  Her light goes all the way around, and it burns. The empty shells on the beach stop it!
              So stand behind one, or roll through the light. Eli can still smash the shells.
              But then there's nothing left to hide behind. In the second half there are two lights.
   Red on the ground is exactly where the light burns. Change the numbers and see what happens!
   ================================================================ */
const QUEEN={
 hp:52000, dmg:200, goo:17000, see:260, guns:2.2,
 lamp:{from:440,wind:1.1,time:5,turn:1.3,wide:.12,far:460,rest:1.5,power:.85,wait:[6,8],shell:36},   // turn = how fast the light goes around. shell = how much room there is behind a shell
};
CLAW.lamp=QUEEN.lamp;SHELLCOL.lamp='#ff5f6d';
const QUEENBRAIN={upd:updQueen,hit:(e,dmg,from)=>clawHit(e,evenGuns(QUEEN,dmg,from),from),hurt:clawHurt,floor:drawQueenFloor,pose:poseQueen,draw:drawQueen,balance:CLAW.balance,
 reset(e){CLAWBRAIN.reset(e);Object.assign(e,{shell:'lamp',lampT:1.5});freshShells(e);}};
function makeQueen(e){makeClaw(e);e.queen=true;comeBack(e,QUEENBRAIN,QUEEN);}

// how far the light gets in one direction: until the first shell or wall
function lightFar(e,a){
 const c=Math.cos(a),s=Math.sin(a);let L=QUEEN.lamp.far;
 for(const q of e.shells){if(q.wet>0)continue;const x=q.x-e.x,y=q.y-16-e.y,al=x*c+y*s,off=Math.abs(x*s-y*c),R=QUEEN.lamp.shell;if(al>0&&off<R)L=Math.min(L,Math.max(0,al-Math.sqrt(R*R-off*off)*.4));}
 for(let r=40;r<L;r+=20)if(blocked(e.x+c*r,e.y+s*r))return r;
 return L;
}
const lights=e=>e.half?[e.lampA,e.lampA+Math.PI]:[e.lampA];
function updQueen(e,m,dt){
 const K=QUEEN.lamp;e.lampT-=dt;
 if(e.state==='wind'&&e.move==='lamp'){hitShells(e);if(e.t<=0){e.state='light';e.move='lamp';e.t=e.t0=K.time;}return;}
 if(e.state==='light'){
  e.alert=6;hitShells(e);for(const s of e.shells){s.wob=Math.max(0,s.wob-dt);if(s.wet>0)s.wet-=dt;}
  if(phase!=='play'){e.state='chase';e.move='';return;}
  e.lampA+=e.lampWay*K.turn*dt;const at=Math.atan2(P.y-e.y,P.x-e.x);
  if(lights(e).some(a=>Math.abs(turn(a,at))<K.wide+P.r*.35/Math.max(40,m.d))&&m.d<lightFar(e,at)+P.r*.3)hurtEli(e.dmg*K.power,e);
  if(e.t<=0){e.lampT=K.wait[0]+Math.random()*(K.wait[1]-K.wait[0]);clawRest(e,K.rest);e.dizzy=true;}
  return;
 }
 if(e.state==='chase'&&e.shell==='lamp'&&phase==='play'&&e.cd<=0&&m.d<K.from){
  if(e.lampT<=0){clawStart(e,m,'lamp');e.lampWay=Math.random()<.5?1:-1;e.lampA=Math.atan2(m.uy,m.ux)-e.lampWay*(e.half?1.35:1.9);float(e.x,e.y-e.r-128,'Lights ON!','#ffe27a',1.1);return;}
  clawStart(e,m,m.d<CLAW.snap.reach-6&&e.last!=='snap'?'snap':'boat');return;   // while the lamp warms up again
 }
 updClaw(e,m,dt);
}

/* ---------- how it looks ---------- */
function poseQueen(e){e.barUp=e.shell==='lamp'?26:0;poseClaw(e);}   // the lamp is tall, so her name goes higher up
function drawQueenFloor(e){
 if(!(e.move==='lamp'&&(e.state==='wind'||e.state==='light')))return drawClawFloor(e);
 const K=QUEEN.lamp,on=e.state==='light',p=on?1:clamp(1-e.t/e.t0,0,1);
 const wedge=(a,w,k)=>{ctx.beginPath();ctx.moveTo(e.x,e.y);for(let i=0;i<=8;i++){const q=a-w+2*w*i/8,r=lightFar(e,q)*k;ctx.lineTo(e.x+Math.cos(q)*r,e.y+Math.sin(q)*r);}ctx.closePath();};
 for(const a of lights(e)){
  for(let i=3;i>0;i--){wedge(a+e.lampWay*i*.24,.09,1);ctx.fillStyle=hitRed(.13-.03*i);ctx.fill();}   // where it's going next
  wedge(a,K.wide,1);ctx.fillStyle=hitRed(on?.42:.14);ctx.fill();ctx.strokeStyle=hitRed(.85);ctx.lineWidth=3;if(!on)ctx.setLineDash([12,9]);ctx.stroke();ctx.setLineDash([]);
  if(on){wedge(a,K.wide*.45,1);ctx.fillStyle='rgba(255,246,200,.75)';ctx.fill();}else{wedge(a,K.wide,p);ctx.fillStyle=hitRed(.24);ctx.fill();}
 }
 return true;
}
function drawQueen(e,C,lx,ly){
 drawClawdia(e,C,lx,ly);
 if(ly<=-.35&&e.shell)return;
 const x=e.x+lx*6,y=e.y-(e.lift||0)-25+(e.state==='kneel'?6:0)+ly*2;ctx.lineJoin='round';   // her crown, a little crooked
 ctx.save();ctx.translate(x,y);ctx.rotate(.12+Math.sin(T*3)*.03);ctx.beginPath();for(const[a,b]of[[-11,0],[-13,-12],[-6,-6],[0,-15],[6,-6],[13,-12],[11,0]])ctx.lineTo(a,b);ctx.closePath();inked(C('#ffcf3b'),2.2);for(const[a,b,c]of[[-6,-3,'#ff5f6d'],[0,-4,'#7fd8ff'],[6,-3,'#ff5f6d']])circle(a,b,1.8,c);ctx.restore();
}
// the top of a lighthouse. (0,0) is the middle of the bottom, like the other shells
function lampShell(g,C){
 const path=(pts,c,w)=>{g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();gInk(g,C(c),w||2.8);};
 path([[-34,0],[-28,-22],[28,-22],[34,0]],'#ff5f6d');path([[-31,-9],[-29,-16],[29,-16],[31,-9]],'#fff',2);
 rr(g,-34,-27,68,7,3);gInk(g,C('#5c6370'),2.4);path([[-19,-27],[-19,-50],[19,-50],[19,-27]],'#ffe98a');
 g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(0,-38,7+Math.sin(T*8),0,6.283);g.fill();g.strokeStyle=OUT;g.lineWidth=2;g.beginPath();for(const x of[-7,7]){g.moveTo(x,-27);g.lineTo(x,-50);}g.stroke();
 path([[-25,-49],[0,-68],[25,-49]],'#d9404f');g.beginPath();g.arc(0,-69,4,0,6.283);gInk(g,C('#ffcf3b'),2);
}

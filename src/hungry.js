/* ================================================================
   HUNGRY MAMA, the comeback of Mama Wobble (how comebacks work: again.js)
   She still does everything from mama.js. But nobody brought her lunch, so she has one new trick:
     GULP     She opens her mouth and jumps. If she lands on Eli, she swallows him whole!
              Inside her belly every hit counts extra, and no babies pop out. A heavy hit gives her a
              tummy ache, and so do four quick ones. BURP! Out he flies, and she's dizzy.
              If Eli stays in too long, she spits him out herself, and that hurts.
   Red on the ground is exactly where she lands. Change the numbers and see what happens!
   ================================================================ */
const HUNGRY={
 hp:54000, dmg:195, goo:14000, see:250, guns:2.2,
 gulp:{wind:.95,air:.72,size:78,far:360,wait:[6.5,9],power:.45,miss:1.7},   // miss = how long she rests when she lands on nothing
 belly:{time:3.4,bite:.85,power:.2,ache:4,extra:1.5,out:.7,dizzy:2.3,bar:30},   // ache = how many quick hits until she burps. out = how hard it hurts when she spits him out herself
};
const HUNGRYBRAIN={
 upd:updHungry,hit:hungryHit,hurt:hungryHurt,floor:drawHungryFloor,pose:poseHungry,top:drawMamaTop,balance:MAMA.balance,
 reset(e){MAMABRAIN.reset(e);Object.assign(e,{held:false,gulpT:3,gape:0});},
};
function makeHungry(e){makeMama(e);e.hungry=true;comeBack(e,HUNGRYBRAIN,HUNGRY);}

/* ---------- getting hit ---------- */
function hungryHit(e,dmg,from){
 dmg=evenGuns(HUNGRY,dmg,from);if(!e.held)return mamaHit(e,dmg,from);
 if(!from)e.ache+=P.swing&&P.swing.heavy?HUNGRY.belly.ache:1;
 return mamaHit(e,dmg*HUNGRY.belly.extra,from);
}
function hungryHurt(e,dmg){
 if(e.held&&e.hp>e.maxHp*(e.half?0:.5)){mamaSize(e);return;}   // hits from the inside don't pop any babies
 mamaHurt(e,dmg);
}

/* ---------- the gulp ---------- */
function swallow(e){
 const B=HUNGRY.belly;for(const r of e.rings)r.hit=true;
 Object.assign(e,{held:true,state:'belly',move:'',t:B.time,ache:0,biteT:B.bite,tossed:[]});e.sqv=(e.sqv||0)+16;shake=Math.max(shake,11);float(e.x,e.y-e.r*2-70,'GULP!','#ff8ad0',1.2);
 hurtEli(e.dmg*HUNGRY.gulp.power,null);
}
function spitOut(e,secs){
 e.held=false;const d=Math.hypot(P.face.x,P.face.y)||1;push(P.face.x/d,P.face.y/d,150);P.iT=Math.max(P.iT,.7);poof(e.x,e.y-e.r,'#b06be0',18);e.sqv=(e.sqv||0)-14;
 if(secs)mamaRest(e,secs);
}
function updHungry(e,m,dt){
 const G=HUNGRY.gulp,B=HUNGRY.belly;e.gulpT-=dt;
 if(e.held&&(e.state!=='belly'||phase!=='play')){spitOut(e,0);if(e.state==='belly')e.state='chase';}   // she fell to her knee or fell apart
 if(e.state==='belly'){
  e.alert=6;P.x=e.x;P.y=e.y-1;P.kx=P.ky=P.vx=P.vy=0;P.rollT=0;P.wantRoll=0;e.biteT-=dt;
  if(e.ache>=B.ache){spitOut(e,B.dizzy);e.dizzy=true;e.bal=Math.min(MAMA.balance-1,e.bal+B.bar);e.balT=T;shake=Math.max(shake,10);float(e.x,e.y-e.r*2-70,'BUUURP!',GOLD,1.4);}
  else if(e.t<=0){hurtEli(e.dmg*B.out,null);if(phase==='play'){spitOut(e,.8);float(e.x,e.y-e.r*2-70,'Ptooey!','#fff',1.1);}}
  else if(e.biteT<=0){e.biteT=B.bite;e.sqv=(e.sqv||0)+7;hurtEli(e.dmg*B.power,null);}
  return;
 }
 if(e.state==='wind'&&e.move==='gulp'){
  e.alert=6;e.tx=toward(e.tx,P.x+P.vx*.2,10,dt);e.ty=toward(e.ty,P.y+P.vy*.2,10,dt);if(e.t<=0){e.state='gulp';jump(e,e.tx,e.ty,G.air);}return;
 }
 if(e.state==='gulp'){
  if(!flying(e,G.size))return;
  if(phase==='play'&&P.iT<=0&&P.rollT<=0&&Math.hypot(P.x-e.x,P.y-e.y)<G.size+P.r*.4)swallow(e);
  else{if(P.rollT>0&&m.d<G.size+P.r)hurtEli(1,e);mamaRest(e,G.miss);e.dizzy=true;float(e.x,e.y-e.r*2-70,'chomp?','#fff',1);}   // hurtEli while he rolls is how the game notices a good dodge
  return;
 }
 if(e.state==='chase'&&phase==='play'&&e.cd<=0&&e.gulpT<=0&&m.d<G.far){
  e.gulpT=G.wait[0]+Math.random()*(G.wait[1]-G.wait[0])-(e.half?2:0);e.last=e.move='gulp';e.state='wind';e.t=e.t0=G.wind;e.tx=P.x;e.ty=P.y;float(e.x,e.y-e.r*2-70,'Lunch!','#ff8ad0',1);return;
 }
 updMama(e,m,dt);
}

/* ---------- how it looks ---------- */
function drawHungryFloor(e){
 drawMamaFloor(e);
 if(e.move==='gulp'&&(e.state==='wind'||e.state==='gulp')){
  redRing(e.tx,e.ty,HUNGRY.gulp.size,e.state==='gulp'?1-e.t/e.air:0);
  for(let i=0;i<10;i++){const a=i*.6283,R=HUNGRY.gulp.size;ctx.beginPath();for(const[o,q]of[[-.17,1],[0,.72],[.17,1]])ctx.lineTo(e.tx+Math.cos(a+o)*R*q,e.ty+Math.sin(a+o)*R*q);ctx.closePath();ctx.fillStyle=hitRed(.6);ctx.fill();}   // teeth all around
 }
 return true;
}
function poseHungry(e){
 e.gape=e.move==='gulp'?e.state==='wind'?clamp(1.4*(1-e.t/e.t0),0,1):e.state==='gulp'?1:0:0;
 if(e.state==='belly'){e.sq+=((.05+Math.sin(T*22)*.05)-e.sq)*.3;return;}
 poseMama(e);
}
// Eli in her belly: a dark shape behind the jelly, waving his arms
function drawInBelly(r){
 const y=-r*.62+Math.sin(T*7)*2,s=r/34;ctx.save();ctx.translate(0,y);ctx.scale(s,s);ctx.rotate(Math.sin(T*5)*.18);ctx.lineCap='round';ctx.strokeStyle=ctx.fillStyle='rgba(40,8,70,.88)';
 ctx.lineWidth=5;for(const o of[-1,1]){const w=Math.sin(T*16+o)*5;ctx.beginPath();ctx.moveTo(o*5,3);ctx.lineTo(o*14,-7+w);ctx.moveTo(o*3,12);ctx.lineTo(o*6,20-w*.4);ctx.stroke();}
 rr(ctx,-7,-1,14,15,5);ctx.fill();ctx.beginPath();ctx.arc(0,-9,9.5,0,6.283);ctx.fill();for(const o of[-1,0,1]){ctx.beginPath();ctx.moveTo(o*6-4,-14);ctx.lineTo(o*8,-24+Math.abs(o)*4);ctx.lineTo(o*6+4,-14);ctx.fill();}
 for(const o of[-1,1])circle(o*3.6,-9,2.3,'#fff');ctx.restore();
}

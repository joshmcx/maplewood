/* ================================================================
   ECHO ECHO ECHO, the comeback of Echo Echo (how comebacks work: again.js)
   She still does everything from echo.js, and she has one new trick:
     THE MIRROR  She turns into a mirror of Eli! When he goes left, she goes right. When he goes up, she goes down.
              Red spots show up all around. Stay out of them, and walk so that SHE is standing in one.
              CRACK! Then she's dizzy for a long time. In the second half she tries it twice.
   Red on the ground is exactly where it hits, her too. Change the numbers and see what happens!
   ================================================================ */
const THIRD={
 hp:56000, dmg:205, goo:20000, see:250, guns:2.2,
 mirror:{from:300,wind:.8,wait:[9,12],time:3.3,next:2.7,spots:5,wakeSpots:6,size:50,near:80,far:185,power:1,dmg:75,bar:1.2,dizzy:3},   // next = seconds for the second try. near and far = how far from the middle the red spots are
};
const THIRDBRAIN={upd:updThird,hit:(e,dmg,from)=>echoHit(e,evenGuns(THIRD,dmg,from),from),hurt:echoHurt,floor:drawThirdFloor,pose:poseEcho,draw:drawThird,balance:ECHO.balance,
 reset(e){ECHOBRAIN.reset(e);Object.assign(e,{mid:null,mirT:4});}};
function makeThird(e){makeEcho(e);e.third=true;comeBack(e,THIRDBRAIN,THIRD);}

/* ---------- the mirror ---------- */
const mirrorEli=e=>({x:e.mid.x*2-P.x,y:e.mid.y*2-P.y});
// red spots around the middle. Across from every red spot is a free one, so there's always a place that gets her. They take turns, left and right
function mirrorSpots(e,secs){
 const K=THIRD.mirror,M=e.mid,n=e.half?K.wakeSpots:K.spots,got=[];
 for(let i=0;i<240&&got.length<n;i++){
  const a=Math.random()*6.283,d=K.near+Math.random()*(K.far-K.near),x=Math.cos(a)*d,y=Math.sin(a)*d*.86;
  if((x>0)===(got.length%2>0)||blocked(M.x-x,M.y-y)||got.some(q=>Math.hypot(q[0]-x,q[1]-y)<K.size*1.5||Math.hypot(q[0]+x,q[1]+y)<K.size*2+8))continue;got.push([x,y]);
 }
 for(const[x,y]of got)boom(e,M.x+x,M.y+y,K.size,secs,{dmg:e.dmg*K.power,glass:true});
 e.state='mirror';e.t=e.t0=secs;
}
function mirrorOver(e){
 const K=THIRD.mirror,q=mirrorEli(e),got=e.booms.some(b=>b.glass&&Math.hypot(q.x-b.x,q.y-b.y)<b.r+4);
 if(!got&&--e.tries>0){e.booms.forEach(b=>{if(b.glass)b.t=0;});updBooms(e,0);if(phase==='play')mirrorSpots(e,K.next);return;}
 Object.assign(e,{x:q.x,y:q.y,vx:0,vy:0,away:false,hidden:false,mid:null,move:''});collide(e);poof(e.x,e.y-14,'#c79bff',18);
 e.booms.forEach(b=>{if(b.glass)b.t=0;});echoRest(e,.7);
 if(got){
  const was=e.half;float(e.x,e.y-e.r-92,'CRACK!',GOLD,1.4);sfx('chime');shake=Math.max(shake,12);stop=Math.max(stop,.07);parts.push({x:e.x,y:e.y,vx:0,vy:0,t:.24,life:.24,col:'#e6d2ff',r:44,pow:true,rot:1});
  hit(e,K.dmg*eliPower()/shotOn(e),0,1,{echo:true,k:K.bar,x:e.x,y:e.y});
  if(!e.dead&&e.half===was&&e.state!=='kneel'){echoRest(e,K.dizzy);e.dizzy=true;}
 }
 if(!e.dead)updBooms(e,0);
}
function updThird(e,m,dt){
 const K=THIRD.mirror;e.mirT-=dt;
 if(e.state==='mirror'){
  e.alert=6;
  if(phase!=='play'||Math.hypot(P.x-e.mid.x,P.y-e.mid.y)>420){Object.assign(e,{away:false,hidden:false,mid:null,state:'chase',cd:.6});e.booms=e.booms.filter(b=>!b.glass);return;}   // he ran out of the mirror
  if(e.t<=0)mirrorOver(e);else updBooms(e,dt);
  return;
 }
 if(e.state==='wind'&&e.move==='mirror'){
  e.alert=6;updBooms(e,dt);if(e.dead||e.state!=='wind'||e.t>0)return;
  e.mid={x:(e.x+P.x)/2,y:(e.y+P.y)/2};e.away=e.hidden=true;e.tries=e.half?2:1;poof(e.x,e.y-14,'#c79bff',18);sfx('chime');mirrorSpots(e,K.time);return;
 }
 if(e.state==='chase'&&phase==='play'&&e.cd<=0&&e.mirT<=0&&m.d<K.from&&m.d>50&&clearLine(e.x,e.y,P.x,P.y)){
  e.mirT=K.wait[0]+Math.random()*(K.wait[1]-K.wait[0]);e.last=e.move='mirror';e.state='wind';e.t=e.t0=K.wind;e.dir={x:m.ux,y:m.uy};float(e.x,e.y-e.r-92,'I am YOU, you, you...','#e6d2ff',1.4);return;
 }
 updEcho(e,m,dt);
}

/* ---------- how it looks ---------- */
function drawThirdFloor(e){
 drawEchoFloor(e);if(!e.mid)return true;
 const M=e.mid,q=mirrorEli(e),near=e.booms.some(b=>b.glass&&Math.hypot(q.x-b.x,q.y-b.y)<b.r+4);
 ctx.strokeStyle='rgba(230,210,255,.55)';ctx.lineWidth=3;ctx.setLineDash([4,12]);ctx.lineDashOffset=-T*40;ctx.beginPath();ctx.moveTo(P.x,P.y);ctx.lineTo(q.x,q.y);ctx.stroke();ctx.setLineDash([]);
 star(M.x,M.y,13+Math.sin(T*5)*2,'#e6d2ff',T);
 oval(q.x,q.y+14,16,6,'rgba(10,0,25,.35)');if(near)circle(q.x,q.y-4,30,'rgba(255,207,59,.4)');   // gold glow: she's standing in a red spot
 drawGhostEli({gx:q.x,gy:q.y,face:{x:-P.face.x,y:-P.face.y},t:.5,t0:1,dark:true});
 return true;
}
function drawThird(e,C,lx,ly){
 if(e.away)return;
 if(e.state!=='wind')for(const o of[-1,1]){ctx.save();ctx.globalAlpha=.26;ctx.translate(o*(15+Math.sin(T*2.2)*5),-3);drawEchoEcho(e,C,lx,ly);ctx.restore();}   // three of her
 drawEchoEcho(e,C,lx,ly);
}

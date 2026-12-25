/* ================================================================
   ECHO ECHO, the boss of the Gloomlands
   She lives in the Singing Crystals, where every sound comes back.
   Her trick: every swing Eli makes comes back too! A ghost of Eli stays where he swung, and a moment later
   it swings again. That hurts Eli if he is still standing there. But it hurts Echo Echo even more.
     CLAP     A ring around her. Then the echo of it, in the same place. Don't walk back in too early.
     SPIKES   A row of crystals shoots out of the ground toward Eli. Then the whole row comes back.
     BLINK    She disappears, and shows up right where Eli was standing. Swing, walk away, and let her
              land in Eli's own echo!
   In the second half every echo comes back twice, and she blinks more often.
   Red on the ground is exactly where it hits. Change the numbers and see what happens!
   ================================================================ */
const ECHO={
 see:290, speed:74, wakeSpeed:92,                       // how close Eli has to be, how fast she floats, and how fast in the second half
 think:[.6,1.1], wakeThink:[.35,.75],                   // seconds between attacks: shortest, longest
 swing:{after:1.35,again:1.1,size:[58,88],most:6,hurt:.6,heavy:1.6,dmg:30,bar:34,dizzy:1.5,wise:5},   // Eli's echo: seconds until it swings, seconds until it does it again in the second half, how big, how many at once, how hard it hits Eli, how much more a heavy one does, and what it does to her. wise = after one makes her dizzy, she can't get dizzy from the next ones for this long
 clap:{from:128,wind:.72,reach:114,back:.8,rest:1.15,power:1},      // back = seconds until the echo of it
 spikes:{from:430,wind:.8,row:7,gap:56,size:36,step:.07,back:.95,rest:1.35,power:.9},   // row = how many, gap = how far apart, step = seconds between one and the next
 blink:{wait:5.5,wakeWait:3.6,wind:.45,away:.75,reach:104,rest:1.6,power:1.1},          // away = how long she is gone
 balance:115, quick:.4, heavy:.85, brave:22, shot:1, calm:3, calmDown:7, kneel:3.2,     // these work like Stan's
};
CAMPS.push({x:7400,y:-1080,name:'Sparkle Camp'});keepClear(7340,-1135,120,120);

const theEcho=()=>enemies.find(e=>e.champ&&/^echo2?$/.test(e.champ.id)&&!e.dead);
const ECHOBRAIN={upd:updEcho,hit:echoHit,hurt:echoHurt,floor:drawEchoFloor,pose:poseEcho,draw:drawEchoEcho,balance:ECHO.balance,
 reset(e){Object.assign(e,{half:false,bal:0,met:false,dizzy:false,move:'',away:false,hidden:false,booms:[]});}};
function makeEcho(e){Object.assign(e,{brain:ECHOBRAIN,bal:0,balT:-9,blinkT:2,last:'',lift:0,booms:[],away:false,hidden:false});e.stats.see=ECHO.see;}

/* ---------- getting hit ---------- */
function echoHit(e,dmg,from){
 const S=P.swing,own=from&&from.echo;
 if(e.state==='kneel'){if(from)return dmg;echoRest(e,1);e.bal=0;return dmg*critHit(e);}
 if(e.state==='change')return dmg;
 let n=own?ECHO.swing.bar*from.k:from||!S?ECHO.shot:S.cost*(S.heavy?ECHO.heavy:ECHO.quick);
 if(!from&&P.brave>T){P.brave=0;n+=ECHO.brave;parts.push({x:e.x,y:e.y,vx:0,vy:0,t:.3,col:'#fff',r:e.r,ring:true});}
 e.bal+=n;e.balT=T;
 if(e.bal>=ECHO.balance)Object.assign(e,{bal:ECHO.balance,state:'kneel',t:ECHO.kneel,move:'',dizzy:false,booms:[]}),shake=Math.max(shake,9),slow=Math.max(slow,.35),dust(e.x,e.y+16,12,120);
 return dmg;
}
// called after her health went down
function echoHurt(e){
 if(e.half||e.hp>e.maxHp/2)return;
 Object.assign(e,{hp:e.maxHp/2,half:true,bal:0,move:'',state:'change',t:1.4,dizzy:false,booms:[]});say('Echo Echo Echo!');shake=12;poof(e.x,e.y-14,'#ff8fd0',24);
 const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;if(d<130)push(dx/d,dy/d,80);
}

/* ---------- the echoes. Everything that is about to hit a round spot waits in e.booms ---------- */
const boom=(e,x,y,r,t,o)=>e.booms.push({x,y,r,t,t0:t,...o});
// Eli swung: his ghost will do it again
function echoSwing(e){
 const S=P.swing;if(!S||!S.started||S===e.seen)return;e.seen=S;
 if(e.state==='kneel'||e.state==='change'||e.booms.filter(b=>b.own).length>=ECHO.swing.most)return;
 const K=ECHO.swing,k=S.heavy?K.heavy:1,r=clamp(S.range*.95,K.size[0],K.size[1])*(S.heavy?1.12:1);
 boom(e,P.x+P.face.x*r*.45,P.y+P.face.y*r*.45,r,K.after,{own:true,k,gx:P.x,gy:P.y,face:{...P.face},left:e.half?1:0});
}
function updBooms(e,dt){
 for(const b of [...e.booms]){
  b.t-=dt;if(b.t>0)continue;
  const near=(o,extra)=>Math.hypot(o.x-b.x,o.y-b.y)<b.r+extra;
  if(b.own){
   const K=ECHO.swing;parts.push({x:b.x,y:b.y,vx:0,vy:0,t:.2,life:.2,col:'#9fe8ff',r:b.r*.55,pow:true,rot:Math.random()*6});shake=Math.max(shake,4);
   if(near(P,P.r*.4))hurtEli(e.dmg*K.hurt,b);
   if(!e.away&&near(e,e.r*.7)){
    const was=e.half,fresh=!(e.wiseT>T);if(fresh){float(e.x,e.y-e.r-92,'GOT HER!',GOLD,1.1);shake=Math.max(shake,8);}
    hit(e,K.dmg*b.k*(fresh?1:.35)*eliPower()/shotOn(e),.3,1,{echo:true,k:fresh?b.k:.1,x:b.x,y:b.y});
    if(e.dead)return;if(fresh&&e.half===was&&e.state!=='kneel'&&e.state!=='change'){echoRest(e,K.dizzy);e.dizzy=true;e.wiseT=T+K.wise;e.cd=K.dizzy+.15;}
   }
   if(b.left>0&&e.booms.includes(b)){b.left--;b.t=b.t0=K.again;continue;}
  }else{
   if(b.spike){parts.push({x:b.x,y:b.y,vx:0,vy:0,t:.25,col:'#c79bff',r:b.r*.6,ring:true});e.shards.push({x:b.x,y:b.y,t:.4});}
   else{sfx('chime',loudAt(b.x,b.y));crack(b.x,b.y+8,b.r*.6);dust(b.x,b.y+8,8,130);}
   shake=Math.max(shake,b.spike?3:6);if(near(P,P.r*.4))hurtEli(b.dmg,b);
   if(b.left>0&&e.booms.includes(b)){b.left--;b.t=b.t0=b.back;continue;}
  }
  b.gone=true;
 }
 e.booms=e.booms.filter(b=>!b.gone);
 e.shards=(e.shards||[]).filter(s=>(s.t-=dt)>0);
}

/* ---------- what she does ---------- */
function echoRest(e,secs){e.state='rec';e.move='';e.t=secs;const c=e.half?ECHO.wakeThink:ECHO.think;e.cd=secs+c[0]+Math.random()*(c[1]-c[0]);}
function echoStart(e,m,k){
 e.last=e.move=k;e.state='wind';e.t=e.t0=ECHO[k].wind;e.dir={x:m.ux,y:m.uy};
 if(k==='blink')e.blinkT=e.half?ECHO.blink.wakeWait:ECHO.blink.wait;
}
function clapNow(e,k,r){const c=ECHO.clap;e.atkT=.4;e.sqv=(e.sqv||0)+9;boom(e,e.x,e.y,r,0,{dmg:e.dmg*ECHO[k].power,left:e.half?2:1,back:c.back});}
function spikeSpots(e){const K=ECHO.spikes,o=[];for(let i=0;i<K.row;i++){const d=e.r+34+i*K.gap;o.push([e.x+e.dir.x*d,e.y+e.dir.y*d,i]);}return o;}
function updEcho(e,m,dt){
 e.alert=6;e.blinkT-=dt;echoSwing(e);updBooms(e,dt);if(e.dead)return;
 if(T-e.balT>ECHO.calm&&e.state!=='kneel')e.bal=Math.max(0,e.bal-ECHO.calmDown*dt);
 if(e.state==='chase'){
  if(phase!=='play'||m.d>740||m.home>700){e.state='home';e.booms=[];return;}
  if(e.cd<=0){
   if(e.blinkT<=0&&(e.last!=='blink'||e.half)){echoStart(e,m,'blink');return;}
   if(m.d<ECHO.clap.from&&(e.last!=='clap'||Math.random()<.5)){echoStart(e,m,'clap');return;}
   if(m.d<ECHO.spikes.from){echoStart(e,m,'spikes');return;}
  }
  if(m.d>96)m.step(m.ux,m.uy,(e.half?ECHO.wakeSpeed:ECHO.speed)/m.S.spd);
 }
 else if(e.state==='wind'){
  if(e.move==='spikes'&&e.t>.22)faceEli(e,m,3.4*dt);
  if(e.t>0)return;
  if(e.move==='clap'){clapNow(e,'clap',ECHO.clap.reach);echoRest(e,ECHO.clap.rest);}
  else if(e.move==='spikes'){
   const K=ECHO.spikes;e.atkT=.4;for(const[x,y,i]of spikeSpots(e))boom(e,x,y,K.size,.02+i*K.step,{spike:true,dmg:e.dmg*K.power,left:e.half?2:1,back:K.back});echoRest(e,K.rest);
  }else{ // off she goes, to where Eli is standing right now
   poof(e.x,e.y-14,'#9fe8ff',14);e.away=e.hidden=true;e.state='gone';e.t=e.t0=ECHO.blink.away;e.tx=P.x;e.ty=P.y;
  }
 }
 else if(e.state==='gone'){
  if(e.t<=0){e.x=e.tx;e.y=e.ty;e.vx=e.vy=0;collide(e);e.away=e.hidden=false;poof(e.x,e.y-14,'#ff8fd0',14);clapNow(e,'blink',ECHO.blink.reach);if(m.d<e.r+P.r)push(m.ux,m.uy,40);echoRest(e,ECHO.blink.rest);}
 }
 else if(e.state==='kneel'){if(e.t<=0){e.bal=0;echoRest(e,.4);}}
 else if(e.state==='change'){if(e.t<=0){e.state='chase';e.cd=.3;e.blinkT=0;}}
 else if(e.state==='rec'){if(e.t<=0){e.state='chase';e.dizzy=false;}}
}

/* ---------- how it looks ---------- */
function drawEchoFloor(e){
 for(const b of e.booms)redRing(b.x,b.y,b.r,1-Math.max(0,b.t)/(b.t0||1));
 for(const s of e.shards||[]){const k=Math.sin(Math.min(1,s.t/.4)*Math.PI),h=62*k;ctx.fillStyle='#c79bff';for(const[o,q]of[[-13,.6],[13,.7],[0,1]]){ctx.beginPath();ctx.moveTo(s.x+o-8,s.y+4);ctx.lineTo(s.x+o*1.3,s.y-h*q);ctx.lineTo(s.x+o+8,s.y+4);ctx.closePath();inked(o?'#a57af0':'#e6d2ff',2.2);}}
 for(const b of e.booms)if(b.own)drawGhostEli(b);
 if(e.state==='gone')redRing(e.tx,e.ty,ECHO.blink.reach,1-e.t/e.t0);
 if(e.state==='wind'){
  const p=1-e.t/e.t0;
  if(e.move==='clap')redRing(e.x,e.y,ECHO.clap.reach,p);
  else if(e.move==='spikes')for(const[x,y]of spikeSpots(e))redRing(x,y,ECHO.spikes.size,p);
 }
 return true;
}
// a see-through Eli, winding up to do what the real one just did
function drawGhostEli(b){
 const p=1-Math.max(0,b.t)/b.t0,a=Math.atan2(b.face.y,b.face.x),w=a-1.5-p*.9+(p>.88?(p-.88)/.12*3.4:0),x=b.gx,y=b.gy,f=.5+.4*p;
 const body=b.dark?'#8a5fd6':'#7fd8ff',head=b.dark?'#c79bff':'#b9f0ff';
 ctx.save();ctx.globalAlpha=b.dark?.92:f;ctx.lineCap='round';
 ctx.strokeStyle='#e9fbff';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x+Math.cos(w)*9,y-3+Math.sin(w)*8);ctx.lineTo(x+Math.cos(w)*36,y-3+Math.sin(w)*32);ctx.stroke();
 rr(ctx,x-8,y-6,16,19,6);ctx.fillStyle=body;ctx.fill();circle(x,y-15,10.5,head);
 for(const o of[-1,0,1]){ctx.beginPath();ctx.moveTo(x+o*7-5,y-21);ctx.lineTo(x+o*9,y-31+Math.abs(o)*4);ctx.lineTo(x+o*7+5,y-21);ctx.closePath();ctx.fillStyle=head;ctx.fill();}
 for(const o of[-1,1])circle(x+o*3.6+b.face.x*3,y-14+b.face.y*2,1.9,'#1b3b6b');
 ctx.restore();
}
function poseEcho(e){
 if(e.state==='kneel'){e.tilt+=(.24+Math.sin(T*2.4)*.03-e.tilt)*.2;e.sq=Math.max(e.sq,.12);}
 else if(e.dizzy)e.tilt+=(Math.sin(T*6)*.15-e.tilt)*.2;
}
// a floating girl made of crystal, singing. (e.x,e.y) is her middle
function drawEchoEcho(e,C,lx,ly){
 if(e.away)return;
 const wind=e.state==='wind',down=e.state==='kneel',bob=down?6:Math.sin(T*2.6)*3-5,k=wind?1-e.t/e.t0:0,pink=e.half,x=e.x,y=e.y+bob;
 const main=C(wind?'#ff7a94':e.third?pink?'#a04fd0':'#6a4fc0':pink?'#ff8fd0':'#6fc8ff'),dark=C(wind?'#c9425f':e.third?pink?'#4a1470':'#2c1c66':pink?'#c9559f':'#3f7dff'),pale=C(wind?'#ffd0d8':e.third?'#e6d2ff':pink?'#ffd9f0':'#d8f4ff');
 const gem=(pts,c,w)=>{ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(x+q[0],y+q[1]):ctx.moveTo(x+q[0],y+q[1]));ctx.closePath();inked(c,w||2.4);};
 const flat=(pts,c)=>{ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(x+q[0],y+q[1]):ctx.moveTo(x+q[0],y+q[1]));ctx.closePath();ctx.fillStyle=c;ctx.fill();};
 // hair: long crystals behind her head
 for(const[a,l]of[[-1.15,24],[1.15,24],[-.6,32],[.6,32],[0,38]]){const s=Math.sin(a+Math.sin(T*2+a)*.05),c=-Math.cos(a);gem([[s*6-c*5,-19+c*4+s*5],[s*l,-19+c*l],[s*6+c*5,-19+c*4-s*5]],dark,2.2);}
 // the skirt, pointing down
 gem([[-15,2],[-9,-7],[9,-7],[15,2],[0,21]],main);flat([[-13,2],[-8,-5],[-1,-5],[-3,16]],pale);flat([[6,-5],[8,-5],[13,2],[2,16]],dark);
 // head
 gem([[-12,-19],[-8,-28],[8,-28],[12,-19],[7,-8],[-7,-8]],main);flat([[-10,-19],[-7,-26],[0,-26],[-3,-19]],pale);
 if(ly>-.6){
  const ex=lx*3.5,ey=-18.5+ly*1.5,shut=e.dizzy||down;
  for(const o of[-1,1]){if(shut){ctx.strokeStyle=OUT;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+ex+o*4.8-2.4,y+ey);ctx.lineTo(x+ex+o*4.8+2.4,y+ey);ctx.stroke();}
   else{ctx.beginPath();ctx.ellipse(x+ex+o*4.8,y+ey,3,3.8,0,0,6.283);inked('#fff',1.6);circle(x+ex+o*4.8+lx*1.1,y+ey+ly*1.2+.4,1.6,'#1b1340');}}
  const open=wind?2+k*3.4:1.4+Math.sin(T*5)*.7;ctx.beginPath();ctx.ellipse(x+ex*.8,y-11.6,open*.95,open,0,0,6.283);inked('#3a1440',1.5);
 }
 // her hands are loose crystals. They go up before an attack, and out when it lands
 const out=(e.atkT||0)>0?1:0;
 for(const o of[-1,1]){const hx=o*(20+out*9-k*4)+Math.sin(T*2.2+o)*1.5,hy=-4-k*26+out*5+Math.cos(T*2.4+o)*2;gem([[hx-5,hy],[hx,hy-9],[hx+5,hy],[hx,hy+9]],pale,2);}
 // rings of sound while she sings
 if(wind)for(const q of[0,.5]){const r=(T*1.5+q)%1;ctx.globalAlpha=(1-r)*.7;ctx.strokeStyle='#fff';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(x,y-12,16+r*30,0,6.283);ctx.stroke();ctx.globalAlpha=1;}
 if(wind)bang(e.x,e.y-54);
}

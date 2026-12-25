/* ================================================================
   TRAPS: things around town that hurt whoever is standing there, Eli or monster.
   Monsters never look where they're going, so a smart Eli can lead them in.
     rake    lies in the grass. Step on it: BONK
     zap     a fallen traffic light in a puddle. Green is safe, yellow is a warning, red zaps the whole puddle
     steam   a manhole. The lid rattles, then hot steam shoots out
     puff    a sleeping puffball. Come too close, or hit it, and it holds its breath... then it pops
     clam    a giant clam on the beach. It snaps shut, and holds on to a monster for a while
   A red circle on the ground is exactly where it's going to hit. Rolling through is safe.
   They hit harder far from the treehouse, just like monsters. Bosses and the Hall Monitor know every trap in town, so they never fall for one.
   Want more? Add a line to the list below. Don't want any? Set on to false.
   ================================================================ */
const TRAPS={
 on:true,
 rare:.5,          // glowing-eyed monsters only feel this much of a trap
 // r = how far it reaches, dmg = how hard it hits Eli (like dmg in ETYPES), monster = how much of a monster's health it takes (.3 = 30%),
 // dizzy = seconds a monster just stands there afterwards, warn = seconds of warning
 // calm = seconds between two blasts, for the ones that go off by themselves. touch = how close is too close, for the others. again = seconds until it's ready again
 rake: {name:'A garden rake',     r:24, dmg:12,monster:.3, dizzy:1.6,warn:.14,on:.1, touch:19,again:5, ouch:'Who leaves a rake lying around?!'},
 zap:  {name:'A broken traffic light',r:62,dmg:18,monster:.4,dizzy:.9,warn:.9, on:.4, calm:2.3,ouch:'Red means STOP!'},
 steam:{name:'A steaming manhole',r:46, dmg:16,monster:.35,dizzy:.7, warn:.9, on:.55,calm:3,  ouch:'Hot hot hot!'},
 puff: {name:'A puffball',        r:100,dmg:20,monster:.55,dizzy:1.1,warn:.95,on:.25,touch:52,again:15,ouch:'It was SLEEPING! Sorry!'},
 clam: {name:'A giant clam',      r:30, dmg:15,monster:.3, dizzy:2.4,warn:.32,on:.1, touch:25,again:6, ouch:'It BIT me!'},
};
const TRAPLIST=[];
function trap(kind,x,y){TRAPLIST.push({kind,x,y,K:TRAPS[kind],state:'calm',t:(TRAPLIST.length*1.37)%2.5,hits:new Set()});}   // t: so they don't all go off at the same moment
// where they are. Most are close to a group of monsters, never next to a campfire, a puzzle, a cat, a chest or a boss
// ---------- rakes: lawns of Old Town, the farms, and two behind the beach
for(const[x,y]of[[1357,1342],[576,1856],[1676,1117],[2070,708],[1969,1835],[2670,796],[1582,2110],
 [1285,2800],[861,2774],[533,3251],[1109,4287],[3325,2798],[4107,3008],[4377,3280],[3983,4522],[2437,5130],[5436,5261]])trap('rake',x,y);
// ---------- fallen traffic lights: streets with a puddle
for(const[x,y]of[[3184,475],[4106,1172],[4934,1219],[5549,1187],[6068,1893],[3829,3414],[4836,3467],[6112,2633],[7137,4195],[8125,2662],[8318,4369],[8346,502]])trap('zap',x,y);
// ---------- manholes: downtown, and wherever a big road goes
for(const[x,y]of[[5926,1217],[5565,2665],[7692,2675],[7495,4070],[7947,4194],[8581,3470],[8410,1501]])trap('steam',x,y);
// ---------- puffballs: the woods and the Gloomlands
for(const[x,y]of[[955,-1272],[620,-1420],[1606,-1147],[3342,-1644],[4581,-482],[4632,-1418],[5901,-133],[5459,-793],[6479,-941],[7017,-362],[7164,-1678],[8619,-1184],[9270,-1549],[7962,252],[7577,1474],[8218,1170],[8909,1535]])trap('puff',x,y);
// ---------- clams: the sand of Barnacle Bay
for(const[x,y]of[[450,5630],[1220,5840],[1419,6052],[3250,5750],[3740,6020],[4600,5870],[5660,5490],[6470,5420],[7730,5140],[8144,5081],[6257,6546]])trap('clam',x,y);

/* ---------- the rules ---------- */
// calm -> warn (the red circle) -> on (it hits) -> calm, or -> used until it's ready again
const trapOuched={};
function trapGo(o,quick){if(o.state!=='calm')return;o.state='warn';o.t=o.t0=o.K.warn*(quick?.6:1);o.hits.clear();if(o.kind==='steam')sfx('clang',loudAt(o.x,o.y)*.35,1.5);if(o.kind==='zap')sfx('crackle',loudAt(o.x,o.y));if(o.kind==='puff')sfx('inhale',loudAt(o.x,o.y));}
const trapFeels=e=>!e.dead&&!e.brain&&!e.inAir&&!e.hidden&&!e.away;
function updTraps(dt){
 if(!TRAPS.on)return;
 for(const o of TRAPLIST){
  const K=o.K,near=onScreen(o.x,o.y,140);o.t-=dt;
  if(o.state==='calm'){
   if(!near)continue;
   if(K.calm){if(o.t<=0)trapGo(o);continue;}
   if(Math.hypot(P.x-o.x,P.y-o.y)<K.touch||enemies.some(e=>trapFeels(e)&&!inBones(e)&&Math.hypot(e.x-o.x,e.y-o.y)<K.touch+e.r*.4))trapGo(o);
   else if(o.kind==='puff'&&bullets.some(b=>b.mine&&Math.hypot(b.x-o.x,b.y-(o.y-12))<24))trapGo(o,true);
  }
  else if(o.state==='warn'){if(o.t<=0){o.state='on';o.t=o.t0=K.on;trapFx(o);}}
  else if(o.state==='on'){
   if(near)trapHits(o);
   if(o.t<=0){o.state=K.calm?'calm':'used';o.t=o.t0=K.calm||K.again;}
  }
  // ready again, but not right under somebody's feet
  else if(o.t<=0){if(Math.hypot(P.x-o.x,P.y-o.y)<K.touch+45||enemies.some(e=>!e.dead&&Math.hypot(e.x-o.x,e.y-o.y)<K.touch+30))o.t=.5;else o.state='calm';}
 }
}
// everybody in the circle gets it once
function trapHits(o){
 const K=o.K,level=dangerAt(o.x,o.y);
 if(!o.hits.has(P)&&Math.hypot(P.x-o.x,P.y-o.y)<K.r){
  o.hits.add(P);const hp=P.hp;hurtEli(K.dmg*(1+TUNE.monsterPowerPerLevel*(level-1)),{x:o.x,y:o.y,trap:K.name,level});
  if(P.hp<hp&&!trapOuched[o.kind]){trapOuched[o.kind]=1;float(P.x,P.y-52,K.ouch,'#fff',1.8);}
 }
 for(const e of enemies)if(trapFeels(e)&&!o.hits.has(e)&&Math.hypot(e.x-o.x,e.y-o.y)<K.r+e.r*.4){
  o.hits.add(e);const dx=e.x-o.x,dy=e.y-o.y,d=Math.hypot(dx,dy)||1;
  hit(e,e.maxHp*K.monster*(e.rare?TRAPS.rare:1),0,5,{trap:true,kind:'trap',x:o.x,y:o.y});
  if(e.dead||inBones(e))continue;
  if(!kneeling(e)){
   if(e.state!=='idle'&&e.state!=='home'&&e.state!=='search'){e.state='rec';e.t=.3;}   // whatever it was up to, it forgets
   e.stun=Math.max(e.stun,K.dizzy);e.trapT=T+K.dizzy;}
  if(o.kind==='clam'){e.x=o.x;e.y=o.y-4;e.vx=e.vy=0;}else{e.vx=dx/d*190;e.vy=dy/d*190;}
  if(o.kind==='rake')float(e.x,e.y-e.r-40,'BONK!',GOLD,1);
 }
 if(o.state==='on')noiseOnce(o);
}
function noiseOnce(o){if(!o.hits.has('noise')){o.hits.add('noise');if(o.kind==='puff'||o.kind==='rake')noise(o.x,o.y,220);}}   // monsters nearby look up
// Eli can set one off himself by hitting it. updSwing() calls this in the middle of a swing
function hitTraps(S){if(TRAPS.on)for(const o of TRAPLIST)if(!o.K.calm&&Math.hypot(o.x-P.x,o.y-P.y)<S.range+8&&(o.x-P.x)*P.face.x+(o.y-P.y)*P.face.y>-10)trapGo(o);}

/* ---------- how it looks and sounds ---------- */
Object.assign(SOUNDS,{
 crackle:[['square',90,140,.12,.08],['hiss',3200,4200,.08,.14,.1],['square',110,180,.14,.09,.25],['hiss',3600,4400,.08,.16,.45],['square',130,240,.16,.1,.6]],
 zap:    [['sawtooth',900,90,.28,.22],['hiss',4200,1500,.3,.3],['square',60,55,.35,.2]],
 steam:  [['hiss',2600,900,.6,.38],['sine',120,60,.2,.3]],
 inhale: [['sine',220,640,.85,.14],['hiss',500,1400,.8,.08]],
});
function trapFx(o){
 const{x,y}=o,l=loudAt(x,y),K=o.K;if(l<=0)return;
 if(o.kind==='rake')sfx('wood',l,.8);
 if(o.kind==='clam'){sfx('clang',l,.7);dust(x,y+6,7,90);}
 if(o.kind==='zap'){sfx('zap',l);shake=Math.max(shake,3*l);for(let i=0;i<12;i++){const a=i*.524,r=20+Math.random()*30;parts.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:Math.cos(a)*140,vy:Math.sin(a)*120-60,t:.2+Math.random()*.2,col:i%2?'#fff':'#ffe45c',r:2.4,spark:true});}}
 if(o.kind==='steam'){sfx('steam',l);for(let i=0;i<16;i++){const a=Math.random()*6.283,r=Math.random()*K.r*.7;parts.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:Math.cos(a)*40,vy:-150-Math.random()*220,t:.4+Math.random()*.5,col:'rgba(240,244,255,.6)',r:7+Math.random()*8});}}
 if(o.kind==='puff'){sfx('pop',l,.6);sfx('splat',l*.6);shake=Math.max(shake,5*l);for(let i=0;i<26;i++){const a=i*.2417,s=120+Math.random()*420;parts.push({x,y:y-14,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.4+Math.random()*.5,col:i%3?'rgba(190,120,255,.65)':'rgba(255,220,130,.8)',r:7+Math.random()*9});}}
}
// where it's going to hit: the same red as every other warning in the game
function trapRing(o){
 const go=o.state==='on',p=go?1:clamp(1-o.t/o.t0,0,1),R=o.K.r;
 circle(o.x,o.y,R,`rgba(255,60,80,${.1+p*.1})`);circle(o.x,o.y,R*p,'rgba(255,60,80,.2)');
 ctx.beginPath();ctx.arc(o.x,o.y,R,0,6.283);ctx.strokeStyle='rgba(255,60,80,.85)';ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.lineDashOffset=-T*40;ctx.stroke();ctx.setLineDash([]);
}
// a picture that never changes gets painted once and copied. (0,0) is the middle of the trap
function trapArt(key,x,y,s,fn){const c=sprite('trap '+key,s,s,g=>{g.translate(s/2,s/2);fn(g);});ctx.drawImage(c.c,x-s/2,y-s/2,s,s);}
const TRAPDRAW={
 rake(o){
  const{x,y}=o,up=o.state==='on'?1:o.state==='warn'?1-o.t/o.t0:o.state==='used'?clamp((o.t-(o.K.again-1.4))/.3+.0,0,1):0;
  // the handle swings from lying flat to straight up
  const a=up*1.45,hx=x+Math.cos(a)*62+3,hy=y+4+Math.cos(a)*10-Math.sin(a)*58;
  ctx.lineCap='round';ctx.strokeStyle='rgba(10,0,25,.28)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,y+6);ctx.lineTo(x+66*Math.cos(a)+3,y+18*Math.cos(a)+5);ctx.stroke();
  const line=(w,c)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y+2);ctx.lineTo(hx,hy);ctx.stroke();};line(8,OUT);line(4.4,'#c98a4b');
  for(const[w,c]of[[7,OUT],[3.4,up>.5?'#8d97a8':'#d3dae6']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x-3,y-15);ctx.lineTo(x+1,y+17);for(let i=0;i<5;i++){const yy=y-14+i*7.6;ctx.moveTo(x-2+i*.9,yy);ctx.lineTo(x-13+i*.9+up*8,yy-3-up*5);}ctx.stroke();}
 },
 zap(o){
  const{x,y}=o,go=o.state==='on',w=o.state==='warn';
  trapArt('zap',x,y,160,g=>{
   const pud=(k,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<=24;i++){const a=i/24*6.283,r=62*k*(.93+.06*Math.sin(a*3+1)+.04*Math.sin(a*5));g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.fill();};
   pud(1.04,'rgba(15,20,45,.55)');pud(.97,'#3f6f9e');pud(.8,'#4f86b8');
   g.strokeStyle='rgba(220,240,255,.55)';g.lineWidth=3;g.lineCap='round';g.beginPath();g.arc(-8,-6,40,3.5,4.5);g.stroke();g.beginPath();g.arc(8,8,34,.5,1.1);g.stroke();
   // the cable it used to hang from
   g.strokeStyle=OUT;g.lineWidth=6;g.beginPath();g.moveTo(24,-14);g.bezierCurveTo(52,-44,20,-60,62,-68);g.stroke();g.strokeStyle='#4a4560';g.lineWidth=2.6;g.stroke();
   g.rotate(-.42);rr(g,-31,-14,62,28,7);gInk(g,'#e0a21c',3);rr(g,-27,-10,54,20,5);g.fillStyle='#3a3346';g.fill();rr(g,-31,-14,62,6,4);g.fillStyle='rgba(255,255,255,.3)';g.fill();
  });
  const c=Math.cos(-.42),s=Math.sin(-.42),lamp=(i,col,on)=>{const u=(i-1)*18,a=x+u*c,b=y+u*s;circle(a,b,7,on?col:'#1d1628');if(on)circle(a-2,b-2,2.4,'rgba(255,255,255,.8)');};
  lamp(0,'#ff4d5e',go);lamp(1,'#ffd23f',w&&Math.sin(T*26)>-.3);lamp(2,'#4be07c',!go&&!w);
  if(go||w&&Math.random()<.5){ctx.lineJoin='round';for(let k=0;k<(go?5:1);k++){let a=Math.random()*6.283,r=8;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);while(r<(go?56:34)){r+=12;a+=(Math.random()-.5)*.8;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}ctx.strokeStyle='#ffe45c';ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.stroke();}}
 },
 steam(o){
  const{x,y}=o,w=o.state==='warn',go=o.state==='on';
  trapArt('hole',x,y,70,g=>{gOval(g,0,1,27,21,'rgba(10,0,25,.4)');g.beginPath();g.ellipse(0,0,24,18.5,0,0,6.283);gInk(g,'#120a1e',3);});
  const p=w?1-o.t/o.t0:0,lift=go?34:w?Math.abs(Math.sin(T*24))*5*p+1:0,j=w?Math.sin(T*41)*1.6*p:0;
  if(!go){trapArt('lid',x+j,y-lift,70,g=>{g.beginPath();g.ellipse(0,0,22,17,0,0,6.283);gInk(g,'#7d879a',2.6);g.beginPath();g.ellipse(0,-1,16,12,0,0,6.283);g.strokeStyle='#59617a';g.lineWidth=2;g.stroke();for(const a of[-8,0,8]){g.beginPath();g.moveTo(a-2,-6);g.lineTo(a+2,4);g.stroke();}});
   if(Math.sin(T*3+x)>.2||w)for(let i=0;i<2;i++){const q=(T*.6+i*.5)%1;circle(x+(i?13:-11)+Math.sin(T*2+i)*3,y-6-q*26,3+q*6,`rgba(235,240,255,${.35*(1-q)})`);}}
 },
 clam(o){
  const{x,y}=o,shut=o.state==='on'||o.state==='used'?1:o.state==='warn'?1-o.t/o.t0:0;
  trapArt('clam'+(shut>.5?1:0),x,y,96,g=>{
   const shell=(yy,ry,col)=>{g.beginPath();for(let i=0;i<=20;i++){const a=i/20*6.283,k=1+.07*Math.cos(a*9);g.lineTo(Math.cos(a)*31*k,yy+Math.sin(a)*ry*k);}g.closePath();gInk(g,col,3);};
   gOval(g,4,9,37,20,'rgba(10,0,25,.28)');
   if(shut>.5){shell(4,18,'#a56fb8');shell(-5,18,'#d99be0');g.strokeStyle='#8a4fa0';g.lineWidth=2.2;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*2,-20);g.lineTo(i*8.5,10);g.stroke();}}
   else{shell(-15,15,'#c98ad6');g.strokeStyle='#8a4fa0';g.lineWidth=2;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*7,-27);g.lineTo(i*4,-6);g.stroke();}
    shell(5,17,'#b378c4');g.beginPath();g.ellipse(0,3,25,12,0,0,6.283);gInk(g,'#ff9db8',2.2);gOval(g,0,5,18,7,'#ffc0d2');
    g.fillStyle='#fff6e6';for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*7-3,14-Math.abs(i));g.lineTo(i*7+3,14-Math.abs(i));g.lineTo(i*7,7-Math.abs(i));g.fill();}
    g.beginPath();g.arc(0,0,6.5,0,6.283);gInk(g,'#fff',2);gOval(g,-2,-2,2,2,'#cfe6ff');}
  });
 },
};
// a sleeping puffball. It stands up, so it's drawn between the characters
function drawPuff(o){
 const{x,y}=o,K=o.K;
 if(o.state==='on')return;
 const w=o.state==='warn',p=w?1-o.t/o.t0:0,grow=o.state==='used'?clamp(1-o.t/K.again,0,1)*.75+.08:1,b=Math.sin(T*1.7+x)*.03,s=grow*(1+p*.75+(w?Math.sin(T*38)*.03*p:0));
 oval(x+3,y+5,24*s,9*s,'rgba(10,0,25,.3)');
 ctx.save();ctx.translate(x,y+5);ctx.scale(s*(1-b),s*(1+b));
 ctx.beginPath();ctx.moveTo(-22,-14);ctx.bezierCurveTo(-26,-42,26,-42,22,-14);ctx.bezierCurveTo(20,4,-20,4,-22,-14);inked(p>.6&&Math.sin(T*30)>0?'#ff9db0':'#cda6f0',2.6);
 oval(-8,-28,7,4,'rgba(255,255,255,.5)',-.4);for(const[a,c,r]of[[9,-30,3],[15,-21,2.4],[-15,-20,2.6]])circle(a,c,r,'#9b62d6');
 ctx.strokeStyle=OUT;ctx.lineWidth=2;ctx.lineCap='round';
 if(w){for(const k of[-1,1]){circle(k*7,-17,4,'#fff');circle(k*7,-17,1.8,OUT);oval(k*14,-9,5,4,'rgba(255,110,150,.7)');}circle(0,-9,2,OUT);}
 else{for(const k of[-1,1]){ctx.beginPath();ctx.arc(k*7,-17,3.6,.2,2.9);ctx.stroke();}ctx.beginPath();ctx.arc(0,-11,2.2,0,6.283);ctx.stroke();}
 ctx.restore();
 if(o.state==='calm'){const q=(T*.45+x*.01)%1;ctx.globalAlpha=1-q;label('z',x+16+q*10,y-34-q*18,'#fff',10+q*5);ctx.globalAlpha=1;}
}
function drawTraps(on){
 if(!TRAPS.on)return;
 for(const o of TRAPLIST)if(on(o.x,o.y)){
  if(o.kind!=='puff')TRAPDRAW[o.kind](o);
  if((o.state==='warn'||o.state==='on')&&o.K.r>30)trapRing(o);
 }
}
function sortTraps(list,on){if(TRAPS.on)for(const o of TRAPLIST)if(o.kind==='puff'&&on(o.x,o.y))list.push([o.y,()=>drawPuff(o)]);}
function drawTrapStars(on){for(const e of enemies)if(e.trapT>T&&!e.dead&&on(e.x,e.y))dizzyStars(e.x,e.y-e.r-20,15);}
// at night the warnings shine, and so do the lights in the puddles
function trapGlow(hole){if(TRAPS.on)for(const o of TRAPLIST){const w=o.state==='warn'||o.state==='on';if(w||o.kind==='zap')hole(o.x,o.y,o.K.r+(w?50:25),w?.85:.55);}}

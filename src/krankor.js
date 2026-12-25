/* ================================================================
   KRANKOR, THE RUST TITAN, the boss of the Fallen City
   He used to be the stadium's giant robot mascot. Then he got gooed, and ate every car in the city.
   A fight for a really strong Eli. His numbers are fixed: he does not get stronger when Eli does.
     CARS     He calls cars down from the sky. Watch the shadows! The cars stay where they land.
     BEAM     His chest lights up and a beam follows Eli around. It goes through everything except a car.
              A car that stops the beam for a while gets red-hot.
     MAGNET   Then he is hungry, and pulls the cars back to eat them. Get out of the red lanes.
              Cold cars are lunch. A red-hot one is NOT: BONK, he drops to a knee.
     STOMP    Everything close to him. In the second half a wave rolls out of it: roll through it.
     PUNCH    A long red lane. It smashes cars too, so no hiding spot lasts.
   At half health it's overtime: more cars, a faster beam, two punches, and rats run onto the field.
   Red on the ground is exactly where it hits. Change the numbers and see what happens!
   ================================================================ */
const KRANK={
 level:55, hp:50000, dmg:150, goo:20000, guns:2.2,          // guns = shots do so little to a level 55 boss that this evens it out
 field:{x:3620,y:8950,w:1040,h:740},                        // the grass he plays on. Cars only land here
 see:330, speed:62, wakeSpeed:84,                           // how close Eli has to be, and how fast he rolls: first half, second half
 think:[.5,.95], wakeThink:[.25,.6],                        // seconds between attacks: shortest, longest
 stomp:{reach:150,wind:.8,rest:1,power:1,wave:{speed:250,far:360,thick:15,power:.8}},
 punch:{from:360,long:340,wide:34,wind:.72,next:.5,lock:.18,turn:4,rest:1,power:1},                    // next = the second punch, in the second half
 cars:{wind:.7,count:3,wakeCount:4,fall:1.05,gap:.28,size:50,power:1,rest:.4,most:6,near:120,apart:115},   // gap = seconds between two cars. near = they don't land closer to him than this
 beam:{wind:1.6,time:3.6,turn:.72,wakeTurn:.95,wide:17,close:104,power:.55,hot:1,rest:.35},           // turn = how fast it follows Eli. close = this near to him the air itself is hot. hot = seconds until a car glows
 magnet:{wind:1.05,speed:620,wide:30,power:.9,bonk:3.4,hurts:.03,rest:1.1},                            // bonk = seconds on his knee. hurts = every hot car takes this much of his health
 rats:3,                                                    // how many run onto the field with every wave of cars in the second half
 balance:150, quick:.45, heavy:.85, brave:22, shot:1.2, calm:4, calmDown:8, kneel:3.2,                // these work like Stan's
};
const CARCOLS=['#ffc61a','#d9534f','#4f81bd','#5cb85c','#f4f4f4','#9b59b6'];
const theKrank=()=>enemies.find(e=>e.brain===KRANKBRAIN&&!e.dead);
const KRANKBRAIN={upd:updKrank,hit:krankHit,hurt:krankHurt,floor:drawKrankFloor,pose:poseKrank,draw:drawKrank,balance:KRANK.balance,
 reset(e){clearCars(e);Object.assign(e,{half:false,bal:0,met:false,dizzy:false,move:'',last:'',beam:null,waves:[],hungry:false});},
 beaten(e){clearCars(e,true);for(const o of enemies)if(o.minion&&o.fan)o.dead=true;SAVE.flags.krankBeaten=1;felled(3,e.champ.name);saveGame();}};
function makeKrank(e){
 Object.assign(e,{brain:KRANKBRAIN,level:KRANK.level,hp:KRANK.hp,maxHp:KRANK.hp,dmg:KRANK.dmg,goo:KRANK.goo,r:44,armor:0,maxArmor:0,bal:0,balT:-9,lift:0,barUp:26,cars:e.cars||[]});
 e.stats.see=KRANK.see;for(const w of walls.filter(w=>w.krank))carWall(w,false);KRANKBRAIN.reset(e);
}
// a car that stands on the field is a wall like any other. Only the squares around it are worked out again
function carWall(w,on){
 if(on)walls.push(w);else walls=walls.filter(o=>o!==w);
 for(let a=Math.floor(w.x/GRID);a<=Math.floor((w.x+w.w)/GRID);a++)for(let b=Math.floor(w.y/GRID);b<=Math.floor((w.y+w.h)/GRID);b++){const k=a+','+b,l=(grid.get(k)||[]).filter(o=>o!==w);if(on)l.push(w);grid.set(k,l);}
 for(let a=Math.floor(w.x/CELL)-1;a<=Math.floor((w.x+w.w)/CELL)+1;a++)for(let b=Math.floor(w.y/CELL)-1;b<=Math.floor((w.y+w.h)/CELL)+1;b++)openCells.delete(a+','+b);
 flowT=-9;
}
function smashCar(e,c,quiet){if(c.wall)carWall(c.wall,false);e.cars.splice(e.cars.indexOf(c),1);if(quiet)return;poof(c.x,c.y,c.col,14);dust(c.x,c.y+8,10,130);sfx('clang',loudAt(c.x,c.y)*.8);shake=Math.max(shake,6);}
function clearCars(e,loud){for(const c of[...(e.cars||[])])smashCar(e,c,!loud);e.cars=[];}

/* ---------- getting hit ---------- */
function krankHit(e,dmg,from){
 const S=P.swing;if(from&&!from.cat)dmg*=KRANK.guns;
 if(e.state==='kneel'){if(from)return dmg;e.state='rec';e.t=1.1;e.cd=1.4;e.bal=0;return dmg*critHit(e);}
 if(e.state==='change')return dmg*.25;
 let n=from||!S?KRANK.shot:S.cost*(S.heavy?KRANK.heavy:KRANK.quick);
 if(!from&&P.brave>T){P.brave=0;n+=KRANK.brave;parts.push({x:e.x,y:e.y,vx:0,vy:0,t:.3,col:'#fff',r:e.r,ring:true});}
 e.bal+=n;e.balT=T;if(e.bal>=KRANK.balance)krankKneel(e,KRANK.kneel);
 return dmg;
}
function krankKneel(e,secs){Object.assign(e,{bal:KRANK.balance,state:'kneel',t:secs,move:'',beam:null,hungry:false});shake=Math.max(shake,11);slow=Math.max(slow,.35);dust(e.x,e.y+30,14,140);}
function krankHurt(e){
 if(e.half||e.hp>e.maxHp/2)return;
 Object.assign(e,{hp:e.maxHp/2,half:true,bal:0,move:'',beam:null,hungry:false,state:'change',t:1.7,cd:.3});for(const c of e.cars)c.fly=false;
 say('OVERTIME!');sfx('whistle');shake=14;float(e.x,e.y-e.r-96,'KRRRANK!','#ff8a3d',1.4);dust(e.x,e.y+30,16,170);
}

/* ---------- what he does ---------- */
function krankRest(e,secs){e.state='rec';e.move='';e.t=secs;const c=e.half?KRANK.wakeThink:KRANK.think;e.cd=secs+c[0]+Math.random()*(c[1]-c[0]);}
function krankStart(e,m,k){Object.assign(e,{last:k,move:k,state:'wind',again:0,hitP:false,dir:{x:m.ux,y:m.uy}});e.t=e.t0=KRANK[k].wind;if(k==='beam')sfx('perfect',.8,.6);}
const standing=e=>e.cars.filter(c=>c.wall);
// a free spot for a car: on the field, not on him and not on another car
function carSpot(e,x,y){
 const F=KRANK.field,K=KRANK.cars;
 for(let i=0;i<30;i++){
  const u=clamp(i?x+(Math.random()-.5)*(300+i*14):x,F.x+60,F.x+F.w-60),v=clamp(i?y+(Math.random()-.5)*(240+i*10):y,F.y+50,F.y+F.h-50);
  if(Math.hypot(u-e.x,v-e.y)>K.near&&e.cars.every(c=>Math.hypot(c.x-u,c.y-v)>K.apart))return{x:u,y:v};}
 return null;
}
function dropCar(e,first){
 const s=carSpot(e,first?P.x+P.vx*.3:(P.x+e.x)/2,first?P.y+P.vy*.3:(P.y+e.y)/2);if(!s)return;const up=Math.random()<.4;
 e.cars.push({...s,w:up?40:80,h:up?80:40,col:CARCOLS[Math.floor(Math.random()*CARCOLS.length)],t:KRANK.cars.fall,heat:0,wall:null});
}
function updCars(e,m,dt){
 for(const c of[...e.cars]){
  if(c.fly){ // on its way to his mouth
   const dx=e.x-c.x,dy=e.y-c.y,d=Math.hypot(dx,dy)||1,v=KRANK.magnet.speed*dt;c.x+=dx/d*v;c.y+=dy/d*v;
   if(!c.hitP&&Math.hypot(P.x-c.x,P.y-c.y)<KRANK.magnet.wide+P.r*.5){c.hitP=true;hurtEli(e.dmg*KRANK.magnet.power,c);}
   if(d<e.r+14){smashCar(e,c);
    if(c.hot){e.bonks=(e.bonks||0)+1;poof(e.x,e.y-20,'#ff8a3d',26);poof(e.x,e.y-20,GOLD,14);shake=16;e.flash=.15;e.hp=Math.max(1,e.hp-e.maxHp*KRANK.magnet.hurts);}
    else{e.sqv=(e.sqv||0)+6;float(e.x,e.y-e.r-90,'CRUNCH','#fff',.8);}}
   continue;
  }
  if(c.wall)continue;
  c.t-=dt;if(c.t>0)continue;
  crack(c.x,c.y+8,44);dust(c.x,c.y+10,14,160);shake=Math.max(shake,8);sfx('clang',loudAt(c.x,c.y));
  if(Math.hypot(P.x-c.x,P.y-c.y)<KRANK.cars.size+P.r*.4)hurtEli(e.dmg*KRANK.cars.power,c);
  c.wall={x:c.x-c.w/2,y:c.y-c.h/2,w:c.w,h:c.h,kind:'car',krank:true};carWall(c.wall,true);
 }
}
// how far the beam gets in a direction, and which car stops it
function beamHit(e,a){
 const ux=Math.cos(a),uy=Math.sin(a);let d=e.r;
 for(;d<1100;d+=10){const x=e.x+ux*d,y=e.y-6+uy*d,c=e.cars.find(c=>c.wall&&x>c.wall.x-6&&x<c.wall.x+c.wall.w+6&&y>c.wall.y-6&&y<c.wall.y+c.wall.h+6);if(c)return{d,c};if(blocked(x,y))break;}
 return{d,c:null};
}
function updKrank(e,m,dt){
 e.alert=6;updCars(e,m,dt);
 for(const w of e.waves){const W=KRANK.stomp.wave;w.r+=W.speed*dt;const d=Math.hypot(P.x-w.x,P.y-w.y);if(!w.hit&&Math.abs(d-w.r)<W.thick*.5+P.r*.4){if(P.rollT<=0)w.hit=true;hurtEli(e.dmg*W.power,w);}}
 e.waves=e.waves.filter(w=>w.r<KRANK.stomp.wave.far);
 if(T-e.balT>KRANK.calm&&e.state!=='kneel')e.bal=Math.max(0,e.bal-KRANK.calmDown*dt);
 if(e.state==='chase'){
  if(phase!=='play'||m.d>900||m.home>800){e.state='home';clearCars(e);return;}
  // he rolls over cars that are in his way
  for(const c of standing(e))if(Math.hypot(c.x-e.x,c.y-e.y)<e.r+34)smashCar(e,c);
  if(e.cd<=0){
   const n=standing(e).length;
   if(e.last==='beam'&&n){krankStart(e,m,'magnet');return;}
   if(n<2&&e.last!=='cars'){krankStart(e,m,'cars');return;}
   if(m.d<KRANK.stomp.reach-16&&e.last!=='stomp'){krankStart(e,m,'stomp');return;}
   // two or three other things, and then the beam
   if(n&&(e.tries=(e.tries||0)+1)>2){e.tries=0;krankStart(e,m,'beam');return;}
   if(m.d<KRANK.punch.from){krankStart(e,m,'punch');return;}
   if(n){e.tries=0;krankStart(e,m,'beam');return;}
  }
  if(m.d>84)m.step(m.ux,m.uy,(e.half?KRANK.wakeSpeed:KRANK.speed)/m.S.spd);
 }
 else if(e.state==='wind'){
  const k=e.move,K=KRANK[k];
  if(k==='punch'&&e.t>K.lock)faceEli(e,m,K.turn*dt);if(k==='beam'&&e.t>.3)faceEli(e,m,5*dt);
  if(e.t>0)return;
  e.atkT=.4;e.sqv=(e.sqv||0)+7;
  if(k==='stomp'){
   crack(e.x,e.y+20,K.reach*.8);dust(e.x,e.y+24,18,190);shake=Math.max(shake,13);if(m.d<K.reach+P.r*.4)hurtEli(e.dmg*K.power,e);
   if(e.half)e.waves.push({x:e.x,y:e.y,r:K.reach*.7});krankRest(e,K.rest);
  }else if(k==='punch'){
   const a=Math.atan2(e.dir.y,e.dir.x),dx=P.x-e.x,dy=P.y-e.y,on=dx*e.dir.x+dy*e.dir.y,off=Math.abs(dx*e.dir.y-dy*e.dir.x);
   if(on>-10&&on<K.long+P.r*.4&&off<K.wide+P.r*.4)hurtEli(e.dmg*K.power,e);
   for(const c of standing(e)){const x=c.x-e.x,y=c.y-e.y,f=x*e.dir.x+y*e.dir.y;if(f>0&&f<K.long+20&&Math.abs(x*e.dir.y-y*e.dir.x)<K.wide+26)smashCar(e,c);}
   shake=Math.max(shake,8);sfx('thump');crack(e.x+Math.cos(a)*K.long,e.y+Math.sin(a)*K.long,40);
   if(e.half&&!e.again){e.again=1;e.state='wind';e.t=e.t0=K.next;e.dir={x:m.ux,y:m.uy};}else krankRest(e,K.rest);
  }else if(k==='cars'){e.state='call';e.left=e.half?K.wakeCount:K.count;e.first=true;e.t=0;if(e.half)krankFans(e);}
  else if(k==='beam'){e.state='beam';e.beam=Math.atan2(e.dir.y,e.dir.x);e.t=e.t0=K.time;sfx('slurp',1,.5);}
  else{e.state='pull';e.bonks=0;e.t=3;for(const c of standing(e)){c.fly=true;carWall(c.wall,false);c.wall=null;}}
 }
 else if(e.state==='call'){
  const K=KRANK.cars;if(e.t>0)return;if(e.left--<=0||e.cars.length>=K.most){krankRest(e,K.rest);return;}
  dropCar(e,e.first);e.first=false;e.t=K.gap;
 }
 else if(e.state==='beam'){
  const K=KRANK.beam;e.safeT=0;   // hiding behind a car is what he's supposed to do now, so no angry jump
  e.beam+=clamp(turn(e.beam,Math.atan2(P.y-e.y+6,P.x-e.x)),-1,1)*Math.min(1,3*Math.abs(turn(e.beam,Math.atan2(P.y-e.y+6,P.x-e.x))))*(e.half?K.wakeTurn:K.turn)*dt;e.dir={x:Math.cos(e.beam),y:Math.sin(e.beam)};
  const h=beamHit(e,e.beam);e.beamLen=h.d;
  if(h.c){h.c.heat+=dt;h.c.wob=.1;if(h.c.heat>=K.hot&&!h.c.hot){h.c.hot=true;sfx('fire',1);poof(h.c.x,h.c.y-10,'#ff8a3d',14);}}
  const dx=P.x-e.x,dy=P.y-e.y+6,on=dx*e.dir.x+dy*e.dir.y,off=Math.abs(dx*e.dir.y-dy*e.dir.x);
  if(m.d<K.close+P.r*.3||on>0&&on<h.d&&off<K.wide+P.r*.4)hurtEli(e.dmg*K.power,e);
  if(e.t<=0){e.beam=null;e.state='rec';e.move='';e.t=K.rest;e.cd=0;}
 }
 else if(e.state==='pull'){
  if(e.cars.some(c=>c.fly)&&e.t>0)return;
  if(e.bonks){sfx('clang',1,.7);float(e.x,e.y-e.r-100,'BONK!',GOLD,1.4);krankKneel(e,KRANK.magnet.bonk);if(e.hp<=e.maxHp/2&&!e.half){krankHurt(e);e.state='kneel';e.t=KRANK.magnet.bonk;e.bal=KRANK.balance;}}
  else krankRest(e,KRANK.magnet.rest);
 }
 else if(e.state==='kneel'){if(e.t<=0){e.bal=0;krankRest(e,.4);}}
 else if(e.state==='change'){if(e.t<=0){e.state='chase';e.cd=.2;e.last='';}}
 else if(e.state==='rec'&&e.t<=0)e.state='chase';
}
// his biggest fans
function krankFans(e){
 const F=KRANK.field,n=KRANK.rats-enemies.filter(o=>o.fan&&!o.dead).length;
 for(let i=0;i<n;i++){const k=makeMonster('rat',P.x>e.x?F.x+30:F.x+F.w-30,F.y+F.h*(.3+.2*i),true);Object.assign(k,{fan:true,state:'chase',alert:9,cd:1+i*.6});enemies.push(k);}
}

/* ---------- how it looks ---------- */
function drawKrankFloor(e){
 const lane=(x,y,a,L,w,p)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=hitRed(.14);ctx.fillRect(0,-w,L,w*2);ctx.fillStyle=hitRed(.22);ctx.fillRect(0,-w,L*p,w*2);ctx.strokeStyle=hitRed(.85);ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.strokeRect(0,-w,L,w*2);ctx.setLineDash([]);ctx.restore();};
 for(const c of e.cars)if(!c.wall&&!c.fly)redRing(c.x,c.y,KRANK.cars.size,1-c.t/KRANK.cars.fall);
 for(const w of e.waves){const W=KRANK.stomp.wave,f=clamp((W.far-w.r)/60,0,1);for(const[l,c]of[[W.thick+6,hitRed(.55*f)],[W.thick-4,`rgba(255,170,90,${.8*f})`]]){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.arc(w.x,w.y,w.r,0,6.283);ctx.stroke();}}
 if(e.state==='wind'){
  const p=clamp(1-e.t/e.t0,0,1),a=Math.atan2(e.dir.y,e.dir.x);
  if(e.move==='stomp')redRing(e.x,e.y,KRANK.stomp.reach,p);
  else if(e.move==='punch')lane(e.x,e.y,a,KRANK.punch.long,KRANK.punch.wide,p);
  else if(e.move==='beam'){redRing(e.x,e.y,KRANK.beam.close,p);lane(e.x,e.y-6,a,beamHit(e,a).d,KRANK.beam.wide*p+2,1);}
  else if(e.move==='magnet')for(const c of standing(e))lane(c.x,c.y,Math.atan2(e.y-c.y,e.x-c.x),Math.hypot(e.x-c.x,e.y-c.y),KRANK.magnet.wide,p);
 }
 if(e.state==='beam')redRing(e.x,e.y,KRANK.beam.close,1);
 return true;
}
function poseKrank(e){if(e.state==='kneel'){e.tilt+=(.13+Math.sin(T*3)*.03-e.tilt)*.2;e.sq=Math.max(e.sq,.14);}else e.tilt+=(0-e.tilt)*.2;}
function drawKrank(e,C,lx,ly){
 const r=e.r,mad=e.half,asleep=e.state==='idle',wind=e.state==='wind',k=wind?clamp(1-e.t/e.t0,0,1):0,mv=e.mv||0,down=e.state==='kneel';
 if(e.state==='beam'||wind){lx=e.dir.x;ly=e.dir.y;}
 const rust=C(mad?'#c05a2e':'#a56a40'),dk=C(mad?'#7a3318':'#6e4628'),lt=C(mad?'#e0884e':'#c99565'),steel=C('#5a5c6a'),bob=wind&&e.move==='stomp'?-16*k:Math.sin(T*2)*1.5;
 ctx.save();ctx.translate(e.x,e.y);
 for(const o of[-1,1]){rr(ctx,o*r*.78-14,r*.05,28,r*.95,9);inked(C('#2f3039'),3);ctx.strokeStyle=steel;ctx.lineWidth=2.4;for(let i=0;i<5;i++){const y=r*.14+((i*r*.18+T*40*mv)%(r*.84));ctx.beginPath();ctx.moveTo(o*r*.78-10,y);ctx.lineTo(o*r*.78+10,y);ctx.stroke();}}
 ctx.translate(0,bob);
 for(const o of[-1,1]){rr(ctx,o*r*.45-7,-r*1.32,14,r*.6,3);inked(steel,2.4);ctx.fillStyle=C('#ff8a3d');ctx.fillRect(o*r*.45-7,-r*1.2,14,4);oval(o*r*.45,-r*1.32,7,2.6,'#15151b');if(!asleep){const q=(T*(mad?1.3:.7)+(o+1)*.25)%1;circle(o*r*.45+Math.sin(q*5)*4,-r*1.4-q*34,4+q*9,`rgba(70,64,84,${.55*(1-q)})`);}}
 // arms made of car doors. The right one is the rocket punch
 const fa=Math.atan2(ly,lx),out=(e.atkT||0)>0&&e.last==='punch',arm=o=>{
  const pn=(wind&&e.move==='punch'||out)&&o>0,call=(wind&&e.move==='cars'||e.state==='call'||e.state==='change'),a=call?-1.571+o*.5:pn?fa:fa+o*(down?.7:1.25),L=r*.85*(out&&pn?2.4:pn?1-k*.35:1),y0=call?-r*.5:-r*.15;
  ctx.save();ctx.translate((call?o*r*.75:Math.cos(a)*r*.7),(call?0:Math.sin(a)*r*.5)+y0+Math.sin(T*2.4+o)*2);ctx.rotate(a);rr(ctx,0,-12,L,24,6);inked(C(o<0?'#ffc61a':'#d9534f'),3);rr(ctx,L*.35,-8,r*.36,11,3);ctx.fillStyle='#9fd2ee';ctx.fill();ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(L*.35+3,-6,4,7);ctx.fillStyle=C('#2a2b33');ctx.fillRect(r*.1,5,10,2.4);
  ctx.beginPath();ctx.arc(L+3,0,pn?15:11,0,6.283);inked(steel,2.8);ctx.beginPath();ctx.arc(L+3,0,pn?8:5,0,6.283);ctx.strokeStyle='#a8aebb';ctx.lineWidth=2;ctx.stroke();ctx.restore();};
 for(const o of[-1,1])if(Math.sin(fa+o*1.25)<0)arm(o);
 rr(ctx,-r*.82,-r*.82,r*1.64,r*1.6,14);inked(rust,3.6);ctx.save();rr(ctx,-r*.82,-r*.82,r*1.64,r*1.6,14);ctx.clip();ctx.fillStyle=lt;ctx.fillRect(-r,-r*.82,r*2,r*.16);ctx.fillStyle=dk;ctx.fillRect(-r,r*.46,r*2,r*.5);
 for(const[a,c,q]of[[-.55,.1,.2],[.55,-.05,.14],[.4,.36,.13]])oval(a*r,c*r,q*r,q*r*.7,'rgba(70,30,10,.28)');
 for(let i=-4;i<5;i+=2){ctx.fillStyle=GOLD;ctx.beginPath();ctx.moveTo(i*r*.2,r*.46);ctx.lineTo(i*r*.2+r*.2,r*.46);ctx.lineTo(i*r*.2+r*.1,r*.6);ctx.lineTo(i*r*.2-r*.1,r*.6);ctx.fill();}ctx.restore();
 for(const[a,c]of[[-.68,-.6],[.68,-.6],[-.68,.3],[.68,.3]])circle(a*r,c*r,3.2,C('#e6c79c'));
 // the furnace in his belly: where the beam comes out, and where the cars go in
 const hot=e.state==='beam'||wind&&e.move==='beam',eat=e.state==='pull'||wind&&e.move==='magnet',fc=asleep?'#33454a':eat?'#ff6b2b':mad?'#ff8a4a':TEAL;
 rr(ctx,-r*.36,-r*.06,r*.72,r*.42,7);inked('#15151b',2.8);if(eat){rr(ctx,-r*.3,0,r*.6,r*.3,4);ctx.fillStyle='#ff6b2b';ctx.fill();ctx.fillStyle='#fff';for(let i=0;i<5;i++)for(const s of[0,1]){ctx.beginPath();ctx.moveTo(-r*.3+i*r*.12,s?r*.3:0);ctx.lineTo(-r*.24+i*r*.12,s?r*.18:r*.12);ctx.lineTo(-r*.18+i*r*.12,s?r*.3:0);ctx.fill();}}
 else for(let i=0;i<4;i++){ctx.globalAlpha=asleep||hot?1:.65+Math.sin(T*9+i)*.35;ctx.fillStyle=hot?'#eafff9':fc;ctx.fillRect(-r*.28+i*r*.15,r*.01,r*.1,r*.27);}ctx.globalAlpha=1;
 // one eye that slides along his visor
 rr(ctx,-r*.62,-r*.6,r*1.24,r*.42,9);inked('#15151b',3);const ec=asleep?'#33454a':down?'#c9b6ef':mad||wind?'#ff4d6d':TEAL,ex=lx*r*.3,ey=-r*.39+ly*3;
 if(down){ctx.strokeStyle=ec;ctx.lineWidth=3.4;ctx.lineCap='round';ctx.beginPath();for(let a=0;a<11;a+=.4)ctx.lineTo(ex+Math.cos(a+T*4)*a*.75,ey+Math.sin(a+T*4)*a*.6);ctx.stroke();}
 else{rr(ctx,ex-r*.24,ey-r*(asleep?.03:.12),r*.48,r*(asleep?.06:.24),5);ctx.fillStyle=ec;ctx.fill();if(!asleep){ctx.fillStyle='rgba(255,255,255,.8)';ctx.fillRect(ex-r*.17,ey-r*.07,r*.1,r*.07);}}
 if((mad||wind)&&!down)for(const o of[-1,1]){ctx.beginPath();ctx.moveTo(o*r*.66,-r*.72);ctx.lineTo(o*r*.06,-r*.52);ctx.lineTo(o*r*.1,-r*.64);ctx.lineTo(o*r*.62,-r*.84);ctx.closePath();inked(dk,2.4);}
 // his mascot cap, a size too small
 ctx.beginPath();ctx.arc(0,-r*.84,r*.3,Math.PI,0);ctx.closePath();inked(C('#2e6bff'),2.6);rr(ctx,lx*8-r*.34,-r*.9,r*.68,6,3);inked(C('#1f4fc4'),2.2);circle(0,-r*1.15,3.4,GOLD);
 for(const o of[-1,1])if(Math.sin(fa+o*1.25)>=0)arm(o);
 if(eat)for(const s of[-1,1]){ctx.strokeStyle=`rgba(255,120,70,${.8-((T*2)%1)*.8})`;ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,r*.14,r*(1.9-((T*2)%1)*.9),s>0?-.6:2.54,s>0?.6:3.74);ctx.stroke();}
 if(asleep)for(let i=0;i<3;i++){const q=(T*.5+i/3)%1;ctx.globalAlpha=1-q;label('z',34+q*26,-r-10-q*40,'#fff',12+q*14);}ctx.globalAlpha=1;
 ctx.restore();if(wind)bang(e.x,e.y-r-40);
}
// a car: 1.2 times as big as the ones in the street. hot goes from 0 to 1
function drawKrankCar(c,up,spin){
 const h=clamp(c.heat/KRANK.beam.hot,0,1),s=sprite('krank car '+c.col+(c.w>c.h),110,110,g=>{g.translate(55,55);paintCar(g,-c.w/2,-c.h/2,c.w,c.h,c.col);});
 ctx.save();ctx.translate(c.x+(c.heat&&c.wall?Math.sin(T*50)*h*1.6:0),c.y-up);if(spin)ctx.rotate(spin);ctx.drawImage(s.c,-55,-55,110,110);
 if(h>0){ctx.globalAlpha=.25+.5*h;rr(ctx,-c.w/2,-c.h/2,c.w,c.h,9);ctx.fillStyle=c.hot?'#ff3a1c':'#ff8a3d';ctx.fill();ctx.globalAlpha=1;if(c.hot){ctx.strokeStyle='#ffe27a';ctx.lineWidth=3;ctx.stroke();for(let i=0;i<4;i++){const q=(T*1.2+i/4)%1;circle(-c.w*.4+i*c.w*.27,-c.h*.4-q*30,5*(1-q)+1,i%2?'#ffb13b':'#ff6b2b');}}}
 ctx.restore();
}
for(let i=0;i<KRANK.cars.most+1;i++){const o=live({x:4140,y:9320,w:1500,h:1300,sortY:0,draw(){const e=theKrank(),c=e&&e.cars[i];if(c&&(c.wall||c.fly))drawKrankCar(c,c.fly?14:0,c.fly?T*9:0);},update(){const e=theKrank(),c=e&&e.cars[i];o.sortY=c?c.y+c.h*.4:0;}});}
// in the air, and the beam: on top of everybody
live({x:4140,y:9320,w:1700,h:1500,z:'over',draw(g){
 const e=theKrank();if(!e)return;
 for(const c of e.cars)if(!c.wall&&!c.fly){const q=c.t/KRANK.cars.fall;oval(c.x,c.y+8,44*(1-q*.6),20*(1-q*.6),'rgba(10,0,25,.35)');if(q<.75)drawKrankCar(c,q*560,q*7);}
 if(e.state!=='beam')return;
 const w=KRANK.beam.wide,L=e.beamLen||0,z=1+Math.sin(T*40)*.08;g.save();g.translate(e.x,e.y+2);g.rotate(e.beam);g.lineCap='round';
 for(const[k,c]of[[1,e.half?'rgba(255,110,60,.55)':'rgba(61,245,200,.5)'],[.62,e.half?'#ffb27a':'#a8ffe9'],[.3,'#ffffff']]){g.strokeStyle=c;g.lineWidth=w*2*k*z;g.beginPath();g.moveTo(16,0);g.lineTo(Math.max(20,L),0);g.stroke();}
 g.translate(L,0);for(let i=0;i<5;i++){const a=T*20+i*2.4;circle(Math.cos(a)*(8+i*3),Math.sin(a)*(8+i*3),3.4,i%2?'#fff':e.half?'#ffb27a':'#a8ffe9');}g.restore();
}});

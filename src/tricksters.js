/* ================================================================
   THREE TRICKSTERS
   Each one asks Eli a question the other monsters don't:
     Mailbiter   WHEN do you hit it? It stands there like any other mailbox until Eli walks up to it.
                 Its lid is metal. But its mouth is open while it aims its tongue, and when it
                 misses, the tongue gets stuck on the street. That's the moment!
     Peekaboo    WHERE do you look? This bed sheet only moves when Eli looks the other way. Look at it
                 and it freezes and hides its face. Hit it and it pops up behind him.
     Fizzpop     WHICH WAY do you hit it? A soda can that somebody shook. It runs up and bursts.
                 One hit sends it flying, and then it bursts in the middle of its friends.
   Their health and speed are in ETYPES (1-tune.js). Where they live is in packs.js.
   ================================================================ */
const TRICKS={
 mail:{wake:84,peek:270,from:215,reach:240,wide:17,lock:.17,lick:.16,stuck:1.9,lid:.25,open:1.6},   // wake = how close Eli gets before it bites. lid = how much of a hit gets through the closed lid. open = how much harder a hit on the stuck tongue counts
 boo:{see:.4,shyFrom:430,near:48,size:64,blink:92,again:1.5,fade:.5},                    // see = how straight Eli has to look at it (1 = exactly). blink = how far behind him it pops up, and again = seconds until it can do that again
 fizz:{near:54,size:80,speed:470,fly:.6,help:.75,helpFrom:340,share:.45,rare:.25},       // share = how much of a monster's full health the burst takes. help = the can bends its way toward a monster this close to its path
};
ATTACKING.lick=1;
SCARED.mail='That mailbox BIT me!';SCARED.boo='It moves when I look away!';SCARED.fizz='Who shook that soda?!';

/* ---------- Mailbiter ---------- */
const playsMailbox=e=>e.type==='mail'&&unaware(e);
// standing very still. The flag twitches and an eye peeks out when Eli is close: that's how you can tell
function updMailbox(e,m){
 e.notice=0;e.look=undefined;
 if(m.home>30&&m.d>760){e.x=e.hx;e.y=e.hy;e.hp=e.maxHp;e.stance=0;}   // back to its own corner when nobody can see it
 if(e.state==='search')e.state='idle';
 if(phase==='play'&&m.d<TRICKS.mail.wake&&!inArena(P)&&clearLine(e.x,e.y,P.x,P.y)&&notices(e,m.d)){
  wakeUp(e);e.cd=.35;e.dir={x:m.ux,y:m.uy};e.sqv=(e.sqv||0)-12;dust(e.x,e.y+12,8,90);float(e.x,e.y-52,'SURPRISE!','#ffcf3b',1);
 }
}
const mouthOpen=e=>e.state==='wind'||e.state==='lick'||e.state==='stuck'||kneeling(e);
function lidGuard(e,dmg,crackN){
 if(e.state==='stuck')return dmg*TRICKS.mail.open;
 if(mouthOpen(e)||e.stun>0||crackN>=5)return dmg;
 sfx('clang',.6);if(!(e.clankT>T)){e.clankT=T+.5;float(e.x,e.y-56,'clank','#c9cdd6');}
 return dmg*TRICKS.mail.lid;
}
BRAINS.mail=(e,m,dt)=>{
 const K=TRICKS.mail;
 if(e.state==='chase'){
  if(m.d>K.from-40||!clearLine(e.x,e.y,P.x,P.y))m.step(m.ux,m.uy);
  else if(m.d<70)m.step(-m.ux,-m.uy,.7);
  if(e.cd<=0&&m.d<K.from&&clearLine(e.x,e.y,P.x,P.y)&&mayAttack(e)){e.state='wind';e.t=e.t0=windUp(e,m.S.wind);e.dir={x:m.ux,y:m.uy};e.sqv=(e.sqv||0)+7;}
 }else if(e.state==='wind'){
  if(e.t>K.lock)faceEli(e,m,5*dt);
  if(e.t<=0){e.state='lick';e.t=K.lick;e.hitP=false;e.sqv=(e.sqv||0)-10;sfx('spit',loudAt(e.x,e.y));}
 }else if(e.state==='lick'){
  const out=tongueOut(e),dx=P.x-e.x,dy=P.y-e.y,along=dx*e.dir.x+dy*e.dir.y,side=Math.abs(dx*e.dir.y-dy*e.dir.x);
  if(!e.hitP&&along>-4&&along<out+P.r*.5&&side<K.wide+P.r*.6){const hp=P.hp;hurtEli(e.dmg,e);
   if(P.hp<hp){e.hitP=true;push(-m.ux,-m.uy,42);float(P.x,P.y-52,'SLURP!','#ff9ab0',1);}}   // got him, and it pulls him closer
  if(e.t<=0){
   if(e.hitP){e.state='rec';e.t=.8;e.cd=1.2;}
   else{e.state='stuck';e.t=K.stuck;dust(e.x+e.dir.x*out,e.y+e.dir.y*out,6,80);float(e.x,e.y-56,'Thtuck!','#ff9ab0',1.2);}
  }
 }else if(e.state==='stuck'&&e.t<=0){e.state='rec';e.t=.35;e.cd=.9+Math.random()*.6;}
};
const tongueOut=e=>e.state==='lick'?TRICKS.mail.reach*clamp(1-e.t/TRICKS.mail.lick,0,1):e.state==='stuck'?TRICKS.mail.reach*clamp(e.t/.18,0,1):0;

/* ---------- Peekaboo ---------- */
// is Eli looking at it? Swinging at it doesn't count, he has to stop and stare
const looksAtIt=(e,m)=>!P.swing&&P.swingCd<=0&&m.d<TRICKS.boo.shyFrom&&-(P.face.x*m.ux+P.face.y*m.uy)>TRICKS.boo.see;
BRAINS.boo=(e,m,dt)=>{
 const K=TRICKS.boo,seen=looksAtIt(e,m);
 if(e.state==='chase'){
  e.shy=seen;if(seen)return;
  if(m.d>K.near||!clearLine(e.x,e.y,P.x,P.y))m.step(m.ux,m.uy);
  else if(e.cd<=0&&mayAttack(e)){e.state='wind';e.t=e.t0=windUp(e,m.S.wind);e.sqv=(e.sqv||0)-8;}
 }else if(e.state==='wind'){
  if(seen&&e.t<e.t0-.1){e.shy=true;e.state='rec';e.t=.9;e.cd=.8;e.sqv=(e.sqv||0)+12;float(e.x,e.y-48,'Eep!','#fff',1);return;}   // caught!
  if(e.t<=0){
   e.state='rec';e.t=.8;e.cd=1.1;e.atkT=.35;e.sqv=(e.sqv||0)-12;float(e.x,e.y-50,'BOO!','#fff',1);
   parts.push({x:e.x,y:e.y+6,vx:0,vy:0,t:.35,col:'#fff',r:K.size*.45,ring:true});if(m.d<K.size+P.r*.5)hurtEli(e.dmg,e);
  }
 }
};
// it got hit: poof, and it's behind him
function popBehind(e){
 const K=TRICKS.boo;if(T-(e.blinkT??-9)<K.again&&T>=e.blinkT)return;
 const a=Math.atan2(-P.face.y,-P.face.x);
 for(const o of[0,.5,-.5,1,-1]){const x=P.x+Math.cos(a+o)*K.blink,y=P.y+Math.sin(a+o)*K.blink;
  if(!openCell(Math.floor(x/CELL),Math.floor(y/CELL))||blocked(x,y)||!clearLine(P.x,P.y,x,y))continue;
  poof(e.x,e.y-8,'#eef2ff',9);e.x=x;e.y=y;e.vx=e.vy=0;e.blinkT=T;e.state='rec';e.t=K.fade;e.cd=0;e.shy=false;return;}
}

/* ---------- Fizzpop ---------- */
BRAINS.fizz=(e,m,dt)=>{
 const K=TRICKS.fizz;
 if(e.state==='chase'){
  if(m.d>K.near||!clearLine(e.x,e.y,P.x,P.y))m.step(m.ux,m.uy);
  else if(e.cd<=0&&mayAttack(e)){e.state='wind';e.t=e.t0=windUp(e,m.S.wind);sfx('soda',.5*loudAt(e.x,e.y));}
  else m.step(-m.uy,m.ux,.6);
 }else if(e.state==='wind'){if(e.t<=0)popFizz(e,m.ux,m.uy);}
 else if(e.state==='fly'){
  e.x+=e.fx*K.speed*dt;e.y+=e.fy*K.speed*dt;collide(e);
  if(Math.random()<dt*50)parts.push({x:e.x,y:e.y-6,vx:-e.fx*90+(Math.random()-.5)*80,vy:-e.fy*90+(Math.random()-.5)*80,t:.35,col:'#fff3c9',r:3});
  if(e.t<=0||e.hitWall||enemies.some(o=>o!==e&&!o.dead&&o.state!=='fly'&&Math.hypot(o.x-e.x,o.y-e.y)<o.r+e.r+5))popFizz(e,e.fx,e.fy,true);
 }
};
// which way a hit pushes: along the shot, away from a trap, or away from Eli
const hitWay=(e,b)=>b&&b.vx!==undefined?[b.vx,b.vy]:b&&b.trap?[e.x-b.x,e.y-b.y]:[e.x-P.x,e.y-P.y];
// any hit does it, however hard. dx,dy = which way it got hit
function launchFizz(e,dx,dy,fromBullet){
 if(e.state==='fly')return;const K=TRICKS.fizz;let l=Math.hypot(dx,dy)||1,x=dx/l,y=dy/l,best=K.help;
 for(const o of enemies){if(o===e||o.dead||o.type==='fizz')continue;const a=o.x-e.x,b=o.y-e.y,d=Math.hypot(a,b)||1,c=(a*dx+b*dy)/d/l;if(d<K.helpFrom&&c>best){best=c;x=a/d;y=b/d;}}
 Object.assign(e,{state:'fly',t:K.fly,fx:x,fy:y,away:true,stun:0,vx:0,vy:0,hitWall:false,flash:.12});
 hitFx(e,x,y,12,1,fromBullet);sfx('soda',loudAt(e.x,e.y));
}
// byEli = he knocked it there, so it can't hurt him and he gets its goo
function popFizz(e,dx,dy,byEli){
 const K=TRICKS.fizz;if(e.dead)return;e.dead=true;e.away=false;
 poof(e.x,e.y-6,'#fff3c9',20);poof(e.x,e.y-6,'#ff8a3d',12);dust(e.x,e.y+8,12,170);shake=Math.max(shake,7);sfx('splat',loudAt(e.x,e.y));sfx('thump',loudAt(e.x,e.y));
 parts.push({x:e.x,y:e.y,vx:0,vy:0,t:.35,col:'#ffcf3b',r:K.size*.5,ring:true});
 for(const o of enemies.slice()){
  if(o===e||o.dead||o.champ||o.brain||o.baby)continue;const a=o.x-e.x,b=o.y-e.y,d=Math.hypot(a,b)||1;if(d>K.size+o.r)continue;
  if(o.type==='fizz'){launchFizz(o,a,b,e);continue;}                       // chain reaction!
  if(inBones(o)){hitPile(o,a,b,e);continue;}
  if(o.armor>0){o.armor=0;poof(o.x,o.y-o.r,'#9aa3b5',12);float(o.x,o.y-o.r-40,'Armor cracked!','#fff');}
  const n=o.maxHp*(o.rare?K.rare:K.share);o.hp-=n;o.flash=.12;o.vx+=a/d*260;o.vy+=b/d*260;o.sqv=(o.sqv||0)+12;texts.push({x:o.x,y:o.y-o.r-12,txt:Math.round(n),col:'#ffa62b',t:.9,size:22});
  if(o.hp<=0)beat(o,a/d,b/d,2);else{o.stun=Math.max(o.stun||0,.7);if(unaware(o))wakeUp(o);}
 }
 if(byEli){e.dead=false;beat(e,dx,dy,1);return;}
 e.goo=0;knockOut(e,dx,dy,1);if(Math.hypot(P.x-e.x,P.y-e.y)<K.size+P.r*.4)hurtEli(e.dmg,e);
}

/* ================================================================
   HOW THEY LOOK
   ================================================================ */
// a mailbox on a post. When it wakes up, the door is its mouth and the post is its only leg
function drawMail(e,C,lx,ly){
 const hid=!e.gone&&playsMailbox(e),K=TRICKS.mail,wind=e.state==='wind',out=tongueOut(e),open=e.gone?.4:wind?.55+.45*clamp(1-e.t/(e.t0||1),0,1):out>0||kneeling(e)?1:0,a=Math.atan2(e.dir.y,e.dir.x),d=Math.hypot(P.x-e.x,P.y-e.y);
 if(open&&!kneeling(e)){lx=e.dir.x;ly=e.dir.y;}
 if(hid){lx=Math.sin(e.hx*7+e.hy)>0?1:-1;ly=.3;}                          // a mailbox points at the street, not at Eli
 const s=lx<0?-1:1,near=hid&&d<K.peek,tick=near&&Math.sin(T*1.7+e.wob)>.8,hop=hid?0:Math.abs(Math.sin((e.wk||0)*1.3))*9*(e.mv||0),lean=hid?0:Math.sin(T*3+e.wob)*.04+(e.state==='stuck'?Math.sin(T*26)*.05:0)-(wind?s*.16:0);
 if(wind){ // the lane its tongue will shoot down
  const p=clamp(1-e.t/(e.t0||1),0,1);ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);ctx.fillStyle='rgba(255,60,80,.14)';ctx.fillRect(10,-K.wide,K.reach-10,K.wide*2);ctx.fillStyle='rgba(255,60,80,.25)';ctx.fillRect(10,-K.wide,(K.reach-10)*p,K.wide*2);
  ctx.strokeStyle='rgba(255,60,80,.85)';ctx.lineWidth=2.5;ctx.setLineDash([10,8]);ctx.strokeRect(10,-K.wide,K.reach-10,K.wide*2);ctx.setLineDash([]);ctx.restore();}
 const mx=e.x+s*15,my=e.y-22-hop;
 const tongue=()=>{if(out<=0)return;const tx=e.x+e.dir.x*out,ty=e.y+e.dir.y*out,w=e.state==='stuck'?Math.sin(T*30)*2.5:0,q=[(mx+tx)/2-e.dir.y*w,(my+ty)/2+(e.state==='stuck'?10:0)+e.dir.x*w];ctx.lineCap='round';
  for(const[lw,c]of[[17,OUT],[12,C('#ff6b8b')],[2.4,C('#d9466a')]]){ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(mx,my+4);ctx.quadraticCurveTo(...q,tx,ty);ctx.stroke();}
  ctx.beginPath();ctx.ellipse(tx,ty,14,10,a,0,6.283);inked(C('#ff6b8b'),2.4);oval(tx-3,ty-3,4,2.4,'rgba(255,255,255,.6)');};
 if(ly<-.2)tongue();
 ctx.save();ctx.translate(e.x,e.y+14-hop);ctx.rotate(lean);
 // the post, with a lump of dirt where it pulled itself out of the lawn
 ctx.beginPath();ctx.rect(-4,-26,8,27);inked(C('#8a5a34'),2.4);ctx.strokeStyle=C('#6b4324');ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-1,-23);ctx.lineTo(-1,-3);ctx.stroke();
 ctx.beginPath();ctx.ellipse(0,1,hid?10:8,hid?4:5,0,0,6.283);inked(C(hid?'#5a8a3c':'#6b4a2c'),2);
 ctx.translate(0,-36);ctx.scale(s,1);
 const box=()=>{ctx.beginPath();ctx.moveTo(-17,10);ctx.lineTo(-17,-3);ctx.quadraticCurveTo(-17,-14,-6,-14);ctx.lineTo(8,-14);ctx.quadraticCurveTo(17,-14,17,-3);ctx.lineTo(17,10);ctx.closePath();};
 // the red flag
 {const up=hid?(tick?-1.2+Math.sin(T*30)*.25:-.05):open?-1.57:-1.2+Math.sin(T*7+e.wob)*.2;ctx.save();ctx.translate(-13,-2);ctx.rotate(up);ctx.beginPath();ctx.rect(0,-1.5,15,3);inked(C('#d9d2c0'),1.6);ctx.beginPath();ctx.rect(10,-7,8,7);inked(C('#ff4a4a'),1.8);ctx.restore();}
 box();inked(C(wind?'#c96a8a':'#4f86d9'),2.6);
 ctx.fillStyle='rgba(255,255,255,.28)';rr(ctx,-11,-11,17,4,2);ctx.fill();ctx.fillStyle='rgba(20,30,90,.25)';ctx.fillRect(-15.5,5,31,3.8);
 // the door is the mouth
 if(open){
  ctx.beginPath();ctx.ellipse(16,-1,4+open*4,11,0,0,6.283);inked(C('#3a1430'),2.2);
  ctx.save();ctx.translate(17,10);ctx.rotate(open*1.25);rr(ctx,-3,-2,17*open+4,5,2);inked(C('#3c6ab3'),2.2);for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(1+i*5,-2);ctx.lineTo(3.5+i*5,-7);ctx.lineTo(6+i*5,-2);ctx.closePath();inked(C('#fffbe0'),1.2);}ctx.restore();
  for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(12+i*4,-11+i);ctx.lineTo(14+i*4,-4+i);ctx.lineTo(16+i*4,-10+i);ctx.closePath();inked(C('#fffbe0'),1.2);}
 }else{ctx.beginPath();ctx.ellipse(16,-2,3.4,11.5,0,0,6.283);inked(C('#3c6ab3'),2.2);circle(17,-6,1.6,C('#d9d2c0'));
  if(!hid){ctx.strokeStyle=OUT;ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<5;i++)ctx.lineTo(2+i*3.6,i%2?6:2);ctx.stroke();}
  else if(tick){oval(10,-3,5,2.2,'#1b1030');circle(11,-3,1.6,'#ffe14a');}}   // somebody is looking out
 // its eyes pop up when the game is over
 if(!hid)for(const o of[0,1]){const x=1+o*9,y=-18-(o?1:0);ctx.beginPath();ctx.moveTo(x,-13);ctx.lineTo(x,y);ctx.strokeStyle=OUT;ctx.lineWidth=4;ctx.stroke();ctx.beginPath();ctx.arc(x,y,5,0,6.283);inked('#fffbe0',1.8);
  if(e.state==='stuck'){ctx.strokeStyle='#111';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x-2.4,y-2.4);ctx.lineTo(x+2.4,y+2.4);ctx.moveTo(x+2.4,y-2.4);ctx.lineTo(x-2.4,y+2.4);ctx.stroke();}
  else{circle(x+Math.abs(lx)*2,y+ly*2,2.2,wind?'#ff2b2b':'#111');glowEye(e,x,y,4.6);}}
 ctx.restore();
 if(ly>=-.2)tongue();
 if(wind)bang(e.x,e.y-66);
}
// a bed sheet from somebody's clothesline. The clothespins are still on it
function drawBoo(e,C,lx,ly){
 const K=TRICKS.boo,wind=e.state==='wind',shy=e.shy&&!wind&&!e.gone,p=wind?clamp(1-e.t/(e.t0||1),0,1):0,boo=(e.atkT||0)>0,since=T-(e.blinkT??-9),fade=since>=0&&since<K.fade?since/K.fade:1,fl=Math.sin(T*3+e.wob)*(shy?1:3.5),y=e.y-9+fl,big=1+p*.18+(boo?.28:0)-(shy?.08:0);
 if(wind){ctx.strokeStyle='rgba(255,60,80,.85)';ctx.lineWidth=2.5;ctx.setLineDash([9,7]);ctx.beginPath();ctx.arc(e.x,e.y+4,K.size,0,6.283);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='rgba(255,60,80,.22)';ctx.beginPath();ctx.arc(e.x,e.y+4,K.size*p,0,6.283);ctx.fill();}
 const ga=ctx.globalAlpha;ctx.globalAlpha=ga*(.15+.85*fade);
 ctx.save();ctx.translate(e.x+(shy?Math.sin(T*34)*.7:0),y);ctx.scale(big,big);
 const sway=i=>Math.sin(T*(shy?2:6)+i*1.4+e.wob)*2.6-lx*(e.mv||0)*5;
 const sheet=()=>{ctx.beginPath();ctx.moveTo(-15,14+sway(0));ctx.bezierCurveTo(-17,-6,-15,-26,0,-26);ctx.bezierCurveTo(15,-26,17,-6,15,14+sway(4));for(let i=3;i>=0;i--){const x=-15+i*7.5;ctx.quadraticCurveTo(x+3.75,(i%2?21:9)+sway(i),x,14+sway(i));}ctx.closePath();};
 sheet();inked(C(wind||boo?'#ffd9df':'#f3f5ff'),2.6);
 ctx.save();sheet();ctx.clip();   // little flowers all over it
 for(const[u,v]of[[-9,-14],[8,-18],[-11,3],[10,0],[0,9],[-2,-22],[6,12]]){for(let i=0;i<5;i++){const a=i*1.257+u;circle(u+Math.cos(a)*2.5,v+Math.sin(a)*2.5,1.5,C(u*v>0?'#ffb0cf':'#a9c8ff'));}circle(u,v,1.3,C('#ffd84a'));}
 ctx.fillStyle='rgba(70,70,140,.14)';ctx.fillRect(lx>0?-17:7,-28,10,50);ctx.restore();
 for(const o of[-1,1]){ctx.save();ctx.translate(o*10,-21);ctx.rotate(o*.5);rr(ctx,-2,-7,4,10,1);inked(C('#d9a25a'),1.6);ctx.restore();}
 if(ly>-.75||shy){const x=lx*4,ey=-11+ly*2;
  if(shy){ // hiding behind two corners of the sheet
   for(const o of[-1,1]){ctx.beginPath();ctx.ellipse(x+o*5.4,ey,6.2,7,o*.4,0,6.283);inked(C('#e4e8fb'),2);}
   circle(x+1.2,ey+.6,1.5,'#1b1030');for(const o of[-1,1])oval(x+o*9.5,ey+7.5,3,1.7,'rgba(255,120,150,.55)');}
  else{for(const o of[-1,1]){oval(x+o*5,ey,3.4,wind||boo?5.4:4.4,'#1b1030');circle(x+o*5+lx,ey+ly,1.3,wind||boo?'#ff3b4d':'#fff');glowEye(e,x+o*5,ey,3.4);}
   ctx.beginPath();ctx.ellipse(x,ey+9,wind||boo?5+p*2:2.4,boo?8:wind?3+p*4:1.6,0,0,6.283);ctx.fillStyle='#1b1030';ctx.fill();if(wind||boo)oval(x,ey+12,2.6,2,'#ff6b8b');}
 }
 ctx.restore();ctx.globalAlpha=ga;
 if(wind)bang(e.x,e.y-52);
}
// a soda can with little legs, and it's been shaken
function drawFizz(e,C,lx,ly){
 const K=TRICKS.fizz,wind=e.state==='wind',fly=e.state==='fly',p=wind?clamp(1-e.t/(e.t0||1),0,1):fly?1:0,wk=(e.wk||0)*1.8,mv=e.mv||0,sh=(wind?Math.sin(T*75)*(1+p*2.4):Math.sin(T*22+e.wob)*.7),bob=-Math.abs(Math.sin(wk))*4*mv;
 if(wind){ctx.strokeStyle='rgba(255,60,80,.85)';ctx.lineWidth=2.5;ctx.setLineDash([9,7]);ctx.beginPath();ctx.arc(e.x,e.y,K.size,0,6.283);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='rgba(255,60,80,.24)';ctx.beginPath();ctx.arc(e.x,e.y,K.size*p,0,6.283);ctx.fill();}
 ctx.save();ctx.translate(e.x+sh,e.y+bob);
 if(e.gone){ctx.scale(1.2,.55);}else if(fly){ctx.translate(0,-6);ctx.rotate(T*22);ctx.translate(0,6);}
 else for(const o of[-1,1]){ctx.lineCap='round';const x=o*4+lx*Math.sin(wk+(o>0?3.14:0))*5*mv,y=13-Math.max(0,Math.cos(wk+(o>0?3.14:0)))*4*mv;ctx.strokeStyle=OUT;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(o*4,5);ctx.lineTo(x,y);ctx.stroke();ctx.beginPath();ctx.ellipse(x+lx*1.5,y,4,2.6,0,0,6.283);inked(C('#fff'),1.6);}
 const w=9.5+p*2.6,can=()=>{ctx.beginPath();ctx.moveTo(-w+1.5,-23);ctx.quadraticCurveTo(-w-p*2.5,-8,-w+1.5,7);ctx.quadraticCurveTo(0,11,w-1.5,7);ctx.quadraticCurveTo(w+p*2.5,-8,w-1.5,-23);ctx.closePath();};
 can();inked(C(p>.6&&Math.sin(T*40)>0?'#fff':'#ff7a2b'),2.4);
 ctx.save();can();ctx.clip();ctx.fillStyle=C('#ffe36b');ctx.beginPath();ctx.moveTo(-14,-2);ctx.quadraticCurveTo(-5,-9,0,-3);ctx.quadraticCurveTo(6,3,14,-5);ctx.lineTo(14,2);ctx.quadraticCurveTo(6,9,0,3);ctx.quadraticCurveTo(-6,-3,-14,5);ctx.fill();ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(-w+2.5,-22,3,30);ctx.restore();
 ctx.beginPath();ctx.ellipse(0,-23,w-1.5,3.4,0,0,6.283);inked(C('#d5dbe6'),2);ctx.beginPath();ctx.ellipse(1,-23.4,2.8,1.2,0,0,6.283);ctx.fillStyle='#3a1430';ctx.fill();
 if(!e.gone&&ly>-.8){const x=lx*3;for(const o of[-1,1]){ctx.beginPath();ctx.arc(x+o*4,-14+ly,3.5+p*.8,0,6.283);inked('#fffbe0',1.5);circle(x+o*4+lx,-14+ly*2,1.4,p?'#ff2b2b':'#111');}
  ctx.beginPath();ctx.ellipse(x,-7.2+ly,2.6+p*1.6,p?1.6+p*2.2:1.1,0,0,6.283);ctx.fillStyle='#3a1430';ctx.fill();}
 ctx.restore();
 // foam squirting out of the top
 if(!e.gone&&!fly)for(let i=0;i<(wind?6:2);i++){const q=(T*(wind?2.6:1.1)+i/6+e.wob)%1,a=(i*2.4+e.wob)%3-1.5;ctx.globalAlpha=1-q;circle(e.x+sh+a*q*(wind?15:5),e.y-24+bob-q*(wind?24:9)+q*q*10,(wind?3.6:2)*(1-q*.4),'#fff3c9');ctx.globalAlpha=1;}
 if(wind)bang(e.x,e.y-48);
}

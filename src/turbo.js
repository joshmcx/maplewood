/* ================================================================
   TURBO RUSTY, the comeback of Old Rusty (how comebacks work: again.js)
   Somebody gave him a new engine. He still does everything from rusty.js, and he has one new trick:
     THREE HATS  Hay flies everywhere, and now there are three piles of hay with a straw hat on top.
              They race around Eli and trade places. Only one is Rusty! His engine still smokes.
              Hit the right one: BONK, and he's dizzy for a long time. Hit a wrong one and he comes right away.
              When they stop, he shoots out. The yellow lanes are only hay.
              In the second half there are four, and they're faster.
   Red on the ground is exactly where he hits. Change the numbers and see what happens!
   ================================================================ */
const TURBO={
 hp:54000, dmg:190, goo:15000, see:250, guns:2.2, peek:.7,   // peek = seconds he's dizzy when Eli finds him in the wheat
 hats:{count:3,wakeCount:4,wait:[5,7.5],time:3.4,ring:118,spin:.85,wakeSpin:1.25,swap:.75,found:3.1,bar:34,caught:.55,from:330},   // time = seconds they race around. swap = seconds between trades. caught = the short warning after Eli hits a wrong one
};
const TURBOBRAIN={upd:updTurbo,hit:turboHit,hurt:turboHurt,floor:drawTurboFloor,pose:poseRusty,balance:RUSTY.balance,
 reset(e){RUSTYBRAIN.reset(e);Object.assign(e,{hats:null,fakes:[],hatsT:1.5});}};
function makeTurbo(e){makeRusty(e);e.turbo=true;comeBack(e,TURBOBRAIN,TURBO);}

/* ---------- getting hit ---------- */
function turboHit(e,dmg,from){
 dmg=evenGuns(TURBO,dmg,from);const found=e.state==='hats'&&!from,peek=e.hidden&&!found&&!from;if(found)e.hats=null;
 dmg=rustyHit(e,dmg,from);
 if(found&&e.state!=='kneel'){rustyDizzy(e,TURBO.hats.found);e.bal=Math.min(RUSTY.balance-1,e.bal+TURBO.hats.bar);e.balT=T;}
 if(peek&&e.state!=='kneel'&&e.dizzy){e.t=TURBO.peek;e.cd=e.t+.2;}   // in the wheat he only shakes his head. It's not the first time
 return dmg;
}
function turboHurt(e){rustyHurt(e);if(e.state==='change'||e.state==='kneel'){e.hats=null;e.hidden=false;}}

/* ---------- the hats ---------- */
function throwHay(x,y,n){for(let i=0;i<n;i++)parts.push({x:x+(Math.random()-.5)*50,y:y-10-Math.random()*20,vx:(Math.random()-.5)*260,vy:-80-Math.random()*140,t:.65,col:i%2?'#f5d673':'#d9ac3e',r:3.2});}
function startHats(e){
 const H=TURBO.hats,n=e.half?H.wakeCount:H.count,real=Math.floor(Math.random()*n),a=Math.random()*6.283;
 e.hats={x:P.x,y:P.y,a,way:Math.random()<.5?1:-1,swapT:H.swap,S:P.swing,list:Array.from({length:n},(_,i)=>({slot:i,off:i/n*6.283,real:i===real,x:e.x,y:e.y,wob:Math.random()*6}))};
 Object.assign(e,{state:'hats',move:'',last:'hats',hidden:true,dizzy:false,t:H.time,hatsT:H.wait[0]+Math.random()*(H.wait[1]-H.wait[0])});
 throwHay(e.x,e.y,26);shake=Math.max(shake,6);float(e.x,e.y-e.r-60,'Which one?','#ffcf3b',1.2);
}
function hatsGo(e,m,wind){
 e.fakes=e.hats.list.filter(h=>!h.real).map(h=>{const x=P.x-h.x,y=P.y-h.y,d=Math.hypot(x,y)||1;return{x:h.x,y:h.y,dx:x/d,dy:y/d,wob:h.wob};});
 e.hats=null;const x=P.x-e.x,y=P.y-e.y,d=Math.hypot(x,y)||1;rustyStart(e,{d,ux:x/d,uy:y/d},'ambush');throwHay(e.x,e.y,10);if(wind)e.t=e.t0=wind;
}
function updHats(e,m,dt){
 const H=TURBO.hats,Q=e.hats,n=Q.list.length;e.alert=6;
 Q.a+=Q.way*(e.half?H.wakeSpin:H.spin)*dt;Q.swapT-=dt;
 if(Q.swapT<=0&&e.t>.5){Q.swapT=H.swap;const i=Math.floor(Math.random()*n),j=(i+1+Math.floor(Math.random()*(n-1)))%n,s=Q.list[i].slot;Q.list[i].slot=Q.list[j].slot;Q.list[j].slot=s;Q.list[i].side=.68;Q.list[j].side=1.3;}
 for(const h of Q.list){
  const to=turn(h.off,h.slot/n*6.283);h.off+=to*(1-Math.exp(-7*dt));
  let R=H.ring*(1+((h.side||1)-1)*Math.min(1,Math.abs(to)));if(e.t>H.time-.4)R*=.5+.5*(H.time-e.t)/.4;
  let x,y;for(let k=0;k<4;k++){x=Q.x+Math.cos(Q.a+h.off)*R;y=Q.y+Math.sin(Q.a+h.off)*R*.86;if(!blocked(x,y))break;R*=.75;}
  h.x=x;h.y=y;
  if(h.real){e.x=x;e.y=y;if(Math.random()<dt*15)parts.push({x:x+(Math.random()-.5)*10,y:y-30,vx:(Math.random()-.5)*16,vy:-60,t:.6,col:'rgba(50,40,66,.75)',r:5});}   // that's his engine
  else if(Math.random()<dt*8)parts.push({x:x+(Math.random()-.5)*40,y:y-14,vx:(Math.random()-.5)*50,vy:-40,t:.4,col:'#f5d673',r:2.4});
 }
 // did Eli hit a wrong one?
 const S=P.swing;
 if(S&&S.started&&S!==Q.S&&S.t>.05){Q.S=S;
  const near=h=>{const dx=h.x-P.x,dy=h.y-P.y,d=Math.hypot(dx,dy);return d<S.range+18&&(d<36||Math.abs(turn(Math.atan2(P.face.y,P.face.x),Math.atan2(dy,dx)))<S.arc/2+.2);};
  if(!S.hits.has(e)&&!near(Q.list.find(h=>h.real))){const h=Q.list.find(h=>!h.real&&near(h));
   if(h){throwHay(h.x,h.y,18);float(h.x,h.y-60,'Just hay!','#ffcf3b',1.1);Q.list.splice(Q.list.indexOf(h),1);hatsGo(e,m,H.caught);return;}}}
 if(e.t<=0)hatsGo(e,m);
}
function updTurbo(e,m,dt){
 e.hatsT-=dt;
 if(e.state==='hats'){if(phase!=='play'||m.d>760){e.hats=null;e.hidden=false;e.state='home';return;}updHats(e,m,dt);return;}
 if(e.fakes.length&&!(e.state==='wind'&&e.move==='ambush'&&!e.again)){for(const f of e.fakes)throwHay(f.x,f.y,12);e.fakes=[];}
 if(e.state==='chase'&&phase==='play'&&e.cd<=0&&e.hatsT<=0&&m.d<TURBO.hats.from&&clearLine(e.x,e.y,P.x,P.y)){startHats(e);return;}
 updRusty(e,m,dt);
}

/* ---------- how it looks ---------- */
function hayPile(x,y,wob){
 oval(x,y+12,36,11,'rgba(10,0,25,.28)');ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(x-34,y+13);ctx.quadraticCurveTo(x-31,y-12,x-13,y-24);ctx.quadraticCurveTo(x,y-35,x+13,y-24);ctx.quadraticCurveTo(x+31,y-12,x+34,y+13);ctx.closePath();inked('#e2b64a',2.6);
 ctx.strokeStyle='#b98a2c';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<7;i++){const a=x-24+i*8+Math.sin(wob+i)*2,b=y+7-(i%3)*9;ctx.moveTo(a,b);ctx.lineTo(a+5,b-8);}ctx.stroke();
}
function drawTurboFloor(e){return drawRustyFloor(e);}
// the piles and the hats are drawn over the wheat, or nobody would see them
function drawPiles(e){
 for(const f of e.fakes){hayPile(f.x,f.y,f.wob);drawRustyHat(f.x,f.y-30,c=>c,0);}
 if(e.hats)for(const h of [...e.hats.list].sort((a,b)=>a.y-b.y)){const j=Math.abs(Math.sin(T*11+h.wob))*4;hayPile(h.x,h.y-j,h.wob);drawRustyHat(h.x,h.y-34-j*.5+Math.sin(T*9)*1.5,h.real&&e.flash>0?()=>'#fff':c=>c,Math.sin(T*5+h.wob)*.1);}
}
// yellow lanes: nothing comes out of these
function drawTurboFakes(e){
 const W=RUSTY.ambush.wide+6,L=RUSTY.ambush.speed*RUSTY.ambush.time+20;
 for(const f of e.fakes){ctx.save();ctx.translate(f.x,f.y+6);ctx.rotate(Math.atan2(f.dy,f.dx));ctx.fillStyle='rgba(255,207,59,.14)';ctx.fillRect(18,-W,L*.6,W*2);ctx.strokeStyle='rgba(255,207,59,.9)';ctx.lineWidth=3;ctx.setLineDash([5,10]);ctx.strokeRect(18,-W,L*.6,W*2);ctx.setLineDash([]);ctx.restore();}
}
live({x:3080,y:3900,w:2600,h:2400,z:'over',draw(){const e=theRusty();if(e&&e.turbo){drawTurboFakes(e);drawPiles(e);}}});

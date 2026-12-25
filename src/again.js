/* ================================================================
   BOSSES WHO COME BACK, for an Eli who has gotten really strong
   When Glord is gone, a boss Eli already beat can come back ONCE, at about level 50, with a new trick.
   Nothing on the map says so. But a tall column of pale purple smoke stands over him, and the wind
   carries it across town. Follow the smoke.

   Everybody has his own column, but the long trail comes from one at a time: the first one in
   CHAMPS who is waiting. When Eli wins, the next trail shows up. The others are in hungry.js,
   turbo.js, doublebogey.js, queen.js and thirdecho.js.

   WIDE-AWAKE STAN is the first one. He can't get back to sleep. He still does everything
   Slowpoke Stan did (stan.js), he brought the stop sign, and he has one new trick:
     THE BOOMERANG  He hops back and throws the stop sign down the red lane. It comes back to him, too!
                    Hit him while it's in the air and he forgets to catch it. BONK! Free hits.
                    In the second half he throws it twice in a row.
   Red on the ground is exactly where it hits. Change the numbers and see what happens!
   ================================================================ */
const WIDE={
 hp:45000, dmg:145, goo:13000,    // fixed numbers. He does not get stronger when Eli does
 see:240,                                   // how close Eli has to be before he wakes up. Eli can walk past on the other side of the street
 toss:{wind:.8,again:.55,lock:.2,far:430,out:.62,hang:.4,back:.62,size:30,power:1.1,wait:[6,8.5],   // again = the warning before the second throw. far = how far it flies. wait = seconds until he may do it again
  hop:210,air:.5,from:150,                  // if Eli is closer than from, Stan first hops this far back
  bonk:2.6,bar:40},                         // how long he's dizzy when he misses the catch, and how much that fills the white bar
 guns:2.2,                                  // shots do so little to a level 50 boss that this evens it out
};
// every boss who comes back starts like this: the old boss with his own numbers and a new brain. His level is in CHAMPS (badges.js)
function comeBack(e,brain,N){Object.assign(e,{brain,level:e.champ.level,hp:N.hp,maxHp:N.hp,dmg:N.dmg,goo:N.goo});brain.reset(e);e.stats.see=N.see;}
const evenGuns=(N,dmg,from)=>from&&!from.cat&&!from.golf&&!from.echo?dmg*N.guns:dmg;
const theWide=()=>enemies.find(e=>e.brain===WIDEBRAIN&&!e.dead);
const WIDEBRAIN={upd:updWide,hit:wideHit,hurt:wideHurt,floor:drawWideFloor,pose:poseWide,balance:STAN.balance,
 reset(e){Object.assign(e,{half:false,sign:true,bal:0,met:false,dizzy:false,lying:0,move:'',toss:null,tossT:3,twice:false});}};
function makeWide(e){
 makeStan(e);e.wide=true;comeBack(e,WIDEBRAIN,WIDE);
}

/* ---------- getting hit ---------- */
function wideHit(e,dmg,fromBullet){
 if(e.toss&&!e.toss.miss&&!fromBullet&&e.state==='toss'){e.toss.miss=true;float(e.x,e.y-e.r-70,'Huh?!','#fff',1);}   // now he's looking at Eli and not at the sign
 return stanHit(e,evenGuns(WIDE,dmg,fromBullet),fromBullet);
}
function wideHurt(e){
 if(e.half||e.hp>e.maxHp/2)return;
 e.hp=e.maxHp/2;Object.assign(e,{half:true,bal:0,move:'',again:0,toss:null,sign:true,dizzy:false,lying:0,tossT:.5,state:'change'});jump(e,e.hx,e.hy,.8);say('No more naps!');
}

/* ---------- the boomerang ---------- */
function wideToss(e,m,wind){Object.assign(e,{state:'wind',move:'toss',last:'toss',boredT:0,again:0,dir:{x:m.ux,y:m.uy},t:wind,t0:wind});}
// where he hops to: away from Eli, but never to a spot where he can't see him
function hopSpot(e,m){
 const a=Math.atan2(-m.uy,-m.ux);let best=null;
 for(const o of[0,.5,-.5,1,-1,1.5,-1.5]){
  const x=e.x+Math.cos(a+o)*WIDE.toss.hop,y=e.y+Math.sin(a+o)*WIDE.toss.hop;if(!clearLine(x,y,P.x,P.y))continue;
  const n=Math.abs(o)*90+Math.max(0,Math.hypot(x-e.hx,y-e.hy)-260);if(!best||n<best.n)best={x,y,n};}
 return best;
}
// the sign in the air: out, a moment of spinning, and back to wherever Stan is now
function updToss(e,dt){
 const S=WIDE.toss,o=e.toss,was={x:o.x,y:o.y};o.t+=dt;o.spin+=dt*19;
 const k=o.t<S.out?Math.sin(o.t/S.out*1.571):o.t<S.out+S.hang?1:1-Math.pow(clamp((o.t-S.out-S.hang)/S.back,0,1),1.6);
 const back=o.t>=S.out+S.hang,bx=back?e.x:o.x0,by=back?e.y:o.y0;o.x=bx+(o.fx-bx)*k;o.y=by+(o.fy-by)*k;
 // did it go through Eli? Look at the whole way it flew since the last frame
 const dx=o.x-was.x,dy=o.y-was.y,q=clamp(((P.x-was.x)*dx+(P.y-was.y)*dy)/(dx*dx+dy*dy||1),0,1);
 if(Math.hypot(P.x-was.x-dx*q,P.y-was.y-dy*q)<S.size+P.r*.4)hurtEli(e.dmg*S.power,e);
 if(o.t<S.out+S.hang+S.back)return;
 const miss=o.miss;e.toss=null;e.sign=true;
 if(e.state!=='toss')return;                     // he was busy with something else (on his knee), so he just takes it
 e.tossT=S.wait[0]+Math.random()*(S.wait[1]-S.wait[0]);
 if(miss){
  stanRest(e,S.bonk);e.dizzy=true;e.twice=false;e.bal=Math.min(STAN.balance-1,e.bal+S.bar);e.balT=T;e.sqv=(e.sqv||0)+18;
  sfx('clang');shake=Math.max(shake,9);stop=Math.max(stop,.06);float(e.x,e.y-e.r-112,'BONK!',GOLD,1.3);parts.push({x:e.x,y:e.y-e.r,vx:0,vy:0,t:.2,life:.2,col:GOLD,r:30,pow:true,rot:1});return;
 }
 if(e.half&&!e.twice){e.twice=true;const x=P.x-e.x,y=P.y-e.y,d=Math.hypot(x,y)||1;wideToss(e,{ux:x/d,uy:y/d},S.again);return;}
 e.twice=false;stanRest(e,.35);
}

/* ---------- what he does ---------- */
function updWide(e,m,dt){
 e.tossT-=dt;if(e.toss)updToss(e,dt);
 if(e.state==='toss'){e.alert=6;return;}
 if(e.state==='hop'){if(flying(e,50)){const x=P.x-e.x,y=P.y-e.y,d=Math.hypot(x,y)||1;wideToss(e,{ux:x/d,uy:y/d},WIDE.toss.wind);}return;}
 if(e.state==='wind'&&e.move==='toss'){
  if(e.t>WIDE.toss.lock)faceEli(e,m,STAN.turn*dt);
  if(e.t<=0){const S=WIDE.toss;e.state='toss';e.move='';e.atkT=.4;e.sign=false;sfx('heavy',loudAt(e.x,e.y),.8);
   e.toss={t:0,x:e.x,y:e.y,x0:e.x,y0:e.y,fx:e.x+e.dir.x*S.far,fy:e.y+e.dir.y*S.far,spin:0,miss:false};}
  return;
 }
 if(e.state==='chase'&&e.cd<=0&&e.tossT<=0&&phase==='play'&&m.d<460){
  const see=clearLine(e.x,e.y,P.x,P.y);
  if(m.d>=WIDE.toss.from){if(see){wideToss(e,m,WIDE.toss.wind);return;}}
  else{const s=hopSpot(e,m);if(s){e.state='hop';e.move='';e.last='toss';jump(e,s.x,s.y,WIDE.toss.air);return;}}
 }
 updStan(e,m,dt);
}

/* ---------- how it looks ---------- */
function tossLane(x,y,x2,y2,p){
 const w=WIDE.toss.size,L=Math.hypot(x2-x,y2-y);ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(y2-y,x2-x));
 rr(ctx,-w,-w,L+w*2,w*2,w);ctx.fillStyle=hitRed(.14);ctx.fill();ctx.strokeStyle=hitRed(.85);ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.lineDashOffset=-T*90;ctx.stroke();ctx.setLineDash([]);
 rr(ctx,-w,-w,(L+w*2)*clamp(p,.05,1),w*2,w);ctx.fillStyle=hitRed(.22);ctx.fill();ctx.restore();
}
function drawWideFloor(e){
 const S=WIDE.toss,o=e.toss;
 if(o){if(o.t<S.out)tossLane(o.x0,o.y0,o.fx,o.fy,1);else tossLane(o.fx,o.fy,e.x,e.y,(o.t-S.out)/S.hang);}   // the way back turns red before the sign comes
 if(e.state==='wind'&&e.move==='toss'){tossLane(e.x,e.y,e.x+e.dir.x*S.far,e.y+e.dir.y*S.far,1-e.t/e.t0);return true;}
 if(e.state==='hop'){oval(e.x,e.y+16,30,11,'rgba(10,0,25,.35)');return true;}
 return drawStanFloor(e);
}
function poseWide(e){if(e.state==='toss')e.tilt+=(Math.sin(T*9)*.05-e.tilt)*.2;else if(e.state!=='hop')poseStan(e);}
// a nightcap that keeps sliding off
function drawNightcap(C,lx){
 const s=Math.sin(T*2.6)*2;ctx.lineJoin='round';
 ctx.beginPath();ctx.moveTo(-13-lx*2,-19);ctx.quadraticCurveTo(-8,-37,6,-37);ctx.quadraticCurveTo(20,-37,24,-22+s);ctx.quadraticCurveTo(15,-29,12-lx*2,-18);ctx.closePath();inked(C('#7d6bd6'),2.4);
 ctx.strokeStyle=C('#cfc4ff');ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(-5,-30);ctx.lineTo(3,-22);ctx.moveTo(5,-35);ctx.lineTo(12,-26);ctx.stroke();
 rr(ctx,-15-lx*2,-22,29,6,3);inked(C('#f4efff'),2);ctx.beginPath();ctx.arc(24,-20+s,4.2,0,6.283);inked(C('#f4efff'),1.8);
}

/* ================= THE SMOKE =================
   Pale, wide and high up in the sky, so nobody takes it for the dark smoke that clings to a
   Gloom-Eyed monster, or for the gold sparkles around a campfire. Only looks, no rules. */
const SMOKE={
 tall:760,                  // how high the column stands
 drift:{x:330,y:1200},      // the wind blows toward here: Eli's treehouse
 reach:.97,                 // how much of the way there the smoke gets before it's gone
 column:26, trail:64,       // how many puffs in the column and in the long trail
 size:[26,92],              // how big a puff is at the start and at the end
 bright:.62, fight:.1,      // how thick it looks, and how thick while Eli is fighting
};
let smokePic=null,smokeA=1,smokeT=0;const smokeK={},windK={};   // smokeK: 1 = the smoke is there, 0 = gone. It clears slowly when the boss is beaten
function puffPic(){
 if(smokePic)return smokePic;
 // a cartoon cloud: round bumps with a clear edge, dark underneath and light on top
 const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d'),bumps=[[52,88,34],[108,90,32],[80,98,38],[62,60,32],[98,62,30],[80,44,26]];
 for(const[x,y,r,col]of[[0,5,2,'#8a5fd6'],[0,0,0,'#b48df2'],[-4,-7,-8,'#d3b8ff'],[-7,-12,-17,'#eddfff']]){g.fillStyle=col;for(const b of bumps){g.beginPath();g.arc(b[0]+x,b[1]+y,Math.max(3,b[2]+r),0,6.283);g.fill();}}
 return smokePic=c;
}
// where a puff is, u of the way along (0 = at the boss, 1 = the end). The first part goes up, the rest goes with the wind
function smokeAt(c,k){
 const S=SMOKE;if(k<1)return[c.x+Math.sin(k*5-T*.5)*46*k,c.y-20-S.tall*k];
 const u=k-1,x=c.x+(S.drift.x-c.x)*S.reach*u,top=c.y-20-S.tall*(1+.12*Math.sin(u*3.14)),y=top+(S.drift.y-top)*S.reach*u*u;
 return[x+Math.sin(5-T*.5)*46*(1-u),y+Math.sin(u*9-T*.35)*60*u];
}
function drawSmoke(L,R,U,D){
 const S=SMOKE,dt=clamp(T-smokeT,0,.1);smokeT=T;smokeA=toward(smokeA,B.active&&!B.dead||enemies.some(afterEli)?S.fight/S.bright:1,2,dt);
 const next=CHAMPS.find(c=>c.after&&!c.quiet&&enemies.some(e=>e.champ===c&&!e.dead));   // whose trail reaches the treehouse
 for(const c of CHAMPS){
  if(!c.after||c.quiet)continue;   // quiet = no smoke: he lives in the Fallen City
  const here=enemies.some(e=>e.champ===c&&!e.dead);smokeK[c.id]=here?1:Math.max(0,(smokeK[c.id]||0)-dt*.3);const all=smokeK[c.id];if(all<=0)continue;
  const far=windK[c.id]=clamp((windK[c.id]??(c===next?1:0))+(c===next&&here?dt*.3:-dt*.3),0,1);
  const pic=puffPic();ctx.save();
  const puff=(k,r,a,n)=>{const[x,y]=smokeAt(c,k),h=Math.sin(n*12.99)*r*.7,X=x+h,Y=y+Math.cos(n*7.3)*r*.6;a*=clamp((Math.hypot(X-P.x,Y-P.y+14)-r*.55)/90,.12,1);   // it thins out around Eli
   if(a<=.01||X<L-r||X>R+r||Y<U-r||Y>D+r)return;ctx.globalAlpha=a;ctx.drawImage(pic,X-r,Y-r,r*2,r*2);};
  if(far>0)for(let i=0;i<S.trail;i++){const w=(i/S.trail+T*.009)%1;puff(1+w,S.size[1]*(.62+.38*w)*(.75+.35*Math.abs(Math.sin(i*4.7))),S.bright*all*far*smokeA*Math.min(1,w*14)*(1-w)**.45*.7,i+40);}
  for(let i=0;i<S.column;i++){const w=(i/S.column+T*.035)%1;puff(w,S.size[0]+(S.size[1]*.62-S.size[0])*w,S.bright*all*smokeA*Math.min(1,w*10)*(w>.9?(1-w)*10:1),i);}
  ctx.restore();
 }
 // the sign that is flying right now, on top of everything so Eli can always see it
 const e=theWide();if(e&&e.toss){const o=e.toss;oval(o.x,o.y+18,20,8,'rgba(10,0,25,.3)');ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.spin);ctx.translate(0,24);drawStopSign(ctx,0,0,-1.571,1.35);ctx.restore();}
}

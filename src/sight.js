/* ================================================================
   SIGHT: monsters only come for Eli when they see him
   Every monster looks one way, and sees what is in front of it. Houses, cars and fences block the view.
   So Eli can sneak past behind its back.
     1. Nobody there: it looks around and wanders a little. A whole group looks roughly the same way.
     2. It sees something: "?" It stops and stares. The closer Eli is, the faster it makes up its mind.
     3. It's sure: "Hey!" It comes for him, and so do its friends.
     4. Eli gets out of sight: it goes to where it last saw him, looks around, and gives up.
   Hitting a monster that hasn't noticed Eli does extra damage. If that beats it, its friends only look up.
   Bosses, the Hall Monitor and Glord's helpers don't use any of this. They always know where Eli is.
   ================================================================ */
const SIGHT={
 showCone:true,        // false = don't draw on the ground what monsters can see
 coneFrom:470,         // only draw it when Eli is this close
 far:1.1,              // how far they see: this times "see" in ETYPES (1-tune.js)
 night:1.12,           // at night they see this much farther
 wide:.9,              // how far to each side they see (1.57 would be everything in front of them)
 hear:54,              // this close they notice him even from behind...
 hearRoll:105,         // ...and a roll is louder
 quick:.3, slow:1.15,  // seconds until it's sure: right in front of its nose, and at the far end of its view
 forget:.45,           // how fast it calms down again when he's gone (1 = in one second)
 turn:2.1,             // how fast it turns its head
 look:[4,7],           // a group looks somewhere else after this many seconds (from, to)
 stroll:46, strollSpeed:.32,   // how far it wanders from its spot, and how fast
 chaseFar:1.6,         // once it's after him it can see this much farther, all around
 memory:1.6,           // seconds it still knows where he is after losing sight of him
 search:3.2,           // seconds it looks around at the last place it saw him
 ambush:1.5,           // the first hit on a monster that hasn't noticed him
};
const looksAround=e=>!e.brain&&!e.minion&&!e.baby;                       // who uses these rules
const unaware=e=>looksAround(e)&&(e.state==='idle'||e.state==='home'||e.state==='search');
const lookVec=e=>unaware(e)&&e.look!==undefined?{x:Math.cos(e.look),y:Math.sin(e.look)}:null;   // for drawing it: where are its eyes pointing?
const sightFar=e=>(e.stats||ETYPES[e.type]).see*SIGHT.far*(night()?SIGHT.night:1);
// can it see (or hear) Eli right now?
function spots(e,d){
 if(phase!=='play'||inArena(P)||inArena(e))return false;
 if(d<e.r+(P.rollT>0?SIGHT.hearRoll:SIGHT.hear))return clearLine(e.x,e.y,P.x,P.y);
 return d<sightFar(e)&&Math.abs(turn(e.look,Math.atan2(P.y-e.y,P.x-e.x)))<SIGHT.wide&&clearLine(e.x,e.y,P.x,P.y);
}
// a group turns together, so there's a front and a back to it, and a right moment to go
const groupLooks=new Map();
function groupLook(e){
 const k=e.group??e.hx+','+e.hy;let g=groupLooks.get(k);
 if(!g||T>g.until||T<g.from){const a=g&&T>=g.from?g.a+(1+Math.random()*1.5)*(Math.random()<.5?-1:1):Math.random()*6.283;g={a,from:T,until:T+SIGHT.look[0]+Math.random()*(SIGHT.look[1]-SIGHT.look[0])};groupLooks.set(k,g);}
 return g;
}
// what a monster does while it isn't after Eli. Returns true when it starts to chase him
function updLook(e,m,dt){
 if(e.look===undefined){e.look=groupLook(e).a;e.notice=0;}
 if(e.state==='idle'&&e.stareT>0)e.stareT-=dt;
 const seen=spots(e,m.d),before=e.notice;
 if(seen){const k=clamp((m.d-90)/(sightFar(e)-90),0,1);e.notice+=dt/(SIGHT.quick+(SIGHT.slow-SIGHT.quick)*k);e.wantLook=Math.atan2(m.uy,m.ux);e.stareT=1.1;}
 else e.notice=Math.max(0,e.notice-dt*SIGHT.forget);
 if(before<.25&&e.notice>=.25)e.sqv=(e.sqv||0)-5;
 if(e.notice>=1){
  e.notice=1;
  if(m.home<700&&notices(e,m.d)){wakeUp(e);float(e.x,e.y-e.r-34,'Hey!','#ffcf3b');return true;}   // if a big fight is already going on, it just stares: see roomFor in monsters.js
 }
 if(e.stareT>0&&e.state!=='search')e.dirT=0;                                             // "huh?"
 else if(e.state==='search'){
  const dx=e.lastX-e.x,dy=e.lastY-e.y,d=Math.hypot(dx,dy);
  if(e.searchT===undefined){                                                             // on the way to where it last saw him
   e.goT-=dt;if(d<26||e.goT<=0)e.searchT=SIGHT.search;
   else{e.wantLook=Math.atan2(dy,dx);const w=clearLine(e.x,e.y,e.lastX,e.lastY)?{x:dx/d,y:dy/d}:pathTo(e,m);m.step(w.x,w.y,.85);}
  }else{
   if((e.searchT-=dt)<=0){e.state='home';e.searchT=undefined;}
   else if(!(e.dirT>T)){e.dirT=T+.8;e.wantLook=e.look+(1.2+Math.random())*(Math.sin(e.searchT*9)>0?1:-1);}
  }
 }
 else if(m.home>SIGHT.stroll+24||e.state==='home'){                                      // back to its own spot
  const hx=e.hx-e.x,hy=e.hy-e.y,h=m.home||1;m.step(hx/h,hy/h,.8);e.wantLook=Math.atan2(hy,hx);
  if(m.home<30&&e.state==='home'){e.state='idle';e.hp=e.maxHp;e.stance=0;}
 }
 else{
  const g=groupLook(e);e.wantLook=g.a+Math.sin(e.wob*7)*.6;
  // a few steps now and then, the way it's looking
  if(Math.sin(T*.9+e.wob*3)>.45){const x=Math.cos(e.look),y=Math.sin(e.look);if(Math.hypot(e.x+x*8-e.hx,e.y+y*8-e.hy)<SIGHT.stroll)m.step(x,y,SIGHT.strollSpeed);}
 }
 e.look+=clamp(turn(e.look,e.wantLook),-SIGHT.turn*dt*(e.stareT>0?1.6:1),SIGHT.turn*dt*(e.stareT>0?1.6:1));
 e.dir={x:Math.cos(e.look),y:Math.sin(e.look)};
 return false;
}
// the way around a house is only worked out toward Eli (wayTo). It just lost him, so that's still nearly right
const pathTo=(e,m)=>wayTo(e,m.d,m.ux,m.uy);
// it knows where Eli is now
function wakeUp(e){
 if(e.state==='idle'||e.state==='home')chasersNow++;
 e.state='chase';e.notice=1;e.lostT=0;e.stareT=0;e.searchT=undefined;e.lastX=P.x;e.lastY=P.y;e.cd=Math.max(e.cd,.25);wakePack(e,230);
 if(!seenTypes[e.type]){seenTypes[e.type]=1;float(P.x,P.y-46,SCARED[e.type],'#fff');}
}
// while it's after him: does it still know where he is?
function keepsTrack(e,m,dt){
 if(phase!=='play'||inArena(P)||inArena(e)||m.home>800){e.state='home';e.notice=0;return false;}
 const far=sightFar(e)*SIGHT.chaseFar;
 if(m.d<far&&(e.alert>0&&m.d<620||clearLine(e.x,e.y,P.x,P.y))){e.lostT=0;e.lastX=P.x;e.lastY=P.y;return true;}
 e.lostT=(e.lostT||0)+dt;
 if(e.lostT<SIGHT.memory&&m.d<far*1.3){e.lastX=P.x;e.lastY=P.y;return true;}
 e.state='search';e.searchT=undefined;e.goT=5;e.notice=0;e.look=Math.atan2(m.uy,m.ux);e.wantLook=e.look;e.stareT=0;return false;
}
// Eli hits one that hasn't noticed him. Returns how much harder that hit counts (0 = it had already seen him)
function ambush(e,fromBullet){
 if(!unaware(e))return 0;
 const sneaky=!fromBullet&&e.state==='idle'&&e.notice<1;
 e.state='chase';e.alert=5;e.lostT=0;e.lastX=P.x;e.lastY=P.y;e.notice=1;e.stareT=0;e.searchT=undefined;e.cd=Math.max(e.cd,.5);e.surprised=T;chasersNow++;
 if(sneaky)float(e.x,e.y-e.r-44,'Sneak attack!','#ffcf3b',1.2);
 return sneaky?SIGHT.ambush:1;
}
// its friends come running if it's still standing. If not, they only look up
function friendsHear(e){
 if(e.surprised!==T)return;e.surprised=0;
 if(e.hp>0)wakePack(e,230);else noise(e.x,e.y,200);
}
// something made a sound at x,y: monsters nearby turn around to look. They don't know it was Eli until they see him
function noise(x,y,far){
 for(const e of enemies)if(!e.dead&&(e.state==='idle'||e.state==='home')&&looksAround(e)&&Math.hypot(e.x-x,e.y-y)<far){
  e.wantLook=Math.atan2(y-e.y,x-e.x);e.stareT=1.6;e.notice=Math.max(e.notice||0,.3);}
}

/* ---------- drawing it ---------- */
// what it sees, softly on the ground. It stops at walls, because the monster can't see through them either
const RAYS=12;
function drawCone(e){
 if(e.type==='mail'||!SIGHT.showCone||phase!=='play'||!unaware(e)||e.look===undefined||e.dead)return;
 const d=Math.hypot(P.x-e.x,P.y-e.y),near=clamp((SIGHT.coneFrom-d)/90,0,1);if(near<=0)return;
 const R=sightFar(e);
 if(!(e.rayT>T&&e.rayT<T+1)||!e.rays){ // feeling for walls takes time, so only a few times a second
  e.rayT=T+.1+Math.random()*.05;e.rayA=e.look;e.rays=[];
  for(let i=0;i<=RAYS;i++){const a=e.look-SIGHT.wide+2*SIGHT.wide*i/RAYS,c=Math.cos(a),s=Math.sin(a);let r=24;while(r<R&&!blocked(e.x+c*r,e.y+s*r))r+=20;e.rays.push(Math.min(r,R));}
 }
 const n=e.notice||0,rgb=n<.25?'255,250,215':n<.99?'255,196,70':'255,150,60',k=near*(n<.25?.27:.3+.1*n);
 const g=ctx.createRadialGradient(e.x,e.y,10,e.x,e.y,R);g.addColorStop(0,`rgba(${rgb},${k})`);g.addColorStop(.6,`rgba(${rgb},${k*.6})`);g.addColorStop(1,`rgba(${rgb},${k*.12})`);
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(e.x,e.y+6);
 for(let i=0;i<=RAYS;i++){const a=e.look-SIGHT.wide+2*SIGHT.wide*i/RAYS;ctx.lineTo(e.x+Math.cos(a)*e.rays[i],e.y+6+Math.sin(a)*e.rays[i]);}
 ctx.closePath();ctx.fill();
}
// the "?" over its head. It fills up while it makes up its mind
function drawHuh(e,y){
 if(!unaware(e)||e.dead)return;
 const n=e.notice||0,look=e.state==='search';if(n<.25&&!look)return;
 const s=look?17:16+n*9,yy=y+Math.sin(T*6+e.wob)*1.5;label('?',e.x,yy,n>=.7?'#ff9a3d':n>=.25?'#ffcf3b':'#fff',s);
}

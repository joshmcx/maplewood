/* ================================================================
   HOME: the inside of the treehouse. This file is only the engine:
   walking around up there, building rooms, picking things up and
   putting them down anywhere, and the friends who live there.
   WHAT there is (rooms, things, friends, prices) is in home-eli.js,
   so another game can use this file with its own list.
   While Eli is inside (homeIn) the world outside stands still.
   Saved in SAVE.home: rooms he built, things he owns, where they stand.
   ================================================================ */
const HX=20000;          // the inside sits far away from the map, so nothing outside can bump into it
const ROOMS={},THINGS={},FRIENDS={};   // filled in by home-eli.js
const HOMETUNE={
 palGoo:.06,             // every morning each friend leaves this part of an upgrade's price in the goo jar. Twice that if their favorite thing is out
 jarDays:2,              // the jar holds this many mornings
 palSpeed:62,
};
let homeIn=false;
SAVE.home={rooms:{},own:{},at:{},jar:0,dark:false};
const HOME={carry:null,hop:0,dance:0,pals:[],near:null,cx:0,cy:0,cam:false,back:null};

/* ---------- what Eli has ---------- */
const hasRoom=id=>!!ROOMS[id]&&(!!ROOMS[id].start||!!SAVE.home.rooms[id]);
const builtRooms=()=>Object.keys(ROOMS).filter(k=>ROOMS[k].w&&hasRoom(k));
const ownsThing=id=>{const t=THINGS[id];return !!t&&(!!t.start||!!SAVE.home.own[id]||!!(t.when&&t.when()));};
const placed=()=>Object.keys(SAVE.home.at).filter(id=>THINGS[id]&&ownsThing(id)&&id!==HOME.carry);
const hasPal=id=>!!SAVE.flags['friend '+id];
const palIds=()=>Object.keys(FRIENDS).filter(hasPal);
const favOut=id=>{const at=SAVE.home.at[FRIENDS[id].fav];return !!at&&ownsThing(FRIENDS[id].fav);};

/* ---------- the goo jar: friends drop some in every morning ---------- */
const palGoo=()=>palIds().reduce((n,id)=>n+upgradeCost()*HOMETUNE.palGoo*(favOut(id)?2:1),0);
function updJar(){   // runs outside too
 const n=night(),h=SAVE.home;if(n===!!h.dark)return;h.dark=n;
 if(!n&&palIds().length){const day=palGoo();h.jar=Math.round(Math.min(h.jar+day,Math.max(h.jar,day*HOMETUNE.jarDays)));}
}

/* ---------- the floor: rooms, and the bridges between them ---------- */
const floorOf=r=>({x:HX+r.x+12,y:r.y+(r.wall?42:18),w:r.w-24,h:r.h-(r.wall?42:18)-12});
const linkOf=r=>({x:HX+r.link[0],y:r.link[1],w:r.link[2],h:r.link[3]});
const isIn=(x,y,b)=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
function homeFree(x,y){for(const id of builtRooms()){const r=ROOMS[id];if(isIn(x,y,floorOf(r))||r.link&&isIn(x,y,linkOf(r)))return true;}return false;}
const roomAt=(x,y)=>{let best='',bd=1e9;for(const id of builtRooms()){const r=ROOMS[id],f=floorOf(r);if(isIn(x,y,f))return id;const d=Math.hypot(x-f.x-f.w/2,y-f.y-f.h/2);if(d<bd){bd=d;best=id;}}return best;};
const boxOf=(id,at)=>{const t=THINGS[id],[x,y]=at||SAVE.home.at[id];return{x:x-t.w/2,y:y-t.d,w:t.w,h:t.d};};
function homeSolids(){
 const out=placed().filter(id=>!THINGS[id].flat).map(id=>boxOf(id));
 for(const id of builtRooms())for(const[x,y,w,h]of ROOMS[id].solid||[])out.push({x:HX+x,y,w,h});
 return out;
}
// walk, but never off the edge and never through the furniture
function homeMove(o,dx,dy,r){
 const x0=o.x,y0=o.y;
 if(homeFree(o.x+dx,o.y))o.x+=dx;if(homeFree(o.x,o.y+dy))o.y+=dy;
 for(const b of homeSolids()){
  const cx=clamp(o.x,b.x,b.x+b.w),cy=clamp(o.y,b.y,b.y+b.h);let ax=o.x-cx,ay=o.y-cy,d=Math.hypot(ax,ay);if(d>=r)continue;
  let nx,ny;if(d>0){nx=cx+ax/d*r;ny=cy+ay/d*r;}
  else{const l=o.x-b.x,q=b.x+b.w-o.x,t=o.y-b.y,u=b.y+b.h-o.y,m=Math.min(l,q,t,u);nx=o.x;ny=o.y;if(m===u)ny=b.y+b.h+r;else if(m===l)nx=b.x-r;else if(m===q)nx=b.x+b.w+r;else ny=b.y-r;}
  if(homeFree(nx,ny)){o.x=nx;o.y=ny;}else if(homeFree(nx,o.y)&&nx!==o.x)o.x=nx;else if(homeFree(o.x,ny)&&ny!==o.y)o.y=ny;
 }
 return Math.hypot(o.x-x0,o.y-y0);
}
// may this thing stand here? In one room, off the bridges and ladders, and not on top of something else
const hits=(a,b,m)=>a.x<b.x+b.w+m&&a.x+a.w>b.x-m&&a.y<b.y+b.h+m&&a.y+a.h>b.y-m;
function canPut(id,x,y){
 const b=boxOf(id,[x,y]),t=THINGS[id];
 if(!builtRooms().some(k=>{const f=floorOf(ROOMS[k]);return b.x>=f.x-4&&b.x+b.w<=f.x+f.w+4&&b.y>=f.y-(ROOMS[k].wall?8:0)&&b.y+b.h<=f.y+f.h+2;}))return false;
 if(t.flat)return true;
 for(const k of builtRooms()){const r=ROOMS[k];if(r.link&&hits(b,linkOf(r),28))return false;for(const[a,c,w,h]of r.keep||[])if(hits(b,{x:HX+a,y:c,w,h},0))return false;}
 return !homeSolids().some(s=>hits(b,s,1))&&!(P.x>b.x-9&&P.x<b.x+b.w+9&&P.y>b.y-9&&P.y<b.y+b.h+9);
}
// a free spot for something new, close to the middle of the room Eli is in
function freeSpot(id){
 const r=ROOMS[roomAt(P.x,P.y)]||ROOMS[builtRooms()[0]],f=floorOf(r),mx=f.x+f.w/2,my=f.y+f.h/2;
 for(let far=0;far<240;far+=16)for(let a=0;a<6.28;a+=.52){const x=Math.round(mx+Math.cos(a)*far),y=Math.round(my+Math.sin(a)*far);if(canPut(id,x,y))return[x,y];}
 return null;
}

/* ---------- going up and coming down ---------- */
const LADDER={x:TREEHOUSE.x,y:TREEHOUSE.y+76};
const atLadder=()=>!homeIn&&Math.hypot(P.x-LADDER.x,P.y-LADDER.y)<36;
function enterHome(){
 const m=ROOMS[builtRooms()[0]];
 HOME.back={x:LADDER.x,y:LADDER.y+14};homeIn=true;HOME.carry=null;HOME.cam=false;HOME.dance=HOME.hop=0;
 for(const id in SAVE.home.at){const b=THINGS[id]&&boxOf(id);if(!b||!homeFree(b.x+b.w/2,b.y+b.h-1))delete SAVE.home.at[id];}   // a room that went away gives its things back
 P.x=HX+m.door[0];P.y=m.door[1]-16;P.face={x:0,y:-1};stillEli();hideNote();nearThing=null;bullets=[];lobs=[];parts=[];texts=[];
 HOME.pals=palIds().map(id=>newPal(id)).concat(KIT.cats.filter(c=>SAVE.cats[c.kind]).map(c=>({...newPal(null),cat:c.kind})));
 say(m.name);fade();saveGame();
}
function stillEli(){P.rollT=P.swingT=P.healT=P.vx=P.vy=P.kx=P.ky=P.jog=P.jogT=P.wantSwing=P.wantRoll=P.wantJuice=P.charge=0;P.swing=null;P.charging=P.chargeFull=false;for(const k in act)act[k]=false;}
function leaveHome(slide){
 if(HOME.carry)putAway();
 homeIn=false;hideNote();nearThing=null;stillEli();parts=[];texts=[];
 P.x=slide?slide[0]:HOME.back.x;P.y=slide?slide[1]:HOME.back.y;P.face={x:slide?-1:0,y:slide?.2:1};P.iT=Math.max(P.iT,1);
 if(slide){P.rollDir={x:-1,y:.25};P.rollT=TUNE.rollTime;dust(P.x,P.y+8,9);}
 camReady=false;resetCats();fade();saveGame();
}
function fade(){$('c').animate([{opacity:0},{opacity:1}],320);}

/* ---------- carrying things ---------- */
const carrySpot=()=>{const t=THINGS[HOME.carry],f=P.face;return[Math.round(P.x+f.x*(t.w/2+18)),Math.round(P.y+f.y*(f.y>0?t.d+16:18)+(Math.abs(f.y)<.5?t.d/2:0))];};
function putAway(){delete SAVE.home.at[HOME.carry];HOME.carry=null;saveGame();}
// what the Swing button does up here
const homeVerb=()=>HOME.carry?'Put down':HOME.near?'Pick up':'';
function grabOrDrop(){
 if(HOME.carry){
  const at=carrySpot();if(!canPut(HOME.carry,...at)){float(P.x,P.y-64,"Doesn't fit there",'#ff9ab0',1.1);A.sqv+=4;return;}
  const id=HOME.carry;HOME.carry=null;SAVE.home.at[id]=at;A.sqv+=7;dust(at[0],at[1],7);
  for(const p of HOME.pals)if(p.id&&FRIENDS[p.id].fav===id&&!night())goTo(p,at[0],at[1]+16,'play');   // somebody has been waiting for this
  saveGame();
 }else if(HOME.near){HOME.carry=HOME.near;HOME.near=null;A.sqv-=6;hideNote();}
}

/* ---------- the friends who live here ---------- */
const newPal=id=>{const k=builtRooms(),s=homeSpot(k[Math.random()*k.length|0]);return{id,x:s[0],y:s[1],dir:1,st:'sit',t:Math.random()*3,walk:0,hop:0,path:[],stuck:0,line:0};};
function homeSpot(id){const f=floorOf(ROOMS[id]),S=homeSolids();for(let i=0;i<20;i++){const x=f.x+14+Math.random()*(f.w-28),y=f.y+10+Math.random()*(f.h-16);if(!S.some(b=>isIn(x,y,{x:b.x-10,y:b.y-8,w:b.w+20,h:b.h+16})))return[x,y];}return[f.x+f.w/2,f.y+f.h/2];}
// the way across the floor, around the furniture and over the bridges: a flood over a grid, starting at the far end
const STEP=10;let mapKey='',map=null;
const roomy=(x,y)=>homeFree(x,y)&&homeFree(x-3,y)&&homeFree(x+3,y)&&homeFree(x,y-3)&&homeFree(x,y+3);   // not right on an edge
function homeMap(){
 const key=builtRooms().join()+JSON.stringify(placed().map(id=>[id,SAVE.home.at[id]]));if(key===mapKey)return map;mapKey=key;
 const fl=builtRooms().map(id=>floorOf(ROOMS[id])),x0=Math.min(...fl.map(f=>f.x)),y0=Math.min(...fl.map(f=>f.y)),w=Math.ceil((Math.max(...fl.map(f=>f.x+f.w))-x0)/STEP)+1,h=Math.ceil((Math.max(...fl.map(f=>f.y+f.h))-y0)/STEP)+1,S=homeSolids(),open=new Uint8Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+i*STEP,y=y0+j*STEP;if(roomy(x,y)&&!S.some(b=>Math.hypot(x-clamp(x,b.x,b.x+b.w),y-clamp(y,b.y,b.y+b.h))<9))open[j*w+i]=1;}
 return map={x0,y0,w,h,open};
}
function homeWay(ax,ay,bx,by){
 const{x0,y0,w,h,open}=homeMap(),at=c=>[x0+c%w*STEP,y0+(c/w|0)*STEP];
 const near=(x,y,ok)=>{let c=-1,bd=1e9;for(let j=0,k=0;j<h;j++){const v=y0+j*STEP-y;for(let i=0;i<w;i++,k++){const u=x0+i*STEP-x,d=u*u+v*v;if(d<bd&&ok(k)){bd=d;c=k;}}}return c;};
 const from=near(ax,ay,k=>open[k]);if(from<0)return[];
 const prev=new Int32Array(open.length).fill(-1),q=[from];prev[from]=from;
 for(let n=0;n<q.length;n++){const c=q[n],i=c%w;for(const[d,ok]of[[-1,i>0],[1,i<w-1],[-w,c>=w],[w,c<w*(h-1)]])if(ok&&open[c+d]&&prev[c+d]<0){prev[c+d]=c;q.push(c+d);}}
 let c=near(bx,by,k=>prev[k]>=0);const cells=[c];while(c!==from)cells.push(c=prev[c]);cells.reverse();
 // cut the corners wherever there is a clear line
 const P0=cells.map(at),clear=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5);for(let k=1;k<n;k++){const u=(a[0]+(b[0]-a[0])*k/n-x0)/STEP,v=(a[1]+(b[1]-a[1])*k/n-y0)/STEP,i=Math.floor(u+.01),j=Math.floor(v+.01),I=Math.ceil(u-.01),J=Math.ceil(v-.01);if(!open[j*w+i]||!open[j*w+I]||!open[J*w+i]||!open[J*w+I])return false;}return true;};
 const out=[P0[0]];for(let i=0;i<P0.length-1;){let j=P0.length-1;while(j>i+1&&!clear(P0[i],P0[j]))j--;out.push(P0[j]);i=j;}
 return out;
}
function goTo(p,x,y,then){p.path=homeWay(p.x,p.y,x,y);p.then=then||'sit';p.stuck=0;p.st='walk';}
function updPal(p,dt,i){
 p.t-=dt;p.hop=Math.max(0,p.hop-dt*2.4);
 if(HOME.dance>0){p.st='dance';p.path=[];p.walk+=dt*10;p.t=Math.random();return;}
 if(p.path.length){
  const[tx,ty]=p.path[0],dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy),v=HOMETUNE.palSpeed*(p.fast?2:1)*dt;
  if(d<5){p.path.shift();if(!p.path.length){p.st=p.then;p.t=p.then==='play'?9:3+Math.random()*7;p.fast=false;if(p.then==='play'||p.then==='eat')p.hop=1;}return;}
  if(Math.abs(dx)>3)p.dir=dx<0?-1:1;p.walk+=dt*(p.fast?17:10);
  if(p.over>0){p.over-=dt;const x=p.x+dx/d*Math.min(v,d),y=p.y+dy/d*Math.min(v,d);if(homeFree(x,y)){p.x=x;p.y=y;}}
  else if(homeMove(p,dx/d*Math.min(v,d),dy/d*Math.min(v,d),8)<v*.3){p.stuck+=dt;if(p.stuck>.5){p.stuck=0;p.over=.9;p.hop=1;}}   // boxed in by furniture: hop over it
  return;
 }
 if(p.st==='play'){if(p.hop<=0&&Math.random()<dt*1.4){p.hop=1;p.dir=-p.dir;}if(Math.random()<dt*.5)float(p.x,p.y-34,'♥','#ff6b8b',1);}
 if(night()&&p.st!=='sleep'){const bed=HOME.beds&&HOME.beds(i);if(bed&&Math.hypot(bed[0]-p.x,bed[1]-p.y)>12){goTo(p,bed[0],bed[1],'sleep');return;}p.st='sleep';}
 if(p.st==='sleep'){if(night())return;p.st='sit';p.t=Math.random()*3;}
 if(p.t>0)return;
 const fav=p.id&&FRIENDS[p.id].fav,out=placed();
 if(fav&&favOut(p.id)&&fav!==HOME.carry&&Math.random()<.4){const[x,y]=SAVE.home.at[fav];goTo(p,x+(Math.random()-.5)*20,y+12,'play');}
 else if(out.length&&Math.random()<.3){const[x,y]=SAVE.home.at[out[Math.random()*out.length|0]];goTo(p,x+(Math.random()-.5)*30,y+14);}
 else{const k=builtRooms();goTo(p,...homeSpot(k[Math.random()*k.length|0]));}
}
function petPal(p){
 p.path=[];p.st='sit';p.t=4;p.hop=1;p.dir=P.x<p.x?-1:1;A.sqv+=4;for(let i=0;i<5;i++)float(p.x+(i-2)*9,p.y-32-(i%2)*9,'♥','#ff6b8b',.9+i*.12);
 if(p.cat){float(p.x,p.y-52,p.cat==='momo'?'mrrrow':'mew!','#ffd9a8',1.6);return;}
 const F=FRIENDS[p.id],L=favOut(p.id)?F.happy:F.lines;showNote(F.name,L[p.line++%L.length]);
}
// everybody comes running
function callPals(x,y,then){HOME.pals.forEach((p,i)=>{const a=i/HOME.pals.length*3.14+.1,s=[x+Math.cos(a)*(46+i%2*18),y+Math.sin(a)*24];p.fast=true;goTo(p,...(homeFree(...s)?s:[x,y+10]),then);});}

/* ---------- every frame while Eli is inside ---------- */
function updHome(dt){
 updClock(dt);HOME.dance=Math.max(0,HOME.dance-dt);HOME.hop=Math.max(0,HOME.hop-dt);P.iT=0;P.st=P.maxSt;
 const inp=moveInput();
 if(P.rollT>0){P.rollT-=dt;const v=TUNE.rollSpeed*(.55+.9*P.rollT/TUNE.rollTime)*dt;homeMove(P,P.rollDir.x*v,P.rollDir.y*v,10);if(P.rollT<=0){P.rollEnd=T;A.sqv+=8;}}
 else{
  if(act.roll&&!HOME.carry){const d=inp.l>.2?{x:inp.x/inp.l,y:inp.y/inp.l}:{...P.face};P.rollDir=d;P.face={...d};P.rollT=TUNE.rollTime;}
  const sp=TUNE.eliSpeed*(HOME.carry?.75:1),k=1-Math.exp(-18*dt);P.vx+=((inp.l>.1?inp.x*sp:0)-P.vx)*k;P.vy+=((inp.l>.1?inp.y*sp:0)-P.vy)*k;
  const v=Math.hypot(P.vx,P.vy);if(v>6){homeMove(P,P.vx*dt,P.vy*dt,10);P.walk+=dt*v*.1;}
  if(inp.l>.1)P.face={x:inp.x/inp.l,y:inp.y/inp.l};
 }
 HOME.pals.forEach((p,i)=>updPal(p,dt,i));
 // the closest thing he could pick up. Rugs come last
 HOME.near=null;if(!HOME.carry){let bd=30;for(const id of placed()){const b=boxOf(id),t=THINGS[id],d=Math.hypot(P.x-clamp(P.x,b.x,b.x+b.w),P.y-clamp(P.y,b.y,b.y+b.h))+(t.flat?22:0);if(d<bd){bd=d;HOME.near=id;}}}
 if(act.swing)grabOrDrop();
 // the closest thing he could use
 let best=null,bd=1e9;const see=(o,r)=>{const d=Math.hypot(P.x-o.x,P.y-o.y);if(d<r&&d<bd){best=o;bd=d;}};
 for(const id of builtRooms())for(const s of ROOMS[id].spots||[])if((!s.when||s.when())&&(!HOME.carry||s.carry))see(Object.assign(s,{x:HX+s.at[0],y:s.at[1]}),s.r||44);
 if(!HOME.carry){
  for(const id of placed()){const t=THINGS[id],[x,y]=SAVE.home.at[id];if(t.use&&(!t.use.when||t.use.when()))see({x,y:y+2,up:t.h+10,verb:t.use.verb,title:t.name,text:t.use.text,act:t.use.act&&(()=>t.use.act(x,y)),id},t.w/2+26);}
  for(const p of HOME.pals)if(!p.path.length||nearThing&&nearThing.pal===p)see({x:p.x,y:p.y,up:44,verb:'Pet '+(p.cat?CATS[p.cat].name:FRIENDS[p.id].name),act:()=>petPal(p),pal:p},40);
 }
 if(best&&best.id&&nearThing&&nearThing.id===best.id)best.n=nearThing.n;
 nearThing=best;if(best)best.n=best.n||0;
 if(act.rest&&nearThing)useThing(nearThing);
 if(noteAt){noteAt.t-=dt;if(noteAt.t<0||Math.hypot(P.x-noteAt.x,P.y-noteAt.y)>90)hideNote();}
}

/* ================================================================
   DRAWING THE INSIDE
   ================================================================ */
// small helpers for painting furniture. They only run when something gets painted
const HD={
 bx:(g,x,y,w,h,c,r,lw)=>{rr(g,x,y,w,h,r??3);gInk(g,c,lw||2);},
 fl:(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);},
 dot:(g,x,y,r,c,lw)=>{g.beginPath();g.arc(x,y,r,0,6.283);gInk(g,c,lw||2);},
 egg:(g,x,y,a,b,c,lw,rot)=>{g.beginPath();g.ellipse(x,y,a,b,rot||0,0,6.283);gInk(g,c,lw||2);},
 poly:(g,p,c,lw)=>{g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();gInk(g,c,lw||2);},
 ln:(g,p,c,w)=>{g.lineCap=g.lineJoin='round';g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.strokeStyle=c;g.lineWidth=w||2;g.stroke();},
 bar:(g,p,c,w)=>{HD.ln(g,p,OUT,w+3);HD.ln(g,p,c,w);},
};
const PAD=70;   // room pictures reach this far past the floor
function leafRing(g,x,y,w,h,seed){
 const R=seeded(seed),n=Math.round((w+h)/26),at=i=>{let q=(i/n)*(w+h)*2;if(q<w)return[x+q,y];q-=w;if(q<h)return[x+w,y+q];q-=h;if(q<w)return[x+w-q,y+h];return[x,y+h-(q-w)];};
 const L=[];for(let i=0;i<n;i++){const[a,b]=at(i);L.push([a+(R()-.5)*26,b+(R()-.5)*22,20+R()*18]);}
 for(const[a,b,r]of L){g.fillStyle=OUT;g.beginPath();g.arc(a,b,r+3,0,6.283);g.fill();}
 for(const[a,b,r]of L)gOval(g,a,b,r,r,'#27512a');for(const[a,b,r]of L)gOval(g,a-r*.12,b-r*.16,r*.82,r*.82,'#377a35');for(const[a,b,r]of L)gOval(g,a-r*.3,b-r*.36,r*.42,r*.4,'#56a348');
}
function paintRoom(g,id){
 const r=ROOMS[id],{w,h}=r,R=seeded(w*7+h),fl=r.floor||'#b98a55';
 leafRing(g,4,8,w-8,h-6,w+h+id.length*31);
 g.fillStyle='rgba(10,0,25,.35)';g.fillRect(8,14,w,h+10);
 rr(g,-4,h-6,w+8,18,4);gInk(g,darker(fl,.35),3);                                            // the thick front edge of the deck
 g.fillStyle=fl;g.fillRect(0,0,w,h);
 for(let y=0,k=0;y<h;y+=20,k++){g.fillStyle=k%2?'rgba(255,230,180,.07)':'rgba(60,25,5,.07)';g.fillRect(0,y,w,20);g.strokeStyle='rgba(60,30,10,.32)';g.lineWidth=1.5;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();for(let x=R()*90;x<w;x+=70+R()*80){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+20);g.stroke();gOval(g,x+4,y+5,1.2,1.2,'rgba(40,15,5,.5)');}}
 g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(0,0,w,h);
 if(r.wall){ // the back wall
  g.fillStyle=r.wall;g.fillRect(0,-34,w,66);for(let x=0,k=0;x<w;x+=22,k++){g.fillStyle=k%2?'rgba(255,240,210,.09)':'rgba(40,15,5,.08)';g.fillRect(x,-34,22,66);g.strokeStyle='rgba(50,25,10,.35)';g.lineWidth=1.5;g.beginPath();g.moveTo(x,-34);g.lineTo(x,32);g.stroke();}
  g.fillStyle='rgba(20,5,40,.28)';g.fillRect(0,32,w,7);g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(0,-34,w,66);
  rr(g,-8,-44,w+16,14,4);gInk(g,r.trim||'#c0504d',3);
 }else for(let x=0;x<=w;x+=w/Math.round(w/46)){rr(g,x-3,-18,6,24,2);gInk(g,'#8a5a32',1.8);}
 if(!r.wall){HD.bar(g,[0,-14,w,-14],'#d9b27a',3);}
 if(r.deco)r.deco(g);
 // the ways out: a doorway in the back wall for a bridge going north
 for(const k of builtRooms()){const o=ROOMS[k];if(o.to!==id||!o.link||o.link[2]>o.link[3])continue;const x=o.link[0]-r.x,dw=o.link[2];
  g.fillStyle=fl;g.fillRect(x-4,-36,dw+8,76);for(let y=-36;y<40;y+=12){g.strokeStyle='rgba(60,30,10,.35)';g.lineWidth=1.5;g.beginPath();g.moveTo(x-4,y);g.lineTo(x+dw+4,y);g.stroke();}
  for(const a of[x-10,x+dw+3]){rr(g,a,-46,8,84,2);gInk(g,'#8a5a32',2.4);}rr(g,x-14,-52,dw+28,12,3);gInk(g,'#d9b27a',2.4);}
 // side rails, with gaps for bridges
 const gap=(s)=>builtRooms().map(k=>ROOMS[k]).filter(o=>o.link&&o.link[2]>o.link[3]&&(o===r||o.to===id)).map(o=>o.link).filter(l=>s?l[0]>r.x+w/2:l[0]<r.x+w/2).map(l=>[l[1]-r.y,l[1]+l[3]-r.y]);
 for(const s of[0,1]){const x=s?w:0,G=gap(s);let from=r.wall?30:-6;for(const[a,b]of[...G,[h,h]]){if(a-from>8){HD.bar(g,[x,from,x,a-4],'#d9b27a',3);for(let y=from+4;y<a;y+=24){rr(g,x-3,y-8,6,18,2);gInk(g,'#8a5a32',1.8);}}from=b+4;}}
}
function paintFrontRail(g,id){
 const r=ROOMS[id],{w}=r,gaps=[...(r.gaps?r.gaps():[]),...builtRooms().includes(id)&&r.link&&r.link[3]>r.link[2]?[[r.link[0]-r.x-4,r.link[0]-r.x+r.link[2]+4]]:[]].sort((a,b)=>a[0]-b[0]);
 let from=0;for(const[a,b]of[...gaps,[w,w]]){if(a-from>10){HD.bar(g,[from+2,-13,a-2,-13],'#d9b27a',3.4);HD.bar(g,[from+2,-5,a-2,-5],'#c49a62',2);const n=Math.max(1,Math.round((a-from)/40));for(let i=0;i<=n;i++){rr(g,from+2+(a-from-4)*i/n-3.5,-19,7,24,2);gInk(g,'#8a5a32',2);}}from=b;}
}
function paintBridge(g,l){ // planks on ropes
 const wide=l[2]>l[3],n=Math.round((wide?l[2]:l[3])/13);
 for(let i=0;i<n;i++){const q=i/n,d=Math.sin((i+.5)/n*Math.PI)*4;if(wide)HD.bx(g,q*l[2]+1,-2+d,10.5,l[3]+4,i%2?'#a8743f':'#b98450',2,1.8);else HD.bx(g,-2,q*l[3]+1,l[2]+4,10.5,i%2?'#a8743f':'#b98450',2,1.8);}
 for(const s of[0,1]){const p=[];for(let i=0;i<=12;i++){const q=i/12,d=Math.sin(q*Math.PI);wide?p.push(q*l[2],(s?l[3]+3:-3)-12+d*8):p.push((s?l[2]+3:-3),q*l[3]-6);}HD.bar(g,p,'#e8cf9a',2.2);}
}
const homeKey=()=>builtRooms().join()+(hasRoom('slide')?'+':'');
// the leaves far below, drawn once and repeated
function homeBack(vw,vh){
 const s=sprite('home leaves',512,512,g=>{g.fillStyle='#1c4326';g.fillRect(0,0,512,512);const R=seeded(5);for(let i=0;i<130;i++){const x=R()*512,y=R()*512,r=22+R()*34,c=['#215030','#275c33','#1a3d24','#2d6838'][R()*4|0];for(const a of[-512,0,512])for(const b of[-512,0,512])if(x+a>-60&&x+a<572&&y+b>-60&&y+b<572)gOval(g,x+a,y+b,r,r*.85,c);}});
 const px=HOME.cx*.55,py=HOME.cy*.55,L=HOME.cx-vw/2,U=HOME.cy-vh/2,x0=L-(((L-px)%512)+512)%512,y0=U-(((U-py)%512)+512)%512;
 for(let x=x0;x<L+vw;x+=511)for(let y=y0;y<U+vh;y+=511)ctx.drawImage(s.c,x,y,512,512);
 for(let i=0;i<7;i++){const x=L+((i*173+T*9)%(vw+160))-80,y=U+(i*127%vh)+Math.sin(T*.5+i)*20;ctx.globalAlpha=.09;oval(x,y,60,40,'#eaffb0');}ctx.globalAlpha=1;
}
const thingPic=id=>{const t=THINGS[id];return sprite('home '+id,t.w+44,t.h+34,g=>{g.translate(t.w/2+22,t.h+16);t.paint(g);});};
function drawThing(id,x,y,al){const t=THINGS[id],s=thingPic(id);ctx.globalAlpha=al??1;ctx.drawImage(s.c,x-t.w/2-22,y-t.h-16,t.w+44,t.h+34);ctx.globalAlpha=1;if(t.live&&al===undefined)t.live(x,y);}
function drawHomePal(p){
 if(p.cat){drawCat({kind:p.cat,x:p.x,y:p.y-Math.abs(Math.sin(p.hop*3.14))*10-(p.st==='dance'?Math.abs(Math.sin(p.walk))*6:0),state:p.st==='walk'?'walk':'sit',face:{x:p.dir,y:.2},walk:p.walk,idle:p.st==='sleep'?99:2});}
 else drawPal(p.id,p);
 if(p.st==='sleep')for(let i=0;i<2;i++){const q=(T*.4+i*.5+p.x*.01)%1;ctx.globalAlpha=(1-q)*.9;label('z',p.x+12+q*10,p.y-24-q*24,'#cfe3ff',10+q*6);ctx.globalAlpha=1;}
}
function drawHome(){
 const z=clamp(Math.min(W/760,H/540),.78,1.6),vw=W/z,vh=H/z;
 // the camera follows Eli, but doesn't wander off into the leaves
 let L=1e9,Rr=-1e9,U=1e9,D=-1e9;for(const id of builtRooms()){const r=ROOMS[id];L=Math.min(L,HX+r.x-70);Rr=Math.max(Rr,HX+r.x+r.w+70);U=Math.min(U,r.y-120);D=Math.max(D,r.y+r.h+110);}
 const mid=(v,a,b,s)=>b-a<s?(a+b)/2:clamp(v,a+s/2,b-s/2),gx=mid(P.x,L,Rr,vw),gy=Math.max(mid(P.y-10,U,D,vh),H>500?P.y-26/z:-1e9);   // never behind the button in the middle
 if(!HOME.cam){HOME.cx=gx;HOME.cy=gy;HOME.cam=true;}else{HOME.cx+=(gx-HOME.cx)*.11;HOME.cy+=(gy-HOME.cy)*.11;}
 ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#1c4326';ctx.fillRect(0,0,W,H);
 const cx=W/2/z-HOME.cx,cy=H/2/z-HOME.cy;ctx.setTransform(DPR*z,0,0,DPR*z,cx*z*DPR,cy*z*DPR);
 homeBack(vw,vh);
 const rooms=builtRooms(),key=homeKey(),list=[];
 // the branches that hold it all up
 for(const id of rooms){const r=ROOMS[id],o=ROOMS[r.to];if(!o)continue;const a=[HX+r.x+r.w/2,r.y+r.h/2],b=[HX+o.x+o.w/2,o.y+o.h/2];for(const[w,c]of[[40,OUT],[34,'#6b4a2e'],[12,'#7d5a3a']]){ctx.lineCap='round';ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(...a);ctx.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+34,...b);ctx.stroke();}}
 for(const id of rooms.slice().sort((a,b)=>ROOMS[a].y-ROOMS[b].y)){const r=ROOMS[id],s=sprite('room '+id+key,r.w+PAD*2,r.h+PAD*2,g=>{g.translate(PAD,PAD);paintRoom(g,id);});ctx.drawImage(s.c,HX+r.x-PAD,r.y-PAD,r.w+PAD*2,r.h+PAD*2);}
 for(const id of rooms){const l=ROOMS[id].link;if(!l)continue;const up=l[3]>l[2],from=up?ROOMS[id].y+ROOMS[id].h-6:l[1],len=up?ROOMS[ROOMS[id].to].y-40-from:l[3],x0=up?l[0]:l[0]+(l[0]<ROOMS[id].x?12:12),ww=up?l[2]:l[2]-24;
  const s=sprite('bridge '+id,ww+40,len+40,g=>{g.translate(20,20);paintBridge(g,[0,0,ww,len]);});ctx.drawImage(s.c,HX+x0-20,from-20,ww+40,len+40);}
 for(const id of placed())if(THINGS[id].flat)drawThing(id,...SAVE.home.at[id]);
 if(HOME.carry){ // where it would go
  const[x,y]=carrySpot(),ok=canPut(HOME.carry,x,y),b=boxOf(HOME.carry,[x,y]);rr(ctx,b.x-3,b.y-3,b.w+6,b.h+6,6);ctx.fillStyle=ok?'rgba(182,255,59,.35)':'rgba(255,60,90,.35)';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=ok?LIME:'#ff4d6d';ctx.setLineDash([7,5]);ctx.stroke();ctx.setLineDash([]);
  if(ok)list.push([y,()=>drawThing(HOME.carry,x,y,.45)]);}
 for(const id of placed())if(!THINGS[id].flat)list.push([SAVE.home.at[id][1],()=>drawThing(id,...SAVE.home.at[id])]);
 for(const id of rooms){const r=ROOMS[id];
  for(const p of r.props||[])list.push([p.y,()=>{const s=sprite('hp '+id+p.key,p.w,p.h,g=>{g.translate(p.w/2,p.h-14);p.paint(g);});ctx.drawImage(s.c,HX+p.x-p.w/2,p.y-p.h+14,p.w,p.h);if(p.live){ctx.save();ctx.translate(HX+p.x,p.y);p.live();ctx.restore();}}]);
  list.push([r.y+r.h+4,()=>{const s=sprite('rail '+id+key,r.w+20,50,g=>{g.translate(10,34);paintFrontRail(g,id);});ctx.drawImage(s.c,HX+r.x-10,r.y+r.h-34,r.w+20,50);}]);}
 for(const p of HOME.pals)list.push([p.y+6,()=>drawHomePal(p)]);
 list.push([P.y+11,()=>{A.air=Math.max(A.air,HOME.hop>0?Math.abs(Math.sin(HOME.hop*4.2))*44:0);drawEli();if(HOME.carry){const t=THINGS[HOME.carry],y=P.y-32+Math.sin(P.walk*2)*1.5;drawThing(HOME.carry,P.x,y+(t.flat?4:0),1);}}]);
 list.sort((a,b)=>a[0]-b[0]);for(const a of list)a[1]();
 for(const id of rooms)if(ROOMS[id].over){ctx.save();ctx.translate(HX+ROOMS[id].x,ROOMS[id].y);ROOMS[id].over();ctx.restore();}
 drawParts();
 // evening light, then night with the lamps on
 const d=darkness(),sun=sunGlow();if(sun>.02){ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=sun*.6;ctx.fillStyle='#ffb784';ctx.fillRect(HOME.cx-vw,HOME.cy-vh,vw*2,vh*2);ctx.restore();}
 if(d>.02){ctx.fillStyle=`rgba(16,10,58,${d*.6})`;ctx.fillRect(HOME.cx-vw,HOME.cy-vh,vw*2,vh*2);
  ctx.globalCompositeOperation='lighter';const glow=(x,y,r,c)=>{const s=sprite('home glow'+c,128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,c+'cc');q.addColorStop(.4,c+'55');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(0,0,128,128);});ctx.globalAlpha=d*.6;ctx.drawImage(s.c,x-r,y-r,r*2,r*2);};
  for(const id of rooms)for(const[x,y,r,c]of ROOMS[id].lights||[])glow(HX+x,y,r,c||'#ffc46b');
  for(const id of placed()){const t=THINGS[id];if(t.light){const[x,y]=SAVE.home.at[id];glow(x,y-t.h*.6,t.light[0],t.light[1]);}}
  glow(P.x,P.y-8,120,'#ffd9a0');ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
 if(HOME.dance>0){ctx.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const a=T*1.3+i*1.05;ctx.globalAlpha=.3;oval(HOME.cx+Math.cos(a)*vw*.3,HOME.cy+Math.sin(a*1.3)*vh*.3,54,34,['#ff5fa8','#ffcf3b','#4fd8ff','#8fff6b','#b07bff','#ff8a3d'][i]);}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}
 drawThingMark();drawTexts();
 if(!isTouch&&homeVerb()&&!HOME.carry){const[x,y]=SAVE.home.at[HOME.near]||[P.x,P.y];label('J: Pick up',x,y+16,'#ffe9a8',12);}
 ctx.setTransform(DPR,0,0,DPR,0,0);
 const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.4,W/2,H/2,Math.max(W,H)*.75);vg.addColorStop(0,'rgba(10,20,10,0)');vg.addColorStop(1,'rgba(10,20,10,.45)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 drawHomeHUD();
}
function drawHomeHUD(){
 // goo, and how many friends live here
 const n=HOME.pals.length,all=Object.keys(FRIENDS).length+KIT.cats.length;ctx.font='800 17px Nunito,sans-serif';ctx.textAlign='left';const a=ctx.measureText(P.goo).width,w=a+(n?112:48),x=SA.l+12,y=SA.t+12;
 rr(ctx,x,y,w,38,19);ctx.fillStyle='rgba(18,8,32,.78)';ctx.fill();gooDrop(ctx,x+20,y+23,7.5,OUT,1.5);ctx.fillStyle=LIME;ctx.fillText(P.goo,x+36,y+25);
 if(n){heart(x+a+58,y+11,18,'#ff6b8b');ctx.fillStyle='#fff';ctx.fillText(n,x+a+74,y+25);}
 if(banner.t>0){ctx.globalAlpha=Math.min(1,banner.t);ctx.textAlign='center';ctx.font=`${Math.min(38,W/16)}px 'Luckiest Guy',Impact,sans-serif`;ctx.lineWidth=7;ctx.lineJoin='round';ctx.strokeStyle=OUT;const by=H>600?H*.14:H*.2;ctx.strokeText(banner.txt,W/2,by,W-30);ctx.fillStyle=GOLD;ctx.fillText(banner.txt,W/2,by,W-30);
  if(banner.sub){ctx.font='800 16px Nunito,sans-serif';ctx.lineWidth=5;ctx.strokeText(banner.sub,W/2,by+26,W-30);ctx.fillStyle='#fff';ctx.fillText(banner.sub,W/2,by+26,W-30);}ctx.globalAlpha=1;}
 if(isTouch)drawJoy();
}

/* ================================================================
   THE BUILDING BOX: new rooms, and the things that aren't out yet
   ================================================================ */
function openBox(){if(HOME.carry){putAway();return;}phase='build';joy=null;renderBox();show('ovHome');}
function closeBox(){phase='play';show(null);}
function renderBox(){
 $('homeGoo').textContent=P.goo;
 $('homeRooms').innerHTML=Object.entries(ROOMS).filter(([k,r])=>!r.start).map(([k,r])=>{const have=hasRoom(k),wait=r.to&&!hasRoom(r.to);
  return `<div class="up"><div><b>${r.name}</b><small>${r.line}</small></div>${have?'<b class="goo">Built</b>':wait?`<small>Needs the ${ROOMS[r.to].name}</small>`:`<button data-room="${k}" ${P.goo<r.cost?'disabled':''}><nobr>${r.cost} goo</nobr></button>`}</div>`;}).join('');
 const row=ids=>ids.map(id=>{const t=THINGS[id],own=ownsThing(id),out=!!SAVE.home.at[id];
  return `<button data-thing="${id}" ${own||t.cost&&P.goo>=t.cost?'':'disabled'} class="${out?'out':''}"><canvas width="112" height="112"></canvas>${own||t.cost?t.name:'???'}<small>${out?'Out already':own?'Carry it out':t.cost?t.cost+' goo':'Not found yet'}</small></button>`;}).join('');
 const ids=Object.keys(THINGS);$('homeMine').innerHTML=row(ids.filter(ownsThing));$('homeShop').innerHTML=row(ids.filter(id=>THINGS[id].cost&&!ownsThing(id)));$('homeLost').innerHTML=row(ids.filter(id=>!THINGS[id].cost&&!ownsThing(id)));
 for(const[h,l]of[['homeShopH','homeShop'],['homeLostH','homeLost']])$(h).style.display=$(l).innerHTML?'':'none';
 const game=ctx;document.querySelectorAll('#ovHome [data-thing]').forEach(b=>{const id=b.dataset.thing,t=THINGS[id],g=b.firstChild.getContext('2d'),k=Math.min(92/(t.w+12),92/(t.h+16),2.2);g.setTransform(k,0,0,k,56,56+(t.h*.5)*k);if(!ownsThing(id)&&!t.cost){g.setTransform(1,0,0,1,0,0);gText(g,'?',56,74,54,'#8a6fb8','900 ');return;}t.paint(g);});ctx=game;
}
$('homeRooms').addEventListener('click',e=>{const k=e.target.closest('[data-room]')?.dataset.room,r=ROOMS[k];if(!r||hasRoom(k)||P.goo<r.cost||r.to&&!hasRoom(r.to))return;
 P.goo-=r.cost;SAVE.home.rooms[k]=1;closeBox();HOME.cam=true;shake=0;say(r.name+'!',r.done);
 const cx=r.w?HX+r.x+r.w/2:P.x,cy=r.w?r.y+r.h/2:P.y;for(let i=0;i<8;i++)poof(cx+(Math.random()-.5)*(r.w||80),cy+(Math.random()-.5)*(r.h||60),i%2?'#d9b27a':LIME,8);A.sqv+=8;saveGame();});
$('ovHome').addEventListener('click',e=>{const b=e.target.closest('[data-thing]');if(!b||b.disabled)return;const id=b.dataset.thing,t=THINGS[id];
 if(!ownsThing(id)){if(!t.cost||P.goo<t.cost)return;P.goo-=t.cost;SAVE.home.own[id]=1;}
 HOME.carry=id;delete SAVE.home.at[id];closeBox();A.sqv-=6;saveGame();});
$('homeBack').addEventListener('click',closeBox);

/* ================================================================
   WANDERING GROUPS: some groups of monsters don't stay in one place.
   They walk a little round through their part of the world, stop for a while and walk on.
   Every time the monsters come back (a rest, a fall, a new visit) each one starts somewhere else on its round,
   so a road Eli knows can still surprise him. How many there are and how tough they are stays the same.
   They look where they're going, so the best moment to sneak up on them is while they walk away.
   Don't want it? Set on to false and everybody stays put again.
   ================================================================ */
const WANDER={
 on:true,
 share:.4,               // how many of the groups wander (.4 = 40%). Which ones changes every time
 fromLevel:2,            // the groups on the very first streets stay where they are
 near:180, far:480,      // how far from its own place a stop can be
 stops:3,                // how many stops a round has
 pace:32,                // steps per second while they walk
 wait:[7,14],            // seconds they stay at a stop (from, to)
 camp:560, boss:760, other:400, quiet:330,   // stay this far from campfires, from bosses, from other groups, and from puzzles and lost cats
};
let roamers=[];
const roamDist=(o,x,y)=>Math.hypot(o.x-x,o.y-y);
// every square the group can walk to from its own place. from remembers the way back
function roamCells(x0,y0){
 const s=[Math.floor(x0/CELL),Math.floor(y0/CELL)],from=new Map([[s.join(),null]]),q=[s],most=(WANDER.far+80)/CELL;
 for(let i=0;i<q.length;i++){const[x,y]=q[i];
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b,k=u+','+v;if(from.has(k)||Math.hypot(u-s[0],v-s[1])>most||!openCell(u,v)||blocked((u+.5)*CELL,(v+.5)*CELL))continue;from.set(k,q[i]);q.push([u,v]);}}
 return{q,from};
}
const cellMid=c=>({x:(c[0]+.5)*CELL,y:(c[1]+.5)*CELL});
// a round: from its own place to a stop and back again, once for every stop. A list of points, and stop:true where they stay
function roamRound(x0,y0,ok){
 const{q,from}=roamCells(x0,y0),can=q.filter(c=>{const m=cellMid(c),d=Math.hypot(m.x-x0,m.y-y0);return d>WANDER.near&&d<WANDER.far&&ok(m.x,m.y);}),stops=[],way=[];
 for(let i=0;i<40&&can.length&&stops.length<WANDER.stops;i++){const c=can[Math.floor(Math.random()*can.length)];if(stops.every(o=>Math.hypot(o[0]-c[0],o[1]-c[1])*CELL>200))stops.push(c);}
 for(const s of stops){
  const line=[];for(let c=s;c;c=from.get(c.join()))line.unshift(cellMid(c));
  // the whole way has to be fine, and not only the stop
  if(!line.every(m=>ok(m.x,m.y)||Math.hypot(m.x-x0,m.y-y0)<WANDER.near&&CAMPS.every(c=>roamDist(c,m.x,m.y)>Math.min(WANDER.camp,roamDist(c,x0,y0)-20))))continue;
  // cut the corners where there's nothing in the way
  const cut=[line[0]];for(let i=1,a=0;i<line.length;i++)if(i===line.length-1||!clearLine(line[a].x,line[a].y,line[i+1].x,line[i+1].y)||roamDist(line[a],line[i+1].x,line[i+1].y)>200){cut.push(line[i]);a=i;}
  way.push({...cut[0],stop:true},...cut.slice(1,-1),{...cut[cut.length-1],stop:true},...cut.slice(1,-1).reverse());
 }
 return way;
}
// runs every time the monsters come back
function startRoam(){
 roamers=[];if(!WANDER.on)return;
 const groups=new Map();for(const e of enemies)if(e.group!==undefined&&!e.champ&&!e.minion){if(!groups.has(e.group))groups.set(e.group,[]);groups.get(e.group).push(e);}
 const mid=l=>({x:l.reduce((n,e)=>n+e.hx,0)/l.length,y:l.reduce((n,e)=>n+e.hy,0)/l.length}),mids=[...groups.values()].map(mid);
 const quiet=[...PUZZLES,...KIT.cats.filter(c=>!SAVE.cats[c.kind])].filter(o=>o.x!==undefined),bosses=champsLeft();
 for(const list of groups.values()){
  const m=mid(list),c0=list[0];
  if(list.length<2||list.some(e=>e.level<WANDER.fromLevel)||inArena(m)||Math.random()>=WANDER.share||KIT.rooms.some(r=>inRoom(c0,r)))continue;
  const others=mids.filter(o=>roamDist(o,m.x,m.y)>1);
  const ok=(x,y)=>!inArena({x,y})&&dangerAt(x,y)>=WANDER.fromLevel&&!CAMPS.some(c=>roamDist(c,x,y)<WANDER.camp)&&!bosses.some(c=>roamDist(c,x,y)<WANDER.boss)&&!others.some(o=>roamDist(o,x,y)<WANDER.other)&&!quiet.some(o=>roamDist(o,x,y)<WANDER.quiet)&&!KIT.rooms.some(r=>inBox(x,y,r,30));
  const way=roamRound(c0.hx,c0.hy,ok);if(way.length<2)continue;
  const g={list,way,at:0,x:0,y:0,t:0,wait:0,trail:[]};
  list.forEach(e=>{e.hx0=e.hx;e.hy0=e.hy;e.offX=(e.hx-m.x)*.8;e.offY=(e.hy-m.y)*.8;});
  // start at one of the stops
  const at=way.map((w,i)=>i).filter(i=>way[i].stop);g.at=at[Math.floor(Math.random()*at.length)];Object.assign(g,{x:way[g.at].x,y:way[g.at].y,wait:Math.random()*WANDER.wait[1]});
  for(const e of list){roamSpot(g,e);e.x=e.hx;e.y=e.hy;collide(e);}
  roamers.push(g);
 }
}
// where this one belongs right now: next to the middle of the group, or behind it where that's a wall
function roamSpot(g,e,walking){
 const spots=[[g.x+e.offX,g.y+e.offY],[g.x,g.y],...(walking?g.trail:[])];
 for(let i=0;i<spots.length;i++){const[x,y]=spots[i];
  if(blocked(x,y)||!openCell(Math.floor(x/CELL),Math.floor(y/CELL))||i<1&&!clearLine(g.x,g.y,x,y)||walking&&!roomyLine(e,x,y))continue;e.hx=x;e.hy=y;return true;}
 return false;
}
// can it walk there in a straight line without its shoulders catching on something?
function roomyLine(e,x,y){
 const dx=x-e.x,dy=y-e.y,d=Math.hypot(dx,dy);if(d<12)return true;
 const u=-dy/d*e.r*.8,v=dx/d*e.r*.8;return clearLine(e.x,e.y,x,y)&&clearLine(e.x+u,e.y+v,x+u,y+v)&&clearLine(e.x-u,e.y-v,x-u,y-v);
}
function updRoam(dt){
 for(const g of roamers){
  const list=g.list.filter(e=>!e.dead);if(!list.length||Math.min(...list.map(e=>roamDist(e,P.x,P.y)))>950)continue;
  if(list.some(e=>e.state!=='idle'||e.notice>.05||e.stareT>0))continue;          // busy, or somebody heard something
  if(g.wait>0){g.wait-=dt;continue;}
  let to=g.way[(g.at+1)%g.way.length],dx=to.x-g.x,dy=to.y-g.y,d=Math.hypot(dx,dy);
  const slow=list.some(e=>Math.hypot(e.x-e.hx,e.y-e.hy)>95);                      // wait for the last one
  // somebody is caught behind a fence or a car: the others go back for it
  g.slow=slow?(g.slow||0)+dt:0;if(g.slow>4){g.slow=-3;g.lost=(g.lost||0)+1;const n=g.way.length;g.way.reverse();g.at=(2*n-2-g.at)%n;}
  // still caught after two tries? Then it finds its own way, while Eli isn't looking
  if(!slow)g.lost=0;else if(g.lost>2)for(const e of list)if(roamDist(e,e.hx,e.hy)>95&&!onScreen(e.x,e.y,80)&&!onScreen(g.x,g.y,80)){e.hx=e.x=g.x;e.hy=e.y=g.y;collide(e);g.lost=0;}
  if(!slow||g.slow<0){
   const s=Math.min(d,WANDER.pace*dt);if(d>0){g.x+=dx/d*s;g.y+=dy/d*s;}
   if(!g.trail.length||roamDist(g,g.trail[0][0],g.trail[0][1])>40){g.trail.unshift([g.x,g.y]);g.trail.length=Math.min(g.trail.length,9);}
   if(d<=s+.5){g.at=(g.at+1)%g.way.length;if(to.stop)g.wait=WANDER.wait[0]+Math.random()*(WANDER.wait[1]-WANDER.wait[0]);}
  }
  if(d>1)groupLooks.set(list[0].group,{a:Math.atan2(dy,dx),from:T,until:T+1.5});   // eyes on the road
  if((g.t-=dt)<=0){g.t=.25;for(const e of list)roamSpot(g,e,true);}
 }
}

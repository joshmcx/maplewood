/* ================================================================
   WORLD KIT: the building blocks the region files (r1 to r7) use to
   put places, things and secrets into the world. API.md explains each
   one with examples.
   ================================================================ */
const KIT={paints:{ground:[],path:[],pathEdge:[],pathTop:[],floor:[],water:[],object:[],top:[]},walls:[],solids:[],clear:[],groves:[],props:[],lives:[],
 rooms:[],sights:[],things:[],thinks:[],lights:[],maps:[],treeKinds:{},cats:[]};
const RED='#e84a4a';

/* ---------- painting and bumping into things ---------- */
// paint something onto the ground, once. layer: ground, path, pathEdge and pathTop (under and over the footpaths), floor, water, object or top
function paint(layerName,x,y,w,h,fn){KIT.paints[layerName].push({x,y,w,h,fn});}
function wall(x,y,w,h,kind){KIT.walls.push({x,y,w,h,kind:kind||'wall'});}   // kind 'water' or 'rail' lets shots fly over
function solid(x,y,r){KIT.solids.push({x,y,r});}
function keepClear(x,y,w,h){KIT.clear.push({x,y,w,h});}                     // no trees here
function area(name,x,y,w,h){AREAS.unshift({name,x,y,w,h});}
function mapArt(fn){KIT.maps.push(fn);}

// a soft-edged patch of ground, so regions blend instead of ending in a straight line
function softPatch(g,x,y,w,h,col,seed){
 const R=seeded(seed||(x*3+y*7+w));g.fillStyle=col;g.beginPath();
 const step=70,wob=()=>(R()-.5)*50,pts=[];
 for(let a=0;a<w;a+=step)pts.push([x+a,y+wob()]);for(let b=0;b<h;b+=step)pts.push([x+w+wob(),y+b]);
 for(let a=w;a>0;a-=step)pts.push([x+a,y+h+wob()]);for(let b=h;b>0;b-=step)pts.push([x+wob(),y+b]);
 const n=pts.length;g.moveTo((pts[0][0]+pts[n-1][0])/2,(pts[0][1]+pts[n-1][1])/2);
 for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);}g.fill();
}
/* ---------- footpaths ----------
   All paths are painted together: first every edge, then every top. So where paths meet they become one shape
   with one outline. An end that stops close to another path or a road is joined to it, with rounded corners.
   An end that leads nowhere fades into the grass. */
const TRAILS=[],OPEN_ENDS=[];
// a winding footpath through a list of points
function trail(pts,width,col,edge){
 const w=width||28;TRAILS.push({pts,w,col:col||'#b89c6a',edge:edge||'#8a7550'});
 for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[c,d]=pts[i],n=Math.ceil(Math.hypot(c-a,d-b)/60);for(let k=0;k<=n;k++)keepClear(a+(c-a)*k/n-w/2,b+(d-b)*k/n-w/2,w,w);}
 mapArt(g=>{g.strokeStyle=col||'#b89c6a';g.lineWidth=w+14;g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();});
}

// a path that ends here keeps its full width (planks, a pier, a cave mouth, a clearing)
function openEnd(x,y,r){OPEN_ENDS.push([x,y,r||60]);}
// the winding line itself, as many short steps
function trailLine(pts){
 const out=[pts[0].slice()];let at=pts[0];
 const go=(c,e)=>{const n=Math.max(2,Math.ceil((Math.hypot(c[0]-at[0],c[1]-at[1])+Math.hypot(e[0]-c[0],e[1]-c[1]))/9));for(let i=1;i<=n;i++){const t=i/n,u=1-t;out.push([u*u*at[0]+2*u*t*c[0]+t*t*e[0],u*u*at[1]+2*u*t*c[1]+t*t*e[1]]);}at=e;};
 for(let i=1;i<pts.length-1;i++)go(pts[i],[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2]);
 const e=pts[pts.length-1];go([(at[0]+e[0])/2,(at[1]+e[1])/2],e);return out;
}
// nearest spot on a line: {d, x, y, tx, ty (which way the line runs), end (is it the tip?)}
function nearLine(L,x,y){
 let m={d:1e9};
 for(let i=1;i<L.length;i++){const[a,b]=L[i-1],dx=L[i][0]-a,dy=L[i][1]-b,q=dx*dx+dy*dy;if(!q)continue;
  const t=clamp(((x-a)*dx+(y-b)*dy)/q,0,1),u=a+dx*t,v=b+dy*t,d=Math.hypot(x-u,y-v);
  if(d<m.d){const l=Math.sqrt(q);m={d,x:u,y:v,tx:dx/l,ty:dy/l};}}
 const A=L[0],B=L[L.length-1];m.end=Math.min(Math.hypot(m.x-A[0],m.y-A[1]),Math.hypot(m.x-B[0],m.y-B[1]))<12;return m;
}
// works out where paths meet. Each path gets .L (its line), .join (rounded corners) and .fade (which ends thin out)
function joinTrails(list,roads){
 for(const t of list){t.L=trailLine(t.pts);t.join=[];t.fade=[0,0];t.side=[];t.rank=0;t.tint=[];}
 for(const t of list)for(const side of[0,1]){
  if(side)t.L.reverse();
  const L=t.L,e=L[0];let hit=null,host=null;
  for(const o of list)if(o!==t){const m=nearLine(o.L,e[0],e[1]);if(m.d<(t.w+o.w)/2+30&&(!hit||m.d<hit.d)){hit=m;host=o;}}
  const road=[1e9];
  for(const r of roads){const g=r[4]==='dirt'?0:r[4]==='hwy'?22:r[4]?12:14,x0=r[0]-g,y0=r[1]-g,x1=r[0]+r[2]+g,y1=r[1]+r[3]+g,x=clamp(e[0],x0,x1),y=clamp(e[1],y0,y1),d=Math.hypot(e[0]-x,e[1]-y);if(d<road[0])road.splice(0,9,d,x,y,x0,y0,x1,y1);}
  if(hit){
   // stop at the middle of the other path, even if this one used to poke out on its far side
   let cut=0,best=hit.d;for(let i=1,run=0;i<L.length&&run<(t.w+host.w)/2+40;i++){run+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);const m=nearLine(host.L,L[i][0],L[i][1]);if(m.d<best){best=m.d;cut=i;hit=m;}}
   L.splice(0,cut);if(best>.5)L.unshift([hit.x,hit.y]);
   if(!hit.end)t.side.push(host);
   else if(host.col!==t.col&&!host.tint.some(k=>k.from===t)&&!t.tint.some(k=>k.from===host)){t.tint.push({from:host,side,col:host.col,edge:host.edge});host.side.push(t);}   // two colors meet end to end: t starts in the other color
   if(!hit.end)corners(t,L,hit,host.w/2,host.L);
  }else if(road[0]<45){
   const[d,x,y,x0,y0,x1,y1]=road;
   if(d>0){L.unshift([x,y]);const flat=y<=y0||y>=y1;corners(t,L,{x,y,tx:flat?1:0,ty:flat?0:1},0);const k=14/Math.max(d,1);L.unshift([x+(x-e[0])*k,y+(y-e[1])*k]);}
  }else if(!OPEN_ENDS.some(o=>Math.hypot(o[0]-e[0],o[1]-e[1])<o[2])&&!KIT.rooms.some(r=>e[0]>r.x-60&&e[0]<r.x+r.w+60&&e[1]>r.y-60&&e[1]<r.y+r.h+130))t.fade[side]=1;
  if(side)L.reverse();
 }
 // the path that runs through goes on top of the ones that end at its side
 for(let n=0;n<6;n++)for(const t of list)for(const o of t.side)o.rank=Math.max(o.rank,Math.min(6,t.rank+1));
 list.sort((a,b)=>a.rank-b.rank||a.w-b.w);
}
// a spot some way along a line, and which way the line runs there
function alongLine(L,x,y,ux,uy,dist){
 let k=0,m=1e9;L.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-y);if(d<m){m=d;k=i;}});
 const a=L[Math.max(0,k-1)],b=L[Math.min(L.length-1,k+1)],s=(b[0]-a[0])*ux+(b[1]-a[1])*uy>0?1:-1;
 for(let run=0;L[k+s];k+=s){const p=L[k],q=L[k+s],d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(run+d>=dist&&d){const f=(dist-run)/d;return[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,(q[0]-p[0])/d,(q[1]-p[1])/d];}run+=d;}
 return null;
}
// the two rounded corners where the start of line L runs into something that goes along (tx,ty), half as wide as h
function corners(t,L,j,h,H){
 let i=1,run=0;while(i<L.length-1&&run<h+t.w){run+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);i++;}
 let dx=L[i][0]-j.x,dy=L[i][1]-j.y;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
 for(const s of[-1,1]){
  const ux=j.tx*s,uy=j.ty*s,cos=dx*ux+dy*uy,cr=dx*uy-dy*ux,sin=Math.abs(cr);if(sin<.35)continue;
  // where the two outer edges cross: a steps along this path, b steps along the other one
  const a=(h+t.w/2*cos)/sin,b=(t.w/2+h*cos)/sin,r=clamp(t.w*.95*(1+cos*.5),14,46);
  // follow both lines out to where the corner starts and ends, so it fits when they bend
  const p=alongLine(L,j.x,j.y,dx,dy,a+r),q=H?alongLine(H,j.x,j.y,ux,uy,b+r):[j.x+ux*(b+r),j.y+uy*(b+r),ux,uy];if(!p||!q)continue;
  const v=Math.sign(cr),A=[p[0]-p[3]*v*t.w/2,p[1]+p[2]*v*t.w/2],B=[q[0]+q[3]*v*h,q[1]-q[2]*v*h];
  const z=p[2]*q[3]-p[3]*q[2],k=z?((B[0]-A[0])*q[3]-(B[1]-A[1])*q[2])/z:0;
  const C=k<0&&k>-90?[A[0]+p[2]*k,A[1]+p[3]*k]:[j.x+dx*a+ux*b,j.y+dy*a+uy*b];
  t.join.push([A,C,B,[q[0],q[1]],[j.x,j.y],[p[0],p[1]]]);
 }
}
// paint one path: extra 0 for the top, more for the edge around it
function trailShape(g,t,col,extra){
 const L=t.L,hw=(t.w+extra)/2,n=L.length;g.strokeStyle=g.fillStyle=col;g.lineCap=g.lineJoin='round';g.lineWidth=hw*2;
 let i0=0,i1=n-1;const long=Math.min(110,n*9*.4),thin=[];
 for(const s of[0,1])if(t.fade[s]){const at=k=>L[s?n-1-k:k];let k=0,run=0;const P=[[at(0),0]];while(run<long&&k<n-2){k++;run+=Math.hypot(at(k)[0]-at(k-1)[0],at(k)[1]-at(k-1)[1]);P.push([at(k),run]);}
  if(s)i1=n-1-k;else i0=k;thin.push([P,run]);}
 if(i1>i0){g.beginPath();g.moveTo(...L[i0]);for(let i=i0+1;i<=i1;i++)g.lineTo(...L[i]);g.stroke();}
 for(const[P,run]of thin){const l=[],r=[];
  P.forEach(([p,d],i)=>{const a=P[Math.max(0,i-1)][0],b=P[Math.min(P.length-1,i+1)][0],q=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=d/run,wob=1+.13*Math.sin(p[0]*.09+p[1]*.07)*(1-u),h=(t.w/2)*(.45+.55*Math.sin(u*1.5708))*wob+extra/2,nx=-(b[1]-a[1])/q*h,ny=(b[0]-a[0])/q*h;l.push([p[0]+nx,p[1]+ny]);r.unshift([p[0]-nx,p[1]-ny]);});
  const G=g.createLinearGradient(...P[P.length-1][0],...P[0][0]);G.addColorStop(0,col);G.addColorStop(extra?.2:.35,col);G.addColorStop(extra?.65:1,col+'00');g.fillStyle=G;
  g.beginPath();l.concat(r).forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill();}
 for(const k of t.tint){const c=extra?k.edge:k.col,at=i=>L[k.side?n-1-i:i],m=Math.min(n-1,13),G=g.createLinearGradient(...at(0),...at(m));G.addColorStop(0,c);G.addColorStop(1,c+'00');g.strokeStyle=G;g.lineWidth=hw*2+2;g.beginPath();g.moveTo(...at(0));for(let i=1;i<=m;i++)g.lineTo(...at(i));g.stroke();}
 g.fillStyle=col;
 for(const[A,C,B,...back]of t.join){g.beginPath();g.moveTo(...A);g.quadraticCurveTo(...C,...B);for(const p of back)g.lineTo(...p);g.closePath();g.fill();if(extra){g.lineWidth=extra;g.stroke();}}
}
function trailBox(t){const xs=t.L.map(p=>p[0]),ys=t.L.map(p=>p[1]),m=t.w+60,x=Math.min(...xs)-m,y=Math.min(...ys)-m;return[x,y,Math.max(...xs)+m-x,Math.max(...ys)+m-y];}
// called once, when the list of things to paint is made. 
let trailsReady=false;
function trailLayer(top){
 if(!trailsReady){trailsReady=true;joinTrails(TRAILS,ROADS);}
 return TRAILS.map(t=>{const[x,y,w,h]=trailBox(t);return{x,y,w,h,fn:g=>trailShape(g,t,top?t.col:t.edge,top?0:7)};});
}

/* ---------- props: things that stand up, so Eli can walk behind them ---------- */
// a sprite is painted once onto a small hidden canvas, then copied each frame
const sprites=new Map();let spritePx=0;
function sprite(key,w,h,fn){
 let s=sprites.get(key);if(s&&s.scale===tileScale){s.used=T;return s;}
 if(s)spritePx-=s.c.width*s.c.height;
 const c=document.createElement('canvas');c.width=Math.ceil(w*tileScale);c.height=Math.ceil(h*tileScale);const g=c.getContext('2d');g.scale(tileScale,tileScale);fn(g);
 s={c,used:T,scale:tileScale};sprites.set(key,s);spritePx+=c.width*c.height;
 while(spritePx>16e6&&sprites.size>1){let old=null;for(const e of sprites)if(e[1]!==s&&(!old||e[1].used<old[1].used))old=e;if(!old||old[1].used===T)break;spritePx-=old[1].c.width*old[1].c.height;sprites.delete(old[0]);}
 return s;
}
/* prop({x,y,w,h,paint,r,box,key,down,fade}): (x,y) is where it touches the ground. paint(g) draws it with
   (0,0) at that spot, going up to -h and sideways -w/2..w/2, plus "down" pixels below the spot (default 14). */
let propN=0;
function prop(o){
 o.down=o.down??14;o.key=o.key||'prop'+propN++;KIT.props.push(o);
 if(o.r)solid(o.x,o.y-(o.ry||0),o.r);
 for(const b of o.box?(Array.isArray(o.box[0])?o.box:[o.box]):[])wall(o.x+b[0],o.y+b[1],b[2],b[3],b[4]);
 keepClear(o.x-o.w*.4,o.y-Math.min(o.h,60),o.w*.8,Math.min(o.h,60)+o.down);
 return o;
}
function drawProp(o){
 const s=sprite(o.key,o.w,o.h+o.down,g=>{g.translate(o.w/2,o.h);o.paint(g);});
 const near=o.near&&Math.abs(P.x-o.x)<o.w/2+8&&P.y<o.y&&P.y>o.y-o.h-10;
 const hide=near||o.fade!==false&&o.h>60&&P.y<o.y-4&&P.y>o.y-o.h&&Math.abs(P.x-o.x)<o.w/2;
 o.al=(o.al??1)+((hide?near?.22:.4:1)-(o.al??1))*.15;ctx.globalAlpha=o.al;ctx.drawImage(s.c,o.x-o.w/2,o.y-o.h,o.w,o.h+o.down);ctx.globalAlpha=1;
}
/* live({x,y,w,h,z,draw,update}): something that moves. The box (centered on x,y) says when it's on screen.
   z: 'under' = on the ground, 'sort' = stands among the characters (sorted by y), 'over' = above everyone,
   'glow' = drawn after the night darkness, so it shines */
function live(o){o.w=o.w||120;o.h=o.h||120;o.z=o.z||'sort';KIT.lives.push(o);return o;}
const seenBox=(o,L,R,U,D)=>o.x+o.w/2>L&&o.x-o.w/2<R&&o.y+o.h/2>U&&o.y-o.h/2<D;
function drawKit(z,L,R,U,D){for(const o of KIT.lives)if(o.z===z&&seenBox(o,L,R,U,D)){ctx.save();o.draw(ctx);ctx.restore();}}
function sortKit(list,L,R,U,D,on){
 for(const o of KIT.lives)if(o.z==='sort'&&seenBox(o,L,R,U,D))list.push([o.sortY??o.y,()=>{ctx.save();o.draw(ctx);ctx.restore();}]);
 for(const o of KIT.props)if(o.x+o.w/2>L&&o.x-o.w/2<R&&o.y+o.down>U&&o.y-o.h<D)list.push([o.y,()=>drawProp(o)]);
 for(const r of KIT.rooms)if(r.x+r.w+20>L&&r.x-20<R&&r.y+r.h+20>U&&r.y-r.up<D)list.push([r.y+r.h,()=>drawRoof(r)]);
 for(const ch of CHESTS)if(ch.inside&&on(ch.x,ch.y))list.push([ch.y,()=>drawChest(ch,SAVE.chests[ch.id])]);
 for(const c of KIT.cats)if(on(c.x,c.y))list.push([c.y,()=>drawCat(c)]);
}

/* ---------- rooms: buildings Eli can walk into. The roof fades away when he's inside ---------- */
/* room({x,y,w,h,doors:[{side:'s',at:60,w:56}],floor(g),roof(g),wallCol,floorCol,roofCol,sign}) */
const WT=18;   // how thick room walls are
function room(o){
 o.up=o.up||0;o.doors=o.doors||[{side:'s',at:o.w/2-30,w:60}];o.key='roof'+propN++;o.al=1;KIT.rooms.push(o);
 const{x,y,w,h}=o,side=(s,len,put)=>{let a=0;for(const d of o.doors.filter(d=>d.side===s).sort((p,q)=>p.at-q.at)){if(d.at>a)put(a,d.at-a);a=d.at+d.w;}if(a<len)put(a,len-a);};
 side('n',w,(a,l)=>wall(x+a,y,l,WT,'room'));side('s',w,(a,l)=>wall(x+a,y+h-WT,l,WT,'room'));
 side('w',h,(a,l)=>wall(x,y+a,WT,l,'room'));side('e',h,(a,l)=>wall(x+w-WT,y+a,WT,l,'room'));
 keepClear(x-30,y-30-o.up,w+60,h+100+o.up);
 paint('object',x-24,y-10,w+50,h+40,g=>{
  g.fillStyle='rgba(10,0,25,.3)';g.fillRect(x+12,y+14,w,h);
  const wc=o.wallCol||'#e9dcc0';g.fillStyle=o.floorCol||'#b98a55';g.fillRect(x,y,w,h);
  if(!o.plain){g.strokeStyle='rgba(60,30,10,.25)';g.lineWidth=1.5;for(let b=y+WT;b<y+h;b+=22){g.beginPath();g.moveTo(x+WT,b);g.lineTo(x+w-WT,b);g.stroke();}}
  // the inside of the back wall, so the room has some height
  g.fillStyle=darker(wc,.12);g.fillRect(x+WT,y+WT,w-WT*2,26);g.fillStyle='rgba(20,5,40,.25)';g.fillRect(x+WT,y+WT+26,w-WT*2,5);
  for(const d of o.doors)if(d.side==='n'){g.fillStyle=o.floorCol||'#b98a55';g.fillRect(x+d.at,y,d.w,WT+31);}
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();if(o.floor)o.floor(g);g.restore();
  const bar=(a,b,c,e)=>{g.fillStyle=wc;g.fillRect(a,b,c,e);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(a,b,c,3);g.lineWidth=2.5;g.strokeStyle=OUT;g.strokeRect(a,b,c,e);};
  side('n',w,(a,l)=>bar(x+a,y,l,WT));side('w',h,(a,l)=>bar(x,y+a,WT,l));side('e',h,(a,l)=>bar(x+w-WT,y+a,WT,l));side('s',w,(a,l)=>bar(x+a,y+h-WT,l,WT));
  for(const d of o.doors)if(d.side==='s'){g.fillStyle='#8a2f3a';rr(g,x+d.at+6,y+h+2,d.w-12,16,3);g.fill();g.lineWidth=2;g.strokeStyle=OUT;g.stroke();}
 });
 return o;
}
const inRoom=(o,r)=>o.x>r.x&&o.x<r.x+r.w&&o.y>r.y-4&&o.y<r.y+r.h+6;
function drawRoof(r){
 const inside=inRoom(P,r)&&phase!=='title';const behind=P.x>r.x&&P.x<r.x+r.w&&P.y<=r.y-4&&P.y>r.y-r.up;r.al+=((inside?0:behind?.4:1)-r.al)*.14;if(r.al<.02)return;
 const s=sprite(r.key,r.w+40,r.h+r.up+24,g=>{g.translate(20-r.x,r.up+4-r.y);r.roof?r.roof(g):shopRoof(g,r);});
 ctx.globalAlpha=r.al;ctx.drawImage(s.c,r.x-20,r.y-r.up-4,r.w+40,r.h+r.up+24);ctx.globalAlpha=1;
}
// the ordinary roof: flat top, a front wall with windows, a dark doorway and a sign
function shopRoof(g,r){
 const{x,y,w,h}=r,fh=46,col=r.roofCol||'#d38b3a',wc=r.wallCol||'#e9dcc0',fy=y+h-fh;
 g.fillStyle=darker(col,.15);g.fillRect(x-4,y-2,w+8,h-fh+4);g.fillStyle=col;g.fillRect(x+6,y+8,w-12,h-fh-14);
 const R=seeded(x*3+y);g.strokeStyle='rgba(20,5,40,.16)';g.lineWidth=1.5;for(let b=y+20;b<fy-6;b+=16){g.beginPath();g.moveTo(x+6,b);g.lineTo(x+w-6,b);g.stroke();}
 for(let i=0;i<Math.floor(w*h/40000);i++){const a=x+24+R()*(w-90),b=y+18+R()*Math.max(1,h-fh-60);rr(g,a,b,34,24,3);gInk(g,'#c9c4d4',2);g.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<3;k++)g.fillRect(a+5,b+5+k*6,24,2.5);}
 g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x-4,y-2,w+8,h-fh+4);
 g.fillStyle=wc;g.fillRect(x,fy,w,fh);g.fillStyle='rgba(20,5,40,.25)';g.fillRect(x,fy,w,7);g.fillStyle='rgba(20,5,40,.18)';g.fillRect(x,y+h-7,w,7);
 const ds=r.doors.filter(d=>d.side==='s');
 for(let a=x+16;a<x+w-34;a+=46){if(ds.some(d=>a+32>x+d.at-6&&a<x+d.at+d.w+6))continue;rr(g,a,fy+13,30,21,2);gInk(g,R()<.35?'#ffd66b':'#3b3a5c',2.2);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.beginPath();g.moveTo(a+6,fy+30);g.lineTo(a+16,fy+17);g.stroke();}
 for(const d of ds){g.fillStyle='#1c1230';g.fillRect(x+d.at,fy+6,d.w,fh-6);g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x+d.at,fy+6,d.w,fh-6);}
 g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x,fy,w,fh);
 if(r.sign){g.font='900 18px Nunito,sans-serif';const tw=g.measureText(r.sign).width+28,sx=ds[0]?clamp(x+ds[0].at+ds[0].w/2,x+tw/2,x+w-tw/2):x+w/2;rr(g,sx-tw/2,fy-20,tw,28,5);gInk(g,r.signCol||'#fff6dc',2.5);gText(g,r.sign,sx,fy,18,r.signInk||'#2a1a10','900 ');}
}

/* ---------- discoveries, notes and things to do ---------- */
// sight(x,y,r,name,line): a place worth finding. It counts on the pause screen.
function sight(x,y,r,name,line){KIT.sights.push({x,y,r,name,line,id:name});}
// thing({x,y,r,verb,title,text,act,when}): the button in the middle shows up near it. text can be a list to go through.
function thing(o){o.r=o.r||62;o.verb=o.verb||'Look';o.n=0;KIT.things.push(o);return o;}
// think(x,y,r,line): Eli says something out loud the first time he gets here
function think(x,y,r,line){KIT.thinks.push({x,y,r,line,id:'think'+Math.round(x)+','+Math.round(y)});}
// light(x,y,r,a,col): a light at night. col is an optional color it glows in.
function light(x,y,r,a,col){KIT.lights.push({x,y,r,a:a||.7,col});}
let nearThing=null,noteAt=null;
function showNote(title,text){$('note').querySelector('b').textContent=title||'';$('note').querySelector('p').textContent=text||'';$('note').classList.add('on');noteAt={x:P.x,y:P.y,t:14};}
function hideNote(){if(noteAt){noteAt=null;$('note').classList.remove('on');}}
function useThing(o){
 if(o.act)o.act(o);
 if(o.text){const list=Array.isArray(o.text)?o.text:[o.text];showNote(o.title,list[o.n%list.length]);o.n++;}
}
function drawThingMark(){
 if(phase!=='play'||!nearThing||B.active)return;const o=nearThing,y=o.y-(o.up||34)+Math.sin(T*5)*3;
 ctx.beginPath();ctx.moveTo(o.x-8,y-8);ctx.lineTo(o.x+8,y-8);ctx.lineTo(o.x,y+3);ctx.closePath();inked(GOLD,2.4);
 if(!isTouch)label('E: '+o.verb,o.x,y-14,'#fff',13);
}
let kitT=0,thinkT=0,saveT=0;const been=n=>{if(!SAVE.flags['been '+n])SAVE.flags['been '+n]=1;};
function updKit(dt){
 for(const o of KIT.lives)if(o.update&&Math.abs(o.x-P.x)<1400&&Math.abs(o.y-P.y)<1100)o.update(dt);
 updCats(dt);
 if(noteAt){noteAt.t-=dt;if(noteAt.t<0||Math.hypot(P.x-noteAt.x,P.y-noteAt.y)>110)hideNote();}
 saveT+=dt;if(saveT>15){saveT=0;saveGame();}
 thinkT-=dt;kitT-=dt;if(kitT>0)return;kitT=.12;
 been(inCity(P)?CITY.name:P.y>4800?'Barnacle Bay':P.y<0&&P.x<4800?'Whisper Woods':P.y>2400?(P.x<4800?'Honeydew Farms':'Downtown'):P.y<0||P.x>7200?'The Gloomlands':'Old Town');
 let best=null,bd=1e9;
 for(const o of KIT.things){const d=Math.hypot(P.x-o.x,P.y-o.y);if(d<o.r&&d<bd&&(!o.when||o.when())){best=o;bd=d;}}nearThing=bossFight()?null:best;   // no signs to read in the middle of a boss fight
 for(const s of KIT.sights)if(!SAVE.sights[s.id]&&Math.hypot(P.x-s.x,P.y-s.y)<s.r){SAVE.sights[s.id]=1;say(s.name,s.line);poof(P.x,P.y-20,GOLD,10);saveGame();break;}
 if(thinkT<=0)for(const t of KIT.thinks)if(!SAVE.flags[t.id]&&Math.hypot(P.x-t.x,P.y-t.y)<t.r){SAVE.flags[t.id]=1;float(P.x,P.y-48,t.line,'#fff',3.2);thinkT=5;break;}
}

/* ---------- lots of trees ---------- */
/* grove({x,y,w,h,n,kinds:['pine','leafy'],size:[24,36],gap:12,inside(x,y),seed}): scatter n trees in a box.
   treeKind(name,w,h,paint,trunk): make a new kind of tree. paint(g,i) draws with (0,0) at the foot of the trunk, i = 0, 1 or 2 */
function grove(o){KIT.groves.push(o);}
function treeKind(name,w,h,paintFn,trunk){KIT.treeKinds[name]={w,h,paint:paintFn,trunk};}
function plantGroves(bad){
 const cell=new Map(),ck=(x,y)=>Math.floor(x/110)+','+Math.floor(y/110),put=t=>{const k=ck(t.x,t.y);cell.has(k)?cell.get(k).push(t):cell.set(k,[t]);};trees.forEach(put);
 KIT.groves.forEach((o,gi)=>{const R=seeded(o.seed||gi*991+37),[s0,s1]=o.size||[24,36],gap=o.gap??12;let left=o.n;
  for(let i=0;i<o.n*6&&left>0;i++){const x=o.x+R()*o.w,y=o.y+R()*o.h,r=s0+R()*(s1-s0),kind=o.kinds[Math.floor(R()*o.kinds.length)],tk=KIT.treeKinds[kind];
   const L=landOf(o);if(x<L.x+20||y<L.y+20||x>L.x+L.w-20||y>L.y+L.h-10||(o.inside&&!o.inside(x,y))||bad(x,y,r))continue;
   let hit=false;for(let a=-1;a<2&&!hit;a++)for(let b=-1;b<2&&!hit;b++)for(const t of cell.get(ck(x+a*110,y+b*110))||[])if(Math.hypot(x-t.x,y-t.y)<(r+t.r)*.9+gap){hit=true;break;}if(hit)continue;
   const t={x,y,r,dead:kind==='dead',sprite:tk?kind:null,trunk:tk?.trunk};trees.push(t);put(t);left--;}});
}
function drawKitTree(t){
 const k=KIT.treeKinds[t.sprite],i=Math.floor(Math.abs(t.x))%3,s=sprite('tree '+t.sprite+i,k.w,k.h+14,g=>{g.translate(k.w/2,k.h);k.paint(g,i);}),z=t.r/30;
 const hide=Math.abs(P.x-t.x)<k.w*z*.45+8&&P.y<t.y+6&&P.y>t.y-k.h*z;
 if(hide)ctx.globalAlpha=.5;ctx.drawImage(s.c,t.x-k.w*z/2+Math.sin(T*1.2+t.x*.013)*1.3,t.y-k.h*z+t.r*.4,k.w*z,(k.h+14)*z);ctx.globalAlpha=1;
}

/* ---------- small animals ---------- */
// critters('crow'|'pigeon'|'butterfly'|'firefly'|'bunny'|'frog', x, y, spread, howMany)
function critters(kind,x,y,spread,n){
 const R=seeded(x*3+y*5+n),fly=kind==='crow'||kind==='pigeon',list=[];
 for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*spread;list.push({hx:x+Math.cos(a)*d,hy:y+Math.sin(a)*d,x:0,y:0,w:R()*9,up:0,gone:0,vx:0,vy:0,c:['#ffd94a','#ff9ad1','#9fd8ff','#ff8a3d','#fff'][Math.floor(R()*5)]});}
 for(const o of list){o.x=o.hx;o.y=o.hy;}
 live({x,y,w:spread*2+500,h:spread*2+500,z:kind==='firefly'?'glow':fly||kind==='butterfly'?'over':'sort',
  update(dt){for(const o of list){
   if(kind==='butterfly'||kind==='firefly'){o.x=o.hx+Math.sin(T*.6+o.w)*40+Math.sin(T*1.7+o.w*3)*14;o.y=o.hy+Math.cos(T*.5+o.w*2)*30;continue;}
   const d=Math.hypot(P.x-o.x,P.y-o.y);
   if(o.gone>0){o.gone-=dt;if(fly){o.up=Math.min(1,o.up+dt*1.2);o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.gone<=0){o.x=o.hx;o.y=o.hy;}}else{o.x+=o.vx*dt;o.y+=o.vy*dt;}}
   else{o.up=Math.max(0,o.up-dt);if(d<(P.rollT>0?170:105)){const a=Math.atan2(o.y-P.y,o.x-P.x)+(o.w%1-.5);const v=fly?260:kind==='frog'?90:170;o.vx=Math.cos(a)*v;o.vy=Math.sin(a)*v-(fly?80:0);o.gone=fly?9:.5;}}}},
  draw(){for(const o of list){
   if(kind==='firefly'){if(!night())continue;const a=.5+.5*Math.sin(T*2.4+o.w*4);if(a>.1){ctx.globalAlpha=a*.35;circle(o.x,o.y,9,'#d8ff6b');ctx.globalAlpha=a;circle(o.x,o.y,2.2,'#f4ffc0');ctx.globalAlpha=1;}continue;}
   if(kind==='butterfly'){if(night())continue;const f=Math.abs(Math.sin(T*9+o.w));ctx.fillStyle=o.c;for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(o.x+s*3.4*f,o.y-14,3.6*f+.6,4.4,s*.4,0,6.283);ctx.fill();}ctx.fillStyle=OUT;ctx.fillRect(o.x-.7,o.y-18,1.4,8);continue;}
   if(fly){if(o.gone>0&&o.gone<7.2)continue;const lift=o.up*90,col=kind==='crow'?'#2a2438':'#9aa0b8',dir=o.gone>0?(o.vx<0?-1:1):(o.w%2<1?-1:1);oval(o.x,o.y+5,7,2.6,'rgba(10,0,25,.25)');ctx.save();ctx.translate(o.x,o.y-lift+(o.gone>0?0:Math.max(0,Math.sin(T*3+o.w*5)-.8)*8));ctx.scale(dir,1);
    ctx.beginPath();ctx.ellipse(0,0,7,4.6,-.2,0,6.283);inked(col,1.6);ctx.beginPath();ctx.arc(6,-4,3.4,0,6.283);inked(col,1.6);ctx.fillStyle='#ffb03b';ctx.beginPath();ctx.moveTo(9,-5);ctx.lineTo(13,-3.5);ctx.lineTo(9,-2.4);ctx.fill();circle(7,-4.6,.9,'#fff');
    if(o.gone>0){const f=Math.sin(T*22+o.w);ctx.beginPath();ctx.moveTo(-3,-1);ctx.lineTo(-6,-14*f);ctx.lineTo(4,-1);ctx.closePath();inked(col,1.6);}ctx.restore();continue;}
   const hop=o.gone>0?Math.abs(Math.sin(o.gone*12))*9:0;oval(o.x,o.y+5,6,2.4,'rgba(10,0,25,.25)');ctx.save();ctx.translate(o.x,o.y-hop);ctx.scale(o.vx<0?-1:1,1);
   if(kind==='frog'){ctx.beginPath();ctx.ellipse(0,0,7,5,0,0,6.283);inked('#5fbf3a',1.8);for(const e of[-2,4]){circle(e,-5,2.4,'#5fbf3a');circle(e,-5,1.2,OUT);}}
   else{ctx.beginPath();ctx.ellipse(0,0,7.5,5.5,0,0,6.283);inked('#c9a783',1.8);circle(-7,0,2.6,'#fff');for(const e of[4,7]){ctx.beginPath();ctx.ellipse(e,-10,1.9,5.5,.15,0,6.283);inked('#c9a783',1.5);}ctx.beginPath();ctx.arc(6,-4,4,0,6.283);inked('#c9a783',1.8);circle(7.5,-4.6,1,OUT);}
   ctx.restore();}}});
}

/* ---------- lights at night, and the Gloom wall around the world ---------- */
function drawLights(on){
 const d=darkness();if(d<.05)return;
 for(const l of KIT.lights)if(l.col&&on(l.x,l.y)){ctx.globalAlpha=d*.5;const g=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r*.6);g.addColorStop(0,l.col);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(l.x-l.r*.6,l.y-l.r*.6,l.r*1.2,l.r*1.2);ctx.globalAlpha=1;}
}
// the edge of the world is a wall of purple fog. Nobody gets in or out until Glord is gone.
function drawGloomWall(L,R,U,D){
 const WORLD=landOf({y:(U+D)/2}),X=WORLD.x,Y=WORLD.y,X2=X+WORLD.w,Y2=Y+WORLD.h,dp=150,side=(x0,y0,x1,y1,x,y,w,h)=>{const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(70,20,130,.95)');g.addColorStop(.35,'rgba(110,50,190,.6)');g.addColorStop(1,'rgba(157,77,255,0)');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);};
 if(L<X+dp)side(X,0,X+dp,0,X,U,dp,D-U);if(R>X2-dp)side(X2,0,X2-dp,0,X2-dp,U,dp,D-U);
 if(U<Y+dp)side(0,Y,0,Y+dp,L,Y,R-L,dp);if(D>Y2-dp)side(0,Y2,0,Y2-dp,L,Y2-dp,R-L,dp);
 const wisp=(x,y,i)=>{ctx.globalAlpha=.25+.2*Math.sin(T*1.3+i);circle(x,y,34+12*Math.sin(T+i*2),'#7a3bd6');ctx.globalAlpha=1;};
 for(const x of[X,X2])if(x>L-90&&x<R+90)for(let y=Math.floor(U/90)*90;y<D;y+=90)wisp(x+(x===X?22:-22)+Math.sin(T*.8+y)*14,y,y);
 for(const y of[Y,Y2])if(y>U-90&&y<D+90)for(let x=Math.floor(L/90)*90;x<R;x+=90)wisp(x,y+(y===Y?22:-22)+Math.sin(T*.8+x)*14,x);
}

/* ---------- Minmin and Momo: lost somewhere in the world until Eli finds them ---------- */
// dmg = damage of one pounce, rest = seconds between pounces. Minmin is quick, Momo hits like a sandbag
const CATS={
 minmin:{name:'Minmin',col:'#c4945f',stripe:'#754a28',r:6,  spd:230,fat:false,dmg:5, rest:1.3},
 momo:  {name:'Momo',  col:'#b07f50',stripe:'#633d20',r:8.5,spd:200,fat:true, dmg:11,rest:2.8},
};
// catSpot('minmin',x,y,line): where a cat is hiding. Once Eli pets it, it follows him and sniffs out secrets.
function catSpot(kind,x,y,line){
 const c={kind,x,y,hx:x,hy:y,line,state:'sit',face:{x:-1,y:0},walk:0,sniff:8,idle:0,go:null};KIT.cats.push(c);
 c.thing=thing({x,y,r:66,up:44,verb:'Pet '+CATS[kind].name,when:()=>!SAVE.cats[kind],act(){SAVE.cats[kind]=true;say('You found '+CATS[kind].name+'!',line||'Your cat follows you now.');for(let i=0;i<8;i++)float(c.x+(i-4)*9,c.y-20-(i%3)*10,'♥','#ff6b8b',1+i*.12);saveGame();}});
}
function resetCats(){for(const c of KIT.cats)if(SAVE.cats[c.kind]){c.x=P.x-24+KIT.cats.indexOf(c)*48;c.y=P.y+22;c.go=c.post=c.foe=null;c.swipeT=0;}}
// the cats join in once a fight has started. They stay out of boss fights and never wake anybody up. Returns true while a cat is busy
function catFight(c,S,dt){
 c.rest=(c.rest||0)-dt;if(c.post){c.foe=null;c.swipeT=0;return false;}
 if(c.swipeT>0){c.swipeT-=dt;c.atk=clamp(1-c.swipeT/.32,0,1);c.state='swipe';return true;}
 let e=c.foe;const ok=q=>!q.dead&&!q.gone&&!q.brain&&!q.champ&&!q.baby&&!inBones(q)&&q.state!=='idle'&&q.state!=='home'&&Math.hypot(q.x-P.x,q.y-P.y)<230;
 if(e&&!ok(e))e=c.foe=null;
 if(!e){if(c.rest>0||B.active)return false;let bd=1e9;for(const q of enemies)if(ok(q)){const d=Math.hypot(q.x-c.x,q.y-c.y);if(d<bd){bd=d;e=q;}}if(!e)return false;c.foe=e;c.run=1.6;}
 c.run-=dt;if(c.run<0){c.foe=null;c.rest=1;return false;}   // can't get there
 const dx=e.x-c.x,dy=e.y-c.y,d=Math.hypot(dx,dy)||1;c.face={x:dx/d,y:dy/d};c.idle=0;c.go=null;
 if(d>e.r+S.r+6){c.x+=dx/d*S.spd*1.7*dt;c.y+=dy/d*S.spd*1.7*dt;c.walk+=dt*20;c.state='run';const o={x:c.x,y:c.y,r:S.r*.7};collide(o);c.x=o.x;c.y=o.y;return true;}
 const dmg=S.dmg*(1+.15*(eliLevel()-1))*(e.armor>0?.3:1);
 c.swipeT=.32;c.atk=0;c.state='swipe';c.rest=S.rest;c.foe=null;e.hp-=dmg;e.flash=.12;e.sqv=(e.sqv||0)+(S.fat?12:6);
 for(let i=0;i<4;i++)parts.push({x:e.x-dx/d*e.r*.5,y:e.y-6,vx:(Math.random()-.5)*220,vy:(Math.random()-.5)*220,t:.22,col:'#fff',r:2.4,spark:true});
 if(e.hp<=0)beat(e,dx/d,dy/d,.8);
 return true;
}
function updCats(dt){
 KIT.cats.forEach((c,i)=>{
  if(!SAVE.cats[c.kind]){c.sniff-=dt;const d=Math.hypot(P.x-c.x,P.y-c.y);c.face.x=P.x<c.x?-1:1;if(c.sniff<0&&d<650&&d>70){c.sniff=4;float(c.x,c.y-34,c.kind==='momo'?'mrrrow':'mew!','#ffd9a8',2);}return;}
  const S=CATS[c.kind],r=S.r;let tx=P.x-P.face.x*(34+i*22)+(i?20:-14),ty=P.y-P.face.y*(30+i*20)+8;
  const dP=Math.hypot(P.x-c.x,P.y-c.y);if(dP>720&&!c.post){resetCats();return;}
  if(!(c.swipeT>0)&&catPounce(c,S,dt))return;
  if(catFight(c,S,dt))return;
  if(c.post){tx=c.post.x;ty=c.post.y;c.sniff=9;}   // a cat with a job stays where Eli sent it
  // once in a while a cat gets curious about something close by that Eli hasn't found. It never says so
  c.sniff-=dt;if(c.sniff<0&&!c.go&&P.rollT<=0){c.sniff=70+i*25;let best=null,bd=450;
   for(const s of KIT.sights)if(!SAVE.sights[s.id]){const d=Math.hypot(s.x-P.x,s.y-P.y);if(d<bd){best=s;bd=d;}}
   for(const s of CHESTS)if(!SAVE.chests[s.id]){const d=Math.hypot(s.x-P.x,s.y-P.y)*.8;if(d<bd){best=s;bd=d;}}
   if(best){const d=Math.hypot(best.x-P.x,best.y-P.y)||1;c.go={dx:(best.x-P.x)/d,dy:(best.y-P.y)/d,t:2.6};}}
  if(c.go){c.go.t-=dt;tx=P.x+c.go.dx*105;ty=P.y+c.go.dy*105;if(c.go.t<=0)c.go=null;}
  const dx=tx-c.x,dy=ty-c.y,d=Math.hypot(dx,dy);
  if(d>(c.post?6:c.state==='sit'?40:10)){const v=Math.min(d*4,S.spd*Math.max(d>160?1.5:1,1+.35*P.jog));c.x+=dx/d*v*dt;c.y+=dy/d*v*dt;c.face={x:dx/d,y:dy/d};c.walk+=dt*(v>150?16:9);c.state=v>150?'run':'walk';c.idle=0;const o={x:c.x,y:c.y,r:r*.7};if(dP<260){collide(o);c.x=o.x;c.y=o.y;}}
  else{c.idle+=dt;c.state=c.idle>1.6?'sit':'walk';if(c.go)c.face={x:c.go.dx,y:c.go.dy};}
 });
}

/* ---------- saving: the world is big, so the game remembers it ---------- */
const SAVEKEY='eli-vs-glord-world-1';let hasSave=false;
function saveGame(){
 if(phase==='title')return;
 try{localStorage.setItem(SAVEKEY,JSON.stringify({gates:SAVE.gates,chests:SAVE.chests,camps:CAMPS.filter((c,i)=>SAVE.camps[i]).map(c=>c.name),seen:Array.from(SAVE.seen).join(''),sights:SAVE.sights,cats:SAVE.cats,flags:SAVE.flags,deaths:SAVE.deaths,time:SAVE.time,clock:SAVE.clock,home:SAVE.home,
  p:{goo:P.goo,pile,badges:P.badges,hats:P.hats,lvl:P.lvl,melee:P.melee,ranged:P.ranged,owned:P.owned,camp:CAMPS[P.camp].name}}));}catch(e){}
}
// campfires that moved or went away: an old save gets the one that took over
const OLDCAMPS={'Playground Camp':'Pumpkin Camp','Bus Stop Camp':'Parking Lot Camp'},campNow=n=>OLDCAMPS[n]||n;
function loadGame(){
 try{const s=JSON.parse(localStorage.getItem(SAVEKEY));if(!s)return;s.camps=s.camps.map(campNow);s.p.camp=campNow(s.p.camp);
  for(const k of['gates','chests','sights','cats','flags','deaths','time','clock'])SAVE[k]=s[k]??SAVE[k];
  SAVE.seen=Uint8Array.from({length:SEEN.w*SEEN.h},(_,i)=>+(s.seen?.[i]||0));SAVE.camps={0:true};CAMPS.forEach((c,i)=>{if(s.camps.includes(c.name))SAVE.camps[i]=true;});
  pile=s.p.pile||null;if(s.p.badges){const ok=a=>(a||[]).filter(k=>BADGES[k]);P.badges={own:ok(s.p.badges.own),on:ok(s.p.badges.on)};spawnMonsters();}
  if(s.p.hats)P.hats={own:(s.p.hats.own||[]).filter(k=>HATBOX[k]),on:HATBOX[s.p.hats.on]?s.p.hats.on:null};
  Object.assign(P,{goo:s.p.goo,lvl:{...P.lvl,...s.p.lvl},melee:s.p.melee,ranged:s.p.ranged,owned:s.p.owned,camp:Math.max(0,CAMPS.findIndex(c=>c.name===s.p.camp))});
  const c=CAMPS[P.camp];P.x=c.x+(c.tree?90:0);P.y=c.y+(c.tree?100:50);B.dead=!!SAVE.flags.glordBeaten;refill();buildWorld();resetCats();if(s.home)for(const k in SAVE.home)SAVE.home[k]=s.home[k]??SAVE.home[k];hasSave=true;$('start').textContent='Keep exploring';$('wipe').style.display='';
 }catch(e){}
}
function wipeGame(){phase='title';try{localStorage.removeItem(SAVEKEY);}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame();});
addEventListener('pagehide',saveGame);   // the page is closing or reloading

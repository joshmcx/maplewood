/* ================================================================
   PAINT: the ground of the world (grass, roads, houses, the creek...)
   is painted once into square tiles and then just copied each frame.
   Tiles get painted when Eli comes near, and old ones get thrown away,
   so the big world still fits in an iPad's memory.
   ================================================================ */
const TILE=512;let tiles=new Map(),tileScale=1,paintList=[],maxTiles=40;

function getTile(tx,ty){
 const key=tx+','+ty;let t=tiles.get(key);
 if(t){t.used=T;return t;}
 const c=document.createElement('canvas');c.width=c.height=Math.ceil(TILE*tileScale);
 const g=c.getContext('2d');g.scale(tileScale,tileScale);g.translate(-tx*TILE,-ty*TILE);
 const x0=tx*TILE,y0=ty*TILE,x1=x0+TILE,y1=y0+TILE;
 for(const it of paintList)if(it.x1>x0&&it.x0<x1&&it.y1>y0&&it.y0<y1)it.paint(g,x0,y0,x1,y1);
 t={c,used:T};tiles.set(key,t);
 if(tiles.size>maxTiles){let old=null;for(const [k,v] of tiles)if(!old||v.used<old[1].used)old=[k,v];tiles.delete(old[0]);}
 return t;
}
function drawGround(){
 const vw=W/zoom,vh=H/zoom;let made=0;
 for(let ty=Math.floor(camY/TILE);ty<=Math.floor((camY+vh)/TILE);ty++)for(let tx=Math.floor(camX/TILE);tx<=Math.floor((camX+vw)/TILE);tx++){
  if((tx+1)*TILE<=WORLD.x||(ty+1)*TILE<=WORLD.y||tx*TILE>=WORLD.x+WORLD.w||ty*TILE>=WORLD.y+WORLD.h)continue;
  if(!tiles.has(tx+','+ty)&&made>=3&&camReady)continue;   // paint at most a few new tiles per frame so nothing stutters
  if(!tiles.has(tx+','+ty))made++;
  ctx.drawImage(getTile(tx,ty).c,tx*TILE,ty*TILE,TILE+.5,TILE+.5);
 }
 // nothing new to paint? Then get one tile ready in the direction Eli is walking.
 if(!made&&phase==='play'){const hx=Math.floor((camX+vw/2+P.face.x*(vw/2+300))/TILE),hy=Math.floor((camY+vh/2+P.face.y*(vh/2+300))/TILE);
  for(const[a,b]of P.face.x**2>.5?[[0,0],[0,1],[0,-1]]:[[0,0],[1,0],[-1,0]]){const tx=hx+a,ty=hy+b;if(tx*TILE<WORLD.x+WORLD.w&&tx>=0&&(ty+1)*TILE>WORLD.y&&ty*TILE<WORLD.y+WORLD.h&&!tiles.has(tx+','+ty)){getTile(tx,ty);break;}}}
}
// an item to paint: the box it covers, and a function that paints it
const item=(x0,y0,x1,y1,paint)=>paintList.push({x0,y0,x1,y1,paint});
const itemBox=(b,m,paint)=>item(b.x-m,b.y-m,b.x+b.w+m,b.y+b.h+m,paint);

function buildPaintList(){
 paintList=[];
 item(WORLD.x,WORLD.y,WORLD.x+WORLD.w,WORLD.y+WORLD.h,paintGrass);
 layer('ground');
 HOUSES.forEach((h,i)=>item(h[0]-60,h[1]-60,h[0]+h[2]+60,h[1]+h[3]+60,g=>paintYard(g,h,i)));
 item(2850,0,4560,2400,paintParkGrass);
 layer('path');
 for(const r of ROADS)if(r[4]!=='dirt')item(r[0]-20,r[1]-20,r[0]+r[2]+20,r[1]+r[3]+20,g=>paintSidewalk(g,r));
 item(CULDESAC.x-CULDESAC.r-20,CULDESAC.y-CULDESAC.r-20,CULDESAC.x+CULDESAC.r+20,CULDESAC.y+CULDESAC.r+20,g=>paintCuldesac(g,true));
 for(const r of ROADS)item(r[0]-6,r[1]-6,r[0]+r[2]+6,r[1]+r[3]+6,g=>paintAsphalt(g,r));
 item(CULDESAC.x-CULDESAC.r,CULDESAC.y-CULDESAC.r,CULDESAC.x+CULDESAC.r,CULDESAC.y+CULDESAC.r,g=>paintCuldesac(g,false));
 for(const r of ROADS)item(r[0],r[1],r[0]+r[2],r[1]+r[3],g=>paintRoadLines(g,r));
 layer('floor');
 itemBox(LOT,10,paintLot);itemBox(FIELD,10,paintField);itemBox(COURT,10,paintCourt);
 item(3380,CREEK.y0,3760,CREEK.y1,paintCreek);
 layer('water');
 item(POND.x-POND.rx-30,POND.y-POND.ry-30,POND.x+POND.rx+30,POND.y+POND.ry+30,paintPond);
 for(const b of BRIDGES)item(3460,b.y-20,3680,b.y+b.h+20,g=>paintBridge(g,b));
 item(WORLD.x,WORLD.y,WORLD.x+WORLD.w,WORLD.y+WORLD.h,paintGloom);
 item(PLAYGROUND.x-110,PLAYGROUND.y-90,PLAYGROUND.x+110,PLAYGROUND.y+90,paintPlayground);
 for(const w of HEDGES)itemBox(w,16,g=>paintHedge(g,w));
 layer('object');
 itemBox(PILEUP,90,g=>paintPile(g,PILEUP));
 CARS.forEach((c,i)=>item(c[0]-20,c[1]-20,c[0]+c[2]+20,c[1]+c[3]+20,g=>paintCar(g,c[0],c[1],c[2],c[3],c[4],gloomAt(c[0],c[1])>.3,i===0)));
 item(BUS[0]-20,BUS[1]-20,BUS[0]+BUS[2]+20,BUS[1]+BUS[3]+20,g=>paintBusAt(g));
 for(const f of FENCE)itemBox(f,30,g=>paintChainFence(g,f));
 itemBox(SCHOOL,40,paintSchool);
 itemBox(GYM,40,paintGym);
 HOUSES.forEach((h,i)=>item(h[0]-10,h[1]-10,h[0]+h[2]+30,h[1]+h[3]+30,g=>paintHouse(g,h,i)));
 HOUSES.forEach((h,i)=>{if(i%4===1)item(h[0]+h[2],h[1],h[0]+h[2]+50,h[1]+h[3],g=>yardProp(g,i%7,h[0]+h[2]+20,h[1]+h[3]/2));});
 item(TREEHOUSE.x-200,TREEHOUSE.y-200,TREEHOUSE.x+200,TREEHOUSE.y+200,paintCamp);
 item(1900,1100,2400,1300,g=>{sprayText(g,'ROAD CLOSED',2310,1212,'#ff5f7a',22,-.05);});
 item(500,1100,800,1300,g=>{sprayText(g,'SAFE',640,1212,'rgba(255,140,40,.9)',24,0);});
 item(5800,1100,6150,1300,g=>{sprayText(g,'TURN BACK',5980,1215,'#b06bff',30,-.08);});
 item(5980,1040,6190,1150,g=>signPost(g,6100,1110,'NO KIDS ALLOWED',100));
 layer('top');
}
const layer=name=>{for(const p of KIT.paints[name])item(p.x,p.y,p.x+p.w,p.y+p.h,p.fn);};
// a color that fades from the rift outward
function riftFade(g,near,far){const gr=g.createRadialGradient(RIFT.x,RIFT.y,780,RIFT.x,RIFT.y,5980);gr.addColorStop(0,near);gr.addColorStop(1,far);return gr;}

/* ---------- grass ---------- */
// the grass is made of 256x256 patches. Each patch always gets the same random bits,
// so a patch painted into two tiles lines up perfectly at the seam.
function paintGrass(g,x0,y0,x1,y1){
 g.fillStyle=riftFade(g,'#3e6a3e','#4c8c3c');g.fillRect(x0,y0,x1-x0,y1-y0);
 for(let cy=Math.floor(y0/256)-1;cy<=Math.floor(y1/256);cy++)for(let cx=Math.floor(x0/256)-1;cx<=Math.floor(x1/256);cx++){
  const R=seeded(cx*7919+cy*104729+13),ox=cx*256,oy=cy*256,gl=gloomAt(ox,oy);
  for(let i=0;i<5;i++){g.fillStyle=R()<.5?'rgba(130,200,95,.11)':'rgba(20,60,25,.13)';g.beginPath();g.ellipse(ox+R()*256,oy+R()*256,40+R()*90,30+R()*60,R()*3,0,6.283);g.fill();}
  for(let i=0;i<120;i++){g.fillStyle=['#5c9a47','#447a33','#63a34c','#3f702f'][i%4];g.fillRect(ox+R()*256,oy+R()*256,2+R()*2,2+R()*3);}
  g.lineCap='round';g.lineWidth=1.6;
  for(let i=0;i<60;i++){const x=ox+R()*256,y=oy+R()*256;g.strokeStyle=i%3?'#3a6f2e':'#76b85a';g.beginPath();g.moveTo(x-3,y);g.lineTo(x-4.5,y-5);g.moveTo(x,y);g.lineTo(x,y-7);g.moveTo(x+3,y);g.lineTo(x+4.5,y-5);g.stroke();}
  if(gl<.4)for(let i=0;i<6;i++){const x=ox+R()*256,y=oy+R()*256,c=['#ffd94a','#ffffff','#ff9ad1','#9fd8ff'][i%4];for(let k=0;k<3;k++){g.fillStyle=c;g.beginPath();g.arc(x+R()*14,y+R()*10,1.8,0,6.283);g.fill();}}
 }
}
function paintParkGrass(g){
 // the park is mowed, with gravel paths
 softPatch(g,2890,40,1630,2320,'rgba(140,210,110,.12)',5);
 g.lineCap='round';g.lineJoin='round';
 const path=pts=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle='#a89a7a';g.lineWidth=34;g.stroke();g.strokeStyle='#cbbd98';g.lineWidth=26;g.stroke();};
 path([[3700,540],[3800,800],[3900,1100],[3950,1460]]);
 path([[3950,1560],[4100,1800],[4260,2120]]);
 path([[2860,1700],[3080,1620],[3300,1400],[3450,1250]]);
 path([[3700,1250],[3900,1400]]);
}
function paintSidewalk(g,r){
 if(r[4]){ // country roads and the highway get a gravel edge
  const e=r[4]==='hwy'?22:12;g.fillStyle='#8d8168';g.fillRect(r[0]-e,r[1]-e,r[2]+e*2,r[3]+e*2);
  const R=seeded(r[0]+r[1]*3+9);for(let i=0;i<(r[2]+r[3])/5;i++){const s=R()<.5,x=r[2]>r[3]?r[0]+R()*r[2]:(s?r[0]-e+R()*e:r[0]+r[2]+R()*e),y=r[2]>r[3]?(s?r[1]-e+R()*e:r[1]+r[3]+R()*e):r[1]+R()*r[3];g.fillStyle=R()<.5?'#a99c80':'#6f654f';g.fillRect(x,y,3,3);}
  return;}
 g.fillStyle='#bdb7c9';g.fillRect(r[0]-14,r[1]-14,r[2]+28,r[3]+28);
 g.strokeStyle='rgba(80,70,95,.4)';g.lineWidth=1.5;const horiz=r[2]>r[3];
 if(horiz){for(let x=r[0]-14;x<r[0]+r[2]+14;x+=28){g.beginPath();g.moveTo(x,r[1]-14);g.lineTo(x,r[1]);g.moveTo(x,r[1]+r[3]);g.lineTo(x,r[1]+r[3]+14);g.stroke();}}
 else{for(let y=r[1]-14;y<r[1]+r[3]+14;y+=28){g.beginPath();g.moveTo(r[0]-14,y);g.lineTo(r[0],y);g.moveTo(r[0]+r[2],y);g.lineTo(r[0]+r[2]+14,y);g.stroke();}}
}
function paintCuldesac(g,walk){const c=CULDESAC;g.fillStyle=walk?'#bdb7c9':'#474455';g.beginPath();g.arc(c.x,c.y,c.r+(walk?14:0),0,6.283);g.fill();if(!walk){g.fillStyle='#4f8f3e';g.beginPath();g.arc(c.x,c.y,28,0,6.283);g.fill();g.lineWidth=3;g.strokeStyle='#8f899c';g.stroke();}}
function paintAsphalt(g,r){
 if(r[4]==='dirt'){const horiz=r[2]>r[3];g.fillStyle='#8a6a42';rr(g,r[0]-3,r[1]-3,r[2]+6,r[3]+6,14);g.fill();g.fillStyle='#a5814f';rr(g,r[0],r[1],r[2],r[3],12);g.fill();
  g.fillStyle='rgba(95,68,38,.5)';for(const k of[.28,.72])horiz?g.fillRect(r[0]+6,r[1]+r[3]*k-5,r[2]-12,10):g.fillRect(r[0]+r[2]*k-5,r[1]+6,10,r[3]-12);
  const R=seeded(r[0]*5+r[1]);for(let i=0;i<r[2]*r[3]/700;i++){g.fillStyle=R()<.5?'rgba(255,235,190,.25)':'rgba(60,40,20,.3)';g.fillRect(r[0]+R()*r[2],r[1]+R()*r[3],3,2);}
  return;}
 g.fillStyle='#8f899c';g.fillRect(r[0]-3,r[1]-3,r[2]+6,r[3]+6);
 g.fillStyle='#474455';for(const o of ROADS)if(o[4]!=='dirt')g.fillRect(o[0],o[1],o[2],o[3]);  // keeps crossings clean
 const R=seeded(r[0]*3+r[1]*7),n=r[2]*r[3]/900;
 for(let i=0;i<n;i++){g.fillStyle=R()<.5?'rgba(255,255,255,.06)':'rgba(0,0,0,.13)';g.fillRect(r[0]+R()*r[2],r[1]+R()*r[3],2,2);}
 for(let i=0;i<r[2]*r[3]/40000;i++){const w=30+R()*50,h=20+R()*30;g.fillStyle='rgba(30,26,42,.3)';rr(g,r[0]+R()*(r[2]-w),r[1]+R()*(r[3]-h),w,h,4);g.fill();}
 // cracks, and in the monster realm the cracks glow purple
 g.lineJoin='round';
 for(let i=0;i<r[2]*r[3]/9000;i++){let x=r[0]+8+R()*(r[2]-16),y=r[1]+8+R()*(r[3]-16);const gl=gloomAt(x,y);g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x=clamp(x+(R()-.5)*26,r[0]+3,r[0]+r[2]-3);y=clamp(y+(R()-.5)*26,r[1]+3,r[1]+r[3]-3);g.lineTo(x,y);}
  g.strokeStyle='rgba(20,16,30,.55)';g.lineWidth=1.5;g.stroke();if(gl>.5&&R()<gl*.6){g.strokeStyle='rgba(157,77,255,.7)';g.lineWidth=3;g.stroke();}}
}
function paintRoadLines(g,r){
 if(r[4]==='dirt')return;
 if(r[4]==='hwy'){ // two solid yellow lines in the middle, white dashes for the lanes
  const h=r[2]>r[3],len=h?r[2]:r[3],wd=h?r[3]:r[2],bar=(a,b,l,t)=>h?g.fillRect(r[0]+a,r[1]+b,l,t):g.fillRect(r[0]+b,r[1]+a,t,l);
  g.fillStyle='rgba(232,200,74,.9)';bar(0,wd/2-6,len,4);bar(0,wd/2+2,len,4);g.fillStyle='rgba(255,255,255,.7)';bar(0,8,len,3);bar(0,wd-11,len,3);for(let a=10;a<len-40;a+=70)for(const k of[.27,.73])bar(a,wd*k-2,36,4);return;}
 const R=seeded(r[0]+r[1]),horiz=r[2]>r[3],cross=(x,y)=>ROADS.some(o=>o!==r&&x>o[0]-20&&x<o[0]+o[2]+20&&y>o[1]-20&&y<o[1]+o[3]+20);
 if(horiz){const cy=r[1]+r[3]/2;for(let x=r[0]+10;x<r[0]+r[2]-26;x+=48)if(!cross(x,cy)&&!cross(x+26,cy)){g.fillStyle=`rgba(232,200,74,${.55+R()*.45})`;g.fillRect(x,cy-2,26,4);}}
 else{const cx=r[0]+r[2]/2;for(let y=r[1]+10;y<r[1]+r[3]-26;y+=48)if(!cross(cx,y)&&!cross(cx,y+26)){g.fillStyle=`rgba(232,200,74,${.55+R()*.45})`;g.fillRect(cx-2,y,4,26);}}
}
function paintLot(g){
 const L=LOT;g.fillStyle='#8f899c';g.fillRect(L.x-4,L.y-4,L.w+8,L.h+8);g.fillStyle='#4a4758';g.fillRect(L.x,L.y,L.w,L.h);
 g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=3;for(let x=L.x+40;x<L.x+L.w-20;x+=120){g.beginPath();g.moveTo(x,L.y+10);g.lineTo(x,L.y+110);g.moveTo(x,L.y+L.h-10);g.lineTo(x,L.y+L.h-110);g.stroke();}
 sprayText(g,'BUS STOP',L.x+230,L.y+L.h/2+10,'rgba(255,207,59,.7)',26,0);
}
function paintField(g){
 const F=FIELD;g.fillStyle='#5fa34a';g.fillRect(F.x,F.y,F.w,F.h);
 for(let x=F.x;x<F.x+F.w;x+=80){g.fillStyle='rgba(255,255,255,.06)';g.fillRect(x,F.y,40,F.h);}
 g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=4;g.strokeRect(F.x+20,F.y+20,F.w-40,F.h-40);
 g.beginPath();g.moveTo(F.x+F.w/2,F.y+20);g.lineTo(F.x+F.w/2,F.y+F.h-20);g.stroke();g.beginPath();g.arc(F.x+F.w/2,F.y+F.h/2,60,0,6.283);g.stroke();
 for(const gx of[F.x+20,F.x+F.w-20]){g.strokeStyle=OUT;g.lineWidth=7;g.strokeRect(gx-(gx<F.x+100?0:24),F.y+F.h/2-50,24,100);g.strokeStyle='#fff';g.lineWidth=4;g.strokeRect(gx-(gx<F.x+100?0:24),F.y+F.h/2-50,24,100);}
}
function paintCourt(g){
 const C2=COURT;g.fillStyle='#b5643a';g.fillRect(C2.x,C2.y,C2.w,C2.h);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=4;g.strokeRect(C2.x+12,C2.y+12,C2.w-24,C2.h-24);
 g.beginPath();g.moveTo(C2.x+C2.w/2,C2.y+12);g.lineTo(C2.x+C2.w/2,C2.y+C2.h-12);g.stroke();
 for(const s of[-1,1]){const hx=C2.x+C2.w/2+s*(C2.w/2-12);g.beginPath();g.arc(hx,C2.y+C2.h/2,70,s<0?-1.57:1.57,s<0?1.57:4.71);g.stroke();g.strokeStyle='#ff7a2b';g.beginPath();g.arc(hx-s*16,C2.y+C2.h/2,11,0,6.283);g.stroke();g.strokeStyle='rgba(255,255,255,.85)';}
}
/* ---------- water ---------- */
function paintCreek(g,x0,y0,x1,y1){
 const ya=Math.max(CREEK.y0,y0-20),yb=Math.min(CREEK.y1,y1+20);
 const edge=(off,col,lw)=>{g.beginPath();for(let y=ya;y<=yb;y+=10)g.lineTo(creekX(y)+off,y);g.strokeStyle=col;g.lineWidth=lw;g.stroke();};
 g.lineJoin='round';g.lineCap='butt';
 edge(0,'#7a6448',150);   // muddy banks
 edge(0,'#2f6a8f',112);edge(0,'#3f86ad',92);edge(-12,'rgba(160,220,255,.25)',20);
 const R=seeded(Math.floor(ya));for(let i=0;i<(yb-ya)/16;i++){const y=ya+R()*(yb-ya),x=creekX(y)+(R()-.5)*70;g.strokeStyle='rgba(220,245,255,.45)';g.lineWidth=2;g.beginPath();g.moveTo(x-8,y);g.quadraticCurveTo(x,y-4,x+8,y);g.stroke();}
 // reeds and rocks on the banks
 for(let i=0;i<(yb-ya)/24;i++){const y=ya+R()*(yb-ya),s=R()<.5?-1:1,x=creekX(y)+s*(62+R()*10);
  if(R()<.6){g.strokeStyle='#3e7a34';g.lineWidth=2;for(let k=-1;k<=1;k++){g.beginPath();g.moveTo(x+k*3,y);g.lineTo(x+k*5,y-12-R()*6);g.stroke();}}
  else{g.beginPath();g.ellipse(x,y,7,5,0,0,6.283);gInk(g,'#9a94a8',1.6);}}
}
function paintPond(g){
 const p=POND;g.fillStyle='#7a6448';g.beginPath();g.ellipse(p.x,p.y,p.rx+16,p.ry+14,0,0,6.283);g.fill();
 g.fillStyle='#2f6a8f';g.beginPath();g.ellipse(p.x,p.y,p.rx,p.ry,0,0,6.283);g.fill();g.fillStyle='#3f86ad';g.beginPath();g.ellipse(p.x-8,p.y-6,p.rx-14,p.ry-14,0,0,6.283);g.fill();
 for(const[x,y]of[[-80,-20],[30,30],[90,-30],[-20,-50]]){g.fillStyle='#4fbf3a';g.beginPath();g.arc(p.x+x,p.y+y,9,.4,6);g.lineTo(p.x+x,p.y+y);g.fill();}
 g.fillStyle='#ff9ad1';g.beginPath();g.arc(p.x+30,p.y+28,3,0,6.283);g.fill();
}
function paintBridge(g,b){
 const cx=creekX(b.y+b.h/2),x=cx-72,w=144,wood=b.wood;
 g.fillStyle='rgba(10,0,25,.3)';g.fillRect(x+6,b.y+8,w,b.h);
 g.fillStyle=wood?'#a8743f':'#8f899c';g.fillRect(x,b.y,w,b.h);
 if(wood){g.strokeStyle='rgba(60,35,15,.5)';g.lineWidth=2;for(let xx=x+12;xx<x+w;xx+=12){g.beginPath();g.moveTo(xx,b.y);g.lineTo(xx,b.y+b.h);g.stroke();}}
 else{g.fillStyle='#474455';g.fillRect(x,b.y+16,w,b.h-32);}
 for(const yy of[b.y,b.y+b.h-6]){g.fillStyle=wood?'#7a4f2e':'#c9c4d4';g.fillRect(x-4,yy,w+8,7);g.lineWidth=2;g.strokeStyle=OUT;g.strokeRect(x-4,yy,w+8,7);}
}
/* ---------- the monster realm creeping in ---------- */
// no goo puddles on roads, buildings, ponds or anything else that was built
const onHard=(x,y,m)=>ROADS.some(r=>r[4]!=='dirt'&&inBox(x,y,R2(r),m))||[...nearby(x,y,m)].some(w=>w.w!==undefined?inBox(x,y,w,m):!w.tree&&Math.hypot(x-w.x,y-w.y)<w.r+m)||KIT.rooms.some(r=>inBox(x,y,r,m))||KIT.clear.some(r=>inBox(x,y,r,m))||inBox(x,y,LOT,m);
function paintGloom(g,x0,y0,x1,y1){
 g.fillStyle=riftFade(g,'rgba(80,20,150,.5)','rgba(80,20,150,0)');g.fillRect(x0,y0,x1-x0,y1-y0);
 for(let cy=Math.floor(y0/256)-1;cy<=Math.floor(y1/256);cy++)for(let cx=Math.floor(x0/256)-1;cx<=Math.floor(x1/256);cx++){
  const R=seeded(cx*31+cy*977+5),gl=gloomAt(cx*256,cy*256);if(gl<.15)continue;
  for(let i=0;i<Math.round(gl*3);i++){const x=cx*256+R()*256,y=cy*256+R()*256,k=R(),a=10+k*18,b=6+k*8;
   if(onHard(x,y,a)||Math.abs(x-creekX(y))<80)continue;
   g.fillStyle='rgba(50,10,100,.45)';g.beginPath();g.ellipse(x,y+2,a+2,b+2,k*3,0,6.283);g.fill();g.fillStyle='rgba(157,77,255,.6)';g.beginPath();g.ellipse(x,y,a,b,k*3,0,6.283);g.fill();
   g.fillStyle='rgba(235,210,255,.5)';g.beginPath();g.ellipse(x-a*.3,y-b*.3,a*.25,b*.2,k*3,0,6.283);g.fill();
   if(k>.55){const mx=x+a+6;g.fillStyle='rgba(125,255,220,.22)';g.beginPath();g.arc(mx,y-3,11,0,6.283);g.fill();g.fillStyle='#e9e0f5';g.fillRect(mx-1.5,y-3,3,7);g.fillStyle='#5ff2d0';g.beginPath();g.arc(mx,y-3,5.5,Math.PI,0);g.fill();g.lineWidth=1.5;g.strokeStyle=OUT;g.stroke();}}
 }
}
/* ---------- things on the ground ---------- */
function paintHedge(g,w){
 const sick=gloomAt(w.x,w.y),horiz=w.w>w.h,pts=[];
 if(horiz)for(let x=w.x+8;x<=w.x+w.w-6;x+=13)pts.push([x,w.y+w.h/2]);else for(let y=w.y+8;y<=w.y+w.h-6;y+=13)pts.push([w.x+w.w/2,y]);
 for(const[a,b]of pts){g.fillStyle='rgba(10,0,25,.25)';g.beginPath();g.ellipse(a+3,b+6,12,8,0,0,6.283);g.fill();}
 for(const[a,b]of pts){g.fillStyle='#1c3d1f';g.beginPath();g.arc(a,b,12,0,6.283);g.fill();}
 for(const[a,b]of pts){const q=(a*3+b*5)%7;g.fillStyle=q<sick*5?'#5b4a7a':q%2?'#2f6a2c':'#357532';g.beginPath();g.arc(a,b,10,0,6.283);g.fill();g.fillStyle=q<sick*5?'#7b68a6':'#55a047';g.beginPath();g.arc(a-2,b-3,4,0,6.283);g.fill();}
}
function paintPile(g,w){
 g.fillStyle='rgba(10,0,25,.35)';g.beginPath();g.ellipse(w.x+w.w/2+6,w.y+w.h/2+10,w.w*.9,w.h*.6,0,0,6.283);g.fill();
 paintCar(g,w.x-6,w.y+4,36,72,'#5c6370',true);paintCar(g,w.x+34,w.y+46,36,72,'#d9534f',false);paintCar(g,w.x-4,w.y+90,36,72,'#4f81bd',true);
 gVine(g,[[w.x-4,w.y+20],[w.x+20,w.y+50],[w.x+10,w.y+90],[w.x+40,w.y+120],[w.x+30,w.y+160]],5,w.x|0);
 paintBarricade(g,w.x-50,w.y+70,'ROAD CLOSED');
}
function paintBusAt(g){const[x,y,w,h]=BUS;g.save();g.translate(x-2000,y-1290);paintBus(g);g.restore();}
function paintChainFence(g,f){
 g.fillStyle='rgba(10,0,25,.25)';g.fillRect(f.x+6,f.y+6,f.w,f.h);
 g.strokeStyle='rgba(200,205,215,.55)';g.lineWidth=1;for(let y=f.y;y<f.y+f.h;y+=8){g.beginPath();g.moveTo(f.x,y);g.lineTo(f.x+f.w,y+8);g.moveTo(f.x+f.w,y);g.lineTo(f.x,y+8);g.stroke();}
 g.fillStyle='#9aa3b5';for(let y=f.y;y<=f.y+f.h;y+=60){g.beginPath();g.arc(f.x+f.w/2,y,5,0,6.283);gInk(g,'#9aa3b5',1.6);}
 g.strokeStyle=OUT;g.lineWidth=2;g.strokeRect(f.x,f.y,f.w,f.h);
}
function paintSchool(g){
 const S=SCHOOL;g.fillStyle='rgba(10,0,25,.35)';g.fillRect(S.x+14,S.y+16,S.w,S.h);
 g.fillStyle='#8a3b32';g.fillRect(S.x,S.y,S.w,S.h);   // flat brick-red roof seen from above
 g.fillStyle='#6f6a78';g.fillRect(S.x+10,S.y+10,S.w-20,S.h-70);
 const R=seeded(S.x);for(let i=0;i<8;i++){const x=S.x+40+R()*(S.w-120),y=S.y+30+R()*(S.h-150);rr(g,x,y,46,30,4);gInk(g,'#c9c4d4',2);g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1.5;for(let k=1;k<4;k++){g.beginPath();g.moveTo(x+k*11,y+4);g.lineTo(x+k*11,y+26);g.stroke();}}
 for(let i=0;i<4;i++)gVine(g,[[S.x+R()*S.w,S.y+10],[S.x+R()*S.w,S.y+S.h*.4],[S.x+R()*S.w,S.y+S.h*.7]],6,i*9+3);
 // front wall with windows and the doors
 const fy=S.y+S.h-60;g.fillStyle='#b5523f';g.fillRect(S.x,fy,S.w,60);
 g.strokeStyle='rgba(60,20,15,.35)';g.lineWidth=1;for(let y=fy+6;y<S.y+S.h;y+=7){g.beginPath();g.moveTo(S.x,y);g.lineTo(S.x+S.w,y);g.stroke();}
 for(let x=S.x+30;x<S.x+S.w-40;x+=70){if(Math.abs(x-(S.x+S.w/2))<60)continue;rr(g,x,fy+14,40,26,3);gInk(g,R()<.6?'#3b3a5c':'#ffd66b',2);}
 rr(g,S.x+S.w/2-40,fy+10,80,50,3);gInk(g,'#2e6bff',2.5);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(S.x+S.w/2-2,fy+12,4,46);
 rr(g,S.x+S.w/2-150,fy-30,300,30,6);gInk(g,'#fff6dc',2.5);gText(g,'MAPLEWOOD ELEMENTARY',S.x+S.w/2,fy-9,17,'#2a1a10','900 ');
 g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(S.x,S.y,S.w,S.h);
}
function paintPlayground(g){
 const{x,y}=PLAYGROUND;
 g.fillStyle='#d8b98a';g.beginPath();g.ellipse(x,y,100,74,0,0,6.283);g.fill();
 // slide, swings and a little climbing dome
 rr(g,x-70,y-40,22,60,4);gInk(g,'#ff6b3d',2);rr(g,x-66,y-36,14,52,3);gInk(g,'#ffcf3b',1.6);
 g.strokeStyle='#c9cdd6';g.lineWidth=5;g.beginPath();g.moveTo(x-10,y-30);g.lineTo(x+70,y-30);g.stroke();g.lineWidth=1.5;g.strokeStyle='#888';
 for(const o of[10,40]){g.beginPath();g.moveTo(x+o,y-30);g.lineTo(x+o,y-12);g.stroke();g.fillStyle=o<20?'#e84a4a':'#4f81bd';g.fillRect(x+o-6,y-12,12,4);}
 g.beginPath();g.arc(x+20,y+30,30,0,6.283);g.strokeStyle=OUT;g.lineWidth=5;g.stroke();g.strokeStyle='#2e6bff';g.lineWidth=3;g.stroke();
 g.beginPath();g.moveTo(x-10,y+30);g.lineTo(x+50,y+30);g.moveTo(x+20,y);g.lineTo(x+20,y+60);g.stroke();
}
function paintCamp(g){
 const tx=TREEHOUSE.x,ty=TREEHOUSE.y;
 for(const[x,y]of[[tx-120,ty-70],[tx-100,ty-86],[tx-136,ty-92]]){g.fillStyle='#a8743f';g.fillRect(x-11,y-11,22,22);g.lineWidth=2;g.strokeStyle=OUT;g.strokeRect(x-11,y-11,22,22);g.strokeStyle='#6b4524';g.beginPath();g.moveTo(x-11,y-11);g.lineTo(x+11,y+11);g.moveTo(x+11,y-11);g.lineTo(x-11,y+11);g.stroke();}
 g.fillStyle='#4fc1ff';rr(g,tx-150,ty+40,22,44,10);g.fill();g.lineWidth=2;g.strokeStyle=OUT;g.stroke();g.fillStyle='#fff';rr(g,tx-148,ty+42,18,12,6);g.fill();
 paintBike(g,tx+96,ty-120,'#ff8a3d',.3);
 signPost(g,tx-60,ty+150,"ELI'S HQ",64);
}
// the gym art was made for the old map, so it gets slid into its new spot
const GYM_OLD={x:2250,y:450};
function paintGym(g){
 g.save();g.translate(GYM.x-GYM_OLD.x,GYM.y-GYM_OLD.y);
 const A={x:ARENA.x-GYM.x+GYM_OLD.x,y:ARENA.y-GYM.y+GYM_OLD.y,w:ARENA.w,h:ARENA.h},WALLS=GYMWALLS.map(w=>({x:w.x-GYM.x+GYM_OLD.x,y:w.y-GYM.y+GYM_OLD.y,w:w.w,h:w.h}));
 paintGymOld(g,A,WALLS);g.restore();
}
function paintGymOld(g,A,GYMWALLS){

 g.fillStyle='rgba(10,0,25,.35)';g.fillRect(2262,464,650,900);
 g.fillStyle='#2b2140';g.fillRect(2250,450,650,900);
 g.fillStyle='#cf9152';g.fillRect(A.x,A.y,A.w,A.h);
 let s=17;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let yy=A.y,row=0;yy<A.y+A.h;yy+=24,row++){for(let xx=A.x-(row%3)*60;xx<A.x+A.w;xx+=180){const t=R();g.fillStyle=t<.33?'rgba(255,225,170,.11)':t<.66?'rgba(120,60,20,.1)':'rgba(0,0,0,0)';g.fillRect(Math.max(A.x,xx),yy,Math.min(180,A.x+A.w-xx),24);
   g.strokeStyle='rgba(110,60,25,.4)';g.lineWidth=1.5;if(xx>A.x){g.beginPath();g.moveTo(xx,yy);g.lineTo(xx,yy+24);g.stroke();}}
  g.strokeStyle='rgba(110,60,25,.4)';g.beginPath();g.moveTo(A.x,yy);g.lineTo(A.x+A.w,yy);g.stroke();}
 const cx=A.x+A.w/2,cy=A.y+A.h/2;
 // painted court
 for(const yy of[A.y+30,A.y+A.h-30]){const top=yy<cy;g.fillStyle='rgba(46,107,255,.28)';g.fillRect(cx-60,top?yy:yy-150,120,150);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=4;g.strokeRect(cx-60,top?yy:yy-150,120,150);
  g.beginPath();g.arc(cx,top?yy+150:yy-150,60,top?0:Math.PI,top?Math.PI:6.283);g.stroke();
  g.strokeStyle='rgba(220,60,60,.75)';g.beginPath();g.arc(cx,yy,190,top?0:Math.PI,top?Math.PI:6.283);g.stroke();
  // hoop
  g.fillStyle='#fff';g.fillRect(cx-28,top?yy-22:yy+16,56,6);g.strokeStyle=OUT;g.lineWidth=2;g.strokeRect(cx-28,top?yy-22:yy+16,56,6);g.strokeStyle='#ff7a2b';g.lineWidth=4;g.beginPath();g.arc(cx,top?yy-2:yy+2,13,0,6.283);g.stroke();}
 g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=4;g.strokeRect(A.x+30,A.y+30,A.w-60,A.h-60);
 g.beginPath();g.moveTo(A.x+30,cy);g.lineTo(A.x+A.w-30,cy);g.stroke();
 g.fillStyle='rgba(255,207,59,.3)';g.beginPath();g.arc(cx,cy,70,0,6.283);g.fill();g.stroke();
 // gloom leaking out of the middle of the floor
 const gg=g.createRadialGradient(cx,cy,20,cx,cy,230);gg.addColorStop(0,'rgba(60,10,120,.62)');gg.addColorStop(.6,'rgba(90,31,179,.3)');gg.addColorStop(1,'rgba(90,31,179,0)');g.fillStyle=gg;g.fillRect(A.x,A.y,A.w,A.h);
 g.strokeStyle='rgba(60,10,120,.5)';g.lineWidth=5;g.lineCap='round';for(let k=0;k<9;k++){const a=k*.7+.2,l=150+R()*110;g.beginPath();g.moveTo(cx+Math.cos(a)*40,cy+Math.sin(a)*40);g.quadraticCurveTo(cx+Math.cos(a+.4)*l*.6,cy+Math.sin(a+.4)*l*.6,cx+Math.cos(a)*l,cy+Math.sin(a)*l);g.stroke();}
 // shiny floor streaks
 g.save();g.beginPath();g.rect(A.x,A.y,A.w,A.h);g.clip();g.fillStyle='rgba(255,255,255,.07)';for(const o of[120,200,520]){g.beginPath();g.moveTo(A.x+o,A.y);g.lineTo(A.x+o+50,A.y);g.lineTo(A.x+o-250,A.y+A.h);g.lineTo(A.x+o-300,A.y+A.h);g.fill();}
 const sh=g.createLinearGradient(0,A.y,0,A.y+46);sh.addColorStop(0,'rgba(20,5,40,.5)');sh.addColorStop(1,'rgba(20,5,40,0)');g.fillStyle=sh;g.fillRect(A.x,A.y,A.w,46);
 const sl=g.createLinearGradient(A.x,0,A.x+34,0);sl.addColorStop(0,'rgba(20,5,40,.4)');sl.addColorStop(1,'rgba(20,5,40,0)');g.fillStyle=sl;g.fillRect(A.x,A.y,34,A.h);g.restore();
 // brick walls
 for(const w of GYMWALLS){g.fillStyle='#4a3f66';g.fillRect(w.x,w.y,w.w,w.h);g.strokeStyle='rgba(15,5,30,.35)';g.lineWidth=1;
  for(let yy=w.y,row=0;yy<w.y+w.h;yy+=10,row++){g.beginPath();g.moveTo(w.x,yy);g.lineTo(w.x+w.w,yy);g.stroke();for(let xx=w.x+(row%2?10:0);xx<w.x+w.w;xx+=20){g.beginPath();g.moveTo(xx,yy);g.lineTo(xx,Math.min(yy+10,w.y+w.h));g.stroke();}}
  g.fillStyle='rgba(255,255,255,.1)';g.fillRect(w.x,w.y,w.w,3);g.lineWidth=2.5;g.strokeStyle=OUT;g.strokeRect(w.x,w.y,w.w,w.h);}
 // welcome mat outside the door
 rr(g,2200,860,46,80,4);g.fillStyle='#8a2f3a';g.fill();g.lineWidth=2;g.strokeStyle=OUT;g.stroke();g.strokeStyle='rgba(255,220,180,.5)';g.strokeRect(2206,866,34,68);
}

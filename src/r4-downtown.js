/* ================================================================
   DOWNTOWN: shops, the Main Square, the train station and Route 9.
   The left side is almost normal. The closer to the highway, the more
   purple vines. Parts of this file:
     STREETS, HELPERS (furniture, shop fronts, neon), SHOPS north and
     south of Main Street, MAIN SQUARE, MUSEUM, STATION, FOOD TRUCKS and
     SKATE PARK, ROUTE 9, MALL, GAS, MOTEL, then trees, notes, monsters.
   ================================================================ */
(()=>{
/* ---------- STREETS ---------- */
ROADS.push(
 [5250,2620,3050,90],   // Pickle Street, along the top
 [5250,4160,3050,90],   // Cider Street, along the bottom
 [5250,3400,3050,100],  // Main Street (this part of County Road has sidewalks)
 [5250,2620,90,1630],   // Acorn Street
 [6050,3400,90,850],    // Depot Street, down to the train station
 [7450,2620,90,1630],   // Lantern Street
);
// a few narrow old town houses along Pickle Street
for(const x of[5420,5690,6240,6500,6760,7020,7270,7620,7880])HOUSES.push([x,2442,170,116,1]);
area('Main Square',6154,3514,1282,632);
area('Route 9',8240,2400,300,2400);

/* ---------- HELPERS: paving, cars, boxes ---------- */
const C5=['#e84a4a','#ffcf3b','#4fc1ff','#7ed957','#ff9ad1'];
// stone paving. big = the size of one slab
function pave(x,y,w,h,col,big){paint('floor',x,y,w,h,g=>{
 const R=seeded(x+y*3);g.fillStyle=col;g.fillRect(x,y,w,h);
 for(let b=0;b*big<h;b++)for(let a=0;a*big<w;a++)if(R()<.3){g.fillStyle=R()<.5?'rgba(255,255,255,.1)':'rgba(40,20,60,.08)';g.fillRect(x+a*big,y+b*big,Math.min(big,w-a*big),Math.min(big,h-b*big));}
 g.strokeStyle='rgba(50,30,70,.17)';g.lineWidth=1.5;g.beginPath();for(let a=big;a<w;a+=big){g.moveTo(x+a,y);g.lineTo(x+a,y+h);}for(let b=big;b<h;b+=big){g.moveTo(x,y+b);g.lineTo(x+w,y+b);}g.stroke();
 for(let i=0;i<w*h/9000;i++){g.fillStyle=['#d98032','#c9502e','#e0b040'][i%3];g.beginPath();g.ellipse(x+6+R()*(w-12),y+6+R()*(h-12),4,2.4,R()*3,0,6.283);g.fill();}   // fallen leaves
 });mapArt(g=>{g.fillStyle=col;g.fillRect(x,y,w,h);});}
function car(x,y,w,h,col,open){wall(x,y,w,h,'car');paint('object',x-26,y-26,w+56,h+56,g=>paintCar(g,x,y,w,h,col,gloomAt(x,y)>.42&&(x+y)%3===0,open));}
// a box seen from above and in front: a light top and a darker front that is f tall
function box(g,x,y,w,h,f,col,r){g.fillStyle='rgba(10,0,25,.22)';g.fillRect(x+4,y+5,w,h);rr(g,x,y,w,h,r||3);gInk(g,darker(col,.25),2.4);rr(g,x,y,w,h-f,r||3);gInk(g,col,2.2);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x+3,y+3,w-6,2.5);}
const dot=(g,x,y,r,col,lw)=>{g.beginPath();g.arc(x,y,r,0,6.283);lw?gInk(g,col,lw):(g.fillStyle=col,g.fill());};
const slab=(g,x,y,w,h,col,r,lw)=>{rr(g,x,y,w,h,r||3);gInk(g,col,lw||2);};

/* ---------- furniture. Each one is painted into a box and is solid ---------- */
const FURN={
 counter(g,x,y,w,h,c){box(g,x,y,w,h,14,c||'#c98b4e');},
 glass(g,x,y,w,h,c){box(g,x,y,w,h,16,c||'#e9dcc0');g.fillStyle='#bfe6f5';g.fillRect(x+5,y+h-13,w-10,9);for(let a=x+12;a<x+w-8;a+=13)dot(g,a,y+h-8,3.4,C5[Math.round(a)%5]);},
 shelf(g,x,y,w,h,c){box(g,x,y,w,h,h-9,c||'#a8743f');const R=seeded(x*7+y);for(let b=y+12;b<y+h-6;b+=13)for(let a=x+5;a<x+w-7;a+=7+R()*3){const q=6+R()*4;g.fillStyle=C5[Math.floor(R()*5)];g.fillRect(a,b+10-q,5,q);}},
 table(g,x,y,w,h,c){for(const o of[-1,1])dot(g,x+w/2+o*(w/2+4),y+h/2+3,7,'#8a5a32',2);g.beginPath();g.ellipse(x+w/2,y+h/2+4,w/2,h/2,0,0,6.283);gInk(g,'#7a4f2e',2);g.beginPath();g.ellipse(x+w/2,y+h/2,w/2,h/2-2,0,0,6.283);gInk(g,c||'#f3e6c8',2.2);},
 booth(g,x,y,w,h,c){c=c||'#e84a4a';box(g,x,y,14,h,8,c);box(g,x+w-14,y,14,h,8,c);box(g,x+19,y+5,w-38,h-10,7,'#eef2f7');},
 seats(g,x,y,w,h,c){for(let a=x;a<x+w-18;a+=24)box(g,a,y,21,h,8,c||'#b03048',5);},
 cab(g,x,y,w,h,c){box(g,x,y,w,h,20,c||'#4f81bd');slab(g,x+4,y+4,w-8,15,'#10182c',2);g.fillStyle=lighter(c||'#4f81bd',.4);g.fillRect(x+4,y+h-18,w-8,4);dot(g,x+9,y+h-9,2.5,'#ff4d6d');dot(g,x+17,y+h-9,2.5,'#ffcf3b');},
 washer(g,x,y,w,h){box(g,x,y,w,h,h-10,'#f2f4f8');slab(g,x+2,y+10,w-4,h-12,'#e3e7ee',3);dot(g,x+w/2,y+h/2+6,w*.32,'#6fa8c9',2.4);},
 bed(g,x,y,w,h,c){box(g,x,y,w,h,8,'#8a5a32');slab(g,x+3,y+4,w-6,16,'#ffffff',5);slab(g,x+2,y+18,w-4,h-26,c||'#4f81bd',4);},
 crate(g,x,y,w,h){box(g,x,y,w,h,12,'#c08a52');g.strokeStyle='rgba(70,40,15,.6)';g.lineWidth=2;g.strokeRect(x+5,y+4,w-10,h-20);},
 rack(g,x,y,w,h){g.strokeStyle='#c9cdd6';g.lineWidth=4;g.beginPath();g.moveTo(x,y+4);g.lineTo(x+w,y+4);g.stroke();for(let a=x+5,i=0;a<x+w-10;a+=14,i++){slab(g,a,y+5,12,h-8-(i%3)*3,[...C5,'#8064a2'][(i*3+x)%6|0],3,1.8);}},
 stove(g,x,y,w,h){box(g,x,y,w,h,14,'#9aa3b5');for(let a=x+13;a<x+w-6;a+=22){dot(g,a,y+9,7,'#2a2440',1.6);dot(g,a,y+9,3,'#ff6b3d');}},
 none(){}};
/* ---------- the front of a shop: flat roof, brick wall, sign, awning, big windows ---------- */
function front(g,r){
 const{x,y,w,h}=r,L=r.look,fh=L.fh||100,fy=y+h-fh,wc=r.wallCol,rc=r.roofCol,R=seeded(x*3+y),gl=gloomAt(x,y);
 g.fillStyle=darker(rc,.2);g.fillRect(x-4,y-2,w+8,h-fh+6);g.fillStyle=rc;g.fillRect(x+7,y+8,w-14,h-fh-14);
 g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x+7,y+8,w-14,5);g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x-4,y-2,w+8,h-fh+6);
 for(let i=0;i<w/110;i++){const a=x+20+i*100+R()*30,b=y+18+R()*Math.max(1,h-fh-58);if(a>x+w-50)break;if((i+x)%3<1){dot(g,a+16,b+12,12,'#8f899c',2.4);dot(g,a+16,b+8,11,'#c9c4d4',2.2);}else{slab(g,a,b,36,24,'#c9c4d4',3,2.2);g.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<3;k++)g.fillRect(a+5,b+5+k*6,26,2.5);}}
 if(L.top)L.top(g,x,y,w,h-fh);
 g.fillStyle=wc;g.fillRect(x,fy,w,fh);
 g.strokeStyle='rgba(60,20,30,.16)';g.lineWidth=1.2;g.beginPath();for(let b=fy+8;b<y+h;b+=8){g.moveTo(x,b);g.lineTo(x+w,b);}g.stroke();
 slab(g,x-4,fy-4,w+8,10,lighter(wc,.3),2,2.4);g.fillStyle='rgba(20,5,40,.22)';g.fillRect(x,fy+7,w,5);
 const ds=r.doors.filter(d=>d.side==='s'),by=y+h-38;
 // shop windows between the doors
 const cuts=[x+8,...ds.flatMap(d=>[x+d.at-8,x+d.at+d.w+8]),x+w-8];
 for(let i=0;i<cuts.length;i+=2){const a=cuts[i],ww=cuts[i+1]-a;if(ww<26)continue;const n=Math.max(1,Math.round(ww/75));for(let k=0;k<n;k++){const p=a+k*ww/n+3,q=ww/n-6,lit=R()>gl*.7;slab(g,p,by,q,31,lit?'#ffdf8a':'#3b3a5c',2,2.6);
   if(lit)for(let m=p+9;m<p+q-5;m+=12){const z=8+R()*9;g.fillStyle=(L.goods||C5)[Math.floor(R()*(L.goods||C5).length)];g.fillRect(m,by+30-z,8,z);}
   g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2.5;g.beginPath();g.moveTo(p+5,by+24);g.lineTo(p+q*.35,by+4);g.stroke();
   if(!lit&&R()<.5){g.save();g.translate(p+q/2,by+15);g.rotate(R()*.4-.2);slab(g,-q/2-2,-5,q+4,10,'#a8743f',1,2);g.restore();}}}
 for(const d of ds){slab(g,x+d.at-4,by-8,d.w+8,46,lighter(wc,.35),2,2.4);g.fillStyle='#1c1230';g.fillRect(x+d.at+2,by-3,d.w-4,41);g.fillStyle='rgba(255,214,107,.28)';g.fillRect(x+d.at+6,by+2,d.w-12,36);}
 if(L.awn){const n=Math.round((w-8)/18),s=(w-8)/n;for(let k=0;k<n;k++){g.fillStyle=k%2?L.awn[1]:L.awn[0];const a=x+4+k*s;g.beginPath();g.moveTo(a,by-20);g.lineTo(a+s,by-20);g.lineTo(a+s,by-4);g.arc(a+s/2,by-4,s/2,0,Math.PI);g.closePath();g.fill();}g.fillStyle='rgba(20,5,40,.2)';g.fillRect(x+4,by-8,w-8,4);g.lineWidth=2.4;g.strokeStyle=OUT;g.strokeRect(x+4,by-21,w-8,17);}
 if(L.deco)L.deco(g,x,y,w,h,fy);
 // the Gloom is moving in from the northeast
 for(let i=0;i<Math.round((gl-.25)*7);i++){const a=x+R()*w,s=R()<.5?-1:1;gVine(g,[[a,y+4],[a+s*14,y+(h-fh)*.4],[a-s*8,fy],[a+s*16,fy+24],[a+s*4,fy+50+R()*30]].map(p=>[clamp(p[0],x-4,x+w+4),p[1]]),5+R()*3,i*17+x);}
 // the sign board
 g.font='900 18px Nunito,sans-serif';const tw=Math.min(w-14,g.measureText(r.name).width+30),sx=x+(L.sx||w/2);slab(g,sx-tw/2,fy+12,tw,27,r.signCol||'#2a1f45',5,2.6);gText(g,r.name,sx,fy+32,18,r.neon||'#ffe9a8','900 ');
 g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x,fy,w,fh);
}
// neon letters that shine at night, and flicker where the Gloom is strong
function neonSign(r,cx,cy,txt,col,bad){
 live({x:cx,y:cy,w:r.w+60,h:90,z:'glow',draw(g){
  const d=darkness();if(d<.05||r.al<.05)return;const f=bad?(Math.sin(T*31+cx)*Math.sin(T*3.7+cx)>.45?.15:1):1;g.globalAlpha=Math.min(1,d*1.4)*r.al*f;
  g.font='900 18px Nunito,sans-serif';g.textAlign='center';g.lineJoin='round';const tw=Math.min(r.w-14,g.measureText(txt).width+30);
  g.strokeStyle=col;for(const[l,a]of[[16,.13],[8,.3],[3,1]]){g.globalAlpha=Math.min(1,d*1.4)*r.al*f*a;g.lineWidth=l;rr(g,cx-tw/2,cy-20,tw,27,5);g.stroke();if(l>3){g.strokeText(txt,cx,cy);}}
  g.globalAlpha=Math.min(1,d*1.4)*r.al*f;g.fillStyle='#fff';g.fillText(txt,cx,cy);}});
}
/* shop({x,y,w,h,name,door,neon,awn,walls,roof,floorCol,items,draw}): a room with a front, furniture and night lights.
   items: [kind, x, y, w, h, color], measured from the room's corner */
function shop(o){
 const items=o.items||[];
 const r=room({x:o.x,y:o.y,w:o.w,h:o.h,name:o.name,neon:o.neon,signCol:o.signCol,look:o,wallCol:o.walls||'#e9dcc0',roofCol:o.roof||'#7a6f8f',floorCol:o.floorCol||'#b98a55',plain:!!o.tile,
  doors:(o.doors||[[o.door??o.w/2-31,62]]).map(d=>Array.isArray(d)?{side:'s',at:d[0],w:d[1]}:d),
  roof:g=>(o.roofArt||front)(g,r),
  floor(g){
   if(o.tile){for(let b=0,j=0;b<o.h;b+=24,j++)for(let a=0,i=0;a<o.w;a+=24,i++)if((i+j)%2){g.fillStyle=o.tile;g.fillRect(o.x+a,o.y+49+b,24,24);}}
   if(o.rug){slab(g,o.x+o.rug[0],o.y+o.rug[1],o.rug[2],o.rug[3],o.rug[4],8,2);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;g.strokeRect(o.x+o.rug[0]+7,o.y+o.rug[1]+7,o.rug[2]-14,o.rug[3]-14);}
   for(const[k,a,b,w,h,c]of items)FURN[k](g,o.x+a,o.y+b,w,h,c);
   if(o.draw){g.save();g.translate(o.x,o.y);o.draw(g);g.restore();}}});
 for(const[k,a,b,w,h]of items)if(k!=='none')wall(o.x+a,o.y+b,w,h,'room');
 const fh=o.fh||100;if(o.neon)neonSign(r,o.x+(o.sx||o.w/2),o.y+o.h-fh+32,o.name,o.neon,gloomAt(o.x,o.y)>.4);
 light(o.x+o.w/2,o.y+o.h-6,Math.min(170,o.w*.55),.85,o.neon||'#ffd66b');
 return r;
}
/* ---------- small street things ---------- */
function lamp(x,y){
 prop({x,y,w:44,h:112,r:7,key:'dt lamp',fade:false,paint(g){gShadow(g,5,3,15,5);slab(g,-7,-10,14,12,'#3d3a55',3,2);g.fillStyle=OUT;g.fillRect(-4,-92,8,84);g.fillStyle='#5c5878';g.fillRect(-2,-92,4,84);slab(g,-12,-108,24,20,'#ffe9a8',6,2.4);slab(g,-14,-111,28,6,'#3d3a55',3,2);}});
 light(x,y-60,118,.85,'#ffcf7a');
}
const bench=(x,y)=>prop({x,y,w:74,h:32,key:'dt bench',box:[-30,-18,60,18],paint(g){gShadow(g,3,2,34,6);slab(g,-32,-28,64,12,'#a8743f',3);slab(g,-34,-14,68,10,'#c08a52',3);g.fillStyle='#3d3a55';g.fillRect(-28,-4,5,8);g.fillRect(23,-4,5,8);}});
const planter=(x,y)=>prop({x,y,w:62,h:44,key:'dt planter',box:[-25,-20,50,20],paint(g){gShadow(g,4,2,28,6);for(let i=0;i<9;i++)dot(g,-20+i*5,-22-(i%3)*5,7,i%2?'#357532':'#55a047');for(let i=0;i<7;i++)dot(g,-19+i*6.4,-26-(i%2)*7,3.6,['#ff9ad1','#ffcf3b','#ff7a5a'][i%3],1.2);slab(g,-26,-18,52,18,'#b5643a',3,2.4);}});
const trash=(x,y)=>prop({x,y,w:36,h:40,key:'dt trash',r:11,ry:6,paint(g){gShadow(g,3,0,14,5);slab(g,-11,-26,22,26,'#4c7a5a',4,2.4);slab(g,-13,-31,26,8,'#3b6147',3,2.2);}});
const mailbox=(x,y)=>prop({x,y,w:36,h:46,key:'dt mail',r:11,ry:5,paint(g){gShadow(g,3,0,14,5);slab(g,-12,-36,24,34,'#2e6bff',7,2.4);g.fillStyle='#17338a';g.fillRect(-8,-28,16,4);gText(g,'MAIL',0,-12,8,'#fff','900 ');}});
const streetSign=(x,y,t)=>prop({x,y,w:120,h:66,r:6,fade:false,paint(g){g.fillStyle=OUT;g.fillRect(-3,-50,6,50);slab(g,-56,-62,112,18,'#2b9a6e',3,2.2);gText(g,t,0,-49,12,'#fff','900 ');}});
const dumpster=(x,y)=>prop({x,y,w:90,h:50,key:'dt dumpster',box:[-38,-30,76,30],paint(g){gShadow(g,5,2,42,7);slab(g,-39,-30,78,30,'#3f7a5a',3,2.6);slab(g,-41,-42,82,14,'#4f9a70',3,2.6);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(-36,-39,70,3);gText(g,'STINKY',0,-10,13,'#cfeeda','900 ');}});
const poster=(x,y,name)=>{prop({x,y,w:50,h:62,r:7,fade:false,key:'dt poster '+name,paint(g){g.fillStyle=OUT;g.fillRect(-3,-30,6,32);slab(g,-20,-58,40,44,'#fff6dc',2,2.2);gText(g,'LOST CAT',0,-48,7.6,'#c0392b','900 ');dot(g,0,-32,name==='Momo'?10:7,name==='Momo'?'#8b6a45':'#9a7650',1.8);for(const s of[-1,1]){g.beginPath();g.moveTo(s*7,-38);g.lineTo(s*6,-45);g.lineTo(s*2,-40);g.closePath();gInk(g,'#8b6a45',1.5);dot(g,s*3,-33,1.2,OUT);}gText(g,name.toUpperCase(),0,-17,7.6,OUT,'900 ');}});};
let maples=0;const tree=(x,y)=>grove({x,y,w:0,h:0,n:1,kinds:['dt maple'],size:[29,29],gap:-20,seed:700+maples++});
treeKind('dt maple',96,116,(g,i)=>{ // a small maple in fall colors
 const c=['#e0702c','#d9a02c','#c9432e'][i];gShadow(g,5,0,30,9);slab(g,-6,-44,12,46,'#6b4a2e',3,2.4);
 const L=[[0,-72,30],[-20,-58,20],[21,-58,20],[-13,-88,19],[15,-86,18]];g.fillStyle=OUT;for(const[a,b,r]of L)dot(g,a,b,r+2.5,OUT);for(const[a,b,r]of L)dot(g,a,b,r,darker(c,.22));for(const[a,b,r]of L)dot(g,a-r*.13,b-r*.16,r*.82,c);for(const[a,b,r]of L)dot(g,a-r*.3,b-r*.36,r*.42,lighter(c,.3));
},.3);
// a note one of the other kids left: orange tape and paper on a post
function note(x,y,who,text,indoors){
 const art=(g,a,b)=>{g.save();g.translate(a,b);g.rotate(-.08);slab(g,-10,-12,20,24,'#fffbe0',1,2);g.strokeStyle='#8f899c';g.lineWidth=1.3;for(let k=0;k<4;k++){g.beginPath();g.moveTo(-6,-6+k*5);g.lineTo(6,-6+k*5);g.stroke();}g.fillStyle='#ff8a3d';g.fillRect(-13,-14,26,5);g.restore();};
 if(indoors)paint('object',x-20,y-20,40,40,g=>art(g,x,y));
 else prop({x,y,w:40,h:54,r:6,fade:false,key:'dt note',paint(g){g.fillStyle=OUT;g.fillRect(-3,-32,6,34);art(g,0,-36);}});
 thing({x,y,verb:'Read',title:'Note from '+who,text,up:indoors?26:58});
}
// music or steam: little things that float up from a spot
function rise(x,y,z,what,on){live({x,y:y-40,w:80,h:140,z,draw(g){if(on&&!on())return;for(let i=0;i<3;i++){const q=(T*.32+i/3)%1;g.globalAlpha=Math.sin(q*3.14)*.8;const a=x+Math.sin(q*7+i*2)*10,b=y-q*64;if(what==='note'){g.font='900 20px Nunito,sans-serif';g.fillStyle=C5[i];g.strokeStyle=OUT;g.lineWidth=3;g.strokeText('♪',a,b);g.fillText('♪',a,b);}else circle(a,b,5+q*10,'rgba(235,230,245,.6)');}g.globalAlpha=1;}});}

/* ================================================================
   PAVING for every block
   ================================================================ */
pave(5354,2724,682,662,'#b9aebf',34);pave(6154,2724,1282,662,'#c4b3a6',34);pave(7554,2724,712,662,'#a79fb6',34);
pave(5354,3880,682,266,'#c4b3a6',34);pave(7554,3514,712,632,'#cdc3b2',42);
pave(6154,3514,1282,632,'#d3c2a4',40);
// the back lanes are cobbled, with string lights overhead
for(const[x,w]of[[5354,682],[6154,1282],[7554,712]]){
 paint('floor',x,3012,w,136,g=>{const R=seeded(x);g.fillStyle='#8d7f8f';g.fillRect(x,3012,w,136);for(let b=0;b<8;b++)for(let a=0;a<w-8;a+=19){rr(g,x+a+(b%2)*9,3014+b*17,16,14,5);g.fillStyle=['#a596a3','#9a8b99','#b3a4ad'][Math.floor(R()*3)];g.fill();}});
 for(let a=x+20;a<x+w-120;a+=210){const y=3030;
  live({x:a+90,y:y+20,w:200,h:80,z:'over',draw(g){g.strokeStyle=OUT;g.lineWidth=2;g.beginPath();g.moveTo(a,y);g.quadraticCurveTo(a+90,y+50,a+180,y);g.stroke();for(let i=1;i<8;i++){const q=i/8;dot(g,a+180*q,y+4+100*q*(1-q),3.6,C5[i%5]);}}});
  live({x:a+90,y:y+20,w:200,h:80,z:'glow',draw(g){if(!night())return;for(let i=1;i<8;i++){const q=i/8;g.globalAlpha=.3;dot(g,a+180*q,y+4+100*q*(1-q),10,C5[i%5]);g.globalAlpha=1;dot(g,a+180*q,y+4+100*q*(1-q),3.4,'#fffbe0');}}});
  light(a+90,y+40,110,.6);}
}

/* ================================================================
   MAIN STREET SHOPS (their doors face Main Street)
   ================================================================ */
// 1. the diner: everyone left in the middle of breakfast
shop({x:5366,y:3150,w:290,h:220,name:'SYRUP CITY DINER',neon:'#ff6fae',awn:['#e84a4a','#fff'],walls:'#bfe3e8',roof:'#6f8f9f',floorCol:'#f4f0e6',tile:'#8fd0d8',signCol:'#7a1f45',
 items:[['counter',20,56,170,34,'#e84a4a'],['stove',214,50,56,34],['booth',24,140,82,40],['booth',192,140,78,40]],
 draw(g){for(let i=0;i<5;i++)dot(g,38+i*34,103,8,'#ffcf3b',2);for(const[a,b,n]of[[50,68,3],[95,66,6],[150,69,1],[64,158,4],[232,158,2]]){g.beginPath();g.ellipse(a,b,13,8,0,0,6.283);gInk(g,'#fff',1.8);for(let k=0;k<n;k++){g.beginPath();g.ellipse(a,b-2-k*3,9,5,0,0,6.283);gInk(g,'#e0a04c',1.4);}g.fillStyle='#fff27a';g.fillRect(a-3,b-6-n*3,6,4);}}});
sight(5512,3400,70,'Syrup City Diner','The pancakes are still warm. How?!');
rise(5461,3206,'sort','steam');
thing({x:5461,y:3255,verb:'Look',title:'A tower of pancakes',text:['Six pancakes, one bite gone. A note says: "Back in 5 minutes!" That was days ago.','You sniff the syrup. It sniffs back. Better leave it.','The menu: PANCAKES. ALSO PANCAKES. SOUP (it is pancakes).'],act(){float(5461,3190,'sniff sniff','#fff',1.6);}});
// 2. the arcade: the machines wake up when you play them
const cabs=[[24,'#8064a2'],[62,'#e84a4a'],[100,'#2b9a6e'],[196,'#d38b3a'],[234,'#4f81bd']],lit=[0,1,0,0,0];let score=120;
shop({x:5730,y:3150,w:296,h:220,name:'BLEEP BLOOP ARCADE',neon:'#4ff2ff',walls:'#5a4a8a',roof:'#443a66',floorCol:'#2a2150',tile:'#3a2f6b',signCol:'#1b1440',awn:['#2a1f45','#b06bff'],
 items:[...cabs.map(c=>['cab',c[0],52,32,48,c[1]]),['counter',216,150,62,32,'#b06bff'],['cab',30,150,34,46,'#c0407a'],['cab',70,150,34,46,'#3a9aa0']],
 draw(g){const R=seeded(9);for(let i=0;i<50;i++){g.fillStyle=C5[i%5];g.fillRect(22+R()*250,104+R()*92,3,3);}gText(g,'PRIZES',247,170,11,'#fff','900 ');}});
live({x:5878,y:3215,w:300,h:60,z:'under',draw(g){cabs.forEach((c,i)=>{const x=5730+c[0]+4,y=3206;if(!lit[i]){g.fillStyle='rgba(120,160,255,'+(.12+.1*Math.sin(T*5+i))+')';g.fillRect(x+1,y+1,22,13);return;}
  g.fillStyle=['#123','#301','#031','#320','#113'][i];g.fillRect(x,y,24,15);g.fillStyle=C5[i];const q=(T*(1+i*.3))%1;g.fillRect(x+2+q*18,y+3+Math.abs(Math.sin(T*4+i))*7,4,4);g.fillStyle='#fff';g.fillRect(x+10+Math.sin(T*3+i)*8,y+12,6,2);for(let k=0;k<4;k++)if((Math.floor(T*2)+k)%5)g.fillRect(x+2+k*6,y+1,3,2);});}});
sight(5878,3340,70,'Bleep Bloop Arcade','Insert coin. Insert snack. Insert nap.');
cabs.forEach((c,i)=>{if(i%2===0||i===1)thing({x:5746+c[0],y:3264,r:34,verb:'Play',title:['GOO INVADERS','DUCK DUCK LOOSE','LAVA PLUMBER 9','','TOAST RACER'][i],act(o){lit[i]=1;score+=70+i*35;float(o.x,3190,'SCORE '+score,C5[i],2);poof(o.x,3212,C5[i],8);},text:['You win a free game! You lose the free game.','High scores: 1. JUN  2. JUN  3. JUN  4. dev (cried)','The machine says: YOU ARE THE BEST PLAYER HERE. You are the only player here.']});});
light(5860,3230,120,.7,'#7a5cff');
// 3. the movie theater
let film=0,filmT=0;const FILMS=['THE BLOB WHO LOVED ME','PIGEON COP 3','SOCKS: THE MOVIE'];
shop({x:6166,y:3130,w:380,h:240,name:'THE GRAND MAPLE',neon:'#ffcf3b',walls:'#a3333d',roof:'#5b3a4a',floorCol:'#6b2436',signCol:'#3a0f1c',fh:118,door:159,goods:['#ffcf3b','#fff'],
 items:[['seats',28,112,120,24],['seats',232,112,120,24],['seats',28,150,96,24],['counter',262,156,96,30,'#e84a4a']],
 draw(g){slab(g,64,44,252,48,'#fff',2,3);slab(g,28,24,24,72,'#c0304a',2);slab(g,328,24,24,72,'#c0304a',2);for(let i=0;i<8;i++)dot(g,276+(i%4)*8,160-(i>>2)*6,5,'#fff6c8',1.2);gText(g,'POPCORN',312,180,11,'#fff','900 ');},
 deco(g,x,y,w,h,fy){slab(g,x+70,fy+46,w-140,32,'#fff6dc',3,3);gText(g,'NOW SHOWING: SOCKS',x+w/2,fy+67,16,'#2a1a10','900 ');for(let i=0;i<14;i++)dot(g,x+78+i*17.2,fy+82,3.4,i%2?'#ffcf3b':'#fff',1.2);}});
live({x:6356,y:3198,w:260,h:60,z:'under',update(dt){filmT+=dt;},draw(g){ // the movie on the screen
 g.save();g.beginPath();g.rect(6232,3176,248,44);g.clip();g.fillStyle=['#7fd0a0','#8fb8e8','#e8c88f'][film];g.fillRect(6232,3176,248,44);const x=6232+(filmT*40)%300-20;
 if(film===0){circle(x,3206,14+Math.sin(T*6)*2,'#b06bff');circle(x+4,3202,3,'#fff');heart(x+26,3188+Math.sin(T*3)*3,10,'#ff4d6d');}
 else if(film===1){for(let i=0;i<4;i++)circle(6250+i*60,3184,8,'#fff');oval(x,3206,11,7,'#7a8098');circle(x+9,3198,5,'#7a8098');g.fillStyle='#2e6bff';g.fillRect(x+4,3191,10,4);}
 else for(let i=0;i<3;i++){const b=3200+Math.abs(Math.sin(T*4+i))*-9;g.fillStyle=C5[i];g.fillRect(x-i*34,b,9,16);g.fillRect(x-i*34,b+11,16,7);}
 g.fillStyle='rgba(255,255,255,'+(.06+.06*Math.sin(T*23))+')';g.fillRect(6232,3176,248,44);g.restore();}});
light(6356,3210,150,.8,'#cfe0ff');
sight(6356,3400,75,'The Grand Maple','The movie never stopped. Nobody told it.');
thing({x:6356,y:3310,verb:'Next film',title:'The projector',act(){film=(film+1)%3;filmT=0;float(6356,3170,FILMS[film],'#fff',2.4);},text:['It clicks over to the next movie. You are the whole audience. Best seat in the house.','A ticket stub on the floor says: ADMIT ONE. (That is you.)']});
// 4. the bakery
shop({x:6620,y:3150,w:230,h:220,name:'BUNS OF GLORY',neon:'#ffb27a',awn:['#ffb27a','#fff6dc'],walls:'#f2d9d0',roof:'#a87a5a',goods:['#e0a04c','#c9803a','#ff9ad1'],
 items:[['glass',22,104,126,34,'#f7e3c2'],['shelf',20,50,96,34],['stove',150,50,56,36]],
 draw(g){for(let i=0;i<3;i++)dot(g,48+i*36,110,9,['#ff9ad1','#e0a04c','#7a4f2e'][i],2);slab(g,168,140,40,34,'#fff',6);dot(g,188,152,12,'#ff9ad1',2);gText(g,'GRAMPS 104',188,170,6.5,OUT);}});
thing({x:6705,y:3306,title:'The donut case',text:['One donut left. It has a flag in it: "PROPERTY OF DEV." There is already a bite in the flag.','The bread is so hard you could build a house with it. A small, crunchy house.']});
// 5. the record shop: one tune drifts out onto the street
let song=0;const SONGS=['Polka for Two Left Feet','The Slow Shambler Shuffle','(I Forgot My) Lunch Blues'];
shop({x:6862,y:3150,w:230,h:220,name:'SPIN CYCLE',neon:'#c78bff',awn:['#8064a2','#ffcf3b'],walls:'#c9b6e4',roof:'#5f5578',goods:['#1d1a26','#ff9ad1','#ffcf3b'],
 items:[['rack',24,54,90,30],['shelf',134,50,74,34,'#6b4a2e'],['counter',24,110,70,34,'#8064a2'],['rack',134,112,72,30]],
 draw(g){slab(g,40,112,36,16,'#3b2a1e',2);}});
live({x:6920,y:3270,w:60,h:40,z:'under',draw(g){g.save();g.translate(6920,3268);g.scale(1,.6);g.rotate(T*2.6);circle(0,0,13,'#1d1a26');circle(0,0,5,C5[song]);g.fillStyle='#fff';g.fillRect(6,-1,5,1.6);g.restore();}});
rise(7056,3380,'over','note');rise(6920,3262,'sort','note');
thing({x:6920,y:3308,verb:'Flip record',title:'Now playing',act(){song=(song+1)%3;float(6920,3236,'♪ '+SONGS[song]+' ♪',C5[song],3);},text:['The needle drops. Your foot starts tapping. You did not give it permission.','Side B is just 20 minutes of a goat.']});
// 6. the toy store, with a train going around the floor
shop({x:7156,y:3150,w:270,h:220,name:'TOY BOX',neon:'#7dff9b',awn:['#4fc1ff','#ffcf3b'],walls:'#ffe08a',roof:'#c0504d',floorCol:'#8fd0b0',tile:'#a5dcc0',
 items:[['shelf',20,50,104,36,'#4f81bd'],['shelf',146,50,104,36,'#c0504d'],['none',0,0,0,0]],
 draw(g){g.strokeStyle='#7a4f2e';g.lineWidth=7;g.beginPath();g.ellipse(135,136,84,30,0,0,6.283);g.stroke();g.strokeStyle='#c9cdd6';g.lineWidth=2;g.stroke();dot(g,135,134,15,'#a8743f',2.4);dot(g,135,114,11,'#a8743f',2.4);for(const s of[-1,1]){dot(g,135+s*9,105,4.5,'#a8743f',2);dot(g,135+s*4,113,1.5,OUT);}}});
solid(7291,3286,16);let choo=1;
live({x:7291,y:3286,w:220,h:100,z:'under',update(dt){choo+=((lit.toy?3.4:1)-choo)*dt;lit.a=(lit.a||0)+dt*choo;if(lit.toy>0)lit.toy-=dt;},draw(g){for(let i=0;i<4;i++){const a=(lit.a||0)-i*.3;slab(g,7291+Math.cos(a)*84-9,3284+Math.sin(a)*30-9,18,14,C5[i],3,2);}}});
thing({x:7291,y:3310,r:58,verb:'Faster',title:'The toy train',act(){lit.toy=4;float(7291,3230,'choo choo CHOO!','#fff',2);},text:['The train goes much too fast. The bear in the middle looks worried.','The teddy bear has a badge: SECURITY.']});
// 7. the fire station with a truck, a pole, and an alarm
let alarm=0;
shop({x:7566,y:3110,w:390,h:260,name:'MAPLEWOOD FIRE DEPT',neon:'#ff6b4a',walls:'#b5523f',roof:'#6f6a78',floorCol:'#a7a3b3',tile:'#9b97a8',doors:[[40,130],[280,62]],signCol:'#fff6dc',fh:112,goods:['#e84a4a'],
 items:[['none',0,0,0,0],['shelf',290,52,76,34,'#c0504d'],['table',300,120,60,40]],
 draw(g){ // the truck
  slab(g,46,60,170,8,'#8d8a99',2);g.fillStyle='rgba(10,0,25,.25)';g.fillRect(54,76,180,72);for(const a of[66,180])slab(g,a,136,28,14,'#1d1a26',5);slab(g,46,70,180,70,'#e0342f',8,3);slab(g,178,78,42,40,'#9fd2ee',4);slab(g,54,78,116,18,'#c9cdd6',3);g.strokeStyle='#6b6880';g.lineWidth=2;for(let a=62;a<166;a+=12){g.beginPath();g.moveTo(a,78);g.lineTo(a,96);g.stroke();}g.fillStyle='#ffcf3b';g.fillRect(48,118,176,6);gText(g,'ENGINE No. 1 (ALSO ONLY)',112,113,8.5,'#fff','900 ');
  dot(g,258,92,16,'#2a2440',2.4);for(let i=0;i<4;i++)dot(g,318+i*12,132,6,'#fff',1.4);}});
wall(7612,3180,180,72,'room');
prop({x:7824,y:3206,w:24,h:92,r:8,fade:false,key:'dt pole',paint(g){slab(g,-4,-90,8,92,'#ffd66b',3,2.2);g.fillStyle='#fff';g.fillRect(-2,-86,2,84);}});
live({x:7702,y:3178,w:200,h:60,z:'under',update(dt){alarm-=dt;},draw(g){for(const s of[0,1]){const on=alarm>0&&Math.floor(T*6)%2===s;circle(7760+s*24,3182,on?9:5,on?(s?'#4fc1ff':'#ff4d4d'):'#7a2f3a');}}});
live({x:7702,y:3300,w:420,h:320,z:'glow',draw(g){if(alarm<=0)return;for(const s of[0,1])if(Math.floor(T*6)%2===s){g.globalAlpha=.16;circle(7760+(s?90:-90),3260,120,s?'#4fc1ff':'#ff4d4d');}g.globalAlpha=1;}});
thing({x:7660,y:3285,r:70,verb:'Press button',title:'The big red button',act(){alarm=4;shake=5;float(7702,3170,'WEEEE OOOO WEEEE OOOO','#ff8a8a',3);},text:['You pressed it. Of course you pressed it.','The lights spin. No firefighters come. A pigeon salutes.']});
thing({x:7824,y:3222,r:42,verb:'Slide',title:'The fire pole',act(){poof(P.x,P.y+8,'#ffd66b',10);float(7824,3130,'wheeeee!','#ffcf3b',1.8);},text:['There is no upstairs, so you slid down about one foot. Still counts.']});
// 8. the hardware store, where the Sledgehammer is
shop({x:8020,y:3150,w:240,h:220,name:"NUTS & BOLTS",neon:'#ffcf3b',awn:['#2b9a6e','#fff6dc'],walls:'#d8c49a',roof:'#6b6f5a',goods:['#9aa3b5','#c0504d','#8a5a32'],
 items:[['shelf',22,50,82,36],['shelf',138,50,80,36],['counter',22,122,76,32,'#8a5a32']],
 draw(g){for(let i=0;i<5;i++){g.strokeStyle='#8a5a32';g.lineWidth=4;g.beginPath();g.moveTo(148+i*14,128);g.lineTo(154+i*14,104);g.stroke();slab(g,148+i*14,98,14,8,'#9aa3b5',2,1.6);}gText(g,'YOU BREAK IT, YOU BUILT IT',122,38,10,'#3a220e','900 ');}});
CHESTS.push({x:8190,y:3300,melee:'hammer',inside:true});

/* ================================================================
   THE BACK LANES (doors face the cobbled lane behind Main Street)
   ================================================================ */
// 9. the comic shop
shop({x:5366,y:2790,w:230,h:220,name:'KAPOW COMICS',neon:'#ffcf3b',awn:['#ffcf3b','#e84a4a'],walls:'#8fb8e8',roof:'#4f5f8f',
 items:[['shelf',20,50,86,38,'#e84a4a'],['shelf',124,50,86,38,'#2e6bff'],['counter',22,118,60,34,'#ffcf3b'],['rack',126,118,80,30]],
 draw(g){slab(g,40,120,16,12,'#fff',1);}});
thing({x:5486,y:2915,verb:'Read',title:'A comic',text:['"Captain Soggy, part 1: The Damp Menace." To be continued. The next issue is missing. Every next issue is missing.','"Mega Gran vs. The Stairs." It is 200 pages long.','A sign: NO READING. The sign is also a comic.']});
// 10. the costume shop, with a mirror
let hat=-1;const HATS=['WIZARD','PIRATE','BANANA','GHOST','PICKLE'];
shop({x:5660,y:2790,w:300,h:220,name:'WHO ARE YOU? COSTUMES',neon:'#ff9ad1',awn:['#ff9ad1','#8064a2'],walls:'#e3c4de',roof:'#7a4f6f',floorCol:'#9a6f8a',
 items:[['rack',22,56,100,32],['rack',150,56,60,32],['counter',22,124,70,32,'#c78bff'],['rack',190,130,84,32]],
 draw(g){slab(g,228,44,44,62,'#d9a02c',18,2.6);slab(g,233,49,34,52,'#cfeaf7',14,2);}});
live({x:5910,y:2866,w:50,h:70,z:'under',draw(g){if(hat<0||Math.hypot(P.x-5910,P.y-2910)>80)return;const x=5910,y=2872;circle(x,y,8,ELI.skin);for(const o of[-1,1]){circle(x+o*4.6,y+2.4,.6,ELI.freckle);circle(x+o*2.8,y+3,.6,ELI.freckle);}g.fillStyle=['#6b3fd6','#1d1a26','#ffd94a','#f4f4ff','#5fbf3a'][hat];if(hat===0||hat===1){g.beginPath();g.moveTo(x-12,y-4);g.lineTo(x,y-(hat?12:20));g.lineTo(x+12,y-4);g.fill();}else{rr(g,x-9,y-14,18,26,9);g.fill();}circle(x-3,y,1.4,OUT);circle(x+3,y,1.4,OUT);}});
thing({x:5910,y:2916,r:50,verb:'Try on',title:'The magic mirror',act(){hat=(hat+1)%5;float(5910,2830,HATS[hat]+' ELI!','#ff9ad1',2.2);poof(5910,2880,'#ff9ad1',8);},text:['You look terrifying. A bit itchy, too.','The tag says: SCARES MONSTERS OR YOUR MONEY BACK. You did not pay any money.']});
// 11. the library, where the kids made their plan
shop({x:6166,y:2770,w:430,h:240,name:'PUBLIC LIBRARY',walls:'#d8cdb8',roof:'#5a7a6a',signCol:'#5b3a1e',neon:'#ffe9a8',door:184,goods:['#8a3b32','#2e5a7a','#c9965a'],rug:[150,120,130,74,'#8a2f3a'],
 items:[['shelf',22,50,110,46],['shelf',152,50,126,46],['shelf',298,50,110,46],['shelf',22,140,86,34],['table',314,134,74,46]],
 draw(g){slab(g,332,140,38,24,'#fff',1);g.strokeStyle='#e84a4a';g.lineWidth=2.4;g.beginPath();g.moveTo(337,158);g.lineTo(346,147);g.lineTo(356,154);g.lineTo(364,144);g.stroke();},
 deco(g,x,y,w,h,fy){for(const a of[14,130,284,400])slab(g,x+a,fy+8,16,92,'#fff6dc',3,2.6);}});
note(6484,2968,'Maya','THE PLAN. 1: Find a really loud radio. 2: Call the grown-ups. 3: Nap. Jun says the fix-it shop on Lantern Street has parts. Dev says he is hungry.',true);
thing({x:6381,y:2885,verb:'Shhh',title:'Overdue',text:['"How to Fold a Map." Nobody has ever folded it back.','"The Big Book of Small Noises." You turn a page. It is too loud.','Fine for late books: 10 cents, or one good apology.']});
// 12. the pet shop: the hamsters run things now
let wheel=1;
shop({x:7110,y:2790,w:310,h:220,name:'PAWS AND CLAWS',neon:'#7dff9b',awn:['#7ed957','#fff'],walls:'#cfe6b8',roof:'#6b8a5a',floorCol:'#d8b98a',
 items:[['glass',22,50,110,40,'#8fd0b0'],['counter',178,52,104,38,'#c98b4e'],['crate',26,128,44,36],['crate',236,130,46,36]],
 draw(g){slab(g,186,22,88,24,'#fff6dc',2);gText(g,'BOSS: MR. NIBBLES',230,38,9,'#3a220e','900 ');for(let i=0;i<14;i++)dot(g,90+(i*37)%130,170+(i*13)%22,2.4,'#7a5a30');}});
live({x:7265,y:2900,w:300,h:160,z:'under',update(dt){wheel+=((lit.ham>0?5:1)-wheel)*dt*2;lit.w=(lit.w||0)+dt*wheel*4;if(lit.ham>0)lit.ham-=dt;},draw(g){
 const ham=(x,y,c,d)=>{oval(x,y,8,6,OUT);oval(x,y,6.6,4.8,c);circle(x+5*d,y-3,3.4,c);circle(x+6*d,y-4,.9,OUT);circle(x+4*d,y-6.5,1.6,'#ff9ad1');};
 g.strokeStyle='#c9cdd6';g.lineWidth=3;g.beginPath();g.arc(7340,2858,16,0,6.283);g.stroke();for(let i=0;i<6;i++){const a=lit.w+i*1.047;g.beginPath();g.moveTo(7340,2858);g.lineTo(7340+Math.cos(a)*16,2858+Math.sin(a)*16);g.stroke();}ham(7340,2866+Math.sin(lit.w*3)*1.5,'#e0a868',1);
 for(let i=0;i<4;i++){const x=7200+i*30+Math.sin(T*.8+i*2)*14;ham(x,2950+((i*17)%30)+Math.abs(Math.sin(T*6+i))*-3,i%2?'#fff':'#d9925a',Math.cos(T*.8+i*2)>0?1:-1);}
 ham(7310,2848,'#c9803a',-1);slab(g,7303,2833,14,6,'#1d1a26',1,1);}});
sight(7265,3040,65,'Paws and Claws','Under new management. Very small management.');
thing({x:7315,y:2912,verb:'Clap',title:'Hamster boss',act(){lit.ham=3;float(7340,2830,'SQUEAK SQUEAK SQUEAK','#fff',2);},text:['The hamsters cheer. You have been given a job. You start Monday.','Mr. Nibbles slides you a sunflower seed. It is your paycheck.','STAFF RULES: 1. Run on wheel. 2. Nap. 3. Run on wheel.']});
// 13. the laundromat: one machine is still going
const tub=[0,0,1,0];
shop({x:7566,y:2790,w:300,h:220,name:'SUDS LAUNDROMAT',neon:'#4fc1ff',awn:['#4fc1ff','#fff'],walls:'#cfe9f2',roof:'#5f7f8f',floorCol:'#e9eef5',tile:'#cfe0ea',
 items:[...[24,66,108,150].map(a=>['washer',a,50,38,46]),['washer',222,50,42,46],['table',44,132,90,36,'#fff'],['seats',200,140,72,26,'#ffcf3b']],
 draw(g){for(let i=0;i<9;i++)dot(g,64+(i%5)*13,146-(i>4?7:0),7,C5[i%5],1.6);gText(g,'SOCKS: LONELY ONES',150,40,10,'#2b3a6b','900 ');}});
live({x:7680,y:2866,w:200,h:60,z:'under',draw(g){tub.forEach((on,i)=>{if(!on)return;const x=7609+i*42+Math.sin(T*40)*.8,y=2870;circle(x,y,11,'#a9e2f7');for(let k=0;k<3;k++){const a=T*5+k*2.1;circle(x+Math.cos(a)*6,y+Math.sin(a)*6,3.4,C5[k]);}circle(x-4,y-4,2,'#fff');});}});
thing({x:7672,y:2908,r:70,verb:'Wash',title:'Machine 3',act(){const i=tub.indexOf(0);if(i>=0)tub[i]=1;else tub.fill(0).splice(2,1,1);float(7672,2834,'glug glug glug','#4fc1ff',2);},text:['It has been washing the same sock for days. That is one clean sock.','You start another one. It feels like company.','LOST: one sock. FOUND: 41 socks.']});
// 14. the fix-it radio shop, where Jun started on the antenna
shop({x:7960,y:2790,w:290,h:220,name:'FIX-IT RADIO',neon:'#ff8a3d',awn:['#d38b3a','#3d3a55'],walls:'#c9b08a',roof:'#5a4f6f',goods:['#8a5a32','#9aa3b5'],
 items:[['shelf',22,50,100,38],['counter',146,54,118,36,'#8a5a32'],['crate',26,130,44,36],['table',196,132,64,38,'#a8743f']],
 draw(g){for(let i=0;i<4;i++){slab(g,152+i*27,56,22,15,C5[i],3,1.8);dot(g,158+i*27,64,4,'#2a2440');}g.strokeStyle='#ff8a3d';g.lineWidth=3;g.beginPath();g.moveTo(222,148);g.bezierCurveTo(180,190,140,120,100,186);g.stroke();},
 top(g,x,y,w){g.strokeStyle=OUT;g.lineWidth=6;g.beginPath();g.moveTo(x+w-50,y+84);g.lineTo(x+w-50,y+14);g.stroke();g.strokeStyle='#ff8a3d';g.lineWidth=3;g.stroke();for(const[b,l]of[[18,30],[32,22],[46,14]]){g.beginPath();g.moveTo(x+w-50-l,y+b);g.lineTo(x+w-50+l,y+b);g.stroke();}}});
note(8188,2938,'Jun','I built an antenna! It picked up a voice, then a LOT of polka. It has to go higher. Way, way higher. I borrowed the ladder. And a toaster.',true);
let dial=0;thing({x:8045,y:2914,verb:'Turn dial',title:'A loud old radio',act(){dial=2.5;float(8130,2834,'kssshhhh','#ff8a3d',2);},text:['"...kssh... everyone is safe... kssh... if you can hear this... kssh... polka hour is next..."','"...kssh... stay away from the northeast... kssh... nice weather otherwise..."']});
live({x:8140,y:2850,w:140,h:40,z:'under',update(dt){dial-=dt;},draw(g){if(dial<=0)return;g.strokeStyle='#7dff9b';g.lineWidth=2;g.beginPath();for(let i=0;i<24;i++)g.lineTo(8110+i*4.4,2832+Math.sin(T*30+i*1.3)*6);g.stroke();}});
// a brick wall with a secret mural, behind the shops
wall(6690,2790,330,220);
paint('object',6680,2770,360,260,g=>{
 const x=6690,y=2790;g.fillStyle='rgba(10,0,25,.3)';g.fillRect(x+12,y+14,330,220);g.fillStyle='#5b4f63';g.fillRect(x,y,330,88);g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x,y,330,88);for(let i=0;i<3;i++)slab(g,x+30+i*100,y+26,44,32,'#c9c4d4',3);
 g.save();g.beginPath();g.rect(x,y+88,330,132);g.clip();const s=g.createLinearGradient(0,y+88,0,y+220);s.addColorStop(0,'#7a4fd0');s.addColorStop(.5,'#ff8a5a');s.addColorStop(1,'#ffd66b');g.fillStyle=s;g.fillRect(x,y+88,330,132);
 dot(g,x+250,y+130,28,'#fff27a');for(let i=0;i<9;i++){g.fillStyle=['#c0504d','#4f81bd','#9bbb59'][i%3];const h=24+(i*17)%30;g.fillRect(x+i*38,y+196-h,32,h);g.beginPath();g.moveTo(x+i*38-3,y+196-h);g.lineTo(x+i*38+16,y+178-h);g.lineTo(x+i*38+35,y+196-h);g.fill();}
 g.fillStyle='#4fa04a';g.fillRect(x,y+194,330,30);
 // three kids painted hand in hand, and a white outline for one more
 [['#ff9ad1','#5b3a1e'],['#4fc1ff','#1d1a26'],['#7ed957','#c9803a']].forEach(([c,h],i)=>{const a=x+70+i*42,b=y+186;slab(g,a-9,b-6,18,24,c,6,2.4);dot(g,a,b-16,11,'#f6c9a0',2.4);g.fillStyle=h;g.beginPath();g.arc(a,b-18,11,3.1,6.3);g.fill();dot(g,a-3,b-14,1.5,OUT);dot(g,a+3,b-14,1.5,OUT);});
 g.setLineDash([5,4]);g.strokeStyle='#fff';g.lineWidth=2.6;rr(g,x+187,y+180,18,24,6);g.stroke();g.beginPath();g.arc(x+196,y+170,11,0,6.283);g.stroke();g.setLineDash([]);gText(g,'YOU?',x+196,y+152,13,'#fff','900 ');
 g.restore();sprayText(g,'WE ARE STILL HERE',x+165,y+116,'#fff',27,-.02);g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x,y+88,330,132);
 for(let i=0;i<5;i++){slab(g,x+262+i*12,y+212,8,12,C5[i],2,1.6);}});
sight(6850,3050,75,'The Secret Mural','There is a spot saved for one more.');
thing({x:6886,y:3034,title:'The mural',text:['The paint is still a little sticky. Three kids, holding hands. The fourth one is just an outline. It is about your size.']});
think(6583,3260,60,'Ooh. An alley. Good or bad?');
CHESTS.push({x:6850,y:2752,goo:50});dumpster(6640,2776);dumpster(5990,3130);dumpster(7913,2830);dumpster(5628,2830);trash(7080,3000);

/* ================================================================
   MAIN SQUARE
   ================================================================ */
paint('floor',6880,3820,320,300,g=>{for(const[r,c]of[[140,'#b99f7a'],[124,'#e4d6b8'],[96,'#b99f7a']]){g.beginPath();g.ellipse(7035,3975,r,r*.86,0,0,6.283);g.fillStyle=c;g.fill();}});
// the clock tower: stopped at the minute the Rift opened. You can still ring it.
const TW={x:6560,y:4030};let bong=0;
const tower=prop({x:TW.x,y:TW.y,w:240,h:560,down:20,box:[-72,-84,144,84],paint(g){
 gShadow(g,22,0,96,18);slab(g,-84,-34,168,36,'#8f899c',3,3);slab(g,-76,-62,152,30,'#a59fb2',3,3);
 slab(g,-62,-420,124,360,'#c9a27a',2,3.4);g.fillStyle='rgba(60,20,40,.2)';g.fillRect(28,-418,32,356);
 g.strokeStyle='rgba(90,45,30,.3)';g.lineWidth=1.4;for(let b=-410;b<-64;b+=13)for(let a=-60+((b/13)%2?0:13);a<60;a+=26){g.strokeRect(a,b,26,13);}
 for(const s of[-1,1])slab(g,s*62-9,-424,18,364,'#e4d6b8',2,2.8);
 slab(g,-22,-118,44,58,'#5b3a1e',20,3);dot(g,12,-86,3,'#ffcf3b');for(const b of[-160,-206]){slab(g,-13,b-14,26,34,'#ffd66b',12,2.8);g.fillStyle=OUT;g.fillRect(-1,b-14,2.5,34);}
 slab(g,-76,-244,152,14,'#e4d6b8',3,3);
 dot(g,0,-300,52,'#e4d6b8',3.4);dot(g,0,-300,43,'#fffbe8',3);for(let i=0;i<12;i++){const a=i*.5236;g.save();g.translate(Math.cos(a)*36,-300+Math.sin(a)*36);g.rotate(a);g.fillStyle=OUT;g.fillRect(-4,-1.5,i%3?6:9,3);g.restore();}
 slab(g,-78,-372,156,14,'#e4d6b8',3,3);
 g.fillStyle='#2a1f45';g.beginPath();g.moveTo(-44,-372);g.lineTo(-44,-410);g.arc(0,-410,44,Math.PI,0);g.lineTo(44,-372);g.closePath();gInk(g,'#2a1f45',3);
 slab(g,-84,-466,168,14,'#e4d6b8',3,3);g.beginPath();g.moveTo(-80,-466);g.quadraticCurveTo(-26,-484,0,-552);g.quadraticCurveTo(26,-484,80,-466);g.closePath();gInk(g,'#4f9a8a',3.4);g.beginPath();g.moveTo(0,-552);g.quadraticCurveTo(26,-484,80,-466);g.lineTo(30,-466);g.closePath();g.fillStyle='rgba(20,5,60,.25)';g.fill();dot(g,0,-550,7,'#ffcf3b',2.4);
 gVine(g,[[60,-60],[48,-110],[66,-170],[44,-226],[62,-280]],7,31);}});
live({x:TW.x,y:TW.y-330,w:200,h:260,z:'sort',sortY:TW.y+.1,update(dt){bong-=dt;},draw(g){
 g.globalAlpha=tower.al??1;g.translate(TW.x,TW.y);const s=bong>0?Math.sin(bong*7)*.55*Math.min(1,bong/2):0;
 g.save();g.translate(0,-446);g.rotate(s);g.beginPath();g.moveTo(-9,8);g.quadraticCurveTo(-14,34,-25,50);g.lineTo(25,50);g.quadraticCurveTo(14,34,9,8);g.closePath();inked('#ffcf3b',3);circle(Math.sin(bong*7+1)*4*(s?1:0),54,5,'#a87a1c');g.restore();
 // the hands sit at 6:13. Ring the bell and they spin right back to it.
 const spin=bong>0?bong*bong*1.2:0;g.lineCap='round';for(const[a,l,w]of[[3.25+spin*.4,22,6],[1.36+spin,34,4]]){g.strokeStyle=OUT;g.lineWidth=w;g.beginPath();g.moveTo(0,-300);g.lineTo(Math.sin(a)*l,-300-Math.cos(a)*l);g.stroke();}circle(0,-300,4,'#e84a4a');}});
live({x:TW.x,y:TW.y-300,w:200,h:200,z:'glow',draw(g){const d=darkness();if(d<.05)return;g.globalAlpha=d*(tower.al??1)*.55;circle(TW.x,TW.y-300,43,'#fff2b0');g.globalAlpha=d*(tower.al??1);g.strokeStyle=OUT;g.lineCap='round';for(const[a,l,w]of[[3.25,22,6],[1.36,34,4]]){g.lineWidth=w;g.beginPath();g.moveTo(TW.x,TW.y-300);g.lineTo(TW.x+Math.sin(a)*l,TW.y-300-Math.cos(a)*l);g.stroke();}}});
light(TW.x,TW.y-300,170,.85,'#ffe08a');light(TW.x,TW.y+10,110,.6,'#ffcf7a');
sight(TW.x,TW.y+40,110,'The Clock Tower','Stuck at 6:13, the minute the sky tore open.');
thing({x:TW.x,y:TW.y+16,r:70,verb:'Ring',title:'The bell rope',act(){bong=5;shake=9;for(let i=0;i<3;i++)float(TW.x+(i-1)*46,TW.y-150-i*34,'BONG','#ffcf3b',2+i*.6);},text:['BONG! The whole town hears it. The whole town is just you and some pigeons.','The hands spin around, then stop at 6:13 again. The clock remembers.','A plaque: "Always on time since 1902." Someone added: "Mostly."']});
// the fountain. Toss in a penny and it shoots way up
let splash=0;solid(7035,3975,64);
paint('object',6950,3900,170,150,g=>{gShadow(g,7042,3990,78,58);g.beginPath();g.ellipse(7035,3984,74,58,0,0,6.283);gInk(g,'#8f899c',3);g.beginPath();g.ellipse(7035,3975,74,56,0,0,6.283);gInk(g,'#d9d3e3',3);g.beginPath();g.ellipse(7035,3975,62,45,0,0,6.283);gInk(g,'#3f86ad',2.4);const R=seeded(5);for(let i=0;i<22;i++)dot(g,6990+R()*90,3955+R()*44,2.2,R()<.5?'#ffcf3b':'#d98a5a');});
live({x:7035,y:3930,w:160,h:240,z:'sort',sortY:3990,update(dt){splash-=dt;},draw(g){const H=splash>0?120:42;g.strokeStyle='rgba(220,245,255,.55)';g.lineWidth=2;for(let i=0;i<2;i++){const q=(T*.7+i/2)%1;g.globalAlpha=1-q;g.beginPath();g.ellipse(7035,3978,18+q*42,12+q*30,0,0,6.283);g.stroke();}g.globalAlpha=1;
 slab(g,7023,3940,24,40,'#c9c2d6',4,2.6);g.beginPath();g.ellipse(7035,3940,30,11,0,0,6.283);inked('#d9d3e3',2.6);
 for(let i=0;i<14;i++){const q=(T*1.1+i/14)%1,a=i*2.4,r=q*(splash>0?52:38);circle(7035+Math.cos(a)*r,3936-H*4*q*(1-q)+q*44+Math.sin(a)*r*.5,3.4-q,'#d8f3ff');}}});
light(7035,3960,150,.75,'#7fd8ff');
thing({x:7035,y:4046,r:60,verb:'Toss penny',title:'The wishing fountain',act(){splash=3;poof(7035,3975,'#d8f3ff',14);float(7035,3850,'SPLOOSH!','#7fd8ff',1.8);},text:['You wish for a sandwich. The fountain is thinking about it.','You wish that everyone comes home. The water goes very high.','No refunds on wishes.']});
// town hall
shop({x:6800,y:3536,w:470,h:230,name:'MAPLEWOOD TOWN HALL',walls:'#efe6d2',roof:'#4f7a8a',signCol:'#2b3a6b',neon:'#fff2b0',door:200,fh:116,rug:[196,60,80,150,'#b03048'],floorCol:'#c9b8a0',
 items:[['counter',164,52,144,34,'#7a4f2e'],['seats',30,120,120,26,'#4f81bd'],['seats',322,120,120,26,'#4f81bd'],['seats',30,160,120,26,'#4f81bd'],['seats',322,160,120,26,'#4f81bd']],
 draw(g){slab(g,196,56,30,16,'#fff',1);slab(g,250,40,22,28,'#ffcf3b',10);gText(g,'MAYOR',235,82,10,'#fff','900 ');},
 deco(g,x,y,w,h,fy){for(const a of[10,96,172,284,360,446]){slab(g,x+a,fy+6,18,110,'#ffffff',3,2.6);g.fillStyle='rgba(20,5,40,.15)';g.fillRect(x+a+12,fy+8,5,106);}g.beginPath();g.moveTo(x+140,fy+4);g.lineTo(x+235,fy-54);g.lineTo(x+330,fy+4);g.closePath();gInk(g,'#ffffff',3);dot(g,x+235,fy-18,13,'#2b9a6e',2.4);}});
thing({x:7035,y:3640,title:"The mayor's desk",text:['A to-do list: "Fix the clock. Fix the other clock. Find out what is purple."','A speech: "My fellow Maplewoodians, do NOT panic. I repeat, get on the bus."','The mayor\'s mug says WORLD\'S OKAYEST MAYOR.']});
// the gazebo, a statue and the leftovers of the Harvest Parade
paint('floor',6200,3560,230,190,g=>{g.beginPath();g.ellipse(6310,3655,92,62,0,0,6.283);gInk(g,'#d9cdb0',3);g.strokeStyle='rgba(90,60,30,.3)';for(let a=-80;a<90;a+=16){g.beginPath();g.moveTo(6310+a,3655-Math.sqrt(1-a*a/8500)*58);g.lineTo(6310+a,3655+Math.sqrt(1-a*a/8500)*58);g.stroke();}});
prop({x:6310,y:3706,w:230,h:190,box:[[-90,-18,18,18],[72,-18,18,18],[-76,-86,18,18],[58,-86,18,18]],paint(g){for(const s of[-1,1]){slab(g,s*67-5,-130,10,62,'#e9e4f5',2,2.2);slab(g,s*81-6,-104,12,104,'#fff',2,2.6);}
 g.beginPath();g.moveTo(-108,-98);g.quadraticCurveTo(-60,-120,0,-184);g.quadraticCurveTo(60,-120,108,-98);g.quadraticCurveTo(0,-70,-108,-98);g.closePath();gInk(g,'#c0504d',3.2);g.strokeStyle='rgba(60,10,20,.35)';g.lineWidth=2;for(const a of[-56,0,56]){g.beginPath();g.moveTo(0,-184);g.lineTo(a,-86+Math.abs(a)*-.06);g.stroke();}dot(g,0,-184,5,'#ffcf3b',2);for(let i=0;i<9;i++)dot(g,-88+i*22,-91+Math.abs(i-4)*-1.2+8,4,C5[i%5],1.4);}});
thing({x:6310,y:3650,r:50,verb:'Take a bow',title:'The bandstand',act(){for(let i=0;i<6;i++)poof(6250+i*24,3620,C5[i%5],5);float(6310,3560,'clap clap clap (the pigeons)','#fff',2.4);},text:['You perform a short song about sandwiches. The crowd goes mild.']});
prop({x:7345,y:3960,w:90,h:140,box:[-26,-30,52,30],paint(g){gShadow(g,6,2,38,9);slab(g,-28,-34,56,34,'#a59fb2',3,2.8);slab(g,-22,-28,44,14,'#ffcf3b',2,1.6);gText(g,'E. MAPLE',0,-17,8.5,'#3a220e','900 ');slab(g,-13,-80,26,48,'#7fa89a',6,2.8);dot(g,0,-94,14,'#8fb8aa',2.8);slab(g,-20,-107,40,7,'#7fa89a',3,2.4);slab(g,-12,-120,24,15,'#7fa89a',3,2.4);dot(g,-5,-94,1.8,OUT);dot(g,5,-94,1.8,OUT);slab(g,12,-76,20,7,'#7fa89a',3,2.2);}});
thing({x:7345,y:3976,title:'Ezekiel Maple',text:['"Ezekiel Maple, founder. In 1846 he got tired of walking and sat down here."','His bronze nose is shiny. Everybody boops it. You boop it.'],up:130,act(){float(7345,3850,'boop','#fff',1.2);}});
// the parade float, parked sideways across Main Street, still full of balloons
let balloons=6;
prop({x:6690,y:3490,w:280,h:190,box:[-118,-62,236,62],paint(g){gShadow(g,10,0,130,14);for(const a of[-84,60])slab(g,a,-12,26,16,'#1d1a26',6);slab(g,-124,-62,248,56,'#e0702c',6,3);g.fillStyle='#ffcf3b';for(let k=0;k<12;k++){g.beginPath();g.arc(-113+k*20.6,-28,10,0,3.142);g.fill();}slab(g,-124,-74,248,20,'#7ed957',6,2.6);gText(g,'HARVEST PARADE',0,-34,19,'#fff','900 ');
  // the Great Corn, in sunglasses
  g.beginPath();g.ellipse(-52,-120,30,58,0,0,6.283);gInk(g,'#ffd94a',3);g.fillStyle='rgba(200,130,20,.45)';for(let b=-166;b<-74;b+=11)for(let a=-72;a<-30;a+=11)dot(g,a,b,3.4,'rgba(200,130,20,.45)');for(const s of[-1,1]){g.beginPath();g.moveTo(-52,-62);g.quadraticCurveTo(-52+s*52,-84,-52+s*38,-132);g.quadraticCurveTo(-52+s*22,-90,-52,-62);gInk(g,'#4fa04a',2.6);}slab(g,-76,-140,22,13,'#1d1a26',4);slab(g,-50,-140,22,13,'#1d1a26',4);g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.arc(-52,-118,10,.3,2.8);g.stroke();
  // a pumpkin
  for(const[a,r]of[[-22,20],[22,20],[0,24]]){g.beginPath();g.ellipse(58+a,-94,r,27,0,0,6.283);gInk(g,'#f08a2c',2.6);}slab(g,54,-132,9,15,'#4fa04a',2);}});
live({x:6800,y:3390,w:140,h:260,z:'over',draw(g){for(let i=0;i<balloons;i++){const a=6800+Math.cos(i*1.3)*26+Math.sin(T*.9+i)*6,b=3352-(i%3)*24+Math.sin(T*1.3+i)*3;g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.2;g.beginPath();g.moveTo(6796,3440);g.quadraticCurveTo(a,3410,a,b+16);g.stroke();g.beginPath();g.ellipse(a,b,12,15,0,0,6.283);inked(C5[i%5],2.2);oval(a-4,b-5,3,4,'rgba(255,255,255,.6)');}}});
const loose=[];live({x:6800,y:3200,w:500,h:1000,z:'over',update(dt){for(const l of loose)l.y-=70*dt;while(loose.length&&loose[0].y<2700)loose.shift();},draw(g){for(const l of loose){g.beginPath();g.ellipse(l.x+Math.sin(T*2+l.y*.02)*14,l.y,12,15,0,0,6.283);inked(l.c,2.2);}}});
sight(6690,3512,80,'The Harvest Parade','The parade stopped. The Great Corn did not blink.');
thing({x:6800,y:3512,r:56,verb:'Let one go',title:'Parade balloons',act(){if(balloons>0){balloons--;loose.push({x:6800,y:3340,c:C5[balloons%5]});float(6800,3300,'bye bye, balloon','#fff',2);}else{balloons=6;float(6800,3300,'fwoomp! more balloons','#fff',2);}},text:['It floats up, up, up. Maybe somebody outside the Gloom will see it.']});
paint('floor',6400,3384,700,130,g=>{const R=seeded(44);for(let i=0;i<190;i++){g.fillStyle=C5[i%5];g.fillRect(6410+R()*680,3388+R()*122,4,3);}});
// benches, lamps and planters around the square
for(const[x,y]of[[6900,4110],[7170,4110],[6920,3840],[7150,3840],[6440,3850]])bench(x,y);
for(const[x,y]of[[6190,3560],[6450,3560],[6190,3860],[6470,4120],[6760,3800],[7300,3800],[6860,3960],[7215,3960],[6190,4125],[7400,4125]])lamp(x,y);
for(const[x,y]of[[6780,3860],[7300,3860],[6700,4130],[7290,4130]])planter(x,y);
for(const[x,y]of[[6455,3620],[6745,3830],[7385,3620],[6210,4080],[6760,4020],[7400,4040]])tree(x,y);
critters('pigeon',6900,4060,130,8);critters('pigeon',6420,3930,90,6);critters('pigeon',5480,3440,60,4);
CAMPS.push({x:6330,y:3985,name:'Main Square Camp'});
paint('object',6250,3910,170,120,g=>{for(const[x,y]of[[6275,3950],[6385,3945]]){gShadow(g,x+3,y+12,15,6);slab(g,x-12,y-14,24,28,'#c0504d',4,2.6);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x-10,y-6,20,3);g.fillRect(x-10,y+4,20,3);slab(g,x-13,y-18,26,8,'#2a1a10',4,2.2);}});solid(6275,3950,12);solid(6385,3945,12);
note(7120,3790,'Dev','Rang the clock bell 11 times. Maya says that is "enough." I also ate the hot dog cart. Not the cart. The dogs. All of them. D.');
think(6560,3790,110,'That is the tallest clock ever.');

/* ================================================================
   SOUTH OF MAIN STREET: mini golf, Momo's fish place, barber, museum
   ================================================================ */
// MINI GOLF: windmill, whale, volcano
const GX=5366,GY=3530;
paint('floor',GX,GY,662,352,g=>{
 g.fillStyle='#5fa34a';g.fillRect(GX,GY,662,352);for(let a=0;a<662;a+=60){g.fillStyle='rgba(255,255,255,.07)';g.fillRect(GX+a,GY,30,352);}
 const hole=(pts,hx,hy,n)=>{for(const[c,w]of[[OUT,64],['#a8743f',58],['#7fd86a',46]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();}gOval(g,hx,hy,8,6,'#1c1230');g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(hx,hy);g.lineTo(hx,hy-34);g.stroke();g.beginPath();g.moveTo(hx,hy-34);g.lineTo(hx+18,hy-27);g.lineTo(hx,hy-20);gInk(g,'#e84a4a',1.8);dot(g,pts[0][0],pts[0][1],4,'#fff',1.4);gText(g,n,hx+7,hy-24,8,'#fff','900 ');};
 hole([[5420,3830],[5420,3640],[5540,3640]],5540,3640,'1');hole([[5620,3820],[5760,3820],[5760,3660]],5760,3660,'2');hole([[5860,3580],[5980,3580],[5980,3800],[5870,3800]],5870,3800,'3');
 gOval(g,5650,3590,42,26,'#c9b26a');gOval(g,5650,3590,34,20,'#e6d49a');});
wall(GX,GY-8,662,18,'rail');paint('object',GX,GY-14,662,34,g=>{for(let a=0;a<662;a+=22)slab(g,GX+a,GY-10,8,22,'#fff',2,1.8);slab(g,GX,GY-4,662,7,'#fff',2,1.8);});
let putt=-1;const mill={x:5482,y:3668};
prop({x:mill.x,y:mill.y,w:80,h:118,box:[-24,-26,48,26],key:'dt mill',paint(g){gShadow(g,6,0,34,9);g.beginPath();g.moveTo(-28,0);g.lineTo(-18,-78);g.lineTo(18,-78);g.lineTo(28,0);g.closePath();gInk(g,'#e9dff2',2.8);slab(g,-9,-20,18,20,'#1c1230',8);g.beginPath();g.moveTo(-24,-76);g.lineTo(0,-104);g.lineTo(24,-76);g.closePath();gInk(g,'#e84a4a',2.6);}});
live({x:mill.x,y:mill.y-74,w:120,h:120,z:'sort',sortY:mill.y+.1,draw(g){g.translate(mill.x,mill.y-72);g.rotate(T*.8);for(let i=0;i<4;i++){g.rotate(1.571);rr(g,-5,6,14,38,2);inked(i%2?'#fff':'#ffcf3b',2);}circle(0,0,5,OUT);}});
prop({x:5740,y:3760,w:140,h:86,r:26,ry:12,key:'dt whale',paint(g){gShadow(g,6,0,52,10);g.beginPath();g.moveTo(-48,0);g.quadraticCurveTo(-52,-52,0,-50);g.quadraticCurveTo(36,-46,44,-18);g.quadraticCurveTo(58,-20,58,-44);g.quadraticCurveTo(70,-20,46,0);g.closePath();gInk(g,'#4f81bd',3);g.beginPath();g.moveTo(-47,-6);g.quadraticCurveTo(-10,-22,30,0);g.lineTo(-47,0);gInk(g,'#dfeaf5',2);dot(g,-24,-28,4,OUT);dot(g,-25,-29,1.4,'#fff');g.strokeStyle='#9fd8ff';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(-4,-52);g.quadraticCurveTo(-6,-72,-20,-72);g.moveTo(-4,-52);g.quadraticCurveTo(-2,-72,12,-72);g.stroke();}});
prop({x:5920,y:3726,w:120,h:96,r:32,ry:18,key:'dt volcano',paint(g){gShadow(g,6,0,50,12);g.beginPath();g.moveTo(-50,0);g.lineTo(-16,-70);g.lineTo(16,-70);g.lineTo(50,0);g.closePath();gInk(g,'#7a5a50',3);g.beginPath();g.moveTo(-17,-70);g.lineTo(17,-70);g.lineTo(22,-40);g.lineTo(9,-52);g.lineTo(2,-26);g.lineTo(-8,-50);g.lineTo(-20,-46);g.closePath();gInk(g,'#ff6b3d',2);}});
rise(5920,3654,'sort','steam');
live({x:5480,y:3740,w:240,h:260,z:'under',update(dt){if(putt>=0){putt+=dt*.55;if(putt>=1){putt=-1;poof(5540,3636,'#ffcf3b',16);float(5540,3580,'HOLE IN ONE! (your 40th try)','#ffcf3b',2.6);}}},draw(g){const q=putt<0?0:putt,x=q<.6?5420:5420+(q-.6)/.4*120,y=q<.6?3830-q/.6*190:3640;if(putt>=0||T%1<.5)circle(x,y,4.5,'#fff');}});
sight(5520,3770,120,'Volcano Mini Golf','Par 3. Or 30. Nobody is counting.');
thing({x:5470,y:3830,r:70,verb:'Putt',title:'Hole 1: The Windmill',act(){putt=0;},text:['You swing the broom like a pro. A pro sweeper.','RULES: No running. No throwing. Do not feed the volcano.']});
think(5890,3860,70,'Is that volcano getting bigger?');
// THE HAPPY HADDOCK: Momo has eaten the menu
shop({x:5366,y:3912,w:380,h:220,name:'THE HAPPY HADDOCK',neon:'#5ff2d0',awn:['#2b7a9a','#fff'],walls:'#a9d6df',roof:'#3f6f8a',goods:['#ff9a7a','#9fd8ff','#fff'],door:52,floorCol:'#c9a06a',
 items:[['table',34,66,62,38],['table',118,66,62,38],['counter',196,150,26,52,'#2b7a9a'],['stove',270,50,48,34],['glass',322,50,40,36,'#cfe9f2']],
 draw(g){const fish=(x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);g.strokeStyle=OUT;g.lineWidth=4;g.lineCap='round';const l=()=>{g.beginPath();g.moveTo(-9,0);g.lineTo(8,0);for(const k of[-5,0,4]){g.moveTo(k,-5);g.lineTo(k,5);}g.moveTo(-9,0);g.lineTo(-14,-5);g.moveTo(-9,0);g.lineTo(-14,5);g.stroke();};l();g.strokeStyle='#fff';g.lineWidth=2;l();dot(g,11,0,4,'#fff',1.4);g.restore();};
  const R=seeded(12);for(let i=0;i<13;i++)fish(244+R()*112,108+R()*84,R()*6);fish(66,82,.4);fish(148,84,2);fish(100,140,1);fish(160,160,4);
  // the leaning tower of empty tuna cans
  for(let i=0;i<8;i++)slab(g,322+Math.sin(i*1.3)*3,176-i*8,26,9,i%2?'#c9cdd6':'#4fc1ff',2,1.8);for(let i=0;i<5;i++)slab(g,236+i*9,186-(i%2)*8,14,8,'#c9cdd6',2,1.6);
  slab(g,250,24,104,20,'#1d3a2a',2);gText(g,'CATCH OF THE DAY: GONE',302,38,7.6,'#cfeeda','900 ');}});
catSpot('momo',5660,4058,'Burp. He is very round now, and he is all yours.');
sight(5452,4144,58,'The Happy Haddock','All you can eat. Somebody did.');
thing({x:5580,y:4006,r:46,title:'The kitchen floor',text:['Fish bones. So many fish bones. And one very wide dent in the flour sack.','The order pad: "Table 1: everything. Table 2: also everything." It is signed with a paw print.']});
poster(5346+32,3890,'Momo');poster(7420,3400-18,'Minmin');poster(5230,3380,'Momo');
thing({x:5378,y:3890,verb:'Read',title:'LOST CAT: MOMO',text:'Very round. Loves fish. If you leave a fish out, you will not have a fish. Reward: a hug and less fish.',up:64});
thing({x:7420,y:3382,verb:'Read',title:'LOST CAT: MINMIN',text:'Small tabby. Fast. Pretends she does not know her name. She knows her name.',up:64});
// a trail of tuna cans, fish bones and big paw prints from the mini golf to the restaurant
paint('object',5380,3850,420,320,g=>{const P2=[[5760,3880],[5776,3930],[5770,3985],[5778,4040],[5770,4095],[5740,4142],[5680,4148],[5620,4144],[5560,4148],[5500,4144],[5450,4146]];P2.forEach(([x,y],i)=>{if(i%3===1){slab(g,x-9,y-6,18,10,'#c9cdd6',3,1.8);gOval(g,x,y-5,7,2.4,'#8f99ab');}else{g.fillStyle='rgba(70,40,30,.55)';for(const s of[-8,8]){gOval(g,x+s,y+s*.4,6,4.6,'rgba(70,40,30,.55)');for(const k of[-4,0,4])dot(g,x+s+k,y+s*.4-6,2,'rgba(70,40,30,.55)');}}});});
think(5772,4000,50,'Those are BIG paw prints.');
// the barber shop
let snip=0;
shop({x:5806,y:3912,w:222,h:220,name:'SHEAR LUCK',neon:'#ff6b6b',walls:'#f3e6c8',roof:'#8a5f5f',awn:['#e84a4a','#4f81bd'],floorCol:'#f0ece4',tile:'#d9d3c8',items:[['shelf',22,50,80,30],['seats',30,104,24,28,'#e84a4a'],['seats',84,104,24,28,'#e84a4a'],['counter',142,54,58,34,'#fff']],
 draw(g){for(let i=0;i<16;i++){g.strokeStyle=['#6b4226','#e0b040','#1d1a26'][i%3];g.lineWidth=2.4;g.beginPath();g.arc(34+(i*31)%90,150+(i*17)%36,5,0,3);g.stroke();}}});
live({x:6040,y:4090,w:40,h:90,z:'sort',sortY:4133,draw(g){slab(g,6029,4062,12,40,'#fff',3,2);g.save();g.beginPath();g.rect(6030,4063,10,38);g.clip();for(let i=-1;i<5;i++){g.fillStyle=i%2?'#e84a4a':'#2e6bff';const b=4060+i*11+(T*14)%22;g.beginPath();g.moveTo(6028,b+8);g.lineTo(6042,b);g.lineTo(6042,b+5);g.lineTo(6028,b+13);g.fill();}g.restore();}});
thing({x:5884,y:4054,verb:'Sit',title:'Barber chair',act(){poof(P.x,P.y-20,'#6b4226',12);float(5884,3990,'snip snip!','#fff',1.6);},text:['You gave yourself a haircut. Good thing you wear a cap.','Styles on the wall: THE BOWL, THE OTHER BOWL, THE OOPS.']});
// THE MUSEUM, with a dinosaur
let roar=0;
shop({x:7580,y:3536,w:670,h:334,name:'MAPLEWOOD MUSEUM',walls:'#d9d0de',roof:'#6a5f82',signCol:'#3a2f5a',neon:'#c78bff',door:300,fh:128,floorCol:'#cfc4b4',tile:'#bdb0a2',
 items:[['none',0,0,0,0],['glass',28,230,96,40,'#8a5a32'],['glass',540,230,100,40,'#8a5a32'],['counter',470,60,60,34,'#7a4f2e'],['counter',30,60,60,34,'#7a4f2e']],
 draw(g){slab(g,150,176,360,34,'#8a5a32',6,3);gText(g,'SIR STOMPS A LOT',330,200,17,'#ffe9a8','900 ');dot(g,60,58,11,'#7a5fd0',2.4);dot(g,60,55,5,'#c9a8ff');slab(g,486,40,28,34,'#c9965a',12);dot(g,500,52,5,'#7a4f2e',1.6);gText(g,'MOON ROCK?',60,86,8,'#fff','900 ');gText(g,'OLD POTATO',500,86,8,'#fff','900 ');
  for(let i=0;i<4;i++){slab(g,560+i*20,36-(0),14,18,['#ffcf3b','#ff9ad1','#4fc1ff','#7ed957'][i],1,1.8);}},
 deco(g,x,y,w,h,fy){for(let i=0;i<10;i++){const a=x+18+i*70;if(Math.abs(a-x-330)<50)continue;slab(g,a,fy+44,20,84,'#fff',3,2.8);g.fillStyle='rgba(20,5,40,.16)';g.fillRect(a+13,fy+46,6,80);}slab(g,x+6,fy+38,w-12,9,'#fff',2,2.6);slab(g,x+70,fy+52,68,72,'#e84a4a',2,2.4);slab(g,x+532,fy+52,68,72,'#e84a4a',2,2.4);gText(g,'BIG',x+104,fy+84,20,'#fff','900 ');gText(g,'BONES',x+104,fy+106,16,'#fff','900 ');gText(g,'SMALL',x+566,fy+84,16,'#fff','900 ');gText(g,'PRICES',x+566,fy+106,14,'#fff','900 ');}});
wall(7732,3700,358,46,'room');
const dino=prop({x:7910,y:3738,w:400,h:190,fade:false,paint(g){ // the skeleton of a very long dinosaur
 const bone=(pts,w)=>{for(const[c,l]of[[OUT,w+4],['#f7efd8',w]]){g.strokeStyle=c;g.lineWidth=l;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();}};
 bone([[-60,-90],[-66,-46],[-58,-14]],9);bone([[52,-88],[62,-46],[50,-14]],9);bone([[-90,-84],[-98,-44],[-88,-14]],8);bone([[78,-84],[92,-44],[80,-14]],8);
 for(let i=0;i<8;i++){const a=-56+i*15;bone([[a,-98],[a-8,-66],[a+2,-46+Math.abs(i-3.5)*4]],4);}
 bone([[-190,-46],[-160,-74],[-120,-92],[-60,-102],[20,-102],[80,-94],[112,-120],[132,-158]],10);for(let i=0;i<20;i++){const a=-176+i*14.5;dot(g,a,a<-60?-102+Math.pow((-60-a)/18,2)*1.25:a<70?-104:-104-(a-70)*.75,5,'#fffaf0',1.8);}
 g.beginPath();g.moveTo(112,-176);g.quadraticCurveTo(140,-190,166,-168);g.lineTo(188,-158);g.lineTo(184,-146);g.lineTo(140,-142);g.quadraticCurveTo(114,-150,112,-176);g.closePath();gInk(g,'#f7efd8',3);dot(g,140,-166,7,'#2a1f45',1.8);g.fillStyle='#fff';for(let i=0;i<5;i++){g.beginPath();g.moveTo(148+i*8,-146);g.lineTo(152+i*8,-136);g.lineTo(156+i*8,-147);gInk(g,'#fff',1.2);}
 slab(g,122,-190,26,12,'#e84a4a',3,2);}});
live({x:8050,y:3575,w:60,h:40,z:'sort',sortY:3739,update(dt){roar-=dt;},draw(g){if(roar<=0)return;const a=Math.sin(T*18)*2;circle(8050,3572+a,6,'#ff4d4d');circle(8048,3570+a,2,'#fff');}});
sight(7910,3790,80,'Sir Stomps A Lot','He wore the party hat first. It was his idea.');
thing({x:7800,y:3785,r:70,verb:'Press button',title:'Press to hear the dinosaur',act(){roar=2.5;shake=7;float(7990,3540,'RAWWR! (please do not touch)','#ffcf3b',2.8);},text:['The speaker crackles: "RAWWR. I ate leaves. Forty bathtubs of leaves. Gift shop on your left."','A small sign: "Two bones left over. If you know where they go, please tell us."']});
thing({x:7628,y:3790,title:'The town in a box',text:['A tiny model of Maplewood. Someone has added a tiny purple blob on the school. With a tiny crown.','Label: "Oldest sandwich in Maplewood. Do not eat (again)."']});
// outside the museum: a hedge dinosaur
prop({x:7700,y:4060,w:180,h:130,box:[-52,-26,104,26],paint(g){gShadow(g,8,2,76,12);const L=[[-60,-22,16],[-40,-34,24],[-8,-40,30],[26,-36,26],[48,-56,18],[58,-80,16],[72,-92,14],[-24,-10,12],[24,-10,12]];for(const[a,b,r]of L)dot(g,a,b,r+2.6,OUT);for(const[a,b,r]of L)dot(g,a,b,r,'#2f6a2c');for(const[a,b,r]of L)dot(g,a-r*.2,b-r*.25,r*.7,'#55a047');dot(g,74,-96,3,'#fff',1.4);for(let i=0;i<6;i++)dot(g,-52+i*17,-52+Math.abs(i-2)*3-8,5,'#ff9ad1',1.4);}});
for(const[x,y]of[[7600,3940],[8230,3940],[7600,4120],[8000,4120],[8230,4120]])lamp(x,y);for(const[x,y]of[[7820,3910],[8010,3910]])planter(x,y);bench(7900,4110);bench(8110,4110);tree(7850,4010);tree(8100,4030);tree(8180,4000);

/* ================================================================
   THE TRAIN STATION: last stop, Maplewood
   ================================================================ */
paint('floor',6090,4390,3510,56,g=>{g.fillStyle='#8d8168';g.fillRect(6100,4394,3500,46);for(let x=6106;x<9600;x+=22){g.fillStyle='#6b4a2e';g.fillRect(x,4395,9,44);}for(const y of[4402,4427]){g.fillStyle=OUT;g.fillRect(6100,y-1,3500,7);g.fillStyle='#c9cdd6';g.fillRect(6100,y,3500,4);}});
mapArt(g=>{g.strokeStyle='#5b4a3a';g.lineWidth=26;g.beginPath();g.moveTo(6100,4416);g.lineTo(9600,4416);g.stroke();});
pave(5360,4447,2140,70,'#b9b2c4',34);paint('floor',5500,4447,2000,10,g=>{g.fillStyle='#ffcf3b';for(let x=6120;x<7490;x+=20)g.fillRect(x,4449,14,5);});pave(5500,4264,540,190,'#b9b2c4',34);pave(6040,4264,110,190,'#c4b3a6',34);
shop({x:5560,y:4284,w:440,h:180,name:'MAPLEWOOD STATION',neon:'#ffe08a',walls:'#c98b5a',roof:'#2f6a5a',signCol:'#2f4a3a',fh:96,door:190,doors:[[190,62],{side:'n',at:190,w:62}],floorCol:'#b9a58a',
 items:[['seats',28,100,120,26,'#8a5a32'],['seats',290,100,120,26,'#8a5a32'],['counter',30,50,110,30,'#2f6a5a'],['shelf',300,50,100,30]],
 draw(g){gText(g,'TICKETS',85,72,12,'#fff','900 ');slab(g,300,134,36,26,'#c0504d',4);slab(g,342,140,28,20,'#4f81bd',4);}});
thing({x:5700,y:4410,title:'Departures',text:['06:13 EAST: DELAYED. 07:13 EAST: DELAYED. 08:13 EAST: WE ARE ALL VERY SORRY.','The clock here is stuck at 6:13 too. Everything stopped at once.']});
// the train cars. You can walk through all of them
function trainRoof(col){return(g,r)=>{const{x,y,w,h}=r;slab(g,x-2,y-2,w+4,54,darker(col,.12),12,3);g.fillStyle=lighter(col,.2);g.fillRect(x+12,y+6,w-24,6);for(let a=x+40;a<x+w-30;a+=70)slab(g,a,y+20,30,14,'#c9c4d4',3);slab(g,x,y+46,w,h-46,col,5,3);g.fillStyle='#ffe9a8';g.fillRect(x+3,y+h-18,w-6,5);const d=r.doors.find(d=>d.side==='s');for(let a=x+14;a<x+w-34;a+=40){if(a+30>x+d.at-4&&a<x+d.at+d.w+4)continue;slab(g,a,y+58,28,24,'#ffdf8a',4,2.4);}slab(g,x+d.at,y+52,d.w,h-54,'#1c1230',4,2.6);g.fillStyle='#1d1a26';for(const a of[24,w-60]){g.fillRect(x+a,y+h-3,36,7);}gText(g,r.name,x+w*(d.at<100?.68:.3),y+h-5,9,'#fff','900 ');};}
[['DINING CAR',6160,'#8a3b52',150,[['booth',26,24,74,30],['booth',150,24,74,30,'#2b9a6e']]],['SLEEPY CAR',6448,'#3f6f8a',60,[['bed',30,22,44,34,'#8064a2'],['bed',110,22,44,34,'#2b9a6e'],['bed',190,22,44,34,'#e84a4a']]],['LUGGAGE CAR',6736,'#6b7a4a',150,[['crate',28,22,40,32],['crate',74,24,34,30],['shelf',150,22,90,32]]]].forEach(([n,x,c,at,items],i)=>{
 const doors=[{side:'s',at,w:58}];if(i>0)doors.push({side:'w',at:34,w:58});if(i<2)doors.push({side:'e',at:34,w:58});
 shop({x,y:4336,w:272,h:110,name:n,walls:lighter2(c),roof:c,floorCol:'#a87a50',doors,items,roofArt:trainRoof(c)});if(i<2)paint('object',x+268,4366,24,66,g=>{g.fillStyle='#3d3a55';g.fillRect(x+270,4370,20,58);});});
function lighter2(c){return c==='#8a3b52'?'#d9b0b8':c==='#3f6f8a'?'#b8d3de':'#cdd3b0';}   // (the art helpers load later)
CHESTS.push({x:6952,y:4410,goo:60,inside:true});
sight(6584,4480,120,'The 6:13 Express','It left on time. Then it stopped on time.');
thing({x:6300,y:4408,r:50,title:'The dining car',text:['Soup of the day: cold. It was not cold on the day.','A menu for the 6:13 Express. Every dish is named after a different train noise.']});
thing({x:6584,y:4406,r:50,verb:'Bounce',title:'The sleepy car',act(){poof(P.x,P.y+6,'#fff',8);float(6584,4330,'boing boing boing','#fff',1.6);},text:['Top bunk! Wait. There are no top bunks. Regular bunk!']});
// the engine, with a whistle
let toot=0;
prop({x:7170,y:4444,w:330,h:170,box:[-150,-90,290,90],fade:false,paint(g){gShadow(g,8,0,150,12);for(const a of[-120,-76,-10,38,86]){dot(g,a,-14,16,'#3d3a55',3);dot(g,a,-14,6,'#c9cdd6',1.6);}slab(g,-150,-134,96,112,'#c0392b',6,3.2);slab(g,-158,-144,112,14,'#7a1f1f',4,3);slab(g,-136,-116,30,30,'#9fd2ee',4,2.6);slab(g,-98,-116,30,30,'#9fd2ee',4,2.6);
 slab(g,-56,-104,176,78,'#d9443a',26,3.2);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(-44,-96,150,8);g.fillStyle='#ffcf3b';for(const a of[-20,30,80])g.fillRect(a,-103,6,76);slab(g,64,-144,26,42,'#3d3a55',3,3);slab(g,56,-154,42,14,'#3d3a55',4,3);dot(g,4,-108,14,'#ffcf3b',2.6);dot(g,120,-66,14,'#ffe9a8',3);g.beginPath();g.moveTo(112,-24);g.lineTo(152,0);g.lineTo(104,0);g.closePath();gInk(g,'#ffcf3b',2.8);gText(g,'613',-102,-60,24,'#ffcf3b','900 ');}});
live({x:7250,y:4240,w:200,h:240,z:'over',update(dt){toot-=dt;},draw(g){const n=toot>0?7:3;for(let i=0;i<n;i++){const q=(T*(toot>0?.7:.25)+i/n)%1;g.globalAlpha=(1-q)*.6;circle(7247+Math.sin(q*5+i)*10+q*26,4286-q*110,8+q*20,'#efeaf7');}g.globalAlpha=1;}});
light(7300,4390,120,.8,'#ffe08a');light(6584,4470,140,.6,'#ffcf7a');
thing({x:7060,y:4472,r:60,verb:'Pull whistle',title:'Engine 613',act(){toot=3;shake=6;float(7180,4260,'TOOOOOT TOOOOOT!','#fff',2.6);},text:['You are the conductor now. Your first order: snacks.','The engine is still warm. It wants to go. The Gloom wall is on the tracks.']});
prop({x:6120,y:4440,w:60,h:56,box:[-20,-44,40,44],key:'dt buffer',paint(g){slab(g,-20,-44,34,42,'#e84a4a',3,3);g.fillStyle='#fff';g.fillRect(-18,-30,30,8);g.fillRect(-18,-12,30,6);slab(g,14,-34,12,20,'#3d3a55',4);}});
for(const x of[5530,6070,6440,6730,7010,7440])lamp(x,4508);bench(5800,4506);bench(6310,4508);bench(6860,4508);trash(6200,4508);
// the water tower by the platform
prop({x:5440,y:4506,w:210,h:330,down:18,box:[[-66,-22,20,20],[46,-22,20,20],[-52,-60,18,18],[34,-60,18,18]],paint(g){gShadow(g,12,0,84,14);for(const s of[-1,1]){slab(g,s*42-5,-190,10,140,'#7a5a3a',2,2.4);slab(g,s*56-6,-190,12,190,'#a8743f',2,2.8);}g.strokeStyle=OUT;g.lineWidth=7;g.beginPath();g.moveTo(-54,-130);g.lineTo(54,-40);g.moveTo(54,-130);g.lineTo(-54,-40);g.stroke();g.strokeStyle='#a8743f';g.lineWidth=3.5;g.stroke();
 slab(g,-84,-276,168,92,'#c98b5a',14,3.4);g.strokeStyle='rgba(70,30,10,.4)';g.lineWidth=2;for(let a=-70;a<80;a+=14){g.beginPath();g.moveTo(a,-272);g.lineTo(a,-188);g.stroke();}g.fillStyle='#5c5878';g.fillRect(-84,-258,168,6);g.fillRect(-84,-206,168,6);slab(g,-74,-246,148,34,'#fff6dc',4,2.6);gText(g,'MAPLEWOOD',0,-222,22,'#c0392b','900 ');g.beginPath();g.moveTo(-94,-272);g.lineTo(0,-326);g.lineTo(94,-272);g.closePath();gInk(g,'#7a2f3a',3.4);}});
// Saturday market stalls between the station and Lantern Street
function stall(x,y,c,goods,seed){prop({x,y,w:120,h:96,box:[-48,-28,96,28],paint(g){gShadow(g,6,2,54,8);for(const s of[-1,1])slab(g,s*46-3,-74,6,74,'#a8743f',1,1.8);slab(g,-48,-30,96,28,'#c08a52',3,2.6);const R=seeded(seed);for(let i=0;i<16;i++)dot(g,-40+(i%8)*11.4,-32-(i>7?7:0),6,goods[Math.floor(R()*goods.length)],1.6);for(let k=0;k<8;k++){g.fillStyle=k%2?'#fff':c;g.beginPath();g.moveTo(-54+k*13.5,-88);g.lineTo(-40.5+k*13.5,-88);g.lineTo(-40.5+k*13.5,-68);g.arc(-47.2+k*13.5,-68,6.7,0,3.142);g.closePath();g.fill();}g.lineWidth=2.6;g.strokeStyle=OUT;g.strokeRect(-54,-88,108,20);}});}

/* ================================================================
   WEST SIDE: skate park, food trucks, the parking garage roof
   ================================================================ */
// SKATE PARK
const SX=4850,SY=2760;
paint('floor',SX,SY,360,560,g=>{g.fillStyle='#a9a4b4';g.fillRect(SX,SY,360,560);const R=seeded(8);g.strokeStyle='rgba(40,30,60,.2)';g.lineWidth=2;for(let b=70;b<560;b+=70){g.beginPath();g.moveTo(SX,SY+b);g.lineTo(SX+360,SY+b);g.stroke();}
 for(const[k,c]of[[1,'#7f7a90'],[.86,'#8f8aa0'],[.7,'#7a7590'],[.5,'#6a6582']]){g.beginPath();g.ellipse(5030,2930,120*k,78*k,0,0,6.283);k===1?gInk(g,c,3):(g.fillStyle=c,g.fill());}g.strokeStyle='#e9e4f5';g.lineWidth=4;g.beginPath();g.ellipse(5030,2930,121,79,0,0,6.283);g.stroke();
 sprayText(g,'SHRED',5030,2946,'#5ff2d0',44,-.1);sprayText(g,'JUN WAS HERE',5080,3250,'#ff8a3d',22,.06);sprayText(g,'no helmets no problem? NO.',5030,3290,'#ffcf3b',13,0);g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(SX,SY,360,560);
 for(let i=0;i<7;i++){g.strokeStyle='rgba(30,20,40,.35)';g.lineWidth=2.4;g.beginPath();g.arc(SX+60+R()*240,SY+280+R()*220,20+R()*30,R()*3,R()*3+2);g.stroke();}});
mapArt(g=>{g.fillStyle='#a9a4b4';g.fillRect(SX,SY,360,560);g.fillStyle='#5fa34a';g.fillRect(GX,GY,662,352);});
paint('object',SX,3040,370,170,g=>{box(g,4880,3080,110,46,26,'#c08a52');g.fillStyle='rgba(255,255,255,.18)';g.fillRect(4884,3104,102,18);slab(g,5060,3096,120,8,'#e84a4a',3,2.4);for(const a of[5066,5116,5168])slab(g,a,3104,6,16,'#3d3a55',1,1.6);box(g,5080,3160,70,34,16,'#8f899c');});
wall(4880,3080,110,46);wall(5060,3094,120,18,'rail');wall(5080,3160,70,34);
let ollie=0;const board=()=>{const q=Math.max(0,ollie/1.6);return q;};
live({x:5020,y:3040,w:160,h:140,z:'sort',update(dt){ollie-=dt;},draw(g){const q=board(),x=5020+Math.sin(q*3.14)*60,y=3040-Math.abs(Math.sin(q*6.28))*46;oval(x,3046,20,5,'rgba(10,0,25,.3)');g.translate(x,y);g.rotate(q*12.56);slab(g,-19,-4,38,7,'#ff6fae',4,2.2);for(const a of[-12,12])circle(a,5,3.4,'#ffcf3b');}});
sight(5030,2960,110,'The Skate Bowl','Echoooo. Echooo. Echoo.');
thing({x:5020,y:3050,verb:'Kick',title:'A lonely skateboard',act(){ollie=1.6;float(5020,2980,'kickflip!','#ff6fae',1.6);},text:['The skateboard does a perfect trick without you. Show-off.']});
// FOOD TRUCKS in a ring
paint('floor',4830,3540,400,590,g=>{softPatch(g,4866,3576,328,518,'#b8a98c',71);const R=seeded(6);for(let i=0;i<240;i++){g.fillStyle=R()<.5?'#a29376':'#cbbd9d';g.fillRect(4870+R()*320,3580+R()*510,4,3);}});
function truck(x,y,c,name,food){
 prop({x,y,w:170,h:104,box:[-68,-50,136,50],paint(g){gShadow(g,8,2,78,10);for(const a of[-50,38])dot(g,a+6,-6,11,'#1d1a26',2.6);slab(g,-72,-84,144,76,c,8,3);slab(g,-72,-84,144,18,lighter(c,.35),8,2.6);slab(g,46,-62,24,28,'#9fd2ee',4,2.4);slab(g,-60,-54,92,26,'#3a2440',2,2.4);slab(g,-64,-30,100,8,'#fff6dc',2,2);for(let k=0;k<7;k++){g.fillStyle=k%2?'#fff':'#e84a4a';g.fillRect(-64+k*14.3,-62,14.3,10);}g.lineWidth=2;g.strokeStyle=OUT;g.strokeRect(-64,-62,100,10);gText(g,name,-14,-70,12,'#2a1a10','900 ');food(g);}});
 light(x,y+4,100,.75,'#ffcf7a');}
truck(4940,3660,'#ffcf3b','TACO TUESDAY',g=>{for(let i=0;i<4;i++){g.beginPath();g.arc(-44+i*20,-32,8,3.14,0);gInk(g,'#e0a04c',1.6);}});
truck(5130,3660,'#ff9ad1','CONE ZONE',g=>{for(let i=0;i<3;i++){dot(g,-40+i*24,-42,6,C5[i],1.6);g.beginPath();g.moveTo(-45+i*24,-38);g.lineTo(-35+i*24,-38);g.lineTo(-40+i*24,-28);gInk(g,'#e0a04c',1.4);}});
truck(4920,4080,'#7ed957','DUMPLING DAN',g=>{for(let i=0;i<5;i++)dot(g,-48+i*16,-34,6,'#fff6dc',1.6);});
truck(5120,4080,'#4fc1ff','SOUP? SOUP!',g=>{for(let i=0;i<3;i++)slab(g,-50+i*28,-42,20,12,'#e84a4a',3,1.6);});
const picnic=(x,y)=>prop({x,y,w:110,h:52,key:'dt picnic',box:[-36,-34,72,34],paint(g){gShadow(g,4,2,46,8);slab(g,-44,-42,88,9,'#c08a52',2);slab(g,-40,-34,80,24,'#c9965a',3,2.6);slab(g,-44,-6,88,9,'#c08a52',2);dot(g,-14,-24,6,'#fff',1.6);slab(g,8,-30,10,10,'#e84a4a',2,1.6);}});
picnic(4950,3820);picnic(5110,3860);picnic(4980,3930);
let ding=0;live({x:5088,y:3600,w:80,h:60,z:'sort',sortY:3661,update(dt){ding-=dt;},draw(g){g.translate(5150,3622);g.rotate(ding>0?Math.sin(T*30)*.4:0);circle(0,0,5,OUT);circle(0,0,3.6,'#ffcf3b');}});
sight(5030,3870,110,'Food Truck Circle','Four smells. All of them good.');
thing({x:5150,y:3682,verb:'Ding',title:'Cone Zone',act(){ding=1.2;float(5130,3570,'DING! No cones today.','#ff9ad1',2);},text:['Flavors: vanilla, chocolate, "blue." The freezer is off. It is all just soup now.','A spitter has left a review: "5 stars. Ate the napkins."']});
note(5056,3770,'Dev','FOUR food trucks and ZERO cooks. I made a taco with my own two hands. It was mostly napkin. Maya says meet at the library behind Main Street. D.');
think(4900,3450,90,'Whoa. Actual buildings.');
rise(5095,4030,'sort','steam');
// THE GARAGE ROOF: walk up the ramp to a secret garden on top
paint('object',4820,4270,430,270,g=>{const x=4840,y=4290,w=390,h=160;g.fillStyle='rgba(10,0,25,.3)';g.fillRect(x+12,y+14,w,h+66);
 g.fillStyle='#a49eb0';g.fillRect(x,y,w,h);g.strokeStyle='#e9e4f5';g.lineWidth=3;for(let a=40;a<w-60;a+=62){g.beginPath();g.moveTo(x+a,y+20);g.lineTo(x+a,y+66);g.stroke();}
 g.fillStyle='#8f899c';g.fillRect(x,y+h,w,66);g.fillStyle='rgba(20,5,40,.25)';g.fillRect(x,y+h,w,8);for(let a=16;a<w-60;a+=76)slab(g,x+a,y+h+18,58,40,'#2a2440',2,2.6);gText(g,'PARK HERE',x+w/2,y+h+15,13,'#ffcf3b','900 ');
 for(const[a,b,c,d]of[[x,y,w,18],[x,y+h-18,w,18],[x,y,18,h],[x+w-18,y,18,46],[x+w-18,y+108,18,52]])slab(g,a,b,c,d,'#c9c4d4',2,2.6);
 g.fillStyle='#ffcf3b';for(let i=0;i<4;i++)g.fillRect(x+w-16+i*9,y+50,4,54);   // the ramp
 // garden boxes, a beach chair, a paddling pool
 for(const[a,b]of[[28,30],[112,30],[196,30]]){box(g,x+a,y+b,66,30,10,'#8a5a32');for(let i=0;i<9;i++)dot(g,x+a+8+i*6.2,y+b+8+(i%2)*6,4.4,i%3?'#4fa04a':['#e84a4a','#ffcf3b','#ff9ad1'][(a/28+i)%3|0],1.2);}
 g.beginPath();g.ellipse(x+80,y+108,34,20,0,0,6.283);gInk(g,'#ff9ad1',2.6);g.beginPath();g.ellipse(x+80,y+106,27,14,0,0,6.283);gInk(g,'#7fd8ff',2);dot(g,x+88,y+100,6,'#ffd94a',1.8);
 slab(g,x+150,y+92,24,40,'#4fc1ff',4,2.4);slab(g,x+150,y+92,24,12,'#fff',4,2);dot(g,x+206,y+104,24,'#e84a4a',2.6);for(let i=0;i<4;i++){g.fillStyle='#fff';g.beginPath();g.moveTo(x+206,y+104);g.arc(x+206,y+104,23,i*1.571,i*1.571+.78);g.fill();}});
wall(4840,4290,390,18);wall(4840,4432,390,84);wall(4840,4290,18,160);wall(5212,4290,18,46);wall(5212,4398,18,52);for(const a of[28,112,196])wall(4840+a,4320,66,30);solid(4920,4398,24);
sight(4990,4392,80,'The Rooftop Garden','You can see all the farms from up here.');
thing({x:5002,y:4400,verb:'Lie down',title:'A beach chair',act(){float(P.x,P.y-50,'ahhhhh','#7fd8ff',1.8);},text:['Best spot in town. Tomatoes, a duck, and no monsters. You feel brave again.']});
light(5010,4370,120,.7,'#ff9ad1');critters('butterfly',5000,4370,70,4);

/* ================================================================
   ROUTE 9: everyone tried to leave at once
   ================================================================ */
{const R=seeded(909),cols=['#e84a4a','#4f81bd','#f0ad4e','#5cb85c','#9b59b6','#e8e8e8','#5c6370','#ff9ad1','#3a9aa0'],skip=[[2590,2730],[3370,3530],[3640,3830],[4130,4290],[4360,4470]];
 for(let lane=0;lane<4;lane++)for(let y=2450+lane*17;y<4640;y+=88+R()*34){
  const x=8304+lane*45+(R()-.5)*4;if(skip.some(s=>y+80>s[0]&&y<s[1])||R()<.2)continue;const c=cols[Math.floor(R()*9)];
  car(Math.round(x),Math.round(y),36,74,c,R()<.55);
  if(R()<.3){const s=lane<2?8284:8488,yy=y+20;paint('object',s-20,yy-20,50,50,g=>{const k=(yy|0)%4;if(k===0){slab(g,s-10,yy-8,24,18,'#c0504d',3);slab(g,s-3,yy-13,10,5,'#c0504d',2,1.6);}else if(k===1){dot(g,s,yy,8,'#ff8a3d',2);g.fillStyle='#fff';g.fillRect(s-7,yy-1,14,2);}else if(k===2){slab(g,s-8,yy-8,20,20,'#c9965a',2);g.fillStyle='#fff';g.fillRect(s-8,yy,20,3);}else{dot(g,s,yy+3,8,'#a8743f',2);dot(g,s,yy-6,6,'#a8743f',2);}});}
 }}
// the bus that fell asleep on its side
prop({x:8392,y:3780,w:270,h:120,box:[-112,-66,224,66],paint(g){gShadow(g,8,4,122,14);slab(g,-116,-98,232,34,'#e0a200',10,3.2);slab(g,-116,-72,232,70,'#ffc61a',8,3.2);g.fillStyle='#1d1d26';g.fillRect(-114,-30,228,5);for(let i=0;i<6;i++)slab(g,-94+i*32,-62,25,24,'#9fd2ee',3,2.4);for(const a of[-86,52]){for(const s of[0,30])dot(g,a+s,-96,12,'#1d1a26',2.6),dot(g,a+s,-96,4,'#9aa3b5');}gText(g,'SCHOOL BUS',0,-10,15,'#1d1d26','900 ');gVine(g,[[-120,-4],[-80,-40],[-40,-20],[0,-70],[50,-50],[90,-90],[120,-60]],7,5);}});
thing({x:8392,y:3800,verb:'Knock',title:'The sideways bus',act(){float(8392,3660,'knock knock','#fff',1.4);},text:['Nobody inside. Just 31 juice boxes and one shoe.','A sign in the window: "Bus 4 got everybody out. We walked to Bus 5. All safe! Miss Penny."']});
// one car radio is still talking
car(8395,3575,36,74,'#ff8a3d',true);rise(8412,3570,'over','note');
thing({x:8412,y:3612,r:64,verb:'Listen',title:'Car radio',text:['"...and in traffic, Route 9 is slow today. Route 9 is always slow today. Route 9 has been today for a while."','"...your forecast: purple, with a chance of goo..."','"...caller number nine wins two tickets out of town! Hello? Caller nine? Hello?"']});
light(8412,3570,80,.7,'#ff8a3d');
sight(8390,3320,110,'The Great Traffic Jam','Every car in town, going nowhere, politely.');
think(8390,2900,120,'They all left the doors open...');
thing({x:8290,y:3180,r:64,verb:'Honk',title:'Somebody\'s car',act(){shake=3;float(8310,3130,'HOOOONK','#ffcf3b',1.6);},text:['Something in the bushes honks back.','On the seat: a list. "Kids, dog, blanket, snacks, OTHER snacks." Everything is crossed out. Good job, them.']});
// cars at night: a few headlights are still on
live({x:8390,y:3000,w:200,h:900,z:'glow',draw(g){if(!night())return;g.fillStyle='rgba(255,240,170,.13)';for(const[x,y]of[[8322,2830],[8412,3040],[8367,3250]]){g.beginPath();g.moveTo(x-12,y);g.lineTo(x+12,y);g.lineTo(x+40,y+120);g.lineTo(x-40,y+120);g.closePath();g.fill();}}});
for(const[x,y]of[[8322,2860],[8412,3070],[8367,3280],[8412,3960]])light(x,y,100,.6,'#fff2b0');
// the candy truck
{const R=seeded(77);const bits=[];for(let i=0;i<150;i++){const a=R()*6.283,d=Math.pow(R(),.6)*170;bits.push([8390+Math.cos(a)*d,4215+Math.sin(a)*d*.55,i]);}
 paint('floor',8200,4090,390,250,g=>{for(const[x,y,i]of bits){if(i%3){dot(g,x,y,4,C5[i%5],1.2);}else{slab(g,x-5,y-3,10,6,C5[i%5],2,1.2);g.fillStyle='#fff';g.fillRect(x-1,y-3,2,6);}}});}
prop({x:8392,y:4212,w:230,h:130,box:[-92,-60,184,60],paint(g){gShadow(g,8,2,104,12);for(const a of[-60,34])for(const s of[0,26])dot(g,a+s,-94,12,'#1d1a26',2.6);slab(g,-96,-92,142,88,'#ff9ad1',8,3.2);g.save();rr(g,-96,-92,142,88,8);g.clip();g.fillStyle='#fff';for(let k=0;k<5;k++){g.beginPath();g.moveTo(-96+k*40,-92);g.lineTo(-78+k*40,-92);g.lineTo(-118+k*40,-4);g.lineTo(-136+k*40,-4);g.fill();}g.restore();slab(g,-78,-62,106,30,'#e84a4a',6,2.6);gText(g,'SUGAR RUSH',-25,-41,16,'#fff','900 ');slab(g,46,-80,50,74,'#e84a4a',8,3.2);slab(g,62,-68,26,24,'#9fd2ee',4,2.4);}});
sight(8392,4240,110,'The Sugar Rush Spill','Best. Traffic accident. Ever.');
thing({x:8392,y:4232,r:80,verb:'Taste',title:'A road full of candy',act(){poof(P.x,P.y-10,C5[Math.floor(T)%5],14);float(P.x,P.y-50,'crunch!','#ff9ad1',1.4);},text:['Five second rule. It has been five days. You decide that is close enough.','Grape! No, wait. That one was a rock.']});
note(8246,2596,'Maya','Up Route 9, then northeast to the old radio tower! It is the highest thing around. Jun\'s antenna goes on top. It is very purple there. Follow the orange tape. Hurry! M.');
paint('object',8230,2440,40,150,g=>{for(let i=0;i<4;i++){const y=2560-i*32;g.save();g.translate(8252,y);g.fillStyle='#ff8a3d';g.beginPath();g.moveTo(0,-12);g.lineTo(11,3);g.lineTo(4,3);g.lineTo(4,12);g.lineTo(-4,12);g.lineTo(-4,3);g.lineTo(-11,3);g.closePath();gInk(g,'#ff8a3d',2);g.restore();}});
// a billboard to read on the way out
prop({x:8610,y:4590,w:250,h:170,box:[[-86,-14,18,18],[68,-14,18,18]],paint(g){gShadow(g,6,2,100,8);for(const a of[-80,74])slab(g,a,-70,10,72,'#7a5a3a',1,2.2);slab(g,-118,-164,236,98,'#fff6dc',4,3.2);slab(g,-110,-156,220,82,'#4fc1ff',3,2);dot(g,72,-116,22,'#ffd94a',2);gText(g,'NOW LEAVING',-24,-130,19,'#fff','900 ');gText(g,'MAPLEWOOD',-24,-108,19,'#fff','900 ');gText(g,'(why, though?)',-24,-86,13,'#17338a','900 ');}});
// the railroad crossing: its lights still blink for a train that is not coming
for(const[x,y]of[[8268,4470],[8512,4380]]){prop({x,y,w:60,h:110,r:7,key:'dt crossing',fade:false,paint(g){g.fillStyle=OUT;g.fillRect(-4,-90,8,92);for(const s of[-1,1]){g.save();g.translate(0,-88);g.rotate(s*.7);slab(g,-28,-5,56,10,'#fff',2,2);g.restore();}slab(g,-20,-64,40,14,'#1d1a26',6,2);}});
 live({x,y:y-57,w:60,h:40,z:'glow',draw(g){const s=Math.floor(T*1.6)%2?-1:1;circle(x+s*12,y-57,5,'#ff3b3b');g.globalAlpha=.25;circle(x+s*12,y-57,11,'#ff3b3b');}});}

/* ================================================================
   EAST OF ROUTE 9: mini-mall, gas station, motel
   ================================================================ */
const lot=(x,y,w,h)=>{paint('floor',x,y,w,h,g=>{g.fillStyle='#55516a';g.fillRect(x,y,w,h);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=3;for(let a=40;a<w;a+=74){g.beginPath();g.moveTo(x+a,y+14);g.lineTo(x+a,y+90);g.stroke();}g.lineWidth=3;g.strokeStyle='#8f899c';g.strokeRect(x,y,w,h);});mapArt(g=>{g.fillStyle='#6d6878';g.fillRect(x,y,w,h);});};
lot(8520,3126,790,260);
let ride=0,flash=0;
shop({x:8600,y:2786,w:660,h:334,name:'THE MINI-MALL',neon:'#ff6fae',walls:'#cbbfe0',roof:'#574b78',signCol:'#3a1f5a',door:290,doors:[[290,80]],fh:112,floorCol:'#ded5e6',tile:'#cabfd8',awn:['#ff6fae','#4ff2ff'],
 items:[['shelf',26,52,120,40],['rack',26,116,104,32],['glass',190,54,110,38,'#e0a04c'],['counter',360,54,100,38,'#ff9ad1'],['none',0,0,0,0],['shelf',520,52,110,40,'#4f81bd'],['cab',560,150,40,56,'#e84a4a']],
 draw(g){gText(g,'SHOES (LEFT ONLY)',86,40,11,'#3a220e','900 ');gText(g,'PRETZEL PALACE',245,40,11,'#3a220e','900 ');gText(g,'HATS FOR DOGS',410,40,11,'#3a220e','900 ');gText(g,'CANDLES, SO MANY',576,40,10,'#3a220e','900 ');
  // the broken escalator
  slab(g,36,206,150,62,'#8f899c',3,2.6);for(let i=0;i<9;i++)slab(g,42+i*16,212,14,50,i%2?'#6d6878':'#7d7890',1,1.4);gText(g,'BROKEN. NOW STAIRS.',112,284,10.5,'#7a1f45','900 ');
  dot(g,330,190,44,'#c9c2d6',3);dot(g,330,190,34,'#4fb0d8',2.4);const R=seeded(3);for(let i=0;i<14;i++)dot(g,310+R()*40,172+R()*36,2.4,'#ffcf3b');
  for(let i=0;i<4;i++){g.beginPath();g.arc(208+i*24,64,7,0,6.283);g.strokeStyle='#8a4f1e';g.lineWidth=4;g.stroke();}}});
solid(8930,2976,42);wall(8636,2992,150,62);
live({x:9075,y:2962,w:100,h:90,z:'sort',sortY:2990,update(dt){ride-=dt;},draw(g){g.translate(9075,2990);oval(0,2,26,7,'rgba(10,0,25,.3)');slab(g,-16,-14,32,14,'#ffcf3b',3,2.2);g.rotate(ride>0?Math.sin(T*9)*.22:0);g.beginPath();g.ellipse(0,-30,24,15,0,0,6.283);inked('#5fbf3a',2.6);slab(g,14,-60,14,28,'#5fbf3a',6,2.4);g.beginPath();g.ellipse(27,-60,13,9,0,0,6.283);inked('#5fbf3a',2.4);circle(29,-63,2,OUT);slab(g,-10,-48,20,10,'#e84a4a',4,2);}});solid(9075,2984,16);
live({x:9180,y:2960,w:60,h:60,z:'glow',update(dt){flash-=dt;},draw(g){if(flash<=0)return;g.globalAlpha=Math.min(.85,flash*1.5);circle(9180,2965,60,'#fff');}});
sight(8930,3080,80,'The Mini-Mall','Four shops! It is VERY mini.');
thing({x:9075,y:3006,r:50,verb:'Ride',title:'Dino Ride: 1 coin',act(){ride=5;float(9075,2900,'boing, boing, rawr','#7dff9b',2.4);},text:['You are too big for this ride. You ride it anyway.','It plays a song. The song is just the word DINO.']});
thing({x:9180,y:3010,r:46,verb:'Smile',title:'Photo booth',act(){flash=.9;},text:['FLASH! Four photos: you blinking, you blinking, you sneezing, and a purple thing behind you waving.','FLASH! Oh no. The purple thing is better at this than you.']});
thing({x:8712,y:2968,r:40,title:'The escalator',text:['It stopped working, so now it is just stairs. It also does not go anywhere. So now it is just a bench.']});
for(const[x,y,c]of[[8566,3146,'#9b59b6'],[8788,3150,'#f0ad4e'],[9084,3146,'#4f81bd']])car(x,y,36,74,c,x===8788);
paint('object',8940,3290,120,60,g=>{for(let i=0;i<4;i++){slab(g,8950+i*17,3300,24,22,'#c9cdd6',3,2);g.strokeStyle='#8f99ab';g.lineWidth=1.4;for(let k=0;k<3;k++){g.beginPath();g.moveTo(8953+i*17,3305+k*6);g.lineTo(8971+i*17,3305+k*6);g.stroke();}}});wall(8950,3300,76,24);
for(const[x,y]of[[8540,3370],[8900,3378],[9290,3370]])lamp(x,y);
// GAS STATION
paint('floor',8520,3560,640,250,g=>{g.fillStyle='#8f899c';rr(g,8524,3564,632,242,14);g.fill();g.fillStyle='rgba(30,20,40,.3)';for(const[x,y]of[[8720,3700],[8640,3760],[8820,3680]])gOval(g,x,y,24,11,'rgba(30,20,40,.3)');});
prop({x:8720,y:3752,w:330,h:200,box:[[-120,-16,20,18],[100,-16,20,18]],paint(g){for(const s of[-1,1])slab(g,s*110-8,-120,16,122,'#e9e4f5',2,2.8);slab(g,-156,-190,312,62,'#e84a4a',5,3.2);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(-150,-184,300,7);slab(g,-156,-134,312,28,'#fff',4,3);gText(g,'ZOOM JUICE GAS',0,-113,20,'#e84a4a','900 ');}});
for(const x of[8670,8770])prop({x,y:3716,w:46,h:74,box:[-15,-22,30,22],key:'dt pump',paint(g){gShadow(g,4,1,18,5);slab(g,-15,-62,30,62,'#ffcf3b',5,2.6);slab(g,-10,-55,20,14,'#2a2440',2,1.8);gText(g,'0.00',0,-45,8,'#7dff9b','900 ');g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.moveTo(15,-40);g.quadraticCurveTo(26,-20,15,-8);g.stroke();}});
let slush=0;
shop({x:8890,y:3580,w:250,h:190,name:'SNACK SHACK',neon:'#ffcf3b',walls:'#f2e2b0',roof:'#c0504d',awn:['#e84a4a','#fff'],fh:94,floorCol:'#e9e4da',tile:'#d9d0c0',items:[['shelf',22,50,90,30],['cab',140,50,30,42,'#4fc1ff'],['cab',176,50,30,42,'#ff4d8d'],['counter',24,104,70,30,'#e84a4a']]});
live({x:9060,y:3650,w:120,h:50,z:'under',update(dt){slush-=dt;},draw(g){for(const[x,c]of[[9045,'#4fc1ff'],[9081,'#ff4d8d']]){g.save();g.translate(x,3642);g.rotate(T*(slush>0?9:1.4));g.fillStyle=c;for(let i=0;i<3;i++){g.rotate(2.094);g.beginPath();g.ellipse(4,0,5,2.6,0,0,6.283);g.fill();}g.restore();}}});
thing({x:9064,y:3690,verb:'Slush',title:'Slush machine',act(){slush=3;float(9064,3610,'BRAIN FREEZE!','#4fc1ff',2);},text:['Flavors: BLUE and LOUD RED. You mix them. Now it is GLOOM.','Your tongue is purple now. You blend in.']});
car(8606,3680,36,74,'#5cb85c',true);
// THE SLEEPY BEAR MOTEL: three rooms, a pool and a sign that cannot decide
trail([[8506,4186],[8640,4190],[8900,4188],[9200,4196]],34,'#b9b2c4','#8f899c');
car(9205,4100,36,74,'#8064a2');
for(const x of[9030,9080])prop({x,y:4290,w:50,h:56,box:[-14,-40,28,40],key:'dt lounger',paint(g){gShadow(g,4,0,18,5);slab(g,-14,-44,28,44,'#fff',4,2.4);g.fillStyle='#ff6fae';for(let k=0;k<4;k++)g.fillRect(-12,-40+k*10,24,5);}});
const M0={roof:'#6a5a8a',walls:'#8fc4c9',floorCol:'#a87a8a',fh:80};
shop({...M0,x:8660,y:3990,w:176,h:180,name:'ROOM 1',items:[['bed',24,52,52,70,'#4f81bd'],['counter',110,54,44,30]],draw(g){slab(g,116,56,32,16,'#2a2440',2);}});
shop({...M0,x:8836,y:3990,w:176,h:180,name:'ROOM 2',items:[],rug:[26,60,124,80,'#ff9ad1'],draw(g){for(const[a,b,c]of[[40,70,'#fff'],[72,62,'#9fd8ff'],[108,70,'#ffcf3b'],[34,100,'#ff9ad1'],[140,96,'#fff']])slab(g,a-20,b-10,40,24,c,9,2.4);gText(g,'FORT! NO GROWNUPS',88,40,10,'#3a220e','900 ');}});
shop({...M0,x:9012,y:3990,w:176,h:180,name:'ROOM 3',items:[['bed',70,54,64,76,'#8064a2']]});
CHESTS.push({x:8924,y:4078,goo:50,inside:true});
thing({x:8720,y:4128,r:44,title:'Room 1',text:['The bed is perfect. There is a mint on the pillow. There is now no mint on the pillow.']});
live({x:9114,y:4066,w:120,h:120,z:'under',draw(g){const b=Math.sin(T*1.6)*3;g.beginPath();g.ellipse(9114,4056,17,13,0,0,6.283);inked('#86a877',2.6);for(const s of[-1,1]){g.strokeStyle=OUT;g.lineWidth=2;g.beginPath();g.arc(9114+s*6,4055,3,.2,2.9);g.stroke();}slab(g,9084,4066-b,60,48+b,'#8064a2',9,2.6);for(let i=0;i<3;i++){const q=(T*.4+i/3)%1;g.globalAlpha=1-q;g.font='900 '+(10+q*9)+'px Nunito,sans-serif';g.fillStyle='#fff';g.fillText('Z',9134+q*18,4050-q*34);}g.globalAlpha=1;}});
thing({x:9060,y:4126,r:46,verb:'Whisper',title:'DO NOT DISTURB',act(){float(9114,4016,'mmf... five more minutes...','#c9f0b0',2.4);},text:['A shambler is asleep in the bed. It has a tiny teddy bear. You tiptoe.','It paid for the whole week.']});
sight(9100,4190,70,'The Sleepy Bear Motel','One guest. It snores.');
paint('floor',8680,4200,320,130,g=>{g.fillStyle='#d9cdb0';rr(g,8690,4206,300,118,16);g.fill();rr(g,8716,4222,248,86,34);gInk(g,'#e9f7ff',3);rr(g,8724,4229,232,72,30);gInk(g,'#4fc1e8',2);});wall(8722,4230,236,74,'water');
live({x:8840,y:4265,w:240,h:80,z:'under',draw(g){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;for(let i=0;i<4;i++){const x=8760+i*50+Math.sin(T+i)*6;g.beginPath();g.moveTo(x-10,4250+i%2*30);g.quadraticCurveTo(x,4246+i%2*30,x+10,4250+i%2*30);g.stroke();}const x=8840+Math.sin(T*.4)*70,y=4266+Math.cos(T*.7)*14;oval(x,y+8,16,5,'rgba(0,40,80,.3)');g.beginPath();g.ellipse(x,y,15,10,0,0,6.283);inked('#ffd94a',2.4);g.beginPath();g.arc(x+9,y-11,8,0,6.283);inked('#ffd94a',2.4);circle(x+11,y-13,1.6,OUT);oval(x+18,y-9,5,2.6,'#ff8a3d');}});
light(8840,4265,150,.8,'#4fc1ff');
let vac=true;
prop({x:9260,y:4240,w:200,h:270,r:16,paint(g){gShadow(g,8,0,36,9);for(const s of[-1,1])slab(g,s*16-5,-150,10,152,'#5c5878',1,2.4);slab(g,-88,-262,176,116,'#2a1f45',12,3.4);dot(g,-46,-210,26,'#a8743f',2.8);for(const s of[-1,1]){dot(g,-46+s*20,-232,9,'#a8743f',2.6);g.strokeStyle=OUT;g.lineWidth=2.4;g.beginPath();g.arc(-46+s*9,-212,4,.2,2.9);g.stroke();}gOval(g,-46,-200,10,7,'#e0b98a');gOval(g,-46,-203,4,3,OUT);gText(g,'SLEEPY',32,-222,21,'#ffcf3b','900 ');gText(g,'BEAR',32,-200,21,'#ffcf3b','900 ');slab(g,-76,-176,152,24,'#1c1230',4,2);}});
live({x:9260,y:4060,w:240,h:160,z:'glow',draw(g){const f=Math.sin(T*27)*Math.sin(T*3.1)>.5?.35:1;g.textAlign='center';g.font='900 17px Nunito,sans-serif';g.fillStyle=vac?'#7dff9b':'#ff6b8b';g.globalAlpha=f;g.fillText(vac?'VACANCY':'NO VACANCY',9260,4082);const d=darkness();if(d<.05)return;g.strokeStyle='#ff6fae';for(const[l,a]of[[14,.15],[7,.3],[2.5,1]]){g.globalAlpha=a*f;g.lineWidth=l;rr(g,9172,3978,176,116,12);g.stroke();}g.globalAlpha=d;g.fillStyle='#ffe08a';g.font='900 21px Nunito,sans-serif';g.fillText('SLEEPY',9292,4018);g.fillText('BEAR',9292,4040);}});
light(9260,4050,190,.85,'#ff6fae');
thing({x:9260,y:4256,verb:'Flip switch',title:'The motel sign',up:120,act(){vac=!vac;float(9260,3960,'bzzzt!',vac?'#7dff9b':'#ff6b8b',1.4);},text:['VACANCY. NO VACANCY. VACANCY. You are in charge of the whole motel now.']});
CAMPS.push({x:8580,y:3895,name:'Route 9 Camp'});
think(8620,4350,80,'Somebody is snoring. Is it me?');

/* ================================================================
   STREET LIFE: traffic lights, lamps, parked cars, steam, market
   ================================================================ */
for(const[x,y]of[[5354,3384],[6154,3384],[7554,3384]]){prop({x,y,w:40,h:112,r:7,key:'dt signal',fade:false,paint(g){gShadow(g,4,2,14,5);g.fillStyle=OUT;g.fillRect(-4,-70,8,72);slab(g,-11,-108,22,46,'#2a2440',5,2.6);}});
 const now=()=>{const q=(T+x*.01)%9;return q<4?2:q<5?1:0;};
 live({x,y:y-86,w:40,h:60,z:'sort',sortY:y+.1,draw(g){for(let i=0;i<3;i++)circle(x,y-99+i*14,5,now()===i?['#ff4d4d','#ffcf3b','#5dff7a'][i]:'#4a4560');}});
 live({x,y:y-86,w:60,h:80,z:'glow',draw(g){if(!night())return;const i=now(),c=['#ff4d4d','#ffcf3b','#5dff7a'][i];circle(x,y-99+i*14,5,c);g.globalAlpha=.3;circle(x,y-99+i*14,14,c);}});}
streetSign(5230,3520,'MAIN ST');streetSign(7440,2738,'LANTERN ST');streetSign(6160,4140,'DEPOT ST');streetSign(5352,2738,'ACORN ST');
for(const[x,y]of[[5360,3526],[5700,3392],[6590,3392],[7126,3392],[7988,3392],[8262,3520],[5240,2900],[5240,3150],[5240,3700],[5240,4000],[5620,2740],[6040,2740],[6240,2740],[6900,2740],[7560,2740],[8000,2740],[5640,4270],[6400,4270],[6900,4270],[7560,4270],[8000,4270],[7550,3640],[7550,2950]])lamp(x,y);
for(const[x,y]of[[5426,3390],[6910,3390],[5786,3390]])planter(x,y);for(const[x,y]of[[5385,3032],[6120+60,3060],[7420,3130],[7900,3030]])planter(x,y);
trash(6040,3370);trash(6860,3392);trash(7550,3000);mailbox(6150,3530);mailbox(7970,3392);mailbox(5350,4128);
for(const[x,y,w,h,c,o]of[[5400,2672,74,34,'#9b59b6'],[5900,2624,74,34,'#f0ad4e'],[6420,2672,74,34,'#5cb85c'],[7180,2624,74,34,'#4f81bd',1],[7900,2672,74,34,'#e8e8e8'],[5304,3060,34,72,'#4f81bd'],[5254,3780,34,72,'#e84a4a'],[7504,2840,34,72,'#5c6370',1],[7454,3700,34,72,'#ffcf3b'],[6104,3880,34,72,'#3a9aa0'],[5560,3402,74,34,'#ff9ad1'],[7760,3462,74,34,'#5c6370'],[5480,4162,74,34,'#8064a2'],[6700,4212,74,34,'#e84a4a'],[7820,4162,74,34,'#5cb85c',1]])car(x,y,w,h,c,o);
// parking for the market, with stalls and a giant pumpkin on a scale
stall(6260,4330,'#e84a4a',['#f08a2c','#e0702c'],3);stall(7500+60,4350,'#2b9a6e',['#e84a4a','#7ed957'],5);stall(7700,4350,'#ffcf3b',['#8064a2','#ff9ad1','#fff'],6);stall(7840,4350,'#4fc1ff',['#ffcf3b','#7ed957'],7);
prop({x:7990,y:4362,w:120,h:100,box:[-44,-40,88,40],paint(g){gShadow(g,6,2,54,9);slab(g,-50,-14,100,16,'#9aa3b5',3,2.6);for(const[a,r]of[[-30,24],[30,24],[-14,28],[14,28]]){g.beginPath();g.ellipse(a,-44,r,34,0,0,6.283);gInk(g,'#f08a2c',2.6);}slab(g,-5,-94,11,18,'#4fa04a',3);slab(g,-20,-12,40,12,'#fff',2,1.6);gText(g,'TOO BIG',0,-2,8.5,'#c0392b','900 ');}});
thing({x:7990,y:4382,r:58,title:'Prize pumpkin',text:['The scale only goes up to 500. The needle has fallen off. The farmer just wrote "yes."']});
// steam from a manhole, and newspapers blowing down the street
for(const[x,y]of[[6095,3450],[7495,3300],[5295,4205]]){paint('floor',x-20,y-16,40,32,g=>{g.beginPath();g.ellipse(x,y,16,11,0,0,6.283);gInk(g,'#6d6878',2.4);g.strokeStyle=OUT;g.lineWidth=1.5;for(const k of[-5,0,5]){g.beginPath();g.moveTo(x-9,y+k);g.lineTo(x+9,y+k);g.stroke();}});rise(x,y-4,'sort','steam');}
live({x:6800,y:3450,w:3000,h:120,z:'under',draw(g){for(let i=0;i<4;i++){const x=5360+((T*(34+i*9)+i*760)%2880),y=3444+i*14+Math.sin(T*2+i)*7;if(Math.abs(x-P.x)>700)continue;g.save();g.translate(x,y);g.rotate(Math.sin(T*3+i)*.8);slab(g,-9,-6,18,12,'#f4f0e6',1,1.4);g.fillStyle='#8f899c';g.fillRect(-6,-3,12,2);g.fillRect(-6,1,8,2);g.restore();}}});
paint('floor',7560,3400,600,100,g=>sprayText(g,'EVERYBODY OUT! →',7690,3462,'rgba(255,207,59,.8)',26,0));

/* ---------- trees, animals and monsters ---------- */
keepClear(6090,4300,3510,170);keepClear(8470,4400,290,230);keepClear(5330,4180,220,350);keepClear(9150,3950,220,330);
for(const[x,y]of[[5620,2580],[5880,2580],[6440,2590],[6700,2590],[7210,2590],[7820,2590],[5560,3896],[5790,4120]])tree(x,y);
const inDt=(x,y)=>x>4830&&x<9540&&y>2420&&y<4740;
for(const[x,y,w,h,n,s]of[[4830,2430,390,300,16,1],[4820,3310,30,240,3,2],[5380,2430,2850,40,14,3],[4830,4560,3400,170,46,4],[7560,4450,690,110,8,5],[8530,2430,1000,310,30,6],[9310,2760,220,1960,42,7],[8540,4480,760,230,18,8],[9180,3540,130,380,6,9]])grove({x,y,w,h,n,kinds:x>8500?['leafy','leafy','dead']:['dt maple','leafy','dt maple'],size:[25,36],inside:inDt,seed:4400+s});
critters('crow',8400,3900,90,5);critters('crow',7700,4560,70,4);critters('firefly',6300,4600,200,9);critters('bunny',5000,4640,70,3);critters('butterfly',5700,3700,120,5);critters('firefly',9000,4560,160,7);
SPAWNS.push(
 ['sham',5295,2860],['sham',5310,2790],                    // window shopping on Acorn Street
 ['crit',6560,2660],['crit',6600,2690],['sham',6100,2560], // Pickle Street
 ['sham',7490,3010],['armor',7500,3080],                   // Lantern Street
 ['crit',7770,4205],['crit',7740,4225],['spit',7930,4000], // sniffing around the museum hedge
 ['armor',7640,3455],                                      // guarding Main Street from traffic
 ['sham',8870,3260],['sham',9200,3280],['armor',9250,3340],// shopping carts at the mini-mall
 ['crit',9220,3480],['crit',9250,3510],['spit',9330,3860], // behind the gas station
 ['sham',7380,4490],['sham',6500,4590]);                   // waiting for the train
})();

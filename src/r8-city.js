/* ================================================================
   THE FALLEN CITY: the land on the other side of the swirl
   A big city where a giant robot moved in and ate all the cars. Everybody left on the night train.
   It's a hard place, for an Eli who has already beaten Glord. The monsters are in citymonsters.js,
   the boss is in krankor.js, and the swirl is in portal.js. Parts of this file:
     STREETS, PAVEMENT, HELPERS, TOWERS, SHOPS Eli can walk into, STATUE PARK, THE CRATER,
     THE STADIUM, THE LAST GARDEN, THE BROKEN HIGHWAY, then cars, lamps, notes, goo and campfires.
   ================================================================ */
(()=>{
const X=CITY.x,Y=CITY.y;
/* ---------- STREETS ---------- */
ROADS.push(
 [40,9250,3520,120],    // Broadway, from the last stop to the stadium
 [120,8500,4560,90],    // North Street
 [120,10200,4560,90],   // South Street
 [900,8060,100,2680],   // Rust Avenue
 [2300,8060,100,2680],  // Fifth Avenue
);
area(CITY.name,X,Y,CITY.w,CITY.h);
area('Statue Park',1030,9400,1240,770);area('Krankor Stadium',3540,8860,1240,920);area('The Last Garden',120,10310,770,480);

/* ---------- PAVEMENT ---------- */
// made of patches of 256, like the grass, so the pieces fit together
for(let a=0;a<CITY.w;a+=256)for(let b=0;b<CITY.h;b+=256){
 const x=X+a,y=Y+b;
 paint('ground',x,y,256,256,g=>{
  const R=seeded(x*13+y*7);g.fillStyle='#74768a';g.fillRect(x,y,257,257);
  for(let i=0;i<16;i++){const u=Math.floor(R()*8)*32,v=Math.floor(R()*8)*32;g.fillStyle=R()<.5?'rgba(255,255,255,.07)':'rgba(20,10,40,.1)';g.fillRect(x+u,y+v,32,32);}
  g.strokeStyle='rgba(30,22,50,.2)';g.lineWidth=1.5;g.beginPath();for(let i=0;i<256;i+=32){g.moveTo(x+i,y);g.lineTo(x+i,y+256);g.moveTo(x,y+i);g.lineTo(x+256,y+i);}g.stroke();
  for(let i=0;i<3;i++){const u=x+30+R()*190,v=y+30+R()*190;g.strokeStyle='rgba(25,18,40,.45)';g.lineWidth=1.8;g.beginPath();g.moveTo(u,v);for(let k=1;k<5;k++)g.lineTo(u+(R()-.5)*50,v+(R()-.5)*50);g.stroke();}
  for(let i=0;i<4;i++){const u=x+12+R()*230,v=y+12+R()*230;g.fillStyle=R()<.5?'#4f9a4a':'#6fbf5a';for(let k=-1;k<2;k++){g.beginPath();g.moveTo(u+k*3-1.5,v);g.lineTo(u+k*5,v-9-R()*4);g.lineTo(u+k*3+1.5,v);g.fill();}}   // weeds in the cracks
  for(let i=0;i<4;i++){g.fillStyle=['#d9d3c4','#e9b0a0','#cfd8e8'][i%3];g.save();g.translate(x+10+R()*236,y+10+R()*236);g.rotate(R()*3);g.fillRect(-4,-3,8,6);g.restore();}                       // litter
 });}

/* ---------- HELPERS ---------- */
const C5=['#e84a4a','#ffcf3b','#4fc1ff','#7ed957','#ff9ad1'];
const slab=(g,x,y,w,h,col,r,lw)=>{rr(g,x,y,w,h,r||3);gInk(g,col,lw||2.2);};
const dot=(g,x,y,r,col,lw)=>{g.beginPath();g.arc(x,y,r,0,6.283);lw?gInk(g,col,lw):(g.fillStyle=col,g.fill());};
const blob=(g,x,y,rx,ry,col,lw)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.283);lw?gInk(g,col,lw):(g.fillStyle=col,g.fill());};
// furniture: a light top and a darker front. It's solid too when "hard" is on
function box(g,x,y,w,h,f,col){g.fillStyle='rgba(10,0,25,.22)';g.fillRect(x+4,y+5,w,h);slab(g,x,y,w,h,darker(col,.25),3,2.4);slab(g,x,y,w,h-f,col);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x+3,y+3,w-6,2.5);}
function car(x,y,w,h,col,bite){
 wall(x,y,w,h,'car');paint('object',x-26,y-26,w+56,h+56,g=>{
  if(!bite){paintCar(g,x,y,w,h,col);return;}
  // somebody took a bite: only the part up to the tooth marks gets painted
  const n=w>h,L=n?w:h,W=n?h:w,cut=L*(1-bite),R=seeded(x+y),edge=[];for(let i=0;i<=8;i++)edge.push([cut+(i%2?-9:4),i/8*(W+10)-5]);
  const at=(a,b)=>n?[x+a,y+b]:[x+b,y+a];
  g.save();g.beginPath();g.moveTo(...at(-24,-20));g.lineTo(...at(cut,-20));for(const e of edge)g.lineTo(...at(...e));g.lineTo(...at(cut,W+24));g.lineTo(...at(-24,W+24));g.closePath();g.clip();paintCar(g,x,y,w,h,col);g.restore();
  g.strokeStyle=OUT;g.lineWidth=3;g.lineJoin='round';g.beginPath();edge.slice(1,8).forEach((e,k)=>g.lineTo(...at(...e)));g.stroke();
  for(let i=0;i<7;i++){g.fillStyle=['#c9ced8','#7d8290',col][i%3];const q=at(cut+6+R()*(L-cut),R()*W);g.fillRect(q[0],q[1],5,3);}
 });
}
function rubble(x,y,s){const r=26*s;prop({x,y,w:84*s,h:52*s,r:r*.8,ry:6,fade:false,key:'rubble'+s,paint(g){g.scale(s,s);blob(g,3,2,36,12,'rgba(10,0,25,.28)');for(const[a,b,q,c]of[[-20,-4,15,'#7f7a86'],[18,-3,16,'#8d8894'],[-2,-14,18,'#9c97a3'],[6,2,12,'#a9a4ae']]){g.beginPath();for(let i=0;i<6;i++)g.lineTo(a+Math.cos(i*1.05+a)*q*(i%2?1:.8),b+Math.sin(i*1.05+a)*q*.75);g.closePath();gInk(g,c,2.4);}g.strokeStyle='#b0622e';g.lineWidth=2.6;g.beginPath();g.moveTo(-8,-20);g.lineTo(-13,-34);g.moveTo(8,-18);g.quadraticCurveTo(12,-32,20,-32);g.stroke();}});}
// a barrel with a fire in it. Somebody has to keep the city warm
function barrel(x,y){solid(x,y-4,13);light(x,y-20,190,.85,'#ff9a3d');live({x,y,w:60,h:110,draw(g){
 oval(x,y+2,16,6,'rgba(10,0,25,.3)');rr(g,x-12,y-28,24,30,4);inked('#7a4a38',2.4);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.beginPath();g.moveTo(x-12,y-18);g.lineTo(x+12,y-18);g.moveTo(x-12,y-8);g.lineTo(x+12,y-8);g.stroke();oval(x,y-28,12,4,'#2a1410');
 for(let i=0;i<4;i++){const q=(T*1.4+i*.25+x*.01)%1;circle(x+Math.sin(T*4+i*2)*4,y-30-q*26,(1-q)*8+1,q<.35?'#ffe27a':'#ff7a2b');}}});}
function lamp(x,y,on){solid(x,y-2,6);prop({x,y,w:70,h:118,key:'city lamp'+(on?1:0),fade:false,paint(g){blob(g,2,1,11,4,'rgba(10,0,25,.3)');slab(g,-4,-104,8,104,'#4b4d5e',2);slab(g,-8,-10,16,11,'#3a3b4a',3);slab(g,-4,-110,32,7,'#4b4d5e',3);slab(g,14,-104,18,7,on?'#ffe9a8':'#6a6c7c',3);}});if(on)light(x+22,y-40,210,.8,'#ffd98a');}

/* ---------- TOWERS ----------
   tower(x,y,w,h,{f: how tall the front is, col, top: color of the roof, kind, sign}). All of it is solid */
function tower(x,y,w,h,o){
 const f=o.f||h*.62;wall(x,y,w,h);keepClear(x-10,y-10,w+20,h+20);
 paint('object',x-10,y-34,w+40,h+58,g=>{
  const R=seeded(x*3+y),fy=y+h-f,col=o.col||'#8a8fa8',rc=o.top||darker(col,.25);
  g.fillStyle='rgba(10,0,25,.32)';g.fillRect(x+12,y+16,w+10,h);
  slab(g,x,y,w,h-f+4,rc,2,3);g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=5;g.strokeRect(x+8,y+8,w-16,h-f-10);
  // things on the roof
  for(let i=0;i<Math.floor(w/120)+1;i++){const a=x+22+R()*(w-80),b=y+18+R()*Math.max(1,h-f-62);if(h-f<60)break;if(R()<.35){dot(g,a+20,b+20,15,'#7a5236',2.6);dot(g,a+20,b+15,14,'#a8743f',2.4);}else{slab(g,a,b,38,26,'#c9c4d4');g.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<3;k++)g.fillRect(a+5,b+6+k*6,28,2.5);}}
  slab(g,x,fy,w,f,col,2,3);
  // windows: some lit by goo, some broken
  const nx=Math.max(2,Math.round((w-20)/38)),ny=Math.max(1,Math.round((f-54)/36)),sx=(w-20)/nx,sy=(f-54)/ny;
  for(let b=0;b<ny;b++)for(let a=0;a<nx;a++){const u=x+10+a*sx+4,v=fy+12+b*sy,q=R(),c=q<.1?'#5ff5cf':q<.2?'#ffd66b':q<.42?'#1d1830':'#39406a',ww=sx-8,hh=sy-10;
   slab(g,u,v,ww,hh,c,2,2);if(q>=.42){g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=2.4;g.beginPath();g.moveTo(u+4,v+hh-4);g.lineTo(u+ww*.5,v+4);g.stroke();}
   else if(q>.2){g.fillStyle='#8fa6c9';g.beginPath();g.moveTo(u+1,v+hh-1);g.lineTo(u+ww*.3,v+hh*.45);g.lineTo(u+ww*.5,v+hh-1);g.lineTo(u+ww*.8,v+hh*.6);g.lineTo(u+ww-1,v+hh-1);g.fill();}
   if(o.kind==='bricks'){g.fillStyle=lighter(col,.35);g.fillRect(u-2,v+hh,ww+4,4);}}
  if(o.kind==='bricks'){g.strokeStyle='rgba(40,10,20,.18)';g.lineWidth=1.3;g.beginPath();for(let b=fy+8;b<y+h;b+=9){g.moveTo(x+2,b);g.lineTo(x+w-2,b);}g.stroke();}
  if(o.kind==='glass'){g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(x+w*.15,y+h);g.lineTo(x+w*.45,fy);g.lineTo(x+w*.62,fy);g.lineTo(x+w*.32,y+h);g.fill();}
  // the shut front door
  const dx=x+w*(o.door??.5)-30;slab(g,x+4,y+h-36,w-8,34,darker(col,.22),2,2.2);slab(g,dx,y+h-38,60,38,'#2a2440',2,2.6);g.strokeStyle='#8a8fa8';g.lineWidth=2;g.beginPath();g.moveTo(dx+30,y+h-37);g.lineTo(dx+30,y+h);g.stroke();
  if(R()<.6){g.save();g.translate(dx+30,y+h-19);for(const a of[.35,-.3]){g.rotate(a);slab(g,-36,-5,72,10,'#a8743f',1,2);}g.restore();}
  if(o.sign){g.font='900 19px Nunito,sans-serif';const tw=g.measureText(o.sign).width+30;slab(g,x+w/2-tw/2,y+h-70,tw,28,o.signCol||'#2a1f45',5,2.6);gText(g,o.sign,x+w/2,y+h-50,19,o.ink||'#ffe9a8','900 ');}
  // a corner that somebody big leaned on
  if(o.bite){g.beginPath();g.moveTo(x+w+6,y-6);for(let i=0;i<7;i++)g.lineTo(x+w-o.bite*(1-i/7)*(i%2?1:.72),y-6+i*o.bite*.2);g.lineTo(x+w+6,y+o.bite*1.3);g.closePath();g.fillStyle='#5b5a6c';g.fill();g.lineWidth=2.6;g.strokeStyle=OUT;g.stroke();g.strokeStyle='#b0622e';g.lineWidth=3;for(let i=1;i<5;i++){g.beginPath();g.moveTo(x+w-o.bite*(1-i/7)*.8,y+i*o.bite*.2);g.lineTo(x+w-o.bite*(1-i/7)*.8+14,y+i*o.bite*.2-10);g.stroke();}}
 });
 mapArt(g=>{g.fillStyle=o.col||'#8a8fa8';g.fillRect(x,y,w,h);g.fillStyle='rgba(10,0,25,.35)';g.fillRect(x,y+h-f,w,f);});
}
// between North Street and the wall of fog
tower(540,8070,290,370,{col:'#9a6a5a',kind:'bricks'});
tower(1040,8070,360,370,{col:'#5f7fae',kind:'glass',sign:'BIG BANK'});
tower(1480,8070,290,370,{col:'#a89a86'});
tower(2880,8070,330,370,{col:'#8a5f8f',kind:'bricks'});
tower(3300,8070,300,370,{col:'#6f8f8a',kind:'glass',bite:90});
tower(4240,8070,320,370,{col:'#a5705a',kind:'bricks'});
// between North Street and Broadway
tower(80,8650,300,530,{col:'#6a7296',f:350,kind:'glass',sign:'SKY OFFICES'});
tower(1050,8650,240,250,{col:'#b0805a',kind:'bricks'});
tower(1390,8650,440,240,{col:'#7d86a8'});
tower(1980,8650,260,530,{col:'#5a8296',f:380,kind:'glass',sign:'HOTEL ANNEX'});
tower(2430,8650,150,520,{col:'#9a7a9a',f:330,kind:'bricks'});
tower(3270,8960,230,220,{col:'#a89a86',sign:'PARKING'});
// between Broadway and South Street
tower(80,9760,300,370,{col:'#a5705a',kind:'bricks',sign:'BUS DEPOT'});
tower(500,9470,330,300,{col:'#6f7fa8'});
tower(500,9860,330,280,{col:'#8f8a6a',kind:'bricks'});
tower(2450,9440,290,330,{col:'#5f8a9a',kind:'glass'});
tower(2450,9850,300,290,{col:'#9a6a7a',kind:'bricks',sign:'SOCK WORLD'});
tower(2860,9860,380,280,{col:'#7a7fa0'});
// south of South Street
tower(1050,10350,370,370,{col:'#7a6a9a',kind:'glass',sign:'CITY MUSEUM OF CITIES'});
tower(1500,10350,290,350,{col:'#a8806a',kind:'bricks'});
tower(1880,10350,350,370,{col:'#6a86a0'});

/* ---------- SHOPS Eli can walk into ---------- */
function shop(o){
 const r=room({x:o.x,y:o.y,w:o.w,h:o.h,sign:o.sign,signCol:o.signCol||'#2a1f45',signInk:o.neon,wallCol:o.walls,roofCol:o.roof,floorCol:o.floorCol,plain:o.tile,doors:[{side:'s',at:o.door??o.w/2-32,w:64}],
  floor(g){if(o.tile){for(let a=0;a<o.w;a+=26)for(let b=0;b<o.h;b+=26)if((a+b)/26%2){g.fillStyle=o.tile;g.fillRect(o.x+a,o.y+b,26,26);}}for(const[a,b,w,h,f,c]of o.items)box(g,o.x+a,o.y+b,w,h,f,c);if(o.draw)o.draw(g,o.x,o.y);}});
 for(const[a,b,w,h]of o.items)wall(o.x+a,o.y+b,w,h,'room');
 const cx=o.x+(o.door??o.w/2-32)+32;light(o.x+o.w/2,o.y+o.h*.6,170,.8,o.neon);
 // the sign still works. The electric company never found out that everybody left
 live({x:cx,y:o.y+o.h-46,w:o.w,h:70,z:'glow',draw(g){const d=darkness();if(d<.05||r.al<.1)return;const f=Math.sin(T*29+cx)*Math.sin(T*3.1+cx)>.5?.25:1;g.globalAlpha=d*r.al*f;g.font='900 18px Nunito,sans-serif';g.textAlign='center';g.lineJoin='round';g.strokeStyle=o.neon;g.lineWidth=6;g.globalAlpha*=.4;g.strokeText(o.sign,cx,o.y+o.h-46);g.globalAlpha=d*r.al*f;g.fillStyle='#fff';g.fillText(o.sign,cx,o.y+o.h-46);}});
 return r;
}
shop({x:160,y:8250,w:300,h:220,sign:'CITY NEWS',neon:'#8fe3ff',walls:'#cfd4e4',roof:'#5f6a8f',items:[[30,60,90,40,12,'#c98b4e'],[180,60,90,40,12,'#c98b4e'],[30,130,70,34,12,'#9aa3b5'],[212,126,58,44,14,'#8f97a8']],
 draw(g,x,y){for(let i=0;i<9;i++){g.save();g.translate(x+130+i*7%40,y+100+i*9);g.rotate(i);slab(g,-9,-6,18,12,'#f4f1e6',1,1.4);g.fillStyle='#555';g.fillRect(-6,-3,12,2);g.fillRect(-6,1,8,1.5);g.restore();}}});
shop({x:480,y:8950,w:300,h:220,sign:'RAT PIZZA',neon:'#ff8a5a',walls:'#e8c9a0',roof:'#b0493f',tile:'rgba(200,60,50,.35)',floorCol:'#efe2c8',items:[[24,56,110,38,14,'#c98b4e'],[212,130,56,40,12,'#e84a4a'],[28,130,50,40,12,'#e84a4a']],
 draw(g,x,y){ // the throne of pizza boxes
  for(let i=0;i<5;i++)box(g,x+176+i%2*4,y+88-i*11,64,18,8,i%2?'#d9b27c':'#c99b60');for(const o of[-1,1])for(let i=0;i<3;i++)box(g,x+204+o*42-12,y+88-i*10,24,16,7,'#d9b27c');slab(g,x+178,y+14,60,34,'#c99b60',3);gText(g,'KING',x+208,y+37,15,'#8a2f1a','900 ');
  g.fillStyle='#ffcf5a';for(const[a,b]of[[120,120],[150,165],[95,175]]){g.beginPath();g.moveTo(x+a,y+b);g.lineTo(x+a+20,y+b+5);g.lineTo(x+a+5,y+b+18);g.fill();}}});wall(640,9000,96,62,'room');
shop({x:1080,y:8960,w:320,h:225,sign:'CHROME DINER',neon:'#ff9ad1',walls:'#d6e4ea',roof:'#7fa3b5',tile:'rgba(40,40,60,.3)',floorCol:'#eef0f4',items:[[30,58,190,34,14,'#d9534f'],[30,136,70,40,10,'#4fb3a5'],[226,136,66,40,10,'#4fb3a5']],
 draw(g,x,y){for(let i=0;i<5;i++)dot(g,x+48+i*38,y+106,8,'#ff9ad1',2);for(let i=0;i<4;i++)blob(g,x+66,y+146-i*4,17,6,i%2?'#b0622e':'#c98048',1.8);dot(g,x+70,y+130,4,'#ffe27a',1.4);}});
shop({x:1520,y:8940,w:340,h:240,sign:'GRAND HOTEL',neon:'#ffe27a',walls:'#ecd9b8',roof:'#8f4a5a',items:[[110,56,120,36,14,'#8a4a2f'],[28,150,60,44,12,'#4f7a5a'],[252,150,60,44,12,'#4f7a5a']],
 draw(g,x,y){g.fillStyle='#a8324a';g.fillRect(x+136,y+94,68,146);g.fillStyle='#ffcf5a';g.fillRect(x+136,y+94,4,146);g.fillRect(x+200,y+94,4,146);for(let i=0;i<4;i++)box(g,x+36+i*5,y+204-i*7,34,20,8,['#8a5a32','#4f81bd','#c9563b','#7a6f8f'][i]);dot(g,x+170,y+54,6,GOLD,2);}});
shop({x:2480,y:8240,w:320,h:225,sign:'ARCADE',neon:'#c08aff',walls:'#4a3d78',roof:'#33285c',floorCol:'#3b2f63',tile:'rgba(255,120,220,.16)',items:[[26,56,36,42,18,'#e84a4a'],[76,56,36,42,18,'#4fc1ff'],[126,56,36,42,18,'#7ed957'],[256,56,36,42,18,'#ffcf3b'],[26,130,80,44,12,'#4fb3a5']],
 draw(g,x,y){for(const[a,c]of[[26,'#ff9ad1'],[76,'#ffe27a'],[126,'#8fe3ff'],[256,'#7dffb0']]){slab(g,x+a+5,y+61,26,15,'#10182c',2);g.fillStyle=c;g.fillRect(x+a+10,y+66,6,5);g.fillRect(x+a+20,y+64,5,5);}}});
for(let i=0;i<4;i++)live({x:2524+[0,50,100,230][i],y:8310,w:40,h:30,z:'under',draw(g){if(!inRoom(P,{x:2480,y:8240,w:320,h:225}))return;g.fillStyle=C5[(i+Math.floor(T*3))%5];g.fillRect(2516+[0,50,100,230][i]+Math.sin(T*3+i)*6,8305,6,6);}});

/* ---------- STATUE PARK ---------- */
paint('floor',1030,9410,1240,750,g=>{softPatch(g,1070,9450,1160,670,'#5f8a4c',31);softPatch(g,1120,9500,1060,570,'#6f9c56',32);
 const R=seeded(77);for(let i=0;i<260;i++){g.fillStyle=R()<.5?'#86b868':'#4f7a40';g.fillRect(1110+R()*1080,9480+R()*600,3,5);}
 g.fillStyle='#a8a3b0';g.fillRect(1590,9400,120,770);g.fillRect(1030,9740,1240,84);dot(g,1650,9640,120,'#a8a3b0');dot(g,1650,9640,104,'#bdb8c6');g.strokeStyle='rgba(60,50,80,.25)';g.lineWidth=2;for(let i=0;i<12;i++){g.beginPath();g.moveTo(1650+Math.cos(i*.524)*50,9640+Math.sin(i*.524)*50);g.lineTo(1650+Math.cos(i*.524)*102,9640+Math.sin(i*.524)*102);g.stroke();}});
mapArt(g=>{g.fillStyle='#6f9c56';g.fillRect(1060,9430,1180,710);});
prop({x:1650,y:9620,w:150,h:240,box:[-56,-40,112,42],key:'mayor',paint(g){
 blob(g,6,2,66,16,'rgba(10,0,25,.3)');slab(g,-56,-52,112,54,'#8d8894',3,3);slab(g,-62,-60,124,16,'#a9a4ae',3,3);slab(g,-40,-38,80,24,'#c9a23a',3);gText(g,'MAYOR BIGSBY',0,-22,10,'#3a2a08','900 ');
 const c='#6fae9a',d='#4d8a78';slab(g,-20,-98,16,42,d,4);slab(g,4,-98,16,42,d,4);g.beginPath();g.moveTo(-34,-94);g.quadraticCurveTo(-40,-160,0,-162);g.quadraticCurveTo(40,-160,34,-94);g.closePath();gInk(g,c,3);
 g.lineCap='round';for(const[w,q]of[[17,OUT],[11,c]]){g.strokeStyle=q;g.lineWidth=w;g.beginPath();g.moveTo(28,-146);g.lineTo(54,-190);g.moveTo(-30,-144);g.lineTo(-44,-112);g.stroke();}dot(g,56,-196,8,c,2.4);
 dot(g,0,-178,22,c,3);slab(g,-24,-204,48,7,d,3);slab(g,-15,-232,30,30,d,3);g.fillStyle=OUT;g.fillRect(-9,-182,4,5);g.fillRect(5,-182,4,5);g.strokeStyle=OUT;g.lineWidth=2.4;g.beginPath();g.arc(0,-174,9,.2,2.9);g.stroke();g.fillStyle='#fff';g.fillRect(-5,-234,9,4);blob(g,8,-206,8,3,'#f4f4f4');}});
// the subway. Something down there is snoring
prop({x:2110,y:9960,w:190,h:120,box:[-80,-64,160,66],key:'subway',paint(g){slab(g,-80,-66,160,68,'#6a6c7c',4,3);slab(g,-66,-54,132,54,'#120b1f',2);for(let i=0;i<5;i++){g.fillStyle=`rgba(150,150,170,${.5-i*.09})`;g.fillRect(-62,-8-i*10,124,5);}for(const o of[-1,1]){slab(g,o*74-4,-104,8,104,'#3f7a58',2);dot(g,o*74,-108,9,'#7dffb0',2.4);}slab(g,-70,-104,140,26,'#2f5f45',4,2.6);gText(g,'SUBWAY',0,-85,18,'#eafff2','900 ');}});
live({x:2110,y:9900,w:160,h:180,z:'over',draw(){for(let i=0;i<3;i++){const q=(T*.4+i/3)%1;ctx.globalAlpha=(1-q)*.8;label('z',2110+Math.sin(q*5+i)*14,9900-q*70,'#d8c9ff',12+q*16);}}});
for(const[x,y]of[[1430,9730],[1830,9730],[1300,9830],[2010,9830]])prop({x,y,w:76,h:40,box:[-32,-14,64,16],key:'city bench',fade:false,paint(g){blob(g,2,2,34,6,'rgba(10,0,25,.25)');slab(g,-32,-28,64,9,'#a8743f',2);slab(g,-32,-14,64,10,'#c08a52',2);for(const o of[-26,20])slab(g,o,-5,6,8,'#3a3b4a',1);}});
grove({x:1070,y:9450,w:1160,h:670,n:22,kinds:['dead','leafy'],size:[24,32],gap:40,seed:81,inside:(x,y)=>Math.abs(x-1650)>150&&Math.abs(y-9780)>70});
critters('pigeon',1650,9700,150,9);

/* ---------- THE CRATER ---------- */
const CR={x:2810,y:8850};
paint('floor',2610,8660,400,390,g=>{const{x,y}=CR;for(const[r,c]of[[172,'#55536a'],[150,'#45425a'],[128,'#2f2b44']]){g.beginPath();for(let i=0;i<26;i++){const a=i/26*6.283,q=r*(1+Math.sin(i*2.7)*.06);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*.94);}g.closePath();g.fillStyle=c;g.fill();if(r===172){g.lineWidth=3;g.strokeStyle=OUT;g.stroke();}}
 g.strokeStyle='#2a2540';g.lineWidth=3;for(let i=0;i<9;i++){const a=i*.7+.2;g.beginPath();g.moveTo(x+Math.cos(a)*165,y+Math.sin(a)*155);g.lineTo(x+Math.cos(a+.08)*182,y+Math.sin(a+.08)*176);g.lineTo(x+Math.cos(a)*195,y+Math.sin(a)*188);g.stroke();}});
solid(CR.x,CR.y,96);light(CR.x,CR.y,330,.9,'#3df5c8');mapArt(g=>{g.fillStyle='#3df5c8';g.beginPath();g.arc(CR.x,CR.y,120,0,6.283);g.fill();});
live({x:CR.x,y:CR.y,w:300,h:280,z:'under',draw(g){oval(CR.x,CR.y,104,96,'#1fae90');oval(CR.x,CR.y,94+Math.sin(T*2)*3,86+Math.sin(T*2)*3,'#3df5c8');for(let i=0;i<7;i++){const q=(T*.5+i*.37)%1,a=i*2.4;circle(CR.x+Math.cos(a)*(20+i*9),CR.y+Math.sin(a)*(18+i*8),q*11,`rgba(234,255,249,${.7*(1-q)})`);}}});

/* ---------- THE STADIUM ---------- */
const S={x:3560,y:8880,w:1140,h:880,t:40,gate:[9225,190]};
wall(S.x,S.y,S.w,S.t);wall(S.x,S.y+S.h-S.t,S.w,S.t);wall(S.x+S.w-S.t,S.y,S.t,S.h);wall(S.x,S.y,S.t,S.gate[0]-S.y);wall(S.x,S.gate[0]+S.gate[1],S.t,S.y+S.h-S.gate[0]-S.gate[1]);
keepClear(S.x-40,S.y-40,S.w+80,S.h+80);
paint('floor',S.x,S.y,S.w,S.h,g=>{const x=S.x+40,w=S.w-80,y=S.y+40,h=S.h-80;for(let i=0;i<13;i++){g.fillStyle=i%2?'#5f9a4c':'#548c43';g.fillRect(x+i*w/13,y,w/13+1,h);}
 g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=6;g.strokeRect(x+26,y+26,w-52,h-52);g.beginPath();g.moveTo(x+w/2,y+26);g.lineTo(x+w/2,y+h-26);g.stroke();g.beginPath();g.arc(x+w/2,y+h/2,96,0,6.283);g.stroke();
 gText(g,'K',x+w/2,y+h/2+44,120,'rgba(255,255,255,.4)','900 ');
 const R=seeded(12);for(let i=0;i<7;i++){const a=x+60+R()*(w-160),b=y+50+R()*(h-120);g.fillStyle='rgba(70,48,30,.35)';for(let k=0;k<6;k++){g.fillRect(a+k*16,b,9,26);g.fillRect(a+k*16,b+54,9,26);}}});   // tank tracks
paint('object',S.x-12,S.y-16,S.w+30,S.h+40,g=>{const seats=(x,y,w,h)=>{slab(g,x,y,w,h,'#7f86a0',3,3);const across=w>h,R=seeded(x+y);for(let a=8;a<(across?w:h)-12;a+=15)for(let b=0;b<2;b++){g.fillStyle=R()<.12?'#3a3b4a':b?'#e8a53a':'#3f6fd0';across?g.fillRect(x+a,y+6+b*15,11,11):g.fillRect(x+6+b*15,y+a,11,11);}};
 seats(S.x,S.y,S.w,40);seats(S.x+S.w-40,S.y+40,40,S.h-80);seats(S.x,S.y+S.h-40,S.w,40);seats(S.x,S.y+40,40,S.gate[0]-S.y-40);seats(S.x,S.gate[0]+S.gate[1],40,S.y+S.h-40-S.gate[0]-S.gate[1]);
 for(const y of[S.gate[0]-26,S.gate[0]+S.gate[1]-2])slab(g,S.x-8,y,56,28,'#c9563b',4,3);});
mapArt(g=>{g.fillStyle='#7f86a0';g.fillRect(S.x,S.y,S.w,S.h);g.fillStyle='#5f9a4c';g.fillRect(S.x+40,S.y+40,S.w-80,S.h-80);});
for(const[x,y]of[[3640,8876],[4620,8876],[3640,9790],[4620,9790]]){light(x,y+60,330,.9,'#fff2c0');prop({x,y,w:90,h:200,r:12,key:'floodlight',fade:false,paint(g){slab(g,-6,-150,12,150,'#5a5c6a',2);slab(g,-40,-196,80,50,'#3a3b4a',5,3);for(let i=0;i<8;i++)dot(g,-28+i%4*19,-183+Math.floor(i/4)*24,8,'#fff6d0',2);}});}
prop({x:4130,y:8884,w:330,h:150,key:'scoreboard',fade:false,paint(g){for(const o of[-110,100])slab(g,o,-50,12,50,'#5a5c6a',2);slab(g,-150,-146,300,104,'#1a1626',6,4);gText(g,'KRANKOR',-72,-112,21,'#ff8a3d','900 ');gText(g,'EVERYBODY',72,-112,21,'#8fe3ff','900 ');gText(g,'99',-72,-62,44,'#ff8a3d','900 ');gText(g,'0',72,-62,44,'#8fe3ff','900 ');}});
paint('top',3380,9180,190,60,g=>sprayText(g,'DO NOT FEED',3470,9226,'#ff8a3d',22,-.05));

/* ---------- THE LAST GARDEN ---------- */
paint('floor',110,10290,790,510,g=>{softPatch(g,160,10340,690,420,'#4c8c3c',41);softPatch(g,200,10380,610,340,'#5fa04a',42);
 const R=seeded(55);for(let r=0;r<4;r++)for(let c=0;c<2;c++){const x=250+c*300,y=10400+r*78;slab(g,x,y,220,40,'#6b4a2f',6,2.4);for(let i=0;i<11;i++){const a=x+12+i*19,b=y+22+R()*6,k=(r+c*2)%4;g.strokeStyle='#3f7a30';g.lineWidth=2.4;g.beginPath();g.moveTo(a,b+4);g.lineTo(a,b-9);g.stroke();dot(g,a,b-11,k===3?5:4,['#ff5a78','#ffd94a','#ff8a3d','#c08aff'][k],1.6);dot(g,a,b-11,1.6,'#fff6c0');}}});
mapArt(g=>{g.fillStyle='#5fa04a';g.fillRect(180,10360,650,380);});
prop({x:510,y:10480,w:80,h:120,r:10,key:'city scarecrow',paint(g){blob(g,2,1,16,5,'rgba(10,0,25,.3)');slab(g,-4,-70,8,70,'#8a5a32',2);slab(g,-34,-66,68,8,'#8a5a32',2);slab(g,-19,-72,38,40,'#4f81bd',6,2.6);dot(g,0,-88,16,'#c98b4e',2.6);slab(g,-24,-104,48,7,'#e84a4a',3);slab(g,-13,-118,26,16,'#e84a4a',4);g.fillStyle=OUT;g.fillRect(-7,-91,4,4);g.fillRect(4,-91,4,4);}});
critters('butterfly',480,10540,250,9);critters('firefly',480,10540,260,12);
grove({x:150,y:10320,w:700,h:430,n:14,kinds:['leafy'],size:[24,32],gap:20,seed:91,inside:(x,y)=>x<230||x>800||y>10715});

/* ---------- THE BROKEN HIGHWAY ---------- */
// pieces of a road that used to be high up in the air. Now they lie around like dropped cake
[[2560,10360,520,130],[3240,10440,420,130],[3830,10350,560,130],[2900,10600,300,120],[4000,10600,420,120]].forEach(([x,y,w,h],i)=>{
 wall(x,y,w,h);keepClear(x-10,y-10,w+20,h+20);mapArt(g=>{g.fillStyle='#8f899c';g.fillRect(x,y,w,h);});
 paint('object',x-20,y-20,w+50,h+44,g=>{const R=seeded(x);g.fillStyle='rgba(10,0,25,.32)';g.fillRect(x+10,y+16,w,h);const edge=f=>{g.beginPath();g.moveTo(x,y);g.lineTo(x+w-R()*14,y);for(let k=1;k<6;k++)g.lineTo(x+w+(k%2?8:-8),y+k*(h-f)/6);g.lineTo(x+w,y+h-f);g.lineTo(x,y+h-f);for(let k=5;k>0;k--)g.lineTo(x+(k%2?-8:8),y+k*(h-f)/6);g.closePath();};
  slab(g,x,y+h-40,w,40,'#7f7a86',3,3);for(let a=x+26;a<x+w-20;a+=58)slab(g,a,y+h-26,30,18,'#6a6572',2);edge(34);gInk(g,'#474455',3);g.fillStyle='rgba(232,200,74,.8)';for(let a=x+16;a<x+w-40;a+=52)g.fillRect(a,y+(h-34)/2-2,28,4);g.fillStyle='#c9c4d4';g.fillRect(x+6,y+5,w-14,5);g.fillRect(x+6,y+h-46,w-14,5);
  g.strokeStyle='#b0622e';g.lineWidth=3;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x+w,y+16+k*20);g.lineTo(x+w+13,y+12+k*22);g.stroke();}
  if(i===2){slab(g,x+180,y+h-34,210,28,'#2f7a4a',4,2.6);gText(g,'EXIT 12: NOWHERE',x+285,y+h-14,16,'#eafff2','900 ');}});
});

/* ---------- THE FALLEN TOWER ---------- */
// it lies on its side, so all its windows look at the sky
wall(3720,8130,440,170);keepClear(3700,8110,480,210);mapArt(g=>{g.fillStyle='#8fb0c9';g.fillRect(3720,8130,440,170);});
paint('object',3690,8100,520,240,g=>{const x=3720,y=8130,w=440,h=170,R=seeded(5);g.fillStyle='rgba(10,0,25,.32)';g.fillRect(x+10,y+16,w+6,h);slab(g,x,y+h-44,w,44,'#5b7488',3,3);
 g.beginPath();g.moveTo(x-14,y+12);for(let i=1;i<8;i++)g.lineTo(x+(i%2?14:-10),y+12+i*16);g.lineTo(x,y+h-44);g.lineTo(x+w,y+h-44);g.lineTo(x+w,y);g.lineTo(x,y);g.closePath();gInk(g,'#8fb0c9',3);
 for(let a=0;a<10;a++)for(let b=0;b<3;b++){const q=R();slab(g,x+30+a*40,y+12+b*37,28,26,q<.15?'#5ff5cf':q<.5?'#1d1830':'#39406a',2,2);if(q>=.5){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2.4;g.beginPath();g.moveTo(x+34+a*40,y+32+b*37);g.lineTo(x+48+a*40,y+16+b*37);g.stroke();}}
 for(let a=x+20;a<x+w-20;a+=40)slab(g,a,y+h-32,26,20,'#39406a',2,2);
 slab(g,x+w-4,y+30,34,60,'#c9c4d4',3,2.6);g.strokeStyle='#e84a4a';g.lineWidth=5;g.beginPath();g.moveTo(x+w+30,y+60);g.lineTo(x+w+46,y+60);g.stroke();
 g.strokeStyle='#b0622e';g.lineWidth=3;for(let i=0;i<5;i++){g.beginPath();g.moveTo(x+4,y+22+i*22);g.lineTo(x-18-i%2*8,y+16+i*24);g.stroke();}});
/* ---------- A BASKETBALL COURT, AND THE FAN SHOP ---------- */
paint('floor',455,8620,410,260,g=>{slab(g,470,8635,380,230,'#b5654a',4,3);g.strokeStyle='#ffe9c8';g.lineWidth=4;g.strokeRect(482,8647,356,206);g.beginPath();g.moveTo(660,8647);g.lineTo(660,8853);g.stroke();g.beginPath();g.arc(660,8750,34,0,6.283);g.stroke();for(const o of[0,1]){g.beginPath();g.arc(o?838:482,8750,64,o?1.571:-1.571,o?4.712:1.571);g.stroke();}});
mapArt(g=>{g.fillStyle='#b5654a';g.fillRect(470,8635,380,230);});
for(const o of[0,1])prop({x:o?856:464,y:8756,w:70,h:120,r:7,key:'hoop'+o,fade:false,paint(g){const s=o?-1:1;blob(g,0,1,11,4,'rgba(10,0,25,.3)');slab(g,-4,-92,8,92,'#5a5c6a',2);slab(g,s>0?0:-10,-114,10,44,'#f4f4f4',2);g.strokeStyle='#ff8a3d';g.lineWidth=4;g.beginPath();g.ellipse(s*20,-80,11,4,0,0,6.283);g.stroke();g.strokeStyle='#fff';g.lineWidth=1.5;for(let i=-2;i<3;i++){g.beginPath();g.moveTo(s*20+i*5,-79);g.lineTo(s*20+i*3,-62);g.stroke();}}});
// kick the ball! It rolls away and slows down
const ball={x:640,y:8770,vx:0,vy:0,a:0};
live({x:660,y:8750,w:700,h:520,update(dt){const b=ball,d=Math.hypot(b.x-P.x,b.y-P.y);if(d<24){const k=P.rollT>0?420:260;b.vx=(b.x-P.x)/(d||1)*k;b.vy=(b.y-P.y)/(d||1)*k;}
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.vx*dt*.08;const f=Math.exp(-dt*1.3);b.vx*=f;b.vy*=f;if(b.x<490||b.x>830){b.vx*=-1;b.x=clamp(b.x,490,830);}if(b.y<8655||b.y>8845){b.vy*=-1;b.y=clamp(b.y,8655,8845);}},
 draw(g){const b=ball;oval(b.x,b.y+9,10,4,'rgba(10,0,25,.3)');g.translate(b.x,b.y);g.rotate(b.a);g.beginPath();g.arc(0,0,10,0,6.283);inked('#ff8a3d',2.4);g.lineWidth=1.6;g.beginPath();g.moveTo(-10,0);g.lineTo(10,0);g.moveTo(0,-10);g.lineTo(0,10);g.stroke();}});
paint('floor',3560,9790,1140,380,g=>{g.fillStyle='rgba(30,26,42,.35)';g.fillRect(3580,9880,1080,260);g.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<=18;i++){g.fillRect(3590+i*58,9890,4,84);g.fillRect(3590+i*58,10050,4,84);}});
prop({x:4080,y:9880,w:250,h:170,box:[-100,-50,200,52],key:'fan shop',paint(g){blob(g,4,2,112,14,'rgba(10,0,25,.3)');slab(g,-100,-50,200,52,'#8a4a2f',3,3);slab(g,-108,-58,216,14,'#c98b4e',3,2.6);for(const o of[-104,96])slab(g,o,-128,8,74,'#5a5c6a',2);
 for(let i=0;i<9;i++){g.fillStyle=i%2?'#fff':'#ff8a3d';g.beginPath();g.moveTo(-117+i*26,-128);g.lineTo(-91+i*26,-128);g.lineTo(-91+i*26,-108);g.arc(-104+i*26,-108,13,0,3.1416);g.fill();}slab(g,-118,-152,236,28,'#2a1f45',4,3);gText(g,'KRANKOR FAN SHOP',0,-131,18,'#ffb27a','900 ');
 for(let i=0;i<5;i++){const a=-78+i*38;slab(g,a-11,-76,22,20,['#ffc61a','#d9534f','#4f81bd','#5cb85c','#9b59b6'][i],5,2);dot(g,a-6,-56,3,OUT);dot(g,a+6,-56,3,OUT);}}});
thing({x:4080,y:9900,up:120,verb:'Look',title:'Krankor Fan Shop',text:['Toy cars, half price. All of them have tiny bite marks.','Foam robot fists: SOLD OUT. Everybody wanted to punch back.']});
sight(4080,9900,150,'The Fan Shop','You could buy a toy car. If anybody was here.');

/* ---------- CARS, LAMPS, RUBBLE ---------- */
for(const[x,y,w,h,c]of[[1180,9262,74,36,'#ffc61a'],[1990,9322,74,36,'#ffc61a'],[1330,8508,74,36,'#4f81bd'],[1930,8180,36,74,'#d9534f'],[2060,8180,36,74,'#5cb85c'],[2190,8180,36,74,'#9b59b6'],[2060,8330,36,74,'#f4f4f4'],[912,8720,36,74,'#5cb85c'],[952,9900,36,74,'#ffc61a'],[2310,9640,36,74,'#f0ad4e'],[2352,8350,36,74,'#ffc61a'],[1700,10212,74,36,'#d9534f'],[3560,10242,74,36,'#4f81bd'],[3900,8620,36,74,'#d9534f'],[4080,8620,36,74,'#ffc61a'],[4330,8720,36,74,'#5cb85c'],[3656,9896,36,74,'#9b59b6'],[4410,9896,36,74,'#ffc61a'],[3830,10054,36,74,'#5cb85c']])car(x,y,w,h,c);
// Krankor's leftovers
for(const[x,y,w,h,c,b]of[[2700,9262,74,36,'#4f81bd',.35],[3190,9440,74,36,'#d9534f',.5],[3300,9400,74,36,'#ffc61a',.35],[3420,9470,36,74,'#5cb85c',.45],[3240,9520,74,36,'#f4f4f4',.55],[3350,9560,74,36,'#9b59b6',.4],[3180,9620,36,74,'#ffc61a',.5],[3290,9650,74,36,'#4f81bd',.35],[3180,8620,74,36,'#e07a3a',.5]])car(x,y,w,h,c,b);
wall(1990,8400,210,58,'car');paint('object',1970,8380,260,110,g=>{g.save();g.translate(-10,7110);paintBus(g);g.restore();});
for(const[x,y,s]of[[440,8610,1],[860,9210,1],[1880,8920,1.3],[2620,9130,1.3],[2990,9080,1],[1440,9210,1],[2790,9420,1],[3110,9760,1.3],[3420,9860,1],[900,10330,1],[1810,10310,1],[2440,10340,1.3],[3440,8730,1.3],[3690,8330,1.6],[4190,8350,1.3],[3640,8180,1.3],[4490,10110,1],[3740,10640,1.6],[3380,10680,1.3],[2650,10620,1]])rubble(x,y,s);
for(const[x,y]of[[760,9410],[1450,9400],[2280,9410],[3010,9405],[1040,8480],[2840,8490],[3700,8480],[1960,10180],[3000,10180],[4450,9880]])barrel(x,y);
for(const[x,y,on]of[[400,9244,1],[860,9400,0],[1040,9400,1],[1480,9240,0],[1900,9240,1],[2420,9244,1],[2960,9244,0],[3400,9240,1],[640,8494,0],[1440,8490,1],[2420,8620,0],[3240,8494,1],[4160,8494,0],[460,10194,1],[1040,10194,0],[1420,10320,1],[2280,10310,0],[2800,10194,1],[3700,10190,0],[4300,10320,1]])lamp(x,y,on);
// the last stop
prop({x:110,y:9470,w:150,h:110,box:[-62,-34,124,36],key:'last stop',paint(g){blob(g,4,2,70,10,'rgba(10,0,25,.28)');slab(g,-62,-90,124,60,'rgba(160,220,240,.55)',3);slab(g,-50,-24,100,12,'#a8743f',2);for(const o of[-62,55])slab(g,o,-92,8,94,'#4b4d5e',2);slab(g,-70,-104,140,18,'#e0a200',4,3);gText(g,'LAST STOP',0,-90,13,'#2a1a10','900 ');}});
critters('crow',3300,9540,170,6);critters('pigeon',650,9310,120,6);

/* ---------- THINGS TO LOOK AT ---------- */
sight(260,9400,170,'The Last Stop','End of the line. Everybody off!');
sight(630,9080,130,'The Pizza Throne','Somebody small and furry rules here.');
sight(1650,9660,170,'Statue Park','The mayor is still smiling.');
sight(CR.x,CR.y,230,'The Goo Crater','It fell out of the sky. It is still warm.');
sight(2640,8380,140,'The Night Arcade','The games kept playing by themselves.');
sight(3300,9540,190,'The Snack Pile','Who bites a car? Who bites NINE?');
sight(3600,9320,110,'Krankor Stadium','Home of a very big, very hungry robot.');
sight(520,10540,210,'The Last Garden','Flowers, in the middle of all this.');
sight(3600,10620,320,'The Broken Highway','No traffic today.');
sight(3930,8280,220,'The Fallen Tower','It used to be the tallest one.');
sight(2110,9990,130,'The Snoring Subway','Let it sleep.');
thing({x:110,y:9490,up:90,verb:'Read',title:'Bus times',text:'All buses cancelled today because of: GIANT ROBOT. Have a nice day!'});
thing({x:310,y:8380,verb:'Read',title:'City News',text:['GIANT ROBOT EATS PARKING LOT. Mayor says: "Everything is fine."','GIANT ROBOT EATS MAYOR\'S CAR. Mayor says: "Everything is NOT fine."','LAST PAPER! The night train leaves at nine. Bring a snack and your cat. The robot only wants cars.']});
thing({x:690,y:9085,verb:'Look',title:'The pizza box throne',text:['A tiny crown made of crust. The Rat King does not share.','Under the throne: 212 menus, all chewed.']});
thing({x:1160,y:9075,verb:'Read',title:'Today\'s special',text:['Rusty pancakes. Krankor ate every car in the parking lot for breakfast.','The bill for table one: 14 cars, 1 truck, extra syrup.']});
thing({x:1690,y:9050,verb:'Ring',title:'Grand Hotel',text:['Ding! Nobody comes. The key for room 12 is gone. So is room 12.','Guest book: "Lovely view. Then a robot stood in front of it."'],act(){sfx('chime');}});
thing({x:2690,y:8330,verb:'Play',title:'Top scores',text:['1. ZIP  2. ZIP  3. ZIP ... KRANKOR: 0. (Robot fingers are too big for the buttons.)','GAME OVER. The machine laughs at you. It sounds friendly.'],act(){sfx('chime');for(let i=0;i<6;i++)poof(2690+(i-3)*8,8290,C5[i%5],2);}});
thing({x:1650,y:9650,up:200,verb:'Read',title:'The statue',text:'Mayor Bigsby, who promised that nothing could ever go wrong in this city.'});
thing({x:2110,y:9980,up:90,verb:'Listen',title:'Subway',text:['Trains stopped. Something down there is snoring very loudly.','It mumbled something about five more minutes.'],act(){shake=Math.max(shake,3);}});
thing({x:2980,y:8930,verb:'Read',title:'A sign, a bit melted',text:'WET FLOOR. Someone crossed out FLOOR and wrote EVERYTHING.'});
thing({x:3510,y:9210,verb:'Read',title:'A ticket stub',text:'TONIGHT: KRANKOR vs. EVERYBODY. Admission: one cat.'});
thing({x:3500,y:9440,verb:'Read',title:'About our mascot',text:'Krankor used to wave at the fans and hand out toy cars. Then he drank a puddle. He says the REAL ones taste better, but red-hot ones hurt his tummy.'});
thing({x:3270,y:9600,r:80,verb:'Look',title:'A bitten car',text:['The bite marks are as wide as you are.','He left the wheels. Picky.']});
thing({x:510,y:10500,up:110,verb:'Look',title:'A scarecrow',text:'It wears a crossing guard\'s hat. A note: "Took the night train. Please water the flowers. Thank you, whoever you are."'});
let wet=0;thing({x:700,y:10370,verb:'Water',title:'',act(){wet=4;sfx('splat');float(700,10340,'The flowers like that',TEAL,1.4);}});
live({x:560,y:10440,w:500,h:260,z:'over',update(dt){wet=Math.max(0,wet-dt);},draw(g){oval(700,10372,12,5,'rgba(10,0,25,.3)');rr(g,690,10352,20,20,4);inked('#4fc1ff',2.4);if(wet<=0)return;g.fillStyle='rgba(160,225,255,.8)';for(let i=0;i<26;i++){const q=(T*1.3+i*.137)%1;g.fillRect(690-q*(120+i*12),10350-Math.sin(q*3.1)*60+q*(i%5)*26,3,5);}}});
think(300,9430,150,'This is NOT Maplewood.');
think(960,9000,150,'Even the rats look strong here.');
think(2350,9310,140,'What ate all the cars?');
think(3440,9320,110,'The ground is shaking a little.');
think(3000,10480,200,'It smells like old french fries.');
think(480,10700,160,'Somebody loved this place.');

/* ---------- GOO JARS AND CAMPFIRES ---------- */
for(const[x,y,goo,inside]of[[200,8350,140,1],[590,9062,140,1],[1250,9082,140,1],[1800,9034,140,1],[2760,8340,140,1],[4010,8380,220],[4590,8560,220],[1120,10110,180],[2790,9800,180],[3450,10612,220],[4540,10560,300],[820,10660,180],[1450,8960,180],[4620,10060,220]])CHESTS.push({x,y,goo,...(inside?{inside:true}:{})});
CAMPS.push({x:330,y:9580,name:'Broadway Camp',level:40},{x:1650,y:9900,name:'Statue Park Camp',level:45},{x:3110,y:8780,name:'Crater Camp',level:50});
})();

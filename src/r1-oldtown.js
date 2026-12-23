/* ================================================================
   REGION 1: OLD TOWN
   Maple Street, the Backyards, Creek Park, the school and the front
   door of Glord's gym. Everyone left in a hurry, so the sprinklers are
   still running and the pancakes are still on the table.
   ================================================================ */
(()=>{
/* ---------- small drawing helpers. They only run later, when things get painted ---------- */
const bx=(g,x,y,w,h,c,r,lw)=>{rr(g,x,y,w,h,r??3);gInk(g,c,lw||2);};                         // a box with an outline
const fl=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};                                // a flat box
const dot=(g,x,y,r,c,lw)=>{g.beginPath();g.arc(x,y,r,0,6.283);gInk(g,c,lw||2);};             // a circle with an outline
const egg=(g,x,y,a,b,c,lw,rot)=>{g.beginPath();g.ellipse(x,y,a,b,rot||0,0,6.283);gInk(g,c,lw||2);};
const poly=(g,p,c,lw)=>{g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();gInk(g,c,lw||2);};
const bar=(g,p,c,w)=>{g.lineCap=g.lineJoin='round';g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.strokeStyle=OUT;g.lineWidth=w+3;g.stroke();g.strokeStyle=c;g.lineWidth=w;g.stroke();};
const ln=(g,p,c,w)=>{g.lineCap=g.lineJoin='round';g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.strokeStyle=c;g.lineWidth=w||2;g.stroke();};
const near=(x,y,r)=>Math.hypot(P.x-x,P.y-y)<r;
const notes=(x,y,n,c)=>{for(let i=0;i<(n||4);i++)float(x+(i-1.5)*18,y-(i%2)*14,i%2?'♪':'♫',c||'#ffe36b',1.2+i*.15);};

/* ---------- clean up what was here before ---------- */
// these houses become homes you can walk into (or something stranger)
const drop=[[520,960],[960,960,1],[1200,960],[930,640],[760,240],[1000,1680],[1620,1700],[2010,955],[1900,250],[2300,1700],[2540,1700],[2550,250]];
for(let i=HOUSES.length-1;i>=0;i--){const h=HOUSES[i];if(drop.some(d=>d[0]===h[0]&&d[1]===h[1]&&!d[2]))HOUSES.splice(i,1);
 else if(h[0]===2250&&h[1]===955)h[0]=2290;else if(h[0]===2040&&h[1]===1700)h[0]=2010;}
for(let i=CARS.length-1;i>=0;i--)if(CARS[i][0]===1210&&CARS[i][1]===1912)CARS.splice(i,1);   // the moving van parks here now
// fewer monsters, so there's room to look around
SPAWNS.splice(0,SPAWNS.length,
 ['sham',775,500],['sham',860,2215],['sham',1320,520],                                                      // Maple Street: three slow ones
 ['sham',2430,505],['crit',2560,800],['crit',2590,830],['sham',2490,1200],['sham',2790,830],                  // the Backyards
 ['crit',1780,1500],['crit',1810,1530],['sham',2560,1945],['sham',2795,1700],['sham',1495,985],
 ['sham',2930,620],['spit',3445,2080],['crit',2930,1760],['crit',2965,1785],['sham',3445,2260],                // Creek Park
 ['sham',3830,300],['sham',3880,330],['spit',4450,1340],['crit',4380,1660],['crit',4410,1690],['sham',3860,2210],
 ['armor',5290,565],['crit',4680,480],['crit',4710,500],['spit',5930,240],                                     // the school
 ['armor',5560,1190],['sham',4950,1500],['armor',5880,1880],['crit',5120,2180],['crit',5150,2205],['sham',5760,1090],
 ['sham',5900,1215],['armor',6090,1010],['sham',6900,2180],['armor',6980,980]);                                // Glord's doorstep

/* ================= FURNITURE =================
   Each home has a list: [kind, x, y, width, height, color], measured from the room's corner */
const FURN={
 rug(g,x,y,w,h,c){rr(g,x,y,w,h,9);g.fillStyle=c;g.fill();g.lineWidth=2;g.strokeStyle='rgba(20,5,40,.45)';g.stroke();rr(g,x+6,y+6,w-12,h-12,5);g.strokeStyle='rgba(255,255,255,.4)';g.stroke();},
 table(g,x,y,w,h,c){fl(g,x+4,y+h,5,7,OUT);fl(g,x+w-9,y+h,5,7,OUT);bx(g,x,y,w,h,c||'#a8743f',5);fl(g,x+4,y+3,w-8,3,'rgba(255,255,255,.3)');},
 bed(g,x,y,w,h,c){bx(g,x,y,w,h,'#7a4f2e',4);bx(g,x+3,y+5,w-6,h-8,'#fff',4,1.5);bx(g,x+3,y+h*.42,w-6,h*.55,c,5);bx(g,x+w*.2,y+8,w*.6,h*.22,'#dfe9f2',5,1.5);fl(g,x+6,y+h*.5,w-12,4,'rgba(255,255,255,.35)');},
 sofa(g,x,y,w,h,c){bx(g,x,y,w,h,c,8,2.4);bx(g,x+8,y+h*.42,w-16,h*.5,lighter(c,.2),6,1.6);ln(g,[x+w/2,y+h*.45,x+w/2,y+h*.88],'rgba(20,5,40,.4)',1.6);},
 shelf(g,x,y,w,h,c){bx(g,x,y,w,h,c||'#8a5a32',2);const R=seeded(x*7+y);for(let r=0;r<Math.floor(h/18);r++){fl(g,x+3,y+3+r*18,w-6,14,'#4a2e18');for(let a=x+5;a<x+w-10;){const b=4+R()*5,t=8+R()*5;fl(g,a,y+17+r*18-t,b,t,['#e84a4a','#4f81bd','#ffcf3b','#5cb85c','#c78bff','#fff'][Math.floor(R()*6)]);a+=b+1.5;}}},
 counter(g,x,y,w,h,c){bx(g,x,y,w,h,c||'#dfe9f2',3);fl(g,x+2,y+h*.45,w-4,2,OUT);for(let a=x+8;a<x+w-16;a+=26)bx(g,a,y+h*.55,20,h*.36,darker(c||'#dfe9f2',.12),2,1.4);bx(g,x+w*.3,y+4,24,10,'#8fa8b8',4,1.6);},
 stove(g,x,y,w,h){bx(g,x,y,w,h,'#e8e8f0',3);for(const k of[.28,.72]){g.beginPath();g.arc(x+w*k,y+h*.24,5,0,6.283);g.strokeStyle='#d9534f';g.lineWidth=2.5;g.stroke();}bx(g,x+5,y+h*.52,w-10,h*.36,'#2a2440',3,1.6);},
 fridge(g,x,y,w,h,c){bx(g,x,y,w,h,c||'#f2f5fa',5,2.4);ln(g,[x+2,y+h*.4,x+w-2,y+h*.4],OUT,2);ln(g,[x+6,y+h*.18,x+6,y+h*.32],'#7a8290',3);bx(g,x+w*.4,y+h*.5,10,11,'#ffe36b',1,1);},
 tv(g,x,y,w,h){bx(g,x,y+h*.72,w,h*.28,'#7a4f2e',3);bx(g,x+4,y,w-8,h*.75,'#22222c',4);bx(g,x+8,y+4,w-16,h*.55,'#5ec8f2',3,1.4);ln(g,[x+w*.3,y+h*.45,x+w*.45,y+h*.15],'rgba(255,255,255,.7)',2.5);},
 pot(g,x,y,w,h){gShadow(g,x+w/2,y+h,w*.6,5);for(let i=0;i<7;i++){const a=-2.8+i*.42;egg(g,x+w/2+Math.cos(a)*w*.4,y+h*.42+Math.sin(a)*h*.35,w*.24,w*.12,i%2?'#4fbf3a':'#377a35',1.5,a);}poly(g,[x+w*.2,y+h*.58,x+w*.8,y+h*.58,x+w*.7,y+h,x+w*.3,y+h],'#c96f3f');},
 crate(g,x,y,w,h,c){bx(g,x,y,w,h,c||'#c9965a',2);fl(g,x+w*.42,y+1,w*.16,h-2,'rgba(255,240,200,.55)');ln(g,[x+2,y+h*.35,x+w-2,y+h*.35],'rgba(60,30,10,.5)',1.5);},
 chair(g,x,y,w,h,c){bx(g,x,y,w,h*.45,darker(c||'#a8743f',.15),4);bx(g,x,y+h*.35,w,h*.6,c||'#a8743f',4);},
};
const FLAT={rug:1,chair:1};   // Eli can walk over these
// home(): a house you can go into. It gets a yard, a path, a shingle roof and a wide open door
function home(o){
 const{x,y,w,h}=o,up=o.up??16,at=Math.round(w*.35)-30,dx=x+w*.35,pathTo=o.pathTo||y+h+40;
 paint('ground',x-60,y-60,w+120,h+120,g=>paintYard(g,[x,y,w,h,1],o.i));
 paint('path',dx-26,y+h-4,56,pathTo-y-h+10,g=>{for(let b=y+h+14;b<pathTo;b+=19){rr(g,dx-20,b,40,14,5);g.fillStyle='#d3cdda';g.fill();g.lineWidth=1.5;g.strokeStyle='rgba(60,50,80,.5)';g.stroke();}});
 for(const f of o.f)if(!FLAT[f[0]])wall(x+f[1],y+f[2]+(f[0]==='pot'?f[4]*.5:0),f[3],f[0]==='pot'?f[4]*.5:f[4]);
 room({x,y,w,h,up,doors:[{side:'s',at,w:60}],wallCol:o.wall,floorCol:o.boards,roofCol:o.roofCol,plain:o.plain,
  floor(g){for(const f of o.f)FURN[f[0]](g,x+f[1],y+f[2],f[3],f[4],f[5]);if(o.more)o.more(g,x,y);},
  roof(g){
   paintHouse(g,[x,y-up,w,h+up,1],o.i);
   const X=x+at,Y=y+h-34;fl(g,X,Y,60,34,'#2a1638');
   const gl=g.createLinearGradient(0,Y,0,Y+34);gl.addColorStop(0,'rgba(255,190,90,.15)');gl.addColorStop(1,'rgba(255,205,110,.65)');g.fillStyle=gl;g.fillRect(X,Y,60,34);
   g.lineWidth=3;g.strokeStyle='#fff6dc';g.strokeRect(X,Y,60,35);g.strokeStyle=OUT;g.strokeRect(X-2.5,Y-2.5,65,38);
   poly(g,[X,Y+1,X-14,Y+7,X-14,Y+40,X,Y+34],o.door||'#e84a4a');dot(g,X-10,Y+23,1.6,'#ffcf3b',1);      // the door, swung open
   if(o.roof)o.roof(g,x,y,w,h,up);
  }});
 light(dx,y+h+10,95,.65,'#ffd66b');light(x+w/2,y+h/2,Math.max(w,h)*.62,.75);
 mapArt(g=>{g.fillStyle='#62a84c';g.fillRect(x-40,y-36,w+80,h+72);});
}

/* ================= THE TREEHOUSE: where it all starts ================= */
// a message board right where the game begins
const board=(x,y,title,text,c)=>{prop({x,y,w:64,h:66,box:[-24,-10,48,12],paint(g){gShadow(g,4,4,28,6);bar(g,[-20,0,-20,-40],'#7a4f2e',5);bar(g,[20,0,20,-40],'#7a4f2e',5);bx(g,-28,-58,56,38,'#c9965a',3,2.4);g.save();g.rotate(-.05);bx(g,-19,-53,34,28,c||'#fff6b0',1,1.5);g.restore();dot(g,-2,-52,2.6,'#e84a4a',1);for(let i=0;i<3;i++)ln(g,[-14,-44+i*6,9-i*4,-45+i*6],'#6a5a70',1.6);}});thing({x,y:y+14,r:66,up:72,verb:'Read',title,text});};
board(474,1335,'Note 1, from Maya',"Eli! The buses left without us. We yelled your name six times. Jun is building something at his house on Oak Street. Come find us! Maya");
think(420,1300,150,'Hello? Mom? ...Anybody?');
think(640,1200,90,'Why is it so quiet?');
trail([[330,1300],[290,1050],[250,860],[210,700],[250,520],[300,370]],24,'#7f8a4a','#5f7238');   // north, to the club
trail([[320,1330],[230,1500],[190,1680],[250,1850],[360,1935],[460,1945]],24,'#7f8a4a','#5f7238');  // south, to the gnomes
critters('butterfly',420,1420,150,6);critters('pigeon',600,1190,70,5);critters('bunny',200,1080,80,2);critters('firefly',220,760,170,9);
// Eli's spyglass, pointed at trouble
prop({x:226,y:1312,w:50,h:60,r:9,paint(g){gShadow(g,3,3,14,5);bar(g,[-9,2,0,-26,9,2],'#8a5a32',3);bar(g,[0,-26,0,2],'#8a5a32',3);g.save();g.translate(0,-32);g.rotate(-.35);bx(g,-16,-6,24,12,'#4f81bd',3);bx(g,6,-8,14,16,'#ffcf3b',3);g.restore();}});
thing({x:226,y:1316,verb:'Look',title:'Your spyglass',text:['Far to the east: the school gym, glowing purple. Something in there is snoring.','A giant yellow duck is sitting in the park. You clean the lens. It is still a duck.','A house on Oak Street is much too high up.']});

// the Secret Club, up in the trees
keepClear(110,520,250,210);
paint('floor',90,500,290,250,g=>{softPatch(g,120,540,230,170,'#a58a58',5);const R=seeded(8);for(let i=0;i<60;i++){g.fillStyle=['#e8842b','#d9534f','#ffcf3b'][i%3];g.beginPath();g.ellipse(130+R()*210,550+R()*150,4,2.5,R()*3,0,6.283);g.fill();}});
prop({x:215,y:590,w:190,h:130,box:[-72,-34,144,34],paint(g){gShadow(g,8,4,84,12);bx(g,-72,-62,144,62,'#8a5a32',2,3);for(let i=0;i<8;i++)bx(g,-70+i*18,-60+(i%3)*2,16,60,i%2?'#a8743f':'#b98450',2,1.5);bx(g,-18,-46,38,48,'#2a1638',3);
 poly(g,[-84,-58,-20,-104,40,-100,86,-56],'#4f81bd',3);poly(g,[-20,-104,40,-100,20,-58,-44,-58],'#6fa0d8',1.5);bx(g,26,-46,40,26,'#fff6dc',2);gText(g,'KEEP',46,-35,10,'#e84a4a','900 ');gText(g,'OUT-ISH',46,-25,8.5,'#e84a4a','900 ');
 bar(g,[62,-84,62,-122],'#c9cdd6',3);poly(g,[63,-122,88,-114,63,-104],'#b6ff3b');}});
for(const[a,b]of[[150,660],[285,665],[215,700]])prop({x:a,y:b,w:44,h:24,key:'stump',r:11,paint(g){gShadow(g,3,3,17,6);bx(g,-14,-12,28,14,'#7a4f2e',4);egg(g,0,-12,14,7,'#d9b27a');egg(g,0,-12,7,3.5,'#c0935a',1);}});
sight(215,650,90,'The Secret Club','Members: Eli, Maya, Jun, Dev. No grownups. Snacks allowed.');
thing({x:252,y:604,r:58,verb:'Read',title:'Club rules',text:['1. No grownups. 2. No tattling. 3. If anything weird happens, meet at the treehouse.','Added in crayon: "4. Weird includes purple."']});

// Gnome Town: these gnomes move when Eli isn't looking
keepClear(130,1740,270,240);
paint('floor',110,1720,310,280,g=>{softPatch(g,150,1770,230,180,'#6f9a45',12);const R=seeded(4);for(let i=0;i<9;i++){const a=160+R()*210,b=1780+R()*160;gOval(g,a,b,14,8,'rgba(30,70,30,.35)');}
 for(const[a,b]of[[165,1800],[355,1790],[380,1880]]){fl(g,a-4,b-10,8,12,'#f4ead6');g.beginPath();g.arc(a,b-10,13,Math.PI,0);g.closePath();gInk(g,'#e84a4a');for(const k of[-7,0,6])gOval(g,a+k,b-16+Math.abs(k)*.4,2.4,2,'#fff');bx(g,a-3,b-5,6,7,'#7a4f2e',2,1.2);}});
const GN=[[200,1800],[240,1780],[290,1785],[330,1815],[215,1850],[270,1840],[320,1870],[250,1900],[190,1900]].map(([x,y],i)=>({x,y,hx:x,hy:y,i,hop:0,dir:1}));
const GC=['#e84a4a','#4f81bd','#ffcf3b','#b06bff','#5cb85c'];
let gnomesMoved=0;
for(const n of GN){live({x:270,y:1850,w:700,h:700,get sortY(){return n.y;},
 update(dt){const dx=P.x-n.x,dy=P.y-n.y,d=Math.hypot(dx,dy)||1,look=(dx*P.face.x+dy*P.face.y)/d<-.1;   // is Eli facing this gnome?
  const home=Math.hypot(n.hx-n.x,n.hy-n.y);
  if(!look&&d<330&&d>46+n.i*5){const k=Math.min(1,dt*.55),far=Math.hypot(n.x+dx*k*.6-n.hx,n.y+dy*k*.6-n.hy);if(far<330){n.x+=dx/d*62*dt;n.y+=dy/d*62*dt;n.hop+=dt*11;n.dir=dx<0?-1:1;const o={x:n.x,y:n.y,r:6};collide(o);n.x=o.x;n.y=o.y;gnomesMoved=1;}}
  else if(d>520&&home>4){n.x+=(n.hx-n.x)*dt;n.y+=(n.hy-n.y)*dt;}else n.hop=0;},
 draw(g){const h=Math.abs(Math.sin(n.hop))*5;g.translate(n.x,n.y);gOval(g,2,1,9,3.5,'rgba(10,0,25,.3)');g.translate(0,-h);g.scale(n.dir,1);bx(g,-7,-13,14,13,GC[(n.i+2)%5],4,1.8);dot(g,0,-15,6.5,'#f6c9a0',1.8);poly(g,[-7,-13,7,-13,3,-3,-2,-2],'#fff',1.5);poly(g,[-8,-18,8,-18,1,-37],GC[n.i%5],1.8);dot(g,1.5,-15,2.2,'#ff9f80',1);gOval(g,-2,-18,1,1.2,OUT);gOval(g,5,-18,1,1.2,OUT);}});}
sight(260,1845,120,'Gnome Town','Turn your back on them. Go on.');
think(300,1930,90,"Weren't those gnomes over THERE?");
thing({x:355,y:1905,verb:'Read',title:'A tiny sign',text:['GNOME TOWN. Population: 9. Please do not count us.','GNOME TOWN. Population: 10, if you stay still long enough.']});
prop({x:372,y:1908,w:40,h:36,paint(g){bar(g,[0,0,0,-18],'#7a4f2e',3);bx(g,-15,-28,30,14,'#c9965a',2,1.8);for(let i=0;i<2;i++)ln(g,[-10,-24+i*5,10,-24+i*5],'#5a3a20',1.4);}});

/* ================= ELI'S HOUSE ================= */
home({x:505,y:905,w:240,h:185,i:0,door:'#2e6bff',wall:'#dfe9f2',pathTo:1134,f:[
 ['rug',88,86,84,56,'#4f81bd'],['bed',22,44,46,66,'#ff8a3d'],['shelf',74,30,40,40],['counter',150,42,40,28],['stove',192,42,28,30],['table',178,98,40,30],['chair',150,102,20,24,'#5cb85c'],['pot',22,128,22,34]],
 more(g,x,y){for(const[a,c]of[[190,'#fff'],[206,'#fff']]){egg(g,x+a,y+110,8,6,c,1.5);egg(g,x+a,y+109,5,3.6,'#e0a050',1);fl(g,x+a-2,y+106,4,3,'#ffe36b');}
  // two empty cat beds, and the paint can that got knocked over
  egg(g,x+122,y+148,17,10,'#c78bff');egg(g,x+122,y+147,11,6,'#f1e2ff',1);egg(g,x+164,y+150,22,13,'#ff9ad1');egg(g,x+164,y+149,15,8,'#ffe3f0',1);gText(g,'MINMIN',x+122,y+164,7,'#2a1a10');gText(g,'MOMO',x+165,y+168,7,'#2a1a10');
  g.fillStyle='#f4efe0';g.beginPath();g.ellipse(x+80,y+160,20,9,0,0,6.283);g.fill();bx(g,x+88,y+146,14,12,'#9aa3b5',3,1.6);}});
think(600,1040,50,'I missed the bus. Because of pancakes.');
thing({x:692,y:1022,r:46,verb:'Eat',title:'Pancakes',text:['Cold. Still good. You feel braver by one pancake.','Emergency pancake. This is an emergency.'],act(){P.hp=Math.min(P.maxHp,P.hp+15);float(P.x,P.y-40,'yum','#ffe36b',1.2);}});
thing({x:642,y:1056,r:44,verb:'Look',title:'Two empty cat beds',text:'Minmin and Momo ran off when the sky went purple. Somebody stepped in white paint on the way out. Tiny somebody.'});

/* ---------- Minmin's trail: white paw prints from the house to the moving van ---------- */
const PAWS=[[596,1100],[625,1160],[720,1215],[860,1240],[1000,1268],[1042,1330],[1046,1440],[1010,1530],[880,1560],[850,1650],[862,1780],[900,1880],[985,1938],[1110,1938]];
paint('object',560,1080,560,880,g=>{let left=1;
 for(let i=1;i<PAWS.length;i++){const[a,b]=PAWS[i-1],[c,d]=PAWS[i],n=Math.round(Math.hypot(c-a,d-b)/17),an=Math.atan2(d-b,c-a);
  for(let k=0;k<n;k++){left=-left;const x=a+(c-a)*k/n-Math.sin(an)*5*left,y=b+(d-b)*k/n+Math.cos(an)*5*left;g.save();g.translate(x,y);g.rotate(an);g.globalAlpha=.88;gOval(g,0,0,3.4,3,'#fffbe8');for(const t of[-3,0,3])gOval(g,4.8-Math.abs(t)*.35,t,1.5,1.3,'#fffbe8');g.restore();}}});
const tuna=(x,y)=>{paint('object',x-24,y-20,54,40,g=>{gShadow(g,x+3,y+5,13,5);egg(g,x,y,11,8,'#c9cdd6');egg(g,x,y-1,8,5.5,'#f0a08a',1.2);egg(g,x+13,y-7,9,6,'#e2e6ee',1.6,.5);});
 thing({x,y,r:50,verb:'Sniff',title:'An open tuna can',text:'Licked clean. Whoever did this has very small teeth and no manners.'});};
tuna(1022,1300);tuna(884,1590);
const poster=(x,y,name,c,line)=>{prop({x,y,w:44,h:64,box:[-5,-6,10,8],key:'cat poster '+name,paint(g){gShadow(g,3,2,9,4);bar(g,[0,0,0,-48],'#8a5a32',5);g.save();g.translate(0,-38);g.rotate(.04);bx(g,-17,-20,34,40,'#fff6dc',2,2);gText(g,'LOST CAT',0,-10,7,'#e84a4a','900 ');dot(g,0,3,name==='Momo'?9:7,c,1.6);poly(g,[-7,-2,-6,-9,-1,-4],c,1.4);poly(g,[7,-2,6,-9,1,-4],c,1.4);gOval(g,-3,2,1.3,1.6,OUT);gOval(g,3,2,1.3,1.6,OUT);gText(g,name,0,18,7,'#2a1a10','900 ');g.restore();}});
 thing({x,y:y+6,r:56,up:70,verb:'Read',title:'LOST CAT: '+name,text:line});};
poster(1000,1140,'Minmin','#9a7650','Small tabby. Loves tuna, boxes, and tuna in boxes. If found, tell Eli. (Eli drew this. Do not mention the ears.)');
poster(2835,1140,'Momo','#8b6a45','Very round tabby. Follows the smell of food. Last seen heading for wherever the food is.');
poster(4300,480,'Momo','#8b6a45','VERY round tabby. May be mistaken for a pillow. Do not sit.');

/* ---------- the moving van. Cats love boxes ---------- */
wall(1236,1897,26,30);wall(1300,1897,60,34);wall(1330,1952,30,20);
room({x:1130,y:1884,w:250,h:106,up:34,doors:[{side:'w',at:24,w:62}],wallCol:'#e8e8f0',floorCol:'#8f7a5c',roofCol:'#f2f5fa',
 floor(g){const x=1130,y=1884;FURN.crate(g,x+108,y+22,28,26);FURN.crate(g,x+170,y+20,34,34);FURN.crate(g,x+206,y+22,26,30,'#b98450');FURN.crate(g,x+202,y+66,30,24);
  g.save();g.translate(x+80,y+34);g.rotate(-.2);FURN.crate(g,-10,-8,20,16);g.restore();
  egg(g,x+158,y+74,19,11,'#7a5a35');egg(g,x+158,y+73,14,7,'#3a2818',1);gText(g,'KITCHEN',x+187,y+42,7,'#3a220e');gText(g,'SOCKS?',x+122,y+40,7,'#3a220e');},
 roof(g){const x=1130,y=1884,u=34;g.fillStyle='rgba(10,0,25,.3)';g.fillRect(x+8,y+100,250,14);
  bx(g,x,y-u,196,106,'#f2f5fa',6,3);bx(g,x+7,y-u+7,182,90,'#fff',4,1.4);bx(g,x,y+106-u,196,u-4,'#dfe3ee',3,3);
  bx(g,x+198,y-u+18,56,88,'#ff8a3d',10,3);bx(g,x+232,y-u+26,15,70,'#9fd2ee',5);bx(g,x+198,y+106-u,56,u-4,'#e0702b',6,3);bx(g,x+206,y+78,22,16,'#9fd2ee',3,1.8);
  for(const a of[30,150,222])dot(g,x+a,y+104,11,'#22222c',2.5);
  gText(g,'TWO GUYS & A VAN',x+98,y+86,14,'#e0702b','900 ');gText(g,'(one guy quit)',x+98,y-u+58,13,'#9aa3b5');
  bx(g,x-3,y+10,8,64,'#2a1638',2);}});
paint('floor',1076,1900,60,80,g=>{poly(g,[1084,1910,1134,1906,1134,1972,1084,1968],'#9aa3b5');for(let i=0;i<5;i++)ln(g,[1090+i*9,1912,1090+i*9,1966],'rgba(20,5,40,.35)',2);});
catSpot('minmin',1288,1952,'She was in a box. Of course she was in a box. She follows you now.');
sight(1230,1950,60,'The Moving Van','Twenty boxes. One has opinions.');
think(1090,1890,85,'Paw prints. Going up the ramp...');
light(1230,1935,130,.7,'#ffd66b');

/* ---------- chalk drawings on the way to the cul-de-sac ---------- */
paint('object',480,540,420,680,g=>{g.save();g.globalAlpha=.85;const C=['#ff9ad1','#9fd8ff','#ffe36b','#b6ff9b'];
 g.save();g.translate(860,1020);let y=0;for(const row of[1,1,2,1,2,1]){for(let k=0;k<row;k++){g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(-20+(row>1?k*20-10:0),y,20,20);}y-=20;}g.restore();
 g.strokeStyle=C[2];g.lineWidth=4;g.beginPath();g.arc(815,800,12,0,6.283);g.stroke();for(let i=0;i<8;i++){const a=i*.785;ln(g,[815+Math.cos(a)*17,800+Math.sin(a)*17,815+Math.cos(a)*25,800+Math.sin(a)*25],C[2],3);}
 g.restore();});
think(842,900,60,'Somebody was playing here.');

/* ================= NORMAN'S HOUSE: very normal. Do not worry about it ================= */
home({x:720,y:165,w:240,h:182,i:4,door:'#e8e8f0',wall:'#ffffff',boards:'#dfe3ee',pathTo:364,f:[
 ['rug',86,80,80,56,'#cfd5e2'],['sofa',22,48,66,32,'#c9cdd6'],['tv',112,42,46,34],['fridge',180,34,36,52,'#ffffff'],['table',178,104,40,28,'#fff'],['pot',22,112,24,40]],
 more(g,x,y){gText(g,'FOOD',x+198,y+62,9,'#2a1a10','900 ');gText(g,'SOFA',x+55,y+73,9,'#2a1a10','900 ');gText(g,'PLANT',x+34,y+160,7,'#2a1a10','900 ');for(const k of[0,1,2])bx(g,x+184+k*11,y+110,8,8,'#fff',1,1.2);bx(g,x+94,y+30,14,18,'#ffe3c0',1,1.5);dot(g,x+101,y+37,3,'#86a877',1);},
 roof(g,x,y,w,h){bx(g,x+128,y+h-62,96,22,'#fff',3);gText(g,'NORMAL HOUSE',x+176,y+h-47,11,'#2a1a10','900 ');}});
sight(840,280,75,'A Very Normal House','Everything has a label. Even the sofa. Especially the sofa.');
thing({x:905,y:272,r:46,verb:'Open',title:'The fridge',text:['One jar of purple goo labeled HUMAN MILK. One shoe.','The light stays on a bit too long. Then it winks.'],act(){float(918,238,'glorp','#c78bff',1.3);poof(918,250,'#9d4dff',8);}});
thing({x:848,y:246,r:44,verb:'Read',title:'HOW TO HUMAN, page 1',text:['Say hello. Do not hiss. Humans have exactly two eyes. Hide the others under a hat.','Page 2: When asked "How are you?" the answer is never "hungry."']});
think(840,335,45,'It smells like soap. TOO much soap.');
prop({x:985,y:352,w:44,h:60,r:8,paint(g){gShadow(g,3,2,10,4);bar(g,[0,0,0,-24],'#fff',5);bx(g,-15,-42,30,20,'#fff',8);gText(g,'MR. N.',0,-29,8,'#2a1a10','900 ');}});

/* ---------- Skeleton Crew: Halloween decorations that nobody took down ---------- */
const bones=(g,x,y,arm,s)=>{g.save();g.translate(x,y);g.scale(s||1,s||1);const W='#fbf4e6';bar(g,[0,-24,0,-6],W,3);for(let i=0;i<3;i++)bar(g,[-7+i,-21+i*5,7-i,-21+i*5],W,2);bar(g,[-7,-22,-13,-12,-6,-8],W,2.5);bar(g,arm?[7,-22,15,-28,15+arm*6,-40]:[7,-22,13,-12,6,-8],W,2.5);bar(g,[0,-6,-6,3],W,2.5);bar(g,[0,-6,6,3],W,2.5);dot(g,0,-34,9,W);bx(g,-5,-29,10,6,W,2,1.6);gOval(g,-3.4,-35,2.6,3,OUT);gOval(g,3.4,-35,2.6,3,OUT);ln(g,[-2,-28,-2,-24],OUT,1);ln(g,[2,-28,2,-24],OUT,1);g.restore();};
keepClear(500,390,230,170);
paint('floor',490,380,260,200,g=>softPatch(g,520,410,200,140,'#7a9a4c',9));
prop({x:615,y:500,w:80,h:40,box:[-34,-24,68,24],paint(g){gShadow(g,4,4,38,9);bx(g,-34,-28,68,22,'#7a4f2e',4);bar(g,[-26,-6,-26,2],'#7a4f2e',4);bar(g,[26,-6,26,2],'#7a4f2e',4);for(const[a,b,c]of[[-20,-23,'#fff'],[-10,-20,'#fff'],[4,-24,'#ffcf3b'],[16,-20,'#fff']])bx(g,a,b,8,10,c,1,1.2);}});
let bonk=0;
for(const[a,b,w]of[[570,480,0],[665,482,1],[616,462,0]])live({x:a,y:b,w:90,h:110,update(dt){if(w)bonk=Math.max(0,bonk-dt);},draw(g){gOval(g,a,b+5,13,5,'rgba(10,0,25,.3)');const wave=w&&(bonk>0||near(a,b,150))?Math.sin(T*8):0;bones(g,a,b+(wave&&bonk>0?Math.sin(T*20)*2:0),w?wave||.01:0,1.1);if(a===570){bx(g,a-12,b-52,24,6,'#22222c',2);bx(g,a-7,b-64,14,13,'#22222c',2);}if(a===616)poly(g,[a-11,b-45,a+11,b-45,a,b-64],'#b06bff');}});
thing({x:660,y:505,r:60,verb:'Wave',title:'Plastic skeleton',text:['He waves back. The box said "waves when you walk by." The box did NOT say "winks."','Got any threes? Go fish.'],act(){bonk=1.6;float(665,415,'rattle rattle','#fff',1.4);}});

/* ================= GRANDMA GIZMO'S WORKSHOP ================= */
home({x:925,y:600,w:300,h:212,i:2,door:'#ffcf3b',wall:'#f2d9d0',boards:'#8a8f9c',f:[
 ['rug',96,96,100,64,'#c96f3f'],['shelf',22,32,60,58,'#6f7787'],['table',100,40,90,34,'#9aa3b5'],['counter',206,42,72,34,'#ffb35c'],['bed',22,110,44,62,'#c78bff'],['crate',240,110,36,32],['crate',246,146,30,26,'#b98450']],
 more(g,x,y){for(const[a,b,r,c]of[[116,54,9,'#ffcf3b'],[132,60,6,'#c9cdd6'],[170,55,10,'#e8842b']]){for(let i=0;i<8;i++){const t=i*.785;fl(g,x+a+Math.cos(t)*r-2,y+b+Math.sin(t)*r-2,4,4,OUT);}dot(g,x+a,y+b,r,c,1.6);dot(g,x+a,y+b,r*.35,'#2a2440',1);}
  bx(g,x+206,y+90,28,20,'#2e6bff',2,1.5);ln(g,[x+211,y+96,x+222,y+104,x+229,y+94],'#fff',1.4);gText(g,'PLANS',x+220,y+122,7,'#fff');},
 roof(g,x,y,w,h){bar(g,[x+40,y+30,x+40,y-6],'#9aa3b5',9);poly(g,[x+28,y-6,x+52,y-6,x+46,y-16,x+34,y-16],'#c9cdd6');egg(g,x+250,y+60,24,15,'#c9d1e0',2.5,-.4);bar(g,[x+250,y+60,x+262,y+44],'#e84a4a',2.5);for(let i=0;i<8;i++){const a=i*.785;fl(g,x+150+Math.cos(a)*18-4,y+50+Math.sin(a)*18-4,8,8,OUT);}dot(g,x+150,y+50,17,'#ffcf3b',2.5);dot(g,x+150,y+50,6,'#8a5a32');bx(g,x+150,y+h-62,142,23,'#ffe36b',4);gText(g,"GRANDMA GIZMO'S",x+221,y+h-46,13,'#2a1a10','900 ');}});
sight(1070,725,80,"Grandma Gizmo's Workshop",'She is not anybody\'s grandma. She just likes the title.');
thing({x:1150,y:704,r:52,verb:'Read',title:'Blueprint 114',text:['A toaster that apologizes. Status: too good at it.','Blueprint 115: Self-tying shoes. Status: they tied themselves to each other.','Blueprint 116: Bed that makes itself. Status: it left.']});
// the Pancake Machine in her yard really works
keepClear(1280,620,150,230);let cake=0;const cakes=[];
prop({x:1352,y:760,w:130,h:150,box:[-50,-34,100,34],paint(g){gShadow(g,8,4,62,12);bx(g,-50,-62,100,62,'#e84a4a',6,3);bx(g,-44,-56,88,14,'#ff7a6b',4,1.5);poly(g,[-34,-62,34,-62,46,-104,-46,-104],'#c9cdd6',3);gText(g,'BATTER',0,-78,13,'#2a1a10','900 ');bx(g,-24,-34,48,20,'#2a1638',4);bar(g,[30,-104,30,-134,46,-134],'#8fa8b8',7);dot(g,-36,-24,7,'#ffcf3b');dot(g,38,-26,6,'#5cb85c');}});
live({x:1352,y:760,w:320,h:340,sortY:762,update(dt){cake=Math.max(0,cake-dt);if(cake>0&&Math.random()<dt*7)cakes.push({x:1352,y:744,vx:(Math.random()-.5)*190,vy:-160-Math.random()*90,t:1.5});for(const c of cakes){c.t-=dt;if(c.t>.5){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=420*dt;}}while(cakes.length&&cakes[0].t<0)cakes.shift();},
 draw(g){const a=T*(cake>0?9:1.2);g.save();g.translate(1316,736);g.rotate(a);for(let i=0;i<6;i++){g.rotate(1.047);fl(g,-2,-11,4,6,OUT);}dot(g,0,0,8,'#ffcf3b',1.8);g.restore();if(cake>0){dot(g,1400,620-((T*40)%30),7,'#fff',1.5);}for(const c of cakes){egg(g,c.x,c.y,11,6,'#d9964a',1.8);gOval(g,c.x,c.y-1.5,7,3,'#f0c070');}}});
thing({x:1352,y:790,r:66,up:20,verb:'Pull lever',act(){cake=2.6;float(1352,620,'CHUGGA CHUGGA','#ffe36b',1.6);P.hp=Math.min(P.maxHp,P.hp+10);}});

/* ---------- the garage sale ---------- */
keepClear(1190,890,240,240);
paint('floor',1160,870,290,270,g=>softPatch(g,1200,905,215,200,'#7fb35a',21));
const saleTable=(x,y,items,c)=>{prop({x,y,w:110,h:52,box:[-48,-26,96,26],paint(g){gShadow(g,4,3,52,8);bar(g,[-42,-14,-42,0],'#9aa3b5',3);bar(g,[42,-14,42,0],'#9aa3b5',3);bx(g,-48,-32,96,20,c,3);items(g);}});};
saleTable(1255,965,g=>{bx(g,-40,-46,20,16,'#22222c',3);bx(g,-37,-43,14,9,'#5ec8f2',2,1);dot(g,0,-34,8,'#ffcf3b');bar(g,[0,-42,0,-48],'#ffcf3b',2);bx(g,20,-42,20,14,'#c78bff',2);},'#fff6dc');
saleTable(1375,1000,g=>{for(let i=0;i<5;i++)bx(g,-42+i*17,-44+(i%2)*3,12,16,['#e84a4a','#4f81bd','#5cb85c','#ffcf3b','#ff9ad1'][i],1,1.5);},'#9fd8ff');
saleTable(1250,1065,g=>{egg(g,-26,-36,12,8,'#c96f3f');dot(g,-20,-44,6,'#c96f3f');bx(g,6,-44,34,14,'#8a5a32',2);ln(g,[10,-37,36,-37],'#ffcf3b',2);},'#ffd0c0');
prop({x:1400,y:1108,w:60,h:120,r:10,paint(g){gShadow(g,3,3,16,5);bar(g,[0,0,0,-60],'#8a5a32',5);egg(g,0,-76,20,24,'#7a5a35',2.5);bar(g,[-12,-94,-22,-112,-30,-108],'#d9b27a',4);bar(g,[12,-94,22,-112,30,-108],'#d9b27a',4);dot(g,-7,-80,4,'#fff',1.5);dot(g,8,-80,4,'#fff',1.5);gOval(g,-5,-80,1.8,2,OUT);gOval(g,6,-80,1.8,2,OUT);egg(g,0,-64,9,6,'#3a2818',1.5);bx(g,-16,-46,32,14,'#fff6dc',1,1.5);gText(g,'NOT 4 SALE',0,-36,6,'#e84a4a','900 ');}});
paint('object',1180,890,260,60,g=>{bar(g,[1200,940,1200,905],'#8a5a32',4);bar(g,[1420,940,1420,905],'#8a5a32',4);bx(g,1204,896,212,24,'#ff8a3d',3,2.4);gText(g,'GARAGE SALE! 25 CENTS',1310,913,15,'#fff','900 ');});
thing({x:1255,y:985,r:52,verb:'Shop',title:'Bargain table',text:['A TV with one channel. The channel is static. 25 cents.','A lamp that is haunted, but only a little. 10 cents off.','A box labeled MISC. Inside: a smaller box labeled MISC.']});
let moose=0;thing({x:1385,y:1112,r:52,verb:'Pet moose',act(){moose++;float(1400,980,['...','It blinked.','Did it just hum?','MOOSE.'][moose%4],'#ffd9a8',1.6);}});

/* ---------- the ice cream truck, still jingling ---------- */
let jingle=0;
prop({x:1345,y:1226,w:150,h:112,box:[-62,-44,124,44],paint(g){gShadow(g,8,4,72,12);bx(g,-62,-78,88,72,'#fff',8,3);bx(g,26,-60,36,54,'#ff9ad1',8,3);bx(g,42,-52,15,20,'#9fd2ee',3);bx(g,-62,-24,124,12,'#ff9ad1',2);bx(g,-50,-62,56,28,'#2a1638',3);poly(g,[-56,-64,12,-64,18,-52,-62,-52],'#ffcf3b');for(let i=0;i<4;i++)poly(g,[-56+i*19,-64,-48+i*19,-64,-50+i*19,-52,-60+i*19,-52],'#e84a4a',1);for(const a of[-38,40])dot(g,a,-6,11,'#22222c',2.6);
 poly(g,[-30,-78,-14,-78,-22,-92],'#e0a050');dot(g,-22,-96,11,'#ff9ad1',2.4);dot(g,-27,-103,7,'#fff6dc',2);gText(g,'ICE CREAM',-18,-13,11,'#fff','900 ');}});
live({x:1345,y:1180,w:260,h:240,z:'over',update(dt){jingle-=dt;if(jingle<0&&near(1345,1200,420)){jingle=1.1;float(1320+Math.random()*50,1108,Math.random()<.5?'♪':'♫',['#ff9ad1','#9fd8ff','#ffe36b'][Math.floor(Math.random()*3)],1.8);}},draw(){}});
thing({x:1318,y:1246,r:62,up:60,verb:'Take one',title:'Free popsicle',text:['Flavor: Blue. Just blue.','Flavor: Purple. You check that it is grape. It is probably grape.','There is a wasp in the sprinkles. The wasp can have the sprinkles.'],act(){P.hp=Math.min(P.maxHp,P.hp+20);notes(1330,1120,5,'#ff9ad1');}});
light(1345,1190,130,.8,'#ffb3dd');

/* ---------- lemonade stand ---------- */
prop({x:745,y:1296,w:100,h:96,box:[-38,-22,76,22],paint(g){gShadow(g,5,3,44,8);bar(g,[-36,0,-36,-74],'#c9965a',4);bar(g,[36,0,36,-74],'#c9965a',4);bx(g,-40,-34,80,34,'#c9965a',3,2.6);gText(g,'LEMONADE',0,-12,13,'#fff6b0','900 ');poly(g,[-46,-66,46,-66,38,-86,-38,-86],'#ffe36b',2.6);for(let i=0;i<4;i++)fl(g,-34+i*20,-84,9,17,'#fff');bx(g,-26,-52,16,18,'#ffe98a',3);dot(g,12,-40,5,'#ffe36b',1.5);bx(g,20,-46,10,12,'#fff',2,1.5);}});
thing({x:745,y:1304,r:56,up:90,verb:'Drink',title:'Lemonade, 50 cents',text:['Honor system. You leave an IOU. It joins eleven other IOUs. They are all yours.','Pucker level: raccoon.'],act(){P.hp=Math.min(P.maxHp,P.hp+15);P.st=P.maxSt;float(P.x,P.y-40,'ahhh!','#ffe36b',1.2);}});

/* ================= THE BIRTHDAY PARTY ================= */
home({x:960,y:1610,w:300,h:200,i:3,door:'#ff9ad1',wall:'#e9dff2',boards:'#c9965a',pathTo:1884,f:[
 ['rug',80,70,150,90,'#ff9ad1'],['table',98,86,102,44,'#fff'],['tv',236,40,44,34],['crate',250,140,28,26,'#e84a4a'],['crate',254,112,24,22,'#4f81bd'],['chair',104,60,18,24,'#ffcf3b'],['chair',142,60,18,24,'#9fd8ff'],['chair',180,60,18,24,'#ffcf3b']],
 more(g,x,y){for(let i=0;i<10;i++)poly(g,[x+24+i*26,y+20,x+44+i*26,y+20,x+34+i*26,y+36],['#e84a4a','#ffcf3b','#4f81bd','#5cb85c'][i%4],1.4);
  egg(g,x+154,y+108,26,13,'#fff');bx(g,x+130,y+90,48,18,'#ffb3dd',5);egg(g,x+154,y+90,24,8,'#fff0f7');for(let i=0;i<4;i++){bar(g,[x+140+i*9,y+88,x+140+i*9,y+80],'#9fd8ff',2);}
  for(const a of[112,196]){egg(g,x+a,y+114,8,5,'#fff',1.2);poly(g,[x+a-5,y+113,x+a+5,y+113,x+a,y+106],'#ffb3dd',1);}
  const R=seeded(3);for(let i=0;i<50;i++)fl(g,x+24+R()*250,y+60+R()*116,3,3,['#e84a4a','#ffcf3b','#4f81bd','#5cb85c'][i%4]);
  bx(g,x+88,y+24,132,16,'#fff',2,1.5);gText(g,'HAPPY 8TH ZOE!',x+154,y+36,11,'#e84a4a','900 ');},
 roof(g,x,y,w,h){for(let i=0;i<12;i++)poly(g,[x+8+i*24,y+h-40,x+28+i*24,y+h-40,x+18+i*24,y+h-26],['#e84a4a','#ffcf3b','#4f81bd','#5cb85c'][i%4],1.4);}});
sight(1110,1755,85,"Zoe's Birthday Party",'The candles were still lit. She got one wish in before the bus.');
let candle=0;live({x:1114,y:1700,w:70,h:60,sortY:1722,draw(g){for(let i=0;i<4;i++){const cx=1100+i*9;if(candle<T)gOval(g,cx,1686+Math.sin(T*9+i)*.7,2.4,4,'#ffb03b');else gOval(g,cx,1684-((T*14+i*3)%12),2,2,'rgba(220,220,230,.6)');}}});
thing({x:1114,y:1756,r:52,up:66,verb:'Blow',title:'Eight candles... four are left',text:['You make a wish. You wish for a bigger stick.','The candles light themselves again. Trick candles. Good party.'],act(){candle=T+4;for(let i=0;i<4;i++)poof(1100+i*9,1684,'#ffe36b',2);}});
thing({x:1198,y:1758,r:50,verb:'Peek',title:'A present',text:['The tag says "To Zoe, from Norman. It is a normal gift." It is ticking. No. It is purring.','You put it back. You are not a present thief.']});
// balloons outside
const balloon=(x,y,cols)=>{prop({x,y,w:20,h:14,key:'weight',paint(g){bx(g,-6,-8,12,9,'#9aa3b5',2);}});live({x,y:y-60,w:120,h:150,sortY:y,draw(g){cols.forEach((c,i)=>{const a=x+(i-(cols.length-1)/2)*19+Math.sin(T*1.1+i)*5,b=y-78-(i%2)*16+Math.cos(T+i)*3;ln(g,[x,y-6,a,b+14],'rgba(255,255,255,.7)',1.3);egg(g,a,b,11,14,c);gOval(g,a-4,b-5,3,4,'rgba(255,255,255,.6)');});}});};
balloon(1020,1856,['#e84a4a','#ffcf3b','#4f81bd']);balloon(1112,1856,['#5cb85c','#ff9ad1','#ffcf3b']);
// a trampoline that really bounces
let bounce=0;keepClear(1310,1590,120,160);
paint('object',1296,1640,150,120,g=>{gShadow(g,1372,1706,60,36);egg(g,1370,1698,56,38,'#2e6bff',3);egg(g,1370,1694,46,30,'#22222c',2.5);g.strokeStyle='rgba(255,255,255,.15)';g.lineWidth=1.5;for(let i=-3;i<4;i++){g.beginPath();g.moveTo(1370+i*12,1668);g.lineTo(1370+i*12,1720);g.stroke();}});
live({x:1370,y:1700,w:300,h:260,z:'over',update(dt){bounce=Math.max(0,bounce-dt);if(P.air>0){P.air-=dt;if(P.air<=0){P.air=0;if(near(1370,1698,48)){P.airT=P.air=.75;poof(P.x,P.y+8,'#9fd8ff',4);if(Math.random()<.35)float(P.x,P.y-70,['Wheee!','BOING!','Hi, sky!'][Math.floor(Math.random()*3)],'#fff',1);}}}else if(phase==='play'&&near(1370,1698,42)&&bounce<=0){P.airT=P.air=.75;}},draw(){}});
prop({x:905,y:1562,w:80,h:70,box:[-26,-26,52,26],paint(g){gShadow(g,5,3,34,8);bx(g,-26,-32,52,32,'#c0504d',3,2.6);poly(g,[-34,-30,0,-60,34,-30],'#7a4f2e',2.6);g.beginPath();g.arc(0,-8,12,Math.PI,0);g.lineTo(12,0);g.lineTo(-12,0);gInk(g,'#2a1638');bx(g,-22,-34,44,11,'#fff6dc',2,1.5);gText(g,'BISCUIT',0,-25.5,9,'#2a1a10','900 ');}});
thing({x:905,y:1572,r:50,up:62,verb:'Look',title:"Biscuit's doghouse",text:'Biscuit took the bus. He got a window seat. Someone small has been napping on his blanket, and it smells of tuna.'});

/* ---------- lawn sprinklers and leaf piles ---------- */
const sprinkler=(x,y)=>live({x,y,w:170,h:130,draw(g){dot(g,x,y,4,'#5cb85c',1.6);const a=Math.sin(T*1.3)*1.1;for(let k=0;k<3;k++)for(let i=1;i<6;i++){const q=(i/6+T*1.6+k*.1)%1,an=-1.57+a+(k-1)*.22;g.globalAlpha=.8-q*.6;gOval(g,x+Math.cos(an)*q*66,y+Math.sin(an)*q*34-Math.sin(q*3.14)*20,2.6,2.6,'#c9eeff');}g.globalAlpha=1;}});
sprinkler(620,1530);sprinkler(880,858);sprinkler(1690,2240);sprinkler(2410,1100);
const leaves=[];
const leafPile=(x,y)=>{const o={x,y,t:0};live({x,y,w:110,h:70,sortY:y+6,update(dt){o.t=Math.max(0,o.t-dt);if(o.t===0&&near(x,y,26)){o.t=25;for(const c of['#e8842b','#d9534f','#ffcf3b'])poof(x,y-6,c,9);float(x,y-30,'crunch!','#ffcf3b',1);}},
 draw(g){const k=o.t>0?.35:1;g.save();g.translate(x,y);gOval(g,3,4,32,11,'rgba(10,0,25,.25)');if(k===1){g.beginPath();g.ellipse(0,0,31,18,0,Math.PI,0);g.ellipse(0,0,31,8,0,0,Math.PI);gInk(g,'#d9692b');}for(let i=0;i<14;i++){const a=i*2.4,d=k===1?(i%7)*4:i*3.4;gOval(g,Math.cos(a)*d,(k===1?-7:2)+Math.sin(a)*d*.35,5,3.2,['#ffcf3b','#e84a4a','#ff9f45','#b5523f'][i%4]);}g.restore();}});};
for(const[a,b]of[[470,1500],[1130,480],[700,2230],[1560,520],[2660,740],[2100,2210],[3020,560],[3280,1180],[3990,1190],[4200,1330],[4380,560],[4660,1080]])leafPile(a,b);

/* ---------- north Maple Street: the tire swing ---------- */
trail([[930,480],[1050,430],[1190,390],[1300,330],[1436,300]],22,'#7f8a4a','#5f7238');
let tire=.12,swingA=0;keepClear(1080,60,270,340);
prop({x:1205,y:330,w:260,h:290,r:20,paint(g){gShadow(g,10,6,70,20);g.beginPath();g.moveTo(-24,8);g.quadraticCurveTo(-12,-40,-16,-130);g.lineTo(16,-130);g.quadraticCurveTo(12,-40,26,8);gInk(g,'#6b4a2e',3);bar(g,[0,-110,60,-128,104,-126],'#6b4a2e',11);
 const L=[[0,-200,70],[-62,-170,46],[62,-172,48],[-30,-240,42],[36,-240,40],[100,-150,28],[-100,-150,26]];for(const[a,b,r]of L)gOval(g,a,b,r+3,r+3,OUT);for(const[a,b,r]of L)gOval(g,a,b,r,r,'#a8421f');for(const[a,b,r]of L)gOval(g,a-r*.12,b-r*.16,r*.82,r*.82,'#d9692b');for(const[a,b,r]of L)gOval(g,a-r*.3,b-r*.36,r*.42,r*.42,'#ffb35c');}});
live({x:1290,y:300,w:160,h:200,sortY:334,update(dt){swingA=Math.max(.1,swingA-dt*.12);},draw(g){const a=Math.sin(T*2.2)*swingA,X=1300+Math.sin(a)*78,Y=208+Math.cos(a)*84;gOval(g,X,322,18,6,'rgba(10,0,25,.25)');bar(g,[1300,206,X,Y],'#d9b27a',2);egg(g,X,Y+14,17,19,'#22222c',2.5);egg(g,X,Y+14,7,9,'#4c8c3c',2);}});
thing({x:1300,y:338,r:60,up:60,verb:'Push',act(){swingA=1;float(1300,180,'wheeee','#fff',1.3);}});
think(1160,480,80,'My broom is not very scary.');

/* ================= THE BACKYARDS ================= */
/* ---------- Dev's house: the blanket fort ---------- */
home({x:1980,y:890,w:225,h:190,i:6,door:'#e84a4a',wall:'#e3eecf',boards:'#b98a55',pathTo:1112,f:[
 ['counter',22,42,44,28,'#ffd6a0'],['fridge',70,32,32,46,'#ff8a3d'],['sofa',112,46,88,28,'#4f81bd'],['table',24,102,34,26]],
 more(g,x,y){ // the fort: sheets hung between the sofa and two chairs
  FURN.rug(g,x+104,y+80,102,76,'#7a3bd6');poly(g,[x+100,y+128,x+112,y+72,x+200,y+72,x+208,y+128],'#ff9f45',2.5);poly(g,[x+124,y+128,x+133,y+72,x+150,y+72,x+148,y+128],'#ffe3c0',1.2);poly(g,[x+172,y+128,x+168,y+72,x+184,y+72,x+193,y+128],'#ffe3c0',1.2);
  poly(g,[x+138,y+129,x+154,y+90,x+172,y+129],'#2a1638',2);dot(g,x+155,y+118,3,'#ffe36b',1);bx(g,x+112,y+136,24,15,'#c9965a',2,1.5);egg(g,x+124,y+143,8,5,'#ffb35c',1);bx(g,x+180,y+138,16,12,'#e84a4a',2,1.5);
  for(let i=0;i<4;i++)poly(g,[x+30+i*6,y+112-i*2,x+44+i*3,y+112-i*2,x+38+i*4,y+122],'#ffcf3b',1);}});
wall(2080,962,110,56);
sight(2120,1045,62,'Fort Pillowcastle','No shoes. No monsters. Password: snacks.');
thing({x:2118,y:1036,r:46,verb:'Read',title:'Note 3, from Dev',text:'Eli! I guarded this fort for TWO hours. Then I ran out of cheese puffs. Going to Maya\'s, she has a map AND a pantry. South block, orange flag. Dev'});
thing({x:2040,y:974,r:46,verb:'Open',title:"Dev's fridge",text:['Ketchup. More ketchup. A labeled sandwich: "DEV\'S. This one is bait."','Still ketchup.']});
light(2134,1010,60,.7,'#ff9f45');

/* ---------- block A: pool, laundry, campout ---------- */
wall(1636,792,200,86,'water');keepClear(1610,770,260,130);
paint('object',1610,766,260,140,g=>{gShadow(g,1744,846,120,50);bx(g,1626,782,220,106,'#e8e8f0',14,3);bx(g,1636,792,200,86,'#3fb0e0',10,2.4);for(let i=0;i<9;i++)ln(g,[1650+i*21,806+(i*29)%60,1658+i*21,802+(i*29)%60,1666+i*21,806+(i*29)%60],'rgba(255,255,255,.6)',2);bar(g,[1826,800,1846,800],'#c9cdd6',3);bar(g,[1826,810,1846,810],'#c9cdd6',3);});
live({x:1735,y:835,w:200,h:120,sortY:850,draw(g){const x=1735+Math.sin(T*.4)*52,y=838+Math.cos(T*.53)*18;gOval(g,x+4,y+8,24,8,'rgba(10,30,70,.3)');egg(g,x,y,23,12,'#ff7ab8',2.4);egg(g,x,y-2,12,5,'#3fb0e0',1.6);bar(g,[x+16,y-4,x+24,y-22,x+17,y-31],'#ff7ab8',5);dot(g,x+15,y-32,5.5,'#ff7ab8');poly(g,[x+10,y-34,x+3,y-29,x+11,y-28],'#ffcf3b',1.4);gOval(g,x+14,y-33,1.2,1.4,OUT);}});
thing({x:1735,y:900,r:62,verb:'Look',title:'A swimming pool',text:['The flamingo has been going in circles since Tuesday. He seems fine with it.','No running. No diving. No goo, please.']});
const laundry=(x,y,cols)=>{prop({x,y,w:170,h:62,box:[[-74,-6,8,8],[66,-6,8,8]],key:'line',paint(g){for(const a of[-70,70]){bar(g,[a,0,a,-50],'#c9cdd6',4);bar(g,[a-9,-48,a+9,-48],'#c9cdd6',3);}ln(g,[-70,-48,0,-43,70,-48],'#fff',1.5);}});
 live({x,y:y-20,w:170,h:80,sortY:y+1,draw(g){cols.forEach((c,i)=>{const a=x-58+i*28,s=Math.sin(T*2.4+i*.8)*4;poly(g,i%3===1?[a,y-46,a+20,y-46,a+20+s,y-16,a+13+s,y-16,a+10+s*.5,y-34,a+7+s,y-16,a+s,y-16]:[a-2,y-46,a+22,y-46,a+22+s,y-20,a-2+s,y-20],c,1.8);});}});};
laundry(2070,800,['#e84a4a','#4f81bd','#fff','#ffcf3b']);laundry(1080,2275,['#9fd8ff','#ff9ad1','#5cb85c','#fff']);laundry(2560,2270,['#c78bff','#e84a4a','#fff','#ff8a3d']);
prop({x:2640,y:960,w:140,h:100,box:[-52,-40,104,40],paint(g){gShadow(g,8,5,66,14);poly(g,[-60,0,-20,-82,40,-82,62,0],'#5cb85c',3);poly(g,[-60,0,-20,-82,10,0],'#7fd67a',2.4);poly(g,[-36,0,-20,-56,-6,0],'#2a1638',2);}});
paint('floor',2500,900,230,210,g=>{softPatch(g,2530,940,170,140,'#8a9a4c',31);});
prop({x:2570,y:1040,w:50,h:30,r:12,paint(g){gShadow(g,2,2,18,6);for(let i=0;i<7;i++){const a=i*.9;dot(g,Math.cos(a)*15,Math.sin(a)*8-2,4.5,'#9a94a8',1.5);}bar(g,[-9,0,9,-8],'#5b3a1e',4);bar(g,[-9,-8,9,0],'#5b3a1e',4);}});
thing({x:2600,y:1050,r:56,verb:'Toast',title:'Marshmallow',text:['Golden brown on one side. A tiny torch on the other.','You eat it. It is mostly ash and joy.'],act(){poof(2570,1030,'#ffb03b',10);P.hp=Math.min(P.maxHp,P.hp+10);}});
paint('object',2280,770,130,90,g=>{bx(g,2300,790,78,46,'#c9965a',3,2.4);poly(g,[2378,790,2402,813,2378,836],'#e84a4a');bx(g,2290,780,14,16,'#e84a4a',2);bx(g,2290,832,14,16,'#e84a4a',2);dot(g,2350,813,10,'#9fd8ff');gText(g,'NASA-ISH',2325,817,8,'#2a1a10','900 ');});
thing({x:2340,y:850,r:56,verb:'Launch',title:'Cardboard rocket',text:'3... 2... 1... You make the noise with your mouth. It is a very good noise.',act(){for(let i=0;i<4;i++)poof(2290-i*10,813,i%2?'#ffb03b':'#e84a4a',8);shake=5;}});

/* ---------- block B: the pumpkin, the train, the plant house ---------- */
keepClear(1980,1470,200,120);
prop({x:2085,y:1572,w:200,h:150,box:[-70,-52,140,52],paint(g){gShadow(g,12,4,88,18);for(const[a,w]of[[-52,38],[52,38],[-28,42],[28,42],[0,40]])egg(g,a,-54,w,54,a?'#e8742b':'#ff9340',3);for(const a of[-40,-12,16])gOval(g,a,-84,7,14,'rgba(255,255,255,.28)');bar(g,[0,-104,6,-124,20,-130],'#4f8f3e',9);egg(g,36,-112,20,10,'#5cb85c',2,-.3);poly(g,[-30,-30,-4,-42,22,-30,16,8,-26,8],'#2e6bff',2);dot(g,-4,-24,14,'#ffcf3b');gText(g,'1st',-4,-19,13,'#2a1a10','900 ');}});
sight(2085,1600,85,'Big Gerald','First prize pumpkin. 611 pounds. Do not call him a squash.');
thing({x:2060,y:1594,r:62,up:140,verb:'Knock',title:'Big Gerald',text:['Bonk. Sounds hollow. Something inside goes "occupied."','Bonk bonk. "STILL occupied."'],act(){float(2085,1440,'bonk','#ffcf3b',1.2);}});
// a toy train that goes all the way around the yard
let toot=0,trainA=0;const TR={x:2440,y:1516,rx:180,ry:42};keepClear(2240,1450,400,130);
paint('floor',2240,1450,400,130,g=>{g.strokeStyle='#7a5a35';g.lineWidth=12;g.setLineDash([4,7]);g.beginPath();g.ellipse(TR.x,TR.y,TR.rx,TR.ry,0,0,6.283);g.stroke();g.setLineDash([]);g.strokeStyle='#c9cdd6';g.lineWidth=1.8;for(const k of[-3.5,3.5]){g.beginPath();g.ellipse(TR.x,TR.y,TR.rx+k,TR.ry+k,0,0,6.283);g.stroke();}
 bx(g,TR.x-40,TR.y-20,80,30,'#ffe3c0',3);poly(g,[TR.x-48,TR.y-18,TR.x+48,TR.y-18,TR.x+36,TR.y-32,TR.x-36,TR.y-32],'#e84a4a');gText(g,'TINYTON',TR.x,TR.y+2,11,'#2a1a10','900 ');});
wall(TR.x-40,TR.y-22,80,32);
live({x:TR.x,y:TR.y,w:440,h:150,z:'under',update(dt){toot=Math.max(0,toot-dt);trainA+=dt*(toot>0?1.5:.55);if(toot>0&&Math.random()<dt*6)poof(TR.x+Math.cos(trainA)*TR.rx,TR.y+Math.sin(trainA)*TR.ry-16,'#fff',2);},
 draw(g){for(let i=4;i>=0;i--){const a=trainA-i*.155,x=TR.x+Math.cos(a)*TR.rx,y=TR.y+Math.sin(a)*TR.ry,an=Math.atan2(Math.cos(a)*TR.ry,-Math.sin(a)*TR.rx);g.save();g.translate(x,y-3);g.rotate(an);gOval(g,2,5,13,6,'rgba(10,0,25,.3)');bx(g,-11,-7,22,14,['#e84a4a','#4f81bd','#ffcf3b','#5cb85c','#ff8a3d'][i],3,1.8);if(!i){dot(g,6,0,4,'#22222c',1.4);bx(g,-10,-5,8,10,'#ffcf3b',1,1.3);}else dot(g,0,0,3.4,'#c9965a',1);g.restore();}}});
thing({x:2440,y:1566,r:70,verb:'Toot',act(){toot=5;float(TR.x,TR.y-60,'TOOT TOOT!','#fff',1.6);}});
// the house where every room is plants
home({x:1620,y:1625,w:260,h:195,i:7,door:'#2b9a6e',wall:'#e3eecf',boards:'#7f9a5a',plain:true,pathTo:1868,f:[
 ['pot',22,34,34,46],['pot',60,30,30,42],['pot',206,34,36,50],['pot',206,96,34,46],['pot',22,96,30,44],['table',108,46,84,30,'#7a4f2e'],['pot',160,120,28,38]],
 more(g,x,y){const R=seeded(6);for(let i=0;i<46;i++){const a=x+20+R()*220,b=y+50+R()*125;egg(g,a,b,5+R()*5,3,R()<.5?'#4fbf3a':'#377a35',1,R()*3);}for(let i=0;i<4;i++){bx(g,x+116+i*18,y+52,11,9,'#c96f3f',2,1.4);dot(g,x+121+i*18,y+47,5,['#ff9ad1','#ffcf3b','#fff','#e84a4a'][i],1.4);}
  bx(g,x+72,y+116,38,24,'#dfe9f2',8);dot(g,x+91,y+122,7,'#4fbf3a',1.6);gText(g,'(bath day)',x+91,y+150,7,'#fff');},
 roof(g,x,y,w,h){const R=seeded(9);for(let i=0;i<70;i++){const a=x+R()*w,b=y-12+R()*(h-30);egg(g,a,b,9+R()*6,5,R()<.5?'#4fbf3a':'#377a35',1.2,R()*3);}for(let i=0;i<9;i++)dot(g,x+14+R()*(w-28),y+R()*(h-60),5,['#ff9ad1','#ffcf3b','#fff'][i%3],1.4);}});
sight(1735,1760,75,'The Plant House','Mr. Fennel moved out in 2009. The plants did not.');
let bigP=0;live({x:1786,y:1700,w:90,h:140,sortY:1698,update(dt){bigP=Math.max(0,bigP-dt);},draw(g){const o=bigP>0?Math.abs(Math.sin(T*12))*9:2+Math.sin(T*2),s=Math.sin(T*1.4)*4;bx(g,1772,1674,28,22,'#c96f3f',3);bar(g,[1786,1674,1780+s,1650,1786+s,1636],'#377a35',5);egg(g,1786+s,1626,19,15,'#e84a4a',2.4);for(const[a,b]of[[-9,-6],[4,-9],[11,-2]])gOval(g,1786+s+a,1626+b,2.6,2.2,'#ffe3c0');egg(g,1786+s,1631,12,o,'#4a1020',1.6);}});
thing({x:1786,y:1716,r:56,up:90,verb:'Feed',title:'A large plant',text:['You offer a crumb. It takes your sleeve instead. It gives the sleeve back.','The tag says "Doris. Likes flies, jazz, and people who ask first."'],act(){bigP=1.4;float(1786,1590,'nom nom','#ff9ad1',1.3);}});

/* ---------- Maya's house: maps everywhere ---------- */
home({x:2268,y:1615,w:230,h:200,i:9,door:'#ff8a3d',wall:'#f3e6c8',boards:'#a8743f',pathTo:1868,f:[
 ['table',58,76,120,56,'#c9965a'],['shelf',22,32,50,38],['bed',176,40,36,30,'#5cb85c'],['crate',22,146,28,26]],
 more(g,x,y){ // Maya's map of the whole town, with the five regions
  bx(g,x+66,y+80,104,46,'#fff6dc',2,1.6);fl(g,x+69,y+83,48,13,'#2f7a4a');fl(g,x+69,y+97,72,12,'#7fbf5a');fl(g,x+69,y+110,48,13,'#e0c050');fl(g,x+118,y+110,49,13,'#9aa3b5');fl(g,x+118,y+83,49,13,'#9d4dff');fl(g,x+142,y+97,25,12,'#9d4dff');ln(g,[x+101,y+83,x+99,y+123],'#3f86ad',2);
  ln(g,[x+76,y+103,x+84,y+103,x+84,y+90],'#e84a4a',2);g.fillStyle='#e84a4a';gText(g,'X',x+86,y+92,10,'#e84a4a','900 ');
  for(const[a,b,c]of[[86,26,'#9fd8ff'],[118,24,'#fff6dc'],[146,27,'#ffd0c0']])bx(g,x+a,y+b,24,17,c,1,1.4);ln(g,[x+98,y+34,x+130,y+32,x+158,y+36],'#e84a4a',1.4);},
 roof(g,x,y,w,h){bar(g,[x+200,y+20,x+200,y-10],'#8a5a32',4);poly(g,[x+202,y-12,x+222,y-6,x+202,y+2],'#ff8a3d');}});
thing({x:2386,y:1762,r:56,verb:'Read',title:'Note 4, from Maya',text:'Eli! The gym is bad news. Glord sleeps there and we are too small to fight him. YET. We are hiding in Whisper Woods. Take Forest Road north from Oak Street. Maya'});
think(2348,1850,70,'Maya always has a plan. I have a broom.');

/* ---------- Jun's house and Radio Jun ---------- */
home({x:1870,y:185,w:240,h:185,i:11,door:'#5cb85c',wall:'#dfe9f2',boards:'#8f7a9c',pathTo:432,f:[
 ['rug',86,84,80,56,'#2e6bff'],['bed',22,44,44,64,'#5ec8f2'],['table',86,42,84,32,'#6f7787'],['shelf',178,30,42,58,'#6f7787'],['crate',192,118,28,24]],
 more(g,x,y){for(const[a,c]of[[92,'#5cb85c'],[116,'#e84a4a'],[142,'#ffcf3b']]){bx(g,x+a,y+46,20,16,'#22222c',2,1.5);bx(g,x+a+3,y+49,14,8,c,1,1);}const R=seeded(5);for(let i=0;i<16;i++){const a=x+76+R()*110,b=y+80+R()*78;ln(g,[a,b,a+8-R()*16,b+6],['#e84a4a','#ffcf3b','#5cb85c'][i%3],2);}},
 roof(g,x,y,w,h){bx(g,x+130,y+h-62,96,22,'#22222c',3);gText(g,'RADIO JUN',x+178,y+h-46,14,'#b6ff3b','900 ');}});
thing({x:1998,y:272,r:50,verb:'Read',title:'Note 2, from Jun',text:'Eli! I built an antenna. All it picks up is snoring. HUGE snoring. Dev is saving you a spot in his blanket fort, across Oak, behind the houses. Jun'});
thing({x:2068,y:318,r:44,verb:'Press',title:'A robot hand',text:['It gives you a high five. Then another. Then you have to leave the room.','THUMBS UP. THUMBS UP. THUMBS UP.'],act(){float(2075,290,'high five!','#5ec8f2',1.2);poof(2075,300,'#5ec8f2',6);}});
let radio=0;keepClear(2095,20,170,200);
prop({x:2180,y:330,w:110,h:310,box:[-26,-22,52,24],paint(g){gShadow(g,10,4,44,10);bar(g,[-26,0,-6,-230],'#c9cdd6',4);bar(g,[26,0,6,-230],'#c9cdd6',4);for(let i=0;i<7;i++){const a=26-i*2.9,b=26-(i+1)*2.9,y=-i*33;ln(g,[-a,y,b,y-33],'#9aa3b5',3);ln(g,[a,y,-b,y-33],'#9aa3b5',3);bar(g,[-a,y,a,y],'#c9cdd6',2);}egg(g,-14,-170,24,18,'#dfe3ee',2.5,-.4);bar(g,[-14,-170,-30,-184],'#e84a4a',3);bar(g,[-34,-222,34,-222],'#ff8a3d',4);bar(g,[-24,-240,24,-240],'#ff8a3d',4);bar(g,[0,-226,0,-276],'#c9cdd6',4);dot(g,34,-120,9,'#ffcf3b');egg(g,20,-60,13,17,'#c0504d');gText(g,'toaster',20,-57,6,'#fff');}});
live({x:2180,y:120,w:200,h:200,z:'glow',update(dt){radio=Math.max(0,radio-dt);},draw(g){const on=Math.sin(T*4)>0||radio>0;gOval(g,2180,52,5,5,on?'#ff4d4d':'#6a2030');if(on)glowAt(2180,52,24,'#ff4d4d',.6,true);if(radio>0)for(let i=0;i<3;i++){const q=(T*.9+i/3)%1;g.globalAlpha=1-q;g.strokeStyle='#b6ff3b';g.lineWidth=3;g.beginPath();g.arc(2180,52,10+q*60,0,6.283);g.stroke();}}});
sight(2180,365,75,'Radio Jun','Three hundred feet tall, says Jun. Jun is not good at feet.');
thing({x:2180,y:352,r:58,verb:'Tune in',title:'Radio Jun',text:['Kssshhh... "zzzzZZZZzzz... no... MY crown... zzzz"','Kssshhh... "This is the bus. Everyone is safe. We counted. We are missing four kids."','Kssshhh... a very sad song about a very round cat.'],act(){radio=3;}});
light(2180,300,90,.6,'#ff8a8a');

/* ---------- THE HOUSE ON THE MUSHROOM ---------- */
const MH={x:2615,y:404};keepClear(2470,60,290,360);
paint('floor',2470,240,290,200,g=>{softPatch(g,2500,280,230,120,'#5b4a7a',14);bx(g,2532,300,168,70,'#4a3a3a',4);for(let i=0;i<4;i++)ln(g,[2560+i*34,302,2555+i*36,368],'rgba(157,77,255,.6)',3);});
prop({x:MH.x,y:MH.y,w:320,h:400,r:42,ry:14,down:20,paint(g){gShadow(g,24,4,120,22);
 g.beginPath();g.moveTo(-54,10);g.quadraticCurveTo(-26,-60,-40,-190);g.lineTo(40,-190);g.quadraticCurveTo(28,-60,56,10);g.quadraticCurveTo(0,24,-54,10);gInk(g,'#e9dff5',3.5);for(const a of[-24,-6,14])ln(g,[a*1.3,4,a*.7,-90,a,-180],'rgba(120,80,170,.35)',4);
 g.beginPath();g.moveTo(-150,-176);g.quadraticCurveTo(-130,-262,0,-266);g.quadraticCurveTo(130,-262,150,-176);g.quadraticCurveTo(0,-138,-150,-176);gInk(g,'#9d4dff',3.5);
 g.beginPath();g.moveTo(-138,-184);g.quadraticCurveTo(0,-148,138,-184);g.lineTo(150,-176);g.quadraticCurveTo(0,-138,-150,-176);g.fillStyle='#5a1fb3';g.fill();
 for(const[a,b,r]of[[-104,-208,14],[-60,-182,10],[104,-206,13],[66,-180,9],[4,-172,8]])egg(g,a,b,r*1.2,r*.8,'#e2c6ff',2);
 g.save();g.translate(0,-226);g.rotate(-.06);paintHouse(g,[-82,-128,164,124,1],3);g.restore();
 // a rope of bedsheets, all the way down
 bar(g,[64,-226,72,-170,66,-110,74,-60,68,-18],'#fff',6);for(const[a,b,c]of[[69,-196,'#ff9ad1'],[69,-140,'#9fd8ff'],[70,-84,'#ffe36b'],[71,-38,'#5cb85c']])dot(g,a,b,6,c,1.8);
 bar(g,[-60,0,-66,-22],'#7a4f2e',4);g.save();g.translate(-66,-30);g.rotate(-.2);bx(g,-13,-9,26,16,'#4f81bd',6);g.restore();}});
live({x:MH.x,y:200,w:320,h:360,z:'glow',draw(g){for(let i=0;i<7;i++){const q=(T*.13+i*.143)%1,a=MH.x-120+((i*97)%240)+Math.sin(T+i)*10;g.globalAlpha=Math.sin(q*3.14)*.8;gOval(g,a,250+q*140,2.6,2.6,'#e2c6ff');}}});
sight(MH.x,440,100,'The House on the Mushroom','It grew overnight. The doorbell is now very hard to reach.');
thing({x:MH.x+66,y:MH.y+16,r:60,up:30,verb:'Tug sheets',title:'A rope of bedsheets',text:['Tug tug. High above, a window rattles. Whoever lived here climbed down and ran.','A letter falls out. "Dear neighbor, your mushroom is blocking our sun."'],act(){poof(MH.x+66,250,'#e2c6ff',10);float(MH.x+40,150,'creeeak','#e2c6ff',1.5);}});
think(2540,450,110,"That house is... taller than I remember.");
light(MH.x,250,170,.6,'#b06bff');

/* ---------- arrow to the woods, at the corner of Oak and Forest Road ---------- */
prop({x:1424,y:424,w:120,h:110,r:8,paint(g){gShadow(g,3,3,16,5);bar(g,[0,0,0,-92],'#7a4f2e',6);poly(g,[-48,-92,30,-92,46,-80,30,-68,-48,-68],'#5cb85c',2.5);gText(g,'WHISPER WOODS',-6,-76,9.5,'#fff','900 ');ln(g,[0,-108,0,-96],'#5cb85c',4);poly(g,[-8,-100,8,-100,0,-112],'#5cb85c');poly(g,[46,-60,-30,-60,-46,-49,-30,-38,46,-38],'#ffcf3b',2.5);gText(g,'MAPLE ST',4,-45,10,'#2a1a10','900 ');}});
paint('object',1390,370,170,90,g=>{for(let i=0;i<3;i++){g.save();g.translate(1495,430-i*24);g.rotate(-1.57);ln(g,[-8,0,8,0],'#ffe36b',4);ln(g,[1,-7,9,0,1,7],'#ffe36b',4);g.restore();}});
thing({x:1424,y:436,r:60,up:112,verb:'Read',title:'Note 5, from all of us',text:'Eli: THIS WAY. Up Forest Road, into Whisper Woods. Follow the lanterns. Do not feed the trees. Maya, Jun, and Dev (I already fed one. Sorry.)'});

/* ================= CREEK PARK ================= */
/* ---------- the statue of the town founder ---------- */
keepClear(3020,600,280,430);
// the park's gravel paths
for(const p of[[[3700,540],[3800,800],[3900,1100],[3950,1460],[3950,1560],[4100,1800],[4260,2120]],[[2860,1700],[3080,1620],[3300,1400],[3450,1250]],[[3700,1250],[3900,1400]]])trail(p,26,'#cbbd98','#a89a7a');
openEnd(3500,1920);openEnd(3650,1920);openEnd(3420,1905);openEnd(4365,5970);
trail([[3160,1130],[3160,1010]],34,'#cbbd98','#a89a7a');trail([[3160,760],[3160,556]],34,'#cbbd98','#a89a7a');
paint('floor',3010,740,300,290,g=>{g.beginPath();g.arc(3160,886,136,0,6.283);gInk(g,'#bdb7c9',3);g.strokeStyle='rgba(70,60,90,.35)';g.lineWidth=2;for(const r of[40,76,108]){g.beginPath();g.arc(3160,886,r,0,6.283);g.stroke();}for(let i=0;i<20;i++){const a=i*.314;g.beginPath();g.moveTo(3160+Math.cos(a)*76,886+Math.sin(a)*76);g.lineTo(3160+Math.cos(a)*134,886+Math.sin(a)*134);g.stroke();}});
prop({x:3160,y:900,w:220,h:330,box:[-60,-50,120,50],paint(g){gShadow(g,20,4,96,18);bx(g,-60,-56,120,58,'#9a94a8',4,3);bx(g,-68,-66,136,16,'#b7b1c4',3,3);bx(g,-40,-40,80,26,'#c9965a',2);gText(g,'HORACE T. MAPLE',0,-28,8.5,'#2a1a10','900 ');gText(g,'"I found this."',0,-19,7.5,'#2a1a10');
 const B='#5f9a86',D='#47776a',L='#8cc4ae';bx(g,-30,-112,24,48,D,4,3);bx(g,6,-112,24,48,D,4,3);bx(g,-38,-74,32,12,D,4,3);bx(g,6,-74,34,12,D,4,3);
 g.beginPath();g.moveTo(-42,-104);g.lineTo(-36,-190);g.quadraticCurveTo(0,-206,38,-190);g.lineTo(46,-104);g.closePath();gInk(g,B,3);fl(g,-28,-186,10,74,L);ln(g,[2,-188,2,-106],D,3);for(let i=0;i<4;i++)dot(g,8,-176+i*18,3,L,1.4);
 bar(g,[34,-182,68,-214,92,-246],B,15);dot(g,94,-250,10,B,2.6);bar(g,[96,-256,104,-276],B,6);bar(g,[-34,-180,-58,-150,-44,-126],B,14);
 egg(g,0,-222,30,32,B,3);gOval(g,-10,-234,9,7,L);gOval(g,10,-222,3,4,OUT);ln(g,[-14,-206,0,-201,14,-207],OUT,3);poly(g,[-18,-212,0,-218,18,-212,0,-206],D,1.6);bx(g,-42,-254,84,10,D,4,3);bx(g,-26,-296,52,44,B,4,3);fl(g,-20,-290,8,34,L);
 // somebody took a bite
 g.save();g.globalCompositeOperation='destination-out';for(const[a,b,r]of[[-44,-296,20],[-32,-272,17],[-40,-250,17],[-30,-232,15]]){g.beginPath();g.arc(a,b,r,0,6.283);g.fill();}g.restore();ln(g,[-24,-296,-17,-282,-18,-268,-22,-254,-18,-238,-24,-224],OUT,3);ln(g,[-21,-294,-14,-282,-15,-268],'#d8cfe8',2.5);}});
sight(3160,960,110,'Horace T. Maple','Founder of Maplewood. Something ate the left side of his hat.');
thing({x:3160,y:920,r:74,up:70,verb:'Look',title:'The bite',text:['Bite marks, two feet wide. Next to them, scratched in bronze: "NEEDS SALT. - G."','The pigeons have voted. This is still the best statue.']});
critters('pigeon',3160,985,90,9);
const bench=(x,y)=>prop({x,y,w:80,h:34,key:'bench',box:[-32,-14,64,14],paint(g){gShadow(g,4,3,36,7);bx(g,-34,-30,68,10,'#a8743f',3);bx(g,-34,-16,68,9,'#b98450',3);bar(g,[-26,-7,-26,1],'#6f7787',3);bar(g,[26,-7,26,1],'#6f7787',3);}});
bench(3060,1000);bench(3262,1000);bench(3930,1010);bench(4305,960);

/* ---------- the big playground: a pirate ship and a merry-go-round ---------- */
paint('floor',2860,1400,620,600,g=>{softPatch(g,2905,1445,520,500,'#dfc08c',41);const R=seeded(2);for(let i=0;i<240;i++)fl(g,2920+R()*490,1460+R()*470,2.4,2.4,R()<.5?'rgba(255,245,210,.7)':'rgba(140,100,50,.4)');});
keepClear(2900,1440,540,520);
let cannon=0,wheel=0;
prop({x:3235,y:1880,w:400,h:300,box:[-140,-62,270,62],down:18,paint(g){gShadow(g,16,6,170,20);
 g.beginPath();g.moveTo(-168,-94);g.quadraticCurveTo(-152,2,-110,6);g.lineTo(110,6);g.quadraticCurveTo(168,-6,184,-116);g.lineTo(120,-88);g.lineTo(-110,-80);g.closePath();gInk(g,'#a8643a',3.5);for(let i=1;i<5;i++)ln(g,[-150+i*8,-80+i*18,150-i*8,-82+i*18],'rgba(60,25,10,.4)',2.4);bx(g,-168,-120,62,40,'#8a4a2a',4,3);bx(g,-114,-92,236,12,'#d9964a',3,2.5);
 for(const a of[-70,-10,50]){dot(g,a,-46,13,'#ffcf3b',2.6);dot(g,a,-46,8,'#2a1638',2);}
 for(let a=-100;a<116;a+=24)bar(g,[a,-92,a,-112],'#d9964a',4);bar(g,[-104,-112,120,-112],'#d9964a',5);
 bar(g,[0,-92,0,-282],'#8a5a32',9);bar(g,[-74,-250,74,-250],'#8a5a32',6);bar(g,[96,-92,96,-200],'#8a5a32',7);
 g.beginPath();g.moveTo(-72,-246);g.quadraticCurveTo(-58,-190,-74,-140);g.quadraticCurveTo(0,-122,74,-140);g.quadraticCurveTo(88,-190,72,-246);g.closePath();gInk(g,'#fff6dc',3);for(const k of[-222,-180])ln(g,[-66,k,78,k],'rgba(232,74,74,.8)',11);dot(g,2,-188,20,'#fff',2.5);gOval(g,-6,-190,5,6,OUT);gOval(g,10,-190,5,6,OUT);ln(g,[-6,-176,2,-173,11,-177],OUT,2.5);
 poly(g,[98,-200,98,-140,140,-134],'#4f81bd',2.5);bx(g,-60,-22,120,20,'#fff6dc',3);gText(g,'THE S.S. SPLINTER',0,-8,12,'#2a1a10','900 ');poly(g,[184,-116,206,-128,188,-104],'#ffcf3b');}});
live({x:3235,y:1740,w:460,h:360,sortY:1881,update(dt){cannon=Math.max(0,cannon-dt);wheel*=1-dt*.7;},draw(g){const f=Math.sin(T*3)*4;poly(g,[3236,1600,3270,1606+f,3236,1620],'#22222c');
 g.save();g.translate(3130,1758);g.rotate(wheel);g.strokeStyle=OUT;g.lineWidth=6;g.beginPath();g.arc(0,0,13,0,6.283);g.stroke();g.strokeStyle='#d9964a';g.lineWidth=3;g.stroke();for(let i=0;i<3;i++){g.rotate(1.047);ln(g,[-19,0,19,0],'#d9964a',3);}g.restore();
 if(cannon>0){const q=1-cannon/2.4;for(let i=0;i<14;i++){const k=q*1.3-i*.035;if(k<0||k>1)continue;g.globalAlpha=1-k;g.strokeStyle='#fff';g.lineWidth=2;g.fillStyle=['rgba(159,216,255,.5)','rgba(255,154,209,.5)','rgba(255,227,107,.5)'][i%3];g.beginPath();g.arc(3400+k*110+Math.sin(i*9+T*2)*22,1800-k*(60+i*9),5+i%4*2,0,6.283);g.fill();g.stroke();}g.globalAlpha=1;}}});
sight(3235,1915,110,'The S.S. Splinter','The finest ship ever to sail a sandbox.');
thing({x:3180,y:1906,r:62,up:30,verb:'Steer',act(){wheel+=9;float(3180,1690,['Land ho!','Hard to starboard!','Which one is starboard?'][Math.floor(Math.random()*3)],'#fff',1.4);}});
thing({x:3320,y:1906,r:62,up:30,verb:'Fire!',act(){cannon=2.4;shake=6;float(3380,1780,'BLOOP!','#9fd8ff',1.3);}});
// a proper slide, in place of the little old one
paint('object',2960,1530,240,180,g=>{gOval(g,3080,1620,108,80,'#cda988');const R=seeded(7);for(let i=0;i<50;i++)fl(g,3000+R()*160,1570+R()*100,2.4,2.4,R()<.5?'rgba(255,245,210,.6)':'rgba(120,80,60,.4)');});
prop({x:3070,y:1660,w:200,h:170,box:[[-66,-34,60,34],[-6,-20,70,14]],paint(g){gShadow(g,8,4,88,12);for(const a of[-62,-12])for(const b of[-22,0])bar(g,[a,b,a,b-70],'#8a5a32',5);bx(g,-68,-78,64,14,'#d9964a',3,2.6);poly(g,[-78,-120,-36,-160,6,-120],'#5cb85c',3);bar(g,[-66,-78,-66,-120],'#8a5a32',4);bar(g,[-8,-78,-8,-120],'#8a5a32',4);bar(g,[-54,0,-54,-70],'#c9cdd6',3);bar(g,[-34,0,-34,-70],'#c9cdd6',3);for(let i=1;i<6;i++)bar(g,[-54,-i*12,-34,-i*12],'#c9cdd6',2.4);
 poly(g,[-6,-88,8,-88,60,-20,92,-14,92,2,52,-2,-6,-70],'#e84a4a',3);poly(g,[2,-80,8,-80,56,-14,86,-9,86,-5,54,-8],'#ffcf3b',1.4);}});
let slid=0;live({x:3080,y:1620,w:200,h:200,z:'under',update(dt){if(slid>0){slid-=dt;P.air=Math.max(0,P.air-dt);if(slid<=0)P.air=0;}},draw(){}});
thing({x:3040,y:1674,r:58,up:70,verb:'Slide',act(){P.x=3176;P.y=1672;P.face={x:1,y:0};P.airT=P.air=.5;slid=.5;poof(3150,1664,'#dfc08c',8);float(P.x,P.y-46,['Wheeee!','Again!','Ow. Again!'][Math.floor(Math.random()*3)],'#fff',1.3);}});
let spin=.3,spinA=0;keepClear(3270,1500,130,130);solid(3335,1560,26);
live({x:3335,y:1560,w:150,h:120,sortY:1590,update(dt){spin=Math.max(.25,spin-dt*.8);spinA+=spin*dt;if(spin>3&&near(3335,1560,60))P.st=P.maxSt;},draw(g){gOval(g,3341,1572,52,28,'rgba(10,0,25,.3)');egg(g,3335,1566,50,29,'#b5402f',3);egg(g,3335,1560,50,29,'#e84a4a',3);for(let i=0;i<6;i++){const a=spinA+i*1.047;g.fillStyle=i%2?'#ffcf3b':'#fff';g.beginPath();g.moveTo(3335,1560);g.ellipse(3335,1560,46,26,0,a,a+.5);g.fill();}for(let i=0;i<4;i++){const a=spinA+i*1.571,x=3335+Math.cos(a)*36,y=1560+Math.sin(a)*20;bar(g,[x,y,x,y-20,3335+Math.cos(a)*14,1536+Math.sin(a)*8],'#5ec8f2',3.5);}dot(g,3335,1540,5,'#ffcf3b');}});
thing({x:3335,y:1606,r:74,up:70,verb:'Spin',act(){spin=9;float(3335,1500,'WHOOOOA','#ffe36b',1.4);}});
let sway=.15;keepClear(2930,1470,150,90);
prop({x:3000,y:1520,w:160,h:100,box:[[-70,-6,10,8],[60,-6,10,8]],paint(g){for(const s of[-1,1]){bar(g,[s*52,-84,s*70,2],'#4f81bd',5);bar(g,[s*52,-84,s*44,0],'#4f81bd',5);}bar(g,[-54,-86,54,-86],'#4f81bd',6);}});
live({x:3000,y:1480,w:170,h:120,sortY:1521,update(dt){sway=Math.max(.12,sway-dt*.1);},draw(g){[-28,0,28].forEach((o,i)=>{const s=Math.sin(T*2.3+i*.9)*sway*(i===1?1.3:1),y=1434+60*Math.cos(s*.8)-Math.abs(s)*14;gOval(g,3000+o,1518,11,4,'rgba(10,0,25,.25)');ln(g,[3000+o-7,1434,3000+o-7+s*6,y],'#c9cdd6',1.8);ln(g,[3000+o+7,1434,3000+o+7+s*6,y],'#c9cdd6',1.8);bx(g,3000+o-9+s*6,y,18,6,['#e84a4a','#ffcf3b','#5cb85c'][i],2,1.7);});}});
thing({x:3000,y:1536,r:66,up:80,verb:'Push',title:'Three swings',text:['The middle one was already moving. There is no wind.','You push the left one. The middle one pushes back.'],act(){sway=1;}});
think(2905,1720,90,'The playground is empty. I get first turn!');

/* ---------- picnic, ants and the kite tree ---------- */
keepClear(2960,280,240,110);
paint('floor',2960,280,200,120,g=>{g.save();g.translate(3050,338);g.rotate(-.08);bx(g,-62,-38,124,76,'#e84a4a',4,2.4);for(let i=0;i<6;i++)for(let j=0;j<4;j++)if((i+j)%2)fl(g,-60+i*20,-36+j*18,20,18,'#fff');egg(g,-28,-6,13,9,'#fff');poly(g,[-36,-4,-20,-4,-28,-14],'#ffcf3b',1.5);bx(g,16,-24,32,22,'#c9965a',4);bar(g,[18,-24,32,-38,46,-24],'#a8743f',3);egg(g,2,18,11,7,'#7fd65a');egg(g,2,17,7,4,'#ff5f7a',1.4);bx(g,-50,14,12,14,'#ffe36b',2,1.5);g.restore();});
live({x:3180,y:350,w:220,h:90,z:'under',draw(g){for(let i=0;i<13;i++){const k=((T*.06+i*.045)%1),x=3090+k*180,y=350+Math.sin(k*9)*14;gOval(g,x,y,2.6,1.7,'#2a1a10');gOval(g,x+3,y,1.6,1.4,'#2a1a10');if(i===6){poly(g,[x-9,y-3,x+9,y-3,x,y-14],'#ffe3a0',1.4);}}}});
thing({x:3050,y:384,r:56,verb:'Look',title:'Picnic basket',text:['Napkins, four forks, no pie. There is a pie-shaped hole in the crumbs.','An ant is wearing a crumb like a hat. You salute.']});
let kite=0;keepClear(3230,40,240,260);
prop({x:3345,y:250,w:220,h:240,r:18,paint(g){gShadow(g,10,6,60,18);bx(g,-13,-90,26,96,'#6b4a2e',5,3);const L=[[0,-140,62],[-56,-118,40],[56,-120,42],[-24,-190,36],[32,-186,38]];for(const[a,b,r]of L)gOval(g,a,b,r+3,r+3,OUT);for(const[a,b,r]of L)gOval(g,a,b,r,r,'#c9861f');for(const[a,b,r]of L)gOval(g,a-r*.12,b-r*.16,r*.82,r*.82,'#f0b52e');for(const[a,b,r]of L)gOval(g,a-r*.3,b-r*.36,r*.42,r*.42,'#ffe07a');}});
live({x:3370,y:130,w:260,h:260,z:'over',update(dt){if(kite>0&&kite<3)kite+=dt;},draw(g){const free=kite>0,x=free?3380+Math.sin(T*.8)*26:3372,y=free?250-Math.min(1,kite)*40-Math.min(3,kite)*42+Math.cos(T)*10:84;ln(g,free?[3345,240,3350,(240+y)/2,x,y]:[3358,150,x,y],'rgba(255,255,255,.8)',1.5);g.save();g.translate(x,y);g.rotate(.4+Math.sin(T*2)*.12);poly(g,[0,-26,18,0,0,30,-18,0],'#e84a4a',2.4);poly(g,[0,-26,18,0,0,0],'#ffcf3b',1.6);poly(g,[0,30,-18,0,0,0],'#4f81bd',1.6);for(let i=1;i<4;i++)poly(g,[Math.sin(T*3+i)*5-5,28+i*11,Math.sin(T*3+i)*5+5,34+i*11,Math.sin(T*3+i)*5+5,28+i*11,Math.sin(T*3+i)*5-5,34+i*11],'#ff9ad1',1);g.restore();}});
sight(3345,290,75,'The Kite Tree','This tree has eaten six kites. It is not sorry.');
thing({x:3345,y:272,r:62,up:40,verb:'Tug string',act(){if(!kite){kite=.01;poof(3372,90,'#f0b52e',16);float(3345,190,"It's free!",'#ffe36b',1.6);}else float(3345,190,'Fly, you beauty.','#fff',1.4);}});

/* ---------- the pond and THE DUCK ---------- */
trail([[3850,900],[3930,985],[4120,985],[4300,935],[4345,820],[4320,690]],26,'#cbbd98','#a89a7a');
keepClear(3990,620,270,140);let quack=0;const DK={x:4125,y:868};
live({x:DK.x,y:DK.y-110,w:300,h:330,sortY:900,update(dt){quack=Math.max(0,quack-dt);},draw(g){
 const s=sprite('mayor duck',280,290,g=>{g.translate(130,270);
  g.beginPath();g.moveTo(-108,-60);g.quadraticCurveTo(-128,-120,-96,-128);g.quadraticCurveTo(-60,-104,-20,-112);g.quadraticCurveTo(40,-108,98,-92);g.quadraticCurveTo(128,-30,70,2);g.quadraticCurveTo(-20,22,-84,-4);g.quadraticCurveTo(-108,-26,-108,-60);gInk(g,'#ffcf3b',4);
  gOval(g,-10,-12,84,16,'rgba(210,130,20,.35)');egg(g,-14,-62,48,30,'#ffbf1f',3,-.12);gOval(g,-26,-76,24,8,'rgba(255,255,255,.35)');
  dot(g,44,-164,56,'#ffcf3b',4);gOval(g,24,-190,20,13,'rgba(255,255,255,.55)');egg(g,98,-150,32,13,'#ff8a3d',3.2);ln(g,[72,-150,126,-149],OUT,2.4);
  for(const a of[38,74]){egg(g,a,-174,8,11,'#fff',2.4);gOval(g,a+2,-172,4.4,7,OUT);gOval(g,a+3,-176,1.6,2.2,'#fff');}
  bx(g,14,-222,66,10,'#22222c',4,3);bx(g,24,-262,46,42,'#22222c',4,3);fl(g,26,-232,42,8,'#e84a4a');
  poly(g,[-40,-116,-28,-122,62,-8,46,-4],'#e84a4a',2.5);g.save();g.translate(12,-60);g.rotate(.9);gText(g,'MAYOR',0,4,13,'#fff','900 ');g.restore();
  bx(g,-100,-84,16,12,'#9aa3b5',3);gText(g,'PULL',-92,-90,8,'#2a1a10');});
 const q=quack>0?Math.sin(quack*22)*quack*.16:Math.sin(T*1.1)*.012,b=Math.sin(T*1.1)*3,hid=P.y<880&&P.y>640&&Math.abs(P.x-DK.x)<120;
 gOval(g,DK.x+4,DK.y+2,104,18,'rgba(20,50,90,.4)');g.translate(DK.x,DK.y+b);g.rotate(Math.sin(T*.7)*.025);g.scale(1+q,1-q);if(hid)g.globalAlpha=.55;g.drawImage(s.c,-130,-270,280,290);}});
for(let i=0;i<5;i++){let px=0;live({x:4120,y:830,w:460,h:280,sortY:i<2?800:910,draw(g){const a=T*.22+i*1.257+(quack>0?Math.sin(T*9)*.02:0),x=4120+Math.cos(a)*145,y=828+Math.sin(a)*76,d=-Math.sin(a)<0?-1:1;g.translate(x,y);gOval(g,0,5,12,4,'rgba(220,245,255,.4)');g.scale(d,1);const c=i?'#fff':'#5f8a5f';egg(g,0,0,10,6.5,i?'#f4f4f8':'#b0987a',1.8);dot(g,8,-8,5,c,1.8);poly(g,[12,-9,18,-7,12,-5],'#ff8a3d',1.2);gOval(g,9,-9,1,1.2,OUT);}});}
sight(4125,985,130,'The Honorable Mayor Waddles','Escaped parade balloon. The ducks held an election. It was close.');
thing({x:4120,y:950,r:96,up:0,verb:'Squeeze',title:'Mayor Waddles',text:['SQUEEEAK. The other ducks bow.','The mayor promises free bread for all. He has said that every year.','SQUEAK. That was a no.'],act(){quack=1;float(4170,650,'SQUEEEEAK!','#ffcf3b',1.6);shake=4;}});
think(3880,760,110,'Is that... the parade duck?');
critters('frog',4000,935,60,4);critters('butterfly',4260,1000,120,5);critters('firefly',4120,900,240,12);
mapArt(g=>{g.fillStyle='#ffcf3b';g.beginPath();g.arc(4125,820,70,0,6.283);g.fill();g.fillStyle='#dfc08c';g.fillRect(2905,1445,520,500);g.fillStyle='#bdb7c9';g.beginPath();g.arc(3160,886,130,0,6.283);g.fill();g.fillStyle='#9d4dff';g.beginPath();g.arc(2615,250,110,0,6.283);g.fill();});

/* ---------- the lookout ---------- */
trail([[4340,436],[4350,330],[4390,240]],24,'#cbbd98','#a89a7a');keepClear(4290,130,220,150);
paint('floor',4270,110,250,190,g=>{gShadow(g,4404,232,112,54);egg(g,4395,205,108,66,'#8a8577',3.5);egg(g,4392,192,98,54,'#a9a294',2.5);gOval(g,4362,176,34,14,'rgba(255,255,255,.2)');for(const[a,b]of[[4320,226],[4450,220],[4400,232]])gOval(g,a,b,12,5,'#6f9a45');});
prop({x:4405,y:196,w:60,h:80,r:9,paint(g){gShadow(g,3,3,14,5);bar(g,[0,0,0,-34],'#6f7787',6);g.save();g.translate(0,-44);g.rotate(-.35);bx(g,-22,-9,40,18,'#4f81bd',5,2.6);bx(g,16,-11,11,22,'#c9cdd6',3,2);g.restore();bx(g,-7,-24,14,12,'#ffcf3b',2,1.6);}});
thing({x:4405,y:206,r:58,up:70,verb:'Look',title:'Telescope, 5 cents',text:['Northeast: a hole in the sky, spinning slowly. It looks like a drain for clouds.','East: the gym roof goes up and down. Like it is breathing.','You find a nickel in the coin slot. Exploring pays.'],act(){float(P.x,P.y-46,'whoa...','#c78bff',1.4);}});

/* ---------- stepping stones over the creek ---------- */
BRIDGES.push({y:1880,h:80,name:'Stepping Stones',wood:true});
trail([[3420,1905],[3500,1920]],24,'#cbbd98','#a89a7a');trail([[3650,1920],[3800,1880],[3980,1690],[4080,1780]],24,'#cbbd98','#a89a7a');
paint('object',3440,1860,240,120,g=>{const c=creekX(1920);g.save();g.beginPath();g.rect(c-80,1862,160,116);g.clip();paintCreek(g,0,1862,0,1978);g.fillStyle=riftFade(g,'rgba(80,20,150,.5)','rgba(80,20,150,0)');g.fillRect(c-80,1862,160,116);g.restore();
 for(const[a,b,r]of[[-54,1918,15],[-28,1930,17],[0,1914,18],[28,1928,16],[54,1916,15],[-14,1898,9],[16,1944,9]]){gOval(g,c+a+3,b+7,r+3,r*.6,'rgba(10,30,60,.4)');egg(g,c+a,b+3,r,r*.66,'#7a7488',2.4);egg(g,c+a,b,r,r*.62,'#b7b1c4',2.2);gOval(g,c+a-4,b-3,r*.4,r*.18,'rgba(255,255,255,.4)');}});
live({x:3570,y:1920,w:200,h:120,z:'over',update(dt){if(near(3570,1920,70)&&GFX.moving&&Math.random()<dt*5)parts.push({x:P.x,y:P.y+8,vx:(Math.random()-.5)*60,vy:-60,t:.4,col:'#c9eeff',r:3});},draw(){}});
// a paper boat goes down the creek, forever
live({x:3570,y:1300,w:240,h:2400,z:'under',draw(g){const y=80+(T*34)%2200,x=creekX(y)+Math.sin(T*.7)*12;if(BRIDGES.some(b=>b.name!=='Stepping Stones'&&y>b.y-10&&y<b.y+b.h+14))return;gOval(g,x+2,y+5,15,5,'rgba(10,30,60,.35)');poly(g,[x-16,y-3,x+16,y-3,x+9,y+5,x-9,y+5],'#fff',1.8);poly(g,[x-7,y-4,x+7,y-4,x,y-16],'#f0f4ff',1.8);}});

/* ---------- the bandstand at the end of the path ---------- */
keepClear(4110,1890,330,400);let lamps=SAVE.flags.bandLights;
paint('floor',4090,2130,360,200,g=>{softPatch(g,4130,2160,280,130,'#cbbd98',17);});
prop({x:4270,y:2110,w:290,h:270,box:[-112,-46,224,46],paint(g){gShadow(g,12,6,132,22);bx(g,-116,-38,232,40,'#f3e6c8',5,3);for(let i=0;i<9;i++)ln(g,[-104+i*26,-30,-104+i*26,-2],'rgba(120,80,40,.4)',2);bx(g,-120,-46,240,12,'#c9965a',3,2.6);
 fl(g,-96,-140,192,94,'#6b3f4a');for(let i=0;i<8;i++)fl(g,-96+i*24,-140,12,94,'#7d4a57');egg(g,-52,-70,17,17,'#e84a4a',2.6);egg(g,-52,-74,17,12,'#fff',2);bx(g,-14,-92,46,44,'#2a2440',4,2.6);bx(g,-16,-72,50,9,'#fff',1,1.6);for(let i=0;i<6;i++)fl(g,-10+i*8,-72,3,5,OUT);bar(g,[60,-50,62,-92],'#ffcf3b',7);egg(g,64,-100,17,12,'#ffcf3b',2.6);gOval(g,64,-101,10,6,'#7a4f10');
 for(const a of[-108,-60,60,108])bx(g,a-5,-146,10,102,'#fff',3,2.5);bx(g,-116,-60,232,7,'#fff',2,2);
 poly(g,[-142,-140,0,-232,142,-140],'#e84a4a',3.5);poly(g,[-70,-140,0,-232,-20,-140],'#fff',1.6);poly(g,[38,-140,0,-232,86,-140],'#fff',1.6);poly(g,[-142,-140,142,-140,132,-126,-132,-126],'#c0382f',2.6);dot(g,0,-236,8,'#ffcf3b',2.6);}});
live({x:4270,y:2060,w:480,h:360,z:'glow',draw(g){if(!lamps&&!SAVE.flags.bandLights)return;for(let i=0;i<13;i++){const k=i/12,x=4270-140+k*280,y=1984+Math.sin(k*3.14*3)*7,c=['#ffe36b','#ff9ad1','#9fd8ff','#b6ff9b'][i%4];gOval(g,x,y,4.2,5,c);if(night())glowAt(x,y,18,c,.5+Math.sin(T*3+i)*.2,true);}}});
light(4270,2060,190,.8,'#ffd66b');
for(const[a,b]of[[4180,2200],[4240,2200],[4300,2200],[4360,2200],[4210,2250],[4330,2250]])prop({x:a,y:b,w:30,h:34,key:'fold chair',r:9,paint(g){gShadow(g,2,2,12,4);bar(g,[-8,0,-8,-24],'#9aa3b5',2.5);bar(g,[8,0,8,-24],'#9aa3b5',2.5);bx(g,-10,-26,20,9,'#4f81bd',2,1.8);bx(g,-10,-13,20,7,'#5e93d1',2,1.8);}});
sight(4270,2150,95,'The Harvest Fest Bandstand','The band left mid-song. You can still feel the oompah.');
thing({x:4215,y:2124,r:42,up:100,verb:'Drum',act(){float(4218,2010,'ba dum TSS','#ff9ad1',1.3);shake=3;}});
thing({x:4275,y:2124,r:42,up:100,verb:'Play',title:'The piano',text:['Plink plonk. Eli\'s Song, number one. It is also the only one.','A lower key goes GLORP. You do not press it again.'],act(){notes(4275,2010,6);lamps=1;SAVE.flags.bandLights=1;}});
thing({x:4334,y:2124,r:42,up:100,verb:'Blow',act(){float(4334,1990,'PFFFFRRRRT','#ffcf3b',1.5);for(const c of['#c9965a','#fff'])poof(4334,2010,c,6);}});

// Creek Camp: a tent and a log for company
prop({x:4075,y:1452,w:120,h:90,box:[-44,-34,88,34],paint(g){gShadow(g,8,4,56,12);poly(g,[-52,0,-14,-72,36,-72,54,0],'#ff8a3d',3);poly(g,[-52,0,-14,-72,12,0],'#ffb35c',2.4);poly(g,[-30,0,-14,-46,-2,0],'#2a1638',2);}});
prop({x:3868,y:1560,w:90,h:30,box:[-36,-12,72,12],paint(g){gShadow(g,3,3,40,7);bx(g,-38,-16,76,18,'#7a4f2e',9);egg(g,36,-7,7,9,'#d9b27a');}});
thing({x:4070,y:1466,r:52,up:74,verb:'Look',title:'A borrowed tent',text:'A note is pinned to the flap: "Free to use. Watch for the raccoon. He is not free to use." '});

/* ================= SCHOOL GROUNDS ================= */
think(4620,1200,100,'School. On purpose. Who AM I?');
// bikes, flagpole, sign
prop({x:4905,y:1078,w:210,h:60,box:[-92,-16,184,16],paint(g){gShadow(g,4,3,96,9);bar(g,[-92,-6,92,-6],'#9aa3b5',4);['#e84a4a','#5cb85c','#ffcf3b','#4f81bd','#ff9ad1'].forEach((c,i)=>{if(i===3)return;const x=-74+i*37;for(const o of[-11,11]){g.beginPath();g.arc(x+o,-10,9,0,6.283);g.strokeStyle=OUT;g.lineWidth=4.5;g.stroke();g.strokeStyle='#9aa3b5';g.lineWidth=1.6;g.stroke();}bar(g,[x-11,-10,x-3,-25,x+8,-25,x+11,-10],c,3);bar(g,[x-3,-25,x+2,-10,x+8,-25],c,2.5);bar(g,[x+8,-25,x+9,-34,x+15,-35],'#c9cdd6',2.4);bx(g,x-8,-30,10,5,'#22222c',2,1);});}});
thing({x:4905,y:1090,r:70,verb:'Ring bell',title:'Bike rack',text:['Ding ding! One space is empty. The empty space has teeth marks.','Ding ding ding! You feel in charge of traffic.'],act(){float(4905,1010,'ding ding!','#c9cdd6',1.2);}});
prop({x:5120,y:1090,w:30,h:260,r:9,paint(g){gShadow(g,4,3,14,5);bx(g,-11,-8,22,10,'#9a94a8',3);bar(g,[0,-6,0,-250],'#c9cdd6',4);dot(g,0,-253,5,'#ffcf3b');}});
let salute=0;live({x:5160,y:880,w:140,h:140,sortY:1091,update(dt){salute=Math.max(0,salute-dt);},draw(g){const y=846+(salute>0?Math.min(1,salute)*70:0);g.beginPath();g.moveTo(5122,y);for(let i=1;i<=6;i++)g.lineTo(5122+i*12,y+Math.sin(T*4-i*.8)*i*.8);for(let i=6;i>=3;i--)g.lineTo(5122+i*12-4,y+44+Math.sin(T*4-i*.8)*i*.8);g.lineTo(5157,y+24);for(let i=2;i>=0;i--)g.lineTo(5122+i*12,y+44+Math.sin(T*4-i*.8)*i*.8);g.closePath();gInk(g,'#ffb3dd',2.4);for(const[a,b]of[[14,12],[34,14],[54,12],[14,30],[58,30]])heart(5122+a,y+b-4+Math.sin(T*4-a*.07)*2,7,'#e84a4a');}});
thing({x:5120,y:1102,r:54,verb:'Pull rope',act(){salute=3;float(5150,820,'squeak squeak','#ffb3dd',1.3);}});
// the school sign, with letters anyone can move
const SAYS=[['WELCOME BACK','GLORD'],['NO MATH','EVER AGAIN'],['LUNCH TODAY:','EVERYTHING'],['ELI WAS HERE','(HI)']];let says=0;
prop({x:5400,y:1096,w:170,h:120,box:[-66,-14,132,16],paint(g){gShadow(g,6,3,72,9);bx(g,-66,-22,132,24,'#b5523f',3,2.6);bar(g,[-54,-20,-54,-60],'#6f7787',5);bar(g,[54,-20,54,-60],'#6f7787',5);bx(g,-74,-106,148,74,'#2e6bff',7,3);bx(g,-67,-90,134,51,'#fffbe8',3);gText(g,'MAPLEWOOD NEWS',0,-94,9,'#fff','900 ');}});
live({x:5400,y:1030,w:170,h:80,sortY:1097,draw(g){gText(g,SAYS[says%4][0],5400,1028,15,'#22222c','900 ');gText(g,SAYS[says%4][1],5400,1047,15,says%4===0?'#7a3bd6':'#22222c','900 ');}});
thing({x:5400,y:1108,r:62,up:118,verb:'Move letters',act(){says++;float(5400,970,'click clack','#fff',1);}});

/* ---------- the abandoned science fair ---------- */
keepClear(4750,180,400,230);
paint('floor',4740,180,420,250,g=>softPatch(g,4780,220,340,170,'#7a9a4c',51));
const fair=(x,y,c,t,art)=>prop({x,y,w:96,h:84,box:[-40,-22,80,22],paint(g){gShadow(g,4,3,46,8);bar(g,[-34,-14,-34,0],'#9aa3b5',3);bar(g,[34,-14,34,0],'#9aa3b5',3);poly(g,[-40,-70,-24,-74,-24,-34,-40,-28],c,2);poly(g,[40,-70,24,-74,24,-34,40,-28],c,2);bx(g,-24,-74,48,42,lighter(c,.3),1,2);gText(g,t,0,-62,7,'#2a1a10','900 ');bx(g,-42,-32,84,20,'#e8e8f0',3);art(g);}});
fair(4830,300,'#9fd8ff','DO SNAILS LIE?',g=>{egg(g,-10,-34,9,6,'#c96f3f');egg(g,14,-34,10,5,'#7fd65a');});
fair(5090,300,'#ffd0c0','MOLD: MY FRIEND',g=>{dot(g,-8,-36,8,'#7fbf9a');dot(g,8,-34,6,'#5c9a47');});
let lava=0;const VO={x:4960,y:330};
prop({x:VO.x,y:VO.y,w:180,h:150,box:[-58,-40,116,40],paint(g){gShadow(g,8,4,78,14);bx(g,-66,-22,132,24,'#c9965a',3,2.6);gText(g,'VOLCANO (GRADE: A+?)',0,-6,10,'#2a1a10','900 ');g.beginPath();g.moveTo(-58,-22);g.quadraticCurveTo(-26,-60,-18,-112);g.lineTo(18,-112);g.quadraticCurveTo(28,-58,60,-22);g.closePath();gInk(g,'#8a5a42',3);poly(g,[-18,-112,18,-112,24,-84,12,-92,4,-70,-6,-90,-20,-80],'#9d4dff');gOval(g,0,-112,17,5,'#3a1060');}});
live({x:VO.x,y:VO.y-90,w:260,h:300,sortY:VO.y+1,update(dt){if(lava>0){lava-=dt;if(Math.random()<dt*24)parts.push({x:VO.x+(Math.random()-.5)*20,y:VO.y-116,vx:(Math.random()-.5)*900,vy:-420-Math.random()*620,t:1,col:Math.random()<.5?'#c78bff':'#7dffdc',r:5});}},draw(g){for(let i=0;i<3;i++){const q=(T*.3+i/3)%1;g.globalAlpha=(1-q)*.6;gOval(g,VO.x+Math.sin(T+i*2)*8,VO.y-116-q*40,6+q*9,5+q*7,'#c78bff');}g.globalAlpha=1;}});
sight(4960,375,110,'The Science Fair','The volcano won. Then the volcano kept going.');
thing({x:4960,y:348,r:64,up:120,verb:'Push button',title:'Project 7: Volcano',text:['Ingredients: vinegar, baking soda, and "purple stuff I found." Oh no.','The judges wrote: "Impressive. Please stop."'],act(){lava=2.2;shake=10;float(VO.x,VO.y-170,'FWOOOSH!','#c78bff',1.6);}});
thing({x:4830,y:316,r:48,up:78,verb:'Look',title:'Do Snails Lie?',text:'Conclusion: "I asked nine snails. They all said no. Suspicious."'});

/* ---------- the school garden ---------- */
keepClear(4585,640,190,330);
paint('floor',4570,630,210,360,g=>{for(let i=0;i<3;i++)for(const a of[4578,4704]){if(i===1&&a===4704)continue;const y=690+i*94;bx(g,a,y,72,58,'#8a5a32',4,2.6);fl(g,a+6,y+6,60,46,'#4a2e1c');for(let r=0;r<2;r++)for(let k=0;k<4;k++){const X=a+12+k*16,Y=y+20+r*22;gOval(g,X,Y,7,5,'#4fbf3a');dot(g,X,Y-3,4,[['#ff8a3d','#e84a4a'],['#c78bff','#ffcf3b'],['#7fd65a','#ff5f7a']][i][r],1.3);}}});
for(let i=0;i<3;i++)for(const a of[4578,4704])if(!(i===1&&a===4704))wall(a,694+i*94,72,50,'rail');
prop({x:4740,y:836,w:100,h:110,r:9,paint(g){gShadow(g,3,3,16,5);bar(g,[0,2,0,-60],'#8a5a32',5);bar(g,[-38,-56,38,-56],'#8a5a32',5);bx(g,-17,-62,34,38,'#4f81bd',4,2.4);bx(g,-40,-63,24,13,'#4f81bd',3);bx(g,16,-63,24,13,'#4f81bd',3);poly(g,[-3,-60,3,-60,5,-36,0,-30,-5,-36],'#e84a4a',1.6);dot(g,0,-74,13,'#e8c98a',2.4);gOval(g,-5,-76,2.2,2.6,OUT);gOval(g,5,-76,2.2,2.6,OUT);ln(g,[-5,-69,5,-69],OUT,1.8);bx(g,-19,-88,38,5,'#7a4f2e',2);bx(g,-11,-102,22,15,'#7a4f2e',3);}});
critters('crow',4660,920,70,4);
thing({x:4740,y:850,r:56,up:104,verb:'Raise hand',title:'Mr. Stubbs',text:['He does not call on you. He never calls on you.','You ask to go to the bathroom. He says nothing. You take that as a yes.']});

/* ---------- the cafeteria ---------- */
wall(5712,352,70,34);wall(5800,352,196,30);wall(5730,440,96,32);wall(5880,440,96,32);
room({x:5690,y:330,w:330,h:240,up:20,doors:[{side:'s',at:130,w:70},{side:'w',at:140,w:60}],wallCol:'#dfe9f2',roofCol:'#5cb85c',floorCol:'#e3e6ee',plain:true,sign:'CAFETERIA',
 floor(g){const x=5690,y=330;for(let i=0;i<13;i++)for(let j=0;j<9;j++)if((i+j)%2)fl(g,x+18+i*24,y+44+j*24,24,24,'rgba(79,129,189,.2)');
  FURN.fridge(g,x+24,y+24,32,40);FURN.stove(g,x+60,y+28,32,36);FURN.counter(g,x+110,y+26,196,30,'#ffcf3b');for(let i=0;i<5;i++)egg(g,x+130+i*38,y+36,13,6,['#e8c98a','#7fd65a','#e84a4a','#c78bff','#e8c98a'][i]);
  for(const a of[40,190]){bx(g,x+a-4,y+146,104,9,'#4f81bd',3);bx(g,x+a-4,y+98,104,9,'#4f81bd',3);bx(g,x+a,y+110,96,32,'#e8e8f0',4,2.4);}
  bx(g,x+56,y+116,26,17,'#ff8a3d',2);egg(g,x+66,y+123,6,4,'#fff',1);bx(g,x+206,y+118,26,17,'#5cb85c',2);
  const R=seeded(8);for(let i=0;i<34;i++){const a=x+24+R()*280,b=y+66+R()*150;gOval(g,a,b,5+R()*7,3+R()*4,['#e84a4a','#ffe36b','#7fd65a','#e8c98a'][i%4]);}
  // Glord, sculpted out of mashed potatoes
  egg(g,x+262,y+124,22,8,'#c9cdd6');egg(g,x+262,y+108,18,18,'#f3e6b8',2.4);poly(g,[x+250,y+94,x+248,y+82,x+257,y+88,x+262,y+79,x+268,y+88,x+277,y+82,x+274,y+94],'#ffcf3b',1.6);gOval(g,x+256,y+106,3,4,OUT);gOval(g,x+268,y+106,3,4,OUT);ln(g,[x+254,y+116,x+262,y+119,x+271,y+115],OUT,2);
  bx(g,x+20,y+190,22,34,'#6f7787',3);}});
thing({x:5950,y:490,r:56,verb:'Poke',title:'Mashed potato Glord',text:['He made it himself. He signed it. In gravy.','It jiggles in a way that feels personal.'],act(){float(5952,415,'splorp','#f3e6b8',1.3);poof(5952,440,'#f3e6b8',8);}});
thing({x:5870,y:402,r:50,verb:'Read',title:"Today's menu",text:['Pizza. Crossed out. "ALL THE PIZZA" Crossed out. "WHO ATE MY PIZZA" Signed, G.','Dessert: "none left (burp)"']});
light(5855,450,190,.7,'#fff0c0');

/* ---------- Portable 3: detention ---------- */
for(let i=0;i<3;i++)for(let j=0;j<2;j++)if(i+j!==3)wall(5742+i*84,1476+j*46,34,18);wall(5890,1444,56,20);
room({x:5690,y:1400,w:290,h:205,up:18,doors:[{side:'s',at:110,w:64}],wallCol:'#f3e6c8',roofCol:'#8fa8b8',floorCol:'#a8946f',sign:'PORTABLE 3',
 floor(g){const x=5690,y=1400;bx(g,x+44,y+20,150,28,'#2b5a45',2,2.4);gText(g,'I will not open holes in the sky',x+118,y+31,8.5,'#fff');gText(g,'I will not open holes in the sk',x+116,y+42,8.5,'rgba(255,255,255,.75)');
  bx(g,x+200,y+44,56,22,'#8a5a32',3);dot(g,x+212,y+48,4,'#e84a4a',1.5);bx(g,x+222,y+46,16,10,'#fff',1,1);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){const a=x+52+i*84,b=y+76+j*46;if(i+j===3){g.save();g.translate(a+17,b+9);g.rotate(1.1);bx(g,-17,-9,34,18,'#d9b27a',3);g.restore();continue;}bx(g,a,b,34,18,'#d9b27a',3);bx(g,a+8,b+18,18,12,'#4f81bd',3,1.8);if((i+j)%2)bx(g,a+8,b+3,13,10,'#fff',1,1);}}});
thing({x:5810,y:1456,r:52,verb:'Read',title:'Detention list',text:['1. Dev (snacks). 2. Dev (more snacks). 3. Jun (the toaster). 4. "GLORD: detention? I LOVE detention. It is quiet."','At the bottom: "Eli, 1 minute late." You are a legend.']});
light(5835,1500,150,.7,'#fff0c0');

/* ---------- the bus stop, and what got left behind ---------- */
prop({x:4790,y:1645,w:140,h:100,box:[-56,-30,112,14],paint(g){gShadow(g,6,3,64,10);bx(g,-56,-62,112,56,'rgba(159,210,238,.55)',3,2.5);bx(g,-50,-20,100,9,'#a8743f',3);bar(g,[-56,0,-56,-70],'#6f7787',5);bar(g,[56,0,56,-70],'#6f7787',5);bx(g,-64,-86,128,18,'#e84a4a',5,2.8);gText(g,'BUS STOP',0,-73,12,'#fff','900 ');bx(g,14,-56,32,28,'#fff6dc',1,1.6);for(let i=0;i<3;i++)ln(g,[18,-49+i*7,41,-49+i*7],'#6a5a70',1.5);}});
thing({x:4800,y:1656,r:56,up:90,verb:'Read',title:'Bus timetable',text:['7:45. 8:10. 3:15. "RIGHT NOW, EVERYBODY RUN."','Next bus: never. Then under it, in pencil: "We will come back for you. Promise. - Driver Pat"']});
// backpacks, a teddy bear and a tuba, dropped on the way to the bus
const LEFT=[['bag',4870,1580,'#e84a4a'],['bag',4905,1600,'#4f81bd'],['box',4850,1615,'#ffcf3b'],['bag',4660,1245,'#5cb85c'],['bear',4790,1232],['case',3780,1160,'#c96f3f'],['shoe',3420,1225],['bag',3300,1165,'#c78bff'],['bear',2660,1165],['case',2380,1170,'#4f81bd'],['shoe',1760,1218],['bag',1620,1175,'#ff9ad1'],['paper',560,1232],['paper',1130,1165],['paper',1680,470],['case',2360,520,'#5cb85c'],['skate',1090,1216],['skate',2060,1920],['shoe',2700,1960],['paper',4700,1170],['box',5300,1170,'#ff8a3d'],['bear',5700,1170],['paper',2620,1240],['paper',2000,1160],['skate',900,560],['bag',650,1930,'#4f81bd'],['paper',3000,480],['box',4100,470,'#e84a4a']];
paint('object',0,0,7200,2400,g=>{for(const[k,x,y,c]of LEFT){gOval(g,x+3,y+6,13,5,'rgba(10,0,25,.3)');
 if(k==='bag'){bx(g,x-9,y-13,18,20,c,6,2);bx(g,x-6,y-3,12,8,lighter(c,.25),3,1.4);bar(g,[x-4,y-13,x,y-18,x+4,y-13],c,2);}
 if(k==='box'){bx(g,x-10,y-7,20,14,c,3);bar(g,[x-4,y-7,x-4,y-11,x+4,y-11,x+4,y-7],'#6f7787',1.6);}
 if(k==='bear'){dot(g,x,y,8,'#b98450',1.8);dot(g,x-5,y-15,3,'#b98450',1.5);dot(g,x+5,y-15,3,'#b98450',1.5);dot(g,x,y-10,6.5,'#c9965a',1.8);gOval(g,x-2.4,y-11,1.1,1.2,OUT);gOval(g,x+2.4,y-11,1.1,1.2,OUT);dot(g,x-8,y+4,3,'#c9965a',1.4);dot(g,x+8,y+4,3,'#c9965a',1.4);}
 if(k==='case'){bx(g,x-15,y-10,30,18,c,3,2);bx(g,x-5,y-14,10,5,'#7a4f2e',2,1.5);poly(g,[x+12,y+4,x+24,y+2,x+22,y+10,x+11,y+9],'#fff',1.4);}
 if(k==='shoe'){g.save();g.translate(x,y);g.rotate(.5);bx(g,-9,-4,18,8,'#e84a4a',4,1.8);fl(g,-8,2,16,2.4,'#fff');g.restore();}
 if(k==='paper'){g.save();g.translate(x,y);g.rotate(x%3-.8);bx(g,-9,-7,18,14,'#f4efe0',1,1.4);for(let i=0;i<3;i++)ln(g,[-6,-3+i*3.5,6-i*2,-3+i*3.5],'#9a94a8',1);g.restore();}
 if(k==='skate'){bx(g,x-16,y-5,32,10,'#5cb85c',5,2);for(const a of[-10,10]){dot(g,x+a,y-6,2.4,'#fff',1.2);dot(g,x+a,y+6,2.4,'#fff',1.2);}}}});
thing({x:560,y:1234,r:46,verb:'Read',title:'The Maplewood Times',text:'SKY OPENS, TOWN LEAVES. Also inside: pie contest results, page 4.'});
thing({x:2660,y:1168,r:44,verb:'Pick up',title:'A teddy bear',text:'You set him on the curb facing the road, so he can see when they come back.'});

/* ---------- football field: a ball you can kick, and a scoreboard ---------- */
const score={us:0};
function kickBall(o){let vx=0,vy=0,rot=0,x=o.x,y=o.y;
 live({x:o.box[0]+o.box[2]/2,y:o.box[1]+o.box[3]/2,w:o.box[2]+60,h:o.box[3]+60,get sortY(){return y;},
  update(dt){const dx=x-P.x,dy=y-P.y,d=Math.hypot(dx,dy)||1;if(d<24){const p=P.rollT>0?620:300;vx=dx/d*p;vy=dy/d*p;x=P.x+dx/d*25;y=P.y+dy/d*25;}
   x+=vx*dt;y+=vy*dt;rot+=vx*dt*.09;const f=Math.pow(.32,dt);vx*=f;vy*=f;const[a,b,w,h]=o.box;if(x<a+9||x>a+w-9){vx*=-.7;x=clamp(x,a+9,a+w-9);}if(y<b+9||y>b+h-9){vy*=-.7;y=clamp(y,b+9,b+h-9);}
   for(const q of o.goals)if(x>q[0]&&x<q[0]+q[2]&&y>q[1]&&y<q[1]+q[3]){score.us++;SAVE.flags.goals=(SAVE.flags.goals||0)+1;float(x,y-40,o.yell,'#ffe36b',2);for(const c of['#e84a4a','#ffcf3b','#5ec8f2'])poof(x,y,c,12);x=o.x;y=o.y;vx=vy=0;}},
  draw(g){gOval(g,x+3,y+7,9,4,'rgba(10,0,25,.3)');g.translate(x,y);g.rotate(rot);dot(g,0,0,9,o.col,2.2);if(o.col==='#fff'){gOval(g,0,0,3.4,3.4,OUT);for(let i=0;i<5;i++)gOval(g,Math.cos(i*1.257)*7,Math.sin(i*1.257)*7,1.8,1.8,OUT);}else{ln(g,[-8,0,8,0],OUT,1.4);ln(g,[0,-8,0,8],OUT,1.4);}}});}
kickBall({x:5350,y:2050,box:[4700,1820,1300,460],goals:[[4700,2005,38,90],[5962,2005,38,90]],yell:'GOOOAL!',col:'#fff'});
kickBall({x:5410,y:350,box:[5200,230,420,240],goals:[[5214,336,24,28],[5582,336,24,28]],yell:'SWISH!',col:'#ff8a3d'});
prop({x:5350,y:1812,w:270,h:190,box:[[-96,-10,14,12],[82,-10,14,12]],paint(g){gShadow(g,8,4,110,10);bar(g,[-88,0,-88,-70],'#6f7787',9);bar(g,[88,0,88,-70],'#6f7787',9);bx(g,-124,-180,248,122,'#22333c',7,3.5);bx(g,-116,-172,232,26,'#e84a4a',4);gText(g,'MAPLEWOOD MAPLES',0,-153,17,'#fff','900 ');gText(g,'HOME',-62,-124,14,'#ffcf3b','900 ');gText(g,'GLORD',62,-124,14,'#c78bff','900 ');bx(g,-104,-116,84,46,'#0d1418',4);bx(g,20,-116,84,46,'#0d1418',4);}});
let boardWild=0;live({x:5350,y:1720,w:280,h:160,sortY:1813,update(dt){boardWild=Math.max(0,boardWild-dt);},draw(g){const w=boardWild>0;gText(g,w?Math.floor(T*50%90+10):String(SAVE.flags.goals||0),5288,1735,34,'#ffb03b','900 ');gText(g,w?Math.floor(T*37%90+10):'9999',5412,1734,w?34:29,'#ff5f7a','900 ');}});
sight(5350,1850,110,'The Scoreboard','Glord scored 9999 points. Nobody else was playing.');
thing({x:5350,y:1826,r:70,up:0,verb:'Bonk it',act(){boardWild=1.6;shake=4;float(5350,1650,'BZZZT','#ffb03b',1.3);}});
// the big message on the grass
paint('object',4760,2180,900,90,g=>{g.save();g.globalAlpha=.75;gText(g,'WE WILL COME BACK',5040,2240,44,'#fff','900 ');g.restore();});

/* ================= GLORD'S DOORSTEP ================= */
keepClear(5940,980,250,460);
paint('path',6144,1090,60,220,g=>{fl(g,6146,1128,56,144,'#8a1f3a');for(let i=0;i<6;i++)fl(g,6146,1134+i*24,56,3,'rgba(255,207,59,.5)');});
// his portrait. He painted it himself
prop({x:6172,y:1036,w:180,h:240,box:[-24,-14,48,14],paint(g){gShadow(g,4,3,34,8);bar(g,[-20,0,-20,-60],'#6b4a2e',6);bar(g,[20,0,20,-60],'#6b4a2e',6);bx(g,-76,-226,152,170,'#ffcf3b',5,3.5);bx(g,-66,-216,132,128,'#3a1060',3,2.5);
 dot(g,0,-142,44,'#7a3bd6',3.4);gOval(g,-14,-160,15,10,'rgba(255,255,255,.2)');poly(g,[-30,-178,-36,-208,-16,-194,0,-212,16,-194,36,-208,30,-178],'#ffcf3b',3);for(const a of[-16,16]){dot(g,a,-150,11,'#fff',2.4);gOval(g,a,-148,4,6,OUT);}ln(g,[-28,-166,-8,-160],OUT,4);ln(g,[28,-166,8,-160],OUT,4);g.beginPath();g.arc(0,-130,20,.15,2.99);g.closePath();gInk(g,'#2a0a40',2.6);poly(g,[-12,-127,-6,-127,-9,-118],'#fff',1);poly(g,[6,-127,12,-127,9,-118],'#fff',1);
 gText(g,'GLORD',0,-70,20,'#2a1a10','900 ');}});
sight(6130,1090,85,'Portrait of a King','Painted by Glord. Framed by Glord. Reviewed by Glord: "10 out of 9."');
// two wobbly tube monsters guard the door
let party=0;
for(const y of[1118,1336])live({x:6176,y:y-70,w:160,h:240,sortY:y,update(dt){if(y===1118)party=Math.max(0,party-dt);},draw(g){gOval(g,6178,y+3,18,6,'rgba(10,0,25,.35)');const k=party>0?3:1.4,pt=[];for(let i=0;i<=7;i++)pt.push(6174+Math.sin(T*k*2.4+i*.8+y)*i*3.4,y-4-i*15);bar(g,pt,'#9d4dff',19);for(const s of[-1,1]){const a=Math.sin(T*k*3+s+y);bar(g,[pt[10],pt[11],pt[10]+s*24,pt[11]-10-a*14,pt[10]+s*38,pt[11]-22-a*24],'#b06bff',7);}const X=pt[14],Y=pt[15];for(const s of[-5,5]){dot(g,X+s,Y,4.4,'#fff',1.5);gOval(g,X+s,Y,1.8,2.2,OUT);}ln(g,[X-5,Y+9,X,Y+11,X+5,Y+9],OUT,2);for(let i=0;i<3;i++)ln(g,[X+i*5-5,Y-9,X+i*8-8,Y-19-Math.sin(T*8+i)*3],'#c78bff',3);bx(g,6160,y-8,30,13,'#6f7787',4);}});
thing({x:6140,y:1346,r:58,up:130,verb:'Dance',act(){party=5;notes(6150,1210,5,'#c78bff');float(P.x,P.y-46,'You wiggle. They wiggle.','#fff',1.6);}});
// posters about himself
const gp=(x,y,a,b,line)=>{prop({x,y,w:80,h:86,r:8,paint(g){gShadow(g,3,3,14,5);bar(g,[0,0,0,-40],'#6b4a2e',5);g.save();g.translate(0,-54);g.rotate((x%5-2)*.03);bx(g,-32,-26,64,52,'#e9dff5',2,2.4);gText(g,a,0,-13,10,'#7a3bd6','900 ');gText(g,b,0,20,10,'#7a3bd6','900 ');dot(g,0,1,9,'#7a3bd6',1.6);poly(g,[-7,-5,-8,-12,-2,-8,2,-13,6,-8,9,-12,7,-5],'#ffcf3b',1.2);gOval(g,-3,1,1.6,2,'#fff');gOval(g,3,1,1.6,2,'#fff');g.restore();}});thing({x,y:y+8,r:54,up:90,verb:'Read',title:'Royal notice',text:line});};
gp(5640,1080,'VOTE','GLORD','For king. You already voted. You voted yes. Thank you.');
gp(5820,1310,'WANTED:','SNACKS','Reward: you may watch me eat the snacks. Signed, King Glord.');
gp(5985,1070,'BEST','AT NAPS','Three-time champion. Do not wake the champion. THE CHAMPION BITES.');
prop({x:6000,y:1390,w:110,h:80,box:[-40,-30,80,30],paint(g){gShadow(g,5,4,48,9);bx(g,-40,-40,80,42,'#c9965a',3,2.8);poly(g,[-40,-40,-54,-56,-14,-52,-6,-40],'#b98450',2);poly(g,[40,-40,54,-56,14,-52,6,-40],'#b98450',2);for(const[a,b,c]of[[-22,-46,'#e84a4a'],[-6,-52,'#ffcf3b'],[10,-48,'#5ec8f2'],[24,-44,'#ff9ad1']])bx(g,a-7,b-6,14,16,c,3,1.6);gText(g,'SNACKS HERE',0,-22,10,'#e84a4a','900 ');gText(g,'(OR ELSE)',0,-9,10,'#e84a4a','900 ');}});
thing({x:6000,y:1402,r:58,up:66,verb:'Donate',title:'The snack box',text:['You put in one raisin. From inside the gym: "...raisin? RUDE."','The box burps. It is a very well fed box.'],act(){float(6000,1310,'burp','#c78bff',1.2);}});
think(5940,1200,85,'Nope. Nope nope nope. Not yet.');
// the snoring you can see
live({x:6330,y:1130,w:420,h:320,z:'over',draw(g){if(B.active||B.dead)return;g.textAlign='center';for(let i=0;i<4;i++){const q=(T*.22+i/4)%1;g.globalAlpha=Math.sin(q*3.14)*.85;g.font=Math.round(16+q*26)+"px 'Luckiest Guy',Impact,sans-serif";g.lineWidth=5;g.strokeStyle=OUT;const x=6250-q*70+Math.sin(q*7+i)*12,y=1180-q*150;g.strokeText('Z',x,y);g.fillStyle='#c78bff';g.fillText('Z',x,y);}}});
// lava lamps along the road
for(const[a,b,c]of[[6012,1140,'#ff7ad9'],[6012,1262,'#7dffdc']]){prop({x:a,y:b,w:30,h:60,r:8,key:'lamp'+c,paint(g){gShadow(g,2,2,11,4);poly(g,[-10,0,10,0,7,-14,-7,-14],'#6f7787');poly(g,[-7,-14,7,-14,5,-44,-5,-44],c,2.4);gOval(g,1,-24,3,4,'#fff');gOval(g,-2,-34,2,3,'#fff');poly(g,[-5,-44,5,-44,3,-53,-3,-53],'#6f7787');}});light(a,b-24,100,.75,c);}

/* ---------- behind the gym: the snack hoard and the borrowed trophies ---------- */
trail([[6170,1690],[6300,1740],[6520,1920],[6800,1900],[6960,1700],[6980,1300],[6960,900]],26,'#6b5a7a','#4a3a5a');keepClear(6340,1700,340,210);
prop({x:6500,y:1890,w:340,h:240,box:[-130,-70,260,70],paint(g){gShadow(g,16,6,150,22);const R=seeded(12),C=['#e84a4a','#ffcf3b','#5ec8f2','#ff9ad1','#5cb85c','#ff8a3d','#fff'];
 bx(g,-120,-120,62,120,'#e84a4a',4,3);bx(g,-112,-110,34,64,'#9fd2ee',2);for(let i=0;i<9;i++)bx(g,-108+i%3*10,-104+Math.floor(i/3)*19,7,12,C[i%7],1,1);gText(g,'SNAX',-89,-20,13,'#fff','900 ');
 g.save();g.translate(80,-30);g.rotate(.14);bx(g,-34,-118,66,128,'#4f81bd',4,3);bx(g,-26,-108,38,66,'#d3ecf8',2);for(let i=0;i<9;i++)dot(g,-19+i%3*12,-98+Math.floor(i/3)*20,4.5,C[(i+3)%7],1.2);gText(g,'FIZZ',0,-22,14,'#fff','900 ');g.restore();
 for(let r=0;r<6;r++)for(let k=0;k<9-r;k++){const x=-126+r*14+k*30+R()*8,y=-4-r*20,c=C[Math.floor(R()*7)],t=R();if(t<.4)bx(g,x-12,y-16,25,18,c,3,2);else if(t<.7){egg(g,x,y-9,15,9,c,2,R()-.5);}else{dot(g,x,y-9,11,'#d9964a',2);dot(g,x,y-9,4,'#5b4a2a',1.4);}}
 bar(g,[0,-130,0,-196],'#8a5a32',5);poly(g,[2,-196,58,-184,2,-160],'#7a3bd6',2.6);gText(g,'MINE',22,-174,13,'#fff','900 ');}});
sight(6500,1925,115,'Mount Snackmore','Every lunchbox in Maplewood. He licked most of them, to be safe.');
thing({x:6460,y:1906,r:66,up:20,verb:'Take one',title:'A cupcake',text:['Only one lick mark. You eat around it.','You find your own lunchbox. There is a tiny bite in the carrot. He did not like the carrot.'],act(){P.hp=Math.min(P.maxHp,P.hp+30);float(P.x,P.y-42,'munch','#ff9ad1',1.2);}});
prop({x:7010,y:1190,w:190,h:150,box:[-76,-26,152,26],paint(g){gShadow(g,8,4,86,12);bx(g,-78,-30,156,32,'#6b4a2e',3,3);bx(g,-46,-56,92,28,'#7a5233',3,3);const cup=(x,y,s,c)=>{g.save();g.translate(x,y);g.scale(s,s);bx(g,-9,-6,18,7,'#3a220e',2);bar(g,[0,-6,0,-14],c,4);g.beginPath();g.arc(-13,-28,6,0,6.283);g.strokeStyle=OUT;g.lineWidth=5;g.stroke();g.strokeStyle=c;g.lineWidth=2.4;g.stroke();g.beginPath();g.arc(13,-28,6,0,6.283);g.strokeStyle=OUT;g.lineWidth=5;g.stroke();g.strokeStyle=c;g.lineWidth=2.4;g.stroke();poly(g,[-13,-38,13,-38,8,-15,-8,-15],c,2.2);fl(g,-7,-35,4,14,'rgba(255,255,255,.5)');g.restore();};
 cup(-60,-28,1,'#c9cdd6');cup(62,-28,1.05,'#e0935a');cup(0,-54,1.8,'#ffcf3b');cup(-30,-54,.8,'#ffcf3b');cup(32,-54,.85,'#c9cdd6');gText(g,'ALL GLORD',0,-9,13,'#ffcf3b','900 ');}});
thing({x:7005,y:1202,r:62,up:140,verb:'Read',title:'The biggest trophy',text:['"World\'s Best Grandma." He crossed out Grandma. He wrote GLORD. Then he drew a heart.','"Third Grade Spelling." Now it says "GLROD."']});
CHESTS.push({x:6900,y:1712,goo:60},{x:148,y:470,goo:40});
light(6500,1840,170,.6,'#ff9ad1');light(7010,1160,110,.6,'#ffcf3b');

/* ================= STREET FURNITURE, everywhere ================= */
const LP=[[500,1128],[940,1128],[1180,1272],[1620,1128],[1990,1272],[2380,1128],[2700,1272],[2960,1128],[3300,1272],[3780,1128],[4180,1272],[4480,1128],[4760,1272],[5060,1128],[5520,1272],[5760,1128],[768,900],[912,660],[1428,700],[1428,1620],[1562,2030],[1640,428],[1960,556],[2350,428],[2900,428],[3320,556],[3860,428],[4260,556],[4760,428],[600,2006],[1040,2006],[1760,2006],[2180,1880],[2480,2006],[2862,760],[2862,1560]];
for(const[x,y]of LP){prop({x,y,w:44,h:92,r:6,key:'street light',paint(g){gShadow(g,2,2,9,4);bar(g,[0,0,0,-76,14,-84],'#5c6370',4);bx(g,6,-88,20,8,'#ffe9a0',4,2);bx(g,-5,-6,10,8,'#5c6370',2,1.8);}});light(x+14,y-20,125,.72,'#ffd66b');}
const MB=[[640,1290],[930,1134],[1005,1884],[1180,1884],[1650,428],[2040,428],[2330,428],[1700,2002],[2010,2002],[2360,2002],[640,2002],[1010,2002],[900,770],[768,780]];
MB.forEach(([x,y],i)=>prop({x,y,w:36,h:40,r:5,key:'mail'+i%4,paint(g){gShadow(g,2,2,8,3);bar(g,[0,0,0,-18],'#7a4f2e',4);bx(g,-12,-33,24,15,['#4f81bd','#e84a4a','#5cb85c','#ffcf3b'][i%4],6,2);bx(g,9,-38,4,9,'#ff4d4d',1,1.2);}}));
let mail=0;thing({x:930,y:1140,r:42,up:44,verb:'Open',title:'A mailbox',text:['A frog looks at you. You look at the frog. The frog closes the lid.','A letter: "Dear Resident, congratulations, you may already have WON a boat."','The frog is back. He has the boat letter.'],act(){float(930,1086,++mail%2?'ribbit':'flap','#7fd65a',1.2);}});
thing({x:1650,y:436,r:40,up:44,verb:'Open',title:"The Hendersons' mail",text:'A thank-you card with a drawing of a bus. Forty stick people are in the windows. One is waving.'});
// a fire hydrant that somebody kicked
let gush=0;prop({x:1562,y:1112,w:30,h:36,r:9,paint(g){gShadow(g,2,2,10,4);bx(g,-8,-22,16,23,'#e84a4a',4,2.2);bx(g,-12,-15,24,7,'#ff7a6b',3,1.8);dot(g,0,-24,7,'#e84a4a');}});
live({x:1590,y:1090,w:260,h:200,z:'over',update(dt){gush=Math.max(0,gush-dt);if(gush>0&&near(1625,1140,60)){P.st=P.maxSt;}},draw(g){if(gush<=0)return;for(let i=0;i<22;i++){const q=(T*1.5+i/22)%1;g.globalAlpha=.85-q*.5;gOval(g,1572+q*96+Math.sin(i*7)*7*q,1098-Math.sin(q*3.14)*46+q*62,4+q*3,4+q*2,i%3?'#9fdcff':'#fff');}}});
thing({x:1562,y:1120,r:50,verb:'Kick',act(){gush=gush>0?0:7;float(1562,1060,gush?'FSSSHHH!':'glug.','#9fdcff',1.2);}});

/* ---------- autumn trees, leaves and small animals ---------- */
const maple=(cols)=>(g,i)=>{g.fillStyle=OUT;bx(g,-6,-30,12,34,'#6b4a2e',3,2.4);const L=[[0,-52,24],[-20,-42,16],[20,-43,17],[-9,-72,16],[12,-70,15]],c=cols[i];for(const[a,b,r]of L)gOval(g,a,b,r+2.4,r+2.4,OUT);for(const[a,b,r]of L)gOval(g,a,b,r,r,c[0]);for(const[a,b,r]of L)gOval(g,a-r*.12,b-r*.16,r*.82,r*.82,c[1]);for(const[a,b,r]of L)gOval(g,a-r*.3,b-r*.36,r*.42,r*.42,c[2]);};
treeKind('maple',92,100,maple([['#a8421f','#d9692b','#ffa552'],['#8f2f2a','#c9463a','#f07a5c'],['#b57a18','#e8a92b','#ffd86b']]),.35);
grove({x:60,y:60,w:1380,h:2280,n:70,kinds:['maple'],size:[25,36],gap:14,seed:501});
grove({x:1560,y:60,w:1260,h:2300,n:46,kinds:['maple'],size:[24,34],gap:16,seed:502});
grove({x:2860,y:40,w:1680,h:2320,n:90,kinds:['maple'],size:[26,38],gap:14,seed:503});
grove({x:4580,y:30,w:1440,h:2350,n:34,kinds:['maple','dead'],size:[24,32],gap:22,seed:504});
grove({x:6160,y:30,w:1000,h:520,n:26,kinds:['dead'],size:[24,34],gap:16,seed:505});
grove({x:6160,y:2000,w:1000,h:370,n:18,kinds:['dead'],size:[24,34],gap:18,seed:506});
critters('crow',5300,560,70,4);critters('bunny',2300,2260,120,3);critters('butterfly',2050,1480,160,5);critters('butterfly',3060,440,140,5);critters('firefly',3150,900,200,9);critters('firefly',2100,800,240,9);critters('pigeon',4270,2190,80,5);critters('crow',6880,2060,60,4);critters('firefly',600,470,120,6);
})();

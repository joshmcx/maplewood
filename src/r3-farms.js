/* ================================================================
   HONEYDEW FARMS: golden fields south of town.
   North of County Road: sunflowers, orchard, the farmyard with the big
   red barn, the cow, the mill, a covered bridge and the pumpkin patch.
   South of County Road: the County Fair, the corn, the wheat, the
   dining car, the drive-in and the lavender.
   ================================================================ */
(()=>{
/* ---------- little helpers for this region ---------- */
const line=(g,pts,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();};
const inkLine=(g,pts,col,w)=>{line(g,pts,OUT,w+4);line(g,pts,col,w);};
const poly=(g,pts,col,lw)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();col&&gInk(g,col,lw||2.5);};
const box=(g,x,y,w,h,r,col,lw)=>{rr(g,x,y,w,h,r);gInk(g,col,lw||2.5);};
const dot=(g,x,y,rx,ry,col,lw)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.283);lw?gInk(g,col,lw):(g.fillStyle=col,g.fill());};
const near=(x,y,r)=>Math.hypot(P.x-x,P.y-y)<r;
const isOn=n=>!!SAVE.flags[n];
const flip=n=>{SAVE.flags[n]=isOn(n)?0:1;return isOn(n);};

// a wooden fence made of straight pieces: fence([x1,y1,x2,y2],...)
function fence(...parts){for(const[x1,y1,x2,y2]of parts){const flat=y1===y2;
 if(flat)wall(x1,y1-9,x2-x1,18,'rail');else wall(x1-9,y1,18,y2-y1,'rail');
 paint('object',x1-14,y1-26,x2-x1+30,y2-y1+46,g=>{
  const n=Math.max(1,Math.round((flat?x2-x1:y2-y1)/46));
  g.fillStyle='rgba(10,0,25,.2)';flat?g.fillRect(x1+4,y1+5,x2-x1,7):g.fillRect(x1+3,y1,8,y2-y1);
  if(flat)for(const o of[-12,-2])box(g,x1,y1+o,x2-x1,6,2,'#e8dcc4',2);else box(g,x1-3,y1-8,6,y2-y1+8,2,'#e8dcc4',2);
  for(let i=0;i<=n;i++){const x=flat?x1+(x2-x1)*i/n:x1,y=flat?y1:y1+(y2-y1)*i/n;box(g,x-4,y-18,8,24,2,'#fff6e2',2);}
 });}}
// a building with a pitched roof seen from the front. steps = roof outline from the left eave to the right eave
function gabled(g,x,w,yB,steps,depth,wallCol,roofCol){
 const p=steps.map(([a,b])=>[x+a,yB-b]);
 for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],left=b[1]<a[1];
  poly(g,[a,b,[b[0],b[1]-depth],[a[0],a[1]-depth]],left?lighter(roofCol,.08+i*.06):darker(roofCol,.12+(i%2)*.1),3);
  for(let k=1;k<depth/20;k++)line(g,[[a[0],a[1]-k*20],[b[0],b[1]-k*20]],'rgba(20,5,40,.16)',1.5);}
 const f=[[x,yB]];p.forEach((q,i)=>f.push([clamp(q[0],x,x+w),q[1]+(i&&i<p.length-1?0:4)]));f.push([x+w,yB]);poly(g,f,wallCol,3);
 g.save();poly(g,f);g.clip();for(let a=x+14;a<x+w;a+=14)line(g,[[a,yB],[a,yB-400]],'rgba(20,5,40,.13)',1.5);g.fillStyle='rgba(20,5,40,.16)';g.fillRect(x,yB-8,w,8);g.restore();
 for(let i=0;i<p.length-1;i++)inkLine(g,[p[i],p[i+1]],'#fff6e2',6);
}
// a big striped fair tent
function tentRoof(g,r,c1,c2,sign){
 const{x,y,w,h}=r,yB=y+h,top=y-r.up+16,cx=x+w/2,n=8,eave=yB-62;
 poly(g,[[x-10,eave],[x+2,y-8],[x+w-2,y-8],[x+w+10,eave]],darker(c1,.3),3);for(let i=1;i<n;i++)line(g,[[x-10+(w+20)*i/n,eave],[x+2+(w-4)*i/n,y-6]],'rgba(255,255,255,.22)',5);
 for(let i=0;i<n;i++)poly(g,[[x-10+(w+20)*i/n,eave],[x-10+(w+20)*(i+1)/n,eave],[cx+(i+1-n/2)*9,top],[cx+(i-n/2)*9,top]],i%2?c1:c2,2);
 for(let i=0;i<n;i++){if(Math.abs(i-n/2+.5)<1)continue;g.fillStyle=darker(i%2?c1:c2,.12);g.fillRect(x+w*i/n,eave,w/n,62);}
 g.fillStyle='#1c1230';g.fillRect(cx-w/n,eave,w/n*2,62);
 poly(g,[[cx-w/n,eave],[cx-w/n+26,eave],[cx-w/n,yB-6]],c1,2);poly(g,[[cx+w/n,eave],[cx+w/n-26,eave],[cx+w/n,yB-6]],c1,2);
 g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x,eave,w,62);
 for(let i=0;i<n*2;i++){g.beginPath();g.arc(x-10+(w+20)*(i+.5)/(n*2),eave,(w+20)/(n*4),0,3.1416);gInk(g,i%2?c1:c2,2);}
 poly(g,[[cx,top],[cx,top-14],[cx+22,top-7]],GOLD,2);
 g.font='900 17px Nunito,sans-serif';const tw=g.measureText(sign).width+26;box(g,cx-tw/2,eave-36,tw,27,5,'#fff6dc');gText(g,sign,cx,eave-17,17,'#2a1a10','900 ');
}
// a sign on two legs
function board(x,y,lines,col,ink){const w=Math.max(...lines.map(l=>l.length))*8.6+22,h=lines.length*17+10;
 prop({x,y,w:w+8,h:h+26,r:10,paint(g){gShadow(g,6,2,w*.4,6);for(const s of[-1,1])box(g,s*w*.3-3,-24,6,26,1,'#8a5a32',2);box(g,-w/2,-h-20,w,h,4,col||'#fff6dc');lines.forEach((l,i)=>gText(g,l,0,-h-20+18+i*17,13,ink||'#2a1a10','900 '));}});}
// one of the kids' notes, pinned to a post
function kidNote(x,y,who,text,col){
 prop({x,y,w:40,h:56,r:7,key:'kidnote'+col,paint(g){gShadow(g,4,2,12,5);box(g,-3,-30,6,32,1,'#8a5a32',2);g.save();g.rotate(-.06);box(g,-14,-52,28,30,2,'#fffbe6',2);for(let i=0;i<4;i++)line(g,[[-9,-44+i*5],[i===3?2:9,-44+i*5]],'#8d86a8',1.6);dot(g,0,-51,4,4,col,1.6);g.restore();}});
 thing({x,y,r:58,up:62,verb:'Read',title:who,text});}
// round hay bales
const bale=(x,y,k)=>prop({x,y,w:78,h:56,r:24,ry:6,key:'bale'+(k?1:0),paint(g){gShadow(g,8,2,34,11);
 if(k){box(g,-32,-38,64,40,5,'#e3bb4d');for(const a of[-14,14])line(g,[[a,-37],[a,1]],'#b5843a',3);g.fillStyle='rgba(255,240,170,.5)';g.fillRect(-29,-35,58,8);}
 else{box(g,-30,-46,56,48,16,'#d3a63c');dot(g,-14,-22,20,23,'#ecc85e',2.5);for(const r of[14,9,4])line(g,Array.from({length:14},(_,i)=>[-14+Math.cos(i*.5)*r,-22+Math.sin(i*.5)*r*1.15]),'#b98a2c',1.8);}
 const R=seeded(5);for(let i=0;i<8;i++)line(g,[[-30+R()*56,2+R()*3],[-26+R()*56,7]],'#e3bb4d',1.6);}});

/* ---------- the ground: everything a little more golden down here ---------- */
paint('ground',0,2400,4800,2400,(g,x0,y0,x1,y1)=>{
 softPatch(g,30,2450,4720,2400,'rgba(224,170,50,.2)',31);softPatch(g,60,2540,4600,2300,'rgba(224,170,50,.17)',32);
 for(let cy=Math.floor(y0/256)-1;cy<=Math.floor(y1/256);cy++)for(let cx=Math.floor(x0/256)-1;cx<=Math.floor(x1/256);cx++){const R=seeded(cx*511+cy*9173+3),X=cx*256,Y=cy*256;
  g.lineCap='round';g.lineWidth=1.8;
  for(let i=0;i<26;i++){const x=X+R()*256,y=Y+R()*256;if(y<2480)continue;g.strokeStyle=i%3?'#d9b34c':'#f0d47a';g.beginPath();for(const k of[-4,0,4]){g.moveTo(x+k*.5,y);g.lineTo(x+k,y-8-R()*5);}g.stroke();}
  for(let i=0;i<7;i++){const x=X+R()*256,y=Y+R()*256;if(y<2440)continue;dot(g,x,y,3.4,2.2,['#e0702e','#d9432f','#f0b53a'][i%3]);}}
});
/* a field on the ground and on the map */
function field(x,y,w,h,col,fn){keepClear(x-10,y-20,w+20,h+30);paint('path',x-50,y-50,w+100,h+100,g=>{softPatch(g,x,y,w,h,col);if(fn)fn(g);});mapArt(g=>{g.fillStyle=col;g.fillRect(x,y,w,h);});}
const furrows=(x,y,w,h,step,col,wd)=>g=>{for(let b=y+step*.7;b<y+h;b+=step)line(g,[[x+12,b],[x+w*.3,b+2],[x+w*.7,b-2],[x+w-12,b]],col,wd);};

keepClear(1050,2960,220,390);keepClear(4500,2960,200,400);
keepClear(2270,4600,330,100);
/* autumn trees */
const puffTree=(cols)=>(g,i)=>{const c=cols[i];box(g,-6,-28,12,32,3,'#6b4524');for(const[a,b,r]of[[-20,-44,20],[20,-44,20],[0,-34,20],[-12,-66,19],[14,-66,18],[0,-52,24]]){dot(g,a,b,r+2.5,r+2,OUT);}for(const[a,b,r]of[[-20,-44,20],[20,-44,20],[0,-34,20],[-12,-66,19],[14,-66,18],[0,-52,24]])dot(g,a,b,r,r-.5,c);
 for(const[a,b,r]of[[-22,-50,10],[-12,-74,9],[12,-72,8],[4,-54,10],[22,-50,8]])dot(g,a,b,r,r*.7,lighter(c,.28));for(const[a,b]of[[-12,-30],[10,-28],[26,-36]])dot(g,a,b,8,4,darker(c,.2));};
treeKind('autumn',92,92,puffTree(['#e07a2c','#d1492f','#e8a92f']),.34);
treeKind('apple',92,92,(g,i)=>{puffTree(['#7fa83a','#8fb03c','#74a03c'])(g,i);for(const[a,b]of[[-24,-40],[-10,-60],[8,-44],[22,-54],[0,-76],[-4,-32],[28,-38]]){dot(g,a,b,4.5,4.5,'#e8362f',1.6);dot(g,a-1.4,b-1.6,1.3,1.3,'#fff');}},.3);

/* tracks between the places */
const DIRT='#c9a262',DE='#94713c';
trail([[1545,3010],[1700,2985],[1860,3010],[2150,3090],[2400,3110],[2800,3070],[3100,3040],[3440,3020]],44,DIRT,DE);
trail([[3640,3020],[3850,3040],[4100,3040],[4330,3030],[4470,3110],[4500,3395]],40,DIRT,DE);
trail([[1830,2800],[1830,2880],[1800,2985]],34,DIRT,DE);trail([[3745,2860],[3745,3020]],30,DIRT,DE);
trail([[1445,2990],[1250,2990],[1000,3030],[700,3060],[420,3090]],34,DIRT,DE);
trail([[2705,3505],[2700,3800],[2712,4100],[2705,4340],[2800,4560],[3090,4600],[3330,4590],[3480,4500],[3700,4500]],36,DIRT,DE);
trail([[1600,4330],[1800,4345],[2250,4345],[2705,4340]],34,DIRT,DE);trail([[2705,4340],[3050,4290],[3300,4260],[3470,4160]],28,DIRT,DE);

/* ================================================================
   THE GATE, THE FARMHOUSE AND THE YARD
   ================================================================ */
prop({x:1495,y:2600,w:300,h:170,box:[[-124,-18,24,20],[100,-18,24,20]],paint(g){
 for(const s of[-1,1]){gShadow(g,s*112+6,2,18,7);box(g,s*112-8,-150,16,152,3,'#8a5a32');}
 box(g,-144,-162,288,42,8,'#fff6dc',3);gText(g,'HONEYDEW FARMS',0,-133,22,'#2b7a3a','900 ');for(const s of[-1,1])dot(g,s*126,-141,10,10,'#c9e88a',2);}});

const HOUSE=room({x:1660,y:2540,w:340,h:240,up:80,doors:[{side:'s',at:140,w:60}],wallCol:'#fff3d6',floorCol:'#c08f58',
 floor(g){
  // the sink has overflowed: a big puddle, and somebody was busy fixing it
  g.fillStyle='rgba(120,200,240,.55)';for(const[a,b,c,d]of[[1772,2636,34,13],[1806,2646,24,9],[1748,2644,18,7]]){g.beginPath();g.ellipse(a,b,c,d,0,0,6.283);g.fill();}
  // kitchen on the left, sofa corner on the right
  dot(g,1870,2700,70,34,'#8a3f4d',2);dot(g,1870,2700,52,24,'#c9705f');
  box(g,1680,2586,44,34,3,'#dfe6ee');for(const[a,b]of[[1691,2597],[1711,2597]])dot(g,a,b,7,6,'#4a4758',1.6);box(g,1726,2586,84,34,3,'#8fb8a0');box(g,1748,2592,36,20,5,'#e9f2f7',2);
  box(g,1826,2580,42,42,4,'#9fd8e8');line(g,[[1862,2590],[1862,2606]],OUT,3);
  box(g,1915,2590,66,36,10,'#c0504d');box(g,1920,2606,56,18,6,'#de7a70',2);
  // breakfast table: the pancakes are still here
  box(g,1700,2660,74,46,6,'#a8743f');for(const[a,b]of[[1722,2676],[1752,2690]]){dot(g,a,b,12,9,'#fff',2);dot(g,a,b-2,8,5.5,'#e0a347',1.5);dot(g,a,b-5,8,5.5,'#eebb5e',1.5);dot(g,a+1,b-6,3,2,'#fff2a8');}
  dot(g,1690,2690,8,8,'#8a5a32',2);dot(g,1785,2676,8,8,'#8a5a32',2);
  box(g,1948,2660,30,60,3,'#7a4f2e');for(let k=0;k<4;k++)box(g,1952,2664+k*14,22,10,1,['#4f81bd','#e8a92f','#c0504d','#2b9a6e'][k],1.4);
 },
 roof(g){const x=1660,w=340,yB=2780;gabled(g,x,w,yB,[[-14,86],[170,178],[354,86]],128,'#fff3d6','#4f7f8f');
  box(g,x+262,yB-292,30,50,2,'#b5523f');box(g,x+258,yB-298,38,10,2,'#d4705a');
  dot(g,x+170,yB-122,17,17,'#ffd66b',3);line(g,[[x+170,yB-138],[x+170,yB-106]],OUT,2.5);line(g,[[x+154,yB-122],[x+186,yB-122]],OUT,2.5);
  for(const a of[30,250]){box(g,x+a,yB-66,56,36,3,'#ffd66b');line(g,[[x+a+28,yB-66],[x+a+28,yB-30]],OUT,2.5);for(const b of[-14,58])box(g,x+a+b,yB-68,12,40,2,'#2b9a6e',2);box(g,x+a-4,yB-28,64,9,2,'#a8743f',2);for(let k=0;k<5;k++)dot(g,x+a+6+k*11,yB-30,5,5,k%2?'#ff6b8b':'#fff',1.4);}
  g.fillStyle='#1c1230';g.fillRect(x+140,yB-62,60,62);g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x+140,yB-62,60,62);
  poly(g,[[x+112,yB-60],[x+128,yB-84],[x+212,yB-84],[x+228,yB-60]],'#7fb0bd');}});
wall(1680,2500,300,40);
CHESTS.push({x:1885,y:2688,melee:'plunger',inside:true});   // the Super Plunger, next to the leaky sink
light(1830,2800,130,.75,'#ffd66b');
thing({x:1738,y:2700,r:60,verb:'Sniff',title:'Breakfast',text:['Two pancake stacks, one bite gone. The syrup is still dripping. Somebody left in a hurry.','You could eat one. But then you would be a pancake thief.','Fine. You ate one. It was stone cold and perfect.']});
kidNote(1915,2830,'Plan, by Maya',["We sleep at the farm until the tractor works. Step 1: find tractor. Done! Step 2: fix it. Jun says easy. Step 3: learn to drive. Hmm."],'#ff6b8b');
CAMPS.push({x:2080,y:2945,name:'Farmhouse Camp'});keepClear(1720,3000,280,260);keepClear(2020,2885,120,120);

// the clothesline: long underwear that waves
let wave=0;
live({x:2035,y:2860,w:220,h:130,sortY:2862,update(dt){wave=Math.max(0,wave-dt);},draw(g){
 for(const x of[1945,2125]){oval(x+4,2863,9,4,'rgba(10,0,25,.28)');box(g,x-3,2790,6,74,1,'#8a5a32',2);}
 line(g,[[1945,2794],[2035,2802],[2125,2794]],'#fff',2);
 const s=1+wave*2;for(let i=0;i<4;i++){const x=1967+i*42,w=Math.sin(T*(2.5+wave*5)+i)*4*s,y=2799;
  if(i===1)poly(g,[[x-13,y],[x+13,y],[x+12+w,y+22],[x+14+w,y+50],[x+4+w,y+50],[x+w*.6,y+28],[x-5+w,y+50],[x-14+w,y+50],[x-12+w,y+22]],'#e8605a',2);
  else if(i===3)poly(g,[[x-11,y],[x+11,y],[x+9+w,y+20],[x-9+w,y+20]],'#fff',2);
  else poly(g,[[x-15,y],[x+15,y],[x+15+w,y+38],[x+w,y+41],[x-15+w,y+38]],i?'#ffd66b':'#8fc4e8',2);}}});
thing({x:2020,y:2872,r:60,up:80,verb:'Wave',title:'Laundry day',text:['You wave at the long underwear. It waves back. This is fine.','Dry since Tuesday. Nobody came to fold it.'],act(){wave=3;}});

// the windmill
const MILLV={a:0,v:.8};
prop({x:2085,y:2690,w:120,h:260,r:22,paint(g){gShadow(g,10,3,46,12);
 for(const s of[-1,1])inkLine(g,[[s*38,0],[s*8,-220]],'#c9cdd6',5);
 for(let i=0;i<5;i++){const w=36-i*6,w2=36-(i+1)*6,y=-i*42;line(g,[[-w,y-6],[w2,y-44]],'#8d95a8',3);line(g,[[w,y-6],[-w2,y-44]],'#8d95a8',3);inkLine(g,[[-w,y-6],[w,y-6]],'#c9cdd6',2.5);}
 box(g,-20,-28,40,30,3,'#6fa8c9');}});
live({x:2085,y:2470,w:190,h:190,sortY:2691,update(dt){MILLV.v+=((MILLV.v>.8?.8:.8)-MILLV.v)*dt*.35;MILLV.a+=MILLV.v*dt;},draw(g){
 g.translate(2085,2468);poly(g,[[0,-4],[46,-6],[74,-22],[74,18],[46,6],[0,4]],'#c0504d',2.5);
 g.rotate(MILLV.a);for(let i=0;i<10;i++){g.rotate(.6283);poly(g,[[-4,-16],[4,-16],[11,-64],[-7,-64]],i%2?'#f2ead6':'#dcd3bd',2);}dot(g,0,0,10,10,'#c0504d',2.5);}});
thing({x:2085,y:2710,r:66,verb:'Spin',title:'Old windmill',text:['You give the crank a shove. The whole farm goes whum whum whum.'],act(){MILLV.v=9;float(2085,2440,'WHUM WHUM WHUM','#fff',2);}});

/* ---------- the big red barn ---------- */
const BARN=room({x:2150,y:2690,w:500,h:360,up:120,doors:[{side:'s',at:190,w:120}],wallCol:'#b8392f',floorCol:'#b08a52',
 floor(g){
  const R=seeded(88);for(let i=0;i<150;i++){const x=2170+R()*460,y=2745+R()*290;line(g,[[x,y],[x+8+R()*6,y+R()*6-3]],R()<.5?'#e3bb4d':'#c99a3a',1.8);}
  // the hayloft along the back wall, with a ladder
  g.fillStyle='rgba(20,5,40,.35)';g.fillRect(2168,2764,464,10);box(g,2168,2712,464,54,2,'#8a5a32');for(let i=0;i<9;i++)box(g,2176+i*50,2700+(i%3)*4,44,32,5,i%2?'#e3bb4d':'#d3a63c',2);line(g,[[2168,2756],[2632,2756]],'#c08a52',4);
  for(const x of[2322,2342])box(g,x,2742,5,62,1,'#e0b070',1.6);for(let k=0;k<5;k++)line(g,[[2325,2750+k*12],[2344,2750+k*12]],'#e0b070',3);
  // two stalls on the left, a workbench on the right
  for(const y of[2830,2915])box(g,2168,y-2,118,16,2,'#e8dcc4');for(const y of[2790,2870]){box(g,2172,y,20,34,3,'#6fa8c9',2);g.fillStyle='#e3bb4d';g.fillRect(2176,y+4,12,26);}
  gText(g,'PRINCESS',2232,2840,11,'#5b3a1e','900 ');gText(g,'BRUCE',2232,2925,11,'#5b3a1e','900 ');
  box(g,2560,2800,70,140,4,'#a8743f');for(const[a,b,c]of[[2580,2820,'#c9cdd6'],[2606,2850,'#e84a4a'],[2580,2890,'#4fc1ff'],[2604,2915,GOLD]])box(g,a-9,b-7,20,13,3,c,2);
  sprayText(g,"JUN'S LAB",2560,2990,'#2e6bff',20,-.05);
  // oil spots and tire marks under the tractor
  dot(g,2425,2925,100,34,'rgba(40,20,20,.3)');
 },
 roof(g){const x=2150,w=500,yB=3050;gabled(g,x,w,yB,[[-16,128],[62,206],[250,262],[438,206],[516,128]],210,'#c23b32','#7a4a4a');
  // big doors, slid open, a loft window and white trim
  g.fillStyle='#1c1230';g.fillRect(x+190,yB-104,120,104);
  for(const s of[78,316]){box(g,x+s,yB-106,106,102,2,'#a92f28');line(g,[[x+s+5,yB-101],[x+s+101,yB-9]],'#fff6e2',6);line(g,[[x+s+101,yB-101],[x+s+5,yB-9]],'#fff6e2',6);g.lineWidth=5;g.strokeStyle='#fff6e2';g.strokeRect(x+s+4,yB-102,98,94);}
  g.lineWidth=6;g.strokeStyle='#fff6e2';g.strokeRect(x+190,yB-104,120,107);
  box(g,x+222,yB-212,56,56,2,'#2a1a30',3);g.lineWidth=5;g.strokeStyle='#fff6e2';g.strokeRect(x+222,yB-212,56,56);for(let k=0;k<4;k++)dot(g,x+230+k*13,yB-164,9,7,'#e3bb4d',1.6);
  gText(g,'HONEYDEW',x+250,yB-124,27,'#fff6e2','900 ');
  for(const a of[28,440])box(g,x+a,yB-86,32,32,2,'#ffd66b');
  box(g,x+232,yB-500+34,36,30,2,'#e8dcc4');poly(g,[[x+224,yB-466],[x+250,yB-484],[x+276,yB-466]],'#7a4a4a');
 }});
wall(2200,2628,400,62);wall(2168,2700,464,60);wall(2168,2826,118,18,'rail');wall(2168,2911,118,18,'rail');wall(2560,2800,72,140,'rail');
light(2400,3060,170,.7,'#ffd66b');light(2420,2880,190,.55,'#ffb84a');
sight(2400,2990,120,'The Big Red Barn','Something in here has a tail pipe AND a tail.');
// Jun's Tractosaurus: half tractor, half dinosaur. Start it up!
let trac=0;solid(2400,2885,42);solid(2455,2885,38);
live({x:2430,y:2860,w:300,h:220,sortY:2915,update(dt){if(trac>0){trac-=dt;if(Math.random()<dt*7)parts.push({x:2470,y:2795,vx:20,vy:-60,t:.8,col:'rgba(90,80,100,.6)',r:8});if(trac<=0)float(2430,2780,'putt... pfft.','#c9cdd6',2);}},
 draw(g){const on=trac>0,j=on?Math.sin(T*45)*1.8:0;g.translate(2430,2905+j);
  oval(6,6,100,20,'rgba(10,0,25,.3)');
  // the tail is made of old buckets
  for(let i=5;i>=0;i--){const a=Math.sin(T*(on?9:1.4)-i*.5)*(on?14:4)*i/5;dot(g,60+i*13,-26-i*5+a,13-i*1.6,11-i*1.4,i%2?'#9aa3b5':'#c9cdd6',2);}
  box(g,-52,-62,112,38,8,'#3f9a4a',3);box(g,-48,-58,104,9,4,'#7fcf7a',.1);
  box(g,10,-104,48,46,4,'#3f9a4a',3);box(g,16,-98,36,28,3,'#bfe9ff',2);box(g,-20,-92,8,32,2,'#6f7787',2);
  dot(g,36,-22,31,31,'#3a3448',3);dot(g,36,-22,15,15,GOLD,2.5);dot(g,-34,-10,19,19,'#3a3448',3);dot(g,-34,-10,8,8,GOLD,2);
  // the neck and head: an exhaust hose and a toolbox with teeth
  inkLine(g,[[-46,-48],[-74,-74],[-72,-108+(on?Math.sin(T*9)*5:0)]],'#c9cdd6',12);
  const hy=-122+(on?Math.sin(T*9)*6:Math.sin(T*1.3)*1.5),jaw=on?6+Math.abs(Math.sin(T*8))*14:4;
  g.translate(-84,hy);box(g,-34,6+jaw,52,11,3,'#c23b32',2.5);g.fillStyle='#fff';for(let i=0;i<6;i++)poly(g,[[-31+i*8,8+jaw],[-27+i*8,jaw],[-23+i*8,8+jaw]],'#fff',1.3);
  box(g,-38,-20,60,24,5,'#e84a4a',3);for(let i=0;i<6;i++)poly(g,[[-35+i*8,4],[-31+i*8,12],[-27+i*8,4]],'#fff',1.3);
  dot(g,2,-24,11,11,on?'#fff27a':'#fff',2.5);circle(on?-1:3+Math.sin(T)*2,-23,4,'#111');dot(g,-30,-14,2.5,2,OUT);}});
thing({x:2375,y:2945,r:88,up:150,verb:'Start',title:'The Tractosaurus',text:['It growls, chomps twice and coughs up a wrench.','RAWR putt putt putt. It wants to run so badly. It has no legs yet.'],act(){trac=4;shake=6;float(2345,2760,'RAWR!','#ff8a3d',1.8);}});
thing({x:2310,y:2985,r:48,verb:'Read',title:"Jun's lab book",text:["Day 2. The tractor would not start. I added jaws. Still will not start, but now it is a cool kind of broken."]});
prop({x:2310,y:2968,w:34,h:30,r:9,paint(g){box(g,-13,-18,26,20,2,'#a8743f',2);box(g,-10,-25,20,12,1,'#4fc1ff',1.8);}});
// Princess (a sheep) and Bruce (a very small pony) in the stalls
function sheepArt(g,big){const s=big||1,b=Math.sin(T*2+s*9)*.8;g.scale(s,s);oval(2,8,16,5,'rgba(10,0,25,.28)');for(const a of[-7,6])box(g,a,0,4,9,1,'#3a3448',1.6);for(const[x,y,r]of[[-9,-5,9],[8,-5,9],[0,-10,11],[0,-2,10]])dot(g,x,y+b*.4,r+1.6,r+1.4,OUT);for(const[x,y,r]of[[-9,-5,9],[8,-5,9],[0,-10,11],[0,-2,10]])dot(g,x,y+b*.4,r,r,'#fff8ea');dot(g,15,-10+b,6,7,'#4a4258',2);dot(g,17,-11+b,1.6,1.8,'#fff');dot(g,14,-17+b,5,4,'#fff8ea',1.6);}
live({x:2238,y:2806,w:60,h:50,draw(g){g.translate(2238,2806);sheepArt(g,1.15);}});
live({x:2235,y:2895,w:60,h:70,draw(g){g.translate(2235,2893);oval(0,9,18,5,'rgba(10,0,25,.28)');for(const a of[-11,-5,5,11])box(g,a-2,0,4,10,1,'#8a5a32',1.6);dot(g,0,-6,16,9,'#a8743f',2.2);const n=Math.sin(T*1.5)*2;poly(g,[[8,-9],[13,-26+n],[25,-22+n],[24,-14+n],[17,-14+n],[15,-2]],'#a8743f',2.2);poly(g,[[7,-10],[8,-26+n],[15,-29+n],[13,-14]],'#f2e2b8',1.8);circle(18,-21+n,1.5,OUT);line(g,[[-15,-8],[-20,2+Math.sin(T*3)*2]],'#f2e2b8',4);}});
thing({x:2290,y:2875,r:46,verb:'Pet',title:'Princess and Bruce',text:['Bruce is a pony. He is the size of a dog. Do not mention it.','Princess is a sheep. She has not noticed any monsters. She has not noticed anything.'],act(){float(2250,2850,'♥','#ff6b8b',1.5);}});

// the silo
prop({x:2728,y:3000,w:130,h:290,r:50,ry:14,paint(g){gShadow(g,14,2,58,20);box(g,-50,-230,100,232,10,'#c9cdd6',3);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(-38,-222,14,216);g.fillStyle='rgba(20,5,40,.16)';g.fillRect(24,-222,23,220);
 for(let i=1;i<8;i++)line(g,[[-48,-i*29],[48,-i*29]],'rgba(20,5,40,.3)',2);g.beginPath();g.ellipse(0,-228,52,46,0,3.1416,0);g.closePath();gInk(g,'#c23b32',3);dot(g,-16,-252,14,7,'rgba(255,255,255,.35)');dot(g,0,-276,6,5,GOLD,2);
 g.save();g.translate(0,-120);dot(g,0,0,30,30,'#c9e88a',3);for(const a of[-16,0,16])line(g,[[a*.7,-26+Math.abs(a)*.4],[a,0],[a*.7,26-Math.abs(a)*.4]],'#9cc75c',2.5);line(g,[[0,-30],[6,-42]],'#3f8a34',4);g.restore();}});
thing({x:2728,y:3030,r:70,verb:'Shout',title:'The silo',text:['HELLO! ...hello ...hello ...who is this?'],act(){float(2728,2900,'HELLO!','#fff',1.2);setTimeout(()=>float(2700,2850,'hello','#c9cdd6',1.4),600);setTimeout(()=>float(2756,2800,'hello?','#9aa0b8',1.6),1300);setTimeout(()=>float(2728,2750,'who is this?','#c9a8ff',2.4),2300);}});

/* ---------- animals that wander. Each one is its own little live thing ---------- */
// roam({x,y,w,h}, speed, how close before it runs, draw(g,animal))
function roam(b,spd,shy,seed,draw){const R=seeded(seed*7919+101);R();R();const o={x:b.x+R()*b.w,y:b.y+R()*b.h,w:80,h:80,tx:0,ty:0,wait:R()*4,dir:1,walk:0,run:0,seed};o.tx=o.x;o.ty=o.y;
 o.update=dt=>{const d=Math.hypot(P.x-o.x,P.y-o.y);o.run-=dt;
  if(shy&&d<shy){const a=Math.atan2(o.y-P.y,o.x-P.x);o.tx=o.x+Math.cos(a)*130;o.ty=o.y+Math.sin(a)*130;if(o.run<-1)o.fuss=1;o.run=.7;o.wait=0;}
  o.tx=clamp(o.tx,b.x,b.x+b.w);o.ty=clamp(o.ty,b.y,b.y+b.h);
  const dx=o.tx-o.x,dy=o.ty-o.y,l=Math.hypot(dx,dy);
  if(l>4){const v=o.run>0?spd*3.2:spd;o.x+=dx/l*Math.min(l,v*dt);o.y+=dy/l*Math.min(l,v*dt);o.walk+=dt*(o.run>0?22:9);if(Math.abs(dx)>2)o.dir=dx<0?-1:1;const c={x:o.x,y:o.y,r:9};if(d<700){collide(c);if(c.hitWall){o.x=c.x;o.y=c.y;o.tx=o.x;o.ty=o.y;}}}
  else{o.wait-=dt;if(o.wait<0){o.wait=1+Math.random()*4;o.tx=b.x+Math.random()*b.w;o.ty=b.y+Math.random()*b.h;const f=140/Math.max(140,Math.hypot(o.tx-o.x,o.ty-o.y));o.tx=o.x+(o.tx-o.x)*f;o.ty=o.y+(o.ty-o.y)*f;}}
  if(o.fuss){o.fuss=0;if(o.cry&&Math.random()<.5)float(o.x,o.y-24,o.cry,'#fff',1);}};
 o.draw=g=>{g.translate(o.x,o.y);g.scale(o.dir,1);draw(g,o);};return live(o);}
function chick(g,o){const moving=Math.hypot(o.tx-o.x,o.ty-o.y)>4,hop=moving?-Math.abs(Math.sin(o.walk))*3:0,peck=!moving&&Math.sin(T*2+o.seed)>.4?7:0,c=['#fff8ea','#d98a4a','#fff8ea','#5b4a60'][o.seed%4];oval(1,8,10,3.5,'rgba(10,0,25,.28)');
 line(g,[[-3,4],[-3+Math.sin(o.walk)*3,9]],'#f0a02c',2);line(g,[[3,4],[3-Math.sin(o.walk)*3,9]],'#f0a02c',2);g.translate(0,hop);
 poly(g,[[-6,-4],[-15,-13],[-12,0]],c,2);dot(g,0,-2,10,8,c,2.2);if(o.run>0)poly(g,[[-4,-4],[-8,-15+Math.sin(T*40)*5],[4,-4]],c,1.8);else line(g,[[-4,-2],[1,1],[4,-2]],'rgba(20,5,40,.4)',1.8);
 dot(g,9,-10+peck,5.5,5.5,c,2);poly(g,[[6,-14+peck],[7,-20+peck],[10,-16+peck],[12,-19+peck],[12,-13+peck]],'#e84a4a',1.4);poly(g,[[14,-11+peck],[20,-9+peck],[14,-7+peck]],'#f0a02c',1.4);circle(10.5,-11+peck,1.3,OUT);}
for(let i=0;i<8;i++)roam({x:1600,y:3060,w:520,h:240},34,95,i*7+3,chick).cry=['BAWK!','bok bok!','BAWK?!','excuse me!'][i%4];
function pigArt(g,o){const b=Math.sin(T*2.4+o.seed)*.7;oval(2,11,19,6,'rgba(10,0,25,.28)');for(const a of[-10,7])box(g,a+Math.sin(o.walk+a)*2,4,6,9,2,'#e88aa0',1.8);dot(g,0,-3+b,19,13,'#ffb0c0',2.4);dot(g,-5,4+b,11,5,'#a87a5c');line(g,[[-18,-6],[-23,-9],[-21,-13],[-25,-14]],OUT,2.4);dot(g,14,-7+b,10,9,'#ffb0c0',2.2);poly(g,[[8,-14+b],[9,-21+b],[15,-15+b]],'#ff8fa6',1.8);dot(g,22,-5+b,4.5,5,'#ff8fa6',1.8);circle(21,-5+b,1,OUT);circle(24,-5+b,1,OUT);circle(16,-10+b,1.7,OUT);}

// the chicken coop, with a run you can walk into
prop({x:1650,y:3180,w:130,h:120,box:[-52,-40,104,40],paint(g){gShadow(g,10,2,60,14);for(const a of[-44,38])box(g,a,-12,7,14,1,'#8a5a32',2);box(g,-52,-66,104,56,3,'#e8a94a',3);for(let a=-40;a<50;a+=13)line(g,[[a,-64],[a,-12]],'rgba(20,5,40,.18)',1.5);poly(g,[[-64,-60],[-44,-104],[44,-104],[64,-60]],'#c0504d',3);line(g,[[-55,-78],[55,-78]],'rgba(20,5,40,.25)',2);
 box(g,-16,-44,28,34,12,'#2a1a30',2.5);poly(g,[[-14,-10],[10,-10],[18,10],[-22,10]],'#c08a52',2);line(g,[[-16,-3],[12,-3]],OUT,1.6);line(g,[[-19,4],[15,4]],OUT,1.6);box(g,20,-46,24,18,2,'#ffd66b',2);gText(g,'HENS ONLY',0,-68,11,'#fff6e2','900 ');}});
fence([1590,3090,1590,3270],[1590,3270,1730,3270],[1700,3090,1740,3090]);
thing({x:1700,y:3205,r:56,verb:'Reach in',title:'Nest box',text:['One warm egg. One cold golf ball. One hen, furious.','The hens have a schedule on the wall. 4:00 says SCREAM.','Six eggs, one painted like a face. Dev was here.'],act(){float(1650,3110,'BAWK BAWK BAWK!','#fff',1.6);for(const o of KIT.lives)if(o.cry&&near(o.x,o.y,500)){o.run=1.2;o.tx=o.x+(Math.random()-.5)*300;o.ty=o.y+(Math.random()-.5)*160;}}});

// the pig pen
paint('floor',2540,3140,290,210,g=>{softPatch(g,2576,3176,216,136,'#7a5636',9);softPatch(g,2620,3210,120,60,'#5e3f28',10);dot(g,2660,3236,26,9,'rgba(255,255,255,.12)');box(g,2580,3172,70,20,5,'#8d95a8',2.5);dot(g,2615,3180,29,5,'#d9a45c');});
fence([2560,3160,2810,3160],[2560,3330,2650,3330],[2730,3330,2810,3330],[2560,3160,2560,3330],[2810,3160,2810,3330]);
for(let i=0;i<3;i++)roam({x:2595,y:3205,w:180,h:95},14,0,i*13+5,pigArt);
thing({x:2690,y:3300,r:70,verb:'Oink',title:'The pigs',text:['You say oink. They look embarrassed for you.','The mud is 100 percent mud. They checked.','One pig has a towel. That pig is on vacation.'],act(){for(let i=0;i<3;i++)setTimeout(()=>float(2620+i*60,3200+i*18,['oink.','oink?','...oink'][i],'#ffb0c0',1.6),i*350);}});

// the farm stand on the corner, prices included
prop({x:1640,y:3368,w:190,h:120,box:[-84,-34,168,34],paint(g){gShadow(g,8,2,90,12);for(const s of[-1,1])box(g,s*80-4,-90,8,92,1,'#8a5a32',2);box(g,-86,-36,172,38,3,'#c9965a',3);for(let i=0;i<7;i++)poly(g,[[-92+i*26.3,-76],[-92+(i+1)*26.3,-76],[-80+(i+1)*22.8,-106],[-80+i*22.8,-106]],i%2?'#fff6e2':'#4f9a4a',2);
 for(let i=0;i<4;i++)dot(g,-66+i*17,-42,10,10,'#c9e88a',2);for(let i=0;i<4;i++)dot(g,14+i*15,-42,8,8,i%2?'#e8362f':'#ef8a2c',2);box(g,-62,-30,124,26,2,'#2f3a34',2);gText(g,'MELONS $2  BIG ONES: HELP',0,-13,9,'#fff','900 ');}});
thing({x:1640,y:3385,r:64,verb:'Shop',title:'Farm stand',text:['Honeydew: $2. Pumpkin: $4. Melon bigger than you: FREE, please take it, it is looking at us.','The honesty box has $6, a button and a very polite IOU from Dev.']});

/* ---------- the cow, the goat and the pasture ---------- */
paint('ground',2840,2460,620,520,g=>{softPatch(g,2890,2510,520,420,'rgba(150,200,80,.35)',5);});
fence([2890,2520,3400,2520],[2890,2930,3060,2930],[3200,2930,3400,2930],[2890,2520,2890,2930],[3400,2520,3400,2930]);keepClear(2880,2510,540,430);
let moo=0;
live({x:3150,y:2720,w:170,h:130,sortY:2742,update(dt){moo-=dt;},draw(g){g.translate(3150,2730);const c=Math.sin(T*3)*1.6;oval(4,14,54,13,'rgba(10,0,25,.28)');
 for(const a of[-34,-20,18,32])box(g,a-5,-6,11,20,2,'#fff8ea',2.5);line(g,[[-46,-34],[-56,-14+Math.sin(T*1.8)*5]],OUT,5);line(g,[[-46,-34],[-56,-14+Math.sin(T*1.8)*5]],'#fff8ea',2.4);
 box(g,-48,-46,96,46,20,'#fff8ea',3);for(const[a,b,w,h]of[[-26,-32,15,11],[12,-36,12,8],[22,-14,14,9],[-10,-10,9,6]])dot(g,a,b,w,h,'#4a3f55');dot(g,-2,2,10,6,'#ffb0c0',2);
 g.translate(56,-46);for(const s of[-1,1]){poly(g,[[s*13,-10],[s*22,-22],[s*9,-15]],'#f2e2b8',2);dot(g,s*21,-4,9,5,'#4a3f55',2);}dot(g,0,0,17,18,'#fff8ea',2.8);dot(g,c*.8,11,14,9,'#ffb0c0',2.4);circle(-5+c*.8,10,1.8,OUT);circle(5+c*.8,10,1.8,OUT);
 // half closed eyes. nothing has ever bothered this cow
 for(const s of[-1,1]){dot(g,s*7,-4,4.4,4.4,'#fff',1.6);circle(s*7,-3,2.2,OUT);g.fillStyle='#e8dcc4';g.fillRect(s*7-5,-9,10,5);line(g,[[s*7-4.6,-4],[s*7+4.6,-4]],OUT,1.8);}
 line(g,[[10+c,14],[22+c,10],[27+c,12]],'#7fb84a',2.5);dot(g,0,24,7,7,GOLD,2);
 // a purple mushroom grew on her back. she is fine with it
 g.translate(-74,1);box(g,-3,-10,6,12,2,'#e9e0f5',1.8);g.beginPath();g.arc(0,-9,10,3.1416,0);g.closePath();gInk(g,'#9d4dff',2);circle(-3,-13,2,'#e9d5ff');}});
wall(3104,2712,92,26,'rail');
sight(3150,2790,95,'Gladys, a Calm Cow','The sky broke. Gladys kept chewing.');
thing({x:3150,y:2760,r:78,up:110,verb:'Pet',title:'Gladys',text:['Gladys looks at you. Gladys looks at the purple sky. Gladys chews.','You tell Gladys everything. You feel much better.','A monster tried to scare her once. It lives behind the drive-in now and has a hobby.'],act(){moo=2;float(3210,2640,'moo.','#fff',2.4);float(3150,2650,'♥','#ff6b8b',2);}});
for(let i=0;i<4;i++)roam({x:2930,y:2570,w:430,h:320},16,70,i*17+8,g=>sheepArt(g,1)).cry='baa!';
think(3130,2950,70,'That cow is braver than me.');

// Gary the goat stands on top of the hay. Dev gave him his hat. Gary gave nothing back
prop({x:2990,y:3230,w:180,h:110,box:[-72,-40,144,40],paint(g){gShadow(g,10,2,86,14);const b=(x,y)=>{box(g,x-34,y-34,68,36,4,'#e3bb4d');for(const a of[-14,14])line(g,[[x+a,y-33],[x+a,y+1]],'#b5843a',3);g.fillStyle='rgba(255,240,170,.5)';g.fillRect(x-31,y-31,62,7);};b(-36,0);b(36,0);b(0,-34);}});
let gary=0;
live({x:2990,y:3150,w:110,h:120,sortY:3232,update(dt){gary-=dt;},draw(g){const hop=gary>0?-Math.abs(Math.sin(gary*9))*14:0;g.translate(2990,3150+hop);g.scale(P.x<2990?-1:1,1);
 for(const a of[-12,-5,6,12])box(g,a-2,2,4.5,14,1,'#e8e2d4',1.8);dot(g,0,-3,18,11,'#fff',2.4);poly(g,[[-16,-8],[-25,-14],[-18,-1]],'#fff',2);
 const m=Math.sin(T*7)*1.5;poly(g,[[9,-6],[13,-24],[24,-24],[31,-15+m*.4],[24,-9+m],[17,2]],'#fff',2.4);poly(g,[[22,-9+m],[24,1+m],[18,-6]],'#e8e2d4',1.6);circle(22,-19,3,'#ffd66b');g.fillStyle=OUT;g.fillRect(20,-20,4,1.8);
 poly(g,[[12,-24],[4,-34],[9,-36],[17,-25]],'#b8a88a',1.8);dot(g,18,-26,9,4,'#ff8a3d',2);box(g,12,-35,13,9,4,'#ff8a3d',2);
 if(m>0)box(g,29,-13,9,7,1,'#fffbe6',1.4);}});
thing({x:2990,y:3256,r:80,up:130,verb:'Pet',title:'Gary the goat',text:['Gary allows it. Gary is wearing an orange hat that says DEV.','Gary eats your shoelace.','Gary has seen the monsters. The monsters were delicious.'],act(){gary=1;float(2990,3080,['meh-eh-eh','MEH.','mehhhh'][Math.floor(T)%3],'#fff',1.6);}});
kidNote(3100,3240,'From Dev',["Made a friend! His name is Gary. He is a goat. I gave him my hat and he gave me advice. The most important thing is (the rest has been eaten)"],'#ff8a3d');

/* ================================================================
   WEST: sunflowers, orchard, bees and the water tower
   ================================================================ */
field(210,2580,600,400,'#8a6a3a',furrows(210,2580,600,400,62,'rgba(60,35,15,.35)',10));
// the sunflowers all turn to look at Eli. At night they open their eyes
const flower=d=>sprite('sunflower'+d,56,92,g=>{g.translate(28,34);const a=d*Math.PI/4,cx=Math.cos(a)*5,cy=Math.sin(a)*4,back=d>4;
 line(g,[[0,10],[1,54]],OUT,7);line(g,[[0,10],[1,54]],'#4f8f34',4);for(const s of[-1,1]){g.beginPath();g.ellipse(s*10,36+s*3,10,5,s*-.4,0,6.283);gInk(g,'#5fa83c',2);}
 for(let i=0;i<14;i++){const b=i*.4488;g.beginPath();g.ellipse(cx*.4+Math.cos(b)*17,cy*.4+Math.sin(b)*15,8,4.6,b,0,6.283);gInk(g,i%2?'#ffcf3b':'#ffb52b',1.8);}
 if(back){dot(g,cx*.2,cy*.2,12,11,'#4f8f34',2.2);dot(g,cx*.2-2,cy*.2+1,5,4,'#76b34a');}else{dot(g,cx,cy,13,11.5,'#6b4020',2.4);dot(g,cx,cy,8,7,'#8a5a2c');for(let i=0;i<9;i++)dot(g,cx+Math.cos(i*2.4)*i*.9,cy+Math.sin(i*2.4)*i*.8,1.2,1.2,'#3a2010');}});
for(let r=0;r<6;r++){const y=2640+r*62,xs=Array.from({length:10},(_,i)=>250+i*58+(r%2)*22);
 live({x:510,y:y-25,w:640,h:110,sortY:y,draw(g){for(const x of xs){oval(x+3,y+1,10,4,'rgba(10,0,25,.25)');const d=((Math.round(Math.atan2(P.y-y+20,P.x-x)/(Math.PI/4))%8)+8)%8,s=flower(d),w=Math.sin(T*1.3+x*.02+r)*2;g.drawImage(s.c,x-28+w,y-88,56,92);}}});
 live({x:510,y:y-25,w:640,h:110,z:'glow',draw(){if(!night())return;for(const x of xs){if(P.y<y-50||(T*.3+x*.13)%1<.06)continue;const a=Math.atan2(P.y-y+50,P.x-x),ex=x+Math.cos(a)*6,ey=y-54+Math.sin(a)*5;for(const s of[-1,1]){circle(ex+s*4,ey,2.6,'#fff8c9');circle(ex+s*4+Math.cos(a),ey+Math.sin(a),1.2,OUT);}}}});}
sight(500,2800,170,'The Staring Sunflowers','They follow the sun. Today, you are the sun.');
think(500,3010,90,'Why are they all looking at me?');
board(770,3040,['PLEASE DO','NOT STARE.','THEY STARTED IT.']);
thing({x:770,y:3055,r:56,up:90,verb:'Stare',title:'Staring contest',text:['You stare. Sixty sunflowers stare. You lose.','Nobody blinks. They do not have to.'],act(){float(620,2700,'(sixty sunflowers win)','#ffcf3b',2);}});

// the orchard, in neat rows
keepClear(890,2540,20,20);
for(let r=0;r<4;r++)for(let c=0;c<4;c++)if(!(r===2&&c===1))grove({x:960+c*122+(r%2)*20,y:2560+r*108,w:4,h:4,n:1,kinds:['apple'],size:[34,37],gap:0});
paint('ground',880,2480,560,480,g=>softPatch(g,920,2520,470,400,'rgba(170,190,70,.3)',4));
const ladder=(x,y)=>prop({x,y,w:46,h:100,r:9,key:'ladder',paint(g){gShadow(g,6,2,18,6);for(const s of[-1,1])inkLine(g,[[s*15,0],[s*8,-92]],'#e0b070',4);for(let i=0;i<6;i++)inkLine(g,[[-14+i,-12-i*14],[14-i,-12-i*14]],'#c9965a',2.5);}});
const basket=(x,y)=>prop({x,y,w:44,h:36,r:13,key:'basket',paint(g){gShadow(g,5,2,18,6);poly(g,[[-17,-18],[17,-18],[13,2],[-13,2]],'#c08a52');line(g,[[-15,-8],[15,-8]],'#8a5a32',2);for(const[a,b]of[[-10,-20],[0,-23],[10,-20],[-5,-27],[5,-27]])dot(g,a,b,6,6,'#e8362f',1.8);}});
ladder(1140,2800);basket(1195,2815);basket(1010,2960);ladder(1330,2700);basket(1370,2900);
let apples=[];
live({x:1090,y:2790,w:200,h:160,z:'sort',sortY:2830,update(dt){for(const a of apples){a.t-=dt;if(a.z<0||a.vz>0){a.vz-=600*dt;a.z=Math.min(0,a.z-a.vz*dt);if(a.z===0&&a.vz<-60){a.vz=-a.vz*.4;}a.x+=a.vx*dt;}}apples=apples.filter(a=>a.t>0);},draw(g){for(const a of apples){oval(a.x,a.y+4,5,2,'rgba(10,0,25,.25)');dot(g,a.x,a.y+a.z,5.5,5.5,'#e8362f',1.8);}}});
thing({x:1100,y:2800,r:64,verb:'Shake',title:'Apple tree',text:['Bonk. Bonk. Bonk bonk bonk. Worth it.'],act(){for(let i=0;i<9;i++)apples.push({x:1040+i*13+Math.random()*8,y:2790+Math.random()*46,z:-60-Math.random()*60,vz:0,vx:(Math.random()-.5)*50,t:7});float(1100,2760,'bonk','#fff',1);}});

// four beehives and some extremely organized bees
for(let i=0;i<4;i++)prop({x:250+i*70,y:3250+(i%2)*24,w:60,h:66,r:20,key:'hive'+i%2,paint(g){gShadow(g,7,2,26,8);for(const s of[-1,1])box(g,s*16-3,-8,6,10,1,'#8a5a32',2);for(let k=0;k<3;k++)box(g,-22+k,-24-k*15,44-k*2,16,2,(k+i)%2?'#fff6e2':'#ffd66b',2.4);box(g,-26,-60,52,8,2,'#c9cdd6',2.4);box(g,-9,-14,18,5,2,OUT,1);}});
let mad=0;
live({x:355,y:3225,w:360,h:200,z:'over',update(dt){mad-=dt;},draw(){for(let i=0;i<16;i++){const a=T*(1.1+i%4*.3)+i*1.7,fx=mad>0?P.x:355+Math.sin(i*2.2)*105,fy=mad>0?P.y-24:3225,x=fx+Math.cos(a)*(26+i%5*8),y=fy+Math.sin(a*1.4)*(18+i%3*6);oval(x,y,3.4,2.6,'#ffcf3b');ctx.fillStyle=OUT;ctx.fillRect(x-.8,y-2.5,1.6,5);oval(x-1,y-3.4,2.2,1.6,'rgba(255,255,255,.75)');}}});
board(570,3290,['BEE NICE.','GET IT?']);
thing({x:320,y:3290,r:75,verb:'Listen',title:'The beehives',text:['Bzz bzz bzz. They are checking if you are a flower. You are not. They are polite about it.','The bees hum a tune. It is the ice cream truck song.'],act(){mad=3.5;float(P.x,P.y-60,'bzzzzz','#ffcf3b',2);}});
CHESTS.push({x:215,y:3200,goo:50});

// the water tower. Turn the valve and it rains
let rain=0;
prop({x:1160,y:3320,w:240,h:380,box:[[-78,-20,24,22],[54,-20,24,22]],paint(g){gShadow(g,16,0,100,22);
 for(const s of[-1,1])inkLine(g,[[s*30,-40],[s*24,-190]],'#8d95a8',5);for(const s of[-1,1])inkLine(g,[[s*66,0],[s*48,-200]],'#c9cdd6',8);
 line(g,[[-62,-40],[52,-150]],'#8d95a8',4);line(g,[[62,-40],[-52,-150]],'#8d95a8',4);inkLine(g,[[-60,-90],[60,-90]],'#c9cdd6',4);box(g,-8,-200,16,202,3,'#8fc4e8');
 dot(g,0,-200,84,28,'#8d95a8',3);box(g,-92,-300,184,104,12,'#bfe3ee',3);g.fillStyle='rgba(255,255,255,.45)';g.fillRect(-80,-292,22,88);g.fillStyle='rgba(20,5,40,.14)';g.fillRect(56,-296,32,94);
 poly(g,[[-100,-298],[0,-364],[100,-298]],'#c0504d',3);poly(g,[[-86,-302],[0,-358],[-20,-302]],'#d9746a',.1);dot(g,0,-366,7,7,GOLD,2.4);
 gText(g,'MAPLEWOOD',0,-252,26,'#2a4a6b','900 ');gText(g,'A NICE TOWN',0,-232,13,'#2a4a6b','900 ');sprayText(g,'(was)',46,-214,'#9d4dff',17,-.15);
 box(g,-18,-46,36,30,4,'#8d95a8');dot(g,0,-31,11,11,'#e84a4a',2.6);dot(g,0,-31,4,4,'#c9cdd6',1.6);}});
paint('floor',1040,3290,250,90,g=>{softPatch(g,1080,3325,160,24,'#8f7a4c',7);dot(g,1170,3338,56,13,'rgba(80,160,200,.55)');dot(g,1156,3335,20,4,'rgba(255,255,255,.4)');});
live({x:1160,y:3230,w:420,h:330,z:'over',update(dt){rain-=dt;},draw(g){if(rain<=0)return;g.strokeStyle='rgba(190,235,255,.8)';g.lineWidth=2.4;g.beginPath();for(let i=0;i<40;i++){const p=(T*1.7+i*.137)%1,a=(i%20-9.5)/9.5,x=1160+a*190*p,y=3130-Math.sin(p*2.4)*70+p*p*260;g.moveTo(x,y);g.lineTo(x+a*4,y+9);}g.stroke();if(!night()){g.globalAlpha=.35;['#ff6b6b','#ffcf3b','#7dff9b','#7fb8ff'].forEach((c,i)=>{g.strokeStyle=c;g.lineWidth=6;g.beginPath();g.arc(1160,3330,150-i*6,3.4,6.02);g.stroke();});}}});
thing({x:1160,y:3345,r:66,up:60,verb:'Turn',title:'Big red valve',text:['PSSSSHHH! You washed the water tower. And yourself. And a rainbow fell out.','The sign says DO NOT TURN. The sign is wet.'],act(){rain=5;float(1160,3090,'PSSSSHHH!','#9fe0ff',2);}});

// where County Road stops at the wall of fog
prop({x:395,y:3410,w:170,h:120,box:[-70,-12,140,18],paint(g){gShadow(g,6,2,74,9);for(const s of[-1,1])box(g,s*56-4,-70,8,72,1,'#c9cdd6',2);box(g,-80,-112,160,56,6,'#2b7a4a',3);gText(g,'NOW LEAVING',0,-92,14,'#fff','900 ');gText(g,'MAPLEWOOD',0,-72,18,'#fff','900 ');sprayText(g,'NOPE',4,-66,OUT,56,-.18);sprayText(g,'NOPE',0,-69,'#d79bff',52,-.18);}});
thing({x:395,y:3440,r:80,up:120,verb:'Poke',title:'The end of the road',text:['You poke the fog. The fog pokes back. Rude.','Past here it is purple all the way up. Nobody is driving out until Glord is gone.'],act(){float(330,3420,'poke','#c9a8ff',1.5);}});
paint('floor',200,3370,300,190,g=>{softPatch(g,250,3410,200,96,'rgba(110,60,170,.35)',12);gVine(g,[[215,3440],[270,3460],[320,3450],[380,3476],[440,3466]],7,21);gVine(g,[[230,3520],[290,3500],[350,3512]],5,8);});

/* ================================================================
   EAST OF THE CREEK: the covered bridge, the mill, pumpkins, melons
   ================================================================ */
BRIDGES.push({y:2960,h:120,name:'Kissing Bridge',wood:true},{y:4440,h:120,name:'Plank Bridge',wood:true});
room({x:3440,y:2945,w:200,h:150,up:62,doors:[{side:'w',at:18,w:114},{side:'e',at:18,w:114}],wallCol:'#b8392f',floorCol:'#b07a45',
 floor(g){for(let x=3450;x<3640;x+=14)line(g,[[x,2965],[x,3077]],'rgba(60,30,10,.35)',2);const R=seeded(6);for(const[x,t]of[[3480,'A+B'],[3530,'I ♥ PIE'],[3592,'MOO']])gText(g,t,x,2982+R()*8,12,'#fff6e2','900 ');},
 roof(g){const x=3440,w=200,t=2885;g.fillStyle='rgba(10,0,25,.25)';g.fillRect(x+6,3084,w,20);
  box(g,x,3046,w,49,2,'#c23b32',3);for(let a=x+14;a<x+w;a+=14)line(g,[[a,3048],[a,3092]],'rgba(20,5,40,.18)',1.5);for(let i=0;i<3;i++)box(g,x+22+i*58,3060,40,18,2,'#2a1a30',2.4);
  poly(g,[[x-16,3052],[x+w+16,3052],[x+w+10,2972],[x-10,2972]],'#6b5a62',3);poly(g,[[x-10,2972],[x+w+10,2972],[x+w+4,t+8],[x-4,t+8]],'#8a7780',3);
  for(let k=1;k<5;k++){line(g,[[x-14,2972+k*16],[x+w+14,2972+k*16]],'rgba(20,5,40,.2)',1.6);line(g,[[x-8,t+8+k*16],[x+w+8,t+8+k*16]],'rgba(20,5,40,.15)',1.6);}
  box(g,x+34,2998,132,28,5,'#fff6dc');gText(g,'KISSING BRIDGE',x+100,3017,14,'#c0504d','900 ');}});
light(3540,3020,130,.7,'#ffb84a');
sight(3540,3020,90,'The Kissing Bridge','You run the whole way across. Just in case.');

// the mill and its water wheel
let wheel={a:0,v:.7};
room({x:3630,y:2640,w:240,h:210,up:90,doors:[{side:'s',at:86,w:62}],wallCol:'#d8c9a8',floorCol:'#a8885c',
 floor(g){dot(g,3710,2748,46,28,'#8d95a8',3);dot(g,3710,2738,46,28,'#c9cdd6',3);dot(g,3710,2738,9,6,'#5b3a1e',2);for(let i=0;i<8;i++)line(g,[[3710+Math.cos(i*.785)*14,2738+Math.sin(i*.785)*9],[3710+Math.cos(i*.785+.3)*40,2738+Math.sin(i*.785+.3)*24]],'#8d95a8',2);
  for(const[a,b]of[[3808,2712],[3838,2716],[3822,2736]]){box(g,a-14,b-20,28,30,8,'#fff6e2');gText(g,'FLOUR',a,b,8,'#8a5a32','900 ');}dot(g,3770,2800,40,12,'rgba(255,255,255,.35)');dot(g,3700,2800,22,8,'rgba(255,255,255,.3)');},
 roof(g){const x=3630,w=240,yB=2850;gabled(g,x,w,yB,[[-14,92],[120,170],[254,92]],122,'#d8c9a8','#5f7a4a');g.fillStyle='rgba(120,110,120,.35)';const R=seeded(4);for(let i=0;i<16;i++){rr(g,x+8+R()*(w-40),yB-26+R()*12,20,10,4);g.fill();}
  g.fillStyle='#1c1230';g.fillRect(x+86,yB-66,62,66);g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x+86,yB-66,62,66);box(g,x+176,yB-66,40,32,3,'#ffd66b');line(g,[[x+196,yB-66],[x+196,yB-34]],OUT,2.4);box(g,x+50,yB-112,140,26,5,'#fff6dc');gText(g,'HONEYDEW MILL',x+120,yB-94,13,'#2a1a10','900 ');}});
wall(3650,2600,200,40);solid(3710,2742,34);wall(3795,2694,56,50);
live({x:3580,y:2790,w:190,h:190,sortY:2851,update(dt){wheel.v+=(.7-wheel.v)*dt*.4;wheel.a+=wheel.v*dt;if(wheel.v>2&&Math.random()<dt*14)parts.push({x:3680+Math.random()*80,y:2740,vx:(Math.random()-.5)*60,vy:-60,t:.9,col:'rgba(255,250,235,.7)',r:8});},draw(g){
 g.translate(3582,2782);box(g,0,-6,60,12,2,'#8a5a32');g.save();g.rotate(-wheel.a);for(let i=0;i<10;i++){g.rotate(.6283);line(g,[[0,0],[0,-70]],OUT,8);line(g,[[0,0],[0,-70]],'#a8743f',4.5);box(g,-15,-84,30,16,2,'#c08a52',2.4);}for(const r of[68,46]){g.strokeStyle=OUT;g.lineWidth=9;g.beginPath();g.arc(0,0,r,0,6.283);g.stroke();g.strokeStyle='#8a5a32';g.lineWidth=5;g.stroke();}dot(g,0,0,12,12,'#6b4524',2.6);g.restore();
 g.fillStyle='rgba(63,134,173,.85)';g.beginPath();g.ellipse(-14,80,72,16,0,0,6.283);g.fill();for(let i=0;i<5;i++){const p=(T*wheel.v*.8+i*.2)%1;oval(-60+i*22,76-p*10,9*(1-p)+3,4,'rgba(255,255,255,.7)');}}});
sight(3745,2880,90,'Honeydew Mill','The wheel never stopped. Nobody told it to.');
thing({x:3745,y:2790,r:60,verb:'Pull',title:'The big lever',text:['GRRRRRIND! You are now mostly flour.','The mill goes so fast that the creek looks worried.'],act(){wheel.v=8;poof(3745,2770,'#fff6e2',14);shake=5;float(3745,2730,'GRRRRIND!','#fff',1.6);}});

// the pumpkin patch and Big Linda
const PK=(g,x,y,r,c)=>{dot(g,x+r*.2,y+r*.72,r*1.1,r*.34,'rgba(10,0,25,.25)');for(const s of[-.62,.62,-.3,.3,0])dot(g,x+s*r,y,r*.56,r*.78,Math.abs(s)>.5?darker(c,.12):Math.abs(s)>.1?c:lighter(c,.14),2.4);dot(g,x-r*.34,y-r*.4,r*.13,r*.2,'rgba(255,255,255,.5)');box(g,x-r*.11,y-r*1.05,r*.22,r*.36,2,'#5f8a3a',2);};
field(3940,2510,690,460,'#86683a',g=>{furrows(3940,2510,690,460,66,'rgba(60,35,15,.3)',9)(g);const R=seeded(61);
 for(let i=0;i<44;i++){const x=3975+R()*620,y=2550+R()*390,k=R();if(Math.hypot(x-4280,y-2740)<170||Math.abs(x-4280)<44&&y>2740)continue;line(g,[[x-24,y+4],[x-8,y-5],[x+10,y+6],[x+30,y]],'#4f8f34',3);for(const s of[-1,1])dot(g,x+s*20,y-3,8,5,'#5fa83c',1.6);if(k>.25)PK(g,x,y,8+k*12,k>.92?'#f2e8d0':'#ef8a2c');}});
prop({x:4110,y:2880,w:90,h:80,r:30,key:'pump1',paint(g){PK(g,0,-24,36,'#ef8a2c');}});prop({x:4480,y:2660,w:90,h:80,r:30,key:'pump1',paint(g){PK(g,0,-24,36,'#ef8a2c');}});
let linda=0;
prop({x:4280,y:2800,w:320,h:250,box:[[-104,-70,208,70]],paint(g){gShadow(g,20,-4,146,34);for(const s of[-1,1])line(g,[[s*90,-10],[s*130,-2],[s*140,6]],'#4f8f34',8);PK(g,0,-90,118,'#f0862a');
 // a tiny front door. Somebody moved in
 box(g,-20,-52,40,50,18,'#6b4020',3);dot(g,11,-26,3,3,GOLD,1.4);box(g,-28,-4,56,10,3,'#c08a52',2);
 poly(g,[[60,-168],[92,-168],[92,-114],[76,-126],[60,-114]],'#4f81bd',2.5);dot(g,76,-174,24,24,'#4f81bd',2.5);dot(g,76,-174,16,16,'#fff6dc',2);gText(g,'1ST',76,-168,15,'#2a1a10','900 ');}});
live({x:4280,y:2720,w:200,h:120,sortY:2801,update(dt){linda-=dt;},draw(g){for(const s of[-1,1]){dot(g,4280+s*56,2732,15,15,linda>0||night()?'#fff27a':'#5b3a1e',2.6);line(g,[[4280+s*56,2718],[4280+s*56,2746]],OUT,2);line(g,[[4266+s*56,2732],[4294+s*56,2732]],OUT,2);if(linda>0&&s>0)for(const e of[-5,5])circle(4336+e,2730,2.4,OUT);}}});
light(4280,2750,150,.6,'#ffb84a');
sight(4280,2850,120,'Big Linda','1,900 pounds. First prize. Rent: one acorn a month.');
thing({x:4280,y:2815,r:74,up:80,verb:'Knock',title:'Big Linda',text:['Knock knock. "Occupied," says the pumpkin.','Knock knock. "We gave at the office," says the pumpkin.','Knock knock. "WHO IS IT," says the pumpkin. You forget your own name and leave.'],act(){linda=4;float(4280,2690,'knock knock','#fff',1.2);}});
CHESTS.push({x:4640,y:2500,goo:50});

// honeydew melons that drank goo
field(3890,3120,470,220,'#6f6a35',g=>{furrows(3890,3120,470,220,54,'rgba(60,35,15,.3)',8)(g);const R=seeded(17);for(let i=0;i<9;i++){const x=3920+R()*400,y=3150+R()*160;dot(g,x,y,24+R()*18,9+R()*6,'rgba(130,230,50,.5)');dot(g,x-6,y-2,8,3,'rgba(240,255,190,.7)');}for(let i=0;i<20;i++){const x=3910+R()*430,y=3140+R()*180;line(g,[[x-20,y],[x,y-6],[x+20,y+2]],'#4f8f34',3);dot(g,x+16,y-2,8,5,'#5fa83c',1.6);}});
const MEL=(g,r)=>{gShadow(g,r*.2,-2,r*1.05,r*.3);dot(g,0,-r*.86,r,r*.88,'#c4e67a',3);for(const s of[-.7,-.35,0,.35,.7]){g.beginPath();g.ellipse(0,-r*.86,Math.abs(s)*r||1,r*.86,0,s<0?1.571:-1.571,s<0?4.712:1.571);g.strokeStyle='#94c24e';g.lineWidth=3;g.stroke();}dot(g,-r*.4,-r*1.3,r*.2,r*.12,'rgba(255,255,255,.7)');line(g,[[0,-r*1.72],[r*.12,-r*1.95]],'#3f8a34',6);for(const[a,b]of[[.35,-.5],[-.3,-.35],[.1,-1.2]])dot(g,a*r,b*r,r*.07,r*.07,LIME);};
const boing=[[3965,3260,48],[4090,3215,62],[4215,3290,40],[4300,3205,52]].map(([x,y,r])=>{const o={t:0,x,y,r};solid(x,y-r*.35,r*.72);
 live({x,y:y-r,w:r*3,h:r*3.4,sortY:y,update(dt){o.t=Math.max(0,o.t-dt);},draw(g){const s=sprite('melon'+r,r*2.6,r*2.4+14,q=>{q.translate(r*1.3,r*2.4);MEL(q,r);}),k=1+Math.sin(o.t*22)*o.t*.22+Math.sin(T*1.6+x)*.012;g.translate(x,y);g.scale(k,2-k);g.drawImage(s.c,-r*1.3,-r*2.4,r*2.6,r*2.4+14);}});
 thing({x,y:y+8,r:r+26,up:r*2+10,verb:'Bounce',title:'Goo melon',act(){o.t=1.2;float(x,y-r*2,'BOINGGG','#d8ff6b',1.4);}});light(x,y-r*.6,90,.45,'#b6ff3b');return o;});
think(4090,3310,80,'Those melons are bigger than ME.');

// the World's Largest Corn Dog, with one very big bite missing
prop({x:4600,y:3350,w:170,h:400,box:[-34,-30,68,30],paint(g){gShadow(g,14,0,62,16);box(g,-58,-26,116,28,5,'#c9cdd6',3);box(g,-11,-140,22,116,5,'#e8c890',3);g.fillStyle='rgba(120,70,20,.25)';g.fillRect(3,-136,6,110);
 g.save();const body=()=>{g.beginPath();g.moveTo(-48,-160);g.quadraticCurveTo(-52,-124,0,-122);g.quadraticCurveTo(52,-124,48,-160);g.lineTo(48,-300);for(const[a,b]of[[34,-292],[30,-318],[12,-312],[4,-338],[-16,-330],[-20,-356]])g.lineTo(a,b);g.quadraticCurveTo(-48,-364,-48,-320);g.closePath();};body();gInk(g,'#d98a35',3.5);body();g.clip();
 g.fillStyle='rgba(255,225,150,.45)';g.fillRect(-42,-350,16,220);g.fillStyle='rgba(90,40,10,.22)';g.fillRect(26,-330,30,220);const R=seeded(3);for(let i=0;i<26;i++)dot(g,-44+R()*88,-300+R()*170,2.6,2,'rgba(110,55,15,.45)');line(g,[[48,-300],[34,-292],[30,-318],[12,-312],[4,-338],[-16,-330],[-20,-356]],'#e07a6a',14);
 const m=[];for(let i=0;i<13;i++)m.push([i%2?30:-30,-284+i*11]);line(g,m,OUT,15);line(g,m,'#ffcf3b',10);line(g,m,'#fff0a0',3);g.restore();
 box(g,-74,-84,148,46,5,'#fff6dc',3);gText(g,"WORLD'S LARGEST",0,-65,14,'#c0504d','900 ');gText(g,'CORN DOG',0,-47,17,'#c0504d','900 ');}});
sight(4600,3380,120,"World's Largest Corn Dog",'One bite is missing. A HUGE bite.');
thing({x:4600,y:3375,r:60,up:110,verb:'Lick',title:'Corn dog',text:['Painted concrete. You knew that. You licked it anyway.','The bite mark has one big tooth gap. Glord was here, and he regrets it.'],act(){float(4600,3290,'blech!','#fff',1.4);}});
// giant footprints cross the road. Somebody walked home from the corn dog
keepClear(4470,3530,200,220);
paint('floor',4460,3530,220,230,g=>{for(const[x,y,a]of[[4610,3580,.3],[4530,3700,.45]]){g.save();g.translate(x,y);g.rotate(a);dot(g,0,12,40,30,'rgba(60,40,20,.5)');dot(g,3,15,33,23,'rgba(110,60,170,.45)');for(const[b,c]of[[-34,-24],[0,-34],[34,-24]])dot(g,b,c,14,17,'rgba(60,40,20,.5)');g.restore();}});
thing({x:4610,y:3590,r:66,verb:'Measure',title:'A giant footprint',text:['You lie down in it. You fit in the heel.','It smells like mustard. Case closed: Glord ate the corn dog.']});
light(4600,3230,170,.6,'#ffb84a');
kidNote(4470,3365,'From Maya',["Tractor bit Jun. We are walking. There are lights Downtown, so somebody must have power! Going EAST on County Road, past the giant corn dog. Dev licked it."],'#ff6b8b');
board(4720,3372,['DOWNTOWN','1 MILE  >'],'#2b7a4a','#fff');

/* ================================================================
   THE COUNTY FAIR (southwest)
   ================================================================ */
area('The County Fair',200,3560,1450,1100);keepClear(230,3560,1400,1070);
openEnd(1600,4330);openEnd(3050,4290);
paint('pathTop',180,3530,1520,1130,g=>{softPatch(g,240,3590,1390,1010,'#cfae6a',71);const R=seeded(72);for(let i=0;i<500;i++){g.fillStyle=R()<.5?'rgba(255,240,190,.4)':'rgba(110,75,30,.25)';g.fillRect(260+R()*1350,3610+R()*970,4,2.5);}
 for(let i=0;i<50;i++){const x=270+R()*1330,y=3620+R()*950;R()<.5?dot(g,x,y,3,2.4,'#fff8dc',1.2):(g.save(),g.translate(x,y),g.rotate(R()*6),g.fillStyle=['#ff6b8b','#4fc1ff','#fff'][i%3],g.fillRect(-5,-3,10,6),g.restore());}
 softPatch(g,830,3480,140,130,'#cfae6a',73);});
mapArt(g=>{g.fillStyle='#cfae6a';g.fillRect(250,3600,1370,990);g.strokeStyle='#ff6b8b';g.lineWidth=26;g.beginPath();g.arc(900,4170,170,0,6.3);g.stroke();for(const[x,y,c]of[[440,3780,'#e84a4a'],[1370,3790,'#4f81bd']]){g.fillStyle=c;g.fillRect(x-140,y-90,280,180);}});
const fairOn=()=>isOn('fairOn');
// the entrance
prop({x:900,y:3600,w:400,h:210,box:[[-178,-20,36,22],[142,-20,36,22]],paint(g){for(const s of[-1,1]){gShadow(g,s*160+8,2,26,9);for(let k=0;k<5;k++)box(g,s*160-16,-(k+1)*28,32,28,1,k%2?'#fff6e2':'#e84a4a',2.4);poly(g,[[s*160,-206],[s*160,-140],[s*160+30*s,-190]],GOLD,2.4);}
 g.beginPath();g.moveTo(-190,-128);g.quadraticCurveTo(0,-226,190,-128);g.lineTo(190,-92);g.quadraticCurveTo(0,-184,-190,-92);g.closePath();gInk(g,'#2e6bff',3);
 const t='MAPLEWOOD COUNTY FAIR';for(let i=0;i<t.length;i++){const a=(i-(t.length-1)/2)*16.2;g.save();g.translate(a,-150+a*a*.00128);g.rotate(a*.0024);gText(g,t[i],0,6,20,'#fff','900 ');g.restore();}}});
sight(900,3650,110,'The County Fair','It was going to open tomorrow. It is still tomorrow.');
CAMPS.push({x:900,y:3790,name:'Fair Camp'});
prop({x:1090,y:3690,w:100,h:120,box:[-38,-34,76,34],paint(g){gShadow(g,8,2,44,10);box(g,-38,-74,76,76,3,'#ffcf3b',3);for(const a of[-24,8])for(let k=0;k<1;k++){g.fillStyle='rgba(232,74,74,.8)';g.fillRect(a,-72,14,72);}box(g,-24,-58,48,28,2,'#2a1a30',2.4);poly(g,[[-48,-70],[0,-108],[48,-70]],'#e84a4a',3);box(g,-30,-24,60,18,3,'#fff6dc',2);gText(g,'TICKETS',0,-10,12,'#2a1a10','900 ');}});
thing({x:1090,y:3705,r:58,verb:'Buy',title:'Ticket booth',text:['The ticket machine prints one ticket. It says ADMIT ONE BRAVE KID. It must be broken.','Tickets: 5 cents. Kids under a Rift: free.'],act(){float(1090,3630,'ding!','#ffcf3b',1.2);}});

// the pie contest tent
const PIE=room({x:290,y:3690,w:300,h:190,up:110,doors:[{side:'s',at:113,w:74}],wallCol:'#ffe1d6',floorCol:'#b9955a',plain:true,
 floor(g){box(g,316,3752,250,40,4,'#fff');for(let i=0;i<10;i++)poly(g,[[316+i*25,3792],[341+i*25,3792],[328+i*25,3806]],i%2?'#fff':'#e84a4a',1.8);for(let i=0;i<5;i++){const x=342+i*49;dot(g,x,3768,19,12,'#c9cdd6',2);dot(g,x,3764,17,10,'#e0a347',2);if(i%2)poly(g,[[x,3764],[x+18,3759],[x+14,3772]],'#c0504d',1.6);else{for(const k of[-6,0,6])line(g,[[x+k-4,3758],[x+k+2,3770]],'#fff0b8',2);}}
  box(g,530,3820,34,34,3,'#8a5a32');gText(g,'JUDGE',547,3842,9,'#fff6e2','900 ');},
 roof(g){tentRoof(g,PIE,'#e84a4a','#fff6e2','PIE CONTEST');}});
wall(316,3752,250,44,'rail');
thing({x:440,y:3812,r:66,up:70,verb:'Judge',title:'The pie contest',text:['Apple: 8 out of 10. Cherry: 9 out of 10. Rhubarb: there are bite marks, then a small sad drawing.','Blueberry. You give it a ribbon made of blueberry.','Mystery Pie. It blinks. Zero out of 10. It looks hurt. Fine, five.'],act(){float(440,3740,['NOM','YUM','hmm...'][Math.floor(T)%3],'#fff',1.4);poof(440,3760,'#ff6b8b',6);}});
kidNote(640,3880,'From Dev',["I was the pie judge today because nobody else was. It took one hour. Everybody wins. I need to lie down. Jun found a blaster at the shooting booth but her arms are full."],'#ff8a3d');

// the prize animals tent. The best pig is not a pig
const PRIZE=room({x:1200,y:3690,w:340,h:200,up:110,doors:[{side:'s',at:128,w:84}],wallCol:'#d6e6ff',floorCol:'#b9955a',plain:true,
 floor(g){const R=seeded(12);for(let i=0;i<90;i++){const x=1220+R()*300,y=3750+R()*120;line(g,[[x,y],[x+9,y+R()*6-3]],'#e3bb4d',1.8);}for(let i=0;i<3;i++){const x=1218+i*102;box(g,x,3796,98,10,2,'#fff6e2',2);if(i)box(g,x-4,3738,7,68,1,'#fff6e2',2);box(g,x+20,3808,58,18,2,'#fff6dc',2);gText(g,['BIG SHEEP','BEST PIG','TINY COW'][i],x+49,3821,10,'#2a1a10','900 ');}},
 roof(g){tentRoof(g,PRIZE,'#4f81bd','#fff6e2','PRIZE ANIMALS');}});
wall(1218,3792,304,18,'rail');
const slime=(g,r,c,o)=>{const q=Math.sin(T*3+(o||0))*.06;oval(2,r*.5,r*1.1,r*.35,'rgba(10,0,25,.28)');g.save();g.scale(1+q,1-q);g.beginPath();g.moveTo(-r,r*.5);g.bezierCurveTo(-r*1.1,-r*1.2,r*1.1,-r*1.2,r,r*.5);g.quadraticCurveTo(0,r*.8,-r,r*.5);g.closePath();gInk(g,c,2.4);dot(g,-r*.4,-r*.4,r*.2,r*.12,'rgba(255,255,255,.7)');for(const s of[-1,1])circle(s*r*.32,-r*.05,r*.13,OUT);g.strokeStyle=OUT;g.lineWidth=1.8;g.beginPath();g.arc(0,r*.08,r*.18,.2,2.9);g.stroke();g.restore();};
live({x:1370,y:3770,w:320,h:110,sortY:3790,draw(g){g.save();g.translate(1268,3784);sheepArt(g,1.75);g.restore();
 g.save();g.translate(1370,3776);slime(g,24,'#ffb0c0',1);dot(g,0,2,9,7,'#ff8fa6',2);circle(-3,2,1.6,OUT);circle(3,2,1.6,OUT);for(const s of[-1,1])poly(g,[[s*10,-16],[s*18,-28],[s*20,-12]],'#ff8fa6',2);dot(g,22,-20,9,9,'#4f81bd',2);gText(g,'1',22,-16,11,'#fff','900 ');g.restore();
 g.translate(1470,3778);oval(1,8,12,4,'rgba(10,0,25,.28)');for(const a of[-6,4])box(g,a,0,3.5,8,1,'#fff8ea',1.5);box(g,-11,-9,22,12,5,'#fff8ea',2);dot(g,-3,-4,4,3,'#4a3f55');dot(g,13,-10,6,6,'#fff8ea',2);dot(g,14,-7,4.5,3,'#ffb0c0',1.4);circle(12,-12,1,OUT);}});
thing({x:1370,y:3830,r:70,up:60,verb:'Admire',title:'Prize animals',text:['BEST PIG goes to Trevor. Trevor is green under the pink paint. Trevor is clearly a slime. Nobody say anything.','Tiny Cow is a full grown cow. She is just very far away. No, wait. She is tiny.','Big Sheep used to be a regular sheep. Then she found the goo melons.'],act(){float(1370,3730,'oink (says Trevor)','#ffb0c0',2);}});

// the Ferris wheel. Flip the switch and the whole fair wakes up
const FW={a:0,v:0,x:900,y:4170,r:180};
const FCOL=['#ff6b6b','#ffcf3b','#7dff9b','#4fc1ff','#c77dff'];
const legs=prop({x:900,y:4410,w:330,h:270,box:[[-112,-22,224,24]],fade:false,paint(g){gShadow(g,14,0,140,24);box(g,-126,-24,252,28,5,'#4f81bd',3);for(let i=0;i<8;i++)poly(g,[[-120+i*31,-22],[-104+i*31,-22],[-112+i*31,2],[-124+i*31,2]],'#fff6e2',.1);for(const s of[-1,1])inkLine(g,[[s*92,-20],[0,-240]],'#fff6e2',10);inkLine(g,[[-54,-112],[54,-112]],'#fff6e2',6);}});
const fairLights=[];const flight=(x,y,r,c)=>{light(x,y,r,.25,c);fairLights.push(KIT.lights[KIT.lights.length-1]);};
flight(900,4170,340,'#ffcf6b');flight(745,4190,210,'#ff9ad1');flight(1055,4190,210,'#ffcf6b');flight(900,3640,190,'#ffcf6b');flight(440,3850,180,'#ff9a6b');flight(1370,3860,180,'#7fb8ff');flight(1350,4210,200,'#ffcf6b');flight(430,4140,170,'#ff9ad1');flight(660,4100,150,'#ffcf6b');flight(1130,4000,150,'#ffcf6b');
for(const l of fairLights)l.c0=l.col;
live({x:900,y:4170,w:460,h:520,sortY:4411,update(dt){const on=fairOn();FW.v+=((on?.32:0)-FW.v)*dt*.8;FW.a+=FW.v*dt;for(const l of fairLights){l.a=on?.9:.22;l.col=on?l.c0:undefined;}},draw(g){
 const on=fairOn(),hide=Math.abs(P.x-900)<190&&P.y<4390&&P.y>3990;FW.al=(FW.al??1)+((hide?.45:1)-(FW.al??1))*.12;g.globalAlpha=FW.al;g.translate(FW.x,FW.y);
 g.beginPath();for(let i=0;i<10;i++){const a=FW.a+i*.6283;g.moveTo(0,0);g.lineTo(Math.cos(a)*FW.r,Math.sin(a)*FW.r);}g.strokeStyle=OUT;g.lineWidth=7;g.stroke();g.strokeStyle='#e9eef5';g.lineWidth=3.5;g.stroke();
 for(const r of[FW.r,FW.r*.62]){g.beginPath();g.arc(0,0,r,0,6.283);g.strokeStyle=OUT;g.lineWidth=11;g.stroke();g.strokeStyle=r===FW.r?'#ff6b8b':'#ffcf3b';g.lineWidth=6.5;g.stroke();}
 for(let i=0;i<30;i++){const a=FW.a+i*.2094,l=on&&(i+Math.floor(T*4))%3;circle(Math.cos(a)*FW.r,Math.sin(a)*FW.r,l?4.4:3,on?(l?'#fffbd0':'#ffb84a'):'#a88');}
 dot(g,0,0,22,22,'#ffcf3b',3);star(0,0,15,'#e84a4a',FW.a);
 for(let i=0;i<10;i++){const a=FW.a+i*.6283,x=Math.cos(a)*FW.r,y=Math.sin(a)*FW.r;g.beginPath();g.arc(x,y+14,20,0,3.1416);g.closePath();gInk(g,FCOL[i%5],2.6);line(g,[[x-17,y+13],[x-13,y-3]],OUT,2.4);line(g,[[x+17,y+13],[x+13,y-3]],OUT,2.4);g.beginPath();g.moveTo(x-20,y-1);g.quadraticCurveTo(x,y-22,x+20,y-1);g.closePath();gInk(g,'#fff6e2',2.4);
  if(i===3)dot(g,x,y+7,9,8,'#fff8ea',2),circle(x-3,y+6,1.4,OUT),circle(x+3,y+6,1.4,OUT);if(i===7){dot(g,x,y+8,10,8,'#9be86a',2);circle(x-3,y+6,1.4,OUT);circle(x+3,y+6,1.4,OUT);}}
 if(on){g.font='800 24px Nunito,sans-serif';g.textAlign='center';for(let i=0;i<4;i++){const p=(T*.3+i*.25)%1;g.globalAlpha=(1-p)*FW.al;g.fillStyle=FCOL[i];g.fillText('♪',-110+i*70+Math.sin(T*2+i)*14,190-p*150);}}}});
live({x:900,y:4170,w:460,h:460,z:'glow',draw(){if(!fairOn()||!night())return;for(let i=0;i<30;i++){const a=FW.a+i*.2094,x=900+Math.cos(a)*FW.r,y=4170+Math.sin(a)*FW.r,c=FCOL[i%5];if((i+Math.floor(T*4))%3){ctx.globalAlpha=.3;circle(x,y,11,c);ctx.globalAlpha=1;circle(x,y,4.4,'#fffbe0');}}}});
prop({x:705,y:4430,w:90,h:90,r:26,paint(g){gShadow(g,7,2,36,9);box(g,-34,-46,68,48,5,'#6f7787',3);for(let i=0;i<4;i++)line(g,[[-26,-36+i*8],[-6,-36+i*8]],OUT,2.6);box(g,8,-40,20,32,3,'#ffcf3b',2.4);line(g,[[18,-24],[18,-36]],'#e84a4a',6);box(g,-24,-62,12,18,2,'#4a4758',2);line(g,[[34,-4],[44,4]],OUT,4);gText(g,'POWER',18,-46,9,'#fff','900 ');}});
live({x:705,y:4380,w:60,h:90,sortY:4431,update(dt){if(fairOn()&&Math.random()<dt*3)parts.push({x:687,y:4362,vx:4,vy:-36,t:.8,col:'rgba(120,115,130,.5)',r:5});},draw(){}});
thing({x:705,y:4445,r:70,up:80,verb:'Flip',title:'Fair generator',text:['Chugga chugga chugga... Somewhere, a tuba wakes up. Go look at the wheel!','You switch it off. A tiny voice on the Ferris wheel says awww.'],act(o){const on=flip('fairOn');o.n=on?0:1;shake=on?6:2;float(705,4350,on?'CHUGGA CHUGGA!':'pshhh...','#ffcf3b',2);if(on)for(const c of FCOL)poof(900+(Math.random()-.5)*300,4120+(Math.random()-.5)*200,c,8);}});
thing({x:900,y:4430,r:74,up:60,verb:'Wave',title:'The Ferris wheel',text:['A chicken is riding in the yellow car. She has a ticket.','A small slime waves from the top. You wave back. It drops its popcorn.']});
think(900,4500,90,'I would ride it. If it was shorter.');

// strings of light bulbs over the midway
const strand=(x1,y1,x2,y2)=>{const pts=[];for(let i=0;i<=10;i++){const k=i/10;pts.push([x1+(x2-x1)*k,y1+(y2-y1)*k+Math.sin(k*3.1416)*30]);}
 const b={x:(x1+x2)/2,y:(y1+y2)/2,w:Math.abs(x2-x1)+60,h:Math.abs(y2-y1)+120};
 live({...b,z:'over',draw(g){line(g,pts,OUT,2);const on=fairOn();for(let i=1;i<10;i++)dot(g,pts[i][0],pts[i][1]+5,4.6,5.4,on?((i+Math.floor(T*2))%2?FCOL[i%5]:'#fffbe0'):'#b8a894',1.6);}});
 live({...b,z:'glow',draw(){if(!fairOn()||!night())return;for(let i=1;i<10;i++){ctx.globalAlpha=.25;circle(pts[i][0],pts[i][1]+5,13,FCOL[i%5]);ctx.globalAlpha=1;circle(pts[i][0],pts[i][1]+5,4.4,'#fffbe0');}}});};
const pole=(x,y)=>prop({x,y,w:24,h:130,r:6,key:'fairpole',paint(g){gShadow(g,5,1,10,4);for(let k=0;k<6;k++)box(g,-4,-(k+1)*20,8,20,1,k%2?'#fff6e2':'#e84a4a',1.8);dot(g,0,-124,6,6,GOLD,2);}});
for(const y of[3930,3700])for(const x of[722,1150])pole(x,y);for(const x of[560,1160])pole(x,4270);
strand(722,3576,1150,3576);strand(722,3806,1150,3806);strand(722,3576,722,3806);strand(1150,3576,1150,3806);strand(722,3806,560,4146);strand(1150,3806,1160,4146);

// the strength tester
let puck={h:0,v:0,goal:0,n:0};
prop({x:640,y:4100,w:130,h:280,r:22,paint(g){gShadow(g,8,2,36,10);box(g,-13,-236,26,232,4,'#fff6e2',3);['#7fd8ff','#7dff9b','#ffcf3b','#ff8a3d','#e84a4a'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(-10,-46-i*42,20,40);});['WIMP','NOODLE','OK','WOW','HERO'].forEach((t,i)=>gText(g,t,38,-20-i*42,11,'#5b3a1e','900 '));dot(g,0,-248,16,14,GOLD,3);dot(g,-5,-253,4,3,'#fff');box(g,-30,-14,60,16,5,'#e84a4a',3);}});
live({x:640,y:3980,w:80,h:260,sortY:4101,update(dt){if(puck.v||puck.h){puck.v-=300*dt;puck.h=Math.max(0,puck.h+puck.v*dt);if(puck.h>=215&&puck.v>0){puck.v=-20;puck.h=215;poof(640,3850,GOLD,14);float(640,3820,'DING DING DING!','#ffcf3b',2);addGoo(5,640,3880);}if(puck.h===0)puck.v=0;}},draw(g){box(g,624,4076-puck.h,32,10,4,'#4a4758',2.4);}});
thing({x:640,y:4120,r:64,verb:'Smash',title:'',act(){if(puck.h>2)return;puck.n++;const k=puck.n%4,p=[380,150,225,300][k];puck.v=p;shake=4;float(640,4050,['MIGHTY!','wimp...','noodle arms','so close!'][k],'#fff',1.6);}});

// ring toss
let ring={t:0,n:0};
prop({x:420,y:4160,w:220,h:170,box:[-92,-40,184,40],paint(g){gShadow(g,10,2,100,14);for(const s of[-1,1])box(g,s*88-5,-128,10,130,1,'#fff6e2',2.4);g.fillStyle='#4a2f5a';g.fillRect(-83,-116,166,76);for(let i=0;i<7;i++)for(let k=0;k<2;k++){const x=-66+i*22,y=-46-k*16;box(g,x-4,y-14,8,15,3,['#2b9a6e','#4f81bd','#c0504d'][(i+k)%3],1.6);box(g,x-1.6,y-20,3.2,7,1,'#c9e8d8',1.2);}
 for(const[x,c]of[[-60,'#c77dff'],[-20,'#ff9ad1'],[20,'#7fd8ff'],[60,'#ffcf3b']]){dot(g,x,-96,10,11,c,2);circleG(g,x-3,-98);circleG(g,x+3,-98);}
 box(g,-94,-40,188,42,3,'#ff9ad1',3);gText(g,'RING TOSS',0,-12,22,'#fff','900 ');for(let i=0;i<8;i++)poly(g,[[-104+i*26,-116],[-78+i*26,-116],[-84+i*24,-150],[-108+i*24+12,-150]],i%2?'#fff6e2':'#e0559a',2.2);}});
function circleG(g,x,y){dot(g,x,y,1.6,1.6,OUT);}
live({x:420,y:4120,w:220,h:140,sortY:4162,update(dt){if(ring.t>0){ring.t-=dt;if(ring.t<=0){const win=ring.n%3===0;float(420+ring.o,4060,win?'WINNER!':'clink... miss',win?'#ffcf3b':'#fff',1.6);if(win){poof(420+ring.o,4080,GOLD,10);}}}},draw(g){if(ring.t<=0)return;const k=1-ring.t/.8,x=420+ring.o*k,y=4170-k*70-Math.sin(k*3.14)*50;g.beginPath();g.ellipse(x,y,9,5,0,0,6.283);g.strokeStyle=OUT;g.lineWidth=5.5;g.stroke();g.strokeStyle='#ffcf3b';g.lineWidth=3;g.stroke();}});
thing({x:420,y:4182,r:72,up:60,verb:'Toss',title:'',act(){if(ring.t>0)return;ring.n++;ring.o=(Math.random()-.5)*110;ring.t=.8;}});

// the popcorn cart
prop({x:1110,y:4060,w:130,h:130,box:[-46,-26,92,26],paint(g){gShadow(g,8,2,50,12);box(g,-46,-58,92,46,4,'#e84a4a',3);for(const s of[-1,1])dot(g,s*28,-8,13,13,'#fff6e2',3),dot(g,s*28,-8,4,4,GOLD,1.6);box(g,-38,-100,76,44,2,'#d9f0f7',2.6);for(let i=0;i<18;i++)dot(g,-30+(i*11)%62,-64-(i%3)*7,6,5,i%3?'#fff8dc':'#ffe9a0',1.2);poly(g,[[-52,-98],[-40,-122],[40,-122],[52,-98]],'#fff6e2',3);for(let i=0;i<4;i+=1)g.fillStyle='#e84a4a',g.fillRect(-36+i*20,-119,10,19);gText(g,'POPCORN',0,-28,15,'#fff','900 ');}});
let pop=0;live({x:1110,y:3960,w:160,h:200,z:'over',update(dt){pop-=dt;},draw(g){if(pop<=0&&!fairOn())return;const n=pop>0?14:3;for(let i=0;i<n;i++){const p=(T*1.1+i*.31)%1,a=Math.sin(i*7)*60;dot(g,1110+a*p,3960-Math.sin(p*3)*70+p*70,5,4.4,'#fff8dc',1.4);}}});
thing({x:1110,y:4080,r:60,up:120,verb:'Pop',title:'Popcorn cart',text:['POP POP POP POPPITY POP. You catch four in your mouth and one in your nose.'],act(){pop=3.5;float(1110,3930,'POP POP POP!','#fff',1.6);}});

// the shooting gallery. Tin monsters slide by, and they fall over if you hit them. Top prize: the Spread Shot
const GAL=room({x:1200,y:4060,w:310,h:180,up:62,doors:[{side:'s',at:105,w:100}],wallCol:'#ffcf3b',roofCol:'#c0504d',floorCol:'#8a5f7a',plain:true,
 floor(g){g.fillStyle='#2a3f6b';g.fillRect(1218,4078,274,52);for(let i=0;i<12;i++)star2(g,1230+i*23,4088+(i*13)%22,3,'#ffe7a0');for(let i=0;i<12;i++)dot(g,1230+i*24,4132,14,9,i%2?'#4f9a4a':'#3f8a3c',1.8);box(g,1218,4134,274,9,1,'#c08a52',2);
  dot(g,1355,4184,40,18,'rgba(255,207,59,.35)');gText(g,'TOP PRIZE',1355,4214,12,'#ffcf3b','900 ');},
 roof(g){const x=1200,y=4060,w=310,h=180,yB=y+h;for(let i=0;i<10;i++)poly(g,[[x-10+i*33,yB-60],[x-10+(i+1)*33,yB-60],[x+(i+1)*31,y-54],[x+i*31,y-54]],i%2?'#fff6e2':'#2b9a6e',2.2);
  g.fillStyle='#ffcf3b';g.fillRect(x,yB-58,w,58);g.fillStyle='#1c1230';g.fillRect(x+105,yB-52,100,52);g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x,yB-58,w,58);g.strokeRect(x+105,yB-52,100,52);
  for(const a of[52,258]){for(const[r,c]of[[22,'#e84a4a'],[15,'#fff'],[8,'#e84a4a']])dot(g,x+a,yB-29,r,r,c,2);}
  box(g,x+46,y+44,218,38,7,'#e84a4a',3);gText(g,'MONSTER BLASTER',x+155,y+70,21,'#fff','900 ');}});
function star2(g,x,y,r,c){dot(g,x,y,r*.6,r*.6,c);}
wall(1218,4078,274,30,'rail');
CHESTS.push({x:1355,y:4176,ranged:'spread',inside:true});
const tins=[0,1,2,3].map(i=>({i,d:0,x:0}));
live({x:1355,y:4108,w:290,h:70,sortY:4110,update(dt){for(const t of tins){t.d=Math.max(0,t.d-dt);const p=((T*.09*(fairOn()?1.6:1)+t.i/4)%1);t.x=1236+p*238;if(!t.d)for(const b of bullets)if(b.mine&&Math.hypot(b.x-t.x,b.y-4108)<24){t.d=3;b.life=0;poof(t.x,4100,'#c9cdd6',8);float(t.x,4080,'DING!','#ffcf3b',1.2);break;}}},
 draw(g){for(const t of tins){const k=t.d?.2:1;g.save();g.translate(t.x,4126);g.scale(1,k);box(g,-3,-14,6,14,1,'#8d95a8',1.6);g.beginPath();g.arc(0,-24,14,3.1416,0);g.lineTo(14,-12);for(let i=0;i<4;i++)g.lineTo(10-i*7,i%2?-12:-8);g.closePath();gInk(g,['#9d4dff','#86a877','#e07ad0','#9d4dff'][t.i],2.2);for(const s of[-1,1]){dot(g,s*5,-26,3.6,3.6,'#fff',1.3);circle(s*5,-26,1.5,OUT);}g.restore();}
  box(g,1218,4124,274,8,1,'#c08a52',2);}});
think(1355,4290,60,'I could finally win something.');
thing({x:1290,y:4262,r:52,verb:'Read',title:'House rules',text:['Rule 1: aim at the tin ones. Rule 2: the prize is free now, please just TAKE it. Rule 3: no crying, Greg.']});

// the melon balloon
let burn=0;
prop({x:1420,y:4560,w:90,h:60,r:26,paint(g){gShadow(g,10,2,44,12);box(g,-28,-36,56,38,6,'#a8743f',3);for(let i=0;i<3;i++)line(g,[[-26,-28+i*10],[26,-28+i*10]],'#7a4f2e',2);box(g,-31,-40,62,9,3,'#c08a52',2.4);for(const s of[-1,1])dot(g,s*32,-16,7,11,'#e3cf9a',2);}});
live({x:1420,y:4400,w:260,h:360,sortY:4559,update(dt){burn=Math.max(0,burn-dt);},draw(g){const up=Math.min(1,burn)*24,sw=Math.sin(T*.8)*5,x=1420+sw,y=4390-up+Math.sin(T*1.1)*3;for(const s of[-1,1])line(g,[[1420+s*26,4524],[x+s*34,y+66]],OUT,2.4);
 if(burn>0){const f=14+Math.sin(T*40)*4;poly(g,[[x-8,y+92],[x+8,y+92],[x,y+92-f*2]],'#ffcf3b',.1);poly(g,[[x-4,y+92],[x+4,y+92],[x,y+92-f]],'#fff',.1);}
 const s=sprite('balloon',220,230,q=>{q.translate(110,106);q.beginPath();q.moveTo(-20,112);q.bezierCurveTo(-60,70,-104,40,-104,-6);q.bezierCurveTo(-104,-70,-56,-102,0,-102);q.bezierCurveTo(56,-102,104,-70,104,-6);q.bezierCurveTo(104,40,60,70,20,112);q.closePath();gInk(q,'#c4e67a',3.5);q.save();q.clip();for(const k of[78,48,16]){q.strokeStyle='#94c24e';q.lineWidth=5;q.beginPath();q.ellipse(0,-2,k,112,0,0,6.283);q.stroke();}dot(q,-52,-50,18,26,'rgba(255,255,255,.5)');q.fillStyle='rgba(20,50,10,.14)';q.fillRect(62,-100,50,220);q.restore();box(q,-22,106,44,12,3,'#4f8f34',2.6);dot(q,0,-104,10,6,'#4f8f34',2.4);for(const e of[-1,1]){dot(q,e*24,-14,11,13,'#fff',2.6);dot(q,e*24+3,-11,5,6,OUT);}q.strokeStyle=OUT;q.lineWidth=4;q.beginPath();q.arc(0,12,20,.3,2.84);q.stroke();});
 g.drawImage(s.c,x-110,y-106-42,220,230);}});
sight(1420,4590,85,'Sir Melonsworth','A balloon tied down with eleven knots. He wants to go.');
thing({x:1420,y:4580,r:66,up:70,verb:'Burner',title:'Sir Melonsworth',text:['FWOOOSH! He lifts one foot off the ground. The knots say no.','FWOOOSH! He looks so happy.'],act(){burn=2.6;float(1420,4470,'FWOOOSH!','#ff8a3d',1.6);}});

// a not at all suspicious corner
board(370,4500,['NOTHING','BACK HERE']);CHESTS.push({x:255,y:4590,goo:50});
for(const[x,y]of[[300,4490],[250,4520]])bale(x,y,1);bale(440,4560,1);
paint('floor',340,4300,220,120,g=>{sprayText(g,'EXIT ->',460,4370,'rgba(255,255,255,.5)',22,-.05);});
// parked cars from people who came a day early
CARS.push([1130,3528,74,36,'#5cb85c'],[1260,3532,74,36,'#f0ad4e'],[1440,3526,74,36,'#4f81bd'],[560,3530,74,36,'#e8e8e8']);

/* ================================================================
   THE CORN, THE CROP CIRCLE, THE WHEAT AND THE VISITOR
   ================================================================ */
const CC={x:2250,y:3950,r:180};
// the crop circle is a portrait of Glord. He ordered it himself
function glordMark(g,x,y,r,c,w){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';const p=(pts)=>{g.beginPath();pts.forEach((q,i)=>i?g.lineTo(x+q[0]*r,y+q[1]*r):g.moveTo(x+q[0]*r,y+q[1]*r));g.stroke();};
 g.beginPath();g.arc(x,y,r*.92,0,6.283);g.stroke();g.beginPath();g.arc(x,y+r*.2,r*.5,0,6.283);g.stroke();g.beginPath();g.arc(x,y+r*.08,r*.17,0,6.283);g.stroke();g.beginPath();g.arc(x,y+r*.08,r*.04,0,6.283);g.stroke();
 g.beginPath();g.arc(x,y+r*.3,r*.27,.35,2.79);g.stroke();p([[-.4,-.12],[-.48,-.62],[-.22,-.36],[0,-.74],[.22,-.36],[.48,-.62],[.4,-.12]]);}
field(1850,3600,800,700,'#7a6a30',g=>{const R=seeded(41);for(let i=0;i<900;i++){const x=1860+R()*780,y=3610+R()*680;g.fillStyle=R()<.5?'rgba(220,180,70,.5)':'rgba(70,60,20,.4)';g.fillRect(x,y,7,2);}
 dot(g,CC.x,CC.y,CC.r+14,CC.r+14,'#d9bd62');for(let k=0;k<13;k++){g.strokeStyle=k%2?'rgba(150,115,40,.4)':'rgba(255,240,170,.5)';g.lineWidth=3;g.beginPath();g.arc(CC.x,CC.y,16+k*14,k,k+5.6);g.stroke();}
 glordMark(g,CC.x,CC.y,CC.r,'#8a6a24',20);glordMark(g,CC.x,CC.y,CC.r,'#a07d30',11);});
mapArt(g=>{g.fillStyle='#c9a63c';g.fillRect(1850,3600,800,700);g.fillStyle='#e8d38a';g.beginPath();g.arc(CC.x,CC.y,270,0,6.3);g.fill();glordMark(g,CC.x,CC.y,265,'#6b2fa3',24);});
// each row is planted outward from the middle, so the circle has a clean edge
const rowsOut=(x0,x1,left,right,step)=>{const xs=[];for(let x=left-step/2;x>x0;x-=step)xs.push(x);for(let x=right+step/2;x<x1;x+=step)xs.push(x);return xs;};
for(let r=0;r<15;r++){const y=3650+r*46,dy=y-14-CC.y,cut=Math.abs(dy)<CC.r+16?Math.sqrt((CC.r+16)**2-dy*dy):y<3850?34:0;for(const[c,x]of rowsOut(1862,2655,CC.x-cut,CC.x+cut,80).entries()){const k=(r*3+c)%3;
 prop({x,y,w:104,h:88,down:10,key:'corn'+k,paint(g){const R=seeded(k*77+5);gOval(g,4,3,46,7,'rgba(10,0,25,.22)');for(let i=0;i<6;i++){const a=-42+i*16+R()*6,h=62+R()*18,c1=R()<.4?'#8fa03a':'#c9a63c',b=R()*4;line(g,[[a,b],[a+2,-h]],OUT,6);line(g,[[a,b],[a+2,-h]],c1,3.2);
  for(let j=0;j<4;j++){const s=j%2?1:-1,q=-12-j*13;g.beginPath();g.moveTo(a,q);g.quadraticCurveTo(a+s*10,q-15,a+s*19,q-3);g.quadraticCurveTo(a+s*9,q-7,a,q+4);g.closePath();gInk(g,j%3?c1:lighter(c1,.18),1.5);}
  if(i%2){g.beginPath();g.ellipse(a+7,-34,4.6,9,.3,0,6.283);gInk(g,'#ffcf3b',1.8);}for(const s of[-1,0,1])line(g,[[a+2,-h],[a+2+s*6,-h-8]],'#e3c46a',2);}}});}}
trail([[2250,3505],[2250,3640],[2250,3764]],46,'#c9b062','#8a7430');
sight(CC.x,CC.y,110,'The Crop Circle','It looks like somebody. Try your map.');
thing({x:CC.x,y:CC.y+20,r:80,verb:'Look',title:'Crop circle',text:['One big eye. A crown. A very proud smile. Somebody in the sky does portraits.','The corn is bent, not broken. Very neat work. Whoever did this got a gold star in art.'],act(){glowT=5;}});
let glowT=0;
live({x:CC.x,y:CC.y,w:400,h:400,z:'glow',update(dt){glowT-=dt;},draw(g){const a=glowT>0?Math.min(1,glowT)*.8:night()?.35+.2*Math.sin(T*1.5):0;if(a<=0)return;g.globalAlpha=a;glordMark(g,CC.x,CC.y,CC.r,'#c9a8ff',7);}});
// the corn rustles when Eli walks in it. Then something ELSE rustles
const inCorn=(x,y)=>x>1850&&x<2650&&y>3600&&y<4290&&Math.hypot(x-CC.x,y-CC.y)>CC.r+20&&!(Math.abs(x-CC.x)<40&&y<3800);
let hum={x:0,y:0,on:0,cool:6,t:0},lastWalk=0;
live({x:2250,y:3950,w:800,h:700,z:'over',update(dt){const mv=P.walk!==lastWalk;lastWalk=P.walk;if(!inCorn(P.x,P.y)){hum.on=0;return;}
  hum.t-=dt;if(mv&&hum.t<0){hum.t=.22;for(let i=0;i<2;i++)parts.push({x:P.x+(Math.random()-.5)*36,y:P.y-26,vx:(Math.random()-.5)*70,vy:-50,t:.6,col:'#d9bd62',r:3});if(Math.random()<.16)float(P.x+20,P.y-50,'rustle','#f0dc9a',1.1);}
  hum.cool-=dt;if(hum.on<=0&&hum.cool<0){const s=P.x>2250?-1:1;hum.x=P.x+s*230;hum.y=P.y+20;hum.on=5;float(hum.x,hum.y-60,'rustle rustle','#c9a8ff',2);}
  if(hum.on>0){hum.on-=dt;if(!mv){}else{const a=Math.atan2(P.y-hum.y,P.x-hum.x);if(Math.hypot(P.x-hum.x,P.y-hum.y)>90){hum.x+=Math.cos(a)*90*dt;hum.y+=Math.sin(a)*90*dt;}}if(hum.on<=0){hum.cool=14;float(hum.x,hum.y-50,'...bok?','#fff',2.4);}}},
 draw(g){if(hum.on<=0||!inCorn(hum.x,hum.y))return;for(let i=0;i<5;i++){const x=hum.x-24+i*12,w=Math.sin(T*22+i)*6;line(g,[[x,hum.y],[x+w,hum.y-74]],OUT,7);line(g,[[x,hum.y],[x+w,hum.y-74]],'#e0c25a',4);}for(const s of[-1,1])circle(hum.x+s*7,hum.y-32,4.5,'#fff27a'),circle(hum.x+s*7,hum.y-32,1.8,OUT);}});
think(2000,3960,110,'The corn is walking. No. Yes. No.');

// the wheat, with a path stamped through it
const wpath=y=>3060+Math.sin((y-3600)/110)*110;
field(2770,3620,640,590,'#cfa63f');keepClear(2760,3600,660,620);
trail([[wpath(3500),3510],[wpath(3580),3580],[wpath(3680),3680],[wpath(3780),3780],[wpath(3880),3880],[wpath(3980),3980],[wpath(4080),4080],[wpath(4190),4190],[3050,4290]],40,'#b8903a','#a57c2c');
for(let r=0;r<20;r++){const y=3645+r*29;for(const[c,x]of rowsOut(2800,3400,wpath(y-8)-26,wpath(y-8)+26,80).entries()){const k=(r+c)%3;
 prop({x,y,w:96,h:46,down:8,near:true,key:'wheat'+k,paint(g){const R=seeded(k*31+9);g.fillStyle='rgba(120,80,20,.35)';rr(g,-44,-14,88,18,8);g.fill();for(let i=0;i<22;i++){const a=-43+i*4+R()*3,h=24+R()*12;line(g,[[a,2],[a+3,-h]],i%3?'#d9ac3e':'#b98a2c',2.6);g.beginPath();g.ellipse(a+4,-h-3,2.6,6,.3,0,6.283);g.fillStyle=i%2?'#f5d673':'#e8bf50';g.fill();g.lineWidth=.8;g.strokeStyle='rgba(90,50,10,.6)';g.stroke();}}});}}
think(3060,3560,90,'Big footprints. Going IN. Not out.');

// scarecrows
function scare(g,pose,shirt){const A=[[[-34,-52],[34,-52]],[[-34,-52],[30,-84]],[[-22,-30],[40,-56]],[[-18,-28],[14,-66]],[[-36,-78],[36,-78]],[[-26,-26],[26,-26]],[[-34,-64],[-30,-46]]][pose],tilt=[0,.18,0,-.2,0,.35,-.1][pose];
 gShadow(g,6,2,22,7);box(g,-3,-30,6,32,1,'#8a5a32',2);
 for(const[i,h]of A.entries()){inkLine(g,[[i?9:-9,-54],h],shirt,8);for(const k of[-4,0,4])line(g,[h,[h[0]+(h[0]>0?9:-9),h[1]+k]],'#e8c860',2.4);}
 poly(g,[[-15,-60],[15,-60],[17,-24],[10,-28],[4,-22],[-4,-28],[-11,-22],[-17,-26]],shirt,2.6);box(g,2,-44,10,10,1,'#ffcf3b',1.6);
 g.save();g.translate(0,-62);g.rotate(tilt);dot(g,0,-12,15,14,'#e3cf9a',2.6);for(const s of[-1,1]){line(g,[[s*6-3,-17],[s*6+3,-11]],OUT,2.4);line(g,[[s*6+3,-17],[s*6-3,-11]],OUT,2.4);}g.strokeStyle=OUT;g.lineWidth=2;g.beginPath();g.arc(0,-8,7,.2,2.94);g.stroke();for(const k of[-4,0,4])line(g,[[k,-3.5],[k,.5]],OUT,1.4);
 dot(g,0,-23,23,6,'#8a5a32',2.4);poly(g,[[-12,-24],[-7,-44],[6,-46],[12,-24]],'#a8743f',2.4);line(g,[[-11,-27],[11,-27]],'#c0504d',4);g.restore();}
for(const[x,y,p,c]of[[2560,3575,0,'#c0504d'],[1760,4400,1,'#5fa84a'],[4400,3085,2,'#8064a2'],[560,3075,5,'#d38b3a']])prop({x,y,w:110,h:120,r:9,paint(g){scare(g,p,c);}});
critters('crow',1760,4430,60,4);
// Scarecrow Number Five changes when you turn your back
const S5={x:2860,y:4290,w:120,h:150,pose:0,t:0,away:0};
S5.update=dt=>{const dx=S5.x-P.x,dy=S5.y-P.y,d=Math.hypot(dx,dy)||1,look=(dx*P.face.x+dy*P.face.y)/d,vw=W/zoom,vh=H/zoom,off=S5.x<camX-70||S5.x>camX+vw+70||S5.y<camY-30||S5.y>camY+vh+120;
 S5.away=look<-.15||off?S5.away+dt:0;S5.t-=dt;
 if(S5.away>.45&&S5.t<0){S5.t=1.6;S5.away=0;S5.pose=(S5.pose+1+Math.floor(Math.random()*5))%7;
  if(d>150&&d<1100){const go=off?300:55,a=Math.atan2(-dy,-dx),n={x:clamp(S5.x+Math.cos(a)*Math.min(go,d-120),2740,3400),y:clamp(S5.y+Math.sin(a)*Math.min(go,d-120),3640,4340)};S5.x=n.x;S5.y=n.y;}
  S5.thing.x=S5.x;S5.thing.y=S5.y+14;}};
S5.draw=g=>{g.translate(S5.x,S5.y);scare(g,S5.pose,'#4f81bd');};live(S5);
S5.thing=thing({x:2860,y:4304,r:62,up:130,verb:'Poke',title:'Scarecrow Number Five',text:['Just straw. You turn around for ONE second and...','Did it wave? It waved. It is not waving now. It was waving.','There is a tag on the shirt: HELLO MY NAME IS and then nothing.'],act(){float(S5.x,S5.y-120,['...','(straw noises)','boo?'][Math.floor(T)%3],'#e8c860',1.6);}});
sight(2860,4330,100,'Scarecrow Number Five','The farm only owns four.');

// the plowed field where something came down
field(1830,4410,800,230,'#7a5230',furrows(1830,4410,800,230,30,'rgba(50,28,12,.45)',11));
paint('floor',1830,4400,760,240,g=>{line(g,[[1880,4450],[2050,4470],[2230,4500],[2400,4530]],'#4e3018',58);line(g,[[1880,4450],[2050,4470],[2230,4500],[2400,4530]],'#3a2412',34);const R=seeded(9);for(let i=0;i<40;i++){const k=R();dot(g,1890+k*510,4452+k*78+(R()<.5?-36:36)+R()*8,8+R()*9,6+R()*5,'#8f6238',1.6);}dot(g,2420,4540,130,44,'#3a2412');});
let ufo=0;
prop({x:2430,y:4570,w:270,h:150,box:[-92,-50,184,50],paint(g){gShadow(g,14,-8,120,26);g.save();g.translate(0,-48);g.rotate(-.13);dot(g,0,6,118,34,'#7d8598',3.4);dot(g,0,-4,116,31,'#c9cdd6',3);for(let i=0;i<16;i++){const a=i*.3927;line(g,[[Math.cos(a)*44,-8+Math.sin(a)*12],[Math.cos(a)*108,-4+Math.sin(a)*28]],'rgba(60,65,85,.4)',2);}g.beginPath();g.ellipse(0,-12,46,40,0,3.1416,0);g.quadraticCurveTo(0,8,-46,-12);g.closePath();gInk(g,'#dfe6ee',3);dot(g,-16,-32,12,8,'rgba(255,255,255,.8)');box(g,-9,-58,18,9,2,'#8d95a8',2.2);g.restore();
 box(g,34,-34,74,22,2,'#fff6dc',2);gText(g,'PROPERTY OF',71,-24,8,'#2a1a10','900 ');gText(g,'BOB (FARMER)',71,-15,8,'#2a1a10','900 ');}});
live({x:2430,y:4510,w:280,h:180,sortY:4571,update(dt){ufo-=dt;},draw(g){const on=ufo>0||night();g.translate(2430,4522);g.rotate(-.13);for(let i=0;i<9;i++){const a=.25+i*.33,l=on&&(i+Math.floor(T*6))%3===0;dot(g,Math.cos(a)*100,6+Math.sin(a)*26,5.5,5,l?['#7dff9b','#ffcf3b','#ff6b8b'][i%3]:'#5a6072',1.8);}}});
live({x:2430,y:4510,w:280,h:200,z:'glow',draw(){if(ufo<=0&&!night())return;for(let i=0;i<9;i++)if((i+Math.floor(T*6))%3===0){const a=.25+i*.33;ctx.globalAlpha=.4;circle(2430+Math.cos(a)*100,4528+Math.sin(a)*22-Math.cos(a)*13,12,['#7dff9b','#ffcf3b','#ff6b8b'][i%3]);}ctx.globalAlpha=1;}});
light(2430,4520,140,.5,'#7dff9b');
sight(2430,4595,105,'The Crashed Grain Bin Lid','It is a lid. It fell off a grain bin. The end.');
thing({x:2430,y:4590,r:88,up:90,verb:'Knock',title:'Grain bin lid',text:['Bong. It is just a lid. Lids do not have blinky lights. Do not think about it.','A small voice says: WE ARE A LID.','You knock three times. It knocks FOUR times. You decide lids are great and walk away fast.'],act(){ufo=4;float(2430,4470,'BONGGG','#7dff9b',1.6);}});

// the dining car
const CAR=room({x:2890,y:4390,w:400,h:150,up:44,doors:[{side:'s',at:60,w:58},{side:'s',at:282,w:58}],wallCol:'#c9cdd6',floorCol:'#e8e2d4',plain:true,
 floor(g){for(let a=0;a<17;a++)for(let b=0;b<5;b++)if((a+b)%2){g.fillStyle='#4a4758';g.fillRect(2908+a*22,4434+b*20,22,20);}
  box(g,2920,4442,250,22,4,'#e84a4a');box(g,2920,4438,250,12,4,'#fff',2);for(let i=0;i<5;i++)dot(g,2945+i*50,4478,10,7,'#e84a4a',2.2);for(let i=0;i<4;i++){const x=2950+i*56;dot(g,x,4443,11,6,'#fff',1.6);dot(g,x,4440,7,4,['#e0a347','#c0504d','#e0a347','#ffcf3b'][i],1.4);}},
 roof(g){const x=2890,w=400,y=4346,yB=4540;g.fillStyle='rgba(10,0,25,.3)';g.fillRect(x+6,yB,w,8);box(g,x-6,y+6,w+12,110,26,'#8d95a8',3.4);g.fillStyle='rgba(255,255,255,.35)';rr(g,x+10,y+18,w-20,16,8);g.fill();for(let a=x+40;a<x+w-20;a+=50)line(g,[[a,y+10],[a,y+110]],'rgba(20,5,40,.2)',2);for(let i=0;i<3;i++)box(g,x+80+i*110,y+50,44,18,5,'#c9cdd6',2);
  box(g,x,yB-88,w,88,8,'#c9cdd6',3.4);g.fillStyle='#e84a4a';g.fillRect(x+2,yB-26,w-4,14);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+4,yB-84,w-8,7);for(const a of[14,130,180,230,352])box(g,x+a,yB-68,a>300?34:38,32,5,'#ffe08a',2.6);
  for(const a of[60,282]){g.fillStyle='#1c1230';g.fillRect(x+a,yB-70,58,70);g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x+a,yB-70,58,70);}
  box(g,x+126,yB-120,148,34,8,'#2a1a30',3);gText(g,'DINING CAR',x+200,yB-96,20,'#ff9ad1','900 ');}});
paint('floor',2800,4560,600,60,g=>{for(let x=2820;x<3390;x+=26)box(g,x,4566,10,34,1,'#7a5233',1.8);for(const y of[4573,4591])line(g,[[2815,y],[3392,y]],OUT,6),line(g,[[2815,y],[3392,y]],'#c9cdd6',3);});
wall(2920,4438,250,28,'rail');light(3090,4530,210,.7,'#ff9ad1');light(3090,4470,190,.6,'#ffd66b');
sight(3090,4570,110,'The Dining Car','It has not moved since 1961. Neither has the meatloaf.');
let jive=0;
live({x:3240,y:4468,w:70,h:90,sortY:4490,update(dt){jive-=dt;if(jive>0&&Math.random()<dt*5)float(3215+Math.random()*50,4430,'♪',['#ff9ad1','#7fd8ff','#ffcf3b'][Math.floor(Math.random()*3)],1.4);},draw(g){const b=jive>0?Math.abs(Math.sin(T*9))*3:0;g.translate(3240,4490-b);box(g,-20,-52,40,54,18,'#a8743f',3);box(g,-13,-44,26,18,8,jive>0?['#ff6b8b','#4fc1ff','#7dff9b'][Math.floor(T*6)%3]:'#ffcf3b',2);for(let i=0;i<4;i++)line(g,[[-11,-20+i*5],[11,-20+i*5]],'#ffe08a',2);}});
solid(3240,4482,18);
thing({x:3240,y:4500,r:46,up:70,verb:'Play',title:'Jukebox',text:['It plays My Truck Is a Good Truck. It is a good song about a truck.','It plays Meatloaf Monday. The meatloaf hums along.'],act(){jive=6;}});
thing({x:3000,y:4498,r:58,verb:'Taste',title:'The counter',text:['Four plates of cold breakfast. The waffle is so stale it rings like a bell.','The meatloaf has a parking ticket.','Somebody ate the good parts and left a note: SORRY. D.']});

// the fishing dock
paint('water',3410,4090,130,130,g=>{for(let i=0;i<5;i++)box(g,3420+i*21,4122,21,66,1,i%2?'#a8743f':'#b9824a',2);for(const[a,b]of[[3426,4120],[3522,4120],[3426,4190],[3522,4190]])box(g,a-5,b-12,10,20,3,'#7a4f2e',2);});
let bob=0;live({x:3530,y:4130,w:160,h:120,sortY:4158,update(dt){bob-=dt;},draw(g){line(g,[[3498,4152],[3530,4106]],OUT,5);line(g,[[3498,4152],[3530,4106]],'#c9965a',2.6);const y=4146+Math.sin(T*2.4)*2+(bob>0?Math.sin(T*26)*5:0);line(g,[[3530,4106],[3560,y]],'rgba(255,255,255,.8)',1.4);dot(g,3560,y,6,6,'#e84a4a',2);circle(3560,y-2,2.4,'#fff');box(g,3470,4164,22,18,3,'#4f81bd',2);}});
thing({x:3478,y:4156,r:64,verb:'Fish',title:'You caught something!',text:['A boot.','The other boot! A matching pair!','A fish. The fish is wearing a tiny boot. You put it back and never speak of it.','A rubber duck. It looks proud of you.'],act(){bob=1.2;float(3560,4120,'SPLOOSH','#9fe0ff',1.4);}});
critters('frog',3455,4230,40,4);

/* ================================================================
   THE MOONLIGHT DRIVE-IN AND THE LAVENDER (southeast)
   ================================================================ */
area('Moonlight Drive-In',3690,3560,1000,830);
field(3740,3790,900,570,'#9a8f7e',g=>{const R=seeded(55);for(let i=0;i<700;i++){g.fillStyle=R()<.5?'rgba(255,255,255,.2)':'rgba(40,30,30,.2)';g.fillRect(3750+R()*880,3800+R()*550,3,3);}for(const y of[3985,4120])for(let x=3830;x<4600;x+=92){dot(g,x,y+90,40,7,'rgba(90,75,60,.35)');}
 for(let i=0;i<20;i++)dot(g,3770+R()*840,3850+R()*480,4,3,'#fff8dc',1.2);});
trail([[3790,3505],[3790,3640],[3800,3800]],54,'#9a8f7e','#7d725f');
prop({x:3870,y:3590,w:200,h:130,box:[-80,-14,160,16],paint(g){gShadow(g,8,1,84,10);for(const s of[-1,1])box(g,s*66-5,-60,10,62,1,'#8d95a8',2.4);box(g,-92,-116,184,72,8,'#2a2f6b',3);dot(g,-68,-94,13,13,'#ffe7a0',2);dot(g,-63,-98,11,11,'#2a2f6b');gText(g,'MOONLIGHT',10,-90,19,'#ffe7a0','900 ');box(g,-78,-80,156,30,3,'#fff',2);gText(g,'MELON MAN 3',0,-59,16,'#2a1a10','900 ');}});
const SC={x:4190,y:3830,w:400,h:206};   // the movie screen
const screen=prop({x:SC.x,y:SC.y,w:450,h:285,box:[[-190,-22,380,24]],paint(g){gShadow(g,20,-2,210,20);for(const a of[-160,-55,55,160])box(g,a-7,-80,14,82,1,'#8d95a8',2.6);line(g,[[-160,-10],[-55,-70]],'#8d95a8',5);line(g,[[160,-10],[55,-70]],'#8d95a8',5);box(g,-216,-280,432,226,6,'#4a4758',3.5);g.fillStyle='#fffbe8';g.fillRect(-200,-270,400,206);}});
let reel=0,reelT=0;
function film(g){ // everything on the screen is drawn in a 400 x 206 box
 const t=reelT;g.beginPath();g.rect(0,0,400,206);g.clip();
 if(t<3){g.fillStyle='#d8cfb8';g.fillRect(0,0,400,206);g.fillStyle='rgba(40,30,40,.25)';g.beginPath();g.moveTo(200,103);g.arc(200,103,240,-1.57,-1.57+(t%1)*6.283);g.fill();for(const r of[80,66]){g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.arc(200,103,r,0,6.283);g.stroke();}gText(g,String(3-Math.floor(t)),200,133,86,OUT,'900 ');}
 else if(reel===0){ // the giant melon rolls through town
  g.fillStyle='#8fd0ea';g.fillRect(0,0,400,206);g.fillStyle='#7fb84a';g.fillRect(0,150,400,56);for(let i=0;i<7;i++){const x=((i*80-t*70)%560+560)%560-80;box(g,x,100+(i%3)*8,50,54,2,['#f2d9d0','#e8a94a','#9fc4e8'][i%3],2);poly(g,[[x-6,102+(i%3)*8],[x+25,78+(i%3)*8],[x+56,102+(i%3)*8]],'#c0504d',2);}
  g.save();g.translate(120,128+Math.abs(Math.sin(t*5))*-10);g.rotate(t*3);dot(g,0,0,52,52,'#c4e67a',3);for(const a of[0,1,2]){g.rotate(1.05);line(g,[[0,-50],[0,50]],'#94c24e',4);}for(const s of[-1,1]){dot(g,s*17,-8,10,12,'#fff',2);circleG(g,s*17+3,-6);line(g,[[s*28,-26],[s*8,-18]],OUT,4);}g.restore();
  for(let i=0;i<4;i++){const x=230+i*42+Math.sin(t*2+i)*8,y=170-Math.abs(Math.sin(t*9+i))*12;dot(g,x,y-14,6,6,'#f6c9a0',2);box(g,x-6,y-9,12,14,3,FCOL[i],2);for(const s of[-1,1])line(g,[[x+s*5,y-6],[x+s*13,y-18]],'#f6c9a0',3);}
  if(t<7)box(g,60,12,280,40,4,'#fff6dc',2.5),gText(g,'MELON MAN 3: HE ROLLS',200,38,19,'#c0504d','900 ');}
 else if(reel===1){ // dancing snacks
  g.fillStyle='#6b2f6b';g.fillRect(0,0,400,206);for(let i=0;i<10;i++){g.fillStyle='rgba(255,207,59,.16)';g.beginPath();g.moveTo(200,120);g.arc(200,120,300,i*.6283+t*.4,i*.6283+t*.4+.3);g.fill();}gText(g,'LET US GO EAT SNACKS',200,38,22,'#ffe7a0','900 ');
  for(let i=0;i<4;i++){const x=70+i*87,y=170-Math.abs(Math.sin(t*4+i*1.6))*18,k=Math.sin(t*4+i)*.15;g.save();g.translate(x,y);g.rotate(k);if(i%2){box(g,-20,-62,40,62,4,'#e84a4a',2.6);g.fillStyle='#fff';for(const a of[-10,6])g.fillRect(a,-60,7,58);for(let j=0;j<5;j++)dot(g,-16+j*8,-66,8,7,'#fff8dc',1.8);}else{box(g,-17,-58,34,58,5,i?'#4fc1ff':'#7dff9b',2.6);box(g,-20,-64,40,8,3,'#fff',2.2);line(g,[[4,-64],[8,-86]],'#e84a4a',4);}for(const s of[-1,1]){dot(g,s*7,-34,5,6,'#fff',1.8);circleG(g,s*7,-33);line(g,[[s*18,-30],[s*32,-44+Math.sin(t*8)*8]],OUT,4);line(g,[[s*8,0],[s*10,14]],OUT,4);}g.restore();}}
 else{ // a very slow western with cows
  g.fillStyle='#f0a85a';g.fillRect(0,0,400,206);dot(g,300,96,42,42,'#ffe08a');g.fillStyle='#a85a3a';g.fillRect(0,130,400,76);for(const x of[40,360]){box(g,x-7,80,14,64,7,'#4f8f4a',2.4);inkLine(g,[[x-22,96],[x-22,112],[x,112]],'#4f8f4a',7);}
  for(const s of[-1,1]){g.save();g.translate(200+s*90,160);g.scale(-s,1);box(g,-28,-34,56,28,10,'#fff8ea',2.6);for(const a of[-22,-10,8,20])box(g,a-3,-8,7,18,1,'#fff8ea',2);dot(g,-8,-22,9,7,'#4a3f55');dot(g,34,-34,12,13,'#fff8ea',2.4);dot(g,37,-27,9,6,'#ffb0c0',2);circleG(g,34,-37);dot(g,33,-46,18,4,'#8a5a32',2);box(g,25,-60,17,14,3,'#8a5a32',2);g.restore();}
  box(g,70,12,260,34,4,'#fff6dc',2.5);gText(g,Math.floor(t/4)%2?'"Moo," she said.':'THIS PASTURE AINT BIG ENOUGH',200,34,Math.floor(t/4)%2?17:14,'#2a1a10','900 ');}
 g.fillStyle='rgba(40,30,20,.18)';const f=Math.floor(T*12);for(let i=0;i<3;i++)g.fillRect((f*97+i*171)%400,0,1.5,206);
}
const showFilm=(g,a)=>{g.globalAlpha=a;g.translate(SC.x-200,SC.y-270);film(g);};
live({x:SC.x,y:SC.y-165,w:420,h:220,sortY:SC.y+1,update(dt){reelT+=dt;if(reelT>17){reelT=0;reel=(reel+1)%3;}},draw(g){showFilm(g,screen.al??1);}});
live({x:SC.x,y:SC.y-165,w:420,h:220,z:'glow',draw(g){if(night())showFilm(g,.75*(screen.al??1));}});
light(4190,3840,330,.65,'#bcd4ff');light(4190,3650,240,.8,'#bcd4ff');
sight(4190,3990,150,'The Moonlight Drive-In','The movie is still playing. Sit anywhere.');
CARS.push([3850,3990,36,74,'#d9534f'],[3960,4000,36,74,'#4f81bd'],[4390,3992,36,74,'#5cb85c'],[4500,4000,36,74,'#f0ad4e'],[3900,4130,36,74,'#9b59b6'],[4440,4136,36,74,'#e8e8e8']);
const speaker=(x,y)=>prop({x,y,w:30,h:50,r:6,key:'speaker',paint(g){gShadow(g,3,1,9,4);box(g,-2.5,-34,5,36,1,'#8d95a8',1.8);for(const s of[-1,1])box(g,s*7-5,-44,10,15,3,'#c9cdd6',2);}});
speaker(3925,4040);speaker(4470,4040);speaker(4060,4040);speaker(4330,4040);speaker(3970,4180);
// the slime family came for the movie and brought a picnic
paint('floor',4080,3880,220,130,g=>{for(let a=0;a<8;a++)for(let b=0;b<4;b++){g.fillStyle=(a+b)%2?'#fff6e2':'#e84a4a';g.fillRect(4100+a*22,3900+b*20,22,20);}g.lineWidth=2.5;g.strokeStyle=OUT;g.strokeRect(4100,3900,176,80);box(g,4170,3926,34,20,4,'#c08a52',2.4);dot(g,4225,3950,11,7,'#fff',1.8);poly(g,[[4218,3950],[4232,3946],[4228,3954]],'#ff8fa6',1.4);dot(g,4140,3920,10,6,'#fff',1.8);dot(g,4140,3918,6,4,'#c4e67a',1.4);});
let hey=0;
live({x:4190,y:3930,w:260,h:150,sortY:3962,update(dt){hey=Math.max(0,hey-dt);},draw(g){for(const[x,y,r,c,o]of[[4118,3956,22,'#7fd85a',0],[4262,3952,19,'#8fc4ff',2],[4166,3970,11,'#ffd66b',4],[4200,3972,10,'#ff9ad1',5],[4232,3976,8,'#c9a8ff',6]]){g.save();g.translate(x,y-Math.abs(Math.sin(hey*8+o))*hey*8);slime(g,r,c,o);if(o===0){dot(g,0,-r*.72,13,3.6,'#8a5a32',1.8);box(g,-7,-r*.72-10,14,10,3,'#8a5a32',1.8);}if(o===2)poly(g,[[-8,-18],[0,-13],[8,-18],[8,-10],[0,-13],[-8,-10]],'#ff6b8b',1.6);g.restore();}}});
wall(4104,3940,28,18,'rail');
thing({x:4190,y:3985,r:78,up:70,verb:'Say hi',title:'The slime family',text:['They squish over to make room. The little one offers you half a sandwich. It is wet. You say thank you.','Dad slime shushes you. This is the good part.','The smallest slime asks if you are a monster. You say you do not think so.'],act(){hey=1.4;float(4166,3930,'blorp!','#ffd66b',1.4);float(4235,3938,'bip!','#c9a8ff',1.8);}});
// the snack bar, where the projector lives
room({x:4090,y:4215,w:200,h:135,up:30,sign:'SNACK BAR',doors:[{side:'s',at:68,w:62}],wallCol:'#e9dff2',roofCol:'#8064a2',floorCol:'#c9b8a0',
 floor(g){box(g,4112,4262,56,34,3,'#e84a4a',2.6);for(let i=0;i<3;i++)box(g,4118+i*17,4250,12,18,2,['#4fc1ff','#ffcf3b','#7dff9b'][i],1.8);box(g,4212,4268,52,26,3,'#6f7787',2.6);box(g,4218,4246,34,24,4,'#4a4758',2.4);for(const a of[4224,4246])dot(g,a,4240,10,10,'#c9cdd6',2);poly(g,[[4229,4246],[4241,4246],[4250,4234],[4220,4234]],'#bcd4ff',1.6);}});
wall(4110,4262,60,34,'rail');wall(4212,4262,54,32,'rail');light(4190,4355,120,.6,'#ffd66b');
thing({x:4222,y:4306,r:48,verb:'Next reel',title:'The projector',text:['Clack clack whirr. New movie! Go look at the big screen.'],act(){reel=(reel+1)%3;reelT=0;float(4235,4240,'clack clack whirr','#bcd4ff',1.8);}});
prop({x:4590,y:4230,w:80,h:90,r:22,paint(g){gShadow(g,8,2,32,9);for(let i=0;i<4;i++)dot(g,-2+i%2*4,-6-i*13,24-i*2,10,'#5a4a68',2.6);box(g,-13,-66,26,16,3,'#fffbe6',2);gText(g,'KNITTING',0,-55,5,OUT,'900 ');dot(g,16,-50,8,8,'#ff9ad1',2);line(g,[[12,-58],[26,-40]],'#c9cdd6',2.4);}});

// the lavender
field(3740,4430,880,210,'#6f7a45',g=>{const R=seeded(29);for(let r=0;r<6;r++){const y=4462+r*31;dot(g,4180,y+8,425,5,'rgba(30,20,40,.18)');for(let x=3760;x<4602;x+=15){const h=13+R()*7,c=['#9a6bd6','#b58ae8','#8557c4'][Math.floor(R()*3)];for(const s of[-5,0,5]){line(g,[[x+s*.4,y+5],[x+s,y-h*.6]],'#5f8a45',2);line(g,[[x+s,y-h*.6],[x+s*1.2,y-h-4]],c,4.4);}}}});
critters('butterfly',4150,4540,200,9);
board(3745,4400,['PICK YOUR OWN','SLEEPY SMELL']);
thing({x:3745,y:4425,r:56,verb:'Smell',title:'Lavender',text:['You take a big sniff. Your shoulders go down. Your knees go... zzz. Hey! Wake up!'],act(){for(let i=0;i<3;i++)setTimeout(()=>float(P.x+i*10,P.y-40-i*8,'z','#d9c2ff',2),i*350);}});

/* ================================================================
   ALL AROUND: bales, power poles, trees, critters, wind and monsters
   ================================================================ */
for(const[x,y,k]of[[2060,3560],[1720,3580],[1700,3650],[2480,4365,1],[3340,3580],[2720,3580,1],[3280,3330],[3180,3350,1],[2420,3330],[2350,3360],[2200,3200],[620,3180],[700,3240],[780,3330],[880,3230],[3350,3110],[1330,3110],[4430,2990,1],[1620,2850,1],[3680,3180],[2130,3130,1],[1700,4560],[1690,3900]])bale(x,y,k);
// old power poles along the road
const wpole=(x)=>prop({x,y:3378,w:80,h:170,r:7,key:'wpole',paint(g){gShadow(g,5,1,12,5);box(g,-4.5,-164,9,166,2,'#7a5233',2.4);box(g,-34,-152,68,8,2,'#8a5a32',2.2);for(const a of[-28,28])box(g,a-3,-160,6,9,2,'#bfe3ee',1.6);}});
const poles=[640,960,1290,1960,2190,2490,2860,3180,3440,3720,4040,4380].map(x=>(wpole(x),x));
for(let i=1;i<poles.length;i++){const a=poles[i-1],b=poles[i];if(b-a>420)continue;live({x:(a+b)/2,y:3235,w:b-a+60,h:80,z:'over',draw(g){g.strokeStyle='rgba(26,13,43,.75)';g.lineWidth=1.6;g.beginPath();for(const s of[-28,28]){g.moveTo(a+s,3219);g.quadraticCurveTo((a+b)/2+s,3252+Math.sin(T+a)*2,b+s,3219);}g.stroke();}});}
critters('crow',2330,3300,70,6);critters('crow',3000,3560,60,4);critters('pigeon',1000,3900,90,7);critters('bunny',1300,3080,70,4);critters('bunny',3300,3250,60,3);critters('bunny',700,3280,60,3);
critters('butterfly',500,2790,260,9);critters('butterfly',4300,2880,200,6);critters('firefly',3150,2760,260,16);critters('firefly',2250,3950,300,18);critters('firefly',3950,3050,200,12);critters('firefly',4150,4530,260,14);critters('firefly',1100,2760,200,12);critters('frog',3440,2880,50,3);critters('frog',3680,3260,40,3);
think(1495,2700,80,'Smells like hay. And adventure. And pig.');
// tree lines between the fields
const G=(x,y,w,h,n,k)=>grove({x,y,w,h,n,kinds:k||['autumn','autumn','leafy'],size:[27,37],gap:8});
G(150,2430,1250,90,20);G(1600,2430,1900,50,16);G(3650,2430,1050,60,16);G(150,2560,40,560,9);G(3620,2480,300,140,7);
G(1560,2430,80,560,5);G(4650,2560,110,720,12);G(3400,3110,90,250,4);G(3650,3120,210,230,7);G(830,3120,300,230,6);G(1220,3130,210,210,6);
G(160,3560,60,1060,13,['autumn','dead','leafy']);G(1650,3560,160,700,14);G(1660,4360,140,270,6);G(3420,3560,80,560,7);G(3630,3560,90,830,12);G(3420,4240,90,180,3);G(4650,3560,110,1050,16,['autumn','dead','leafy']);G(2650,4600,220,60,4);G(3650,4590,80,60,2);G(240,4640,1500,40,18,['autumn','leafy']);G(1900,3160,280,190,4);G(3420,4600,80,80,2);G(1830,4655,1500,35,16);
// long lazy gusts of wind and a few leaves
live({x:2400,y:3600,w:4700,h:2350,z:'over',draw(g){const vw=W/zoom,vh=H/zoom;g.lineCap='round';g.lineWidth=2.4;for(let i=0;i<4;i++){const c=T*.16+i*.27,p=c%1,n=Math.floor(c),x=camX+p*(vw+500)-330,y=camY+((n*.37+i*.29)%1)*vh;if(y<2460)continue;g.strokeStyle='rgba(255,250,225,'+.34*Math.sin(p*3.1416)+')';g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+70,y-14,x+120,y+14,x+190,y);g.quadraticCurveTo(x+228,y-12,x+214,y-24);g.quadraticCurveTo(x+200,y-28,x+202,y-16);g.stroke();
  const lx=x+110+Math.sin(T*3+i)*20,ly=y+26+Math.sin(T*2+i*2)*18;g.save();g.translate(lx,ly);g.rotate(T*3+i);oval(0,0,5,3,['#e0702e','#d9432f','#f0b53a','#e8a92f'][i]);g.restore();}}});

SPAWNS.push(['sham',1000,3090],['sham',1050,3130],            // apple thieves
 ['crit',3290,3180],['crit',3330,3200],                        // behind the pasture
 ['sham',2850,3450],['sham',2910,3470],                        // strolling down County Road
 ['crit',1930,4130],['crit',1960,4160],['crit',2570,4180],     // in the corn
 ['sham',1610,4410],['sham',1640,4450],['armor',430,4430],     // too early for the fair
 ['sham',2390,4490],['sham',2430,4475],                        // looking for the pilot
 ['spit',3790,3290],                                           // guarding the melons
 ['spit',3810,4330],['sham',4600,4395],['crit',4520,4570],['crit',4560,4590]);
})();

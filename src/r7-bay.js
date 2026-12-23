/* ================================================================
   BARNACLE BAY: where the creek runs out to the sea, all along the south.
   west      Sandpiper Lane (five cottages), the big beach, the tide pools
   middle    the boardwalk, its five shops, the carousel, the long pier
   east      the harbor, two houseboats, the ferry, Barnacle Light
   far east  the overlook, and Route 9's broken bridge
   The people here know each other. Look in the cottages, then at the
   overlook and the lighthouse, and see if you can work out Walt and Dot.
   ================================================================ */
(()=>{
const {sin,cos,hypot,abs,min,max,PI,floor,random}=Math;
/* ---------- small drawing helpers (g = where to draw) ---------- */
const line=(g,pts,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();};
const box=(g,x,y,w,h,r,col,lw)=>{rr(g,x,y,w,h,r);gInk(g,col,lw||2.4);};
const dot=(g,x,y,rx,ry,col,lw)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.283);lw?gInk(g,col,lw):(g.fillStyle=col,g.fill());};
const poly=(g,pts,col,lw)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();lw?gInk(g,col,lw):(g.fillStyle=col,g.fill());};
const C5=['#e84a4a','#ffcf3b','#4fc1ff','#7ed957','#ff9ad1'];
const read=(x,y,title,text,o)=>thing({x,y,title,text,verb:'Look',...o});

/* ================================================================
   THE SEA. shore(x) is how far south the land goes at x.
   DRY lists the piers, rocks and islands that stick out of the water.
   ================================================================ */
const COAST=[[-100,5900],[600,6120],[1400,6300],[2400,6250],[3200,6310],[3570,6200],[4200,6150],[4800,5900],[5400,5640],[6000,5510],[6600,5480],[7000,5320],[7600,5220],[8400,5180],[9700,5200]];
function shore(x){let i=1;while(i<COAST.length-1&&COAST[i][0]<x)i++;const[a,b]=COAST[i-1],[c,d]=COAST[i],t=clamp((x-a)/(c-a),0,1),s=t*t*(3-2*t);return b+(d-b)*s+sin(x/90)*9+sin(x/37)*4;}
const DRY=[],rock=(x,y,rx,ry,kind)=>DRY.push({x,y,rx,ry:ry||rx,kind:kind||'rock'}),deck=(x,y,w,h)=>DRY.push({x,y,w,h,kind:'deck'});
deck(2895,6200,110,700);deck(2830,6840,240,150);                       // the long pier
deck(4330,5980,70,540);deck(4700,5840,70,560);                         // harbor docks
deck(4396,6190,204,160);deck(4766,6110,214,170);                       // two houseboats
deck(5230,5600,90,270);deck(5030,5850,640,260);                        // the ferry landing and the ferry
deck(8290,5100,200,620);                                               // Route 9, up to where it broke
for(const[x,y]of[[6080,5540],[6112,5628],[6072,5716],[6092,5806],[6140,5894],[6132,5986],[6180,6074],[6204,6164]])rock(x,y,60);
rock(6250,6420,340,240,'isle');                                        // lighthouse island
for(const[x,y]of[[330,6120],[352,6206],[322,6290],[356,6374]])rock(x,y,62);
rock(400,6520,170,115,'isle');                                         // a very small island
// the sea is solid. Each strip is 24 wide and stops at piers and rocks
for(let x=0;x<WORLD.w;x+=24){
 const c=x+12,cuts=[];
 for(const d of DRY){if(d.w){if(c>d.x&&c<d.x+d.w)cuts.push([d.y,d.y+d.h]);}else{const q=(c-d.x)/d.rx;if(abs(q)<1){const k=sqrtSafe(1-q*q)*d.ry;cuts.push([d.y-k,d.y+k]);}}}
 cuts.sort((a,b)=>a[0]-b[0]);let y=shore(c)+12;const end=WORLD.y+WORLD.h;
 for(const[a,b]of cuts){if(b<=y)continue;if(a>y+4)wall(x,y,24,a-y,'water');y=max(y,b);}
 if(y<end)wall(x,y,24,end-y,'water');
}
function sqrtSafe(v){return Math.sqrt(max(0,v));}
// how deep the sand goes: a wide beach in the west, a thin strip at the harbor
const sandTop=x=>shore(x)-(x<3300?640:x<4000?640-(x-3300)*.74:120)+sin(x/130)*22;
paint('ground',0,4800,9600,2400,(g,x0,y0,x1,y1)=>{
 const top=(f,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(x0-20,y1+20);for(let x=x0-20;x<=x1+20;x+=12)g.lineTo(x,f(x));g.lineTo(x1+20,y1+20);g.fill();};
 top(x=>sandTop(x)-26,'rgba(226,200,130,.45)');top(sandTop,'#ecd39a');top(x=>shore(x)-70+sin(x/60)*10,'#e0c283');top(x=>shore(x)-28+sin(x/45)*6,'#c9a869');
 top(shore,'#f4fbff');top(x=>shore(x)+7,'#7fd3dc');top(x=>shore(x)+80+sin(x/70)*12,'#55b4d0');top(x=>shore(x)+210+sin(x/110)*24,'#3f93c2');top(x=>shore(x)+520+sin(x/160)*40,'#347db0');
 // pale shallows around the rocks and islands
 for(const[k,c]of[[74,'#55b4d0'],[40,'#7fd3dc'],[9,'#f4fbff']])for(const d of DRY)if(d.rx&&d.x+d.rx+80>x0&&d.x-d.rx-80<x1&&d.y+d.ry+80>y0&&d.y-d.ry-80<y1&&d.y+d.ry>shore(d.x))dot(g,d.x,d.y,d.rx+k,d.ry+k*.8,c);
 top(x=>shore(x)>y1?y1+30:1e6,'#fff');
 // sparkles, shells, pebbles and beach grass
 for(let cy=floor(y0/256);cy<=floor((y1-1)/256);cy++)for(let cx=floor(x0/256);cx<=floor((x1-1)/256);cx++){const R=seeded(cx*617+cy*8111+7);
  for(let i=0;i<15;i++){const x=cx*256+10+R()*236,y=cy*256+10+R()*236,s=shore(x),st=sandTop(x),q=R();
   if(y>s+26){line(g,[[x-9,y],[x-3,y-3],[x+3,y],[x+9,y-3]],'rgba(235,250,255,.4)',2);}
   else if(y>s-14)continue;
   else if(y>st+20){if(q<.2){poly(g,[[x-5,y],[x-4,y-6],[x,y-8],[x+4,y-6],[x+5,y]],['#ffd9e0','#fff6e6','#ffc9a0'][i%3],1.6);}else if(q<.75)line(g,[[x-10,y],[x,y-3],[x+10,y]],'rgba(170,125,60,.3)',2);else dot(g,x,y,3.4,2.4,'#b8a98f');}
   else if(y>st-190){for(const k of[-6,-2,3,7])line(g,[[x+k*.4,y],[x+k,y-9],[x+k*1.7,y-15-R()*5]],i%2?'#a9b45a':'#c8c46c',2);}}}
});
paint('floor',0,5000,9600,2200,(g,x0,y0,x1,y1)=>{for(const d of DRY){
 if(d.w){if(d.x>x1+30||d.x+d.w<x0-30||d.y>y1+30||d.y+d.h<y0-30)continue;continue;}
 if(d.x-d.rx>x1||d.x+d.rx<x0||d.y-d.ry>y1||d.y+d.ry<y0)continue;
 if(d.kind==='rock'){dot(g,d.x+2,d.y+5,d.rx,d.ry*.98,'#6f6a80');dot(g,d.x,d.y,d.rx-1,d.ry-3,'#a9a3b5',2.6);dot(g,d.x-8,d.y-9,d.rx*.6,d.ry*.45,'#c2bccb');line(g,[[d.x-20,d.y+18],[d.x-4,d.y+12],[d.x+8,d.y+20]],'rgba(60,45,80,.4)',2);dot(g,d.x+d.rx*.5,d.y+d.ry*.55,9,5,'#6fae5a');}
 else{dot(g,d.x,d.y+6,d.rx,d.ry,'#c9a869');dot(g,d.x,d.y,d.rx-6,d.ry-8,'#ecd39a');dot(g,d.x,d.y-6,d.rx-52,d.ry-44,'#8fb557');dot(g,d.x-d.rx*.15,d.y-d.ry*.2,d.rx*.55,d.ry*.45,'#9cc163');}}});
// planks. up = the boards run up and down
function planks(x,y,w,h,up,col){paint('floor',x-8,y-6,w+20,h+22,g=>{
 g.fillStyle='rgba(10,20,50,.3)';g.fillRect(x+6,y+10,w,h);box(g,x,y,w,h+7,3,'#7a5330',2.6);box(g,x,y,w,h,3,col||'#c99a62',2.4);const R=seeded(x+y*3);g.lineWidth=1.6;
 for(let a=14,L=up?w:h;a<L;a+=14){g.strokeStyle='rgba(70,40,20,.38)';g.beginPath();if(up){g.moveTo(x+a,y+2);g.lineTo(x+a,y+h-2);}else{g.moveTo(x+2,y+a);g.lineTo(x+w-2,y+a);}g.stroke();}
 for(let i=0;i<w*h/2600;i++)dot(g,x+6+R()*(w-12),y+6+R()*(h-12),1.5,1.5,'rgba(60,35,18,.6)');});
 mapArt(g=>{g.fillStyle=col||'#c99a62';g.fillRect(x,y,w,h);});keepClear(x,y,w,h);}
planks(2895,5600,110,1246);planks(2830,6840,240,150);planks(4330,5960,70,560);planks(4700,5820,70,580);planks(5230,5560,90,300);
mapArt(g=>{const top=(f,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,7200);for(let x=0;x<=9600;x+=60)g.lineTo(x,f(x));g.lineTo(9600,7200);g.fill();};top(sandTop,'#ecd39a');top(shore,'#55b4d0');top(x=>shore(x)+300,'#3f86b8');
 for(const d of DRY)if(d.rx){g.fillStyle=d.kind==='rock'?'#a9a3b5':'#ecd39a';g.beginPath();g.ellipse(d.x,d.y,d.rx,d.ry,0,0,6.283);g.fill();}});
// small waves that roll in and slide back
for(let s=0;s<9600;s+=480){const m=shore(s+240);live({x:s+240,y:m+10,w:500,h:220,z:'under',draw(g){for(const k of[0,1]){const q=(T*.13+k*.5+s*.0007)%1,off=70-q*78;g.globalAlpha=sin(q*PI)*.75;g.strokeStyle='#fff';g.lineWidth=2+q*3;g.lineCap='round';g.beginPath();for(let x=s;x<=s+480;x+=24)g.lineTo(x,shore(x)+off+sin(x*.02+T+k)*4);g.stroke();}g.globalAlpha=1;}});}
// an old wreck on the sand. Posy and the other kids made it their pirate ship
prop({x:3240,y:6170,w:330,h:270,r:20,box:[-112,-44,216,40],down:16,paint(g){
 dot(g,4,2,138,13,'rgba(80,50,20,.35)');
 line(g,[[-34,-60],[-52,-214]],OUT,15);line(g,[[-34,-60],[-52,-214]],'#8a5a32',9);line(g,[[-92,-168],[-4,-178]],OUT,10);line(g,[[-92,-168],[-4,-178]],'#a8743f',5);
 poly(g,[[-50,-212],[12,-222],[6,-200],[16,-184],[-48,-176]],'#2a2140',2.6);dot(g,-18,-201,9,8,'#fff');for(const a of[-21,-15])dot(g,a,-202,2,2.4,'#2a2140');for(const a of[-1,1])poly(g,[[-18,-212],[-18+a*10,-218],[-18+a*10,-206]],'#ff9ad1',1.4);
 poly(g,[[-132,-84],[-84,-66],[40,-60],[62,-72],[74,-50],[92,-62],[112,-30],[104,-6],[70,2],[-88,2],[-116,-24]],'#8a5a32',3.2);
 poly(g,[[-132,-84],[-84,-66],[40,-60],[40,-50],[-84,-55],[-126,-72]],'#c98b4e',2.4);
 for(const y of[-40,-26,-12])line(g,[[-114+(y+40)*.4,y-4],[96,y+2]],'rgba(40,20,10,.4)',2.4);
 poly(g,[[-30,-40],[14,-44],[24,-16],[-6,-8],[-36,-18]],'#2a1a14',2.4);for(const a of[-18,2])line(g,[[a,-41],[a+3,-11]],'#6b4524',5);
 for(const[a,h]of[[118,46],[136,34]]){line(g,[[a,2],[a+9,-h*.6],[a+2,-h]],OUT,10);line(g,[[a,2],[a+9,-h*.6],[a+2,-h]],'#a8743f',5);}
 gText(g,'S.S. POSY',-78,-26,14,'#ffd9ef','900 ');for(const[a,b]of[[60,-14],[68,-10],[84,-18]])dot(g,a,b,4,3,'#dcd6c8',1.4);
 dot(g,-60,2,26,7,'#e0c283');dot(g,60,3,38,7,'#e0c283');}});
sight(3240,6190,120,'The S.S. Posy','Wrecked a hundred years ago. Still taking new crew.');
read(3190,6184,'The crew list',['Painted on the hull: "Captain: Posy. Also Captain: Theo. Parrot: the baby."','"RULES. Say arr. No real swords. Dinner is at six, everybody go home."'],{r:70,verb:'Read'});
// where the creek spreads out and turns into sea
paint('water',3340,6040,480,260,g=>{const a=creekX(6100);for(const[w,c]of[[16,'#c9a869'],[8,'#f4fbff'],[0,'#7fd3dc']]){g.beginPath();g.moveTo(a-44-w,6050);g.bezierCurveTo(a-46-w,6150,a-90-w,6190,a-210-w,shore(a-210-w)+4);g.lineTo(a-210-w,shore(a-210)+76);g.lineTo(a+190+w,shore(a+190)+76);g.lineTo(a+190+w,shore(a+190+w)+4);g.bezierCurveTo(a+80+w,6180,a+46+w,6140,a+44+w,6050);g.closePath();g.save();if(w){const k=new Path2D();k.moveTo(3300,5990);for(let x=3300;x<=3840;x+=12)k.lineTo(x,shore(x)+3);k.lineTo(3840,5990);k.closePath();g.clip(k);}g.fillStyle=c;g.fill();g.restore();}const q=g.createLinearGradient(0,6050,0,6150);q.addColorStop(0,'#3f86b8');q.addColorStop(1,'rgba(127,211,220,0)');g.fillStyle=q;g.fillRect(a-60,6050,120,100);});
BRIDGES.push({y:5010,h:130,name:'Sandpiper Bridge',wood:true},{y:5505,h:140,name:'Boardwalk Bridge',wood:true});

/* ================================================================
   PATHS AND TREES
   ================================================================ */
const SAND='#dcc48e',SE='#a88f58';
trail([[190,5120],[900,5095],[1700,5125],[2500,5085],[3200,5080],[3500,5072]],44,SAND,SE);
trail([[3660,5072],[3900,5090],[4700,5110],[5600,5085],[6200,5170],[6640,5260]],44,SAND,SE);
trail([[1130,5110],[1180,5330],[1120,5560],[1200,5740]],30,SAND,SE);trail([[1830,5120],[1800,5350],[1860,5570]],30,SAND,SE);
trail([[4410,5110],[4400,5400],[4365,5700],[4365,5970]],34,SAND,SE);trail([[4365,5700],[4735,5650],[4735,5830]],30,SAND,SE);trail([[4735,5650],[5000,5500],[5275,5560]],30,SAND,SE);
trail([[5275,5540],[5700,5400],[6050,5440]],30,SAND,SE);trail([[6640,5260],[7000,5080],[7500,5030],[8100,5020],[8280,5010]],28,SAND,SE);
ROADS.push([8300,4800,180,300,'hwy']);
treeKind('windpine',84,92,(g,i)=>{line(g,[[0,2],[2,-22],[10,-44]],'#5b3a1e',9);for(const[a,b,r]of[[10,-40,22],[22,-52,19],[2,-56,17],[26,-66,13]])dot(g,a,b,r+2.4,r*.7+2.4,OUT);for(const[a,b,r]of[[10,-40,22],[22,-52,19],[2,-56,17],[26,-66,13]])dot(g,a,b,r,r*.7,['#4f8a5a','#5b9660','#457d58'][i]);for(const[a,b]of[[4,-46],[20,-58],[24,-70]])dot(g,a,b,8,4,'rgba(255,255,255,.2)');},.3);
grove({x:20,y:4800,w:3480,h:250,n:75,kinds:['windpine','leafy','autumn'],size:[26,36],gap:34,seed:701});
grove({x:3660,y:4800,w:4600,h:240,n:80,kinds:['windpine','leafy','autumn'],size:[26,36],gap:34,seed:702});
grove({x:8520,y:4800,w:1050,h:330,n:26,kinds:['windpine','leafy'],size:[26,36],gap:30,seed:703});
grove({x:150,y:5180,w:3300,h:300,n:26,kinds:['windpine'],size:[24,34],gap:70,seed:704});
grove({x:5500,y:5160,w:1100,h:260,n:14,kinds:['windpine'],size:[24,34],gap:60,seed:705});
grove({x:6350,y:6270,w:200,h:260,n:7,kinds:['windpine'],size:[22,30],gap:20,seed:706});
grove({x:270,y:6440,w:250,h:130,n:4,kinds:['windpine'],size:[22,28],gap:26,seed:707});

/* ================================================================
   ANIMALS: gulls that own the place, and crabs that walk sideways
   ================================================================ */
function drawGull(g,x,y,dir,up,flap){if(!up)dot(g,x+1,y+6,8,3,'rgba(10,0,25,.25)');g.save();g.translate(x,y-up);g.scale(dir,1);
 if(!up){line(g,[[-1,3],[-1,8]],'#ff9a3d',1.8);line(g,[[3,3],[3,8]],'#ff9a3d',1.8);}
 g.beginPath();g.ellipse(0,0,9,5.4,-.12,0,6.283);gInk(g,'#fff',1.8);g.beginPath();g.ellipse(-3,-1,7,3.2,-.2,0,6.283);g.fillStyle='#a9b4c8';g.fill();g.beginPath();g.arc(8,-6,4.4,0,6.283);gInk(g,'#fff',1.8);
 g.beginPath();g.moveTo(11,-7);g.lineTo(18,-5);g.lineTo(11,-3.5);g.closePath();gInk(g,'#ffb03b',1.2);g.fillStyle=OUT;g.fillRect(8.6,-7.6,2,2);
 if(up){const f=flap*15;g.beginPath();g.moveTo(-5,-2);g.lineTo(-9,-4-f);g.lineTo(5,-2);g.closePath();gInk(g,'#dfe5ef',1.6);}g.restore();}
const GULLS=[];
function gulls(x,y,spread,n,brave){const R=seeded(x*3+y+n),list=[];for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*spread;list.push({hx:x+cos(a)*d,hy:y+sin(a)*d*.7,x:x+cos(a)*d,y:y+sin(a)*d*.7,w:R()*9,fly:0,up:0,dir:R()<.5?-1:1,vx:0});}
 GULLS.push(list);live({x,y,w:spread*2+360,h:spread*2+360,z:'sort',sortY:y,update(dt){for(const o of list){
  if(o.fly>0){o.fly-=dt;o.up=min(110,o.up+dt*150);const back=o.fly<2;const tx=back?o.hx:o.hx+cos(T*1.3+o.w)*170,ty=back?o.hy:o.hy+sin(T*1.1+o.w)*90;const dx=tx-o.x;o.x+=dx*dt*1.6;o.y+=(ty-o.y)*dt*1.6;if(abs(dx)>3)o.dir=dx<0?-1:1;if(back)o.up=min(o.up,o.fly*55);}
  else{o.up=0;if(sin(T*.7+o.w*3)>.93)o.dir=sin(o.w+floor(T))<0?-1:1;if(hypot(P.x-o.x,P.y-o.y)<(brave?26:80)){o.fly=4+o.w*.3;if(random()<.35)float(o.x,o.y-20,['MINE!','mine?','MINE MINE'][random()*3|0],'#fff',.9);}}}},
  draw(g){for(const o of list)drawGull(g,o.x,o.y,o.dir,o.up,sin(T*13+o.w));}});return list;}
const scatter=()=>{for(const l of GULLS)if(hypot(l[0].x-P.x,l[0].y-P.y)<900)for(const o of l)o.fly=5+random()*2;};
function crabs(x,y,spread,n){const R=seeded(x+y*7),list=[];for(let i=0;i<n;i++)list.push({x:x+(R()-.5)*spread*2,y:y+(R()-.5)*spread,hx:x+(R()-.5)*spread*2,w:R()*9,run:0,dir:1});
 live({x,y,w:spread*2+200,h:spread+160,z:'under',update(dt){for(const o of list){const d=hypot(P.x-o.x,P.y-o.y);if(d<90&&o.run<=0){o.run=.8;o.dir=P.x<o.x?1:-1;if(random()<.12)float(o.x,o.y-14,'clack!','#ffd9a8',.8);}if(o.run>0){o.run-=dt;o.x+=o.dir*150*dt;}else o.x+=clamp(o.hx-o.x,-14,14)*dt;}},
  draw(g){for(const o of list){const k=o.run>0?sin(T*30+o.w)*2.4:sin(T*2+o.w)*.6;for(const s of[-1,1]){for(const a of[2,5])line(g,[[o.x+s*5,o.y+a-3],[o.x+s*11,o.y+a+k*s]],'#a3352c',1.8);dot(g,o.x+s*10,o.y-6-k,3.6,3,'#f2604f',1.5);}dot(g,o.x,o.y,8,5.4,'#f2604f',1.8);for(const s of[-2.6,2.6]){g.fillStyle='#fff';g.fillRect(o.x+s-1.4,o.y-9,2.8,4);g.fillStyle=OUT;g.fillRect(o.x+s-.7,o.y-8.4,1.5,2);}}}});}

/* ================================================================
   FURNITURE AND COTTAGES
   ================================================================ */
const slab=(g,x,y,w,h,f,col,r)=>{g.fillStyle='rgba(10,0,25,.22)';g.fillRect(x+4,y+5,w,h);rr(g,x,y,w,h,r||3);gInk(g,darker(col,.25),2.3);rr(g,x,y,w,h-f,r||3);gInk(g,col,2.1);g.fillStyle='rgba(255,255,255,.22)';g.fillRect(x+3,y+3,w-6,2.5);};
const FURN={
 bed(g,x,y,w,h,c){slab(g,x,y,w,h,8,'#8a5a32');box(g,x+3,y+3,w-6,15,5,'#fff',1.8);box(g,x+2,y+17,w-4,h-25,4,c||'#4f81bd',2);line(g,[[x+6,y+26],[x+w-6,y+26]],'rgba(255,255,255,.4)',3);},
 table(g,x,y,w,h,c){for(const s of[-1,1])dot(g,x+w/2+s*(w/2+5),y+h/2+3,7,7,'#8a5a32',2);dot(g,x+w/2,y+h/2+4,w/2,h/2,'#7a4f2e',2);dot(g,x+w/2,y+h/2,w/2,h/2-2,c||'#f3e6c8',2);},
 shelf(g,x,y,w,h,c){slab(g,x,y,w,h,h-9,c||'#a8743f');const R=seeded(x*7+y);for(let b=y+12;b<y+h-6;b+=13)for(let a=x+5;a<x+w-7;a+=8+R()*3){const q=6+R()*4;g.fillStyle=C5[R()*5|0];g.fillRect(a,b+10-q,5,q);}},
 counter(g,x,y,w,h,c){slab(g,x,y,w,h,13,c||'#c98b4e');},
 stove(g,x,y,w,h){slab(g,x,y,w,h,13,'#cfd5de');for(let a=x+12;a<x+w-6;a+=20)dot(g,a,y+9,6,5,'#2a2440',1.5);},
 sofa(g,x,y,w,h,c){slab(g,x,y,w,h,9,c||'#4aa59a',7);box(g,x+7,y+11,w-14,h-22,5,lighter(c||'#4aa59a',.2),1.8);line(g,[[x+w/2,y+12],[x+w/2,y+h-12]],'rgba(20,5,40,.3)',2);},
 crate(g,x,y,w,h){slab(g,x,y,w,h,11,'#c9a26a');line(g,[[x+3,y+h/2-5],[x+w-3,y+h/2-5]],'rgba(80,50,20,.6)',2);},
 rug(g,x,y,w,h,c){box(g,x,y,w,h,8,c||'#e8705a',2);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2.5;g.strokeRect(x+7,y+7,w-14,h-14);},
};
// home({..., f:[[kind, x, y, w, h, color], ...], more(g)}): x and y in f count from the corner of the room
function home(o){
 for(const f of o.f||[])if(f[0]!=='rug')wall(o.x+f[1],o.y+f[2],f[3],f[4],'rail');
 return room({floorCol:'#d3ab74',...o,floor(g){for(const[k,a,b,w,h,c]of o.f||[])FURN[k](g,o.x+a,o.y+b,w,h,c);if(o.more)o.more(g,o.x,o.y);}});
}
// a cottage: a roof with shingles, a porch light and a round window
function cottage(o){const col=o.roofCol,wood=o.wallCol;return home({up:34,doors:[{side:'s',at:o.w/2-30,w:60}],...o,roof(g){
 const{x,y,w,h}=o,fy=y+h-50,top=y-30,d=(o.doors?.[0].at??w/2-30);
 g.fillStyle=wood;g.fillRect(x,fy,w,50);for(let b=fy+9;b<y+h;b+=9)line(g,[[x+2,b],[x+w-2,b]],'rgba(20,20,60,.13)',1.4);g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x,fy,w,50);
 poly(g,[[x-12,fy+8],[x+16,top],[x+w-16,top],[x+w+12,fy+8]],col,3);const R=seeded(x);for(let b=top+16;b<fy+4;b+=15){const k=(b-top)/(fy-top)*26;line(g,[[x+14-k,b],[x+w-14+k,b]],'rgba(20,5,40,.2)',1.8);for(let a=x+10;a<x+w-12;a+=20)if(R()<.7)line(g,[[a+(b%2)*9,b],[a+(b%2)*9,b+12]],'rgba(20,5,40,.14)',1.6);}
 poly(g,[[x+16,top],[x+w-16,top],[x+w-20,top+8],[x+20,top+8]],lighter(col,.25));
 box(g,x+w-58,top-14+18,24,30,2,'#b5523f',2.4);box(g,x+w-61,top,30,8,2,'#d4705a',2.2);
 box(g,x+d,fy+8,60,42,3,'#1c1230',2.6);for(const a of[x+16,x+w-52]){if(a>x+d-40&&a<x+d+62)continue;box(g,a,fy+15,36,22,2,'#ffdf8a',2.4);line(g,[[a+18,fy+16],[a+18,fy+36]],OUT,1.6);box(g,a-2,fy+37,40,7,2,'#a8743f',1.8);for(let k=0;k<4;k++)dot(g,a+4+k*10,fy+36,4,3.4,C5[(k+x)%5|0],1.2);}
 if(o.top)o.top(g,x,y,w,h,fy);}});}
// a mailbox with the family's name
const mail=(x,y,name,col)=>prop({x,y,w:92,h:52,r:6,key:'bmail'+name,paint(g){gShadow(g,3,2,10,4);g.fillStyle=OUT;g.fillRect(-4,-26,8,28);g.fillStyle='#fff6dc';g.fillRect(-2.5,-26,5,27);box(g,-18,-46,36,20,8,col,2.4);g.fillStyle='#e84a4a';g.fillRect(14,-50,4,12);gText(g,name,0,-31,11,'#fff','900 ');}});
const bike=(x,y,col)=>prop({x,y,w:70,h:40,r:12,key:'bbike'+col,paint(g){gShadow(g,2,2,26,5);for(const s of[-17,17])dot(g,s,-9,10,10,'rgba(0,0,0,0)',3);line(g,[[-17,-9],[-4,-22],[12,-22],[17,-9]],OUT,6);line(g,[[-17,-9],[-4,-22],[12,-22],[17,-9]],col,3);line(g,[[-4,-22],[2,-9],[12,-22]],col,3);line(g,[[12,-22],[10,-30],[17,-31]],OUT,3);line(g,[[-9,-26],[0,-26]],OUT,4);}});
const board=(x,y,lines,w,col,ink)=>prop({x,y,w:w+16,h:34+lines.length*18,r:8,key:'bb'+lines.join(),paint(g){const h=lines.length*18+10;gShadow(g,4,2,w*.3,5);for(const s of[-1,1])box(g,s*w*.3-4,-26,8,28,1,'#8a5a32',2);box(g,-w/2,-22-h,w,h,5,col||'#fff6dc',2.6);lines.forEach((t,i)=>gText(g,t,0,-22-h+19+i*18,14,ink||'#2a1a10','900 '));}});

/* ================================================================
   SANDPIPER LANE: five cottages, and five families in a hurry
   ================================================================ */
area('Sandpiper Lane',150,4830,1850,560);
// 1. Walt. He finds one shell a day, and he's working up to something
cottage({x:270,y:4870,w:230,h:170,wallCol:'#cfe3ea',roofCol:'#5b7fa8',f:[['bed',24,46,44,66,'#5b7fa8'],['shelf',84,24,120,38,'#c98b4e'],['table',138,92,52,34],['rug',84,76,30,60]],
 more(g,x,y){const R=seeded(3);for(let i=0;i<26;i++)poly(g,[[x+90+i%13*8.6,y+42+(i/13|0)*13],[x+93+i%13*8.6,y+35+(i/13|0)*13],[x+97+i%13*8.6,y+42+(i/13|0)*13]],['#ffd9e0','#fff6e6','#ffc9a0'][R()*3|0],1);box(g,x+150,y+98,22,14,1,'#fffbe6',1.4);line(g,[[x+154,y+103],[x+167,y+103]],'#8d86a8',1.4);dot(g,x+180,y+104,5,4,'#fff',1.4);}});
mail(230,5080,'WALT','#5b7fa8');
read(400,4948,'Walt\'s shelf',['Hundreds of shells, each with a date. One a day, for almost a year. The last label says "enough to spell it."','One shell is glued back together. The label says "still counts."'],{r:82});
read(432,4990,'A letter Walt never sent',['"Dear Dot, the weather is nice." Crossed out. "Dear Dot, do you like shells?" Crossed out. "Dear Dot," and then nothing.','Under the letters is a pie recipe. "Dot\'s favorite" is underlined three times.'],{r:46,verb:'Read'});
prop({x:545,y:5060,w:76,h:60,r:18,paint(g){gShadow(g,5,2,30,8);line(g,[[-20,0],[-15,-22]],'#6b4524',5);line(g,[[20,0],[15,-22]],'#6b4524',5);box(g,-24,-28,48,12,4,'#c98b4e',2.4);box(g,-22,-52,44,24,5,'#c98b4e',2.4);dot(g,0,-32,15,5,'#e8705a',1.8);}});
read(545,5064,'Walt\'s porch chair','The cushion has a Walt-shaped dent. From here you can see the lighthouse. Only the lighthouse.',{verb:'Sit'});
// 2. The Pruitts. It was Posy's birthday
cottage({x:590,y:4866,w:250,h:176,wallCol:'#ffe3c2',roofCol:'#e8705a',f:[['bed',22,46,40,54,'#ff9ad1'],['bed',188,46,40,54,'#7ed957'],['table',92,74,66,44,'#fff']],
 more(g,x,y){for(let i=0;i<12;i++){const a=x+26+i*18;line(g,[[a-9,y+48+sin(i)*3],[a+9,y+48+sin(i+1)*3]],OUT,1.4);poly(g,[[a-6,y+49],[a+6,y+49],[a,y+61]],C5[i%5],1.4);}dot(g,x+125,y+94,17,11,'#a8743f',2);dot(g,x+125,y+89,17,10,'#ffb8d9',2);for(let i=0;i<8;i++)line(g,[[x+113+i*3.4,y+88+(i%2)*3],[x+113+i*3.4,y+80+(i%2)*3]],C5[i%5],2);for(const[a,b,c]of[[84,128,1],[158,130,2],[176,122,3]]){box(g,x+a,y+b,18,15,2,C5[c],1.8);line(g,[[x+a+9,y+b],[x+a+9,y+b+15]],'#fff',2.5);}}});
sight(715,4965,90,'Posy\'s Birthday','Eight candles. Nobody got to blow them out.');
mail(610,5082,'PRUITT','#e8705a');bike(860,5075,'#ff9ad1');
let wish=0;live({x:715,y:4945,w:60,h:50,z:'glow',draw(g){if(wish<=0&&!SAVE.flags.posyCake)return;for(let i=0;i<8;i++){const y=4944+(i%2)*3+sin(T*11+i)*.8;circle(703+i*3.4,y,2.4,'#ffb03b');circle(703+i*3.4,y,1.1,'#fff');}},update(dt){wish=max(0,wish-dt);}});
read(715,4960,'Posy\'s cake',['You light the candles for her. "Happy Birthday, Posy." You do not blow them out. Those are hers.','Still lit. Somehow. You decide not to ask.'],{r:68,verb:'Light',act(){SAVE.flags.posyCake=1;wish=9;saveGame();}});
read(780,5000,'The door frame','Pencil marks. Posy at 5, 6, 7. A blank line is ready for 8. The dog is on there too. He is the same every year.',{r:40});
// 3. The Low Tides, a band. The neighbors have feelings about it
cottage({x:930,y:4872,w:240,h:168,wallCol:'#d9c9ee',roofCol:'#7a5ab0',f:[['sofa',24,96,64,42,'#e0a03b'],['crate',186,32,32,30],['crate',186,64,32,30]],
 more(g,x,y){const k=x+122,m=y+78;dot(g,k,m,20,17,'#e84a4a',2.4);dot(g,k,m,14,12,'#fff',2);for(const s of[-1,1]){dot(g,k+s*24,m+7,11,8,'#4fc1ff',2);dot(g,k+s*30,m-15,12,4,'#ffcf3b',1.8);}for(let i=0;i<4;i++)box(g,x+28+i*20,y+48,15,20,1,C5[i],1.6);}});
solid(1052,4954,22);mail(950,5080,'LOW TIDES','#7a5ab0');
let drum=0;live({x:1052,y:4940,w:120,h:100,z:'over',update(dt){drum=max(0,drum-dt);if(drum>0&&random()<dt*9)float(1020+random()*64,4930,['boom','tss','bap','dum'][random()*4|0],C5[random()*5|0],.6);},draw(){}});
read(1052,4975,'The drums',['BOOM bap tss. That was the best drumming in Maplewood. You are the only one here, but still.','BAP BAP tsssss. Somewhere, Walt closes a window.'],{r:46,verb:'Play',act(){drum=1.6;shake=3;scatter();}});
read(980,4935,'A wall of letters',['"Dear Low Tides, it is 7 AM. Walt." "Dear Low Tides, it is 7 AM AGAIN. Walt."','The newest letter: "Dear Low Tides, do you know any slow songs? It is for a friend. Walt."'],{r:82,verb:'Read'});
// 4. Ines paints. She has one subject
cottage({x:1290,y:4866,w:230,h:174,wallCol:'#f6f0e0',roofCol:'#4aa59a',f:[['table',30,104,44,32,'#d8b48a'],['bed',166,44,42,62,'#4aa59a']],
 more(g,x,y){for(let i=0;i<5;i++){box(g,x+26+i*27,y+44,22,24,1,['#9fd8ff','#ffd9a8','#c9b6ef','#b6e8c0','#ffb8c9'][i],2);dot(g,x+37+i*27,y+59,6,4,'#fff',1.2);dot(g,x+42+i*27,y+54,2.6,2.6,'#fff',1.1);}line(g,[[x+104,y+130],[x+120,y+84],[x+136,y+130]],'#8a5a32',4);box(g,x+100,y+86,40,34,1,'#fff',2);dot(g,x+118,y+106,9,6,'#dfe5ef',1.6);for(let i=0;i<5;i++)dot(g,x+40+i*6,y+116+(i%2)*5,3,2.4,C5[i]);}});
mail(1310,5082,'INES','#4aa59a');
read(1355,4935,'Five paintings',['All of them are the same seagull. "Gerald, morning." "Gerald, noon." "Gerald, with a chip."','A sixth hook is empty. The label says "Gerald, sorry."'],{r:54});
read(1410,4985,'A painting, half done','Gerald again. The paint is still a little wet. Gerald has eaten the corner.',{r:40});
gulls(1560,5000,16,1,1);read(1560,5004,'Gerald',['He looks at you. He looks at your pockets. He has been painted by professionals.','Gerald knows his good side. He turns to it.'],{r:50,verb:'Pose with'});
// 5. The Okafors just moved in. That same day
cottage({x:1650,y:4872,w:240,h:168,wallCol:'#e2edc4',roofCol:'#6f9a4a',f:[['crate',28,44,38,34],['crate',70,50,34,30],['crate',30,84,36,32],['crate',176,44,38,36],['crate',180,86,34,30]],
 more(g,x,y){box(g,x+100,y+90,46,26,6,'#4f81bd',2);box(g,x+102,y+88,16,12,4,'#fff',1.6);gText(g,'KITCHEN?',x+47,y+66,8,'#5b3a1e','900 ');gText(g,'MISC',x+195,y+66,9,'#5b3a1e','900 ');}});
mail(1670,5082,'OKAFOR','#6f9a4a');
read(1765,4985,'The Okafors\' first night',['One sleeping bag, one lamp, twenty-six boxes. They had lived here for four hours.','A list: "1. Find plates. 2. Meet neighbors. 3. Ask why sky is purple."'],{r:52});
// the casserole dish: everybody has had it, nobody owns it
prop({x:1905,y:5058,w:54,h:34,r:12,paint(g){gShadow(g,3,2,22,5);box(g,-22,-18,44,18,6,'#4f81bd',2.4);dot(g,0,-18,19,6,'#ffcf6b',2);}});
read(1905,5062,'A casserole on the step',['"Welcome! From the Pruitts." The dish says WALT on the bottom. Under WALT it says INES. Under INES it says "Rusty Anchor, PLEASE RETURN."','Still good? You sniff. It is mostly noodles and hope.'],{r:50});
sight(1130,5100,150,'Sandpiper Lane','Everybody here knows everybody. You can tell.');
// between the houses: washing, vegetables, a grill, a hammock
function washing(x,y,w,n){for(const s of[0,w])prop({x:x+s,y,w:24,h:74,r:6,key:'washpole',paint(g){gShadow(g,3,2,8,3);box(g,-3,-70,6,72,1,'#a8743f',2);}});const R=seeded(x),it=Array.from({length:n},(_,i)=>[R()*3|0,C5[(i*2+x)%5|0]]);
 live({x:x+w/2,y:y-34,w:w+40,h:100,sortY:y-1,draw(g){g.strokeStyle=OUT;g.lineWidth=1.8;g.beginPath();g.moveTo(x,y-64);g.quadraticCurveTo(x+w/2,y-52,x+w,y-64);g.stroke();it.forEach(([k,c],i)=>{const a=x+(i+.6)*w/n,b=y-59+sin((i+.6)/n*PI)*5,s=sin(T*2+i*.8)*4;g.beginPath();if(k===0){g.moveTo(a-11,b);g.lineTo(a+11,b);g.lineTo(a+11+s,b+30);g.lineTo(a-11+s,b+30);}else if(k===1){g.moveTo(a-7,b);g.lineTo(a+7,b);g.lineTo(a+15,b+7);g.lineTo(a+9,b+12);g.lineTo(a+8+s,b+27);g.lineTo(a-8+s,b+27);g.lineTo(a-9,b+12);g.lineTo(a-15,b+7);}else{g.moveTo(a-4,b);g.lineTo(a+4,b);g.lineTo(a+4+s,b+15);g.lineTo(a+11+s,b+19);g.lineTo(a-4+s,b+21);}g.closePath();g.fillStyle=c;g.fill();g.lineWidth=2;g.strokeStyle=OUT;g.stroke();});}});}
washing(640,5230,200,7);washing(1330,5235,170,6);
read(740,5236,'The Pruitts\' washing','Eleven socks. No two match. One is for a very small dog.',{r:70});
paint('object',240,5180,190,120,g=>{box(g,250,5190,170,96,6,'#7a5230',2.8);for(let r=0;r<3;r++){g.fillStyle='#5a3a20';g.fillRect(260,5202+r*28,150,14);for(let i=0;i<6;i++){const x=272+i*25,y=5208+r*28;dot(g,x,y,8,6,r===1?'#5fa84a':'#7dbb55',1.8);if(r===0)dot(g,x+3,y+2,3.6,3.6,'#e84a4a',1.2);if(r===2)dot(g,x,y+1,5,4,'#ff9a3d',1.4);}}});keepClear(240,5170,190,130);
read(335,5300,'Walt\'s garden','A sign says "TAKE ONE." Under it, in crayon, "ok thank you. Posy." Under that, "Any time, kiddo."',{r:80});
prop({x:1010,y:5235,w:66,h:66,r:18,paint(g){gShadow(g,4,2,24,6);for(const s of[-12,12])line(g,[[s*.6,-20],[s,0]],OUT,4);dot(g,0,-28,21,13,'#e84a4a',2.6);dot(g,0,-33,20,9,'#3a3450',2.4);for(const[a,b]of[[-8,-34],[2,-32],[9,-35]])dot(g,a,b,5,2.6,'#7a3f22',1.2);}});
read(1010,5240,'A cold grill','Three burgers, burned into rocks. A note to nobody: "back in 5." It has been more than 5.',{r:56});
think(1130,5190,120,'It smells like salt. And old burgers.');
light(385,5060,110,.6,'#ffd66b');light(715,5060,120,.7,'#ffd66b');light(1050,5058,110,.6,'#ffd66b');light(1405,5058,110,.6,'#ffd66b');light(1770,5058,110,.6,'#ffd66b');

/* ================================================================
   THE BEACH
   ================================================================ */
area('The Big Beach',150,5560,2650,740);
board(1040,5575,['BARNACLE BAY BEACH','CLOSED FOR THE SEASON','(come in anyway)'],210,'#4aa5c9','#fff');
sight(1190,5720,150,'Barnacle Bay','The ocean was here this whole time?!');
think(1200,5800,170,'I forgot my swimsuit. And everyone.');
// towels and umbrellas, left just the way they were
const towel=(x,y,a,c,stuff)=>{paint('floor',x-60,y-60,120,120,g=>{g.save();g.translate(x,y);g.rotate(a);box(g,-17,-34,34,68,3,c,2.2);g.fillStyle='rgba(255,255,255,.55)';for(let i=-24;i<30;i+=16)g.fillRect(-16,i,32,5);g.restore();if(stuff)stuff(g);});};
const brolly=(x,y,c)=>prop({x,y,w:120,h:104,r:5,key:'brolly'+c,paint(g){gShadow(g,16,4,44,14);box(g,-2.5,-70,5,72,1,'#fff',2);g.beginPath();g.moveTo(-54,-58);g.quadraticCurveTo(-46,-100,0,-102);g.quadraticCurveTo(46,-100,54,-58);for(let i=0;i<6;i++)g.quadraticCurveTo(54-i*18-9,-50,54-(i+1)*18,-58);g.closePath();gInk(g,c,2.6);for(const s of[-1,1])poly(g,[[s*18,-56],[s*36,-57],[s*3,-101]],'rgba(255,255,255,.75)');}});
[[620,5790,.2,'#e84a4a'],[1380,5860,-.3,'#4fc1ff'],[1470,5880,.15,'#ffcf3b'],[1850,5950,-.1,'#7ed957'],[2560,5930,.3,'#ff9ad1'],[2650,5920,-.2,'#4fc1ff'],[1980,5900,.1,'#e84a4a']].forEach(([x,y,a,c],i)=>{towel(x,y,a,c,g=>{if(i%2)box(g,x+26,y-8,16,11,1,'#fff6dc',1.8);else{dot(g,x+30,y-4,6,3,'#5b3a1e',1.6);dot(g,x+38,y+4,6,3,'#5b3a1e',1.6);}});});
brolly(645,5760,'#e84a4a');brolly(1425,5830,'#4fc1ff');brolly(1890,5915,'#7ed957');brolly(2605,5885,'#ff9ad1');
read(1425,5880,'Two towels',['A book, face down on page 212. She was SO close to finding out who took the diamonds.','A crossword. 7 across: "Hole in the ___ (3)." Somebody wrote SKY and stopped there.'],{r:66});
read(1980,5920,'A towel and a radio','kssh... high tide at six... kssh... sunny all week... kssh... folks, does anybody else see that...',{r:54,verb:'Listen'});
read(620,5800,'A cooler','Six sandwiches with names on them. "Dad." "Dad again." "NOT Dad."',{r:52,verb:'Open'});
// Sandcastle City, by Posy Pruitt and everyone she could boss around
{const X=930,Y=5930;paint('floor',X-230,Y-170,460,310,g=>{dot(g,X,Y,205,128,'#b8935a');dot(g,X,Y,196,120,'#7fd3dc',2);dot(g,X,Y,170,100,'#ecd39a',2);for(let i=0;i<8;i++){const a=i*.785;poly(g,[[X+cos(a)*168-8,Y+sin(a)*98],[X+cos(a)*168+8,Y+sin(a)*98],[X+cos(a)*198+8,Y+sin(a)*121],[X+cos(a)*198-8,Y+sin(a)*121]],'#d9b878',1.6);}});
 const tower=(dx,dy,s,f)=>prop({x:X+dx,y:Y+dy,w:70*s,h:110*s,r:19*s,key:'sandtower'+s+f,paint(g){g.scale(s,s);gShadow(g,6,2,26,7);poly(g,[[-24,2],[-19,-58],[19,-58],[24,2]],'#e3c27f',2.6);poly(g,[[8,1],[7,-57],[18,-57],[23,1]],'#c9a45f');for(const a of[-17,-5,7])box(g,a,-68,10,12,1,'#e3c27f',2);box(g,-6,-22,12,22,6,'#6b4a26',2);line(g,[[0,-66],[0,-100]],'#8a5a32',2.4);poly(g,[[1,-100],[22,-93],[1,-86]],f,2);}});
 tower(0,-20,1.35,C5[0]);tower(-100,8,.95,C5[1]);tower(102,2,.95,C5[2]);tower(-55,56,.8,C5[4]);tower(60,58,.8,C5[3]);tower(-52,-58,.8,C5[2]);tower(56,-60,.8,C5[1]);
 sight(X,Y+90,120,'Sandcastle City','Population: nine crabs and a mayor.');
 read(X,Y+40,'Sandcastle City',['A tiny sign: "RULES. No stomping. No dogs. Dads ask first. Mayor Posy."','A crab in a shell with a paper crown on it. You bow. It seems right.','There is a road, a school, and a very small gym. The gym is squashed. Good.'],{r:80});crabs(X,Y+75,90,5);}
// the lifeguard chair
prop({x:1560,y:5990,w:120,h:190,box:[-34,-30,68,30],paint(g){gShadow(g,10,2,48,10);for(const s of[-1,1])line(g,[[s*34,0],[s*20,-90]],OUT,11),line(g,[[s*34,0],[s*20,-90]],'#fff',7);for(let i=1;i<5;i++)line(g,[[-30+i*2,-i*18],[30-i*2,-i*18]],'#e84a4a',5);box(g,-32,-120,64,32,4,'#e84a4a',2.8);box(g,-26,-146,52,30,5,'#fff',2.6);box(g,-40,-178,80,12,4,'#ffcf3b',2.6);for(const s of[-1,1])line(g,[[s*32,-168],[s*28,-120]],OUT,4);}});
read(1560,5996,'The lifeguard chair',['A whistle, a hat, and a notebook. "2:15, told Low Tides no drums in the water. 2:20, told them again."','Last page: "Everybody out. Counted 41 in, 41 out. Good day after all."'],{r:64,up:110,verb:'Climb'});
read(1700,6060,'A volleyball game','Score drawn in the sand: 14 to 14. Nobody will ever stop talking about this one.',{r:90});
for(const s of[0,190])prop({x:1700+s-95,y:6090,w:24,h:84,r:6,key:'vpole',paint(g){gShadow(g,3,2,8,3);box(g,-3,-78,6,80,1,'#8a5a32',2);}});
prop({x:1700,y:6091,w:196,h:80,fade:false,paint(g){g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.6;g.beginPath();for(let a=-92;a<=92;a+=11){g.moveTo(a,-72);g.lineTo(a,-40);}for(let b=-72;b<=-40;b+=8){g.moveTo(-94,b);g.lineTo(94,b);}g.stroke();line(g,[[-94,-73],[94,-73]],'#ffcf3b',4);}});
// tide pools
{const PO=[[250,5830,62,40],[400,5880,76,46],[545,5935,52,34],[200,5930,46,28]];paint('floor',130,5770,500,230,g=>{for(const[x,y,a,b]of PO){dot(g,x,y,a+16,b+13,'#8f899c',2.6);dot(g,x-5,y-5,a+8,b+6,'#a9a3b5');dot(g,x,y,a,b,'#3f93b2',2.4);dot(g,x,y+3,a-9,b-8,'#5fc0cf');}
  const R=seeded(12);for(const[x,y,a,b]of PO)for(let i=0;i<4;i++){const u=x+(R()-.5)*a*1.2,v=y+(R()-.5)*b;if(i%2){g.beginPath();for(let k=0;k<10;k++){const q=k%2?3.4:8;g.lineTo(u+cos(k*.628)*q,v+sin(k*.628)*q);}g.closePath();gInk(g,i===1?'#ff8a3d':'#e86ab0',1.6);}else for(let k=0;k<7;k++)line(g,[[u,v],[u+cos(k*.9)*7,v-3+sin(k*.9)*6]],'#c07bff',2.4);}});
 for(const[x,y,a,b]of PO)solid(x,y,min(a,b)-4);keepClear(130,5770,500,230);
 sight(340,5960,120,'The Tide Pools','Look, do not poke. Okay, poke ONE.');crabs(330,5980,110,6);
 let poke=0;live({x:400,y:5880,w:90,h:60,z:'under',update(dt){poke=max(0,poke-dt);},draw(g){const s=poke>0?.45:1+sin(T*1.6)*.08;for(let k=0;k<9;k++){const a=k*.7;line(g,[[400,5880],[400+cos(a)*17*s,5877+sin(a)*11*s]],OUT,6);line(g,[[400,5880],[400+cos(a)*17*s,5877+sin(a)*11*s]],'#7ed957',3.4);}dot(g,400,5879,6,4.6,'#ffcf3b',1.8);}});
 read(400,5912,'A sea flower',['Shloop! It hugs your finger, then decides you are not lunch.','Shloop. It remembers you.'],{r:70,verb:'Poke',act(){poke=1.6;float(400,5855,'shloop','#b6ff9b',1);}});
 read(200,5960,'A hermit crab','It is wearing a bottle cap. It looks embarrassed. You say it looks great.',{r:52});}
// skipping stones
{let st=null,best=0;live({x:1000,y:6380,w:700,h:600,z:'under',update(dt){if(!st)return;st.t+=dt*1.7;st.x+=dt*st.vx;st.y+=dt*170;if(st.t>=1){st.t=0;st.n--;st.k++;st.rings.push([st.x,st.y,0]);if(st.n<=0){best=max(best,st.k);float(st.x,st.y-16,st.k+(st.k===1?' skip. Plop.':' skips!'),'#fff',1.6);st.done=1;}}for(const r of st.rings)r[2]+=dt;if(st.done&&st.rings.every(r=>r[2]>1.2))st=null;},
  draw(g){if(!st)return;for(const[x,y,a]of st.rings)if(a<1.2){g.globalAlpha=1-a/1.2;g.strokeStyle='#fff';g.lineWidth=2.4;g.beginPath();g.ellipse(x,y,6+a*26,3+a*13,0,0,6.283);g.stroke();}g.globalAlpha=1;if(!st.done)dot(g,st.x,st.y-sin(st.t*PI)*22,5,3.4,'#6d6478',1.8);}});
 read(1010,6190,'Flat stones',null,{r:90,verb:'Skip stone',act(){if(st)return;st={x:P.x,y:shore(P.x)+16,vx:(random()-.5)*80,t:0,n:1+(random()*6|0),k:0,rings:[]};}});}
// a message in a bottle, washed up in the west
prop({x:830,y:6120,w:44,h:26,r:8,paint(g){gShadow(g,2,2,16,4);g.rotate(-.2);box(g,-15,-12,24,12,5,'#8fd0b0',2);box(g,8,-9,8,6,1,'#a8743f',1.6);box(g,-10,-9,13,6,1,'#fffbe6',1.2);}});
read(830,6126,'A message in a bottle','"HELLO. I AM ON A BOAT. IT IS A GOOD BOAT. WRITE BACK. Posy, age 7 and three quarters." The other side says "This is just the bathtub."',{r:54,verb:'Open'});
// buried up to the hat
prop({x:2180,y:6010,w:70,h:44,r:16,paint(g){dot(g,0,-2,28,12,'#d9b878',2.4);dot(g,0,-16,15,13,'#5fae6a',2.4);dot(g,0,-24,24,6,'#ffcf6b',2.2);box(g,-10,-36,20,12,4,'#ffcf6b',2.2);box(g,-12,-19,10,6,2,OUT,1);box(g,2,-19,10,6,2,OUT,1);}});
read(2180,6016,'Somebody buried in the sand',['It is a shambler. Only the head is showing. It has sunglasses on. It is so happy. You tiptoe.','"Mmmmrrrgh," it says. That means five more minutes.'],{r:54,verb:'Whisper'});
gulls(1320,5660,60,5);gulls(2740,5990,60,6);crabs(1500,6200,200,5);crabs(2600,6190,150,4);
CAMPS.push({x:1720,y:5730,name:'Driftwood Camp'});
for(const[x,y,a]of[[1640,5790,0],[1805,5790,1]])prop({x,y,w:92,h:34,r:15,key:'drift'+a,paint(g){gShadow(g,2,2,38,6);if(a)g.scale(-1,1);line(g,[[-34,-6],[0,-10],[34,-5]],OUT,16);line(g,[[-34,-6],[0,-10],[34,-5]],'#c9bba2',11);line(g,[[10,-9],[20,-22]],OUT,8);line(g,[[10,-9],[20,-22]],'#c9bba2',4);line(g,[[-24,-8],[4,-11]],'#a89a80',2);}});
CHESTS.push({x:120,y:5700,goo:50});

/* ================================================================
   WALT'S LITTLE ISLAND. The rocks behind the tide pools go somewhere
   ================================================================ */
sight(400,6500,110,'Walt\'s Thinking Spot','A chair, a thermos, and the best view in town.');
prop({x:440,y:6520,w:84,h:62,r:20,paint(g){gShadow(g,5,2,30,8);box(g,-24,-52,48,34,5,'#e84a4a',2.6);for(const a of[-12,0,12])line(g,[[a,-50],[a,-20]],'rgba(255,255,255,.7)',5);box(g,-26,-24,52,14,4,'#c93a3a',2.4);for(const s of[-22,22])line(g,[[s,-10],[s,0]],OUT,5);}});
read(440,6526,'Walt\'s list',['"Shells: done. Pie: done. Ring: done. Being brave: working on it."','The thermos has two cups. One is still in its wrapper.'],{r:54,verb:'Read'});
CHESTS.push({x:310,y:6545,goo:50});

/* ================================================================
   THE BOARDWALK
   ================================================================ */
area('The Boardwalk',1850,5250,1800,420);
planks(1850,5520,1660,112,1);planks(3640,5520,420,112,1);
for(let x=1880;x<4050;x+=210){if(x>3440&&x<3700)continue;prop({x,y:5640,w:40,h:120,r:7,key:'bwlamp',paint(g){gShadow(g,4,2,11,4);box(g,-3.5,-96,7,98,2,'#2f6f7a',2.2);dot(g,0,-104,11,11,'#fff3b0',2.6);box(g,-8,-118,16,6,2,'#2f6f7a',2);}});light(x,5560,130,.75,'#ffd66b');}
// a shop: the usual front, plus a striped awning
function shop(o){const c=o.awn;return home({y:5290,h:215,doors:[{side:'s',at:o.at||30,w:64}],...o,roof(g){const r={...o,y:5290,h:215,doors:[{side:'s',at:o.at||30,w:64}]};shopRoof(g,r);const fy=5290+215-46;if(o.top)o.top(g,o.x,5290,o.w);
 for(let a=o.x+(o.at||30)+72,i=0;a<o.x+o.w-20;a+=16,i++){g.beginPath();g.moveTo(a,fy+4);g.lineTo(a+16,fy+4);g.lineTo(a+17,fy+18);g.arc(a+9,fy+18,8,0,PI);g.closePath();gInk(g,i%2?'#fff':c,1.8);}}});}
// taffy: the machine never stopped
let taffy=1;shop({x:1900,w:250,sign:'SALTY\'S TAFFY',awn:'#ff9ad1',roofCol:'#ff9ad1',wallCol:'#fff0f5',f:[['counter',120,140,106,30,'#ffd9e8'],['shelf',176,26,54,48,'#c98b4e'],['crate',24,40,36,32]]});
live({x:2030,y:5370,w:130,h:110,z:'under',draw(g){box(g,1976,5344,18,50,3,'#8d95a8');box(g,2052,5344,18,50,3,'#8d95a8');const a=taffy?T*2.4:0,x1=1985+cos(a)*13,y1=5362+sin(a)*13,x2=2061-cos(a)*13,y2=5362+sin(a)*13;g.lineCap='round';for(const[w,c]of[[15,OUT],[11,'#ff9ad1'],[4,'#fff']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(2023,5362+sin(a*2)*16+10,x2,y2);g.stroke();}dot(g,x1,y1,5,5,'#c9cdd6',2);dot(g,x2,y2,5,5,'#c9cdd6',2);}});
wall(1976,5350,94,40,'rail');
read(2023,5408,'The taffy machine',['It has been pulling the same taffy since that night. It is the longest-pulled taffy in the world.','Click. The machine stops. It is so quiet. Click. That is better.'],{r:56,verb:'Switch',act(){taffy=1-taffy;}});
read(2075,5476,'Flavors','Strawberry. Banana. Lemon. Fish. "Fish" has a sign: "Stop asking. Yes, really."',{r:70});
// the Fry Hut now belongs to the gulls
shop({x:2180,w:230,sign:'FRY HUT',awn:'#ffcf3b',roofCol:'#e8a92f',wallCol:'#fff3c9',f:[['counter',104,112,104,30,'#ffcf3b'],['stove',120,28,84,34],['crate',24,36,34,30]],more(g,x,y){for(let i=0;i<22;i++)line(g,[[x+30+i*8,y+150+(i*37)%34],[x+38+i*8,y+146+(i*53)%36]],'#ffcf3b',3);}});
gulls(2290,5455,56,7,1);
sight(2280,5470,80,'Gull Headquarters','They run it now. The fries have never been better.');
read(2330,5440,'The menu',['Fries. Fries with fries. Under it, in beak scratches: MINE.','A gull is wearing the paper hat. You ask for a small fries. The gull says no.'],{r:54,verb:'Order',act(){float(2330,5395,'MINE.','#fff',1.4);}});
// lost and found: everybody's small things
shop({x:2440,w:250,sign:'LOST & FOUND',awn:'#4fc1ff',roofCol:'#4f81bd',wallCol:'#dcecf7',f:[['shelf',22,28,92,50],['shelf',134,28,94,50],['counter',120,126,106,30]],more(g,x,y){for(let i=0;i<9;i++)dot(g,x+30+i*13,y+104+(i%3)*8,5,3.4,C5[i%5],1.4);}});
sight(2560,5440,80,'The Lost and Found','Every summer in one little room.');
read(2510,5385,'The shelf',['One flipper. One flipper. One flipper. All left feet.','A jar of teeth. The label says "Tooth fairy: please call."','A teddy with a tag: "Found 1987. Still waiting. He is very patient."'],{r:56,verb:'Look'});
read(2610,5462,'The book','"Lost: my ring! Small box, blue. If found, tell NOBODY, especially Dot. Walt." Then, in red pen: "Found it. It was in my hat."',{r:52,verb:'Read'});
// the post office, with a rack of half-written cards
shop({x:2720,w:200,at:24,sign:'SEASIDE POST',awn:'#7ed957',roofCol:'#5fa84a',wallCol:'#eef7e0',f:[['counter',100,118,80,30],['shelf',96,28,84,44,'#e9dcc0']],more(g,x,y){for(let i=0;i<8;i++)box(g,x+28+(i%2)*24,y+50+(i/2|0)*20,19,14,1,['#9fd8ff','#ffd9a8','#fff','#ffb8c9'][i%4],1.6);}});
read(2770,5410,'Postcards nobody mailed',['"Dear Grandma, the sea is big. I ate sand. It was ok. Love, Theo."','"Dear Boss, I am never coming back. Haha! (See you Monday.)"','"Dear Me in ten years: do you have a boat yet? Get a boat."','"Dear Sis, tell Mom I DID wear sunscreen. PS, ow."'],{r:58,verb:'Read'});
// Captain Theo's: songs on Saturday
shop({x:2950,w:280,at:40,sign:'THE SEA SHANTY',awn:'#e84a4a',roofCol:'#8a3b52',wallCol:'#f0d8c8',f:[['table',40,110,40,28],['table',190,120,44,30],['counter',24,28,70,28,'#8a5a32']],more(g,x,y){slab(g,x+130,y+34,124,50,10,'#a8543f');line(g,[[x+192,y+76],[x+192,y+44]],OUT,4);dot(g,x+192,y+42,5,6,'#c9cdd6',2);}});
wall(3080,5324,60,46,'rail');wall(3154,5324,50,46,'rail');
let song=0;live({x:3140,y:5350,w:240,h:140,z:'over',update(dt){song=max(0,song-dt);if(song>0&&random()<dt*6)float(3090+random()*110,5360,'♪',C5[random()*5|0],1.1);},draw(){}});
read(3142,5392,'An open microphone',['You sing the pancake song. All of it. The empty chairs love it.','You sing it louder. A gull outside joins in. It only knows one word.'],{r:50,verb:'Sing',act(){song=3;}});
read(3010,5450,'Saturday\'s list','"1. The Low Tides (QUIET ones). 2. Captain Theo, whale noises. 3. Walt, one slow song, for a friend." The third one has a star.',{r:52,verb:'Read'});
// the carousel of sea animals
{const X=2330,Y=5830;let on=0,v=0,a=0;const K=['#4fc1ff','#ff9ad1','#ffcf3b','#7ed957','#c07bff','#ff8a3d'];
 paint('floor',X-170,Y-110,340,230,g=>{dot(g,X+6,Y+10,150,86,'rgba(10,0,25,.28)');dot(g,X,Y+7,148,84,'#a8543f',3);dot(g,X,Y,148,82,'#f3dcb0',3);dot(g,X,Y,128,68,'#e8c98a');for(let i=0;i<12;i++)line(g,[[X,Y],[X+cos(i*.5236)*146,Y+sin(i*.5236)*80]],'rgba(120,70,30,.25)',2);});
 solid(X,Y-4,40);keepClear(X-170,Y-170,340,290);
 const beast=(g,i,x,y,dir)=>{const c=K[i%6];g.save();g.translate(x,y);line(g,[[0,-62],[0,8]],OUT,5);line(g,[[0,-62],[0,8]],'#ffe27a',2.6);g.scale(dir,1);
  if(i%3===0){g.beginPath();g.ellipse(0,-14,20,11,0,0,6.283);gInk(g,c,2.4);poly(g,[[-17,-14],[-31,-24],[-30,-5]],c,2.2);poly(g,[[-4,-24],[6,-34],[8,-23]],c,2.2);dot(g,11,-17,2.2,2.2,OUT);}
  else if(i%3===1){line(g,[[-8,4],[-14,-4],[-4,-12],[2,-24],[10,-30]],OUT,15);line(g,[[-8,4],[-14,-4],[-4,-12],[2,-24],[10,-30]],c,10.5);line(g,[[10,-30],[21,-27]],OUT,9);line(g,[[10,-30],[21,-27]],c,5);dot(g,11,-32,2,2,OUT);}
  else{dot(g,0,-14,19,14,c,2.4);for(const s of[-1,1])dot(g,s*16,-3,7,5,lighter(c,.25),2);dot(g,20,-18,8,7,lighter(c,.25),2.2);dot(g,23,-20,1.8,1.8,OUT);}g.restore();};
 const ride=back=>g=>{for(let i=0;i<6;i++){const q=a+i*1.0472;if((sin(q)<0)!==back)continue;beast(g,i,X+cos(q)*104,Y+4+sin(q)*50+sin(a*3+i*2)*5*min(1,v*2),sin(q)>0?-1:1);}};
 live({x:X,y:Y-60,w:380,h:340,sortY:Y-50,update(dt){v+=((on?.75:0)-v)*dt*.7;a+=v*dt;if(on&&random()<dt*2)float(X-120+random()*240,Y-120,'♪',C5[random()*5|0],1.2);},draw:ride(true)});
 live({x:X,y:Y-70,w:380,h:380,sortY:Y+42,draw(g){g.globalAlpha=1;ride(false)(g);if(P.y<Y+30&&P.y>Y-150&&abs(P.x-X)<150)g.globalAlpha=.35;box(g,X-13,Y-92,26,92,3,'#fff',2.4);g.beginPath();g.moveTo(X-140,Y-78);g.quadraticCurveTo(X-60,Y-150,X,Y-176);g.quadraticCurveTo(X+60,Y-150,X+140,Y-78);for(let i=0;i<10;i++)g.quadraticCurveTo(X+140-i*28-14,Y-62,X+140-(i+1)*28,Y-78);g.closePath();g.fillStyle='#4aa5c9';g.fill();g.lineWidth=3;g.strokeStyle=OUT;g.stroke();for(const s of[-100,-44,16,72])poly(g,[[X+s,Y-73],[X+s+28,Y-73],[X+4,Y-172],[X-4,Y-172]],'#fff6dc');dot(g,X,Y-182,9,9,'#ffcf3b',2.6);for(let i=0;i<9;i++)circle(X-120+i*30,Y-82+(i%2)*3,3.6,on&&(i+floor(T*5))%2?'#fff':'#ffcf3b');}});
 prop({x:X+190,y:Y+40,w:44,h:64,r:12,paint(g){gShadow(g,4,2,16,5);box(g,-14,-44,28,46,4,'#e84a4a',2.6);box(g,-9,-38,18,14,2,'#1c1230',2);line(g,[[8,-44],[14,-58]],OUT,4);dot(g,14,-58,4,4,'#ffcf3b',1.8);}});
 read(X+190,Y+46,'The carousel',['Clunk. Lights! Music! The narwhal goes first. The narwhal always goes first.','Clunk. It slows down. The animals look a little sad about it.'],{r:62,up:76,verb:'Pull lever',act(){on=1-on;}});
 sight(X,Y+110,140,'The Sea-Go-Round','Ride a narwhal. Or a seahorse. Not the crab.');light(X,Y-40,220,.8,'#ffd66b');}
// a stuck ice cream cart
prop({x:2090,y:5745,w:90,h:110,r:22,paint(g){gShadow(g,6,2,34,9);for(const s of[-18,18])dot(g,s,-7,9,9,'#5b5668',2.4);box(g,-32,-46,64,36,5,'#fff',2.6);g.fillStyle='#ff9ad1';g.fillRect(-30,-30,60,6);line(g,[[0,-46],[0,-82]],OUT,4);g.beginPath();g.moveTo(-40,-74);g.quadraticCurveTo(0,-112,40,-74);g.closePath();gInk(g,'#4fe0c0',2.6);}});
read(2090,5750,'An ice cream cart',['All melted. It is soup now. You check if soup counts as ice cream. It does.','One cone left. You save it for later. Later is now.'],{r:56,up:90,verb:'Check'});

/* ---------- the long pier: rods still in, and something friendly at the end ---------- */
for(const y of[6300,6520,6740])for(const s of[0,1]){prop({x:2902+s*96,y,w:44,h:76,r:6,key:'rod'+s,fade:false,paint(g){if(s)g.scale(-1,1);box(g,-4,-20,8,22,1,'#7a5330',2);line(g,[[0,-14],[-16,-66]],OUT,4);line(g,[[0,-14],[-16,-66]],'#e8a92f',2);dot(g,-3,-24,4,4,'#c9cdd6',1.6);}});}
wall(2884,6330,14,510,'rail');wall(3002,6330,14,510,'rail');
prop({x:2920,y:6420,w:40,h:36,r:9,paint(g){gShadow(g,3,2,12,4);box(g,-10,-18,20,19,3,'#4f81bd',2.2);dot(g,0,-18,10,4,'#7fd3dc',2);poly(g,[[-3,-18],[3,-18],[0,-28]],'#ff8a3d',1.6);}});
read(2922,6424,'A bucket','One small fish and a note. "This is Kevin. He is NOT dinner. Theo."',{r:46});
sight(2950,6900,120,'The End of the Pier','After this it is only water. And whoever that is.');
read(2990,6560,'A bench with a name','A little brass plate. "For Marjorie, who liked it here." Somebody leaves a fresh shell every week.',{r:52,verb:'Read'});
prop({x:2985,y:6556,w:54,h:44,box:[-20,-12,40,12],down:6,paint(g){gShadow(g,2,2,22,5);box(g,-22,-34,44,14,2,'#a8743f',2.2);box(g,-22,-16,44,9,2,'#c98b4e',2.2);for(const s of[-17,17])line(g,[[s,-7],[s,0]],OUT,4);}});
{let wv=0;const X=3230,Y=6960;live({x:X,y:Y-40,w:160,h:200,z:'under',update(dt){wv=max(0,wv-dt);},draw(g){const up=wv>0?min(1,(4-wv)*2,wv*2):.16+sin(T*.8)*.05,h=110*up,s=wv>0?sin(T*7)*22:sin(T)*4;g.save();g.beginPath();g.rect(X-80,Y-150,160,150);g.clip();for(const[w,c]of[[30,OUT],[25,'#a06be0']]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(X,Y+20);g.quadraticCurveTo(X-14,Y-h*.6,X+s,Y-h);g.stroke();}if(up>.5)for(let i=1;i<4;i++)dot(g,X-9+s*i*.25,Y-h*i*.26,4.5,3.4,'#e0b8ff',1.4);g.restore();g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.ellipse(X,Y,24+sin(T*2)*3,8,0,0,6.283);g.stroke();}});
 read(3030,6920,'The water',['You wave at the sea. The sea waves back. WAIT.','You wave again. So does it. It has very good manners.','You both wave until your arm is tired. Only you have an arm that gets tired.'],{r:80,verb:'Wave',act(){wv=4;SAVE.flags.baywave=1;}});}
prop({x:2870,y:6900,w:44,h:78,r:10,paint(g){gShadow(g,4,2,14,5);line(g,[[-10,0],[0,-34]],OUT,5);line(g,[[10,0],[0,-34]],OUT,5);g.save();g.translate(0,-46);g.rotate(-.25);box(g,-19,-9,38,17,5,'#4aa5c9',2.6);box(g,14,-10,9,19,2,'#ffcf3b',2.2);g.restore();}});
read(2870,6906,'A spyglass on a stand',['East: a lighthouse with no light. Somebody left a mug on the railing.','Farther east: the highway goes out over the sea. Then it just stops going.','West: a tiny island with one red chair on it. How did a chair get there?','South: purple fog. Something out there is humming the pancake song.'],{r:50,up:80,verb:'Peek'});
light(2950,6400,120,.6,'#ffd66b');light(2950,6900,150,.7,'#ffd66b');gulls(2950,6880,70,4);

/* ================================================================
   THE HARBOR
   ================================================================ */
area('The Harbor',3800,5140,2000,1300);
sight(4400,5560,150,'Barnacle Harbor','Boats, ropes, and a very strong smell.');
board(4160,5130,['HARBOR','no running','no napping on nets'],170,'#2f6f7a','#fff');
CAMPS.push({x:4960,y:5700,name:'Harbor Camp'});
// the Rusty Anchor: the whole town ate here
home({x:3880,y:5190,w:330,h:220,sign:'THE RUSTY ANCHOR',wallCol:'#d8e6ea',roofCol:'#b5523f',doors:[{side:'s',at:130,w:68}],f:[['counter',26,60,190,28,'#c98b4e'],['stove',240,28,66,36],['table',40,130,50,34,'#fff'],['table',232,132,54,36,'#fff']],more(g,x,y){for(let i=0;i<4;i++)dot(g,x+54+i*42,y+104,9,7,'#e84a4a',2);for(const[a,b]of[[62,145],[254,148]]){dot(g,x+a,y+b,8,5,'#fff',1.6);dot(g,x+a,y+b,5,3,'#ff9a6b');}for(let i=0;i<7;i++)box(g,x+30+i*26,y+22,20,20,1,['#fff','#ffd9a8','#9fd8ff'][i%3],1.6);}});
sight(4045,5350,95,'The Rusty Anchor','Soup of the day: still soup.');
read(3950,5268,'Photos behind the counter',['Every birthday in Barnacle Bay for thirty years. Everyone is wearing the same paper hat.','Walt and Dot, the Fourth of July. They are both looking at each other. Neither one noticed.'],{r:56});
read(4145,5350,'A table for two','A card: "Saturday, 6:00. Reserved for Walt + 1." The candle is new. The +1 is underlined.',{r:52,verb:'Read'});
read(3960,5372,'Dev was here','"I smelled fries, so we took a little detour. It was birds. BIRDS, Eli. The noodles by the green house are NOT bad though. Dev"',{r:70,verb:'Read'});
// the harbor master
home({x:4500,y:5200,w:220,h:180,sign:'HARBOR MASTER',wallCol:'#fff',roofCol:'#2f6f7a',doors:[{side:'s',at:80,w:60}],f:[['counter',24,56,84,28,'#8a5a32'],['shelf',136,28,60,48],['sofa',22,112,46,40,'#2f6f7a']],more(g,x,y){box(g,x+34,y+22,60,24,1,'#9fd8ff',1.8);line(g,[[x+40,y+38],[x+56,y+30],[x+72,y+40],[x+88,y+28]],'#e8a92f',2);}});
let horn=0;read(4570,5300,'The big red button',['HOOOOOOOOOOONK. Every gull in the county leaves.','HOOOOONK. You are not even sorry.'],{r:52,verb:'Press',act(){horn=1;shake=9;scatter();float(4610,5170,'HOOOOOOONK','#ffcf3b',2);}});
read(4665,5300,'The boat book','"Out: nobody. In: everybody. The buses took all of us, even the parrot. The ferry can stay. She will be fine. She floats."',{r:50,verb:'Read'});
// the boat hospital
home({x:4980,y:5170,w:350,h:250,sign:'BOAT HOSPITAL',wallCol:'#d9c4a0',roofCol:'#7f8fa8',doors:[{side:'s',at:110,w:130}],f:[['shelf',22,28,70,46],['crate',24,150,38,34],['counter',262,34,64,30]],more(g,x,y){const a=x+185,b=y+118;dot(g,a,b+12,104,30,'rgba(10,0,25,.25)');g.beginPath();g.moveTo(a-104,b-8);g.quadraticCurveTo(a-80,b+30,a,b+31);g.quadraticCurveTo(a+80,b+30,a+112,b-18);g.quadraticCurveTo(a+60,b-34,a,b-34);g.quadraticCurveTo(a-70,b-34,a-104,b-8);g.closePath();gInk(g,'#fff',3);g.save();g.clip();g.fillStyle='#4fc1ff';g.fillRect(a-110,b+4,112,40);g.restore();dot(g,a,b-9,84,17,'#c98b4e',2.4);for(const s of[-44,0,44])box(g,a+s-6,b-25,12,32,2,'#8a5a32',2);box(g,x+258,y+190,18,16,2,'#4fc1ff',2);}});
wall(5075,5268,180,48,'rail');
sight(5160,5360,95,'The Boat Hospital','The patient is resting.');
read(5120,5342,'A boat, half blue',['The name is half painted too. It says "THE DOT". There is room for more letters. Or maybe that is all of it.','The brush is stiff as a stick. Someone will be mad about that.'],{r:62});
read(5262,5382,'The chart at the end of the bed','"Patient: small boat. Problem: hole. Medicine: wood. Visitors: Walt, every day."',{r:50,verb:'Read'});
// nets, crab pots, boats that bob
const pots=(x,y)=>prop({x,y,w:84,h:70,r:24,key:'pots',paint(g){gShadow(g,6,2,36,9);for(const[a,b]of[[-30,-26],[4,-26],[-14,-50]]){box(g,a,b,30,24,4,'#b98a4a',2.4);line(g,[[a+4,b+12],[a+26,b+12]],'rgba(50,30,15,.6)',2);for(const k of[8,15,22])line(g,[[a+k,b+3],[a+k,b+21]],'rgba(50,30,15,.5)',1.6);}dot(g,30,-4,7,7,'#e84a4a',2);}});
pots(4240,5900);pots(4830,5780);pots(4560,5590);pots(5460,5560);
{const X=3980,Y=5830;for(const s of[0,170])prop({x:X+s,y:Y,w:26,h:80,r:6,key:'netpole',paint(g){gShadow(g,3,2,8,3);box(g,-4,-74,8,76,1,'#7a5330',2);}});prop({x:X+85,y:Y+1,w:180,h:76,fade:false,paint(g){g.strokeStyle='#3f8a7a';g.lineWidth=1.8;for(let i=-9;i<9;i++){g.beginPath();g.moveTo(i*10,-68);g.quadraticCurveTo(i*10+14,-36,i*10+26,-6);g.stroke();g.beginPath();g.moveTo(i*10+18,-68);g.quadraticCurveTo(i*10+4,-36,i*10-8,-6);g.stroke();}for(let i=-4;i<5;i++)dot(g,i*20,-6,5,4,'#ff8a3d',1.6);}});
 read(X+85,Y+8,'A net full of holes','Someone was sewing it up. The needle is still in it. They did four holes. There are about a million.',{r:66});}
const rowboat=(x,y,c,name,w)=>live({x,y,w:150,h:90,z:'under',draw(g){const b=sin(T*1.4+x)*2.5;g.save();g.translate(x,y+b);g.rotate(sin(T*.9+y)*.03);dot(g,0,16,58,14,'rgba(10,30,70,.28)');g.beginPath();g.moveTo(-54,-6);g.quadraticCurveTo(-42,20,0,20);g.quadraticCurveTo(42,20,58,-12);g.quadraticCurveTo(30,-20,0,-20);g.quadraticCurveTo(-34,-20,-54,-6);g.closePath();gInk(g,c,2.6);dot(g,0,-6,42,10,'#c98b4e',2);for(const s of[-18,14])box(g,s-4,-16,9,19,2,'#8a5a32',1.8);gText(g,name,0,14,10,'#fff','900 ');g.restore();}});
rowboat(4240,6250,'#e84a4a','BOB');rowboat(4250,6400,'#4f81bd','ALSO BOB');rowboat(4630,6050,'#5fa84a','SOUP');rowboat(4860,6010,'#e8a92f','NAP TIME');rowboat(4640,6400,'#8064a2','OOPS');
read(4365,6440,'Five little boats',['Bob, Also Bob, Soup, Nap Time and Oops. Oops has a hole.','You ask Bob if he wants to go out. Bob bobs.'],{r:90});
// two houseboats
const hull=(x,y,w,h,c)=>paint('floor',x-24,y-16,w+48,h+50,g=>{rr(g,x-14,y-6,w+28,h+34,22);gInk(g,darker(c,.25),3);rr(g,x-14,y-10,w+28,h+24,20);gInk(g,c,2.6);});
hull(4412,6196,172,140,'#3f6f8a');hull(4782,6116,182,150,'#8a3b52');
home({x:4412,y:6200,w:172,h:134,wallCol:'#ffe9c9',roofCol:'#4aa59a',doors:[{side:'w',at:52,w:56}],f:[['bed',112,42,40,56,'#e8705a'],['stove',56,24,42,28]],more(g,x,y){for(let i=0;i<4;i++)dot(g,x+60+i*11,y+104,5,5,['#7ed957','#5fa84a'][i%2],1.6);}});
read(4500,6296,'Captain Theo\'s houseboat',['Tomato plants, a tiny stove, and a map of the whole ocean. Every place he went has a sticker. There is only one sticker. It is here.','A postcard to himself: "Do you have a boat yet?" Under it: "YES."'],{r:50});
home({x:4782,y:6120,w:182,h:144,wallCol:'#f3dce4',roofCol:'#8064a2',doors:[{side:'w',at:52,w:56}],f:[['sofa',106,88,60,40,'#ff9ad1'],['shelf',58,24,100,38]],more(g,x,y){dot(g,x+74,y+104,13,8,'#ff9ad1',2);dot(g,x+74,y+101,8,5,'#fff');}});
read(4870,6200,'Grandma Bea\'s houseboat',['Forty-one jars of buttons, sorted by mood. "Happy." "Grumpy." "Tuesday."','A bowl labeled MINMIN AND MOMO, WHEN THEY VISIT. So THAT is where they went on Sundays.'],{r:52});
sight(4570,6120,130,'Houseboat Row','Rent is cheap. You just might float away.');

/* ---------- the Maplewood Queen: a ferry that was about to leave ---------- */
paint('floor',4980,5800,780,360,g=>{const hullAt=(d,c)=>{g.beginPath();g.moveTo(5030,5850+d);g.lineTo(5600,5850+d);g.quadraticCurveTo(5700,5890+d,5736,5975+d);g.quadraticCurveTo(5700,6070+d,5600,6106+d);g.lineTo(5030,6106+d);g.quadraticCurveTo(5004,5975+d,5030,5850+d);g.closePath();gInk(g,c,3.2);};
 g.globalAlpha=.3;hullAt(44,'#0a1e46');g.globalAlpha=1;hullAt(26,'#1f4f7a');hullAt(14,'#e84a4a');hullAt(0,'#e9dcc0');for(let x=5046;x<5690;x+=16)line(g,[[x,5858],[x,6098]],'rgba(90,60,30,.18)',1.4);});
home({x:5080,y:5880,w:480,h:184,up:76,wallCol:'#fff',roofCol:'#e9eef5',floorCol:'#c9a878',doors:[{side:'n',at:150,w:90},{side:'s',at:360,w:64}],f:[['sofa',30,60,80,40,'#4f81bd'],['sofa',30,122,80,40,'#4f81bd'],['sofa',270,60,80,40,'#4f81bd'],['counter',398,44,62,30],['crate',208,130,40,34]],
 more(g,x,y){for(const[a,b,c]of[[126,132,'#e84a4a'],[150,140,'#5fa84a'],[174,130,'#ffcf3b'],[286,122,'#8064a2']]){box(g,x+a,y+b,20,24,3,c,2);line(g,[[x+a+6,y+b],[x+a+6,y+b-6],[x+a+14,y+b-6],[x+a+14,y+b]],OUT,2);}for(let i=0;i<4;i++)dot(g,x+408+i*14,y+56,4,4,'#fff',1.5);},
 roof(g){const x=5080,y=5880,w=480,h=184,t=y-70;g.fillStyle='#fff';g.fillRect(x,y+h-54,w,54);g.lineWidth=3;g.strokeStyle=OUT;g.strokeRect(x,y+h-54,w,54);for(let a=x+16;a<x+w-30;a+=38)if(a<x+330||a>x+430)box(g,a,y+h-40,26,20,9,'#ffdf8a',2.4);box(g,x+360,y+h-48,64,48,3,'#1c1230',2.6);
  box(g,x-6,y-14,w+12,h-36,5,'#e9eef5',3);for(let b=y+4;b<y+h-60;b+=20)line(g,[[x+4,b],[x+w-4,b]],'rgba(40,40,90,.1)',2);g.fillStyle='#e84a4a';g.fillRect(x-4,y+h-66,w+8,9);
  box(g,x+230,t+34,170,74,5,'#fff',3);for(let i=0;i<4;i++)box(g,x+242+i*38,t+62,30,26,3,'#7fc6e8',2.4);box(g,x+224,t+26,182,14,4,'#1f4f7a',2.6);
  box(g,x+96,t+4,50,96,6,'#e84a4a',3);g.fillStyle='#fff';g.fillRect(x+98,t+28,46,14);box(g,x+92,t,58,12,4,'#2a2140',2.6);
  for(const a of[x+30,x+430]){dot(g,a,y+60,13,13,'#ff8a3d',2.6);dot(g,a,y+60,6,6,'#e9eef5',2.2);}box(g,x+20,y+104,190,24,4,'#1f4f7a',2.4);gText(g,'MAPLEWOOD QUEEN',x+115,y+121,16,'#fff','900 ');}});
sight(5330,6000,170,'The Maplewood Queen','All aboard! ...Anybody aboard?');
wall(5030,5846,196,10,'rail');wall(5326,5846,344,10,'rail');
read(5255,6040,'Suitcases',['One is all snacks. One is all socks. One has a goldfish bowl with a sweater on it.','A tag: "If lost, return to Theo. If found, also Theo."'],{r:58,verb:'Peek'});
read(5505,5946,'The snack counter','Four hot chocolates, poured and lined up. Marshmallows and everything. The last one says "for the driver."',{r:74});
read(5180,5968,'The captain\'s speaker',['"Welcome aboard the Maplewood Queen." Your voice is EVERYWHERE. "Pancakes," you say. "Pancakes, pancakes, pancakes."','"This is your captain, Eli. We are not going anywhere. Thank you."'],{r:50,verb:'Talk',act(){float(5330,5830,'pancakes, pancakes...','#fff',2.4);scatter();}});
light(5275,5700,140,.7,'#ffd66b');light(4365,6100,140,.6,'#ffd66b');light(4735,6000,140,.6,'#ffd66b');light(4045,5430,130,.7,'#ffd66b');light(4610,5400,120,.6,'#ffd66b');light(5160,5440,130,.6,'#ffd66b');
think(4400,5760,130,'Boats! I call the blue one.');gulls(4560,5720,90,6);gulls(5480,5600,60,4);

/* ================================================================
   BARNACLE LIGHT, and Dot, who keeps it
   ================================================================ */
think(6092,5720,70,'Big rocks. Little legs. Okay.');
sight(6250,6470,190,'Barnacle Light','Tall. Stripy. And very, very dark.');
{const X=6300,Y=6370;const on=()=>SAVE.flags.barnacleLight;let ans=0;
 prop({x:X,y:Y,w:170,h:440,box:[-50,-44,100,44],paint(g){gShadow(g,20,2,78,18);const e=k=>54-k*22;for(let i=0;i<6;i++){const a=i/6,b=(i+1)/6;poly(g,[[-e(a),-a*320],[e(a),-a*320],[e(b),-b*320],[-e(b),-b*320]],i%2?'#e84a4a':'#fff');}
   poly(g,[[14,0],[e(0),0],[e(1),-320],[10,-320]],'rgba(40,10,70,.16)');g.beginPath();g.moveTo(-54,0);g.lineTo(-32,-320);g.lineTo(32,-320);g.lineTo(54,0);g.closePath();g.lineWidth=3.4;g.strokeStyle=OUT;g.stroke();
   box(g,-17,-46,34,48,14,'#2f6f7a',3);dot(g,9,-20,2.6,2.6,'#ffcf3b',1.2);for(const[a,b]of[[-6,-120],[4,-200],[-4,-270]])box(g,a-8,b,16,22,7,'#3b3a5c',2.4);
   box(g,-46,-336,92,16,3,'#2a2140',3);for(let i=-4;i<5;i++)line(g,[[i*10.5,-336],[i*10.5,-352]],OUT,2.4);line(g,[[-44,-353],[44,-353]],OUT,3.4);box(g,-25,-388,50,52,3,'#cfeaf5',3);line(g,[[-8,-386],[-8,-338]],OUT,2);line(g,[[8,-386],[8,-338]],OUT,2);poly(g,[[-34,-388],[0,-424],[34,-388]],'#e84a4a',3);dot(g,0,-428,5,5,'#ffcf3b',2.2);}});
 // the beam: two long soft triangles going around
 live({x:X,y:Y-300,w:1700,h:1300,z:'glow',draw(g){if(!on())return;const cy=Y-362,d=max(.18,darkness()),a=T*.7;for(const k of[0,PI]){const q=a+k,cx=cos(q),sy=sin(q)*.55;for(const[w,al]of[[95,.13],[48,.17]]){g.globalAlpha=al*d*1.7;g.fillStyle='#fff3b0';g.beginPath();g.moveTo(X,cy);g.lineTo(X+cx*820-sy*w*1.4,cy+sy*820+cx*w);g.lineTo(X+cx*820+sy*w*1.4,cy+sy*820-cx*w);g.fill();}}g.globalAlpha=.5;circle(X,cy,30,'#fff3b0');g.globalAlpha=1;circle(X,cy,11,'#fff');}});
 // far out in the fog, somebody answers
 live({x:6900,y:6760,w:300,h:200,z:'glow',update(dt){ans=max(0,ans-dt);},draw(g){if(!on())return;const q=T%9,b=q<1.8&&q%.6<.3;if(b){g.globalAlpha=.35;circle(6900,6760,26,'#ffe27a');g.globalAlpha=1;circle(6900,6760,5,'#fff');}}});
 read(X,Y+8,'Barnacle Light',['Ninety-nine steps. Up you go. Click. The whole sea lights up. Then, far out in the fog, one tiny light blinks back. Three times.','Ninety-nine steps again. The light is still on. So is the tiny one.'],{r:58,up:70,verb:'Climb',act(){if(!on()){SAVE.flags.barnacleLight=1;say('Barnacle Light is on!');shake=4;saveGame();}}});
 light(X,Y+20,170,.7,'#ffd66b');}
cottage({x:6010,y:6300,w:200,h:150,wallCol:'#fff',roofCol:'#e84a4a',f:[['bed',140,42,40,56,'#ffcf3b'],['table',50,60,44,30],['shelf',22,24,50,30]],more(g,x,y){box(g,x+92,y+24,26,24,1,'#fffbe6',1.8);g.fillStyle='#e84a4a';g.fillRect(x+107,y+37,6,6);dot(g,x+72,y+74,5,4,'#4fc1ff',1.6);}});
mail(5975,6440,'DOT','#e84a4a');
read(6090,6400,'Dot\'s lighthouse log',['"Purple sky. I turned the lamp OFF so nobody would sail toward it. Then I took the good biscuits and got on the bus."','"Tuesday. Walt waved from his porch. I waved back. He is too far away to see that I wave every day."'],{r:50,verb:'Read'});
read(6125,6385,'Dot\'s calendar','Saturday is circled. "Dinner, 6:00. If he does not ask, I will."',{r:36,verb:'Read'});
gulls(6430,6330,60,4);crabs(6250,6590,130,5);CHESTS.push({x:6500,y:6410,goo:50});

/* ================================================================
   THE OVERLOOK AND THE BROKEN BRIDGE
   ================================================================ */
{const X=7360,Y=5120;paint('floor',X-200,Y-60,400,120,g=>{const say2='MARRY ME DOT';g.save();g.font='900 46px Nunito,sans-serif';g.textAlign='center';g.setLineDash([5,7]);g.lineCap='round';g.lineWidth=6.5;g.strokeStyle='rgba(60,40,30,.5)';g.strokeText(say2,X+1,Y+18);g.lineWidth=4.6;g.strokeStyle='#fff0e6';g.strokeText(say2,X,Y+16);g.restore();});keepClear(X-210,Y-90,420,160);
 sight(X,Y,150,'The Overlook','So THAT is what all the shells were for.');
 prop({x:X+240,y:Y+4,w:88,h:50,r:14,down:22,paint(g){box(g,-32,-14,64,30,3,'#e84a4a',2.4);g.fillStyle='rgba(255,255,255,.6)';for(const a of[-22,-2,18])g.fillRect(a,-12,8,26);box(g,-8,-26,24,18,3,'#c98b4e',2.4);dot(g,-20,-4,8,5,'#ffcf6b',1.8);}});
 read(X+240,Y+8,'A picnic for two',['A pie. Dot\'s favorite. One slice is gone, and there are beak marks.','Under the basket is a small blue box. You do not open it. It is not yours. You tuck it somewhere dry.'],{r:58});
 think(X,Y-40,130,'Oh! OH. Oh, I hope she said yes.');}
prop({x:7090,y:5150,w:64,h:50,box:[-26,-12,52,12],down:6,paint(g){gShadow(g,2,2,28,5);box(g,-28,-38,56,15,2,'#2f6f7a',2.2);box(g,-28,-17,56,10,2,'#4aa59a',2.2);for(const s of[-22,22])line(g,[[s,-7],[s,0]],OUT,4);}});
read(7090,5156,'A bench','Scratched in the wood: "Ray + Lou." "Theo was here." "Theo was here again." You add one more.',{r:52,verb:'Scratch'});
gulls(7700,5110,70,4);
// Route 9 ran out over the sea. Now there's a bite in it
paint('floor',8230,5080,320,2120,(g,x0,y0,x1,y1)=>{
 const road=(a,b,top)=>{for(let y=Math.max(a,5100);y<b;y+=260)box(g,8302,y+190,30,60,3,'#8f8a9a',2.6),box(g,8448,y+190,30,60,3,'#8f8a9a',2.6);g.fillStyle='rgba(10,30,70,.3)';g.fillRect(8310,a+16,190,b-a);g.beginPath();const R=seeded(a);g.moveTo(8290,a);if(top)for(let x=8290;x<=8490;x+=20)g.lineTo(x,a+R()*26);else g.lineTo(8490,a);g.lineTo(8490,b);if(!top)for(let x=8490;x>=8290;x-=20)g.lineTo(x,b-R()*30);else g.lineTo(8290,b);g.closePath();gInk(g,'#4b4658',3);
  g.fillStyle='#c9c4d4';g.fillRect(8292,a+8,10,b-a-34);g.fillRect(8478,a+8,10,b-a-34);g.fillStyle='#ffcf3b';g.fillRect(8386,a+(top?30:4),3,b-a-(top?30:40));g.fillRect(8392,a+(top?30:4),3,b-a-(top?30:40));g.fillStyle='#fff';for(let y=a+30;y<b-50;y+=60){g.fillRect(8342,y,4,28);g.fillRect(8434,y,4,28);}};
 road(5090,5730,false);road(5960,7200,true);for(const[x,y]of[[8322,5790],[8440,5850],[8372,5900]]){poly(g,[[x-22,y],[x-12,y-20],[x+14,y-16],[x+24,y+6],[x,y+14]],'#5d586c',2.6);dot(g,x,y+16,32,8,'rgba(255,255,255,.5)');}});
mapArt(g=>{g.fillStyle='#6d6878';g.fillRect(8290,5100,200,620);g.fillRect(8290,5960,200,1240);});
wall(8284,5110,14,610,'rail');wall(8482,5110,14,610,'rail');wall(8290,5690,200,30,'rail');
CARS.push([8306,5150,36,74,'#4f81bd'],[8438,5250,36,74,'#ffcf3b'],[8306,5440,36,74,'#e8e8e8'],[8438,5535,36,74,'#d9534f']);
sight(8390,5610,120,'Where Route 9 Stops','The other half is right there. So close. So wet.');
read(8390,5655,'The end of the road',['You throw a pebble at the other side. Plip. Not even close.','On the far side somebody painted WE WILL COME BACK. The letters are huge.'],{r:70,verb:'Throw'});
paint('floor',8290,5990,200,140,g=>{gText(g,'WE WILL',8390,6050,34,'#fff','900 ');gText(g,'COME BACK',8390,6086,30,'#fff','900 ');});
read(8348,5490,'A little white car','The radio is on, very low. A map is taped to the wheel with a circle around "Grandma\'s." They turned around here.',{r:54});
think(8390,5420,80,'So that is why it was the buses.');
CHESTS.push({x:9380,y:5030,goo:50});read(9200,5090,'A tent for one','Somebody camped here to watch the stars. Their notebook has one new star in it, circled in purple. "That one is not on the chart."',{r:62});
prop({x:9200,y:5080,w:120,h:80,box:[-44,-34,88,34],paint(g){gShadow(g,8,2,52,10);poly(g,[[-52,0],[0,-66],[52,0]],'#ff8a3d',3);poly(g,[[-16,0],[0,-50],[16,0]],'#3a2140',2.4);}});
critters('firefly',2500,5200,300,12);critters('butterfly',500,5250,200,6);
})();

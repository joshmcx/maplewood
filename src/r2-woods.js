/* ================================================================
   WHISPER WOODS: the deep forest north of town.
   West side: the Grandmother Tree, the Painted Cave and the hot spring.
   Middle: Forest Road, the ranger station, the balloon, the lookout.
   East: Camp Pinecone, Pinecone Lake, and past the creek the Far Woods,
   where something enormous is taking a nap.
   ================================================================ */
(()=>{
area('Camp Pinecone',2270,-1740,790,840);
area('The Far Woods',3720,-1960,1080,1960);

/* ---------- small drawings used all over the woods ---------- */
function fern(g,x,y,s,col){
 g.lineCap='round';g.strokeStyle=col||'#3f8a45';
 for(const a of[-2.7,-2.15,-1.57,-1,-.45]){const X=x+Math.cos(a)*s,Y=y+Math.sin(a)*s*.75;g.lineWidth=s*.2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*s*.5,y+Math.sin(a)*s*.9-s*.2,X,Y);g.stroke();}
 g.strokeStyle='rgba(190,235,130,.45)';g.lineWidth=1.2;for(const a of[-2.15,-1.57,-1]){g.beginPath();g.moveTo(x,y-2);g.lineTo(x+Math.cos(a)*s*.7,y+Math.sin(a)*s*.7);g.stroke();}
}
function shroom(g,x,y,s,col){
 gOval(g,x+s*.2,y+1,s*.9,s*.3,'rgba(10,0,25,.25)');rr(g,x-s*.28,y-s*.9,s*.56,s,s*.2);gInk(g,'#f3e6d0',Math.max(1.2,s*.1));
 g.beginPath();g.ellipse(x,y-s*.85,s*.95,s*.75,0,Math.PI,0);g.closePath();gInk(g,col,Math.max(1.4,s*.11));
 for(const[a,b,r]of[[-.45,-1.1,.15],[.1,-1.33,.17],[.5,-1.03,.12]])gOval(g,x+a*s,y+b*s,r*s,r*s*.8,'rgba(255,255,255,.85)');
}
function bush(g,x,y,s,col,berry){
 gOval(g,x+3,y+2,s*1.15,s*.4,'rgba(10,0,25,.28)');const L=[[-.6,-.35,.5],[.6,-.35,.5],[0,-.6,.68]];
 g.fillStyle=OUT;for(const[a,b,r]of L){g.beginPath();g.arc(x+a*s,y+b*s,r*s+2,0,6.283);g.fill();}
 for(const[a,b,r]of L)gOval(g,x+a*s,y+b*s,r*s,r*s,col);for(const[a,b,r]of L)gOval(g,x+(a-.12)*s,y+(b-.18)*s,r*s*.5,r*s*.45,lighter(col,.2));
 if(berry)for(const[a,b]of[[-.7,-.2],[-.3,-.7],[.2,-.35],[.55,-.55],[.75,-.15],[0,-1]])gOval(g,x+a*s,y+b*s,2.6,2.6,berry);
}
function logArt(g,x,y,len,th,ang){ // a fallen log with moss, its cut end at the right
 g.save();g.translate(x,y);g.rotate(ang||0);gOval(g,4,th*.5,len*.54,th*.5,'rgba(10,0,25,.28)');
 rr(g,-len/2,-th/2,len,th,th*.4);gInk(g,'#7a5233',2.5);g.strokeStyle='rgba(40,20,10,.4)';g.lineWidth=1.6;for(let k=0;k<4;k++){const a=-len*.4+k*len*.2;g.beginPath();g.moveTo(a,th*.15);g.lineTo(a+len*.14,th*.2);g.stroke();}
 g.fillStyle='#6fae4a';g.beginPath();g.ellipse(-len*.18,-th*.32,len*.2,th*.22,0,0,6.283);g.ellipse(len*.16,-th*.36,len*.1,th*.16,0,0,6.283);g.fill();
 g.beginPath();g.ellipse(len/2-2,0,th*.3,th*.5,0,0,6.283);gInk(g,'#d9b27a',2);g.beginPath();g.ellipse(len/2-2,0,th*.14,th*.25,0,0,6.283);g.lineWidth=1.3;g.strokeStyle='#9a6b3a';g.stroke();g.restore();
}
function stone(g,x,y,a,b,col){
 gOval(g,x+4,y+b*.25,a*1.05,b*.75,'rgba(10,0,25,.28)');g.beginPath();g.moveTo(x-a,y+b*.3);g.lineTo(x-a*.75,y-b*.5);g.lineTo(x-a*.1,y-b);g.lineTo(x+a*.65,y-b*.65);g.lineTo(x+a,y+b*.2);g.lineTo(x+a*.4,y+b*.6);g.lineTo(x-a*.6,y+b*.6);g.closePath();gInk(g,col||'#8f8a9c',2.2);
 g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(x-a*.65,y-b*.4);g.lineTo(x-a*.1,y-b*.85);g.lineTo(x+a*.5,y-b*.5);g.lineTo(x-a*.1,y-b*.2);g.fill();
}
function puffs(g,L,dk,md,lt,o){ // leafy puffs: [x,y,r] in three shades
 g.fillStyle=OUT;for(const[a,b,r]of L){g.beginPath();g.arc(a,b,r+(o||2.6),0,6.283);g.fill();}
 for(const[a,b,r]of L)gOval(g,a,b,r,r,dk);for(const[a,b,r]of L)gOval(g,a-r*.12,b-r*.16,r*.84,r*.84,md);for(const[a,b,r]of L)gOval(g,a-r*.3,b-r*.36,r*.46,r*.42,lt);
}
function flowers(g,x,y,w,h,n,seed,cols){const R=seeded(seed);for(let i=0;i<n;i++){const a=x+R()*w,b=y+R()*h,c=(cols||['#ffd94a','#fff','#ff9ad1','#9fd8ff'])[i%(cols||[0,1,2,3]).length];g.strokeStyle='#3a7a34';g.lineWidth=1.5;g.beginPath();g.moveTo(a,b);g.lineTo(a,b+6);g.stroke();for(let k=0;k<5;k++)gOval(g,a+Math.cos(k*1.257)*2.6,b+Math.sin(k*1.257)*2.6,1.9,1.9,c);gOval(g,a,b,1.5,1.5,'#ffb03b');}}
function paper(g,x,y,r){g.save();g.translate(x,y);g.rotate(r||-.1);g.fillStyle='rgba(10,0,25,.25)';g.fillRect(-8,-9,20,24);g.fillStyle='#fff6dc';g.fillRect(-10,-12,20,24);g.lineWidth=1.8;g.strokeStyle=OUT;g.strokeRect(-10,-12,20,24);g.strokeStyle='#6f8fd0';g.lineWidth=1.4;for(let k=0;k<4;k++){g.beginPath();g.moveTo(-7,-7+k*5);g.lineTo(7-k%2*4,-7+k*5);g.stroke();}g.restore();}
const note=(x,y,r)=>paint('object',x-20,y-20,40,40,g=>paper(g,x,y,r));

// some things DO something first, and the words come a moment later, so the note doesn't cover the show
function later(o,ms,title,list){const t=list[(o.k=(o.k??-1)+1)%list.length];setTimeout(()=>{if(phase==='play'&&Math.hypot(P.x-o.x,P.y-o.y)<o.r+20)showNote(title,t);},ms);}
/* ---------- kinds of trees ---------- */
const pineArt=(cols,k0)=>(g,i)=>{ // tall, dark and pointy
 gOval(g,5,2,26,9,'rgba(10,0,25,.3)');g.beginPath();g.rect(-5,-20,10,22);gInk(g,'#5b3a22',2.4);
 const c=cols[i],H=[-104,-112,-98][i];
 for(let k=0;k<4;k++){const b=-10-k*22,t=k===3?H-2:b-44,w=29-k*5.5;g.beginPath();g.moveTo(-w,b);g.quadraticCurveTo(-w*.4,b-12,0,t);g.quadraticCurveTo(w*.4,b-12,w,b);g.quadraticCurveTo(w*.6,b+7,w*.33,b+1);g.quadraticCurveTo(0,b+9,-w*.33,b+1);g.quadraticCurveTo(-w*.6,b+7,-w,b);g.closePath();gInk(g,k%2?darker(c,.05):c,2.3);
  g.strokeStyle=lighter(c,.22);g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(-w*.62,b-6);g.lineTo(-w*.2,b-24);g.stroke();}
};
const T_={pine:[66,118,pineArt(['#2f6f45','#2a6248','#3a7a48']),.62],
 gpine:[66,118,pineArt(['#3a5a6c','#4a4a7a','#345a62']),.62],
 birch:[70,112,(g,i)=>{ // white trunks with golden leaves
  gOval(g,4,2,22,7,'rgba(10,0,25,.28)');
  for(const[a,b]of[[-5,-9],[6,4]]){g.beginPath();g.moveTo(a-3.5,1);g.lineTo(a+b*.4-3,-60);g.lineTo(a+b*.4+3,-60);g.lineTo(a+3.5,1);g.closePath();gInk(g,'#f2ede4',2.2);g.fillStyle='#4a3f4a';for(let k=0;k<5;k++)g.fillRect(a-3+(k%2)*3+b*.06*k,-10-k*10,4,2);}
  const p=[['#a8852a','#d9b23a','#f5db6a'],['#8a8f2e','#b9bf3e','#dfe37a'],['#b5782a','#e09a35','#ffc864']][i];puffs(g,[[-16,-58,15],[17,-62,16],[-9,-78,16],[11,-84,15],[0,-66,18]],...p);},.6],
 maple:[88,104,(g,i)=>{ // round autumn maples
  gOval(g,6,2,32,10,'rgba(10,0,25,.3)');g.beginPath();g.moveTo(-7,2);g.quadraticCurveTo(-4,-18,-6,-40);g.lineTo(6,-40);g.quadraticCurveTo(5,-18,8,2);g.closePath();gInk(g,'#6b4a2e',2.5);
  const p=[['#99401f','#d1602a','#f59a4a'],['#8a2a30','#bf3d3c','#ec7560'],['#a5701f','#dc9a2c','#ffcb5c']][i];puffs(g,[[-25,-44,17],[25,-44,17],[-20,-68,18],[20,-70,18],[0,-80,20],[0,-54,24]],...p);},.62],
};
for(const k in T_)treeKind(k,...T_[k]);
// thickets are three trees in one picture, so the woods look deep without slowing down
const mix=(list,sc)=>(g,i)=>{for(const[k,a,b,z]of list){g.save();g.translate(a,b);g.scale(z,z);T_[k][2](g,(i+Math.abs(a))%3|0);g.restore();}bush(g,-14,3,9,'#3a7a3c');};
treeKind('pines3',118,98,mix([['pine',-6,-12,.72],['pine',-34,-3,.78],['pine',28,0,.8]]),.95);
treeKind('mixed3',126,98,mix([['pine',4,-14,.72],['maple',-32,-2,.72],['birch',32,0,.76]]),.95);
treeKind('gloom3',118,98,mix([['gpine',2,-12,.72],['gpine',-32,-2,.76],['gpine',30,0,.8]]),.95);
// a tree that's a prop, for standing right behind the big landmarks
const shadeExtra=[];
function backTree(kind,x,y,i){const t=T_[kind];prop({x,y,w:t[0]+8,h:t[1]+4,r:17,key:'back'+kind+i,paint:g=>t[2](g,i)});shadeExtra.push({x,y,r:30});}
// tall props: real trees get drawn on top of props, so keep them out of the picture behind
function tall(o){keepClear(o.x-o.w/2+10,o.y-o.h+30,o.w-20,o.h+10);return prop(o);}

/* ---------- trails ---------- */
const TR=[];
function path(w,...p){TR.push(p);trail(p,w,'#a98a5c','#6f5b3a');for(let i=1;i<p.length;i++){const[a,b]=p[i-1],[c,d]=p[i],n=Math.ceil(Math.hypot(c-a,d-b)/70);for(let k=0;k<=n;k++)keepClear(a+(c-a)*k/n-w/2-8,b+(d-b)*k/n-10,w+16,w+42);}}
path(34,[1450,-400],[1250,-380],[1050,-290],[800,-265],[560,-300],[410,-370]);            // to the cave
path(30,[1450,-970],[1330,-960],[1180,-900],[950,-960],[800,-990],[660,-1000]);           // to the Grandmother Tree
path(26,[1420,-1500],[1280,-1420],[1160,-1370],[1080,-1240],[960,-1090],[800,-990]);      // past the fort
path(24,[800,-990],[960,-860],[1040,-740],[1040,-560],[1080,-420],[1050,-290]);           // hot spring trail
path(18,[480,-1010],[300,-960],[170,-860],[140,-740],[260,-740],[400,-750]);              // the sneaky one behind the cliff
path(34,[1540,-1440],[1750,-1390],[1980,-1420],[2200,-1350],[2420,-1370],[2560,-1370]);   // ranger station to camp
path(34,[1540,-720],[1700,-740],[1950,-640],[2110,-500],[2225,-492],[2500,-440],[2900,-400],[3250,-460],[3470,-455]); // past the lookout to the log bridge
path(30,[2225,-492],[2420,-620],[2560,-800],[2620,-960],[2620,-1190]);                    // lookout to camp
path(34,[3610,-455],[3800,-500],[3960,-620],[4120,-790],[4210,-960],[4330,-1140]);        // to the giant
path(26,[2940,-1470],[2990,-1600],[3150,-1720],[3450,-1750],[3750,-1720],[4000,-1600],[4070,-1400],[4060,-1200],[4210,-960]); // around the lake
path(20,[2900,-400],[2960,-280],[2830,-180],[2840,-40]);                                  // back down to Oak Street
path(20,[1540,-190],[1700,-170],[1900,-140]);                                             // bigfoot's photo spot
path(20,[800,-265],[780,-190],[760,-110]);                                                // bees
path(22,[3960,-620],[4100,-460],[4230,-330],[4350,-260]);                                 // glowcaps
path(18,[2080,-1420],[2080,-1520]);                                                       // tire swing

/* ---------- the forest itself ---------- */
// thick where the wave is high, open where it's low
const SEG=[];for(const p of TR)for(let i=1;i<p.length;i++)SEG.push([...p[i-1],...p[i]]);
const onTrail=(x,y,d)=>SEG.some(([a,b,c,e])=>{const l=(c-a)**2+(e-b)**2,t=clamp(((x-a)*(c-a)+(y-b)*(e-b))/l,0,1);return Math.hypot(a+(c-a)*t-x,b+(e-b)*t-y)<d;});
// trails run between walls of trees, but a tree just south of a trail would hide it
const hug=(x,y)=>Math.sin(x*12.9+y*7.8)>-.35&&onTrail(x,y,150)&&!onTrail(x,y-45,58);
const thick=(x,y)=>Math.sin(x/165+Math.sin(y/230)*2)+Math.sin(y/140+Math.sin(x/260)*1.7);
for(let y=-1970,k=0;y<-70;y+=54,k++){ // planted in rows from back to front, so near trees cover far ones
 const lim=y>-220?.2:-.95,G=(x,w,n,kinds,s)=>grove({x,y,w,h:54,n,kinds,size:[29,37],gap:-7,seed:k*53+s,inside:(a,b)=>(thick(a,b)>lim||hug(a,b))&&!onTrail(a,b-40,42)});
 const deep=y<-1150;
 G(20,1430,17,deep?['pines3','pine','maple','mixed3']:['mixed3','maple','birch','leafy','mixed3'],1);
 G(1550,1450,18,deep?['pines3','pine','pine','birch']:['pines3','pine','mixed3','maple'],2);
 G(3000,800,11,['pines3','pine','mixed3','birch'],3);G(3750,1030,15,['gloom3','gpine','leafy','gloom3','dead'],4);
}
// the ground gets dark and leafy under the trees
paint('ground',0,-2000,4800,2050,(g,x0,y0,x1,y1)=>{
 const near=trees.filter(t=>t.y<-50&&t.x>x0-110&&t.x<x1+110&&t.y>y0-110&&t.y<y1+110).concat(shadeExtra);
 for(const[k,c]of[[3,'rgba(28,58,34,.3)'],[2.1,'rgba(40,42,24,.34)'],[1.35,'rgba(48,34,20,.3)']]){g.fillStyle=c;g.beginPath();for(const t of near){const r=t.r*k;g.moveTo(t.x+r,t.y+6);g.ellipse(t.x,t.y+6,r,r*.72,0,0,6.283);}g.fill('nonzero');}
 for(const t of near){const R=seeded(t.x*7+t.y),red=t.sprite==='maple'||t.sprite==='mixed3';for(let i=0;i<(red?16:8);i++){const a=R()*6.283,d=t.r*(.6+R()*1.7);g.fillStyle=(red?['#d1602a','#e8a03a','#b8433a']:['#8a6a3a','#6f5a30','#a58a45'])[i%3];g.beginPath();g.ellipse(t.x+Math.cos(a)*d,t.y+Math.sin(a)*d*.7+8,3.4,2,R()*3,0,6.283);g.fill();}}
});
// ferns, mushrooms, berries and logs between the trees. The list is made once, the first time it's needed
let bits=null;
function makeBits(){
 const R=seeded(4242);bits=[];
 for(let i=0;i<5200&&bits.length<1900;i++){const x=30+R()*4740,y=-1960+R()*1900,q=R(),z=R();
  if(KIT.clear.some(b=>inBox(x,y,b,14))||wet(x,y,40)||Math.abs(x-creekX(y))<(y>-1010?95:0)||ROADS.some(a=>inBox(x,y,R2(a),26))||trees.some(t=>Math.hypot(t.x-x,t.y-y)<t.r*.9))continue;
  if(thick(x,y)<-.9&&q<.6)continue;bits.push({x,y,q,z});}
 bits.sort((a,b)=>a.y-b.y);
}
for(let cx=0;cx<10;cx++)for(let cy=0;cy<4;cy++)paint('object',cx*480-40,-2000+cy*500-50,560,cy===3?550:600,g=>{
 if(!bits)makeBits();const x0=cx*480,y0=-2000+cy*500;
 for(const{x,y,q,z}of bits){if(x<x0-40||x>x0+520||y<y0-20||y>y0+530||y>-14)continue;const gl=x>3950;
  g.save();
  if(q<.5)fern(g,x,y,13+z*11,gl?['#4a6f7a','#5a5a8a'][z*2|0]:['#3f8a45','#4d9a42','#2f7548'][z*3|0]);
  else if(q<.66)bush(g,x,y,12+z*9,gl?'#44607a':['#2f6a35','#3d7a35'][z*2|0],z>.55?(gl?'#c78bff':['#e84a4a','#5b6fe0'][(z*20|0)%2]):null);
  else if(q<.8){const c=gl?'#5ff2d0':['#e84a4a','#d38b3a','#f3e0b8'][z*3|0];shroom(g,x,y,7+z*5,c);shroom(g,x+11,y+4,5+z*2,c);}
  else if(q<.87)stone(g,x,y,10+z*10,8+z*7);
  else if(q<.9)logArt(g,x,y,40+z*20,13,z-.5);
  else{g.beginPath();g.rect(x-9,y-9,18,11);gInk(g,'#7a5233',2);g.beginPath();g.ellipse(x,y-9,9,4.5,0,0,6.283);gInk(g,'#d9b27a',2);g.beginPath();g.ellipse(x,y-9,4,2,0,0,6.283);g.lineWidth=1.2;g.strokeStyle='#9a6b3a';g.stroke();} // stump
  g.restore();}
});
// clearings: open grass, warm light, and slow sunbeams
const beams=[];
function clearing(x,y,rx,ry,n){
 keepClear(x-rx*.8,y-ry*.75,rx*1.6,ry*1.5+20);
 paint('ground',x-rx-10,y-ry-10,rx*2+20,ry*2+20,g=>{for(const[k,a]of[[1,.09],[.75,.1],[.5,.09]])gOval(g,x,y,rx*k,ry*k,`rgba(225,235,120,${a})`);flowers(g,x-rx*.7,y-ry*.65,rx*1.4,ry*1.3,n??14,x*3+y);});
 beams.push([x-rx*.35,y+ry*.2,46],[x+rx*.25,y+ry*.45,34]);
}
live({x:2400,y:-1000,w:4800,h:2000,z:'over',draw(g){
 const L=camX-150,Rr=camX+W/zoom+150,U=camY-60,D=camY+H/zoom+340,dk=darkness();
 if(dk<.3)for(const[x,y,w]of beams)if(x>L&&x<Rr&&y>U&&y<D){g.globalAlpha=(.1+.045*Math.sin(T*.6+x))*(1-dk*3);g.fillStyle='#fff3a8';g.beginPath();g.moveTo(x+110,y-300);g.lineTo(x+110+w*.6,y-300);g.lineTo(x+w,y);g.lineTo(x-w,y);g.fill();}
 g.globalAlpha=1; // drifting leaves
 const vw=W/zoom+80,vh=H/zoom+80;for(let i=0;i<12;i++){const px=i*197+T*(14+i%4*5)+Math.sin(T*.9+i)*30,py=i*131+T*(26+i%3*9),x=camX-40+((px-camX)%vw+vw)%vw,y=camY-40+((py-camY)%vh+vh)%vh;if(y>-20||x>4780)continue;
  g.fillStyle=['#e8a03a','#d1602a','#d9c24a','#b8433a'][i%4];g.beginPath();g.ellipse(x,y,5,2.2+Math.abs(Math.sin(T*2+i))*1.6,T*1.3+i,0,6.283);g.fill();}
}});
// shy eyes that blink in the bushes at night, and shut when Eli comes close
const EYES=[[1310,-1190],[1700,-1010],[860,-700],[2420,-250],[3020,-660],[2050,-300],[3870,-1010],[4500,-820],[330,-1240],[2030,-1700],[1230,-160],[4060,-190]];
live({x:2400,y:-1000,w:4800,h:2000,z:'glow',draw(g){if(!night())return;for(const[x,y]of EYES){const d=Math.hypot(P.x-x,P.y-y);if(d<130||d>800||Math.sin(T*.7+x)>.93)continue;for(const o of[-6,6]){g.fillStyle='#ffe27a';g.beginPath();g.ellipse(x+o,y,4,4.6,0,0,6.283);g.fill();g.fillStyle='#1a0d2b';g.fillRect(x+o-1+(P.x-x)/d*1.6,y-3,2,6);}}}});

/* ---------- the gate over Forest Road ---------- */
tall({x:1495,y:-110,w:250,h:150,box:[[-118,-16,26,18],[92,-16,26,18]],paint(g){
 for(const s of[-105,105]){gOval(g,s+5,2,20,7,'rgba(10,0,25,.3)');rr(g,s-11,-118,22,120,5);gInk(g,'#7a5233',3);g.fillStyle='#6fae4a';g.fillRect(s-9,-14,9,12);stone(g,s-10,2,13,9);stone(g,s+12,3,11,8);}
 rr(g,-122,-138,244,34,8);gInk(g,'#a8743f',3);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(-114,-134,228,5);gText(g,'WHISPER WOODS',0,-113,22,'#fff6dc','900 ');rr(g,-52,-102,104,18,4);gInk(g,'#e7c37d',2);gText(g,'please whisper',0,-89,12,'#4a2a10');
}});
think(1495,-240,130,'It got quiet. Too quiet. Hello?');
light(1495,-110,110,.5,'#ffcf6b');

/* ---------- giant footprints: they start on the road and go a very long way ---------- */
const FEET=[[1495,-560],[1700,-460],[1950,-380],[2250,-330],[2600,-300],[2950,-330],[3250,-320],[3450,-320],[3690,-320],[3920,-370],[4180,-530],[4400,-700],[4440,-900],[4390,-1080]];
{let s=1,left=0;for(let i=1;i<FEET.length;i++){const[a,b]=FEET[i-1],[c,d]=FEET[i],len=Math.hypot(c-a,d-b),an=Math.atan2(d-b,c-a);
 for(;left<len;left+=112){const x=a+(c-a)*left/len-Math.sin(an)*30*s,y=b+(d-b)*left/len+Math.cos(an)*30*s,f=s;s=-s;if(Math.abs(x-creekX(y))<110)continue;
  keepClear(x-50,y-40,100,80);paint('object',x-66,y-66,132,132,g=>{g.save();g.translate(x,y);g.rotate(an);
   g.fillStyle='rgba(28,20,34,.42)';g.beginPath();g.ellipse(-8,0,40,24,0,0,6.283);for(const[p,q,r]of[[36,-20*f,10],[44,-6*f,8],[43,7*f,7],[38,18*f,6]]){g.moveTo(p+r,q);g.arc(p,q,r,0,6.283);}g.fill();
   g.fillStyle='rgba(12,6,20,.28)';g.beginPath();g.ellipse(-12,-3,30,16,0,0,6.283);g.fill();g.strokeStyle='rgba(200,220,150,.3)';g.lineWidth=2.5;g.beginPath();g.ellipse(-8,0,41,25,0,.3,2.8);g.stroke();g.restore();});}
 left-=len;}}
thing({x:1580,y:-520,r:70,up:10,title:'Giant footprint',text:['It is as big as a bathtub. The toes point east.','Eli puts his foot next to it. His foot looks like a peanut.']});
think(1600,-520,90,'That is... a very big shoe size.');

/* ---------- ranger station and the trailhead ---------- */
keepClear(1330,-1660,340,330);
openEnd(1495,-1530,190);for(const[k,c]of[[7,'#6f5b3a'],[0,'#a89a7a']])paint(k?'pathEdge':'pathTop',1300,-1720,640,340,g=>{gOval(g,1495,-1545,158+k,118+k,c);gOval(g,1420,-1500,90+k,80+k,c);gOval(g,1580,-1470,80+k,60+k,c);if(k)return;const R=seeded(8);for(let i=0;i<110;i++){g.fillStyle=R()<.5?'#c4b895':'#8a7d60';g.fillRect(1370+R()*250,-1640+R()*190,3,3);}});
CARS.push([1376,-1530,36,74,'#3f8a55']);
room({x:1660,y:-1720,w:270,h:190,doors:[{side:'s',at:100,w:64}],sign:'RANGER',signCol:'#3f7a4a',signInk:'#fff6dc',roofCol:'#4d7a48',wallCol:'#b98a5a',floor(g){
 rr(g,1690,-1672,100,34,4);gInk(g,'#8a5a32',2.5);paper(g,1725,-1656,.1);paper(g,1758,-1658,-.2);rr(g,1700,-1668,14,18,3);gInk(g,'#e84a4a',2);     // desk and mug
 rr(g,1840,-1700,70,46,3);gInk(g,'#e7d9a8',2.5);g.strokeStyle='#4f9a4a';g.lineWidth=4;g.beginPath();g.moveTo(1846,-1668);g.quadraticCurveTo(1870,-1696,1904,-1672);g.stroke();gOval(g,1884,-1686,5,4,'#3f86ad');  // wall map
 rr(g,1862,-1600,46,44,4);gInk(g,'#8f3f3a',2.5);g.fillStyle='#fff';g.fillRect(1866,-1597,38,12);                                                  // cot
 gOval(g,1795,-1600,44,18,'#7a9a5a');gOval(g,1795,-1600,34,12,'#a5bd7a');
 for(let k=0;k<3;k++){g.beginPath();g.rect(1684,-1618+k*20,26,16);gInk(g,['#d38b3a','#4f81bd','#c0504d'][k],2);}
}});
wall(1688,-1674,104,36);wall(1862,-1602,46,48);
sight(1790,-1590,130,'Ranger Station','The ranger wrote down everything. EVERYTHING.');
thing({x:1740,y:-1630,r:58,verb:'Read',title:"Ranger Dale's logbook",text:[
 'Mon 8:02. Saw a squirrel. 8:03. Same squirrel. 8:04. He has seen me too.',
 'Tue. Footprint found on road. Measured it with my truck. It is one truck long.',
 'Wed. Someone keeps snoring at night. It is not me. I stayed up to check.',
 'Thu. My bigfoot suit is missing from the closet. No further comment.',
 'Fri. Purple cloud. Drove 14 campers to the buses. Left pancakes on. Sorry, stove.']});
light(1790,-1610,150,.8,'#ffcf6b');
thing({x:1885,y:-1575,r:44,verb:'Radio',title:'Crackly radio',act(){float(1885,-1610,'kssshhh','#9fd8ff',1.5);},text:['"...bus nine to Ranger Dale... we are one kid short... no, four..."','"...kssh... has anybody fed the lake? I mean the ducks. Has anybody fed the ducks?"']});
// the big trail map
tall({x:1500,y:-1580,w:170,h:120,box:[-70,-14,140,14],paint(g){for(const s of[-60,60]){rr(g,s-6,-84,12,86,3);gInk(g,'#7a5233',2.5);}rr(g,-76,-104,152,72,5);gInk(g,'#e7d9a8',3);g.beginPath();g.moveTo(-86,-102);g.lineTo(0,-120);g.lineTo(86,-102);g.closePath();gInk(g,'#4d7a48',2.5);
 g.fillStyle='#7fb86a';g.fillRect(-68,-98,136,60);g.strokeStyle='#a5814f';g.lineWidth=3;g.beginPath();g.moveTo(-22,-38);g.lineTo(-22,-84);g.moveTo(-22,-60);g.lineTo(-52,-74);g.moveTo(-22,-56);g.lineTo(2,-50);g.lineTo(18,-74);g.stroke();gOval(g,36,-78,14,9,'#3f86ad');gOval(g,-54,-76,7,7,'#2f6a35');gOval(g,18,-76,4,4,'#e84a4a');gOval(g,2,-50,4,4,'#e84a4a');gOval(g,-22,-84,5,5,GOLD);gText(g,'?',58,-54,18,'#7a3bd6','900 ');}});
thing({x:1500,y:-1550,r:66,up:110,verb:'Read',title:'Trail map',text:['You are here. West: the Grandmother Tree. South west: cave and falls. East: Camp Pinecone.','Someone drew a big ? past the creek, and wrote "it SNORES".']});
note(1590,-1540,.15);thing({x:1590,y:-1540,r:48,up:20,verb:'Read',title:'Note from Maya',text:'Plan: sleep at Camp Pinecone. It has beds AND a bell. Jun brought tools. Dev brought one marshmallow. He says there were more. M.'});
prop({x:1420,y:-1590,w:50,h:70,r:8,paint(g){rr(g,-4,-50,8,52,2);gInk(g,'#7a5233',2);rr(g,-19,-64,38,34,2);gInk(g,'#fff6dc',2);gText(g,'LOST CAT',0,-55,7.5,'#c0392b','900 ');gOval(g,0,-42,10,8,'#8b6a45');for(const s of[-1,1]){g.fillStyle='#8b6a45';g.beginPath();g.moveTo(s*9,-45);g.lineTo(s*8,-53);g.lineTo(s*2,-49);g.fill();gOval(g,s*4,-43,1.6,2,'#1a0d2b');}}});

/* ---------- the Grandmother Tree: a giant with a room inside ---------- */
const GT={x:500,y:-1240,w:280,h:200};
keepClear(230,-1830,820,820);
paint('ground',180,-1860,920,900,g=>{for(const[k,c]of[[1,'rgba(28,58,34,.3)'],[.82,'rgba(40,42,24,.3)'],[.6,'rgba(48,34,20,.28)']])gOval(g,640,-1300,440*k,400*k,c);const R=seeded(12);for(let i=0;i<260;i++){g.fillStyle=['#e0a83a','#c8692e','#8f9a3a','#a5472e'][i%4];g.beginPath();g.ellipse(250+R()*780,-1790+R()*770,4,2.3,R()*3,0,6.283);g.fill();}});
paint('object',300,-1300,680,330,g=>{ // roots as thick as cars
 for(const[a,b,c,d,e,f,w]of[[520,-1080,440,-1040,340,-1050,30],[560,-1050,520,-1000,430,-985,24],[760,-1080,850,-1050,950,-1080,30],[730,-1050,790,-1005,870,-1012,22],[510,-1180,420,-1180,350,-1220,26],[770,-1180,860,-1190,930,-1240,26]])
  for(const[q,col]of[[6,OUT],[0,'#6f4c30'],[-w*.6,'#8a6440']]){g.lineCap='round';g.strokeStyle=col;g.lineWidth=w+q;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(c,d,e,f);g.stroke();}
 for(const[x,y,s]of[[430,-1016,13],[448,-1010,9],[876,-1034,14],[895,-1028,9],[375,-1185,12]])shroom(g,x,y,s,'#e84a4a');
});
for(const[x,y,r]of[[460,-1060,16],[400,-1050,14],[350,-1050,12],[485,-1005,12],[440,-988,10],[830,-1062,16],[890,-1066,14],[940,-1078,12],[800,-1020,11],[850,-1012,10],[430,-1190,14],[370,-1210,12],[840,-1194,14],[905,-1225,12]])solid(x,y,r);
room({...GT,up:150,doors:[{side:'s',at:106,w:68}],wallCol:'#7d5636',floorCol:'#8a6440',plain:true,roofCol:'#377a35',floor(g){
 const{x,y,w,h}=GT;g.strokeStyle='rgba(60,34,16,.35)';g.lineWidth=2;for(let k=1;k<7;k++){g.beginPath();g.ellipse(x+w/2,y+h*.6,k*24,k*15,0,0,6.283);g.stroke();}
 gOval(g,700,-1130,46,24,OUT);gOval(g,700,-1131,43,21,'#c8692e');gOval(g,694,-1136,30,12,'#e0a83a');              // a bed of leaves
 rr(g,524,-1192,84,20,3);gInk(g,'#a8743f',2.4);for(let k=0;k<5;k++){gOval(g,534+k*16,-1197,6,7,OUT);gOval(g,534+k*16,-1196,4.4,5.4,['#c9863a','#8fbf5a','#c9863a','#e84a4a','#c9863a'][k]);}    // shelf of acorns
 g.strokeStyle='#d9b27a';g.lineWidth=4;g.beginPath();g.moveTo(640,-1222);g.lineTo(640,-1150);g.moveTo(662,-1222);g.lineTo(662,-1150);for(let k=0;k<6;k++){g.moveTo(640,-1214+k*12);g.lineTo(662,-1214+k*12);}g.stroke();
 gOval(g,560,-1110,24,13,OUT);gOval(g,560,-1112,22,11,'#d9b27a');paper(g,560,-1114,.2);
},roof(g){ // the trunk, from the roots up to the first branches
 const{x,y,w,h}=GT,b=y+h;g.beginPath();g.moveTo(x-18,b);g.quadraticCurveTo(x-4,b-70,x-4,y);g.quadraticCurveTo(x+6,y-70,x+14,y-150);g.lineTo(x+w-14,y-150);g.quadraticCurveTo(x+w-6,y-70,x+w+4,y);g.quadraticCurveTo(x+w+4,b-70,x+w+18,b);g.closePath();gInk(g,'#7a5233',4);
 g.fillStyle='#8f6844';g.beginPath();g.moveTo(x+10,b-4);g.quadraticCurveTo(x+54,b-100,x+46,y-146);g.lineTo(x+92,y-146);g.quadraticCurveTo(x+96,b-110,x+66,b-4);g.fill();
 g.strokeStyle='rgba(45,24,12,.5)';g.lineWidth=4;g.lineCap='round';const R=seeded(5);for(let i=0;i<15;i++){const a=x+42+R()*(w-84),c=y-130+R()*220;g.beginPath();g.moveTo(a,c);g.quadraticCurveTo(a+8,c+24,a-2,c+46);g.stroke();}
 g.beginPath();g.moveTo(x+102,b);g.lineTo(x+102,b-46);g.quadraticCurveTo(x+140,b-108,x+178,b-46);g.lineTo(x+178,b);g.closePath();gInk(g,'#1c1230',4);            // the hollow
 for(const s of[-1,1]){gOval(g,x+140+s*44,b-140,17,13,OUT);gOval(g,x+140+s*44,b-138,13,9,'#3a2417');gOval(g,x+140+s*44+3,b-140,4,4,'#ffe27a');g.strokeStyle=OUT;g.lineWidth=6;g.beginPath();g.moveTo(x+140+s*66,b-152);g.quadraticCurveTo(x+140+s*46,b-172,x+140+s*24,b-168);g.stroke();} // a kind old face
 g.beginPath();g.ellipse(x+140,b-122,14,16,0,0,6.283);gInk(g,'#8f6844',3);for(const s of[-1,1])gOval(g,x+140+s*70,b-112,13,8,'rgba(230,120,90,.45)');
 g.fillStyle='#6fae4a';for(const[a,c,p]of[[30,-30,24],[60,-14,16],[230,-40,22],[214,-14,14]]){g.beginPath();g.ellipse(x+a,b+c,p,p*.6,0,0,6.283);g.fill();}
}});
prop({x:640,y:-1039,w:880,h:800,fade:true,paint(g){ // the crown
 const L=[],R=seeded(91);for(let i=0;i<13;i++){const a=i/13*6.283;L.push([Math.cos(a)*(318+R()*30),-520+Math.sin(a)*(150+R()*22),82+R()*14]);}for(let i=0;i<8;i++){const a=i/8*6.283+.3;L.push([Math.cos(a)*180,-540+Math.sin(a)*105,98]);}L.push([0,-580,130],[-120,-640,84],[130,-645,86]);
 puffs(g,L,'#24502c','#33743a','#4d9a48',4);g.strokeStyle='rgba(14,40,22,.35)';g.lineWidth=3;g.lineCap='round';for(let i=0;i<110;i++){const a=R()*6.283,d=Math.sqrt(R()),x=Math.cos(a)*d*360,y=-530+Math.sin(a)*d*205;g.beginPath();g.arc(x,y,9,.3,2.6);g.stroke();}
 for(let i=0;i<90;i++){const a=R()*6.283,d=Math.sqrt(R()),x=Math.cos(a)*d*370,y=-550+Math.sin(a)*d*200;gOval(g,x,y,7,5,['#e0a83a','#c8692e','#7cc462','#ffcb5c'][i%4]);}
 for(const[x,l]of[[-250,60],[-170,40],[190,50],[280,70]]){g.strokeStyle='#4d9a48';g.lineWidth=4;g.beginPath();g.moveTo(x,-360);g.quadraticCurveTo(x+8,-330,x-2,-360+l);g.stroke();}
}});
sight(640,-1000,170,'The Grandmother Tree','Older than the town. Older than the school pizza.');
think(640,-900,140,'Whoa. That tree has its own weather.');
note(600,-1090,-.15);thing({x:590,y:-1090,r:46,up:20,verb:'Read',title:'Note from Jun',text:'Measured the tree with string. Ran out of string. Borrowed Dev. It is 11 Devs around.'});
let owl=0; // the owl on the ladder
live({x:651,y:-1165,w:60,h:70,sortY:-1150,update(dt){owl=Math.max(0,owl-dt);},draw(g){const y=-1168+Math.sin(T*2)*1,x=651,t=owl>0?Math.sin(T*9)*.35:0;blob(x,y,15,'#8a6a4a',2.4);oval(x,y+5,9,8,'#e7cfa0');for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(x+s*13,y-9);ctx.lineTo(x+s*12,y-22);ctx.lineTo(x+s*4,y-13);ctx.closePath();inked('#8a6a4a',2);blob(x+s*6+t*6,y-5,6,'#ffe27a',1.8);circle(x+s*6+t*6,y-5,Math.sin(T*.8)>.96?.5:2.8,OUT);}ctx.fillStyle='#ffb03b';ctx.beginPath();ctx.moveTo(x-3+t*6,y-1);ctx.lineTo(x+3+t*6,y-1);ctx.lineTo(x+t*6,y+5);ctx.fill();}});
thing({x:665,y:-1140,r:48,up:50,verb:'Ask owl',act(o){owl=1.5;float(651,-1200,['Who?','Who who?','Eli WHO?','Hoo cares. Cute hair.','Follow the BIG feet.'][o.n++%5],'#ffe27a',2.4);}});
light(640,-1130,150,.8,'#ffb85c');light(640,-1010,110,.5,'#ffb85c');

/* ---------- Painted Cave and Hidden Falls: one long cliff ---------- */
function cliff(g,x,y,w,h,up,fh,seed,left){g.save(); // mossy top with trees on it, rocky face. left = this is the left half
 const R=seeded(seed),t=y-up,b=y+h,f=b-fh,edge=(d,low)=>{const l=left?x+d:x,r=left?x+w:x+w-d;g.beginPath();g.moveTo(l,low);if(left){g.lineTo(l,t+44);g.quadraticCurveTo(l+4,t+14,l+44,t+10+d);}else g.lineTo(l,t+8+d);
  for(let a=left?l+44:l,k=0;a<r-(left?1:60);k++){const e=Math.min(a+58,left?r:r-44);g.quadraticCurveTo((a+e)/2,t-8+k%3*5+d,e,t+8+d);a=e;}if(!left)g.quadraticCurveTo(r-4,t+14,r,t+44);g.lineTo(r,low);g.closePath();};
 edge(0,b);g.fillStyle='#7d778a';g.fill();
 g.save();edge(4,b-3);g.clip();
 for(let k=0;k<3;k++)for(let a=x-6-(k%2)*18;a<x+w;){const l=34+R()*38;rr(g,a,f+k*fh/3,l,fh/3-1,7);g.fillStyle=['#948da0','#867f93','#a29bad'][R()*3|0];g.fill();g.lineWidth=1.6;g.strokeStyle='rgba(26,13,43,.45)';g.stroke();a+=l;}
 g.fillStyle='rgba(20,5,40,.22)';g.fillRect(x,f,w,16);g.fillStyle='#4f8a48';g.fillRect(x,t-20,w,f-t+22);for(let a=x+4;a<x+w;a+=20){g.beginPath();g.ellipse(a,f+1,13,7+R()*11,0,0,6.283);g.fill();}
 for(const[k,c]of[[1,'rgba(30,70,34,.4)'],[0,'rgba(140,205,100,.28)']])for(let i=0;i<w*(f-t)/3400;i++){g.beginPath();g.ellipse(x+R()*w,t+16+R()*(f-t-26),20+R()*24,8+R()*9,0,0,6.283);g.fillStyle=c;g.fill();}
 for(let i=0;i<w*(f-t)/6000;i++)fern(g,x+20+R()*(w-40),t+40+R()*(f-t-50),13);
 g.restore();
 g.beginPath();g.rect(left?x-6:x+1.5,t-20,left?w+4.5:w+6,h+up+40);g.clip(); // no line where the two halves meet
 g.lineWidth=3.5;g.strokeStyle=OUT;g.lineJoin='round';edge(0,b);g.stroke();g.restore();g.restore();
}
const CV={x:240,y:-660,w:340,h:240};let cry=[0,0,0,0,0];const cryLight=[];
const CRY=[[300,-480,'#5ff2d0'],[330,-520,'#7fb8ff'],[520,-500,'#ff9ad1'],[545,-540,'#c78bff'],[495,-460,'#ffe27a']];
room({...CV,up:60,roofCol:'#8f8a9c',plain:true,wallCol:'#5d5670',floorCol:'#4a4460',doors:[{side:'s',at:130,w:78}],floor(g){
 g.fillStyle='#6a627e';g.fillRect(258,-642,304,84);g.fillStyle='rgba(20,5,40,.35)';g.fillRect(258,-558,304,8);const R=seeded(3);for(let i=0;i<26;i++)gOval(g,262+R()*296,-540+R()*110,9+R()*20,6+R()*9,i%2?'rgba(255,255,255,.05)':'rgba(10,0,25,.16)');
 // paintings by kids from long ago: little people holding hands with someone very, very big
 g.lineCap='round';const man=(x,y,s,c)=>{g.strokeStyle=c;g.lineWidth=2.6;g.beginPath();g.arc(x,y-s,s*.32,0,6.283);g.moveTo(x,y-s*.65);g.lineTo(x,y-s*.2);g.lineTo(x-s*.25,y+s*.2);g.moveTo(x,y-s*.2);g.lineTo(x+s*.25,y+s*.2);g.moveTo(x-s*.4,y-s*.4);g.lineTo(x+s*.4,y-s*.6);g.stroke();};
 g.fillStyle='#c8693a';g.beginPath();g.ellipse(446,-592,48,30,0,0,6.283);g.ellipse(402,-606,22,19,0,0,6.283);g.fill();g.fillRect(414,-576,14,18);g.fillRect(466,-576,14,18);g.fillStyle='#f3e0b8';for(const a of[396,408]){g.beginPath();g.arc(a,-608,3,0,6.283);g.fill();}g.strokeStyle='#8fbf5a';g.lineWidth=3;for(let k=0;k<5;k++){g.beginPath();g.moveTo(424+k*11,-618);g.lineTo(424+k*11,-630);g.stroke();}
 man(366,-568,20,'#f3e0b8');man(346,-566,17,'#e8a03a');man(326,-567,21,'#f3e0b8');g.fillStyle='#ffcf6b';g.beginPath();g.arc(292,-618,12,0,6.283);g.fill();g.strokeStyle='#ffcf6b';g.lineWidth=2;for(let k=0;k<8;k++){g.beginPath();g.moveTo(292+Math.cos(k*.785)*16,-618+Math.sin(k*.785)*16);g.lineTo(292+Math.cos(k*.785)*22,-618+Math.sin(k*.785)*22);g.stroke();}
 for(const[x,y]of[[520,-620],[538,-600],[522,-584]]){g.fillStyle='#e8a03a';g.beginPath();g.ellipse(x,y,7,8,0,0,6.283);g.fill();for(let k=-1;k<2;k++)g.fillRect(x+k*5-1,y-14,2.4,7);}
},roof(g){cliff(g,CV.x-8,CV.y,CV.w+8,CV.h,46,96,9,true);for(const[k,a,b,i]of[['pine',290,-588,0],['maple',548,-584,1],['pine',335,-570,1],['birch',505,-560,0]]){g.save();g.translate(a,b);g.scale(.8,.8);T_[k][2](g,i);g.restore();}bush(g,440,-560,17,'#2f6a35','#e84a4a');g.beginPath();g.moveTo(364,-420);g.quadraticCurveTo(360,-500,408,-504);g.quadraticCurveTo(456,-500,452,-420);g.closePath();gInk(g,'#171026',5);g.fillStyle='rgba(95,242,208,.16)';g.beginPath();g.ellipse(408,-436,34,30,0,0,6.283);g.fill();for(const[a,b,c]of[[380,-420,'#5ff2d0'],[436,-424,'#c78bff']]){g.beginPath();g.moveTo(a-6,b);g.lineTo(a-3,b-18);g.lineTo(a+3,b-24);g.lineTo(a+6,b);g.closePath();gInk(g,c,1.8);}}});
wall(258,-642,304,80);
CRY.forEach(([x,y,c],i)=>{prop({x,y,w:46,h:62,r:13,paint(g){for(const[a,w,h]of[[-11,8,30],[10,8,36],[0,10,54]]){g.beginPath();g.moveTo(a-w,2);g.lineTo(a-w*.8,-h*.7);g.lineTo(a,-h);g.lineTo(a+w*.8,-h*.7);g.lineTo(a+w,2);g.closePath();gInk(g,c,2.2);g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.moveTo(a-w*.6,-2);g.lineTo(a-w*.5,-h*.65);g.lineTo(a-1,-h*.85);g.lineTo(a-1,-2);g.fill();}}});light(x,y-20,1,.8,c);const l=KIT.lights[KIT.lights.length-1];cryLight.push(l); // only shines when the roof is open
 thing({x,y,r:46,up:66,verb:'Tap',act(){cry[i]=1;float(x,y-60,['doo','ree','mee','faa','sol'][i]+'~','#fff',1.4);}});});
live({x:410,y:-500,w:360,h:240,z:'glow',update(dt){const r=inRoom(P,CV)?90:1;for(const l of cryLight)l.r=r;for(let i=0;i<5;i++)cry[i]=Math.max(0,cry[i]-dt*.8);},draw(){if(!inRoom(P,CV))return;CRY.forEach(([x,y,c],i)=>{const k=cry[i];ctx.globalAlpha=.13+.05*Math.sin(T*2+i)+k*.35;circle(x,y-22,34+k*26,c);ctx.globalAlpha=1;});}});
sight(410,-450,90,'The Painted Cave','Kids painted this 1,000 years ago. Nice job, kids.');
thing({x:420,y:-540,r:44,up:20,verb:'Look',title:'Cave painting',text:['Three small kids hold hands with someone round and huge. It has flowers on its back. Everyone is smiling.','The big one has orange feet with four toes. Just like the footprints outside.']});
think(410,-350,80,'I will go in. My feet will catch up.');
// the waterfall next door
prop({x:780,y:-420,w:420,h:320,box:[-200,-240,400,234],fade:false,paint(g){cliff(g,-200,-240,400,240,46,96,21,false);for(const[k,a,b,i]of[['pine',-150,-172,2],['pine',-112,-150,0],['maple',96,-166,2],['pine',150,-150,1]]){g.save();g.translate(a,b);g.scale(.8,.8);T_[k][2](g,i);g.restore();}g.fillStyle='#2f6a8f';g.beginPath();g.moveTo(-30,-280);g.quadraticCurveTo(-50,-200,-34,-96);g.lineTo(34,-96);g.quadraticCurveTo(12,-200,26,-280);g.fill();g.fillStyle='#4f9ac0';g.beginPath();g.moveTo(-18,-280);g.quadraticCurveTo(-38,-200,-22,-96);g.lineTo(20,-96);g.quadraticCurveTo(0,-200,14,-280);g.fill();for(const[a,b]of[[-48,-104],[46,-106],[-56,-190],[34,-200]])stone(g,a,b,14,10);}});
paint('water',670,-440,220,150,g=>{for(const[k,c]of[[14,'#6f6450'],[0,'#2f6a8f'],[-12,'#4a94ba']]){g.fillStyle=c;g.beginPath();g.ellipse(780,-374,82+k,46+k*.7,0,0,6.283);g.fill();}for(const[a,b,r]of[[698,-360,16],[716,-334,12],[862,-356,15],[846,-334,11]])stone(g,a,b,r,r*.7);});
keepClear(680,-450,200,140);solid(780,-376,48);solid(738,-376,36);solid(822,-376,36);
let splash=0;
live({x:780,y:-420,w:180,h:260,sortY:-419,update(dt){splash=Math.max(0,splash-dt);},draw(g){
 g.fillStyle='#5fb0d6';g.beginPath();g.moveTo(746,-516);g.lineTo(814,-516);g.lineTo(820,-392);g.lineTo(740,-392);g.fill();g.lineWidth=5;g.lineCap='round';
 for(let i=0;i<8;i++){const x=751+i*8.6,q=(T*1.5+i*.37)%1;g.strokeStyle=i%2?'#d9f2ff':'#8fd0ee';g.beginPath();g.moveTo(x,-512+q*84);g.lineTo(x,-482+q*84);g.stroke();}
 for(let i=0;i<7;i++){const q=(T*.9+i/7)%1;g.globalAlpha=1-q;circle(745+i*12+Math.sin(i*5)*8,-388-q*(18+splash*50),6+q*7,'#eefaff');}g.globalAlpha=1;
 if(splash>0){const x=780,y=-372-Math.sin(splash*2)*30;g.beginPath();g.ellipse(x,y,14,8,-.6,0,6.283);inked('#ffa94d',2);g.beginPath();g.moveTo(x-11,y+6);g.lineTo(x-24,y+3);g.lineTo(x-17,y+16);g.closePath();inked('#ffa94d',2);circle(x+6,y-5,1.8,OUT);}}});
sight(790,-300,90,'Hidden Falls','Not very hidden. Very falls.');
thing({x:790,y:-306,r:60,up:20,verb:'Splash',act(){splash=1.57;poof(780,-374,'#8fd0ee',9);float(780,-410,['A fish! It looks annoyed.','Same fish. More annoyed.','The fish splashed first this time.'][this.n++%3],'#d9f2ff',2);}});
CHESTS.push({x:440,y:-760,goo:50});
clearing(560,-190,150,70,18);critters('butterfly',620,-210,110,5);critters('bunny',500,-200,80,3);

/* ---------- the hot spring, with someone in it ---------- */
paint('water',1090,-770,270,200,g=>{for(const[a,c]of[[16,'#8a7f8f'],[0,'#4fae9c'],[-16,'#7fdcc4']]){g.fillStyle=c;g.beginPath();g.ellipse(1230,-670,92+a,58+a*.8,0,0,6.283);g.fill();}});
paint('object',1080,-790,300,230,g=>{for(let i=0;i<15;i++){const a=i/15*6.283;stone(g,1230+Math.cos(a)*102,-668+Math.sin(a)*68,17+i%3*3,11+i%2*3,i%2?'#a39cae':'#8f8a9c');}
 rr(g,1108,-600,36,12,3);gInk(g,'#fff',2);g.fillStyle='#e84a4a';g.fillRect(1112,-597,28,3);signPost(g,1090,-720,'NO DIVING',72);});
keepClear(1090,-780,270,220);solid(1230,-672,62);solid(1180,-672,54);solid(1280,-672,54);
let bath=0;
live({x:1230,y:-680,w:240,h:190,sortY:-640,update(dt){bath=Math.max(0,bath-dt);},draw(g){
 const y=-690+Math.sin(T*1.1)*2,x=1230;g.lineWidth=2;g.strokeStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(x,-664,58+Math.sin(T*1.5)*4,20,0,0,6.283);g.stroke();
 g.beginPath();g.arc(x,y,40,Math.PI*.96,Math.PI*.04);g.quadraticCurveTo(x+44,y+26,x+30,y+30);g.lineTo(x-30,y+30);g.quadraticCurveTo(x-44,y+26,x-40,y);inked('#9f7fd6',3);oval(x-16,y-22,10,6,'rgba(255,255,255,.3)',-.5);
 for(const s of[-1,1]){g.beginPath();g.moveTo(x+s*24,y-30);g.lineTo(x+s*34,y-48);g.lineTo(x+s*36,y-20);g.closePath();inked('#7a5bb0',2.4);oval(x+s*20,y+10,8,5,'rgba(255,130,160,.6)');
  if(bath>0&&s>0){blob(x+15,y-4,7,'#fff',2);circle(x+15+(P.x<x?-3:3),y-4,3,OUT);}else{g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.arc(x+s*15,y-5,7,.2,2.9);g.stroke();}}
 g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.arc(x,y+6,9,.3,2.84);g.stroke();rr(g,x-24,y-48,48,13,5);inked('#fff',2.4);g.fillStyle='#ff9ad1';g.fillRect(x-20,y-44,40,3);
 const dx=x+62+Math.sin(T*.7)*8,dy=-668+Math.sin(T*2)*2-(bath>0?Math.abs(Math.sin(bath*6))*12:0);g.beginPath();g.ellipse(dx,dy,11,7,0,0,6.283);inked(GOLD,2);g.beginPath();g.arc(dx+6,dy-9,6,0,6.283);inked(GOLD,2);circle(dx+8,dy-10,1.2,OUT);oval(dx+13,dy-8,4,2,'#ff8a3d');
 g.fillStyle='#fff';for(let i=0;i<6;i++){const q=(T*.22+i/6)%1;g.globalAlpha=(1-q)*.35;circle(1165+i*27+Math.sin(T+i)*8,-690-q*70,10+q*14,'#fff');}g.globalAlpha=1;}});
sight(1230,-590,120,"Barry's Bath",'A monster. In a bath. He does not care about you.');
thing({x:1230,y:-600,r:78,up:110,verb:'Say hi',title:'Barry',act(){bath=2.4;float(1292,-705,'squeak!',GOLD,1.2);},text:['"Mmm? Hello, tiny. Water is perfect. No, you cannot have the duck."','"The others chase things. I tried it once. Very sweaty."','"If you see Glord, tell him I am sick. Cough cough."']});

/* ---------- fairy ring ---------- */
clearing(1240,-1030,120,80,10);let ring=0;
paint('object',1130,-1110,220,170,g=>{gOval(g,1240,-1030,72,46,'rgba(170,240,140,.18)');for(let i=0;i<14;i++){const a=i/14*6.283-1.5;shroom(g,1240+Math.cos(a)*76,-1026+Math.sin(a)*50,9+i%3*2,i%2?'#e84a4a':'#ff9ad1');}});
live({x:1240,y:-1030,w:240,h:200,z:'glow',update(dt){ring=Math.max(0,ring-dt);},draw(){const k=Math.max(Math.min(1,ring),darkness()*.8);if(k<.05)return;for(let i=0;i<14;i++){const a=i/14*6.283-1.5+(ring>0?T*1.4:0),q=ring>0?Math.abs(Math.sin(T*4+i))*26:0;ctx.globalAlpha=k*.5;circle(1240+Math.cos(a)*76,-1034+Math.sin(a)*50-q,10,'#ffd1f0');ctx.globalAlpha=k;circle(1240+Math.cos(a)*76,-1034+Math.sin(a)*50-q,3,'#fff');}ctx.globalAlpha=1;}});
thing({x:1240,y:-1030,r:60,up:30,verb:'Spin',act(){ring=5;float(1240,-1080,['The mushrooms are clapping!','Again! Again!','Eli is dizzy. Worth it.'][this.n++%3],'#ffd1f0',2.4);}});

/* ---------- the rival treehouse ---------- */
let bucket=0;
tall({x:1140,y:-1440,w:260,h:350,r:26,paint(g){
 gOval(g,8,2,70,18,'rgba(10,0,25,.3)');g.beginPath();g.moveTo(-26,4);g.quadraticCurveTo(-16,-60,-20,-170);g.lineTo(20,-170);g.quadraticCurveTo(16,-60,30,4);g.quadraticCurveTo(0,12,-26,4);gInk(g,'#6b4a2e',3);
 puffs(g,[[-80,-230,38],[80,-232,40],[-60,-280,42],[60,-286,42],[0,-300,46],[0,-240,60],[-100,-190,26],[102,-192,26]],'#8a3a1f','#c4602a','#ec9547',3);
 rr(g,-84,-150,168,14,3);gInk(g,'#7a4f2e',3);rr(g,-64,-222,128,74,4);gInk(g,'#4f81bd',3);g.strokeStyle='rgba(20,20,60,.35)';g.lineWidth=2;for(let k=1;k<5;k++){g.beginPath();g.moveTo(-63,-222+k*15);g.lineTo(63,-222+k*15);g.stroke();}
 g.beginPath();g.moveTo(-76,-220);g.lineTo(0,-262);g.lineTo(76,-220);g.closePath();gInk(g,'#e84a4a',3);rr(g,-50,-206,30,28,3);gInk(g,'#ffe27a',2.4);rr(g,14,-204,32,54,3);gInk(g,'#2a3a5c',2.4);
 for(const s of[-24,24]){g.strokeStyle=OUT;g.lineWidth=6;g.beginPath();g.moveTo(-60+s*.4,-138);g.lineTo(-60+s*.4,0);g.stroke();g.strokeStyle='#d9b27a';g.lineWidth=3;g.stroke();}for(let k=0;k<9;k++){g.strokeStyle='#d9b27a';g.lineWidth=4;g.beginPath();g.moveTo(-70,-130+k*15);g.lineTo(-50,-130+k*15);g.stroke();}
 rr(g,-62,-134,124,30,4);gInk(g,'#fff6dc',2.5);gText(g,'BETTER THAN',0,-121,12,'#2a1a10','900 ');gText(g,"ELI'S TREEHOUSE",0,-109,11,'#c0392b','900 ');
}});
live({x:1206,y:-1470,w:90,h:220,sortY:-1430,update(dt){bucket=Math.max(0,bucket-dt);},draw(g){g.strokeStyle='#e7d9a8';g.lineWidth=3;const s=Math.sin(T*1.3)*2;g.beginPath();g.moveTo(1206,-1578);g.lineTo(1206+s,-1462);g.stroke();circle(1206+s,-1458,5,'#e84a4a');
 g.save();g.translate(1206,-1586);g.rotate(bucket>.4?2.4:0);g.beginPath();g.moveTo(-12,-10);g.lineTo(12,-10);g.lineTo(9,12);g.lineTo(-9,12);g.closePath();inked('#9aa3b5',2.4);g.restore();
 if(bucket>1){const q=(1.8-bucket)/.8;for(let i=0;i<9;i++)oval(1186+i*5+Math.sin(i*4)*8,-1570+q*q*130-(i%3)*12,5,3,['#e8a03a','#d1602a','#5fbf3a'][i%3],i);}}});
thing({x:1206,y:-1420,r:52,up:50,verb:'Pull rope',act(){bucket=1.8;setTimeout(()=>{poof(P.x,P.y-10,'#d1602a',9);float(P.x,P.y-50,['Leaves. In my shirt.','Why did I do it AGAIN?','I respect this trap.'][this.n++%3],'#ffd9a8',2.4);},700);}});
sight(1150,-1385,110,'The Rival Treehouse','It has a slide on order. Eli is NOT jealous.');

/* ---------- the tire swing ---------- */
keepClear(1990,-1760,250,360);
backTree('maple',2150,-1620,0);backTree('pine',2010,-1640,1);
prop({x:2080,y:-1560,w:190,h:180,r:20,paint(g){gOval(g,6,2,50,14,'rgba(10,0,25,.3)');g.beginPath();g.moveTo(-15,3);g.quadraticCurveTo(-10,-50,-12,-100);g.lineTo(12,-100);g.quadraticCurveTo(10,-50,17,3);g.closePath();gInk(g,'#6b4a2e',3);g.beginPath();g.moveTo(8,-84);g.lineTo(74,-100);g.lineTo(74,-90);g.lineTo(8,-66);g.closePath();gInk(g,'#6b4a2e',2.5);puffs(g,[[-52,-112,28],[50,-118,28],[-30,-144,30],[30,-148,28],[0,-122,36]],'#a5701f','#dc9a2c','#ffcb5c');}});
let sw=0,swT=0;live({x:2140,y:-1530,w:130,h:160,sortY:-1550,update(dt){sw+=((P.x-2140)**2+(P.y+1530)**2<900?0:.0)-sw*dt*.25;swT+=dt*3;},draw(g){const a=Math.sin(swT)*(.06+sw),x=2140+Math.sin(a)*92,y=-1650+Math.cos(a)*92;g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.moveTo(2140,-1652);g.lineTo(x,y);g.stroke();oval(2140+Math.sin(a)*60,-1532,18,6,'rgba(10,0,25,.25)');g.lineWidth=13;g.beginPath();g.arc(x,y+16,16,0,6.283);g.stroke();g.strokeStyle='#4a4458';g.lineWidth=8;g.stroke();}});
thing({x:2140,y:-1525,r:56,up:60,verb:'Push',act(){sw=Math.min(1,sw+.45);float(2140,-1600,sw>.9?'WHEEEE!':'creeeak',GOLD,1.3);}});

/* ---------- the balloon that landed in the trees ---------- */
let burn=0;
for(const[x,y,k]of[[1650,-1010,0],[1990,-1030,1],[1735,-1070,2],[1900,-1090,0]])backTree('pine',x,y,k);
backTree('pine',1625,-890,1);backTree('pine',2010,-880,2);
tall({x:1815,y:-850,w:480,h:430,r:0,box:[-40,-40,80,38],paint(g){
 gOval(g,10,2,120,26,'rgba(10,0,25,.3)');g.lineWidth=3;g.strokeStyle='#e7d9a8';for(const[a,b]of[[-32,-150],[32,-140],[-14,-140],[16,-130]]){g.beginPath();g.moveTo(a,-58);g.lineTo(b/2*(a<0?1:-1),-150);g.stroke();}
 // the big saggy envelope, leaning on the treetops
 const out=()=>{g.beginPath();g.moveTo(-70,-140);g.bezierCurveTo(-250,-190,-240,-360,-110,-396);g.bezierCurveTo(-20,-430,90,-420,150,-380);g.bezierCurveTo(250,-320,220,-200,90,-140);g.quadraticCurveTo(10,-108,-70,-140);g.closePath();};
 out();gInk(g,'#e84a4a',4);g.save();out();g.clip();for(const[a,c]of[[-190,GOLD],[-70,'#fff6dc'],[50,'#4fc1ff'],[165,GOLD]]){g.fillStyle=c;g.beginPath();g.moveTo(a*.35,-120);g.bezierCurveTo(a*1.4-20,-220,a*1.3-10,-330,a*.3+10,-430);g.lineTo(a*.3+44,-430);g.bezierCurveTo(a*1.3+54,-330,a*1.4+44,-220,a*.35+24,-120);g.fill();}
 g.fillStyle='rgba(40,10,60,.2)';g.beginPath();g.ellipse(70,-150,240,60,-.1,0,6.283);g.fill();g.strokeStyle='rgba(40,10,60,.35)';g.lineWidth=4;for(const[a,b,c,d]of[[-150,-250,-90,-170],[-60,-230,-30,-150],[60,-240,40,-160],[150,-260,100,-170],[-120,-350,-150,-290]]){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+c)/2+14,(b+d)/2,c,d);g.stroke();}
 g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(-90,-345,60,22,-.4,0,6.283);g.fill();g.restore();out();g.lineWidth=4;g.strokeStyle=OUT;g.stroke();
 rr(g,70,-300,46,34,5);gInk(g,'#c98fd0',2.5);g.setLineDash([5,4]);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(75,-295,36,24);g.setLineDash([]);     // a patch, sewn badly
 rr(g,-42,-58,84,58,8);gInk(g,'#b9803f',3);g.strokeStyle='rgba(70,40,15,.5)';g.lineWidth=2;for(let k=1;k<5;k++){g.beginPath();g.moveTo(-40,-58+k*12);g.lineTo(40,-58+k*12);g.stroke();}for(let k=-3;k<4;k++){g.beginPath();g.moveTo(k*12,-56);g.lineTo(k*12,-2);g.stroke();}rr(g,-47,-64,94,12,5);gInk(g,'#8a5a32',2.6);
 for(const s of[-52,54]){g.beginPath();g.ellipse(s,-24,9,13,0,0,6.283);gInk(g,'#d9b98a',2);}
}});
live({x:1815,y:-920,w:120,h:160,sortY:-849,update(dt){burn=Math.max(0,burn-dt);},draw(g){rr(g,1804,-928,22,14,3);inked('#9aa3b5',2);if(burn>0){const h=44+Math.sin(T*30)*8;for(const[k,c]of[[1,'#ff8a3d'],[.6,'#ffe27a']]){g.fillStyle=c;g.beginPath();g.moveTo(1815-13*k,-928);g.quadraticCurveTo(1815-15*k,-928-h*k*.6,1815,-928-h*k);g.quadraticCurveTo(1815+15*k,-928-h*k*.6,1815+13*k,-928);g.fill();}}}});
sight(1815,-800,130,'The Lost Balloon','Someone parked it very badly.');
thing({x:1815,y:-815,r:66,up:120,verb:'Pull cord',act(o){burn=1.6;float(1815,-985,'FWOOOSH!','#ffb13b',1.4);later(o,1500,'In the basket',['Inside: a sandwich, binoculars, and a list. "1. Fly. 2. Do not hit the trees."','Number 2 is crossed out.']);}});
light(1815,-890,120,.5,'#ffb13b');

/* ---------- the lookout tower ---------- */
let scope=-1,scopeAt=null;
paint('ground',2010,-720,390,290,g=>{for(const[k,c]of[[14,'#7f7a55'],[0,'#9a8f6e']])gOval(g,2202,-565,165+k,100+k,c);flowers(g,2060,-670,290,190,16,71,['#fff','#ffd94a']);});
for(const[x,y,k]of[[2060,-740,0],[2345,-750,1],[2110,-800,2],[2300,-820,0]])backTree('pine',x,y,k);
tall({x:2200,y:-540,w:260,h:600,box:[[-100,-18,24,18],[76,-18,24,18],[-78,-84,18,16],[60,-84,18,16]],paint(g){
 gOval(g,14,-34,112,40,'rgba(10,0,25,.25)');
 const leg=(a,b,c,d,w)=>{g.lineCap='round';g.strokeStyle=OUT;g.lineWidth=w+5;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();g.strokeStyle='#a8743f';g.lineWidth=w;g.stroke();};
 leg(-69,-72,-48,-440,8);leg(69,-72,48,-440,8);
 for(let k=0;k<4;k++){const y=-20-k*105,w=88-k*9,w2=w-9;leg(-w,y,w2,y-100,4);leg(w,y,-w2,y-100,4);leg(-w+4,y-52,w-4,y-52,5);}
 for(let k=0;k<4;k++){const y=-6-k*108,s=k%2?-1:1;leg(-44*s,y,44*s,y-96,9);g.strokeStyle='#e7c37d';g.lineWidth=2;for(let j=1;j<9;j++){const t=j/9;g.beginPath();g.moveTo(-44*s+88*s*t-6,y-96*t);g.lineTo(-44*s+88*s*t+6,y-96*t);g.stroke();}rr(g,44*s-26,y-104,52,10,2);gInk(g,'#8a5a32',2);}
 leg(-88,0,-56,-440,13);leg(88,0,56,-440,13);
 rr(g,-104,-454,208,18,3);gInk(g,'#7a4f2e',3);rr(g,-80,-536,160,84,4);gInk(g,'#c98f52',3);                         // the cabin on top
 for(const a of[-70,-22,26]){rr(g,a,-524,42,38,3);gInk(g,'#9fdcf5',2.5);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=3;g.beginPath();g.moveTo(a+8,-494);g.lineTo(a+24,-516);g.stroke();}
 for(let a=-100;a<=100;a+=20){g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.moveTo(a,-454);g.lineTo(a,-476);g.stroke();}rr(g,-106,-482,212,8,3);gInk(g,'#e7c37d',2.2);
 g.beginPath();g.moveTo(-100,-534);g.lineTo(-52,-580);g.lineTo(52,-580);g.lineTo(100,-534);g.closePath();gInk(g,'#4d7a48',3);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(-50,-576,100,8);
 leg(0,-580,0,-596,3);
 g.save();g.translate(84,-490);g.rotate(-.35);rr(g,-6,-7,40,14,4);gInk(g,GOLD,2.4);rr(g,28,-9,10,18,3);gInk(g,'#5c6370',2.2);g.restore();
}});
live({x:2200,y:-1130,w:80,h:50,sortY:-539,draw(g){g.beginPath();g.moveTo(2201,-1136);for(let i=0;i<=5;i++)g.lineTo(2201+i*8,-1137+Math.sin(T*5-i)*2.5);for(let i=5;i>=0;i--)g.lineTo(2201+i*8,-1118+Math.sin(T*5-i)*2.5);g.closePath();inked('#e84a4a',2);}});
light(2200,-1040,150,.8,'#ffcf6b');light(2200,-540,120,.6,'#ffcf6b');
sight(2200,-470,140,'The Lookout','214 steps. Eli counted. Out loud.');
think(2130,-400,100,'I could see EVERYTHING from up there.');
// the view through the telescope: five far places
const VIEWS=[
 ['North east: the lake','Big hill past the lake. The hill just rolled over?',g=>{g.fillStyle='#5a9a50';g.fillRect(-220,30,440,200);gOval(g,70,30,110,70+Math.sin(T*1.5)*3,OUT);gOval(g,70,31,106,66+Math.sin(T*1.5)*3,'#4d8a50');gOval(g,-90,70,90,20,'#3f86ad');for(let i=0;i<4;i++){g.beginPath();g.moveTo(10+i*30,-30);g.lineTo(22+i*30,-74);g.lineTo(34+i*30,-30);g.fillStyle='#2f6f45';g.fill();}gText(g,'z',120,-60,30,'#fff','900 ');gText(g,'z',144,-88,22,'#fff','900 ');}],
 ['South: Honeydew Farms','Barns, corn, and one scarecrow who may be waving.',g=>{g.fillStyle='#d9b84a';g.fillRect(-220,30,440,200);g.fillStyle='#b99432';for(let i=0;i<9;i++)g.fillRect(-210+i*50,40+i%2*10,12,170);g.beginPath();g.moveTo(-130,50);g.lineTo(-130,-30);g.lineTo(-75,-78);g.lineTo(-20,-30);g.lineTo(-20,50);g.closePath();gInk(g,'#c0392b',4);g.beginPath();g.rect(-95,0,40,50);gInk(g,'#fff6dc',3);g.strokeStyle='#5b3a1e';g.lineWidth=7;g.beginPath();g.moveTo(90,70);g.lineTo(90,-20);g.moveTo(55,-10);g.lineTo(125,-10-Math.sin(T*4)*18);g.stroke();gOval(g,90,-36,17,17,'#e7c37d');}],
 ['East: the school gym','Purple light. Loud snoring. That must be Glord.',g=>{g.fillStyle='#4a5a50';g.fillRect(-220,40,440,200);g.fillStyle='rgba(190,120,255,.5)';g.fillRect(-26+Math.sin(T*3)*3,-210,52,200);g.beginPath();g.rect(-110,-30,220,90);gInk(g,'#8a3b32',4);g.beginPath();g.rect(-24,6,48,54);gInk(g,'#9d4dff',3);for(const a of[-90,-60,40,70]){g.beginPath();g.rect(a,0,20,20);gInk(g,'#ffd66b',2.5);}}],
 ['Far south east: Downtown','A clock tower. It says pie o’clock. No, wait. Five.',g=>{g.fillStyle='#5c6370';g.fillRect(-220,50,440,200);for(const[a,w,h,c]of[[-180,60,90,'#4f81bd'],[-110,50,130,'#d38b3a'],[50,60,110,'#9bbb59'],[120,60,80,'#c0504d']]){g.beginPath();g.rect(a,50-h,w,h);gInk(g,c,3);}g.beginPath();g.rect(-40,-110,60,160);gInk(g,'#e7d9a8',4);g.beginPath();g.moveTo(-48,-110);g.lineTo(-10,-150);g.lineTo(28,-110);g.closePath();gInk(g,'#4d7a8a',4);gOval(g,-10,-76,22,22,OUT);gOval(g,-10,-76,18,18,'#fff');g.strokeStyle=OUT;g.lineWidth=3;g.beginPath();g.moveTo(-10,-90);g.lineTo(-10,-76);g.lineTo(-5,-67);g.stroke();}],
 ['North east: the Rift','A hole in the sky. It blinked. Holes should not blink.',g=>{g.fillStyle='#3a2a5a';g.fillRect(-220,-220,440,440);g.fillStyle='#2a1c44';g.fillRect(-220,70,440,150);for(let i=4;i>0;i--)gOval(g,0,-30,i*30+Math.sin(T*2+i)*5,i*15,['#fff','#d9b3ff','#9d4dff','#5a1fb3'][i-1]);for(let i=0;i<6;i++)gOval(g,-170+i*66,80,40,18,'#4a2a7a');}]];
thing({x:2200,y:-530,r:78,up:20,verb:'Climb',act(o){ // one more climb = the next view
 scope=o.n++%VIEWS.length;scopeAt={x:P.x,y:P.y};const v=VIEWS[scope];showNote(v[0],v[1]);
 if(!SAVE.flags.lookout){SAVE.flags.lookout=1;for(let y=0;y<20;y++)for(let x=0;x<48;x++)SAVE.seen[y*96+x]=1;float(P.x,P.y-75,'You can see the whole forest! Map updated','#b6ff3b',4);saveGame();}
}});
live({x:2200,y:-560,w:900,h:900,z:'glow',draw(){
 if(scope<0||!noteAt||Math.hypot(P.x-scopeAt.x,P.y-scopeAt.y)>24){scope=-1;return;}
 const cx=camX+W/zoom/2,cy=camY+H/zoom*.6,r=Math.min(200,H/zoom*.3),g=ctx;g.fillStyle='rgba(12,6,24,.72)';g.fillRect(camX-10,camY-10,W/zoom+20,H/zoom+20);
 g.save();g.translate(cx,cy);g.scale(r/200,r/200);g.beginPath();g.arc(0,0,200,0,6.283);g.lineWidth=26;g.strokeStyle=OUT;g.stroke();g.lineWidth=16;g.strokeStyle='#c9963a';g.stroke();g.clip();g.fillStyle='#9fd4ee';g.fillRect(-200,-200,400,400);g.fillStyle='rgba(255,255,255,.7)';for(const[a,b,s]of[[-90,-120,1],[80,-140,.8]]){const q=Math.sin(T*.3+a)*14;g.beginPath();g.ellipse(a+q,b,44*s,13*s,0,0,6.283);g.ellipse(a+q+10,b-10,24*s,14*s,0,0,6.283);g.fill();}
 g.lineCap='round';VIEWS[scope][2](g);g.strokeStyle='rgba(20,10,30,.3)';g.lineWidth=2;g.beginPath();g.moveTo(-200,0);g.lineTo(200,0);g.moveTo(0,-200);g.lineTo(0,200);g.stroke();g.restore();
 label('Climb again to look somewhere else',cx,cy+r+34,GOLD,14);}});

/* ---------- Camp Pinecone ---------- */
CAMPS.push({x:2620,y:-1330,name:'Camp Pinecone'});
keepClear(2290,-1720,760,720);
openEnd(2650,-1250,330);for(const[k,c]of[[4,'#6f5b3a'],[0,'#a98a5c']])paint(k?'pathEdge':'pathTop',2240,-1760,830,900,g=>{g.fillStyle=c;g.beginPath();for(const[x,y,a,b]of[[2620,-1330,250,170],[2420,-1440,140,90],[2880,-1420,180,100],[2850,-1200,190,100],[2420,-1080,130,80],[2410,-970,130,90],[2640,-1150,110,130]]){g.moveTo(x+a+k,y);g.ellipse(x,y,a+k,b+k,0,0,6.283);}g.fill();if(k)return;const R=seeded(66);for(let i=0;i<240;i++){g.fillStyle=['#c9b487','#8f7a4e','#d1602a','#7a9a4a'][i%4];g.fillRect(2350+R()*620,-1480+R()*340,4,3);}
 g.strokeStyle='rgba(60,40,20,.25)';g.lineWidth=26;g.beginPath();g.arc(2620,-1330,82,0,6.283);g.stroke();});
for(const[a,dx,dy]of[[0,-118,-30],[1,-92,92],[2,118,-30],[3,92,92],[4,0,-104]])prop({x:2620+dx,y:-1324+dy,w:86,h:34,key:'seat'+(a===4?1:0),box:[-34,-18,68,18],paint(g){logArt(g,0,-9,72,20,0);}}); // log seats
// the gate from the south
tall({x:2620,y:-1010,w:230,h:140,box:[[-104,-14,20,14],[84,-14,20,14]],paint(g){for(const s of[-94,94]){rr(g,s-9,-104,18,106,4);gInk(g,'#7a5233',2.8);g.beginPath();g.moveTo(s-13,-104);g.lineTo(s,-124);g.lineTo(s+13,-104);g.closePath();gInk(g,'#4d7a48',2.5);}rr(g,-108,-104,216,34,17);gInk(g,'#c98f52',3);gText(g,'CAMP PINECONE',0,-80,21,'#fff6dc','900 ');gOval(g,0,-114,13,16,OUT);gOval(g,0,-114,10,13,'#8a5a32');g.strokeStyle='#c98f52';g.lineWidth=2;for(let k=0;k<3;k++){g.beginPath();g.arc(0,-124+k*8,8,.4,2.7);g.stroke();}}});
// two cabins full of kid clutter
function logRoof(g,r){const{x,y,w,h,up}=r,fy=y+h-54,col=r.roofCol,mid=x+w/2,ds=r.doors[0];
 rr(g,x,fy-30,w,84,3);gInk(g,'#a8743f',3);g.strokeStyle='rgba(60,30,10,.5)';g.lineWidth=2.5;for(let k=0;k<6;k++){g.beginPath();g.moveTo(x+2,fy-18+k*13);g.lineTo(x+w-2,fy-18+k*13);g.stroke();}
 for(const s of[x+22,x+w-54])if(s+36<x+ds.at||s>x+ds.at+ds.w){rr(g,s,fy+10,32,26,3);gInk(g,'#ffe27a',2.6);g.strokeStyle=OUT;g.lineWidth=2;g.beginPath();g.moveTo(s+16,fy+10);g.lineTo(s+16,fy+36);g.moveTo(s,fy+23);g.lineTo(s+32,fy+23);g.stroke();}
 rr(g,x+ds.at,fy-2,ds.w,56,4);gInk(g,'#1c1230',3);
 g.beginPath();g.moveTo(x-12,fy);g.lineTo(x+14,y-up);g.lineTo(x+w-14,y-up);g.lineTo(x+w+12,fy);g.closePath();gInk(g,col,3.2);g.strokeStyle='rgba(20,5,40,.22)';g.lineWidth=2;for(let b=y-up+16;b<fy-4;b+=16){g.beginPath();g.moveTo(x+4,b);g.lineTo(x+w-4,b);g.stroke();}
 g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x+16,y-up+4,w-32,7);const R=seeded(x);for(let i=0;i<14;i++)gOval(g,x+12+R()*(w-24),y-up+12+R()*(fy-y+up-24),5,3,['#e8a03a','#d1602a','#6fae4a'][i%3]);
 if(r.sign){g.font='900 16px Nunito,sans-serif';const tw=g.measureText(r.sign).width+26,c=clamp(x+ds.at+ds.w/2,x+tw/2,x+w-tw/2);rr(g,c-tw/2,fy-20,tw,26,5);gInk(g,'#fff6dc',2.5);gText(g,r.sign,c,fy-1,16,'#4a2a10','900 ');}}
const logRoom=o=>{o.roof=g=>logRoof(g,o);return room(o);};
const bunk=(g,x,y,c)=>{rr(g,x,y,42,66,4);gInk(g,'#8a5a32',2.4);rr(g,x+4,y+20,34,42,3);g.fillStyle=c;g.fill();rr(g,x+6,y+5,30,13,5);g.fillStyle='#fff';g.fill();g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+4,y+28,34,5);};
function cabin(x,y,sign,col,cs,extra){logRoom({x,y,w:200,h:170,up:36,sign,roofCol:col,wallCol:'#a8743f',doors:[{side:'s',at:70,w:60}],floor(g){bunk(g,x+24,y+42,cs[0]);bunk(g,x+134,y+42,cs[1]);gOval(g,x+100,y+112,34,17,cs[2]);gOval(g,x+100,y+112,24,11,lighter(cs[2],.3));extra(g);}});wall(x+22,y+40,46,70);wall(x+132,y+40,46,70);light(x+100,y+90,120,.7,'#ffcf6b');}
cabin(2310,-1700,'BADGERS','#c0504d',['#4f81bd','#5cb85c','#d38b3a'],g=>{gOval(g,2410,-1588,12,12,'#fff');g.strokeStyle=OUT;g.lineWidth=2;g.beginPath();g.arc(2410,-1588,11,0,6.283);g.stroke();rr(g,2396,-1652,28,20,3);gInk(g,'#9b59b6',2);for(let k=0;k<3;k++)gOval(g,2340+k*8,-1560+k*4,6,4,'#e84a4a');});
cabin(2540,-1700,'OTTERS','#4f81bd',['#f0ad4e','#e84a8a','#5cb8b2'],g=>{rr(g,2628,-1652,24,24,3);gInk(g,'#d9b27a',2);g.fillStyle='#e84a4a';g.fillRect(2632,-1648,16,4);gOval(g,2700,-1560,11,7,'#8b6a45');});
note(2640,-1590,.2);thing({x:2640,y:-1590,r:50,up:20,verb:'Read',title:'Note from Dev',text:'Dear Eli, somebody ate 63 marshmallows. The suspects are Maya, Jun, and a very handsome mystery person. Love, Dev'});
thing({x:2410,y:-1590,r:40,up:20,verb:'Look',title:'Under the bunk',text:['One sock. It is standing up by itself.','A comic: "Captain Soup, Issue 4". The soup wins.']});
// mess hall
logRoom({x:2780,y:-1700,w:270,h:190,up:40,sign:'MESS HALL',roofCol:'#5a8a4a',wallCol:'#a8743f',doors:[{side:'s',at:60,w:64}],floor(g){
 for(const y of[-1630,-1580]){rr(g,2890,y,120,24,4);gInk(g,'#c98f52',2.4);for(let k=0;k<3;k++){gOval(g,2912+k*38,y+10,11,7,OUT);gOval(g,2912+k*38,y+10,9,5.5,'#fff');gOval(g,2912+k*38,y+9,5,3.5,['#e8a03a','#8a5a32','#e84a4a'][k]);}}
 rr(g,2800,-1674,74,28,3);gInk(g,'#9aa3b5',2.4);gOval(g,2820,-1664,12,8,OUT);gOval(g,2820,-1665,10,6,'#b6ff3b');gOval(g,2852,-1664,12,8,OUT);gOval(g,2852,-1665,10,6,'#8a5a32');
 rr(g,2940,-1684,60,26,2);gInk(g,'#2f4a3a',2.4);gText(g,'TODAY: BEANS',2970,-1674,8,'#fff');gText(g,'MON-SUN: BEANS',2970,-1664,6.5,'#fff');
}});
wall(2888,-1632,124,28);wall(2888,-1582,124,28);wall(2800,-1676,76,32);light(2910,-1600,150,.8,'#ffcf6b');
thing({x:2836,y:-1625,r:46,up:50,verb:'Sniff',title:'The Bean Pot',act(){for(let i=0;i<3;i++)float(2825+i*12,-1680-i*8,'bloop',LIME,1+i*.3);},text:['Camp beans. They are still bubbling. The stove is off.','It said "hi". Eli says "hi" back and moves away slowly.']});
// sports shed, with the hockey stick
logRoom({x:2300,y:-1290,w:190,h:150,up:30,sign:'SPORTS',roofCol:'#d38b3a',wallCol:'#a8743f',doors:[{side:'s',at:104,w:60}],floor(g){
 rr(g,2322,-1246,50,40,3);gInk(g,'#4f81bd',2.4);for(const[a,b,c]of[[2334,-1248,'#ff7a2b'],[2352,-1252,'#fff'],[2362,-1240,'#e84a4a'],[2342,-1238,'#ffcf3b']]){gOval(g,a,b,9.5,9.5,OUT);gOval(g,a,b,8,8,c);}
 for(let k=0;k<4;k++){g.strokeStyle=OUT;g.lineWidth=5;g.beginPath();g.moveTo(2400+k*18,-1244);g.lineTo(2404+k*18,-1270);g.stroke();g.strokeStyle='#d9b27a';g.lineWidth=2.5;g.stroke();}
 g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1.5;for(let k=0;k<5;k++){g.beginPath();g.moveTo(2326+k*10,-1190);g.lineTo(2330+k*10,-1164);g.stroke();}
}});
wall(2322,-1250,50,46);CHESTS.push({x:2445,y:-1205,melee:'stick',inside:true});light(2400,-1200,110,.7,'#ffcf6b');
// flagpole
tall({x:2500,y:-1430,w:60,h:220,r:9,paint(g){gOval(g,4,1,18,7,'rgba(10,0,25,.3)');for(let k=0;k<5;k++)stone(g,-14+k*7,2,7,5);rr(g,-3.5,-208,7,208,3);gInk(g,'#e6e8ee',2.2);gOval(g,0,-210,6,6,OUT);gOval(g,0,-210,4.5,4.5,GOLD);}});
let flag=0,flagUp=!!SAVE.flags.campFlag;
live({x:2535,y:-1540,w:110,h:220,sortY:-1429,update(dt){if(SAVE.flags.campFlag)flagUp=true;flag+=((flagUp?1:0)-flag)*dt*1.2;},draw(g){const y=-1470-flag*160;g.beginPath();g.moveTo(2504,y);for(let i=0;i<=6;i++)g.lineTo(2504+i*10,y+Math.sin(T*4-i*.8)*3*(.3+flag));for(let i=6;i>=0;i--)g.lineTo(2504+i*10,y+36+Math.sin(T*4-i*.8)*3*(.3+flag));g.closePath();inked('#4d9a48',2.4);oval(2534,y+19,8,11,'#c98f52');}});
thing({x:2500,y:-1410,r:50,up:60,verb:'Raise flag',when:()=>!flagUp,act(){flagUp=true;SAVE.flags.campFlag=1;float(2520,-1500,'Camp is open again!',GOLD,2.4);}});
// the bell
let ding=0;
prop({x:2790,y:-1440,w:90,h:110,box:[[-38,-12,14,12],[24,-12,14,12]],paint(g){for(const s of[-31,31]){rr(g,s-6,-86,12,88,3);gInk(g,'#7a5233',2.5);}g.beginPath();g.moveTo(-46,-82);g.lineTo(0,-104);g.lineTo(46,-82);g.closePath();gInk(g,'#c0504d',2.6);}});
live({x:2790,y:-1490,w:90,h:120,sortY:-1439,update(dt){ding=Math.max(0,ding-dt);},draw(g){g.save();g.translate(2790,-1520);g.rotate(Math.sin(T*9)*.5*Math.min(1,ding));g.beginPath();g.moveTo(-8,2);g.quadraticCurveTo(-13,24,-20,34);g.lineTo(20,34);g.quadraticCurveTo(13,24,8,2);g.closePath();inked(GOLD,2.6);circle(0,38,5,OUT);g.restore();if(ding>0)for(let i=0;i<2;i++){const q=(T*1.2+i/2)%1;g.globalAlpha=(1-q)*.6*Math.min(1,ding);g.strokeStyle='#fff6b0';g.lineWidth=4;g.beginPath();g.arc(2790,-1500,30+q*60,0,6.283);g.stroke();}g.globalAlpha=1;}});
thing({x:2790,y:-1415,r:58,up:100,verb:'Ring',act(){ding=3;float(2790,-1560,['DING! DONG!','DINNER! (there is no dinner)','CLANG!','Something far away snored louder.'][this.n++%4],GOLD,2);}});
// talent show stage
let show=0;const ST={x:2790,y:-1210,w:220,h:90};
paint('object',ST.x-20,ST.y-90,ST.w+60,ST.h+190,g=>{const{x,y,w,h}=ST;g.fillStyle='rgba(10,0,25,.3)';g.fillRect(x+8,y+10,w,h);rr(g,x,y,w,h,4);gInk(g,'#c98f52',3);g.strokeStyle='rgba(60,30,10,.4)';g.lineWidth=2;for(let a=x+18;a<x+w;a+=18){g.beginPath();g.moveTo(a,y);g.lineTo(a,y+h-14);g.stroke();}g.beginPath();g.rect(x,y+h-14,w,14);gInk(g,'#8a5a32',2.5);for(let a=0;a<5;a++){g.beginPath();g.moveTo(x+30+a*40,y+h-7);gOval(g,x+30+a*40,y+h-7,4,4,GOLD);}
 for(let k=0;k<2;k++)for(const s of[0,1])logArt(g,x+54+s*112,y+h+44+k*30,78,15,0);});
tall({x:2900,y:-1206,w:250,h:110,box:[-112,-16,224,16],paint(g){rr(g,-112,-88,224,88,4);gInk(g,'#7a2440',3);for(let k=0;k<7;k++){g.fillStyle=k%2?'#a8325a':'#c9406e';g.beginPath();g.moveTo(-108+k*31,-70);g.lineTo(-78+k*31,-70);g.quadraticCurveTo(-74+k*31,-20,-80+k*31,-3);g.lineTo(-106+k*31,-3);g.fill();}rr(g,-118,-104,236,32,8);gInk(g,GOLD,3);gText(g,'TALENT SHOW',0,-82,19,'#7a2440','900 ');}});
live({x:2900,y:-1170,w:260,h:200,z:'over',update(dt){show=Math.max(0,show-dt);},draw(g){if(show<=0||Math.hypot(P.x-2900,P.y+1160)>150)return;const a=Math.min(1,show)*.28,sx=P.x,sy=P.y;g.globalAlpha=a;g.fillStyle='#fff3a8';for(const o of[-120,120]){g.beginPath();g.moveTo(2900+o-5,-1310);g.lineTo(2900+o+5,-1310);g.lineTo(sx+44,sy+8);g.lineTo(sx-44,sy+8);g.fill();}g.globalAlpha=1;for(let i=0;i<10;i++){const q=(T*.6+i/10)%1;g.fillStyle=['#ff9ad1','#ffcf3b','#9fd8ff','#b6ff3b'][i%4];g.fillRect(2795+i*23+Math.sin(T*3+i)*8,-1300+q*170,5,8);}}});
thing({x:2900,y:-1160,r:74,up:50,verb:'Perform',act(){show=4;float(P.x,P.y-52,['Eli does the worm. Badly.','Eli juggles one pinecone!','Eli sings the bus song.','Eli tells a joke. A frog leaves.'][this.n%4],'#fff',2.6);setTimeout(()=>float(2844,-1064,'clap',LIME,1.4),900);setTimeout(()=>float(2956,-1040,'...clap',LIME,1.4),1500);this.n++;}});
critters('frog',2900,-1050,60,3);
// archery range: stand on the line and let one fly
let arrow=null;const HITS=[];
for(const[x,k]of[[2345,0],[2410,1],[2475,2]])prop({x,y:-1040,w:60,h:70,key:'target',box:[-20,-10,40,10],paint(g){for(const s of[-1,1]){g.strokeStyle='#7a5233';g.lineWidth=5;g.beginPath();g.moveTo(s*8,-36);g.lineTo(s*19,1);g.stroke();}for(const[r,c]of[[27,OUT],[25,'#fff'],[19,'#4f81bd'],[13,'#e84a4a'],[6,GOLD]])gOval(g,0,-38,r,r,c);}});
paint('object',2310,-930,200,40,g=>{g.fillStyle='#fff';g.fillRect(2325,-912,170,5);rr(g,2312,-926,12,24,3);gInk(g,'#c0504d',2);});
keepClear(2310,-1060,210,190);
live({x:2410,y:-990,w:220,h:240,sortY:-1030,update(dt){if(arrow){arrow.t+=dt*2.2;if(arrow.t>=1){const ok=arrow.miss;if(!ok)HITS.push([arrow.x2,arrow.y2]);if(HITS.length>7)HITS.shift();float(2410,-1110,ok?['It hit... a tree.','Missed! Sorry, squirrel.'][Math.random()*2|0]:['BULLSEYE!','Pretty good!','It stuck!'][Math.random()*3|0],ok?'#ffd9a8':GOLD,1.8);arrow=null;}}},draw(g){
 const ar=(x,y)=>{g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+18);g.stroke();g.strokeStyle='#e7c37d';g.lineWidth=2;g.stroke();g.fillStyle='#e84a4a';g.fillRect(x-3,y+13,6,6);};for(const[x,y]of HITS)ar(x,y);if(arrow){const q=arrow.t;ar(arrow.x+(arrow.x2-arrow.x)*q,arrow.y+(arrow.y2-arrow.y)*q-Math.sin(q*3.14)*26);}}});
thing({x:2410,y:-900,r:78,up:20,verb:'Shoot arrow',act(){if(arrow)return;const miss=Math.random()<.3,t=[2345,2410,2475][Math.random()*3|0];arrow={x:P.x,y:P.y-16,t:0,miss,x2:t+(miss?36:(Math.random()-.5)*24),y2:miss?-1140:-1078+(Math.random()-.5)*24};}});
// the last bits of camp: canoe rack, laundry, chore board, tent
prop({x:2985,y:-1390,w:120,h:70,box:[-48,-16,96,16],paint(g){for(const s of[-42,42]){rr(g,s-4,-56,8,58,2);gInk(g,'#7a5233',2);}for(const[y,c]of[[-46,'#e84a4a'],[-22,'#4fae9c']]){g.beginPath();g.moveTo(-56,y-6);g.quadraticCurveTo(0,y+18,56,y-6);g.quadraticCurveTo(0,y+2,-56,y-6);gInk(g,c,2.4);}}});
prop({x:2527,y:-1530,w:30,h:8,down:4,paint(){}});
paint('object',2690,-1560,110,60,g=>{for(const s of[2700,2790]){g.fillStyle='#7a5233';g.fillRect(s-2,-1556,4,46);}g.strokeStyle='#fff';g.lineWidth=1.6;g.beginPath();g.moveTo(2700,-1552);g.quadraticCurveTo(2745,-1542,2790,-1552);g.stroke();for(const[a,c]of[[2712,'#e84a4a'],[2732,'#4f81bd'],[2752,'#ffcf3b'],[2770,'#5cb85c']]){g.beginPath();g.rect(a,-1548,14,20);gInk(g,c,1.8);}});
prop({x:2720,y:-1215,w:74,h:80,box:[-30,-10,60,10],paint(g){for(const s of[-28,28]){rr(g,s-3,-48,6,50,2);gInk(g,'#7a5233',2);}rr(g,-34,-72,68,46,4);gInk(g,'#d9b27a',2.5);gOval(g,-14,-49,15,15,OUT);const c=['#e84a4a','#ffcf3b','#4f81bd','#5cb85c'];for(let k=0;k<4;k++){g.fillStyle=c[k];g.beginPath();g.moveTo(-14,-49);g.arc(-14,-49,13,k*1.571,k*1.571+1.571);g.fill();}for(let k=0;k<4;k++){g.fillStyle='#7a5a3a';g.fillRect(6,-64+k*9,22-k%2*6,3);}}});
thing({x:2720,y:-1190,r:46,up:70,verb:'Read',title:'Chore wheel',text:['Monday: Maya sweeps. Tuesday: Jun sweeps. Wednesday: Dev "supervises".','Someone added a fifth chore in crayon: "Hug the lake monster."']});
sight(2620,-1230,150,'Camp Pinecone','Closed for the end of the world. Beds still good.');
critters('butterfly',2560,-1140,90,4);critters('firefly',2700,-1250,260,16);

/* ---------- Pinecone Lake ---------- */
const LAKE=[[3500,-1350,270],[3250,-1370,190],[3750,-1400,210],[3400,-1190,180],[3590,-1150,150],[3594,-1050,85]],ISLE={x:3560,y:-1400,rx:122,ry:88};
// the dry parts: dock, island and stepping stones
const dry=(x,y)=>(x<3320&&y>-1372&&y<-1308)||(x>3246&&x<3322&&y>-1428&&y<-1252)||((x-ISLE.x)/ISLE.rx)**2+((y-ISLE.y)/ISLE.ry)**2<1||(x>3660&&y>-1430&&y<-1370);
const wet=(x,y,m)=>LAKE.some(c=>Math.hypot(x-c[0],y-c[1])<c[2]+(m||0));
for(let y=-1624;y<-964;y+=16){let a=null;for(let x=3040;x<=3980;x+=6){const w=x<3980&&wet(x,y+8)&&!dry(x,y+8);if(w&&a===null)a=x;if(!w&&a!==null){wall(a,y,x-a,16,'water');a=null;}}} // water in strips, so there are no gaps
paint('object',3020,-1660,980,740,g=>{ // on the 'object' layer, so no Gloom puddles land on the water
 const shape=()=>{g.beginPath();for(const[x,y,r]of LAKE){g.moveTo(x+r+20,y);g.arc(x,y,r+20,0,6.283);}for(let y=-1070;y<=-930;y+=10)g[y===-1070?'moveTo':'lineTo'](creekX(y)-75,y);for(let y=-930;y>=-1070;y-=10)g.lineTo(creekX(y)+75,y);g.closePath();};g.save();shape();g.clip();
 const all=(k,c)=>{g.fillStyle=c;g.beginPath();for(const[x,y,r]of LAKE){g.moveTo(x+r+k,y);g.arc(x,y,r+k,0,6.283);}g.fill();},cr=(w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let y=-1070;y<=-930;y+=10)g.lineTo(creekX(y),y);g.stroke();};
 g.lineCap='butt';all(20,'#7a6448');cr(150,'#7a6448');all(8,'#9a8560');all(0,'#2f6a8f');cr(112,'#2f6a8f');all(-14,'#3f86ad');cr(92,'#3f86ad');
 g.fillStyle='rgba(20,60,100,.28)';g.beginPath();g.ellipse(3420,-1420,120,60,.2,0,6.283);g.ellipse(3520,-1230,150,50,0,0,6.283);g.fill();
 const R=seeded(88);for(let i=0;i<90;i++){const x=3070+R()*880,y=-1600+R()*600;if(!wet(x,y,-26))continue;g.strokeStyle='rgba(220,245,255,.4)';g.lineWidth=2;g.beginPath();g.moveTo(x-10,y);g.quadraticCurveTo(x,y-4,x+10,y);g.stroke();}
 for(const[x,y]of[[3130,-1250],[3155,-1235],[3300,-1080],[3335,-1070],[3370,-1088],[3880,-1510],[3850,-1530],[3170,-1500],[3700,-1215],[3680,-1080]]){g.fillStyle='#4fbf3a';g.beginPath();g.arc(x,y,12,.4,6);g.lineTo(x,y);g.fill();g.strokeStyle='#2f7a2a';g.lineWidth=1.6;g.stroke();if((x+y)%3===0){for(let k=0;k<5;k++)gOval(g,x+Math.cos(k*1.26)*4,y-2+Math.sin(k*1.26)*3,3,2.4,'#ff9ad1');gOval(g,x,y-2,2,2,'#ffe27a');}}
 // the sunken rowboat
 g.save();g.translate(3290,-1130);g.rotate(-.35);g.beginPath();g.moveTo(-40,-6);g.quadraticCurveTo(-10,-24,34,-14);g.lineTo(38,8);g.quadraticCurveTo(-10,20,-40,-6);gInk(g,'#8a5a32',2.6);g.beginPath();g.ellipse(2,-3,26,8,0,0,6.283);g.fillStyle='#3f86ad';g.fill();g.fillStyle='rgba(47,106,143,.55)';g.fillRect(-44,2,86,20);g.restore();
 // island and stepping stones
 gOval(g,ISLE.x,ISLE.y+6,ISLE.rx+10,ISLE.ry+10,'#2f6a8f');gOval(g,ISLE.x,ISLE.y,ISLE.rx+5,ISLE.ry+5,'#e0c88f');gOval(g,ISLE.x,ISLE.y-3,ISLE.rx-14,ISLE.ry-14,'#63a34c');flowers(g,3480,-1455,160,100,16,5);
 for(let i=0,x=3694;x<3985;x+=42,i++){gOval(g,x+3,-1394,25,21,'#24587a');g.beginPath();g.ellipse(x,-1400+(i%2?3:-3),23,19,i,0,6.283);gInk(g,i%2?'#a39cae':'#948da0',2.4);gOval(g,x-6,-1407,9,5,'rgba(255,255,255,.3)');}
 g.fillStyle=riftFade(g,'rgba(80,20,150,.5)','rgba(80,20,150,0)');g.fillRect(3000,-1680,1020,780);g.restore();
 for(let i=0;i<70;i++){const c=LAKE[i%5],a=R()*6.283,x=c[0]+Math.cos(a)*(c[2]+8),y=c[1]+Math.sin(a)*(c[2]+8);if(wet(x,y,-2)||y>-1010&&Math.abs(x-3594)<80||y>-1385&&y<-1300&&x<3080||x>3900&&y>-1450&&y<-1360)continue;g.strokeStyle='#3e7a34';g.lineWidth=2.4;for(let k=-1;k<2;k++){g.beginPath();g.moveTo(x+k*4,y);g.lineTo(x+k*7,y-18-R()*10);g.stroke();}if(i%3===0)gOval(g,x,y-24,3,7,'#8a5a32');}
});
paint('object',3000,-1440,340,200,g=>{ // the canoe dock
 g.fillStyle='rgba(10,20,45,.35)';g.fillRect(3030,-1358,290,60);g.fillRect(3258,-1410,72,172);
 for(const[x,y,w,h]of[[3020,-1370,300,60],[3250,-1426,70,172]]){rr(g,x,y,w,h,3);gInk(g,'#b9854c',3);}g.fillStyle='#b9854c';g.fillRect(3252,-1368,30,56);g.strokeStyle='rgba(60,35,15,.45)';g.lineWidth=2;for(let x=3034;x<3250;x+=14){g.beginPath();g.moveTo(x,-1369);g.lineTo(x,-1311);g.stroke();}for(let y=-1412;y<-1256;y+=14){g.beginPath();g.moveTo(3251,y);g.lineTo(3319,y);g.stroke();}
 for(const[x,y]of[[3054,-1310],[3150,-1310],[3150,-1370],[3254,-1256],[3316,-1256],[3254,-1424],[3316,-1424]]){rr(g,x-5,y-14,10,20,3);gInk(g,'#7a5233',2);}
 rr(g,3290,-1300,20,16,2);gInk(g,'#e84a4a',2);g.strokeStyle='#d9b27a';g.lineWidth=3;g.beginPath();g.moveTo(3268,-1270);g.lineTo(3300,-1246);g.stroke();
});
let canoe=0;live({x:3200,y:-1270,w:260,h:140,sortY:-1500,update(dt){canoe=Math.max(0,canoe-dt);},draw(g){const k=canoe>0?Math.sin(canoe/6*3.14):0,x=3150-k*20,y=-1272+k*70+Math.sin(T*1.4)*2;g.beginPath();g.moveTo(x-52,y-12);g.quadraticCurveTo(x,y+22,x+52,y-12);g.quadraticCurveTo(x,y-8,x-52,y-12);inked('#4fae9c',2.6);oval(x,y-7,32,3.5,'#2a5a52');if(canoe>0){oval(x+4,y-13,8,6,'#5fbf3a');for(const o of[-1,1]){circle(x+4+o*4,y-19,3,'#5fbf3a');circle(x+4+o*4,y-19,1.4,OUT);}}g.lineWidth=2;g.strokeStyle='rgba(230,248,255,.6)';g.beginPath();g.ellipse(x,y+8,58,8,0,.3,2.8);g.stroke();}});
thing({x:3160,y:-1326,r:54,up:20,verb:'Push canoe',act(){if(canoe<=0){canoe=6;float(3150,-1300,['A frog is driving it.','Captain Frog again.'][this.n++%2],'#b6ff3b',2.4);}}});
think(3285,-1340,60,'If I fall in, nobody saw it.');
// Lumpy the lake monster: comes up to look around, and ducks if Eli gets too close
let lump=0;live({x:3420,y:-1500,w:200,h:160,sortY:-1470,update(dt){const up=Math.sin(T*.35)>-.35&&Math.hypot(P.x-3420,P.y+1490)>150;lump+=((up?1:0)-lump)*dt*2;},draw(g){if(lump<.03)return;const x=3420+Math.sin(T*.3)*30,y=-1480;g.save();g.beginPath();g.rect(x-90,y-120,180,122);g.clip();const b=(1-lump)*80;
 for(const[o,r]of[[-52,15],[-24,19]]){g.beginPath();g.arc(x+o,y+6+b*.5+Math.sin(T*2+o)*2,r,0,6.283);inked('#4fae9c',2.6);}g.beginPath();g.moveTo(x+8,y+b+8);g.quadraticCurveTo(x+8,y-40+b,x+18,y-58+b);g.lineTo(x+34,y-50+b);g.quadraticCurveTo(x+26,y-30+b,x+30,y+b+8);g.closePath();inked('#4fae9c',2.6);g.beginPath();g.ellipse(x+34,y-58+b,20,13,0,0,6.283);inked('#4fae9c',2.6);blob(x+30,y-70+b,6,'#fff',2);circle(x+31+(P.x>x?2:-2),y-69+b,2.6,OUT);g.strokeStyle=OUT;g.lineWidth=2;g.beginPath();g.arc(x+42,y-58+b,6,.3,2.2);g.stroke();g.restore();g.strokeStyle='rgba(230,248,255,.7)';g.lineWidth=2.5;g.beginPath();g.ellipse(x-6,y+2,70*lump,8,0,0,6.283);g.stroke();}});
thing({x:3285,y:-1395,r:46,up:20,verb:'Wave',title:'Something in the lake',text:['It waved back. With what? It does not have arms.','It is shy. It likes the bell. It has never been invited to dinner.']});
// Kidland, the island nation
prop({x:3520,y:-1418,w:60,h:130,r:8,paint(g){gOval(g,3,1,12,5,'rgba(10,0,25,.3)');rr(g,-3,-120,6,120,2);gInk(g,'#d9b27a',2);g.beginPath();g.moveTo(3,-118);g.lineTo(28,-114);g.lineTo(24,-98);g.lineTo(28,-84);g.lineTo(3,-82);g.closePath();gInk(g,'#ff9ad1',2);gText(g,'K',13,-93,15,'#7a2440','900 ');}});
prop({x:3600,y:-1424,w:110,h:80,box:[-44,-34,88,34],paint(g){gOval(g,8,1,54,12,'rgba(10,0,25,.3)');g.beginPath();g.moveTo(-50,0);g.lineTo(-4,-66);g.lineTo(50,0);g.closePath();gInk(g,'#ffcf3b',3);g.beginPath();g.moveTo(-16,0);g.lineTo(-4,-52);g.lineTo(14,0);g.closePath();gInk(g,'#7a4f1e',2.4);g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(-40,-6);g.lineTo(-10,-50);g.lineTo(-22,-6);g.fill();}});
sight(3560,-1380,70,'Kidland','Population: 3. Now 4. Congratulations, citizen.');
note(3560,-1366,.1);thing({x:3560,y:-1370,r:52,up:20,verb:'Read',title:'Laws of Kidland',text:'1. No bedtime. 2. Snacks for all. 3. Dev may not be King of Snacks again. 4. Eli is a citizen. We saved him a rock to sit on. M, J and D'});
thing({x:3640,y:-1370,r:40,up:20,verb:'Sit on rock',act(){float(P.x,P.y-50,['This is a good rock.','Best rock in the country.'][this.n++%2],'#fff',2);poof(3640,-1376,GOLD,6);}});paint('object',3610,-1400,60,50,g=>stone(g,3640,-1370,18,13,'#b5aec0'));
critters('frog',3160,-1140,60,4);critters('frog',3480,-960,50,3);critters('firefly',3560,-1390,200,16);critters('butterfly',3560,-1400,70,4);

/* ---------- the photo spot, and "bigfoot" ---------- */
clearing(1950,-160,150,70,14);let zip=0;
paint('object',1840,-240,240,170,g=>{bush(g,1905,-150,20,'#2f6a35');bush(g,1996,-148,22,'#3d7a35','#e84a4a');signPost(g,1872,-120,'BIGFOOT CROSSING',122);});
live({x:1950,y:-190,w:130,h:150,sortY:-150,update(dt){zip=Math.max(0,zip-dt);},draw(g){const x=1950,y=-150,w=zip>0?Math.sin(T*14)*.5:0;oval(x+4,y+2,30,8,'rgba(10,0,25,.3)');
 for(const s of[-1,1]){rr(g,x+s*12-9,y-30,18,30,7);inked('#7a5233',2.6);oval(x+s*13,y,12,5,'#5b3a22');g.save();g.translate(x+s*24,y-66);g.rotate(s*(-.25-(s>0?Math.max(0,w)*3+(zip>0?1.2:0):0)));rr(g,-7,0,14,42,7);inked('#7a5233',2.6);g.restore();}
 rr(g,x-27,y-78,54,54,20);inked('#8a6040',3);for(let k=0;k<4;k++){rr(g,x-4,y-70+k*11,8,6,1);g.fillStyle='#c9cdd6';g.fill();g.lineWidth=1.2;g.strokeStyle=OUT;g.stroke();}
 g.save();g.translate(x+(zip>0?24:0),y-88+(zip>0?-6:0));g.rotate(zip>0?.9:Math.sin(T)*.03);g.beginPath();g.ellipse(0,0,23,21,0,0,6.283);inked('#8a6040',3);oval(0,4,14,12,'#d9b98a');for(const s of[-1,1]){blob(s*7,-1,5.4,'#fff',1.8);circle(s*7+(s>0?2:-1),s>0?0:-2,2.2,OUT);}g.fillStyle='#fff';g.fillRect(-7,8,14,4);g.lineWidth=1.4;g.strokeStyle=OUT;g.strokeRect(-7,8,14,4);g.restore();
 if(zip>0){const b=y-86-Math.abs(Math.sin(T*7))*5;oval(x-3,b,9,8,'#c8693a');for(const s of[-1,1]){circle(x-3+s*6,b-8,3,'#c8693a');circle(x-3+s*3.4,b-2,1.7,OUT);}circle(x-3,b+2,1.5,OUT);}}});
solid(1950,-158,20);keepClear(1870,-330,160,210);
sight(1950,-110,90,'The Real Bigfoot','It has a zipper. The REAL bigfoot has a zipper.');
thing({x:1950,y:-120,r:60,up:130,verb:'Unzip',act(o){zip=2.6;float(1950,-275,'SQUIRRELS!',GOLD,1.6);later(o,1900,'Bigfoot',['It is Ranger Dale\'s suit, and it is full of squirrels. They are very organized.','Tag inside: "Property of Dale. Dry clean only."','The squirrels zip it back up. Meeting over.']);}});

/* ---------- beehives: the bees know a secret ---------- */
clearing(760,-120,190,80,34);let bees=0;
for(const[x,y,c]of[[690,-130,'#fff6dc'],[760,-150,'#9fd8ff'],[830,-130,'#ffd1e0']])prop({x,y,w:56,h:66,r:16,paint(g){gOval(g,4,1,26,8,'rgba(10,0,25,.3)');for(const s of[-14,14])g.fillRect(s-2,-6,4,8);rr(g,-20,-28,40,24,2);gInk(g,c,2.5);rr(g,-20,-50,40,22,2);gInk(g,lighter(c,.3),2.5);rr(g,-24,-58,48,10,3);gInk(g,'#b9803f',2.4);g.fillStyle=OUT;g.fillRect(-9,-11,18,4);}});
live({x:760,y:-180,w:360,h:240,z:'over',update(dt){bees=Math.max(0,bees-dt);},draw(g){for(let i=0;i<16;i++){let x=760+Math.sin(T*.9+i*2.1)*(70+i*5),y=-190+Math.sin(T*1.3+i*1.7)*36;if(bees>0){const k=Math.min(1,(6-bees)*1.2,bees),t=i<10?[840-i*16,-214]:i<13?[704+(i-9)*13,-214-(i-9)*13]:[704+(i-12)*13,-214+(i-12)*13];x+=(t[0]-x)*k;y+=(t[1]-y)*k+Math.sin(T*20+i)*1.5*k;}
 oval(x,y-4,3.5,2.4,'rgba(255,255,255,.75)');oval(x,y,4.4,3.2,GOLD);g.fillStyle=OUT;g.fillRect(x-1,y-3,2,6);}}});
thing({x:760,y:-100,r:88,up:110,verb:'Ask bees',title:'The bees',act(){bees=6;float(760,-250,'bzzZZZzz',GOLD,1.6);},text:'The bees make an arrow. It points west, behind the bushes. Bees are great at secrets.'});
CHESTS.push({x:210,y:-140,goo:50});paint('object',130,-190,170,110,g=>{bush(g,160,-120,20,'#2f6a35','#5b6fe0');bush(g,262,-112,19,'#3d7a35');bush(g,235,-176,15,'#2f6a35');});keepClear(150,-190,130,100);

/* ---------- Echo Rock ---------- */
clearing(2650,-150,150,75,12);const echoes=[];
prop({x:2600,y:-170,w:200,h:150,box:[-84,-44,168,42],paint(g){gOval(g,8,-2,90,15,'rgba(10,0,25,.3)');stone(g,-6,-46,90,84,'#948da0');stone(g,58,-20,42,36,'#867f93');g.fillStyle='#6fae4a';g.beginPath();g.ellipse(-20,-112,40,13,-.1,0,6.283);g.ellipse(50,-46,18,7,0,0,6.283);g.fill();g.beginPath();g.ellipse(-22,-46,30,24,0,0,6.283);gInk(g,'#3a3450',3);gOval(g,-18,-40,20,14,'#1c1230');}});
sight(2620,-120,90,'Echo Rock','Rock rock rock rock.');
thing({x:2590,y:-140,r:76,up:120,verb:'Shout',act(){const[a,b]=[['HELLO!',['Hello!','hello','ello...']],['I AM NOT SCARED!',['Not scared!','scared','a bit scared...']],['WHO IS THERE?',['Who is there?','is there?','no one. go away.']],['I LIKE BEANS!',['Like beans!','beans','...really?']]][this.n++%4];float(P.x,P.y-50,a,'#fff',1.4);b.forEach((t,i)=>setTimeout(()=>float(2578+i*46,-235-i*30,t,['#d9d3ea','#b0a8c8','#8f88a8'][i],1.8),900+i*900));}});

/* ---------- the log bridge and the creek ---------- */
BRIDGES.push({y:-520,h:130,name:'Log Bridge',wood:true});

/* ---------- the Far Woods: a quiet camp past the creek ---------- */
openEnd(3470,-455);openEnd(3610,-455);openEnd(410,-370);openEnd(660,-1000);
CAMPS.push({x:3990,y:-790,name:'Hush Camp'});
keepClear(3880,-890,220,190);// the camp is a wide spot in the path
for(const[k,c]of[[4,'#6f5b3a'],[0,'#a98a5c']])paint(k?'pathEdge':'pathTop',3830,-930,320,290,g=>gOval(g,3990,-790,122+k,86+k,c));
prop({x:3900,y:-840,w:120,h:90,box:[-46,-34,92,34],paint(g){gOval(g,8,1,56,12,'rgba(10,0,25,.3)');g.beginPath();g.moveTo(-54,0);g.lineTo(-2,-74);g.lineTo(54,0);g.closePath();gInk(g,'#e8743a',3);g.beginPath();g.moveTo(-16,0);g.lineTo(-2,-58);g.lineTo(14,0);g.closePath();gInk(g,'#3a2030',2.4);g.beginPath();g.rect(24,-26,14,13);gInk(g,'#ffcf3b',1.8);}});
paint('object',4020,-900,110,90,g=>{logArt(g,4075,-850,70,18,.1);gOval(g,4048,-818,9,6,'#fff');});

/* ---------- Moss: the something enormous ---------- */
const MX=4390,MY=-1200;let pet=0,mAl=1;
keepClear(MX-340,MY-330,680,520);
paint('object',MX-400,MY-360,800,560,g=>{ // no Gloom here: it is painted on top of the purple
 for(const[k,c]of[[1,'rgba(90,160,74,.55)'],[.95,'#589a48'],[.78,'#66a84e'],[.5,'#74b858']])gOval(g,MX,MY-80,385*k,262*k,c);const Q=seeded(77);for(let i=0;i<150;i++){const a=Q()*6.283,d=Math.sqrt(Q())*.92,x=MX+Math.cos(a)*d*370,y=MY-80+Math.sin(a)*d*250;g.strokeStyle=i%2?'#478a3c':'#9ad46e';g.lineWidth=1.7;g.beginPath();g.moveTo(x-3,y);g.lineTo(x-5,y-6);g.moveTo(x,y);g.lineTo(x,y-8);g.moveTo(x+3,y);g.lineTo(x+5,y-6);g.stroke();}flowers(g,MX-310,MY-20,620,130,60,403);flowers(g,MX-320,MY-270,640,200,30,404);});
for(const[a,b,r]of[[-195,-70,62],[-90,-80,78],[30,-80,82],[140,-70,70],[215,-50,46]])solid(MX+a,MY+b,r);
const mossArt=g=>{g.translate(320,380);gOval(g,16,-6,290,44,'rgba(10,0,25,.32)');
 g.beginPath();g.ellipse(250,-34,44,26,.2,0,6.283);gInk(g,'#4a7d52',4);                                              // tail
 g.beginPath();g.moveTo(-200,-10);g.bezierCurveTo(-190,-250,0,-300,110,-250);g.bezierCurveTo(240,-210,280,-80,240,-14);g.quadraticCurveTo(20,14,-200,-10);g.closePath();gInk(g,'#5a9462',5);
 g.fillStyle='#6fae72';g.beginPath();g.ellipse(-20,-190,130,50,-.2,0,6.283);g.fill();g.fillStyle='#8a6a4a';for(const[a,b,r]of[[60,-110,15],[120,-150,11],[170,-90,13],[95,-60,9],[20,-130,8]])gOval(g,a,b,r,r*.7,'#4a7d52');
 for(const[a,b,k,i]of[[30,-262,'pine',0],[86,-250,'birch',1],[140,-226,'maple',0],[-30,-262,'pine',2],[-76,-240,'maple',2]]){g.save();g.translate(a,b);g.scale(.72,.72);T_[k][2](g,i);g.restore();}
 for(const[a,b]of[[-10,-240],[60,-232],[112,-220],[180,-180],[-100,-214]])bush(g,a,b,16,'#3d7a35','#ff9ad1');shroom(g,205,-150,20,'#e84a4a');shroom(g,182,-172,13,'#e84a4a');
 for(const[a,b]of[[170,-16],[226,-24]]){g.beginPath();g.ellipse(a,b,34,22,0,0,6.283);gInk(g,'#c8743a',4);for(let k=0;k<4;k++)gOval(g,a-22+k*14,b+13,6,5,'#f0c08a');}                         // the big orange feet
 g.beginPath();g.ellipse(-190,-84,102,82,0,0,6.283);gInk(g,'#5a9462',5);gOval(g,-206,-128,50,22,'#6fae72');
 for(const s of[-1,1]){g.beginPath();g.moveTo(-190+s*56,-146);g.quadraticCurveTo(-190+s*76,-196,-190+s*100,-180);g.quadraticCurveTo(-190+s*92,-150,-190+s*78,-128);g.closePath();gInk(g,'#d9c08a',4);}
 g.beginPath();g.ellipse(-190,-48,60,40,0,0,6.283);gInk(g,'#a5cf8f',3.5);for(const s of[-1,1]){gOval(g,-190+s*14,-66,7,5,OUT);gOval(g,-190+s*76,-62,15,9,'rgba(255,120,130,.5)');}
 for(let k=0;k<9;k++)flowers(g,-262+k*16,-172+Math.abs(k-4)*4,1,1,2,k+9);                                            // a flower crown
 g.beginPath();g.ellipse(-80,-24,56,26,-.1,0,6.283);gInk(g,'#5a9462',4);g.beginPath();g.ellipse(-34,-28,17,18,0,0,6.283);gInk(g,'#c98f52',3);for(const s of[-1,1]){g.beginPath();g.arc(-34+s*13,-44,7,0,6.283);gInk(g,'#c98f52',2.5);gOval(g,-34+s*6,-31,2.2,2.2,OUT);}gOval(g,-34,-24,3,2.2,OUT); // its teddy bear
};
live({x:MX,y:MY-150,w:680,h:480,sortY:MY-6,update(dt){pet=Math.max(0,pet-dt);const hid=P.y<MY-40&&P.y>MY-330&&Math.abs(P.x-MX)<290;mAl+=((hid?.45:1)-mAl)*Math.min(1,dt*8);},draw(g){
 const s=sprite('moss',640,440,mossArt),k=1+Math.sin(T*1.1)*.014;g.globalAlpha=mAl;g.drawImage(s.c,MX-320,MY-380*k,640,440*k);
 const ex=MX-190,ey=MY-98*k;g.strokeStyle=OUT;g.lineWidth=5;g.lineCap='round';for(const o of[-1,1]){if(pet>0&&(o>0||pet>2)){blob(ex+o*38,ey,15,'#fff6dc',4);circle(ex+o*38+clamp((P.x-ex)*.04,-5,5),ey+4,7,'#7a4f1e');}else{g.beginPath();g.arc(ex+o*38,ey-4,14,.25,2.9);g.stroke();}}
 g.beginPath();g.arc(ex,MY-44*k,pet>0?22:12,.35,2.8);g.stroke();
 if(pet<=0){const b=10+Math.sin(T*1.1)*9;g.globalAlpha=mAl*.75;blob(ex+20,MY-64*k-b*.4,b,'#bfe8ff',2.5);g.globalAlpha=mAl;for(let i=0;i<3;i++){const q=(T*.3+i/3)%1;g.globalAlpha=(1-q)*mAl;label('Z',ex-90-q*40+Math.sin(q*6)*8,MY-190-q*80,'#fff',20+q*22);}}
 g.globalAlpha=1;}});
sight(MX-60,MY+60,210,'Moss','Biggest thing in the world. Sleeps with a teddy bear.');
think(MX-20,MY+170,120,'The hill has a nose. The hill has a NOSE.');
const MOSSY=['It looks at Eli for a long time. Then it smiles, and the ground shakes a little.','The Gloom stops right where its flowers start. Maybe that is why it sleeps here.','It pats Eli with one toe. Gently. Eli falls over anyway.'];
thing({x:MX-190,y:MY+36,r:88,up:200,verb:'Pet nose',act(o){pet=6;later(o,2400,'Moss',MOSSY);for(let i=0;i<7;i++)float(MX-250+i*20,MY-160-(i%3)*18,'♥','#ff8fa8',1.4+i*.15);float(MX-190,MY-215,['hrrrmmm?','mmmmm.','boop.'][o.n++%3],'#d9f5c0',2.4);}});
note(4240,-1120,.2);thing({x:4240,y:-1120,r:50,up:20,verb:'Read',title:'Last note from the woods',text:'Eli! We found it! It snores, so nobody slept. We are off to Honeydew Farms. Take Forest Road south, all the way down Farm Lane. Dev smells corn. Maya'});
light(MX-190,MY-60,150,.6,'#b6ff8b');light(MX+80,MY-160,170,.5,'#b6ff8b');critters('firefly',MX,MY-20,300,22);critters('butterfly',MX,MY+60,220,8);critters('bunny',MX+130,MY+110,110,5);

/* ---------- Glowcap Hollow: mushrooms as big as umbrellas ---------- */
const caps=[[4290,-300,1.1,'#5ff2d0'],[4400,-340,1.5,'#9f7fff'],[4480,-250,1.2,'#5ff2d0'],[4350,-190,.9,'#ff8ad9'],[4560,-340,.9,'#ff8ad9']],bop=[0,0,0,0,0];
keepClear(4240,-500,390,390);paint('ground',4190,-480,480,400,g=>{for(const k of[1,.8,.55])gOval(g,4425,-290,232*k,170*k,'rgba(70,50,120,.22)');const R=seeded(15);for(let i=0;i<26;i++)gOval(g,4250+R()*360,-420+R()*280,5+R()*10,3+R()*5,'rgba(95,242,208,.25)');for(let i=0;i<10;i++)shroom(g,4250+R()*360,-400+R()*260,8,'#5ff2d0');});
caps.forEach(([x,y,s,c],i)=>{
 prop({x,y,w:130*s,h:140*s,r:13*s,paint(g){g.scale(s,s);gOval(g,6,1,40,11,'rgba(10,0,25,.35)');g.beginPath();g.moveTo(-14,2);g.quadraticCurveTo(-7,-40,-11,-76);g.lineTo(11,-76);g.quadraticCurveTo(7,-40,15,2);g.closePath();gInk(g,'#e9e0f5',3);g.beginPath();g.ellipse(0,-74,54,15,0,0,6.283);gInk(g,'#cbb8e8',3);g.beginPath();g.moveTo(-56,-76);g.bezierCurveTo(-52,-150,52,-150,56,-76);g.quadraticCurveTo(0,-58,-56,-76);g.closePath();gInk(g,c,3.4);for(const[a,b,r]of[[-28,-96,8],[4,-114,10],[32,-92,7],[-4,-84,5]])gOval(g,a,b,r,r*.8,'rgba(255,255,255,.75)');}});
 light(x,y-80*s,120*s,.7,c);
 thing({x,y:y+8,r:48,up:130*s,verb:'Bonk',act(){bop[i]=1;float(x,y-140*s,['bomm','BOMMM','bimm','bip!','bopp'][i],c,1.4);}});});
live({x:4430,y:-330,w:460,h:360,z:'glow',update(dt){for(let i=0;i<5;i++)bop[i]=Math.max(0,bop[i]-dt);},draw(g){caps.forEach(([x,y,s,c],i)=>{const k=bop[i],d=darkness();if(d>.1||k>0){g.globalAlpha=d*.22+k*.3;circle(x,y-94*s,(62+Math.sin(T*2+i)*4+k*20)*s,c);}if(k>0){g.globalAlpha=k;for(let j=0;j<6;j++)circle(x+Math.cos(j*1.05)*70*(1.2-k)*s,y-94*s+Math.sin(j*1.05)*50*(1.2-k)*s,4,'#fff');}});g.globalAlpha=1;}});
sight(4400,-230,130,'Glowcap Hollow','Bonk them. You know you want to.');
CHESTS.push({x:4630,y:-190,goo:50});think(4060,-430,90,'The trees went purple. Trees should not.');

/* ---------- light, animals, and things to trip over ---------- */
clearing(1720,-300,110,60,12);clearing(3180,-640,150,90,22);clearing(980,-1700,100,60,12);clearing(2440,-330,90,50,8);clearing(3380,-1840,120,40,10);clearing(300,-1100,100,60,14);
critters('crow',1495,-900,70,5);critters('crow',2330,-430,70,4);critters('bunny',1720,-300,80,4);critters('bunny',3180,-640,90,4);critters('butterfly',3180,-640,110,6);critters('crow',4210,-1620,60,4);
critters('firefly',640,-960,220,18);critters('firefly',1240,-1030,130,12);critters('firefly',2200,-460,160,10);critters('firefly',560,-200,160,10);
for(const[x,y,l,a]of[[1350,-1180,110,.1],[1690,-1250,120,-.12],[2900,-860,130,.08],[3150,-240,110,0],[320,-840,100,.1],[4550,-1000,120,-.1]])prop({x,y,w:l+40,h:44,key:'log'+l+a,box:[-l/2,-24,l,20],paint(g){logArt(g,0,-13,l,30,a);fern(g,-l*.4,2,14);shroom(g,l*.3,2,8,'#d38b3a');}});
for(const[x,y,s]of[[1600,-620,34],[2500,-700,38],[3050,-900,32],[840,-840,30],[4100,-1700,36],[3800,-700,30],[2950,-1880,30]])prop({x,y,w:s*2.6,h:s*1.7,key:'rock'+s,r:s*.8,ry:s*.3,paint(g){stone(g,0,-s*.4,s,s*.9);g.fillStyle='#6fae4a';g.beginPath();g.ellipse(-s*.2,-s*1.05,s*.45,s*.16,-.1,0,6.283);g.fill();}});
// a door standing all alone in the far corner of the woods
path(18,[4070,-1480],[4130,-1620],[4300,-1720],[4480,-1790],[4610,-1790]);
let knock=0;prop({x:4640,y:-1810,w:80,h:110,box:[-28,-12,56,12],paint(g){gOval(g,6,1,36,8,'rgba(10,0,25,.3)');rr(g,-32,-96,64,98,4);gInk(g,'#5a3a7a',3);rr(g,-24,-88,48,88,3);gInk(g,'#9d4dff',2.5);for(const y of[-80,-42]){rr(g,-17,y,34,30,2);gInk(g,'#b57aff',2);}gOval(g,17,-44,4,4,GOLD);}});
live({x:4640,y:-1850,w:60,h:100,sortY:-1809,update(dt){knock=Math.max(0,knock-dt);},draw(){if(knock>0){rr(ctx,4627,-1888,26,12,2);inked('#1a0d2b',2);for(const s of[-1,1])circle(4640+s*6,-1882,3,'#ffe27a');}}});
thing({x:4640,y:-1785,r:56,up:110,verb:'Knock',title:'A door. Just a door.',act(){knock=3;float(4640,-1925,'knock knock',GOLD,1.4);},text:['"Occupied!"','"Whoever you are, wipe your feet."','"No Glords today, thank you."','There is nothing behind it. Eli checked. Twice.']});
// a bench with the best view of the lake
prop({x:3500,y:-1690,w:90,h:46,box:[-36,-16,72,14],paint(g){gOval(g,4,1,40,8,'rgba(10,0,25,.3)');for(const s of[-30,30]){g.beginPath();g.rect(s-3,-14,6,15);gInk(g,'#5c6370',1.8);}rr(g,-38,-40,76,12,3);gInk(g,'#c98f52',2.4);rr(g,-40,-20,80,9,3);gInk(g,'#c98f52',2.4);}});
thing({x:3500,y:-1665,r:52,up:50,verb:'Sit',title:'The good bench',text:['The lake is very quiet. For one minute, nothing chases Eli.','A tiny sign: "For Grandma Pru, who liked it here."']});

/* ---------- monsters: a few, mostly far from the fun ---------- */
SPAWNS.push(['sham',1495,-1230],['sham',1530,-1260],['sham',1180,-120],['crit',270,-1420],['crit',300,-1450],['sham',1000,-1790],
 ['crit',2060,-1190],['crit',2090,-1160],['sham',2470,-800],['sham',2510,-780],['sham',2380,-130],['spit',3190,-870],['crit',3260,-180],['crit',3290,-160],
 ['armor',3850,-180],['sham',4600,-560],['spit',4640,-640],['armor',4000,-1800],['sham',4560,-1640],['sham',4600,-1660]);

/* ---------- the woods on the pause map ---------- */
mapArt(g=>{g.fillStyle='rgba(20,60,30,.35)';g.fillRect(0,-2000,4800,1960);g.fillStyle='#b59c69';g.fillRect(2320,-1500,700,400);g.fillStyle='#6fae52';g.beginPath();g.ellipse(MX,MY-60,320,210,0,0,6.283);g.fill();
 g.fillStyle='#3f86ad';for(const[x,y,r]of LAKE){g.beginPath();g.arc(x,y,r,0,6.283);g.fill();}g.fillStyle='#63a34c';g.beginPath();g.ellipse(ISLE.x,ISLE.y,ISLE.rx,ISLE.ry,0,0,6.283);g.fill();g.fillStyle='#b9854c';g.fillRect(3020,-1370,300,60);
 g.fillStyle='#8f8a9c';g.fillRect(234,-700,750,280);g.fillStyle='#24602c';g.beginPath();g.arc(640,-1350,330,0,6.283);g.fill();});
})();

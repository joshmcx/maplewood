/* ================================================================
   PUZZLES: ten things to figure out, two in each region.
   Each one follows the same plan:
     puzzle({...})        its name, its reward, and what "solved" looks like
     live({update,draw})  the parts that move
     thing({...})         the button that shows up near it
   When one is solved, solve(p) opens a chest and lights a lantern
   on the string by the treehouse.
   ================================================================ */
(()=>{
const PZ=[],{sin,cos,hypot,abs,min,max,PI}=Math;
const LCOL=['#ff6b6b','#ff9a3d','#ffcf3b','#b6ff3b','#4fe0a0','#4fd8ff','#5b8cff','#b07bff','#ff7ad9','#fff2c0'];
const far=(x,y)=>hypot(P.x-x,P.y-y);
const isDone=p=>!!SAVE.flags['pz '+p.id];
// puzzle({id,x,y,name,line,win,chest:[x,y],goo,onDone}): onDone puts the pieces in their solved places
function puzzle(p){
 PZ.push(p);sight(p.x,p.y,p.r||130,p.name,p.line);
 live({x:p.x,y:p.y,w:10,h:10,z:'under',draw(){},update(){if(isDone(p)&&!p.ready){p.ready=true;if(p.onDone)p.onDone();CHESTS.push({x:p.chest[0],y:p.chest[1],goo:p.goo||50,id:'pz '+p.id});}}});
 keepClear(p.chest[0]-40,p.chest[1]-40,80,80);
 return p;
}
function solve(p){
 if(isDone(p))return;hideNote();sfx('solve');SAVE.flags['pz '+p.id]=1;say(p.win,'A lantern just lit up at your treehouse');
 for(let i=0;i<6;i++)poof(P.x+cos(i)*50,P.y-20+sin(i)*34,LCOL[i],8);poof(p.chest[0],p.chest[1],GOLD,9);shake=6;saveGame();
}
window.PUZZLES=PZ;   // the pause map counts these
// a wooden sign on a post
const board=(x,y,lines,w)=>prop({x,y,w:(w||120)+16,h:34+lines.length*17,r:8,key:'pzb'+lines.join(),paint(g){const h=lines.length*17+10;gShadow(g,4,2,18,5);g.fillStyle=OUT;g.fillRect(-5,-24,10,26);g.fillStyle='#8a5a32';g.fillRect(-3,-24,6,24);rr(g,-(w||120)/2,-22-h,w||120,h,5);gInk(g,'#d9a866',2.6);lines.forEach((t,i)=>gText(g,t,0,-22-h+18+i*17,13,'#3a2414','900 '));}});
// little pictures used on locks, kites and stones
function icon(g,k,x,y,r,col){
 g.save();g.translate(x,y);g.scale(r/10,r/10);
 if(k==='echo'){for(const[w,c]of[[5.4,OUT],[2.6,col]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';for(const q of[5,10,15]){g.beginPath();g.arc(-8,0,q,-.8,.8);g.stroke();}}circle(-9,0,3.4,OUT);g.restore();return;}
 g.beginPath();
 if(k==='star')for(let i=0;i<10;i++){const a=i*.6283-1.571,q=i%2?4.6:10;g.lineTo(cos(a)*q,sin(a)*q);}
 else if(k==='moon'){g.arc(0,0,9,.7,5.6);g.quadraticCurveTo(-3,-1,6.9,5.8);}
 else if(k==='fish'){g.ellipse(-2,0,7.5,5,0,0,6.283);g.moveTo(4,0);g.lineTo(11,-6);g.lineTo(11,6);}
 else if(k==='crown'){g.moveTo(-9,7);g.lineTo(-10,-6);g.lineTo(-4,0);g.lineTo(0,-9);g.lineTo(4,0);g.lineTo(10,-6);g.lineTo(9,7);}
 else if(k==='leaf'){g.moveTo(0,10);g.quadraticCurveTo(-12,0,0,-10);g.quadraticCurveTo(12,0,0,10);}
 else if(k==='tree'){g.rect(-2,3,4,7);g.moveTo(8,-2);g.arc(0,-2,8,0,6.283);}
 else if(k==='creek'){for(const b of[-6,0,6]){g.moveTo(-10,b);g.quadraticCurveTo(-5,b-6,0,b);g.quadraticCurveTo(5,b+6,10,b);g.quadraticCurveTo(5,b+2,0,b-2);g.quadraticCurveTo(-5,b-8,-10,b);}}
 else if(k==='shadow'){g.arc(0,-6,4,0,6.283);g.moveTo(-6,10);g.quadraticCurveTo(-5,-3,0,-3);g.quadraticCurveTo(5,-3,6,10);}
 else if(k==='shroom'){g.arc(0,-1,9,PI,0);g.rect(-3,-1,6,10);}
 g.closePath();g.fillStyle=col;g.fill();g.lineWidth=1.8;g.strokeStyle=OUT;g.lineJoin='round';g.stroke();g.restore();
}

/* ================================================================
   THE TREEHOUSE LANTERNS: one for every puzzle Eli cracks
   ================================================================ */
const LX=150,LY=1445;
for(const x of[LX,LX+290])prop({x,y:LY,w:40,h:108,r:8,key:'lanternpost',paint(g){gShadow(g,4,2,14,5);rr(g,-5,-92,10,94,3);gInk(g,'#8a5a32',2.6);g.beginPath();g.arc(0,-92,6,0,6.283);gInk(g,'#d9a866',2.4);}});
keepClear(LX-20,LY-70,330,110);
const nDone=()=>PZ.filter(isDone).length;
live({x:LX+145,y:LY-40,w:340,h:130,sortY:LY,draw(g){
 const sag=k=>LY-88+sin(k*PI)*26;g.strokeStyle=OUT;g.lineWidth=2.5;g.beginPath();for(let i=0;i<=20;i++)g.lineTo(LX+290*i/20,sag(i/20));g.stroke();
 PZ.forEach((p,i)=>{const k=(i+.8)/10.6,x=LX+290*k,y=sag(k)+14+sin(T*1.6+i)*1.5,on=isDone(p);if(on){g.globalAlpha=.3;circle(x,y,19,LCOL[i]);g.globalAlpha=1;}rr(g,x-7,y-9,14,18,5);g.fillStyle=on?LCOL[i]:'#4b4660';g.fill();g.lineWidth=2;g.strokeStyle=OUT;g.stroke();if(on)circle(x,y,3,'#fff');});}});
live({x:LX+145,y:LY-60,w:340,h:240,z:'glow',draw(g){const d=darkness();if(d>.1)PZ.forEach((p,i)=>{if(!isDone(p))return;const k=(i+.8)/10.6;g.globalAlpha=d*.5;circle(LX+290*k,LY-74+sin(k*PI)*26,22,LCOL[i]);g.globalAlpha=1;circle(LX+290*k,LY-74+sin(k*PI)*26,5,'#fff');});},
 update(dt){if(nDone()<10)return;if(!SAVE.flags.allPuzzles){SAVE.flags.allPuzzles=1;say('All ten lanterns!','You are officially the smartest kid in Maplewood');addGoo(1000,LX+145,LY-40);}if(Math.random()<dt*1.4)poof(LX+Math.random()*290,LY-120-Math.random()*130,LCOL[Math.random()*10|0],9);}});
board(LX+145,LY+36,['BRAIN LANTERNS'],136);
thing({x:LX+145,y:LY+30,r:75,up:60,verb:'Read',act(){
 const left=PZ.filter(p=>!isDone(p));if(!left.length){showNote('10 of 10',"Okay. You are smarter than me. Tell NOBODY. Jun");return;}
 showNote(nDone()+' of 10 lanterns lit','I hid ten puzzles around Maplewood. Every one you crack lights a lantern. No, I will not tell you where. Jun');}});

/* ================================================================
   OLD TOWN 1: THE TIME CAPSULE. Three clues are out in the park
   ================================================================ */
{const X=3390,Y=960,S=['leaf','moon','star','crown','fish'],C=['#e84a4a','#3f7dff','#ffcf3b'],N=['red','blue','yellow'],ANS=[4,3,2],at=[0,0,0];
 const p=puzzle({id:'capsule',x:X,y:Y+30,name:"Horace's Time Capsule",line:'Buried 100 years ago. Locked by somebody very smug.',win:'The time capsule pops open!',chest:[X,Y+74],onDone(){ANS.forEach((a,i)=>at[i]=a);}});
 prop({x:X,y:Y,w:170,h:92,box:[-72,-34,144,34],paint(g){gShadow(g,8,3,82,12);rr(g,-74,-60,148,62,9);gInk(g,'#8f8aa6',3);rr(g,-74,-78,148,26,12);gInk(g,'#b5b0c8',3);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(-60,-74,110,4);gText(g,'OPEN IN 100 YEARS',0,-60,12,'#3a3450','900 ');}});
 live({x:X,y:Y-30,w:180,h:120,sortY:Y+1,draw(g){for(let i=0;i<3;i++){const x=X-46+i*46;g.beginPath();g.arc(x,Y-27,18,0,6.283);g.fillStyle=C[i];g.fill();g.lineWidth=2.6;g.strokeStyle=OUT;g.stroke();circle(x,Y-27,13,'#fff6dc');icon(g,S[at[i]],x,Y-27,9,isDone(p)?'#4fe07a':'#5a4a78');}}});
 const dial=()=>clamp(Math.round((P.x-X)/46)+1,0,2);
 const t=thing({x:X,y:Y+22,r:78,up:84,verb:'Turn',when(){const i=dial();t.verb='Turn '+N[i];t.x=X-46+i*46;return !isDone(p);},act(){const i=dial();at[i]=(at[i]+1)%5;float(X-46+i*46,Y-52,'click',C[i],.8);if(at.every((a,k)=>a===ANS[k]))solve(p);}});
 keepClear(X-250,Y+30,190,110);board(X-150,Y+130,['RED KITE. BLUE FLAG.','YELLOW BOAT.','WHAT DO THEY WEAR?'],168);
 // clue 1: a red kite that got away from the kite tree
 prop({x:3500,y:270,w:90,h:120,r:7,paint(g){gShadow(g,3,2,12,4);g.strokeStyle='#5b3a1e';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(0,-46);g.stroke();g.beginPath();g.moveTo(0,-114);g.lineTo(32,-74);g.lineTo(0,-28);g.lineTo(-32,-74);g.closePath();gInk(g,'#e84a4a',3);icon(g,'fish',0,-74,14,'#fff6dc');g.strokeStyle='#ffcf3b';g.lineWidth=3;g.beginPath();g.moveTo(0,-28);g.quadraticCurveTo(24,-16,12,0);g.stroke();}});
 thing({x:3500,y:270,r:70,up:122,verb:'Look',title:'A red kite',text:'Kite number seven. It has a fish painted on it. Kites cannot swim. Fish cannot fly. Good team.'});
 // clue 2: a blue flag on the beach by the pirate ship
 live({x:2935,y:1890,w:90,h:140,sortY:1950,draw(g){oval(2939,1952,12,4,'rgba(10,0,25,.28)');g.fillStyle=OUT;g.fillRect(2901,1832,9,120);g.fillStyle='#d9a866';g.fillRect(2903,1834,5,116);const w=i=>sin(T*4-i*.7)*3*i/5;g.beginPath();g.moveTo(2910,1838);for(let i=1;i<=5;i++)g.lineTo(2910+i*13,1838+w(i));for(let i=5;i>=0;i--)g.lineTo(2910+i*13,1884+w(i));g.closePath();g.fillStyle='#3f7dff';g.fill();g.lineWidth=2.6;g.strokeStyle=OUT;g.stroke();icon(g,'crown',2942,1861+w(3),12,'#ffcf3b');}});
 solid(2905,1948,8);thing({x:2920,y:1950,r:70,up:122,verb:'Look',title:'A blue flag',text:'A crown. The S.S. Splinter is a ROYAL pirate ship now. The crew is one squirrel.'});
 // clue 3: a yellow toy boat on the duck pond
 live({x:3960,y:810,w:90,h:90,z:'under',draw(g){const y=812+sin(T*1.7)*3;g.save();g.translate(3985,y);g.rotate(sin(T*1.3)*.05);g.fillStyle='rgba(220,245,255,.5)';g.beginPath();g.ellipse(0,11,30,6,0,0,6.283);g.fill();g.beginPath();g.moveTo(-26,-2);g.lineTo(26,-2);g.lineTo(17,12);g.lineTo(-17,12);g.closePath();g.fillStyle='#ffcf3b';g.fill();g.lineWidth=2.6;g.strokeStyle=OUT;g.stroke();g.beginPath();g.moveTo(0,-3);g.lineTo(0,-42);g.lineTo(28,-8);g.closePath();g.fillStyle='#fff6dc';g.fill();g.stroke();icon(g,'star',9,-17,8,'#ffb02e');g.restore();}});
 thing({x:3950,y:830,r:85,up:60,verb:'Look',title:'A yellow boat',text:'There is a star on the sail. The ducks salute it. All of them. At once.'});}

/* ================================================================
   OLD TOWN 2: THE THIRSTY GARDEN. Turn the pipes to carry the water
   ================================================================ */
{const X=2956,Y=2046,C=56,W=5,H=3,D=[[0,-1],[1,0],[0,1],[-1,0]];   // sides of a pipe: 1 up, 2 right, 4 down, 8 left
 const way=[[0,1],[0,0],[1,0],[1,1],[1,2],[2,2],[3,2],[3,1],[3,0],[4,0],[4,1]],good=Array(15).fill(0),pipe=[];
 const side=(a,b)=>b[0]>a[0]?2:b[0]<a[0]?8:b[1]>a[1]?4:1,R=seeded(41);
 way.forEach((c,i)=>{good[c[1]*W+c[0]]=(i?side(c,way[i-1]):8)|(i<way.length-1?side(c,way[i+1]):2);});
 for(let i=0;i<15;i++){if(!good[i])good[i]=[3,5,6][R()*3|0];let m=good[i];for(let k=1+(R()*3|0);k--;)m=(m<<1|m>>3)&15;pipe[i]=m;}
 const spin=Array(15).fill(0);let wet=new Set(),bloom=0;
 function flow(){wet=new Set();if(!(pipe[W]&8))return false;const q=[W];wet.add(W);while(q.length){const i=q.pop(),x=i%W,y=i/W|0;D.forEach(([a,b],d)=>{if(!(pipe[i]>>d&1))return;const u=x+a,v=y+b,j=v*W+u;if(u<0||v<0||u>=W||v>=H||wet.has(j)||!(pipe[j]>>((d+2)%4)&1))return;wet.add(j);q.push(j);});}return wet.has(9)&&!!(pipe[9]&2);}
 const p=puzzle({id:'pipes',x:3100,y:2180,name:'The Thirsty Garden',line:'The flowers are down here. The water is over there.',win:'The garden wakes up!',chest:[3392,2060],onDone(){good.forEach((m,i)=>pipe[i]=m);flow();}});
 window.PIPES=()=>({wet,out(x,y,way){const i=way.findIndex(c=>c[0]===x&&c[1]===y),n=way[i+1];return !!(pipe[y*W+x]&(n?side([x,y],n):2));}});   // for tools/puzzles.mjs
 flow();keepClear(2820,2000,560,330);
 paint('object',2880,2010,500,240,g=>{softPatch(g,2920,2036,310,186,'#8a6a42',6);rr(g,3246,2036,110,186,8);gInk(g,'#6b4a2e',3);g.fillStyle='#4f3522';for(let i=0;i<4;i++)g.fillRect(3256,2050+i*44,90,22);
  for(let i=0;i<15;i++){rr(g,X+i%W*C-25,Y+(i/W|0)*C+3,50,50,6);g.fillStyle='rgba(50,30,15,.35)';g.fill();}
  // the tap
  rr(g,2896,2116,40,20,4);gInk(g,'#c9cdd6',2.6);g.beginPath();g.arc(2910,2108,10,0,6.283);gInk(g,'#e84a4a',2.6);});
 live({x:3120,y:2130,w:500,h:240,z:'under',update(dt){for(let i=0;i<15;i++)spin[i]=max(0,spin[i]-dt*7);if(isDone(p))bloom=min(1,bloom+dt*.5);},draw(g){
  for(let i=0;i<15;i++){const x=X+i%W*C,y=Y+(i/W|0)*C+28,on=wet.has(i);g.save();g.translate(x,y);if(spin[i])g.rotate(-spin[i]*PI/2);g.lineCap='butt';g.lineJoin='round';
   for(const[w,c]of[[19,OUT],[14,on?'#7f93a8':'#a8a3b5'],[6,on?'#4fd8ff':'#5b5668']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();const o=D.filter((d,k)=>pipe[i]>>k&1);g.moveTo(o[0][0]*26,o[0][1]*26);g.lineTo(0,0);g.lineTo(o[1][0]*26,o[1][1]*26);g.stroke();}
   if(on)circle(sin(T*5+i)*3,cos(T*6+i)*3,2.4,'#e8fbff');g.restore();}
  for(let i=0;i<16;i++){const x=3266+i%4*23,y=2070+(i/4|0)*44,k=clamp(bloom*2-i%5*.2,0,1),h=10+k*16,b=(1-k)*9;g.strokeStyle=k>.5?'#3f9a3a':'#8f8a45';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x,y-h,x+b,y-h+b*.6);g.stroke();for(let j=0;j<5&&k>.2;j++)circle(x+b+cos(j*1.257)*5*k,y-h+sin(j*1.257)*5*k,3.6*k,LCOL[(i*3)%9]);circle(x+b,y-h+b*.6,3,k>.5?'#ffcf3b':'#7a5a35');}}});
 board(2890,2292,["ZOE'S GARDEN",'PLEASE WATER ME'],140);
 const cell=()=>{const a=clamp(Math.round((P.x-X)/C),0,W-1),b=clamp(Math.round((P.y+6-Y-28)/C),0,H-1);return b*W+a;};
 const t=thing({x:X+112,y:Y+84,r:330,up:26,verb:'Turn pipe',when(){const i=cell();t.x=X+i%W*C;t.y=Y+(i/W|0)*C+28;return !isDone(p)&&far(t.x,t.y)<58;},act(){const i=cell();pipe[i]=(pipe[i]<<1|pipe[i]>>3)&15;spin[i]=1;if(flow())solve(p);}});
 critters('butterfly',3300,2120,60,4);}

/* ================================================================
   WHISPER WOODS 1: THE SUN DOOR. Turn mirrors to steer the light
   ================================================================ */
{const X0=2716,M=[[2850,-490],[2850,-610],[2990,-610],[2990,-490],[3130,-490]],OK=[1,1,0,0,1],st=OK.map(v=>1-v),spin=[0,0,0,0,0],DX=3130,DY=-712;let beam=[],open=0;   // 1 leans like /, 0 leans like \
 function trace(){let x=X0,y=-490,dx=1,dy=0;beam=[[x,y]];for(let n=0;n<12;n++){let best=null,bd=1e9;M.forEach(([a,b],i)=>{const d=(a-x)*dx+(b-y)*dy;if(d>5&&abs((a-x)*dy)+abs((b-y)*dx)<4&&d<bd){best=i;bd=d;}});
   if(best===null){if(dx===0&&dy<0&&x===DX){beam.push([DX,DY-20]);return true;}beam.push([x+dx*230,y+dy*230]);return false;}
   [x,y]=M[best];beam.push([x,y]);[dx,dy]=st[best]?[-dy,-dx]:[dy,dx];}return false;}
 const p=puzzle({id:'mirrors',x:2960,y:-470,name:'The Sun Door',line:'Older than the camp. That hole is there for a reason.',win:'The Sun Door slides open!',chest:[DX,DY+34],onDone(){OK.forEach((v,i)=>st[i]=v);trace();}});
 trace();keepClear(2680,-740,560,300);
 paint('object',2670,-770,580,350,g=>{softPatch(g,2715,-650,490,190,'rgba(190,220,120,.35)',8);for(const[x,y]of M){g.beginPath();g.ellipse(x,y+6,30,19,0,0,6.283);gInk(g,'#a39cae',2.6);g.beginPath();g.ellipse(x,y+4,22,13,0,0,6.283);g.fillStyle='#bdb7c9';g.fill();}});
 prop({x:DX,y:DY,w:170,h:150,box:[-68,-30,136,30],paint(g){gShadow(g,10,4,76,12);rr(g,-72,-112,144,114,16);gInk(g,'#8f8aa0',3.4);rr(g,-84,-134,168,34,10);gInk(g,'#a8a3b8',3.4);gOval(g,-50,-120,18,6,'#6fae5a');gOval(g,44,-130,24,7,'#6fae5a');rr(g,-36,-84,72,86,22);gInk(g,'#2a2140',3);icon(g,'star',-54,-60,8,'#ffcf3b');icon(g,'star',54,-60,8,'#ffcf3b');}});
 // the sun stone where the beam begins
 prop({x:X0-14,y:-476,w:70,h:80,r:20,paint(g){gShadow(g,5,3,28,8);rr(g,-20,-26,40,28,6);gInk(g,'#8f8aa0',3);g.beginPath();g.arc(0,-40,22,0,6.283);gInk(g,'#ffcf3b',3);for(let i=0;i<8;i++){g.fillStyle='#ff9a3d';g.beginPath();g.arc(cos(i*.785)*16,-40+sin(i*.785)*16,3,0,6.283);g.fill();}g.beginPath();g.arc(0,-40,9,0,6.283);g.fillStyle='#fffbe0';g.fill();}});
 live({x:DX,y:DY-40,w:170,h:150,sortY:DY+1,update(dt){open=clamp(open+(isDone(p)?dt*.8:-dt),0,1);for(let i=0;i<5;i++)spin[i]=max(0,spin[i]-dt*5);},draw(g){const h=84*(1-open);if(h>3){g.save();g.beginPath();g.rect(DX-34,DY-82,68,84);g.clip();rr(g,DX-33,DY-82-84*open,66,84,20);g.fillStyle='#c2a878';g.fill();g.lineWidth=2.6;g.strokeStyle=OUT;g.stroke();circle(DX,DY-42-84*open,17,'#7a5a35');circle(DX,DY-42-84*open,11,'#2a1a10');g.restore();}else{g.globalAlpha=.5+.2*sin(T*3);circle(DX,DY-38,22,'#ffe27a');g.globalAlpha=1;}}});
 M.forEach(([x,y],i)=>{solid(x,y,11);live({x,y:y-16,w:70,h:80,sortY:y+6,draw(g){oval(x,y+4,14,5,'rgba(10,0,25,.3)');g.fillStyle=OUT;g.fillRect(x-4,y-14,8,20);const a=(st[i]?-.62:.62)*(1-spin[i]*2);g.save();g.translate(x,y-18);g.rotate(a);rr(g,-23,-7,46,14,5);g.fillStyle='#c98a3a';g.fill();g.lineWidth=2.6;g.strokeStyle=OUT;g.stroke();rr(g,-19,-4,38,8,3);g.fillStyle='#d8f4ff';g.fill();g.fillStyle='#fff';g.fillRect(-12,-3,9,3);g.restore();}});});
 live({x:2960,y:-590,w:620,h:560,z:'glow',draw(g){g.lineCap=g.lineJoin='round';for(const[w,c]of[[13,'rgba(255,220,90,.28)'],[5,'rgba(255,240,150,.85)'],[2,'#fff']]){g.strokeStyle=c;g.lineWidth=w+sin(T*7);g.beginPath();beam.forEach(([x,y],i)=>i?g.lineTo(x,y-16):g.moveTo(x,y-16));g.stroke();}const e=beam[beam.length-1];circle(e[0],e[1]-16,6+sin(T*9)*2,'#fff7c0');}});
 const near=()=>M.reduce((b,m,i)=>far(...m)<far(...M[b])?i:b,0);
 const t=thing({x:2990,y:-490,r:400,up:46,verb:'Turn mirror',when(){const m=M[near()];t.x=m[0];t.y=m[1];return !isDone(p)&&far(m[0],m[1])<56;},act(){const i=near();st[i]=1-st[i];spin[i]=1;if(trace())solve(p);}});
 think(2740,-430,70,'That rock is shooting sunshine.');}

/* ================================================================
   WHISPER WOODS 2: THE RIDDLE OWL. Step up to the right stone
   ================================================================ */
{const X=1104,Y=-838,ST=['tree','creek','shroom','shadow','echo'],Q=[['I have a bark, but I never bite.','tree'],['I have a bed, but I never sleep. I have a mouth, but I never eat.','creek'],['I follow you all day. When the sun goes home, so do I.','shadow'],['I always answer back, but I never start the talking.','echo']];let n=0,mood=0,hop=0;
 const sx=i=>X-108+i*54,sy=i=>-764-abs(i-2)*7;
 const p=puzzle({id:'owl',x:X,y:-790,name:'Professor Hoo',line:'He has four riddles and all day.',win:'Hoo is impressed!',chest:[X+74,Y+10],onDone(){n=4;}});
 keepClear(970,-880,270,150);
 paint('object',960,-820,290,90,g=>ST.forEach((s,i)=>{g.beginPath();g.ellipse(sx(i)+3,sy(i)+6,25,18,0,0,6.283);g.fillStyle='rgba(10,0,25,.3)';g.fill();g.beginPath();g.ellipse(sx(i),sy(i),24,18,0,0,6.283);gInk(g,'#b0aabd',2.8);icon(g,s,sx(i),sy(i),11,['#5fbf3a','#4fc1ff','#e84a4a','#4b4660','#ffcf3b'][i]);}));
 prop({x:X,y:Y,w:80,h:60,r:18,paint(g){gShadow(g,5,3,28,7);rr(g,-22,-34,44,36,6);gInk(g,'#7a4f2e',3);g.beginPath();g.ellipse(0,-34,22,9,0,0,6.283);gInk(g,'#d9b27a',2.6);g.beginPath();g.ellipse(0,-34,11,4,0,0,6.283);g.lineWidth=1.6;g.stroke();}});
 live({x:X,y:Y-50,w:90,h:110,sortY:Y+1,update(dt){mood=max(0,mood-dt);hop=max(0,hop-dt*2);},draw(g){const y=Y-58-sin(hop*PI)*14,lk=clamp((P.x-X)/60,-1,1)*3,flat=abs(P.x-X)>240;g.beginPath();g.ellipse(X,y,20,24,0,0,6.283);g.fillStyle='#8a6242';g.fill();g.lineWidth=2.6;g.strokeStyle=OUT;g.stroke();oval(X,y+7,12,14,'#e8cfa0');for(const s of[-1,1]){g.beginPath();g.moveTo(X+s*7,y-20);g.lineTo(X+s*18,y-32);g.lineTo(X+s*17,y-13);g.closePath();g.fillStyle='#8a6242';g.fill();g.stroke();circle(X+s*8,y-8,9,OUT);circle(X+s*8,y-8,7,mood>0?'#ffb0b0':'#fff3b0');circle(X+s*8+lk,y-8,flat?1.6:3.4,OUT);}g.beginPath();g.moveTo(X-4,y-3);g.lineTo(X+4,y-3);g.lineTo(X,y+5);g.closePath();g.fillStyle='#ff9a3d';g.fill();
  rr(g,X-17,y-37,34,6,2);g.fillStyle='#2a2140';g.fill();g.fillRect(X-10,y-45,20,9);g.strokeStyle=GOLD;g.lineWidth=2;g.beginPath();g.moveTo(X+12,y-36);g.lineTo(X+19,y-26);g.stroke();}});
 const ask=()=>showNote('Riddle '+(n+1)+' of 4',Q[n][0]+' What am I?');
 thing({x:X,y:Y+8,r:52,up:98,verb:'Listen',act(){hop=1;if(isDone(p))showNote('Professor Hoo',"You again! I am writing new riddles. What rhymes with 'orange'? Exactly.");else ask();}});
 const pick=()=>clamp(Math.round((P.x-X+108)/54),0,4);
 const t=thing({x:X,y:-764,r:160,up:26,verb:'Pick',when(){const i=pick();t.x=sx(i);t.y=sy(i);return !isDone(p)&&far(t.x,t.y)<46;},act(){const s=ST[pick()];hop=1;if(s===Q[n][1]){n++;poof(t.x,t.y,GOLD,8);if(n===4)solve(p);else{float(X,Y-100,'Hoo-RAY!','#ffcf3b',1.6);ask();}}else{mood=1.4;float(X,Y-100,['Hoo? No.','Hoo told you that?','Try again, small one.'][Math.random()*3|0],'#ffb0b0',2);ask();}}});}

/* ================================================================
   HONEYDEW FARMS 1: MELON ROLLERS. Push three melons into three holes
   ================================================================ */
{const X=1856,Y=4392,C=56,MAP=['..m.#..','.o#m..o','m.o....','.#.##..'],W=7,H=4;let mel=[],holes=[],push=0,pd='';
 const cx=x=>X+x*C+28,cy=y=>Y+y*C+28,rock=(x,y)=>MAP[y][x]==='#';
 const reset=()=>{mel=[];holes=[];MAP.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='m')mel.push({x,y,px:cx(x),py:cy(y),roll:0});if(c==='o')holes.push({x,y,full:0});}));};reset();
 const p=puzzle({id:'melons',x:2050,y:4500,r:150,name:'The Melon Rollers',line:'Three melons. Three holes. One tired farmer.',win:'Melons planted!',chest:[1800,4420],onDone(){mel=[];holes.forEach(h=>h.full=max(h.full,.01));}});
 keepClear(1810,4360,470,280);
 paint('object',1810,4350,480,290,g=>{rr(g,X-8,Y-8,W*C+16,H*C+16,12);g.fillStyle='#5f4028';g.fill();g.lineWidth=3;g.strokeStyle='#3f2917';g.stroke();for(let y=0;y<H;y++)for(let x=0;x<W;x++){rr(g,X+x*C+3,Y+y*C+3,C-6,C-6,8);g.fillStyle=(x+y)%2?'#7d5735':'#855e3a';g.fill();}});
 MAP.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='#')prop({x:cx(x),y:cy(y)+20,w:64,h:56,box:[-24,-42,48,44],down:8,key:'melonrock'+x%2,paint(g){gShadow(g,4,0,27,8);g.beginPath();g.moveTo(-26,0);g.lineTo(-22,-30);g.lineTo(-4,-44);g.lineTo(18,-36);g.lineTo(26,-8);g.lineTo(18,4);g.lineTo(-18,5);g.closePath();gInk(g,'#9a94a8',3);gOval(g,-5,-30,11,5,'rgba(255,255,255,.3)');}});}));
 live({x:2050,y:4504,w:420,h:260,z:'under',draw(g){for(const h of holes){const x=cx(h.x),y=cy(h.y);if(!h.full){oval(x,y,22,17,OUT);oval(x,y+3,18,12,'#2a1810');}else{oval(x,y,22,16,'#4f3522');}}}});
 for(let k=0;k<3;k++)live({x:2050,y:4504,w:420,h:260,get sortY(){const h=holes[k];return h.full?cy(h.y)+6:-9999;},draw(g){const h=holes[k];if(!h.full)return;const x=cx(h.x),y=cy(h.y)+6,s=min(1,h.full);g.strokeStyle='#3f9a3a';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+sin(T*2+k)*4,y-20*s,x+sin(T*2+k)*6,y-38*s);g.stroke();for(const d of[-1,1]){g.beginPath();g.ellipse(x+d*12*s,y-24*s,13*s,7*s,d*-.5,0,6.283);g.fillStyle='#5fbf4a';g.fill();g.lineWidth=2;g.strokeStyle=OUT;g.stroke();}circle(x+sin(T*2+k)*6,y-40*s,8*s,'#ffcf3b');}});
 for(let k=0;k<3;k++)live({x:2050,y:4504,w:420,h:260,get sortY(){return mel[k]?mel[k].py+12:-9999;},draw(g){const m=mel[k];if(!m)return;oval(m.px+4,m.py+17,24,8,'rgba(10,0,25,.3)');g.save();g.translate(m.px,m.py-4);circle(0,0,25,OUT);circle(0,0,22.5,'#b9dc6a');g.beginPath();g.arc(0,0,22.5,0,6.283);g.clip();g.strokeStyle='#7fae3f';g.lineWidth=4;for(let i=-2;i<4;i++){const o=((i*15+m.roll)%75+75)%75-37;g.beginPath();g.moveTo(o,-25);g.quadraticCurveTo(o*1.5,0,o,25);g.stroke();}oval(-8,-10,7,4,'rgba(255,255,255,.5)',-.5);g.restore();}});
 const at=(x,y)=>mel.find(m=>m.x===x&&m.y===y);
 live({x:2050,y:4504,w:10,h:10,z:'under',draw(){},update(dt){
  for(const h of holes)if(h.full)h.full=min(1,h.full+dt*1.5);
  let touch=null;for(const m of mel){m.px+=clamp(cx(m.x)-m.px,-240*dt,240*dt);m.py+=clamp(cy(m.y)-m.py,-240*dt,240*dt);m.roll+=(cx(m.x)-m.px+cy(m.y)-m.py)*.12;
   const dx=P.x-m.px,dy=P.y-m.py,d=hypot(dx,dy)||1;if(d<36){P.x=m.px+dx/d*36;P.y=m.py+dy/d*36;collide(P);}if(d<40&&(!touch||d<touch.d))touch={m,d,dx,dy};}
  const i=moveInput();if(!touch||i.l<.3){push=0;return;}
  const h=abs(i.x)>abs(i.y),ax=h?Math.sign(i.x):0,ay=h?0:Math.sign(i.y),{m,dx,dy}=touch;
  // Eli has to be behind the melon, roughly lined up, and lean on it for a moment
  if((h?-dx*ax:-dy*ay)<20||abs(h?dy:dx)>24){push=0;return;}
  const key=ax+','+ay;push=key===pd?push+dt:0;pd=key;if(push<.2||abs(cx(m.x)-m.px)+abs(cy(m.y)-m.py)>2)return;push=0;
  const u=m.x+ax,v=m.y+ay;if(u<0||v<0||u>=W||v>=H||rock(u,v)||at(u,v)){if(!m.no||T-m.no>1){m.no=T;float(m.px,m.py-34,'nope','#fff',.8);}return;}
  m.x=u;m.y=v;const o=holes.find(q=>q.x===u&&q.y===v&&!q.full);if(o){mel.splice(mel.indexOf(m),1);o.full=.01;poof(cx(u),cy(v),'#8a5a32',9);float(cx(u),cy(v)-30,'PLOP!','#b6ff3b',1.4);if(!mel.length)solve(p);}}});
 board(1796,4560,['HONEYDEW','MELON PATCH'],112);
 thing({x:1796,y:4566,r:62,up:74,verb:'Start over',when:()=>!isDone(p),title:'Farmer Honeydew',text:"My back went out before the big ones got planted. If one gets stuck, whistle and they roll back. They are good melons.",act(){reset();float(1796,4490,'fweeeet!','#fff',1.4);}});}

/* ================================================================
   HONEYDEW FARMS 2: THE LOST CHICKS. They run from Eli, so use that
   ================================================================ */
{const NX=1742,NY=3250,A=[1770,3140,2520,3350],HOME=[[2060,3175],[2230,3180],[2440,3180],[2300,3330],[1960,3325]];let love=0;
 const ch=HOME.map(([x,y],i)=>({x,y,r:7,w:i*1.7,dir:1,home:false,run:0}));
 window.CHICKS=ch;   // for tools/puzzles.mjs
 const slot=i=>[NX-26+i*13,NY+4+(i%2)*9];
 const p=puzzle({id:'chicks',x:2140,y:3250,r:240,name:"Mabel's Chicks",line:'Five chicks. Zero listening.',win:'The whole family is home!',chest:[NX-10,NY+74],onDone(){ch.forEach((c,i)=>{c.home=true;[c.x,c.y]=slot(i);});}});
 paint('object',NX-60,NY-40,120,80,g=>{gOval(g,NX+3,NY+6,48,26,'rgba(10,0,25,.25)');g.beginPath();g.ellipse(NX,NY,46,25,0,0,6.283);gInk(g,'#d9a83f',3);g.beginPath();g.ellipse(NX,NY,32,15,0,0,6.283);g.fillStyle='#f2cf6a';g.fill();const R=seeded(4);g.strokeStyle='#a87a22';g.lineWidth=2;for(let i=0;i<26;i++){const a=R()*6.283,x=NX+cos(a)*42,y=NY+sin(a)*22;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*20,y+(R()-.5)*12);g.stroke();}});keepClear(NX-60,NY-50,120,100);
 live({x:NX,y:NY-16,w:110,h:100,sortY:NY,update(dt){love=max(0,love-dt);},draw(g){const y=NY-14+(love>0?-abs(sin(love*9))*7:0);g.beginPath();g.ellipse(NX,y,20,15,0,0,6.283);g.fillStyle='#fff6ea';g.fill();g.lineWidth=2.6;g.strokeStyle=OUT;g.stroke();g.beginPath();g.moveTo(NX-16,y-4);g.lineTo(NX-28,y-16);g.lineTo(NX-10,y-12);g.closePath();g.fill();g.stroke();g.beginPath();g.arc(NX+14,y-16,10,0,6.283);g.fill();g.stroke();circle(NX+13,y-27,4,RED);circle(NX+18,y-26,3.4,RED);circle(NX+17,y-18,2,OUT);g.beginPath();g.moveTo(NX+23,y-18);g.lineTo(NX+31,y-14);g.lineTo(NX+23,y-11);g.closePath();g.fillStyle='#ff9a3d';g.fill();g.stroke();}});
 live({x:2140,y:3250,w:900,h:320,z:'sort',sortY:3250,update(dt){if(isDone(p))return;ch.forEach((c,i)=>{
   if(c.home){const[a,b]=slot(i);c.x+=(a-c.x)*min(1,dt*4);c.y+=(b-c.y)*min(1,dt*4);return;}
   const d=far(c.x,c.y)||1,n=hypot(NX-c.x,NY-c.y);let vx=0,vy=0;c.run=max(0,c.run-dt);
   if(n<105){vx=(NX-c.x)/n*120;vy=(NY-c.y)/n*120;if(n<34){c.home=true;love=1.4;const k=ch.filter(q=>q.home).length;float(NX,NY-56,k+' of 5','#ffcf3b',1.6);poof(NX,NY-10,'#ffe27a',7);if(k===5)solve(p);}}
   else if(d<92){const a=Math.atan2(c.y-P.y,c.x-P.x)+sin(T*2+c.w)*.25;vx=cos(a)*128;vy=sin(a)*128;if(!c.run)float(c.x,c.y-20,'PEEP!','#ffe27a',.8);c.run=.7;}
   else{const q=sin(T*.5+c.w*3);if(q>.2){vx=cos(T*.3+c.w*5)*24;vy=sin(T*.4+c.w*4)*18;}}
   c.x+=vx*dt;c.y+=vy*dt;if(abs(vx)>5)c.dir=vx<0?-1:1;collide(c);c.x=clamp(c.x,A[0],A[2]);c.y=clamp(c.y,A[1],A[3]);});},
  draw(g){for(const c of ch){const hop=abs(sin(T*(c.run?18:5)+c.w))*(c.run?5:1.5);oval(c.x+1,c.y+7,8,3,'rgba(10,0,25,.25)');g.save();g.translate(c.x,c.y-hop);g.scale(c.dir,1);g.beginPath();g.arc(0,0,8,0,6.283);g.fillStyle='#ffdf4f';g.fill();g.lineWidth=2;g.strokeStyle=OUT;g.stroke();g.beginPath();g.arc(5,-7,5.5,0,6.283);g.fill();g.stroke();circle(6.5,-8,1.3,OUT);g.beginPath();g.moveTo(10,-8);g.lineTo(15,-6);g.lineTo(10,-4.5);g.closePath();g.fillStyle='#ff8a3d';g.fill();g.restore();}}});
 thing({x:NX,y:NY+16,r:66,up:64,verb:'Listen',title:'Mabel the hen',text:'Buk buk! (My five babies wandered off! They are scared of anything tall!)',act(){love=1;},when:()=>!isDone(p)});
 thing({x:NX,y:NY+16,r:66,up:64,verb:'Pet',title:'Mabel the hen',text:['Five chicks fall asleep on your shoe. You live here now.','Buk. (You may visit.)'],act(){love=1.4;},when:()=>isDone(p)});}

/* ================================================================
   DOWNTOWN 1: THE ROLLER DISCO. Light every tile, never the same one twice
   ================================================================ */
{const X=4862,Y=2452,C=58,W=5,H=4,BL=[[0,3],[3,3],[4,0]],no=(x,y)=>BL.some(b=>b[0]===x&&b[1]===y),lit=new Set();let cur=-1,bad=0,DW=X+W*C;
 const p=puzzle({id:'disco',x:X+145,y:Y+170,r:190,name:'The Roller Disco',line:'The floor remembers your feet.',win:'DISCO!',chest:[DW+52,Y+190],onDone(){for(let i=0;i<20;i++)if(!no(i%W,i/W|0))lit.add(i);}});
 keepClear(X-30,Y-30,W*C+120,H*C+70);
 paint('object',X-20,Y-20,W*C+40,H*C+44,g=>{g.fillStyle='rgba(10,0,25,.3)';g.fillRect(X-4,Y+4,W*C+14,H*C+14);rr(g,X-10,Y-10,W*C+20,H*C+20,10);gInk(g,'#3a2550',3.4);});
 for(const[a,b]of BL)prop({x:X+a*C+29,y:Y+b*C+46,w:60,h:74,box:[-23,-40,46,42],down:8,key:'speaker',paint(g){gShadow(g,4,1,26,7);rr(g,-23,-66,46,68,5);gInk(g,'#2a2438',3);for(const[y,r]of[[-46,10],[-18,15]]){g.beginPath();g.arc(0,y,r,0,6.283);gInk(g,'#6d6478',2.4);g.beginPath();g.arc(0,y,r*.4,0,6.283);g.fillStyle=OUT;g.fill();}}});
 prop({x:DW+34,y:Y+70,w:70,h:170,r:9,paint(g){gShadow(g,4,2,16,5);rr(g,-4,-160,8,162,3);gInk(g,'#6d6478',2.4);g.beginPath();g.arc(0,-146,22,0,6.283);gInk(g,'#c9d6ee',3);g.save();g.clip();for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){g.fillStyle=['#fff','#9fd8ff','#ffb8e4','#8f9ac0'][(i*3+j*5+40)%4];g.fillRect(i*8+1,-146+j*8+1,6,6);}g.restore();}});
 live({x:X+145,y:Y+116,w:W*C+260,h:H*C+260,z:'under',update(dt){bad=max(0,bad-dt);if(isDone(p))return;
   const a=Math.floor((P.x-X)/C),b=Math.floor((P.y+8-Y)/C),inside=P.x>X-8&&P.x<DW+8&&P.y+8>Y-8&&P.y+8<Y+H*C+8;
   if(!inside){if(lit.size){lit.clear();float(X+145,Y+100,'lights out','#c9b6ef',1);}cur=-1;return;}
   if(a<0||b<0||a>=W||b>=H||no(a,b))return;
   // only the middle of a tile counts, so brushing a corner is fine
   if(abs(P.x-X-a*C-29)>19||abs(P.y+8-Y-b*C-29)>19)return;const i=b*W+a;if(i===cur)return;cur=i;
   if(lit.has(i)){lit.clear();lit.add(i);bad=.5;float(P.x,P.y-44,'BZZT! Twice!','#ff8fa8',1.4);return;}
   lit.add(i);float(P.x,P.y-40,String(lit.size),LCOL[lit.size%9],.7);if(lit.size===17)solve(p);},
  draw(g){for(let i=0;i<20;i++){const a=i%W,b=i/W|0;if(no(a,b))continue;const on=lit.has(i),c=isDone(p)?LCOL[(i+(T*3|0))%9]:LCOL[(a+b*2)%9];rr(g,X+a*C+3,Y+b*C+3,C-6,C-6,6);g.fillStyle=bad>0?'#7a2f4a':on?c:'#5b4a78';g.fill();if(on){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(X+a*C+9,Y+b*C+8,C-22,6);}}
   if(isDone(p))for(let i=0;i<9;i++){const q=i*.7+T*.7;g.globalAlpha=.35;oval(X+145+cos(q)*190,Y+116+sin(q*1.3)*140,15,9,LCOL[i]);g.globalAlpha=1;}}});
 live({x:X+145,y:Y+116,w:400,h:320,z:'glow',draw(g){if(!night())return;for(const i of lit){g.globalAlpha=.4;rr(g,X+i%W*C+3,Y+(i/W|0)*C+3,C-6,C-6,6);g.fillStyle=LCOL[(i%W+(i/W|0)*2+(isDone(p)?T*3|0:0))%9];g.fill();}g.globalAlpha=1;}});
 light(X+145,Y+116,230,.6);
 board(X-105,Y+230,['ROLLER DISCO','HOUSE RULES'],158);
 thing({x:X-105,y:Y+236,r:62,up:74,verb:'Read',title:'House rules',text:'Every tile gets a turn. No tile gets two. No roller skates required.'});}

/* ================================================================
   DOWNTOWN 2: THE RUNAWAY SAFE. A job for Eli and both cats
   ================================================================ */
{const X=8760,Y=2560,PAD={big:[8650,2650],tiny:[8872,2650],boy:[8760,2690]};let open=0;const cat=k=>KIT.cats.find(c=>c.kind===k),sat=(k,q)=>{const c=cat(k);return !!(c&&c.post&&hypot(c.x-q[0],c.y-q[1])<16);};
 const p=puzzle({id:'safe',x:X,y:2650,r:150,name:'The Runaway Safe',line:'It fell off a truck. It is still locked. Rude.',win:'Clunk. Clunk. CLUNK. Open!',chest:[X,Y+48],onDone(){open=1;}});
 keepClear(8590,2440,350,290);
 paint('object',8580,2430,370,300,g=>{softPatch(g,8640,2480,250,110,'#5b4636',5);g.strokeStyle='rgba(20,10,30,.6)';g.lineWidth=3;for(const[a,b]of[[8640,2520],[8890,2510],[8650,2590],[8880,2590]]){g.beginPath();g.moveTo(X+(a-X)*.6,2550+(b-2550)*.6);g.lineTo(a,b);g.lineTo(a+(a-X)*.15,b+9);g.stroke();}
  g.strokeStyle='#ffcf3b';g.lineWidth=4;g.setLineDash([9,7]);for(const k in PAD){g.beginPath();g.moveTo(X,Y);g.lineTo(...PAD[k]);g.stroke();}g.setLineDash([]);
  for(const[k,r,c]of[['big',36,'#ff9a3d'],['boy',27,'#4fc1ff']]){const[x,y]=PAD[k];g.beginPath();g.ellipse(x,y+4,r,r*.66,0,0,6.283);gInk(g,'#6d6478',3);g.beginPath();g.ellipse(x,y,r-5,r*.66-4,0,0,6.283);gInk(g,c,2.4);}
  const[tx,ty]=PAD.tiny;g.beginPath();g.ellipse(tx,ty,24,16,0,0,6.283);gInk(g,'#6d6478',3);g.beginPath();g.ellipse(tx,ty,15,9,0,0,6.283);g.fillStyle=OUT;g.fill();});
 prop({x:X,y:Y,w:170,h:150,box:[-62,-44,124,44],paint(g){gShadow(g,10,4,72,12);g.save();g.rotate(-.05);rr(g,-64,-124,128,124,10);gInk(g,'#5f6f86',3.6);rr(g,-54,-114,108,104,6);gInk(g,'#7d90ab',2.8);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(-48,-108,96,5);gText(g,'MAPLEWOOD BANK',0,-95,9,'#1d2436','900 ');g.restore();}});
 live({x:X,y:Y-50,w:170,h:150,sortY:Y+1,update(dt){open=clamp(open+(isDone(p)?dt:0),0,1);if(isDone(p)){for(const c of KIT.cats)if(c.post&&!SAVE.flags.safeCats)c.post=null;return;}
   for(const c of KIT.cats)if(c.post&&far(X,2650)>430)c.post=null;
   if(sat('momo',PAD.big)&&sat('minmin',PAD.tiny)&&far(...PAD.boy)<26)solve(p);},
  draw(g){const n=[sat('momo',PAD.big),sat('minmin',PAD.tiny),far(...PAD.boy)<26];g.save();g.translate(X,Y-48);g.rotate(-.05);circle(0,0,25,OUT);circle(0,0,22,isDone(p)?'#ffcf3b':'#c9d1e0');g.rotate(open*6);g.strokeStyle=OUT;g.lineWidth=4;g.beginPath();for(let i=0;i<3;i++){g.moveTo(-18*cos(i*1.047),-18*sin(i*1.047));g.lineTo(18*cos(i*1.047),18*sin(i*1.047));}g.stroke();g.restore();for(let i=0;i<3;i++){circle(X-22+i*22,Y-81,6.5,OUT);circle(X-22+i*22,Y-81,4.5,isDone(p)||n[i]?LIME:'#7a2f3a');}}});
 const job=(kind,k,verb,nope,title)=>thing({x:PAD[k][0],y:PAD[k][1],r:60,up:40,verb:'Look',title,when(){this.verb=SAVE.cats[kind]&&!cat(kind)?.post?verb:'Look';return !isDone(p);},act(){const c=cat(kind);if(!SAVE.cats[kind]){showNote(title,nope);return;}if(!c)return;if(c.post){showNote(CATS[kind].name,'Purrrrr. (Job: being here.)');return;}c.go=null;c.post={x:PAD[k][0],y:PAD[k][1]};float(c.x,c.y-36,kind==='momo'?'mrrrow.':'mew!','#ffd9a8',1.6);}});
 job('momo','big','Send Momo','Eli jumps on it. Nothing. He is not heavy enough.','The big button');
 job('minmin','tiny','Send Minmin','There is a button way down in there. Your arm is too big.','The tiny hole');}

/* ================================================================
   THE GLOOMLANDS 1: THE CRYSTAL SONG. Listen, then play it back
   ================================================================ */
{const X=8420,Y=-1545,COL=['#ff5f7a','#ffcf3b','#4fe07a','#4fc1ff','#c07bff'],SO=['bom','ting','plink','dinng','tong'],at=i=>[X+cos(PI*(1.05-i*.275+.0))*122,Y-sin(PI*(1.05-i*.275))*92+20],C=COL.map((c,i)=>at(i)),glow=[0,0,0,0,0],SONG=[[0,2,4],[1,3,0,4],[4,2,3,1,0]];let round=0,step=0,playing=-1,pt=0;
 const p=puzzle({id:'song',x:X,y:Y+10,r:150,name:'The Crystal Choir',line:'Five crystals. They only know one song.',win:'What a concert!',chest:[X,Y+78],onDone(){round=3;}});
 const ring=i=>{glow[i]=1;float(C[i][0],C[i][1]-74,'♪ '+SO[i],COL[i],1);};
 keepClear(X-170,Y-130,340,250);
 paint('object',X-190,Y-140,380,280,g=>{softPatch(g,X-145,Y-95,290,185,'#243a8a',3);g.strokeStyle='rgba(140,200,255,.5)';g.lineWidth=3;g.beginPath();g.ellipse(X,Y+6,120,72,0,0,6.283);g.stroke();});
 COL.forEach((c,i)=>{const[x,y]=C[i];prop({x,y,w:70,h:78,r:14,fade:false,paint(g){gShadow(g,5,2,22,6);for(const[a,w,h]of[[-13,14,34],[13,14,28],[0,22,62+i%2*8]]){g.beginPath();g.moveTo(a-w/2,0);g.lineTo(a-w/2,-h+12);g.lineTo(a,-h);g.lineTo(a+w/2,-h+12);g.lineTo(a+w/2,0);g.closePath();gInk(g,c,2.8);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(a-w/2+3,-h+14,3,h-20);}}});light(x,y-30,80,.5,c);});
 prop({x:X,y:Y+14,w:60,h:40,r:14,paint(g){gShadow(g,4,2,22,6);g.beginPath();g.ellipse(0,-8,22,14,0,0,6.283);gInk(g,'#5b4a90',3);gText(g,'♪',0,-2,20,'#ffe27a','900 ');}});
 live({x:X,y:Y,w:420,h:320,z:'glow',update(dt){for(let i=0;i<5;i++)glow[i]=max(0,glow[i]-dt*1.7);if(playing>=0){pt-=dt;if(pt<=0){const s=SONG[round];if(playing<s.length){ring(s[playing++]);pt=.72;}else{playing=-1;float(X,Y-30,'Your turn!','#fff',1.6);}}}},
  draw(g){C.forEach(([x,y],i)=>{if(glow[i]<=0)return;g.globalAlpha=glow[i]*.55;circle(x,y-32,46,COL[i]);g.globalAlpha=glow[i];circle(x,y-32,16,'#fff');g.strokeStyle=COL[i];g.lineWidth=4;g.beginPath();g.ellipse(x,y,26+(1-glow[i])*50,14+(1-glow[i])*28,0,0,6.283);g.stroke();g.globalAlpha=1;});}});
 thing({x:X,y:Y+20,r:52,up:46,verb:'Hear song',when:()=>playing<0,act(){if(isDone(p)){[0,2,4,1,3].forEach((i,k)=>setTimeout(()=>ring(i),k*160));return;}step=0;playing=0;pt=.4;float(X,Y-30,'Song '+(round+1)+' of 3','#fff',1.4);}});
 const near=()=>C.reduce((b,c,i)=>far(...c)<far(...C[b])?i:b,0);
 const t=thing({x:X,y:Y-60,r:340,up:84,verb:'Ring',when(){const c=C[near()];t.x=c[0];t.y=c[1];return playing<0&&far(c[0],c[1])<54;},act(){const i=near();ring(i);if(isDone(p))return;const s=SONG[round];
  if(i===s[step]){step++;if(step===s.length){step=0;round++;if(round===3)solve(p);else{poof(X,Y,GOLD,8);float(X,Y-30,'YES! '+round+' of 3','#ffcf3b',1.6);playing=0;pt=1.8;}}}
  else{step=0;float(X,Y-30,'Oops!','#ff8fa8',1.6);playing=0;pt=1.4;}}});}

/* ================================================================
   THE GLOOMLANDS 2: RED EYE, GREEN EYE. Sneak past while it naps
   ================================================================ */
{const EX=7735,EY=1950,LY2=1704,SX=7908,GX=7468;let on=false,eye='nap',t0=0,lid=0,catchT=0;
 const p=puzzle({id:'eye',x:SX-20,y:LY2-14,r:110,name:'Red Eye, Green Eye',line:'It wants to play. It also cheats.',win:'You out-sneaked the Big Eye!',chest:[GX-40,LY2-46]});
 keepClear(GX-50,LY2-60,SX-GX+120,110);
 paint('object',GX-40,LY2-50,SX-GX+90,110,g=>{for(const x of[SX,GX]){for(let i=0;i<10;i++){g.fillStyle=i%2?'#fff':OUT;g.fillRect(x-8,LY2-40+i*9,8,9);g.fillStyle=i%2?OUT:'#fff';g.fillRect(x,LY2-40+i*9,8,9);}}g.fillStyle='rgba(255,255,255,.55)';for(let x=GX+24;x<SX-20;x+=34){g.fillRect(x,LY2-42,18,4);g.fillRect(x,LY2+46,18,4);}});
 prop({x:GX-26,y:LY2-34,w:44,h:84,r:7,paint(g){gShadow(g,3,2,12,4);rr(g,-3,-76,6,78,2);gInk(g,'#8a5a32',2.4);g.beginPath();g.moveTo(3,-74);g.lineTo(22,-64);g.lineTo(3,-52);g.closePath();gInk(g,'#4fe07a',2.6);}});
 board(SX+18,LY2-52,['RED EYE, GREEN EYE'],160);
 window.EYE=()=>eye;   // for tools/puzzles.mjs
 const start=()=>{on=true;eye='nap';t0=1.5;P.x=SX+16;P.y=LY2;};
 thing({x:SX+18,y:LY2-26,r:62,up:86,verb:'Play',when:()=>!on,title:'Red Eye, Green Eye',text:'First one to the green flag wins. The Eye naps a lot. It hates being snuck up on.',act:start});
 live({x:EX,y:EY-120,w:420,h:520,z:'under',update(dt){catchT=max(0,catchT-dt);
   if(on){t0-=dt;if(t0<=0){if(eye==='nap'){eye='peek';t0=.4;}else if(eye==='peek'){eye='stare';t0=1+Math.random()*.7;}else{eye='nap';t0=.75+Math.random()*.7;}}
    if(eye==='stare'&&(hypot(P.vx,P.vy)>32||P.rollT>0)&&t0<1.5){float(P.x,P.y-46,'SPOTTED!','#ff5f7a',1.6);poof(P.x,P.y,'#ff8fb0',9);P.x=SX+16;P.y=LY2;P.rollT=0;P.vx=P.vy=0;eye='nap';t0=1.3;catchT=.8;shake=5;}
    else if(abs(P.y-LY2)>85||P.x>SX+110){on=false;float(P.x,P.y-46,'The Eye gets bored','#fff',1.6);}
    else if(P.x<GX){on=false;if(isDone(p)){say('Again! Again!','The Big Eye loves this game');}else solve(p);}}
   const to=!on?0:eye==='nap'?1:eye==='peek'?.55:0;lid+=(to-lid)*min(1,dt*13);},
  draw(g){if(lid>.02){g.save();g.beginPath();g.ellipse(EX,EY,176,106,0,0,6.283);g.clip();g.fillStyle='#d98aa8';g.fillRect(EX-180,EY-108,360,110*lid);g.fillRect(EX-180,EY+108-110*lid,360,110*lid);g.strokeStyle='#8a3f64';g.lineWidth=5;g.beginPath();g.moveTo(EX-178,EY-108+110*lid);g.lineTo(EX+178,EY-108+110*lid);g.stroke();g.restore();}
   if(on){const c=eye==='nap'?'#4fe07a':eye==='peek'?'#ffcf3b':'#ff4d5e';g.strokeStyle=c;g.lineWidth=9;g.beginPath();g.ellipse(EX,EY,212,138,0,0,6.283);g.stroke();}}});}
})();

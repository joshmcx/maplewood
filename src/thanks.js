/* ================================================================
   THE TOWN REMEMBERS: when Eli beats a boss, that place changes for good.
     - Flowers grow where the boss fell, and butterflies move in.
     - A crow brings a crayon drawing from Maya, Jun and Dev, and hangs it up near the closest campfire.
   Nothing points to them. They're just there when he comes by, also in older saved games.
   Don't want it? Set on to false.
   ================================================================ */
const THANKS={on:true,flowers:18,far:74,cols:['#ff9ad1','#ffcf3b','#fff','#7fd8ff','#ff8a5c']};
// id = the boss, x,y = where the drawing hangs, by = who drew it, words = on the paper, text = what Eli reads
const POSTERS=[
 {id:'stan', x:2190,y:1645, by:'Dev', words:'BONK!',    text:'"This is you and this is Slowpoke Stan. I made you taller. You\'re welcome. Dev"'},
 {id:'mama', x:1909,y:84,   by:'Maya',words:'SPLAT!',   text:'"We saw pink goo raining over the woods. I drew it from memory. Dev ate the pink crayon. Maya"'},
 {id:'rusty',x:2799,y:4544, by:'Jun', words:'CLONK!',   text:'"Can you save me a wheel? Any wheel. Also, WOW. Jun"'},
 {id:'bogey',x:6400,y:4073, by:'Dev', words:'FORE!',    text:'"You won at golf! Nobody wins at golf! It just ends! Dev"'},
 {id:'echo', x:7495,y:-1009,by:'Maya',words:'WOW (wow)',text:'"I drew you twice, because of the echo. The second one came out better. Maya"'},
 {id:'claw', x:1850,y:5730, by:'Jun', words:'SNIP!',    text:'"Crabs have ten legs. I counted what was left on the beach. I am still counting. Jun"'},
 {id:'glord',x:397,y:1111,  by:'all of us',words:'KING ELI',text:'"We all drew this one. The crown was Dev\'s idea. Wear it to school. If there is school. Maya, Jun and Dev"'},
];
{
const bx=(g,x,y,w,h,c,r,lw)=>{rr(g,x,y,w,h,r??3);gInk(g,c,lw||2);};
const dot=(g,x,y,r,c,lw)=>{g.beginPath();g.arc(x,y,r,0,6.283);gInk(g,c,lw||2);};
const poly=(g,p,c,lw)=>{g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();gInk(g,c,lw||2);};
const bar=(g,p,c,w)=>{g.lineCap=g.lineJoin='round';g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.strokeStyle=OUT;g.lineWidth=w+3;g.stroke();g.strokeStyle=c;g.lineWidth=w;g.stroke();};
const thanked=id=>THANKS.on&&!!SAVE.flags[id+'Beaten'];

/* ---------- the drawings: all in crayon ---------- */
const crayon=(g,pts,col,w)=>{g.strokeStyle=col;g.lineWidth=w||2;g.lineCap=g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();};
const scribble=(g,x,y,rx,ry,col)=>{const p=[];for(let i=0;i<=26;i++){const a=i*2.62;p.push([x+Math.cos(a)*rx,y+Math.sin(a)*ry]);}crayon(g,p,col,2.2);};   // a blob, colored in fast
function crayonEli(g,x,y){
 dot(g,x,y-15,4.6,'#ffd9b0',1.2);crayon(g,[[x-5,y-18],[x-3,y-22],[x,y-19],[x+3,y-23],[x+5,y-18]],'#7a4a22',2);
 crayon(g,[[x,y-10],[x,y-2],[x-4,y+5]],'#22222c',2);crayon(g,[[x,y-2],[x+4,y+5]],'#22222c',2);crayon(g,[[x-6,y-9],[x,y-7],[x+9,y-13]],'#22222c',2);
 crayon(g,[[x+7,y-9],[x+15,y-25]],'#a8743f',2.6);crayon(g,[[x-2,y-14],[x,y-12.6],[x+2,y-14]],'#e84a4a',1.2);
}
const BOSSDOODLE={
 stan(g){scribble(g,14,-54,9,11,'#6fa65a');crayon(g,[[8,-58],[12,-58]],OUT,1.6);crayon(g,[[16,-58],[20,-58]],OUT,1.6);gText(g,'z z',24,-68,8,'#4f81bd','900 ');},
 mama(g){scribble(g,14,-54,12,9,'#ff7ab8');dot(g,10,-57,2,'#fff',1);dot(g,18,-57,2,'#fff',1);for(const x of[3,26])scribble(g,x,-44,3,3,'#ff7ab8');},
 rusty(g){scribble(g,14,-52,12,7,'#d9502e');crayon(g,[[4,-47],[8,-51],[12,-47],[16,-51],[20,-47],[24,-51]],OUT,1.5);dot(g,6,-43,3,'#444',1);dot(g,22,-43,3,'#444',1);},
 bogey(g){scribble(g,14,-55,8,11,'#6fa65a');crayon(g,[[24,-64],[28,-43],[32,-43]],'#777',2);dot(g,4,-43,2.4,'#fff',1.2);},
 echo(g){for(const[x,c]of[[10,'#9fe8ff'],[20,'#d9b3ff']]){crayon(g,[[x,-68],[x+7,-54],[x,-42],[x-7,-54],[x,-68]],c,2.4);}},
 claw(g){scribble(g,14,-52,10,6,'#ff7043');for(const s of[-1,1]){crayon(g,[[14+s*9,-54],[14+s*15,-64],[14+s*10,-66]],'#ff7043',2.4);crayon(g,[[14+s*5,-47],[14+s*9,-41]],'#ff7043',1.8);}crayon(g,[[8,-60],[10,-68],[18,-68],[20,-60]],'#4f81bd',2);},
 glord(g){scribble(g,14,-54,11,10,'#7c3fc0');dot(g,14,-55,4,'#fffbe0',1.2);dot(g,14,-55,1.6,OUT);crayon(g,[[4,-64],[7,-71],[10,-65],[14,-73],[18,-65],[21,-71],[24,-64]],LIME,2);crayon(g,[[4,-66],[24,-42]],'#e84a4a',2);},
};
function drawPoster(g,p){
 bar(g,[-20,2,-20,-74],'#7a4f2e',4);bar(g,[24,2,24,-74],'#7a4f2e',4);
 g.save();g.rotate(p.id.length%2?-.035:.03);bx(g,-30,-86,64,60,'#fffdf2',2,2.4);
 crayon(g,[[-26,-37],[-10,-35],[8,-38],[30,-36]],'#5cb85c',2.6);crayon(g,[[-26,-80],[-20,-77],[-25,-72]],'#ffcf3b',2.4);dot(g,-27,-83,5,'#ffcf3b',0.01);
 BOSSDOODLE[p.id](g);crayonEli(g,-14,-43);if(p.id==='echo'){g.globalAlpha=.4;crayonEli(g,-3,-43);g.globalAlpha=1;}if(p.id==='glord')crayon(g,[[-19,-64],[-18,-69],[-14,-65],[-10,-69],[-9,-64],[-19,-64]],'#ffb000',2);
 gText(g,p.words,2,-28.5,p.words.length>7?7.5:9,'#d6336c','900 ');for(const x of[-27,31])dot(g,x,-83,2,'#e84a4a',1);g.restore();
}
for(const p of POSTERS){
 const there=()=>thanked(p.id);
 live({x:p.x,y:p.y-30,w:120,h:150,sortY:p.y,draw(g){if(!there())return;g.save();g.translate(p.x,p.y);oval(4,3,34,7,'rgba(10,0,25,.25)');drawPoster(g,p);
  // the crow who brought it sits on top until Eli has had a look
  if(!SAVE.flags['poster '+p.id]){const h=Math.sin(T*2.3)>.8?-2:0,lx=P.x<p.x?-1:1;oval(0,-94+h,8,6,'#2a2440');poly(g,[-lx*6,-95+h,-lx*15,-91+h,-lx*6,-90+h],'#2a2440',1);circle(lx*6,-100+h,4.6,'#2a2440');poly(g,[lx*9,-102+h,lx*15,-99+h,lx*9,-98+h],'#ffb03b',1);circle(lx*7,-101+h,1.2,'#fff');bar(g,[-2,-89,-2,-86],'#ffb03b',1);bar(g,[3,-89,3,-86],'#ffb03b',1);}
  g.restore();}});
 thing({x:p.x,y:p.y+12,r:58,up:100,when:there,verb:'Look',title:p.id==='glord'?'A drawing, from all of them':'A drawing, from '+p.by,text:p.text,act(){
  if(SAVE.flags['poster '+p.id])return;SAVE.flags['poster '+p.id]=1;saveGame();poof(p.x,p.y-94,'#2a2440',8);float(p.x,p.y-116,'Caw!','#fff',1.4);}});
}

/* ---------- flowers where a boss fell ---------- */
const FELLAT=CHAMPS.filter(c=>!c.after);
for(const c of FELLAT){
 // always the same spots, and none inside a wall. Worked out the first time they're drawn
 let list=null;const spots=()=>{if(list)return list;const R=seeded(c.x+c.y);list=[];for(let i=0;i<60&&list.length<THANKS.flowers;i++){const a=R()*6.283,d=18+Math.sqrt(R())*(THANKS.far-18),x=c.x+Math.cos(a)*d*1.25,y=c.y+Math.sin(a)*d*.8;if(!blocked(x,y)&&list.every(f=>Math.hypot(f.x-x,f.y-y)>13))list.push({x,y,s:.8+R()*.5,col:THANKS.cols[Math.floor(R()*THANKS.cols.length)],w:R()*6});}return list;};
 live({x:c.x,y:c.y,w:240,h:190,z:'under',draw(g){if(!thanked(c.id))return;
  for(const f of spots()){const s=f.s,l=Math.sin(T*1.4+f.w)*1.6;crayon(g,[[f.x,f.y],[f.x+l,f.y-9*s]],'#3f9142',2);for(let k=0;k<5;k++){const a=k*1.257;circle(f.x+l+Math.cos(a)*3.4*s,f.y-10*s+Math.sin(a)*3.1*s,2.5*s,f.col);}circle(f.x+l,f.y-10*s,2*s,f.col==='#ffcf3b'?'#a8743f':'#ffcf3b');}}});
 live({x:c.x,y:c.y-24,w:260,h:200,z:'over',draw(g){if(!thanked(c.id)||night())return;
  for(let i=0;i<3;i++){const a=T*(.5+i*.13)+i*2.1,x=c.x+Math.cos(a)*(40+i*16),y=c.y-26+Math.sin(a*1.7)*22,w=Math.abs(Math.sin(T*11+i))*4.5+1;for(const s of[-1,1])oval(x+s*w*.7,y,w,4,THANKS.cols[i]);}}});
}
}

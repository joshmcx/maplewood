/* ================================================================
   THE CRAWL (Josh's idea). If Eli runs out of health near a campfire, he isn't gooed yet:
   he drops to the ground and can crawl to the fire before his heart runs empty.
   If he makes it he gets back up, keeps his goo and has some health. If not, he falls like always.
   - it only starts if he can really get there. An arrow and a glowing fire show the way, and there's time for a wrong turn
   - it works once. Resting at a fire (or falling) makes it ready again
   - nobody hurts him while he crawls. Monsters lose interest, and bosses go home and heal up
   - never in the fight with Glord: the gym door is shut
   ================================================================ */
const CRAWL={
 far:520,        // how long the way to the fire may be
 speed:88,       // how fast he crawls (he walks 175)
 spare:2,        // the time he gets: this many times what the straight way takes...
 extra:3.5,      // ...plus this many seconds
 drop:.7,        // first he falls down and can't move yet
 health:.35,     // how much of his health he gets back up with
 safe:2.5,       // seconds before anything can hurt him again
};
let crawl=null;   // {camp, t: time left, all: all the time he had, drop, walk, dx, dy, clear}
const fireAt=c=>c.tree?115:72;   // this close counts as made it
// the shortest way to a fire that he fits through. Gives back {camp, len, way: the squares it goes through}, or null if there is none in reach
function wayToFire(max=CRAWL.far){
 const fires=CAMPS.map((c,i)=>({c,i})).filter(({c})=>Math.hypot(c.x-P.x,c.y-P.y)<max+fireAt(c));if(!fires.length)return null;
 const x0=Math.floor(P.x/CELL),y0=Math.floor(P.y/CELL),len=new Map([[x0+','+y0,0]]),from=new Map(),q=[[x0,y0]];let best=null;
 const fits=(x,y)=>x===x0&&y===y0||openCell(x,y);
 for(const{c,i}of fires){const l=Math.hypot(c.x-P.x,c.y-P.y)-fireAt(c);if(l<=0&&(!best||l<best.len))best={camp:i,len:0,way:[]};}
 for(let n=0;n<q.length;n++){const[x,y]=q[n],l=len.get(x+','+y);
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;
   const u=x+a,v=y+b,k=u+','+v,m=l+Math.hypot(a,b)*CELL;if(m>(best?best.len:max)||(len.get(k)??1e9)<=m+.01||!fits(u,v)||a&&b&&!(fits(x+a,y)&&fits(x,y+b)))continue;
   len.set(k,m);from.set(k,[x,y]);q.push([u,v]);
   for(const{c,i}of fires)if(Math.hypot((u+.5)*CELL-c.x,(v+.5)*CELL-c.y)<fireAt(c)&&(!best||m<best.len))best={camp:i,len:m,end:[u,v]};}}
 if(best&&best.end){best.way=[];for(let s=best.end;s&&!(s[0]===x0&&s[1]===y0);s=from.get(s+''))best.way.unshift({x:(s[0]+.5)*CELL,y:(s[1]+.5)*CELL});}
 return best;
}
// called when his health runs out. true = he crawls instead of falling
function startCrawl(){
 if(P.crawled||B.active||inArena(P))return false;
 const w=wayToFire();if(!w)return false;
 const t=w.len/CRAWL.speed*CRAWL.spare+CRAWL.extra;
 P.crawled=true;P.hp=0;P.rollT=P.swingT=P.healT=P.vx=P.vy=P.kx=P.ky=P.wantSwing=P.wantRoll=P.wantJuice=0;P.swing=null;P.charging=false;P.charge=0;
 crawl={camp:w.camp,way:w.way,look:0,point:null,t,all:t,drop:CRAWL.drop,walk:0,s:P.face.x<0?-1:1,tilt:0,gone:1.6};
 phase='crawl';sfx('crawl');show(null);document.body.classList.add('crawling');A.sqv+=12;dust(P.x,P.y+11,8);
 say('Crawl to '+CAMPS[w.camp].name+'!','Follow the arrow before your health runs out');return true;
}
function endCrawl(){crawl=null;document.body.classList.remove('crawling');for(const k in act)act[k]=false;}
function updCrawl(dt){
 const c=crawl,inp=moveInput();
 // the world goes on around him, but nothing is after him (see hurtEli and updMonsters)
 SAVE.time+=dt;updClock(dt);updMonsters(dt);updBullets(dt);updKit(dt);P.hurtF=Math.max(0,P.hurtF-dt*1.5);
 if(INV.on&&(c.gone-=dt)<=0){monitorLeaves(INV.on);INV.wait=between(MONITOR.again);}   // the Hall Monitor got what he wanted
 findWay(c,dt);
 if(c.drop>0){c.drop-=dt;return;}
 c.t-=dt;
 if(inp.l>.1){
  const pull=.45+.55*Math.abs(Math.sin(c.walk));   // he drags himself along, one arm at a time
  c.walk+=dt*5.2;P.x+=inp.x*CRAWL.speed/.8*pull*dt;P.y+=inp.y*CRAWL.speed/.8*pull*dt;collide(P);
  P.face={x:inp.x/inp.l,y:inp.y/inp.l};if(Math.abs(inp.x)>.25)c.s=inp.x<0?-1:1;
  if(Math.random()<dt*5)dust(P.x-c.s*12,P.y+8,1);
 }
 c.tilt=toward(c.tilt,clamp(P.face.y*(Math.abs(P.face.x)<.4?1.05:.6),-1.05,1.05),8,dt);
 const at=CAMPS.findIndex(o=>Math.hypot(P.x-o.x,P.y-o.y)<fireAt(o));
 if(at>=0)backUp(at);
 else if(c.t<=0){endCrawl();die();}
}
// where the arrow points: along the way he can really crawl, around walls, to the fire that's nearest right now
function findWay(c,dt){
 if((c.look-=dt)<=0){c.look=.3;const w=wayToFire(CRAWL.far*1.8);if(w){c.camp=w.camp;c.way=w.way;}}
 const o=CAMPS[c.camp],near=Math.hypot(o.x-P.x,o.y-P.y)<150;let to=o;
 if(!near&&!clearWalk(P,o))for(const q of c.way){if(q!==c.way[0]&&!clearWalk(P,q))break;to=q;}
 const a=Math.atan2(to.y-P.y,to.x-P.x);c.point=c.point===null?a:c.point+turn(c.point,a)*(1-Math.exp(-9*dt));
}
// can he crawl there in a straight line? Stops looking right by a fire, because the logs around it are in the way
function clearWalk(a,b){
 const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/20);
 for(let i=1;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(i*20<24||b.name&&Math.hypot(b.x-x,b.y-y)<fireAt(b))continue;if(!openCell(Math.floor(x/CELL),Math.floor(y/CELL)))return false;}
 return true;
}
function backUp(i){
 endCrawl();SAVE.camps[i]=true;P.camp=i;
 // a boss doesn't wait for him: it's home again with all its health. So a crawl is never a second try at the same fight
 for(const e of enemies)if(e.brain&&!e.dead&&e!==INV.on&&e.state!=='idle'){e.x=e.hx;e.y=e.hy;e.lift=0;e.inAir=false;e.vx=e.vy=e.stun=0;e.hidden=e.away=false;e.state='idle';e.hp=e.maxHp;e.stance=0;e.brain.reset(e);}
 if(INV.on){monitorLeaves(INV.on);INV.wait=between(MONITOR.again);}
 bullets=[];lobs=[];
 P.hp=Math.round(P.maxHp*CRAWL.health);P.st=P.maxSt;P.iT=CRAWL.safe;P.face={x:0,y:1};A.sqv-=14;phase='play';show(null);
 poof(P.x,P.y,'#ffb03b',18);poof(P.x,P.y-14,'#7dff9b',10);
 say('You made it!','Rest at the fire before you try that again');saveGame();
}
/* ---------- how it looks ---------- */
function drawCrawl(){
 const c=crawl,down=clamp(1-c.drop/CRAWL.drop,0,1),fall=ease(Math.min(1,down*1.6)),w=c.walk,r=Math.sin(w),moving=c.drop<=0;
 oval(P.x,P.y+9,12+7*fall,5,'rgba(10,0,25,.32)');
 ctx.save();ctx.translate(P.x,P.y+3-(1-fall)*9);ctx.scale(c.s,1);ctx.rotate(c.tilt*fall-(1-fall)*1.2);
 const line=(a,e,b,col,o,l)=>{ctx.lineCap='round';ctx.lineJoin='round';bendPath(a,e,b);ctx.strokeStyle=OUT;ctx.lineWidth=o;ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=l;ctx.stroke();};
 // legs drag behind him, one knee pulls up at a time
 for(const[o,k]of[[-1,r],[1,-r]]){const up=Math.max(0,k)*4*fall;line({x:-6,y:o*2.6+1},{x:-12+up,y:o*(4+up*.7)+1},{x:-19+up*1.2,y:o*3.4+1},ELI.jeans,7.4,4.7);
  ctx.beginPath();ctx.ellipse(-21+up*1.2,o*3.4+1,4,3,0,0,6.283);inked(ELI.scarf,1.8);}
 const arm=(o,k)=>{const h={x:11+k*6,y:o*7.5+2},s={x:3,y:o*4.6};line(s,{x:(s.x+h.x)/2,y:o*(9.5-k*1.5)},h,ELI.skin,6.1,3.7);
  ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x+2.6,o*7.4);ctx.strokeStyle=OUT;ctx.lineWidth=7.2;ctx.stroke();ctx.strokeStyle=ELI.shirt;ctx.lineWidth=4.9;ctx.stroke();
  rr(ctx,h.x-3,h.y-3,6.4,6,2.6);inked(ELI.glove,1.8);};
 arm(-1,-r*fall);
 ctx.beginPath();ctx.ellipse(-1,0,9.6,6.8,0,0,6.283);inked(ELI.shirt,2.3);
 rr(ctx,-9,-7.6,11,9,3.6);inked('#2b9a6e',2.2);ctx.fillStyle='#237a57';ctx.fillRect(-7,-2.6,7,2.6);ctx.fillStyle=GOLD;ctx.fillRect(-4.4,-5.4,2,2);   // his backpack
 arm(1,r*fall);
 ctx.beginPath();ctx.ellipse(7.4,-1.4,3.2,5.8,0,0,6.283);inked(ELI.scarf,2);
 ctx.translate(12.5,-5.5-Math.abs(r)*1.2*(moving?1:0));ctx.rotate(-c.tilt*.75+.12);ctx.scale(.86,.86);drawEliHead(0,0,{x:.8,y:.35},P.hats.on,{busy:false,swinging:false,mv:0,w:0});
 ctx.restore();
 // dizzy stars
 const hx=P.x+c.s*12*Math.cos(c.tilt),hy=P.y-13+12*Math.sin(c.tilt);
 for(let i=0;i<3;i++){const a=T*4+i*2.094;star(hx+Math.cos(a)*13,hy-7+Math.sin(a)*4,4,GOLD,a);}
 // his heart, running empty
 const y=hy-31,left=clamp(c.t/c.all,0,1),beat=1+.12*Math.max(0,Math.sin(T*(left<.35?16:9)));
 ctx.save();ctx.translate(P.x,y);ctx.scale(beat,beat);heart(0,0,15,OUT);heart(0,0,12,'#4a2440');ctx.beginPath();ctx.rect(-16,-16+32*(1-left),32,32);ctx.clip();heart(0,0,12,'#ff4d6d');ctx.restore();
}
// shows him where to go, on top of trees and roofs: an arrow with a flame by Eli, and a big glow on the fire
function drawFireWay(){
 if(!crawl||crawl.point===null)return;
 const o=CAMPS[crawl.camp],fx=o.x+(o.tree?70:0),fy=o.y+(o.tree?70:0),beat=.5+.5*Math.sin(T*6);
 // the fire: light around it, rings running inward, and an arrow bouncing over it
 const g=ctx.createRadialGradient(fx,fy,8,fx,fy,120);g.addColorStop(0,`rgba(255,200,70,${.5+.2*beat})`);g.addColorStop(1,'rgba(255,170,40,0)');ctx.fillStyle=g;ctx.fillRect(fx-120,fy-120,240,240);
 for(let i=0;i<2;i++){const k=1-(T*.8+i/2)%1;ctx.globalAlpha=1-k;ctx.lineWidth=4;ctx.strokeStyle=GOLD;ctx.beginPath();ctx.ellipse(fx,fy,30+85*k,(30+85*k)*.7,0,0,6.283);ctx.stroke();}ctx.globalAlpha=1;
 ctx.save();ctx.translate(fx,fy-46-beat*9);ctx.beginPath();for(const[x,y]of[[-6,-22],[6,-22],[6,-8],[15,-8],[0,9],[-15,-8],[-6,-8]])ctx.lineTo(x,y);ctx.closePath();ctx.lineJoin='round';inked(GOLD,3);ctx.restore();
 // the arrow by Eli. It goes away when he's almost there
 if(Math.hypot(fx-P.x,fy-P.y)<130)return;
 const a=crawl.point,d=60+beat*5;
 ctx.save();ctx.translate(P.x+Math.cos(a)*d,P.y+Math.sin(a)*d);ctx.save();ctx.rotate(a);ctx.beginPath();ctx.moveTo(42,0);ctx.lineTo(13,-19);ctx.lineTo(13,19);ctx.closePath();ctx.lineJoin='round';inked(GOLD,3);ctx.restore();
 circle(0,0,18,OUT);circle(0,0,15.5,'#5a2a1a');const k=1.35+.12*Math.sin(T*8);ctx.scale(k,k);
 for(const[s,col]of[[1,'#ff8a2b'],[.55,'#ffe36b']]){ctx.beginPath();ctx.moveTo(0,-9*s+1);ctx.quadraticCurveTo(8*s,1,4*s,6*s+1);ctx.quadraticCurveTo(0,9*s+1,-4*s,6*s+1);ctx.quadraticCurveTo(-8*s,1,0,-9*s+1);ctx.fillStyle=col;ctx.fill();}
 ctx.restore();
}
// his health bar while he's down: it shoots up to full as he drops, then drains until his time is up. Blinks, faster near the end
const crawlLeft=()=>crawl.drop>0?ease(clamp(1.15-crawl.drop/CRAWL.drop,0,1)):clamp(crawl.t/crawl.all,0,1);
function crawlBar(w){
 const left=crawlLeft(),f=.5+.5*Math.sin(T*(left<.35?16:9));
 rr(ctx,33,7,w+6,24,12);ctx.fillStyle=`rgba(255,60,60,${.35+.65*f})`;ctx.fill();
 return[left*P.maxHp,`rgb(255,${Math.round(70+150*f)},${Math.round(50+90*f)})`,`rgb(${Math.round(190+50*f)},${Math.round(10+60*f)},20)`,Math.ceil(left*P.maxHp)+' / '+P.maxHp];
}
// the edges close in while his heart runs out
function drawCrawlEdge(){
 if(!crawl)return;const k=1-clamp(crawl.t/crawl.all,0,1),a=.35+.4*k;
 ctx.save();ctx.translate(W/2,H/2);ctx.scale(W/2,H/2);const g=ctx.createRadialGradient(0,0,.75-.3*k,0,0,1.42);
 g.addColorStop(0,'rgba(90,0,40,0)');g.addColorStop(1,`rgba(90,0,40,${a})`);ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}

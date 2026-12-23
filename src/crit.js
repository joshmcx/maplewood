/* ================================================================
   THE BIG ONE: the critical hit on a monster that's down on a knee (stance.js puts it there)
   Swing at it, and Eli leaps back, pulls his weapon way behind him, holds it... and lets go.
   The world gets dark and the camera moves in while he winds up. Then everything stops for a blink.
   It looks much bigger than a normal swing, but how hard it hits is still up to stance.js.
   Nothing can hurt Eli in the middle of it, and the monster stays down until it lands.
   ================================================================ */
const BIGONE={
 wind:.68, hammerWind:.76,     // seconds of winding up. The hammer is heavier
 act:.2,                       // seconds the swing itself takes. The hammer keeps its own time
 back:46,                      // how far Eli leaps back first
 safe:.5,                      // seconds he's still safe after it lands
 stop:.12, slow:.55,           // everything stops, then runs in slow motion. slow = seconds for both together. The stop runs on slow time too, so .12 feels like a third of a second
 zoom:1.42, hitZoom:1.6,       // how close the camera comes while he winds up, and when it lands
 dark:.55,                     // how dark the world gets
};
const BIG={dark:0,zoom:1,drawn:1,boom:null};      // what the camera and the light are doing right now
// the monster on its knee that Eli would hit if he swung now
function kneeler(reach){
 let best=null,bd=reach;for(const e of targets())if(kneeling(e)&&!e.hidden){const d=Math.hypot(e.x-P.x,e.y-P.y)-e.r;if(d<bd){bd=d;best=e;}}return best;
}
const windingUp=()=>P.swing&&P.swing.foe&&P.swing.t<0?clamp(1+P.swing.t/P.swing.windup,.01,1):0;   // 0 = no, then up to 1
const cantTouchEli=()=>!!(P.swing&&P.swing.foe)||T<(P.safeT||0);
// turns a swing that just started into the big one
function startBigOne(S,e){
 S.foe=e;S.spin=false;S.windup=S.slam?BIGONE.hammerWind:BIGONE.wind;S.t=-S.windup;if(!S.slam)S.act=BIGONE.act;
 P.brave=0;P.vx=P.vy=0;A.sqv+=10;dust(P.x,P.y+11,8,110);
}
// every frame of it: Eli leaps back, waits, then flies at the monster
function updBigOne(S,dt){
 const e=S.foe;if(S.landedBig)return;
 if(e.dead||!kneeling(e)||S.t>S.act+.05){S.foe=null;if(S.t<0)S.t=Math.max(S.t,-.06);return;}
 e.t=Math.max(e.t,.6);                                      // no getting up now
 let dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);if(d<1){dx=1;dy=0;d=1;}
 const ux=dx/d,uy=dy/d,touch=e.r+P.r,want=S.t<0?touch+BIGONE.back:touch+4,go=toward(d,want,S.t<0?9:26,dt)-d;
 P.face={x:ux,y:uy};P.x-=ux*go;P.y-=uy*go;collide(P);
 if(S.t>=0)return;
 // sparks rush to the end of his weapon
 const k=windingUp(),L=MELEE[P.melee].len*A.k,tx=P.x+Math.cos(A.ang)*L,ty=P.y-4+Math.sin(A.ang)*L;
 if(Math.random()<dt*(20+50*k)){const a=Math.random()*6.283,r=45+Math.random()*40;parts.push({x:tx+Math.cos(a)*r,y:ty+Math.sin(a)*r,vx:-Math.cos(a)*r*6,vy:-Math.sin(a)*r*6,t:.26,col:Math.random()<.5?'#fff':GOLD,r:2.6,spark:true});}
 if(S.t>-.16&&!S.glint){S.glint=true;A.glint=.3;A.sqv+=5;}
}
// it lands. Called by critHit in stance.js
function bigOneLands(e,ux,uy,x,y){
 const S=P.swing;if(!S||S.foe!==e)return;
 S.landedBig=true;P.safeT=T+BIGONE.safe;P.iT=0;
 BIG.boom={x,y,t:0,a:Math.atan2(uy,ux)};BIG.zoom=calm?1.1:BIGONE.hitZoom;
 stop=Math.max(stop,BIGONE.stop);slow=Math.max(slow,BIGONE.slow);shake=Math.max(shake,calm?6:20);kick(ux,uy,14);
 e.sqv=(e.sqv||0)+14;e.tilt=(ux<0?-1:1)*.55;push(-ux,-uy,16);
 crack(e.x,e.y+e.r*.6,95+e.r);rubble(e.x,e.y+e.r*.5,14,e.r+12);dust(e.x,e.y+10,16,230);
 for(let i=0;i<22;i++){const a=BIG.boom.a+(Math.random()-.5)*2.2,s=380+Math.random()*620;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.35+Math.random()*.3,col:['#fff',GOLD,'#ff8a3d'][i%3],r:2.6+Math.random()*2,spark:true});}
}
// every frame, also while the game stands still
function updBigFx(dt){
 const k=phase==='play'?windingUp():0,b=BIG.boom,on=k>0||P.swing&&P.swing.foe&&!P.swing.landedBig;
 BIG.dark=toward(BIG.dark,on||b&&b.t<.3?BIGONE.dark:0,on?9:6,dt);
 BIG.zoom=toward(BIG.zoom,k>0&&!calm?1+(BIGONE.zoom-1)*(.35+.65*k):b&&b.t<.3||on?BIG.zoom:1,k>0?7:5,dt);if(Math.abs(BIG.zoom-1)<.002&&!on)BIG.zoom=1;
 if(b&&(b.t+=dt)>.65)BIG.boom=null;
}

/* ---------- how it looks ---------- */
// moves the camera in. draw() calls it first, and zoomBack at the end
function zoomIn(){const z=zoom;zoom=z*BIG.zoom;if(BIG.drawn!==BIG.zoom){camX+=(W/(z*BIG.drawn)-W/zoom)/2;camY+=(H/(z*BIG.drawn)-H/zoom)/2;BIG.drawn=BIG.zoom;}return z;}
// under everybody: the ground gets dark, and light bursts out from the hit
function drawBigUnder(){
 if(BIG.dark>.01){ctx.fillStyle=`rgba(14,4,34,${BIG.dark})`;ctx.fillRect(camX-60,camY-60,W/zoom+120,H/zoom+120);}
 const b=BIG.boom;if(!b)return;
 const p=clamp(b.t/.65,0,1),R=150+300*ease(p),fade=.85*Math.pow(1-p,1.4);ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a);
 for(let i=0;i<14;i++){const a=i*.4488,w=(i%2?.07:.13)*(1-p*.6),r=R*(i%2?.7:1);ctx.beginPath();ctx.moveTo(Math.cos(a)*18,Math.sin(a)*18);ctx.lineTo(Math.cos(a-w)*r,Math.sin(a-w)*r);ctx.lineTo(Math.cos(a+w)*r,Math.sin(a+w)*r);ctx.closePath();ctx.fillStyle=i%2?`rgba(255,250,220,${.7*fade})`:`rgba(255,196,50,${.75*fade})`;ctx.fill();}
 ctx.restore();
}
// over everybody: the slash through the monster, and rings that race away
function drawBigOver(){
 const b=BIG.boom;if(!b)return;const p=clamp(b.t/.65,0,1);
 for(const[n,c]of[[0,'255,255,255'],[.1,'255,207,59']]){const q=(p-n)/.6;if(q>0&&q<1){ctx.strokeStyle=`rgba(${c},${1-q})`;ctx.lineWidth=(1-q)*13+1;ctx.beginPath();ctx.ellipse(b.x,b.y+8,30+260*ease(q),(30+260*ease(q))*.62,0,0,6.283);ctx.stroke();}}
 const s=clamp(b.t/.2,0,1);if(s<1){const L=95+70*ease(s),w=15*Math.pow(1-s,1.2);ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a+1.15);
  for(const[k,c]of[[1.7,GOLD],[1,'#fff']]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-L,0);ctx.quadraticCurveTo(0,-w*k*1.5,L,0);ctx.quadraticCurveTo(0,w*k*.7,-L,0);ctx.fill();}ctx.restore();}
}
// one soft flash over the whole screen
function drawBigFlash(){const b=BIG.boom;if(b&&!calm&&b.t<.045){ctx.fillStyle=`rgba(255,250,230,${.65*(1-b.t/.045)})`;ctx.fillRect(0,0,W,H);}}

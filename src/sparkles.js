/* ================================================================
   SPARKLE TRAILS (Josh's idea): a campfire Eli hasn't lit yet sends out faint gold sparkles.
   They drift outward, now loose, now gathered into long curling trails, so he can find it from far away.
   Lighting the fire pulls the sparkles back in. Only looks, no rules. Play with the numbers!
   ================================================================ */
const SPARKLES={
 trails:6,       // how many trails each fire has
 far:720,        // how far they reach. Fires are at least 1300 apart, so trails of two fires hardly ever meet
 each:26,        // sparkles in one trail
 speed:.075,     // how fast they drift outward (1 = the whole way in one second)
 curl:1.1,       // how much a trail bends on its way out
 fight:.3,       // how bright they stay while monsters are after Eli, so he can still read the fight
 bright:.75,     // how easy they are to see: 1 = solid, 0 = invisible
 loose:48,       // how far they wander from their trail. They drift apart and gather again. 0 = always a neat line
};
const trailK=[];              // one number per fire: 1 = trails all the way out, 0 = none. It glides when he lights the fire
let sparkA=1,sparkT=0,sparkPic=null;
// one sparkle, drawn once and then only copied, which is quick on a phone
function sparklePic(){
 if(sparkPic)return sparkPic;
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,30);
 q.addColorStop(0,'rgba(255,214,90,.95)');q.addColorStop(.3,'rgba(255,190,50,.45)');q.addColorStop(1,'rgba(255,170,30,0)');g.fillStyle=q;g.fillRect(0,0,64,64);
 g.fillStyle='#fffbe0';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?4.5:22;g.lineTo(32+Math.sin(a)*r,32-Math.cos(a)*r);}g.closePath();g.fill();
 return sparkPic=c;
}
// where trail n of fire i is, u of the way out (0 = at the fire, 1 = the tip). It sways slowly
function trailAt(c,i,n,u,k){
 const S=SPARKLES,a=(n+i*.37)/S.trails*6.283+S.curl*u*(n%2?1:-1)+Math.sin(u*7-T*.7+n*2.1)*.16*u,r=14+S.far*u*k;
 return[c.x+Math.cos(a)*r,c.y+Math.sin(a)*r*.86];
}
function drawSparkles(L,R,U,D){
 const S=SPARKLES,dt=clamp(T-sparkT,0,.1);sparkT=T;
 const busy=B.active&&!B.dead||enemies.some(afterEli);sparkA=toward(sparkA,busy?S.fight:1,3,dt);
 CAMPS.forEach((c,i)=>{
  const want=SAVE.camps[i]?0:1;trailK[i]=trailK[i]===undefined||want?want:Math.max(0,trailK[i]-dt*1.1);
  const k=trailK[i],m=S.far+30;if(k<=0||c.x<L-m||c.x>R+m||c.y<U-m||c.y>D+m)return;
  const pic=sparklePic(),on=(x,y)=>x>L&&x<R&&y>U&&y<D;ctx.save();
  for(let n=0;n<S.trails;n++){
   const loose=S.loose*(.55-.45*Math.sin(T*.45+n*2.4+i));   // each trail takes its turn: drifting apart, then gathering into a line
   for(let j=0;j<S.each;j++){
    const h=(Math.sin(j*12.99+n*78.2+i*37.7)*43758.5)%1,w=(j/S.each+T*S.speed+n*.13)%1,u=w**1.15,[x,y]=trailAt(c,i,n,u,k);   // h = a fixed random number for this sparkle
    if(!on(x,y))continue;
    const a=Math.min(1,w*8,(1-w)*5)*(.65+.35*Math.sin(T*5+h*40)),r=(13-2*u)*(1+.4*h),side=h*(6+loose*(.35+.65*u));
    ctx.globalAlpha=Math.max(0,a*sparkA*S.bright);ctx.drawImage(pic,x+side-r,y+Math.cos(h*30)*side-r,r*2,r*2);
   }
  }
  ctx.restore();
 });
}

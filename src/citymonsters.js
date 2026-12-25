/* ================================================================
   THE FALLEN CITY'S MONSTERS, for an Eli who has gotten really strong
   Everybody who lives in the city is tough, also the kinds Eli knows from town. Their levels don't grow with his.
   Three kinds live only here:
     Rat     WHEN it bites matters. A nip from one is nothing. But they come in packs, and they never bite together:
             one runs in while the others circle.
     Bat     It flies circles around him, then swoops down the red line. After that it's out of breath and flies low.
     Golem   A piece of sidewalk that got up. Its stone skin has to crack first (heavy hits!), and it throws rocks.
   Their numbers are in CITYMON, and in ETYPES (1-tune.js).
   ================================================================ */
const CITYMON={
 level:[40,54],            // at the swirl, and at the far end of the city
 health:24, power:4.3, goo:15,   // times the numbers in ETYPES
 grows:.02,                // and this much more for each level above the first (.02 = 2%)
 rat:{circle:120,from:210,near:66,wind:.4,dash:430,time:.3,rest:.8},
 bat:{circle:135,turn:1.5,from:230,wind:.6,dash:470,time:.62,rest:1.5},
 golem:{reach:88,wind:.85,rest:1.2,throwFrom:[170,430],throwWind:.7,throwRest:.9,wait:3.6,rock:46,air:.95},
};
Object.assign(ETYPES,{
 rat:  {name:'City Rat',      r:12,hp:42, spd:150,dmg:11,goo:26,see:330,wind:.4},
 bat:  {name:'Flapper',       r:12,hp:48, spd:120,dmg:19,goo:34,see:350,wind:.6},
 golem:{name:'Sidewalk Golem',r:22,hp:105,spd:44, dmg:27,goo:80,see:320,reach:60,wind:.85,armor:9},
});
const cityLevel=x=>Math.round(CITYMON.level[0]+(CITYMON.level[1]-CITYMON.level[0])*clamp((x-300)/3900,0,1));
// what a monster in the city gets instead of the usual numbers. makeMonster asks for this
function cityMonster(type,level,minion){
 const S=ETYPES[type],K=CITYMON,k=1+K.grows*(level-K.level[0]),hp=Math.round(S.hp*K.health*k);
 return{hp,maxHp:hp,dmg:S.dmg*K.power*k,goo:minion?0:S.goo*K.goo*k};
}
// one with glowing eyes (rare.js)
function cityRare(e){const o=cityMonster(e.type,e.level);e.hp=e.maxHp=Math.round(o.hp*3);e.dmg=o.dmg*RARE.power;e.goo=o.goo*3.5;}

/* ---------- brains ---------- */
Object.assign(BRAINS,{
 rat(e,m,dt){
  const K=CITYMON.rat;
  if(e.state==='chase'){
   if(m.d>K.from||!clearLine(e.x,e.y,P.x,P.y)){m.step(m.ux,m.uy);return;}
   if(e.cd<=0&&m.d<K.circle+60&&mayAttack(e)){e.state='wind';e.t=e.t0=windUp(e,K.wind);e.dir={x:m.ux,y:m.uy};return;}
   const s=Math.sin(e.wob)<0?-1:1,out=(K.circle-m.d)/K.circle;m.step(-m.uy*s-m.ux*out*1.6,m.ux*s-m.uy*out*1.6,.75);   // around and around
  }else if(e.state==='wind'){
   if(e.t>.14)faceEli(e,m,7*dt);if(e.t<=0){e.state='lunge';e.t=K.time;e.hitP=false;}
  }else if(e.state==='lunge'){
   e.x+=e.dir.x*K.dash*dt;e.y+=e.dir.y*K.dash*dt;
   if(!e.hitP&&m.d<e.r+P.r+3){e.hitP=true;hurtEli(e.dmg,e);}
   if(e.t<=0){e.state='rec';e.t=K.rest;e.cd=1.1+Math.random()*1.3;}
  }
 },
 bat(e,m,dt){
  const K=CITYMON.bat;e.low=Math.max(0,(e.low||0)-dt);
  if(e.state==='chase'){
   e.orbit=(e.orbit??Math.atan2(-m.uy,-m.ux))+dt*K.turn*(Math.sin(e.wob)<0?-1:1)*(e.low>0?.35:1);
   const x=P.x+Math.cos(e.orbit)*K.circle-e.x,y=P.y+Math.sin(e.orbit)*K.circle*.8-e.y,d=Math.hypot(x,y)||1;
   if(m.d>K.from+80)m.step(m.ux,m.uy,1.25);else m.step(x/d,y/d,Math.min(1.5,d/30)*(e.low>0?.5:1));
   if(e.cd<=0&&m.d<K.from&&clearLine(e.x,e.y,P.x,P.y)&&mayAttack(e)){e.state='wind';e.t=e.t0=windUp(e,K.wind);e.dir={x:m.ux,y:m.uy};}
  }else if(e.state==='wind'){
   if(e.t>.2)faceEli(e,m,5*dt);if(e.t<=0){e.state='lunge';e.t=K.time;e.hitP=false;e.sqv=(e.sqv||0)-8;}
  }else if(e.state==='lunge'){
   e.x+=e.dir.x*K.dash*dt;e.y+=e.dir.y*K.dash*dt;
   if(!e.hitP&&m.d<e.r+P.r+4){e.hitP=true;hurtEli(e.dmg,e);}
   if(e.t<=0||blocked(e.x+e.dir.x*20,e.y+e.dir.y*20)){e.state='rec';e.t=K.rest;e.low=K.rest+.6;e.cd=K.rest+1.2+Math.random()*1.6;e.orbit=Math.atan2(e.y-P.y,e.x-P.x);}
  }
 },
 golem(e,m,dt){
  const K=CITYMON.golem;e.throwT=(e.throwT??1)-dt;
  if(e.state==='chase'){
   const see=clearLine(e.x,e.y,P.x,P.y);
   if(m.d<K.reach-22&&e.cd<=0&&mayAttack(e)){e.state='wind';e.move='smash';e.t=e.t0=windUp(e,K.wind);return;}
   if(m.d>K.throwFrom[0]&&m.d<K.throwFrom[1]&&e.throwT<=0&&see&&mayAttack(e)){e.state='wind';e.move='throw';e.t=e.t0=windUp(e,K.throwWind);return;}
   if(m.d>46)m.step(m.ux,m.uy);
  }else if(e.state==='wind'&&e.t<=0){
   e.atkT=.4;e.sqv=(e.sqv||0)+10;
   if(e.move==='smash'){crack(e.x,e.y+8,K.reach*.6);dust(e.x,e.y+10,10,130);shake=Math.max(shake,8);if(m.d<K.reach+P.r*.4)hurtEli(e.dmg,e);e.t=K.rest;}
   else{const l=P.rollT>0?0:.35;lobs.push({x0:e.x,y0:e.y-46,x:P.x+P.vx*l,y:P.y+P.vy*l,t:0,dur:K.air,dmg:e.dmg*.8,rock:K.rock});sfx('heavy',loudAt(e.x,e.y)*.6);e.throwT=K.wait;e.t=K.throwRest;}
   e.state='rec';e.move='';e.cd=e.t+.5;
  }
 },
});
ATTACKING.lunge=1;

/* ---------- how they look ---------- */
function drawRockLob(l){
 const k=Math.min(1,l.t/l.dur),x=l.x0+(l.x-l.x0)*k,y=l.y0+(l.y-l.y0)*k-Math.sin(k*Math.PI)*110;redRing(l.x,l.y,l.rock,k);
 oval(x,l.y0+46+(l.y-l.y0-46)*k+4,10,4,'rgba(10,0,25,.3)');ctx.save();ctx.translate(x,y);ctx.rotate(T*7);ctx.beginPath();for(const[a,b]of[[-13,-3],[-5,-12],[9,-9],[14,2],[4,11],[-9,8]])ctx.lineTo(a,b);ctx.closePath();inked('#98938a',2.6);oval(-3,-4,5,3,'#bdb8ae');ctx.restore();
}
// the straight red line it is about to fly along
function dashLine(e,len,w){
 const p=clamp(1-e.t/(e.t0||1),0,1);ctx.save();ctx.translate(e.x,e.y+8);ctx.rotate(Math.atan2(e.dir.y,e.dir.x));
 ctx.fillStyle=`rgba(255,60,80,${.12+p*.1})`;ctx.fillRect(8,-w,len,w*2);ctx.fillStyle='rgba(255,60,80,.26)';ctx.fillRect(8,-w,len*p,w*2);
 ctx.strokeStyle='rgba(255,60,80,.8)';ctx.lineWidth=2.4;ctx.setLineDash([10,8]);ctx.strokeRect(8,-w,len,w*2);ctx.setLineDash([]);ctx.restore();
}
const CITYART={
 rat(e,C,lx,ly){
  const wind=e.state==='wind',lunge=e.state==='lunge',dir=(wind||lunge?e.dir.x:lx)<0?-1:1,run=Math.sin((e.wk||0)*4+(lunge?T*30:0))*(e.mv||0),fur=C(wind?'#b8647e':'#857789');
  if(wind)dashLine(e,CITYMON.rat.dash*CITYMON.rat.time,12);
  ctx.save();ctx.translate(e.x,e.y+(wind?3:0));ctx.scale(dir*(lunge?1.45:1.25),wind?1.02:1.25);
  ctx.lineCap='round';ctx.strokeStyle=OUT;ctx.lineWidth=4.4;ctx.beginPath();ctx.moveTo(-9,1);ctx.quadraticCurveTo(-17,-2+Math.sin(T*10+e.wob)*5,-22,-8+Math.cos(T*8+e.wob)*3);ctx.stroke();ctx.strokeStyle='#e79ab0';ctx.lineWidth=2.2;ctx.stroke();
  for(const k of[-5,4])oval(k+run*3*(k<0?1:-1),7,2.8,1.9,C('#e79ab0'));
  ctx.beginPath();ctx.ellipse(-1,0,11,7.5,0,0,6.283);inked(fur,2.2);oval(-3,-3,6,2.6,'rgba(255,255,255,.18)');oval(0,4,7,2.4,C('#b9adbd'));
  ctx.beginPath();ctx.arc(4.5,-9,3.8,0,6.283);inked(C('#e79ab0'),1.8);
  ctx.beginPath();ctx.moveTo(4,-6);ctx.quadraticCurveTo(10,-9,17,-1);ctx.quadraticCurveTo(11,5,5,3);ctx.closePath();inked(fur,2.2);
  ctx.beginPath();ctx.arc(8.5,-8.4,3.6,0,6.283);inked(C('#e79ab0'),1.8);
  circle(17,-1,1.9,'#ff8aa8');circle(11,-3,2.6,TEAL);circle(11.4,-3.2,1.3,'#eafff9');glowEye(e,11,-3,2.4);
  ctx.fillStyle='#fff';ctx.fillRect(13.2,1.2,2,3.2);ctx.restore();
 },
 bat(e,C,lx,ly){
  const wind=e.state==='wind',lunge=e.state==='lunge',up=(lunge?6:e.state==='rec'||e.low>0?10:24)+Math.sin(T*5+e.wob)*3,flap=Math.sin(T*(lunge?30:e.low>0?9:17)+e.wob),skin=C('#54407f');
  if(wind)dashLine(e,CITYMON.bat.dash*CITYMON.bat.time,15);
  ctx.save();ctx.translate(e.x+(wind?Math.sin(T*50):0),e.y-up);ctx.scale(1.3,1.3);
  for(const o of[-1,1]){ctx.save();ctx.scale(o,1);ctx.rotate(-.15+flap*.55);ctx.beginPath();ctx.moveTo(4,-2);ctx.quadraticCurveTo(15,-17,29,-8);ctx.quadraticCurveTo(25,-3,24,2);ctx.quadraticCurveTo(20,-2,17,4);ctx.quadraticCurveTo(13,-1,9,5);ctx.lineTo(4,3);ctx.closePath();inked(C(wind?'#a03a6a':'#3d2c63'),2);
   ctx.strokeStyle=C('#6b55a0');ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(5,-1);ctx.lineTo(24,-6);ctx.moveTo(5,0);ctx.lineTo(17,2);ctx.stroke();ctx.restore();}
  for(const o of[-1,1]){ctx.beginPath();ctx.moveTo(o*2,-6);ctx.lineTo(o*8,-15);ctx.lineTo(o*8.5,-4);ctx.closePath();inked(skin,2);}
  ctx.beginPath();ctx.arc(0,0,8.5,0,6.283);inked(skin,2.2);oval(-2.5,-3.5,4,2.4,'rgba(255,255,255,.18)');
  if(ly>-.6||wind)for(const o of[-1,1]){circle(o*3.4+lx,-1+ly,2.7,TEAL);circle(o*3.4+lx,-1+ly,1.3,'#eafff9');glowEye(e,o*3.4+lx,-1+ly,2.4);}
  ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-3,3.5);ctx.lineTo(-1.8,7);ctx.lineTo(-.6,3.5);ctx.moveTo(.6,3.5);ctx.lineTo(1.8,7);ctx.lineTo(3,3.5);ctx.fill();ctx.restore();
 },
 golem(e,C,lx,ly){
  const wind=e.state==='wind',thr=wind&&e.move==='throw',smash=wind&&!thr,r=e.r,st=Math.sin((e.wk||0)*1.5),mv=e.mv||0,rock=C(wind?'#b98a78':'#98938a'),dk=C(wind?'#8f6252':'#6e6a63'),lt=C('#bdb8ae'),fa=Math.atan2(ly,lx),down=(e.atkT||0)>0;
  if(smash)redRing(e.x,e.y,CITYMON.golem.reach,1-e.t/e.t0);
  ctx.save();ctx.translate(e.x,e.y);for(const o of[-1,1]){rr(ctx,o*10-7,r*.45-Math.max(0,o*st)*5*mv,14,12,3);inked(dk,2.4);}
  const fist=o=>{const a=fa+o*(smash?1.5:down?.5:.95),up=smash?-26:thr&&o>0?-34:down?6:Math.sin(T*3+o+e.wob)*2,x=Math.cos(a)*(r+8),y=Math.sin(a)*(r+4)+up;
   ctx.lineCap='round';ctx.strokeStyle=OUT;ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(o*r*.7,-r*.3);ctx.lineTo(x,y);ctx.stroke();ctx.strokeStyle=dk;ctx.lineWidth=6.5;ctx.stroke();
   ctx.beginPath();for(const[p,q]of[[-10,-4],[-3,-10],[8,-7],[10,4],[2,9],[-8,6]])ctx.lineTo(x+p,y+q);ctx.closePath();inked(rock,2.4);oval(x-2,y-4,4,2,lt);
   if(thr&&o>0){ctx.beginPath();for(const[p,q]of[[-13,-14],[-4,-24],[9,-21],[14,-10],[4,-2],[-9,-5]])ctx.lineTo(x+p,y+q);ctx.closePath();inked(rock,2.6);oval(x-3,y-17,5,2.6,lt);}};
  for(const o of[-1,1])if(Math.sin(fa+o)<0&&!wind)fist(o);
  ctx.save();ctx.translate(0,-Math.abs(st)*2*mv);
  ctx.strokeStyle=OUT;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(r*.5,-r*.95);ctx.lineTo(r*.8,-r*1.5);ctx.moveTo(-r*.6,-r*.9);ctx.lineTo(-r*.95,-r*1.3);ctx.stroke();ctx.strokeStyle='#b0622e';ctx.lineWidth=2.4;ctx.stroke();
  const body=()=>{ctx.beginPath();for(const[a,b]of[[-.9,-.55],[-.5,-1.05],[.45,-1.1],[.95,-.5],[.85,.5],[.3,.78],[-.5,.72],[-.98,.3]])ctx.lineTo(a*r,b*r);ctx.closePath();};
  body();inked(rock,3);ctx.save();body();ctx.clip();ctx.fillStyle=lt;ctx.beginPath();for(const[a,b]of[[-1,-.5],[-.5,-1.1],[.5,-1.15],[.1,-.62]])ctx.lineTo(a*r,b*r);ctx.fill();ctx.fillStyle=dk;ctx.beginPath();for(const[a,b]of[[1,-.5],[.9,.6],[-.6,.8],[.3,.2]])ctx.lineTo(a*r,b*r);ctx.fill();ctx.fillStyle='rgba(255,214,80,.75)';ctx.fillRect(-r*.8,r*.3,r*1.1,4);ctx.restore();
  // the goo inside shines through the cracks. More of it once the stone skin is gone
  ctx.strokeStyle=C(TEAL);ctx.lineWidth=e.armor>0?2.2:4;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-r*.45,r*.5);ctx.lineTo(-r*.15,r*.1);ctx.lineTo(r*.1,r*.4);ctx.lineTo(r*.4,r*.05);ctx.moveTo(-r*.15,r*.1);ctx.lineTo(-r*.25,-r*.15);if(!(e.armor>0)){ctx.moveTo(r*.4,r*.05);ctx.lineTo(r*.5,-r*.5);ctx.moveTo(r*.1,r*.4);ctx.lineTo(r*.2,r*.7);}ctx.stroke();
  const x=lx*4,y=-r*.55+ly*2;if(ly>-.7){for(const o of[-1,1]){rr(ctx,x+o*6-3.4,y-2.4,6.8,4.8,1.5);inked(C('#c9fff2'),1.6);glowEye(e,x+o*6,y,3);}ctx.strokeStyle=OUT;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-11,y-6);ctx.lineTo(x-1,y-3.6);ctx.moveTo(x+11,y-6);ctx.lineTo(x+1,y-3.6);ctx.stroke();ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(x-6,y+9);ctx.lineTo(x-2,y+7);ctx.lineTo(x+2,y+9);ctx.lineTo(x+6,y+7);ctx.stroke();}
  ctx.restore();for(const o of[-1,1])if(Math.sin(fa+o)>=0||wind)fist(o);ctx.restore();if(wind)bang(e.x,e.y-r-36);
 },
};

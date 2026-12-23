/* ================================================================
   RATTLEBONES: somebody's Halloween decoration. It still has the price tag on.
   Knock it down and it falls apart into a pile of bones. That's not the end!
   Hit the pile ONE more time and it's gone. Leave it alone and it rattles,
   puts itself back together and gets up again.
   So the question is: finish it now, or deal with its friends first?
   Its health and speed are in ETYPES (1-tune.js). Where they live is in packs.js.
   ================================================================ */
const BONES={
 lie:5.5,              // seconds the pile lies there before it gets up
 rattle:1.7,           // it rattles for the last bit of that: the warning
 rise:.55,             // seconds to put itself together. A hit still finishes it
 back:.6,              // it gets up with this much of its health
 grace:.22,            // the swing (or burst of shots) that knocked it down can't finish it too
 reach:66, wide:.75,   // its club: how far, and how far around to each side
};
const inBones=e=>e.state==='pile'||e.state==='rise';

// beat() asks this first. True means: not beaten yet, it only fell apart
function fallsApart(e){
 if(e.type!=='bones')return false;
 if(inBones(e)){if(T-e.fellT<BONES.grace)return true;e.loose=true;return false;}   // the second time counts. Only the skull goes flying
 e.state='pile';e.t=BONES.lie;e.fellT=T;e.hp=0;e.stun=0;e.vx*=.4;e.vy*=.4;e.hype=0;
 dust(e.x,e.y+10,9,110);for(let i=0;i<7;i++){const a=Math.random()*6.283;parts.push({x:e.x,y:e.y-8,vx:Math.cos(a)*150,vy:Math.sin(a)*90-60,t:.35,col:'#f4ecd8',r:3});}
 stop=Math.max(stop,.05);shake=Math.max(shake,3);return true;
}
// Eli hit the pile. How hard doesn't matter
function hitPile(e,dx,dy,fromBullet){
 if(T-e.fellT<BONES.grace)return;
 const d=Math.hypot(dx,dy)||1;hitFx(e,dx/d,dy/d,20,1,fromBullet);if(!fromBullet)reload(P.swing?P.swing.cost:0);
 dust(e.x,e.y+8,10,140);beat(e,dx/d,dy/d,1);
}
BRAINS.bones=(e,m,dt)=>{
 if(e.state==='chase'){
  if(m.d>BONES.reach-12||!clearLine(e.x,e.y,P.x,P.y))m.step(m.ux,m.uy);
  else if(e.cd<=0&&mayAttack(e)){e.state='wind';e.t=e.t0=windUp(e,m.S.wind);e.dir={x:m.ux,y:m.uy};}
  else m.step(-m.uy*Math.sign(Math.sin(e.wob)),m.ux*Math.sign(Math.sin(e.wob)),.6);
 }else if(e.state==='wind'){
  if(e.t>.2)faceEli(e,m,3*dt);
  if(e.t<=0){
   e.atkT=.3;e.state='rec';e.t=.75;e.cd=.5+Math.random()*.6;dust(e.x+e.dir.x*44,e.y+e.dir.y*40+8,5);
   const off=Math.abs(turn(Math.atan2(e.dir.y,e.dir.x),Math.atan2(m.uy,m.ux)));
   if(m.d<BONES.reach+P.r*.5&&(off<BONES.wide||m.d<e.r+P.r))hurtEli(e.dmg,e);
  }
 }else if(e.state==='pile'){
  if(e.t<BONES.rattle&&Math.random()<dt*9)dust(e.x+(Math.random()-.5)*26,e.y+12,1,30);
  if(e.t<=0){e.state='rise';e.t=BONES.rise;}
 }else if(e.state==='rise'){
  if(e.t<=0){
   e.state='chase';e.hp=Math.round(e.maxHp*BONES.back);e.cd=.6;e.alert=5;e.sqv=(e.sqv||0)-9;
   if(!seenTypes.bonesUp){seenTypes.bonesUp=1;float(P.x,P.y-46,'It got back UP?!','#fff');}
  }
 }
};

/* ---------- how it looks ----------
   Every bone knows two places: where it goes when Rattlebones stands (up), and where it lies in the pile (down).
   Falling apart and getting up is just sliding between the two. */
function drawOneBone(x,y,a,len,col,w){
 const c=Math.cos(a)*len/2,s=Math.sin(a)*len/2,k=w*.62,nx=-Math.sin(a)*k*.8,ny=Math.cos(a)*k*.8;ctx.lineCap='round';
 for(const[g,q]of[[2.2,OUT],[0,col]]){ctx.strokeStyle=ctx.fillStyle=q;ctx.lineWidth=w+g*2-1;ctx.beginPath();ctx.moveTo(x-c,y-s);ctx.lineTo(x+c,y+s);ctx.stroke();
  ctx.beginPath();for(const o of[-1,1])for(const v of[-1,1]){const bx=x+c*o+nx*v,by=y+s*o+ny*v;ctx.moveTo(bx+k+g,by);ctx.arc(bx,by,k+g,0,6.283);}ctx.fill();}
}
function drawBonesSkull(x,y,a,C,lx,ly,eyes,jaw,e){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);
 rr(ctx,-6,5+jaw,12,6.5,2.5);inked(C('#e2d6bb'),2);
 ctx.beginPath();ctx.ellipse(0,-1,12.5,11,0,0,6.283);inked(C('#f8f1de'),2.5);oval(-5,-7,4.2,2.4,'#fff',-.5);
 const X=lx*3.4,Y=ly*2;for(const o of[-1,1]){oval(X+o*4.8,Y,3.7,4.3,'#2a1640');if(eyes)circle(X+o*4.8+lx*1.2,Y+ly*1.2,1.7,eyes);if(eyes&&e)glowEye(e,X+o*4.8,Y,3.4);}
 ctx.fillStyle='#2a1640';ctx.beginPath();ctx.moveTo(X,Y+3.4);ctx.lineTo(X+1.7,Y+6);ctx.lineTo(X-1.7,Y+6);ctx.fill();
 ctx.strokeStyle='#2a1640';ctx.lineWidth=1.2;for(const o of[-3,0,3]){ctx.beginPath();ctx.moveTo(o,7.5+jaw*.6);ctx.lineTo(o,10.5+jaw);ctx.stroke();}
 ctx.restore();
}
function drawBones(e,C,lx,ly){
 if(e.loose){drawBonesSkull(e.x,e.y-8,0,C,lx,ly,'',2);return;}
 const wind=e.state==='wind',atk=e.atkT||0,wk=(e.wk||0)*1.4,mv=e.mv||0,up=e.up||0,A2=Math.atan2(e.dir.y,e.dir.x);
 if(wind){ // where the club comes down
  const p=clamp(1-e.t/e.t0,0,1),slice=r=>{ctx.beginPath();ctx.moveTo(e.x,e.y+4);ctx.arc(e.x,e.y+4,r,A2-BONES.wide,A2+BONES.wide);ctx.closePath();};
  slice(BONES.reach);ctx.fillStyle='rgba(255,60,80,.15)';ctx.fill();slice(BONES.reach*p);ctx.fillStyle='rgba(255,60,80,.25)';ctx.fill();
  slice(BONES.reach);ctx.strokeStyle='rgba(255,60,80,.85)';ctx.lineWidth=2.5;ctx.setLineDash([9,7]);ctx.stroke();ctx.setLineDash([]);}
 if(wind||atk>0){lx=e.dir.x;ly=e.dir.y;}
 // q: 0 = standing, 1 = a pile on the ground
 const lying=T-e.fellT,q=e.state==='pile'?Math.min(1,Math.pow(lying/.3,2)):e.state==='rise'?Math.pow(clamp(e.t/BONES.rise,0,1),2):0;
 const rat=e.state==='pile'&&e.t<BONES.rattle?.35+.65*(1-e.t/BONES.rattle):0,shiver=i=>rat?Math.sin(T*55+i*2.3)*1.7*rat:0,jump=i=>rat?Math.abs(Math.sin(T*13+i*1.7))*5*rat:0;
 const bob=-Math.abs(Math.sin(wk))*3*mv+Math.sin(T*3+e.wob)*.7*(1-mv),side=lx<0?-1:1,b='#f4ecd8',bd='#ded1b4';
 const at=(i,x,y,a,px,py,pa)=>[e.x+x+(px-x)*q+shiver(i),e.y+y+(py-y)*q-jump(i),a+(pa-a)*q];
 const bone=(i,x1,y1,x2,y2,px,py,pa,col,w)=>{const[x,y,a]=at(i,(x1+x2)/2,(y1+y2)/2,Math.atan2(y2-y1,x2-x1),px,py,pa);drawOneBone(x,y,a,Math.hypot(x2-x1,y2-y1),C(col),w||4);};
 ctx.save();
 const s1=Math.sin(wk)*5*mv;
 bone(0,-4,3,-6+lx*s1,14-Math.max(0,Math.cos(wk))*4*mv,-17,13,.3,bd);bone(1,4,3,6-lx*s1,14-Math.max(0,-Math.cos(wk))*4*mv,17,11,-.45,bd);
 // the arm without the club
 bone(2,-side*8,-7+bob,-side*(13+mv*2),4+bob+Math.sin(wk)*3*mv,-7,17,3.0,bd,3.6);
 // ribs, spine and bow tie
 {const[x,y,a]=at(3,0,-3+bob,lx*.06,-8,8,-1.5);ctx.save();ctx.translate(x,y);ctx.rotate(a);
  ctx.lineCap='round';for(const[w,col]of[[7.5,OUT],[3.4,C(b)]]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(0,8);for(const[ry,rw]of[[-6,9],[-1,8],[4,6]]){ctx.moveTo(-rw,ry+2.5);ctx.quadraticCurveTo(0,ry-3,rw,ry+2.5);}ctx.moveTo(-4.5,8);ctx.lineTo(4.5,8);ctx.stroke();}
  ctx.save();ctx.translate(0,-9);for(const o of[-1,1]){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(o*7,-3.6);ctx.lineTo(o*7,3.6);ctx.closePath();inked(C('#ff8a3d'),1.6);}circle(0,0,2.1,C('#7a3cc8'));ctx.restore();
  // the price tag
  ctx.save();ctx.translate(-side*7,0);ctx.rotate(.35+Math.sin(T*4+e.wob)*.2+Math.sin(wk)*.3*mv);ctx.strokeStyle=OUT;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,4);ctx.stroke();rr(ctx,-3.5,4,7,9,1.5);inked(C('#ffe36b'),1.4);ctx.fillStyle='#c0392b';ctx.fillRect(-1.8,7,3.6,1.2);ctx.fillRect(-1.8,9.5,3.6,1.2);ctx.restore();ctx.restore();}
 // the skull. Its eyes go out when it falls apart, and come back on when it's about to get up
 const head=()=>{const[x,y,a]=at(5,lx*2,-21+bob-up*2,Math.sin(wk)*.1*mv+lx*.08,5,3,.4);drawBonesSkull(x,y,a,C,lx,ly,q>.3&&!rat?'':wind?'#ff3b4d':'#3df5c8',(wind?3:0)+(rat?Math.abs(Math.sin(T*22))*3*rat:0),e);};
 // the club arm: up and back, then down on the red
 const club=()=>{const hit=clamp(atk/.3,0,1),hx=side*9,hy=-7+bob,ha=wind||atk>0?(atk>0?A2:-1.571+side*(.55-.2*up)):-1.571+side*.55,ex=hx+(atk>0?Math.cos(A2)*12:side*(5+6*up)),ey=hy+(atk>0?Math.sin(A2)*10:6-up*14);
  bone(6,hx,hy,ex,ey,20,16,.5,b,3.6);const len=atk>0?26+hit*8:22;bone(7,ex,ey,ex+Math.cos(ha)*len,ey+Math.sin(ha)*len,7,17,-.12,b,5.2);};
 if(ly<-.3){club();head();}else{head();club();}
 ctx.restore();
 if(wind)bang(e.x,e.y-50);
}

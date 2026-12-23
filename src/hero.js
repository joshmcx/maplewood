/* ================================================================
   HERO ELI: the big drawing of Eli for the big moments: the title screen,
   an upgrade, a new weapon, a new badge.
   The small Eli who runs around is drawEli in 9-art.js. Same boy, same colors (ELI),
   but this one is drawn for a big size: real shoulders, elbows, hands and legs.
   He stands on 0,0 and is about 100 tall. Up is minus.
   ================================================================ */
const HLINE=2;                                                    // how thick his outline is
const lerp2=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
// where an elbow or knee goes, so two bones of length l1 and l2 reach from a to b. side = which way it bends (1 or -1)
function elbow(a,b,l1,l2,side){
 const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,far=d>=l1+l2-.01,m=far?d*l1/(l1+l2):(l1*l1-l2*l2+d*d)/(2*d),h=far?0:Math.sqrt(Math.max(0,l1*l1-m*m));
 return{x:a.x+dx/d*m-dy/d*h*side,y:a.y+dy/d*m+dx/d*h*side};
}
// a path from a over e to b with a soft bend in the middle
function bendPath(a,e,b,soft){const s=soft||.35,p=lerp2(e,a,s),q=lerp2(e,b,s);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(p.x,p.y);ctx.quadraticCurveTo(e.x,e.y,q.x,q.y);ctx.lineTo(b.x,b.y);}
// a closed shape through points: [x,y] is a corner, [cx,cy,x,y] is a curve
function shape(pts){ctx.beginPath();pts.forEach((p,i)=>p.length>2?ctx.quadraticCurveTo(...p):i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();}

// long = how long each half of the arm looks. Shorter when it points at us
function heroArm(s,h,side,long){
 const e=elbow(s,h,long||19,(long||19)*.95,side),L=HLINE*2;ctx.lineCap='round';ctx.lineJoin='round';
 bendPath(s,e,h);ctx.strokeStyle=OUT;ctx.lineWidth=7+L;ctx.stroke();ctx.strokeStyle='#eeb795';ctx.lineWidth=7;ctx.stroke();
 ctx.save();ctx.translate(-.9,-.5);bendPath(s,e,h);ctx.strokeStyle=ELI.skin;ctx.lineWidth=5;ctx.stroke();ctx.restore();
 // the sleeve gets wider toward its end
 const d=Math.hypot(e.x-s.x,e.y-s.y)||1,ux=(e.x-s.x)/d,uy=(e.y-s.y)/d,nx=-uy,ny=ux,l=d*.8,p=(u,v)=>[s.x+ux*u+nx*v,s.y+uy*u+ny*v];
 shape([p(-2,-5.4),p(l,-6.7),[...p(l+1.6,0),...p(l,6.7)],p(-2,5.4),[...p(-7,0),...p(-2,-5.4)]]);inked(ELI.shirt,HLINE);
 ctx.lineWidth=1.1;ctx.strokeStyle=ELI.shirtDark;ctx.beginPath();ctx.moveTo(...p(l-2,-5.6));ctx.quadraticCurveTo(...p(l-.4,0),...p(l-2,5.6));ctx.stroke();
 ctx.lineWidth=1.8;ctx.strokeStyle=ELI.shirtLight;ctx.beginPath();const hi=nx*1+ny*2<0?1:-1;ctx.moveTo(...p(1,3.4*hi));ctx.lineTo(...p(l-4.5,4.2*hi));ctx.stroke();
 return e;
}
// a hand around something that lies along the x axis: four fingers over the top, a thumb across
function heroFist(x,y,ang,flip){
 ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(1,flip?-1:1);
 rr(ctx,-5.8,-6,11.6,10,4);inked(ELI.glove,HLINE);
 for(let i=0;i<4;i++){rr(ctx,-5.7+i*2.85,-1.6,2.85,6.8,1.4);inked(ELI.skin,1.1);}
 ctx.strokeStyle='#55536b';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-3,-3.8);ctx.lineTo(3,-3.8);ctx.stroke();ctx.restore();
}
// an open hand that holds an edge. side = 1 for the hand on the right. part 0 = fingers (behind the thing), 1 = palm and thumb (in front)
function heroHold(x,y,side,part){
 ctx.save();ctx.translate(x,y);ctx.scale(-side,1);
 if(!part)for(let i=0;i<4;i++){ctx.save();ctx.translate(2,-4+i*1.9);ctx.rotate(-.75+i*.16);rr(ctx,0,-1.5,9,3,1.5);inked(ELI.skin,1.2);ctx.restore();}
 else{
  shape([[-4.6,6],[-6.6,-2,-3.4,-5.4],[0,-8,3,-4.6],[4.6,0,3.4,6]]);inked(ELI.glove,HLINE);
  ctx.save();ctx.translate(1.4,-.4);ctx.rotate(-.5);rr(ctx,-1,-2,9.6,4,2);inked(ELI.skin,1.3);rr(ctx,-2,-2.6,4.6,5.2,1.8);inked(ELI.glove,1.1);ctx.restore();
  ctx.strokeStyle='#55536b';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-3.4,2.8);ctx.quadraticCurveTo(-.4,4,2.6,2.8);ctx.stroke();}
 ctx.restore();
}
function heroLeg(hip,foot,side,turnOut){
 const k=elbow(hip,foot,12.2,12,-side);ctx.lineCap='round';ctx.lineJoin='round';
 const an={x:foot.x,y:foot.y-6};bendPath(hip,k,an,.4);ctx.strokeStyle=OUT;ctx.lineWidth=10+HLINE*2;ctx.stroke();ctx.strokeStyle='#3c61a0';ctx.lineWidth=10;ctx.stroke();
 ctx.save();ctx.translate(-1,0);bendPath(hip,k,an,.4);ctx.strokeStyle=ELI.jeans;ctx.lineWidth=7;ctx.stroke();ctx.restore();
 ctx.strokeStyle='#7fa3dc';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(k.x-3,k.y-1);ctx.quadraticCurveTo(k.x,k.y+1,k.x+2.6,k.y-.6);ctx.stroke();       // the knee
 // red high-tops with white toes
 ctx.save();ctx.translate(foot.x,foot.y);ctx.scale(side,1);ctx.rotate(turnOut||0);
 shape([[-5.4,-1.4],[-5.8,-9.4],[0,-11,5.4,-9.4],[5.6,-6.4,9,-5],[12.6,-3.6,12.4,-1.2]]);inked(ELI.scarf,HLINE);
 ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(7,-1.4);ctx.quadraticCurveTo(7,-5,9.4,-4.8);ctx.quadraticCurveTo(12.2,-3.6,11.8,-1.4);ctx.closePath();ctx.fill();
 rr(ctx,-6.4,-2.4,19.4,3.8,1.8);inked('#f7f7fc',1.7);
 ctx.strokeStyle='#fff';ctx.lineWidth=1.3;for(const i of[0,1,2]){ctx.beginPath();ctx.moveTo(1+i*1.7,-9+i*1.6);ctx.lineTo(4.4+i*1.6,-7.6+i*1.3);ctx.stroke();}
 circle(-2,-5.6,1.7,'#fff');rr(ctx,-6.6,-12.6,12.8,4.2,2);inked('#6f97d6',1.7);ctx.restore();                                       // rolled-up jeans
}

/* ---------- his head, with its middle at 0,0 ----------
   lx,ly = where he looks (-1 to 1), mood = 'joy' or 'cool', sway = how far the hair lags behind */
function heroHead(lx,ly,mood,hat,sway){
 const X=lx*2.6,Y=ly*1.6,sw=sway||0;
 for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(s*15.6-lx*1.6,1.6,3.2,4.4,s*.12,0,6.283);inked(ELI.skin,HLINE);ctx.strokeStyle='#dd9a7c';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(s*15.9-lx*1.6,1.8,1.9,s>0?-1.8:1.4,s>0?1.6:4.9);ctx.stroke();}
 // the short hair at the sides goes all around, his face lies on top of it
 const face=()=>{ctx.beginPath();ctx.moveTo(-15.4,-4);ctx.bezierCurveTo(-15.8,7,-10.5,15.8,0,16);ctx.bezierCurveTo(10.5,15.8,15.8,7,15.4,-4);ctx.bezierCurveTo(15.4,-22,-15.4,-22,-15.4,-4);ctx.closePath();};
 face();inked(ELI.skin,HLINE*1.1);
 ctx.save();face();ctx.clip();
 ctx.fillStyle='#f3bd9b';ctx.beginPath();ctx.moveTo(-17,3);ctx.bezierCurveTo(-13,15,-6,14.6,0,14.4);ctx.bezierCurveTo(8,14.4,13,10,17,1);ctx.lineTo(17,20);ctx.lineTo(-17,20);ctx.fill();   // shade under the cheeks
 ctx.fillStyle=ELI.hairShort;for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(s*17-X*.5,-14);ctx.lineTo(s*11.4-X*.5,-12);ctx.quadraticCurveTo(s*12.6-X*.5,-4,s*13.6-X*.4,1.6);ctx.lineTo(s*17,2.4);ctx.fill();}
 ctx.fillStyle='rgba(140,70,60,.25)';ctx.beginPath();ctx.ellipse(X,-10,15,8.6,0,0,6.283);ctx.fill();                              // the shadow of his hair
 ctx.fillStyle='rgba(255,110,110,.33)';for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(X+s*9.4,Y+7,3.4,2.2,0,0,6.283);ctx.fill();}
 for(const[a,b,r]of[[-11,5.2,.62],[-9.2,6.9,.7],[-7.4,5.4,.6],[-5.6,6.9,.66],[-2.4,4.7,.55],[2.2,5,.6],[.2,6,.5],[5.4,6.8,.66],[7.6,5.5,.62],[9.3,7.1,.7],[11,5.3,.6]])circle(X+a,Y+b,r,ELI.freckle);
 ctx.restore();
 // eyes
 const blinkNow=(T*.31+.2)%1<.03;
 for(const s of[-1,1]){const x=X+s*6.3,y=Y-.6;ctx.lineCap='round';
  if(blinkNow){ctx.strokeStyle='#24152e';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(x-3.4,y+.6);ctx.quadraticCurveTo(x,y+2.4,x+3.4,y+.6);ctx.stroke();}
  else{
   ctx.save();ctx.beginPath();ctx.ellipse(x,y,3.9,mood==='cool'?4.1:4.8,0,0,6.283);ctx.fillStyle='#fff';ctx.fill();ctx.clip();
   const ix=x+lx*1.5-s*.35,iy=y+ly*1+.2;oval(ix,iy,3.5,4.3,'#4e6f62');oval(ix,iy+.3,2.9,3.7,ELI.eyes);oval(ix,iy+2.2,2,1.3,'#c3e0cd');oval(ix,iy,1.8,2.2,'#1b1422');
   circle(ix+1.2,iy-1.7,1.25,'#fff');circle(ix-1.2,iy+1.3,.6,'#fff');ctx.fillStyle='rgba(60,35,70,.28)';ctx.fillRect(x-5,y-5.4,10,2.6);ctx.restore();
   ctx.strokeStyle='#24152e';ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(x,y,4,mood==='cool'?4.2:4.9,0,s>0?3.5:3.3,s>0?6.12:5.93);ctx.stroke();}   // lashes
  const up=mood==='cool'?(s>0?-2:0):-2.2,tilt=mood==='cool'?(s>0?-.6:1.1):-.4;                                                                                 // eyebrows
  ctx.strokeStyle=ELI.hairDark;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-s*3.6,y-6+up+tilt*1.2);ctx.quadraticCurveTo(x+s*.6,y-7.8+up,x+s*4.3,y-5.9+up);ctx.stroke();}
 ctx.strokeStyle='#d08a6c';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(X*1.25-1.5,Y+4.6);ctx.quadraticCurveTo(X*1.25+.2,Y+6,X*1.25+1.7,Y+4.5);ctx.stroke();                 // nose
 // the grin
 const m=Y+8.1,mx=X*1.05,g=()=>{ctx.beginPath();if(mood==='joy'){ctx.moveTo(mx-6.3,m-.4);ctx.quadraticCurveTo(mx,m+1.4,mx+6.3,m-.4);ctx.bezierCurveTo(mx+5.8,m+7.4,mx-5.8,m+7.4,mx-6.3,m-.4);}else{ctx.moveTo(mx-5.4,m+.9);ctx.quadraticCurveTo(mx+1,m+2,mx+6.4,m-1.5);ctx.bezierCurveTo(mx+5.6,m+4.4,mx-1.6,m+6.6,mx-5.4,m+.9);}ctx.closePath();};
 g();ctx.fillStyle='#7d2636';ctx.fill();ctx.save();g();ctx.clip();if(mood==='joy')oval(mx,m+6,3.6,2.3,'#ff7f8e');
 ctx.fillStyle='#fff';ctx.beginPath();if(mood==='joy'){ctx.moveTo(mx-7,m-2);ctx.lineTo(mx+7,m-2);ctx.lineTo(mx+5.4,m+1.8);ctx.quadraticCurveTo(mx,m+3.4,mx-5.4,m+1.8);}else ctx.rect(mx-7,m-3,14,9);ctx.fill();
 ctx.strokeStyle='rgba(90,40,60,.28)';ctx.lineWidth=.6;ctx.beginPath();for(const q of[-2.9,0,2.9]){ctx.moveTo(mx+q,m-1);ctx.lineTo(mx+q,m+(mood==='joy'?2.6:5));}ctx.stroke();ctx.restore();
 g();ctx.lineJoin='round';ctx.lineWidth=1.3;ctx.strokeStyle='#4a1a2a';ctx.stroke();
 // messy hair: every tuft goes up to a tip and curls over to the right
 const b=sw,H=[[-16,-3],[-19.4,-9,-20.5+b,-12.6],[-17,-11.6,-15.4,-13.4],[-18,-18.6,-17+b*1.2,-22.4],[-13.4,-19.4,-11,-19.6],[-11.4,-25,-7+b*1.4,-28.6],[-5.4,-24,-3.4,-22.8],[-1.4,-27.6,5+b*1.4,-29.4],[4.6,-25.4,5.8,-23],[9.4,-26,14.6+b*1.3,-25.4],[12,-22.4,12.2,-19.6],[16,-20.4,20+b*1.1,-17],[16.6,-15.6,15.9,-12.6],[19,-11,19.6+b*.7,-7.4],[17,-7.6,16.2,-3.4],
  [14.6,-7.6,13,-10],[12.8,-7.4,9.6+b*.5,-5],[9.8,-8.6,7.4,-11.6],[5.8,-7.4,.6+b*.5,-5.4],[2.2,-9,-.8,-12],[-3.4,-6.8,-9+b*.4,-4.4],[-7.4,-8.4,-9.8,-10.6],[-12,-5.4,-14.4,-2.4],[-14.6,-4,-16,-3]];
 ctx.save();if(hat){ctx.beginPath();ctx.rect(-40,-14,80,60);ctx.clip();}   // a hat presses his hair flat
 shape(H);ctx.fillStyle=ELI.hair;ctx.fill();ctx.lineJoin='round';ctx.lineWidth=1.1;ctx.strokeStyle='#38200f';ctx.stroke();
 ctx.beginPath();H.slice(0,15).forEach((p,i)=>i?ctx.quadraticCurveTo(...p):ctx.moveTo(...p));ctx.lineWidth=HLINE*1.2;ctx.strokeStyle=OUT;ctx.stroke();
 ctx.save();shape(H);ctx.clip();ctx.lineCap='round';
 for(const[w,c,q]of[[3,ELI.hairDark,[[-15,-5,-15,-12,-11,-15],[-6.5,-9,-7,-15,-2,-19],[1.6,-9,2,-16,7,-19],[10.6,-8.6,12,-14,15.5,-14]]],[2.6,ELI.hairLight,[[-12,-7.5,-13,-15,-7.5,-19.5],[-3.6,-9,-3.8,-17,2.4,-22.4],[5.8,-9,6.2,-15,11.6,-19.6]]],[1.2,'#dcb27c',[[-10.2,-11,-10,-16,-6.4,-19],[-1.6,-13,-1,-18,2.6,-21],[7.8,-12.6,8.4,-16,11.4,-18]]]]){ctx.strokeStyle=c;ctx.lineWidth=w;for(const[x0,y0,cx,cy,x1,y1]of q){ctx.beginPath();ctx.moveTo(x0+X*.3,y0);ctx.quadraticCurveTo(cx+b*.6,cy,x1+b,y1);ctx.stroke();}}
 ctx.restore();
 ctx.restore();
 if(hat){ctx.save();ctx.translate(0,-7.6);ctx.scale(1.5,1.5);drawHat(hat,0,0,{x:lx*.4,y:.92},sw*.6);ctx.restore();}
}
// his gray teddy bear. arms = 1 when it cheers
function heroBear(x,y,s,arms,body){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);const c='#a9adbd',d='#8b8fa3',l=HLINE/s*.85;
 if(body){
  for(const o of[-1,1]){ctx.beginPath();ctx.ellipse(o*4.6,-2.4,3.4,2.9,o*.3,0,6.283);inked(c,l);oval(o*4.9,-2.2,1.7,1.5,'#e9dfcc');}
  for(const o of[-1,1]){ctx.lineCap='round';ctx.beginPath();ctx.moveTo(o*4.6,-10);ctx.lineTo(o*(8+arms*.6),-9-arms*7+(1-arms)*4);ctx.strokeStyle=OUT;ctx.lineWidth=4+l*2;ctx.stroke();ctx.strokeStyle=c;ctx.lineWidth=4;ctx.stroke();}
  ctx.beginPath();ctx.ellipse(0,-7,6.2,6.4,0,0,6.283);inked(c,l);oval(0,-6.4,3.7,4,'#d3d0cf');}
 ctx.translate(0,body?-17.6:0);
 for(const o of[-1,1]){ctx.beginPath();ctx.arc(o*6,-5.4,3.3,0,6.283);inked(c,l);circle(o*6,-5.2,1.6,'#e0b9b4');}
 ctx.beginPath();ctx.ellipse(0,0,8,7.2,0,0,6.283);inked(c,l);oval(-2.8,-4,2.8,1.3,'rgba(255,255,255,.4)',-.3);
 oval(0,2.6,3.9,3,'#e9dfcc');oval(0,1.1,1.6,1.1,OUT);ctx.strokeStyle=OUT;ctx.lineWidth=.9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-1.7,3.2);ctx.quadraticCurveTo(-.8,4.4,0,3.2);ctx.quadraticCurveTo(.8,4.4,1.7,3.2);ctx.stroke();
 for(const o of[-1,1]){circle(o*3.7,-1,1.15,OUT);circle(o*3.7+.35,-1.4,.4,'#fff');}
 ctx.restore();
}

/* ---------- all of him ----------
   pose 'hold'  : both arms up, holding the thing that item() draws (its middle at 0,-119)
        'weapon': one arm up with the weapon that item() draws in his hand, the other fist on his hip
        'stand' : the title screen, bat over his shoulder
   o.hop = how high he is off the ground, o.squash = pressed flat after landing */
function drawHero(pose,o){
 const t=T,hop=o.hop||0,sq=o.squash||0,air=clamp(hop/8,0,1),br=Math.sin(t*2.6)*.5,joy=pose!=='stand',hat=P.hats.on;
 ctx.save();ctx.translate(0,-hop);ctx.scale(1+sq*.5,1-sq);
 const lean=pose==='weapon'?-.05:0,W1=Math.sin(t*2.1);
 const sL={x:-12.4,y:-53+br*.5},sR={x:12.4,y:-53+br*.5},up=pose==='hold';
 const hL=up?{x:-24.5,y:-88+br}:{x:-13.5,y:-32},hR=up?{x:24.5,y:-88+br}:pose==='weapon'?{x:27,y:-84+br}:{x:26,y:-43+br*.6};
 // the ends of the scarf stream out behind him
 for(const[n,w,len,dy]of[[0,6,25,5],[1,7,31,0]]){const x0=8,y0=-55+dy*.4,wv=i=>Math.sin(t*4-i*1.5+n)*(1+i*1.3),P0=[0,1,2,3].map(i=>[x0+len*i/3,y0+dy*i/2.4+(up?6:3)*i/2-(i*i)*.5+wv(i)]);
  const e=P0[3],side=v=>{ctx.bezierCurveTo(P0[1][0],P0[1][1]+v,P0[2][0],P0[2][1]+v,e[0],e[1]+v*1.25);};
  ctx.beginPath();ctx.moveTo(P0[0][0],P0[0][1]-w/2);side(-w/2);ctx.lineTo(e[0]-2.4,e[1]+.4);ctx.lineTo(e[0]+.6,e[1]+w*.62);ctx.bezierCurveTo(P0[2][0],P0[2][1]+w/2,P0[1][0],P0[1][1]+w/2,P0[0][0],P0[0][1]+w/2);ctx.closePath();inked(n?ELI.scarf:ELI.scarfDark,HLINE);}
 // backpack, and the bear in it when he isn't cheering next to him
 if(!joy)heroBear(-20,-66,.95,0,false);
 rr(ctx,-17,-56,34,31,9);inked('#237a57',HLINE);rr(ctx,-15.4,-54,6,25,3);ctx.fillStyle='#2b9a6e';ctx.fill();
 if(pose==='stand')o.item(hR);                                       // the bat goes behind his head
 // legs
 const st=pose==='weapon'?11.5:9.6;heroLeg({x:-5.4,y:-27},{x:-st-air*2,y:-air*3},-1,air*.35);heroLeg({x:5.4,y:-27},{x:st+air*1.5,y:-air*7},1,air*.5);
 ctx.save();ctx.translate(0,-27);ctx.rotate(lean);ctx.translate(0,27);
 // raised arms go behind his head, but in front of the backpack
 if(up)for(const s of[-1,1])heroArm(s<0?sL:sR,s<0?hL:hR,s<0?-1:1,20.5);
 if(pose==='weapon')heroArm(sR,hR,1);
 // T-shirt
 const shirt=()=>shape([[-7,-57.4],[-12.6,-57,-15.4,-52.6],[-13.4,-46,-11.6,-42],[-10.6,-34,-11.4,-25.4],[0,-22.4,11.4,-25.4],[10.6,-34,11.6,-42],[13.4,-46,15.4,-52.6],[12.6,-57,7,-57.4]]);
 shirt();inked(ELI.shirt,HLINE*1.1);ctx.save();shirt();ctx.clip();
 ctx.fillStyle=ELI.shirtDark;ctx.beginPath();ctx.moveTo(15,-58);ctx.quadraticCurveTo(5,-40,8,-22);ctx.lineTo(18,-20);ctx.lineTo(18,-58);ctx.fill();oval(0,-55,12,5.4,ELI.shirtDark);
 ctx.strokeStyle=ELI.shirtDark;ctx.lineWidth=1.3;ctx.lineCap='round';for(const[a,b,c,d]of[[-10.6,-30,-5,-28.4],[-10.8,-34,-7,-33.4],[-12,-27,12,-27]]){ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo((a+c)/2,Math.max(b,d)+1.4,c,d);ctx.stroke();}
 ctx.restore();
 shape([[3.6,-49.6],[-5.6,-38.6],[-1,-38.2],[-3.4,-28.8],[6,-40.8],[1.2,-41.2]]);ctx.lineJoin='round';ctx.lineWidth=1.6;ctx.strokeStyle='#1d5f8f';ctx.stroke();ctx.fillStyle=ELI.print;ctx.fill();shape([[2.4,-47.4],[-3.2,-40],[-1.6,-40]]);ctx.fillStyle='#a9e6ff';ctx.fill();
 // the straps of his backpack
 for(const s of[-1,1]){ctx.lineCap='butt';ctx.beginPath();ctx.moveTo(s*9.4,-57);ctx.quadraticCurveTo(s*9.8,-44,s*12.4,-36);ctx.strokeStyle=OUT;ctx.lineWidth=6.2;ctx.stroke();ctx.strokeStyle='#2b9a6e';ctx.lineWidth=3.4;ctx.stroke();rr(ctx,s*10-2.5,-46.6,5,2.6,.8);inked(GOLD,1);}
 // sleeves lie over the straps, so his shoulders look like shoulders
 if(!up)heroArm(sL,hL,1);
 if(pose==='stand')heroArm(sR,hR,1,12.5);
 if(!up){ctx.save();ctx.translate(hL.x+1,hL.y);ctx.rotate(.5);rr(ctx,-4.4,-5,9.4,9,4);inked(ELI.glove,HLINE);for(let i=0;i<3;i++){rr(ctx,1.6,-4+i*2.6,4.4,2.6,1.3);inked(ELI.skin,1);}ctx.restore();}
 // scarf around the neck
 shape([[-11.4,-58.6],[-12.6,-53.6,-6,-51.6],[0,-49.8,6,-51.6],[12.6,-53.6,11.4,-58.6],[0,-62,-11.4,-58.6]]);inked(ELI.scarf,HLINE);
 ctx.strokeStyle=ELI.scarfDark;ctx.lineWidth=1.6;ctx.lineCap='round';for(const[a,b,c,d,e,f]of[[-10,-56.6,-2,-52.6,7,-54],[-7,-58,1,-55.6,9.6,-57.2]]){ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo(c,d,e,f);ctx.stroke();}
 ctx.beginPath();ctx.ellipse(8.4,-54.2,3.9,3.4,.3,0,6.283);inked(ELI.scarf,HLINE*.9);
 // head
 ctx.save();ctx.translate(0,-73+br*.8);ctx.rotate(pose==='weapon'?.06:pose==='hold'?W1*.02:-.05);heroHead(pose==='weapon'?.45:pose==='stand'?.25:0,joy?-.35:.05,joy?'joy':'cool',hat,Math.sin(t*2.3)*.5-hop*.05);ctx.restore();
 // what he's holding
 if(up){for(const s of[-1,1])heroHold(s*24.5,-91+br,s,0);ctx.save();ctx.translate(0,-119+br);o.item();ctx.restore();for(const s of[-1,1])heroHold(s*24.5,-91+br,s,1);}
 if(pose==='weapon'){o.item(hR);}
 ctx.restore();
 if(pose==='stand')heroFist(hR.x,hR.y,-1.2,false);
 ctx.restore();
}

/* ---------- the shiny things he holds up, about 32 in each direction, middle at 0,0 ---------- */
function prizePath(kind,s){
 ctx.beginPath();
 if(kind==='st'){for(const[i,[x,y]]of[[7,-27],[-17,4],[-3.5,4],[-9,26],[17,-7],[3.5,-7]].entries())i?ctx.lineTo(x*s,y*s):ctx.moveTo(x*s,y*s);ctx.closePath();}
 else if(kind==='hp'){ctx.moveTo(0,23*s);ctx.bezierCurveTo(-34*s,2*s,-25*s,-25*s,-11*s,-22*s);ctx.bezierCurveTo(-4*s,-21*s,-1*s,-16*s,0,-12*s);ctx.bezierCurveTo(1*s,-16*s,4*s,-21*s,11*s,-22*s);ctx.bezierCurveTo(25*s,-25*s,34*s,2*s,0,23*s);ctx.closePath();}
 else{ // a fat star with soft points
  const p=i=>{const a=-1.571+i*.6283,r=(i%2?13.6:27)*s;return[Math.cos(a)*r,Math.sin(a)*r];};
  for(let i=0;i<10;i++){const a=p(i),b=p(i+1),c=p(i+9),k=i%2?.12:.2,q=lerp2({x:a[0],y:a[1]},{x:c[0],y:c[1]},k),r=lerp2({x:a[0],y:a[1]},{x:b[0],y:b[1]},k);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y);ctx.quadraticCurveTo(a[0],a[1],r.x,r.y);}ctx.closePath();}
}
function drawPrize(kind,col){
 const S=kind==='pw'?1.28:kind==='hp'?1.22:1.12;ctx.save();ctx.scale(S,S);
 ctx.lineJoin='round';prizePath(kind,1);ctx.lineWidth=HLINE*2.6;ctx.strokeStyle=OUT;ctx.stroke();ctx.fillStyle=darker(col,.22);ctx.fill();   // the dark lower edge
 ctx.save();prizePath(kind,1);ctx.clip();ctx.translate(-.8,-2.6);prizePath(kind,.98);ctx.fillStyle=col;ctx.fill();
 ctx.translate(-.6,-1);prizePath(kind,.7);ctx.fillStyle=lighter(col,.28);ctx.fill();ctx.translate(-1,-1);prizePath(kind,.4);ctx.fillStyle=lighter(col,.6);ctx.fill();
 ctx.restore();
 // a shine that slides over it
 ctx.save();prizePath(kind,1);ctx.clip();const q=(T*.55)%1.6*70-45;ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.moveTo(q,-30);ctx.lineTo(q+8,-30);ctx.lineTo(q-14,30);ctx.lineTo(q-22,30);ctx.closePath();ctx.fill();ctx.restore();ctx.restore();
}

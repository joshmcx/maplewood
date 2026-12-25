/* ================================================================
   GLOOM-EYED MONSTERS: rare, strong versions of the normal ones.
   Any monster can be one. You can tell by its glowing eyes, even far away in the dark.
   It's bigger, a few levels stronger, and it has a trick the normal ones don't know:
     GLOOM DASH   Its eyes flare, a red lane shows on the ground, and then it shoots down that lane.
     Spitters     throw three balls of goo at once.
     Mowbeasts    turn around and charge a second time.
   It pays a LOT of goo. Fight it, or sneak past?
   Which monsters have glowing eyes changes once every game day. Resting or loading the game
   doesn't change it, and one that Eli beat stays an ordinary monster until the next day.
   ================================================================ */
const RARE={
 chance:.045,            // about 1 in 22 monsters
 fromLevel:2,            // none on the very first streets
 hp:{sham:7,crit:16,spit:10,armor:3.5,mow:3.7,jelly:6.5,bones:6},   // which kinds can be one, and how many times the health of a normal one of that level
 levels:3,               // this many levels above the others here
 power:1.25, speed:1.12, size:1.28, goo:7,   // times what a normal one of that level has
 day:540,                // seconds of playing until other monsters get the eyes
 dash:{from:300,near:105,wind:.7,lock:.16,far:250,time:.34,rest:.95,every:[3.4,5.2],power:1.15},   // from, near = how far away Eli is when it dashes. lock = it stops turning this long before it goes
 eye:'#ffe14a', halo:'#ff4a1c', smoke:['#2b0b47','#a63dff'],   // burning eyes, and the dark smoke with purple light around it
};
const rareDay=()=>Math.floor(SAVE.time/RARE.day),rareAt=e=>Math.round(e.hx0??e.hx)+','+Math.round(e.hy0??e.hy);
const rareName=e=>'Gloom-Eyed '+ETYPES[e.type].name;
// always the same number from 0 to 1 for the same spot on the same day
function rareLuck(e){
 if(!SAVE.flags.rareSeed)SAVE.flags.rareSeed=1+Math.floor(Math.random()*1e6);
 let h=2166136261;for(const c of SAVE.flags.rareSeed+'/'+rareDay()+'/'+rareAt(e)){h=Math.imul(h^c.charCodeAt(0),16777619);}
 h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;return(h>>>0)/4294967296;
}
function pickRares(){
 const done=SAVE.flags.rareDone,gone=done&&done.day===rareDay()?done.at:[],groups=new Set();
 for(const e of enemies){
  if(e.champ||e.minion||!RARE.hp[e.type]||e.level<RARE.fromLevel||rareLuck(e)>=RARE.chance||gone.includes(rareAt(e)))continue;
  if(e.group!==undefined){if(groups.has(e.group))continue;groups.add(e.group);}   // one in a group is plenty
  makeRare(e);
 }
}
function makeRare(e){
 const S=ETYPES[e.type];e.rare=true;e.level+=RARE.levels;const up=e.level-1;
 e.hp=e.maxHp=Math.round(S.hp*(1+TUNE.monsterHealthPerLevel*up)*RARE.hp[e.type]);e.dmg=S.dmg*(1+TUNE.monsterPowerPerLevel*up)*RARE.power;
 e.goo=S.goo*(1+TUNE.monsterGooPerLevel*up)*RARE.goo;if(inCity(e))cityRare(e);e.r=Math.round(S.r*RARE.size);e.stats={...S,spd:S.spd*RARE.speed};e.dashT=.5;
 return e;
}
function rareBeaten(e){
 const day=rareDay(),f=SAVE.flags;if(!f.rareDone||f.rareDone.day!==day)f.rareDone={day,at:[]};
 f.rareDone.at.push(rareAt(e));gooBurst(e.x,e.y);felled(0,rareName(e));saveGame();
}

/* ---------- the gloom dash ----------
   returns true while it's busy with it */
ATTACKING.rwind=ATTACKING.rdash=1;
const dashes=e=>e.rare&&e.type!=='mow'&&e.type!=='spit';
function updRare(e,m,dt){
 if(!e.rare)return false;
 const D=RARE.dash;e.dashT-=dt;
 if(!e.spotted&&m.d<330&&e.state!=='idle'){e.spotted=true;if(!seenTypes.rare){seenTypes.rare=1;float(P.x,P.y-62,'Why are its eyes GLOWING?!','#fff',1.6);}}
 if(!dashes(e))return false;
 if(e.state==='chase'){
  if(e.dashT>0||m.d>D.from||m.d<D.near||!clearLine(e.x,e.y,P.x,P.y)||!mayAttack(e))return false;
  e.state='rwind';e.t=e.t0=windUp(e,D.wind);e.dir={x:m.ux,y:m.uy};e.sqv=(e.sqv||0)+9;e.hitP=false;return true;
 }
 if(e.state==='rwind'){
  if(e.t>D.lock)faceEli(e,m,4*dt);
  if(e.t<=0){e.state='rdash';e.t=D.time;e.sqv=(e.sqv||0)-10;dust(e.x,e.y+10,8,90);}
  return true;
 }
 if(e.state==='rdash'){
  const v=D.far/D.time;e.x+=e.dir.x*v*dt;e.y+=e.dir.y*v*dt;
  parts.push({x:e.x,y:e.y-6,vx:0,vy:0,t:.22,col:RARE.eye,r:3,spark:true});
  if(!e.hitP&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r*.6){e.hitP=true;hurtEli(e.dmg*D.power,e);}
  if(e.t<=0||blocked(e.x+e.dir.x*e.r,e.y+e.dir.y*e.r)){e.state='rec';e.t=D.rest;e.cd=Math.max(e.cd,D.rest+.3);e.dashT=D.every[0]+Math.random()*(D.every[1]-D.every[0]);dust(e.x,e.y+10,6,80);}
  return true;
 }
 return false;
}
// a spitter with the eyes: two more balls, one on each side of the first
function rareLobs(e,x,y){
 if(!e.rare)return;const dx=x-e.x,dy=y-e.y,d=Math.hypot(dx,dy)||1;
 for(const s of[-1,1])lobs.push({x0:e.x,y0:e.y-14,x:x-dy/d*84*s,y:y+dx/d*84*s,t:0,dur:1+.12*s,dmg:e.dmg});
}

/* ---------- how it looks ---------- */
// the lane on the ground. As wide as the monster, and exactly as long as the dash
function drawRareFloor(e){
 if(e.state!=='rwind')return;
 const p=clamp(1-e.t/e.t0,0,1),w=e.r+4,L=RARE.dash.far+e.r;ctx.save();ctx.translate(e.x,e.y+4);ctx.rotate(Math.atan2(e.dir.y,e.dir.x));
 rr(ctx,0,-w,L,w*2,w);ctx.fillStyle=`rgba(255,60,80,${.1+p*.12})`;ctx.fill();ctx.strokeStyle='rgba(255,60,80,.85)';ctx.lineWidth=3;ctx.setLineDash([12,9]);ctx.lineDashOffset=-T*90;ctx.stroke();ctx.setLineDash([]);
 rr(ctx,0,-w,Math.max(w*2,L*p),w*2,w);ctx.fillStyle='rgba(255,60,80,.24)';ctx.fill();ctx.restore();
}
// a soft round glow. glowAt() in 9-art.js leaves out glows that are big for the screen, which on a phone was all of these. There are only ever a few, so they're cheap
function gloomGlow(x,y,r,col,a){
 if(!GFX.glow[col])glowAt(0,0,0,col,1);const s=GFX.glow[col];if(!s)return;
 const pa=ctx.globalAlpha;ctx.globalAlpha=pa*a;ctx.globalCompositeOperation='lighter';ctx.drawImage(s,x-r,y-r,r*2,r*2);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=pa;
}
// dark smoke with a purple light in it, all around the monster. It shows which one it is, even from behind
function drawRareAura(e){
 if(!e.rare||e.gone||e.dead)return;
 const hot=e.state==='rwind'||e.state==='wind',R=e.r*1.15+6,y0=e.y-e.r*.35-(e.lift||0),beat=.85+.15*Math.sin(T*4+e.wob);
 gloomGlow(e.x,y0,R*2.5,RARE.smoke[1],(hot?1:.8)*beat);
 for(let i=0;i<9;i++){ // puffs that climb up its sides and fade
  const q=(T*.55+i*.111+e.wob)%1,side=i%2?1:-1,x=e.x+side*R*(1.02-.5*q)+Math.sin(T*3+i*2.1)*3,y=e.y+e.r*.75-q*e.r*3.1-(e.lift||0),r=(R*.42)*(1-q*.6);
  ctx.globalAlpha=.75*Math.min(1,q*5)*(1-q);circle(x,y,r+2.2,RARE.smoke[1]);ctx.globalAlpha=.95*Math.min(1,q*5)*(1-q*.8);circle(x,y,r,RARE.smoke[0]);
 }
 ctx.globalAlpha=1;
}
// one burning eye: a hot core, a red glow and a flame that licks upward
function drawFireEye(x,y,r,k,seed){
 gloomGlow(x,y,r*5*k,RARE.halo,.6);
 const h=r*(3+Math.sin(T*13+seed)*.6+Math.sin(T*7.3+seed*2)*.5)*k,w=r*1.05*Math.min(1.25,k),lean=Math.sin(T*5+seed)*r*.6;
 for(const[s,col]of[[1,RARE.halo],[.62,RARE.eye]]){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x-w*s,y);ctx.quadraticCurveTo(x-w*s,y-h*.45*s,x+lean*s,y-h*s);ctx.quadraticCurveTo(x+w*s,y-h*.45*s,x+w*s,y);ctx.closePath();ctx.fill();}
 circle(x,y,r*1.12*Math.min(1.2,k),RARE.halo);circle(x,y,r*.92*Math.min(1.2,k),RARE.eye);circle(x,y,r*.5,'#fff');
}
// the drawing code in 9-art.js, monsters.js and bones.js calls this for every eye it draws
let glows=[];
function glowEye(e,x,y,r){
 if(!e.rare||e.gone||e.dead)return;
 r=Math.max(r,3.6);const hot=e.state==='rwind'||e.state==='wind',k=(hot?1.45:1)*(1+Math.sin(T*5+e.wob)*.08),seed=e.wob+x-e.x;
 drawFireEye(x,y,r,k,seed);
 const m=ctx.getTransform();glows.push({x:(m.a*x+m.c*y+m.e)/DPR,y:(m.b*x+m.d*y+m.f)/DPR,r:r*Math.hypot(m.a,m.b)/DPR,k,seed});
}
// once more on top of the dark, so the eyes are the first thing Eli sees at night
function drawRareGlow(){
 const d=darkness();
 if(d>.02)for(const g of glows){ctx.globalAlpha=Math.min(1,d*1.4);drawFireEye(g.x,g.y,g.r*1.1,g.k,g.seed);}
 ctx.globalAlpha=1;glows=[];
}

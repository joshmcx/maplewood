/* ================================================================
   TA-DA! Eli holds up what he just got, with light rays, sparkles and a pop.
   Used for campfire upgrades, new weapons and new badges.
   It also tells Eli when he has enough goo for an upgrade.
   ================================================================ */
const TADA={
 upgrade:{time:2.2,skip:.45},    // seconds on screen, and how soon a tap closes it
 weapon: {time:7,  skip:1.1},    // longer, so there's time to read what it does. A tap in the middle of a fight shouldn't close it right away
 badge:  {time:7,  skip:1.1},
};
const tadaCv=$('tada'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let tada=null,tadaNext=null;
// o: kind, col, top (small line), name (big line), text, item(g) draws what he holds with its middle at 0,0. wait = seconds before it starts
function showTada(o){tada={...o,...TADA[o.kind],t:0,bits:[],from:phase};if(phase==='play'){phase='tada';show(null);joy=null;}tadaCv.classList.add('on');}
function tadaSoon(o){tadaNext=o;}          // for things found while playing: starts when this frame is done
function endTada(){
 if(!tada)return;const back=tada.from;tada=null;tadaCv.classList.remove('on');
 if(back==='play'){phase='play';show(null);P.iT=Math.max(P.iT,.8);for(const k in hold)hold[k]=false;for(const k in act)act[k]=false;}
}
const tapTada=()=>{if(tada&&tada.t>tada.skip)endTada();};
tadaCv.addEventListener('click',tapTada);
addEventListener('keydown',e=>{if(!tada)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)tapTada();},true);

const tadaWeapon=(kind,k)=>{
 const M=MELEE[k],W0=M||RANGED[k],times=M?Math.round(M.dmg/MELEE.broom.dmg*2)/2:0;
 return {kind:'weapon',col:M?GOLD:W0.col,top:'New weapon!',name:W0.name,text:W0.job.replace(/\.$/,'')+'.'+(times>=1.5?` Hits ${times===2?'twice':times+' times'} as hard as the broom.`:M?'':' Hitting monsters up close reloads it.'),
  pose:'weapon',item:h=>{if(M)drawMelee(k,h.x,h.y,HOLD,0,62/M.len);else{ctx.save();ctx.translate(h.x,h.y);ctx.rotate(HOLD);ctx.scale(2.5,-2.5);ctx.translate(-2.5,-6);drawRanged(k,0,0,{x:1,y:0});ctx.restore();}heroFist(h.x,h.y,M?HOLD:HOLD+1.571,!!M);}};
};
const tadaBadge=id=>({kind:'badge',col:BADGES[id].col,top:'New badge!',name:BADGES[id].name,text:BADGES[id].good+'. Change badges at a campfire.',item:()=>drawBadge(ctx,id,0,-4,29)});
const HOLD=-1.95;                                                    // which way he points a new weapon: up, and over his head
const UPLOOK={hp:'#ff4d6d',st:'#3ddc84',pw:'#ffc62e'};                  // the colors of the heart, the bolt and the star
function tadaUpgrade(k,was){
 const now={hp:P.maxHp,st:P.maxSt,pw:Math.round(eliPower()*100)}[k],word={hp:'Health',st:'Stamina',pw:'Damage'}[k],pc=k==='pw'?'%':'';
 return {kind:'upgrade',col:UPLOOK[k],top:'Level '+eliLevel()+'!',name:{hp:'More Health',st:'More Stamina',pw:'More Power'}[k],text:`${word} went from ${was}${pc} to ${now}${pc}`,pose:k==='st'?'weapon':'hold',
  item:h=>{if(!h)return drawPrize(k,UPLOOK[k]);ctx.save();ctx.translate(h.x-5,h.y-25);ctx.rotate(-.45);drawPrize(k,UPLOOK[k]);ctx.restore();heroFist(h.x,h.y,HOLD,true);}};
}

const popIn=(t,at,len)=>{const q=clamp((t-at)/len,0,1)-1;return t<at?0:1+2.7*q*q*q+1.7*q*q;};   // grows a bit too far, then settles
function drawTada(dt){
 if(tada.t===0||tadaCv.width!==W*DPR||tadaCv.height!==H*DPR){tadaCv.width=W*DPR;tadaCv.height=H*DPR;}
 const o=tada,first=o.t===0;o.t+=dt;if(o.t>o.time){endTada();return;}
 const t=o.t,side=W>H*1.3,game=ctx,g=tadaCv.getContext('2d'),HIT=.16;                   // HIT: when the lightning lands
 // k = how big Eli is. He's 100 tall, and what he holds comes to 154
 const gun=o.pose==='weapon',k=side?Math.min(H*.86/156,W*.42/110):Math.min(W/112,H*.53/156),x=side?W*.28:W/2,y=side?H*.93:H*.585,ix=x+(gun?9*k:0),iy=y-(gun?110:119)*k,big=Math.hypot(W,H);
 ctx=g;g.setTransform(DPR,0,0,DPR,0,0);
 const bg=g.createRadialGradient(ix,iy,10,ix,iy,big*.75);bg.addColorStop(0,mixCol(o.col,'#2a1250',.55));bg.addColorStop(.45,'#2a1250');bg.addColorStop(1,'#12081f');g.fillStyle=bg;g.fillRect(0,0,W,H);
 if(t>HIT){ // light rays
  const open=Math.min(1,(t-HIT)*4);g.save();g.translate(ix,iy);g.rotate(calm?0:t*.35);
  for(let i=0;i<14;i++){const a=i/14*6.283,w=(i%2?.1:.17)*open;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a-w)*big,Math.sin(a-w)*big);g.lineTo(Math.cos(a+w)*big,Math.sin(a+w)*big);g.closePath();g.fillStyle=i%2?o.col:'#fff4c4';g.globalAlpha=i%2?.3:.2;g.fill();}
  g.restore();
  for(const n of[0,.16]){const q=(t-HIT-n)/.6;if(q>0&&q<1){g.globalAlpha=1-q;g.lineWidth=(1-q)*16+2;g.strokeStyle=n?o.col:'#fff';g.beginPath();g.arc(ix,iy,q*big*.5,0,6.283);g.stroke();}}
  g.globalAlpha=1;
 }
 // the sparkles: a big burst when it lands, then a few more all the time
 const add=(n,speed)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,s=speed*(.35+Math.random());o.bits.push({x:ix,y:iy,vx:Math.cos(a)*s,vy:Math.sin(a)*s-speed*.25,r:(4+Math.random()*8)*Math.max(1,k/2.2),t:.7+Math.random()*.9,rot:Math.random()*6,col:[o.col,GOLD,'#fff',LIME,'#ff9ad1'][i%5]});}};
 if(!o.burst&&t>HIT){o.burst=true;add(calm?18:56,H*.95);}
 if(o.burst&&Math.random()<dt*14)o.bits.push({x:ix+(Math.random()-.5)*k*80,y:iy+(Math.random()-.5)*k*56,vx:0,vy:-14,r:5+Math.random()*7,t:.6,rot:0,col:'#fff'});
 for(const b of o.bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=Math.exp(-2.2*dt);b.vy=b.vy*Math.exp(-2.2*dt)+(b.vx?170*dt:0);b.t-=dt;b.rot+=dt*4;if(b.t>0){g.globalAlpha=Math.min(1,b.t*3);star(b.x,b.y,b.r*(.75+.25*Math.sin(b.t*22)),b.col,b.rot);}}
 o.bits=o.bits.filter(b=>b.t>0);g.globalAlpha=1;
 // Eli. He crouches, jumps when it lands and comes down with a squash. His bear cheers next to him
 const q=t-HIT,jump=q>0&&q<.42?Math.sin(q/.42*Math.PI)*11:0,squash=q<0?.1*clamp(t/HIT,0,1):q>.42?.13*Math.exp(-(q-.42)*7)*Math.cos((q-.42)*17):0,pop=popIn(t,HIT,.38);
 g.save();g.translate(x,y);g.scale(k,k);
 oval(0,1,24-jump*.5,4.6-jump*.1,'rgba(10,0,25,.42)');
 if(pop>0)glowAt((ix-x)/k,(iy-y)/k-jump,58,o.col,.7,true);
 {const bj=q>.12&&q<.5?Math.sin((q-.12)/.38*Math.PI)*8:calm?0:Math.max(0,Math.sin(t*6))*1.6;oval(36,1,9,2.4,'rgba(10,0,25,.4)');heroBear(36,-bj,1.05,q>0?.75+.25*Math.sin(t*9):0,true);}
 drawHero(o.pose||'hold',{hop:jump,squash,item:h=>{if(pop<=0){if(h)heroFist(h.x,h.y,HOLD,true);return;}const c=h||{x:0,y:0};g.save();g.translate(c.x,c.y);g.scale(pop,pop);g.rotate(h?0:Math.sin(t*2.6)*.05);g.translate(-c.x,-c.y);o.item(h);g.restore();}});
 g.restore();
 // the words
 const cx=side?W*.72:W/2,cw=side?W*.5:W-36,cy=side?H*.36:H*.665,z=clamp(side?H/420:W/400,.85,1.7);
 const word=(txt,yy,size,col,p)=>{if(p<=0)return;g.save();g.translate(cx,yy);g.scale(p,p);g.font=`${size}px 'Luckiest Guy',Impact,sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=size*.22;g.strokeStyle=OUT;g.strokeText(txt,0,0,cw);g.fillStyle=col;g.fillText(txt,0,0,cw);g.restore();};
 const upg=o.kind==='upgrade';
 word(o.top,cy,(upg?54:27)*z,upg?GOLD:'#fff',popIn(t,HIT+.08,.35));
 word(o.name,cy+42*z,(upg?28:44)*z,upg?'#fff':GOLD,popIn(t,HIT+.22,.35));
 if(t>HIT+.4){g.globalAlpha=Math.min(1,(t-HIT-.4)*4);g.font=`800 ${17*z}px Nunito,sans-serif`;g.textAlign='center';g.fillStyle='#fff';let line='',yy=cy+72*z;
  for(const w of o.text.split(' ')){if(line&&g.measureText(line+w).width>Math.min(cw,430*z)){g.fillText(line,cx,yy);line='';yy+=23*z;}line+=w+' ';}
  g.fillText(line,cx,yy);
  if(!upg&&t>o.skip){g.globalAlpha=.65+.35*Math.sin(t*5);g.font=`800 ${15*z}px Nunito,sans-serif`;g.fillStyle=GOLD;g.fillText(isTouch?'Tap to keep going':'Press any key',cx,yy+36*z);}g.globalAlpha=1;}
 // SHAZAM: lightning comes down, then one soft flash
 if(t<HIT+.12){const end=iy;g.lineJoin='miter';g.beginPath();g.moveTo(ix+W*.1,-10);for(let i=1;i<6;i++)g.lineTo(ix+(i%2?-1:1)*k*(9-i),end*i/6*Math.min(1,t/HIT+.2));g.lineTo(ix,end*Math.min(1,t/HIT+.2));
  for(const[w,c]of[[k*6,o.col],[k*2.6,'#fff']]){g.lineWidth=w;g.strokeStyle=c;g.stroke();}}
 if(!calm&&t>HIT&&t<HIT+.4){g.globalAlpha=.8*(1-(t-HIT)/.4);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalAlpha=1;}
 ctx=game;
}

/* ---------- weapon chests are glued shut, and only goo opens them ---------- */
// what each one costs is in TUNE.weaponCost. Goo chests are free and open by themselves
for(const ch of CHESTS){
 ch.cost=TUNE.weaponCost[ch.melee||ch.ranged]||0;if(!ch.cost)continue;
 const shut=()=>!SAVE.chests[ch.id];
 thing({x:ch.x,y:ch.y+6,r:62,up:62,verb:'Open: '+ch.cost+' goo',when:shut,act(){
  if(P.goo<ch.cost){float(ch.x,ch.y-66,'Needs '+(ch.cost-P.goo)+' more goo',LIME,1.6);A.sqv+=4;return;}
  P.goo-=ch.cost;poof(ch.x,ch.y-8,LIME,22);openChest(ch);}});
 live({x:ch.x,y:ch.y,w:120,h:120,z:'over',draw(){if(!shut())return; // the price tag
  const y=ch.y-34+Math.sin(T*2.4)*1.5,ok=P.goo>=ch.cost;ctx.font='800 13px Nunito,sans-serif';const w=ctx.measureText(ch.cost).width+32;
  rr(ctx,ch.x-w/2,y-11,w,22,11);ctx.fillStyle=ok?LIME:'rgba(18,8,32,.85)';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=ok?OUT:LIME;ctx.stroke();
  gooDrop(ctx,ch.x-w/2+13,y+3,4.5,OUT,1.2);ctx.textAlign='left';ctx.fillStyle=ok?'#1d0f33':'#fff';ctx.fillText(ch.cost,ch.x-w/2+22,y+4.8);}});
}

/* ---------- enough goo for an upgrade ---------- */
const canUpgrade=()=>P.goo>=upgradeCost()&&Object.values(P.lvl).some(l=>l<TUNE.maxUpgrade);
let upTold=false,upSince=-9;
const allQuiet=()=>phase==='play'&&!B.active&&banner.t<=0&&!fellNow()&&!noteAt&&!enemies.some(e=>!e.dead&&e.state!=='idle'&&Math.hypot(e.x-P.x,e.y-P.y)<900);   // nothing is after Eli and no other message is up
let upWas=false;
function tellUpgrade(){
 const can=canUpgrade();if(can&&!upWas)upSince=T;if(!can)upTold=false;upWas=can;
 if(can&&!upTold&&T-upSince>.6&&allQuiet()){upTold=true;say('You can upgrade!','Rest at a campfire to spend your goo');}   // the sign below the health panel shows right away, this waits for the end of the fight
}
function drawUpgradeSign(x,y){ // part of the health panel
 if(!canUpgrade())return;
 const p=popIn(T,upSince,.4),beat=1+.035*Math.sin(T*5);if(p<=0)return;
 ctx.save();ctx.font='800 14px Nunito,sans-serif';const w=ctx.measureText('Upgrade ready').width+42;ctx.translate(x+w/2,y);ctx.scale(p*beat,p*beat);
 rr(ctx,-w/2,-14,w,28,14);ctx.fillStyle=LIME;ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=OUT;ctx.stroke();
 ctx.beginPath();for(const[a,b]of[[0,-8],[8,1],[3,1],[3,8],[-3,8],[-3,1],[-8,1]])ctx.lineTo(-w/2+18+a,b);ctx.closePath();ctx.fillStyle='#1d0f33';ctx.fill();
 ctx.textAlign='left';ctx.fillText('Upgrade ready',-w/2+31,5);ctx.restore();
}
function updTada(dt){ // every frame
 if(phase==='play'){if(tadaNext&&(tadaNext.wait=(tadaNext.wait||0)-dt)<=0){const o=tadaNext;tadaNext=null;showTada(o);}else tellUpgrade();}
 if(tada)drawTada(dt);
}

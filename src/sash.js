/* ================================================================
   THE BADGE SASH: gives Eli a third badge slot, for good.
   It hangs in the Museum of Human Things in the Gloomlands, with the wrong label like everything there.
   Nothing points to it. The campfire only shows that there is a third slot and that it's locked.
   ================================================================ */
const SASH={x:8860,y:612,col:'#ff6b4a'};        // the case in the middle of the museum (MU in r5-gloom.js)
const hasSash=()=>!!SAVE.flags.sash;
const badgeSlots=()=>BADGE_SLOTS+(hasSash()?1:0);

// the sash, folded once, with room for three badges. x,y = its middle, k = how big (1 = about 40 high)
function drawSash(x,y,k){
 const c=ctx;c.save();c.translate(x,y);c.scale(k,k);c.lineCap=c.lineJoin='round';
 for(const[w,q]of[[10,OUT],[6,'#c9432a']]){c.lineWidth=w;c.strokeStyle=q;c.beginPath();c.moveTo(-6,-17);c.bezierCurveTo(9,-22,20,-6,10,16);c.stroke();}   // the half that goes behind his back
 c.beginPath();c.moveTo(-13,-19);c.lineTo(-1,-19);c.lineTo(15,17);c.lineTo(9,21);c.lineTo(3,17);c.closePath();inked(SASH.col,2);
 c.strokeStyle='#ffe08a';c.lineWidth=1.3;c.beginPath();c.moveTo(-9.5,-16.5);c.lineTo(4.6,15.6);c.moveTo(-2.9,-16.5);c.lineTo(12.4,15.6);c.stroke();
 ['#7fd8ff','#b6ff3b',GOLD].forEach((q,i)=>{const px=-4.6+i*4.9,py=-11.5+i*10.6;c.beginPath();for(let n=0;n<16;n++){const a=n/16*6.283,r=n%2?3.7:4.6;c.lineTo(px+Math.cos(a)*r,py+Math.sin(a)*r);}c.closePath();inked(q,1.4);});
 c.restore();
}
live({x:SASH.x,y:SASH.y-10,w:80,h:110,sortY:SASH.y+20,draw(){
 if(!hasSash()){drawSash(SASH.x,SASH.y-19,.8);if(Math.sin(T*2.2)>.86)star(SASH.x-12,SASH.y-30,5,'#fff',T);}
 rr(ctx,SASH.x-23,SASH.y-38,46,38,3);ctx.fillStyle='rgba(190,240,255,.16)';ctx.fill();}});
wall(SASH.x-27,SASH.y-12,54,34,'room');
thing({x:SASH.x,y:SASH.y+36,r:46,up:86,verb:'Take',when:()=>!hasSash(),act(){
 SAVE.flags.sash=1;poof(SASH.x,SASH.y-20,SASH.col,16);A.sqv+=8;saveGame();
 tadaSoon({kind:'sash',col:SASH.col,top:'A third badge slot!',name:'Badge Sash',text:'The label says VERY LONG BIB. Now you can wear 3 badges. Pick them at a campfire.',item:()=>drawSash(0,-4,1.75)});}});
thing({x:SASH.x,y:SASH.y+36,r:46,up:86,verb:'Read',when:hasSash,title:'INVISIBLE BIB',text:'The guide has already written a new label. It is very proud of this one.'});

// the row of slots at the campfire: what he wears, what is empty and what is still locked
function drawSlot(g,i){
 const id=P.badges.on[i],locked=i>=badgeSlots();g.clearRect(0,0,64,64);
 if(id){drawBadge(g,id,32,32,27);return;}
 g.save();g.translate(32,32);g.lineWidth=3;g.setLineDash([7,6]);g.strokeStyle=locked?'rgba(255,255,255,.35)':'rgba(255,255,255,.7)';g.beginPath();g.arc(0,0,26,0,6.283);g.stroke();g.setLineDash([]);
 if(locked){g.fillStyle=g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=4;g.beginPath();g.arc(0,-5,7.5,3.1416,0);g.stroke();g.beginPath();g.roundRect(-11.5,-5,23,17,4);g.fill();g.fillStyle='#2a1250';g.beginPath();g.arc(0,3,3,0,6.283);g.fill();}
 g.restore();
}
function renderSlots(){
 $('slotsTxt').textContent=`(wear ${badgeSlots()})`;$('slots').innerHTML=[0,1,2].map(i=>`<canvas width="64" height="64" role="img" aria-label="${P.badges.on[i]?BADGES[P.badges.on[i]].name:i<badgeSlots()?'Empty slot':'Locked slot'}"></canvas>`).join('');
 [...$('slots').children].forEach((c,i)=>drawSlot(c.getContext('2d'),i));
}

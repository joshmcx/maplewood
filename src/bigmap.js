/* ================================================================
   THE BIG MAP: tap the map on the pause screen and it fills the whole screen. Drag it around.
   It shows exactly what the small one shows, only big enough to read.
   Don't want it? Set on to false.
   ================================================================ */
const BIGMAP={on:true,wide:2240,shown:1500};   // wide = how sharp it is, in dots. shown = how wide the whole map is on the screen
let bigMap=null;                       // {cv,x,y}: the canvas and where its corner is. Only there while it's open, because it needs a lot of memory
const mapOpen=()=>!!bigMap;
function placeBigMap(){
 const m=bigMap,w=BIGMAP.shown,h=w*m.cv.height/m.cv.width,fit=(v,size,room)=>size<room?(room-size)/2:clamp(v,room-size,0);
 m.x=fit(m.x,w,W);m.y=fit(m.y,h,H);m.cv.style.transform=`translate(${m.x}px,${m.y}px) scale(${w/m.cv.width})`;
}
function openBigMap(){
 if(!BIGMAP.on||phase!=='pause'||bigMap)return;
 const small=$('map'),c=document.createElement('canvas');c.width=BIGMAP.wide;c.height=Math.round(BIGMAP.wide*small.height/small.width);
 drawMap(c);const k=BIGMAP.shown/WORLD.w,at=homeIn?TREEHOUSE:P;
 bigMap={cv:c,x:W/2-(at.x-WORLD.x)*k,y:H/2-(at.y-WORLD.y)*k,id:null};$('ovMap').prepend(c);show('ovMap');placeBigMap();   // Eli in the middle
}
function closeBigMap(){
 if(!bigMap)return;bigMap.cv.width=bigMap.cv.height=0;bigMap.cv.remove();bigMap=null;if(phase==='pause')show('ovPause');
}
$('map').addEventListener('click',openBigMap);
if(!BIGMAP.on){document.querySelector('.bigTip').remove();$('map').style.cursor='default';$('map').removeAttribute('tabindex');}
$('map').addEventListener('keydown',e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();openBigMap();}});
$('mapClose').addEventListener('click',closeBigMap);
$('ovMap').addEventListener('pointerdown',e=>{if(!bigMap||e.target.closest('button'))return;const p=at(e);Object.assign(bigMap,{id:e.pointerId,px:p.x,py:p.y});});
addEventListener('pointermove',e=>{const m=bigMap;if(!m||m.id!==e.pointerId)return;const p=at(e);m.x+=p.x-m.px;m.y+=p.y-m.py;m.px=p.x;m.py=p.y;placeBigMap();});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(bigMap&&bigMap.id===e.pointerId)bigMap.id=null;});
addEventListener('resize',()=>{if(bigMap)placeBigMap();});

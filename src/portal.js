/* ================================================================
   THE SWIRL OVER THE GYM: the way to the Fallen City
   While Glord is around it's purple, and it won't let anybody in. When he's gone it turns teal, and Eli can step in.
   The Fallen City is a land of its own (CITY in 3-world.js). Nobody can walk there. There's a swirl on that side too,
   and once Eli has lit a campfire over there he can also travel between the fires.
   ================================================================ */
const PORTAL={
 town:{x:6525,y:668},          // over the gym
 city:{x:230,y:9310},          // at the last stop, on the west end of Broadway
 out:74,                       // Eli steps out this far below the swirl
};
const portalOpen=()=>!!SAVE.flags.glordBeaten;
function drawPortal(x,y){
 if(portalOpen())swirl(x,y,1,i=>`rgba(${30+i*20},${180+i*12},${200+i*8},${.25+i*.13})`,'#3df5c8');
 else swirl(x,y,1,i=>`rgba(${110+i*26},${50+i*14},255,${.2+i*.13})`,'#9d4dff');
}
function stepThrough(to){
 P.x=to.x;P.y=to.y+PORTAL.out;Object.assign(P,{vx:0,vy:0,kx:0,ky:0,swing:null,charging:false,charge:0,rollT:0,face:{x:0,y:1}});P.iT=Math.max(P.iT,1.5);
 bullets=[];lobs=[];camReady=false;hideNote();resetCats();sfx('perfect');poof(P.x,P.y-10,'#3df5c8',22);shake=Math.max(shake,6);
 $('stage').animate([{opacity:0},{opacity:1}],700);saveGame();
 if(!theKrank())for(const c of champsLeft())if(c.id==='krank')enemies.push(makeChamp(c));   // right after Glord is beaten nobody has rested yet, so Krankor isn't there
}
for(const[from,to]of[['town','city'],['city','town']]){
 const o=PORTAL[from];
 thing({x:o.x,y:o.y+20,r:78,up:60,verb:'Step in',when:portalOpen,act(){stepThrough(PORTAL[to]);}});
 light(o.x,o.y,200,.8,'#3df5c8');
}
thing({x:PORTAL.town.x,y:PORTAL.town.y+20,r:70,up:60,when:()=>!portalOpen(),title:'The swirl',text:['You poke it. It pokes back. It is not letting anybody in.','It hums the same tune as the snoring in the gym.']});
keepClear(PORTAL.city.x-130,PORTAL.city.y-90,260,220);
live({x:PORTAL.city.x,y:PORTAL.city.y,w:420,h:320,z:'under',draw(){drawPortal(PORTAL.city.x,PORTAL.city.y);}});
// something Eli lost in the other land: the arrow points to the swirl instead
const throughPortal=o=>inCity(o)===inCity(P)?o:PORTAL[inCity(P)?'city':'town'];

/* ---------- the map on the pause screen ---------- */
// the part of the world that the map shows. The city is wide, so it sits in the middle of the paper
function mapBox(city,m){if(!city)return WORLD;const h=CITY.w*m.height/m.width;return{x:CITY.x,y:CITY.y-(h-CITY.h)/2,w:CITY.w,h};}
function cityMap(g,box){g.fillStyle='#5d6070';g.fillRect(box.x,box.y,box.w,box.h);}
function cityEdge(g,box){g.fillStyle='#120b1f';g.fillRect(box.x,box.y,box.w,CITY.y-box.y);g.fillRect(box.x,CITY.y+CITY.h,box.w,box.y+box.h-CITY.y-CITY.h);}

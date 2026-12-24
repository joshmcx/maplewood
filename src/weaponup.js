/* ================================================================
   WEAPON LEVELS: every weapon can go up to +1, +2 and +3 at a campfire.
   Each level makes that weapon hit harder. It works together with Strength.
   The row in the campfire menu is for the weapons Eli carries right now. To upgrade
   another one, pick it under Carry first.
   Finding the second Super Plunger gives it one level for free: getPlunger in invader.js.
   ================================================================ */
const WEAPONUP={
 most:3,
 damage:.2,                    // each level adds this much of the weapon's own damage (.2 = 20%)
 price:[1,2.2,4.5],            // what +1, +2 and +3 cost, times the number below
 cost:{broom:60,bat:120,blaster:150,stick:160,plunger:160,spread:170,hammer:320},
 glow:['','255,236,140','255,190,60','255,140,40'],   // the color of a swing at +1, +2 and +3
};
const weaponLv=k=>SAVE.flags['weapon '+k]??(k==='plunger'&&SAVE.flags.plungerPlus?1:0);   // an older save with the golden plunger has a +1
const weaponPrice=(k,lv=weaponLv(k))=>Math.round(WEAPONUP.cost[k]*WEAPONUP.price[lv]);
const weaponK=k=>1+WEAPONUP.damage*weaponLv(k);
const weaponName=(k,short)=>{const w=MELEE[k]||RANGED[k],lv=weaponLv(k);return(short?w.short:w.name)+(lv?' +'+lv:'');};
const swingCol=(k,col)=>WEAPONUP.glow[weaponLv(k)]||col;
// makes a weapon one level better. false = it's already the best it can be
function raiseWeapon(k){const lv=weaponLv(k);if(lv>=WEAPONUP.most)return false;SAVE.flags['weapon '+k]=lv+1;return true;}

function renderWeaponUps(){
 $('wups').innerHTML=[P.melee,P.ranged].filter(k=>WEAPONUP.cost[k]).map(k=>{
  const lv=weaponLv(k),top=lv>=WEAPONUP.most,w=MELEE[k]||RANGED[k],hit=n=>Math.round(w.dmg*(1+WEAPONUP.damage*n)*(MELEE[k]?eliPower():gunPower())),many=w.shots>1?' x '+w.shots:'';
  return `<div class="up" data-w="${k}"><div><nobr><b>${weaponName(k)}</b></nobr><small>Damage <nobr>${hit(lv)}${top?'':` → <b>${hit(lv+1)}</b>`}${many}</nobr></small></div>${top?'<b class="goo">MAX</b>':`<button data-wup="${k}" ${P.goo<weaponPrice(k)?'disabled':''}>Make it +${lv+1}: <nobr>${weaponPrice(k)} goo</nobr></button>`}</div>`;}).join('');
}
$('wups').addEventListener('click',e=>{
 const k=e.target.closest('[data-wup]')?.dataset.wup;if(!k)return;const c=weaponPrice(k);if(P.goo<c||!raiseWeapon(k))return;
 P.goo-=c;sfx('up');SAVE.flags.falls=0;renderRest();saveGame();upTold=true;
 const row=$('wups').querySelector(`[data-w="${k}"]`),b=document.createElement('b');row.style.setProperty('--c',GOLD);b.className='gain';b.textContent='+'+weaponLv(k)+'!';row.append(b);row.classList.add('got');   // the same small pop as the other upgrades
});

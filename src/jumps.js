/* ================================================================
   SHORTCUTS IN THE CAMPFIRE MENU: the menu got long, and Travel is all the way at the bottom.
   A row of buttons at the top scrolls straight to each part.
   Don't want it? Set showJumps to false.
   ================================================================ */
const showJumps=true,JUMPS=[['wupsH','Weapons'],['gunH','Gun'],['badgesH','Badges'],['carryH','Carry'],['hatH','Hats'],['travelH','Travel']];
function renderJumps(){
 if(!showJumps)return;
 $('jumps').innerHTML=JUMPS.map(([id,name])=>`<button data-jump="${id}">${name}</button>`).join('');
 // a part that isn't there yet gets no button. renderRest() decides that a moment later, so look when it's done
 queueMicrotask(()=>{for(const b of $('jumps').children)b.style.display=$(b.dataset.jump).style.display==='none'?'none':'';});
}
$('jumps').addEventListener('click',e=>{const b=e.target.closest('[data-jump]');if(b)$(b.dataset.jump).scrollIntoView({block:'start',behavior:'smooth'});});

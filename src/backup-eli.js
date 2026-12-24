// what Eli's backups hold, and how they look. backup.js does the work
const BACKUP={id:'eli-vs-glord',title:'Eli vs. Glord',
 skip:['-log'],   // the play log is about this device, so it stays here (playlog.js)
 why:'Your whole game fits in one small file. Keep it somewhere safe, like Files or a message to yourself. You can bring it back here or on another device.',
 button:main=>main?'':'alt',
 // one line about a save. Throws when it isn't a save this game can load
 tell(s){
  const p=s.p,n=v=>{if(!Number.isFinite(v))throw 0;return v;},list=a=>{if(!Array.isArray(a)||a.some(v=>typeof v!=='string'))throw 0;return a;};
  list(s.camps);list(p.owned.melee);list(p.owned.ranged);if(!Object.hasOwn(MELEE,p.melee)||!Object.hasOwn(RANGED,p.ranged)||typeof p.camp!=='string')throw 0;
  const ups=Object.keys(STATS).reduce((t,k)=>t+n(p.lvl[k]??P.lvl[k]),0),places=Object.keys(s.sights||{}).length;
  return`${n(p.goo)} goo, upgrades add up to ${ups}, ${s.camps.length} campfire${s.camps.length===1?'':'s'}, ${places} place${places===1?'':'s'} found${s.flags?.glordBeaten?', Glord beaten':''}`;
 }};
// the Backup row on the title and pause screens. With no game yet there is nothing to copy, only something to bring back
document.querySelector('#ovTitle [data-bk=out]').style.display=bkTell(bkNow())?'':'none';
document.querySelectorAll('[data-bk]').forEach(b=>b.addEventListener('click',()=>openBackup(b.dataset.bk)));


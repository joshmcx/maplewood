/* ================================================================
   BACKUPS: a copy of the save that the player keeps
   ================================================================ */
// The save lives only in this browser, so a new phone or cleared browser data loses it. There is no server to keep it on.
// Instead the player gets the whole save as a small text file (or as text to copy) and can bring it back later, here or on another device.
// Miri's game uses this file too, so:
//  - BACKUP, just below in Eli's game and in m-backup.js in Miri's, says what is different: names, what goes in, how to describe a save
//  - browser things her build doesn't know go through window (window.File), or it swaps them for a stand-in
//   openBackup('out')   make a copy        openBackup('in')   bring one back        openBackup('log')   Eli's play log (playlog.js)
const bkLine=text=>{let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return(h>>>0).toString(16).padStart(8,'0');};   // a short code worked out from the text. It shows when a piece went missing
const bkRead=k=>{try{return localStorage.getItem(SAVEKEY+k);}catch(e){return null;}};
const bkDay=t=>new Date(t).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
// everything the game keeps under a name that starts with SAVEKEY goes in. k is what comes after it, and '' is the save itself
const bkGoes=k=>/^(-[a-z0-9-]{1,40})?$/.test(k)&&k!=='-before'&&!(BACKUP.skip||[]).includes(k);
function bkNow(){const d={};try{for(const n of Object.keys(localStorage))if(n.startsWith(SAVEKEY)&&bkGoes(n.slice(SAVEKEY.length)))d[n.slice(SAVEKEY.length)]=localStorage.getItem(n);}catch(e){}return d;}
const bkTell=d=>{try{return BACKUP.tell(JSON.parse(d['']));}catch(e){return null;}};   // null: there is no game in it, or a broken one
// the map of seen squares is thousands of 0s and 1s in a row. Writing each run as its length keeps the text short enough to send
const bkSqueeze=t=>t.replace(/([01])\1{9,}/g,(m,c)=>`\u0001${c}${m.length}\u0001`),bkUnsqueeze=t=>t.replace(/\u0001([01])(\d{2,6})\u0001/g,(m,c,n)=>c.repeat(+n));
function backupText(){
 const d=bkNow(),at=Date.now(),b=new window.TextEncoder().encode(JSON.stringify({at,d:Object.fromEntries(Object.entries(d).map(([k,v])=>[k,bkSqueeze(v)]))}));let s='';for(const c of b)s+=String.fromCharCode(c);
 const code=btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 return`${BACKUP.title}: a backup\n${bkDay(at)}\n${bkTell(d)}\n\nTo use it, open the game, tap "Bring one back" next to Backup, and choose this file or paste all of this text.\n\n[${BACKUP.id}.1.${bkLine(code)}.${code}]\n`;
}
// gives back {at,d,tells}, or a sentence that says what's wrong
function readBackup(text){
 const m=/\[([a-z-]+)\.1\.([0-9a-f]{8})\.([\w-]+)(\]?)/.exec(String(text).replace(/\s+/g,''));   // mail and messages can break long lines
 if(!m)return`That isn't a backup of ${BACKUP.title}.`;
 if(m[1]!==BACKUP.id)return`That backup is from a different game.`;
 if(!m[4]||bkLine(m[3])!==m[2])return'Part of that backup is missing. Copy all of it, from the first line to the last ].';
 try{
  const o=JSON.parse(new window.TextDecoder().decode(Uint8Array.from(atob(m[3].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))),d={};
  for(const k in o.d)if(bkGoes(k)&&typeof o.d[k]==='string')d[k]=bkUnsqueeze(o.d[k]);
  const tells=bkTell(d);if(tells)return{at:+o.at||0,d,tells};
 }catch(e){}
 return"That backup can't be read.";
}
// puts a save in place and starts the game again with it. The game that was here is kept once, under '-before'
function useBackup(d){
 saveGame();const old=bkNow(),put=q=>{for(const k in bkNow())if(!(k in q)&&!(BACKUP.keep||[]).includes(k))localStorage.removeItem(SAVEKEY+k);for(const k in q)localStorage.setItem(SAVEKEY+k,q[k]);};
 try{if(bkTell(old))localStorage.setItem(SAVEKEY+'-before',JSON.stringify({at:Date.now(),d:old}));put(d);}
 catch(e){try{put(old);}catch(_){}return false;}
 window.Storage.prototype.setItem=()=>{};   // this page still holds the old game and saves when it closes. Don't let it
 location.reload();return true;
}

/* ---------- the screen ---------- */
let bkBack=null;
const bkBox=()=>document.querySelector('#ovBackup .card'),bkIsOpen=()=>$('ovBackup').classList.contains('on');
function bkNode(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;}
function bkButton(text,main,fn){const b=bkNode('button',text,BACKUP.button(main));b.addEventListener('click',fn);return b;}
function bkArea(label){const a=bkNode('textarea');a.setAttribute('aria-label',label);a.spellcheck=false;a.autocapitalize='off';a.setAttribute('autocorrect','off');return a;}
function openBackup(way){
 if(!bkIsOpen())bkBack=document.activeElement;
 if(way==='out')saveGame();$('ovBackup').classList.add('on');$('ovBackup').scrollTop=0;(way==='out'?bkOut:way==='log'?showLog:bkIn)();
}
function closeBackup(){document.activeElement?.blur?.();$('ovBackup').classList.remove('on');bkBox().replaceChildren();if(BACKUP.closed)BACKUP.closed();bkBack?.focus?.({preventScroll:true});}
// the buttons that hand a text over: as a file, or copied. Gives back [button, button, the line that says how it went]
// copyFirst makes Copy the big button. copied is what it says afterwards
function bkGive(text,name,{copyFirst,copied='Copied. Now paste it into a note or a message to yourself.'}={}){
 const said=bkNode('p','','bkSaid');said.setAttribute('role','status');
 let file=null;try{file=new window.File([text],name,{type:'text/plain'});}catch(e){}
 const share=!!(file&&matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})),framed=window.top!==window;   // inside claude.ai the page can't hand out files, only text
 const done=t=>{said.textContent=t;};
 const send=bkButton(share?'Save or send it':'Download it',!copyFirst,async()=>{
  if(share){try{await navigator.share({files:[file]});done('Done. Check that it arrived where you sent it.');}catch(e){if(e.name!=='AbortError')said.textContent="That didn't work here. Try Copy as text.";}return;}
  const a=bkNode('a'),u=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);done(`Look for ${name} in your downloads.`);});
 const copy=bkButton('Copy as text',framed||copyFirst,async()=>{
  try{await navigator.clipboard.writeText(text);done(copied);}
  catch(e){let a=bkBox().querySelector('textarea');if(!a){a=bkArea('All of it, as text');a.readOnly=true;a.value=text;said.before(a);}a.focus();a.select();said.textContent='Copy all of the text in the box, then paste it into a note or a message.';}});
 return copyFirst?[copy,...(framed?[]:[send]),said]:[...(framed?[]:[send]),copy,said];
}
function bkOut(){
 bkBox().replaceChildren(bkNode('h2','Save a copy'),bkNode('p',BACKUP.why),bkNode('p',bkTell(bkNow()),'bkTells'),...bkGive(backupText(),`${BACKUP.id}-${new Date().toLocaleDateString('en-CA')}.txt`),bkButton('Done',false,closeBackup));
}
function bkIn(){
 const said=bkNode('p','','bkSaid'),pick=bkNode('input'),area=bkArea('Paste a backup here');said.setAttribute('role','status');area.placeholder='Or paste the backup text here';
 pick.type='file';pick.accept='.txt,text/plain';pick.hidden=true;
 const look=t=>{const b=readBackup(t);if(typeof b==='string')said.textContent=b;else bkAsk(b);};
 pick.addEventListener('change',async()=>{const f=pick.files[0];pick.value='';if(!f)return;if(f.size>4e6){look('');return;}try{look(await f.text());}catch(e){said.textContent="That file can't be opened.";}});
 area.addEventListener('input',()=>{said.textContent='';if(area.value.trim().length>20)look(area.value);});
 let was=null;try{was=JSON.parse(bkRead('-before'));}catch(e){}const wasTells=was&&bkTell(was.d||{});
 bkBox().replaceChildren(bkNode('h2','Bring one back'),bkNode('p','Choose a backup file, or paste the text. You see what is in it before anything changes.'),bkButton('Choose the file',true,()=>pick.click()),pick,area,said,
  ...(wasTells?[bkButton('Undo the last swap',false,()=>bkAsk({...was,tells:wasTells}))]:[]),bkButton('Cancel',false,closeBackup));
}
function bkAsk(b){
 const now=bkTell(bkNow()),said=bkNode('p','','bkSaid'),row=(h,t)=>{const p=bkNode('p','','bkTells');p.append(bkNode('b',h),t);return p;};said.setAttribute('role','status');
 document.activeElement?.blur?.();$('ovBackup').scrollTop=0;saveGame();
 bkBox().replaceChildren(bkNode('h2','Use this backup?'),row(b.at?bkDay(b.at):'The backup',b.tells),...(now?[row('On this device now',bkTell(bkNow())),bkNode('p','They swap places. You can undo it once from Bring one back.')]:[]),
  bkButton('Use the backup',true,()=>{if(!useBackup(b.d))said.textContent="This browser won't let the game save, so nothing changed.";}),said,bkButton(now?'Keep the game I have':'Cancel',false,closeBackup));
}
// typing a backup's text is not steering Eli
addEventListener('keydown',e=>{if(!bkIsOpen())return;e.stopImmediatePropagation();if(e.key==='Escape')closeBackup();},true);
// asks the browser not to clear the save when it tidies up. Firefox would show a question about it, so not there
$('start').addEventListener('click',()=>{if(!/Firefox/.test(navigator.userAgent))navigator.storage?.persist?.().catch(()=>{});});


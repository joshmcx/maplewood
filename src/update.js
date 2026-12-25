
/* ================================================================
   NEW VERSION: tells Eli when a newer game is out
   ================================================================ */
// build.py gives every build its own code: it goes in here and in version.txt, which sits next to index.html on the website.
// If the version.txt on the website has a different code, a newer game is out. Without a version.txt this stays quiet.
const VERSION='__VERSION__',CHECK_EVERY=5*60;   // seconds between checks
let newer='',newerRead=0,checkedAt=-1e9,toldNewer=false;
const page=()=>location.href.split(/[?#]/)[0];
async function checkVersion(){
 if(newer||performance.now()-checkedAt<60000)return;checkedAt=performance.now();
 try{const r=await fetch(new URL('version.txt?t='+Date.now(),page()),{cache:'no-store'}),v=r.ok?(await r.text()).trim():'';
  if(/^[0-9a-f]{10}$/.test(v)&&v!==VERSION){
   const list=await fetch(new URL('news.json?t='+Date.now(),page()),{cache:'no-store'}).then(r=>r.ok?r.json():[]).catch(()=>[]),items=newsSince(list,RELEASE);
   document.querySelectorAll('.newBox ul').forEach(ul=>newsFill(ul,items,NEWS.box));
   if(items.length&&items.length<=NEWS.box&&newsRead>=RELEASE)newerRead=Math.max(...list.map(r=>r.n));   // the box shows all of it, so the card needn't say it again
   newer=v;document.body.classList.add('newer');
  }}catch(e){}   // offline: try again later
}
// the box with the button, at the top of the title, pause and campfire screens
for(const card of document.querySelectorAll('#ovTitle .card,#ovPause .card,#ovRest .card')){
 const d=document.createElement('div');d.className='newBox';d.innerHTML='<div><b>A new version is out!</b><small>You keep everything, even goo on the ground.</small></div><button>Update</button><ul class="newsList"></ul>';
 card.prepend(d);d.querySelector('button').addEventListener('click',getNewer);
}
async function getNewer(){
 const set=(txt,off)=>document.querySelectorAll('.newBox button').forEach(b=>{b.textContent=txt;b.disabled=off;});
 set('Updating...',true);saveGame();
 // download it first, so a bad connection can't leave Eli on an empty page. cache:'reload' also replaces the browser's old copy
 const stop=new AbortController(),t=setTimeout(()=>stop.abort(),30000);
 try{const r=await fetch(page(),{cache:'reload',signal:stop.signal});if(!r.ok)throw 0;await r.text();if(newerRead)newsSeen(newerRead);location.replace(page()+'?v='+newer);}   // a new address is never an old copy
 catch(e){set('Try again',false);}
 clearTimeout(t);
}
if(/^\?v=/.test(location.search))try{history.replaceState(null,'',page());}catch(e){}
// while playing it says so once, and only when nothing is after Eli. The dot on the pause button stays
function tellNewer(){
 if(!newer||toldNewer||!allQuiet())return;
 toldNewer=true;say('New version!',isTouch?'Tap pause to get it':'Press M to get it');
}
checkVersion();setInterval(checkVersion,CHECK_EVERY*1000);setInterval(tellNewer,1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkVersion();});

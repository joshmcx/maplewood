/* ================================================================
   MUSIC AND BACKGROUND SOUNDS
   There is music all the time: one piece for each part of town, one for the treehouse, and one for
   every boss. Under it lies a bed of quiet sounds, like wind in the wheat or waves at the harbor.
   All of it was made with ChatGPT's sound tool. tracks.js lists the pieces, and they sit in music/ next to
   the game, so the phone only gets the ones it needs. If a boss's piece can't be fetched, the
   old song from songs.js plays instead.
   Change the numbers and hear what happens!
   ================================================================ */
const MUSIC={
 loud:{explore:.4,boss:.5,bed:.4},   // how loud each kind is. The fight sounds should always win
 fade:3,                             // seconds to fade from one part of town to the next
 bossFade:.7,                        // a boss doesn't wait that long
 settle:3,                           // seconds Eli has to be somewhere new before its music starts, so walking along a border doesn't flip it back and forth
 rest:5,                             // quiet seconds after a boss fight
 mad:1.06,                           // how much faster (and higher) a boss's music gets in the second half
 near:1300,                          // a boss's music is fetched when Eli gets this close
 keep:4,                             // how many pieces stay unpacked in memory
};
const HERE={'Whisper Woods':'woods','Honeydew Farms':'farms','Downtown':'downtown','The Gloomlands':'gloom','Barnacle Bay':'bay','The Fallen City':'city'};   // everywhere else is Old Town
const partOfTown=()=>HERE[AREANOW()]||'town';

/* ---------- getting a piece ---------- */
const tapes={};
// fetches a piece and unpacks it. A click near its start shows where the music begins, because phones add a bit of silence to an mp3
async function loadTape(id){
 const t=tapes[id]={state:'loading',used:performance.now()};
 try{
  const r=await fetch(new URL('music/'+id+'.txt?v='+TRACKS[id].v,page()));if(!r.ok)throw 0;
  const raw=Uint8Array.from(atob((await r.text()).trim()),c=>c.charCodeAt(0)).buffer;
  const b=await new Promise((yes,no)=>{const p=SND.ac.decodeAudioData(raw,yes,no);if(p)p.catch(no);}),d=b.getChannelData(0);
  let i=0;while(i<d.length&&Math.abs(d[i])<.25)i++;
  if(i>b.sampleRate||b.duration<i/b.sampleRate+TRACKS[id].from+TRACKS[id].secs)throw 0;
  Object.assign(t,{state:'ready',buf:b,from:i/b.sampleRate+TRACKS[id].from,used:performance.now()});
 }catch(e){t.state='bad';t.retry=performance.now()+30000;}   // offline, or the file is broken. Try again later
 const spare=Object.keys(tapes).filter(k=>tapes[k].state==='ready'&&k!==id&&!decks.some(k2=>k2.on&&k2.on.id===k)).sort((a,b)=>tapes[a].used-tapes[b].used);
 while(spare.length>MUSIC.keep-1)delete tapes[spare.shift()];
}
// true when it can play right now. If not, it starts fetching it
function tapeReady(id){
 const t=tapes[id];if(t)t.used=performance.now();
 if(!t||t.state==='bad'&&performance.now()>t.retry)loadTape(id);
 return !!t&&t.state==='ready';
}
const hasTape=id=>!!TRACKS[id]&&!(tapes[id]&&tapes[id].state==='bad');

/* ---------- two players: one for the music, one for the bed of sounds ---------- */
const deck=()=>({on:null,want:'',since:0}),tune=deck(),bed=deck(),decks=[tune,bed],leftAt={};
function startTape(k,id,loud,secs){
 const t=tapes[id],o=SND.ac.createBufferSource(),g=SND.ac.createGain(),now=SND.ac.currentTime,len=TRACKS[id].secs;
 o.buffer=t.buf;o.loop=true;o.loopStart=t.from;o.loopEnd=t.from+len;
 g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(loud,now+secs);o.connect(g);g.connect(SND.tapes);
 const from=isBoss(id)?0:(leftAt[id]||0)%len;   // a part of town picks up where it left off. A boss always starts at the beginning
 o.start(now,t.from+from);k.on={id,o,g,loud,ac:SND.ac,began:now-from};
}
function stopTape(k,secs){
 const s=k.on;if(!s)return;k.on=null;if(s.ac!==SND.ac)return;
 const now=s.ac.currentTime;leftAt[s.id]=now-s.began;
 if(s.g.gain.cancelAndHoldAtTime)s.g.gain.cancelAndHoldAtTime(now);else{const v=s.g.gain.value;s.g.gain.cancelScheduledValues(now);s.g.gain.setValueAtTime(v,now);}
 s.g.gain.linearRampToValueAtTime(0,now+secs);s.o.stop(now+secs+.05);s.o.onended=()=>s.g.disconnect();
}
const isBoss=id=>id==='glord'||CHAMPS.some(c=>c.id===id);
let bossEnded=-1e9;
// which piece belongs to this moment, or '' for silence
function tuneNow(){
 if(soundMode!=='on'||['dead','crawl','win'].includes(phase))return'';
 const boss=songNow();if(boss)return hasTape(boss)?boss:'';
 if(phase==='title')return'town';
 return homeIn?'home':partOfTown();
}
function turnDeck(k,id,loud,secs){
 if(k.on&&k.on.ac!==SND.ac)k.on=null;   // the sound machine was rebuilt after a phone call
 const real=performance.now();if(id!==k.want){k.want=id;k.since=real;}
 if(k.on&&k.on.id===id)return;
 const boss=isBoss(id)||k.on&&isBoss(k.on.id);
 if(!id){stopTape(k,secs);return;}
 if(!TRACKS[id])return;
 if(!tapeReady(id)){if(boss)stopTape(k,MUSIC.bossFade);return;}
 if(k.on&&!boss&&id!=='home'&&k.on.id!=='home'&&real-k.since<MUSIC.settle*1000)return;
 if(k.on)stopTape(k,boss?MUSIC.bossFade:secs);
 startTape(k,id,loud,isBoss(id)?.05:secs);
}
// a few times a second: the right piece at the right loudness
function updMusic(){
 if(!soundOn()||phase==='build')return;const real=performance.now(),now=SND.ac.currentTime;
 let id=tuneNow();const boss=isBoss(id);
 if(tune.on&&isBoss(tune.on.id)&&!boss)bossEnded=real;
 if(id&&!boss&&real-bossEnded<MUSIC.rest*1000)id='';
 turnDeck(tune,id,boss?MUSIC.loud.boss:MUSIC.loud.explore,boss?MUSIC.bossFade:tune.on&&isBoss(tune.on.id)?2:MUSIC.fade);
 if(tune.on&&isBoss(tune.on.id)){const r=angry(tune.on.id)?MUSIC.mad:1;if(tune.on.rate!==r){tune.on.rate=r;tune.on.o.playbackRate.setTargetAtTime(r,now,.4);}}
 turnDeck(bed,phase==='title'||homeIn?'':'amb-'+partOfTown(),MUSIC.loud.bed,MUSIC.fade);
 const want=phase==='pause'||phase==='tada'?LOUD.paused:1;if(SND.tapesAt!==want){SND.tapesAt=want;SND.tapes.gain.setTargetAtTime(want,now,.15);}
 if(phase==='play'&&soundMode==='on'){   // fetch a boss's music before he wakes up
  for(const e of enemies)if(e.champ&&!e.dead&&TRACKS[e.champ.id]&&!tapes[e.champ.id]&&Math.hypot(e.x-P.x,e.y-P.y)<MUSIC.near)loadTape(e.champ.id);
  if(TRACKS.glord&&!tapes.glord&&!B.dead&&Math.hypot(B.x-P.x,B.y-P.y)<MUSIC.near)loadTape('glord');
 }
}
setInterval(updMusic,200);

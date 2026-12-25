# Puts the parts in src/ together into one index.html
#   python3 build.py                     the whole game
#   python3 build.py out.html r3         only the core and region r3, written to out.html (for testing one region)
import os,sys,glob,hashlib,re,subprocess
here=os.path.dirname(os.path.abspath(__file__));d=os.path.join(here,'src')
out=sys.argv[1] if len(sys.argv)>1 else os.path.join(here,'index.html')
only=sys.argv[2:]
regions=[os.path.basename(p) for p in sorted(glob.glob(os.path.join(d,'r[0-9]*.js')))]
if only: regions=[r for r in regions if any(r.startswith(o) for o in only)]
parts=['page-head.html','page-body.html','1-tune.js','2-setup.js','3-world.js','4-paint.js','5-game.js','motion.js','kit.js']+['monsters.js','sight.js','bones.js','tricksters.js','rare.js','streak.js','moves.js','badges.js','stance.js','crit.js','stan.js','again.js','mama.js','rusty.js','bogey.js','echo.js','clawdia.js','hungry.js','turbo.js','doublebogey.js','queen.js','thirdecho.js','citymonsters.js','krankor.js','invader.js','weaponup.js','gun.js','crawl.js','sparkles.js','home.js','portal.js']+regions+['packs.js','roam.js','lights.js','fallcard.js','radio.js','gossip.js','thanks.js','quests.js','juice.js','lamp.js','sash.js','hats.js','home-eli.js','crow.js','6-ui.js','bigmap.js','jumps.js','hero.js','felled.js','tada.js','backup.js','backup-eli.js','songs.js','clips.js','sound.js','tracks.js','music.js','traps.js','news.js','update.js','playlog.js','9-art.js']
html=''.join(open(os.path.join(d,p)).read()+'\n' for p in parts)+'}\n</script>\n</body></html>\n'
# the recorded fight sounds go inside the page, so the game stays one file
html=html.replace('__CLIPS__',open(os.path.join(d,'clips.txt')).read())
# the version: a short code worked out from the game itself, so it changes when the game does. update.js explains what it's for
version=hashlib.sha256(html.encode()).hexdigest()[:10];html=html.replace('__VERSION__',version)
open(out,'w').write(html)
if len(sys.argv)<2:
    open(os.path.join(here,'version.txt'),'w').write(version+'\n')
    # the list of what's new, for players who still have an older game open (news.js)
    news=re.search(r'const RELEASES=(\[.*?\n\]);',html,re.S)[1]
    news=subprocess.run(['node','-e','console.log(JSON.stringify('+news+'))'],capture_output=True,text=True,check=True).stdout
    open(os.path.join(here,'news.json'),'w').write(news)
print(out,len(html.splitlines()),'lines',len(html)//1024,'KB',regions)

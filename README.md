# Eli vs. Glord

Play it: https://joshmcx.github.io/maplewood/

A top-down adventure game that runs in the browser, on phones, iPads and computers. The town of Maplewood has been swallowed by a goofy monster realm. Explore streets, woods, farms and a downtown, find two lost cats, solve puzzles, and take on Glord, King of the Gloom.

It is plain JavaScript drawn on a canvas, with no libraries.

## Change the game

`index.html` is the finished game. Don't edit it by hand. Change a file in `src/`, then run `python3 build.py` to put the parts back together.

| File in src/ | What's in it |
|---|---|
| `1-tune.js` | numbers that are easy to change: weapons, monsters, health. Start here |
| `2-setup.js` | the canvas, screen size and landscape mode |
| `3-world.js` | the old town's layout, the big roads, bumping into things |
| `4-paint.js`, `9-art.js` | how the ground and characters are drawn |
| `5-game.js`, `6-ui.js` | Eli, monsters, Glord, screens and the map |
| `hero.js` | the big drawing of Eli for the title screen and the big moments |
| `tada.js` | the big moment when Eli finds a weapon or wins a badge, the small pop for a campfire upgrade, and the "Upgrade ready" sign |
| `update.js` | the "new version" box: checks the website for a newer game and loads it |
| `news.js` | the What's new card and the list of what changed. Every update gets a line in `RELEASES` |
| `songs.js` | the first music for each boss, as notes: speed, chords, bass, drums and tune. It plays when a boss's piece in `music/` can't be fetched |
| `music.js` | the music and the background sounds: which piece plays where, how loud, and how it fades |
| `tracks.js` | the list of pieces in `music/`, made by a script |
| `sound.js` | every sound effect, how each weapon sounds (`WEAPONSOUND`), the Sound switch, and which song plays when |
| `clips.js`, `clips.txt` | the sounds for fighting, all in one mp3 (saved as text), and where each one sits in it. `CREDITS.md` says which were made with AI and who recorded the others |
| `backup.js`, `backup-eli.js` | Save a copy and Bring one back: the save as a small file you keep yourself |
| `playlog.js` | the play log: counts how you play, on your device only. You can see it, share it, erase it or turn it off on the title and pause screens |
| `motion.js` | what makes moving and hitting feel good |
| `kit.js` | building blocks for places: rooms, notes, animals, cats, saving |
| `monsters.js`, `packs.js`, `badges.js` | tricky monsters, groups of monsters, badges |
| `radio.js` | the walkie-talkie: what Maya, Jun and Dev say after a campfire. Add your own talks |
| `gossip.js` | what monsters say to each other when they haven't seen Eli. Add your own jokes |
| `thanks.js` | what stays different after a boss is beaten: drawings from the kids, and flowers |
| `roam.js` | groups of monsters that go for walks |
| `lights.js` | the lights in the school gym, and who turns them off |
| `fallcard.js` | who got Eli, and how close it was |
| `bigmap.js`, `jumps.js` | the big map on the pause screen, and the shortcuts in the campfire menu |
| `sash.js` | the hidden third badge slot |
| `gun.js` | guns: the Goozooka, the parts that change how it shoots, and the hidden jars. Change the numbers at the top |
| `mama.js` | Mama Wobble, the boss of Whisper Woods. Change her numbers at the top |
| `rusty.js` | Old Rusty, the boss of the farms. Change his numbers at the top |
| `bogey.js` | Big Bogey, the boss of Downtown. Change his numbers at the top |
| `echo.js` | Echo Echo, the boss of the Gloomlands. Change her numbers at the top |
| `clawdia.js` | Clawdia, the boss of Barnacle Bay. Change her numbers at the top |
| `portal.js` | the swirl over the gym: shut while Glord is around, then the way to the Fallen City and back. Also how the pause map shows the city |
| `citymonsters.js` | the monsters of the Fallen City (Rat, Flapper, Sidewalk Golem) and how tough everybody is over there. Numbers at the top |
| `krankor.js` | Krankor, the Rust Titan, the boss of the Fallen City. Numbers at the top |
| `r8-city.js` | the Fallen City itself: streets, towers, shops, the park, the stadium |
| `stance.js` | knocking big monsters to one knee, and the critical hit after it |
| `stan.js` | Slowpoke Stan, the boss of Old Town. Change his numbers at the top |
| `again.js` | bosses who come back once after Glord is gone, at level 50 and up, with a new trick (Wide-Awake Stan is in here, the others have their own files), and the tall purple smoke that leads to them. Numbers at the top |
| `hungry.js` | Hungry Mama, the comeback of Mama Wobble: she swallows Eli whole. Numbers in `HUNGRY` |
| `turbo.js` | Turbo Rusty, the comeback of Old Rusty: three straw hats, and only one is him. Numbers in `TURBO` |
| `doublebogey.js` | Double Bogey, the comeback of Big Bogey: a giant golf ball. Numbers in `DOUBLE` |
| `queen.js` | Queen Clawdia, the comeback of Clawdia: a light that goes around, and shells that stop it. Numbers in `QUEEN` |
| `thirdecho.js` | Echo Echo Echo, the comeback of Echo Echo: a mirror of Eli. Numbers in `THIRD` |
| `sparkles.js` | the trails of gold sparkles around a campfire Eli hasn't lit yet, so he can find it. Numbers at the top |
| `felled.js` | The big gold words when Eli beats a boss |
| `r1` to `r5` | the regions: Old Town, Whisper Woods, Honeydew Farms, Downtown, the Gloomlands |
| `r6-puzzles.js` | the ten puzzles |

Progress is saved in the browser you play in, so each device has its own save. To move a save or keep it safe, use Backup on the title or pause screen.

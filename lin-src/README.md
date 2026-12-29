# Lin's street game: source

This folder is the newest source of https://ilkegits.github.io/moka/lin/ . Everything in `../lin/` is made from it, so change things here, not there.
The older `game-lin` folder on ilkem's PC does not have the changes from December 2026.

- Build: `npm install`, then `node build.mjs`. It writes `../lin/` and names lines without a voice or a word meaning.
- `src/` is joined in number order into one scope. World: 10 to 41 (34 is the bridge, the Pudong streets, the office, hot pot and the railway station; 35 is the ring of streets that closes the city; 36 is the river cafe, the plaza and the Pearl Tower, after photos; 37 is the bazaar, Nanjing Road and the round brick house, 38 is Yu Garden, after photos; 39-jingan is Jing'an Temple between North street, West road and the square, after photos, its steps are a raised floor, `hill`; 39-traffic is the traffic). **No street may just stop**: every new one has to come out on another street at both ends. Jobs and shops: 40 to 58. Camera: 80. Talking: 84, 85 (what people understand and answer, "In English"), 88. Bikes, ferry, tower: 86. Levels: 87 (1 to 9 are written, then they go on by themselves). Your look: 89.
- New lines: write them in `data/new-lines.txt`, `nouns.txt` or `phrases.txt`, then `python lines.py` (needs pypinyin, jieba), `python voices.py` (needs edge-tts), `python fonts.py <Noto Sans SC ttf>`, and build. If the text of a line changes, delete its old clip in `../lin/voice/` first.

Rules from ilkem: no answer lists; talks start with a button; the microphone starts only on a tap; the camera never looks inside houses; the camera keeps the distance the player pinched, and only comes closer while a building is in the way (ilkem, 28 December 2026: parts of buildings must never disappear); a bike is always faster than running; the HSK onboarding is designed together with ilkem.
- Trains: two trains take turns once a minute (80, `slide`). Track 1 is Beijing, which you can ride. Track 2 goes to Suzhou and Hangzhou in turn; those cities do not exist yet. The departure boards count the real minutes to the next train, so always 1 or 2.
- Night (41): `Q.tod` is the second of a ten-minute day, `Q.when` the player's choice in Settings ("" by itself, day, night). One number, `NIGHT.nt`, dims the shared shading in 70. Light comes from one picture of the town from above (`lightMap`, made at the start from every lantern, lamp and shop front) and from lit versions of the painted windows and signs (`nightPictures`, made from the pictures by their colours). A new painted wall with windows: add its name to `PANES`. A new shop front: name it `sh_...`, `front_...` or `bz_shop...`. A new plain colour that should shine: add it to `EMIT` and draw it with glow. Street lamps stand along every `asphalt` ground by themselves.
- Traffic (39): 10 cars and 4 motorcycles, not more (ilkem: "not too many"). They drive on the right on two round trips through the tunnel, stop at the lights, for each other and for people, and touch nobody. Nothing may stand in their lanes: keep parked cars, posts and the routes of people (99) out of them, and use `onLane(x, z)` for things that are put somewhere by chance.

## Camera and houses, cars, falling in the water
- Nothing of a building is ever cut or hidden. 42-camera.js: the town is stored once as cubes of 25 cm (`AIRMAP`, from everything drawn before `mergeAll`), and `steady` keeps the camera calm (ilkem, 29 December 2026: "too volatile, I want stability"): it holds the pinched distance, lets gates and corners pass by, looks over a low house or dips under a gate before it comes closer, and slides, never jumps. `swing` brings it round behind the back, at a corner a little later, so it does not hit the corner house. Looking further ahead than a quarter of a second made it restless again. Thin things (posts, bamboo, railings) are no obstacle and are only left out within 1.1 m of the lens. A tree in the way goes as a whole (`treesAway`).
- Talks: `talkSide` picks the side to look from, as near to the player as possible, with nothing in front of the person. For that `AIRMAP.slim` keeps the posts, pillars, signs and trees that are no obstacle while walking. Spots with their own `cam` do not use it.
- Cars are always whole (`CARMAT`). Only the one the camera is inside of is not drawn.
- 43-splash.js: riding a bike over the open end of a ferry pier is a fall into the river, then back at the last dry place (`S.dry`).
- While walking only the goal line stands at the top. Level and money are in the Missions panel; the money shows for 4.5 s when it changes.

## The way, bikes, taxis
- 44-nav.js: the way to the goal. The ground is cut into squares of 50 cm and the walk from every square is worked out once per goal, a little in every frame. From it come the words next to the goal ("Left in 18 m", "Turn around"), the big arrow sign at the next corner or crossing (drawn over everything, `top`), and the line on the map, which is made new each time the map opens. New ground, blocks and posts count by themselves.
- 86-rules.js: `NOBIKE` lists where bikes are not allowed. A gate has the guard (one man, who always stands at the gate nearest to the player) and a sign, and the fine is 10 yuan, 5 for who says sorry; walking away still costs it. A shop only tells you, and puts the bike outside.
- 86-taxi.js: stop any taxi that comes towards you, or take the one that waits on the Bund, and say a place from `CABTO`. The ride is the real car on its real round, with the middle left out. It stops at the kerb with the shortest walk to the goal, so a place far from every road still works. The waiting driver has a job (54); each round gives one free ride (`Q.free`).
- `font/zx.woff2` holds only the character of "fine", which the main font file does not have.

## The red box, and eating
- `91-redbox.js` is one story in four parts, told over three street phones. ilkem wants missions that pull you in, the way GTA 2 did (feeling only, nothing copied): somebody unknown calls, every part has one thing to DO (follow, race, find, chase), every part turns out differently from what you were told, and the last choice is the player's and has a result that stays (`Q.bx.end`: both, home, sold). New missions should do the same, not only "go there and say this".
- `Q.bx.s` is the step (`RB`), `Q.bx.on` whether the arrow follows the story. Small jobs and the Go buttons of the levels switch it off, the Go button of the red box switches it on. What moves (`S.tail`, `S.race`, `S.flee`) starts again from the last step after a reload.
- During a race the arrow stays away until the last 9 seconds: the place is in what the voice says. After a lost race there are 10 more seconds. While looking for the man there is no arrow at all.
- The five people of the story (`BX_LOOKS`) stand far outside the town when they are not needed. The unknown caller has the baker's voice, only deeper: that is the clue.
- `92-eat.js`: the Eat, Drink or Open button at the bottom, and "Eat it now" on the card after buying. What a mission still needs is never offered (`promised`: `has` and `need` of a step, or `keep` when the step only looks at it). Eating makes you 14% faster for a minute (`S.full`).

## The basketball court
- `95-hoops.js`: walk onto the court in Pudong and the ball rolls to Lin; a tap that does not slide (or the space bar) shoots at the hoop he looks at. The ball really flies, and rim, board, floor and fence push it. What goes in depends on the distance and on standing still: 1.5 m always, 3 m about 9 in 10, 5 m half, 8 m a quarter (`letGo`, `off`).

## Lin's phone
- `93-phone.js` is the phone itself: messages, contacts and calls. The button stands above the eye, with a dot for what is new; P opens it. Nobody starts to talk by himself: a call rings, and the player answers with a tap (or lets it be, then it rings again later).
- Everybody you have talked to is a contact (`metBy`), and you can call and just chat. While you are on the phone `S.call` is set: the camera looks at Lin, the other voice goes through the telephone filter (`onPhone`), except for whoever stands next to him (`S.call.here`).
- The faces and photos are pictures of the town itself, drawn once more from another place (`shoot`). `only` = who may be in it.
- `94-calls.js` has the three stories that start on the phone. `Q.ph.wn`, `Q.ph.ph`, `Q.ph.kai` are their steps, `Q.ph.on` says which of them the arrow follows, `wne`, `phe`, `kaie` how they ended. Messages about the ending come later (`later`).
  - The wrong number (from level 2): a boy describes what he sees; he is Grandma's grandson and doesn't want to go home.
  - Somebody is watching you (after The red box): photos of you, a place to recognise, and Granny Li's daughter. She is the unknown woman from the end of The red box.
  - She looks at her watch (from level 5): flowers for Meimei's birthday, which is not her birthday.
- There is no arrow where the clue is in what somebody says; it comes after a lost try or after a good minute (`helped`). A clock (`S.clock`) only runs while you walk. When it is over the same person calls again and you get more time.
- Whoever comes with you walks in your footsteps (`S.mate`, `stepMate`).
- A new story: add it to `STORY`, its texts to `phText`, who calls to `due`, and its talks to `phTalk` and `dialStory`.

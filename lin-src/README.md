# Lin's street game: source

This folder is the newest source of https://ilkegits.github.io/moka/lin/ . Everything in `../lin/` is made from it, so change things here, not there.
The older `game-lin` folder on ilkem's PC does not have the changes from December 2026.

- Build: `npm install`, then `node build.mjs`. It writes `../lin/` and names lines without a voice or a word meaning.
- `src/` is joined in number order into one scope. World: 10 to 41 (34 is the bridge, the Pudong streets, the office, hot pot and the railway station; 35 is the ring of streets that closes the city; 36 is the river cafe, the plaza and the Pearl Tower, after photos; 37 is the bazaar, Nanjing Road and the round brick house, 38 is Yu Garden, after photos; 39-jingan is Jing'an Temple between North street, West road and the square, after photos, its steps are a raised floor, `hill`; 39-market is the west of Pudong: market street with a food stall, river walk, old lane, back lane and garden, test `tests/market.mjs`; 39-traffic is the traffic). **No street may just stop**: every new one has to come out on another street at both ends. Jobs and shops: 40 to 58. Camera: 80. Talking: 84, 85 (what people understand and answer, "In English"), 88. Bikes, ferry, tower: 86. Levels: 87 (1 to 9 are written, then they go on by themselves). Your look: 89.
- New lines: write them in `data/new-lines.txt`, `nouns.txt` or `phrases.txt`, then `python lines.py` (needs pypinyin, jieba), `python voices.py` (needs edge-tts), `python fonts.py <Noto Sans SC ttf>`, and build. If the text of a line changes, delete its old clip in `../lin/voice/` first.

Rules from ilkem: no answer lists; talks start with a button; the microphone starts only on a tap; the camera never looks inside houses; the camera keeps the distance the player pinched, and only comes closer while a building is in the way (ilkem, 28 December 2026: parts of buildings must never disappear); a bike is always faster than running; the HSK onboarding is designed together with ilkem.
- Trains: two trains take turns once a minute (80, `slide`). Track 1 is Beijing, which you can ride. Track 2 goes to Suzhou and Hangzhou in turn; those cities do not exist yet. The departure boards count the real minutes to the next train, so always 1 or 2.
- Night (41): `Q.tod` is the second of a ten-minute day, `Q.when` the player's choice in Settings ("" by itself, day, night). One number, `NIGHT.nt`, dims the shared shading in 70. Light comes from one picture of the town from above (`lightMap`, made at the start from every lantern, lamp and shop front) and from lit versions of the painted windows and signs (`nightPictures`, made from the pictures by their colours). A new painted wall with windows: add its name to `PANES`. A new shop front: name it `sh_...`, `front_...` or `bz_shop...`. A new plain colour that should shine: add it to `EMIT` and draw it with glow. Street lamps stand along every `asphalt` ground by themselves.
- Traffic (39): 10 cars and 4 motorcycles, not more (ilkem: "not too many"). They drive on the right on two round trips through the tunnel, stop at the lights, for each other and for people, and touch nobody. Nothing may stand in their lanes: keep parked cars, posts and the routes of people (99) out of them, and use `onLane(x, z)` for things that are put somewhere by chance.

## Camera and houses, cars, falling in the water
- Nothing of a building is ever cut or hidden. 42-camera.js: the town is stored once as cubes of 25 cm (`AIRMAP`, from everything drawn before `mergeAll`).
- **The camera never goes up or down by itself** (ilkem, 29 December 2026: "the camera keeps going to the top, it's so volatile"). Height is the player's. But a house between Lin and the lens must be rare and short (ilkem, 30 December 2026), so the camera goes round it **sideways only**: while he walks `swing` settles on the nearest side near his back with a free view, and when he stands `unblock` walks round him after 0.35 s, once, and stays there. With a free view it never moves by itself, and two fingers always win. Where no side is free (`ARM.shut`), `steady` comes closer along the same line. `SHAPE` in 80-step-draw.js, the calm dotted shape, is only for the moments in between. Do not add tilting or rising over roofs again. Measure any change on recorded walks, on views turned by hand and standing still all over town: up/down travel must stay 0, hidden time and in/out travel low.
- Thin things (posts, bamboo, railings) are no obstacle and are only left out within 1.1 m of the lens. A tree in the way goes as a whole (`treesAway`).
- Directions: no plain left/right triangles at the screen edges (ilkem, 29 December 2026). Only navigation arrows: the bent arrow in the goal line and the sign at the corner.
- `version.txt`: the page asks for it when it opens and loads the newest version, because browsers keep the old page for ten minutes.
- The river tunnel: `intoTunnel` lets Lin walk into the dark while the camera stays outside, then he stands in front of the other mouth. `AIRMAP` has to reach over every street (South street, z 168, was once outside it).
- Talks: `talkSide` picks the side to look from, as near to the player as possible, with nothing in front of the person. For that `AIRMAP.slim` keeps the posts, pillars, signs and trees that are no obstacle while walking. Spots with their own `cam` do not use it.
- Cars are always whole (`CARMAT`). Only the one the camera is inside of is not drawn.
- 43-splash.js: riding a bike over the open end of a ferry pier is a fall into the river, then back at the last dry place (`S.dry`).
- While walking the goal line, the menu and the view button stand at the top. Level and money are in the Missions panel; the money shows for 4.5 s when it changes.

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
- `93-phone.js` is the phone itself: messages, contacts and calls. The button stands in the row at the bottom, with a number for what is new; P opens it. Nobody starts to talk by himself: a call rings, and the player answers with a tap (or lets it be, then it rings again later).
- Everybody you have talked to is a contact (`metBy`), and you can call and just chat. While you are on the phone `S.call` is set: the camera looks at Lin, the other voice goes through the telephone filter (`onPhone`), except for whoever stands next to him (`S.call.here`).
- The faces and photos are pictures of the town itself, drawn once more from another place (`shoot`). `only` = who may be in it.
- `94-calls.js` has the three stories that start on the phone. `Q.ph.wn`, `Q.ph.ph`, `Q.ph.kai` are their steps, `Q.ph.on` says which of them the arrow follows, `wne`, `phe`, `kaie` how they ended. Messages about the ending come later (`later`).
  - The wrong number (from level 2): a boy describes what he sees; he is Grandma's grandson and doesn't want to go home.
  - Somebody is watching you (after The red box): photos of you, a place to recognise, and Granny Li's daughter. She is the unknown woman from the end of The red box.
  - She looks at her watch (from level 5): flowers for Meimei's birthday, which is not her birthday.
- There is no arrow where the clue is in what somebody says; it comes after a lost try or after a good minute (`helped`). A clock (`S.clock`) only runs while you walk. When it is over the same person calls again and you get more time.
- Whoever comes with you walks in your footsteps (`S.mate`, `stepMate`).
- A new story: add it to `STORY`, its texts to `phText`, who calls to `due`, and its talks to `phTalk` and `dialStory`.

## What pulls you back in (ilkem, 29 December 2026: "make it hella addictive", then "all" eight ideas)
- `95-heat.js`, guards after you: a bike in a garden (after the first, explained fine), running into three people in a minute, a taxi not paid. They see you or not (`sees`); out of sight for some seconds, other clothes or a door nobody saw you take ends it (`gotAway`). A second guard comes from the front. When one gets you, you talk: every good answer makes the fine smaller (`FINES`), an excuse from last time makes it no better (`Q.exc`). Lin runs a little faster than they do, a bike much faster.
- `96-courier.js`, deliveries: the order is only spoken (and in the phone). Shop, place, colour of the clothes. Each in a row pays more (`CR_PAY`), one mistake or too late loses the pot, after each one you take it or go on. The clock is worked out from the real way. Shops where bikes are not allowed can't be in `CR_SHOPS`.
- `97-wants.js`, dear things and haggling: scooter, flat on the Bund, golden shirt (`SELL`). Something kind, then ask, then walk away once. Asking too often or a silly price twice closes the shop until the next day. The door without a name in the old lane opens for the word of the day (`PASS`), which two people whisper at the bazaar at night.
- `98-twin.js`: "Don't go home tonight" (from level 3, rings only at night, three endings), and the first minute of a new game (`opening`): a man pushes the red box into Lin's hands and you run. Old saves never see it. Whoever stands near the camera in a scene must be in `inScene`, otherwise the talk camera hides them.
- People remember: lie to the baker and everything costs 2 more until you say sorry (`Q.lied`), the next taxi wants the old fare first (`Q.debt`), Xiaoyu tells you where the guards are unless you were mean to her (`Q.mean`).
- Never add anything that punishes a missed day.
- Tests without a browser: `tests/` (see `tests/sim.mjs`): the whole game runs in Node with a fast clock, only the drawing is left out. `node tests/build.mjs`, then `node tests/heat.mjs` and so on.

## Hair and hats
- `88-hair-hats.js` holds the shapes: `CUTS` (short, buzz, bald, curtain, bob, bun) and `HATS` (cap, beanie, bucket, straw, beret, headphones). `headOf(cut, hat)` makes a head once, when it is first chosen. `line` of a hat = from where down the hair shows; every hat has to fit every haircut.
- `89-avatar.js` is the screen (tabs Hair, Hat, Skin, Eyes) and the colours. Hats are drawn in `HA` and `HB` and changed to the colour picked. A new haircut or hat needs one shape in 88 and one name in `LOOK_SETS`. The twin (98) always has the player's hair and hat.

## The screen (ilkem's pick, 30 December 2026)
ilkem chose from pictures: walking = a mix of "Lin's phone" and "Round map", menu and look = "Round map". Keep the red, the gold line, the dark brown edge, Satoshi and square corners.
- `83-screen.js`. Walking: one block at the bottom, 120 high. Left the square map with the live way (`#way`, `drawMini`; up is where you look; a tap opens the big map). Next to it the big button (`#act`, `actLabel`) and under it a row that never moves: the thing to eat (`#eat`, its own picture) and the phone (`#cell`), which takes the whole row when there is nothing to eat. On a bike `#eyes` is "Get off" in that row. Top right the menu (`#more`) and the view (`#eyes`).
- **No round buttons, nothing that floats above the block, no map as a tall phone** (ilkem, 30 December 2026).
- Menu: `bar(k)` shows the four tabs over `#log`, `#map`, `#set`; the look screen has only the cross. Every panel opens through its own function (`openLog`, `openMap`, `avatar`, `openSet`), and `onward` closes them all.
- Missions: a tap chooses (`pick`), the big button does it. What you are doing now is chosen when it opens.
- Small pictures: `itemPic` for things, `headPic` (88) for hair and hats. They are drawn without the game's own renderer.

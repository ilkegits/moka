# Lin's street game: source

This folder is the newest source of https://ilkegits.github.io/moka/lin/ . Everything in `../lin/` is made from it, so change things here, not there.
The older `game-lin` folder on ilkem's PC does not have the changes from December 2026.

- Build: `npm install`, then `node build.mjs`. It writes `../lin/` and names lines without a voice or a word meaning.
- `src/` is joined in number order into one scope. World: 10 to 39 (34 is the bridge, the Pudong streets, the office, hot pot and the railway station; 35 is the ring of streets that closes the city; 36 is the river cafe, the plaza and the Pearl Tower, after photos; 37 is the bazaar, Nanjing Road and the round brick house, 38 is Yu Garden, after photos; 39 is the traffic). **No street may just stop**: every new one has to come out on another street at both ends. Jobs and shops: 40 to 58. Camera: 80. Talking: 84, 85 (what people understand and answer, "In English"), 88. Bikes, ferry, tower: 86. Levels: 87 (1 to 9 are written, then they go on by themselves). Your look: 89.
- New lines: write them in `data/new-lines.txt`, `nouns.txt` or `phrases.txt`, then `python lines.py` (needs pypinyin, jieba), `python voices.py` (needs edge-tts), `python fonts.py <Noto Sans SC ttf>`, and build. If the text of a line changes, delete its old clip in `../lin/voice/` first.

Rules from ilkem: no answer lists; talks start with a button; the microphone starts only on a tap; the camera never looks inside houses; the camera keeps the distance the player pinched and never zooms by itself (things in the way fade out instead); a bike is always faster than running; the HSK onboarding is designed together with ilkem.
- Trains: two trains take turns once a minute (80, `slide`). Track 1 is Beijing, which you can ride. Track 2 goes to Suzhou and Hangzhou in turn; those cities do not exist yet. The departure boards count the real minutes to the next train, so always 1 or 2.
- Traffic (39): 10 cars and 4 motorcycles, not more (ilkem: "not too many"). They drive on the right on two round trips through the tunnel, stop at the lights, for each other and for people, and touch nobody. Nothing may stand in their lanes: keep parked cars, posts and the routes of people (99) out of them, and use `onLane(x, z)` for things that are put somewhere by chance.

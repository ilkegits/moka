# Lin's street game: start here

A 3D language game for the phone, live at https://ilkegits.github.io/moka/lin/ . ilkem decides the look and the missions.
Read this page, then only the one file in `docs/` that fits the work. Do not read all of them, and do not read a whole source file to find one thing.

## Where things are
Source is `lin-src/`; `lin/` is made from it, never edit that by hand. `src/*.js` are joined in number order into **one scope**: search a new top-level name before you use it, an old one is replaced without a word.

| Work on | Files in `src/` | Read | Check |
|---|---|---|---|
| Camera, walls, what hides Lin | 42-camera, 42-hidden, 70-world, 80-step-draw | docs/camera.md | `camera` |
| Camera indoors | 42-room-camera, 32-homes | docs/camera.md | `rooms` |
| Jing'an Temple | 39-jingan, 42-temple-camera | docs/jingan-temple.md | `temple` |
| Suzhou, train, boat | 39-suzhou*, 86-suzhou* | docs/suzhou.md | `suzhou` |
| City plan, ordinary streets, bridges, river | 05, 06, 40-streets, 40-bridges, `tools/city.py` | docs/shanghai-map.md | `map` |
| 1000 Trees, Suzhou Creek | 38-trees | docs/shanghai-map.md | `trees` |
| Yu Garden, bazaar, City God Temple | 37-landmarks, 38-garden, 38-yu | docs/shanghai-map.md | `yu` |
| Nanjing Road / People's Square, banks | 38-nanjing / 38-square | docs/shanghai-places.md | `nanjing` / `square` |
| Huaihai, Anfu, Madang Road | 10, 30, 31, 38-huaihai, 38-madang | docs/shanghai-places.md | `places` |
| Pudong | 34, 35, 36, 38-lujiazui, 39-market | docs/shanghai-places.md | `pudong` |
| Arrow, way, map, pin, resume | 44-nav, 45-pin, 46-spot, 90-panels | docs/getting-around.md, docs/suzhou.md (pin) | `pin` |
| Cars, taxi / bikes, guards | 39-traffic, 86-taxi / 86-bikes, 86-rules, 95-heat | docs/getting-around.md, docs/missions.md | `traffic` / `chases` |
| Night | 41-night | docs/getting-around.md | pictures with `NIGHT=1` |
| Levels and missions | 87; 91 red box, 94 calls, 96 kite, courier, school, 97 haggling, 98 twin | docs/missions.md | `story`, `kite`, `courier`, `school`, `twin` |
| Phone, talking, understanding | 93-phone; 84-talk, 85-brain, 88-meet | docs/missions.md | `story`, `shops` |
| Shops, goods, eating | 54 to 58, 92-eat | docs/missions.md | `shops`, `eating` |
| Screen, menus, looks | 83-screen, 90-panels, 88-hair-hats, 89-avatar, style.css | docs/screen-and-looks.md | `story` + pictures |
| People and their walks / start, save | 20-people, 99-main / 82-audio (`SAVE_KEY`) | | `story` |

## Working cheaply
- Find things with `grep -n` on one or two files, limited (`| cut -c1-200 | head -30`), then read only those lines. Lines are long: always cut.
- **One command checks everything**: `node tools/check.mjs` builds, picks the tests that fit the changed files, and prints only what broke. Name areas or tests to choose (`node tools/check.mjs camera "spot sea"`), `--list` shows the choice, `--all` runs all 50 (for a change to shared parts; over an hour).
- Each test needs one to several minutes, because the town is built first. Run it in the background and wait for the note; do not poll.
- Pictures: `node tools/check.mjs --pic name@x@z@yaw[@height@zoom] ...` puts up to 12 on one sheet, `out/sheet.jpg`. That runs no tests; `--auto --pic ...` does both. Look at that one picture, not at single ones. yaw 0 is north, 3.14 south, 1.57 west. Motion is judged from frames, not from a still.
- One check at a time on this laptop; the command waits for another one by itself.
- Lines marked KNOWN failed before too. Anything else red is yours.

## Rules from ilkem
- No answer lists or multiple choice. Talks start with a button, the microphone only on a tap. No badges, never punish a missed day.
- The camera never looks inside houses from the street and keeps the distance the player pinched. A bike is always faster than running.
- Walls are solid and always drawn, never see-through (only exception: the far view after the player's own pinch). The camera never jumps closer; it turns first and zooms last. Two fingers always win.
- No street may just stop. What stops Lin must be something you can see. Big places get real upper floors.
- A tap on the map never moves the player.
- Keep the look: red, gold line, dark brown edge, big sharp dots, Satoshi, square corners. No round buttons. Never smooth or average the picture.
- References and photos are for the feeling: no brands, no copied characters. Pictures first for a new look or a film; build the one ilkem picks.
- A mission needs an unknown, one clear thing to do, a turn, and a choice that stays.
- The HSK onboarding and the game's name are designed together with ilkem. Do not build them alone.

## Work and publish
1. `git fetch`, `git status`. Clean: `git pull --ff-only`. If there are changes that are not yours, another session is working here: make your own copy (`git worktree add --detach ../lin-work/<name> origin/main`, then `npm ci` in its `lin-src`) and remove it with `git worktree remove` at the end.
2. Change, then `node tools/check.mjs`. New place: also `ground`, and compare the triangles drawn with the live version.
3. Finished and checked work goes live without asking: commit named files (`Lin's street game: what changed`), fetch and rebase, build again when others changed something, then
   `git -c credential.helper= -c credential.helper='!gh auth git-credential' push origin HEAD:main`
   Then wait until https://ilkegits.github.io/moka/lin/version.txt equals `lin/version.txt`. Never force-push. This folder holds only the game's part of the repo; leave the rest alone.
4. New lines: write them in `data/new-lines.txt`, `nouns.txt` or `phrases.txt`, then `python lines.py`, `python voices.py`, `python fonts.py <Noto Sans SC ttf>`, build. If a text changes, delete its old clip in `../lin/voice/` first.
5. Write down what the next person needs in the fitting `docs/` file: how it works now, short, and take out what is no longer true. History belongs in the commit message. A new source file gets a row above and an area in `tools/check.mjs`.

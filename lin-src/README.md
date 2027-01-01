# Lin's street game: source

This folder is the newest source of https://ilkegits.github.io/moka/lin/ . Everything in `../lin/` is made from it, so change things here, not there.
The older `game-lin` folder on ilkem's PC does not have the changes from December 2026.

- Build: `npm install`, then `node build.mjs`. It writes `../lin/` and names lines without a voice or a word meaning.
- New lines: write them in `data/new-lines.txt`, `nouns.txt` or `phrases.txt`, then `python lines.py` (needs pypinyin, jieba), `python voices.py` (needs edge-tts), `python fonts.py <Noto Sans SC ttf>`, and build. If the text of a line changes, delete its old clip in `../lin/voice/` first.

Rules from ilkem: no answer lists; talks start with a button; the microphone starts only on a tap; the camera never looks inside houses; the camera keeps the distance the player pinched, and comes closer when a wall or roof is in the way, like in Roblox; walls are solid and always drawn, never see-through (ilkem, 30 December 2026); a bike is always faster than running; the HSK onboarding is designed together with ilkem.

**The guide is [AGENTS.md](AGENTS.md)**: where things are, how to check, the rules. Details by subject are in `docs/`.

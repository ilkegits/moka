# The screen, menus, hair and hats

## The screen (ilkem's pick, 30 December 2026)
ilkem chose from pictures: walking = a mix of "Lin's phone" and "Round map", menu and look = "Round map". Keep the red, the gold line, the dark brown edge, Satoshi and square corners.
- `83-screen.js`. Walking: one block at the bottom, 120 high. Left the square map with the live way (`#way`, `drawMini`; up is where you look; a tap opens the big map). Next to it the big button (`#act`, `actLabel`) and under it a row that never moves: the thing to eat (`#eat`, its own picture) and the phone (`#cell`), which takes the whole row when there is nothing to eat. On a bike `#eyes` is "Get off" in that row. The menu (`#more`) ends that row. Top right the money (`#purse`), always there while walking. First or third person is chosen in Settings (`#pov`); `#eyes` shows only as Get off, Skip and Go down.
- **No round buttons, nothing that floats above the block, no map as a tall phone** (ilkem, 30 December 2026).
- Menu: `bar(k)` shows the four tabs over `#log`, `#map`, `#set`; the look screen has only the cross. Every panel opens through its own function (`openLog`, `openMap`, `avatar`, `openSet`), and `onward` closes them all.
- Missions: a tap chooses (`pick`), the big button does it. What you are doing now is chosen when it opens.
- Small pictures: `itemPic` for things, `headPic` (88) for hair and hats. They are drawn without the game's own renderer.

## Hair and hats
- `88-hair-hats.js` holds the shapes: `CUTS` (short, buzz, bald, curtain, bob, bun) and `HATS` (cap, beanie, bucket, straw, beret, headphones). `headOf(cut, hat)` makes a head once, when it is first chosen. `line` of a hat = from where down the hair shows; every hat has to fit every haircut.
- `89-avatar.js` is the screen (tabs Hair, Hat, Skin, Eyes) and the colours. Hats are drawn in `HA` and `HB` and changed to the colour picked. A new haircut or hat needs one shape in 88 and one name in `LOOK_SETS`. The twin (98) always has the player's hair and hat.

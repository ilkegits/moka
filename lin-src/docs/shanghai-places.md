# Nanjing Road, People's Square, Huaihai Road, Madang Road

## Huaihai Road, the longer Anfu Road and the skyscraper streets (31 December 2026, after 11 photos)
- `38-huaihai.js`: x 77 to 200, z 24 to 90. Anfu Road (13 m wide here) and Huaihai Road (the Bund goes on) meet at the big crossing in front of the Wukang Mansion, where Anfu Road begins. A lane at x 112 to 119 joins them halfway. South: mall, square with the lattice house, brick lane round to the square, building site.
- The Wukang Mansion is `sh.wukang` in 37, drawn with its nose to the north and turned to the east, 1.25 times as big. It stood at x 66 before.
- `38-lujiazui.js`: x -77 to 77, z 168 to 218. Century Avenue (z 184 to 198) joins both avenues of Pudong. Every tower stands on open ground with gaps to walk through. The city beyond is a thin row of boxes at z 219; Suzhou begins at `SU.from` 220.
- `bigHouses` in 38-huaihai makes houses of any size with shops on each side (`big`, `shops`). Pictures: `python tex_huaihai.py`.
- The grids (41, 42, 44) and `CITY.areas` reach to x 200. A wider town means wider grids and a longer start: measure it.
- Cars: the outer round uses Century Avenue to the east, the inner one South street to the west. Both rounds go on to the big crossing.

## Nanjing Road (rebuilt 1 January 2027: "straight and spacious", after a map and 4 photos)
- `38-nanjing.js`: one straight street without cars from People's Square to the Bund. x 163 to 184.5 (21.5 m wide), z -147 to -36, the hotel with the saucer at the top. Written in **new** coordinates on empty old ground: `NJ` holds the offset (+320, +200), `nanjing()` moves walls, lights and posts along. Three pieces in `PIECES`: `nanjing`, `njtop`, `njend`. None of them is turned or may be moved alone.
- **The middle stays free from end to end.** Trees, lamps with red flags, benches and flower beds stand in two rows at x 168 and 179.5. The little train, the kiosk and the police car stand beside the middle too. The view down the street ends at the Pearl Tower.
- Side streets at z -117 to -106 (North street, from the square) and z -78 to -71. A snack alley (z -95 to -90) goes west to the avenue; the squid stall (`SNACK`, spot `squid`, shop `sq`) sells grilled squid, pan-fried buns and hot tea.
- The clock tower with the watch screen stands on the east side at z -84. The domed store came here from `38-square.js`.
- Walkers: `NJWALKS`. The planner keeps the ways in open (`nanjing`, `njtop` in `tools/city.py`).
- Coloured light on the ground at night: `shine(x, z, colour, how far, how strong)`. Glowing plain colours have to be in `EMIT` (41), walls in floodlight match `flood` there.
- Pictures: `python tex_nanjing.py`. `font/zw.woff2` holds the few characters that the main font lacks. Test: `tests/nanjing.mjs`.

## People's Square and the old banks (31 December 2026, after 9 photos by day)
- `38-square.js`: the two ends of Nanjing Road. `peoplesSquare` (x 40 to 90, z -68 to -19): fountain, museum, metro entrance, clock tower house, and the park with its matchmaking corner. `oldBanks` (x 30 to 56, z 45 to 52): custom house with the clock, pale bank. `waterfront` (x 37 to 62, z 118 to 126): four towers across the river, seen from the Bund.
- The map and the grids reach north to z -71 (44, 86-suzhou-train).
- Pictures: `python tex_square.py`. Test: `tests/square.mjs`.

## Madang Road, the glass arcade and the cafe lane (31 December 2026, after 6 photos of the French Concession)
- `38-madang.js`: x 97 to 196, z 81 to 163, south of the shopping square. Two ways in from the square (x 132 to 136, x 154 to 158). Madang Road (z 100 to 112, no cars), the arcade (x 138 to 146), the cafe lane (z 134 to 146), a lane in the west and the corner street in the east: all of it is loops.
- Pictures: `python tex_madang.py`. Signs are plain words, never a brand from the photos.
- The traffic policeman is the last walker in 99 (`TRAFFICMAN` in 20): keep him last, or change `kind` there. New walkers go before him, and `LATER` grows with them.
- `arch` and `gable` make stone arches and gabled fronts of any size; `planter`, `terrace`, `lantern4` and `wire` are for streets like these.

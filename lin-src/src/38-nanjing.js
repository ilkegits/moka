// Nanjing Road, the big shopping street without cars, from People's Square straight down to the Bund. Built again on 1 January 2027,
// after ilkem's map and four photos: "straight and spacious". 21.5 m wide from wall to wall, and nothing stands in the middle:
// trees, lamps and benches keep to two rows, one along each side.
// Everything in here is written in NEW coordinates (x 151.5 to 191, z -169 at the top to -36 at the Bund); placed() carries it to
// the empty old ground where its three pieces lie (05-layout: nanjing, njtop, njend, all with the same distance NJ).
// West side from the Bund up: white house with red bands, warm stone, red brick with the turret (the photo towards the Bund),
// a street, the tall store with the black board, the snack alley, the house with the needle, North street, the back of People's Square.
// East side: the hotel with the green roof, the long house with the dark dome, a street, the clock tower with the watch on its screen,
// the one in golden light, North street, the store with the dome, the store with the golden roof. At the top: the hotel with the saucer.
var NJ = { x: 320, z: 200, W: 163, E: 184.5 },
  SNACK = { x: 157 + NJ.x, z: -95 + NJ.z }, // the squid stall in the alley, on the old ground
  // who walks here: [the way, where he begins, towards which point, how he looks when he stands], see YUWALKS
  NJWALKS = [
    [[[165.4, -140], [165.4, -119]], 165.4, -130, 1], [[[182.3, -119], [182.3, -144], [176, -145], [182.3, -144]], 182.3, -130, 1],
    [[[171.4, -144], [172.6, -119]], 172, -135, 1], [[[176.4, -119], [175.4, -145]], 176, -125, 1],
    [[[170.4, -38], [170.4, -113]], 170.4, -62, 1], [[[177.6, -113], [177.4, -38]], 177.4, -66, 1],
    [[[165, -113], [165, -79], [174, -74], [165, -79]], 165, -90, 1], [[[172.6, -112], [174.6, -39]], 173.4, -84, 1],
    [[[182.6, -69], [182.6, -40]], 182.6, -50, 1],
  ].map(([w, x, z, ...m]) => [w.map(([a, b]) => [a + 320, b + 200]), x + 320, z + 200, ...m]);
function nanjing(i, tools, sh, my) {
  let lists = [SOLIDS, ROOFS, OPEN, BLOCKS, POSTS, LAMPLIGHT],
    was = lists.map((l) => l.length);
  i.into(NJ.x, 0, NJ.z, 0, () => nanjingRoad(i, tools, sh, my));
  lists.forEach((l, k) => l.slice(was[k]).forEach((r) => {
    let b = [4, 2, 2, 2, 1, 2][k];
    ((r[0] += NJ.x), (r[b] += NJ.z));
    if (k < 4) ((r[1] += NJ.x), (r[b + 1] += NJ.z));
  }));
}
function nanjingRoad(i, tools, sh, my) {
  let { on, ground, face, solid, block, post, open, TREES } = tools,
    { add, plane, mat, flat, lamp } = i,
    { b: house4, mn, lantern, skin, ring, shape, ledge, lid, grow } = sh,
    { cube, bench, stall, goods, board } = my,
    { big: house, pic } = bigHouses(i, tools, sh, my),
    // closes the ground under it too, right up to its walls
    big = (x0, x1, z0, z1, o) => (underHouse(shape(x0, x1, z0, z1, o.r || [0, 0, 0, 0])), house(x0, x1, z0, z1, o)),
    { PI, sin, cos, abs, hypot, round } = Math,
    W = PI / 2,
    G = { glow: 1 },
    WE = NJ.W, EA = NJ.E, MID = (WE + EA) / 2, B0 = 191, A0 = 151.5,
    // the back walls stand a little inside the rim: a wall exactly on it gets lost when the piece is carried to its place
    B = B0 - 0.06, A = A0 + 0.06,
    glow = (c, w, h, d, x, y, z, r = 0) => cube(c, w, h, d, x, y, z, r, { glow: 1, nc: 1 }),
    // light in the air, for the night: colour, how far, how strong
    shine = (x, z, [r, g, b], far = 7, s = 0.8, y = 2.2) => LAMPLIGHT.push([x, y, z, far, r, g, b, s]),
    ORANGE = [1, 0.5, 0.16], PINK = [1, 0.28, 0.72], VIOLET = [0.56, 0.3, 1], CYAN = [0.2, 0.82, 1], RED = [1, 0.26, 0.16], GOLD = [1, 0.76, 0.4],
    // a board that sticks out of a wall, with its picture on both sides; x, z: its middle
    blade = (id, x, y, z, w, h, c = "#1E1A22") => {
      cube(c, w + 0.1, h + 0.1, 0.24, x, y, z);
      for (let s of [1, -1]) pic(id, w, h, x, y, z + s * 0.15, s > 0 ? 0 : PI);
    },
    // a flat sign on a wall that looks to the east (1) or the west (-1)
    flag = (id, x, y, z, w, h, side) => (cube("#1E1A22", 0.16, h + 0.16, w + 0.16, x + side * 0.02, y, z), pic(id, w, h, x + side * 0.13, y, z, side * W)),
    bulbs = (a, b, y, n, c = "#FFD070") => { for (let k = 0; k <= n; k++) glow(c, 0.13, 0.13, 0.13, a[0] + ((b[0] - a[0]) * k) / n, y, a[1] + ((b[1] - a[1]) * k) / n); },
    // upright lines of light on a wall, as the old houses wear them at night
    lines = (x, z0, z1, y0, y1, n, c) => { for (let k = 0; k <= n; k++) glow(c, 0.1, y1 - y0, 0.1, x, (y0 + y1) / 2, z0 + ((z1 - z0) * k) / n); };

  // ================ the ground: pale granite, a light band in the middle, red bands across
  (ground("nj_slab", WE, EA, -147, -36, 0.0215), ground("nj_band", MID - 1.1, MID + 1.1, -146.4, -36.6, 0.0255));
  for (let z = -141; z < -38; z += 12) (ground("nj_red", WE, MID - 1.1, z, z + 1, 0.0245), ground("nj_red", MID + 1.1, EA, z, z + 1, 0.0245));
  for (let [a, c] of [[A0, WE], [EA, B0]]) (ground("nj_slab", a, c, -117, -106, 0.0215), ground("nj_slab", a, c, a < WE ? -78.5 : -77, -71, 0.0215));
  ground("nj_slab", A0, WE, -95, -90, 0.0205);
  (open(163.35, 184.15, -147.05, -35.95), open(A0 - 0.05, WE + 1, -117, -106.3), open(EA - 1, B0 + 0.05, -116.9, -106.3), open(A0 - 0.05, WE + 1, -78.2, -71.3), open(EA - 1, B0 + 0.05, -76.7, -71.3), open(A0 - 0.05, WE + 1, -94.6, -90.35));
  // round house corners: the ground in front of them is open up to the wall. X, Z: the corner if it were square; i, j: the way into the house; r: how round
  for (let [X, Z, i, j, r] of [[WE, -78.5, -1, -1, 3.2], [WE, -71, -1, 1, 2.6], [WE, -106, -1, 1, 2.4], [EA, -77, 1, -1, 2.8], [EA, -71, 1, 1, 2.4], [EA, -117.2, 1, -1, 3.4]])
    for (let k = 1; k <= 6; k++) {
      let u = (k / 6) * r, v = r - Math.sqrt((r + 0.35) ** 2 - (r - u) ** 2), x = [X - i, X + i * u], z = [Z - j, Z + j * v];
      open(Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z));
    }

  // ================ west side, from the Bund up
  // --- white with red bands, two little towers on the roof
  {
    let H = big(A, WE, -49.8, -36.4, { up: "bd_red", per: 2, fh: 3.4, n: 4, gh: 4, base: "nj_stone", bper: 3, edge: "#F2EADC", e: { list: ["sh_nsilk", "sh_ngold", "sh_ntea"], h: 3 }, s: { list: ["sh_hcafe", "sh_hcake"], h: 3 } });
    for (let z of [-47.6, -38.6]) (cube("#F2EADC", 3, 2.2, 3, 161, H + 1.5, z), cube("#A8402E", 3.06, 0.3, 3.06, 161, H + 1.4, z), cube("#F2EADC", 3.5, 0.26, 3.5, 161, H + 2.7, z), add(new THREE.SphereGeometry(1.35, 12, 6, 0, PI * 2, 0, W), flat("#7A2E26"), 161, H + 2.8, z), add(mn(0.04, 0.08, 1.6, 6), flat("#C8A04A"), 161, H + 4.8, z));
    (flag("sign_ngate", WE, 4.5, -43.1, 6.4, 1.08, 1), blade("nj_v3", WE + 0.7, 8.6, -49.2, 0.9, 3.7), shine(165, -40, GOLD, 7, 0.8), shine(165, -46, GOLD, 7, 0.8));
  }
  // --- warm stone with iron balconies
  {
    let H = big(A, WE, -60.4, -50, { up: "nj_warm", per: 3.4, fh: 3.4, n: 4, gh: 4, base: "nj_stone", bper: 3, edge: "#EEDDBE", e: { list: ["sh_nsweet", "sh_hbag"], h: 3, wide: 4.6 } });
    (cube("#E6D2B2", 1, 1.9, 5, 162, H + 1.2, -55.2), cube("#EEDDBE", 1.4, 0.3, 5.6, 162, H + 2.2, -55.2), lines(WE + 0.1, -60, -50.4, 4.4, H - 0.4, 3, "#FFD070"));
    (blade("sign_nw2", WE + 0.72, 7.4, -52, 0.95, 3.8), blade("sign_nv3", WE + 0.7, 6.4, -58.4, 0.9, 2.1), shine(165, -55, ORANGE, 8, 0.8));
  }
  // --- red brick with pale bays and a turret on the corner (the right side of the photo towards the Bund)
  {
    let p = shape(A, WE, -71, -60.6, [0, 0, 2.6, 0]), c = "#E2D4C2", x = 160.3, z = -68.3;
    (skin(ring(p), 0, 4, "nj_stone", 3, 1), skin(ring(p), 4, 16.8, "nj_rbrick", 3, 4), ledge(p, 3.9, 0.3, 0.3, c), ledge(p, 10.3, 0.2, 0.2, c), ledge(p, 16.8, 0.5, 0.45, c));
    (solid(A, WE, -68.4, -60.6, 0, 17.4), solid(A, 160.4, -71, -60.6, 0, 17.4), underHouse(p, 0.28));
    ["sh_nshoe", "sh_hcoat"].forEach((id, k) => pic(id, 3.7, 3, WE + 0.05, 1.5, -66.2 + k * 3.8, W));
    ["sh_ncake", "sh_nmed"].forEach((id, k) => pic(id, 3.7, 3, 154.4 + k * 3.8, 1.5, -71.05, PI));
    // gables over the street, then the turret with its dark cap
    for (let q of [-65.8, -62.4]) (cube("#9A4636", 0.9, 1.5, 2.2, 162.5, 18, q), cube(c, 1.1, 0.24, 2.6, 162.5, 18.8, q));
    (add(mn(2, 2.1, 3, 12), flat("#9A4636"), x, 18.8, z), add(mn(2.3, 2.1, 0.34, 12), flat(c), x, 20.4, z));
    for (let k = 0; k < 8; k++) { let a = ((k + 0.5) * PI) / 4; (cube(c, 0.9, 2, 0.1, x + sin(a) * 1.96, 18.9, z + cos(a) * 1.96, a), cube("#4E6272", 0.6, 1.6, 0.1, x + sin(a) * 2.01, 18.9, z + cos(a) * 2.01, a)); }
    (add(new THREE.SphereGeometry(2.05, 14, 7, 0, PI * 2, 0, W), flat("#4A4440"), x, 20.5, z), add(mn(0.3, 0.5, 0.7, 8), flat(c), x, 22.8, z), add(mn(0.03, 0.08, 2.6, 6), flat("#C8A04A"), x, 24.3, z), solid(x - 2, x + 2, z - 2, z + 2, 17, 22.6));
    (blade("sign_nv2", WE + 0.7, 6.6, -61.4, 0.9, 2.1), shine(165, -67, RED, 7, 0.7), shine(165, -62.6, PINK, 6, 0.6));
  }
  // --- the tall store: stone in steps, a round corner with a dark canopy, and the long black board with its golden name
  {
    let p = shape(A, WE, -90, -78.5, [0, 3.2, 0, 0]), c = "#DCC9A4", H = 21;
    (skin(ring(p), 0, 4, "nj_stone", 3, 1), skin(ring(p), 4, H, "bd_deco", 2, 5), ledge(p, 3.9, 0.3, 0.3, c), ledge(p, H, 0.5, 0.35, c));
    let q = shape(A, 161.4, -88.6, -80, [0, 2.4, 0, 0]);
    (skin(ring(q), H + 0.5, H + 7.3, "bd_deco", 2, 2), ledge(q, H + 7.3, 0.5, 0.3, c), solid(A, WE, -90, -81.7, 0, H + 0.6), solid(A, 159.8, -90, -78.5, 0, H + 0.6), solid(A, 161, -88.6, -80, H, H + 8), underHouse(p, 0.28));
    let s = [];
    for (let k = 0; k <= 8; k++) { let t = W - (k / 8) * W; s.push([159.8 + cos(t) * 3.2, -81.7 + sin(t) * 3.2]); }
    (skin([[157.6, -78.5], ...s, [WE, -84]], 0, 3.2, "nj_stone", 3, 1, G), skin(grow([[157.6, -78.5], ...s, [WE, -84]], 0.34), 3.3, 4.7, "sign_ncorner", 8, 1, G), ledge(shape(157.6, WE, -84, -78.5, [0, 3.2, 0, 0]), 3.1, 0.2, 1.1, "#3A3A38"), ledge(shape(157.6, WE, -84, -78.5, [0, 3.2, 0, 0]), 4.7, 0.16, 0.4, "#3A3A38"));
    (pic("sh_hglass", 4, 3, WE + 0.05, 1.5, -87.4, W), cube("#17161A", 0.3, 11.4, 2.3, WE + 0.16, 11.4, -86.6), pic("sign_ndept", 2, 11.05, WE + 0.33, 11.4, -86.6, W));
    for (let z of [-87.72, -85.48]) glow("#FFD070", 0.08, 11.2, 0.08, WE + 0.36, 11.4, z);
    (lines(WE + 0.1, -89.8, -88.4, 4.6, H - 0.4, 1, "#FFD070"), shine(165, -87, GOLD, 8, 0.9), shine(164, -79.6, GOLD, 7, 0.9));
  }
  // --- the snack alley: the stall stands open to it
  {
    let X = 157, Z = -95;
    (big(A, 153.8, -98.8, Z, { up: "up_brick", per: 2.3, n: 3, gh: 3.1, edge: "#D8A84A" }), house4(154.1, 159.9, Z, 0, 3.9, { wall: "#8E5A44", edge: "#D8A84A", side: "up_brick", gh: 3.06, g: [], up: [["up_brick", 3], ["up_brick", 3], ["up_brick", 3]], sides: [-1], roof: 1.2, hollow: 1 }),
      big(159.9, WE, -98.9, Z, { up: "ns_snack", per: 3, n: 3, gh: 3.1, edge: "#D8A84A", s: { list: ["sh_nbun"], wide: 2.8, h: 2.1 }, e: { list: ["sh_nbun"], wide: 3.8, h: 2.85 } }));
    stall(X, Z, 0, {
      w: 5.2, board: "board_squid", sign: "sign_nsquid", wall: "#5A221C", trim: "#B43A22",
      inside() {
        // the skewers stand in a row, like flowers
        for (let k = 0; k < 11; k++) goods("squid", -1.95 + k * 0.23, 1.02, -0.62 - (k & 1) * 0.14, 1.05, k * 0.4);
        for (let k = 0; k < 4; k++) goods("sjb", 0.9 + k * 0.36, 0.98, -0.76, 1.1, 0);
        cube("#3A3034", 1.9, 0.1, 0.34, -0.8, 0.94, -0.98, 0, { glow: 1 });
        for (let y of [1.2, 1.7]) { board(y, -2.4, 1.6, "#7A3A26"); for (let n = 0; n < 5; n++) goods(n & 1 ? "teac" : "sjb", -0.54 + n * 0.32, y + 0.14, -2.36, 0.8, n); }
      },
    });
    (pic("sign_nskew", 1.3, 0.41, X - 1.7, 1.2, Z + 0.37), cube("#7A1E16", 1.36, 0.46, 0.04, X - 1.7, 1.2, Z + 0.34), shine(X, Z + 1.8, ORANGE, 5.5, 0.8));
    // a gate of light at each end, lanterns, two carts along the south side
    for (let [x, s] of [[WE - 0.2, 1], [A + 0.3, -1]]) {
      for (let z of [Z + 0.16, Z + 4.84]) (cube("#5A1E1A", 0.24, 5.2, 0.24, x, 2.6, z), glow("#5AD0FF", 0.06, 4.4, 0.06, x + s * 0.15, 2.4, z));
      (cube("#5A1E1A", 0.3, 0.3, 5.2, x, 5.2, Z + 2.5), cube("#26101E", 0.2, 1.24, 4.2, x, 4.5, Z + 2.5));
      for (let q of [1, -1]) pic("sign_nalley", 4, 1.07, x + q * 0.14, 4.5, Z + 2.5, q * W);
      shine(x + s * 1.6, Z + 2.5, CYAN, 4.6, 0.6);
    }
    for (let x = 153.4; x < 162; x += 2.2) {
      cube("#3A302C", 0.02, 0.02, 4.8, x, 4.9, Z + 2.4, 0, { nc: 1 });
      for (let q of [1, 2.4, 3.8]) lantern(x, 4.5, Z + q, 0.24);
    }
    let cart = (x, sign, c, inside) => {
      let z = Z + 4.12;
      (cube("#7A4A2A", 2.2, 0.84, 0.86, x, 0.42, z), cube("#C89058", 2.3, 0.06, 0.96, x, 0.87, z), pic(sign, 1.6, 0.5, x, 0.5, z - 0.45, PI));
      for (let q of [-1.06, 1.06]) cube("#3E2A20", 0.07, 1.5, 0.07, x + q, 1.62, z + 0.36);
      for (let k = 0; k < 8; k++) cube(k & 1 ? "#F4EFE2" : c, 0.29, 0.05, 1.1, x - 1.02 + k * 0.291, 2.4, z, 0, { rx: 0.16 });
      (lamp(x - 0.7, 2.1, z - 0.4), lamp(x + 0.7, 2.1, z - 0.4), inside(x, z), block(x - 1.35, x + 1.35, z - 0.72, Z + 5), solid(x - 1.15, x + 1.15, z - 0.5, z + 0.5, 2.3, 2.6));
    };
    cart(154.6, "sign_ntea", "#3E8A4A", (x, z) => {
      for (let k = 0; k < 6; k++) (add(mn(0.09, 0.09, 0.3, 8), flat("#7EA84A", G), x - 0.85 + k * 0.34, 1.05, z - 0.18), add(mn(0.1, 0.1, 0.03, 8), flat("#C8D88A", G), x - 0.85 + k * 0.34, 1.12, z - 0.18));
      shine(x, z - 1.1, [0.3, 1, 0.5], 4, 0.7);
    });
    cart(159.4, "sign_nbun", "#E8A83A", (x, z) => {
      (add(mn(0.52, 0.46, 0.14, 16), flat("#2A2A30"), x - 0.4, 0.97, z), glow("#FF4A3A", 0.6, 0.04, 0.5, x - 0.4, 0.89, z));
      for (let k = 0; k < 7; k++) { let a = k * 1.05, q = k ? 0.3 : 0; add(new THREE.SphereGeometry(0.13, 8, 6), flat("#F6E8CC", G), x - 0.4 + sin(a) * q, 1.06, z + cos(a) * q); }
      for (let k = 0; k < 3; k++) goods("sjb", x + 0.45 + k * 0.28, 1, z - 0.1, 1);
    });
  }
  // --- pale stone with the slender tower and its long needle, on the corner of North street
  {
    let p = shape(A, WE, -106, -99, [0, 0, 2.4, 0]), x = 160, z = -102.4, c = "#DDD2BE", e = "#C4B8A2", y = 14.5;
    (skin(ring(p), 0, 4, "nj_stone", 3, 1), skin(ring(p), 4, 14, "nj_white", 3, 3), ledge(p, 3.9, 0.28, 0.2, "#EDE6D6"), ledge(p, 14, 0.5, 0.3, "#EDE6D6"), solid(A, WE, -103.6, -99, 0, 14.6), solid(A, 160.6, -106, -99, 0, 14.6), underHouse(p, 0.28));
    for (let [r, h] of [[2, 2.6], [1.6, 2.6]]) {
      (add(mn(r * 0.62, r * 0.62, h, 8), flat("#5A5A62"), x, y + h / 2, z), add(mn(r + 0.18, r + 0.18, 0.3, 8), flat(c), x, y + 0.15, z), add(mn(r + 0.2, r + 0.1, 0.3, 8), flat(c), x, y + h, z));
      for (let k = 0; k < 8; k++) cube(c, 0.36, h, 0.36, x + sin((k * PI) / 4) * r * 0.86, y + h / 2, z + cos((k * PI) / 4) * r * 0.86, (k * PI) / 4);
      y += h + 0.1;
    }
    (add(mn(0.35, 1.3, 1.6, 8), flat(c), x, y + 0.8, z), add(mn(0.14, 0.4, 0.9, 8), flat(e), x, y + 2, z), add(mn(0.03, 0.1, 6, 6), flat("#6E6A64"), x, y + 5.2, z), solid(x - 1.8, x + 1.8, z - 1.8, z + 1.8, 14.5, 22));
    (pic("sh_ngold", 4, 3, WE + 0.05, 1.5, -101.2, W), pic("sh_nsweet", 4, 3, 158, 1.5, -106.05, PI), pic("sh_hcake", 4, 3, 153.8, 1.5, -106.05, PI));
    (blade("sign_nw1", WE + 0.72, 7.2, -99.8, 0.95, 3.8), shine(165, -101, [0.3, 1, 0.55], 6, 0.6), shine(159, -107.6, GOLD, 7, 0.7));
  }

  // ================ east side, from the Bund up
  // --- the hotel with the steep green roof
  {
    let H = big(EA, B, -51.8, -36.4, { up: "bk_stone", per: 3, fh: 3.4, n: 5, gh: 4.4, base: "bk_stone", bper: 3, edge: "#D0C8B4", w: { list: ["sh_perfume", "sh_dress", "sh_ngold"], h: 3, wide: 4.4 }, s: { list: ["sh_htoy"], h: 3, wide: 5 } }), x = 187.7, z = -41;
    (cube("#B4AC9A", 6, 1.6, 7, x, H + 1.1, z), cube("#D0C8B4", 6.4, 0.3, 7.4, x, H + 2, z), add(new THREE.ConeGeometry(4.4, 8.4, 4, 1), flat("#5E9A82"), x, H + 6.3, z, PI / 4), cube("#4E8670", 0.9, 0.9, 0.9, x, H + 9.6, z), add(mn(0.04, 0.08, 2.4, 6), flat("#C8A04A"), x, H + 11.2, z), solid(185, 190.4, -44, -38, H, H + 8));
    (cube("#3A3A38", 1.5, 0.24, 5, EA - 0.7, 3.5, -44.1), bulbs([EA - 1.45, -46.5], [EA - 1.45, -41.7], 3.34, 12), solid(183, EA, -46.6, -41.6, 3.3, 3.7));
    (blade("nj_v2", EA - 0.7, 8.4, -51, 0.9, 4), shine(182.6, -40, GOLD, 7, 0.8), shine(182.6, -48, GOLD, 7, 0.8));
  }
  // --- the long house with arches, a canopy over its door and the dark dome on the corner (the left side of the photo towards the Bund)
  {
    let p = shape(EA, B, -71, -52, [0, 0, 0, 2.4]), c = "#F0E0C0", H = 17.6, x = 187.3, z = -68;
    (skin(ring(p), 0, 4, "nj_stone", 3, 1), skin(ring(p), 4, H, "nj_warm", 3.4, 4), ledge(p, 3.9, 0.3, 0.3, c), ledge(p, 10.7, 0.2, 0.3, c), ledge(p, H, 0.5, 0.45, c));
    (solid(EA, B, -68.6, -52, 0, H + 0.6), solid(186.9, B, -71, -52, 0, H + 0.6), underHouse(p, 0.28));
    ["sh_hshoe", "sh_hbag", 0, "sh_hcoat"].forEach((id, k) => id && pic(id, 3.9, 3, EA - 0.05, 1.5, -54.4 - k * 4.1, -W));
    // the canopy: a flat arch on two columns, bulbs under it
    (cube("#E6D2B2", 1.3, 0.5, 4.6, EA - 0.6, 3.7, -62.4), add(mn(2, 2, 1.2, 20, 1), flat("#E6D2B2"), EA - 0.6, 3.7, -62.4, 0, { rz: W }), bulbs([EA - 1.2, -64.4], [EA - 1.2, -60.4], 3.4, 10), pic("front_revolve", 2.6, 3.1, EA - 0.06, 1.55, -62.4, -W));
    for (let q of [-64.5, -60.3]) (add(mn(0.2, 0.24, 3.5, 10), flat("#EEDDBE"), EA - 1, 1.75, q), post(EA - 1, q, 0.4));
    solid(183.2, EA, -64.7, -60.1, 3.4, 5.4);
    // the tower: four sides with arches, then eight, then the dome
    let y = H + 0.5;
    (cube("#DCC6A2", 4.6, 3.4, 4.6, x, y + 1.7, z), cube(c, 5.1, 0.34, 5.1, x, y + 3.5, z));
    for (let r of [0, W, PI, -W]) on(x, z, r, () => { for (let q of [-1.2, 1.2]) (cube("#50646E", 0.9, 1.8, 0.1, q, y + 1.6, 2.3), add(mn(0.45, 0.45, 0.1, 12), flat("#50646E"), q, y + 2.5, 2.3, 0, { rx: W })); });
    y += 3.7;
    (add(mn(1.5, 1.5, 2.8, 8), flat("#50565C"), x, y + 1.4, z), add(mn(2.5, 2.3, 0.34, 8), flat(c), x, y + 2.9, z));
    for (let k = 0; k < 8; k++) cube(c, 0.4, 2.8, 0.4, x + sin(((k + 0.5) * PI) / 4) * 1.9, y + 1.4, z + cos(((k + 0.5) * PI) / 4) * 1.9, ((k + 0.5) * PI) / 4);
    (add(new THREE.SphereGeometry(2.1, 14, 8, 0, PI * 2, 0, W), flat("#4A4440"), x, y + 3, z).scale.set(1, 1.25, 1), add(mn(0.3, 0.5, 0.8, 8), flat(c), x, y + 5.9, z), add(mn(0.03, 0.09, 4, 6), flat("#8E8A88"), x, y + 8.2, z), solid(x - 2.3, x + 2.3, z - 2.3, z + 2.3, H, y + 5.4));
    lines(EA - 0.1, -66.4, -53, 4.4, H - 0.4, 4, "#FFD070");
    // the tall blue board, and red neon over the arch
    (blade("sign_nblue", EA - 0.85, 9.4, -69.6, 1.5, 7.1, "#163E7E"), blade("sign_nv4", EA - 0.7, 6.4, -56.4, 0.9, 2.1), glow("#FF4A3A", 0.1, 0.24, 2.6, EA - 1.3, 4.5, -62.4), shine(182.6, -62, GOLD, 8, 1), shine(182.6, -55, ORANGE, 7, 0.7), shine(182.4, -69.4, [0.3, 0.55, 1], 6, 0.7));
  }
  // --- the white one with the clock tower; the watch on the screen round its corner
  {
    let X1 = EA, Z0 = -91.8, Z1 = -77;
      let p = shape(X1, B, Z0, Z1, [2.8, 0, 0, 0]),
        c = "#EDEAE4",
        e = "#D6D2CA",
        x = 187.3,
        z = -80.6,
        y = 16.5;
      (skin(ring(p), 0, 4, "nj_stone", 3, 1), skin(ring(p), 4, 16.4, "nj_white", 3, 4), ledge(p, 3.9, 0.28, 0.2, c), ledge(p, 9.9, 0.2, 0.12, c), ledge(p, 16.4, 0.5, 0.36, c), solid(X1, B, Z0, -78.6, 0, 17), solid(185.9, B, Z0, Z1, 0, 17));
      // balconies
      for (let k = 0; k < 3; k++) (cube("#3A3640", 0.06, 0.6, 2, X1 - 0.5, 4.5, -90 + k * 2.4), cube(e, 0.6, 0.12, 2.1, X1 - 0.25, 4.2, -90 + k * 2.4));
      // the screen round the corner
      let s = [], t0 = (y0, y1, id, per, o) => skin([[X1 - 0.25, -86], ...s, [190.6, Z1 + 0.25]], y0, y1, id, per, 1, o);
      for (let k = 0; k <= 8; k++) { let t = PI - (k / 8) * W; s.push([X1 + 2.8 + cos(t) * 3.05, Z1 - 2.8 + sin(t) * 3.05]); }
      (t0(4.6, 10.9, "nj_silver", 3, {}), t0(11.1, 15.9, "nj_clockad", 15.6, G), skin([[X1 - 0.3, -86], ...grow(s, 0.05), [190.6, Z1 + 0.3]], 10.9, 11.1, "bz_under", 3, 0.2, G), skin([[X1 - 0.3, -86], ...grow(s, 0.05), [190.6, Z1 + 0.3]], 15.9, 16.1, "bz_under", 3, 0.2, G));
      let block4 = (w, h, col, win) => {
        (cube(c, w, h, w, x, y + h / 2, z), cube(c, w + 0.5, 0.28, w + 0.5, x, y + h, z), cube(e, w + 0.3, 0.2, w + 0.3, x, y + 0.1, z));
        for (let a of [-1, 1]) for (let b of [-1, 1]) for (let q of [0, 0.5]) (cube(e, 0.24, h - 0.3, 0.24, x + a * (w / 2 + 0.06), y + h / 2, z + b * (w / 2 - q)), cube(e, 0.24, h - 0.3, 0.24, x + a * (w / 2 - q), y + h / 2, z + b * (w / 2 + 0.06)));
        win && [0, W, PI, -W].forEach((r) => (cube("#4A4E58", 0.8, h * 0.55, 0.06, x + sin(r) * (w / 2 + 0.02), y + h * 0.48, z + cos(r) * (w / 2 + 0.02), r), add(mn(0.4, 0.4, 0.06, 12), flat("#4A4E58"), x + sin(r) * (w / 2 + 0.02), y + h * 0.75, z + cos(r) * (w / 2 + 0.02), r, { rx: W, nc: 1 })));
        y += h + 0.15;
      };
      block4(4.2, 2.2);
      [0, W, PI, -W].forEach((r) => pic("bd_clock", 1.7, 1.7, x + sin(r) * 2.24, y - 1.3, z + cos(r) * 2.24, r));
      (block4(3.3, 3.2, 1, 1), block4(2.6, 2.8, 1, 1));
      (add(mn(1.2, 1.3, 0.3, 12), flat(c), x, y + 0.15, z), add(mn(0.36, 0.36, 2.4, 8), flat("#8E8A88"), x, y + 1.4, z));
      for (let k = 0; k < 8; k++) add(mn(0.13, 0.15, 2.3, 8), flat(c), x + sin(k * PI / 4) * 0.95, y + 1.45, z + cos(k * PI / 4) * 0.95);
      (add(mn(1.3, 1.2, 0.3, 14), flat(c), x, y + 2.75, z), add(new THREE.SphereGeometry(1.1, 14, 8, 0, PI * 2, 0, W), flat("#C8C6C2"), x, y + 2.9, z), add(mn(0.24, 0.4, 0.6, 8), flat(c), x, y + 4.1, z), add(mn(0.06, 0.12, 4.4, 6), flat("#8E8A88"), x, y + 6.4, z), cube("#8E8A88", 1.1, 0.08, 0.08, x, y + 8, z), cube("#8E8A88", 0.08, 0.08, 1.1, x, y + 8, z));
      solid(x - 2.2, x + 2.2, z - 2.2, z + 2.2, 16, 29);
    (underHouse(p, 0.3), ["sh_nfood", "sh_nsweet", "sh_ncake"].forEach((id, k) => pic(id, 3.9, 3, EA - 0.05, 1.5, -89.6 + k * 4.1, -W)));
    (blade("sign_nw3", EA - 0.72, 7.2, -91, 0.95, 3.8), shine(182.6, -81, [0.55, 0.7, 1], 8, 0.7), shine(182.6, -88, CYAN, 6, 0.7));
  }
  // --- in golden light: tall windows, red letters on the roof, posters
  {
    let H = big(EA, B, -106, -92, { up: "ns_hotel", per: 3, fh: 3.2, n: 4, gh: 4.2, base: "nj_stone", bper: 3, edge: "#EFDDB8", w: { list: ["sh_nsilk", "sh_ntea", "sh_hshoe"], h: 3 }, n_: { list: ["sh_nmed"], h: 3, wide: 5 } });
    (cube("#2A0A0C", 0.3, 2.9, 8.6, EA + 0.7, H + 2.4, -99), pic("sign_nroof", 8.4, 2.7, EA + 0.53, H + 2.4, -99, -W));
    for (let z of [-102.6, -99, -95.4]) cube("#4A4A52", 0.14, 1.4, 0.14, EA + 0.9, H + 0.8, z);
    ["nj_ad3", "nj_ad2", "nj_ad1"].forEach((id, k) => flag(id, EA, 9.6, -102.9 + k * 3.9, 2.6, 5.4, -1));
    (blade("sign_nzong", EA - 0.66, 7.6, -93.2, 1.1, 2.75), shine(182.6, -103, GOLD, 7, 0.9), shine(182.6, -96, GOLD, 7, 0.9));
  }
  // --- across North street: bent glass, a white round tower with columns and a dome
  {
    let H = big(EA, B, -127, -117.2, { up: "ps_glass", per: 4, fh: 3.4, n: 4, gh: 4, base: "nj_stone", bper: 3, edge: "#EFE8DA", r: [3.4, 0, 0, 0], w: { list: ["sh_hshoe"], h: 3 } }), x = 187.5, z = -120.2, y = H + 0.3, c = "#EFE8DA";
    (cube("#D0342C", 0.16, 1.5, 5, EA - 0.14, H - 1.6, -123.9), pic("sign_pstore", 4.6, 1.15, EA - 0.26, H - 1.6, -123.9, -W));
    for (let [r, h, n] of [[2.7, 3, 12], [1.7, 2.2, 8]]) {
      (add(mn(r * 0.72, r * 0.72, h, 16), flat("#5E8A86", G), x, y + h / 2, z), add(mn(r + 0.2, r + 0.1, 0.4, 20), flat(c), x, y + 0.2, z), add(mn(r + 0.25, r + 0.1, 0.4, 20), flat(c), x, y + h, z));
      for (let k = 0; k < n; k++) add(mn(0.17, 0.2, h - 0.5, 8), flat(c), x + sin((k * 2 * PI) / n) * r * 0.94, y + h / 2, z + cos((k * 2 * PI) / n) * r * 0.94);
      y += h + 0.2;
    }
    (add(new THREE.SphereGeometry(1.7, 18, 8, 0, PI * 2, 0, W), flat("#7E8A8E"), x, y, z), add(mn(0.3, 0.4, 0.5, 8), flat(c), x, y + 1.8, z), add(mn(0.03, 0.08, 3, 6), flat("#C4CCD6"), x, y + 3.4, z), solid(x - 2.4, x + 2.4, z - 2.4, z + 2.4, H, y + 2), shine(182.6, -122, GOLD, 7, 0.8));
  }
  // --- the big store with the golden roof, as it glows over the street at night
  {
    let p = shape(EA, B, -146.6, -127.2, [0, 0, 0, 0]), c = "#EAD29C", H = 18.4;
    (skin(ring(p), 0, 4, "nj_stone", 3, 1), skin(ring(p), 4, H, "ns_gold", 4, 4), ledge(p, 3.9, 0.34, 0.34, c), ledge(p, H, 0.5, 0.5, c), solid(EA, B, -146.6, -127.2, 0, H + 5), underHouse(p, 0.3));
    // the roof leans back in two steps
    let at = (d) => shape(EA + d, B - d, -146.6 + d, -127.2 - d, [0, 0, 0, 0]), slope = (a, b, y0, y1) => {
      let P = ring(a), Q = ring(b), pos = [], uv = [];
      for (let k = 1; k < P.length; k++) {
        let [s, t, u, v] = [P[k - 1], P[k], Q[k], Q[k - 1]], n = hypot(t[0] - s[0], t[1] - s[1]) / 2;
        (pos.push(s[0], y0, s[1], t[0], y0, t[1], u[0], y1, u[1], s[0], y0, s[1], u[0], y1, u[1], v[0], y1, v[1]), uv.push(0, 0, n, 0, n, 1, 0, 0, n, 1, 0, 1));
      }
      let g = new THREE.BufferGeometry();
      (g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)), g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)), g.computeVertexNormals(), add(g, mat("ns_goldroof", G), 0, 0, 0));
    };
    (slope(at(0), at(0.9), H + 0.5, H + 2.9), slope(at(0.9), at(2.4), H + 2.9, H + 4.3), lid(at(2.4), H + 4.3, "#B8842E"));
    ["sh_perfume", "sh_hglass", "sh_dress", "sh_hbag"].forEach((id, k) => pic(id, 4, 3, EA - 0.05, 1.5, -144.2 + k * 4.9, -W));
    // the great arch over the door, and a white screen
    (add(mn(2.3, 2.3, 0.5, 24, 1), flat("#F0DCA8"), EA - 0.1, 4.4, -136.9, 0, { rz: W }), add(mn(1.8, 1.8, 0.56, 24, 1), flat("#FFE0A0", G), EA - 0.12, 4.4, -136.9, 0, { rz: W, nc: 1 }), cube("#1E1A22", 0.2, 7.4, 4.6, EA - 0.06, 12.8, -129.9), pic("sign_pscreen", 4.3, 7.1, EA - 0.2, 12.8, -129.9, -W));
    for (let y of [4.35, H + 0.6]) glow("#FFD070", 0.1, 0.12, 19, EA - 0.55, y, -136.9);
    (shine(182.4, -143, GOLD, 8, 1), shine(182.4, -137, GOLD, 8, 1), shine(182.4, -131, GOLD, 8, 1));
  }
  // --- its other side is the back of the houses on People's Square (38-square): shops with awnings in front of them
  for (let z = -144.5, k = 0; z < -119; z += 4.9, k++) { let c = ["#B4302A", "#2E6A5A", "#C8922E", "#3A5E8E"][k % 4]; (cube(c, 0.9, 0.08, 4, WE + 0.9, 3.15, z, 0, { rz: -0.3 }), cube(c, 0.06, 0.3, 4, WE + 1.33, 2.9, z), shine(165.4, z, GOLD, 5, 0.5)); }

  // ================ at the top the street ends in front of the hotel with the flying saucer
  {
    let x = 175.4, z = -163, H = big(163.8, 181, -168.8, -155.6, { up: "ps_glass", per: 4, fh: 3.6, n: 2, gh: 4.4, base: "front_lobby", bper: 4, edge: "#EDF0F2" }), p = [], Y = 38;
    for (let k = 0; k < 8; k++) { let t = (-(k + 0.5) * PI) / 4; p.push([x + cos(t) * 4.3, z + sin(t) * 4.3]); }
    (skin(ring(p), H, Y, "nj_hotel", 2.4, 9, G), lid(p, Y, "#D8DCE0"), add(mn(2.8, 3.2, 2.4, 12), flat("#D8DCE0", G), x, Y + 1, z), add(mn(5.6, 2.6, 2, 24), flat("#C4CCD4", G), x, Y + 3, z), add(mn(5.9, 5.9, 0.5, 24), flat("#EDF0F2", G), x, Y + 4.2, z), add(mn(4.6, 6.4, 0.9, 24), flat("#D8DCE0", G), x, Y + 4.9, z));
    let d = add(new THREE.SphereGeometry(3.6, 20, 8, 0, PI * 2, 0, W), flat("#9AB4BE", G), x, Y + 5.3, z);
    ((d.scale.y = 0.72), add(mn(0.04, 0.3, 5, 6), flat("#C4CCD4", G), x, Y + 10.4, z), solid(x - 4.1, x + 4.1, z - 4.1, z + 4.1, H, Y + 8));
    (pic("front_revolve", 3.4, 3.6, x, 1.8, -155.54), cube("#C8A04A", 6, 0.3, 2.2, x, 3.9, -154.6), pic("sign_nhotel", 5.4, 1.15, x, 4.75, -155.4), cube("#5A1418", 5.6, 1.3, 0.12, x, 4.75, -155.5), solid(x - 3, x + 3, -155.6, -153.5, 3.7, 4.1), shine(x, -152.6, GOLD, 9, 0.9), block(163.5, 181.3, -169, -155.3));
  }

  // ================ two rows, one on each side; the middle stays free from end to end
  let box = (w, d, x, z, h = 0.62) => (cube("#6E6660", w, h, d, x, h / 2, z), cube("#8A827A", w + 0.1, 0.08, d + 0.1, x, h + 0.02, z), cube("#4E6E3A", w - 0.16, 0.06, d - 0.16, x, h + 0.08, z), solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0, h), block(x - w / 2 - 0.28, x + w / 2 + 0.28, z - d / 2 - 0.28, z + d / 2 + 0.28)),
    bush = (r, c, x, y, z) => (add(new THREE.IcosahedronGeometry(r, 1), flat(c), x, y, z).scale.y = 0.8),
    // a tree in the pavement with a low stone ring, and light from below
    tree = (x, z) => {
      let g = ["#4E7E3C", "#5C8E44", "#6A9A4C"], k = abs(round(z * 7));
      (add(mn(0.09, 0.14, 2.3, 7), flat("#5A4634"), x, 1.15, z), add(mn(0.62, 0.66, 0.16, 10), flat("#8A827A"), x, 0.08, z));
      for (let [r, a, y, b, c] of [[0.95, 0, 2.9, 0, 1], [0.7, 0.5, 2.55, 0.35, 0], [0.68, -0.45, 2.6, -0.4, 0], [0.66, 0.1, 3.6, -0.1, 2]]) bush(r, g[(c + k) % 3], x + a * (k & 1 ? 1 : -1), y, z + b);
      (post(x, z, 0.55), TREES.add(solid(x - 0.75, x + 0.75, z - 0.75, z + 0.75, 1.9, 3.9)), TREES.add(solid(x - 0.12, x + 0.12, z - 0.12, z + 0.12, 0, 2)), shine(x, z, GOLD, 4.4, 0.45));
    },
    // round bushes and flowers in a long box of grey stone
    bed = (x, z) => {
      box(1.2, 3, x, z);
      for (let k = 0; k < 3; k++) bush(0.5, ["#4E7A3E", "#5E8A46", "#568242"][k], x, 1, z - 1 + k);
      for (let k = 0; k < 8; k++) cube(["#E8485A", "#F6D266", "#F4F0EC", "#E86A8A"][k % 4], 0.14, 0.14, 0.14, x + (k & 1 ? 0.45 : -0.45), 0.78, z - 1.3 + k * 0.37, k, { nc: 1 });
    },
    // a black lamp like a lantern, with a red flag on each side
    light = (x, z) => {
      (add(mn(0.07, 0.11, 4, 8), flat("#22242A"), x, 2, z), cube("#22242A", 0.36, 0.34, 0.36, x, 0.17, z), add(mn(0.3, 0.18, 0.56, 6), flat("#FFF4D8", G), x, 4.26, z, 0, { nc: 1 }), add(mn(0.06, 0.4, 0.3, 6), flat("#22242A"), x, 4.68, z), cube("#22242A", 1.9, 0.06, 0.06, x, 3.6, z), cube("#22242A", 1.9, 0.05, 0.05, x, 2.1, z), post(x, z, 0.3), shine(x, z, [1, 0.84, 0.6], 6.5, 0.7));
      for (let s of [-0.52, 0.52]) for (let f of [0, PI]) pic("nj_flag", 0.84, 1.44, x + s, 2.85, z + (f ? -0.02 : 0.02), f);
    };
  for (let x of [168, 179.5]) {
    let s = x < MID ? W : -W;
    for (let z of [-40.5, -52.5, -64.5, -84.5, -98.5, -122.5, -136]) light(x, z);
    for (let z of [-43.6, -49.4, -55.6, -61.4, -67.6, -81.4, -87.6, -101.6, -119.4, -125.6, -132.8, -139.2, -143.6]) tree(x, z);
    for (let z of [-46.5, -58.5, -104.2, -129.2]) bed(x, z);
    for (let z of [-41.9, -54, -66, -86, -100, -124, -134.4, -141.4]) bench(x, z, x < MID ? W : -W);
  }

  // ================ what stands here and there, always out of the middle
  // the kiosk with its blue light, in the row of trees
  {
    let x = 179.5, z = -95;
    (cube("#22303E", 2, 0.95, 2, x, 0.48, z), cube("#D8E4EA", 2.1, 0.07, 2.1, x, 0.98, z), cube("#1E2A36", 1.4, 1.4, 1.4, x, 1.7, z), cube("#22303E", 2.3, 0.34, 2.3, x, 2.5, z), block(x - 1.35, x + 1.35, z - 1.35, z + 1.35), solid(x - 1.1, x + 1.1, z - 1.1, z + 1.1, 0, 2.7));
    for (let s of [-1, 1]) (glow("#5AD0FF", 0.07, 0.07, 2.36, x + s * 1.17, 2.36, z), glow("#5AD0FF", 2.36, 0.07, 0.07, x, 2.36, z + s * 1.17));
    for (let s of [-1, 1]) for (let k = 0; k < 6; k++) goods(["water", "oj", "chips", "card", "tower", "fan"][k], x + s * 0.86, 1.12, z - 0.8 + k * 0.32, 0.9, s * W);
    (shine(x - 1.8, z, CYAN, 4.6, 0.8), shine(x + 1.8, z, CYAN, 4.6, 0.8));
  }
  // the little red train that carries people along the street: an old engine, two cars under a blue-green roof. It waits at the side
  {
    let x = 177, c = "#D2282E", d = "#26262C", TEAL = ["#3AA8B0", "#5EC4C8"];
    on(x, -84, 0, () => {
      // the engine looks to the Bund
      (cube(d, 1.3, 0.24, 3.3, 0, 0.42, 3), cube(c, 1.36, 0.16, 3.3, 0, 0.62, 3), add(mn(0.5, 0.5, 1.7, 14), flat(c), 0, 1.16, 3.6, 0, { rx: W }), add(mn(0.52, 0.52, 0.12, 14), flat(d), 0, 1.16, 4.5, 0, { rx: W }), add(mn(0.3, 0.3, 0.08, 12), flat("#E8303A"), 0, 1.16, 4.58, 0, { rx: W }));
      (add(mn(0.2, 0.13, 0.55, 10), flat(d), 0, 1.86, 4.1), add(mn(0.24, 0.2, 0.14, 10), flat(c), 0, 2.16, 4.1), add(new THREE.SphereGeometry(0.2, 10, 6), flat("#E0B04A"), 0, 1.7, 3.4), cube(c, 1.3, 0.8, 1, 0, 1.1, 2.1), cube("#F4E4BE", 1.32, 0.1, 1.02, 0, 1.46, 2.1));
      for (let s of [-0.48, 0.48]) (add(mn(0.13, 0.13, 0.14, 10), flat("#FFE9C0", G), s, 1, 4.66, 0, { rx: W, nc: 1 }), cube(c, 0.07, 1.1, 0.07, s * 1.25, 1.9, 1.7), cube(c, 0.07, 1.1, 0.07, s * 1.25, 1.9, 2.5));
      for (let k = 0; k < 9; k++) cube("#C4CCD6", 0.05, 0.42, 0.06, -0.6 + k * 0.15, 0.3, 4.86);
      (cube("#C4CCD6", 1.36, 0.07, 0.1, 0, 0.52, 4.86), cube("#C4CCD6", 1.36, 0.07, 0.1, 0, 0.1, 4.86));
      for (let s of [-0.68, 0.68]) for (let [z, r] of [[2, 0.36], [3, 0.3], [3.9, 0.3]]) (add(mn(r, r, 0.12, 14), flat(d), s, r, z, 0, { rz: W }), add(mn(r * 0.5, r * 0.5, 0.14, 10), flat("#E8E0CC"), s, r, z, 0, { rz: W }));
      // the cars
      for (let z of [-0.3, -3.3]) {
        (cube(c, 1.4, 0.14, 2.6, 0, 0.5, z), cube(d, 1.1, 0.2, 2.4, 0, 0.34, z), cube(d, 0.12, 0.1, 0.5, 0, 0.42, z + 1.5));
        for (let s of [-0.69, 0.69]) {
          (pic("nj_tram", 1.24, 0.66, s * 1.03, 0.9, z - 0.64, s > 0 ? W : -W), pic("nj_tram", 1.24, 0.66, s * 1.03, 0.9, z + 0.64, s > 0 ? W : -W), cube("#F4E4BE", 0.05, 0.72, 2.56, s, 0.9, z), cube(c, 0.08, 0.07, 2.6, s, 1.27, z));
          for (let q of [-1.22, 0, 1.22]) cube("#E8E4DA", 0.06, 1.5, 0.06, s, 1.5, z + q);
          for (let q of [-0.8, 0.8]) add(mn(0.25, 0.25, 0.12, 12), flat(d), s * 0.9, 0.25, z + q, 0, { rz: W });
        }
        for (let q of [-0.8, 0, 0.8]) (cube("#8A5A38", 1.2, 0.07, 0.4, 0, 0.94, z + q), cube("#8A5A38", 1.2, 0.4, 0.06, 0, 1.16, z + q - 0.2));
      }
      // the cloth roof in waves
      for (let k = 0; k < 16; k++) (cube(TEAL[k & 1], 1.66, 0.08, 0.48, 0, 2.34 + sin(k * 1.1) * 0.05, -4.7 + k * 0.475), [-0.84, 0.84].forEach((s) => cube(TEAL[k & 1], 0.05, 0.2, 0.44, s, 2.24 + sin(k * 1.1) * 0.05, -4.7 + k * 0.475)));
    });
    (block(x - 1.08, x + 1.08, -89.1, -78.8), solid(x - 0.72, x + 0.72, -88.8, -79.1, 0, 2.3));
  }
  // the police: parasol and little white car, on the corner of North street
  {
    let x = 167.4, z = -109;
    (add(mn(0.05, 0.05, 2.5, 6), flat("#D8D8DC"), x, 1.25, z), add(new THREE.ConeGeometry(1.3, 0.5, 10), flat("#2E5EA8"), x, 2.6, z), add(mn(1.3, 1.3, 0.09, 10), flat("#F4F2EC"), x, 2.36, z), cube("#F4F2EC", 0.7, 0.95, 0.5, x, 0.48, z), cube("#2E5EA8", 0.72, 0.26, 0.52, x, 0.62, z), post(x, z, 0.7));
    z = -112.6;
    (cube("#F4F4F0", 1.1, 0.72, 1.9, x, 0.72, z), cube("#26262C", 0.96, 0.62, 1.2, x, 1.38, z + 0.1, 0), cube("#A8C4CC", 1, 0.44, 1.1, x, 1.4, z + 0.1, 0, { glow: 1 }), cube("#F4F4F0", 1.12, 0.1, 1.5, x, 1.74, z + 0.1), cube("#2E5EA8", 1.13, 0.16, 1.92, x, 0.72, z), glow("#5AD0FF", 0.3, 0.12, 0.16, x - 0.2, 1.85, z), glow("#FF4A3A", 0.3, 0.12, 0.16, x + 0.2, 1.85, z));
    for (let a of [-0.5, 0.5]) for (let b of [-0.62, 0.62]) add(mn(0.25, 0.25, 0.16, 12), flat("#26262C"), x + a, 0.25, z + b, 0, { rz: W });
    (block(x - 0.88, x + 0.88, z - 1.28, z + 1.28), solid(x - 0.55, x + 0.55, z - 0.95, z + 0.95, 0, 1.8));
  }
  // the photo corner in the side street: old Shanghai on the wall, a red car
  {
    (cube("#4A2E1E", 6.7, 3.1, 0.12, 156.4, 1.75, -71.14), pic("sign_nmural", 6.4, 2.74, 156.4, 1.75, -71.24, PI), cube("#2E1A12", 5.2, 0.9, 0.14, 156.4, 3.8, -71.16), pic("sign_nphoto", 5, 0.875, 156.4, 3.8, -71.25, PI), block(152.8, 160, -71.6, -70.9));
    let x = 155.6, z = -72.9, c = "#A81E22", d = "#7E1418";
    (cube(c, 3.1, 0.5, 1.1, x, 0.68, z), cube(d, 3.7, 0.1, 1.36, x, 0.42, z), cube(c, 1.35, 0.62, 1.04, x + 0.62, 1.22, z), cube("#26201E", 1.5, 0.1, 1.16, x + 0.62, 1.58, z), cube("#A8C4CC", 1.1, 0.36, 1.07, x + 0.62, 1.28, z, 0, { glow: 1 }), cube("#D8D4CC", 0.08, 0.42, 0.7, x - 1.58, 0.72, z), cube("#D8D4CC", 0.1, 0.1, 1.4, x - 1.86, 0.42, z));
    for (let q of [-1.15, 1.2]) for (let s of [-0.62, 0.62]) (add(mn(0.34, 0.34, 0.16, 14), flat("#26262C"), x + q, 0.34, z + s, 0, { rx: W }), add(mn(0.17, 0.17, 0.18, 10), flat("#E8E0CC"), x + q, 0.34, z + s, 0, { rx: W }), cube(d, 0.86, 0.1, 0.24, x + q, 0.72, z + s));
    for (let s of [-0.42, 0.42]) add(new THREE.SphereGeometry(0.13, 8, 6), flat("#FFE9C0", G), x - 1.62, 0.92, z + s, 0, { nc: 1 });
    (block(153.4, 157.8, -73.8, -71), solid(153.8, 157.4, -73.5, -72.3, 0, 1.6), shine(156.4, -74, GOLD, 6, 0.9));
  }
  // street names, a stone with the name of the street at each end
  let name = (x, z, id, w, h, r) => (cube("#5A5E66", 0.08, 3, 0.08, x, 1.5, z), post(x, z, 0.2), on(x, z, r, () => { for (let s of [0, PI]) pic(id, w, h, 0, 2.6, s ? -0.07 : 0.07, s); cube("#E8E4DA", w + 0.05, h + 0.05, 0.08, 0, 2.6, 0); }));
  (name(164.6, -104.8, "sign_nj", 1.5, 0.5, 0), name(183, -70, "sign_nj", 1.5, 0.5, 0), name(164.6, -37.6, "sign_nj", 1.5, 0.5, 0), name(183, -37.4, "nj_bund", 0.7, 1.05, 0));
  for (let [x, z] of [[181.6, -117.9], [166.6, -38.2]]) {
    (cube("#7E2E26", 3, 1.2, 0.5, x, 0.85, z), cube("#C8BCA6", 3.4, 0.26, 0.9, x, 0.13, z), solid(x - 1.5, x + 1.5, z - 0.25, z + 0.25, 0, 1.5), block(x - 1.95, x + 1.95, z - 0.72, z + 0.72));
    for (let s of [1, -1]) pic("sign_ngate", 2.8, 0.47, x, 0.95, z + s * 0.27, s > 0 ? 0 : PI);
  }
}

// Nanjing Road, after ilkem's photos: the big shopping street without cars, from North street over the square and Anfu Road down to the Bund.
// x 66 to 82 (south of Anfu Road 70 to 82), z -27 to 53. By day granite, old stone houses and trees, by night neon and coloured light on the ground.
// West side: food hall, snack alley (to the lane at x 51), pink house with the column of light, pale stone with the needle.
// East side: the hotel, the clock tower, the round snack house. South: the wide crossing with lights in the ground, the photo corner.
var SNACK = { x: 60.2, z: -4.4 }; // the squid stall in the alley
function nanjing(i, tools, sh, my) {
  let { on, ground, face, solid, block, post, open, TREES } = tools,
    { add, plane, mat, flat, lamp } = i,
    { b: house4, mn, lantern, skin, ring, shape, ledge, lid, grow } = sh,
    { cube, bench, pole, stall, goods, board } = my,
    { big, pic } = bigHouses(i, tools, sh, my),
    { PI, sin, cos, abs } = Math,
    W = PI / 2,
    G = { glow: 1 },
    glow = (c, w, h, d, x, y, z, r = 0) => cube(c, w, h, d, x, y, z, r, { glow: 1, nc: 1 }),
    // light in the air, for the night: colour, how far, how strong
    shine = (x, z, [r, g, b], far = 7, s = 0.8, y = 2.2) => LAMPLIGHT.push([x, y, z, far, r, g, b, s]),
    ORANGE = [1, 0.5, 0.16], PINK = [1, 0.28, 0.72], VIOLET = [0.56, 0.3, 1], CYAN = [0.2, 0.82, 1], RED = [1, 0.26, 0.16], GOLD = [1, 0.76, 0.4],
    // a sign that sticks out of a wall, with its picture on both sides; x, z: its middle
    blade = (id, x, y, z, w, h, c = "#1E1A22") => {
      cube(c, w + 0.1, h + 0.1, 0.24, x, y, z);
      for (let s of [1, -1]) pic(id, w, h, x, y, z + s * 0.15, s > 0 ? 0 : PI);
    },
    // a flat sign on a wall that looks to the east (1) or the west (-1)
    flag = (id, x, y, z, w, h, side) => (cube("#1E1A22", 0.16, h + 0.16, w + 0.16, x + side * 0.02, y, z), pic(id, w, h, x + side * 0.13, y, z, side * W)),
    // a line of bulbs from a to b
    bulbs = (a, b, y, n, c = "#FFD070") => { for (let k = 0; k <= n; k++) glow(c, 0.13, 0.13, 0.13, a[0] + ((b[0] - a[0]) * k) / n, y, a[1] + ((b[1] - a[1]) * k) / n); };

  // ================ the ground
  MOUTHS_FREE.push([65, 83, 30, 42], [69, 83, 51, 64]);
  LIGHT_PLAN.push([65, 37.05, 1, 0, 1.4, 1.1, 0, 13, 25], [83, 34.95, -1, 0, 1.4, 1.1, 0, 13, 25], [69.6, 59.75, 1, 0, 1.75, 0, 11, 24, 25], [82.6, 57.2, -1, 0, 3.6, 2.4, 11, 24, 25]);
  (ground("nj_slab", 66, 82, -19, 33.9, 0.0215), ground("nj_slab", 70, 82, 38.1, 53.9, 0.0235), ground("nj_slab", 62.3, 70, 40, 45, 0.0215), ground("nj_slab", 51, 66, -4.6, 0.8, 0.0205));
  for (let [a, c] of [[-18.4, -4.6], [0.8, 13.4], [22.6, 32.6], [40.6, 51.6]]) ground("nj_band", 73, 75, a, c, 0.0255);
  (open(66.35, 81.65, -26.9, 39.5), open(70.4, 81.65, 39, 54), open(50, 67, -4, 0.25), open(81, 84.4, 30.2, 39.5), open(76, 84, 52.4, 65.6));
  // the wide crossing: white bars, and strips of light along both kerbs; the same without light over the Bund
  for (let [x, w] of [[68.9, 4.6], [74, 4.6], [79.1, 4.6]]) for (let k = 0; k < 4; k++) cube("#E8E4D8", w, 0.004, 0.46, x, 0.0235, 34.72 + k * 0.86, 0, { nc: 1 });
  for (let x of [73.3, 78.5]) for (let k = 0; k < 7; k++) cube("#E8E4D8", 4.6, 0.004, 0.46, x, 0.0235, 54.7 + k * 0.92, 0, { nc: 1 });
  for (let z of [34.02, 37.98]) for (let k = 0; k < 16; k++) glow(k & 1 ? "#FF5AC8" : "#F4F0FF", 0.94, 0.03, 0.12, 66.5 + k, 0.03, z);
  for (let x of [68, 72, 76, 80]) shine(x, 36, PINK, 5.4, 0.85, 1);
  for (let z of [33.3, 38.8]) for (let x of [67.4, 69.4, 72.8, 74.8, 78.4, 80.6]) (cube("#26262C", 0.2, 0.8, 0.2, x, 0.4, z), glow("#FFD070", 0.22, 0.1, 0.22, x, 0.66, z), post(x, z, 0.2));
  for (let [x, z] of [[67, -19.4], [69, -19.4], [73.4, -19.4], [75, -19.4], [79.6, -19.4], [81, -19.4], [72.8, 53.3], [74.6, 53.3], [78.2, 53.3], [80.4, 53.3]]) (cube("#26262C", 0.2, 0.8, 0.2, x, 0.4, z), cube("#E8E4DA", 0.22, 0.1, 0.22, x, 0.62, z), post(x, z, 0.2));

  // ================ west side
  // --- the food hall: cream arches in orange light, a violet band with its name, a red tree of light
  {
    let H = big(57.2, 66, -19, -8.5, { up: "ns_food", per: 3, n: 4, gh: 4, base: "nj_stone", bper: 3, edge: "#F4E4BE", e: { list: ["sh_nfood", "sh_nsweet"], h: 3 }, n_: { list: ["sh_ncake", "sh_ntea"], h: 3 } });
    (flag("sign_nfood", 66.3, 4.95, -13.75, 9.2, 1.31, 1), flag("sign_ntree", 66.1, 10.6, -13.75, 4.2, 5.25, 1));
    for (let z of [-18.6, -8.9]) for (let y = 4.4; y < H - 0.4; y += 0.55) glow("#F08A3A", 0.1, 0.3, 0.1, 66.12, y, z);
    // an attic with a flat gable over the middle
    (cube("#E6CFA0", 1.2, 1.7, 5.4, 65.2, H + 1.2, -13.75), cube("#F4E4BE", 1.6, 0.3, 6, 65.2, H + 2.1, -13.75), cube("#8A7A5A", 0.06, 2.4, 0.06, 65.2, H + 3.4, -13.75), cube("#DE2910", 0.05, 0.75, 1.1, 65.2, H + 4.2, -13.2));
    bulbs([66.4, -18.8], [66.4, -8.7], 4.05, 26);
    for (let z of [-16.6, -11]) (shine(67.6, z, ORANGE, 8.5, 0.95), shine(71, z, VIOLET, 5, 0.3));
  }
  // --- the snack houses: the stall stands open to the alley
  (house4(57.3, 63.1, SNACK.z, 0, 3.9, { wall: "#8E5A44", edge: "#D8A84A", side: "up_brick", gh: 3.06, g: [], up: [["up_brick", 3], ["up_brick", 3], ["up_brick", 3]], sides: [-1], roof: 1.2, hollow: 1 }),
    big(63.1, 66, -8.3, -4.4, { up: "ns_snack", per: 3, n: 3, gh: 3.1, edge: "#D8A84A", s: { list: ["sh_nbun"], wide: 2.8, h: 2.1 }, e: { list: ["sh_nbun"], wide: 3.8, h: 2.85 } }));
  stall(SNACK.x, SNACK.z, 0, {
    w: 5.2, board: "board_squid", sign: "sign_nsquid", wall: "#5A221C", trim: "#B43A22",
    inside() {
      // the skewers stand in a row, like flowers
      for (let k = 0; k < 11; k++) goods("squid", -1.95 + k * 0.23, 1.02, -0.62 - (k & 1) * 0.14, 1.05, k * 0.4);
      for (let k = 0; k < 4; k++) goods("sjb", 0.9 + k * 0.36, 0.98, -0.76, 1.1, 0);
      cube("#3A3034", 1.9, 0.1, 0.34, -0.8, 0.94, -0.98, 0, { glow: 1 });
      for (let y of [1.2, 1.7]) { board(y, -2.4, 1.6, "#7A3A26"); for (let n = 0; n < 5; n++) goods(n & 1 ? "teac" : "sjb", -0.54 + n * 0.32, y + 0.14, -2.36, 0.8, n); }
    },
  });
  (pic("sign_nskew", 1.3, 0.41, 58.5, 1.2, -4.03), cube("#7A1E16", 1.36, 0.46, 0.04, 58.5, 1.2, -4.06), shine(60.2, -2.6, ORANGE, 5.5, 0.8));
  // --- the alley: a gate of light on Nanjing Road and one on the lane, lanterns, carts along its south side
  for (let [x, s] of [[65.8, 1], [51.4, -1]]) {
    for (let z of [-4.24, 0.44]) (cube("#5A1E1A", 0.24, 5.2, 0.24, x, 2.6, z), glow("#5AD0FF", 0.06, 4.4, 0.06, x + s * 0.15, 2.4, z));
    (cube("#5A1E1A", 0.3, 0.3, 5.2, x, 5.2, -1.9), cube("#26101E", 0.2, 1.24, 4.2, x, 4.5, -1.9));
    for (let q of [1, -1]) pic("sign_nalley", 4, 1.07, x + q * 0.14, 4.5, -1.9, q * W);
    shine(x + s * 1.6, -1.9, CYAN, 4.6, 0.6);
  }
  for (let x = 53.4; x < 65; x += 2.2) {
    cube("#3A302C", 0.02, 0.02, 4.8, x, 4.9, -2, 0, { nc: 1 });
    for (let z of [-3.4, -2, -0.6]) lantern(x, 4.5, z, 0.24);
  }
  let cart = (x, sign, c, inside) => {
    let z = -0.28;
    (cube("#7A4A2A", 2.2, 0.84, 0.86, x, 0.42, z), cube("#C89058", 2.3, 0.06, 0.96, x, 0.87, z), pic(sign, 1.6, 0.5, x, 0.5, z - 0.45, PI));
    for (let q of [-1.06, 1.06]) cube("#3E2A20", 0.07, 1.5, 0.07, x + q, 1.62, z + 0.36);
    for (let k = 0; k < 8; k++) cube(k & 1 ? "#F4EFE2" : c, 0.29, 0.05, 1.1, x - 1.02 + k * 0.291, 2.4, z, 0, { rx: 0.16 });
    (lamp(x - 0.7, 2.1, z - 0.4), lamp(x + 0.7, 2.1, z - 0.4), inside(x, z), block(x - 1.35, x + 1.35, z - 0.72, 2), solid(x - 1.15, x + 1.15, z - 0.5, z + 0.5, 2.3, 2.6));
  };
  cart(54.6, "sign_ntea", "#3E8A4A", (x, z) => {
    for (let k = 0; k < 6; k++) (add(mn(0.09, 0.09, 0.3, 8), flat("#7EA84A", G), x - 0.85 + k * 0.34, 1.05, z - 0.18), add(mn(0.1, 0.1, 0.03, 8), flat("#C8D88A", G), x - 0.85 + k * 0.34, 1.12, z - 0.18));
    for (let k = 0; k < 5; k++) glow("#3AE88A", 0.07, 1.4, 0.07, x - 0.9 + k * 0.45, 1.65, z + 0.42);
    shine(x, -1.4, [0.3, 1, 0.5], 4, 0.7);
  });
  cart(58.4, "sign_nbun", "#E8A83A", (x, z) => {
    (add(mn(0.52, 0.46, 0.14, 16), flat("#2A2A30"), x - 0.4, 0.97, z), glow("#FF4A3A", 0.6, 0.04, 0.5, x - 0.4, 0.89, z));
    for (let k = 0; k < 7; k++) { let a = k * 1.05, q = k ? 0.3 : 0; add(new THREE.SphereGeometry(0.13, 8, 6), flat("#F6E8CC", G), x - 0.4 + sin(a) * q, 1.06, z + cos(a) * q); }
    for (let k = 0; k < 3; k++) goods("sjb", x + 0.45 + k * 0.28, 1, z - 0.1, 1);
  });
  cart(62.2, "sign_nskew", "#C8321E", (x, z) => { for (let k = 0; k < 9; k++) goods(k % 3 ? "squid" : "candy", x - 0.88 + k * 0.22, 1.03, z - 0.12 + (k & 1) * 0.16, 0.95, k); });
  (face(0, -4.6, 51.5, 56.9, "wv"), face(PI, 0.8, 51.6, 56.8, "vw"));

  // --- the pink house and its tall column of light
  {
    big(57.2, 66, 0.6, 5.4, { up: "ns_pink", per: 3, n: 4, gh: 4, base: "nj_stone", bper: 3, edge: "#F0E2CC", e: { list: ["sh_nsilk"], h: 3 } });
    (flag("sign_nled", 66.16, 10.6, 1.9, 2, 13, 1), blade("sign_nv2", 66.7, 7.2, 4.9, 0.9, 2.1));
    for (let q of [-1.12, 1.12]) glow("#B45AFF", 0.08, 13.1, 0.08, 66.3, 10.6, 1.9 + q);
    (shine(68.4, 2, VIOLET, 9, 1), shine(67.6, 4.4, PINK, 5, 0.7));
  }
  // --- pale stone, a slender tower and a long needle on the corner of the square
  {
    let p = shape(57.2, 66, 5.6, 14, [0, 2.6, 0, 0]);
    (skin(ring(p), 0, 4, "nj_stone", 3, 1), skin(ring(p), 4, 10, "nj_white", 3, 2), ledge(p, 3.9, 0.28, 0.2, "#EDE6D6"), ledge(p, 10, 0.5, 0.3, "#EDE6D6"), solid(57.2, 66, 5.6, 12.6, 0, 10.8), solid(57.2, 64.8, 5.6, 14, 0, 10.8), open(63, 66.6, 11.2, 14.6), underHouse(p, 0.28));
      let x = 63.4,
        z = 11.4,
        c = "#DDD2BE",
        e = "#C4B8A2",
        y = 10.5;
      for (let [r, h] of [[2, 2.6], [1.6, 2.6]]) {
        (add(mn(r * 0.62, r * 0.62, h, 8), flat("#5A5A62"), x, y + h / 2, z), add(mn(r + 0.18, r + 0.18, 0.3, 8), flat(c), x, y + 0.15, z), add(mn(r + 0.2, r + 0.1, 0.3, 8), flat(c), x, y + h, z));
        for (let k = 0; k < 8; k++) cube(c, 0.36, h, 0.36, x + sin(k * PI / 4) * r * 0.86, y + h / 2, z + cos(k * PI / 4) * r * 0.86, k * PI / 4);
        y += h + 0.1;
      }
      (add(mn(0.35, 1.3, 1.6, 8), flat(c), x, y + 0.8, z), add(mn(0.14, 0.4, 0.9, 8), flat(e), x, y + 2, z), add(mn(0.03, 0.1, 6, 6), flat("#6E6A64"), x, y + 5.2, z), solid(x - 1.8, x + 1.8, z - 1.8, z + 1.8, 10.5, 18));
      for (let k = 0; k < 8; k++) cube("#6E6A64", 0.3, 0.05, 0.05, x, y + 3 + k * 0.5, z);
      for (let k = 0; k < 5; k++) lantern(66.35, 3.3, 6.4 + k * 1.1, 0.24);
      (blade("sign_nv1", 66.7, 6.9, 6.4, 0.9, 2.1), blade("nj_v2", 66.7, 7, 11, 0.9, 4), shine(67.8, 6.6, [0.3, 1, 0.55], 5, 0.65));
      for (let r of [0, W, -W, PI]) glow("#FFD070", 0.12, 2.2, 0.12, x + sin(r + W / 2) * 1.6, 12, z + cos(r + W / 2) * 1.6);
  }
  // --- south of the square
  (big(57.2, 66, 22, 27.9, { up: "nj_white", per: 3, n: 3, gh: 3.4, edge: "#F4F2EC", e: { list: ["sh_nshoe"] }, n_: { list: ["sh_ngold", "sh_ncake"] } }), big(62.6, 66, 28.1, 32, { up: "up_brick", per: 2, n: 3, gh: 3.1, edge: "#EFE4CC", e: { list: ["sh_ntea"], wide: 3.7, h: 2.8 }, s: { list: ["sh_nbun"], wide: 3.2, h: 2.4 } }));
  (blade("sign_nv5", 66.7, 6.2, 23, 0.9, 2.1), blade("sign_nv3", 66.7, 6.4, 28.3, 0.9, 2.1), shine(67.8, 23.4, GOLD, 5, 0.7), shine(67.8, 28.6, RED, 5, 0.7), block(56, 66.3, 27.4, 28.4));

  // ================ east side
  // --- the hotel: a canopy full of bulbs, red letters on the roof, a long green banner
  {
    let H = big(82, 89.8, -19, -4, { up: "ns_hotel", per: 3, fh: 3.2, n: 5, gh: 4.2, base: "nj_stone", bper: 3, edge: "#EFDDB8", w: { list: ["sh_ngold", "sh_nsilk", "sh_ntea"], h: 3 }, n_: { list: ["sh_nsweet", "sh_nmed"], h: 3 } });
    (cube("#5A1418", 1.7, 1.3, 7.2, 81.2, 4.5, -11.5), cube("#2A0A0C", 1.8, 0.12, 7.4, 81.2, 5.2, -11.5), pic("sign_nhotel", 6, 1.28, 80.33, 4.5, -11.5, -W), solid(80.3, 82, -15.2, -7.8, 3.8, 5.3));
    for (let z = -14.7; z < -8; z += 0.8) for (let x of [80.7, 81.4]) glow("#FFD070", 0.2, 0.06, 0.2, x, 3.82, z);
    (cube("#2A0A0C", 0.3, 2.9, 8.6, 82.6, H + 2.4, -11.5), pic("sign_nroof", 8.4, 2.7, 82.43, H + 2.4, -11.5, -W));
    for (let z of [-15, -12.6, -10.4, -8]) cube("#4A4A52", 0.14, 1.4, 0.14, 82.8, H + 0.8, z);
    (blade("sign_nzong", 81.35, 8.4, -5.2, 1.1, 2.75), blade("nj_v3", 81.4, 8.6, -17.6, 0.9, 3.7));
    ["nj_ad3", "nj_ad2", "nj_ad1"].forEach((id, k) => flag(id, 82, 11.4, -15.2 + k * 3.7, 2.6, 5.4, -1));
    (shine(80.4, -13.6, GOLD, 7, 1), shine(80.4, -9.4, GOLD, 7, 1), shine(80, -17.6, RED, 5, 0.5), shine(80, -5.4, [0.4, 1, 0.5], 5, 0.5));
  }
  // --- the white one with the clock tower and its columns
  {
    let X1 = 82, B = 89.8, Z1 = 14;
      let p = shape(X1, B, -3.8, Z1, [2.8, 0, 0, 0]),
        c = "#EDEAE4",
        e = "#D6D2CA",
        x = 85,
        z = 10.6,
        y = 13.1;
      (skin(ring(p), 0, 4, "nj_stone", 3, 1), skin(ring(p), 4, 13, "nj_white", 3, 3), ledge(p, 3.9, 0.28, 0.2, c), ledge(p, 9.9, 0.2, 0.12, c), ledge(p, 13, 0.5, 0.36, c), solid(X1, B, -3.8, 12.4, 0, 13.6), solid(83.4, B, -3.8, Z1, 0, 13.6));
      // balconies
      for (let k = 0; k < 4; k++) (cube("#3A3640", 0.06, 0.6, 2, X1 - 0.5, 4.5, -2.2 + k * 3), cube(e, 0.6, 0.12, 2.1, X1 - 0.25, 4.2, -2.2 + k * 3));
      // the screen round the corner
      let s = [];
      for (let k = 0; k <= 8; k++) { let t = PI - (k / 8) * W; s.push([84.8 + cos(t) * 3.05, 11.2 + sin(t) * 3.05]); }
      (skin([[81.75, 7.6], ...s, [87.8, 14.25]], 10, 12.9, "nj_clockad", 9.5, 1, G), skin([[81.7, 7.6], ...grow(s, 0.05), [87.8, 14.3]], 9.85, 10, "bz_under", 3, 0.2, G));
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
      solid(x - 2.2, x + 2.2, z - 2.2, z + 2.2, 13, 26);
    (open(81, 85.4, 10.6, 24.4), underHouse(shape(X1, B, -3.8, Z1, [2.8, 0, 0, 0]), 0.3), blade("sign_nv4", 81.35, 7, -3.2, 0.9, 2.1), shine(80.2, -2.6, CYAN, 5.5, 0.8), shine(80, 8, [0.55, 0.7, 1], 8, 0.6));
  }
  // --- the round snack house: soup in red light, bulbs along every edge
  {
    let p = shape(82, 89.8, 14.2, 24.2, [3.6, 0, 0, 3.6]), r = ring(p), out = ring(grow(p, 0.34, 1));
    (skin(r, 0, 3.1, "sh_nbun", 4, 1, G), skin(r, 3.1, 9.1, "ns_snack", 3, 2), ledge(p, 3, 0.3, 0.24, "#B4261E"), ledge(p, 6, 0.18, 0.12, "#D8A84A"), ledge(p, 9.1, 0.4, 0.4, "#B4261E"), solid(83, 89.8, 14.2, 24.2, 0, 9.8), solid(82, 89.8, 16.6, 21.8, 0, 9.8), underHouse(p, 0.3));
    // the edges in light: only where one can see them, from the square round to the street
    for (let k = 1; k < out.length; k++) {
      let [a, b] = out[k - 1], [c, d] = out[k], l = Math.hypot(c - a, d - b), m = [(a + c) / 2, (b + d) / 2];
      if (m[0] > 88) continue;
      for (let [y, col] of [[3.42, "#FF4A3A"], [9.62, "#FF4A3A"]]) glow(col, l, 0.09, 0.09, m[0], y, m[1], -Math.atan2(d - b, c - a));
      bulbs([a, b], [c, d], 3.02, Math.max(1, Math.round(l / 0.6)));
    }
    let q = shape(83.4, 88.6, 16, 22.4, [2.2, 0, 0, 2.2]);
    (skin(ring(q), 9.5, 11, "ns_snack", 3, 0.5), ledge(q, 11, 0.4, 0.5, "#7A2A20"), lid(q, 11.42, "#5A281E"));
    (flag("sign_nsnack", 81.9, 4.2, 19.2, 4.6, 0.98, -1), flag("sign_ntang", 81.86, 7.4, 19.2, 2.7, 2.7, -1));
    (shine(80.6, 17, RED, 7, 0.95), shine(80.6, 21.6, RED, 7, 0.95));
  }
  (blade("sign_nv3", 81.35, 6.2, 25, 0.9, 2.1), block(81.7, 92.3, 24, 30.1), shine(80.6, 26.6, ORANGE, 5, 0.6));
  // --- south of Anfu Road
  (blade("sign_nv5", 81.35, 6.4, 44.2, 0.9, 2.1), blade("sign_nv2", 81.35, 6.4, 50.6, 0.9, 2.1), shine(80.4, 44.4, GOLD, 5, 0.7), shine(80.4, 50.2, PINK, 5, 0.7));

  // ================ the photo corner: old Shanghai on the wall, a red car, boards with old pictures
  {
    (cube("#4A2E1E", 6.7, 3.1, 0.12, 66.2, 1.75, 44.86), pic("sign_nmural", 6.4, 2.74, 66.2, 1.75, 44.76, PI), cube("#2E1A12", 5.2, 0.9, 0.14, 66.2, 3.8, 44.84), pic("sign_nphoto", 5, 0.875, 66.2, 3.8, 44.75, PI), block(62, 70.2, 44.5, 45.4));
    let x = 65.4, z = 43.2, c = "#A81E22", d = "#7E1418";
    (cube(c, 3.1, 0.5, 1.1, x, 0.68, z), cube(d, 3.7, 0.1, 1.36, x, 0.42, z), cube(c, 1.35, 0.62, 1.04, x + 0.62, 1.22, z), cube("#26201E", 1.5, 0.1, 1.16, x + 0.62, 1.58, z), cube("#A8C4CC", 1.1, 0.36, 1.07, x + 0.62, 1.28, z, 0, { glow: 1 }), cube("#D8D4CC", 0.08, 0.42, 0.7, x - 1.58, 0.72, z), cube("#D8D4CC", 0.1, 0.1, 1.4, x - 1.86, 0.42, z));
    for (let q of [-1.15, 1.2]) for (let s of [-0.62, 0.62]) (add(mn(0.34, 0.34, 0.16, 14), flat("#26262C"), x + q, 0.34, z + s, 0, { rx: W }), add(mn(0.17, 0.17, 0.18, 10), flat("#E8E0CC"), x + q, 0.34, z + s, 0, { rx: W }), cube(d, 0.86, 0.1, 0.24, x + q, 0.72, z + s));
    for (let s of [-0.42, 0.42]) add(new THREE.SphereGeometry(0.13, 8, 6), flat("#FFE9C0", G), x - 1.62, 0.92, z + s, 0, { nc: 1 });
    (block(63.2, 67.6, 42.3, 44.6), solid(63.6, 67.2, 42.6, 43.8, 0, 1.6));
    for (let [a, b, r] of [[62.9, 41.3, W], [69.5, 43.6, -W]]) on(a, b, r, () => { (cube("#3A2418", 1, 1.4, 0.08, 0, 1.15, 0), pic("sign_nboard", 0.9, 1.24, 0, 1.15, 0.06), cube("#3A2418", 0.08, 1.2, 0.08, -0.4, 0.5, -0.06), cube("#3A2418", 0.08, 1.2, 0.08, 0.4, 0.5, -0.06)); });
    (post(62.9, 41.3, 0.6), post(69.5, 43.6, 0.6), shine(66, 42.4, GOLD, 6, 0.9));
    // an old street lamp with red lanterns
    (add(mn(0.06, 0.1, 3.4, 8), flat("#26262C"), 69.6, 1.7, 41.4), cube("#26262C", 1.1, 0.06, 0.06, 69.6, 3.3, 41.4), post(69.6, 41.4, 0.28), lamp(69.6, 3.6, 41.4), lantern(69.1, 2.9, 41.4, 0.22), lantern(70.1, 2.9, 41.4, 0.22));
  }

  // ================ down the middle: lamps like cups, weeping trees in pink stone, benches, a kiosk
  let cup = (x, z) => {
      (add(mn(0.07, 0.11, 4.4, 8), flat("#3E444E"), x, 2.2, z), add(mn(0.52, 0.16, 0.6, 12), flat("#3E444E"), x, 4.62, z), add(mn(0.46, 0.46, 0.08, 12), flat("#FFF4D8", G), x, 4.95, z, 0, { nc: 1 }), cube("#3E444E", 0.34, 0.3, 0.34, x, 0.15, z), post(x, z, 0.3));
      for (let s of [-0.5, 0.5]) (cube("#3E444E", 0.05, 0.05, 1.2, x, 3.7, z), glow("#D8282A", 0.09, 0.6, 0.3, x, 3.35, z + s), glow("#F6C24A", 0.11, 0.08, 0.32, x, 3.35, z + s));
    },
    weeping = (x, z) => {
      (add(mn(1.24, 1.3, 0.5, 20), flat("#C89C94"), x, 0.25, z), add(mn(1.34, 1.34, 0.1, 20), flat("#DCB4AA"), x, 0.52, z), add(mn(1.06, 1.06, 0.06, 16), flat("#4E6E3A"), x, 0.57, z), add(mn(0.11, 0.17, 2.6, 7), flat("#5A4030"), x, 1.8, z), post(x, z, 1.62));
      for (let k = 0; k < 9; k++) { let a = k * 0.7; cube(["#E8485A", "#F6D266", "#F4F0EC"][k % 3], 0.16, 0.16, 0.16, x + sin(a) * 0.82, 0.68, z + cos(a) * 0.82, a); }
      let top = add(new THREE.IcosahedronGeometry(1.5, 1), flat("#6E9A48"), x, 3.7, z);
      top.scale.y = 0.62;
      // branches that hang down all around, each a little different
      for (let k = 0; k < 16; k++) { let a = (k * PI) / 8, h = 1.1 + ((k * 7) % 5) * 0.16; cube(["#5E8A3E", "#6E9A48", "#7EAA54"][k % 3], 0.46, h, 0.26, x + sin(a) * 1.36, 3.6 - h / 2, z + cos(a) * 1.36, a); }
      (TREES.add(solid(x - 1.5, x + 1.5, z - 1.5, z + 1.5, 2.3, 4.6)), TREES.add(solid(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 0, 2.6)));
      glow("#FFE0A0", 0.2, 0.06, 0.2, x + 0.7, 0.62, z);
      shine(x, z, GOLD, 4.4, 0.5);
    };
  for (let z of [-17, -7.4, 2.4, 11.6, 31.4, 42.2, 51]) cup(74, z);
  for (let z of [-13, 6, 27.4, 46.6]) weeping(74, z);
  for (let z of [-10, 9, 48.9]) (bench(73.55, z, -W), bench(74.45, z, W));
  // the kiosk with its blue light
  {
    let z = 23.6;
    (cube("#22303E", 2.2, 0.95, 2, 74, 0.48, z), cube("#D8E4EA", 2.3, 0.07, 2.1, 74, 0.98, z), cube("#1E2A36", 1.5, 1.4, 1.4, 74, 1.7, z), cube("#22303E", 2.5, 0.34, 2.3, 74, 2.5, z), block(72.55, 75.45, z - 1.35, z + 1.35), solid(72.8, 75.2, z - 1.1, z + 1.1, 0, 2.7));
    for (let s of [-1, 1]) (glow("#5AD0FF", 0.07, 0.07, 2.36, 74 + s * 1.27, 2.36, z), glow("#5AD0FF", 2.56, 0.07, 0.07, 74, 2.36, z + s * 1.17), glow("#5AD0FF", 0.06, 0.07, 2.06, 74 + s * 1.13, 0.1, z));
    for (let s of [-1, 1]) for (let k = 0; k < 6; k++) goods(["water", "oj", "chips", "card", "tower", "fan"][k], 74 + s * 0.93, 1.12, z - 0.8 + k * 0.32, 0.9, s * W);
    (shine(72.2, z, CYAN, 4.6, 0.8), shine(75.8, z, CYAN, 4.6, 0.8));
  }
  // the police parasol at the crossing
  (add(mn(0.05, 0.05, 2.5, 6), flat("#D8D8DC"), 68, 1.25, 30.6), add(new THREE.ConeGeometry(1.3, 0.5, 10), flat("#2E5EA8"), 68, 2.6, 30.6), add(mn(1.3, 1.3, 0.09, 10), flat("#F4F2EC"), 68, 2.36, 30.6), cube("#F4F2EC", 0.7, 0.95, 0.5, 68, 0.48, 30.6), cube("#2E5EA8", 0.72, 0.26, 0.52, 68, 0.62, 30.6), post(68, 30.6, 0.7));
  // the little train that carries people along the street; it waits here
  {
    let x = 80, c = "#C8323A";
    [0, 2.75, 5.3].forEach((d, k) => {
      let z = 1.9 + d;
      (cube(c, 1.25, 0.6, 2.2, x, 0.62, z), cube("#F4E4BE", 1.29, 0.12, 2.24, x, 0.66, z), cube("#26262C", 1.05, 0.2, 2, x, 0.24, z), cube(k ? "#F4E4BE" : c, 1.4, 0.1, 2.3, x, 2.06, z), cube("#D8A84A", 1.44, 0.07, 2.34, x, 1.98, z));
      for (let a of [-0.56, 0.56]) for (let b of [-1, 1]) cube("#D8A84A", 0.06, 1.1, 0.06, x + a, 1.45, z + b);
      for (let a of [-0.6, 0.6]) for (let b of [-0.7, 0.7]) add(mn(0.24, 0.24, 0.14, 12), flat("#26262C"), x + a, 0.24, z + b, 0, { rz: W });
      if (k) for (let b of [-0.55, 0.45]) (cube("#8A5A38", 1.05, 0.08, 0.4, x, 0.98, z + b), cube("#8A5A38", 1.05, 0.45, 0.07, x, 1.2, z + b + 0.22));
      else (cube(c, 1.1, 0.5, 0.9, x, 1.1, z - 0.6), add(mn(0.13, 0.17, 0.5, 8), flat("#26262C"), x, 1.56, z - 0.7), cube("#8A5A38", 1, 0.5, 0.1, x, 1.2, z + 0.7), glow("#FFE9C0", 0.24, 0.24, 0.06, x, 1.05, z - 1.12));
      k && cube("#26262C", 0.1, 0.1, 0.6, x, 0.36, z - 1.35);
    });
    (block(x - 1.02, x + 1.02, 0.4, 8.7), solid(x - 0.7, x + 0.7, 0.8, 8.3, 0, 2.1));
  }
  // tall name boards over both sides, as far as one can see
  for (let [n, x, y, z] of [[1, 66.72, 7.6, 8.8], [3, 66.72, 7, 13], [2, 66.72, 6.8, 25.8], [4, 66.72, 6.8, 30.8], [5, 66.72, 9.2, -8], [2, 81.3, 7.2, 1], [1, 81.3, 7.4, 4.6], [4, 81.3, 6.8, 29], [3, 81.3, 6.8, 47.2]]) blade("sign_nw" + n, x, y, z, 0.95, 3.8);
  // palms in a long planter of red granite
  {
    let x = 80.95, z = 47.4;
    (cube("#7E3A34", 1.3, 0.62, 4.6, x, 0.31, z), cube("#96483E", 1.42, 0.09, 4.72, x, 0.65, z), cube("#3E6A3A", 1.1, 0.14, 4.4, x, 0.72, z), block(x - 1, x + 1, z - 2.65, z + 2.65));
    for (let q of [-2.3, 0, 2.3]) cube("#6E2E2A", 1.48, 0.8, 0.4, x, 0.4, z + q);
    for (let q of [-1.2, 1.2]) {
      add(mn(0.13, 0.2, 0.9, 7), flat("#5A4030"), x, 1.15, z + q);
      for (let k = 0; k < 11; k++) { let a = (k * PI * 2) / 11, up = k % 2 ? 0.35 : -0.05; for (let [d, h, w] of [[0.3, 1.72, 0.2], [0.66, 1.72 + up * 0.7, 0.17], [0.98, 1.56 + up, 0.11]]) cube(["#3E6E34", "#4E8040", "#5E9048"][k % 3], w, 0.05, 0.42, x + sin(a) * d * 0.75, h, z + q + cos(a) * d * 0.95, a); }
    }
    shine(x - 1.2, z, GOLD, 4, 0.4);
  }
  // the little white car of the police, by its parasol
  {
    let x = 67.3, z = 27.4;
    (cube("#F4F4F0", 1.1, 0.72, 1.9, x, 0.72, z), cube("#26262C", 0.96, 0.62, 1.2, x, 1.38, z + 0.1, 0), cube("#A8C4CC", 1, 0.44, 1.1, x, 1.4, z + 0.1, 0, { glow: 1 }), cube("#F4F4F0", 1.12, 0.1, 1.5, x, 1.74, z + 0.1), cube("#2E5EA8", 1.13, 0.16, 1.92, x, 0.72, z), glow("#5AD0FF", 0.3, 0.12, 0.16, x - 0.2, 1.85, z), glow("#FF4A3A", 0.3, 0.12, 0.16, x + 0.2, 1.85, z));
    for (let a of [-0.5, 0.5]) for (let b of [-0.62, 0.62]) add(mn(0.25, 0.25, 0.16, 12), flat("#26262C"), x + a, 0.25, z + b, 0, { rz: W });
    (block(x - 0.88, x + 0.88, z - 1.28, z + 1.28), solid(x - 0.55, x + 0.55, z - 0.95, z + 0.95, 0, 1.8));
  }
  let post2 = (x, z, id, w, h, r) => (cube("#5A5E66", 0.08, 3, 0.08, x, 1.5, z), post(x, z, 0.2), on(x, z, r, () => { for (let s of [0, PI]) pic(id, w, h, 0, 2.6, s ? -0.07 : 0.07, s); cube("#E8E4DA", w + 0.05, h + 0.05, 0.08, 0, 2.6, 0); }));
  (post2(67.2, -18.4, "sign_nj", 1.5, 0.5, 0), post2(67.6, 14.6, "sign_nj", 1.5, 0.5, 0), post2(80.9, 32.6, "sign_nj", 1.5, 0.5, 0), post2(80.8, 40.8, "nj_bund", 0.7, 1.05, 0), post2(80.8, 31.2, "nj_stop", 0.7, 0.7, 0), pole(80.9, 52.4, 0, "sign_bund", 1.15));
}

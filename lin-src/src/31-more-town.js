// The longer Shanghai: Anfu Road goes on to the east, an ordinary street goes west to Yu Garden,
// the Bund runs behind both of them, and a ferry crosses to Pudong.
var KOI = [],
  FERRY = null,
  PIER = { x: 40, a: 71.6, b: 102.2 }, // the ferry goes back and forth along x = 40
  BIKES = [], // shared bikes: { x, z, r, color, g }
  BIKE_COLORS = {
    blue: { "#C8323A": "#2F8FE8", "#4A3024": "#2A2A30", "#C8A070": "#F4F6FA", "#8A6238": "#C4D8EC" },
    yellow: { "#C8323A": "#F6C21E", "#4A3024": "#2A2A30", "#C8A070": "#F6D65A", "#8A6238": "#C8941A" },
  };
function moreTown(i, tools, sh) {
  let { on, ground, house, face, roof, solid, block, post, open, TREES } = tools,
    { add, plane, box, mat, flat, M, vox, tx, lamp, into, eave } = i,
    { b, W: table, B: crown, P: trunk, L: rnd, mn } = sh,
    { PI, sin, cos, abs, floor, hypot } = Math,
    G = { glow: 1 },
    B = (x, y, z) => new THREE.BoxGeometry(x, y, z),
    cube = (c, w, h, d, x, y, z, r = 0, o = {}) => add(B(w, h, d), flat(c, o.glow ? G : {}), x, y, z, r, o),
    v = M(),
    dith = M({ dith: 1, tree: 1 });

  // ---- things that stand along the streets
  let bigTree = (x, z) => {
      (add(crown, dith, x, 0, z, x * 1.7 + z), add(trunk, v, x, 0.02, z, x * 2.3), cube("#6E6456", 1.1, 0.02, 1.1, x, 0.03, z, 0, { nc: 1 }), post(x, z, 0.4));
      (TREES.add(solid(x - 2.4, x + 2.4, z - 2.3, z + 2.3, 4.3, 7.4)), TREES.add(solid(x - 0.15, x + 0.15, z - 0.15, z + 0.15, 0, 4.4)));
    },
    smallTree = (x, z, r = 0) => {
      (add(i.tree, i.treeMat, x, 0.1, z, r), add(mn(0.09, 0.11, 1.3, 6), flat("#5A4030"), x, 0.6, z), cube("#8E8C88", 0.9, 0.12, 0.9, x, 0.06, z), post(x, z, 0.55));
      (TREES.add(solid(x - 0.75, x + 0.75, z - 0.75, z + 0.75, 1.9, 3.9)), TREES.add(solid(x - 0.12, x + 0.12, z - 0.12, z + 0.12, 0, 2)));
    },
    bench = (x, z, r = 0) => {
      on(x, z, r, () => {
        cube("#8A5A38", 1.6, 0.07, 0.44, 0, 0.46, 0);
        cube("#8A5A38", 1.6, 0.3, 0.06, 0, 0.78, -0.2);
        for (let k of [-0.62, 0.62]) cube("#5A5E66", 0.1, 0.44, 0.4, k, 0.22, 0);
      });
      abs(sin(r)) > 0.5 ? block(x - 0.4, x + 0.4, z - 0.95, z + 0.95) : block(x - 0.95, x + 0.95, z - 0.4, z + 0.4);
    },
    pole = (x, z, r, sign, w) => {
      (add(mn(0.045, 0.045, 2.7, 7), flat("#8E9298"), x, 1.35, z), post(x, z, 0.2));
      on(x, z, r, () => {
        for (let s of [0, PI]) add(plane(sign, w, 0.38, { fit: 1 }), mat(sign, G), 0, 2.45, s ? -0.05 : 0.05, s, { nc: 1 });
        cube("#F4F0EC", w + 0.04, 0.42, 0.08, 0, 2.45, 0);
      });
    },
    flowers = (x, z, cols, n = 9) => {
      add(mn(0.17, 0.13, 0.3, 8), flat("#8E9AA2"), x, 0.15, z);
      for (let k = 0; k < n; k++) cube(cols[k % cols.length], 0.1, 0.1, 0.1, x + sin(k * 2.4) * 0.13, 0.42 + (k % 3) * 0.08, z + cos(k * 2.4) * 0.13, k);
      for (let k = 0; k < 5; k++) cube("#4E7A44", 0.03, 0.18, 0.03, x + sin(k * 1.3) * 0.08, 0.35, z + cos(k * 1.3) * 0.08);
    },
    // four bikes in a row, blue and yellow mixed
    rack = (x, z, r, cols) => {
      cols.split("").forEach((c, k) => {
        let s = (k - (cols.length - 1) / 2) * 0.72;
        BIKES.push({ x: x + cos(r) * s, z: z - sin(r) * s, r: r - PI / 2, color: c === "b" ? "blue" : "yellow" });
      });
    },
    // an open shop front: the counter looks out on the street. Local z points to the street.
    stall = (x, z, r, o) => {
      let w = o.w || 4.4,
        d = 2.65,
        wall = o.wall || "#24382F",
        trim = o.trim || "#2E4A3E";
      on(x, z, r, () => {
        add(plane("woodfloor", w - 0.1, d), mat("woodfloor", { ...G, keep: 1 }), 0, 0.025, -d / 2, 0, { rx: -PI / 2, nc: 1 });
        add(plane("shopside", w - 0.1, 2.75), mat("shopside", G), 0, 1.375, -d + 0.01, 0, { nc: 1 });
        for (let k of [-1, 1]) {
          add(plane("shopside", d, 2.75), mat("shopside", G), k * (w / 2 - 0.06), 1.375, -d / 2, (-k * PI) / 2, { nc: 1 });
          cube(wall, 0.12, 3, d, k * (w / 2), 1.5, -d / 2);
          cube(trim, 0.2, 2.8, 0.2, k * (w / 2 - 0.08), 1.4, -0.05);
        }
        add(plane("ceil", w - 0.1, d), mat("ceil", G), 0, 2.75, -d / 2, 0, { rx: PI / 2, nc: 1 });
        let bd = tx[o.board].image,
          q = 1.32 / 80;
        add(plane(o.board, bd.width * q, bd.height * q, { fit: 1 }), mat(o.board, G), -w / 2 + 1.05, 1.95, -d + 0.06, 0, { nc: 1 });
        cube("#2A1414", bd.width * q, bd.height * q, 0.04, -w / 2 + 1.05, 1.95, -d + 0.03);
        add(plane(o.sign, 4.35, 0.575, { fit: 1 }), mat(o.sign, G), 0, 2.72, 0.1, 0, { nc: 1 });
        cube(trim, w, 0.6, 0.12, 0, 2.72, 0.03);
        add(plane("awning", w, 1.3), mat("awning", { ...G, two: 1 }), 0, 3.05, 0.55, 0, { rx: -1.25 });
        cube(trim, w - 1, 0.84, 0.5, 0.1, 0.42, -0.8, 0, { glow: 1 });
        add(plane("wood", w - 1, 0.7), mat("wood", G), 0.1, 0.44, -0.54, 0, { nc: 1 });
        cube("#E8D0A8", w - 0.9, 0.05, 0.62, 0.1, 0.87, -0.8, 0, { glow: 1 });
        for (let k of [-w / 2 + 0.6, 0, w / 2 - 0.6]) lamp(k, 2.55, 0.5);
        cube(wall, w + 0.1, 0.22, 2.9, 0, 2.95, -1.4);
        o.inside();
      });
      let s = r ? -1 : 1;
      block(x - w / 2 - 0.05, x + w / 2 + 0.05, Math.min(z + s * 0.45, z - s * 4), Math.max(z + s * 0.45, z - s * 4));
    },
    goods = (id, x, y, z, k = 1, r = 0) => {
      let g = add((goods[id] ||= alone({ item: id })), v, x, y, z, r, { nc: 1 });
      g.scale.setScalar(k);
    },
    board = (y, z, w, c = "#C89C68") => cube(c, w, 0.04, 0.42, 0.1, y, z, 0, { glow: 1 });

  // ---- Anfu Road, the eastern half
  let brick = { wall: "#B45C36", edge: "#EFE4CC", side: "up_brick" },
    cream = { wall: "#DCCDA6", edge: "#F4EBD2", side: "up_cream" },
    grey = { wall: "#8E9296", edge: "#5C6066", side: "up_grey" },
    up = (t, n) => Array.from({ length: n }, () => [t, 3]),
    NORTH = 32,
    SOUTH = 40;
  for (let s of [-1, 1]) {
    let [a, c] = s > 0 ? [23, 62.3] : [-62.3, -23];
    (ground("pave", a, c, 32, 33.9, 0.02), ground("pave", a, c, 38.1, 40, 0.02), ground("asphalt", a, c, 33.9, 38.1, 0.014));
    // (no kerb where cars turn into the little west road)
    for (let [z, q] of [[33.95, a], [38.05, s > 0 ? a : -56.4]]) cube("#C8C2B6", c - q, 0.07, 0.14, (q + c) / 2, 0.035, z);
    for (let x = a + 1.2; x < c; x += 2.4) cube("#E8E4D8", 1.1, 0.004, 0.09, x, 0.018, 36, 0, { nc: 1 });
    // the walls of the houses at the crossing
    (face(0, 31.7, s > 0 ? 23.4 : -29.2, s > 0 ? 29.2 : -23.4, "wv"), face(PI, 40.8, s > 0 ? 23.4 : -29.2, s > 0 ? 29.2 : -23.4, "vw"));
    // the little road from here down to the Bund
    ground("cobble", s > 0 ? 56.4 : -62.5, s > 0 ? 62.5 : -56.4, 40, 52, 0.012);
    open(s > 0 ? 56.6 : -62.2, s > 0 ? 62.2 : -56.6, 39, 53);
  }
  let shell = (x0, x1, z, r, s, n, sides) => b(x0, x1, z, r, 3.9, { ...s, gh: 3.06, g: [], up: up(s.side, n), sides, roof: 1.2, hollow: 1 });
  // north side: bakery, houses, flowers, stationery
  (shell(30, 35.6, NORTH, 0, cream, 2, [-1]),
    b(35.6, 40, NORTH, 0, 3.9, { ...brick, gh: 3, g: [["", 0.2], ["sh_qipao", 4]], up: up("up_brick", 2), sides: [], roof: 1.3 }),
    shell(40, 45, NORTH, 0, cream, 1, [-1, 1]),
    b(45, 51, NORTH, 0, 3.9, { ...grey, gh: 3, g: [["", 0.5], ["sh_music", 4], ["", 1]], up: up("up_grey", 2), sides: [-1, 1] }),
    shell(51, 56, NORTH, 0, brick, 2, [-1, 1]),
    b(56, 62.4, NORTH, 0, 3.9, { ...cream, gh: 3, g: [["", 0.2], ["sh_cosm", 4], ["sh_door", 2]], up: up("up_cream", 2), sides: [-1, 1], roof: 1.2 }));
  // south side: sweets, a small park, houses
  (b(29.8, 38, SOUTH, PI, 4.5, { ...brick, gh: 3, g: [["", 0.2], ["sh_photo", 4], ["sh_door", 2], ["", 2]], up: up("up_brick", 2), sides: [-1, 1], roof: 1.3 }),
    b(38.2, 43.6, SOUTH, PI, 4.5, { ...cream, gh: 3, g: [["", 0.6], ["sh_tearoom", 4]], up: up("up_cream", 1), sides: [-1, 1], roof: 1.3 }),
    b(52.2, 56.4, SOUTH, PI, 4.5, { ...brick, gh: 3, g: [["sh_books", 4]], up: up("up_brick", 2), sides: [-1, 1], roof: 1.3 }),
    house(52.4, 56.3, 44.7, 52, 3),
    face(PI / 2, 56.3, 45, 51.4, "wdv"),
    0);
  // the park
  (cube("#7EA05A", 8.4, 0.04, 6.2, 47.9, 0.01, 43.2, 0, { nc: 1 }), ground("court", 46.8, 49, 40, 45.4, 0.04), open(44, 51.9, 39, 45.6));
  (house(43.8, 52.2, 46.5, 51.8, 2.8), face(PI, 44.97, 45.1, 52.1, "wvww"), bigTree(45.4, 42.4), bigTree(50.6, 44), bench(47.9, 44.2, PI), bench(45.9, 43.9, PI));
  for (let x = 44.2; x < 52; x += 1.5) (cube("#4E7A44", 1.5, 0.85 + (x * 7 % 3) * 0.1, 0.36, x, 0.45, 44.72, 0), cube("#6E9A50", 1.4, 0.1, 0.3, x, 0.92 + (x * 7 % 3) * 0.05, 44.72, 0));
  for (let [x, z] of [[44.4, 40.4], [51.4, 40.6], [51.2, 41.8], [44.3, 44.2]]) flowers(x, z, ["#E86A8A", "#F6D266", "#F4F0EC"]);
  for (let [x, z] of [[27.2, 33.55], [38.4, 33.55], [47.8, 33.55], [57.4, 33.55], [32.4, 38.45], [40.6, 38.45], [54.6, 38.45]]) bigTree(x, z);
  (table(29.4, 32.95, "#E8A0AC"), table(41, 39.2, "#3E6A58"), pole(23.6, 38.6, PI / 2, "sign_anfu", 1.5), pole(-23.6, 33.4, PI / 2, "sign_anfu", 1.5), pole(61.8, 51.6, 0, "sign_bund", 1.15), pole(-61.8, 51.6, 0, "sign_bund", 1.15));

  // bakery: trays full of bread
  stall(32.8, NORTH, 0, {
    w: 5.4, board: "board_bake", sign: "sign_bake", wall: "#8A5230", trim: "#A8683A",
    inside() {
      cube("#F6EFE0", 4.2, 0.14, 0.46, 0.1, 0.96, -0.78, 0, { glow: 1 });
      cube("#FFFFFF", 4.3, 0.04, 0.5, 0.1, 1.04, -0.78, 0, { glow: 1 });
      ["croi", "tart", "pine", "croi"].forEach((g, k) => { for (let n = 0; n < 4; n++) goods(g, -1.65 + k * 1.02 + n * 0.24, 1.13 + (n & 1) * 0.02, -0.72 - (n & 1) * 0.1, 0.8, n); });
      for (let y of [1.05, 1.5, 1.95]) { board(y, -2.4, 3); for (let n = 0; n < 9; n++) goods(["bread", "croi", "pine"][(n + y * 10) % 3 | 0], -0.4 + n * 0.3, y + 0.12, -2.38, 0.9, n); }
      goods("bigcake", 2.1, 1.08, -0.78, 1.1);
    },
  });
  // flowers: buckets on the pavement
  stall(42.5, NORTH, 0, {
    w: 4.6, board: "board_flower", sign: "sign_flower", wall: "#5E2E46", trim: "#7E3E5E",
    inside() {
      ["rose", "sunf", "tulip"].forEach((g, k) => { for (let n = 0; n < 4; n++) goods(g, -1.4 + k * 1.05 + (n & 1) * 0.36, 1.12 + (n >> 1) * 0.1, -0.7 - (n >> 1) * 0.24, 1, n); });
      for (let y of [1.1, 1.65]) { board(y, -2.4, 2.4); for (let n = 0; n < 6; n++) goods(["rose", "tulip", "sunf"][n % 3], 0 + n * 0.36, y + 0.3, -2.36, 0.9, n); }
    },
  });
  for (let k = 0; k < 7; k++) flowers(40.6 + (k > 2 ? 1.5 : 0) + k * 0.4, 32.62 + (k & 1) * 0.16, [["#C8323A"], ["#F6C21E"], ["#E86A8A", "#F4F0EC"], ["#9A7AC4"]][k % 4], 11);
  (block(40.2, 41.9, 32, 32.95), block(43.3, 45, 32, 32.95));
  // stationery and books
  stall(53.5, NORTH, 0, {
    w: 4.6, board: "board_paper", sign: "sign_paper", wall: "#22384E", trim: "#2F5070",
    inside() {
      for (let y of [0.95, 1.4, 1.85, 2.3]) { board(y, -2.4, 2.6); for (let n = 0; n < 17; n++) cube(["#C8323A", "#3A72B4", "#E8B84A", "#3E8A54", "#F1E5CC", "#7A5A8A"][(n * 7 + y * 10) % 6 | 0], 0.11, 0.26 + (n % 3) * 0.03, 0.2, -1 + n * 0.14, y + 0.16, -2.38, 0, { glow: 1 }); }
      ["book_", "pen", "note", "map_"].forEach((g, k) => { for (let n = 0; n < 3; n++) goods(g, -1.4 + k * 0.85 + n * 0.2, 1.02, -0.72, 0.9, n * 0.4); });
    },
  });

  // ---- the ordinary street to the west: homes, washing, scooters, nothing to see and nice to walk
  let x = -30;
  for (let [w, h, l, u] of [[7, 3.1, "wdvw", 1], [6.4, 2.9, "vew", 0], [6.8, 3.2, "wvdw", 0]]) {
    (house(x - w, x, 25.6, 32, h), face(0, 32, x - w + 0.3, x - 0.3, l), (x -= w + 0.35));
  }
  x = -29.8;
  for (let [w, h, l] of [[6.6, 2.9, "vwdw"], [7.2, 3.2, "wdv"], [6.4, 3, "wvew"], [6, 3.1, "wdw"]]) {
    (house(x - w, x, 40, 45.4, h), face(PI, 40, x - w + 0.3, x - 0.3, l), (x -= w + 0.13));
  }
  (house(-56.3, -50, 45.6, 52, 3), face(-PI / 2, -56.3, 45.9, 51.6, "wdv"), face(-PI / 2, -56.3, 40.4, 45.2, "wv"));
  for (let [x, z, r] of [[-26, 33.2, 1], [-34.8, 38.7, 2], [-41.6, 33.2, 0], [-47.8, 38.7, 3], [-55, 38.7, 1], [-61.6, 41.4, 2]]) smallTree(x, z, r);
  for (let x of [-31.6, -44.4]) { // washing across the street
    cube("#3A302C", 0.02, 0.02, 8, x, 3.05, 36, 0, { nc: 1 });
    ["#C8504A", "#F4EFE2", "#3A72B4", "#E8B84A", "#5E9A6E"].forEach((c, k) => {
      (cube(c, 0.03, 0.7, 0.62, x, 2.68, 33.6 + k * 1.2, 0, { nc: 1 }), cube(c, 0.03, 0.2, 1, x, 2.93, 33.6 + k * 1.2, 0, { nc: 1 }));
    });
  }
  let scooter = (x, z, c) => {
    (cube(c, 0.3, 0.3, 0.9, x, 0.42, z), cube("#2A2A30", 0.26, 0.1, 0.5, x, 0.66, z - 0.2), cube(c, 0.3, 0.6, 0.12, x, 0.66, z + 0.45), cube("#2A2A30", 0.6, 0.05, 0.05, x, 1, z + 0.42));
    for (let k of [-0.42, 0.5]) add(mn(0.2, 0.2, 0.1, 10), flat("#2A2A30"), x, 0.2, z + k, 0, { rz: PI / 2 });
    block(x - 0.45, x + 0.45, z - 0.85, z + 0.85);
  };
  for (let [x, z, c] of [[-38.6, 39.3, "#C8504A"], [-37.5, 39.3, "#4A8A9A"], [-45.6, 32.7, "#E8DCC4"], [-47.2, 32.7, "#5E9A6E"]]) scooter(x, z, c);
  (bench(-50, 39.4, PI), bench(-33, 32.6, 0));
  for (let k = 0; k < 150; k++)
    add(i.leaf, flat(["#A4BE62", "#D8B84A", "#B8863A"][k % 3]), (k & 1 ? 23.5 : -61) + rnd(k, 1, 2) * 38, 0.026 + k * 1e-5, 32.3 + rnd(k, 4, 1) * 7.4, k, { rx: -PI / 2, nc: 1 });

  // ---- soup dumplings, just before the garden
  stall(-59.4, NORTH, 0, {
    w: 4.8, board: "board_xlb", sign: "sign_xlb", wall: "#5A221C", trim: "#8E3A2C",
    inside() {
      for (let k = 0; k < 4; k++) for (let n = 0; n < 2 + (k & 1); n++) goods("xlb", [-1.8, -1.1, 1, 1.7][k], 0.98 + n * 0.17, -0.8, 1.5, k);
      for (let y of [1.2, 1.7]) { board(y, -2.4, 2.4, "#7A3A26"); for (let n = 0; n < 7; n++) goods(n & 1 ? "teac" : "tang2", -0.1 + n * 0.32, y + 0.14, -2.36, 0.9, n); }
    },
  });
  b(-61.9, -56.9, NORTH, 0, 3.9, { ...brick, gh: 3.06, g: [], up: up("up_brick", 1), sides: [-1, 1], roof: 1.2, hollow: 1 });

  // ---- Yu Garden
  let X0 = -93, X1 = -64, Z0 = 26.4, Z1 = 50,
    white = (x0, x1, z0, z1) => {
      let w = x1 - x0, d = z1 - z0, long = Math.max(w, d);
      (cube("#EDE6D6", w, 2.5, d, (x0 + x1) / 2, 1.25, (z0 + z1) / 2), cube("#8E8A84", w + 0.04, 0.3, d + 0.04, (x0 + x1) / 2, 0.15, (z0 + z1) / 2));
      (eave((x0 + x1) / 2, 2.52, (z0 + z1) / 2, long, d > w ? PI / 2 : 0, "tile", 0.42), solid(x0, x1, z0, z1, 0, 2.95));
    },
    col = (x, z, h, c = "#8E2A22") => (add(mn(0.13, 0.13, h, 8), flat(c), x, h / 2, z), cube("#B8B2A6", 0.36, 0.14, 0.36, x, 0.07, z), post(x, z, 0.3)),
    // tips of a roof that curl up
    curl = (x, z, w, d, y) => {
      for (let a of [-1, 1]) for (let c of [-1, 1]) { cube("#4A4E54", 0.16, 0.16, 0.16, x + a * w, y + 0.12, z + c * d); cube("#4A4E54", 0.12, 0.2, 0.12, x + a * (w + 0.13), y + 0.28, z + c * (d + 0.13)); cube("#E0AE3A", 0.08, 0.12, 0.08, x + a * (w + 0.2), y + 0.42, z + c * (d + 0.2)); }
    };
  (ground("court", X0, X1, Z0, Z1, 0.012), ground("pave", X1, -62.3, 32, 40, 0.02));
  (white(X1, X1 + 0.4, Z0, 34), white(X1, X1 + 0.4, 38, Z1), white(X0 - 0.4, X0, Z0, 36.7), white(X0 - 0.4, X0, 39.7, Z1), white(X0, X1, Z0 - 0.4, Z0), white(X0, X1, Z1, Z1 + 0.4));
  (white(-63, -62.6, 39.8, 52), white(-63, -62.6, 28, 31.9), smallTree(-61.4, 47.6, 4));
  // the gate
  for (let z of [34.1, 37.9]) for (let x of [-64.9, -62.9]) (col(x, z, 3.2), cube("#E0AE3A", 0.3, 0.16, 0.3, x, 3.1, z));
  for (let x of [-64.9, -62.9]) (cube("#8E2A22", 0.2, 0.5, 4, x, 3.05, 36), cube("#2E5E4E", 0.22, 0.2, 4.1, x, 3.35, 36));
  (add(plane("sign_yu", 2, 0.6, { fit: 1 }), mat("sign_yu", G), -62.68, 2.98, 36, PI / 2, { nc: 1 }), add(plane("sign_yu", 2, 0.6, { fit: 1 }), mat("sign_yu", G), -65.12, 2.98, 36, -PI / 2, { nc: 1 }));
  (roof(-63.9, 36, 3.4, 5.2, 3.5, 1.1, 0.7), curl(-63.9, 36, 1.7, 2.6, 3.5), solid(-65.6, -62.2, 33.4, 38.6, 2.8, 4.8));
  for (let z of [34.6, 37.4]) lamp(-62.6, 2.6, z);
  // the west gate, to the lane by the station
  for (let z of [36.7, 39.7]) (col(-93.2, z, 3), lamp(-93.6, 2.4, z));
  (cube("#8E2A22", 0.2, 0.4, 3.2, -93.2, 2.95, 38.2), roof(-93.2, 38.2, 1.4, 4, 3.15, 0.7, 0.5), solid(-94, -92.4, 36.2, 40.2, 2.7, 3.9), ground("court", -93.5, -92.9, 36.8, 39.6, 0.018));
  add(plane("sign_yu", 1.7, 0.51, { fit: 1 }), mat("sign_yu", G), -93.36, 2.55, 38.2, -PI / 2, { nc: 1 });
  (cube("#5A1A18", 0.06, 0.58, 1.8, -93.3, 2.55, 38.2), open(-94.6, -90.6, 37, 39.4));
  open(-65.6, -60, 34.5, 37.5);
  // stone lions
  for (let z of [33.1, 38.9]) {
    add(vox((x, y, z) => { let e = (a, b, c, r, s, t) => ((x - a) / r) ** 2 + ((y - b) / s) ** 2 + ((z - c) / t) ** 2 < 1, m = (x * 3 + y * 5 + z) % 7 === 0 ? "#A8A296" : "#C4BEB0";
      return y > 14 ? (abs(x) < 7 && abs(z) < 7 && y < 22 ? "#9A948A" : 0) : e(0, -4, 3, 5.4, 5, 5) ? (z > 6 && y === -5 && abs(x) === 2 ? "#4A443E" : z > 6 && y === -2 && abs(x) < 3 ? "#6E3A32" : m) : e(0, 5, -1, 5, 9, 5.5) || (abs(abs(x) - 3) < 1.6 && z > 1 && z < 5 && y > 3) ? m : 0; },
      [-8, 8], [-10, 23], [-8, 9], 6, { base: 22, s: 3 }), v, -61.7, 0, z, PI / 2);
    block(-62.1, -61.3, z - 0.45, z + 0.45);
  }
  // water, its stones and the crooked bridge
  let pond = { x0: -88, x1: -71.6, z0: 29.6, z1: 44.4 };
  { let g = new THREE.PlaneGeometry(pond.x1 - pond.x0, pond.z1 - pond.z0), q = g.attributes.uv;
    for (let k = 0; k < 4; k++) q.setXY(k, q.getX(k) * 4, q.getY(k) * 4);
    add(g, mat("water", { keep: 1, ...G }), (pond.x0 + pond.x1) / 2, 0.03, (pond.z0 + pond.z1) / 2, 0, { rx: -PI / 2, nc: 1 }); }
  let decks = [[-72, -75, 37], [-75, -77.6, 34], [-83, -85.6, 36.4], [-85.6, -88.4, 39.6]],
    onDeck = (x, z) => (x > -84 && x < -76.4 && z > 31.4 && z < 39.6) || [[-75.9, -71, 36, 38], [-75.9, -74, 33, 38], [-78, -74, 33, 35], [-86.6, -82.6, 35.4, 37.4], [-86.6, -84.6, 35.4, 40.6], [-89, -84.6, 38.6, 40.6]].some((r) => x > r[0] && x < r[1] && z > r[2] && z < r[3]);
  for (let s = 0; s < 124; s++) {
    let t = (s / 124) * 2 * (pond.x1 - pond.x0 + pond.z1 - pond.z0), w = pond.x1 - pond.x0, d = pond.z1 - pond.z0,
      [x, z] = t < w ? [pond.x0 + t, pond.z0] : t < w + d ? [pond.x1, pond.z0 + t - w] : t < 2 * w + d ? [pond.x1 - (t - w - d), pond.z1] : [pond.x0, pond.z1 - (t - 2 * w - d)];
    if (onDeck(x, z)) continue;
    let k = 0.26 + rnd(s, 2, 9) * 0.3;
    add(new THREE.IcosahedronGeometry(k, 0), flat(["#B8B2A6", "#A09A8E", "#C8C2B4"][s % 3]), x + (rnd(s, 1, 1) - 0.5) * 0.3, 0.08, z + (rnd(s, 3, 1) - 0.5) * 0.3, s);
  }
  let plank = (x0, x1, z0, z1) => { (cube("#8A5A38", x1 - x0, 0.1, z1 - z0, (x0 + x1) / 2, 0.03, (z0 + z1) / 2, 0, { nc: 1 }), open(x0 + 0.12, x1 - 0.12, z0 + 0.25, z1 - 0.25)); },
    rail = (x0, z0, x1, z1) => { let w = abs(x1 - x0), d = abs(z1 - z0);
      for (let y of [0.3, 0.62]) cube("#A83228", w || 0.07, 0.07, d || 0.07, (x0 + x1) / 2, y, (z0 + z1) / 2);
      let n = Math.max(1, Math.round((w + d) / 0.8)); for (let k = 0; k <= n; k++) cube("#8E2A22", 0.1, 0.74, 0.1, x0 + ((x1 - x0) * k) / n, 0.37, z0 + ((z1 - z0) * k) / n); };
  // east part of the bridge, then west part
  (plank(-75.6, -71, 36.2, 37.8), plank(-75.6, -74, 33.2, 37.8), plank(-77.8, -74, 33.2, 34.8), plank(-86.3, -82.8, 35.6, 37.2), plank(-86.3, -84.7, 35.6, 40.4), plank(-89, -84.7, 38.8, 40.4));
  (rail(-71.6, 36.2, -74, 36.2), rail(-74, 36.2, -74, 33.2), rail(-74, 33.2, -77.2, 33.2), rail(-71.6, 37.8, -75.6, 37.8), rail(-75.6, 37.8, -75.6, 34.8), rail(-75.6, 34.8, -77.2, 34.8));
  (rail(-83.4, 35.6, -86.3, 35.6), rail(-86.3, 35.6, -86.3, 38.8), rail(-86.3, 38.8, -88, 38.8), rail(-83.4, 37.2, -84.7, 37.2), rail(-84.7, 37.2, -84.7, 40.4), rail(-84.7, 40.4, -88, 40.4));
  // the teahouse in the middle
  (cube("#B8B2A6", 6.4, 0.12, 7, -80.3, 0.05, 35.6, 0, { nc: 1 }), open(-83.3, -77.3, 32.3, 38.9));
  for (let x of [-82.6, -80.3, -78]) for (let z of [33, 38.2]) (x === -80.3 ? 0 : 1) && col(x, z, 2.9);
  for (let z of [33, 38.2]) cube("#A83228", 4.6, 0.3, 0.14, -80.3, 2.7, z);
  for (let x of [-82.6, -78]) cube("#A83228", 0.14, 0.3, 5.2, x, 2.7, 35.6);
  (cube("#5A1A18", 5, 0.1, 5.6, -80.3, 2.9, 35.6), roof(-80.3, 35.6, 6.4, 7, 2.95, 1.2, 1.6), curl(-80.3, 35.6, 3.2, 3.5, 2.95));
  (cube("#8E2A22", 3.2, 1.5, 3.6, -80.3, 4.3, 35.6), roof(-80.3, 35.6, 4.6, 5, 5, 1.3, 1.5), curl(-80.3, 35.6, 2.3, 2.5, 5), add(new THREE.SphereGeometry(0.26, 8, 6), flat("#E0AE3A"), -80.3, 6.5, 35.6));
  for (let [x, z, r] of [[-80.3, 37.42, 0], [-80.3, 33.78, PI], [-78.68, 35.6, PI / 2], [-81.92, 35.6, -PI / 2]]) add(plane("win", 2.4, 0.9, { fit: 1 }), mat("win", G), x, 4.35, z, r, { nc: 1 });
  solid(-83.6, -77, 32, 39.2, 2.7, 6.6);
  for (let [x, z] of [[-82, 33.6], [-82, 37.6], [-78.6, 33.6], [-78.6, 37.6]]) lamp(x, 2.5, z);
  (add(mn(0.45, 0.45, 0.05), flat("#6E3A2A"), -80.6, 0.74, 34.2), add(mn(0.08, 0.14, 0.7, 7), flat("#5A2A20"), -80.6, 0.37, 34.2), post(-80.6, 34.2, 0.55), goods("teac", -80.7, 0.82, 34.15, 1.2), goods("teac", -80.42, 0.82, 34.3, 1.2));
  for (let [x, z] of [[-81.4, 34], [-79.8, 34]]) (add(mn(0.2, 0.17, 0.44, 8), flat("#8A5A38"), x, 0.22, z), post(x, z, 0.28));
  // rocks with holes, like in the real garden
  let rock = vox((x, y, z) => { let n = sin(x * 0.42 + y * 0.3) * cos(z * 0.5 - y * 0.22) + sin(y * 0.55 + z * 0.3) * 0.6, r = 9 + (y > 0 ? 3 : 0) + sin(y * 0.4) * 2.4 - Math.max(0, -y - 8) * 0.7;
      return hypot(x, z * 1.3) < r + n * 2.6 && !(hypot(x - 3, y + 4) < 2.6) && !(hypot(x + 4, y - 4) < 2.2) ? (n > 0.5 ? "#C4BEB0" : n > -0.4 ? "#A8A296" : "#8A857A") : 0; },
    [-16, 16], [-22, 13], [-13, 13], 6, { base: 12, s: 5.4 });
  for (let [x, z, r, k] of [[-90.4, 28.6, 0.4, 1], [-88.2, 27.9, 2, 0.8], [-91.4, 47.6, 1, 1.1], [-66.4, 28.6, 3, 1.05], [-67.9, 47.9, 5, 0.8], [-85.6, 31.4, 1.2, 0.55], [-73.6, 42.6, 2.6, 0.5]]) {
    let g = add(rock, v, x, -0.05, z, r); g.scale.setScalar(k); (post(x, z, 0.95 * k), solid(x - 0.7 * k, x + 0.7 * k, z - 0.6 * k, z + 0.6 * k, 0, 2.2 * k));
  }
  let grove = (x0, x1, z0, z1, n, h0 = 2.6) => {
    for (let k = 0; k < n; k++) {
      let a = x0 + rnd(k, x0, 1) * (x1 - x0), c = z0 + rnd(k, z0, 2) * (z1 - z0), h = h0 + rnd(k, x1, 3) * 2.2, lean = (rnd(k, z1, 5) - 0.5) * 0.12;
      (add(mn(0.04, 0.055, h, 5), flat(["#6E9A4A", "#7EAA52", "#5E8A42"][k % 3]), a, h / 2, c, k, { rz: lean }), post(a, c, 0.22));
      for (let y = 0.5; y < h - 0.3; y += 0.55) cube("#A8C878", 0.12, 0.03, 0.12, a - lean * (y - h / 2), y, c, k, { nc: 1 });
      for (let q = 0; q < 7; q++) cube(["#5E8A3E", "#8AB85A", "#6EA04A"][q % 3], 0.46, 0.03, 0.11, a + sin(q * 2.1 + k) * 0.22, h * (0.48 + q * 0.085), c + cos(q * 2.1 + k) * 0.22, q * 1.7 + k, { rz: -0.35 });
    }
  };
  // along the west wall there is a path right through the bamboo
  for (let [x0, x1, z0, z1, n] of [[-92.8, -91.7, 30, 36, 23], [-92.8, -91.7, 40.4, 46, 21], [-89.9, -89.2, 30.4, 35.4, 15], [-89.9, -89.2, 41.4, 45, 12], [-79.6, -73, 26.7, 27.6, 26], [-88, -83, 26.7, 27.5, 18], [-66.2, -64.4, 27.2, 32.6, 22], [-66, -64.5, 40, 46.4, 24], [-84.6, -78, 48.4, 49.6, 28], [-75.6, -69.6, 48.4, 49.6, 26], [-90, -87.2, 48.2, 49.6, 14]]) grove(x0, x1, z0, z1, n);
  for (let [x, z, r] of [[-69.4, 41.4, 2], [-89.9, 36.4, 0], [-78.8, 46.9, 3], [-86.6, 47.4, 1], [-70, 28.4, 4], [-80.4, 28, 5]]) smallTree(x, z, r);
  (bench(-74.6, 46, 0), bench(-68.2, 33.2, -PI / 2), bench(-83.6, 45.8, 0));
  for (let k = 0; k < 15; k++) add(mn(0.3 + rnd(k, 1, 4) * 0.2, 0.34, 0.02, 9), flat("#5E9A4A"), [-73.4, -86.6, -79][k % 3] + rnd(k, 2, 4) * 1.6, 0.045, [41, 31.2, 42.4][k % 3] + rnd(k, 3, 4) * 1.6, 0, { nc: 1 });
  for (let k = 0; k < 4; k++) { let x = [-73, -86.2, -78.4, -72.6][k] + 0.5, z = [41.6, 32, 43.1, 40.6][k]; for (let q = 0; q < 6; q++) cube(q & 1 ? "#F6B8C8" : "#F08AA4", 0.16, 0.16, 0.08, x + sin(q) * 0.1, 0.14, z + cos(q) * 0.1, q); }
  // paths around the water
  (open(X0 + 0.3, X1 - 0.2, 44.9, Z1 - 0.3), open(X0 + 0.3, -88.5, Z0 + 0.3, Z1 - 0.3), open(X0 + 0.3, X1 - 0.2, Z0 + 0.3, 29.1), open(-71.1, X1 - 0.2, Z0 + 0.3, Z1 - 0.3));
  // carp
  let koi = (a, c) => vox((x, y, z) => { let r = hypot(x * 1.2, y * 1.6); return z > -9 && z < 8 && r < 3.4 - abs(z - 1) * 0.3 ? ((z + 20 + (x > 0 ? 2 : 0)) % 7 < 3.4 ? a : c) : z <= -9 && z > -13 && abs(y) < 1 && abs(x) < (-7 - z) * 0.6 ? a : 0; }, [-5, 5], [-3, 3], [-14, 9], 6, { base: 0, s: 1.5 });
  [["#F0702E", "#FBF4E6"], ["#E83A2E", "#FBF4E6"], ["#F6C21E", "#F0A02E"]].forEach(([a, c], k) => { let g = koi(a, c);
    for (let n = 0; n < 3; n++) { let f = add(g, v, 0, 0.06, 0, 0, { nc: 1, nr: 1 }); ((f.free = 1), KOI.push({ g: f, x: [-73.6, -79.6, -86.8][(n + k) % 3], z: [40.4, 42, 32.4][(n + k) % 3], r: 0.6 + n * 0.35 + k * 0.1, v: 0.5 + k * 0.12, p: k * 2 + n * 2.4 })); } });

  // ---- the pier, the ferry, Pudong
  ground("prom", PIER.x - 1.4, PIER.x + 1.4, 65.6, 67, 0.03);
  let pontoon = (z0, z1) => {
    (cube("#8A8E96", 8.6, 0.9, z1 - z0, PIER.x, -0.45, (z0 + z1) / 2), cube("#A87848", 8.4, 0.03, z1 - z0 - 0.2, PIER.x, 0.015, (z0 + z1) / 2, 0, { nc: 1 }));
    for (let s of [-1, 1]) { for (let y of [0.5, 0.95]) cube("#E8E4DA", 0.06, 0.06, z1 - z0, PIER.x + s * 4.2, y, (z0 + z1) / 2); for (let k = 0; k < 4; k++) cube("#E8E4DA", 0.08, 1, 0.08, PIER.x + s * 4.2, 0.5, z0 + 0.1 + (k * (z1 - z0 - 0.2)) / 3); }
    open(PIER.x - 3.9, PIER.x + 3.9, z0 + 0.1, z1 - 0.35);
  };
  (pontoon(66.4, 69.9), open(PIER.x - 1.1, PIER.x + 1.1, 65, 67));
  for (let s of [-1, 1]) (add(mn(0.09, 0.09, 3.2, 7), flat("#1E5AA0"), PIER.x + s * 1.5, 1.6, 66), post(PIER.x + s * 1.5, 66, 0.25));
  for (let r of [0, PI]) add(plane("sign_pier", 3, 0.575, { fit: 1 }), mat("sign_pier", G), PIER.x, 3, 66 + (r ? -0.07 : 0.07), r, { nc: 1 });
  cube("#153E70", 3.1, 0.62, 0.1, PIER.x, 3, 66);
  // ticket hut
  on(43.4, 63.3, PI, () => {
    (cube("#E8E2D4", 2.2, 0.95, 1.4, 0, 0.47, 0), cube("#1E5AA0", 2.24, 0.16, 1.44, 0, 0.9, 0), cube("#1E5AA0", 2.5, 0.16, 1.8, 0, 2.5, 0), cube("#E8E2D4", 2.2, 1.6, 0.1, 0, 1.7, -0.66));
    for (let s of [-1, 1]) (cube("#E8E2D4", 0.12, 1.6, 0.12, s * 1.04, 1.7, 0.62), cube("#E8E2D4", 0.1, 1.6, 1.3, s * 1.05, 1.7, -0.05));
  });
  block(42.1, 44.7, 62.2, 64.4); solid(42.3, 44.5, 62.6, 64, 0, 2.6);
  into(PIER.x, 0, PIER.a, 0, () => {
    let F = (c, w, h, d, x, y, z, g = 1) => { let m = cube(c, w, h, d, x, y, z, 0, { glow: g, nc: 1 }); return ((m.free = 1), m); };
    FERRY = F("#F4EFE2", 9.4, 0.5, 3.3, 0, -0.1, 0).parent;
    (F("#1E5AA0", 9.2, 0.7, 3.1, 0, -0.62, 0), F("#C8323A", 9.3, 0.1, 3.2, 0, -0.32, 0), F("#A87848", 9, 0.04, 3, 0, 0.16, 0));
    for (let s of [-1, 1]) { (F("#F4EFE2", 1.1, 0.5, 2, s * 5.05, -0.1, 0), F("#1E5AA0", 0.9, 0.6, 1.8, s * 4.95, -0.6, 0)); for (let y of [0.55, 0.95]) { F("#E8E4DA", 0.05, 0.05, 2.4, s * 5.4, y, 0); for (let q of [-1, 1]) F("#E8E4DA", 3.9, 0.05, 0.05, s * 3.4, y, q * 1.55); } for (let q of [-1.5, -0.5, 0.5, 1.5]) F("#E8E4DA", 0.07, 0.9, 0.07, s * 5.4, 0.6, q * 0.8); for (let k = 0; k < 4; k++) for (let q of [-1, 1]) F("#E8E4DA", 0.07, 0.9, 0.07, s * (1.6 + k * 1.2), 0.6, q * 1.55); }
    (F("#F4EFE2", 2.8, 2, 2.4, -3, 1.15, 0), F("#1E5AA0", 3, 0.14, 2.7, -3, 2.2, 0), F("#F4EFE2", 1.5, 1.1, 1.8, -3.3, 2.8, 0), F("#C8323A", 1.7, 0.12, 2, -3.3, 3.4, 0), F("#E8B84A", 0.5, 0.8, 0.5, -3.6, 3.8, 0));
    for (let q of [-1.22, 1.22]) for (let k of [-3.9, -3, -2.1]) F("#4A6478", 0.6, 0.7, 0.03, k, 1.45, q);
    for (let q of [-0.6, 0, 0.6]) F("#4A6478", 0.03, 0.5, 0.4, -2.54, 2.85, q);
    for (let x of [1.6, 3]) (F("#C87A34", 0.5, 0.08, 1.6, x, 0.6, 0), F("#C87A34", 0.08, 0.5, 1.6, x + 0.24, 0.85, 0), F("#5A5E66", 0.3, 0.42, 1.4, x, 0.36, 0));
    (F("#C8323A", 0.5, 0.34, 0.03, 5.2, 2, 0), F("#8E9298", 0.05, 1.9, 0.05, 5.44, 1.3, 0));
  });
  // Pudong side
  let PZ = 108.4;
  (ground("prom", -64, 72, PZ, 117, 0.02), pontoon(103.9, 107.5), open(PIER.x - 1.1, PIER.x + 1.1, 106.8, 109.2), open(-60, 62, 109, 116.6));
  (cube("#8E8A80", 200, 1.9, 0.5, 0, -0.92, 108.1), ground("prom", PIER.x - 1.4, PIER.x + 1.4, 107.3, 108.6, 0.03));
  for (let x = -63; x < 72; x += 1.5) abs(x - PIER.x) < 1.5 || abs(x - BRIDGE.x) < 2.8 || (cube("#5A5E66", 0.12, 1.05, 0.12, x, 0.54, PZ + 0.1), cube("#8E9298", 0.18, 0.1, 0.18, x, 1.1, PZ + 0.1));
  for (let y of [0.35, 0.65, 0.98]) (cube("#6E727A", 14.6, 0.05, 0.05, -56.2, y, PZ + 0.1), cube("#6E727A", 81.6, 0.05, 0.05, -2.2, y, PZ + 0.1), cube("#6E727A", 28, 0.05, 0.05, PIER.x + 15.5, y, PZ + 0.1));
  for (let x of [-30, -20, -4, 6, 16, 26, 34, 46]) { (add(mn(0.06, 0.09, 2.9, 8), flat("#5A6472"), x, 1.45, 109.7), cube("#5A6472", 0.06, 0.06, 1, x, 2.85, 110.1), add(new THREE.SphereGeometry(0.2, 8, 6), flat("#FFF4D8", G), x, 2.75, 110.5, 0, { nc: 1 })); post(x, 109.7, 0.3); }
  for (let [x, z, r] of [[-27, 115.6, 1], [-22, 115.6, 2], [-4, 115.8, 3], [7.5, 115.8, 4], [13.4, 115.8, 2], [19.4, 115.8, 5], [31.6, 115.8, 1], [37.2, 115.8, 3], [43, 115.8, 0], [48.6, 115.8, 2]]) smallTree(x, z, r);
  for (let x of [-25, -8, 11, 21, 30, 44]) bench(x, 110, PI);
  for (let x of [-17, -9]) for (let k = 0; k < 4; k++) flowers(x + (k - 1.5) * 0.5, 116.2, [["#C8323A"], ["#F6D266"]][k & 1], 9);
  (pole(37.8, 109.8, 0, "sign_pudong", 1.15), solid(-29, 30, 117.2, 119, 0, 1));
  // the foot of the tower, with its door
  (add(mn(5, 5.6, 1.1, 20), flat("#B4BCC6"), -13, 0.55, 124), add(mn(4.2, 4.2, 2.4, 20), flat("#8CA8B8"), -13, 2.2, 124), add(mn(5, 5, 0.3, 20), flat("#D08098"), -13, 3.5, 124));
  (cube("#5A6472", 3.6, 3.1, 1.4, -13, 1.55, 118.2), cube("#1A2430", 2, 2.2, 0.1, -13, 1.1, 117.46), cube("#8CD0E8", 0.9, 2, 0.06, -13.48, 1.05, 117.4, 0, { glow: 1 }), cube("#8CD0E8", 0.9, 2, 0.06, -12.52, 1.05, 117.4, 0, { glow: 1 }));
  (add(plane("sign_pearl", 3, 0.575, { fit: 1 }), mat("sign_pearl", G), -13, 2.7, 117.4, PI, { nc: 1 }), solid(-18, -8, 117.4, 130, 0, 9));
  // a little shop for things to take home
  stall(3.2, 116.6, PI, {
    w: 4.6, board: "board_gift", sign: "sign_gift", wall: "#3E2A52", trim: "#5E4478",
    inside() {
      for (let k = 0; k < 4; k++) (goods("tower", -1.4 + k * 0.5, 1.14, -0.8, 1, k), goods("fan", 0.6 + k * 0.32, 1.1, -0.8, 0.9, 0));
      for (let y of [1.05, 1.6, 2.1]) { board(y, -2.4, 2.4, "#4A3560"); for (let n = 0; n < 8; n++) goods(["tower", "card", "fan"][(n + y * 5) % 3 | 0], -0.2 + n * 0.3, y + 0.2, -2.36, 0.8, 0); }
    },
  });
  (cube("#3E2A52", 5, 0.7, 3.4, 3.2, 3.35, 118.2), solid(0.7, 5.7, 116.6, 120, 0, 3.8));

  let my = { cube, B, bigTree, smallTree, bench, pole, flowers, stall, goods, board, rack, scooter };
  (farSide(i, tools, sh, my), ringStreets(i, tools, sh, my), riverside(i, tools, sh, my), landmarks(i, tools, sh, my), trafficTown(i, tools, my));

  // ---- the shared bikes
  for (let [x, z, r, c] of [[3.4, 21.1, 0, "byb"], [26.2, 32.6, 0, "bbyy"], [-25.8, 39.3, 0, "ybyb"], [21, 61.7, 0, "byyb"], [-32, 61.7, 0, "yby"], [36.2, 61.7, 0, "bbyb"], [-53, 39.4, 0, "bby"], [34, 110, 0, "ybb"], [-17.8, 115.9, 0, "bbyy"], [21.6, -17.4, PI / 2, "byb"], [60.4, 39.2, 0, "ybb"], [-52, 61.7, 0, "byb"], [-52, 110.2, 0, "yby"], [-80, 61.7, 0, "byyb"], [-29.6, 135, 0, "bbyb"], [36, 141, 0, "yby"], [8, 141, 0, "byb"], [28, 20.9, 0, "byb"], [73.5, 63.9, 0, "byyb"], [-28, 20.9, 0, "yby"], [-61, 20.9, 0, "bby"], [-68.8, 114, PI / 2, "yby"], [-36, 161.1, 0, "byb"], [58, 161.1, 0, "ybb"]]) {
    rack(x, z, r, c);
    let n = c.length * 0.36 + 0.1;
    r ? (cube("#F4F0EC", 1.7, 0.004, 0.05, x, 0.026, z - n, 0, { nc: 1 }), cube("#F4F0EC", 1.7, 0.004, 0.05, x, 0.026, z + n, 0, { nc: 1 })) : (cube("#F4F0EC", 0.05, 0.004, 1.7, x - n, 0.026, z, 0, { nc: 1 }), cube("#F4F0EC", 0.05, 0.004, 1.7, x + n, 0.026, z, 0, { nc: 1 }));
  }
}

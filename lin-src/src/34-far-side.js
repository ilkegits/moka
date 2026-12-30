// The bridge to Pudong and the ordinary streets behind the Pearl Tower, the railway station in the far west,
// and two rooms to go into: the office in the skyscraper and the hot pot restaurant.
var BRIDGE = { x: -46, w: 2.6, a: 65.9, b: 108.3, h: 2.3 },
  TRAIN = null,
  TRAIN2 = null, // goes to Suzhou and Hangzhou in turn, on the second track
  MINS = [], // the minutes on the departure boards: [mesh, row]
  setBoards = () => {},
  STEAM = [],
  // how high the ground is; the bridge goes up and down, and there are steps in Jing'an Temple (39)
  deck = (x, z) => (S.ky != null && Math.abs(x - S.x) < 0.02 && Math.abs(z - S.z) < 0.02 ? S.ky : z > SU.from ? suHill(x, z) : Math.abs(x - BRIDGE.x) < 3.4 && z > BRIDGE.a && z < BRIDGE.b ? BRIDGE.h * Math.sin((Math.PI * (z - BRIDGE.a)) / (BRIDGE.b - BRIDGE.a)) : hill(x, z)),
  // the boats turn around before they come to the bridge
  sailBoats = (dt) => {
    for (let b of BOATS) {
      let p = b.position;
      p.x += b.v * dt;
      if ((p.x < -28 && b.v < 0) || (p.x > 92 && b.v > 0)) b.v *= -1;
      let want = b.v > 0 ? 0 : Math.PI;
      Math.abs(want - b.rotation.y) > 0.01 && (b.rotation.y += Math.sign(want - b.rotation.y) * Math.min(Math.abs(want - b.rotation.y), dt * 0.35));
    }
  };
Object.assign(HOME, {
  office: { x: 235, w: 11, d: 8.4, h: 3.1, door: [9, 116.2], out: 0 },
  hot: { x: 265, w: 9.4, d: 8.6, h: 3, door: [-88.3, 53.4], out: Math.PI },
  roof: { x: 310, w: 9, d: 7, h: 3, door: [-6, 52.65], out: 0 },
  ye: { x: 340, w: 6.4, d: 6, h: 2.7, door: [-22, -10.2], out: Math.PI / 2 },
});
function farSide(i, tools, sh, my) {
  let { on, ground, house, face, solid, block, post, open } = tools,
    { add, plane, mat, flat, M, vox, lamp, into } = i,
    { b, L: rnd, mn, W: table } = sh,
    { cube, B, bigTree, smallTree, bench, pole, flowers, stall, goods, board, rack, scooter } = my,
    { PI, sin, cos, abs } = Math,
    G = { glow: 1 },
    v = M(),
    brick = { wall: "#B45C36", edge: "#EFE4CC", side: "up_brick" },
    cream = { wall: "#DCCDA6", edge: "#F4EBD2", side: "up_cream" },
    grey = { wall: "#8E9296", edge: "#5C6066", side: "up_grey" },
    up = (t, n) => Array.from({ length: n }, () => [t, 3]),
    sign = (id, w, x, y, z, r = 0) => add(plane(id, w, (w * 46) / TEXS[id].image.width, { fit: 1 }), mat(id, G), x, y, z, r, { nc: 1 });

  // ---- the bridge: steel, with two arches on each side, like the old one over the Suzhou creek
  {
    let { x: X, a, b: z1, h } = BRIDGE,
      n = 42,
      step = (z1 - a) / n,
      steel = "#7E92A2",
      dark = "#5E7080",
      beam = (x0, y0, z0, x1, y1, z2, t, c = steel) => {
        let d = v3(x1 - x0, y1 - y0, z2 - z0),
          m = cube(c, t, t, d.length(), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z2) / 2);
        m.quaternion.setFromUnitVectors(v3(0, 0, 1), d.normalize());
      },
      arch = (k) => 0.95 + 3.1 * Math.max(0, sin((((k * 2) / n) % 1) * PI));
    for (let k = 0; k < n; k++) {
      let z = a + k * step,
        y = deck(X, z + 1e-4),
        y1 = k === n - 1 ? 0 : deck(X, z + step),
        tilt = Math.atan2(y1 - y, step);
      add(B(5.7, 0.34, step + 0.05), flat("#6A6E74"), X, (y + y1) / 2 - 0.17, z + step / 2, 0, { rx: -tilt });
      add(B(3.1, 0.02, step + 0.03), flat(k % 2 ? "#5A5C60" : "#5E6064"), X, (y + y1) / 2 + 0.012, z + step / 2, 0, { rx: -tilt, nc: 1 });
      for (let s of [-1, 1]) {
        add(B(1, 0.03, step + 0.03), flat("#C8BEAC"), X + s * 2.05, (y + y1) / 2 + 0.018, z + step / 2, 0, { rx: -tilt, nc: 1 });
        let x = X + s * 2.72;
        (beam(x, y + 0.5, z, x, y1 + 0.5, z + step, 0.06, dark), beam(x, y + 0.95, z, x, y1 + 0.95, z + step, 0.12), beam(x, y - 0.1, z, x, y1 - 0.1, z + step, 0.3));
        if (k % 3 === 0) {
          let k2 = Math.min(n, k + 3),
            za = a + k2 * step,
            yb = k2 === n ? 0 : deck(X, za),
            t0 = y + arch(k),
            t1 = yb + (k2 % (n / 2) ? arch(k2) : 0.95);
          (beam(x, y - 0.1, z, x, t0, z, 0.16), beam(x, t0, z, x, t1, za, 0.22), beam(x, (k / 3) % 2 ? t0 : y, z, x, (k / 3) % 2 ? yb : t1, za, 0.1, dark));
        }
      }
      k % 6 === 3 && k > 3 && k < n - 3 && (k % (n / 2) > 4) && (k % (n / 2) < 17) && cube(steel, 5.5, 0.14, 0.14, X, y + arch(k) , z);
    }
    for (let z of [a + 1, (a + z1) / 2, z1 - 1]) (cube("#A8A294", 6.6, 1.6, 2, X, -0.5, z, 0), cube("#A8A294", 5, deck(X, z) + 0.6, 1.3, X, deck(X, z) / 2 - 0.4, z));
    for (let z of [a - 0.1, z1 + 0.1]) for (let s of [-1, 1]) {
      (cube("#C4B99E", 0.8, 1.7, 0.8, X + s * 3, 0.85, z), cube("#DAD0B8", 1, 0.2, 1, X + s * 3, 1.75, z), add(new THREE.SphereGeometry(0.24, 8, 6), flat("#FFF4D8", G), X + s * 3, 2.08, z, 0, { nc: 1 }), post(X + s * 3, z, 0.65));
    }
    for (let k of [6, 14, 28, 36]) { let z = a + k * step; for (let s of [-1, 1]) (cube("#2E4A40", 0.08, 1.9, 0.08, X + s * 2.5, deck(X, z) + 0.95, z), add(new THREE.SphereGeometry(0.15, 8, 6), flat("#FFF4D8", G), X + s * 2.5, deck(X, z) + 1.95, z, 0, { nc: 1 })); }
    open(X - BRIDGE.w + 0.25, X + BRIDGE.w - 0.25, 64.8, 109.6);
    (pole(X + 4, 62.4, 0, "sign_pudong", 1.15), pole(X + 4, 111.4, 0, "sign_bund", 1.15));
  }

  // ---- Pudong: the promenade grows, and behind the towers there are streets where people live
  (ground("prom", -64, 72, 117, 117.7, 0.02), open(-60, 62, 109, 116.6));
  let S0 = 134,
    S1 = 142;
  (ground("pave", -62.3, 62.3, S0, S0 + 1.9, 0.02), ground("pave", -62.3, 62.3, S1 - 1.9, S1, 0.02), ground("asphalt", -62.3, 62.3, S0 + 1.9, S1 - 1.9, 0.014), open(-61.6, 61.6, S0 + 0.45, S1 - 0.45));
  for (let z of [S0 + 1.95, S1 - 1.95]) cube("#C8C2B6", 124.6, 0.07, 0.14, 0, 0.035, z);
  for (let x = -61; x < 62; x += 2.4) abs(x + 32) > 2.4 && abs(x - 33.6) > 2.4 && cube("#E8E4D8", 1.1, 0.004, 0.09, x, 0.018, 138, 0, { nc: 1 });
  // two lanes lead there from the river
  for (let x of [-32, 33.6]) {
    (ground("cobble", x - 3, x + 3, 117, S0, 0.012), open(x - 2.7, x + 2.7, 116, S0 + 1));
    for (let k = 0; k < 6; k++) cube("#E8E4D8", 0.42, 0.004, 2, x - 1.9 + k * 0.76, 0.02, 138, 0, { nc: 1 });
  }
  // west block, between the river and the street
  let x;
  // (the west block is the plaza in 36)
  // east block
  x = 37;
  for (let [w, h, l] of [[6.6, 3, "wdv"], [6.2, 3.2, "vew"], [7, 2.9, "wdvw"], [4.6, 3.1, "vd"]]) {
    (house(x, x + w, 118.2, 124.4, h), face(PI, 118.2, x + 0.3, x + w - 0.3, l), (x += w + 0.2));
  }
  let hollow = (x0, x1, z, r, s, n) => b(x0, x1, z, r, 3.9, { ...s, gh: 3.06, g: [], up: up(s.side, n), sides: [-1, 1], roof: 1.2, hollow: 1 });
  (hollow(37.2, 42.8, S0, 0, cream, 2),
    b(43, 51, S0, 0, 7.6, { ...grey, gh: 3, g: [["", 0.4], ["sh_cosm", 4], ["sh_door", 2]], up: up("up_grey", 3), sides: [-1, 1] }),
    b(51.2, 61.8, S0, 0, 7.6, { ...brick, gh: 3, g: [["", 0.6], ["sh_tearoom", 4], ["sh_door", 2], ["sh_flower", 4]], up: up("up_brick", 2), sides: [-1, 1], roof: 1.3 }));
  // the convenience store
  stall(40, S0, 0, {
    w: 5.2, board: "board_cv", sign: "sign_cv", wall: "#1E6A4A", trim: "#2E8A62",
    inside() {
      for (let y of [0.95, 1.4, 1.85, 2.3]) { board(y, -2.4, 3.2, "#E8E8E4"); for (let n = 0; n < 11; n++) goods(["water", "chips", "oj", "noodle", "dairy"][(n + y * 10) % 5 | 0], -1.3 + n * 0.28, y + 0.19, -2.36, 0.8, 0); }
      for (let n = 0; n < 5; n++) goods("onig", -1.7 + n * 0.3, 1.02, -0.72, 0.95, 0);
      for (let n = 0; n < 3; n++) (goods("latte", 0.2 + n * 0.28, 1.08, -0.74, 0.9), goods("oj", 1.2 + n * 0.24, 1.08, -0.74, 0.9));
    },
  });
  // behind the towers: a lawn with trees along the street
  (cube("#7EA05A", 60, 0.03, 15.6, 0.8, 0.005, 126.1, 0, { nc: 1 }), solid(5.4, 20.6, 120.6, 127, 0, 34), solid(21.4, 26.6, 118.6, 123.4, 0, 28));
  for (let z = 130; z < 131; z++) for (let x = -28; x < 30; x += 1.5) (cube("#4E7A44", 1.5, 0.8 + ((x * 7) % 3) * 0.05, 0.5, x, 0.4, 133.5), cube("#6E9A50", 1.4, 0.1, 0.44, x, 0.88 + ((x * 7) % 3) * 0.03, 133.5));
  for (let [x, z] of [[-26, 129.6], [-20.4, 131.2], [-4.4, 130.6], [1.4, 131.4], [12, 131.2], [19.6, 130.6], [27.4, 131.2], [27.6, 121]]) bigTree(x, z);
  // south side of the street
  (b(-61.8, -52, S1, PI, 6, { ...grey, gh: 3, g: [["sh_door", 2], ["sh_perfume", 4], ["", 2]], up: up("up_grey", 3), sides: [-1, 1] }),
    b(-51.8, -43.6, S1, PI, 6, { ...brick, gh: 3, g: [["", 0.4], ["sh_qipao", 4], ["sh_door", 2]], up: up("up_brick", 2), sides: [-1, 1], roof: 1.3 }));
  x = -43.2;
  for (let [w, h, l] of [[6.8, 3.1, "wdvw"], [6.2, 2.9, "vew"], [6.6, 3.2, "wdv"], [6.4, 3, "vdw"]]) (house(x, x + w, S1, S1 + 6, h), face(PI, S1, x + 0.3, x + w - 0.3, l), (x += w + 0.3));
  // a basketball court
  let C0 = -15.4,
    C1 = 3.4;
  (cube("#C8643A", C1 - C0, 0.03, 12.4, (C0 + C1) / 2, 0.005, 148.4, 0, { nc: 1 }), cube("#4E8A6A", C1 - C0 - 1.8, 0.03, 10.4, (C0 + C1) / 2, 0.012, 148.4, 0, { nc: 1 }));
  let line = (w, d, x, z) => cube("#F4F0EC", w, 0.004, d, x, 0.03, z, 0, { nc: 1 });
  (line(17, 0.09, -6, 143.3), line(17, 0.09, -6, 153.5), line(0.09, 10.2, -14.5, 148.4), line(0.09, 10.2, 2.5, 148.4), line(0.09, 10.2, -6, 148.4));
  for (let s of [-1, 1]) {
    let X = -6 + s * 8.9;
    (line(3.4, 0.08, X - s * 2, 146.8), line(3.4, 0.08, X - s * 2, 150), line(0.08, 3.2, X - s * 3.7, 148.4));
    (cube("#3A4A5A", 0.14, 3, 0.14, X, 1.5, 148.4), cube("#F4F0EC", 0.06, 0.95, 1.5, X - s * 0.4, 2.9, 148.4), cube("#C8323A", 0.07, 0.4, 0.55, X - s * 0.41, 2.75, 148.4), cube("#3A4A5A", 0.4, 0.1, 0.1, X - s * 0.2, 2.9, 148.4));
    for (let k = 0; k < 20; k++) cube("#F0702E", 0.07, 0.05, 0.07, X - s * (0.7 + cos(k * 0.314) * 0.24), 2.62, 148.4 + sin(k * 0.314) * 0.24);
    makeNet(X - s * 0.7, 148.4, s, cube); // you can play here, see 95
    post(X, 148.4, 0.35);
  }
  open(C0 + 0.4, C1 - 0.4, 141, 154);
  for (let [w, d, x, z] of [[C1 - C0, 0.06, -6, 154.6], [0.06, 12, C0, 148.6], [0.06, 12, C1, 148.6]]) for (let y of [0.5, 1.2, 1.9]) cube("#5A8A72", w, 0.05, d, x, y, z);
  for (let x = C0; x < C1 + 0.1; x += 2.35) cube("#4A6A5A", 0.08, 2, 0.08, x, 1, 154.6);
  for (let s of [C0, C1]) for (let z = 142.6; z < 154; z += 2.4) cube("#4A6A5A", 0.08, 2, 0.08, s, 1, z);
  (bench(-11, 142.9), bench(-1, 142.9));
  x = 10.7; // a lane to South street comes first
  for (let [w, h, l] of [[6.4, 3.2, "vew"], [6.8, 2.9, "wvdw"]]) (house(x, x + w, S1, S1 + 6, h), face(PI, S1, x + 0.3, x + w - 0.3, l), (x += w + 0.3));
  (b(24.6, 32.6, S1, PI, 6, { ...cream, gh: 3, g: [["", 0.5], ["sh_ice", 4], ["sh_door", 2]], up: up("up_cream", 2), sides: [-1, 1], roof: 1.2 }),
    b(32.8, 42.4, S1, PI, 6, { ...grey, gh: 3, g: [["", 0.4], ["sh_vinyl", 4], ["sh_theatre", 4]], up: up("up_grey", 3), sides: [-1, 1] }),
    b(42.6, 52, S1, PI, 6, { ...brick, gh: 3, g: [["sh_door", 2], ["sh_dress", 4], ["", 2]], up: up("up_brick", 2), sides: [-1, 1], roof: 1.3 }),
    b(52.2, 61.8, S1, PI, 6, { ...cream, gh: 3, g: [["", 1], ["sh_books", 4], ["sh_door", 2]], up: up("up_cream", 3), sides: [-1, 1] }));
  for (let [x, z] of [[-56, 135.4], [-38.4, 135.4], [46.8, 135.4], [57, 135.4], [-48, 140.6], [-33, 140.6], [10, 140.6], [24, 140.6], [38, 140.6], [56, 140.6]]) smallTree(x, z, x);
  for (let [x, z, c] of [[-50.6, 134.9, "#C8504A"], [-49.6, 134.9, "#4A8A9A"], [-21, 141.1, "#E8DCC4"], [14.4, 141.1, "#5E9A6E"], [49, 134.9, "#E8B84A"]]) scooter(x, z, c);
  (bench(-58.4, 141.1, PI), bench(31, 134.9), bench(18.6, 141.1, PI), table(-36.4, 135, "#E8A0AC"), table(50.4, 141, "#3E6A58"));
  for (let x of [-54, -24, -9, 5, 21, 43, 60]) (add(mn(0.06, 0.09, 2.9, 8), flat("#5A6472"), x, 1.45, 135.2), cube("#5A6472", 0.06, 0.06, 1, x, 2.85, 135.6), add(new THREE.SphereGeometry(0.2, 8, 6), flat("#FFF4D8", G), x, 2.75, 136, 0, { nc: 1 }), post(x, 135.2, 0.3));
  for (let k = 0; k < 90; k++) add(i.leaf, flat(["#A4BE62", "#D8B84A", "#B8863A"][k % 3]), -60 + rnd(k, 3, 2) * 120, 0.028 + k * 1e-5, 134.4 + rnd(k, 4, 7) * 7.2, k, { rx: -PI / 2, nc: 1 });
  // the skyscraper's front door
  (cube("#4A6478", 4.3, 3.3, 3.4, 9, 1.65, 119.4), cube("#A8C4D4", 4.5, 0.24, 3.7, 9, 3.4, 119.4), cube("#1A2430", 2.3, 2.4, 0.1, 9, 1.2, 117.68));
  for (let k of [-1, 1]) (cube("#8CD0E8", 1, 2.2, 0.06, 9 + k * 0.55, 1.12, 117.62, 0, { glow: 1 }), cube("#8CD0E8", 0.7, 2.2, 0.06, 9 + k * 1.68, 1.4, 117.66, 0, { glow: 1 }), flowers(9 + k * 1.6, 117.2, ["#F4F0EC", "#5E9A6E"], 9));
  (sign("sign_office", 3, 9, 2.92, 117.62, PI), solid(6.8, 11.2, 117.7, 121.2, 0, 3.5));

  // ---- the road to the station: the Bund goes on to the west
  open(-130.6, -60, 52.4, 65.6);
  for (let x of [-71, -79.6, -96, -104.6, -113.2, -121.8, -128.6]) {
    (add(mn(0.06, 0.09, 2.7, 8), flat("#2E4A40"), x, 1.35, 62), cube("#2E4A40", 1, 0.06, 0.06, x, 2.6, 62));
    for (let k of [-0.5, 0, 0.5]) add(new THREE.IcosahedronGeometry(0.17, 1), flat("#FFF4D8", G), x + k, k ? 2.8 : 3.02, 62, 0, { nc: 1 });
    post(x, 62, 0.3);
  }
  for (let x of [-75, -92, -109, -118]) bench(x, 65.1, PI);
  for (let [x, z] of [[-66.6, 62.4], [-83.6, 62.6], [-100, 62.6], [-125, 62.6]]) bigTree(x, z);
  // hot pot
  (b(-92.8, -83.8, 52, 0, 1.45, { ...brick, wall: "#7A2A20", side: "up_brick", gh: 3, g: [], up: up("up_brick", 2), sides: [-1, 1] }), cube("#8E1E1A", 8.9, 2.9, 0.12, -88.3, 1.45, 52.02));
  for (let s of [-1, 1]) {
    (add(plane("win", 2.2, 1.4, { fit: 1 }), mat("win", G), -88.3 + s * 2.9, 1.5, 52.1, 0, { nc: 1 }), cube("#3A100C", 2.4, 1.6, 0.06, -88.3 + s * 2.9, 1.5, 52.06), cube("#5A1A14", 0.2, 2.9, 0.24, -88.3 + s * 4.3, 1.45, 52.12), cube("#5A1A14", 0.18, 2.6, 0.2, -88.3 + s * 1.15, 1.3, 52.12));
    for (let k of [1.5, 3.6]) lamp(-88.3 + s * k, 2.35, 52.6);
  }
  (add(plane("gate", 2, 2.5, { fit: 1 }), mat("gate", G), -88.3, 1.25, 52.12, 0, { nc: 1 }), sign("sign_hot", 4.4, -88.3, 3.05, 52.26), cube("#5A1A14", 4.6, 0.72, 0.14, -88.3, 3.05, 52.16), add(plane("awning", 8.8, 1), mat("awning", { ...G, two: 1 }), -88.3, 3.55, 52.5, 0, { rx: -1.2 }));
  (block(-92.6, -89.6, 51.8, 52.6), block(-87, -84, 51.8, 52.6), flowers(-90, 52.9, ["#C8323A", "#F6D266"], 9), flowers(-86.6, 52.9, ["#C8323A", "#F6D266"], 9));

  // ---- the railway station
  // High on purpose (ilkem, 30 December 2026): the camera hangs inside, under the ceiling, and needs the room to look down
  let X = -115,
    F = 48;
  (ground("court", -131, -99, 41.4, 53, 0.016), ground("pave", -131, -99, 33.2, 41.4, 0.02), ground("court", -98.8, -94, 50, 53, 0.013));
  // front: a wide hall with a clock tower in the middle
  let wall = "#D8CCB0",
    trim = "#F0E6CC",
    red = "#A8442E";
  for (let k = 0; k <= 7; k++) {
    let x = X - 14 + k * 4;
    (cube(wall, 0.9, 5.9, 0.9, x, 2.95, F), cube(trim, 1.05, 0.24, 1.05, x, 0.12, F), cube(trim, 1.05, 0.2, 1.05, x, 5.85, F), cube(wall, 0.7, 5.9, 0.7, x, 2.95, 42), post(x, F, 0.7), post(x, 42, 0.6), solid(x - 0.45, x + 0.45, F - 0.45, F + 0.45, 0, 5.9), solid(x - 0.35, x + 0.35, 41.65, 42.35, 0, 5.9));
  }
  (cube(wall, 29.4, 2.6, 0.9, X, 7.2, F), cube(trim, 29.8, 0.3, 1.2, X, 6, F), cube(trim, 29.8, 0.34, 1.3, X, 8.6, F), cube(red, 29.4, 0.3, 7.2, X, 6.22, 45), solid(X - 14.9, X + 14.9, 41.4, 48.7, 5.9, 8.9));
  for (let k = 0; k < 7; k++) if (k !== 3) (add(plane("win", 2, 1.3, { fit: 1 }), mat("win", G), X - 12 + k * 4, 7.25, F + 0.47, 0, { nc: 1 }), cube("#4A2A22", 2.2, 1.5, 0.04, X - 12 + k * 4, 7.25, F + 0.44));
  (cube(red, 5, 4.4, 3, X, 10.9, F - 1.2), cube(trim, 5.4, 0.3, 3.4, X, 8.9, F - 1.2), cube(trim, 5.4, 0.3, 3.4, X, 13.2, F - 1.2), add(new THREE.ConeGeometry(3.3, 2.6, 4), flat("#4E8A74"), X, 14.6, F - 1.2, PI / 4), add(plane("bd_clock", 2.4, 2.4, { fit: 1 }), mat("bd_clock"), X, 11.2, F + 0.33, 0, { nc: 1 }), solid(X - 2.6, X + 2.6, F - 2.8, F + 0.4, 8.7, 15.5));
  (sign("sign_station", 7.4, X, 7.22, F + 0.52), cube("#3A100C", 7.7, 1.55, 0.06, X, 7.22, F + 0.47));
  for (let k = 0; k < 6; k++) lamp(X - 10 + k * 4, 5, 45);
  // side walls of the hall
  for (let s of [-1, 1]) (cube(wall, 0.4, 6, 6.4, X + s * 14.6, 3, 45), solid(X + s * 14.6 - 0.25, X + s * 14.6 + 0.25, 41.6, 48.4, 0, 6));
  (open(X - 14, X + 14, 41, 53), open(X - 14, X + 14, 33.7, 42));
  // the ticket desk and the big timetable
  (cube("#8A5A38", 5, 1, 0.8, X + 9.4, 0.5, 43.3), cube("#E8D0A8", 5.2, 0.07, 0.95, X + 9.4, 1.02, 43.3), cube("#1E5AA0", 5.2, 0.14, 0.86, X + 9.4, 0.8, 43.3), block(X + 6.6, X + 12.2, 41.4, 43.9));
  let departures = (x, y, z, r, w) =>
    into(x, y, z, r, () => {
      let k = w / 276;
      (add(plane("board_train", w, 90 * k, { fit: 1 }), mat("board_train", G), 0, 0, 0.05, 0, { nc: 1 }), cube("#1A2430", w + 0.2, 90 * k + 0.2, 0.08, 0, 0, 0));
      for (let n = 0; n < 3; n++) {
        let m = add(plane("min_1", 52 * k, 20 * k, { fit: 1 }), mat("min_1", G), (244 - 138) * k, (45 - 33 - n * 23) * k, 0.06, 0, { nc: 1 });
        ((m.free = 1), MINS.push([m, n]));
      }
    });
  setBoards = (mins, to) => {
    S.mins = [...mins, to];
    for (let [m, n] of MINS) m.material = mat("min_" + mins[n], G);
    for (let m of TRAIN2.plates) m.material = mat(to, G);
  };
  (departures(X + 9.4, 2.6, 42.18, 0, 4.6), departures(X + 3, 3.4, 36.64, 0, 3), departures(X + 3, 3.4, 36.56, PI, 3), [-1.2, 1.2].forEach((k) => cube("#2E5E8E", 0.06, 2, 0.06, X + 3 + k, 4.9, 36.6)), departures(X - 8, 1.75, F + 1.5, 0, 3.2), block(X - 9.7, X - 6.3, F + 1.3, F + 1.7), [-1.3, 1.3].forEach((k) => cube("#3A4450", 0.14, 1.2, 0.14, X - 8 + k, 0.6, F + 1.46)), cube(wall, 5.4, 5.9, 0.12, X + 9.4, 2.95, 42.04));
  for (let s of [-1.6, 1.6]) (cube("#3A72B4", 0.5, 0.36, 0.05, X + 9.4 + s, 1.24, 43.4), cube("#2A2A30", 0.1, 0.12, 0.1, X + 9.4 + s, 1.08, 43.3));
  for (let k = 0; k < 3; k++) for (let q of [0, 1]) (cube("#3A72B4", 3, 0.08, 0.5, X - 11 + q * 4, 0.45, 43.4 + k * 1.5), cube("#3A72B4", 3, 0.5, 0.06, X - 11 + q * 4, 0.74, 43.16 + k * 1.5), cube("#5A5E66", 2.7, 0.42, 0.1, X - 11 + q * 4, 0.21, 43.4 + k * 1.5), block(X - 12.7 + q * 4, X - 9.3 + q * 4, 43 + k * 1.5, 43.8 + k * 1.5));
  // platform with a roof on posts, then two tracks
  cube("#F6D266", 29.6, 0.012, 0.22, X, 0.03, 34, 0, { nc: 1 });
  cube("#8E8A80", 32, 0.5, 0.3, X, -0.23, 33.3);
  for (let k = 0; k < 5; k++) (add(mn(0.11, 0.13, 5.8, 8), flat("#2E5E8E"), X - 12 + k * 6, 2.9, 36.6), post(X - 12 + k * 6, 36.6, 0.35));
  (cube("#E8E4DA", 29, 0.14, 4.6, X, 5.86, 36.6), cube("#2E5E8E", 29.2, 0.26, 0.14, X, 5.84, 34.26), solid(X - 14.6, X + 14.6, 34.2, 39, 5.7, 6.1));
  for (let k of [-7, 7]) (cube("#1E5AA0", 1.1, 0.5, 0.08, X + k, 3.2, 36.6), cube("#2E5E8E", 0.06, 2.4, 0.06, X + k, 4.6, 36.6), sign(k < 0 ? "sign_p1" : "sign_p2", 1, X + k, 3.2, 36.65), sign(k < 0 ? "sign_p1" : "sign_p2", 1, X + k, 3.2, 36.55, PI));
  (bench(X - 9, 37.4), bench(X - 3, 37.4), bench(X + 3, 37.4));
  cube("#8A857A", 80, 0.05, 9.4, -138.1, 0.02, 28.6, 0, { nc: 1 });
  for (let k = 0; k < 62; k++) for (let z of [30.9, 26.6]) cube("#5E4A3A", 0.3, 0.07, 2.4, -98.6 - k * 1, 0.05, z, 0, { nc: 1 });
  for (let z of [30.9, 26.6]) { for (let s of [-0.75, 0.75]) cube("#A8B0BC", 62, 0.09, 0.09, -129.4, 0.11, z + s, 0, { nc: 1 }); (cube("#C8323A", 0.4, 0.9, 2.2, -98, 0.45, z), cube("#F4F0EC", 0.42, 0.2, 2.2, -98, 0.5, z)); }
  // fence and trees on the other side of the tracks, and the hill with the tunnel
  for (let k = 0; k < 22; k++) cube("#5A8A72", 0.1, 1.5, 0.1, -98 - k * 1.7, 0.75, 23.8);
  for (let y of [0.4, 0.9, 1.4]) cube("#5A8A72", 36, 0.06, 0.06, -115.6, y, 23.8);
  for (let k = 2; k < 8; k++) bigTree(-98.5 - k * 4.4, 21.4 + (k & 1) * 1.6);
  (cube("#6E8E4E", 52, 9, 26, -160, 4.5, 28), cube("#7EA05A", 46, 3, 20, -160, 10, 28), cube("#8E8A84", 0.8, 6.4, 12.4, -133.7, 3.2, 28.6));
  for (let z of [30.9, 26.6]) (cube("#1A1418", 0.5, 4, 3.6, -133.4, 2, z), cube("#A8A294", 0.7, 0.5, 4.2, -133.4, 4.2, z));
  for (let k = 0; k < 12; k++) add(new THREE.IcosahedronGeometry(1.2 + rnd(k, 1, 3), 0), flat(["#5E8A44", "#4E7A3C", "#7EA05A"][k % 3]), -135 - rnd(k, 2, 3) * 18, 9 + rnd(k, 5, 1), 18 + rnd(k, 3, 3) * 20, k);
  // buildings that close the square
  (house(-138.6, -131.4, 42, 52, 3.2), face(PI / 2, -131.3, 42.4, 51.6, "wdvw"));
  (pole(-98.4, 53.4, 0, "sign_station", 1.7), smallTree(-129, 51.2, 1), smallTree(-101, 51.2, 3), rack(-104.6, 51.6, 0, "bybyb"), rack(-124.6, 51.6, 0, "yyb"));
  for (let [x, c] of [[-107, "#F6C21E"], [-111.6, "#2E8A62"]]) { // taxis
    add(carOf("taxi", c), v, x, 0, 54.4, -PI / 2);
    block(x - 2.1, x + 2.1, 53.4, 55.4);
  }
  // the train itself; it leaves and comes back on its own
  for (let two of [0, 1, 2]) into(two > 1 ? 0 : -114, 0, two > 1 ? SU.z + 5 : two ? 26.6 : 30.9, 0, () => {
    let T = (c, w, h, d, x, y, z, g = 1) => { let m = cube(c, w, h, d, x, y, z, 0, { glow: g, nc: 1 }); return ((m.free = 1), m); };
    let body = T("#3A3E46", 25, 0.5, 2, 0, 0.42, 0).parent,
      plate = (id, x) => { let m = add(plane(id, 1.3, 0.45, { fit: 1 }), mat(id, G), x, 2.38, 1.29, 0, { nc: 1 }); return ((m.free = 1), m); };
    two > 1 ? ((SU.train = body), (SU.plate = mat("to_su", G)), [-8.4, -2.8, 2.8, 8.4].forEach((x) => plate("to_sh", x))) : two ? ((TRAIN2 = body), (TRAIN2.plates = [-8.4, -2.8, 2.8, 8.4].map((x) => plate("to_su", x)))) : ((TRAIN = body), [-8.4, -2.8, 2.8, 8.4].forEach((x) => plate("to_bei", x)));
    for (let k of [-1, 1]) {
      (T("#F4F4F0", 11.6, 1.9, 2.5, k * 5.95, 1.65, 0), T("#F4F4F0", 11.6, 0.3, 2, k * 5.95, 2.72, 0), T("#1E5AA0", 11.62, 0.2, 2.54, k * 5.95, 1, 0), T("#C8323A", 11.62, 0.07, 2.54, k * 5.95, 0.82, 0));
      for (let n = 0; n < 7; n++) T("#22384E", 0.95, 0.62, 2.54, k * 5.95 - 4.3 + n * 1.4, 1.82, 0);
      for (let q of [-5.2, 5.2]) T("#C4CCD6", 0.7, 1.7, 2.56, k * 5.95 + q, 1.5, 0);
      [[0.7, 1.7, 2.4, 1.5], [0.7, 1.3, 2.2, 1.32], [0.6, 0.9, 1.9, 1.14], [0.4, 0.6, 1.5, 0.98]].reduce((x, [w, h, d, y], n) => (T("#F4F4F0", w, h, d, k * (x + w / 2), y, 0), n === 0 && T("#22384E", w + 0.02, 0.5, d + 0.04, k * (x + w / 2), y + 0.4, 0), T("#1E5AA0", w + 0.01, 0.16, d + 0.03, k * (x + w / 2), 0.95, 0), x + w), 11.75);
    }
    T("#3A3E46", 0.4, 1.8, 1.9, 0, 1.6, 0);
  });
}

// ---- the rooms
function buildRooms(i) {
  let { add, plane, mat, flat, M, lamp } = i,
    { PI, sin, cos } = Math,
    G = { glow: 1 },
    v = M({ glow: 1 }),
    mn = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n),
    kit = ({ x: X, w, d, h }) => ({
      cube: (c, a, b, e, x, y, z, r = 0, o = {}) => add(new THREE.BoxGeometry(a, b, e), flat(c, G), X + x, y, z, r, { nc: 1, ...o }),
      cyl: (a, b, e, c, x, y, z, n = 12) => add(mn(a, b, e, n), flat(c, G), X + x, y, z, 0, { nc: 1 }),
      pic: (id, a, b, x, y, z, r = 0) => add(plane(id, a, b, { fit: 1 }), mat(id, G), X + x, y, z, r, { nc: 1 }),
      thing: (id, x, y, z, k = 1, r = 0) => add(alone({ item: id }), v, X + x, y, z, r, { nc: 1 }).scale.setScalar(k),
      walls(c, low, line) {
        for (let [a, x, z, r] of [[w, 0, -d / 2, 0], [w, 0, d / 2, PI], [d, -w / 2, 0, PI / 2], [d, w / 2, 0, -PI / 2]]) {
          (add(new THREE.PlaneGeometry(a, h), flat(c, G), X + x, h / 2, z, r, { nc: 1 }), add(new THREE.PlaneGeometry(a, 0.9), flat(low, G), X + x + sin(r) * 0.01, 0.45, z + cos(r) * 0.01, r, { nc: 1 }), add(new THREE.PlaneGeometry(a, 0.07), flat(line, G), X + x + sin(r) * 0.015, 0.92, z + cos(r) * 0.015, r, { nc: 1 }));
        }
        add(plane("ceil", w, d), mat("ceil", G), X, h, 0, 0, { rx: PI / 2, nc: 1 });
        open(X - w / 2 + 0.35, X + w / 2 - 0.35, -d / 2 + 0.3, d / 2 - 0.25);
      },
    });
  add(new THREE.PlaneGeometry(60, 60), flat("#2A1A1E", { glow: 1 }), 268, 0.004, 0, 0, { rx: -PI / 2, nc: 1, nr: 1 });
  {
    // ---- the office: high up, with the whole city behind the glass
    let R = HOME.office,
      { x: X, w, d, h } = R,
      { cube, cyl, pic, walls } = kit(R);
    walls("#E4E8EA", "#A8B8C4", "#5A6A7A");
    add(plane("floor", w, d), mat("floor", { ...G, keep: 1 }), X, 0.012, 0, 0, { rx: -PI / 2, nc: 1 });
    cube("#8A98A8", w - 0.2, 0.01, d - 0.2, 0, 0.018, 0);
    for (let a = 0; a < 9; a++) for (let b = 0; b < 7; b++) (a + b) & 1 && cube("#96A4B2", 1.18, 0.012, 1.14, -4.8 + a * 1.2, 0.02, -3.5 + b * 1.16);
    (pic("view_city", 10.4, 2.5, 0, 1.65, -d / 2 + 0.03), pic("view_city", 4.4, 2.5, -w / 2 + 0.03, 1.65, -1.6, PI / 2));
    for (let x = -5.2; x < 5.3; x += 2.08) cube("#4A5A6A", 0.09, 2.6, 0.08, x, 1.65, -d / 2 + 0.06);
    for (let y of [0.38, 2.92]) cube("#4A5A6A", 10.5, 0.1, 0.1, 0, y, -d / 2 + 0.06);
    let desk = (x, z, r, c) => {
      let s = r ? -1 : 1;
      (cube("#C89C68", 1.7, 0.06, 0.8, x, 0.74, z), cube("#E8E8E4", 0.06, 0.72, 0.74, x - 0.78, 0.36, z), cube("#E8E8E4", 0.06, 0.72, 0.74, x + 0.78, 0.36, z));
      (cube("#2A2E36", 0.66, 0.42, 0.04, x - 0.2, 1.12, z + s * 0.12), cube(c, 0.6, 0.36, 0.02, x - 0.2, 1.12, z + s * 0.12 - s * 0.024), cube("#2A2E36", 0.1, 0.16, 0.08, x - 0.2, 0.84, z + s * 0.12), cube("#F4F0EC", 0.42, 0.02, 0.14, x - 0.2, 0.78, z - s * 0.2), cube("#F4F0EC", 0.24, 0.03, 0.3, x + 0.42, 0.785, z), cyl(0.05, 0.045, 0.11, "#C8323A", x + 0.66, 0.83, z + 0.1));
      (cube("#34424E", 0.5, 0.08, 0.5, x - 0.1, 0.46, z - s * 0.72), cube("#34424E", 0.5, 0.56, 0.07, x - 0.1, 0.8, z - s * 0.98), cyl(0.04, 0.04, 0.4, "#5A5E66", x - 0.1, 0.24, z - s * 0.72, 8), cyl(0.26, 0.26, 0.05, "#5A5E66", x - 0.1, 0.05, z - s * 0.72, 5));
      block(X + x - 1.05, X + x + 1.05, z - (s > 0 ? 1.15 : 0.6), z + (s > 0 ? 0.6 : 1.15));
    };
    (desk(3.4, 0.9, 0, "#6EB4E8"), desk(3.4, 2.9, 0, "#8EC88A"), desk(-3.6, 2.6, 0, "#E8C06A"));
    // the boss's corner
    (cube("#6E3A2A", 2.4, 0.08, 1, -2.6, 0.78, -1.9), cube("#5A2A20", 2.2, 0.74, 0.1, -2.6, 0.38, -1.5), cube("#5A2A20", 0.1, 0.74, 0.8, -3.7, 0.38, -1.9), cube("#5A2A20", 0.1, 0.74, 0.8, -1.5, 0.38, -1.9), block(X - 4, X - 1.2, -2.5, -1.3));
    (cube("#2A2E36", 0.6, 0.38, 0.04, -3.2, 1.12, -1.85), cube("#5A5E66", 0.1, 0.16, 0.1, -3.2, 0.88, -1.85), cube("#F4F0EC", 0.3, 0.05, 0.4, -2, 0.84, -1.85), cube("#C8323A", 0.36, 0.14, 0.05, -2.6, 0.89, -1.56));
    // the long table for meetings
    (cube("#A8743E", 3.2, 0.08, 1.2, 2.6, 0.74, -2.2), cube("#5A6A7A", 0.2, 0.7, 0.7, 1.6, 0.35, -2.2), cube("#5A6A7A", 0.2, 0.7, 0.7, 3.6, 0.35, -2.2), block(X + 0.8, X + 4.4, -3.4, -1));
    for (let x of [1.6, 2.6, 3.6]) for (let s of [-1, 1]) (cube("#3A72B4", 0.46, 0.07, 0.46, x, 0.45, -2.2 + s * 0.85), cube("#3A72B4", 0.46, 0.5, 0.06, x, 0.76, -2.2 + s * 1.06), cyl(0.04, 0.04, 0.42, "#5A5E66", x, 0.21, -2.2 + s * 0.85, 6), cube("#F4F0EC", 0.24, 0.02, 0.3, x, 0.79, -2.2 + s * 0.3));
    // whiteboard, water, plants, coffee
    (cube("#F8F8F4", 0.05, 1.3, 2.2, w / 2 - 0.05, 1.7, 0.4), cube("#5A6A7A", 0.06, 0.06, 2.3, w / 2 - 0.06, 1.03, 0.4), cube("#5A6A7A", 0.06, 0.06, 2.3, w / 2 - 0.06, 2.37, 0.4));
    [[0.3, "#3A72B4"], [0.6, "#C8323A"], [0.45, "#3E9A5A"], [0.8, "#E8B84A"]].forEach(([q, c], k) => cube(c, 0.03, q, 0.24, w / 2 - 0.09, 1.15 + q / 2, -0.3 + k * 0.42));
    (cube("#E8E8E4", 0.4, 0.95, 0.4, -w / 2 + 0.4, 0.48, 1.1), cyl(0.17, 0.17, 0.4, "#A8D8F0", -w / 2 + 0.4, 1.16, 1.1), block(X - w / 2, X - w / 2 + 0.75, 0.7, 1.5));
    for (let [x, z] of [[4.9, -3.6], [-4.9, -3.6], [4.9, 3.7]]) { cyl(0.24, 0.18, 0.4, "#F4F0EC", x, 0.2, z); for (let k = 0; k < 7; k++) cube(k & 1 ? "#4E8A44" : "#6EAA54", 0.12, 0.7 + (k % 3) * 0.16, 0.12, x + sin(k * 0.9) * 0.16, 0.72, z + cos(k * 0.9) * 0.16, k, { rz: sin(k) * 0.25 }); post(X + x, z, 0.4); }
    for (let [x, z] of [[-2.6, 0], [2.6, 0], [-2.6, 2.6], [2.6, 2.6]]) cube("#FFFDF4", 1.6, 0.05, 0.4, x, h - 0.04, z);
    (cube("#4A6478", 2, 2.5, 0.06, 0, 1.25, d / 2 - 0.04), cube("#C4CCD6", 0.92, 2.3, 0.04, -0.48, 1.18, d / 2 - 0.08), cube("#C4CCD6", 0.92, 2.3, 0.04, 0.48, 1.18, d / 2 - 0.08), cube("#1A2430", 0.6, 0.2, 0.04, 0, 2.62, d / 2 - 0.06), cube("#F6A03A", 0.2, 0.1, 0.02, 0, 2.62, d / 2 - 0.09));
  }
  {
    // ---- hot pot: red walls, lanterns, round tables with a pot in the middle
    let R = HOME.hot,
      { x: X, w, d, h } = R,
      { cube, cyl, pic, walls, thing } = kit(R);
    walls("#C8503A", "#6E1E1A", "#E8B84A");
    add(plane("woodfloor", w, d), mat("woodfloor", { ...G, keep: 1 }), X, 0.02, 0, 0, { rx: -PI / 2, nc: 1 });
    let pot = (x, z) => {
      (cyl(1.02, 1.02, 0.07, "#6E3A2A", x, 0.72, z, 20), cyl(0.12, 0.3, 0.7, "#3A1A14", x, 0.35, z, 10));
      (cyl(0.36, 0.3, 0.2, "#C4CCD6", x, 0.84, z, 16), cyl(0.33, 0.33, 0.02, "#C8281E", x, 0.94, z, 16), cube("#F4E6C8", 0.32, 0.022, 0.6, x + 0.165, 0.941, z), cube("#C4CCD6", 0.03, 0.06, 0.66, x, 0.95, z));
      for (let k = 0; k < 7; k++) cube(k & 1 ? "#F6A03A" : "#8E1410", 0.06, 0.03, 0.06, x - 0.06 - ((k * 7) % 5) * 0.045, 0.955, z - 0.2 + ((k * 3) % 7) * 0.065);
      for (let k = 0; k < 3; k++) cube("#5E9A4A", 0.08, 0.03, 0.05, x + 0.1 + k * 0.06, 0.958, z - 0.12 + k * 0.12);
      [["#D8626A", "#F4C8C4"], ["#5E9A4A", "#8EC86A"], ["#F8F4E8", "#E8E0CC"], ["#C87A5A", "#F0D8C4"], ["#F0A050", "#F6C880"], ["#B8323A", "#F0B8B4"]].forEach(([a, c], k) => {
        let q = k * 1.047 + 0.5, px = x + sin(q) * 0.68, pz = z + cos(q) * 0.68;
        cyl(0.17, 0.12, 0.05, "#F8F6F0", px, 0.78, pz, 10);
        for (let n = 0; n < 4; n++) cube(n & 1 ? a : c, 0.1, 0.05, 0.07, px + sin(n * 1.6) * 0.06, 0.82, pz + cos(n * 1.6) * 0.06, n);
      });
      for (let k = 0; k < 4; k++) { let q = (k * PI) / 2 + PI / 4; (cyl(0.24, 0.22, 0.06, "#8E1E1A", x + sin(q) * 1.45, 0.46, z + cos(q) * 1.45), cyl(0.05, 0.05, 0.44, "#3A1A14", x + sin(q) * 1.45, 0.22, z + cos(q) * 1.45, 6)); }
      block(X + x - 1.3, X + x + 1.3, z - 1.3, z + 1.3);
      for (let k = 0; k < 4; k++) { let m = cube("#FBF4EC", 0.1, 0.1, 0.1, x, 1.1, z); ((m.free = 1), STEAM.push({ m, x: X + x, z, k })); }
      lamp(X + x, 2.5, z);
    };
    (pot(0, -1.9), pot(-3.1, 0.7), pot(3.1, -0.3));
    // counter with drinks
    (cube("#6E1E1A", 0.7, 1, 2, w / 2 - 0.5, 0.5, 2.8), cube("#E8B84A", 0.76, 0.06, 2.06, w / 2 - 0.5, 1.02, 2.8), block(X + w / 2 - 1.1, X + w / 2, 1.6, 4));
    for (let k = 0; k < 6; k++) thing(["soy", "water", "oj"][k % 3], w / 2 - 0.5, 1.2, 2.1 + k * 0.26, 0.9);
    pic("board_hot", 1.7, 1.45, 0, 1.95, -d / 2 + 0.05);
    for (let s of [-1, 1]) (cube("#E8B84A", 0.62, 1.7, 0.04, s * 2.6, 1.9, -d / 2 + 0.03), cube("#A8281E", 0.54, 1.6, 0.05, s * 2.6, 1.9, -d / 2 + 0.035), [0, 1, 2].forEach((k) => cube("#F6D266", 0.26, 0.26, 0.06, s * 2.6, 2.4 - k * 0.5, -d / 2 + 0.04, 0, { rz: PI / 4 })));
    for (let s of [-1, 1]) for (let z of [-2.4, 1.6]) pic("win", 1.6, 1.1, s * (w / 2 - 0.03), 1.75, z, (-s * PI) / 2);
    (pic("gate", 1.8, 2.4, 0, 1.2, d / 2 - 0.03, PI), lamp(X - 1.6, 2.4, 3.6), lamp(X + 1.6, 2.4, 3.6));
  }
  add(new THREE.PlaneGeometry(90, 60), flat("#2A1A1E", { glow: 1 }), 332, 0.004, 0, 0, { rx: -PI / 2, nc: 1, nr: 1 });
  {
    // ---- the flat above the Bund: the river in every window
    let R = HOME.roof,
      { x: X, w, d, h } = R,
      { cube, cyl, pic, walls } = kit(R);
    walls("#E8DCC8", "#6E5A4A", "#C8A24A");
    add(plane("woodfloor", w, d), mat("woodfloor", { ...G, keep: 1 }), X, 0.02, 0, 0, { rx: -PI / 2, nc: 1 });
    (pic("view_city", 8.4, 2.3, 0, 1.6, -d / 2 + 0.03), pic("view_city", 4.4, 2.3, -w / 2 + 0.03, 1.6, -1, PI / 2));
    for (let x = -4.2; x < 4.3; x += 2.1) cube("#3A2E28", 0.08, 2.4, 0.08, x, 1.6, -d / 2 + 0.06);
    for (let y of [0.44, 2.78]) cube("#3A2E28", 8.5, 0.09, 0.1, 0, y, -d / 2 + 0.06);
    // a red carpet with a sofa that looks at the river
    (cube("#A8323A", 3.4, 0.016, 2.4, -1.2, 0.03, -0.9), cube("#F1D9A0", 3.1, 0.018, 2.1, -1.2, 0.032, -0.9), cube("#B8424A", 2.8, 0.02, 1.8, -1.2, 0.034, -0.9));
    (cube("#2E5A6E", 2.3, 0.36, 0.8, -1.2, 0.26, 0.5), cube("#26485A", 2.3, 0.6, 0.2, -1.2, 0.6, 0.86), cube("#26485A", 0.2, 0.5, 0.84, -2.36, 0.4, 0.5), cube("#26485A", 0.2, 0.5, 0.84, -0.04, 0.4, 0.5));
    for (let s of [-1.7, -0.7]) cube("#F6CC6C", 0.4, 0.34, 0.14, s, 0.6, 0.68, 0, { rx: -0.2 });
    block(X - 2.55, X + 0.15, 0.05, 1);
    (cyl(0.5, 0.5, 0.06, "#8A5A32", -1.2, 0.42, -0.9, 18), cyl(0.06, 0.2, 0.4, "#5E3A24", -1.2, 0.2, -0.9, 8), cyl(0.08, 0.06, 0.16, "#F4EFE6", -1.2, 0.53, -0.8), block(X - 1.75, X - 0.65, -1.4, -0.4));
    // the bed
    (cube("#6E4A2E", 1.9, 0.34, 2.2, 3.2, 0.17, -1.9), cube("#F7F3EC", 1.8, 0.18, 2.1, 3.2, 0.43, -1.9), cube("#8E2620", 1.86, 0.16, 1.4, 3.2, 0.48, -1.5), cube("#5E3A24", 1.94, 1, 0.1, 3.2, 0.5, -3));
    for (let s of [2.75, 3.65]) cube("#FFFFFF", 0.66, 0.14, 0.4, s, 0.56, -2.6);
    block(X + 2.1, X + 4.5, -3.5, -0.75);
    // the wardrobe, a telescope, a tree in a pot
    (cube("#8A5A32", 0.62, 2.1, 1.5, -w / 2 + 0.36, 1.05, 2.1), cube("#A8743E", 0.02, 1.9, 0.68, -w / 2 + 0.69, 1.06, 1.74), cube("#A8743E", 0.02, 1.9, 0.68, -w / 2 + 0.69, 1.06, 2.46), block(X - w / 2, X - w / 2 + 0.8, 1.2, 3));
    (cube("#F6CC6C", 0.14, 0.14, 0.8, 0.9, 1.3, -2.5, 0.4, { rx: 0.15 }), cyl(0.03, 0.03, 1.2, "#3A2E28", 0.9, 0.62, -2.45, 6), cyl(0.3, 0.3, 0.04, "#3A2E28", 0.9, 0.03, -2.45, 8), block(X + 0.6, X + 1.2, -2.8, -2.1));
    (cyl(0.26, 0.2, 0.44, "#C87A4A", 3.9, 0.22, 2.6), [0, 1, 2, 3, 4, 5].forEach((k) => cube(k & 1 ? "#4E8A44" : "#6EAA54", 0.14, 0.9 + (k % 3) * 0.2, 0.14, 3.9 + sin(k) * 0.16, 0.85, 2.6 + cos(k) * 0.16, k, { rz: sin(k) * 0.3 })), block(X + 3.5, X + 4.5, 2.2, 3.4));
    (pic("gate", 1.3, 2.1, 0, 1.05, d / 2 - 0.03, PI), lamp(X - 1.2, 2.4, 0), lamp(X + 2.4, 2.4, 1.6));
  }
  {
    // ---- behind the door without a name: dark red and violet, lanterns, one table, one golden shirt on the wall
    let R = HOME.ye,
      { x: X, w, d, h } = R,
      { cube, cyl, pic, walls } = kit(R);
    walls("#4A2440", "#2E1428", "#C8A24A");
    add(plane("woodfloor", w, d), mat("woodfloor", { ...G, keep: 1 }), X, 0.02, 0, 0, { rx: -PI / 2, nc: 1 });
    (cube("#6E1E2A", 3.6, 0.016, 2.6, 0, 0.03, 0.4), cube("#E8B84A", 3.3, 0.018, 2.3, 0, 0.032, 0.4), cube("#8E2636", 3.1, 0.02, 2.1, 0, 0.034, 0.4));
    (cube("#3A1A14", 2.2, 0.08, 0.7, 0, 0.82, -0.75), cube("#5A2A20", 2.1, 0.78, 0.6, 0, 0.4, -0.75), cube("#E8B84A", 2.22, 0.03, 0.72, 0, 0.75, -0.75), block(X - 1.2, X + 1.2, -3, -0.35));
    (cyl(0.1, 0.12, 0.14, "#3E6A5A", -0.7, 0.93, -0.7), cyl(0.06, 0.05, 0.07, "#F4EFE6", -0.45, 0.9, -0.62), cyl(0.06, 0.05, 0.07, "#F4EFE6", 0.7, 0.9, -0.66));
    // the shirt, in its frame
    (cube("#E8B84A", 1.5, 1.3, 0.05, 0, 1.75, -d / 2 + 0.03), cube("#2E1428", 1.38, 1.18, 0.05, 0, 1.75, -d / 2 + 0.036), cube("#F2BE34", 0.5, 0.7, 0.07, 0, 1.68, -d / 2 + 0.05));
    for (let s of [-1, 1]) (cube("#F2BE34", 0.34, 0.2, 0.07, s * 0.36, 1.88, -d / 2 + 0.05, 0, { rz: s * -0.5 }), cube("#C08A1E", 0.05, 0.6, 0.075, s * 0.24, 1.64, -d / 2 + 0.052));
    for (let s of [-1, 1]) (cube("#5A2A20", 0.5, 1.9, 1.6, s * (w / 2 - 0.27), 0.95, -1.4), block(s < 0 ? X - w / 2 : X + w / 2 - 0.65, s < 0 ? X - w / 2 + 0.65 : X + w / 2, -2.3, -0.5), [0, 1, 2].forEach((y) => [0, 1, 2].forEach((z) => cube(["#3E6A5A", "#C8323A", "#E8B84A", "#4A6EA8"][(y + z * 2) % 4], 0.2, 0.26, 0.2, s * (w / 2 - 0.5), 0.6 + y * 0.55, -1.95 + z * 0.5))));
    (pic("gate", 1.2, 2, 0, 1, d / 2 - 0.03, PI), lamp(X - 1.8, 2.1, 1), lamp(X + 1.8, 2.1, 1), lamp(X, 2.2, -1.4));
  }
}

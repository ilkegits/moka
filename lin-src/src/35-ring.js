// The streets that close the city into one net, so that no street just stops:
// North street and the square go on to the east and the west, an avenue on each side joins them with Anfu Road and the Bund,
// a lane leads to the station, and Pudong gets an avenue on each side and a south street. A tunnel joins the two west ends.
var TUNNEL = { a: [-129.2, 55], b: [-68.4, 164] };
function ringStreets(i, tools, sh, my) {
  let { on, ground, house, face, roof, solid, block, post, open } = tools,
    { add, plane, mat, flat, M, lamp, into } = i,
    { L: rnd, mn } = sh,
    { cube, bigTree, smallTree, bench, pole, flowers, scooter } = my,
    { PI, abs, floor, min, max } = Math,
    G = { glow: 1 },
    W = PI / 2, // a front that looks to the east; -W looks to the west, 0 to the south, PI to the north
    STYLES = [
      { wall: "#B45C36", edge: "#EFE4CC", side: "up_brick", tile: "rtile" },
      { wall: "#DCCDA6", edge: "#F4EBD2", side: "up_cream", tile: "rtile" },
      { wall: "#8E9296", edge: "#5C6066", side: "up_grey", tile: "tile" },
    ],
    FRONTS = ["sh_books", "sh_dress", "sh_flower", "sh_perfume", "sh_vinyl", "sh_ice", "sh_music", "sh_photo", "sh_cosm", "sh_tearoom", "sh_qipao"],
    DOORS = ["wdw", "vew", "wdv", "wev", "vdw"],
    nth = 0,
    // a house of two to four floors that can look in any direction. r: where it looks, f: the line its front stands on, a to c: along the street
    tall = (r, f, a, c, depth, floors, st) => {
      let s = STYLES[st],
        w = c - a,
        m = (a + c) / 2,
        side = abs(Math.sin(r)) > 0.5,
        H = 3 + floors * 3,
        sign = r === 0 || r === W ? 1 : -1,
        n = nth++;
      into(side ? f : m, 0, side ? m : f, r, () => {
        cube(s.wall, w, H, depth, 0, H / 2, -depth / 2);
        let parts = [];
        for (let k = 0, left = w - 0.3; left >= 2; k++) (left >= 4 && k % 2 === n % 2) || left < 2 ? (parts.push([FRONTS[(n * 5 + k * 3) % FRONTS.length], 4]), (left -= 4)) : (parts.push(["sh_door", 2]), (left -= 2));
        let x = -parts.reduce((q, p) => q + p[1], 0) / 2;
        for (let [id, pw] of parts) (add(plane(id, pw, 3, { k: 2 }), mat(id), x + pw / 2, 1.5, 0.03), (x += pw));
        let whole = floor(w / 2) * 2;
        for (let k = 0; k < floors; k++) add(plane(s.side, whole, 3, { k: 2 }), mat(s.side), 0, 4.5 + k * 3, 0.03);
        for (let q of [-1, 1]) for (let k = 0; k <= floors; k++) add(plane(s.side, depth, 3, { k: 2 }), mat(s.side), (q * w) / 2 + q * 0.03, 1.5 + k * 3, -depth / 2, q * W);
        (cube(s.edge, w + 0.16, 0.12, 0.3, 0, 3, 0.06), cube(s.edge, w + 0.3, 0.24, depth + 0.3, 0, H + 0.02, -depth / 2));
      });
      let [x0, x1, z0, z1] = side ? [min(f, f - sign * depth), max(f, f - sign * depth), a, c] : [a, c, min(f, f - sign * depth), max(f, f - sign * depth)];
      solid(x0, x1, z0, z1, 0, H + 0.3);
      n % 3 && roof((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0 + 0.5, z1 - z0 + 0.5, H + 0.18, 1.3, 1.2, s.tile);
    },
    low = (r, f, a, c, depth) => {
      let n = nth++,
        side = abs(Math.sin(r)) > 0.5,
        sign = r === 0 || r === W ? 1 : -1,
        b = f - sign * depth,
        h = 2.8 + (n % 4) * 0.15;
      side ? house(min(f, b), max(f, b), a, c, h) : house(a, c, min(f, b), max(f, b), h);
      face(r, f, a + 0.3, c - 0.3, c - a < 4 ? "d" : c - a < 5.4 ? "wd" : DOORS[n % 5]);
    },
    // houses side by side from a to c, without a gap in between. mix: how many of them are tall, 0 to 1
    row = (r, f, a, c, depth, mix = 0) => {
      let n = max(1, Math.round((c - a) / 7)),
        w = (c - a) / n;
      for (let k = 0; k < n; k++) {
        let x0 = a + k * w + (k ? 0.1 : 0),
          x1 = a + (k + 1) * w - (k < n - 1 ? 0.1 : 0),
          q = rnd(nth, 3, 5);
        q < mix ? tall(r, f, x0, x1, depth, 1 + (nth % 3), nth % 3) : low(r, f, x0, x1, depth);
      }
    },
    // roofs only, for the middle of a block that nobody can walk to
    fill = (x0, x1, z0, z1) => {
      let n = max(1, Math.round((x1 - x0) / 7)),
        m = max(1, Math.round((z1 - z0) / 7));
      for (let k = 0; k < n; k++) for (let q = 0; q < m; q++) house(x0 + (k * (x1 - x0)) / n + 0.1, x0 + ((k + 1) * (x1 - x0)) / n - 0.1, z0 + (q * (z1 - z0)) / m + 0.1, z0 + ((q + 1) * (z1 - z0)) / m - 0.1, 2.8 + ((k + q) % 3) * 0.15);
    },
    // a real street with pavements. along x (0) or z (1), from a to c, between p and q; cuts: where another street joins, [from, to, side]
    street = (dir, a, c, p, q, cuts = []) => {
      let g = (id, u0, u1, v0, v1, y) => (dir ? ground(id, v0, v1, u0, u1, y) : ground(id, u0, u1, v0, v1, y)),
        PW = 1.6;
      g("asphalt", a, c, p, q, 0.014);
      for (let s of [0, 1]) {
        let at = a,
          here = cuts.filter((k) => k[2] === s || k[2] === 2).sort((x, y) => x[0] - y[0]);
        for (let k of [...here, [c, c]]) {
          if (k[0] > at + 0.1) {
            let [v0, v1] = s ? [q - PW, q] : [p, p + PW],
              edge = s ? q - PW - 0.05 : p + PW + 0.05,
              m = (at + k[0]) / 2,
              l = k[0] - at;
            (g("pave", at, k[0], v0, v1, 0.02), dir ? cube("#C8C2B6", 0.14, 0.07, l, edge, 0.035, m) : cube("#C8C2B6", l, 0.07, 0.14, m, 0.035, edge));
          }
          at = max(at, k[1]);
        }
      }
      for (let u = a + 1.2; u < c - 0.6; u += 2.4) dir ? cube("#E8E4D8", 0.09, 0.004, 1.1, (p + q) / 2, 0.019, u, 0, { nc: 1 }) : cube("#E8E4D8", 1.1, 0.004, 0.09, u, 0.019, (p + q) / 2, 0, { nc: 1 });
    },
    // white stripes to cross a street; dir as above, u: where, p to q: the width of the street
    zebra = (dir, u, p, q) => {
      for (let v = p + 1.9; v < q - 1.7; v += 0.82) dir ? cube("#E8E4D8", 0.42, 0.004, 2, v, 0.022, u, 0, { nc: 1 }) : cube("#E8E4D8", 2, 0.004, 0.42, u, 0.022, v, 0, { nc: 1 });
    },
    light = (x, z) => {
      (add(mn(0.06, 0.09, 2.9, 8), flat("#2E4A40"), x, 1.45, z), add(new THREE.SphereGeometry(0.2, 8, 6), flat("#FFF4D8", G), x, 3, z, 0, { nc: 1 }), post(x, z, 0.3));
    },
    car = (x, z, c, turned) => {
      add(carOf("car", c), M(), x, 0, z, turned ? 0 : -W);
      turned ? block(x - 1.1, x + 1.1, z - 2, z + 2) : block(x - 2, x + 2, z - 1.1, z + 1.1);
    },
    lanterns = (x0, x1, z) => {
      cube("#3A302C", x1 - x0, 0.02, 0.02, (x0 + x1) / 2, 3.05, z, 0, { nc: 1 });
      for (let k = 1; k < 5; k++) lamp(x0 + ((x1 - x0) * k) / 5, 2.6, z);
    };

  // ================ the old side: from the palace to the Bund
  // the red palace wall goes on along the whole North street
  for (let [a, c] of [[-64, -30], [30, 84]]) {
    for (let x = a; x < c - 0.1; x += (c - a) / 4) add(i.box("redwall", (c - a) / 4, 4.4, 1), mat("redwall"), x + (c - a) / 8, 2.2, -30);
    (cube("#D9A233", c - a, 0.22, 1.3, (a + c) / 2, 4.5, -30), solid(a, c, -30.6, -29.4, 0, 4.6));
  }
  // North street and the square, to the east and to the west
  (ground("cobble", 23, 70.2, -26.9, -19, 0.012), ground("cobble", 23, 70.2, 14, 22, 0.012), ground("cobble", -57, -23, -26.9, -19, 0.012), ground("cobble", -97.6, -23, 14, 22, 0.012));
  (open(22, 71, -26.9, -19.4), open(22, 71, 14.4, 21.5), open(-56.4, -22, -26.9, -19.4), open(-97.2, -22, 14.4, 21.5));
  // the corner houses of the old town look into the new streets as well
  for (let [r, z, l] of [[PI, -19, "wd"], [0, 14, "dw"], [PI, 22, "wv"]]) (face(r, z, -29.2, -23.3, l), face(r, r === PI && z < 0 ? -19.6 : z, 23.3, 29.2, l));

  // East avenue
  (street(1, -27, -19, 70, 77, [[-26.9, -19, 0]]), street(1, 14, 52, 70, 77, [[14, 22, 0], [32, 40, 0]]), ground("asphalt", 71.6, 75.4, 51.9, 53.6, 0.0235), open(70.4, 76.6, -26.9, 53));
  (ground("pave", 62.3, 70.2, 32, 33.9, 0.02), ground("pave", 62.3, 70.2, 38.1, 40, 0.02), ground("asphalt", 62.3, 71.7, 33.9, 38.1, 0.0165), open(61, 71, 32.45, 39.55));
  for (let z of [33.95, 38.05]) cube("#C8C2B6", 7.8, 0.07, 0.14, 66.2, 0.035, z);
  open(64, 76.6, 52.4, 65.6);
  (row(-W, 77.1, -29.3, -19.2, 6.4, 0.6), row(-W, 77.1, 14.2, 52, 6.4, 0.6)); // Nanjing Road (37) lies between
  tall(-W, 77.1, 52.2, 59.2, 6.4, 3, 1);
  tall(-W, 77.1, 59.4, 66.4, 6.4, 2, 0);
  // the block between North street and the square, with a lane through it
  (ground("cobble", 46, 51, -19.4, 14.4, 0.0125), open(46.4, 50.6, -20, 15));
  for (let [a, c] of [[30, 46], [51, 63.2]]) (row(PI, -19, a, c, 6), row(0, 14, a, c, 6));
  (row(W, 46, -12.8, 7.8, 6), row(-W, 51, -12.8, 7.8, 6));
  (face(W, 46, -18.6, -13.4, "wv"), face(W, 46, 8.4, 13.6, "vw"), face(-W, 51, -18.6, -13.4, "vw"), face(-W, 51, 8.4, 13.6, "wv"));
  (fill(30, 39.8, -12.8, 7.8), fill(57.2, 63.2, -4.8, 7.8));
  // between the square and Anfu Road
  (row(PI, 22, 30, 69.9, 5.8), face(W, 69.9, 22.4, 27.4, "vdv"), tall(0, 32, 62.6, 69.9, 3.9, 2, 1));
  for (let [x, z] of [[27, -25.9], [38, -25.9], [55, -25.9], [66, -25.9], [33, 15.2], [43, 21], [56, 15.2], [65, 21], [71, 27], [75.9, 30], [71, 47]]) smallTree(x, z, x);
  for (let [x, z] of [[75.9, 18], [71, 43], [75.9, 42], [34, -20], [60, -20], [38, 14.9], [60, 21]]) light(x, z);
  (bench(48.5, -26, 0), bench(31, 21, PI), bench(61, 15.1, 0), scooter(53.5, 15.3, "#C8504A"), scooter(41, -20.2, "#4A8A9A"), scooter(46.9, 2, "#E8DCC4"));
  (lanterns(46, 51, -8), lanterns(46, 51, 4), car(74.4, 25.6, "#C8504A", 1), car(72.5, 21.6, "#3A5A8A", 1), car(31, 54.4, "#8E9AA8"), car(-34, 54.4, "#C8504A"), car(-76, 54.4, "#E8DCC4"));
  (zebra(1, 15.4, 70, 77), zebra(1, -20.4, 70, 77), zebra(1, 30.6, 70, 77), zebra(1, 50.4, 70, 77), zebra(0, 68.4, 53.4 - 1.6, 61 + 1.6));
  (pole(69.4, 31.2, W, "sign_east", 1.15), pole(69.3, 15, 0, "sign_square", 1.7), pole(69.3, -20, 0, "sign_north", 1.15), pole(76.2, 51.4, 0, "sign_bund", 1.15));

  // West road, from North street to the quiet street by the garden
  (ground("cobble", -57, -50.9, -26.9, 32.4, 0.0125), open(-56.4, -51.3, -26.9, 33.5));
  for (let [a, c] of [[-50.9, -30]]) ((nth += 6), row(PI, 22, a, c, 3.4)); // Jing'an Temple (39) stands between North street and the square
  ((nth += 3), face(-W, -50.9, 26, 31.4, "wd"));
  (row(W, -57, -29.3, 7.8, 6.4), solid(-62, -57, 25.8, 28.1, 0, 3), cube("#8A8C90", 5, 3, 2.3, -59.5, 1.5, 26.95));
  // and the lane to the station
  (ground("cobble", -97.6, -93.4, 21.8, 53, 0.0125), open(-97.2, -93.8, 14.4, 53));
  (row(W, -97.6, 8, 22, 6.4), cube("#5A7A4A", 0.6, 1.3, 11.4, -97.9, 0.65, 27.8), cube("#6E9A50", 0.5, 0.12, 11.4, -97.9, 1.32, 27.8), solid(-98.2, -97.6, 22, 33.4, 0, 1.4));
  (cube("#D8CCB0", 0.4, 2.4, 8, -98.3, 1.2, 37.4), cube("#F0E6CC", 0.6, 0.16, 8.2, -98.3, 2.44, 37.4), solid(-98.6, -98, 33.4, 41.5, 0, 2.5));
  for (let [x, z] of [[-27, -25.9], [-38, -25.9], [-47, -25.9], [-34, 21], [-45, 15.2], [-86.6, 21.2]]) smallTree(x, z, x);
  for (let [x, z] of [[-34, -20], [-46, -20], [-29, 14.9], [-40, 21.1], [-94.3, 32], [-94.3, 44]]) light(x, z);
  (bench(-42, -26, 0), bench(-72, 15.2, 0), scooter(-51.9, -4, "#5E9A6E"), scooter(-56, 5, "#E8B84A"));
  (lanterns(-57, -50.9, -10), lanterns(-57, -50.9, 3), lanterns(-97.6, -93.4, 24));
  (pole(-51.7, 21, 0, "sign_west", 1.15), pole(-92.6, 15, 0, "sign_station", 1.7), pole(-57.8, -20, 0, "sign_north", 1.15), pole(-49, 15, 0, "sign_square", 1.7));

  // ================ Pudong: a ring of streets
  (ground("prom", -71, -64, 108.4, 117.7, 0.02), open(-69.6, -58, 109, 116.6), open(60, 69.6, 109, 116.6));
  for (let x = -70.5; x < -63.5; x += 1.5) (cube("#5A5E66", 0.12, 1.05, 0.12, x, 0.54, 108.5), cube("#8E9298", 0.18, 0.1, 0.18, x, 1.1, 108.5));
  for (let y of [0.35, 0.65, 0.98]) cube("#6E727A", 7.5, 0.05, 0.05, -67, y, 108.5);
  let N = 160,
    E = 168;
  (street(1, 117, N, -70, -62.4, [[134, 142, 1]]), street(1, 117, N, 62.4, 70, [[134, 142, 0]]), open(-69.6, -62.8, 115, E - 0.45), open(62.8, 69.6, 115, E - 0.45));
  // Pudong's old street goes through to both of them
  for (let s of [-1, 1]) {
    let [a, c] = s < 0 ? [-64.1, -62.2] : [62.2, 64.1];
    (ground("asphalt", a, c, 135.9, 140.1, 0.0165), ground("pave", a, c, 134, 135.9, 0.021), ground("pave", a, c, 140.1, 142, 0.021), open(s < 0 ? -64 : 60, s < 0 ? -60 : 64, 134.45, 141.55));
  }
  // South street
  (street(0, -70, 70, N, E, [[-68.4, -64, 0], [64, 68.4, 0], [4, 10.4, 0]]), open(-69.6, 69.6, N + 0.45, E - 0.45));
  (ground("cobble", 4, 10.4, 141.9, 161.6, 0.0225), open(4.4, 10, 141, 161));
  (row(0, N, -62.3, 3.8, 5.3, 0.55), row(0, N, 10.6, 62.3, 5.3, 0.55));
  (row(PI, E, -70, -10, 6, 0.55), row(PI, E, 24, 70, 6, 0.55));
  // the backs, seen from the lane and from the avenues
  (house(10.7, 17, 148.4, 154.5, 2.9), face(-W, 10.7, 142.4, 147.6, "wd"), face(-W, 10.7, 148.8, 154.2, "vw"), face(-W, 10.6, 155, 159.6, "wv"));
  (row(-W, -62.3, 148.3, 154.4, 6), row(W, 62.3, 148.3, 154.4, 6), row(W, 62.1, 124.6, 133.9, 0.4), face(W, 62.1, 118.6, 124, "vw"));
  // a small park at the end of the lane
  (cube("#7EA05A", 33.6, 0.03, 9.6, 7, 0.006, 173, 0, { nc: 1 }), ground("court", 5.4, 9, 167.6, 177.6, 0.026), ground("court", -8, 22, 171.4, 173.6, 0.025), open(-9.6, 23.6, 167, 177.2));
  row(PI, 177.8, -10, 24, 6);
  for (let [x, z] of [[-6, 169.8], [1.6, 175.6], [13.4, 175.6], [20, 169.8], [-7, 176], [21.4, 176]]) bigTree(x, z);
  (bench(1.8, 170.7, 0), bench(12.6, 170.7, 0), bench(3.6, 174.3, PI), bench(16.6, 174.3, PI));
  for (let [x, z] of [[4.8, 169], [9.6, 169], [4.8, 176.4], [9.6, 176.4], [-2.4, 174.2], [18.6, 170.8]]) flowers(x, z, ["#E86A8A", "#F6D266", "#F4F0EC"]);
  (add(mn(1.3, 1.5, 0.4, 16), flat("#C4B99E"), 7.2, 0.2, 172.5), add(mn(1.12, 1.12, 0.06, 16), flat("#6EB4D8", G), 7.2, 0.42, 172.5, 0, { nc: 1 }), add(mn(0.2, 0.3, 1, 8), flat("#DAD0B8"), 7.2, 0.7, 172.5), add(mn(0.5, 0.2, 0.16, 10), flat("#DAD0B8"), 7.2, 1.26, 172.5), post(7.2, 172.5, 1.75));
  // the two outer sides
  (row(-W, 70.1, 108.2, E, 6.4, 0.6), row(-W, 70.1, E + 0.2, 174, 6.4));
  for (let [x, z] of [[-63.3, 121], [-63.3, 130], [-69.1, 126], [-63.3, 146], [-69.1, 151], [63.3, 121], [69.1, 128], [69.1, 145], [63.3, 151], [-52, 161], [-38, 167], [-22, 161], [-6, 161], [18, 161], [30, 167], [44, 161], [56, 167]]) smallTree(x, z, x + z);
  for (let [x, z] of [[-69.1, 119], [-63.3, 156], [-69.1, 143], [69.1, 120], [63.3, 143.6], [69.1, 155], [-60, 167.2], [-45, 160.9], [-28, 167.2], [-14, 160.9], [2.6, 167.2], [25, 160.9], [38, 167.2], [51, 160.9], [63, 167.2]]) light(x, z);
  (car(-64.9, 125, "#E8DCC4", 1), car(-67.3, 121.5, "#3A5A8A", 1), car(67.4, 124.6, "#C8D0D8", 1)); // the streets with traffic (39) stay free
  (bench(-42, 160.9, 0), bench(24, 167.1, PI), bench(48, 167.1, PI), scooter(-26, 161, "#C8504A"), scooter(14, 161.1, "#5E9A6E"), scooter(-18.6, 167, "#4A8A9A"));
  (zebra(0, 0.6, N, E), zebra(1, 132.4, -70, -62.4), zebra(1, 143.6, -70, -62.4), zebra(1, 132.4, 62.4, 70), zebra(1, 143.6, 62.4, 70), zebra(1, 158.4, 62.4, 70), zebra(1, 158.4, -70, -62.4));
  (pole(3.6, 160.8, 0, "sign_south", 1.15), pole(61.6, 160.8, 0, "sign_south", 1.15), pole(-63, 116.4, 0, "sign_pudong", 1.15), pole(63, 116.4, 0, "sign_pudong", 1.15));

  // ================ the tunnel under the river: the Bund's west end and South street's west end
  let mouth = (x, z0, z1, a, c) => {
    // the hole from z0 to z1, in a wall that reaches from a to c
    let m = (z0 + z1) / 2,
      w = z1 - z0;
    (cube("#A8A294", 3, 4.9, z0 - a, x - 1.5, 2.45, (a + z0) / 2), cube("#A8A294", 3, 4.9, c - z1, x - 1.5, 2.45, (c + z1) / 2), cube("#B8B2A6", 3, 1.5, w, x - 1.5, 4.15, m), cube("#DAD0B8", 3.3, 0.26, c - a + 0.2, x - 1.5, 4.98, (a + c) / 2));
    (cube("#17141C", 0.2, 3.4, w, x - 2.6, 1.7, m, 0, { glow: 1, nc: 1 }), cube("#3A3640", 2.6, 0.02, w, x - 1.3, 0.024, m, 0, { nc: 1 }));
    for (let q of [z0 + 0.05, z1 - 0.05]) for (let k = 0; k < 3; k++) cube("#FFE6A0", 0.4, 0.12, 0.08, x - 0.5 - k * 0.75, 2.7, q, 0, { glow: 1, nc: 1 });
    (add(plane("sign_tunnel", 3, 0.575, { fit: 1 }), mat("sign_tunnel", G), x + 0.06, 4.15, m, W, { nc: 1 }), cube("#153E70", 0.1, 0.66, 3.1, x, 4.15, m));
    solid(x - 3, x, a, c, 0, 5);
    for (let k = 0; k < 9; k++) add(new THREE.IcosahedronGeometry(0.8 + rnd(k, 7, 2) * 0.4, 0), flat(["#5E8A44", "#4E7A3C", "#7EA05A"][k % 3]), x - 1.8, 5.2, a + 0.6 + (k * (c - a - 1.2)) / 8, k);
  };
  (mouth(-130.7, 53.4, 61, 52.3, 66.4), solid(-138, -130.8, 52.3, 66.4, 0, 3), cube("#6E8E4E", 5, 3, 14, -136, 1.5, 59.4));
  (mouth(-70, 161.2, 166.8, 159.9, 168.1), cube("#6E8E4E", 5, 3, 8.4, -75.5, 1.5, 164));
  // ================ open to the very edge: whatever stops you has to be something you can see
  {
    // North road up to the temple wall, the shop fronts of the bazaar, doorsteps along the river, the way beside the station
    (open(-56.4, 76.6, -28.95, -26.5), block(-6.8, 7.1, -30, -26.95), open(-97, -57.4, 14.05, 14.6), open(-92.8, -57.4, 21.2, 22), open(-29.8, -22.2, 39.2, 39.9), open(22.2, 31.6, 39.2, 39.9), open(36, 62.8, 116.3, 117.15), open(3.75, 4.6, 141.5, 154.2), open(-10, -4.9, 0.8, 2.3), open(-10, -4.9, -14.3, -13.1));
    (open(-97.85, -96.9, 33.8, 53), open(-100.1, -96.9, 42.4, 53), open(-130.7, -99.5, 48.7, 53));
    // the ends of the platform
    for (let x of [-129.35, -100.65]) {
      for (let k = 0; k < 5; k++) cube("#2E5E8E", 0.1, 1.05, 0.1, x, 0.52, 34 + k * 1.75);
      for (let y of [0.45, 0.95]) cube("#2E5E8E", 0.06, 0.07, 7.1, x, y, 37.5);
    }
    // the park around the Pearl Tower: its feet, and the towers beside it
    open(-29.8, 32, 116, 132.95);
    for (let k = 0; k < 3; k++) { let a = (k * 2 * PI) / 3 + PI / 2; for (let [r, w] of [[8.3, 1.55], [7.2, 0.95]]) post(-13 + Math.cos(a) * r, 124 + Math.sin(a) * r, w); }
    (post(-13, 124, 5.75), block(-15.6, -10.3, 117, 119.6), block(0.8, 5.95, 116.8, 120.5), block(6.45, 11.5, 116.9, 121.4), post(8.95, 124, 3.4), block(14.9, 20, 120.9, 125), block(21.5, 26.5, 118.5, 123.5));
    // the gap between two houses east of it
    (cube("#4E7A44", 0.8, 0.85, 5.2, 36.75, 0.42, 127.4), cube("#6E9A50", 0.7, 0.1, 5.1, 36.75, 0.88, 127.4));
    // and the ends of the small park in the south
    for (let x of [-10.25, 24.25]) (cube("#4E7A44", 0.8, 0.85, 3.4, x, 0.42, 175.9), cube("#6E9A50", 0.7, 0.1, 3.3, x, 0.88, 175.9));
  }
  my.ring = { row, fill, light, zebra }; // for the market (39)
}

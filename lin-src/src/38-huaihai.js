// East of East avenue, after photos: Anfu Road goes on, wider, to its beginning at the Wukang Mansion; Huaihai Road comes from the Bund
// and meets it at the big crossing in front of that house. South of Huaihai Road: the mall, the square with the golden lattice house,
// the grey brick lane and a building site. x 84 to 200, z 24 to 90.
// The rooms (homes, office, hot pot) lie in the same x, but further north:
var inRooms = (x, z) => x > 600,
  // closes the ground under a shape [[x, z], ...] with its round corners, in slices of half a metre: he walks right along the wall
  underHouse = (pts, m = 0.3) => {
    let z0 = Math.min(...pts.map((p) => p[1])), z1 = Math.max(...pts.map((p) => p[1]));
    for (let z = z0; z < z1; z += 0.5) {
      let xs = [];
      pts.forEach((p, k) => {
        let q = pts[(k + 1) % pts.length];
        if (p[1] >= z && p[1] <= z + 0.5) xs.push(p[0]);
        for (let e of [z, Math.min(z1, z + 0.5)]) if ((p[1] - e) * (q[1] - e) < 0) xs.push(p[0] + ((q[0] - p[0]) * (e - p[1])) / (q[1] - p[1]));
      });
      if (!xs.length) continue;
      let q = [Math.min(...xs) - m, Math.max(...xs) + m, z - m, Math.min(z1, z + 0.5) + m], l = BLOCKS.at(-1);
      // as wide as the slice before it: one block
      z > z0 && Math.abs(l[0] - q[0]) + Math.abs(l[1] - q[1]) < 0.02 ? (l[3] = q[3]) : BLOCKS.push(q);
    }
  };

// what both new districts are built with
function bigHouses(i, tools, sh, my) {
  let { on, solid, block } = tools,
    { add, plane, mat, flat } = i,
    { cube } = my,
    { skin, ring, ledge, shape, lid } = sh,
    { PI, abs, floor, max, min } = Math,
    W = PI / 2,
    G = { glow: 1 },
    pic = (id, w, h, x, y, z, r = 0, g = G) => add(plane(id, w, h, { fit: 1 }), mat(id, g), x, y, z, r, { nc: 1 }),
    FRONTS = ["sh_hshoe", "sh_hcake", "sh_hbag", "sh_hglass", "sh_hcoat", "sh_htoy", "sh_hcafe", "sh_flower", "sh_books", "sh_perfume", "sh_vinyl", "sh_dress", "sh_tearoom", "sh_photo"],
    nth = 0,
    // shops side by side on one wall. side: s, n, e, w; a to c along it, f: the wall
    shops = (side, f, a, c, o = {}) => {
      let r = { s: 0, n: PI, e: W, w: -W }[side],
        wide = o.wide || 4,
        n = max(1, floor((c - a) / wide)),
        list = o.list || FRONTS,
        x0 = (a + c) / 2 - ((n - 1) * wide) / 2,
        out = side === "s" || side === "e" ? 0.05 : -0.05;
      for (let k = 0; k < n; k++) { let u = x0 + k * wide, id = list[(o.list ? k : nth++) % list.length]; abs(Math.sin(r)) > 0.5 ? pic(id, wide, o.h || 3, f + out, (o.h || 3) / 2, u, r) : pic(id, wide, o.h || 3, u, (o.h || 3) / 2, f + out, r); }
    },
    // one house. o: wall and edge (colours), up (picture of a floor), per (its width), fh (its height), n (floors), gh (ground floor),
    // r (round corners: south-west, south-east, north-east, north-west), s, n_, e, w: shops on that side, glow
    big = (x0, x1, z0, z1, o) => {
      let cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, gh = o.gh || 3.1, fh = o.fh || 3, H = gh + o.n * fh, g = o.glow ? G : {};
      on(cx, cz, 0, () => {
        let p = shape(x0 - cx, x1 - cx, z0 - cz, z1 - cz, o.r || [0, 0, 0, 0]);
        (skin(ring(p), 0, gh, o.base || "wk_plain", o.bper || 2.4, o.base ? 1 : 2, o.base ? G : {}), skin(ring(p), gh, H, o.up, o.per || 4, o.n, g));
        (ledge(p, gh - 0.1, 0.26, 0.22, o.edge || "#EDE4D2"), ledge(p, H, o.cap || 0.45, 0.3, o.edge || "#EDE4D2"));
      });
      solid(x0, x1, z0, z1, 0, H + 0.6);
      o.s && shops("s", z1, x0 + (o.r?.[0] || 0), x1 - (o.r?.[1] || 0), o.s);
      o.n_ && shops("n", z0, x0 + (o.r?.[3] || 0), x1 - (o.r?.[2] || 0), o.n_);
      o.e && shops("e", x1, z0 + (o.r?.[2] || 0), z1 - (o.r?.[1] || 0), o.e);
      o.w && shops("w", x0, z0 + (o.r?.[3] || 0), z1 - (o.r?.[0] || 0), o.w);
      return H;
    };
  return { big, shops, pic, FRONTS };
}
function huaihai(i, tools, sh, my) {
  let { on, ground, solid, block, post, open, face } = tools,
    { add, plane, mat, flat, lamp } = i,
    { L: rnd, mn, W: table } = sh,
    { skin, ring, shape, ledge, lid } = sh,
    { cube, bigTree, smallTree, bench, pole, flowers, scooter, rack } = my,
    { zebra, light } = my.ring,
    { big, shops, pic } = bigHouses(i, tools, sh, my),
    { PI, sin, cos, max, min } = Math,
    W = PI / 2,
    G = { glow: 1 },
    X = 77, // where the old town ends
    E = 193, // the houses on the far side of the big crossing
    CREAM = { up: "hh_cream", edge: "#F6EED8" }, ROSE = { up: "hh_rose", edge: "#F2E0D2" }, STONE = { up: "nj_cream", per: 3, edge: "#EDE4D2" }, WHITE = { up: "nj_white", per: 3, edge: "#F4F2EC" }, BRICK = { up: "up_brick", per: 2, edge: "#EFE4CC" }, GREY = { up: "hh_shiku", per: 3, edge: "#A8543E" };

  // ================ the ground
  cube("#9A948A", 118, 1.6, 26, 143, -0.83, 78); // land where the river ends
  // Anfu Road, 13 metres wide here: the street, a bay for bikes and cars on its south side, wide pavements with plane trees
  (ground("asphalt", X, 193.4, 33.9, 40.2, 0.0145), ground("pave", 83.4, 193.4, 29.8, 33.9, 0.02), ground("pave", X, 83.4, 31.6, 33.9, 0.02), ground("pave", X, 172, 40.2, 43.4, 0.02));
  (cube("#C8C2B6", 102.1, 0.07, 0.14, 133.05, 0.035, 33.95), cube("#C8C2B6", 90, 0.07, 0.14, 127, 0.035, 40.15), cube("#C8C2B6", 0.14, 0.07, 2.1, 82, 0.035, 39.15));
  for (let x = 84; x < 178; x += 2.4) cube("#E8E4D8", 1.1, 0.004, 0.09, x, 0.021, 36, 0, { nc: 1 });
  for (let x = 85; x < 168; x += 0.9) cube("#E8E4D8", 0.45, 0.004, 0.08, x, 0.021, 38.2, 0, { nc: 1 });
  // Huaihai Road goes on where the Bund ends
  (ground("asphalt", 84, 193.4, 53.9, 61, 0.0142), ground("pave", 82, 172, 51.8, 53.9, 0.0232), ground("plaza", 84, 193.4, 61, 64.8, 0.02));
  (cube("#C8C2B6", 88, 0.07, 0.14, 128, 0.035, 53.95), cube("#C8C2B6", 109, 0.07, 0.14, 138.5, 0.035, 60.95));
  for (let x = 86; x < 178; x += 2.4) cube("#E8E4D8", 1.1, 0.004, 0.09, x, 0.021, 58.45, 0, { nc: 1 });
  // the big crossing: asphalt from one road to the other, a point of pavement in front of the house, a pavement on the far side
  (ground("asphalt", 178, 189.8, 40.2, 53.9, 0.0144), ground("plaza", 172, 178, 40.2, 53.9, 0.02), ground("plaza", 189.8, 193.4, 33.9, 61, 0.0205));
  (cube("#C8C2B6", 0.14, 0.07, 13.8, 178, 0.035, 47.05), cube("#C8C2B6", 0.14, 0.07, 27, 189.8, 0.035, 47.4));
  (zebra(0, 175.6, 32, 41.9), zebra(0, 175.6, 52, 62.8), zebra(1, 42.4, 176.2, 191.4), zebra(1, 51.6, 176.2, 191.4));
  // the lane between both roads, with tram rails that nobody uses any more
  (ground("cobble", 112, 119, 43.2, 52, 0.0205), zebra(0, 115.4, 32, 41.9), zebra(0, 115.4, 52, 62.8));
  for (let x of [114.4, 115.9]) cube("#6E727A", 0.09, 0.012, 8.8, x, 0.026, 47.6, 0, { nc: 1 });
  // the corner house with Anfu Road stands on closed ground, with open pavement in front of it
  (open(82, 84.4, 30.2, 39.5), block(82, 92.3, 24, 30.1));
  (open(76, 84, 32.4, 39.55), open(83.9, 192.6, 30.3, 43.1), open(83.9, 192.6, 40, 42.95), open(76, 83.9, 52.4, 65.6), open(83.9, 192.6, 52.4, 64.1), open(81, 192.6, 39.3, 53), open(62.2, 70.6, 39.3, 44.4));
  // the houses between both roads, with their round corners
  for (let p of [sh.shape(82, 112, 43.4, 51.8, [0, 2.6, 2.6, 0]), [[119, 43.4], [142.8, 43.4], [142.8, 51.8], [119, 51.8]], [[143, 43.2], [167.2, 44], [168.9, 45], [169.8, 46.4], [170, 47.6], [169.8, 48.8], [168.9, 50.2], [167.2, 51.2], [143, 52]]]) underHouse(p);

  // ================ Anfu Road: the north side, low houses behind wide pavements
  const N0 = 24.4, N1 = 29.8;
  big(82, 92, N0, N1, { ...CREAM, n: 2, s: {}, w: { list: ["sh_nmed"] } });
  big(92.2, 100.4, N0, N1, { ...BRICK, n: 1, s: { list: ["sh_hcafe", "sh_books"] } });
  big(100.6, 113, N0, N1, { ...ROSE, n: 3, s: { list: ["sh_hcake", "sh_flower", "sh_hcoat"] } });
  // a villa behind a garden wall, as half of the road has them
  {
    big(115, 125, N0, 27.2, { ...CREAM, n: 1, gh: 3, s: 0 });
    (add(new THREE.ConeGeometry(7.4, 2.2, 4, 1), mat("rtile"), 120, 7.35, 25.8, PI / 4).scale.z = 0.42);
    for (let [a, c] of [[113.2, 118.6], [121.4, 126.8]]) (cube("#E6D8B8", c - a, 1.9, 0.3, (a + c) / 2, 0.95, 29.6), cube("#B4603E", c - a + 0.1, 0.14, 0.5, (a + c) / 2, 1.95, 29.6), solid(a, c, 29.4, 29.8, 0, 2));
    for (let x of [118.6, 121.4]) (cube("#E6D8B8", 0.5, 2.5, 0.5, x, 1.25, 29.6), cube("#B4603E", 0.7, 0.16, 0.7, x, 2.55, 29.6), lamp(x, 2.9, 29.6));
    for (let k = 0; k < 9; k++) cube("#26282E", 0.06, 1.9, 0.06, 118.95 + k * 0.26, 1, 29.6);
    cube("#26282E", 2.4, 0.07, 0.07, 120, 1.8, 29.6);
    solid(118.6, 121.4, 29.5, 29.7, 0, 2);
    for (let x of [114.6, 117, 123.4, 125.8]) add(new THREE.IcosahedronGeometry(1.05, 1), flat(x === 117 ? "#C8504A" : "#5E8E4E"), x, 2.2, 28.4);
  }
  // the theatre
  big(127, 143, N0, N1, { ...STONE, n: 3, gh: 4, s: { list: ["sh_theatre", "sh_theatre", "sh_theatre"], h: 3.4, wide: 4.6 } });
  (cube("#8E2A26", 15, 0.3, 1.4, 135, 3.9, 30.3), cube("#F6D08A", 14.6, 0.06, 1.2, 135, 3.73, 30.3, 0, { glow: 1 }), pic("nj_ad6", 9, 3, 135, 8, N1 + 0.16), cube("#2A2226", 9.2, 3.2, 0.12, 135, 8, N1 + 0.06));
  big(143.2, 155, N0, N1, { ...BRICK, n: 2, s: { list: ["sh_vinyl", "sh_hbag"] } });
  big(155.2, 167, N0, N1, { ...WHITE, n: 2, s: { list: ["sh_hglass", "sh_hcafe", "sh_photo"] } });
  big(167.2, 179, N0, N1, { ...ROSE, n: 3, s: { list: ["sh_tearoom", "sh_perfume"] } });
  big(179.2, E + 0.4, N0, N1, { ...CREAM, n: 4, s: { list: ["sh_hcoat", "sh_flower", "sh_books"] } });

  // ================ the block between both roads: every house has a front on each side
  big(82, 88, 43.4, 51.8, { ...BRICK, n: 3, s: {}, n_: {}, w: { list: ["sh_hcafe", "sh_hcake"] } });
  big(88.2, 99.6, 43.4, 51.8, { ...WHITE, n: 4, s: { list: ["sh_hshoe", "sh_hcoat"] }, n_: {} });
  big(99.8, 112, 43.4, 51.8, { ...ROSE, n: 5, r: [0, 2.6, 2.6, 0], s: { list: ["sh_htoy", "sh_hglass"] }, n_: { list: ["sh_hcafe", "sh_dress"] }, e: { list: ["sh_flower"], wide: 3 } });
  big(119, 131, 43.4, 51.8, { ...GREY, n: 2, r: [0, 0, 0, 0], s: { list: ["sh_hbag", "sh_hshoe", "sh_perfume"] }, n_: { list: ["sh_books", "sh_hcake", "sh_vinyl"] }, w: { list: ["sh_tearoom", "sh_hcafe"] } });
  big(131.2, 142.8, 43.4, 51.8, { ...STONE, n: 4, s: { list: ["sh_hcoat", "sh_hglass"] }, n_: { list: ["sh_hbag", "sh_flower"] } });
  sh.wukang(166.4, 47.6); // from x 143.4 to 170
  (add(plane("sign_wukang", 3, 0.75, { fit: 1 }), mat("sign_wukang", G), 170.35, 5, 47.6, W, { nc: 1 }), cube("#2E1A12", 0.12, 0.85, 3.1, 170.27, 5, 47.6));

  // ================ the far side of the crossing: the cream sweet shop with the red sign, and its neighbours
  big(E, 200, 30, 38, { ...STONE, n: 3, w: { list: ["sh_hshoe", "sh_hbag"] } });
  big(E, 200, 38.2, 51, { ...CREAM, n: 2, gh: 4.2, w: { list: ["sh_hcake", "sh_hcake", "sh_hcake"], h: 3.4 } });
  (pic("sign_sweet", 6, 1.9, E - 0.2, 8.2, 44.6, -W), cube("#B4261E", 0.16, 2.1, 6.2, E - 0.1, 8.2, 44.6), cube("#B4261E", 1.3, 0.16, 12, E - 0.6, 3.75, 44.6), cube("#FFF4D8", 1.2, 0.05, 11.8, E - 0.6, 3.64, 44.6, 0, { glow: 1 }));
  big(E, 200, 51.2, 65, { ...ROSE, n: 5, w: { list: ["sh_htoy", "sh_hcafe", "sh_dress"] } });

  // ================ Huaihai Road: the south side
  const S0 = 64.6;
  // the mall on the corner, round, with posters all along the top
  {
    let H = big(84.2, 103, S0, 76, { up: "hh_fins", per: 4, n: 4, fh: 3.6, gh: 6.2, base: "front_lobby", bper: 4, edge: "#F4F2EE", r: [0, 0, 4, 0] });
    (pic("sh_hgate", 6, 6, 93, 3, S0 - 0.08, PI), pic("nj_ad4", 14.4, 4.8, 91.8, 14.4, S0 - 0.2, PI), cube("#2A2226", 14.8, 5.2, 0.16, 91.8, 14.4, S0 - 0.1), cube("#C01E28", 6.4, 0.3, 1.4, 93, 6.1, S0 - 0.6));
    let c = [];
    for (let k = 0; k <= 8; k++) { let t = -W + (k / 8) * W; c.push([99 + cos(t) * 4.25, S0 + 4 + sin(t) * 4.25]); }
    skin(c.reverse(), 11.6, 16.8, "nj_ad5", 7, 1, G);
    (pic("sign_mall", 5.6, 1.25, 93, H + 1.1, S0 + 0.3, PI), cube("#F4F2EE", 5.8, 1.4, 0.16, 93, H + 1.1, S0 + 0.42));
  }
  // the square: pale stone, a round bed of flowers in the middle, the golden lattice house, a glittering wall, a poster like a bridge
  {
    (ground("plaza", 103, 136, 64.8, 84, 0.0202), open(103.4, 135.6, 63, 83.6), open(98, 103.6, 64, 69), underHouse(sh.shape(84.2, 103, 64.6, 76, [0, 0, 4, 0])));
    big(136, 146, S0, 76, { up: "hh_lattice", per: 3, n: 3, fh: 3.6, gh: 4.4, base: "front_lobby", bper: 4, edge: "#E8C06A", glow: 1 });
    pic("front_revolve", 4, 4.3, 135.92, 2.2, 70, -W);
    big(101.8, 131.8, 84, 90, { up: "hh_glitter", per: 4, n: 3, fh: 4, gh: 5, base: "front_lobby", bper: 4, edge: "#E8EEF4", glow: 1 });
    (pic("front_revolve", 4, 4.9, 119.5, 2.45, 83.92, PI), cube("#39424C", 6, 0.24, 1.8, 119.5, 5, 83.2));
    big(97, 103, 76.2, 84, { ...GREY, n: 2, e: { list: ["sh_hcafe", "sh_hbag"], wide: 3.8 } });
    // the bridge with the poster, from the mall to the lattice house
    (cube("#39424C", 33, 0.5, 2.4, 119.5, 7.2, 74.6), cube("#39424C", 33, 0.4, 2.4, 119.5, 11.9, 74.6), cube("#8EA8B8", 33, 4.4, 2, 119.5, 9.6, 74.6, 0, { glow: 1 }), solid(103, 136, 73.4, 75.8, 6.9, 12.2));
    for (let s of [0, PI]) (pic("nj_ad6", 13, 4.3, 111.4, 9.6, 74.6 + (s ? -1.06 : 1.06), s), pic("nj_ad4", 13, 4.3, 127.6, 9.6, 74.6 + (s ? -1.06 : 1.06), s));
    // the round bed
    (add(mn(3.2, 3.4, 0.55, 28), flat("#D8D2C6"), 119.5, 0.28, 69.6), add(mn(2.95, 2.95, 0.1, 28), flat("#4E7A44"), 119.5, 0.56, 69.6), post(119.5, 69.6, 3.75));
    for (let k = 0; k < 90; k++) { let a = k * 2.4, r = 0.3 * Math.sqrt(k); cube(["#E8506E", "#F6D266", "#F4F0EC", "#E8506E", "#C8323A"][Math.floor(r * 1.7) % 5], 0.24, 0.24, 0.24, 119.5 + cos(a) * r, 0.7 + (2.9 - r) * 0.16, 69.6 + sin(a) * r, k); }
    add(new THREE.IcosahedronGeometry(0.7, 1), flat("#C8504A"), 119.5, 1.6, 69.6);
    for (let [x, z] of [[106, 80.6], [130.4, 80.6], [106, 67.4], [132.6, 67.4]]) smallTree(x, z, x);
    for (let [x, z, r] of [[112.6, 81.8, 0], [126.4, 81.8, 0]]) bench(x, z, PI);
    for (let x of [109, 130]) light(x, 78);
  }
  // the lane of grey brick with red bands: orange parasols, a balcony of flowers. It leads from the road round to the square
  {
    (ground("cobble", 154, 158.4, 64.7, 81, 0.0215), ground("cobble", 135.6, 154, 76.6, 81, 0.0213), open(154.4, 158, 63, 80.6), open(134, 158, 77, 80.6), open(134, 145.8, 76.1, 78));
    big(146.4, 154, S0, 76.6, { ...GREY, n: 2, n_: { list: ["sh_hcafe"] }, e: { list: ["sh_books", "sh_hcake", "sh_flower"], wide: 3.6 } });
    big(158.4, 166.6, S0, 81.4, { ...GREY, n: 2, n_: { list: ["sh_tearoom", "sh_dress"] }, w: { list: ["sh_perfume", "sh_vinyl", "sh_hbag", "sh_photo"], wide: 3.6 } });
    big(136.2, 153.8, 81, 86.8, { ...GREY, n: 2 }); // both sides of it lead on to Madang Road (38-madang)
    for (let x of [139, 143, 151]) pic("hh_gate", 2.6, 2.9, x, 1.45, 80.94, PI, {});
    // gables, as on the old lane houses
    for (let [x, z, r] of [[150.2, S0 - 0.02, PI], [162.5, S0 - 0.02, PI]]) { let g = new THREE.CylinderGeometry(2.6, 2.6, 0.4, 3, 1); on(x, z, r, () => (add(g, flat("#8A8E92"), 0, 10.2, -0.2, 0, { rx: W, rz: 0 }).scale.set(1, 1, 0.8))); }
    // tables under orange parasols on the pavement, flowers over them
    for (let [x, z] of [[148.4, 62.9], [152, 62.9], [160.6, 62.9], [164.4, 62.9]]) (table(x, z, "#E8862E"), 0);
    (cube("#3A3A40", 7, 0.12, 0.9, 150.2, 3.6, S0 - 0.45), cube("#3A3A40", 7, 0.06, 0.05, 150.2, 4.35, S0 - 0.88));
    for (let k = 0; k < 34; k++) cube(["#F08A2E", "#F6A83E", "#E86A2A", "#5E8E44"][k % 4], 0.24, 0.24, 0.24, 146.9 + k * 0.2, 3.85 + (k % 3) * 0.13, S0 - 0.55 - (k % 2) * 0.22, k);
    for (let k = 0; k < 6; k++) (add(mn(0.09, 0.1, 0.8, 8), flat("#C4CAD0"), 153.9 + k * 0.92, 0.4, 61.5), post(153.9 + k * 0.92, 61.5, 0.14));
    for (let [x, z] of [[156.2, 70], [156.2, 76]]) for (let k = -1; k < 2; k++) lamp(x + k * 1.2, 3.4, z);
  }
  // the building site: green hoarding, scaffolding, a red crane
  {
    let hoard = (a, c, z, r, x) => { let l = c - a, g = plane("hh_hoard", l, 2.5, { fit: 1 }), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setX(k, u.getX(k) * Math.round(l / 4)); add(g, mat("hh_hoard"), x ?? (a + c) / 2, 1.25, x === undefined ? z - 0.06 : (a + c) / 2, r); };
    (hoard(166.8, E, S0, PI), cube("#2E8A5A", E - 166.8, 2.5, 0.1, (E + 166.8) / 2, 1.25, S0 + 0.02), solid(166.8, 200, S0 - 0.05, 66, 0, 2.6));
    (pic("sign_build", 4, 1, 174, 1.5, S0 - 0.12, PI), pic("sign_build", 4, 1, 187, 1.5, S0 - 0.12, PI));
    big(170, 188, 68, 80, { up: "hh_net", per: 4, n: 4, fh: 4, gh: 4, base: "hh_net", edge: "#C8C2B6" });
    for (let k = 0; k < 6; k++) for (let q = 0; q < 2; q++) cube("#A8A49C", 0.5, 3, 0.5, 171.4 + k * 3, 21.6, 70 + q * 8);
    // the crane
    let R = "#C8302A";
    (cube(R, 1, 34, 1, 191, 17, 72), cube(R, 30, 0.9, 0.9, 183, 33, 72), cube("#8E8A84", 2.4, 2, 1.4, 197, 32, 72), cube("#F4F0EC", 1.6, 1.8, 1.6, 191, 31, 70.8), cube("#3A3640", 0.08, 12, 0.08, 172, 27, 72), cube("#E8B84A", 1.2, 0.8, 0.8, 172, 20.8, 72), cube(R, 0.6, 6, 0.6, 191, 36, 72));
    for (let k = 0; k < 11; k++) cube("#8E1E1A", 1.06, 0.12, 1.06, 191, 3 + k * 3, 72);
  }

  // ================ on the street
  for (let x of [87, 94.6, 102.4, 110, 127, 134.6, 142.4, 150, 157.6, 165.4]) bigTree(x, 32.7);
  for (let x of [90.6, 98.4, 106.4, 123, 131, 138.8]) bigTree(x, 41.2);
  for (let x of [92.4, 101.6, 109, 123.6, 131.4, 139.4]) smallTree(x, 53, x);
  for (let x of [88, 97, 105.6, 113.4, 126, 133, 141, 168.4, 185]) bigTree(x, 61.9);
  // people who sit in front of the cafes
  for (let [x, z, c] of [[96.2, 31, "#3E6A58"], [98.6, 31, "#E8A0AC"], [161, 31, "#3E6A58"], [103, 42.4, "#E8B84A"], [86, 42.4, "#3E6A58"], [124.4, 42.4, "#E8A0AC"]]) table(x, z, c);
  // shared bikes in long rows, as in the photos, and parked cars in the bay
  for (let [x, z, r, c] of [[104.4, 39.2, 0, "bbyb"], [108.4, 39.2, 0, "byyb"], [146, 39.2, 0, "byb"], [149.6, 39.2, 0, "bbyb"], [145, 52.9, 0, "bbyb"], [149, 52.9, 0, "byyb"], [122, 62.2, 0, "bbyb"], [174.4, 47.6, W, "byb"]]) rack(x, z, r, c);
  for (let [x, c] of [[93, "#C8D0D8"], [127.4, "#C8504A"], [133, "#2E3A4A"], [158, "#E8DCC4"]]) (add(carOf("car", c), i.M(), x, 0, 39.2, -W), block(x - 2, x + 2, 38.1, 40.3));
  for (let [x, z, c] of [[84.9, 41.4, "#C8504A"], [120.6, 31.2, "#E8DCC4"], [152.6, 31, "#4A8A9A"], [163, 53, "#C8504A"]]) scooter(x, z, c);
  for (let [x, z, r] of [[106.6, 31, 0], [146.4, 31, 0], [172, 31, 0], [173.4, 43.8, W], [190.8, 46, -W], [110, 62.6, PI], [129.4, 62.6, PI]]) bench(x, z, r);
  for (let [x, z] of [[101, 53], [186.4, 31.4], [175.6, 50.8], [191.6, 36], [191.6, 57.4], [112, 78], [127, 78]]) flowers(x, z, ["#E86A8A", "#F6D266", "#F4F0EC"]);
  (pole(119.6, 42, 0, "sign_anfu", 1.5), pole(171.6, 41.4, 0, "sign_anfu", 1.5), pole(83.2, 41.2, 0, "sign_anfu", 1.5), pole(111.4, 53, 0, "sign_huaihai", 1.3), pole(171.6, 53.2, 0, "sign_huaihai", 1.3), pole(85.4, 62.2, 0, "sign_huaihai", 1.3), pole(152.8, 62, 0, "sign_huaihai", 1.3));
}

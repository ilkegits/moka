// Madang Road and the old brick lanes behind the shopping square, after six photos of the French Concession: a street of plane trees
// without cars, the gabled house with a balcony over a red door, an arcade under a glass roof, a lane of cafes, and the corner with
// the zebra where a traffic policeman stands. x 97 to 196, z 81 to 163. Two ways in from the shopping square (x 132 to 136 and x 154 to 158).
//   north houses z 91-100 | Madang Road z 100-112 | block z 112-134 with the arcade x 138-146 | cafe lane z 134-146 | south houses z 146-153
//   west lane x 104-110, corner street x 176-188: everything is a loop
function madang(i, tools, sh, my) {
  let { on, ground, solid, block, post, open, TREES } = tools,
    { add, plane, mat, flat, lamp } = i,
    { B: crown, P: trunk, mn } = sh,
    { shape, ledge, lid } = sh,
    { cube, smallTree, bench, pole, flowers, scooter, rack } = my,
    { zebra } = my.ring,
    { big, pic } = bigHouses(i, tools, sh, my),
    { PI, sin, cos, max, min, round } = Math,
    W = PI / 2,
    G = { glow: 1 },
    CAP = "#D6CDB9",
    INK = "#24262A",
    GREY = { up: "xt_win", per: 3, base: "xt_brick", bper: 3, edge: CAP },
    WARM = { up: "xt_win2", per: 3, base: "xt_brick", bper: 3, edge: CAP },
    BROWN = { up: "xt_brown", per: 3, base: "xt_brown", bper: 3, edge: "#CFC2AC" },
    leaf = i.M({ dith: 1, tree: 1 }),
    bark = i.M(),
    X = ["sh_x1", "sh_x2", "sh_x3", "sh_x4", "sh_x5", "sh_x6"];

  // ================ things that stand here
  // a plane tree so big that its crown meets the one across the street
  let plane3 = (x, z, k = 1.45) => {
      let a = add(crown, leaf, x, 0, z, x * 1.7 + z), t = add(trunk, bark, x, 0.02, z, x * 2.3);
      (a.scale.set(k, 1.25, k), t.scale.set(1.1, 1.25, 1.1));
      (cube("#6E6456", 1.2, 0.02, 1.2, x, 0.031, z, 0, { nc: 1 }), post(x, z, 0.44));
      (TREES.add(solid(x - 2.4 * k, x + 2.4 * k, z - 2.3 * k, z + 2.3 * k, 5.4, 9.3)), TREES.add(solid(x - 0.17, x + 0.17, z - 0.17, z + 0.17, 0, 5.5)));
    },
    // the black street lamp with a bar across it
    lantern4 = (x, z, r = 0) => {
      (add(mn(0.17, 0.2, 0.9, 8), flat(INK), x, 0.45, z), add(mn(0.06, 0.08, 3.4, 8), flat(INK), x, 2.5, z));
      on(x, z, r, () => (cube(INK, 1.3, 0.05, 0.05, 0, 3.75, 0), cube(INK, 0.1, 0.1, 0.1, 0.66, 3.75, 0), cube(INK, 0.1, 0.1, 0.1, -0.66, 3.75, 0)));
      add(mn(0.24, 0.14, 0.56, 6), flat("#FFE0A0", G), x, 4.5, z, 0, { nc: 1 });
      for (let k = 0; k < 6; k++) { let a = (k * PI) / 3; add(mn(0.022, 0.022, 0.6, 4), flat(INK), x + sin(a) * 0.2, 4.5, z + cos(a) * 0.2, 0, { rx: 0.17 * cos(a), rz: -0.17 * sin(a), nc: 1 }); }
      (add(mn(0.16, 0.14, 0.08, 6), flat(INK), x, 4.2, z), add(mn(0.06, 0.32, 0.22, 6), flat(INK), x, 4.89, z), add(mn(0.03, 0.05, 0.16, 6), flat(INK), x, 5.06, z));
      (post(x, z, 0.32), LAMPLIGHT.push([x, 2.6, z, 9, 1, 0.8, 0.5, 0.95]));
    },
    // a flat front with a gable, set in front of a house: hw half its width, y0 the eaves, y1 the top of the slope, a round cap above
    gable = (x, z, r, hw, y0, y1, id = "xt_brick") =>
      on(x, z, r, () => {
        let line = (g, up) => {
            let s = new THREE.Shape();
            (s.moveTo(-hw - g, 0), s.lineTo(hw + g, 0), s.lineTo(hw + g, y0 + up), s.lineTo(1.5 + g, y1 + up), s.lineTo(1.5 + g, y1 + 0.35 + up));
            s.absarc(0, y1 + 0.35 + up, 1.5 + g, 0, PI, !1);
            (s.lineTo(-1.5 - g, y1 + up), s.lineTo(-hw - g, y0 + up), s.closePath());
            return s;
          },
          f = new THREE.ShapeGeometry(line(0, 0), 8),
          u = f.attributes.uv;
        for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) / 3, u.getY(k) / 3);
        (add(f, mat(id), 0, 0, 0.42), add(new THREE.ExtrudeGeometry(line(0.16, 0.12), { depth: 0.36, bevelEnabled: !1, curveSegments: 8 }), flat(CAP), 0, 0, 0.02));
      }),
    // a stone arch across a way. w: the opening, h: up to where the arch begins, wide: the whole wall, top: its height
    arch = (x, z, r, w, h, wide, top, tip = 0) =>
      on(x, z, r, () => {
        let s = new THREE.Shape(), q = w / 2, rise = q * 0.42;
        (s.moveTo(-wide / 2, 0), s.lineTo(-q, 0), s.lineTo(-q, h));
        for (let k = 1; k <= 12; k++) s.lineTo(-q + (w * k) / 12, h + sin((k / 12) * PI) ** 0.7 * rise);
        (s.lineTo(q, 0), s.lineTo(wide / 2, 0), s.lineTo(wide / 2, top), s.lineTo(0, top + tip), s.lineTo(-wide / 2, top), s.closePath());
        add(new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: !1 }), flat("#B8AC96"), 0, 0, -0.35);
        for (let k of [-1, 1]) (cube(CAP, (wide - w) / 2 + 0.1, 0.24, 0.94, (k * (w + wide)) / 4, h - 0.1, 0), cube("#8E8472", (wide - w) / 2 + 0.08, 0.5, 0.9, (k * (w + wide)) / 4, 0.25, 0));
      }),
    // a table with two chairs under a wide black parasol with little lamps along its edge
    terrace = (x, z, c = INK) => {
      (cube("#3A3230", 1.1, 0.05, 0.8, x, 0.74, z), add(mn(0.03, 0.03, 0.72, 6), flat(INK), x, 0.36, z), add(mn(0.035, 0.035, 2.7, 6), flat("#4A4640"), x, 1.35, z));
      for (let s of [-1, 1]) (cube("#3E4246", 0.46, 0.05, 0.46, x + s * 0.95, 0.45, z), cube("#3E4246", 0.05, 0.46, 0.46, x + s * 1.17, 0.7, z), cube(INK, 0.4, 0.43, 0.05, x + s * 0.95, 0.22, z - 0.18), cube(INK, 0.4, 0.43, 0.05, x + s * 0.95, 0.22, z + 0.18));
      (cube("#F4F0E6", 0.2, 0.02, 0.28, x - 0.25, 0.775, z), cube("#E8B84A", 0.1, 0.14, 0.1, x + 0.3, 0.83, z + 0.1));
      (add(new THREE.ConeGeometry(2, 0.55, 4), flat(c), x, 2.92, z, PI / 4), solid(x - 1.4, x + 1.4, z - 1.4, z + 1.4, 2.65, 3.2));
      for (let k = 0; k < 4; k++) for (let s of [-0.8, 0.8]) { let e = k % 2 ? 1.38 : -1.38; cube("#FFD070", 0.1, 0.16, 0.1, x + (k < 2 ? s : e), 2.52, z + (k < 2 ? e : s), 0, { glow: 1, nc: 1 }); }
      (LAMPLIGHT.push([x, 2, z, 4, 1, 0.7, 0.36, 0.6]), block(x - 1.3, x + 1.3, z - 0.55, z + 0.55));
    },
    // small lamps on a wire between two points, hanging through in the middle
    wire = (x0, z0, x1, z1, y = 3.9) => {
      let n = round(Math.hypot(x1 - x0, z1 - z0) / 0.75);
      for (let k = 0; k <= n; k++) { let t = k / n; cube("#FFD070", 0.09, 0.13, 0.09, x0 + (x1 - x0) * t, y - sin(t * PI) * 0.5, z0 + (z1 - z0) * t, 0, { glow: 1, nc: 1 }); }
    },
    // a board that stands on the pavement, the same on both sides
    stand = (id, x, z, r, h = 1.2) => {
      on(x, z, r, () => { for (let s of [0, 1]) pic(id, (h * 2) / 3, h, 0, h / 2 + 0.06, s ? -0.07 : 0.07, s ? PI : 0); cube(INK, (h * 2) / 3 + 0.06, h + 0.06, 0.1, 0, h / 2 + 0.06, 0); });
      post(x, z, 0.5);
    },
    // a box with a name on it, hanging over the street
    hang = (id, x, z, r, y = 3.35) => on(x, z, r, () => { for (let s of [0, 1]) pic(id, 0.86, 0.86, 0.75, y, s ? -0.1 : 0.1, s ? PI : 0); (cube(INK, 0.92, 0.92, 0.16, 0.75, y, 0), cube(INK, 1.2, 0.05, 0.05, 0.6, y + 0.56, 0)); }),
    planter = (x0, x1, z0, z1, cols, h = 0.5) => {
      (cube("#5A5048", x1 - x0, h, z1 - z0, (x0 + x1) / 2, h / 2, (z0 + z1) / 2), block(x0 - 0.3, x1 + 0.3, z0 - 0.3, z1 + 0.3));
      // low green leaves, and small flowers on top of them in groups of one colour
      cube("#4E7A44", x1 - x0 - 0.12, 0.16, z1 - z0 - 0.12, (x0 + x1) / 2, h + 0.06, (z0 + z1) / 2);
      let n = 0;
      for (let x = x0 + 0.16; x < x1 - 0.08; x += 0.23) for (let z = z0 + 0.16; z < z1 - 0.08; z += 0.23) {
        let g = (n * 7) % 3 === 0, c = g ? "#5E8E4E" : cols[Math.floor(((z1 - z0 > x1 - x0 ? z : x) + 0.3 * sin(n * 5)) / 1.1) % cols.length];
        (cube(c, g ? 0.17 : 0.14, g ? 0.24 : 0.14, g ? 0.17 : 0.14, x + sin(n * 3) * 0.06, h + 0.2 + ((n * 5) % 4) * 0.045, z + cos(n * 4) * 0.06, n), n++);
      }
    },
    // iron balcony
    rail = (x, z, r, w, y) => on(x, z, r, () => { (cube(INK, w, 0.12, 0.95, 0, y, 0.48), cube(INK, w, 0.06, 0.06, 0, y + 0.95, 0.92)); for (let k = 0; k <= w / 0.22; k++) cube(INK, 0.03, 0.9, 0.03, -w / 2 + k * 0.22, y + 0.5, 0.92, 0, { nc: 1 }); for (let s of [-1, 1]) cube(INK, 0.06, 0.06, 0.9, (s * w) / 2, y + 0.95, 0.47); });

  // ================ the ground
  cube("#9A948A", 108, 1.6, 74, 148, -0.83, 128);
  (ground("cobble", 154, 158.4, 81, 100, 0.0214), ground("plaza", 132, 136, 84, 100, 0.0204));
  (ground("pave", 104, 188, 100, 103, 0.0202), ground("pave", 110, 176, 109, 112, 0.0202), ground("asphalt", 104, 188, 103, 109, 0.0142));
  (ground("cobble", 104, 110, 109, 134, 0.0204), ground("plaza", 138, 146, 112, 134, 0.0206), ground("prom", 104, 176, 134, 146, 0.0203));
  (ground("pave", 176, 178.6, 112, 146, 0.0204), ground("asphalt", 176, 188, 109, 112, 0.0143), ground("asphalt", 178.6, 185.4, 112, 146, 0.0144), ground("pave", 185.4, 188, 109, 146, 0.0205));
  (cube("#C8C2B6", 84, 0.07, 0.14, 146, 0.035, 103.05), cube("#C8C2B6", 66, 0.07, 0.14, 143, 0.035, 108.95), cube("#C8C2B6", 0.14, 0.07, 34, 178.55, 0.035, 129), cube("#C8C2B6", 0.14, 0.07, 37, 185.45, 0.035, 127.5));
  (zebra(0, 171, 101.2, 110.8), zebra(1, 114.6, 176.8, 187.2));
  (open(154.4, 158, 80, 101), open(132.4, 135.6, 83, 101), open(104.4, 187.6, 100.4, 111.6), open(104.4, 109.6, 111, 135), open(138.9, 145.1, 111, 135), open(104.4, 176.5, 134.4, 145.6), open(176.4, 187.6, 111, 145.6));

  // ================ the two ways in from the square
  big(136.2, 153.8, 87, 100, { ...GREY, n: 2, s: { list: ["sh_x4", "sh_hcafe", "sh_books", "sh_x2"] }, w: { list: ["sh_flower", "sh_x3"], wide: 4 }, e: { list: ["sh_x1", "sh_photo"], wide: 4 } });
  big(158.6, 170, 81.6, 100, { ...WARM, n: 2, s: { list: ["sh_x3", "sh_vinyl"] }, w: { list: ["sh_tearoom", "sh_x6", "sh_dress", "sh_x2"], wide: 4 } });
  (arch(156.2, 90, 0, 3.7, 3, 4.4, 5.2, 0.7), solid(154, 158.4, 89.6, 90.4, 4.4, 6), pole(153.5, 101.2, 0, "sign_madang", 1.5));
  for (let z of [84.6]) for (let k = -1; k < 2; k++) lamp(156.2 + k * 1.2, 3.4, z);
  for (let z of [87, 91, 95]) wire(132, z, 136, z, 4.2);

  // ================ Madang Road: the north side
  big(97, 104, 91.6, 111.8, { ...GREY, n: 2, e: { list: ["sh_x2", "sh_hbag", "sh_x1", "sh_books"], wide: 4.4 } });
  big(104.2, 118, 91.6, 100, { ...WARM, n: 2, s: { list: ["sh_x6", "sh_hcoat", "sh_x1"] } });
  big(118.2, 131.8, 91.6, 100, { ...GREY, n: 2, s: { list: ["sh_perfume", "sh_x5", "sh_hglass"] } , e: { list: ["sh_x4", "sh_hcafe"], wide: 4 } });
  big(170.2, 188, 91.6, 100, { ...GREY, n: 2, s: { list: ["sh_hcake", "sh_x1", "sh_hshoe", "sh_x4"] } });
  for (let [x, w] of [[111, 4], [125, 5], [145, 5], [164.4, 4], [180, 5]]) rail(x, 100, 0, w, 3.35);
  // gables that look over the street
  (gable(111, 100, 0, 3.4, 9.5, 11.4, "xt_brick"), gable(180, 100, 0, 3.6, 9.5, 11.6, "xt_brick"));
  for (let x of [111, 180]) (pic("xt_win2", 3, 3, x, 7.8, 100.5, 0, {}), pic("xt_win", 3, 3, x, 4.9, 100.5, 0, {}), pic(x < 150 ? "sh_hcoat" : "sh_x1", 4, 3, x, 1.5, 100.5));

  // ================ the gabled house: a balcony on two columns over the red door, a round red sign, flats behind it
  {
    big(146.4, 162, 112, 123, { ...WARM, n: 2, w: 0 });
    gable(156.2, 112, PI, 5.4, 8.4, 11.6);
    let f = 111.5;
    (add(new THREE.CircleGeometry(0.85, 24), mat("sign_xround", G), 156.2, 10.2, f, PI, { nc: 1 }), pic("xt_win", 2.2, 2.2, 156.2, 8.1, f, PI, {}), pic("sh_xred", 3, 3.6, 156.2, 1.8, f, PI));
    (pic("sh_x1", 3, 2.6, 152.6, 1.35, f, PI), pic("sh_x4", 3, 2.6, 159.8, 1.35, f, PI), pic("xt_win2", 2.7, 2.7, 152.7, 5.7, f, PI, {}), pic("xt_win2", 2.7, 2.7, 159.7, 5.7, f, PI, {}), pic("sh_hcafe", 4, 3, 148.6, 1.5, 111.95, PI));
    // the balcony: a stone slab with lights under it, turned white posts, two columns and a little tiled roof
    let y = 3.95, z = f - 0.75;
    (cube(CAP, 4.6, 0.34, 1.6, 156.2, y, z), cube("#B8AE9A", 4.2, 0.2, 1.3, 156.2, y - 0.26, z), cube(CAP, 4.6, 0.12, 0.2, 156.2, y + 1.06, z - 0.68));
    for (let k = 0; k < 9; k++) cube("#FFE0A0", 0.12, 0.07, 0.5, 154.6 + k * 0.4, y - 0.39, z, 0.4, { glow: 1, nc: 1 });
    for (let k = 0; k < 15; k++) (add(mn(0.05, 0.08, 0.42, 6), flat("#F2EEE4"), 154.15 + k * 0.293, y + 0.4, z - 0.68), add(mn(0.09, 0.05, 0.42, 6), flat("#F2EEE4"), 154.15 + k * 0.293, y + 0.8, z - 0.68));
    for (let s of [-1, 1]) (add(mn(0.14, 0.17, 2.9, 10), flat("#E8E2D4"), 156.2 + s * 2.05, y + 1.6, z - 0.62), cube(CAP, 0.44, 0.16, 0.44, 156.2 + s * 2.05, y + 3.06, z - 0.62), cube(CAP, 0.1, 0.12, 1.3, 156.2 + s * 2.2, y + 1.06, z));
    (pic("sh_door", 1.6, 2.7, 156.2, y + 1.5, f - 0.04, PI, {}), cube(INK, 5, 0.16, 1.9, 156.2, y + 3.2, z), lamp(156.2, y + 2.6, z));
    (add(i.box("tile", 5.3, 0.1, 2.1), mat("tile"), 156.2, y + 3.72, z - 0.05, PI, { rx: 0.45 }), cube("#4A4E54", 5.4, 0.12, 0.14, 156.2, y + 4.2, f - 0.02));
    (solid(153.8, 158.6, 109.9, 112, 3.6, 7.8), solid(150.6, 161.8, 111.4, 112, 0, 11.6));
    (block(150.4, 162, 110.95, 112.2), pic("sign_xbig", 6, 3, 169, 5.8, 111.8, PI), cube("#7E8286", 6.1, 3.1, 0.12, 169, 5.8, 111.9));
    big(162.2, 176, 112, 123, { ...GREY, n: 2, n_: { list: ["sh_hshoe", "sh_x6", "sh_hcoat"] }, e: { list: ["sh_x5", "sh_books"], wide: 4.4 } });
  }
  // the west block, and what looks into the arcade and at the cafe lane
  big(110, 124, 112, 123, { ...GREY, n: 2, n_: { list: ["sh_x3", "sh_hcafe", "sh_dress"] }, w: { list: ["sh_tearoom", "sh_x2"], wide: 4.4 } });
  big(124.2, 137.8, 112, 123, { ...WARM, n: 2, n_: { list: ["sh_x1", "sh_hglass", "sh_x5"] } });
  big(110, 123.6, 123.2, 134, { ...BROWN, n: 2, s: 0, w: { list: ["sh_books", "sh_hcafe"], wide: 4.4 } });
  big(123.8, 137.8, 123.2, 134, { ...BROWN, n: 1, s: { list: ["sh_x6", "sh_hcafe", "sh_x5"] } });
  big(146.2, 161, 123.2, 134, { ...BROWN, n: 1, s: { list: ["sh_x6", "sh_hcake", "sh_tearoom"] } });
  big(161.2, 176, 123.2, 134, { ...GREY, n: 2, s: { list: ["sh_hcafe", "sh_x6", "sh_flower"] }, e: { list: ["sh_x4", "sh_hcafe"], wide: 4.4 } });
  for (let [x, w] of [[117, 5], [131, 4], [169, 5]]) rail(x, 112, PI, w, 3.35);

  // ================ the arcade under the glass roof
  {
    let a = 138, c = 146, z0 = 112, z1 = 134, H = 4.5, T = 6.6, m = (a + c) / 2, run = z1 - z0, len = Math.hypot(4, T - H), tilt = Math.atan2(T - H, 4);
    // the shops along both walls: black folding doors that stand open into the way, a stone band above
    for (let k = 0; k < 5; k++) {
      let z = z0 + 2.9 + k * 4.05;
      (pic(X[k % 6], 4, 3.2, a + 0.06, 1.6, z, W), pic(X[(k + 3) % 6], 4, 3.2, c - 0.06, 1.6, z, -W));
      for (let s of [-1, 1]) for (let e of [-1.96, 1.96]) {
        let x = m + s * 3.66;
        (cube(INK, 0.6, 2.5, 0.07, x, 1.3, z + e, 0));
        for (let q = 0; q < 3; q++) for (let o of [-1, 1]) cube("#F0C684", 0.44, 0.62, 0.02, x, 0.62 + q * 0.72, z + e + o * 0.045, 0, { nc: 1 });
      }
      (hang("sign_x" + ((k % 6) + 1), a + 0.05, z + 1.1, 0), hang("sign_x" + (((k + 3) % 6) + 1), c - 0.05, z - 1.1, PI));
    }
    for (let x of [a + 0.12, c - 0.12]) (cube(CAP, 0.24, 0.5, run - 0.8, x, 3.55, (z0 + z1) / 2), cube("#8C9196", 0.16, 0.8, run - 0.8, x, 4.15, (z0 + z1) / 2));
    // the roof: two slopes of glass on dark steel
    for (let s of [-1, 1]) {
      let g = plane("xt_glass", run - 0.7, len, { k: 0.5 });
      add(g, mat("xt_glass", { ...G, two: 1 }), m + s * 2, (H + T) / 2 + 0.12, (z0 + z1) / 2, s * W, { rx: -W + tilt, nc: 1 });
      for (let q of [0.25, 0.5, 0.75]) cube("#3E4A54", 0.09, 0.1, run - 0.8, m + s * 4 * (1 - q), H + (T - H) * q, (z0 + z1) / 2);
    }
    for (let k = 0; k <= 9; k++) {
      let z = z0 + 0.6 + (k * (run - 1.2)) / 9;
      for (let s of [-1, 1]) add(new THREE.BoxGeometry(len, 0.16, 0.12), flat("#3E4A54"), m + s * 2, (H + T) / 2, z, 0, { rz: -s * tilt });
    }
    cube("#3E4A54", 0.16, 0.18, run - 0.8, m, T, (z0 + z1) / 2);
    for (let z of [115.5, 119.5, 123, 126.5, 130.5]) (cube(INK, 0.03, 0.9, 0.03, m, T - 0.5, z, 0, { nc: 1 }), add(mn(0.08, 0.34, 0.16, 10), flat("#E8E4DA"), m, T - 1, z), add(mn(0.2, 0.2, 0.06, 8), flat("#FFF4D8", G), m, T - 1.1, z, 0, { nc: 1 }));
    solid(a, c, z0, z1, 6.9, 7.2);
    // both ends: a stone arch as wide as the way
    for (let z of [z0 + 0.3, z1 - 0.3]) (arch(m, z, 0, 6, 3.3, 8.3, 5.2, 1.9), solid(a, a + 1, z - 0.35, z + 0.35, 0, 6), solid(c - 1, c, z - 0.35, z + 0.35, 0, 6));
    for (let z of [z0, z1 - 1]) (block(a, a + 1.3, z - 0.3, z + 1.3), block(c - 1.3, c, z - 0.3, z + 1.3));
    (pic("sign_xarc", 3, 0.75, m, 5.35, z0 - 0.12, PI), pic("sign_xarc", 3, 0.75, m, 5.35, z1 + 0.12), cube(INK, 3.1, 0.85, 0.1, m, 5.35, z0 - 0.06), cube(INK, 3.1, 0.85, 0.1, m, 5.35, z1 + 0.06));
    // the red cart, the yellow ice cream bike box, an arch of blue flowers
    cart(144, 126.2, "#A81E2C"); cart(139.9, 118, "#F2D21E");
    for (let k = 0; k < 46; k++) { let t = (k / 45) * PI; for (let q = 0; q < 2; q++) cube(["#5E9AE0", "#8EBCF0", "#EAF2FC", "#3E78C8"][(k * 3 + q) % 4], 0.3, 0.3, 0.3, m - cos(t) * 2.55 + sin(k * 5) * 0.1, 0.4 + sin(t) * 3 + sin(k * 3) * 0.08, z1 - 1.4 + (q - 0.5) * 0.3, k); }
  }
  function cart(x, z, c) {
    on(x, z, W, () => {
      (cube(c, 1.5, 0.85, 0.8, 0, 0.75, 0), cube("#F4EDE0", 1.6, 0.07, 0.9, 0, 1.2, 0), cube("#F4EDE0", 1, 0.3, 0.02, 0, 0.8, 0.42, 0, { nc: 1 }));
      for (let s of [-1, 1]) (cube(INK, 0.05, 1.2, 0.05, s * 0.68, 1.8, -0.34), cube(INK, 0.05, 1.2, 0.05, s * 0.68, 1.8, 0.34), add(mn(0.3, 0.3, 0.07, 12), flat(INK), s * 0.5, 0.31, 0.45, 0, { rx: W }), add(mn(0.3, 0.3, 0.07, 12), flat(INK), s * 0.5, 0.31, -0.45, 0, { rx: W }));
      add(new THREE.ConeGeometry(1.15, 0.5, 4), flat(c), 0, 2.6, 0, PI / 4).scale.set(1.25, 1, 0.8);
      for (let k = 0; k < 7; k++) cube(["#F4C6D0", "#F6E6A0", "#B8DCC0", "#8E5A3A"][k % 4], 0.13, 0.24, 0.13, -0.54 + k * 0.18, 1.35, 0.1 * (k % 2), 0);
    });
    (block(x - 0.7, x + 0.7, z - 1, z + 1), solid(x - 0.6, x + 0.6, z - 0.9, z + 0.9, 0, 2.9));
  }

  // ================ the cafe lane
  // the red waves, a sculpture as high as the house behind it
  {
    let wave = (x, z, w, h, k) => {
      let s = new THREE.Shape(), p = [];
      for (let q = 0; q <= 14; q++) p.push([-w / 2 - 0.25 * sin(q * 0.9 + k), (h * q) / 14]);
      for (let q = 0; q <= 10; q++) p.push([(-w / 2) * cos((q / 10) * PI), h + sin((q / 10) * PI) * w * 0.55]);
      for (let q = 14; q >= 0; q--) p.push([w / 2 + 0.25 * sin(q * 0.8 + k), (h * q) / 14]);
      (s.moveTo(...p[0]), p.slice(1).forEach((v) => s.lineTo(...v)), s.closePath());
      let g = new THREE.ShapeGeometry(s), u = g.attributes.uv;
      for (let q = 0; q < u.count; q++) u.setXY(q, u.getX(q) / 3 + k * 0.3, u.getY(q) / 3);
      (add(g, mat("xt_swirl", G), x, 0.4, z + 0.32), add(new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: !1 }), flat("#A81E34"), x, 0.4, z));
    };
    (wave(113.4, 134.3, 2.2, 4.6, 0), wave(115.7, 134.75, 2.4, 6, 1), wave(118.1, 134.3, 2.2, 5.2, 2.2), wave(120.2, 134.75, 1.9, 3.8, 3));
    (planter(112, 121.4, 135.5, 136.3, ["#9A7AC4", "#B89AD8", "#7E5EA8", "#5E8E4E"], 0.55), solid(112, 121.4, 134, 136.3, 0, 6), block(111.8, 121.6, 134, 136.4));
  }
  big(97, 104, 112, 146, { ...BROWN, n: 2, e: { list: ["sh_x4", "sh_flower", "sh_x6", "sh_hcafe", "sh_books", "sh_x3", "sh_x1"], wide: 4.4 } });
  big(97, 113, 146, 153, { ...GREY, n: 2, n_: { list: ["sh_x5", "sh_tearoom"], wide: 4 } });
  big(113.2, 130, 146, 153, { ...BROWN, n: 2, n_: { list: ["sh_x6", "sh_hcafe", "sh_x4", "sh_books"] } });
  big(130.2, 147, 146, 153, { ...WARM, n: 2, n_: { list: ["sh_hcake", "sh_x6", "sh_x2", "sh_hcafe"] } });
  big(147.2, 162, 146, 153, { ...BROWN, n: 1, n_: { list: ["sh_x6", "sh_x1", "sh_hcafe"] } });
  big(162.2, 188, 146, 153, { ...GREY, n: 2, n_: { list: ["sh_flower", "sh_hcafe", "sh_x4", "sh_hbag", "sh_hcoat", "sh_x3"] } });
  gable(138.6, 146, PI, 4.2, 9, 11);
  (pic("xt_win2", 3, 3, 138.6, 7.6, 145.5, PI, {}), pic("xt_win", 3, 3, 138.6, 4.7, 145.5, PI, {}), pic("sh_x6", 4, 3, 138.6, 1.5, 145.5, PI), block(134, 143.2, 145, 146.2));
  // striped awnings over the cafes
  for (let [x, z, s] of [[126, 134, 1], [152, 134, 1], [166, 134, 1], [121, 146, -1], [153, 146, -1]]) (add(plane("awning", 6, 1.5), mat("awning", { ...G, two: 1 }), x, 3.3, z + s * 0.72, s > 0 ? 0 : PI, { rx: -1.2 }), 0);
  for (let [x, z, c] of [[125, 136.6], [129.4, 136.6], [133.6, 136.6], [150, 136.6], [154.4, 136.6], [164, 136.6], [168.4, 136.6], [118, 143.6, "#2E5A6A"], [122.6, 143.6, "#2E5A6A"], [150.6, 143.6, "#8E8A80"], [155.2, 143.6, "#8E8A80"], [165, 143.6]]) terrace(x, z, c);
  for (let x of [108.6, 115, 127.4, 135.6, 148.4, 158.6, 172]) plane3(x, x % 2 > 1 ? 138.5 : 141.9, 1.2);
  for (let [x, z, q, y] of [[108.6, 141.9, 115, 138.5], [115, 141.9, 127.4, 138.5], [127.4, 141.9, 135.6, 138.5], [135.6, 141.9, 148.4, 138.5], [148.4, 141.9, 158.6, 138.5], [158.6, 141.9, 172, 138.5]]) wire(x, z, q, y, 4.3);
  for (let [x, z] of [[112, 142.2], [131.4, 142.2], [144.6, 142], [161.6, 138.2], [175, 144]]) lantern4(x, z);
  (stand("sign_xmenu", 146.9, 139, 0.4), stand("sign_xlist", 131.6, 138.6, -0.3, 1.5), stand("sign_xice", 147.4, 110.4, PI + 0.2, 1.5), stand("sign_xmenu", 171.4, 139, -0.3));
  for (let [x0, x1, z0, z1] of [[158.4, 161.2, 144.2, 145], [140.6, 143.4, 143.6, 144.4]]) planter(x0, x1, z0, z1, ["#5E8E4E", "#7EAE5A", "#4E7A44", "#E86A8A"]);

  // ================ along Madang Road
  for (let x of [108, 114.4, 121, 127.6, 140, 147, 162.6, 169.2]) plane3(x, 102);
  for (let x of [112.4, 119, 125.6, 132.2, 149, 165.8, 172.4]) plane3(x, 110);
  for (let [x, z] of [[117.6, 101.2], [130.6, 101.2], [150.6, 101.2], [166, 101.2], [122.4, 110.9], [136.4, 110.4], [147.4, 109.6], [164, 110.6]]) lantern4(x, z);
  for (let [x, z, r] of [[124.4, 101, 0], [143.6, 101, 0], [115.6, 111.1, PI], [129, 111.1, PI]]) bench(x, z, r);
  for (let [x, z] of [[106.2, 101], [134.9, 111.2], [137.2, 111.2], [174.4, 101], [153.4, 110.4], [159, 110.4]]) flowers(x, z, ["#F4F0EC", "#5E9AE0", "#F6D266"]);
  (add(mn(0.14, 0.18, 0.7, 8), flat("#F2C21E"), 133.9, 0.35, 109.6), add(mn(0.1, 0.16, 0.16, 8), flat("#F2C21E"), 133.9, 0.78, 109.6), cube("#F2C21E", 0.5, 0.13, 0.13, 133.9, 0.5, 109.6), post(133.9, 109.6, 0.4)); // the yellow hydrant
  (pole(110.6, 111.2, 0, "sign_madang", 1.5), pole(174.6, 111.2, 0, "sign_madang", 1.5));
  (rack(120, 107.9, 0, "bbyb"), rack(150.4, 107.9, 0, "yby"), scooter(105.2, 114, "#4A8A9A"));

  // ================ the lane in the west
  for (let z of [116, 121, 126, 131]) for (let k = -1; k < 2; k++) lamp(107 + k * 1.6, 3.7, z);
  (smallTree(108.8, 118.6, 1), smallTree(105.2, 128.4, 2), bench(105, 122.6, W));

  // ================ the corner street: flowers in the middle of the road, bikes, tall flats
  big(188, 196, 91.6, 110, { ...BROWN, n: 2, w: { list: ["sh_books", "sh_x4"], wide: 4.2 } });
  big(188, 196, 110.2, 128, { ...WARM, n: 3, w: { list: ["sh_hcoat", "sh_x3", "sh_hcafe", "sh_htoy"], wide: 4.2 } });
  big(188, 196, 128.2, 153, { ...GREY, n: 2, w: { list: ["sh_hcake", "sh_flower", "sh_x2", "sh_hglass"], wide: 4.2 } });
  (planter(181.4, 182.8, 120, 127, ["#C8283A", "#E8506E", "#5E9AE0", "#F6D266", "#5E8E4E"], 0.36), planter(181.4, 182.8, 131, 138, ["#5E9AE0", "#8EBCF0", "#5E8E4E", "#C8283A"], 0.36));
  for (let z of [123.5, 134.5]) cube("#F2C21E", 1.6, 0.14, 7.2, 182.1, 0.07, z);
  for (let z of [120, 127, 134, 141]) plane3(186.7, z, 1.1);
  for (let z of [118.6, 126, 141]) plane3(177.2, z, 1.1);
  (lantern4(177.4, 122.4, W), lantern4(186.8, 130.5, W), rack(177.4, 131.4, W, "bbyb"), rack(177.4, 136, W, "yby"), bench(187.2, 116.6, -W));
  (add(carOf("car", "#E8ECEE"), i.M(), 184.3, 0, 142.4, 0), block(183.2, 185.4, 140.3, 144.5));
  // the traffic lights at the zebra
  for (let [x, z, s] of [[178, 112.9, 1], [186.2, 116.4, -1]]) (add(mn(0.08, 0.12, 3.6, 8), flat(INK), x, 1.8, z), cube(INK, 0.36, 1, 0.3, x, 3.2, z - s * 0.24), cube("#3AE88A", 0.2, 0.2, 0.02, x, 2.92, z - s * 0.4, 0, { glow: 1, nc: 1 }), cube("#5A2226", 0.2, 0.2, 0.02, x, 3.48, z - s * 0.4, 0, { nc: 1 }), post(x, z, 0.32));

  // ================ tall flats behind it all
  for (let [x0, x1, z0, z1, n, id] of [[151, 165, 153.4, 162, 13, "xt_flats"], [120, 134, 153.4, 162, 11, "xt_flats2"], [174, 187, 153.4, 162, 15, "xt_flats"], [186, 198, 82, 91, 14, "xt_flats2"]]) big(x0, x1, z0, z1, { up: id, per: 4, n, fh: 3, gh: 4, base: "xt_brick", bper: 3, edge: "#EAD6B8", r: id === "xt_flats2" ? [2.5, 2.5, 2.5, 2.5] : [0, 0, 0, 0] });
}

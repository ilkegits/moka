// Lujiazui, the skyscraper streets behind the river: Century Avenue from one avenue of Pudong to the other, towers on both sides of it
// that stand on open squares, so one can walk under and between them; a garden with planks, a glass house and two towers that lean apart.
// x -78 to 84, z 168 to 218.
function lujiazui(i, tools, sh, my) {
  let { on, ground, solid, block, post, open } = tools,
    { add, plane, mat, flat, lamp } = i,
    { L: rnd, mn, skin, ring, shape, ledge, lid } = sh,
    { cube, bigTree, smallTree, bench, pole, flowers, rack, scooter } = my,
    { zebra, light, street } = my.ring,
    { big, shops, pic } = bigHouses(i, tools, sh, my),
    { PI, sin, cos, max, min, round, hypot } = Math,
    W = PI / 2,
    G = { glow: 1 },
    A0 = 184, // Century Avenue, from A0 to A1
    A1 = 198,
    BACK = 217.6,
    // a hall of glass on the ground, a tower on top. tiers: [how high, how much it gets smaller on each side]
    tower = (x0, x1, z0, z1, id, tiers, o = {}) => {
      let cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, r = o.r || [0, 0, 0, 0];
      on(cx, cz, 0, () => {
        let p = shape(x0 - cx, x1 - cx, z0 - cz, z1 - cz, r), y = 5, s = 0;
        (skin(ring(p), 0, 5, "front_lobby", 4, 1, G), ledge(p, 5, 0.5, 0.35, o.edge || "#D8E0E6"));
        for (let [h, inn] of tiers) {
          s += inn;
          let q = shape(x0 - cx + s, x1 - cx - s, z0 - cz + s, z1 - cz - s, r.map((v) => max(0, v - s)));
          (skin(ring(q), y, y + h, id, 4, round(h / 4), G), (y += h), ledge(q, y, 0.4, 0.2, o.edge || "#D8E0E6"));
        }
        o.top && o.top(y);
      });
      (solid(x0, x1, z0, z1, 0, 30), underHouse(shape(x0, x1, z0, z1, (o.r || [0, 0, 0, 0]))));
      // a way in on the sides one walks along
      for (let side of o.doors || "ns") {
        let ns = side === "n" || side === "s", f = { n: z0, s: z1, w: x0, e: x1 }[side], k = side === "n" || side === "w" ? -1 : 1, a = { n: PI, s: 0, w: -W, e: W }[side];
        ns ? (pic("front_revolve", 4, 4.7, cx, 2.35, f + k * 0.06, a), cube("#39424C", 5.4, 0.2, 1.9, cx, 4.75, f + k * 0.95), cube("#FFF4D8", 5, 0.05, 1.6, cx, 4.62, f + k * 0.95, 0, { glow: 1 }))
           : (pic("front_revolve", 4, 4.7, f + k * 0.06, 2.35, cz, a), cube("#39424C", 1.9, 0.2, 5.4, f + k * 0.95, 4.75, cz), cube("#FFF4D8", 1.6, 0.05, 5, f + k * 0.95, 4.62, cz, 0, { glow: 1 }));
      }
    },
    // round and slim, bent to one side the higher it gets
    bent = (x, z, r, h, id, lean, squash = 1) => {
      let n = 14, line = (k) => Array.from({ length: 16 }, (_, e) => { let t = -e * PI / 8, q = r * (1 - 0.35 * (k / n) ** 2); return [cos(t) * q + lean * (k / n) ** 2, sin(t) * q * squash]; });
      on(x, z, 0, () => {
        skin(ring(line(0)), 0, 5, "front_lobby", 4, 1, G);
        for (let k = 0; k < n; k++) {
          let a = ring(line(k)), b = ring(line(k + 1)), y0 = 5 + (h * k) / n, y1 = 5 + (h * (k + 1)) / n, pos = [], uv = [], w = round((2 * PI * r) / 4);
          for (let e = 1; e < a.length; e++) {
            let [p, q, s, t] = [a[e - 1], a[e], b[e], b[e - 1]], u = ((e - 1) / 16) * w, v = (e / 16) * w, f = h / n / 4;
            (pos.push(p[0], y0, p[1], q[0], y0, q[1], s[0], y1, s[1], p[0], y0, p[1], s[0], y1, s[1], t[0], y1, t[1]), uv.push(u, k * f, v, k * f, v, (k + 1) * f, u, k * f, v, (k + 1) * f, u, (k + 1) * f));
          }
          let g = new THREE.BufferGeometry();
          (g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)), g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)), g.computeVertexNormals(), add(g, mat(id, G), 0, 0, 0, 0, { nc: 1 }));
        }
        lid(line(n), 5 + h, "#D8E4EA");
      });
      (post(x, z, r + 0.45), solid(x - r * 0.7, x + r * 0.7, z - r * squash * 0.7, z + r * squash * 0.7, 0, 30));
    },
    hedge = (x0, x1, z0, z1, h = 1.1) => (cube("#3E7042", x1 - x0, h, z1 - z0, (x0 + x1) / 2, h / 2, (z0 + z1) / 2), cube("#5E9450", x1 - x0 - 0.1, 0.1, z1 - z0 - 0.1, (x0 + x1) / 2, h + 0.03, (z0 + z1) / 2), solid(x0, x1, z0, z1, 0, h), block(x0 - 0.3, x1 + 0.3, z0 - 0.3, z1 + 0.3));

  // ================ the ground: the two avenues go on to Century Avenue
  (ground("plaza", -62.4, -9.8, 168, A0, 0.0195), ground("plaza", 23.8, 62.4, 168, A0, 0.0195), ground("plaza", -9.8, 23.8, 177.7, A0, 0.0195), ground("plaza", -70, 70, A1, BACK, 0.0195));
  street(0, -62.4, 62.4, A0, A1, []);
  for (let [x0, x1] of [[-70, -62.4], [62.4, 70]]) (ground("asphalt", x0 + 1.6, x1 - 1.6, 167.9, A1 - 1.6, 0.0142), ground("pave", x0, x0 + 1.6, 168, A1, 0.0205), ground("pave", x1 - 1.6, x1, 168, x0 < 0 ? A0 + 0.05 : A0 + 0.05, 0.0205), ground("pave", x0 + 1.6, x1 - 1.6, A1 - 1.6, A1, 0.0204));
  // the corners: no kerb in the way of the cars
  (ground("asphalt", -64.2, -62.2, A0 + 1.6, A1 - 1.6, 0.0225), ground("asphalt", 62.2, 64.2, A0 + 1.6, A1 - 1.6, 0.0225));
  (open(-69.6, -62.8, 166, A1 + 0.1), open(62.8, 69.6, 166, A1 + 0.1), open(-63, 63, 166, A0 + 1), open(-69.6, 69.6, A0 - 0.6, BACK - 0.5));
  (zebra(1, 170.6, -70, -62.4), zebra(1, 170.6, 62.4, 70), zebra(1, 182, -70, -62.4), zebra(1, 182, 62.4, 70), zebra(0, 7.2, A0, A1), zebra(0, -40, A0, A1), zebra(0, 41, A0, A1));

  // ================ between South street and the avenue
  tower(-58, -44, 170.6, 181, "tw_fin", [[44, 0.4], [4, 1.4]], { r: [2, 2, 2, 2], doors: "nse" });
  bent(-34, 175.8, 5, 40, "tw_a", 0);
  tower(-26, -14.4, 170.4, 181.2, "tw_gold", [[28, 0.3], [8, 1.5], [4, 1.5]], { edge: "#EAD09A", doors: "nsw" });
  tower(28, 42, 170.4, 181.2, "tw_dark", [[36, 0.3], [12, 1.4], [8, 1.4]], { doors: "nsw", top: (y) => (cube("#8A98A4", 0.3, 12, 0.3, 0, y + 6, 0), cube("#FF4A3A", 0.5, 0.5, 0.5, 0, y + 12, 0, 0, { glow: 1 })) });
  tower(47.4, 59, 170.4, 181.2, "tw_band", [[24, 0.3], [4, 1]], { r: [3, 3, 3, 3], doors: "nsw" });

  // ================ behind the avenue
  tower(-61, -47, 201.4, 212.6, "tw_dark", [[52, 0.4], [8, 1.2]], { doors: "ne", r: [0, 0, 3, 0] });
  // two slim ones that lean apart, as over the garden in the photo
  (bent(-34, 207.8, 4.2, 60, "tw_fin", -5, 0.9), bent(-20, 207.8, 4.2, 54, "tw_fin", 5, 0.9));
  // the glass ball between two low wings
  {
    big(-9.4, 21.4, 206, 212.6, { up: "tw_band", n: 2, fh: 4, gh: 5, base: "front_lobby", bper: 4, edge: "#F4F2EE", glow: 1 });
    underHouse(shape(-9.4, 21.4, 206, 212.6, [0, 0, 0, 0]));
    (add(new THREE.SphereGeometry(7.4, 22, 14), flat("#5E9EC0", G), 6, 13.4, 209.6), pic("front_revolve", 4, 4.7, 6, 2.35, 205.92, PI), cube("#39424C", 7, 0.24, 2.4, 6, 4.9, 204.9));
    for (let k = 0; k < 8; k++) { let g = add(new THREE.TorusGeometry(7.44, 0.07, 4, 40), flat("#DCEAF2", G), 6, 13.4, 209.6, (k * PI) / 8, { nc: 1 }); g.receiveShadow = !1; }
    for (let k = -2; k < 3; k++) add(new THREE.TorusGeometry(Math.sqrt(7.44 ** 2 - (k * 2.4) ** 2), 0.07, 4, 40), flat("#DCEAF2", G), 6, 13.4 + k * 2.4, 209.6, 0, { nc: 1, rx: W });
  }
  tower(27, 41, 201.8, 212.8, "tw_fin", [[40, 0.4], [12, 1.2], [8, 1.4]], { r: [4, 4, 4, 4], doors: "nw" });
  tower(47, 60, 201.4, 212.6, "tw_gold", [[32, 0.4], [4, 1.2]], { edge: "#EAD09A", doors: "nw" });
  // what closes the ends: green in front of a glass wall, never an empty edge
  for (let [a, c] of [[-70, -23], [-23, 24], [24, 70]]) (hedge(a, c, BACK - 1.6, BACK - 0.6, 1.3), cube("#6E93A6", c - a, 3.4, 0.2, (a + c) / 2, 1.7, BACK - 0.3), cube("#D8E0E6", c - a, 0.14, 0.3, (a + c) / 2, 3.45, BACK - 0.3), solid(a, c, BACK - 0.5, BACK, 0, 3.5));
  // (a path runs along it behind the towers: no way between them just stops)
  for (let x of [-64, -45, -27, -12, 24, 44, 64]) smallTree(x, BACK - 2.3, x);
  // the houses along the two avenues look on to them
  for (let [z0, z1, id, n] of [[168.4, 181.6, "tw_band", 5], [181.8, 199, "tw_a", 8], [199.2, 217.6, "tw_c", 6]]) (big(-77, -70, z0, z1, { up: id, n, fh: 4, gh: 5, base: "front_lobby", bper: 4, edge: "#D8E0E6", glow: 1 }), z0 > 170 && big(70, 77, z0, z1, { up: id === "tw_a" ? "tw_fin" : "tw_dark", n: n + 1, fh: 4, gh: 5, base: "front_lobby", bper: 4, edge: "#D8E0E6", glow: 1 }));
  big(70, 77, 174.2, 181.6, { up: "tw_band", n: 4, fh: 4, gh: 5, base: "front_lobby", bper: 4, edge: "#D8E0E6", glow: 1 });

  // ================ the garden: planks between lawns, clipped pines, red hedges, a glass house with ivy
  {
    (ground("plank", 5.4, 9, 177.5, A0, 0.0262), ground("plank", -9.6, 23.6, 178.4, 180.4, 0.0258));
    for (let [x0, x1] of [[-9.6, 4.6], [9.8, 23.6]]) {
      (cube("#7EA05A", x1 - x0, 0.03, 2.4, (x0 + x1) / 2, 0.012, 182, 0, { nc: 1 }), cube("#D8D4CA", x1 - x0, 0.09, 0.16, (x0 + x1) / 2, 0.045, 180.7), cube("#D8D4CA", x1 - x0, 0.09, 0.16, (x0 + x1) / 2, 0.045, 183.3));
      (hedge(x0 + 0.6, x0 + 3.6, 182.4, 183, 0.6), cube("#B8443A", 2.8, 0.16, 0.5, x0 + 2.1, 0.68, 182.7));
    }
    // pines like clouds
    for (let [x, z] of [[-6, 181.6], [21.6, 181.6]]) {
      (cube("#6E5442", 0.22, 1.5, 0.22, x, 0.75, z, 0).rotation.z = 0.2);
      for (let [a, b, c, r] of [[-0.6, 1.7, 0, 0.75], [0.7, 2.2, 0.2, 0.65], [-0.1, 2.8, -0.1, 0.6]]) add(new THREE.IcosahedronGeometry(r, 1), flat("#3E6E46"), x + a, b, z + c).scale.y = 0.42;
      post(x, z, 0.35);
    }
    let x = 15.4, z = 181.6;
    (cube("#8EB4BE", 4.6, 2.5, 2.2, x, 1.25, z, 0, { glow: 1 }), cube("#2E3A40", 4.8, 0.14, 2.4, x, 2.55, z), pic("ivy", 1.6, 2.4, x - 1.5, 1.25, z - 1.13, PI, {}), pic("ivy", 1.4, 1.2, x + 1.5, 1.9, z - 1.13, PI, {}), pic("ivy", 2.2, 2.4, x - 2.33, 1.25, z, -W, {}), pic("ivy", 4, 1.2, x, 1.95, z + 1.13, 0, {}), pic("ivy", 4.7, 2.3, x, 2.64, z, 0, { rx: 0 }).rotation.set(-W, 0, 0));
    for (let k = 0; k < 6; k++) cube("#2E3A40", 0.07, 2.5, 0.07, x - 2.3 + k * 0.92, 1.25, z - 1.13);
    solid(x - 2.4, x + 2.4, z - 1.2, z + 1.2, 0, 2.8);
    block(x - 2.7, x + 2.7, z - 1.5, z + 1.5);
    (bench(1.6, 181.3, PI), bench(-2.4, 177.9, 0));
  }

  // ================ on the squares
  for (let [x, z] of [[-60.6, 175.6], [-41.2, 171.4], [-41.2, 182], [-11.8, 181], [-29, 182.4], [26, 171.2], [44.8, 171.2], [44.8, 182], [61, 176]]) smallTree(x, z, x);
  for (let x of [-57, -48, -31, -22, -13, 16, 25, 34, 50, 58]) (smallTree(x, 185, x), smallTree(x + 1.4, 200, x + 2));
  for (let [x, z] of [[-42.4, 206], [-27, 202.6], [24.4, 203], [44, 204], [-12, 203.4]]) (add(mn(1.2, 1.3, 0.5, 16), flat("#D8D4CA"), x, 0.25, z), add(new THREE.IcosahedronGeometry(1, 1), flat(x < 0 ? "#B8443A" : "#4E8E4E"), x, 0.75, z), post(x, z, 1.65), solid(x - 1, x + 1, z - 1, z + 1, 0, 1.6));
  // round steel art in front of the ball, as big squares have it
  (add(new THREE.TorusGeometry(1.5, 0.22, 8, 24), flat("#C4CED6"), -2.6, 1.9, 202.4, 0.5), cube("#8E969E", 1.6, 0.4, 1.2, -2.6, 0.2, 202.4), post(-2.6, 202.4, 1.25), solid(-3.6, -1.6, 201.9, 202.9, 0, 3.4));
  for (let [x, z, r] of [[-51, 200.6, 0], [-38, 184.7, PI], [13, 202.6, 0], [34, 201, 0], [53.4, 200.4, 0], [-44.4, 211, W], [24, 210, W], [43.8, 210, W]]) bench(x, z, r);
  for (let [x, z] of [[-42.6, 176.4], [-29.2, 171.6], [26, 176], [44.8, 176.6], [-45, 202.6], [44, 200.6], [23.6, 206.6], [-27, 212], [64, 207], [-64, 207]]) light(x, z);
  for (let [x, z, r, c] of [[-10.6, 199.2, 0, "byyb"], [21.6, 185, 0, "bbyb"], [-53.4, 169, 0, "yby"], [52, 169, 0, "byb"]]) rack(x, z, r, c);
  for (let [x, c] of [[-24, "#2E3A4A"], [-17.6, "#C8D0D8"], [18, "#26262C"], [30, "#C8504A"]]) (add(carOf("car", c), i.M(), x, 0, 187, -W), block(x - 2, x + 2, 185.9, 188.1));
  (pole(-60.9, 183, 0, "sign_century", 1.6), pole(60.9, 183, 0, "sign_century", 1.6), pole(10.2, 199.4, 0, "sign_lujiazui", 1.35), pole(10.2, 183.6, 0, "sign_century", 1.6), pole(-61.6, 199.2, 0, "sign_lujiazui", 1.35));

  // ================ the river promenade: planks along the water, a brown wooden handrail, lifebuoys
  (ground("plank", -63.8, 62, 108.7, 111.5, 0.0245));
  for (let [a, c] of [[-63.4, -48.9], [-43, 38.4], [41.6, 69.4]]) cube("#8A5A38", c - a, 0.07, 0.16, (a + c) / 2, 1.2, 108.5);
  for (let x of [-55, -34, -12, 14, 31, 52]) add(new THREE.TorusGeometry(0.27, 0.07, 6, 16), flat("#E8502E"), x, 0.7, 108.72);
}

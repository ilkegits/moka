// Yu Garden after photos: the red two-storey house on the water with its white ridges and a crane on top, a covered walk over the pond,
// pale rocks all around, the black dragon on the wall, the round moon door, plum trees in flower, tall bamboo, and ducks with their own house.
function garden(i, tools, sh, my) {
  let { on, ground, solid, block, post, open } = tools,
    { add, plane, mat, flat, vox, M } = i,
    { L: rnd, mn, swept, lantern } = sh,
    { cube, bigTree, bench } = my,
    { PI, sin, cos, abs, min, max } = Math,
    W = PI / 2,
    G = { glow: 1 },
    RED = "#9E2A22",
    pic = (id, w, h, x, y, z, r = 0, g = G) => add(plane(id, w, h, { fit: 1 }), mat(id, g), x, y, z, r, { nc: 1 }),
    rod = (a, b, r0, r1, c) => {
      let d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
        m = add(mn(r1, r0, d.length(), 6), flat(c), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    },
    stone = (k, r, x, y, z) => { let m = add(new THREE.IcosahedronGeometry(r, 0), flat(["#CFC8BA", "#B4ADA0", "#DDD6C8", "#A39C90"][k % 4]), x, y, z, k * 1.7, { rx: k }); m.scale.y = 1.15; };

  // ---- the house on the water: x -80.3, z 35.6. The ground floor stays open
  {
    let x = -80.3,
      z = 35.6,
      PALE = { edge: "#C8C6C0", tip: "#E4E2DC" };
    swept(x, z, 6.6, 7.2, 2.95, 1, 0.75, 1.2, 0, PALE);
    (cube(RED, 3.8, 2.6, 4.2, x, 5, z), cube("#EDE6D6", 4.5, 0.16, 4.9, x, 3.82, z));
    for (let [dx, dz, r, w] of [[0, 2.13, 0, 3.6], [0, -2.13, PI, 3.6], [1.93, 0, W, 4], [-1.93, 0, -W, 4]]) (pic("yu_win", w, 1.5, x + dx, 5.3, z + dz, r), pic("bz_fret", w, 0.3, x + dx * 1.16, 6.05, z + dz * 1.14, r, { cut: 1, two: 1 }));
    // the balcony with its red fretwork
    for (let [dx, dz, r, w] of [[0, 2.42, 0, 4.4], [0, -2.42, PI, 4.4], [2.22, 0, W, 4.8], [-2.22, 0, -W, 4.8]]) (add(plane("yu_rail", w, 0.62, { fit: 1 }), mat("yu_rail", { ...G, cut: 1, two: 1 }), x + dx, 4.2, z + dz, r, { nc: 1 }), on(x + dx, z + dz, r, () => cube(RED, w, 0.08, 0.1, 0, 4.54, 0)));
    for (let a of [-1, 0, 1]) for (let b of [-1, 1]) (cube("#7E1E1A", 0.17, 2.5, 0.17, x + a * 2.1, 5.05, z + b * 2.36), a && cube("#7E1E1A", 0.17, 2.5, 0.17, x + a * 2.1, 5.05, z + b * 0.8));
    swept(x, z, 6, 6.6, 6.2, 1.7, 1.35, 1.6, 0, PALE);
    // the ridge: a pale openwork wall with a dragon fish at both ends, and the crane in the middle
    (cube("#D6D4CE", 0.2, 0.55, 2.4, x, 8.05, z), cube("#D6D4CE", 1.9, 0.45, 0.2, x, 8, z));
    for (let s of [-1, 1]) for (let k = 0; k < 5; k++) cube("#C8C6C0", 0.2, 0.24, 0.3 - k * 0.04, x, 8.2 + k * 0.2, z + s * (1.25 + sin(k * 0.9) * 0.2));
    (add(mn(0.12, 0.26, 0.7, 8), flat("#C8C6C0"), x, 8.6, z), add(mn(0.2, 0.12, 0.12, 8), flat("#E4E2DC"), x, 8.98, z));
    (rod([x, 9, z], [x, 9.4, z + 0.05], 0.03, 0.03, "#B4B2AC"), rod([x, 9.5, z - 0.35], [x, 9.6, z + 0.2], 0.05, 0.17, "#E4E2DC"), rod([x, 9.6, z + 0.18], [x, 10.05, z + 0.34], 0.07, 0.04, "#E4E2DC"), rod([x, 10.05, z + 0.32], [x, 10.02, z + 0.62], 0.05, 0.015, "#8E8A84"));
    // fretwork under the eaves, lanterns, red corner posts down in the water
    for (let q of [-2.55, 2.55]) add(plane("bz_fret", 4.4, 0.4, { fit: 1 }), mat("bz_fret", { cut: 1, two: 1 }), x, 2.38, z + q);
    for (let q of [-2.25, 2.25]) add(plane("bz_fret", 5, 0.4, { fit: 1 }), mat("bz_fret", { cut: 1, two: 1 }), x + q, 2.38, z, W);
    for (let a of [-1, 1]) for (let b of [-1, 1]) lantern(x + a * 2.5, 2.3, z + b * 2.85, 0.24);
    for (let k = 0; k < 26; k++) { let a = (k / 26) * 2 * PI, dx = sin(a) * 3.7, dz = cos(a) * 4; abs(dx) > 2.6 && abs(dz) < 2.9 ? 0 : abs(dx) < 1.3 && dz > 0 ? 0 : stone(k, 0.4 + rnd(k, 4, 2) * 0.3, x + dx, 0, z + dz); }
    solid(-83.6, -77, 32, 39.2, 2.7, 9);
  }

  // ---- the covered walk: from the house over the water to the south bank
  {
    let x = -80.3,
      z0 = 38.7,
      z1 = 45.3,
      m = (z0 + z1) / 2,
      l = z1 - z0;
    (cube("#A8A294", 2.3, 0.14, l, x, 0.04, m, 0, { nc: 1 }), cube("#8E887C", 2.4, 0.3, l, x, -0.14, m), open(x - 0.75, x + 0.75, 38, 46.2));
    for (let s of [-1, 1]) {
      for (let k = 0; k <= 4; k++) {
        let z = z0 + 0.1 + (k * (l - 0.2)) / 4;
        (add(mn(0.09, 0.09, 2.6, 8), flat("#7E2A22"), x + s * 1.02, 1.3, z), cube("#C8C2B4", 0.24, 0.72, 0.24, x + s * 1.02, 0.36, z), post(x + s * 1.02, z, 0.16));
        k < 4 && [0.28, 0.5, 0.72].forEach((q) => cube("#B8B2A4", 0.12, 0.34, 0.16, x + s * 1.02, 0.3, z + (q * (l - 0.2)) / 4));
      }
      (cube("#C8C2B4", 0.2, 0.12, l, x + s * 1.02, 0.56, m), cube("#C8C2B4", 0.2, 0.12, l, x + s * 1.02, 0.12, m), add(plane("bz_fret", l, 0.42, { fit: 1 }), mat("bz_fret", { cut: 1, two: 1 }), x + s * 1.02, 2.4, m, W));
      block(x + s * 1.06 - 0.12, x + s * 1.06 + 0.12, z0 + 0.7, z1);
      for (let k = 0; k < 7; k++) stone(k + s, 0.34 + rnd(k, s, 2) * 0.24, x + s * (1.45 + rnd(k, 2, s) * 0.2), -0.02, z0 + 1 + k * 0.72);
    }
    (swept(x, m + 0.35, l - 0.1, 3, 2.62, 0.85, 0.45, l - 1.6, W), solid(x - 1.5, x + 1.5, z0 + 0.6, z1 + 0.2, 2.45, 3.7));
    for (let k of [1, 2, 3]) lantern(x, 2.25, z0 + (k * l) / 4, 0.19);
  }

  // ---- rocks around the pond, some of them tall
  {
    let P = { x0: -88, x1: -71.6, z0: 29.6, z1: 44.4 },
      w = P.x1 - P.x0,
      d = P.z1 - P.z0,
      deck = [[-75.9, -71, 35.7, 38.3], [-75.9, -73.6, 32.7, 38], [-78, -73.6, 32.7, 35.2], [-86.7, -82.6, 35, 37.6], [-86.7, -84.3, 35, 40.8], [-89.4, -84.3, 38.3, 40.9], [-81.9, -78.7, 38, 46]];
    for (let k = 0; k < 96; k++) {
      let t = (k / 96) * 2 * (w + d),
        [x, z] = t < w ? [P.x0 + t, P.z0] : t < w + d ? [P.x1, P.z0 + t - w] : t < 2 * w + d ? [P.x1 - (t - w - d), P.z1] : [P.x0, P.z1 - (t - 2 * w - d)];
      if (deck.some((r) => x > r[0] && x < r[1] && z > r[2] && z < r[3])) continue;
      let r = 0.34 + rnd(k, 2, 9) * 0.3,
        inx = x === P.x0 ? 0.3 : x === P.x1 ? -0.3 : 0,
        inz = z === P.z0 ? 0.3 : z === P.z1 ? -0.3 : 0;
      (stone(k, r, x + inx * 0.4, 0.1, z + inz * 0.4), stone(k + 1, r * 0.8, x + inx + 0.2, -0.02, z + inz));
      rnd(k, 5, 5) > 0.72 && z < 44 && (stone(k + 2, r * 0.75, x + inx * 0.5, 0.62, z + inz * 0.5), stone(k + 3, r * 0.5, x + inx * 0.4 + 0.1, 1.08, z + inz * 0.4));
      rnd(k, 7, 1) > 0.6 && [0, 1, 2, 3, 4].forEach((q) => cube(["#4E7A3C", "#5E8E44"][q % 2], 0.05, 0.42, 0.05, x - inx + sin(q * 1.3) * 0.12, 0.2, z - inz + cos(q * 1.3) * 0.12, 0, { rz: -sin(q * 1.3) * 0.45, rx: cos(q * 1.3) * 0.45 }));
    }
  }

  // ---- windows of black fretwork in the white walls, and the moon door
  let win = (x, z, r, k) => on(x, z, r, () => { (cube("#2E2A28", 1.3, 1.02, 0.08, 0, 1.45, 0.01), pic("yu_lat" + (1 + (k % 3)), 1.2, 0.92, 0, 1.45, 0.07)); });
  [-91, -89, -86.7, -84.6, -78.2, -76, -73.8, -71.4, -68.6, -66.4].forEach((x, k) => win(x, 26.42, 0, k));
  [30.4, 32.4, 34.6, 41.4, 43.4, 45.6, 48].forEach((z, k) => win(-92.98, z, W, k));
  [-90.4, -88, -85.8, -83.6, -81.2, -79].forEach((x, k) => win(x, 49.98, PI, k));
  [41, 43.2, 45.4].forEach((z, k) => win(-64.02, z, -W, k));
  on(-81.4, 26.42, 0, () => {
    (pic("yu_moon", 2.6, 2.6, 0, 1.38, 0.09), cube("#5E6264", 0.9, 0.12, 0.16, 0, 2.56, 0.05));
    for (let k = 0; k < 20; k++) { let a = -0.72 * PI + (k / 19) * 1.44 * PI; cube(["#6E7274", "#5A5E62"][k % 2], 0.26, 0.24, 0.16, sin(a) * 1.08, 1.42 + cos(a) * 1.08, 0.1).rotation.z = -a; }
    (cube("#B8AA90", 1.9, 0.14, 0.5, 0, 0.07, 0.3), cube("#A89A84", 1.5, 0.12, 0.3, 0, 0.2, 0.2));
  });
  for (let [x, z, k] of [[-83, 26.9, 1], [-79.8, 26.9, 2]]) (stone(k, 0.4, x, 0.2, z), stone(k + 2, 0.28, x, 0.62, z - 0.05), post(x, z, 0.4));

  // ---- the dragon along the south wall: his body is the roof of the wall
  {
    let K = "#3C4048",
      Z = 50.2,
      hump = (x) => 2.85 + abs(sin((x + 66) * 0.55)) * 0.75;
    for (let k = 0; k < 40; k++) {
      let x = -65 - k * 0.27,
        y = hump(x);
      cube(k % 2 ? K : "#4C515A", 0.3, y - 2.35, 0.66, x, (y + 2.35) / 2, Z);
      for (let q = 0; q < 3; q++) add(mn(0.17, 0.17, 0.74, 7), flat(q % 2 ? "#5A606A" : "#444952"), x, y - 0.12 - q * 0.26, Z, 0, { rx: W });
      k % 2 && (cube("#C8C6C0", 0.12, 0.16, 0.14, x, y + 0.1, Z));
    }
    // neck, head with open mouth, white teeth, whiskers. He looks to the west
    let head = (sh.dragonHead = () => {
      let c = (w, h, d, x, y, col = K, rz = 0, ry = 0) => ((cube(col, w, h, d, x, y, 0, ry)).rotation.z = rz);
      (c(1.7, 1.5, 0.9, 0.5, 3.1), c(1.3, 1.2, 1, -0.3, 3.55, "#444952"), c(1.3, 0.5, 0.74, -1.15, 3.78, K, -0.12), c(0.42, 0.34, 0.6, -1.7, 4, "#4C515A"), c(1.2, 0.26, 0.66, -1.05, 3.08, "#444952", 0.16), c(0.9, 0.08, 0.4, -1, 3.28, "#B8322A", 0.12));
      for (let s of [-1, 1]) {
        for (let k = 0; k < 6; k++) (cube("#F4F0E6", 0.1, k === 0 ? 0.26 : 0.14, 0.08, -1.66 + k * 0.17, 3.5 - (k === 0 ? 0.04 : 0), s * 0.31), cube("#F4F0E6", 0.1, k === 0 ? 0.24 : 0.13, 0.08, -1.56 + k * 0.17, 3.24 - k * 0.012, s * 0.28));
        (add(new THREE.SphereGeometry(0.24, 10, 8), flat("#17181C"), -0.62, 4.08, s * 0.4), add(new THREE.SphereGeometry(0.14, 8, 6), flat("#F4F0E6", G), -0.7, 4.1, s * 0.55));
        for (let k = 0; k < 6; k++) cube(["#4C515A", K][k % 2], 0.8 - k * 0.05, 0.13, 0.1, 0.35, 4 - k * 0.24, s * 0.5, 0, { rz: 0.3 - k * 0.12 });
        for (let k = 0; k < 5; k++) cube("#4C515A", 0.12, 0.42, 0.08, -1.3 + k * 0.25, 2.82, s * 0.26, 0, { rz: 0.2 });
        for (let k = 0; k < 7; k++) cube(K, 0.22, 0.045, 0.045, -1.75 + k * 0.19 - (k < 2 ? 0 : 0), 4.25 + sin(k * 0.52) * 0.34, s * (0.2 + k * 0.05), 0, { rz: 0.5 - k * 0.17 });
        for (let k = 0; k < 4; k++) cube("#5A606A", 0.3 - k * 0.05, 0.2, 0.12, -0.05 + k * 0.24, 4.32 + k * 0.13, s * 0.28, 0, { rz: 0.5 });
        (cube(K, 0.7, 0.2, 0.2, -0.3, 2.62, s * 0.5, 0, { rz: -0.3 }), cube("#D6D4CE", 0.24, 0.08, 0.1, -0.74, 2.8, s * 0.52, 0, { rz: -0.4 }), cube("#D6D4CE", 0.24, 0.08, 0.1, -0.74, 2.62, s * 0.52));
      }
    });
    on(-76.4, Z, 0, head);
    solid(-78.3, -64.6, 49.9, 50.5, 2.5, 4.4);
  }

  // the back of the big houses on the Bund, behind him
  add(plane("bd_stone", 18, 12, { k: 2 }), mat("bd_stone"), -72.4, 8.6, 50.52, PI);

  // ---- plum trees in flower
  let plum = (x, z, s = 1, seed = 1) => {
    post(x, z, 0.3);
    let tip = (a, dir, len, r, deep) => {
      let b = [a[0] + dir[0] * len, a[1] + dir[1] * len, a[2] + dir[2] * len];
      rod(a, b, r, r * 0.6, "#5A4640");
      if (deep < 3)
        for (let k = 0; k < (deep ? 2 : 4); k++) {
          let t = k * (deep ? 3.1 : 1.6) + rnd(seed + k, deep, x) * 1.6,
            u = 0.6 + rnd(k, seed, deep) * 0.5;
          tip(b, [dir[0] * 0.35 + cos(t) * 0.75, u, dir[2] * 0.35 + sin(t) * 0.75], len * (deep ? 0.72 : 0.8), r * 0.6, deep + 1);
        }
      if (deep > 1)
        for (let k = 0; k < 7; k++) {
          let q = (k + 0.4) / 6, e = (n) => (rnd(k + seed, n, b[0] * 9) - 0.5) * 0.5, f = 0.1 + (k % 3) * 0.05;
          cube(["#F0609A", "#D8306E", "#F68AB4", "#E8488A"][(k + deep) % 4], f, f, f, a[0] + (b[0] - a[0]) * q + e(1), a[1] + (b[1] - a[1]) * q + e(2), a[2] + (b[2] - a[2]) * q + e(3), k, { glow: 1 });
        }
    };
    tip([x, 0, z], [0.08, 1, 0.05], 0.95 * s, 0.13 * s, 0);
    for (let k = 0; k < 22; k++) cube(["#F68AB4", "#F0609A"][k % 2], 0.09, 0.012, 0.09, x + (rnd(k, seed, 1) - 0.5) * 3, 0.03 + k * 1e-4, z + (rnd(k, seed, 2) - 0.5) * 3, k, { nc: 1 });
    (TREES.add(solid(x - 1.5 * s, x + 1.5 * s, z - 1.5 * s, z + 1.5 * s, 1.8 * s, 4 * s)));
  };
  sh.plum = plum;
  (plum(-69.4, 41.4, 1, 1), plum(-67.4, 30.4, 1.05, 4), plum(-86.6, 47.2, 0.95, 7), plum(-61.5, 42.2, 1.1, 3), plum(-61.4, 49.6, 1, 9));

  // ---- the gate house in the white wall towards the little road: grey carved stone over an arch
  {
    let x = -62.58,
      z = 45.9;
    (cube("#F4F0E8", 0.5, 4.1, 4.6, x - 0.2, 2.05, z), pic("yu_arch", 4.5, 4, x + 0.08, 2, z, W, {}), cube("#8E9088", 0.16, 0.14, 4.6, x + 0.1, 2.62, z), cube("#8E9088", 0.16, 0.14, 4.6, x + 0.1, 3.9, z));
    for (let q of [-2.2, -1.3, 1.3, 2.2]) (cube("#A4A69C", 0.2, 1.3, 0.16, x + 0.1, 3.25, z + q), cube("#7E8078", 0.24, 0.18, 0.24, x + 0.12, 2.5, z + q));
    for (let k = 0; k < 9; k++) cube("#8E9088", 0.34, 0.12, 0.12, x + 0.14, 4.04, z - 2 + k * 0.5);
    (swept(x - 0.15, z, 5.6, 1.5, 4.16, 0.6, 0.7, 4.8, W), solid(x - 0.5, x + 0.15, z - 2.4, z + 2.4, 0, 5));
  }

  // ---- a willow, big old trees, ducks and their house
  {
    let x = -71.1,
      z = 45.4;
    (rod([x, 0, z], [x - 0.3, 2, z - 0.2], 0.24, 0.17, "#6A5444"), post(x, z, 0.36));
    for (let k = 0; k < 7; k++) {
      let a = k * 0.9,
        b = [x - 0.5 + cos(a) * 1.5, 3.6 + (k % 3) * 0.35, z - 0.4 + sin(a) * 1.5];
      rod([x - 0.3, 1.9, z - 0.2], b, 0.12, 0.05, "#6A5444");
      for (let q = 0; q < 7; q++) { let h = 1.3 + rnd(k, q, 3) * 1.3, u = q / 6; cube(["#C8B04A", "#A8A848", "#D8C05E"][(q + k) % 3], 0.05, h, 0.05, x - 0.3 + (b[0] - x + 0.3) * (0.5 + u * 0.6) + (rnd(q, k, 1) - 0.5) * 0.6, 1.9 + (b[1] - 1.9) * (0.5 + u * 0.55) - h / 2, z - 0.2 + (b[2] - z + 0.2) * (0.5 + u * 0.6) + (rnd(q, k, 2) - 0.5) * 0.6, q); }
    }
    TREES.add(solid(x - 2.2, x + 1.6, z - 2, z + 1.4, 1.6, 4.4));
    (bigTree(-90.6, 44.6), bigTree(-86.4, 28));
    let hx = -75.2,
      hz = 42;
    (cube("#A8483A", 1.7, 0.08, 1.4, hx, 0.08, hz), cube("#B8563E", 1.3, 0.1, 1.05, hx, 0.15, hz), cube("#8E2A22", 0.7, 0.5, 0.7, hx + 0.2, 0.45, hz), cube("#2A1614", 0.04, 0.28, 0.26, hx - 0.16, 0.36, hz, 0, { glow: 1 }));
    for (let s of [-1, 1]) (cube("#C8483A", 1.15, 0.05, 0.5, hx + 0.05, 0.8, hz + s * 0.2, 0, { rx: s * 0.45 }), cube("#8E2A22", 0.06, 0.56, 0.06, hx - 0.42, 0.45, hz + s * 0.3));
    let duck = vox((x, y, z) => (((x / 3.2) ** 2 + ((y - 1) / 2.8) ** 2 + ((z + 1) / 5.4) ** 2 < 1 || (z < -4 && z > -8 && y === -1 && abs(x) < 2) ? "#F8F6F0" : (x / 2) ** 2 + ((y + 5) / 2.1) ** 2 + ((z - 4) / 2.2) ** 2 < 1 ? (abs(x) === 1 && y === -6 && z === 5 ? "#26262C" : "#FFFFFF") : abs(x) < 1.5 && z > 2 && z < 5 && y > -5 && y < 0 ? "#F8F6F0" : abs(x) < 2 && y > -6 && y < -3 && z > 5 && z < 9 ? "#F0A02E" : 0)), [-4, 4], [-8, 4], [-9, 9], 6, { base: 2, s: 2.2 });
    for (let n = 0; n < 3; n++) { let f = add(duck, M(), 0, 0.05, 0, 0, { nr: 1 }); f.free = 1; KOI.push({ g: f, x: -74.6, z: 40.2, r: 0.5 + n * 0.42, v: 0.22, p: n * 0.9, duck: 1 }); }
  }
}

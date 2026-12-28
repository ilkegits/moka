// Jing'an Temple after photos: golden roofs over pale stone, white railings, the great bronze burner in the yard, steps up to the hall
// with the silver Buddha, the golden pagoda behind it, the pillar with four lions, and the glass towers around.
// The gate is on the square; a side door leads to West road.
var SMOKE = [],
  HALL = { x: -40.35, a: -3.2, b: -5.6, y: 1.2 }, // the steps go up from a to b
  // how high the ground is on the steps and in front of the great hall
  hill = (x, z) => {
    let d = Math.abs(x - HALL.x);
    return z > HALL.a || z < -9 || d > (z > HALL.b ? 2.2 : 7.8) ? 0 : HALL.y * Math.min(1, (HALL.a - z) / (HALL.a - HALL.b));
  },
  stepSmoke = (t) => {
    for (let q of SMOKE) {
      let u = ((Math.floor(t * 8) / 8) * 0.16 + q.k) % 1;
      (q.m.position.set(q.x + Math.sin(u * 5 + q.k * 9) * 0.16 + u * 0.5, q.y + u * 2.6, q.z + Math.cos(u * 4 + q.k * 7) * 0.12), q.m.scale.setScalar(u < 0.75 ? 0.5 + u * 1.5 : (1 - u) * 6.5));
    }
  };
function jingan(i, tools, sh, my) {
  let { on, ground, face, solid, block, post, open } = tools,
    { add, plane, mat, flat, vox, M, eave } = i,
    { L: rnd, mn, swept, lantern } = sh,
    { cube, smallTree, bench } = my,
    { PI, sin, cos, abs, max, min, round } = Math,
    W = PI / 2,
    G = { glow: 1 },
    CUT = { cut: 1, two: 1 },
    GOLD = { top: "gold", edge: "#B8822A", tip: "#FBE08A", knob: "#F6D266" },
    RED = "#7E3024",
    PALE = "#DDD2BC",
    X0 = -50.7,
    X1 = -30,
    cx = HALL.x,
    pic = (id, w, h, x, y, z, r = 0, g = G) => add(plane(id, w, h, { fit: 1 }), mat(id, g), x, y, z, r, { nc: 1 }),
    // a picture repeated: every per metres along the wall, n times on top of each other
    rep = (id, w, h, per, n, x, y, z, r = 0, g = {}) => {
      let p = new THREE.PlaneGeometry(w, h),
        q = p.attributes.uv,
        k = max(1, round(w / per));
      for (let e = 0; e < q.count; e++) q.setXY(e, q.getX(e) * k, q.getY(e) * n);
      return add(p, mat(id, g), x, y, z, r, { nc: 1 });
    },
    stone = (w, h, d, x, y, z) => add(i.box("ja_stone", w, h, d), mat("ja_stone"), x, y, z),
    // floors that never fade, because the player stands on them
    slab = (id, x0, x1, z0, z1, y0, y1) => add(i.box(id, x1 - x0, y1 - y0, z1 - z0), mat(id, { keep: 1 }), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2),
    rail = (len, x, y, z, r = 0, g = CUT) => rep("ja_rail", len, 0.75, 2, 1, x, y + 0.375, z, r, g),
    ball = (r, x, y, z) => add(new THREE.SphereGeometry(r, 10, 8), flat("#F0C24A", G), x, y, z),
    // a golden dragon that curls up at the end of a ridge; s: which way it looks along x (or z when turned)
    dragon = (x, y, z, s, k = 1, turned = 0) => {
      for (let [d, h, w, t] of [[0, 0.1, 0.5, 0.5], [0.12, 0.5, 0.42, 0.42], [0.06, 0.88, 0.34, 0.36], [-0.14, 1.18, 0.4, 0.28], [-0.4, 1.3, 0.24, 0.18], [0.36, 0.42, 0.3, 0.2]])
        cube(h > 1 ? "#FBE08A" : "#E8B43C", (turned ? 0.26 : w) * k, t * k, (turned ? w : 0.26) * k, x + (turned ? 0 : d * s * k), y + h * k, z + (turned ? d * s * k : 0));
    },
    // four lions back to back, gold
    lions = vox(
      (x, y, z) => {
        let [a, c] = abs(x) > abs(z) ? [abs(x), z] : [abs(z), x],
          e = (cy, ca, rc, ry, ra) => (c / rc) ** 2 + ((y - cy) / ry) ** 2 + ((a - ca) / ra) ** 2 < 1;
        if (y > 15) return Math.hypot(x, z) < 13.5 ? ((x + z) & 3 ? "#D8A032" : "#B07A22") : 0;
        // ears, nose and mouth, a face with two small eyes, and the mane around it
        if ((abs(c) - 6.4) ** 2 + (y + 11) ** 2 + (a - 9) ** 2 < 5) return "#F2C850";
        if (e(-2.4, 13.6, 3.8, 3, 3.6)) return y === -4 && a > 15 && abs(c) < 2 ? "#6E4616" : y === -1 && a > 14 ? "#7A4E16" : "#FBE08A";
        if (e(-5, 9.4, 6, 6, 5.6)) return (abs(c) === 2 || abs(c) === 3) && (y === -7 || y === -6) && a > 12 ? "#4A3212" : y === -9 && abs(c) > 1 && a > 11 ? "#C8902A" : "#F2C850";
        if (e(-4, 6, 9.6, 10, 5.6)) return (Math.floor(Math.atan2(c, -y - 4) * 5 + 40) & 1) ? "#A8701E" : "#D09428";
        if (e(7, 5, 6.2, 10, 7)) return "#E8B43C";
        return abs(abs(c) - 3) < 2 && a > 8 && a < 13 && y > 4 ? (y > 13 ? "#FBE08A" : "#E8B43C") : 0;
      },
      [-18, 18],
      [-16, 20],
      [-18, 18],
      6,
      { base: 20.5, s: 3.2 },
    ),
    gild = M(),
    pillar = (x, z, h, r, k) => {
      (add(mn(r, r * 1.08, h, 12), flat("#C9C3B6"), x, h / 2, z), add(mn(r * 1.5, r * 1.7, h * 0.06, 12), flat("#B0A998"), x, h * 0.03, z), add(mn(r * 1.35, r, h * 0.05, 12), flat("#E8B43C"), x, h * 0.975, z));
      add(lions, gild, x, h, z, 0).scale.setScalar(k);
    };

  (ground("ja_floor", X0, X1, -5.7, 14, 0.0225), ground("ja_floor", -51.6, X0, 6.6, 9.4, 0.0226));
  (open(cx - 5.55, cx + 5.55, -5.3, 9.5), open(cx - 1.2, cx + 1.2, 9, 15), open(-52, cx - 5, 7.25, 8.75), open(cx - 1.9, cx + 1.9, -6.3, -3), open(cx - 7, cx + 7, -7.1, -5.95), open(cx - 9.6, cx + 9.9, 13.75, 15));

  // ================ the front: stone with arches, a hall over the gate, a tower on each corner
  {
    let z0 = 9.4,
      z1 = 13.4,
      zm = (z0 + z1) / 2,
      H = 3.1,
      gap = 1.35;
    for (let s of [-1, 1]) {
      let a = s < 0 ? X0 : cx + gap,
        c = s < 0 ? cx - gap : X1,
        m = (a + c) / 2,
        w = c - a;
      (stone(w, H, z1 - z0, m, H / 2, zm), cube(PALE, w + 0.06, 0.16, z1 - z0 + 0.24, m, H - 0.02, zm), cube("#A89E8A", w + 0.04, 0.3, z1 - z0 + 0.1, m, 0.15, zm));
      for (let k = 0; k < 3; k++) (pic("ja_arch", 1.9, 2.3, a + (w * (k + 0.5)) / 3, 1.35, z1 + 0.07, 0, { ...G, cut: 1 }), pic("ja_arch", 1.7, 2.1, a + (w * (k + 0.5)) / 3, 1.25, z0 - 0.07, PI, { ...G, cut: 1 }));
      s < 0 && pic("ja_round", 1.5, 1.5, X0 - 0.05, 1.8, zm, -W, { ...G, cut: 1 });
      (solid(a, c, z0, z1, 0, 9), rail(w, m, H, z1 - 0.02), rail(w, m, H, z0 + 0.05));
      s < 0 && rail(z1 - z0, X0 + 0.05, H, zm, W);
      // the tower: two storeys, two golden roofs
      let x = s < 0 ? X0 + 2.35 : X1 - 2.35,
        four = (d, id, w, h, y) => [0, W, PI, -W].forEach((r) => rep(id, w, h, 9, 1, x + sin(r) * d, y, zm + cos(r) * d, r, G));
      (cube(RED, 2.7, 2.4, 2.7, x, H + 1.2, zm), four(1.37, "ja_win", 2.7, 2.1, H + 1.05), swept(x, zm, 4.5, 4.5, H + 2.2, 0.8, 0.7, 2.2, 0, GOLD));
      (cube(RED, 1.9, 1.7, 1.9, x, H + 3.6, zm), four(0.97, "ja_win", 1.9, 1.4, H + 3.65), swept(x, zm, 3.7, 3.7, H + 4.4, 1.5, 0.9, 0.3, 0, GOLD));
      for (let [y, r] of [[0.1, 0.3], [0.5, 0.21], [0.8, 0.12]]) ball(r, x, H + 5.9 + y, zm);
      add(mn(0.02, 0.05, 0.9, 6), flat("#F6D266", G), x, H + 7.2, zm);
      // lanterns beside the way in
      for (let k of [1.8, 2.5]) lantern(cx + s * (k + 0.05), 2.55 - (k - 1.8) * 0.3, z1 + 0.5, 0.24);
    }
    // over the open way in the middle
    (stone(gap * 2, 0.36, z1 - z0, cx, H - 0.18, zm), cube(PALE, gap * 2 + 0.1, 0.16, z1 - z0 + 0.24, cx, H - 0.02, zm));
    for (let [z, r] of [[z1 + 0.05, 0], [z0 - 0.05, PI]]) pic("ja_span", gap * 2, 1, cx, H - 0.6, z, r, { ...G, ...CUT });
    (rail(gap * 2, cx, H, z1 - 0.02), rail(gap * 2, cx, H, z0 + 0.05));
    // the hall on top, with the name
    (cube(RED, 7.4, 2.5, 2.5, cx, H + 1.25, zm), rep("ja_win", 7.4, 2.2, 2.5, 1, cx, H + 1.15, zm + 1.27, 0, G), rep("ja_win", 7.4, 2.2, 2.5, 1, cx, H + 1.15, zm - 1.27, PI, G));
    for (let k = -2; k < 3; k++) for (let s of [-1, 1]) cube("#8E3A2A", 0.18, 2.4, 0.18, cx + k * 1.85, H + 1.2, zm + s * 1.55);
    (swept(cx, zm, 9.4, 4.7, H + 2.45, 1.9, 0.85, 6, 0, GOLD), dragon(cx - 3, H + 4.3, zm, -1, 0.8), dragon(cx + 3, H + 4.3, zm, 1, 0.8), ball(0.24, cx, H + 4.75, zm));
    (cube("#141012", 2.5, 0.82, 0.12, cx, H + 0.56, z1 + 0.02), pic("ja_sign", 2.4, 0.76, cx, H + 0.56, z1 + 0.1));
    solid(cx - gap, cx + gap, z0, z1, 2.75, 9);
  }

  // ================ the halls on both sides of the yard, and the side door
  for (let s of [-1, 1]) {
    let a = s < 0 ? X0 : X1 - 4.5,
      m = a + 2.25,
      z0 = -4.4,
      z1 = 6.6,
      zm = (z0 + z1) / 2,
      l = z1 - z0,
      f = s < 0 ? a + 4.5 : a,
      r = s < 0 ? W : -W,
      H = 2.8;
    (stone(4.5, H, l, m, H / 2, zm), cube(PALE, 4.7, 0.16, l + 0.2, m, H - 0.02, zm));
    for (let k = 0; k < 4; k++) pic("ja_arch", 1.7, 2.1, f - s * 0.06, 1.2, z0 + (l * (k + 0.5)) / 4, r, { ...G, cut: 1 });
    (rail(l, f + s * 0.02, H, zm, W), rail(4.5, m, H, z1 - 0.03), rail(4.5, m, H, z0 + 0.03));
    (cube(RED, 2.9, 2.5, 9.2, m, H + 1.25, zm), rep("ja_win", 9.2, 2.2, 2.4, 1, m - s * 1.47, H + 1.12, zm, r, G), rep("ja_win", 2.9, 2.2, 2.4, 1, m, H + 1.12, zm + 4.62, 0, G), rep("ja_win", 2.9, 2.2, 2.4, 1, m, H + 1.12, zm - 4.62, PI, G));
    (swept(m, zm, 11, 5, H + 2.45, 1.9, 0.85, 7.4, W, GOLD), dragon(m, H + 4.3, zm - 3.7, -1, 0.7, 1), dragon(m, H + 4.3, zm + 3.7, 1, 0.7, 1));
    solid(a, a + 4.5, z0, z1, 0, H + 5);
    if (s < 0) {
      // towards West road: yellow wall below, windows above
      (add(i.box("ochre", 0.12, H - 0.1, l), mat("ochre"), a - 0.05, H / 2 - 0.05, zm), rep("ja_win", 9.2, 2.2, 2.4, 1, m - 1.47, H + 1.12, zm, -W, G), rail(l, a + 0.02, H, zm, W));
      for (let k of [-3.4, 0, 3.4]) pic("ja_round", 1.35, 1.35, a - 0.13, 1.55, zm + k, -W, { ...G, cut: 1 });
      for (let z of [6.95, 9.05]) (cube("#8E2E22", 0.34, 3, 0.34, a + 0.1, 1.5, z), cube("#B8B2A6", 0.5, 0.26, 0.5, a + 0.1, 0.13, z), lantern(a - 0.35, 2.3, z, 0.2));
      (cube(RED, 0.26, 0.5, 2.6, a + 0.1, 2.85, 8), rep("ja_eave", 2.5, 0.36, 1.2, 1, a - 0.06, 3.22, 8, -W, G), rep("ja_eave", 2.5, 0.36, 1.2, 1, a + 0.26, 3.22, 8, W, G), cube(RED, 0.24, 0.36, 2.5, a + 0.1, 3.22, 8));
      (swept(a + 0.1, 8, 3.4, 1.7, 3.4, 0.7, 0.45, 2.4, W, GOLD), solid(a - 0.5, a + 0.7, 6.6, 9.4, 2.6, 4.6));
    }
  }
  (smallTree(-32.7, 8, 2), bench(-34.4, 7.1, 0));

  // ================ the great hall on its terrace
  {
    let { a: s0, b: s1, y: Y } = HALL,
      z = -10.8,
      n = 8;
    (slab("ja_stone", cx - 8, cx + 8, -14.4, s1, 0, Y - 0.1), slab("ja_floor", cx - 8.1, cx + 8.1, -14.4, s1 + 0.08, Y - 0.1, Y));
    for (let k = 0; k < n; k++) slab("ja_step", cx - 2.2, cx + 2.2, s1, s0 - (k * (s0 - s1)) / n, (k * Y) / n, ((k + 1) * Y) / n - 0.012);
    // the carved stone in the middle of the steps, and white railings
    let slope = Math.atan2(Y, s0 - s1),
      len = Math.hypot(Y, s0 - s1);
    for (let s of [-1, 1]) {
      let m = cube("#F4F2EC", 0.18, 0.62, len, cx + s * 2.28, Y / 2 + 0.36, (s0 + s1) / 2);
      m.rotation.x = slope;
      (cube("#F4F2EC", 0.26, 0.95, 0.26, cx + s * 2.28, 0.47, s0 + 0.05), add(new THREE.SphereGeometry(0.17, 8, 6), flat("#F4F2EC"), cx + s * 2.28, 1.05, s0 + 0.05), block(cx + s * 2.28 - 0.4, cx + s * 2.28 + 0.4, s1 + 0.02, s0 + 0.3));
      rail(5.7, cx + s * 5.15, Y, s1 - 0.02);
      // the railings fade when they hide the player, and only they: a tight box of their own
      for (let [a, c, z0, z1] of [[2.4, 8, s1 - 0.12, s1 + 0.1], [2.14, 2.42, s1 + 0.1, s0 + 0.2]]) {
        let r = solid(min(cx + s * a, cx + s * c), max(cx + s * a, cx + s * c), z0, z1, z0 < s1 ? Y : 0, Y + 0.75);
        r.box = [[r[0], r[1], r[4], r[5]], [r[0], r[1], r[4], r[5]]];
      }
      rail(2, cx + s * 7.95, Y, s1 - 1, W, { ...CUT, keep: 1 });
    }
    // walls, columns, doors; the middle one is open
    (cube(RED, 14, 3.7, 6, cx, Y + 1.85, z - 0.2), cube("#5A1A18", 15.6, 0.12, 8, cx, Y + 3.75, z));
    for (let k = -2; k < 3; k++) pic(k ? "ja_door" : "ja_buddha", 2.7, 3.5, cx + k * 2.8, Y + 1.75, z + 2.84);
    for (let k = 0; k < 6; k++) (add(mn(0.17, 0.17, 3.7, 10), flat("#9E3426"), cx - 7 + k * 2.8, Y + 1.85, z + 3.5), add(mn(0.27, 0.3, 0.2, 10), flat("#E8E2D6"), cx - 7 + k * 2.8, Y + 0.1, z + 3.5));
    (cube("#5E241C", 14.3, 0.42, 0.2, cx, Y + 3.45, z + 3.5), rep("ja_eave", 14.3, 0.42, 1.2, 1, cx, Y + 3.45, z + 3.62, 0, G));
    for (let s of [-1, 1]) (rep("ja_win", 6, 3.4, 2.5, 1, cx + s * 7.03, Y + 1.75, z - 0.2, s * W, G), [1.4, 4.2].forEach((e) => lantern(cx + s * e, Y + 2.75, z + 3.95, 0.3)));
    rep("ja_win", 14, 3.4, 2.5, 1, cx, Y + 1.75, z - 3.23, PI, G);
    swept(cx, z, 17, 9.6, Y + 3.7, 1.7, 0.9, 11.4, 0, GOLD);
    (cube(RED, 12, 2.3, 4.6, cx, Y + 6.1, z), rep("ja_eave", 12, 0.9, 1.8, 1, cx, Y + 6.55, z + 2.33, 0, G), rep("ja_eave", 12, 0.9, 1.8, 1, cx, Y + 6.55, z - 2.33, PI, G));
    for (let s of [-1, 1]) rep("ja_eave", 4.6, 0.9, 1.8, 1, cx + s * 6.03, Y + 6.55, z, s * W, G);
    (cube("#141C34", 2.9, 0.86, 0.14, cx, Y + 6.35, z + 3.1), pic("ja_hall", 2.8, 0.76, cx, Y + 6.35, z + 3.19));
    (swept(cx, z, 14.8, 7.6, Y + 7, 3.1, 1.2, 8.4, 0, GOLD), cube("#E8B43C", 8.4, 0.5, 0.26, cx, Y + 10.3, z));
    (dragon(cx - 4.3, Y + 10.1, z, -1, 1.35), dragon(cx + 4.3, Y + 10.1, z, 1, 1.35));
    for (let [y, r] of [[0, 0.36], [0.5, 0.26], [0.85, 0.15]]) ball(r, cx, Y + 10.8 + y, z);
    solid(cx - 7.2, cx + 7.2, -14.2, -7.35, 0, Y + 10);
  }

  // ================ the pagoda: four dark storeys, a crown of golden petals, and five golden spires
  {
    let x = -34.2,
      z = -16.8,
      four = (d, id, w, h, y, per, n = 1) => [0, W, PI, -W].forEach((r) => rep(id, w, h, per, n, x + sin(r) * d, y, z + cos(r) * d, r, G)),
      ORE = ["#E8B43C", "#C8902A", "#F6D266"];
    for (let k = 0; k < 4; k++) {
      let w = 3.8 - k * 0.16,
        y = k * 3;
      (cube(RED, w, 2.7, w, x, y + 1.35, z), four(w / 2 + 0.02, "ja_win", w, 2.5, y + 1.3, 1.9), swept(x, z, w + 1.7, w + 1.7, y + 2.65, 0.6, 0.5, w - 0.2, 0, { ...GOLD, top: k === 3 ? "gold" : "tile" }));
      k && rep("ja_rail", w + 0.5, 0.6, 1.4, 1, x, y + 0.6, z + w / 2 + 0.3, 0, CUT);
    }
    cube("#8A5A18", 2.7, 0.9, 2.7, x, 12.4, z, 0, G);
    let petals = add(mn(2.75, 2.05, 1.3, 4), flat("#C08A28", G), x, 13.4, z, PI / 4);
    petals.castShadow = !0;
    for (let r of [0, W, PI, -W]) { let m = rep("ja_lotus", 3.7, 1.35, 1.2, 1, x + sin(r) * 1.74, 13.42, z + cos(r) * 1.74, r, G); m.rotation.x = 0.36; }
    (cube("#F6D266", 4.1, 0.24, 4.1, x, 14.15, z, 0, G), cube("#C8902A", 3.3, 2.4, 3.3, x, 15.4, z, 0, G), four(1.67, "ja_tier", 3.3, 2.4, 15.4, 1.1, 1), cube("#F6D266", 3.6, 0.22, 3.6, x, 16.7, z, 0, G));
    let spire = (dx, dz, y, w, h, n) => {
      for (let k = 0; k < n; k++) { let q = w * (1 - k / n) ** 0.85 + 0.12, e = h / n; (cube(ORE[k % 2], q, e, q, x + dx, y + (k + 0.5) * e, z + dz, 0, G), cube(ORE[2], q + 0.1, e * 0.22, q + 0.1, x + dx, y + (k + 0.9) * e, z + dz, 0, G)); }
      (ball(w * 0.13, x + dx, y + h + w * 0.08, z + dz), add(mn(0.015, w * 0.05, w * 0.9, 6), flat("#FBE08A", G), x + dx, y + h + w * 0.55, z + dz));
    };
    spire(0, 0, 16.8, 2, 6.4, 13);
    for (let a of [-1, 1]) for (let c of [-1, 1]) spire(a * 1.38, c * 1.38, 16.8, 0.72, 2.9, 8);
    solid(x - 2, x + 2, z - 2, z + 2, 0, 24);
  }

  // ================ the yellow wall round the back, and a small house in the corner
  {
    let wall = (x0, x1, z0, z1) => {
      let w = x1 - x0,
        d = z1 - z0;
      (add(i.box("ochre", w, 2.6, d), mat("ochre"), (x0 + x1) / 2, 1.3, (z0 + z1) / 2), eave((x0 + x1) / 2, 2.62, (z0 + z1) / 2, max(w, d), d > w ? W : 0, "tile", 0.42), solid(x0, x1, z0, z1, 0, 3));
    };
    (wall(X0, X0 + 0.4, -19, -4.4), wall(X0, X1, -19, -18.6));
    for (let z of [-16.4, -12.6, -7.4]) pic("ja_round", 1.35, 1.35, X0 - 0.06, 1.5, z, -W, { ...G, cut: 1 });
    for (let x of [-47.5, -43.5, -39.5]) pic("ja_round", 1.35, 1.35, x, 1.5, -19.06, PI, { ...G, cut: 1 });
    (cube("#141012", 0.1, 0.82, 2.5, X0 - 0.05, 1.6, -10), pic("ja_sign", 2.4, 0.76, X0 - 0.12, 1.6, -10, -W));
    (cube(RED, 5, 4, 2.6, -46.4, 2, -16.7), rep("ja_win", 5, 2, 2.5, 1, -46.4, 3.1, -18.03, PI, G), rep("ja_win", 2.6, 2, 2.5, 1, -48.93, 3.1, -16.7, -W, G), swept(-46.4, -16.7, 6.6, 4.2, 4, 1.5, 0.8, 3.4, 0, GOLD), solid(-48.9, -43.9, -18, -15.4, 0, 5.8));
    (i.lamp(X0 - 0.4, 2.3, -11.6), i.lamp(X0 - 0.4, 2.3, -8.4));
  }

  // ================ the yard: the great burner, two small ones, lions on posts
  {
    let z = 1.4,
      B = "#4A5652",
      D = "#33403E",
      L = "#66746C",
      oct = (a, b, h, y, c) => add(mn(a, b, h, 8), flat(c), cx, y, z, PI / 8),
      cap = (r, y) => {
        (oct(r * 0.35, r, r * 0.42, y + r * 0.21, B), oct(r + 0.03, r + 0.03, 0.07, y, L));
        for (let k = 0; k < 8; k++) { let a = (k * PI) / 4 + PI / 8; (cube(D, 0.09, 0.17, 0.09, cx + sin(a) * (r + 0.04), y + 0.12, z + cos(a) * (r + 0.04), a), cube("#D8A032", 0.06, 0.1, 0.06, cx + sin(a) * (r + 0.05), y - 0.12, z + cos(a) * (r + 0.05), a)); }
      };
    (oct(1.6, 1.7, 0.2, 0.1, D), oct(1.42, 1.5, 0.36, 0.38, B), oct(1.6, 1.6, 0.12, 0.6, L));
    // three legs with lion heads carry the round pot
    for (let k = 0; k < 3; k++) {
      let a = (k * 2 * PI) / 3 + PI / 3,
        x = cx + sin(a),
        q = z + cos(a);
      (add(mn(0.17, 0.22, 0.8, 8), flat(B), cx + sin(a) * 0.95, 1.05, z + cos(a) * 0.95), add(new THREE.SphereGeometry(0.3, 8, 7), flat(L), x, 1.42, q), cube("#D8A032", 0.26, 0.07, 0.07, cx + sin(a) * 1.28, 1.46, z + cos(a) * 1.28, a));
    }
    let pot = add(new THREE.SphereGeometry(1.12, 16, 12), flat(B), cx, 1.85, z);
    pot.scale.y = 0.72;
    (add(mn(1.14, 1.14, 0.09, 16), flat(L), cx, 1.98, z), add(mn(1.16, 0.95, 0.2, 16), flat(L), cx, 2.6, z), pic("ja_burn", 1.15, 0.36, cx, 1.86, z + 1.15), pic("ja_burn", 1.15, 0.36, cx, 1.86, z - 1.15, PI));
    for (let s of [-1, 1]) (cube(B, 0.14, 0.9, 0.42, cx + s * 1.18, 2.85, z), cube(L, 0.2, 0.14, 0.5, cx + s * 1.18, 3.34, z));
    // little roofs on top of each other, with fire light in between
    for (let [y, r] of [[2.7, 0.72], [3.75, 0.58], [4.65, 0.45]]) {
      (oct(r * 0.7, r * 0.7, 0.75, y + 0.38, "#F08A3A").material = flat("#F08A3A", G));
      for (let k = 0; k < 8; k++) { let a = (k * PI) / 4 + PI / 8; cube(D, 0.1, 0.78, 0.1, cx + sin(a) * r * 0.78, y + 0.38, z + cos(a) * r * 0.78, a); }
      cap(r + 0.42, y + 0.78);
    }
    (oct(0.05, 0.24, 0.6, 5.95, B), add(new THREE.SphereGeometry(0.15, 8, 7), flat("#D8A032", G), cx, 6.3, z));
    (post(cx, z, 1.95), solid(cx - 1, cx + 1, z - 1, z + 1, 0, 6.2));
    for (let s of [-1, 1]) {
      let x = cx + s * 4;
      // a small burner with its own roof, full of burning sticks
      for (let a of [-0.42, 0.42]) for (let c of [-0.28, 0.28]) (cube(D, 0.1, 0.6, 0.1, x + a, 0.3, z + c), cube(D, 0.08, 1, 0.08, x + a, 1.35, z + c));
      (cube(B, 1.15, 0.36, 0.8, x, 0.74, z), cube(L, 1.25, 0.08, 0.9, x, 0.94, z), cube("#C8BEA8", 1, 0.04, 0.64, x, 0.99, z));
      for (let k = 0; k < 9; k++) { let a = x - 0.4 + k * 0.1, c = z + (rnd(k, s, 3) - 0.5) * 0.44; (cube("#C8502E", 0.025, 0.36, 0.025, a, 1.18, c, 0, { nc: 1 }), cube("#FFD070", 0.04, 0.05, 0.04, a, 1.38, c, 0, { nc: 1, glow: 1 })); }
      (add(mn(0.3, 1, 0.42, 4), flat(B), x, 2.05, z, PI / 4), add(mn(1.03, 1.03, 0.07, 4), flat(L), x, 1.85, z, PI / 4), add(mn(0.1, 0.5, 0.3, 4), flat(D), x, 2.38, z, PI / 4), post(x, z, 0.95), solid(x - 0.6, x + 0.6, z - 0.45, z + 0.45, 0, 2.3));
      // short posts with four golden lions
      (pillar(cx + s * 3.5, -2.5, 1.5, 0.2, 0.62), post(cx + s * 3.5, -2.5, 0.5));
      for (let k = 0; k < 3; k++) { let m = cube("#F4F2EC", 0.12, 0.12, 0.12, x, 1.5, z, 0, { nc: 1, glow: 1 }); ((m.free = 1), SMOKE.push({ m, x: x + (k - 1) * 0.2, y: 1.4, z, k: k / 3 + (s > 0 ? 0.15 : 0) })); }
      // green in stone boxes
      for (let q of [5.4, -0.9]) {
        (cube("#B8B2A6", 0.8, 0.46, 0.8, cx + s * 5.3, 0.23, q), block(cx + s * 5.3 - 0.65, cx + s * 5.3 + 0.65, q - 0.65, q + 0.65));
        for (let k = 0; k < 6; k++) add(new THREE.IcosahedronGeometry(0.36 - k * 0.03, 1), flat(["#3E6A3A", "#4E7A3C", "#5E8E44"][k % 3]), cx + s * 5.3 + sin(k * 2.2) * 0.14, 0.65 + k * 0.2, q + cos(k * 2.2) * 0.14);
      }
    }
    for (let k = 0; k < 6; k++) { let m = cube("#F4F2EC", 0.16, 0.16, 0.16, cx, 3.4, z, 0, { nc: 1, glow: 1 }); ((m.free = 1), SMOKE.push({ m, x: cx + (k % 2 ? 0.75 : -0.75), y: 3.3 + (k % 3) * 0.5, z: z + 0.3, k: k / 6 })); }
  }
  // at night (41): light along the front, in the yard, in front of the hall and on the golden top of the pagoda
  for (let k = 0; k < 5; k++) LAMPLIGHT.push([X0 + 2 + k * 4.2, 3, 14.6, 5, 1, 0.7, 0.4, 0.6]);
  for (let s of [-1, 1]) for (let z of [6.8, 1.4, -2.6]) LAMPLIGHT.push([cx + s * 3.6, 2.4, z, 5.5, 1, 0.66, 0.36, 0.55]);
  for (let k = -2; k < 3; k++) LAMPLIGHT.push([cx + k * 3, 4, -6.6, 5, 1, 0.72, 0.4, 0.62]);
  LAMPLIGHT.push([-34.2, 14, -16.8, 4.6, 1, 0.8, 0.45, 1]);
  // the tall pillar on the square
  (pillar(-31.4, 14.9, 5.6, 0.36, 1.15), post(-31.4, 14.9, 0.75), solid(-32, -30.8, 14.3, 15.5, 0, 7.3));
  for (let r of [0, W, PI, -W]) pic("ja_pillar", 0.5, 2.4, -31.4 + sin(r) * 0.4, 3.2, 14.9 + cos(r) * 0.4, r);

  // ================ the city right behind it: glass and copper, white flats, a red box
  {
    let tower = (x, z, w, d, h, sides, per, fl, top) => {
      cube(top, w - 0.1, h, d - 0.1, x, h / 2, z);
      [[0, 0, d / 2, w], [W, w / 2, 0, d], [PI, 0, -d / 2, w], [-W, -w / 2, 0, d]].forEach(([r, dx, dz, l], k) => rep(sides[k % sides.length], l, h, per, round(h / fl), x + dx, h / 2, z + dz, r, G));
    };
    (tower(-71, -14.4, 9, 9, 42, ["ja_teal", "ja_copper"], 4, 3, "#B8783E"), tower(-71, -14.4, 6, 6, 45, ["ja_copper"], 3, 3, "#B8783E"));
    (tower(-82, -9, 8, 7, 30, ["ja_flat"], 4, 1.5, "#D8D8D6"), tower(-80, -9.6, 3, 5, 32.4, ["ja_flat"], 3, 1.6, "#D8D8D6"));
    (tower(-70.6, -1.4, 11, 8.6, 13, ["ja_red"], 6, 3.2, "#B03C30"), tower(-62, -34, 10, 8, 26, ["ja_teal"], 4, 3, "#24707E"));
  }
}

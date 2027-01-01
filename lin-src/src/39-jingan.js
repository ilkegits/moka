// Jing'an Temple after photos (ilkem, 1 January 2027: bigger, a wide yard in the middle, and the balconies to walk on). From south to
// north: the stone gate with a golden hall on top, the yard with its burners and two side wings, the great stair with the carved dragon,
// the hall with the silver Buddha, and behind it the house with the galleries between two golden towers, and the pagoda.
// Written in metres from the middle line (X, east is +) and z; the piece "jingan" in 05 carries it to its spot.
// Three floors: the yard, 3.6 m (terraces all round, bridges to the hall) and 7.2 m (upper gallery, towers, round the pagoda).
var SMOKE = [],
  // JA.X, JA.Z: what to add for new coordinates. on: he is upstairs
  JA = { X: 56, Z: -319, on: 0 },
  // What he can walk on upstairs: [x0, x1, z0, z1, height, and for stairs: height at x1]. One side; `both` mirrors it.
  // All of it ends 30 cm before the railing, so nobody can fall. `JANO`: what stands there, on which height
  JAF = (() => {
    let A = 3.6, B = 7.2, both = (l) => l.flatMap((q) => [q, [-q[1], -q[0], q[2], q[3], q[5] ?? q[4], q[5] === void 0 ? void 0 : q[4]]]);
    return [
      [-17.7, 17.7, 24.3, 29.7, A], // over the gate
      ...both([
        [11.5, 17.7, -20.5, 24.4, A], // on the wings
        [7.4, 8.9, -15.7, -2.2, A], // beside the great hall
        [8.8, 11.6, -1.7, -0.3, A], [8.8, 11.6, -13.3, -11.9, A], // bridges
        [0.7, 1.2, -19.6, -18.7, 0], [1.2, 7, -19.6, -18.7, 0, A], [6.95, 8.3, -20.5, -18.7, A], // from the back yard up
        [-0.1, 11.6, -21.5, -20.3, A], [-0.1, 2.05, -22.9, -21.4, A], [8.3, 11.6, -22.9, -21.4, A], [11.5, 17.7, -26.7, -20.3, A],
        [2, 8, -22.9, -22.1, A, B], // in the gallery, further up
        [-0.1, 11.6, -21.5, -20.3, B], [-0.1, 1.7, -22.9, -21.4, B], [7.95, 11.6, -22.9, -21.4, B], [11.5, 17.7, -26.7, -20.3, B],
      ]),
      [-14.6, -8, -34.3, -26.9, B], [-14.6, -11.5, -27, -26.6, B], // round the pagoda
    ];
  })(),
  JANO = (() => {
    let A = 3.6, B = 7.2, both = (l) => l.flatMap((q) => [q, [-q[1], -q[0], ...q.slice(2)]]);
    return [
      [-6.85, 6.85, 24.85, 27.65, A],
      ...both([
        [11.1, 13.9, 25.6, 28.4, A], [13.7, 18, 8.2, 19.8, A], [13.7, 18, -17.6, -5, A], [10.9, 16.6, -25.4, -21.4, A], [10.9, 16.6, -25.4, -21.4, B],
        [14.3, 15.9, -0.9, 0.7, A], [14.3, 15.9, 4, 5.6, A], [16.2, 17.8, 21.2, 22.8, A], [16.6, 17.8, 1.3, 3.3, A],
      ]),
      [-13.8, -8.8, -33.5, -28.5, B],
    ];
  })(),
  // how high the ground is on the great stair and on the terrace of the hall (also for people who walk there by themselves)
  hill = (x, z) => {
    let a = Math.abs(x - JA.X), b = z - JA.Z;
    return b > 7.5 || b < -16 || a > (b > 1 ? 3.2 : 9.2) ? 0 : 3.6 * Math.min(1, (7.5 - b) / 6.5);
  },
  jaHere = (x, z) => Math.abs(x - JA.X) < 18.2 && z < JA.Z + 30.2 && z > JA.Z - 35,
  // the height of his feet at x, z when he comes from height y; null: there is no way
  jaStep = (x, z, y) => {
    if (walkable(x, z)) { let h = hill(x, z); if (Math.abs(h - y) < 0.5) return h; }
    let a = x - JA.X, b = z - JA.Z;
    for (let [x0, x1, z0, z1, h, H] of JAF) {
      if (a < x0 || a > x1 || b < z0 || b > z1) continue;
      if (H !== void 0) h += (H - h) * ((a - x0) / (x1 - x0));
      if (Math.abs(h - y) < 0.5 && !JANO.some((q) => a > q[0] && a < q[1] && b > q[2] && b < q[3] && Math.abs(q[4] - h) < 0.5)) return h;
    }
    return null;
  },
  jaY = () => S.ky ?? hill(S.x, S.z),
  // after every step: his height, and whether he is upstairs
  jaFeet = () => {
    if (S.up || S.climb) return;
    if (!jaHere(S.x, S.z) || S.home) return void (JA.was && ((S.ky = null), (JA.was = JA.on = 0)));
    let h = jaStep(S.x, S.z, jaY()) ?? hill(S.x, S.z);
    ((JA.was = 1), (S.ky = h || null), (JA.on = h > 0.6 ? 1 : 0));
  },
  stepSmoke = (t) => {
    for (let q of SMOKE) {
      let u = ((Math.floor(t * 8) / 8) * 0.16 + q.k) % 1;
      (q.m.position.set(q.x + Math.sin(u * 5 + q.k * 9) * 0.16 + u * 0.5, q.y + u * 2.6, q.z + Math.cos(u * 4 + q.k * 7) * 0.12), q.m.scale.setScalar(u < 0.75 ? 0.5 + u * 1.5 : (1 - u) * 6.5));
    }
  };
// the inside of halls is the same kit here and in Suzhou
var TEMPLEKIT = null;
function jingan(i, tools, sh, my) {
  let cx = -271, // the middle line on the old ground
    { PI, sin, cos, abs, max, min, round, hypot } = Math,
    { L: rnd, mn } = sh,
    // everything below is written from the middle line
    add = (g, m, x, ...r) => i.add(g, m, x + cx, ...r),
    cube = (c, w, h, d, x, ...r) => my.cube(c, w, h, d, x + cx, ...r),
    swept = (x, ...r) => sh.swept(x + cx, ...r),
    lantern = (x, ...r) => sh.lantern(x + cx, ...r),
    smallTree = (x, ...r) => my.smallTree(x + cx, ...r),
    bench = (x, ...r) => my.bench(x + cx, ...r),
    solid = (a, b, ...r) => tools.solid(a + cx, b + cx, ...r),
    block = (a, b, ...r) => tools.block(a + cx, b + cx, ...r),
    open = (a, b, ...r) => tools.open(a + cx, b + cx, ...r),
    post = (x, ...r) => tools.post(x + cx, ...r),
    ground = (id, a, b, ...r) => tools.ground(id, a + cx, b + cx, ...r),
    light = (x, y, z, r, k = 0.6) => LAMPLIGHT.push([x + cx, y, z, r, 1, 0.68, 0.38, k]),
    { plane, mat, flat, M } = i,
    W = PI / 2,
    G = { glow: 1 },
    CUT = { cut: 1, two: 1 },
    GOLD = { top: "gold", edge: "#B8822A", tip: "#FBE08A", knob: "#F6D266" },
    RED = "#7E3024",
    PALE = "#DDD2BC",
    A = 3.6, // the first floor
    B2 = 7.2, // the second
    E = 11.2, // where the wings begin
    O = 18, // the outside
    pic = (id, w, h, x, y, z, r = 0, g = G) => add(plane(id, w, h, { fit: 1 }), mat(id, g), x, y, z, r, { nc: 1 }),
    // a picture repeated: every per metres along the wall, n times on top of each other
    rep = (id, w, h, per, n, x, y, z, r = 0, g = {}) => {
      let p = new THREE.PlaneGeometry(w, h),
        q = p.attributes.uv,
        k = max(1, round(w / per));
      for (let e = 0; e < q.count; e++) q.setXY(e, q.getX(e) * k, q.getY(e) * n);
      return add(p, mat(id, g), x, y, z, r, { nc: 1 });
    },
    stone = (x0, x1, z0, z1, y0, y1, id = "ja_stone") => (add(i.box(id, x1 - x0, y1 - y0, z1 - z0), mat(id), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), solid(x0, x1, z0, z1, y0, y1)),
    slab = (id, x0, x1, z0, z1, y0, y1) => add(i.box(id, x1 - x0, y1 - y0, z1 - z0), mat(id, { keep: 1 }), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2),
    floor = (x0, x1, z0, z1, y) => (slab("ja_floor", x0, x1, z0, z1, y - 0.3, y), solid(x0, x1, z0, z1, y - 0.3, y)),
    // railings along x (at z) or along z (at x); white stone, or wood in front of the galleries
    railX = (a, b, z, y, wood) => rep(wood ? "ja_fret" : "ja_wheel", b - a, wood ? 0.9 : 0.78, 2, 1, (a + b) / 2, y + (wood ? 0.45 : 0.39), z, 0, { ...CUT, keep: 1 }),
    railZ = (x, a, b, y, wood) => rep(wood ? "ja_fret" : "ja_wheel", b - a, wood ? 0.9 : 0.78, 2, 1, x, y + (wood ? 0.45 : 0.39), (a + b) / 2, W, { ...CUT, keep: 1 }),
    // the edge of a stone floor: a pale band under the railing
    bandX = (a, b, z, y) => cube(PALE, b - a, 0.2, 0.14, (a + b) / 2, y - 0.06, z),
    bandZ = (x, a, b, y) => cube(PALE, 0.14, 0.2, b - a, x, y - 0.06, (a + b) / 2),
    // pictures on the four sides of a house: w along x, d along z
    four = (id, x, z, w, d, h, y, per, n = 1) => [[0, 0, d / 2, w], [W, w / 2, 0, d], [PI, 0, -d / 2, w], [-W, -w / 2, 0, d]].forEach(([r, a, b, l]) => rep(id, l, h, per, n, x + a + sin(r) * 0.02, y, z + b + cos(r) * 0.02, r, G)),
    column = (x, z, y, h, c = "#E8DCC0", r = 0.15) => (add(mn(r, r, h, 10), flat(c), x, y + h / 2, z), add(mn(r * 1.5, r * 1.7, 0.2, 10), flat("#CFC8BA"), x, y + 0.1, z)),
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
    },
    // one step of a stair that goes up sideways, with a light edge in front
    tread = (c, edge, s, a, b, z0, z1, y0, y1) => (cube(c, b - a, y1 - y0, z1 - z0, (s * (a + b)) / 2, (y0 + y1) / 2, (z0 + z1) / 2), cube(edge, 0.07, 0.05, z1 - z0 + 0.02, s * (a + 0.03), y1 - 0.015, (z0 + z1) / 2)),
    // a red tent on four legs
    tent = (x, z, w) => {
      for (let a of [-1, 1]) for (let b of [-1, 1]) cube("#E8E2D6", 0.07, 2.2, 0.07, x + a * (w / 2 - 0.08), 1.1, z + b * (w / 2 - 0.08));
      (add(mn(0.06, w * 0.76, 0.7, 4), flat("#C8342A"), x, 2.55, z, PI / 4), cube("#A82820", w + 0.06, 0.24, w + 0.06, x, 2.14, z));
      (cube("#8E2E22", w - 0.5, 0.8, 0.6, x, 0.4, z), cube("#E8B43C", w - 0.4, 0.05, 0.7, x, 0.82, z), [0, 1, 2, 3, 4].forEach((k) => cube(["#C8502E", "#F0C24A", "#E8E2D6"][k % 3], 0.18, 0.22, 0.3, x - w / 2 + 0.55 + (k * (w - 1.1)) / 4, 0.95, z)));
      (block(x - w / 2 - 0.2, x + w / 2 + 0.2, z - 0.7, z + 0.7), solid(x - w / 2, x + w / 2, z - w / 2, z + w / 2, 2, 2.9));
    },
    leaf = (x, y, z) => ["#E8B93A", "#F2CE58", "#D8A02E", "#F6DA78"][(Math.floor(x * 6 + 60) * 3 + Math.floor(y * 6) * 5 + Math.floor(z * 6 + 60) * 7) % 4],
    ginkgo = sculpt([[leaf, "o", 0, 1.3, 0, 1.5, 1.05, 1.5], [leaf, "o", 0.5, 2.3, 0.2, 1.1, 1, 1.1], [leaf, "o", -0.6, 2, -0.3, 1, 0.9, 1], [leaf, "o", 0, 3.1, 0, 0.75, 0.8, 0.75]], [-1.7, 1.7], 4, [-1.7, 1.7], 9),
    o2 = (s, a, b, ...r) => block(min(s * a, s * b), max(s * a, s * b), ...r),
    TEM = (TEMPLEKIT ||= temples(i, tools, sh, my, { pic: (id, w, h, x, ...r) => pic(id, w, h, x - cx, ...r), rep: (id, w, h, p, n, x, ...r) => rep(id, w, h, p, n, x - cx, ...r) }));

  // ================ the floors: the yard, the street in front, the plaza in the east, the pavement in the west
  (ground("ja_floor", -13.6, 13.6, -23.2, 30, 0.0225), ground("ja_floor", -19, 35, 30, 36, 0.0222), ground("ja_floor", O, 28.4, -46, 30, 0.0224), ground("ja_floor", 28.4, 35, 28, 30, 0.0223), ground("ja_floor", 28.4, 35, -46, -40, 0.0221), ground("ja_floor", -19, -O, -46, 30, 0.0226));
  (open(-13.3, 13.3, 1.3, 23.7), open(-13.3, 13.3, -22.9, -16.3), open(-19.1, 35.1, 30.35, 36.1), open(18.35, 27.6, -46.1, 36.1), open(27.5, 35.1, 28.35, 36.1), open(27.5, 35.1, -46.1, -40.35), open(-19.1, -18.35, -46.1, 36.1), open(-19.1, 18.5, -46.1, -45.95));
  (open(-1.25, 1.25, 23.6, 30.5), open(-2.9, 2.9, 0.6, 7.9), open(-8.9, 8.9, -15.7, 0.7), block(-1.05, 1.05, 1.1, 7.45));
  for (let s of [-1, 1]) {
    let o = (f, a, b, ...r) => f(min(s * a, s * b), max(s * a, s * b), ...r);
    (o(open, 9.5, 13.3, -22.9, 1.4), o(open, 4.5, 6.7, 23.6, 30.5), o(block, 2.95, 3.75, 0.95, 7.8), o(block, 1.05, 8.9, -20.3, -18.1));
  }
  // lotus flowers cut into the floor, on the way from the gate to the stair
  for (let z of [20.6, 9.9]) add(plane("ja_lotusfloor", 4, 4, { fit: 1 }), mat("ja_lotusfloor", { keep: 1 }), 0, 0.034, z, 0, { rx: -W, nc: 1 });

  // ================ the gate: pale stone with three ways through, a terrace on top with a golden hall and two small ones
  {
    let z0 = 24, z1 = 30, zm = 27, top = 3.1;
    for (let [a, b] of [[-O, -7], [-4.2, -1.55], [1.55, 4.2], [7, O]]) (stone(a, b, z0, z1, 0, top), cube("#A89E8A", b - a + 0.06, 0.34, z1 - z0 + 0.12, (a + b) / 2, 0.17, zm));
    (stone(-O, O, z0, z1, top, A - 0.12), slab("ja_floor", -O, O, z0, z1, A - 0.12, A), bandX(-O, O, z1 + 0.06, A), bandX(-E, E, z0 - 0.06, A));
    // the three arches, with their red doors open
    for (let [x, w] of [[0, 3.1], [-5.6, 2.8], [5.6, 2.8]]) {
      for (let [z, r] of [[z1 + 0.05, 0], [z0 - 0.05, PI]]) pic("ja_span", w, 1.1, x, top - 0.55, z, r, { ...G, ...CUT });
      for (let s of [-1, 1]) (cube("#8E2E22", 0.09, 2.75, 1.25, x + s * (w / 2 - 0.05), 1.4, z1 - 1, 0), pic("ja_door", 1.2, 2.7, x + s * (w / 2 - 0.11), 1.4, z1 - 1, -s * W));
      pic("ja_ceiling", w - 0.3, w - 0.3, x, top - 0.02, zm, 0).rotation.set(W, 0, 0);
    }
    for (let s of [-1, 1]) {
      for (let k = 0; k < 3; k++) (pic("ja_arch", 2, 2.45, s * (9 + k * 3.45), 1.42, z1 + 0.07, 0, { ...G, cut: 1 }), k < 1 && pic("ja_arch", 2, 2.45, s * 9.1, 1.42, z0 - 0.07, PI, { ...G, cut: 1 }));
      for (let k = 0; k < 2; k++) pic("ja_round", 0.9, 0.9, s * (10.72 + k * 3.45), 2.35, z1 + 0.06, 0, { ...G, cut: 1 });
      (pic("ja_round", 1.5, 1.5, s * (O + 0.05), 1.85, zm, s * W, { ...G, cut: 1 }), lantern(s * 2.15, 2.5, z1 + 0.5, 0.26), lantern(s * 3.6, 2.5, z1 + 0.5, 0.26));
      (railZ(s * (O - 0.08), z0, z1, A), bandZ(s * (O + 0.06), z0, z1, A));
      // a small golden house on each side: two storeys of roof
      let x = s * 12.5;
      (cube(RED, 2.2, 2.3, 2.2, x, A + 1.15, zm), four("ja_win", x, zm, 2.2, 2.2, 2.1, A + 1.1, 2.2), swept(x, zm, 4, 4, A + 2.25, 0.8, 0.6, 2, 0, GOLD));
      (cube(RED, 1.7, 1.3, 1.7, x, A + 3.3, zm), four("ja_win", x, zm, 1.7, 1.7, 1.1, A + 3.35, 1.7), swept(x, zm, 3.3, 3.3, A + 3.95, 1.5, 0.8, 0.3, 0, GOLD));
      for (let [y, r] of [[0.1, 0.26], [0.42, 0.18], [0.68, 0.1]]) ball(r, x, A + 5.45 + y, zm);
      solid(x - 1.1, x + 1.1, zm - 1.1, zm + 1.1, A, A + 5);
    }
    (railX(-O, O, z1 - 0.08, A), railX(-E, E, z0 + 0.08, A));
    // the hall on top, with the name of the temple. It stands a little back: in front of it is the place to look over the avenue
    let zh = 26.2;
    (cube(RED, 13, 3, 2.1, 0, A + 1.5, zh), rep("ja_win", 13, 2.7, 2.6, 1, 0, A + 1.4, zh + 1.07, 0, G), rep("ja_win", 13, 2.7, 2.6, 1, 0, A + 1.4, zh - 1.07, PI, G), solid(-6.5, 6.5, zh - 1.05, zh + 1.05, A, A + 5));
    for (let s of [-1, 1]) rep("ja_win", 2.1, 2.7, 2.1, 1, s * 6.52, A + 1.4, zh, s * W, G);
    for (let k = -2; k < 3; k++) for (let s of [-1, 1]) cube("#8E3A2A", 0.2, 2.9, 0.2, k * 2.6, A + 1.45, zh + s * 1.17);
    (rep("ja_eave", 13, 0.4, 1.2, 1, 0, A + 2.8, zh + 1.31, 0, G), rep("ja_eave", 13, 0.4, 1.2, 1, 0, A + 2.8, zh - 1.31, PI, G));
    (swept(0, zh, 15.4, 4.6, A + 2.95, 2.4, 1, 10.6, 0, GOLD), dragon(-5.2, A + 5.3, zh, -1, 1), dragon(5.2, A + 5.3, zh, 1, 1));
    for (let [y, r] of [[0, 0.32], [0.45, 0.22], [0.75, 0.13]]) ball(r, 0, A + 5.85 + y, zh);
    (cube("#3A1A14", 3.7, 1.2, 0.14, 0, A + 0.2, z1 + 0.22), pic("ja_sign", 3.56, 1.1, 0, A + 0.2, z1 + 0.31));
  }

  // ================ the wings on both sides of the yard: an arcade below, a terrace on top with a golden hall and a dark one
  for (let s of [-1, 1]) {
    let X = (a, b) => [min(s * a, s * b), max(s * a, s * b)],
      r = s < 0 ? W : -W, // looks into the yard
      xi = 13.6,
      xm = s * 15.85;
    (stone(...X(xi, O), -20, 24, 0, A - 0.3), floor(...X(E, O), -20, 24, A));
    // the arcade: columns and arches, lit doors behind them
    for (let k = 0; k <= 14; k++) { let z = -19.8 + k * 3.11; (cube(PALE, 0.42, A - 0.3, 0.42, s * (E + 0.22), (A - 0.3) / 2, z), cube("#A89E8A", 0.56, 0.3, 0.56, s * (E + 0.22), 0.15, z), post(s * (E + 0.22), z, 0.5)); k < 14 && rep("ja_span", 2.7, 0.95, 2.7, 1, s * (E + 0.22), A - 0.78, z + 1.555, W, { ...G, ...CUT }); }
    for (let k = 0; k < 14; k++) pic("ja_arch", 1.9, 2.35, s * (xi - 0.06), 1.25, -18.25 + k * 3.11, r, { ...G, cut: 1 });
    for (let z of [-15, -5.8, 3.5, 12.9, 19.1]) lantern(s * 12.4, 2.75, z, 0.2);
    // the railing on the side of the yard, open where the bridges come in
    for (let [a, b] of [[-20, -13.6], [-11.6, -2], [0, 24]]) railZ(s * (E + 0.08), a, b, A);
    bandZ(s * (E - 0.06), -20, 24, A);
    for (let [a, b] of [[-27, -17.3], [-5.3, 8.5], [19.5, 24]]) railZ(s * (O - 0.08), a, b, A);
    // the golden hall
    (cube(RED, 3.7, 2.6, 11, xm, A + 1.3, 14), four("ja_win", xm, 14, 3.7, 11, 2.35, A + 1.2, 2.4), solid(...X(14, 17.7), 8.5, 19.5, A, A + 4.6));
    for (let k = 0; k < 5; k++) cube("#8E3A2A", 0.18, 2.5, 0.18, s * 13.85, A + 1.25, 8.7 + k * 2.65);
    (swept(xm, 14, 12.8, 5.3, A + 2.55, 2.1, 0.9, 8.8, W, GOLD), dragon(xm, A + 4.6, 14 - 4.3, -1, 0.85, 1), dragon(xm, A + 4.6, 14 + 4.3, 1, 0.85, 1), ball(0.26, xm, A + 5.05, 14));
    // the dark one
    (cube(RED, 3.7, 2.6, 12, xm, A + 1.3, -11.3), four("ja_win", xm, -11.3, 3.7, 12, 2.35, A + 1.2, 2.4), solid(...X(14, 17.7), -17.3, -5.3, A, A + 4.4));
    for (let k = 0; k < 5; k++) cube("#8E3A2A", 0.18, 2.5, 0.18, s * 13.85, A + 1.25, -17.1 + k * 2.9);
    (swept(xm, -11.3, 13.8, 5.3, A + 2.55, 1.9, 0.9, 9.8, W), cube("#E8B43C", 0.28, 0.1, 9.8, xm, A + 4.72, -11.3));
    // the small gardens between them
    for (let [x, z, k] of [[15.1, -0.1, 1], [15.1, 4.8, 1], [17, 22, 0.8]]) {
      cube("#B8B2A6", 1.1, 0.5, 1.1, s * x, A + 0.25, z);
      cube("#5A4030", 0.14, 1.1 * k, 0.14, s * x, A + 0.5 + 0.55 * k, z);
      for (let q = 0; q < 7; q++) add(new THREE.IcosahedronGeometry((0.56 - q * 0.03) * k, 1), flat(["#3E6A3A", "#4E7A3C", "#5E8E44"][q % 3]), s * x + sin(q * 2.3) * 0.36 * k, A + (1.5 + (q % 4) * 0.28) * k, z + cos(q * 2.3) * 0.36 * k);
    }
    (cube("#8A5A38", 0.44, 0.07, 1.6, s * 17.2, A + 0.46, 2.3), cube("#5A5E66", 0.36, 0.42, 0.1, s * 17.2, A + 0.21, 1.7), cube("#5A5E66", 0.36, 0.42, 0.1, s * 17.2, A + 0.21, 2.9));
    for (let k = 0; k < 6; k++) cube(["#E8527A", "#F4F0EC", "#F2A040"][k % 3], 0.2, 0.2, 0.2, s * (14.75 + (k % 3) * 0.35), A + 0.58, k < 3 ? 0.35 : 5.25, k);

    // the outside: yellow walls with round windows, carvings, wooden balconies above
    for (let [a, b] of [[-27, 24]]) add(i.box("ochre", 0.1, A - 0.4, b - a), mat("ochre"), s * (O + 0.05), (A - 0.4) / 2, (a + b) / 2);
    (cube("#A89E8A", 0.2, 0.4, 51, s * (O + 0.08), 0.2, -1.5), cube(RED, 0.18, 0.3, 51, s * (O + 0.08), A - 0.3, -1.5), rep("ja_eave", 51, 0.4, 1.2, 1, s * (O + 0.19), A - 0.68, -1.5, s * W, G));
    for (let z of [-22, -16, -10, 6, 12, 18]) pic("ja_round", 1.5, 1.5, s * (O + 0.13), 1.75, z, s * W, { ...G, cut: 1 });
    pic("ja_deer", 2.4, 2.4, s * (O + 0.14), 1.8, -2, s * W, { ...G, cut: 1 });
    for (let z of [-19, -6, 2, 15]) (cube("#8E2E22", 0.2, 2.6, 0.3, s * (O + 0.1), 1.6, z), lantern(s * (O + 0.42), 2.3, z, 0.2));
    bandZ(s * (O + 0.06), -27, 24, A);
  }

  // ================ the great stair, and the hall on its terrace
  {
    let Y = A, z = -8.5, n = 24, w = 14, d = 11, H = 6.6;
    // the terrace: stone with closed arches, a floor, railings; bridges lead over to the wings
    (stone(-9.2, 9.2, -16, 1, 0, Y - 0.3), floor(-9.2, 9.2, -16, 1, Y), bandX(-9.2, 9.2, 1.06, Y), bandX(-9.2, 9.2, -16.06, Y));
    for (let s of [-1, 1]) {
      let X = (a, b) => [min(s * a, s * b), max(s * a, s * b)];
      (railX(...X(3.3, 9.2), 0.92, Y), bandZ(s * 9.26, -16, 1, Y));
      for (let [a, b] of [[-16, -13.6], [-11.6, -2], [0, 1]]) railZ(s * 9.12, a, b, Y);
      (pic("ja_arch", 1.9, 2.35, s * 5, 1.3, 1.07, 0, { ...G, cut: 1 }), pic("ja_round", 1.5, 1.5, s * 7.7, 1.8, 1.07, 0, { ...G, cut: 1 }));
      for (let q of [-14.9, -9.3, -6.6, -3.9]) pic("ja_arch", 1.9, 2.35, s * 9.27, 1.3, q, s * W, { ...G, cut: 1 });
      // two bridges, and under each a round gate
      for (let q of [-1, -12.6]) {
        (floor(...X(9.2, E), q - 1, q + 1, Y), railX(...X(9.2, E), q - 0.94, Y), railX(...X(9.2, E), q + 0.94, Y), bandX(...X(9.2, E), q + 1.06, Y), bandX(...X(9.2, E), q - 1.06, Y));
        for (let [e, r] of [[0.1, 0], [-0.1, PI]]) pic("ja_moon", 2, Y - 0.32, s * 10.2, (Y - 0.3) / 2, q + e, r, { ...G, cut: 1 });
        pic("ja_seal", 1.4, 0.5, s * 10.2, 2.68, q + 0.13);
        (o2(s, 9.2, 9.7, q - 0.4, q + 0.4), o2(s, 10.7, 11.5, q - 0.4, q + 0.4));
      }
      // the stair: on both sides of the carved dragon
      for (let k = 0; k < n; k++) slab("ja_step", ...X(0.8, 3.2), 1, 7.5 - (k * 6.5) / n, k ? ((k - 0.35) * Y) / n : 0, ((k + 0.65) * Y) / n);
      let m = cube("#F4F2EC", 0.2, 0.7, hypot(Y, 6.5), s * 3.3, Y / 2 + 0.34, 4.25);
      m.rotation.x = Math.atan2(Y, 6.5);
      for (let k = 0; k < 6; k++) { let q = 7.5 - k * 1.3, y = (k * Y) / 5; (cube("#F4F2EC", 0.28, 1.05, 0.28, s * 3.3, y + 0.5, q), add(new THREE.SphereGeometry(0.17, 8, 6), flat("#F4F2EC"), s * 3.3, y + 1.14, q)); }
    }
    {
      let l = hypot(Y, 6.5), t = Math.atan2(Y, 6.5), m = cube("#B8B0A0", 1.62, 0.3, l, 0, Y / 2 - 0.02, 4.25);
      m.rotation.x = t;
      add(plane("ja_dragon", 1.6, l, { fit: 1 }), mat("ja_dragon", { keep: 1 }), 0, Y / 2 + 0.165, 4.25, 0, { rx: -W + t, nc: 1 });
      solid(-3.4, 3.4, 1, 4, 0, Y / 2);
    }
    railX(-9.2, 9.2, -15.92, Y);
    // the hall. Its inside comes from Suzhou (39-suzhou-temples), with a silver Buddha
    TEM.shell(cx, z, w, d, Y, H, [3.2, 3.5], 0, RED);
    HALLS.pop(); // the camera here has rules of its own (42-temple-camera)
    (TEM.greatRoom(cx, z, w - 0.7, d - 0.7, Y, H, 1), TEM.adorn(cx, z, w - 0.7, d - 0.7, Y, H, 3.2, 0));
    for (let s of [-1, 1]) {
      for (let k of [0, 1]) pic("ja_door", 2.6, 3.8, s * (2.98 + k * 2.68), Y + 1.95, -2.94);
      for (let r of [-W, W]) pic("ja_door", 1.3, 3.4, s * 1.53 + (r > 0 ? 0.02 : -0.02), Y + 1.75, -3.95, r);
      rep("ja_win", d, 5.8, 2.6, 2, s * 7.03, Y + 3.2, z, s * W, G);
      for (let x of [2.2, 4.9, 7.6]) (column(s * x, -1.3, Y, H, "#9E3426", 0.2), post(s * x, -1.3, 0.45));
      lantern(s * 3.55, Y + 4.1, -1.3, 0.34);
    }
    (rep("ja_win", w, 5.8, 2.6, 2, 0, Y + 3.2, z - d / 2 - 0.03, PI, G), rep("ja_eave", w, 0.9, 1.6, 1, 0, Y + 4.4, -2.93, 0, G), rep("ja_win", w, 1.6, 2.6, 1, 0, Y + 5.7, -2.93, 0, G));
    (cube("#5E241C", 16, 0.5, 0.24, 0, Y + H - 0.35, -1.3), rep("ja_eave", 16, 0.5, 1.2, 1, 0, Y + H - 0.35, -1.16, 0, G));
    swept(0, z + 0.3, 19, 16, Y + H + 0.05, 2.1, 1.1, 12, 0, GOLD);
    let y2 = Y + H + 1.9;
    (cube(RED, 11.4, 2.4, 6.6, 0, y2, z), four("ja_eave", 0, z, 11.4, 6.6, 1, y2 + 0.65, 1.8), four("ja_win", 0, z, 11.4, 6.6, 0.95, y2 - 0.35, 2.6));
    (cube("#141C34", 3.6, 1.05, 0.16, 0, y2 + 0.15, z + 4), pic("ja_hall", 3.45, 0.91, 0, y2 + 0.15, z + 4.1));
    (swept(0, z, 15.4, 10.6, y2 + 1.15, 4, 1.4, 8.6, 0, GOLD), cube("#E8B43C", 8.6, 0.6, 0.3, 0, y2 + 5.35, z), dragon(-4.4, y2 + 5.2, z, -1, 1.6), dragon(4.4, y2 + 5.2, z, 1, 1.6));
    for (let [y, r] of [[0, 0.44], [0.6, 0.32], [1.05, 0.2]]) ball(r, 0, y2 + 6 + y, z);
    (solid(-7, 7, -14, -3, Y + H, y2 + 5), solid(-9, 9, -16, -1, Y + H, Y + H + 1.2));
  }

  // ================ behind the hall: a house with two galleries, two stairs, and a golden tower at each end
  {
    (stone(-O, O, -27, -23.2, 0, A - 0.3), stone(-O, -13.6, -23.2, -20, 0, A - 0.3), stone(13.6, O, -23.2, -20, 0, A - 0.3));
    // the floors. In the upper one a hole for each stair
    (floor(-E, E, -27, -20, A), floor(-2, 2, -23.2, -20, B2));
    (cube(RED, E * 2, 7.1, 3.8, 0, A + 3.55, -25.1), solid(-E, E, -27, -23.2, A, 13));
    for (let y of [A, B2]) (rep("ja_win", E * 2, 3.1, 2.5, 1, 0, y + 1.58, -23.17, 0, G), rep("ja_win", E * 2, 3.1, 2.5, 1, 0, y + 1.58, -27.03, PI, G));
    for (let k = 0; k < 7; k++) pic("ja_arch", 1.9, 2.35, (k - 3) * 3.1, 1.25, -23.13, 0, { ...G, cut: 1 });
    (railX(-7, 7, -20.06, A, 1), railX(-E, E, -20.06, B2, 1), cube("#8E3A2A", E * 2, 0.26, 0.16, 0, B2 - 0.14, -19.95), cube(PALE, E * 2, 0.2, 0.14, 0, A - 0.06, -19.94));
    (cube("#8E3A2A", E * 2, 0.3, 0.2, 0, 10.55, -20.2), rep("ja_eave", E * 2, 0.34, 1.2, 1, 0, 10.5, -20.08, 0, G));
    (swept(0, -23.4, E * 2 - 0.4, 8.6, 10.7, 2.6, 0.8, 17, 0, GOLD), dragon(-8.4, 13.2, -23.4, -1, 1), dragon(8.4, 13.2, -23.4, 1, 1), ball(0.34, 0, 13.8, -23.4));
    for (let s of [-1, 1]) {
      let X = (a, b) => [min(s * a, s * b), max(s * a, s * b)], n = 24, x = s * 14.6, z = -23.4;
      (floor(...X(2, 8), -21.8, -20, B2), floor(...X(8, E), -23.2, -20, B2), floor(...X(E, O), -27, -20, A), floor(...X(E, O), -27, -20, B2));
      for (let q of [0.25, 3.1, 5.95, 8.9, 11]) { q > 9 || (column(s * (q + 1.6), -20.25, 0, A - 0.3, PALE, 0.17), post(s * (q + 1.6), -20.25, 0.42)); for (let y of [A, B2]) column(s * (q > 9 ? 10.95 : q + 1.6), -20.25, y, 3.3, "#E8DCC0", 0.13); }
      // from the back yard to the first gallery
      for (let k = 0; k < n; k++) tread("#C9C1B2", "#EDE8DC", s, 1.2 + (k * 5.8) / n, 7, -20, -18.4, k ? ((k - 0.35) * A) / n : 0, ((k + 0.65) * A) / n);
      (floor(...X(7, 8.6), -20, -18.4, A), stone(...X(7, 8.6), -19.99, -18.42, 0, A - 0.3), railX(...X(7, 8.6), -18.46, A, 1), railZ(s * 8.54, -20, -18.4, A, 1), railX(...X(8.6, E), -20.06, A, 1), solid(...X(3, 7), -20, -18.4, 0, 1.6));
      for (let q of [-18.46, -19.94]) { let m = cube("#F4F2EC", hypot(5.8, A), 0.14, 0.16, s * 4.1, A / 2 + 0.86, q); m.rotation.z = s * Math.atan2(A, 5.8); for (let k = 0; k < 6; k++) cube("#F4F2EC", 0.14, 0.95, 0.14, s * (1.3 + k * 1.12), 0.06 + ((k * 1.12) / 5.8) * A + 0.42, q); }
      // in the gallery from the first to the second
      for (let k = 0; k < n; k++) tread("#7E3024", "#B0603A", s, 2 + (k * 6) / n, 8, -23.15, -21.85, A + (k ? ((k - 0.35) * A) / n : 0), A + ((k + 0.65) * A) / n);
      { let m = cube("#8E3A2A", hypot(6, A), 0.12, 0.12, s * 5, A * 1.5 + 0.9, -21.82); m.rotation.z = s * Math.atan2(A, 6); for (let k = 0; k < 6; k++) cube("#8E3A2A", 0.1, 0.9, 0.1, s * (2.15 + k * 1.14), A + ((k * 1.14) / 6) * A + 0.5, -21.82); }
      (railX(...X(2, 8), -21.72, B2, 1), railZ(s * 1.96, -23.2, -21.75, B2, 1));
      // the house reaches to the tower: no gap between them, in there no camera could hang
      (cube(RED, 1.8, 7.1, 3.3, s * 12, A + 3.55, z), solid(...X(E - 0.1, 12.9), z - 1.65, z + 1.65, A, 10.7));
      for (let y of [A, B2]) for (let [b, r] of [[z + 1.67, 0], [z - 1.67, PI]]) rep("ja_win", 1.65, 3.1, 1.65, 1, s * 12.02, y + 1.58, b, r, G);
      // the tower: three storeys, a balcony round the lower two
      (cube(RED, 3.5, 9.6, 3.5, x, A + 4.8, z), solid(x - 1.75, x + 1.75, z - 1.75, z + 1.75, A, 15.5));
      for (let y of [A, B2]) four("ja_win", x, z, 3.5, 3.5, 3.1, y + 1.58, 1.75);
      (swept(x, z, 7.2, 7.2, 10.55, 0.9, 0.7, 4, 0, GOLD), four("ja_win", x, z, 3.5, 3.5, 1.7, 12.3, 1.75), swept(x, z, 6.4, 6.4, 13.15, 2.4, 1, 0.4, 0, GOLD));
      for (let [y, r] of [[0.1, 0.4], [0.6, 0.28], [1, 0.16]]) ball(r, x, 15.6 + y, z);
      add(mn(0.03, 0.07, 1.2, 6), flat("#F6D266", G), x, 17.3, z);
      for (let [a, b] of [[E + 0.15, -20.25], [O - 0.2, -20.25], [O - 0.2, -26.75], [E + 0.15, -26.75]]) column(s * a, b, B2, 3.4, "#E8DCC0", 0.12);
      for (let [a, b] of [[O - 0.2, -20.25], [O - 0.2, -26.75]]) column(s * a, b, A, 3.3, "#E8DCC0", 0.12);
      (railX(...X(E, O), -26.92, A), railZ(s * (O - 0.08), -27, -20, B2, 1), railX(...X(E, O), -20.06, B2, 1));
      s > 0 ? railX(E, O, -26.94, B2, 1) : railX(-O, -14.9, -26.94, B2, 1);
      (bandX(...X(E, O), -27.06, A), cube("#8E3A2A", O - E, 0.26, 0.16, s * (E + O) / 2, B2 - 0.14, -19.95), cube("#8E3A2A", 0.16, 0.26, 7, s * (O + 0.05), B2 - 0.14, -23.5), cube("#8E3A2A", O - E, 0.26, 0.16, s * (E + O) / 2, B2 - 0.14, -27.05));
      lantern(s * 9.6, B2 - 0.75, -20.9, 0.2);
    }
  }

  // ================ the pagoda: dark storeys, a crown of golden petals and five golden spires. A balcony goes round it
  {
    let x = -11.3, z = -31, ORE = ["#E8B43C", "#C8902A", "#F6D266"];
    for (let k = 0; k < 4; k++) {
      let w = 4.4 - k * 0.16, y = k * 3.6;
      (cube(RED, w, 3.3, w, x, y + 1.65, z), four("ja_win", x, z, w, w, 3, y + 1.58, 2.2), k === 1 || swept(x, z, w + (k ? 2 : 1.6), w + (k ? 2 : 1.6), y + 3.2, 0.7, 0.6, w - 0.2, 0, { ...GOLD, top: k === 3 ? "gold" : "tile" }));
      k > 2 && rep("ja_fret", w + 0.8, 0.7, 1.6, 1, x, y + 0.62, z + w / 2 + 0.42, 0, CUT);
    }
    // the balcony
    for (let [a, b, c, d] of [[-14.9, -7.7, -28.7, -27], [-14.9, -7.7, -34.6, -33.3], [-14.9, -13.6, -33.3, -28.7], [-9, -7.7, -33.3, -28.7]]) floor(a, b, c, d, B2);
    (railZ(-14.82, -34.6, -27, B2, 1), railZ(-7.78, -34.6, -27, B2, 1), railX(-14.9, -7.7, -34.52, B2, 1));
    (cube("#8E3A2A", 7.3, 0.26, 0.14, x, B2 - 0.14, -34.65), cube("#8E3A2A", 0.14, 0.26, 7.6, -14.95, B2 - 0.14, -30.8), cube("#8E3A2A", 0.14, 0.26, 7.6, -7.65, B2 - 0.14, -30.8));
    for (let a of [-14.6, -8]) for (let b of [-27.6, -34.3]) cube("#8E3A2A", 0.24, B2 - 0.3, 0.24, a, (B2 - 0.3) / 2, b);
    cube("#8A5A18", 3.2, 1, 3.2, x, 14.9, z, 0, G);
    let petals = add(mn(3.25, 2.4, 1.5, 4), flat("#C08A28", G), x, 16.1, z, PI / 4);
    petals.castShadow = !0;
    for (let r of [0, W, PI, -W]) { let m = rep("ja_lotus", 4.35, 1.56, 1.45, 1, x + sin(r) * 2.06, 16.12, z + cos(r) * 2.06, r, G); m.rotation.x = 0.37; }
    (cube("#F6D266", 4.8, 0.28, 4.8, x, 16.98, z, 0, G), cube("#C8902A", 3.9, 2.9, 3.9, x, 18.5, z, 0, G), four("ja_tier", x, z, 3.9, 3.9, 2.9, 18.5, 1.3), cube("#F6D266", 4.25, 0.26, 4.25, x, 20.05, z, 0, G));
    let spire = (dx, dz, y, w, h, n) => {
      for (let k = 0; k < n; k++) { let q = w * (1 - k / n) ** 0.85 + 0.12, e = h / n; (cube(ORE[k % 2], q, e, q, x + dx, y + (k + 0.5) * e, z + dz, 0, G), cube(ORE[2], q + 0.1, e * 0.22, q + 0.1, x + dx, y + (k + 0.9) * e, z + dz, 0, G)); }
      (ball(w * 0.13, x + dx, y + h + w * 0.08, z + dz), add(mn(0.015, w * 0.05, w * 0.9, 6), flat("#FBE08A", G), x + dx, y + h + w * 0.55, z + dz));
    };
    spire(0, 0, 20.15, 2.4, 7.6, 14);
    for (let a of [-1, 1]) for (let c of [-1, 1]) spire(a * 1.62, c * 1.62, 20.15, 0.86, 3.5, 8);
    solid(x - 2.2, x + 2.2, z - 2.2, z + 2.2, 0, 28);
  }

  // ================ the big dark roof behind, the yellow wall round the back, a garden in between
  {
    let wall = (x0, x1, z0, z1) => {
      let w = x1 - x0, d = z1 - z0;
      (add(i.box("ochre", w, 2.6, d), mat("ochre"), (x0 + x1) / 2, 1.3, (z0 + z1) / 2), i.eave((x0 + x1) / 2 + cx, 2.62, (z0 + z1) / 2, max(w, d), d > w ? W : 0, "tile", 0.42), solid(x0, x1, z0, z1, 0, 3));
    };
    (wall(-O, -O + 0.4, -45.6, -27), wall(O - 0.4, O, -45.6, -27), wall(-O, O, -45.9, -45.5));
    for (let z of [-30, -34.5, -39, -43]) for (let s of [-1, 1]) pic("ja_round", 1.35, 1.35, s * (O + 0.06), 1.5, z, s * W, { ...G, cut: 1 });
    for (let x of [-14, -8, -2, 4, 10, 15]) pic("ja_round", 1.35, 1.35, x, 1.5, -45.96, PI, { ...G, cut: 1 });
    add(i.box("ja_floor", 2 * O, 0.1, 18.4), mat("ja_floor"), 0, -0.02, -36.2);
    (cube(RED, 17, 7, 5.4, 6, 3.5, -32.3), four("ja_win", 6, -32.3, 17, 5.4, 6.4, 3.6, 2.6, 2), swept(6, -32.3, 20, 8.4, 7, 3.4, 1, 13), solid(-2.5, 14.5, -35, -29.6, 0, 10));
    for (let [x, z] of [[-5.3, -30], [-5.5, -34], [16.2, -29.5], [-16.4, -36.5]]) (cube("#5A4030", 0.2, 1.8, 0.2, x, 0.9, z), [0, 1, 2, 3, 4, 5].forEach((q) => add(new THREE.IcosahedronGeometry(0.85 - q * 0.05, 1), flat(["#3E6A3A", "#4E7A3C", "#5E8E44"][q % 3]), x + sin(q * 2.2) * 0.5, 2 + (q % 4) * 0.45, z + cos(q * 2.2) * 0.5)));
    // the town right behind it: glass and copper, white flats
    let tower = (x, z, w, d, h, sides, per, fl, top) => {
      (cube(top, w - 0.1, h, d - 0.1, x, h / 2, z), solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0, h));
      [[0, 0, d / 2, w], [W, w / 2, 0, d], [PI, 0, -d / 2, w], [-W, -w / 2, 0, d]].forEach(([r, a, b, l], k) => rep(sides[k % sides.length], l, h, per, round(h / fl), x + a, h / 2, z + b, r, G));
    };
    (tower(-10.6, -41.4, 9, 7.4, 46, ["ja_teal", "ja_copper"], 4, 3, "#B8783E"), tower(-10.6, -41.4, 6, 5, 50, ["ja_copper"], 3, 3, "#B8783E"));
    (tower(1, -41.6, 9, 6.6, 31, ["ja_flat"], 4, 1.5, "#D8D8D6"), tower(1, -41.6, 4, 4, 33.5, ["ja_flat"], 4, 1.5, "#D8D8D6"), tower(11.6, -41.6, 9, 6.6, 24, ["ja_flat"], 4, 1.5, "#D8D8D6"));
  }

  // ================ the yard: the great burner with two roofs and bells, tall round ones, small ones, yellow ginkgo trees
  {
    let B = "#4A5652", D = "#33403E", L = "#66746C",
      smoke = (x, y, z, n) => { for (let k = 0; k < n; k++) { let m = cube("#F4F2EC", 0.15, 0.15, 0.15, x, y, z, 0, { nc: 1, glow: 1 }); ((m.free = 1), SMOKE.push({ m, x: x + cx + (n > 1 ? (k / (n - 1) - 0.5) * 1.3 : 0), y: y + (k % 3) * 0.2, z, k: (k / n + x * 0.07 + 2) % 1 })); } };
    // the great one: a square pot on lion feet, two roofs on columns, a bell on every corner
    {
      let z = 14.2, lid = (w, d, y, h) => {
        let m = add(mn(0.34, 0.72, h, 4), flat(B), 0, y + h / 2, z, PI / 4);
        (m.scale.set(w, 1, d), cube(L, w + 0.1, 0.1, d + 0.1, 0, y, z));
        for (let a of [-1, 1]) for (let b of [-1, 1]) (cube(L, 0.18, 0.34, 0.18, a * w * 0.5, y + 0.16, z + b * d * 0.5, PI / 4), add(mn(0.05, 0.1, 0.17, 7), flat("#D8A032"), a * (w * 0.5 - 0.04), y - 0.2, z + b * (d * 0.5 - 0.04)));
      };
      (cube("#A89E8A", 3.3, 0.16, 2.3, 0, 0.08, z), cube("#C6B89E", 3, 0.2, 2, 0, 0.26, z));
      for (let a of [-1, 1]) for (let b of [-1, 1]) (cube(B, 0.34, 0.6, 0.34, a * 1, 0.64, z + b * 0.58), add(new THREE.SphereGeometry(0.24, 8, 6), flat(L), a * 1.05, 0.86, z + b * 0.66));
      (cube(B, 2.5, 0.95, 1.55, 0, 1.35, z), cube(L, 2.7, 0.14, 1.75, 0, 1.87, z), cube(L, 2.56, 0.08, 1.61, 0, 0.94, z), cube("#C8BEA8", 2.3, 0.04, 1.35, 0, 1.95, z));
      for (let [q, r] of [[0.8, 0], [-0.8, PI]]) pic("ja_burn", 1.9, 0.57, 0, 1.38, z + q, r);
      for (let s of [-1, 1]) (cube(L, 0.16, 0.9, 0.16, s * 1.42, 2.1, z - 0.34), cube(L, 0.16, 0.9, 0.16, s * 1.42, 2.1, z + 0.34), cube(L, 0.18, 0.16, 0.84, s * 1.42, 2.6, z));
      for (let a of [-1, 1]) for (let b of [-1, 1]) (cube(D, 0.13, 1.5, 0.13, a * 1.05, 2.66, z + b * 0.6), cube(D, 0.11, 0.8, 0.11, a * 0.72, 4.16, z + b * 0.4));
      for (let k = 0; k < 15; k++) { let a = -0.98 + k * 0.14, q = z + (rnd(k, 1, 3) - 0.5) * 0.9; (cube("#C8502E", 0.03, 0.42, 0.03, a, 2.16, q, 0, { nc: 1 }), cube("#FFD070", 0.05, 0.06, 0.05, a, 2.4, q, 0, { nc: 1, glow: 1 })); }
      (lid(3.2, 2.2, 3.42, 0.55), cube("#F08A3A", 1.1, 0.5, 0.56, 0, 4.15, z, 0, G), lid(2.5, 1.7, 4.6, 0.7), add(mn(0.05, 0.22, 0.5, 8), flat(L), 0, 5.5, z), ball(0.17, 0, 5.85, z));
      (block(-1.85, 1.85, z - 1.35, z + 1.35), solid(-1.4, 1.4, z - 0.9, z + 0.9, 0, 5.6), smoke(0, 2.5, z + 0.3, 7), smoke(0, 4.9, z - 0.3, 4));
    }
    // the two tall round ones
    for (let x of [-7.6, 7.6]) {
      let z = 15.4, oct = (a, b, h, y, c) => add(mn(a, b, h, 8), flat(c), x, y, z, PI / 8),
      cap = (r, y) => {
        (oct(r * 0.35, r, r * 0.42, y + r * 0.21, B), oct(r + 0.03, r + 0.03, 0.07, y, L));
        for (let k = 0; k < 8; k++) { let a = (k * PI) / 4 + PI / 8; (cube(D, 0.09, 0.17, 0.09, x + sin(a) * (r + 0.04), y + 0.12, z + cos(a) * (r + 0.04), a), cube("#D8A032", 0.06, 0.1, 0.06, x + sin(a) * (r + 0.05), y - 0.12, z + cos(a) * (r + 0.05), a)); }
      };
    (oct(1.6, 1.7, 0.2, 0.1, D), oct(1.42, 1.5, 0.36, 0.38, B), oct(1.6, 1.6, 0.12, 0.6, L));
    // three legs with lion heads carry the round pot
    for (let k = 0; k < 3; k++) {
      let a = (k * 2 * PI) / 3 + PI / 3,
        px = x + sin(a),
        q = z + cos(a);
      (add(mn(0.17, 0.22, 0.8, 8), flat(B), x + sin(a) * 0.95, 1.05, z + cos(a) * 0.95), add(new THREE.SphereGeometry(0.3, 8, 7), flat(L), px, 1.42, q), cube("#D8A032", 0.26, 0.07, 0.07, x + sin(a) * 1.28, 1.46, z + cos(a) * 1.28, a));
    }
    let pot = add(new THREE.SphereGeometry(1.12, 16, 12), flat(B), x, 1.85, z);
    pot.scale.y = 0.72;
    (add(mn(1.14, 1.14, 0.09, 16), flat(L), x, 1.98, z), add(mn(1.16, 0.95, 0.2, 16), flat(L), x, 2.6, z), pic("ja_burn", 1.15, 0.36, x, 1.86, z + 1.15), pic("ja_burn", 1.15, 0.36, x, 1.86, z - 1.15, PI));
    for (let s of [-1, 1]) (cube(B, 0.14, 0.9, 0.42, x + s * 1.18, 2.85, z), cube(L, 0.2, 0.14, 0.5, x + s * 1.18, 3.34, z));
    // little roofs on top of each other, with fire light in between
    for (let [y, r] of [[2.7, 0.72], [3.75, 0.58], [4.65, 0.45]]) {
      (oct(r * 0.7, r * 0.7, 0.75, y + 0.38, "#F08A3A").material = flat("#F08A3A", G));
      for (let k = 0; k < 8; k++) { let a = (k * PI) / 4 + PI / 8; cube(D, 0.1, 0.78, 0.1, x + sin(a) * r * 0.78, y + 0.38, z + cos(a) * r * 0.78, a); }
      cap(r + 0.42, y + 0.78);
    }
    (oct(0.05, 0.24, 0.6, 5.95, B), add(new THREE.SphereGeometry(0.15, 8, 7), flat("#D8A032", G), x, 6.3, z));
    (post(x, z, 1.95), solid(x - 1, x + 1, z - 1, z + 1, 0, 6.2));
      smoke(x, 3.4, z + 0.3, 3);
    }
    for (let s of [-1, 1]) {
      // small ones with a roof, full of burning sticks
      let x = s * 4.3, z = 18.9;
      for (let a of [-0.42, 0.42]) for (let c of [-0.28, 0.28]) (cube(D, 0.1, 0.6, 0.1, x + a, 0.3, z + c), cube(D, 0.08, 1, 0.08, x + a, 1.35, z + c));
      (cube(B, 1.15, 0.36, 0.8, x, 0.74, z), cube(L, 1.25, 0.08, 0.9, x, 0.94, z), cube("#C8BEA8", 1, 0.04, 0.64, x, 0.99, z));
      for (let k = 0; k < 9; k++) { let a = x - 0.4 + k * 0.1, c = z + (rnd(k, s, 3) - 0.5) * 0.44; (cube("#C8502E", 0.025, 0.36, 0.025, a, 1.18, c, 0, { nc: 1 }), cube("#FFD070", 0.04, 0.05, 0.04, a, 1.38, c, 0, { nc: 1, glow: 1 })); }
      (add(mn(0.3, 1, 0.42, 4), flat(B), x, 2.05, z, PI / 4), add(mn(1.03, 1.03, 0.07, 4), flat(L), x, 1.85, z, PI / 4), add(mn(0.1, 0.5, 0.3, 4), flat(D), x, 2.38, z, PI / 4), post(x, z, 0.95), solid(x - 0.6, x + 0.6, z - 0.45, z + 0.45, 0, 2.3), smoke(x, 1.5, z, 2));
      // golden lions on posts beside the stair, and the ginkgo trees
      (pillar(s * 4.9, 8.6, 2.1, 0.24, 0.72), post(s * 4.9, 8.6, 0.55));
      (cube("#B8B2A6", 1.7, 0.42, 1.7, s * 7.7, 0.21, 4.9), cube("#6E5A40", 1.4, 0.04, 1.4, s * 7.7, 0.43, 4.9), add(mn(0.13, 0.2, 2.6, 7), flat("#6A4E38"), s * 7.7, 1.6, 4.9), add(ginkgo, i.M({ dith: 1, tree: 1 }), s * 7.7, 2, 4.9, s), block(s * 7.7 - 1.15, s * 7.7 + 1.15, 3.75, 6.05));
      (TREES.add(solid(s * 7.7 - 1.7, s * 7.7 + 1.7, 3.2, 6.6, 2.2, 5.4)));
      // green in stone boxes between the columns
      for (let q of [10.5, 22.6]) {
        (cube("#B8B2A6", 0.8, 0.46, 0.8, s * 10.1, 0.23, q), block(s * 10.1 - 0.65, s * 10.1 + 0.65, q - 0.65, q + 0.65));
        for (let k = 0; k < 6; k++) add(new THREE.IcosahedronGeometry(0.36 - k * 0.03, 1), flat(["#3E6A3A", "#4E7A3C", "#5E8E44"][k % 3]), s * 10.1 + sin(k * 2.2) * 0.14, 0.65 + k * 0.2, q + cos(k * 2.2) * 0.14);
      }
      tent(s * 8.9, 20, 2.2);
    }
  }

  // ================ in front of the gate, and the plaza in the east with its trees, red tents and the tall pillar
  for (let s of [-1, 1]) {
    TEM.lion(cx + s * 3, 31.9, 0, s);
    for (let x of [8.9, 14.2]) (smallTree(s * x, 34.3, x), cube("#B8B2A6", 1.9, 0.36, 0.5, s * (x + 2.4), 0.18, 31.1), [0, 1, 2, 3, 4, 5].forEach((k) => cube(["#E8527A", "#F4F0EC", "#F2A040"][k % 3], 0.22, 0.24, 0.22, s * (x + 1.7 + k * 0.28), 0.46, 31.1, k)), block(min(s * (x + 1.4), s * (x + 3.4)) - 0.3, max(s * (x + 1.4), s * (x + 3.4)) + 0.3, 30.3, 31.7));
    // a stone lantern with a golden ball
    (cube("#C9C3B6", 0.5, 0.3, 0.5, s * 7.6, 0.15, 31.3), cube("#C9C3B6", 0.2, 0.9, 0.2, s * 7.6, 0.7, 31.3), cube("#FFE6A0", 0.34, 0.34, 0.34, s * 7.6, 1.3, 31.3, 0, G), cube("#B0A998", 0.6, 0.12, 0.6, s * 7.6, 1.53, 31.3), ball(0.14, s * 7.6, 1.7, 31.3), post(s * 7.6, 31.3, 0.55));
  }
  for (let k = 0; k < 8; k++) (smallTree(25, -37 + k * 8.4, k), k % 2 && bench(25, -32.8 + k * 8.4, W));
  for (let z of [-24, -12, 0, 12]) tent(20.3, z, 2);
  (cube("#F0EEEA", 2.6, 2.5, 1.8, 23.4, 1.25, 32.4), cube("#D8D6D0", 2.9, 0.14, 2.1, 23.4, 2.56, 32.4), cube("#5A6672", 1.7, 0.9, 0.04, 23.4, 1.6, 33.32), cube("#C8403A", 2.64, 0.2, 1.84, 23.4, 2.3, 32.4), block(21.8, 25, 31.2, 33.6), solid(22.1, 24.7, 31.5, 33.3, 0, 2.6));
  (pillar(19.6, 33.2, 7, 0.42, 1.35), post(19.6, 33.2, 0.85), solid(18.9, 20.3, 32.5, 33.9, 0, 9));
  for (let r of [0, W, PI, -W]) pic("ja_pillar", 0.58, 2.8, 19.6 + sin(r) * 0.46, 4, 33.2 + cos(r) * 0.46, r);

  // ================ the shopping house: a red box, golden bands that swing out over the plaza, wide steps
  {
    let x0 = 28.2, x1 = 34.9, z0 = -40, z1 = 28, h = 14, zm = (z0 + z1) / 2, l = z1 - z0;
    (cube("#B03C30", x1 - x0, h, l, (x0 + x1) / 2, h / 2, zm), solid(x0, x1, z0, z1, 0, h));
    for (let [x, r] of [[x0 - 0.02, -W], [x1 + 0.02, W]]) (rep("ja_mall", l, 2.9, 3, 1, x, 1.62, zm, r, G), rep("ja_red", l, h - 3.2, 6, 3, x, 3.1 + (h - 3.1) / 2, zm, r, G));
    for (let [z, r] of [[z1 + 0.02, 0], [z0 - 0.02, PI]]) (rep("ja_mall", x1 - x0, 2.9, 3.4, 1, (x0 + x1) / 2, 1.62, z, r, G), rep("ja_red", x1 - x0, h - 3.2, 6.7, 3, (x0 + x1) / 2, 3.1 + (h - 3.1) / 2, z, r, G));
    for (let [k, y] of [[0, 3.5], [1, 6.9], [2, 10.3]])
      for (let q = 0; q < 8; q++) {
        let e = 0.75 + 0.5 * sin(q * 0.9 + k * 1.3), a = z0 + 0.2 + (q * (l - 0.4)) / 8, b = (l - 0.4) / 8, m = a + b / 2, p = new THREE.CylinderGeometry(1, 1, b, 6, 1, !0, PI, W), u = p.attributes.uv;
        for (let j = 0; j < u.count; j++) { let c = u.getX(j), d = u.getY(j); u.setXY(j, (d * b) / 1.6, c * 2); }
        let n = add(p, mat("ja_band", { glow: 1, two: 1 }), x0, y + 1.3, m, 0, { rx: W });
        (n.scale.set(0.3 + e * 0.5, 1, 1.3), cube("#C8342A", 0.3 + e * 0.5, 0.1, b, x0 - (0.3 + e * 0.5) / 2, y + 0.02, m, 0, G), cube("#F2CE78", 0.34 + e * 0.5, 0.12, b, x0 - (0.3 + e * 0.5) / 2, y + 1.34, m, 0, G));
      }
    // flat golden bands on the other three sides, and a pale edge round the roof
    for (let y of [3.6, 7, 10.4]) {
      (cube("#C8342A", 0.3, 0.1, l, x1 + 0.02, y, zm, 0, G), rep("ja_band", l, 1.2, 1.6, 2, x1 + 0.19, y + 0.68, zm, W, G), cube("#F2CE78", 0.34, 0.1, l, x1 + 0.02, y + 1.32, zm, 0, G));
      for (let [z, r] of [[z1 + 0.14, 0], [z0 - 0.14, PI]]) (rep("ja_band", x1 - x0, 1.2, 1.6, 2, (x0 + x1) / 2, y + 0.68, z, r, G), cube("#F2CE78", x1 - x0, 0.1, 0.3, (x0 + x1) / 2, y + 1.32, z + (r ? 0.13 : -0.13), 0, G));
    }
    for (let x of [x0, x1]) cube("#E8D9B8", 0.3, 0.5, l + 0.2, x + (x === x0 ? 0.1 : -0.1), h + 0.2, zm);
    for (let z of [z0, z1]) cube("#E8D9B8", x1 - x0, 0.5, 0.3, (x0 + x1) / 2, h + 0.2, z + (z === z0 ? 0.1 : -0.1));
    for (let z of [-30, -12, 6, 20]) (cube("#9AA0A6", 2.4, 1.3, 3.2, 31.6, h + 0.65, z), cube("#7E848A", 1.6, 0.2, 2.2, 31.6, h + 1.4, z));
    (slab("ja_step", x0 - 0.5, x0, z0, z1, 0, 0.12), slab("ja_step", x0 - 0.25, x0, z0, z1, 0.12, 0.24));
  }

  // ---- at night (41): along the front, in the yard and the arcades, on the terraces, in front of the hall, the golden top of the pagoda
  for (let k = -3; k < 4; k++) (light(k * 5, 3, 31.2, 5.5), light(k * 3.2, B2 + 1.8, -20.8, 4.5, 0.5));
  for (let s of [-1, 1]) {
    for (let z of [21, 14, 7, 0, -8, -16]) light(s * 11.5, 2.4, z, 5.5, 0.55);
    for (let z of [22, 14, 6, -2, -11, -19]) light(s * 13.2, A + 1.9, z, 4.6, 0.5);
    (light(s * 4.5, 2.4, 10, 6), light(s * 4.3, 2.2, 18.5, 5.5), light(s * 5, A + 3, -1, 5.5, 0.65), light(s * 14.6, B2 + 2, -19.6, 4.6, 0.55));
  }
  (light(0, 3, 15.8, 5.5), light(0, A + 2, 28.9, 6), light(0, 2.2, -18, 6, 0.5), light(-11.3, 17, -31, 6, 1));
  for (let z of [-30, -15, 0, 15]) light(26.6, 2.6, z, 6, 0.55);
}

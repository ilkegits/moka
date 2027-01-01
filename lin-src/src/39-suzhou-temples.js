// Inside the temples of Suzhou, after ilkem's photos: the four giant Heavenly Kings with Lin in the middle (Xiyuan Temple), the bronze
// Buddha behind red silk with golden guardians along the walls (Hanshan Temple), and the stone lions in front. Called by suzhouTown.
// A statue is made of round shapes in metres, [colour, kind, numbers...]; the last shape that holds a point gives it its colour.
function sculpt(shapes, [x0, x1], H, [z0, z1], s = 4) {
  let u = s * PX,
    n = (v) => Math.round(v / u),
    [a0, a1, b1, c0, c1] = [n(x0), n(x1), n(H), n(z0), n(z1)],
    [w, d] = [a1 - a0 + 1, c1 - c0 + 1],
    grid = new Array(w * d * (b1 + 1)).fill(0),
    // the part of space a shape can be in, and whether a point is in it
    kinds = {
      // a ball: middle, radii
      o: ([a, b, c, p, q, r]) => [[a - p, a + p, b - q, b + q, c - r, c + r], (x, y, z) => ((x - a) / p) ** 2 + ((y - b) / q) ** 2 + ((z - c) / r) ** 2 < 1],
      // a rod: from, to, how thick at both ends
      r: ([a, b, c, d, e, f, p, q = p]) => {
        let [i, j, k] = [d - a, e - b, f - c],
          l = i * i + j * j + k * k,
          m = Math.max(p, q);
        return [
          [Math.min(a, d) - m, Math.max(a, d) + m, Math.min(b, e) - m, Math.max(b, e) + m, Math.min(c, f) - m, Math.max(c, f) + m],
          (x, y, z) => {
            let t = clamp(((x - a) * i + (y - b) * j + (z - c) * k) / l, 0, 1);
            return (x - a - i * t) ** 2 + (y - b - j * t) ** 2 + (z - c - k * t) ** 2 < (p + (q - p) * t) ** 2;
          },
        ];
      },
      // a box: from, to
      b: ([a, b, c, d, e, f]) => [[a, d, b, e, c, f], () => !0],
      // anything else: a rule
      f: ([g]) => [[x0, x1, 0, H, z0, z1], g],
    };
  for (let [col, kind, ...v] of shapes) {
    let [[p, q, r, t, e, f], is] = kinds[kind](v);
    for (let k = Math.max(c0, Math.ceil(e / u)); k <= Math.min(c1, f / u); k++)
      for (let j = Math.max(0, Math.ceil(r / u)); j <= Math.min(b1, t / u); j++)
        for (let i = Math.max(a0, Math.ceil(p / u)); i <= Math.min(a1, q / u); i++)
          if (is(i * u, j * u, k * u)) grid[i - a0 + w * (k - c0 + d * j)] = typeof col == "function" ? col(i * u, j * u, k * u) : col;
  }
  return vox((i, j, k) => grid[i - a0 + w * (k - c0 + d * (b1 - j))], [a0, a1], [0, b1], [c0, c1], 0, { s, base: b1, r: 1 });
}
// the same shapes on both sides
var twice = (l) => l.flatMap(([c, k, a, b, d, e, f, g, ...r]) => (k === "o" ? [[c, k, a, b, d, e, f, g], [c, k, -a, b, d, e, f, g]] : k === "r" ? [[c, k, a, b, d, e, f, g, ...r], [c, k, -a, b, d, -e, f, g, ...r]] : [[c, k, a, b, d, e, f, g], [c, k, -e, b, d, -a, f, g]]));
function temples(i, tools, sh, my, h) {
  let { on, solid, block, post } = tools,
    { add, flat, mat, plane } = i,
    { mn, lantern } = sh,
    { cube } = my,
    { pic, rep } = h,
    { PI, sin, cos, abs, hypot, floor } = Math,
    W = PI / 2,
    G = { glow: 1 },
    IN = { nc: 1, glow: 1 },
    put = (g, x, y, z, r = 0, k = 1) => { let m = add(g, STATUEMAT, x, y, z, r, { nr: 1 }); return (m.scale.setScalar(k), m); };

  // ================ a stone lion on its pedestal, one paw on a ball. side: which paw
  let S1 = "#8E8878", S2 = "#A39C8A", S3 = "#6E695C",
    curls = (x, y, z) => ((floor(x * 9 + 40) + floor(y * 9) + floor(z * 9 + 40)) % 2 ? S1 : S2),
    lionGeo = sculpt(
      [
        [S1, "o", 0, 0.42, -0.36, 0.36, 0.42, 0.4], [S1, "r", 0, 0.5, -0.3, 0, 1.0, 0.1, 0.33, 0.3],
        ...twice([[S1, "o", 0.3, 0.26, -0.26, 0.17, 0.28, 0.3], [S2, "o", 0.32, 0.09, 0.02, 0.13, 0.1, 0.22]]),
        [S1, "r", -0.22, 0.95, 0.2, -0.25, 0.1, 0.42, 0.13], [S2, "o", -0.25, 0.09, 0.5, 0.15, 0.1, 0.17],
        [S1, "r", 0.22, 0.95, 0.2, 0.26, 0.36, 0.46, 0.13], [S2, "o", 0.26, 0.17, 0.52, 0.19, 0.18, 0.19], [S2, "o", 0.26, 0.37, 0.5, 0.14, 0.09, 0.16],
        [curls, "o", 0, 1.3, 0.08, 0.44, 0.47, 0.4], [curls, "o", 0, 0.98, -0.12, 0.36, 0.42, 0.3],
        [S2, "o", 0, 1.32, 0.33, 0.31, 0.3, 0.26], [S2, "b", -0.22, 1.2, 0.4, 0.22, 1.36, 0.68], [S3, "b", -0.19, 1.1, 0.4, 0.19, 1.2, 0.64], [S2, "b", -0.18, 1.03, 0.38, 0.18, 1.1, 0.6],
        [S1, "o", 0, 1.38, 0.68, 0.11, 0.08, 0.08], ["#E0DACA", "b", -0.17, 1.15, 0.6, -0.12, 1.2, 0.66], ["#E0DACA", "b", 0.12, 1.15, 0.6, 0.17, 1.2, 0.66],
        ...twice([[S1, "o", 0.15, 1.51, 0.5, 0.12, 0.06, 0.1], ["#3A362E", "o", 0.14, 1.43, 0.56, 0.06, 0.04, 0.06], [S1, "o", 0.35, 1.5, 0.12, 0.09, 0.1, 0.07]]),
        [S3, "b", -0.3, 0.92, 0.3, 0.3, 0.98, 0.42], ["#B4A67E", "o", 0, 0.88, 0.45, 0.09, 0.1, 0.08],
        [curls, "o", 0, 0.62, -0.72, 0.17, 0.42, 0.14],
      ],
      [-0.6, 0.6], 1.8, [-0.9, 0.85], 4,
    ),
    lion = (x, z, r = 0, side = 1, Y = 0) => {
      on(x, z, r, () => {
        for (let [w, a, b, c] of [[1.24, 0, 0.22, "#A89E8A"], [1.12, 0.22, 0.36, "#8E8676"], [1.18, 0.36, 0.62, "#A0967F"], [1.02, 0.62, 0.72, "#8E8676"], [1.18, 0.72, 0.9, "#A89E8A"]]) cube(c, w, b - a, w + 0.3, 0, Y + (a + b) / 2, 0);
        for (let s of [-1, 1]) (cube("#BDB39C", 0.5, 0.5, 0.05, 0, Y + 0.56, s * 0.75, 0, { rz: PI / 4 }), cube("#BDB39C", 0.05, 0.5, 0.5, s * 0.6, Y + 0.56, 0, 0, { rx: PI / 4 }));
        add(lionGeo, STATUEMAT, 0, Y + 0.9, 0.05, 0, {}).scale.set(side, 1, 1);
      });
      (solid(x - 0.55, x + 0.55, z - 0.65, z + 0.65, Y, Y + 2.5), block(x - 0.9, x + 0.9, z - 1, z + 1));
    };

  // ================ one of the four kings, sitting, 3.3 m high. Skin, robe, sleeves and scarf get their own colours
  let [SK, SK2, RO, RO2, SL, SC, SC2, AU, AU2] = ["#A03A34", "#7E2A28", "#4E9A44", "#2E6E3A", "#F0E8D6", "#3A5EA8", "#F0E8DA", "#E0AE3A", "#A87820"],
    scale = (x, y) => ((floor(x * 11 + 60 + (floor(y * 11) & 1) * 0.5) + floor(y * 11)) % 2 ? AU : AU2),
    robe = (x, y, z) => (y < 0.18 ? AU : (floor(x * 5 + 40) + floor(y * 5) + floor(z * 5 + 40)) % 5 ? RO : (floor(x * 10) & 1 ? "#F0E8DB" : "#D8504A")),
    sleeve = (x, y, z) => (floor((x + y + z) * 6 + 60) % 3 ? SL : "#D8504B"),
    scarf = (x, y, z) => (floor(Math.atan2(y - 2.45, x) * 7 + 60) % 3 ? SC : SC2),
    ring = (x, y, z) => abs(hypot(x * 0.95, y - 2.35) - 0.98) < 0.1 && abs(z + 0.28) < 0.09 && y > 1.75,
    crown = (x, y, z) => { let d = hypot(x, z - 0.02), a = Math.atan2(x, z); return y > 2.84 && y < 3.08 + 0.13 * abs(cos(a * 2.5)) && d < 0.42 + (y - 2.84) * 0.22 && d > 0.2; },
    kingGeo = sculpt(
      [
        [robe, "b", -0.75, 0.0, -0.4, 0.75, 0.62, 0.42], [robe, "o", 0, 0.62, 0.1, 0.92, 0.34, 0.62],
        ...twice([
          [robe, "r", 0.34, 0.72, 0.1, 0.78, 0.74, 0.7, 0.29, 0.26], [RO2, "r", 0.78, 0.72, 0.72, 0.74, 0.22, 0.66, 0.22, 0.18], [AU, "o", 0.78, 0.76, 0.86, 0.17, 0.17, 0.14],
          ["#2A2226", "r", 0.74, 0.14, 0.6, 0.76, 0.1, 0.98, 0.15, 0.12], [AU, "b", 0.58, 0.24, 0.42, 0.94, 0.31, 0.9],
        ]),
        [scale, "o", 0, 1.42, 0.02, 0.62, 0.72, 0.45], ["#C8403A", "b", -0.62, 0.96, -0.42, 0.62, 1.08, 0.5], [AU, "o", 0, 1.03, 0.45, 0.17, 0.15, 0.1], ["#3E8A4A", "o", 0, 1.03, 0.52, 0.08, 0.08, 0.07],
        ...twice([[AU, "o", 0.25, 1.62, 0.36, 0.2, 0.2, 0.12], ["#C8403A", "o", 0.25, 1.62, 0.44, 0.1, 0.1, 0.08], [RO, "o", 0.68, 1.92, 0, 0.32, 0.26, 0.32], [AU, "o", 0.74, 2.0, 0, 0.27, 0.15, 0.27]]),
        [SC, "o", 0, 2.06, 0.06, 0.42, 0.13, 0.38], ["#C8403A", "o", 0, 2.0, 0.2, 0.26, 0.1, 0.27],
        // his right arm is down, his left one up; that is where he holds what is his
        [sleeve, "r", -0.82, 1.84, 0, -1.02, 1.34, 0.28, 0.23, 0.26], [AU, "r", -1.02, 1.33, 0.3, -0.84, 1.28, 0.7, 0.17, 0.15], [SK, "o", -0.8, 1.28, 0.86, 0.14, 0.14, 0.16],
        [sleeve, "r", 0.82, 1.84, 0, 1.08, 1.4, 0.26, 0.23, 0.26], [AU, "r", 1.08, 1.42, 0.3, 0.92, 1.78, 0.62, 0.17, 0.14], [SK, "o", 0.88, 1.94, 0.72, 0.14, 0.17, 0.13],
        [scarf, "f", ring], ...twice([[SC, "r", 0.96, 1.8, -0.24, 1.16, 1.1, -0.1, 0.09], [SC, "r", 1.16, 1.1, -0.1, 0.98, 0.5, 0.2, 0.09, 0.06]]),
        // the head: big eyes, thick brows, a wide mouth
        [SK, "r", 0, 2.05, 0.02, 0, 2.3, 0.05, 0.22], [SK, "o", 0, 2.55, 0.06, 0.39, 0.42, 0.38], [SK, "o", 0, 2.34, 0.2, 0.31, 0.22, 0.26], [SK2, "o", 0, 2.54, 0.44, 0.1, 0.1, 0.12],
        ...twice([[SK, "o", 0.41, 2.5, 0.02, 0.07, 0.17, 0.1], ["#FFFFFF", "b", 0.06, 2.55, 0.3, 0.3, 2.7, 0.47], ["#17131A", "b", 0.12, 2.57, 0.4, 0.2, 2.67, 0.5], ["#17131A", "r", 0.06, 2.77, 0.42, 0.34, 2.85, 0.3, 0.035], ["#17131A", "r", 0.05, 2.43, 0.47, 0.22, 2.38, 0.42, 0.03]]),
        ["#F4EEE0", "b", -0.17, 2.3, 0.3, 0.17, 2.36, 0.48], ["#C83A34", "b", -0.17, 2.27, 0.3, 0.17, 2.3, 0.48], ["#17131A", "o", 0, 2.17, 0.36, 0.09, 0.09, 0.09],
        [(x, y, z) => (y < 2.92 ? AU : (floor(Math.atan2(x, z) * 9 + 60) % 3 ? "#5A82B8" : "#F0E8DC")), "f", crown], [AU, "o", 0, 3.03, 0.44, 0.09, 0.15, 0.07],
        ...[-1.25, 0, 1.25].map((a) => ["#E8483A", "o", sin(a) * 0.46, 3.24, cos(a) * 0.46, 0.045, 0.1, 0.045]),
      ],
      [-1.35, 1.35], 3.4, [-0.5, 1.15], 5,
    ),
    king = (x, z, r, tint, hold) => {
      put(recolor(kingGeo, tint), x, 0.62, z, r);
      on(x, z, r, () => {
        (cube("#6E1E1C", 2.5, 0.5, 1.9, 0, 0.25, 0.2, 0, IN), cube("#8E2A24", 2.6, 0.12, 2, 0, 0.56, 0.2, 0, IN), cube("#C8922E", 2.62, 0.04, 2.02, 0, 0.46, 0.2, 0, IN));
        i.into(0, 0.62, 0, 0, hold);
      });
    },
    c = (col, w, a, d, x, y, z, o = {}) => cube(col, w, a, d, x, y, z, 0, { ...IN, ...o }),
    // everything about him a bit bigger than he was made
    big = (x, z, r, tint, hold) => i.into(x, 0, z, r, () => king(0, 0, 0, tint, hold)).scale.setScalar(1.18),
    kings = (cx, z, X, dz) => {
      // east: white, plays the lute. south: blue, the sword. west: red, a golden snake. north: green, the umbrella
      big(cx + X, z + dz, -W, { [SK]: "#E8D8C4", [SK2]: "#CDB49C", [RO]: "#3E8A9A", [RO2]: "#2A5E70", [SC]: "#B83A5A" }, () => {
        (add(mn(0.34, 0.34, 0.14, 12), flat("#C87E3A", G), 0.1, 1.32, 0.86, 0, { rx: W, nc: 1 }), c("#8A4E22", 0.12, 1.1, 0.1, 0.52, 1.85, 0.86, { rz: -0.62 }), c("#F0E8D6", 0.12, 0.62, 0.03, 0.14, 1.36, 0.95, { rz: -0.62 }), c("#2A1A14", 0.34, 0.14, 0.1, 0.86, 2.28, 0.86, { rz: -0.62 }));
      });
      big(cx + X, z - dz, -W, { [SK]: "#4A78B0", [SK2]: "#345888", [RO]: "#C8483A", [RO2]: "#8E2A28", [SC]: "#3E9A5A" }, () => {
        (c("#DDE4EC", 0.12, 1.5, 0.05, 0.88, 2.86, 0.8), c("#AEB8C4", 0.04, 1.5, 0.06, 0.88, 2.86, 0.8), c("#E0AE3A", 0.44, 0.09, 0.12, 0.88, 2.1, 0.8), c("#8E2A28", 0.08, 0.34, 0.08, 0.88, 1.92, 0.8));
      });
      big(cx - X, z + dz, W, {}, () => {
        // the snake goes round his arm and looks at the pearl in his other hand
        for (let k = 0; k < 26; k++) { let t = k / 25, a = t * 7; c(k & 1 ? "#E8B83C" : "#C8922A", 0.17, 0.17, 0.17, -0.98 + cos(a) * 0.3 + t * 0.3, 0.6 + t * 1.15, 0.62 + sin(a) * 0.32, { rz: a }); }
        (c("#E8B83C", 0.24, 0.17, 0.32, -0.5, 1.82, 1.02), c("#D8402E", 0.05, 0.04, 0.2, -0.5, 1.78, 1.24));
        add(new THREE.SphereGeometry(0.11, 8, 6), flat("#F6D266", G), 0.88, 2.2, 0.78);
      });
      big(cx - X, z - dz, W, { [SK]: "#8A6244", [SK2]: "#6A4830", [RO]: "#3E9A5A", [RO2]: "#2A6A40", [SC]: "#D8703A" }, () => {
        (add(mn(0.035, 0.035, 2.4, 6), flat("#E8D8B8", G), 0.88, 2.2, 0.82), add(mn(0.13, 0.26, 1.2, 10), flat("#D8483A", G), 0.88, 2.95, 0.82));
        for (let q of [2.45, 2.75, 3.1]) add(mn(0.27 - (q - 2.4) * 0.16, 0.29 - (q - 2.4) * 0.16, 0.08, 10), flat(q > 2.6 && q < 3 ? "#F0E8D6" : "#3A5EA8", G), 0.88, q, 0.82);
        add(new THREE.SphereGeometry(0.1, 8, 6), flat("#E0AE3A", G), 0.88, 3.62, 0.82);
      });
    };

  // ================ the Buddha: bronze, blue hair, legs crossed, one hand raised
  let [B1, B2, B3] = ["#B8642C", "#8E4620", "#E09A4E"],
    folds = (x, y, z) => { let q = floor((abs(x) * 0.8 + y * 0.25 + z * 0.2) * 13); return q % 3 ? (q % 3 > 1 ? B1 : B3) : B2; },
    knee = (x, y, z) => { let q = floor(hypot(abs(x) - 0.2, (y - 0.9) * 1.3) * 12); return q % 3 ? B1 : B2; },
    hair = (x, y, z) => ((floor(x * 13 + 60) + floor(y * 13) + floor(z * 13 + 60)) % 2 ? "#2E3EA0" : "#1E2A78"),
    buddhaGeo = sculpt(
      [
        [knee, "o", 0, 0.32, 0.22, 1.24, 0.34, 0.78], ...twice([[knee, "o", 0.82, 0.38, 0.3, 0.46, 0.32, 0.56]]), [B2, "b", -0.5, 0.06, 0.8, 0.5, 0.16, 1.0],
        [folds, "o", 0, 1.16, 0, 0.7, 0.86, 0.5], [folds, "o", 0, 1.74, -0.02, 0.88, 0.32, 0.42],
        [B3, "f", (x, y, z) => z > 0.1 && y > 1.0 && y < 2 && abs(x) < 0.1 + (y - 1) * 0.36 && (x / 0.68) ** 2 + ((y - 1.16) / 0.88) ** 2 + (z / 0.49) ** 2 < 1.02], [B2, "r", -0.3, 1.02, 0.42, 0.3, 1.02, 0.42, 0.05],
        ...twice([[folds, "r", 0.84, 1.7, 0, 0.94, 1.0, 0.16, 0.25, 0.3]]),
        [folds, "r", -0.94, 1.0, 0.2, -0.76, 1.12, 0.62, 0.25, 0.17], [B3, "r", -0.74, 1.14, 0.66, -0.68, 1.44, 0.74, 0.1], [B3, "b", -0.8, 1.42, 0.68, -0.56, 1.74, 0.78],
        [folds, "r", 0.94, 1.0, 0.2, 0.5, 0.74, 0.7, 0.25, 0.17], [B3, "o", 0.18, 0.72, 0.82, 0.32, 0.08, 0.17],
        [B3, "r", 0, 1.9, 0.02, 0, 2.18, 0.05, 0.22], [B1, "o", 0, 2.52, 0.06, 0.43, 0.5, 0.42], [B3, "o", 0, 2.42, 0.16, 0.36, 0.36, 0.34], [B1, "b", -0.07, 2.36, 0.44, 0.07, 2.56, 0.58],
        [hair, "f", (x, y, z) => (x / 0.49) ** 2 + ((y - 2.6) / 0.5) ** 2 + ((z - 0.02) / 0.47) ** 2 < 1 && (y > 2.76 || z < 0.02)], [hair, "o", 0, 3.06, 0, 0.2, 0.15, 0.2],
        ...twice([[B1, "o", 0.46, 2.4, 0.02, 0.06, 0.25, 0.1], ["#4A2210", "b", 0.09, 2.47, 0.34, 0.3, 2.53, 0.54], ["#6A3418", "r", 0.07, 2.63, 0.48, 0.3, 2.62, 0.4, 0.035]]),
        ["#6A2A16", "b", -0.13, 2.2, 0.36, 0.13, 2.27, 0.54], ["#F0D8A0", "o", 0, 2.68, 0.46, 0.04, 0.04, 0.05],
      ],
      [-1.35, 1.35], 3.3, [-0.6, 1.1], 5,
    ),
    // a golden guardian who stands, in a long robe
    [A1, A2, A3] = ["#C8922E", "#8E5E20", "#EFC25A"],
    fall = (x, y, z) => { let q = floor((x * 0.9 + 9 + sin(y * 3) * 0.12) * 12); return q % 3 ? (q % 3 > 1 ? A1 : A3) : A2; },
    guardGeo = sculpt(
      [
        [fall, "r", 0, 0.1, 0, 0, 1.3, 0, 0.42, 0.32], [fall, "o", 0, 1.5, 0, 0.4, 0.42, 0.29], [A2, "b", -0.36, 1.06, -0.3, 0.36, 1.13, 0.36],
        ...twice([[fall, "r", 0.36, 1.68, 0, 0.44, 1.26, 0.18, 0.16, 0.18], [fall, "r", 0.44, 1.26, 0.2, 0.1, 1.36, 0.42, 0.16, 0.1], [fall, "r", 0.36, 1.2, 0.26, 0.4, 0.62, 0.22, 0.15, 0.05]]),
        [A3, "o", 0, 1.46, 0.44, 0.1, 0.17, 0.09], [A3, "r", 0, 1.8, 0, 0, 2, 0.02, 0.11], [A3, "o", 0, 2.14, 0.03, 0.21, 0.26, 0.21],
        ["#3A2A20", "f", (x, y, z) => (x / 0.24) ** 2 + ((y - 2.2) / 0.25) ** 2 + (z / 0.23) ** 2 < 1 && (y > 2.28 || z < -0.02)], [A1, "o", 0, 2.48, -0.02, 0.1, 0.1, 0.1],
        ...twice([["#3A2A20", "b", 0.05, 2.11, 0.1, 0.16, 2.18, 0.26]]), ["#7A3A1C", "b", -0.07, 1.98, 0.1, 0.07, 2.05, 0.24], [A1, "b", -0.04, 2.05, 0.2, 0.04, 2.13, 0.29],
      ],
      [-0.65, 0.65], 2.62, [-0.45, 0.6], 5,
    ),
    // everything in the great hall. x, z: its middle; w, d: inside; Y: the floor; H: up to the ceiling
    greatRoom = (x, z, w, d, Y, H, silver) => {
      let n = z - d / 2,
        bz = n + 1.55;
      // white marble, a red band, the lotus, the light round his head
      for (let [a, b, c2, y0, y1] of [[4, 2.5, "#F0EDE6", 0, 0.22], [3.6, 2.2, "#DAD6CC", 0.22, 0.62], [3.9, 2.4, "#F0EDE6", 0.62, 0.78]]) cube(c2, a, y1 - y0, b, x, Y + (y0 + y1) / 2, bz, 0, IN);
      for (let k = 0; k < 9; k++) cube(k & 1 ? "#C8922E" : "#A83226", 0.28, 0.26, 0.04, x - 1.52 + k * 0.38, Y + 0.42, bz + 1.12, 0, IN);
      for (let q of [0, 1]) for (let k = 0; k < 22; k++) { let a = ((k + q / 2) / 22) * PI * 2; add(new THREE.SphereGeometry(0.24, 6, 5), flat(q ? "#C87A38" : "#9A5226", G), x + sin(a) * (1.36 - q * 0.08), Y + 0.9 + q * 0.17, bz + cos(a) * (0.94 - q * 0.06), a, { nc: 1 }).scale.set(0.8, 0.8, 0.5); }
      put(silver ? recolor(buddhaGeo, { [B1]: "#C4CCD4", [B2]: "#8E98A4", [B3]: "#E8ECF0", "#2E3EA0": "#7E8A98", "#1E2A78": "#66727E", "#4A2210": "#3E4650", "#6A3418": "#6E7884", "#6A2A16": "#6E7884" }) : buddhaGeo, x, Y + 1.08, bz - 0.05, 0, 1.02);
      (add(mn(1.5, 1.5, 0.1, 24), flat("#8E4A20", G), x, Y + 3.3, n + 0.3, 0, { rx: W, nc: 1 }), add(mn(1.36, 1.36, 0.12, 24), flat("#C8842E", G), x, Y + 3.3, n + 0.31, 0, { rx: W, nc: 1 }), add(mn(1, 1, 0.14, 24), flat("#5E6A78", G), x, Y + 3.5, n + 0.32, 0, { rx: W, nc: 1 }));
      for (let k = 0; k < 16; k++) { let a = (k / 16) * PI * 2; cube("#F0C24A", 0.22, 0.22, 0.1, x + sin(a) * 1.43, Y + 3.3 + cos(a) * 1.43, n + 0.36, 0, { ...IN, rz: PI / 4 - a }); }
      // the silk: a band along the top, a curtain on both sides, flags in front
      let sz = bz + 1.62;
      (rep("su_valance", 7.6, 0.8, 2, 1, x, Y + H - 0.62, sz + 0.03, 0, G), cube("#5A1E1A", 7.8, 0.16, 0.16, x, Y + H - 0.16, sz, 0, IN));
      for (let s of [-1, 1]) {
        let m = pic("su_silk", 1.9, H - 0.3, x + s * 2.75, Y + H / 2 - 0.05, sz, 0, { ...G, cut: 1, two: 1 });
        s > 0 && (m.geometry = m.geometry.clone(), ((u) => { for (let e = 0; e < u.count; e++) u.setX(e, 1 - u.getX(e)); })(m.geometry.attributes.uv));
        (add(mn(0.22, 0.22, H, 12), flat("#4A2028", G), x + s * 3.95, Y + H / 2, sz + 0.1, 0, { nc: 1 }), add(mn(0.32, 0.36, 0.22, 12), flat("#D8D2C4", G), x + s * 3.95, Y + 0.11, sz + 0.1, 0, { nc: 1 }));
        (pic(s < 0 ? "su_pair_b" : "su_pair_a", 0.5, 2.72, x + s * 3.95, Y + 2.05, sz + 0.36), cube("#3A100E", 0.52, 2.74, 0.04, x + s * 3.95, Y + 2.05, sz + 0.33, 0, IN), post(x + s * 3.95, sz + 0.1, 0.5));
        for (let k of [0, 1]) pic("su_flag", 0.5, 2.4, x + s * (5 + k * 1.1), Y + H - 1.35, sz + 0.5 + k * 0.9, 0, { ...G, cut: 1, two: 1 });
        // the tower of small lights, and the golden guardians on their red shelf with flowers
        (rep("sign_su_tower", 1, 1, 1, 1, 0, -50, 0), add(new THREE.CylinderGeometry(0.46, 0.46, 2.3, 14, 1, !0), mat("sign_su_tower", G), x + s * 2.95, Y + 1.5, sz + 0.75, 0, { nc: 1 }).geometry.attributes.uv.array.forEach((v, k, l) => (l[k] = v * 3)));
        (add(mn(0.5, 0.5, 0.1, 14), flat("#E0AE3A", G), x + s * 2.95, Y + 2.7, sz + 0.75, 0, { nc: 1 }), add(mn(0.54, 0.6, 0.35, 14), flat("#8E1E18", G), x + s * 2.95, Y + 0.18, sz + 0.75, 0, { nc: 1 }), post(x + s * 2.95, sz + 0.75, 0.8));
        let gx = x + s * (w / 2 - 0.55);
        (cube("#8E1E18", 1.05, 0.7, d - 0.8, gx, Y + 0.35, z - 0.3, 0, IN), cube("#C8322A", 1.12, 0.08, d - 0.7, gx, Y + 0.72, z - 0.3, 0, IN), block(Math.min(gx, gx + s) - 0.85, Math.max(gx, gx + s) + 0.85, n, z + d / 2 - 0.4));
        for (let k = 0; k < 5; k++) put(guardGeo, gx + s * 0.08, Y + 0.76, n + 0.85 + k * 1.6, -s * W, k % 2 ? 0.95 : 1.02);
        for (let k = 0; k < 30; k++) { let q = n + 0.6 + k * 0.245; cube(["#E8527A", "#F4F0EC", "#D8302A", "#F08AB4", "#9A6AD0", "#F2A040"][(k * 5) % 6], 0.17, 0.17, 0.17, gx - s * 0.42, Y + 0.88 + (k % 3) * 0.05, q, k, IN); k % 2 && cube("#3E7A44", 0.12, 0.2, 0.2, gx - s * 0.36, Y + 0.82, q + 0.1, k, IN); }
      }
      // the red table with candles, fruit and flowers, and cushions to kneel on
      let tz = sz + 0.45;
      (cube("#7A1814", 2.5, 0.8, 0.6, x, Y + 0.4, tz, 0, IN), cube("#C8322A", 2.7, 0.08, 0.72, x, Y + 0.84, tz, 0, IN), cube("#E0AE3A", 2.5, 0.05, 0.62, x, Y + 0.7, tz, 0, IN), add(mn(0.2, 0.14, 0.24, 10), flat("#C8922E", G), x, Y + 1, tz, 0, { nc: 1 }));
      for (let s of [-1, 1]) (cube("#D8302A", 0.09, 0.36, 0.09, x + s * 0.5, Y + 1.06, tz, 0, IN), cube("#FFE6A0", 0.05, 0.1, 0.05, x + s * 0.5, Y + 1.3, tz, 0, IN), [[0, 0], [0.13, 0], [0.06, 0.12]].forEach(([a, b]) => add(new THREE.SphereGeometry(0.08, 7, 5), flat("#F2A040", G), x + s * 0.8 + a, Y + 0.95 + b, tz, 0, { nc: 1 })), [0, 1, 2, 3].forEach((k) => cube(["#E8527A", "#F4F0EC"][k & 1], 0.14, 0.14, 0.14, x + s * 1.1 + (k & 1) * 0.12, Y + 1.02 + (k >> 1) * 0.12, tz, k, IN)));
      for (let k = -1; k < 2; k++) (cube("#E8B03A", 0.62, 0.16, 0.5, x + k * 1.1, Y + 0.08, tz + 1.35, 0, IN), cube("#C8842A", 0.64, 0.04, 0.52, x + k * 1.1, Y + 0.06, tz + 1.35, 0, IN));
      block(x - 4.1, x + 4.1, n, tz + 0.7);
      solid(x - 1.5, x + 1.5, n, bz + 0.9, Y, Y + 4.4);
      ceiling(x, z, w, d, Y, H);
      for (let [a, b] of [[0, 2.4], [-5.6, 3.6], [5.6, 3.6], [0, 6]]) LAMPLIGHT.push([x + a, Y + 2.6, n + b, 6, 1, 0.66, 0.36, 0.85]);
    },
    // painted squares above, painted beams along the walls and across. The floor: dark tiles
    ceiling = (x, z, w, d, Y, H) => {
      let p = new THREE.PlaneGeometry(w, d),
        u = p.attributes.uv;
      for (let e = 0; e < u.count; e++) u.setXY(e, u.getX(e) * Math.round(w / 1.2), u.getY(e) * Math.round(d / 1.2));
      add(p, mat("su_ceil", G), x, Y + H - 0.03, z, 0, { rx: W, nc: 1 });
      for (let s of [-1, 1]) (rep("su_beam", w, 0.5, 3, 1, x, Y + H - 0.3, z + s * (d / 2 - 0.03), s > 0 ? PI : 0, G), rep("su_beam", d, 0.5, 3, 1, x + s * (w / 2 - 0.03), Y + H - 0.3, z, -s * W, G));
    },
    // the walls round a room you can walk into, with a way in on the south side and, if `both`, on the north side too
    // x, z: its middle; w, d, H: outside; door: how wide and high the way in is
    shell = (x, z, w, d, Y, H, [dw, dh], both, yellow) => {
      let t = 0.35,
        part = (a, b, c2, e, y0 = 0, y1 = H) => {
          (cube(yellow, b - a, y1 - y0, e - c2, (a + b) / 2, Y + (y0 + y1) / 2, (c2 + e) / 2), solid(a, b, c2, e, Y + y0, Y + y1));
          y0 || block(a - 0.32, b + 0.32, c2 - 0.32, e + 0.32);
        },
        inner = (len, a, b, r, y0 = 0) => rep("su_brown", len, H - y0, 1.6, Math.max(1, Math.round((H - y0) / 2.4)), a, Y + (H + y0) / 2, b, r, G);
      for (let s of [-1, 1]) (part(s < 0 ? x - w / 2 : x + w / 2 - t, s < 0 ? x - w / 2 + t : x + w / 2, z - d / 2, z + d / 2), inner(d - 2 * t, x + s * (w / 2 - t - 0.01), z, -s * W));
      for (let s of [-1, 1]) {
        let [a, b] = s < 0 ? [z - d / 2, z - d / 2 + t] : [z + d / 2 - t, z + d / 2],
          q = z + s * (d / 2 - t - 0.01),
          r = s > 0 ? PI : 0;
        if (s < 0 && !both) { (part(x - w / 2, x + w / 2, a, b), inner(w - 2 * t, x, q, r)); continue; }
        for (let e of [-1, 1]) (part(e < 0 ? x - w / 2 : x + dw / 2, e < 0 ? x - dw / 2 : x + w / 2, a, b), inner((w - dw) / 2 - t, x + e * (dw / 4 + w / 4 - t / 2), q, r), cube("#CFC8B4", 0.12, dh, t + 0.08, x + e * (dw / 2 - 0.05), Y + dh / 2, (a + b) / 2));
        (part(x - dw / 2, x + dw / 2, a, b, dh), inner(dw, x, q, r, dh), cube("#CFC8B4", dw, 0.14, t + 0.08, x, Y + dh - 0.05, (a + b) / 2));
      }
      let p = new THREE.PlaneGeometry(w - 0.7, d - 0.7),
        u = p.attributes.uv;
      for (let e = 0; e < u.count; e++) u.setXY(e, (u.getX(e) * (w - 0.7)) / 1.2, (u.getY(e) * (d - 0.7)) / 1.2);
      add(p, mat("su_floor", { glow: 0.55 }), x, Y + 0.03, z, 0, { rx: -W, nc: 1 });
      let [ox, oz] = h.at || [0, SU.z]; // where the group stands in which all of this is written
      HALLS.push({ x0: ox + x - w / 2 + t, x1: ox + x + w / 2 - t, z0: oz + z - d / 2 + t, z1: oz + z + d / 2 - t, both });
    },
    // what makes a hall rich: red columns with gold rings against the walls, beams across, a carpet, silk flags, small lanterns
    adorn = (x, z, w, d, Y, H, door, both) => {
      let red = "#9A2A20",
        gold = "#E0A83A",
        column = (a, b) => (add(mn(0.24, 0.24, H - 0.5, 12), flat(red, G), a, Y + (H - 0.5) / 2, b, 0, { nc: 1 }), add(mn(0.36, 0.42, 0.3, 12), flat("#D8D2C4", G), a, Y + 0.15, b, 0, { nc: 1 }), [0.5, H - 1.3, H - 1.05].forEach((y) => add(mn(0.27, 0.27, 0.1, 12), flat(gold, G), a, Y + y, b, 0, { nc: 1 })));
      for (let s of [-1, 1]) {
        for (let q of both ? [-1, 0, 1] : [1]) column(x + s * (w / 2 - 0.3), z + q * (d / 2 - 0.3));
        for (let q of both ? [-1, 1] : [1]) {
          let zz = z + q * (d / 2 - 0.3),
            r = q > 0 ? PI : 0;
          (column(x + s * (door / 2 + 0.55), zz), pic("su_flag", 0.62, 3, x + s * (door / 2 + 1.55), Y + H - 2.5, z + q * (d / 2 - 0.06), r, { ...G, cut: 1, two: 1 }));
          lantern(x + s * (door / 2 + 1.55), Y + H - 0.95, z + q * (d / 2 - 0.5), 0.2);
        }
      }
      // a gold board over the door, and beams across under the ceiling
      for (let q of both ? [-1, 1] : [1]) (cube("#3A100E", door + 0.4, 0.9, 0.06, x, Y + 4.25, z + q * (d / 2 - 0.05), 0, IN), rep("su_beam", door + 0.2, 0.7, 3, 1, x, Y + 4.25, z + q * (d / 2 - 0.1), q > 0 ? PI : 0, G));
      for (let k = -2; k <= 2; k++) (cube("#7A2018", 0.26, 0.3, d, x + (k * w) / 5, Y + H - 0.2, z, 0, IN), cube(gold, 0.3, 0.05, d, x + (k * w) / 5, Y + H - 0.36, z, 0, IN));
      // the carpet, from door to door or up to the cushions
      let [a, b] = both ? [z - d / 2, z + d / 2] : [z - d / 2 + 6, z + d / 2];
      (cube(gold, 2.3, 0.02, b - a, x, Y + 0.04, (a + b) / 2, 0, IN), cube("#A8241E", 2.06, 0.02, b - a, x, Y + 0.05, (a + b) / 2, 0, IN), cube(gold, 1.72, 0.02, b - a, x, Y + 0.055, (a + b) / 2, 0, IN), cube("#8A1A18", 1.62, 0.02, b - a, x, Y + 0.06, (a + b) / 2, 0, IN));
      for (let q = a + 0.9; q < b - 0.4; q += 1.8) cube(gold, 0.42, 0.02, 0.42, x, Y + 0.065, q, PI / 4, IN);
    };
  return { lion, kings, greatRoom, ceiling, shell, adorn };
}

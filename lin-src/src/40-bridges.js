// The bridges (ilkem, 1 January 2027: "u forgot to make bridges where they are due"). They were flat paving, so that the creek
// looked like a row of ponds. Now: round stone bridges over Suzhou Creek that you walk up and down, a flat one with steel arches
// where the main road crosses (cars do not climb), and Nanpu Bridge with its two towers from the old town to the
// streets on the other side, straight over the river (ilkem's red line, 1 January 2027).
// The steel bridge at the mouth of the creek (Waibaidu) is in 34-far-side.js.
var NANPU = { v: 1, a: 62.9, b: 111.1, z: 62, w: 3.2, h: 3.7, towers: [76, 98] },
  // a, b: where it starts and ends along x; z: its middle; w: half its width; h: how high it gets. v: it runs along z, and z is its x
  SPANS = [
    ...CITYPLAN.bridges.filter((q) => q[3] - q[2] < 8).map(([a, b, c, d]) => ({ a: a - 1.2, b: b + 1.2, z: (c + d) / 2, w: (d - c) / 2, h: Math.min(2.6, 0.95 + (b - a) * 0.065) })),
    NANPU,
  ],
  // how high the way lies there
  spanAt = (x, z) => {
    for (let q of SPANS) { let [u, f] = q.v ? [z, x] : [x, z]; if (u > q.a && u < q.b && Math.abs(f - q.z) < q.w) return q.h * Math.sin((Math.PI * (u - q.a)) / (q.b - q.a)); }
    return 0;
  },
  // is (x, z) on a bridge or right before it?
  nearSpan = (x, z, side, end) => SPANS.some((q) => { let [u, f] = q.v ? [z, x] : [x, z]; return Math.abs(f - q.z) < q.w + side && u > q.a - end && u < q.b + end; }),
  // from one side of the big river to (x, z) on the other: is the bridge shorter than the way to the ferry?
  byBridge = (x, z, [a, b] = standsAt()) => {
    let far = inPudong(a, b), N = NANPU, d = Math.hypot;
    if (b > N.a && b < N.b && Math.abs(a - N.z) < N.w) return !0;
    return d(b - (far ? N.b : N.a), a - N.z) + N.b - N.a + d(z - (far ? N.a : N.b), x - N.z) < d(a - PIER.x, b - (far ? PIER.b : PIER.a)) + d(x - PIER.x, z - (far ? PIER.a : PIER.b)) + 25;
  };
// h: what 40-streets.js draws with
function buildBridges({ quad, wall, top, slab, ONE, flat, mat, ground, open, solid, iron }) {
  let { sin, sqrt, round, max, min, abs, PI } = Math,
    N1 = { nc: 1 },
    // a bar along x whose top and bottom rise: l and r are [bottom, top] at its two ends
    bar = (c, x0, x1, z0, z1, l, r, o = N1, uv = ONE) => {
      let m = typeof c === "string" ? flat(c) : c;
      (quad(m, [x0, l[0], z1], [x1, r[0], z1], [x1, r[1], z1], [x0, l[1], z1], [0, 0, 1], uv, o), quad(m, [x1, r[0], z0], [x0, l[0], z0], [x0, l[1], z0], [x1, r[1], z0], [0, 0, -1], uv, o));
      (quad(m, [x0, l[1], z1], [x1, r[1], z1], [x1, r[1], z0], [x0, l[1], z0], [0, 1, 0], uv, o), quad(m, [x0, l[0], z0], [x1, r[0], z0], [x1, r[0], z1], [x0, l[0], z1], [0, -1, 0], uv, o));
    },
    // the walking surface, in pieces that follow the curve
    way = (id, x0, x1, z0, z1, y0, y1, up, per = 2) => quad(mat(id, { keep: 1 }), [x0, y0 + up, z1], [x1, y1 + up, z1], [x1, y1 + up, z0], [x0, y0 + up, z0], [0, 1, 0], [[x0 / per, -z1 / per], [x1 / per, -z1 / per], [x1 / per, -z0 / per], [x0 / per, -z0 / per]], N1),
    lamp = (x, y, z) => (slab("#2E4A40", x - 0.05, x + 0.05, z - 0.05, z + 0.05, y, y + 1.5), slab(flat("#FFF4D8", { glow: 1 }), x - 0.17, x + 0.17, z - 0.17, z + 0.17, y + 1.5, y + 1.86, N1), LAMPLIGHT.push([x, y + 1.6, z, 5, 1, 0.86, 0.6, 0.6]));

  // the same tools for a bridge that runs along z: what is x there is z in the town
  function turned({ quad, wall, slab, open, solid, mat }) {
    let T3 = ([a, y, c]) => [c, y, a],
      Q = (m, a, b, c, d, n, uv, o) => quad(m, T3(b), T3(a), T3(d), T3(c), T3(n), [uv[1], uv[0], uv[3], uv[2]], o),
      U = { quad: Q, slab: (c, x0, x1, z0, z1, ...r) => slab(c, z0, z1, x0, x1, ...r), open: (a, b, c, d) => open(c, d, a, b), solid: (a, b, c, d, ...r) => solid(c, d, a, b, ...r) };
    U.wall = (m, side, f, ...r) => wall(m, { e: "s", w: "n", s: "e", n: "w" }[side], f, ...r);
    U.lamp = (x, y, z) => lamp(z, y, x);
    U.air = (x0, x1, z0, z1, h) => HOUSEAIR.push([z0, z1, x0, x1, h]);
    U.bar = (c, x0, x1, z0, z1, l, r, o = N1, uv = ONE) => {
      let m = typeof c === "string" ? flat(c) : c;
      (Q(m, [x0, l[0], z1], [x1, r[0], z1], [x1, r[1], z1], [x0, l[1], z1], [0, 0, 1], uv, o), Q(m, [x1, r[0], z0], [x0, l[0], z0], [x0, l[1], z0], [x1, r[1], z0], [0, 0, -1], uv, o));
      (Q(m, [x0, l[1], z1], [x1, r[1], z1], [x1, r[1], z0], [x0, l[1], z0], [0, 1, 0], uv, o), Q(m, [x0, l[0], z0], [x1, r[0], z0], [x1, r[0], z1], [x0, l[0], z1], [0, -1, 0], uv, o));
    };
    U.way = (id, x0, x1, z0, z1, y0, y1, up, per = 2) => Q(mat(id, { keep: 1 }), [x0, y0 + up, z1], [x1, y1 + up, z1], [x1, y1 + up, z0], [x0, y0 + up, z0], [0, 1, 0], [[x0 / per, -z1 / per], [x1 / per, -z1 / per], [x1 / per, -z0 / per], [x0 / per, -z0 / per]], N1);
    return U;
  }

  // ---- round stone bridges over the creek
  for (let q of SPANS) {
    if (q === NANPU) continue;
    let { a, b, z, w } = q, L = b - a, n = max(14, round(L / 1.3)), st = L / n, y = (x) => spanAt(min(b - 1e-4, max(a + 1e-4, x)), z) * (x > a && x < b ? 1 : 0),
      // three openings under a long one, one under a short one
      k = L > 25 ? 3 : 1, free = L - 4.4, each = free / k,
      under = (x) => {
        let u = x - a - 2.2;
        if (u <= 0 || u >= free) return -1.95;
        let v = ((u % each) / each) * 2 - 1, e = abs(v) > 1 - 0.55 / each ? 0 : sqrt(1 - v * v);
        return -1.95 + e * (y(a + 2.2 + (Math.floor(u / each) + 0.5) * each) - 0.42 + 1.95);
      };
    (open(a - 0.4, b + 0.4, z - w + 0.35, z + w - 0.35), solid(a + 0.5, b - 0.5, z - w, z - w + 0.3, 0, 0.35), solid(a + 0.5, b - 0.5, z + w - 0.3, z + w, 0, 0.35));
    for (let i = 0; i < n; i++) {
      let x0 = a + i * st, x1 = x0 + st, y0 = y(x0), y1 = y(x1);
      // slabs of two greys across the way with a dark joint between them, so that one sees from far that it goes up
      for (let j = 0; j < 2; j++) {
        let p = x0 + (j * st) / 2, r = p + st / 2, e = 0.05, yp = y(p) + 0.016, yr = y(r) + 0.016, A = z - w + 0.3, B = z + w - 0.3, up = [0, 1, 0];
        (quad(flat(j ? "#C6BFB0" : "#B2AB9C"), [p, yp, B], [r - e, yr, B], [r - e, yr, A], [p, yp, A], up, ONE, N1), quad(flat("#7E786C"), [r - e, yr, B], [r, yr, B], [r, yr, A], [r - e, yr, A], up, ONE, N1));
      }
      for (let s of [-1, 1]) {
        let f = z + s * (w - 0.15);
        bar("#CFC9BB", x0, x1, f - 0.15, f + 0.15, [y0 - 0.1, y0 + 0.2], [y1 - 0.1, y1 + 0.2]);
        bar("#DAD4C6", x0, x1, f - 0.07, f + 0.07, [y0 + 0.2, y0 + 0.78], [y1 + 0.2, y1 + 0.78]);
        bar("#C4BDAE", x0, x1, f - 0.12, f + 0.12, [y0 + 0.78, y0 + 0.92], [y1 + 0.78, y1 + 0.92]);
      }
      // the sides, down to the curve of the opening, and the curve itself
      for (let j = 0; j < 4; j++) {
        let p = x0 + (j * st) / 4, r = p + st / 4, yp = y(p), yr = y(r), up = under(p), ur = under(r), stone = flat("#ABA497");
        (quad(stone, [p, up, z + w], [r, ur, z + w], [r, yr + 0.1, z + w], [p, yp + 0.1, z + w], [0, 0, 1], ONE, N1), quad(stone, [r, ur, z - w], [p, up, z - w], [p, yp + 0.1, z - w], [r, yr + 0.1, z - w], [0, 0, -1], ONE, N1));
        (up > -1.9 || ur > -1.9) && quad(flat("#7C766C"), [p, up, z - w], [r, ur, z - w], [r, ur, z + w], [p, up, z + w], [0, -1, 0], ONE, N1);
        // a lighter ring of stones round the opening
        if (up > -1.9 && ur > -1.9) for (let s of [-1, 1]) { let f = z + s * (w + 0.03), A = [p, up, f], B = [r, ur, f], C = [r, ur + 0.26, f], D = [p, up + 0.26, f]; s > 0 ? quad(flat("#D6D0C2"), A, B, C, D, [0, 0, 1], ONE, N1) : quad(flat("#D6D0C2"), B, A, D, C, [0, 0, -1], ONE, N1); }
      }
      // posts with a round head
      if (i % 2 === 0 && i) for (let s of [-1, 1]) { let f = z + s * (w - 0.15); (slab("#CFC9BB", x0 - 0.13, x0 + 0.13, f - 0.13, f + 0.13, y0, y0 + 1.1), slab("#E4DECF", x0 - 0.1, x0 + 0.1, f - 0.1, f + 0.1, y0 + 1.1, y0 + 1.3)); }
    }
    for (let x of [a + 0.5, b - 0.5]) for (let s of [-1, 1]) { let f = z + s * (w - 0.1), e = y(x); (slab("#C4BDAE", x - 0.28, x + 0.28, f - 0.28, f + 0.28, 0, e + 1.15), slab("#DAD4C6", x - 0.36, x + 0.36, f - 0.36, f + 0.36, e + 1.15, e + 1.3), lamp(x, e + 1.3, f)); }
  }

  // ---- where the main road crosses: flat, under two steel arches
  for (let [a, b, c, d] of CITYPLAN.bridges) {
    if (d - c < 8) continue;
    (slab("#8A8F94", a - 1, b + 1, c, d, -0.62, 0.008), ground("pave", a - 1, b + 1, c, d, 0.0135), open(a - 1.2, b + 1.2, c + 0.35, d - 0.35));
    for (let x = a + 3; x < b - 2; x += 7) slab("#8E8A80", x, x + 1.1, c + 0.4, d - 0.4, -1.9, -0.6, N1);
    let L = b - a, n = 18, rise = (u) => 4.6 * sin((PI * u) / n);
    for (let f of [c + 0.16, d - 0.16]) {
      solid(a - 0.6, b + 0.6, f - 0.14, f + 0.14, 0, 0.35);
      slab("#6E8AA0", a - 0.6, b + 0.6, f - 0.2, f + 0.2, -0.5, 0.34);
      for (let y of [0.6, 0.86]) slab(iron, a - 0.6, b + 0.6, f - 0.03, f + 0.03, y, y + 0.05);
      slab("#6E8AA0", a - 0.6, b + 0.6, f - 0.06, f + 0.06, 1.08, 1.18);
      for (let i = 0; i < n; i++) {
        let x0 = a + (i * L) / n, x1 = x0 + L / n, l = rise(i), r = rise(i + 1);
        bar("#7E9CB2", x0, x1, f - 0.17, f + 0.17, [l, l + 0.42], [r, r + 0.42], {});
        i && slab("#5E7888", x0 - 0.05, x0 + 0.05, f - 0.05, f + 0.05, 0.3, max(1.14, l + 0.1));
      }
      for (let x of [a - 0.3, b + 0.3]) (slab("#C8C2B6", x - 0.42, x + 0.42, f - 0.42, f + 0.42, 0, 1.5), slab("#DAD4C6", x - 0.5, x + 0.5, f - 0.5, f + 0.5, 1.5, 1.66), lamp(x, 1.66, f));
    }
    for (let i of [6, 9, 12]) slab("#7E9CB2", a + (i * L) / n - 0.11, a + (i * L) / n + 0.11, c + 0.2, d - 0.2, rise(i) + 0.14, rise(i) + 0.36);
  }

  // ---- Nanpu Bridge: two towers, cables, from the river walk of the old town to the other side. Written as if it ran along x; U turns it
  {
    let U = turned({ quad, wall, slab, open, solid, mat });
    nanpu(U);
  }
  function nanpu({ quad, wall, slab, open, solid, lamp, bar, way, air }) {
    let { a, b, z, w, towers } = NANPU, L = b - a, n = 44, st = L / n, y = (x) => NANPU.h * sin((PI * (x - a)) / L), C = "#D4D6D4", D = "#B4B8B8";
    (open(a - 0.6, b + 0.6, z - w + 0.45, z + w - 0.45), solid(a + 0.6, b - 0.6, z - w, z - w + 0.4, 0, 0.35), solid(a + 0.6, b - 0.6, z + w - 0.4, z + w, 0, 0.35));
    for (let i = 0; i < n; i++) {
      let x0 = a + i * st, x1 = x0 + st, l = max(0, y(x0)), r = max(0, y(x1));
      (way("asphalt", x0, x1, z - 1.7, z + 1.7, l, r, 0.02), way("pave", x0, x1, z - w + 0.3, z - 1.7, l, r, 0.022), way("pave", x0, x1, z + 1.7, z + w - 0.3, l, r, 0.022));
      bar(C, x0, x1, z - w, z + w, [l - 0.75, l + 0.005], [r - 0.75, r + 0.005]);
      for (let s of [-1, 1]) {
        let f = z + s * (w - 0.18);
        (bar(C, x0, x1, f - 0.14, f + 0.14, [l, l + 0.34], [r, r + 0.34]), bar("#6E7C88", x0, x1, f - 0.03, f + 0.03, [l + 0.6, l + 0.66], [r + 0.6, r + 0.66]), bar("#8A98A4", x0, x1, f - 0.06, f + 0.06, [l + 0.98, l + 1.08], [r + 0.98, r + 1.08]));
        (slab("#6E7C88", x0 - 0.05, x0 + 0.05, f - 0.05, f + 0.05, l + 0.3, l + 1), i % 8 === 4 && lamp(x0, l + 1.05, f));
      }
      i % 2 && quad(flat("#E8E4D8"), [x0, l + 0.026, z + 0.05], [x1, r + 0.026, z + 0.05], [x1, r + 0.026, z - 0.05], [x0, l + 0.026, z - 0.05], [0, 1, 0], ONE, N1);
    }
    for (let x of [69, 87, 105]) slab(D, x - 0.6, x + 0.6, z - 2.2, z + 2.2, -1.9, y(x) - 0.7);
    let H = 20;
    for (let x of towers) {
      slab(D, x - 1.6, x + 1.6, z - w - 1.6, z + w + 1.6, -1.9, -0.4);
      for (let s of [-1, 1]) { let f = z + s * (w + 0.55); (slab(C, x - 0.65, x + 0.65, f - 0.5, f + 0.5, -0.5, H), slab("#E2E4E2", x - 0.75, x + 0.75, f - 0.6, f + 0.6, H, H + 0.4), air(x - 0.65, x + 0.65, f - 0.5, f + 0.5, H)); }
      (slab(D, x - 0.55, x + 0.55, z - w - 0.5, z + w + 0.5, y(x) - 1.5, y(x) - 0.7), slab(C, x - 0.5, x + 0.5, z - w - 0.1, z + w + 0.1, 12, 13.9), slab(C, x - 0.45, x + 0.45, z - w - 0.1, z + w + 0.1, 17.6, 18.5));
      let g = mat("sign_nanpu", { glow: 1 });
      (wall(g, "e", x + 0.53, z - 2.6, z + 2.6, 12.25, 13.65, 1, 1, N1), wall(g, "w", x - 0.53, z - 2.6, z + 2.6, 12.25, 13.65, 1, 1, N1));
      // the cables, down to both edges of the way
      for (let s of [-1, 1]) for (let e of [-1, 1]) for (let k = 1; k <= 5; k++) {
        let X = x + e * k * 2.15, f = z + s * (w - 0.02), t = H - 0.6 - (5 - k) * 1.2;
        if (X < a + 1 || X > b - 1) continue;
        let Y = y(X) + 0.3, A = [x, t, f + s * 0.4], B = [X, Y, f], U = 0.2;
// seen from the side and from the way itself
        for (let v of [0, 1]) { let [p, q] = v ? [A, B] : [B, A], m = flat("#F4F6F4"), g = (r, dy, dz) => [r[0], r[1] + dy, r[2] + dz]; (quad(m, p, q, g(q, U, 0), g(p, U, 0), [0, 0, p[0] < q[0] ? 1 : -1], ONE, N1), quad(m, g(p, 0, -U / 2), g(q, 0, -U / 2), g(q, 0, U / 2), g(p, 0, U / 2), [0, v ? 1 : -1, 0], ONE, N1)); }
      }
    }
    for (let x of [a + 0.6, b - 0.6]) for (let s of [-1, 1]) { let f = z + s * (w + 0.05); (slab(D, x - 0.45, x + 0.45, f - 0.45, f + 0.45, 0, 1.7), slab("#E2E4E2", x - 0.55, x + 0.55, f - 0.55, f + 0.55, 1.7, 1.9)); }
  }
}

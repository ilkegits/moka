// Suzhou, after photos: its railway station, Hanshan Temple (yellow walls, the great hall, the five-storey pagoda), Xiyuan Temple
// (the avenue under camphor trees, the Hall of Heavenly Kings, the pond with its pavilions), the long walk between them, and the canal.
// The city lies south of Shanghai in the same world, SU.z further on. Only the city where you are is drawn (stepCity in 86-suzhou-train).
// Everything in here is written from z = 0 (the tracks) to z = 124 (the last houses); suzhou() moves it to its place at the end.
var SU = {
    z: 230,
    from: 220, // everything south of this is Suzhou
    bridges: [-63.5, 0, 63.5],
    b0: 102.4,
    b1: 114.6,
    top: 1.75,
    // stone terraces: x0, x1, z0, z1, height, then the steps on the south side: x0, x1, how far they come out
    floors: [
      [-45.6, -24.4, 65.4, 80.6, 0.9, -38, -32, 2.2],
      [16.4, 37.6, 44.8, 57.4, 0.6, 24.2, 29.8, 1.6],
      [-39.6, -30.4, 49, 59.6, 0.6, -36.6, -33.4, 1.5],
    ],
    boats: [],
    smoke: [],
  },
  inSu = () => !S.home && S.z > SU.from,
  // how high the ground is in Suzhou: bridges, terraces and their steps
  suHill = (x, Z) => {
    let z = Z - SU.z;
    if (z > SU.b0 && z < SU.b1) for (let b of SU.bridges) if (Math.abs(x - b) < 2.4) return SU.top * Math.sin((Math.PI * (z - SU.b0)) / (SU.b1 - SU.b0));
    if (x < -90) for (let b of PJ.arches) if (Math.abs(z - b.z) < 2.4 && Math.abs(x - PJ.x) < b.half) return b.top * Math.sin((Math.PI * (x - PJ.x + b.half)) / (b.half * 2));
    for (let [x0, x1, z0, z1, y, a, b, out] of SU.floors) {
      if (x > x0 && x < x1 && z > z0 && z <= z1) return y;
      if (x > a && x < b && z > z1 && z < z1 + out) return y * (1 - (z - z1) / out);
    }
    return 0;
  };
function suzhou(i, tools, sh, my) {
  let lists = [SOLIDS, ROOFS, OPEN, BLOCKS, POSTS, LAMPLIGHT],
    was = lists.map((l) => l.length);
  i.into(0, 0, SU.z, 0, () => suzhouTown(i, tools, sh, my));
  let at = [[4, 5], [2, 3], [2, 3], [2, 3], [1], [2]];
  lists.forEach((l, k) => {
    for (let n = was[k]; n < l.length; n++) {
      at[k].forEach((q) => (l[n][q] += SU.z));
      l[n].box && l[n].box.forEach((r) => ((r[2] += SU.z), (r[3] += SU.z)));
    }
  });
}
function suzhouTown(i, tools, sh, my) {
  let { on, ground, roof, solid, block, post, open, TREES } = tools,
    { add, plane, mat, flat, vox, M, eave, lamp } = i,
    { L: rnd, mn, swept, lantern, B: crown, P: trunk } = sh,
    { cube, bench, smallTree, flowers } = my,
    { PI, sin, cos, abs, max, min, round, sqrt } = Math,
    W = PI / 2,
    G = { glow: 1 },
    CUT = { cut: 1, two: 1 },
    YEL = "#F0B02A",
    RED = "#8E2A20",
    DARK = "#3A2A28",
    WHITE = "#F2EFE8",
    STONE = "#D6D2C4",
    pic = (id, w, h, x, y, z, r = 0, g = G) => add(plane(id, w, h, { fit: 1 }), mat(id, g), x, y, z, r, { nc: 1 }),
    // a picture repeated: every per metres along, n times on top of each other
    rep = (id, w, h, per, n, x, y, z, r = 0, g = {}) => {
      let p = new THREE.PlaneGeometry(w, h),
        q = p.attributes.uv,
        k = max(1, round(w / per));
      for (let e = 0; e < q.count; e++) q.setXY(e, q.getX(e) * k, q.getY(e) * n);
      return add(p, mat(id, g), x, y, z, r, { nc: 1 });
    },
    four = (id, x, z, dx, dz, h, y, per, g = G) => [[0, 0, dz, dx], [W, dx, 0, dz], [PI, 0, -dz, dx], [-W, -dx, 0, dz]].forEach(([r, a, b, l]) => rep(id, l * 2 - 0.02, h, per, 1, x + a + sin(r) * 0.02, y, z + b + cos(r) * 0.02, r, g)),
    ball = (c, r, x, y, z) => add(new THREE.SphereGeometry(r, 10, 8), flat(c, G), x, y, z),
    slab = (id, x0, x1, z0, z1, y0, y1) => add(i.box(id, x1 - x0, y1 - y0, z1 - z0), mat(id, { keep: 1 }), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2),
    rail = (len, x, y, z, r = 0, g = CUT) => rep("ja_rail", len, 0.75, 2, 1, x, y + 0.375, z, r, g);

  // ---- the ground under everything; it stops at the canal
  for (let [x0, x1, z0, z1] of [[-150, -106, 12, 104], [-98.5, 89, 12, 104], [-150, 89, -60, 12], [-150, 89, 113, 175]]) ground("su_grass", x0, x1, z0, z1, -0.012);
  // ================ walls
  let // the walls are only noted here and drawn at the end (see WALLS), when every wall is known
    WALLS = [],
    wall = (x0, x1, z0, z1, h = 2.7, white) => WALLS.push({ x0, x1, z0, z1, h, white }),
    // runs along x?
    along = (A) => A.x1 - A.x0 > A.z1 - A.z0,
    // a wall that ends against a wall across its end (a corner, or a wall meeting the side of another) runs on to that wall's outside
    // face, so no bare stripe of body shows at the joint: [how far on at the lower end, how far on at the upper end]
    cornerEnds = (A) => {
      let hx = along(A),
        c = hx ? (A.z0 + A.z1) / 2 : (A.x0 + A.x1) / 2,
        a0 = hx ? A.x0 : A.z0,
        a1 = hx ? A.x1 : A.z1,
        out = [0, 0],
        inside = (p, lo, hi) => p >= lo - 0.01 && p <= hi + 0.01;
      for (let B of WALLS) {
        if (B === A || along(B) === hx || B.x1 - B.x0 === B.z1 - B.z0) continue;
        let b0 = hx ? B.x0 : B.z0,
          b1 = hx ? B.x1 : B.z1;
        if (!inside(c, hx ? B.z0 : B.x0, hx ? B.z1 : B.x1)) continue;
        if (inside(a0, b0, b1) && a0 - b0 > 0.05 && a0 - b0 <= 0.6) out[0] = max(out[0], a0 - b0);
        if (inside(a1, b0, b1) && b1 - a1 > 0.05 && b1 - a1 <= 0.6) out[1] = max(out[1], b1 - a1);
      }
      return out;
    },
    drawWall = ({ x0, x1, z0, z1, h, white }) => {
      let w = x1 - x0,
        d = z1 - z0,
        [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2],
        hx = w > d,
        l = max(w, d),
        t = min(w, d),
        [e0, e1] = cornerEnds({ x0, x1, z0, z1 }),
        tot = e0 + e1,
        // the middle of the picture and foot moves towards the longer end
        sh = (e1 - e0) / 2,
        ox = hx ? sh : 0,
        oz = hx ? 0 : sh;
      cube(white ? WHITE : YEL, w, h, d, cx, h / 2, cz);
      for (let s of [-1, 1]) {
        let [x, z, r] = hx ? [cx + ox, cz + s * (t / 2 + 0.015), s > 0 ? 0 : PI] : [cx + s * (t / 2 + 0.015), cz + oz, s * W];
        (white || rep("su_yellow", l + tot, h - 0.5, 2, 1, x, 0.5 + (h - 0.5) / 2, z, r), on(x, z, r, () => rep("su_base", l + tot + 0.04, 0.55, 2, 1, 0, 0.275, 0.05)), on(x, z, r, () => cube("#7E8488", l + tot + 0.04, 0.55, 0.05, 0, 0.27, 0.02)));
      }
      (cube("#33363C", hx ? w + tot : w + 0.24, 0.2, hx ? d + 0.24 : d + tot, cx + ox, h + 0.02, cz + oz), eave(cx + ox, h + 0.12, cz + oz, l + tot, hx ? 0 : W, "tile", 0.5), solid(x0, x1, z0, z1, 0, h + 0.5));
    },
    // the three stone slabs: read from the right to the left, like the real ones
    slabs = (x, z, r, gap = 1.7) => on(x, z, r, () => ["su_si", "su_shan", "su_han"].forEach((id, k) => (cube("#B8B6AA", 0.98, 1.2, 0.06, (k - 1) * gap, 1.62, 0.04), pic(id, 0.92, 1.13, (k - 1) * gap, 1.62, 0.08, 0)))),
    // a round-topped way through a wall that runs along x (turn 0) or z (turn W): two posts, a lintel, a little roof
    door = (x, z, turn, w = 1.9, board) => {
      on(x, z, turn, () => {
        for (let s of [-1, 1]) (cube(YEL, 0.5, 3.5, 0.8, s * (w / 2 + 0.25), 1.75, 0), cube("#7E8488", 0.56, 0.55, 0.86, s * (w / 2 + 0.25), 0.27, 0), cube(STONE, 0.12, 2.5, 0.84, s * (w / 2 + 0.02), 1.25, 0));
        (cube(YEL, w + 1, 0.95, 0.8, 0, 3.05, 0), cube(STONE, w + 0.1, 0.12, 0.84, 0, 2.54, 0));
        for (let s of [-1, 1]) (cube(STONE, 0.3, 0.16, 0.84, s * (w / 2 - 0.1), 2.44, 0), cube(STONE, 0.16, 0.16, 0.84, s * (w / 2 - 0.02), 2.3, 0));
        for (let s of [0, PI]) board && on(0, 0, s, () => (cube("#2A1A12", 1.72, 0.58, 0.05, 0, 3.08, 0.43), pic(board, 1.62, 0.5, 0, 3.08, 0.47)));
      });
      swept(x, z, w + 2.6, 2, 3.5, 0.75, 0.5, w + 1.2, turn);
      let [c, s] = [abs(cos(turn)) > 0.5, w / 2];
      for (let k of [-1, 1]) c ? solid(x + k * (s + 0.25) - 0.25, x + k * (s + 0.25) + 0.25, z - 0.4, z + 0.4, 0, 4.2) : solid(x - 0.4, x + 0.4, z + k * (s + 0.25) - 0.25, z + k * (s + 0.25) + 0.25, 0, 4.2);
      c ? solid(x - s, x + s, z - 0.5, z + 0.5, 2.5, 4.2) : solid(x - 0.5, x + 0.5, z - s, z + s, 2.5, 4.2);
      c ? open(x - s + 0.3, x + s - 0.3, z - 1.6, z + 1.6) : open(x - 1.6, x + 1.6, z - s + 0.3, z + s - 0.3);
    },
    // ================ trees and lights
    leaf = (cols) => recolor(crown, { "#D8B84A": cols[0], "#A4BE62": cols[1], "#7E9E4A": cols[2], "#5E8040": cols[3] }),
    GREEN = leaf(["#9CBC56", "#7CA64A", "#578A3E", "#3E6C34"]),
    FALL = leaf(["#F6B048", "#E87A34", "#CC5230", "#9E3A28"]),
    leaves = M({ dith: 1, tree: 1 }),
    bark = M(),
    tree = (x, z, kind = GREEN, bed = 1) => {
      (add(kind, leaves, x, 0, z, x * 1.7 + z), add(trunk, bark, x, 0.02, z, x * 2.3), post(x, z, 0.45));
      bed && (add(mn(1.05, 1.1, 0.2, 14), flat("#B4B0A4"), x, 0.1, z), add(mn(0.92, 0.92, 0.06, 14), flat("#5E8446"), x, 0.19, z), post(x, z, 1.25));
      (TREES.add(solid(x - 2.4, x + 2.4, z - 2.3, z + 2.3, 4.3, 7.4)), TREES.add(solid(x - 0.15, x + 0.15, z - 0.15, z + 0.15, 0, 4.4)));
    },
    // only seen from far away: behind the houses and the tracks
    far = (x, z, kind = GREEN, k = 1) => { add(kind, leaves, x, 0, z, x + z).scale.setScalar(k); add(trunk, bark, x, 0, z).scale.setScalar(k); },
    willow = (x, z, s = 1) => {
      let rod = (a, b, r) => { let d = v3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = add(mn(r * 0.6, r, d.length(), 6), flat("#6A5444"), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); };
      (rod([x, 0, z], [x + 0.2, 2.1 * s, z], 0.22), post(x, z, 0.36));
      for (let k = 0; k < 8; k++) {
        let a = k * 0.8,
          b = [x + 0.2 + cos(a) * 1.7 * s, (3.5 + (k % 3) * 0.4) * s, z + sin(a) * 1.7 * s];
        rod([x + 0.2, 2 * s, z], b, 0.11);
        for (let q = 0; q < 8; q++) { let h = (1.3 + rnd(k, q, 3) * 1.5) * s, u = 0.35 + q / 9; cube(["#A8C85A", "#8CB24A", "#BCD46A"][(q + k) % 3], 0.07, h, 0.07, x + 0.2 + (b[0] - x - 0.2) * u + (rnd(q, k, 1) - 0.5) * 0.7, 2 * s + (b[1] - 2 * s) * u + 0.3 - h / 2, z + (b[2] - z) * u + (rnd(q, k, 2) - 0.5) * 0.7, q); }
      }
      TREES.add(solid(x - 2, x + 2.2, z - 2, z + 2, 1.7, 4.6 * s));
    },
    // a black post with two lanterns, as on the avenue of Xiyuan Temple
    light = (x, z, r = 0) => {
      let c = "#26282C";
      (add(mn(0.05, 0.08, 3.3, 8), flat(c), x, 1.65, z), add(mn(0.14, 0.17, 0.4, 8), flat(c), x, 0.2, z), post(x, z, 0.3));
      on(x, z, r, () => { cube(c, 1.3, 0.05, 0.05, 0, 3.1, 0); for (let s of [-1, 1]) (cube("#FFF4D8", 0.2, 0.32, 0.2, s * 0.56, 2.8, 0, 0, { glow: 1, nc: 1 }), cube(c, 0.3, 0.05, 0.3, s * 0.56, 3, 0), cube(c, 0.18, 0.05, 0.18, s * 0.56, 3.05, 0), cube(c, 0.26, 0.05, 0.26, s * 0.56, 2.62, 0)); });
    },
    // a stone lantern
    toro = (x, z, s = 1) => {
      (cube("#C8C2AE", 0.8 * s, 0.18, 0.8 * s, x, 0.09, z), cube("#D8D2BE", 0.6 * s, 0.16, 0.6 * s, x, 0.26, z), add(mn(0.15 * s, 0.19 * s, 0.75 * s, 8), flat("#D8D2BE"), x, 0.34 + 0.37 * s, z), cube("#D8D2BE", 0.56 * s, 0.12, 0.56 * s, x, 0.38 + 0.78 * s, z));
      (cube("#FFE6A0", 0.26 * s, 0.32 * s, 0.26 * s, x, 0.44 + 1 * s, z, 0, { glow: 1, nc: 1 }), add(mn(0.08 * s, 0.56 * s, 0.32 * s, 4), flat("#C8C2AE"), x, 0.46 + 1.34 * s, z, PI / 4), add(new THREE.SphereGeometry(0.11 * s, 8, 6), flat("#D8D2BE"), x, 0.48 + 1.56 * s, z));
      for (let a of [-1, 1]) for (let b of [-1, 1]) cube("#D8D2BE", 0.09 * s, 0.34 * s, 0.09 * s, x + a * 0.17 * s, 0.44 + 1 * s, z + b * 0.17 * s);
      post(x, z, 0.55 * s);
    },
    // a lawn beside a walk, with low posts and a rope along its edges
    lawn = (x0, x1, z0, z1, sides = "ew") => {
      let rope = (ax, az, bx, bz) => {
        let l = abs(bx - ax) + abs(bz - az),
          n = max(1, round(l / 2.4)),
          along = abs(bx - ax) > 0.1;
        for (let k = 0; k <= n; k++) cube("#4A342A", 0.09, 0.5, 0.09, ax + ((bx - ax) * k) / n, 0.25, az + ((bz - az) * k) / n);
        cube("#6E5444", along ? l : 0.03, 0.03, along ? 0.03 : l, (ax + bx) / 2, 0.4, (az + bz) / 2, 0, { nc: 1 });
      };
      (block(x0 - 0.35, x1 + 0.35, z0 - 0.35, z1 + 0.35), cube("#5E8446", x1 - x0, 0.05, z1 - z0, (x0 + x1) / 2, 0.02, (z0 + z1) / 2, 0, { nc: 1 }), rep("su_grass", x1 - x0, z1 - z0, 2, max(1, round((z1 - z0) / 2)), (x0 + x1) / 2, 0.055, (z0 + z1) / 2, 0, { keep: 1 }).rotateX(-W));
      (sides.includes("e") && rope(x1, z0, x1, z1), sides.includes("w") && rope(x0, z0, x0, z1), sides.includes("s") && rope(x0, z1, x1, z1), sides.includes("n") && rope(x0, z0, x1, z0));
    },
    pot = (x, z, c = "#3A62A8") => {
      (add(mn(0.26, 0.19, 0.42, 10), flat(c), x, 0.21, z), add(mn(0.27, 0.27, 0.05, 10), flat("#E8ECF2"), x, 0.41, z), post(x, z, 0.36));
      for (let k = 0; k < 7; k++) cube(["#4E7A3C", "#6E9A50"][k % 2], 0.07, 0.4, 0.07, x + sin(k * 1.3) * 0.12, 0.58, z + cos(k * 1.3) * 0.12, k, { rx: cos(k) * 0.4, rz: sin(k) * 0.4 });
    },
    // a small bent pine in a dark bowl
    pine = (x, z, s = 1) => {
      (add(mn(0.42, 0.32, 0.36, 10), flat("#4A3A34"), x, 0.18, z), cube("#6A4E3E", 0.1, 0.7, 0.1, x + 0.05, 0.65, z, 0, { rz: 0.3 * s }), cube("#6A4E3E", 0.08, 0.6, 0.08, x - 0.12 * s, 1.15, z, 0, { rz: -0.4 * s }), post(x, z, 0.55));
      for (let [a, y, b, r] of [[-0.4, 1.05, 0.1, 0.34], [0.35, 1.25, -0.1, 0.3], [-0.1, 1.55, 0.05, 0.36], [0.05, 0.9, 0.3, 0.22]]) { let m = add(new THREE.IcosahedronGeometry(r, 1), flat(["#3E6A3E", "#4E7E46"][(y * 10) & 1]), x + a * s, y, z + b); m.scale.y = 0.42; }
    },
    smoke = (x, y, z, n = 4) => { for (let k = 0; k < n; k++) { let m = cube("#F4F2EC", 0.14, 0.14, 0.14, x, y, z, 0, { nc: 1, glow: 1 }); ((m.free = 1), SU.smoke.push({ m, x: x + (k % 2 ? 0.2 : -0.2), y, z, k: k / n })); } },
    // the tall bronze burner in front of a hall
    burner = (x, z, Y = 0, s = 1) => {
      let [B, D, L] = ["#4E5A56", "#36423E", "#6A786F"],
        ring = (a, b, h, y, c) => add(mn(a * s, b * s, h * s, 8), flat(c), x, Y + y * s, z, PI / 8);
      (add(mn(1.1 * s, 1.2 * s, 0.3 * s, 8), flat("#D6D2C4"), x, Y + 0.15 * s, z, PI / 8), ring(0.5, 0.62, 0.4, 0.5, D), ring(0.78, 0.5, 0.55, 0.95, B), ring(0.86, 0.86, 0.1, 1.26, L));
      for (let [y, r] of [[1.32, 0.46], [2.1, 0.38], [2.8, 0.3]]) {
        ring(r * 0.62, r * 0.62, 0.5, y + 0.25, "#F08A3A").material = flat("#F08A3A", G);
        for (let k = 0; k < 6; k++) cube(D, 0.07 * s, 0.52 * s, 0.07 * s, x + sin((k * PI) / 3) * r * 0.72 * s, Y + (y + 0.25) * s, z + cos((k * PI) / 3) * r * 0.72 * s);
        (ring(r * 0.4, r + 0.3, 0.26, y + 0.62, B), ring(r + 0.32, r + 0.32, 0.05, y + 0.49, L));
      }
      (ring(0.05, 0.16, 0.45, 3.75, D), ball("#D8A032", 0.1 * s, x, Y + 4 * s, z), post(x, z, 1.45 * s), solid(x - 0.8 * s, x + 0.8 * s, z - 0.8 * s, z + 0.8 * s, Y, Y + 4 * s), smoke(x, Y + 2.2 * s, z));
    },
    // ================ a terrace with steps and white railings
    terrace = ([x0, x1, z0, z1, Y, a, b, out]) => {
      let n = Math.max(3, round(Y / 0.15)),
        slope = Math.atan2(Y, out);
      (slab("su_quay", x0, x1, z0, z1, 0, Y - 0.08), slab("su_pave", x0 - 0.08, x1 + 0.08, z0, z1 + 0.08, Y - 0.08, Y));
      for (let k = 0; k < n; k++) slab("ja_step", a, b, z1, z1 + out - (k * out) / n, (k * Y) / n, ((k + 1) * Y) / n - 0.012);
      // only the thin line under a railing stops you, and the railing fades when it hides you
      let strip = (p, q, u, v, y) => { let r = solid(p, q, u, v, y, Y + 0.75); ((r.box = [[p, q, u, v], [p, q, u, v]]), block(p - 0.3, q + 0.3, u - 0.3, v + 0.3)); };
      for (let s of [-1, 1]) {
        let [e, f] = s < 0 ? [x0, a] : [b, x1],
          sx = s < 0 ? a : b;
        (rail(f - e - 0.1, (e + f) / 2, Y, z1 - 0.06), strip(e, f - 0.02, z1 - 0.12, z1, Y), rail(z1 - z0, s < 0 ? x0 + 0.06 : x1 - 0.06, Y, (z0 + z1) / 2, W, { ...CUT, keep: 1 }), strip(s < 0 ? x0 : x1 - 0.1, s < 0 ? x0 + 0.1 : x1, z0, z1, Y));
        let m = cube("#F4F2EC", 0.18, 0.55, Math.hypot(out, Y), sx, Y / 2 + 0.32, z1 + out / 2);
        ((m.rotation.x = slope), cube("#F4F2EC", 0.26, 0.9, 0.26, sx, 0.45, z1 + out), add(new THREE.SphereGeometry(0.16, 8, 6), flat("#F4F2EC"), sx, 0.98, z1 + out), strip(sx - 0.1, sx + 0.1, z1, z1 + out + 0.12, 0));
      }
      strip(x0, x1, z0, z0 + 0.1, Y);
    },
    TEM = (TEMPLEKIT ||= temples(i, tools, sh, my, { pic, rep })),
    // a great hall that looks to the south: red doors in the middle, yellow walls beside them, two roofs. n: how many door bays
    greatHall = (cx, z, w, d, Y, n, H = 3.5, inside) => {
      let
        f = z + d / 2,
        doors = n * 3,
        side = (w - doors) / 2,
        beam = "#2E3A5E";
      if (inside) {
        // a hall you can walk into: the middle doors stand open
        TEM.shell(cx, z, w, d, Y, H, [3, 3.3], 0, YEL);
        for (let s of [-1, 1]) (cube("#7E8488", side + n * 1.5 - 1.5, 0.4, 0.08, cx + s * (1.5 + (side + n * 1.5 - 1.5) / 2), Y + 0.2, f + 0.02), cube("#7E8488", 0.08, 0.4, d, cx + s * (w / 2 + 0.02), Y + 0.2, z));
        for (let s of [-1, 1]) for (let r of [-W, W]) pic("su_door", 1.35, 3.2, cx + s * 1.44 + (r > 0 ? 0.02 : -0.02), Y + 1.62, f - 1.1, r);
        (TEM.greatRoom(cx, z, w - 0.7, d - 0.7, Y, H), TEM.adorn(cx, z, w - 0.7, d - 0.7, Y, H, 3, 0));
      } else (cube(YEL, w, H, d, cx, Y + H / 2, z), cube("#7E8488", w + 0.1, 0.4, d + 0.1, cx, Y + 0.2, z));
      for (let k = 0; k < n; k++) (inside && k === (n - 1) / 2) || pic(k === (n - 1) / 2 ? "su_buddha" : "su_door", 3, min(H, 5) - 0.1, cx + (k - (n - 1) / 2) * 3, Y + min(H, 5) / 2, f + 0.07);
      // a high hall has a second row of windows and a painted beam above the doors
      if (H > 5) (rep("su_beam", w, 0.6, 3, 1, cx, Y + 5.2, f + 0.09, 0, G), rep("ja_eave", w, 1.2, 1.2, 1, cx, Y + 6.1, f + 0.08, 0, G));
      for (let s of [-1, 1]) {
        let x = cx + s * (doors / 2 + side / 2);
        (rep("su_yellow", side, 2.9, 2, 1, x, Y + 1.85, f + 0.03), side > 3 ? (pic("su_square", 1.25, 1.05, x - s * 0.75, Y + 1.85, f + 0.06), pic("su_wheel", 1.05, 1.05, x + s * 0.85, Y + 1.85, f + 0.06, 0, { ...G, cut: 1 })) : pic("su_wheel", 1.3, 1.3, x, Y + 1.95, f + 0.06, 0, { ...G, cut: 1 }));
        (rep("su_yellow", d, 2.9, 2, 1, cx + s * (w / 2 + 0.02), Y + 1.85, z, s * W), pic("su_wheel", 1.5, 1.5, cx + s * (w / 2 + 0.05), Y + 1.95, z, s * W, { ...G, cut: 1 }));
      }
      rep("su_yellow", w, 2.9, 2, 1, cx, Y + 1.85, z - d / 2 - 0.02, PI);
      for (let k of [-1, 1]) pic("su_square", 1.25, 1.05, cx + k * w * 0.28, Y + 1.85, z - d / 2 - 0.05, PI);
      // columns under the eaves, a painted beam, lanterns
      for (let k = 0; k <= n; k++) { let x = cx + (k - n / 2) * 3; (add(mn(0.15, 0.15, H, 10), flat("#A83226"), x, Y + H / 2, f + 1.05), add(mn(0.25, 0.28, 0.18, 10), flat("#E8E2D6"), x, Y + 0.09, f + 1.05), post(x, f + 1.05, 0.34)); }
      for (let s of [-1, 1]) (add(mn(0.15, 0.15, H, 10), flat("#A83226"), cx + s * (w / 2 + 0.6), Y + H / 2, f + 1.05), post(cx + s * (w / 2 + 0.6), f + 1.05, 0.34));
      (cube(beam, w + 1.6, 0.34, 0.16, cx, Y + H - 0.12, f + 1.05), rep("ja_eave", w + 1.6, 0.34, 1.2, 1, cx, Y + H - 0.12, f + 1.15, 0, G));
      // none in the middle of an open door, it would hang in front of the lens
      for (let k = 0; k < n; k++) (inside && k === (n - 1) / 2) || lantern(cx + (k - (n - 1) / 2) * 3, Y + 2.75, f + 1.45, 0.26);
      swept(cx, z, w + 4.4, d + 4.4, Y + H + 0.1, 1.35, 0.85, w - 1.4);
      // between the roofs: the four red panels with the name of the hall
      let y2 = Y + H + 1.95;
      (cube("#5A1E1A", w * 0.78, 1.7, d * 0.62, cx, y2, z), rep("ja_eave", w * 0.78, 0.4, 1.2, 1, cx, y2 + 0.55, z + d * 0.31 + 0.02, 0, G), rep("ja_eave", w * 0.78, 0.4, 1.2, 1, cx, y2 + 0.55, z - d * 0.31 - 0.02, PI, G));
      for (let k = 0; k < 4; k++) (cube("#5A1410", 1.02, 1.02, 0.06, cx + (k - 1.5) * w * 0.17, y2 - 0.05, z + d * 0.31 + 0.42), pic("sign_su_d" + (k + 1), 0.92, 0.92, cx + (k - 1.5) * w * 0.17, y2 - 0.05, z + d * 0.31 + 0.47));
      (swept(cx, z, w + 1.2, d + 1.6, y2 + 0.75, 2.5, 1.15, w * 0.58), cube("#E0AE3A", w * 0.58, 0.12, 0.28, cx, y2 + 3.45, z), cube("#4A4E54", w * 0.58, 0.4, 0.2, cx, y2 + 3.65, z), ball("#F0C24A", 0.26, cx, y2 + 4.05, z));
      for (let s of [-1, 1]) for (let k = 0; k < 4; k++) cube("#4A4E54", 0.4 - k * 0.07, 0.3, 0.22, cx + s * (w * 0.29 + (k === 3 ? -0.14 : k * 0.05)), y2 + 3.7 + k * 0.27, z);
      (solid(cx - w / 2, cx + w / 2, z - d / 2, z + d / 2, inside ? Y + H : 0, Y + H + 5.1), solid(cx - w / 2 - 2, cx + w / 2 + 2, z - d / 2 - 2, z + d / 2 + 2, Y + H + 0.1, Y + H + 1.2), inside || block(cx - w / 2 - 0.35, cx + w / 2 + 0.35, z - d / 2 - 0.4, f + 0.4));
      for (let k = -1; k < 2; k++) LAMPLIGHT.push([cx + k * w * 0.32, Y + 3, f + 2.4, 5.4, 1, 0.72, 0.4, 0.62]);
    },
    // ================ a white house with dark tiles; the walls at its ends stand up in steps, like horses' heads
    house = (x0, x1, z0, z1, r, { h = 3, up = 0, n = 0, back } = {}) => {
      let w = x1 - x0,
        d = z1 - z0,
        [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2],
        along = abs(cos(r)) > 0.5, // its front runs along x
        H = h + (up ? 2.7 : 0),
        l = along ? w : d,
        deep = along ? d : w,
        rise = deep * 0.27;
      (cube(WHITE, w, H, d, cx, H / 2, cz), cube("#8E9294", w + 0.06, 0.45, d + 0.06, cx, 0.22, cz), solid(x0, x1, z0, z1, 0, H + rise * 0.7));
      on(cx, cz, r, () => {
        let f = deep / 2 + 0.03,
          c = max(1, floorOf(l / 2.6)),
          p = l / c;
        for (let k = 0; k < c; k++) {
          let x = (k - (c - 1) / 2) * p,
            t = (k * 2 + n * 3) % 5;
          t === 1 ? pic("su_shop", min(p - 0.3, 2.5), 2.3, x, 1.17, f) : t === 3 ? (pic("su_hdoor", 1.35, 2.25, x, 1.13, f), cube("#33363C", 1.9, 0.12, 0.6, x, 2.5, f + 0.2), cube("#8E9294", 1.6, 0.12, 0.5, x, 0.06, f + 0.2)) : (pic("su_win", 1.25, 1.05, x, 1.65, f), cube("#33363C", 1.6, 0.09, 0.34, x, 2.35, f + 0.12));
          t === 1 && [-1, 1].forEach((s) => lantern(x + (s * min(p - 0.3, 2.5)) / 2 - s * 0.15, 2.45, f + 0.4, 0.2));
          up && (pic("su_win", 1.25, 1.05, x, h + 1.35, f), cube("#33363C", 1.6, 0.08, 0.3, x, h + 1.98, f + 0.1));
        }
        up && (cube("#33363C", l, 0.1, 0.7, 0, h + 0.18, f + 0.25, 0, { rx: 0.35 }), cube("#4A4E54", l, 0.08, 0.1, 0, h + 0.33, f + 0.02));
        for (let s of [-1, 1]) for (let [k, y] of [[1, 0.35], [0.66, rise * 0.62 + 0.35], [0.3, rise + 0.4]]) (cube(WHITE, 0.26, y + 0.5, deep * k + 0.3, s * (l / 2 - 0.1), H + (y - 0.5) / 2, 0), cube("#33363C", 0.42, 0.12, deep * k + 0.5, s * (l / 2 - 0.1), H + y + 0.04, 0), [-1, 1].forEach((q) => cube("#33363C", 0.42, 0.2, 0.14, s * (l / 2 - 0.1), H + y + 0.17, q * (deep * k + 0.36) * 0.5)));
        gable(l - 0.4, deep + 0.7, H, rise);
      });
      back && on(cx, cz, back[0], () => back[1](l, deep, H, up, n, h));
    },
    floorOf = Math.floor,
    // two slopes of dark tiles over a house, the ridge along x
    gable = (l, d, y, h) => {
      let a = Math.atan2(h, d / 2),
        s = Math.hypot(h, d / 2);
      for (let q of [-1, 1]) { let m = add(i.box("tile", l, 0.12, s), mat("tile"), 0, y + h / 2 + 0.05, (q * d) / 4, 0, { rx: q * a }); m.castShadow = !0; }
      (cube("#4A4E54", l, 0.2, 0.24, 0, y + h + 0.16, 0), cube("#33363C", l, 0.08, d - 0.1, 0, y + 0.02, 0));
    },
    // back: [turn, how to draw it] for houses whose other side is seen too
    row = (r, at, a, b, d, seed = 0, up = 0.4, back) => {
      let x = a,
        k = seed;
      while (x < b - 0.5) {
        let w = min(5.4 + rnd(k, seed, 5) * 2.6, b - x);
        if (b - x - w < 3.6) w = b - x;
        let o = { h: 2.9 + rnd(k, 3, seed) * 0.3, up: rnd(k, seed, 9) < up, n: k, back };
        // r: which way the front looks; at: where the front stands
        abs(cos(r)) > 0.5 ? house(x + 0.02, x + w - 0.02, cos(r) > 0 ? at - d : at, cos(r) > 0 ? at : at + d, r, o) : house(sin(r) > 0 ? at - d : at, sin(r) > 0 ? at : at + d, x + 0.02, x + w - 0.02, r, o);
        ((x += w), k++);
      }
    };

  // ================ the station
  {
    let F = 21;
    (cube("#8A857A", 142, 0.05, 9, 0, 0.02, 4, 0, { nc: 1 }), ground("su_pave", -16, 16, 8, 34.2, 0.018), cube("#8E8A80", 32, 0.5, 0.3, 0, -0.23, 7.9), cube("#F6D266", 30, 0.012, 0.22, 0, 0.03, 8.7, 0, { nc: 1 }));
    for (let k = -46; k <= 46; k++) cube("#5E4A3A", 0.3, 0.07, 2.4, k, 0.05, 5, 0, { nc: 1 });
    for (let s of [-0.75, 0.75]) cube("#A8B0BC", 94, 0.09, 0.09, 0, 0.11, 5 + s, 0, { nc: 1 });
    // hills with a tunnel at both ends
    for (let s of [-1, 1]) {
      (cube("#6E8E4E", 40, 8, 22, s * 66.6, 4, 2), cube("#7EA05A", 34, 3, 17, s * 67.6, 9, 1), cube("#8E8A84", 0.8, 5.6, 7, s * 46.4, 2.8, 5), cube("#1A1418", 0.5, 4, 3.6, s * 46.1, 2, 5), cube("#A8A294", 0.7, 0.5, 4.2, s * 46, 4.2, 5));
      for (let k = 0; k < 10; k++) add(new THREE.IcosahedronGeometry(1.3 + rnd(k, 1, s), 0), flat(["#5E8A44", "#4E7A3C", "#7EA05A"][k % 3]), s * (49 + rnd(k, 2, s) * 34), 9.5 + rnd(k, 5, 1), -7 + rnd(k, 3, s) * 17, k);
    }
    for (let k = 0; k < 52; k++) cube("#5A7A6A", 0.1, 1.5, 0.1, -44 + k * 1.7, 0.75, 0.4);
    for (let y of [0.4, 0.9, 1.4]) cube("#5A7A6A", 90, 0.06, 0.06, 0, y, 0.4);
    for (let k = 0; k < 17; k++) far(-44 + k * 5.5, -3.4 - (k & 1) * 2.4, k % 4 === 2 ? FALL : GREEN, 1 + (k % 3) * 0.12);
    // the platform and its roof
    for (let k = 0; k < 5; k++) (add(mn(0.11, 0.13, 5.8, 8), flat("#4A2E28"), -12 + k * 6, 2.9, 11.4), post(-12 + k * 6, 11.4, 0.35));
    (cube("#EDEAE2", 29, 0.12, 4.4, 0, 5.82, 11.4), cube("#33363C", 29.4, 0.2, 4.8, 0, 5.96, 11.4), eave(0, 6.05, 11.4, 29, 0, "tile", 2.2, 0.16), solid(-14.6, 14.6, 9, 13.8, 5.7, 6.6));
    (cube("#1E5AA0", 1.1, 0.5, 0.08, 7, 3.2, 11.4), cube("#4A2E28", 0.06, 2.4, 0.06, 7, 4.6, 11.4), pic("sign_p1", 1, 0.44, 7, 3.2, 11.45), pic("sign_p1", 1, 0.44, 7, 3.2, 11.35, PI), bench(-9, 12.2), bench(-3, 12.2), bench(3.2, 12.2));
    // the hall: white walls, dark beams, a wide tiled roof with a smaller one on top
    for (let k = 0; k <= 7; k++) { let x = -14 + k * 4; for (let z of [F, 15]) (cube(WHITE, 0.7, 6, 0.7, x, 3, z), cube("#8E9294", 0.84, 0.4, 0.84, x, 0.2, z), cube("#4A2E28", 0.8, 0.16, 0.8, x, 5.8, z), post(x, z, 0.62), solid(x - 0.35, x + 0.35, z - 0.35, z + 0.35, 0, 6)); }
    for (let s of [-1, 1]) (cube(WHITE, 0.4, 6, 6, s * 14.3, 3, 18), solid(s * 14.3 - 0.25, s * 14.3 + 0.25, 14.8, 21.2, 0, 6), pic("su_round", 1.7, 1.7, s * 14.53, 1.8, 18, s * W, { ...G, cut: 1 }));
    (cube(WHITE, 29.4, 1.5, 6.9, 0, 6.7, 18), cube("#4A2E28", 29.6, 0.24, 7.1, 0, 6, 18), swept(0, 18, 33, 10.6, 7.4, 1.7, 1, 24), solid(-14.8, 14.8, 14.4, 21.6, 5.9, 9.1));
    (cube(WHITE, 13, 1.7, 4, 0, 9.5, 18), swept(0, 18, 16.4, 7, 10.3, 1.9, 1, 10), solid(-6.5, 6.5, 16, 20, 8.5, 12.1));
    for (let k = -2; k < 3; k++) pic("su_win", 1.5, 1, k * 2.4, 9.5, F - 0.97);
    (cube("#3A100C", 6.2, 1.24, 0.08, 0, 6.74, F + 0.48), pic("sign_suzhou", 6, 1.15, 0, 6.74, F + 0.54));
    for (let k = 0; k < 6; k++) lamp(-10 + k * 4, 5, 18);
    // which train goes where: this one only knows Shanghai
    (cube("#1A2430", 3.6, 0.86, 0.08, 0, 3.4, 14.6), [-1.5, 1.5].forEach((k) => cube("#4A2E28", 0.06, 2.2, 0.06, k, 4.9, 14.6)), pic("sign_su_board", 3.45, 0.75, 0, 3.4, 14.66), pic("sign_su_board", 3.45, 0.75, 0, 3.4, 14.54, PI), solid(-1.8, 1.8, 14.5, 14.7, 2.9, 3.9));
    for (let k = 0; k < 3; k++) for (let s of [-1, 1]) (cube("#8A5A38", 2.6, 0.08, 0.5, s * 9.6, 0.45, 16.6 + k * 1.3), cube("#5A5E66", 2.4, 0.42, 0.1, s * 9.6, 0.21, 16.6 + k * 1.3), block(s * 9.6 - 1.6, s * 9.6 + 1.6, 16.2 + k * 1.3, 17 + k * 1.3));
    (open(-14, 14, 8.6, 14.6), open(-13.6, 13.6, 14, 22), open(-15.4, 15.4, 21.6, 40));
    // the square in front of it
    for (let s of [-1, 1]) (tree(s * 10.6, 27.4), tree(s * 14.2, 23.6, FALL), light(s * 5, 24.4), light(s * 5, 31.4), bench(s * 7.6, 25, 0), bench(s * 7.6, 30, 0), pot(s * 3.4, 22.4), pot(s * 12.6, 22.2));
  }
  // houses on both sides of the station, along the street
  (row(0, 34, -60, -16.4, 6.4, 1), row(0, 34, 16.4, 60, 6.4, 5));
  for (let k = 0; k < 14; k++) far((k < 7 ? -60 + k * 6.6 : 20.5 + (k - 7) * 6.6), 23.4 - (k & 1) * 1.6, k % 5 === 3 ? FALL : GREEN, 1.05);

  // ================ the streets: along the station, down both sides, and the quays
  (ground("su_lane", -66.5, 66.5, 34, 40.8, 0.012), ground("su_lane", -66.5, -60.4, 40.8, 104, 0.012), ground("su_lane", 60.4, 66.5, 40.8, 104, 0.012), ground("su_lane", -60.4, 60.4, 98, 104, 0.0125), ground("su_lane", -66.5, 66.5, 113, 118, 0.012));
  (open(-66, 66, 34.6, 40.4), open(-66, -60.2, 35, 103), open(60.2, 66, 35, 103), open(-66, 66, 98.5, 103.1), open(-66, 66, 113.9, 117.5));
  (row(W, -66.5, 40.8, 64.4, 6.4, 2), row(W, -66.5, 67.8, 91.6, 6.4, 23), row(-W, 66.5, 34, 104, 6.4, 7), row(PI, 118, -73, -50.4, 6.4, 4, 0.55), row(PI, 118, -44, -3.2, 6.4, 8, 0.55), row(PI, 118, 3.2, 44, 6.4, 9, 0.55), row(PI, 118, 50.4, 73, 6.4, 10, 0.55), row(W, -66.5, 113, 118, 6.4, 3), row(-W, 66.5, 113, 118, 6.4, 6));
  for (let s of [-1, 1]) for (let k = 0; k < (s > 0 ? 16 : 2); k++) far(s * (76.6 + (k & 1) * 2.4), 14 + k * 7, k % 4 === 1 ? FALL : GREEN, 1.15);
  for (let k = 0; k < 26; k++) Math.abs(-78 + k * 6.2) > 59 && far(-78 + k * 6.2, 128 + (k & 1) * 2.6, k % 5 === 1 ? FALL : GREEN, 1.15);
  for (let s of [-1, 1]) {
    for (let z of [46, 60, 74, 88]) (light(s * 61.3, z + 4, W), smallTree(s * 65.6, z, z));
    for (let x of [22, 34, 47]) light(s * x, 35.2);
    (bench(s * 61.4, 53, -s * W), bench(s * 61.4, 81, -s * W), smallTree(s * 28, 35.4, 1), smallTree(s * 41, 35.4, 3), smallTree(s * 54, 35.4, 2));
  }

  // ================ the canal
  {
    let Z0 = 104,
      Z1 = 113;
    (add(plane("su_water", 239, Z1 - Z0), mat("su_water", { keep: 1 }), -30.5, -0.62, (Z0 + Z1) / 2, 0, { rx: -W, nc: 1 }));
    for (let [z, r, x, w] of [[Z0, 0, -4.75, 187.5], [Z0, 0, -128, 44], [Z1, PI, -30.5, 239]]) (rep("su_quay", w, 1, 2, 1, x, -0.5, z + (r ? -0.01 : 0.01), r), cube("#B4B4AA", w, 0.12, 0.5, x, 0.04, z + (r ? 0.2 : -0.2), 0, { nc: 1 }));
    // the canal goes on under the houses on both sides
    for (let x of [-135, 69]) (cube(WHITE, 0.4, 5, 9, x, 3.2, 108.5), cube("#33363C", 1, 0.2, 9.6, x, 5.8, 108.5), cube("#2A3430", 0.2, 1.4, 9, x - Math.sign(x) * 0.2, 0, 108.5));
    // the edge of the quay: a stone railing, open at the bridges
    let edge = [[-66.4, -66], [-61, -2.5], [2.5, 61], [66, 66.4]];
    for (let [z, out] of [[103.72, 1], [113.28, -1]]) for (let [a, b] of out > 0 ? [[-98.3, -66.4], ...edge] : edge) (rail(b - a, (a + b) / 2, 0, z), solid(a, b, z - 0.06, z + 0.06, 0, 0.75).box = [[a, b, z - 0.06, z + 0.06], [a, b, z - 0.06, z + 0.06]]);
    // three bridges of stone with a round arch
    for (let X of SU.bridges) {
      let a = SU.b0,
        n = 26,
        st = (SU.b1 - a) / n,
        y = (z) => SU.top * sin((PI * max(0, min(SU.b1 - a, z - a))) / (SU.b1 - a));
      for (let k = 0; k < n; k++) {
        let z = a + (k + 0.5) * st,
          dz = z - 108.5,
          hole = abs(dz) < 3.9 ? -0.62 + sqrt(3.9 ** 2 - dz ** 2) * 0.5 : -0.9,
          t = -Math.atan2(y(z + st / 2) - y(z - st / 2), st),
          Y = y(z);
        (cube("#A6A69C", 4.6, Y - 0.1 - hole, st + 0.01, X, (Y - 0.1 + hole) / 2, z), add(i.box("su_lane", 4.7, 0.12, st + 0.05), mat("su_lane", { keep: 1 }), X, Y - 0.055, z, 0, { rx: t, nc: 1 }));
        for (let s of [-1, 1]) (cube("#E4E0D4", 0.2, 0.62, st + 0.03, X + s * 2.24, Y + 0.3, z, 0, { rx: t }), cube("#F4F2EC", 0.3, 0.1, st + 0.05, X + s * 2.24, Y + 0.64, z, 0, { rx: t }), k % 4 === 1 && (cube("#F4F2EC", 0.32, 0.95, 0.24, X + s * 2.24, Y + 0.46, z), add(new THREE.SphereGeometry(0.16, 8, 6), flat("#F4F2EC"), X + s * 2.24, Y + 1.02, z)));
      }
      open(X - 1.75, X + 1.75, SU.b0 - 1, SU.b1 + 1);
      for (let s of [-1, 1]) block(X + s * 2.24 - 0.3, X + s * 2.24 + 0.3, SU.b0 - 0.2, SU.b1 + 0.2);
    }
    // the tall stone with the name of the poem about this place
    let sx = -27;
    (slab("su_quay", sx - 2, sx + 2, 113.3, 114.7, 0, 0.5), slab("su_quay", sx - 1.1, sx + 1.1, 113.6, 114.4, 0.5, 0.85), cube("#8A8E8A", 1.36, 3.5, 0.34, sx, 2.55, 114), pic("su_stele", 1.26, 3.4, sx, 2.55, 114.19), pic("su_stele", 1.26, 3.4, sx, 2.55, 113.81, PI), solid(sx - 0.8, sx + 0.8, 113.7, 114.3, 0, 4.3), block(sx - 2.35, sx + 2.35, 113, 115.05));
    for (let x of [-54, -44, -14, 14, 27, 40, 53]) willow(x, 114.9, 0.95);
    for (let x of [-49, -19, 8, 21, 47]) bench(x, 116.9, PI);
    for (let x of [-38, -8, 34, 58]) light(x, 116.8);
    for (let x of [-50, -20, 8, 44]) light(x, 99.2);
    for (let x of [-54, -14, 16, 51]) bench(x, 99.1);
    // wooden boats with a roof; they go up and down between the bridges
    for (let [x0, x1, z, v] of [[-57, -6, 109.6, 0.9], [6, 57, 107.4, 0.75]]) {
      let g = i.into((x0 + x1) / 2, -0.62, z, 0, () => {
        let T = (c, w, h, d, x, y, q, o = {}) => { let m = cube(c, w, h, d, x, y, q, 0, { nc: 1, glow: 1, ...o }); return ((m.free = 1), m); };
        (T("#5A3226", 5.2, 0.5, 1.7, 0, 0.2, 0), T("#3E221A", 5.3, 0.1, 1.8, 0, 0.46, 0), T("#8A5A3C", 5, 0.05, 1.5, 0, 0.5, 0));
        for (let s of [-1, 1]) (T("#5A3226", 1, 0.44, 1.3, s * 3, 0.32, 0), T("#5A3226", 0.6, 0.4, 0.9, s * 3.7, 0.46, 0), T("#3E221A", 0.62, 0.08, 0.96, s * 3.7, 0.68, 0));
        for (let x of [-2.1, -0.7, 0.7, 2.1]) for (let s of [-1, 1]) T("#4A2A20", 0.09, 1.4, 0.09, x, 1.15, s * 0.74);
        for (let s of [-1, 1]) (T("#5A3226", 4.4, 0.34, 0.06, 0, 0.76, s * 0.78), T("#C8323A", 4.4, 0.06, 0.07, 0, 0.96, s * 0.78), T("#4A2A20", 4.7, 0.12, 0.62, 0, 1.98, s * 0.6, { rx: s * 0.3 }));
        (T("#5A342A", 4.7, 0.14, 0.9, 0, 2.08, 0), T("#8A5A3C", 3.8, 0.08, 0.36, 0, 0.8, 0.5), T("#8A5A3C", 3.8, 0.08, 0.36, 0, 0.8, -0.5));
        for (let q of [-0.8, 0.8]) for (let k = 0; k < 8; k++) T(k & 1 ? "#F4F0E8" : "#F0782E", 0.17, 0.17, 0.08, -1.4 + sin((k * PI) / 4) * 0.24, 1.06 + cos((k * PI) / 4) * 0.24, q * 1.06);
        for (let s of [-1, 1]) T("#E8302A", 0.24, 0.3, 0.24, s * 2.5, 1.6, 0);
      });
      SU.boats.push({ g, x0: x0 + 4, x1: x1 - 4, v });
    }
  }

  // ================ the long walk between the two temples: from the station street to the canal
  (ground("su_pave", -5, 5, 40.8, 98.2, 0.016), open(-4.6, 4.6, 40, 99));
  for (let s of [-1, 1]) {
    for (let [a, b] of [[41.8, 86], [90, 97]]) lawn(s < 0 ? -11.4 : 5.2, s < 0 ? -5.2 : 11.4, a, b, s < 0 ? "ens" : "wns");
    for (let k = 0; k < 7; k++) k !== 6 && tree(s * 8.3, 45 + k * 7.6, (k + (s > 0)) % 2 ? FALL : GREEN, 0);
    for (let z of [48.6, 56.4, 64.2, 72, 79.8, 93.6]) toro(s * 5.9, z);
    ground("su_pave", s < 0 ? -12 : 5, s < 0 ? -5 : 12, 86.2, 89.8, 0.017);
    open(s < 0 ? -12 : 4, s < 0 ? -4 : 12, 86.7, 89.3);
  }

  // ================ Hanshan Temple: x -58 to -12, z 41 to 98
  {
    let cx = -35,
      [T, , P] = SU.floors;
    (ground("su_pave", -58, -12, 41, 98, 0.014));
    // the walls, with a gate on every side
    (wall(-58, cx - 1.45, 41, 41.5), wall(cx + 1.45, -12, 41, 41.5), wall(-58, -57.5, 41.5, 97.5), wall(-12.5, -12, 41.5, 86.55), wall(-12.5, -12, 89.45, 97.5), wall(-58, -39.4, 97.5, 98), wall(-30.6, -12, 97.5, 98));
    (door(cx, 41.25, 0, 1.9, "sign_su_men"), door(-12.25, 88, W, 1.9));
    (slabs(-21, 40.96, PI, 2.4), slabs(-46, 98.04, 0, 2.6), slabs(-11.96, 64, W, 2.6));
    for (let x of [-55, -51.6, -42]) pic("su_wheel", 1.4, 1.4, x, 1.65, 40.94, PI, { ...G, cut: 1 });
    // the front gate on the water: a yellow gable over a round arch, side wings with their own roofs
    {
      let z = 96.6;
      for (let s of [-1, 1]) (cube(YEL, 3.1, 4.2, 2.6, cx + s * 2.85, 2.1, z), cube("#7E8488", 3.16, 0.55, 2.66, cx + s * 2.85, 0.27, z), solid(cx + s * 2.85 - 1.55, cx + s * 2.85 + 1.55, z - 1.3, z + 1.3, 0, 5.4), pic("su_square", 1.3, 1.1, cx + s * 3.1, 1.9, z + 1.33), pic("su_square", 1.3, 1.1, cx + s * 3.1, 1.9, z - 1.33, PI), lantern(cx + s * 1.75, 2.5, z + 1.75, 0.27));
      (cube(YEL, 2.7, 1.5, 2.6, cx, 3.45, z), cube(YEL, 5, 1.1, 2.4, cx, 4.6, z), cube(YEL, 3, 0.7, 2.4, cx, 5.4, z), solid(cx - 1.4, cx + 1.4, z - 1.3, z + 1.3, 2.7, 6));
      // the arch: stones around the way in
      for (let q of [-1, 1]) for (let k = 0; k <= 10; k++) { let a = -W + (k / 10) * PI; cube(k % 2 ? "#CFC8B4" : "#BDB6A2", 0.34, 0.34, 0.14, cx + sin(a) * 1.25, 1.5 + cos(a) * 1.25, z + q * 1.34).rotation.z = -a; }
      for (let q of [-1, 1]) for (let s of [-1, 1]) (cube("#CFC8B4", 0.34, 1.5, 0.14, cx + s * 1.25, 0.75, z + q * 1.34), cube(YEL, 0.5, 0.36, 0.1, cx + s * 1.05, 2.58, z + q * 1.28));
      (cube("#2A1A12", 2.5, 0.92, 0.1, cx, 3.5, z + 1.36), pic("sign_su_han", 2.36, 0.8, cx, 3.5, z + 1.43), cube("#2A1A12", 2.5, 0.92, 0.1, cx, 3.5, z - 1.36), pic("sign_su_han", 2.36, 0.8, cx, 3.5, z - 1.43, PI));
      for (let s of [-1, 1]) swept(cx + s * 3.3, z, 4.6, 4.2, 4.1, 0.8, 0.7, 1.6);
      (swept(cx, z, 5.6, 4, 5.7, 1.3, 0.9, 2.6), open(cx - 1, cx + 1, 94.6, 99));
      for (let s of [-1, 1]) (pot(cx + s * 4.9, 98.7), toro(cx + s * 6.4, 99.3, 0.9), LAMPLIGHT.push([cx + s * 2.4, 2.6, 98.8, 5, 1, 0.7, 0.4, 0.6]));
    }
    // the great hall
    (terrace(T), greatHall(cx, 70.85, 16, 10.7, 0.9, 3, 7, 1), burner(cx, 79.2, 0.9, 0.7));
    for (let s of [-1, 1]) (TEM.lion(cx + s * 4.5, 81.9, 0, s), TEM.lion(cx + s * 3, 99.5, 0, s));
    // on the yellow walls: wheels, four stones with one word each, the golden board with the verse
    for (let z of [57, 63, 89, 94]) pic("su_wheel", 1.4, 1.4, -57.47, 1.6, z, W, { ...G, cut: 1 });
    for (let k = 0; k < 4; k++) (pic("su_li" + (k + 1), 1, 1, -57.46, 1.65, 66.2 + k * 1.9, W), pic("su_li" + (k + 1), 1, 1, -12.54, 1.65, 74 - k * 1.9, -W));
    for (let z of [52, 60, 79.5, 93.5]) pic("su_wheel", 1.4, 1.4, -12.53, 1.6, z, -W, { ...G, cut: 1 });
    for (let x of [-51.5, -18.5]) (cube("#8A5E22", 1.06, 2.36, 0.06, x, 1.5, 97.47), pic("su_verse", 0.98, 2.28, x, 1.5, 97.43, PI));
    for (let s of [-1, 1]) (toro(cx + s * 5.4, 78.8, 0.7), pine(cx + s * 8.6, 77.4, s));
    // the pagoda behind it: its gate, five floors, a golden top with chains
    {
      let x = cx,
        z = 53.6,
        Y = P[4];
      terrace(P);
      let g = 58;
      // (the gate stands on the terrace; doors shut)
      (cube("#5A1A2A", 4.4, 2.6, 0.5, x, Y + 1.3, g), pic("su_pgate", 4.4, 2.6, x, Y + 1.3, g + 0.28), swept(x, g - 0.1, 7, 2.6, Y + 2.65, 1, 0.8, 4), pic("sign_su_pu", 0.62, 1.78, x, Y + 3.05, g + 1.36), cube("#2A0E0C", 0.72, 1.88, 0.06, x, Y + 3.05, g + 1.31), solid(x - 2.2, x + 2.2, g - 0.3, g + 0.3, 0, 4.4), block(x - 4.6, x + 4.6, 49, g + 0.75));
      for (let s of [-1, 1]) (cube(YEL, 2, 2.1, 0.4, x + s * 3.3, Y + 1.05, g), eave(x + s * 3.3, Y + 2.2, g, 2, 0, "tile", 0.4), solid(x + s * 3.3 - 1, x + s * 3.3 + 1, g - 0.2, g + 0.2, 0, 3), pine(x + s * 3.2, 62.3, s), pot(x + s * 2.4, 61.6));
      for (let k = 0; k < 5; k++) {
        let w = 5.8 - k * 0.55,
          h = 3.5 - k * 0.12,
          y = Y + [0, 3.5, 6.88, 10.14, 13.28][k];
        (cube("#5A1E1A", w, h, w, x, y + h / 2, z), four("su_pagoda", x, z, w / 2, w / 2, h - 0.6, y + 0.1 + (h - 0.6) / 2, 3));
        k && (cube("#6A2620", w + 1.1, 0.14, w + 1.1, x, y + 0.12, z), four("su_prail", x, z, w / 2 + 0.5, w / 2 + 0.5, 0.6, y + 0.46, 2, { ...G, ...CUT }));
        swept(x, z, w + 3, w + 3, y + h - 0.45, k === 4 ? 1.9 : 0.85, 0.75, k === 4 ? 0.3 : w - 0.8);
        for (let a of [-1, 1]) for (let b of [-1, 1]) lantern(x + a * (w / 2 + 1.05), y + h - 0.75, z + b * (w / 2 + 1.05), 0.17);
      }
      let t = Y + 18;
      (add(mn(0.42, 0.62, 0.5, 8), flat("#E8B43C", G), x, t + 0.1, z), add(mn(0.07, 0.12, 4.2, 8), flat("#F6D266", G), x, t + 2.2, z));
      for (let k = 0; k < 7; k++) add(mn(0.44 - k * 0.045, 0.44 - k * 0.045, 0.12, 10), flat(k & 1 ? "#F6D266" : "#D89A2E", G), x, t + 0.7 + k * 0.38, z);
      (ball("#F6D266", 0.24, x, t + 3.6, z), ball("#FBE08A", 0.15, x, t + 4, z));
      for (let a of [-1, 1]) for (let b of [-1, 1]) { let p = v3(x, t + 3.3, z), q = v3(x + a * 2.9, Y + 17.7, z + b * 2.9), d = q.clone().sub(p), m = cube("#C8A24A", 0.03, d.length(), 0.03, (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2, 0, { nc: 1 }); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); }
      solid(x - 2.9, x + 2.9, z - 2.9, z + 2.9, 0, 19);
      LAMPLIGHT.push([x, 3.4, 60.4, 5.5, 1, 0.7, 0.42, 0.7]);
    }
    // stone lanterns and red trees from the north gate to the pagoda, and round its sides
    for (let s of [-1, 1]) {
      for (let z of [43.6, 46.6]) toro(cx + s * 2.6, z);
      for (let z of [45.2, 51.6, 59]) tree(cx + s * 7.6, z, FALL);
      (tree(cx + s * 17, 48, GREEN), tree(cx + s * 17.4, 57, FALL), light(cx + s * 12.6, 46), light(cx + s * 12.6, 63.4), bench(cx + s * 13, 53, -s * W));
      (tree(cx + s * 17.6, 70, GREEN), tree(cx + s * 13.6, 84.6, GREEN), light(cx + s * 7, 85.4), light(cx + s * 7, 93.4), toro(cx + s * 3, 88), toro(cx + s * 3, 92.4));
    }
    (bench(-46, 95.4, PI), bench(-22, 95.4, PI));
    // the bell tower: yellow below, open above, with the bell in it
    {
      let x = -17.4,
        z = 81;
      (cube(YEL, 5, 3, 5, x, 1.5, z), four("su_yellow", x, z, 2.5, 2.5, 2.4, 1.75, 2), four("su_base", x, z, 2.53, 2.53, 0.55, 0.28, 2), pic("su_archdoor", 1.5, 2.17, x - 2.54, 1.1, z, -W, { ...G, cut: 1 }), pic("su_wheel", 1.5, 1.5, x, 1.7, z + 2.55, 0, { ...G, cut: 1 }), pic("su_wheel", 1.5, 1.5, x, 1.7, z - 2.55, PI, { ...G, cut: 1 }));
      (swept(x, z, 7.4, 7.4, 3, 0.8, 0.8, 3.6), cube(RED, 3.9, 0.2, 3.9, x, 3.95, z), four("su_prail", x, z, 1.9, 1.9, 0.6, 4.3, 2, { ...G, ...CUT }));
      for (let a of [-1, 1]) for (let b of [-1, 1]) add(mn(0.13, 0.13, 2.5, 8), flat("#A83226"), x + a * 1.7, 5.2, z + b * 1.7);
      (add(mn(0.42, 0.62, 1.15, 12), flat("#5E6E5E"), x, 5.35, z), add(mn(0.65, 0.65, 0.1, 12), flat("#7E8E72"), x, 4.8, z), add(mn(0.1, 0.36, 0.2, 10), flat("#5E6E5E"), x, 6, z), cube("#4A2A20", 0.14, 0.14, 3.4, x, 6.25, z));
      (swept(x, z, 6.4, 6.4, 6.4, 2, 1.2, 0.4), ball("#F0C24A", 0.24, x, 8.6, z), cube("#2A1A12", 0.06, 0.76, 1.6, x - 2.62, 2.66, z), pic("sign_su_zhong", 1.5, 0.7, x - 2.66, 2.66, z, -W), solid(x - 2.5, x + 2.5, z - 2.5, z + 2.5, 0, 8.4), block(x - 2.95, x + 2.95, z - 2.95, z + 2.95));
      for (let s of [-1, 1]) lantern(x - 3.2, 2.5, z + s * 1.3, 0.22);
    }
    // a small red house across from it, for the monks
    {
      let x = -52.6,
        z = 81;
      (cube(YEL, 5.6, 3, 8, x, 1.5, z), rep("su_yellow", 8, 2.5, 2, 1, x + 2.82, 1.75, z, W), rep("su_yellow", 5.6, 2.5, 2, 1, x, 1.75, z + 4.02), rep("su_yellow", 5.6, 2.5, 2, 1, x, 1.75, z - 4.02, PI), four("su_base", x, z, 2.83, 4.03, 0.55, 0.28, 2), pic("su_door", 3, 2.75, x + 2.86, 1.4, z, W), [-2.7, 2.7].forEach((q) => pic("su_square", 1.25, 1.05, x + 2.86, 1.75, z + q, W)), swept(x, z, 10.4, 8, 3, 2, 1, 5.6, W), solid(x - 2.8, x + 2.8, z - 4, z + 4, 0, 4.9), block(x - 3.2, x + 3.2, z - 4.4, z + 4.4));
      for (let s of [-1, 1]) lantern(x + 3.4, 2.5, z + s * 1.9, 0.24);
    }
    (open(-57, -13, 42, 97), open(cx - 1, cx + 1, 40, 43), block(-46, -24, 65.2, 65.6), block(-46, -39.4, 64, 65.6), block(-30.6, -24, 64, 65.6));
    // (between the terraces of the pagoda and the hall there is a hedge, so nobody ends up in a gap)
    for (let x = -45; x < -24; x += 1.5) abs(x - cx) > 4.6 && (cube("#4E7A44", 1.5, 0.85, 0.9, x, 0.42, 64.6), cube("#6E9A50", 1.4, 0.1, 0.8, x, 0.88, 64.6));
  }

  // ================ Xiyuan Temple: x 12 to 60, z 41 to 98
  {
    let cx = 27,
      T = SU.floors[1];
    (ground("su_pave", 12, 42.6, 41, 98, 0.014), ground("su_lane", 42.6, 60.4, 41, 98, 0.014));
    (wall(12, 13.55, 41, 41.5), wall(16.45, 60, 41, 41.5), wall(12, 12.5, 41.5, 86.55), wall(12, 12.5, 89.45, 97.5), wall(59.5, 60, 41.5, 97.5), wall(12, cx - 4.4, 97.5, 98), wall(cx + 4.4, 60, 97.5, 98));
    (door(15, 41.25, 0, 1.9), door(12.25, 88, W, 1.9));
    for (let k = 0; k < 5; k++) pic("su_wheel", 1.4, 1.4, 21 + k * 8, 1.65, 40.94, PI, { ...G, cut: 1 });
    // the gate on the canal: stone pillars, three ways in, three roofs
    for (let q of [-1, 1]) {
      for (let k of [1.55, 4.1]) (cube(STONE, 0.42, k < 2 ? 4.6 : 3.7, 0.5, cx + q * k, (k < 2 ? 4.6 : 3.7) / 2, 97.7), cube("#B4B0A4", 0.66, 0.5, 1.1, cx + q * k, 0.25, 97.7), post(cx + q * k, 97.7, 0.45), solid(cx + q * k - 0.2, cx + q * k + 0.2, 97.4, 98, 0, 4));
      (cube(STONE, 2.6, 0.5, 0.4, cx + q * 2.85, 3.1, 97.7), swept(cx + q * 2.9, 97.7, 3.7, 1.9, 3.7, 0.7, 0.6, 2), solid(cx + q * 2.85 - 1.3, cx + q * 2.85 + 1.3, 97.4, 98, 2.8, 4.3), lantern(cx + q * 2.85, 2.6, 98.1, 0.22), pot(cx + q * 5.2, 98.9), toro(cx + q * 7, 99.2, 0.9));
    }
    (cube(STONE, 2.9, 0.4, 0.4, cx, 3.1, 97.7), cube(STONE, 2.9, 0.3, 0.4, cx, 4.45, 97.7), swept(cx, 97.7, 4.9, 2.3, 4.6, 0.95, 0.8, 2.6), solid(cx - 1.5, cx + 1.5, 97.4, 98, 2.8, 5.4));
    for (let [z, r] of [[97.95, 0], [97.45, PI]]) (cube("#2A1A12", 2.5, 0.92, 0.06, cx, 3.8, z), pic("sign_su_xi", 2.38, 0.8, cx, 3.8, z + (r ? -0.06 : 0.06), r));
    // all three ways through: the pillars stop him by themselves (post)
    open(cx - 4.4, cx + 4.4, 96.9, 99);
    // the avenue under the camphor trees
    open(cx - 4.7, cx + 4.7, 75.9, 97.1);
    (lawn(13.2, 21.9, 78.6, 86, "ens"), lawn(13.2, 21.9, 90, 97, "ens"), lawn(32.1, 41.9, 78.6, 90.6, "wns"), lawn(32.1, 41.9, 94.6, 97, "wns"));
    (open(12, 23, 86.7, 89.3), open(31, 43.6, 91.2, 94), open(19.6, 34.4, 76.2, 78), lawn(13.2, 19.2, 76.5, 78.2, "e"), lawn(34.8, 41.9, 76.5, 78.2, "w"));
    for (let s of [-1, 1]) {
      for (let [x, z] of [[7.4, 82], [7.6, 95.6]]) tree(cx + s * x, z, GREEN, 0);
      for (let z of [80, 85.4, s < 0 ? 95 : 89.6]) light(cx + s * 5.7, z);
      (tree(cx + s * 12, 81, GREEN, 0), smallTree(cx + s * 11.4, s < 0 ? 93 : 87, 2));
    }
    // the Hall of Heavenly Kings: a long yellow wall with three black arches
    {
      // you walk through it, between the four kings
      let z = 72,
        d = 10.8,
        f = z + d / 2,
        IN = 7.9, // half as wide as the hall in the middle
        H = 7.2, // much higher than it has to be: the camera hangs under this roof and looks down at him
        // the lower wings on both sides
        zw = 72.2,
        dw = 7.2,
        fw = zw + dw / 2,
        Hw = 4.7;
      (TEM.shell(cx, z, IN * 2, d, 0, H, [3.2, 3.4], 1, YEL), TEM.ceiling(cx, z, IN * 2 - 0.7, d - 0.7, 0, H), TEM.kings(cx, z, 5.6, 2.5), TEM.adorn(cx, z, IN * 2 - 0.7, d - 0.7, 0, H, 3.2, 1));
      for (let s of [-1, 1]) (block(cx + (s < 0 ? -IN : 4.1), cx + (s < 0 ? -4.1 : IN), z - d / 2, z + d / 2), [-2.5, 2.5].forEach((q) => solid(cx + (s < 0 ? -7.4 : 4.3), cx + (s < 0 ? -4.3 : 7.4), z + q - 1.5, z + q + 1.5, 0, 4.4)), TEM.lion(cx + s * 3.7, f + 1.15, 0, s));
      for (let s of [-1, 1]) {
        let far = [s < 0 ? 12.5 : cx + IN, s < 0 ? cx - IN : 42.4],
          w = far[1] - far[0],
          m = (far[0] + far[1]) / 2,
          half = IN - 1.6;
        (cube(YEL, w, Hw, dw, m, Hw / 2, zw), solid(...far, zw - dw / 2, zw + dw / 2, 0, Hw + 1.2));
        for (let q of [-1, 1]) {
          let r = q > 0 ? 0 : PI,
            zz = z + q * (d / 2 + 0.015),
            zq = zw + q * (dw / 2 + 0.015);
          (rep("su_yellow", w, Hw - 0.5, 2, 1, m, 0.5 + (Hw - 0.5) / 2, zq, r), rep("su_base", w, 0.55, 2, 1, m, 0.275, zq + q * 0.015, r));
          (rep("su_yellow", half, 4.4, 2, 1, cx + s * (1.6 + half / 2), 2.7, zz, r), rep("su_base", half, 0.55, 2, 1, cx + s * (1.6 + half / 2), 0.275, zz + q * 0.015, r));
          (pic("su_arch", 1.9, 3.12, cx + s * 4.1, 1.57, zz + q * 0.035, r, { ...G, cut: 1 }), pic("su_wheel", 1.8, 1.8, cx + s * 6.5, 2.2, zz + q * 0.035, r, { ...G, cut: 1 }));
          q < 0 && (cube("#8A5E22", 1.22, 2.76, 0.06, cx + s * 10.4, 1.95, zw - dw / 2 - 0.04), pic("su_verse", 1.14, 2.68, cx + s * 10.4, 1.95, zw - dw / 2 - 0.08, PI));
        }
        for (let k of [9.6, 11.4, 13.2]) (cube("#E8D48A", 0.42, 0.72, 0.03, cx + s * k, 1.9, fw + 0.02), cube("#C89A2A", 0.3, 0.6, 0.03, cx + s * k, 1.9, fw + 0.035));
        (swept(m, zw, w + 1.4, 9.6, Hw + 0.05, 1.5, 0.7, 4.4), lantern(cx + s * 2.5, 3.4, f + 0.5, 0.28), pot(cx + s * 2.4, f + 0.6), pot(cx + s * 7.2, f + 0.6), LAMPLIGHT.push([cx + s * 5.4, 3, f + 1.6, 5.4, 1, 0.72, 0.4, 0.62], [cx + s * 5.4, 3, z - 6.6, 5, 1, 0.72, 0.4, 0.55], [cx + s * 3.4, 2.6, z - 2.4, 6, 1, 0.68, 0.38, 0.85], [cx + s * 3.4, 2.6, z + 2.4, 6, 1, 0.68, 0.38, 0.85]));
      }
      solid(cx - IN, cx + IN, z - d / 2, z + d / 2, H, H + 1.2);
      // a painted beam round the hall under the eaves
      for (let q of [-1, 1]) rep("su_beam", IN * 2, 0.6, 3, 1, cx, H - 1.95, z + q * (d / 2 + 0.03), q > 0 ? 0 : PI, G);
      // the corners that make the way through round
      for (let q of [-1, 1]) for (let s of [-1, 1]) (cube(YEL, 0.46, 0.22, 0.12, cx + s * 1.34, 3.22, z + q * (d / 2 - 0.04)), cube(YEL, 0.26, 0.3, 0.12, cx + s * 1.43, 3, z + q * (d / 2 - 0.04)));
      (cube("#33363C", IN * 2 + 0.6, 0.24, d + 0.6, cx, H + 0.1, z), swept(cx, z, IN * 2 + 3.6, d + 3.8, H + 0.1, 2.6, 1.2, 11), solid(cx - IN - 0.6, cx + IN + 0.6, z - d / 2 - 1.2, z + d / 2 + 1.2, H + 0.05, H + 1.9));
      (cube("#5A1410", 3.1, 0.92, 0.08, cx, 4.3, f + 0.1), pic("sign_su_wang", 2.95, 0.82, cx, 4.3, f + 0.16));
      open(cx - 4.1, cx + 4.1, 65.4, 79);
    }
    // the yard, and the great hall behind it
    (open(13.2, 41.9, 42.2, 68.2), terrace(T), greatHall(cx, 49.4, 15, 6.6, T[4], 3), burner(cx, 62.4, 0, 1));
    for (let s of [-1, 1]) {
      (tree(cx + s * 9.8, 63.6, GREEN), pine(cx + s * 8.6, 55.6, s), toro(cx + s * 4.2, 60.2), light(cx + s * 12.6, 59.6), bench(cx + s * 13.6, 64.8, -s * W), pot(cx + s * 3.2, 65.8), flowers(cx + s * 12, 67.7, ["#F6D266", "#E86A8A", "#F4F0EC"]));
    }
    // ---- the west garden: a pond with a pavilion in the middle
    (wall(42.4, 42.9, 41.5, 63.55, 2.7, 1), wall(42.4, 42.9, 66.45, 91.15, 2.7, 1), wall(42.4, 42.9, 94.05, 97.5, 2.7, 1));
    (door(42.65, 65, W, 1.9), door(42.65, 92.6, W, 1.9));
    for (let z of [46, 50, 54, 58, 71, 75, 79, 83, 87]) for (let s of [-1, 1]) on(42.65 + s * 0.28, z, s * W, () => (cube("#4A4E50", 1.12, 0.9, 0.05, 0, 1.6, 0), pic("yu_lat" + (1 + (z % 3)), 1.02, 0.8, 0, 1.6, 0.04)));
    let P = [46.6, 57.4, 58, 86];
    (add(plane("su_water", P[1] - P[0], P[3] - P[2]), mat("su_water", { keep: 1 }), (P[0] + P[1]) / 2, 0.03, (P[2] + P[3]) / 2, 0, { rx: -W, nc: 1 }));
    (open(43.4, 59, 42.2, 96.8), block(P[0] - 0.55, 49, P[2] - 0.55, 70), block(P[0] - 0.55, 49, 71.7, P[3] + 0.55), block(49, 54.6, P[2] - 0.55, 69), block(49, 54.6, 75, P[3] + 0.55), block(54.6, P[1] + 0.55, P[2] - 0.55, 72.5), block(54.6, P[1] + 0.55, 74.2, P[3] + 0.55));
    // pale rocks along the water, open where the bridge starts
    let gap = (x, z) => (x < 47 && z > 69.6 && z < 72.1) || (x > 57 && z > 72.1 && z < 74.6);
    for (let k = 0; k < 84; k++) {
      let [w, d] = [P[1] - P[0], P[3] - P[2]],
        t = (k / 84) * 2 * (w + d),
        [x, z] = t < w ? [P[0] + t, P[2]] : t < w + d ? [P[1], P[2] + t - w] : t < 2 * w + d ? [P[1] - (t - w - d), P[3]] : [P[0], P[3] - (t - 2 * w - d)];
      if (gap(x, z)) continue;
      let r = 0.34 + rnd(k, 2, 9) * 0.26,
        m = add(new THREE.IcosahedronGeometry(r, 0), flat(["#CFC8BA", "#B4ADA0", "#DDD6C8", "#A39C90"][k % 4]), x, 0.1, z, k * 1.7, { rx: k });
      (rnd(k, 5, 5) > 0.75 && add(new THREE.IcosahedronGeometry(r * 0.75, 0), flat("#C4BDB0"), x, 0.55, z, k), rnd(k, 7, 1) > 0.6 && [0, 1, 2, 3].forEach((q) => cube(["#4E7A3C", "#6E9A50"][q % 2], 0.05, 0.45, 0.05, x + sin(q * 1.6) * 0.2, 0.3, z + cos(q * 1.6) * 0.2, 0, { rz: -sin(q * 1.6) * 0.4 })));
    }
    // the bridge with its corners, and the pavilion on it
    {
      let plank = (x0, x1, z0, z1) => slab("su_quay", x0, x1, z0, z1, -0.2, 0.07),
        low = (len, x, z, r) => { rep("ja_rail", len, 0.5, 2, 1, x, 0.32, z, r, CUT); };
      (plank(46, 49.2, 69.8, 71.9), plank(49, 54.6, 68.8, 75.2), plank(54.4, 58, 72.3, 74.4));
      (low(2.8, 47.6, 69.86, 0), low(2.8, 47.6, 71.84, 0), low(2.8, 56, 72.36, 0), low(2.8, 56, 74.34, 0), low(5.6, 51.8, 68.86, 0), low(5.6, 51.8, 75.14, 0), low(3.2, 49.06, 73.5, W), low(3.4, 54.54, 70.6, W), low(1, 49.06, 69.3, W), low(0.7, 54.54, 74.8, W));
      let x = 51.8,
        z = 72;
      for (let a of [-1, 1]) for (let b of [-1, 1]) (add(mn(0.11, 0.11, 2.9, 8), flat("#5E2E26"), x + a * 1.9, 1.5, z + b * 2.1), post(x + a * 1.9, z + b * 2.1, 0.3), lantern(x + a * 2.2, 2.5, z + b * 2.4, 0.18));
      for (let b of [-1, 1]) (add(plane("bz_fret", 3.8, 0.4, { fit: 1 }), mat("bz_fret", CUT), x, 2.62, z + b * 2.1), add(plane("bz_fret", 4.2, 0.4, { fit: 1 }), mat("bz_fret", CUT), x + b * 1.9, 2.62, z, W));
      (swept(x, z, 6, 6.4, 2.9, 2.2, 1.25, 0.3), ball("#C8CCD2", 0.24, x, 5.3, z), ball("#8E9298", 0.16, x, 5.62, z), solid(x - 2.6, x + 2.6, z - 2.8, z + 2.8, 2.8, 5), cube("#2A1A12", 1.7, 0.6, 0.06, x, 2.98, z + 2.24), pic("sign_su_hu", 1.6, 0.52, x, 2.98, z + 2.3), LAMPLIGHT.push([x, 2.2, z, 5.5, 1, 0.72, 0.4, 0.6]));
    }
    // the dark house with three roofs at the north end of the pond
    {
      let x = 51.8,
        z = 48.4;
      for (let k = 0; k < 3; k++) {
        let w = 4.1 - k * 0.55,
          d = 3.3 - k * 0.45,
          y = k * 3;
        (cube(DARK, w * 2, 2.9, d * 2, x, y + 1.45, z), four("su_dark", x, z, w, d, 2.2, y + 1.35, 1.5));
        k && (cube("#4A342E", w * 2 + 1.5, 0.12, d * 2 + 1.5, x, y + 0.16, z), four("su_prail", x, z, w + 0.7, d + 0.7, 0.6, y + 0.5, 2, { ...G, ...CUT }));
        for (let a of [-1, 1]) for (let b of [-1, 1]) add(mn(0.1, 0.1, 2.8, 8), flat("#5E2E26"), x + a * (w + 0.62), y + 1.4, z + b * (d + 0.62));
        k < 2 ? swept(x, z, w * 2 + 3.2, d * 2 + 3.2, y + 2.75, 0.75, 0.75, w * 2 - d * 1.4) : swept(x, z, w * 2 + 3, d * 2 + 3, y + 2.75, 2.2, 1.3, 3.2);
      }
      (solid(x - 4.1, x + 4.1, z - 3.3, z + 3.3, 0, 11), block(x - 5, x + 5, z - 4.2, z + 4.2), pic("su_hdoor", 1.5, 2.3, x, 1.18, z + 3.36));
      for (let s of [-1, 1]) (lantern(x + s * 1.5, 2.3, z + 3.9, 0.25), lantern(x + s * 3.4, 2.3, z + 3.9, 0.25), pot(x + s * 2.4, 53.4));
      LAMPLIGHT.push([x, 2.6, 54, 5, 1, 0.72, 0.4, 0.5]);
    }
    // a covered walk along the west side of the water
    {
      let x = 44.7;
      for (let k = 0; k < 6; k++) for (let s of [-1, 1]) (add(mn(0.08, 0.08, 2.5, 8), flat("#5E2E26"), x + s * 0.95, 1.25, 74.6 + k * 2.2), post(x + s * 0.95, 74.6 + k * 2.2, 0.16));
      for (let s of [-1, 1]) add(plane("bz_fret", 11, 0.4, { fit: 1 }), mat("bz_fret", CUT), x + s * 0.95, 2.32, 80.1, W);
      (swept(x, 80.1, 12.4, 3, 2.52, 0.8, 0.45, 10, W), solid(x - 1.4, x + 1.4, 74, 86.2, 2.4, 3.4));
      for (let k = 0; k < 3; k++) lantern(x, 2.2, 76.6 + k * 3.4, 0.17);
    }
    (willow(58.8, 64, 0.9), willow(56.4, 88.6, 1), willow(46.4, 56.2, 0.85), tree(47.4, 90.4, FALL), tree(57, 94.8, GREEN), smallTree(45, 45, 2), smallTree(58.4, 45, 4));
    (bench(52, 90, PI), bench(59, 79.4, -W), light(50, 95.4), light(58.8, 69.4, W), toro(44.4, 56), toro(55, 56.6, 0.8), flowers(48.6, 56.6, ["#E86A8A", "#F4F0EC"]));
  }
  let hedge = (x0, x1, z0, z1) => (cube("#4E7A44", x1 - x0, 0.85, z1 - z0, (x0 + x1) / 2, 0.42, (z0 + z1) / 2), cube("#6E9A50", x1 - x0 - 0.1, 0.1, z1 - z0 - 0.1, (x0 + x1) / 2, 0.88, (z0 + z1) / 2), block(x0 - 0.2, x1 + 0.2, z0 - 0.2, z1 + 0.2));
  // Where a street or a square runs out into the grass there is a hedge or a fence: nothing you cannot see may stop you
  // (the platform would end over nothing; the strip of grass along Hanshan's wall is open)
  {
    (hedge(60.2, 66.2, 33.4, 34.2), hedge(-116.7, -112.6, 68.4, 69.2), open(-61.5, -58.25, 40.6, 98.6), open(-94.2, -91.8, 66.8, 68.75));
    for (let s of [-1, 1]) {
      hedge(s < 0 ? -16.5 : 15.7, s < 0 ? -15.7 : 16.5, 21.4, 33.6);
      for (let k = 0; k < 4; k++) cube("#5A7A6A", 0.1, 1.05, 0.1, s * 14.25, 0.52, 8.7 + k * 1.9);
      for (let y of [0.45, 0.95]) cube("#5A7A6A", 0.06, 0.07, 5.8, s * 14.25, y, 11.55);
    }
  }
  // fallen leaves on the walks
  for (let k = 0; k < 130; k++) add(i.leaf, flat(["#E08A3A", "#D8B84A", "#C8502E"][k % 3]), k % 2 ? -4.8 + rnd(k, 3, 2) * 9.6 : -46 + rnd(k, 3, 2) * 22, 0.03 + k * 1e-5, k % 2 ? 42 + rnd(k, 4, 7) * 55 : 42 + rnd(k, 4, 7) * 15, k, { rx: -W, nc: 1 });
  // signs that show the way
  for (let [x, z, r, id, w] of [[-5.6, 39.2, 0, "sign_tohan", 1.4], [5.6, 39.2, 0, "sign_toxi", 1.4], [3.2, 100.4, 0, "sign_yunhe", 1.2], [-59.8, 41, 0, "sign_tohan", 1.4]]) (add(mn(0.045, 0.045, 2.7, 7), flat("#8E9298"), x, 1.35, z), post(x, z, 0.2), on(x, z, r, () => { for (let s of [0, PI]) pic(id, w, 0.38, 0, 2.45, s ? -0.05 : 0.05, s); cube("#F4F0EC", w + 0.04, 0.42, 0.08, 0, 2.45, 0); }));
  schoolTown(i, tools, sh, my, { pic, rep, wall, tree, far, light, pot, row, FALL, GREEN, hedge });
  pingjiang(i, tools, sh, my, { pic, rep, slab, rail, wall, tree, far, willow, light, pot, pine, row, bark, FALL, GREEN });
  // now every wall is known: draw them
  WALLS.forEach(drawWall);
}

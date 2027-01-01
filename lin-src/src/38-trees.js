// Suzhou Creek's walkway and 1000 Trees, after ilkem's 12 photos (1 January 2027: "replicate it as good as possible"). One piece ("trees" in
// 05-layout), written from its corner: u to the right (0 to 107), v down (-32 to 66). The creek comes in at the top right, bends and
// leaves at the bottom left. Outside of the bend: the curved walkway, the long white planter, cream towers. Inside: the stepped
// stone hill with a tree in a bowl on every column, its steps and the pier. Laid out like ilkem's two maps (1 January 2027, the map with the
// red pin): the main road runs behind the mall (v -6) and over the creek on the bridge with two white arches, Mengqing Park lies above
// the road, and on the other side the cream towers stand in two rows with a garden between them and the water.
var CRK = (() => {
    let K = [[85, -46], [84.2, -34], [80.6, -23], [75, -13], [73.6, -4], [73.7, 4], [74.3, 14], [73, 25], [66, 34], [56, 37.6], [45, 37.2], [34, 38.2], [25, 43.5], [18, 53], [12.3, 62.5], [8.5, 68], [5, 73]],
      line = [], { hypot, min, max } = Math;
    for (let k = 1; k < K.length - 2; k++) for (let j = 0; j < 12; j++) {
      let t = j / 12, [a, b, c, d] = [K[k - 1], K[k], K[k + 1], K[k + 2]], f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
      line.push([f(0), f(1)]);
    }
    // c: the middle of the water, n: towards the walkway, w: half as wide as the water there
    let P = line.map((c, k) => { let a = line[max(0, k - 1)], b = line[min(line.length - 1, k + 1)], l = hypot(b[0] - a[0], b[1] - a[1]), e = min(1, max(0, c[1]) / 14, k > 106 ? max(0, (68 - c[1]) / 16) : 1); return { c, n: [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], w: 5.5 + 1.5 * e }; }),
      // a point e metres from the water's edge; side 1: walkway, -1: the hill
      at = (q, e, side = 1) => [q.c[0] + q.n[0] * side * (q.w + e), q.c[1] + q.n[1] * side * (q.w + e)],
      // where (u, v) lies: how far from the edge (below 0: in the water), which side, which point of the line
      find = (u, v) => {
        let best = 1e9, k = 0;
        P.forEach((q, j) => { let d = (u - q.c[0]) ** 2 + (v - q.c[1]) ** 2; d < best && ((best = d), (k = j)); });
        let q = P[k], s = (u - q.c[0]) * q.n[0] + (v - q.c[1]) * q.n[1];
        return { e: Math.sqrt(best) - q.w, side: s < 0 ? -1 : 1, k };
      },
      // the planter: how deep it is, and where one walks through it (the bridge, the path at the bend)
      deep = (q) => min(13, q.n[1] > 0.05 ? (53.4 - q.c[1]) / q.n[1] - q.w : 99, q.n[0] > 0.05 ? (88.3 - q.c[0]) / q.n[0] - q.w : 99),
      bed = (k) => { let q = P[k], [u, v] = at(q, 4.7); return deep(q) > 6.2 && v > 4 && !(u > 55.6 && u < 67.4) && !(u > 75 && v > 15.1 && v < 18.5) && !(q.n[0] > 0.66 && q.n[0] < 0.84) && !(u < 30); };
    // H: the points counted from the mall's upper corner on begin here; top: the upper edge; U: how wide the piece is
    return { P, at, find, deep, bed, X: 350, Z: 0, H: 46, top: -32, U: 107 };
  })(),
  // the ways of the people there, on the old ground like everywhere
  TTWALKS = (() => {
    let on = (e, a, b) => CRK.P.slice(1).map((q) => CRK.at(q, e)).filter(([u, v], k) => v > 1.2 && v < 64.6 && k >= a + CRK.H && k <= b + CRK.H && k % 4 === 0).map(([u, v]) => [CRK.X + u, v]),
      X = CRK.X, there = (l) => [...l, ...l.slice(1, -1).reverse()], w = (l, k) => [there(l), l[k][0], l[k][1], k + 1];
    return [
      w(on(1.5, 4, 108), 4), w(on(2.8, 4, 108), 12), w(on(3.6, 4, 108), 18), w(on(2.2, 30, 108), 9), w(on(3.3, 30, 100), 3),
      w([[X + 62.4, 20], [X + 62.4, -0.5], [X + 83.5, -0.5], [X + 83.4, 8], [X + 83.6, 14]], 0), w([[X + 61, 4], [X + 62, 21], [X + 58.4, 26], [X + 30, 29.2], [X + 9, 31], [X + 3, 40]], 1),
      w([[X + 63.2, 22], [X + 54.8, 14.4]], 0), w([[X + 105, 4], [X + 105, 50], [X + 95, 64.6], [X + 61.5, 64.6], [X + 61.5, 50]], 1),
      // behind the mall and through the park
      w([[X + 4, -1.2], [X + 30, -1.2], [X + 60, -1.2], [X + 62, 6]], 1), w([[X + 2, -11.6], [X + 30, -11.6], [X + 60, -11.6], [X + 83, -11.6], [X + 103, -11.6]], 2), w([[X + 21.6, -12], [X + 23.6, -20], [X + 25.6, -29]], 0),
      // two who take a picture of the trees from across the water (the red pin on ilkem's map), one at the railing, one who waits for the boat
      [[[X + 82.3, 21]], X + 82.3, 21, 0, -Math.PI / 2], [[[X + 82.3, 22.3]], X + 82.3, 22.3, 0, -Math.PI / 2 + 0.3], [[[X + 48, 45.3]], X + 48, 45.3, 0, Math.PI], [[[X + 33, 32.6]], X + 33, 32.6, 0, 0.3],
    ];
  })(),
  // the steps to the door of 1000 Trees, in new coordinates (piece: u + 202, v - 349)
  ttSteps = (x, z) => (x < 255.4 || x > 261.6 || z < -341 || z > -328.5 ? 0 : 1.2 * Math.min(1, (261.6 - x) / 3.4)),
  CREEKBOAT = null,
  // the white boat goes up and down between the two bends, and turns round on the spot
  stepCreek = (dt) => {
    let b = CREEKBOAT;
    if (!b || Math.hypot(S.x - 240, S.z + 308) > 110) return;
    let l = b.way, n = l.length - 1, turn = (r) => { let d = Math.atan2(Math.sin(r - b.r), Math.cos(r - b.r)); b.r += Math.sign(d) * Math.min(Math.abs(d), dt * 0.35); return Math.abs(d); };
    let k = Math.min(n - 1, Math.floor(b.t)), [x, z] = l[k], [X, Z] = l[k + 1], f = b.t - k, far = turn(Math.atan2(-(Z - z) * b.go, (X - x) * b.go));
    far < 0.6 && (b.t += (dt * 1.1 * b.go) / Math.hypot(X - x, Z - z));
    if (b.t <= 0 || b.t >= n) ((b.go = b.t <= 0 ? 1 : -1), (b.t = Math.max(0.001, Math.min(n - 0.001, b.t))));
    (b.g.position.set(x + (X - x) * f, -0.9 + Math.sin(S.T || 0) * 0.02, z + (Z - z) * f), (b.g.rotation.y = b.r));
  };
function creekTrees(i, tools, sh, my) {
  let lists = [SOLIDS, ROOFS, OPEN, BLOCKS, POSTS, LAMPLIGHT], at = [0, 0, 0, 0, 0, 0], was = lists.map((l) => l.length), { X, Z } = CRK;
  i.into(X, 0, Z, 0, () => creekBuild(i, tools, sh, my));
  // Z is 0, so only x moves
  lists.forEach((l, k) => { for (let n = was[k]; n < l.length; n++) ((l[n][0] += X), k < 4 && (l[n][1] += X)); });
}
function creekBuild(i, tools, sh, my) {
  let { on, ground, solid, block, post, open, TREES } = tools,
    { add, plane, box, mat, flat, vox } = i,
    { mn, skin, shape, ledge, lid, ring } = sh,
    { cube, bench } = my,
    { pic, rep, rod, light, G, W } = yuTools(i, tools, sh, my),
    { PI, sin, cos, abs, min, max, round, floor, hypot, sqrt } = Math,
    { P, at: spot, find, deep, bed, H: H0, top: VT, U: UE } = CRK,
    along = (l) => l.map(([k, ...r]) => [k + H0, ...r]),
    seed = 5, rnd = () => wo((seed += 1.37)), pick = (l) => l[floor(rnd() * l.length)],
    // a bar from p to q on the ground: w thick, h high, its middle at y
    bar = (c, p, q, w, h, y, o = {}) => cube(c, hypot(q[0] - p[0], q[1] - p[1]) + 0.04, h, w, (p[0] + q[0]) / 2, y, (p[1] + q[1]) / 2, Math.atan2(-(q[1] - p[1]), q[0] - p[0]), o),
    // ground with any outline
    area = (pts, id, per, y) => {
      let g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, -v)))), a = g.attributes.uv;
      for (let k = 0; k < a.count; k++) a.setXY(k, a.getX(k) / per, a.getY(k) / per);
      return add(g, id[0] === "#" ? flat(id) : mat(id, { keep: 1 }), 0, y, 0, 0, { rx: -PI / 2, nc: 1 });
    },
    byBridge = (u, v) => u > 60 && v > -13.2 && v < 1.2,
    wet = P.filter((q) => q.c[1] > VT - 2.5 && q.c[1] < 70),
    // the edge of the water inside the piece, cut off at its rim
    edge = (side) => {
      let l = wet.map((q) => spot(q, 0, side)), o = [];
      l.forEach((b, k) => { let a = l[k - 1], in_ = (p) => p[1] >= VT && p[1] <= 66 && p[0] >= 0; if (a && in_(a) !== in_(b)) { let y = a[1] < VT || b[1] < VT ? VT : a[1] > 66 || b[1] > 66 ? 66 : null, t = y === null ? a[0] / (a[0] - b[0]) : (y - a[1]) / (b[1] - a[1]); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } in_(b) && o.push(b); });
      return o;
    },
    out = edge(1), inn = edge(-1), [oEnd, iEnd] = [out.at(-1), inn.at(-1)];

  // ================ the ground on both sides, and where one can walk
  area([...out, [UE, 66], [UE, VT]], "pave", 2, 0.011);
  area([...inn, ...(iEnd[0] > 0.1 ? [[0, 66]] : []), [0, VT]], "plaza", 2, 0.011);
  { let l = wet.filter((q) => { let p = spot(q, 4.7); return p[1] > VT && p[1] < 65.9; }); area([...out, ...l.map((q) => spot(q, 4.7)).reverse()], "tt_flag", 4, 0.02); }
  {
    let live = new Map();
    let NC = UE * 2, NR = (66 - VT) * 2;
    for (let r = 0; r <= NR; r++) {
      let v = VT + r * 0.5 + 0.25, row = new Set(), from = null;
      for (let c = 0; c <= NC; c++) {
        let u = c * 0.5 + 0.25, free = 0;
        if (c < NC && r < NR) { let q = find(u, v); free = q.e > 0.5 && !(q.side > 0 && bed(q.k) && q.e > 4.4 && q.e < deep(P[q.k]) + 0.3); }
        free ? from === null && (from = c) : from !== null && (row.add(from + "," + c), (from = null));
      }
      for (let [k, r0] of live) if (!row.has(k)) { let [a, b] = k.split(",").map(Number); (open(a * 0.5 - (a ? 0.02 : 0.1), b * 0.5 + (b < NC ? 0.02 : 0.1), VT + r0 * 0.5 - (r0 ? 0.02 : 0.1), VT + r * 0.5 + (r < NR ? 0.02 : 0.1)), live.delete(k)); }
      for (let k of row) live.has(k) || live.set(k, r);
    }
  }
  // the quay: stone, and the railing. On the walkway bent steel posts, wires and a thick silver rail, on the other side dark bars
  for (let side of [1, -1]) {
    let l = side > 0 ? out : inn, left = 0;
    for (let k = 2; k < l.length + 1; k += 2) {
      let a = l[k - 2], b = l[min(k, l.length - 1)], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.05) continue;
      (bar("#8E8A80", a, b, 0.5, 1.96, -0.95, { nc: 1 }), bar("#BEB8AC", a, b, 0.62, 0.1, 0.05, { nc: 1 }));
      if (byBridge(...m) || (side < 0 && abs(m[0] - 36) < 1.5)) continue;
      if (side > 0) {
        (bar("#C8D0D6", a, b, 0.13, 0.13, 1.12), bar("#EEF2F4", a, b, 0.07, 0.03, 1.2, { nc: 1 }));
        for (let y of [0.3, 0.5, 0.7, 0.9]) bar("#8E989E", a, b, 0.025, 0.025, y, { nc: 1 }).thin = 1;
        bar("#98A2A8", a, [a[0] + (b[0] - a[0]) * 0.05, a[1] + (b[1] - a[1]) * 0.05], 0.24, 1.1, 0.56);
      } else {
        for (let y of [0.2, 1.05]) bar("#34383E", a, b, 0.06, 0.06, y, { nc: 1 });
        for (let t = 0; t < L; t += 0.34) cube("#3E434A", 0.045, 0.9, 0.045, a[0] + ((b[0] - a[0]) * t) / L, 0.6, a[1] + ((b[1] - a[1]) * t) / L, 0, { nc: 1 }).thin = 1;
      }
    }
  }
  // lifebuoys with their red rope
  for (let [k] of along([[22], [52], [74], [92]])) { let q = P[k], [u, v] = spot(q, 0.14), r = Math.atan2(q.n[0], q.n[1]); if (byBridge(u, v)) continue; (add(new THREE.TorusGeometry(0.33, 0.09, 6, 16), flat("#F0A02A"), u, 0.66, v, r), cube("#E8402E", 0.16, 0.5, 0.07, u, 0.6, v, r)); }

  // ================ plants, out of small blocks like all trees here
  let hole = (w, L, b, t) => wo(w * 3.1 + L * 7.7 + b * 11.3) > t,
    blob = (l, w, L, b) => l.some(([x, y, z, r, h = r]) => ((w - x) / r) ** 2 + ((L - y) / h) ** 2 + ((b - z) / r) ** 2 < 1 + 0.3 * (wo(w * 5 + L * 3 + b * 7) - 0.5)),
    shade = (c, w, L, b) => c[floor(wo(w * 1.9 + L * 5.3 + b * 3.7) * c.length * 0.999)],
    // the trees in the bowls: 25 cm blocks, with low green round the foot that hangs over the rim
    potTree = [["#5E8A42", "#6E9A4C", "#4E7838", "#86AA5A"], ["#8CA84A", "#A6BC5C", "#74943E", "#B8C46A"], ["#B8683A", "#CC7E44", "#9A5230", "#D89A56"], ["#4A7040", "#3E6238", "#587E4A", "#6A8E52"]].map((c, n) => vox((w, L, b) => {
      if (L > 11) return hypot(w, b) < 5.6 - (L - 12) * 0.3 && hole(w, L, b, 0.16) ? shade(["#5A7E3C", "#6E9048", "#86A050"], w, L, b) : 0;
      if (blob([[[0, 5, 0, 4.6, 4]], [[-1.4, 6, 1, 3.6], [2, 3.6, -1, 3.2]], [[0, 5.5, 0, 4.9, 3]], [[0, 7, 1, 3.8], [-1, 3.4, -1, 3], [2.6, 5, -2, 2.6]]][n], w, L, b) && hole(w, L, b, 0.3)) return shade(c, w, L, b);
      return hypot(w, b) < 1.5 && L > 4 ? "#5E4A3A" : 0;
    }, [-7, 7], [0, 14], [-7, 7], 6, { s: 20, base: 12 })),
    camphor = vox((w, L, b) => (blob([[0, 14, 0, 13, 10], [-9, 20, 5, 10, 7], [10, 19, -4, 10, 7], [3, 21, 9, 9, 6], [-4, 18, -9, 9, 7], [5, 8, 3, 8, 6]], w, L, b) && hole(w, L, b, 0.08) ? shade(["#4E7A34", "#5E8A3C", "#426A2E", "#7A9E46", "#548238"], w, L, b) : 0), [-20, 20], [2, 28], [-20, 20], 6, { s: 10, base: 62, r: 2 }),
    cherry = vox((w, L, b) => (blob([[0, 12, 0, 12, 7], [-10, 15, 3, 9, 5], [10, 15, -3, 9, 5], [2, 16, 10, 9, 5], [-2, 15, -10, 9, 5]], w, L, b) && hole(w, L, b, 0.26) ? shade(["#F6D8E2", "#F2C4D4", "#FBE9EE", "#E8AEC4", "#F8E0E8"], w, L, b) : 0), [-20, 20], [4, 22], [-20, 20], 6, { s: 10, base: 40, r: 2 }),
    ball = [["#6E9A2E", "#82AE38", "#5E8828", "#94BC4A"], ["#3E6A34", "#4A7A3C", "#32582C", "#568846"], ["#B8A45E", "#C8B674", "#A08C4C", "#8E9A4A"]].map((c) => vox((w, L, b) => (hypot(w, (L - 5) * 1.1, b) < 6 + wo(w + L * 3 + b * 7) * 0.5 ? shade(c, w, L, b) : 0), [-7, 7], [-2, 10], [-7, 7], 6, { s: 10, base: 9 })),
    plant = (g, x, y, z, k = 1) => { let m = add(g, i.treeMat, x, y, z, rnd() * 6.28); m.scale.setScalar(k); return m; },
    // (solid, so that the camera comes in front of it instead of looking at leaves)
    bush = (x, z, n, k, y = 0) => (solid(x - 0.6 * k, x + 0.6 * k, z - 0.6 * k, z + 0.6 * k, y, y + 1.4 * k), plant(ball[n], x, y, z, k)),
    trunk = (x, z, y, h, r, c, n = 4, far = 1.3) => { rod([x, y, z], [x, y + h * 0.62, z], r, r * 0.8, c); for (let k = 0; k < n; k++) { let a = k * 1.7 + x; rod([x, y + h * (0.45 + (k % 2) * 0.12), z], [x + cos(a) * far, y + h, z + sin(a) * far], r * 0.55, r * 0.25, c); } },
    bigOne = (x, z, y = 0, k = 1) => { (trunk(x, z, y, 4.8 * k, 0.24, "#9A8468"), plant(camphor, x, y, z, k), TREES.add(solid(x - 2.1, x + 2.1, z - 2.1, z + 2.1, 4, 7.4)), TREES.add(solid(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 0, 4.4))); },
    pink = (x, z, y = 0, k = 1) => { (trunk(x, z, y, 2.7 * k, 0.15, "#54403C", 5, 1.5), plant(cherry, x, y, z, k), TREES.add(solid(x - 2, x + 2, z - 2, z + 2, 2.2 * k, 4.6 * k)), TREES.add(solid(x - 0.15, x + 0.15, z - 0.15, z + 0.15, 0, 2.4))); },
    // a cabbage palm: long dark red leaves to all sides
    palm = (x, z, y, h) => {
      h > 0.3 && add(mn(0.09, 0.13, h, 7), flat("#A89A84"), x, y + h / 2, z);
      for (let k = 0; k < 20; k++) { let a = k * 2.4, t = 0.25 + (k / 20) * 1.35, l = 1.35 - (k % 3) * 0.15, m = cube(["#7A2E34", "#9A4A44", "#5A2630", "#8A3A3A"][k % 4], 0.11, l, 0.03, x + sin(a) * sin(t) * l * 0.5, y + h + cos(t) * l * 0.5, z + cos(a) * sin(t) * l * 0.5, a, { rx: t }); m.thin = 1; }
    };

  // ================ the long white planter along the walkway
  let lastK = -9, open_ = null;
  for (let k = 1; k < P.length; k++) {
    let [q, p] = [P[k], P[k - 1]], here = bed(k) && bed(k - 1);
    if (!here) { if (open_) { let d = deep(open_); (bar("#E6E2D8", spot(open_, 4.7), spot(open_, d), 0.3, 0.72, 0.36), (open_ = null)); } continue; }
    let [a, b] = [spot(p, 4.85), spot(q, 4.85)], [da, db] = [deep(p), deep(q)];
    if (!open_) bar("#E6E2D8", spot(p, 4.7), spot(p, da), 0.3, 0.72, 0.36);
    open_ = q;
    (bar("#F0EDE4", a, b, 0.32, 0.72, 0.36), bar("#DCD8CC", a, b, 0.4, 0.06, 0.73, { nc: 1 }), bar("#D8D4C8", spot(p, da - 0.15), spot(q, db - 0.15), 0.25, 0.66, 0.33));
    area([spot(p, 4.9), spot(q, 4.9), spot(q, db - 0.1), spot(p, da - 0.1)], k % 7 < 3 ? "#5E7C3E" : "#6C8646", 1, 0.56);
    // low growth right behind the wall: rust, lime, dark green
    for (let j = 0; j < 16; j++) { let e = 5.1 + rnd() * 1.1, [u, v] = spot(q, e); cube(pick(k % 16 < 8 ? ["#B4684A", "#C88A5A", "#8AA04A"] : ["#7A9A42", "#94AE50", "#587E3A"]), 0.17, 0.14 + rnd() * 0.2, 0.17, u + rnd() * 0.8 - 0.4, 0.64, v + rnd() * 0.5 - 0.25, rnd() * 3, { nc: 1 }); }
    // balls of box, in threes and fives
    if (k % 3 === 0) { let [u, v] = spot(q, 6.1 + (k % 2) * 0.7); bush(u, v, [0, 1, 2, 0][(k / 3) % 4], 0.45 + rnd() * 0.25, 0.5); }
    if (k % 3 === 1 && min(da, db) > 9) { let [u, v] = spot(q, 7.9); bush(u, v, k % 2, 0.6 + rnd() * 0.2, 0.5); }
  }
  // the fence of brown boards that goes up and down like a wave
  for (let k = 60 + H0; k < 82 + H0; k++) for (let j = 0; j < 4; j++) if (bed(k) && bed(k + 1)) { let [a, b] = [spot(P[k], 7), spot(P[k + 1], 7)], t = j / 4, n = k * 4 + j, h = 0.75 + 0.42 * sin(n * 0.19) + 0.16 * sin(n * 0.43); cube(n & 1 ? "#5E3426" : "#6E4030", 0.1, h, 0.3, a[0] + (b[0] - a[0]) * t, 0.55 + h / 2, a[1] + (b[1] - a[1]) * t, 0.2, { nc: 1 }); }
  // tall trees behind, cherry trees round the bend, red palms in front
  for (let [k, e] of along([[49, 7.4], [55, 7.6], [61, 8.4], [67, 7.6], [73, 7.8], [79, 7.4]])) { let [u, v] = spot(P[k], e); bed(k) && bigOne(u, min(v, 50.8), 0.5, 0.95 + rnd() * 0.15); }
  for (let [k, e] of along([[9, 6.9], [14, 7], [19, 7], [24, 7.2], [30, 8], [37, 8.4], [43, 7.6]])) bed(k) && pink(...spot(P[k], e), 0.5, 1 + rnd() * 0.15);
  for (let [k, h] of along([[12, 0], [27, 1.5], [39, 0.2], [57, 1.7], [66, 0], [76, 1.4]])) { let [u, v] = spot(P[k], 5.7); bed(k) && palm(u, v, 0.56, h); }
  // yellow daisies
  for (let [k] of along([[16], [21], [33], [40], [53], [70]])) if (bed(k)) for (let j = 0; j < 22; j++) { let [u, v] = spot(P[k], 5.3 + rnd() * 0.9); cube(j % 4 ? "#F6D21E" : "#FFE873", 0.12, 0.07, 0.12, u + rnd() * 1.6 - 0.8, 0.86 + rnd() * 0.25, v + rnd() * 0.8 - 0.4, rnd() * 3, { nc: 1 }); }
  // lamps with a camera, signs
  for (let [k, e] of along([[-34, 4.3], [10, 4.3], [20, 4.3], [34, 4.3], [50, 4.3], [64, 4.3], [78, 4.3], [94, 4.3], [104, 4.3]])) {
    let [u, v] = spot(P[k], e), [a, b] = spot(P[k], e - 1);
    if (byBridge(u, v) || v < VT + 1 || v > 64) continue;
    (add(mn(0.05, 0.08, 3.9, 8), flat("#5E666E"), u, 1.95, v), bar("#5E666E", [u, v], [a, b], 0.07, 0.07, 3.85), bar("#FFF4D8", [(u + a) / 2, (v + b) / 2], [a, b], 0.2, 0.06, 3.78, { nc: 1, glow: 1 }), cube("#E8ECEE", 0.16, 0.14, 0.3, u, 3.5, v), post(u, v, 0.24), light(a, 3.6, b, 6, [1, 0.88, 0.66], 0.7));
  }
  {
    let board = (id, w, h, u, v, r, y, c) => on(u, v, r, () => { for (let s of [1, -1]) pic(id, w, h, 0, y, s * 0.06, s > 0 ? 0 : PI); cube(c, w + 0.08, h + 0.08, 0.09, 0, y, 0); }),
      [u, v] = spot(P[71 + H0], 4.2), [a, b] = spot(P[46 + H0], 5.5), [c, d] = spot(P[99 + H0], 4.2);
    (board("sign_t_creek", 0.72, 1.9, u, v, 0.3, 1.1, "#DAD6CC"), post(u, v, 0.45));
    (board("sign_t_care", 0.8, 1.1, a, b, 0.2, 1.5, "#2A2A2A"), cube("#5E666E", 0.07, 0.6, 0.07, a, 0.8, b));
    (board("sign_t_way", 1.7, 0.4, c, d, 0.9, 2.3, "#6A4434"), add(mn(0.05, 0.05, 2.3, 7), flat("#6A4434"), c, 1.15, d), post(c, d, 0.24));
  }
  for (let [k] of along([[17], [30], [46], [56], [69], [82], [98]])) { let q = P[k], [u, v] = spot(q, 3.9), r = Math.atan2(-q.n[0], -q.n[1]); if (byBridge(u, v)) continue; (on(u, v, r, () => { (cube("#A87848", 1.7, 0.08, 0.46, 0, 0.47, 0), cube("#D8D4CA", 0.16, 0.44, 0.4, -0.6, 0.22, 0), cube("#D8D4CA", 0.16, 0.44, 0.4, 0.6, 0.22, 0)); }), post(u, v, 0.5)); }

  // ================ the cream towers, with the lane behind them
  let flats = (a, c, z0, z1, n, bays, turned) => {
    // turned [u, v]: a quarter turn, so that the front looks to the left: (x, z) stands at (u + z, v - x)
    let M = ([x, z]) => (turned ? [turned[0] + z, turned[1] - x] : [x, z]), rt = turned ? W : 0,
      two = (f) => (x0, x1, z0, z1, ...o) => { let [A, B] = M([x0, z0]), [C, D] = M([x1, z1]); return f(min(A, C), max(A, C), min(B, D), max(B, D), ...o); },
      wrap = { skin: (q, ...o) => skin(q.map(M), ...o), lid: (q, ...o) => lid(q.map(M), ...o), ledge: (q, ...o) => ledge(q.map(M), ...o), solid: two(solid), block: two(block),
        cube: (c, w, h, d, x, y, z, r = 0, o) => { let [X, Z] = M([x, z]); return cube(c, w, h, d, X, y, Z, r + rt, o); }, pic: (id, w, h, x, y, z, r = 0) => { let [X, Z] = M([x, z]); return pic(id, w, h, X, y, Z, r + rt); }, light: (x, y, z, ...o) => { let [X, Z] = M([x, z]); return light(X, y, Z, ...o); } };
    flatsAt(wrap, a, c, z0, z1, n, bays);
  };
  function flatsAt({ skin, lid, ledge, solid, block, cube, pic, light }, a, c, z0, z1, n, bays) {
    let H = 3.4 + n * 3, pts = [[a, z1]], r = 1.75, mid = [];
    for (let k = 0; k < bays; k++) mid.push(a + ((c - a) * (k + 0.5)) / bays);
    // the outline: the back straight, towards the creek with round bays
    (pts.push([c, z1], [c, z0]), (skin(pts, 3.4, H, "tt_flat", 4, n), skin([[a, z0], [a, z1]], 3.4, H, "tt_flat", 4, n)));
    let u = c;
    for (let m of [...mid].reverse()) {
      (u - m - r > 0.3 && skin([[u, z0], [m + r, z0]], 3.4, H, "tt_flat", 4, n), (u = m - r));
      let arc = Array.from({ length: 9 }, (_, k) => [m + cos((k * PI) / 8) * r, z0 - sin((k * PI) / 8) * r * 0.8]);
      (skin(arc, 3.4, H - 1.5, "tt_bay", 4, n), lid([...arc].reverse(), H - 1.5, "#DCCDB4"), skin(arc, 0, 3.4, "tt_flat", 4, 1));
      (solid(m - r * 0.8, m + r * 0.8, z0 - r * 0.7, z0, 0, H));
    }
    u - a > 0.3 && skin([[u, z0], [a, z0]], 3.4, H, "tt_flat", 4, n);
    skin(ring([[a, z1], [c, z1], [c, z0], [a, z0]]), 0, 3.4, "up_cream", 2, 1);
    ledge([[a, z1], [c, z1], [c, z0], [a, z0]], 3.3, 0.22, 0.14, "#F4ECDE");
    // pale piers over the whole height, and the crown of green glass on the roof
    for (let x of [a, c, ...mid.slice(1).map((m, k) => (m + mid[k]) / 2)]) cube("#F0E4D2", 0.7, H + 1.2, 0.5, x, (H + 1.2) / 2, z0 + 0.02);
    for (let x of [a, c]) cube("#F0E4D2", 0.5, H + 0.8, 0.6, x, (H + 0.8) / 2, z1);
    (cube("#E6D8C2", c - a + 0.3, 1, z1 - z0 + 0.3, (a + c) / 2, H + 0.4, (z0 + z1) / 2), cube("#D8C8AE", (c - a) * 0.5, 2.6, (z1 - z0) * 0.5, (a + c) / 2, H + 1.9, (z0 + z1) / 2), cube("#5E8E8E", (c - a) * 0.34, 3.4, 0.3, c - (c - a) * 0.2, H + 2.4, z0 + 0.6), cube("#E6D8C2", (c - a) * 0.36, 0.3, 0.5, c - (c - a) * 0.2, H + 4.2, z0 + 0.6));
    (solid(a, c, z0, z1, 0, H + 1), block(a - 0.3, c + 0.3, z0 - 0.3, z1 + 0.3));
    // the doors to the lane
    for (let m of mid) (pic("sh_door", 2, 3, m, 1.5, z1 + 0.05), cube("#8E8478", 2.6, 0.14, 1, m, 3.1, z1 + 0.5), light(m, 2.4, z1 + 1, 3.6, [1, 0.8, 0.5], 0.5));
  }
  (flats(31, 42.2, 54.2, 62.6, 13, 2), flats(43.6, 54.8, 54.2, 62.6, 14, 2), flats(68, 79.2, 54.2, 62.6, 14, 2), flats(81, 92.2, 54.2, 62.6, 12, 2));
  // the row along the water, where the red pin is on the map
  (flats(0, 11, 0, 8.4, 13, 2, [92, 15]), flats(0, 11, 0, 8.4, 15, 2, [93.4, 29.6]), flats(0, 11, 0, 8.4, 14, 2, [92, 43.4]));
  // trees along the main road, behind them
  for (let [u, v] of [[104.6, 9.5], [104.6, 24], [104.6, 38]]) (cube("#6C8646", 2, 0.5, 2, u, 0.25, v), cube("#D8D4CA", 2.3, 0.44, 2.3, u, 0.22, v), solid(u - 1.1, u + 1.1, v - 1.1, v + 1.1, 0, 0.44), pink(u, v, 0.3, 0.95), block(u - 1.3, u + 1.3, v - 1.3, v + 1.3));
  // the way through between the two towers at the bend: from the lane straight to the water
  for (let u of [57, 66.1]) (cube("#6C8646", 2.6, 0.5, 7.4, u, 0.25, 58.3), cube("#D8D4CA", 2.9, 0.44, 7.7, u, 0.22, 58.3), solid(u - 1.45, u + 1.45, 54.45, 62.15, 0, 0.44), block(u - 1.6, u + 1.6, 54.3, 62.3), pink(u, 58.3, 0.3, 0.95));
  // hedges close the gaps between them
  for (let [a, c] of [[42.2, 43.6], [79.2, 81]]) (cube("#4A7A3C", c - a, 1.3, 7.6, (a + c) / 2, 0.65, 58.4), block(a, c, 54, 62.6), solid(a, c, 54.4, 62.4, 0, 1.3));
  // at the far end the lane meets the walkway: lawn with trees
  for (let [u, v] of [[27, 58.5], [24.6, 63]]) (cube("#6C8646", 2, 0.5, 2, u, 0.25, v), cube("#D8D4CA", 2.3, 0.44, 2.3, u, 0.22, v), solid(u - 1.1, u + 1.1, v - 1.1, v + 1.1, 0, 0.44), pink(u, v, 0.3, 0.9), block(u - 1.3, u + 1.3, v - 1.3, v + 1.3));

  // ================ the bridge: two white arches between the road and the pavement, a bus that waits. The road itself is one of the main
  // roads of the town (tools/avenues.json) and is drawn in 40
  {
    let u0 = 66.4, u1 = 80.8, m = (u0 + u1) / 2, L = u1 - u0;
    (cube("#A8ACAC", L, 0.6, 14.4, m, -0.285, -6), open(u0 - 0.6, u1 + 0.6, -12.8, 0.8), ground("pave", u0, u1, -13.1, -9.75, 0.024), ground("pave", u0, u1, -2.25, 1.1, 0.024));
    for (let v of [-10.1, -1.9]) {
      let arch = Array.from({ length: 15 }, (_, k) => v3(u0 - 1 + ((L + 2) * k) / 14, 7 * sin((PI * k) / 14) ** 0.85 - 0.3, v));
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arch), 30, 0.46, 10), flat("#EEF0EE"), 0, 0, 0);
      for (let k = 3; k < 12; k++) rod([arch[k].x, 0.8, v], [arch[k].x, arch[k].y, v], 0.03, 0.03, "#C8CED2");
      for (let u of [u0 - 0.7, u1 + 0.7]) (post(u, v, 0.6), solid(u - 0.5, u + 0.5, v - 0.4, v + 0.4, 0, 2), cube("#C4C8C8", 1.5, 0.24, 1.1, u, 0.12, v));
      (cube("#8E969C", L - 1.2, 0.86, 0.34, m, 0.43, v), cube("#B8C0C4", L - 1.1, 0.07, 0.42, m, 0.89, v), block(u0, u1, v - 0.4, v + 0.4), solid(u0 + 0.6, u1 - 0.6, v - 0.2, v + 0.2, 0, 0.9));
    }
    for (let v of [-13.05, 1.05]) {
      bar("#C8D0D6", [u0 - 0.4, v], [u1 + 0.4, v], 0.16, 0.13, 1.14);
      for (let y of [0.34, 0.6, 0.86]) bar("#98A2A8", [u0 - 0.4, v], [u1 + 0.4, v], 0.05, 0.05, y, { nc: 1 });
      for (let u = u0 - 0.3; u < u1 + 0.5; u += 2) cube("#7E8890", 0.22, 1.1, 0.1, u, 0.56, v);
      solid(u0 - 0.4, u1 + 0.4, v - 0.1, v + 0.1, 0, 0.3);
    }
    // zebra crossings on both sides of it, and the lane behind the towers
    for (let u of [57.4, 87.4]) for (let v = -9.1; v < -2.6; v += 0.82) cube("#E8E4D8", 1.9, 0.006, 0.42, u, 0.0285, v, 0, { nc: 1 });
    add(plane("asphalt", 83, 2.6), mat("asphalt", { keep: 1 }), 65.4, 0.0285, 64.8, 0, { rx: -PI / 2, nc: 1 });
    // the bus: red below, black windows, a green line
    on(73.6, -4.6, W, () => {
      let N = { nc: 1 };
      (cube("#B8322E", 2.3, 1, 8.2, 0, 0.85, 0), cube("#1E262C", 2.26, 1.25, 8.16, 0, 1.95, 0), cube("#2E7E80", 2.32, 0.16, 8.2, 0, 2.62, 0), cube("#DDE2E2", 2.2, 0.2, 7.9, 0, 2.78, 0), cube("#C8CED0", 1.5, 0.22, 2.4, 0, 2.98, -1.4));
      for (let s of [-1, 1]) {
        for (let z of [-2.7, 2.5]) add(mn(0.44, 0.44, 0.26, 12), flat("#1A1A1E"), s * 1.06, 0.44, z, 0, { rz: W });
        for (let z of [-3.3, -2, -0.7, 1.2]) cube("#4E6A78", 0.04, 0.85, 1.1, s * 1.14, 1.98, z, 0, N);
        for (let z of [-0.3 + 0.4, 3.3]) cube("#3A4A54", 0.05, 1.85, 0.95, s * 1.15, 1.35, z, 0, N);
        for (let z of [4.11, -4.11]) cube(z > 0 ? "#FFF4D8" : "#E8302A", 0.34, 0.2, 0.04, s * 0.8, 0.8, z, 0, { nc: 1, glow: 1 });
      }
      (cube("#56788A", 2, 1.1, 0.04, 0, 1.95, 4.1, 0, N), cube("#F6A83A", 1.5, 0.22, 0.04, 0, 2.55, 4.11, 0, { nc: 1, glow: 1 }));
    });
    (block(69.2, 78, -6.05, -3.1), solid(69.5, 77.7, -5.8, -3.4, 0.3, 2.9));
  }

  // ================ Mengqing Park, above the road: lawns with paths between them, a pond, a pavilion, and a strip of green on the other bank
  {
    for (let [c, ...l] of [
      ["#7A9A52", [2, -30.6], [23.4, -30.6], [20, -15], [2, -15]], ["#6F9149", [27.6, -30.6], [46.6, -30.6], [49.6, -22], [46, -15], [23.4, -15]],
      ["#7A9A52", [50, -30.6], [74.4, -30.6], [71, -21], [67, -15], [49.6, -15], [53, -22]], ["#7A9A52", [93, -30.6], [105, -30.6], [105, -15], [88, -15], [88.6, -21]],
    ]) (area(l, c, 1, 0.022), l.forEach((q, k) => bar("#D8D4CA", q, l[(k + 1) % l.length], 0.16, 0.1, 0.05, { nc: 1 })));
    let oval = (r, e) => Array.from({ length: 22 }, (_, k) => [36.5 + cos((k * PI) / 11) * (6.8 + r), -23 + sin((k * PI) / 11) * (3.4 + e)]);
    (area(oval(0, 0), "#6FAFC0", 1, 0.034), oval(0.2, 0.2).forEach(([u, v], k) => cube(k % 3 ? "#A8A498" : "#928E82", 1.25, 0.62 + rnd() * 0.24, 0.85, u, 0.25, v, rnd() * 3)));
    for (let [u, r] of [[31.6, 2.1], [33.9, 3], [36.5, 3.3], [39.1, 3], [41.4, 2.1]]) post(u, -23, r);
    for (let k = 0; k < 9; k++) { let u = 32 + rnd() * 9, v = -24.6 + rnd() * 3.2; (cube("#5E8E4A", 0.6, 0.03, 0.55, u, 0.06, v, rnd() * 3, { nc: 1 }), k % 3 || cube("#F2B8CC", 0.24, 0.2, 0.24, u, 0.17, v, rnd() * 3, { nc: 1 })); }
    // the pavilion
    for (let x of [-1.9, 1.9]) for (let z of [-1.9, 1.9]) (cube("#7A3A2A", 0.24, 2.8, 0.24, 60.6 + x, 1.4, -24 + z), post(60.6 + x, -24 + z, 0.28));
    (cube("#CFC9BB", 5, 0.03, 5, 60.6, 0.03, -24, 0, { nc: 1 }), cube("#8A4632", 4.6, 0.26, 4.6, 60.6, 2.9, -24), add(new THREE.ConeGeometry(4.1, 1.7, 4), flat("#4A5058"), 60.6, 3.85, -24, PI / 4), solid(58.1, 63.1, -26.5, -21.5, 2.8, 3.9), bench(60.6, -25.2, 0));
    for (let [u, v] of [[7, -26], [17, -19.5], [31, -28.6], [46, -26.5], [68.5, -27.5], [99.5, -25]]) bigOne(u, v);
    for (let [u, v] of [[10, -18], [44, -17.6], [54.6, -17.6], [94, -18]]) pink(u, v);
    for (let [u, v, r] of [[22.6, -25, W], [51, -18.2, -W], [88.4, -24, W]]) bench(u, v, r);
    for (let [u, v] of [[21.8, -13.8], [48, -13.8], [64, -13.8], [90.5, -13.8]]) (add(mn(0.05, 0.08, 3.4, 8), flat("#34383E"), u, 1.7, v), cube("#FFF4D8", 0.3, 0.3, 0.3, u, 3.5, v, 0, { nc: 1, glow: 1 }), cube("#34383E", 0.4, 0.06, 0.4, u, 3.7, v), post(u, v, 0.24), light(u, 3.3, v, 6));
  }

  // ================ 1000 Trees: steps of grey stone, a concrete column on every corner, a bowl with a tree on top
  {
    let C = 4.4, FH = 3.6, NX = 11, NZ = 6, U = 5, V = 1, top = [];
    for (let a = 0; a < NX; a++) { top.push([]); for (let b = 0; b < NZ; b++) { let hill1 = 9.6 - 1.55 * abs(a - 3) - 1.25 * b, hill2 = 6.2 - 0.95 * abs(a - 8.4) - 0.6 * b; top[a].push(max(2, round(max(hill1, hill2) + (wo(a * 7 + b * 3.3) - 0.5) * 0.9))); } }
    // the way in, and the gap for the old rusty tower
    (top[10][2] = top[10][3] = 2, top[6][5] = 1);
    let F = (a, b) => (a < 0 || b < 0 || a >= NX || b >= NZ ? 0 : top[a][b]);
    for (let a = 0; a < NX; a++) for (let b = 0; b < NZ; b++) {
      let f = F(a, b), x = U + (a + 0.5) * C, z = V + (b + 0.5) * C, y = f * FH;
      for (let [da, db, r] of [[0, 1, 0], [0, -1, PI], [1, 0, W], [-1, 0, -W]]) {
        let n = F(a + da, b + db);
        if (n >= f) continue;
        let [X, Z] = [x + (da * C) / 2, z + (db * C) / 2];
        rep(wo(a * 3.7 + b * 9.1 + r) > 0.45 ? "tt_stone" : "tt_stone2", C, (f - n) * FH, C, f - n, X, ((f + n) * FH) / 2, Z, r).castShadow = !0;
        // the railing of the terrace
        let w = da ? 0.05 : C, d = da ? C : 0.05;
        (cube("#2A3036", w, 0.06, d, X - da * 0.15, y + 1, Z - db * 0.15, 0, { nc: 1 }), cube("#2A3036", w, 0.04, d, X - da * 0.15, y + 0.55, Z - db * 0.15, 0, { nc: 1 }), cube("#6E4E40", da ? 0.24 : C + 0.1, 0.24, da ? C + 0.1 : 0.24, X, y, Z));
      }
      (cube("#7E8480", C, 0.1, C, x, y, z), solid(x - C / 2, x + C / 2, z - C / 2, z + C / 2, 0, y));
      if (wo(a * 5.1 + b * 2.3) > 0.6) cube(pick(["#5E7E3E", "#7A9448", "#A45A3E"]), C * 0.7, 0.5, 0.5, x, y + 0.3, z + C * 0.3, 0, { nc: 1 });
    }
    (block(U - 0.35, U + NX * C + 0.3, 0, V + NZ * C + 0.45), solid(U, U + NX * C, V, V + NZ * C, 0, 3.6));
    // the columns
    let r0 = [[0.3, 0], [0.38, 0.45], [0.62, 0.95], [1.18, 1.4], [1.5, 1.85], [1.56, 2.35], [1.4, 2.4], [1.3, 2.2], [0, 2.2]],
      bowl = new THREE.LatheGeometry(r0.map(([a, b]) => new THREE.Vector2(a, b)), 10);
    { let q = bowl.attributes.uv; for (let k = 0; k < q.count; k++) q.setXY(k, q.getX(k) * 9, q.getY(k) * 3.4); }
    let pot = (x, z, y, k, from = 0) => {
      add(box("tt_rib", 0.62, y - from + 0.2, 0.62), mat("tt_rib"), x, (y + from) / 2, z);
      let m = add(bowl, mat("tt_rib"), x, y, z, rnd() * 3); m.scale.setScalar(k);
      y < 8 && solid(x - 1.45 * k, x + 1.45 * k, z - 1.45 * k, z + 1.45 * k, y + 1.2 * k, y + 2.4 * k);
      plant(pick([potTree[0], potTree[0], potTree[1], potTree[1], potTree[3], potTree[3], potTree[2]]), x, y + 2.25 * k, z, k * (0.95 + rnd() * 0.3));
    };
    for (let a = 0; a <= NX; a++) for (let b = 0; b <= NZ; b++) {
      let l = [F(a - 1, b - 1), F(a, b - 1), F(a - 1, b), F(a, b)], hi = max(...l) * FH, lo = min(...l) * FH;
      // none in front of the door, none against the houses at the back unless it stands over them
      if ((a === NX && b > 1 && b < 5) || (b === 0 && hi < 12) || (b === NZ && (a === 6 || a === 7))) continue;
      // away from the wall, to the side where it is lower
      let dx = (l[0] + l[2] > l[1] + l[3] ? 1 : l[0] + l[2] < l[1] + l[3] ? -1 : 0) * 0.5, dz = (l[0] + l[1] > l[2] + l[3] ? 1 : l[0] + l[1] < l[2] + l[3] ? -1 : 0) * 0.5,
        x = U + a * C + dx, z = V + b * C + (b ? dz : 0.6), t = rnd(), k = 0.85 + rnd() * 0.35,
        half = b && hi - lo > 5 && t < 0.42, // the back row stays over the mall: the town's houses begin right behind it
        y = half ? lo + (hi - lo) * (0.35 + rnd() * 0.3) : hi + 0.5 + rnd() * 1.6;
      pot(half ? x + dx * 1.7 : x, half ? z + dz * 1.7 : z, max(3.4, y), k, lo);
      // the beams that hold the column
      for (let h = lo + FH; h < y - 0.5; h += FH * 2) cube("#C6C0B2", 1.3, 0.34, 1.3, x - dx * 0.4, h, z - dz * 0.4);
      lo < 1 && post(x, z, 0.5);
    }
    // smaller bowls that stand on the terraces themselves
    for (let a = 0; a < NX; a += 1) for (let b = 1; b < NZ; b += 2) if (wo(a * 2.9 + b * 4.7) > 0.62 && a !== 10) pot(U + (a + 0.5) * C, V + (b + 0.5) * C, F(a, b) * FH + 0.5, 0.6, F(a, b) * FH);
    // the old tower of rusty steel in the gap, towards the water
    {
      let x = U + 6.5 * C, z = V + 5.3 * C, R = ["#6E2A22", "#5A211C", "#843A2C"];
      for (let q of [-1.5, 1.5]) for (let p of [-1.5, 1.5]) cube(R[0], 0.34, 15.5, 0.34, x + q, 7.75, z + p);
      for (let y = 0.3, n = 0; y < 15; y += 3, n++) [cube(R[1], 3.5, 0.3, 3.5, x, y + 2.9, z), cube("#3A1A18", 2.7, 2.6, 2.7, x, y + 1.4, z), ...[-1, 1].map((s) => cube(R[2], 3.3, 0.16, 0.12, x, y + 1.5, z + s * 1.5, 0, { rz: 0.72 * s })), ...[-1, 1].map((s) => cube(R[2], 0.12, 0.16, 3.3, x + s * 1.5, y + 1.5, z, 0, { rx: 0.72 * s }))];
      (cube(R[0], 4.3, 0.4, 4.3, x, 15.5, z), cube(R[1], 2.4, 1, 2.4, x, 16.2, z), solid(x - 1.7, x + 1.7, z - 1.7, z + 1.7, 0, 15.7));
    }
    // shops along the main road and along the side street, so that the mall has no back
    {
      let S_ = ["sh_nsweet", "sh_hcoat", "sh_ntea", "sh_hglass", "sh_ncake", "sh_dress", "sh_nshoe", "sh_hcake", "sh_htoy", "sh_books", "sh_hcafe"], sign = (w, d, x, z) => cube("#2A3036", w, 0.18, d, x, 3.12, z);
      for (let a = 0; a < NX; a++) { let x = U + (a + 0.5) * C; (pic(S_[a], 4, 3, x, 1.5, V - 0.04, PI), sign(4.2, 0.7, x, V - 0.35), a % 2 || light(x, 2.4, V - 1, 4, [1, 0.84, 0.56], 0.6)); }
      for (let b = 0; b < NZ; b++) { let z = V + (b + 0.5) * C; (pic(S_[(b * 3 + 1) % 11], 4, 3, U - 0.04, 1.5, z, -W), sign(0.7, 4.2, U - 0.35, z), b % 2 || light(U - 1, 2.4, z, 4, [1, 0.84, 0.56], 0.6)); }
    }
    // the steps and the door
    let E = U + NX * C, zc = V + 3 * C;
    (cube("#A8A69E", 2.9, 1.18, 12.5, E + 1.4, 0.59, 14.25), ground("plaza", E, E + 2.8, 8, 20.5, 1.196));
    for (let k = 0; k < 8; k++) (cube(k & 1 ? "#B4B2AA" : "#BEBCB2", 0.425, 0.15 * (k + 1), 12.5, E + 6.2 - (k + 0.5) * 0.425, 0.075 * (k + 1), 14.25), cube("#8E8C84", 0.05, 0.03, 12.5, E + 6.2 - k * 0.425 - 0.02, 0.15 * (k + 1) - 0.01, 14.25, 0, { nc: 1 }));
    (pic("front_trees", 8.8, 5.4, E + 0.05, 1.2 + 2.7, zc, W), pic("sh_tbread", 2.4, 2.56, E + 0.05, 1.2 + 1.28, zc + 5.4, W), pic("sign_t_trees", 2.3, 1, E + 0.62, 7.15, zc, W), cube("#22282E", 0.5, 0.5, 9.2, E + 0.28, 6.75, zc), cube("#22282E", 0.3, 1.1, 2.4, E + 0.45, 7.15, zc));
    light(E + 1.6, 3, zc, 7, [1, 0.84, 0.56], 0.9);
    for (let z of [7.75, 20.75]) {
      (cube("#C6C0B2", 6.2, 1.25, 0.5, E + 3.1, 0.62, z), block(E, E + 6.4, z - 0.45, z + 0.45), solid(E, E + 6.2, z - 0.25, z + 0.25, 0, 1.25));
      for (let k = 0; k < 4; k++) bush(E + 0.9 + k * 1.45, z + (z < 14 ? -0.75 : 0.75), k % 2, 1.05 + rnd() * 0.3, 0);
      block(E, E + 6.4, z < 14 ? z - 1.6 : z, z < 14 ? z : z + 1.6);
    }
    for (let z of [10.9, 17.6]) { rod([E + 2.6, 2.1, z], [E + 6.2, 0.95, z], 0.05, 0.05, "#5A626A"); for (let k = 0; k < 4; k++) cube("#5A626A", 0.06, 0.95, 0.06, E + 2.7 + k * 1.14, 1.6 - k * 0.36, z); block(E + 2.5, E + 6.2, z - 0.08, z + 0.08); }
    // on the square: two bowls on short columns, a brown signpost, cherry trees at the water
    for (let [x, z] of [[56.2, 24.6], [66.2, 5]]) (pot(x, z, 2.6, 1.05), cube("#8E8C84", 1.3, 0.16, 1.3, x, 0.08, z), post(x, z, 0.75), solid(x - 0.35, x + 0.35, z - 0.35, z + 0.35, 0, 3));
    on(65.6, 23.4, -0.5, () => { (add(mn(0.06, 0.06, 2.8, 7), flat("#8A5E4A"), 0, 1.4, 0), cube("#6A4434", 1.85, 0.5, 0.1, 0.5, 2.5, 0)); for (let s of [1, -1]) pic("sign_t_way", 1.75, 0.42, 0.5, 2.5, s * 0.07, s > 0 ? 0 : PI); });
    post(65.6, 23.4, 0.25);
    for (let [x, z] of [[63, 2.6], [54.8, 3.2], [3, 30.6], [7.6, 38.6], [4, 47], [3.4, 56]]) (cube("#6C8646", 2, 0.5, 2, x, 0.25, z), cube("#D8D4CA", 2.3, 0.44, 2.3, x, 0.22, z), solid(x - 1.1, x + 1.1, z - 1.1, z + 1.1, 0, 0.44), pink(x, z, 0.1, 0.95), block(x - 1.3, x + 1.3, z - 1.3, z + 1.3));
    for (let [x, z, r] of [[10.6, 33.4, 0], [2, 43.4, W], [64.6, 9.4, -W]]) bench(x, z, r);
    for (let [x, z] of [[11, 29.4], [22, 29], [46, 28.8], [6.4, 50]]) (add(mn(0.05, 0.08, 3.4, 8), flat("#34383E"), x, 1.7, z), cube("#FFF4D8", 0.3, 0.3, 0.3, x, 3.5, z, 0, { nc: 1, glow: 1 }), cube("#34383E", 0.4, 0.06, 0.4, x, 3.7, z), post(x, z, 0.24), light(x, 3.3, z, 6));
  }

  // ================ the pier with its white roof like a row of umbrellas, and the two boats
  {
    let v = 33.1;
    (cube("#9A9C9A", 14, 0.5, 2.5, 36, -0.27, v), ground("plank", 29, 43, v - 1.25, v + 1.25, 0.012), ground("plank", 34.6, 37.4, 30.4, 32, 0.03), open(34.9, 37.1, 29.5, 32.5), open(29.35, 42.65, v - 0.9, v + 0.75));
    for (let x of [30.6, 33.3, 38.7, 41.4]) {
      (rod([x, 0, v - 0.7], [x, 2.3, v - 0.7], 0.1, 0.13, "#F4F4F0"), add(mn(1.15, 0.13, 0.75, 8), flat("#F8F8F4"), x, 2.65, v - 0.7), post(x, v - 0.7, 0.24));
    }
    (cube("#FAFAF6", 14.4, 0.16, 3.2, 36, 3.08, v), cube("#D8DCDC", 14.6, 0.08, 3.4, 36, 3.2, v), solid(28.8, 43.2, v - 1.5, v + 1.5, 2.9, 3.3), pic("sign_t_pier", 2.4, 0.55, 36, 3.55, v - 1.6, PI), cube("#F4F2EC", 2.5, 0.62, 0.08, 36, 3.55, v - 1.54), pic("sign_t_pier", 2.4, 0.55, 36, 3.55, v + 1.6), cube("#F4F2EC", 2.5, 0.62, 0.08, 36, 3.55, v + 1.54));
    for (let [a, c] of [[29, 34.7], [37.3, 43]]) { for (let y of [0.5, 1]) cube("#C8D0D6", c - a, 0.05, 0.05, (a + c) / 2, y, v - 1.2, 0, { nc: 1 }); for (let x = a; x <= c; x += 1.4) cube("#98A2A8", 0.06, 1, 0.06, x, 0.5, v - 1.2); }
    for (let y of [0.5, 1]) cube("#C8D0D6", 14, 0.05, 0.05, 36, y, v + 1.15, 0, { nc: 1 });
    for (let x = 29; x <= 43; x += 2) cube("#98A2A8", 0.06, 1, 0.06, x, 0.5, v + 1.15);
    // both ends closed too
    for (let x of [29, 43]) for (let k = 0; k < 7; k++) cube("#98A2A8", 0.08, k > 4 ? 0.06 : 1, k > 4 ? 2.3 : 0.08, x, k > 4 ? (k - 4) * 0.5 : 0.5, k > 4 ? v : v - 1.15 + k * 0.575);
    light(36, 2.8, v, 7, [1, 0.92, 0.76], 0.7);
    // the one that is tied up: dark glass in front, orange behind
    on(35, 35.75, 0, () => {
      (cube("#26323E", 9.6, 0.7, 2.2, 0, -0.62, 0), cube("#E8902A", 9.7, 0.16, 2.3, 0, -0.24, 0), cube("#6A6E70", 9.2, 0.06, 2, 0, -0.14, 0), cube("#1E2A36", 4.6, 1.25, 2, -2.2, 0.48, 0), cube("#34485A", 4.3, 0.1, 1.7, -2.2, 1.14, 0), cube("#26323E", 1, 0.8, 1.7, -4.9, 0.2, 0));
      for (let s of [-1, 1]) { for (let k = 0; k < 4; k++) cube("#6A8AA0", 0.9, 0.7, 0.03, -3.9 + k * 1.1, 0.6, s * 1.01, 0, { nc: 1 }); (cube("#F0981E", 2.1, 1.1, 0.72, 1.5, 0.42, s * 0.64), cube("#E4E8E6", 0.05, 0.8, 0.5, 2.57, 0.35, s * 0.64)); for (let y of [0.3, 0.6]) cube("#E8902A", 2, 0.05, 0.05, 3.7, y, s * 1); }
      (cube("#E8902A", 0.1, 0.8, 2.1, 4.75, 0.25, 0), add(new THREE.TorusGeometry(0.26, 0.07, 6, 14), flat("#F0502A"), 4.84, 0.35, 0.5, W));
    });
    // the one that sails: long and white, glass nose, a blue ribbon
    let F = (c, w, h, d, x, y, z, o = {}) => { let m = cube(c, w, h, d, x, y, z, 0, { glow: 1, nc: 1, ...o }); return ((m.free = 1), m); },
      // the nose looks to +x
      g = i.into(45, -0.9, 40.5, 0, () => {
        (F("#F2EEE2", 9, 0.55, 2.2, 0, 0.3, 0), F("#3A5A9A", 9.1, 0.1, 2.26, 0, 0.58, 0), F("#E8DCC0", 0.9, 0.45, 1.7, 4.9, 0.36, 0), F("#E8DCC0", 0.6, 0.35, 1.1, 5.5, 0.4, 0));
        (F("#F6F4EC", 3, 1.3, 2, -2.4, 1.28, 0), F("#2A3E48", 3.1, 1.2, 1.96, 0.6, 1.23, 0), F("#2A3E48", 1.1, 0.95, 1.8, 2.6, 1.1, 0), F("#3E5866", 0.7, 0.6, 1.5, 3.4, 0.93, 0), F("#F6F4EC", 6.3, 0.12, 1.9, -0.8, 1.96, 0));
        for (let s of [-1, 1]) { for (let k = 0; k < 3; k++) F("#6ED0BE", 0.86, 0.85, 0.03, -0.45 + k * 0.98, 1.28, s * 0.995); (F("#2E8AC0", 0.5, 0.5, 0.03, -2.1, 1.6, s * 1.01), F("#2E8AC0", 0.9, 0.34, 0.03, -2.5, 1.3, s * 1.01), F("#2E8AC0", 0.5, 0.5, 0.03, -2.9, 1, s * 1.01)); }
        (F("#9AA2A8", 0.05, 1.3, 0.05, -4.3, 1.3, 0), F("#D8302A", 0.6, 0.38, 0.03, -4.6, 1.8, 0), F("#D8DCDC", 0.05, 0.5, 2, -4.4, 0.95, 0));
        for (let s of [-1, 1]) F("#DCEEF2", 5.5, 0.02, 0.16, -1, 0.05, s * 1.25);
      });
    CREEKBOAT = { g, t: 0.5, go: 1, r: PI, way: P.filter((q, k) => q.c[0] < 52 && q.c[1] < 57).map((q) => [q.c[0] + q.n[0] * 3 + 202, q.c[1] + q.n[1] * 3 - 349]) };
  }
}

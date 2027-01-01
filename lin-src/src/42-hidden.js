// What ordinary houses cover completely is not drawn (1 January 2027: since the town lies like the real map, a street looks
// towards whole districts behind the next row of houses). Nothing you can see changes. HIDE.groups: meshes that stand in the
// same box; from the lens a line goes to points all along the top of that box, and when every line ends in a house, the
// group leaves the picture. Lower points need no line: whoever is covered at the top is covered below it too.
// A row of houses counts two metres smaller than it is, so that a group is back before you come round the corner.
var HIDE = {
  // walls of halls one can walk into (their boxes are not solid, so they do not count by themselves): x0, x1, z0, z1, height
  walls: [[62, 77, 7.9, 9.9, 8]], // behind the City God
  groups: [], blocks: [], from: null, next: 0, off: 0,
  X: -200, Z: -470, W: 560, D: 680,
  build(meshes) {
    let { X, Z, W, D } = this, g = (this.high = new Uint8Array(W * D)), m = new Map(), b = new THREE.Box3();
    // the houses of the places: their walls are only sure to be there up to a good half of their height. Pudong has round towers
    let p = piece("pudong"), old = SOLIDS.filter((s) => s[2] < 0.5 && s[3] > 4 && s[1] - s[0] > 4.5 && s[5] - s[4] > 4.5 && s[4] < SU.from - 6 && !TREES.has(s) && !inRooms(s[0], s[4]) && !(s[1] > p.X - p.w / 2 && s[5] > p.Z - p.d / 2)).map((s) => [s[0], s[1], s[4], s[5], s[3] * 0.6]);
    let raw = new Uint8Array(W * D);
    for (let [x0, x1, z0, z1, h] of [...HOUSEAIR, ...old]) for (let k = Math.max(0, Math.round(z0 - Z)); k < D && k + 0.5 < z1 - Z; k++) for (let i = Math.max(0, Math.round(x0 - X)); i < W && i + 0.5 < x1 - X; i++) raw[k * W + i] = Math.max(raw[k * W + i], Math.min(255, Math.floor(h * 4)));
    // two metres off all round a row of houses: the lowest of 5 by 5 squares
    let half = new Uint8Array(W * D);
    for (let k = 2; k < D - 2; k++) for (let i = 2; i < W - 2; i++) { let q = k * W + i; half[q] = Math.min(raw[q - 2], raw[q - 1], raw[q], raw[q + 1], raw[q + 2]); }
    for (let k = 2; k < D - 2; k++) for (let i = 2; i < W - 2; i++) { let q = k * W + i; g[q] = Math.min(half[q - 2 * W], half[q - W], half[q], half[q + W], half[q + 2 * W]); }
    for (let [x0, x1, z0, z1, h] of this.walls) for (let k = Math.round(z0 - Z); k < z1 - Z; k++) for (let i = Math.round(x0 - X); i < x1 - X; i++) g[k * W + i] = Math.max(g[k * W + i], h * 4);
    for (let o of meshes) {
      o.geometry.boundingBox || o.geometry.computeBoundingBox();
      b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
      if (b.isEmpty() || b.min.z > SU.from - 6 || inRooms(b.min.x, b.min.z) || b.max.x - b.min.x > 70 || b.max.z - b.min.z > 70) continue;
      let top = [1, 4, 8, 12, 18, 30, 60, 400].find((t) => b.max.y <= t),
        key = [Math.floor(b.min.x / 15), Math.floor(b.max.x / 15), Math.floor(b.min.z / 15), Math.floor(b.max.z / 15), top].join(),
        q = m.get(key);
      q || m.set(key, (q = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, y: 0, l: [], hid: !1 }));
      // trees, statues and the like: 15,000 triangles each, far away a quarter of that looks the same
      o.geometry.coarse && o.geometry.attributes.position.count > 9e3 && ((o.fine = o.geometry), (o.rough = o.geometry.coarse()), (q.lod = 1));
      (q.l.push(o), (q.x0 = Math.min(q.x0, b.min.x)), (q.x1 = Math.max(q.x1, b.max.x)), (q.z0 = Math.min(q.z0, b.min.z)), (q.z1 = Math.max(q.z1, b.max.z)), (q.y = Math.max(q.y, b.max.y)));
    }
    // whole blocks first: when a block is covered, nothing in it needs a line of its own
    let big = new Map();
    for (let q of (this.groups = [...m.values()])) {
      let key = [Math.floor((q.x0 + q.x1) / 80), Math.floor((q.z0 + q.z1) / 80), q.y > 14, q.x1 - q.x0 > 30 || q.z1 - q.z0 > 30].join(), b = big.get(key);
      b || big.set(key, (b = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, y: 0, l: [] }));
      (b.l.push(q), (b.x0 = Math.min(b.x0, q.x0)), (b.x1 = Math.max(b.x1, q.x1)), (b.z0 = Math.min(b.z0, q.z0)), (b.z1 = Math.max(b.z1, q.z1)), (b.y = Math.max(b.y, q.y)));
    }
    this.blocks = [...big.values()];
  },
  // does a house stand between the lens and this point? The box itself does not count
  cut(q, ex, ey, ez, x, z) {
    let { X, Z, W, D, high } = this, dx = x - ex, dz = z - ez, l = Math.hypot(dx, dz), n = Math.ceil(l / 1.6), dy = (q.y + 0.2 - ey) / n;
    ((dx /= n), (dz /= n));
    for (let k = 1; k < n; k++) {
      let a = ex + dx * k, c = ez + dz * k;
      if (a > q.x0 - 1 && a < q.x1 + 1 && c > q.z0 - 1 && c < q.z1 + 1) return !1;
      let i = Math.floor(a - X), j = Math.floor(c - Z);
      if (i >= 0 && j >= 0 && i < W && j < D && high[j * W + i] > (ey + dy * k) * 4) return !0;
    }
    return !1;
  },
  covered(q, ex, ey, ez) {
    let dx = Math.max(q.x0 - ex, 0, ex - q.x1), dz = Math.max(q.z0 - ez, 0, ez - q.z1);
    if (dx * dx + dz * dz < 900) return !1;
    let nx = Math.ceil((q.x1 - q.x0) / 3) + 1, nz = Math.ceil((q.z1 - q.z0) / 3) + 1, w = (q.x1 - q.x0) / nx, d = (q.z1 - q.z0) / nz;
    for (let i = 0; i <= nx; i++) for (let z of [q.z0, q.z1]) if (!this.cut(q, ex, ey, ez, q.x0 + w * i, z)) return !1;
    for (let k = 1; k < nz; k++) for (let x of [q.x0, q.x1]) if (!this.cut(q, ex, ey, ez, x, q.z0 + d * k)) return !1;
    return !0;
  },
  set(q, hid) {
    if (q.hid === hid) return;
    q.hid = hid;
    for (let o of q.l) hid ? ((o.seenBy = o.layers.mask), (o.layers.mask = 0)) : (o.layers.mask = o.seenBy);
  },
  // from 70 m on the rough one
  far(q, far) {
    if (!q.lod || q.far === far) return;
    q.far = far;
    for (let o of q.l) o.fine && (o.geometry = far ? o.rough : o.fine);
  },
  // everything back, for a picture from above
  all() { (this.groups.forEach((q) => (this.set(q, !1), this.far(q, !1))), (this.from = null), (this.next = 0)); },
  look(b, x, y, z) {
    let all = this.covered(b, x, y, z);
    for (let q of b.l) {
      q.lod && this.far(q, Math.hypot((q.x0 + q.x1) / 2 - x, (q.z0 + q.z1) / 2 - z) > (q.far ? 66 : 70));
      this.set(q, all || this.covered(q, x, y, z));
    }
  },
  // in every picture a part of them; all at once after a jump, or when the lens swings round faster than that
  step() {
    let p = cam.position, f = this.from, go = f ? Math.hypot(p.x - f[0], p.y - f[1], p.z - f[2]) : 1e9, l = this.blocks;
    if (this.off || WIDE.on || S.home || p.z > SU.from - 20) return;
    if (this.next >= l.length) {
      if (go < 0.25) return;
      this.next = 0;
    }
    if (go > 1.5) this.next = 0;
    if (!this.next) this.from = [p.x, p.y, p.z];
    let end = go > 1.5 ? l.length : Math.min(l.length, this.next + Math.ceil(l.length / (S.v > 6 ? 2 : 4)));
    for (; this.next < end; this.next++) this.look(l[this.next], p.x, p.y, p.z);
  },
};

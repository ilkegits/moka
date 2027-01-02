// Where every place of Shanghai stands (ilkem, 31 December 2026: each on its real spot, not next to each other).
// The builders (10, 30 to 39) still write each place where it was first made: that is the "old" ground, and new things there are
// written in old coordinates too. After building, moveTown() carries every piece to its spot on the real map (one scale, 1:14,
// turned: right is north, up is west). Lin's home streets stay where they are. New ordinary streets are in 40-streets.
// While the game runs everything is in new coordinates: T turns an old point into a new one, OLD does the opposite.
var PIECES = [
    // name, old ground x0 x1 z0 z1, where its middle goes, quarter turns
    ["home", -29, 50.5, -33, 26, 10.75, -3.5, 0],
    ["people", 28, 90, -70, -28, 132.5, -139, 0],
    ["anfu", -28, 62, 26, 44, -6, -337.5, 1],
    // Nanjing Road (38-nanjing), one straight street in three pieces, all 320 to the right and 200 down from their real place
    ["nanjing", 471.5, 511, 83, 164, 171.25, -76.5, 0],
    ["njtop", 483.5, 511, 53, 83, 177.25, -132, 0],
    ["njend", 483.5, 501.5, 31, 45, 172.5, -162, 0],
    ["bund", -32, 50.5, 52, 80, 182.25, -22, 0],
    // these two only hold what was built for them (only() below): the tall banks, and two of the old ones next to Yu Garden
    ["banks", 30, 56, 45, 53, 204, -39, 0, 1],
    ["dome", 0, 16, 45, 52.35, 127, -39.325, 0, 1],
    ["jingan", -290, -236, -46, 36, 64, -324, 0], // on empty old ground of its own, so that it could become big (1 January 2027)
    ["yu", -98, -52, 12, 56, 82, -17, 0],
    // the rest of Yu Garden, the lake, the City God Temple, and the big square of the bazaar (38-yu); written on empty old ground
    ["lake", 230, 278, 0, 50, 83, 30, 0],
    ["bazaar", 300, 340, 0, 32, 113, -60, 0],
    // Suzhou Creek with its walkway and 1000 Trees (38-trees); on empty old ground too
    ["trees", 350, 457, -32, 66, 255.5, -332, 0],
    ["station", -136, -98, 24, 56, 269, -259, 0],
    ["hunan", 82, 143, 24, 51.5, -35, -385, 1],
    ["wukang", 143, 193.4, 24, 66, -92.8, -381, 0],
    ["huaihai", 82, 160, 51.5, 81, 1, -201, 0],
    ["french", 97, 196, 81, 163, 40.5, -80, 0],
    ["bridge", -50, -42, 62, 112, 248, -30, 1],
    ["pudong", -70.1, 71, 101.4, 218, 212.45, 73.7, 0],
    ["market", -117, -66, 107, 157, 172, 170, 0],
  ].map(([id, x0, x1, z0, z1, X, Z, q, own]) => ({ id, own, x0, x1, z0, z1, X, Z, q, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, r: (q * Math.PI) / 2, w: q & 1 ? z1 - z0 : x1 - x0, d: q & 1 ? x1 - x0 : z1 - z0 })),
  // sides of houses that the cutting left open: which way, x0, x1, z0, z1, y0, y1
  OPENED = [],
  // sides of houses that a builder left plain, because another house stood there: way, x0, x1, z0, z1, y0, y1, picture, its width, height of a floor
  PLAIN = [],
  // what f builds belongs to one piece alone, or to none ("none": it is not in the town any more)
  only = (id, f) => {
    let lists = [SOLIDS, ROOFS, BLOCKS, POSTS, LAMPLIGHT, PLAIN], n = lists.map((l) => l.length), m = scene.children.length;
    f();
    lists.forEach((l, k) => l.slice(n[k]).forEach((s) => (s.only = id)));
    scene.children.slice(m).forEach((o) => (o.only = id));
  },
  // may this thing stand in that piece?
  belongs = (o, p) => (o.only ? p.id === o.only : !p.own),
  pieceOf = (x, z) => PIECES.find((p) => !p.own && x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1),
  piece = (id) => PIECES.find((p) => p.id === id),
  turnBy = (q, x, z) => (q === 1 ? [z, -x] : q === 2 ? [-x, -z] : q === 3 ? [-z, x] : [x, z]),
  // an old point in new coordinates; what belongs to no piece (Suzhou, people who wait far outside) stays
  T = (x, z, p = pieceOf(x, z)) => {
    if (typeof p === "string") p = piece(p);
    if (!p) return [x, z];
    let [a, b] = turnBy(p.q, x - p.cx, z - p.cz);
    return [p.X + a, p.Z + b];
  },
  // how much a direction turns with its piece
  TR = (x, z, r = 0, p = pieceOf(x, z)) => r + ((typeof p === "string" ? piece(p) : p)?.r || 0),
  OLD = (x, z) => {
    let p = PIECES.find((p) => Math.abs(x - p.X) <= p.w / 2 && Math.abs(z - p.Z) <= p.d / 2);
    if (!p) return [1e4, 1e4, null];
    let [a, b] = turnBy((4 - p.q) % 4, x - p.X, z - p.Z);
    return [p.cx + a, p.cz + b, p];
  },
  inPiece = (id, x = S.x, z = S.z) => OLD(x, z)[2]?.id === id;

// cuts a mesh at the edge of a piece (all of it is triangles): what is outside is gone
function cutMesh(m, p) {
  let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry,
    names = Object.keys(g.attributes),
    w = new THREE.Vector3(),
    size = names.map((n) => g.attributes[n].itemSize),
    out = names.map(() => []),
    edges = [(q) => q.x - p.x0, (q) => p.x1 - q.x, (q) => q.z - p.z0, (q) => p.z1 - q.z];
  let tri = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], side = new Float64Array(12);
  for (let i = 0; i < g.attributes.position.count; i += 3) {
    // most triangles lie whole inside or whole outside: nothing to cut
    for (let k = 0; k < 3; k++) { let q = tri[k].fromBufferAttribute(g.attributes.position, i + k).applyMatrix4(m.matrixWorld); for (let e = 0; e < 4; e++) side[e * 3 + k] = edges[e](q); }
    let inside = true, outside = false;
    for (let e = 0; e < 12; e += 3) { if (!(side[e] >= 0 && side[e + 1] >= 0 && side[e + 2] >= 0)) inside = false; if (side[e] < 0 && side[e + 1] < 0 && side[e + 2] < 0) outside = true; }
    if (outside) continue;
    if (inside) { for (let j = 0; j < names.length; j++) for (let k = 0; k < 3; k++) for (let c = 0; c < size[j]; c++) out[j].push(g.attributes[names[j]].getComponent(i + k, c)); continue; }
    let poly = [0, 1, 2].map((k) => {
      let q = { a: names.map((n, j) => Array.from({ length: size[j] }, (_, c) => g.attributes[n].getComponent(i + k, c))) };
      w.fromBufferAttribute(g.attributes.position, i + k).applyMatrix4(m.matrixWorld);
      return ((q.x = w.x), (q.z = w.z), q);
    });
    for (let e of edges) {
      let next = [];
      poly.forEach((a, k) => {
        let b = poly[(k + 1) % poly.length], da = e(a), db = e(b);
        if (da >= 0) next.push(a);
        if (da * db < 0) {
          let t = da / (da - db), mix = (u, v) => u + (v - u) * t;
          next.push({ x: mix(a.x, b.x), z: mix(a.z, b.z), a: a.a.map((l, j) => l.map((v, c) => (names[j] === "kind" ? v : mix(v, b.a[j][c])))) });
        }
      });
      poly = next;
      if (poly.length < 3) break;
    }
    for (let k = 2; k < poly.length; k++) for (let q of [poly[0], poly[k - 1], poly[k]]) q.a.forEach((l, j) => out[j].push(...l));
  }
  if (!out[0].length) return null;
  let n = new THREE.BufferGeometry();
  names.forEach((name, j) => n.setAttribute(name, new THREE.Float32BufferAttribute(out[j], size[j])));
  let c = new THREE.Mesh(n, m.material);
  return ((c.castShadow = m.castShadow), (c.receiveShadow = m.receiveShadow), m.matrixWorld.decompose(c.position, c.quaternion, c.scale), (c.visible = m.visible), c);
}

// takes many things out at once: one by one, each of them is searched for among thousands
function takeAway(list) {
  let gone = new Set(list);
  for (let p of new Set(list.map((o) => o.parent))) {
    if (!p) continue;
    let c = p.children, n = 0;
    for (let o of c) gone.has(o) ? (o.parent = null) : (c[n++] = o);
    c.length = n;
  }
}
// carries everything that was built to its new spot. Lists of walls and lights go with it
function moveTown() {
  let box = new THREE.Box3(),
    b = new THREE.Box3(),
    turn = new THREE.Quaternion(),
    up = v3(0, 1, 0),
    move = (o, p) => {
      let [x, z] = T(o.position.x, o.position.z, p);
      (o.position.set(x, o.position.y, z), o.quaternion.premultiply(turn.setFromAxisAngle(up, p.r)), (o.settled = 1));
    },
    pieces = (q, o) => PIECES.filter((p) => belongs(o, p) && q.min.x < p.x1 - 0.02 && q.max.x > p.x0 + 0.02 && q.min.z < p.z1 - 0.02 && q.max.z > p.z0 + 0.02),
    inside = (q, p, e = 0.35) => q.min.x > p.x0 - e && q.max.x < p.x1 + e && q.min.z > p.z0 - e && q.max.z < p.z1 + e,
    copies = (o, all) => {
      if (!o.free) for (let p of all.slice(1)) { let n = o.clone(); (move(n, p), fresh.push(n)); }
      move(o, all[0]);
    },
    gone = [], fresh = [];
  scene.updateMatrixWorld(!0);
  let put = (o) => {
    if (o.isLight || o.settled) return;
    box.setFromObject(o);
    if (box.isEmpty() || box.min.z > SU.from - 6 || inRooms(box.min.x, box.min.z)) return;
    let c = box.getCenter(v3()),
      list = pieces(box, o),
      homes = list.filter((p) => inside(box, p));
    // a wall, sign or window right on the line between two places goes with the house it hangs on
    if (!o.free) {
      let near = PIECES.filter((p) => belongs(o, p) && inside(box, p));
      if (near.length > 1 || (near.length && !list.length)) {
        let held = near.filter((p) => SOLIDS.some((s) => {
          let x0 = Math.max(s[0], p.x0), x1 = Math.min(s[1], p.x1), z0 = Math.max(s[4], p.z0), z1 = Math.min(s[5], p.z1);
          return x1 - x0 > 0.3 && z1 - z0 > 0.3 && s[3] > box.min.y && box.min.x < x1 + 0.4 && box.max.x > x0 - 0.4 && box.min.z < z1 + 0.4 && box.max.z > z0 - 0.4;
        }));
        if (held.length) return copies(o, held);
      }
    }
    // where two places were cut out of the same ground, both get the thing
    if (homes.length) return copies(o, homes);
    // hedges and walls right on the rim of a place, up to a metre outside, still belong to it, unless a street begins there
    if (!o.free && !list.length) {
      let p = PIECES.find((p) => belongs(o, p) && c.x > p.x0 - 1.1 && c.x < p.x1 + 1.1 && c.z > p.z0 - 1.1 && c.z < p.z1 + 1.1);
      if (!p) return gone.push(o);
      let q = { ...p, x0: p.x0 - (c.x < p.x0 ? 1.3 : 0), x1: p.x1 + (c.x > p.x1 ? 1.3 : 0), z0: p.z0 - (c.z < p.z0 ? 1.3 : 0), z1: p.z1 + (c.z > p.z1 ? 1.3 : 0) },
        [x, z] = T(c.x, c.z, p);
      // the front of a house stands right on the line
      let front = c.x > p.x0 - 0.45 && c.x < p.x1 + 0.45 && c.z > p.z0 - 0.45 && c.z < p.z1 + 0.45;
      if (!front && CITYPLAN.ways.some((w) => x > w[0] && x < w[1] && z > w[2] && z < w[3])) return gone.push(o);
      if (inside(box, q, 0.1)) return move(o, p);
      gone.push(o);
      if (o.isMesh) { let n = cutMesh(o, q); n && (move(n, p), fresh.push(n)); }
      return;
    }
    // small things go where their middle is; a thing that moves by itself (free) is never cut
    let size = box.getSize(v3());
    if (o.free || (o.isMesh && Math.max(size.x, size.z) < 3.2)) {
      let all = PIECES.filter((p) => belongs(o, p) && c.x >= p.x0 && c.x <= p.x1 && c.z >= p.z0 && c.z <= p.z1);
      return all.length ? copies(o, all) : o.free ? 0 : gone.push(o);
    }
    if (!list.length) return gone.push(o);
    if (!o.isMesh) {
      for (let k of [...o.children]) (scene.attach(k), (k.only = o.only), k.updateMatrixWorld(!0), put(k));
      return o.children.length || gone.push(o);
    }
    gone.push(o);
    for (let p of list) { let n = cutMesh(o, p); n && (move(n, p), fresh.push(n)); }
  };
  [...scene.children].forEach(put);
  takeAway(gone);
  fresh.forEach((o) => scene.add(o));
  // walls. at: where x0 x1 z0 z1 stand in each entry
  let rects = (list, [a, c, d, e], far = (s) => s[d] > SU.from - 6 || inRooms(s[a], s[d])) => {
    let all = [...list];
    list.length = 0;
    for (let s of all) {
      if (far(s)) { list.push(s); continue; }
      let ps = PIECES.filter((p) => belongs(s, p) && s[a] < p.x1 - 0.02 && s[c] > p.x0 + 0.02 && s[d] < p.z1 - 0.02 && s[e] > p.z0 + 0.02);
      ps.forEach((p, k) => {
        let n = k ? s.slice() : s,
          v = s.was || (s.was = [s[a], s[c], s[d], s[e]]),
          [x, z] = T(Math.max(v[0], p.x0), Math.max(v[2], p.z0), p),
          [X, Z] = T(Math.min(v[1], p.x1), Math.min(v[3], p.z1), p);
        if (k && TREES.has(s)) return;
        ((n[a] = Math.min(x, X)), (n[c] = Math.max(x, X)), (n[d] = Math.min(z, Z)), (n[e] = Math.max(z, Z)), p.q & 1 && list === ROOFS && (n[6] = n[6] ? 0 : 1), list.push(n));
        // a house that stood across the line is open there now: 40 closes it with a wall
        if (list === SOLIDS && n[2] < 0.5 && n[3] - n[2] > 2.4 && !TREES.has(s)) {
          let cut = [[v[0] < p.x0 - 0.05, -1, 0], [v[1] > p.x1 + 0.05, 1, 0], [v[2] < p.z0 - 0.05, 0, -1], [v[3] > p.z1 + 0.05, 0, 1]];
          for (let [is, i, j] of cut) if (is) { let [I, J] = turnBy(p.q, i, j); OPENED.push([I > 0.5 ? "e" : I < -0.5 ? "w" : J > 0 ? "s" : "n", n[0], n[1], n[4], n[5], n[2], n[3], p.id]); }
        }
      });
    }
  };
  (rects(SOLIDS, [0, 1, 4, 5]), rects(ROOFS, [0, 1, 2, 3]), rects(OPEN, [0, 1, 2, 3]), rects(BLOCKS, [0, 1, 2, 3]), rects(ROADS, [0, 1, 2, 3]));
  let points = (list, a, c) => {
    let all = [...list];
    list.length = 0;
    for (let s of all) {
      if (s[c] >= SU.from - 6 || inRooms(s[a], s[c])) { list.push(s); continue; }
      let [x, z] = [s[a], s[c]];
      PIECES.filter((p) => belongs(s, p) && x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1).forEach((p, k) => { let n = k ? s.slice() : s; ([n[a], n[c]] = T(x, z, p)), list.push(n); });
    }
  };
  (points(POSTS, 0, 1), points(LAMPLIGHT, 0, 2));
  // the plain sides, each in every piece that its house stands in
  PLAIN.splice(0, 1e4, ...PLAIN.flatMap((s) => {
    let [way, x0, x1, z0, z1, ...more] = s, [i, j] = { e: [1, 0], w: [-1, 0], s: [0, 1], n: [0, -1] }[way];
    return PIECES.filter((p) => belongs(s, p) && x0 < p.x1 - 0.3 && x1 > p.x0 + 0.3 && z0 < p.z1 - 0.3 && z1 > p.z0 + 0.3 && (i ? (i > 0 ? x1 < p.x1 + 0.1 : x0 > p.x0 - 0.1) : j > 0 ? z1 < p.z1 + 0.1 : z0 > p.z0 - 0.1)).map((p) => {
      let [a, b] = T(Math.max(x0, p.x0), Math.max(z0, p.z0), p), [c, d] = T(Math.min(x1, p.x1), Math.min(z1, p.z1), p), [I, J] = turnBy(p.q, i, j);
      return [I > 0.5 ? "e" : I < -0.5 ? "w" : J > 0 ? "s" : "n", Math.min(a, c), Math.max(a, c), Math.min(b, d), Math.max(b, d), ...more];
    });
  }));
  moveTables();
  scene.updateMatrixWorld(!0);
}

// The town as small cubes of 25 cm, made once from everything that is drawn. The camera feels its way through it,
// so it knows when a wall, a roof or an eave is between Lin and the lens (`stepPeek`).
var AIRMAP = {
    c: 0.25,
    x: -160,
    z: -70,
    nx: 1040,
    ny: 64,
    nz: 1700, // up to 355, behind the last houses of Suzhou
    bits: null,
    // posts, pillars, signs and trees: no obstacle for the camera while walking, but they must not hide who you talk to
    slim: null,
    // what is thin (posts, railings, branches, lanterns) is no obstacle, it is only not drawn right in front of the lens; crowns of trees go away as a whole
    fill(meshes) {
      let { c, x: X, z: Z, nx, ny, nz } = this,
        walls = (this.bits = new Uint32Array(Math.ceil((nx * ny * nz) / 32))),
        slim = (this.slim = new Uint32Array(walls.length)),
        [a, b, d] = [v3(), v3(), v3()],
        box = new THREE.Box3();
      for (let m of meshes) {
        m.geometry.boundingBox || m.geometry.computeBoundingBox();
        let size = m.geometry.boundingBox.getSize(d).multiply(m.scale).toArray().map(Math.abs).sort((p, q) => q - p);
        let bits = (m.thin = size[1] < 1.1) || m.material.defines?.TREE !== void 0 ? slim : walls;
        box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
        if (box.min.x > 90 || box.max.y < 0.35) continue;
        let P = m.geometry.attributes.position,
          I = m.geometry.index,
          n = I ? I.count : P.count;
        for (let k = 0; k < n; k += 3) {
          [a, b, d].forEach((q, j) => q.fromBufferAttribute(P, I ? I.getX(k + j) : k + j).applyMatrix4(m.matrixWorld));
          if (Math.max(a.y, b.y, d.y) < 0.35) continue;
          // the roof of a tower counts as the top layer, so its inside is known to be inside
          if (Math.min(a.y, b.y, d.y) > ny * c) {
            if (Math.max(a.y, b.y, d.y) - Math.min(a.y, b.y, d.y) > 2) continue;
            [a, b, d].forEach((q) => (q.y = (ny - 0.5) * c));
          }
          // points all over the triangle, never further apart than a cube
          let u = Math.max(1, Math.ceil(Math.max(a.distanceTo(b), d.distanceTo(b)) / 0.2)),
            w = Math.max(1, Math.ceil(Math.max(a.distanceTo(d), d.distanceTo(b)) / 0.2));
          u = w = Math.max(u, w);
          for (let i = 0; i <= u; i++) {
            let s = i / u,
              x0 = a.x + (b.x - a.x) * s, y0 = a.y + (b.y - a.y) * s, z0 = a.z + (b.z - a.z) * s,
              ex = (d.x - a.x) / w, ey = (d.y - a.y) / w, ez = (d.z - a.z) / w;
            if (Math.min(y0, y0 + ey * (w - i)) > ny * c) continue; // towers: only the lowest 16 m matter
            for (let j = 0; j <= w - i; j++) {
              let y = Math.floor((y0 + ey * j) / c);
              if (y < 1 || y >= ny) continue;
              let x = Math.floor((x0 + ex * j - X) / c),
                z = Math.floor((z0 + ez * j - Z) / c);
              if (x < 0 || z < 0 || x >= nx || z >= nz) continue;
              let q = (z * nx + x) * ny + y;
              bits[q >>> 5] |= 1 << (q & 31);
            }
          }
        }
      }
    },
    full(x, y, z, bits = this.bits) {
      let { c, nx, ny, nz } = this,
        i = Math.floor((x - this.x) / c),
        j = Math.floor(y / c),
        k = Math.floor((z - this.z) / c);
      if (i < 0 || j < 1 || k < 0 || i >= nx || j >= ny || k >= nz) return !1;
      let q = (k * nx + i) * ny + j;
      return !!((bits[q >>> 5] >>> (q & 31)) & 1);
    },
  },
  // how far the camera can go from the player before it touches something: a bundle of lines that opens up towards the lens
  freeWay = (from, yaw, el, far, wide = 0.24) => {
    let dx = Math.sin(yaw) * Math.cos(el),
      dy = Math.sin(el),
      dz = Math.cos(yaw) * Math.cos(el),
      rx = Math.cos(yaw),
      rz = -Math.sin(yaw),
      ux = -Math.sin(yaw) * dy,
      uy = Math.cos(el),
      uz = -Math.cos(yaw) * dy;
    for (let t = 0.2; t < far + 0.3; t += 0.1) {
      let w = Math.min(wide, t * 0.16);
      for (let [p, q] of [[0, 0], [w, 0], [-w, 0], [0, w], [0, -w]])
        if (AIRMAP.full(from.x + dx * t + rx * p + ux * q, from.y + dy * t + uy * q, from.z + dz * t + rz * p + uz * q)) return Math.max(0.25, t - 0.3);
    }
    return far;
  },
  // how much of somebody at x, z is hidden from a camera there: 0 = nothing, 1 = everything. The face counts most
  hiddenFrom = (cx, cy, cz, x, y, z) => {
    let l = Math.hypot(cx - x, cz - z),
      sx = (cz - z) / l,
      sz = -(cx - x) / l,
      bad = 0,
      all = 0;
    for (let [h, weight] of [[1.3, 3], [1, 2], [0.6, 1]])
      for (let side of [-0.24, 0, 0.24]) {
        let ax = x + sx * side, ay = y + h, az = z + sz * side;
        all += weight;
        // not the last bit in front of the body: a counter or wall right next to somebody hides nothing
        for (let t = 0; t < 1 - 0.35 / l; t += 0.04) {
          let q = [cx + (ax - cx) * t, cy + (ay - cy) * t, cz + (az - cz) * t];
          if (AIRMAP.full(...q) || AIRMAP.full(...q, AIRMAP.slim)) { bad += weight; break; }
        }
      }
    return bad / all;
  },
  // from which side to look at somebody in a talk: as near to `r` (where the player stands) as possible, with nothing in between
  talkSide = (x, y, z, r) => {
    let best = { cost: 1 / 0, a: r, d: 2.05 };
    for (let d of [2.05, 1.7])
      for (let k = 0; k <= 9; k++)
        for (let h of k ? [k * 0.35, -k * 0.35] : [0]) {
          let a = r + h, cx = x + Math.sin(a) * d, cz = z + Math.cos(a) * d,
            cost = hiddenFrom(cx, y + 1.42, cz, x, y, z) * 10 + (air(cx, y + 1.44, cz) ? 0 : 20) + (BIKES.some((b) => b !== S.bike && Math.hypot(b.x - cx, b.z - cz) < 0.95) ? 12 : 0) + Math.abs(h) * 0.25 + (d < 2 ? 0.4 : 0);
          cost < best.cost - 1e-6 && (best = { cost, a, d });
        }
    return best;
  },
  // Narrow places: the lens never stands further away or steeper than there is room for, however far the player has zoomed out
  // (ilkem, 30 December 2026: too many walls between him and the camera in the bazaar). Coming out, his own view is back.
  // [furthest, flattest, steepest]
  narrow = () =>
    S.home || S.boat ? null
    : S.up === 3 ? [5.4, 0.46, 0.9]
    : S.up ? [3.7, 0.08, 0.24]
    : null,
  ROOM = { far: 1, el: 0 },
  camEl = () => S.el + ROOM.el,
  stepNarrow = (full, dt) => {
    let q = narrow(),
      e = 1 - Math.exp(-dt * 4);
    ((ROOM.far += ((q ? Math.min(1, q[0] / full) : 1) - ROOM.far) * e), (ROOM.el += ((q ? clamp(S.el, q[1], q[2]) - S.el : 0) - ROOM.el) * e));
    Math.abs(ROOM.far - 1) < 1e-3 && !q && ((ROOM.far = 1), Math.abs(ROOM.el) < 1e-3 && (ROOM.el = 0));
  },
  ARM = { x: 0, z: 0, up: 0, v: 0, wait: 0, near: 0, far: 0, from: null },
  // may the lens be here: not in a wall, and not under a roof
  lensOk = (x, y, z, roof, r = 0.22) => {
    for (let [a, b, c] of [[0, 0, 0], [r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, r], [0, 0, -r]]) if (AIRMAP.full(x + a, y + b, z + c)) return !1;
    if (roof) for (let h = y; h < AIRMAP.ny * AIRMAP.c; h += AIRMAP.c) if (AIRMAP.full(x, h, z)) return !1;
    return !0;
  },
  // may the lens stand here: in the open. An awning or the edge of a roof close above it is no house
  outside = (x, y, z) => lensOk(x, y, z, !1, 0.12) && (S.up || lensOk(x, y, z, !0, 0.12) || AIRMAP.full(x, y + 0.9, z) || AIRMAP.full(x, y + 0.5, z)),
  // is a building between Lin, standing at x, z, and a lens there? Only when most of him is gone
  behind = (x, y, z, lx, ly, lz) => {
    let l = Math.hypot(lx - x, ly - y - 1, lz - z),
      n = 0;
    for (let h of [1.4, 0.9, 0.4])
      for (let t = 0.5; t < l; t += 0.12) {
        let q = t / l;
        if (AIRMAP.full(x + (lx - x) * q, y + h + (ly - y - h) * q, z + (lz - z) * q)) { n++; break; }
      }
    return n > 1;
  },
  // how far back the lens can be on that side with Lin still in sight. `ahead` looks a little further along his way
  sightRoom = (yaw, far, ahead = 0) => {
    let f = ARM.from,
      mx = (S.mx || 0) * ahead,
      mz = (S.mz || 0) * ahead,
      y = deck(S.x, S.z) + (S.lie || 0),
      dx = Math.sin(yaw) * Math.cos(camEl()),
      dy = Math.sin(camEl()),
      dz = Math.cos(yaw) * Math.cos(camEl());
    for (let d = far; d > 0.9; d -= 0.3) {
      let q = [f.x + mx + dx * d, f.y + dy * d, f.z + mz + dz * d];
      if (outside(...q) && !behind(S.x + mx, y, S.z + mz, ...q)) return d;
    }
    return 0.8;
  },
  // after the river tunnel he stands somewhere else: a fresh start
  fromTunnel = () => (ARM.from = null),
  // The camera never dodges (ilkem, 30 December 2026: "the angle should almost remain the same and visibility is the most
  // important"). Height and distance are the player's, no wall changes them. What stands between Lin and the lens is
  // not drawn around him instead, see `stepPeek`.
  steady = (from, yaw, el, far, dt) => {
    // pinched close it looks over the head
    dt && (ARM.up += (0.72 * clamp((2.5 - 3.4 * S.zoom) / 1.3, 0, 1) - ARM.up) * (1 - Math.exp(-dt * 3)));
    from.y += ARM.up;
    ((ARM.from = { x: from.x, y: from.y, z: from.z }), (ARM.far = far), (S.d = far));
    return el;
  },
  // Halls to walk through, in the world: the camera keeps its side in there, however he turns
  HALLS = [],
  inHall = () => HALLS.some((h) => S.x > h[0] && S.x < h[1] && S.z > h[2] && S.z < h[3]),
  // Behind the back again, in a wide calm arc, but only when he really goes another way: small turns move nothing
  swing = (off, dt) => {
    let a = Math.abs(off);
    if (!S.go || inHall()) ((ARM.turn = 0), (ARM.off = 0));
    else if (ARM.turn) a < 0.1 && ((ARM.turn = 0), (ARM.off = 0));
    else (ARM.off = a > 0.55 ? (ARM.off || 0) + dt : 0) > 0.25 && (ARM.turn = 1);
    let most = S.v > 6 ? 2.2 : 1.3,
      want = ARM.turn ? clamp(off * 2, -most, most) * Math.min(1, 0.35 + S.v / 3) : 0;
    S.turn = (S.turn || 0) + (want - (S.turn || 0)) * (1 - Math.exp(-dt * 5));
    return S.turn * dt;
  },
  // The window: x, y, z of Lin's middle, how far it is open (0 to 1); and how near to him things stay whole
  PEEK = { value: new THREE.Vector4() },
  PEEKNEAR = { value: 0.25 },
  stepPeek = (on, dt) => {
    let v = PEEK.value,
      c = cam.position,
      y = deck(S.x, S.z) + (S.lie || 0),
      l = Math.hypot(c.x - S.x, c.y - y - 1, c.z - S.z),
      [sx, sz] = [((c.z - S.z) / l) * 0.22, (-(c.x - S.x) / l) * 0.22],
      shut =
        on &&
        // the beam of a door close over his head counts too: it hides where he is going
        [2.2, 1.4, 0.8].some((h) =>
          [-1, 0, 1].some((k) => {
            let [x, z] = [S.x + sx * k, S.z + sz * k];
            for (let t = PEEKNEAR.value + 0.05; t < l; t += 0.12) {
              let q = t / l,
                at = [x + (c.x - x) * q, y + h + (c.y - y - h) * q, z + (c.z - z) * q];
              if (AIRMAP.full(...at) || AIRMAP.full(...at, AIRMAP.slim)) return !0;
            }
          }),
        );
    // it opens at once and closes a little later, so a row of posts does not make it flicker
    ARM.peek = shut ? 0.35 : (ARM.peek || 0) - dt;
    v.set(S.x, y + 0.9, S.z, on ? clamp(v.w + (ARM.peek > 0 ? dt * 7 : -dt * 4), 0, 1) : 0);
    PEEKNEAR.value = S.bike ? 1.1 : 0.25;
  };

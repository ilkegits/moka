// The town as small cubes of 25 cm, made once from everything that is drawn. The camera feels its way through it,
// so it stops in front of a wall, a roof or an eave, and nothing of a building ever has to be cut away.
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
    : S.x > -98 && S.x < -55 && S.z > 13.5 && S.z < 22.3 ? [5.1, 0.2, 0.42]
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
  // with a shoulder against a wall the camera looks at a point a little away from that wall, otherwise it starts inside it
  offWall = (from, dt) => {
    let x = 0,
      z = 0;
    for (let k = 0; k < 8; k++) {
      let a = (k * Math.PI) / 4,
        s = Math.sin(a),
        c = Math.cos(a);
      for (let q of [0.25, 0.5]) if (AIRMAP.full(from.x + s * q, from.y, from.z + c * q)) { ((x -= s * (0.75 - q)), (z -= c * (0.75 - q))); break; }
    }
    let l = Math.hypot(x, z),
      far = Math.min(0.4, l * 0.5),
      e = 1 - Math.exp(-dt * 5);
    ((ARM.x += ((l ? (x / l) * far : 0) - ARM.x) * e), (ARM.z += ((l ? (z / l) * far : 0) - ARM.z) * e));
    // pinched close it looks over the head; only the pinch decides this, never a wall
    ARM.up += (0.72 * clamp((2.5 - 3.4 * S.zoom) / 1.3, 0, 1) - ARM.up) * (1 - Math.exp(-dt * 3));
    ((from.x += ARM.x), (from.z += ARM.z), (from.y += ARM.up));
  },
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
  // the nearest side, seen from `yaw`, with a free view of Lin. A bit less room is fine if it saves a long turn
  freeSide = (yaw, far, most, ahead) => {
    let best = null;
    for (let k = 0; k * 0.14 <= most; k++)
      for (let a of k ? [k * 0.14, -k * 0.14] : [0]) {
        let r = sightRoom(yaw + a, far);
        ahead && r > far * 0.6 && (r = Math.min(r, sightRoom(yaw + a, far, ahead), sightRoom(yaw + a, far, ahead * 2)));
        let cost = Math.abs(a) + (1 - r / far) * 6;
        (!best || cost < best.cost - 0.01) && (best = { a, r, cost });
      }
    return best;
  },
  // Lin stands still and a house has been in between for a moment: the camera walks round him, sideways only, to the
  // nearest side with a free view, and stays there. With a free view it never moves by itself.
  unblock = (dt) => {
    let f = ARM.from,
      want = 0;
    if (f && S.mode === "third" && !S.home && !S.into && !S.cab && !S.boat) {
      if (ARM.side == null && ARM.hid > 0.35) {
        let q = freeSide(S.yaw, ARM.far, PI, 0);
        // not worth it where every side is as narrow as this one; asks again after a second
        q.a && q.r > sightRoom(S.yaw, ARM.far) + ARM.far * 0.12 ? (ARM.side = S.yaw + q.a) : (ARM.hid = -0.65);
      }
      if (ARM.side != null) {
        let off = ARM.side - S.yaw;
        Math.abs(off) < 0.02 ? (ARM.side = null) : (want = clamp(off * 2.6, -2.2, 2.2));
      }
    }
    S.turn = (S.turn || 0) + (want - (S.turn || 0)) * (1 - Math.exp(-dt * (want ? 6 : 12)));
    return S.turn * dt;
  },
  // after the river tunnel he stands somewhere else: a fresh start
  fromTunnel = () => (ARM.from = null),
  // The height is the player's and nothing else ever changes it. When a house comes in between, the camera first goes
  // round it sideways (`swing`, `unblock`). What is left after that, or a lens that would end up inside a building,
  // brings it closer along the same line, and it goes back once there has been room for a moment.
  steady = (from, yaw, el, far, dt) => {
    if (!dt) return el;
    let dx = Math.sin(yaw) * Math.cos(el),
      dy = Math.sin(el),
      dz = Math.cos(yaw) * Math.cos(el),
      at = (p, d, r, roof) => lensOk(p.x + dx * d, p.y + dy * d, p.z + dz * d, roof, r),
      // the furthest the lens can stand in the open
      open = (p) => {
        for (let d = far; d > 1.2; d -= 0.2) if (outside(p.x + dx * d, p.y + dy * d, p.z + dz * d)) return d;
        return freeWay(p, yaw, el, far);
      },
      was = ARM.from;
    if (!was || Math.hypot(was.x - from.x, was.z - from.z) > 3) {
      // somewhere else in town
      Object.assign(ARM, { x: 0, z: 0, up: 0, v: 0, wait: 0, hid: 0, shut: 0, side: null });
      offWall(from, dt);
      S.d = ARM.near = open(from);
    } else {
      // the player pinches: that works at once
      far !== ARM.far && ((S.d *= far / ARM.far), (ARM.near *= far / ARM.far));
      offWall(from, dt);
    }
    ((ARM.from = { x: from.x, y: from.y, z: from.z }), (ARM.far = far));
    let goal = open(from),
      // measured at the full distance, so that coming closer does not count as "free again"
      shut = behind(S.x, deck(S.x, S.z) + (S.lie || 0), S.z, from.x + dx * goal, from.y + dy * goal, from.z + dz * goal);
    ((ARM.hid = shut ? (ARM.hid || 0) + dt : 0), (ARM.shut = shut ? (ARM.shut || 0) + dt : 0));
    // half a second is for the turn; a house that only passes by moves nothing
    ARM.shut > (S.go ? 1.6 : 0.5) && ARM.side == null && (goal = Math.min(goal, sightRoom(yaw, far)));
    // small differences are not worth a move, and it only goes back when the room has lasted
    goal < ARM.near - 0.1 ? (ARM.low = (ARM.low || 0) + dt) > 0.7 && ((ARM.near = goal), (ARM.wait = 1.2)) : (ARM.low = 0), goal < ARM.near - 0.1 ? 0 : goal > ARM.near + 0.4 || goal >= far ? (ARM.wait -= dt) <= 0 && (ARM.near = goal) : (ARM.wait = 1.2);
    let w = ARM.near < S.d ? 2.5 : 1.4,
      v = clamp(ARM.v, -far * 1.2, far * 0.3),
      a = (Math.min(ARM.near, far) - S.d) * w * w - 2 * w * v;
    v += a * dt;
    S.d = clamp(S.d + v * dt, 0.25, far);
    ARM.v = v;
    // never inside a wall: out of it quickly, but not in one jump
    if (!at(from, S.d, 0.08, !1)) {
      let least = Math.max(0.3, S.d - 7 * dt); while (S.d > least && !at(from, S.d, 0.08, !1)) S.d -= 0.05;
      ARM.v = 0;
    }
    return el;
  },
  // Behind the back again, in a wide calm arc. Where a house stands there or hides him, it settles beside it.
  swing = (off, dt) => {
    let f = ARM.from, aim = off;
    ARM.side = null;
    if (f && S.go) {
      // looked up eight times a second, that is enough
      if ((ARM.ask = (ARM.ask || 0) - dt) <= 0) {
        ARM.ask = 0.12;
        let was = ARM.by || 0, q = freeSide(S.yaw + off, ARM.far, 0.85, 0.5);
        // stays on the side it is on while that is about as good
        ARM.by = was && sightRoom(S.yaw + off + was, ARM.far) > q.r - 0.4 && sightRoom(S.yaw + off + was, ARM.far, 0.5) > q.r - 0.4 && Math.abs(was) < Math.abs(q.a) + 0.3 && q.a ? was : q.a;
      }
      aim = off + ARM.by;
    }
    let most = S.v > 6 ? 2.2 : 1.6,
      want = clamp(aim * 2.4, -most, most) * Math.min(1, 0.35 + S.v / 3);
    S.turn = (S.turn || 0) + (want - (S.turn || 0)) * (1 - Math.exp(-dt * 5));
    return S.turn * dt;
  };

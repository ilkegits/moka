// The town as small cubes of 25 cm, made once from everything that is drawn. The camera feels its way through it,
// so it stops in front of a wall, a roof or an eave, and nothing of a building ever has to be cut away.
var AIRMAP = {
    c: 0.25,
    x: -160,
    z: -70,
    nx: 1040,
    ny: 64,
    nz: 1000, // up to 180, behind South street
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
  // after the river tunnel he stands somewhere else: a fresh start
  fromTunnel = () => (ARM.from = null),
  // The camera keeps still. Its height and angle are the player's and nothing else ever changes them. A house that
  // comes in between moves nothing: Lin shows through it (SHAPE). Only a lens that would end up inside a building
  // or under a roof comes closer, slowly, and goes back once there has been room for a moment.
  steady = (from, yaw, el, far, dt) => {
    if (!dt) return el;
    let dx = Math.sin(yaw) * Math.cos(el),
      dy = Math.sin(el),
      dz = Math.cos(yaw) * Math.cos(el),
      at = (p, d, r, roof) => lensOk(p.x + dx * d, p.y + dy * d, p.z + dz * d, roof, r),
      // the furthest the lens can stand in the open. An awning or the edge of a roof close above it is no house
      open = (p) => {
        for (let d = far; d > 1.2; d -= 0.2) if ((at(p, d, 0.12, !1) && (at(p, d, 0.12, !0) || AIRMAP.full(p.x + dx * d, p.y + dy * d + 0.9, p.z + dz * d) || AIRMAP.full(p.x + dx * d, p.y + dy * d + 0.5, p.z + dz * d)))) return d;
        return freeWay(p, yaw, el, far);
      },
      was = ARM.from;
    if (!was || Math.hypot(was.x - from.x, was.z - from.z) > 3) {
      // somewhere else in town
      Object.assign(ARM, { x: 0, z: 0, up: 0, v: 0, wait: 0 });
      offWall(from, dt);
      S.d = ARM.near = open(from);
    } else {
      // the player pinches: that works at once
      far !== ARM.far && ((S.d *= far / ARM.far), (ARM.near *= far / ARM.far));
      offWall(from, dt);
    }
    ((ARM.from = { x: from.x, y: from.y, z: from.z }), (ARM.far = far));
    let goal = open(from),
      // half a second ahead, so that it starts to come closer early and not all at once
      next = S.go ? { x: from.x + (S.mx || 0) * 0.5, y: from.y, z: from.z + (S.mz || 0) * 0.5 } : null;
    0 && next && !AIRMAP.full(next.x, next.y, next.z) && (goal = Math.min(goal, open(next)));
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
  // Behind the back again, in a wide calm arc. Where a house stands on that spot, it settles a little beside it.
  swing = (off, dt) => {
    let f = ARM.from, aim = off;
    if (f && S.go) {
      let c = Math.cos(S.el) * ARM.far, sy = Math.sin(S.el) * ARM.far,
        open = (a) => [0, 0.5, 1].every((t) => !AIRMAP.full(f.x + (S.mx || 0) * t + Math.sin(S.yaw + a) * c, f.y + sy, f.z + (S.mz || 0) * t + Math.cos(S.yaw + a) * c)),
        k = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((q) => q * 0.14).find((q) => open(off + q));
      k !== void 0 && (aim = off + k);
    }
    let most = S.v > 6 ? 2.2 : 1.6,
      want = clamp(aim * 2.4, -most, most) * Math.min(1, 0.35 + S.v / 3);
    S.turn = (S.turn || 0) + (want - (S.turn || 0)) * (1 - Math.exp(-dt * 5));
    return S.turn * dt;
  };

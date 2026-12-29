// The town as small cubes of 25 cm, made once from everything that is drawn. The camera feels its way through it,
// so it stops in front of a wall, a roof or an eave, and nothing of a building ever has to be cut away.
var AIRMAP = {
    c: 0.25,
    x: -160,
    z: -70,
    nx: 1040,
    ny: 64,
    nz: 920,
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
        if (box.min.x > 90 || box.max.y < 0.35 || box.min.y > ny * c) continue;
        let P = m.geometry.attributes.position,
          I = m.geometry.index,
          n = I ? I.count : P.count;
        for (let k = 0; k < n; k += 3) {
          [a, b, d].forEach((q, j) => q.fromBufferAttribute(P, I ? I.getX(k + j) : k + j).applyMatrix4(m.matrixWorld));
          if (Math.max(a.y, b.y, d.y) < 0.35 || Math.min(a.y, b.y, d.y) > ny * c) continue;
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
  freeWay = (from, yaw, el, far) => {
    let dx = Math.sin(yaw) * Math.cos(el),
      dy = Math.sin(el),
      dz = Math.cos(yaw) * Math.cos(el),
      rx = Math.cos(yaw),
      rz = -Math.sin(yaw),
      ux = -Math.sin(yaw) * dy,
      uy = Math.cos(el),
      uz = -Math.cos(yaw) * dy;
    for (let t = 0.2; t < far + 0.3; t += 0.1) {
      let w = Math.min(0.24, t * 0.16);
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
            cost = hiddenFrom(cx, y + 1.42, cz, x, y, z) * 10 + (air(cx, y + 1.44, cz) ? 0 : 20) + Math.abs(h) * 0.25 + (d < 2 ? 0.4 : 0);
          cost < best.cost - 1e-6 && (best = { cost, a, d });
        }
    return best;
  },
  ARM = { lift: 0, to: 0, wait: 0, hold: 0, x: 0, z: 0, up: 0 },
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
      e = 1 - Math.exp(-dt * 9);
    ((ARM.x += ((l ? (x / l) * far : 0) - ARM.x) * e), (ARM.z += ((l ? (z / l) * far : 0) - ARM.z) * e));
    // close by it looks over the head, so the street in front stays in sight
    ARM.up += (0.72 * clamp((Math.min(2.5, 3.4 * S.zoom) - S.d) / 1.3, 0, 1) - ARM.up) * (1 - Math.exp(-dt * 5));
    ((from.x += ARM.x), (from.z += ARM.z), (from.y += ARM.up));
  },
  // The camera stands where the player put it. With a wall in between it comes in front of the wall;
  // with too little room there, it also looks a bit more from above. Both go back by themselves.
  cameraArm = (from, yaw, el, far, dt) => {
    let enough = Math.min(far, 1.8),
      plain = freeWay(from, yaw, el, far);
    if (el < 0 || plain > enough + (ARM.to ? 0.3 : -0.01)) (ARM.wait -= dt) <= 0 && (ARM.to = 0);
    else if (plain < enough) {
      let best = -9;
      ARM.wait = 0.35;
      for (let k = 0; k < 9; k++) {
        let up = k * 0.12;
        if (k && el + up > 1.27) break;
        let room = Math.min(enough, freeWay(from, yaw, el + up, enough)),
          score = room - up * 0.85 - Math.max(0, el + up - 1) * 1.2 + (Math.abs(up - ARM.to) < 0.07 ? 0.12 : 0);
        score > best + 1e-3 && ((best = score), (ARM.next = up));
      }
      ARM.to = ARM.next;
    }
    ARM.lift += (ARM.to - ARM.lift) * (1 - Math.exp(-dt * 6));
    ARM.lift < 0.004 && !ARM.to && (ARM.lift = 0);
    // from above it stays close, so it does not jump up behind a roof
    return [el + ARM.lift, ARM.lift ? freeWay(from, yaw, el + ARM.lift, ARM.to ? Math.min(far, 2.4) : far) : plain];
  };

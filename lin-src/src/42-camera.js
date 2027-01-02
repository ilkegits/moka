// The town as small cubes of 25 cm, made once from everything that is drawn. The camera feels its way through it,
// so it knows when a wall, a roof or an eave is behind Lin and the lens stops in front of it (`steady`).
var AIRMAP = {
    c: 0.25,
    x: -184,
    z: -456,
    nx: 2080, // up to x 336
    ny: 64,
    nz: 3524, // up to 425, behind the last houses of Suzhou
    // kept in pages of 32 x 32 columns, made when something stands there: most of the ground has nothing on it
    page(bits, i, k) {
      return (bits[(k >> 5) * 65 + (i >> 5)] ||= new Uint32Array(2048));
    },
    word(bits, i, k, hi) {
      let p = bits[(k >> 5) * 65 + (i >> 5)];
      return p ? p[((k & 31) * 32 + (i & 31)) * 2 + hi] : 0;
    },
    // a whole house, as a box
    boxes(bits, list) {
      let { c, x: X, z: Z, nx, ny, nz } = this;
      for (let [x0, x1, z0, z1, h] of list) {
        let n = Math.min(ny, Math.ceil(h / c)), lo = n > 31 ? ~1 : ((1 << n) - 1) & ~1, hi = n > 63 ? ~0 : n > 32 ? (1 << (n - 32)) - 1 : 0;
        for (let k = Math.max(0, Math.floor((z0 - Z) / c)); k <= Math.min(nz - 1, Math.floor((z1 - Z) / c - 1e-6)); k++)
          for (let i = Math.max(0, Math.floor((x0 - X) / c)); i <= Math.min(nx - 1, Math.floor((x1 - X) / c - 1e-6)); i++) { let p = this.page(bits, i, k), q = ((k & 31) * 32 + (i & 31)) * 2; ((p[q] |= lo), (p[q + 1] |= hi)); }
      }
    },
    bits: null,
    // posts, pillars, signs and trees: no obstacle for the camera while walking, but they must not hide who you talk to
    slim: null,
    // what stands free and is small (a burner, a stone lantern, a column, a bench): it never moves the camera, it fades when it covers him
    props: [],
    // what is thin (posts, railings, branches, lanterns) is no obstacle, it is only not drawn right in front of the lens; crowns of trees go away as a whole
    fill(meshes) {
      let { c, x: X, z: Z, nx, ny, nz } = this,
        walls = (this.bits = []),
        slim = (this.slim = []),
        mid = [],
        [a, b, d] = [v3(), v3(), v3()],
        box = new THREE.Box3();
      for (let m of meshes) {
        if (m.noAir) continue;
        m.geometry.boundingBox || m.geometry.computeBoundingBox();
        let size = m.geometry.boundingBox.getSize(d).multiply(m.scale).toArray().map(Math.abs).sort((p, q) => q - p);
        let bits = (m.thin = size[1] < 1.1) || m.material.defines?.TREE !== void 0 ? slim : walls;
        let wide = bits === slim && size[1] >= 0.6 && m.material.defines?.TREE === void 0;
        box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);
        if (inRooms(box.min.x, box.min.z) || box.max.y < 0.35) continue;
        let P = m.geometry.attributes.position,
          I = m.geometry.index,
          n = I ? I.count : P.count,
          M = m.matrixWorld,
          // the page of the last point: the next one is nearly always on the same
          at = -1, pb = null, pm = null;
        for (let k = 0; k < n; k += 3) {
          a.fromBufferAttribute(P, I ? I.getX(k) : k).applyMatrix4(M);
          b.fromBufferAttribute(P, I ? I.getX(k + 1) : k + 1).applyMatrix4(M);
          d.fromBufferAttribute(P, I ? I.getX(k + 2) : k + 2).applyMatrix4(M);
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
              let q = ((z & 31) * 32 + (x & 31)) * 2 + (y >> 5);
              let g = (z >> 5) * 65 + (x >> 5);
              if (g !== at) ((at = g), (pb = this.page(bits, x, z)), (pm = wide ? this.page(mid, x, z) : null));
              pb[q] |= 1 << (y & 31);
              if (pm) pm[q] |= 1 << (y & 31);
            }
          }
        }
      }
      templeDoors(walls);
      this.props = [];
      (this.loose(walls, slim), this.loose(mid, null), this.boxes(walls, HOUSEAIR));
    },
    // finds everything small that stands free. What was in `bits` as a wall goes to `to`
    loose(bits, to) {
      let { c, nx, nz } = this,
        n = nx * nz,
        seen = new Uint8Array(n),
        used = (k) => { let i = k % nx, z = (k - i) / nx; return this.word(bits, i, z, 0) | this.word(bits, i, z, 1); },
        starts = Object.keys(bits).flatMap((g) => { let px = g % 65, pz = (g - px) / 65, l = []; for (let q = 0; q < 1024; q++) if (bits[g][2 * q] | bits[g][2 * q + 1]) l.push((pz * 32 + (q >> 5)) * nx + px * 32 + (q & 31)); return l; });
      for (let s of starts) {
        if (seen[s]) continue;
        let list = [s],
          // the great burners in the yard of Jing'an Temple are wider, and stand free all the same
          most = (inTempleYard(this.x + (s % nx) * c, this.z + Math.floor(s / nx) * c) ? 4.2 : 2.3) / c,
          [a, b, d, e] = [nx, 0, nz, 0],
          top = 0;
        seen[s] = 1;
        for (let i = 0; i < list.length; i++) {
          let k = list[i],
            x = k % nx,
            z = (k - x) / nx,
            hi = this.word(bits, x, z, 1),
            h = hi ? 63 - Math.clz32(hi) : 31 - Math.clz32(this.word(bits, x, z, 0));
          ((a = Math.min(a, x)), (b = Math.max(b, x)), (d = Math.min(d, z)), (e = Math.max(e, z)), (top = Math.max(top, h)));
          for (let q = -1; q < 2; q++)
            for (let p = -1; p < 2; p++) {
              let X = x + p,
                Z = z + q,
                w = Z * nx + X;
              if (X < 0 || Z < 0 || X >= nx || Z >= nz || seen[w] || !used(w)) continue;
              ((seen[w] = 1), list.push(w));
            }
        }
        if (b - a >= most || e - d >= most || overTempleGate(this.x + a * c, this.z + d * c)) continue;
        if (to) for (let k of list) { let i = k % nx, w = (k - i) / nx, q = ((w & 31) * 32 + (i & 31)) * 2, f = this.page(bits, i, w), t = this.page(to, i, w); for (let j of [q, q + 1]) ((t[j] |= f[j]), (f[j] = 0)); }
        let x = this.x + ((a + b + 1) / 2) * c,
          z = this.z + ((d + e + 1) / 2) * c,
          w = (Math.max(b - a, e - d) + 1) * c * 0.5,
          h = (top + 1) * c + 0.1,
          same = this.props.find((q) => Math.hypot(q.x - x, q.z - z) < 0.6);
        same ? ((same.w = Math.max(same.w, w)), (same.h = Math.max(same.h, h))) : this.props.push({ x, z, w, h, t: 0, f: 0 });
      }
    },
    full(x, y, z, bits = this.bits) {
      let { c, nx, ny, nz } = this,
        i = Math.floor((x - this.x) / c),
        j = Math.floor(y / c),
        k = Math.floor((z - this.z) / c);
      if (i < 0 || j < 1 || k < 0 || i >= nx || j >= ny || k >= nz) return !1;
      return !!((this.word(bits, i, k, j >> 5) >>> (j & 31)) & 1);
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
  // somebody else standing between a camera there and the one at x, z (ilkem, 31 December 2026: Lele speaks behind his mum)
  peopleInFront = (cx, cz, x, z) => {
    let dx = cx - x, dz = cz - z, l = dx * dx + dz * dz;
    return walkers.some((h) => {
      let px = h.x - x, pz = h.z - z, t = (px * dx + pz * dz) / l;
      return Math.hypot(px, pz) > 0.2 && t > 0.05 && t < 1.2 && Math.hypot(px - dx * t, pz - dz * t) < 0.62;
    });
  },
  // from which side to look at somebody in a talk: as near to `r` (where the player stands) as possible, with nothing in between
  talkSide = (x, y, z, r) => {
    let best = { cost: 1 / 0, a: r, d: 2.05 };
    for (let d of [2.05, 1.7])
      for (let k = 0; k <= 9; k++)
        for (let h of k ? [k * 0.35, -k * 0.35] : [0]) {
          let a = r + h, cx = x + Math.sin(a) * d, cz = z + Math.cos(a) * d,
            cost = hiddenFrom(cx, y + 1.42, cz, x, y, z) * 10 + (air(cx, y + 1.44, cz) ? 0 : 20) + (BIKES.some((b) => b !== S.bike && Math.hypot(b.x - cx, b.z - cz) < 0.95) ? 12 : 0) + (peopleInFront(cx, cz, x, z) ? 8 : 0) + Math.abs(h) * 0.25 + (d < 2 ? 0.4 : 0);
          cost < best.cost - 1e-6 && (best = { cost, a, d });
        }
    return best;
  },
  // Far view (ilkem, 1 January 2027: in a temple hall or a room he could hardly zoom out: "i want that liberty to
  // manually do it from any angle and even greater"). A pinch out where a wall or roof stops the lens: it goes on, from
  // whatever side he likes, and what stands between is taken away down to the knee, like the front of a doll's house.
  // It ends when he pinches in again as far as fits, or walks away from the place
  WIDE = { on: 0 },
  // is a wall, a roof or the room itself what keeps the lens from going further?
  stopped = () => {
    let r = RC.room;
    return r ? roomFar(r, S.yaw) < RC.far * (r.big || 1) - 0.2 || RC.far >= 8.9 : !S.home && (ROOM.far < 0.97 || (!(S.up === 1 || S.up === 2) && ARM.short));
  },
  startWide = () => {
    // from where the lens is now, so nothing jumps
    let up = RC.k > 0.5,
      over = up ? RC.y - deck(S.x, S.z) - 1.16 : 0,
      d = up ? Math.hypot(RC.d, over) : S.d,
      el = up ? Math.atan2(over, RC.d) : (ARM.el ?? camEl());
    Object.assign(WIDE, { on: 1, zoom: S.zoom, el: S.el, x: S.x, z: S.z, px: S.x, pz: S.z, home: S.home, fits: 0, near: 99 });
    Object.assign(S, { zoom: clamp(d / 3.4, 0.5, 5), el: clamp(el, 0.02, 1.4), d });
    Object.assign(RC, { room: null, k: 0, x: null, side: null });
    Object.assign(ROOM, { far: 1, el: 0 });
    ((ARM.side = null), (TC.a = null), HIDE.all());
  },
  // `pinched`: he came back in himself, so the distance stays as he left it
  endWide = (pinched) => {
    WIDE.on = 0;
    // in Jing'an Temple its own camera goes on from exactly there, and his angle for the street stays as it was
    if (pinched && templeHere()) return ((TC.a = S.el), (TC.el = null), (S.el = WIDE.el), void (TC.e = 0));
    pinched ? S.home && (S.el = WIDE.el) : ((S.zoom = WIDE.zoom), (S.el = WIDE.el));
    ((RC.far = clamp(3.4 * S.zoom, 2.4, 9)), (RC.lx = S.x), (RC.lz = S.z), (ARM.from = null));
  },
  // every pinch and turn of the wheel behind him
  zoomBy = (k) => {
    if (!WIDE.on && k > 1 && !S.boat && !S.cab && stopped()) startWide();
    if (!WIDE.on) return RC.room ? roomFingers(0, k) : void (S.zoom = clamp(S.zoom * k, 0.5, 5));
    S.zoom = clamp(S.zoom * k, 0.5, 5);
    k < 1 && 3.4 * S.zoom <= Math.max(WIDE.fits, 2.6) && endWide(1); // in a small room "what fits" is closer than anyone pinches
  },
  // what is taken away this picture
  wideCut = (dt) => {
    if (WIDE.on && (S.mode === "first" || S.boat || S.cab || S.home !== WIDE.home || Math.hypot(S.x - WIDE.x, S.z - WIDE.z) > 30 || Math.hypot(S.x - WIDE.px, S.z - WIDE.pz) > 3)) endWide(); // 3 m in one picture: he was put somewhere else
    ((WIDE.px = S.x), (WIDE.pz = S.z));
    if (!WIDE.on || S.mode !== "third") return void (CUTBY.value.x = 0);
    let floor = deck(S.x, S.z) + (S.lie || 0),
      el = S.el,
      free = S.home ? roomRay(roomOf(S.home), S.yaw) : freeWay({ x: S.x, y: floor + 1.16, z: S.z }, S.yaw, el, 18),
      near = free >= Math.min(S.d, 18) - 0.1 ? 99 : Math.max(0.6, free * Math.cos(el) - 0.1),
      roof = 1e4;
    WIDE.fits = free;
    // homes have their own cut (`draw`)
    if (S.home) return void (CUTBY.value.x = 0);
    for (let y = floor + 2; roof > 999 && y < AIRMAP.ny * AIRMAP.c; y += 0.25)
      [[0, 0], [0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].some(([a, b]) => AIRMAP.full(S.x + a, y, S.z + b)) && (roof = Math.max(floor + 2.3, y - 0.35));
    // away at once, back calmly
    WIDE.near = near < WIDE.near ? near : Math.min(near, WIDE.near > 18 ? 99 : WIDE.near + 8 * dt);
    CUTAT.value.set(S.x, S.z, Math.sin(S.yaw), Math.cos(S.yaw));
    CUTBY.value.set(Math.max(10, S.d * 0.7), floor + 0.45, WIDE.near, roof);
  },
  // Narrow places: the lens never stands further away or steeper than there is room for, however far the player has zoomed out
  // (ilkem, 30 December 2026: too many walls between him and the camera in the bazaar). Coming out, his own view is back.
  // [furthest, flattest, steepest]
  narrow = () =>
    S.home || S.boat || WIDE.on ? null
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
  // so long may a house corner be between the lens and a rider before the lens comes closer. Short: `aroundCorner` has
  // usually turned the view past it by then, and longer than this a wall fills the picture (ilkem, 1 January 2027)
  PASSING = 0.35,
  ARM = { x: 0, z: 0, up: 0, tilt: 0, aim: 0, tv: 0, in: 0, high: 0, hall: 0.5, hand: 0, tip: 0, ask: 0, wait: 0, far: 0, from: null },
  // Lower than this the lens does not go: it would drag over the ground and behind benches. Who wants to look higher
  // still can: the lens stays there and only turns up (`ARM.tip`)
  LOWEST = -0.04,
  // Two fingers up and down, on the street and in a hall. What they see goes along exactly with them, and from then on
  // the camera changes no angle by itself, until he walks on (ilkem, 31 December 2026: "more liberty in looking around")
  lookFingers = (by) => {
    let k = ARM.in,
      was = S.el * (1 - k) + ARM.hall * k,
      off = TC.a === null ? ARM.tilt + ARM.high * k + TC.e : TC.a - S.el,
      to = clamp(was + by, Math.min(was, -0.72 - off), Math.max(was, 1.54 - off)) - was;
    k > 0.5 ? (ARM.hall += to / k) : (S.el += to / (1 - k));
    ARM.hand = 0.6;
  },
  // with a shoulder against a wall the camera looks at a point a little away from that wall, otherwise it starts inside it
  offWall = (from, dt) => {
    let x = 0,
      z = 0;
    for (let k = 0; k < 8; k++) {
      let a = (k * Math.PI) / 4,
        s = Math.sin(a),
        c = Math.cos(a);
      for (let q of [0.25, 0.5, 0.75]) if (AIRMAP.full(from.x + s * q, from.y, from.z + c * q)) { ((x -= s * (1 - q)), (z -= c * (1 - q))); break; }
    }
    let l = Math.hypot(x, z),
      far = Math.min(0.5, l * 0.6),
      e = 1 - Math.exp(-dt * 8);
    ((ARM.x += ((l ? (x / l) * far : 0) - ARM.x) * e), (ARM.z += ((l ? (z / l) * far : 0) - ARM.z) * e));
    ((from.x += ARM.x), (from.z += ARM.z));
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
  // Halls to walk through, in the world; `both`: a door on the north side too. Their roofs are high for the camera.
  HALLS = [],
  hallHere = () => HALLS.find((h) => S.x > h.x0 && S.x < h.x1 && S.z > h.z0 && S.z < h.z1),
  // The arm, like in Roblox and most third-person games (ilkem, 30 December 2026: "always adjust the camera length and angle to
  // the distance that the next wall is away"). Walls and roofs are solid and always drawn. The lens hangs on a line behind Lin
  // and stops in front of the first wall or roof on it: in at once, out again calmly. Where that leaves too little room the
  // angle helps: steeper in front of a wall, flatter under a low roof. With room again the player's own view is back.
  steady = (from, yaw, el, far, dt) => {
    // far view: distance and angle are only his (`wideCut` takes away what is in between)
    if (WIDE.on) {
      stepTemple(dt);
      ((ARM.from = { x: from.x, y: from.y, z: from.z }), (ARM.far = far), Object.assign(ARM, { in: 0, tilt: 0, high: 0, tip: 0, tv: 0, side: null, el }));
      S.d += (far - S.d) * (1 - Math.exp(-dt * 12));
      return el;
    }
    // upstairs behind the railing nothing between the lens and Lin is drawn anyway (cam.near in draw)
    if (S.up === 1 || S.up === 2) return ((ARM.from = { x: from.x, y: from.y, z: from.z }), (ARM.far = S.d = far), (ARM.tilt = 0), el);
    let temple = stepTemple(dt);
    ((el += TC.e), (far *= TC.d));
    if (temple) { if (TC.a === null && ARM.from) ((TC.a = el - TC.e + ARM.tilt), (TC.el = null)); return templeArm(from, yaw, el, far, dt); }
    if (TC.a !== null) ((ARM.tilt = TC.a - el), (ARM.aim = ARM.tilt), (TC.a = null));
    TC.y = null;
    let was = ARM.from,
      fresh = !was || Math.hypot(was.x - from.x, was.z - from.z) > 3;
    if (!dt && !fresh) return el + ARM.tilt;
    fresh ? Object.assign(ARM, { x: 0, z: 0, up: 0, tilt: 0, aim: 0, ask: 0, wait: 0, tight: 0, side: null }) : far !== ARM.far && (S.d *= far / ARM.far);
    ((ARM.from = { x: from.x, y: from.y, z: from.z }), (ARM.far = far));
    offWall(from, fresh ? 1 : dt);
    // close to him it looks over his head
    ARM.up += (0.6 * clamp((2.3 - Math.min(S.d || far, far)) / 1.3, 0, 1) - ARM.up) * (1 - Math.exp(-(fresh ? 1 : dt) * 5));
    while (ARM.up > 0.02 && AIRMAP.full(from.x, from.y + ARM.up + 0.25, from.z)) ARM.up *= 0.7;
    from.y += ARM.up;
    // In a hall it rises to under the roof and looks down from there, further away than in the street (ilkem, 30 December 2026:
    // "the pov from the roof"). Near the doors it is low, so it comes in under the beam and only then goes up.
    let hall = hallHere(),
      // on the way to the Buddha it stays in the open door a little longer: from there all of him is in the picture
      late = hall && !hall.both ? 1.2 * clamp(1.7 - Math.abs(S.x - (hall.x0 + hall.x1) / 2), 0, 1) * clamp(Math.cos(yaw) * 3 - 1.6, 0, 1) : 0,
      deep = hall ? clamp(Math.min(hall.z1 - S.z, hall.both ? S.z - hall.z0 : 99) - 2.5 - late, 0, 1) : 0,
      high = 0,
      pull = 0,
      room = 9;
    if (hall) {
      // always inside the hall: the less room there is on that side, the steeper
      let [s, c] = [Math.sin(yaw), Math.cos(yaw)];
      room = Math.min(Math.abs((s > 0 ? hall.x1 : hall.x0) - S.x) / (Math.abs(s) + 1e-6), Math.abs((c > 0 ? hall.z1 : hall.z0) - S.z) / (Math.abs(c) + 1e-6)) - 0.4;
      high = Math.max(0, Math.acos(clamp(room / 4.4, 0.4, 1)) - Math.max(ARM.hall, 0));
      // it comes in through the door while he walks on, not in one jump
      pull = clamp((room - 1.3 - late) / 1.2, 0, 1);
    }
    // the hand of the player goes first, until he has walked on for a moment
    if (S.look_) ARM.hand = 0.6;
    else if (S.go) ARM.hand = Math.max(0, ARM.hand - dt);
    let mine = ARM.hand > 0 && !fresh;
    ((ARM.in = fresh ? deep : ARM.in + (deep - ARM.in) * (1 - Math.exp(-dt * 4))), mine || (ARM.high = fresh ? high : ARM.high + (high - ARM.high) * (1 - Math.exp(-dt * 4))));
    ((el += (ARM.hall + ARM.high - el) * ARM.in), (ARM.tip = Math.max(0, LOWEST - el - ARM.tilt)), (el = Math.max(el, LOWEST - ARM.tilt)), (from.y += 0.45 * ARM.in), (far = Math.max(far, 5.1) * 1.25 * ARM.in + far * (1 - ARM.in)));
    let most = far;
    far -= Math.max(0, far - room / Math.cos(el)) * pull;
    let enough = Math.min(far, hall ? 3 : 2.8);
    if (!mine && (ARM.ask -= dt) <= 0) {
      ARM.ask = 0.1;
      // also from where he will be in a moment
      let soon = { x: from.x + (S.mx || 0) * 0.3, y: from.y, z: from.z + (S.mz || 0) * 0.3 };
      let best = 1 / 0,
        aim = 0,
        room = 0;
      for (let k = 0; k < 13; k++)
        for (let q of k ? [k * 0.1, -k * 0.1] : [0]) {
          if (el + q > 1.25 || el + q < Math.min(el, 0.06)) continue;
          // the angle it has now is a little cheaper, so it does not go to and fro
          let r = Math.min(freeWay(from, yaw, el + q, enough), S.go ? freeWay(soon, yaw, el + q, enough) : 9),
            cost = enough - r + Math.max(0, 1.7 - r) * 2 + Math.abs(q) * 0.9 + Math.abs(q - ARM.aim) * 0.25;
          cost < best - 1e-6 && ((best = cost), (aim = q), (room = r));
        }
      ((ARM.aim = aim), (ARM.room = room));
      // no room at any height: just far enough to the side, along the wall, that he can be seen
      if (room > 1.7) ARM.tight = 0;
      else if (room < 1.35 && (ARM.tight = (ARM.tight || 0) + (room < 1 ? 2 : 1)) > 2 && ARM.side == null) ARM.side = freeSide(from, yaw, el);
    }
    // the angle follows softly: it speeds up and slows down, and never faster than 1.4 rad a second,
    // only quicker when the lens would otherwise sit on his head
    if (mine) ARM.tv = 0;
    else if (fresh) ((ARM.tilt = ARM.aim), (ARM.tv = 0));
    else ((ARM.tv = clamp(ARM.tv + ((ARM.aim - ARM.tilt) * (S.d < 1.7 ? 90 : 25) - ARM.tv * (S.d < 1.7 ? 19 : 10)) * dt, S.d < 1.7 ? -3.5 : -1.4, S.d < 1.7 ? 3.5 : 1.4)), (ARM.tilt += ARM.tv * dt));
    let e = el + ARM.tilt,
      free = freeWay(from, yaw, e, far),
      goal = free;
    // it sees a wall coming: where he will be in a moment, and where the view turns to. Not on a bike or scooter: there
    // "in a moment" is metres away, past the corner he is about to take, and the camera dived onto him for nothing
    if (S.go && !S.bike)
      for (let t of [0.12, 0.25, 0.4]) goal = Math.min(goal, Math.max(1.2, freeWay({ x: from.x + (S.mx || 0) * t, y: from.y, z: from.z + (S.mz || 0) * t }, yaw + (S.turn || 0) * t, e, far)));
    // Riding, a corner of a house that only passes between the two moves nothing, as long as the lens itself is in
    // the open (ilkem, 1 January 2027: "the zoom in is way too drastic", "bring more stability")
    let held = !1;
    let clearAt = (d) => outside(from.x + Math.sin(yaw) * Math.cos(e) * d, from.y + Math.sin(e) * d, from.z + Math.cos(yaw) * Math.cos(e) * d),
      open = S.bike && !fresh && !hall && free < S.d && clearAt(S.d);
    if (open) {
      if ((ARM.past = (ARM.past || 0) + dt) < PASSING) ((held = !0), (goal = S.d));
    } else ARM.past = 0;
    if (RC.room && !fresh) goal = S.d;
    if (fresh) S.d = free;
    else if (goal < S.d) ((ARM.wait = 0.25), (S.d += (goal - S.d) * (1 - Math.exp(-dt * 9))));
    else if ((ARM.wait -= dt) <= 0) S.d += Math.min(3.2 * dt, (goal - S.d) * (1 - Math.exp(-dt * 2.5)));
    // never in a wall, not even for one picture. On the way into a room `roomView` sees to that. Only behind the corner
    // of a house, in the open, it comes in softly instead of in one jump
    RC.room || RC.k || (open && clearAt(S.d)) ? 0 : (S.d = Math.min(S.d, free));
    ((ARM.short = free < most - 0.3), (ARM.el = e));
    return e;
  },
  // the nearest side with room for the lens
  freeSide = (from, yaw, el) => {
    let best = null,
      least = 1 / 0;
    for (let k = 1; k * 0.15 < Math.PI; k++)
      for (let a of [k * 0.15, -k * 0.15]) {
        let r = Math.max(...[0, 0.35, 0.8].map((q) => freeWay(from, yaw + a, Math.min(el + q, 1.2), 2.4))),
          cost = Math.abs(a) + (2.4 - r) * 3;
        cost < least && ((least = cost), (best = yaw + a));
      }
    return best;
  },
  // Round a sharp corner the view turns first and only comes closer when that does not help (ilkem, 1 January 2027: "the cam
  // is too slow to catch up and randomly zooms into the character"). Is a house between the lens and him, or will it be in a
  // moment, this gives the nearest direction on the way to his back from which he is free, else null. Never past his back:
  // going round houses to find a view was refused
  aroundCorner = (off) => {
    let f = ARM.from;
    if (!f || WIDE.on || TC.a !== null || !S.go || S.up || S.home || S.boat || S.cab || RC.room || RC.k || ARM.hand > 0 || Math.abs(off) < 0.12 || hallHere()) return null;
    let e = Math.max(S.el + ROOM.el, LOWEST - ARM.tilt) + ARM.tilt,
      far = ARM.far,
      t = S.bike ? 0.3 : 0.4,
      soon = { x: f.x + (S.mx || 0) * t, y: f.y, z: f.z + (S.mz || 0) * t },
      room = (a) => Math.min(freeWay(f, S.yaw + a, e, far), freeWay(soon, S.yaw + a, e, far)),
      now = room(0),
      best = now + 0.5,
      to = null;
    if (now > far * 0.92) return null;
    for (let k = 1, n = Math.ceil(Math.abs(off) / 0.14); k <= n; k++) {
      let a = (off * k) / n,
        r = room(a);
      if (r > best) ((best = r + 0.15), (to = a));
      if (r > far * 0.92) break;
    }
    // a little further, so the corner does not touch the line again at once
    return to === null ? null : S.yaw + Math.sign(off) * Math.min(Math.abs(off), Math.abs(to) + 0.2);
  },
  // Behind the back again, in a wide calm arc, but only when he really goes another way: small turns move nothing
  swing = (off, dt) => {
    let a = Math.abs(off);
    if (TC.rail !== null && S.go) {
      let q = angle(TC.rail - S.yaw);
      ((ARM.side = null), (ARM.turn = 0), (ARM.off = 0));
      S.turn = (S.turn || 0) + (clamp(q * 4, -2.3, 2.3) - (S.turn || 0)) * (1 - Math.exp(-dt * 6));
      return S.turn * dt;
    }
    if (ARM.side != null) {
      let q = angle(ARM.side - S.yaw);
      if (Math.abs(q) < 0.04) ((ARM.side = null), (ARM.tight = 0));
      else {
        S.turn = (S.turn || 0) + (clamp(q * 5, -2.6, 2.6) - (S.turn || 0)) * (1 - Math.exp(-dt * 9));
        return S.turn * dt;
      }
    }
    if (!S.go) ((ARM.turn = 0), (ARM.off = 0));
    else if (ARM.turn) a < 0.1 && ((ARM.turn = 0), (ARM.off = 0));
    // with little room it turns sooner: behind his back the way is free
    else (ARM.off = a > (TC.lane ? 0.12 : S.d < ARM.far * 0.65 ? 0.2 : 0.55) ? (ARM.off || 0) + dt : 0) > 0.25 && (ARM.turn = 1);
    // half a turn goes faster than a corner, and where a wall leaves little room it has to be quick
    // riding, round a corner or back the other way in a wider, calmer arc
    let most = S.bike ? 1.8 : 1.3 + 0.9 * clamp(a - 1.2, 0, 1) + 0.6 * clamp((2.6 - S.d) / 1.2, 0, 1),
      want = ARM.turn ? clamp(off * 2, -most, most) * Math.min(1, 0.35 + S.v / 3) : 0;
    // past the corner of a house, in time
    if ((ARM.look = (ARM.look || 0) - dt) <= 0) ((ARM.look = 0.06), (ARM.clear = aroundCorner(off)));
    if (!S.go) ARM.clear = null;
    let quick = 0,
      fast = S.bike ? 3.2 : 2.6;
    if (ARM.clear != null) {
      let q = angle(ARM.clear - S.yaw);
      // the same way round as the calm swing, never against it
      if (q * off > 0) ((quick = clamp(q * 7, -fast, fast)), Math.abs(quick) > Math.abs(want) && (want = quick));
    }
    S.turn = (S.turn || 0) + (want - (S.turn || 0)) * (1 - Math.exp(-dt * (quick ? 11 : 5)));
    return S.turn * dt;
  };

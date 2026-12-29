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
  // how many seconds ahead a house in the way is noticed, how long he may be out of sight before the camera comes closer, how fast it goes up
  AHEAD = [0.25, 0.5],
  HIDE = 1.5,
  RISE = 2.2,
  SIDES = Array.from({ length: 37 }, (_, k) => k - 18),
  ARM = { path: [], tilt: 0, gate: 0, dark: 0, x: 0, z: 0, up: 0, lift: 0, liftV: 0, v: 0, wait: 0, hid: 0, near: 0, from: null },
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
    // the lens is still between the walls of the gate when he is already out of it
    if (ARM.gate > 0 && l < 0.1) e = 0;
    ((ARM.x += ((l ? (x / l) * far : 0) - ARM.x) * e), (ARM.z += ((l ? (z / l) * far : 0) - ARM.z) * e));
    // close by it looks over the head, so the street in front stays in sight
    ARM.up += (0.72 * clamp((Math.min(2.5, 3.4 * S.zoom) - S.d) / 1.3, 0, 1) - ARM.up) * (1 - Math.exp(-dt * 3));
    ((from.x += ARM.x), (from.z += ARM.z), (from.y += ARM.up));
  },
  // may the lens be here: not in a wall, and not under a roof
  lensOk = (x, y, z, roof, r = 0.22) => {
    for (let [a, b, c] of [[0, 0, 0], [r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, r], [0, 0, -r]]) if (AIRMAP.full(x + a, y + b, z + c)) return !1;
    if (roof) for (let h = y; h < AIRMAP.ny * AIRMAP.c; h += AIRMAP.c) if (AIRMAP.full(x, h, z)) return !1;
    return !0;
  },
  // how far the camera can stand: all the way when the lens is outdoors, even with a gate, a corner or a post in between (pass)
  roomFor = (from, yaw, el, far, pass) => {
    let way = freeWay(from, yaw, el, far);
    if (way >= far || !pass) return way;
    let c = Math.cos(el) * far;
    return lensOk(from.x + Math.sin(yaw) * c, from.y + Math.sin(el) * far, from.z + Math.cos(yaw) * c, !0) ? far : way;
  },
  // how far the player can be seen from that side; a thin edge that only touches the picture does not count
  inSight = (from, yaw, el, far) => {
    let way = freeWay(from, yaw, el, far, 0.12);
    if (way < far) return way;
    // close to a wall the camera looks past his shoulder (offWall): his body itself has to be in sight too
    let c = Math.cos(el) * far,
      x = ARM.x + Math.sin(yaw) * c,
      y = ARM.up + 0.15 + Math.sin(el) * far,
      z = ARM.z + Math.cos(yaw) * c;
    for (let t = 0.35; t < far; t += 0.15) if (AIRMAP.full(from.x - ARM.x + (x * t) / far, from.y - ARM.up - 0.15 + (y * t) / far, from.z - ARM.z + (z * t) / far)) return t;
    return far;
  },
  // The way the player just walked. What hangs over it is a gate or a tunnel, not a house in the way.
  footsteps = (y) => {
    let l = ARM.path[0],
      far = l ? Math.hypot(l.x - S.x, l.z - S.z) : 0;
    if (far > 3) ARM.path = [];
    if (l && far < 0.35) return;
    let over = 0;
    for (let h = 1.9; h < 6.5 && !over; h += AIRMAP.c) over = AIRMAP.full(S.x, y + h, S.z) ? 1 : 0;
    (ARM.path.unshift({ x: S.x, z: S.z, y, over }), (ARM.path.length = Math.min(ARM.path.length, 70)));
  },
  // out of the river tunnel: he has just come from the dark to the west of him
  fromTunnel = () => {
    ARM.path = [];
    for (let k = 0; k < 18; k++) ARM.path.push({ x: S.x - k * 0.35, z: S.z, y: 0, over: k > 5 ? 1 : 0 });
    Object.assign(ARM, { from: null, gate: 1, dark: 0, tilt: 0 });
  },
  // is everything between player and lens part of a gate he came through, and the lens itself in the open?
  gateOnly = (from, yaw, el, far) => {
    let sx = Math.sin(yaw) * Math.cos(el),
      sy = Math.sin(el),
      sz = Math.cos(yaw) * Math.cos(el);
    for (let t = 0.2; t < far + 0.4; t += 0.12) {
      let x = from.x + sx * t,
        y = from.y + sy * t,
        z = from.z + sz * t;
      if (!AIRMAP.full(x, y, z)) continue;
      if (t > far - 0.5) return !1;
      let ok = ARM.path.some((q) => {
        let w = Math.hypot(q.x - x, q.z - z);
        return (q.over && w < 1.1) || (w < 1.7 && y > q.y + 1.9 && !AIRMAP.full(x, q.y + 0.6, z) && !AIRMAP.full(x, q.y + 1.2, z) && !AIRMAP.full(x, q.y + 1.7, z));
      });
      if (!ok) return !1;
    }
    return !0;
  },
  // Through a gate or a tunnel the camera keeps its distance: this gives that distance, or 0 where the normal rule holds.
  // Low, it dips a little and follows through the opening. High up it stays over the roof, and the player comes out on the other side.
  throughGate = (from, yaw, el, far, dt, was) => {
    // only where he has really just been under something
    if (el < 0 || !ARM.path.some((q, k) => k < 45 && q.over)) return (ARM.eave = ARM.gate = ARM.dark = ARM.tilt = 0);
    // low, it looks a little ahead, so that it is below the beam before it gets there
    let high = el > 0.55,
      next = high || !S.go ? null : { x: from.x + (S.mx || 0) * 0.6, y: from.y, z: from.z + (S.mz || 0) * 0.6 };
    if (next && (Math.hypot(S.mx || 0, S.mz || 0) > 6 || AIRMAP.full(next.x, next.y, next.z))) next = null;
    let way = (e) => Math.min(freeWay(from, yaw, e, far, 0.1), next ? freeWay(next, yaw, e, far, 0.1) : far);
    if (way(el) >= far) return (ARM.eave = 0), (ARM.gate -= dt) > 0 ? far : ((ARM.dark = 0), (ARM.tilt = 0));
    let room = (t) => (el + t > 0.02 && el + t < 1.35 ? way(el + t) : 0),
      only = gateOnly(from, yaw, el, far) || (ARM.gate > 0 && gateOnly(from, yaw, el + ARM.tilt, far)),
      best = 0,
      want = null;
    // a beam that passes by is no reason to move: only when the lens would run into it, or he stays hidden
    let clearLens = (p) => !p || lensOk(p.x + Math.sin(yaw) * Math.cos(el) * far, p.y + Math.sin(el) * far, p.z + Math.cos(yaw) * Math.cos(el) * far, !1);
    if (!high && !ARM.tilt && clearLens(from) && clearLens(next) && gateOnly(from, yaw, el, far)) {
      if (freeWay(from, yaw, el, far, 0.1) >= far) return (ARM.beam = 0);
      if ((ARM.beam = (ARM.beam || 0) + dt) < 1.0) return (ARM.gate = 0.25), far;
    } else ARM.beam = 0;
    if (room(ARM.tilt) >= far) ((best = far), (want = ARM.tilt));
    for (let k = 1; k < 13 && best < far; k++)
      for (let t of high ? (was ? [] : [k * 0.05]) : [-k * 0.05, k * 0.05]) {
        let r = t < -0.42 || (!high && t > 0.2) ? 0 : room(t);
        r >= far * 0.8 && r > best + 0.05 && ((best = r), (want = t));
      }
    if (!only && !(want !== null && (ARM.gate > 0 || (!high && want <= 0 && best >= far)))) return (ARM.gate = 0);
    // An awning or the edge of a roof is no gate: there is an open side next to him, and the camera goes there instead of waiting.
    if (high && want === null && ((ARM.eave || 0) >= 0.2 || SIDES.some((k) => k && Math.abs(k) < 11 && inSight(from, yaw + k * 0.14, el, far) >= far)) && (ARM.eave = (ARM.eave || 0) + dt) >= 0.2) return (ARM.gate = ARM.dark = ARM.tilt = 0);
    ARM.gate = 1.2;
    if (want !== null) return (ARM.dark = 0), (ARM.tilt = want), best;
    // hidden for long, or standing still below the roof: then it does come to him
    return (ARM.dark += S.go ? dt : dt * 2) < 3 ? far : 0;
  },
  // The camera is calm: it keeps the distance the player pinched. A gate or a corner that
  // passes by does not move it. It rather looks over a low house than coming closer, moves slowly, and waits before it goes back.
  // Gives the angle back and sets S.d.
  steady = (from, yaw, el, far, dt) => {
    if (!dt) return el + ARM.lift;
    let was = ARM.from;
    if (!was || Math.hypot(was.x - from.x, was.z - from.z) > 3) {
      // somewhere else in town: a fresh start
      Object.assign(ARM, { x: 0, z: 0, up: 0, lift: 0, liftV: 0, to: 0, v: 0, hid: 0, side: 0, lost: 0, plan: null });
      S.d = ARM.near = freeWay(from, yaw, el, far);
    } else if (far !== ARM.far) {
      // the player pinches: that works at once
      ((S.d *= far / ARM.far), (ARM.near *= far / ARM.far));
    }
    offWall(from, dt);
    ((ARM.from = { x: from.x, y: from.y, z: from.z }), (ARM.el = el), (ARM.far = far));
    footsteps(deck(S.x, S.z));
    // the gate rule counts from the height it already has, or it would come down below every roof edge and go up again
    let base = (ARM.base = ARM.gate > 0 ? ARM.base || 0 : el < 0 ? 0 : Math.max(0, ARM.to || 0)),
      gate = throughGate(from, yaw, el + base, far, dt, was);
    // over a gate the lens is always under the open sky, never below another roof
    if (gate && el + base > 0.55) {
      let u = el + ARM.lift, c = Math.cos(u) * S.d;
      if (!lensOk(from.x + Math.sin(yaw) * c, from.y + Math.sin(u) * S.d, from.z + Math.cos(yaw) * c, !0)) gate = ARM.gate = ARM.tilt = 0;
    }
    if (gate) {
      if (!was) ((ARM.lift = base + ARM.tilt), (S.d = gate));
      let by = (x, v, goal, w) => ((v += ((goal - x) * w * w - 2 * w * v) * dt), [x + v * dt, v]);
      // never a sudden swing, least of all from far away
      [ARM.lift, ARM.liftV] = by(ARM.lift, clamp(ARM.liftV, -3 / far, 3 / far), base + ARM.tilt, 5);
      [S.d, ARM.v] = by(S.d, ARM.v, gate, gate < S.d ? 5 : 1.6);
      S.d = clamp(S.d, 0.25, far);
      let u = el + ARM.lift,
        inside = (d) => !lensOk(from.x + Math.sin(yaw) * Math.cos(u) * d, from.y + Math.sin(u) * d, from.z + Math.cos(yaw) * Math.cos(u) * d, !1, 0.08);
      // only with the lens itself inside something it comes in front of that, no further than it must
      if (inside(S.d)) {
        while (S.d > 0.3 && inside(S.d)) S.d -= 0.05;
        ARM.v = 0;
      }
      Object.assign(ARM, { near: gate, to: base + ARM.tilt, back: ARM.back || 0, wait: 0 });
      return u;
    }
    if (ARM.dark >= 3) ARM.hid = Math.max(ARM.hid, 1.6);
    // Lin has to stay in sight. A house that comes in between is seen a moment ahead, and the camera goes up over it in time;
    // it only comes closer when he stays hidden from up there as well.
    let at0 = [from, ...(S.go ? AHEAD.map((t) => ({ x: from.x + (S.mx || 0) * t, y: from.y, z: from.z + (S.mz || 0) * t })) : [])],
      // how much of the way to the lens is blocked, now and in a moment: 0 = all free
      shut = (up) => at0.reduce((n, p, k) => n + (AIRMAP.full(p.x, p.y, p.z) ? 0 : (1 - inSight(p, yaw, el + up, far) / far) * (k ? 0.7 : 1)), 0),
      to = ARM.to || 0,
      flat = el < 0 ? 0 : shut(0);
    if (el < 0) to = 0;
    // while he stands still and is in sight nothing moves by itself: it only comes down again once he walks or the player turns it
    else if (!flat) (S.go || S.look_) && (ARM.back = (ARM.back || 0) - dt) <= 0 && (to = 0);
    else {
      ARM.back = 5;
      let cost = (up, n = shut(up)) => (n ? 0.5 + n : 0) + Math.abs(up) * 0.3 + (up < 0 ? 0.3 : 0),
        now = shut(to);
      if (now) {
        let best = cost(to, now) - 0.04;
        for (let k = -3; k < 16; k++) {
          let up = k * 0.09;
          if (el + up > 1.42 || el + up < 0.04) continue;
          let c = cost(up);
          c < best && ((best = c), (to = up));
        }
        // a little higher than needed, so that the next roof does not lift it again
        for (let more = 2; more > 0 && to > 0; more--) if (el + to + more * 0.09 < 1.42 && !shut(to + more * 0.09)) { to += more * 0.09; break; }
      }
    }
    // Out of sight and neither up nor round is enough, below an awning for example: look for the nearest side and height together.
    if (ARM.plan && (!ARM.lost || S.look_ > 0.6 || Math.hypot(ARM.plan.x - from.x, ARM.plan.z - from.z) > 1)) ARM.plan = null;
    if (ARM.lost > 0.3 && !ARM.plan && !(S.look_ > 0.6) && (ARM.seek = (ARM.seek || 0) - dt) <= 0) {
      ARM.seek = 0.5;
      let best = 9;
      for (let up = -4; up < 5; up++)
        for (let k of SIDES) {
          let e = up * 0.15,
            c = Math.abs(k) * 0.14 + Math.abs(e) * 0.8;
          c < best && el + e > 0.12 && el + e < 1.42 && inSight(from, yaw + k * 0.14, el + e, far) >= far && ((best = c), (ARM.plan = { yaw: yaw + k * 0.14, up: e, x: from.x, z: from.z }));
        }
    }
    // nowhere to stand with a free view: then closer is right, and without waiting
    if (ARM.lost > 0.4 && ARM.seek === 0.5 && !ARM.plan && !S.go) ARM.hid = Math.max(ARM.hid, HIDE);
    ARM.plan && ((to = ARM.plan.up), (ARM.back = 5));
    ARM.to = to;
    // up is not enough close to a wall, below the edge of the roof: then `swing` goes round to the open side
    ARM.lost = el >= 0 && !AIRMAP.full(from.x, from.y, from.z) && inSight(from, yaw, el + to, far) < far ? (ARM.lost || 0) + dt : 0;
    // what counts is the room up there, where it is going
    let goal = ARM.lost ? roomFor(from, yaw, el + to, far, ARM.hid < HIDE) : far;
    if (el < 0) goal = roomFor(from, yaw, el, far, ARM.hid < HIDE);
    // both move like something heavy: no start and no stop is sudden
    let soft = (x, v, goal, w) => {
      let a = (goal - x) * w * w - 2 * w * v;
      return [x + (v + a * dt) * dt, v + a * dt];
    };
    [ARM.lift, ARM.liftV] = soft(ARM.lift, clamp(ARM.liftV, -0.9, RISE), to, to > ARM.lift ? 5 : 1.2);
    // small differences are not worth a move
    goal < ARM.near - 0.02 ? ((ARM.near = goal), (ARM.wait = 1)) : goal > ARM.near + 0.25 || goal >= far ? (ARM.wait -= dt) <= 0 && (ARM.near = goal) : (ARM.wait = 1);
    let most = far * 0.4;
    [S.d, ARM.v] = soft(S.d, clamp(ARM.v, -far * 1.5, most), Math.min(ARM.near, far), ARM.near < S.d ? 2.5 : 1.6);
    S.d = clamp(S.d, 0.25, far);
    let u = el + ARM.lift,
      at = (d) => [from.x + Math.sin(yaw) * Math.cos(u) * d, from.y + Math.sin(u) * d, from.z + Math.cos(yaw) * Math.cos(u) * d],
      way = inSight(from, yaw, u, S.d);
    // the last word: never in a wall and never in a house
    if (way < S.d) {
      let d = S.d,
        // it slides out of the way; only with the lens right inside a wall is there no time for that
        least = S.d - far * 0.8 * dt;
      while (d > way && !lensOk(...at(d), !0)) d -= 0.1;
      if (d < least) for (d = least; d > way && !lensOk(...at(d), !1, 0.08); ) d -= 0.1;
      d = Math.max(d, Math.min(way, S.d));
      d < S.d && ((S.d = d), (ARM.v = Math.min(0, ARM.v)));
      // on its way up or round he is back in a moment: that is no reason to come closer
      if (ARM.lost || el < 0) ARM.hid += dt;
    } else if (inSight(from, yaw, u, far) >= far) ARM.hid = Math.max(0, ARM.hid - dt * 2); // only a really free view counts, or it would go in and out
    return u;
  },
  // Behind the back again, in a wide calm arc. Where a house stands right there, it goes to the nearest side that is free:
  // so at a corner it comes round a little later, and does not have to come closer.
  swing = (off, dt) => {
    let f = ARM.from,
      aim = off;
    // under a real gate it stays right behind him
    if (f && ARM.el >= 0 && !(ARM.gate > 0)) {
      let gx = S.go ? (S.mx || 0) * 0.4 : 0,
        gz = S.go ? (S.mz || 0) * 0.4 : 0,
        free = (a) => {
          let y = S.yaw + a;
          return see(f, y) && see({ x: f.x + gx, y: f.y, z: f.z + gz }, y);
        },
        see = (p, y) => inSight(p, y, ARM.el + Math.max(0, ARM.to || 0), ARM.far) >= ARM.far,
        side = ARM.side || 0;
      // the side it has already chosen stays while it is good
      let list = SIDES.map((k) => k * 0.14).sort((a, b) => Math.abs(a) + Math.abs(a - side) * 0.6 - Math.abs(b) - Math.abs(b - side) * 0.6),
        got = list.find((a) => free(off + a));
      got === void 0 && (got = list.find((a) => see(f, S.yaw + off + a)));
      ARM.side = got === void 0 ? 0 : got;
      aim = off + ARM.side;
    }
    ARM.plan && ((ARM.side = 0), (aim = angle(ARM.plan.yaw - S.yaw)));
    let lost = ARM.lost > 0.15,
      most = lost ? 2.6 : S.v > 6 ? 2.2 : 1.6,
      want = clamp(aim * 2.4, -most, most) * (lost ? 1 : Math.min(1, 0.35 + S.v / 3));
    S.turn = (S.turn || 0) + (want - (S.turn || 0)) * (1 - Math.exp(-dt * 5));
    return S.turn * dt;
  };

// The basketball court on the Pudong streets. Walk onto it and the ball rolls to Lin; a tap (or the space bar) shoots
// at the hoop he looks at. The ball really flies and bounces: a miss is a ball that hit the rim or the board.
// Close by and standing still is safe, far away or walking is not.
var COURT = { x0: -15.2, x1: 3.2, z0: 141.5, z1: 154.4, hoops: [], rim: 0.24, y: 2.62 },
  BALL = { x: -4.2, y: 0.12, z: 146, vx: 0, vy: 0, vz: 0, r: 0.12, has: 0, shot: null, live: 0, still: 1, row: 0, ph: 0, arm: 0 },
  // the parts of a hoop that move: called while the town is built
  makeNet = (x, z, s, cube) => {
    let g = new THREE.Group();
    (scene.add(g), g.position.set(x, COURT.y - 0.03, z));
    for (let k = 0; k < 8; k++) for (let [y, r, h] of [[-0.09, 0.2, 0.18], [-0.26, 0.15, 0.18]]) cube("#F4F0EC", 0.03, h, 0.03, Math.cos(k * 0.785) * r, y, Math.sin(k * 0.785) * r, 0, { to: g, nc: 1 }).free = 1;
    COURT.hoops.push({ x, z, s, g, t: -9 });
  },
  makeBall = () => {
    let R = 9.6;
    BALL.g = new THREE.Group();
    scene.add(BALL.g);
    BALL.m = add(
      vox(
        (x, y, z) => {
          let d = Math.hypot(x, y, z);
          if (d > R || d < R - 2.4) return 0;
          return Math.abs(x) < 0.8 || Math.abs(y) < 0.8 || Math.abs(Math.hypot(Math.abs(x) - 11.5, y) - 7.2) < 0.7 ? "#4A2214" : z + y > 7 ? "#F09A4A" : y < -5 ? "#C85E22" : "#E07A2C";
        },
        [-10, 10], [-10, 10], [-10, 10], 6, { base: 10 },
      ),
      voxMat, 0, 0, 0, 0, { to: BALL.g, nc: 1, nr: 1 },
    );
    BALL.m.geometry.center();
    BALL.blob = add(new THREE.CircleGeometry(0.13, 10), flat("#3E6A56"), 0, 0.034, 0, 0, { rx: -PI / 2, nc: 1, nr: 1 });
  },
  onCourt = (m = 0) => !S.home && !S.bike && !S.boat && S.x > COURT.x0 - m && S.x < COURT.x1 + m && S.z > COURT.z0 - m && S.z < COURT.z1 + m,
  // both hands are at the ball, so what he carries is put away for as long
  ballHands = () => (BALL.has || !!BALL.shot) && !S.eat && !S.call,
  thump = (v) => {
    (noise(0, 190, Math.min(0.9, 0.2 + v * 0.13), 0.09), ding(92, 0, Math.min(0.1, v * 0.02)));
  },
  clank = (v) => [523, 831].forEach((f, k) => ding(f, k * 0.012, Math.min(0.06, 0.02 + v * 0.01))),
  swish = () => (noise(0, 2600, 0.34, 0.24, "bandpass"), noise(0.05, 4200, 0.16, 0.16, "bandpass")),
  // the hoop in front of him; the nearer one when he looks along the middle
  aimHoop = () => {
    let r = S.mode === "first" ? S.yaw + PI : S.r,
      cost = (h) => Math.hypot(h.x - S.x, h.z - S.z) + 7 * (1 - Math.cos(angle(Math.atan2(h.x - S.x, h.z - S.z) - r)));
    return [...COURT.hoops].sort((a, b) => cost(a) - cost(b))[0];
  },
  shootBall = () => {
    if (!BALL.has || BALL.shot || S.eat || !/^(third|first)$/.test(S.mode)) return;
    let h = aimHoop();
    BALL.shot = { h, t: 0, moving: S.v > 0.5, far: Math.hypot(h.x - S.x, h.z - S.z), from: BALL.y };
  },
  letGo = () => {
    let { h, far, moving } = BALL.shot,
      g = 9.8,
      // how far off the middle: grows with the distance
      off = (0.02 + 0.014 * far) * (moving ? 2 : 1) * Math.sqrt(-2 * Math.log(1 - Math.random())),
      a = Math.random() * 2 * PI,
      tx = h.x + Math.cos(a) * off,
      tz = h.z + Math.sin(a) * off,
      top = Math.max(BALL.y, COURT.y) + 0.55 + far * 0.11,
      up = Math.sqrt(2 * g * (top - BALL.y)),
      t = up / g + Math.sqrt((2 * (top - COURT.y)) / g);
    Object.assign(BALL, { has: 0, live: 1, still: 0, air: 0, vx: (tx - BALL.x) / t, vz: (tz - BALL.z) / t, vy: up, hit: 0, tip: moving ? "Stand still to aim better" : far > 5 ? "Try from closer" : "Again!" });
    noise(0, 900, 0.12, 0.08, "bandpass");
  },
  ballIn = (h) => {
    let n = ++BALL.row;
    (swish(), (h.t = S.T || 0), (BALL.live = 0));
    ((BALL.vx *= 0.25), (BALL.vz *= 0.25), (BALL.vy = Math.max(-2.4, BALL.vy * 0.5)));
    [784, 988, 1175].forEach((f, k) => ding(f, 0.06 + k * 0.08, 0.06));
    let id = n % 3 ? "HP_in" : "HP_nice";
    if (free()) (pop(ruby(LINES[id].zh), `<small>${LINES[id].en}${n > 1 ? ` ${n} in a row` : ""}</small>`), (n === 1 || n % 3 === 0) && !voiceNow && speakOne(id, "Lin"));
  },
  ballOut = () => {
    let first = BALL.row || !BALL.said;
    ((BALL.live = 0), (BALL.row = 0), (BALL.said = 1));
    if (free()) (pop(ruby(LINES.HP_out.zh), `<small>${LINES.HP_out.en} ${BALL.tip}</small>`), first && !voiceNow && speakOne("HP_out", "Lin"));
  },
  // one small piece of the flight
  flyBall = (dt) => {
    let b = BALL,
      y0 = b.y,
      push = (nx, ny, nz, e) => {
        let v = b.vx * nx + b.vy * ny + b.vz * nz;
        if (v >= 0) return 0;
        ((b.vx -= (1 + e) * v * nx), (b.vy -= (1 + e) * v * ny), (b.vz -= (1 + e) * v * nz));
        return -v;
      };
    b.vy -= 9.8 * dt;
    ((b.x += b.vx * dt), (b.y += b.vy * dt), (b.z += b.vz * dt));
    for (let h of COURT.hoops) {
      let dx = b.x - h.x,
        dz = b.z - h.z,
        d = Math.hypot(dx, dz) || 1e-6;
      if (d > 1.6 || b.y < 1.9) continue;
      if (b.live && y0 >= COURT.y && b.y < COURT.y && d < COURT.rim - 0.03) { ballIn(h); continue; }
      // the rim: the nearest point of the ring pushes the ball away
      let qx = dx - (dx / d) * COURT.rim,
        qy = b.y - COURT.y,
        qz = dz - (dz / d) * COURT.rim,
        q = Math.hypot(qx, qy, qz) || 1e-6,
        lim = b.r + 0.02;
      if (q < lim && b.live) {
        let v = push(qx / q, qy / q, qz / q, 0.5);
        ((b.x += (qx / q) * (lim - q)), (b.y += (qy / q) * (lim - q)), (b.z += (qz / q) * (lim - q)));
        v > 0.6 && clank(v);
      }
      // the board stands 30 cm behind the middle of the ring
      let bx = h.x + h.s * 0.27;
      if (Math.abs(dz) < 0.75 + b.r && Math.abs(b.y - 2.9) < 0.475 + b.r && Math.abs(b.x - bx - h.s * 0.03) < b.r + 0.03) {
        let side = Math.sign(bx + h.s * 0.03 - b.x) || h.s,
          v = push(-side, 0, 0, 0.55);
        b.x = bx + h.s * 0.03 - side * (b.r + 0.03);
        v > 0.5 && (thump(v * 0.7), clank(v * 0.3));
      }
    }
    if (b.y < b.r) {
      let v = -b.vy;
      b.y = b.r;
      b.vy = v > 0.7 ? v * 0.68 : 0;
      v > 0.7 && (thump(v * 0.8), (b.vx *= 0.86), (b.vz *= 0.86));
      b.live && ballOut();
    }
    // the fence, and it never rolls out onto the street
    for (let [p, v, lo, hi] of [["x", "vx", COURT.x0, COURT.x1], ["z", "vz", COURT.z0, COURT.z1]]) {
      if (b[p] < lo + b.r) ((b[p] = lo + b.r), (b[v] = Math.abs(b[v]) * 0.6));
      if (b[p] > hi - b.r) ((b[p] = hi - b.r), (b[v] = -Math.abs(b[v]) * 0.6));
    }
  },
  stepHoops = (dt) => {
    let b = BALL,
      T = S.T || 0,
      near = Math.abs(S.x + 6) < 60 && Math.abs(S.z - 148) < 60 && !S.home;
    b.g.visible = b.blob.visible = near;
    for (let h of COURT.hoops) {
      h.g.visible = near;
      let k = T - h.t;
      h.g.scale.y = k >= 0 && k < 0.6 ? 1 + 0.4 * Math.sin(k * 21) * (1 - k / 0.6) : 1;
    }
    if (!near) {
      (b.has || b.shot) && dropBall();
      return;
    }
    let first = S.mode === "first",
      r = first ? S.yaw + PI : S.r,
      fx = Math.sin(r),
      fz = Math.cos(r);
    if (b.shot) {
      let s = b.shot,
        to = Math.atan2(s.h.x - S.x, s.h.z - S.z),
        t = (s.t += dt),
        k = clamp(t / 0.32, 0, 1);
      S.r += angle(to - S.r) * (1 - Math.exp(-dt * 16));
      // the hoop comes into view, unless two fingers turn it somewhere else
      S.look_ || (S.yaw += angle(to - PI - S.yaw) * (1 - Math.exp(-dt * (first ? 12 : 5))));
      S.hop = t > 0.14 && t < 0.6 ? 0.28 * (1 - ((t - 0.37) / 0.23) ** 2) : 0;
      b.arm = t < 0.8 ? 0.9 + 1.8 * k : 0;
      if (b.has) {
        (([fx, fz] = [Math.sin(S.r), Math.cos(S.r)]), (b.x = S.x + fx * 0.3), (b.z = S.z + fz * 0.3), (b.y = s.from + (1.86 - s.from) * k * k * (3 - 2 * k) + S.hop));
        if (t >= 0.32) letGo();
      }
      if (t > 0.8) ((b.shot = null), (S.hop = 0), (b.arm = 0));
    }
    if (b.has && !b.shot) {
      if (!onCourt(0.3)) return dropBall();
      if (first) ((b.x = S.x + fx * 0.72), (b.z = S.z + fz * 0.72), (b.y = 1.02 + (S.go ? Math.sin(S.ph * 12.6) * 0.02 : 0)), (b.arm = 0));
      else {
        // dribbles at his side: quick at the floor, slow at the hand
        let was = b.ph;
        b.ph = (b.ph + dt * (1.55 + 0.22 * S.v)) % 1;
        let q = Math.abs(2 * b.ph - 1);
        was < 0.5 && b.ph >= 0.5 && thump(1.6);
        ((b.x = S.x + fz * 0.27 + fx * 0.24), (b.z = S.z - fx * 0.27 + fz * 0.24), (b.y = b.r + 0.6 * (1 - (1 - q) ** 2)), (b.arm = 0.35 + 0.4 * q));
      }
    } else if (!b.has && !b.still) {
      b.air += dt;
      for (let n = Math.ceil(dt / 0.004), k = 0; k < n; k++) flyBall(dt / n);
      if (!b.live && b.y < b.r + 0.02) ((b.vx *= Math.exp(-dt * 0.9)), (b.vz *= Math.exp(-dt * 0.9)));
      if (!b.live && !onCourt() && b.vy === 0 && Math.hypot(b.vx, b.vz) < 0.1) b.still = 1;
      if (b.live && b.air > 6) ballOut(); // never stuck
    }
    // whoever stands on the court gets the ball back
    if (!b.has && !b.live && !b.shot && onCourt() && free()) {
      let dx = S.x - b.x,
        dz = S.z - b.z,
        d = Math.hypot(dx, dz) || 1e-6;
      b.still = 0;
      if (d < 0.5 && b.y < 1.5) {
        ((b.has = 1), (b.ph = 0.1), ding(196, 0, 0.05));
        if (!b.told) ((b.told = 1), pop(ruby(LINES.HP_ball.zh), `<small>${matchMedia("(pointer:coarse)").matches ? "Tap" : "Click"} to shoot</small>`), voiceNow || speakOne("HP_ball", "Lin"));
      } else if (b.y < 1.3) {
        let v = Math.min(6.5, 2.2 + d * 0.8),
          k = 1 - Math.exp(-dt * 3.5);
        ((b.vx += ((dx / d) * v - b.vx) * k), (b.vz += ((dz / d) * v - b.vz) * k));
      }
    }
    b.g.position.set(b.x, b.y, b.z);
    // it rolls the way it goes
    let v = b.has ? 0 : Math.hypot(b.vx, b.vz);
    b.live ? (b.m.rotation.x -= dt * 9) : v > 0.05 && ((b.g.rotation.y = Math.atan2(b.vx, b.vz)), (b.m.rotation.x += (v / b.r) * dt));
    (b.blob.position.set(b.x, 0.034, b.z), b.blob.scale.setScalar(clamp(1.1 - b.y * 0.2, 0.5, 1)));
  },
  dropBall = () => {
    Object.assign(BALL, { has: 0, shot: null, live: 0, still: 0, vx: 0, vy: 0, vz: 0, arm: 0, row: 0, x: clamp(BALL.x, COURT.x0 + 0.5, COURT.x1 - 0.5), z: clamp(BALL.z, COURT.z0 + 0.5, COURT.z1 - 0.5) });
    S.hop = 0;
  },
  // the arms: one at the ball while he dribbles, both up for the shot
  ballArms = (P, c) => {
    let on = ballHands() && BALL.arm;
    if (!on && !BALL.posed) return;
    let turn = (m, a) => {
      m.geometry.boundingBox || m.geometry.computeBoundingBox();
      let y = m.geometry.boundingBox.max.y - 0.05;
      ((m.rotation.x = -a), (m.position.z = y * Math.sin(a)), (m.position.y = c + y - y * Math.cos(a)));
    };
    (turn(P.armR, on ? BALL.arm : 0), turn(P.armL, on && BALL.shot ? BALL.arm : 0));
    BALL.posed = !!on;
    if (!on) return;
    for (let f of FRAMES) ((f.armR.visible = !1), BALL.shot && (f.armL.visible = !1));
    P.armR.visible = !0;
    BALL.shot && (P.armL.visible = !0);
  };

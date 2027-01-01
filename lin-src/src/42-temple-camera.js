// The camera in Jing'an Temple (ilkem, 1 January 2027: "drastic uncontrolled zoom", "view it from an higher angle with more
// control"). The street camera answers every wall by coming closer. This one knows the place: low through the gate, high over
// the yard and the terraces, low through the door of the hall and then high up inside it. It keeps its distance and changes
// the height instead, looks ahead, and only comes closer when no height is free.
// e: how much higher than the player's own angle, d: how much further away, fov: wider in the hall, up: looks up a little there
var TC = { e: 0, d: 1, fov: 0, up: 0, y: null, a: null, el: 0, lens: 0, arch: 0, aim: 0.37, to: 0.37, lane: 0, rail: null, past: 0, tight: 0, on: 0 },
  templeHere = () => !WIDE.on && !S.home && !S.up && !S.boat && !S.climb && Math.abs(S.x - JA.X) < 18.2 && S.z > JA.Z - 35.5 && S.z < JA.Z + (Math.abs(S.x - JA.X) < 8 ? 40 : 30.2),
  inTempleYard = (x, z) => Math.abs(x - JA.X) < 11 && z > JA.Z + 1.3 && z < JA.Z + 23.4,
  // the house over the gate: what sticks out of its roof is not free-standing, and does not fade
  overTempleGate = (x, z) => Math.abs(x - JA.X) < 11 && z > JA.Z + 23.4 && z < JA.Z + 30.5,
  // The doors are open. Their arches are pictures with holes, and the map of cubes takes those for walls down to the height of his head
  templeDoors = (bits) => {
    let { c, x: X, z: Z } = AIRMAP;
    for (let [x0, x1, z0, z1, y0, y1] of [[-1.4, 1.4, 23.5, 31, 0.5, 2.75], [-6.85, -4.35, 23.5, 31, 0.5, 2.75], [4.35, 6.85, 23.5, 31, 0.5, 2.75], [-1.45, 1.45, -3.7, -2.5, 4, 6.9], ...[-1, -12.6].flatMap((q) => [[9.75, 10.65, q - 0.5, q + 0.5, 0.5, 2.5], [-10.65, -9.75, q - 0.5, q + 0.5, 0.5, 2.5]])])
      for (let k = Math.round((z0 + JA.Z - Z) / c); k < (z1 + JA.Z - Z) / c; k++)
        for (let i = Math.round((x0 + JA.X - X) / c); i < (x1 + JA.X - X) / c; i++) {
          let p = bits[(k >> 5) * 65 + (i >> 5)];
          if (p) for (let j = Math.round(y0 / c); j < y1 / c; j++) p[((k & 31) * 32 + (i & 31)) * 2 + (j >> 5)] &= ~(1 << (j & 31));
        }
  },
  // On a narrow way along a house the lens does not hang behind him, where the next corner is, but out over the railing, and
  // slides along with him. The side to look from, or null
  templeRail = (a, b, h) => {
    // straight out from a house; round its corners it turns little by little
    let out = (x, z, w, d) => Math.atan2(a - clamp(a, x - w, x + w), b - clamp(b, z - d, z + d)),
      s = Math.sign(a) || 1,
      p = Math.abs(a);
    // through a gate or a door: straight behind him, whatever side he comes from
    if (h < 1 && b > 23.2 && b < 32 && p < 7.2) {
      TC.arch = p < 2.8 ? 0 : s * 5.6;
      return Math.abs(Math.cos(S.r)) < 0.4 ? null : Math.cos(S.r) < 0 ? Math.atan2(TC.arch - a, 4) : Math.PI + Math.atan2(a - TC.arch, 4) * 0.5;
    }
    // he is out, the lens is not yet: it looks out through the same arch
    if (h < 1 && b > 15 && b <= 23.2 && TC.lens > 23.6) return Math.atan2(TC.arch - a, 26.5 - b);
    if (h > 3 && p < 1.7 && b < -1.8 && b > -6) return Math.abs(Math.cos(S.r)) > 0.5 ? (Math.cos(S.r) < 0 ? 0 : Math.PI) : null;
    if (h < 1 && b < -15.2 && b > -23.4 && p > 7 && p < 11.4) return (s * Math.PI) / 2;
    if (h < 3) return null;
    if (b < -3.2 && b > -16.2 && p < 9.3 && !(p < 6.9 && b > -14)) return out(0, -8.5, 6, 4.5);
    if (b < -19.8 && b > -27.1 && (p < 11 || b > -23.4) && p < 18) return p < 15.4 ? 0 : out(s * 14.6, -23.4, 0.8, 0.8);
    if (b < -19.8 && b > -27.1 && p > 11) return (s * Math.PI) / 2;
    if (b <= -27.1) return b < -32.6 ? out(-11.3, -31, 1.5, 1.5) : a < -11.3 ? -Math.PI / 2 : Math.PI / 2;
    if (b > 27.5) return p > 14 ? out(s * 12.5, 27, 1, 1) : 0;
    if (b > 23.9 && p < 11) return Math.PI;
    if (b > 23.9) return p > 14 ? (s * Math.PI) / 2 : s * (-Math.PI / 2 - 0.8);
    // on the terraces beside the yard: from over the yard
    if (p > 11.2 && p < 14 && (b > 7.4 || (b < -4.4 && b > -14))) return (-s * Math.PI) / 2;
    return null;
  },
  // what the place asks for
  templeWant = () => {
    let a = S.x - JA.X,
      b = S.z - JA.Z,
      h = S.ky || 0;
    TC.lane = (h < 1 && b > 22.5 && b < 33 && Math.abs(a) < 7.2) || (h > 3 && Math.abs(a) < 1.7 && b < -1.6 && b > -5.5) ? 1 : 0;
    TC.rail = templeRail(a, b, h);
    if (b > 33) return { e: EYE.el, d: 1, fov: 0, up: 0 };
    if (h < 1 && b > 23.4) return { e: 0.2, d: Math.min(0.78, 4.3 / (3.4 * S.zoom)), fov: 3, up: 0 };
    // he is in the yard, the lens still in the arch: no further back, then it is out at once and rises
    if (h < 1 && b > 15 && Math.abs(a) < 7.2 && TC.lens > 23.4 && Math.cos(S.yaw) > 0.5) return { e: 0.7, d: Math.min(0.78, 4.3 / (3.4 * S.zoom)), fov: 1, up: 0 };
    if (h > 3 && Math.abs(a) < 6.7 && b < -3 && b > -14) {
      // it rises when it is in, not before: over the door there is wall
      let k = TC.lens < -3.6 ? clamp((-4.6 - b) / 2.4, 0, 1) : 0;
      return { e: 0.34 + 0.3 * k, d: Math.min(1.1, 5.6 / (3.4 * S.zoom)) + 0.35 * k, fov: 12, up: 0.12 * k };
    }
    if (h > 3 && Math.abs(a) < 2.6 && b < 0.9 && b > -3.1) return { e: 0.36, d: Math.min(1.15, 5.9 / (3.4 * S.zoom)), fov: 5, up: 0 };
    // under a floor: the arcades and the lower gallery
    for (let y = 2; y < 4; y += 0.25) if (AIRMAP.full(S.x, h + y, S.z)) return { e: 0.3, d: b < -19 && h > 3 ? Math.min(1, 4.8 / (3.4 * S.zoom)) : 1, fov: 4, up: 0 };
    // between the little houses on the gate, and in the back yard: straight from above there is always room
    if (h > 3 && b > 24.9 && Math.abs(a) > 6.5 && Math.abs(a) < 11.2) return { e: 1.2, d: Math.min(1, 5 / (3.4 * S.zoom)), fov: 5, up: 0 };
    // the alley beside the hall: low enough for its two round gates, all the way
    if (h < 1 && b < 0.8 && Math.abs(a) > 7 && Math.abs(a) < 11.4) return { e: 0.18, d: Math.min(1, 4 / (3.4 * S.zoom)), fov: 5, up: 0 };
    if (h < 1 && b < -14.5) return { e: 1.05, d: Math.min(1, 5.5 / (3.4 * S.zoom)), fov: 5, up: 0 };
    // narrow ways round a corner: nearer all the time, so that it does not have to dive in at the corner
    let tight = (h > 3 && Math.abs(a) > 11.3 && b < -19.8) || (h < 1 && b < -11) || (h > 3 && Math.abs(a) < 9.3 && b < -3 && b > -16) || (h > 3 && Math.abs(a) > 11.2 && b < -3.4) || (h > 3 && h < 4 && b > 23.6 && Math.abs(a) < 11);
    return tight ? { e: h < 1 ? 0.3 : 0.55, d: Math.min(0.95, 4.8 / (3.4 * S.zoom)), fov: 5, up: 0 } : { e: 0.7, d: clamp(1.36 - (S.zoom - 2) * 0.24, 1, 1.36), fov: 0, up: 0 };
  },
  stepTemple = (dt) => {
    let q = templeHere() ? templeWant() : null,
      k = (r) => 1 - Math.exp(-dt * r);
    if (!q) ((TC.lane = 0), (TC.rail = null));
    if (!(S.look_ || ARM.hand > 0)) TC.e += ((q ? q.e - EYE.el : 0) - TC.e) * k(2.4);
    ((TC.d += ((q ? q.d : 1) - TC.d) * k(2)), (TC.fov += ((q ? q.fov : 0) - TC.fov) * k(2.5)), (TC.up += ((q ? q.up : 0) - TC.up) * k(2.5)));
    return !!q;
  },
  // in the hall: how far back the lens may hang, level. Near the door it may still be outside and look in through it
  hallRoom = (yaw, t = 0) => {
    let a = S.x - JA.X + (S.mx || 0) * t,
      b = S.z - JA.Z + (S.mz || 0) * t;
    if (!(S.ky > 3) || Math.abs(a) > 6.65 || b > -3.35 || b < -13.65) return 99;
    let s = Math.sin(yaw),
      c = Math.cos(yaw),
      r = Math.min(((s > 0 ? 6.3 : -6.3) - a) / (s || 1e-6), ((c > 0 ? -3.7 : -13.3) - b) / (c || 1e-6)),
      k = clamp((-3.4 - b) / 3, 0, 1);
    return c > 0.6 ? Math.max(0.5, r) + (1 - k) * (1 - k) * 6 : Math.max(0.5, r);
  },
  templeArm = (from, yaw, el, far, dt) => {
    let was = ARM.from,
      fresh = !was || Math.hypot(was.x - from.x, was.z - from.z) > 3,
      e = (k) => 1 - Math.exp(-dt * k);
    // the steps of a stair, and where it begins and ends, do not shake the view
    if (fresh || TC.y === null || Math.abs(TC.y - from.y) > 1.5) TC.y = from.y;
    else TC.y += (from.y - TC.y) * e(7);
    if (!dt && !fresh) return ((from.y = TC.y), (from.x += ARM.x), (from.z += ARM.z), TC.a ?? el);
    ((ARM.from = { x: from.x, y: from.y, z: from.z }), (ARM.far = far), (ARM.in = ARM.high = ARM.up = 0));
    fresh && Object.assign(ARM, { x: 0, z: 0, tv: 0, ask: 0, side: null });
    from.y = TC.y;
    offWall(from, fresh ? 1 : dt);
    if (S.look_) ARM.hand = 0.6;
    else if (S.go) ARM.hand = Math.max(0, ARM.hand - dt);
    let mine = ARM.hand > 0 && !fresh,
      // `a` is the height the lens has now, `el` the one this place and the player ask for
      a = fresh || TC.a === null ? el : TC.a + (mine ? el - (TC.el ?? el) : 0),
      // where he will be, also how high: on a stair he goes up with it, and does not run into the stone
      rise = (t) => {
        let h = S.ky || 0, was = h;
        for (let k = 0.1; k <= t + 0.01; k += 0.1) h = jaStep(S.x + (S.mx || 0) * k, S.z + (S.mz || 0) * k, h) ?? h;
        return h - was;
      },
      up = [0.15, 0.3, 0.35, 0.5, 0.7, 0.8, 1.1, 1.4].reduce((o, t) => ((o[t] = S.go ? rise(t) : 0), o), {}),
      soon = (t) => ({ x: from.x + (S.mx || 0) * t, y: from.y + up[t], z: from.z + (S.mz || 0) * t }),
      way = (q, t = 0) => Math.min(freeWay(t ? soon(t) : from, yaw, q, far), hallRoom(yaw, t) / Math.max(0.15, Math.cos(q)));
    TC.el = el;
    // through the door of the hall: low and straight until the lens is in
    let door = S.ky > 3 && Math.abs(S.x - JA.X) < 6.6 && S.z < JA.Z - 3.2 && S.z > JA.Z - 11 && TC.lens > -3.6 && Math.cos(yaw) > 0.6 && !fresh;
    if (!mine && (ARM.ask -= dt) <= 0) {
      ARM.ask = 0.1;
      let best = 1 / 0;
      for (let k = 0; k < 13; k++)
        for (let q of k ? [el + k * 0.1, el - k * 0.1] : [el]) {
          if (q > 1.3 || q < Math.min(el, 0.06)) continue;
          // what lies between the lens and that height
          let r = way(q);
          if (S.go) r = Math.min(r, way(q, 0.35), way(q, 0.7) + 0.5);
          let cost = (far - r) * 0.5 + Math.max(0, 3 - r) * 1.5 + Math.abs(q - el) + Math.abs(q - TC.aim) * 0.3;
          cost < best - 1e-6 && ((best = cost), (TC.to = q), (ARM.room = r));
        }
      TC.aim = TC.to;
      // nowhere to hang at any height: round to the open side
      if (ARM.room > 1.7) TC.tight = 0;
      else if (++TC.tight > 2 && ARM.side == null) ((ARM.side = freeSide(from, yaw, a)), (TC.tight = 0));
    }
    if (door && !mine) TC.aim = TC.to = Math.min(el, 0.3);
    if (mine) TC.aim = clamp(a, LOWEST, 1.54);
    let now = way(a),
      goal = now;
    if (mine) ((ARM.tv = 0), (a = Math.max(a, LOWEST)));
    else if (fresh) ((a = TC.aim), (ARM.tv = 0), (now = goal = way(a)));
    else {
      // On the way to the new height it goes through free air only. Is a roof in between, it comes as close as that takes,
      // or waits below until he has walked on a little
      let least = 99;
      for (let k = 1; k < 7; k++) least = Math.min(least, way(a + ((TC.aim - a) * k) / 6));
      if (least > S.d * 0.8) goal = Math.min(goal, least);
      // waiting for that: no further away meanwhile, so the wait is short
      else if (Math.abs(TC.aim - a) > 0.2) goal = Math.min(goal, S.d);
      let v = clamp(ARM.tv + ((TC.aim - a) * 16 - ARM.tv * 8) * dt, -1.3, 1.3),
        n = way(a + v * dt + Math.sign(v) * 0.05);
      if (n < S.d - 0.1 && n < now && now > 1.8) ARM.tv *= 0.6;
      else ((ARM.tv = v), (a += v * dt), (now = way(a)), (goal = Math.min(goal, now)));
    }
    ((TC.a = a), (ARM.tilt = a - el), (ARM.tip = Math.max(0, LOWEST - el)));
    if (S.go) for (let t of [0.15, 0.3, 0.5, 0.7]) goal = Math.min(goal, Math.max(t > 0.4 ? 2.2 : 1.7, freeWay(soon(t), yaw + (S.turn || 0) * t, a, far)));
    // a column, a corner or the tip of a roof that only passes between the two moves nothing
    let clean = lensOk(from.x + Math.sin(yaw) * Math.cos(a) * S.d, from.y + Math.sin(a) * S.d, from.z + Math.cos(yaw) * Math.cos(a) * S.d, !1, 0.15);
    TC.past = now < S.d - 0.05 ? TC.past + dt : 0;
    if (clean && !fresh && TC.past > 0 && TC.past < 0.6) goal = S.d;
    // further away only if it can stay there: what comes in the next second counts too, otherwise it pumps in and out
    let later = goal;
    if (S.go && goal > S.d) for (let t of [0.8, 1.1, 1.4]) later = Math.min(later, way(a, t));
    if (fresh) S.d = now;
    else if (goal < S.d) S.d -= Math.min((door ? 9 : 6.5) * dt, (S.d - goal) * e(door ? 6 : 4.5));
    else if (later > S.d) S.d += Math.min(2.4 * dt, (later - S.d) * e(2.2));
    // never in a wall, not even for one picture
    clean || (S.d = Math.min(S.d, now));
    // a pinch out where the place or a wall keeps the lens nearer than he likes: the far view takes over from here (`zoomBy`)
    ((ARM.short = Math.min(now, far) < 3.4 * S.zoom - 0.3), (ARM.el = a));
    TC.lens = S.z - JA.Z + Math.cos(yaw) * Math.cos(a) * S.d;
    return a;
  };

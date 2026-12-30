// Inside a room the camera is not the street camera (ilkem, 30 December 2026: "it's not a street"). As soon as Lin comes
// in it glides to a place high up under the ceiling, inside the same room, and looks down at him. It hangs there and only
// turns after him; it moves along when he gets far away, and goes to another side when he comes right under it.
// x, z and half the width of every column of a hall, and of the posts along its platform
var COLUMNS = (x, a, b, p) => [...Array.from({ length: 16 }, (_, k) => [x - 14 + (k >> 1) * 4, k & 1 ? a : b, k & 1 ? 0.44 : 0.56]), ...Array.from({ length: 5 }, (_, k) => [x - 12 + k * 6, p, 0.18])],
  ROOMS = [
    // walls and ceiling as seen from inside; `h` is the ceiling, `y` where the lens hangs if not under it, `out` how many
    // open sides there are (south, then north) through which it may look in from outside. The temples of Suzhou add theirs
    { id: "cafe", x0: -18.95, x1: -7.05, z0: 67.2, z1: 71.95, h: 3.02 },
    { id: "super", x0: 23.05, x1: 28.35, z0: 1.05, z1: 8.95, h: 2.88 },
    { id: "wear", x0: 23.05, x1: 27.55, z0: -11.95, z1: -6.05, h: 2.88 },
    // hall and platforms together. `big`: a large room, so the lens hangs further away. `front`: open and high
    // there, so the lens may hang that far out in the entrance, under the edge of the roof, and needs no turn at the door
    { id: "station", x0: -129.3, x1: -100.7, z0: 33.6, z1: 47.7, h: 5.7, big: 1.35, front: 5.2, columns: COLUMNS(-115, 42, 48, 36.6) },
    { id: "sustation", x0: -14, x1: 14, z0: SU.z + 8.5, z1: SU.z + 21, h: 5.7, big: 1.35, front: 5.2, columns: COLUMNS(0, SU.z + 15, SU.z + 21, SU.z + 11.4) },
  ],
  RC = { room: null, k: 0, x: null, z: 0, y: 2.4, far: 5.2, side: null, low: 0, big: 1 },
  RC_NEAR = 1.7,
  roomOf = (id) => {
    let h = HOME[id];
    return (h.room ||= { id, x0: h.x - h.w / 2, x1: h.x + h.w / 2, z0: -h.d / 2, z1: h.d / 2, h: Math.min(h.h || 2.75, 4) });
  },
  // He is out of the door, but from the street the roof would still hide him: the lens stays inside and looks after him
  watchOut = (r) => {
    if (S.mode !== "third" || RC.x === null || S.look_ || RC.z > r.z1 || RC.z < r.z0) return !1;
    let dx = RC.x - S.x,
      dz = RC.z - S.z,
      d = Math.hypot(dx, dz),
      yaw = Math.atan2(dx, dz),
      far = 3.4 * S.zoom;
    if (d > 7.5 || roomHid(yaw, d)) return !1;
    ARM.from = { x: S.x, y: deck(S.x, S.z) + 1.16, z: S.z };
    return sightRoom(S.yaw, far) < far * 0.85;
  },
  roomHere = () => {
    if (S.cab || S.boat || S.into) return null;
    if (S.home) return roomOf(S.home);
    // in: a step past the door. out: a step outside it, so standing in the door never makes it go back and forth
    let within = (r, m) => S.x > r.x0 + m && S.x < r.x1 - m && S.z > r.z0 + m && S.z < r.z1 - m;
    if (RC.room && ROOMS.includes(RC.room) && (within(RC.room, -0.35) || watchOut(RC.room))) return RC.room;
    return ROOMS.find((r) => within(r, 0.3)) || null;
  },
  // how far the lens can be from Lin on that side before it touches a wall
  roomRay = (r, yaw) => {
    let s = Math.sin(yaw),
      c = Math.cos(yaw),
      m = 0.3,
      // through an open side it may look in from outside, less and less the deeper he goes in or away from the door
      past = (deep) => clamp(3.4 - 1.4 * deep - 2.4 * Math.max(0, Math.abs(S.x - (r.x0 + r.x1) / 2) - 0.5), 0, 3.4);
    return Math.max(0.05, Math.min(Math.abs(s) < 1e-4 ? 99 : ((s > 0 ? r.x1 - m : r.x0 + m) - S.x) / s, Math.abs(c) < 1e-4 ? 99 : ((c > 0 ? r.z1 + (r.front || 0) - m + (r.out ? past(r.z1 - S.z) : 0) : r.z0 + m - (r.out > 1 ? past(S.z - r.z0) : 0)) - S.z) / c));
  },
  // is his face or his chest behind something? Legs behind a shelf are normal in a shop
  roomHid = (yaw, d) => {
    let s = Math.sin(yaw) * d,
      c = Math.cos(yaw) * d,
      g = S.home ? 0 : deck(S.x, S.z);
    for (let h of [g + 1.4, g + 1.05]) for (let t = 0.3 / d; t < 0.97; t += 0.1 / d) if (AIRMAP.full(S.x + s * t, h + (RC.y - h) * t, S.z + c * t)) return !0;
    return !1;
  },
  // the furthest place on that side with Lin in sight: over a high shelf it has to hang closer
  roomFar = (r, yaw) => {
    let most = Math.min(RC.far * (r.big || 1), roomRay(r, yaw));
    if (!S.home) for (let d = most; d > 0.9; d -= 0.25) if (!roomHid(yaw, d)) return d < most ? Math.max(0.9, d - 0.3) : d;
    return S.home ? most : Math.min(most, 0.9);
  },
  // the side nearest to `yaw` with enough room to look at him from
  roomSide = (r, yaw) => {
    let best = null;
    for (let k = 0; k * 0.14 < PI; k++)
      for (let a of k ? [k * 0.14, -k * 0.14] : [0]) {
        // more than a quarter turn would put it in front of his face
        let cost = Math.abs(a) + Math.max(0, Math.abs(a) - 1.35) * 3 + Math.max(0, 3.6 * (r.big || 1) - roomFar(r, yaw + a)) * 1.3;
        (!best || cost < best.cost - 0.01) && (best = { a, cost });
      }
    return yaw + best.a;
  },
  doorTurn = (r, dt) => {
    if (Math.abs(S.x - (r.x0 + r.x1) / 2) > 1.3) return 0;
    let to = S.mz || 0,
      south = r.z1 - S.z < 2.2 && to > Math.abs(S.mx || 0),
      off = south ? angle(-S.yaw) : r.out > 1 && S.z - r.z0 < 2.2 && -to > Math.abs(S.mx || 0) ? angle(PI - S.yaw) : 9;
    return Math.abs(off) > 2 || !S.go ? 0 : clamp(off * 5, -2.8, 2.8) * dt;
  },
  // how much the view turns this step, or null when he is not in a room
  roomTurn = (dt) => {
    let r = roomHere(),
      was = S.yaw;
    if (r !== RC.room) {
      ((RC.room = r), (RC.x = null), (RC.side = null), (RC.low = 0), (RC.wait = 0), (RC.slow = null), (ARM.side = null), (S.turn = 0));
      if (r) {
        ((RC.y = r.y ?? r.h - 0.32), (RC.big = r.big || 1));
        // through a door in the dark: already there. Into an open shop: it glides
        if (S.home || Math.abs(S.x - (RC.lx ?? S.x)) + Math.abs(S.z - (RC.lz ?? S.z)) > 3) ((RC.k = 1), (S.yaw = roomSide(r, S.yaw)));
        else r.out || (RC.side = roomSide(r, S.yaw));
      } else ((ARM.from = null), S.home || (Math.abs(S.x - (RC.lx ?? S.x)) > 3 && (RC.k = 0)));
    }
    ((RC.lx = S.x), (RC.lz = S.z));
    if (!r) return null;
    if (S.mode !== "third") return ((RC.x = null), 0);
    if (RC.x !== null && (S.x < r.x0 || S.x > r.x1 || S.z < r.z0 || S.z > r.z1)) {
      // on his way out: the lens keeps its place
      ((RC.side = null), (S.yaw += clamp(angle(Math.atan2(RC.x - S.x, RC.z - S.z) - S.yaw), -3 * dt, 3 * dt)), (RC.d = Math.hypot(RC.x - S.x, RC.z - S.z)));
      return S.yaw - was;
    }
    if (S.look_ || RC.x === null) S.look_ && (RC.side = null);
    else if (RC.side === null) {
      // the lens hangs where it was and turns after him
      let dx = RC.x - S.x,
        dz = RC.z - S.z,
        d = Math.hypot(dx, dz);
      // a hall with open doors is wide enough to stay on the same side of him; in the doorway it lines up with the door
      if (r.out) {
        S.yaw += doorTurn(r, dt);
        // the first time he stands still between the four kings, the view turns slowly to two of them. Once a visit
        if (r.look && RC.wait >= 0 && Math.abs(S.z - (r.z0 + r.z1) / 2) < 1.6 && Math.abs(S.x - (r.x0 + r.x1) / 2) < 1.1) (RC.wait = S.go ? 0 : RC.wait + dt) > 0.5 && ((RC.wait = -1), (RC.slow = 1), (RC.side = S.yaw + (Math.sin(S.yaw) < -0.05 ? -1 : 1) * r.look));
      }       else d > 0.6 && (S.yaw += clamp(angle(Math.atan2(dx, dz) - S.yaw), -3 * dt, 3 * dt));
      // right above him, or squeezed in, for a moment: another side
      let far = roomFar(r, S.yaw);
      RC.low = far < RC_NEAR ? RC.low + dt * (far < 1.2 ? 4 : 1) : 0;
      if (RC.low > 0.25) {
        // only for a side that is really better, so it never fidgets in a corner
        let yaw = roomSide(r, S.yaw);
        ((RC.low = r.out ? 0 : -0.5), roomFar(r, yaw) > far + 0.4 && (RC.side = yaw));
      }
    }
    // first through the door behind him, then to the side
    if (RC.slow && (S.go || RC.side === null)) RC.side = RC.slow = null;
    if (RC.side !== null && RC.k > 0.5) {
      let off = angle(RC.side - S.yaw),
        fast = RC.slow ? 1.2 : r.out ? clamp(8 / RC.d, 2.6, 6) : 4;
      Math.abs(off) < 0.01 ? (RC.side = null) : (S.yaw += clamp(off * 6, -fast, fast) * dt);
    }
    // never nearer than it has to be, never further than the player wants
    let room = roomFar(r, S.yaw),
      d = RC.x === null || RC.side !== null || S.look_ || r.out ? room : clamp(Math.hypot(RC.x - S.x, RC.z - S.z), Math.min(room, 2.8 * (r.big || 1)), room);
    // closer at once, back again calmly
    RC.d = RC.d === void 0 || RC.x === null ? d : RC.d + Math.max((d - RC.d) * (1 - Math.exp(-dt * (d < RC.d ? 12 : r.out ? 5 : 3))), r.out ? -13 * dt : -99);
    RC.d = Math.min(RC.d, roomRay(r, S.yaw));
    ((RC.x = S.x + Math.sin(S.yaw) * RC.d), (RC.z = S.z + Math.cos(S.yaw) * RC.d));
    return S.yaw - was;
  },
  // two fingers in a room: up and down changes the height, a pinch the distance. The street keeps its own
  roomFingers = (dy, k) => {
    RC.y = clamp(RC.y + dy * 0.008, 1.3, RC.room.h - 0.32);
    RC.far = clamp(RC.far * k, 2.4, 9);
  },
  // From the street view (k = 0) to the room view (k = 1): the lens comes down first and then follows through the door.
  // Where a roof or a wall would fill the picture on the way, that part of the way is left out.
  roomView = (dt, v) => {
    let to = RC.room ? 1 : -1;
    RC.k = clamp(RC.k + (to * dt) / 0.6, 0, 1);
    if (!RC.k) return v;
    let y = deck(S.x, S.z) + 0.92,
      d = RC.d || 2.8,
      high = v.y + Math.sin(v.el) * v.d,
      wide = Math.cos(v.el) * v.d,
      mix = (a, b, k) => a + (b - a) * k * k * (3 - 2 * k),
      at = (k) => {
        let up = mix(high, RC.y, Math.min(1, k * 1.7)),
          far = mix(wide, d, clamp(k * 1.5 - 0.5, 0, 1)),
          eye = mix(v.y, y, k);
        return { y: eye, el: Math.atan2(up - eye, far), d: Math.hypot(far, up - eye), fov: mix(v.fov, 66, k), size: mix(v.size, clamp(RC.far, 2.4, 5.2) * RC.big, k), far, up };
      },
      shut = (q) => {
        let s = Math.sin(S.yaw) * q.far,
          c = Math.cos(S.yaw) * q.far;
        for (let t = 0.3 / q.d; t <= 1.02; t += 0.1 / q.d) if (AIRMAP.full(S.x + s * t, y + 0.38 + (q.up - y - 0.38) * t, S.z + c * t)) return !0;
        return !1;
      },
      q = at(RC.k);
    if (!S.home) while (RC.k > 0 && RC.k < 1 && shut(q)) ((RC.k = clamp(RC.k + to * 0.04, 0, 1)), (q = at(RC.k)));
    return RC.k ? q : v;
  };

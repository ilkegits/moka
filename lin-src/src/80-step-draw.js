var // does the line from a to b go through the box? gives the place where it enters
  through = (s, a, b, r) => {
    let t0 = 0,
      t1 = 1;
    for (let [p, q, lo, hi] of [[a.x, b.x, s[0] - r, s[1] + r], [a.y, b.y, s[2], s[3] + 0.5], [a.z, b.z, s[4] - r, s[5] + r]]) {
      let d = q - p;
      if (Math.abs(d) < 1e-6) {
        if (p < lo || p > hi) return -1;
        continue;
      }
      let u = (lo - p) / d,
        w = (hi - p) / d;
      (u > w && ([u, w] = [w, u]), (t0 = Math.max(t0, u)), (t1 = Math.min(t1, w)));
      if (t0 > t1) return -1;
    }
    return t0;
  },
  // a tree in the way goes as a whole, crown and trunk: half a tree leaves loose leaves in the air
  treesAway = (to, y, dt) => {
    if (to && !treePairs) {
      treePairs = [];
      for (let k = 1; k < SOLIDS.length; k++) TREES.has(SOLIDS[k]) && TREES.has(SOLIDS[k - 1]) && SOLIDS[k][2] === 0 && SOLIDS[k - 1][2] > 0 && treePairs.push({ c: SOLIDS[k - 1], t: SOLIDS[k], w: 0 });
    }
    let gone = [];
    for (let q of treePairs || []) {
      let x = (q.t[0] + q.t[1]) / 2,
        z = (q.t[4] + q.t[5]) / 2;
      q.w = to && [1.5, 0.8, 0.2].some((h) => through(q.c, { x: S.x, y: y + h, z: S.z }, to, 0.3) >= 0 || through(q.t, { x: S.x, y: y + h, z: S.z }, to, 0.15) >= 0) ? 0.3 : q.w - dt;
      q.w > 0 && gone.push([Math.hypot(x - S.x, z - S.z), x, z, (q.c[1] - q.c[0]) / 2, q.t[3]]);
    }
    // what is small and stands free fades too, instead of pushing the lens away
    for (let q of AIRMAP.props) {
      if (!to) { q.f = 0; continue; }
      let far = Math.hypot(q.x - S.x, q.z - S.z);
      if (far > 12) { q.f = 0; continue; }
      let box = [q.x - q.w, q.x + q.w, 0, q.h, q.z - q.w, q.z + q.w];
      q.t = [1.5, 0.8, 0.2].some((h) => through(box, { x: S.x, y: y + h, z: S.z }, to, 0.2) >= 0) ? 0.35 : q.t - dt;
      q.f = clamp(q.f + (q.t > 0 ? dt : -dt) * 5, 0, 1);
      let k = Math.round(q.f * 4);
      k && gone.push([far, q.x, q.z, -(q.w + 0.12 + 10 * k), q.h + 0.4]);
    }
    // the columns of a station fade the same way, only the one that is in between
    for (let r of ROOMS)
      if (r.columns && S.x > r.x0 - 12 && S.x < r.x1 + 12 && S.z > r.z0 - 12 && S.z < r.z1 + 12)
        for (let q of r.columns) {
          let [x, z, w] = q,
            box = [x - w, x + w, 0, r.h, z - w, z + w];
          q.t = to && [1.5, 0.8, 0.2].some((h) => through(box, { x: S.x, y: y + h, z: S.z }, to, 0.3) >= 0) ? 0.3 : (q.t || 0) - dt;
          q.f = clamp((q.f || 0) + (q.t > 0 ? dt : -dt) * 5, 0, 1);
          let k = Math.round(q.f * 4);
          k && gone.push([Math.hypot(x - S.x, z - S.z), x, z, -(w + 10 * k), r.h + 0.3]);
        }
    gone.sort((a, b) => a[0] - b[0]);
    TREEGONE.value.forEach((v, k) => (gone[k] ? v.set(...gone[k].slice(1)) : v.set(0, 0, 0, 0)));
  },
  treePairs;
var angle = (i) => Math.atan2(Math.sin(i), Math.cos(i)),
  // The camera belongs behind the back. While he walks it swings there at an even pace, however he turned;
  // while he stands it stays where it is, so his face can be looked at. Two fingers win for a moment.
  follow = (i, head) => {
    // as long as two fingers are on the glass nothing else turns the camera
    S.look_ = S.hands?.size > 1 ? 0.8 : Math.max(0, (S.look_ || 0) - i);
    let off = head === null ? 0 : angle(head - PI - S.yaw),
      by = roomTurn(i),
      inside = by !== null;
    if (S.mode !== "third") return (S.turn = 0);
    if (inside); // the room camera has turned already
    else if (S.look_) ((ARM.side = null), (by = (S.turn = (S.turn || 0) * Math.exp(-i * 12)) * i));
    else by = swing(off, i);
    inside || (S.yaw += by);
    if (stick.id === null || stick.fx === void 0) return;
    // a finger that keeps still means straight on: the hidden stick turns along with the camera
    let x = stick.fx - stick.ox,
      y = stick.fy - stick.oy,
      far = Math.hypot(x, y),
      way = Math.atan2(x, -y) + by,
      ease = far > 54 && !S.look_ ? far + (54 - far) * (1 - Math.exp(-i * 2.5)) : far;
    ((stick.ox = stick.fx - Math.sin(way) * ease), (stick.oy = stick.fy + Math.cos(way) * ease));
  };
// The sun, straight over Lin and as far away as the highest houses need: it used to hang 12 m away, so that the shadow of a tall house
// was cut off in the middle of the street, and the cut jumped with every few steps. It moves in whole dots of the shadow picture,
// so no edge of a shadow shivers while he walks.
var SUNWIDE = 16,
  SUNAXES = (() => { let d = v3(4.6, 10, 5.4).normalize(), x = v3(0, 1, 0).cross(d).normalize(); return { d, x, y: d.clone().cross(x) }; })(),
  sunOver = (px, pz) => {
    let { d, x, y } = SUNAXES, dot = (SUNWIDE * 2) / 2048, p = v3(px, 0, pz), a = p.dot(x), b = p.dot(y);
    (p.addScaledVector(x, Math.round(a / dot) * dot - a).addScaledVector(y, Math.round(b / dot) * dot - b), SUN.target.position.copy(p), SUN.position.copy(p).addScaledVector(d, 95));
    return [Math.round(px * 20), Math.round(pz * 20)];
  };
function step(i) {
  let first = S.mode === "first",
    a = (S.mode === "third" || first) && !S.climb && !S.fall && !(BALL.shot && BALL.has), // his feet stay where they are until the ball is gone
    n = 0,
    head = null; // where the player wants to go, as a direction in the world
  if (a && stick.id !== null && stick.fx !== void 0) {
    let x = stick.fx - stick.ox,
      y = stick.fy - stick.oy,
      far = Math.hypot(x, y);
    ((n = Math.min(1, far / 46)), n > 0.16 && (head = PI + S.yaw - Math.atan2(x, -y)));
  }
  if (a && !first && (keys.l || keys.r || keys.u || keys.d)) {
    // keys: left and right steer like a bicycle, down turns around once and then keeps going
    let side = (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
    keys.d && !S.back ? (S.steer = S.r + PI) : !S.keyed && (S.steer = keys.u ? S.yaw + PI : S.r);
    ((S.back = keys.d ? 1 : 0), (S.keyed = 1), (S.steer -= side * i * (S.keySide === side ? 2.6 : 5)), (S.keySide = side), (head = S.steer), (n = 1));
  } else ((S.keyed = 0), (S.back = 0), (S.keySide = 0));
  if (first) {
    let e = head === null ? (keys.r ? 1 : 0) - (keys.l ? 1 : 0) : Math.sin(PI + S.yaw - head) * n,
      t = head === null ? (keys.u ? 1 : 0) - (keys.d ? 1 : 0) : Math.cos(PI + S.yaw - head) * n;
    n = Math.min(1, Math.hypot(e, t));
    n > 0.16 && ((head = PI + S.yaw - Math.atan2(e * 0.3, t)), t > -0.5 && (S.yaw -= e * 1.7 * i));
  }
  let s = Math.max(stick.push, keys.run ? 1 : 0),
    going = a && head !== null && n > 0.16;
  S.go = 0;
  let r = going ? (S.bike ? (S.bike.v || BIKE_SPEED) * (0.78 + 0.1 * n + 0.12 * s) : 0.8 + (bo - 0.8) * n + (Xm * (perk() > 4 ? 1.12 : 1) * (S.full > (S.T || 0) ? 1.14 : 1) - bo) * s * Math.min(1, n * 1.4)) : 0;
  (stepPup(S.T || 0, i),
    (S.v = S.bike ? Math.max(0, S.v + (r - S.v) * Math.min(1, i * (r ? 4 : 5))) : r ? Math.max(0.8, S.v + (r - S.v) * Math.min(1, i * 9)) : 0),
    (S.run += ((S.v > bo ? (S.v - bo) / (Xm - bo) : 0) - S.run) * Math.min(1, i * 7)));
  S.gait = !S.bike && S.run > (S.gait ? 0.25 : 0.4) ? 8 : 0; // which eight drawings: walking or running
  // a bike rolls where it points, and points where you steer
  if (S.bike && going) S.r += clamp(angle(head - S.r), -3.4 * i, 3.4 * i);
  if (going || (S.bike && S.v > 0.4)) {
    let to = S.bike ? S.r : head,
      f = Math.sin(to),
      g = Math.cos(to),
      _ = S.v * i,
      m = Math.ceil(_ / 0.08),
      d = _ / m,
      p = S.x,
      x = S.z;
    for (let I = 0; I < m; I++)
      (clear(S.x + f * d, S.z + g * d) ? ((S.x += f * d), (S.z += g * d)) : clear(S.x + f * d, S.z) && Math.abs(f) > 0.2 ? (S.x += f * d) : clear(S.x, S.z + g * d) && Math.abs(g) > 0.2 ? (S.z += g * d) : roundPost(f, g, d, clear)), jaFeet();
    let C = Math.hypot(S.x - p, S.z - x);
    ((S.mx = (S.x - p) / i), (S.mz = (S.z - x) / i));
    if (C > _ * 0.15) {
      let I = Math.floor(S.ph * 2);
      ((S.dist += C), (S.ph += C / (S.bike ? 4.2 : ig + 0.75 * S.run)), (S.go = 1), !S.bike && Math.floor(S.ph * 2) !== I && footstep());
    } else S.bike && (S.v *= 0.6);
    S.bike || (S.r += angle(head - S.r) * (1 - Math.exp(-i * 13)));
  }
  { let d = overEdge(); d && fallIn(d); }
  S.sail && S.sail(i);
  stepSplash(i);
  stepBike();
  stepRules();
  stepHoops(i);
  S.climb || follow(i, going && !first ? head : null);
  (jaFeet(), ktFeet(i));
  let o = FOLK.lin;
  (o.position.set(S.x, (S.bike ? 0.3 : S.lie || 0) + (S.dip || 0) + (S.hop || 0) + deck(S.x, S.z), S.z), o.rotation.set(S.tip ? S.tip : S.go && !S.bike ? 0.24 * S.run : S.bike ? 0.1 : 0, S.r, 0, "YXZ"));
  {
    let h = null,
      c = 9;
    if (a)
      for (let u of SPOTS) {
        if (!shown(u) || (u.up || 0) !== (S.up || 0) || (JA.on && !u.up && Math.abs(hill(...u.at()) - S.ky) > 1)) continue;
        let [f, g] = u.at(),
          _ = Math.hypot(S.x - f, S.z - g) + (u.id === "passer" ? 0.5 : 0); // whoever has a name comes first
        if (u.first && _ < u.r) _ -= 0.7; // what you are in the middle of
        if (u.id === "hail") _ = 8.5; // and everybody before a taxi that drives by
        _ < u.r && _ < c && ((h = u), (c = _));
      }
    h !== S.near && ((S.near = h), actLabel(h));
  }
  !S.told && S.dist > 1.6 && ((S.told = 1), guide());
  stepPin();
  stepSpot(i);
  let l = target(),
    own = pinGoal(),
    far = "";
  if (((arrow.visible = a && !!l && !l.rest && !!l.inn === !!S.home), l)) {
    let [h, c] = l.at();
    S.at = [h, (l.id === "doudou" ? 1.1 : 2) + (l.high || deck(h, c)), c];
    let u = Math.round(Math.hypot(S.x - h, S.z - c));
    far = arrow.visible && !S.home && S.told && u > 3 ? (!own && NAV.html) || `${u} m` : "";
    S.race && (far = `${Math.ceil(S.race.t)} s`);
    S.clock && (far = clockText());
    S.cr && (far = `${Math.ceil(S.cr.t)} s`);
  } else far = S.heat ? heatText() : S.cr ? `${Math.ceil(S.cr.t)} s` : S.race ? `${Math.ceil(S.race.t)} s` : S.clock ? clockText() : "";
  // with a pin, the line at the top is the blue way to it
  let blue = !!own && !S.home && S.told;
  blue && (far = NAV.html || `${Math.round(Math.hypot(S.x - own.at()[0], S.z - own.at()[1]))} m`);
  (far !== S.far || blue !== S.blue) && ((S.far = far), (S.blue = blue), (el("#far").innerHTML = far), el("#far").classList.toggle("pin", blue));
  stepNav(i, S.up || JA.on || S.climb ? null : own || (arrow.visible ? l : null));
  drawMini(i);
  S.told && (ib.t += i);
  for (let h of walkers)
    (h.step(i, a ? (S.near && walkers.find((c) => c.id === S.near.id)) || null : S.busy, [...others(), S], (x, z) => walkable(x, z) && carFree(x, z, h.x, h.z, 1)),
      h.g.position.set(h.x, (h.wheels ? 0.3 : 0) + deck(h.x, h.z), h.z),
      h !== S.busy && (h.g.rotation.y = h.r));
  stepTown(i);
  stepCity(i, performance.now() / 1e3);
  stepBox(i);
  stepHeat(i);
  stepCourier(i);
  stepKite(i);
  stepSchool(i);
  stepHand(i);
  stepWants(i);
  stepTwin(i);
  stepPhone(i);
  stepTraffic(i);
  stepTaxi(i);
  sailBoats(i);
  stepCreek(i);
  (WATER && (WATER.position.x = ((Math.floor((S.T || 0) * 5) / 5) * 0.22) % 4), (CLOUDS.rotation.y += i * 0.0045), CLOUDS.position.set(S.x, 0, S.z));
}
// hands on the handlebar: turns an arm around its shoulder
function reach(m, on) {
  m.geometry.boundingBox || m.geometry.computeBoundingBox();
  let y = m.geometry.boundingBox.max.y - 0.05,
    a = on ? -0.95 : 0;
  (m.rotation.x = a), (m.position.z = -y * Math.sin(a)), (m.position.y = on ? y - y * Math.cos(a) : 0);
}
function pose(i) {
  let e = Math.floor(i * 6) / 6;
  for (let s in FOLK) {
    let { P: a } = FOLK[s],
      r = FOLK[s].walk,
      o = e + FOLK[s].ph,
      l = o % 1.3 < 0.65 ? 0 : -PX,
      h = o % 3.4 > 3.2,
      c = l,
      u = 0;
    if (s === "lin") {
      let f = S.go ? S.gait + (Math.floor(S.ph * 8) % 8) : -1,
        cup = S.cup && !ballHands();
      (FRAMES.forEach((g, _) => {
        ((g.legs.visible = _ === f), (g.armL.visible = _ === f), (g.armR.visible = _ === f && !cup));
      }),
        (a.legs.visible = a.armL.visible = f < 0),
        (a.armR.visible = f < 0 && !cup),
        (cupArm.visible = !!cup),
        f >= 0 && (c = FRAMES[f].y));
      for (let g of FRAMES) g.armL.position.y = g.armR.position.y = g.legs.position.y = g.y;
      ((cupArm.position.y = a.body.position.y = c), f < 0 && (a.body.position.y = 0));
      // eating: the whole arm goes up, around the shoulder
      {
        let k = lift(i) * 0.85;
        cupArm.geometry.boundingBox || cupArm.geometry.computeBoundingBox();
        let y = cupArm.geometry.boundingBox.max.y - 0.05;
        ((cupArm.rotation.x = -k), (cupArm.position.z = y * Math.sin(k)), (cupArm.position.y += y - y * Math.cos(k)));
      }
    }
    if (
      (MOUTHS[s] && ((u = S.speak === s && Math.floor(i * 7) % 2), (MOUTHS[s].visible = !!u), (MOUTHS[s].position.y = c)),
      s === "clerk" && ((clerkArm.position.y = c), (a.armR.visible = !!S.give), (clerkArm.visible = !S.give)),
      r)
    ) {
      let f = r.go ? (r.fast ? 8 : 0) + (Math.floor((r.dist / (r.fast ? ig + 0.75 : ig)) * 8) % 8) : -1;
      (r.fr.forEach((g, _) => {
        g.legs.visible = g.armL.visible = g.armR.visible = _ === f;
      }),
        (a.legs.visible = a.armL.visible = a.armR.visible = f < 0),
        f >= 0 && (c = FRAMES[f].y),
        (a.body.position.y = f < 0 ? 0 : c),
        MOUTHS[s] && (MOUTHS[s].position.y = c));
    }
    ((a.head.position.y = a.shut.position.y = c), (a.armL.position.y = a.armR.position.y = c), (a.head.visible = !h && !u), (a.shut.visible = h && !u));
    s === "lin" && ballArms(a, c);
    let rides = s === "lin" ? !!S.bike : !!r?.wheels;
    if (rides || a.ride) {
      a.ride = rides;
      reach(a.armL, rides);
      reach(a.armR, rides);
      if (rides) {
        for (let g of s === "lin" ? FRAMES : r.fr) (g.armL.visible = g.armR.visible = !1), (g.legs.position.y = 0);
        (a.armL.visible = a.armR.visible = !0), (a.body.position.y = a.head.position.y = a.shut.position.y = 0);
      }
    }
  }
  LAMPS.forEach((s, a) => {
    s.rotation.z = (0.07 * Math.round(Math.sin(e * 1.4 + a * 1.7) * 2)) / 2;
  });
  {
    let s = DOUDOU.d,
      lost = dogState();
    (s.G.visible = s.blob.visible = lost !== 2), (DOUDOU.rope.visible = !lost);
    s.pose(DOUDOU.w.go && !lost ? Math.floor((DOUDOU.w.dist / 0.62) * 4) % 4 : -1, i);
    let a = DOUDOU.w,
      r = a.g.rotation.y,
      o = -0.42,
      l = 0.5,
      h = a.x + Math.cos(r) * o + Math.sin(r) * l,
      c = a.z - Math.sin(r) * o + Math.cos(r) * l;
    (lost && ((h = DOG[0]), (c = DOG[1]), (r = Math.sin(i * 0.7) * 0.6)), s.G.position.set(h, 0, c), (s.G.rotation.y = r));
    let u = a.x - Math.cos(r) * 0.2 + Math.sin(r) * 0.08,
      f = a.z + Math.sin(r) * 0.2 + Math.cos(r) * 0.08,
      g = h + Math.sin(r) * 0.1,
      _ = c + Math.cos(r) * 0.1;
    (DOUDOU.rope.position.set((u + g) / 2, 0.51, (f + _) / 2), DOUDOU.rope.lookAt(g, 0.28, _), (DOUDOU.rope.scale.z = Math.hypot(u - g, f - _, 0.46)));
    for (let m of walkers) m.blob.position.set(m.x, 0.008 + deck(m.x, m.z), m.z);
    (s.blob.position.set(h, 0.008, c), (s.blob.rotation.z = r));
  }
  {
    let [s, a, r] = S.at;
    arrow.position.set(s, a + (Math.floor(i * 2.5) % 2) * PX * 3, r);
  }
  arrow.rotation.y = (Math.floor(i * 5) * PI) / 8;
  drawNav(i);
  let t = S.mode === "third" || S.mode === "first",
    n = [0, 1, 2, 1][Math.floor(i * 4) % 4];
  (rings.forEach((s) => {
    let a = t && marked(s.p) && !!s.p.inn === !!S.home;
    if (
      (s.m.forEach((r, o) => {
        r.visible = a && o === n;
      }),
      a)
    ) {
      let [r, o] = s.p.at(),
        l = (s.p.floor || 0.024) + deck(r, o);
      s.m.forEach((h) => h.position.set(r, l, o));
    }
  }),
    vd.forEach((s, a) => {
      let r = ((Math.floor(i * 6) / 6) * 0.32 + a / vd.length) % 1;
      (s.position.set(-12.6 + Math.sin(r * 9 + a) * 0.16 * r, 1.05 + r * 1.9, -6 + Math.cos(r * 7 + a * 2) * 0.1), s.scale.setScalar(0.35 + r * 1.1), (s.visible = r < 0.9));
    }));
  {
    let s = Math.max(0, 1 - (i - S.rang) / 3);
    BELL.rotation.x = s * 0.16 * Math.sin((i - S.rang) * 7);
  }
  S.T = i;
  stepNight(clamp(i - (NIGHT.t ?? i), 0, 0.1));
  NIGHT.t = i;
}
// the small lives: carp, Doudou when he is lost, Kai on his way to Yu Garden
function stepTown(i) {
  let t = S.T || 0;
  if (!S.home) for (let k of KOI) {
      if ((k.x - S.x) ** 2 + (k.z - S.z) ** 2 > 2500) continue;
      let a = t * k.v * 0.5 + k.p;
      (k.g.position.set(k.x + Math.cos(a) * k.r * 1.5, 0.055, k.z + Math.sin(a) * k.r), (k.g.rotation.y = -a));
    }
  // what is too far away to be seen well does not have to be drawn
  let all = S.mode === "view" || S.mode === "map",
    close = (x, z, r) => all || (!S.home && (x - S.x) ** 2 + (z - S.z) ** 2 < r * r);
  { let on = close(56, -306, 45); on && stepSmoke(t); for (let q of SMOKE) q.m.visible = on && v3().setFromMatrixPosition(q.m.matrixWorld).distanceTo(cam.position) > (S.d || 0) + 1; }
  for (let b of BIKES) b.g && (b.g.visible = b === S.bike ? S.mode !== "first" : close(b.x, b.z, 60));
  for (let n in FOLK) { let p = FOLK[n].position; n === "lin" || (inRooms(p.x, p.z) ? (FOLK[n].visible = !!S.home) : FOLK[n].visible = close(p.x, p.z, 60)); }
  if (S.guests && S.mode !== "talk") {
    let q = FOLK.qing;
    (q.position.set(S.guests[0], 0, S.guests[1]), (q.rotation.y = S.guests[2]), (S.guests = null), FOLK.bro.position.set(HOME.li.x + 1.15, -0.3, -0.95), (FOLK.bro.rotation.y = -0.75), pets());
  }
  // the flag on the river cafe, and its barista: the same one as on Anfu Road, always in the cafe where you are
  if (FLAG && Math.floor(t * 8) !== S.wind && close(FLAG.position.x, FLAG.position.z, 60)) {
    S.wind = Math.floor(t * 8);
    let p = FLAG.geometry.attributes.position;
    for (let k = 0; k < p.count; k++) { let u = 1 + p.getX(k); p.setZ(k, Math.sin(S.wind * 0.55 - u * 2.6) * 0.13 * u); }
    p.needsUpdate = !0;
  }
  if (S.mode !== "talk" && S.bar !== atRiver()) { S.bar = atRiver(); let [x, z] = spotOf("cafe").mid(0.22, -1.4); ((FOLK.barista.position.x = x), (FOLK.barista.position.z = z), (FOLK.barista.rotation.y = S.bar ? 0 : PI / 2)); }
  // two trains take turns, once a minute. Track 1: Beijing, stands 30 s. Track 2: Suzhou, then Hangzhou, stands while track 1 is empty.
  // The boards count the minutes to the moment a train stops, so they are always true: 1 or 2 (0 means it stands there now)
  if (TRAIN) {
    let u = t % 60,
      slide = (stop, go) => (u < stop - 8 || u > go + 8 ? -62 : u < stop ? -(((stop - u) / 8) ** 2) * 62 : u < go ? 0 : -(((u - go) / 8) ** 2) * 62),
      one = u < 45 ? slide(0, 30) : slide(60, 90),
      two = slide(40, 46),
      n = Math.floor((t - 40) / 60) + 1, // the next train on track 2: even ones go to Suzhou
      here = u >= 40 && u < 46,
      su = n % 2 ? 2 : 1,
      now = `${here}${n % 2}${u < 30}${u > 54 || u < 8}`,
      x = one > -62 && one ? one : two;
    if (!S.rails) ((TRAIN.position.x = 272 + one), (S.railed = u > 29.5 && u < 59.9));
    if (S.rails !== 2) TRAIN2.position.x = 272 + two;
    S.rails !== 2 && now !== S.board && ((S.board = now), setBoards([here && su === 2 ? 0 : su, here && su === 1 ? 0 : 3 - su, u < 30 ? 0 : 1], (u >= 40 && u < 56 ? su === 2 : su === 1) ? "to_su" : "to_hang"));
    !S.rails && x && x > -40 && Math.hypot(S.x - 272, S.z - -268.1) < 45 && Math.floor(t * 6) !== S.clack && ((S.clack = Math.floor(t * 6)), noise(0, 180, 0.05, 0.09));
  }
  if (S.home === "hot") for (let q of STEAM) { let u = (Math.floor(t * 8) / 8 * 0.4 + q.k * 0.25) % 1; q.m.position.set(q.x + Math.sin(u * 7 + q.k) * 0.1, 1 + u * 0.9, q.z + Math.cos(u * 5 + q.k * 2) * 0.06); q.m.scale.setScalar(0.5 + u); }
  // once over the bridge, from one side to the other
  if (Math.abs(S.z - BRIDGE.z) < 4 && S.x > BRIDGE.a - 9 && S.x < BRIDGE.b + 9) {
    let side = S.x < BRIDGE.a + 1.2 ? 1 : S.x > BRIDGE.b - 1.2 ? 2 : 0;
    side && (S.bank && S.bank !== side && S.over && did("bridge"), (S.bank = side), (S.over = 0));
    side || (S.over = 1);
  } else S.over = 0;
  // Dali waits on the platform, then sits in the restaurant
  let dali = Q.lv === 9 ? (Q.st === 1 || Q.st === 2 ? 1 : Q.st === 3 ? 2 : 0) : Q.lv > 9 ? 3 : 0;
  if (S.dali !== dali && S.mode !== "talk") {
    S.dali = dali;
    let [x, y, z, r] = [[-300, 0, 0, 0], [277.6, 0, -261, 0.3], [HOME.hot.x, -0.28, -3.3, 0], [266, 0, -244.6, 0]][dali];
    (FOLK.dali.position.set(x, y, z), (FOLK.dali.rotation.y = r), (S.sh = ""));
  }
  let k = FOLK.kai,
    want = Q.ph.kai === 1 ? 2 : Q.lv === 4 && Q.st > 1 ? (Q.st > 5 ? 2 : 1) : 0;
  if (S.kai !== want && S.mode !== "talk") {
    S.kai = want;
    let [x, z, r] = [[25.2, -7.1, -1.9], [88.4, -12.1, 1.9], [77.5, -13.7, 2.6]][want];
    (k.position.set(x, 0, z), (k.rotation.y = r), (S.sh = ""));
  }
}
var rings = [],
  vd = [],
  ib = { t: 0 },
  arrow,
  DOUDOU,
  walkers = [],
  fovFor = (i) => (fr / Ma < 0.5625 ? (2 * Math.atan(Math.tan((i * PI) / 360) * Math.min(1.25, 0.5625 / (fr / Ma))) * 180) / PI : i);
// looking up at the Buddha, then down to the floor, and up again
function bowView(i) {
  let k = clamp((i - S.bow) / 1.4, 0, 1),
    d = Math.sin(k * PI) ** 1.5;
  (cam.position.set(S.cam[0], S.cam[1] - d * 0.62, S.cam[2] - d * 0.25), cam.lookAt(S.look[0], S.look[1] - d * 3.4, S.look[2] + d * 3.2));
}
// While a building is between him and the lens, Lin (and his bike) show through it as a plain shape. The building itself stays whole.
var SHAPE = {
  scene: new THREE.Scene(),
  pool: [],
  mat: new THREE.ShaderMaterial({
    depthWrite: !1,
    depthFunc: THREE.GreaterDepth,
    // measured as if he stood 0.9 m nearer: his own arms, or a railing next to him, are not "in between"
    vertexShader: "void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;vec4 q=projectionMatrix*vec4(p.xy,min(p.z+.9,-.1),1.);gl_Position.z=q.z/q.w*gl_Position.w;}",
    fragmentShader: "void main(){if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.)discard;gl_FragColor=vec4(.96,.9,.78,1.);}",
  }),
  draw() {
    if (S.mode !== "third" || S.home || S.cab || !FOLK.lin.visible) return;
    let c = cam.position,
      y = deck(S.x, S.z) + (S.lie || 0),
      l = Math.hypot(c.x - S.x, c.y - y - 1, c.z - S.z),
      shut = [1.4, 0.9, 0.4].some((h) => {
        for (let t = 0.9; t < l; t += 0.12) {
          let q = t / l;
          if (AIRMAP.full(S.x + (c.x - S.x) * q, y + h + (c.y - y - h) * q, S.z + (c.z - S.z) * q)) return !0;
        }
      });
    if (!shut) return;
    let n = 0;
    for (let g of [FOLK.lin, S.bike?.g])
      g?.traverseVisible((m) => {
        if (!m.isMesh) return;
        let q = (this.pool[n] ||= Object.assign(new THREE.Mesh(m.geometry, this.mat), { matrixAutoUpdate: !1, matrixWorldAutoUpdate: !1, frustumCulled: !1 }));
        (q.parent || this.scene.add(q), (q.geometry = m.geometry), q.matrixWorld.copy(m.matrixWorld), (q.visible = !0), n++);
      });
    for (; n < this.pool.length; n++) this.pool[n].visible = !1;
    gl.render(this.scene, cam);
  },
};
var youArrow;
function draw(i) {
  cam.userData.near ??= cam.near;
  let e = FOLK.lin;
  ((e.visible = !0), (HANDS.visible = !1), pose(i));
  let t,
    n,
    inRoom = !1;
  /third|end|test|log|map|ride/.test(S.mode) && !S.face ? 0 : treesAway(null, 0, 1);
  if (
    (hr !== !!S.home &&
      ((hr = !!S.home),
      (ng.value = hr ? 1 : 0),
      (CLOUDS.visible = !hr),
      OUTSIDE.forEach((h) => {
        h.visible = !hr;
      }),
      gl.setClearColor(new THREE.Color().setRGB(0.165, 0.102, 0.118, THREE.LinearSRGBColorSpace), 1),
      INSIDE.forEach((h) => {
        h.visible = hr;
      }),
      LAMPS.forEach((h) => {
        h.visible = !0;
      })),
    S.mode === "first")
  ) {
    let h = S.el - 0.1;
    ((t = fovFor(62)), (e.visible = !1));
    let c = S.go ? Math.floor(S.ph * 8) % 8 : -1,
      u = 1.42 + (c < 0 ? 0 : FRAMES[c].y * 0.4);
    ((HANDS.visible = !0), HANDS.position.set(S.x, u, S.z), (HANDS.rotation.y = S.yaw + PI));
    for (let [f, g] of [
      [HANDS.l, 0.5],
      [HANDS.r, 0],
      [HANDS.c, 0],
    ]) {
      let _ = c < 0 ? 0 : Math.cos(2 * PI * (c / 8 + g));
      ((f.visible = f === HANDS.c ? !!S.cup && !ballHands() : ballHands() ? !!BALL.has : c >= 0 && _ > -0.3 && !(f === HANDS.r && S.cup)),
        f.scale.setScalar(0.6),
        f.position.set(f === HANDS.l ? -0.062 : 0.062, f === HANDS.c ? -0.19 + Math.round(_) * PX : -0.25 + Math.round(_ * 7) * PX, f === HANDS.c ? 0.2 : 0.17 + _ * 0.06));
    }
    { let k = lift(i); ((HANDS.c.position.y += k * 0.09), (HANDS.c.position.x -= k * 0.05)); }
    (cam.position.set(S.x, u, S.z), cam.lookAt(S.x - Math.sin(S.yaw) * Math.cos(h), u - Math.sin(h), S.z - Math.cos(S.yaw) * Math.cos(h)), (n = Md));
  } else if (S.mode === "look") {
    // the panel covers the lower half, so the face goes into the upper half
    let a = S.r + 0.3;
    ((t = fovFor(46)), (e.visible = !0), (HANDS.visible = !1), pose(i), (S.go = 0));
    (cam.position.set(S.x + Math.sin(a) * 2.5, 1.25, S.z + Math.cos(a) * 2.5), cam.lookAt(S.x, 0.7, S.z), (n = Md));
  } else if ((S.climb || S.fall) && S.mode === "third") {
    // on a ladder: seen from the street, a little from the side. Falling: seen from the side he falls to
    let ky = S.ky || 0,
      dt = clamp(i - (S.drawn ?? i), 0, 0.1),
      to = S.fall ? Math.atan2(S.fall.vx, S.fall.vz) : PI - 0.27;
    (S.kcam ||= cam.position.clone()).lerp(v3(S.x + Math.sin(to) * (S.fall ? 4 : 4.8), ky + 1.9, S.z + Math.cos(to) * (S.fall ? 4 : 4.8)), 1 - Math.exp(-dt * 5));
    ((S.drawn = i), (S.kmix = 1), (S.yaw = to), (t = fovFor(52)), (e.visible = !0), (HANDS.visible = !1), (n = Md * 1.5));
    (cam.position.copy(S.kcam), cam.up.set(0, 1, 0), cam.lookAt(S.x, ky + 0.9, S.z));
  } else if (S.mode === "film" || S.mode === "talk" || (S.face && /^(end|test|log)$/.test(S.mode)))
    ((t = fovFor(53)), (e.visible = !!S.call || !!S.seeLin), cam.position.set(...S.cam), cam.lookAt(...S.look), (n = Md * 0.92), S.bow != null && bowView(i));
  else if (S.mode === "view") {
    (t = fovFor(58)), (e.visible = !1), cam.up.set(0, 1, 0);
    let h = clamp(S.el, -0.5, 0.9);
    (cam.position.set(-13, 34, 109), cam.lookAt(-13 - Math.sin(S.yaw) * Math.cos(h), 34 - Math.sin(h), 109 - Math.cos(S.yaw) * Math.cos(h)), (n = Md * 1.9));
  }
  else {
    let dt = clamp(i - (S.drawn ?? i), 0, 0.1),
      ease = (k) => 1 - Math.exp(-dt * k),
      end = S.mode === "end",
      f = (v, y = S.yaw) => v3(Math.sin(y) * Math.cos(v), Math.sin(v), Math.cos(y) * Math.cos(v)),
      // the distance and the angle are the player's: nothing in here changes them
      full = end ? S.stand.d * S.zoom : 3.4 * S.zoom,
      d = v3(S.x, (S.lie || 0) + deck(S.x, S.z) + (end ? 0.86 : 1.16), S.z);
    S.drawn = i;
    if (!end) (wideCut(dt), (full = 3.4 * S.zoom));
    if (!end) (stepNarrow(full, dt), (full *= ROOM.far));
    if (S.cab) e.visible = !1; // sits in the taxi
    let u = end ? 0.02 : camEl(),
      g = f(u),
      _ = full,
      p = end || S.home || (S.boat && !S.cab);
    t = end ? 42 : 52;
    // on the street and in the halls the lens never goes that low (LOWEST)
    g.y < 0 && (p || RC.k > 0) && (_ = Math.min(_, (d.y - 0.2) / -g.y));
    if (!p && RC.k < 1) ((u = steady(d, S.yaw, u, _, dt)), (g = f(u)), (t += 9 * ARM.in + TC.fov));
    else if (p) S.d = Math.abs(_ - S.d) < 0.01 ? _ : S.d + (_ - S.d) * ease(18);
    let q = { y: d.y, el: u, d: S.d, fov: t, size: Math.max(3.4 * S.zoom, 2.2) * (p ? 1 : TC.d) };
    end || (q = roomView(dt, q));
    ((d.y = q.y), (u = q.el), (g = f(u)), (t = q.fov));
    treesAway(S.home ? null : d.clone().addScaledVector(g, q.d), deck(S.x, S.z), dt);
    if (
      ((t = fovFor(t)),
      S.zoom > 1 && !RC.k && (t = Math.min(t, 62)),
      q.d < 0.62 && (e.visible = !1),
      Math.abs(u) > 1.5 ? cam.up.set(-Math.sin(S.yaw), 0, -Math.cos(S.yaw)) : cam.up.set(0, 1, 0),
      cam.position.copy(d).addScaledVector(g, q.d),
      // from the ladder back behind him, in one move
      S.kmix > 0 && S.kcam && ((S.kmix = Math.max(0, S.kmix - dt * 1.6)), cam.position.lerp(S.kcam, S.kmix * S.kmix * (3 - 2 * S.kmix)), S.kmix || (S.kcam = null)),
      cam.lookAt(d),
      !p && RC.k < 1 && cam.rotateX((ARM.tip + TC.up + (S.mode === "third" ? 0.12 * ARM.in * (1 - clamp(ARM.tip * 4, 0, 1)) : 0)) * (1 - RC.k)),
      !S.home)
    )
      for (let v of LAMPS) {
        let y = v.position,
          w = v.parent === scene ? 0 : 1;
        v.visible = w || Math.hypot(y.x - cam.position.x, y.y + 0.15 - cam.position.y, y.z - cam.position.z) > 1.5;
      }
    n = 2 * Math.tan((t * PI) / 360) * q.size;
    inRoom = !end && RC.k > 0;
  }
  if (S.mode !== "third") CUTBY.value.x = 0;
  // nobody further than 70 m away: a person is some thousand triangles, and there are 274 (until 1 January 2027 this line
  // switched on again whom stepTown had left out)
  for (let h of walkers)
    h.g.visible =
      S.shooting ? S.shooting.includes(h.id) : h === S.busy || /^(xm|hong)$/.test(h.id) ||
      (!(/end|test|log|map|look/.test(S.mode) && !S.face && Math.hypot(h.x - S.x, h.z - S.z) < 3.2) &&
        Math.hypot(h.x - cam.position.x, h.z - cam.position.z) > 0.95 &&
        (S.mode === "view" || S.mode === "map" || Math.hypot(h.x - cam.position.x, h.z - cam.position.z) < 70) &&
        !(S.mode === "talk" && Math.hypot(h.x - S.look[0], h.z - S.look[2]) < 3.2 && h !== S.busy && !inScene(h.id) && Math.hypot(h.x - cam.position.x, h.z - cam.position.z) < 2.2));
  // upstairs and in a film, lantern strings and poles right in front of the lens are left out (never the house itself)
  cam.near = S.mode === "film" ? S.fnear || (cam.userData.near ??= cam.near) : (S.climb || S.fall) && S.mode === "third" ? clamp(Math.hypot(cam.position.x - S.x, cam.position.z - S.z) - 0.9, 0.1, 2.6) : (S.up === 1 || S.up === 2) && !WIDE.on && S.mode === "third" && cam.position.z < 21.95 ? Math.max(0.1, Math.hypot(cam.position.x - S.x, cam.position.z - S.z) - 0.42) : (cam.userData.near ??= cam.near);
  ((cam.fov = t), pixelSize(S.mode === "film" ? n * 1.9 : n), (cam.aspect = ys / xa), cam.updateProjectionMatrix(), cam.updateMatrixWorld(!0));
  let r = (h, c) => {
    let u = Math.sin(S.yaw),
      f = Math.cos(S.yaw),
      g = new THREE.Plane(v3(-u, 0, -f), S.x * u + S.z * f + h).applyMatrix4(cam.matrixWorldInverse);
    c.value.set(g.normal.x, g.normal.y, g.normal.z, g.constant);
  };
  // the lens is in the room itself, so no wall has to be cut open
  if ((S.home && !inRoom && S.mode !== "talk" && S.mode !== "first" && !S.face)) {
    let h = HOME[S.home],
      c = Math.sin(S.yaw),
      u = Math.cos(S.yaw),
      f = Math.min(c ? ((c > 0 ? h.w / 2 : -h.w / 2) - (S.x - h.x)) / c : 99, u ? ((u > 0 ? h.d / 2 : -h.d / 2) - S.z) / u : 99);
    r(Math.max(0.35, f - 0.7), CUT);
  } else CUT.value.set(0, 0, 0, 1);
  // right in front of the lens it would cover the whole screen
  arrow.visible && arrow.position.distanceTo(cam.position) < 1.9 && (arrow.visible = !1);
  // the arrow over his head: only while you play and see him from a bit further away than usual (the usual is 5 m).
  // Two limits, so that it does not blink right at the edge
  youArrow.visible = e.visible && S.mode === "third" && !S.face && Math.hypot(cam.position.x - e.position.x, cam.position.y - e.position.y - 1.16, cam.position.z - e.position.z) > (youArrow.visible ? 5.5 : 5.8);
  youArrow.position.set(e.position.x, e.position.y + 1.93, e.position.z);
  youArrow.rotation.y = Math.atan2(cam.position.x - e.position.x, cam.position.z - e.position.z);
  NEARBY.value = S.mode === "third" && !S.home ? 1.6 : 0;
  zd.position.copy(cam.position);
  let [l, o] = sunOver(S.x, S.z);
  {
    let h = S.go ? "w" + (++S.n >> 1) : "i" + Math.floor(i * 6) + S.mode + l + o + S.x + S.r;
    h !== S.sh && ((S.sh = h), (gl.shadowMap.needsUpdate = !0));
  }
  HIDE.step();
  (gl.setRenderTarget(SCREEN),
    gl.clear(),
    gl.render(scene, cam),
    SHAPE.draw(),
    (Ql.material = eb),
    gl.setRenderTarget(SCREEN2),
    gl.render(wd, jm),
    (Ql.material = tb),
    gl.setRenderTarget(null),
    gl.clear(),
    gl.render(wd, jm));
}

// The second half of moveTown (05): everything that is a list of places and not a thing that was built. Whoever builds writes
// old coordinates; what is only used while the game runs is written in new ones and needs no line here.
function moveTables() {
  let at = (o, x = "x", z = "z") => { let p = pieceOf(o[x], o[z]); if (p) { let r = p.r; ([o[x], o[z]] = T(o[x], o[z], p)); return r; } return 0; },
    pair = (a) => { let p = pieceOf(a[0], a[1]); p && a.splice(0, 2, ...T(a[0], a[1], p)); return p; };
  // doors
  for (let h of Object.values(HOME)) { let [x, z] = h.door, p = pieceOf(x, z); if (p) ((h.door = [...T(x, z, p), ...h.door.slice(2)]), h.out !== void 0 && (h.out += p.r)); }
  (pair(STANDAT), at(MARKET), at(SNACK));
  // the ferry: from the pier on the Bund to the one in Pudong, a little further along the river
  { let [x, z] = T(PIER.x, PIER.a, "bund"), [X] = T(PIER.x, 110, "pudong"); Object.assign(PIER, { x, a: z, X, b: T(PIER.x, PIER.b, "pudong")[1], x1: x }); }
  // Waibaidu Bridge runs from west to east on the map; a to b are now along x
  { let [a, z] = T(BRIDGE.x, BRIDGE.a, "bridge"), [b] = T(BRIDGE.x, BRIDGE.b, "bridge"); Object.assign(BRIDGE, { x: null, z, a: Math.min(a, b), b: Math.max(a, b) }); }
  { let p = piece("bund"), [x, z] = T(...RIVER.bar, p); Object.assign(RIVER, { x0: RIVER.x0 + p.X - p.cx, x1: RIVER.x1 + p.X - p.cx, z0: T(0, 66, p)[1], z1: T(0, RIVER.z1, p)[1], bar: [x, z] }); }
  { let p = piece("pudong"), [x0, z0] = T(COURT.x0, COURT.z0, p), [x1, z1] = T(COURT.x1, COURT.z1, p); (Object.assign(COURT, { x0, x1, z0, z1 }), at(BALL), COURT.hoops.forEach((h) => at(h))); }
  // rooms you can look into from the street, seen by the camera
  for (let r of ROOMS) {
    if (r.z0 > SU.from) continue;
    let p = pieceOf((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2), [x0, z0] = T(r.x0, r.z0, p), [x1, z1] = T(r.x1, r.z1, p);
    Object.assign(r, { x0, x1, z0, z1 });
    r.columns = r.columns?.map(([x, z, w]) => [...T(x, z, p), w]);
  }
  // the first floor of the bazaar
  { let p = piece("yu"), X = p.X - p.cx, Z = p.Z - p.cz; (UP_TABLES.forEach((t) => ((t[0] += X), (t[2] += Z))), (UP_SILK[0] += X), (UP_SILK[1] += X)); }
  for (let h of HALLS) { let p = h.z0 < SU.from && pieceOf(h.x0, h.z0); if (p) { let [x0, z0] = T(h.x0, h.z0, p); Object.assign(h, { x1: h.x1 + x0 - h.x0, z1: h.z1 + z0 - h.z0, x0, z0 }); } }
  for (let k of KOI) at(k);
  for (let q of SMOKE) at(q);
  // bikes; the ones that stood on ground that is gone now go with it
  BIKES.splice(0, 1e3, ...BIKES.filter((b) => { if (b === LOAN || b === MINE || b.z > SU.from) return !0; if (!pieceOf(b.x, b.z)) return !1; b.r += at(b); return !0; }));
  // three boats on the river between the Bund and Pudong
  BOATS.forEach((b, k) => b.position.set([150, 205, 262][k], b.position.y, [-3.5, 1.5, 6][k]));
  // the lights that stand on a road without cars now are gone
  let left = LIGHTS.filter((l) => { let r = pieceOf(l.x, l.z); if (!r) return !1; l.old = [l.x, l.z]; let [a, b] = turnBy(r.q, l.dx, l.dz); (at(l), Object.assign(l, { dx: a, dz: b })); return !0; });
  LIGHTS.splice(0, 1e3, ...left);
  // shops and people you talk to: where you stand and where the lens is
  for (let [id, name] of Object.entries({ bake: "anfu", flower: "anfu", paper: "anfu", xlb: "yu", gift: "pudong", cv: "pudong", snack: "market", squid: "nanjing", doudou: "anfu", rail: "station", train: "station" })) {
    let s = SPOTS.find((q) => q.id === id), p = piece(name), old = s.at();
    if (id === "doudou") pair(DOG);
    else { let here = T(old[0], old[1], p); s.at = () => here; }
    for (let k of ["cam", "look"]) if (s[k]) { let [x, y, z] = s[k], [a, b] = T(x, z, p); s[k] = [a, y, b]; }
    if (s.stand) { let [x, z] = T(s.stand.x, s.stand.z, p); s.stand = { ...s.stand, x, z, r: s.stand.r + p.r, yaw: s.stand.yaw + p.r }; }
  }
}

// ---- people who walk. A way that led through several places is cut to the one where it began, and leads back and forth there
var newRoute = (way, start) => {
  let p = pieceOf(start[0], start[1]);
  if (start[1] > SU.from) return { way, start };
  if (!p) return null;
  let e = 0.7,
    inn = (x, z) => x > p.x0 + e && x < p.x1 - e && z > p.z0 + e && z < p.z1 - e,
    whole = way.every(([x, z]) => inn(x, z));
  if (whole) return { way: way.map(([x, z]) => T(x, z, p)), start: [...T(start[0], start[1], p), start[2], start[3] === void 0 ? void 0 : start[3] + p.r] };
  // all of it as steps of half a metre, once round; the longest part that is inside
  let steps = [], best = [0, 0];
  for (let pass = 0; pass < 2; pass++) way.forEach((a, k) => {
    let b = way[(k + 1) % way.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5));
    for (let j = 0; j < n; j++) steps.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n, j === 0]);
  });
  for (let k = 0, from = -1; k <= steps.length; k++) {
    let ok = k < steps.length && inn(steps[k][0], steps[k][1]);
    if (ok && from < 0) from = k;
    if (!ok && from >= 0) (k - from > best[1] - best[0] && (best = [from, k]), (from = -1));
  }
  let part = steps.slice(...best);
  if (part.length > steps.length / 2) part = part.slice(0, steps.length / 2);
  if (part.length < 16) return null;
  let line = part.filter((q, k) => k === 0 || k === part.length - 1 || q[2]).map(([x, z]) => T(x, z, p)),
    // there and back
    back = line.slice(1, -1).reverse(),
    mid = part[part.length >> 1];
  let n = 1, d = 1e9, m = T(mid[0], mid[1], p);
  for (let k = 1; k < line.length; k++) { let [a, b] = [line[k - 1], line[k]], u = Math.abs(Math.hypot(a[0] - m[0], a[1] - m[1]) + Math.hypot(b[0] - m[0], b[1] - m[1]) - Math.hypot(a[0] - b[0], a[1] - b[1])); u < d && ((d = u), (n = k)); }
  return { way: [...line, ...back], start: [...m, n] };
};

// Ways along the new streets for people who walk there, the longest first and not two in one street: [{ way, start }]
var streetWalks = () => {
  let lines = [], out = [];
  for (let [x0, x1, z0, z1] of CITYPLAN.ways) {
    let along = x1 - x0 > z1 - z0, a = along ? x0 : z0, b = along ? x1 : z1, m = along ? (z0 + z1) / 2 : (x0 + x1) / 2;
    if (Math.min(x1 - x0, z1 - z0) < 1.8 || b - a < 14) continue;
    for (let e of [0, 1.1, -1.1]) {
      let at = (u) => (along ? [u, m + e] : [m + e, u]), from = null, best = null;
      for (let u = a + 0.6; u <= b; u += 0.5) {
        let ok = u < b - 0.6 && walkable(...at(u)) && !CITYPLAN.avenues.some((q) => { let [x, z] = at(u), l = q[1] - q[0] > q[3] - q[2]; return l ? x > q[0] && x < q[1] && Math.abs(z - (q[2] + q[3]) / 2) < 4.4 : z > q[2] && z < q[3] && Math.abs(x - (q[0] + q[1]) / 2) < 4.4; });
        if (ok && from === null) from = u;
        if (!ok && from !== null) ((!best || u - from > best[1] - best[0]) && (best = [from, u - 0.5]), (from = null));
      }
      if (best && best[1] - best[0] > 12) { lines.push([Math.min(60, best[1] - best[0]), at(best[0]), at(Math.min(best[1], best[0] + 60))]); break; }
    }
  }
  lines.sort((p, q) => q[0] - p[0]);
  // far from each other first, so that every part of the town gets somebody
  let mid = (l) => [(l[1][0] + l[2][0]) / 2, (l[1][1] + l[2][1]) / 2];
  for (let gap of [46, 26, 12]) for (let l of lines) {
    let c = mid(l);
    if (out.some((o) => Math.hypot(o.c[0] - c[0], o.c[1] - c[1]) < gap)) continue;
    out.push({ c, way: [l[1], l[2]], start: [...c, out.length & 1] });
  }
  return out;
};

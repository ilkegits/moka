// Cars and a few motorcycles. They drive on the right, on two round trips that lead through the tunnel to Pudong and back.
// They stop at red lights, behind each other and for people, never touch anybody, and nobody can walk through them.
// All of this is in new coordinates (05-layout), only LIGHT_PLAN is in old ones, because those lights stand in the places.
// Lanes (x or z of their middle): Bund -28.25 east and -30.8 west (the lane at -33.5 is for parking), the main roads of 06-city
// 1.25 to each side of their middle, Huaihai Road -207.5 east and -210.05 west, Hunan Road's end -366.25 and -391.05.
// Both trips go up to Huaihai Road or on to Jing'an, round by the Wukang Mansion or the creek, and home the same way.
var CARS = [],
  LIGHTS = [],
  CARGEO = {},
  ROUTES = [],
  LANE_STEP = 0.25,
  // [x, z, radius of the corner]. A null is the dark part of the tunnel, where nobody sees them
  ROUTE_POINTS = (() => {
    let out = [[134.8, -28.25], [216, -28.25], [219, -28.25, 2.6], [219, -33.45, 2.55], [214.5, -33.45], [210.5, -30.8], [146.25, -30.8, 2.6], [146.25, -112.25, 2.4], [97.25, -112.25, 2.4]],
      home = [[-56.25, -207.5, 3], [94.75, -207.5, 2.2], [94.75, -109.75, 3], [143.75, -109.75, 2.2], [143.75, -30.8, 2.2], [134.8, -30.8], null],
      far = (l) => l.map(([x, z, r]) => [...T(x, z, "pudong"), r]);
    return [
      [...out, [97.25, -210.05, 3], [-53.75, -210.05, 2.2], [-53.75, -391.05, 3], [-77.4, -391.05, 3], [-77.4, -366.25, 3], [-56.25, -366.25, 2.2], ...home,
        ...far([[-72.6, 165.25], [-67.3, 165.25, 1.7], [-67.3, 192.8, 3], [67.3, 192.8, 3], [67.3, 136.95, 3], [-67.3, 136.95, 3.2], [-67.3, 162.75, 2], [-72.6, 162.75]]), null],
      [...out, [97.25, -270.75, 2.2], [213, -270.75], [217, -268.9], [221.5, -268.9, 3], [221.5, -275.1, 3], [217, -275.1], [213, -273.25], [-56.25, -273.25, 3], ...home,
        ...far([[-72.6, 165.25], [-65.1, 165.25, 3], [-65.1, 139.05, 1.7], [65.1, 139.05, 1.7], [65.1, 162.75, 1.9], [-72.6, 162.75]]), null],
    ];
  })(),
  // a light: where its white line is, which way the cars come (dx, dz), how far to the right its post stands, how long its arm is,
  // and when it is green: from, to, in a round of so many seconds
  LIGHT_PLAN = [
    // in Pudong, right behind the tunnel: each side has its own turn
    [-69.7, 165.25, 1, 0, 1.95, 0, 14, 21, 27], [-61.6, 162.75, -1, 0, 1.6, 0, 23, 30, 27], [-67.3, 156.6, 0, 1, 1.6, 0, 5, 12, 27],
    // for people on foot: the Bund, two in Pudong
    [7.2, 59.75, 1, 0, 1.75, 0, 4, 18, 24], [10.8, 57.2, -1, 0, 4.1, 2.5, 4, 18, 24],
    [31.2, 139.05, 1, 0, 1.4, 0, 0, 13, 21], [36, 136.95, -1, 0, 1.4, 0, 0, 13, 21],
    [5, 192.8, 1, 0, 3.8, 1.6, 6, 19, 21], [2.4, 162.75, -1, 0, 1.6, 0, 6, 19, 21],
    // Huaihai Road: at the lane to Hunan Road, and at the big crossing
    [113.2, 59.75, 1, 0, 1.75, 0, 9, 22, 22], [117.6, 57.2, -1, 0, 3.6, 2.4, 9, 22, 22],
    [173.4, 59.75, 1, 0, 1.75, 0, 0, 14, 24], [177.8, 57.2, -1, 0, 3.6, 2.4, 0, 14, 24], [173.4, 37.05, 1, 0, 3.4, 2.4, 10, 24, 24], [177.8, 34.95, -1, 0, 1.4, 1.1, 10, 24, 24],
  ],
  // the lights of the main roads, in new coordinates: where the road from Jing'an meets the one to the Wukang Mansion, each side has its turn
  NEW_LIGHTS = [
    [-53.75, -265.6, 0, -1, 4.9, 0, 0, 11, 26], [-56.25, -278.4, 0, 1, 4.9, 0, 0, 11, 26], [-48.8, -273.25, -1, 0, 4.9, 0, 14, 23, 26],
  ],
  // how much of the green is left; below 0 it is red, and for a moment before that yellow
  greenLeft = (l, t) => {
    let u = (((t - l.from) % l.round) + l.round) % l.round;
    return l.to - l.from - u;
  },
  // boxes and wheels in one piece, in the colours of the people and bikes. [colour, w, h, d, x, y, z, turn around x]; front is +z
  carGeo = (parts, wheels) => {
    let pos = [], nor = [], col = [], kind = [], index = [],
      put = (g, c, k) => {
        let n = pos.length / 3, q = g.attributes.position.count, rgb = rgbOf(c);
        (pos.push(...g.attributes.position.array), nor.push(...g.attributes.normal.array));
        for (let e = 0; e < q; e++) (col.push(...rgb), kind.push((k % 7) + 0.5));
        for (let e of g.index.array) index.push(n + e);
      };
    parts.forEach(([c, w, h, d, x, y, z, rx = 0], k) => put(new THREE.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z), c, k));
    wheels.forEach(([r, w, x, z], k) => {
      (put(new THREE.CylinderGeometry(r, r, w, 14).rotateZ(Math.PI / 2).translate(x, r, z), "#2A2A30", k), put(new THREE.CylinderGeometry(r * 0.52, r * 0.52, w + 0.03, 10).rotateZ(Math.PI / 2).translate(x, r, z), "#B4BAC2", k + 3));
    });
    let g = new THREE.BufferGeometry();
    for (let [n, a, s] of [["position", pos, 3], ["normal", nor, 3], ["color", col, 3], ["kind", kind, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
    return (g.setIndex(index), g);
  },
  darker = (c, k = 0.78) => "#" + rgbOf(c).map((v) => Math.round(v * k * 255).toString(16).padStart(2, "0")).join(""),
  // kinds: car, taxi, van
  carOf = (kind, c) =>
    (CARGEO[kind + c] ||= (() => {
      let van = kind === "van",
        glass = "#4A6478",
        low = darker(c),
        top = van ? 1.62 : 1.26,
        a = van ? -1.62 : -1.08, // the cabin, from the back to the front
        b = van ? 1.02 : 0.72,
        m = (a + b) / 2,
        parts = [
          [c, 1.44, 0.4, 3.4, 0, 0.6, 0], [low, 1.46, 0.16, 3.36, 0, 0.36, 0], ["#3A3E46", 1.3, 0.12, 3.5, 0, 0.32, 0],
          [glass, 1.26, top - 0.82, b - a, 0, (top + 0.76) / 2, m], [c, 1.3, 0.08, b - a - 0.24, 0, top, m],
          ["#FFF4D0", 0.3, 0.15, 0.06, -0.5, 0.64, 1.7], ["#FFF4D0", 0.3, 0.15, 0.06, 0.5, 0.64, 1.7], ["#2A2A30", 0.6, 0.12, 0.05, 0, 0.6, 1.7],
          ["#A8323A", 0.26, 0.15, 0.05, -0.54, 0.66, -1.7], ["#A8323A", 0.26, 0.15, 0.05, 0.54, 0.66, -1.7],
          ["#2E62B8", 0.42, 0.13, 0.05, 0, 0.42, 1.74], ["#2E62B8", 0.42, 0.13, 0.05, 0, 0.42, -1.74],
          [c, 0.14, 0.12, 0.12, -0.77, 0.9, 0.62], [c, 0.14, 0.12, 0.12, 0.77, 0.9, 0.62],
        ];
      // the posts between the windows, and door handles
      for (let s of [-1, 1]) {
        for (let z of [a + 0.06, van ? -0.5 : -0.2, b - 0.06]) parts.push([c, 0.06, top - 0.8, 0.12, s * 0.62, (top + 0.78) / 2, z]);
        for (let z of [-0.5, 0.42]) parts.push([low, 0.03, 0.05, 0.2, s * 0.73, 0.72, z]);
      }
      if (van) for (let s of [-1, 1]) parts.push([c, 0.05, 0.62, 1.1, s * 0.63, 1.2, -1.05]);
      if (kind === "taxi") (parts.push(["#F4F0EC", 0.62, 0.2, 0.26, 0, top + 0.13, -0.1], ["#C8323A", 0.4, 0.09, 0.28, 0, top + 0.13, -0.1]), [-1, 1].forEach((s) => parts.push(["#F4F0EC", 0.03, 0.09, 3, s * 0.73, 0.56, 0])));
      return carGeo(parts, [[0.3, 0.18, -0.66, 1.08], [0.3, 0.18, 0.66, 1.08], [0.3, 0.18, -0.66, -1.08], [0.3, 0.18, 0.66, -1.08]]);
    })()),
  // c: the motorcycle, h: helmet, j: jacket, box: the colour of the box with somebody's lunch in it
  motoOf = (c, h, j, box) => {
    let jd = darker(j), skin = "#F2C49C", leg = "#34405A",
      parts = [
        // the machine
        [c, 0.26, 0.22, 0.5, 0, 0.72, 0.2], [darker(c), 0.2, 0.16, 0.36, 0, 0.66, -0.62, 0.25], ["#2A2A30", 0.26, 0.1, 0.66, 0, 0.78, -0.3], ["#6E747E", 0.26, 0.28, 0.42, 0, 0.42, 0.02], ["#3A3E46", 0.12, 0.1, 1, 0, 0.34, -0.1],
        ["#9AA2AA", 0.1, 0.1, 0.8, 0.2, 0.32, -0.42], ["#9AA2AA", 0.06, 0.74, 0.07, -0.1, 0.58, 0.62, -0.38], ["#9AA2AA", 0.06, 0.74, 0.07, 0.1, 0.58, 0.62, -0.38], [c, 0.16, 0.06, 0.4, 0, 0.6, 0.74],
        ["#2A2A30", 0.66, 0.05, 0.06, 0, 1.0, 0.46], [c, 0.24, 0.22, 0.14, 0, 0.88, 0.58], ["#FFF4D0", 0.17, 0.15, 0.06, 0, 0.88, 0.67], ["#A8323A", 0.16, 0.08, 0.05, 0, 0.72, -0.84], ["#F2C81E", 0.2, 0.12, 0.03, 0, 0.56, -0.84],
        // the rider
        [j, 0.38, 0.46, 0.27, 0, 1.04, -0.2, 0.14], [jd, 0.4, 0.08, 0.29, 0, 0.84, -0.23, 0.14], [skin, 0.3, 0.2, 0.1, 0, 1.42, 0.05], ["#2A2A30", 0.32, 0.12, 0.1, 0, 1.47, 0.07],
        [h, 0.44, 0.3, 0.44, 0, 1.53, -0.12], [h, 0.36, 0.1, 0.36, 0, 1.7, -0.12], [h, 0.44, 0.18, 0.28, 0, 1.35, -0.2], [darker(h), 0.45, 0.05, 0.46, 0, 1.56, -0.12],
      ];
    for (let s of [-1, 1])
      parts.push([jd, 0.12, 0.13, 0.52, s * 0.24, 1.1, 0.1, 0.32], [skin, 0.1, 0.1, 0.1, s * 0.26, 1.03, 0.42], [leg, 0.15, 0.16, 0.5, s * 0.2, 0.78, 0.04, 0.1], [darker(leg), 0.14, 0.42, 0.16, s * 0.22, 0.52, 0.22], ["#F4F0EC", 0.13, 0.1, 0.27, s * 0.22, 0.29, 0.27]);
    if (box) parts.push([box, 0.5, 0.46, 0.46, 0, 1.08, -0.68], [darker(box), 0.52, 0.07, 0.48, 0, 1.33, -0.68], ["#F4F0EC", 0.26, 0.16, 0.03, 0, 1.1, -0.92]);
    return carGeo(parts, [[0.29, 0.11, 0, 0.72], [0.29, 0.13, 0, -0.6]]);
  };

// what does not move: the lights, their white lines and the patches where a lane leaves the pavement
function trafficTown(i, tools, my) {
  let { ground } = tools;
  // the little west road meets Anfu Road and the Bund
  (ground("asphalt", -62.3, -56.4, 37.9, 40.1, 0.0225), ground("asphalt", -62.3, -56.4, 51.9, 53.6, 0.0225));
  trafficLights(LIGHT_PLAN, i, tools, my);
}
function trafficLights(plan, i, { post }, { cube }) {
  let { into } = i;
  for (let [x, z, dx, dz, right, arm, from, to, round] of plan) {
    let r = Math.atan2(dx, dz), // like people: 0 looks along +z
      px = x + dx * 0.5 - dz * right,
      pz = z + dz * 0.5 + dx * right,
      l = { x, z, dx, dz, from, to, round, lit: [] };
    cube("#E8E4D8", dx ? 0.28 : 1.7, 0.004, dx ? 1.7 : 0.28, x, 0.0245, z, 0, { nc: 1 });
    // it looks back at the cars that come
    into(px, 0, pz, r, () => {
      (cube("#3A424C", 0.11, 3, 0.11, 0, 1.5, 0), cube("#3A424C", 0.24, 0.16, 0.24, 0, 0.08, 0));
      arm && cube("#3A424C", arm + 0.1, 0.08, 0.08, arm / 2, 2.96, 0); // the left of the driver is +x here
      (cube("#22262C", 0.36, 0.98, 0.24, arm, 2.42, 0), cube("#22262C", 0.42, 0.06, 0.34, arm, 2.94, 0));
      ["#5A2A2A", "#5A4A22", "#22483A"].forEach((c, k) => cube(c, 0.22, 0.22, 0.27, arm, 2.72 - k * 0.3, 0, 0, { nc: 1 }));
      ["#FF4A3A", "#FFC83A", "#3AE88A"].forEach((c, k) => { let m = cube(c, 0.24, 0.24, 0.3, arm, 2.72 - k * 0.3, 0, 0, { glow: 1, nc: 1, nr: 1 }); ((m.free = 1), l.lit.push(m)); });
    });
    (post(px, pz, 0.22), LIGHTS.push(l));
  }
}

// a route as a list of places every LANE_STEP metres: where, which way, how fast one may drive there
function layRoute(points) {
  let out = [],
    runs = [[]],
    at = (x, z, hide) => out.push({ x, z, hide, v: 99, r: 0 });
  for (let p of points) p ? runs[runs.length - 1].push(p) : runs.push([]);
  runs = runs.filter((r) => r.length);
  runs.forEach((run, k) => {
    let line = [];
    run.forEach(([x, z, r], n) => {
      if (!r) return line.push([x, z]);
      let [a, b] = [run[n - 1], run[n + 1]],
        u = Math.hypot(a[0] - x, a[1] - z),
        w = Math.hypot(b[0] - x, b[1] - z),
        p = [x + ((a[0] - x) / u) * r, z + ((a[1] - z) / u) * r],
        q = [x + ((b[0] - x) / w) * r, z + ((b[1] - z) / w) * r],
        c = [p[0] + q[0] - x, p[1] + q[1] - z], // the middle of the round corner
        t = Math.atan2(p[1] - c[1], p[0] - c[0]),
        d = angle(Math.atan2(q[1] - c[1], q[0] - c[0]) - t);
      for (let e = 0; e <= 16; e++) line.push([c[0] + Math.cos(t + (d * e) / 16) * r, c[1] + Math.sin(t + (d * e) / 16) * r]);
    });
    let left = 0;
    for (let n = 1; n < line.length; n++) {
      let [a, b] = [line[n - 1], line[n]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (; left < l; left += LANE_STEP) at(a[0] + ((b[0] - a[0]) * left) / l, a[1] + ((b[1] - a[1]) * left) / l, 0);
      left -= l;
    }
    // the dark part of the tunnel lies far away from everything; both routes share it, so nobody drives into anybody there
    for (let n = 0; n < 72; n++) at(-900 + n * LANE_STEP, k * 40, 1);
  });
  let n = out.length;
  out.forEach((p, k) => {
    let a = out[(k + n - 1) % n], b = out[(k + 1) % n];
    p.r = p.hide ? Math.PI / 2 : Math.atan2(b.hide === p.hide ? b.x - p.x : p.x - a.x, b.hide === p.hide ? b.z - p.z : p.z - a.z);
  });
  out.forEach((p, k) => {
    let b = out[(k + 4) % n];
    if (p.hide === b.hide && Math.abs(angle(b.r - p.r)) > 0.04) for (let e = 0; e < 5; e++) out[(k + e) % n].v = 3.3;
  });
  // brake before a corner, not in it
  for (let k = 2 * n; k--; ) { let p = out[k % n]; p.v = Math.min(p.v, Math.sqrt(out[(k + 1) % n].v ** 2 + 2 * 2.6 * LANE_STEP)); }
  return out;
}
// is somebody standing there in the way of the cars?
var onLane = (x, z, r = 1.3) => ROUTES.some((w) => w.some((p) => Math.abs(p.x - x) < r && Math.abs(p.z - z) < r)),
  // may somebody who is at (fx, fz) go to (x, z)? Not into a car; whoever is in one already may always leave it.
  // wary: people on foot also wait when a car is about to come by
  carFree = (x, z, fx, fz, wary) => {
    for (let c of CARS) {
      let dx = x - c.x, dz = z - c.z;
      if (dx * dx + dz * dz > 90 || c.hide) continue;
      let s = Math.sin(c.r), k = Math.cos(c.r),
        w = c.half + 0.3, l = c.long + 0.3,
        ex = fx - c.x, ez = fz - c.z,
        al = dx * s + dz * k, si = Math.abs(dx * k - dz * s),
        fa = ex * s + ez * k, fs = Math.abs(ex * k - ez * s);
      if (si < w && Math.abs(al) < l && !((fs < w && Math.abs(fa) < l) && dx * dx + dz * dz >= ex * ex + ez * ez)) return !1;
      if (!wary || c.v < 1.5) continue;
      let far = l + c.v * 1.1;
      if (si < w + 0.25 && al > 0 && al < far && !(fs < w + 0.25 && fa > 0 && fa < far)) return !1;
    }
    return !0;
  },
  // [kind, colour or colours, route, where on it (0 to 1)]
  FLEET = [
    ...[["taxi", "#F6C21E"], ["car", "#C8504A"], ["van", "#E8E4DA"], ["taxi", "#2E8A62"], ["car", "#3A5A8A"], ["moto", ["#E8B020", "#F6C21E", "#F6C21E", "#F6C21E"]], ["taxi", "#F6C21E"], ["car", "#E8DCC4"], ["car", "#2E7E86"], ["moto", ["#C8323A", "#F4F0EC", "#3E5E8A"]], ["taxi", "#2E8A62"], ["car", "#F4F0EC"], ["van", "#5A7AA8"]].map((c, k) => [...c, 0, (k + 0.4) / 13]),
    ...[["taxi", "#2E8A62"], ["car", "#C8D0D8"], ["moto", ["#3A72B4", "#3A8AD8", "#3A8AD8", "#3A8AD8"]], ["taxi", "#F6C21E"], ["car", "#8A3A4A"], ["van", "#5A7AA8"], ["taxi", "#F6C21E"], ["car", "#2E7E86"], ["car", "#E8DCC4"], ["moto", ["#2E4A40", "#C8323A", "#5A5E66"]], ["taxi", "#2E8A62"], ["car", "#4A4E58"], ["car", "#C8504A"]].map((c, k) => [...c, 1, (k + 0.9) / 13]),
  ];
function startTraffic() {
  ROUTES = ROUTE_POINTS.map(layRoute);
  // where on each route the lights are
  ROUTES.forEach((w) => {
    w.stops = [];
    for (let l of LIGHTS) {
      let best = -1, d = 0.6;
      w.forEach((p, k) => { let q = Math.hypot(p.x - l.x, p.z - l.z); q < d && Math.sin(p.r) * l.dx + Math.cos(p.r) * l.dz > 0.7 && ((d = q), (best = k)); });
      best >= 0 && w.stops.push([best * LANE_STEP, l]);
    }
  });
  for (let [kind, c, route, at] of FLEET) {
    let moto = kind === "moto",
      g = new THREE.Group(),
      body = add(moto ? motoOf(...c) : carOf(kind, c), CARMAT, 0, 0, 0, 0, { to: g, nc: 1 }),
      half = moto ? 0.34 : 0.76,
      long = moto ? 1.02 : 1.76;
    add(new THREE.PlaneGeometry(half * 2 + 0.16, long * 2 + 0.1), flat("#4A4A54"), 0, 0.027, 0, 0, { to: g, rx: -PI / 2, nc: 1, nr: 1 });
    let stop = [];
    for (let s of moto ? [0] : [-0.54, 0.54]) stop.push(add(new THREE.BoxGeometry(moto ? 0.18 : 0.28, moto ? 0.1 : 0.17, 0.06), flat("#FF4A3A", { glow: 1 }), s, moto ? 0.72 : 0.66, moto ? -0.845 : -1.71, 0, { to: body, nc: 1, nr: 1 }));
    headlights(g, moto);
    scene.add(g);
    CARS.push({ taxi: kind === "taxi", halt: null, g, body, stop, moto, half, long, way: ROUTES[route], s: at * ROUTES[route].length * LANE_STEP, v: 0, top: moto ? 8.4 : kind === "van" ? 6.4 : 7.2 + (CARS.length % 3) * 0.4, x: 0, z: 0, r: 0, lean: 0, held: 0, beep: 0 });
  }
  CARS.forEach(placeCar);
}
// a car stands on its route with both axles, so it swings through a corner like a real one
function placeCar(c) {
  let n = c.way.length,
    at = (s) => c.way[((Math.round(s / LANE_STEP) % n) + n) % n],
    m = at(c.s),
    e = c.moto ? 0.6 : 1.1,
    k = (((c.s % (n * LANE_STEP)) + n * LANE_STEP) % (n * LANE_STEP)) / LANE_STEP,
    between = (s) => { let u = (((s / LANE_STEP) % n) + n) % n, a = c.way[Math.floor(u)], b = c.way[(Math.floor(u) + 1) % n], f = u % 1; return Math.abs(a.x - b.x) + Math.abs(a.z - b.z) < 1 ? [a.x + (b.x - a.x) * f, a.z + (b.z - a.z) * f] : [a.x, a.z]; };
  c.hide = m.hide;
  if (at(c.s + e).hide !== m.hide || at(c.s - e).hide !== m.hide) ((c.x = m.x), (c.z = m.z), (c.r = m.r));
  else {
    let a = between(k * LANE_STEP + e), b = between(k * LANE_STEP - e);
    ((c.x = (a[0] + b[0]) / 2), (c.z = (a[1] + b[1]) / 2), (c.r = Math.atan2(a[0] - b[0], a[1] - b[1])));
  }
}
var CARTIME = 0,
  hornAt = (d, moto) => {
    let g = 0.07 * clamp(1 - d / 26, 0, 1);
    if (!AC || AC.state !== "running" || g < 0.004) return;
    for (let on of [0, 0.19])
      for (let f of moto ? [620] : [392, 494]) {
        let o = AC.createOscillator(), a = AC.createGain(), t = AC.currentTime + on;
        ((o.type = "square"), (o.frequency.value = f), a.gain.setValueAtTime(0, t), a.gain.linearRampToValueAtTime(g * 0.5, t + 0.01), a.gain.setValueAtTime(g * 0.5, t + 0.1), a.gain.linearRampToValueAtTime(0, t + 0.13), o.connect(a).connect(AC.destination), o.start(t), o.stop(t + 0.15));
      }
  };
function stepTraffic(dt) {
  CARTIME += dt;
  let live = /third|first/.test(S.mode) && !S.home,
    all = S.mode === "view" || S.mode === "map",
    // the player counts only when he is out in the street, not in a room or on a boat
    folk = STILL.concat(walkers);
  S.home || S.boat || folk.push(S);
  for (let l of LIGHTS) {
    let g = greenLeft(l, CARTIME),
      on = g > 1.6 ? 2 : g > 0 ? 1 : 0;
    ((l.on = on), l.lit.forEach((m, k) => (m.visible = k === on && (all || (!S.home && (l.x - S.x) ** 2 + (l.z - S.z) ** 2 < 4200)))));
  }
  for (let c of CARS) {
    let n = c.way.length,
      B = 3.4, // how hard one brakes
      want = Math.min(c.top, c.way[Math.round(c.s / LANE_STEP) % n].v),
      by = null,
      // stand still in gap metres, or go on as fast as what is in front
      obey = (gap, v, who) => { let m = Math.sqrt(v * v + 2 * B * Math.max(0, gap)); gap < 0.05 && v < 0.3 && (m = 0); m < want && ((want = m), (by = who)); };
    for (let [s, l] of c.way.stops) {
      let gap = (s - 0.3 - c.long - c.s + n * LANE_STEP) % (n * LANE_STEP);
      if (gap > 20 && gap < n * LANE_STEP - 0.4) continue;
      if (gap > 20) gap = 0;
      // yellow: only who can still stop well does
      if (l.on === 2 || (l.on === 1 && gap < (c.v * c.v) / (2 * B))) continue;
      obey(gap, 0, l);
    }
    // a taxi that somebody has stopped, or that has arrived (86-taxi)
    if (c.halt !== null) { let gap = gapTo(c, c.halt); obey(gap > n * LANE_STEP * 0.5 ? 0 : gap, 0, HALT); }
    // what is close enough to matter, and what stands on the way in front
    let look = (c.v * c.v) / (2 * B) + 4,
      reach2 = (look + 4) ** 2,
      fw = Math.sin(c.r), fz = Math.cos(c.r),
      end = c.way[Math.round((c.s + c.long + look) / LANE_STEP) % n],
      dark = c.hide || end.hide, // in the tunnel it looks out at the other end
      eye = c.hide ? end : c,
      near = eye.hide ? [] : folk.filter((p) => (p.x - eye.x) ** 2 + (p.z - eye.z) ** 2 < reach2),
      cars = CARS.filter((o) => o !== c && (dark || (o.x - c.x) ** 2 + (o.z - c.z) ** 2 < (look + 6) ** 2)),
      seen = new Set();
    for (let e = 0; e < look; e += LANE_STEP * 2) {
      let k = Math.round((c.s + c.long + e) / LANE_STEP) % n,
        p = c.way[k], ps = Math.sin(p.r), pc = Math.cos(p.r);
      if (!p.hide) for (let q of near) {
        if (seen.has(q)) continue;
        // where they are, and where they will be in a moment
        let go = q.go && !q.sail, vx = go ? (q === S ? S.mx || 0 : Math.sin(q.r) * q.v) : 0, vz = go ? (q === S ? S.mz || 0 : Math.cos(q.r) * q.v) : 0,
          R = c.half + (q.wheels || (q === S && S.bike) ? 0.42 : 0.32);
        for (let t of q.wheels ? [0, 0.3, 0.6] : [0, 0.4, 0.8]) {
          let dx = q.x + vx * t - p.x, dz = q.z + vz * t - p.z;
          if (Math.abs(dx * pc - dz * ps) < R && Math.abs(dx * ps + dz * pc) < 0.4) {
            seen.add(q);
            obey(e - (q.wheels ? 1.7 : 1.1), Math.max(0, vx * ps + vz * pc), q);
            break;
          }
        }
      }
      for (let o of cars) {
        if (seen.has(o)) continue;
        let os = Math.sin(o.r), oc = Math.cos(o.r), dx = p.x - o.x, dz = p.z - o.z;
        if (Math.abs(dx * oc - dz * os) < o.half + c.half + 0.08 && Math.abs(dx * os + dz * oc) < o.long + 0.2) {
          seen.add(o);
          // two that wait for each other: the first in the list goes
          if (o.by === c && CARS.indexOf(c) < CARS.indexOf(o) && c.held > 1.5) continue;
          obey(e - 1, Math.max(0, o.v * (os * ps + oc * pc)), o);
        }
      }
    }
    c.by = by;
    let old = c.v;
    c.v = want > c.v ? Math.min(want, c.v + (c.moto ? 3.2 : 2.2) * dt) : Math.max(want, c.v - (want < 0.5 && by && !by.lit ? 40 : 11) * dt); // for somebody right in front it stops at once
    c.v < 0.04 && (c.v = 0);
    c.s = (c.s + c.v * dt) % (n * LANE_STEP);
    let was = c.r;
    placeCar(c);
    c.held = c.v < 0.1 ? c.held + dt : 0;
    // somebody dreams in the middle of the street
    c.beep -= dt;
    if (by === S && live && c.held > 2.6 && c.beep < 0) ((c.beep = 9), hornAt(Math.hypot(c.x - S.x, c.z - S.z), c.moto));
    let slow = want < old - 0.02 || c.v < 0.1;
    c.slow = slow ? 0.25 : Math.max(0, (c.slow || 0) - dt);
    for (let m of c.stop) m.visible = c.slow > 0;
    // a car is always whole. Only the one that the camera itself is in (or right behind) is not drawn
    let d2 = (c.x - S.x) ** 2 + (c.z - S.z) ** 2,
      qx = cam.position.x - c.x, qz = cam.position.z - c.z,
      inside = live && S.mode === "third" && cam.position.y < (c.moto ? 2 : 1.9) && Math.abs(qx * fz - qz * fw) < c.half + 0.7 && Math.abs(qx * fw + qz * fz) < c.long + 0.7;
    c.g.visible = !c.hide && !inside && (all || (!S.home && d2 < 4900));
    if (!c.g.visible) continue;
    let turn = dt > 0 ? angle(c.r - was) / dt : 0;
    c.lean += ((c.moto ? clamp(-turn * c.v * 0.1, -0.35, 0.35) : 0) - c.lean) * Math.min(1, dt * 8);
    // on foot when it stands: a little to the side
    (c.g.position.set(c.x, 0, c.z), (c.g.rotation.y = c.r), (c.body.rotation.z = c.lean + (c.moto && !c.v ? 0.07 : 0)));
  }
}

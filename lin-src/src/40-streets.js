// The ordinary streets between the places (05-layout, 06-city), in new coordinates: ground, houses with shops, Suzhou Creek with
// its bridges, the river, trees and shared bikes. Everything of one picture in one square of 48 m is one mesh, so a whole
// quarter costs little to draw.
var HOUSEAIR = []; // [x0, x1, z0, z1, height]: walls for the camera, filled in as boxes (42)
function newStreets(i) {
  let { add, mat, flat } = i,
    { tools, my } = BUILT,
    { solid, block, open, post } = tools,
    { cube, smallTree, bigTree, bench, scooter, rack, flowers } = my,
    { abs, floor, round, min, max, hypot, ceil } = Math,
    C = CITYPLAN,
    seed = 11,
    rnd = () => wo((seed += 1.37)),
    pick = (l) => l[floor(rnd() * l.length) % l.length],
    heaps = new Map(),
    // four corners, counterclockwise when you look at the front
    quad = (m, a, b, c, d, n, uv, o = {}) => {
      let X = floor((a[0] + c[0]) / 2 / 48), Z = floor((a[2] + c[2]) / 2 / 48),
        k = [m.uuid, X, Z, !!o.nc].join(),
        h = heaps.get(k);
      h || heaps.set(k, (h = { m, x: X * 48 + 24, z: Z * 48 + 24, nc: o.nc, p: [], n: [], u: [] }));
      for (let j of [0, 1, 2, 0, 2, 3]) { let q = [a, b, c, d][j]; (h.p.push(q[0] - h.x, q[1], q[2] - h.z), h.n.push(...n), h.u.push(...uv[j])); }
    },
    ONE = [[0, 0], [1, 0], [1, 1], [0, 1]],
    // a wall. side: which way it looks; f: its line; a to c along the street
    wall = (m, side, f, a, c, y0, y1, nu = 1, nv = 1, o) => {
      let k = o?.move || 0,
        uv = [[k, 0], [k + nu, 0], [k + nu, nv], [k, nv]];
      if (side === "s") quad(m, [a, y0, f], [c, y0, f], [c, y1, f], [a, y1, f], [0, 0, 1], uv, o);
      else if (side === "n") quad(m, [c, y0, f], [a, y0, f], [a, y1, f], [c, y1, f], [0, 0, -1], uv, o);
      else if (side === "e") quad(m, [f, y0, c], [f, y0, a], [f, y1, a], [f, y1, c], [1, 0, 0], uv, o);
      else quad(m, [f, y0, a], [f, y0, c], [f, y1, c], [f, y1, a], [-1, 0, 0], uv, o);
    },
    top = (m, x0, x1, z0, z1, y, uv = ONE, o) => quad(m, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], uv, o),
    slab = (c, x0, x1, z0, z1, y0, y1, o) => {
      let m = typeof c === "string" ? flat(c) : c;
      (wall(m, "s", z1, x0, x1, y0, y1, 1, 1, o), wall(m, "n", z0, x0, x1, y0, y1, 1, 1, o), wall(m, "e", x1, z0, z1, y0, y1, 1, 1, o), wall(m, "w", x0, z0, z1, y0, y1, 1, 1, o), top(m, x0, x1, z0, z1, y1, ONE, o));
    },
    ground = (id, x0, x1, z0, z1, y, per = 2) => top(mat(id, { keep: 1 }), x0, x1, z0, z1, y, [[x0 / per, -z1 / per], [x1 / per, -z1 / per], [x1 / per, -z0 / per], [x0 / per, -z0 / per]], { nc: 1 }),
    inside = (l, x, z, e = 0) => l.some((r) => x > r[0] - e && x < r[1] + e && z > r[2] - e && z < r[3] + e);

  // ================ the ground, and what lies far around the town
  for (let [a, b, c, d] of C.ways) {
    // long strips in pieces, so that they are lit and drawn like the rest
    for (let x = a; x < b; x = min(b, (floor(x / 24) + 1) * 24)) ground("pave", x, min(b, (floor(x / 24) + 1) * 24), c, d, 0.012);
    open(a - 0.05, b + 0.05, c - 0.05, d + 0.05);
  }
  ground("pave", 223.3, 225.3, -36.2, -34, 0.005); // the corner between the Bund, the creek and the steel bridge
  { let m = add(new THREE.PlaneGeometry(980, 1000), flat("#8E9A80"), 70, -1.7, -110, 0, { rx: -PI / 2, nc: 1 }); m.noAir = 1; }

  // sides of houses that were left plain: whatever of them can be seen gets windows and doors at the end
  let dress = [...PLAIN, ["s", 100.7, 105, -5.4, 1, 0, 3, "up_cream"]]; // the last one: the low house between Yu Garden and the river
  HOUSEAIR.push([100.7, 105, 0.6, 1, 3]);
  // houses that were cut at the rim of their place get a side wall there
  // the last ones lost a face that another house used to hide
  OPENED.push(["s", -1, 3, -376.9, -372.7, 0, 9.3], ["n", -1, 3, -376.9, -372.7, 0, 9.3], ["s", 183, 191, -63.6, -58.2, 0, 9.7], ["n", 183, 191, -44.6, -37, 0, 12.7], ["n", -118, -107, -361.4, -360, 0, 9.7], ["e", 252.3, 255.3, -246.7, -243, 0, 5]);
  for (let [side, x0, x1, z0, z1, y0, y1, id] of OPENED) {
    dress.push([side, x0, x1, z0, z1, y0, y1, /bund|nanjing|banks|dome|people/.test(id) ? "bd_stone" : "up_cream"]);
    let along = side === "s" || side === "n", w = along ? x1 - x0 : z1 - z0;
    if (w > 0.6 && min(x1 - x0, z1 - z0) > 0.5) HOUSEAIR.push([side === "e" ? x1 - 0.35 : x0, side === "w" ? x0 + 0.35 : x1, side === "s" ? z1 - 0.35 : z0, side === "n" ? z0 + 0.35 : z1, y1]), wall(flat("#D9CDB6"), side, side === "s" ? z1 - 0.03 : side === "n" ? z0 + 0.03 : side === "e" ? x1 - 0.03 : x0 + 0.03, along ? x0 : z0, along ? x1 : z1, y0, y1);
  }

  // ================ water: the Huangpu, and Suzhou Creek with its bends
  {
    let p = [], u = [], n = [];
    for (let [a, b, c, d] of [...C.water, [141, 224, -22.2, -7], [142, 299, 21, 22.4], [222, 262, -37, -7], [202, 296, -349, -283]]) {
      let x0 = a - 1.6, x1 = b + 0.7;
      for (let [x, z] of [[x0, d], [x1, d], [x1, c], [x0, d], [x1, c], [x0, c]]) (p.push(x, 0, z), n.push(0, 1, 0), u.push(x / 4, -z / 4));
    }
    let g = new THREE.BufferGeometry();
    (g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)), g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)), g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)));
    (WATER && WATER.removeFromParent(), (WATER = add(g, mat("water", { keep: 1, glow: 1 }), 0, -0.9, 0, 0, { nc: 1 })), (WATER.free = 1), (WATER.settled = 1));
  }
  // the stone edge and its railing. The water is on the left hand of each line
  let stone = flat("#B8B2A6"), quay = flat("#8E8A80"), iron = "#4A5058";
  // the edge is open where Nanpu Bridge begins
  C.shore = C.shore.map((l) => l.flatMap((b, k) => { let a = l[k - 1]; return a && abs(a[1] - 21.7) < 0.6 && abs(b[1] - 21.7) < 0.6 && a[0] < 141 && b[0] > 283 ? [[141.95, a[1]], [283, b[1]], b] : [b]; }));
  let alongPudong = (a, b) => abs(a[1] - 21.7) < 0.6 && a[0] > 141.5 && b[0] < 283.5 && a[0] < 142.5 && b[0] > 282.5,
    banks = [], gap = ([x, z]) => z > NANPU.a - 2 && z < NANPU.b + 2 && abs(x - NANPU.z) < NANPU.w + 0.1;
  for (let l of C.shore) {
    let run = [l[0]];
    for (let k = 1; k < l.length; k++) {
      let [a, b] = [l[k - 1], l[k]], n = ceil(hypot(b[0] - a[0], b[1] - a[1]) / 0.2), at = (u) => [a[0] + ((b[0] - a[0]) * u) / n, a[1] + ((b[1] - a[1]) * u) / n];
      if (max(a[0], b[0]) < NANPU.z - 5 || min(a[0], b[0]) > NANPU.z + 5 || max(a[1], b[1]) < NANPU.a - 3 || min(a[1], b[1]) > NANPU.b + 3) { run.push(b); continue; }
      for (let u = 1; u <= n; u++) {
        let p = at(u), q = at(u - 1);
        gap(p) ? (gap(q) || (run.push(q), banks.push(run)), (run = [])) : (gap(q) && (run = [p]), u === n && run.push(p));
      }
    }
    run.length > 1 && banks.push(run);
  }
  for (let l of banks) {
    let left = 0;
    for (let k = 1; k < l.length; k++) {
      let [a, b] = [l[k - 1], l[k]];
      // in front of Pudong's river walk the edge is in the place itself
      if (alongPudong(a, b)) continue;
      let L = hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.05) continue;
      let ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L,
        nx = uz, nz = -ux, // to the water
        at = (p, o, y) => [p[0] + nx * o, y, p[1] + nz * o],
        // the corners are closed by letting every piece run on a little
        A = [a[0] - ux * 0.12, a[1] - uz * 0.12], B = [b[0] + ux * 0.12, b[1] + uz * 0.12];
      // the pavement is made of square cells: this fills the corners they leave at a slanting edge
      { let w = [at(a, -0.2, 0.006), at(b, -0.2, 0.006), at(b, -1.9, 0.006), at(a, -1.9, 0.006)].reverse(), m = mat("pave", { keep: 1 }), uv = w.map((p) => [p[0] / 2, -p[2] / 2]); quad(m, ...w, [0, 1, 0], uv, { nc: 1 }); }
      quad(quay, at(A, 0.25, -1.9), at(B, 0.25, -1.9), at(B, 0.25, 0.09), at(A, 0.25, 0.09), [nx, 0, nz], ONE, { nc: 1 });
      quad(quay, at(B, 0.25, -1.9), at(A, 0.25, -1.9), at(A, 0.25, 0.09), at(B, 0.25, 0.09), [nx, 0, nz], ONE, { nc: 1 });
      for (let f of [0, 1]) quad(stone, at(f ? A : B, 0.25, 0.09), at(f ? B : A, 0.25, 0.09), at(f ? B : A, -0.35, 0.09), at(f ? A : B, -0.35, 0.09), [0, 1, 0], ONE, { nc: 1 });
      for (let f of [0, 1]) quad(stone, at(f ? A : B, -0.35, 0), at(f ? B : A, -0.35, 0), at(f ? B : A, -0.35, 0.09), at(f ? A : B, -0.35, 0.09), [-nx, 0, -nz], ONE, { nc: 1 });
      for (let y of [0.45, 0.75, 1.05]) for (let f of [0, 1]) {
        quad(flat(iron), at(f ? A : B, 0.03, y), at(f ? B : A, 0.03, y), at(f ? B : A, 0.03, y + 0.05), at(f ? A : B, 0.03, y + 0.05), [f ? nx : -nx, 0, f ? nz : -nz], ONE, { nc: 1 });
        quad(flat(iron), at(f ? A : B, 0.03, y + 0.05), at(f ? B : A, 0.03, y + 0.05), at(f ? B : A, -0.03, y + 0.05), at(f ? A : B, -0.03, y + 0.05), [0, 1, 0], ONE, { nc: 1 });
      }
      for (; left < L; left += 1.8) { let x = a[0] + ux * left, z = a[1] + uz * left; slab(iron, x - 0.05, x + 0.05, z - 0.05, z + 0.05, 0.09, 1.16); }
      left -= L;
    }
  }
  buildBridges({ quad, wall, top, slab, ONE, flat, mat, ground, open, solid, iron });

  // ================ the main roads
  for (let [x0, x1, z0, z1] of C.avenues) {
    let along = x1 - x0 > z1 - z0,
      m = along ? (z0 + z1) / 2 : (x0 + x1) / 2,
      // the short ends reach the middle of the road they meet; 5.5 more was only for the pavement
      [a, c] = along ? [x0 + 1.8, x1 - 1.8] : [z0 + 1.8, z1 - 1.8],
      r = along ? [a, c, m - 3.7, m + 3.7] : [m - 3.7, m + 3.7, a, c];
    ROADS.push(r);
    ground("asphalt", ...r, along ? 0.0232 : 0.0236);
    // not where another main road crosses
    let free = (u, e = 0) => !C.avenues.some((q) => q[0] !== x0 && (along ? m > q[2] + 1.8 && m < q[3] - 1.8 && u > q[0] + 1.6 - e && u < q[1] - 1.6 + e : m > q[0] + 1.8 && m < q[1] - 1.8 && u > q[2] + 1.6 - e && u < q[3] - 1.6 + e));
    for (let u = a + 1; u < c - 1; u += 2.4) free(u, 1) && (along ? top(flat("#E8E4D8"), u, u + 1.1, m - 0.045, m + 0.045, 0.026, ONE, { nc: 1 }) : top(flat("#E8E4D8"), m - 0.045, m + 0.045, u, u + 1.1, 0.026, ONE, { nc: 1 }));
    for (let s of [-1, 1]) for (let u = a; u < c; u += 2) if (free(u + 1) && !((along ? inside(C.bridges, u + 1, m) : 0))) { let k = m + s * 3.7; along ? slab("#C8C2B6", u, min(c, u + 2), k - 0.07, k + 0.07, 0, 0.07, { nc: 1 }) : slab("#C8C2B6", k - 0.07, k + 0.07, u, min(c, u + 2), 0, 0.07, { nc: 1 }); }
    // zebra crossings where a side street comes out on both sides
    let last = -99;
    for (let u = a + 7; u < c - 7; u += 1) {
      if (u - last < 30 || !free(u, 4)) continue;
      let at = (v, o) => (along ? [v, m + o] : [m + o, v]);
      if (![-9, -7, 7, 9].every((o) => [-1.4, 0, 1.4].every((e) => inside(C.ways, ...at(u + e, o))))) continue;
      last = u;
      for (let v = -2.9; v < 3; v += 0.82) { let [x, z] = at(u, v); along ? top(flat("#E8E4D8"), x - 1, x + 1, z - 0.21, z + 0.21, 0.0265, ONE, { nc: 1 }) : top(flat("#E8E4D8"), x - 0.21, x + 0.21, z - 1, z + 1, 0.0265, ONE, { nc: 1 }); }
    }
  }

  // where the first road meets the Bund the pavement of the Bund ends, and the end of the second one is wide enough to turn round
  (ground("asphalt", 141.4, 148.6, -40, -32.4, 0.0242), ground("asphalt", 213, 225.6, -276.6, -267.4, 0.0245), ROADS.push([141.4, 148.6, -40, -32.4], [213, 225.6, -276.6, -267.4]));
  trafficLights(NEW_LIGHTS, i, tools, my);

  // ================ the houses
  let KINDS = [
      // picture of a floor, its width, the plain wall, the ledges, roof
      { up: "up_brick", per: 2, wall: "#B45C36", edge: "#EFE4CC", tile: "rtile" },
      { up: "up_cream", per: 2, wall: "#DCCDA6", edge: "#F4EBD2", tile: "rtile" },
      { up: "up_grey", per: 2, wall: "#8E9296", edge: "#5C6066" },
      { up: "hh_cream", per: 4, wall: "#E6D8B4", edge: "#F6EED8" },
      { up: "hh_rose", per: 4, wall: "#D29A8C", edge: "#F2E0D2" },
      { up: "nj_white", per: 3, wall: "#E2DDD2", edge: "#F4F2EC" },
      { up: "hh_shiku", per: 3, wall: "#83868C", edge: "#B4603E", tile: "tile", low: 1 },
      { up: "wk_brick", per: 3, wall: "#B0603E", edge: "#D8C8A8", tile: "tile" },
      { up: "bd_red", per: 2, wall: "#E2DCD0", edge: "#B4603E" },
    ],
    SHOPS = "sh_books sh_dress sh_flower sh_vinyl sh_ice sh_music sh_photo sh_tearoom sh_nbun sh_nfood sh_nmed sh_ntea sh_hcafe sh_hcake sh_htoy sh_hshoe sh_nshoe sh_nsweet sh_ncake sh_hglass sh_hcoat".split(" "),
    last = "",
    byRoad = (x, z) => C.avenues.some((q) => x > q[0] - 7 && x < q[1] + 7 && z > q[2] - 7 && z < q[3] + 7),
    isWay = (x, z) => inside(C.ways, x, z) || !!pieceNew(x, z),
    house = (x0, x1, z0, z1, sides, k, floors) => {
      let gh = 3, H = gh + floors * 3, wm = flat(k.wall), fm = mat(k.up);
      for (let s of ["s", "n", "e", "w"]) wall(wm, s, { s: z1, n: z0, e: x1, w: x0 }[s], s === "s" || s === "n" ? x0 : z0, s === "s" || s === "n" ? x1 : z1, 0, H);
      for (let s of ["s", "n", "e", "w"]) sides.includes(s) || dress.push([s, x0, x1, z0, z1, 0, H, k.up, k.per]);
      for (let s of sides) {
        let [a, c] = s === "s" || s === "n" ? [x0, x1] : [z0, z1],
          out = s === "s" || s === "e" ? 1 : -1,
          f = { s: z1, n: z0, e: x1, w: x0 }[s] + out * 0.03,
          w = c - a,
          n = max(1, round((w - 0.3) / k.per)),
          pw = min(w - 0.1, n * k.per);
        wall(fm, s, f, (a + c - pw) / 2, (a + c + pw) / 2, gh, H, n, floors, { move: floor(rnd() * 40), nc: 1 });
        // the ground floor: shops on busy streets, doors and windows on quiet ones
        let road = byRoad((x0 + x1) / 2 + (s === "e" ? 5 : s === "w" ? -5 : 0), (z0 + z1) / 2 + (s === "s" ? 5 : s === "n" ? -5 : 0)),
          parts = [], left = w - 0.3;
        for (; left >= 2;) {
          if (left >= 4 && rnd() < (road ? 0.85 : 0.42)) { let id; do id = pick(SHOPS); while (id === last); (parts.push([(last = id), 4]), (left -= 4)); }
          else if (rnd() < 0.55) (parts.push(["sh_door", 2]), (left -= 2));
          else if (left >= k.per) (parts.push([k.up, k.per]), (left -= k.per));
          else (parts.push(["sh_door", 2]), (left -= 2));
        }
        let u = (a + c) / 2 - parts.reduce((q, p) => q + p[1], 0) / 2;
        for (let [id, l] of parts) {
          wall(mat(id), s, f + out * 0.01, u, u + l, id === "sh_door" ? 0 : 0.02, 3, 1, 1, { nc: 1, move: id === k.up ? floor(rnd() * 40) : 0 });
          if (l === 4 && id !== k.up) { let [x, z] = s === "s" || s === "n" ? [u + 2, f + out * 1.1] : [f + out * 1.1, u + 2]; LAMPLIGHT.push([x, 1.2, z, 4.4, 1, 0.74, 0.42, 0.62]); }
          u += l;
        }
        // a ledge over the shops
        let e = f + out * 0.16;
        s === "s" || s === "n" ? slab(k.edge, x0, x1, min(f, e), max(f, e), 2.96, 3.1) : slab(k.edge, min(f, e), max(f, e), z0, z1, 2.96, 3.1);
      }
      slab(k.edge, x0 - 0.14, x1 + 0.14, z0 - 0.14, z1 + 0.14, H - 0.1, H + 0.2);
      // half of them with a tiled roof
      if (k.tile && rnd() < 0.75) {
        let y = H + 0.2, up = 1.5, m = mat(k.tile), long = x1 - x0 > z1 - z0, e = 0.25, [a, b, c, d] = [x0 - e, x1 + e, z0 - e, z1 + e];
        if (long) {
          let v = (c + d) / 2, L = (b - a) / 0.75, n = hypot(up, (d - c) / 2);
          (quad(m, [a, y, d], [b, y, d], [b, y + up, v], [a, y + up, v], [0, (d - c) / 2 / n, up / n], [[0, 0], [L, 0], [L, 5], [0, 5]]), quad(m, [b, y, c], [a, y, c], [a, y + up, v], [b, y + up, v], [0, (d - c) / 2 / n, -up / n], [[0, 0], [L, 0], [L, 5], [0, 5]]));
          (quad(wm, [b, y, d], [b, y, c], [b, y + up, v], [b, y + up, v], [1, 0, 0], ONE), quad(wm, [a, y, c], [a, y, d], [a, y + up, v], [a, y + up, v], [-1, 0, 0], ONE));
        } else {
          let v = (a + b) / 2, L = (d - c) / 0.75, n = hypot(up, (b - a) / 2);
          (quad(m, [b, y, d], [b, y, c], [v, y + up, c], [v, y + up, d], [up / n, (b - a) / 2 / n, 0], [[0, 0], [L, 0], [L, 5], [0, 5]]), quad(m, [a, y, c], [a, y, d], [v, y + up, d], [v, y + up, c], [-up / n, (b - a) / 2 / n, 0], [[0, 0], [L, 0], [L, 5], [0, 5]]));
          (quad(wm, [a, y, d], [b, y, d], [v, y + up, d], [v, y + up, d], [0, 0, 1], ONE), quad(wm, [b, y, c], [a, y, c], [v, y + up, c], [v, y + up, c], [0, 0, -1], ONE));
        }
      }
      (solid(x0, x1, z0, z1, 0, H + 0.3), HOUSEAIR.push([x0, x1, z0, z1, H]));
    },
    // houses side by side along x (or z), as wide as their pictures want
    row = (x0, x1, z0, z1, sides, ends, high) => {
      let long = sides.includes("s") || sides.includes("n"),
        [a, c] = long ? [x0, x1] : [z0, z1],
        n = max(1, round((c - a) / (7 + rnd() * 3))),
        was = null;
      for (let j = 0; j < n; j++) {
        let k; do k = pick(KINDS); while (k === was);
        was = k;
        let u = a + ((c - a) * j) / n, v = a + ((c - a) * (j + 1)) / n,
          s = [...sides, ...(j ? [] : [ends[0]]), ...(j < n - 1 ? [] : [ends[1]])].filter(Boolean),
          f = min(k.low ? 2 : 5, max(1, high + floor(rnd() * 3) - 1));
        long ? house(u, v, z0, z1, s, k, f) : house(x0, x1, u, v, s, k, f);
      }
    };
  for (let [x0, x1, z0, z1] of C.blocks) {
    let w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2,
      // a side with a street in front of it gets windows; one that touches another house does not
      sees = { s: [cx, z1 + 1], n: [cx, z0 - 1], e: [x1 + 1, cz], w: [x0 - 1, cz] },
      on = (s) => {
        let hit = 0;
        for (let t = 0.1; t < 1; t += 0.2) (s === "s" || s === "n" ? isWay(x0 + w * t, sees[s][1]) : isWay(sees[s][0], z0 + d * t)) && hit++;
        return hit ? s : "";
      },
      [S_, N, E, W] = ["s", "n", "e", "w"].map(on),
      high = 2 + (byRoad(x0 - 1, cz) || byRoad(x1 + 1, cz) || byRoad(cx, z0 - 1) || byRoad(cx, z1 + 1) ? 1 : 0),
      D = 8.5;
    block(x0 - 0.3, x1 + 0.3, z0 - 0.3, z1 + 0.3);
    if (min(w, d) < 19) w >= d ? row(x0, x1, z0, z1, [S_ || (N ? "" : "s"), N].filter(Boolean), [W, E], high) : row(x0, x1, z0, z1, [E || (W ? "" : "e"), W].filter(Boolean), [N, S_], high);
    else {
      (row(x0, x1, z1 - D, z1, ["s"], [W, E], high), row(x0, x1, z0, z0 + D, ["n"], [W, E], high));
      (row(x0, x0 + D, z0 + D, z1 - D, ["w"], ["", ""], high), row(x1 - D, x1, z0 + D, z1 - D, ["e"], ["", ""], high));
      top(flat("#9AA58A"), x0 + D, x1 - D, z0 + D, z1 - D, 0.03, ONE, { nc: 1 });
    }
  }
  // the last corners of the town, and the sides of a place that have no way through: a garden wall
  let low = (x0, x1, z0, z1, h = 2.6) => {
    let m = mat("brick"), nx = (x1 - x0) / 2, nz = (z1 - z0) / 2, v = h / 2.7;
    (wall(m, "s", z1, x0, x1, 0, h, nx, v), wall(m, "n", z0, x0, x1, 0, h, nx, v), wall(m, "e", x1, z0, z1, 0, h, nz, v), wall(m, "w", x0, z0, z1, 0, h, nz, v));
    (slab("#4A4E54", x0 - 0.06, x1 + 0.06, z0 - 0.06, z1 + 0.06, h, h + 0.14), solid(x0, x1, z0, z1, 0, h + 0.1), block(x0 - 0.3, x1 + 0.3, z0 - 0.3, z1 + 0.3), HOUSEAIR.push([x0, x1, z0, z1, h]));
  };
  for (let r of C.edge) low(...r);
  for (let [s, a, c, l] of C.thin) {
    let out = s === "s" || s === "e" ? 1 : -1, side = s === "e" || s === "w";
    // no wall in front of a house: that one closes the side by itself
    let shut = (u) => { let [x, z] = side ? [l - out * 0.45, u + 0.5] : [u + 0.5, l - out * 0.45]; return [-0.45, 0, 0.45].every((e) => SOLIDS.some((s) => s[2] < 0.5 && s[3] > 2.4 && x + (side ? 0 : e) > s[0] && x + (side ? 0 : e) < s[1] && z + (side ? e : 0) > s[4] && z + (side ? e : 0) < s[5] && !TREES.has(s))); };
    for (let u = a; u < c; u += 1) {
      let e = u;
      while (e < c && !shut(e) && (side ? inside(C.ways, l + out * 0.5, e + 0.5) : inside(C.ways, e + 0.5, l + out * 0.5))) e++;
      if (e - u >= 1) side ? low(min(l, l + out * 0.3), max(l, l + out * 0.3), u, e) : low(u, e, min(l, l + out * 0.3), max(l, l + out * 0.3));
      u = max(u, e);
    }
  }

  // ================ what stands in the streets: plane trees along the walls, benches, flower pots, scooters
  // along the big river it is like on the Bund, all the way: pale red paving, lamps with three globes, flowers, benches that look at the
  // water (ilkem, 1 January 2027: "as soon as the big river is there should be a Bund area, and it should go all the way")
  function riverWalk() {
    let WIDE = 6, { mn } = BUILT.sh, paving = mat("prom", { keep: 1 }), FLOWERS = ["#C8323A", "#E8646A", "#F6D266", "#C8323A"];
    for (let line of C.shore) {
      let way = line.map((p, k) => (k ? hypot(p[0] - line[k - 1][0], p[1] - line[k - 1][1]) : 0)).reduce((a, b) => a + b);
      if (way < 9 || line.some((p) => p[1] < -37)) continue; // that is the creek
      // away from the water, at each piece and at each corner
      let land = line.slice(1).map((b, k) => { let a = line[k], L = hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; }),
        corner = line.map((p, k) => { let [a, b] = [land[max(0, k - 1)], land[min(land.length - 1, k)]], e = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[0] + b[0]) / e, (a[1] + b[1]) / e]; });
      for (let k = 1; k < line.length; k++) {
        let [a, b] = [line[k - 1], line[k]], [ca, cb] = [corner[k - 1], corner[k]], [nx, nz] = land[k - 1],
          L = hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L,
          // t: how far along, o: how far from the water
          at = (t, o, y) => { let p = [a[0] + ca[0] * o, a[1] + ca[1] * o], q = [b[0] + cb[0] * o, b[1] + cb[1] * o]; return [p[0] + (q[0] - p[0]) * t, y, p[1] + (q[1] - p[1]) * t]; },
          strip = (m, t0, t1, o0, o1, y) => { let w = [at(t0, o1, y), at(t1, o1, y), at(t1, o0, y), at(t0, o0, y)]; quad(m, ...w, [0, 1, 0], w.map((p) => [p[0] / 2, -p[2] / 2]), { nc: 1 }); },
          first = 0, n = ceil(L / 20);
        if (alongPudong(a, b)) continue;
        for (let j = 0; j < n; j++) {
          let t0 = first + ((1 - first) * j) / n, t1 = first + ((1 - first) * (j + 1)) / n;
          (strip(paving, t0, t1, 0.3, WIDE, 0.03), strip(flat("#C8C2B6"), t0, t1, WIDE - 0.1, WIDE + 0.12, 0.034));
        }
        let free = (x, z) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([e, f]) => inside(C.ways, x + e, z + f)) && !SOLIDS.some((s) => x > s[0] - 1 && x < s[1] + 1 && z > s[4] - 1 && z < s[5] + 1) && room(x, z, 2.2),
          here = (u, o) => [a[0] + ux * u + nx * o, a[1] + uz * u + nz * o],
          turn = Math.atan2(-uz, ux), look = Math.atan2(-nx, -nz);
        for (let u = first * L + 3.4, j = 0; u < L - 2; u += 4.3, j++) {
          let [x, z] = here(u, 4.1);
          if (free(x, z)) {
            if (j % 2) {
              (cube("#B8AC92", 2.6, 0.45, 0.8, x, 0.24, z, turn), cube("#4E7A44", 2.4, 0.12, 0.6, x, 0.5, z, turn));
              for (let e = 0; e < 30; e++) { let s = -1.1 + (e % 10) * 0.244, w = (floor(e / 10) - 1) * 0.19 + (e % 2) * 0.06; cube(FLOWERS[(e * 7) % 4], 0.11, 0.1, 0.11, x + ux * s + nx * w, 0.59 + ((e * 7) % 3) * 0.03, z + uz * s + nz * w, turn); }
              for (let s of [-0.9, 0, 0.9]) post(x + ux * s, z + uz * s, 0.5);
            } else {
              (add(mn(0.06, 0.09, 2.7, 8), flat("#2E4A40"), x, 1.35, z), cube("#2E4A40", 1, 0.06, 0.06, x, 2.6, z, turn), post(x, z, 0.3), LAMPLIGHT.push([x, 2.6, z, 5.4, 1, 0.86, 0.6, 0.6]));
              for (let s of [-0.5, 0, 0.5]) add(new THREE.IcosahedronGeometry(0.17, 1), flat("#FFF4D8", { glow: 1 }), x + ux * s, s ? 2.8 : 3.02, z + uz * s, 0, { nc: 1 });
            }
            put.push([x, z]);
          }
          if (j % 4 === 1) { let [x, z] = here(u, 1); free(x, z) && (bench(x, z, look), put.push([x, z])); }
        }
      }
    }
    // the road of the Bund ends here; on foot one walks on along the water
    slab("#C8C2B6", 140.9, 141.1, -34.6, -27, 0, 0.1);
    for (let z = -34; z < -27; z += 1.3) (slab("#3A4248", 140.55, 140.75, z - 0.1, z + 0.1, 0, 0.75), slab("#E8E4D8", 140.54, 140.76, z - 0.11, z + 0.11, 0.55, 0.64), post(140.65, z, 0.16));
  }
  // the gate of the City God Temple and the round door of Yu Garden stay in sight from the river
  let put = [[69.5, 58, 4.2], [69.5, 61, 4.2], [110, 48.1, 2.6]], room = (x, z, r) => !put.some((p) => hypot(p[0] - x, p[1] - z) < max(r, p[2] || 0)) && !nearSpan(x, z, 1, 7);
  // a tree is 15,000 triangles: on the far bank, which one sees as a whole from Nanpu Bridge, two of three are flower pots
  let southern = 0, plant = (x, z, r) => (z > 104 && x < 130 && southern++ % 3 ? (flowers(x, z, [["#E86A8A", "#F6C8D8"], ["#F6C21E", "#F4F0EC"], ["#C8323A", "#F6A03A"]][southern % 3]), post(x, z, 0.4)) : smallTree(x, z, r));
  riverWalk();
  for (let [x0, x1, z0, z1] of C.blocks)
    for (let [s, a, c, f] of [["s", x0, x1, z1], ["n", x0, x1, z0], ["e", z0, z1, x1], ["w", z0, z1, x0]]) {
      let out = s === "s" || s === "e" ? 1 : -1,
        at = (u, o) => (s === "s" || s === "n" ? [u, f + out * o] : [f + out * o, u]);
      for (let u = a + 3 + rnd() * 4; u < c - 2; u += 6 + rnd() * 5) {
        let q = rnd(), [x, z] = at(u, 1.9), road = byRoad(...at(u, 1));
        // the middle of the street stays free, and so do crossings and the way into a place
        if (![0.7, 3, 4.2, 5].every((o) => [-1.2, 1.2].every((e) => inside(C.ways, ...at(u + e, o)))) || !room(x, z, 4.6) || (road && !inside(C.ways, ...at(u, 2.6)))) continue;
        if (C.avenues.some((r) => x > r[0] + 0.9 && x < r[1] - 0.9 && z > r[2] + 0.9 && z < r[3] - 0.9)) continue;
        let near = at(u, 0.75);
        if (q < 0.5) (plant(x, z, rnd() * 6), put.push([x, z]));
        else if (q < 0.62) (bench(...at(u, 0.8), { s: 0, n: PI, e: PI / 2, w: -PI / 2 }[s]), put.push(near));
        else if (q < 0.76) (flowers(...at(u, 0.55), pick([["#E86A8A", "#F6C8D8"], ["#F6C21E", "#F4F0EC"], ["#C8323A", "#F6A03A"]])), post(...at(u, 0.55), 0.4), put.push(near));
        // shared bikes, never far away
        else if (!BIKES.some((b) => hypot(b.x - x, b.z - z) < 42)) (rack(...at(u, 1.3), { s: 0, n: PI, e: PI / 2, w: -PI / 2 }[s], pick(["byb", "yby", "bbyy"])), put.push(near));
        else if (q < 0.9) (scooter(...near, pick(["#C8504A", "#4A8A9A", "#E8DCC4", "#5E9A6E", "#E8B84A"])), put.push(near));
      }
    }
  // wide open ground gets trees with a bench here and there; the way of the man in yellow (91) stays free
  for (let x = -176; x < 326; x += 7.5) for (let z = -446; z < 214; z += 7.5) {
    let X = x + rnd() * 2, Z = z + rnd() * 2;
    if (![0, 1, 2, 3, 4, 5, 6, 7].every((k) => inside(C.ways, X + 4.6 * Math.cos((k * PI) / 4), Z + 4.6 * Math.sin((k * PI) / 4))) || inside(C.avenues, X, Z, 2.4) || !room(X, Z, 5.5) || hypot(X - PHONES.phone2[0], Z - PHONES.phone2[1]) < 7) continue;
    if (TAIL.some((b, k) => { let a = TAIL[k - 1]; if (!a) return !1; let l = hypot(b[0] - a[0], b[1] - a[1]), t = max(0, min(1, ((X - a[0]) * (b[0] - a[0]) + (Z - a[1]) * (b[1] - a[1])) / l / l)); return hypot(X - a[0] - (b[0] - a[0]) * t, Z - a[1] - (b[1] - a[1]) * t) < 1.8; })) continue;
    (plant(X, Z, rnd() * 6), put.push([X, Z]));
    rnd() < 0.3 && inside(C.ways, X, Z + 2) && bench(X, Z + 1.3, 0);
  }
  // the flower stand next to the second phone of the red box (91)
  {
    let [x, z] = [PHONES.phone2[0] - 0.4, PHONES.phone2[1] - 3.2], m = flat("#4E7A5A");
    (slab(m, x - 2.1, x + 2.1, z - 1.6, z, 0, 2.7), slab("#F4EBD2", x - 2.3, x + 2.3, z - 1.8, z + 0.2, 2.7, 2.86), solid(x - 2.1, x + 2.1, z - 1.6, z, 0, 2.9), HOUSEAIR.push([x - 2.1, x + 2.1, z - 1.6, z, 2.8]), block(x - 2.3, x + 2.3, z - 1.8, z + 0.75));
    (wall(mat("sh_flower"), "s", z + 0.03, x - 1.8, x + 1.8, 0.02, 2.66, 1, 1, { nc: 1 }), LAMPLIGHT.push([x, 1.2, z + 1.1, 4.4, 1, 0.74, 0.42, 0.62]));
    for (let k = 0; k < 6; k++) flowers(x - 1.7 + k * 0.68, z + 0.5, [["#C8323A"], ["#F6C21E"], ["#E86A8A", "#F4F0EC"], ["#9A7AC4"]][k % 4], 10);
  }

  // ================ windows and doors on every side that was left plain, as far as nothing stands in front of it
  for (let [side, x0, x1, z0, z1, y0, y1, id, per = 2] of dress) {
    let along = side === "s" || side === "n", out = side === "s" || side === "e" ? 1 : -1,
      line = { s: z1, n: z0, e: x1, w: x0 }[side], [a, c] = along ? [x0, x1] : [z0, z1],
      n = floor((c - a - 0.1) / per), floors = max(1, round((y1 - y0) / (/^bd/.test(id) ? 3.4 : 3))), h = (y1 - y0) / floors;
    if (n < 1 || y1 - y0 < 2.4 || min(x1 - x0, z1 - z0) < 0.6) continue;
    let [l, m] = [min(line + out * 0.08, line + out * 0.5), max(line + out * 0.08, line + out * 0.5)],
      near = SOLIDS.filter((s) => (along ? s[0] < c && s[1] > a && s[4] < m && s[5] > l : s[4] < c && s[5] > a && s[0] < m && s[1] > l) && !TREES.has(s)),
      taken = (u, y) => near.some((s) => y > s[2] && y < s[3] && (along ? u > s[0] && u < s[1] : u > s[4] && u < s[5])),
      from = (a + c - n * per) / 2;
    for (let q = 0; q < floors; q++) {
      let free = (j) => j < n && [0.06, 0.5, 0.94].every((t) => [0.15, 0.85].every((e) => !taken(from + (j + t) * per, y0 + (q + e) * h)));
      for (let j = 0; j < n; j++) {
        let e = j;
        while (free(e)) e++;
        if (e === j) continue;
        let u = from + j * per, v = from + e * per, mid = (u + v) / 2;
        wall(mat(id), side, line + out * 0.035, u, v, y0 + q * h, y0 + (q + 1) * h, e - j, 1, { nc: 1 });
        // a way in, where one can walk up to it
        if (!q && y0 < 0.1 && v - u >= 2 && (along ? isWay(mid, line + out * 1.2) : isWay(line + out * 1.2, mid))) wall(mat("sh_door"), side, line + out * 0.05, mid - 1, mid + 1, 0, min(3, h), 1, 1, { nc: 1 });
        j = e;
      }
    }
  }

  // ================ into the scene
  for (let h of heaps.values()) {
    let g = new THREE.BufferGeometry();
    (g.setAttribute("position", new THREE.Float32BufferAttribute(h.p, 3)), g.setAttribute("normal", new THREE.Float32BufferAttribute(h.n, 3)), g.setAttribute("uv", new THREE.Float32BufferAttribute(h.u, 2)));
    let m = add(g, h.m, h.x, 0, h.z, 0, { nc: h.nc });
    m.noAir = 1;
  }
}
// the place that covers a point in new coordinates
var pieceNew = (x, z) => PIECES.find((p) => abs_(x - p.X) <= p.w / 2 && abs_(z - p.Z) <= p.d / 2),
  abs_ = Math.abs;

// Where a street comes into a place there can be half a metre that belongs to neither of them: Lin walks over it
function joinPlaces() {
  let more = [], deep = (at) => [1.3, 1.7, 2.1, 2.5, 2.9].find((o) => walkable(...at(-o)));
  for (let p of PIECES) {
    if (!p.w) continue;
    for (let [side, out] of [["x", -1], ["x", 1], ["z", -1], ["z", 1]]) {
      let x = side === "x", f = x ? p.X + (out * p.w) / 2 : p.Z + (out * p.d) / 2, m = x ? p.Z : p.X, half = (x ? p.d : p.w) / 2, from = null;
      for (let u = m - half + 0.25; u <= m + half + 0.25; u += 0.25) {
        let at = (o) => (x ? [f + out * o, u] : [u, f + out * o]),
          gap = u < m + half && walkable(...at(1.1)) && walkable(...at(-1.9)) && ![0.6, 0.2, -0.2, -0.6, -1, -1.4].every((o) => walkable(...at(o))) && ![0.6, 0.2, -0.2, -0.6, -1, -1.4].some((o) => { let [X, Z] = at(o); return SOLIDS.some((s) => X > s[0] - 0.2 && X < s[1] + 0.2 && Z > s[4] - 0.2 && Z < s[5] + 0.2); });
        // a house right behind the edge: up to its wall
        if (u < m + half && [...CITYPLAN.blocks, ...CITYPLAN.edge].some((b) => { let [X, Z] = at(0.6); return X > b[0] && X < b[1] && Z > b[2] && Z < b[3]; }) && !walkable(...at(-0.6)) && deep(at) && ![-0.4, -0.8, -1.2, -1.6].some((o) => { let [X, Z] = at(o); return SOLIDS.some((s) => X > s[0] - 0.2 && X < s[1] + 0.2 && Z > s[4] - 0.2 && Z < s[5] + 0.2); })) {
          let l = deep(at) + 0.1, [a, b] = out > 0 ? [f - l, f - 0.35] : [f + 0.35, f + l];
          more.push(x ? [a, b, u - 0.14, u + 0.14] : [u - 0.14, u + 0.14, a, b]);
        }
        if (gap && from === null) from = u;
        if (!gap && from !== null) { let [a, b] = [f - 1.9, f + 1.9]; (more.push(x ? [a, b, from - 0.2, u - 0.05] : [from - 0.2, u - 0.05, a, b]), (from = null)); }
      }
    }
  }
  OPEN.push(...more);
}

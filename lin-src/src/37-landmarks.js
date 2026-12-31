// Three places after photos from Shanghai: the bazaar behind Yu Garden with its curled roofs and red lanterns,
// Nanjing Road (the part of East avenue without cars), and the round-nosed brick house where Anfu Road meets the avenue.
// what stands upstairs in the bazaar: tables as [x, floor, z], and the silk from x to x
var UP_TABLES = [[-90.6, 3.3, 24.5], [-86.6, 3.3, 24.5], [-79, 3.3, 24.6], [-76.2, 3.3, 24.6], [-73.4, 3.3, 24.6], [-78, 6.1, 24.6], [-74.4, 6.1, 24.6]],
  UP_SILK = [-68.6, -59],
  UP_LADDERS = [-66.2, -80.5, -72];
function landmarks(i, tools, sh, my) {
  let { on, ground, solid, block, post, open } = tools,
    { add, plane, mat, flat } = i,
    { L: rnd, mn } = sh,
    { cube, bigTree, smallTree, bench } = my,
    { PI, sin, cos, abs, hypot, min, max, round } = Math,
    W = PI / 2,
    G = { glow: 1 },
    pic = (id, w, h, x, y, z, r = 0, g = G) => add(plane(id, w, h, { fit: 1 }), mat(id, g), x, y, z, r, { nc: 1 }),
    geo = (pos, uv) => {
      let g = new THREE.BufferGeometry();
      (g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)), g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)), g.computeVertexNormals());
      return g;
    },
    // walls along a line of points [x, z] (the outside is on the right hand when you walk along it); a picture every per metres
    skin = (pts, y0, y1, id, per, floors = 1, o = {}) => {
      let len = [0];
      for (let k = 1; k < pts.length; k++) len.push(len[k - 1] + hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
      let L = len[len.length - 1],
        n = max(1, round(L / per)),
        pos = [],
        uv = [];
      for (let k = 1; k < pts.length; k++) {
        let [a, b] = pts[k - 1],
          [c, d] = pts[k],
          u = (len[k - 1] / L) * n,
          v = (len[k] / L) * n;
        (pos.push(a, y0, b, c, y0, d, c, y1, d, a, y0, b, c, y1, d, a, y1, b), uv.push(u, 0, v, 0, v, floors, u, 0, v, floors, u, floors));
      }
      return add(geo(pos, uv), mat(id, o), 0, 0, 0);
    },
    // the same line, moved outwards
    grow = (pts, by, closed) =>
      pts.map(([x, z], k) => {
        let n = pts.length,
          p = closed ? pts[(k + n - 1) % n] : pts[max(0, k - 1)],
          q = closed ? pts[(k + 1) % n] : pts[min(n - 1, k + 1)],
          dx = q[0] - p[0],
          dz = q[1] - p[1],
          l = hypot(dx, dz) || 1;
        return [x - (dz / l) * by, z + (dx / l) * by];
      }),
    ring = (pts) => [...pts, pts[0]],
    lid = (pts, y, c) => {
      let pos = [],
        uv = [],
        mx = pts.reduce((s, p) => s + p[0], 0) / pts.length,
        mz = pts.reduce((s, p) => s + p[1], 0) / pts.length;
      ring(pts).forEach((p, k, a) => k && (pos.push(mx, y, mz, a[k - 1][0], y, a[k - 1][1], p[0], y, p[1]), uv.push(0, 0, 1, 0, 1, 1)));
      return add(geo(pos, uv), flat(c), 0, 0, 0);
    },
    // a ledge that runs around a house
    ledge = (pts, y, h, by, c) => {
      let out = grow(pts, by, 1),
        r = ring(out),
        pos = [],
        uv = [];
      for (let k = 1; k < r.length; k++) {
        let [a, b] = r[k - 1],
          [e, d] = r[k];
        (pos.push(a, y, b, e, y, d, e, y + h, d, a, y, b, e, y + h, d, a, y + h, b), uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1));
      }
      (add(geo(pos, uv), flat(c), 0, 0, 0), lid(out, y + h, c));
      let under = lid([...out].reverse(), y, c);
      under.castShadow = !1;
    },
    // an outline with round corners, corners in the order south-west, south-east, north-east, north-west
    shape = (x0, x1, z0, z1, r) => {
      let pts = [],
        corner = (cx, cz, q, a) => {
          if (!q) return pts.push([cx, cz]);
          for (let k = 0; k <= 6; k++) { let t = a - (k / 6) * W; pts.push([cx + cos(t) * q, cz + sin(t) * q]); }
        };
      (corner(x0 + r[0], z1 - r[0], r[0], PI), corner(x1 - r[1], z1 - r[1], r[1], W), corner(x1 - r[2], z0 + r[2], r[2], 0), corner(x0 + r[3], z0 + r[3], r[3], -W));
      return pts;
    },
    lantern = (x, y, z, s = 0.3) => {
      let m = add(new THREE.IcosahedronGeometry(s, 1), flat("#E8302A", G), x, y, z, 0, { nc: 1 });
      m.scale.y = 0.86;
      (cube("#F6C24A", s * 0.8, 0.05, s * 0.8, x, y + s * 0.86, z, 0, { nc: 1, glow: 1 }), cube("#F6C24A", s * 0.7, 0.05, s * 0.7, x, y - s * 0.86, z, 0, { nc: 1, glow: 1 }), cube("#F6A83A", 0.05, 0.2, 0.05, x, y - s * 0.86 - 0.12, z, 0, { nc: 1, glow: 1 }));
    },
    // ---- a roof that sweeps up at its corners, dark tiles above and red wood below. w, d: with the overhang; ridge: how long the top is
    swept = (x, z, w, d, y, h, lift, ridge = w - d, turn = 0, { edge = "#2C2F35", tip = "#C8CCD2", top = "tile", knob = "#4A4E54" } = {}) =>
      on(x, z, turn, () => {
        let N = 12,
          M = 5,
          at = (side, u, s) => {
            // side 0 south, 1 east, 2 north, 3 west; u from -1 to 1 along it; s from the eave to the top
            let c = abs(u) ** 5 * (1 - s) ** 2,
              hw = (w / 2) * (1 - s) + (ridge / 2) * s + c * 0.4,
              hd = (d / 2) * (1 - s) + c * 0.4,
              up = y + h * s ** 1.45 + lift * c;
            return side === 0 ? [u * hw, up, hd] : side === 1 ? [hw, up, -u * hd] : side === 2 ? [-u * hw, up, -hd] : [-hw, up, u * hd];
          },
          pos = [],
          low = [],
          uv = [];
        for (let side = 0; side < 4; side++)
          for (let k = 0; k < N; k++)
            for (let q = 0; q < M; q++) {
              let U = [(k / N) * 2 - 1, ((k + 1) / N) * 2 - 1],
                V = [q / M, (q + 1) / M],
                a = at(side, U[0], V[0]),
                b = at(side, U[1], V[0]),
                c = at(side, U[1], V[1]),
                e = at(side, U[0], V[1]),
                l = (side % 2 ? d : w) / 2 / 0.75,
                t = hypot(h, d / 2) / 0.55;
              pos.push(...a, ...b, ...c, ...a, ...c, ...e);
              uv.push(U[0] * l, V[0] * t, U[1] * l, V[0] * t, U[1] * l, V[1] * t, U[0] * l, V[0] * t, U[1] * l, V[1] * t, U[0] * l, V[1] * t);
              if (q < 2) for (let p of [a, c, b, a, e, c]) low.push(p[0], p[1] - 0.1, p[2]);
            }
        add(geo(pos, uv), mat(top), 0, 0, 0);
        add(geo(low, low.flatMap((_, k) => (k % 3 ? [] : [low[k] / 0.6, low[k + 2] / 0.6]))), mat("bz_under", G), 0, 0, 0, 0, { nc: 1 });
        // the edge of the eave, and the horns on its corners
        for (let side = 0; side < 4; side++)
          for (let k = 0; k < N; k++) {
            let a = at(side, (k / N) * 2 - 1, 0),
              b = at(side, ((k + 1) / N) * 2 - 1, 0),
              l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
              m = cube(edge, l + 0.03, 0.13, 0.12, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.03, (a[2] + b[2]) / 2);
            m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize());
          }
        for (let a of [-1, 1])
          for (let b of [-1, 1]) {
            let hx = w / 2 + 0.4,
              hz = d / 2 + 0.4;
            for (let k = 0; k < 5; k++) { let q = k * 0.11, s = 0.2 - k * 0.026; cube(k === 4 ? tip : edge, s, 0.3, s, a * (hx + q * (1 - k * 0.1)), y + lift + 0.08 + k * 0.23, b * (hz + q * (1 - k * 0.1)), W / 2); }
          }
        ridge > 0.4 && (cube(edge, ridge + 0.3, 0.26, 0.24, 0, y + h + 0.06, 0), cube(knob, 0.26, 0.5, 0.26, -ridge / 2 - 0.1, y + h + 0.2, 0), cube(knob, 0.26, 0.5, 0.26, ridge / 2 + 0.1, y + h + 0.2, 0));
      });

  Object.assign(sh, { swept, lantern, skin, ring, shape, ledge, lid }); // also for the tall streets (38)

  // ================ the bazaar
  {
    let RED = "#7A2620",
      DARK = "#4E1C1A",
      WHITE = "#EDE6DA",
      SHOPS = ["bz_shop1", "bz_shop2", "bz_shop3"],
      nth = 0,
      // one house. f: the line its front stands on, looking to the south (s = 1) or the north (s = -1); a to c along the street
      hall = (s, f, a, c, depth, floors, o = {}) => {
        let w = c - a,
          m = (a + c) / 2,
          H = 3.2 + floors * 2.8,
          n = max(2, round(w / 2.7)),
          b = w / n,
          me = nth++;
        on(m, f, s > 0 ? 0 : PI, () => {
          // deep: upstairs is one open room from the railing to the back wall, where you can walk (96)
          let L = o.deep ? 3.08 : H;
          (cube(WHITE, w, L, depth - 0.9, 0, L / 2, -depth / 2 - 0.45), cube(WHITE, 0.24, L, 0.9, -w / 2 + 0.12, L / 2, -0.45), cube(WHITE, 0.24, L, 0.9, w / 2 - 0.12, L / 2, -0.45));
          if (o.deep) {
            (cube("#E2D2B4", w, H - 3.1, 0.14, 0, (H + 3.1) / 2, 0.07 - depth), cube(DARK, w, 0.1, depth, 0, H - 0.05, -depth / 2));
            for (let q = 0; q < floors; q++) {
              let y = 3.2 + q * 2.8;
              (cube(DARK, w, 0.24, depth, 0, y - 0.02, -depth / 2), cube("#A06C44", w - 0.04, 0.02, depth, 0, y + 0.11, -depth / 2), cube("#5E241C", w, 0.8, 0.04, 0, y + 0.5, 0.22));
              // the ends: a wall, or a wide way through to the next house
              for (let e of [-1, 1]) {
                let way = !q && o.deep.includes(e < 0 ? "e" : "w"),
                  x = e * (w / 2 - 0.08);
                way ? (cube("#E2D2B4", 0.16, 2.6, depth - 2.5, x, y + 1.4, -(depth + 2.5) / 2), cube(RED, 0.18, 0.4, depth, x, y + 2.5, -depth / 2)) : cube("#E2D2B4", 0.16, 2.6, depth, x, y + 1.4, -depth / 2);
              }
            }
          }
          for (let k = 0; k < n; k++) {
            let x = -w / 2 + b * (k + 0.5);
            add(plane(SHOPS[(k + me) % 3], b, 3.1, { fit: 1 }), mat(SHOPS[(k + me) % 3], G), x, 1.55, -0.86, 0, { nc: 1 });
          }
          // where you can walk upstairs the lanterns hang outside the railing, out of your eyes, and not in front of a ladder
          let hang = (x, y) => (o.deep ? UP_LADDERS.every((l) => Math.abs((a + c) / 2 - x - l) > 0.75) && lantern(x, y, 0.62, 0.24) : lantern(x, y, -0.12, 0.27));
          for (let q = 0; q < floors; q++) {
            let y = 3.2 + q * 2.8;
            (cube(DARK, w, 0.24, 1.3, 0, y - 0.02, -0.35), cube(WHITE, w + 0.04, 0.16, 0.06, 0, y - 0.02, 0.31), cube("#FFE9C0", w - 0.5, 0.06, 0.05, 0, y + 2.42, -0.8, 0, { glow: 1, nc: 1 }));
            for (let k = 0; k < n; k++) {
              let x = -w / 2 + b * (k + 0.5);
              (add(plane("bz_win", b, 2.5, { fit: 1 }), mat("bz_win", G), x, y + 1.35, o.deep ? 0.15 - depth : -0.87, 0, { nc: 1 }), add(plane("bz_rail", b, 0.8, { fit: 1 }), mat("bz_rail", G), x, y + 0.5, 0.26, 0), add(plane("bz_fret", b, 0.4, { fit: 1 }), mat("bz_fret", { cut: 1, two: 1 }), x, y + 2.35, 0.2));
              ((k + q + me) % 3 !== 2 || o.full) && [-0.62, 0, 0.62].forEach((e, j) => hang(x + e * (b / 2.7), y + 1.8 - (j % 2) * 0.12));
              !o.deep && (k + q + me) % 3 === 0 && [-0.35, 0.35].forEach((e) => lantern(x + e, y + 1.22, -0.12, 0.2));
            }
            cube("#8A3A2A", w, 0.09, 0.14, 0, y + 0.94, 0.26);
          }
          for (let k = 0; k <= n; k++) {
            let x = min(w / 2 - 0.1, max(-w / 2 + 0.1, -w / 2 + b * k));
            (cube(RED, 0.2, 3.1, 0.2, x, 1.55, -0.76), cube(RED, 0.18, H - 3.2, 0.18, x, 3.2 + (H - 3.2) / 2, 0.2));
            for (let q = 0; q < floors; q++) (cube("#D8A23A", 0.2, 0.2, 0.2, x, 2.86 + q * 2.8, 0.2), cube("#A8781E", 0.12, 0.12, 0.12, x, 2.7 + q * 2.8, 0.2));
          }
          // the little roof over the shops, and the board with the name
          (cube("#33363C", w + 0.1, 0.1, 0.8, 0, 3.02, 0.42).rotation.x = 0.42);
          for (let e of [-1, 1]) for (let k = 0; k < 3; k++) cube("#2C2F35", 0.14, 0.2, 0.2, e * (w / 2 + k * 0.05), 2.95 + k * 0.16, 0.78 + k * 0.1);
          o.sign && (cube("#2A1A16", 2.7, 0.8, 0.1, 0, 2.5, -0.2), pic(o.sign, 2.6, 0.7, 0, 2.5, -0.14));
          o.tall && (cube("#5A5048", 0.8, 2.6, 0.1, o.at || 0, 3.2 + 1.5, 0.36), pic(o.tall, 0.72, 2.5, o.at || 0, 3.2 + 1.5, 0.42));
          // white gable walls with dark beams on the sides
          for (let e of [-1, 1]) for (let y = 3.2; y < H; y += 2.8) cube(DARK, 0.05, 0.16, depth, e * (w / 2 + 0.01), y, -depth / 2);
          // lattice windows at the back
          for (let k = 0; k < n; k++) for (let q = 0; q < floors; q++) add(plane("bz_win", b * 0.7, 1.5, { fit: 1 }), mat("bz_win", G), -w / 2 + b * (k + 0.5), 4.7 + q * 2.8, -depth - 0.02, PI, { nc: 1 });
        });
        let z0 = s > 0 ? f - depth : f,
          z1 = s > 0 ? f : f + depth,
          zm = (z0 + z1) / 2;
        (swept(m, zm + s * 0.1, w + 1.5, depth + 1.7, H, 1.9, 1.25, w - depth * 0.7), o.deep ? (solid(a, c, z0, z1, 0, 3.1), solid(a, c, z1 - 0.3, z1, 3.1, H + 0.4)) : solid(a, c, z0, z1, 0, H + 0.4), solid(a - 0.7, c + 0.7, z0 - 0.7, z1 + 0.7, H, H + 1.9));
        return [m, zm, H];
      };
    // north side
    hall(1, 14, -97.4, -87.2, 6, 3, { tall: "bz_v1", at: 0 });
    hall(1, 14, -78.8, -68.6, 6, 3, { full: 1 });
    // between them a lower house with a round front and a golden board: two gables lean in over it, like the letter V
    {
      let x = -83,
        pts = [];
      for (let k = 0; k <= 14; k++) { let t = PI - (k / 14) * PI; pts.push([x + cos(t) * 3.9, 12.6 + sin(t) * 2]); }
      (cube(WHITE, 8.4, 9.4, 4.4, x, 4.7, 10.2), skin(pts, 0, 3.1, "bz_shop1", 2.45, 1, G), skin(grow(pts, -0.1), 3.1, 5.9, "bz_win", 2.45, 1, G), skin(grow(pts, 0.18), 3.2, 4, "bz_rail", 2.45, 1, G));
      for (let [y, by, t] of [[3.05, 0.75, 0.16], [5.95, 0.8, 0.18]]) {
        let e = grow(pts, by);
        (add(geo(e.flatMap((p, k) => (k ? [...[e[k - 1][0], y, e[k - 1][1]], p[0], y, p[1], x, y + 0.7, 12.4] : [])), e.flatMap((p, k) => (k ? [k, 0, k + 1, 0, k + 0.5, 4] : []))), mat("tile", { two: 1 }), 0, 0, 0), skin(e, y - t, y + 0.02, "bz_under", 0.6, 0.3, G));
        for (let q of [0, 14]) for (let k = 0; k < 3; k++) cube("#2C2F35", 0.15, 0.24, 0.15, e[q][0] + (q ? k * 0.08 : -k * 0.08), y + 0.1 + k * 0.18, e[q][1]);
      }
      for (let k = 0; k <= 14; k += 2) (cube(RED, 0.2, 5.9, 0.2, pts[k][0], 2.95, pts[k][1] + 0.05), lantern(...[grow(pts, 0.45)[k][0], 2.45, grow(pts, 0.45)[k][1]], 0.2));
      (cube("#7A5A1E", 3.3, 0.86, 0.1, x, 5.35, 15.02), pic("bz_gold", 3.2, 0.76, x, 5.35, 15.09));
      for (let e of [-1, 1]) (cube(DARK, 5, 0.24, 0.5, x + e * 2.1, 8.3, 12.6, 0).rotation.z = e * 0.3);
      (solid(x - 4.2, x + 4.2, 8, 12.6, 0, 9.4), solid(x - 3.4, x + 3.4, 12.6, 14.3, 0, 6.6), block(x - 3.6, x + 3.6, 12, 14.75));
    }
    // the last one has a tower on its roof, with a golden gourd
    {
      let [x, z, H] = hall(1, 14, -68.2, -57.2, 6, 2, { tall: "bz_v2", at: -2.75 });
      (cube(RED, 4, 3.6, 3.6, x, H + 2.4, z), solid(x - 2.6, x + 2.6, z - 2.6, z + 2.6, H + 1.8, H + 7));
      for (let [r, dx, dz] of [[0, 0, 1.82], [PI, 0, -1.82], [W, 2.02, 0], [-W, -2.02, 0]]) add(plane("bz_win", 3.4, 2, { fit: 1 }), mat("bz_win", G), x + dx, H + 2.9, z + dz, r, { nc: 1 });
      swept(x, z, 5.8, 5.4, H + 4.1, 2.2, 1.1, 0.2);
      for (let [y, r] of [[0.15, 0.42], [0.72, 0.28], [1.15, 0.12]]) add(new THREE.SphereGeometry(r, 10, 8), flat("#E8B23A", G), x, H + 6.4 + y, z);
      add(mn(0.02, 0.05, 1, 6), flat("#E8B23A", G), x, H + 8, z);
    }
    // south side, with its back to the garden
    hall(-1, 22, -93, -82.4, 3.7, 1, { tall: "bz_v3", at: -2.65, deep: "e" });
    hall(-1, 22, -82, -70.4, 3.7, 2, { sign: "bz_tea", deep: "ew" });
    hall(-1, 22, -70, -57.2, 3.7, 1, { sign: "bz_silk", full: 1, deep: "w" });
    // upstairs: a bridge over the two gaps, the tea house, and the silk on its shelves
    for (let x of [-82.2, -70.2]) (cube(DARK, 0.5, 0.24, 3.7, x, 3.18, 23.85), cube("#A06C44", 0.5, 0.02, 3.7, x, 3.31, 23.85), cube("#5E241C", 0.5, 0.86, 0.1, x, 3.72, 21.76), cube("#E2D2B4", 0.5, 2.7, 0.14, x, 4.6, 25.6), cube(DARK, 0.5, 0.1, 3.7, x, 5.95, 23.85));
    for (let [x, y, z] of UP_TABLES) {
      (cube("#6A3A22", 0.95, 0.07, 0.8, x, y + 0.62, z), cube("#4E2A1A", 0.14, 0.6, 0.14, x, y + 0.3, z), cube("#EDE6DA", 0.17, 0.15, 0.17, x, y + 0.73, z), cube("#3A7A6A", 0.1, 0.08, 0.1, x - 0.27, y + 0.69, z + 0.15), cube("#3A7A6A", 0.1, 0.08, 0.1, x + 0.27, y + 0.69, z - 0.15));
      for (let e of [-1, 1]) (cube("#8A4A2A", 0.36, 0.07, 0.36, x + e * 0.78, y + 0.38, z), cube("#4E2A1A", 0.1, 0.36, 0.1, x + e * 0.78, y + 0.18, z));
    }
    for (let x = UP_SILK[0], k = 0; x < UP_SILK[1]; x += 0.42, k++) for (let j = 0; j < 3; j++) cube(["#C8323A", "#3A7ABE", "#E8B23A", "#4A9A6A", "#B85A9A"][(k + j * 2) % 5], 0.34, 0.3, 0.3, x, 3.55 + j * 0.42, 25.3);
    for (let j = 0; j < 4; j++) cube("#6A3A22", UP_SILK[1] - UP_SILK[0] + 0.2, 0.06, 0.4, (UP_SILK[0] + UP_SILK[1]) / 2 - 0.1, 3.36 + j * 0.42, 25.3);
    // a gate at the east end
    for (let z of [14.7, 21.3]) (cube(RED, 0.34, 5, 0.34, -56.6, 2.5, z), cube("#B8B2A6", 0.6, 0.4, 0.6, -56.6, 0.2, z), post(-56.6, z, 0.42), lantern(-56.2, 3.1, z, 0.3), lantern(-57, 3.1, z, 0.3));
    (cube(DARK, 0.3, 0.4, 6.9, -56.6, 3.9, 18), cube(RED, 0.24, 0.9, 6.5, -56.6, 4.55, 18), swept(-56.6, 18, 8.2, 2, 5.05, 0.9, 0.7, 6.6, W), solid(-57.6, -55.6, 14, 22, 3.6, 7));
    (pic("sign_yu", 2.8, 0.84, -56.4, 4.5, 18, W), pic("sign_yu", 2.8, 0.84, -56.8, 4.5, 18, -W));
    // poles with festival posters, strings of lanterns across the street, small trees full of lights
    for (let [x, z] of [[-91, 15], [-74.5, 21.1], [-64.2, 15]]) {
      (cube("#26262C", 0.1, 4, 0.1, x, 2, z), post(x, z, 0.25));
      for (let e of [-1, 1]) for (let r of [-W, W]) pic("bz_post", 0.8, 1.1, x + (r > 0 ? 0.05 : -0.05), 3.2, z + e * 0.52, r);
      for (let e of [-1, 1]) cube("#3A2A1E", 0.07, 1.18, 0.88, x, 3.2, z + e * 0.52);
    }
    for (let x of [-95.6, -86, -76, -60.4]) {
      cube("#3A302C", 0.02, 0.02, 8, x, 5.3, 18, 0, { nc: 1 });
      for (let k = 0; k < 6; k++) lantern(x, 4.95, 15 + k * 1.2, 0.22);
    }
  }

  // ================ Nanjing Road: no cars between North street and the square
  {
    let Z0 = -19,
      Z1 = 14,
      X0 = 70,
      X1 = 77,
      A = 63.4,
      B = 83.6;
    ground("nj_walk", X0 - 0.1, X1 + 0.1, Z0, Z1, 0.0215);
    // --- north-west: brown brick with tall ribs, a big round corner that climbs in steps, and a screen
    {
      let p = shape(A, 70, Z0, -5, [0, 0, 3.4, 0]),
        r = ring(p),
        H = 13.4;
      (skin(r, 0, 4, "nj_stone", 3, 1), skin(r, 4, 12.4, "nj_brown", 3, 3), ledge(p, 3.9, 0.3, 0.16, "#C8B498"), ledge(p, 12.4, 0.35, 0.05, "#7A5240"), solid(A, 70, Z0 + 1, -5, 0, H), solid(A, 68.9, Z0, -5, 0, H), block(69.4, 70, -17.6, -5));
      // the steps over the corner
      let nose = [];
      for (let k = 0; k <= 10; k++) { let t = (-k / 10) * W; nose.push([66.6 + cos(t) * 3.45, -15.6 + sin(t) * 3.45]); }
      for (let k = 0; k < 10; k++) { let e = 5 - abs(k - 4.5), m = [(nose[k][0] + nose[k + 1][0]) / 2, (nose[k][1] + nose[k + 1][1]) / 2]; cube(k % 2 ? "#8A5C46" : "#7A5040", 0.62, 9 + e * 0.55, 0.5, m[0], 4 + (9 + e * 0.55) / 2, m[1], (k + 0.5) / 10 * W + W).translateZ(-0.1); }
      let q = [66.6 + 3.75 * cos(W / 2), -15.6 - 3.75 * sin(W / 2)];
      (cube("#1E2026", 3, 5, 0.2, q[0], 8, q[1], PI * 0.75), pic("nj_ad1", 2.8, 4.8, q[0] + 0.09, 8, q[1] - 0.09, PI * 0.75));
      (cube("#1E2026", 0.5, 4.4, 1, 70.3, 7.4, -7), pic("nj_v1", 0.9, 4.2, 70.3, 7.4, -7.52, PI), pic("nj_v1", 0.9, 4.2, 70.3, 7.4, -6.48, 0));
      // the tower behind it
      let t = shape(57.6, 63.2, -13, -5.6, [0, 0, 0, 0]);
      (skin(ring(t), 3, 23.6, "nj_brick2", 2.8, 7), lid(t, 23.6, "#8A5C46"));
      for (let x of [58.2, 62.6]) for (let z of [-12.4, -8.6]) cube("#A87058", 0.6, 4, 0.6, x, 25.6, z);
      (cube("#A87058", 5, 0.6, 4.4, 60.4, 27.8, -10.5), cube("#4A6A80", 3.8, 2.4, 3.2, 60.4, 24.8, -10.5));
    }
    // --- south-west: pale stone with a slender tower and a long needle
    {
      let p = shape(A, 70, 0.6, Z1, [0, 2.6, 0, 0]);
      (skin(ring(p), 0, 4, "nj_stone", 3, 1), skin(ring(p), 4, 10, "nj_white", 3, 2), ledge(p, 3.9, 0.28, 0.2, "#EDE6D6"), ledge(p, 10, 0.5, 0.3, "#EDE6D6"), solid(A, 70, 0.6, 12.6, 0, 10.8), solid(A, 68.8, 0.6, Z1, 0, 10.8), block(69.4, 70, 0.6, 12.4));
      let x = 67.4,
        z = 11.4,
        c = "#DDD2BE",
        e = "#C4B8A2",
        y = 10.5;
      for (let [r, h] of [[2, 2.6], [1.6, 2.6]]) {
        (add(mn(r * 0.62, r * 0.62, h, 8), flat("#5A5A62"), x, y + h / 2, z), add(mn(r + 0.18, r + 0.18, 0.3, 8), flat(c), x, y + 0.15, z), add(mn(r + 0.2, r + 0.1, 0.3, 8), flat(c), x, y + h, z));
        for (let k = 0; k < 8; k++) cube(c, 0.36, h, 0.36, x + sin(k * PI / 4) * r * 0.86, y + h / 2, z + cos(k * PI / 4) * r * 0.86, k * PI / 4);
        y += h + 0.1;
      }
      (add(mn(0.35, 1.3, 1.6, 8), flat(c), x, y + 0.8, z), add(mn(0.14, 0.4, 0.9, 8), flat(e), x, y + 2, z), add(mn(0.03, 0.1, 6, 6), flat("#6E6A64"), x, y + 5.2, z), solid(x - 1.8, x + 1.8, z - 1.8, z + 1.8, 10.5, 18));
      for (let k = 0; k < 8; k++) cube("#6E6A64", 0.3, 0.05, 0.05, x, y + 3 + k * 0.5, z);
      // the flag on its roof, and a row of lanterns over the doors
      (cube("#8A7A5A", 0.06, 2.4, 0.06, 69.4, 11.8, 2), cube("#DE2910", 0.05, 0.75, 1.1, 69.4, 12.6, 2.6));
      for (let k = 0; k < 8; k++) lantern(70.35, 3.3, 2 + k * 1.2, 0.24);
      (cube("#1E2026", 0.5, 3.8, 0.9, 70.3, 6.8, 1.4), pic("nj_v2", 0.8, 3.6, 70.3, 6.8, 0.92, PI), pic("nj_v2", 0.8, 3.6, 70.3, 6.8, 1.88, 0));
    }
    // --- between those two a low glass house
    (cube("#3A4048", 6.2, 7.4, 5.6, 66.4, 3.7, -2.2), solid(A, 69.6, -5, 0.6, 0, 7.6), skin([[69.62, 0.5], [69.62, -4.9]], 0, 3.6, "nj_glass", 2.7, 1, G), skin([[69.62, 0.5], [69.62, -4.9]], 3.6, 7.2, "nj_glass", 2.7, 1, G));
    for (let k = 0; k < 6; k++) add(new THREE.IcosahedronGeometry(0.5, 0), flat(["#4E7A3C", "#5E8E44"][k % 2]), 69, 7.6, -4.4 + k * 0.9);
    // --- north-east: a big pale house with posters all along
    {
      let p = shape(X1, B, Z0, -4, [0, 0, 0, 1.6]);
      (skin(ring(p), 0, 4.2, "nj_stone", 3, 1), skin(ring(p), 4.2, 12.6, "nj_cream", 3, 2), ledge(p, 4.1, 0.3, 0.22, "#EDE4D2"), ledge(p, 11.4, 0.25, 0.14, "#EDE4D2"), ledge(p, 12.6, 0.6, 0.34, "#DDD2BC"), solid(X1, B, Z0, -4, 0, 13.4));
      ["nj_ad2", "nj_ad3", "nj_ad1"].forEach((id, k) => (cube("#2A2226", 0.16, 5.4, 2.7, X1 - 0.06, 7.7, -15 + k * 3.8), pic(id, 2.5, 5.2, X1 - 0.16, 7.7, -15 + k * 3.8, -W)));
      (cube("#F4F0EA", 0.5, 4, 1, 76.3, 2, -4.9), pic("nj_v3", 0.9, 3.7, 76.3, 2.05, -5.42, PI), pic("nj_v3", 0.9, 3.7, 76.3, 2.05, -4.38, 0), block(75.9, 76.7, -5.5, -4.3));
    }
    // --- south-east: the white one with the clock tower and its columns
    {
      let p = shape(X1, B, -3.8, Z1, [2.8, 0, 0, 0]),
        c = "#EDEAE4",
        e = "#D6D2CA",
        x = 80,
        z = 10.6,
        y = 13.1;
      (skin(ring(p), 0, 4, "nj_stone", 3, 1), skin(ring(p), 4, 13, "nj_white", 3, 3), ledge(p, 3.9, 0.28, 0.2, c), ledge(p, 9.9, 0.2, 0.12, c), ledge(p, 13, 0.5, 0.36, c), solid(X1, B, -3.8, 12.4, 0, 13.6), solid(78.4, B, -3.8, Z1, 0, 13.6), block(X1, 77.6, -3.8, 12.2));
      // balconies
      for (let k = 0; k < 4; k++) (cube("#3A3640", 0.06, 0.6, 2, X1 - 0.5, 4.5, -2.2 + k * 3), cube(e, 0.6, 0.12, 2.1, X1 - 0.25, 4.2, -2.2 + k * 3));
      // the screen round the corner
      let s = [];
      for (let k = 0; k <= 8; k++) { let t = PI - (k / 8) * W; s.push([79.8 + cos(t) * 3.05, 11.2 + sin(t) * 3.05]); }
      (skin([[76.75, 7.6], ...s, [82.8, 14.25]], 10, 12.9, "nj_clockad", 9.5, 1, G), skin([[76.7, 7.6], ...grow(s, 0.05), [82.8, 14.3]], 9.85, 10, "bz_under", 3, 0.2, G));
      let block4 = (w, h, col, win) => {
        (cube(c, w, h, w, x, y + h / 2, z), cube(c, w + 0.5, 0.28, w + 0.5, x, y + h, z), cube(e, w + 0.3, 0.2, w + 0.3, x, y + 0.1, z));
        for (let a of [-1, 1]) for (let b of [-1, 1]) for (let q of [0, 0.5]) (cube(e, 0.24, h - 0.3, 0.24, x + a * (w / 2 + 0.06), y + h / 2, z + b * (w / 2 - q)), cube(e, 0.24, h - 0.3, 0.24, x + a * (w / 2 - q), y + h / 2, z + b * (w / 2 + 0.06)));
        win && [0, W, PI, -W].forEach((r) => (cube("#4A4E58", 0.8, h * 0.55, 0.06, x + sin(r) * (w / 2 + 0.02), y + h * 0.48, z + cos(r) * (w / 2 + 0.02), r), add(mn(0.4, 0.4, 0.06, 12), flat("#4A4E58"), x + sin(r) * (w / 2 + 0.02), y + h * 0.75, z + cos(r) * (w / 2 + 0.02), r, { rx: W, nc: 1 })));
        y += h + 0.15;
      };
      block4(4.2, 2.2);
      [0, W, PI, -W].forEach((r) => pic("bd_clock", 1.7, 1.7, x + sin(r) * 2.24, y - 1.3, z + cos(r) * 2.24, r));
      (block4(3.3, 3.2, 1, 1), block4(2.6, 2.8, 1, 1));
      (add(mn(1.2, 1.3, 0.3, 12), flat(c), x, y + 0.15, z), add(mn(0.36, 0.36, 2.4, 8), flat("#8E8A88"), x, y + 1.4, z));
      for (let k = 0; k < 8; k++) add(mn(0.13, 0.15, 2.3, 8), flat(c), x + sin(k * PI / 4) * 0.95, y + 1.45, z + cos(k * PI / 4) * 0.95);
      (add(mn(1.3, 1.2, 0.3, 14), flat(c), x, y + 2.75, z), add(new THREE.SphereGeometry(1.1, 14, 8, 0, PI * 2, 0, W), flat("#C8C6C2"), x, y + 2.9, z), add(mn(0.24, 0.4, 0.6, 8), flat(c), x, y + 4.1, z), add(mn(0.06, 0.12, 4.4, 6), flat("#8E8A88"), x, y + 6.4, z), cube("#8E8A88", 1.1, 0.08, 0.08, x, y + 8, z), cube("#8E8A88", 0.08, 0.08, 1.1, x, y + 8, z));
      solid(x - 2.2, x + 2.2, z - 2.2, z + 2.2, 13, 26);
    }
    // --- far behind the palace wall: the hotel with the flying saucer on top, a round-domed tower, a blue one with one shoulder
    {
      let x = 71.6,
        z = -66,
        p = [];
      for (let k = 0; k < 8; k++) { let t = -(k + 0.5) * PI / 4; p.push([x + cos(t) * 6.2, z + sin(t) * 6.2]); }
      (skin(ring(p), 0, 27, "nj_hotel", 2.4, 9, G), lid(p, 27, "#D8DCE0"), add(mn(3.2, 3.6, 2.4, 12), flat("#D8DCE0", G), x, 28, z), add(mn(7, 3.4, 2, 24), flat("#C4CCD4", G), x, 30, z), add(mn(7.3, 7.3, 0.5, 24), flat("#EDF0F2", G), x, 31.2, z), add(mn(5, 7, 0.9, 24), flat("#D8DCE0", G), x, 31.9, z));
      let d = add(new THREE.SphereGeometry(4.6, 20, 8, 0, PI * 2, 0, W), flat("#9AB4BE", G), x, 32.3, z);
      ((d.scale.y = 0.72), add(mn(0.04, 0.3, 5, 6), flat("#C4CCD4", G), x, 37.6, z));
      (add(mn(3, 3, 13, 14), flat("#D8C8AE", G), 63.4, 6.5, -48), add(mn(3.3, 3.3, 0.5, 14), flat("#EDE4D2", G), 63.4, 13, -48));
      for (let k = 0; k < 8; k++) add(mn(0.22, 0.22, 2.6, 6), flat("#EDE4D2", G), 63.4 + sin(k * PI / 4) * 2, 14.5, -48 + cos(k * PI / 4) * 2);
      (add(mn(2.5, 2.5, 0.4, 14), flat("#EDE4D2", G), 63.4, 16, -48), add(new THREE.SphereGeometry(2.2, 14, 7, 0, PI * 2, 0, W), flat("#8E9A9E", G), 63.4, 16.2, -48), add(mn(0.03, 0.08, 3, 6), flat("#8E8A88", G), 63.4, 19.6, -48));
      let w = 0;
      for (let [h, a] of [[34, 9], [3, 8], [3, 7], [3, 6], [12, 5]]) { let q = shape(48, 48 + a, -58, -50, [0, 0, 0, 0]); (skin(ring(q), w, w + h, "tw_a", 3, h / 3, G), lid(q, w + h, "#A8C0D0"), (w += h)); }
    }
    // --- on the street: lamps with flat tops and red knots, black bollards, trees, camellias, signs, people's benches
    for (let [x, z] of [[71, -14.6], [76, -9.4], [71, -3], [76, 2.4], [71, 8.6]]) {
      (add(mn(0.06, 0.09, 4.3, 8), flat("#4A505C"), x, 2.15, z), add(mn(0.5, 0.2, 0.22, 12), flat("#4A505C"), x, 4.36, z), add(mn(0.4, 0.4, 0.05, 12), flat("#FFF4D8", G), x, 4.5, z, 0, { nc: 1 }), add(mn(0.34, 0.3, 0.05, 12), flat("#FFF4D8", G), x, 4.23, z, 0, { nc: 1 }), post(x, z, 0.28), cube("#4A505C", 0.05, 0.05, 1.3, x, 3.5, z));
      for (let e of [-1, 1]) (cube("#D8282A", 0.09, 0.42, 0.42, x, 3.05, z + e * 0.6, 0, { glow: 1 }).rotation.x = W / 2, cube("#D8282A", 0.07, 0.62, 0.12, x, 2.55, z + e * 0.6, 0, { glow: 1 }), cube("#F6C24A", 0.11, 0.12, 0.12, x, 3.05, z + e * 0.6, 0, { glow: 1 }));
    }
    for (let z of [Z0 + 0.4, Z1 - 0.4]) for (let x of [70.7, 72, 73.5, 75, 76.3]) (cube("#26262C", 0.2, 0.8, 0.2, x, 0.4, z), cube("#E8E4DA", 0.22, 0.1, 0.22, x, 0.62, z), post(x, z, 0.2));
    for (let [x, z] of [[73.5, -13], [73.5, 6.4]]) (cube("#8E8A84", 1.8, 0.5, 1.8, x, 0.25, z), cube("#A8A49C", 1.95, 0.08, 1.95, x, 0.52, z), smallTree(x, z, x + z), block(x - 1.1, x + 1.1, z - 1.1, z + 1.1));
    for (let z of [-6.4, 0.6]) {
      (cube("#B8B4AC", 1.2, 0.5, 3.2, 73.5, 0.25, z), cube("#2E4A2E", 1, 0.1, 3, 73.5, 0.53, z), block(72.7, 74.3, z - 1.8, z + 1.8));
      for (let k = 0; k < 12; k++) (add(new THREE.IcosahedronGeometry(0.34, 1), flat(["#3E6A3A", "#4E7A3C", "#5E8E44"][k % 3]), 73.5 + (k % 2 ? 0.25 : -0.25), 0.78, z - 1.35 + k * 0.245), k % 2 && cube(k % 4 === 1 ? "#E8305A" : "#F06A8A", 0.16, 0.14, 0.16, 73.5 + (k % 4 === 1 ? 0.42 : -0.42), 1, z - 1.35 + k * 0.245, k));
    }
    let post2 = (x, z, id, w, h, r) => (cube("#5A5E66", 0.08, 3, 0.08, x, 1.5, z), post(x, z, 0.2), on(x, z, r, () => { for (let s of [0, PI]) pic(id, w, h, 0, 2.6, s ? -0.07 : 0.07, s); cube("#E8E4DA", w + 0.05, h + 0.05, 0.08, 0, 2.6, 0); }));
    (post2(70.7, -18, "sign_nj", 1.5, 0.5, 0), post2(76.2, 23.4, "nj_bund", 0.7, 1.05, 0), post2(76.4, 12.6, "nj_stop", 0.7, 0.7, 0), post2(71.1, 12.6, "sign_nj", 1.5, 0.5, 0));
  }

  // ================ the brick house with the round nose, the Wukang Mansion: Anfu Road begins in front of it (38-huaihai calls this).
  // Drawn with its nose to the north, then turned to the east; x, z: the middle of the nose
  sh.wukang = (x, z) => on(x, z, -W, () => {
    let C = [0, 0],
      R = 2.75,
      west = [[-2.75, 0], [-3.5, 18.4]],
      nose = [],
      east = [[3.55, 18.4], [2.75, 0]];
    for (let k = 0; k <= 16; k++) { let t = (-k / 16) * PI; nose.push([C[0] + cos(t) * R, C[1] + sin(t) * R]); }
    let all = [...west.slice(1), east[0], ...nose],
      F = 2.75,
      y1 = 6.4,
      top = y1 + 4 * F,
      each = (y0, y, id, per, fl, o) => { for (let l of [west, nose, east, [west[1], east[0]]]) skin(l, y0, y, id, per, fl, o); };
    (each(0, 3.7, "wk_arch", 2.88, 1), each(3.7, y1, "wk_stone", 2.88, 1), each(y1, top, "wk_brick", 2.88, 4), each(top, top + 2.6, "wk_stone", 2.88, 1), each(top + 3, top + 3.9, "wk_plain", 2.88, 1));
    (ledge(all, y1 - 0.2, 0.3, 0.5, "#C8BEA8"), ledge(all, top - 0.1, 0.35, 0.6, "#C8BEA8"), ledge(all, top + 2.6, 0.45, 0.42, "#D6CCB6"), ledge(all, top + 3.9, 0.2, 0.12, "#D6CCB6"));
    // stone balusters around the second floor, an iron railing right under the roof
    let around = (by, step, fn) => {
      let l = grow(all, by, 1);
      ring(l).forEach((p, k, a) => {
        if (!k) return;
        let q = a[k - 1], d = hypot(p[0] - q[0], p[1] - q[1]), n = max(1, round(d / step));
        for (let e = 0; e < n; e++) fn(q[0] + ((p[0] - q[0]) * (e + 0.5)) / n, q[1] + ((p[1] - q[1]) * (e + 0.5)) / n, -Math.atan2(p[1] - q[1], p[0] - q[0]), d / n);
      });
    };
    around(0.4, 0.34, (x, z, r, l) => (cube("#D6CCB6", 0.13, 0.46, 0.13, x, y1 + 0.33, z, r), cube("#D6CCB6", l + 0.03, 0.12, 0.22, x, y1 + 0.6, z, r)));
    around(0.5, 0.3, (x, z, r, l) => (cube("#26262C", 0.04, 0.6, 0.04, x, top + 0.55, z, r), cube("#26262C", l + 0.02, 0.05, 0.05, x, top + 0.86, z, r)));
    // the pink boxes of the air conditioners, between the windows
    let box = (x, z, r, y) => on(x, z, r, () => { cube("#C07A6E", 0.72, 0.52, 0.5, 0, y, 0.22); for (let k = -2; k < 3; k++) cube("#96584E", 0.64, 0.03, 0.52, 0, y + k * 0.09, 0.23, 0, { nc: 1 }); });
    for (let f = 0; f < 4; f++) {
      let y = y1 + f * F + 0.62;
      for (let [a, b, r] of [[west[0], west[1], -W - 0.09], [east[1], east[0], W + 0.09]]) for (let k = 0; k <= 6; k++) { let t = min(0.97, max(0.03, k / 6)); box(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r, y + 0.2); }
      for (let t of [-PI / 3, (-2 * PI) / 3]) box(C[0] + cos(t) * R, C[1] + sin(t) * R, W - t, y + 0.2);
      // the balcony on the nose, some with flowers
      let b = [];
      for (let k = 0; k <= 6; k++) { let t = -PI / 3 - 0.22 - (k / 6) * (PI / 3 - 0.44); b.push([C[0] + cos(t) * (R + 0.42), C[1] + sin(t) * (R + 0.42)]); }
      b.forEach((p, k) => {
        if (!k) return;
        let q = b[k - 1], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], r = -Math.atan2(p[1] - q[1], p[0] - q[0]);
        (cube("#C8BEA8", 0.42, 0.14, 0.5, m[0], y - 0.52, m[1] + 0.2, r), cube("#26262C", 0.42, 0.05, 0.05, m[0], y + 0.12, m[1], r));
        for (let e of [-0.1, 0.1]) cube("#26262C", 0.03, 0.6, 0.03, m[0] + e, y - 0.18, m[1], r);
        f && f < 3 && add(new THREE.IcosahedronGeometry(0.14, 0), flat(["#E8646A", "#F6D2D8", "#4E7A3C"][(k + f) % 3]), m[0], y + 0.16, m[1] - 0.04);
      });
    }
    // red New Year lanterns
    (cube("#D8282A", 0.5, 0.5, 0.08, C[0], y1 + 1.5, C[1] - R - 0.1, 0, { glow: 1 }).rotation.z = W / 2);
    (cube("#D8282A", 0.12, 0.7, 0.08, C[0], y1 + 0.85, C[1] - R - 0.1, 0, { glow: 1 }), [-1.5, 1.5].forEach((e) => lantern(C[0] + e, y1 + 1.2, C[1] - Math.sqrt((R + 0.6) ** 2 - e * e), 0.22)));
    (solid(x - 23, x, z - 4, z + 4, 0, 30), solid(x, x + 2.4, z - 2.4, z + 2.4, 0, 30));
  }).scale.setScalar(1.25);
}

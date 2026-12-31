var Ge = Math.PI,
  { sin: Fl, cos: rm, hypot: fi, abs: ii, floor: di } = Math,
  qe = (i, e, t) => new THREE.BoxGeometry(i, e, t),
  SOLIDS = [],
  solid = (i, e, t, n, s = 0, a = 9) => {
    let r = [i, e, s, a, t, n];
    return (SOLIDS.push(r), r);
  },
  ROOFS = [],
  TREES = new Set(),
  // The town is big: once it stands, every question about a spot only looks at what lies near it (squares of 8 m).
  // `near(list, x, z)` gives what can touch x, z. Nothing is added to the lists after the town is built.
  NEAR = new Map(),
  nearIndex = () => {
    let put = (list, a, b, c, d, e = 0.5) => {
      let m = new Map();
      list.forEach((r) => {
        let [x0, x1, z0, z1] = b === undefined ? [r[0] - r[2], r[0] + r[2], r[1] - r[2], r[1] + r[2]] : [r[a], r[b], r[c], r[d]];
        for (let i = Math.floor((x0 - e) / 8); i <= Math.floor((x1 + e) / 8); i++) for (let k = Math.floor((z0 - e) / 8); k <= Math.floor((z1 + e) / 8); k++) { let q = i * 4096 + k; m.has(q) ? m.get(q).push(r) : m.set(q, [r]); }
      });
      NEAR.set(list, m);
    };
    (put(SOLIDS, 0, 1, 4, 5), put(ROOFS, 0, 1, 2, 3), put(OPEN, 0, 1, 2, 3), put(BLOCKS, 0, 1, 2, 3), put(POSTS));
  },
  NONE = [],
  near = (list, x, z) => { let m = NEAR.get(list); return m ? m.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)) || NONE : list; },
  clearAir = (i, e, t, n = 0.16) => {
    if (e < 0.12) return !1;
    for (let s of near(SOLIDS, i, t)) if (!TREES.has(s) && i > s[0] - n && i < s[1] + n && e > s[2] - n && e < s[3] + n && t > s[4] - n && t < s[5] + n) return !1;
    for (let s of near(ROOFS, i, t))
      if (
        i > s[0] &&
        i < s[1] &&
        t > s[2] &&
        t < s[3] &&
        e > s[4] - 0.2 &&
        e < s[4] + s[5] * Math.min(1, 1.25 * (1 - Math.abs(s[6] ? i - (s[0] + s[1]) / 2 : t - (s[2] + s[3]) / 2) / ((s[6] ? s[1] - s[0] : s[3] - s[2]) / 2))) + 0.22
      )
        return !1;
    return !0;
  },
  inTree = (i, e, t) => {
    for (let n of TREES) if (i > n[0] && i < n[1] && e > n[2] && e < n[3] && t > n[4] && t < n[5]) return !0;
    return !1;
  },
  air = (i, e, t) => {
    if (e < 0.1) return !1;
    for (let n of near(SOLIDS, i, t)) if (i > n[0] && i < n[1] && e > n[2] && e < n[3] && t > n[4] && t < n[5]) return !1;
    return !0;
  },
  OPEN = [
    [-1.58, 1.68, -19.6, 14.8],
    [1.3, 2.24, -3.46, 0.02],
    [-22.4, 22.4, -26.9, -19.3],
    [-22.4, -16.5, -20, 15],
    [16.5, 22.4, -20, 15],
    [-22.4, 22.4, 14.4, 21.4],
    [-17, -14.6, -7.1, -4.9],
    [-15.3, -9.7, -14.3, 2.3],
    [22, 27.1, -11.6, -6.4],
    [22, 27.9, 1.4, 8.6],
  ],
  BLOCKS = [],
  POSTS = [],
  open = (i, e, t, n) => OPEN.push([i, e, t, n]),
  block = (i, e, t, n) => BLOCKS.push([i, e, t, n]),
  post = (i, e, t) => POSTS.push([i, e, t]),
  // Against something round (a post, a person), along the wall is not enough: head-on, or wedged, he stood stuck.
  // He goes round it instead, on the side he is steering to, else on the other.
  roundPost = (f, g, d, clear) => {
    let wide = S.mode === "first" ? 0.802 : 0.422,
      q = near(POSTS, S.x, S.z).concat(others().map((t) => [t.x, t.z, wide])).find((n) => fi(S.x + f * d - n[0], S.z + g * d - n[1]) < n[2]);
    if (!q) return;
    let x = S.x - q[0], z = S.z - q[1], r = Math.max(fi(x, z), q[2] + 0.002), a = Math.atan2(z, x), way = x * g - z * f < 0 ? -1 : 1;
    // once he goes round one side he stays with it, or a head-on push would jitter left and right
    if ((S.T || 0) - S.roundAt < 0.4) way = S.roundWay;
    for (let side of [way, -way]) {
      let b = a + (side * d) / r, nx = q[0] + Math.cos(b) * r, nz = q[1] + Math.sin(b) * r;
      if (clear(nx, nz)) return void ((S.x = nx), (S.z = nz), (S.roundWay = side), (S.roundAt = S.T || 0));
    }
  },
  walkable = (i, e) => {
    if (!near(OPEN, i, e).some((n) => i > n[0] && i < n[1] && e > n[2] && e < n[3])) return !1;
    for (let n of near(BLOCKS, i, e)) if (i > n[0] && i < n[1] && e > n[2] && e < n[3]) return !1;
    for (let n of near(POSTS, i, e)) if (fi(i - n[0], e - n[1]) < n[2]) return !1;
    return !0;
  };
function buildTown(i) {
  let { add: e, plane: t, box: n, mat: s, flat: a, M: r, vox: o, tx: l, eave: h, lamp: c, into: u, tree: f, treeMat: g, bike: _ } = i,
    m = { glow: 1 },
    d = r(),
    p = (b, R, k) => {
      let T = Fl(b * 12.99 + R * 78.23 + k * 37.7) * 43758.5;
      return T - di(T);
    },
    x = (b, R, k, T, z, U, j = 0, B = "tile") => {
      ROOFS.push([b - k / 2 - 0.1, b + k / 2 + 0.1, R - T / 2 - 0.1, R + T / 2 + 0.1, z, U, T > k]);
      let P = B === "gold" ? ["#B8862A", "#F6D266"] : B === "rtile" ? ["#5A281E", "#7A3A2C"] : B === "copper" ? ["#2E5E4E", "#3E7A66"] : ["#33363C", "#4A4E54"],
        D = T > k ? Ge / 2 : 0;
      (D && ([k, T] = [T, k]),
        u(b, 0, R, D, () => {
          let W = [-k / 2, 0, T / 2],
            ee = [k / 2, 0, T / 2],
            oe = [k / 2, 0, -T / 2],
            me = [-k / 2, 0, -T / 2],
            $ = [-k / 2 + j, U, 0],
            le = [k / 2 - j, U, 0],
            pe = [W, ee, le, W, le, $, oe, me, $, oe, $, le, ee, oe, le, me, W, $],
            Ee = new THREE.BufferGeometry();
          (Ee.setAttribute("position", new THREE.Float32BufferAttribute(pe.flat(), 3)),
            Ee.setAttribute(
              "uv",
              new THREE.Float32BufferAttribute(
                pe.flatMap((ue, Ae) => [(Ae > 11 ? ue[2] : ue[0]) / 0.75, ue[1] / 0.55]),
                2,
              ),
            ),
            Ee.computeVertexNormals(),
            e(Ee, s(B), 0, z, 0),
            e(qe(k, 0.1, T), a(P[0]), 0, z - 0.05, 0),
            e(qe(k - 2 * j + 0.2, 0.16, 0.2), a(P[1]), 0, z + U, 0));
        }));
    },
    C = (b, R, k, T, z = 2.9) => {
      let U = R - b,
        j = T - k,
        B = (b + R) / 2,
        P = (k + T) / 2,
        D = Math.min(U, j) * 0.24;
      (e(n("brick", U, z, j), s("brick"), B, z / 2, P), x(B, P, U + 0.5, j + 0.5, z, D, 0.5), solid(b, R, k, T, 0, z + D * 0.6));
    },
    E = (b, R, k, T) => u(b, 0, R, k, T),
    I = (b, R, k, T = "win", z = 1.55) =>
      E(b, R, k, () => {
        (e(t(T, 1.2, 1.05), s(T, T === "win" ? m : {}), 0, z, 0.07), e(qe(1.2, 1.05, 0.08), a("#4A2A22"), 0, z, 0.025), e(qe(1.4, 0.07, 0.22), a("#8E8C88"), 0, z - 0.56, 0.1));
      }),
    v = (b, R, k, T = "gate") =>
      E(b, R, k, () => {
        (e(t(T, 1.7, 2.5), s(T), 0, 1.25, 0.1), e(qe(1.7, 2.5, 0.1), a("#4A4E56"), 0, 1.25, 0.045), e(qe(1.9, 0.1, 0.5), a("#8E8C88"), 0, 0.05, 0.2));
        for (let z of [-1.12, 1.12]) c(z, 2.36, 0.32);
      }),
    y = (b, R, k, T, z) => {
      let U = z.length,
        j = (T - k) / U;
      z.split("").forEach((B, P) => {
        let D = k + j * (P + 0.5),
          [W, ee] = ii(Fl(b)) > 0.5 ? [R, D] : [D, R];
        B === "d" ? v(W, ee, b) : B === "e" ? v(W, ee, b, "gate2") : B === "w" ? I(W, ee, b) : B === "v" && I(W, ee, b, "win2");
      });
    },
    w = (b, R, k, T, z, U) => {
      b === "asphalt" && ROADS.push([R, k, T, z]);
      let j = new THREE.PlaneGeometry(k - R, z - T),
        B = j.attributes.uv;
      for (let P = 0; P < 4; P++) B.setXY(P, (B.getX(P) * (k - R)) / 2, (B.getY(P) * (z - T)) / 2);
      e(j, s(b, { keep: 1 }), (R + k) / 2, U, (T + z) / 2, 0, { rx: -Ge / 2, nc: 1 });
    };
  (w("cobble", -23, -16, -19, 14, 0.012),
    w("cobble", 16, 23, -19, 14, 0.012),
    w("cobble", -23, 23, 15.4, 20.8, 0.012),
    C(-16, -9.6, 3.6, 14),
    C(-9.2, -2.4, 3.6, 14, 3.2),
    C(-16, -9.6, -19, -15.4),
    C(-9.2, -2.4, -19, -15.4, 3.2),
    C(-4.4, -2.5, -15, 3.2, 2.7),
    C(2.5, 8.9, 1, 14, 3.1),
    C(9.3, 16, 4.8, 14),
    C(9.3, 16, -4, 4.4, 3.2),
    C(5, 8.9, -7.6, 0.6),
    C(2.5, 8.9, -19, -8.1, 3.1),
    C(9.3, 16, -11.6, -4.4),
    C(9.3, 16, -19, -12, 3.2),
    C(2.5, 4.8, -7.8, -4.3, 2.6),
    y(Ge / 2, 16, -18.6, -12.4, "wdw"),
    y(Ge / 2, 16, -11.2, -4.8, "vev"),
    y(Ge / 2, 16, -3.6, 4, "wdw"),
    y(Ge / 2, 16, 5.2, 13.6, "vwev"),
    y(-Ge / 2, -16, 4, 13.6, "wdvw"),
    y(-Ge / 2, -16, -18.7, -15.7, "e"),
    y(0, 14, -15.6, -10, "wdw"),
    y(0, 14, -8.8, -2.8, "vev"),
    y(0, 14, 2.9, 8.5, "wdw"),
    y(0, 14, 9.7, 15.6, "wev"),
    y(Ge, -19, -15.6, -10, "wew"),
    y(Ge, -19, -8.8, -2.8, "vdv"),
    y(Ge, -19, 2.9, 8.5, "wdw"),
    y(Ge, -19, 9.7, 15.6, "vev"));
  for (let [b, R, k, T] of [
    [-19, -10.6, 2.9, "wev"],
    [-10.2, -1.4, 3.3, "vwdw"],
    [-1, 7.8, 2.9, "wew"],
    [8.2, 14, 3.1, "wd"],
    [22, 25, 3, "v"],
  ])
    (C(-29.5, -23, b, R, k), y(Ge / 2, -23, Math.max(b, -26.5) + 0.3, R - 0.3, T));
  for (let [b, R, k, T] of [
    [-19.6, -12.4, 3.2, "wev"],
    [-5.6, 0.6, 3, "wdw"],
    [9.4, 14, 3.1, "wdv"],
    [22, 25, 2.9, "v"],
  ])
    (C(23, 29.5, b, R, k), y(-Ge / 2, 23, Math.max(b, -26.5) + 0.3, R - 0.3, T));
  for (let [b, R, k, T] of [
    [-15.9, -13.2, 3, "w"],
    [-7.8, 3, 3.2, "wdvew"],
    [3.4, 13.6, 2.9, ""],
    [14, 15.9, 3.1, ""],
  ])
    (C(b, R, 22, 27.5, k), y(Ge, 22, b + 0.3, R - 0.3, T));
  (I(4.6, 22, Ge), I(12.4, 22, Ge), solid(-13, -8, 24.7, 27.5, 0, 3.4), solid(-13, -8, 21.6, 25, 2.75, 4));
  let L = (b, R, k, T, z, U, j, B) => {
    let P = T - k,
      D = (k + T) / 2,
      W = b + R / 2,
      ee = 2.9;
    (e(t(U, R, P), s(U, { ...m, keep: 1 }), W, 0.014, D, 0, { rx: -Ge / 2, nc: 1 }), e(t(z, P, ee), s(z, m), b + R - 0.02, ee / 2, D, -Ge / 2, { nc: 1 }));
    for (let [oe, me] of [
      [k + 0.02, 0],
      [T - 0.02, Ge],
    ])
      e(t(z, R, ee), s(z, m), W, ee / 2, oe, me, { nc: 1 });
    (e(t("ceil", R, P), s("ceil", m), W, ee, D, 0, { rx: Ge / 2, nc: 1 }),
      e(n("brick", R + 0.3, 0.12, P + 0.3), a("#4A4E54"), W + 0.1, ee + 0.07, D),
      e(qe(0.12, ee, P + 0.24), a("#7A7C80"), b + R + 0.06, ee / 2, D));
    for (let oe of [k - 0.06, T + 0.06]) e(qe(R, ee, 0.12), a("#8A8C90"), W, ee / 2, oe);
    for (let oe of [k + 0.1, T - 0.1]) e(n("wood", 0.22, ee, 0.22), s("wood"), b, ee / 2, oe);
    (e(qe(0.18, 0.34, P), a("#5E3028"), b + 0.02, ee - 0.16, D),
      e(t(j, B, 0.575, { fit: 1 }), s(j, m), b - 0.17, 3.2, D, -Ge / 2, { nc: 1 }),
      e(qe(0.14, 0.575, B), a("#2A1A16"), b - 0.09, 3.2, D),
      x(W, D, R + 0.7, P + 0.7, ee + 0.7, 1.1, 0.5),
      e(qe(R, 0.6, P), a("#6E7076"), W, ee + 0.4, D));
    for (let oe = 0; oe < 4; oe++) c(b - 0.3, 2.55, k + (P * (oe + 0.5)) / 4);
    (solid(b + R, b + R + 0.3, k - 0.2, T + 0.2, 0, 4),
      solid(b, b + R, k - 0.25, k, 0, 4),
      solid(b, b + R, T, T + 0.25, 0, 4),
      solid(b - 0.2, b + R + 0.2, k - 0.2, T + 0.2, 2.85, 4.4));
  };
  L(23, 4.6, -12, -6, "wearwall", "woodfloor", "sign_wear", 3.6);
  {
    let b = Kp(),
      R = Object.fromEntries(Object.entries(COLORS).map(([z, [U, j]]) => [z, recolor(b, { "#B8343B": U, "#7A2230": j })])),
      k = Object.keys(R),
      T = (z, U, j, B, P) =>
        E(z, j, P, () => {
          e(qe(B, 0.03, 0.03), a("#5A5E66", m), 0, U + 0.5, 0);
          let D = di(B / 0.42);
          for (let W = 0; W < D; W++) {
            let ee = (W - (D - 1) / 2) * 0.42;
            (e(R[k[(W * 5 + di(U * 3)) % 6]], d, ee, U, 0.02, 0, { nc: 1 }), e(qe(0.015, 0.09, 0.015), a("#5A5E66", m), ee, U + 0.47, 0.02));
          }
        });
    (T(27.42, 1.78, -9, 4.9, -Ge / 2),
      T(27.42, 1.1, -9, 4.9, -Ge / 2),
      T(25.2, 1.5, -11.82, 3.4, 0),
      e(qe(1.3, 0.7, 0.8), a("#8A5A38", m), 24.7, 0.35, -10.5),
      e(qe(1.4, 0.05, 0.9), a("#C89C68", m), 24.7, 0.72, -10.5),
      k.forEach((z, U) => {
        for (let j = 0; j < 3; j++) e(qe(0.3, 0.055, 0.3), a(COLORS[z][j % 2], m), 24.27 + (U % 3) * 0.42, 0.775 + j * 0.058, -10.7 + di(U / 3) * 0.4);
      }),
      block(23.8, 25.6, -11.1, -9.9),
      e(t("mirror", 0.7, 1.75, { fit: 1 }), s("mirror", m), 25.6, 1, -6.08, Ge, { nc: 1 }),
      e(qe(0.76, 1.8, 0.05), a("#5E3A24", m), 25.6, 1, -6.04),
      block(26.7, 27.6, -12, -6));
  }
  L(23, 5.4, 1, 9, "superwall", "tilefloor", "sign_super", 4.35);
  {
    (e(t("fridge", 4, 2.2), s("fridge", m), 28.05, 1.1, 6.6, -Ge / 2, { nc: 1 }),
      e(t("fridge", 3, 2.2, { u: 0.25 }), s("fridge", m), 28.05, 1.1, 3, -Ge / 2, { nc: 1 }),
      e(qe(0.3, 2.24, 7.4), a("#5A6268", m), 28.24, 1.12, 5));
    for (let b of [5.1, 7.1]) {
      for (let R of [1, -1]) e(t("shelf", 3, 1.5), s("shelf", m), 25.9, 0.75, b + R * 0.3, R > 0 ? 0 : Ge, { nc: 1 });
      (e(qe(3.06, 1.5, 0.58), a("#8A9298", m), 25.9, 0.75, b),
        e(qe(3.1, 0.05, 0.66), a("#368658", m), 25.9, 1.52, b),
        block(24.1, 27.7, b - 0.55, b + 0.55),
        solid(24.4, 27.4, b - 0.3, b + 0.3, 0, 1.6));
    }
    (e(t("shelf", 4.4, 1.5), s("shelf", m), 25.8, 1.9, 8.94, Ge, { nc: 1 }),
      e(qe(2, 0.86, 0.6), a("#3E8A54", m), 25, 0.43, 2.75),
      e(qe(2.1, 0.05, 0.7), a("#E2E0DA", m), 25, 0.885, 2.75),
      e(qe(0.9, 0.012, 0.4), a("#34302C", m), 24.6, 0.916, 2.75),
      e(qe(0.34, 0.3, 0.1), a("#34303C", m), 25.65, 1.1, 2.7),
      e(qe(0.28, 0.2, 0.02), a("#A8D8C0", m), 25.65, 1.12, 2.64));
    for (let b = 0; b < 4; b++) e(qe(0.1, 0.2, 0.1), a(["#C8323A", "#FBFBF6", "#E8B84A", "#3A72B4"][b], m), 24.25 + b * 0.17, 1, 2.8);
    (block(23.7, 26.3, 0, 3.2), solid(24, 26, 2.45, 3.05, 0, 1), e(t("shelf", 4.4, 1.5), s("shelf", m), 25.8, 1.95, 1.06, 0, { nc: 1 }));
  }
  (u(23.1, 0, 20, Ge / 2, () => Aw(i, d)), block(7.1, 9.9, 20.55, 23), solid(7.2, 9.8, 21, 22, 0, 1), u(-20.825, 0, 19.9, -Ge / 2, () => Ew(i, d)));
  {
    let k = Sw(o);
    (e(t("cloth", 1.8, 0.8), s("cloth", m), -12, 0.46, -24.1 + 0.36),
      e(qe(1.8, 0.8, 0.7), a("#6E1A1A", m), -12, 0.46, -24.1),
      e(qe(1.9, 0.06, 0.8), a("#8A5A38", m), -12, 0.88, -24.1));
    for (let T of [-0.62, 0.62]) e(k, d, -12 + T, 0.91, -24.1, 0, { nc: 1 });
    for (let T of [-0.6, 0.6]) e(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 10), a("#3A302C"), -12 + T, 0.2, -24.1 + 0.42, 0, { rx: Ge / 2 });
    (e(t("sign_tang", 1.5, 0.575, { fit: 1 }), s("sign_tang", m), -12, 2.35, -24.1 + 0.3, 0, { nc: 1 }), e(qe(1.5, 0.575, 0.06), a("#2E1A12"), -12, 2.35, -24.1 + 0.265));
    for (let T of [-0.86, 0.86]) e(qe(0.06, 2.7, 0.06), a("#6E4A2E", m), -12 + T, 1.35, -24.1 + 0.22);
    (e(t("awning", 2.3, 1.3), s("awning", { ...m, two: 1 }), -12, 2.74, -24.1 - 0.1, 0, { rx: -1.35 }),
      block(-12 - 1.25, -12 + 1.25, -24.1 - 1.3, -24.1 + 0.72),
      solid(-13, -11, -24.1 - 0.4, -24.1 + 0.4, 0, 0.9));
  }
  {
    let b = (z, U, j, B) => {
      let P = U - z,
        D = B - j;
      (e(n("ochre", P, 2.6, D), s("ochre"), (z + U) / 2, 1.3, (j + B) / 2),
        h((z + U) / 2, 2.62, (j + B) / 2, Math.max(P, D), D > P ? Ge / 2 : 0, "tile", 0.42),
        solid(z, U, j, B, 0, 3));
    };
    (w("court", -15.8, -4.6, -14.8, 2.8, 0.012), b(-16.1, -15.75, -4.6, 3.1), b(-16.1, -15.75, -15.1, -7.4), b(-16, -4.5, -15.15, -14.8), b(-16, -4.5, 2.8, 3.15));
    for (let z of [-7.45, -4.55]) e(qe(0.45, 3.1, 0.45), a("#A8281E"), -15.92, 1.55, z);
    (e(n("palace", 0.5, 0.7, 3.4), s("palace"), -15.92, 3.1, -6),
      e(t("sign_temple", 2.1, 0.5, { fit: 1 }), s("sign_temple", m), -16.26, 2.95, -6, -Ge / 2, { nc: 1 }),
      e(qe(0.1, 0.5, 2.1), a("#2A1A16"), -16.2, 2.95, -6),
      x(-15.92, -6, 1.9, 4.4, 3.5, 0.8, 0.5, "gold"),
      solid(-16.5, -15.3, -8, -4, 2.7, 4.4));
    for (let z of [-4.2, -7.8]) c(-16.45, 2.3, z);
    let R = -7.1;
    (e(qe(4.6, 0.36, 12.6), a("#D8D4C8"), R, 0.18, -6),
      e(qe(0.5, 0.18, 3.4), a("#C4C0B4"), -9.62, 0.09, -6),
      solid(-9.4, -4.8, -12.3, 0.3, 0, 0.36),
      e(t("redwall", 11, 3.4), s("redwall", m), -5.3, 2, -6, -Ge / 2, { nc: 1 }),
      e(qe(0.3, 3.4, 11.2), a("#8A1E1A"), -5.1, 2, -6));
    for (let z of [-11.5, -0.5]) e(n("redwall", 3.6, 3.4, 0.3), s("redwall"), -6.9, 2, z);
    for (let z of [-11.4, -8.3, -3.7, -0.6])
      (e(new THREE.CylinderGeometry(0.17, 0.17, 3.1, 8), a("#B8322A"), -8.75, 1.9, z), e(new THREE.CylinderGeometry(0.25, 0.25, 0.16, 8), a("#ECEAE4"), -8.75, 0.44, z));
    for (let z of [-9.85, -2.15])
      (e(t("win", 2.6, 2.1, { fit: 1 }), s("win", m), -8.62, 1.5, z, -Ge / 2), e(qe(0.08, 2.2, 2.7), a("#8A1E1A"), -8.56, 1.46, z), e(qe(0.1, 0.9, 2.7), a("#A8281E"), -8.6, 3, z));
    (e(n("palace", 0.5, 0.75, 11.4), s("palace"), -8.75, 3.5, -6),
      e(qe(4, 0.1, 11), a("#5A1A18", m), -6.9, 3.72, -6),
      x(R, -6, 5.6, 13.6, 3.95, 1.5, 1.6, "gold"),
      solid(-9.6, -4.5, -12.8, 0.8, 3.7, 6),
      solid(-5.4, -4.6, -12, 0, 0, 4),
      solid(-8.7, -8.4, -11.4, -8.4, 0, 3.7),
      solid(-8.7, -8.4, -3.6, -0.6, 0, 3.7));
    let k = o(
      (z, U, j) => {
        let B = (D, W, ee, oe, me, $) => ((z - D) / oe) ** 2 + ((U - W) / me) ** 2 + ((j - ee) / $) ** 2 < 1,
          P = (z + U * 3 + j) % 7 === 0 ? "#F6D266" : "#E0AE3A";
        if (j < -5 && j > -8) {
          let D = fi(z, U - 14);
          if (D < 15) return D > 13 ? "#C8323A" : D > 11 ? "#F6D266" : "#B8862A";
        }
        return j > 5 && U === 13 && (ii(z) === 3 || ii(z) === 2)
          ? "#5A3A1A"
          : j > 5 && U === 17 && ii(z) < 2
            ? "#9A6E20"
            : B(0, 3, 0, 3.4, 3.4, 3.4) || B(0, 8, 0, 7, 5.4, 7)
              ? "#6E4A1E"
              : B(0, 13, 0, 6.5, 7.5, 6.8) || B(0, 31, 0, 11, 12, 6.5)
                ? P
                : U > 24 && U < 40 && j > 0 && z < 4 && B(-3, 31, 1, 10, 11, 6.6)
                  ? "#B8862A"
                  : B(0, 45, 3, 18, 5.6, 10)
                    ? (z + 40) % 6
                      ? P
                      : "#B8862A"
                    : B(0, 41, 9, 5, 2.4, 4)
                      ? "#F6D266"
                      : U > 49 && U < 57 && fi(z, j * 1.4) < 19 - ii(U - 53) * 0.5
                        ? di((Math.atan2(j, z) + 4) * 5) % 2
                          ? "#D86A7A"
                          : "#F0A0A8"
                        : 0;
      },
      [-20, 20],
      [-2, 57],
      [-14, 14],
      6,
      { s: 3.4, base: 57 },
    );
    i.buddha = k;
    (e(k, r({ glow: 1 }), -6.3, 0.75, -6, -Ge / 2, { nc: 1 }), e(qe(1.5, 0.4, 2.4), a("#A8281E", m), -6.4, 0.56, -6), e(qe(0.5, 0.6, 1.8), a("#6E1A1A", m), -7.7, 0.66, -6));
    for (let [z, U] of [
      [-0.6, "#D03038"],
      [-0.42, "#D03038"],
      [0.42, "#F09030"],
      [0.6, "#F09030"],
    ])
      e(qe(0.13, 0.13, 0.13), a(U, m), -7.7, 1.02, -6 + z);
    for (let z of [-0.2, 0.2]) e(qe(0.05, 0.24, 0.05), a("#C8323A", m), -7.7, 1.08, -6 + z);
    let T = o(
      (z, U, j) => {
        let B = fi(z, j),
          P = (z + U * 2 + j * 3) % 11 === 0 ? "#8A9A7E" : U < 14 ? "#6E7E66" : "#5A6A56";
        if (
          U < 6 &&
          U > -8 &&
          [
            [-4, 1],
            [0, 3],
            [4, -1],
            [2, -4],
            [-2, -3],
          ].some(([D, W]) => z === D && j === W)
        )
          return U < -6 ? "#FF9A4A" : "#C8323A";
        if (U >= 5 && U < 8) return B < 13 ? (B < 10 ? "#B8B0A4" : P) : 0;
        if (U >= 8 && U < 24) return B < 11.5 - ii(U - 14) * 0.25 ? (U > 13 && U < 17 && di(Math.atan2(j, z) * 5) & 1 ? "#E0AE3A" : P) : 0;
        if (ii(ii(z) - 13) < 2 && ii(j) < 2 && U > -1 && U < 12) return P;
        for (let D = 0; D < 3; D++) if (U < 38 && fi(z - Fl(D * 2.09) * 7, j - rm(D * 2.09) * 7) < 2.6) return "#4A5A48";
        return 0;
      },
      [-16, 16],
      [-10, 38],
      [-14, 14],
      6,
      { s: 2.4, base: 38 },
    );
    (e(T, d, -12.6, 0, -6, Ge / 2), post(-12.6, -6, 0.72), solid(-13.1, -12.1, -6.5, -5.5, 0, 1.6));
    for (let z of [-14.1, -12.5]) for (let U of [-13.3, -11.7]) e(qe(0.14, 2.3, 0.14), a("#A8281E"), z, 1.15, U);
    (e(qe(1.9, 0.2, 1.9), a("#8A1E1A"), -13.3, 2.3, -12.5),
      x(-13.3, -12.5, 2.6, 2.6, 2.45, 0.9, 1.1, "tile"),
      (i.bell = e(
        o(
          (z, U, j) => {
            let B = fi(z, j),
              P = U < 6 ? 6 + U * 0.6 : 9.6 + (U > 24 ? (U - 24) * 0.5 : 0);
            return U < 0
              ? B < 2
                ? "#5A4A2A"
                : 0
              : B > P || (U > 6 && B < P - 2.4)
                ? 0
                : U === 12 || U === 22
                  ? "#F6D266"
                  : di(Math.atan2(j, z) * 4) & 1 && U > 12 && U < 22
                    ? "#8A6A2E"
                    : "#A8823A";
          },
          [-13, 13],
          [-4, 28],
          [-13, 13],
          6,
          { s: 2.6, base: 0 },
        ),
        d,
        -13.3,
        2.1,
        -12.5,
      )),
      block(-14.4, -12.2, -13.6, -11.4),
      solid(-14.5, -12.1, -13.7, -11.3, 2.2, 3.4));
  }
  let tools = { on: E, ground: w, house: C, face: y, roof: x, solid, block, post, open, TREES };
  moreTown(i, tools, shanghai(i, tools));
  for (let [b, R, k] of [
    [-17, 0, 0],
    [-17, 12, 2],
    [-22.2, -12, 3],
    [-22.2, 12.6, 1],
    [17, -14, 4],
    [17, 9.6, 1],
    [22.2, -3, 2],
    [22.2, -16, 0],
    [-17.4, 15.4, 5],
    [6, 15.2, 1],
    [-4.6, 21.2, 3],
    [17.5, 21, 0],
    [-18, -26.2, 2],
    [18, -26.2, 4],
    [-7, -26.2, 5],
    [12.5, -26.2, 1],
    [-14.4, 1.4, 3],
    [-10.6, 1.6, 5],
    [-10.4, -13.6, 0],
    [15, -20, 2],
  ])
    (e(f, g, b, 0.1, R, k),
      e(new THREE.CylinderGeometry(0.09, 0.11, 1.3, 6), a("#5A4030"), b, 0.6, R),
      e(qe(0.9, 0.12, 0.9), a("#8E8C88"), b, 0.06, R),
      post(b, R, 0.55),
      TREES.add(solid(b - 0.75, b + 0.75, R - 0.75, R + 0.75, 1.9, 3.9)),
      TREES.add(solid(b - 0.12, b + 0.12, R - 0.12, R + 0.12, 0, 2)));
  for (let [b, R, k] of [
    [-22.4, -5, Ge / 2],
    [22.3, 12, Ge / 2],
    [-2, 21.4, 0.06],
    [14.2, -19.6, 0],
  ])
    (e(_, d, b, 0, R, k), k > 1 ? block(b - 0.4, b + 0.5, R - 0.95, R + 0.95) : block(b - 0.95, b + 0.95, R - 0.4, R + 0.5));
  for (let [b, R, k] of [
    [-3, -20.1, 0],
    [5, 14.75, 0],
    [-10, 14.75, 0],
    [16.75, -8, Ge / 2],
  ])
    E(b, R, k, () => {
      e(qe(1.5, 0.07, 0.42), a("#8A5A38"), 0, 0.46, 0);
      for (let T of [-0.6, 0.6]) e(qe(0.1, 0.44, 0.36), a("#5A5E66"), T, 0.22, 0);
    });
  (block(-3.9, -2.1, -20.4, -19.7),
    block(4.1, 5.9, 14, 15.1),
    block(-10.9, -9.1, 14, 15.1),
    block(16.4, 17.1, -8.9, -7.1),
    e(qe(0.8, 0.06, 0.8), a("#C89C68"), -21.6, 0.72, 6.9),
    e(qe(0.12, 0.7, 0.12), a("#6E4A2E"), -21.6, 0.35, 6.9),
    e(qe(0.66, 0.012, 0.66), a("#F0D8A8"), -21.6, 0.757, 6.9));
  for (let b = 0; b < 12; b++)
    e(new THREE.CylinderGeometry(0.034, 0.034, 0.03, 7), a(b % 2 ? "#C8323A" : "#2A2A30"), -21.85 + ((b * 7) % 6) * 0.1, 0.775, 6.65 + di(b / 2.2) * 0.1);
  for (let b of [6.1, 7.7]) e(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 8), a("#8A5A38"), -21.6, 0.21, b);
  block(-22.4, -21.1, 6, 7.8);
  for (let [b, R, k] of [
    [-23, -16, -10.6],
    [-23, -16, 0.9],
    [16, 23, -13],
    [16, 23, -1.4],
    [16, 23, 11],
  ]) {
    e(qe(R - b, 0.02, 0.02), a("#3A302C"), (b + R) / 2, 3.05, k, 0, { nc: 1 });
    for (let T = 1; T < 6; T++) c(b + ((R - b) * T) / 6, 2.6, k);
  }
  for (let b = 0; b < 260; b++) {
    let R = b % 4,
      k = p(b, 1, 2),
      T = p(b, 5, 3),
      [z, U] = R === 0 ? [-22.6 + k * 6.2, -18 + T * 32] : R === 1 ? [16.4 + k * 6.2, -18 + T * 32] : R === 2 ? [-22 + k * 44, 14.6 + T * 6.8] : [-22 + k * 44, -26.6 + T * 7];
    e(i.leaf, a(b % 3 ? "#E8B84A" : "#C8962E"), z, 0.018 + b * 1e-5, U, k * 3, { rx: -Ge / 2, nc: 1 });
  }
}
var Sw = (i) =>
    i(
      (e, t, n) => {
        let s = fi(e, n);
        if (t > 58) return s < 7 ? "#6E4A2E" : 0;
        if (t > 22 && s < 1.4) return "#8A6238";
        if (t > 6 && t < 24 && s < 5) return (t + di(Math.atan2(e, n) * 3)) & 3 ? "#D8B070" : "#B88A48";
        for (let a = 0; a < 7; a++) {
          let r = a * 0.9,
            o = Fl(r),
            l = rm(r),
            h = 18 - (a % 3) * 5;
          for (let c = 0; c < 4; c++) {
            let u = 5 + c * 2.6;
            if (fi(e - o * u, t - (h - c * 3.6), n - l * u) < 2.3) return t < h - c * 3.6 - 1 && e < o * u ? "#F28A7A" : a % 3 === 1 ? "#8A3A7A" : "#D02838";
          }
        }
        return 0;
      },
      [-18, 18],
      [-10, 61],
      [-18, 18],
      6,
      { base: 61 },
    ),
  Jc = (i) => (e, t) => i({ ...e, G: { glow: 1 }, B: (n, s, a) => new THREE.BoxGeometry(n, s, a), VM: t }),
  Ew = Jc(({ add: i, plane: e, box: t, mat: n, flat: s, vox: a, tx: r, eave: o, lamp: l, G: h, B: c, VM: u }) => {
    (i(e("woodfloor", 2.6, 4.3), n("woodfloor", { ...h, keep: 1 }), 3.4, 0.012, -10.325, 0, { rx: -Ge / 2, nc: 1 }),
      i(e("shopside", 4.25, 2.75), n("shopside", h), 4.65, 1.375, -10.325, -Ge / 2, { nc: 1 }));
    for (let [m, d] of [
      [-10.325 - 2.125, 0],
      [-10.325 + 2.125, Ge],
    ])
      i(e("shopside", 2.6, 2.75), n("shopside", h), 3.35, 1.375, m, d, { nc: 1 });
    i(e("ceil", 2.6, 4.3), n("ceil", h), 3.35, 2.75, -10.325, 0, { rx: Ge / 2, nc: 1 });
    {
      let m = r.board_bun.image,
        d = 1.32 / 80,
        p = m.width * d,
        x = m.height * d;
      (i(e("board_bun", p, x, { fit: 1 }), n("board_bun", h), 4.6, 1.9, -10.325 + 0.75, -Ge / 2, { nc: 1 }), i(c(0.04, x, p), s("#2A1414"), 4.625, 1.9, -10.325 + 0.75));
    }
    (i(c(2.7, 0.1, 4.4), s("#4A4E54"), 3.45, 2.85, -10.325), i(c(0.1, 2.8, 4.4), s("#7A7C80"), 4.75, 1.4, -10.325));
    for (let m of [-10.325 + 2.245, -10.325 - 2.245]) i(c(2.7, 2.8, 0.1), s("#8A8C90"), 3.45, 1.4, m);
    for (let m of [-10.325 + 2.125, -10.325 - 2.125]) i(t("wood", 0.2, 2.75, 0.2), n("wood"), 2.1, 1.375, m);
    (i(c(0.16, 0.3, 4.3), s("#5E3028"), 2.12, 2.62, -10.325),
      i(e("sign_bun", 4.35, 0.575, { fit: 1 }), n("sign_bun", h), 1.93, 2.98, -10.325, -Ge / 2),
      i(c(0.12, 0.575, 4.35), s("#3A1412"), 1.995, 2.98, -10.325),
      o(2.15, 3.28, -10.325, 4.7, Ge / 2, "tile", 0.75, 0.5));
    for (let m of [-1.875, 0, 1.875]) l(1.8, 2.72, -10.325 + m);
    l(4.2, 2.66, -10.325 - 1.4);
    let g = -10.325 - 0.225;
    (i(e("counter", 3.3, 0.85), n("counter", h), 2.62, 0.425, g, -Ge / 2),
      i(c(0.5, 0.84, 3.29), s("#5A2A26", h), 2.88, 0.42, g),
      i(new THREE.PlaneGeometry(3.36, 0.6), n("top", h), 2.85, 0.895, g, -Ge / 2, { rx: -Ge / 2 }),
      i(c(0.6, 0.05, 3.36), s("#E8B888", h), 2.85, 0.869, g));
    let _ = a(
      (m, d, p) => {
        let x = fi(m, p);
        if (d >= 6) return x < 15 ? (d % 6 === 0 ? "#8A6238" : x > 13 ? "#D8B070" : (m + p) & 1 ? "#C89C5C" : "#D8B070") : 0;
        for (let [C, E] of [
          [0, 0],
          [8, 2],
          [-7, 4],
          [2, -8],
          [-4, -7],
          [3, 8],
        ]) {
          let I = fi(m - C, (d - 6) * 0.9, p - E);
          if (I < 4.6) return I < 4.6 && d < 3 && fi(m - C, p - E) < 1.2 ? "#D8C4A0" : "#FBF4E6";
        }
        return 0;
      },
      [-16, 16],
      [0, 23],
      [-16, 16],
      6,
      { base: 23 },
    );
    for (let m of [-1.28, -0.86, 1.1]) i(_, u, 2.86, 0.9, -10.325 + m, 0, { nc: 1 });
  }),
  Aw = Jc(({ add: i, plane: e, box: t, mat: n, flat: s, vox: a, tx: r, eave: o, lamp: l, G: h, B: c, VM: u }) => {
    let g = (m, d, p, x) =>
      a(
        (C, E, I) => {
          for (let v = 0; v < x; v++) {
            let y = ((v % 3) - 1) * p * 1.9 + (di(v / 9) ? p : 0),
              w = ((di(v / 3) % 3) - 1) * p * 1.8,
              L = 11 - di(v / 9) * p * 1.4;
            if (fi(C - y, E - L, I - w) < p) return E < L - p * 0.4 && C < y ? d : m[(v + (m[1] && (C + 40) % 4 < 2 ? 1 : 0)) % m.length];
          }
          return E > 11 && (ii(C) > 14 || ii(I) > 12 || E > 17) && ii(C) < 16 && ii(I) < 14 ? (E % 4 ? "#B88A58" : "#8A6238") : 0;
        },
        [-16, 16],
        [-2, 19],
        [-14, 14],
        6,
        { base: 19 },
      );
    i(c(0.7, 0.72, 2.3), s("#8A5A38", h), -1.5, 0.36, -14.6);
    for (let m of [0.2, 0.5]) i(c(0.02, 0.05, 2.3), s("#5E3A24", h), -1.14, m, -14.6);
    [g(["#D03038"], "#F28A7A", 4.4, 13), g(["#F0C040"], "#FCE48A", 4.2, 12), g(["#F09030"], "#FCC07A", 4.4, 13), g(["#3E8A44", "#2A6430"], "#7ABA6A", 7, 6)].forEach((m, d) =>
      i(m, u, -1.36, 0.72, -14.6 + 0.84 - d * 0.56, Ge / 2, { nc: 1 }),
    );
    for (let m of [-1.2, 1.2]) for (let d of [-1.86, -1.05]) i(c(0.05, 2.15, 0.05), s("#6E4A2E", h), d, 1.07, -14.6 + m);
    {
      let m = i(e("awning", 2.6, 1.05), n("awning", { ...h, two: 1 }), -1.4, 2.24, -14.6, Ge / 2, { rx: -1.2 });
    }
    (i(e("sign_fruit", 1.5, 0.575, { fit: 1 }), n("sign_fruit", h), -0.93, 1.93, -14.6, Ge / 2, { nc: 1 }), i(c(0.03, 0.575, 1.5), s("#2E1A12"), -0.95, 1.93, -14.6));
  }),
  fm = (i) =>
    Jc(({ add: e, plane: t, mat: n, flat: s, eave: a, lamp: r, root: o, G: l, B: h }) => {
      let c = (u, f, g, _, m, d) => {
        let p = new THREE.Group();
        (p.position.set(g, 0, _),
          (p.rotation.y = m),
          e(t("front_" + u, d, 2.5, { fit: 1 }), n("front_" + u, l), 0, 1.25, 0.001, 0, { to: p }),
          e(h(d, 2.5, 0.2), s("#3A302C"), 0, 1.25, -0.105, 0, { to: p }),
          e(t("sign_" + u, d, 0.575, { fit: 1 }), n("sign_" + u, l), 0, 2.79, 0.06, 0, { to: p }),
          e(h(d, 0.575, 0.1), s("#2A1A16"), 0, 2.79, 0.005, 0, { to: p }),
          o().add(p),
          a(g + (m > 0 ? -0.05 : 0.05), 3.1, _, d + 0.3, Ge / 2, "tile", 0.55, 0.5));
        for (let x of [-1, 1]) r(g + (m > 0 ? 0.3 : -0.3), 2.5, _ + x * (d / 2 + 0.12));
      };
      (c("noodle", "", -1.88, -7, Ge / 2, 2.3), c("book", "", 1.98, 4.4, -Ge / 2, 2.3));
    })(i);

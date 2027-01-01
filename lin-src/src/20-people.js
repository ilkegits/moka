var PX = 1 / 80,
  { abs: De, hypot: bn, min: Bc, max: so, floor: tn, sqrt: ES } = Math,
  rgbOf = (i) => [1, 3, 5].map((e) => parseInt(i.slice(e, e + 2), 16) / 255),
  curve = (i, e) => {
    if (e <= i[0][0]) return i[0][1];
    for (let t = 1; t < i.length; t++)
      if (e <= i[t][0]) {
        let [n, s] = [i[t - 1], i[t]];
        return n[1] + ((s[1] - n[1]) * (e - n[0])) / (s[0] - n[0]);
      }
    return i[i.length - 1][1];
  },
  inEll = (i, e, t, n, s, a, r, o = r, l = r) => ((i - n) / r) ** 2 + ((e - s) / o) ** 2 + ((t - a) / l) ** 2 < 1,
  ui = (i, e, t) => {
    let n = Math.sin(i * 12.99 + e * 78.23 + t * 37.7) * 43758.5;
    return n - tn(n);
  };
function vox(i, [e, t], [n, s], [a, r], o, l = {}) {
  let h = (l.s || 1) * PX,
    c = t - e + 3,
    u = s - n + 3,
    f = r - a + 3,
    g = new Uint8Array(c * u * f),
    _ = [0],
    m = {},
    d = (T, z, U) => T + c * (z + u * U);
  for (let T = 1; T < f - 1; T++)
    for (let z = 1; z < u - 1; z++)
      for (let U = 1; U < c - 1; U++) {
        let j = i(U - 1 + e, z - 1 + n, T - 1 + a);
        j && (g[d(U, z, T)] = m[j] ||= _.push(j) - 1);
      }
  let p = [],
    x = [],
    C = [],
    E = [],
    I = [],
    v = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ],
    y = l.r || 2,
    w = _.map((T) => T && rgbOf(T)),
    L = 0,
    b = [],
    R = l.base ?? 131;
  for (let T = 1; T < f - 1; T++)
    for (let z = 1; z < u - 1; z++)
      for (let U = 1; U < c - 1; U++) {
        let j = g[d(U, z, T)];
        if (!j) continue;
        let B = null;
        for (let [P, D, W] of v) {
          if (g[d(U + P, z + D, T + W)]) continue;
          if (!B) {
            B = [0, 0, 0];
            for (let Ae = -y; Ae <= y; Ae++)
              for (let gt = -y; gt <= y; gt++)
                for (let H = -y; H <= y; H++) {
                  let Y = U + Ae,
                    ne = z + gt,
                    ie = T + H;
                  (Y < 0 || ne < 0 || ie < 0 || Y >= c || ne >= u || ie >= f || !g[d(Y, ne, ie)]) && ((B[0] += Ae), (B[1] -= gt), (B[2] += H));
                }
            let ue = bn(...B) || 1;
            B = B.map((Ae) => Ae / ue);
          }
          let ee = (U - 1 + e) * h,
            oe = (R - (z - 1 + n)) * h,
            me = (T - 1 + a) * h,
            $ = h / 2,
            le = [P, -D, W],
            pe = P ? [0, 1, 0] : [1, 0, 0],
            Ee = [le[1] * pe[2] - le[2] * pe[1], le[2] * pe[0] - le[0] * pe[2], le[0] * pe[1] - le[1] * pe[0]];
          for (let [ue, Ae] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ])
            (p.push(ee + (le[0] + pe[0] * ue + Ee[0] * Ae) * $, oe + (le[1] + pe[1] * ue + Ee[1] * Ae) * $, me + (le[2] + pe[2] * ue + Ee[2] * Ae) * $),
              x.push(...B),
              C.push(...w[j]),
              E.push(o + ((U + z + T) & 1 ? 0.5 : 0)),
              b.push(U - 1 + e, z - 1 + n, T - 1 + a));
          (I.push(L, L + 1, L + 2, L, L + 2, L + 3), (L += 4));
        }
      }
  let k = new THREE.BufferGeometry();
  // the same thing out of blocks twice as big, for far away (42-hidden)
  let rough;
  k.coarse = () => (rough ||= vox((q, r, s) => i(q * 2, r * 2, s * 2), [Math.floor(e / 2), Math.ceil(t / 2)], [Math.floor(n / 2), Math.ceil(s / 2)], [Math.floor(a / 2), Math.ceil(r / 2)], o, { s: (l.s || 1) * 2, base: R / 2, r: 1 }));
  return (
    k.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)),
    k.setAttribute("normal", new THREE.Float32BufferAttribute(x, 3)),
    k.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)),
    k.setAttribute("kind", new THREE.Float32BufferAttribute(E, 1)),
    k.setIndex(I),
    (k.alts = (l.alts || []).map((T) => {
      let z = new Float32Array(C.length),
        U = {};
      for (let B = 0; B < C.length; B += 3) {
        let P = T(b[B], b[B + 1], b[B + 2]),
          D = P ? (U[P] ||= rgbOf(P)) : [C[B], C[B + 1], C[B + 2]];
        ((z[B] = D[0]), (z[B + 1] = D[1]), (z[B + 2] = D[2]));
      }
      let j = new THREE.BufferGeometry();
      for (let B of ["position", "normal", "kind"]) j.setAttribute(B, k.attributes[B]);
      return (j.setAttribute("color", new THREE.BufferAttribute(z, 3)), j.setIndex(k.index), j);
    })),
    k
  );
}
var SKIN = "#F3C9A6",
  SKIN2 = "#DDA27F",
  HAIR = "#221D2C",
  HAIR2 = "#463F5E",
  aw = [
    [9, 7.5],
    [12, 10.5],
    [16, 12.4],
    [29, 12.4],
    [33, 9.4],
    [36, 6.6],
    [39, 3],
  ],
  rw = [
    [9, 9],
    [14, 12],
    [24, 12.5],
    [30, 12],
    [36, 10.5],
    [39, 8.5],
  ],
  ow = [
    [9, 9],
    [16, 12],
    [28, 11],
    [33, 6],
    [37, 0],
    [39, -4],
  ],
  hw = (i, e, t) => {
    if (e < 9 || e > 39) return 0;
    let n = curve(aw, e),
      s = t > 0 ? curve(rw, e) : curve(ow, e);
    return t <= 0 && t < -s ? 0 : (De(i) / n) ** 2.6 + (De(t) / so(1, De(s))) ** 2.6 < 1;
  },
  lw = (i, e, t, n, s) => {
    if (t < 6.5) return 0;
    for (let a of [-8, 5]) {
      let r = i - a,
        o = e - 24;
      if (r >= 0 && r < 3) {
        if (s) {
          if (o === 2) return "#241A26";
        } else if (o >= 0 && o < 4) return r === 0 && o === 0 ? "#FFFFFF" : o === 2 && r ? "#6A4434" : "#241A26";
        if (e === 21) return n.brow || HAIR;
      }
      if (n.lash && !s && e === 24 && i === (a < 0 ? a - 1 : a + 3)) return "#241A26";
    }
    return e === 31 && (i === -10 || i === -9 || i === 8 || i === 9)
      ? "#F2A090"
      : e === 31 && i === 0
        ? SKIN2
        : n.tash && (e === 32 || e === 33) && De(i) < (e === 32 ? 4 : 6) && !(e === 33 && i === 0)
          ? n.tash
          : n.open && e > 32 && e < 36 && De(i) < 2
            ? e === 35
              ? n.lip || "#8C3F3A"
              : "#5E2430"
            : (e === 34 && De(i) < 2) || (n.smile && e === 33 && De(i) === 2)
              ? n.lip || "#8C3F3A"
              : 0;
  },
  uw = (i, e, t) => inEll(De(i), e, t, 12.6, 28, -1, 2.6, 4.4, 3),
  cw = (i, e) => {
    let t = 0;
    for (let [n, s, a, r] of e) i >= n && i <= s && (t = so(t, 13 + (r - 13) * (i < a ? (i - n) / (a - n || 1) : (s - i) / (s - a || 1))));
    return t;
  },
  dw = (i, e, t, n) =>
    n.some(([s, a, r, o, l, h, c]) => {
      let u = [o - s, l - a, h - r],
        f = u[0] ** 2 + u[1] ** 2 + u[2] ** 2,
        g = ((i - s) * u[0] + (e - a) * u[1] + (t - r) * u[2]) / f;
      return g > -0.2 && g < 1 && bn(i - s - u[0] * g, e - a - u[1] * g, t - r - u[2] * g) < c * (1 - so(0, g)) + 0.3;
    }),
  fw = [
    [-13, 9, 4, -19, 13, 6, 4],
    [13, 8, 4, 19, 11, 6, 4],
    [-3, 4, 2, 0, -3, 1, 4.5],
    [-12, 8, -7, -18, 11, -11, 4],
    [12, 7, -7, 18, 10, -11, 4],
    [-6, 6, -11, -8, 7, -19, 4.5],
    [6, 5, -11, 7, 5, -19, 4.5],
    [0, 14, -13, 0, 17, -20, 4.5],
    [-9, 18, -11, -13, 23, -16, 4],
    [9, 18, -11, 13, 23, -16, 4],
    [5, 4, 6, 9, -2, 8, 4],
    [-8, 5, 7, -12, 0, 9, 4],
  ],
  HAIRS = {
    lin(i, e, t) {
      if (
        t > 0 &&
        inEll(i, e, t, 0, 17, 0, 14.8, 16, 14.8) &&
        e >= 13 &&
        e <=
          cw(i, [
            [-15, -6, -11, 21],
            [-8, 1, -5, 20.5],
            [-2, 6, 1, 19.5],
            [3, 15, 11, 19],
          ])
      )
        return HAIR;
      let n = e <= 14 && inEll(i, e, t, 0, 15.5, -0.5, 15.4, 14.6, 15.4),
        s = t < (e < 24 ? 1 : -3) && e < 31 + 2.5 * ui(tn(i / 3), 0, 0) && inEll(i, e, t, 0, 18, -1.5, 15, 16, 14.5),
        a = De(i) > 10.5 && t > -4 && t < 5 && e < 27 - (t > 1 ? 3 : 0) && inEll(i, e, t, 0, 17, 0, 15.3, 17, 15);
      return n || s || a || dw(i, e, t, fw)
        ? ((e === 5 || e === 6) && t > -4 && ui(tn(i / 4), e, tn(t / 3)) > 0.45) || ui(tn(i / 2), tn(e / 5), tn(t / 2)) > 0.93
          ? HAIR2
          : HAIR
        : 0;
    },
    clerk(i, e, t) {
      if (inEll(i, e, t, 11, 6, -4, 6.6)) return e < 4 && ui(i, e, t) > 0.6 ? HAIR2 : HAIR;
      if (inEll(i, e, t, 6.5, 9, -2.5, 3.6)) return "#D8404A";
      if (
        t > 0 &&
        e >= 12 &&
        inEll(i, e, t, 0, 18, 0, 14.6, 16, 14.8) &&
        e <=
          curve(
            [
              [-13, 16],
              [-4, 15],
              [4, 18],
              [10, 22],
              [13, 22],
            ],
            i,
          )
      )
        return HAIR;
      let n = e <= 13 && inEll(i, e, t, 0, 16.5, 0, 14.6, 14, 14.8),
        s = t < (e < 24 ? 1 : -3) && e < 34 && inEll(i, e, t, 0, 20, -1.5, 14.4, 16.5, 14),
        a = De(i) > 10.6 && De(i) < 14.6 && t > -4 && t < 6 && e > 12 && e < (i > 0 ? 35 : 30);
      return n || s || a ? ((e === 6 || e === 7) && t > -5 && ui(tn(i / 4), e, tn(t / 3)) > 0.5 ? HAIR2 : HAIR) : 0;
    },
    uncle(i, e, t) {
      return e <= 14 && inEll(i, e, t, 0, 14, 0.5, 16, 9.5, 17)
        ? e === 14
          ? "#4A3A2C"
          : (i + t) % 5 === 0 || (i - t) % 5 === 0
            ? "#5E4A38"
            : "#6E5844"
        : e > 12 && e < 16 && t > 8 && inEll(i, e, t, 0, 14, 8, 13, 2.2, 14)
          ? "#4A3A2C"
          : e > 13 && e < 28 && (t < -1 || (De(i) > 11 && t < 3)) && inEll(i, e, t, 0, 18, -1, 13.8, 15, 13.6)
            ? (e + i) % 4
              ? "#A8A4A0"
              : "#8A8682"
            : 0;
    },
  };
HAIRS.girl = (i, e, t) => {
  if (e > 1 && e < 6 && inEll(i, e, t, 11, 5, 2, 3.4)) return "#E8485A";
  if (t > 0 && e >= 11 && inEll(i, e, t, 0, 18, 0, 14.8, 16, 14.9) && e <= (De(i) > 10 ? 27 : 19 - (tn(i / 3) & 1))) return HAIR;
  let n = e <= 14 && inEll(i, e, t, 0, 16, 0, 15.2, 14, 15.2),
    s = t < (e < 24 ? 2 : -1) && e < 42 && inEll(i, e, t, 0, 24, -1.5, 15.4, 21, 14.4),
    a = De(i) > 10.8 && De(i) < 15.6 && t > -4 && t < 6 && e > 12 && e < 40;
  return n || s || a ? ((e === 7 || e === 8) && t > -4 && ui(tn(i / 4), e, tn(t / 3)) > 0.45 ? HAIR2 : HAIR) : 0;
};
HAIRS.auntie = (i, e, t) => {
  let n = 1.4 * ui(tn(i / 3), tn(e / 3), tn(t / 3));
  return e > 26 || !inEll(i, e, t, 0, 15, -1.5, 15 + n, 14.4 + n, 15 + n) || (t > 3 && e > 15 && De(i) < 11.5) ? 0 : ui(tn(i / 3), tn(e / 3), tn(t / 2)) > 0.72 ? HAIR2 : HAIR;
};
HAIRS.cook = (i, e, t) =>
  e < 13 && e > -6 && inEll(i, e, t, 0, 5, 0, 14.4, 12, 14.4)
    ? e === 12 || e === 11
      ? "#D8D0C4"
      : (i + t + 60) % 6 === 0
        ? "#E4DED2"
        : "#FBF7EE"
    : e > 11 && e < 26 && (t < -1 || (De(i) > 11 && t < 3)) && inEll(i, e, t, 0, 18, -1, 13.8, 15, 13.6)
      ? HAIR
      : 0;
// a guard's cap: wide on top, a dark band, a gold badge and a peak
HAIRS.guard = (i, e, t) => {
  let r = Math.hypot(i, t + 0.5);
  if (e >= -1 && e < 10 && r < (e < 2 ? 13.5 + e * 1.6 : e < 6 ? 17.4 : 17.4 - (e - 5) * 0.5)) return t > 12 && De(i) < 2.6 && e > 4 ? "#E8B84A" : e < 1 ? "#34425E" : "#26324E";
  if (e >= 10 && e < 14 && r < 15.2) return e === 10 ? "#E8B84A" : "#161E30";
  if (e > 12 && e < 16 && t > 8 && inEll(i, e, t, 0, 14, 8, 13, 2.2, 14)) return "#12161F";
  return e > 11 && e < 26 && (t < -1 || (De(i) > 11 && t < 3)) && inEll(i, e, t, 0, 18, -1, 13.8, 15, 13.6) ? HAIR : 0;
};
// very short hair
HAIRS.crop = (i, e, t) => (e <= 25 && inEll(i, e, t, 0, 17, -0.6, 13.9, 13.4, 14) && !(t > 5 && e > 12 + (De(i) > 8 ? 2 : 0)) && !(t > 1 && e > 19) ? ((i + e * 2 + t + 90) % 7 < 1 ? HAIR2 : HAIR) : 0);
HAIRS.monk = (i, e, t) => (e <= 22 && inEll(i, e, t, 0, 17, -0.6, 13, 12.4, 13.6) && !(t > 7 && e > 17) ? (e < 13 && (i + e + t) % 3 === 0 ? "#E0B492" : SKIN) : 0);
var pw = [
    [41, 6],
    [44, 10.5],
    [47, 12.6],
    [76, 13],
  ],
  mw = [
    [41, 4.6],
    [46, 7],
    [58, 8.2],
    [78, 7.8],
  ],
  to = (i, e, t, n = 0) => (De(i) / (curve(pw, e) + n)) ** 2.8 + (De(t) / (curve(mw, e) + n)) ** 2.8 < 1,
  BODIES = {
    lin(i, e, t) {
      if (e >= 36 && e < 43 && bn(i, t) < 3.8) return SKIN2;
      if (inEll(i, e, t, 15.5, 80, -1, 3.2, 8, 7)) return e < 78 ? "#8A5E3C" : e === 78 ? "#3E2818" : De(t + 1) < 1.5 && e < 82 ? "#E0AE3A" : "#6E4A2E";
      let n = e >= 73;
      if (e < 41 || e > 76 || !to(i, e, t, n ? 0.6 : e < 46 ? 1.3 : 0)) return 0;
      let s = -8 + (e - 44) * 0.68;
      if (e > 43 && De(i - (t > 0, s)) < 1.6 && De(t) > 3) return "#6E4A2E";
      let a =
        t > 3
          ? curve(
              [
                [41, 4.4],
                [46, 3.6],
                [73, 3.4],
              ],
              e,
            )
          : -1;
      return De(i) <= a
        ? e > 73
          ? "#9A876A"
          : De(i) > a - 0.9
            ? "#D5C2A0"
            : "#F1E5CC"
        : a > 0 && De(i) < a + 1.2
          ? "#55141F"
          : n
            ? tn(i) & 1
              ? "#7A2230"
              : "#6A1C2A"
            : e < 46
              ? "#7A2230"
              : t > 0 && (i === 8 || i === 9) && (e === 51 || e === 52)
                ? "#C79A6A"
                : (e === 60 && De(De(i) - 8) < 2.5 && t > 0) || (t < 0 && e === 50 && De(i) < 11)
                  ? "#8C2431"
                  : "#B8343B";
    },
    clerk(i, e, t) {
      if (e >= 36 && e < 43 && bn(i, t) < 3.8) return SKIN2;
      let n = e >= 61 && e <= 104,
        s = 11.4,
        a = n ? 9.2 : 8.8;
      if (t < -7 && e > 58 && e < 72 && (inEll(De(i), e, t, 4, 62, -9, 4.4, 2.6, 2) || (De(De(i) - 3) < 1.4 && e > 62))) return "#A4525E";
      if ((n || (e >= 50 && e < 61 && De(i) < 6)) && t > (n ? -4 : 2) && (De(i) / s) ** 3 + (De(t) / a) ** 3 < 1) {
        let r = i + 3,
          o = e - 53;
        return t > 4 && ((o >= 0 && o < 3 && r >= 2 && r < 5) || (o === -1 && r === 4) || (o === -2 && r === 5))
          ? o === 2 && r === 3
            ? "#5E2430"
            : "#F7F3EC"
          : e === 104 || (!n && De(i) > 4.9) || e === 50 || t < -3
            ? "#5E2430"
            : e === 62
              ? "#A4525E"
              : t > 4 && ((e === 72 && De(i) < 5) || (De(i) === 4 && e > 72 && e < 75))
                ? "#5E2430"
                : "#C9707A";
      }
      return e >= 43 && e < 50 && De(De(i) - 5) < 0.8 && t > 0 && to(i * 1.08, e, t, 1)
        ? "#5E2430"
        : e < 41 || e > 78 || !to(i * 1.08, e, t, e < 45 ? 0.8 : 0)
          ? 0
          : t > 0 && e < 46 && De(De(i) - (46 - e)) < 0.8
            ? "#8E8474"
            : "#F7F3EC";
    },
    uncle(i, e, t) {
      if (e >= 36 && e < 43 && bn(i, t) < 3.8) return SKIN2;
      if (e < 41 || e > 80 || !to(i * 0.94, e, t * 0.9, e > 77 ? 0.5 : 0)) return 0;
      let n =
        t > 3
          ? curve(
              [
                [41, 4.5],
                [58, 0.3],
                [59, -1],
              ],
              e,
            )
          : -1;
      return De(i) <= n
        ? e < 45 && De(i) < 1
          ? "#C8C2B4"
          : "#F1ECE0"
        : t > 3 && i === 0 && e > 58
          ? e % 6 === 2
            ? "#E8D8B0"
            : "#5E4E34"
          : e > 77 || (t > 4 && De(i) > 5 && De(i) < 11 && e === 66)
            ? "#5E4E34"
            : (i + 40) % 4 === 0
              ? "#7A6644"
              : "#8E7850";
    },
  };
BODIES.monk = (i, e, t) => {
  if (e >= 36 && e < 43 && bn(i, t) < 3.8) return SKIN2;
  if (e < 41 || e > 113) return 0;
  let n = e > 76,
    s = n
      ? curve(
          [
            [76, 13.4],
            [113, 15],
          ],
          e,
        )
      : 0,
    a = n
      ? curve(
          [
            [76, 8.2],
            [113, 10.5],
          ],
          e,
        )
      : 0;
  if (n ? (De(i) / s) ** 2.6 + (De(t) / a) ** 2.6 >= 1 : !to(i * 0.94, e, t * 0.92, 0)) return 0;
  if (t > 3 && e < 56 && De(i) < (56 - e) * 0.32) return e < 46 && De(i) < 2.4 ? SKIN : "#F1ECE0";
  let r = -13 + (e - 42) * 0.62;
  return e < 82 && De(i + r) < 3.4 ? (De(i + r) > 2.6 ? "#6E2A20" : "#9A3E2C") : e > 110 ? "#A85E1A" : n && (i + 60) % 6 === 0 && De(i) < 13 ? "#C2741E" : "#DE9232";
};
var armShape = (i, e, t, n, s, a) => (r, o, l) => {
    if (a) {
      let u = a(r, o, l, t);
      if (u) return u;
    }
    if (inEll(r, o, l, t[0], t[1] + 1, t[2] + 0.5, 3.4, 3.8, 3.4)) return SKIN;
    let h = 9,
      c = 0;
    for (let [u, f, g] of [
      [i, e, 0],
      [e, t, 1],
    ]) {
      let _ = f.map((x, C) => x - u[C]),
        m = _[0] ** 2 + _[1] ** 2 + _[2] ** 2,
        d = so(0, Bc(g ? 0.86 : 1, ((r - u[0]) * _[0] + (o - u[1]) * _[1] + (l - u[2]) * _[2]) / m)),
        p = bn(r - u[0] - _[0] * d, o - u[1] - _[1] * d, l - u[2] - _[2] * d);
      p < h && ((h = p), (c = g + d));
    }
    return h < 3.9 ? (c > 1.62 ? s : c > 0.62 && n === "#B8343B" ? "#B8343C" : n) : 0;
  },
  legShape =
    (i, e, t, n = {}) =>
    (s, a, r) => {
      let o = s < 0 ? -1 : 1,
        l = De(s + (s < 0 ? 0.5 : -0.5) * 0);
      if (a >= 121 && a <= 131) {
        let f = (a - 121) / 10;
        if (inEll(l, 0, r, 6.4, 0, 2.4, 5 + 1.6 * f, 9, 7.4 + 3 * f) && (r < 6 || a > 124 + (r - 6) * 0.5))
          return a === 131
            ? n.sole2 || "#6E6860"
            : a === 130
              ? n.sole || "#B9332F"
              : n.lace !== 0 && r > 3 && ((a === 124 && (l === 5 || l === 7)) || (a === 125 && l === 6))
                ? "#6E6860"
                : t;
      }
      if (a < 77 || a > 123) return 0;
      let h = curve(
          [
            [74, 6.2],
            [88, 5.9],
            [123, 5],
          ],
          a,
        ),
        c = curve(
          [
            [74, 5.8],
            [123, 6],
          ],
          a,
        ),
        u = curve(
          [
            [74, 7.2],
            [90, 6.4],
            [123, 5.4],
          ],
          a,
        );
      return (De(l - c) / h) ** 2.6 + (De(r) / u) ** 2.6 < 1 ? ((l < 0.8 && a > 82) || a === 122 || (a === 101 && r > 0 && De(l - c) < 2) ? e : i) : 0;
    },
  gw = { milk: ["#C79A6A", "#F6F0E4"], matcha: ["#8DB868", "#E4F0D0"], fruit: ["#F08A62", "#FFD08A"], coffee: ["#5E3622", "#D8B48A"] },
  cupShape =
    (i = { drink: "milk", pearls: 1, ice: "noice" }) =>
    (e, t, n, s) => {
      let a = e - s[0],
        r = t - s[1],
        o = n - s[2] - 3,
        l = i.big ? 5 : 0,
        h = -10 - l,
        [c, u] = gw[i.drink],
        f = i.ice === "hot",
        g = bn(a, o),
        _ = 4.4 + (i.big ? 0.5 : 0) - r * 0.05;
      if (f) {
        if (r < h - 2 && r > h - 11 && (bn(a - 1.6 * Math.sin(r * 0.8), o) < 0.9 || bn(a + 2 - 1.3 * Math.sin(r * 0.8 + 2), o + 1) < 0.8) && r & 3) return "#FFFFFF";
      } else if (r >= h - 9 && r < h - 2 && bn(a - (h - 2 - r) * 0.25, o) < 1.1) return "#B8343B";
      if (r < h - 2 || r > 3 || g > _) return 0;
      if (r < h) return f ? "#F1E5CC" : "#8E8578";
      if (f && r > h + 4 && r < 0) return (r + 40) % 3 ? "#C8323A" : "#E0AE3A";
      let m = ui(tn((e + 40) / 3), tn((t + 40) / 3), tn((n + 40) / 3));
      return (i.ice === "ice" && r < h + 8 && m > 0.42) || (i.ice === "lessice" && r < h + 4 && m > 0.6)
        ? m > 0.75
          ? "#FFFFFF"
          : "#CFE8F2"
        : r < h + 3
          ? u
          : i.pearls && r > -2 && ui(e, t, n) > 0.5
            ? "#2B1E1E"
            : i.drink === "fruit" && m > 0.82
              ? "#FFD766"
              : c;
    },
  yw = cupShape(),
  _w = (i, e, t, n) => {
    let s = i - n[0],
      a = e - n[1],
      r = t - n[2] - 3;
    return a < -11 || a > 4 || De(s) > 5.5 || De(r) > 4 || (a < -9 && (i + t) & 1) ? 0 : r > 3 && bn(s, a + 2) < 2.6 ? "#C8323A" : De(s) > 4.5 || a > 3 ? "#B08A5A" : "#D0A870";
  },
  xw = (i, e, t, n) => {
    let s = i - n[0],
      a = e - n[1],
      r = t - n[2] - 3,
      o = bn(s, r);
    return a < -14 || a > 3 || o > 4.2 ? 0 : a < -11 ? "#C8323A" : a < -8 ? "#D8ECEC" : ui(i, e, t) > 0.8 ? "#5E7A2E" : "#C8A23E";
  },
  LOOKS = {
    lin: {
      hair: "lin",
      body: "lin",
      face: {},
      legs: ["#3E4D70", "#2D3954", "#EEEBE5"],
      sleeve: ["#B8343B", "#7A2230"],
      R: [
        [13.5, 47, 0],
        [16, 60, -1],
        [16.5, 72, 3],
      ],
      L: [
        [-13.5, 47, 0],
        [-16, 60, -1],
        [-16.5, 72, 3],
      ],
    },
    clerk: {
      hair: "clerk",
      body: "clerk",
      face: { lash: 1, lip: "#C4555A", smile: 1 },
      legs: ["#2E2A36", "#16131C", "#16131C", { sole: "#0E0C12", sole2: "#0E0C12", lace: 0 }],
      sleeve: ["#F7F3EC", "#DCD3C5"],
      R: [
        [12.5, 47, 0],
        [15.5, 59, 3],
        [10, 55, 15],
      ],
      L: [
        [-12.5, 47, 0],
        [-16, 60, 0],
        [-14, 70, 6],
      ],
      item: yw,
    },
    uncle: {
      hair: "uncle",
      body: "uncle",
      face: { brow: "#8A8682", tash: "#A8A4A0" },
      legs: ["#4A4640", "#34312C", "#26242C", { sole: "#EEEBE5", sole2: "#C8C2B8", lace: 0 }],
      sleeve: ["#8E7850", "#5E4E34"],
      R: [
        [14.5, 47, 0],
        [18, 60, 1],
        [12, 59, 13],
      ],
      L: [
        [-14.5, 47, 0],
        [-17.5, 60, -2],
        [-12, 70, -8],
      ],
      item: xw,
    },
  },
  ir = {
    R: [
      [13.5, 47, 0],
      [16, 60, -1],
      [16.5, 72, 3],
    ],
    L: [
      [-13.5, 47, 0],
      [-16, 60, -1],
      [-16.5, 72, 3],
    ],
  },
  jacket = (i, e, t) => ({
    "#B8343B": i,
    "#B8343C": i,
    "#8C2431": e,
    "#7A2230": e,
    "#6A1C2A": e,
    "#55141F": e,
    ...(t ? {} : { "#6E4A2E": i, "#8A5E3C": i, "#3E2818": i, "#E0AE3A": i }),
  });
Object.assign(LOOKS, {
  baker: {
    hair: "cook",
    body: "clerk",
    face: { brow: "#3A2A20", tash: "#4A3A30" },
    legs: LOOKS.clerk.legs,
    sleeve: ["#5E86A8", "#4A6E8E"],
    R: LOOKS.clerk.R,
    L: LOOKS.clerk.L,
    tint: { "#F7F3EC": "#5E86A8", "#DCD3C5": "#4A6E8E", "#C9707A": "#F7F3EC", "#A4525E": "#CFC8BA", "#5E2430": "#B8AE9C", "#8E8474": "#3E5E78" },
    plain: 1,
  },
  auntie: {
    hair: "auntie",
    body: "uncle",
    face: { lash: 1, lip: "#C4555A", smile: 1 },
    legs: LOOKS.clerk.legs,
    sleeve: ["#8A4A7A", "#6A3460"],
    R: ir.R,
    L: ir.L,
    tint: { "#8E7850": "#8A4A7A", "#7A6644": "#9C5C8C", "#5E4E34": "#6A3460" },
    plain: 1,
  },
  girl: {
    hair: "girl",
    body: "lin",
    face: { lash: 1, lip: "#C4555A", smile: 1 },
    legs: ["#6E7E9E", "#54627E", "#F7F3EC"],
    sleeve: ["#F0C04A", "#C8942E"],
    ...ir,
    tint: jacket("#F0C04A", "#C8942E"),
    plain: 1,
  },
  traveller: {
    hair: "lin",
    body: "lin",
    face: { brow: "#7A4A28" },
    legs: ["#A08A64", "#7E6A4A", "#5A4030"],
    sleeve: ["#3E8A8A", "#2A6468"],
    ...ir,
    tint: { ...jacket("#3E8A8A", "#2A6468", 1), "#221D2C": "#8A5430", "#463F5E": "#B87A48" },
    plain: 1,
  },
});
var person0 = (i, e, t, n) => ({ ...LOOKS[i], hair: e, face: t, tint: n, all: 1, item: void 0, L: ir.L, R: ir.R }),
  LADY = LOOKS.clerk.face,
  apron = (i, e, t) => ({ "#C9707A": i, "#A4525E": e, "#5E2430": t }),
  robe = (i, e, t) => ({ "#8E7850": i, "#7A6644": e, "#5E4E34": t }),
  saffron = robe("#DE9232", "#C2741E", "#A85E1A");
Object.assign(LOOKS, {
  seller: person0("clerk", "clerk", LADY, { ...apron("#36768A", "#2A6074", "#1E4A5A"), "#D8404A": "#E8B84A" }),
  cashier: person0("clerk", "girl", LADY, { ...apron("#3E8A54", "#2E6A40", "#24502E"), "#E8485A": "#F0C04A", "#221D2C": "#3A2A20", "#463F5E": "#6A5038" }),
  tang: person0("uncle", "uncle", LOOKS.uncle.face, { ...robe("#4A6A8E", "#3E5A7A", "#2E4460"), "#6E5844": "#8A3A30", "#5E4A38": "#742E26", "#4A3A2C": "#5A221C" }),
  li: person0("uncle", "auntie", LADY, { ...robe("#3E7A6A", "#2F6656", "#235044"), "#221D2C": "#D8D4D2", "#463F5E": "#F4F0EC" }),
  nana: person0("uncle", "auntie", LADY, { ...robe("#7A5A8A", "#8C6C9C", "#54406A"), "#221D2C": "#B4B0B0", "#463F5E": "#D8D4D2" }),
  kai: person0(
    "lin",
    "lin",
    {},
    {
      ...jacket("#8E9098", "#6E7078"),
      "#F1E5CC": "#8E9098",
      "#D5C2A0": "#6E7078",
      "#9A876A": "#6E7078",
      "#C79A6A": "#8E9098",
      "#B8343C": SKIN,
      "#3E4D70": "#4A4640",
      "#2D3954": "#34312C",
      "#221D2C": "#4A2E20",
      "#463F5E": "#7A5238",
    },
  ),
  tourist: person0("lin", "girl", LADY, { ...jacket("#E88AA0", "#B85E74", 1), "#221D2C": "#6E4428", "#463F5E": "#9A6A40", "#E8485A": "#F7F3EC" }),
  monk: { ...person0("uncle", "monk", { brow: "#8A8682" }, saffron), body: "monk" },
  novice: { ...person0("uncle", "monk", { smile: 1 }, saffron), body: "monk" },
});
Object.assign(LOOKS, {
  barista: person0("clerk", "lin", {}, { ...apron("#3E5A4A", "#2E463A", "#22362C"), "#221D2C": "#4A2E20", "#463F5E": "#7A5238" }),
  qing: person0("lin", "girl", LADY, { ...jacket("#E9E2D2", "#C4BAA6", 1), "#221D2C": "#2A2028", "#463F5E": "#54445A", "#E8485A": "#2E3440" }),
  zhou: { ...person0("uncle", "uncle", LOOKS.uncle.face, { ...robe("#5E6A7A", "#4A5462", "#383F4A"), "#6E5844": "#3A3F48", "#5E4A38": "#2E323A", "#4A3A2C": "#24282E" }) },
});
LOOKS.bro = LOOKS.uncle;
var COLORS = {
    red: ["#C8323A", "#9A2028"],
    yellow: ["#E8B84A", "#B8862A"],
    blue: ["#3A72B4", "#285286"],
    green: ["#4E8A54", "#376A3E"],
    black: ["#3A3644", "#24202C"],
    white: ["#F4EFE6", "#CFC6B6"],
  },
  teeBody = (i) => {
    let [e, t] = COLORS[i];
    return { "#B8343B": e, "#B8343C": SKIN, "#8C2431": e, "#7A2230": t, "#6A1C2A": t, "#55141F": e, "#F1E5CC": e, "#D5C2A0": t, "#9A876A": t, "#C79A6A": e };
  },
  teeArm = (i) => ({ "#B8343B": COLORS[i][0], "#B8343C": SKIN, "#7A2230": SKIN }),
  pantsTint = (i) => ({ "#3E4D70": COLORS[i][0], "#2D3954": COLORS[i][1] }),
  Kp = () =>
    vox(
      (i, e, t) => {
        let n = De(i);
        return e < 0 || e > 33 || De(t) > (e < 3 ? 1 : 2)
          ? 0
          : e < 3 && n < 4
            ? e < 1
              ? 0
              : "#7A2230"
            : n < 10 || (e < 11 && n < 10 + Bc(5, e + 1) && e > n - 13)
              ? n > 13 || e > 31
                ? "#7A2230"
                : "#B8343B"
              : 0;
      },
      [-16, 16],
      [0, 34],
      [-3, 3],
      6,
      { base: 34 },
    ),
  ww = (i, e, t) => (Math.round(i * 255) << 16) + (Math.round(e * 255) << 8) + Math.round(t * 255),
  recolor = (i, e) => {
    let t = new THREE.BufferGeometry(),
      n = i.attributes.color.array,
      s = new Float32Array(n.length),
      a = new Map(Object.entries(e).map(([r, o]) => [parseInt(r.slice(1), 16), rgbOf(o)]));
    for (let r = 0; r < n.length; r += 3) {
      let o = a.get(ww(n[r], n[r + 1], n[r + 2]));
      ((s[r] = o ? o[0] : n[r]), (s[r + 1] = o ? o[1] : n[r + 1]), (s[r + 2] = o ? o[2] : n[r + 2]));
    }
    for (let r of ["position", "normal", "kind"]) t.setAttribute(r, i.attributes[r]);
    let rough;
    i.coarse && (t.coarse = () => (rough ||= recolor(i.coarse(), e)));
    return (t.setAttribute("color", new THREE.BufferAttribute(s, 3)), t.setIndex(i.index), t);
  },
  legTint = (i) => {
    let e = LOOKS.lin.legs,
      t = i.legs || i;
    return { [e[0]]: t[0], [e[1]]: t[1], [e[2]]: t[2], "#B9332F": "#8E8A84" };
  },
  armTint = (i) => ({ "#B8343B": i[0], "#B8343C": i[0], "#7A2230": i[1] }),
  CROWD = [
    {
      hair: "lin",
      body: {
        "#B8343B": "#3E5E8A",
        "#8C2431": "#2C4468",
        "#7A2230": "#2C4468",
        "#6A1C2A": "#223654",
        "#55141F": "#223654",
        "#6E4A2E": "#3E5E8A",
        "#8A5E3C": "#3E5E8A",
        "#3E2818": "#2C4468",
        "#E0AE3A": "#3E5E8A",
      },
      head: { "#221D2C": "#3A2A20", "#463F5E": "#6A5038" },
      arm: ["#3E5E8A", "#2C4468"],
      leg: ["#4A4640", "#34312C", "#2A2A30"],
    },
    { hair: "girl", body: jacket("#5E9A6E", "#447A54"), head: { "#E8485A": "#F0C04A" }, arm: ["#5E9A6E", "#447A54"], leg: ["#2E2A36", "#16131C", "#EEEBE5"] },
    {
      hair: "uncle",
      body: jacket("#6A6E76", "#4A4E56"),
      head: { "#6E5844": "#4A5A78", "#5E4A38": "#3E4C68", "#4A3A2C": "#2E3A50" },
      arm: ["#6A6E76", "#4A4E56"],
      leg: ["#3E4D70", "#2D3954", "#26242C"],
    },
    { hair: "auntie", body: jacket("#C86A7A", "#9E4A5A", 1), head: {}, arm: ["#C86A7A", "#9E4A5A"], leg: ["#4A4640", "#34312C", "#16131C"] },
    { hair: "clerk", body: jacket("#8A6AA8", "#64498A"), head: { "#D8404A": "#8A6AA8" }, arm: ["#8A6AA8", "#64498A"], leg: ["#3E4D70", "#2D3954", "#F7F3EC"] },
    { hair: "lin", body: jacket("#E8DCC4", "#B8A88A", 1), head: {}, arm: ["#E8DCC4", "#B8A88A"], leg: ["#5E4A3A", "#46372C", "#2A2A30"] },
    {
      hair: "girl",
      body: jacket("#C8504A", "#963630", 1),
      head: { "#221D2C": "#5A3424", "#463F5E": "#8A5A3C", "#E8485A": "#F7F3EC" },
      arm: ["#C8504A", "#963630"],
      leg: ["#8E8A84", "#6E6A64", "#5A4030"],
    },
  ];
// the traffic policeman on the corner of Madang Road: a white cap, a blue shirt, a bright yellow vest
var TRAFFICMAN = { hair: "guard", body: jacket("#D4F03A", "#A8C828"), head: { "#26324E": "#F4F6FA", "#34425E": "#C8D0DC" }, arm: ["#7EA8DC", "#5E88BC"], leg: ["#26304A", "#1C2438", "#16131C"] };
// a whole head: the hair (or hat), the ears and the face. u = eyes shut, f = mouth open
var headShape = (hair, face) => (u, f) => (g, _, m) =>
  hair(g, _, m) || (uw(g, _, m) ? SKIN : hw(g, _, m) ? lw(g, _, m, f ? { ...face, open: 1 } : face, u) || SKIN : g === 0 && (_ === 30 || _ === 31) && m < 14 && m > 0 ? SKIN2 : 0);
function makeParts(i) {
  let e = LOOKS[i],
    t = (u) => (e.tint ? recolor(u, e.tint) : u),
    n = (u, f) => (Mw[u] ||= f()),
    s = {},
    a = headShape(HAIRS[e.hair], e.face),
    r = [
      [-24, 24],
      [-6, 41],
      [-22, 24],
    ];
  s.head = n(e.hair + JSON.stringify(e.face), () => vox(a(0), ...r, 4, { alts: [a(1), a(0, 1)] }));
  let [o, l] = s.head.alts;
  ((s.shut = o), (sm[i] = t(l)));
  let h = e.body === "monk";
  ((s.body = n(e.body, () => vox(BODIES[e.body], [-20, 20], [36, h ? 114 : 105], [-14, 14], 2))),
    (s.legs = n(JSON.stringify(e.legs), () => vox(legShape(...e.legs), [-16, 16], [74, 131], [-12, 16], 1))));
  let c = JSON.stringify(e.sleeve);
  ((s.armR = n(c + e.R + !!e.item, () => vox(armShape(...e.R, ...e.sleeve, e.item), [4, 26], [28, 82], [-14, 26], 3))),
    (s.armL = n(c + e.L, () => vox(armShape(...e.L, ...e.sleeve), [-26, -4], [28, 82], [-14, 26], 3))));
  for (let u of e.all ? Object.keys(s) : ["head", "shut", "body"]) s[u] = t(s[u]);
  return s;
}
var eo = Math.PI / 180,
  $p = (i, e, t, n) => [t + (i - t) * Math.cos(n) + e * Math.sin(n), e * Math.cos(n) - (i - t) * Math.sin(n)],
  Nc = (i, e, t) => {
    let n = i[1] - e[1],
      s = i[2] - e[2];
    return [i[0], e[1] + n * Math.cos(t) - s * Math.sin(t), e[2] + s * Math.cos(t) + n * Math.sin(t)];
  };
// run = the same eight drawings for running: long high strides, arms bent and pumping, both feet off the ground twice a round
function walkFrames(i = 8, run = 0) {
  let e = LOOKS.lin,
    t = legShape(...e.legs),
    n = [];
  for (let s = 0; s < i; s++) {
    let a = {},
      r = [0, 1].map((o) => {
        let l = (s / i + o * 0.5) % 1;
        return [
          (run ? 44 : 25) * eo * Math.cos(2 * Math.PI * l) + (run ? 8 * eo : 0),
          eo * (l < 0.5 ? (run ? 18 + 14 : 7) * Math.sin(2 * Math.PI * l) + (run ? 8 : 0) : (run ? 8 : 0) + (run ? 112 : 56) * Math.sin(Math.PI * Bc(1, (l - 0.5) / 0.44))),
        ];
      });
    ((a.legs = vox(
      (o, l, h) => {
        let [c, u] = r[o < 0 ? 0 : 1],
          f = $p(l, h, 76, c),
          g = $p(f[0], f[1], 100, -u),
          _ = Math.round;
        return (f[0] < 101.5 ? t(o, _(f[0]), _(f[1])) : 0) || (g[0] > 98.5 ? t(o, _(g[0]), _(g[1])) : 0);
      },
      [-14, 14],
      [72, 136],
      run ? [-60, 60] : [-40, 40],
      1,
    )),
      a.legs.computeBoundingBox(),
      (a.y = -PX / 2 - a.legs.boundingBox.min.y + (run ? [5, 2, 1, 3][s % 4] * PX : 0)));
    for (let [o, l] of [
      ["armL", 1],
      ["armR", 0],
    ]) {
      let [h, c, u] = e[o === "armL" ? "L" : "R"],
        A = run ? 55 : 21,
        f = A * eo * Math.cos(2 * Math.PI * ((s / bw + l * 0.5) % 1)),
        g = Nc(c, h, f),
        _ = Nc(Nc(u, h, f), g, ((run ? 80 : 10) + (run ? 15 : 14) * so(0, f / eo / A)) * eo);
      a[o] = vox(armShape(h, g, _, ...e.sleeve), o === "armL" ? [-26, -4] : [4, 26], run ? [22, 82] : [28, 82], run ? [-44, 46] : [-26, 30], 3);
    }
    n.push(a);
  }
  return n;
}
var bw = 8,
  clerkArmGeo = (i) => vox(armShape(...LOOKS.clerk.R, ...LOOKS.clerk.sleeve, cupShape(i)), [4, 26], [24, 82], [-14, 28], 3),
  vw = (i) => (e, t, n, s) => i(e - s[0], t - s[1], n - s[2] - 3),
  itemShape = (i) => (i && SHAPES[i.item] ? vw(SHAPES[i.item]) : i && (i.item || i.cloth) ? _w : cupShape(i)),
  alone = (i) => {
    let e = itemShape(i);
    return vox((t, n, s) => e(t, n, s, [0, 0, -3]), [-11, 11], [-29, 6], [-11, 11], 6, { base: 4 });
  },
  jc = (i) =>
    vox(
      (e, t, n) => {
        let s = bn(e, n);
        return t < 0
          ? s < 1.6 + ui(e, t, n) && (e + t * 2 + n) % 4 === 0 && t < -3
            ? "#FFFFFF"
            : 0
          : s > 4.4 - t * 0.28
            ? 0
            : t < 2 && s < 3.3
              ? i
              : t === 3
                ? "#3A72B4"
                : "#FBFBF6";
      },
      [-5, 5],
      [-12, 6],
      [-5, 5],
      6,
      { base: 6 },
    ),
  nm = () =>
    vox(
      (i, e, t) => {
        let n = bn(i, (e - 7) * 1.15, t);
        if (e > -2 && e < 0 && bn(i, t) < 1.4) return "#6E3A2A";
        if (n < 7 && e < 13) return e === 2 ? "#5E2E22" : "#8E4A34";
        let s = bn(i + 9, e - 6);
        return (De(t) < 1.1 && s < 4.6 && s > 2.9 && i < -6) || (i > 5 && i < 13 && De(t) < 1.5 && De(e - (13 - i)) < 1.7) ? "#6E3A2A" : 0;
      },
      [-15, 14],
      [-3, 14],
      [-8, 8],
      6,
      { base: 13 },
    ),
  cupArmGeo = (i) => vox(armShape([13.5, 47, 0], [17, 60, 2], [11, 57, 13], ...LOOKS.lin.sleeve, itemShape(i)), [2, 26], [28, 82], [-14, 28], 3),
  armGeo = (i) => {
    let e = LOOKS[i];
    return vox(armShape(...e.L.map((t) => [-t[0], t[1], t[2]]), ...e.sleeve), [2, 26], [28, 82], [-14, 28], 3);
  },
  Mw = {},
  sm = {},
  mouthGeo = (i) => sm[i],
  handGeo = (i, e) => {
    let t = (n) => [n[0] * i, n[1], n[2]];
    return vox(
      (n, s, a) => armShape(t([15, 66, 2]), t([12, 59, 14]), t([7, 50, 30]), ...LOOKS.lin.sleeve, e && itemShape(e === 1 ? void 0 : e))(n, s - 78, a),
      i < 0 ? [-22, -3] : [3, 22],
      [98, 146],
      [0, 44],
      3,
    );
  };

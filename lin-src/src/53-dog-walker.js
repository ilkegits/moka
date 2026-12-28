var vm = Math.PI,
  { sin: Mm, hypot: rr, abs: Ki, floor: Iw, max: ga, min: Hl, cos: Sm } = Math;
function makeDog({ vox: i, M: e, add: t, sc: n }) {
  let s = "#D8924A",
    a = "#FBF0DC",
    r = "#B87434",
    o = "#2A1E1E",
    l = (m, d, p, x, C, E, I, v, y) => ((m - x) / I) ** 2 + ((d - C) / v) ** 2 + ((p - E) / y) ** 2 < 1,
    h = new THREE.Group(),
    c = e(),
    u = [],
    f = i(
      (m, d, p) => {
        if (l(m, d, p, 0, 9.5, 19, 1.5, 1.3, 1.6)) return o;
        if (l(m, d, p, 0, 11, 16.5, 3, 2.6, 4)) return d > 12 && p > 18 ? "#5E2430" : a;
        if (l(m, d, p, 0, 8.5, 11.5, 6, 5.6, 5.4))
          return p > 14.5 && Ki(m) === 3 && (d === 7 || d === 8) ? o : (p > 13 && d === 5 && Ki(m) === 3) || d > 10 || (Ki(m) > 4.6 && d > 8) ? a : s;
        for (let x of [-1, 1]) if (d < 6 && d > -2 && Ki(m - x * 4) < (d + 2) * 0.42 && Ki(p - 10) < 1.6) return p > 10 && Ki(m - x * 4) < 1 && d > 1 ? "#F0B8A0" : r;
        return d > 12 && d < 16 && l(m, d, p, 0, 15, 8.5, 5.4, 6, 5)
          ? "#C8323A"
          : l(m, d, p, 0, 18, 7, 5.6, 7, 6)
            ? p > 8 && d > 14
              ? a
              : s
            : l(m, d, p, 0, 19, -3, 5.8, 6, 13)
              ? d > 22
                ? a
                : d < 15
                  ? r
                  : s
              : 0;
      },
      [-9, 9],
      [-3, 26],
      [-18, 22],
      5,
      { base: 38 },
    );
  t(f, c, 0, 0, 0, 0, { to: h, nc: 1, nr: 1 });
  let g = i(
      (m, d, p) => {
        let x = rr(d - 10, p + 14);
        return Ki(x - 4.5) < 2.3 && Ki(m) < 2.4 && !(p < -14 && d > 13) ? (x < 4 ? a : s) : 0;
      },
      [-4, 4],
      [2, 18],
      [-22, -6],
      5,
      { base: 38 },
    ),
    _ = t(g, c, 0, 0, 0, 0, { to: h, nc: 1, nr: 1 });
  for (let m = 0; m < 5; m++)
    u.push(
      t(
        i(
          (d, p, x) => {
            if (p < 20 || p > 37) return 0;
            for (let [C, E, I] of [
              [3.4, 6, 0],
              [-3.4, 6, 0.5],
              [3.4, -10, 0.5],
              [-3.4, -10, 0],
            ]) {
              let v = m === 4 ? 0 : (Mm((m / 4 + I) * 2 * vm) * 5 * (p - 20)) / 17,
                y = m === 4 ? 0 : ga(0, Sm((m / 4 + I) * 2 * vm)) * 2.5;
              if (!(p > 37 - y) && rr(d - C, x - E - v - (p > 34 ? 1 : 0)) < (p > 34 ? 2.4 : 2)) return p > 31 ? a : s;
            }
            return 0;
          },
          [-7, 7],
          [19, 38],
          [-18, 14],
          5,
          { base: 38 },
        ),
        c,
        0,
        0,
        0,
        0,
        { to: h, nc: 1, nr: 1 },
      ),
    );
  return (
    n.add(h),
    {
      G: h,
      pose: (m, d) => {
        (u.forEach((p, x) => {
          p.visible = x === (m < 0 ? 4 : m);
        }),
          (_.rotation.z = (Iw(d * 7) % 2 ? 1 : -1) * 0.12),
          (h.children[0].position.y = m < 0 ? 0 : (m % 2) * PX));
      },
    }
  );
}
function walker(i) {
  return {
    at: 0,
    dist: 0,
    go: 0,
    wait: 0,
    held: 0,
    v: 0.8,
    lane: 0.5,
    ...i,
    step(e, t, n, s) {
      let a = this;
      if (((a.go = 0), t === a || a.stay || (a.path && !a.path.length) || (a.wait -= e) > 0)) return;
      let r = a.path || a.route,
        o = a.path ? 0 : a.at,
        l = r[o],
        h = a.path ? (a.from ||= [a.x, a.z]) : r[(o + r.length - 1) % r.length],
        c = rr(l[0] - h[0], l[1] - h[1]) || 1,
        u = (l[0] - h[0]) / c,
        f = (l[1] - h[1]) / c,
        g = a.path ? 0 : a.lane,
        _ = l[0] - f * g,
        m = l[1] + u * g,
        d = _ - a.x,
        p = m - a.z,
        x = d * u + p * f,
        C = rr(d, p);
      if (x < 0.15 || C < 0.2) {
        a.path ? (a.path.shift(), (a.from = null), a.around && !a.path.length && ((a.path = null), (a.around = 0))) : ((a.at = (o + 1) % r.length), a.rest && (a.wait = a.rest));
        return;
      }
      let E = d / C,
        I = p / C,
        v = 0,
        y = 0;
      if (x > 1.5) {
        let D = d * -f + p * u;
        ((E = u - f * ga(-0.5, Hl(0.5, D))), (I = f + u * ga(-0.5, Hl(0.5, D))));
        let W = rr(E, I);
        ((E /= W), (I /= W));
      }
      let w = -I,
        L = E;
      for (let D of n) {
        if (D === a) continue;
        let W = D.x - a.x,
          ee = D.z - a.z,
          oe = W * E + ee * I,
          me = W * w + ee * L;
        oe < -0.25 || oe > 1.5 || Ki(me) > 0.62 || ((v += me > 0.04 ? -1 : 1), oe < 0.66 && oe > 0 && Ki(me) < 0.46 && (y = 1));
      }
      (y ? (a.held += e) : (a.held = ga(0, a.held - e * 0.5)), a.held > 2.5 && a.held % 3 > 1.5 && (v = -v || 1));
      let b = y ? 0 : a.v * e,
        R = ga(-1, Hl(1, v)) * 0.62 * e,
        k = (D, W) => s(a.x + E * D + w * W, a.z + I * D + L * W),
        T = b,
        z = R;
      if (!k(T, z))
        if (k(T, 0)) z = 0;
        else if ((R || !T) && k(0, z)) T = 0;
        else if (k(T, -R || 0.5 * e)) z = -R || 0.5 * e;
        else {
          ((a.held += e), a.held > 1 && ((a.held = 0),
              a.around
                ? ((a.path = null), (a.around = 0), (a.at = (a.at + 1) % a.route.length))
                : a.path || ((a.path = wayAround(a.x, a.z, l, s)) ? ((a.around = 1), (a.from = null)) : (a.at = (a.at + 1) % r.length))));
          return;
        }
      let U = E * T + w * z,
        j = I * T + L * z,
        B = rr(U, j);
      ((a.x += U), (a.z += j), (a.dist += B), (a.go = B > e * 0.25 ? 1 : 0));
      let P = Math.atan2(E * ga(T, 0.001) + w * z * 0.5, I * ga(T, 0.001) + L * z * 0.5);
      a.r += Math.atan2(Mm(P - a.r), Sm(P - a.r)) * Hl(1, e * 6);
    },
  };
}

// something stands in the way (a tree, a bench, a parked car): a short way around it, over a small grid, to where the street is free again
function wayAround(x, z, goal, free) {
  let C = 0.4,
    N = 24, // cells to each side
    W = 2 * N + 1,
    from = new Int32Array(W * W).fill(-1),
    left = Math.hypot(goal[0] - x, goal[1] - z) || 1,
    start = N * W + N,
    list = [start],
    best = -1,
    far = Math.min(left, 7),
    gx = x + ((goal[0] - x) / left) * far,
    gz = z + ((goal[1] - z) / left) * far,
    low = far - 1.5;
  from[start] = start;
  for (let k = 0; k < list.length; k++) {
    let c = list[k],
      i = c % W,
      j = (c / W) | 0,
      d = Math.hypot(x + (i - N) * C - gx, z + (j - N) * C - gz);
    if (d < low) ((low = d), (best = c));
    if (d < C) break;
    for (let [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let q = c + a + b * W;
      if (i + a < 0 || i + a >= W || j + b < 0 || j + b >= W || from[q] >= 0) continue;
      let u = x + (i + a - N) * C,
        v = z + (j + b - N) * C;
      free(u, v) && free(u - a * 0.2, v - b * 0.2) && ((from[q] = c), list.push(q));
    }
  }
  if (best < 0) return null;
  let way = [];
  for (let c = best; c !== start; c = from[c]) way.unshift([x + ((c % W) - N) * C, z + (((c / W) | 0) - N) * C]);
  return way.length ? way : null;
}

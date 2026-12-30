// Pingjiang Road, the old street along a narrow canal in Suzhou, west of Hanshan Temple; after photos. Called by suzhouTown with its helpers.
// How the real street goes: beside the water, over a bridge, and where the houses stand in the water it goes round behind them.
// That stretch of the canal can only be seen from a boat, and so can the teahouse on its west bank.
var PJ = {
  x: -102.25, // the middle of the canal; the banks are at -106 and -98.5
  arches: [
    { z: 37, top: 2.2, half: 6.75 },
    { z: 66, top: 2.4, half: 6.75 },
  ],
  // where the boat stops: beside the road, at the teahouse, at the square by the big canal
  stops: [
    { x: -100.05, z: 46, land: [-97.4, 46, Math.PI / 2] },
    { x: -104.45, z: 81, land: [-107, 81, -Math.PI / 2] },
    { x: -100.05, z: 95, land: [-97.4, 95, Math.PI / 2] },
  ],
  boat: null,
  at: 0,
};
function pingjiang(i, tools, sh, my, h) {
  let { on, ground, open, post, solid, block } = tools,
    { add, plane, mat, flat, box } = i,
    { mn, swept, lantern, L: rnd, P: trunk } = sh,
    { cube, bench, smallTree, flowers } = my,
    { pic, rep, slab, rail, wall, tree, far, willow, light, pot, pine, row, bark, FALL, GREEN } = h,
    { PI, sin, abs, max, min, sqrt } = Math,
    W = PI / 2,
    G = { glow: 1 },
    [X, X0, X1] = [PJ.x, -106, -98.5];
  // ---- the water, its banks, and the line of light along them
  add(plane("su_water", X1 - X0, 92), mat("su_water", { keep: 1 }), X, -0.61, 58, 0, { rx: -W, nc: 1 });
  for (let s of [-1, 1]) {
    (rep("pj_stone", 92, 1.35, 2, 1, s < 0 ? X0 + 0.01 : X1 - 0.01, -0.66, 58, -s * W), cube("#B4B0A2", 0.4, 0.12, 92, s < 0 ? X0 - 0.2 : X1 + 0.2, 0.04, 58, 0, { nc: 1 }));
    rep("sign_pj_led", 63, 0.08, 2, 1, s < 0 ? X0 + 0.03 : X1 - 0.03, -0.09, 72.5, -s * W, G);
    for (let z = 44; z < 103; z += 7) LAMPLIGHT.push([s < 0 ? X0 + 0.9 : X1 - 0.9, 0.3, z, 4.2, 1, 0.72, 0.36, 0.5]);
  }
  // ---- the two bridges over it
  for (let { z, top, half } of PJ.arches)
    on(X, z, W, () => {
      let n = 30,
        st = (half * 2) / n,
        y = (q) => top * sin((PI * max(0, min(half * 2, q + half))) / (half * 2)),
        R = 3.75;
      for (let k = 0; k < n; k++) {
        let q = -half + (k + 0.5) * st,
          Y = y(q),
          low = abs(q) < R ? -0.62 + sqrt(R * R - q * q) * ((top + 0.3) / R) : -0.7,
          t = -Math.atan2(y(q + st / 2) - y(q - st / 2), st);
        (cube("#A6A69C", 4.6, Y - 0.1 - low, st + 0.01, 0, (Y - 0.1 + low) / 2, q), add(box("su_lane", 4.7, 0.12, st + 0.06), mat("su_lane", { keep: 1 }), 0, Y - 0.055, q, 0, { rx: t, nc: 1 }));
        for (let s of [-1, 1]) (cube("#CFCBBE", 0.2, 0.6, st + 0.04, s * 2.24, Y + 0.3, q, 0, { rx: t }), cube("#E4E0D4", 0.3, 0.1, st + 0.06, s * 2.24, Y + 0.64, q, 0, { rx: t }), k % 5 === 2 && cube("#E4E0D4", 0.32, 1, 0.26, s * 2.24, Y + 0.46, q));
      }
      // a red lantern over the top on both sides
      for (let s of [-1, 1]) (cube("#4A2A20", 0.07, 1.5, 0.07, s * 2.24, top + 1.3, 0), lantern(s * 2.5, top + 1.8, 0, 0.2));
    });
  for (let { z, half } of PJ.arches) {
    open(X - half - 1, X + half + 1, z - 1.8, z + 1.8);
    for (let s of [-1, 1]) block(X - half + 0.3, X + half - 0.3, z + s * 2.24 - 0.3, z + s * 2.24 + 0.3);
  }
  // ================ the ways on foot
  (ground("su_lane", -124, -66.5, 34, 40.8, 0.012), ground("su_lane", -117, -112.4, 40.8, 69, 0.012), ground("su_pave", X1, -93, 40.8, 69.2, 0.013), ground("su_lane", -93, -66.5, 64.4, 67.8, 0.0125));
  (ground("su_lane", -92.4, -87.6, 67.8, 98, 0.012), ground("su_lane", -98.5, -66.4, 98, 104, 0.0125), ground("su_pave", X1, -92.4, 91.2, 98, 0.0125), ground("su_lane", -112.4, X0, 34, 40.8, 0.0121), ground("su_lane", -112.4, X0, 63.4, 68.8, 0.0121));
  (open(-95, -65, 34.6, 40.4), open(-116.5, -108, 34.6, 40.4), open(-116.5, -112.9, 34.6, 68.3), open(-113.5, -108, 63.9, 68.3), open(-98, -93.5, 34.9, 68.7), open(-94.5, -65, 64.9, 67.3));
  (open(-91.9, -88.1, 64.9, 103), open(-98, -65, 98.5, 103.1), open(-98, -88.1, 91.9, 103.1));
  // ================ the houses
  let // the side of a house that stands in the water: a stone foot, balconies, back doors with steps, windows with a little roof, lanterns
    wet = (l, deep, H, up, n, base) => {
      let f = deep / 2 + 0.03,
        c = max(1, Math.floor(l / 2.7)),
        p = l / c;
      (cube("#94866E", l, 1.1, 0.1, 0, -0.3, f), rep("pj_stone", l, 1.35, 2, 1, 0, -0.42, f + 0.07));
      for (let k = 0; k < c; k++) {
        let x = (k - (c - 1) / 2) * p,
          t = (k + n) % 4,
          w = min(p - 0.35, 2.4);
        if (t === 0) {
          (pic("su_shop", w, 2.1, x, 1.42, f), cube("#4A2E1E", w + 0.2, 0.12, 0.95, x, 0.34, f + 0.45), rep("su_prail", w + 0.2, 0.62, 2, 1, x, 0.72, f + 0.92, 0, { ...G, cut: 1, two: 1 }));
          for (let s of [-1, 1]) (cube("#4A2E1E", 0.09, 1.1, 0.09, x + s * w * 0.46, -0.2, f + 0.85), cube("#4A2E1E", 0.09, 2, 0.09, x + s * w * 0.5, 1.4, f + 0.88), lantern(x + s * w * 0.36, 2.02, f + 0.95, 0.2));
          (cube("#33363C", w + 0.6, 0.1, 1.15, x, 2.52, f + 0.5, 0, { rx: 0.2 }));
        } else if (t === 2) {
          (pic("su_hdoor", 1.05, 1.9, x, 1.32, f), cube("#33363C", 1.6, 0.1, 0.55, x, 2.4, f + 0.2, 0, { rx: 0.2 }));
          for (let q = 0; q < 4; q++) cube(q & 1 ? "#A89A80" : "#B4A68C", 1.3, 0.22, 0.34 * (4 - q), x, -0.56 + q * 0.22, f + 0.17 * (4 - q));
          lantern(x + 0.85, 1.95, f + 0.28, 0.17);
        } else {
          (pic("su_win", 1.25, 1.05, x, 1.6, f), cube("#33363C", 1.7, 0.09, 0.55, x, 2.3, f + 0.22, 0, { rx: 0.3 }));
          for (let s of [-1, 1]) cube("#3E2A22", 0.06, 0.4, 0.06, x + s * 0.7, 2.06, f + 0.12, 0, { rx: 0.7 });
          if (t === 3) { cube("#6E4A2E", 1.2, 0.18, 0.26, x, 0.98, f + 0.13); for (let q = 0; q < 6; q++) cube(["#5E8A44", "#E86A8A", "#6E9A50"][q % 3], 0.17, 0.2, 0.17, x - 0.45 + q * 0.18, 1.14, f + 0.14, q); }
        }
        if (!up) continue;
        (k + n) & 1 ? pic("su_win", 1.25, 1.05, x, base + 1.35, f) : pic("pj_wood", p - 0.25, 1.75, x, base + 1.3, f);
        cube("#33363C", p, 0.1, 0.62, x, base + 0.2, f + 0.22, 0, { rx: 0.3 });
      }
      // lanterns one under the other at the corners
      for (let s of [-1, 1]) if ((n + s) % 3) for (let q = 0; q < (up ? 4 : 2); q++) lantern(s * (l / 2 - 0.45), H - 0.45 - q * 0.62, f + 0.36, 0.19);
    };
  // beside the road: shops on the east; on the other bank houses with their feet in the water, and the alley behind them
  (row(-W, -93, 40.8, 64.4, 6.4, 11, 0.7), row(-W, -112.4, 40.8, 63.4, 6.4, 12, 0.6, [W, wet]), row(W, -117, 34, 69, 6.4, 13, 0.4), row(0, 34, -124, -106.2, 6.4, 14, 0.5), row(0, 34, -98.3, -60, 6.4, 22, 0.5));
  // where only a boat can go: houses in the water on both sides, the road runs behind the eastern ones
  (row(W, -92.4, 69.2, 91.2, 6.1, 15, 0.6, [-W, wet]), row(-W, -87.6, 67.8, 91.6, 6.4, 16, 0.6), row(-W, -112.4, 68.8, 75.4, 6.4, 17, 1, [W, wet]), row(-W, -112.4, 86.6, 104, 6.4, 18, 0.6, [W, wet]));
  row(0, 98, -87.6, -66.5, 6.4, 19, 0.5);
  // both banks of the big canal further west, up to where it goes under a house
  (row(PI, 97.6, -136, -112.4, 6.4, 20, 0.5, [0, wet]), row(0, 119.4, -137, -72.9, 6.4, 21, 0.5, [PI, wet]));
  // white walls along the lane to Hanshan Temple
  (wall(-86.6, -73, 63.9, 64.4, 2.7, 1), wall(-81.2, -73, 67.8, 68.3, 2.7, 1), wall(-86.6, -73, 40.8, 41.3, 2.7, 1));
  for (let [z, r] of [[64.42, 0], [67.78, PI]]) for (let x of [-79.6, -76.6]) pic("su_round", 1.2, 1.2, x, 1.65, z + (r ? -0.03 : 0.03), r, { ...G, cut: 1 });
  for (let [x, z, c] of [[-83.6, 45.5, 1], [-79, 52, 0], [-84, 58, 0], [-77.6, 74, 1], [-79, 83, 0], [-76.8, 60, 1]]) far(x, z, c ? FALL : GREEN, 1.05);
  for (let k = 0; k < 14; k++) far(-127 - (k & 1) * 2.6, 30 + k * 5.4, k % 4 === 1 ? FALL : GREEN, 1.15);
  for (let k = 0; k < 10; k++) (far(-134 + k * 6.3, 128 + (k & 1) * 2.4, k % 4 === 2 ? FALL : GREEN, 1.15), far(-123 + k * 6.6, 23.4 - (k & 1) * 1.6, k % 4 === 3 ? FALL : GREEN, 1.05));
  // a round window or a small one in the bare ends of the houses
  for (let [x, z, r, up] of [[-89.8, 64.41, 0], [-95.4, 69.17, PI], [-95.4, 91.23, 0], [-109.2, 40.77, PI], [-109.2, 63.43, 0, 1], [-109.2, 68.77, PI], [-109.2, 75.43, 0, 1], [-109.2, 86.57, PI, 1], [-89.8, 40.77, PI], [-84.4, 67.77, PI, 1]]) {
    let o = r ? -1 : 1;
    up ? (pic("su_win", 1.25, 1.05, x, 1.75, z + o * 0.02, r), cube("#33363C", 1.7, 0.09, 0.5, x, 2.42, z + o * 0.2)) : pic("su_round", 1.5, 1.5, x, 1.9, z + o * 0.02, r, { ...G, cut: 1 });
  }
  pic("su_round", 1.6, 1.6, -87.62, 1.9, 94.8, -W, { ...G, cut: 1 });
  // strings of lanterns over the water
  for (let z of [43.5, 51.5, 58.5, 73, 78.4, 85, 90.4]) { cube("#3A2018", X1 - X0 + 0.4, 0.035, 0.035, X, 3.5, z, 0, { nc: 1 }); for (let k = -2; k < 3; k++) lantern(X + k * 1.45, 3.05 - (k & 1) * 0.12, z, 0.2); }
  // the north end: the canal goes on under a house
  (cube("#F2EFE8", 8.4, 4.4, 0.5, X, 3.1, 30), cube("#33363C", 9, 0.2, 1, X, 5.4, 30), pic("su_win", 1.25, 1.05, X - 1.6, 2.6, 30.27), pic("su_win", 1.25, 1.05, X + 1.6, 2.6, 30.27), cube("#2A3430", 7.5, 1.6, 0.2, X, 0.1, 30.2));

  // ================ along the road
  // the railing beside the water, open where the boat stops
  for (let [a, b] of [[40.4, 45], [47, 63.6], [91.4, 94], [96, 103.7]]) rail(b - a, X1 + 0.14, 0, (a + b) / 2, W);
  for (let a of [34.35, 40.1]) rail(1.1, X1 + 0.14, 0, a, W);
  for (let z of [50.5, 55, 59.5]) (cube("#4A2A20", 0.08, 2.5, 0.08, X1 + 0.5, 1.25, z), cube("#4A2A20", 0.7, 0.07, 0.07, X1 + 0.3, 2.45, z), lantern(X1 + 0.05, 2.1, z, 0.22), post(X1 + 0.5, z, 0.22));
  // boards of the shops, sticking out over the road, and red lanterns between them
  for (let [z, id] of [[43.4, "sign_pj_ping"], [49.2, "sign_pj_cake"], [57, "sign_pj_book"], [61.8, "sign_pj_noodle"]]) (cube("#2A1A12", 0.5, 0.08, 0.08, -93.25, 3.16, z), on(-93.7, z, 0, () => { cube("#2A1A12", 1.12, 0.52, 0.06, 0, 2.85, 0); for (let s of [0, PI]) pic(id, 1.04, 0.45, 0, 2.85, s ? -0.04 : 0.04, s); }));
  for (let z = 42; z < 64; z += 2.6) lantern(-93.5, 2.45, z, 0.2);
  for (let z = 70; z < 91; z += 3) (lantern(-91.95, 2.45, z, 0.19), lantern(-88.05, 2.45, z + 1.5, 0.19));
  // cloth from the dyer hangs over the road's edge
  for (let s of [-1, 1]) (cube("#3A62A8", 0.12, 3.8, 0.12, -93.9, 1.9, 53.4 + s * 1.5), post(-93.9, 53.4 + s * 1.5, 0.25));
  cube("#8E3024", 0.09, 0.09, 3.2, -93.9, 3.55, 53.4);
  ["#7EB04A", "#F0B83C", "#E8527A"].forEach((c, k) => cube(c, 0.05, 1.5, 0.85, -93.9, 2.75, 52.45 + k * 0.95));
  // tea tables under a paper umbrella
  let table = (x, z, y = 0) => {
    (cube("#6E4630", 0.8, 0.07, 0.8, x, y + 0.72, z), cube("#4A2E1E", 0.12, 0.7, 0.12, x, y + 0.36, z), add(mn(0.13, 0.1, 0.16, 10), flat("#B4583A"), x, y + 0.84, z), post(x, z, 0.62));
    for (let [a, b] of [[0.26, 0.1], [-0.22, 0.2], [0.05, -0.27]]) add(mn(0.05, 0.04, 0.07, 8), flat("#F4F0E8"), x + a, y + 0.79, z + b);
    for (let s of [-1, 1]) (cube("#8A5A38", 0.4, 0.06, 0.4, x, y + 0.44, z + s * 0.78), cube("#5E3E26", 0.3, 0.42, 0.3, x, y + 0.21, z + s * 0.78), post(x, z + s * 0.78, 0.3));
  };
  (table(-94.4, 59.6), add(mn(0.03, 0.03, 2.4, 6), flat("#4A2E1E"), -94.4, 1.2, 59.6), add(new THREE.ConeGeometry(1.1, 0.4, 12), flat("#D8503C"), -94.4, 2.4, 59.6));
  for (let [x, z] of [[-93.5, 47], [-93.5, 64.2], [-88.2, 71.6], [-88.2, 84], [-116.6, 47], [-116.6, 58.4]]) pot(x, z);
  (willow(-97.4, 53, 0.95), willow(-97.2, 92.6, 0.9), light(-97.6, 41.4, W), light(-97.6, 62.4, W), light(-92, 98.2), light(-76, 98.2), light(-85, 35.2), light(-112.8, 41.6, W));
  (bench(-97.4, 57.4, -W), bench(-82, 99.1), bench(-72, 99.1), bench(-78, 35.4), smallTree(-90, 35.4, 1), smallTree(-70, 35.4, 2), willow(-86, 102.6, 0.95));
  // the square at the big canal: an old tree without leaves
  (add(trunk, bark, -94.4, 0, 98.6, 0.7).scale.setScalar(1.5), add(mn(1.15, 1.25, 0.4, 14), flat("#B4B0A4"), -94.4, 0.2, 98.6), post(-94.4, 98.6, 1.5), solid(-94.7, -94.1, 98.3, 98.9, 0, 6));
  // signs
  for (let [x, z, r, id, w] of [[-69.5, 40, 0, "sign_pj_road", 1.2], [-69.5, 64.9, W, "sign_pj_road", 1.2], [-97.7, 48.2, W, "sign_pj_boat", 0.9], [-97.7, 97, W, "sign_pj_boat", 0.9], [-68.5, 98.6, 0, "sign_pj_road", 1.2]]) (add(mn(0.045, 0.045, 2.7, 7), flat("#8E9298"), x, 1.35, z), post(x, z, 0.2), on(x, z, r, () => { for (let s of [0, PI]) pic(id, w, 0.38, 0, 2.45, s ? -0.05 : 0.05, s); cube("#F4F0EC", w + 0.04, 0.42, 0.08, 0, 2.45, 0); }));
  pic("sign_pj_river", 1.2, 0.33, X1 - 0.13, 0.62, 69.9, -W);
  // where the boat stops: two steps down to the water
  for (let { x, z } of PJ.stops) { let s = x > X ? 1 : -1; for (let q = 0; q < 3; q++) cube(q & 1 ? "#A89A80" : "#B4A68C", 0.3 * (3 - q), 0.2, 1.9, (s > 0 ? X1 : X0) - s * 0.15 * (3 - q), -0.52 + q * 0.2, z); }

  // ================ the teahouse: water in front, walls round it, no road
  {
    let z = 81;
    (ground("su_lane", -114, X0, 75.4, 86.6, 0.013), open(-113.6, X0 - 0.5, 75.9, 86.1));
    (wall(-114.4, -112.4, 75, 75.4, 2.7, 1), wall(-114.4, -112.4, 86.6, 87, 2.7, 1));
    cube("#F2EFE8", 6, 3.4, 11.2, -117.2, 1.7, z);
    // the open front, with the room behind it
    for (let k = -1; k < 2; k++) pic(k ? "su_shop" : "su_dark", 3.3, 2.7, -114.16, 1.4, z + k * 3.5, W);
    for (let k = 0; k < 4; k++) (add(mn(0.11, 0.11, 2.9, 8), flat("#5E2E26"), -113.1, 1.45, z - 5.1 + k * 3.4), post(-113.1, z - 5.1 + k * 3.4, 0.28));
    (swept(-116.4, z, 13, 8, 3.1, 2.3, 1, 9, W), solid(-120.2, -114.2, 75.4, 86.6, 0, 5));
    (cube("#2A1A12", 0.06, 0.8, 1.76, -114.08, 2.72, z), pic("sign_pj_tea", 1.66, 0.7, -114.04, 2.72, z, W));
    for (let k of [-2.6, 2.6]) lantern(-112.8, 2.5, z + k, 0.26);
    (table(-110.2, 78), table(-110.2, 84.2), table(-107.8, 77.6), pine(-112.6, 76.4, 1), pot(-112.8, 85.6), pot(-106.9, 75.9), flowers(-111.4, 85.8, ["#E86A8A", "#F4F0EC"]));
    (tree(-107.6, 85.2, FALL), light(-107, 79, W));
    for (let [a, b] of [[75.5, 80], [82, 86.5]]) rail(b - a, X0 - 0.14, 0, (a + b) / 2, W);
    (LAMPLIGHT.push([-111, 2.4, z, 6, 1, 0.72, 0.4, 0.62]));
  }

  // ================ the rowing boat, as in the photo: a mat roof in the middle, the woman with the long oar behind it
  PJ.boat = i.into(PJ.stops[0].x, -0.62, PJ.stops[0].z, 0, () => {
    let T = (c, w, a, d, x, y, z, o = {}) => { let m = cube(c, w, a, d, x, y, z, 0, { nc: 1, ...o }); return ((m.free = 1), m); };
    (T("#7A4428", 1.7, 0.46, 4.6, 0, 0.22, 0), T("#5A3020", 1.8, 0.1, 4.7, 0, 0.46, 0), T("#A8744A", 1.5, 0.05, 4.4, 0, 0.5, 0));
    for (let s of [-1, 1]) (T("#7A4428", 1.35, 0.42, 0.8, 0, 0.32, s * 2.6), T("#7A4428", 0.95, 0.36, 0.5, 0, 0.44, s * 3.2), T("#5A3020", 1.4, 0.08, 0.84, 0, 0.55, s * 2.6));
    for (let z of [-1.5, 0.5]) for (let s of [-1, 1]) T("#5A3020", 0.08, 1.05, 0.08, s * 0.76, 1, z);
    // the roof is bent like half a barrel
    for (let k = 0; k < 7; k++) { let a = (k - 3) * 0.3; T(k & 1 ? "#B8905E" : "#C8A06C", 0.36, 0.07, 2.5, Math.sin(a) * 1.02, 1.02 + Math.cos(a) * 0.62, -0.5, { rz: -a }); }
    for (let s of [-1, 1]) (T("#8A5A3C", 0.34, 0.07, 1.9, s * 0.56, 0.8, -0.5), T("#E8302A", 0.2, 0.26, 0.2, s * 0.72, 1.25, 0.85, { glow: 1 }));
    PJ.oar = T("#8E3A2A", 0.07, 0.07, 3.8, 0.75, 0.75, -3.6, { rx: -0.32 });
  });
}

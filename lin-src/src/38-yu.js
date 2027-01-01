// The rest of Yu Garden and what lies around it, after ilkem's maps and 26 photos (1 January 2027: "make sure to elaborately make the
// Yu complex"). Two places of their own (05-layout), written on empty old ground:
//   lake    the City God Temple on the left, the lake with its crooked bridge and the teahouse, the second half of the garden below it
//   bazaar  the big square between tall red houses, the covered lane and the food street
// The first half of the garden is in 31 and 38-garden, the street with the soup dumplings in 37.
var YUWALKS = [
    // [the way, where it begins, towards which point of it, how he looks when he stands]
    [[[240.5, 48.6], [240.5, 44.4], [238.2, 42.6], [238.2, 38.6], [240.5, 36.8], [240.5, 27], [240.5, 36.8], [238.2, 38.6], [238.2, 42.6], [240.5, 44.4]], 240.5, 48.6, 1],
    [[[243, 43], [243, 38.6], [243, 43]], 243, 42, 1],
    [[[242.9, 24], [242.9, 17.4], [238.2, 17.4], [238.2, 24]], 242.9, 22, 1],
    [[[253.7, 7.5], [258, 7.5], [258, 11.5], [260.9, 11.5], [260.9, 7.8], [269.6, 7.8], [269.6, 14], [271.5, 14], [271.5, 18], [267.5, 18], [267.5, 24.4], [267.5, 18], [271.5, 18], [271.5, 14], [269.6, 14], [269.6, 7.8], [260.9, 7.8], [260.9, 11.5], [258, 11.5], [258, 7.5]], 255, 7.5, 1],
    [[[262, 24.9], [276.4, 24.9], [276.4, 1.6], [262, 1.2]], 270, 24.9, 1],
    [[[267.5, 27.6], [270, 28.4], [270, 39], [266.6, 39.9], [266.6, 42.4], [266.6, 39.9], [270, 39], [270, 28.4]], 267.5, 27.6, 1],
    [[[262, 29.4], [262, 41.6]], 262, 32, 1],
    [[[275.6, 42.7]], 275.6, 42.7, 0, -2],
    [[[301.4, 7.6], [338.8, 7.6]], 310, 7.6, 1],
    [[[338, 18.6], [302, 18.6]], 320, 18.6, 1],
    [[[313.5, 18.6], [313.5, 31.2]], 313.5, 20, 1],
    [[[329.5, 18], [329.5, 31.2]], 329.5, 22, 1],
    [[[309, 11.7]], 309, 11.7, 0, 3.1], [[[331, 26]], 331, 26, 0, 1.6], [[[326.9, 16.2]], 326.9, 16.2, 0, -2.4],
  ];
function yuQuarter(i, tools, sh, my) {
  // everything inside is written from the corner of its place; the lists of walls and lights are moved along at the end
  let lists = [SOLIDS, ROOFS, OPEN, BLOCKS, POSTS, LAMPLIGHT],
    at = [[0, 4], [0, 2], [0, 2], [0, 2], [0, 1], [0, 2]],
    both = [1, 1, 1, 1, 0, 0],
    placed = (X, Z, f) => {
      let was = lists.map((l) => l.length);
      i.into(X, 0, Z, 0, f);
      lists.forEach((l, k) => { for (let n = was[k]; n < l.length; n++) { let [a, b] = at[k]; ((l[n][a] += X), (l[n][b] += Z)); if (both[k]) ((l[n][a + 1] += X), (l[n][b + 1] += Z)); } });
    },
    L = piece("lake"), B = piece("bazaar");
  placed(L.x0, L.z0, () => yuLake(i, tools, sh, my, [L.x0, L.z0]));
  yuSquare(i, tools, sh, my, [B.x0, B.z0], placed);
}
// what both use
function yuTools(i, tools, sh, my) {
  let { on, solid, block, post } = tools,
    { add, plane, mat, flat } = i,
    { mn, swept, lantern } = sh,
    { cube } = my,
    { PI, sin, cos, abs, max, min, round } = Math,
    W = PI / 2,
    G = { glow: 1 },
    CUT = { cut: 1, two: 1 },
    pic = (id, w, h, x, y, z, r = 0, g = G) => add(plane(id, w, h, { fit: 1 }), mat(id, g), x, y, z, r, { nc: 1 }),
    rep = (id, w, h, per, n, x, y, z, r = 0, g = {}) => {
      let p = new THREE.PlaneGeometry(w, h), q = p.attributes.uv, k = max(1, round(w / per));
      for (let e = 0; e < q.count; e++) q.setXY(e, q.getX(e) * k, q.getY(e) * n);
      return add(p, mat(id, g), x, y, z, r, { nc: 1 });
    },
    rod = (a, b, r0, r1, c) => {
      let d = v3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = add(mn(r1, r0, d.length(), 6), flat(c), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize());
      return m;
    },
    light = (x, y, z, r = 5, c = [1, 0.7, 0.38], k = 0.7) => LAMPLIGHT.push([x, y, z, r, ...c, k]),
    // a box that stops Lin and the lens
    shut = (x0, x1, z0, z1, h = 9, e = 0.3) => (solid(x0, x1, z0, z1, 0, h), block(x0 - e, x1 + e, z0 - e, z1 + e)),
    column = (x, z, h, c = "#8E2A22", r = 0.16) => (add(mn(r, r, h, 8), flat(c), x, h / 2, z), cube("#C4BEB0", r * 3, 0.18, r * 3, x, 0.09, z)),
    // a lamp like a flower of light, as they stand between the houses
    flowerLamp = (x, z) => {
      (add(mn(0.05, 0.08, 2.9, 7), flat("#3A2A24"), x, 1.45, z), add(new THREE.SphereGeometry(0.17, 8, 6), flat("#FFE2A0", G), x, 2.98, z, 0, { nc: 1 }));
      for (let k = 0; k < 6; k++) { let a = (k * PI) / 3; cube(k & 1 ? "#FF9AB0" : "#FFC46A", 0.3, 0.05, 0.2, x + cos(a) * 0.3, 2.95, z + sin(a) * 0.3, -a, { glow: 1, nc: 1, rz: 0.5 }); }
      (post(x, z, 0.25), light(x, 2.7, z, 5.4, [1, 0.74, 0.5]));
    };
  return { W, G, CUT, pic, rep, rod, light, shut, column, flowerLamp };
}

function yuLake(i, tools, sh, my, AT) {
  let { on, ground, solid, block, post, open, TREES } = tools,
    { add, mat, flat, vox, M } = i,
    { L: rnd, mn, swept, lantern, plum, dragonHead } = sh,
    { cube, bigTree, smallTree, bench, flowers } = my,
    { PI, sin, cos, abs, max, min, round, hypot, floor } = Math,
    H = yuTools(i, tools, sh, my),
    { W, G, CUT, pic, rep, rod, light, shut, column, flowerLamp } = H,
    RED = "#8E2A22", DARK = "#4E1C1A", WHITE = "#EFEAE0", STONE = "#C8C2B4",
    PALE = { edge: "#C8C6C0", tip: "#E4E2DC" };
  (ground("court", 0, 48, 0, 50, 0.008), ground("pave", 20.3, 22.6, 0, 50, 0.014), ground("pave", 0, 48, 47.2, 50, 0.014));
  (open(20.3, 22.5, -0.1, 50.1), open(0, 48.1, 49.3, 50.1), open(0, 0.6, 0, 50), open(47.95, 48.1, 0, 50));

  // ================================ the City God Temple: it looks at the river. Gate, court, hall of General Huo Guang, court, hall of the god
  {
    let cx = 10.5,
      { lion, shell, ceiling, adorn } = temples(i, tools, sh, my, { pic, rep, at: AT }),
      IN = { nc: 1, glow: 1 },
      // the red wall around it, with its roof of dark tiles
      wall = (x0, x1, z0, z1, h = 3.1) => {
        let w = x1 - x0, d = z1 - z0, l = max(w, d), x = (x0 + x1) / 2, z = (z0 + z1) / 2, turn = d > w;
        cube("#A8402E", w, h, d, x, h / 2, z);
        for (let s of [-1, 1]) turn ? rep("yv_red", l, h, 2, 1, x + s * (w / 2 + 0.015), h / 2, z, s * W) : rep("yv_red", l, h, 2, 1, x, h / 2, z + s * (d / 2 + 0.015), s > 0 ? 0 : PI);
        (i.eave(x, h + 0.02, z, l, turn ? W : 0, "tile", 0.5), shut(x0, x1, z0, z1, h + 0.5));
      },
      burner = (x, z, s = 1) => {
        (add(mn(0.95 * s, 1.1 * s, 0.24, 10), flat(STONE), x, 0.12, z), add(mn(0.72 * s, 0.5 * s, 0.7 * s, 12), flat("#6E5A3A"), x, 0.72 * s + 0.1, z), add(mn(0.8 * s, 0.8 * s, 0.1, 12), flat("#A8864A"), x, 1.08 * s + 0.1, z));
        for (let k = 0; k < 3; k++) { let a = k * 2.1; cube("#5A4A30", 0.14, 0.5, 0.14, x + cos(a) * 0.5 * s, 0.4, z + sin(a) * 0.5 * s); }
        for (let k = 0; k < 14; k++) { let a = k * 2.4, r = 0.5 * s * (k / 14); (cube("#B8432E", 0.03, 0.5, 0.03, x + cos(a) * r, 1.36 * s + 0.1, z + sin(a) * r, 0, { nc: 1 }), cube("#FFB04A", 0.04, 0.05, 0.04, x + cos(a) * r, 1.63 * s + 0.1, z + sin(a) * r, 0, IN)); }
        (post(x, z, 1.1 * s), solid(x - 0.7 * s, x + 0.7 * s, z - 0.7 * s, z + 0.7 * s, 0, 1.4 * s), light(x, 1.4, z, 3.6, [1, 0.6, 0.3], 0.55));
      };
    (wall(0.8, 1.2, 2.6, 45.4), wall(19.8, 20.2, 2.6, 45.4), wall(1.2, 5.9, 45, 45.4), wall(15.1, 19.8, 45, 45.4), wall(1.2, 19.8, 2.3, 2.7, 4));
    (open(1.3, 19.7, 2.8, 44.9), open(cx - 1.4, cx + 1.4, 44.5, 47.2), open(0, 22.5, 45.5, 50.1), open(0, 22.5, -0.1, 2.2));

    // ---- the gate: grey stone with three ways, only the middle one is open. Board 保障海隅, dragons on the ridge
    {
      let z = 45.6, d = 2.8, y = 4.9;
      for (let s of [-1, 1]) {
        let x = cx + s * 3.15;
        (cube("#B4B0A2", 2.9, y, d, x, y / 2, z), shut(x - 1.45, x + 1.45, z - d / 2, z + d / 2, y + 0.3));
        for (let f of [-1, 1]) on(x, z + f * (d / 2 + 0.02), f > 0 ? 0 : PI, () => {
          (cube("#7E7C72", 2.96, 0.5, 0.1, 0, 0.25, 0.02), cube("#D0CCBE", 2.96, 0.14, 0.12, 0, 3.5, 0.03), cube("#5A1814", 1.5, 2.5, 0.05, 0, 1.6, 0.02), pic("yv_front", 1.36, 2.4, 0, 1.56, 0.06, 0, G));
          for (let q of [-1.28, 1.28]) cube("#CFCBBC", 0.3, 3.5, 0.24, q, 1.75, 0.08);
          pic("yv_carved", 2.3, 0.95, 0, 4.1, 0.05, 0, {});
        });
      }
      (cube("#B4B0A2", 3.5, y - 3.3, d, cx, (y + 3.3) / 2, z), solid(cx - 1.8, cx + 1.8, z - d / 2, z + d / 2, 3.3, y + 0.3));
      for (let f of [-1, 1]) on(cx, z + f * (d / 2 + 0.03), f > 0 ? 0 : PI, () => {
        (cube("#16263E", 3.3, 0.96, 0.1, 0, 4.15, 0.06), pic(f > 0 ? "yv_haiyu" : "yv_cheng", 3.16, 0.84, 0, 4.15, 0.12), cube("#D0CCBE", 3.5, 0.16, 0.16, 0, 3.36, 0.04));
        for (let q of [-1, 1]) lantern(q * 1.3, 2.9, 0.34, 0.27);
      });
      // three roofs: the middle one higher
      for (let s of [-1, 1]) swept(cx + s * 3.3, z, 4.1, 4.6, y, 1.2, 0.9, 2.4);
      (cube("#B4B0A2", 3.9, 0.9, 2.2, cx, y + 0.45, z), swept(cx, z, 6, 5, y + 0.85, 1.7, 1.2, 3.6), solid(cx - 5.2, cx + 5.2, z - 2.1, z + 2.1, y, y + 2.4));
      // dragons on the ridge with the pearl between them
      let Y = y + 2.7;
      add(new THREE.SphereGeometry(0.24, 10, 8), flat("#FF8A3A", G), cx, Y + 0.45, z, 0, { nc: 1 });
      for (let s of [-1, 1]) for (let k = 0; k < 9; k++) cube(k & 1 ? "#4E8A6A" : "#3E7A5C", 0.24, 0.3 - k * 0.015, 0.2, cx + s * (0.55 + k * 0.19), Y + 0.25 + sin(k * 0.9) * 0.16 - k * 0.02, z, 0, { rz: s * cos(k * 0.9) * 0.4 });
      // the two carved walls that open towards the street
      for (let s of [-1, 1]) {
        let a = s * 0.5, x = cx + s * 6.9, zz = z + 2.15;
        on(x, zz, -a, () => {
          (cube("#B4B0A2", 4.4, 3.2, 0.5, 0, 1.6, 0), cube("#8E8B80", 4.5, 0.4, 0.6, 0, 0.2, 0), pic("yv_carved", 3.3, 2.1, 0, 1.75, 0.27, 0, {}), pic("yv_carved", 3.3, 2.1, 0, 1.75, -0.27, PI, {}), i.eave(0, 3.22, 0, 4.6, 0, "tile", 0.55));
        });
        for (let k = -2; k <= 2; k++) { let X = x + k * 0.85 * cos(a), Z = zz + k * 0.85 * sin(a); shut(X - 0.45, X + 0.45, Z - 0.42, Z + 0.42, 3.5, 0.22); }
      }
      for (let s of [-1, 1]) lion(cx + s * 2.9, 48.3, 0, s);
      // two tall poles with red buckets and banners
      for (let s of [-1, 1]) {
        let x = cx + s * 9.3, zz = 48.6;
        (add(mn(0.09, 0.16, 11, 8), flat("#7E6A58"), x, 5.5, zz), cube(STONE, 0.9, 0.6, 0.9, x, 0.3, zz), post(x, zz, 0.6));
        for (let y2 of [5.6, 7.6]) (add(mn(0.5, 0.36, 0.5, 4), flat("#C8322A"), x, y2, zz, PI / 4), add(mn(0.54, 0.54, 0.08, 4), flat("#F0B23A"), x, y2 + 0.27, zz, PI / 4));
        (cube("#E8B23A", 0.2, 0.3, 0.2, x, 11.1, zz), cube("#D8402E", 0.62, 3.2, 0.03, x - s * 0.45, 9, zz + 0.05, 0, { nc: 1 }), cube("#F6D266", 0.66, 0.1, 0.04, x - s * 0.45, 7.5, zz + 0.05, 0, { nc: 1 }));
      }
    }

    // ---- a seated god: black hat with two wings, long beard, a robe with gold, a tablet in his hands. 3 m high
    let [ROBE, TRIM, FACE, DEEP] = ["#B8322A", "#E0AE3A", "#D88A64", "#8E221E"],
      cloth = (x, y, z) => (y < 0.16 || (abs(x) < 0.05 && y > 1.1) || (abs(abs(x) - 0.42) < 0.035 && y > 1.15 && z > 0.1) ? TRIM : (floor(x * 9 + 90) % 5 === 2 && floor(y * 9) % 5 === 2 ? DEEP : ROBE)),
      godGeo = sculpt(
        [
          [cloth, "b", -0.78, 0, -0.4, 0.78, 0.66, 0.45], [cloth, "o", 0, 0.66, 0.12, 0.9, 0.3, 0.62], [cloth, "o", 0, 1.36, 0, 0.62, 0.8, 0.44],
          ...twice([[cloth, "r", 0.34, 0.74, 0.1, 0.5, 0.74, 0.72, 0.28, 0.25], [cloth, "r", 0.5, 0.72, 0.74, 0.5, 0.14, 0.7, 0.24, 0.22], ["#1E1A1C", "b", 0.34, 0.0, 0.7, 0.66, 0.14, 1.02], [cloth, "r", 0.6, 1.9, 0, 0.72, 1.3, 0.3, 0.26, 0.28], [cloth, "r", 0.72, 1.28, 0.3, 0.2, 1.36, 0.62, 0.24, 0.22], [FACE, "o", 0.11, 1.42, 0.74, 0.11, 0.13, 0.12]]),
          [TRIM, "b", -0.62, 0.98, -0.44, 0.62, 1.1, 0.48], ["#3E8A6A", "b", -0.12, 0.96, 0.4, 0.12, 1.14, 0.54], ["#F0E8D6", "b", -0.07, 1.3, 0.78, 0.07, 2.06, 0.84],
          [TRIM, "o", 0, 2.0, 0.06, 0.34, 0.1, 0.32], [FACE, "o", 0, 2.4, 0.08, 0.34, 0.4, 0.34],
          ...twice([["#FFFFFF", "b", 0.07, 2.42, 0.3, 0.25, 2.51, 0.43], ["#17131A", "b", 0.12, 2.42, 0.36, 0.19, 2.5, 0.45], ["#17131A", "r", 0.05, 2.58, 0.39, 0.28, 2.63, 0.3, 0.03]]),
          ["#17131A", "r", 0, 2.16, 0.36, 0, 1.62, 0.48, 0.15, 0.05], ...twice([["#17131A", "r", 0.26, 2.22, 0.22, 0.22, 1.74, 0.36, 0.05, 0.03]]), ["#8E3A2A", "b", -0.1, 2.2, 0.38, 0.1, 2.24, 0.48],
          ["#1E1A1C", "o", 0, 2.72, 0.04, 0.38, 0.17, 0.36], ["#1E1A1C", "b", -0.28, 2.76, -0.3, 0.28, 3.02, 0.12], [TRIM, "b", -0.3, 2.68, 0.3, 0.3, 2.74, 0.4], ["#C83A34", "o", 0, 2.84, 0.36, 0.08, 0.08, 0.06],
          ...twice([["#1E1A1C", "b", 0.34, 2.74, -0.1, 1.05, 2.86, 0.0]]),
        ],
        [-1.1, 1.1], 3.1, [-0.5, 1.1], 5,
      ),
      god = (x, z, r, k = 1, tint) => on(x, z, r, () => {
        let w = 2.1 * k;
        (cube("#5E1A18", w, 0.7, w * 0.8, 0, 0.35, 0.1, 0, IN), cube("#D8A23A", w + 0.1, 0.1, w * 0.8 + 0.1, 0, 0.7, 0.1, 0, IN), cube("#8E2A22", w * 0.9, 2.5 * k, 0.16, 0, 0.7 + 1.25 * k, -0.55 * k, 0, IN), cube("#E0AE3A", w, 0.14, 0.2, 0, 0.7 + 2.5 * k, -0.55 * k, 0, IN));
        add(tint ? recolor(godGeo, tint) : godGeo, STATUEMAT, 0, 0.72, 0.05, 0, { nr: 1 }).scale.setScalar(k);
      }),
      altar = (x, z, r, w = 2.4) => on(x, z, r, () => {
        (cube("#7E1E1A", w, 0.95, 0.7, 0, 0.48, 0, 0, IN), cube("#E0AE3A", w + 0.1, 0.07, 0.8, 0, 0.97, 0, 0, IN));
        for (let s of [-1, 1]) (add(mn(0.05, 0.05, 0.5, 6), flat("#D8302A", G), s * (w / 2 - 0.3), 1.26, 0, 0, { nc: 1 }), cube("#FFD24A", 0.07, 0.14, 0.07, s * (w / 2 - 0.3), 1.58, 0, 0, IN));
        for (let k = -2; k <= 2; k++) add(new THREE.SphereGeometry(0.11, 7, 5), flat(["#F0902E", "#E8402E", "#F6C23A"][abs(k)], G), k * 0.24, 1.1, 0.05, 0, { nc: 1 });
      }),
      // a hall: walls you can go through, fronts of red doors outside, a wide roof in two steps
      hall = (z, w, d, h, both, board) => {
        (shell(cx, z, w, d, 0, h, [3.4, 3.6], both, "#8E2A20"), ceiling(cx, z, w - 0.7, d - 0.7, 0, h), adorn(cx, z, w - 0.7, d - 0.7, 0, h, 3.4, both));
        for (let f of both ? [1, -1] : [1]) on(cx, z + f * (d / 2), f > 0 ? 0 : PI, () => {
          for (let s of [-1, 1]) { let l = (w - 3.4) / 2; (rep("yv_front", l - 0.3, 3.6, 2.8, 1, s * (1.7 + l / 2), 1.8, 0.05, 0, G), cube("#2E5A4C", l, 0.5, 0.1, s * (1.7 + l / 2), 3.9, 0.05)); }
          (cube("#2A1210", 3, 1, 0.1, 0, 4.85, 0.16, 0, { rx: 0.1 }), pic(board, 2.84, 0.86, 0, 4.85, 0.24), rep("su_beam", w - 0.3, 0.6, 3, 1, 0, 5.9, 0.05, 0, G));
          for (let k of [-0.46, -0.24, 0.24, 0.46]) { column(k * w, 0.75, 3.9, "#8E2A20", 0.19); let [X, Z] = [cx + (f > 0 ? 1 : -1) * k * w, z + f * (d / 2 + 0.75)]; post(X, Z, 0.34); }
          // the porch roof in front
          (cube("#33363C", w + 1.4, 0.12, 1.7, 0, 4.2, 0.75, 0, { rx: 0.2 }), cube("#2C2F35", w + 1.5, 0.16, 0.14, 0, 4.02, 1.6), cube("#C8CCD2", w + 1.4, 0.05, 0.16, 0, 4.1, 1.62));
          for (let k of [-0.36, -0.13, 0.13, 0.36]) lantern(k * w, 3.45, 1.25, 0.3);
        });
        for (let s of [-1, 1]) for (let q = 0; q < 3; q++) pic("yv_oct", 1.3, 1.3, cx + s * (w / 2 + 0.03), 3.2, z + (q - 1) * d * 0.3, s * W);
        (swept(cx, z, w + 2.6, d + 2.6, h, 2.6, 1.5, w - 4), solid(cx - w / 2 - 1, cx + w / 2 + 1, z - d / 2 - 1, z + d / 2 + 1, h, h + 2.6));
        // the openwork ridge with fish at both ends
        let l = w - 4;
        (cube("#B8B4A8", l, 0.5, 0.2, cx, h + 2.95, z), cube("#4E8A6A", l, 0.1, 0.26, cx, h + 3.2, z));
        for (let s of [-1, 1]) for (let k = 0; k < 4; k++) cube("#4E8A6A", 0.3 - k * 0.05, 0.3, 0.24, cx + s * (l / 2 + 0.1 - k * 0.08), h + 3 + k * 0.26, z);
      };
    // the first hall, straight through; the general and his officer sit at the sides
    hall(31, 15, 11, 7, 1, "yv_huo");
    (god(cx - 5.9, 30.4, W, 1.15, { "#B8322A": "#2E5A8A", "#8E221E": "#1E3E66" }), altar(cx - 4.2, 30.4, W), block(cx - 7.4, cx - 3.7, 28.9, 31.9));
    (god(cx + 5.9, 30.4, -W, 1.15, { "#B8322A": "#3E7A4A", "#8E221E": "#285634", "#D88A64": "#E8C49A" }), altar(cx + 4.2, 30.4, -W), block(cx + 3.7, cx + 7.4, 28.9, 31.9));
    // the great hall with the City God himself
    hall(9.3, 16, 12.4, 8, 0, "yv_god");
    (god(cx, 4.9, 0, 1.4), altar(cx, 7.3, 0, 3.2), block(cx - 2.1, cx + 2.1, 3, 7.9));
    for (let s of [-1, 1]) (god(cx + s * 6.3, 7.2, -s * W, 0.95, s > 0 ? { "#B8322A": "#6A4A8A", "#8E221E": "#48306A" } : { "#B8322A": "#2E6A7A", "#8E221E": "#1E4A58" }), block(cx + (s > 0 ? 5 : -8), cx + (s > 0 ? 8 : -5), 5.9, 8.5));
    for (let s of [-0.9, 0.9]) cube("#E0A82E", 0.7, 0.16, 0.5, cx + s, 0.14, 9.5, 0, IN);
    // the courts: burners, a gallery with the gods of the sixty years on both sides, trees in gold, rows of lanterns
    (burner(cx, 40.6), burner(cx, 20.9, 0.85));
    for (let s of [-1, 1]) {
      let x = cx + s * 9.25;
      for (let [a, b] of [[37.6, 44.6], [16.6, 24.6]]) {
        let m = (a + b) / 2, l = b - a;
        on(x, m, -s * W, () => {
          (cube("#6A2018", l, 2.9, 0.1, 0, 1.45, 0.04), rep("yv_sixty", l - 0.3, 1.7, 6, 1, 0, 1.75, 0.11, 0, G), cube("#8E2A22", l, 0.8, 0.5, 0, 0.4, 0.3), cube("#E0AE3A", l, 0.06, 0.56, 0, 0.82, 0.3), cube("#33363C", l + 0.5, 0.14, 1.7, 0, 3.05, 0.6, 0, { rx: 0.3 }), cube("#2C2F35", l + 0.6, 0.16, 0.12, 0, 2.82, 1.4));
          for (let k = 0; k < 5; k++) lantern(-l / 2 + 0.8 + (k * (l - 1.6)) / 4, 2.45, 1.1, 0.22);
          for (let q of [-1, 1]) column(q * (l / 2 - 0.2), 1.15, 2.9, "#8E2A20", 0.11);
        });
        (block(min(x, x - s * 0.9) - 0.1, max(x, x - s * 0.9) + 0.1, a - 0.1, b + 0.1), solid(min(x, x - s * 0.6), max(x, x - s * 0.6), a, b, 0, 0.85), solid(min(x, x - s * 1.5), max(x, x - s * 1.5), a, b, 2.7, 3.3), light(x - s * 1.4, 2.2, m, 5.4));
        for (let q of [a + 0.2, b - 0.2]) post(x - s * 1.15, q, 0.2);
      }
      (smallTree(cx + s * 4.6, 42.6, s), smallTree(cx + s * 4.8, 23.4, s + 2), bench(cx + s * 4.6, 18.4, -s * W));
    }
    for (let z of [39, 43, 19, 24]) { rod([1.4, 4.3, z], [19.6, 4.3, z], 0.015, 0.015, "#3A2A24"); for (let k = 0; k < 8; k++) k > 2 && k < 5 && z === 43 ? 0 : lantern(2.9 + k * 2.17, 3.95, z, 0.24); }
    for (let [x, z] of [[cx - 2.4, 39], [cx + 2.4, 39]]) (cube("#7E1E1A", 0.9, 0.9, 0.6, x, 0.45, z), cube("#E0A42A", 1, 0.06, 0.7, x, 0.93, z), pic("yv_xiang", 0.44, 0.64, x, 0.48, z + 0.32), block(x - 0.75, x + 0.75, z - 0.6, z + 0.6));
  }

  // ================================ the lake: green-blue water, the crooked bridge with its glowing railing, the teahouse in the middle
  let decks = [[24.5, 29, 6.5, 8.5], [27, 29, 6.5, 12.5], [27, 32, 10.5, 12.5], [30.5, 40, 7, 16.5], [39.5, 42.5, 13, 15], [40.5, 42.5, 13, 19], [36.5, 42.5, 17, 19], [36.5, 38.5, 17, 23]],
    LAKE = [25, 45.5, 4.5, 22.5],
    // the edge of everything one can walk on: a railing wherever water begins
    rails = (rects, lake, id) => {
      let [x0, x1, z0, z1] = lake,
        on_ = (x, z) => x < x0 || x > x1 || z < z0 || z > z1 || rects.some((r) => x > r[0] && x < r[1] && z > r[2] && z < r[3]),
        line = (a, b, f, along, out) => {
          let l = b - a, m = (a + b) / 2, [x, z] = along ? [m, f + out * 0.12] : [f + out * 0.12, m];
          (rep(id, l, 0.8, 2, 1, x, 0.42, z, along ? 0 : W, { ...CUT, ...G }), cube("#DAD2C2", along ? l + 0.1 : 0.2, 0.09, along ? 0.2 : l + 0.1, x, 0.83, z));
          for (let k = 0; k <= max(1, round(l / 2)); k++) { let u = a + (l * k) / max(1, round(l / 2)), [X, Z] = along ? [u, z] : [x, u]; (cube("#CFC5B2", 0.2, 0.96, 0.2, X, 0.46, Z), cube("#E6DECE", 0.15, 0.13, 0.15, X, 1, Z)); }
          for (let u = a + 1; u < b; u += 5) light(...(along ? [u, 0.5, z] : [x, 0.5, u]), 3.2, [1, 0.56, 0.2], 0.7);
        };
      for (let along of [1, 0]) for (let f = along ? z0 : x0; f <= (along ? z1 : x1); f += 0.5) for (let s of [-1, 1]) {
        let from = null, [a, b] = along ? [x0, x1] : [z0, z1];
        for (let u = a; u <= b; u += 0.5) {
          let p = (o) => (along ? on_(u + 0.25, f + o) : on_(f + o, u + 0.25)), edge = u < b && p(-s * 0.25) && !p(s * 0.25);
          if (edge && from === null) from = u;
          if (!edge && from !== null) (line(from, u, f, along, s), (from = null));
        }
      }
    },
    water = ([x0, x1, z0, z1], id, per) => { let g = new THREE.PlaneGeometry(x1 - x0, z1 - z0), q = g.attributes.uv; for (let k = 0; k < 4; k++) q.setXY(k, (q.getX(k) * (x1 - x0)) / per, (q.getY(k) * (z1 - z0)) / per); add(g, mat(id, { keep: 1, ...G }), (x0 + x1) / 2, 0.03, (z0 + z1) / 2, 0, { rx: -PI / 2, nc: 1 }); };
  water(LAKE, "yv_lake", 4);
  rails(decks, LAKE, "yv_glow");
  for (let [x0, x1, z0, z1] of decks) (cube("#B8AE9C", x1 - x0, 0.1, z1 - z0, (x0 + x1) / 2, 0.035, (z0 + z1) / 2, 0, { nc: 1 }), open(x0 + (x0 < 25 ? -0.2 : 0.25), x1 - 0.25, z0 + 0.25, z1 + (z1 > 22.5 ? 0.2 : -0.25)));
  for (let [x0, x1, z0, z1] of decks) for (let x = x0 + 0.5; x < x1; x += 1) for (let z = z0 + 1; z < z1; z += 2) cube("#9E9482", 0.04, 0.012, 1.9, x, 0.088, z, 0, { nc: 1 });
  // the land around it
  (open(22.4, 47.95, -0.05, 4.2), open(22.4, 24.7, 0, 26), open(45.8, 48, 0, 26), open(22.4, 48, 22.8, 26.1));
  for (let [x, z] of [[23.6, 1.6], [34, 2.2], [46.8, 2.2], [46.9, 12], [46.9, 21], [30, 24.4], [44, 24.6], [23.4, 16]]) flowerLamp(x, z);
  for (let [x, z, r] of [[28.5, 3.6, 0], [40, 3.6, 0], [46.2, 8, -W], [46.2, 16.5, -W], [27, 23.4, PI]]) bench(x, z, r);

  // ---- the teahouse: two floors, roofs that fly up at many corners
  {
    let x = 35.25, z = 11.75, w = 4.6, d = 5.2;
    (cube(RED, w, 3.1, d, x, 1.55, z), shut(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 9, 0.28), cube(STONE, w + 0.4, 0.3, d + 0.4, x, 0.2, z));
    for (let [r, a, b, l] of [[0, 0, d / 2, w], [PI, 0, -d / 2, w], [W, w / 2, 0, d], [-W, -w / 2, 0, d]]) {
      (rep("yv_front", l, 2.9, 2.4, 1, x + a * 1.01, 1.6, z + b * 1.01, r, G), pic("yu_win", l * 0.8, 1.7, x + a * 0.84, 5.15, z + b * 0.84, r), rep("bz_rail", l * 1.06, 0.7, 2.7, 1, x + a * 1.06, 4.25, z + b * 1.06, r, G));
      for (let q of [-0.45, 0, 0.45]) lantern(x + a * 1.38 + (b ? q * l : 0), 2.55, z + b * 1.38 + (a ? q * l : 0), 0.24);
    }
    (cube(RED, w * 0.82, 2.6, d * 0.82, x, 5.1, z), cube("#EDE6D6", w * 1.02, 0.16, d * 1.02, x, 3.86, z));
    for (let a of [-1, 1]) for (let b of [-1, 1]) column(x + a * 2.85, z + b * 3.1, 3, RED, 0.1), post(x + a * 2.85, z + b * 3.1, 0.14);
    (swept(x, z, 7.2, 7.8, 3.05, 1, 1.25, 1.6, 0), swept(x, z, 6.2, 6.8, 6.35, 1.9, 1.7, 1.4, 0), solid(x - 3.4, x + 3.4, z - 3.7, z + 3.7, 2.9, 9));
    // small gables on all four sides give it more corners
    for (let [a, b, t] of [[0, 2.1, W], [0, -2.1, W], [1.9, 0, 0], [-1.9, 0, 0]]) swept(x + a, z + b, 2.7, 2.1, 6.9, 0.95, 0.75, 1.9, t);
    for (let [y, r] of [[8.45, 0.3], [8.85, 0.2], [9.15, 0.1]]) add(new THREE.SphereGeometry(r, 8, 6), flat("#E8B23A", G), x, y, z);
    for (let [r, a, b] of [[-W, -3.62, 0], [W, 3.62, 0], [0, 0, 3.92]]) on(x + a, z + b, r, () => (cube("#1E100E", 2, 0.66, 0.06, 0, 3.05, 0), pic("yv_xin", 1.9, 0.58, 0, 3.05, 0.05)));
  }
  // lotus, and carp under the bridge
  for (let k = 0; k < 34; k++) { let c = [[43.6, 7], [30, 19.5], [26.6, 15.5], [44, 20.6], [43.8, 11.5]][k % 5], x = c[0] + (rnd(k, 1, 7) - 0.5) * 3, z = c[1] + (rnd(k, 2, 7) - 0.5) * 2.6; if (decks.some((r) => x > r[0] - 0.5 && x < r[1] + 0.5 && z > r[2] - 0.5 && z < r[3] + 0.5)) continue; add(mn(0.34, 0.34, 0.02, 9), flat("#4E9A56"), x, 0.05 + k * 2e-4, z, 0, { nc: 1 }); if (k % 4 === 0) for (let q = 0; q < 6; q++) cube(q & 1 ? "#F6B8C8" : "#F08AA4", 0.17, 0.18, 0.08, x + sin(q) * 0.11, 0.17, z + cos(q) * 0.11, q); }
  { let koi = (a, c) => vox((x, y, z) => { let r = hypot(x * 1.2, y * 1.6); return z > -9 && z < 8 && r < 3.4 - abs(z - 1) * 0.3 ? ((z + 20 + (x > 0 ? 2 : 0)) % 7 < 3.4 ? a : c) : z <= -9 && z > -13 && abs(y) < 1 && abs(x) < (-7 - z) * 0.6 ? a : 0; }, [-5, 5], [-3, 3], [-14, 9], 6, { base: 0, s: 1.9 });
    [["#F0702E", "#FBF4E6"], ["#E83A2E", "#FBF4E6"]].forEach(([a, c], k) => { let g = koi(a, c);
      for (let n = 0; n < 3; n++) { let f = add(g, M(), 0, 0.06, 0, 0, { nc: 1, nr: 1 }); ((f.free = 1), KOI.push({ g: f, x: AT[0] + [30, 43, 28.6][(n + k) % 3], z: AT[1] + [16, 9, 18.6][(n + k) % 3], r: 0.6 + n * 0.35 + k * 0.1, v: 0.45 + k * 0.12, p: k * 2 + n * 2.4 })); } }); }

  // ================================ the second half of Yu Garden: white walls whose tops move like waves
  let GX = [22.7, 47.7], GZ = [26.3, 49.1],
    wavy = (x0, z0, x1, z1) => {
      let along = x1 - x0 > z1 - z0, l = along ? x1 - x0 : z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2, n = max(2, round(l / 0.55)), s = l / n;
      (cube("#F0ECE2", along ? l : 0.36, 2.5, along ? 0.36 : l, x, 1.25, z), cube("#8E8A84", along ? l : 0.42, 0.36, along ? 0.42 : l, x, 0.18, z));
      for (let k = 0; k < n; k++) {
        let u = (along ? x0 : z0) + (k + 0.5) * s, h = 2.5 + abs(sin(u * 0.62)) * 0.55, t = -cos(u * 0.62) * Math.sign(sin(u * 0.62)) * 0.3, [X, Z] = along ? [u, z] : [x, u];
        (cube("#F0ECE2", along ? s : 0.36, h - 2.4, along ? 0.36 : s, X, (h + 2.4) / 2, Z), cube(k & 1 ? "#3C4048" : "#4A4F58", along ? s + 0.06 : 0.66, 0.2, along ? 0.66 : s + 0.06, X, h + 0.08, Z, 0, along ? { rz: -t } : { rx: t }), cube("#2C2F35", along ? s + 0.04 : 0.24, 0.14, along ? 0.24 : s + 0.04, X, h + 0.24, Z, 0, along ? { rz: -t } : { rx: t }));
      }
      along ? shut(x0, x1, z - 0.18, z + 0.18, 3.2) : shut(x - 0.18, x + 0.18, z0, z1, 3.2);
    },
    // windows of black fretwork, on both sides of the wall
    lattice = (x, z, r, k) => { for (let s of [0, PI]) on(x, z, r + s, () => (cube("#2E2A28", 1.3, 1.02, 0.08, 0, 1.5, 0.19), pic("yu_lat" + (1 + (k % 3)), 1.2, 0.92, 0, 1.5, 0.25))); },
    // a round door to walk through. turn 0: the wall runs along x
    moon = (x, z, turn) => {
      on(x, z, turn, () => {
        for (let s of [-1, 1]) (cube("#F0ECE2", 0.5, 2.9, 0.36, s * 1.35, 1.45, 0), cube("#F0ECE2", 0.5, 0.55, 0.36, s * 0.95, 2.55, 0), cube("#F0ECE2", 0.3, 0.3, 0.36, s * 1.02, 2.2, 0), cube("#F0ECE2", 0.3, 0.3, 0.36, s * 1.0, 0.15, 0));
        (cube("#F0ECE2", 3.2, 0.5, 0.36, 0, 2.95, 0), cube("#3C4048", 3.3, 0.2, 0.7, 0, 3.3, 0), cube("#2C2F35", 3.3, 0.14, 0.26, 0, 3.46, 0));
        for (let k = 0; k < 22; k++) { let a = -0.8 * PI + (k / 21) * 1.6 * PI; cube(["#6E7274", "#5A5E62"][k % 2], 0.36, 0.2, 0.5, sin(a) * 1.22, 1.36 + cos(a) * 1.22, 0).rotation.z = -a; }
      });
      let c = turn ? 0 : 1, box = (a, b) => (c ? shut(x + a, x + b, z - 0.18, z + 0.18, 3.3, 0.1) : shut(x - 0.18, x + 0.18, z + a, z + b, 3.3, 0.1));
      (box(-1.6, -1.08), box(1.08, 1.6), c ? solid(x - 1.1, x + 1.1, z - 0.2, z + 0.2, 2.6, 3.4) : solid(x - 0.2, x + 0.2, z - 1.1, z + 1.1, 2.6, 3.4));
      c ? open(x - 0.85, x + 0.85, z - 1.2, z + 1.2) : open(x - 1.2, x + 1.2, z - 0.85, z + 0.85);
    },
    stone = (k, r, x, y, z) => { let m = add(new THREE.IcosahedronGeometry(r, 0), flat(["#CFC8BA", "#B4ADA0", "#DDD6C8", "#A39C90"][k % 4]), x, y, z, k * 1.7, { rx: k }); m.scale.y = 1.15; };
  ground("ja_stone", GX[0], GX[1], GZ[0], GZ[1], 0.016);
  {
    let gate = 37.5, side = 43.1;
    (wavy(GX[0], GZ[0], gate - 2.3, GZ[0]), wavy(gate + 2.3, GZ[0], GX[1], GZ[0]), wavy(GX[0], GZ[0], GX[0], GZ[1]), wavy(GX[0], GZ[1], GX[1], GZ[1]), wavy(GX[1], GZ[0], GX[1], side - 1.6), wavy(GX[1], side + 1.6, GX[1], GZ[1]), moon(GX[1], side, W));
    [[25, 0], [28, 1], [31, 2], [33.6, 0], [41.6, 1], [44.6, 2]].forEach(([x, k]) => lattice(x, GZ[0], 0, k));
    [[30, 0], [33, 1], [36.5, 2], [39.5, 0], [44, 1], [47, 2]].forEach(([z, k]) => lattice(GX[0], z, W, k));
    [[29.5, 1], [32.5, 2], [36, 0], [39, 1], [47, 0]].forEach(([z, k]) => lattice(GX[1], z, W, k));
    [[26, 1], [29, 2], [32.2, 0], [36.4, 1], [39, 2]].forEach(([x, k]) => lattice(x, GZ[1], 0, k));
    // ---- the gate of grey carved brick
    let z = GZ[0];
    for (let s of [-1, 1]) (cube("#92948E", 1.38, 4.3, 0.7, gate + s * 1.6, 2.15, z), shut(gate + s * 1.6 - 0.69, gate + s * 1.6 + 0.69, z - 0.38, z + 0.38, 4.6, 0.1));
    (cube("#92948E", 1.9, 2, 0.7, gate, 3.3, z), solid(gate - 1, gate + 1, z - 0.38, z + 0.38, 2.35, 4.6), open(gate - 0.72, gate + 0.72, z - 1.4, z + 1.4));
    for (let r of [0, PI]) add(i.plane("yv_gate", 4.6, 4.4, { fit: 1 }), mat("yv_gate", { cut: 1 }), gate, 2.2, z + (r ? -0.37 : 0.37), r, { nc: 1 });
    (swept(gate, z, 5.8, 2, 4.42, 0.8, 0.85, 4.6), solid(gate - 2.8, gate + 2.8, z - 0.9, z + 0.9, 4.4, 5.3));
    for (let s of [-1, 1]) (cube("#9A968A", 0.8, 0.5, 0.8, gate + s * 3.1, 0.25, z - 1), add(mn(0.34, 0.34, 0.24, 12), flat("#B4B0A4"), gate + s * 3.1, 0.84, z - 1, 0, { rx: W }), post(gate + s * 3.1, z - 1, 0.6), lantern(gate + s * 2.5, 3.1, z - 0.75, 0.28));
  }

  // ---- what stands in front of the gate inside: the tall Jade Rock, pale and full of holes
  let jade = vox((x, y, z) => { let n = sin(x * 0.6 + y * 0.34) * cos(z * 0.6 - y * 0.2) + sin(y * 0.44 + z * 0.3) * 0.7, r = 6.4 + sin(y * 0.24 + 1) * 2.2 + (y < -18 ? -2 : 0); return hypot(x - sin(y * 0.16) * 2.4, z * 1.35) < r + n * 2 && ![[3, -14, 2.4], [-3, -6, 2.6], [3, 2, 2.3], [-2, 9, 2.4], [1, -22, 1.8]].some(([a, b, q]) => hypot(x - a, y - b) < q) ? (n > 0.5 ? "#F0EADA" : n > -0.3 ? "#DAD3C2" : "#BEB6A4") : 0; }, [-12, 12], [-30, 17], [-9, 9], 6, { base: 16, s: 5 }),
    // (blocks twice as big as elsewhere: there are 41 of these stones, and fine ones were a third of what the phone had to draw)
    rock = vox((a, b, c) => { let [x, y, z] = [a * 2, b * 2, c * 2], n = sin(x * 0.42 + y * 0.3) * cos(z * 0.5 - y * 0.22) + sin(y * 0.55 + z * 0.3) * 0.6, r = 9 + (y > 0 ? 3 : 0) + sin(y * 0.4) * 2.4 - max(0, -y - 8) * 0.7; return hypot(x, z * 1.3) < r + n * 2.6 && !(hypot(x - 3, y + 4) < 2.6) && !(hypot(x + 4, y - 4) < 2.2) ? (n > 0.5 ? "#D8D0BC" : n > -0.4 ? "#BEB49C" : "#9A907A") : 0; }, [-8, 8], [-11, 7], [-7, 7], 6, { base: 6, s: 12.8 });
  {
    let [x, z] = [37.5, 31];
    (add(mn(1.5, 1.6, 0.4, 12), flat("#A8A294"), x, 0.2, z), add(jade, M(), x, 0.38, z, 0.3), post(x, z, 1.75), solid(x - 0.8, x + 0.8, z - 0.6, z + 0.6, 0, 3.6));
    for (let [a, k] of [[0.6, 0], [2.2, 1], [3.9, 2], [5.2, 3]]) add(rock, M(), x + cos(a) * 1.25, 0.3, z + sin(a) * 1.15, k).scale.setScalar(0.36);
  }

  // ---- the pond, the Great Rockery behind it with a pavilion on top and a waterfall
  let POND = [25, 35, 31, 40], walkway = [31, 33, 30, 41];
  water(POND, "yu_pond", 4);
  for (let k = 0; k < 60; k++) {
    let [x0, x1, z0, z1] = POND, t = (k / 60) * 38, [x, z] = t < 10 ? [x0 + t, z0] : t < 19 ? [x1, z0 + t - 10] : t < 29 ? [x1 - t + 19, z1] : [x0, z1 - t + 29];
    if (x > walkway[0] - 0.3 && x < walkway[1] + 0.3) continue;
    (stone(k, 0.3 + rnd(k, 2, 9) * 0.26, x, 0.08, z), rnd(k, 5, 5) > 0.66 && stone(k + 2, 0.3, x, 0.5, z));
  }
  {
    let heap = [];
    for (let k = 0; k < 15; k++) heap.push([23.9 + rnd(k, 3, 1) * 2.6, 27.6 + k * 0.82, 0, 1 + rnd(k, 4, 1) * 0.5]);
    for (let k = 0; k < 9; k++) heap.push([24.3 + rnd(k, 5, 1) * 2, 28.4 + k * 0.95, 1.7, 1 + rnd(k, 6, 1) * 0.3]);
    for (let k = 0; k < 5; k++) heap.push([24.6 + rnd(k, 7, 1) * 1.2, 30.4 + k * 1.2, 3.1, 0.9]);
    for (let k = 0; k < 5; k++) heap.push([27.2 + k * 1.05, 28.3 + rnd(k, 8, 1) * 1, 0, 0.75 + rnd(k, 9, 1) * 0.35]);
    heap.forEach(([x, z, y, s], k) => add(rock, M(), x, y - 0.1, z, k * 1.3).scale.setScalar(s));
    (shut(22.9, 27, 27, 39.6, 3.4, 0.35), shut(27, 31.3, 27.4, 29.4, 2, 0.3), solid(23.6, 26.4, 29.4, 36.4, 3.4, 5));
    // the waterfall
    (rep("yv_lake", 1, 3.3, 1.4, 2.4, 27.5, 1.7, 34.6, W, G), cube("#E8F4F0", 0.3, 0.1, 1.3, 27.7, 0.12, 34.6, 0, { nc: 1, glow: 1 }));
    for (let k = 0; k < 6; k++) cube("#F4FAF8", 0.05, 2.9 - k * 0.2, 0.07, 27.55, 1.6, 34.15 + k * 0.18, 0, { nc: 1, glow: 1 });
    // the little pavilion up there
    let [x, z, y] = [25.1, 32.6, 4.5];
    (cube("#A8A294", 2.5, 0.3, 2.5, x, y, z), swept(x, z, 3.5, 3.5, y + 2.35, 1.3, 0.95, 0.2), add(new THREE.SphereGeometry(0.16, 8, 6), flat("#E8B23A", G), x, y + 3.85, z));
    for (let a of [-1, 1]) for (let b of [-1, 1]) (add(mn(0.09, 0.09, 2.3, 7), flat(RED), x + a * 0.98, y + 1.2, z + b * 0.98), cube(RED, a * b > 0 ? 1.9 : 0.06, 0.08, a * b > 0 ? 0.06 : 1.9, x + (a * b > 0 ? 0 : a * 0.98), y + 0.6, z + (a * b > 0 ? b * 0.98 : 0)));
    lantern(x, y + 2, z, 0.2);
    // pines that grow out of the stones
    for (let [a, b, h, c] of [[23.8, 36.6, 2.2, 0], [26.2, 29.2, 2.6, 1], [24, 29.6, 3, 2]]) {
      rod([a, h - 0.4, b], [a + 0.4, h + 1.5, b + 0.2], 0.13, 0.07, "#5A4634");
      for (let k = 0; k < 4; k++) add(mn(0.3, 1.05 - k * 0.18, 0.28, 9), flat(["#3E6E3E", "#4E7E46", "#5E8E4E"][(k + c) % 3]), a + 0.25 + (k & 1 ? 0.35 : -0.3), h + 0.7 + k * 0.4, b + (k & 2 ? 0.25 : -0.2));
    }
  }
  // ---- the covered walk on its stone piers across the pond
  {
    let [x0, x1, z0, z1] = walkway, x = (x0 + x1) / 2, m = (z0 + z1) / 2, l = z1 - z0;
    (cube("#A8A294", 2.3, 0.14, l, x, 0.04, m, 0, { nc: 1 }), open(x - 0.75, x + 0.75, z0 - 1, z1 + 0.8));
    for (let s of [-1, 1]) {
      for (let k = 0; k <= 6; k++) { let z = z0 + 0.1 + (k * (l - 0.2)) / 6; (add(mn(0.09, 0.09, 2.6, 8), flat("#7E2A22"), x + s * 1.02, 1.3, z), cube("#C8C2B4", 0.24, 0.72, 0.24, x + s * 1.02, 0.36, z), post(x + s * 1.02, z, 0.16)); }
      (rep("yu_rail", l, 0.6, 2, 1, x + s * 1.02, 0.42, m, W, { ...G, ...CUT }), cube("#8E2A22", 0.16, 0.08, l, x + s * 1.02, 0.76, m), rep("bz_fret", l, 0.42, 2.7, 1, x + s * 1.02, 2.4, m, W, CUT));
      block(x + s * 1.06 - 0.12, x + s * 1.06 + 0.12, z0 + 0.5, z1 - 0.5);
    }
    (swept(x, m, l + 0.4, 3.1, 2.62, 0.95, 0.5, l - 1, W), solid(x - 1.5, x + 1.5, z0, z1, 2.5, 3.8));
    for (let k of [1, 3, 5]) (lantern(x, 2.2, z0 + (k * l) / 6, 0.2), light(x, 2.1, z0 + (k * l) / 6, 3.4, [1, 0.5, 0.3], 0.5));
  }
  // big stepping stones, and a stone bridge in steps at the front of the pond
  for (let k = 0; k < 5; k++) cube("#B8B0A0", 0.75, 0.16, 0.62, 33.1 + 0.42 + k * 0.01, 0.1, 32.6 + k * 1.5, k * 0.3, { nc: 1 });
  (open(23.3, 31.2, 40.35, 41.9), open(35.4, 40.9, 26.7, 40), open(29.5, 41, 26.7, 30.6), open(40.6, 47.3, 26.7, 28.8), open(33, 35.6, 40.3, 41), open(23.3, 34, 40.3, 41.9));

  // ---- the Hall of the Three Ears of Corn: dark red, a terrace with a balustrade in front
  {
    let x = 44.3, z = 34.2, w = 9, d = 5.6, f = x - d / 2;
    (cube("#6E2018", d, 4.1, w, x, 2.05, z), shut(f, x + d / 2, z - w / 2, z + w / 2, 7), cube("#B8B2A4", d + 0.5, 0.34, w + 0.5, x, 0.17, z));
    on(f, z, -W, () => {
      for (let k = -1; k <= 1; k++) pic("yv_front", 2.9, 3.5, k * 3, 1.95, 0.05);
      for (let k = -1.5; k <= 1.5; k++) column(k * 3, 1.1, 4, "#7E241C", 0.17);
      (cube("#2E5A4C", w + 0.2, 0.36, 0.2, 0, 3.75, 1.1), rep("bz_fret", w, 0.5, 2.7, 1, 0, 3.35, 1.12, 0, CUT), cube("#1E100E", 2.3, 0.78, 0.08, 0, 4.35, 0.5, 0, { rx: 0.15 }), pic("yv_sui", 2.16, 0.66, 0, 4.35, 0.56));
      for (let k of [-3, 0, 3]) lantern(k, 3, 0.7, 0.3);
    });
    for (let k = -1.5; k <= 1.5; k++) post(f - 1.1, z + k * 3, 0.3);
    for (let s of [-1, 1]) rep("bz_win", d - 0.6, 2.2, 2.5, 1, x, 2.3, z + s * (w / 2 + 0.02), s > 0 ? 0 : PI, G);
    // two roofs on top of each other, white ridges
    (swept(x - 0.4, z, w + 2.4, d + 3.2, 4.1, 1.2, 1, w - 2, W, PALE), cube("#6E2018", d - 1.4, 1.5, w - 2, x, 5.6, z), swept(x, z, w + 0.6, d + 1, 6.2, 1.9, 1.3, w - 3.4, W, PALE), solid(f - 1.6, x + d / 2 + 1, z - w / 2 - 1.1, z + w / 2 + 1.1, 4, 8));
    (cube("#D6D4CE", 0.2, 0.5, w - 3.6, x, 8.35, z));
    for (let s of [-1, 1]) for (let k = 0; k < 5; k++) cube("#C8C6C0", 0.2, 0.26, 0.34 - k * 0.05, x, 8.4 + k * 0.22, z + s * ((w - 3.4) / 2 + sin(k * 0.9) * 0.2));
    light(f - 1.2, 2.4, z, 6);
  }

  // ---- two black dragons over the wall that closes off the Inner Garden, the burning pearl between them
  {
    let z = 40.7;
    (moon(36.4, z, 0), wavy(38, z, GX[1], z), wavy(34.3, z, 34.8, z), wavy(34.3, z, 34.3, GZ[1]));
    for (let [x, r] of [[43.9, 0], [40.1, PI]]) on(x, z, r, () => dragonHead());
    (add(new THREE.SphereGeometry(0.3, 12, 9), flat("#FFD27A", G), 42, 4, z, 0, { nc: 1 }), cube("#3C4048", 0.3, 0.6, 0.3, 42, 3.45, z), light(42, 4, z, 4));
    for (let k = 0; k < 7; k++) { let a = (k / 7) * 2 * PI; cube(k & 1 ? "#FF7A2E" : "#FFB04A", 0.12, 0.34, 0.1, 42 + sin(a) * 0.4, 4 + cos(a) * 0.4, z, 0, { nc: 1, glow: 1 }).rotation.z = -a; }
    solid(38, 46, z - 0.4, z + 0.4, 2.5, 4.4);
  }
  // ---- the Inner Garden: the old theatre stage under its great curled roof, benches, the ginkgo tree in gold
  {
    let x = 43.4, z = 46.9, w = 5, d = 3.6;
    (cube("#A8A294", w, 1, d, x, 0.5, z), cube("#7E5A3A", w - 0.1, 0.08, d - 0.1, x, 1.03, z), shut(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 1.05, 0.25));
    on(x, z - d / 2, PI, () => { (pic("yv_carved", 1.5, 0.8, -1.5, 0.5, 0.02, 0, {}), pic("yv_carved", 1.5, 0.8, 0, 0.5, 0.02, 0, {}), pic("yv_carved", 1.5, 0.8, 1.5, 0.5, 0.02, 0, {}), cube("#1E100E", 2.1, 0.7, 0.08, 0, 4.25, 0.1), pic("yv_tai", 2, 0.6, 0, 4.25, 0.16), cube("#E0AE3A", w, 0.16, 0.14, 0, 3.8, 0), rep("bz_fret", w - 0.4, 0.5, 2.7, 1, 0, 3.5, 0, 0, CUT)); for (let k of [-1.7, 1.7]) lantern(k, 3.1, 0.3, 0.3); });
    for (let a of [-1, 1]) for (let b of [-1, 1]) (add(mn(0.15, 0.15, 2.9, 8), flat("#B8322A"), x + a * (w / 2 - 0.25), 2.5, z + b * (d / 2 - 0.25)), cube("#E0AE3A", 0.36, 0.2, 0.36, x + a * (w / 2 - 0.25), 3.8, z + b * (d / 2 - 0.25)));
    (rep("yv_front", w - 0.8, 2.6, 2, 1, x, 2.4, z + d / 2 - 0.3, PI, G), cube("#C8281E", w - 1, 0.03, d - 1, x, 1.09, z, 0, { nc: 1 }), cube("#D8A23A", w - 0.4, 0.1, d - 0.4, x, 3.9, z, 0, { glow: 1 }));
    (swept(x, z, w + 2.2, d + 2, 3.95, 2.1, 1.7, 2.2), solid(x - w / 2 - 0.8, x + w / 2 + 0.8, z - d / 2 - 0.8, z + d / 2 + 0.8, 3.8, 6.4), cube("#5A4634", 2.3, 0.4, 0.2, x, 6.25, z), light(x, 3, z - 0.6, 5));
    for (let s of [-1.4, 1.4]) bench(x + s, 43.9, PI);
    open(34.7, 47.3, 41.2, 44.75); open(34.7, 40.6, 41.2, 48.7);
    (bigTree(36.6, 46.6), add(mn(1.2, 1.3, 0.5, 12), flat("#A8A294"), 36.6, 0.25, 46.6), post(36.6, 46.6, 1.35));
    for (let k = 0; k < 40; k++) cube(["#F0C23A", "#E8A82E", "#F6D86A"][k % 3], 0.11, 0.012, 0.11, 36.6 + (rnd(k, 1, 3) - 0.5) * 4, 0.03 + k * 1e-4, 46 + (rnd(k, 2, 3) - 0.5) * 5, k, { nc: 1 });
  }
  // ---- the red two-storey house with its eight-sided tower and the crane on top
  {
    let x = 27.3, z = 46, w = 5.8, d = 4.4;
    (cube("#9E2A22", w, 6.4, d, x, 3.2, z), shut(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 9), cube("#B8B2A4", w + 0.3, 0.3, d + 0.3, x, 0.15, z));
    for (let [r, a, b, l] of [[PI, 0, -d / 2, w], [0, 0, d / 2, w], [W, w / 2, 0, d], [-W, -w / 2, 0, d]]) (rep("yv_front", l, 2.9, 2.4, 1, x + a * 1.01, 1.6, z + b * 1.01, r, G), pic("yu_win", l - 0.4, 1.6, x + a * 1.01, 4.9, z + b * 1.01, r), rep("yu_rail", l + 0.5, 0.62, 2, 1, x + a * 1.16, 3.85, z + b * 1.16, r, { ...G, ...CUT }), cube("#7E1E1A", a ? 0.12 : l + 0.6, 0.1, a ? l + 0.6 : 0.12, x + a * 1.16, 4.2, z + b * 1.16));
    (cube("#EDE6D6", w + 0.8, 0.14, d + 0.8, x, 3.5, z), swept(x, z, w + 1.9, d + 1.9, 2.95, 0.7, 0.8, w - 1, 0, PALE), swept(x, z, w + 1.9, d + 2, 6.3, 1.8, 1.4, w - 2.4, 0, PALE), solid(x - w / 2 - 0.8, x + w / 2 + 0.8, z - d / 2 - 0.8, z + d / 2 + 0.8, 2.9, 8.2));
    for (let s of [-1, 0, 1]) lantern(x + s * 2.2, 2.45, z - d / 2 - 0.55, 0.25);
    let tx = 32, tz = 46.4;
    (add(mn(1.35, 1.35, 8, 8), flat("#9E2A22"), tx, 4, tz, PI / 8), shut(tx - 1.2, tx + 1.2, tz - 1.2, tz + 1.2, 9));
    for (let k = 0; k < 8; k++) { let a = (k * PI) / 4; for (let y of [1.6, 4.7, 7]) pic("yu_win", 0.94, y > 2 ? 1.3 : 2, tx + sin(a) * 1.27, y, tz + cos(a) * 1.27, a); }
    for (let [y, r, h] of [[3.1, 2.1, 0.7], [5.9, 2, 0.7], [8, 2.2, 1.9]]) (add(mn(r * 0.45, r, h, 8), flat("#3C4048"), tx, y + h / 2, tz, PI / 8), add(mn(r * 1.02, r * 1.02, 0.12, 8), flat("#C8C6C0"), tx, y, tz, PI / 8), [0, 1, 2, 3, 4, 5, 6, 7].forEach((k) => { let a = (k * PI) / 4 + PI / 8; cube("#E4E2DC", 0.14, 0.44, 0.14, tx + sin(a) * r, y + 0.2, tz + cos(a) * r, a, { rx: 0.5 }); }));
    let Y = 9.9;
    (add(mn(0.3, 0.9, 0.5, 8), flat("#3C4048"), tx, Y + 0.2, tz), rod([tx, Y + 0.4, tz], [tx, Y + 1, tz + 0.05], 0.03, 0.03, "#B4B2AC"), rod([tx, Y + 1.05, tz - 0.4], [tx, Y + 1.15, tz + 0.2], 0.05, 0.19, "#F0EEE8"), rod([tx, Y + 1.15, tz + 0.18], [tx, Y + 1.7, tz + 0.36], 0.07, 0.04, "#F0EEE8"), rod([tx, Y + 1.7, tz + 0.34], [tx, Y + 1.66, tz + 0.72], 0.05, 0.015, "#8E8A84"), cube("#C8322A", 0.08, 0.06, 0.1, tx, Y + 1.78, tz + 0.36));
  }
  (open(30.3, 34, 41, 44.9), open(23.3, 34, 41, 43.4));
  // ---- trees and flowers: pink plum, maples, pots
  (plum(35.9, 36.6, 0.95, 2), plum(33.3, 43.4, 0.8, 5), plum(46.2, 28, 0.8, 8), smallTree(40.2, 27.9, 2), smallTree(23.9, 42.4, 1), bench(39.8, 38.6, -W), bench(35.9, 33.8, W));
  for (let [x, z] of [[39.2, 29.6], [39.2, 39.4], [34.8, 27.4], [30.6, 42.6], [39.3, 47.6], [35.3, 42]]) (flowers(x, z, [["#E86A8A", "#F6C8D8"], ["#F6C21E", "#F4F0EC"], ["#C8323A", "#F6A03A"]][floor(x + z) % 3]), post(x, z, 0.4));
  for (let [x, z, k] of [[24.2, 48, 0.9], [46.6, 41.9, 0.7], [40.4, 48.3, 0.8]]) (add(rock, M(), x, -0.05, z, x).scale.setScalar(k), post(x, z, 0.9 * k));
}

// ================================ the big square of the bazaar
function yuSquare(i, tools, sh, my, [X, Z], placed) {
  let { on, ground, solid, block, post, open } = tools,
    { add, mat, flat } = i,
    { mn, swept, lantern, hall } = sh,
    { cube, bench, smallTree } = my,
    { PI, sin, cos, abs, max, min, round } = Math,
    { W, G, CUT, pic, rep, rod, light, shut, column, flowerLamp } = yuTools(i, tools, sh, my),
    RED = "#7A2620", DARK = "#4E1C1A", WHITE = "#EFEAE0",
    // house: like the ones in the dumpling street. s: 1 looks down the map, -1 up
    house = (s, f, a, c, depth, floors, o) => {
      let r = hall(s, Z + f, X + a, X + c, depth, floors, o), [z0, z1] = s > 0 ? [f - depth, f - 0.86] : [f + 0.86, f + depth]; // the shop windows stand back under the balcony
      block(X + a - 0.3, X + c + 0.3, Z + z0 - 0.3, Z + z1 + 0.3);
      light(X + (a + c) / 2, 1.8, Z + f + s * 1.4, 6);
      return r[2];
    };
  // around the square: the long house of the food hall, the tower house, and one more
  house(1, 6.2, 0.9, 19.6, 5.4, 3, { full: 1 });
  let H = house(1, 6.8, 20.6, 30.4, 6, 3, { sign: "yv_lou", full: 1 });
  house(1, 6.2, 31.4, 39.1, 5.4, 2, { sign: "yv_gold" });
  // below it: two rows back to back, with the covered lane and the food street between them
  for (let [a, c, n, o, m] of [[0.9, 11.2, 2, { sign: "yv_herb" }, 2], [15.8, 26.2, 3, { sign: "yv_moon", full: 1 }, 2], [32.8, 39.1, 2, {}, 2]]) (house(-1, 20, a, c, 5.8, n, o), house(1, 31.4, a, c, 5.6, m, {}));
  placed(X, Z, () => {
    (ground("ja_stone", 0, 40, 0, 32, 0.016), ground("court", 0.9, 39.1, 8, 19, 0.02), open(-0.05, 40.05, -0.05, 32.05));
    // ---- the tower on the middle house: two more floors, each with its own roof
    {
      let x = 25.5, z = 3.8, y = H + 1.3;
      for (let [w, d, h] of [[7, 5, 2.9], [5, 3.9, 2.7]]) {
        (cube(RED, w, h, d, x, y + h / 2, z), cube(WHITE, w + 0.1, 0.16, d + 0.1, x, y + 0.5, z));
        for (let [r, a, b, l] of [[0, 0, d / 2, w], [PI, 0, -d / 2, w], [W, w / 2, 0, d], [-W, -w / 2, 0, d]]) (rep("bz_win", l - 0.2, h - 0.7, 2.4, 1, x + a * 1.01, y + h / 2 + 0.2, z + b * 1.01, r, G), rep("bz_rail", l + 0.5, 0.6, 2.6, 1, x + a * 1.1, y + 0.7, z + b * 1.1, r, G), [-0.4, 0, 0.4].forEach((q) => lantern(x + a * 1.22 + (b ? q * l : 0), y + h - 0.7, z + b * 1.22 + (a ? q * l : 0), 0.24)));
        (solid(x - w / 2 - 0.8, x + w / 2 + 0.8, z - d / 2 - 0.8, z + d / 2 + 0.8, y - 1, y + h + 2), (y += h), swept(x, z, w + 2, d + 2, y, 1.5, 1.35, w - 2.2), (y += 1.05));
      }
      for (let [q, r] of [[0.6, 0.36], [1.1, 0.24], [1.5, 0.12]]) add(new THREE.SphereGeometry(r, 10, 8), flat("#E8B23A", G), x, y + q, z);
      (cube("#3A1410", 3, 1, 0.14, x, H - 0.55, 7.35), pic("yv_lou", 2.9, 0.9, x, H - 0.55, 7.43));
    }
    // ---- the neon line over the long house
    (cube("#1E0A0C", 7.6, 1.7, 0.16, 10.2, 10.3, 6.9), pic("yv_neon", 7.4, 1.56, 10.2, 10.3, 7), light(10.2, 9.6, 8, 9, [1, 0.4, 0.26], 0.6));
    for (let s of [-3.4, 3.4]) cube("#2A1A16", 0.12, 1.4, 0.12, 10.2 + s, 9.2, 6.7);
    // ---- white gable walls to the streets: the big word of the chemist, eight-sided windows
    for (let [a, z0, z1, h] of [[0.9, 20.1, 31.3, 8.7]]) (cube(WHITE, 0.16, h, z1 - z0, a - 0.06, h / 2, (z0 + z1) / 2), pic("yv_yao", 4.4, 2.86, a - 0.16, 5.6, 23.3, -W, {}), pic("yv_oct", 2, 2, a - 0.16, 5.6, 28.6, -W), cube("#4A4E54", 0.2, 0.5, z1 - z0, a - 0.07, 0.25, (z0 + z1) / 2));
    (cube(WHITE, 0.16, 11.4, 5.2, 0.84, 5.7, 3.5), pic("yv_oct", 1.9, 1.9, 0.74, 4.6, 2.3, -W), pic("yv_oct", 1.9, 1.9, 0.74, 4.6, 4.9, -W), pic("yv_oct", 1.9, 1.9, 0.74, 8, 3.6, -W));
    (cube(WHITE, 0.16, 8.6, 5.2, 39.16, 4.3, 3.5), pic("yv_oct", 1.9, 1.9, 39.26, 4.6, 2.3, W), pic("yv_oct", 1.9, 1.9, 39.26, 4.6, 4.9, W));
    (cube(WHITE, 0.16, 8.6, 11.2, 39.16, 4.3, 25.7), pic("yv_oct", 2, 2, 39.26, 5.4, 22.6, W), pic("yv_oct", 2, 2, 39.26, 5.4, 25.8, W), pic("yv_oct", 2, 2, 39.26, 5.4, 29, W));

    // ---- the covered lane: a house stands over it, lanterns below
    {
      let x = 13.5, w = 4.6;
      (cube(WHITE, w, 2.9, 5, x, 5.1, 23.6), cube(DARK, w, 0.26, 5.1, x, 3.6, 23.6), solid(x - w / 2, x + w / 2, 21, 26.2, 3.45, 8.6), swept(x, 23.6, 6.4, 5, 6.55, 1.5, 1.1, 2.4, W));
      for (let s of [-1, 1]) on(x, 23.6 + s * 2.52, s > 0 ? 0 : PI, () => { (rep("bz_win", w - 0.3, 1.9, 2.1, 1, 0, 5.2, 0.02, 0, G), rep("bz_rail", w, 0.66, 2.3, 1, 0, 4.1, 0.12, 0, G), cube("#8A3A2A", w, 0.09, 0.14, 0, 4.46, 0.14)); for (let q of [-1.3, 0, 1.3]) lantern(q, 3.15, 0.3, 0.28); });
      for (let z = 21.4; z < 31; z += 1.9) for (let s of [-1, 1]) (pic("yv_tea", 0.5, 0.74, x + s * 1.95, 2.5, z, 0), pic("yv_tea", 0.5, 0.74, x + s * 1.95, 2.5, z, PI));
      for (let z of [27.5, 29.8]) (rod([x - 2.3, 4.2, z], [x + 2.3, 4.2, z], 0.015, 0.015, "#3A2A24"), [-1.3, 0, 1.3].forEach((q) => lantern(x + q, 3.85, z, 0.24)));
      (light(x, 3, 23.6, 5), light(x, 3, 28.6, 5));
    }
    // ---- the food street with its arch at both ends, and stalls on both sides
    {
      let x = 29.5;
      for (let z of [20.3, 31.2]) {
        for (let s of [-1, 1]) (cube("#B8241C", 0.44, 4.4, 0.44, x + s * 2.95, 2.2, z), cube("#FFD24A", 0.5, 0.16, 0.5, x + s * 2.95, 4.45, z, 0, { glow: 1 }), post(x + s * 2.95, z, 0.4));
        (cube("#8E1A14", 6.1, 1.5, 0.3, x, 4.7, z), solid(x - 3.1, x + 3.1, z - 0.3, z + 0.3, 3.9, 5.5));
        for (let r of [0, PI]) pic("yv_food", 5.9, 1.42, x, 4.7, z + (r ? -0.17 : 0.17), r);
        for (let k = 0; k <= 12; k++) cube(k & 1 ? "#FFE9A8" : "#FF8A3A", 0.14, 0.14, 0.14, x - 3 + k * 0.5, 5.55, z, 0, { glow: 1, nc: 1 });
      }
      let FOOD = [["#E8402E", "#FFF0D0", "yv_tea"], ["#2E8A6A", "#F6E8C8", "yv_xiang"], ["#E0A42A", "#FFF6E0", "yv_tea"], ["#3A6EA8", "#FFF0D0", "yv_xiang"]];
      for (let k = 0; k < 8; k++) {
        let s = k & 1 ? 1 : -1, z = 22.3 + (k >> 1) * 2.25, [c, c2, p] = FOOD[(k * 3) % 4], X1 = x + s * 2.55;
        on(X1, z, -s * W, () => {
          (cube("#6A3A22", 1.9, 0.9, 0.8, 0, 0.45, 0), cube("#E8DCC4", 2, 0.06, 0.9, 0, 0.93, 0));
          for (let q = 0; q < 5; q++) (cube(q & 1 ? c : c2, 0.42, 0.05, 1.15, -0.84 + q * 0.42, 2.32, 0.22, 0, { rx: 0.25, glow: 1 }));
          for (let q of [-0.95, 0.95]) cube("#3A2A24", 0.06, 2.3, 0.06, q, 1.15, 0.36);
          // steamers with buns, skewers, bowls
          if (k % 3 === 0) for (let q of [-0.5, 0.1, 0.65]) { for (let e = 0; e < 3; e++) add(mn(0.24, 0.24, 0.13, 10), flat(e & 1 ? "#C89C5C" : "#D8B070"), q, 1.03 + e * 0.14, 0); add(new THREE.SphereGeometry(0.13, 7, 5), flat("#FFF8EA"), q, 1.44, 0); }
          else if (k % 3 === 1) for (let q = 0; q < 9; q++) (cube("#C8A070", 0.03, 0.5, 0.03, -0.75 + q * 0.18, 1.2, 0.05), cube(["#C8402E", "#A85A2E", "#E8A03A"][q % 3], 0.1, 0.3, 0.1, -0.75 + q * 0.18, 1.3, 0.05));
          else for (let q = 0; q < 6; q++) (add(mn(0.16, 0.1, 0.14, 9), flat("#F0EDE4"), -0.7 + (q % 3) * 0.6, 1.03, q > 2 ? 0.2 : -0.15), add(mn(0.13, 0.13, 0.03, 9), flat(["#E8803A", "#5E9A4A", "#C8402E"][q % 3]), -0.7 + (q % 3) * 0.6, 1.1, q > 2 ? 0.2 : -0.15));
          pic(p, 0.4, 0.58, 0.6, 1.95, 0.5);
        });
        (shut(min(X1 - 0.45, X1 + 0.45), max(X1 - 0.45, X1 + 0.45), z - 0.95, z + 0.95, 1, 0.22), light(X1 - s * 0.8, 1.7, z, 2.8, [1, 0.72, 0.4], 0.55));
      }
      for (let z = 22; z < 31; z += 2.2) { rod([x - 3.2, 4, z], [x + 3.2, 4, z], 0.015, 0.015, "#3A2A24"); for (let q of [-2, -0.7, 0.7, 2]) lantern(x + q, 3.66, z, 0.22); }
    }
    // ---- the square: a small green with red ribbons above it, stalls, flower lamps, a market cart
    {
      let x = 11.4, z = 13.2;
      (ground("su_grass", x - 4.2, x + 4.2, z - 2.5, z + 2.5, 0.03), cube("#B8B2A4", 8.6, 0.1, 0.16, x, 0.05, z - 2.55), cube("#B8B2A4", 8.6, 0.1, 0.16, x, 0.05, z + 2.55), cube("#B8B2A4", 0.16, 0.1, 5.2, x - 4.25, 0.05, z), cube("#B8B2A4", 0.16, 0.1, 5.2, x + 4.25, 0.05, z));
      for (let a of [-1, 1]) for (let b of [-1, 1]) (add(mn(0.07, 0.09, 4.3, 7), flat("#C8281E"), x + a * 4, 2.15, z + b * 2.3), post(x + a * 4, z + b * 2.3, 0.22));
      for (let k = 0; k < 17; k++) for (let q = 0; q < 6; q++) { let u = (q + 0.5) / 6, y = 4.2 - sin(u * PI) * 0.75; cube(k & 1 ? "#E8302A" : "#C8201E", 0.3, 0.03, 0.82, x - 4 + k * 0.5, y, z - 2.3 + u * 4.6, 0, { nc: 1, glow: 1, rx: cos(u * PI) * 0.5 }); }
      for (let [a, c] of [[-2.6, "#E8402E"], [0, "#E0A42A"], [2.6, "#2E8A6A"]]) {
        (cube("#8A5A38", 1.5, 0.85, 0.9, x + a, 0.43, z), cube("#F4ECD8", 1.6, 0.06, 1, x + a, 0.88, z), shut(x + a - 0.75, x + a + 0.75, z - 0.45, z + 0.45, 0.95, 0.25));
        for (let q = 0; q < 8; q++) cube([c, "#F6D266", "#F08AB0", "#F4F0E8"][q % 4], 0.2, 0.24, 0.2, x + a - 0.55 + (q % 4) * 0.37, 1.03, z + (q > 3 ? 0.22 : -0.22), q);
      }
      for (let [a, b] of [[2.6, 9.4], [20, 9.6], [33, 9.4], [2.6, 18], [20, 17.8], [37.6, 17.6]]) flowerLamp(a, b);
      // strings of lanterns across the whole square
      for (let b of [9.6, 13.2, 16.8]) { rod([1, 6.4, b], [39, 6.4, b], 0.018, 0.018, "#3A2A24"); for (let a = 2.5; a < 39; a += 2.4) lantern(a, 6.4 - sin(((a - 1) / 38) * PI) * 0.5 - 0.35, b, 0.27); }
      // a round fountain of lotus leaves in front of the tower house
      let fx = 28.6, fz = 13.4;
      (add(mn(2.2, 2.3, 0.5, 20), flat("#C4BEB0"), fx, 0.25, fz), add(mn(2, 2, 0.04, 20), flat("#3EA0A4", G), fx, 0.5, fz, 0, { nc: 1 }), add(mn(0.3, 0.5, 0.9, 10), flat("#D8A23A"), fx, 0.9, fz), post(fx, fz, 2.55), solid(fx - 1.9, fx + 1.9, fz - 1.9, fz + 1.9, 0, 0.5), light(fx, 1, fz, 4.6, [0.4, 0.9, 1], 0.5));
      for (let k = 0; k < 12; k++) { let a = (k * PI) / 6; cube(k & 1 ? "#F6B8C8" : "#F08AA4", 0.3, 0.5, 0.1, fx + sin(a) * 0.45, 1.5, fz + cos(a) * 0.45, a, { rx: 0.5, glow: 1, nc: 1 }); }
      for (let k = 0; k < 9; k++) { let a = k * 0.7 + 0.3; add(mn(0.36, 0.36, 0.02, 9), flat("#4E9A56"), fx + sin(a) * 1.5, 0.54, fz + cos(a) * 1.5, 0, { nc: 1 }); }
      (bench(23.4, 13.3, -W), bench(33.8, 13.3, W), bench(20, 11.6, PI), bench(20, 15.6, 0));
      for (let [a, b] of [[4.6, 9.3], [36.4, 9.4], [24.4, 17.6]]) smallTree(a, b, a);
    }
  });
}

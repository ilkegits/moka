// Two places after photos from Shanghai: a cafe with a glass front on a deck over the river (straight across from the Pearl Tower),
// and a plaza on the Pudong side with a pine in a round bed, terraces and a round shopping house. Plus the Pearl Tower itself.
var RIVER = { x0: -21, x1: -5, z1: 77.4, bar: [-10.4, 69.3] }, // the cafe deck; bar: where you order
  FLAG = null,
  atRiver = () => !S.home && S.z > 66 && S.z < 78 && S.x > RIVER.x0 && S.x < RIVER.x1;
function riverside(i, tools, sh, my) {
  let { on, ground, solid, block, post, open } = tools,
    { add, plane, mat, flat, lamp } = i,
    { L: rnd, mn, W: table } = sh,
    { cube, bigTree, smallTree, bench, flowers, goods, scooter } = my,
    { PI, sin, cos, abs } = Math,
    G = { glow: 1 },
    ball = (r, c, x, y, z, o = {}) => add(new THREE.IcosahedronGeometry(r, 1), flat(c), x, y, z, 0, o),
    pic = (id, w, h, x, y, z, r = 0, g = G) => add(plane(id, w, h, { fit: 1 }), mat(id, g), x, y, z, r, { nc: 1 }),
    // a round bar from one point to another
    rod = (a, b, r, c) => {
      let d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
        m = add(mn(r, r, d.length(), 10), flat(c), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      return m;
    };

  // ================ the cafe on the river
  {
    let { x0, x1, z1 } = RIVER,
      a = -19, // the cafe itself: a to c, back wall at 66.9, glass front at 72
      c = -7,
      F = 72,
      dark = "#1E1E22";
    (ground("prom", x0, x1, 65.6, z1, 0.022), cube("#8E8A80", x1 - x0, 0.5, z1 - 66.2, (x0 + x1) / 2, -0.24, (z1 + 66.2) / 2));
    for (let x = x0 + 1; x < x1; x += 3.5) for (let z of [70, 76.4]) add(mn(0.3, 0.3, 1.6, 8), flat("#6A665E"), x, -0.9, z);
    open(x0 + 0.35, x1 - 0.35, 65, z1 - 0.4);
    // iron railing with a wooden rail on top
    let fence = (xa, za, xb, zb) => {
      let w = abs(xb - xa),
        d = abs(zb - za),
        n = Math.round((w + d) / 1.6);
      (cube("#8A5A38", w || 0.13, 0.08, d || 0.13, (xa + xb) / 2, 1.08, (za + zb) / 2), cube("#E8B84A", w || 0.16, 0.12, d || 0.16, (xa + xb) / 2, 0.08, (za + zb) / 2));
      for (let y of [0.24, 0.62, 0.92]) cube(dark, w || 0.04, 0.04, d || 0.04, (xa + xb) / 2, y, (za + zb) / 2);
      for (let k = 0; k <= n; k++) cube(dark, 0.07, 1.06, 0.07, xa + ((xb - xa) * k) / n, 0.53, za + ((zb - za) * k) / n);
      for (let k = 0; k < n * 3; k++) cube(dark, 0.03, 0.34, 0.03, xa + ((xb - xa) * (k + 0.5)) / (n * 3), 0.42, za + ((zb - za) * (k + 0.5)) / (n * 3));
      solid(Math.min(xa, xb) - 0.06, Math.max(xa, xb) + 0.06, Math.min(za, zb) - 0.06, Math.max(za, zb) + 0.06, -1, 1.12);
    };
    (fence(x0 + 0.1, 66.2, x0 + 0.1, z1 - 0.1), fence(x1 - 0.1, 66.2, x1 - 0.1, z1 - 0.1), fence(x0 + 0.1, z1 - 0.1, x1 - 0.1, z1 - 0.1));
    // floor, back wall with a way in from the promenade, wooden panels
    add(plane("woodfloor", c - a, F - 67), mat("woodfloor", { keep: 1 }), (a + c) / 2, 0.034, (F + 67) / 2, 0, { rx: -PI / 2, nc: 1 });
    (cube("#4A3A32", 6.9, 3.1, 0.3, -10.45, 1.55, 67), cube("#4A3A32", 1.4, 3.1, 0.3, -18.3, 1.55, 67), cube("#4A3A32", 3.7, 0.7, 0.3, -15.75, 2.75, 67));
    (solid(-13.9, c, 66.85, 67.15, 0, 3.1), block(-13.9, c, 66.6, 67.4), block(a, -17.6, 66.6, 67.4));
    for (let x = -13.6; x < c; x += 0.44) cube("#8A5A38", 0.3, 2.9, 0.04, x, 1.5, 67.17);
    for (let x = -13.7; x < c; x += 0.44) cube("#8A5A38", 0.3, 2.9, 0.04, x, 1.5, 66.83);
    for (let x of [-12.4, -10.4, -8.4]) (cube("#26221F", 1.5, 1.4, 0.05, x, 1.75, 66.79), cube("#F6D08A", 1.36, 1.26, 0.05, x, 1.75, 66.77, 0, { glow: 1, nc: 1 }), cube("#26221F", 0.05, 1.3, 0.05, x, 1.75, 66.74), cube("#26221F", 1.4, 0.05, 0.05, x, 1.95, 66.74), goods("latte", x + 0.3, 1.28, 66.73, 0.9));
    // the ceiling: dark slats with bright lines and small round lights
    (cube("#26221F", c - a + 0.7, 0.42, F - 66.6 + 0.9, (a + c) / 2, 3.3, (F + 66.6) / 2 + 0.25), cube("#5E5A58", c - a + 0.72, 0.36, 0.08, (a + c) / 2, 3.3, F + 0.74));
    for (let z = 67.4; z < F + 0.4; z += 0.55) (cube("#3E3733", c - a, 0.06, 0.4, (a + c) / 2, 3.07, z, 0, { nc: 1 }), cube("#C8C2BA", c - a, 0.03, 0.05, (a + c) / 2, 3.07, z + 0.27, 0, { glow: 1, nc: 1 }));
    for (let x of [-17.4, -14.6, -11.4, -8.6]) for (let z of [68.8, 71]) add(mn(0.13, 0.13, 0.03, 10), flat("#FFF0C0", G), x, 3.03, z, 0, { nc: 1 });
    solid(a - 0.3, c + 0.3, 66.6, F + 0.7, 3.05, 3.6);
    // the glass front: thin black frames, two tall doors that stand open
    for (let x of [a, -16.4, -14.5, -11.5, -9.2, c]) (cube(dark, 0.09, 3.1, 0.12, x, 1.55, F), post(x, F, 0.24));
    (cube(dark, c - a, 0.1, 0.14, (a + c) / 2, 3.04, F), cube(dark, 4.5, 0.09, 0.12, -16.75, 0.07, F), cube(dark, 4.5, 0.09, 0.12, -9.25, 0.07, F), block(a, -14.5, F - 0.15, F + 0.15), block(-11.5, c, F - 0.15, F + 0.15));
    for (let [x, s] of [[-14.5, -1], [-11.5, 1]]) {
      for (let q of [0.05, 1.35]) cube(dark, 0.06, 2.7, 0.06, x, 1.37, F + q);
      for (let y of [0.05, 2.7]) cube(dark, 0.06, 0.07, 1.35, x, y, F + 0.7);
      for (let q of [-1, 1]) (cube("#B8BCC4", 0.05, 1.3, 0.05, x + q * 0.09, 1.25, F + 1.12), cube("#B8BCC4", 0.12, 0.05, 0.05, x + q * 0.05, 1.7, F + 1.12), cube("#B8BCC4", 0.12, 0.05, 0.05, x + q * 0.05, 0.8, F + 1.12));
      block(x - 0.12, x + 0.12, F, F + 1.42);
    }
    for (let x of [a, c]) {
      for (let z of [67.1, 69.5]) cube(dark, 0.12, 3.1, 0.09, x, 1.55, z);
      (cube("#4A3A32", 0.14, 0.8, F - 67, x, 0.4, (F + 67) / 2), block(x - 0.25, x + 0.25, 66.9, F));
    }
    // names on the roof edge: towards the river and towards the road
    (pic("sign_cafe", 4.35, 0.575, -13, 3.75, F + 0.6), cube("#2E4A3E", 4.5, 0.66, 0.1, -13, 3.75, F + 0.53), pic("sign_cafe", 4.35, 0.575, -15.75, 3.75, 66.4, PI), cube("#2E4A3E", 4.5, 0.66, 0.1, -15.75, 3.75, 66.47));
    // the bar
    let [bx, bz] = RIVER.bar;
    (cube("#2E2A28", 5, 0.84, 0.55, bx, 0.42, bz - 0.8), cube("#8A5A38", 5, 0.62, 0.04, bx, 0.44, bz - 0.51), cube("#E8D0A8", 5.1, 0.06, 0.7, bx, 0.87, bz - 0.8, 0, { glow: 1 }), block(bx - 2.75, c, 67, bz - 0.2));
    (cube("#C4CCD6", 0.7, 0.5, 0.42, bx + 1.7, 1.15, bz - 0.86), cube("#3A3E46", 0.6, 0.16, 0.2, bx + 1.7, 1.02, bz - 0.62), cube("#C4CCD6", 0.72, 0.05, 0.5, bx + 1.7, 1.42, bz - 0.8));
    for (let k = 0; k < 4; k++) goods("bread", bx - 1.9 + k * 0.32, 1.02, bz - 0.72, 0.9);
    for (let k = 0; k < 3; k++) goods("cake", bx - 0.75 + k * 0.3, 1.02, bz - 0.74, 0.9);
    {
      let t = TEXS.board_cafe.image,
        q = 1.4 / 80;
      (pic("board_cafe", t.width * q, t.height * q, bx - 1.7, 2.05, 67.26), cube("#2A1414", t.width * q + 0.06, t.height * q + 0.06, 0.04, bx - 1.7, 2.05, 67.22));
    }
    for (let x of [bx - 0.5, bx + 0.9, bx + 2.3]) lamp(x, 2.45, bz - 0.7);
    // seats inside, looking out; tables with umbrellas outside
    for (let x of [-17.7, -8.2]) {
      (add(mn(0.32, 0.32, 0.05, 12), flat("#8A5A38"), x, 0.74, 71), add(mn(0.04, 0.05, 0.72, 6), flat(dark), x, 0.37, 71), post(x, 71, 0.42));
      goods("latte", x - 0.05, 0.9, 71, 0.9);
      add(mn(0.2, 0.18, 0.45, 10), flat("#C87A34"), x + (x < -13 ? 0.62 : -0.62), 0.23, 71);
    }
    (table(-18.6, 74.6, "#1E6A58"), table(-7.3, 74.6, "#1E6A58"));
    // the white ship's mast with its lanterns, and the flag
    (add(mn(0.09, 0.11, 7, 10), flat("#EDEAE2"), -11.5, 3.5, 76.7), post(-11.5, 76.7, 0.32));
    for (let y of [3.4, 6.9]) (cube("#EDEAE2", 0.5, 0.07, 0.3, -11.5, y, 76.7), add(mn(0.13, 0.13, 0.3, 8), flat("#3A3E46"), -11.35, y + 0.2, 76.7), add(mn(0.15, 0.08, 0.1, 8), flat("#3A3E46"), -11.35, y + 0.4, 76.7));
    (add(mn(0.035, 0.045, 5.1, 8), flat("#8A7A5A"), -12.7, 2.55, 77.1), ball(0.08, "#E8B84A", -12.7, 5.14, 77.1));
    FLAG = add(new THREE.PlaneGeometry(2, 1.33, 8, 1), mat("flag", { ...G, two: 1 }), -13.7, 4.3, 77.1, PI, { nc: 1 });
    FLAG.free = 1;
    for (let [x, z] of [[-20.2, 67.4], [-20.2, 71.6], [-5.8, 67.4], [-5.8, 71.6]]) (cube("#2E2A28", 0.6, 0.6, 0.6, x, 0.3, z), ball(0.42, "#4E7A3C", x, 0.85, z), block(x - 0.4, x + 0.4, z - 0.4, z + 0.4));
  }

  // ================ the plaza
  {
    let X0 = -62.4,
      X1 = -35;
    (ground("plaza", X0, X1, 117.7, 134, 0.0215), open(-63, -34, 115.5, 135.5));
    // the round bed with the old pine
    let bed = (x, z, r, sx) => {
      let ring = (a, h, y, c, o) => add(mn(a, a, h, 28), flat(c, o), x, y, z, 0).scale.set(sx, 1, 1);
      (ring(r, 0.72, 0.36, "#26282E"), ring(r + 0.06, 0.07, 0.74, "#4A505C"), ring(r - 0.16, 0.08, 0.76, "#2E4A2E"));
      for (let k = 0; k < 40; k++) {
        let a = k * 2.4,
          q = Math.sqrt((k + 0.5) / 40) * (r - 0.42),
          m = ball(0.42 + rnd(k, 1, 3) * 0.16, ["#2E5A34", "#38683C", "#467A44"][k % 3], x + cos(a) * q * sx, 0.88 + rnd(k, 2, 1) * 0.14, z + sin(a) * q);
        m.scale.y = 0.72;
        k % 4 === 1 && cube("#D8324A", 0.13, 0.11, 0.13, x + cos(a) * q * sx, 1.24 + rnd(k, 2, 1) * 0.1, z + sin(a) * q, k);
      }
      for (let k = -1; k < 2; k++) post(x + k * r * (sx - 1), z, r + 0.28);
    };
    (bed(-55.4, 120.2, 1.9, 1.5), solid(-58.2, -52.6, 118.3, 122.1, 0, 1.4));
    let P = [[-55.6, 0.7, 120.3], [-55.2, 1.9, 120.1], [-55.9, 3, 120.4], [-55.3, 4.1, 120.2], [-55.6, 5, 120.3]];
    for (let k = 0; k < 4; k++) rod(P[k], P[k + 1], 0.17 - k * 0.03, "#5A4438");
    [[-1.6, 2.1, 0.5, 1.15], [1.4, 2.5, -0.3, 1.2], [-1.3, 3.3, -0.6, 1.05], [1.5, 3.6, 0.5, 1.1], [-0.9, 4.3, 0.4, 1], [0.8, 4.7, -0.2, 0.95], [0, 5.3, 0, 1]].forEach(([dx, y, dz, r], n) => {
      rod([-55.5, y - 0.45, 120.2], [-55.5 + dx * 0.85, y - 0.12, 120.2 + dz], 0.06, "#5A4438");
      for (let q = 0; q < 5; q++) {
        let a = q * 1.257 + n,
          m = ball(r * (q ? 0.62 : 0.78), ["#24402E", "#2E4E36", "#38603E"][(q + n) % 3], -55.5 + dx + cos(a) * r * (q ? 0.62 : 0), y + (q % 2) * 0.1, 120.2 + dz + sin(a) * r * (q ? 0.5 : 0));
        m.scale.y = 0.36;
      }
    });
    TREES.add(solid(-57.9, -53.1, 118.6, 121.9, 1.7, 5.8));
    // black pots with red flowers in a row
    for (let k = 0; k < 6; k++) {
      let x = -49.6 + k * 1.5,
        z = 119.4 + sin(k * 0.6) * 0.5;
      (add(mn(0.42, 0.42, 0.86, 14), flat("#26282E"), x, 0.43, z), post(x, z, 0.62));
      for (let q = 0; q < 7; q++) ball(0.2, q % 2 ? "#38683C" : "#2E5A34", x + cos(q * 0.9) * 0.27, 0.95 + (q % 3) * 0.05, z + sin(q * 0.9) * 0.27);
      for (let q = 0; q < 9; q++) cube(q % 4 === 3 ? "#6E4A9A" : "#D8324A", 0.13, 0.11, 0.13, x + cos(q * 2.4) * 0.3, 1.1 + (q % 3) * 0.06, z + sin(q * 2.4) * 0.3, q);
    }
    // a glass railing with a garland, open in the middle
    for (let [a, c] of [[118.6, 122.6], [127.4, 133.4]]) {
      let n = Math.round((c - a) / 1.3),
        w = (c - a) / n;
      for (let k = 0; k < n; k++) (cube("#A6CFC6", 0.05, 0.92, w - 0.08, -35.9, 0.52, a + (k + 0.5) * w, 0, G), cube("#C8E6DE", 0.055, 0.12, w - 0.3, -35.9, 0.74, a + (k + 0.5) * w, 0, G));
      cube("#C4CCD6", 0.1, 0.06, c - a, -35.9, 1.02, (a + c) / 2);
      for (let k = 0; k < (c - a) * 5; k++) ball(0.09, ["#2E5A34", "#D8324A", "#38683C", "#F4EFE2", "#2E5A34", "#D8324A"][k % 6], -35.9 + (k % 2 ? 0.05 : -0.05), 1.09, a + 0.1 + k * 0.2, { nc: 1 });
      solid(-36, -35.8, a, c, 0, 1.1);
      block(-36.25, -35.55, a - 0.1, c + 0.1);
    }
    // the round shopping house: white bands that hang over, dark glass between them
    let cx = -45.4,
      cz = 129;
    let floorAt = (r, y, h) => {
      add(mn(r, r, h, 32), flat("#2A3036"), cx, y + h / 2, cz);
      for (let k = 0; k < 32; k++) {
        let a = ((k + 0.5) / 32) * 2 * PI,
          lit = rnd(k, y, 4) > 0.55;
        (cube(lit ? "#F2D08A" : k % 3 ? "#4E6672" : "#5E7A88", ((2 * PI * r) / 32) * 0.84, h - 0.5, 0.06, cx + sin(a) * r, y + h / 2 - 0.05, cz + cos(a) * r, a, lit ? { glow: 1, nc: 1 } : { nc: 1 }));
      }
    };
    let band = (r, y, h = 0.9) => {
      (add(mn(r, r - 0.35, h, 36), flat("#E4E2DE"), cx, y, cz), add(mn(r + 0.03, r + 0.03, 0.08, 36), flat("#A8A6A4"), cx, y + 0.12, cz, 0, { nc: 1 }), add(mn(r - 0.3, r - 0.4, 0.06, 36), flat("#C89A5A", G), cx, y - h / 2 - 0.02, cz, 0, { nc: 1 }));
      for (let k = 0; k < 30; k++) {
        let a = (k / 30) * 2 * PI;
        cube("#A6CFC6", ((2 * PI * r) / 30) * 0.9, 0.5, 0.04, cx + sin(a) * (r - 0.12), y + h / 2 + 0.25, cz + cos(a) * (r - 0.12), a, G);
      }
    };
    (floorAt(4.3, 0, 3), band(5.1, 3.4), floorAt(3.9, 3.8, 2.6), band(4.7, 6.8), floorAt(3.4, 7.2, 2.3), band(4, 9.8, 0.8), floorAt(2.4, 10.2, 1.5), band(2.7, 11.8, 0.5));
    for (let k = 0; k < 7; k++) { let a = k * 0.9; ball(0.4, ["#38683C", "#467A44"][k % 2], cx + sin(a) * 4.3, 7.6, cz + cos(a) * 4.3); }
    // green parasols folded up on the first roof
    for (let a of [-1.9, -1.5, -1.1]) (add(new THREE.ConeGeometry(0.24, 1.5, 7), flat("#1E6A58"), cx + sin(a) * 4.4, 5, cz + cos(a) * 4.4));
    // two doors, and a sign in the shape of a cloud
    for (let a of [-PI / 2 - 0.35, PI - 0.5, 0]) {
      let x = cx + sin(a) * 4.36,
        z = cz + cos(a) * 4.36;
      (cube("#B0322E", 2.2, 2.7, 0.16, x, 1.35, z, a), cube("#8CD0E8", 0.86, 2.2, 0.2, x - cos(a) * 0.48, 1.12, z + sin(a) * 0.48, a, G), cube("#8CD0E8", 0.86, 2.2, 0.2, x + cos(a) * 0.48, 1.12, z - sin(a) * 0.48, a, G));
    }
    for (let a of [-PI / 2 - 0.35, 0]) {
      let x = cx + sin(a) * 5.2,
        z = cz + cos(a) * 5.2;
      for (let [d, y, r] of [[-1, 4.4, 0.55], [-0.4, 4.75, 0.7], [0.45, 4.7, 0.65], [1.05, 4.4, 0.5], [0, 4.3, 0.7]]) add(mn(r, r, 0.14, 14), flat("#F4F0EC"), x + cos(a) * d, y, z - sin(a) * d, a, { rx: 0 }).rotation.set(PI / 2, 0, -a, "YXZ");
      add(plane("sign_cloud", 1.5, 0.75, { fit: 1 }), mat("sign_cloud", { ...G, cut: 1 }), x + sin(a) * 0.1, 4.5, z + cos(a) * 0.1, a, { nc: 1 });
    }
    (post(cx, cz, 4.75), solid(cx - 4.6, cx + 4.6, cz - 4.6, cz + 4.6, 0, 12));
    // the terrace: green parasols, and green boxes on black legs around it
    for (let [x, z] of [[-59.6, 128.6], [-55.6, 128.8], [-57.6, 131.6], [-53.4, 131.8]]) table(x, z, "#1E6A58");
    for (let [x, z, w, d] of [[-59.4, 126.4, 3, 0.5], [-55.2, 126.4, 2.6, 0.5], [-61.6, 130.2, 0.5, 3]]) {
      (cube("#26282E", w, 0.42, d, x, 0.62, z), block(x - w / 2 - 0.2, x + w / 2 + 0.2, z - d / 2 - 0.2, z + d / 2 + 0.2));
      for (let a of [-1, 1]) for (let c of [-1, 1]) cube("#26282E", 0.05, 0.42, 0.05, x + a * (w / 2 - 0.05), 0.21, z + c * (d / 2 - 0.05));
      for (let k = 0; k < 9; k++) ball(0.27, ["#4E7A3C", "#5E8E44", "#6E9E4E"][k % 3], x + (w > d ? (k / 8 - 0.5) * (w - 0.3) : 0), 0.98 + (k % 2) * 0.06, z + (w > d ? 0 : (k / 8 - 0.5) * (d - 0.3)));
    }
    // slim lamps with a flat round top
    for (let [x, z] of [[-60.8, 119], [-51, 122.6], [-39, 121.4], [-38.2, 132.4]]) (add(mn(0.05, 0.08, 4.4, 8), flat("#4A505C"), x, 2.2, z), add(mn(0.55, 0.3, 0.12, 14), flat("#4A505C"), x, 4.4, z), add(mn(0.4, 0.4, 0.04, 14), flat("#FFF4D8", G), x, 4.33, z, 0, { nc: 1 }), post(x, z, 0.3));
    for (let [x, z] of [[-40, 118.8], [-37.6, 124.4]]) smallTree(x, z, x);
    (bench(-41.8, 121.8, PI), bench(-59.4, 123.6, 0));
  }

  // ================ the Oriental Pearl: three concrete columns, red balls with a net of triangles, three slanted legs
  {
    let x = -13,
      z = 124,
      grey = "#D6D2CA",
      shade = "#B2AEA8",
      red = "#C23A48",
      cyl = (a, b, h, y, c, n = 16, dx = 0, dz = 0) => add(mn(a, b, h, n), flat(c), x + dx, y, z + dz),
      pearl = (r, y) => add(new THREE.SphereGeometry(r, 36, 22), mat("pearl", G), x, y, z, 0.3);
    for (let k = 0; k < 3; k++) {
      let a = (k * 2 * PI) / 3 + PI / 2,
        c = cos(a),
        s = sin(a),
        at = (r, y) => [x + c * r, y, z + s * r];
      (cyl(0.72, 0.78, 35, 17.5, grey, 12, -c * 1.55, -s * 1.55), rod(at(2.4, 9.4), at(8.3, 0), 0.56, grey), rod(at(6.2, 3.35), at(1.6, 1), 0.3, shade));
      let b = add(new THREE.SphereGeometry(0.98, 14, 10), flat("#D4D6DA"), ...at(6.2, 3.35));
      b.scale.y = 0.86;
      cyl(1.1, 1.3, 0.5, 0.25, shade, 12, c * 8.3, s * 8.3);
    }
    (pearl(4.5, 11.8), pearl(3.5, 37), cyl(1.9, 2.5, 1.4, 33.6, shade), cyl(1.5, 1.5, 8, 5, shade, 12));
    for (let k = 0; k < 6; k++) {
      let y = 17.6 + k * 2.75;
      (cyl(1.62, 1.1, 0.62, y, shade, 14), cyl(2.15, 2.15, 0.6, y + 0.5, red, 6));
    }
    (cyl(1.35, 1.9, 1.6, 40.9, shade), cyl(0.72, 1.05, 5, 44, "#8E929C", 12), cyl(1, 0.8, 0.5, 46.4, shade));
    add(new THREE.SphereGeometry(1.25, 18, 12), mat("pearl", G), x, 47.5, z);
    (cyl(0.95, 0.9, 0.4, 48.9, shade), cyl(0.48, 0.62, 5, 51.4, "#A4A6B0", 10), cyl(0.62, 0.62, 0.3, 54, red, 10), cyl(0.26, 0.38, 5, 56.6, "#A4A6B0", 8), cyl(0.05, 0.16, 5, 61.4, "#A4A6B0", 6));
  }

  // ================ more towers behind it, as in the photos
  {
    let glass = (id, r0, r1, n, h, x, z, turn = 0, c = 3) => {
      let k = Math.round(h / c);
      for (let q = 0; q < k; q++) {
        let a = r0 + ((r1 - r0) * q) / k,
          b = r0 + ((r1 - r0) * (q + 1)) / k,
          g = new THREE.CylinderGeometry(b, a, c, n, 1, true, turn),
          uv = g.attributes.uv;
        for (let e = 0; e < uv.count; e++) uv.setX(e, uv.getX(e) * Math.max(2, Math.round((a * 6) / 4)));
        add(g, mat(id, G), x, c * (q + 0.5), z, 0, { nc: 1 });
      }
      add(mn(r1 + 0.06, r1 + 0.06, 0.5, n), flat("#7E98AA", G), x, k * c, z, turn, { nc: 1 });
      return k * c;
    };
    // seen from the river cafe, left to right: eight corners; a slab right behind; steps with a mast; a round green one
    let h = glass("tw_a", 7, 6.4, 8, 54, 8, 199, PI / 8);
    add(mn(5, 6.2, 2.4, 8), flat("#6E8696", G), 8, h + 1.2, 199, PI / 8, { nc: 1 });
    (glass("tw_c", 7.4, 6.8, 4, 48, -29, 201, PI / 4), glass("tw_b", 6.2, 6.2, 4, 27, -52, 193, PI / 4), glass("tw_b", 4.4, 4.4, 4, 36, -52, 193, PI / 4), glass("tw_c", 6, 6, 14, 30, -70, 198));
    for (let [r, y, q] of [[1.6, 38, 3], [0.4, 43, 9]]) add(mn(0.08, r, q, 4), flat("#7A8490", G), -52, y, 193, PI / 4, { nc: 1 });
    // and east of the avenue, for the view from the plaza
    (glass("tw_a", 4.6, 4.1, 8, 45, 83, 117, PI / 8), glass("tw_c", 4.6, 4.2, 4, 39, 83, 133, PI / 4));
  }
}

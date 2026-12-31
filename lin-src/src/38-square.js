// The two ends of Nanjing Road, after ilkem's photos by day.
// North, across North street: People's Square with its fountain, the museum, the clock tower house and the park, and the store with the dome on the corner.
// x 40 to 90, z -68 to -19. South: the two tall old houses on the Bund, and the four at the water in Pudong that one looks at from there.
function peoplesSquare(i, tools, sh, my) {
  let { on, ground, solid, block, post, open, TREES } = tools,
    { add, plane, mat, flat, lamp } = i,
    { L: rnd, mn, skin, ring, shape, ledge, lid } = sh,
    { cube, bigTree, smallTree, bench, pole, flowers } = my,
    { big, pic } = bigHouses(i, tools, sh, my),
    { PI, sin, cos } = Math,
    W = PI / 2,
    G = { glow: 1 },
    LAWN = "#7EA05A",
    shine = (x, z, far = 6, s = 0.7, c = [1, 0.8, 0.5]) => LAMPLIGHT.push([x, 2.2, z, far, ...c, s]),
    ball = (r, c, x, y, z) => add(new THREE.IcosahedronGeometry(r, 1), flat(c), x, y, z),
    hedge = (x0, x1, z0, z1, h = 0.9) => (cube("#3E7042", x1 - x0, h, z1 - z0, (x0 + x1) / 2, h / 2, (z0 + z1) / 2), cube("#5E9450", x1 - x0 - 0.1, 0.1, z1 - z0 - 0.1, (x0 + x1) / 2, h + 0.03, (z0 + z1) / 2), solid(x0, x1, z0, z1, 0, h), block(x0 - 0.3, x1 + 0.3, z0 - 0.3, z1 + 0.3)),
    // a lamp with a wide white shade, and a flag on it
    light = (x, z, flag) => {
      (add(mn(0.06, 0.1, 3.6, 8), flat("#26282E"), x, 1.8, z), add(mn(0.42, 0.2, 0.46, 8), flat("#FFF4D8", G), x, 3.8, z, 0, { nc: 1 }), add(mn(0.5, 0.5, 0.07, 8), flat("#26282E"), x, 4.06, z), post(x, z, 0.28), shine(x, z));
      if (flag) for (let s of [0, PI]) pic("ps_flag", 0.6, 1.44, x + 0.42, 2.7, z + (s ? -0.03 : 0.03), s);
      if (flag) cube("#26282E", 0.8, 0.05, 0.05, x + 0.36, 3.45, z);
    },
    // a bed of flowers with a low stone edge
    bed = (x0, x1, z0, z1, cols) => {
      let w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      (cube("#C8BCA6", w, 0.36, d, cx, 0.18, cz), cube("#4E7A44", w - 0.3, 0.14, d - 0.3, cx, 0.4, cz), solid(x0, x1, z0, z1, 0, 0.7), block(x0 - 0.28, x1 + 0.28, z0 - 0.28, z1 + 0.28));
      for (let a = x0 + 0.35, n = 0; a < x1 - 0.2; a += 0.34) for (let b = z0 + 0.35; b < z1 - 0.2; b += 0.34, n++) cube(cols[Math.floor((b - z0) / 0.68) % cols.length], 0.2, 0.16, 0.2, a + rnd(n, 1, 3) * 0.1, 0.54, b + rnd(n, 5, 2) * 0.1, n, { nc: 1 });
    };

  // ================ the ground
  (ground("plaza", 57, 82, -56.6, -26.8, 0.013), ground("nj_band", 67.6, 70.4, -36.6, -26.8, 0.0165));
  cube(LAWN, 17.6, 0.03, 39, 48.4, -0.006, -48.4, 0, { nc: 1 });
  cube(LAWN, 33, 0.03, 12.4, 73.4, -0.006, -62.6, 0, { nc: 1 });
  (ground("pave", 47, 50.2, -66.6, -29, 0.0145), ground("pave", 40.8, 57, -51.8, -48.6, 0.0155), ground("pave", 50.2, 57, -36.4, -33.6, 0.0155), ground("pave", 50.2, 62, -66, -63.4, 0.0155), ground("plaza", 57, 62, -63.4, -56.6, 0.013), ground("pave", 77, 82, -66, -56.6, 0.0145), ground("pave", 62, 80, -70, -68, 0.0145));
  (open(57, 81.6, -57, -26), open(41.1, 57.4, -67, -30.4), open(47, 50.2, -32, -26), open(56, 61.6, -67, -56), open(77.4, 81.7, -66.6, -56));

  // ================ the red wall ends in posts: a gate to the park, then the square lies open to the street
  for (let x of [46.7, 50.5, 57]) (cube("#B8443A", 0.8, 4.9, 1.3, x, 2.45, -30), cube("#D9A233", 1.05, 0.24, 1.55, x, 4.98, -30), cube("#C8BCA6", 1, 0.5, 1.5, x, 0.25, -30), solid(x - 0.45, x + 0.45, -30.7, -29.3, 0, 5.2), block(x - 0.72, x + 0.72, -31, -29));
  (cube("#D9A233", 4.6, 0.26, 1.2, 48.6, 4.4, -30), cube("#2E5A3E", 3.1, 0.86, 0.22, 48.6, 3.85, -30), solid(46.3, 50.9, -30.6, -29.4, 3.4, 4.6));
  for (let s of [1, -1]) pic("sign_park", 2.9, 0.78, 48.6, 3.85, -30 + s * 0.13, s > 0 ? 0 : PI);

  // ================ the square
  // the stone with its name, beds in rows, the fountain
  (cube("#7E2E26", 4.6, 1.5, 0.7, 62.4, 1, -31.4), cube("#C8BCA6", 5.2, 0.3, 1.2, 62.4, 0.15, -31.4), solid(60, 64.8, -31.8, -31, 0, 1.8), block(59.5, 65.3, -32.3, -30.5));
  for (let s of [1, -1]) pic("sign_people", 4.2, 1.2, 62.4, 1, -31.4 + s * 0.37, s > 0 ? 0 : PI);
  shine(62.4, -30.2, 4, 0.5);
  const RED = ["#D8324A", "#F6D266", "#D8324A", "#F4EFE2"], PINK = ["#E86A8A", "#F4EFE2", "#9A7AC4"];
  (bed(59.6, 64.6, -37.6, -35.6, RED), bed(73.4, 78.4, -37.6, -35.6, RED), bed(59.6, 64.6, -51.6, -49.6, PINK), bed(73.4, 78.4, -51.6, -49.6, PINK));
  {
    let x = 69, z = -43.6;
    (add(mn(4.3, 4.5, 0.5, 32), flat("#C8BCA6"), x, 0.25, z), add(mn(4, 4, 0.06, 32), flat("#6EB4D8", G), x, 0.5, z, 0, { nc: 1 }), add(mn(1.6, 1.8, 0.8, 20), flat("#D8CEBA"), x, 0.6, z), add(mn(1.4, 1.4, 0.05, 20), flat("#8ECBE6", G), x, 1.02, z, 0, { nc: 1 }), post(x, z, 4.85), solid(x - 3.4, x + 3.4, z - 3.4, z + 3.4, 0, 0.9));
    // the water: a tall jet in the middle, and bows of drops from the edge
    for (let k = 0; k < 8; k++) cube("#DCF0F8", 0.2 - k * 0.012, 0.5, 0.2 - k * 0.012, x, 1.25 + k * 0.42, z, k, G);
    for (let k = 0; k < 16; k++) for (let t = 0; t < 7; t++) { let a = (k * PI) / 8, u = t / 6, r = 3.5 - u * 1.9; cube("#DCF0F8", 0.1, 0.1, 0.1, x + sin(a) * r, 0.55 + 4.6 * u * (1.16 - u), z + cos(a) * r, a, { glow: 1, nc: 1 }); }
    shine(x, z, 9, 0.7, [0.5, 0.8, 1]);
  }
  for (let [x, z] of [[58.4, -33.6], [80, -33.6], [58.4, -43.6], [79.4, -52.6], [58.4, -54.4], [66, -54.8], [72, -54.8]]) light(x, z, 1);
  for (let [x, z, r] of [[62.1, -39.4, 0], [76, -39.4, 0], [62.1, -47.8, PI], [76, -47.8, PI]]) bench(x, z, r);
  // the way down to the metro: a glass roof over stairs
  {
    let x = 77.6, z = -31.4;
    (cube("#17141C", 2.5, 0.05, 3.2, x, 0.05, z, 0, { nc: 1 }), cube("#5A5E66", 0.16, 1.1, 3.6, x - 1.4, 0.55, z), cube("#5A5E66", 0.16, 1.1, 3.6, x + 1.4, 0.55, z), cube("#5A5E66", 2.9, 1.1, 0.16, x, 0.55, z - 1.8));
    for (let k = 0; k < 7; k++) cube(k & 1 ? "#8E9298" : "#6E727A", 2.6, 0.05, 0.22, x, 0.1, z + 1.5 - k * 0.42, 0, { nc: 1 });
    // the gate at the top of the stairs is shut: one sees why he stops
    (cube("#E8B84A", 2.7, 0.12, 0.1, x, 1.02, z + 1.55), cube("#C4CCD6", 2.7, 0.08, 0.08, x, 0.56, z + 1.55));
    for (let q of [-0.9, -0.45, 0, 0.45, 0.9]) cube("#C4CCD6", 0.07, 1, 0.07, x + q, 0.52, z + 1.55);
    for (let a of [-1.4, 1.4]) for (let b of [-1.7, 1.7]) cube("#C4CCD6", 0.12, 2.9, 0.12, x + a, 1.45, z + b);
    (cube("#A6CFD8", 3.3, 0.1, 4.2, x, 2.95, z, 0, { glow: 1 }), cube("#C8323A", 3.3, 0.56, 0.14, x, 3.26, z + 2), pic("sign_metro", 1, 0.5, x - 0.95, 3.26, z + 2.08), pic("sign_peoplew", 1.5, 0.5, x + 0.55, 3.26, z + 2.08), solid(x - 1.5, x + 1.5, z - 1.9, z + 1.9, 0, 3.5), block(x - 1.75, x + 1.75, z - 2.1, z + 1.7), shine(x, z + 2.6, 4, 0.7));
  }

  // ================ the museum: a square foot, a round house on it, four handles, like an old bronze pot
  {
    let x = 69.5, z = -62.4, c = "#D8C29A", d = "#B89E74";
    big(62, 77, -68, -57, { up: "bk_frieze", per: 3, n: 1, fh: 1.4, gh: 4.4, base: "ja_stone", bper: 3, edge: "#E6D4B0" });
    (block(61.7, 77.3, -68.3, -56.7), add(mn(5.6, 5.2, 2.6, 32), flat(c), x, 7.1, z), add(mn(6.6, 5.7, 1, 32), flat(d), x, 8.9, z), add(mn(6.7, 6.7, 0.4, 32), flat("#E6D4B0"), x, 9.6, z), add(mn(4.4, 6.2, 0.7, 32), flat("#A6C0C4", G), x, 10.1, z), solid(x - 5, x + 5, z - 4.6, z + 4.6, 5, 10.4));
    for (let k = 0; k < 4; k++) { let a = PI / 4 + k * W; add(new THREE.TorusGeometry(1.7, 0.34, 8, 16, PI), flat(d), x + sin(a) * 5.4, 9.7, z + cos(a) * 5.4, a); }
    for (let k = 0; k < 20; k++) cube(d, 0.5, 0.5, 0.12, x + sin((k * PI) / 10) * 5.5, 7, z + cos((k * PI) / 10) * 5.5, (k * PI) / 10);
    (pic("front_revolve", 3.6, 3.4, x, 1.7, -56.93), cube(d, 5, 0.3, 1.4, x, 3.6, -56.4), pic("sign_museum", 3, 0.95, x, 4.35, -56.86), cube("#5E4A38", 3.1, 1.05, 0.06, x, 4.35, -56.93), shine(x, -55, 6, 0.8));
    // two stone lions look over the square
    for (let q of [-4.6, 4.6]) (cube("#C8BCA6", 1.1, 0.8, 1.2, x + q, 0.4, -55.9), cube("#E2D8C4", 0.6, 0.8, 0.8, x + q, 1.2, -56), ball(0.42, "#E2D8C4", x + q, 1.85, -55.7), cube("#CFC4AE", 0.3, 0.18, 0.2, x + q, 1.75, -55.3), post(x + q, -55.9, 0.95), solid(x + q - 0.5, x + q + 0.5, -56.5, -55.3, 0, 2.2));
  }

  // ================ the house with the clock tower, by the park
  {
    let S = { up: "ps_stone", per: 3, fh: 3.4, gh: 4, base: "nj_stone", bper: 3, edge: "#E2DAC8" }, c = "#C2BAA8", e = "#E2DAC8", x = 83, z = -46;
    (big(82, 90, -68, -49.2, { ...S, n: 2 }), big(82, 90, -42.8, -29.6, { ...S, n: 2 }), big(84.6, 90, -49.2, -42.8, { ...S, n: 3 }));
    block(81.75, 90, -68, -29.3);
    // the tower stands a little forward: stone, a strip of brick on both sides of the windows
    let w = 5.4, y = 19.4;
    (skin(ring(shape(x - w / 2, x + w / 2, z - w / 2, z + w / 2, [0, 0, 0, 0])), 0, y, "nj_stone", 5.4, 5), solid(x - w / 2, x + w / 2, z - w / 2, z + w / 2, 0, 27), block(x - w / 2 - 0.3, x + w / 2, z - w / 2 - 0.3, z + w / 2 + 0.3));
    for (let r of [0, W, PI, -W]) on(x, z, r, () => {
      let f = w / 2;
      cube(c, w - 0.9, y - 4.6, 0.12, 0, 4.4 + (y - 4.6) / 2, f + 0.02);
      for (let q of [-1.35, 1.35]) (add(plane("ps_brick", 0.6, 9.6, { k: 1.2 }), mat("ps_brick"), q, 9.4, f + 0.11), cube(e, 0.1, 9.8, 0.1, q - 0.36, 9.4, f + 0.1), cube(e, 0.1, 9.8, 0.1, q + 0.36, 9.4, f + 0.1));
      for (let k = 0; k < 4; k++) (cube(e, 1.3, 2, 0.1, 0, 5.8 + k * 2.6, f + 0.08), cube("#4E6070", 1, 1.7, 0.1, 0, 5.8 + k * 2.6, f + 0.12), cube(e, 0.07, 1.7, 0.1, 0, 5.8 + k * 2.6, f + 0.15), cube(e, 1, 0.07, 0.1, 0, 5.9 + k * 2.6, f + 0.15));
      (pic("bd_clock", 2.7, 2.7, 0, 16.7, f + 0.2), add(new THREE.TorusGeometry(1.5, 0.16, 6, 24), flat(e), 0, 16.7, f + 0.16), cube(e, 0.7, 0.5, 0.3, 0, 14.9, f + 0.14));
    });
    (cube(e, w + 0.9, 0.4, w + 0.9, x, y, z), cube(e, w + 0.4, 0.24, w + 0.4, x, 4.3, z));
    // open under the roof, eight sides, a red flag on top
    for (let k = 0; k < 8; k++) { let a = ((k + 0.5) * PI) / 4; cube(c, 0.55, 2.6, 0.55, x + sin(a) * 2.5, y + 1.5, z + cos(a) * 2.5, a); }
    (add(mn(1.9, 1.9, 2.6, 8), flat("#4A4E58"), x, y + 1.5, z, PI / 8), add(mn(3.2, 3, 0.36, 8), flat(e), x, y + 2.95, z, PI / 8), add(mn(0.5, 3.1, 1.3, 8), flat("#6E6A64"), x, y + 3.75, z, PI / 8), add(mn(0.05, 0.07, 4, 6), flat("#E8E4DA"), x, y + 6.2, z), cube("#D8282A", 0.05, 0.9, 1.4, x, y + 7.6, z + 0.75));
    (pic("front_revolve", 2.6, 3.2, 80.22, 1.6, z, -W), cube(e, 0.7, 0.3, 3.6, 80.1, 3.5, z), shine(79, z, 6, 0.8));
  }

  // ================ the store on the corner of North street: bent glass, a white round tower with columns and a dome
  {
    let H = big(82, 89.8, -29.2, -19.2, { up: "ps_glass", per: 4, n: 4, gh: 4, base: "nj_stone", bper: 3, edge: "#EFE8DA", r: [3.4, 0, 0, 0], w: { list: ["sh_hshoe"], h: 3 } }), x = 84.6, z = -22, y = H + 0.3, c = "#EFE8DA";
    (cube("#D0342C", 0.16, 1.5, 5, 81.86, H - 1.6, -25.6), pic("sign_pstore", 4.6, 1.15, 81.74, H - 1.6, -25.6, -W));
    for (let [r, h, n] of [[2.7, 3, 12], [1.7, 2.2, 8]]) {
      (add(mn(r * 0.72, r * 0.72, h, 16), flat("#5E8A86", G), x, y + h / 2, z), add(mn(r + 0.2, r + 0.1, 0.4, 20), flat(c), x, y + 0.2, z), add(mn(r + 0.25, r + 0.1, 0.4, 20), flat(c), x, y + h, z));
      for (let k = 0; k < n; k++) add(mn(0.17, 0.2, h - 0.5, 8), flat(c), x + sin((k * 2 * PI) / n) * r * 0.94, y + h / 2, z + cos((k * 2 * PI) / n) * r * 0.94);
      y += h + 0.2;
    }
    (add(new THREE.SphereGeometry(1.7, 18, 8, 0, PI * 2, 0, W), flat("#7E8A8E"), x, y, z), add(mn(0.3, 0.4, 0.5, 8), flat(c), x, y + 1.8, z), add(mn(0.03, 0.08, 3, 6), flat("#C4CCD6"), x, y + 3.4, z), solid(x - 2.4, x + 2.4, z - 2.4, z + 2.4, H, y + 2));
    // the screen on its north half looks at the square
    (cube("#1E1A22", 5.6, 4.3, 0.2, 86.4, 10.4, -29.3), pic("sign_pscreen", 5.3, 4, 86.4, 10.4, -29.44, PI), shine(80.6, -24, 7, 0.8));
    block(81.7, 90, -29.5, -19);
  }

  // ================ the park: lawns, big trees, one red one, hedges; the tall tower looks over them
  for (let [x, z] of [[43.4, -34], [43, -43.4], [44.2, -56.6], [43.2, -64.4], [53.6, -40.6], [54, -45.4], [53.6, -59.6], [55.4, -56.6]]) bigTree(x, z);
  for (let [x, z] of [[52.4, -31.8], [46, -38.6], [45.8, -46.8], [51.6, -55.4], [78.4, -61], [78.6, -55.6]]) smallTree(x, z, x);
  {
    let x = 45.2, z = -60.6; // the red one of the photo
    (add(mn(0.12, 0.2, 2.4, 7), flat("#4E3430"), x, 1.2, z), post(x, z, 0.4), TREES.add(solid(x - 1.6, x + 1.6, z - 1.6, z + 1.6, 1.8, 5.4)));
    for (let [a, b, c, r, q] of [[0, 3, 0, 1.4, "#8E2E3A"], [0.8, 2.6, 0.5, 1, "#A83A46"], [-0.8, 2.7, -0.3, 1, "#A83A46"], [0.2, 4.2, 0, 1, "#B8505A"], [-0.3, 3.4, 0.8, 0.9, "#C0606A"]]) ball(r, q, x + a, b, z + c);
  }
  (hedge(40.4, 41, -68, -30.8, 1.4), hedge(41, 61.8, -68, -67.3, 1.4), hedge(77.2, 81.8, -68, -67, 1.4), hedge(51, 56.4, -38.2, -37.6), hedge(51.2, 56.4, -47.6, -47), hedge(41.6, 46.2, -53.6, -53), hedge(51.2, 55.6, -62.4, -61.8));
  for (let [x, z, c] of [[51.6, -33, RED], [55, -33, PINK], [46.3, -35.4, RED], [46.3, -58, PINK]]) for (let k = 0; k < 5; k++) for (let q = 0; q < 2; q++) cube(c[k % c.length], 0.2, 0.26, 0.2, x - 0.8 + k * 0.36, 0.14, z + q * 0.34, k, { nc: 1 });
  (bench(46.4, -42, W), bench(50.8, -42.6, -W), bench(46.4, -63.6, W), bench(55, -52.6, PI));
  for (let [x, z] of [[46.5, -33], [50.8, -45.8], [46.5, -55.4], [50.8, -64.4], [41.8, -47.8]]) light(x, z);
  // the city goes on behind the hedge
  (big(29, 39.6, -45.6, -31.6, { up: "bk_pale", per: 2.8, fh: 3.4, n: 4, gh: 4.4, base: "bk_pale", bper: 2.8, edge: "#E6E0CC" }), big(30, 39.6, -56, -46, { up: "ns_pink", per: 3, fh: 3, n: 5, gh: 4.4, base: "ns_pink", bper: 3, edge: "#F0E2CC" }), big(29, 39.6, -68, -56.4, { up: "ps_glass", per: 4, fh: 4, n: 7, gh: 4, base: "ps_glass", bper: 4, edge: "#C4CED6" }));
  // round stones in the grass
  for (let [x, z, r] of [[52.8, -52.9, 0.5], [44.6, -40.4, 0.45], [53.4, -57.6, 0.6]]) (ball(r, "#B4AEA2", x, r * 0.5, z), post(x, z, r + 0.2));
  // the corner where parents look for a husband or a wife for their child: open umbrellas on the ground, a paper on each
  ["#C8323A", "#3A72B4", "#E8B84A", "#5E9A7A", "#E86A8A", "#7A5A9A", "#26466A", "#D87A3A"].forEach((c, k) => {
    let x = 42.7 + (k >> 1) * 1.15 + (k > 3 ? 7 : 0), s = k & 1 ? 1 : -1, z = -50.2 + s * 1.18, f = s > 0 ? PI : 0;
    on(x, z, f, () => {
      let u = add(new THREE.ConeGeometry(0.64, 0.3, 12), flat(c), 0, 0.5, 0, 0, { rx: 0.6 });
      (u.castShadow = !0, cube("#26282E", 0.03, 0.03, 0.7, 0, 0.16, -0.24), pic("ps_note" + (k % 3), 0.4, 0.5, 0, 0.38, 0.31, 0, {}).rotation.set(-0.5, 0, 0));
    });
    post(x, z, 0.62);
  });
  pole(51.4, -48, 0, "sign_marry", 1.1);
  (pole(56.4, -32.4, 0, "sign_people", 1.35), pole(66.2, -27.2, 0, "sign_people", 1.35));

  // ================ behind it all: the tower with the folded point
  {
    let x = 48.6, z = -78, p = (r) => shape(x - r, x + r, z - r, z + r, [r * 0.55, r * 0.55, r * 0.55, r * 0.55]), y = 0;
    for (let [h, r] of [[22, 4.6], [22, 5.6]]) (skin(ring(p(r)), y, y + h, "tw_blue", 4, h / 4, G), (y += h), ledge(p(r), y, 0.4, 0.2, "#C4CED6"));
    for (let r of [0, W, PI, -W]) on(x, z, r, () => {
      // the grey folds on each side, and the four blades of the point
      (cube("#A8B4BE", 0.5, 44, 0.4, -2.5, 22, 4.8, 0, G), cube("#A8B4BE", 0.5, 44, 0.4, 2.5, 22, 4.8, 0, G));
      let g = new THREE.BufferGeometry();
      (g.setAttribute("position", new THREE.Float32BufferAttribute([-5.2, 0, 5.2, 5.2, 0, 5.2, 0, 16, 0.2], 3)), g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 2.6, 0, 1.3, 4], 2)), g.computeVertexNormals(), add(g, mat("tw_blue", G), 0, 44.2, 0, 0, { nc: 1 }));
      let b = cube("#C4CED6", 0.3, 16.6, 0.3, 0, 52.3, 2.7, 0, G);
      b.rotation.x = -0.31;
    });
  }
}

// The Bund: the custom house with its clock, high over the street, and the pale house of 1930 with the golden gate. x 30 to 56.2, z 45 to 52
function oldBanks(i, tools, sh, my) {
  let { on, solid } = tools,
    { add, plane, mat, flat, lamp } = i,
    { mn, skin, ring, shape, ledge } = sh,
    { cube } = my,
    { big, pic } = bigHouses(i, tools, sh, my),
    { PI, abs } = Math,
    W = PI / 2,
    G = { glow: 1 };
  {
    let c = "#B4AC9A", e = "#D0C8B4", x = 37.3, z = 48.4,
      H = big(30, 44.6, 45, 52, { up: "bk_stone", per: 3, fh: 3.4, n: 4, gh: 4.2, base: "bk_stone", bper: 3, edge: e, cap: 0.6 });
    // the way in: four heavy columns, a beam with the name
    for (let q of [-3.6, -1.3, 1.3, 3.6]) (add(mn(0.36, 0.42, 3.7, 12), flat(e), x + q, 1.95, 52.28), cube(e, 0.95, 0.24, 0.6, x + q, 3.85, 52.28), cube(e, 0.95, 0.2, 0.6, x + q, 0.1, 52.28));
    (cube(e, 8.6, 0.8, 0.8, x, 4.36, 52.3), pic("sign_custom", 1.7, 0.72, x, 4.36, 52.72), pic("front_revolve", 2.2, 3.2, x, 1.6, 52.09), tools.block(32.8, 41.8, 51.5, 52.95));
    for (let q of [-6.2, 6.2]) (pic("bd_arch", 2, 3.6, x + q, 1.8, 52.08, 0, {}), lamp(x + q * 0.8, 3, 52.4));
    // ribs, the frieze and a ledge with brackets
    for (let k = 0; k <= 5; k++) cube(e, 0.5, H - 4.6, 0.3, 30.25 + k * 2.82, 4.4 + (H - 4.6) / 2, 52.1);
    let b = shape(30, 44.6, 45, 52, [0, 0, 0, 0]);
    (skin(ring(b), H + 0.6, H + 1.8, "bk_frieze", 3, 1), ledge(b, H + 1.8, 0.4, 0.6, e));
    for (let k = 0; k < 20; k++) cube(e, 0.3, 0.3, 0.5, 30.3 + k * 0.737, H + 1.62, 52.3);
    // little houses on the corners of the roof, then the tower in three steps
    for (let q of [31.4, 43.2]) (cube(c, 2, 1.8, 2, q, H + 3, 50.6), cube(e, 2.4, 0.24, 2.4, q, H + 4, 50.6));
    let y = H + 2.1;
    for (let [w, h] of [[7.6, 3], [5.6, 7.4], [4.2, 2.8], [2.8, 1.8]]) {
      let q = shape(x - w / 2, x + w / 2, z - Math.min(w, 6.4) / 2, z + Math.min(w, 6.4) / 2, [0, 0, 0, 0]);
      (skin(ring(q), y, y + h, w > 7 ? "bk_stone" : "ja_stone", 3, w > 7 ? 1 : 2), ledge(q, y + h, 0.36, 0.34, e));
      if (w === 5.6) for (let r of [0, W, PI, -W]) on(x, z, r, () => {
        (pic("bd_clock", 3.7, 3.7, 0, y + 4.7, 2.9), add(new THREE.TorusGeometry(2, 0.18, 6, 28), flat(e), 0, y + 4.7, 2.86));
        for (let s of [-0.9, 0, 0.9]) cube("#465A6C", 0.5, 1.5, 0.1, s, y + 1.4, 2.84);
        for (let s of [-2.5, 2.5]) cube(e, 0.5, h, 0.3, s, y + h / 2, 2.84);
      });
      if (w === 4.2) for (let r of [0, W, PI, -W]) on(x, z, r, () => { for (let s of [-1, 0, 1]) (cube("#465A6C", 0.55, 1.7, 0.1, s, y + 1.4, 2.12), cube(e, 0.16, 2.2, 0.16, s + 0.5, y + 1.4, 2.18)); });
      y += h + 0.36;
    }
    (add(new THREE.ConeGeometry(1.7, 1.4, 4), flat("#C8A04A"), x, y + 0.7, z, PI / 4), add(mn(0.05, 0.08, 4, 6), flat("#C4CCD6"), x, y + 3, z), cube("#D8282A", 1.3, 0.8, 0.05, x + 0.68, y + 4.4, z), solid(x - 3.8, x + 3.8, 45, 52, H, y));
  }
  {
    let c = "#E0DAC4", x = 50.6, H = big(45, 56.2, 45, 52, { up: "bk_pale", per: 2.8, fh: 3.4, n: 3, gh: 4.4, base: "bk_pale", bper: 2.8, edge: "#E6E0CC", cap: 0.2 }),
      y = H + 0.2;
    // it climbs to the middle in steps
    for (let [w, h] of [[8.4, 3.4], [5.6, 3.4], [2.8, 3.4]]) (skin(ring(shape(x - w / 2, x + w / 2, 46.6, 51.9, [0, 0, 0, 0])), y, y + h, "bk_pale", 2.8, 1), ledge(shape(x - w / 2, x + w / 2, 46.6, 51.9, [0, 0, 0, 0]), y + h, 0.14, 0.1, "#EEE8D6"), (y += h + 0.14));
    solid(x - 4.2, x + 4.2, 46, 52, H, y);
    // upright ribs that end above the roof, the highest in the middle
    for (let k = -4; k <= 4; k++) { let t = H + [11.6, 8, 4.6, 1.4, 1.4][abs(k)]; (cube(c, 0.42, t - 4.6, 0.44, x + k * 1.4, 4.6 + (t - 4.6) / 2, 52.06), cube("#EEE8D6", 0.24, 0.5, 0.3, x + k * 1.4, t + 0.2, 52.06)); }
    for (let k = 0; k < 4; k++) cube("#6E7680", 1, 0.12, 0.12, x, y - 1.6 + k * 0.34, 52.3, 0, { glow: 1 });
    // the gate of black stone and gold
    (cube("#1E242C", 4.9, 4.9, 0.36, x, 2.45, 52.06), pic("front_bank", 4.4, 4.4, x, 2.2, 52.27), cube("#2E3640", 5.3, 0.24, 0.6, x, 4.98, 52.14), lamp(x - 2.9, 3, 52.4), lamp(x + 2.9, 3, 52.4));
  }
}

// What one sees across the river from the end of Nanjing Road: a brick hotel with a copper roof, green glass, the golden tower, a dark one. x 37 to 62, z 118.2 to 126
function waterfront(i, tools, sh, my) {
  let { on, solid, block } = tools,
    { add, flat } = i,
    { mn, skin, ring, shape, ledge, lid } = sh,
    { cube } = my,
    { big, pic } = bigHouses(i, tools, sh, my),
    { PI } = Math,
    G = { glow: 1 },
    Z = 118.2, B = 126,
    tower = (x0, x1, id, h, r, edge) => {
      let p = shape(x0, x1, Z, B, r);
      (skin(ring(p), 0, 4.6, "front_lobby", 4, 1, G), ledge(p, 4.6, 0.4, 0.2, edge), skin(ring(p), 5, 5 + h, id, 4, h / 4, G), ledge(p, 5 + h, 0.5, 0.2, edge), solid(x0, x1, Z, B, 0, h + 5), pic("front_revolve", 2.8, 3.6, (x0 + x1) / 2, 1.8, Z - 0.05, PI));
      return h + 5.5;
    };
  (block(36.7, 62.3, 118, 126.3), open(36.8, 62.2, 117, 118));
  let H = big(37, 42.8, Z, B, { up: "ns_pink", per: 3, n: 6, fh: 3, gh: 4.6, base: "front_lobby", bper: 4, edge: "#F0E2CC" });
  (add(new THREE.ConeGeometry(4.2, 2.8, 4, 1), flat("#B8704A"), 39.9, H + 1.8, 122.1, PI / 4), pic("front_revolve", 2.6, 3.6, 39.9, 1.8, Z - 0.05, PI));
  tower(43.2, 48.8, "tw_green", 28, [0, 0, 2.4, 2.4], "#6E9A92");
  let y = tower(49.2, 55.4, "tw_gold", 28, [0, 0, 2.6, 2.6], "#EAD09A");
  // the golden one has a dark band, and red letters on its brow
  (skin(ring(shape(49, 55.6, Z - 0.2, B, [0, 0, 2.7, 2.7])), y - 7.4, y - 5.6, "tw_dark", 4, 0.5, G), cube("#2A1A10", 5.2, 2, 0.24, 52.3, y - 2.9, Z - 0.16), pic("sign_love", 5, 1.75, 52.3, y - 2.9, Z - 0.3, PI));
  tower(55.8, 61.8, "tw_dark", 24, [0, 0, 0, 0], "#5A6A78");
}

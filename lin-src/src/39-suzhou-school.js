// The ordinary streets of Suzhou behind the big canal: a market street, flats round a yard, and a primary school.
// Called by suzhouTown with its helpers; everything is written like there, from z = 118 (the quay) to 184.
// Three lanes lead in from the quay, so everything is a loop: west, middle (in line with the middle bridge) and east.
var SCH = {
  gate: [25, 137], // the middle of the school gate
  home: [-34, 146], // Yun's front door, in the yard of the flats
  clocks: [], // the clock on the school: in the morning, and at four
};
function schoolTown(i, tools, sh, my, h) {
  let { on, ground, open, post, solid, block } = tools,
    { add, plane, mat, flat } = i,
    { mn, lantern, L: rnd, swept } = sh,
    { cube, bench, smallTree, flowers, goods } = my,
    { pic, rep, wall, tree, far, light, pot, row, FALL, GREEN, hedge } = h,
    { PI, sin, cos } = Math,
    W = PI / 2,
    G = { glow: 1 };
  // ================ the ground and the ways on foot
  ground("su_grass", -78, 78, 175, 200, -0.012);
  for (let x of [-47.2, 0, 47.2]) (ground("su_lane", x - 3.2, x + 3.2, 118, 172.2, 0.0122), open(x - 2.8, x + 2.8, 116, 177));
  (ground("su_pave", -50.4, 50.4, 130, 137.2, 0.0135), open(-50, 50, 130.4, 136.7), ground("su_lane", -50.4, 50.4, 172, 178, 0.0128), open(-50, 50, 172.4, 177.6));
  // ================ the houses round it
  (row(0, 130, -44, -3.2, 5.2, 31, 0.5), row(0, 130, 3.2, 44, 5.2, 34, 0.5), row(W, -50.4, 124.6, 178, 6.4, 35, 0.5), row(-W, 50.4, 124.6, 178, 6.4, 37, 0.5), row(PI, 178, -57, 57, 6.4, 38, 0.6));
  for (let k = 0; k < 20; k++) far(-60 + k * 6.3, 188 + (k & 1) * 2.6, k % 5 === 1 ? FALL : GREEN, 1.15);
  for (let s of [-1, 1]) for (let k = 0; k < 9; k++) far(s * (60.4 + (k & 1) * 2.4), 129 + k * 6.6, k % 4 === 1 ? FALL : GREEN, 1.15);
  // a round window in the bare ends of the houses along the lanes
  for (let x of [-50.38, -44.02, -3.22, 3.22, 44.02, 50.38]) {
    let r = [-50.38, -3.22, 44.02].includes(x) ? W : -W;
    pic("su_round", 1.4, 1.4, x + sin(r) * 0.04, 1.9, 121.2, r, { ...G, cut: 1 });
    Math.abs(x) < 50 && pic("su_win", 1.25, 1.05, x + sin(r) * 0.04, 1.8, 127.4, r);
  }

  // ================ the flats: four floors, balconies, a front door with a little roof every few metres
  let flats = (x0, x1, z0, z1, tint, doors) => {
    let w = x1 - x0,
      d = z1 - z0,
      [cx, cz, H] = [(x0 + x1) / 2, (z0 + z1) / 2, 11.2];
    (cube(tint, w, H, d, cx, H / 2, cz), cube("#B0A694", w + 0.3, 0.5, d + 0.3, cx, H + 0.2, cz), cube("#8E877A", w + 0.06, 0.5, d + 0.06, cx, 0.25, cz), solid(x0, x1, z0, z1, 0, H + 0.6));
    for (let [r, l, x, z] of [[0, w, cx, z1 + 0.02], [PI, w, cx, z0 - 0.02], [W, d, x1 + 0.02, cz], [-W, d, x0 - 0.02, cz]]) rep("sc_flat", l, H, 4, 4, x, H / 2, z, r, G);
    // water heaters and tanks on the roof
    for (let k = 0; k < 4; k++) (cube("#D8DCDE", 0.9, 0.8, 0.9, x0 + (w * (k + 0.5)) / 4, H + 0.85, cz + (k & 1 ? 1 : -1), 0), cube("#4A6A8A", 1.6, 0.08, 1, x0 + (w * (k + 0.5)) / 4 + 1.6, H + 0.8, cz, 0, { rx: -0.5 }));
    // washing on poles in front of the balconies
    for (let q = 0; q < Math.floor(w / 4); q++) for (let f = 1; f < 4; f++) {
      if (rnd(q, f, x0) < 0.45) continue;
      let x = x0 + q * 4 + 2.85,
        y = f * 2.8 + 1.5;
      cube("#C8CCD0", 1.9, 0.04, 0.04, x, y, z1 + 0.62);
      for (let s of [-0.85, 0.85]) cube("#C8CCD0", 0.04, 0.04, 0.6, x + s, y, z1 + 0.32);
      for (let k = 0; k < 4; k++) { let c = ["#E8604A", "#F4F0E8", "#5E9AD0", "#F2C23A", "#8ABF6A", "#D88AB0"][Math.floor(rnd(k, q, f) * 6)], l = 0.5 + rnd(q, k, f + 3) * 0.5; cube(c, 0.34, l, 0.03, x - 0.68 + k * 0.45, y - l / 2, z1 + 0.62); }
    }
    for (let x of doors) {
      (pic("su_dark", 1.7, 2.3, x, 1.15, z1 + 0.05), pic("su_hdoor", 1.35, 2.2, x, 1.12, z1 + 0.09), cube("#8A3A2E", 2.4, 0.14, 1.1, x, 2.62, z1 + 0.5), cube("#C8C2B4", 1.9, 0.1, 0.7, x, 0.05, z1 + 0.35));
      (cube("#FFE6A8", 0.24, 0.16, 0.24, x, 2.48, z1 + 0.5, 0, { glow: 1, nc: 1 }), LAMPLIGHT.push([x, 2.3, z1 + 1.2, 4.6, 1, 0.78, 0.46, 0.55]));
      // red letters of the New Year on both sides of the door
      for (let s of [-1, 1]) cube("#D8302A", 0.2, 1.5, 0.03, x + s * 0.86, 1.4, z1 + 0.1);
      cube("#D8302A", 1.2, 0.22, 0.03, x, 2.36, z1 + 0.12);
      for (let s of [-1, 1]) pot(x + s * 1.35, z1 + 0.42, s > 0 ? "#B4583A" : "#3A62A8");
    }
  };
  (flats(-43.6, -23.8, 137.3, 146, "#DCD2BE", [-34]), flats(-23.6, -3.6, 137.3, 146, "#D4CDBF", [-14]));
  (flats(-43.6, -23.8, 158, 168, "#D8D0C0", [-28]), flats(-23.6, -3.6, 158, 168, "#DED3BC", [-12]));
  // the yard between them, open to the lanes on both sides
  (ground("su_pave", -44, -3.2, 146, 158, 0.013), open(-47, 0, 147.1, 157.2));
  (tree(-27, 152.6, GREEN), tree(-9.4, 151.4, FALL), tree(-40.2, 154, GREEN), smallTree(-18.6, 155.8, 2), bench(-23.4, 155.9, PI), bench(-31.4, 155.9, PI), bench(-13, 155.9, PI), light(-20.6, 148.2), light(-37.8, 156.2), flowers(-30.2, 156.2, ["#E86A8A", "#F4F0EC"]));
  // a stone table for chess
  (add(mn(0.55, 0.5, 0.09, 12), flat("#C8C4B8"), -16.4, 0.72, 151.4), add(mn(0.2, 0.26, 0.7, 8), flat("#A8A498"), -16.4, 0.35, 151.4), post(-16.4, 151.4, 0.7));
  for (let k = 0; k < 4; k++) (add(mn(0.2, 0.17, 0.42, 8), flat("#B4B0A4"), -16.4 + sin(k * W) * 0.95, 0.21, 151.4 + cos(k * W) * 0.95), post(-16.4 + sin(k * W) * 0.95, 151.4 + cos(k * W) * 0.95, 0.24));
  // sheets on a line
  for (let x of [-36.6, -32.6]) (cube("#7E8488", 0.08, 2, 0.08, x, 1, 152.4), post(x, 152.4, 0.18));
  (cube("#E8E4DA", 4, 0.03, 0.03, -34.6, 1.94, 152.4), block(-36.6, -32.6, 152.15, 152.65));
  ["#F4F0E8", "#8AB8D8", "#F0B0B8"].forEach((c, k) => cube(c, 1.1, 1.3, 0.04, -35.8 + k * 1.22, 1.27, 152.4));
  // the strip behind the second flats
  (hedge(-43.6, -3.6, 171.3, 172), hedge(-44, -43.4, 168, 172), hedge(-3.8, -3.2, 168, 172));
  for (let x of [-38, -29, -20, -11]) tree(x, 169.6, x % 2 ? FALL : GREEN, 0);

  // ================ the school
  let [gx, gz] = SCH.gate;
  (wall(3.6, gx - 3.4, gz - 0.2, gz + 0.2, 2, 1), wall(gx + 3.4, 43.6, gz - 0.2, gz + 0.2, 2, 1), wall(3.4, 3.8, gz, 172, 2, 1), wall(43.4, 43.8, gz, 172, 2, 1), wall(3.6, 43.6, 171.6, 172, 2, 1));
  // the gate: two pillars, a beam with the name, a sliding gate pushed to one side
  for (let s of [-1, 1]) (cube("#B4543A", 0.9, 3.7, 0.9, gx + s * 3.3, 1.85, gz), cube("#F2EBDA", 1.06, 0.2, 1.06, gx + s * 3.3, 3.78, gz), solid(gx + s * 3.3 - 0.45, gx + s * 3.3 + 0.45, gz - 0.45, gz + 0.45, 0, 4));
  (pic("sign_sc_post", 0.6, 2.4, gx - 3.3, 1.9, gz - 0.48, PI), cube("#B4543A", 7.6, 0.24, 0.7, gx, 4.02, gz), cube("#8E2620", 4.7, 1.12, 0.16, gx, 4.72, gz));
  for (let r of [0, PI]) pic("sign_sc_school", 4.5, 1.03, gx, 4.72, gz + (r ? -0.1 : 0.1), r);
  for (let k = 0; k < 6; k++) (cube("#C8D0D4", 0.05, 1.1, 0.5, gx - 2.7 + k * 0.17, 0.62, gz + 0.1), cube("#E8604A", 0.05, 0.12, 0.52, gx - 2.7 + k * 0.17, 1.2, gz + 0.1));
  block(gx - 2.95, gx - 1.7, gz - 0.3, gz + 0.5);
  open(gx - 2.6, gx + 2.6, gz - 1.6, gz + 1.6);
  // the porter's little house
  (cube("#F2EBDA", 2.4, 2.6, 2.4, gx + 5.2, 1.3, gz + 1.6), cube("#B4543A", 2.8, 0.2, 2.8, gx + 5.2, 2.7, gz + 1.6), pic("su_win", 1.3, 1.05, gx + 3.97, 1.6, gz + 1.6, -W), pic("su_win", 1.3, 1.05, gx + 5.2, 1.6, gz + 2.83, 0), solid(gx + 4, gx + 6.4, gz + 0.4, gz + 2.8, 0, 2.8), block(gx + 3.7, gx + 6.7, gz, gz + 3.1));
  // the yard
  (ground("su_pave", 3.6, 43.6, gz, 158.6, 0.0132), open(4.2, 43, gz + 0.65, 157.4), ground("sc_track", 5, 22, 146.6, 151.8, 0.02), ground("court", 28.4, 41.6, 145.4, 154.4, 0.02));
  add(plane("sc_hop", 1.5, 3.5, { fit: 1 }), mat("sc_hop", { keep: 1 }), 18.6, 0.03, 141.8, 0, { rx: -W, nc: 1 });
  for (let s of [-1, 1]) {
    let x = 35 + s * 6.2;
    (add(mn(0.07, 0.09, 2.5, 8), flat("#5E6A74"), x, 1.25, 149.9), post(x, 149.9, 0.25), cube("#F4F2EC", 0.06, 0.8, 1.15, x - s * 0.3, 2.4, 149.9), cube("#E8604A", 0.45, 0.04, 0.45, x - s * 0.58, 2.1, 149.9));
  }
  // the flag
  (cube("#C8C2B4", 1.8, 0.3, 1.8, 24.4, 0.15, 154.4), add(mn(0.05, 0.07, 8, 8), flat("#D8DCDE"), 24.4, 4.1, 154.4), cube("#D8302A", 1.7, 1.1, 0.04, 25.3, 7.4, 154.4), cube("#F6D266", 0.3, 0.3, 0.06, 24.8, 7.65, 154.4), block(23.3, 25.5, 153.3, 155.5));
  // two table-tennis tables
  for (let x of [7.6, 12]) (cube("#2E7A8A", 2.5, 0.07, 1.4, x, 0.74, 154.8), cube("#F4F2EC", 0.03, 0.17, 1.5, x, 0.86, 154.8), cube("#8E9294", 1.9, 0.7, 0.2, x, 0.36, 154.8), block(x - 1.5, x + 1.5, 153.9, 155.7));
  (tree(7.4, 140.4, GREEN), tree(13.4, 140.4, FALL), tree(39.4, 141.2, GREEN), tree(33.2, 142.4, FALL), bench(10.4, 138.6), bench(36.4, 138.6), light(21.4, 145), light(29.4, 156));
  hedge(4.2, 8.4, 157.7, 158.4);
  hedge(39.6, 43.2, 157.7, 158.4);
  // the building: three floors, a red porch, the clock on top
  let H = 9.6;
  (cube("#F2EBDA", 32, H, 9, 24, H / 2, 163), cube("#B4543A", 32.6, 0.4, 9.6, 24, H + 0.2, 163), cube("#A89E8C", 32.14, 0.5, 9.14, 24, 0.25, 163), solid(8, 40, 158.5, 167.5, 0, H + 0.4), block(7.7, 40.3, 158.1, 168));
  for (let [r, l, x, z] of [[PI, 32, 24, 158.47], [0, 32, 24, 167.53], [W, 9, 40.03, 163], [-W, 9, 7.97, 163]]) rep("sc_bay", l, H, 4, 3, x, H / 2, z, r, G);
  (cube("#B4543A", 6.4, H + 2.4, 0.5, 24, (H + 2.4) / 2, 158.3), cube("#F2EBDA", 5.6, H + 1.4, 0.1, 24, (H + 1.4) / 2, 158.02), pic("su_dark", 3.2, 2.7, 24, 1.35, 157.95, PI));
  for (let s of [-1, 1]) (cube("#B4543A", 0.3, 3, 0.3, 24 + s * 2.6, 1.5, 157.3), post(24 + s * 2.6, 157.3, 0.35));
  cube("#B4543A", 6.4, 0.3, 1.5, 24, 3.1, 157.5);
  pic("sign_sc_school", 4.6, 1.05, 24, 4.3, 157.94, PI);
  for (let n of ["8", "4"]) { let m = pic("sc_clock" + n, 2.2, 2.2, 24, 9.6, 157.94, PI); m.free = 1; SCH.clocks.push(m); }
  SCH.clocks[1].visible = !1;

  // ================ the market street
  // breakfast: a cart with steaming baskets under a big umbrella; the woman stands behind it
  let cart = (x, z, sign, wood) => {
    (cube(wood, 2.6, 0.75, 1, x, 0.5, z), cube("#E8D0A8", 2.8, 0.07, 1.2, x, 0.9, z), block(x - 1.6, x + 1.6, 130, z + 0.85));
    for (let s of [-1, 1]) for (let q of [-1, 1]) add(mn(0.2, 0.2, 0.08, 10), flat("#2A2626"), x + s * 0.95, 0.2, z + q * 0.5, 0, { rx: W });
    for (let s of [-1, 1]) cube("#5A3A2A", 0.07, 2.4, 0.07, x + s * 1.3, 1.2, z - 0.45);
    for (let r of [0, PI]) pic(sign, 1.5, 0.66, x, 2.5, z - 0.45 + (r ? -0.05 : 0.05), r);
    cube("#3A2018", 1.6, 0.74, 0.06, x, 2.5, z - 0.45);
  };
  cart(13, 131.9, "sign_sc_food", "#8E4A30");
  for (let [x, n] of [[12.15, 4], [12.98, 1], [13.8, 2]]) for (let k = 0; k < n; k++) (add(mn(0.32, 0.32, 0.15, 12), flat(k & 1 ? "#D8B074" : "#C89A5A"), x, 1.02 + k * 0.16, 131.9), k === n - 1 && [0, 1, 2, 3].forEach((q) => add(new THREE.SphereGeometry(0.09, 8, 6), flat("#FBF6EC"), x + sin(q * W) * 0.14, 1.12 + k * 0.16, 131.9 + cos(q * W) * 0.14)));
  cart(-14, 131.9, "sign_sc_veg", "#4A6A3E");
  ["#4E8A3C", "#E8604A", "#F2A03A", "#8A5AA0", "#8ABF4A"].forEach((c, k) => { cube("#A87A4A", 0.5, 0.16, 0.9, -15.04 + k * 0.52, 0.99, 131.9); for (let q = 0; q < 12; q++) add(new THREE.SphereGeometry(0.07, 7, 5), flat(c), -15.18 + k * 0.52 + (q % 3) * 0.14, 1.09, 131.58 + Math.floor(q / 3) * 0.2); });
  for (let [x, c] of [[-16.6, "#4E8A3C"], [-17.3, "#F2A03A"]]) { cube("#A87A4A", 0.6, 0.4, 0.6, x, 0.2, 131.3); for (let q = 0; q < 5; q++) add(new THREE.SphereGeometry(0.12, 7, 5), flat(c), x - 0.15 + (q % 3) * 0.15, 0.46, 131.15 + (q >> 1) * 0.15); block(x - 0.4, x + 0.4, 130, 131.7); }
  for (let x of [-38, -26, -8, 8, 33, 40]) lantern(x, 2.5, 130.5, 0.2);
  for (let x of [-41, -21, 20.4, 38.6]) light(x, 131);
  for (let x of [-30, -6.4, 6.4]) smallTree(x, 131.2, x);
  (bench(18.4, 136.2, PI), bench(31.6, 136.2, PI), bench(-36, 131.2), pot(4.2, 130.9), pot(43, 130.9), pot(-43, 130.9));
  (bench(-49.4, 150, W), bench(49.4, 150, -W), light(-49.6, 141, W), light(49.6, 141, W), light(-2.6, 163, W), light(2.6, 146, W), light(-20, 177), light(16, 177), bench(-32, 176.9, PI), bench(28, 176.9, PI), smallTree(4, 176.9, 1), smallTree(-46, 176.9, 2), smallTree(42, 176.9, 4));
  // signs to the school
  for (let [x, z, r] of [[2.7, 129.4, 0], [-2.7, 119.4, 0], [44.4, 129.4, 0]]) (add(mn(0.045, 0.045, 2.7, 7), flat("#8E9298"), x, 1.35, z), post(x, z, 0.2), on(x, z, r, () => { for (let s of [0, PI]) pic("sign_sc_way", 0.86, 0.38, 0, 2.45, s ? -0.05 : 0.05, s); cube("#F4F0EC", 0.9, 0.42, 0.08, 0, 2.45, 0); }));
}

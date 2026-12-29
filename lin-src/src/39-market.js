// The west of Pudong: the main street goes on as a market street without cars, the river walk goes on too, an old lane joins them,
// and a quiet back lane leads home past a little garden with table tennis. Everything is a loop, so no street just stops.
//   river walk z 109 to 117 | houses | market street z 134 to 142 | houses and garden | back lane z 152 to 157.6;  old lane x -110 to -104
// row, fill, light and zebra are the makers of the ring streets (35).
var MARKET = { x: -88, z: 134 }, // the food stall
  MOUTHS_FREE = [[-72, -68, 133.4, 142.6], [-72, -68, 151.4, 158.2]]; // where the market and the back lane open on the avenue: no street lamp in the way
function market(i, tools, sh, my) {
  let { ground, face, solid, block, post, open, house } = tools,
    { add, plane, mat, flat, lamp } = i,
    { b, mn, swept } = sh,
    { cube, smallTree, bigTree, bench, pole, flowers, stall, goods, board, scooter } = my,
    { row, fill, light, zebra } = my.ring,
    { PI } = Math,
    W = PI / 2,
    G = { glow: 1 },
    [L0, L1, E] = [-110, -104, -70]; // the old lane, and where West avenue begins

  // ---- the ground
  (ground("prom", L0, -71, 108.4, 117, 0.0195), open(L0 + 0.5, -69, 109, 116.5));
  (ground("cobble", L0, L1, 117, 157.6, 0.0125), open(L0 + 0.5, L1 - 0.5, 116, 157.1));
  (ground("cobble", L1, E, 134, 142, 0.0125), open(L1 - 1, E + 1, 134.5, 141.5));
  (ground("cobble", L1, E, 152, 157.6, 0.0125), open(L1 - 1, E + 1, 152.5, 157.1));
  // the river wall and its railing
  cube("#8E8A80", 16, 1.9, 0.5, -107, -0.92, 108.1);
  for (let x = L0 + 0.4; x < -71; x += 1.5) (cube("#5A5E66", 0.12, 1.05, 0.12, x, 0.54, 108.5), cube("#8E9298", 0.18, 0.1, 0.18, x, 1.1, 108.5));
  for (let y of [0.35, 0.65, 0.98]) cube("#6E727A", 39.4, 0.05, 0.05, -90.4, y, 108.5);

  // ---- the houses
  // between the river walk and the market
  (row(PI, 117, L1, -70.1, 5.4, 0.5), row(0, 134, L1, -91.2, 5.4, 0.35), row(0, 134, -84.8, -70.1, 5.4, 0.35));
  (row(W, -70.1, 122.6, 128.4, 6.2, 1), row(-W, L1, 122.6, 128.4, 6.2), fill(-97.6, -76.5, 122.6, 128.4));
  (face(-W, L1, 117.4, 122.2, "wv"), face(-W, L1, 128.8, 133.6, "vw"));
  // between the market and the back lane, on both sides of the garden
  for (let [a, c] of [[L1, -94], [-82, -70.1]]) (row(PI, 142, a, c, 4.9, 0.3), row(0, 152, a, c, 4.9));
  (face(W, -94, 142.4, 146.6, "wv"), face(W, -94, 147.4, 151.6, "vw"), face(-W, -82, 142.4, 146.6, "vw"), face(-W, -82, 147.4, 151.6, "wv"));
  (face(-W, L1, 142.4, 146.6, "wd"), face(-W, L1, 147.4, 151.6, "wv"));
  // the far sides
  (row(W, L0, 108.2, 157.6, 6.4, 0.3), row(PI, 157.6, L0 - 6.4, -78.2, 5));
  (house(-78, -70.1, 157.7, 159.8, 2.9), face(PI, 157.6, -77.7, -70.5, "wdv"));

  // ---- the food stall
  (b(MARKET.x - 2.9, MARKET.x + 2.9, MARKET.z, 0, 3.9, { wall: "#B45C36", edge: "#EFE4CC", side: "up_brick", gh: 3.06, g: [], up: [["up_brick", 3]], sides: [-1, 1], roof: 1.2, hollow: 1 }));
  stall(MARKET.x, MARKET.z, 0, {
    w: 5.2, board: "board_xlb", sign: "sign_snack", wall: "#5A221C", trim: "#A8482A",
    inside() {
      for (let k = 0; k < 4; k++) for (let n = 0; n < 2 + (k & 1); n++) goods("xlb", [-1.9, -1.2, 1.1, 1.8][k], 0.98 + n * 0.17, -0.8, 1.5, k);
      for (let y of [1.2, 1.7]) { board(y, -2.4, 2.6, "#7A3A26"); for (let n = 0; n < 7; n++) goods(n & 1 ? "teac" : "tang2", -0.1 + n * 0.32, y + 0.14, -2.36, 0.9, n); }
    },
  });

  // ---- carts down the middle of the market: striped roof, wheels, things to eat
  let cart = (x, z, [c, d], things) => {
    (cube("#A87848", 2.3, 0.12, 1, x, 0.86, z), cube("#8A5A38", 2.2, 0.42, 0.9, x, 0.6, z), cube(d, 2.24, 0.1, 0.94, x, 0.74, z));
    for (let s of [-1, 1]) {
      for (let q of [-1, 1]) cube("#5A4030", 0.07, 1.5, 0.07, x + s * 1.08, 1.6, z + q * 0.46);
      add(mn(0.3, 0.3, 0.08, 12), flat("#3A3034"), x + s * 0.7, 0.3, z + 0.5, 0, { rx: W });
      add(mn(0.3, 0.3, 0.08, 12), flat("#3A3034"), x + s * 0.7, 0.3, z - 0.5, 0, { rx: W });
      for (let k = 0; k < 8; k++) cube(k & 1 ? "#F4EFE2" : c, 0.32, 0.05, 0.8, x - 1.12 + k * 0.32, 2.42, z + s * 0.36, 0, { rx: s * 0.36 });
    }
    things.forEach((id, k) => { for (let q of [-0.24, 0.2]) goods(id, x - 0.86 + (k * 1.72) / (things.length - 1), 1.1, z + q, 1.15, k); });
    (lamp(x - 0.7, 2.05, z + 0.7), lamp(x + 0.7, 2.05, z - 0.7));
    (block(x - 1.35, x + 1.35, z - 0.75, z + 0.75), solid(x - 1.2, x + 1.2, z - 0.7, z + 0.7, 2.2, 2.7));
  };
  cart(-77.4, 138, ["#C8323A", "#8E2A22"], ["haw", "berry", "haw", "grape", "berry"]);
  cart(-83, 138, ["#3E8A6A", "#2E5E4A"], ["apple", "orange", "banana", "apple", "orange"]);
  cart(-94, 138, ["#2F6EA8", "#1E4A78"], ["fan", "card", "fan", "card"]);
  cart(-99.4, 138, ["#D8922E", "#8A5A22"], ["meat", "tegg", "meat", "tegg", "meat"]);

  // ---- the gate of the market on the avenue, and lanterns over the street
  for (let z of [134.35, 141.65]) (add(mn(0.17, 0.2, 3.9, 10), flat("#9E2A22"), -71, 1.95, z), cube("#C8C2B4", 0.56, 0.4, 0.56, -71, 0.2, z), post(-71, z, 0.4));
  (cube("#9E2A22", 0.3, 0.3, 7.4, -71, 3.5, 138), cube("#2E6A5A", 0.24, 0.5, 6.9, -71, 3.92, 138), cube("#E0AE3A", 0.32, 0.07, 7.4, -71, 3.68, 138));
  for (let r of [W, -W]) add(plane("sign_market", 2.6, 0.62, { fit: 1 }), mat("sign_market", G), -71 + Math.sin(r) * 0.2, 3.94, 138, r, { nc: 1 });
  swept(-71, 138, 8.6, 1.7, 4.2, 0.75, 0.6, 7.2, W);
  solid(-71.8, -70.2, 133.9, 142.1, 3.3, 5.2);
  for (let x of [-75, -80.2, -91.4, -96.7, -101.6]) {
    cube("#3A302C", 0.02, 0.02, 8, x, 3.35, 138, 0, { nc: 1 });
    for (let k = 1; k < 5; k++) lamp(x, 2.95, 134 + k * 1.6);
  }

  // ---- the garden with two tables for table tennis
  (cube("#7EA05A", 12, 0.03, 10, -88, 0.004, 147, 0, { nc: 1 }), ground("court", -93, -83, 144, 150, 0.024), ground("court", -89, -87, 142, 152, 0.026), open(-93.4, -82.6, 141, 153));
  for (let x of [-90.9, -85.1]) {
    (cube("#2E6A8E", 1.5, 0.07, 2.7, x, 0.76, 147), cube("#F4F0EC", 1.6, 0.13, 0.03, x, 0.86, 147), cube("#F4F0EC", 0.03, 0.004, 2.7, x, 0.8, 147, 0, { nc: 1 }));
    for (let s of [-1, 1]) cube("#8E9298", 1.1, 0.7, 0.14, x, 0.36, 147 + s * 0.85);
    block(x - 0.95, x + 0.95, 145.4, 148.6);
  }
  (bigTree(-92.4, 143.2), bigTree(-83.6, 150.8), smallTree(-83.4, 143.2, 1), smallTree(-92.6, 150.8, 2));
  (bench(-90.4, 150.4, PI), bench(-85.7, 143.5, 0));
  for (let [x, z] of [[-89.4, 143], [-86.6, 143], [-89.4, 151], [-86.6, 151]]) flowers(x, z, ["#E86A8A", "#F6D266", "#F4F0EC"]);

  // ---- what stands along the streets
  for (let [x, z] of [[-76, 116], [-86, 116], [-96, 116], [-109.1, 124], [-109.1, 146], [-79, 153], [-98, 153]]) smallTree(x, z, x + z);
  for (let [x, z] of [[-81, 109.6], [-91, 109.6], [-101, 109.6], [-104.7, 125], [-104.7, 147], [-74, 156.8], [-88, 156.8], [-101, 156.8]]) light(x, z);
  for (let x of [-77, -87, -97]) bench(x, 110, PI);
  (scooter(-109, 135.6, "#5E9A6E"), scooter(-108.9, 119.6, "#C8504A"));
  (pole(-103.4, 116, 0, "sign_pudong", 1.15), zebra(1, 155, E, -62.4));
}

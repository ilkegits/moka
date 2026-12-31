// Things to carry, the newer townspeople, and the hall inside the temple.
{
  let { abs, hypot, floor, sin, cos, atan2 } = Math,
    flower = (petal, heart, kind) => (x, y, z) => {
      if (y > 3 || y < -26) return 0;
      if (y > -4) return hypot(x, z) < 3.2 + (y + 4) * -0.25 + 1 ? (y === -1 ? "#F6D266" : y & 1 ? "#F4EFE2" : "#E4DCC8") : 0;
      if (y > -15) return hypot(x, z) < 1.4 || (y > -12 && hypot(x - 3 * sin(y), z - 2 * cos(y)) < 1.4) ? "#4E8A44" : hypot(x, z) < 4.6 - (y + 15) * 0.1 && y > -9 ? "#F4EFE2" : 0;
      for (let [a, b, c] of [[0, -20, 0], [-5, -17, 1], [5, -17, 0], [1, -16, 5], [-1, -17, -5]]) {
        let r = hypot(x - a, (y - b) * (kind === "sun" ? 1.8 : 1), z - c);
        if (kind === "sun" ? r < 4 : kind === "tulip" ? hypot(x - a, (y - b) * 0.7, z - c) < 2.6 : r < 3.1) return hypot(x - a, z - c) < 1.5 && (kind === "sun" || y < b) ? heart : (x + y * 2 + z + 60) % 5 ? petal : heart;
      }
      return 0;
    },
    boxed = (w, h, d, f) => (x, y, z) => (y > 3 || y <= 3 - h || abs(x) > w || abs(z) > d ? 0 : f(x, 3 - y, z));
  Object.assign(SHAPES, {
    croi: (x, y, z) => { let a = x / 7.5, c = hypot((y + 1) * 1, z + a * a * 5 - 1.5); return abs(x) < 8 && c < 3.9 - abs(x) * 0.36 ? (floor((x + 40) / 2.4) & 1 ? "#C87A2E" : "#E8A850") : 0; },
    tart: (x, y, z) => { let r = hypot(x, z); return y > 3 || y < -2 ? 0 : y < 0 ? (r < 4.4 ? ((x * 3 + z * 5 + 60) % 9 < 2 ? "#B86A1E" : "#F6CC4A") : r < 5.6 ? "#E0A048" : 0) : r < 5 - y * 0.4 ? (floor(atan2(x, z) * 5) & 1 ? "#D8943A" : "#E8B060") : 0; },
    pine: (x, y, z) => { let r = hypot(x, (y - 1) * 1.35, z); return y > 3 || r > 6.4 ? 0 : y < -1 ? ((x + z + 60) % 4 && (x - z + 60) % 4 ? "#F0C050" : "#C8842A") : "#E0A458"; },
    donut: (x, y, z) => { let r = hypot(hypot(x, z) - 4.2, y); return r < 2.6 ? (y < 0 ? ((x * 5 + z * 7 + 90) % 11 < 1 ? "#FFF4E2" : (x * 3 + z * 11 + 90) % 13 < 1 ? "#6DB8FF" : "#F08AB0") : "#D8A058") : 0; },
    bigcake: (x, y, z) => { let r = hypot(x, z); if (y > 4 || y < -20) return 0; if (y > 2) return r < 10.5 ? "#E8E0D0" : 0;
      if (y < -9) return [[0, 0], [5, 3], [-5, 3], [3, -5], [-3, -5]].some(([a, b]) => hypot(x - a, z - b) < 1.1) ? (y < -17 ? "#F6A03A" : y & 2 ? "#C8323A" : "#FFF4E2") : r > 5 && r < 9 && y > -12 && floor(atan2(x, z) * 2.2 + 20) & 1 ? "#D02838" : 0;
      return r > 9.3 ? 0 : y < -5 ? "#FFF8EC" : y === -2 ? "#F6B8C4" : r > 8.4 && floor(atan2(x, z) * 5) & 1 && y > 0 ? "#F6B8C4" : "#FBF0DC"; },
    rose: flower("#C8242E", "#8E1620"), sunf: flower("#F6C21E", "#5E3A1E", "sun"), tulip: flower("#E878A0", "#C8527E", "tulip"),
    note: boxed(6, 13, 1.6, (x, y, z) => (z > 0 ? (x < -4 ? "#285286" : y > 8 && y < 11 && abs(x) < 3 ? "#F4EFE2" : "#3A72B4") : z === 0 ? "#F4EFE2" : "#3A72B4")),
    book_: boxed(6, 14, 2.6, (x, y, z) => (abs(z) > 1.6 ? (x < -4 ? "#8E1E1E" : y > 7 && y < 11 && abs(x) < 3 ? "#F6D266" : "#B8342E") : x > 5 || y > 13 || y < 2 ? "#F4EFE2" : "#B8342E")),
    map_: boxed(7, 9, 1.2, (x, y, z) => (abs(x) % 5 === 4 ? "#C8B88A" : (x * 3 + y * 5) % 11 < 3 ? "#8ABF8A" : (y + x) % 7 === 0 ? "#C8504A" : "#F1E5CC")),
    pen: (x, y, z) => (hypot(x - y * 0.12, z) < 1.3 && y > -14 && y < 4 ? (y < -11 ? "#E8B84A" : y > 1 ? "#F1E5CC" : "#2F5E8E") : 0),
    xlb: (x, y, z) => { let r = hypot(x, z), h = y + 4; if (h > 7 || h < -7) return 0; if (h > 0) return r < 9 ? (h === 4 ? "#8A6238" : (x + z + h) & 1 ? "#D8B070" : "#C89C5C") : 0;
      for (let k = 0; k < 6; k++) { let a = k < 5 ? k * 1.257 : 0, c = k < 5 ? 5 : 0, q = hypot(x - sin(a) * c, h * 1.1, z - cos(a) * c); if (q < 3) return h < -1 && hypot(x - sin(a) * c, z - cos(a) * c) < 1 ? "#D8C4A0" : "#FBF4E6"; } return 0; },
    tang2: (x, y, z) => { let r = hypot(x, z), h = 3 - y; return h < 0 || h > 8 ? 0 : h < 6 ? (r < 3 + h * 0.5 ? (h === 4 && floor(atan2(x, z) * 3) & 1 ? "#3A72B4" : "#F8F6F0") : 0) : [[0, 0], [2.6, 1], [-2, 2], [0, -3]].some(([a, b]) => hypot(x - a, (h - 6) * 1.2, z - b) < 2) ? "#FBF4E6" : 0; },
    teac: (x, y, z) => { let r = hypot(x, z), h = 3 - y; return h < 0 || h > 6 ? 0 : r < 2 + h * 0.4 ? (h > 5 && r < 3.4 ? "#A8883A" : h === 3 ? "#3E8A6A" : "#F4F0E6") : 0; },
    // grilled squid on a stick, curled up and red
    squid: (x, y, z) => {
      if (hypot(x, z) < 0.9 && y > -19 && y < 4) return y < -16 || y > -3 ? "#D8B070" : "#C8452A";
      if (y < -17 || y > -3) return 0;
      let a = x - 2.2 * sin(y * 0.85), r = hypot(a, z * 1.3);
      return r < 2.9 - (y > -6 ? 0.8 : 0) ? ((floor(x * 3 + y * 5 + z * 7) + 210) % 11 < 2 ? "#F6E0A0" : a > 1 ? "#A8321E" : a < -1 ? "#E8784A" : "#D05432") : 0;
    },
    // four pan-fried buns with golden bottoms in a paper box
    sjb: (x, y, z) => {
      if (y > 3 || y < -6) return 0;
      if (y > 1) return abs(x) < 8 && abs(z) < 7 ? "#F4EFE2" : 0;
      for (let [a, b] of [[-3.6, -3], [3.6, -3], [-3.6, 3], [3.6, 3]]) { let q = hypot(x - a, (y - 0) * 0.95, z - b); if (q < 3.6) return y > -1 ? "#C8883A" : y < -3 && (x * 3 + z * 5 + 90) % 7 < 2 ? (x & 1 ? "#4E8A44" : "#3A2A1E") : "#FBF4E6"; }
      return y > -1 && abs(x) < 8.6 && abs(z) < 7.6 && (abs(x) > 7.4 || abs(z) > 6.4) ? "#F4EFE2" : 0;
    },
    onig: (x, y, z) => { let h = 3 - y; return h < 0 || h > 11 || abs(z) > 2.6 ? 0 : abs(x) < 6.4 - h * 0.48 ? (h < 5 && abs(x) < 2.8 ? "#26322A" : (x * 3 + h * 5 + z + 90) % 7 < 1 ? "#E8E4D8" : "#FBFAF4") : 0; },
    oj: (x, y, z) => { let n = 3 - y, r = hypot(x, z); return n < 0 || n > 17 ? 0 : n > 14 ? (r < 2.1 ? "#3E8A54" : 0) : n > 12 ? (r < 1.8 ? "#F6A83A" : 0) : r < 3.7 ? (n > 4 && n < 9 && z > 0 && hypot(x, n - 6.5) < 2.3 ? "#FFF4E2" : "#F08A24") : 0; },
    doc: boxed(7, 10, 1, (x, y, z) => (z > 0 ? (y < 3 && abs(x) < 5 ? "#F4F0EC" : x < -4 ? "#285286" : y > 4 && y < 9 && y & 1 && x < 5 ? "#C8DCF0" : "#3A72B4") : z === 0 ? "#F4EFE2" : "#3A72B4")),
    dump: boxed(8, 6, 6, (x, y, z) => (y < 3 ? "#D8D0C0" : hypot(((x + 60) % 5) - 2, (y - 3) * 1.1, ((z + 60) % 4) - 1.6) < 2.4 ? "#FBF4E6" : y < 4 ? "#E8E0D0" : 0)),
    letter: boxed(7, 9, 1, (x, y, z) => (z > 0 && abs(x) > 2 && abs(x) < 6 && y === 4 ? "#6E4A2E" : z > 0 && x > 3 && y > 6 ? "#C8323A" : abs(abs(x) * 0.7 - (y - 2)) < 0.8 && z < 0 ? "#D8C8A0" : "#F6ECD2")),
    gift: boxed(6, 10, 5, (x, y, z) => (abs(x) < 1.2 || abs(z) < 1.2 || y === 10 ? "#F6D266" : "#C8323A")),
    charm: (x, y, z) => (abs(z) > 1 ? 0 : y < -9 && y > -17 && hypot(x, y + 12) < 3 && hypot(x, y + 12) > 1.6 ? "#E8B84A" : y >= -9 && y < 2 && abs(x) < 5 ? (abs(x) > 3.6 || y === -9 || y === 1 ? "#E8B84A" : abs(x) < 1.4 && (y & 1) ? "#F6D266" : "#C8242E") : y >= 2 && y < 6 && abs(x) < 3 && (x + 20) & 1 ? "#E8B84A" : 0),
    card: boxed(7, 10, 0.6, (x, y, z) => (abs(x) === 7 || y === 1 || y === 10 ? "#FFFFFF" : x === -2 && y < 9 ? "#D08098" : abs(x + 2) < 2 && y === 4 ? "#B8607C" : y < 3 ? "#3A72B4" : "#A8D8F0")),
    tower: (x, y, z) => { let r = hypot(x, z), h = 4 - y; return h < 0 || h > 26 ? 0 : hypot(x, h - 7, z) < 3.2 || hypot(x, h - 16, z) < 2.4 ? "#C86A88" : h < 6 ? [0, 2.1, 4.2].some((a) => hypot(x - sin(a) * (4.4 - h * 0.6), z - cos(a) * (4.4 - h * 0.6)) < 1) ? "#B4BCC6" : 0 : r < 1.1 ? "#C4CCD6" : 0; },
    fan: (x, y, z) => { let r = hypot(x, y - 3), a = atan2(x, 3 - y); return abs(z) < 1 && y < 4 && r < 14 && abs(a) < 1.1 ? (r < 5 ? "#8A5A32" : r > 12.6 ? "#E8B84A" : hypot(x - 2, y + 6) < 2.4 ? "#F08AA4" : floor((a + 2) * 7) & 1 ? "#F4EFE2" : "#E4DCC8") : 0; },
  });
  let wear = (body, a) => ({ ...jacket(...a), ...(body || {}) }),
    old = LOOKS.uncle.face,
    grey = { "#221D2C": "#C4C0BC", "#463F5E": "#E8E4E0" };
  Object.assign(LOOKS, {
    bake: person0("clerk", "clerk", LADY, { ...apron("#E8A8B0", "#D08A94", "#8A4A56"), "#D8404A": "#F6ECD2", "#221D2C": "#5A3424", "#463F5E": "#8A5A3C" }),
    flo: person0("clerk", "girl", LADY, { ...apron("#5E8A54", "#46703E", "#33542E"), "#E8485A": "#F08AA4", "#221D2C": "#2A2028" }),
    shu: person0("uncle", "auntie", { brow: "#8A8682" }, { ...robe("#3E5678", "#33486A", "#26364F"), ...grey }),
    long: person0("clerk", "cook", { brow: "#2A2020", smile: 1 }, { ...apron("#F7F3EC", "#D8D0C4", "#B8322A"), "#F7F3EC": "#F4EFE2" }),
    tick: person0("lin", "clerk", LADY, { ...jacket("#1E5AA0", "#153E70", 1), "#D8404A": "#1E5AA0" }),
    chen: person0("uncle", "uncle", { ...old, tash: "#E8E4E0" }, { ...robe("#7A4A3A", "#6A3E30", "#4E2C22"), "#6E5844": "#5A5E66", "#5E4A38": "#4A4E56", "#4A3A2C": "#3A3E46", "#A8A4A0": "#E0DCD8", "#8A8682": "#C4C0BC" }),
    mei: person0("lin", "clerk", LADY, { ...jacket("#D8627E", "#A8425C", 1), "#D8404A": "#F6D266" }),
    abbot: { ...person0("uncle", "monk", { brow: "#E8E4E0", tash: "#E8E4E0" }, robe("#C8502E", "#AE4022", "#8A2E18")), body: "monk" },
    gif: person0("clerk", "clerk", LADY, { ...apron("#7A5A9A", "#64477F", "#4A3560"), "#D8404A": "#F6D266" }),
    boss: person0("uncle", "uncle", { brow: "#2A2024" }, { ...robe("#34425E", "#2A3650", "#1E283C"), "#C4C0BC": "#2A2430", "#6E5844": "#2A2E3A", "#5E4A38": "#22262F", "#4A3A2C": "#1A1E26", "#A8A4A0": "#3A3440", "#8A8682": "#2A2430" }),
    lan: person0("lin", "clerk", LADY, { ...jacket("#4E8AA8", "#356880", 1), "#D8404A": "#E8B84A" }),
    rail: person0("lin", "girl", LADY, { ...jacket("#2A4A86", "#1E3666", 1), "#E8485A": "#2A4A86" }),
    dali: person0("lin", "lin", { brow: "#2A2024", smile: 1 }, jacket("#3E8A54", "#2C6A3E", 1)),
    huo: person0("clerk", "girl", LADY, { ...apron("#C8323A", "#9A2228", "#5A1418"), "#E8485A": "#F6D266" }),
    cvs: person0("clerk", "lin", { brow: "#2A2020", smile: 1 }, { ...apron("#3E9A72", "#2E7A5A", "#1E5A42"), "#F7F3EC": "#2E8A62" }),
    snack: person0("clerk", "crop", { brow: "#2A2024", smile: 1 }, apron("#D8762E", "#B05A1E", "#6E3412")),
    squid: person0("clerk", "crop", { brow: "#2A2024", smile: 1 }, { ...apron("#C8321E", "#9A2416", "#5A140C"), "#F7F3EC": "#26262C" }),
    snap: person0("uncle", "uncle", { brow: "#2A2024" }, { ...robe("#2A2A34", "#20202A", "#14141C"), "#A8A4A0": "#F4F0EC", "#8A8682": "#E4E0DA" }), // at the photo corner: a long dark gown
    gu1: person0("uncle", "uncle", { brow: "#2A2024" }, robe("#8A6A3E", "#6E5430", "#523E22")),
    gu2: person0("lin", "clerk", LADY, { ...jacket("#9A5A8A", "#74406A", 1), "#D8404A": "#F4F0EC" }),
    driver: person0("lin", "uncle", { brow: "#2A2024" }, jacket("#3E5E8A", "#2C466A")),
    cabby: person0("lin", "crop", { brow: "#2A2024", smile: 1 }, jacket("#5E7A6A", "#46604F")),
    guard: person0("lin", "guard", { brow: "#2A2024" }, jacket("#26324E", "#1A2438")),
    guide: person0("lin", "girl", LADY, { ...jacket("#B8607C", "#8E3A5A", 1), "#E8485A": "#B8607C" }),
  });
}
HOME.temple = { x: 205, w: 8.6, d: 11, h: 5.2, door: [-10.05, -6, -Math.PI / 2] };
function buildTemple(i) {
  let { add, plane, mat, flat, M, vox, lamp } = i,
    { PI, sin, cos, hypot, floor } = Math,
    G = { glow: 1 },
    { x: X, w, d, h } = HOME.temple,
    v = M({ glow: 1 }),
    cube = (c, a, b, e, x, y, z, r = 0, o = {}) => add(new THREE.BoxGeometry(a, b, e), flat(c, G), X + x, y, z, r, { nc: 1, ...o }),
    cyl = (a, b, e, n, c, x, y, z, o) => add(new THREE.CylinderGeometry(a, b, e, n), flat(c, G), X + x, y, z, 0, { nc: 1, ...o });
  (add(plane("court", w, d), mat("court", { ...G, keep: 1 }), X, 0.02, 0, 0, { rx: -PI / 2, nc: 1 }), cube("#A8281E", 1.8, 0.02, d - 1, 0, 0.03, 0.2), cube("#C8502E", 1.5, 0.02, d - 1.3, 0, 0.034, 0.2));
  for (let [a, x, z, r] of [[w, 0, -d / 2, 0], [w, 0, d / 2, PI], [d, -w / 2, 0, PI / 2], [d, w / 2, 0, -PI / 2]]) {
    (add(new THREE.PlaneGeometry(a, h), flat("#8E2620", G), X + x, h / 2, z, r, { nc: 1 }), add(new THREE.PlaneGeometry(a, 1), flat("#5E1A18", G), X + x + sin(r) * 0.01, 0.5, z + cos(r) * 0.01, r, { nc: 1 }));
    for (let y of [1.02, 4.2]) add(new THREE.PlaneGeometry(a, 0.09), flat("#E8B84A", G), X + x + sin(r) * 0.015, y, z + cos(r) * 0.015, r, { nc: 1 });
  }
  (add(plane("ceil", w, d), mat("ceil", G), X, h, 0, 0, { rx: PI / 2, nc: 1 }), open(X - w / 2 + 0.4, X + w / 2 - 0.4, -d / 2 + 0.4, d / 2 - 0.3));
  add(plane("gate", 1.8, 2.7, { fit: 1 }), mat("gate", G), X, 1.35, d / 2 - 0.03, PI, { nc: 1 });
  for (let x of [-3.1, 3.1]) for (let z of [-3.2, 0, 3.2]) {
    (cyl(0.24, 0.24, h, 10, "#B8322A", x, h / 2, z), cyl(0.36, 0.36, 0.22, 10, "#ECEAE4", x, 0.11, z), cyl(0.28, 0.28, 0.4, 10, "#E8B84A", x, h - 0.7, z), post(X + x, z, 0.4));
    lamp(X + x * 0.62, 3.7, z);
  }
  for (let z of [-3.2, 0, 3.2]) cube("#5E1A18", w, 0.3, 0.3, 0, h - 0.3, z);
  // the Buddha, big enough to look up to
  let B = add(i.buddha, v, X, 1.35, -4.1, 0, { nc: 1 });
  B.scale.setScalar(1.45);
  for (let s of [-1, 1]) { let b = add(i.buddha, v, X + s * 2.6, 0.95, -4.5, -s * 0.2, { nc: 1 }); b.scale.setScalar(0.72); (cube("#A8281E", 1.7, 0.9, 1.3, s * 2.6, 0.45, -4.5), cube("#E8B84A", 1.74, 0.08, 1.34, s * 2.6, 0.9, -4.5)); }
  (cube("#A8281E", 3.4, 1.2, 1.9, 0, 0.6, -4.2), cube("#E8B84A", 3.5, 0.1, 2, 0, 1.2, -4.2), cube("#5E1A18", 3.42, 0.2, 1.92, 0, 0.12, -4.2), block(X - 4, X + 4, -5.5, -2.75));
  // table with candles, fruit and flowers
  (cube("#6E1A1A", 2.8, 0.86, 0.6, 0, 0.43, -2.75), cube("#8A5A38", 2.9, 0.06, 0.7, 0, 0.88, -2.75), cube("#C8323A", 2.4, 0.5, 0.02, 0, 0.6, -2.44), cube("#F6D266", 2.4, 0.05, 0.03, 0, 0.36, -2.44), block(X - 1.6, X + 1.6, -3.2, -2.35));
  for (let x of [-1.25, 1.25]) (cube("#C8323A", 0.1, 0.36, 0.1, x, 1.09, -2.75), cube("#F6A03A", 0.06, 0.1, 0.06, x, 1.32, -2.75), cube("#FCE9A0", 0.03, 0.06, 0.03, x, 1.4, -2.75));
  S.apples = add(alone({ item: "apple", n: 1 }), M({ glow: 1 }), X, 1, -2.65, 0, { nc: 1, nr: 1 });
  S.apples.visible = !1;
  S.apples.free = 1;
  for (let [x, z, c] of [[-0.8, 0, "#D03038"], [-0.66, 0.02, "#D03038"], [-0.73, 0.1, "#D03038"], [0.7, 0, "#F09030"], [0.84, 0.02, "#F09030"], [0.77, 0.1, "#F09030"]]) cube(c, 0.13, 0.13, 0.13, x, 0.98, -2.78 + z);
  // the censer in front, where the incense stands
  (cyl(0.42, 0.3, 0.44, 12, "#8A6A2E", 0, 0.74, -1.55), cyl(0.46, 0.46, 0.08, 12, "#C8962E", 0, 0.98, -1.55), cyl(0.38, 0.38, 0.02, 12, "#D8D0C0", 0, 1.03, -1.55), post(X, -1.55, 0.6));
  for (let k = 0; k < 3; k++) cyl(0.05, 0.05, 0.54, 6, "#6E541E", sin(k * 2.09) * 0.28, 0.27, -1.55 + cos(k * 2.09) * 0.28);
  for (let k = 0; k < 9; k++) (cube("#B8342E", 0.016, 0.34, 0.016, sin(k * 1.7) * 0.22, 1.2, -1.55 + cos(k * 2.3) * 0.2), cube("#FF9A4A", 0.024, 0.03, 0.024, sin(k * 1.7) * 0.22, 1.38, -1.55 + cos(k * 2.3) * 0.2));
  for (let x of [-1.3, 0, 1.3]) (cyl(0.42, 0.46, 0.16, 14, "#E8A83A", x, 0.1, 0.35), cyl(0.3, 0.3, 0.02, 14, "#C8502E", x, 0.19, 0.35));
  // a drum on the left, a bell on the right
  (cyl(0.62, 0.62, 0.8, 16, "#B8322A", -3.3, 1.35, 1.6, { rz: PI / 2 }), cyl(0.56, 0.56, 0.84, 16, "#F1E5CC", -3.3, 1.35, 1.6, { rz: PI / 2 }));
  for (let z of [1.15, 2.05]) cube("#5E2A1E", 0.7, 0.9, 0.1, -3.3, 0.45, z);
  block(X - 4.3, X - 2.7, 0.8, 2.4);
  let bell = add(i.bell.geometry, v, X + 3.3, 1.95, 1.6, 0, { nc: 1 });
  (cube("#5E2A1E", 0.12, 2.5, 0.12, 3.3, 1.25, 1), cube("#5E2A1E", 0.12, 2.5, 0.12, 3.3, 1.25, 2.2), cube("#5E2A1E", 0.14, 0.14, 1.5, 3.3, 2.5, 1.6), block(X + 2.7, X + 4.3, 0.8, 2.4));
  // banners and wish cards
  for (let x of [-1.9, 1.9]) for (let z of [-1.8, 1.4]) (cube("#E8B84A", 0.5, 0.05, 0.05, x, 4.3, z), cube(z < 0 ? "#E8A83A" : "#C8323A", 0.42, 1.8, 0.03, x, 3.4, z), cube("#F6E6B8", 0.18, 1.3, 0.04, x, 3.45, z));
  for (let k = 0; k < 24; k++) cube(k % 3 ? "#C8323A" : "#E8504A", 0.13, 0.2, 0.02, -4.1, 1.4 + floor(k / 8) * 0.34, 3.4 + (k % 8) * 0.2, PI / 2);
  cube("#6E4A2E", 0.06, 1.3, 1.8, -4.18, 1.7, 4.1);
}

// The screen around the town. Walking: the square map with the live way bottom left, the buttons in one block next to it.
// The menu: four tabs (Missions, Map, Look, Settings) over the darkened street. Also the small pictures on buttons.

// ---- small pictures: a voxel shape drawn straight onto a little canvas, without touching the game's own drawing
var PICS = {},
  // geos: shapes; ry, rx: how it is turned; at: [centre x, centre y, height] of what is seen, by itself when left out
  snapShape = (geos, { n = 40, ry = 0.4, rx = 0, at } = {}) => {
    let c = document.createElement("canvas"),
      g = c.getContext("2d"),
      [cy, sy, cx, sx] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx)],
      turn = (x, y, z) => { let a = x * cy + z * sy, b = z * cy - x * sy; return [a, y * cx - b * sx, y * sx + b * cx]; },
      lo = [1e9, 1e9],
      hi = [-1e9, -1e9];
    if (!geos.every((q) => q.attributes?.position?.array && q.index)) return "";
    if (!at) {
      for (let { attributes: { position: { array: p } } } of geos)
        for (let k = 0; k < p.length; k += 3) { let v = turn(p[k], p[k + 1], p[k + 2]); for (let d of [0, 1]) ((lo[d] = Math.min(lo[d], v[d])), (hi[d] = Math.max(hi[d], v[d]))); }
      at = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, Math.max(hi[0] - lo[0], hi[1] - lo[1]) * 1.04];
    }
    c.width = c.height = n;
    let im = g.createImageData(n, n),
      deep = new Float32Array(n * n).fill(-1e9),
      k = n / at[2];
    for (let { attributes: { position: { array: p }, normal: { array: m }, color: { array: q } }, index: { array: ix } } of geos)
      for (let i = 0; i < ix.length; i += 3) {
        let [a, b, d] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3],
          nn = turn(m[a], m[a + 1], m[a + 2]);
        if (nn[2] <= 0.01) continue;
        let [A, B, D] = [a, b, d].map((o) => { let v = turn(p[o], p[o + 1], p[o + 2]); return [(v[0] - at[0]) * k + n / 2, n / 2 - (v[1] - at[1]) * k, v[2]]; }),
          area = (B[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (B[1] - A[1]),
          light = Math.min(1.12, 0.74 + 0.22 * Math.max(0, nn[1]) + 0.3 * nn[2]);
        if (!area) continue;
        for (let y = Math.max(0, Math.floor(Math.min(A[1], B[1], D[1]))); y <= Math.min(n - 1, Math.max(A[1], B[1], D[1])); y++)
          for (let x = Math.max(0, Math.floor(Math.min(A[0], B[0], D[0]))); x <= Math.min(n - 1, Math.max(A[0], B[0], D[0])); x++) {
            let [X, Y] = [x + 0.5, y + 0.5],
              u = ((X - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (Y - A[1])) / area,
              v = ((B[0] - A[0]) * (Y - A[1]) - (X - A[0]) * (B[1] - A[1])) / area;
            if (u < -1e-3 || v < -1e-3 || u + v > 1.001) continue;
            let z = A[2] + u * (B[2] - A[2]) + v * (D[2] - A[2]),
              o = y * n + x;
            if (z <= deep[o]) continue;
            deep[o] = z;
            for (let e = 0; e < 3; e++) im.data[o * 4 + e] = Math.min(255, q[a + e] * 255 * light);
            im.data[o * 4 + 3] = 255;
          }
      }
    return (g.putImageData(im, 0, 0), c.toDataURL());
  },
  itemPic = (b) => {
    let { n, ...one } = b,
      k = JSON.stringify(one);
    return (PICS[k] ??= snapShape([alone(one)], { n: 32, ry: 0.5, rx: 0.3 }));
  },
  picImg = (src) => (src ? `<img src="${src}" alt="">` : ""),
  // ---- the big button: what you can do here
  actLabel = (h) => {
    let b = el("#act");
    ((b.hidden = !h), h && ((el("#act span").textContent = h.say), (b.dataset.long = h.say.length > 17 ? 1 : "")));
  },
  // ---- the live way on the small map: the town from above, turned so that up is where you look
  MINI = { px: 0.55, was: "", wait: 0 },
  drawMini = (dt) => {
    if (!/third|first/.test(S.mode) || (MINI.wait -= dt) > 0) return;
    MINI.wait = 0.05;
    let c = el("#way canvas"),
      k0 = +!!CITY.now, // the town you are in, whichever one the map panel shows
      town = CITY.maps[k0],
      area = CITY.areas[k0],
      [x, z] = S.home ? HOME[S.home].door : [S.x, S.z],
      way = (!S.home && NAV.path) || null,
      was = [x.toFixed(2), z.toFixed(2), S.yaw.toFixed(2), S.r.toFixed(2), way && way.length + "," + way[way.length - 1]].join();
    if (was === MINI.was || !town?.width) return;
    MINI.was = was;
    let g = c.getContext("2d"),
      [w, h] = [c.width, c.height],
      k = MINI.px * 5,
      [mx, my] = [w / 2, Math.round(h * 0.6)],
      [co, si] = [Math.cos(S.yaw), Math.sin(S.yaw)],
      on = ([a, b]) => { let [u, v] = [(a - x) * k, (b - z) * k]; return [mx + u * co - v * si, my + u * si + v * co]; };
    (g.setTransform(1, 0, 0, 1, 0, 0), (g.fillStyle = "#8C8A92"), g.fillRect(0, 0, w, h));
    (g.translate(mx, my), g.rotate(S.yaw), g.scale(k, k), g.drawImage(town, area.x0 - x, area.z0 - z, area.x1 - area.x0, area.z1 - area.z0), g.setTransform(1, 0, 0, 1, 0, 0));
    // the goal, or the edge of the screen on its side
    let mark = (at, col) => {
      let [a, b] = at.map((q, n) => Math.round(clamp(q, 8, [w, h][n] - 8)));
      ((g.fillStyle = "#3A100C"), g.fillRect(a - 7, b - 7, 14, 14), (g.fillStyle = col), g.fillRect(a - 4, b - 4, 8, 8));
    };
    if (way) {
      let col = NAV.pin ? "#3C8CFF" : "#FFD23C",
        p = way.map((q, n) => on(n ? q : [x, z]));
      ((g.lineJoin = g.lineCap = "round"), g.beginPath());
      p.forEach((q, n) => (n ? g.lineTo(...q) : g.moveTo(...q)));
      ((g.strokeStyle = "#3A100C"), (g.lineWidth = 8), g.stroke(), (g.strokeStyle = col), (g.lineWidth = 4), g.stroke());
      mark(p[p.length - 1], col);
    }
    // with a pin, the mission keeps its yellow square
    NAV.pin && arrow.visible && !S.home && mark(on([S.at[0], S.at[2]]), "#FFD23C");
    // you
    (g.translate(mx, my), g.rotate(PI - S.r + S.yaw));
    for (let [f, m] of [["#3A100C", 1.45], ["#4AA8F8", 1]]) {
      (g.beginPath(), g.moveTo(0, -9 * m), g.lineTo(7 * m, 8 * m), g.lineTo(0, 4 * m), g.lineTo(-7 * m, 8 * m), g.closePath(), (g.fillStyle = f), g.fill());
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
  },
  // ---- the menu
  TABS = { log: "Missions", map: "Map", avatar: "Your look", set: "Settings" },
  // shows the bar over the panel that is open; "" puts it away
  bar = (k) => {
    ((el("#bar").hidden = !k), (document.body.dataset.panel = k));
    if (!k) return;
    el("#bar h1").textContent = TABS[k];
    for (let t of document.querySelectorAll("#bar nav button")) t.setAttribute("aria-pressed", t.dataset.p === k);
    for (let t in TABS) t !== k && (el("#" + t).hidden = !0);
  },
  noMap = () => !!(S.race || S.clock || S.heat || S.cr || S.opn || (Q.bx.on && Q.bx.s === RB.CHASE)),
  povShow = () => {
    // on a bike the view stays behind Lin
    el("#pov").hidden = !!S.bike;
    for (let b of document.querySelectorAll("#pov button")) b.setAttribute("aria-pressed", b.dataset.v === (S.last === "first" ? "first" : "third"));
  },
  openSet = () => {
    (stopVoice(), (S.face = 0), povShow(), (el("#set").hidden = !1), bar("set"), mode("log"));
  },
  openTab = (k) => ({ log: openLog, map: openMap, avatar, set: openSet })[k]();

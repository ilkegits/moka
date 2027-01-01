// The way to the next goal: a map of the ground in squares of 50 cm, the shortest walk to the goal from every
// square at once (so it never has to be worked out again while you walk), the sign at the next corner,
// and the line on the map panel.
var NAV = { c: 0.5, x0: -182, z0: -454, w: 1030, h: 1758, clr: null, dist: null, goal: null, work: null, sign: null, next: null, aim: null, left: 0, wait: 0, html: "" },
  navCell = (x, z) => Math.floor((z - NAV.z0) / NAV.c) * NAV.w + Math.floor((x - NAV.x0) / NAV.c),
  navX = (i) => NAV.x0 + ((i % NAV.w) + 0.5) * NAV.c,
  navZ = (i) => NAV.z0 + (Math.floor(i / NAV.w) + 0.5) * NAV.c,
  // how many squares it is to the next wall (0: you cannot stand here), up to 4
  navGround = () => {
    if (NAV.clr) return;
    let { w, h, c, x0, z0 } = NAV,
      g = (NAV.clr = new Uint8Array(w * h)),
      fill = ([a, b, d, e], v) => {
        for (let k = Math.max(1, Math.ceil((d - z0) / c - 0.5)); k < h - 1 && z0 + (k + 0.5) * c < e; k++)
          for (let i = Math.max(1, Math.ceil((a - x0) / c - 0.5)); i < w - 1 && x0 + (i + 0.5) * c < b; i++) g[k * w + i] = v;
      };
    OPEN.forEach((r) => fill(r, 4));
    BLOCKS.forEach((r) => fill(r, 0));
    for (let [x, z, r] of POSTS)
      for (let k = Math.floor((z - r - z0) / c); k <= (z + r - z0) / c; k++)
        for (let i = Math.floor((x - r - x0) / c); i <= (x + r - x0) / c; i++) if (i > 0 && k > 0 && i < w && k < h && Math.hypot(x0 + (i + 0.5) * c - x, z0 + (k + 0.5) * c - z) < r) g[k * w + i] = 0;
    for (let n = 1; n < 4; n++) {
      let edge = [];
      for (let i = w + 1; i < g.length - w - 1; i++) if (g[i] > n && (g[i - 1] < n || g[i + 1] < n || g[i - w] < n || g[i + w] < n)) edge.push(i);
      edge.forEach((i) => (g[i] = n));
    }
    // gardens and temples: on a bike the way leads round them
    NAV.ban = new Uint8Array(w * h);
    for (let { box: [a, b, d, e] } of NOBIKE)
      for (let k = Math.max(1, Math.floor((d - z0) / c)); k < h && k <= (e - z0) / c; k++)
        for (let i = Math.max(1, Math.floor((a - x0) / c)); i < w && i <= (b - x0) / c; i++) NAV.ban[k * w + i] = 1;
  },
  // starts working out the walk to (x, z) from everywhere
  navStart = (x, z, bike = !1) => {
    navGround();
    let { w, clr } = NAV,
      job = { x, z, bike: !!bike, dist: new Int32Array(clr.length).fill(1e9), b: Array.from({ length: 64 }, () => []), at: 0, n: 0 },
      best = -1,
      near = 1e9;
    for (let k = -8; k <= 8; k++)
      for (let i = -8; i <= 8; i++) {
        let q = navCell(x + i * 0.5, z + k * 0.5),
          d = Math.hypot(navX(q) - x, navZ(q) - z);
        // a square in the open: a spot behind a counter must not lead into a corner nobody reaches
        if (clr[q] > 1 && d < near) ((near = d), (best = q));
      }
    if (best >= 0) ((job.dist[best] = 0), job.b[0].push(best), (job.n = 1));
    return job;
  },
  NAVCOST = [0, 9, 5, 3, 2],
  // one more square; never above 63, that is as far as the heaps in job.b reach
  navCost = (job, q, k) => (job.bike && NAV.ban[q] ? 63 : NAVCOST[NAV.clr[q]] * (k < 4 ? 5 : 7)),
  // goes on with it for so many squares; true when it is finished
  navRun = (job, many = 1e9) => {
    let { w, clr } = NAV,
      { dist, b } = job;
    while (job.n && many > 0) {
      let l = b[job.at & 63];
      if (!l.length) { job.at++; continue; }
      let i = l.pop();
      job.n--;
      if (dist[i] !== job.at) continue;
      many--;
      for (let k = 0; k < 8; k++) {
        let dx = k < 4 ? [1, -1, 0, 0][k] : k & 1 ? 1 : -1,
          dz = k < 4 ? [0, 0, 1, -1][k] : k & 2 ? 1 : -1,
          q = i + dx + dz * w;
        if (!clr[q] || (k > 3 && (!clr[i + dx] || !clr[i + dz * w]))) continue;
        let d = job.at + navCost(job, q, k);
        d < dist[q] && ((dist[q] = d), b[d & 63].push(q), job.n++);
      }
    }
    return !job.n;
  },
  // the walk from (x, z): its squares, then straightened, as [x, z]
  navPath = (job, x, z) => {
    let { w, clr } = NAV,
      { dist } = job,
      i = -1,
      near = 1e9;
    for (let k = -3; k <= 3; k++)
      for (let n = -3; n <= 3; n++) {
        let q = navCell(x + n * 0.5, z + k * 0.5),
          d = Math.hypot(navX(q) - x, navZ(q) - z);
        dist[q] < 1e9 && d < near && ((near = d), (i = q));
      }
    if (i < 0) return null;
    let cells = [i];
    while (dist[i] > 0 && cells.length < 4000) {
      let best = i,
        low = 1e9;
      for (let k = 0; k < 8; k++) {
        let dx = k < 4 ? [1, -1, 0, 0][k] : k & 1 ? 1 : -1,
          dz = k < 4 ? [0, 0, 1, -1][k] : k & 2 ? 1 : -1,
          q = i + dx + dz * w;
        if (!clr[q] || (k > 3 && (!clr[i + dx] || !clr[i + dz * w]))) continue;
        let d = dist[q] + navCost(job, i, k);
        d < low && ((low = d), (best = q));
      }
      if (dist[best] >= dist[i]) break;
      cells.push((i = best));
    }
    let round = job.bike && !NAV.ban[cells[0]] && !NAV.ban[cells[cells.length - 1]],
      free = (a, b, need) => {
        let ax = navX(a), az = navZ(a), bx = navX(b), bz = navZ(b),
          n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.3);
        for (let k = 1; k < n; k++) { let q = navCell(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n); if (clr[q] < need || (round && NAV.ban[q])) return !1; }
        return !0;
      },
      out = [[x, z]];
    for (let a = 0; a < cells.length - 1; ) {
      let b = a + 1,
        need = Math.min(2, clr[cells[a]]);
      for (let k = a + 2, miss = 0; k < cells.length && miss < 8; k++) {
        need = Math.min(need, clr[cells[k]]);
        free(cells[a], cells[k], need) ? ((b = k), (miss = 0)) : miss++;
      }
      (out.push([navX(cells[b]), navZ(cells[b])]), (a = b));
    }
    return (out.push([job.x, job.z]), out);
  },
  navLength = (p) => p.reduce((s, q, k) => (k ? s + Math.hypot(q[0] - p[k - 1][0], q[1] - p[k - 1][1]) : 0), 0),
  // how far it is from (x, z) to (a, b) through the streets
  wayLength = (a, b, x, z) => { let job = navStart(a, b, S.bike); navRun(job); return Math.max(Math.hypot(a - x, b - z), navLength(navPath(job, x, z) || [])); },
  // a point every metre
  navSteps = (p, max = 1e9) => {
    let out = [],
      left = 0;
    for (let k = 1; k < p.length && out.length < max; k++) {
      let [a, b] = [p[k - 1], p[k]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (; left < l && out.length < max; left += 1) out.push([a[0] + ((b[0] - a[0]) * left) / l, a[1] + ((b[1] - a[1]) * left) / l]);
      left -= l;
    }
    return out;
  },
  // the next place where you have to know which way: a corner, or a crossing where you go straight on
  navNext = (p) => {
    let s = navSteps(p, 130),
      dir = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]),
      bend = s.map((q, k) => (k < 2 || k > s.length - 4 ? 0 : angle(dir(q, s[Math.min(s.length - 1, k + 6)]) - dir(s[Math.max(0, k - 6)], q)))),
      turn = -1;
    for (let k = 2; k < s.length && turn < 0; k++)
      if (Math.abs(bend[k]) > 0.72) {
        turn = k;
        for (let n = k + 1; n < k + 9 && n < s.length; n++) if (bend[n] * bend[k] > 0 && Math.abs(bend[n]) > Math.abs(bend[turn]) + 0.02) turn = n;
      }
    let far = turn < 0 ? s.length : turn,
      // how far it is open to the side of the way
      open = (k) => {
        let h = dir(s[Math.max(0, k - 2)], s[Math.min(s.length - 1, k + 2)]),
          side = (e) => { for (let d = 1; d < 13; d++) if (!NAV.clr[navCell(s[k][0] + Math.cos(h) * d * e, s[k][1] - Math.sin(h) * d * e)]) return d; return 13; };
        return Math.max(side(1), side(-1)) > 12;
      };
    for (let k = 5, from = -1; k < far - 9; k++) {
      let on = open(k);
      if (on && from < 0) from = k;
      if (!on && from >= 0) {
        if (from > 5 && k - from > 1 && k - from < 13) { let m = (from + k) >> 1; return { x: s[m][0], z: s[m][1], way: "up", d: m, h: dir(s[m - 3], s[m]) }; }
        from = -1;
      }
    }
    return turn < 0 ? null : { x: s[turn][0], z: s[turn][1], way: bend[turn] > 0 ? "left" : "right", d: turn, h: dir(s[Math.max(0, turn - 6)], s[turn]) };
  },
  NAVWORD = { left: "Left", right: "Right", up: "Straight on", back: "Turn around" },
  // the big sign, yellow for a mission and blue for your own pin: three arrows, one of them is shown
  navSign = () => {
    let g = new THREE.Group(),
      up = (x, y) => (y < 9 ? Math.abs(x) <= y : Math.abs(x) < 3 && y < 19),
      left = (x, y) => (x < -1 ? Math.abs(y - 7) <= x + 9 && x > -10 : x < 6 && Math.abs(y - 7) < 3) || (x > 0 && x < 6 && y > 4 && y < 19),
      make = (on, [side, face, top, edge]) =>
        add(
          vox(
            (x, y, z) => {
              if (Math.abs(z) > 1) return 0;
              if (on(x, y)) return Math.abs(z) < 1 ? side : on(x, y - 1) ? face : top;
              for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (on(x + a, y + b)) return edge;
              return 0;
            },
            [-12, 12],
            [-3, 22],
            [-3, 3],
            6,
            { base: 20, s: 7 },
          ),
          shader({ glow: 1, keep: 1, lamp: 1, top: 1 }),
          0, 0, 0, 0,
          { nc: 1, nr: 1, to: g },
        );
    let three = (c) => ({ up: make(up, c), left: make(left, c), right: make((x, y) => left(-x, y), c) });
    ((g.m = three(["#E8B850", "#F6D266", "#FCE9A0", "#4A160E"])), (g.b = three(["#2468D8", "#3C8CFF", "#A8D2FF", "#0E2250"])));
    ((g.visible = !1), scene.add(g), (NAV.sign = g));
  },
  navIcon = (way) =>
    `<svg class="turn" viewBox="0 0 11 11" shape-rendering="crispEdges" aria-hidden="true"${way === "right" ? ' style="scale:-1 1"' : ""}><path d="${way === "back" ? "M3 0h5v1h1v1h1v9H7V4H5v3h2v1H6v1H5v1H3V9H2V8H1V7h1V2h1z" : way === "up" ? "M5 0h1v1h1v1h1v1h1v1h1v1H7v6H4V5H1V4h1V3h1V2h1V1h1z" : "M4 0v3h6v8H7V6H4v3H3V8H2V7H1V6H0V4h1V3h1V2h1V1h1z"}"/></svg>`,
  // called in every step while you walk. l: where the way has to lead (your pin, or where the yellow arrow is)
  stepNav = (dt, l) => {
    NAV.pin = !!l?.pin;
    let on = /third|first/.test(S.mode) && l && !l.rest && !S.home && !S.boat && S.told,
      goal = l && (l.to || l);
    if (!on) return ((NAV.next = NAV.aim = NAV.path = null), (NAV.html = ""));
    let [x, z] = goal.at();
    // a new goal, or somebody who walked away: work it out again, a little in every frame
    if (!NAV.work && (!NAV.goal || NAV.goal.bike !== !!S.bike || Math.hypot(NAV.goal.x - x, NAV.goal.z - z) > 4)) NAV.work = navStart(x, z, S.bike);
    if (NAV.work && navRun(NAV.work, 9000)) ((NAV.goal = NAV.work), (NAV.work = null), (NAV.wait = 0));
    if ((NAV.wait -= dt) > 0) return;
    NAV.wait = 0.2;
    let g = NAV.goal,
      p = g && Math.hypot(g.x - x, g.z - z) < 7 && navPath(g, S.x, S.z);
    NAV.path = p || null;
    if (!p) return ((NAV.next = NAV.aim = null), (NAV.html = ""));
    NAV.left = Math.round(navLength(p));
    let n = navNext(p),
      old = NAV.next;
    // the sign keeps its place while it means the same corner
    NAV.next = n && old && old.way === n.way && Math.hypot(old.x - n.x, old.z - n.z) < 5 ? { ...old, d: Math.round(Math.hypot(old.x - S.x, old.z - S.z)) } : n;
    n = NAV.next;
    let ahead = navSteps(p, 12);
    NAV.aim = NAV.left > 9 ? (n && n.d < 45 && n.d > 5 ? [n.x, n.z] : ahead[ahead.length - 1]) : null;
    // where the way goes from here, against where you look: at a corner you may have turned already
    let look = S.yaw + PI,
      near = ahead[Math.min(5, ahead.length - 1)] || [x, z],
      side = angle(Math.atan2(near[0] - S.x, near[1] - S.z) - look),
      now = Math.abs(side) > 2.1 ? "back" : Math.abs(side) > 1.2 ? (side > 0 ? "left" : "right") : n && n.d < 4 ? (Math.abs(side) < 0.6 ? "up" : side > 0 ? "left" : "right") : "";
    NAV.html = NAV.left < 4 ? "" : now === "back" ? `${navIcon(now)}${NAVWORD[now]}` : now ? `${navIcon(now)}${now === "up" ? "Straight on" : `Turn ${now} now`}` : !n ? `${navIcon("up")}${NAV.left} m` : `${navIcon(n.way)}${NAVWORD[n.way]}${n.way === "up" ? "" : ` in ${n.d} m`}`;
  },
  drawNav = (t) => {
    let g = NAV.sign,
      n = NAV.next;
    if (!g) return;
    g.visible = !!n && /third|first/.test(S.mode) && n.d < 60 && n.d > 2 && !(RC.room && S.mode === "third"); // a street sign has no place in a room
    if (!g.visible) return;
    for (let k in g.m) ((g.m[k].visible = !NAV.pin && k === n.way), (g.b[k].visible = NAV.pin && k === n.way));
    // from high up the corner can be above the picture: then the sign stands on the way there, as far as you can see
    let high = S.mode === "first" ? 2 : 2 - clamp(S.el - 0.4, 0, 1) * 1.6,
      far = 1,
      p;
    for (;; far -= 0.1) {
      let [x, z] = [S.x + (n.x - S.x) * far, S.z + (n.z - S.z) * far];
      p = v3(x, deck(x, z) + high, z);
      if (far < 0.35 || S.mode === "first" || p.clone().add(v3(0, 1, 0)).project(cam).y < 0.76) break;
    }
    // it stands ahead of him. Round a corner it can come between the lens and Lin, and there it covered half the picture
    if (S.mode === "third" && cam.position.distanceTo(p) < S.d + 0.5) return void (g.visible = !1);
    // bigger when it is far away, and leaning back when you look from above
    (g.position.copy(p), (g.position.y += (Math.floor(t * 2.5) % 2) * 0.07), g.scale.setScalar(clamp(cam.position.distanceTo(p) / 17, 0.75, 1.7)));
    g.rotation.set(-clamp(S.mode === "first" ? 0 : S.el, 0, 1.4) * 0.85, n.h + PI, 0, "YXZ");
  },
  // the line on the map panel, new every time the map opens. Gives back the corners of what it covers
  navMap = (l, from = standsAt()) => {
    let goal = l && !l.rest && !l.inn && (l.to || l);
    if (!goal) return null;
    let [x, z] = goal.at(),
      g = NAV.goal;
    if (!g || g.bike !== !!S.bike || Math.hypot(g.x - x, g.z - z) > 1) ((g = navStart(x, z, S.bike)), navRun(g), (NAV.goal = g), (NAV.work = null));
    let p = navPath(g, from[0], from[1]);
    if (!p) return null;
    let W = MAP.x1 - MAP.x0,
      H = MAP.z1 - MAP.z0,
      d = "M" + p.map(([a, b]) => `${(a - MAP.x0).toFixed(1)} ${(b - MAP.z0).toFixed(1)}`).join("L");
    el("#pins").insertAdjacentHTML("afterbegin", `<svg id="route" class="${l.pin ? "pin" : ""}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="edge" pathLength="1" d="${d}"/><path pathLength="1" d="${d}"/></svg>`);
    return { x0: Math.min(...p.map((q) => q[0])), x1: Math.max(...p.map((q) => q[0])), z0: Math.min(...p.map((q) => q[1])), z1: Math.max(...p.map((q) => q[1])), long: Math.round(navLength(p)) };
  };

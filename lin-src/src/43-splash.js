// Riding a bike off the end of a ferry pier: a fall, a splash, a cold swim, and back to the last dry place.
var SPLASH = { drops: [], rings: [] },
  SEA = -0.9,
  // is the bike going over the open end of a pier right now?
  overEdge = () => {
    if (!S.bike || S.v < 2.2 || Math.min(Math.abs(S.x - PIER.x), Math.abs(S.x - PIER.X)) > 4 || !/third|first/.test(S.mode)) return 0;
    let c = Math.cos(S.r);
    return S.z > PIER.a - 4.55 && S.z < PIER.a - 3.9 && c > 0.45 ? 1 : S.z > PIER.b + 2 && S.z < PIER.b + 2.8 && c < -0.45 ? -1 : 0;
  },
  splashAt = (x, z, big = 1) => {
    if (!SPLASH.drops.length) {
      for (let k = 0; k < 34; k++) { let s = 0.07 + (k % 4) * 0.035, m = add(new THREE.BoxGeometry(s, s, s), flat(["#F4FBFF", "#CFE8F4", "#9CCADE"][k % 3], { glow: 1 }), 0, 0, 0, 0, { nc: 1, nr: 1, to: scene }); SPLASH.drops.push({ m, t: 9 }); }
      for (let k = 0; k < 3; k++) { let m = add(new THREE.RingGeometry(0.8, 1, 22), flat("#E4F4FA", { glow: 1 }), 0, 0, 0, 0, { rx: -PI / 2, nc: 1, nr: 1, to: scene }); SPLASH.rings.push({ m, t: 9 }); }
    }
    SPLASH.drops.forEach((p, k) => {
      if (big < 1 && k > 9) return;
      let a = k * 2.4, out = (0.5 + wo(k) * 1.7) * big;
      Object.assign(p, { t: 0, x, y: SEA, z, vx: Math.cos(a) * out, vz: Math.sin(a) * out, vy: (2.6 + wo(k + 50) * 3.4) * big ** 0.5, floor: SEA });
    });
    SPLASH.rings.forEach((p, k) => Object.assign(p, { t: -k * 0.22, x, z, big }));
    (noise(0, 1500, 0.24 * big, 0.5), noise(0.08, 420, 0.2 * big, 0.7));
  },
  // the water that runs off somebody who has just climbed out
  drip = (x, z) => {
    let p = SPLASH.drops.find((q) => q.t > 3);
    p && Object.assign(p, { t: 0, x: x + (Math.random() - 0.5) * 0.4, y: 0.5 + Math.random() * 0.7, z: z + (Math.random() - 0.5) * 0.4, vx: 0, vz: 0, vy: 0, floor: 0 });
  },
  stepSplash = (dt) => {
    for (let p of SPLASH.drops) {
      if (p.t > 3) { p.m.visible = !1; continue; }
      ((p.t += dt), (p.vy -= 9.8 * dt), (p.x += p.vx * dt), (p.y += p.vy * dt), (p.z += p.vz * dt));
      p.m.visible = p.y > p.floor;
      p.m.position.set(p.x, p.y, p.z);
      p.y < p.floor && (p.t = 9);
    }
    for (let p of SPLASH.rings) {
      p.t += dt;
      p.m.visible = p.t > 0 && p.t < 1.3;
      if (p.m.visible) (p.m.position.set(p.x, SEA + 0.03, p.z), p.m.scale.setScalar((0.25 + p.t * 1.5) * p.big));
    }
    if (S.wet > 0) ((S.wet -= dt), Math.random() < dt * 9 && drip(S.x, S.z));
    // the last dry place, a few metres from the water
    let near = Math.min(Math.abs(S.x - PIER.x), Math.abs(S.x - PIER.X)) < 6 && S.z > PIER.a - 8.9 && S.z < PIER.b + 7.2;
    if (S.bike && !near && !S.boat) S.dry = [S.x, S.z, S.r, S.yaw];
  };
async function fallIn(dir) {
  let id = ++talkId,
    b = S.bike,
    pier = dir > 0 ? PIER.x : PIER.X,
    back = S.dry || [pier, dir > 0 ? PIER.a - 9.4 : PIER.b + 8.2, dir > 0 ? 0 : PI, S.yaw],
    x0 = S.x, z0 = S.z, r = S.r,
    // the gangway to the boat is in the middle
    side = Math.abs(x0 - pier) < 1.1 ? (x0 < pier ? -1 : 1) * (1.15 - Math.abs(x0 - pier)) : 0,
    el0 = S.el, t = 0, hit = 0, up = 0;
  ((S.bike = null), Object.assign(S, { v: 0, go: 0, trail: [], boat: 1, skip: 0, near: null }));
  S.last === "first" && ((S.last = "third"), Object.assign(S, EYE), (S.d = 3.4 * EYE.zoom));
  document.body.dataset.fall = 1;
  mode("ride");
  el("#act").hidden = !0;
  bellRing();
  await new Promise((done) => {
    S.sail = (dt) => {
      t += dt;
      if (id !== talkId || t > 2.9) return (S.sail = null), done();
      let k = Math.min(1, t / 0.62);
      // from higher up one sees over the edge of the pier into the water
      S.el = el0 + (Math.max(el0, 0.95) - el0) * clamp(t / 0.4, 0, 1);
      ((S.x = x0 + side * k + Math.sin(r) * k * 0.3), (S.z = z0 + dir * 1.5 * k));
      ((b.x = S.x), (b.z = S.z));
      if (!hit) {
        let y = 1.5 * k * (1 - k) * 1.6 - 1.7 * k * k;
        ((S.dip = 0.3 + y), (S.tip = 1.15 * k));
        (b.g.position.set(S.x, y, S.z), b.g.rotation.set(0, r - PI / 2, -1.1 * k, "YXZ"));
        k >= 1 && ((hit = t), splashAt(S.x, S.z));
        return;
      }
      let q = t - hit;
      b.g.position.set(S.x, -1.7 - q * 1.6, S.z);
      S.tip = 0;
      S.r = S.yaw; // up again, looking at you
      let rise = clamp((q - 0.55) / 0.35, 0, 1);
      S.dip = -2.7 + rise * 1.12 + (rise === 1 ? Math.round(Math.sin(q * 6) * 2) * 0.03 : 0);
      if (rise > 0 && !up) ((up = 1), splashAt(S.x, S.z, 0.45), speakOne("w_brr", "Lin"));
    };
  });
  delete document.body.dataset.fall;
  ((S.dip = S.tip = 0), (S.boat = 0), (S.el = el0));
  if (id !== talkId) return ((b.x = back[0]), (b.z = back[1]), (b.r = back[2] - PI / 2), b.g.position.set(b.x, 0, b.z), b.g.rotation.set(0, b.r, 0, "YXZ"));
  (cut(), Object.assign(S, { x: back[0], z: back[1], r: back[2], yaw: back[3], v: 0, bike: b, wet: 3, sh: "" }), (b.last = S.r));
  onward();
  eyesLabel();
  pop(`${ruby(LINES.w_brr.zh)} So cold!`, "<small>Brake before the end of the pier</small>");
}

// The kite on the roof: one longer mission with a short film before and after it, and the only one that goes upstairs.
// Lin borrows a ladder, climbs to the first and second floor of the bazaar behind Yu Garden and walks over its roofs.
// Q.kt: { s: 0 not yet, 1 get the ladder, 2 get the kite, 3 done; on: the arrow follows it }
// S.up is the floor he is on (0 the street), S.ky how high he is; neither is saved.
var KT_Y = [0, 3.3, 6.1, 10.89],
  KT_SIZE = 0.66,
  // where he can walk on the first and second floor: west, east, north (the railing), south (the back wall)
  KT_FLOOR = [null, [78.4, 113.4, -28.95, -25.7], [89.4, 100.2, -28.95, -25.7]],
  // the three roofs: middle, width and depth with the eaves, height of the eaves, half the ridge (see swept in 37)
  KT_ROOFS = [[83.3, 12.1, 6, 4], [94.8, 13.1, 8.8, 4.5], [107.4, 14.3, 6, 5.1]].map(([x, w, y, r]) => ({ x, w: w / 2, y, r })),
  KT_RZ = -27.25,
  KT_GIRL = [95, -33.6],
  KT_MAN = [112, -35.3],
  KT_REWARD = 40,
  // how high this roof is at x, z, or -1 beside it
  ktRoofAt = (R, x, z) => {
    let dx = Math.abs(x - R.x),
      dz = Math.abs(z - KT_RZ),
      front = 1 - dz / 2.7,
      s = Math.min(1, front, (R.w - dx) / (R.w - R.r));
    if (s < 0) return -1;
    if (dz < 0.14 && dx < R.r + 0.1) return R.y + 2.09;
    let q = Math.min(4, Math.floor(s * 5)) / 5,
      c = (front < s + 1e-6 ? dx / (R.w * (1 - s) + R.r * s) : dz / (2.7 * (1 - s) || 1)) ** 5 * (1 - s) ** 2;
    return R.y + 1.9 * (q ** 1.45 + ((q + 0.2) ** 1.45 - q ** 1.45) * (s - q) * 5) + 1.25 * c + 0.03;
  },
  // the highest thing to stand on there that is not above his knees
  ktGround = (x, z, y) => Math.max(0, ...KT_ROOFS.map((R) => ktRoofAt(R, x, z)).filter((h) => h <= y + 0.5)),
  // the three ladders: the floor below, and the way up as [x, y, z], over the railing
  KT_LADDERS = [
    { from: 0, say: "Climb up", way: [[104.8, 0, -30.1], [104.8, 4.2, -29.5], [104.8, 4.25, -29.05], [104.8, 3.3, -28.6]], rail: [[104.8, 0, -29.95], [104.8, 4.5, -29.34]] },
    { from: 1, say: "Climb up", way: [[90.5, 3.3, -28.6], [90.5, 4.25, -29.05], [90.5, 4.25, -29.55], [90.5, 7, -29.55], [90.5, 7.05, -29.05], [90.5, 6.1, -28.6]], rail: [[90.5, 3.35, -29.4], [90.5, 7.3, -29.4]] },
    { from: 2, say: "Climb onto the roof", way: [[99, 6.1, -28.6], [99, 7.05, -29.05], [99, 7.05, -29.6], [99, 8.95, -30.15], [99, 9.1, -29.6], [99, 9.52, -28.7]], rail: [[99, 6.2, -29.38], [99, 9.5, -30.2]] },
  ],
  ktOn = () => !!(Q.kt && Q.kt.on && Q.kt.s < 3),
  ktStep = (s) => {
    ((Q.kt.s = s), (Q.kt.on = s < 3 ? 1 : 0), save(), guide());
  },
  ktGo = () => {
    ((Q.kt.on = 1), (Q.fm = 0), (Q.bx.on = 0), (Q.ph.on = ""), (S.pick = null), (S.clock = null), (S.wantTo = ""), save(), onward());
  },
  ktRow = () => {
    if (!Q.intro) return "";
    let s = Q.kt.s,
      sub = s >= 3 ? "Done. The girl has her kite" : s ? "Longer mission, with a film" : `Longer mission, with a film. Earns ${KT_REWARD} yuan`;
    return `<li class="${s >= 3 ? "ok" : "on"}">${s >= 3 ? "<div>" : '<button data-go="kite">'}<span>The kite on the roof<small>${sub}</small></span>${s >= 3 ? "</div>" : "</button>"}</li>`;
  },
  ktGuide = () => {
    let s = Q.kt.s,
      up = S.up || 0;
    if (s === 0) return note("Talk to the little girl", "", "At the bazaar behind Yu Garden");
    if (s === 1) return note("Borrow a ladder", "", "The old man at the east end has one");
    note(...[["Climb up the ladder", "", "It stands at the silk shop, 丝绸店"], ["Walk to the far ladder", "", "First floor"], ["Find the way to the roof", "", "Second floor"], ["Get the kite", "", "Not too near the edge"]][up]);
  },
  // the spot the arrow points to
  ktTarget = () => {
    let s = Q.kt.s,
      up = S.up || 0;
    return spotOf(s === 0 ? "kt_girl" : s === 1 ? "kt_man" : up === 3 ? "kt_take" : "kt_up" + up);
  },
  ktCan = () => !!Q.intro && !S.cr && !S.heat && !S.opn,
  // up or down a ladder, one point after the other
  ktClimb = (k, down) => {
    let l = KT_LADDERS[k],
      way = down ? [...l.way].reverse() : l.way;
    (getOff(1), (S.near = null), (el("#act").hidden = !0), (S.climb = { way, n: 1, t: 0, to: down ? l.from : l.from + 1 }), ([S.x, S.ky, S.z] = way[0]), (S.v = 0));
  },
  ktWalk = (dt) => {
    let c = S.climb;
    if (!c) return;
    let a = c.way[c.n - 1],
      b = c.way[c.n],
      long = Math.max(0.01, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
    c.t = Math.min(1, c.t + (dt * 2.6) / long);
    [S.x, S.ky, S.z] = a.map((v, i) => v + (b[i] - v) * c.t);
    ((S.go = 1), (S.ph += dt * 1.6), (S.r = 0));
    if (c.t < 1) return;
    ding(520 + c.n * 90, 0, 0.06);
    if (++c.n < c.way.length) return (c.t = 0);
    ((S.climb = null), (S.up = c.to), c.to || (S.ky = null), (S.go = 0), guide());
  },
  // on a floor he stays behind the railing and walks round the tables; on a roof he can go anywhere, over the edge too
  ktClear = (x, z) => {
    // the upper floor of the tea house stands between the two lower roofs
    if (S.up === 3) return !(S.ky < 8.3 && x > 88.6 && x < 101 && z > -29.4 && z < -25.1);
    let f = KT_FLOOR[S.up];
    if (x < f[0] || x > f[1] || z < f[2] || z > f[3]) return !1;
    if (S.up === 1 && ((Math.min(Math.abs(x - 88.8), Math.abs(x - 100.8)) < 0.6 && z > -26.75) || (x > UP_SILK[0] - 0.4 && x < UP_SILK[1] + 0.2 && z > -26.15))) return !1;
    return UP_TABLES.every(([a, y, b]) => y !== KT_Y[S.up] || Math.abs(x - a) > 1.12 || Math.abs(z - b) > 0.6);
  },
  // his feet on the tiles; past the eaves he falls, onto a lower roof or into the street
  ktFeet = (dt) => {
    if (S.climb || S.up !== 3) return;
    let F = S.fall,
      h = ktGround(S.x, S.z, S.ky);
    if (!F) {
      if (h > S.ky - 0.55) return (S.ky = h);
      let l = Math.hypot(S.mx || 0, S.mz || 0) || 1;
      F = S.fall = { vx: ((S.mx || 0) / l) * 1.9, vz: ((S.mz || 0) / l) * 1.9, v: 0.6, top: S.ky };
      (noise(0, 500, 0.3, 0.3), (S.near = null), (el("#act").hidden = !0));
    }
    F.v -= 9.8 * dt;
    ((S.x += F.vx * dt), (S.z += F.vz * dt), (S.ky += F.v * dt), (S.go = 1), (S.ph += dt * 2.4));
    h = ktGround(S.x, S.z, S.ky + 0.3);
    if (S.ky > h) return;
    ((S.fall = null), (S.v = 0), noise(0, 130, 0.6, 0.25), h ? (S.ky = h) : ktLand());
  },
  ktLand = () => {
    let { x, z } = S;
    ktDown();
    // behind the houses is no way out: back in front of them
    walkable(x, z) && z < -29 ? 0 : (([S.x, S.z] = freeGround(clamp(x, 79, 113), -30.6)), (S.yaw = PI), cut());
    (guide(), setTimeout(() => pop("Ouch!", "<small>You fell off the roof. Stay away from the edge</small>"), 60));
  },
  // back on the street, whatever he was doing
  ktDown = () => {
    ((S.up = 0), (S.ky = null), (S.climb = null), (S.fall = null));
  },
  // ---- things: the kite and the ladders
  ktMesh = (geo, color) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })),
  ktBar = (g, color, a, b, thick) => {
    let va = new THREE.Vector3(...a),
      d = new THREE.Vector3(...b).sub(va),
      m = ktMesh(new THREE.BoxGeometry(thick, d.length(), thick), color);
    (m.position.copy(va).addScaledVector(d, 0.5), m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), g.add(m));
    return m;
  },
  ktThings = () => {
    if (S.ktg) return S.ktg;
    let kite = new THREE.Group(),
      tri = (color, pts) => {
        let g = new THREE.BufferGeometry();
        (g.setAttribute("position", new THREE.Float32BufferAttribute(pts.flatMap(([x, y]) => [x, y, 0]), 3)), kite.add(ktMesh(g, color)));
      },
      top = [0, 0.55],
      left = [-0.45, 0.08],
      right = [0.45, 0.08],
      foot = [0, -0.6],
      mid = [0, 0.08];
    (tri("#FF4438", [top, left, mid]), tri("#FFC83A", [top, mid, right]), tri("#FFC83A", [left, foot, mid]), tri("#FF4438", [mid, foot, right]));
    (ktBar(kite, "#4E1C1A", [0, 0.55, 0.01], [0, -0.6, 0.01], 0.035), ktBar(kite, "#4E1C1A", [-0.45, 0.08, 0.01], [0.45, 0.08, 0.01], 0.035));
    let tail = [1, 2, 3, 4].map((k) => {
      let m = ktMesh(new THREE.BoxGeometry(0.17, 0.07, 0.03), k % 2 ? "#3AC8E8" : "#FF4438");
      (m.position.set(0, -0.6 - k * 0.19, 0), kite.add(m));
      return m;
    });
    let string = ktMesh(new THREE.BoxGeometry(0.02, 1, 0.02), "#FFF4E2"),
      ladders = KT_LADDERS.map(({ rail: [a, b] }) => {
        let g = new THREE.Group(),
          at = (p, s) => [p[0] + s * 0.28, p[1], p[2]];
        for (let s of [-1, 1]) ktBar(g, "#B8823E", at(a, s), at(b, s), 0.09);
        for (let k = 1, n = Math.round(Math.hypot(b[1] - a[1], b[2] - a[2]) / 0.36); k < n; k++) {
          let p = a.map((v, i) => v + ((b[i] - v) * k) / n);
          ktBar(g, "#D9A45A", at(p, -1), at(p, 1), 0.06);
        }
        return g;
      }),
      // the ladder while the old man still has it
      spare = new THREE.Group();
    for (let s of [-1, 1]) ktBar(spare, "#B8823E", [s * 0.28, 0, 0], [s * 0.28, 2.9, -0.55], 0.09);
    for (let k = 1; k < 8; k++) ktBar(spare, "#D9A45A", [-0.28, k * 0.36, -k * 0.069], [0.28, k * 0.36, -k * 0.069], 0.06);
    spare.position.set(KT_MAN[0] + 0.9, 0, KT_MAN[1] - 0.45);
    scene.add(kite, string, spare, ...ladders);
    return (S.ktg = { kite, tail, string, ladders, spare });
  },
  // where the kite is, and the hand that holds its string (or none)
  ktKite = (p, hand, sway = 0, size = KT_SIZE) => {
    ktThings().kite.scale.setScalar(size);
    let { kite, tail, string } = ktThings(),
      T = S.T || 0;
    (kite.position.set(p[0] + Math.sin(T * 1.7) * sway, p[1] + Math.sin(T * 2.9) * sway * 0.5, p[2]), (kite.rotation.z = Math.sin(T * 2.2) * sway * 0.6));
    tail.forEach((m, k) => (m.position.x = Math.sin(T * 6 - k) * 0.09 * (1 + sway * 3)));
    string.visible = !!hand;
    if (!hand) return;
    let a = new THREE.Vector3(...hand),
      d = kite.position.clone().sub(a);
    (string.position.copy(a).addScaledVector(d, 0.5), string.scale.set(1, d.length(), 1), string.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  },
  KT_STUCK = [90.7, 11.3, -27.25],
  stepKite = (dt) => {
    ktWalk(dt);
    let G_ = ktThings(),
      s = Q.kt.s;
    G_.ladders.forEach((g, k) => (g.visible = s >= 2));
    G_.spare.visible = s < 2;
    if (S.film) return;
    // she holds it again when it is all over; before that it is up there
    if (s >= 3) ktKite([KT_GIRL[0] - 1.4, 4.6, KT_GIRL[1] + 0.6], [KT_GIRL[0] - 0.2, 0.7, KT_GIRL[1]], 0.5);
    else ktKite(KT_STUCK, null, 0.02);
    G_.kite.visible = s === 1 || s === 2 || s >= 3;
    if (S.ktp || !FOLK.kt_girl) return;
    S.ktp = 1;
    (putActor("kt_girl", ...KT_GIRL, 0), putActor("kt_man", ...KT_MAN, 0));
  },
  // ---- the films
  ktFilm = async (shots) => {
    let id = (S.film = {}),
      box = el("#film"),
      run = () => S.film === id && !id.skip;
    (getOff(1), (S.near = null), (el("#act").hidden = !0), mode("film"), (box.hidden = !1), (el("#fskip").onclick = () => ((id.skip = 1), hush())));
    for (let shot of shots) {
      if (!run()) break;
      let line = shot.line && LINES[shot.line],
        said = !line,
        t = 0,
        was = performance.now(),
        need = shot.sec || 3;
      ((S.fnear = shot.near), cut(), (el("#fline").innerHTML = line ? `${ruby(line.zh)}<small>${line.en}</small>` : shot.text || ""), shot.start?.());
      line && speakOne(shot.line, shot.who || null).then(() => (said = !0));
      // the shot lasts its time, and longer if the sentence is not over
      while (run() && (t < need || (!said && t < need + 4))) {
        let k = Math.min(1, t / need),
          e = k * k * (3 - 2 * k),
          mix = (a, b) => (b ? a.map((v, i) => v + (b[i] - v) * e) : a);
        (shot.do?.(e), (S.cam = mix(shot.cam, shot.cam2)), (S.look = mix(shot.look, shot.look2)), (S.seeLin = 1));
        // real time and a step for every picture, so the camera glides
        await wait(8);
        let now = performance.now();
        ((t += Math.min(0.1, (now - was) / 1000)), (was = now));
      }
    }
    (hush(), (S.fnear = 0), (S.seeLin = 0), (box.hidden = !0), (S.film = null));
  },
  // the kite flies, the string breaks, it lands on the highest roof
  ktBefore = () => {
    let [gx, gz] = KT_GIRL,
      high = [gx - 1.2, 6.4, gz + 0.8],
      hand = [gx - 0.2, 0.75, gz],
      face = (id, x, z) => putActor(id, ...(id === "kt_girl" ? KT_GIRL : KT_MAN), Math.atan2(x - (id === "kt_girl" ? gx : KT_MAN[0]), z - (id === "kt_girl" ? gz : KT_MAN[1]))),
      at = [...high],
      fly = (p, h, sway) => {
        (at.splice(0, 3, ...p), (ktThings().kite.visible = !0), ktKite(p, h, sway));
      };
    return ktFilm([
      { sec: 3.4, line: "KT_see", who: "kt_girl", start: () => (Object.assign(S, { x: gx + 1, z: gz + 0.7, r: -PI * 0.6 }), face("kt_girl", gx + 3, gz - 2)), cam: [gx + 2.6, 1.3, gz - 4], cam2: [gx + 2.1, 1.2, gz - 3.4], look: [gx - 0.5, 2.1, gz + 0.3], look2: [gx - 0.8, 3, gz + 0.5], do: () => fly(high, hand, 0.45) },
      {
        sec: 7,
        line: "KT_snap",
        who: "kt_girl",
        start: () => [880, 440].forEach((f, k) => ding(f, k * 0.12, 0.2)),
        near: 4,
        cam: [gx + 3.5, 7.5, gz - 0.4],
        cam2: [gx + 0.5, 12.4, gz + 0.2],
        look: high,
        look2: KT_STUCK,
        do: (k) => fly(high.map((v, i) => v + (KT_STUCK[i] - v) * k + (i === 1 ? Math.sin(k * PI) * 2.2 : 0)), null, 0.6 * (1 - k)),
      },
      { sec: 2.6, cam: [KT_STUCK[0] + 2.6, 12.6, -31], cam2: [KT_STUCK[0] + 1.5, 12, -29.6], look: KT_STUCK, do: () => fly(KT_STUCK, null, 0.04) },
      { sec: 3.2, line: "KT_roof", who: "kt_girl", start: () => face("kt_girl", gx + 0.9, gz - 2), cam: [gx + 0.9, 1.15, gz - 2.1], cam2: [gx + 0.5, 1.05, gz - 1.35], look: [gx, 0.85, gz], do: () => fly(KT_STUCK, null, 0.02) },
      { sec: 3.2, line: "KT_clue", who: "kt_girl", start: () => face("kt_man", KT_MAN[0] - 2, KT_MAN[1] + 3), cam: [KT_MAN[0] - 2.4, 1.8, KT_MAN[1] + 3.4], cam2: [KT_MAN[0] - 1.3, 1.5, KT_MAN[1] + 2.4], look: [KT_MAN[0] + 0.45, 1.1, KT_MAN[1]] },
    ]);
  },
  // he holds it up on the roof, she gets it back, it flies again
  ktAfter = () => {
    let [gx, gz] = KT_GIRL,
      x = KT_STUCK[0] + 0.7,
      held = [x + 0.55, KT_Y[3] + 1.1, -27.4],
      home = [gx + 0.75, 0, gz + 0.1],
      hand = [gx - 0.2, 0.75, gz];
    return ktFilm([
      { sec: 3.4, line: "KT_got", who: "lin", start: () => (Object.assign(S, { x, z: -27.25, ky: KT_Y[3], r: PI * 0.85 }), ktKite(held, null, 0)), cam: [x + 3, 12, -31.4], cam2: [x + 1, 12.4, -31], look: [x + 0.35, 11.7, -27.25], do: () => ktKite(held, null, 0.03) },
      {
        sec: 3.6,
        line: "KT_back",
        who: "kt_girl",
        start: () => {
          ktDown();
          Object.assign(S, { x: home[0], z: home[2], r: -PI / 2 });
          putActor("kt_girl", gx, gz, PI / 2);
          [659, 784, 1047, 1319].forEach((f, k) => ding(f, k * 0.09));
        },
        cam: [gx + 0.6, 1.5, gz - 3.3],
        cam2: [gx + 0.4, 1.2, gz - 2.4],
        look: [gx + 0.35, 0.8, gz],
        do: () => ktKite([gx + 0.3, 1.6, gz + 0.3], null, 0.01, 0.42),
      },
      { sec: 7, near: 3.5, cam: [gx + 2.6, 0.9, gz - 3.6], cam2: [gx + 4, 13, gz - 0.6], look: [gx, 1.6, gz], look2: [gx - 2, 8, gz + 4], do: (k) => ktKite([gx - 2.6 * k, 1.4 + 9 * k, gz + 4 * k], hand, 0.5 * k) },
    ]);
  },
  // ---- the two people
  ktGirlTalk = async (i, spot) => {
    let c = { i, who: "kt_girl", spot };
    note("The kite on the roof", "", "The little girl needs help");
    if (!(await ask(c, ["KT_hi"], "okw noprob cant", any))) return;
    bxOut();
    ((Q.kt.s = 1), ktGo());
    await ktBefore();
    onward();
  },
  ktManTalk = async (i, spot) => {
    let c = { i, who: "kt_man", spot };
    note("Borrow the ladder", "", "Say yes, please");
    if (!(await ask(c, ["KT_ask"], "yesw okw thanksw", any))) return;
    if (!(await tell(c, "KT_care"))) return;
    ((Q.kt.s = 2), bxOut(), ktGo());
    // show where it stands, so nobody has to look for it
    let [x, , z] = KT_LADDERS[0].way[0];
    await ktFilm([{ sec: 3, text: "The ladder stands at the silk shop", cam: [x + 5, 2.1, z - 4.2], cam2: [x + 2.2, 1.9, z - 4.4], look: [x, 2.2, z + 0.6] }]);
    ((S.yaw = Math.atan2(S.x - x, S.z - z)), onward());
  },
  ktTake = async () => {
    onward();
    await ktAfter();
    // if the film was skipped before he came down
    (ktDown(), Object.assign(S, { x: KT_GIRL[0] + 0.75, z: KT_GIRL[1] + 0.1, r: -PI / 2, yaw: 0 }), putActor("kt_girl", ...KT_GIRL, PI / 2));
    ((Q.kt.s = 3), (Q.kt.on = 0), onward(), pay(KT_REWARD));
    setTimeout(() => pop("The kite is back", `<small>Mission done. +${KT_REWARD} yuan</small>`), 1800);
  };
Q.kt ||= { s: 0, on: 0 };
NPC.kt_girl = { n: "Little girl", k: "girl" };
NPC.kt_man = { n: "Ladder man", k: "grandpa" };
BX_LOOKS.kt_girl = { hair: "girl", body: jacket("#F2A0B4", "#D9788F"), head: {}, arm: ["#F2A0B4", "#D9788F"], leg: ["#4A6AA8", "#38528A", "#2A2620"], small: 0.74 };
BX_LOOKS.kt_man = { hair: "uncle", body: jacket("#6E7A5A", "#535E42"), head: {}, arm: ["#6E7A5A", "#535E42"], leg: ["#4A4640", "#34312C", "#2A2620"] };
SPOTS.push(
  { id: "kt_girl", say: "Talk to the girl", extra: 1, r: 1.6, when: () => Q.kt.s === 0 && ktCan(), at: () => KT_GIRL, talk: (i) => ktGirlTalk(i, spotOf("kt_girl")) },
  { id: "kt_man", say: "Borrow the ladder", extra: 1, r: 1.6, when: () => Q.kt.s === 1 && ktCan(), at: () => KT_MAN, talk: (i) => ktManTalk(i, spotOf("kt_man")) },
  { id: "kt_take", say: "Take the kite", extra: 1, up: 3, high: KT_Y[3], r: 1.4, when: () => Q.kt.s === 2 && !S.climb && !S.fall, at: () => [KT_STUCK[0] + 0.2, -27.25], act: ktTake },
  ...KT_LADDERS.flatMap((l, k) => {
    let low = [l.way[0][0], l.way[0][2]],
      top = [l.way[l.way.length - 1][0], l.way[l.way.length - 1][2]];
    return [
      { id: "kt_up" + k, say: l.say, extra: 1, up: l.from, high: KT_Y[l.from], r: 1.2, when: () => Q.kt.s >= 2 && ktCan() && !S.climb, at: () => low, act: () => ktClimb(k) },
      { id: "kt_down" + k, say: "Climb down", extra: 1, up: l.from + 1, high: l.way[l.way.length - 1][1], r: 1.1, when: () => !S.climb && !S.fall, at: () => top, act: () => ktClimb(k, 1) },
    ];
  }),
);

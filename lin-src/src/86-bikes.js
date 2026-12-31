var BUILT = {};
// Shared bikes, the ferry across the river, and the view from the Pearl Tower.
var BIKE_SPEED = 9.6,
  bikeGeo = {},
  nearestBike = () => {
    let best = null,
      d = 1e9;
    for (let b of BIKES) {
      if (b.lock && b.lock()) continue;
      let q = (b.x - S.x) ** 2 + (b.z - S.z) ** 2;
      q < d && ((d = q), (best = b));
    }
    return best;
  },
  bellRing = () => [2093, 2637].forEach((f, n) => ding(f, n * 0.09, 0.07)),
  eyesLabel = () => {
    el("#eyes span").textContent = S.mode === "ride" ? "Skip" : S.mode === "view" ? "Go down" : S.bike ? "Get off" : S.last === "first" ? "Third person" : "First person";
    el("#eyes").dataset.on = S.mode === "ride" || S.mode === "view" || S.bike ? 1 : "";
  },
  getOn = () => {
    let b = nearestBike();
    if (!b || S.bike) return onward();
    if (S.last === "first") ((S.last = "third"), Object.assign(S, EYE));
    let cost = b.mine ? 0 : Math.min(1, Q.money);
    ((Q.money -= cost), (b.mine = 1), (S.bike = b), Object.assign(S, { x: b.x, z: b.z, r: b.r + PI / 2, v: 0, told: 1 }));
    (save(), bellRing(), speakOne("bike_on", "Lin"), pop(`${ruby(LINES.w_unlock.zh)} Unlocked`, `<small>${cost ? "1 yuan. " : ""}Ride like you walk. Get off anywhere.</small>`));
    onward();
    did("bike");
    eyesLabel();
  },
  getOff = (quiet) => {
    let b = S.bike;
    if (!b) return;
    S.bike = null;
    // step off to the side that has room
    ((b.x = S.x), (b.z = S.z), (b.r = S.r - PI / 2));
    b.g.position.set(b.x, deck(b.x, b.z), b.z);
    b.g.rotation.set(0, b.r, 0, "YXZ");
    for (let [a, d] of [[1.57, 0.75], [-1.57, 0.75], [PI, 1], [0, 1], [1.57, 0.5], [-1.57, 0.5]]) {
      let x = S.x + Math.sin(S.r + a) * d,
        z = S.z + Math.cos(S.r + a) * d;
      if (walkable(x, z)) {
        ((S.x = x), (S.z = z));
        break;
      }
    }
    ((S.v = 0), eyesLabel(), (S.sh = ""));
    quiet || (ding(1319, 0, 0.06), speakOne("bike_off", "Lin"));
  },
  stepBike = () => {
    if (!S.bike) return;
    let b = S.bike;
    (b.g.position.set(S.x, deck(S.x, S.z), S.z), b.g.rotation.set(clamp(angle(S.r - (b.last ?? S.r)) * 1.4, -0.22, 0.22), S.r - PI / 2, 0, "YXZ"), (b.last = (b.last ?? S.r) + angle(S.r - (b.last ?? S.r)) * 0.2));
  };
for (let id of ["blue", "yellow"]) bikeGeo[id] = null;

// ---- the ferry. dir 1 goes to Pudong, -1 comes back
async function ferry(dir) {
  if (dir > 0 && !Q.ticket) {
    pop("You need a ticket", "<small>Ask the lady in the blue ticket hut.</small>");
    return onward();
  }
  let id = ++talkId,
    T = 15,
    from = dir > 0 ? PIER.a : PIER.b,
    to = dir > 0 ? PIER.b : PIER.a;
  let [x0, x1] = dir > 0 ? [PIER.x, PIER.X] : [PIER.X, PIER.x];
  (getOff(1), Object.assign(S, { home: null, x: x0 + 0.4, z: from, r: dir > 0 ? 0 : PI, yaw: dir > 0 ? PI - 0.62 : 0.3, el: 0.16, zoom: 1.35, v: 0, lie: 0.17, trail: [], boat: 1 }));
  FERRY.position.set(x0, FERRY.position.y, from);
  cut();
  mode("ride");
  eyesLabel();
  dir > 0 && (Q.ticket = 0);
  save();
  note(dir > 0 ? "On the ferry to Pudong" : "On the ferry to the Bund", "Slide to look around");
  hornSound();
  speakOne("ferry_go", "Voice");
  let t = 0,
    last = performance.now();
  S.skip = 0;
  await new Promise((done) => {
    S.sail = (dt) => {
      t += dt / T;
      if (S.skip || t >= 1 || id !== talkId) return (S.sail = null), done();
      let k = t * t * (3 - 2 * t);
      // out into the river first, then along it, then in
      let u = clamp((k - 0.12) / 0.76, 0, 1);
      u = u * u * (3 - 2 * u);
      (FERRY.position.set(x0 + (x1 - x0) * u, FERRY.position.y, from + (to - from) * k), (S.x = FERRY.position.x + 0.4));
      FERRY.rotation.z = Math.sin(t * 21) * 0.012;
      S.z = FERRY.position.z;
      wavesSound(dt);
    };
  });
  if (id !== talkId) return;
  FERRY.position.set(x1, FERRY.position.y, to);
  FERRY.rotation.z = 0;
  ((S.boat = 0), (S.lie = 0));
  land(x1, dir > 0 ? PIER.b + 5.5 : PIER.a - 5.9, dir > 0 ? PI : 0);
  eyesLabel();
  dir > 0 && did("ferry");
  speakOne(dir > 0 ? "ferry_end" : "ferry_back", "Voice");
}
var hornSound = () => [110, 138].forEach((f) => {
    if (!AC || AC.state !== "running") return;
    let o = AC.createOscillator(),
      g = AC.createGain(),
      a = AC.currentTime;
    ((o.type = "sawtooth"), (o.frequency.value = f), g.gain.setValueAtTime(0, a), g.gain.linearRampToValueAtTime(0.05, a + 0.15), g.gain.setValueAtTime(0.05, a + 0.9), g.gain.exponentialRampToValueAtTime(5e-4, a + 1.5), o.connect(g).connect(AC.destination), o.start(a), o.stop(a + 1.6));
  }),
  wavesSound = (dt) => {
    S.wave = (S.wave || 0) - dt;
    S.wave < 0 && ((S.wave = 1.7), noise(0, 420, 0.12, 1.6));
  };

// ---- up in the tower
async function viewTop() {
  let id = ++talkId;
  (getOff(1), cut(), Object.assign(S, { yaw: 0.05, el: 0.16, boat: 0 }));
  mode("view");
  eyesLabel();
  note("At the top of the Oriental Pearl", "Slide to look around");
  did("tower");
  [523, 659, 784, 1047].forEach((f, n) => ding(f, n * 0.16));
  S.skip = 0;
  // the rooms stand far away in the east, where nobody should see them from up here
  let rooms = scene.children.filter((o) => { let b = o.visible && !o.isLight && new THREE.Box3().setFromObject(o); return b && inRooms(b.min.x, b.max.z); });
  rooms.forEach((o) => (o.visible = !1));
  while (id === talkId && !S.skip) await wait(120);
  rooms.forEach((o) => (o.visible = !0));
  if (id === talkId) (land(199, 28.6, 0), eyesLabel());
}
async function ticketLady(i) {
  note("Take the ferry", "One ticket is 2 yuan", `You have ${Q.money} yuan`);
  menu([["Words", "ferryw yesw ticketw scan cash"], ["Say", "hi thanksw byew"]], "Words");
  if (Q.ticket) return await speak(["T_f"]), await wait(300), i() && leave();
  let say = ["T_a"],
    pay = 0;
  for (;;) {
    let heard = await listen(i, speak(say));
    if (!i()) return;
    let t = understand(heard),
      z = heard.join("|");
    if (t.has("bye")) return (el("#talk").hidden = !0), await speak(["G_bye"]), i() && leave();
    if (/票|浦东|坐船|对面|明珠/.test(z) || (!pay && t.has("yes", "want") && !t.noun)) {
      if (/扫|码|现金|微信|支付/.test(z)) pay = 1;
      else if (!pay) {
        ((pay = 1), (say = ["T_b"]));
        continue;
      }
    }
    if (pay && (/扫|码|现金|微信|支付|手机|给你|卡/.test(z) || t.has("yes"))) {
      let free = Q.money < 2;
      free || (Q.money -= 2);
      ((Q.ticket = 1), save(), ding(988), ding(1319, 0.1), (el("#talk").hidden = !0));
      await speak([free ? "T_e" : "T_c"]);
      return await wait(250), i() && leave();
    }
    let x = answer("ticket", heard);
    say = t.has("no") ? ["T_d"] : [...(x || ["G_huh"]), pay ? "T_b" : "T_a"];
    if (t.has("again")) say = [pay ? "T_b" : "T_a"];
  }
}
async function towerGuide(i) {
  note("The Oriental Pearl Tower", "468 metres high");
  menu([["Words", "yesw goup nothanks"], ["Say", "hi thanksw byew"]], "Words");
  let say = ["Gd_a"];
  for (;;) {
    let heard = await listen(i, speak(say));
    if (!i()) return;
    let t = understand(heard);
    if (/上去|看看|想上|塔/.test(heard[0]) || (t.has("yes", "want") && !t.has("no"))) {
      ((el("#talk").hidden = !0), await speak(["Gd_b"]));
      if (i()) (closeMic(), (el("#box").hidden = !0), viewTop());
      return;
    }
    if (t.has("bye", "no")) return (el("#talk").hidden = !0), await speak(["Gd_c"]), i() && leave();
    say = t.has("again") ? ["Gd_a"] : [...(answer("tower", heard) || ["G_huh"]), "Gd_a"];
  }
}
// ---- the railway station: a ticket to Beijing (one way, to the palace) or to Suzhou (there and back)
async function railLady(i) {
  note("The railway station", "Beijing or Suzhou, 10 yuan", `You have ${Q.money} yuan`);
  menu([["Words", "suzhouw beijingw trainticket scan cash"], ["Say", "hi yesw nothanks byew"]], "Words");
  if (Q.train || Q.su) return await speak(["R_f"]), await wait(300), i() && leave();
  let say = ["R_a2"],
    pay = 0; // 1: Beijing, 2: Suzhou
  for (;;) {
    let heard = await listen(i, speak(say));
    if (!i()) return;
    let t = understand(heard),
      z = heard.join("|"),
      paid = /扫|码|现金|微信|支付|手机|给你|卡/.test(z);
    if (t.has("bye") || (t.has("no") && !/北京|苏州|票/.test(z))) return (el("#talk").hidden = !0), await speak(["R_d"]), i() && leave();
    if (/苏州|su ?zhou/i.test(z) && !paid) {
      ((pay = 2), (say = ["R_h"]));
      continue;
    }
    if (/杭州|hang ?zhou/i.test(z)) {
      ((pay = 0), (say = ["R_g"]));
      continue;
    }
    if (!paid && (/北京/.test(z) || (!pay && /bei ?jing/i.test(z)))) {
      ((pay = 1), (say = ["R_b"]));
      continue;
    }
    if (!pay && (paid || /票|坐火车/.test(z) || (t.has("yes", "want") && !t.noun))) {
      say = ["R_i"];
      continue;
    }
    if (paid || (pay && t.has("yes"))) {
      let free = Q.money < 10;
      free || (Q.money -= 10);
      ((Q[pay === 2 ? "su" : "train"] = 1), save(), ding(988), ding(1319, 0.1), (el("#talk").hidden = !0));
      await speak([free ? "R_e" : pay === 2 ? "R_j" : "R_c"]);
      return await wait(250), i() && leave();
    }
    let ask = pay ? (pay === 2 ? "R_h" : "R_b") : "R_i";
    say = t.has("again") ? [ask] : [...(answer("rail", heard) || ["G_huh"]), ask];
  }
}
async function trainRide() {
  if (!Q.train) {
    pop("You need a ticket", "<small>Ask at the ticket desk in the hall.</small>");
    return onward();
  }
  let id = ++talkId;
  (getOff(1), Object.assign(S, { x: 272, z: -268.1, r: -PI / 2, yaw: 1.05, el: 0.2, zoom: 2.4, d: 3.4 * 2.4, v: 0, lie: 0.3, trail: [], boat: 1, rails: 1, skip: 0 }));
  (cut(), mode("ride"), eyesLabel(), (Q.train = 0), save());
  note("On the train to Beijing");
  (hornSound(), speakOne("train_go", "Voice"));
  let t = 0;
  await new Promise((done) => {
    S.sail = (dt) => {
      t += dt;
      if (S.skip || t > 8 || id !== talkId) return (S.sail = null), done();
      let k = Math.max(0, t - 2.4) ** 2 * 1.15;
      ((TRAIN.position.x = 272 - k), (S.x = 272 - k));
      Math.floor(t * 7) !== S.clack && ((S.clack = Math.floor(t * 7)), t > 2.4 && noise(0, 180, 0.07, 0.09));
    };
  });
  ((S.boat = 0), (S.lie = 0), (S.rails = 0));
  if (id !== talkId) return;
  (land(0, -12, 0), eyesLabel(), did("train"), pop("Beijing", "<small>The palace is right in front of you</small>"), speakOne("train_end", "Voice"));
}
SPOTS.push(
  { id: "bike", say: "Unlock a bike", extra: 1, bike: 1, r: 1.05, at: () => { let b = nearestBike(); return b ? [b.x, b.z] : [0, -99]; }, act: getOn },
  { id: "ferry", say: "Board the ferry", extra: 1, r: 1.6, at: () => [PIER.x, PIER.a - 4.9], act: () => ferry(1) },
  { id: "ferry2", say: "Go back by ferry", extra: 1, r: 1.6, at: () => [PIER.X, PIER.b + 4.7], act: () => ferry(-1) },
  { id: "ticket", say: "Buy a ferry ticket", extra: 1, r: 1.35, at: () => [216.4, -26.7], cam: [216.3, 1.44, -26.45], look: [216.4, 0.92, -24.4], talk: ticketLady },
  { id: "tower", say: "Go up the tower", extra: 1, r: 1.7, at: () => whereIs("guide"), talk: towerGuide },
);

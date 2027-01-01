// Taxis. Stop one in the street, or take the one that waits on the Bund, and say where you want to go.
// The driver who waits has a small job too (54).
var TAXI = { car: null, who: "driver", phase: "", t: 0, stand: null },
  STANDAT = [14, 54.4],
  // where the driver knows the way to: the word people say (85) and the name on the map
  CABTO = {
    tea: "Tea shop", bun: "Buns", fruit: "Fruit", cloth: "Clothes", super: "Supermarket", cafe: "Cafe", bake: "Bakery", flower: "Flowers", paper: "Books", yu: "Yu Garden", bund: "The Bund", pier: "Ferry",
    pearl: "Pearl Tower", temple: "Temple", palace: "Palace", anfu: "Anfu Road", park: "Park", station: "Railway station", hot: "Hot pot", office: "Office", bridge: "Waibaidu Bridge", cv: "Shop", jingan: "Jing'an Temple", nanjing: "Nanjing Road", huaihai: "Huaihai Road", wukang: "Wukang Mansion", lujiazui: "Skyscrapers", people: "People's Square",
  },
  roundOfWay = (c) => c.way.length * LANE_STEP,
  // metres along the way from where the car is to s
  gapTo = (c, s) => (((s - c.s) % roundOfWay(c)) + roundOfWay(c)) % roundOfWay(c),
  // a taxi that comes to you and can still stop
  nearTaxi = () => {
    if (TAXI.car || inRace() || S.bike || S.home || S.boat || !/third|first/.test(S.mode)) return null;
    let best = null, d = 14;
    for (let c of CARS) {
      if (!c.taxi) continue;
      let dx = S.x - c.x, dz = S.z - c.z,
        far = Math.hypot(dx, dz),
        on = dx * Math.sin(c.r) + dz * Math.cos(c.r);
      if (far < d && on > (c.v * c.v) / 7 - 2 && Math.abs(dx * Math.cos(c.r) - dz * Math.sin(c.r)) < 6.5) ((best = c), (d = far));
    }
    return best;
  },
  HALT = { lit: 1 }, // it brakes for this as softly as for a light
  hailTaxi = () => {
    let c = nearTaxi();
    if (!c) return onward();
    let on = (S.x - c.x) * Math.sin(c.r) + (S.z - c.z) * Math.cos(c.r);
    Object.assign(TAXI, { car: c, who: "cabby", phase: "come", t: 0 });
    c.halt = c.s + Math.max(on - 0.6, (c.v * c.v) / 6.6 + 0.2);
    (speakOne("w_taxiw", "Lin"), pop(ruby(LINES.w_taxiw.zh), "<small>The taxi stops for you</small>"));
  },
  freeTaxi = () => {
    TAXI.car && (TAXI.car.halt = null);
    FOLK.cabby.position.set(-300, 0, 0);
    TAXI.stand && (TAXI.stand.visible = !0);
    Object.assign(TAXI, { car: null, who: "driver", phase: "", t: 0 });
    S.sh = "";
  },
  // the driver gets out on the side of the pavement, you stand in front of him
  atDoor = (c) => {
    let rx = -Math.cos(c.r), rz = Math.sin(c.r),
      fx = Math.sin(c.r), fz = Math.cos(c.r),
      x = c.x + rx * 1.35 + fx * 0.5, z = c.z + rz * 1.35 + fz * 0.5,
      f = FOLK.cabby;
    (f.position.set(x, 0, z), (f.rotation.y = Math.atan2(rx, rz)));
    for (let [a, b] of [[0.95, 0], [0.9, 0.6], [0.9, -0.6], [0.5, 1], [0.5, -1.1], [0.2, 1.5], [0.2, -1.6], [1.5, 0], [0, 2.4], [0, -2.6]]) {
      let u = x + rx * a + fx * b, v = z + rz * a + fz * b;
      if (walkable(u, v)) { ((S.x = u), (S.z = v), (S.r = Math.atan2(x - u, z - v))); break; }
    }
    // no room beside the car: never leave him standing on the road's edge or in the water
    walkable(S.x, S.z) || ([S.x, S.z] = freeGround(x, z));
  },
  CABBY = { id: "cabby", at: () => whereIs(TAXI.who), talk: (i) => (TAXI.fee ? payTaxi(i) : taxiTalk(i)) },
  stepTaxi = (dt) => {
    let c = TAXI.car;
    if (!c) return TAXI.phase === "stand" && /third|first/.test(S.mode) && freeTaxi();
    TAXI.t += dt;
    if (TAXI.phase === "come") {
      if (Math.hypot(c.x - S.x, c.z - S.z) > 17 || TAXI.t > 9 || S.home || S.bike || !/third|first/.test(S.mode)) return freeTaxi();
      if (c.v < 0.05 && TAXI.t > 0.6) {
        ((TAXI.phase = "talk"), atDoor(c), meet(CABBY));
      }
    } else if (/third|first/.test(S.mode)) freeTaxi();
  };
async function taxiTalk(i) {
  note("Take a taxi", "Say where you want to go", Q.free ? "This ride is free" : `You have ${Q.money} yuan`);
  menu([["Places", "p_p_bund p_p_yu p_p_pearl p_p_station p_p_jingan p_p_nanjing p_p_people p_p_huaihai p_p_wukang p_p_lujiazui p_p_temple p_p_palace p_p_anfu p_p_park p_p_office p_p_hot"], ["Say", "p_goto hi thanksw byew"]], "Places");
  let say = ["TX_hi"];
  if (Q.debt) {
    let c = { i, who: "cabby" };
    if (!(await ask(c, ["TX_owe", "TX_double"], "sorryw scan cash okw", (z, a, t) => (paysNow(z) || t.has("yes") ? "ok" : ""), "TX_double"))) return;
    if (Q.money < 20) return (el("#talk").hidden = !0), await speak(["TX_no"]), i() && leave();
    ((Q.money -= 20), (Q.debt = 0), save(), ding(988));
    menu([["Places", "p_p_bund p_p_yu p_p_pearl p_p_station p_p_jingan p_p_nanjing p_p_people p_p_huaihai p_p_wukang p_p_lujiazui p_p_temple p_p_palace p_p_anfu p_p_park p_p_office p_p_hot"], ["Say", "p_goto hi thanksw byew"]], "Places");
    say = ["TX_where"];
  }
  for (;;) {
    let heard = await listen(i, speak(say));
    if (!i()) return;
    let t = understand(heard),
      to = PLACES.find((p) => p[0] === CABTO[t.place.slice(2)]);
    if (to) {
      let [x, z] = placeOf(to);
      if (Math.hypot(x - S.x, z - S.z) < 24) { say = ["TX_near"]; continue; }
      (el("#talk").hidden = !0);
      await speak(["TX_go"]);
      return i() && taxiRide(to);
    }
    if (t.has("bye") || (t.has("no") && !t.noun)) return (el("#talk").hidden = !0), await speak(["TX_no"]), i() && leave();
    say = t.has("again") ? ["TX_where"] : [...(answer("cabby", heard) || ["G_huh"]), "TX_where"];
  }
}
var placeOf = (p) => (typeof p[3] === "string" ? SPOTS.find((s) => s.id === p[3]).at() : [p[3], p[4]]),
  // puts a car on its way at s, or a little before it when somebody is there
  putCar = (c, s) => {
    let n = roundOfWay(c);
    for (let k = 0; k < 30; k++) {
      let u = (((s - k * 1.5) % n) + n) % n,
        p = c.way[Math.floor(u / LANE_STEP) % c.way.length];
      if (CARS.some((o) => o !== c && Math.hypot(o.x - p.x, o.z - p.z) < 5)) continue;
      return (c.s = u), placeCar(c), !0;
    }
    return !1;
  },
  // the place on its way from which it is the shortest walk to the goal, not on a crossing
  kerbFor = (c, job) => {
    let best = -1, low = 1e9;
    c.way.forEach((p, k) => {
      if (k % 4) return;
      let q = navCell(p.x - Math.cos(p.r) * 2.1, p.z + Math.sin(p.r) * 2.1),
        d = NAV.clr[q] ? job.dist[q] : 1e9;
      d < low && c.way.stops.every(([s]) => Math.abs(s - k * LANE_STEP) > 5) && ((low = d), (best = k));
    });
    return [best * LANE_STEP, low];
  };
async function taxiRide(to) {
  let id = ++talkId,
    [x, z] = placeOf(to),
    job = navStart(x, z);
  navRun(job);
  let far = job.dist[navCell(S.x, S.z)],
    c = TAXI.car,
    cars = CARS.filter((q) => q.taxi),
    from = TAXI.car ? null : [STANDAT[0] + 4, STANDAT[1] + 2.8];
  if (!c) {
    // the one that waits: a taxi of the street takes its place, and the parked one is gone meanwhile
    c = cars.find((q) => Math.hypot(q.x - S.x, q.z - S.z) > 40) || cars[0];
    let k = c.way.reduce((b, p, n) => { let d = Math.hypot(p.x - from[0], p.z - from[1]); return d < b[1] ? [n, d] : b; }, [0, 1e9])[0];
    (putCar(c, k * LANE_STEP), (TAXI.stand.visible = !1), (TAXI.car = c));
  }
  // no trip goes everywhere: when a taxi of another one gets closer, it drives the last part (Pudong, the railway station)
  let goal = c, [stop, low] = kerbFor(c, job);
  for (let q of cars) if (q.way !== goal.way) { let [s, d] = kerbFor(q, job); d < low - 80 && ((goal = q), (stop = s), (low = d)); }
  let change = () => { c !== goal && ((c.halt = null), (c = TAXI.car = goal)); };
  // one metre in the middle of a street is 20 in this measure
  TAXI.fee = far > 1e8 || far > 7600 ? 18 : far > 3600 ? 12 : 8;
  (closeMic(), hush(), menuOpen(!1), helper.open(0), (el("#box").hidden = el("#talk").hidden = !0));
  FOLK.cabby.position.set(-300, 0, 0);
  ((TAXI.phase = "ride"), (c.halt = null), (c.v = Math.max(c.v, 3)));
  Object.assign(S, { home: null, x: c.x, z: c.z, r: c.r, yaw: c.r + PI, el: 0.4, zoom: 2, d: 6.8, v: 0, trail: [], boat: 1, cab: 1, skip: 0, bike: null, near: null });
  (cut(), mode("ride"), eyesLabel(), note(`To: ${to[0]}`, "Slide to look around"));
  doorSound();
  let t = 0, late = 0;
  await new Promise((done) => {
    S.sail = (dt) => {
      t += dt;
      if (id !== talkId) return (S.sail = null), done();
      let gap = gapTo(c, stop),
        near = c === goal && (gap < 32 || gap > roundOfWay(c) - 3);
      // a long way: the middle part is left out
      if (!late && !near && t > 9) ((late = t), change(), putCar(c, stop - 24), (c.v = 5), (S.yaw = c.r + PI), cut());
      if (near) c.halt = stop;
      if (S.skip || t > (late || 9) + 14) (change(), putCar(c, stop), (c.halt = c.s), (c.v = 0));
      ((S.x = c.x), (S.z = c.z), (S.r = c.r));
      S.look_ > 0 || (S.yaw += angle(c.r + PI - S.yaw) * (1 - Math.exp(-dt * 2.4)));
      if (c.halt !== null && c.v < 0.05 && (S.skip || t > (late || 9) + 14 || gapTo(c, c.halt) < 0.8 || gapTo(c, c.halt) > roundOfWay(c) - 3)) ((S.sail = null), done());
    };
  });
  ((S.boat = 0), (S.cab = 0));
  if (id !== talkId) return freeTaxi();
  ((c.halt = c.s), (TAXI.who = "cabby"), (TAXI.phase = "talk"), atDoor(c), doorSound(), did("taxi"));
  if (Q.free) ((TAXI.fee = 0), (Q.free = 0), (TAXI.gift = 1), save());
  else ((S.owe = TAXI.fee), (S.owed = "taxi"));
  TAXI.fee ||= -1;
  meet(CABBY);
}
async function payTaxi(i) {
  let fee = TAXI.fee;
  TAXI.fee = 0;
  note("You are there", fee > 0 ? `The ride is ${fee} yuan` : "This ride is free", `You have ${Q.money} yuan`);
  if (fee < 0) return (el("#talk").hidden = !0), await speak(["TX_free"]), await wait(300), i() && leave();
  menu([["Words", "scan cash howmuch"], ["Say", "thanksw okw byew"]], "Words");
  let say = ["TX_p" + fee];
  for (;;) {
    let heard = await listen(i, speak(say));
    if (!i()) return;
    let t = understand(heard);
    if (paysNow(heard.join("|")) || t.has("yes", "thanks", "bye")) {
      let poor = Q.money < fee;
      (poor || (Q.money -= fee), (S.owe = 0), (S.owed = ""), save(), ding(988), ding(1319, 0.1), (el("#talk").hidden = !0));
      await speak([poor ? "TX_poor" : "TX_bye"]);
      return await wait(250), i() && leave();
    }
    say = /多少|几块/.test(heard.join("|")) || t.has("again") ? ["TX_p" + fee] : [...(answer("cabby", heard) || ["G_huh"]), "TX_p" + fee];
  }
}
NPC.driver = NPC.cabby = { n: "Taxi driver", k: "man", c: "cab" };
SPOTS.push(
  { id: "driver", say: "Talk to the taxi driver", r: 1.4, at: () => whereIs("driver") },
  { id: "cab", say: "Take the taxi", extra: 1, r: 1.5, at: () => [STANDAT[0] - 0.8, STANDAT[1] - 1.45], act: () => { (Object.assign(TAXI, { who: "driver", phase: "stand", fee: 0 }), meet(CABBY)); } },
  { id: "hail", say: "Stop the taxi", r: 9, when: () => !!nearTaxi(), at: () => { let c = nearTaxi(); return c ? [c.x, c.z] : [0, -999]; }, act: hailTaxi },
);

// the taxi that waits on the Bund, and its sign; called while the town is built
function taxiStand(i, my) {
  let { add } = i, [x, z] = STANDAT;
  TAXI.stand = add(carOf("taxi", "#F6C21E"), CARMAT, x, 0, z, -PI / 2);
  TAXI.stand.free = 1;
  block(x - 2.1, x + 2.1, 53.5, 55.4);
  my.pole(x - 3.1, 53, 0, "sign_taxi", 1.7);
}

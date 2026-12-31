// Trouble with the guards. It starts from what you do anywhere in town: riding into a garden, running into people, not paying a taxi.
// They run after you; you run, hide where they can't see you, go indoors, or put on other clothes. When they get you, you talk:
// everything good you say makes the fine smaller, and an excuse works only once in a row.
// S.heat: { why, n: how many guards at most, t, hid: seconds since they last saw you, goal: where that was, cops, way, got }
var COPS = ["cop0", "cop1", "cop2"],
  FINES = [0, 4, 8, 12, 16, 24, 36],
  HEAT_WHY = { yard: "No bikes in the garden", bump: "You ran into too many people", fare: "You didn't pay the taxi", open: "You have the red box", twin: "They think you are him" },
  hideTime = () => (S.heat.why === "open" ? 4 : 5 + S.heat.n),
  // can he see you from where he stands?
  sees = (w) => {
    let dx = S.x - w.x,
      dz = S.z - w.z,
      d = Math.hypot(dx, dz);
    if (S.home || d > 24) return !1;
    if (d < 2) return !0;
    let y = 1.25 + deck(S.x, S.z);
    for (let u = 0.6; u < d - 0.4; u += 0.45) if (!air(w.x + (dx / d) * u, y, w.z + (dz / d) * u)) return !1;
    return !0;
  },
  heatGuide = () => {
    let h = S.heat;
    note(h.hid > 0.6 ? "Stay hidden" : h.why === "open" ? "Run! Slide your finger" : "Run!", "", HEAT_WHY[h.why]);
  },
  heatText = () => {
    if (S.heat.got) return "";
    let h = S.heat;
    if (h.hid > 0.6) return `${Math.max(1, Math.ceil(hideTime() - h.hid))} s`;
    let d = Math.min(...h.cops.map((c) => Math.hypot(S.x - c.w.x, S.z - c.w.z)));
    return d > 90 ? "" : `Guard ${Math.max(1, Math.round(d))} m`;
  },
  // a place a short run away, best where you are not looking
  copPlace = (ahead) => {
    let job = navStart(S.x, S.z),
      best = null;
    navRun(job, 9000);
    for (let r = 9; r < 15; r += 1.5)
      for (let k = 0; k < 16; k++) {
        let a = k * 0.3927,
          x = S.x + Math.sin(a) * r,
          z = S.z + Math.cos(a) * r,
          far = job.dist[navCell(x, z)];
        if (!(far > 150 && far < 560) || !walkable(x, z) || !carFree(x, z, x, z, 1)) continue;
        // the camera looks along (-sin yaw, -cos yaw)
        let front = Math.cos(a - S.yaw - PI),
          v = (ahead ? -front : front) * 6 + Math.abs(far - 260) / 60 + Math.random();
        (!best || v < best[2]) && (best = [x, z, v]);
      }
    return best;
  },
  addCop = (at, ahead) => {
    let h = S.heat,
      id = COPS[h.cops.length],
      p = at || copPlace(ahead);
    if (!id || !p) return !1;
    putActor(id, p[0], p[1], Math.atan2(S.x - p[0], S.z - p[1]));
    h.cops.push({ id, w: FOLK[id].walk, path: null, think: 0 });
    return !0;
  },
  startHeat = (why, at, max = 2) => {
    if (S.heat || (why !== "open" && inRace()) || S.home || S.boat || !free()) return !1;
    S.heat = { why, n: max, t: 0, hid: 0, goal: [S.x, S.z], cops: [], way: null, job: null, look: 0, plan: 0, tell: 5, thump: 0 };
    if (!addCop(at)) return (S.heat = null), !1;
    S.ring && missIt();
    whistle();
    setTimeout(() => S.heat && free() && speakOne("HT_stop", COPS[0]), 420);
    pop("Run!", `<small>${HEAT_WHY[why]}</small>`);
    document.body.dataset.heat = 1;
    guide();
    return !0;
  },
  endHeat = () => {
    let h = S.heat;
    S.heat = null;
    delete document.body.dataset.heat;
    delete document.body.dataset.hid;
    for (let c of h ? h.cops : []) putActor(c.id, -330 - 3 * COPS.indexOf(c.id), 0);
  },
  gotAway = (how) => {
    let h = S.heat;
    endHeat();
    Q.away = (Q.away || 0) + 1;
    save();
    [523, 659, 784, 1047].forEach((f, k) => ding(f, k * 0.08));
    pop(ruby(LINES.w_gotaway.zh), `<small>${how || "You got away"}</small>`);
    setTimeout(() => free() && speakOne("w_gotaway", "Lin"), 350);
    h.done ? h.done() : guide();
  },
  // other clothes: they look for the old ones
  newLook = () => {
    if (!S.heat || S.heat.why === "open" || S.heat.cops.some((c) => sees(c.w))) return;
    S.heat.cold = 1;
  },
  // a door only helps when nobody sees you go in
  doorShut = () => {
    if (!S.heat || !S.heat.cops.some((c) => sees(c.w))) return !1;
    (pop("Not now", "<small>They see where you go. Lose them first</small>"), ding(262, 0, 0.1), onward());
    return !0;
  },
  stepHeat = (dt) => {
    stepBump(dt);
    let h = S.heat;
    if (!h) return;
    if (h.got) return void (free() && settle());
    if (!free()) return;
    if (h.cold) return gotAway("In other clothes nobody knows you");
    ((h.t += dt), (h.look -= dt), (h.plan -= dt));
    if (h.look < 0) ((h.look = 0.18), (h.eye = h.cops.some((c) => sees(c.w))));
    let was = h.hid > 0.6;
    if (h.eye) ((h.hid = 0), (h.goal = [S.x, S.z]));
    else h.hid += dt;
    if (was !== h.hid > 0.6) (guide(), document.body.toggleAttribute("data-hid", h.hid > 0.6), h.eye && whistle());
    if (h.hid > hideTime() || h.t > (h.why === "open" ? 26 : 110)) return gotAway();
    // the longer they see you, the more of them come, from the front
    if (h.eye && h.why !== "open" && h.cops.length < h.n && h.t > 16 * h.cops.length && addCop(null, 1)) (whistle(), pop("Another guard", "<small>He comes from the front</small>"));
    // the way to you from everywhere, worked out a little in every picture
    if (h.plan < 0 && !h.job) ((h.plan = 0.45), (h.job = navStart(...h.goal)));
    if (h.job && (navRun(h.job, 3500) || h.cops.every((c) => h.job.dist[navCell(c.w.x, c.w.z)] < h.job.at - 40))) ((h.way = h.job), (h.job = null));
    let near = 1e9;
    for (let c of h.cops) {
      let w = c.w,
        d = Math.hypot(S.x - w.x, S.z - w.z);
      near = Math.min(near, d);
      w.go = 0;
      c.think -= dt;
      if (h.why === "open" && h.t < 1.1) continue;
      // out of breath after a while; behind a bike they give everything
      let v = h.why === "open" ? 3.3 : (S.bike ? 5.4 : 4.3) - Math.min(0.7, h.t * 0.018) - (h.eye ? 0 : 0.5);
      if (c.think < 0) {
        c.think = 0.3;
        let [gx, gz] = h.goal,
          far = Math.hypot(gx - w.x, gz - w.z),
          open_ = far < 6;
        for (let u = 0.3; open_ && u < far; u += 0.3) open_ = walkable(w.x + ((gx - w.x) / far) * u, w.z + ((gz - w.z) / far) * u);
        c.path = open_ ? [[gx, gz]] : h.way ? (navPath(h.way, w.x, w.z) || [[w.x, w.z]]).slice(1) : null;
      }
      let left = v * dt;
      while (left > 0.001 && c.path?.length) {
        let [x, z] = c.path[0],
          m = Math.min(left, Math.hypot(x - w.x, z - w.z));
        // not into each other
        if (h.cops.some((o) => o !== c && Math.hypot(o.w.x - w.x, o.w.z - w.z) < 0.55 && Math.hypot(o.w.x - S.x, o.w.z - S.z) < d)) break;
        m > 0.001 && strideTo(w, c.path[0], m / dt, dt);
        left -= Math.max(m, 0.001);
        if (Math.hypot(x - w.x, z - w.z) < 0.12) c.path.shift();
      }
      // lost you: he looks round
      if (!h.eye && !c.path?.length) w.r += Math.sin(h.t * 1.3) * dt * 2.4;
      FOLK[c.id].position.set(w.x, deck(w.x, w.z), w.z);
      FOLK[c.id].rotation.y = w.r;
      if (d < (S.bike ? 1.2 : 0.92) && h.t > 1 && h.eye) return caught(c);
    }
    // your heart, faster when he is close
    h.thump -= dt;
    if (h.eye && near < 12 && h.thump < 0) ((h.thump = 0.28 + near * 0.045), ding(92, 0, 0.16), ding(78, 0.11, 0.12));
    // whoever you were kind to keeps an eye on them
    h.tell -= dt;
    if (h.tell < 0 && h.why !== "open" && Q.lv > 1 && !Q.mean && near < 18 && !S.speak) {
      h.tell = 11;
      let c = h.cops.reduce((a, b) => (Math.hypot(S.x - a.w.x, S.z - a.w.z) < Math.hypot(S.x - b.w.x, S.z - b.w.z) ? a : b)),
        a = angle(Math.atan2(c.w.x - S.x, c.w.z - S.z) - S.yaw - PI),
        id = "XY_" + (Math.abs(a) < 0.7 ? "front" : Math.abs(a) > 2.3 ? "back" : a > 0 ? "left" : "right");
      (pop(ruby(LINES[id].zh), `<small>Xiaoyu: ${LINES[id].en}</small>`), speakOne(id, "girl"));
    }
  },
  // you run into somebody: the third time in a minute somebody calls the guards
  stepBump = (dt) => {
    if (!free() || S.home || S.boat || S.v < (S.bike ? 5 : 3.9)) return;
    let T = S.T || 0;
    for (let w of walkers) {
      if (!w.kind || (w.hurt || 0) > T || Math.abs(w.x - S.x) > 0.8 || Math.abs(w.z - S.z) > 0.8) continue;
      let dx = w.x - S.x,
        dz = w.z - S.z,
        d = Math.hypot(dx, dz);
      if (d > (S.bike ? 0.75 : 0.62) || (dx * Math.sin(S.r) + dz * Math.cos(S.r)) / d < 0.5) continue;
      ((w.hurt = T + 4), (w.wait = Math.max(w.wait, 1.4)), (w.r = Math.atan2(-dx, -dz)), (S.v *= 0.3));
      (noise(0, 260, 0.6, 0.12), speakOne("BP_a", null, `BP_a.${w.kind}`), pop(ruby(LINES.BP_a.zh), `<small>${LINES.BP_a.en}</small>`));
      S.bumps = [...(S.bumps || []).filter((t) => T - t < 45), T];
      // but not on somebody who has a child or a friend with him
      if (S.bumps.length > 2) ((S.bumps = []), S.mate || startHeat("bump"));
      break;
    }
  },
  caught = (c) => {
    let h = S.heat;
    ((h.got = c), (h.k = h.why === "open" ? 1 : [0, 3, 4, 5][h.cops.length] + (h.why === "twin" ? 1 : 0)));
    delete document.body.dataset.heat;
    delete document.body.dataset.hid;
    getOff(1);
    ((S.v = 0), (stick.push = 0), (stick.fx = void 0), (stick.id = null));
    whistle();
    meet({ id: c.id, at: () => whereIs(c.id), talk: copTalk });
  },
  // the end of it, also when you just walk away from him
  settle = () => {
    let h = S.heat,
      n = Math.min(FINES[h.k], Q.money);
    ((Q.money -= n), (Q.debt = 0), (S.calm = (S.T || 0) + 8));
    endHeat();
    save();
    n && pop(`-${n} yuan`, "<small>The fine</small>");
    h.done ? h.done() : guide();
  };
async function copTalk(i) {
  let h = S.heat,
    used = {},
    last = Q.exc || [],
    show = () => note("Talk your way out", h.k ? `The fine is ${FINES[h.k]} yuan` : "No fine", `You have ${Q.money} yuan`);
  show();
  menu([["Why", "sorryw latew hurryw lostw nextt hardw"], ["Pay", "scan cash okw"], ["Say", "hi thanksw notme"]], "Why");
  let say = ["HT_a", "HT_b"];
  for (let turn = 0; ; turn++) {
    let heard = await listen(i, speak(say));
    if (!i()) return;
    let z = heard.join("|"),
      t = understand(heard),
      what = /不是我|我没有|没有啊/.test(z) ? "deny"
        : /下次|不会了|再也不/.test(z) ? "next"
        : /辛苦|你真好|您真好|好人|真帅|厉害/.test(z) ? "kind"
        : /迟到|晚了/.test(z) ? "late"
        : /急|赶|快点/.test(z) ? "hurry"
        : /迷路|不认识路|找不到/.test(z) ? "lost"
        : /不知道|没看到|没看见/.test(z) ? "dunno"
        : t.has("sorry") || /对不起|不好意思|抱歉|错了/.test(z) ? "sorry" : "",
      reply = "";
    if (paysNow(z) || (!what && t.has("yes", "bye"))) break;
    if (t.has("again") && !what) continue;
    if (what === "deny") ((h.k = Math.min(FINES.length - 1, h.k + 1)), (reply = "HT_deny"));
    else if (what && (used[what] || last.includes(what))) ((reply = "HT_same"), (used[what] = 1));
    else if (what) {
      ((used[what] = 1), h.k--, ding(988), ding(1319, 0.1));
      reply = { sorry: "HT_sorry", next: "HT_next", kind: "HT_kind" }[what] || "HT_why";
    }
    show();
    if (h.k < 1) {
      el("#talk").hidden = !0;
      await speak([reply, "HT_free"]);
      break;
    }
    say = reply ? [reply, "HT_f" + FINES[h.k]] : [...(answer("guard", heard) || ["G_huh"]), "HT_f" + FINES[h.k]];
    if (turn > 5) break;
  }
  if (!i()) return;
  // sorry always counts; an excuse he remembers
  Q.exc = Object.keys(used).filter((k) => !/sorry|next/.test(k));
  await wait(250);
  i() && leave();
}
Object.assign(BX_LOOKS, Object.fromEntries(COPS.map((id) => [id, { hair: "guard", body: jacket("#26324E", "#1A2438"), head: {}, arm: ["#26324E", "#1A2438"], leg: ["#2E3A56", "#202A40", "#1E1A22"] }])));
for (let id of COPS) NPC[id] = { n: "Guard", k: "man" };

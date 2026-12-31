// The stories that start on the phone. Like the red box: somebody you don't know, something to DO, it is not what you thought,
// and a choice that stays. In every one of them the clue is in what the voice says, so there is no arrow at first.
// wn: a boy calls the wrong number. ph: somebody sends photos of you (goes on from the end of the red box). kai: flowers against the clock.
var WN = { IDLE: 0, POND: 1, AGAIN: 2, STATION: 3, HOME: 4, END: 5 },
  PX_ = { IDLE: 0, PLACE: 1, CALL: 2, BRIDGE: 3, WALK: 4, END: 5 },
  AT = { station: [268, -260.6], bridge: [248, -31], pic: [62.4, -325.05], nana: [18.9, 2.7], door: [-22.05, 3.4], flower: [-7.9, -363.1], yu: [91.5, -13.7] },
  gone = (a) => Math.hypot(S.x - a[0], S.z - a[1]),
  secs = (...way) => {
    // enough for somebody who runs and looks around, a little more after every try
    let d = 0,
      p = [S.x, S.z];
    for (let q of way) {
      // through the streets, not as the crow flies
      let job = navStart(...q), line = (navRun(job), navPath(job, ...p)) || [];
      ((d += Math.max(Math.hypot(q[0] - p[0], q[1] - p[1]), line.reduce((n, a, k) => n + (k ? Math.hypot(a[0] - line[k - 1][0], a[1] - line[k - 1][1]) : 0), 0))), (p = q));
    }
    return Math.round(d / 3.3 + 25 + (Q.ph.slow || 0) * 20);
  },
  clockOn = (t, name) => (S.clock = { t, of: t, name }),
  STORY = {
    wn: { t: "The wrong number", who: "xm", end: WN.END, open: () => Q.lv > 1, lock: "Opens at level 2", start: () => ringUp("xm", boyCall) },
    kai: { t: "She looks at her watch", who: "kai", end: 2, open: () => Q.lv > 4, lock: "Opens at level 5", start: () => ringUp("kai", kaiCall) },
    ph: { t: "Somebody is watching you", who: "hong", end: PX_.END, open: () => Q.bx.s >= RB.END, lock: "Opens after The red box", start: () => watched() },
  },
  phOn = () => STORY[Q.ph.on] && Q.ph[Q.ph.on] < STORY[Q.ph.on].end && Q.ph.on,
  phStep = (id, s) => {
    let end = s >= STORY[id].end;
    ((Q.ph[id] = s), (Q.ph.on = end || !s ? "" : id), (Q.bx.on = 0), (S.pick = null), (S.clock = null), (S.hintT = 0), (S.stage = null));
    end && ((Q.ph.slow = 0), Q.bx.rang && bxLive() && (Q.bx.on = 1), (S.nextRing = (S.T || 0) + 75));
    save();
  },
  // the clock is not running: the call comes once more
  waits = (id, s) => !S.clock && ((id === "wn" && s === WN.POND) || (id === "ph" && s === PX_.BRIDGE) || (id === "kai" && s === 1)),
  phText = (id = Q.ph.on, s = Q.ph[id]) =>
    waits(id, s) ? ["Answer your phone", "You can also call back"] : ({
      wn: [["Answer your phone", ""], ["Find the boy", "Where are there many red fish?"], ["Answer your phone", "It is the boy again"], ["Find the boy", "A very big building, and trains"], ["Bring Xiaoming home", "His grandma is at the supermarket"]],
      ph: [["Look at your phone", ""], ["Find the place in the photo", "The photo is in your phone"], ["Answer your phone", "She saw you"], ["Go to the big bridge", "She is leaving soon"], S.mate?.wait ? ["Talk to Xiaohong", "She doesn't dare to go on"] : ["Bring Xiaohong home", "Knock on Granny Li's door"]],
      tw: TW_TEXT,
      kai: [["Answer your phone", ""], bringable({ item: "sunf", n: 1 }) ? ["Bring the flowers to Kai", "He is at Yu Garden"] : ["Buy yellow flowers", "The flower shop on Anfu Road"]],
    })[id][s],
  phGuide = () => {
    let [t, sub] = phText();
    note(t, "", sub);
  },
  // another mission is on now
  phOff = () => ((Q.ph.on = ""), (S.clock = null), Q.kt && (Q.kt.on = 0), scOff()),
  clockText = () => (S.clock.name === "Battery" ? `Battery ${Math.max(1, Math.ceil((S.clock.t / S.clock.of) * 15))}%` : `${Math.ceil(S.clock.t)} s`),
  spotOf = (id) => SPOTS.find((s) => s.id === id),
  // help comes late: after a lost try, or after a good while of looking
  helped = (t) => (Q.ph.slow || 0) > 0 || (S.hintT || 0) > t,
  phTarget = () => {
    let id = Q.ph.on,
      s = Q.ph[id];
    if (waits(id, s)) return null;
    if (id === "tw") return S.home && s !== TW.LI ? null : twTarget(s);
    if (S.home && !(id === "ph" && s === PX_.WALK)) return null;
    if (!S.home && inPudong()) return spotOf("ferry2");
    if (id === "wn") return s === WN.POND ? (helped(70) ? { id: "pond", at: () => [95.5, -10] } : null) : s === WN.STATION ? (helped(60) ? spotOf("xm") : null) : s === WN.HOME ? spotOf("nana") : null;
    if (id === "ph") return s === PX_.PLACE ? (helped(90) ? spotOf("oldpic") : null) : s === PX_.BRIDGE ? (helped(40) ? spotOf("hong") : null) : s === PX_.WALK ? (S.mate?.wait ? spotOf("hong") : S.home === "li" ? spotOf("li") : spotOf("knock")) : null;
    return bringable({ item: "sunf", n: 1 }) ? spotOf("kai") : spotOf("flower");
  },
  phRows = () =>
    !STORY.wn.open()
      ? ""
      : Object.entries(STORY)
          .map(([id, m]) => {
            let s = Q.ph[id],
              done = s >= m.end,
              go = !done && m.open(),
              sub = done ? STORY_END[id][Q.ph[id + "e"]] : !go ? m.lock : s ? phText(id)[0] : id === "ph" ? "The unknown woman has your number" : "Somebody wants to call you";
            return `<li class="${done ? "ok" : go ? "on" : "off"}">${go ? `<button data-go="${id}">` : "<div>"}<span>${m.t}<small>${sub}</small></span>${go ? "</button>" : "</div>"}</li>`;
          })
          .join(""),
  STORY_END = {
    wn: { true: "You told Grandma the truth", lie: "You told Grandma he did very well" },
    ph: { home: "Xiaohong is home again", call: "Xiaohong called her mother", leave: "You keep her secret" },
    kai: { kai: "Meimei thinks Kai bought the flowers", me: "Meimei knows who bought the flowers" },
  },
  // the Go button in the Missions panel
  phGo = (id) => {
    ((Q.bx.on = 0), (S.pick = null), (Q.ph.on = Q.ph[id] ? id : ""), save(), onward());
    Q.ph[id] ? (S.nextRing = 0) : (ringOff(), STORY[id].start());
  },
  ringOff = () => ((S.ring = null), ringPanel()),
  // who should be ringing now, because the story waits for it
  due = () => {
    let id = phOn(),
      s = Q.ph[id];
    if (!id || inSu()) return null;
    if (id === "wn") return s === WN.AGAIN || (s === WN.POND && !S.clock) ? ["xm", boyCall] : s === WN.HOME && !Q.ph.told && S.mate?.walked > 22 ? ["nana", nanaCall] : null;
    if (id === "tw") return null;
    if (id === "ph") return s === PX_.CALL || (s === PX_.BRIDGE && !S.clock) ? ["hong", womanCall] : null;
    return s === 1 && !S.clock ? ["kai", kaiCall] : null;
  },
  // what a contact says when you call in the middle of a story
  dialStory = (who) => {
    let P = Q.ph;
    if (who === "sc_yun") return scCall;
    if (who === "xm" && P.wn < WN.HOME) return boyCall;
    if (who === "nana" && P.wn === WN.HOME && !P.told) return nanaCall;
    if (who === "hong" && P.ph < PX_.WALK) return P.ph === PX_.PLACE ? async (c) => (await tell(c, "W2_no")) && leave() : womanCall;
    if (who === "hong" && P.phe === "leave") return nobody;
    if (who === "kai" && P.kai === 1) return S.clock ? async (c) => (await tell(c, "W3_e")) && leave() : kaiCall;
    return null;
  },
  phTalk = (id) => {
    let P = Q.ph,
      s = P[P.on];
    if (twTalk(id)) return twTalk(id);
    if (id === "xm" && P.wn === WN.STATION) return boyTalk;
    if (id === "nana" && P.wn === WN.HOME && S.mate?.id === "xm") return nanaTalk;
    if (id === "hong" && P.ph === PX_.BRIDGE) return bridgeTalk;
    if (id === "hong" && P.ph === PX_.WALK && S.mate?.wait) return fearTalk;
    if (id === "li" && P.ph === PX_.WALK && P.on === "ph") return homeTalk;
    if ((id === "kai" || id === "mei") && P.on === "kai" && s === 1) return kaiTalk;
    return null;
  };

// ---- the wrong number
async function boyCall(c) {
  let s = Q.ph.wn;
  if (s === WN.IDLE) {
    if (!(await ask(c, ["W1_a"], "hello2 notmom whoareu", any))) return;
    let r = await ask(c, ["W1_b", "W1_c"], "coming okw cant", (z, a, t) => (/马上|我来|找你|来找/.test(z) && !/不/.test(z) ? "yes" : either(z, a, t)), "W1_c");
    if (!r) return;
    if (r === "no") return void ((await tell(c, "W1_no")) && ((S.nextRing = (S.T || 0) + 60), leave()));
  }
  if (s === WN.POND && !S.clock && !(await tell(c, "W1_again"))) return;
  if (s < WN.AGAIN) {
    // called while the clock runs: he only says it again
    if (!(await tell(c, "W1_d", ...(S.clock ? [] : ["W1_e"])))) return;
    if (S.clock) return leave();
    phStep("wn", WN.POND);
    clockOn(secs([99, -9]), "Battery");
    return bxOut();
  }
  if (s === WN.AGAIN) {
    if (!(await tell(c, "W1_f"))) return;
    if (!(await ask(c, ["W1_g"], "yname whereru coming", any))) return;
    if (!(await tell(c, "W1_h"))) return;
    return (phStep("wn", WN.STATION), bxOut());
  }
  (await tell(c, "W1_g")) && leave();
}
async function boyTalk(i, spot) {
  let c = { i, who: "xm", spot };
  note("The boy on the phone", "", "Why is he here?");
  if (!(await tell(c, "W1_i", "W1_j", "W1_k", "W1_l"))) return;
  let r = await ask(c, ["W1_m"], "gohome cantgo canw", (z, a, t) => (/回|家|奶奶/.test(z) ? "home" : either(z, a, t)));
  if (!r) return;
  if (r === "yes" && !(await ask(c, ["W1_n"], "gohome callher", any))) return;
  if (!(await tell(c, "W1_p"))) return;
  ((Q.ph.told = ""), phStep("wn", WN.HOME), bxOut());
  pop("Xiaoming comes with you", "<small>Bring him to his grandma</small>");
}
async function nanaCall(c) {
  S.call.here = ["Xiaoming"];
  if (!(await tell(c, "W1_q"))) return;
  note("Grandma", "", "Xiaoming stands next to you");
  let r = await ask(c, ["W1_r"], "sawhim nosawhim withme", (z, a, t) => (/没|不/.test(z) ? "no" : /看见|看到|一起|在|我/.test(z) ? "yes" : either(z, a, t)), "W1_q");
  if (!r) return;
  if (!(await tell(c, r === "yes" ? "W1_yes" : "W1_nos"))) return;
  ((Q.ph.told = r), save(), bxOut());
}
async function nanaTalk(i, spot) {
  let c = { i, who: "nana", spot };
  {
    // he stands next to her, where you see them both
    let { x, z } = FOLK.nana.position,
      f = Math.atan2(S.cam[0] - x, S.cam[2] - z);
    (putActor("xm", x + Math.sin(f + 1.15) * 0.62, z + Math.cos(f + 1.15) * 0.62, f - 0.3), (S.look = [x + Math.sin(f + 1.57) * 0.3, S.look[1] - 0.04, z + Math.cos(f + 1.57) * 0.3]));
  }
  note("Grandma and Xiaoming", "", "What do you tell her?");
  if (!(await tell(c, "W1_s"))) return;
  if (Q.ph.told === "no" && !(await ask(c, ["W1_t"], "sorry2", any))) return;
  let r = await ask(c, ["W1_u"], "thirty goodexam", (z) => (/三十|30|不好|不太好|不高/.test(z) ? "true" : /好|十|百|\d/.test(z) ? "lie" : ""));
  if (!r) return;
  if (!(await tell(c, ...(r === "true" ? ["W1_v", "W1_z"] : ["W1_x", "W1_y"])))) return;
  ((Q.ph.wne = r), (S.mate = null), phStep("wn", WN.END), pay(40), later("xm", r === "true" ? "W1_s1" : "W1_s2", 45));
  r === "true"
    ? bxCard(9, ["You found him by his voice", "You told her the truth", "You earned 40 yuan"], "He wanted to call his mum.<b>It was not such a wrong number.</b>", "The wrong number")
    : bxCard(9, ["You found him by his voice", "You said he did very well", "You earned 40 yuan"], "Grandma is calling the teacher right now.<b>That will not end well.</b>", "The wrong number");
}

// ---- somebody is watching you
function watched() {
  let y = deck(S.x, S.z),
    from = null;
  for (let d of [7.5, 5.5, 4]) for (let a of [PI, PI - 0.5, PI + 0.5, PI - 1, PI + 1, PI / 2, -PI / 2, 0]) {
    let [x, z] = [S.x + Math.sin(S.r + a) * d, S.z + Math.cos(S.r + a) * d],
      ok = !0;
    for (let u = 0.1; u <= 1; u += 0.06) ok &&= clearAir(S.x + (x - S.x) * u, y + 1 + u, S.z + (z - S.z) * u, 0.05);
    from ||= ok && [x, y + 2, z];
  }
  // from behind, a moment ago
  text("hong", "W2_a", from ? shoot(from, [S.x, y + 0.85, S.z], { lin: 1, tall: 1.15 }) : null);
  text("hong", "W2_b", shoot([67.4, 1.75, -318.65], [64.4, 1.35, -325.65], { tall: 1.15 }));
  (phStep("ph", PX_.PLACE), guide());
  pop("A photo of you", "<small>Somebody took it just now. Look at your phone</small>");
}
// Granny Li and a little girl, many years ago
var oldPhoto = () => {
    let X = HOME.li.x,
      g = FOLK.girl,
      b = [g.position.clone(), g.rotation.y, REDBOX.position.clone(), REDBOX.visible];
    (g.position.set(X + 0.62, 0, -0.95), (g.rotation.y = -0.1), g.scale.setScalar(0.74), REDBOX.position.set(X + 0.36, 0.9, -0.76), (REDBOX.visible = !0));
    let p = shoot([X + 0.3, 1.35, 1.15], [X + 0.26, 0.98, -1.2], { home: "li", only: ["li", "girl"], tall: 0.95, px: 300 });
    (g.position.copy(b[0]), (g.rotation.y = b[1]), g.scale.setScalar(1), REDBOX.position.copy(b[2]), (REDBOX.visible = b[3]), (S.sh = ""));
    return p;
  },
  pickPhoto = () => {
    let p = oldPhoto();
    (phStep("ph", PX_.CALL), (S.nextRing = 0));
    el("#found h1").textContent = "An old photo";
    ((el("#found ul").innerHTML = ""), (el("#hint").innerHTML = `<img class="old" src="${p}" alt="An old photo: Granny Li, a little girl, and the red box on the table">Granny Li, and the red box.<b>But who is the girl?</b>`));
    ((el("#ok").textContent = "Go on"), (el("#found").hidden = !1), (S.face = 0), mode("log"));
    [523, 494, 440].forEach((f, k) => ding(f, k * 0.16));
  };
async function womanCall(c) {
  if (Q.ph.ph === PX_.CALL) {
    if (!(await ask(c, ["W2_c"], "grannyli whow dunno whoareu", any))) return;
    if (!(await tell(c, "W2_d", "W2_e", "W2_f", "W2_g"))) return;
  } else if (!S.clock && !(await tell(c, "W2_late"))) return;
  if (!(await tell(c, "W2_h"))) return;
  if (S.clock) return leave();
  phStep("ph", PX_.BRIDGE);
  clockOn(secs([225, -30], AT.bridge), "Her train");
  bxOut();
}
async function bridgeTalk(i, spot) {
  let c = { i, who: "hong", spot };
  S.clock = null;
  note("The woman on the phone", "", "Granny Li's daughter");
  if (!(await tell(c, "W2_i", "W2_j"))) return;
  if (!(await ask(c, ["W2_k"], "missesu yesw dunno", any))) return;
  let r = await ask(c, ["W2_l"], "gohome callher taketrain", (z) =>
    /电话|打/.test(z) ? "call" : /回|家|妈妈|敲门|别走|不要走|不走|一起/.test(z) ? "home" : /走|火车|再见|北京/.test(z) ? "leave" : "");
  if (!r) return;
  Q.ph.phe = r;
  if (r === "home") {
    if (!(await tell(c, "W2_m"))) return;
    return ((Q.ph.brave = 0), phStep("ph", PX_.WALK), bxOut(), pop("Xiaohong comes with you", "<small>Bring her to Granny Li</small>"));
  }
  if (r === "call") {
    if (!(await tell(c, "W2_u"))) return;
    (toot(), toot(1.5), (S.thin = "Granny Li"));
    await wait(2300);
    if (!i()) return;
    if (!(await ask(c, ["W2_v"], "daughter", any))) return;
    if (!(await tell(c, "W2_w"))) return;
    await wait(700);
    if (!i() || !(await tell(c, "W2_x"))) return;
    ((S.thin = null), (Q.ph.day = Q.day), phStep("ph", PX_.END), pay(60), later("li", "W2_s2", 40));
    return bxCard(9, ["You found the place in the photo", "She called her mother after twenty years", "You earned 60 yuan"], "Granny Li asked only one thing: have you eaten?<b>In China that can mean: I missed you.</b>", "Somebody is watching you");
  }
  if (!(await tell(c, "W2_y"))) return;
  (phStep("ph", PX_.END), later("li", "W2_s3", 45));
  bxCard(9, ["You found the place in the photo", "You let her go"], "Only you know that she was here.<b>Granny Li does not.</b>", "Somebody is watching you");
}
async function fearTalk(i, spot) {
  let c = { i, who: "hong", spot };
  note("She stopped", "", "Say something kind");
  if (!(await ask(c, ["W2_n"], "dontfear missesu gotogether", any))) return;
  if (!(await tell(c, "W2_o"))) return;
  ((Q.ph.brave = 1), S.mate && (S.mate.wait = 0), save(), bxOut());
}
async function homeTalk(i, spot) {
  let c = { i, who: "li", spot };
  (putActor("hong", HOME.li.x - 0.64, -1.22, 0.5), (S.mate = null));
  note("Granny Li", "", "After twenty years");
  ((S.cam = [HOME.li.x - 0.22, 1.46, 1.85]), (S.look = [HOME.li.x - 0.3, 0.94, -1.3]), cut());
  if (!(await tell(c, "W2_p", "W2_q"))) return;
  await wait(1100);
  if (!i() || !(await tell(c, "W2_r", "W2_s", "W2_t"))) return;
  (phStep("ph", PX_.END), give("dump"), pay(60), later("hong", "W2_s1", 60));
  bxCard(9, ["You found the place in the photo", "She is home after twenty years", "You earned 60 yuan and dumplings"], "Granny Li asked only one thing: have you eaten?<b>In China that can mean: I missed you.</b>", "Somebody is watching you");
}

// ---- flowers against the clock
async function kaiCall(c) {
  if (Q.ph.kai) {
    if (!(await tell(c, "W3_late"))) return;
  } else {
    let r = await ask(c, ["W3_a", "W3_b"], "okw noprob cant", either, "W3_b");
    if (!r) return;
    if (r === "no") return void ((await tell(c, "W3_no")) && ((S.nextRing = (S.T || 0) + 60), leave()));
  }
  if (!(await tell(c, "W3_c"))) return;
  Q.ph.kai || pay(20);
  Q.money < 10 && pay(10);
  phStep("kai", 1);
  let has_ = bringable({ item: "sunf", n: 1 });
  clockOn(secs(...(has_ ? [AT.yu] : [AT.flower, AT.yu])), "She waits");
  S.clock.say = ["W3_d", "W3_e", "W3_f"];
  bxOut();
}
async function kaiTalk(i, spot) {
  let c = { i, who: "kai", spot },
    see = (id) => {
      let { x, z } = FOLK[id].position,
        a = FOLK[id].rotation.y;
      ((S.cam = [x + Math.sin(a) * 1.95, 1.42, z + Math.cos(a) * 1.95]), (S.look = [x, 0.88, z]), cut());
    };
  if (!bringable({ item: "sunf", n: 1 })) return void ((await tell(c, "W3_g")) && (leave(), pop("Yellow flowers", "<small>The flower shop is on Anfu Road</small>")));
  note("Kai and Meimei", "", "Just in time");
  if (!(await ask(c, ["W3_g"], "flowers2 givey", any))) return;
  (take({ item: "sunf", n: 1 }), (S.clock = null));
  if (!(await tell(c, "W3_h"))) return;
  see("mei");
  if (!(await tell(c, "W3_i"))) return;
  await wait(500);
  if (!i() || !(await tell(c, "W3_j"))) return;
  see("kai");
  if (!(await tell(c, "W3_o"))) return;
  see("mei");
  c.who = "mei";
  let r = await ask(c, ["W3_k"], "kaibought ibought", (z) => (/我/.test(z) ? "me" : /凯|他|kai/i.test(z) ? "kai" : ""));
  if (!r) return;
  if (!(await tell(c, r === "me" ? "W3_m" : "W3_l"))) return;
  if (!(await ask(c, ["W3_n"], "birthday", has(/生日|快乐/)))) return;
  [523, 523, 587, 523, 698, 659].forEach((f, n) => ding(f, [0, 0.25, 0.5, 1, 1.5, 2][n], 0.08));
  await wait(2500);
  if (!i()) return;
  ((Q.ph.kaie = r), phStep("kai", 2), pay(30), later("kai", r === "me" ? "W3_s2" : "W3_s1", 35), r === "kai" && later("mei", "W3_s3", 75));
  bxCard(9, ["You ran across town with the flowers", r === "me" ? "You said who bought them" : "You said Kai bought them", "You earned 30 yuan"], "It was his own birthday.<b>He forgets it every year.</b>", "She looks at her watch");
}

// ---- what moves
var // somebody comes with you: at your side, a little behind, so that you both can be seen. Every few steps you take leave a point
  // for them; where there is no room next to you it is your own footstep
  roomAt = (x, z) => walkable(x, z) && walkable((x + S.x) / 2, (z + S.z) / 2) && others().every((o) => o.id === S.mate.id || Math.hypot(o.x - x, o.z - z) > 0.5),
  beside = (d, back = 0) => {
    for (let k of [d, -d, 0]) {
      let x = S.x + Math.cos(S.r) * k - Math.sin(S.r) * back,
        z = S.z - Math.sin(S.r) * k - Math.cos(S.r) * back;
      if (!k || roomAt(x, z)) return [x, z];
    }
  },
  stepMate = (dt) => {
    let m = S.mate,
      w = FOLK[m.id].walk,
      t = m.trail,
      face = (v) => (w.r += angle(Math.atan2(S.x - w.x, S.z - w.z) - w.r) * Math.min(1, dt * v));
    w.go = 0;
    let far = m.at ? Math.hypot(m.at[0] - S.x, m.at[1] - S.z) : 99;
    // you jumped over the map, or came out of a door: next to you again
    if (far > 3) {
      let [x, z] = beside(0.72, 0.35);
      (putActor(m.id, x, z, S.r), (t.length = 0), (m.at = [S.x, S.z]));
      return;
    }
    far > 0.12 && (t.push(beside(0.72)), (m.at = [S.x, S.z]), (m.walked += far));
    if (m.wait) return void face(6);
    let left = 0,
      p = [w.x, w.z];
    for (let q of t) ((left += Math.hypot(q[0] - p[0], q[1] - p[1])), (p = q));
    if (left < 0.5) {
      // too close, in a corner: one step to where there is room
      let near = null;
      if (Math.hypot(w.x - S.x, w.z - S.z) < 0.5)
        for (let k = 0; k < 12; k++) {
          let q = [S.x + Math.sin(k * 0.524) * 0.66, S.z + Math.cos(k * 0.524) * 0.66],
            d = Math.hypot(q[0] - w.x, q[1] - w.z);
          roomAt(...q) && (!near || d < near[2]) && (near = [...q, d]);
        }
      if (near) ((t.length = 0), strideTo(w, near, 1.8, dt));
      else S.go || face(5);
      return;
    }
    let v = clamp((left - 0.3) * 4, 0.8, 9) * dt;
    while (v > 0 && t.length) {
      let d = Math.hypot(t[0][0] - w.x, t[0][1] - w.z);
      if (d < 0.02) { t.shift(); continue; }
      (strideTo(w, t[0], Math.min(v, d) / dt, dt), (v -= d));
      v >= 0 && t.shift();
    }
  },
  // everybody of the phone stories where they belong now
  setStage = () => {
    let P = Q.ph,
      far = (id) => putActor(id, id === "xm" ? -321 : -324, 0),
      hongHome = P.ph >= PX_.END && (P.phe === "home" || (P.phe === "call" && P.day !== Q.day));
    P.wn === WN.STATION ? putActor("xm", ...AT.station, 0.5) : P.wn === WN.END ? putActor("xm", ...AT.nana, 1.1) : P.wn !== WN.HOME && far("xm");
    P.ph === PX_.BRIDGE ? putActor("hong", ...AT.bridge, 0) : hongHome ? putActor("hong", HOME.li.x - 1.35, -0.35, 0.9) : P.ph !== PX_.WALK && far("hong");
    let who = P.wn === WN.HOME && P.on !== "ph" ? "xm" : P.ph === PX_.WALK ? "hong" : "";
    S.mate = who ? { id: who, trail: [], walked: 0, wait: 0 } : null;
    // the one who has to wait because the other story is on
    who !== "hong" && P.ph === PX_.WALK && far("hong");
    who !== "xm" && P.wn === WN.HOME && far("xm");
  },
  stepStories = (dt, T) => {
    let P = Q.ph,
      key = [P.wn, P.ph, P.kai, Q.day, P.on === "ph"].join();
    if (S.stage !== key) ((S.stage = key), setStage());
    if (S.mate && !S.home && !S.boat) stepMate(dt);
    let id = phOn();
    id && (S.hintT = (S.hintT || 0) + dt);
    if (S.clock) {
      let c = S.clock,
        was = Math.ceil(c.t);
      c.t -= dt;
      let now = Math.ceil(c.t);
      now !== was && now < 11 && now > 0 && ding(now < 6 ? 1175 : 880, 0, 0.05);
      c.say?.length && c.t < c.of * [0, 0.16, 0.42, 0.7][c.say.length] && text("kai", c.say.shift());
      if (c.t <= 0) {
        ((S.clock = null), (P.slow = Math.min(3, (P.slow || 0) + 1)), (S.nextRing = T + 2.5), save());
        [330, 262, 196].forEach((f, k) => ding(f, k * 0.16, 0.12));
        pop({ wn: "His battery is empty", ph: "She can't wait any longer", kai: "Too late" }[id] || "Too late", "<small>Wait for a call. You get more time</small>");
        guide();
      }
    }
    if (id === "wn" && P.wn === WN.POND && S.clock && !S.home && KOI.some((k) => Math.hypot(k.x - S.x, k.z - S.z) < 8.5)) {
      ((P.slow = 0), phStep("wn", WN.AGAIN), (S.nextRing = T + 1.6), pop("He is not here", "<small>But the fish are</small>"), guide());
    }
    // she gets afraid on the way
    if (id === "ph" && P.ph === PX_.WALK && S.mate && !P.brave && !S.mate.wait && !S.home && S.mate.walked > 12 && gone(AT.door) < 34) ((S.mate.wait = 1), pop("She stopped", "<small>Talk to her</small>"), guide());
    // somebody calls: the story that is on, or a new one when you are only walking around
    if (S.ring || T < (S.nextRing ?? (S.nextRing = T + 14)) || S.boat || S.home || S.race || S.heat || S.cr || S.opn) return;
    let d = due();
    if (d) return ringUp(...d);
    if (id || Q.bx.on || Q.news || !Q.intro || (bxLive() && !Q.bx.rang) || inPudong() || S.bike || S.near) return;
    let next = Object.values(STORY).find((m) => m.open() && (!m.night || dark()) && Q.ph[Object.keys(STORY).find((k) => STORY[k] === m)] === 0);
    next && ((S.nextRing = T + 60), next.start());
  };
SPOTS.push(
  { id: "xm", say: "Talk to the boy", extra: 1, r: 1.5, when: () => Q.ph.wn === WN.STATION, at: () => whereIs("xm") },
  { id: "hong", get say() { return stranger("hong") ? "Talk to the woman" : "Talk to Xiaohong"; }, extra: 1, r: 1.6, when: () => Q.ph.ph === PX_.BRIDGE || (Q.ph.ph === PX_.WALK && !!S.mate?.wait), at: () => whereIs("hong") },
  { id: "oldpic", say: "Look behind the burner", extra: 1, r: 1.7, when: () => Q.ph.ph === PX_.PLACE, at: () => AT.pic, act: () => pickPhoto() },
);
Object.assign(BX_LOOKS, {
  xm: { hair: "lin", body: jacket("#F2A22E", "#C07A16"), head: {}, arm: ["#F2A22E", "#C07A16"], leg: ["#2E4A7A", "#20355A", "#F2EEE6"], small: 0.74 },
  hong: { hair: "clerk", body: jacket("#2E8A86", "#1E6462"), head: {}, arm: ["#2E8A86", "#1E6462"], leg: ["#3A3440", "#26222C", "#2A1E1E"] },
});

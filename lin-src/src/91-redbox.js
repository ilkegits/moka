// The red box: a story in four parts, told over the street phones.
// What makes it pull (learned from GTA 2): a phone rings and you don't know who it is; every part has something to DO
// (follow, race, find, chase), every part turns out differently from what you were told, and the last choice is yours.
// Q.bx.s is the step; everything that moves is in S and starts again from the last phone after a reload.
var RB = { RING: 0, FOLLOW: 1, TAKE: 2, DELIVER: 3, UNCLE: 4, CALL: 5, RACE1: 6, RACE2: 7, WITNESS: 8, FIND: 9, CHASE: 10, BAKER: 11, GRANNY: 12, LAST: 13, END: 14 },
  // where the phones stand, which way they face, and where you stand in front of them
  PHONES = { phone1: [-3.4, 14.72, 0], phone2: [60, -4, 0], phone3: [173.6, -22.7, PI] },
  RACE_TIME = 30, // or more, when the way to the next phone is long
  PARTS = ["Do not open it", "Thirty seconds", "The man on the Bund", "The bun man"],
  partOf = (s = Q.bx.s) => (s < RB.UNCLE ? 0 : s < RB.WITNESS ? 1 : s < RB.BAKER ? 2 : 3),
  bxOpen = () => Q.lv > 1 || Q.st >= 3 || Q.bx.s > 0,
  bxLive = () => bxOpen() && Q.bx.s < RB.END,
  // which phone rings now
  ringing = () => (S.home ? "" : phoneNow()),
  phoneNow = () => {
    if (!bxLive()) return "";
    let s = Q.bx.s;
    return s === RB.RING || s === RB.CALL || s === RB.LAST ? "phone1" : s === RB.DELIVER ? "phone3" : s === RB.RACE1 ? (S.race ? "phone2" : "phone1") : s === RB.RACE2 ? (S.race ? "phone3" : "phone2") : "";
  },
  BOX_AT = () => [76.6, -32.6],
  // the man in yellow: from the old street to the bazaar. He stops at every point and looks round.
  TAIL = [[11, 17.4], [28, 17.4], [51, 17.4], [52.5, 6], [52.5, -12], [60, -24], [70, -31], [76.6, -32]],
  AWAY = [[70, -31], [52.5, -14], [52.5, 17.4], [20, 17.4]],
  // the four people on the Bund, and the way one of them runs
  SUSPECTS = [[180.4, -23.1], [185.2, -23.1], [191.4, -23.1], [196.8, -23.1]],
  FLIGHT = [[214, -24.4], [214, -31.9], [163.4, -31.9], [163.4, -24.4]],
  CLOTHES_OF = ["blue", "green", "white", "black"],
  bxSpot = (id, at) => SPOTS.find((s) => s.id === id) || { id, at },
  // where the arrow points; null: nowhere, you have to work it out yourself
  bxTarget = () => {
    let s = Q.bx.s,
      r = S.race;
    if (r && r.t > r.of - 9) return null;
    // from the other side of the river: back over it first
    if (!S.home && inPudong() && !byBridge(60, -30)) return bxSpot("ferry2");
    if (s === RB.FOLLOW) return { id: "tail", at: () => whereIs("bxy") };
    if (s === RB.TAKE) return bxSpot("redbox");
    if (s === RB.UNCLE) return bxSpot("uncle");
    if (s === RB.WITNESS) return bxSpot("zhou");
    if (s === RB.FIND) return null;
    if (s === RB.CHASE) return { id: "runner", at: () => whereIs("bx" + Q.bx.who) };
    if (s === RB.BAKER) return bxSpot("bun");
    if (s === RB.GRANNY) return S.home === "li" ? bxSpot("li") : bxSpot("knock");
    return bxSpot(phoneNow());
  },
  bxText = () => {
    let s = Q.bx.s;
    return [
      ["Answer the phone", "It rings on the street in front of your home"],
      ["Follow the man in yellow", "Stand still when he looks round"],
      ["Take the red box", "He left it at the bazaar"],
      ["Bring the box to the Bund", "The phone there is ringing"],
      ["The uncle is calling you", "Something happened in the alley"],
      ["Answer the phone", "It rings on the street in front of your home"],
      S.race ? ["Run to the next phone", "Where did the voice send you?"] : ["Answer the phone", "It rings on the street in front of your home"],
      S.race ? ["Run to the next phone", "Where did the voice send you?"] : ["Answer the phone", "It rings next to the flower shop"],
      ["Ask Grandpa Zhou", "He is on the Bund and sees everybody"],
      ["Find the man with the box", "What was he wearing?"],
      S.caught ? ["Talk to the man", "He can't run any more"] : ["Catch him!", "A bike or a snack makes you faster"],
      ["Go to the bun shop", "The baker has the box"],
      ["Bring the box to Granny Li", "Knock on her door, west of the alley"],
      ["Answer the phone", "It rings again"],
    ][s];
  },
  bxGuide = () => {
    let [t, sub] = bxText();
    note(t, "", sub);
  },
  // the row in the Missions panel
  bxRow = () => {
    if (!bxOpen()) return "";
    let done = Q.bx.s >= RB.END;
    return `<li class="${done ? "ok" : "on"}">${done ? "<div>" : '<button data-go="box">'}<span>${done ? "The red box" : `The red box: ${PARTS[partOf()]}`}<small>${done ? { both: "They cook together now", home: "Granny Li has her book back", sold: "You sold the book" }[Q.bx.end] : `${bxText()[0]}. Part ${partOf() + 1} of 4`}</small></span>${done ? "</div>" : "</button>"}</li>`;
  },
  bxStep = (s) => {
    ((Q.bx.s = s), (Q.bx.on = s < RB.END ? 1 : 0), (S.pick = null), (S.race = null), (S.bxs = null), save());
  },
  // out of a talk, back on the street
  bxOut = () => {
    (closeMic(), hush(), menuOpen(!1), helper.open(0), talkId++, (S.face = 0), (el("#box").hidden = el("#talk").hidden = el("#offer").hidden = !0), onward());
  },
  // the card between two parts: what you did, and what is wrong now
  bxCard = (part, did_, hook, title) => {
    // the camera stays in the talk behind the card
    (closeMic(), hush(), menuOpen(!1), helper.open(0), talkId++, (S.face = 1), (el("#box").hidden = el("#talk").hidden = el("#offer").hidden = !0));
    el("#found h1").textContent = title || (part < 4 ? PARTS[part] : "The red box");
    el("#found ul").innerHTML = did_.map((t) => `<li class="ok">${t}</li>`).join("");
    el("#hint").innerHTML = hook;
    ((el("#ok").textContent = "Go on"), (el("#found").hidden = !1), mode("log"));
    [392, 523, 659, 784].forEach((f, k) => ding(f, k * 0.12));
  },
  ringSound = (v) => {
    // two short trills, louder the closer you are
    for (let k = 0; k < 10; k++) for (let r of [0, 0.62]) ding(k & 1 ? 1480 : 1180, r + k * 0.042, v);
  },
  openBox = async () => {
    ((Q.bx.open = 1), save(), eatLabel());
    [523, 494, 440].forEach((f, k) => ding(f, k * 0.16));
    pop(ruby(LINES.w_recipes.zh), `<small>${LINES.w_recipes.en}. Why does he want this?</small>`);
    speakOne("w_recipes", "Lin");
  },
  // ---- the talks
  bxTalk = (id) => {
    if (!bxLive()) return null;
    let s = Q.bx.s;
    if (PHONES[id]) return ringing() === id ? phoneTalk : null;
    if (id === "uncle" && s === RB.UNCLE && Q.bx.on) return uncleTalk;
    if (id === "zhou" && (s === RB.WITNESS || s === RB.FIND) && Q.bx.on) return zhouTalk;
    if (id === "bun" && s === RB.BAKER && Q.bx.on) return bakerTalk;
    if (id === "li" && s === RB.GRANNY && (Q.bx.on || !stepFor("knock"))) return grannyTalk;
    if (/^bx\d$/.test(id)) return suspectTalk;
    return null;
  };
async function phoneTalk(i, spot) {
  let c = { i, who: spot.id, spot },
    s = Q.bx.s;
  note(s === RB.LAST ? "Somebody else is calling" : "An unknown caller", "", "Tap a word to see what it means");
  if (s === RB.RING) {
    let me = await ask(c, ["B1_a"], "hello2 yesw whoareu", any);
    if (!me) return;
    let r = await ask(c, ["B1_a2", "B1_b"], "yesw nothanks whoareu", either, "B1_b");
    if (!r) return;
    if (r === "no") return void ((await tell(c, "B1_no")) && leave());
    if (!(await tell(c, "B1_c", "B1_d", "B1_e", "B1_f"))) return;
    return bxStep(RB.FOLLOW), bxOut();
  }
  if (s === RB.DELIVER) {
    let r = await ask(c, ["B1_g"], "opened notopened", (z, a, t) => (/没|不/.test(z) ? "no" : /打开|开了/.test(z) ? "yes" : either(z, a, t)));
    if (!r) return;
    let was = Q.bx.open,
      lie = was && r === "no";
    if (lie) Q.lied = 1; // see 97
    if (!(await tell(c, lie ? "B1_lie" : was ? "B1_true" : r === "yes" ? "B1_fun" : "B1_good", "B1_money"))) return;
    (take({ item: "redbox", n: 1 }), pay(lie ? 20 : 50));
    bxStep(RB.UNCLE);
    return bxCard(0, [lie ? "You followed him. You also lied" : "You followed him and brought the box", `You earned ${lie ? 20 : 50} yuan`], `That was easy money.<b>But whose box was it?</b>`);
  }
  if (s === RB.CALL || ((s === RB.RACE1 || s === RB.RACE2) && !S.race)) {
    // the start of a race, or once more after losing it
    let leg = s === RB.RACE2 ? 2 : 1,
      again = s !== RB.CALL;
    if (!again) {
      if (!(await ask(c, ["B2_h"], "yesw whoareu whyw", any))) return;
      if (!(await tell(c, "B2_i"))) return;
    }
    if (!(await tell(c, ...(again && Q.bx.slow ? ["B2_m"] : []), leg > 1 ? "B2_l" : "B2_j"))) return;
    return (bxStep(leg > 1 ? RB.RACE2 : RB.RACE1), startRace(), bxOut());
  }
  if (s === RB.RACE1) {
    if (!(await tell(c, "B2_k", "B2_l"))) return;
    return ((Q.bx.slow = 0), bxStep(RB.RACE2), startRace(), bxOut());
  }
  if (s === RB.RACE2) {
    S.race = null;
    if (!(await tell(c, "B2_n", "B2_o"))) return;
    [180, 140].forEach((f, k) => ding(f, k * 0.12, 0.14));
    await wait(700);
    if (!i() || !(await tell(c, "B2_p"))) return;
    ((Q.bx.slow = 0), bxStep(RB.WITNESS));
    return bxCard(1, ["You reached both phones in time", "You heard something you should not hear"], "Who shouts that all day?<b>His man is here on the Bund. Somebody must have seen him.</b>");
  }
  if (s === RB.LAST) {
    if (!(await ask(c, ["B6_a"], "whoareu whyw hello2", any))) return;
    if (!(await tell(c, "B6_b"))) return;
    bxStep(RB.END);
    return bxCard(4, [{ both: "Granny Li and the baker cook together", home: "Granny Li has her book back", sold: "The baker has the book" }[Q.bx.end]], "Another voice, and it knows your name.<b>To be continued</b>");
  }
}
async function uncleTalk(i, spot) {
  let c = { i, who: "uncle", spot };
  note("Something happened", "", "In the alley");
  let r = await ask(c, ["B2_a", "B2_b", "B2_c", "B2_d"], "sawit notsaw redbox", (z, a, t) => (/没|不/.test(z) ? "no" : /看见|看到|知道|我/.test(z) ? "yes" : either(z, a, t)), "B2_d");
  if (!r) return;
  if (!(await tell(c, r === "yes" ? "B2_e" : "B2_f"))) return;
  ringSound(0.05);
  await wait(900);
  if (!i() || !(await tell(c, "B2_g"))) return;
  (bxStep(RB.CALL), bxOut());
}
async function zhouTalk(i, spot) {
  let c = { i, who: "zhou", spot };
  Q.bx.who ??= (Math.random() * 4) | 0;
  note("Ask about the red box", "", "Listen: what was he wearing?");
  if (!(await ask(c, ["B3_a"], "redbox seenbox", (z, a, t) => (/盒|红|人/.test(z) ? "ok" : "")))) return;
  if (!(await tell(c, "B3_b", "B3_" + CLOTHES_OF[Q.bx.who]))) return;
  (Q.bx.s === RB.WITNESS && bxStep(RB.FIND), bxOut());
}
async function suspectTalk(i, spot) {
  let c = { i, who: spot.id, spot },
    n = +spot.id[2],
    his = n === Q.bx.who;
  if (Q.bx.s === RB.CHASE) {
    note("Who sent him?", "", "He can't run any more");
    if (!(await ask(c, ["B3_c", "B3_d"], "whow whoareu", any, "B3_d"))) return;
    if (!(await tell(c, "B3_e", "B3_f"))) return;
    (bxStep(RB.BAKER), (S.caught = 0));
    return bxCard(2, ["You found him and you caught him"], "The voice on the phone was the baker, your first friend in town.<b>Go and look him in the eye.</b>");
  }
  note("Is it him?", "", "Ask about the red box");
  if (!(await ask(c, ["G_hi"], "seenbox redbox itsyou", (z) => (/盒|红|是你|站住/.test(z) ? "ok" : "")))) return;
  if (!his) return void ((await tell(c, "B3_n" + ((n % 3) + 1))) && leave());
  if (!(await tell(c, "B3_run"))) return;
  (bxStep(RB.CHASE), bxOut());
  pop("He runs!", "<small>Catch him</small>");
  speakOne("w_standstill", "Lin");
}
async function bakerTalk(i, spot) {
  let c = { i, who: "bun", spot };
  note("The bun man", "", "He has the red box");
  if (!(await ask(c, ["B4_a"], "itsyou redbox whyw", (z) => (/盒|红|是你|为什么|书|奶奶|电话/.test(z) ? "ok" : ""), "B4_a"))) return;
  let r = await ask(c, ["B4_b", "B4_c", "B4_d"], "okw giveback together", (z, a, t) =>
    (/一起|教|学|帮/.test(z) ? "both" : /还|她的|奶奶|不/.test(z) || a.includes("no") ? "home" : yes(z, a, t) ? "sold" : ""), "B4_d");
  if (!r) return;
  Q.bx.end = r;
  if (!(await tell(c, "B4_" + r))) return ((Q.bx.end = ""), void 0);
  if (r === "sold") {
    (pay(100), bxStep(RB.LAST));
    return bxCard(3, ["You sold the book", "You earned 100 yuan"], "Granny Li is still looking for it.<b>And the phone rings again.</b>");
  }
  ((Q.bx.open = 1), give("redbox"), bxStep(RB.GRANNY), bxOut());
}
async function grannyTalk(i, spot) {
  let c = { i, who: "li", spot };
  note("The red box", "", "Tell her where it was");
  if (!(await ask(c, ["B5_a"], "hesorry", any))) return;
  take({ item: "redbox", n: 1 });
  if (!(await tell(c, "B5_b"))) return;
  if (Q.bx.end === "both") {
    if (!(await ask(c, ["G_really"], "teachhim together", (z) => /教|一起|学/.test(z) && "ok"))) return;
    if (!(await tell(c, "B5_both"))) return;
  }
  if (!(await tell(c, "B5_c"))) return;
  (give("dump"), pay(60), bxStep(RB.LAST));
  bxCard(3, [Q.bx.end === "both" ? "They will cook together" : "The book is home again", "You earned 60 yuan and dumplings"], "The baker has a free bun for you every day.<b>But outside, the phone rings again.</b>");
}
// after the story the baker does not forget what you did
async function bakerGift(i) {
  if (!/both|home/.test(Q.bx.end || "") || Q.bx.gift === Q.day || Q.bx.s < RB.LAST) return;
  await speak(["B4_gift"]);
  if (!i()) return;
  let b = Q.bag.find((o) => o.item === "meat");
  (Q.bx.gift = Q.day), b ? b.n++ : Q.bag.push({ item: "meat", n: 1 });
  (trimBag(), save(), ding(988), ding(1319, 0.1), await carry());
}

// ---- what moves
var startRace = () => {
    let of = Math.max(RACE_TIME, Math.round(wayLength(...PHONES[Q.bx.s === RB.RACE2 ? "phone3" : "phone2"], S.x, S.z) / 3.3)) + (Q.bx.slow || 0) * 10;
    S.race = { t: of, of };
  },
  // one of the four walks straight to the next point; the pavements on these ways are free
  strideTo = (w, [x, z], v, dt) => {
    let dx = x - w.x,
      dz = z - w.z,
      d = Math.hypot(dx, dz),
      m = Math.min(d, v * dt);
    if (d > 0.01) {
      ((w.x += (dx / d) * m), (w.z += (dz / d) * m), (w.dist += m), (w.go = 1), (w.fast = v > 2.6));
      w.r += angle(Math.atan2(dx, dz) - w.r) * Math.min(1, dt * 8);
    }
    return d < 0.12;
  },
  putActor = (id, x, z, r = 0) => {
    let g = FOLK[id],
      w = g.walk;
    (Object.assign(w, { x, z, r, go: 0, stay: 1 }), g.position.set(x, 0, z), (g.rotation.y = r), (S.sh = ""));
  },
  // everybody of this story at the right place for this step
  bxSetup = () => {
    let s = Q.bx.s;
    ((S.bxs = s), (S.caught = 0));
    for (let k = 0; k < 5; k++) (k < 4 || s !== RB.DELIVER) && putActor(k < 4 ? "bx" + k : "bxy", -300 - k * 3, 0);
    if (s === RB.FOLLOW) {
      putActor("bxy", ...TAIL[0], PI / 2);
      S.tail = { n: 1, look: 0, last: null, walked: 0 };
    } else if (s === RB.TAKE && S.tail) (putActor("bxy", ...TAIL[TAIL.length - 1], PI), (S.tail = { away: 0 }));
    if (s === RB.FIND || s === RB.CHASE) {
      Q.bx.who ??= 0;
      SUSPECTS.forEach(([x, z], k) => (s === RB.FIND || k === Q.bx.who) && putActor("bx" + k, x, z, [0.2, PI - 0.4, 0.1, PI + 0.5][k]));
      s === RB.CHASE && (S.flee = { n: 0, tired: 0 });
    }
    REDBOX.visible = s === RB.TAKE;
    let [x, z] = BOX_AT();
    REDBOX.position.set(x, 0.17, z);
  },
  REDBOX,
  seen = () => {
    // he saw you: back to where you both were when he last looked away
    let t = S.tail,
      c = t.last;
    (hush(), speakOne("B1_see", "bxy"), [220, 175].forEach((f, k) => ding(f, k * 0.14, 0.14)));
    pop("He saw you", "<small>Stand still when he looks round</small>");
    (cut(), (S.v = 0), (stick.push = 0), (stick.fx = void 0), (stick.id = null));
    if (c) (putActor("bxy", c.x, c.z, c.r), (t.n = c.n), S.bike && getOff(1), (S.x = c.px), (S.z = c.pz));
    ((t.look = 0), (t.safe = 1.5));
  },
  stepBox = (dt) => {
    if (!Q.bx) return;
    // the first phone rings as soon as it may, and the arrow goes there once
    let free = /^(third|first)$/.test(S.mode);
    if (free && !S.heat && !S.cr && !S.opn && bxLive() && !Q.bx.rang && !current() && !S.pick && !phOn() && !S.ring) {
      (((Q.bx.rang = 1), (Q.bx.on = 1)), save(), pop("A phone is ringing", "<small>Who can that be?</small>"), guide());
    }
    if (S.bxs !== Q.bx.s && REDBOX && S.mode !== "talk") (bxSetup(), Q.bx.on && free && guide());
    let id = ringing();
    for (let k in PHONES) PHONES[k].lamp && (PHONES[k].lamp.visible = k === id && Math.floor((S.T || 0) * 5) % 2 === 0);
    if (id && free) {
      S.ringT = (S.ringT || 0) - dt;
      if (S.ringT < 0) {
        let d = Math.hypot(S.x - PHONES[id][0], S.z - PHONES[id][1]);
        ((S.ringT = 2.6), d < 45 && ringSound(0.05 * (1 - d / 48) ** 1.6 + 0.002));
      }
    }
    eatLabel();
    if (!free) return;
    let s = Q.bx.s;
    if (S.race) {
      let r = S.race,
        was = Math.ceil(r.t);
      r.t -= dt;
      let now = Math.ceil(r.t);
      now !== was && now < 11 && now > 0 && ding(now < 6 ? 1175 : 880, 0, 0.05);
      if (r.t <= 0) {
        ((S.race = null), (Q.bx.slow = Math.min(3, (Q.bx.slow || 0) + 1)), save());
        ([330, 262, 196].forEach((f, k) => ding(f, k * 0.16, 0.12)), pop("Too late", "<small>The first phone rings again, and you get more time</small>"), guide());
      }
    }
    if (s === RB.FOLLOW && S.tail) stepTail(dt);
    if ((s === RB.TAKE || s === RB.DELIVER) && S.tail && S.tail.away < AWAY.length) strideTo(FOLK.bxy.walk, AWAY[S.tail.away], 1.9, dt) && ++S.tail.away === AWAY.length && putActor("bxy", -312, 0);
    if (s === RB.CHASE && !S.caught) stepFlee(dt);
    for (let k of ["bxy", "bx0", "bx1", "bx2", "bx3"]) { let g = FOLK[k], w = g.walk; (g.position.set(w.x, 0, w.z), w !== S.busy && (g.rotation.y = w.r)); }
  },
  stepTail = (dt) => {
    let t = S.tail,
      w = FOLK.bxy.walk,
      d = Math.hypot(S.x - w.x, S.z - w.z);
    w.go = 0;
    t.safe = Math.max(0, (t.safe || 0) - dt);
    if (t.look) {
      // first he stops, then he turns round; you have half a second
      t.look += dt;
      if (t.look > 0.5) w.r += angle(Math.atan2(S.x - w.x, S.z - w.z) - w.r) * Math.min(1, dt * 9);
      if (t.look > 0.85 && t.look < 2.3 && S.v > 0.3 && d < 22 && !t.safe) return seen();
      if (t.look > 2.6) ((t.look = 0), (t.last = { x: w.x, z: w.z, r: w.r, n: t.n, px: S.x, pz: S.z }), (t.walked = 0));
      return;
    }
    // too close: he hears you
    if (d < 1.9 && !t.safe) return seen();
    // too far: he takes his time, so nobody ever loses him
    if (d > 17) return;
    let from = w.dist;
    if (strideTo(w, TAIL[t.n], 1.75, dt)) {
      if (++t.n >= TAIL.length) {
        (bxStep(RB.TAKE), bxSetup(), [659, 784].forEach((f, k) => ding(f, k * 0.1)));
        return guide();
      }
    }
    t.walked += w.dist - from;
    if (t.walked > 8.5 + (t.n % 3) * 1.5) ((t.look = 0.01), ding(494, 0, 0.1), ding(740, 0.1, 0.1), pop("Stand still", "<small>He is looking round</small>"));
  },
  stepFlee = (dt) => {
    let w = FOLK["bx" + Q.bx.who].walk,
      d = Math.hypot(S.x - w.x, S.z - w.z),
      f = S.flee;
    w.go = 0;
    f.tired += dt;
    // fast at first, out of breath later, and he waits when you are far behind
    let v = d > 26 ? 0 : (d > 13 ? 3.2 : 4.35) - Math.min(1.1, f.tired * 0.03);
    v && strideTo(w, FLIGHT[f.n], v, dt) && (f.n = (f.n + 1) % FLIGHT.length);
    if (d < 1.35 && f.tired > 1) {
      ((S.caught = 1), (w.go = 0), (S.sh = ""), [523, 659, 784, 1047].forEach((q, k) => ding(q, k * 0.07)), pop("You got him", "<small>Now ask him who sent him</small>"), S.bike && getOff(1), guide());
    }
  };

// ---- the phones: a post, a little roof, the sign and a red receiver; the lamp on top blinks while it rings
function buildPhones({ add, flat, plane, mat, into }) {
  let b = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  for (let k in PHONES) {
    let [x, z, r] = PHONES[k];
    into(x, 0, z, r, () => {
      add(b(0.16, 1.5, 0.12), flat("#4A4E56"), 0, 0.75, -0.06);
      add(b(0.62, 0.1, 0.4), flat("#6A6E76"), 0, 0.05, 0);
      add(b(0.66, 0.78, 0.1), flat("#9E2E23"), 0, 1.36, -0.02);
      for (let s of [-1, 1]) add(b(0.07, 0.78, 0.42), flat("#C44234"), s * 0.33, 1.36, 0.14);
      add(b(0.84, 0.07, 0.56), flat("#8E2620"), 0, 1.78, 0.1);
      add(b(0.76, 0.33, 0.12), flat("#8E2620"), 0, 1.98, 0.2);
      add(plane("sign_phone", 0.72, 0.33, { fit: 1 }), mat("sign_phone", { glow: 1 }), 0, 1.98, 0.262);
      // the set itself: grey case, screen, keys, receiver on its hook
      add(b(0.36, 0.46, 0.12), flat("#C8C4BC"), 0.05, 1.36, 0.08);
      add(b(0.2, 0.09, 0.02), flat("#8ABF8A"), 0.09, 1.5, 0.145);
      for (let i = 0; i < 9; i++) add(b(0.04, 0.035, 0.02), flat("#3A3E46"), 0.03 + (i % 3) * 0.06, 1.4 - ((i / 3) | 0) * 0.055, 0.145);
      add(b(0.07, 0.34, 0.07), flat("#2A2A30"), -0.19, 1.37, 0.13);
      for (let s of [-1, 1]) add(b(0.09, 0.09, 0.11), flat("#2A2A30"), -0.19, 1.37 + s * 0.14, 0.15);
      let lamp = (PHONES[k].lamp = add(b(0.2, 0.14, 0.2), flat("#FFC83A", { glow: 1 }), 0, 2.22, 0.16, 0, { nc: 1, nr: 1 }));
      ((lamp.free = 1), (lamp.visible = !1));
    });
    block(x - 0.42, x + 0.42, z - 0.32, z + 0.32);
    solid(x - 0.35, x + 0.35, z - 0.12, z + 0.3, 0, 2.15);
    STILL.push({ x, z });
  }
}
for (let [k, [x, z, r]] of Object.entries(PHONES)) {
  let s = Math.cos(r);
  SPOTS.push({
    id: k, say: "Answer the phone", extra: 1, r: 1.6, when: () => ringing() === k, at: () => [x, z + s * 0.95], face: r,
    cam: [x + s * 0.5, 1.62, z + s * 1.5], look: [x, 1.36, z], talk: (i) => phoneTalk(i, SPOTS.find((q) => q.id === k)),
  });
  NPC[k] = { n: "Unknown caller", k: "man" };
}
SPOTS.push({
  id: "redbox", say: "Take the red box", extra: 1, r: 1.5, when: () => Q.bx.s === RB.TAKE, at: () => BOX_AT(),
  act: () => {
    (give("redbox"), (Q.bx.open = 0), bxStep(RB.DELIVER));
    onward();
    pop("You have the red box", "<small>He said: don't open it</small>");
  },
});
for (let k = 0; k < 4; k++) {
  SPOTS.push({ id: "bx" + k, say: "Talk to this man", extra: 1, r: 1.6, when: () => (Q.bx.s === RB.FIND ? 1 : Q.bx.s === RB.CHASE && !!S.caught && k === Q.bx.who), at: () => whereIs("bx" + k), talk: (i) => suspectTalk(i, SPOTS.find((q) => q.id === "bx" + k)) });
  NPC["bx" + k] = { n: "Man", k: "man" };
}
SHAPES.redbox = (x, y, z) => (y > 3 || y < -7 || Math.abs(x) > 8 || Math.abs(z) > 5 ? 0 : y === -7 || y === -4 ? (Math.abs(x) > 7 || y === -4 ? "#8E1E1A" : "#E8483C") : y > -6 && y < -1 && Math.abs(x) < 2 && z > 4 ? "#F6CC6C" : Math.abs(x) > 6 && (y === 3 || y < -5) ? "#F6CC6C" : "#C8242E");
Object.assign(GOODS_EN, { redbox: "red box" });
// what the four men on the Bund and the man in yellow look like
var BX_LOOKS = {
  bx0: { hair: "lin", body: jacket("#2E6AC8", "#1E4A96"), head: {}, arm: ["#2E6AC8", "#1E4A96"], leg: ["#4A4640", "#34312C", "#2A2A30"] },
  bx1: { hair: "uncle", body: jacket("#3E9A54", "#2A7040"), head: {}, arm: ["#3E9A54", "#2A7040"], leg: ["#5E4A3A", "#46372C", "#2A2A30"] },
  bx2: { hair: "lin", body: jacket("#F2EEE6", "#CFC8BC"), head: { "#221D2C": "#3A2A20", "#463F5E": "#6A5038" }, arm: ["#F2EEE6", "#CFC8BC"], leg: ["#3E4D70", "#2D3954", "#26242C"] },
  bx3: { hair: "lin", body: jacket("#2C2A32", "#1A181E"), head: {}, arm: ["#2C2A32", "#1A181E"], leg: ["#8E8A84", "#6E6A64", "#2A2A30"] },
  bxy: { hair: "uncle", body: jacket("#F2C22E", "#C08E16"), head: { "#6E5844": "#2E2A32", "#5E4A38": "#242028", "#4A3A2C": "#1A181E" }, arm: ["#F2C22E", "#C08E16"], leg: ["#3E3A44", "#2A2830", "#2A2A30"] },
};

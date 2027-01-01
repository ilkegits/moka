var save = () => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(Q));
    } catch {}
    hud();
  },
  hud = () => {
    ((el("#purse b").textContent = Q.money), el("#purse").setAttribute("aria-label", `${Q.money} yuan`));
    // the money shows for a moment when it changes; otherwise it stands in the Missions panel
    if (hud.money !== undefined && hud.money !== Q.money) (el("#purse").classList.add("show"), clearTimeout(hud.t), (hud.t = setTimeout(() => el("#purse").classList.remove("show"), 4500)));
    hud.money = Q.money;
  },
  isOpen = (i) => perk() >= fo[i] || isActive(i) || Q.seen.includes(i),
  roundOf = (i) => {
    let e = JOBS[i],
      t = Q.r[i] ?? Q.round;
    return { ...e, ...e.rounds[t % e.rounds.length], n: t % e.rounds.length };
  },
  newRounds = () => {
    let i = GIVERS.filter((e) => Q.done[e]);
    for (let e of i) Q.r[e] = (Q.r[e] ?? Q.round) + 1;
    return ((Q.done = {}), i.length);
  },
  isActive = (i) => Q.active.includes(i),
  nextGiver = () => [S.pick, ...GIVERS].find((i) => i && isOpen(i) && !Q.done[i] && !isActive(i) && !(inStory(i) && i !== S.pick)),
  current = () => Q.active[Q.active.length - 1],
  fb = (i) => {
    let e = Q.hsk < 2 ? i + "~1" : Q.hsk > 2 ? i + "~3" : i;
    return e in LINES ? e : i;
  },
  speak = async (i) => {
    let e = i.map(fb),
      t = ++Zl,
      n = e.map((a) => LINES[a]),
      me = (S.who && NPC[S.who.id]) || NPC.passer,
      own = n.find((a) => a.who !== "*"),
      s = own ? own.who : me.n;
    ((el("#who").textContent = s),
      (el("#line").innerHTML = ruby(n.flatMap((a) => a.zh))),
      (el("#en").textContent = n.map((a) => a.en).join(" ")),
      (el("#box").hidden = !1),
      (el("#box").onclick = (a) => {
        let r = a.target.closest(".w");
        if (r) return showMeaning(r);
        (stopMic(), speak(i));
      }),
      hideMeaning());
    let clip = (a) => (LINES[a].who === "*" ? `${a}.${me.k}` : a);
    warmVoices(e.map(clip));
    for (let a of e) if ((await speakOne(a, VOICE_FOLK[s] || S.who?.id, clip(a)), t !== Zl || (await wait(130), t !== Zl))) return;
  },
  hush = () => {
    (Zl++, stopVoice(), hideMeaning());
  },
  note = (i, e, t) => {
    el("#goal").innerHTML = `<b>${i}</b>${e ? `<span class="now">${e}</span>` : ""}${t ? `<span class="pay">${t}</span>` : ""}<span id="far" class="${S.blue ? "pin" : ""}">${S.far || ""}</span>`;
  },
  noteTea = (i) => {
    let e = tellTea(i),
      t = [...e.extra].join(" \xB7 "),
      n = current(),
      s = n && roundOf(n);
    i.drink || e.what || t
      ? note(
          cap(e.what || "your drink"),
          t,
          i.drink ? shortOf(teaCost(i)) || `${teaCost(i)} of your ${Q.money} yuan` : `You have ${Q.money} yuan`,
        )
      : note(s && s.shop === "tea" ? s.todo : "Order what you like", "", `You have ${Q.money} yuan`);
  },
  pb = matchMedia("(pointer: coarse)").matches,
  mode = (i) => {
    ((S.mode = i), (document.body.dataset.mode = i), (stick.push = 0), (stick.fx = void 0), (stick.id = null), (S.turn = 0));
    for (let e in keys) keys[e] = 0;
  },
  guide = () => {
    if (S.heat) return heatGuide();
    if (S.opn === 2) return note("Talk to him", "", "The man with the red box");
    if (S.cr) return crGuide();
    if (S.wantTo) return wantGuide();
    if (ktOn()) return ktGuide();
    if (scOn()) return scGuide();
    if (phOn()) return phGuide();
    if (Q.bx.on && bxLive()) return bxGuide();
    let i = !Q.fm && current(),
      e = i && roundOf(i),
      s = nowStep(),
      left = nowLevel().tasks.find((t) => !taskDone(t));
    if (S.pick && isOpen(S.pick) && !isActive(S.pick)) return note(roundOf(S.pick).title, "A small job", `Earns ${roundOf(S.pick).reward} yuan`);
    if (e) return note(bringable(e.want || {}) ? e.bring : e.todo, "", `Earns ${e.reward} yuan`);
    if (!S.told && Q.lv === 1 && !Q.st) return note(s.t, "", pb ? "Slide to walk, slide faster to run" : "Drag or use the arrow keys, hold Shift to run");
    if (s) return note(s.t, "", s.sub);
    left && note(left.t, "", `Then level ${Q.lv + 1} starts`);
  },
  sayLabel = (i, e = "", t = 0, n = "#say") => {
    ((S.ears = t), el(n).classList.toggle("live", !!t), (el(n + " b").textContent = i), (el(n + " small").textContent = e));
  },
  MIC_WHY = {
    silence: ["Speak", "I didn't hear anything. Tap to try again."],
    blocked: ["Speak", "The microphone is blocked. Use the words."],
    service: ["Speak", "Speech needs Chrome and internet. Use the words."],
  },
  TILES = {
    tea: [
      ["Drinks", "milk matcha fruit coffee"],
      ["Your way", "big mid pearls half nosugar full noice lessice hot"],
      ["Say", "want one done price menu scan cash"],
    ],
    cafe: [
      ["Food", "cafe bread cake"],
      ["How many", "single two three one twocup"],
      ["Say", "want price menu scan cash byew"],
    ],
    bun: [
      ["Food", "meat veg tegg soy"],
      ["How many", "single two three"],
      ["Say", "want price menu scan cash byew"],
    ],
    tang: [
      ["Tanghulu", "haw berry grape"],
      ["How many", "onestick twostick"],
      ["Say", "want price menu scan cash byew"],
    ],
    super: [
      ["Goods", "water dairy eggw noodle chips"],
      ["How many", "oneb twob onebox twobox threep"],
      ["Say", "want price menu scan cash byew"],
    ],
    cloth: [
      ["Clothes", "teew pantsw"],
      ["Colour", "redw yelloww bluew greenw blackw whitew"],
      ["Size", "bigw midw smallw"],
      ["Say", "want price colorq tryw scan cash byew"],
    ],
    bake: [
      ["Pastries", "croi tart pine bigcake"],
      ["How many", "single two three"],
      ["Say", "want price menu scan cash byew"],
    ],
    flower: [
      ["Flowers", "rose sunf tulip"],
      ["How many", "q1束 q2束"],
      ["Say", "want price menu scan cash byew"],
    ],
    paper: [
      ["Things", "note pen book_ map_"],
      ["How many", "single q1支 q1本 q1张"],
      ["Say", "want price menu scan cash byew"],
    ],
    xlb: [
      ["Food", "xlb tang2 teac"],
      ["How many", "q1份 q2份 q1碗 one"],
      ["Say", "want price menu scan cash byew"],
    ],
    squid: [
      ["Food", "squid sjb teac"],
      ["How many", "q1串 q2串 q1份 q1杯"],
      ["Say", "want price menu scan cash byew"],
    ],
    gift: [
      ["Souvenirs", "card tower fan"],
      ["How many", "q1张 single q1把"],
      ["Say", "want price menu scan cash byew"],
    ],
    cv: [
      ["Things", "cafe onig oj"],
      ["How many", "one twocup single q1瓶"],
      ["Say", "want price menu scan cash byew"],
    ],
    fruit: [
      ["Fruit", "apple banana orange melon"],
      ["How many", "single two three"],
      ["Say", "want price menu scan cash byew"],
    ],
  },
  cg = ((TILES.snack = TILES.xlb), TILES.tea),
  dg = "Menu",
  Ys = [],
  menuOpen = (i) => {
    ((el("#menu").hidden = !i),
      el("#box").classList.toggle("small", i || !el("#eng").hidden),
      el("#open").setAttribute("aria-expanded", i),
      (el("#open").textContent = i ? "Close" : dg),
      i ? (stopMic(), helper.open(0), (Ys.length = 0), Sd(), el("#find").value && ((el("#find").value = ""), Dd())) : el("#find").blur());
  },
  Sd = () => {
    ((el("#mine").innerHTML = Ys.length
      ? Ys.map((i, e) => `<button data-n="${e}" aria-label="Take out ${LINES["w_" + i].en}">${ruby(LINES["w_" + i].zh)}</button>`).join("")
      : "<span>Tap words to build your sentence</span>"),
      (el("#tellit").disabled = !Ys.length));
  },
  plain = (i) =>
    i
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9一-鿿 ]/g, ""),
  DICT = DATA.words
    .split(
      `
`,
    )
    .map((i) => {
      let [e, t, n] = i.split("|");
      return {
        z: e,
        p: t,
        e: n,
        q: plain(t).replace(/ /g, ""),
        m: n.split(/;/).map((s) =>
          plain(s.replace(/\([^)]*\)/g, ""))
            .trim()
            .replace(/^to /, ""),
        ),
      };
    }),
  lookUp = (i) => {
    let e = i.trim(),
      t = plain(e)
        .trim()
        .replace(/^to (?=.)/, ""),
      n = t.replace(/ /g, "");
    if (!t) return [];
    let s = /[一-鿿]/.test(e);
    return DICT.map((a, r) => {
      let o = 0;
      return (
        s
          ? (o = a.z === e ? 9 : a.z.startsWith(e) ? 7 : a.z.includes(e) ? 5 : e.includes(a.z) && a.z.length > 1 ? 4 : 0)
          : (a.m.forEach((l, h) => {
              let c =
                l === t
                  ? 9 - h * 0.5
                  : l.startsWith(t + " ")
                    ? 6 - h * 0.3
                    : (" " + l + " ").includes(" " + t + " ")
                      ? 5 - h * 0.3
                      : t.length > 2 && l.startsWith(t)
                        ? 4.4 - h * 0.3
                        : t.length > 2 && (" " + l).includes(" " + t)
                          ? 3 - h * 0.2
                          : 0;
              o = Math.max(o, c);
            }),
            a.q === n ? (o = Math.max(o, 8.6)) : n.length > 1 && a.q.startsWith(n) && (o = Math.max(o, 3.6))),
        [o && o - r * 4e-4 - a.z.length * 0.05, r]
      );
    })
      .filter((a) => a[0] > 0)
      .sort((a, r) => r[0] - a[0])
      .slice(0, 12)
      .map((a) => a[1]);
  },
  mb = () => {
    let i = el("#find").value,
      e = lookUp(i);
    if (!i.trim()) return Dd();
    ((el("#tiles").innerHTML = e.length
      ? `<div class="hits">${e
          .map((t) => {
            let n = DICT[t];
            return ((LINES["w_d" + t] ||= { who: "Lin", zh: [[n.z, n.p, 0]], en: n.e }), `<button data-w="d${t}">${ruby([[n.z, n.p, 0]])}<small>${n.e}</small></button>`);
          })
          .join("")}</div>`
      : "<p>No word found. Try a simpler English word.</p>"),
      (el("#tiles").scrollTop = 0));
  },
  Dd = () => {
    el("#tiles").innerHTML = cg
      .map(
        ([i, e]) =>
          `<h2>${i}</h2><div>${e
            .split(" ")
            .map((t) => `<button data-w="${t}">${ruby(LINES["w_" + t].zh)}<small>${LINES["w_" + t].en}</small></button>`)
            .join("")}</div>`,
      )
      .join("");
  },
  menu = (i, e) => {
    ((cg = i),
      (dg = e),
      (el("#open").textContent = e),
      (el("#find").value = ""),
      Dd(),
      (el("#find").oninput = mb),
      (el("#look").onclick = () => {
        (el("#menu").hidden && menuOpen(!0), el("#find").focus());
      }),
      (el("#tiles").onclick = (t) => {
        let n = t.target.closest("button");
        !n || Ys.length > 7 || (hush(), Ys.push(n.dataset.w), Sd(), speakOne("w_" + n.dataset.w, "Lin"));
      }),
      (el("#mine").onclick = (t) => {
        let n = t.target.closest("button");
        n && (Ys.splice(+n.dataset.n, 1), Sd());
      }),
      (el("#open").onclick = () => menuOpen(el("#menu").hidden)));
  },
  listen = (i, e, t) =>
    new Promise((n) => {
      let s = 0,
        a = (o) => {
          s || ((s = 1), heardWords(o), stopMic(), hush(), menuOpen(!1), helper.open(0), (el("#offer").hidden = !0), n(o));
        },
        r = async () => {
          if (!i() || s) return;
          (hush(), wakeAudio(), el("#menu").hidden || menuOpen(!1), sayLabel("Listening...", "Say it in Chinese", 1));
          let o = await hear((l) => {
            i() && !s && l && sayLabel("Listening...", l, 1);
          });
          if (!(!i() || s)) {
            if (o.heard) {
              let ok = ((S.mic = 1), helper.check(o.heard));
              return ok && (sayLabel("Speak", `I heard: ${o.heard[0]}`), a(ok));
            }
            if (o.why === "stopped") return S.aim ? sayLabel("Now say it", "Tap, then say it in Chinese") : sayLabel("Speak");
            (o.why !== "silence" && (S.mic = 0), sayLabel(...MIC_WHY[o.why]));
          }
        };
      ((API.tell = (o) => a([].concat(o))),
        (el("#talk").hidden = !1),
        (el("#say").hidden = !CAN_HEAR),
        (el("#say").onclick = () => (el("#say").classList.contains("live") ? stopMic() : r())),
        (el("#tellit").onclick = () => {
          let o = Ys.map((l) => LINES["w_" + l].zh[0][0]).join("");
          o && a([o]);
        }),
        (el("#offer").hidden = !t),
        t &&
          ((el("#offer b").textContent = t.offer),
          (el("#offer span").textContent = `Earns ${t.reward} yuan`),
          (el("#yes").onclick = async () => {
            s || (hush(), await speakOne("w_okw", "Lin"), a(["好的"]));
          }),
          (el("#no").onclick = () => a(["不行"]))));
    }),
  API = {},
  shakeSound = () => {
    if (!(!AC || AC.state !== "running"))
      for (let i = 0; i < 9; i++) {
        let e = (AC.sampleRate * 0.05) | 0,
          t = AC.createBuffer(1, e, AC.sampleRate),
          n = t.getChannelData(0);
        for (let o = 0; o < e; o++) n[o] = (Math.random() * 2 - 1) * (1 - o / e) ** 2;
        let s = AC.createBufferSource(),
          a = AC.createBiquadFilter(),
          r = AC.createGain();
        ((s.buffer = t),
          (a.type = "bandpass"),
          (a.frequency.value = i % 2 ? 2600 : 1900),
          (r.gain.value = 0.13),
          s.connect(a).connect(r).connect(AC.destination),
          s.start(AC.currentTime + i * 0.13));
      }
  },
  barkSound = () => {
    if (!(!AC || AC.state !== "running"))
      for (let i of [0, 0.24]) {
        let e = AC.createOscillator(),
          t = AC.createGain(),
          n = AC.currentTime + i;
        ((e.type = "sawtooth"),
          e.frequency.setValueAtTime(520, n),
          e.frequency.exponentialRampToValueAtTime(210, n + 0.11),
          t.gain.setValueAtTime(8e-4, n),
          t.gain.linearRampToValueAtTime(0.09, n + 0.015),
          t.gain.exponentialRampToValueAtTime(8e-4, n + 0.13),
          e.connect(t).connect(AC.destination),
          e.start(n),
          e.stop(n + 0.15));
      }
  },
  swapGeo = (i, e) => {
    (i.geometry.dispose(), (i.geometry = e));
  },
  carry = async () => {
    let i = Q.bag[Q.bag.length - 1];
    if (((S.cup = i ? 1 : 0), i)) {
      let e = (t) => (Q.wear.tee ? recolor(t, teeArm(Q.wear.tee)) : t);
      ((cupArm.userData.base = HANDS.c.userData.base = null), swapGeo(cupArm, e(cupArmGeo(i))), await wait(20), swapGeo(HANDS.c, e(handGeo(1, i))));
    }
    S.sh = "";
  },
  cut = () => {
    ((el("#cut").className = ""), el("#cut").offsetWidth, (el("#cut").className = "go"));
  },
  stand = (i, e = 1.02) =>
    e > 0 ? { x: e, z: i, r: -PI / 2 + 0.28, yaw: -PI / 2 + 0.34, d: 2.75, off: 0 } : { x: e, z: i, r: PI / 2 - 0.28, yaw: PI / 2 - 0.34, d: 2.75, off: 0 },
  at = (i, e) => () => [i, e],
  CAFE = T(-9, 32, "anfu"),
  SPOTS = [
    { id: "tea", say: "Order a drink", shop: 1, r: 1.25, at: at(1.5, -1.2), cam: [1.42, 1.44, -1.28], look: [3.5, 0.86, -1.2], stand: stand(-1.35) },
    {
      id: "bun",
      say: "Buy food",
      key: "b",
      shop: 1,
      r: 1.3,
      at: at(-10.72, 21.3),
      cam: [-10.65, 1.44, 21.32],
      look: [-10.72, 0.86, 23.4],
      stand: { x: -10.58, z: 20.9, r: -PI + 0.28, yaw: -PI + 0.34, d: 2.75, off: 0 },
    },
    {
      id: "fruit",
      say: "Buy fruit",
      key: "f",
      shop: 1,
      r: 1.3,
      at: at(8.5, 20.3),
      cam: [8.58, 1.46, 19.64],
      look: [8.5, 0.9, 21.72],
      stand: { x: 8.6, z: 20.1, r: PI - 0.28, yaw: PI - 0.34, d: 2.75, off: 0 },
    },
    {
      id: "tang",
      say: "Buy tanghulu",
      key: "h",
      shop: 1,
      r: 1.35,
      at: at(-12, -22.9),
      cam: [-11.9, 1.5, -22.3],
      look: [-12, 0.95, -24.7],
      stand: { x: -11.9, z: -22.8, r: 0.28, yaw: 0.34, d: 2.75, off: 0 },
    },
    {
      id: "super",
      say: "Pay at the till",
      key: "s",
      shop: 1,
      r: 1.3,
      at: at(25, 3.75),
      cam: [25.08, 1.46, 3.95],
      look: [25, 0.92, 1.9],
      stand: { x: 24.9, z: 3.85, r: 0.28, yaw: 0.34, d: 2.4, off: 0 },
    },
    {
      id: "cloth",
      say: "Buy clothes",
      shop: 1,
      r: 1.35,
      at: () => whereIs("seller"),
      cam: [24, 1.42, -8.75],
      look: [26.1, 0.88, -9],
      stand: { x: 24.4, z: -8.6, r: -PI / 2 + 0.35, yaw: -PI / 2 + 0.1, d: 2.6, off: 0 },
    },
    { id: "lost", say: "Talk to the traveller", r: 1.5, at: () => whereIs("traveller") },
    { id: "uncle", say: "Talk to the uncle", r: 1.5, at: () => whereIs("uncle") },
    { id: "monk", say: "Talk to the monk", r: 1.5, at: () => whereIs("monk") },
    { id: "girl", say: "Talk to Xiaoyu", r: 1.6, at: () => whereIs("girl") },
    { id: "kai", say: "Talk to Kai", r: 1.4, at: () => whereIs("kai") },
    { id: "nana", say: "Talk to Grandma", r: 1.5, at: () => whereIs("nana") },
    { id: "qing", say: "Talk to Qingqing", r: 1.5, at: () => whereIs("qing") },
    { id: "zhou", say: "Talk to Grandpa Zhou", r: 1.5, at: () => whereIs("zhou") },
    {
      id: "cafe",
      say: "Buy coffee",
      key: "a",
      shop: 1,
      r: 1.3,
      // two cafes, one barista: Anfu Road, and the one on the river while you are there
      // the counter on Anfu Road looks east, the one on the river south
      mid: (a, b) => (atRiver() ? [RIVER.bar[0] + a, RIVER.bar[1] + b] : [CAFE[0] + b, CAFE[1] - a]),
      at() { return this.mid(0, 1.1); },
      get cam() { let [x, z] = this.mid(0.07, 1.12); return [x, 1.44, z]; },
      get look() { let [x, z] = this.mid(0, -1); return [x, 0.86, z]; },
      get stand() { let [x, z] = this.mid(0.1, 1.5), r = atRiver() ? 0 : PI / 2; return { x, z, r: r + 0.28, yaw: r + 0.34, d: 2.75, off: 0 }; },
    },
    { id: "photo", say: "Talk to the tourist", extra: 1, r: 1.5, at: () => whereIs("tourist"), cam: [1.1, 1.2, -18.6], look: [1.75, 1.62, -21] },
    { id: "wish", say: "Make a wish", extra: 1, r: 1.5, at: () => whereIs("novice") },
    { id: "home", say: "Go inside", extra: 1, door: 1, r: 1.15, at: () => HOME.lin.door, face: PI, act: () => enter("lin") },
    { id: "knock", say: "Knock on the door", extra: 1, door: 1, r: 1.15, at: () => HOME.li.door, face: PI / 2, cam: [-20.75, 1.45, 3.5], look: [-23, 1.2, 3.4] },
    { id: "out", say: "Go outside", extra: 1, inn: 1, r: 0.95, at: at(HOME.lin.x, 1.95), floor: 0.05, act: () => goOut() },
    { id: "out2", say: "Go outside", extra: 1, inn: 1, r: 0.95, at: at(HOME.li.x, 1.95), floor: 0.05, act: () => goOut() },
    { id: "bed", say: "Go to sleep", extra: 1, inn: 1, r: 1.05, at: at(HOME.lin.x - 1.05, -0.75), act: () => sleep() },
    { id: "closet", say: "Change clothes", extra: 1, inn: 1, r: 1, at: at(HOME.lin.x + 1.6, 0.1), act: () => closet() },
    { id: "shelf", say: "Use the shelf", extra: 1, inn: 1, r: 0.95, at: at(HOME.lin.x + 1.2, -1.55), act: () => useShelf() },
    { id: "li", say: "Talk to Granny Li", extra: 1, inn: 1, r: 1.25, at: at(HOME.li.x, 0.55), cam: [HOME.li.x + 0.06, 1.34, 0.85], look: [HOME.li.x, 0.9, -1.4] },
  ],
  whereIs = (i) => {
    let e = FOLK[i].position;
    return [e.x, e.z];
  },
  // everybody can be talked to, always; a ring only marks shops, doors, and people who want something
  shown = (i) => (i.when ? i.when() : i.bike ? !S.bike : !0),
  marked = (i) => {
    if (!shown(i) || i.id === "passer" || i.id === "hail") return !1;
    if (i.shop || i.extra) return !0;
    if (phTalk(i.id) || (Q.bx.on && bxTalk(i.id))) return !0;
    return nowStep()?.at === i.id || isActive(i.id) || (GIVERS.includes(i.id) && isOpen(i.id) && !Q.done[i.id] && !inStory(i.id));
  },
  folkOf = (i) =>
    FOLK[{ lost: "traveller", uncle: "uncle", girl: "girl", monk: "monk", kai: "kai", nana: "nana", qing: "qing", zhou: "zhou", photo: "tourist", wish: "novice", chen: "chen", mei: "mei", tower: "guide", abbot: "abbot", boss: "boss", lan: "lan", rail: "rail", dali: "dali", huo: "huo", driver: "driver", cabby: TAXI.who, guard: "guard" }[i] || i],
  // where the yellow arrow points
  bridgeEnd = (side) => ({ id: "bridge", at: () => [side < 0 ? BRIDGE.a + 1.5 : BRIDGE.b - 1.5, BRIDGE.z] }),
  // on the other side of the Huangpu
  inPudong = (x = S.x, z = S.z) => z < SU.from && (z > 87 || (x > 124 && z > 8)),
  // everything you can be asked to do is in Shanghai: from Suzhou the arrow points to the train
  target = (i) => {
    let t = goalOf(i);
    if (t && onIsle()) return { ...spotOf("boat4"), to: t }; // the way back starts with the boat
    return t && inSu() && t.at()?.[1] < SU.from ? { ...spotOf("trainback"), to: t } : t;
  },
  goalOf = (i) => {
    if (S.heat || S.opn === 1) return null;
    if (S.opn === 2) return spotOf("opm");
    if (!i && S.cr) return crTarget();
    if (!i && S.wantTo) return wantSpot();
    if (!i && ktOn()) return ktTarget();
    if (!i && scOn()) return scTarget();
    if (!i && phOn()) return phTarget();
    if (!i && Q.bx.on && bxLive()) return bxTarget();
    let job = i || S.pick || (!Q.fm && current());
    if (job && !(S.pick === job && Q.done[job])) {
      let t = roundOf(job);
      return SPOTS.find((s) => s.id === (isActive(job) && t.want && !bringable(t.want) ? t.shop : job));
    }
    let s = nowStep(),
      at = s ? s.at : nowLevel().tasks.find((t) => !taskDone(t))?.at;
    if (s && s.did === "ferry" && Q.ticket) at = "ferry";
    // rooms are reached through their doors
    let room = { abbot: "temple", boss: "office", lan: "office", huo: "hot" }[at];
    if (room && S.home !== room) at = { temple: "temple", office: "officed", hot: "hotd" }[room];
    // the river is crossed on the ferry, or on the bridge when that is nearer (or in a taxi)
    let far = /^(chen|tower|gift|officed|cv)$/.test(at);
    if (at === "bridge") return bridgeEnd(S.x > (BRIDGE.a + BRIDGE.b) / 2 ? -1 : 1);
    if (at && !S.home && at !== "ferry" && at !== "ticket" && inPudong() !== far && at !== "job" && at !== "env" && at !== "bike" && !byBridge(...(SPOTS.find((p) => p.id === at)?.at() || [0, 0]))) at = far ? (Q.ticket ? "ferry" : "ticket") : "ferry2";
    if (at === "job") at = nextGiver() || GIVERS.find((g) => isActive(g));
    if (at === "env") return { id: "env", at: () => envNear() || [S.x, S.z], rest: !envNear() };
    return at && SPOTS.find((p) => p.id === at);
  };

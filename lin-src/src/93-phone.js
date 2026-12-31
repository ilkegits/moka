// Lin's phone: messages, contacts and calls. Nobody ever starts to talk by himself: a call rings, and you answer it with a tap.
// Q.ph: m = all messages {w: who, l: line, img, miss}, un = unread per person, c = people you have met, q = messages still to come,
// on = the phone story the arrow follows ("" none), and one number per story (see 94).
var CONTACTS = {
    uncle: ["王叔叔", "Wáng shūshu"], girl: ["小雨", "Xiǎoyǔ"], li: ["李奶奶", "Lǐ nǎinai"], nana: ["陈奶奶", "Chén nǎinai"], kai: ["小凯", "Xiǎokǎi"], mei: ["美美", "Měimei"],
    zhou: ["老周", "Lǎo Zhōu"], chen: ["老陈", "Lǎo Chén"], qing: ["青青", "Qīngqing"], lan: ["小兰", "Xiǎolán"], dali: ["大力", "Dàlì"], xm: ["小明", "Xiǎomíng"], hong: ["小红", "Xiǎohóng"],
  },
  free = () => /^(third|first)$/.test(S.mode),
  // the two callers without a name, until you have met them
  stranger = (id) => (id === "tw" && Q.ph.tw < TW.PARK) || (id === "xm" && Q.ph.wn < 4) || (id === "hong" && Q.ph.ph < 4),
  nameOf = (id) => (stranger(id) ? "Unknown number" : NPC[id].n),
  metBy = (id) => {
    if (id === "xm") return Q.ph.wn >= 4;
    if (id === "hong") return Q.ph.ph >= 4;
    if (id === "sc_yun") return Q.sc.s > 0;
    if (Q.ph.c[id] || Q.seen.includes(id)) return !0;
    for (let l = 1; l <= Math.min(Q.lv, 9); l++) if (LEVELS[l].steps.some((s, k) => (l < Q.lv || k < Q.st) && (s.at === id || (id === "li" && s.inside === "li")))) return !0;
    return !1;
  },
  // ---- pictures: the town itself, drawn once more from another place
  shoot = (cam_, look, o = {}) => {
    let keep = {};
    for (let k of ["mode", "cam", "look", "home", "bow", "seeLin", "face", "speak", "drawn"]) keep[k] = S[k];
    let folk = Object.entries(FOLK).map(([n, g]) => [n, g, g.visible]),
      ar = arrow.visible;
    Object.assign(S, { mode: "talk", cam: cam_, look, home: o.home || null, bow: null, seeLin: o.lin ? 1 : 0, face: 0, speak: null, sh: "" });
    for (let [n, g] of folk) n !== "lin" && (g.visible = o.only ? o.only.includes(n) : inRooms(g.position.x, g.position.z) === !!o.home && Math.hypot(g.position.x - cam_[0], g.position.z - cam_[2]) < 45);
    arrow.visible = !1;
    o.lin && FOLK.lin.position.set(S.x, deck(S.x, S.z), S.z);
    let t = S.T || 0,
      ph = o.who && FOLK[o.who].ph;
    // not while the eyes are shut
    for (let k = 0; k < 30 && ph !== undefined && (Math.floor(t * 6) / 6 + ph) % 3.4 > 3; k++) t += 0.1;
    S.shooting = o.only;
    draw(t);
    S.shooting = null;
    let c = document.createElement("canvas"),
      w = canvas.width * (o.part || 1),
      h = Math.min(canvas.height, w * (o.tall || 1));
    ((c.width = o.px || 240), (c.height = Math.round((c.width * h) / w)));
    c.getContext("2d").drawImage(canvas, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h, 0, 0, c.width, c.height);
    for (let [, g, v] of folk) g.visible = v;
    (Object.assign(S, keep), (S.sh = ""), (arrow.visible = ar), draw(S.T || 0));
    return c.toDataURL("image/jpeg", 0.84);
  },
  FACES = {},
  faceOf = (id) => {
    if (stranger(id)) return "";
    if (FACES[id]) return FACES[id];
    let g = FOLK[id];
    if (!g) return "";
    let { x, y, z } = g.position,
      s = g.scale.y;
    // somebody who is not in town at the moment gets the picture later
    if (x < -250) return "";
    let r = g.rotation.y + 0.22,
      e = (y < -0.05 ? y + 0.02 : y) + 1.17 * s,
      home = inRooms(x, z) ? Object.keys(HOME).find((h) => Math.abs(HOME[h].x - x) < 9) : null;
    return (FACES[id] = shoot([x + Math.sin(r) * 1.38 * s, e + 0.1, z + Math.cos(r) * 1.38 * s], [x, e, z], { who: id, only: [id], home, px: 132, tall: 1 }));
  },
  faceImg = (id) => {
    let f = faceOf(id);
    return f ? `<img class="face" src="${f}" alt="">` : `<span class="face none"><svg width="26" height="32" viewBox="0 0 13 16" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 0h7v2h2v5h-2v2H8v2H5V7h3V6h1V3H4v3H1V2h2zM5 13h3v3H5z"/></svg></span>`;
  },
  // ---- messages
  unread = () => Object.values(Q.ph.un).reduce((a, b) => a + b, 0),
  badge = () => {
    let n = unread();
    ((el("#cell i").hidden = !n), (el("#cell i").textContent = n), el("#cell").setAttribute("aria-label", n ? `Phone, ${n} new` : "Phone"));
  },
  text = (w, l, img) => {
    Q.ph.m.push({ w, l, ...(img ? { img } : {}) });
    // the newest forty stay, and pictures only in the newest of them
    Q.ph.m.length > 40 && Q.ph.m.shift();
    Q.ph.m.filter((m) => m.img).slice(0, -4).forEach((m) => delete m.img);
    ((Q.ph.un[w] = (Q.ph.un[w] || 0) + 1), save(), badge());
    [1568, 2093].forEach((f, k) => ding(f, k * 0.09, 0.07));
    l && free() && pop(nameOf(w), `<small>${img ? "A photo. Look at your phone" : LINES[l].zh.length > 9 ? "A new message" : ruby(LINES[l].zh)}</small>`);
  },
  later = (w, l, s) => (Q.ph.q.push({ w, l, s }), save()),
  // ---- the panel
  openPhone = (who) => {
    if (S.boat || S.eat) return;
    (stopVoice(), hideMeaning(), el("#pop").classList.remove("go"), (S.face = 0), (S.tab = S.tab || "m"), (S.thread = who || null));
    ((el("#phone").hidden = !1), mode("log"), drawPhone());
  },
  threads = () => {
    let o = new Map();
    for (let m of Q.ph.m) (o.delete(m.w), o.set(m.w, m));
    return [...o].reverse();
  },
  zhName = (id) => (stranger(id) ? "" : ruby([CONTACTS[id]])),
  drawPhone = () => {
    let w = S.thread,
      b = el("#screen");
    for (let t of ["m", "c"]) el(`#tab_${t}`).setAttribute("aria-pressed", !w && S.tab === t);
    ((el("#tab_m i").textContent = unread()), (el("#tab_m i").hidden = !unread()));
    if (w) {
      Q.ph.un[w] && ((Q.ph.un[w] = 0), save(), badge(), (el("#tab_m i").textContent = unread()), (el("#tab_m i").hidden = !unread()));
      let here = S.mate?.id === w,
        list = Q.ph.m.filter((m) => m.w === w);
      b.innerHTML = `<header><button data-back aria-label="Back"><svg width="14" height="22" viewBox="0 0 7 11" shape-rendering="crispEdges" aria-hidden="true"><path d="M5 0h2v2H6v1H5v1H4v1H3v1h1v1h1v1h1v1h1v2H5v-1H4V9H3V8H2V7H1V6H0V5h1V4h1V3h1V2h1V1h1z"/></svg></button>${faceImg(w)}<span><b>${nameOf(w)}</b>${zhName(w)}</span><button data-call="${w}" ${here ? "disabled" : ""}>${here ? "Is with you" : "Call"}</button></header><div id="msgs">${
        list.length
          ? list
              .map((m) =>
                m.miss
                  ? `<p class="miss">Missed call</p>`
                  : `<div class="msg">${m.img ? `<img src="${m.img}" alt="A photo of a place in town">` : ""}${m.l ? `<div class="zh">${ruby(LINES[m.l].zh)}</div><small>${LINES[m.l].en}</small><button data-play="${m.l}" aria-label="Listen"><svg width="22" height="18" viewBox="0 0 11 9" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 3h2V2h1V1h1V0h1v9H4V8H3V7H2V6H0zM7 3h1v3H7zM9 1h1v7H9z"/></svg></button>` : ""}</div>`,
              )
              .join("")
          : `<p class="none">No messages. Call and say hello.</p>`
      }</div>`;
      let m = el("#msgs");
      m.scrollTop = m.scrollHeight;
      return;
    }
    if (S.tab === "m") {
      let l = threads();
      b.innerHTML = l.length
        ? `<ul>${l
            .map(([id, m]) => `<li><button data-who="${id}">${faceImg(id)}<span><b>${nameOf(id)}</b><em lang="zh-CN">${m.miss ? "Missed call" : m.l ? LINES[m.l].zh.map((z) => z[0]).join("") : "Photo"}</em></span>${Q.ph.un[id] ? `<i>${Q.ph.un[id]}</i>` : ""}</button></li>`)
            .join("")}</ul>`
        : `<p class="none">No messages yet.</p>`;
      return;
    }
    let l = Object.keys(CONTACTS).filter(metBy);
    b.innerHTML = l.length
      ? `<ul>${l.map((id) => `<li><button data-who="${id}">${faceImg(id)}<span><b>${nameOf(id)}</b>${zhName(id)}</span></button><button data-call="${id}" aria-label="Call ${nameOf(id)}" ${S.mate?.id === id ? "disabled" : ""}><svg width="24" height="24" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path d="${HANDSET}"/></svg></button></li>`).join("")}</ul>`
      : `<p class="none">Nobody yet. Talk to people in town, then you can call them.</p>`;
  },
  HANDSET = "M1 0h3v1h1v3H4v1h1v1h1v1h1v1h1V7h3v1h1v3h-1v1H9v-1H7v-1H5V9H4V8H3V7H2V5H1V3H0V1h1z",
  phoneTap = (e) => {
    let w = e.target.closest(".w"),
      b = e.target.closest("button");
    if (w && !(b && b.dataset.who)) return showMeaning(w);
    if (!b) return hideMeaning();
    let d = b.dataset;
    if (d.play) return (hideMeaning(), wakeAudio(), void speakOne(d.play));
    if (d.call) return dial(d.call);
    (stopVoice(), hideMeaning());
    if (d.back !== undefined) S.thread = null;
    else if (d.who) S.thread = d.who;
    else if (d.tab) ((S.tab = d.tab), (S.thread = null));
    drawPhone();
  },
  // ---- calls
  holdPhone = () => {
    let k = (t) => (Q.wear.tee ? recolor(t, teeArm(Q.wear.tee)) : t);
    ((cupArm.userData.base = null), swapGeo(cupArm, k(cupArmGeo({ item: "phone", n: 1 }))), (S.cup = 1), (S.sh = ""));
  },
  toot = (t = 0) => {
    // the tone while it rings on the other side
    if (!AC || AC.state !== "running") return;
    let o = AC.createOscillator(),
      g = AC.createGain(),
      a = AC.currentTime + t;
    ((o.frequency.value = 450), g.gain.setValueAtTime(0, a), g.gain.linearRampToValueAtTime(0.06, a + 0.02), g.gain.setValueAtTime(0.06, a + 0.7), g.gain.linearRampToValueAtTime(0, a + 0.74), o.connect(g).connect(AC.destination), o.start(a), o.stop(a + 0.8));
  },
  // in front of his face, where nothing stands in between
  callView = () => {
    let y = deck(S.x, S.z),
      h = S.home && HOME[S.home],
      ok = (a, d, slim) => {
        for (let u = 0.3; u <= d; u += 0.3) {
          let [x, z] = [S.x + Math.sin(a) * u, S.z + Math.cos(a) * u];
          if (h ? Math.abs(x - h.x) > h.w / 2 - 0.15 || Math.abs(z) > h.d / 2 - 0.15 : !air(x, y + 1.2, z) || (slim && u > 0.5 && AIRMAP.full(x, y + 1.2, z, AIRMAP.slim))) return !1;
        }
        return !0;
      },
      best = null;
    // no post or tree in front of him either, if there is such a place
    for (let slim of [1, 0]) for (let d of [2.3, 1.7, 1.2]) for (let a of [0.3, -0.3, 0.7, -0.7, 1.2, -1.2, 1.8, -1.8, 2.5, -2.5, 3.1]) best ||= ok(S.r + a, d, slim) && [a, d];
    let [a, d] = best || [0.3, 1.2];
    // he turns a little towards you, so his face can be seen from any side
    Math.abs(a) > 0.8 && ((S.r += a - Math.sign(a) * 0.4), (a = Math.sign(a) * 0.4));
    ((S.cam = [S.x + Math.sin(S.r + a) * d, y + 1.22, S.z + Math.cos(S.r + a) * d]), (S.look = [S.x, y + 1.22 - d * 0.24, S.z]));
    (FOLK.lin.position.set(S.x, y, S.z), (FOLK.lin.rotation.y = S.r), (S.go = 0), (S.v = 0));
  },
  call = async (who, fn, out) => {
    S.bike && getOff(1);
    (stopVoice(), hideMeaning(), (S.ring = null), ringPanel(), (el("#phone").hidden = !0));
    let face = faceImg(who);
    ((S.call = { who, here: [] }), (S.who = { id: who, call: 1 }), (S.busy = null), (S.near = null), (el("#act").hidden = !0));
    let n = ++talkId,
      i = () => n === talkId;
    (callView(), mode("talk"), cut(), menuOpen(!1), sayLabel("Speak", "Tap to start"), (el("#talk").hidden = el("#offer").hidden = el("#box").hidden = !0), (S.give = 0), (S.no ||= {}));
    ((el("#caller").innerHTML = face), (el("#leave").textContent = "Hang up"), holdPhone());
    note(nameOf(who), "", out ? "Calling..." : "On the phone");
    if (out) {
      (toot(), toot(1.5));
      await wait(2300);
      if (!i()) return;
      note(nameOf(who), "", "On the phone");
    }
    await fn({ i, who, spot: S.who });
  },
  hangUp = () => {
    if (!S.call) return;
    ((S.call = null), (S.thin = null), (el("#caller").innerHTML = ""), (el("#leave").textContent = "Leave"), ding(420, 0, 0.06), ding(330, 0.09, 0.06), carry());
    S.nextRing = Math.max(S.nextRing || 0, (S.T || 0) + 14);
  },
  // you call somebody: a story may have something to say first
  dial = (who) => {
    if (S.mate?.id === who) return;
    let fn = dialStory(who) || (metBy(who) ? (c) => chat(c.i, c.spot) : nobody);
    return call(who, fn, 1);
  },
  nobody = async (c) => {
    (await tell(c, "P_off")) && leave();
  },
  // ---- somebody calls you
  ringUp = (who, fn) => {
    ((S.ring = { who, fn, t: 0, s: 0 }), ringPanel());
  },
  ringPanel = () => {
    let r = S.ring;
    ((el("#ringing").hidden = !r), el("#cell").classList.toggle("on", !!r));
    r && ((el("#ringing div").innerHTML = `${faceImg(r.who)}<span><b>${nameOf(r.who)}</b>is calling</span>`), (S.near = S.near));
  },
  answerIt = () => {
    let r = S.ring;
    r && free() && (wakeAudio(), call(r.who, r.fn));
  },
  missIt = () => {
    let r = S.ring;
    if (!r) return;
    ((S.ring = null), (S.nextRing = (S.T || 0) + (Q.ph.on ? 18 : 60)), ringPanel());
    let last = Q.ph.m[Q.ph.m.length - 1];
    last?.miss && last.w === r.who || (Q.ph.m.push({ w: r.who, miss: 1 }), (Q.ph.un[r.who] = (Q.ph.un[r.who] || 0) + 1));
    (save(), badge());
  },
  meetFirst = (id) => {
    if (!CONTACTS[id] || metBy(id)) return;
    ((Q.ph.c[id] = 1), (S.newc = id), save());
  },
  stepPhone = (dt) => {
    let on = free();
    if (!on) return;
    let T = S.T || 0;
    if (S.newc && !el("#pop").classList.contains("go")) {
      let id = S.newc;
      ((S.newc = null), pop(`${NPC[id].n} is in your phone`, `<small>${zhName(id)}</small>`));
    }
    for (let m of Q.ph.q) m.s -= dt;
    let k = Q.ph.q.findIndex((m) => m.s <= 0);
    if (k >= 0 && !S.ring && !S.clock && !S.heat && !S.cr && !S.opn) {
      let [m] = Q.ph.q.splice(k, 1);
      text(m.w, m.l);
    }
    if (!Q.ph.hi && metBy("uncle") && Q.intro && !S.opn) ((Q.ph.hi = 1), later("uncle", "P0_a", 7));
    if (S.ring) {
      let r = S.ring;
      ((r.t += dt), (r.s -= dt));
      if (r.s <= 0) {
        // four quick notes, twice: not the sound of the street phones
        r.s = 2.5;
        for (let q of [0, 0.55]) [1047, 1319, 1568, 1319].forEach((f, n) => ding(f, q + n * 0.1, 0.075));
      }
      r.t > 26 && missIt();
    }
    stepStories(dt, T);
  };
SHAPES.phone = (x, y, z) => (Math.abs(x) > 4 || Math.abs(y) > 8 || z < 0 || z > 1 ? 0 : z === 1 && Math.abs(x) < 4 && Math.abs(y) < 7 ? "#8CD0E8" : "#26242C");
Object.assign(NPC, { xm: { n: "Xiaoming", k: "boy" }, hong: { n: "Xiaohong", k: "woman" } });

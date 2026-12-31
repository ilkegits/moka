// says something that has nothing to do with the shop or the errand? Then answer that first.
function aside(who, heard, known) {
  let t = understand(heard);
  if (known.length && !t.has("where", "name", "doing", "like", "tell", "how", "age") && !(t.noun && !NPC[who].sells?.includes(t.noun) && t.has("want", "have"))) return null;
  return answer(who, heard, 1);
}
function meet(i) {
  if (S.bike && !i.bike) getOff(1);
  if (((S.who = i), (el("#act").hidden = !0), (S.near = null), (S.busy = null), i.act)) return i.act();
  meetFirst(i.id === "knock" ? "" : i.id);
  let [e, t] = i.at(),
    up = deck(e, t);
  if (i.cam) ((S.cam = i.cam), (S.look = i.look));
  else {
    let p = i.id === "passer" && passer(),
      a = p ? p.g : folkOf(i.id),
      { a: o, d } = talkSide(e, up, t, Math.atan2(S.x - e, S.z - t));
    ((S.cam = [e + Math.sin(o) * d, 1.42 + up, t + Math.cos(o) * d]), (S.look = [e, 0.86 + up, t]), (a.rotation.y = o + 0.09));
    let l = walkers.find((h) => h.g === a);
    (l && (l.r = o + 0.09), (S.busy = l), i.id === "girl" && !dogState() && barkSound(), p && (NPC.passer.k = p.kind));
  }
  let n = ++talkId,
    s = () => n === talkId;
  return (
    mode("talk"),
    cut(),
    menuOpen(!1),
    sayLabel("Speak", "Tap to start"),
    (el("#talk").hidden = el("#offer").hidden = !0),
    (S.give = 0),
    (S.no ||= {}),
    phTalk(i.id)
      ? phTalk(i.id)(s, i)
      : bxTalk(i.id)
      ? bxTalk(i.id)(s, i)
      : stepFor(i.id) && !stepFor(i.id).inside
      ? playStep(s, i, stepFor(i.id))
      : i.talk
      ? i.talk(s)
      : i.id === "tea"
      ? buyTea(s)
      : i.id === "cloth"
        ? buyClothes(s, i)
        : i.shop
          ? buyGoods(s, i)
          : i.id === "photo"
            ? takePhoto(s)
            : i.id === "wish"
              ? makeWish(s)
              : i.id === "knock"
                ? knock(s)
                : i.id === "li"
                  ? granny(s)
                  : GIVERS.includes(i.id) && (isActive(i.id) || (isOpen(i.id) && !Q.done[i.id] && !S.no[i.id] && !inStory(i.id)))
                    ? talkJob(s, i)
                    : chat(s, i)
  );
}
async function talkJob(i, e) {
  let t = e.id,
    n = roundOf(t),
    s = (o) => [["Words", n.tiles[o]]],
    a = async (o, l, h) => {
      let c = speak(o),
        heard = await listen(i, c, h),
        u = { ...readTalk(heard), heard };
      for (let x; i() && (u.acts.includes("again") || (x = u.acts.length && !h && l !== "small" ? null : aside(t, u.heard, u.acts))); x = null) {
        let heard = await listen(i, speak(u.acts.includes("again") ? o : [...x, o[o.length - 1]]), h);
        u = { ...readTalk(heard), heard };
      }
      return u.acts;
    };
  if (isActive(t) && n.want) {
    let o = bagIndex(n.want, Q.bag),
      l = t[0];
    if ((note(n.title, "", `You have ${Q.money} yuan`), o < 0)) {
      let c = Q.bag.length;
      (await speak([...(c ? [l + "_wrong"] : []), `${l}_r${n.n}`]),
        i() && Q.money < n.give && ((Q.money = n.give), save(), ding(1319), note(n.todo, "They gave you a little more money", `You have ${Q.money} yuan`), await wait(900)),
        await wait(700),
        i() && leave());
      return;
    }
    if ((menu(s("give"), "Words"), note(n.bring), await a([n.back], "give"), !i())) return;
    let h = Q.bag[o];
    (h.item && h.n > n.want.n ? (h.n -= n.want.n) : Q.bag.splice(o, 1),
      await carry(),
      t === "girl" ? barkSound() : ding(988),
      t === "kai" && n.want.color && n.n < 2 && ((Q.kai[n.want.cloth] = n.want.color), save(), dress(), cut()),
      (el("#talk").hidden = !0),
      await speak([n.thanks]),
      await wait(300),
      i() && finishJob(t));
    return;
  }
  if (!isActive(t)) {
    (note(n.title), menu(s("small"), "Words"));
    let o = await a([n.hello], "small");
    if (!i()) return;
    (o.includes("no") && !o.includes("cannot") && !n.small.no && (o = []), menu(s("ask"), "Words"));
    let l = [Am(n, o), n.ask],
      h = "";
    for (let c = 0; !h; c++) {
      if (((o = await a(l, "ask", n)), !i())) return;
      ((h = Tm(o)), (l = [n.ask]));
    }
    if (h === "no") {
      ((S.no[t] = 1), (S.pick = null), (el("#talk").hidden = !0), await speak([n.no]), i() && leave());
      return;
    }
    ((Q.fm = 0), (Q.bx.on = 0), phOff(), (S.pick = null), Q.active.push(t), (Q.money += n.give), n.give && [1319, 1568].forEach((c, u) => ding(c, u * 0.08)), save(), note(n.todo, "", `Earns ${n.reward} yuan`));
  }
  if (n.want) {
    ((el("#talk").hidden = !0), await speak([n.wish]), await wait(900), i() && leave());
    return;
  }
  (menu(s("where"), "Words"), note(n.todo, "", `Earns ${n.reward} yuan`));
  let r = [n.wish];
  for (;;) {
    let o = await a(r, "where");
    if (!i()) return;
    let l = Cm(n, n, o);
    if (l.done) break;
    r = [l.say];
  }
  if (((el("#talk").hidden = !0), await speak([n.thanks]), await wait(300), i())) {
    let o = walkers.find((l) => l.id === "lost");
    ((o.path = n.n
      ? [[-0.95, 3], [-0.6, -20], n.n > 1 ? [-14, -20.6] : [0, -25], [0.2, -20], [-0.95, 8.6]]
      : [
          [-0.95, 3],
          [1.2, -0.4],
          [-0.95, 3],
          [-0.95, 8.6],
        ]),
      finishJob(t));
  }
}
var finishJob = (i) => {
  let e = roundOf(i);
  (closeMic(), hush(), (Q.active = Q.active.filter((s) => s !== i)), (Q.done[i] = 1), (Q.money += e.reward), Q.seen.includes(i) || Q.seen.push(i));
  let t = testWords(i);
  S.last_ = t;
  i === "driver" && (Q.free = 1); // the next ride is on him
  // the story goes on where it was
  Q.bx.rang && bxLive() && !phOn() && (Q.bx.on = 1);
  (did("job"),
    GIVERS.filter(isOpen).every((s) => Q.done[s]) && newRounds(),
    save(),
    (S.pick = null),
    (S.face = 1),
    (el("#box").hidden = el("#talk").hidden = !0),
    mode("end"),
    (el("#quip").hidden = !0),
    (el("#end b").textContent = "Job done"),
    (el("#why").textContent = `You earned ${e.reward} yuan. You have ${Q.money} now.`),
    (el("#again").textContent = "Test my words"),
    (el("#walk").textContent = "Go on"),
    (el("#walk").onclick = onward),
    (el("#again").onclick = () => test(t)),
    showProgress(),
    (el("#end").hidden = !1),
    [659, 784, 1047, 1319].forEach((s, a) => ding(s, a * 0.12)));
};
async function buyTea(i) {
  let e = freshTea(Q.money);
  if ((lend("tea"), menu(TILES.tea, "Menu"), noteTea(e), await speak(["line00"]), !i())) return;
  let t = speak(["line02"]);
  for (;;) {
    let c = await listen(i, t);
    if (!i()) return;
    let known = readTea(c),
      x = aside("tea", c, known.acts || known);
    if (x) {
      t = speak([...x, ...tradeTea(e, { acts: ["again"] }).say]);
      continue;
    }
    let u = tradeTea(e, known);
    if (((e = u.o), noteTea(e), (t = speak(u.say)), u.end)) {
      if (((el("#talk").hidden = !0), await t, !i())) return;
      if (u.end === "bye") return leave();
      break;
    }
  }
  (closeMic(), (el("#box").hidden = !0), shakeSound());
  let n = { ...teaItem(e) };
  Q.money -= teaCost(e);
  for (let c = 0; c < e.n; c++) Q.bag.push({ ...n, n: 1 });
  if (
    (trimBag(),
    save(),
    swapGeo(FOLK.clerk.P.armR, clerkArmGeo(n)),
    await Promise.all([
      carry().then(() => {
        S.cup = 0;
      }),
      wait(1300),
    ]),
    !i() || ((S.give = 1), ding(988), ding(1319, 0.1), await speak(["here_" + teaKind(e)]), await wait(300), !i()))
  )
    return;
  S.give = 0;
  let s = tellTea(e),
    a = [!e.size && "the size", !e.sugar && "how sweet", !e.ice && "how cold"].filter(Boolean),
    r = [!e.size && "medium", !e.sugar && "very sweet", !e.ice && "full of ice"].filter(Boolean),
    o = s.extra.filter((c) => c !== "hot"),
    l = Q.active.find((c) => roundOf(c).want?.drink),
    h = l && fits(roundOf(l).want, Q.bag[Q.bag.length - 1]);
  bought(
    `You got ${e.n > 1 ? "" : "a "}${e.ice === "hot" ? "hot " : ""}${s.what}${o.length ? " with " + andList(o) : ""}`,
    h ? roundOf(l).bring + "." : (a.length ? `You didn't say ${andList(a)}, so it's ${andList(r)}. ` : "") + (l ? "Not what the uncle asked for, so this one is yours. " : ""),
    h ? "" : teaQuip(e),
    "Order again",
  );
}
async function buyGoods(i, e) {
  let t = e.key,
    n = freshGoods(t, Q.money);
  menu(TILES[e.id], "Menu");
  let more = () => (e.id === "bun" && Q.lied ? 2 : 0); // the baker remembers a lie until you say sorry
  let s = () => {
    let l = current(),
      h = l && roundOf(l);
    note(
      n.item
        ? cap(tellGoods(n))
        : nowStep()?.at === e.id
          ? nowStep().t
          : h && h.shop === e.id
          ? h.todo
          : { b: "Buy something to eat", f: "Buy some fruit", h: "Buy a tanghulu", s: "Buy what you need", a: "Buy coffee or bread", bk: "Buy something sweet", fl: "Buy some flowers", pa: "Buy a book or a pen", xl: "Buy something warm", gi: "Buy a souvenir", sq: "Buy grilled squid or buns", cv: "Buy a drink or a snack" }[t],
      "",
      n.item ? shortOf(cost(n) + more()) || `${cost(n)}${more() ? " + 2" : ""} of your ${Q.money} yuan` : `You have ${Q.money} yuan`,
    );
  };
  lend(e.id);
  n.money = Q.money - more();
  s();
  if (e.id === "bun" && (await bakerGift(i), !i())) return;
  if ((await speak(more() ? ["BK_lie"] : [t + "_hello"]), !i())) return;
  let a = speak([t + "_ask"]);
  for (;;) {
    let l = await listen(i, a);
    if (!i()) return;
    let known = readGoods(l),
      x = aside(e.id, l, known.acts);
    if (more() && /对不起|不好意思|抱歉|错了/.test(l.join("|"))) ((Q.lied = 0), (n.money = Q.money), save(), ding(988), s(), (x = ["BK_ok"]));
    if (x) {
      a = speak([...x, ...trade(n, { acts: ["again"] }).say]);
      continue;
    }
    let h = trade(n, known);
    if (((n = h.o), s(), (a = speak(h.say)), h.end)) {
      if (((el("#talk").hidden = !0), await a, !i())) return;
      if (h.end === "bye") return leave();
      break;
    }
  }
  Q.money -= cost(n) + more();
  let r = Q.bag.find((l) => l.item === n.item);
  (r ? ((r.n += n.n), Q.bag.push(...Q.bag.splice(Q.bag.indexOf(r), 1))) : Q.bag.push({ item: n.item, n: n.n }), trimBag(), save(), await carry());
  (e.id === "cafe" && did("cafe"), e.id === "gift" && did("gift"));
  let o = Q.active.find((l) => roundOf(l).want && fits(roundOf(l).want, Q.bag[Q.bag.length - 1]));
  bought(`You bought ${tellGoods(n)}`, o ? roundOf(o).bring + "." : "", { a: "l_yum", b: "l_yum", f: "l_fresh", h: "l_fresh", bk: "l_yum", xl: "l_yum", cv: "l_yum", sq: "l_yum", fl: "l_nice", gi: "l_nice" }[t], "Buy more");
}
async function buyClothes(i, e) {
  let t = freshClothes(Q.money);
  lend("cloth");
  menu(TILES.cloth, "Menu");
  let n = () => {
    let o = current(),
      l = o && roundOf(o),
      h = tellClothes(t);
    note(
      h ? cap(h) : l && l.shop === "cloth" ? l.todo : "Buy something to wear",
      "",
      t.cloth ? shortOf(clothesCost(t)) || `${clothesCost(t)} of your ${Q.money} yuan` : `You have ${Q.money} yuan`,
    );
  };
  if ((n(), await speak(["y_hello"]), !i())) return;
  let s = speak(["y_ask"]);
  for (;;) {
    let o = await listen(i, s);
    if (!i()) return;
    let known = readClothes(o),
      x = aside("cloth", o, known.acts || known);
    if (x) {
      s = speak([...x, ...tradeClothes(t, { acts: ["again"] }).say]);
      continue;
    }
    let l = tradeClothes(t, known);
    if (((t = l.o), n(), (s = speak(l.say)), l.end)) {
      if (((el("#talk").hidden = !0), await s, !i())) return;
      if (l.end === "bye") return leave();
      break;
    }
  }
  Q.money -= clothesCost(t);
  let a = { cloth: t.cloth, color: t.color, size: t.size },
    r = Q.active.find((o) => roundOf(o).want && fits(roundOf(o).want, a));
  (r || did("wear"), r ? (Q.bag.push(a), trimBag()) : ((Q.wear[t.cloth] = t.color), Q.own.some((o) => o.cloth === t.cloth && o.color === t.color) || Q.own.push({ cloth: t.cloth, color: t.color }), dress(), newLook()),
    save(),
    await carry(),
    bought(
      `You bought ${t.cloth === "pants" ? "" : "a "}${tellClothes(t)}`,
      r ? roundOf(r).bring + "." : `You're wearing ${t.cloth === "pants" ? "them" : "it"} now.`,
      "l_nice",
      "Buy more",
    ));
}
async function takePhoto(i) {
  (note("Take a photo"),
    menu(
      [
        ["Words", "okw cant"],
        ["Count", "num1 num2 num3"],
      ],
      "Words",
    ));
  let e = ["ph_hi"];
  for (;;) {
    let t = readTalk(await listen(i, speak(e))).acts;
    if (!i()) return;
    if (t.includes("no") || t.includes("bye")) {
      ((el("#talk").hidden = !0), await speak(["ph_no"]), i() && leave());
      return;
    }
    if (t.includes("count")) break;
    e = t.includes("yes") ? ["ph_count"] : e[0] === "ph_hi" ? ["ph_hi"] : ["ph_huh"];
  }
  ((el("#talk").hidden = el("#box").hidden = !0),
    (S.cheese = 1),
    draw(S.T || 0),
    (el("#shot img").src = canvas.toDataURL("image/jpeg", 0.9)),
    (el("#flash").className = ""),
    el("#flash").offsetWidth,
    (el("#flash").className = "go"),
    shutterSound(),
    (el("#shot").hidden = !1),
    await wait(1900),
    (el("#shot").hidden = !0),
    i() && (did("photo"), await speak(["ph_thanks"]), await wait(400), i() && leave()));
}
async function makeWish(i) {
  (note("Make a wish"),
    menu(
      [
        ["Your wish", "healthw joyw lovew moneyw peacew"],
        ["Say", "want hi byew"],
      ],
      "Words",
    ));
  let e = ["nv_hi"];
  for (;;) {
    let t = readTalk(await listen(i, speak(e))).acts;
    if (!i()) return;
    let n = ["health", "love", "joy", "peace", "money"].find((s) => t.includes(s));
    if (n) {
      ((el("#talk").hidden = !0), (S.rang = S.T), bellSound(), await speak(["nv_" + n]), await wait(900), i() && leave());
      return;
    }
    if (t.includes("no") || t.includes("bye")) {
      ((el("#talk").hidden = !0), await speak(["nv_bye"]), i() && leave());
      return;
    }
    e = t.includes("again") || t.includes("hi") ? ["nv_hi"] : ["nv_huh"];
  }
}
var place = (i, e, t, n) => {
    ((S.home = i), Object.assign(S, { x: e, z: t, yaw: n, r: n + PI, d: 3.4 * EYE.zoom, told: 1, side: void 0 }), cut(), (S.sh = ""));
  },
  enter = (i) => {
    if (doorShut()) return;
    if (i === "lin" && Q.ph.tw === TW.PEEK && Q.ph.on === "tw") return void peek();
    (getOff(1), doorSound(), place(i, HOME[i].x, HOME[i].d / 2 - 1.15, 0), onward());
  },
  goOut = () => {
    doorSound();
    let i = S.home,
      [e, t] = HOME[i].door;
    (place(null, e, t, HOME[i].out ?? (i === "li" ? 0 : PI / 2)), onward());
  };
async function knock(i) {
  if ((note("Visit Granny Li"), menu([["Say", "hi imlin neighbor byew"]], "Words"), await wait(350), knockSound(), await wait(900), !i())) return;
  if (perk() < 2 && Q.tea === void 0 && !bxTalk("li") && !phTalk("li")) {
    (note("Nobody answers", "Granny Li opens her door at level 2"), await wait(1900), i() && leave());
    return;
  }
  for (;;) {
    let t = rd(await listen(i, speak(["l_who"]))).acts;
    if (!i()) return;
    if (!t.includes("again")) {
      if (t.includes("bye")) return leave();
      break;
    }
  }
  if (((el("#talk").hidden = !0), await speak(["l_in"]), !i())) return;
  (doorSound(), place("li", HOME.li.x, 0.55, 0));
  let e = (S.who = SPOTS.find((t) => t.id === "li"));
  ((S.cam = e.cam), (S.look = e.look), await wait(500), i() && granny(i));
}
var lr = {};
async function granny(i) {
  if (phTalk("li")) return phTalk("li")(i, SPOTS.find((t) => t.id === "li"));
  meetFirst("li");
  if (bxTalk("li")) return grannyTalk(i, SPOTS.find((t) => t.id === "li"));
  let story = nowStep();
  if (story && story.at === "knock" && story.run) return playStep(i, SPOTS.find((t) => t.id === "li"), story);
  let e = {
    which: [
      ["Tea", "greent blackt"],
      ["Say", "hotw thanksw byew"],
    ],
    taste: [["Say", "tasty bitter thanksw"]],
    alone: [["Say", "alonew withfam"]],
  };
  note("Tea with Granny Li");
  for (let r in lr) lr[r].visible = !1;
  let t = "which",
    n = [...(Q.bx.end === "sold" ? ["B5_sad"] : []), "l_sit", "l_which"];
  for (menu(e[t], "Words"), el("#talk").hidden = !0; ;) {
    let heard = await listen(i, speak(n)),
      known = rd(heard).acts;
    if (!i()) return;
    let x = known.length ? null : aside("li", heard, known);
    if (x) {
      n = [...x, { which: "l_which", taste: "l_taste", alone: "l_alone" }[t]];
      continue;
    }
    let r = bm(t, known);
    if (((el("#talk").hidden = !0), r.s === "bye")) {
      (await speak(r.say), i() && leave());
      return;
    }
    if (r.tea) {
      pourSound();
      for (let o in lr) lr[o].visible = o === r.tea;
      if ((await wait(1100), !i())) return;
    }
    if (r.s === "end") {
      await speak(r.say);
      break;
    }
    ((n = r.then ? [...r.say, ...r.then] : r.say), r.s !== t && menu(e[r.s], "Words"), (t = r.s));
  }
  if (!i()) return;
  let s = Q.tea !== Q.day;
  if ((await wait(250), await speak([s ? "l_gift" : "l_often"]), !i())) return;
  if (s) {
    Q.tea = Q.day;
    let r = Q.bag.find((o) => o.item === "orange");
    (r ? r.n++ : Q.bag.push({ item: "orange", n: 1 }), trimBag(), save(), await carry());
  }
  (closeMic(),
    hush(),
    (S.face = 1),
    (el("#box").hidden = el("#talk").hidden = !0),
    mode("end"),
    (el("#quip").hidden = !0),
    (el("#end b").textContent = "You had tea with Granny Li"),
    (el("#why").textContent = s ? "Granny Li gave you an orange." : "Granny Li was happy to see you again."),
    (el("#again").textContent = "Test my words"),
    (el("#walk").textContent = "Look around"),
    (el("#again").onclick = () => test(["greent", "blackt", "tasty", "alonew", "neighbor"])),
    (el("#walk").onclick = onward),
    (el("#end").hidden = !1),
    [659, 784, 1047].forEach((r, o) => ding(r, o * 0.13)));
}
async function sleep() {
  let i = ++talkId;
  if (
    (mode("log"),
    (el("#night").hidden = !1),
    (el("#night").className = "go"),
    (el("#night p").innerHTML = ruby(LINES.w_night.zh) + "<small>Good night</small>"),
    await speakOne("w_night", "Lin"),
    await wait(1500),
    i !== talkId)
  )
    return;
  let e = newRounds();
  (Q.day++,
    (Q.tod = 0), // a new morning
    (S.no = {}),
    did("sleep"),
    hideEnvelopes(),
    save(),
    (el("#night p").innerHTML = ruby(LINES.w_morning.zh) + "<small>Good morning</small>"),
    (el("#night").className = "day"),
    await speakOne("w_morning", "Lin"),
    await wait(500),
    i === talkId &&
      ((el("#night").hidden = !0),
      onward(),
      [784, 988, 1319].forEach((t, n) => ding(t, n * 0.12)),
      e ? note("A new day", `${e} new mission${e > 1 ? "s" : ""}, and five hidden red envelopes`) : note("A new day", "Five red envelopes are hidden in town")));
}
var room = (i, e, t, n) => {
    ((el("#room h1").textContent = i),
      (el("#list").innerHTML = e
        .map(([s, a, r, o], l) => `<li><button data-i="${l}" ${o ? "disabled" : ""}><span><b class="zh">${s}</b><span>${a}</span></span><em>${r}</em></button></li>`)
        .join("")),
      (el("#say2").textContent = t),
      (el("#list").onclick = (s) => {
        let a = s.target.closest("button");
        a && n(+a.dataset.i);
      }),
      (el("#room").hidden = !1),
      mode("log"));
  },
  closet = () => {
    let i = [{ cloth: "tee" }, ...Q.own.filter((t) => t.cloth === "tee"), { cloth: "pants" }, ...Q.own.filter((t) => t.cloth === "pants")],
      e = (t) => (t.color ? [LINES[`w_${t.color}w`].zh[0], LINES[t.cloth === "tee" ? "w_teew" : "w_pantsw"].zh[0]] : LINES[t.cloth === "tee" ? "w_jacketw" : "w_jeansw"].zh);
    room(
      "Your clothes",
      i.map((t) => {
        let n = (Q.wear[t.cloth] || "") === (t.color || "");
        return [ruby(e(t)), t.color ? cap(t.color) + (t.cloth === "tee" ? " T-shirt" : " trousers") : t.cloth === "tee" ? "Red jacket" : "Blue jeans", n ? "On" : "Wear", n];
      }),
      i.length < 3 ? "Buy more in the clothes shop." : "",
      (t) => {
        let n = i[t];
        (n.color ? (Q.wear[n.cloth] = n.color) : delete Q.wear[n.cloth], dress(), save(), carry(), ding(988), newLook(), closet());
      },
    );
  },
  Ab = { egg: "eggw" },
  itemRuby = (i) =>
    i.item
      ? ruby(LINES["w_" + (Ab[i.item] || i.item)].zh)
      : i.cloth
        ? ruby([LINES[`w_${i.color}w`].zh[0], LINES[i.cloth === "tee" ? "w_teew" : "w_pantsw"].zh[0]])
        : ruby(LINES["w_" + i.drink].zh),
  itemName = (i) =>
    i.item
      ? cap(tellGoods({ item: i.item, n: Math.min(3, i.n || 1) }))
      : i.cloth
        ? cap(i.color) + (i.cloth === "tee" ? " T-shirt" : " trousers")
        : cap({ milk: "milk tea", fruit: "fruit tea" }[i.drink] || i.drink),
  Jm = [],
  showShelf = () => {
    (Jm.splice(0).forEach((i) => {
      (i.geometry.dispose(), i.removeFromParent());
    }),
      Q.shelf.forEach((i, e) => Jm.push(add(alone(i), voxMat, SHELF[e][0], SHELF[e][1], SHELF[e][2], 0, { nc: 1, nr: 1 }))),
      (S.sh = ""));
  },
  useShelf = () => {
    let i = [...Q.bag.filter((t) => !QUEST.test(t.item)).map((t) => [t, 1]), ...Q.shelf.map((t) => [t, 0])],
      e = Q.shelf.length >= SHELF.length;
    room(
      "Your shelf",
      i.map(([t, n]) => [itemRuby(t), itemName(t) + (n ? "" : ", on the shelf"), n ? "Put here" : "Take", n ? e : Q.bag.length > 5]),
      i.length ? "" : "You have nothing with you. Things you buy can go here.",
      async (t) => {
        let [n, s] = i[t];
        (s ? (Q.bag.splice(Q.bag.indexOf(n), 1), Q.shelf.push(n), did("shelf")) : (Q.shelf.splice(Q.shelf.indexOf(n), 1), Q.bag.push(n)),
          save(),
          showShelf(),
          ding(s ? 784 : 988),
          useShelf(),
          await carry());
      },
    );
  },
  noise = (i, e, t, n, s = "lowpass") => {
    if (!AC || AC.state !== "running") return;
    let a = (AC.sampleRate * n) | 0,
      r = AC.createBuffer(1, a, AC.sampleRate),
      o = r.getChannelData(0);
    for (let u = 0; u < a; u++) o[u] = (Math.random() * 2 - 1) * (1 - u / a) ** 2;
    let l = AC.createBufferSource(),
      h = AC.createBiquadFilter(),
      c = AC.createGain();
    ((l.buffer = r), (h.type = s), (h.frequency.value = e), (c.gain.value = t), l.connect(h).connect(c).connect(AC.destination), l.start(AC.currentTime + i));
  },
  knockSound = () =>
    [0, 0.22, 0.44].forEach((i) => {
      (noise(i, 420, 1.1, 0.09), ding(150, i, 0.16));
    }),
  doorSound = () => {
    (noise(0, 300, 0.5, 0.22), noise(0.16, 700, 0.25, 0.12));
  },
  pourSound = () => {
    for (let i = 0; i < 9; i++) noise(i * 0.11, 900 + i * 90, 0.22, 0.16, "bandpass");
  },
  shutterSound = () => {
    if (!(!AC || AC.state !== "running"))
      for (let i of [0, 0.07]) {
        let e = (AC.sampleRate * 0.03) | 0,
          t = AC.createBuffer(1, e, AC.sampleRate),
          n = t.getChannelData(0);
        for (let r = 0; r < e; r++) n[r] = (Math.random() * 2 - 1) * (1 - r / e) ** 4;
        let s = AC.createBufferSource(),
          a = AC.createGain();
        ((s.buffer = t), (a.gain.value = 0.3), s.connect(a).connect(AC.destination), s.start(AC.currentTime + i));
      }
  },
  bellSound = () => {
    if (!(!AC || AC.state !== "running"))
      for (let [i, e, t] of [
        [132, 0.16, 3.4],
        [198, 0.07, 2.6],
        [265, 0.06, 2],
        [371, 0.035, 1.2],
      ]) {
        let n = AC.createOscillator(),
          s = AC.createGain(),
          a = AC.currentTime;
        ((n.frequency.value = i),
          s.gain.setValueAtTime(e, a),
          s.gain.exponentialRampToValueAtTime(6e-4, a + t),
          n.connect(s).connect(AC.destination),
          n.start(a),
          n.stop(a + t + 0.05));
      }
  },
  Lb = (i) => (i.userData.base ||= i.geometry),
  tintMesh = (i, e) => {
    let t = Lb(i);
    (i.geometry !== t && i.geometry.dispose(), (i.geometry = e ? recolor(t, e) : t));
  },
  dress = () => {
    let i = Q.wear,
      look = lookTint(),
      mixTint = (a, b) => (a || b ? { ...b, ...a } : null),
      e = mixTint(i.tee && teeBody(i.tee), look),
      t = mixTint(i.tee && teeArm(i.tee), look),
      n = i.pants && pantsTint(i.pants),
      s = FOLK.lin.P;
    (tintMesh(s.body, e), tintMesh(s.legs, n), tintMesh(s.armL, t), tintMesh(s.armR, t));
    dressHead(look);
    for (let c of FRAMES) (tintMesh(c.legs, n), tintMesh(c.armL, t), tintMesh(c.armR, t));
    (tintMesh(HANDS.l, t), tintMesh(HANDS.r, t));
    for (let c of [cupArm, HANDS.c]) ((c.userData.base = null), tintMesh(c, t));
    let a = Q.kai,
      r = FOLK.kai.P,
      o = { "#8E9098": 0, "#6E7078": 1 },
      l = a.tee && Object.fromEntries(Object.entries(o).map(([c, u]) => [c, teeBody(a.tee)[u ? "#7A2230" : "#B8343B"]])),
      h = a.pants && { "#4A4640": pantsTint(a.pants)["#3E4D70"], "#34312C": pantsTint(a.pants)["#2D3954"] };
    (tintMesh(r.body, l), tintMesh(r.armL, l), tintMesh(r.armR, l), tintMesh(r.legs, h), (S.sh = ""));
  },
  andList = (i) => (i.length > 1 ? i.slice(0, -1).join(", ") + " and " + i[i.length - 1] : i[0]),
  // never stuck: in every shop, what a mission needs can be paid for
  lend = (shop) => {
    let s = nowStep(),
      wants = [s && s.at === shop && s.has, ...Q.active.map(roundOf).filter((r) => r.shop === shop && r.want && !bringable(r.want)).map((r) => r.want)].filter(Boolean),
      key = SPOTS.find((x) => x.id === shop)?.key,
      price = (w) => (w.drink ? (Bw[w.drink] || Math.max(...Object.values(Bw))) * (w.n || 1) : w.cloth ? CLOTH_COST[w.cloth] : (STOCK[key]?.[w.item] || 0) * (w.n || 1)),
      need = wants.reduce((n, w) => n + price(w), 0);
    if (Q.money < need) ((Q.money = need), save(), ding(988), pop("The uncle lends you some money", `<small>You have ${need} yuan now</small>`));
  },
  bought = (i, e, t, n) => {
    if (checkHas()) {
      let next = nowStep();
      ((e = next ? `Next: ${next.t[0].toLowerCase() + next.t.slice(1)}.` : ""), (Q.fm = 1));
      n = "Buy more";
    }
    (closeMic(), hush());
    let s = S.who,
      a = s.stand;
    ((S.cup = Q.bag.length ? 1 : 0),
      (S.face = 0),
      (S.stand = a),
      (el("#box").hidden = el("#talk").hidden = !0),
      Object.assign(S, { x: a.x, z: a.z, r: a.r, yaw: a.yaw, el: 0.1, zoom: 1, d: a.d, side: a.off }),
      mode("end"),
      (el("#quip").hidden = !t),
      t && (el("#quip").innerHTML = ruby(LINES[t].zh) + `<small>${LINES[t].en}</small>`),
      (el("#end b").textContent = i),
      (el("#why").textContent = `${e.trim()} ${Q.money ? `${Q.money} yuan left.` : "All your money is spent."}`.trim()),
      (el("#again").textContent = n),
      (el("#walk").textContent = "Go on"),
      eatCard(),
      (el("#again").onclick = () => {
        ((el("#end").hidden = !0), meet(s));
      }),
      (el("#walk").onclick = onward),
      (el("#end").hidden = !1),
      t &&
        setTimeout(() => {
          S.mode === "end" && speakOne(t, "Lin");
        }, 500),
      [659, 784, 1047].forEach((r, o) => ding(r, o * 0.13)));
  },
  onward = () => {
    hangUp();
    el("#phone").hidden = !0;
    bar("");
    el("#again").onclick = null;
    (stopVoice(),
      (el("#prog").hidden = !0),
      (el("#found").hidden = !0),
      (S.face = 0),
      (S.busy = null),
      (el("#end").hidden = el("#test").hidden = el("#log").hidden = el("#map").hidden = el("#shot").hidden = el("#room").hidden = el("#set").hidden = el("#avatar").hidden = !0),
      Object.assign(S, S.last === "first" ? { el: 0.1 } : EYE),
      mode(S.last),
      guide(),
      (S.miss = 0),
      eyesLabel(),
      checkLevel());
  },
  leave = () => {
    (talkId++, hush(), closeMic(), menuOpen(!1), helper.open(0), (el("#talk").hidden = el("#box").hidden = el("#offer").hidden = !0), onward());
  },
  WORDLIST = Object.entries(LINES)
    .filter(([i]) => /^w_(?!d\d|q\d|n_|p_|p(year|home|door|me|and|bro)$)/.test(i))
    .map(([i, e]) => [
      i.slice(2),
      e.zh
        .map((t) => t[0])
        .join("")
        .replace(/[，。！？、 ]/g, ""),
    ])
    .sort((i, e) => e[1].length - i[1].length),
  pop = (i, e = "") => {
    let t = el("#pop");
    ((t.innerHTML = `<b>${i}</b>${e}`),
      (t.className = "red"),
      t.offsetWidth,
      t.classList.add("go"),
      clearTimeout(pop.t),
      (pop.t = setTimeout(() => {
        t.className = "red";
      }, 2300)));
  },
  heardWords = (i) => {
    if (!i || !i[0]) return;
    let e = wordsIn(String(i[0]), WORDLIST)
      .filter((t) => !Q.said[t])
      .slice(0, 3);
    e.length &&
      (e.forEach((t) => {
        Q.said[t] = 1;
      }),
      did("word", e.length),
      save(),
      pop(`New word${e.length > 1 ? "s" : ""}`, `<small>${e.map((t) => ruby(LINES["w_" + t].zh.map(([n, s]) => [n.replace(/[，。！？]/g, ""), s]))).join(" ")}</small>`),
      [1175, 1568].forEach((t, n) => ding(t, n * 0.07, 0.05)));
  },
  showProgress = () => {
    let p = progress(),
      s = el("#prog");
    ((s.hidden = !1),
      (s.innerHTML = `<span><b>Level ${Q.lv}</b><em>${p.done} of ${p.all}</em></span><i><u style="width:${(Math.max(0, p.done - 1) / p.all) * 100}%"></u></i><small>${nowLevel().title}</small>`),
      setTimeout(() => {
        let a = el("#prog u");
        a && (a.style.width = (p.done / p.all) * 100 + "%");
      }, 350));
  },
  vg = [],
  hideEnvelopes = () => {
    if (Q.env && Q.env.day === Q.day) return;
    let i = [];
    for (let e = 0; i.length < 5 && e < 9e3; e++) {
      let t = -42 + Math.random() * 155,
        n = -48 + Math.random() * 84,
        s = Math.max(4, 22 - e / 100);
      Math.hypot(t - S.x, n - S.z) > 6 &&
        i.every((a) => Math.hypot(a[0] - t, a[1] - n) > s) &&
        Ub(t, n) &&
        !onLane(t, n) &&
        [
          [0.35, 0],
          [-0.35, 0],
          [0, 0.35],
          [0, -0.35],
        ].every(([a, r]) => walkable(t + a, n + r)) &&
        SPOTS.every((a) => {
          let [r, o] = a.at();
          return Math.hypot(r - t, o - n) > 1.6;
        }) &&
        i.push([+t.toFixed(2), +n.toFixed(2), 0]);
    }
    ((Q.env = { day: Q.day, l: i, big: (Math.random() * 5) | 0 }), save());
  },
  vo = null,
  Ub = (i, e) => {
    if (!vo) {
      vo = new Set();
      let t = [[0, 34]];
      for (; t.length;) {
        let [n, s] = t.pop(),
          a = n + "," + s;
        vo.has(a) || !walkable(n / 2, s / 2) || (vo.add(a), t.push([n + 1, s], [n - 1, s], [n, s + 1], [n, s - 1]));
      }
    }
    return vo.has(Math.round(i * 2) + "," + Math.round(e * 2));
  },
  envelopes = (i) => {
    Q.env &&
      Q.env.l.forEach((e, t) => {
        let n = vg[t];
        if (
          ((n.visible = !e[2] && !S.home),
          !!n.visible &&
            (n.position.set(e[0], 0.62 + Math.round(Math.sin(i * 2.4 + t) * 3) * 0.018, e[1]),
            (n.rotation.y = (Math.floor(i * 8) / 8) * 1.6),
            /third|first/.test(S.mode) && Math.hypot(S.x - e[0], S.z - e[1]) < 0.8))
        ) {
          e[2] = 1;
          let s = t === Q.env.big ? 12 : (1 + Math.random() * 5) | 0,
            a = Q.env.l.filter((o) => o[2]).length,
            r = a === Q.env.l.length;
          ((Q.money += s),
            did("env"),
            save(),
            speakOne("w_packet", "Lin"),
            [988, 1319, 1760].forEach((o, l) => ding(o, l * 0.07)),
            pop(
              `${ruby(LINES.w_packet.zh)} +${s} yuan`,
              `<small>${r ? "You found all of them today" : `Red envelope ${a} of ${Q.env.l.length} today`}</small>`,
            ),
            nowStep() ||
              setTimeout(() => {
                /third|first/.test(S.mode) && !S.bike && onward();
              }, 2400));
        }
      });
  },
  PETS = {},
  pets = (party) => {
    ((PETS.cat.visible = perk() >= 4), (PETS.tank.visible = perk() >= 8), (FOLK.bro.visible = Q.lv > 7 || party === 1), (S.sh = ""));
  },
  stepPup = (i, e) => {
    let t = PETS.pup,
      n = (S.trail ||= []),
      s = (hasPup() || dogState() === 2) && /third|first|end/.test(S.mode) && !S.boat;
    if (((t.G.visible = t.blob.visible = s), !s)) return;
    let a = n[n.length - 1];
    (a && Math.hypot(a[0] - S.x, a[1] - S.z) > 3 && (n.length = 0), (!n.length || Math.hypot(n[n.length - 1][0] - S.x, n[n.length - 1][1] - S.z) > 0.06) && n.push([S.x, S.z]));
    let r = 0,
      o = n.length - 1;
    for (; o > 0 && r < 1.05; o--) r += Math.hypot(n[o][0] - n[o - 1][0], n[o][1] - n[o - 1][1]);
    o > 0 && n.splice(0, o);
    let [l, h] = n[0],
      c = n.length > 1 && S.go;
    (t.x === void 0 || Math.hypot(t.x - l, t.z - h) > 3) && ((t.x = S.x + Math.cos(S.r) * 0.6), (t.z = S.z - Math.sin(S.r) * 0.6));
    let u = r < 0.55,
      f = u ? 0 : l - t.x,
      g = u ? 0 : h - t.z,
      _ = Math.hypot(f, g);
    if (_ > 0.01) {
      t.r = Math.atan2(f, g);
      let m = Math.min(1, e * 9);
      ((t.x += f * m), (t.z += g * m), (t.run = (t.run || 0) + _ * m));
    } else c || (t.r = Math.atan2(S.x - t.x, S.z - t.z));
    (t.G.position.set(t.x, deck(t.x, t.z), t.z),
      (t.G.rotation.y = t.r || 0),
      t.blob.position.set(t.x, 0.008 + deck(t.x, t.z), t.z),
      (t.blob.rotation.z = t.r || 0),
      t.pose(_ > 0.02 ? Math.floor((t.run / 0.4) * 4) % 4 : -1, i));
  };
var testWords = (i) => {
    let e = roundOf(i);
    return [...new Set((e.test + " " + (JOBS[i].test === e.test ? "" : JOBS[i].test)).trim().split(" "))];
  },
  Km = (i) => cap(LINES["w_" + i].en.replace(/, [+\d].*$/, "").replace(/,$/, ""));

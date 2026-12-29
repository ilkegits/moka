// Three things worth a lot of money, and the people who sell them. They begin with a silly price; how far it falls depends on
// what you say and in which order. Also here: the door without a name, and what people remember about you (Q.lied, Q.mean, Q.debt).
var GOLD = ["#F2BE34", "#C08A1E"],
  SELL = {
    scoot: { t: "The fastest scooter", who: "hsc", l: "HS_", p: [600, 520, 450, 380, 320], tiles: "h300 h400", at: [-6.4, 21.1, PI], row: "Faster than every bike", own: "It stands where you left it" },
    flat: { t: "The flat above the Bund", who: "hfl", l: "HF_", p: [1500, 1350, 1200, 1050, 900], tiles: "h900 h1000", at: [-7.5, 53, 0.35], row: "The whole river in your window", own: "Your door is on the Bund" },
    gold: { t: "The golden shirt", who: "ye", l: "HJ_", p: [200, 170, 140, 120, 100], tiles: "h100", row: "Only one in all of Shanghai", own: "In your clothes at home" },
  },
  ownsIt = (id) => (id === "scoot" ? !!Q.scoot : id === "flat" ? !!Q.flat : Q.own.some((o) => o.color === "gold")),
  MINE = { x: -8.2, z: 20.95, r: 0, color: "mine", v: 13.6, mine: 1, lock: () => !Q.scoot },
  // 三百五 = 350, 一千二百 = 1200, 350 = 350
  zhNum = (z) => {
    let d = z.match(/\d+/);
    if (d) return +d[0];
    let m = (z.match(/[零一二两三四五六七八九十百千]{2,}|[一二两三四五六七八九十百千](?=块|元)/) || [])[0];
    if (!m) return 0;
    let sum = 0, n = 0, last = 1;
    for (let c of m) {
      let u = { 十: 10, 百: 100, 千: 1000 }[c];
      if (u) ((sum += (n || 1) * u), (n = 0), (last = u));
      else ((n = "零一二三四五六七八九".indexOf(c === "两" ? "二" : c)), c === "零" && (last = 10));
    }
    return sum + (n && last > 1 ? (n * last) / 10 : n);
  },
  wantRows = () => {
    if (!Q.intro) return "";
    return Object.entries(SELL)
      .map(([id, q]) => {
        let done = ownsIt(id),
          hid = id === "gold" && !Q.door;
        return `<li class="${done ? "ok" : "on"}">${done ? "<div>" : `<button data-go="want_${id}">`}<span>${hid ? "The door without a name" : q.t}<small>${done ? q.own : hid ? "It opens at night, for a word. Two people whisper at the bazaar" : `${q.row}. First price ${q.p[0]} yuan`}</small></span>${done ? "</div>" : "<em>Go</em></button>"}</li>`;
      })
      .join("");
  },
  // the Go buttons of this file and of the deliveries
  wantGo = (g) => {
    if (g === "cr" && S.cr) return (crEnd(), onward());
    ((S.wantTo = g === "cr" ? "cr" : { want_scoot: "hsc", want_flat: "hfl", want_gold: Q.door ? "secret" : "bazaar" }[g]), (S.pick = null), onward());
  },
  wantSpot = () => (S.wantTo === "bazaar" ? { id: "bazaar", at: () => WHISPER } : spotOf(S.wantTo)),
  WANT_T = { cr: "Go to the delivery scooter", hsc: "Look at the fastest scooter", hfl: "Look at the flat above the Bund", secret: "Go to the door without a name", bazaar: "Listen at the bazaar" },
  wantGuide = () => note(WANT_T[S.wantTo], "", S.wantTo === "bazaar" ? "Two people whisper there at night" : ""),
  dark = () => NIGHT.nt.value > 0.55,
  // ---- the word of the day: two people whisper it far away from the door
  WHISPER = [-76.5, 18],
  SECRET = [-22, -10.2, -PI / 2],
  // two doors you can see from the street: the flat on the Bund, and the one without a name with its small red lamp
  wantDoors = () => [
    [carGeo([["#CFC2A4", 1.5, 2.6, 0.16, 0, 1.3, 0], ["#1E4A40", 1.16, 2.3, 0.1, 0, 1.15, 0.08], ["#16382F", 0.05, 2.3, 0.04, 0, 1.15, 0.14], ["#2F6A5C", 0.4, 0.8, 0.04, -0.29, 1.6, 0.14], ["#2F6A5C", 0.4, 0.8, 0.04, 0.29, 1.6, 0.14], ["#E8C050", 0.07, 0.22, 0.06, 0.12, 1.08, 0.16], ["#E8C050", 0.07, 0.22, 0.06, -0.12, 1.08, 0.16], ["#B8A888", 1.8, 0.16, 0.5, 0, 2.7, 0.2], ["#A89878", 1.6, 0.1, 0.4, 0, 0.05, 0.2]], []), -6, 52.02, 0],
    [carGeo([["#2A2226", 1.36, 2.5, 0.16, 0, 1.25, 0], ["#4A2A2E", 1.06, 2.24, 0.1, 0, 1.12, 0.08], ["#38201F", 1.06, 0.08, 0.05, 0, 0.7, 0.13], ["#38201F", 1.06, 0.08, 0.05, 0, 1.95, 0.13], ["#15100F", 0.34, 0.12, 0.05, 0, 1.62, 0.13], ["#C8A040", 0.16, 0.16, 0.06, 0.34, 1.12, 0.14], ["#2A2226", 0.1, 0.1, 0.4, 0, 2.72, 0.2], ["#E8322E", 0.26, 0.3, 0.26, 0, 2.52, 0.38]], []), -22.96, -10.2, PI / 2],
  ],
  PASS = [["moon", /月亮/], ["sun", /太阳/], ["tiger", /老虎/], ["snow", /下雪|雪/], ["tea", /红茶/]],
  passNow = () => PASS[Q.day % PASS.length],
  stepWants = (dt) => {
    if (!free()) return;
    if (S.wantTo) {
      let [x, z] = wantSpot().at();
      if (Math.hypot(x - S.x, z - S.z) < 2.6) ((S.wantTo = ""), guide());
    }
    let on = dark() && !S.heat;
    if (S.whis !== on) ((S.whis = on), putActor("wh0", ...(on ? [WHISPER[0] - 0.55, WHISPER[1], PI / 2] : [-363, 0, 0])), putActor("wh1", ...(on ? [WHISPER[0] + 0.55, WHISPER[1], -PI / 2] : [-366, 0, 0])));
    S.hear = Math.max(0, (S.hear || 0) - dt);
    if (on && !S.home && !S.hear && !S.cr && Math.hypot(S.x - WHISPER[0], S.z - WHISPER[1]) < 4.6) {
      S.hear = 14;
      (async () => {
        for (let id of ["SW_a", "SW_" + passNow()[0]]) {
          if (!free() || Math.hypot(S.x - WHISPER[0], S.z - WHISPER[1]) > 9) return;
          pop(ruby(LINES[id].zh), id === "SW_a" ? "<small>They whisper</small>" : "");
          await speakOne(id, null);
          await wait(id === "SW_a" ? 900 : 200);
        }
      })();
    }
  },
  sellersHere = () => {
    for (let q of [SELL.scoot, SELL.flat]) putActor(q.who, ...q.at);
    putActor("ye", HOME.ye.x, -1.2, 0);
  };
async function haggle(i, id) {
  let q = SELL[id],
    P = q.p,
    H = ((Q.hag ||= {})[id] = Q.hag[id]?.d === Q.day ? Q.hag[id] : { d: Q.day, k: 0, mood: 1, nice: 0, left: 0, bad: 0 }),
    price = () => q.l + P[H.k],
    show = () => note(q.t, `${P[H.k]} yuan`, `You have ${Q.money} yuan`),
    down = (n) => ((H.k = Math.min(P.length - 1, H.k + n)), ding(784), ding(1175, 0.09)),
    out = async () => {
      ((el("#talk").hidden = !0), save());
      await speak(["HG_out"]);
      i() && leave();
    };
  if (H.bad > 1) return out();
  show();
  menu([["Haggle", "pricey cheaper bossnice lowest nobuy buyit"], ["Offer", q.tiles], ["Say", "hi thanksw byew"]], "Haggle");
  let say = [q.l + "hi", price()];
  for (;;) {
    let heard = await listen(i, speak(say));
    if (!i()) return;
    let z = heard.join("|"),
      t = understand(heard),
      n = zhNum(z),
      no = /不买|不要|算了|再见|拜拜|走了/.test(z),
      nice = /真好|好人|漂亮|帅|厉害|好看/.test(z),
      ask_ = /贵|便宜|最低|少一点|打折|优惠/.test(z);
    if (no) {
      // walking away works once
      if (H.left || H.k === P.length - 1) return leave();
      ((H.left = 1), down(2), (say = ["HG_back", price()]));
    } else if (nice) {
      if (H.nice) say = ["HG_no", price()];
      else ((H.nice = 1), (H.mood += 1), ding(988), (say = ["HG_kind", price()]));
    } else if (ask_ && !(n && n < P[H.k])) {
      if (H.k === P.length - 1) say = ["HG_last", price()];
      else if (H.mood > 0) (H.mood--, down(1), (say = [price()]));
      else {
        // asked again and again, with nothing kind in between
        if (++H.bad > 1) return out();
        say = ["HG_angry", price()];
      }
    } else if (n && n < P[H.k]) {
      let low = P[P.length - 1];
      if (n < low * 0.6) {
        if (++H.bad > 1) return out();
        say = ["HG_angry", price()];
      } else if (H.mood > 0) {
        H.mood--;
        let to = P.findIndex((p) => p <= Math.max(n, low));
        down(clamp(to - H.k, 1, 2));
        say = [P[H.k] <= n ? "HG_last" : "HG_no", price()];
      } else say = ["HG_no", price()];
    } else if (n >= P[H.k] || /买|成交|我要/.test(z) || t.has("yes")) {
      if (Q.money < P[H.k]) {
        ((el("#talk").hidden = !0), save());
        await speak(["HG_poor", price()]);
        return await wait(300), i() && (leave(), pop("Not yet", `<small>You need ${P[H.k] - Q.money} yuan more. The price stays until you sleep</small>`));
      }
      return deal(i, id, P[H.k]);
    } else say = t.has("again") ? [price()] : [...(answer(q.who, heard) || ["HG_how"]), price()];
    (show(), save());
  }
}
async function deal(i, id, n) {
  let q = SELL[id];
  ((Q.money -= n), delete Q.hag[id], (el("#talk").hidden = !0));
  if (id === "scoot") Q.scoot = 1;
  if (id === "flat") Q.flat = 1;
  if (id === "gold") (Q.own.push({ cloth: "tee", color: "gold" }), (Q.wear.tee = "gold"), dress(), await carry());
  (save(), [523, 659, 784, 1047, 1319].forEach((f, k) => ding(f, k * 0.1)));
  await speak(["HG_deal"]);
  if (!i()) return;
  let less = q.p[0] - n;
  bxCard(9, [`You paid ${n} yuan`, less ? `You talked the price down by ${less} yuan` : "You paid the first price"],
    { scoot: "Nothing in this town is faster.<b>Not even the guards.</b>", flat: "The door behind you is yours now.<b>Go up and look out of the window.</b>", gold: "There is only one.<b>Everybody will look at you.</b>" }[id], { scoot: "Your new scooter", flat: "Your new home", gold: "The golden shirt" }[id]);
}
// the door without a name
async function secretDoor(i) {
  note("The door without a name", "", dark() ? "It wants a word" : "Nobody is there");
  await wait(300);
  knockSound();
  await wait(900);
  if (!i()) return;
  if (!dark()) return note("Nobody opens", "Come back at night"), await wait(1700), i() && leave();
  menu([["Say", "hi whoareu byew"]], "Say");
  let heard = await listen(i, speak(["DN_ask"]));
  if (!i()) return;
  el("#talk").hidden = !0;
  if (!passNow()[1].test(heard.join("|"))) {
    await speak(["DN_bad"]);
    return i() && (leave(), pop("The wrong word", "<small>Two people whisper at the bazaar. It changes every day</small>"));
  }
  ((Q.door = 1), save());
  await speak(["DN_in"]);
  if (!i()) return;
  (doorShut() || enter("ye"));
}
async function yeTalk(i) {
  if (!Q.yeg) {
    note("Madam Ye", "", "She sees who comes and goes");
    el("#talk").hidden = !0;
    await speak(["DN_gift"]);
    if (!i()) return;
    ((Q.yeg = 1), pay(50));
    await wait(700);
  }
  if (!i()) return;
  if (ownsIt("gold")) return await speak(["DN_hi"]), i() && chat(i, S.who);
  el("#talk").hidden = !1;
  return haggle(i, "gold");
}
COLORS.gold = GOLD;
Object.assign(BX_LOOKS, {
  hsc: { hair: "lin", body: jacket("#E86A2A", "#B04A18"), head: {}, arm: ["#E86A2A", "#B04A18"], leg: ["#2A2A30", "#1E1E24", "#14141A"] },
  hfl: { hair: "clerk", body: jacket("#2E3440", "#1E222C"), head: {}, arm: ["#2E3440", "#1E222C"], leg: ["#2E3440", "#1E222C", "#2A1E1E"] },
  ye: { hair: "auntie", body: jacket("#5A2A6E", "#3E1A50"), head: {}, arm: ["#5A2A6E", "#3E1A50"], leg: ["#3E1A50", "#2A1038", "#1A0A24"] },
  wh0: { hair: "uncle", body: jacket("#3A3644", "#24202C"), head: {}, arm: ["#3A3644", "#24202C"], leg: ["#2A2A30", "#1E1E24", "#14141A"] },
  wh1: { hair: "girl", body: jacket("#4A2E34", "#331E22"), head: {}, arm: ["#4A2E34", "#331E22"], leg: ["#2A2A30", "#1E1E24", "#14141A"] },
});
Object.assign(NPC, { hsc: { n: "Scooter seller", k: "man" }, hfl: { n: "House agent", k: "woman" }, ye: { n: "Madam Ye", k: "granny" } });
BIKES.push(MINE);
SPOTS.push(
  { id: "hsc", say: "Ask about the scooter", extra: 1, r: 1.5, when: () => !Q.scoot && !S.cr, at: () => whereIs("hsc"), talk: (i) => haggle(i, "scoot") },
  { id: "hfl", say: "Ask about the flat", extra: 1, r: 1.5, when: () => !Q.flat && !S.cr, at: () => whereIs("hfl"), talk: (i) => haggle(i, "flat") },
  { id: "roofd", say: "Go up to your flat", extra: 1, door: 1, r: 1.2, when: () => !!Q.flat, at: () => HOME.roof.door, act: () => doorShut() || enter("roof") },
  { id: "out6", say: "Go down", extra: 1, inn: 1, r: 1, at: () => [HOME.roof.x, HOME.roof.d / 2 - 0.6], floor: 0.05, act: () => goOut() },
  { id: "bed2", say: "Go to sleep", extra: 1, inn: 1, r: 1.1, at: () => [HOME.roof.x + 2.2, -0.6], act: () => sleep() },
  { id: "closet2", say: "Change clothes", extra: 1, inn: 1, r: 1, at: () => [HOME.roof.x - 3.1, 1.9], act: () => closet() },
  { id: "secret", say: "Knock", extra: 1, door: 1, r: 1.2, face: SECRET[2], at: () => SECRET, cam: [SECRET[0] + 1.25, 1.5, SECRET[1] + 0.4], look: [SECRET[0] - 1, 1.32, SECRET[1]], talk: (i) => secretDoor(i) },
  { id: "out7", say: "Go outside", extra: 1, inn: 1, r: 1, at: () => [HOME.ye.x, HOME.ye.d / 2 - 0.6], floor: 0.05, act: () => goOut() },
  { id: "ye", say: "Talk to Madam Ye", extra: 1, inn: 1, r: 1.7, at: () => [HOME.ye.x, -0.1], cam: [HOME.ye.x + 0.1, 1.42, 0.75], look: [HOME.ye.x, 0.98, -1.2], talk: (i) => yeTalk(i) },
);

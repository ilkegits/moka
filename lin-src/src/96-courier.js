// Deliveries: a scooter, an order you only hear, a clock. Every one in a row pays more, one mistake and all of it is gone.
// S.cr: { stage: "pick" | "drop", from, to, col, t, of, row: how many in a row, pot, first }
var CR_AT = [6.2, 19.9],
  CR_SHOPS = ["bun", "fruit", "bake", "flower", "tea", "cafe"],
  CR_TO = { park: [-2.2, -368.4], yu: [95.4, -13.6], bund: [172, -24.4], station: [271, -246], jingan: [57.4, -286.4], palace: [0, -21.5], nanjing: [173.7, -70.6], pier: [213, -24.4] },
  CR_COLS = ["blue", "green", "white", "black", "red"],
  CR_PAY = [8, 10, 14, 18, 24, 30, 38, 46],
  crPay = (n) => CR_PAY[Math.min(n, CR_PAY.length - 1)],
  LOAN = { x: CR_AT[0], z: CR_AT[1], r: 0, color: "loan", v: 12.4, mine: 1, lock: () => !S.cr },
  // a small scooter to stand on, nose to +x like the bikes
  scootGeo = (c, box) => {
    let d = darker(c),
      parts = [
        [d, 0.3, 0.08, 0.7, 0, 0.25, 0.06], [c, 0.34, 0.34, 0.6, 0, 0.48, -0.52], ["#2A2A30", 0.3, 0.1, 0.56, 0, 0.7, -0.5], [c, 0.38, 0.66, 0.1, 0, 0.6, 0.44, -0.14], [d, 0.2, 0.1, 0.34, 0, 0.44, 0.64],
        ["#2A2A30", 0.64, 0.05, 0.06, 0, 1.06, 0.36], [c, 0.24, 0.2, 0.16, 0, 0.98, 0.42], ["#FFF4D0", 0.16, 0.13, 0.05, 0, 0.98, 0.52], ["#A8323A", 0.2, 0.08, 0.05, 0, 0.56, -0.84],
      ];
    if (box) parts.push([box, 0.52, 0.46, 0.48, 0, 1, -0.6], [darker(box), 0.54, 0.07, 0.5, 0, 1.25, -0.6], ["#F4F0EC", 0.28, 0.16, 0.03, 0, 1.02, -0.85]);
    return carGeo(parts, [[0.22, 0.12, 0, 0.64], [0.22, 0.13, 0, -0.6]]).rotateY(PI / 2);
  },
  // the place nearest to you where an order can be waiting
  crShop = () => CR_SHOPS.map(spotOf).reduce((a, b) => (Math.hypot(a.at()[0] - S.x, a.at()[1] - S.z) < Math.hypot(b.at()[0] - S.x, b.at()[1] - S.z) ? a : b)),
  crGuide = () => note(S.cr.stage === "pick" ? "Get the order" : "Bring it to the customer", "", "Listen again on your phone"),
  // the first two show the way; after that the arrow comes only when the time is half over
  crTarget = () => {
    let c = S.cr;
    if (Q.cr > 1 && c.t > c.of * 0.45) return null;
    return c.stage === "pick" ? spotOf(c.from) : { id: "cr_to", at: () => CR_TO[c.to] };
  },
  crSay = async (c, ids) => {
    await wait(500);
    for (let id of ids) {
      if (S.cr !== c || !free()) return;
      await speakOne(id, null);
      await wait(200);
    }
  },
  // how far it really is, through the streets
  streetLen = (job, [x, z]) => (navPath(job, x, z) || []).reduce((n, q, k, l) => n + (k ? Math.hypot(q[0] - l[k - 1][0], q[1] - l[k - 1][1]) : 0), 0),
  crNew = (row, pot) => {
    let old = S.cr,
      pick = (l) => l[(Math.random() * l.length) | 0],
      gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
      near = CR_SHOPS.filter((s) => s !== old?.from && gap(spotOf(s).at(), [S.x, S.z]) < (row < 2 ? 60 : 240)),
      from = near.length ? pick(near) : crShop().id,
      p = spotOf(from).at(),
      to = pick(Object.keys(CR_TO).filter((k) => gap(CR_TO[k], p) > 28 && gap(CR_TO[k], p) < (row < 2 ? 135 : 300))),
      col = pick(CR_COLS),
      job = navStart(...p);
    navRun(job);
    let far = Math.max(streetLen(job, [S.x, S.z]), gap(p, [S.x, S.z])) + Math.max(streetLen(job, CR_TO[to]), gap(p, CR_TO[to]) * 1.2),
      t = Math.round(far / 8 + 34 - Math.min(12, row * 2));
    crClear();
    let c = (S.cr = { stage: "pick", from, to, col, t, of: t, row, pot });
    c.ids = [`CR_from_${from}`, `CR_to_${to}`, `CR_col_${col}`];
    Q.ph.m = Q.ph.m.filter((m) => m.w !== "cr");
    for (let l of c.ids) Q.ph.m.push({ w: "cr", l });
    ((Q.ph.un.cr = 1), save(), badge());
    onward();
    pop(ruby(LINES.CR_go.zh), `<small>${LINES.CR_go.en} It is in your phone, too</small>`);
    crSay(c, ["CR_go", ...c.ids]);
  },
  crStart = () => {
    S.bike && getOff(1);
    crHome();
    S.last === "first" && ((S.last = "third"), Object.assign(S, EYE));
    ((S.bike = LOAN), Object.assign(S, { x: LOAN.x, z: LOAN.z, r: LOAN.r + PI / 2, v: 0, told: 1, wantTo: "" }));
    (bellRing(), crNew(0, 0), eyesLabel());
  },
  crClear = () => CR_COLS.forEach((c, k) => putActor("cu_" + c, -345 - 3 * k, 0)),
  crHome = () => {
    let b = LOAN;
    (([b.x, b.z] = CR_AT), (b.r = 0), b.g.position.set(b.x, 0, b.z), b.g.rotation.set(0, 0, 0));
  },
  crEnd = () => {
    ((S.cr = null), crClear());
    S.bike === LOAN && getOff(1);
    (crHome(), (Q.ph.m = Q.ph.m.filter((m) => m.w !== "cr")), (Q.ph.un.cr = 0), save(), badge(), guide());
  },
  crLost = (title, line) => {
    let pot = S.cr.pot;
    ([330, 262, 196].forEach((f, k) => ding(f, k * 0.16, 0.12)), crEnd(), onward());
    pop(title, `<small>${pot ? `The ${pot} yuan are gone` : "Try again any time"}</small>`);
    line && setTimeout(() => speakOne(line, null), 300);
  },
  // three people wait at the place, in different clothes
  crPeople = () => {
    let c = S.cr,
      [x, z] = CR_TO[c.to],
      cols = [c.col, ...CR_COLS.filter((k) => k !== c.col).sort(() => Math.random() - 0.5).slice(0, 2)].sort(() => Math.random() - 0.5),
      got = [];
    for (let r = 0.9; r < 7 && got.length < 3; r += 0.5)
      for (let k = 0; k < 12 && got.length < 3; k++) {
        let a = k * 0.524 + r,
          p = [x + Math.sin(a) * r, z + Math.cos(a) * r];
        walkable(...p) && walkable(p[0] + 0.3, p[1]) && walkable(p[0] - 0.3, p[1]) && carFree(...p, ...p, 1) && got.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 2.7) && got.push(p);
      }
    got.forEach((p, k) => putActor("cu_" + cols[k], ...p, Math.atan2(S.x - p[0], S.z - p[1])));
    c.people = cols.slice(0, got.length);
  },
  crGive = async (col) => {
    let c = S.cr,
      ok = col === c.col;
    onward();
    if (!ok) return crLost(ruby(LINES.CU_no.zh), "CU_no");
    ((c.stage = "done"), c.row++, (c.pot += crPay(c.row - 1)), (Q.cr = (Q.cr || 0) + 1), (Q.crb = Math.max(Q.crb || 0, c.row)), save());
    [659, 784, 1047, 1319].forEach((f, k) => ding(f, k * 0.09));
    speakOne("CU_yes", null);
    ((S.face = 0), (S.v = 0), (el("#prog").hidden = !0), (el("#quip").hidden = !1));
    el("#quip").innerHTML = ruby(LINES.CU_yes.zh) + `<small>${LINES.CU_yes.en}</small>`;
    el("#end b").textContent = c.row > 1 ? `${c.row} in a row` : "Delivered";
    el("#why").textContent = `You have ${c.pot} yuan. The next one adds ${crPay(c.row)}. One mistake and it is all gone.`;
    ((el("#again").textContent = `Take ${c.pot} yuan`), (el("#walk").textContent = "One more"));
    el("#again").onclick = () => {
      let n = c.pot;
      (crEnd(), onward(), pay(n));
    };
    el("#walk").onclick = () => (wakeAudio(), crNew(c.row, c.pot));
    ((el("#end").hidden = !1), mode("log"));
  },
  stepCourier = (dt) => {
    let c = S.cr;
    if (!c || !free() || c.stage === "done") return;
    let was = Math.ceil(c.t);
    c.t -= dt;
    let now = Math.ceil(c.t);
    now !== was && now < 11 && now > 0 && ding(now < 6 ? 1175 : 880, 0, 0.05);
    if (c.t <= 0) return crLost("Too slow", "CR_late");
    if (c.stage === "drop") {
      if (!c.people && Math.hypot(S.x - CR_TO[c.to][0], S.z - CR_TO[c.to][1]) < 26) crPeople();
      for (let k of c.people || []) { let w = FOLK["cu_" + k].walk; (FOLK["cu_" + k].position.set(w.x, deck(w.x, w.z), w.z), (FOLK["cu_" + k].rotation.y = w.r = Math.atan2(S.x - w.x, S.z - w.z))); }
    }
  },
  // shown where something costs more than you have
  shortOf = (cost) => (cost > Q.money ? `${cost} yuan, but you have ${Q.money}. Earn more: Missions, Deliver food` : ""),
  crRow = () => {
    if (!Q.intro) return "";
    let on = !!S.cr;
    return `<li class="on"><button data-go="cr"><span>Deliver food<small>${on ? `${S.cr.pot} yuan so far` : Q.crb > 1 ? `Your best: ${Q.crb} in a row` : `Earns ${CR_PAY[0]} yuan or more. Free to start`}</small></span></button></li>`;
  };
BIKES.push(LOAN);
CONTACTS.cr = ["外卖", "Wàimài"];
NPC.cr = { n: "Deliveries", k: "woman" };
SPOTS.push(
  { id: "cr", say: "Deliver food", extra: 1, r: 1.5, when: () => !S.cr && !S.heat && !S.opn, at: () => [CR_AT[0], CR_AT[1] - 0.8], act: crStart },
  { id: "cr_pick", say: "Take the order", extra: 1, bike: 1, first: 1, r: 2, when: () => S.cr?.stage === "pick", at: () => crShop().at(),
    act: () => {
      let c = S.cr;
      onward();
      if (crShop().id !== c.from) return ((c.t -= 6), ding(262, 0, 0.12), void pop("No order here", "<small>6 seconds lost. Listen again on your phone</small>"));
      ((c.stage = "drop"), ding(988), ding(1319, 0.1), guide(), pop("You have the order", "<small>Where does it go, and who is it for?</small>"));
    } },
);
for (let c of CR_COLS) {
  BX_LOOKS["cu_" + c] = { hair: ["lin", "girl", "uncle", "clerk", "lin"][CR_COLS.indexOf(c)], body: jacket(...COLORS[c]), head: {}, arm: COLORS[c], leg: ["#4A4640", "#34312C", "#2A2620"] };
  NPC["cu_" + c] = { n: "Man", k: "man" };
  SPOTS.push({ id: "cu_" + c, say: "Give the food", extra: 1, bike: 1, first: 1, r: 1.7, when: () => S.cr?.stage === "drop" && !!S.cr.people?.includes(c), at: () => whereIs("cu_" + c), act: () => crGive(c) });
}

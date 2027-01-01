// Where bikes are not allowed. Gardens, temples and the station have a guard at the gate: that costs money.
// In a shop somebody just tells you, and the bike waits outside.
var NOBIKE = [
    // [x0, x1, z0, z1], where the guard stands and looks, where the sign stands
    { id: "yu", box: [64.2, 92.8, -24.6, -1], guard: [94.1, -17.25, 1.571], sign: [95.3, -10.8, 1.571] },
    { id: "yu2", box: [82, 106.4, 31.6, 53.8], guard: [99, 29.2, 3.142], sign: [93.9, 29.2, 3.142] },
    { id: "citygod", box: [60.2, 78.8, 7.6, 49], guard: [73.9, 55.6, 0], sign: [65.2, 55.6, 0] },
    { id: "jingan", box: [54.6, 71, -346.25, -314.25], guard: [67.4, -312.15, 0], sign: [61.4, -311.95, 0] },
    { id: "temple", box: [-15.3, -9.7, -14.3, 2.3], guard: [-17.2, -8.1, -1.571], sign: [-17, -3.9, -1.571] },
    { id: "station", box: [257, 285, -265.3, -257.8], guard: [274.6, -256.7, 0], sign: [266.6, -256.8, 0] },
    { id: "cloth", shop: "seller", box: [22.9, 27.1, -11.6, -6.4] },
    { id: "super", shop: "cashier", box: [22.9, 27.9, 1.4, 8.6] },
    { id: "river", shop: "barista", box: [154, 166, -21.1, -16] },
  ],
  inBox = (b, x, z, m = 0) => x > b[0] - m && x < b[1] + m && z > b[2] - m && z < b[3] + m,
  // the red box (91) has a race and a chase: nobody stops you there, and no taxi helps
  inRace = () => S.race || S.heat || S.opn || (Q.bx.on && (Q.bx.s === RB.CHASE || Q.bx.s === RB.FOLLOW)),
  FINE = 10,
  GUARD = { id: "guard", say: "Talk to the guard", r: 1.4, at: () => whereIs("guard"), talk: (i) => (S.owe ? bikeFine(i) : chat(i, GUARD)) },
  // in every step: did somebody ride in where it is not allowed? Then back to the last place outside
  stepRules = () => {
    // one guard for the whole town: he always stands at the gate that is nearest to you
    if (S.mode !== "talk" && !S.home) {
      let d = (q) => Math.hypot(q.guard[0] - S.x, q.guard[1] - S.z),
        near = NOBIKE.filter((q) => q.guard).sort((a, b) => d(a) - d(b))[0],
        now = GUARD.post;
      if (near !== now && (!now || d(near) + 12 < d(now))) placeGuard(near);
    }
    // whoever walks away from a fine pays it anyway
    if (S.owe && /third|first/.test(S.mode)) payOwed();
    if (!S.bike || S.boat || inRace() || !/third|first/.test(S.mode)) return;
    let z = NOBIKE.find((q) => inBox(q.box, S.x, S.z));
    if (!z) {
      S.ban = "";
      if (!NOBIKE.some((q) => inBox(q.box, S.x, S.z, 0.9)) && deck(S.x, S.z) < 0.05) S.legal = [S.x, S.z];
      return;
    }
    // the first time he explains it. After that he runs
    if (z.guard && Q.fined) return void (S.ban !== z.id && (S.calm || 0) < (S.T || 0) && ((S.ban = z.id), startHeat("yard", [z.guard[0], z.guard[1]], 3)));
    let [x, y] = S.legal && Math.hypot(S.legal[0] - S.x, S.legal[1] - S.z) < 9 ? S.legal : z.guard ? [z.guard[0], z.guard[1] + 1] : [S.x, S.z];
    ((S.x = x), (S.z = y), getOff(1), S.last === "first" && ((S.last = "third"), eyesLabel()));
    if (z.shop) {
      onward();
      let id = "SH_bike";
      (pop(ruby(LINES[id].zh), `<small>${LINES[id].en} Your bike is outside.</small>`), ding(392, 0, 0.07));
      return void speakOne(id, z.shop, `${id}.${z.shop === "barista" ? "boy" : "girl"}`);
    }
    placeGuard(z);
    S.owe = FINE;
    Q.fined = 1;
    whistle();
    meet(GUARD);
  },
  placeGuard = (q) => {
    GUARD.post = q;
    let g = FOLK.guard;
    (g.position.set(q.guard[0], 0, q.guard[1]), (g.rotation.y = q.guard[2]), (S.sh = ""));
  },
  payOwed = () => {
    // you walk away from a taxi without paying: the driver shouts, and a guard hears it. He remembers it, too
    if (S.owed === "taxi") {
      ((S.owe = 0), (S.owed = ""), (Q.debt = 1), save());
      speakOne("TX_run", null);
      return void (startHeat("fare") || pop(ruby(LINES.TX_run.zh), `<small>${LINES.TX_run.en}</small>`));
    }
    let n = Math.min(S.owe, Q.money);
    ((S.owe = 0), (Q.money -= n), save());
    n && pop(`-${n} yuan`, "<small>The fine. No bikes in here</small>");
    S.owed = "";
  },
  whistle = () => [0, 0.3].forEach((t) => {
    if (!AC || AC.state !== "running") return;
    for (let f of [2350, 2420]) {
      let o = AC.createOscillator(), g = AC.createGain(), a = AC.currentTime + t;
      ((o.type = "triangle"), (o.frequency.value = f), g.gain.setValueAtTime(0, a), g.gain.linearRampToValueAtTime(0.05, a + 0.02), g.gain.setValueAtTime(0.05, a + 0.2), g.gain.linearRampToValueAtTime(0, a + 0.25), o.connect(g).connect(AC.destination), o.start(a), o.stop(a + 0.27));
    }
  }),
  paysNow = (z) => /扫|码|现金|微信|支付|手机|给你|给您|卡/.test(z);
// "You can't ride here!" Whoever says sorry pays half
async function bikeFine(i) {
  let sorry = 0,
    show = () => note("No bikes in here", `The fine is ${S.owe} yuan`, `You have ${Q.money} yuan`);
  show();
  menu([["Words", "sorryw nosign walkit scan cash"], ["Say", "hi okw thanksw byew"]], "Words");
  let say = ["GU_a", "GU_b"];
  for (;;) {
    let heard = await listen(i, speak(say));
    if (!i()) return;
    let z = heard.join("|"),
      t = understand(heard);
    if (!sorry && (t.has("sorry") || /对不起|不好意思|抱歉|没看到|不知道/.test(z))) {
      ((sorry = 1), (S.owe = FINE / 2), show(), (say = ["GU_c"]));
      continue;
    }
    if (paysNow(z) || t.has("yes", "bye")) {
      let poor = Q.money < S.owe,
        n = poor ? 0 : S.owe;
      ((S.owe = 0), (Q.money -= n), save(), ding(659), ding(523, 0.12), (el("#talk").hidden = !0));
      await speak([poor ? "GU_e" : "GU_d"]);
      return await wait(250), i() && leave();
    }
    say = t.has("again") ? (sorry ? ["GU_c"] : ["GU_a", "GU_b"]) : [...(t.has("no") ? ["GU_f"] : answer("guard", heard) || ["G_huh"]), sorry ? "GU_c" : "GU_b"];
  }
}
NPC.guard = { n: "Guard", k: "man" };
SPOTS.push(GUARD);

// the signs at the gates; called while the town is built
function ruleSigns(i, my) {
  let { add, plane, mat, flat, into } = i,
    { cube } = my;
  for (let q of NOBIKE) {
    if (!q.sign) continue;
    let [x, z, r] = q.sign;
    post(x, z, 0.2);
    into(x, 0, z, r, () => {
      (cube("#8E9298", 0.08, 2.1, 0.08, 0, 1.05, 0), cube("#F4F0EC", 0.78, 0.78, 0.05, 0, 1.75, 0.05));
      add(plane("nobike", 0.74, 0.74, { fit: 1 }), mat("nobike", { glow: 1 }), 0, 1.75, 0.085, 0, { nc: 1 });
    });
  }
}

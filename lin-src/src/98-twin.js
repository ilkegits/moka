// "Don't go home tonight": a story that stops at the worst moment. And the first minute of the game.
// Q.ph.tw is the step, Q.ph.twe how it ended.
var TW = { IDLE: 0, PEEK: 1, WAIT: 2, BUN: 3, FLO: 4, BRIDGE: 5, RUN: 6, LI: 7, PARK: 8, END: 9 },
  TWIN_AT = { [TW.BRIDGE]: [247, -28.8, 2.77], [TW.PARK]: [-1.6, -370.9, 0.97] },
  // who belongs in the picture, however near the camera is
  inScene = (id) => id?.startsWith("kt_") || id?.startsWith("sc_") || id === "ye" || id === "tw" || (id === "opm" && S.opn) || (id === "cop0" && Q.ph.tw === TW.PARK && !S.heat),
  twTarget = (s) => (s === TW.PEEK ? spotOf("home") : s === TW.BUN ? spotOf("bun") : s === TW.FLO ? spotOf("flower") : s === TW.BRIDGE ? (helped(35) ? spotOf("tw") : null) : s === TW.LI ? spotOf(S.home === "li" ? "li" : "knock") : s === TW.PARK ? spotOf("tw") : null),
  TW_TEXT = [["Answer your phone", ""], ["Look into your home", "But don't go in"], ["Tomorrow it goes on", "Go to sleep, or do something else"], ["Go to the bun shop", "Everybody talks about you"], ["Ask at the flower shop", "Who wears your clothes?"], ["Go to the big bridge", "He said he would be there"], ["Run!", "They think you are him"], ["Ask Granny Li", "She knows something"], ["Find him in the park", "Before the guards do"]],
  twTalk = (id) => {
    let s = Q.ph.tw;
    if (Q.ph.on !== "tw") return null;
    if (id === "bun" && s === TW.BUN) return twBun;
    if (id === "flower" && s === TW.FLO) return twFlo;
    if (id === "li" && s === TW.LI) return twLi;
    if (id === "tw" && s === TW.BRIDGE) return twBridge;
    if (id === "tw" && s === TW.PARK) return twPark;
    return null;
  },
  stepTwin = (dt) => {
    S.opt && S.opt();
    let P = Q.ph,
      s = P.tw,
      key = s + P.on;
    if (S.twk !== key && free()) ((S.twk = key), putActor("tw", ...(TWIN_AT[s] && P.on === "tw" ? TWIN_AT[s] : [-372, 0, 0])));
    if (!free()) return;
    // the next morning
    if (s === TW.WAIT && (phOn() || "tw") === "tw" && !S.ring && !S.heat && !S.cr && !S.race && !Q.bx.on && !S.home) {
      P.twt = Q.day === P.twd ? (P.twt ?? 80) - dt : -1;
      if (P.twt < 0) (phStep("tw", TW.BUN), text("girl", "TW_g"), guide());
    }
    if (s === TW.RUN && !S.heat) (phStep("tw", TW.LI), guide());
  };
async function twCall(c) {
  if (!(await tell(c, "E1_a"))) return;
  if (!(await ask(c, ["E1_b"], "whoareu whyw notme2", any))) return;
  if (!(await tell(c, "E1_c"))) return;
  (phStep("tw", TW.PEEK), bxOut());
}
// through the crack of the door
async function peek() {
  let id = ++talkId,
    X = HOME.lin.x,
    [x, z] = HOME.lin.door;
  (getOff(1), (S.near = null), (el("#act").hidden = !0), place("lin", X, 1.6, 0));
  putActor("tw", X + 0.35, -1.35, PI);
  Object.assign(S, { cam: [X - 0.5, 1.35, 2.1], look: [X + 0.3, 0.95, -1.4], who: { id: "tw" } });
  (mode("talk"), (el("#talk").hidden = el("#box").hidden = el("#offer").hidden = !0), note("Your home", "", "Somebody is in there"));
  noise(0, 240, 0.35, 0.5);
  let ok = () => id === talkId;
  await wait(1900);
  if (!ok()) return;
  // he turns round
  let w = FOLK.tw.walk;
  for (let k = 0; k <= 12; k++) ((w.r = PI - (PI * k) / 12), (FOLK.tw.rotation.y = w.r), (S.sh = ""), await wait(60));
  if (!ok()) return;
  ((S.cam = [X + 0.1, 1.3, 0.35]), (S.look = [X + 0.35, 0.98, -1.35]), cut());
  [196, 185, 174].forEach((f, k) => ding(f, k * 0.18, 0.2));
  await wait(700);
  if (!ok()) return;
  await speakOne("w_thatsme", "Lin");
  await wait(600);
  if (!ok()) return;
  ((Q.ph.twt = 80), (Q.ph.twd = Q.day), phStep("tw", TW.WAIT), (Q.ph.on = ""), save());
  bxCard(9, ["You looked into your home"], "He has your face. He wears your clothes.<b>To be continued tomorrow</b>", "That is... me?");
  // the card stays in front of him; afterwards you stand in front of your door again
  S.after = () => (place(null, x, z, HOME.lin.out ?? PI / 2), putActor("tw", -372, 0));
}
async function twBun(i, spot) {
  let c = { i, who: "bun", spot };
  note("The baker is angry", "", "But you were not here");
  if (!(await ask(c, ["E2_a"], "notme sorryw ipay whyw", any))) return;
  if (!(await tell(c, "E2_a2"))) return;
  (phStep("tw", TW.FLO), bxOut());
}
async function twFlo(i, spot) {
  let c = { i, who: "flower", spot };
  note("The florist smiles at you", "", "She thinks she knows you");
  if (!(await ask(c, ["E2_b"], "notme2 whoareu whereru", any))) return;
  if (!(await tell(c, "E2_b2"))) return;
  (phStep("tw", TW.BRIDGE), bxOut());
}
async function twBridge(i, spot) {
  let c = { i, who: "tw", spot };
  note("The other Lin", "", "He has your face");
  if (!(await ask(c, ["E2_c"], "whoareu whyw hello2", any))) return;
  if (!(await tell(c, "E2_d", "E2_e"))) return;
  whistle();
  await wait(500);
  if (!i() || !(await tell(c, "E2_f"))) return;
  phStep("tw", TW.RUN);
  bxOut();
  // it goes on in stepTwin when nobody runs after you any more
  startHeat("twin");
}
async function twLi(i, spot) {
  let c = { i, who: "li", spot };
  note("Granny Li", "", "Tell her what you saw");
  if (!(await ask(c, ["E3_a"], "yesw sawhim whoareu", any))) return;
  if (!(await tell(c, "E3_b", "E3_c", "E3_d"))) return;
  (phStep("tw", TW.PARK), bxOut());
  pop("You have a brother", "<small>Find him before the guards do</small>");
}
async function twPark(i, spot) {
  let c = { i, who: "tw", spot };
  note("Xiaomu", "", "Your brother");
  if (!(await tell(c, "E3_e", "E3_f"))) return;
  // a guard steps between you
  let { x, z } = FOLK.tw.position,
    f = Math.atan2(S.cam[0] - x, S.cam[2] - z);
  putActor("cop0", x + Math.sin(f + 1.2) * 0.75, z + Math.cos(f + 1.2) * 0.75, f - 0.2);
  let mx = x + Math.sin(f + 1.57) * 0.36, mz = z + Math.cos(f + 1.57) * 0.36, back = 3.1;
  // a step back, so that both of them are in the picture
  while (back > 2.1 && !air(mx + Math.sin(f) * back, 1.44, mz + Math.cos(f) * back)) back -= 0.1;
  ((S.cam = [mx + Math.sin(f) * back, S.cam[1], mz + Math.cos(f) * back]), (S.look = [mx, S.look[1], mz]), whistle(), cut());
  note("Who took the buns?", "", "What do you tell him?");
  let r = await ask(c, ["E3_g"], "itwasme mybro ipay itwashim", (z) => (/哥|弟|家人|一家/.test(z) ? "bro" : /给钱|我给|付|买单/.test(z) ? "bro" : /是我|我拿|我吃/.test(z) ? "me" : /他/.test(z) ? "him" : ""));
  if (!r) return;
  if (!(await tell(c, { me: "E3_h", bro: "E3_j", him: "E3_i" }[r]))) return;
  let n = Math.min(Q.money, { me: 50, bro: 20, him: 0 }[r]);
  ((Q.money -= n), save());
  if (!(await tell(c, r === "him" ? "E3_l" : "E3_k", ...(r === "him" ? [] : ["E3_m"])))) return;
  ((Q.ph.twe = r), r !== "him" && (Q.ph.c.tw = 1), phStep("tw", TW.END), putActor("cop0", -330, 0));
  r === "him" && later("li", "E3_c", 60);
  bxCard(9, [{ me: "You said it was you", bro: "You said he is your brother", him: "You said it was him" }[r], n ? `You paid ${n} yuan` : "It cost you nothing"], r === "him" ? "He looked back at you once.<b>To be continued</b>" : "Your father is in Shanghai.<b>He does not know that you know.</b>", "Two trees make a forest");
}
STORY.tw = { t: "Don't go home tonight", who: "tw", end: TW.END, night: 1, open: () => Q.lv > 2, lock: "Opens at level 3", start: () => ringUp("tw", twCall) };
STORY_END.tw = { me: "You paid for your brother", bro: "Your brother is free", him: "The guards took your brother" };
CONTACTS.tw = ["小木", "Xiǎomù"];
NPC.tw = { n: "Xiaomu", k: "man" };
Q.ph.tw ??= 0;
SPOTS.push(
  { id: "tw", say: "Talk to him", extra: 1, r: 1.6, when: () => !!TWIN_AT[Q.ph.tw] && Q.ph.on === "tw", at: () => whereIs("tw") },
  { id: "opm", say: "Talk to him", extra: 1, r: 1.8, when: () => S.opn === 2, at: () => whereIs("opm"), talk: (i) => opThanks(i) },
);
// ---- the first minute: you know nothing, and you run
var opening = () => {
    ((S.opn = 1), putActor("opm", 0.2, 3.4, 0));
    el("#found h1").textContent = "Shanghai";
    el("#found ul").innerHTML = "";
    el("#hint").innerHTML = "You arrived this morning.<b>Somebody is running towards you.</b>";
    ((el("#ok").textContent = "Look"), (el("#found").hidden = !1), mode("log"));
    S.after = opRun;
  },
  opRun = async () => {
    let id = ++talkId,
      ok = () => id === talkId,
      w = FOLK.opm.walk;
    Object.assign(S, { told: 1, x: 0.1, z: 12.6, r: PI, yaw: 0, near: null });
    (mode("ride"), eyesLabel(), note("", ""), (el("#goal").hidden = !0), (el("#leave").hidden = el("#eyes").hidden = !0));
    let t0 = performance.now(), was = t0;
    await new Promise((done) => {
      S.opt = () => {
        let t = performance.now(), dt = Math.min(0.05, (t - was) / 1000);
        was = t;
        w.go = 0;
        if (strideTo(w, [0.1, 11.4], 4.6, dt) || t - t0 > 5000 || !ok()) ((w.go = 0), (S.opt = null), done());
      };
    });
    if (!ok()) return;
    ((el("#goal").hidden = el("#leave").hidden = !1), (S.who = { id: "opm" }), (S.cam = [0.45, 1.46, 13.3]), (S.look = [0.1, 0.95, 11.4]));
    (mode("talk"), cut(), (el("#talk").hidden = !0), note("A man you don't know", ""));
    swapGeo(cupArm, cupArmGeo({ item: "redbox", n: 1 }));
    ((S.cup = 1), (S.sh = ""));
    await Promise.race([speak(["OP_a"]), (async () => { while (ok()) await wait(120); })()]);
    ok() && (await wait(300));
    // whoever taps Leave here is in the middle of it all the same
    // now it is your turn, with the street in front of you
    (el("#box").hidden = !0);
    Object.assign(S, { x: 0.1, z: 12.6, r: 0, yaw: PI, ...EYE });
    putActor("opm", -340, 0);
    (++talkId, hush(), cut(), (S.last = "third"), mode("third"), (el("#talk").hidden = !0), (el("#leave").hidden = el("#eyes").hidden = !1), eyesLabel());
    if (!startHeat("open", [0.2, 6.2], 1)) return opAfter();
    S.heat.done = opAfter;
  },
  // he waits a few steps away
  opAfter = () => {
    let best = null;
    for (let r = 3; r < 8 && !best; r += 0.7) for (let k = 0; k < 14 && !best; k++) { let a = S.yaw + PI + (k & 1 ? 1 : -1) * k * 0.22, p = [S.x + Math.sin(a) * r, S.z + Math.cos(a) * r]; walkable(...p) && walkable((p[0] + S.x) / 2, (p[1] + S.z) / 2) && carFree(...p, ...p, 1) && (best = p); }
    best ||= [S.x + 0.9, S.z];
    putActor("opm", ...best, Math.atan2(S.x - best[0], S.z - best[1]));
    ((S.opn = 2), guide());
  };
async function opThanks(i) {
  note("The man with the red box", "", "Tap the microphone and answer him");
  let c = { i, who: "opm", spot: S.who };
  if (!(await ask(c, ["OP_b"], "okw noprob whoareu", any))) return;
  ((S.opn = 0), pay(10), await carry());
  (closeMic(), hush(), menuOpen(!1), (el("#box").hidden = el("#talk").hidden = !0));
  putActor("opm", -340, 0);
  (onward(), welcome());
}
Object.assign(BX_LOOKS, {
  tw: { hair: "lin", body: {}, head: {}, arm: ["#B8343B", "#7A2230"], leg: ["#3E4D70", "#2D3954", "#F1EEE8"] },
  opm: { hair: "lin", body: jacket("#E8B84A", "#B8862A"), head: {}, arm: ["#E8B84A", "#B8862A"], leg: ["#3A3440", "#26222C", "#1E1A22"] },
});
NPC.opm = { n: "Man", k: "man" };

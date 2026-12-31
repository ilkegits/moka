// The school run, in the ordinary streets of Suzhou (39-suzhou-school): Yun is late for work, and Lin brings her son Lele to school,
// waits until four, finds him among the other children and brings him home.
// Q.sc: s = the step (SC), on = the arrow follows it, bun = what you did at the breakfast cart, hw = he has his homework,
// ask = the teacher told you how to find him, end = what you said about tomorrow (yes, no)
var SC = { IDLE: 0, HOME: 1, WALK: 2, STOP: 3, FETCH: 4, TEACH: 5, WAIT: 6, FIND: 7, BACK: 8, END: 9 },
  SC_PAY = 40,
  scAt = (x, z, r = 0) => [x, z + SU.z, r],
  SC_AT = {
    yun: scAt(-34.7, 147.9, 0.2),
    lele: scAt(-33.7, 148.3, -0.1),
    door: scAt(-34, 147.5),
    teach: scAt(27.3, 135.9, PI),
    food: scAt(13, 130.75),
    veg: scAt(-14, 130.75),
    gate: scAt(25, 136.2),
    bench: scAt(18.4, 135.2),
    found: scAt(33.4, 135.2, PI),
  },
  SC_IN = [scAt(25, 139), scAt(22.4, 146), scAt(24, 156.6)], // the way from the gate into the school
  // the classmates: what is on their back, where they stand at four, where they play before that
  SC_KIDS = [
    { bag: "#D8302A", out: scAt(20.8, 134.9, 2.6), play: scAt(17.4, 148.6, 1.2), says: "SC_x1" },
    { bag: "#3E9A4E", out: scAt(29.8, 133.2, -0.6), play: scAt(33, 147.6, 0.6), says: "SC_x2" },
    { bag: "#F2A02A", out: scAt(22.6, 132.8, 0.4), play: scAt(36.4, 150.6, -1.8), says: "SC_x2" },
    { bag: "#2E72D0", out: scAt(27.4, 140, PI - 0.5), play: scAt(18.6, 144.4, PI), says: "SC_x3" },
  ],
  scOn = () => !!(Q.sc && Q.sc.on && Q.sc.s < SC.END),
  scOff = () => Q.sc && (Q.sc.on = 0),
  scNear = (p, d) => Math.hypot(S.x - p[0], S.z - p[1]) < d,
  scStep = (s) => {
    ((Q.sc.s = s), (Q.sc.on = s < SC.END ? 1 : 0), (S.scT = 0), save());
  },
  scGo = () => {
    ((Q.fm = 0), (Q.bx.on = 0), phOff(), (Q.sc.on = 1), (S.pick = null), (S.wantTo = ""));
    // Yun pays the train, so nobody has to work for the ticket first
    Q.sc.s || inSu() || Q.su || Q.money > 9 || (Q.money = 10);
    (save(), onward());
  },
  scRow = () => {
    if (!Q.intro) return "";
    let s = Q.sc.s,
      done = s >= SC.END,
      sub = done ? (Q.sc.end === "yes" ? "Lele wants to walk with you again" : "Lele gave you his drawing") : s ? scText()[0] : `Longer mission in Suzhou. Earns ${SC_PAY} yuan`;
    return `<li class="${done ? "ok" : "on"}">${done ? "<div>" : '<button data-go="school">'}<span>The school run<small>${sub}</small></span>${done ? "</div>" : "</button>"}</li>`;
  },
  scText = () => {
    if (!inSu()) return Q.su ? ["Take the train to Suzhou", "Platform 2 at the railway station"] : ["Go to Suzhou", "Buy a ticket at the railway station"];
    if (S.mate?.wait) return ["Talk to Lele", "He stopped"];
    return [
      ["Find Yun", "Over the middle bridge, straight on, then right"],
      ["Go to Yun's home", "Over the middle bridge, straight on, then right"],
      ["Take Lele to school", "He walks with you"],
      ["Talk to Lele", "He stopped"],
      ["Get the homework", "It is in Yun's home"],
      ["Talk to the teacher", "She stands at the school gate"],
      ["Wait until four o'clock", "Sit on the bench, or look around"],
      Q.sc.ask ? ["Find Lele", "What did the teacher say about him?"] : ["Pick up Lele", "Ask the teacher at the gate"],
      ["Bring Lele home", "Yun is back from work"],
    ][Q.sc.s];
  },
  scGuide = () => {
    let [t, sub] = scText();
    note(t, "", sub);
  },
  scTarget = () => {
    if (S.home) return null;
    if (!inSu()) return spotOf(Q.su ? "train" : "rail");
    let s = Q.sc.s;
    if (S.mate?.wait) return spotOf("sc_lele");
    // among the children there is no arrow: the clue is in what the teacher says. Help comes after a while
    if (s === SC.FIND && Q.sc.ask) return (S.scT || 0) > 50 ? spotOf("sc_lele") : null;
    return spotOf({ [SC.IDLE]: "sc_yun", [SC.HOME]: "sc_yun", [SC.WALK]: "sc_gate", [SC.STOP]: "sc_lele", [SC.FETCH]: "sc_door", [SC.TEACH]: "sc_teach", [SC.WAIT]: "sc_bench", [SC.FIND]: "sc_teach", [SC.BACK]: "sc_yun" }[s]);
  },
  // ---- what stands where
  scBag = (id, color) => {
    let g = FOLK[id],
      b = (g.bag ||= []);
    if (!b.length) {
      let body = g.P.body,
        geo = body.geometry;
      geo.computeBoundingBox();
      let { min, max } = geo.boundingBox,
        put = (w, h, d, x, y, z) => { let m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(color)); (m.position.set(x, y, z), body.add(m), b.push(m)); },
        mid = (min.y + max.y) / 2,
        cx = (min.x + max.x) / 2;
      (put(0.36, 0.42, 0.2, cx, mid + 0.03, min.z - 0.08), put(0.26, 0.17, 0.08, cx, mid - 0.06, min.z - 0.2));
      for (let s of [-1, 1]) put(0.055, 0.34, 0.03, cx + s * 0.12, mid + 0.08, max.z + 0.005);
    }
    b.forEach((m) => (m.material = flat(color)));
  },
  // everybody at the right place for this step
  scSetup = () => {
    let s = Q.sc.s,
      far = (id, k) => putActor(id, -340 - k * 3, 0),
      put = (id, p) => putActor(id, ...p),
      home = s <= SC.HOME || s >= SC.BACK;
    if (!S.scMade) {
      S.scMade = 1;
      // these people are made in Shanghai's half of the world, and seen only here
      for (let id in FOLK) id.startsWith("sc_") && FOLK[id].traverse((m) => m.layers.set(0));
      SC_KIDS.forEach((k, n) => scBag("sc_k" + n, k.bag));
      (put("sc_teach", SC_AT.teach), put("sc_food", SC_AT.food), put("sc_veg", SC_AT.veg));
    }
    home ? put("sc_yun", SC_AT.yun) : far("sc_yun", 0);
    // at four he has the bag of his friend, and his friend has his
    scBag("sc_lele", s >= SC.FIND && s < SC.END ? "#2E72D0" : "#D8302A");
    SC_KIDS.forEach((k, n) => put("sc_k" + n, s === SC.FIND ? k.out : k.play));
    s <= SC.HOME || s === SC.END ? put("sc_lele", SC_AT.lele) : s === SC.FIND ? put("sc_lele", SC_AT.found) : s === SC.WAIT && !S.scIn ? far("sc_lele", 1) : 0;
    let four = s === SC.FIND || s === SC.BACK;
    ((SCH.clocks[0].visible = !four), (SCH.clocks[1].visible = four));
  },
  scWith = () => scOn() && inSu() && [SC.WALK, SC.STOP, SC.FETCH, SC.TEACH, SC.BACK].includes(Q.sc.s),
  // things he asks on the way: [step, after so many metres, line]. Nobody has to answer
  SC_WHY = [[SC.WALK, 11, "SC_y1"], [SC.WALK, 34, "SC_y2"], [SC.FETCH, 16, "SC_y3"], [SC.BACK, 14, "SC_y4"], [SC.BACK, 42, "SC_y5"]],
  scBell = () => { for (let k = 0; k < 9; k++) ding(k & 1 ? 1175 : 1397, k * 0.11, 0.09); },
  scFour = () => {
    if (Q.sc.s !== SC.WAIT) return;
    ((S.scIn = null), (Q.sc.ask = 0), scStep(SC.FIND), scBell());
    pop("It is four o'clock", "<small>School is over. Pick up Lele</small>");
    free() && guide();
  },
  stepSchool = (dt) => {
    if (!FOLK.sc_lele) return;
    let s = Q.sc.s,
      T = S.T || 0;
    if (S.scS !== s) ((S.scS = s), (S.scSaid = {}), scSetup());
    // he walks with you, or not any more because something else is on
    if (scWith()) S.mate?.id === "sc_lele" || (S.mate = { id: "sc_lele", trail: [], walked: 0, wait: s === SC.STOP ? 1 : 0 });
    else if (S.mate?.id === "sc_lele") ((S.mate = null), s === SC.WAIT || putActor("sc_lele", -343, 0));
    // from the gate into the school
    if (S.scIn) {
      let w = FOLK.sc_lele.walk;
      w.go = 0;
      strideTo(w, S.scIn[0], 1.7, dt) && S.scIn.shift();
      S.scIn.length || ((S.scIn = null), putActor("sc_lele", -343, 0));
    }
    if (!inSu() || !free() || S.boat || S.film) return;
    S.scT = (S.scT || 0) + dt;
    // Yun calls a little while after you got off the train
    if (!s) {
      S.scHere = (S.scHere || 0) + dt;
      S.scHere > 9 && !S.ring && !S.near && !S.heat && !S.bike && T > (S.nextRing || 0) && ringUp("sc_yun", scCall);
      return;
    }
    if (!scOn()) return;
    if (s === SC.WAIT && S.scT > 100) return scFour();
    let m = S.mate;
    if (m?.id !== "sc_lele" || m.wait) return;
    let stop = (sub) => ((m.wait = 1), (S.v = 0), ding(660, 0, 0.08), ding(880, 0.1, 0.08), pop("Lele stopped", `<small>${sub}</small>`), guide());
    if (s === SC.WALK) {
      if (!Q.sc.bun && scNear([13, 133 + SU.z], 5)) return stop("Something smells good. Talk to him");
      if (scNear(SC_AT.gate, Q.sc.bun ? 7.5 : 5)) return (scStep(SC.STOP), stop("He looks worried. Talk to him"));
    }
    for (let [q, far, id] of SC_WHY)
      if (q === s && m.walked > far && !S.scSaid[id] && !scNear([13, 133 + SU.z], 8)) {
        S.scSaid[id] = 1;
        (pop(ruby(LINES[id].zh), `<small>${LINES[id].en}</small>`), speakOne(id, "sc_lele"));
        break;
      }
  },
  // the camera goes to somebody else in the same talk
  scSee = (id) => {
    let { x, z } = FOLK[id].position,
      k = FOLK[id].scale.y,
      { a, d } = talkSide(x, 0, z, Math.atan2(S.x - x, S.z - z)),
      far = d * (0.5 + k / 2);
    ((FOLK[id].rotation.y = a + 0.09), (FOLK[id].walk.r = a + 0.09));
    ((S.cam = [x + Math.sin(a) * far, 0.3 + 1.12 * k, z + Math.cos(a) * far]), (S.look = [x, 0.9 * k, z]), cut());
  },
  scSay = async (c, id, ...lines) => (scSee(id), await tell(c, ...lines)),
  // his homework: a drawing with crayons
  scDrawing = () => {
    let c = document.createElement("canvas"),
      g = ((c.width = 300), (c.height = 210), c.getContext("2d")),
      line = (color, w, ...p) => { ((g.strokeStyle = color), (g.lineWidth = w), (g.lineCap = g.lineJoin = "round"), g.beginPath(), g.moveTo(p[0], p[1])); for (let k = 2; k < p.length; k += 2) g.lineTo(p[k], p[k + 1]); g.stroke(); },
      dot = (color, x, y, r) => { ((g.fillStyle = color), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill()); },
      who = (x, y, k, coat, hair, name) => {
        (line(coat, 17 * k, x, y - 4 * k, x, y + 20 * k), line(coat, 6 * k, x - 24 * k, y + 8 * k, x, y - 2 * k, x + 24 * k, y + 8 * k), line("#3A5A9A", 6 * k, x - 7 * k, y + 27 * k, x - 9 * k, y + 50 * k), line("#3A5A9A", 6 * k, x + 7 * k, y + 27 * k, x + 9 * k, y + 50 * k));
        (dot(hair, x, y - 32 * k, 18 * k), dot("#FFDDB8", x, y - 27 * k, 15 * k), dot("#2A2024", x - 6 * k, y - 29 * k, 2.2), dot("#2A2024", x + 6 * k, y - 29 * k, 2.2), line("#C8302A", 2.5, x - 6 * k, y - 20 * k, x, y - 17 * k, x + 6 * k, y - 20 * k));
        ((g.fillStyle = "#2A2024"), (g.font = "600 19px Zh, sans-serif"), (g.textAlign = "center"), g.fillText(name, x, 202));
      };
    ((g.fillStyle = "#FFFBEF"), g.fillRect(0, 0, 300, 210));
    for (let x = 6; x < 296; x += 9) line(["#7EBE5A", "#6AAE4A"][(x / 9) & 1], 4, x, 184, x + 5, 170);
    (dot("#F6B82A", 262, 34, 17), [0, 1, 2, 3, 4, 5, 6, 7].forEach((k) => line("#F6B82A", 4, 262 + Math.sin(k * 0.785) * 23, 34 + Math.cos(k * 0.785) * 23, 262 + Math.sin(k * 0.785) * 32, 34 + Math.cos(k * 0.785) * 32)));
    (line("#C8503A", 5, 14, 92, 14, 168, 70, 168, 70, 92, 14, 92), line("#4A5A6A", 6, 6, 93, 42, 54, 78, 93), line("#8A5A3A", 5, 34, 168, 34, 132, 50, 132, 50, 168));
    (who(118, 112, 1, "#E08AB0", "#4A2A24", "妈妈"), who(178, 132, 0.68, "#F6C21E", "#2A2024", "我"), who(236, 108, 1.06, "#C8302A", "#2A2030", "小林"));
    (line("#FFDDB8", 5, 142, 121, 160, 136), line("#FFDDB8", 5, 194, 136, 212, 118));
    return c.toDataURL("image/png");
  };

// ---- the talks
async function scCall(c) {
  if (Q.sc.s) return void ((await tell(c, Q.sc.s === SC.HOME ? "SC_c" : Q.sc.s < SC.BACK ? "SC_busy" : "SC_after")) && leave());
  if (!(await ask(c, ["SC_a"], "insuzhou yesw", any))) return;
  await scPlease(c);
}
async function scPlease(c, there) {
  let r = await ask(c, ["SC_b", "SC_b2"], "okw noprob cant", either, "SC_b2");
  if (!r) return;
  if (r === "no") return void ((await tell(c, "SC_no")) && ((S.nextRing = (S.T || 0) + 150), leave()));
  if (there) return !0;
  if (!(await tell(c, "SC_c"))) return;
  (scStep(SC.HOME), scGoOut());
}
var scGoOut = () => ((Q.fm = 0), (Q.bx.on = 0), phOff(), (Q.sc.on = 1), (S.pick = null), (S.wantTo = ""), save(), bxOut(), guide());
async function scYunTalk(i, spot) {
  let c = { i, who: "sc_yun", spot },
    s = Q.sc.s;
  if (s >= SC.END) {
    note("Yun", "", "Lele's mum");
    if (!(await ask(c, ["SC_after"], "ate notate", any))) return;
    return void ((await tell(c, "SC_after2")) && leave());
  }
  if (s === SC.BACK) return scEnd(c);
  note("Yun", "", "She is late for work");
  if (!s && !(await scPlease(c, 1))) return;
  if (!(await tell(c, "SC_d")) || !(await scSay(c, "sc_lele", "SC_f"))) return;
  scSee("sc_yun");
  if (!(await ask(c, ["SC_e"], "sendhim noprob byew", any))) return;
  ((Q.sc.bun = 0), (Q.sc.hw = 0), scStep(SC.WALK), scGoOut());
  pop("Lele comes with you", "<small>Take him to school</small>");
}
async function scLeleTalk(i, spot) {
  let c = { i, who: "sc_lele", spot },
    s = Q.sc.s;
  scSee("sc_lele");
  if (s >= SC.END) return void ((await tell(c, "SC_hello")) && leave());
  if (s === SC.FIND) {
    note("Lele", "", "You found him");
    if (!(await tell(c, "SC_v"))) return;
    return (scStep(SC.BACK), scGoOut(), pay(5), pop("You found Lele", "<small>Bring him home. +5 yuan</small>"));
  }
  if (s === SC.WALK) {
    note("Lele is hungry", "", "One bun costs 2 yuan");
    let r = await ask(c, ["SC_g"], "canw okw cant", either);
    if (!r) return;
    if (r === "no") {
      if (!(await tell(c, "SC_g2"))) return;
      Q.sc.bun = "no";
    } else {
      scFoodView();
      if (!(await scBuns(c, 1))) return;
      if (!(await scSay(c, "sc_lele", "SC_h"))) return;
      Q.sc.bun = "yes";
    }
    S.mate && (S.mate.wait = 0);
    return scGoOut();
  }
  // the homework
  note("Lele looks worried", "", "Home, or on to school?");
  let r = await ask(c, ["SC_i", "SC_j"], "gethw toschool", (z) => (/回|家|拿/.test(z) && !/不/.test(z) ? "home" : /学校|去|走|老师|不/.test(z) ? "school" : ""), "SC_j");
  if (!r) return;
  if (!(await tell(c, r === "home" ? "SC_k" : "SC_k2"))) return;
  S.mate && (S.mate.wait = 0);
  (scStep(r === "home" ? SC.FETCH : SC.TEACH), scGoOut());
}
var scFoodView = () => ((S.cam = [SC_AT.food[0] + 0.1, 1.55, SC_AT.food[1] + 3.1]), (S.look = [SC_AT.food[0], 1.1, SC_AT.food[1]]), cut());
// buns from the breakfast cart: says how many he bought
async function scBuns(c, gift) {
  let n = await ask(c, ["SC_fo"], "onebun twobun", (z) => (/两|二|2/.test(z) ? 2 : /三|3/.test(z) ? 3 : /一|1|包子|要/.test(z) ? 1 : /不|没/.test(z) ? "no" : ""));
  if (!n) return 0;
  if (n === "no") return ((await tell(c, "SC_ok")) && !gift && leave(), 0);
  let free_ = Q.money < n * 2;
  if (!(await tell(c, free_ ? "SC_fq" : "SC_fp"))) return 0;
  free_ || ((Q.money -= n * 2), save());
  let mine = n - (gift ? 1 : 0),
    b = Q.bag.find((o) => o.item === "meat");
  if (mine > 0) (b ? (b.n += mine) : Q.bag.push({ item: "meat", n: mine }), trimBag(), save(), await carry());
  (ding(988), ding(1319, 0.1));
  return c.i() ? n : 0;
}
async function scFoodTalk(i, spot) {
  let c = { i, who: "sc_food", spot };
  note("Breakfast", "", `One bun costs 2 yuan. You have ${Q.money} yuan`);
  (await scBuns(c)) && leave();
}
async function scVegTalk(i, spot) {
  let c = { i, who: "sc_veg", spot };
  note("The vegetable man", "", "Say hello");
  if (await ask(c, ["SC_ve"], "greens nothanks howru", any)) (await tell(c, "SC_ok")) && leave();
}
async function scTeachTalk(i, spot) {
  let c = { i, who: "sc_teach", spot },
    s = Q.sc.s;
  if (s === SC.FIND) {
    note("Pick up Lele", "", "Listen: how do you find him?");
    if (!Q.sc.ask && !(await ask(c, ["SC_t"], "pickup yesw", any))) return;
    if (!(await tell(c, "SC_u"))) return;
    ((Q.sc.ask = 1), (S.scT = 0));
    return scGoOut();
  }
  if (s !== SC.TEACH) return void ((await tell(c, "SC_t0")) && leave());
  note("Teacher Wang", "", "She doesn't know you");
  if (!(await ask(c, ["SC_m"], "momfriend mynameis", any))) return;
  if (Q.sc.hw) {
    if (!(await ask(c, ["SC_n"], "hwhere givey", any))) return;
    if (!(await tell(c, "SC_o"))) return;
  } else {
    if (!(await ask(c, ["SC_n"], "nohw athome", any))) return;
    if (!(await ask(c, ["SC_p"], "athome heforgot sorry2", any))) return;
    if (!(await tell(c, "SC_q"))) return;
  }
  if (!(await ask(c, ["SC_r"], "okw fourok", any))) return;
  if (!(await scSay(c, "sc_lele", "SC_s"))) return;
  S.scIn = SC_IN.map((p) => [p[0], p[1]]);
  ((S.mate = null), scStep(SC.WAIT), scGoOut());
  pop("Lele is at school", "<small>Pick him up at four o'clock</small>");
}
async function scKidTalk(i, spot, n) {
  let c = { i, who: "sc_k" + n, spot };
  scSee("sc_k" + n);
  if (Q.sc.s !== SC.FIND) return void ((await tell(c, "SC_kid" + (n > 2 ? 2 : 1))) && leave());
  note("Is this Lele?", "", "Ask");
  if (!(await ask(c, [n > 2 ? "SC_kh2" : "SC_kh"], "areulele", any))) return;
  if (!(await tell(c, SC_KIDS[n].says))) return;
  ([330, 262].forEach((f, k) => ding(f, k * 0.14, 0.1)), bxOut(), guide());
}
var scDoor = () => {
  if (Q.sc.s !== SC.FETCH) return onward();
  ((Q.sc.hw = 1), scStep(SC.TEACH), onward(), ding(988), ding(1319, 0.1), guide());
  (pop(ruby(LINES.SC_l.zh), `<small>${LINES.SC_l.en}</small>`), speakOne("SC_l", "sc_lele"));
},
scSit = async () => {
  onward();
  await wait(60);
  if (Q.sc.s !== SC.WAIT) return;
  // the hours go by
  (cut(), (S.r = 0), (S.v = 0), [0, 0.35, 0.7, 1.05].forEach((t, k) => ding(520 + k * 40, t, 0.05)));
  await wait(700);
  scFour();
};
async function scEnd(c) {
  let [lx, lz] = SC_AT.lele;
  ((S.mate = null), putActor("sc_lele", lx, lz, 0));
  note("Yun", "", "She is back from work");
  scSee("sc_yun");
  if (!(await ask(c, ["SC_w"], "wentwell fine likeit", any))) return;
  if (!(await scSay(c, "sc_lele", "SC_z1", "SC_z2")) || !(await scSay(c, "sc_yun", "SC_z3")) || !(await scSay(c, "sc_lele", "SC_z4"))) return;
  c.who = "sc_lele";
  let r = await ask(c, ["SC_z5"], "cometomorrow nottomorrow", (z, a, t) => (/不|没/.test(z) ? "no" : /来|明天|好|可以/.test(z) ? "yes" : either(z, a, t)));
  if (!r) return;
  if (!(await tell(c, r === "yes" ? "SC_e1" : "SC_e2"))) return;
  ((Q.sc.end = r), scStep(SC.END), pay(SC_PAY), later("sc_yun", r === "yes" ? "SC_s1" : "SC_s2", 45));
  bxCard(9, ["You brought Lele to school and home again", Q.sc.hw ? "You went back for his homework" : "You talked to his teacher", `You earned ${SC_PAY} yuan`], `<img class="old" style="filter:none" src="${scDrawing()}" alt="A child's drawing: mum, Lele and Lin hand in hand in front of a house">He never forgot his homework.<b>He was shy, because you are in it.</b>`, "The school run");
}

Q.sc ||= { s: 0, on: 0 };
Object.assign(NPC, {
  sc_yun: { n: "Yun", k: "woman" }, sc_lele: { n: "Lele", k: "boy" }, sc_teach: { n: "Teacher Wang", k: "woman" }, sc_food: { n: "Breakfast lady", k: "granny" }, sc_veg: { n: "Vegetable man", k: "man" },
  sc_k0: { n: "Xiaohu", k: "boy" }, sc_k1: { n: "A classmate", k: "boy" }, sc_k2: { n: "A classmate", k: "boy" }, sc_k3: { n: "A classmate", k: "girl" },
});
Object.assign(VOICE_FOLK, { Yun: "sc_yun", Lele: "sc_lele", "Teacher Wang": "sc_teach", "Breakfast lady": "sc_food", "Vegetable man": "sc_veg", Xiaohu: "sc_k0" });
CONTACTS.sc_yun = ["云姐", "Yún jiě"];
{
  // the uniform: a white and blue jacket, blue trousers, and the yellow cap that all small pupils in China wear on the road
  let pupil = (hair, small) => ({ hair, body: jacket("#F2F5F8", "#C4CEDC"), head: {}, arm: ["#2E6AB8", "#204C8A"], leg: ["#2E6AB8", "#204C8A", "#F4F2EC"], cap: "#F8C820", brim: "#D8A010", small });
  Object.assign(BX_LOOKS, {
    sc_yun: { hair: "clerk", body: jacket("#D86A92", "#A84A6E"), head: {}, arm: ["#D86A92", "#A84A6E"], leg: ["#3A3440", "#26222C", "#2A1E1E"] },
    sc_lele: pupil("lin", 0.68),
    sc_teach: { hair: "clerk", body: jacket("#3E7A6A", "#2A584C", 1), head: { "#D8404A": "#3E7A6A" }, arm: ["#3E7A6A", "#2A584C"], leg: ["#4A4640", "#34312C", "#16131C"] },
    sc_food: { hair: "auntie", body: jacket("#F2EEE4", "#CFC8B8", 1), head: {}, arm: ["#F2EEE4", "#CFC8B8"], leg: ["#4A4640", "#34312C", "#16131C"] },
    sc_veg: { hair: "uncle", body: jacket("#5E8A4E", "#44683A"), head: {}, arm: ["#5E8A4E", "#44683A"], leg: ["#3E4D70", "#2D3954", "#26242C"] },
    sc_k0: pupil("lin", 0.7), sc_k1: pupil("lin", 0.68), sc_k2: pupil("lin", 0.66), sc_k3: pupil("girl", 0.68),
  });
}
SPOTS.push(
  { id: "sc_yun", say: "Talk to Yun", extra: 1, r: 2, first: 1, when: () => inSu() && ktCan() && (Q.sc.s <= SC.HOME || Q.sc.s === SC.END || (Q.sc.s === SC.BACK && scOn())), at: () => whereIs("sc_yun"), talk: (i) => scYunTalk(i, spotOf("sc_yun")) },
  { id: "sc_lele", get say() { return Q.sc.s === SC.FIND ? "Talk to the child" : "Talk to Lele"; }, extra: 1, r: 1.6, first: 1, when: () => inSu() && ktCan() && ((S.mate?.id === "sc_lele" && !!S.mate.wait) || (Q.sc.s === SC.FIND && !!Q.sc.ask) || Q.sc.s === SC.END), at: () => whereIs("sc_lele"), talk: (i) => scLeleTalk(i, spotOf("sc_lele")) },
  { id: "sc_teach", say: "Talk to the teacher", extra: 1, r: 2.1, when: () => inSu() && ktCan() && !(scOn() && (Q.sc.s === SC.WALK || Q.sc.s === SC.STOP)), at: () => whereIs("sc_teach"), talk: (i) => scTeachTalk(i, spotOf("sc_teach")) },
  { id: "sc_food", say: "Buy a bun", extra: 1, r: 1.4, when: () => inSu() && !S.mate?.wait, at: () => [SC_AT.food[0], SC_AT.food[1] + 2.4], cam: [SC_AT.food[0] + 0.1, 1.55, SC_AT.food[1] + 3.1], look: [SC_AT.food[0], 1.1, SC_AT.food[1]], talk: (i) => scFoodTalk(i, spotOf("sc_food")) },
  { id: "sc_veg", say: "Look at the vegetables", extra: 1, r: 1.4, when: () => inSu() && !S.mate?.wait, at: () => [SC_AT.veg[0], SC_AT.veg[1] + 2.4], cam: [SC_AT.veg[0] + 0.1, 1.55, SC_AT.veg[1] + 3.1], look: [SC_AT.veg[0], 1.1, SC_AT.veg[1]], talk: (i) => scVegTalk(i, spotOf("sc_veg")) },
  { id: "sc_door", say: "Get the homework", extra: 1, r: 1.5, when: () => inSu() && scOn() && Q.sc.s === SC.FETCH, at: () => SC_AT.door, act: scDoor },
  { id: "sc_bench", say: "Wait until four", extra: 1, r: 1.5, when: () => inSu() && scOn() && Q.sc.s === SC.WAIT, at: () => SC_AT.bench, act: scSit },
  { id: "sc_gate", say: "The school", extra: 1, r: 0, when: () => !1, at: () => SC_AT.gate },
  ...SC_KIDS.map((k, n) => ({ id: "sc_k" + n, say: "Talk to the child", extra: 1, r: 1.4, get first() { return Q.sc.s === SC.FIND; }, when: () => inSu() && (Q.sc.s !== SC.FIND || !!Q.sc.ask), at: () => whereIs("sc_k" + n), talk: (i) => scKidTalk(i, spotOf("sc_k" + n), n) })),
);

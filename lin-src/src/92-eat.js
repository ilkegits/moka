// Eating and drinking what you carry. The button shows only when something in the bag is really yours to finish:
// what a mission still needs is never offered.
var FOOD = /^(meat|veg|tegg|soy|apple|banana|orange|melon|haw|berry|grape|water|dairy|chips|latte|bread|cake|croi|tart|pine|bigcake|xlb|tang2|teac|squid|sjb|onig|oj|dump)$/,
  SIP = /^(soy|water|dairy|latte|teac|oj)$/,
  drinks = (b) => !!b.drink || SIP.test(b.item),
  // everything the missions still ask for, from the small jobs and from the rest of this level
  promised = () => [
    ...Q.active.map((j) => roundOf(j).want),
    ...(Q.ph.kai === 1 ? [{ item: "sunf", n: 1 }] : []),
    ...(LEVELS[Q.lv]?.steps || []).slice(Q.st).flatMap((s) => [s.has, s.need, s.keep]),
  ].filter(Boolean),
  spare = (b) => {
    if (!b.drink && !FOOD.test(b.item)) return !1;
    let w = promised().filter((x) => fits({ ...x, n: 1 }, b));
    if (b.drink) return !w.length || Q.bag.filter((o) => w.some((x) => fits(x, o))).length > 1;
    return (b.n || 1) > Math.max(0, ...w.map((x) => x.n || 1));
  },
  snack = () => [...Q.bag].reverse().find(spare),
  isShut = () => Q.bag[Q.bag.length - 1]?.item === "redbox" && !Q.bx.open,
  bite = (n) => {
    // crunch, crunch: three short bits of noise
    for (let k = 0; k < 3; k++) noise(k * 0.07, 1500 - n * 150 - k * 240, 0.3, 0.05, "bandpass");
  },
  sip = () => {
    for (let k = 0; k < 6; k++) noise(k * 0.05, 700 + k * 130, 0.16, 0.08, "bandpass");
  },
  eatNow = async () => {
    if (S.eat || !/third|first/.test(S.mode)) return;
    if (isShut()) return openBox();
    let b = snack();
    if (!b) return;
    let wet = drinks(b),
      from = S.T || 0;
    // into the hand first, when something else is there
    if (Q.bag[Q.bag.length - 1] !== b || !S.cup) (Q.bag.push(...Q.bag.splice(Q.bag.indexOf(b), 1)), await carry());
    S.eat = { from: S.T || from, wet };
    eatLabel();
    for (let k = 0; k < 3; k++) {
      await wait(k ? 560 : 260);
      wet ? sip() : bite(k);
    }
    await wait(420);
    S.eat = null;
    // still there? a mission may have taken it in the meantime
    if (!Q.bag.includes(b)) return;
    b.item && (b.n || 1) > 1 ? b.n-- : Q.bag.splice(Q.bag.indexOf(b), 1);
    S.full = (S.T || 0) + 60;
    save();
    await carry();
    let id = wet ? "w_yumdrink" : "w_yumeat";
    pop(`${ruby(LINES[id].zh)} ${LINES[id].en}`, "<small>You run faster for a minute</small>");
    [784, 988, 1319].forEach((f, k) => ding(f, k * 0.08, 0.06));
    /third|first/.test(S.mode) && speakOne(id, "Lin");
  },
  // What he carries is in his hand for a moment, then in his bag (ilkem, 30 December 2026: he kept a bun in his hand for ever).
  // The red box stays in his arms.
  stepHand = (dt) => {
    if (!S.cup || S.call || S.eat || S.opn || !free() || Q.bag[Q.bag.length - 1]?.item === "redbox") return (S.cupT = 0);
    if ((S.cupT = (S.cupT || 0) + dt) > 4) ((S.cup = 0), (S.cupT = 0), (S.sh = ""));
  },
  // on the card after buying: eat it right away
  eatCard = () => {
    let b = Q.bag[Q.bag.length - 1],
      on = b && spare(b);
    ((el("#eatit").hidden = !on), on && (el("#eatit").textContent = drinks(b) ? "Drink it now" : "Eat it now"));
    el("#eatit").onclick = () => (onward(), eatNow());
  },
  // how high the hand is, 0 to 1: three times up to the mouth
  lift = (t) => {
    if (S.call) return 0.92;
    if (!S.eat) return 0;
    let k = t - S.eat.from;
    return k < 0.2 ? k / 0.2 : k > 1.75 ? Math.max(0, 1 - (k - 1.75) / 0.2) : 1 - 0.28 * (Math.floor(((k - 0.2) / 0.56) * 2) % 2);
  },
  eatLabel = () => {
    let b = isShut() ? null : snack(),
      say = S.eat || S.bike || S.boat || !/third|first/.test(S.mode) ? "" : isShut() ? "Open" : b ? (drinks(b) ? "Drink" : "Eat") : "",
    it = say === "Open" ? Q.bag[Q.bag.length - 1] : b,
      now = say && say + JSON.stringify(it);
    if (now === eatLabel.now) return;
    ((eatLabel.now = now), (el("#eat").hidden = !say), say && (el("#eat").innerHTML = `${picImg(itemPic(it))}<span>${say}</span>`));
    say && el("#eat").setAttribute("aria-label", say === "Open" ? "Open the red box" : `${say} the ${itemName(b).toLowerCase().replace(/^(an?|two|three) /, "")}`);
  };

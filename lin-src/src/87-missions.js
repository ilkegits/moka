// The story. Every level is one long errand in steps, plus two small things to try.
// A step is done by talking to somebody ("run"), or by having something with you ("has").
var hasPup = () => Q.pup || (Q.old || 0) >= 7,
  bringable = (want) => bagIndex(want, Q.bag) >= 0,
  take = (want) => {
    let k = bagIndex(want, Q.bag),
      h = Q.bag[k];
    if (!h) return;
    (h.item && h.n > (want.n || 1) ? (h.n -= want.n || 1) : Q.bag.splice(k, 1), save(), carry());
  },
  give = (item) => {
    (Q.bag.push({ item, n: 1 }), trimBag(), save(), carry(), ding(988), ding(1319, 0.1));
  },
  pay = (n) => {
    ((Q.money += n), save(), [1319, 1568].forEach((c, u) => ding(c, u * 0.08)), pop(`+${n} yuan`));
  },
  QUEST = /^(dump|letter|charm|doc|redbox)$/,
  // the bag holds six things; what somebody is waiting for never falls out
  trimBag = () => {
    let needed = (b) => QUEST.test(b.item) || wantsNow().some((w) => fits({ ...w, n: 1 }, b));
    while (Q.bag.length > 6) {
      let k = Q.bag.findIndex((b) => !needed(b));
      Q.bag.splice(k < 0 ? 0 : k, 1);
    }
  },
  wantsNow = () => [...Q.active.map((j) => roundOf(j).want), ...(LEVELS[Q.lv]?.steps || []).slice(0, Q.st + 1).map((s) => s.has)].filter(Boolean),
  yesNo = (acts, t) => (acts.includes("no") || acts.includes("cannot") || t.has("no") ? "no" : acts.includes("yes") || acts.includes("can") || t.has("yes") ? "yes" : ""),
  SAY = "hi yesw okw thanksw byew",
  // one question: goes on until ok() finds what it needs in what was said
  ask = async (c, lines, words, ok, again) => {
    menu([["Words", words], ["Say", SAY]], "Words");
    for (let say = lines, n = 0; ; ) {
      let heard = await listen(c.i, speak(say));
      if (!c.i()) return null;
      let acts = readTalk(heard).acts,
        t = understand(heard),
        got = ok(heard.join("|"), acts, t);
      if (got) return got;
      let last = lines[lines.length - 1];
      if (t.has("again") || acts.includes("again")) {
        say = lines;
        continue;
      }
      let x = answer(c.who, heard);
      n++;
      n === 2 && note(el("#goal b").textContent, "Tap Words or In English for help");
      say = [...(x || (n % 2 ? [] : ["G_huh"])), again || last];
    }
  },
  tell = async (c, ...ids) => {
    el("#talk").hidden = !0;
    for (let id of ids) {
      if ((await speak([id]), !c.i())) return !1;
      await wait(260);
    }
    return c.i();
  },
  yes = (z, a, t) => yesNo(a, t) === "yes" && "yes",
  either = (z, a, t) => yesNo(a, t),
  any = (z) => z.length > 0 && !/再见|拜拜/.test(z) && "ok",
  has = (re) => (z) => re.test(z) && "ok",
  // asks for help until you agree, or lets you go
  favour = async (c, lines, words = "okw noprob cant") => {
    let r = await ask(c, lines, words, either);
    if (r === "no") (await tell(c, "G_noprob")) && leave();
    return r === "yes";
  },
  WANT = { bread: { any: ["bread", "croi", "pine", "tart", "bigcake", "cake"], n: 1 }, drink: { drink: "*" } },
  LEVELS = {
    1: {
      title: "Welcome to the alley",
      steps: [
        {
          t: "Meet your neighbour", sub: "The uncle is drinking tea in the alley", at: "uncle",
          async run(c) {
            if (!(await ask(c, ["M1_a"], "mynameis", (z) => /叫|是|我/.test(z) && "ok", "M1_a"))) return;
            if (!(await ask(c, ["M1_b"], "ate notate", (z, a) => (a.includes("ate") || a.includes("hungry") || a.includes("yes") || a.includes("no")) && "ok"))) return;
            if (await tell(c, "M1_c")) return pay(6), !0;
          },
        },
        { t: "Buy two meat buns", at: "bun", has: { item: "meat", n: 2 } },
        {
          t: "Bring the uncle his bun", at: "uncle", need: { item: "meat", n: 1 },
          async run(c) {
            if (!(await ask(c, ["M1_d"], "givey bought yours", (z, a, t) => (a.includes("give") || a.includes("yes")) && "ok"))) return;
            take({ item: "meat", n: 1 });
            return tell(c, "M1_e");
          },
        },
        {
          t: "Say hello to Xiaoyu", sub: "She walks her dog south of the alley", at: "girl", keep: { item: "meat", n: 1 },
          async run(c) {
            if (!(await ask(c, ["M1_f"], "mynameis neighbor nicemeet", (z) => /叫|是|我|林/.test(z) && "ok"))) return;
            let r = await ask(c, ["M1_g"], "giveitw canw cant", (z, a, t) => (/给|吃吧/.test(z) && !/不/.test(z) ? "yes" : either(z, a, t)));
            if (!r) return;
            r === "yes" ? (take({ item: "meat", n: 1 }), barkSound()) : (Q.mean = 1); // she remembers it (95)
            return tell(c, r === "yes" ? "M1_h" : "M1_i", "M1_j");
          },
        },
        { t: "Buy a drink at the tea shop", at: "tea", has: { drink: "*" } },
        {
          t: "Show the uncle your drink", at: "uncle", keep: { drink: "*" },
          async run(c) {
            if (!(await ask(c, ["M1_k"], "tasty bitter likeit", any))) return;
            if (await tell(c, "M1_l")) return pay(15), !0;
          },
        },
      ],
      tasks: [{ id: "bike", t: "Ride a shared bike", at: "bike" }, { id: "env", t: "Find a red envelope in town", at: "env" }],
      gift: ["Granny Li opens her door to you", "The uncle and Xiaoyu have small jobs for you"],
    },
    2: {
      title: "Granny Li's birthday",
      steps: [
        {
          t: "Talk to the uncle", sub: "It is somebody's birthday", at: "uncle",
          async run(c) {
            if (!(await ask(c, ["M2_a"], "dunno yesw", any))) return;
            if (!(await favour(c, ["M2_b"]))) return;
            if (await tell(c, "M2_c", "M2_d")) return pay(60), !0;
          },
        },
        { t: "Buy a big cake at the bakery", sub: "On the east part of Anfu Road", at: "bake", has: { item: "bigcake", n: 1 } },
        { t: "Buy roses for Granny Li", sub: "The flower shop is next to the bakery", at: "flower", has: { item: "rose", n: 1 } },
        {
          t: "Bring the cake to Granny Li", sub: "Knock on her door, west of the alley", at: "knock", inside: "li", need: { item: "bigcake", n: 1 },
          async run(c) {
            if (!(await ask(c, ["M2_e"], "birthday", has(/生日|快乐/)))) return;
            (take({ item: "bigcake", n: 1 }), take({ item: "rose", n: 1 }));
            if (!(await tell(c, "M2_f", "M2_g"))) return;
            [523, 523, 587, 523, 698, 659].forEach((f, n) => ding(f, [0, 0.25, 0.5, 1, 1.5, 2][n], 0.08));
            await wait(2700);
            if (!c.i()) return;
            let r = await ask(c, ["M2_h"], "seventy eighty", (z) => (/八十|80/.test(z) ? "yes" : /十|岁|\d/.test(z) && "no"));
            if (!r) return;
            if (await tell(c, r === "yes" ? "M2_i" : "M2_j", "M2_k")) return give("dump"), !0;
          },
        },
        {
          t: "Bring the dumplings to the uncle", at: "uncle", need: { item: "dump", n: 1 },
          async run(c) {
            if (!(await ask(c, ["M2_l"], "dump fromli", has(/饺子|李|奶奶/)))) return;
            take({ item: "dump", n: 1 });
            if (await tell(c, "M2_m")) return pay(15), !0;
          },
        },
      ],
      tasks: [{ id: "job", t: "Do a small job for somebody", at: "job" }, { id: "name", t: "Ask somebody for their name", at: "tick0" }],
      gift: ["The monk and Qingqing have small jobs for you", "You can make a wish in the temple hall"],
    },
    3: {
      title: "A wish at the temple",
      steps: [
        {
          t: "Talk to Grandma", sub: "She is worried about something", at: "nana",
          async run(c) {
            if (!(await favour(c, ["M3_a", "M3_b"]))) return;
            if (await tell(c, "M3_c")) return pay(20), !0;
          },
        },
        { t: "Buy three apples", at: "fruit", has: { item: "apple", n: 3 } },
        { t: "Make the wish in the temple hall", sub: "Go in through the big door", at: "abbot", need: { item: "apple", n: 3 }, run: (c) => ceremony(c, 1) },
        {
          t: "Bring the charm to Grandma", at: "nana", need: { item: "charm", n: 1 },
          async run(c) {
            if (!(await ask(c, ["M3_l"], "charm givey", (z, a) => (/符|给|平安/.test(z) || a.includes("give")) && "ok"))) return;
            take({ item: "charm", n: 1 });
            if (await tell(c, "M3_m", "M3_n")) return pay(20), !0;
          },
        },
      ],
      tasks: [{ id: "photo", t: "Take a photo for the tourist", at: "photo" }, { id: "english", t: "Use In English in a talk", at: "passer0" }, { id: "taxi", t: "Take a taxi", at: "cab" }],
      gift: ["A cat moves in with you", "Grandma has small jobs for you"],
    },
    4: {
      title: "Kai's big date",
      steps: [
        {
          t: "Talk to Kai", sub: "He is in the clothes shop", at: "kai",
          async run(c) {
            if (!(await favour(c, ["M4_a", "M4_b"]))) return;
            if (await tell(c, "M4_c")) return pay(15), !0;
          },
        },
        { t: "Buy sunflowers", sub: "The flower shop on Anfu Road", at: "flower", has: { item: "sunf", n: 1 } },
        {
          t: "Bring the flowers to Yu Garden", sub: "All the way west. A bike is faster", at: "kai", need: { item: "sunf", n: 1 },
          async run(c) {
            if (!(await ask(c, ["M4_d"], "giveyou bought yesw", (z, a) => (a.includes("give") || a.includes("yes") || /买|花|给/.test(z)) && "ok"))) return;
            take({ item: "sunf", n: 1 });
            if (!(await ask(c, ["M4_e"], "okw noprob", yes))) return;
            return tell(c, "M4_e2");
          },
        },
        {
          t: "Ask Meimei what she likes to eat", sub: "She is in the teahouse on the water", at: "mei",
          async run(c) {
            if (!(await ask(c, ["M4_f"], "likeeat yesw hi", (z) => /吃什么|什么.*吃|爱吃|吃的/.test(z) && "ok", "M4_f2"))) return;
            return tell(c, "M4_g");
          },
        },
        { t: "Buy soup dumplings at the gate", at: "xlb", has: { item: "xlb", n: 1 } },
        {
          t: "Tell Kai what she likes", at: "kai", need: { item: "xlb", n: 1 },
          async run(c) {
            if (!(await ask(c, ["M4_i"], "xlb giveyou", has(/小笼|笼包/), "M4_i2"))) return;
            take({ item: "xlb", n: 1 });
            return tell(c, "M4_j");
          },
        },
        {
          t: "See how the date goes", at: "mei",
          async run(c) {
            if (!(await ask(c, ["M4_l"], "yesw thanksw", any))) return;
            if (await tell(c, "M4_m")) return pay(25), !0;
          },
        },
      ],
      tasks: [{ id: "cafe", t: "Get something at the cafe on Anfu Road", at: "cafe" }, { id: "wear", t: "Buy yourself something to wear", at: "cloth" }],
      gift: ["New shoes: you run faster", "Kai has small jobs for you"],
    },
    5: {
      title: "Across the river",
      steps: [
        {
          t: "Talk to Grandpa Zhou on the Bund", at: "zhou",
          async run(c) {
            if (!(await favour(c, ["M5_a", "M5_b"]))) return;
            if (!(await tell(c, "M5_c"))) return;
            return give("letter"), Q.money < 6 && pay(6 - Q.money), !0;
          },
        },
        { t: "Buy a ticket and take the ferry", sub: "The pier is east on the Bund", at: "ticket", did: "ferry" },
        {
          t: "Find Old Chen", sub: "He is below the Pearl Tower", at: "chen", need: { item: "letter", n: 1 },
          async run(c) {
            if (!(await ask(c, ["M5_d"], "lookchen aletter", has(/陈|信/), "M5_d2"))) return;
            if (!(await ask(c, ["M5_e"], "oldzhou", has(/周/)))) return;
            take({ item: "letter", n: 1 });
            if (!(await tell(c, "M5_f", "M5_g"))) return;
            if (!(await ask(c, ["M5_h"], "sunday", has(/星期天|星期日|周日|礼拜天/), "M5_j"))) return;
            return tell(c, "M5_i");
          },
        },
        {
          t: "Tell Grandpa Zhou the news", sub: "Take the ferry back to the Bund", at: "zhou",
          async run(c) {
            if (!(await ask(c, ["M5_k"], "missu sunday", has(/星期天|星期日|周日|礼拜天/), "M5_k2"))) return;
            if (await tell(c, "M5_l", "M5_m")) return pay(30), !0;
          },
        },
      ],
      tasks: [{ id: "tower", t: "Go up the Oriental Pearl Tower", at: "tower" }, { id: "gift", t: "Buy something in the gift shop", at: "gift" }],
      gift: ["Grandpa Zhou has small jobs for you", "The ferry lady knows you now"],
    },
    6: {
      title: "Where is Doudou?",
      steps: [
        {
          t: "Talk to Xiaoyu", sub: "She looks sad", at: "girl",
          async run(c) {
            if (!(await ask(c, ["M6_a"], "notw dunno", any))) return;
            if (!(await favour(c, ["M6_b"]))) return;
            return tell(c, "M6_c");
          },
        },
        {
          t: "Ask Auntie Liu at the fruit stall", at: "fruit",
          async run(c) {
            if (!(await ask(c, ["M6_d"], "finddog dog", has(/狗|豆豆/), "M6_d2"))) return;
            return tell(c, "M6_e");
          },
        },
        {
          t: "Ask at the flower shop", sub: "On the east part of Anfu Road", at: "flower",
          async run(c) {
            if (!(await ask(c, ["M6_f"], "finddog dog", has(/狗|豆豆/), "M6_f2"))) return;
            return tell(c, "M6_g", "M6_h");
          },
        },
        { t: "Buy some bread for Doudou", sub: "At the bakery", at: "bake", has: WANT.bread },
        {
          t: "Find Doudou in the park", sub: "On the south side of Anfu Road", at: "doudou", need: WANT.bread,
          async run(c) {
            note("Call him", "He is scared. Say his name");
            menu([["Words", "doudou comehere"]], "Words");
            for (;;) {
              let heard = await listen(c.i, Promise.resolve());
              if (!c.i()) return;
              if (/豆|都|过来|来|狗/.test(heard.join())) break;
            }
            (take(WANT.bread), barkSound(), (el("#talk").hidden = !0));
            await wait(700);
            return !0;
          },
        },
        {
          t: "Bring Doudou home", sub: "He follows you now", at: "girl",
          async run(c) {
            barkSound();
            if (!(await tell(c, "M6_i", "M6_j"))) return;
            let r = await ask(c, ["M6_k"], "yesw likeit nothanks", (z, a, t) => (/喜欢/.test(z) && !/不/.test(z) ? "yes" : either(z, a, t)));
            if (!r) return;
            if (r === "yes") Q.pup = 1;
            await tell(c, r === "yes" ? "G_nice" : "G_noprob");
            return c.i() && (pay(20), !0);
          },
        },
      ],
      tasks: [{ id: "shelf", t: "Put something on your shelf at home", at: "home" }, { id: "job", t: "Do two more small jobs", n: 2, at: "job" }],
      gift: ["A puppy of your own, if you said yes"],
    },
    7: {
      title: "Dinner for everyone",
      steps: [
        {
          t: "Visit Granny Li", at: "knock", inside: "li",
          async run(c) {
            if (!(await favour(c, ["M7_a", "M7_b"]))) return;
            if (await tell(c, "M7_c")) return pay(25), !0;
          },
        },
        { t: "Buy one box of eggs", at: "super", has: { item: "egg", n: 1 } },
        { t: "Buy three apples", at: "fruit", has: { item: "apple", n: 3 } },
        {
          t: "Invite the uncle", sub: "Dinner is at six", at: "uncle",
          async run(c) {
            if (!(await ask(c, ["M7_d"], "dinner atli", has(/吃饭|晚饭|请|李奶奶/)))) return;
            if (!(await ask(c, ["M7_e"], "sixo", has(/六|6/), "M7_e2"))) return;
            return tell(c, "M7_f");
          },
        },
        {
          t: "Invite Qingqing", sub: "She sells paintings on Anfu Road", at: "qing",
          async run(c) {
            if (!(await ask(c, ["M7_g"], "dinner atli", has(/吃饭|晚饭|请|李奶奶/)))) return;
            if (!(await ask(c, ["M7_h"], "sixo", has(/六|6/), "M7_h2"))) return;
            return tell(c, "M7_i");
          },
        },
        {
          t: "Go to the dinner", sub: "At Granny Li's home", at: "knock", inside: "li", need: { item: "egg", n: 1 },
          async run(c) {
            (take({ item: "egg", n: 1 }), take({ item: "apple", n: 3 }), pets(1));
            // everybody around one table
            let q = FOLK.qing,
              X = HOME.li.x;
            (S.guests = [q.position.x, q.position.z, q.rotation.y]);
            (q.position.set(X - 0.74, -0.26, -1.35), (q.rotation.y = 0.25), FOLK.bro.position.set(X + 0.78, -0.3, -1.3), (FOLK.bro.rotation.y = -0.25));
            ((S.cam = [X + 0.05, 1.72, 2]), (S.look = [X, 0.86, -1.2]), cut());
            if (!(await tell(c, "M7_j", "M7_k"))) return;
            if (!(await ask(c, ["M7_l"], "likeit yesw", any))) return;
            menu([["Words", "cheers"]], "Words");
            if (!(await ask(c, ["M7_m"], "cheers", has(/干|杯|你|好/)))) return;
            [523, 659, 784, 1047, 1319, 1568].forEach((f, n) => ding(f, n * 0.12));
            await wait(900);
            return c.i() && (pay(50), !0);
          },
        },
      ],
      tasks: [{ id: "sleep", t: "Sleep in your own bed", at: "home" }, { id: "look", t: "Change how you look in the menu" }],
      gift: ["A fish tank for your home", "You know everybody now. The town goes on"],
    },
    8: {
      title: "A day at the office",
      steps: [
        {
          t: "Go to work in the skyscraper", sub: "In Pudong. Walk over the bridge or take the ferry", at: "boss",
          async run(c) {
            if (!(await ask(c, ["M8_a"], "iamlin yesw", (z, a, t) => (/林|是|对|我/.test(z) && !/不是/.test(z) ? "ok" : "")))) return;
            if (!(await ask(c, ["M8_b"], "cando alittle", (z, a) => (/会|可以|能|一点|中文|英文/.test(z) || a.includes("yes")) && "ok"))) return;
            return tell(c, "M8_c");
          },
        },
        {
          t: "Meet Xiaolan", sub: "Her desk is by the window", at: "lan",
          async run(c) {
            if (!(await ask(c, ["M8_d"], "iamlin nicemeet", (z) => /叫|是|我|林/.test(z) && "ok"))) return;
            if (!(await ask(c, ["M8_e"], "teno", has(/十点|10|十/), "M8_e2"))) return;
            if (!(await favour(c, ["M8_f"]))) return;
            if (await tell(c, "M8_f2")) return pay(30), !0;
          },
        },
        { t: "Buy two cups of coffee", sub: "The little shop on the street behind the towers", at: "cv", has: { item: "latte", n: 2 } },
        {
          t: "Bring the coffee to Xiaolan", at: "lan", need: { item: "latte", n: 2 },
          async run(c) {
            if (!(await ask(c, ["M8_g"], "coffeehere givey", (z, a) => (/咖啡|给|买/.test(z) || a.includes("give") || a.includes("yes")) && "ok"))) return;
            take({ item: "latte", n: 2 });
            if (!(await tell(c, "M8_h"))) return;
            return give("doc"), !0;
          },
        },
        {
          t: "Bring the file to the manager", at: "boss", need: { item: "doc", n: 1 },
          async run(c) {
            if (!(await ask(c, ["M8_i"], "filehere", (z, a) => (/文件|给/.test(z) || a.includes("give")) && "ok"))) return;
            take({ item: "doc", n: 1 });
            if (!(await ask(c, ["M8_j"], "meet10 teno", has(/十点|10|十/), "M8_j2"))) return;
            if (await tell(c, "M8_k", "M8_l")) return pay(80), !0;
          },
        },
      ],
      tasks: [{ id: "bridge", t: "Cross the bridge to the other side", at: "bridge" }, { id: "word", t: "Say five new words", n: 5 }],
      gift: ["You can always visit the office"],
    },
    9: {
      title: "A friend from Beijing",
      steps: [
        {
          t: "Talk to Qingqing", sub: "She is on Anfu Road", at: "qing",
          async run(c) {
            if (!(await favour(c, ["M9_a", "M9_b"]))) return;
            if (await tell(c, "M9_c")) return pay(100), !0;
          },
        },
        {
          t: "Ask which platform", sub: "The railway station, far in the west", at: "rail",
          async run(c) {
            if (!(await ask(c, ["M9_d"], "whichp", has(/站台|北京|几号|哪/), "M9_d"))) return;
            return tell(c, "M9_e");
          },
        },
        {
          t: "Find Dali on platform two", sub: "He has a green jacket", at: "dali",
          async run(c) {
            if (!(await ask(c, ["M9_f"], "arey iamlin", has(/大力|小林|我|青青|是/)))) return;
            if (!(await ask(c, ["M9_g"], "hotw", has(/火锅|小笼|包子|饺子|面|吃/), "M9_g2"))) return;
            return tell(c, "M9_h");
          },
        },
        { t: "Eat hot pot with Dali", sub: "The red restaurant on the way to the station", at: "huo", run: (c) => hotpot(c, 1) },
        {
          t: "Tell Qingqing about it", at: "qing",
          async run(c) {
            if (!(await ask(c, ["M9_s"], "dalihappy ategood", any))) return;
            if (await tell(c, "M9_t")) return pay(40), !0;
          },
        },
      ],
      tasks: [{ id: "train", t: "Take a train", at: "rail" }, { id: "bike", t: "Go for a ride", at: "bike" }],
      gift: ["Dali is a friend now. The town goes on"],
    },
  },
  // after the story: three small things a level, and a present
  levelOf = (n) =>
    (LEVELS[n] ||= {
      title: ["A good day in town", "Friends everywhere", "Out and about"][n % 3],
      steps: [],
      tasks: [
        { id: "job", t: "Do two small jobs", n: 2, at: "job" },
        [{ id: "env", t: "Find three red envelopes", n: 3, at: "env" }, { id: "tower", t: "Look at the city from the tower", at: "tower" }, { id: "wish", t: "Make a wish in the temple hall", at: "abbot" }][n % 3],
        [{ id: "bike", t: "Go for a ride", at: "bike" }, { id: "word", t: "Say five new words", n: 5 }, { id: "chat", t: "Have a chat with somebody", at: "tick0" }][n % 3],
      ],
      gift: ["A gift of 20 yuan"],
    }),
  nowLevel = () => levelOf(Q.lv),
  nowStep = () => nowLevel().steps[Q.st],
  taskDone = (t) => (Q.did[t.id] || 0) >= (t.n || 1),
  progress = () => {
    let l = nowLevel(),
      done = Math.min(Q.st, l.steps.length) + l.tasks.filter(taskDone).length;
    return { done, all: l.steps.length + l.tasks.length };
  },
  // something happened that may be one of the small things of this level
  did = (id, n = 1) => {
    let t = nowLevel().tasks.find((x) => x.id === id),
      s = nowStep();
    if (s && s.did === id) ((Q.st++), save(), (S.fresh = 1));
    if (!t || taskDone(t)) return;
    Q.did[id] = (Q.did[id] || 0) + n;
    save();
    taskDone(t) && (setTimeout(() => pop("Done", `<small>${t.t}</small>`), 900), [784, 1047, 1568].forEach((f, k) => ding(f, 0.9 + k * 0.1)));
  },
  // buying things moves the story on by itself
  checkHas = () => {
    let moved = 0;
    for (let s; (s = nowStep()) && s.has && bringable(s.has); moved = 1) Q.st++;
    moved && save();
    return moved;
  },
  stepFor = (id) => {
    let s = nowStep();
    return s && s.run && s.at === id ? s : null;
  },
  inStory = (id) => Q.st > 0 && Q.st < nowLevel().steps.length && nowLevel().steps.some((s) => s.at === id),
  // runs a step with whoever it is about; false when it is not possible yet
  playStep = async (i, spot, s) => {
    if (s.need && !bringable(s.need)) {
      // it got lost on the way: buy it once more
      let k = nowLevel().steps.findIndex((x) => x.has && (x.has.item ? x.has.item === s.need.item : x.has.any));
      if (k >= 0) (Q.st = k), save();
      else if (QUEST.test(s.need.item)) (Q.bag.push({ item: s.need.item, n: 1 }), trimBag(), save(), await carry());
      if (k >= 0) return note(nowStep().t, "You don't have it with you"), await speak(["M1_r" in LINES && s.need.item === "meat" ? "M1_r" : "G_hi"]), await wait(600), i() && leave();
    }
    note(s.t, s.sub);
    let c = { i, who: spot.id === "knock" ? "li" : spot.id, spot },
      ok = await s.run(c);
    if (!ok || !i()) return;
    Q.st++;
    save();
    checkHas();
    stepDone(s);
  },
  stepDone = () => {
    (closeMic(), hush(), menuOpen(!1), helper.open(0), talkId++);
    let p = progress(),
      end = Q.st >= nowLevel().steps.length;
    ((S.face = 0), (el("#box").hidden = el("#talk").hidden = el("#offer").hidden = !0));
    [659, 784, 1047].forEach((f, n) => ding(f, n * 0.12));
    Q.fm = 1;
    save();
    onward();
    let next = nowStep();
    end ? S.mode !== "log" && pop("Mission done", `<small>${nowLevel().title}</small>`) : pop("Next", `<small>${next.t}</small>`);
  },
  checkLevel = () => {
    if (S.boat || nowStep() || !nowLevel().tasks.every(taskDone)) return !1;
    let l = nowLevel(),
      n = Q.lv;
    (Q.lv++, (Q.st = 0), (Q.did = {}), n > 9 && (Q.money += 20), save(), checkHas(), pets());
    S.face = 0;
    el("#found h1").textContent = `Level ${n} complete`;
    el("#found ul").innerHTML = [...l.steps.length ? [l.title] : [], ...l.tasks.map((t) => t.t)].map((t) => `<li class="ok">${t}</li>`).join("");
    el("#hint").innerHTML = l.gift.map((g) => `${g}.`).join(" ") + `<b>Level ${n + 1}: ${nowLevel().title}</b>`;
    ((el("#ok").textContent = "Go on"), (el("#found").hidden = !1), mode("log"));
    [523, 659, 784, 1047, 1319].forEach((f, k) => ding(f, k * 0.1));
    return !0;
  },
  welcome = () => {
    let old = Q.intro;
    el("#found h1").textContent = old ? "New in town" : "Welcome to Shanghai";
    el("#found ul").innerHTML = (old
      ? ["Guards run after you now. Run, hide, or talk your way out", "Deliver food on a scooter. Every one in a row pays more", "A scooter, a flat, a golden shirt: talk the price down"]
      : ["Walk up to people and tap Talk", "Say it in Chinese. In English shows you how", "Follow the yellow arrow, level by level"]
    ).map((t) => `<li>${t}</li>`).join("");
    el("#hint").innerHTML = `<b>Level ${Q.lv}: ${nowLevel().title}</b>`;
    ((el("#ok").textContent = "Start"), (el("#found").hidden = !1), mode("log"));
  };

// ---- the wish in the temple hall: apples, incense, three bows, a wish, and a fortune stick
async function ceremony(c, story) {
  let X = HOME.temple.x,
    see = (cam, look) => ((S.cam = cam), (S.look = look), cut()),
    face = () => see([X + 0.5, 1.5, 0.7], [X + 1.75, 1, -1.7]),
    altar = () => see([X, 1.45, 1.5], [X, 1.75, -4]);
  face();
  note("Make a wish", story ? "For Grandma's grandson" : "In the temple hall");
  let r = await ask(c, ["M3_d"], "wishfor yesw nothanks", (z, a, t) => (/许愿|想/.test(z) && !/不/.test(z) ? "yes" : either(z, a, t)));
  if (!r) return;
  if (r === "no") return void ((await tell(c, "M3_bye")) && leave());
  if (story) {
    if (!(await tell(c, "M3_e"))) return;
    altar();
    take({ item: "apple", n: 3 });
    S.apples && (S.apples.visible = !0);
    await wait(1100);
    if (!c.i()) return;
    face();
  }
  if (!(await ask(c, ["M3_f"], "grandson myself myfam", any))) return;
  altar();
  for (let k = 0; k < 6; k++) noise(k * 0.12, 2400, 0.05, 0.12, "bandpass");
  menu([["Count", "one23 num1 num2 num3"]], "Words");
  if (!(await ask(c, ["M3_g"], "one23", (z) => /一|二|三|1|2|3/.test(z) && "ok"))) return;
  el("#talk").hidden = el("#box").hidden = !0;
  // three bows
  for (let k = 0; k < 3; k++) {
    (ding([196, 220, 247][k], 0, 0.14), (S.bow = S.T));
    await wait(1500);
    if (!c.i()) return;
  }
  S.bow = null;
  el("#box").hidden = !1;
  if (!(await ask(c, ["M3_h"], "examw healthw joyw lovew moneyw peacew", (z, a, t) => (/想|要|祝|希望|愿/.test(z) && z.length > 2) || ["health", "money", "love", "joy", "peace"].some((x) => a.includes(x)) || /考试|顺利/.test(z) ? "ok" : "", "M3_h2"))) return;
  (bellSound(), (el("#talk").hidden = !0));
  await wait(1200);
  if (!c.i()) return;
  face();
  if (!(await tell(c, "M3_i"))) return;
  (shakeSound(), setTimeout(shakeSound, 700));
  await wait(1700);
  if (!c.i()) return;
  ding(1568, 0, 0.1);
  pop(ruby([["上上签", "shàngshàngqiān", 1]]), "<small>The luckiest stick of all</small>");
  if (!(await tell(c, "M3_j"))) return;
  did("wish");
  if (story) {
    if (!(await tell(c, "M3_k"))) return;
    give("charm");
  }
  S.apples && (S.apples.visible = !1);
  return !0;
}
var DOG = [47.9, 42.7],
  dogState = () => (Q.lv !== 6 || Q.st < 1 || Q.st > 5 ? 0 : Q.st < 5 ? 1 : 2), // 1 lost, 2 follows you
  envNear = () => {
    let best = null,
      d = 1e9;
    for (let e of Q.env?.l || []) if (!e[2]) { let q = Math.hypot(e[0] - S.x, e[1] - S.z); q < d && ((d = q), (best = e)); }
    return best ? [best[0], best[1]] : null;
  },
  front = (id, say, key, x, z, s = 1) => ({ id, say, key, shop: 1, r: 1.3, at: () => [x, z + s * 1.1], cam: [x + s * 0.07, 1.44, z + s * 1.12], look: [x, 0.92, z - s * 1.2], stand: { x: x + s * 0.1, z: z + s * 1.5, r: (s < 0 ? PI : 0) + 0.28, yaw: (s < 0 ? PI : 0) + 0.34, d: 2.75, off: 0 } });
SPOTS.push(
  front("bake", "Buy pastries", "bk", 33, 32),
  front("flower", "Buy flowers", "fl", 42.6, 32),
  front("paper", "Buy books and pens", "pa", 53.6, 32),
  front("xlb", "Buy soup dumplings", "xl", -59.3, 32),
  front("gift", "Buy a souvenir", "gi", 3.3, 116.6, -1),
  { id: "chen", say: "Talk to Mr Chen", r: 1.5, at: () => whereIs("chen") },
  { id: "mei", say: "Talk to Meimei", r: 1.5, at: () => whereIs("mei") },
  { id: "abbot", say: "Talk to the old master", extra: 1, inn: 1, r: 1.6, at: () => [HOME.temple.x + 1.4, -1], talk: async (i) => { let c = { i, who: "abbot" }; (await ceremony(c)) && i() && leave(); } },
  { id: "temple", say: "Go inside", extra: 1, door: 1, r: 1.25, at: () => HOME.temple.door, face: PI / 2, act: () => enter("temple") },
  { id: "out3", say: "Go outside", extra: 1, inn: 1, r: 1.1, at: () => [HOME.temple.x, HOME.temple.d / 2 - 0.7], floor: 0.05, act: () => goOut() },
  { id: "doudou", say: "Call Doudou", extra: 1, r: 2.2, when: () => dogState() === 1 && Q.st === 4, at: () => DOG, cam: [DOG[0], 1.3, DOG[1] - 2.6], look: [DOG[0], 0.2, DOG[1]], talk: (i) => leave() },
  { id: "passer", say: "Talk", r: 1.4, at: () => { let w = passer(); return w ? [w.x, w.z] : [0, -99]; } },
);
var passer = () => {
  let best = null,
    d = 1.5;
  for (let w of walkers) if (w.kind) { let q = Math.hypot(w.x - S.x, w.z - S.z); q < d && !w.wheels && ((d = q), (best = w)); }
  return best;
};

// ---- the hot pot restaurant: how many, how spicy, what goes in, then eating together
async function hotpot(c, story) {
  let X = HOME.hot.x,
    d = FOLK.dali.position,
    bill = story ? 88 : 40;
  note(story ? "Hot pot with Dali" : "Eat hot pot", story ? "Order for the two of you" : "Order what you like", `You have ${Q.money} yuan`);
  let r = await ask(c, ["H_a"], "twop onep nothanks", (z, a, t) => (/再见|不吃|不用|不要/.test(z) ? "no" : /一|二|两|三|四|位|个|我/.test(z) || a.includes("yes") ? "yes" : ""));
  if (!r) return;
  if (r === "no") return void ((await tell(c, "H_i")) && leave());
  if (!(await ask(c, ["H_b"], "spicyw notspicy bothw", (z, a) => (/辣|一半|都/.test(z) || a.includes("yes") ? "ok" : "")))) return;
  let food = (z) => /牛|羊|菜|豆腐|肉|都/.test(z) && "ok";
  if (!(await ask(c, ["H_c"], "beefw lambw greens tofuw", food))) return;
  let more = await ask(c, ["H_d"], "beefw lambw greens tofuw enough", (z, a, t) => (food(z) ? "ok" : /不|够|没有|好了/.test(z) || yesNo(a, t) ? "ok" : ""));
  if (!more) return;
  if (!(await tell(c, "H_e"))) return;
  // at the table, with the pot between you
  ((S.cam = [X + 0.12, 1.62, 0.6]), (S.look = [X, 0.82, -2.6]), cut());
  for (let k = 0; k < 5; k++) noise(k * 0.3, 700, 0.05, 0.25);
  note("Eat hot pot", story ? "Talk with Dali" : "Careful, it is hot");
  if (story) {
    if (!(await tell(c, "M9_p"))) return;
    c.who = "dali";
    if (!(await ask(c, ["M9_q"], "likebund likeyu", (z, a, t) => (t.place || /外滩|豫园|安福|明珠|公园|这里|喜欢/.test(z) ? "ok" : "")))) return;
    if (!(await ask(c, ["M9_r"], "cheers", has(/干|杯|好/)))) return;
    [523, 659, 784, 1047].forEach((f, n) => ding(f, n * 0.12));
  } else {
    await wait(1500);
    if (!c.i()) return;
    if (!(await ask(c, ["H_f"], "yesw tasty likeit", any))) return;
  }
  c.who = "huo";
  ((S.cam = SPOTS.find((s) => s.id === "huo").cam), (S.look = SPOTS.find((s) => s.id === "huo").look), cut());
  note("Pay", `${bill} yuan`, `You have ${Q.money} yuan`);
  if (Q.money < bill) {
    ((Q.money = 0), save());
    if (!(await tell(c, "H_j"))) return;
  } else {
    if (!(await ask(c, [story ? "H_g2" : "H_g"], "scan cash", (z, a) => (/扫|码|现金|微信|支付|手机|给|卡|付/.test(z) || a.includes("yes") ? "ok" : "")))) return;
    ((Q.money -= bill), save(), ding(988), ding(1319, 0.1));
    if (!(await tell(c, "H_h"))) return;
  }
  did("hot");
  return !0;
}
SPOTS.push(
  front("cv", "Buy a drink or a snack", "cv", 40.2, 134),
  front("snack", "Buy something warm", "xl", MARKET.x + 0.1, MARKET.z),
  front("squid", "Buy grilled squid", "sq", SNACK.x + 0.1, SNACK.z),
  { id: "officed", say: "Go up to the office", extra: 1, door: 1, r: 1.3, at: () => HOME.office.door, act: () => enter("office") },
  { id: "hotd", say: "Go inside", extra: 1, door: 1, r: 1.25, at: () => HOME.hot.door, act: () => enter("hot") },
  { id: "out4", say: "Go down", extra: 1, inn: 1, r: 1.1, at: () => [HOME.office.x, HOME.office.d / 2 - 0.7], floor: 0.05, act: () => goOut() },
  { id: "out5", say: "Go outside", extra: 1, inn: 1, r: 1.1, at: () => [HOME.hot.x, HOME.hot.d / 2 - 0.7], floor: 0.05, act: () => goOut() },
  { id: "boss", say: "Talk to the manager", inn: 1, r: 1.6, at: () => [HOME.office.x - 2.6, -0.9], cam: [HOME.office.x - 2.45, 1.5, -0.5], look: [HOME.office.x - 2.6, 1, -2.8] },
  { id: "lan", say: "Talk to Xiaolan", inn: 1, r: 1.6, at: () => whereIs("lan") },
  { id: "huo", say: "Order hot pot", extra: 1, inn: 1, r: 1.5, at: () => whereIs("huo"), cam: [HOME.hot.x + 0.95, 1.42, 3.65], look: [HOME.hot.x + 1.5, 0.92, 1.7], talk: async (i) => { let c = { i, who: "huo" }; (await hotpot(c)) && i() && leave(); } },
  { id: "dali", say: "Talk to Dali", r: 1.5, when: () => S.dali === 1 || S.dali === 3, at: () => whereIs("dali") },
  { id: "tun1", say: "Go through the tunnel", extra: 1, r: 1.9, at: () => TUNNEL.a, act: () => intoTunnel(TUNNEL.a, [TUNNEL.b[0] + 0.6, TUNNEL.b[1]]) },
  { id: "tun2", say: "Go through the tunnel", extra: 1, r: 1.9, at: () => TUNNEL.b, act: () => intoTunnel(TUNNEL.b, [TUNNEL.a[0] + 2.4, TUNNEL.a[1]]) },
  { id: "rail", say: "Ask at the ticket desk", extra: 1, r: 1.5, at: () => [-105.6, 44.7], cam: [-105.55, 1.44, 44.75], look: [-105.6, 1, 42.4], talk: railLady },
  { id: "train", say: "Get on the train", extra: 1, r: 1.7, when: () => !!Q.su || !S.railed || !!S.rails, at: () => [-114, 34.6], act: () => (Q.su ? cityRide(1) : trainRide()) },
);

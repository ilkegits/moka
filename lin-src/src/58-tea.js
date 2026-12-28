var LINES = DATA.lines;
var Bw = { milk: 12, matcha: 15, fruit: 16, coffee: 14 },
  { T: Fm, put: it, mix: ya } = table();
it("milk", "奶茶 那茶 拿茶");
it("pearl", "珍珠奶茶 波霸奶茶 真珠奶茶");
it("matcha", "抹茶 抹茶奶茶 抹茶拿铁");
it("fruit", "果茶 水果茶 水果奶茶");
it("coffee", "咖啡 奶咖");
it("big", "大杯 大的 大一点 大号 大杯的");
it("mid", "中杯 中的 中号 中杯的");
it("small", "小杯 小的 小号 小一点 小杯的");
it("big", "大", 1);
it("mid", "中", 1);
it("small", "小", 1);
var cd = "不要 不加 不放 不用 不用加 不要加 不要放 不想要 不想加 不需要 别加 别放 没有 没 无 去 去掉 免";
ya("noice", cd, "冰 冰块");
it("noice", "常温 不要冰的 不冰 不冷");
ya("nosugar", cd, "糖");
it("nosugar", "不甜 不要甜 零糖");
ya("nopearls", cd, "珍珠");
var Nm = "少 少加 少放 少一点 少点 一点 微 加一点";
ya("lessice", Nm, "冰 冰块");
ya("less", Nm, "糖");
it("less", "七分糖 三分糖 少甜 少一点甜 微甜");
it("half", "半糖 五分糖 一半糖 不要太甜 不太甜 别太甜 有点甜");
it("full", "全糖 正常糖 多糖 加糖 要糖 多加糖 很甜 甜的 甜一点 标准糖 十分糖");
it("ice", "加冰 要冰 多冰 正常冰 冰的 冷的 凉的 多加冰 加冰块 标准冰");
it("ice", "冰", 1);
it("hot", "热的 热饮 烫的 温的 热一点");
it("hot", "热", 1);
ya("hot", "热", "奶茶 咖啡 抹茶 果茶");
ya("pearls", "加 要 多加 放 还要", "珍珠");
it("pearls", "珍珠");
it("one", "一杯 一个");
it("two", "两杯 二杯 两个");
it("many", "三杯 四杯 五杯 六杯 七杯 八杯 九杯 十杯 三个 四个 五个 很多杯");
it("done", "好了 没有了 没了 就这些 就这样 就这个 这些 够了 可以了 不用了 不需要了 没有别的 别的不要 没别的 就这样吧 行了 不用 买单 结账 付钱 付款 就好");
it("no", "不 没有 不要 不要了", 1);
it("yes", "要 好 好的 对 可以 行 是 是的 嗯 来一杯 要一杯 好啊 当然", 1);
it("scan", "扫码 微信 支付宝 手机 刷码 扫一下 扫 我扫你 二维码 手机支付 微信支付 刷卡 扫码支付");
it("cash", "现金 付现金 给你钱 给钱 二十块 给你二十 给你");
it("price", "多少钱 几块 几块钱 怎么卖 多少 价格 贵吗");
it("menu", "有什么 有哪些 菜单 推荐 什么好喝 哪个好喝 卖什么 有什么喝的 有什么茶");
it("again", "再说一遍 再说一次 听不懂 没听懂 什么意思 慢一点 不懂 不明白 不知道");
it("again", "什么", 1);
it("hi", "你好 您好 嗨 早上好 下午好 晚上好");
it("thanks", "谢谢 谢谢你 谢谢您 多谢");
it("bye", "再见 算了 不买了 走了 不喝了 拜拜 下次");
it("ask", "有没有");
it("ma", "吗", 1);
it(
  "none",
  "可乐 水 矿泉水 热水 冰水 开水 啤酒 白酒 红酒 牛奶 果汁 橙汁 西瓜汁 苹果汁 红茶 绿茶 白茶 花茶 菊花茶 茉莉花茶 乌龙茶 普洱茶 柠檬茶 冰红茶 豆浆 雪碧 冰淇淋 冰激凌 包子 饺子 面条 牛肉面 米饭 炒饭 面包 蛋糕 拿铁 美式 冰美式 椰汁 巧克力 汉堡 薯条 披萨 鸡蛋 苹果 酸奶",
);
it("tea", "茶 喝茶 一杯茶");
it("x", "我要 我想要 我想喝 我想 我 来 给我 请 请给我 喝 的 了 吧 啊 呢 和 还 也 还要 再 加 换 换成 改 改成 你们 你 有 跟 就 一下 杯 想要 要喝 不好意思 麻烦 这个 那个 买 点", 1);
var Gw = reader(Fm, /^(milk|pearl|matcha|fruit|coffee|big|mid|small|noice|lessice|half|less|full|nosugar|pearls|nopearls|two|scan|cash|hot)$/);
function readTea(i) {
  let e = Gw(i),
    t = [],
    n = e.raw;
  for (let s = 0; s < n.length; s++) {
    let a = n[s].act,
      r = n[s - 1]?.act;
    if (/^(milk|pearl|matcha|fruit|coffee)$/.test(a) && r === "no") (t.pop(), t.push("not:" + (a === "pearl" ? "milk" : a)));
    else if (a === "hot" && n[s].n > 2) {
      let o = e.cs.slice(n[s].i + 1, n[s].i + n[s].n).join("");
      t.push("hot", Fm[o]?.act || "milk");
    } else a !== "x" && t.push(a);
  }
  return { text: e.text, acts: t };
}
var freshTea = (i = 20) => ({ drink: null, size: null, sugar: null, ice: null, pearls: 0, n: 1, money: i, phase: "want", miss: 0, offer: null, pay: null }),
  teaCost = (i) => (Bw[i.drink] + (i.size === "big" ? 3 : 0) + (i.pearls ? 2 : 0)) * i.n,
  dd = (i) => (i.pearls && i.drink === "milk" ? "pearl" : i.drink),
  ql = { want: "line02", more: "more", pay: "how", stuck: "what", offer: "onecup" };
function tradeTea(i, { acts: e }) {
  let t = { ...i },
    n = (p) => e.includes(p),
    s = [],
    a = (...p) => ({ o: t, say: p }),
    r = (p) => e.filter((x) => p.includes(x)).pop(),
    o = () => {
      let p = teaCost(t);
      return (
        (i.phase !== "pay" || u.length || p > t.money || n("price")) && s.push("t" + p),
        p > t.money
          ? ((t.phase = "stuck"), s.push("poor"), { o: t, say: s })
          : t.pay
            ? (s.push(t.pay !== "cash" ? "ok" : p <= 20 && t.money >= 20 ? "c" + (20 - p) : "exact", "wait"), { o: t, say: s, end: "paid" })
            : ((t.phase = "pay"), s.push("how"), { o: t, say: s })
      );
    };
  if (n("bye")) return { o: t, say: ["bye"], end: "bye" };
  let l = r(["milk", "pearl", "matcha", "fruit", "coffee"]),
    h = n("price") || n("ask") || (n("ma") && !n("pearls") && !n("hot"));
  if (l && h && !t.drink) return ((t.offer = l), (t.phase = "offer"), (t.miss = 0), n("price") ? a("p_" + l, "onecup") : a("have"));
  if (i.phase === "offer") {
    if (((t.phase = "want"), (t.offer = null), !l && (n("yes") || n("one") || n("two")))) e = [...e.filter((p) => p !== "yes"), i.offer];
    else if (!l && (n("no") || n("done"))) return a("line02");
  }
  let c = r(["milk", "pearl", "matcha", "fruit", "coffee"]),
    u = [];
  if (e.some((p) => p.startsWith("not:")) && !c && (e.includes("not:" + t.drink) && ((t.drink = null), (t.pearls = 0), (t.phase = "want")), (t.miss = 0), !t.drink))
    return a("ok", "line02");
  let f = r(["big", "mid", "small"]),
    g = r(["full", "less", "half", "nosugar"]),
    _ = r(["ice", "lessice", "noice", "hot"]),
    m = r(["pearls", "nopearls"]),
    d = r(["one", "two", "many"]);
  if (
    (f && f !== "small" && ((t.size = f), c || u.push("o_" + f)),
    c
      ? ((t.drink = c === "pearl" ? "milk" : c),
        c === "pearl" && (t.pearls = 1),
        m && (t.pearls = m === "pearls" ? 1 : 0),
        u.unshift("d_" + dd(t) + (t.size ? "_" + t.size : "")),
        m && !(t.pearls && t.drink === "milk") && u.push("o_" + m))
      : m && ((t.pearls = m === "pearls" ? 1 : 0), u.push("o_" + m)),
    g && ((t.sugar = g), u.push("o_" + g)),
    _ && ((t.ice = _), u.push("o_" + _)),
    d === "two" ? ((t.n = 2), u.push("o_two")) : d === "one" && t.n > 1 && ((t.n = 1), u.push("o_one")),
    u.length && !c && u.unshift("ok"),
    d === "many")
  )
    return ((t.miss = 0), a("many"));
  if ((n("scan") && (t.pay = "scan"), n("cash") && (t.pay = "cash"), f === "small")) return ((t.miss = 0), s.push(...u, "nosmall"), t.drink || s.push("line02"), { o: t, say: s });
  if (u.length)
    return (
      (t.miss = 0),
      s.push(...u),
      t.drink
        ? i.phase === "pay" || i.phase === "stuck" || t.pay || n("done")
          ? o()
          : n("price")
            ? ((t.phase = "more"), a(...s, "t" + teaCost(t), "more"))
            : ((t.phase = "more"), s.push("more"), { o: t, say: s })
        : a(...s, "line02")
    );
  if (n("none")) return ((t.miss = 0), t.drink ? a("none", ql[t.phase]) : a("none", "list"));
  if (n("menu")) return ((t.miss = 0), a("list"));
  if (n("tea") && !t.drink) return ((t.miss = 0), a("tea"));
  if (t.drink) {
    if (t.pay) return o();
    if (n("price")) return t.phase === "more" ? a("t" + teaCost(t), "more") : o();
    if (t.phase === "more" && (n("done") || n("no") || n("thanks"))) return o();
    if (t.phase === "more" && n("yes")) return a("what");
    if ((t.phase === "pay" && n("no")) || (t.phase === "stuck" && (n("no") || n("done")))) return { o: t, say: ["bye"], end: "bye" };
    if (t.phase === "pay" && (n("yes") || n("done") || n("thanks"))) return a("how");
  } else {
    if (((t.pay = null), n("price"))) return a("list");
    if (n("no") || n("done")) return { o: t, say: ["bye"], end: "bye" };
    if (n("yes")) return a("line02");
  }
  return n("hi")
    ? a("hi", ql[t.phase])
    : n("again") || n("thanks") || n("one")
      ? a(ql[t.phase])
      : (t.miss++, a(...(t.miss % 2 ? ["huh"] : [t.phase === "want" ? "easy" : ql[t.phase]])));
}
var Hw = { milk: "milk tea", pearl: "bubble tea", matcha: "matcha", fruit: "fruit tea", coffee: "coffee" },
  Vw = { full: "full sugar", less: "less sugar", half: "half sugar", nosugar: "no sugar" },
  Ww = { ice: "ice", lessice: "less ice", noice: "no ice", hot: "hot" },
  tellTea = (i) => {
    let e = [(i.pearls && i.drink && i.drink !== "milk") || (i.pearls && !i.drink) ? "pearls" : "", Vw[i.sugar], Ww[i.ice]].filter(Boolean);
    return {
      what: i.drink
        ? `${i.n > 1 ? "two " : ""}${i.size === "big" ? "large " : i.size === "mid" ? "medium " : ""}${Hw[dd(i)]}${i.n > 1 ? "s" : ""}`
        : i.size === "big"
          ? "large"
          : i.size === "mid"
            ? "medium"
            : "",
      extra: e,
    };
  },
  teaItem = (i) => ({ drink: i.drink, big: i.size === "big", pearls: !!i.pearls, sugar: i.sugar || "full", ice: i.ice || "ice" }),
  teaQuip = (i) =>
    i.ice === "hot"
      ? "l_hot"
      : i.drink === "coffee" && i.sugar === "nosugar"
        ? "l_bitter"
        : !i.sugar || i.sugar === "full"
          ? "l_sweet"
          : !i.ice || i.ice === "ice"
            ? "l_cold"
            : i.sugar === "nosugar"
              ? "l_nosweet"
              : "l_good",
  teaKind = dd;

var { T: Pw, put: et } = table(),
  STOCK = {
    b: { meat: 3, veg: 2, tegg: 2, soy: 4 },
    f: { apple: 4, banana: 3, orange: 2, melon: 10 },
    h: { haw: 8, berry: 10, grape: 9 },
    s: { water: 2, dairy: 5, egg: 8, noodle: 4, chips: 6 },
    a: { latte: 15, bread: 8, cake: 12 },
    bk: { croi: 9, tart: 5, pine: 7, bigcake: 38 },
    fl: { rose: 12, sunf: 10, tulip: 11 },
    pa: { note: 6, pen: 3, book_: 15, map_: 5 },
    xl: { xlb: 12, tang2: 8, teac: 3 },
    gi: { card: 4, tower: 18, fan: 9 },
    cv: { latte: 10, onig: 6, oj: 7 },
    sq: { squid: 8, sjb: 10, teac: 3 },
  };
et("meat", "肉包子 肉包 肉的 猪肉包子 牛肉包子 猪肉的");
et("veg", "菜包子 菜包 菜的 素的 素包子 蔬菜包子 青菜包子");
et("bun", "包子");
et("candy", "糖葫芦 冰糖葫芦 葫芦");
et("haw", "山楂 山楂的 山楂糖葫芦 红果");
et("berry", "草莓 草莓的 草莓糖葫芦");
et("grape", "葡萄 葡萄的 葡萄糖葫芦");
et("tegg", "茶叶蛋 茶蛋 茶叶鸡蛋");
et("water", "水 矿泉水 瓶装水");
et("dairy", "牛奶 鲜奶 纯牛奶");
et("egg", "鸡蛋");
et("noodle", "方便面 泡面 速食面");
et("chips", "薯片 土豆片");
et("x", "水果 超市");
et("soy", "豆浆");
et("latte", "咖啡 热咖啡 拿铁 牛奶咖啡 美式");
et("bread", "面包 小面包");
et("croi", "牛角包 羊角包 可颂 牛角面包");
et("tart", "蛋挞 葡式蛋挞 蛋塔 旦挞");
et("pine", "菠萝包 菠萝面包");
et("cake", "蛋糕 小蛋糕");
et("bigcake", "大蛋糕 生日蛋糕 大的蛋糕");
et("rose", "玫瑰 玫瑰花 红玫瑰 红色的玫瑰 红色的花");
et("sunf", "向日葵 太阳花 黄色的花 向日葵花");
et("tulip", "郁金香 郁金香花");
et("note", "本子 笔记本 练习本");
et("pen", "钢笔 铅笔 圆珠笔 一支笔 两支笔 三支笔");
et("pen", "笔", 1);
et("book_", "一本书 两本书 三本书 书本 中文书");
et("book_", "书", 1);
et("map_", "地图 上海地图");
et("xlb", "小笼包 小笼 小笼汤包 汤包");
et("tang2", "汤圆 汤元");
et("teac", "热茶 绿茶 红茶 喝茶 杯茶");
et("teac", "茶", 1);
et("squid", "烤鱿鱼 鱿鱼 鱿鱼串 烤鱿鱼串 烤串 烤鱼");
et("sjb", "生煎包 生煎 煎包 生煎包子");
et("onig", "饭团 日式饭团");
et("oj", "橙汁 果汁 橘子汁");
et("card", "明信片 名信片");
et("tower", "小塔 塔 东方明珠 小铁塔");
et("fan", "扇子 折扇");
et("n1", "一束 一支 一本 一张 一份 一碗 一把 一笼");
et("n2", "两束 两支 两本 两张 两份 两碗 两把 两笼 二束 二份");
et("n3", "三束 三支 三本 三张 三份 三碗 三把 三笼");
et("apple", "苹果");
et("banana", "香蕉");
et("orange", "橘子 桔子 橙子");
et("melon", "西瓜");
et("meat", "肉", 1);
et("veg", "菜 素", 1);
et("n1", "一个 一串 一杯 一根 一颗 一瓶 一盒 一包 一袋");
et("n2", "两个 两串 两杯 两根 二个 俩个 两瓶 两盒 两包 两袋");
et("n3", "三个 三串 三杯 三根 三瓶 三盒 三包 三袋");
et("n1", "一", 1);
et("n2", "两 二 俩", 1);
et("n3", "三", 1);
et("many", "四个 五个 六个 七个 八个 九个 十个 四串 五串 四杯 五杯 四根 五根 四瓶 五瓶 四盒 五盒 四包 五包 六瓶 十瓶 很多");
et("scan", "扫码 微信 支付宝 手机 刷码 扫一下 扫 我扫你 二维码 手机支付 微信支付 刷卡 扫码支付");
et("cash", "现金 付现金 给你钱 给钱 给你");
et("price", "多少钱 几块 几块钱 怎么卖 多少 价格 贵吗");
et("menu", "有什么 有哪些 菜单 推荐 什么好吃 哪个好吃 卖什么 有什么吃的 有什么水果");
et("again", "再说一遍 再说一次 听不懂 没听懂 什么意思 慢一点 不懂 不明白");
et("again", "什么", 1);
et("hi", "你好 您好 嗨 早上好");
et("thanks", "谢谢 谢谢你 谢谢您");
et("bye", "再见 算了 不买了 走了 不要了 拜拜 下次");
et("yes", "要 好 好的 对 可以 行 是 是的 嗯 好啊", 1);
et("no", "不 没有 不要", 1);
et("none", "奶茶 抹茶 果茶 可乐 啤酒 面条 饺子 米饭 芒果 梨 桃子 菠萝 柠檬 馒头 炒饭 花 礼物 甜甜圈");
et("x", "我要 我想要 我想吃 我想买 我想 我 来 给我 请 请给我 买 吃 喝 的 了 吧 啊 呢 和 还 再 你们 你 有 吗 就 一下 想要 要买 麻烦 这个 那个 点 大 小", 1);
var readGoods = reader(Pw, /^(meat|veg|haw|berry|grape|candy|tegg|dairy|egg|noodle|chips|latte|bread|cake|croi|tart|pine|bigcake|rose|sunf|tulip|note|map_|xlb|tang2|teac|squid|sjb|onig|oj|card|fan|soy|apple|banana|orange|melon|n2|n3|scan|cash)$/),
  freshGoods = (i, e) => ({ shop: i, money: e, item: null, n: 1, phase: "want", miss: 0 }),
  cost = (i) => STOCK[i.shop][i.item] * i.n;
function trade(i, { acts: e }) {
  i.shop === "bk" ? (e = e.map((u) => (u === "cake" ? "bigcake" : u))) : i.shop === "a" && (e = e.map((u) => (u === "bigcake" ? "cake" : u)));
  let t = { ...i },
    n = t.shop,
    s = (...u) => ({ o: t, say: u.map((f) => n + "_" + f) }),
    a = (u) => e.includes(u),
    r = STOCK[n],
    o = e.filter((u) => r[u]).pop(),
    l = +(e.filter((u) => /^n[123]$/.test(u)).pop() || "").slice(1),
    h = e.some((u) => !r[u] && (Object.values(STOCK).some((f) => f[u]) || (u === "bun" && n !== "b") || (u === "candy" && n !== "h"))),
    c = { want: "ask", which: "which", pay: "how", stuck: "ask" }[t.phase];
  if (a("bye")) return { ...s("bye"), end: "bye" };
  if ((l && (t.n = l), a("many"))) return ((t.miss = 0), s("many"));
  if (o && a("price") && !t.item) return ((t.miss = 0), (t.n = 1), s("p_" + o, "ask"));
  if (!o && ((a("bun") && n === "b") || (a("candy") && n === "h"))) return ((t.miss = 0), (t.phase = "which"), s("which"));
  if (o || (l && t.item)) {
    (o && (t.item && t.item !== o && !l && (t.n = 1), (t.item = o)), (t.miss = 0));
    let u = [`${t.item}_${t.n}`];
    return cost(t) > t.money ? ((t.phase = "stuck"), s(...u, "poor")) : a("scan") || a("cash") ? { ...s(...u, "here"), end: "paid" } : ((t.phase = "pay"), s(...u, "how"));
  }
  if (a("none") || h) return ((t.miss = 0), s("none", "list"));
  if (a("menu")) return ((t.miss = 0), s("list"));
  if (t.phase === "pay") {
    if (a("scan") || a("cash")) return { ...s("here"), end: "paid" };
    if (a("no")) return { ...s("bye"), end: "bye" };
    if (a("price")) return s(`${t.item}_${t.n}`, "how");
    if (a("yes") || a("thanks")) return s("how");
  }
  return a("price")
    ? s("list")
    : t.phase !== "pay" && (a("no") || (t.phase === "stuck" && a("thanks")))
      ? { ...s("bye"), end: "bye" }
      : a("hi")
        ? s("hi", c)
        : a("again") || a("yes") || a("thanks") || l
          ? s(c)
          : (t.miss++, s(...(t.miss % 2 ? ["huh"] : [t.phase === "want" ? "list" : c])));
}
var GOODS_EN = {
    meat: "meat bun",
    veg: "veggie bun",
    tegg: "tea egg",
    soy: "cup of soy milk",
    apple: "apple",
    banana: "banana",
    orange: "orange",
    melon: "watermelon",
    haw: "hawthorn tanghulu",
    berry: "strawberry tanghulu",
    grape: "grape tanghulu",
    water: "bottle of water",
    dairy: "carton of milk",
    egg: "box of eggs",
    noodle: "pack of instant noodles",
    chips: "bag of chips",
    latte: "cup of coffee",
    bread: "bread roll",
    cake: "small cake",
    croi: "croissant",
    tart: "egg tart",
    pine: "pineapple bun",
    bigcake: "big cake",
    rose: "bunch of roses",
    sunf: "bunch of sunflowers",
    tulip: "bunch of tulips",
    note: "notebook",
    pen: "pen",
    book_: "book",
    map_: "map",
    xlb: "basket of soup dumplings",
    tang2: "bowl of sweet rice balls",
    teac: "cup of hot tea",
    card: "postcard",
    tower: "little tower",
    fan: "fan",
    squid: "grilled squid skewer",
    sjb: "portion of pan-fried buns",
    onig: "rice ball",
    oj: "bottle of orange juice",
    doc: "file",
    dump: "box of dumplings",
    letter: "letter",
    charm: "lucky charm",
  },
  plural = (i) => (/tanghulu$/.test(i) ? i : / of /.test(i) ? i.replace(/^(\w+)/, (e) => (/x$|ch$/.test(e) ? e + "es" : e + "s")) : i + "s"),
  tellGoods = (i) => (i.item ? `${["", /^[aeo]/.test(GOODS_EN[i.item]) ? "an" : "a", "two", "three"][i.n]} ${i.n > 1 ? plural(GOODS_EN[i.item]) : GOODS_EN[i.item]}` : "");

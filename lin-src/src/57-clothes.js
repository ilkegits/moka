var { T: Fw, put: vt } = table(),
  CLOTH_COST = { tee: 20, pants: 25 },
  COLOR_IDS = ["red", "yellow", "blue", "green", "black", "white"],
  SIZE_IDS = ["big", "mid", "small"];
vt("tee", "恤 体恤 短袖 上衣 恤衫 T恤");
vt("pants", "裤子 长裤 牛仔裤 裤");
vt("red", "红色 红的 红色的");
vt("yellow", "黄色 黄的 黄色的");
vt("blue", "蓝色 蓝的 蓝色的");
vt("green", "绿色 绿的 绿色的");
vt("black", "黑色 黑的 黑色的");
vt("white", "白色 白的 白色的");
for (let [i, e] of [
  ["red", "红"],
  ["yellow", "黄"],
  ["blue", "蓝"],
  ["green", "绿"],
  ["black", "黑"],
  ["white", "白"],
])
  vt(i, e, 1);
vt("big", "大号 大的 大码 大号的 大一点");
vt("mid", "中号 中的 中码 中号的");
vt("small", "小号 小的 小码 小号的 小一点");
vt("big", "大", 1);
vt("mid", "中", 1);
vt("small", "小", 1);
vt("none", "裙子 鞋 鞋子 帽子 外套 毛衣 衬衫 袜子 奶茶 包子 苹果 灰色 粉色 紫色 橙色 灰色的 粉色的 紫色的");
vt("clothes", "衣服");
vt("colors", "什么颜色 哪些颜色 有什么颜色 颜色");
vt("try", "试一试 试试 试一下 可以试吗 试穿 我可以试吗 能试吗");
vt("scan", "扫码 微信 支付宝 手机 刷码 扫一下 扫 我扫你 二维码 手机支付 微信支付 刷卡 扫码支付");
vt("cash", "现金 付现金 给你钱 给钱 给你");
vt("price", "多少钱 几块 几块钱 怎么卖 多少 价格 贵吗");
vt("menu", "有什么 有哪些 推荐 卖什么 有什么衣服 看看 我看看");
vt("again", "再说一遍 再说一次 听不懂 没听懂 什么意思 慢一点 不懂 不明白");
vt("again", "什么", 1);
vt("hi", "你好 您好 嗨 早上好");
vt("thanks", "谢谢 谢谢你 谢谢您");
vt("bye", "再见 算了 不买了 走了 不要了 拜拜 下次");
vt("yes", "要 好 好的 对 可以 行 是 是的 嗯 好啊", 1);
vt("no", "不 没有 不要", 1);
vt("x", "我要 我想要 我想买 我想 我 来 给我 请 请给我 买 穿 的 了 吧 啊 呢 和 还 一件 一条 件 条 你们 你 有 吗 就 一下 想要 要买 麻烦 这个 那个 这件 那件 一", 1);
var readClothes = reader(Fw, /^(pants|red|yellow|blue|green|black|white|big|mid|small|scan|cash)$/),
  freshClothes = (i) => ({ money: i, cloth: null, color: null, size: null, phase: "want", miss: 0 }),
  clothesCost = (i) => CLOTH_COST[i.cloth];
function tradeClothes(i, { acts: e }) {
  let t = { ...i },
    n = (...u) => ({ o: t, say: u.map((f) => "y_" + f) }),
    s = (u) => e.includes(u),
    a = (u) => e.filter((f) => u.includes(f)).pop(),
    r = () => (t.cloth ? (t.color ? (t.size ? "how" : "size") : "color") : "kind"),
    o = a(["tee", "pants"]),
    l = a(COLOR_IDS),
    h = a(SIZE_IDS),
    c = () => [`${t.cloth}_${t.color}_${t.size}`, "how"];
  if (s("bye")) return { ...n("bye"), end: "bye" };
  if ((o && (t.cloth = o), l && (t.color = l), h && (t.size = h), o || l || h))
    return (
      (t.miss = 0),
      r() !== "how"
        ? n(...(s("price") ? ["price"] : []), r())
        : CLOTH_COST[t.cloth] > t.money
          ? ((t.phase = "stuck"), n("poor", "price"))
          : s("scan") || s("cash")
            ? { ...n(c()[0], "here"), end: "paid" }
            : ((t.phase = "pay"), n(...c()))
    );
  if (s("none")) return ((t.miss = 0), n("none", t.cloth ? "colors" : "list"));
  if (s("colors")) return ((t.miss = 0), n("colors"));
  if (s("try")) return ((t.miss = 0), n("try", r()));
  if (s("price")) return n("price", ...(t.phase === "pay" ? ["how"] : []));
  if (s("menu") || s("clothes")) return ((t.miss = 0), n("list", "colors"));
  if (t.phase === "pay") {
    if (s("scan") || s("cash")) return { ...n("here"), end: "paid" };
    if (s("no")) return { ...n("bye"), end: "bye" };
    if (s("yes") || s("thanks")) return n("how");
  }
  return (t.phase === "stuck" && (s("no") || s("thanks"))) || (t.phase === "want" && !t.cloth && s("no"))
    ? { ...n("bye"), end: "bye" }
    : s("hi")
      ? n("hi", r() === "kind" ? "ask" : r())
      : s("again") || s("yes") || s("thanks") || s("no")
        ? n(r())
        : (t.miss++, n(...(t.miss % 2 ? ["huh"] : [r()])));
}
var tellClothes = (i) =>
  [{ big: "large", mid: "medium", small: "small" }[i.size], i.color, { tee: "T-shirt", pants: "trousers" }[i.cloth] || (i.color || i.size ? "clothes" : "")]
    .filter(Boolean)
    .join(" ");

var { T: kw, put: gn } = table();
gn("green", "绿茶 绿的 喝绿茶");
gn("black", "红茶 红的 喝红茶");
gn("green", "绿", 1);
gn("black", "红", 1);
gn("water", "水 热水 开水 白开水 不喝茶");
gn("good", "好喝 很好喝 真好喝 太好喝了 非常好喝 好喝极了 不错 很香 好香 喜欢 很喜欢");
gn("bad", "不好喝 不太好喝 太苦 很苦 有点苦 苦 不喜欢 不甜");
gn("alone", "一个人 自己住 我自己 一个人住");
gn("family", "不是一个人 不是 家人 和家人 爸爸 妈妈 爸爸妈妈 父母 朋友 室友 女朋友 男朋友 老婆 老公 妻子 丈夫 孩子 哥哥 姐姐 弟弟 妹妹 我们");
gn("hot", "很烫 烫 太烫了 热");
gn("me", "是我 我是 我叫 邻居 我是邻居 林 小林");
gn("hi", "你好 您好 奶奶 奶奶好 早上好 嗨");
gn("thanks", "谢谢 谢谢你 谢谢您 谢谢奶奶");
gn("bye", "再见 算了 走了 拜拜 不喝了 我走了 不喝");
gn("again", "再说一遍 再说一次 听不懂 没听懂 什么意思 慢一点 不懂 不明白 什么");
gn("yes", "是 是的 对 好 好的 要 可以 行 嗯 好啊");
gn("no", "不 没有 不要");
gn("x", "我 你 的 了 吧 啊 想 喝 要 茶 请 给 一杯 杯 和 跟 住 很 吗 想要", 1);
var rd = reader(kw, /^(green|black|good|bad|alone|family|hi|thanks|water)$/),
  bm = (i, e) => {
    let t = (n) => e.includes(n);
    if (t("again")) return { s: i, say: { which: ["l_which"], taste: ["l_taste"], alone: ["l_alone"] }[i] };
    if (i === "which") {
      if (t("bye")) return { s: "bye", say: ["l_bye"] };
      let n = t("green") ? "green" : t("black") ? "black" : t("water") || t("no") ? "water" : "";
      return n ? { s: "taste", tea: n, say: ["l_" + n, "l_hot"], then: ["l_taste"] } : { s: i, say: ["l_which"] };
    }
    return i === "taste"
      ? t("bad")
        ? { s: "alone", say: ["l_sugar"], then: ["l_alone"] }
        : t("good") || t("yes") || t("thanks")
          ? { s: "alone", say: ["l_glad"], then: ["l_alone"] }
          : t("no")
            ? { s: "alone", say: ["l_sugar"], then: ["l_alone"] }
            : { s: i, say: ["l_taste"] }
      : t("family") || t("no")
        ? { s: "end", say: ["l_fam"] }
        : t("alone") || t("yes")
          ? { s: "end", say: ["l_same"] }
          : { s: i, say: ["l_alone"] };
  };

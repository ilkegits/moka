// How everybody understands you, and what they answer: who they are, where they are, what they sell,
// and what you are carrying. The missions and the shops ask here whenever you say something they don't expect.
var NPC = {
    lost: { n: "Traveller", k: "man" },
    uncle: { n: "Uncle", k: "grandpa" },
    girl: { n: "Xiaoyu", k: "girl" },
    monk: { n: "Master", k: "grandpa" },
    kai: { n: "Kai", k: "boy" },
    nana: { n: "Grandma", k: "granny" },
    qing: { n: "Qingqing", k: "girl" },
    zhou: { n: "Grandpa Zhou", k: "grandpa" },
    chen: { n: "Mr Chen", k: "grandpa" },
    mei: { n: "Meimei", k: "girl" },
    abbot: { n: "Old Master", k: "grandpa" },
    tower: { n: "Guide", k: "woman", c: "guide" },
    ticket: { n: "Ticket lady", k: "girl", c: "ferry" },
    photo: { n: "Tourist", k: "girl" },
    wish: { n: "Young monk", k: "boy" },
    li: { n: "Granny Li", k: "granny", c: "nana" },
    tea: { n: "Clerk", k: "girl", only: "tea_only", sells: "milktea bubbletea fruittea matcha coffee hottea" },
    bun: { n: "Baker", k: "man", only: "b_only", sells: "meatbun veggiebun bun teaegg soymilk" },
    fruit: { n: "Fruit seller", k: "woman", only: "f_only", sells: "apple banana orange melon fruit" },
    tang: { n: "Tanghulu man", k: "man", only: "h_only", sells: "tanghulu strawberry grape" },
    super: { n: "Cashier", k: "girl", only: "s_only", sells: "water milk egg instant chips" },
    cloth: { n: "Shop assistant", k: "woman", only: "y_only", sells: "tee pants clothes" },
    cafe: { n: "Barista", k: "boy", only: "a_only", sells: "coffee bread cake" },
    bake: { n: "Pastry chef", k: "woman", only: "bk_only", sells: "croissant tart pine bigcake cake" },
    flower: { n: "Florist", k: "girl", only: "fl_only", sells: "rose sunflower tulip flower" },
    paper: { n: "Bookseller", k: "granny", only: "pa_only", sells: "notebook pen book map" },
    xlb: { n: "Dumpling chef", k: "man", only: "xl_only", sells: "xlb tangyuan hottea" },
    snack: { n: "Snack seller", c: "xlb", k: "man", only: "xl_only", sells: "xlb tangyuan hottea" },
    squid: { n: "Squid seller", k: "man", only: "sq_only", sells: "squid panbun hottea" },
    gift: { n: "Gift seller", k: "woman", only: "gi_only", sells: "postcard minitower fan gift" },
    boss: { n: "Manager", k: "man" },
    lan: { n: "Xiaolan", k: "girl" },
    rail: { n: "Station lady", k: "woman" },
    dali: { n: "Dali", k: "boy" },
    huo: { n: "Waitress", k: "girl" },
    cv: { n: "Shop boy", k: "boy", only: "cv_only", sells: "coffee onigiri juice" },
    passer: { n: "Passer-by", k: "man" },
  },
  rowsOf = (t) => t.split("\n").filter((l) => l && l[0] !== "#").map((l) => l.split("|")),
  NOUNS = Object.fromEntries(rowsOf(DATA.nouns).map(([k, z, e, m, shop]) => [k, { k, z, e: e.split(";"), m, shop }])),
  { T: Tk, put: tk } = table();
for (let k in NOUNS) tk("n_" + k, NOUNS[k].z, NOUNS[k].z.length < 2 ? 1 : 0);
for (let [k, z] of Object.entries({
  coat: "外衣 羽绒服 棉衣 大衣外套", shirt: "衬衣", dress: "连衣裙 短裙", shoes: "鞋 运动鞋 球鞋", hat: "帽", tee: "体恤 短袖 恤衫", pants: "牛仔裤 长裤", bag: "书包 背包 袋子 包包",
  umbrella: "伞", phone: "电话", notebook: "笔记本 练习本 本", pen: "铅笔 钢笔 圆珠笔", book: "书本 小说", bubbletea: "波霸奶茶", milktea: "珍奶", hottea: "热茶 绿茶 红茶", water: "矿泉水 瓶装水",
  milk: "鲜奶", cola: "可口可乐 雪碧", juice: "橙汁 苹果汁", wine: "葡萄酒", meatbun: "肉包", veggiebun: "菜包", orange: "橙子 桔子", instant: "泡面", cake: "蛋糕", bigcake: "生日蛋糕", rose: "玫瑰花 红玫瑰",
  sunflower: "太阳花", tulip: "郁金香花", flower: "鲜花 花儿", xlb: "小笼 小笼汤包", dumplings: "水饺", noodles: "面 牛肉面 拉面", rice: "饭", icecream: "冰激凌 雪糕", candy: "糖果", bike: "单车 共享单车", taxi: "的士",
  dog: "小狗 狗狗", cat: "小猫 猫咪", toilet: "厕所 卫生间", photo: "相片 图片", minitower: "塔 小铁塔", gift: "纪念品", glasses: "太阳镜 墨镜", pastry: "甜点 零食", teaegg: "茶蛋", tart: "葡式蛋挞",
})) z.split(" ").forEach((w) => tk("n_" + k, w, w.length < 2 ? 1 : 0));
for (let [k, z] of Object.entries({
  p_tea: "奶茶店 茶店", p_bun: "包子铺 包子店", p_fruit: "水果店 水果摊", p_cloth: "衣服店 服装店", p_super: "超市", p_cafe: "咖啡店 咖啡馆 咖啡厅", p_bake: "面包房 面包店 蛋糕店", p_flower: "花店", p_paper: "书店 文具店 文具书店",
  p_yu: "豫园 花园", p_bund: "外滩", p_jingan: "静安寺", p_nanjing: "南京路 南京东路", p_people: "人民广场 人民公园", p_huaihai: "淮海路 淮海中路", p_wukang: "武康大楼", p_lujiazui: "陆家嘴 世纪大道", p_pier: "码头 轮渡 船", p_pearl: "东方明珠 明珠塔 浦东", p_temple: "寺庙 庙", p_palace: "故宫", p_wc: "洗手间 厕所 卫生间", p_anfu: "安福路", p_park: "公园", p_station: "火车站 车站", p_hot: "火锅店 火锅餐厅", p_office: "公司 办公室 上海中心", p_bridge: "大桥 桥", p_cv: "便利店",
  name: "你叫什么名字 你叫什么 您贵姓 你是谁 您叫什么 你的名字 什么名字 怎么称呼 你贵姓",
  me: "我叫 我是 我的名字 我姓",
  where: "在哪里 在哪儿 哪里 哪儿 怎么走 怎么去 哪里有 哪儿有 在哪",
  have: "你们有 有没有 你有 有吗 卖吗 你们卖 你卖 哪里卖",
  want: "我想买 我要买 我要 我想要 我想喝 我想吃 给我 请给我 我需要 买",
  ma: "吗",
  how: "你好吗 你怎么样 最近怎么样 您好吗 你身体好吗 过得好吗",
  fine: "我很好 很好 还不错 不错 还可以 挺好的 我也很好",
  doing: "你在做什么 你在干什么 你做什么 你在干嘛 你干什么 在做什么",
  like: "你喜欢什么 你喜欢吃什么 你喜欢喝什么 你最喜欢什么 你的爱好 喜欢什么 爱好 你喜欢做什么",
  youlike: "你喜欢 你爱",
  ilike: "我喜欢 我爱 我很喜欢 我也喜欢 我最喜欢",
  nolike: "我不喜欢 不喜欢",
  tell: "告诉我 说说 说说这里 介绍一下 这里有什么 讲讲 有什么好玩的 介绍",
  meet: "认识你很高兴 很高兴认识你 高兴认识你",
  thanks: "谢谢 谢谢你 多谢 谢谢您 非常感谢",
  bye: "再见 拜拜 走了 我走了 我要走了 下次见 明天见 回头见",
  hi: "你好 您好 嗨 早上好 下午好 晚上好 大家好",
  weather: "天气很好 天气 今天天气",
  cold: "很冷 好冷 太冷了 冷",
  hot: "很热 好热 太热了",
  tired: "我累了 很累 累 好累 我很累 困",
  hungry: "我饿了 饿 很饿 好饿 我很饿",
  thirsty: "我渴了 渴 很渴 口渴",
  lost: "我迷路了 迷路",
  time: "几点 几点了 现在几点 什么时间 时间",
  age: "你多大 多大了 几岁 你几岁 多大年纪 您多大",
  nocn: "我的中文不好 我不会说中文 不会中文 我在学中文 学中文 我会说一点中文 我会说中文 中文",
  live: "你住在哪里 你住哪儿 你住哪里 住在哪里",
  from: "德国人 美国人 英国人 土耳其人 法国人 意大利人 荷兰人 西班牙人 加拿大人 澳大利亚人 印度人 瑞士人 奥地利人 日本人 韩国人 中国人 外国人 游客 学生 我是学生 我是游客 第一次来",
  youfrom: "你是哪里人 哪里人 你从哪里来 你是哪国人",
  nice: "很漂亮 漂亮 真漂亮 好看 很好看 真好看 可爱 很可爱 好可爱 真可爱 聪明 很聪明",
  yum: "好吃 很好吃 好喝 很好喝 真好吃 真好喝",
  sorry: "对不起 不好意思 抱歉",
  fun: "很有意思 有意思 真的吗 真的 为什么 太好了",
  help: "你能帮我吗 帮帮我 帮我 请帮我",
  again: "再说一遍 再说一次 听不懂 没听懂 慢一点 不懂 不明白 说慢一点 什么意思",
  yes: "是的 对 好的 可以 当然 没问题 喜欢 有 会 想 去过 坐过",
  no: "不是 没有 不会 不 不想 没去过 没坐过 不对",
  x: "一包 两包 三包 几包 一个 两个 三个 请问 我 你 他 她 它 的 了 吧 啊 呢 和 也 很 真 太 是 在 这 那 这里 那里 要 想 去 有点 一点 一下 现在 今天 明天 都 给 花了 花钱 花茶 包起来 天 书包店",
})) z.split(" ").forEach((w) => tk(k, w, w.length < 2 ? 1 : 0));
var readChat = reader(Tk, /^$/),
  understand = (heard) => {
    let r = readChat([].concat(heard).slice(0, 2)),
      acts = r.acts;
    return {
      text: r.text,
      acts,
      has: (...a) => a.some((x) => acts.includes(x)),
      noun: (acts.find((a) => a.startsWith("n_")) || "").slice(2),
      place: acts.find((a) => a.startsWith("p_")) || "",
    };
  },
  charm = (who, k) => {
    let id = `C_${NPC[who].c || (NPC[who].only ? { super: "super", cloth: "cloth", xlb: "xlb", bake: "bake", cv: "cv" }[who] || who : who)}_${k}`;
    return id in LINES ? id : { name: "G_myname", do: NPC[who].only || "G_walk", like: "G_likes", tell: charm.like(who), ask: "G_ask" }[k];
  },
  // what somebody says back. "strict": only when it is clearly not about the thing they are talking about.
  answer = (who, heard, strict) => {
    let t = understand(heard),
      me = NPC[who] || NPC.passer,
      { noun, place } = t,
      sells = me.sells ? me.sells.split(" ") : [];
    if (t.has("again") && !strict) return ["G_ok"];
    if (t.has("live")) return ["G_here"];
    if (t.has("where", "p_") || (place && !noun && !strict)) {
      if (place) return ["G_at_" + place.slice(2)];
      if (noun === "toilet") return ["G_at_wc"];
      if (noun === "bike") return ["G_at_bike"];
      if (noun && !sells.includes(noun)) return NOUNS[noun].shop ? ["G_go_" + NOUNS[noun].shop] : ["G_nowhere"];
      if (t.has("lost")) return ["G_at_anfu"];
      if (!noun && !strict) return ["G_dunno"];
    }
    if (t.has("youfrom")) return ["G_here"];
    if (noun && !sells.includes(noun) && (t.has("want", "have") || (me.sells && !t.has("ilike", "nolike", "youlike", "nice")))) {
      if (me.sells && (noun === "phone" || (who === "tea" && noun === "candy"))) return null; // paying by phone, sugar
      if (noun === "toilet") return ["G_at_wc"];
      let shop = NOUNS[noun].shop;
      return me.sells ? ["N_" + noun, shop ? "G_go_" + shop : me.only] : ["G_nosell", shop ? "G_go_" + shop : "G_nowhere"];
    }
    if (t.has("name")) return [who === "girl" && /它|狗/.test(t.text) ? "g_name" : charm(who, "name")];
    if (t.has("doing")) return [charm(who, "do")];
    if (t.has("like")) return [charm(who, "like")];
    if (t.has("tell")) return [charm(who, "tell")];
    if (t.has("youlike")) return ["G_metoo"];
    if (t.has("nocn")) return ["G_cn"];
    if (t.has("age")) return ["G_age"];
    if (t.has("time")) return ["G_time"];
    if (t.has("how")) return ["G_fine"];
    if (t.has("meet")) return ["G_meet"];
    if (t.has("from")) return ["G_fun"];
    if (t.has("tired")) return ["G_rest"];
    if (t.has("hungry")) return [me.sells ? me.only : "G_eat"];
    if (t.has("thirsty")) return ["G_water"];
    if (t.has("lost")) return ["G_at_anfu"];
    if (t.has("weather")) return ["G_weather"];
    if (strict) return null;
    if (t.has("cold")) return ["G_cold"];
    if (t.has("me")) return ["G_meet"];
    if (t.has("ilike")) return ["G_metoo"];
    if (t.has("nolike")) return ["G_noprob"];
    if (t.has("help")) return ["G_ok"];
    if (t.has("nice", "yum")) return ["G_haha"];
    if (t.has("fine")) return ["G_good"];
    if (t.has("sorry")) return ["G_noprob"];
    if (t.has("thanks")) return ["G_welcome"];
    if (t.has("hi")) return ["G_hi"];
    if (t.has("fun")) return ["G_haha"];
    return null;
  },
  // something about you that they notice
  notice = (who) => {
    let last = Q.bag[Q.bag.length - 1],
      i = last && (last.item || last.drink || "");
    S.seen ||= {};
    let k = !last ? (Q.wear.tee ? "tee" : hasPup() ? "pup" : "") : last.cloth ? "" : last.drink ? "drink" : /rose|sunf|tulip/.test(i) ? "flower" : i === "bigcake" ? "cake" : /letter|charm|gift|fan|tower|card|map_|note|book_|pen/.test(i) ? "carry" : "food";
    if (!k || S.seen[who + k]) return null;
    S.seen[who + k] = 1;
    return "G_" + k;
  };
NPC.knock = NPC.li;
charm.like = (who) => {
  let id = `C_${NPC[who].c || who}_like`;
  return id in LINES ? id : "G_tell";
};
// a free talk with anybody: no mission, no end, just talking
async function chat(i, e) {
  let who = e.id,
    met = (S.met ||= {}),
    asked = 0,
    turns = 0;
  note(who === "passer" ? "A talk on the street" : "Talk to " + NPC[who].n, "Ask anything you like");
  menu(TILES.chat, "Words");
  let say = S.call ? ["P_wei2"] : [met[who] ? "G_hi2" : "G_hi", notice(who)].filter(Boolean);
  met[who] = 1;
  if (e.id === "passer") met[who] = 0;
  for (;;) {
    let heard = await listen(i, speak(say));
    if (!i()) return;
    turns++;
    let t = understand(heard);
    if (t.has("bye") || (t.has("thanks") && turns > 2)) {
      (el("#talk").hidden = !0), await speak([t.has("bye") ? "G_bye" : "G_bye2"]);
      return i() && leave();
    }
    if (t.has("name")) did("name");
    did("chat");
    if (t.has("again")) {
      say = [say[say.length - 1]];
      continue;
    }
    let back = answer(who, heard);
    if (!back) back = asked === 1 ? [t.has("no", "nolike") ? "G_noprob" : t.has("yes", "ilike") ? "G_nice" : "G_fun"] : t.has("yes") ? ["G_good"] : t.has("no") ? ["G_noprob"] : ["G_huh"];
    asked = asked === 1 ? 2 : asked;
    if (!asked && turns > 1 && back[0] !== "G_huh" && !back[0].includes("_name")) (asked = 1), back.push(charm(who, "ask"));
    say = back;
  }
}

// ---- "In English": you say in English what you want to say, the game teaches you the Chinese
var PHRASES = rowsOf(DATA.phrases).map(([z, e], n) => ({ id: "V_" + n, z, en: e.split("/") })),
  PLACE_EN = {
    p_tea: "tea shop|bubble tea shop|milk tea shop", p_bun: "bun shop|bun stall", p_fruit: "fruit stall|fruit shop|fruit stand|fruit seller", p_cloth: "clothes shop|clothing store|clothes store|clothing shop", p_super: "supermarket|shop|store|grocery store",
    p_cafe: "cafe|coffee shop|coffee house", p_bake: "bakery|bread shop|pastry shop", p_flower: "flower shop|florist|flower store", p_paper: "bookshop|book shop|bookstore|book store|stationery shop|stationery store", p_yu: "yu garden|yuyuan garden|yuyuan|garden",
    p_bund: "bund|river|waterfront", p_jingan: "jingan temple|jing an temple", p_nanjing: "nanjing road|nanjing street|shopping street", p_people: "people s square|people's square|peoples square|people square|people s park|people's park|peoples park", p_huaihai: "huaihai road|huai hai road|huaihai", p_wukang: "wukang mansion|wukang building|wukang", p_lujiazui: "lujiazui|lu jia zui|skyscrapers|century avenue", p_pier: "pier|ferry|boat|harbour|harbor|dock", p_pearl: "oriental pearl|oriental pearl tower|pearl tower|tower|tv tower", p_temple: "temple", p_palace: "palace|forbidden city",
    p_wc: "toilet|bathroom|restroom|washroom|wc", p_anfu: "anfu road|anfu", p_park: "park", p_station: "railway station|train station|station|central station", p_hot: "hot pot restaurant|hotpot restaurant|hot pot place", p_office: "office|skyscraper|shanghai tower", p_bridge: "bridge", p_cv: "convenience store|corner shop",
  },
  COUNTRY = { c_de: "german|germany", c_tr: "turkish|turkey", c_us: "american|america|the us|the usa|the united states", c_uk: "british|english|england|the uk|britain", c_cn: "chinese|china", c_fr: "french|france", c_es: "spanish|spain", c_it: "italian|italy", c_nl: "dutch|the netherlands|holland", c_ca: "canadian|canada", c_au: "australian|australia", c_in: "indian|india", c_ch: "swiss|switzerland", c_at: "austrian|austria" },
  english = (s) =>
    (" " + s.toLowerCase().replace(/[’`´]/g, "'") + " ")
      .replace(/\bi'm\b/g, "i am").replace(/\b(can|do|does|did|is|are|was|have|has|would|could|should)n't\b/g, "$1 not").replace(/\bcannot\b/g, "can not").replace(/\bwon't\b/g, "will not")
      .replace(/\b(\w+)'re\b/g, "$1 are").replace(/\b(what|where|how|who|it|that|he|she|there|here)'s\b/g, "$1 is").replace(/'ll\b/g, " will").replace(/\bi'd\b/g, "i would").replace(/'ve\b/g, " have").replace(/'/g, "")
      .replace(/t-shirt/g, "t shirt").replace(/[^a-z0-9 ]/g, " ").replace(/\b(wanna)\b/g, "want to").replace(/\bgonna\b/g, "going to").replace(/\s+/g, " ").trim(),
  tidy = (s) => s.replace(/^(excuse me|um|uh|well|so|oh|and|then|please) /g, "").replace(/ (please|now|today|thanks|thank you|then|too|here|as well)$/g, "").trim(),
  part = (k) => ({ id: "w_p_" + k, z: LINES["w_p_" + k].zh[0] }),
  findName = (list, s) => {
    let w = " " + s + " ";
    for (let [k, names] of list) if (names.some((n) => w.includes(" " + n + " ") || w.includes(" " + n + "s ") || w.includes(" " + n + "es "))) return k;
    return "";
  },
  NOUN_EN = Object.values(NOUNS)
    .flatMap((n) => n.e.map((e) => [n.k, [english(e)]]))
    .sort((a, b) => b[1][0].length - a[1][0].length),
  PLACES_EN = Object.entries(PLACE_EN)
    .flatMap(([k, v]) => v.split("|").map((e) => [k, [e]]))
    .sort((a, b) => b[1][0].length - a[1][0].length),
  overlap = (a, b) => {
    let A = a.split(" "),
      B = b.split(" "),
      n = A.filter((x) => B.includes(x)).length;
    return (2 * n) / (A.length + B.length);
  },
  // pinyin for a sentence that nobody recorded: the longest words of the dictionary first
  spell = (z) => {
    let out = [],
      find = (w) => (DICT.byZ ||= Object.fromEntries(DICT.map((d) => [d.z, d.p])))[w];
    for (let i = 0; i < z.length; ) {
      let n = 4;
      while (n > 1 && !find(z.slice(i, i + n))) n--;
      let w = z.slice(i, i + n),
        p = find(w) || (/[一-鿿]/.test(w) ? soundsOf(w)[0] : "");
      (p || !out.length ? out.push([w, p, 0]) : (out[out.length - 1][0] += w), (i += n));
      find(w) && !GLOSS[w] && (GLOSS[w] = DICT.find((d) => d.z === w).e.split(";")[0]);
    }
    return out;
  },
  // a long sentence of which only a part is known: true when too much of it would get lost
  loose = (text) => {
    let s = tidy(tidy(english(text))),
      n = s.split(" ").length;
    return n > 8 && !PHRASES.some((p) => p.en.some((e) => overlap(e, s) > 0.74)) && / (because|when|if|but|so|that|since|while|after|before|for my|with my|and i) /.test(` ${s} `);
  },
  toChinese = (text) => {
    let raw = english(text),
      s = tidy(tidy(raw)),
      hello = /^(hello|hi|hey) (?=\w)/.exec(s);
    if (hello) {
      let rest = toChinese(s.slice(hello[0].length));
      if (rest) return rest;
    }
    if (!s) s = raw;
    let exact = PHRASES.find((p) => p.en.includes(s) || p.en.includes(raw));
    if (exact) return whole(exact);
    let name = /^(?:my name is|call me|i am called) ([a-z]+)$/.exec(s) || /^i am ([a-z]+)$/.exec(s);
    let from = /^(?:i am|i come|yes i am)(?: from)? (.+)$/.exec(s);
    if (from) {
      let c = Object.entries(COUNTRY).find(([, v]) => v.split("|").includes(from[1]));
      if (c) return join(["iam", c[0]]);
    }
    if (name && !/^(a|in|not|very|happy|sad|fine|good|here|sorry|lost)$/.test(name[1])) {
      let n = cap(name[1]);
      return { parts: [part("mename").z, [n + "。", n, 0]], say: ["w_p_mename"], z: "我叫" + n, name: n };
    }
    let place = findName(PLACES_EN, s),
      noun = findName(NOUN_EN, s),
      num = / (three|3) /.test(` ${s} `) ? 3 : / (two|2|a couple of|a pair of) /.test(` ${s} `) ? 2 : 1,
      n = NOUNS[noun],
      has = (r) => r.test(s);
    if (place && has(/\b(where|which way)\b/)) return join([place, "where"]);
    if (place && has(/\b(how do i get|how can i get|how to get|how do i go|way to)\b/)) return join([place, "howgo"]);
    if (place && has(/\b(go to|get to|visit|see|to the)\b/)) return join(["goto", place]);
    if (n) {
      let q = ["w_q" + num + n.m, "w_n_" + noun];
      if (has(/\b(where|which shop)\b/)) return join(["whereget", "#w_n_" + noun], "？");
      if (has(/\b(how much|price|cost)\b/)) return join(["#w_n_" + noun, "howmuch"]);
      if (has(/\b(what is this|this is|here is|that is|these are|here are)\b/)) return join(["thisis", "#w_n_" + noun]);
      if (has(/\b(do not like|hate)\b/)) return join(["nolike", "#w_n_" + noun]);
      if (has(/\bdo you like\b/)) return join(["youlike", "#w_n_" + noun, "ma"]);
      if (has(/\bi (really |also )?(like|love)\b/)) return join(["like", "#w_n_" + noun]);
      if (has(/\b(do you have|do you sell|have you got|are there|is there|you have|you sell)\b/)) return join(["have", "#w_n_" + noun, "ma"]);
      if (has(/^i have\b/)) return join(["ihave", "#w_n_" + noun]);
      let more = [];
      if (/^(milktea|bubbletea|fruittea|matcha|coffee)$/.test(noun)) {
        let size = has(/\b(large|big)\b/) ? "bigc" : has(/\b(medium|regular|small)\b/) ? "midc" : "";
        has(/\b(no|without|zero) sugar\b|\bunsweetened\b|\bsugar free\b/) ? more.push("nosugar") : has(/\bhalf\b/) ? more.push("half") : has(/\bless sugar\b|\blittle sugar\b/) ? more.push("less") : has(/\b(full|normal|regular) sugar\b/) && more.push("full");
        has(/\b(no|without) ice\b/) ? more.push("noice") : has(/\bless ice\b|\blittle ice\b/) && more.push("lessice");
        has(/\b(pearls|boba|bubbles)\b/) && noun !== "bubbletea" && more.push("pearls");
        return join(["wantd", "#" + q[0], ...(size ? [size] : []), ...(has(/\bhot\b/) ? ["hot"] : []), "#" + q[1]], "。", more);
      }
      if (/^(tee|pants|clothes)$/.test(noun)) {
        let c = ["red", "yellow", "blue", "green", "black", "white"].find((x) => has(new RegExp("\\b" + x + "\\b"))),
          z = has(/\b(large|big)\b/) ? "bigs" : has(/\bmedium\b/) ? "mids" : has(/\bsmall\b/) ? "smalls" : "";
        return join(["want", "#" + q[0], ...(z ? [z] : []), ...(c ? [c] : []), "#" + q[1]]);
      }
      if (noun === "tanghulu") {
        let f = has(/strawberr/) ? "strawb" : has(/grape/) ? "grapet" : has(/hawthorn/) ? "hawt" : "";
        return join(["want", "#" + q[0], ...(f ? [f] : []), "#" + q[1]]);
      }
      if (has(/\b(want|would like|like to|need|buy|get|have|give me|take|looking for|order|some|a|an|one|two|three)\b/) || s.split(" ").length < 3) return join(["want", ...q.map((x) => "#" + x)]);
    }
    if (place && s.split(" ").length < 4) return join([place, "where"]);
    let best = PHRASES.map((p) => [Math.max(...p.en.map((e) => overlap(e, s))), p]).sort((a, b) => b[0] - a[0])[0];
    return best[0] > 0.74 ? whole(best[1]) : null;
  },
  whole = (p) => ({ parts: LINES[p.id].zh, say: [p.id], z: p.z }),
  join = (ids, end = "。", more = []) => {
    let list = ids.map((k) => (k[0] === "#" ? { id: k.slice(1), z: LINES[k.slice(1)].zh[0] } : part(k))),
      parts = list.map((p) => [...p.z]);
    /[？。！]$/.test(parts[parts.length - 1][0]) || (parts[parts.length - 1][0] += more.length ? "，" : end);
    more.forEach((k, n) => {
      let p = part(k);
      (list.push(p), parts.push([p.z[0] + (n < more.length - 1 ? "，" : end), p.z[1], 0]));
    });
    return { parts, say: list.map((p) => p.id), z: parts.map((p) => p[0]).join("") };
  },
  // the browser's own translator, where there is one, for everything else
  machine = async (text) => {
    try {
      if (!("Translator" in window)) return null;
      let o = { sourceLanguage: "en", targetLanguage: "zh" };
      if ((await Translator.availability(o)) === "unavailable") return null;
      machine.t ||= await Promise.race([Translator.create(o), wait(9000).then(() => null)]);
      let z = machine.t && (await machine.t.translate(text));
      return z && /[一-鿿]/.test(z) ? { parts: spell(z), say: null, z } : null;
    } catch {
      return null;
    }
  },
  sayParts = async (a) => {
    let id = ++Zl;
    if (a.say) {
      for (let k of a.say) if ((await speakOne(k, "Lin"), id !== Zl)) return;
      if (a.name) ((LINES.V_nm = { who: "Lin", zh: [[a.name, a.name, 0]], en: a.name }), await speakOne("V_nm", "Lin"));
      return;
    }
    LINES.V_own = { who: "Lin", zh: a.parts, en: "" };
    await speakOne("V_own", "Lin");
  },
  helper = {
    open(on) {
      let p = el("#eng");
      ((p.hidden = !on), el("#box").classList.toggle("small", !!on || !el("#menu").hidden));
      if (on) {
        (el("#menu").hidden || menuOpen(!1), el("#box").classList.add("small"));
        ((el("#ask2").value = ""), (el("#card").innerHTML = ""), helper.aim(null), (el("#hint2").textContent = "Write or say in English what you want to say."));
        (el("#speak2").hidden = !CAN_HEAR), CAN_HEAR || el("#ask2").focus();
      } else helper.aim(null);
      el("#engb").setAttribute("aria-expanded", !!on);
    },
    aim(a) {
      ((S.aim = a), (S.miss = 0));
      a ? sayLabel("Now say it", "Tap, then say it in Chinese") : S.mode === "talk" && sayLabel("Speak", "Tap to start");
    },
    async go() {
      let text = el("#ask2").value.trim();
      if (!text) return;
      el("#ask2").blur();
      let a = /[一-鿿]/.test(text) ? { parts: spell(text), say: null, z: text } : toChinese(text),
        part2 = a && loose(text);
      if (part2) ((el("#hint2").textContent = "One moment..."), (a = (await machine(text)) || a), (part2 = !!a.say));
      if (!a) ((el("#hint2").textContent = "One moment..."), (a = await machine(text)));
      if (el("#eng").hidden) return;
      if (!a) {
        let hits = [...new Set(english(text).split(" ").filter((w) => w.length > 2 && !/^(the|and|you|are|for|can|with|that|this|have|does|did|was|not|want|like|would)$/.test(w)).flatMap((w) => lookUp(w).slice(0, 1)))].slice(0, 4);
        ((el("#hint2").textContent = hits.length ? "I can't say all of that yet. These words help, or try a shorter sentence." : "I don't know that yet. Try a shorter sentence."),
          (el("#card").innerHTML = hits.map((h) => `<span class="hit">${ruby([[DICT[h].z, DICT[h].p, 0]])}<small>${DICT[h].e.split(";")[0]}</small></span>`).join("")),
          helper.aim(null));
        return;
      }
      did("english");
      ((el("#hint2").textContent = part2 ? "That is a long one. The main part of it is:" : `In Chinese, "${text}" is:`),
        (el("#card").innerHTML = `<p>${ruby(a.parts)}</p><div><button id="hearit">Listen again</button><button id="skipit" ${CAN_HEAR ? "hidden" : ""}>${CAN_HEAR ? "Go on without me" : "Say it"}</button></div>`),
        (el("#hearit").onclick = () => sayParts(a)),
        (el("#skipit").onclick = () => API.tell(a.z)),
        (el("#card").onclick = (e) => {
          let w = e.target.closest(".w");
          w && showMeaning(w);
        }),
        helper.aim(a));
      sayParts(a);
    },
    async hear() {
      let b = el("#speak2");
      if (b.classList.contains("live")) return stopMic();
      (hush(), wakeAudio(), stopMic(), b.classList.add("live"), (S.ears = 1), (el("#hint2").textContent = "Listening. Say it in English."));
      let r = await hear((t) => t && (el("#ask2").value = t), "en-US");
      (b.classList.remove("live"), (S.ears = 0));
      if (r.heard) ((el("#ask2").value = r.heard[0]), helper.go());
      else el("#hint2").textContent = r.why === "blocked" ? "The microphone is blocked. Write it instead." : r.why === "service" ? "Speech needs Chrome and internet. Write it instead." : "I didn't hear anything. Tap to try again, or write it.";
    },
    // what you said, compared with what you wanted to say
    check(heard) {
      let a = S.aim;
      if (!a) return heard;
      let best = Math.max(...heard.map((h) => alike(a.z, h)));
      if (best >= 0.62) return [a.z];
      S.miss++;
      (sayLabel("Say it again", `I heard: ${heard[0]}`), S.miss > 1 && (el("#skipit").hidden = !1), sayParts(a));
      return null;
    },
  };
TILES.chat = [
  ["Ask", "yname ydoing ylike tellme howru"],
  ["Places", "where p_p_station p_p_hot p_p_bund p_p_yu p_p_pearl p_p_temple p_p_cafe p_p_bake p_p_wc"],
  ["Say", "hi fine nicemeet likeit thanksw byew"],
];

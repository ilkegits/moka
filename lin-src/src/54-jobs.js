var { T: Lw, put: Ct } = table();
Ct("yes", "好 好的 好啊 可以 行 没问题 当然 当然可以 要 是 对 嗯 我帮你 可以啊 能 我可以 帮 好的没问题");
Ct("yes", "第一次 是第一次 是的 是学生 我是学生 好看 很好看 真好看");
Ct("no", "不是 不是第一次 不是学生 我不是学生 不好看 不太好看 来过");
Ct("count", "一二三 一二 二三 一 二 三");
Ct("health", "健康 身体健康 身体好");
Ct("money", "钱 发财 有钱 很多钱 赚钱 工作");
Ct("love", "爱情 爱 男朋友 女朋友 结婚 爱人");
Ct("joy", "快乐 开心 高兴 幸福 天天快乐");
Ct("peace", "平安 和平 安全");
Ct("bye", "再见 算了 走了 拜拜");
Ct("no", "不行 不可以 不好 不能 不要 没有时间 没时间 我很忙 不 对不起 不好意思");
Ct("hi", "你好 您好 大爷好 嗨 早上好");
Ct("again", "再说一遍 再说一次 听不懂 没听懂 什么意思 慢一点 不懂 不明白 什么");
Ct("dunno", "不知道 我不知道 不清楚");
Ct("can", "会 我会 会说 会一点 一点点 一点 会一点点 会说一点");
Ct("free", "不忙 我不忙 不太忙 我不太忙 不是很忙");
Ct("cannot", "不会 我不会 不会说");
Ct("ate", "吃了 我吃了 吃过了 吃饱了 已经吃了");
Ct("hungry", "没吃 还没吃 没有吃 还没有 没有 还没 我饿了 饿了 饿");
Ct("cute", "可爱 很可爱 真可爱 好可爱 很漂亮 喜欢 我也喜欢它 我喜欢");
Ct("cute", "漂亮 很漂亮 好漂亮 真漂亮 很喜欢 喜欢这里 我喜欢这里 我很喜欢");
Ct("dis", "不喜欢 我不喜欢 不太喜欢 不漂亮");
Ct("name", "叫什么 叫什么名字 它叫什么名字 名字");
Ct(
  "give",
  "给你 给您 给 拿着 你的 您的 这是你的 这是给你的 请 奶茶 包子 肉包子 苹果 抹茶 咖啡 面包 蛋糕 香蕉 糖葫芦 果茶 菜包子 水 鸡蛋 牛奶 方便面 衣服 裤子 恤 买了 买好了 来了",
);
Ct("thanks", "谢谢 不客气 不用谢 没关系");
Ct("front", "前面 在前面 前边 往前走 往前 一直走 直走 一直往前走 向前走");
Ct("right", "右边 右 右面 右转 往右 右手边");
Ct("left", "左边 左 左面 左转 往左 左手边");
Ct("back", "后面 后边 往回走 往后走");
Ct("there", "那边 那里 在那边 那儿 这边 这里 旁边");
Ct("x", "我 你 在 的 了 吧 啊 很 就 它 他 走 然后 奶茶店 包子铺 故宫 寺庙 许愿 外滩 船 安福路 想要 请 先 再 您 说 中文", 1);
var readTalk = reader(Lw, /^(can|cannot|ate|hungry|free|cute|dis|name|front|right|left|back|there|yes|health|love|joy|peace)$/),
  JOBS = {
    lost: {
      who: "Traveller",
      title: "Help the lost traveller",
      reward: 5,
      hello: "t_hi",
      small: { can: "t_good", cannot: "t_but", any: "t_good" },
      ask: "t_help",
      give: 0,
      thanks: "t_thanks",
      no: "t_no",
      offer: "Show the traveller the way",
      tiles: { small: "hi can little cannot", ask: "okw noprob cant", where: "front right left backw straight dunno" },
      rounds: [
        { wish: "t_tea", ok: ["front", "right", "there"], todo: "Tell the traveller where the tea shop is" },
        { wish: "t_palace", ok: ["front", "there"], todo: "Tell the traveller where the palace is" },
        { wish: "t_temple", ok: ["left", "there"], todo: "Tell the traveller where the temple is" },
      ],
      wrong: { left: "t_left", right: "t_right", back: "t_back" },
      test: "front right left straight where lostw",
    },
    driver: {
      who: "Taxi driver",
      title: "Lunch for the taxi driver",
      reward: 10,
      give: 20,
      hello: "d_hi",
      small: { free: "d_free", any: "d_busy" },
      ask: "d_help",
      no: "d_no",
      back: "d_back",
      thanks: "d_thanks",
      tiles: { small: "busyw notbusy hi", ask: "okw noprob cant", give: "givey yours meat cafe water" },
      rounds: [
        { offer: "Buy the driver his lunch", wish: "d_w0", todo: "Buy two meat buns", bring: "Bring the buns to the taxi driver", want: { item: "meat", n: 2 }, shop: "bun", test: "meat two" },
        { offer: "Buy the driver a coffee", wish: "d_w1", todo: "Buy one cup of coffee", bring: "Bring the coffee to the taxi driver", want: { item: "latte", n: 1 }, shop: "cafe", test: "cafe one" },
        { offer: "Buy the driver some water", wish: "d_w2", todo: "Buy two bottles of water", bring: "Bring the water to the taxi driver", want: { item: "water", n: 2 }, shop: "super", test: "water twob" },
      ],
      test: "taxiw busyw givey",
    },
    uncle: {
      who: "Uncle",
      title: "A drink for the uncle",
      reward: 10,
      give: 20,
      hello: "u_hi",
      small: { ate: "u_ate", hungry: "u_hungry", any: "u_ate" },
      ask: "u_help",
      no: "u_no",
      back: "u_back",
      thanks: "u_thanks",
      tiles: { small: "hi ate notate", ask: "okw noprob cant", give: "givey yours milk apple matcha" },
      rounds: [
        {
          offer: "Buy the uncle a drink",
          wish: "u_w0",
          todo: "Buy a hot milk tea without sugar",
          bring: "Bring the tea to the uncle",
          want: { drink: "milk", sugar: "nosugar", ice: "hot" },
          shop: "tea",
          test: "hotmilk nosugar1",
        },
        {
          offer: "Buy the uncle some fruit",
          wish: "u_w1",
          todo: "Buy three apples",
          bring: "Bring the apples to the uncle",
          want: { item: "apple", n: 3 },
          shop: "fruit",
          test: "apple three",
        },
        {
          offer: "Buy the uncle a drink",
          wish: "u_w2",
          todo: "Buy a matcha with half sugar and less ice",
          bring: "Bring the matcha to the uncle",
          want: { drink: "matcha", sugar: "half", ice: "lessice" },
          shop: "tea",
          test: "matcha half lessice",
        },
      ],
      test: "howmuch cash helpw givey",
    },
    girl: {
      who: "Xiaoyu",
      title: "Food for a hungry dog",
      reward: 10,
      give: 10,
      hello: "g_hi",
      small: { cute: "g_cute", name: "g_name", any: "g_name" },
      ask: "g_help",
      no: "g_no",
      back: "g_back",
      thanks: "g_thanks",
      tiles: { small: "cute whatname hi", ask: "okw noprob cant", give: "givey yours meat berry" },
      rounds: [
        { offer: "Buy food for the dog", wish: "g_w0", todo: "Buy two meat buns", bring: "Bring the buns to Xiaoyu", want: { item: "meat", n: 2 }, shop: "bun", test: "meat two" },
        {
          offer: "Buy Xiaoyu a snack",
          wish: "g_w1",
          todo: "Buy one strawberry tanghulu",
          bring: "Bring the tanghulu to Xiaoyu",
          want: { item: "berry", n: 1 },
          shop: "tang",
          test: "berry onestick",
        },
        {
          offer: "Buy food for the dog",
          wish: "g_w2",
          todo: "Buy three meat buns",
          bring: "Bring the buns to Xiaoyu",
          want: { item: "meat", n: 3 },
          shop: "bun",
          test: "meat three",
        },
      ],
      test: "dog hungryw cute whatname",
    },
    monk: {
      who: "Master",
      title: "Lunch for the monks",
      reward: 10,
      hello: "m_hi",
      small: { no: "m_again", yes: "m_first", any: "m_first" },
      ask: "m_help",
      no: "m_no",
      back: "m_back",
      thanks: "m_thanks",
      tiles: { small: "firstt notw hi", ask: "okw noprob cant", give: "givey yours veg water apple" },
      rounds: [
        {
          offer: "Buy lunch for the monks",
          give: 10,
          wish: "m_w0",
          todo: "Buy three veggie buns",
          bring: "Bring the buns to the temple",
          want: { item: "veg", n: 3 },
          shop: "bun",
          test: "veg three nomeat",
        },
        {
          offer: "Buy water for the monks",
          give: 10,
          wish: "m_w1",
          todo: "Buy two bottles of water",
          bring: "Bring the water to the temple",
          want: { item: "water", n: 2 },
          shop: "super",
          test: "water twob",
        },
        {
          offer: "Buy fruit for the monks",
          give: 20,
          wish: "m_w2",
          todo: "Buy three apples",
          bring: "Bring the apples to the temple",
          want: { item: "apple", n: 3 },
          shop: "fruit",
          test: "apple three",
        },
      ],
      test: "temple givey helpw",
    },
    kai: {
      who: "Kai",
      title: "Clothes for Kai's date",
      reward: 10,
      hello: "k_hi",
      small: { no: "k_nah", yes: "k_yes", any: "k_nah" },
      ask: "k_help",
      no: "k_no",
      back: "k_back",
      thanks: "k_thanks",
      tiles: { small: "niceyes niceno hi", ask: "okw noprob cant", give: "giveyou bought teew" },
      rounds: [
        {
          offer: "Buy Kai a T-shirt",
          give: 20,
          wish: "k_w0",
          todo: "Buy a large blue T-shirt",
          bring: "Give the T-shirt to Kai",
          want: { cloth: "tee", color: "blue", size: "big" },
          shop: "cloth",
          test: "teew bluew bigw",
        },
        {
          offer: "Buy Kai trousers",
          give: 25,
          wish: "k_w1",
          todo: "Buy medium black trousers",
          bring: "Give the trousers to Kai",
          want: { cloth: "pants", color: "black", size: "mid" },
          shop: "cloth",
          test: "pantsw blackw midw",
        },
        {
          offer: "Buy a T-shirt for Kai's girlfriend",
          give: 20,
          wish: "k_w2",
          todo: "Buy a small red T-shirt",
          bring: "Give the T-shirt to Kai",
          want: { cloth: "tee", color: "red", size: "small" },
          shop: "cloth",
          test: "teew redw smallw",
        },
      ],
      test: "niceyes giveyou",
    },
    nana: {
      who: "Grandma",
      title: "Shopping for Grandma",
      reward: 10,
      hello: "n_hi",
      small: { no: "n_work", yes: "n_stu", any: "n_stu" },
      ask: "n_help",
      no: "n_no",
      back: "n_back",
      thanks: "n_thanks",
      tiles: { small: "studenty notw hi", ask: "okw noprob cant", give: "givey bought eggw dairy" },
      rounds: [
        {
          offer: "Buy eggs for Grandma",
          give: 10,
          wish: "n_w0",
          todo: "Buy one box of eggs",
          bring: "Bring the eggs to Grandma",
          want: { item: "egg", n: 1 },
          shop: "super",
          test: "eggw onebox",
        },
        {
          offer: "Buy milk for Grandma",
          give: 10,
          wish: "n_w1",
          todo: "Buy two cartons of milk",
          bring: "Bring the milk to Grandma",
          want: { item: "dairy", n: 2 },
          shop: "super",
          test: "dairy twobox",
        },
        {
          offer: "Buy noodles for Grandma",
          give: 20,
          wish: "n_w2",
          todo: "Buy three packs of instant noodles",
          bring: "Bring the noodles to Grandma",
          want: { item: "noodle", n: 3 },
          shop: "super",
          test: "noodle threep",
        },
      ],
      test: "superw studenty bought",
    },
    qing: {
      who: "Qingqing",
      title: "A break for Qingqing",
      reward: 10,
      give: 20,
      hello: "q_hi",
      small: { no: "q_nah", dis: "q_nah", yes: "q_yes", cute: "q_yes", any: "q_yes" },
      ask: "q_help",
      no: "q_no",
      back: "q_back",
      thanks: "q_thanks",
      tiles: { small: "likeit dislike pretty hi", ask: "okw noprob cant", give: "givey yours cafe bread cake" },
      rounds: [
        {
          offer: "Buy Qingqing a coffee",
          wish: "q_w0",
          todo: "Buy one cup of coffee",
          bring: "Bring the coffee to Qingqing",
          want: { item: "latte", n: 1 },
          shop: "cafe",
          test: "cafe one",
        },
        {
          offer: "Buy Qingqing some bread",
          wish: "q_w1",
          todo: "Buy two bread rolls",
          bring: "Bring the bread to Qingqing",
          want: { item: "bread", n: 2 },
          shop: "cafe",
          test: "bread two",
        },
        { offer: "Buy Qingqing a cake", wish: "q_w2", todo: "Buy one cake", bring: "Bring the cake to Qingqing", want: { item: "cake", n: 1 }, shop: "cafe", test: "cake single" },
      ],
      test: "likeit yours",
    },
    zhou: {
      who: "Grandpa Zhou",
      title: "Snacks on the Bund",
      reward: 10,
      hello: "z_hi",
      small: { no: "z_again", yes: "z_first", any: "z_first" },
      ask: "z_help",
      no: "z_no",
      back: "z_back",
      thanks: "z_thanks",
      tiles: { small: "firstt notw hi", ask: "okw noprob cant", give: "givey yours cafe bread banana" },
      rounds: [
        {
          offer: "Buy coffee for two",
          give: 30,
          wish: "z_w0",
          todo: "Buy two cups of coffee",
          bring: "Bring the coffee to Grandpa Zhou",
          want: { item: "latte", n: 2 },
          shop: "cafe",
          test: "cafe twocup",
        },
        {
          offer: "Buy bread for the birds",
          give: 30,
          wish: "z_w1",
          todo: "Buy three bread rolls",
          bring: "Bring the bread to Grandpa Zhou",
          want: { item: "bread", n: 3 },
          shop: "cafe",
          test: "bread three",
        },
        {
          offer: "Buy bananas",
          give: 10,
          wish: "z_w2",
          todo: "Buy two bananas",
          bring: "Bring the bananas to Grandpa Zhou",
          want: { item: "banana", n: 2 },
          shop: "fruit",
          test: "banana twogen",
        },
      ],
      test: "bund boat pretty",
    },
  },
  GIVERS = ["lost", "driver", "uncle", "monk", "girl", "kai", "nana", "qing", "zhou"],
  Am = (i, e) => i.small[Object.keys(i.small).find((t) => e.includes(t)) || "any"],
  Tm = (i) => (i.includes("no") || i.includes("cannot") ? "no" : i.includes("yes") || i.includes("can") ? "yes" : ""),
  Cm = (i, e, t) => {
    let n = e.ok.find((a) => t.includes(a)),
      s = ["left", "back", "right"].find((a) => t.includes(a) && !e.ok.includes(a));
    return i.wrong ? (s ? { say: i.wrong[s] } : n ? { done: 1 } : t.includes("dunno") ? { say: "t_look" } : { say: "t_huh" }) : { done: 1 };
  },
  fits = (i, e) =>
    i.any
      ? i.any.includes(e.item)
      : i.cloth
      ? e.cloth === i.cloth && e.color === i.color && e.size === i.size
      : i.item
        ? e.item === i.item && e.n >= i.n
        : i.drink === "*"
          ? !!e.drink
          : e.drink === i.drink && e.sugar === i.sugar && e.ice === i.ice,
  bagIndex = (i, e) => e.findIndex((t) => fits(i, t));

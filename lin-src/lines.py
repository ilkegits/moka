# python lines.py : turns data/new-lines.txt and data/nouns.txt into data/lines-new.json and data/gloss-new.json
# (needs pypinyin and jieba). Words without a meaning are listed; give them one in data/new-words.txt.
import json, os, re, jieba, logging
from pypinyin import pinyin, Style, load_phrases_dict
jieba.setLogLevel(logging.ERROR)
here = os.path.dirname(os.path.abspath(__file__)); at = lambda f: os.path.join(here, 'data', f)
rows = lambda f: [l.rstrip('\n').split('|') for l in open(at(f)) if l.strip() and l[0] != '#']
load_phrases_dict({'师傅': [['shī'], ['fu']], '王师傅': [['wáng '], ['shī'], ['fu']], '地方': [['dì'], ['fang']], '看看': [['kàn'], ['kan']], '好的': [['hǎo'], ['de']], '回来了': [['huí'], ['lái'], ['le']], '喂': [['wéi']], '跑得': [['pǎo'], ['de']], '跑得很快': [['pǎo'], ['de'], ['hěn'], ['kuài']], '教他': [['jiāo'], ['tā']], '找不到': [['zhǎo'], ['bu'], ['dào']], '跑不动': [['pǎo'], ['bu'], ['dòng']], '大力': [['dà'], ['lì']], '不辣': [['bú'], ['là']], '吃得': [['chī'], ['de']], '做得': [['zuò'], ['de']], '一半': [['yí'], ['bàn']], '一站': [['yí'], ['zhàn']], '一位': [['yí'], ['wèi']], '便利店': [['biàn'], ['lì'], ['diàn']], '没关系': [['méi'], ['guān'], ['xi']], '差点': [['chà'], ['diǎn']], '工作': [['gōng'], ['zuò']], '重': [['zhòng']], '箱子': [['xiāng'], ['zi']], '便宜': [['pián'], ['yi']], '长大': [['zhǎng'], ['dà']], '一杯': [['yì'], ['bēi']], '还有': [['hái'], ['yǒu']], '还是': [['hái'], ['shì']], '还记得': [['hái'], ['jì'], ['de']], '都': [['dōu']], '的': [['de']], '地图': [['dì'], ['tú']], '跟': [['gēn']], '睡觉': [['shuì'], ['jiào']], '还车': [['huán'], ['chē']], '说得': [['shuō'], ['de']], '考得': [['kǎo'], ['de']], '说得很好': [['shuō'], ['de'], ['hěn'], ['hǎo']], '好吃': [['hǎo'], ['chī']], '数': [['shǔ']], '为': [['wèi']], '为谁': [['wèi'], ['shéi']], '谁': [['shéi']], '那里': [['nà'], ['lǐ']], '哪里': [['nǎ'], ['lǐ']], '一起': [['yì'], ['qǐ']], '一定': [['yí'], ['dìng']], '不对': [['bú'], ['duì']], '不是': [['bú'], ['shì']], '不卖': [['bú'], ['mài']], '不敢': [['bù'], ['gǎn']], '不见了': [['bú'], ['jiàn'], ['le']], '走不动': [['zǒu'], ['bu'], ['dòng']], '买不到': [['mǎi'], ['bú'], ['dào']], '不客气': [['bú'], ['kè'], ['qi']], '不高兴': [['bù'], ['gāo'], ['xìng']], '谢谢': [['xiè'], ['xie']], '客气': [['kè'], ['qi']], '东西': [['dōng'], ['xi']], '朋友': [['péng'], ['you']], '漂亮': [['piào'], ['liang']], '喜欢': [['xǐ'], ['huan']], '知道': [['zhī'], ['dào']], '名字': [['míng'], ['zi']], '孙子': [['sūn'], ['zi']], '师父': [['shī'], ['fu']], '奶奶': [['nǎi'], ['nai']], '叔叔': [['shū'], ['shu']], '衣服': [['yī'], ['fu']], '意思': [['yì'], ['si']], '休息': [['xiū'], ['xi']], '告诉': [['gào'], ['su']], '晚上': [['wǎn'], ['shang']], '早上': [['zǎo'], ['shang']], '船上': [['chuán'], ['shang']], '水上': [['shuǐ'], ['shang']], '路上': [['lù'], ['shang']], '上面': [['shàng'], ['miàn']], '认识': [['rèn'], ['shi']], '一样': [['yí'], ['yàng']], '一万': [['yí'], ['wàn']], '一个': [['yí'], ['gè']], '一只': [['yì'], ['zhī']], '一张': [['yì'], ['zhāng']], '一家': [['yì'], ['jiā']], '一直': [['yì'], ['zhí']], '一天': [['yì'], ['tiān']], '一千': [['yì'], ['qiān']], '一封': [['yì'], ['fēng']], '一支': [['yì'], ['zhī']], '一瓶': [['yì'], ['píng']], '一盒': [['yì'], ['hé']], '一本': [['yì'], ['běn']], '一会儿': [['yí'], ['huìr'], ['']], '一下': [['yí'], ['xià']], '一遍': [['yí'], ['biàn']], '一点': [['yì'], ['diǎn']], '一年': [['yì'], ['nián']], '这个': [['zhè'], ['ge']], '哪一天': [['nǎ'], ['yì'], ['tiān']], '哈哈': [['hā'], ['hā']], '干杯': [['gān'], ['bēi']], '佛': [['fó']], '不够': [['bú'], ['gòu']], '不用': [['bú'], ['yòng']], '一共': [['yí'], ['gòng']], '嗯': [['ǹg']], '不好意思': [['bù'], ['hǎo'], ['yì'], ['si']], '早上好': [['zǎo'], ['shang'], ['hǎo']], '不，': [['bù']], '事情': [['shì'], ['qing']], '豆腐': [['dòu'], ['fu']], '孩子们': [['hái'], ['zi'], ['men']], '这条船': [['zhè'], ['tiáo'], ['chuán']], '两只': [['liǎng'], ['zhī']], '签': [['qiān']], '妈妈': [['mā'], ['ma']], '爸爸': [['bà'], ['ba']], '一次': [['yí'], ['cì']], '第一次': [['dì'], ['yī'], ['cì']], '太长': [['tài'], ['cháng']], '走得': [['zǒu'], ['de']], '说得对': [['shuō'], ['de'], ['duì']], '觉得': [['jué'], ['de']], '还没有': [['hái'], ['méi'], ['yǒu']]})
for w in '人民广场 生煎包 烤鱿鱼 阿强 六十分 二十分 三十分 快一点 打电话 打错 找不到 没去 没说 没回家 快没电 走得 没告诉 跑得 没有人 教他 做得 便利店 火车站 火锅店 二号站台 几号站台 新同事 经理 小兰 小红 阿明 大力 饭团 橙汁 四个半小时 一百层 王叔叔 李奶奶 陈奶奶 刘阿姨 老周 老陈 小雨 豆豆 小凯 美美 青青 小方 小明 小美 小丽 小文 阿杰 小苏 小花 大龙 小云 安娜 大卫 小林 东方明珠 武康大楼 淮海路 陆家嘴 安福路 豫园 考得 孩子们 最多 这条船 扫码 上上签 平安符 坐好 带好 小笼包 牛角包 菠萝包 珍珠奶茶 奶茶店 包子铺 水果店 衣服店 咖啡店 面包房 花店 文具书店 糖葫芦 明信片 向日葵 郁金香 汤圆 小塔 大蛋糕 肉包子 菜包子 茶叶蛋 方便面 吃饭 做饭 许愿 刚出炉 走不动 不见了 买不到 看看 问问 再见 说你好 还记得 小木 口令 外卖 保安 急事 金色 三天 两个木 往前 往西 一本书 三百年 四百多年 一万步 一封信 没 她家 我家'.split(): jieba.add_word(w, 9**7)
for w in '车像 佛有 船要 船只 有钱 先去 看一 做鱼 先许 花买 会考 有鱼 好了吗 开锁成功 我带 先买 说你好 本书'.split(): jieba.del_word(w)
old = json.load(open(at('lines.json'))); G = json.load(open(at('gloss.json')))
D = {}
for r in rows('words.txt'): D.setdefault(r[0], re.sub(r'\([^)]*\)', '', r[2]).split(';')[0].strip() or r[2])
NW = {r[0]: r[1] for r in rows('new-words.txt')}
own = set(NW)
nouns = rows('nouns.txt')
for k, z, e, m, *_ in nouns: NW.setdefault(z, e.split(';')[0])
strip = lambda z: re.sub(r'[，。！？：、… ]', '', z)
known = lambda w: NW.get(w) or G.get(w) or cn(w) or D.get(w)
gloss, lost, keys = {}, {}, {n[1] for n in nouns}
def cn(w):  # numbers and prices explain themselves
    m = re.fullmatch('([一二两三四五六七八九十百零]+)(块|岁|年|点|份|束|支|本|张|把|碗|杯|个)?', w)
    if not m: return
    n, c = 0, 0
    for x in m[1]:
        if x == '百': n += (c or 1) * 100; c = 0
        elif x == '十': n += (c or 1) * 10; c = 0
        elif x != '零': c = 2 if x == '两' else '一二三四五六七八九'.index(x) + 1
    return f"{n + c} {dict(块='yuan', 岁='years old', 年='years', 点='o\'clock').get(m[2], '')}".strip()
for a in range(1, 121):
    for m in ('块',): jieba.add_word(('一二三四五六七八九'[a // 10 - 1] if a > 19 else '') + ('十' if a > 9 else '') + ('' if a % 10 == 0 else '一二三四五六七八九'[a % 10 - 1]) + m, 9**7) if a < 100 else jieba.add_word('一百' + ('零' if a < 110 else '一十' if a < 120 else '') + ('' if a % 10 == 0 else '一二三四五六七八九'[a % 10 - 1]) + m, 9**7)
for n in '一两三':
    for m in '个束支本张份碗杯把': jieba.add_word(n + m, 9**7)
def cut(z):
    out = []
    for t in jieba.lcut(z, HMM=False):
        if re.match(r'^[，。！？：、…]+$', t):
            if out: out[-1] += t
            continue
        out.append(t)
    # join neighbours that the game already explains together
    i = 0
    while i < len(out) - 1:
        w = out[i] + out[i + 1]
        if out[i] == strip(out[i]) and strip(w) in NW: out[i:i + 2] = [w]; i = max(0, i - 1)
        else: i += 1
    return out
def py(w):
    s = strip(w)
    if s in ('嗯', '考得', '画得'): return {'嗯': 'ǹg', '考得': 'kǎode', '画得': 'huàde'}[s]
    p = [x[0] for x in pinyin(s, style=Style.TONE)]
    return ''.join(("'" if i and x[:1] in 'aāáǎàoōóǒòeēéěè' else '') + x for i, x in enumerate(p) if x) if re.search('[一-鿿]', s) else s
def line(who, z, en, key=None):
    r = []
    for w in cut(z):
        s = strip(w); k = known(s)
        if k: gloss[s] = k
        else: lost.setdefault(s, z)
        r.append([w, py(w), 1 if s in keys or s == key else 0])
    for a, b in zip(r, r[1:]):  # 不 before a falling tone
        if a[0] == '不' and re.match('[^aeiouüāáǎēéěīíǐōóǒūúǔǖǘǚ]*[aeiou]?[àèìòùǜ]', b[1]): a[1] = 'bú'
    return {'who': who, 'zh': r, 'en': en}
out, who = {}, ''
for l in open(at('new-lines.txt')):
    l = l.rstrip('\n')
    if not l or l[0] == '#': continue
    if l[0] == '@': who = l[1:]; continue
    i, z, e = l.split('|'); out[i] = line('*' if who == '*' else who, z, e)
# the words themselves, and "we don't have ..." for each of them
for k, z, e, m, *_ in nouns:
    en = e.split(';')[0]
    out['w_n_' + k] = {'who': 'Lin', 'zh': [[z, py(z), 0]], 'en': en}; gloss[z] = known(z)
    out['N_' + k] = line('*', f'不好意思，我们没有{z}。', f'Sorry, we have no {en}.')
for m in sorted({n[3] for n in nouns}):
    for d, n in ((1, '一'), (2, '两'), (3, '三')):
        NW[n + m] = ['', 'one', 'two', 'three'][d] + ' (' + m + ')'; gloss[n + m] = NW[n + m]
        out[f'w_q{d}{m}'] = {'who': 'Lin', 'zh': [[n + m, py(n) if m not in '' and not (d == 1) else ('yí' if m in '个块份件条束串辆副' and m in '个块份件副辆' else 'yì'), 0]], 'en': NW[n + m]}
        out[f'w_q{d}{m}']['zh'][0][1] += {'个': 'gè', '只': 'zhī'}.get(m) or py(m)
# the newer shops
N = ['', '一', '两', '三']; num = lambda n: ('' if n < 20 else '二三四五六七八九'[n // 10 - 2]) + ('十' if n > 9 else '') + ('' if n > 9 and n % 10 == 0 else '零一二三四五六七八九'[n % 10])
if True:
    num_ = lambda n: '两' if n == 2 else ('一百' + (num(n - 100) if n > 119 else ('零' if n < 110 else '一') + num(n - 100)) if n > 99 else num(n))
SHOPS = {'bk': ('Pastry chef', '欢迎光临！刚出炉的面包！|Welcome! Fresh from the oven!', '你想吃什么？|What would you like to eat?', [('croi', '牛角包', '个', 'croissant', 9), ('tart', '蛋挞', '个', 'egg tart', 5), ('pine', '菠萝包', '个', 'pineapple bun', 7), ('bigcake', '大蛋糕', '个', 'big cake', 38)]),
 'fl': ('Florist', '欢迎光临！今天的花很新鲜！|Welcome! The flowers are fresh today!', '你想买什么花？|What flowers would you like?', [('rose', '玫瑰', '束', 'bunch of roses', 12), ('sunf', '向日葵', '束', 'bunch of sunflowers', 10), ('tulip', '郁金香', '束', 'bunch of tulips', 11)]),
 'pa': ('Bookseller', '你好！请随便看看！|Hello! Have a look around!', '你想买什么？|What would you like to buy?', [('note', '本子', '个', 'notebook', 6), ('pen', '笔', '支', 'pen', 3), ('book_', '书', '本', 'book', 15), ('map_', '地图', '张', 'map', 5)]),
 'xl': ('Dumpling chef', '热的小笼包！刚做好的！|Hot soup dumplings! Freshly made!', '你想吃什么？|What would you like to eat?', [('xlb', '小笼包', '份', 'basket of soup dumplings', 12), ('tang2', '汤圆', '碗', 'bowl of sweet rice balls', 8), ('teac', '热茶', '杯', 'cup of hot tea', 3)]),
 'cv': ('Shop boy', '欢迎光临！|Welcome!', '你好，要什么？|Hello, what would you like?', [('latte', '咖啡', '杯', 'cup of coffee', 10), ('onig', '饭团', '个', 'rice ball', 6), ('oj', '橙汁', '瓶', 'bottle of orange juice', 7)]),
 'sq': ('Squid seller', '烤鱿鱼！刚烤好的！|Grilled squid! Fresh off the grill!', '你想吃什么？|What would you like to eat?', [('squid', '烤鱿鱼', '串', 'grilled squid skewer', 8), ('sjb', '生煎包', '份', 'portion of pan-fried buns', 10), ('teac', '热茶', '杯', 'cup of hot tea', 3)]),
 'gi': ('Gift seller', '欢迎来到浦东！|Welcome to Pudong!', '你想买什么礼物？|What gift would you like?', [('card', '明信片', '张', 'postcard', 4), ('tower', '小塔', '个', 'little tower', 18), ('fan', '扇子', '把', 'fan', 9)])}
def plural(e): return re.sub(r'^(\w+)', lambda m: m[1] + ('es' if m[1][-2:] == 'ch' else 's'), e) if ' of ' in e else e + 's'
goods = {}
for k, (who, hello, ask, items) in SHOPS.items():
    add = lambda i, ze: out.__setitem__(f'{k}_{i}', line(who, *ze.split('|')))
    add('hello', hello); add('ask', ask); add('which', ask)
    add('hello~1', '你好！|Hello!'); add('ask~1', '你要什么？|What do you want?'); add('which~1', '你要什么？|What do you want?')
    names = [i[1] for i in items]; add('list', f"有{'、'.join(names[:-1])}和{names[-1]}。|We have {', '.join(plural(i[3]) for i in items[:-1])} and {plural(items[-1][3])}.")
    for i, z in {'how': '扫码还是现金？|Scan or cash?', 'how~1': '手机？现金？|Phone? Cash?', 'here': '好的，拿好！|Okay, here you go!', 'here~1': '好的，给你！|Okay, here you go!', 'poor': '钱不够。|That\'s not enough money.', 'poor~1': '钱太少了。|Not enough money.', 'bye': '好的，慢走！|Okay, take care!', 'bye~1': '再见！|Goodbye!', 'huh': '什么？再说一遍。|What was that?', 'huh~1': '什么？|What?', 'none': '这个没有。|We don\'t have that.', 'many': '太多了！最多三个。|That\'s too many! Three at most.', 'many~1': '太多了！一、二、三？|That\'s too many! One, two or three?', 'hi': '你好！|Hello!'}.items(): add(i, z)
    for g, z, m, e, c in items:
        goods[g] = e; NW[N[1] + m] = NW.get(N[1] + m, 'one')
        add('p_' + g, f'{z}{num_(c)}块一{m}。|{e[0].upper() + e[1:]}: {c} yuan each.')
        for n in (1, 2, 3):
            if n not in (1,): NW.setdefault(N[n] + m, ['', 'one', 'two', 'three'][n])
            add(f'{g}_{n}', f"好的，{N[n]}{m}{z}。一共{num_(c * n)}块。|Okay, {['', 'one', 'two', 'three'][n]} {e if n == 1 else plural(e)}. That's {c * n} yuan.")
        out['w_' + g] = {'who': 'Lin', 'zh': [[z, py(z), 0]], 'en': e.split(' of ')[-1]}
for k, z, e in [l.split('|') for l in '''dump|饺子|dumplings
letter|信|a letter
charm|平安符|a lucky charm
gift|礼物|a present
mynameis|我叫林。|My name is Lin.
yesw|是的。|Yes.
now|不是。|No.
nothanks|不用，谢谢。|No, thank you.
canw|可以！|Sure!
giveitw|给它吃！|Let him eat it!
forgr|给他的孙子|for her grandson
birthday|生日快乐！|Happy birthday!
eighty|八十岁|80 years old
seventy|七十岁|70 years old
fromli|李奶奶做的饺子|Granny Li's dumplings
wishfor|我想许愿。|I want to make a wish.
grandson|她的孙子|her grandson
myself|我自己|myself
myfam|我的家人|my family
one23|一、二、三|one, two, three
examw|考试顺利|a good exam
likeeat|你喜欢吃什么？|What do you like to eat?
lookchen|我找老陈。|I'm looking for Old Chen.
aletter|这是你的信。|This is your letter.
oldzhou|老周写的|Old Zhou wrote it
sunday|星期天|Sunday
missu|他很想你。|He misses you.
finddog|你看到一只小狗了吗？|Have you seen a little dog?
doudou|豆豆！|Doudou!
comehere|过来！|Come here!
dinner|来吃饭！|Come for dinner!
sixo|六点|six o'clock
atli|在李奶奶家|at Granny Li's home
cheers|干杯！|Cheers!
yname|你叫什么名字？|What's your name?
ydoing|你在做什么？|What are you doing?
ylike|你喜欢什么？|What do you like?
howru|你好吗？|How are you?
fine|我很好！|I'm fine!
tellme|说说这里吧。|Tell me about this place.
nicemeet|认识你很高兴！|Nice to meet you!
wherefrom|我是游客。|I'm a tourist.
ferryw|我要去浦东。|I'm going to Pudong.
ticketw|买一张票|buy a ticket
goup|我想上去看看。|I'd like to go up and look.
unlock|解锁|unlock
parkw|公园|park
doc|文件|a file
iamlin|我是小林。|I'm Xiao Lin.
cando|我会说中文和英文。|I can speak Chinese and English.
alittle|会一点。|A little.
teno|十点|ten o'clock
meet10|十点开会。|The meeting is at ten.
coffeehere|这是你们的咖啡。|Here is your coffee.
filehere|这是你的文件。|Here is your file.
whichp|北京来的火车在几号站台？|Which platform is the train from Beijing?
arey|你是大力吗？|Are you Dali?
hotw|我们去吃火锅吧！|Let's go and eat hot pot!
dalihappy|他很高兴！|He is very happy!
ategood|我们吃得很好。|We ate very well.
twop|两位|two people
onep|一位|one person
spicyw|辣的|spicy
notspicy|不辣的|not spicy
bothw|一半一半|half and half
beefw|牛肉|beef
lambw|羊肉|lamb
greens|蔬菜|vegetables
tofuw|豆腐|tofu
enough|不要了，谢谢。|No more, thank you.
suzhouw|我要去苏州。|I want to go to Suzhou.
beijingw|我要去北京。|I'm going to Beijing.
trainticket|买一张票|buy a ticket
taxiw|出租车！|Taxi!
busyw|我很忙。|I'm busy.
notbusy|我不忙。|I'm not busy.
sorryw|对不起！|I'm sorry!
nosign|我没看到牌子。|I didn't see the sign.
walkit|我走路进去。|I'll walk in.
likebund|我最喜欢外滩。|I like the Bund best.
likeyu|我最喜欢豫园。|I like Yu Garden best.
hello2|喂？|Hello? (on the phone)
whoareu|你是谁？|Who are you?
redbox|红盒子|the red box
seenbox|你看见红盒子了吗？|Have you seen the red box?
opened|我打开了。|I opened it.
notopened|我没打开。|I didn't open it.
sawit|我看见了。|I saw it.
notsaw|我没看见。|I didn't see it.
itsyou|是你！|It was you!
whow|谁？|Who?
whyw|为什么？|Why?
giveback|不行，还给李奶奶！|No, give it back to Granny Li!
together|你们一起做吧！|Make them together!
hesorry|包子店的老板拿了。|The bun man took it.
teachhim|你能教他吗？|Can you teach him?
recipes|李奶奶做菜的书|Granny Li's cookbook
yumeat|好吃！|Delicious!
yumdrink|好喝！|That tastes good!
dontmove|别动！|Don't move!
standstill|站住！|Stop right there!
notmom|我不是你妈妈。|I'm not your mum.
whereru|你在哪里？|Where are you?
coming|我马上来！|I'm coming right now!
gohome|我们回家吧。|Let's go home.
cantgo|你不能去。|You can't go.
sawhim|我看见他了。|I saw him.
nosawhim|我没看见他。|I didn't see him.
withme|他和我在一起。|He is with me.
sorry2|对不起。|I'm sorry.
thirty|三十分|30 points
goodexam|他考得很好！|He did very well!
grannyli|李奶奶|Granny Li
missesu|她很想你。|She misses you.
callher|给她打电话吧。|Call her.
taketrain|坐火车走吧。|Take the train.
dontfear|别害怕。|Don't be afraid.
gotogether|我们一起去。|We'll go together.
daughter|你女儿在这里。|Your daughter is here.
flowers2|花在这里！|Here are the flowers!
kaibought|小凯买的。|Kai bought them.
ibought|我买的。|I bought them.
pricey|太贵了！|Too expensive!
cheaper|便宜一点吧！|A bit cheaper, please!
nobuy|我不买了。|I won't buy it.
buyit|好，我买！|All right, I'll buy it!
bossnice|老板，你真好！|Boss, you're so kind!
lowest|最低多少钱？|What's your lowest price?
h100|一百块|100 yuan
h300|三百块|300 yuan
h400|四百块|400 yuan
h900|九百块|900 yuan
h1000|一千块|1000 yuan
latew|我迟到了。|I'm late.
hurryw|我有急事。|It's urgent.
lostw|我迷路了。|I'm lost.
nextt|下次不会了。|It won't happen again.
hardw|您辛苦了！|You work so hard!
notme|不是我！|It wasn't me!
notme2|那不是我！|That wasn't me!
mybro|他是我哥哥。|He is my brother.
itwasme|是我。|It was me.
itwashim|是他。|It was him.
ipay|我给钱。|I'll pay.
goldw|金色|gold
thatsme|那是……我？|That is... me?
gotaway|跑掉了！|Got away!
delivery|外卖|a delivery
newhome|我的新家！|My new home!
myscoot|我的新车！|My new scooter!
insuzhou|是的，我在苏州。|Yes, I'm in Suzhou.
sendhim|我送他去学校。|I'll take him to school.
onebun|一个包子。|One bun.
twobun|两个包子。|Two buns.
gethw|我们回家拿吧！|Let's go home and get it!
toschool|我们去学校吧！|Let's go to school!
momfriend|我是他妈妈的朋友。|I'm his mum's friend.
hwhere|作业在这里。|The homework is here.
nohw|他没有作业。|He doesn't have his homework.
athome|作业在家里。|The homework is at home.
heforgot|他忘了。|He forgot it.
fourok|好，四点见！|OK, see you at four!
pickup|我来接乐乐。|I'm here to pick up Lele.
areulele|你是乐乐吗？|Are you Lele?
wentwell|今天很好！|Today was good!
cometomorrow|好，我明天来！|Yes, I'll come tomorrow!
nottomorrow|明天我不能来。|I can't come tomorrow.'''.split('\n')]:
    out['w_' + k] = {'who': 'Lin', 'zh': [[z, ' '.join(filter(None, [py(w) for w in cut(z)])), 0]], 'en': e}
for n, (z, e) in enumerate(rows('phrases.txt')): out[f'V_{n}'] = line('Lin', z, e.split('/')[0])
for k, z, e in rows('parts.txt'): out['w_p_' + k] = {'who': 'Lin', 'zh': [[z, ' '.join(py(w) for w in cut(z)), 0]], 'en': e}
for l in out.values():
    for w in l['zh']: w[1] = w[1].replace('Txù', 'T xù')
json.dump(out, open(at('lines-new.json'), 'w'), ensure_ascii=False, indent=0)
json.dump({k: v for k, v in gloss.items() if k not in G or (k in own and G[k] != v)}, open(at('gloss-new.json'), 'w'), ensure_ascii=False, indent=0)
print(len(out), 'lines,', len(gloss), 'words'); print('NO MEANING', len(lost)); print(' '.join(lost))

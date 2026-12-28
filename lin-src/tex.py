# python tex.py NotoSansSC[wght].ttf : draws the newer shop signs, price boards and shop fronts into tex/
import sys, os, colorsys
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__)); T = lambda n: os.path.join(here, 'tex', n + '.png')
def font(size, w=900):
    f = ImageFont.truetype(sys.argv[1], size); f.set_variation_by_axes([w]); return f
def text(s, size, w=900):
    f = font(size, w); m = Image.new('L', (size * len(s) + 40, size * 2)); ImageDraw.Draw(m).text((10, 4), s, 255, f)
    m = m.point(lambda v: 255 if v > 120 else 0); return m.crop(m.getbbox())
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in c)
def sign(name, s, base, w, h=46, col='#F6D88A', size=33, gap=None):
    b = rgb(base); im = Image.new('RGB', (w, h)); p = im.load()
    for y in range(h):
        for x in range(w):
            k = 1.12 - .34 * y / h; k += .05 if (x + y) & 1 else 0; p[x, y] = shade(b, k)
    d = ImageDraw.Draw(im); d.rectangle((0, 0, w - 1, h - 1), outline=shade(b, .35)); d.rectangle((1, 1, w - 2, h - 2), outline=shade(b, .5)); d.rectangle((4, 4, w - 5, h - 5), outline=rgb('#E8B84A'))
    gs = [text(c, size) for c in s]; gap = gap if gap is not None else min(36, (w - 24 - size * len(s)) // max(1, len(s)))
    x = (w - (size * len(s) + gap * (len(s) - 1))) // 2
    for g in gs:
        gx = x + (size - g.width) // 2; gy = (h - g.height) // 2
        im.paste(shade(b, .3), (gx + 2, gy + 2), g); im.paste(rgb(col), (gx, gy), g); x += size + gap
    im.save(T(name))
def board(name, rows):
    w = 90; h = 18 + 20 * len(rows); im = Image.new('RGB', (w, h), rgb('#22362F')); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, w - 1, h - 1), outline=rgb('#3A1412')); d.rectangle((1, 1, w - 2, h - 2), outline=rgb('#5A2A1E'))
    for i, (z, n) in enumerate(rows):
        g = text(z, 14, 600); im.paste(rgb('#F4EFE2'), (8, 11 + i * 20), g); g = text(str(n), 12, 600); im.paste(rgb('#F6CC6C'), (w - 8 - g.width, 13 + i * 20), g)
    im.save(T(name))
def front(name, src, s, hue):  # a known shop front in another colour, with another name
    im = Image.open(T(src)).convert('RGB'); p = im.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b = (v / 255 for v in p[x, y]); H, Sx, V = colorsys.rgb_to_hsv(r, g, b); p[x, y] = tuple(int(v * 255) for v in colorsys.hsv_to_rgb((H + hue) % 1, Sx, V))
    c = p[20, 8]; ImageDraw.Draw(im).rectangle((8, 5, w - 9, 26), fill=c); g = text(s, 17, 800); dark = sum(c) > 380
    im.paste(rgb('#4A2A3A') if dark else rgb('#F8EBC8'), ((w - g.width) // 2, 16 - g.height // 2), g); im.save(T(name))
sign('sign_bake', '面包房', '#C87A34', 348); sign('sign_flower', '鲜花', '#B84A6E', 348); sign('sign_paper', '文具书店', '#2F5E8E', 348)
sign('sign_xlb', '小笼包', '#A8322A', 348); sign('sign_yu', '豫园', '#5A2A1E', 200); sign('sign_pier', '轮渡码头', '#1E5AA0', 240, gap=14)
sign('sign_pearl', '东方明珠', '#8E3A5A', 240, gap=14); sign('sign_gift', '礼品', '#7A4A9A', 348); sign('sign_pudong', '浦东', '#1E5AA0', 140, gap=18); sign('sign_bike', '共享单车', '#1E6AC0', 184, gap=6, size=30)
board('board_bake', [('牛角包', 9), ('蛋挞', 5), ('菠萝包', 7), ('大蛋糕', 38)]); board('board_flower', [('玫瑰', 12), ('向日葵', 10), ('郁金香', 11)])
board('board_paper', [('本子', 6), ('笔', 3), ('书', 15), ('地图', 5)]); board('board_xlb', [('小笼包', 12), ('汤圆', 8), ('茶', 3)]); board('board_gift', [('明信片', 4), ('小塔', 18), ('扇子', 9)])
front('sh_qipao', 'sh_dress', '旗袍', .93); front('sh_music', 'sh_vinyl', '音乐', .5); front('sh_cosm', 'sh_perfume', '美容', .1); front('sh_tearoom', 'sh_books', '茶馆', .02); front('sh_photo', 'sh_ice', '甜品', .55)

sign('sign_hot', '火锅', '#A81E1A', 348); sign('sign_cv', '便利店', '#2E9A6A', 348, col='#FFFFFF'); sign('sign_office', '上海中心', '#34506A', 240, gap=14, col='#FFFFFF')
sign('sign_station', '上海站', '#8E1E1A', 240, gap=22); sign('sign_p1', '1', '#1E5AA0', 100, col='#FFFFFF'); sign('sign_p2', '2', '#1E5AA0', 100, col='#FFFFFF')
board('board_cv', [('咖啡', 10), ('饭团', 6), ('橙汁', 7)]); board('board_hot', [('牛肉', 18), ('羊肉', 18), ('蔬菜', 8), ('豆腐', 6)])
def timetable():  # the departure board; the minutes are separate little pictures that the game swaps
    w, h = 276, 90; im = Image.new('RGB', (w, h), rgb('#101820')); d = ImageDraw.Draw(im); d.rectangle((0, 0, w - 1, h - 1), outline=rgb('#4A5A6A')); d.rectangle((3, 3, w - 4, 20), fill=rgb('#1E5AA0'))
    def put(s, x, y, size, col, wt=700): g = text(s, size, wt); im.paste(rgb(col), (x, y - g.height // 2), g)
    for x, z, e in ((10, '开往', 'To'), (142, '站台', 'Track'), (218, '分钟', 'Min')): put(z, x, 12, 15, '#FFFFFF'); put(e, x + 34, 12, 11, '#D8E8FA')
    for k, (z, p, e, n) in enumerate((('苏州', 'Sūzhōu', 0, 2), ('杭州', 'Hángzhōu', 0, 2), ('北京', 'Běijīng', 0, 1))):
        y = 33 + k * 23; put(z, 10, y, 18, '#F6D266', 800); put(p, 56, y, 16, '#F4EFE2'); put(str(n), 160, y, 16, '#F6D266', 800)
        if k: d.line((8, y - 12, w - 9, y - 12), fill=rgb('#2A3844'))
    im.save(T('board_train'))
    for name, z, col in (('min_1', '1', '#8EE08A'), ('min_2', '2', '#F6D266'), ('min_0', '到了', '#8EE08A')):
        im = Image.new('RGB', (52, 20), rgb('#101820')); g = text(z, 18 if len(z) == 1 else 15, 800); im.paste(rgb(col), (12, 10 - g.height // 2), g); im.save(T(name))
    for name, z in (('to_su', '苏州'), ('to_hang', '杭州'), ('to_bei', '北京')):
        im = Image.new('RGB', (64, 22), rgb('#101820')); g = text(z, 17, 800); im.paste(rgb('#F6A23A'), ((64 - g.width) // 2, (22 - g.height) // 2), g); im.save(T(name))
timetable()
STREET = dict(col='#FFFFFF')  # the street signs
sign('sign_north', '北街', '#1E5AA0', 140, gap=18, **STREET); sign('sign_south', '南街', '#1E5AA0', 140, gap=18, **STREET); sign('sign_east', '东路', '#1E5AA0', 140, gap=18, **STREET); sign('sign_west', '西路', '#1E5AA0', 140, gap=18, **STREET)
sign('sign_square', '市中心', '#1E5AA0', 208, gap=18, **STREET); sign('sign_tunnel', '过江隧道', '#1E5AA0', 240, gap=14, **STREET)
def view():  # Shanghai from high up, behind the office windows
    import random; R = random.Random(7); w, h = 416, 100; im = Image.new('RGB', (w, h)); p = im.load(); d = ImageDraw.Draw(im)
    sky = [rgb(c) for c in ('#7EBAEC', '#A2CEF2', '#C6E0F6', '#E2EEF8')]
    for y in range(h):
        for x in range(w): p[x, y] = sky[min(3, int(y / 16 + ((x + y) & 1) * .5))]
    for x, y, r in ((60, 14, 26), (180, 22, 34), (330, 12, 30)): d.rectangle((x, y, x + r, y + 4), fill=rgb('#FFFFFF')); d.rectangle((x + 6, y - 3, x + r - 8, y), fill=rgb('#FFFFFF'))
    for layer, (base, cols, lo, hi) in enumerate(((58, ('#A8C0D4', '#B4C8DA'), 6, 26), (64, ('#8AA4BA', '#7E9AB2'), 4, 20))):
        x = 0
        while x < w: b = R.randint(6, 15); t = R.randint(lo, hi); d.rectangle((x, base - t, x + b, base), fill=rgb(cols[R.randint(0, 1)])); x += b + R.randint(0, 3)
    d.rectangle((0, 62, w, 76), fill=rgb('#5A9AC0'))
    for x in range(0, w, 7): d.rectangle((x + (x // 7 % 3), 64 + (x * 5) % 11, x + 3, 64 + (x * 5) % 11), fill=rgb('#8EC4E0'))
    for x in (70, 200, 300): d.rectangle((x, 68, x + 12, 70), fill=rgb('#F4F0EC')); d.rectangle((x + 3, 66, x + 8, 68), fill=rgb('#C8323A'))
    x = 0
    while x < w:
        b = R.randint(9, 18); t = R.randint(5, 17); c = R.choice(('#D8C8A4', '#C49A6E', '#B4684A', '#C8BEA8', '#9AA4AC')); d.rectangle((x, 78 - t + 8, x + b, h), fill=rgb(c)); d.rectangle((x, 78 - t + 8, x + b, 78 - t + 9), fill=shade(rgb(c), .7))
        for wy in range(78 - t + 12, h - 2, 5):
            for wx in range(x + 2, x + b - 1, 4): d.rectangle((wx, wy, wx + 1, wy + 1), fill=shade(rgb(c), .55))
        x += b + 1
    im.save(T('view_city'))
view()

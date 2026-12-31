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
sign('sign_market', '浦东夜市', '#9E2A22', 218, h=52, gap=10); sign('sign_snack', '小吃', '#C8602A', 348)
STREET = dict(col='#FFFFFF')  # the street signs
sign('sign_north', '北街', '#1E5AA0', 140, gap=18, **STREET); sign('sign_south', '南街', '#1E5AA0', 140, gap=18, **STREET); sign('sign_east', '东路', '#1E5AA0', 140, gap=18, **STREET); sign('sign_west', '西路', '#1E5AA0', 140, gap=18, **STREET)
sign('sign_square', '市中心', '#1E5AA0', 208, gap=18, **STREET); sign('sign_tunnel', '过江隧道', '#1E5AA0', 240, gap=14, **STREET)
def plaza():  # pale granite slabs with dark slanted ones in between
    import random; R = random.Random(4); im = Image.new('RGB', (160, 160)); p = im.load(); d = ImageDraw.Draw(im)
    for r in range(8):
        y = r * 20; off = (r * 27) % 40
        for c in range(-1, 5):
            x = c * 40 + off; k = R.choice((.95, 1, 1.04)); d.rectangle((x, y, x + 39, y + 19), fill=shade(rgb('#B9B8B6'), k)); d.line((x, y, x, y + 19), fill=rgb('#A2A19F'))
        d.line((0, y, 159, y), fill=rgb('#A2A19F'))
    for x, y in ((14, 0), (94, 40), (30, 80), (110, 120)): d.polygon([(x + 10, y + 1), (x + 50, y + 1), (x + 40, y + 19), (x, y + 19)], fill=rgb('#8A8986'))
    for y in range(160):
        for x in range(160):
            if R.random() < .06: p[x, y] = shade(p[x, y], .95)
    im.save(T('plaza'))
def pearl():  # one ball of the tower, unrolled: silver cap with round windows, red net, dark ring, red net, silver bowl
    w, h = 240, 96; im = Image.new('RGB', (w, h), rgb('#E6E6E8')); d = ImageDraw.Draw(im)
    d.rectangle((0, 58, w, h), fill=rgb('#C2C2C8'))
    for x in range(0, w, 12): d.line((x, 0, x, 28), fill=rgb('#C2C2C6')); d.rectangle((x + 4, 24, x + 7, 27), fill=rgb('#4A4048')); d.rectangle((x + 4, 68, x + 7, 71), fill=rgb('#7A4A54')); d.line((x, 72, x, h), fill=rgb('#A0A0A6'))
    for a, b, c in ((33, 45, '#E05A6A'), (49, 60, '#C44458')):
        d.rectangle((0, a, w, b), fill=rgb(c))
        for x in range(0, w, 12): d.line((x, b, x + 6, a), fill=rgb('#FFD8DC' if a < 40 else '#F0A8B4')); d.line((x + 6, a, x + 12, b), fill=rgb('#FFD8DC' if a < 40 else '#F0A8B4'))
        d.line((0, a, w, a), fill=rgb('#7A2434')); d.line((0, b, w, b), fill=rgb('#7A2434'))
    d.rectangle((0, 46, w, 48), fill=rgb('#4A2A34')); im.save(T('pearl'))
def flag():
    import math; im = Image.new('RGB', (60, 40), rgb('#DE2910')); d = ImageDraw.Draw(im)
    def star(x, y, r, turn): d.polygon([(x + (r if k % 2 == 0 else r * .4) * math.sin(turn + k * math.pi / 5), y - (r if k % 2 == 0 else r * .4) * math.cos(turn + k * math.pi / 5)) for k in range(10)], fill=rgb('#FFDE00'))
    star(10, 10, 6.5, 0)
    for x, y in ((20, 4), (24, 8), (24, 14), (20, 18)): star(x, y, 2.6, math.atan2(10 - x, y - 10))
    im.save(T('flag'))
def cloud():
    im = Image.new('RGBA', (80, 40), (0, 0, 0, 0)); g = text('云朵', 32, 900); im.paste(rgb('#B0322E') + (255,), ((80 - g.width) // 2, (40 - g.height) // 2), g); im.save(T('sign_cloud'))
plaza(); pearl(); flag(); cloud()
# ---- the bazaar, Nanjing Road and the brick house (37-landmarks.js)
def pic(w, h, c): im = Image.new('RGB', (w, h), rgb(c)); return im, ImageDraw.Draw(im)
def put(im, s, x, y, size, c, down=0):  # text centred on x; down: one character under the other
    c = rgb(c)
    if down:
        for k, ch in enumerate(s): g = text(ch, size); im.paste(c, (x - g.width // 2, y + k * down + (size - g.height) // 2), g)
    else: g = text(s, size); im.paste(c, (x - g.width // 2, y - g.height // 2), g)
def fret(d, x0, y0, x1, y1, c, n=1):  # Chinese lattice: a frame, crossed bars and small squares
    c = rgb(c); d.rectangle((x0, y0, x1, y1), outline=c, width=2); w = x1 - x0; h = y1 - y0
    for a in (.28, .72): d.line((x0 + w * a, y0, x0 + w * a, y1), fill=c, width=2); d.line((x0, y0 + h * a, x1, y0 + h * a), fill=c, width=2)
    d.rectangle((x0 + w * .4, y0 + h * .4, x0 + w * .6, y0 + h * .6), outline=c, width=2)
def bazaar():
    import random
    im, d = pic(200, 184, '#6E221C')  # a floor: four lattice windows, light behind them
    d.rectangle((0, 0, 200, 14), fill=rgb('#4E1814')); d.rectangle((0, 128, 200, 184), fill=rgb('#5E1E1A'))
    for k in range(4):
        x = 8 + k * 47; d.rectangle((x, 22, x + 42, 124), fill=rgb('#F6DDA6' if k % 3 else '#E8C27E')); fret(d, x, 22, x + 42, 72, '#5A1A16'); fret(d, x, 74, x + 42, 124, '#5A1A16')
        d.rectangle((x, 134, x + 42, 176), outline=rgb('#8A3A2A'), width=2)
    im.save(T('bz_win'))
    im, d = pic(200, 60, '#E8A83E'); c = rgb('#6E221C')  # balcony: fretwork with a warm light in it
    for x in range(0, 200, 50):
        d.rectangle((x, 0, x + 5, 60), fill=c); d.rectangle((x + 12, 12, x + 44, 47), outline=c, width=3); d.line((x + 28, 6, x + 28, 54), fill=c, width=3); d.line((x + 6, 29, x + 50, 29), fill=c, width=3); d.rectangle((x + 21, 22, x + 35, 37), fill=rgb('#F6C866'), outline=c, width=3)
    d.rectangle((0, 0, 200, 6), fill=c); d.rectangle((0, 53, 200, 60), fill=c); im.save(T('bz_rail'))
    im = Image.new('RGBA', (200, 30), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = rgb('#5E1E1A') + (255,)
    d.rectangle((0, 0, 200, 5), fill=c)
    for x in range(0, 200, 20): d.rectangle((x, 0, x + 3, 28), fill=c); d.line((x, 14, x + 20, 14), fill=c, width=3); d.rectangle((x + 8, 6, x + 13, 22), outline=c, width=2)
    d.line((0, 27, 200, 27), fill=c, width=3); im.save(T('bz_fret'))
    im, d = pic(48, 48, '#7E2A1E')
    for x in range(0, 48, 12): d.rectangle((x, 0, x + 6, 48), fill=rgb('#B84A28')); d.line((x + 7, 0, x + 7, 48), fill=rgb('#4E1814'))
    d.rectangle((0, 22, 48, 25), fill=rgb('#E88A3A')); im.save(T('bz_under'))
    R = random.Random(8)
    for n, (bg, things) in enumerate((('#FBEBC8', ('#C8323A', '#E8B23A', '#8A5230')), ('#E4F0EE', ('#3E8A8A', '#E8646A', '#F6D266')), ('#F8D8C8', ('#D8282A', '#F6C24A', '#5E8E44')))):
        im, d = pic(212, 248, '#5E1E1A'); d.rectangle((10, 58, 202, 236), fill=rgb(bg))
        for y in (112, 158, 204):  # shelves full of small things
            d.rectangle((10, y, 202, y + 4), fill=rgb('#A8683A')); x = 14
            while x < 190:
                w = R.randint(9, 20); h = R.randint(14, 34); (d.ellipse if R.random() < .4 else d.rectangle)((x, y - h, x + w, y), fill=rgb(R.choice(things))); d.rectangle((x + 3, y - h + 5, x + 5, y - 4), fill=rgb('#FFF6E0')); x += w + R.randint(3, 9)
        for x in (10, 73, 137, 198): d.rectangle((x, 58, x + 5, 236), fill=rgb('#5E1E1A'))
        for x in (15, 78, 142): fret(d, x, 14, x + 56, 52, '#D89A3A')
        d.rectangle((0, 236, 212, 248), fill=rgb('#8E8A84')); im.save(T('bz_shop%d' % (n + 1)))
    im, d = pic(256, 60, '#D8A23A'); d.rectangle((3, 3, 252, 56), outline=rgb('#7A4A12'), width=3); put(im, '金银楼', 128, 30, 40, '#3A1A10'); im.save(T('bz_gold'))
    for name, s in (('bz_tea', '老茶馆'), ('bz_silk', '丝绸店')):
        im, d = pic(208, 56, '#241A18'); d.rectangle((3, 3, 204, 52), outline=rgb('#C8922E'), width=2); put(im, s, 104, 28, 36, '#F6CC5A'); im.save(T(name))
    for name, s in (('bz_v1', '点心铺'), ('bz_v2', '茶叶店'), ('bz_v3', '剪纸')):
        im, d = pic(58, 200, '#2E2826'); d.rectangle((3, 3, 54, 196), outline=rgb('#C8922E'), width=2); st = 180 // len(s); put(im, s, 29, 10 + (st - 40) // 2, 40, '#F6CC5A', st); im.save(T(name))
    im, d = pic(80, 110, '#D8282A'); d.rectangle((3, 3, 76, 106), outline=rgb('#F6C24A'), width=2)
    d.ellipse((22, 14, 58, 46), fill=rgb('#F6C24A')); d.rectangle((38, 46, 42, 56), fill=rgb('#F6C24A'))
    for x in (30, 40, 50): d.line((x, 16, x, 44), fill=rgb('#D8782A'))
    put(im, '灯会', 40, 80, 30, '#FFF0C8'); im.save(T('bz_post'))
def nanjing():
    import random; R = random.Random(5)
    def grain(im, k=.06):
        p = im.load()
        for y in range(im.height):
            for x in range(im.width):
                if R.random() < .1: p[x, y] = shade(p[x, y], 1 - k)
    im, d = pic(160, 160, '#B4A49E')
    for y in range(0, 160, 20):
        for x in range(0, 160, 40): d.rectangle((x + (y // 20 % 2) * 20, y, x + (y // 20 % 2) * 20 + 39, y + 19), fill=shade(rgb('#B8A49C'), R.choice((.94, 1, 1.05))), outline=rgb('#9C8C88'))
    d.rectangle((70, 0, 89, 160), fill=rgb('#A87468')); grain(im); pass  # nj_walk: not used any more, only drawn so that the others stay the same
    # ground floor: a big shop window between stone piers
    im, d = pic(240, 320, '#C8B89C')
    for y in range(0, 320, 32): d.line((0, y, 240, y), fill=rgb('#AC9C82'), width=2)
    d.rectangle((26, 46, 214, 304), fill=rgb('#3A3230')); d.rectangle((34, 54, 206, 304), fill=rgb('#F8E4B8')); d.rectangle((34, 54, 206, 100), fill=rgb('#5A7486'))
    for x in (38, 96, 152): d.rectangle((x, 58, x + 50, 96), outline=rgb('#8EA8B6'), width=2)
    for x, c in ((56, '#C8504A'), (104, '#3A5A8A'), (150, '#E8B84A')):  # dressed dolls in the window
        d.ellipse((x + 10, 150, x + 24, 168), fill=rgb('#E8C8A8')); d.rectangle((x + 4, 170, x + 30, 222), fill=rgb(c)); d.rectangle((x + 8, 222, x + 15, 282), fill=rgb('#4A3A40')); d.rectangle((x + 19, 222, x + 26, 282), fill=rgb('#4A3A40'))
    d.rectangle((34, 282, 206, 304), fill=rgb('#A8784A')); d.rectangle((14, 28, 226, 44), fill=rgb('#DCCDB0')); d.rectangle((0, 304, 240, 320), fill=rgb('#8E8272')); im.save(T('nj_stone'))
    # brown brick ribs with dark windows; one floor
    im, d = pic(240, 224, '#8E5C44')
    for y in range(0, 224, 8): d.line((0, y, 240, y), fill=rgb('#80503C'))
    for x in (28, 108, 188):
        x -= 4; d.rectangle((x, 0, x + 36, 224), fill=rgb('#3E342E')); d.rectangle((x + 4, 24, x + 32, 150), fill=rgb('#5E7482')); d.rectangle((x + 17, 24, x + 19, 150), fill=rgb('#2E2826')); d.line((x + 4, 80, x + 32, 80), fill=rgb('#2E2826'), width=3); d.rectangle((x + 4, 100, x + 32, 150), fill=rgb('#F2D29A' if x > 100 else '#4E6472'))
        for y in range(160, 216, 14): d.line((x + 4, y, x + 18, y + 10), fill=rgb('#6E6258'), width=2); d.line((x + 32, y, x + 18, y + 10), fill=rgb('#6E6258'), width=2)
    for x in (0, 78, 158, 232): d.rectangle((x, 0, x + 7, 224), fill=rgb('#A87058'))
    pass  # nj_brown: not used any more, only drawn so that the others stay the same
    im, d = pic(224, 236, '#A06C56')
    for y in range(0, 236, 10): d.line((0, y, 224, y), fill=rgb('#94604C'))
    for x in (18, 122): d.rectangle((x, 50, x + 84, 176), fill=rgb('#5E5048')); d.rectangle((x + 5, 55, x + 79, 171), fill=rgb('#A8CCD4')); d.line((x + 42, 55, x + 42, 171), fill=rgb('#5E5048'), width=4); d.rectangle((x + 5, 55, x + 79, 90), fill=rgb('#C8E0E4'))
    pass  # nj_brick2: not used any more, only drawn so that the others stay the same
    # white: tall windows with frames, a small balcony
    im, d = pic(240, 240, '#E6E2D8')
    for y in range(0, 240, 30): d.line((0, y, 240, y), fill=rgb('#D8D2C6'))
    for x in (30, 140):
        d.rectangle((x - 8, 34, x + 78, 206), fill=rgb('#F4F0E8')); d.rectangle((x, 44, x + 70, 190), fill=rgb('#4E5A68')); d.rectangle((x + 33, 44, x + 37, 190), fill=rgb('#E6E2D8')); d.line((x, 90, x + 70, 90), fill=rgb('#E6E2D8'), width=4); d.rectangle((x - 12, 28, x + 82, 38), fill=rgb('#CEC8BC')); d.rectangle((x - 10, 196, x + 80, 206), fill=rgb('#C4BEB2'))
        d.rectangle((x + 40, 94, x + 70, 190), fill=rgb('#F2D29A' if x < 100 else '#5E6C7A'))
        for q in range(x - 6, x + 78, 9): d.line((q, 164, q, 196), fill=rgb('#2E2C34'), width=2)
        d.line((x - 8, 163, x + 78, 163), fill=rgb('#2E2C34'), width=3)
    d.rectangle((0, 0, 240, 10), fill=rgb('#F4F0E8')); d.rectangle((116, 10, 126, 240), fill=rgb('#F4F0E8')); d.line((127, 10, 127, 240), fill=rgb('#CEC8BC'), width=2); im.save(T('nj_white'))
    im, d = pic(240, 336, '#DACDB4')
    for y in range(0, 336, 24):
        d.line((0, y, 240, y), fill=rgb('#CABC9F'))
        for x in range(y // 24 % 2 * 30, 240, 60): d.line((x, y, x, y + 24), fill=rgb('#CABC9F'))
    d.rectangle((0, 0, 14, 336), fill=rgb('#E8DCC6')); d.rectangle((90, 60, 150, 270), fill=rgb('#B8A98E')); d.rectangle((98, 68, 142, 262), fill=rgb('#4E5A64')); d.line((98, 160, 142, 160), fill=rgb('#B8A98E'), width=6); im.save(T('nj_cream'))
    im, d = pic(216, 288, '#2E343C')
    for x in range(0, 216, 54):
        for y in range(0, 288, 72): d.rectangle((x + 3, y + 3, x + 50, y + 68), fill=rgb(R.choice(('#6E94A8', '#84A8B8', '#F2D29A', '#5E8094')))); d.line((x + 8, y + 56, x + 40, y + 10), fill=rgb('#A8C8D4'), width=3)
    pass  # nj_glass: not used any more, only drawn so that the others stay the same
    im, d = pic(48, 60, '#DCE0E4')
    for x in (6, 27): d.rectangle((x, 16, x + 14, 44), fill=rgb('#9AAAB8')); d.line((x, 30, x + 14, 30), fill=rgb('#DCE0E4'))
    d.line((0, 58, 48, 58), fill=rgb('#C4CCD4'), width=2); im.save(T('nj_hotel'))
    # three big posters: a red car in a yellow field, flowers and a perfume bottle, a dancer's scarf; nobody's brand
    im, d = pic(196, 336, '#7AB8E0'); d.ellipse((20, 40, 110, 80), fill=rgb('#F4F8FA')); d.ellipse((90, 60, 190, 96), fill=rgb('#F4F8FA')); d.polygon([(0, 150), (196, 100), (196, 336), (0, 336)], fill=rgb('#E8B44A')); d.polygon([(0, 200), (196, 170), (196, 336), (0, 336)], fill=rgb('#D8923A'))
    d.polygon([(46, 186), (66, 158), (120, 156), (146, 184)], fill=rgb('#A81E22')); d.polygon([(56, 184), (70, 164), (116, 162), (134, 182)], fill=rgb('#3A4A5A')); d.rounded_rectangle((24, 182, 174, 220), 10, fill=rgb('#D8282A'))
    for x in (40, 128): d.ellipse((x, 204, x + 32, 236), fill=rgb('#26262C')); d.ellipse((x + 9, 213, x + 23, 227), fill=rgb('#C4CCD4'))
    d.rectangle((0, 270, 196, 336), fill=rgb('#F6F2EA')); put(im, '新车', 98, 303, 44, '#2E3A4A'); im.save(T('nj_ad1'))
    im, d = pic(196, 408, '#F0A8B8')
    for k in range(46): x = R.randint(-10, 196); y = R.randint(190, 400); r = R.randint(12, 28); d.ellipse((x - r, y - r, x + r, y + r), fill=rgb(R.choice(('#E8506E', '#D8304E', '#F6C8D0', '#F07A92')))); d.ellipse((x - 5, y - 5, x + 5, y + 5), fill=rgb('#F6D266'))
    d.rounded_rectangle((62, 120, 134, 250), 12, fill=rgb('#F8E8D8')); d.rounded_rectangle((70, 160, 126, 242), 8, fill=rgb('#F6C26A')); d.rectangle((84, 88, 112, 120), fill=rgb('#D8A23A')); put(im, '香水', 98, 46, 42, '#8E1E3A'); im.save(T('nj_ad2'))
    im, d = pic(196, 408, '#22304E')
    for k in range(60): x = R.randint(0, 195); y = R.randint(0, 260); d.point((x, y), fill=rgb('#F4F0D8'))
    d.ellipse((60, 60, 150, 150), fill=rgb('#F8EBC0'))
    for k in range(9): d.arc((-60 + k * 9, 150 + k * 7, 200 + k * 9, 330 + k * 9), 190, 350, fill=rgb('#E8646A' if k % 2 else '#F0A0A0'), width=9)
    put(im, '丝巾', 98, 366, 42, '#F6D88A'); im.save(T('nj_ad3'))
    im, d = pic(760, 232, '#17181E'); d.rectangle((0, 0, 760, 8), fill=rgb('#D8482A')); d.rectangle((0, 224, 760, 232), fill=rgb('#D8482A'))
    for cx in (380,): 
        d.rectangle((cx - 34, 10, cx + 34, 222), fill=rgb('#8E98A4')); d.ellipse((cx - 84, 32, cx + 84, 200), fill=rgb('#B8C2CC')); d.ellipse((cx - 68, 48, cx + 68, 184), fill=rgb('#1E3E3A'))
        for k in range(12):
            import math; a = k * math.pi / 6; d.ellipse((cx + math.sin(a) * 56 - 4, 116 - math.cos(a) * 56 - 4, cx + math.sin(a) * 56 + 4, 116 - math.cos(a) * 56 + 4), fill=rgb('#F4F0E8'))
        d.line((cx, 116, cx - 26, 92), fill=rgb('#F4F0E8'), width=7); d.line((cx, 116, cx + 38, 86), fill=rgb('#F4F0E8'), width=5)
    put(im, '手表', 150, 116, 84, '#F08A4A'); put(im, '手表', 610, 116, 84, '#F08A4A'); im.save(T('nj_clockad'))
    for name, s, bg, c in (('nj_v2', '食品商店', '#A81E2A', '#F6E0A0'), ('nj_v3', '衣服鞋子', '#F6F2EA', '#26262C')):
        im, d = pic(72, 300, bg); d.rectangle((3, 3, 68, 296), outline=rgb(c), width=2); put(im, s, 36, 22, 46, c, 68); im.save(T(name))
    im, d = pic(180, 60, '#1E5AA0'); d.rectangle((3, 3, 176, 56), outline=rgb('#F4F0E8'), width=2); put(im, '南京路', 90, 30, 38, '#FFFFFF'); im.save(T('sign_nj'))
    im, d = pic(80, 120, '#1E5AA0'); d.rectangle((3, 3, 76, 116), outline=rgb('#F4F0E8'), width=2); put(im, '外滩', 40, 32, 30, '#FFFFFF'); d.polygon([(40, 58), (60, 82), (46, 82), (46, 106), (34, 106), (34, 82), (20, 82)], fill=rgb('#FFFFFF')); im.save(T('nj_bund'))
    im, d = pic(64, 64, '#E8E4DA'); d.ellipse((3, 3, 60, 60), fill=rgb('#D8282A')); d.rectangle((13, 26, 50, 37), fill=rgb('#FFFFFF')); im.save(T('nj_stop'))
def brickhouse():
    import random; R = random.Random(9)
    stone = lambda w, h: pic(w, h, '#D6CAB2')
    im, d = stone(230, 296)  # arch with a shop door
    for y in range(0, 296, 37): d.line((0, y, 230, y), fill=rgb('#BCB098'), width=2)
    d.pieslice((40, 60, 190, 210), 180, 360, fill=rgb('#A89C86')); d.rectangle((40, 135, 190, 296), fill=rgb('#A89C86')); d.pieslice((50, 70, 180, 200), 180, 360, fill=rgb('#4A2A24')); d.rectangle((50, 135, 180, 296), fill=rgb('#4A2A24'))
    d.rectangle((60, 146, 112, 284), fill=rgb('#F2D29A')); d.rectangle((118, 146, 170, 284), fill=rgb('#F8E2B4')); d.pieslice((62, 82, 168, 188), 190, 350, fill=rgb('#6E8A98')); d.rectangle((60, 138, 170, 146), fill=rgb('#7A4A34')); d.rectangle((60, 216, 170, 220), fill=rgb('#7A4A34')); d.polygon([(104, 60), (126, 60), (122, 84), (108, 84)], fill=rgb('#D8CEB8')); im.save(T('wk_arch'))
    def window(d, x0, y0, x1, y1):
        d.rectangle((x0 - 5, y0 - 5, x1 + 5, y1 + 7), fill=rgb('#D8CEB8')); d.rectangle((x0, y0, x1, y1), fill=rgb('#3A4A52'))
        for k in range(4):
            for q in range(4): a = x0 + 3 + k * (x1 - x0 - 2) // 4; b = y0 + 3 + q * (y1 - y0 - 2) // 4; d.rectangle((a, b, a + (x1 - x0) // 4 - 4, b + (y1 - y0) // 4 - 4), fill=rgb(R.choice(('#C8DCE0', '#B4CCD2', '#DCE8E8', '#A8C0C8'))))
    im, d = stone(230, 216)
    for y in range(0, 216, 36): d.line((0, y, 230, y), fill=rgb('#BCB098'), width=2)
    window(d, 68, 40, 162, 168); im.save(T('wk_stone'))
    im, d = stone(80, 72); d.rectangle((8, 14, 72, 58), outline=rgb('#A89C86'), width=3); im.save(T('wk_plain'))
    im, d = pic(230, 220, '#A85236')
    for y in range(0, 220, 8):
        for x in range(-(y // 8 % 2) * 9, 230, 18): d.rectangle((x, y, x + 16, y + 6), fill=shade(rgb('#AE5638'), R.choice((.86, .94, 1, 1.06))))
    window(d, 66, 44, 164, 176); im.save(T('wk_brick'))
bazaar(); nanjing(); brickhouse()
def yugarden():  # 38-garden.js
    import random, math; R = random.Random(12)
    im, d = pic(160, 160, '#8E9E6A'); p = im.load()  # clear green water: light nets above, plants on the ground
    for y in range(160):
        for x in range(160):
            v = math.sin(x * math.pi / 40 + math.sin(y * math.pi / 40) * 1.6) + math.sin(y * math.pi / 20 + math.sin(x * math.pi / 40) * 2)
            p[x, y] = rgb('#5E7E62') if v < -.7 else rgb('#728C64') if v < .3 else rgb('#8A9E6C')
            if abs(v - .9) < .05: p[x, y] = rgb('#C4D098')
    for k in range(26):
        x, y = R.randint(8, 150), R.randint(14, 154)
        for q in range(-2, 3): d.line((x, y, x + q * 4, y - 9 + abs(q) * 2), fill=rgb('#3E5E3A' if k % 2 else '#4E6E40'), width=2)
    for k in range(12): x, y = R.randint(4, 140), R.randint(4, 154); d.line((x, y, x + 14, y), fill=rgb('#C8DCE4'), width=2)
    im.save(T('yu_pond'))
    im, d = pic(240, 100, '#8E241E')
    for k in range(4):
        x = 6 + k * 59; d.rectangle((x, 6, x + 50, 94), fill=rgb('#A8B8D0')); fret(d, x, 6, x + 50, 50, '#7E1E1A'); fret(d, x, 50, x + 50, 94, '#7E1E1A')
    im.save(T('yu_win'))
    im = Image.new('RGBA', (240, 34), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = rgb('#A82E24') + (255,)
    for x in range(0, 240, 30): d.rectangle((x, 0, x + 3, 33), fill=c); d.rectangle((x + 8, 8, x + 24, 26), outline=c, width=3); d.line((x, 16, x + 30, 16), fill=c, width=3)
    d.rectangle((0, 0, 240, 4), fill=c); d.rectangle((0, 29, 240, 33), fill=c); im.save(T('yu_rail'))
    for n in (1, 2, 3):
        im, d = pic(96, 74, '#8EA070' if n < 3 else '#A4AE84'); c = rgb('#26242A')
        for k in range(20): x, y = R.randint(0, 96), R.randint(0, 74); d.ellipse((x - 5, y - 4, x + 5, y + 4), fill=rgb(R.choice(('#5E7E4A', '#C8D0A0', '#76905A'))))
        if n == 1:
            for y in range(-60, 90, 14): d.line((0, y, 96, y + 60), fill=c, width=4); d.line((0, y + 60, 96, y), fill=c, width=3)
        elif n == 2:
            for x in range(0, 96, 16):
                for y in range(0, 74, 15): d.rectangle((x + 2, y + 2, x + 11, y + 10), outline=c, width=2); d.line((x + 11, y + 6, x + 18, y + 6), fill=c, width=3); d.line((x + 6, y + 10, x + 6, y + 17), fill=c, width=3)
        else:
            for x in range(0, 110, 18):
                for y in range(0, 90, 18): d.ellipse((x - 9, y - 9, x + 9, y + 9), outline=c, width=3); d.line((x - 9, y, x + 9, y), fill=c, width=2)
        d.rectangle((0, 0, 95, 73), outline=c, width=4); im.save(T('yu_lat%d' % n))
    im = Image.new('RGB', (208, 208), rgb('#EDE6D6')); d = ImageDraw.Draw(im)  # the moon door
    d.ellipse((6, 18, 202, 206), fill=rgb('#6A6E70')); d.rectangle((34, 4, 174, 60), fill=rgb('#7A7E80')); d.rectangle((70, 10, 138, 32), fill=rgb('#8E9294'), outline=rgb('#4E5254'), width=2); put(im, '玉玲珑', 104, 21, 16, '#3A3E40')
    d.ellipse((28, 38, 180, 190), fill=rgb('#2A1A16')); d.ellipse((34, 44, 174, 184), fill=rgb('#8E3A20')); d.rectangle((62, 170, 146, 208), fill=rgb('#5E241A')); d.rectangle((66, 46, 142, 208), fill=rgb('#6E2418')); d.rectangle((74, 60, 134, 124), fill=rgb('#C8DCE4'))
    fret(d, 74, 60, 104, 92, '#6E2418'); fret(d, 104, 60, 134, 92, '#6E2418'); fret(d, 74, 92, 104, 124, '#6E2418'); fret(d, 104, 92, 134, 124, '#6E2418')
    d.rectangle((74, 132, 134, 146), outline=rgb('#A85A34'), width=2); d.rectangle((74, 154, 134, 200), outline=rgb('#A85A34'), width=2); d.ellipse((92, 164, 116, 190), outline=rgb('#A85A34'), width=3)
    for x in (44, 150): d.line((x + 6, 80, x + 6, 148), fill=rgb('#C87A44'), width=3); [d.ellipse((x + 1, y, x + 13, y + 9), outline=rgb('#C87A44'), width=2) for y in (84, 104, 124)]
    im.save(T('yu_moon'))
    im, d = pic(360, 320, '#F4F0E8')  # the gate house: carved grey stone, a board, an arch with a dark door
    d.rectangle((0, 0, 360, 112), fill=rgb('#A4A69C'))
    for a, b in ((8, 34), (76, 104)):
        for x in (8, 130, 252): d.rectangle((x, a, x + 100, b), outline=rgb('#7E8078'), width=2); d.ellipse((x + 40, a + 5, x + 60, b - 5), fill=rgb('#6E7068'))
    d.rectangle((90, 40, 270, 72), fill=rgb('#B4B6AC'), outline=rgb('#7E8078'), width=2); put(im, '豫园', 180, 56, 24, '#5E6058')
    for x in (20, 290): d.rectangle((x, 42, x + 50, 70), fill=rgb('#C8B98E'), outline=rgb('#7E8078'), width=2); [d.line((x + 6 + k * 8, 66, x + 12 + k * 8, 48), fill=rgb('#8E7E5A'), width=2) for k in range(5)]
    d.rectangle((108, 118, 252, 148), fill=rgb('#1E1E22')); put(im, '江南园林', 180, 133, 24, '#E8B23A')
    d.pieslice((112, 156, 248, 292), 180, 360, fill=rgb('#8A9A84')); d.rectangle((112, 223, 248, 320), fill=rgb('#8A9A84')); d.pieslice((126, 170, 234, 278), 180, 360, fill=rgb('#1E2026')); d.rectangle((126, 223, 234, 320), fill=rgb('#1E2026')); d.line((180, 172, 180, 320), fill=rgb('#34363E'), width=3)
    for x in (168, 192): d.ellipse((x - 5, 246, x + 5, 256), fill=rgb('#A8823A'))
    for x in (30, 270): d.rectangle((x, 220, x + 60, 256), fill=rgb('#C4BEA8'), outline=rgb('#8E9088'), width=3); d.line((x + 10, 244, x + 50, 232), fill=rgb('#8E9088'), width=3)
    im.save(T('yu_arch'))
yugarden()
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
def jingan():  # Jing'an Temple, after photos
    import random, math; R = random.Random(21)
    def clear(w, h): im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)
    def blocks(d, w, h, c, bw=40, bh=20):
        for y in range(0, h, bh):
            for x in range(-(y // bh % 2) * (bw // 2), w, bw): d.rectangle((x, y, x + bw - 1, y + bh - 1), fill=shade(rgb(c), R.choice((.95, .98, 1, 1.03))), outline=shade(rgb(c), .86))
    im, d = pic(160, 160, '#C2B49A'); blocks(d, 160, 160, '#C6B89E'); im.save(T('ja_stone'))
    im, d = pic(160, 160, '#A89E94'); blocks(d, 160, 160, '#ACA298', 80, 40)
    for k in range(260): d.point((R.randint(0, 159), R.randint(0, 159)), fill=rgb('#968C82'))
    im.save(T('ja_floor'))
    im, d = pic(160, 32, '#CFC8BA'); d.rectangle((0, 0, 160, 5), fill=rgb('#E8E2D6')); d.rectangle((0, 27, 160, 32), fill=rgb('#A8A092')); im.save(T('ja_step'))
    # a closed arch: pale stone round it, a red lattice door inside
    im, d = clear(168, 200); d.pieslice((0, 0, 167, 167), 180, 360, fill=rgb('#DDD2BC')); d.rectangle((0, 84, 167, 199), fill=rgb('#DDD2BC'))
    d.pieslice((14, 14, 153, 153), 180, 360, fill=rgb('#3A1A16')); d.rectangle((14, 84, 153, 199), fill=rgb('#3A1A16'))
    for x in (22, 88):
        d.rectangle((x, 72, x + 57, 199), fill=rgb('#8E2E22')); d.rectangle((x + 6, 78, x + 51, 146), fill=rgb('#F0C070'))
        for q in range(x + 6, x + 52, 9): d.line((q, 78, q, 146), fill=rgb('#6E1E18'), width=3)
        for q in range(78, 147, 11): d.line((x + 6, q, x + 51, q), fill=rgb('#6E1E18'), width=3)
        d.rectangle((x + 8, 156, x + 49, 190), outline=rgb('#C8782E'), width=3)
    for a in range(20, 170, 20): d.line((84 - math.cos(math.radians(a)) * 70, 84 - math.sin(math.radians(a)) * 70, 84 - math.cos(math.radians(a)) * 83, 84 - math.sin(math.radians(a)) * 83), fill=rgb('#B8AC94'), width=2)
    im.save(T('ja_arch'))
    # the two corners over the open way through, so that it becomes an arch
    im, d = clear(216, 80); d.rectangle((0, 0, 216, 80), fill=rgb('#DDD2BC')); d.ellipse((8, 8, 207, 207), fill=(0, 0, 0, 0)); d.arc((4, 4, 211, 211), 180, 360, fill=rgb('#B8AC94'), width=4); im.save(T('ja_span'))
    # white stone railing with little lotus heads
    im, d = clear(160, 60)
    for x in (0, 80): 
        d.rectangle((x + 2, 14, x + 13, 60), fill=rgb('#F4F2EC')); d.rectangle((x + 10, 14, x + 13, 60), fill=rgb('#CBC7BC')); d.ellipse((x + 1, 0, x + 14, 14), fill=rgb('#F4F2EC'))
        d.rectangle((x + 14, 20, x + 81, 27), fill=rgb('#F4F2EC')); d.rectangle((x + 14, 27, x + 81, 29), fill=rgb('#CBC7BC')); d.rectangle((x + 14, 40, x + 81, 60), fill=rgb('#E8E4DA')); d.rectangle((x + 22, 45, x + 73, 55), outline=rgb('#BDB8AC'), width=2)
        d.rectangle((x + 42, 27, x + 52, 40), fill=rgb('#DEDACF'))
    im.save(T('ja_rail'))
    # dark red wood with lattice windows, one bay
    im, d = pic(200, 176, '#5E241C'); d.rectangle((0, 0, 14, 176), fill=rgb('#7E3024')); d.rectangle((186, 0, 200, 176), fill=rgb('#7E3024'))
    for x in (20, 74, 128):
        d.rectangle((x, 18, x + 51, 168), fill=rgb('#7A2C20')); d.rectangle((x + 6, 24, x + 45, 112), fill=rgb('#E8AE5E'))
        for q in range(x + 6, x + 46, 8): d.line((q, 24, q, 112), fill=rgb('#5A1A14'), width=2)
        for q in range(24, 113, 11): d.line((x + 6, q, x + 45, q), fill=rgb('#5A1A14'), width=2)
        d.rectangle((x + 7, 122, x + 44, 160), outline=rgb('#A85A2C'), width=2)
    d.rectangle((0, 0, 200, 12), fill=rgb('#A8782A'))
    for x in range(4, 200, 16): d.rectangle((x, 3, x + 7, 9), fill=rgb('#E8B84A'))
    im.save(T('ja_win'))
    # great hall: tall doors
    im, d = pic(224, 304, '#6A241C'); d.rectangle((0, 0, 224, 46), fill=rgb('#8A5A24'))
    for x in range(0, 224, 28): d.rectangle((x + 4, 6, x + 23, 22), fill=rgb('#E0AE3A')); d.rectangle((x + 8, 24, x + 19, 40), fill=rgb('#C88A2A'))
    for x in (8, 78, 148):
        d.rectangle((x, 54, x + 66, 304), fill=rgb('#8A2E22')); d.rectangle((x + 8, 62, x + 58, 200), fill=rgb('#E8A850'))
        for q in range(-140, 60, 13): d.line((x + 8, 62 + q + 70, x + 58, 112 + q + 70), fill=rgb('#5E1C16'), width=2) if 62 <= 62 + q + 70 and 112 + q + 70 <= 200 else None; d.line((x + 58, 62 + q + 70, x + 8, 112 + q + 70), fill=rgb('#5E1C16'), width=2) if 62 <= 62 + q + 70 and 112 + q + 70 <= 200 else None
        d.rectangle((x + 8, 62, x + 58, 200), outline=rgb('#D8982E'), width=3); d.rectangle((x + 8, 212, x + 58, 290), outline=rgb('#D8982E'), width=3); d.ellipse((x + 20, 234, x + 46, 268), outline=rgb('#D8982E'), width=3)
    im.save(T('ja_door'))
    # through the open middle door: the big silver Buddha in candle light
    im, d = pic(224, 304, '#3A1410')
    for x in (0, 206): d.rectangle((x, 0, x + 18, 304), fill=rgb('#8A2E22'))
    d.rectangle((0, 0, 224, 24), fill=rgb('#A8782A')); d.ellipse((30, 30, 194, 214), fill=rgb('#8A5418')); d.ellipse((40, 40, 184, 204), fill=rgb('#C88A2A')); d.ellipse((52, 52, 172, 192), fill=rgb('#6E2A18'))
    S1, S2, S3 = rgb('#E4E8EC'), rgb('#BCC4CC'), rgb('#8E98A4')
    d.ellipse((38, 172, 186, 226), fill=S2); d.polygon([(74, 122), (150, 122), (166, 204), (58, 204)], fill=S1); d.polygon([(126, 122), (150, 122), (166, 204), (138, 204)], fill=S2)
    d.line((92, 124, 130, 196), fill=S3, width=4); d.ellipse((88, 66, 136, 124), fill=S1); d.pieslice((86, 58, 138, 106), 180, 360, fill=S3); d.ellipse((102, 48, 122, 68), fill=S3)
    for x in (98, 116): d.line((x, 96, x + 9, 96), fill=rgb('#4A525C'), width=2)
    d.line((106, 112, 118, 112), fill=rgb('#4A525C'), width=2); d.ellipse((92, 178, 132, 200), fill=S1, outline=S3, width=2)
    for x in range(34, 186, 22): d.pieslice((x, 206, x + 26, 250), 180, 360, fill=rgb('#F0C04A'), outline=rgb('#A8701E'))
    d.rectangle((26, 230, 198, 304), fill=rgb('#A82A20')); d.rectangle((26, 230, 198, 238), fill=rgb('#E8B84A'))
    for x in (46, 78, 146, 178): d.rectangle((x - 3, 212, x + 3, 230), fill=rgb('#E8503A')); d.rectangle((x - 2, 204, x + 2, 211), fill=rgb('#FFE890'))
    put(im, '佛', 112, 270, 34, '#F6D266'); im.save(T('ja_buddha'))
    im, d = pic(96, 40, '#4A2018')  # brackets under a roof
    for x in range(0, 96, 24): d.polygon([(x + 2, 2), (x + 22, 2), (x + 17, 16), (x + 7, 16)], fill=rgb('#D8A23A')); d.rectangle((x + 8, 16, x + 15, 30), fill=rgb('#A8702A')); d.rectangle((x + 4, 9, x + 19, 12), fill=rgb('#8A3A24'))
    d.rectangle((0, 34, 96, 40), fill=rgb('#8A5A24')); im.save(T('ja_eave'))
    im, d = pic(96, 96, '#C8902A')  # gold tiers with small niches
    for y in range(0, 96, 24):
        d.rectangle((0, y, 96, y + 4), fill=rgb('#F8DC7A')); d.rectangle((0, y + 20, 96, y + 23), fill=rgb('#94641A'))
        for x in range(0, 96, 24): d.rectangle((x + 5, y + 7, x + 18, y + 19), fill=rgb('#E8B43C')); d.rectangle((x + 9, y + 10, x + 14, y + 19), fill=rgb('#8A5A18'))
    im.save(T('ja_tier'))
    im, d = pic(96, 48, '#C08A28')  # lotus petals
    for x in (-24, 0, 24, 48, 72): d.ellipse((x + 13, 4, x + 35, 60), fill=rgb('#D8A032'), outline=rgb('#8E5E18'), width=2)
    for x in (0, 24, 48, 72): d.ellipse((x, -8, x + 23, 40), fill=rgb('#F2C850'), outline=rgb('#94641A'), width=2)
    im.save(T('ja_lotus'))
    im, d = clear(120, 120); d.ellipse((0, 0, 119, 119), fill=rgb('#7E3024')); d.ellipse((9, 9, 110, 110), fill=rgb('#F0BE6A'))  # round window
    for q in range(-40, 160, 20): d.line((q, 9, q, 110), fill=rgb('#7E3024'), width=3) if 14 < q < 106 else None; d.line((14, q, 106, q), fill=rgb('#7E3024'), width=3) if 14 < q < 106 else None
    m = Image.new('L', (120, 120), 0); ImageDraw.Draw(m).ellipse((0, 0, 119, 119), fill=255); im.putalpha(m); im.save(T('ja_round'))
    for name, s, w, h, z, bg in (('ja_sign', '静安寺', 264, 84, 62, '#1E1A1C'), ('ja_hall', '大雄宝殿', 288, 76, 52, '#1C2A4A'), ('ja_burn', '福慧宝鼎', 200, 60, 40, '#33403E')):
        im, d = pic(w, h, bg); d.rectangle((3, 3, w - 4, h - 4), outline=rgb('#E0AE3A'), width=4 if name != 'ja_burn' else 0); put(im, s, w // 2, h // 2, z, '#F6D266'); im.save(T(name))
    im, d = pic(64, 256, '#C9C3B6'); put(im, '正法久住', 32, 20, 44, '#4A3A24', 56); im.save(T('ja_pillar'))
    # the city behind: blue-green glass in a copper frame, plain copper, white flats, red panels
    im, d = pic(160, 120, '#2E7E8E')
    for x in range(0, 160, 40):
        for y in range(0, 120, 40): d.rectangle((x + 2, y + 2, x + 37, y + 37), fill=rgb(R.choice(('#3E9CAA', '#2E8494', '#54B0BA', '#24707E'))))
    d.rectangle((0, 112, 160, 120), fill=rgb('#B8783E')); im.save(T('ja_teal'))
    im, d = pic(80, 80, '#C88A52')
    for x in range(0, 80, 20): d.line((x, 0, x, 80), fill=rgb('#9E6434'), width=2); d.line((0, x, 80, x), fill=rgb('#9E6434'), width=2)
    im.save(T('ja_copper'))
    im, d = pic(160, 60, '#E4E4E2')
    for x in (10, 90): d.rectangle((x, 12, x + 28, 44), fill=rgb('#5A6672')); d.line((x + 14, 12, x + 14, 44), fill=rgb('#E4E4E2'), width=2); d.rectangle((x + 40, 18, x + 58, 40), fill=rgb('#7A8692')); d.rectangle((x + 40, 44, x + 56, 53), fill=rgb('#B8BABC'))
    d.line((0, 58, 160, 58), fill=rgb('#C4C6C8'), width=2); im.save(T('ja_flat'))
    im, d = pic(160, 80, '#C8483A')
    for y in range(0, 80, 10): d.line((0, y, 160, y), fill=rgb('#B03C30')); 
    for y in range(0, 80, 20): d.line((y * 2 % 80, y, y * 2 % 80, y + 20), fill=rgb('#A8362C')); d.line((y * 2 % 80 + 80, y, y * 2 % 80 + 80, y + 20), fill=rgb('#A8362C'))
    im.save(T('ja_red'))
jingan()

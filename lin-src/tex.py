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

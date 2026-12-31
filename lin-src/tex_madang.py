# python tex_madang.py : draws the pictures of Madang Road, the glass arcade and the cafe lane (38-madang.js) into tex/.
# All names on shops are plain words, nobody's brand
import os, random, math
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__)); T = lambda n: os.path.join(here, 'tex', n + '.png'); R = random.Random(12)
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in c)
def pic(w, h, c): im = Image.new('RGB', (w, h), rgb(c)); return im, ImageDraw.Draw(im)
def put(im, s, x, y, size, c, step=None, down=0):
    f = ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc', size); step = step or size + 4
    for k, ch in enumerate(s):
        o = (k - (len(s) - 1) / 2) * step; m = Image.new('L', im.size, 0)
        ImageDraw.Draw(m).text((x + (0 if down else o), y + (o if down else 0)), ch, 255, f, anchor='mm'); im.paste(rgb(c), (0, 0), m.point(lambda v: 255 if v > 120 else 0))
# grey brick, a double red band every 3 metres (3 x 3 metres)
def bricks(w=160, h=160, bands=((34, 42), (50, 58))):
    im, d = pic(w, h, '#6E7276')
    for y in range(0, h, 8):
        red = any(a <= y % 160 < b for a, b in bands)
        for x in range(-(y // 8 % 2) * 10, w, 20): d.rectangle((x, y, x + 18, y + 6), fill=shade(rgb('#B0573E' if red else '#8C9196'), R.choice((.88, .95, 1, 1.05))))
    return im, d
im, d = bricks(); im.save(T('xt_brick'))
STONE = '#D6CDB9'; DARK = '#24262A'
def pane(d, x0, y0, x1, y1, nx, ny, lit):
    d.rectangle((x0, y0, x1, y1), fill=rgb(DARK)); w = (x1 - x0) / nx; h = (y1 - y0) / ny
    for i in range(nx):
        for j in range(ny): c = rgb('#F2C67A' if lit and (i + j) % 3 else '#9CB6BE' if (i * 2 + j) % 3 else '#B8CCD0'); d.rectangle((x0 + i * w + 2, y0 + j * h + 2, x0 + (i + 1) * w - 2, y0 + (j + 1) * h - 2), fill=c)
# a window with black bars in a stone frame; one with a round stone top
im, d = bricks(); d.rectangle((34, 22, 126, 134), fill=rgb(STONE)); d.rectangle((28, 134, 132, 142), fill=rgb('#B8AE9A')); d.rectangle((28, 16, 132, 24), fill=rgb('#E4DCCA')); pane(d, 44, 32, 116, 130, 4, 5, 0); d.line((80, 32, 80, 130), fill=rgb(DARK), width=5); im.save(T('xt_win'))
im, d = bricks(); d.pieslice((32, 8, 128, 76), 180, 360, fill=rgb('#E4DCCA')); d.pieslice((44, 20, 116, 70), 180, 360, fill=rgb('#B0573E')); d.rectangle((36, 42, 124, 136), fill=rgb(STONE)); d.rectangle((30, 136, 130, 143), fill=rgb('#B8AE9A')); pane(d, 48, 50, 112, 130, 4, 4, 1); d.line((80, 50, 80, 130), fill=rgb(DARK), width=5); im.save(T('xt_win2'))
# smaller stone houses of the cafe lane: warm brown-grey brick
im, d = pic(160, 160, '#8A7462')
for y in range(0, 160, 8):
    for x in range(-(y // 8 % 2) * 10, 160, 20): d.rectangle((x, y, x + 18, y + 6), fill=shade(rgb('#A08A76'), R.choice((.88, .95, 1, 1.05))))
d.rectangle((40, 26, 120, 132), fill=rgb('#CFC2AC')); pane(d, 48, 34, 112, 128, 2, 3, 0); im.save(T('xt_brown'))
# shops of the arcade, 4 x 3.2 metres: black folding doors, lattice above, warm shelves
def shop(name, s, glow, things, bg=DARK, col='#F6E2B4'):
    im, d = pic(160, 128, bg); d.rectangle((0, 0, 160, 5), fill=rgb(STONE)); put(im, s, 80, 18, 19, col, 28)
    for x in range(4, 156, 38):
        d.rectangle((x, 32, x + 36, 52), fill=rgb('#8EA89A')); d.line((x, 32, x + 36, 52), fill=rgb(DARK), width=3); d.line((x, 52, x + 36, 32), fill=rgb(DARK), width=3); d.rectangle((x, 32, x + 36, 52), outline=rgb(DARK), width=2)
    for x in range(4, 156, 38):
        d.rectangle((x + 2, 56, x + 34, 127), fill=rgb(glow)); d.rectangle((x + 2, 108, x + 34, 127), fill=shade(rgb(glow), .72))
        if x == 80: d.rectangle((x + 4, 60, x + 32, 127), fill=shade(rgb(glow), 1.08)); d.rectangle((x + 6, 90, x + 8, 100), fill=rgb('#C8963A')); continue
        for y in (78, 100):
            d.rectangle((x + 2, y, x + 34, y + 2), fill=rgb('#7A5636'))
            for q in range(4):
                c = rgb(R.choice(things)); h = R.randint(7, 14); d.rectangle((x + 5 + q * 7, y - h, x + 9 + q * 7, y - 1), fill=c); d.rectangle((x + 6 + q * 7, y - h - 2, x + 8 + q * 7, y - h), fill=shade(c, .6))
        d.line((x + 18, 56, x + 18, 108), fill=rgb(DARK), width=2)
    im.save(T(name))
shop('sh_x1', '香水', '#F6D9A0', ('#D88A5A', '#F4EDE0', '#C8503E', '#E8B84A')); shop('sh_x2', '蜡烛', '#F2C684', ('#F4EDE0', '#8E3A2A', '#5E7A5A', '#E8D8B8')); shop('sh_x3', '香皂', '#F8E4BC', ('#9AC0B0', '#E8A8B0', '#F0D890', '#B0A0C8'))
shop('sh_x4', '茶叶', '#F0CC8E', ('#3E6A4A', '#8A5A34', '#C8323A', '#D8B04A')); shop('sh_x5', '冰淇淋', '#FBE6CC', ('#F0A0B0', '#F6E6A0', '#8E5A3A', '#A8D8B8'), '#7E1E26'); shop('sh_x6', '餐厅', '#F2C27A', ('#7A2E22', '#3E5A3A', '#E8D8B0', '#C8963A'), '#2E2A26')
# the red way into a shop, 3 x 4 metres
im, d = pic(120, 160, '#D41F2C'); d.rectangle((14, 14, 105, 159), fill=rgb('#3A2A22')); d.rectangle((18, 18, 101, 159), fill=rgb('#F4CE92')); d.rectangle((18, 18, 101, 34), fill=rgb('#FFF0CC')); d.rectangle((58, 34, 62, 159), fill=rgb(DARK)); d.rectangle((18, 34, 101, 37), fill=rgb(DARK))
for x, c in ((26, '#F4F2EC'), (38, '#9AB0A0'), (72, '#C8A88A'), (86, '#4A5A72')): d.polygon([(x - 5, 76), (x + 7, 76), (x + 9, 112), (x - 7, 112)], fill=rgb(c)); d.line((x + 1, 70, x + 1, 76), fill=rgb(DARK))
d.rectangle((20, 68, 56, 70), fill=rgb('#8A6A46')); d.rectangle((64, 68, 100, 70), fill=rgb('#8A6A46')); im.save(T('sh_xred'))
# a round red sign with a flower of five petals (own drawing), corners are brick
im, d = pic(80, 80, '#8C9196'); d.ellipse((0, 0, 79, 79), fill=rgb('#D41F2C'))
for k in range(5): a = k * 1.2566 - 1.57; x, y = 40 + math.cos(a) * 15, 40 + math.sin(a) * 15; d.ellipse((x - 11, y - 11, x + 11, y + 11), fill=rgb('#FFFFFF'))
d.ellipse((32, 32, 48, 48), fill=rgb('#D41F2C')); im.save(T('sign_xround'))
# big white letters on brick, 6 x 3 metres
im, d = bricks(320, 160); put(im, '上海', 160, 82, 120, '#FFFFFF', 140); im.save(T('sign_xbig'))
def plate(name, s, w, h, size, bg, col, edge, step=None, down=0):
    im, d = pic(w, h, bg); d.rectangle((0, 0, w - 1, h - 1), outline=rgb(edge), width=3); put(im, s, w // 2, h // 2, size, col, step, down); im.save(T(name))
plate('sign_xarc', '拱廊', 240, 60, 42, DARK, '#F6DCA0', '#C8922E', 80)
plate('sign_madang', '马当路', 180, 60, 40, '#1E5AA0', '#FFFFFF', '#F4F0E8', 46)
for n, s, bg, col in (('1', '香水', DARK, '#FFF0C8'), ('2', '蜡烛', '#F4E8C8', '#5A3A22'), ('3', '香皂', DARK, '#FFFFFF'), ('4', '茶叶', '#8E1E28', '#F6DCA0'), ('5', '咖啡', DARK, '#F2B45A'), ('6', '面包', '#F4E8C8', '#8A3A1E')): plate('sign_x' + n, s, 80, 80, 32, bg, col, '#15161A', 36)
# standing boards: ice cream with red and white stripes; coffee and burger; a menu
im, d = pic(80, 120, '#C8283A')
for y in range(0, 120, 12): d.rectangle((0, y, 80, y + 4), fill=rgb('#F4EDE0'))
d.rectangle((9, 9, 70, 110), fill=rgb('#4A8A72')); d.rectangle((13, 13, 66, 106), fill=rgb('#F6E6BC')); d.polygon([(30, 72), (50, 72), (40, 102)], fill=rgb('#C88A46'))
for x, y, c in ((33, 64, '#F0A0B0'), (47, 64, '#8E5A3A'), (40, 52, '#F6D878')): d.ellipse((x - 10, y - 10, x + 10, y + 10), fill=rgb(c))
put(im, '冰淇淋', 40, 27, 15, '#B4202E', 17); im.save(T('sign_xice'))
im, d = pic(80, 120, '#1E2226'); d.rectangle((6, 6, 73, 108), fill=rgb('#F2EFE2')); put(im, '早餐', 40, 24, 24, '#2E7A4E', 28); put(im, '35元', 40, 50, 17, '#C8501E', 17); d.ellipse((14, 72, 42, 88), fill=rgb('#D8923E')); d.rectangle((14, 82, 42, 88), fill=rgb('#4E8E3E')); d.rectangle((14, 88, 42, 93), fill=rgb('#6E3A22')); d.rectangle((14, 93, 42, 98), fill=rgb('#D8923E')); d.rectangle((50, 72, 66, 98), fill=rgb('#5A3A2A')); d.rectangle((48, 68, 68, 73), fill=rgb('#FFFFFF')); im.save(T('sign_xmenu'))
im, d = pic(80, 120, '#F4F2EA'); d.rectangle((0, 0, 79, 119), outline=rgb('#2E3238'), width=3); put(im, '菜单', 40, 20, 22, '#2E3238', 26); [d.rectangle((14, y, 14 + R.randint(24, 40), y + 3), fill=rgb('#8A8E92')) or d.rectangle((60, y, 66, y + 3), fill=rgb('#C8323A')) for y in range(40, 108, 10)]; im.save(T('sign_xlist'))
# glass roof with leaves behind it
im, d = pic(160, 160, '#A8CCDC')
for k in range(130): x, y, r = R.randint(-8, 164), R.randint(-8, 164), R.randint(4, 11); d.ellipse((x, y, x + r * 1.4, y + r), fill=rgb(R.choice(('#8EC0A0', '#9CCAA8', '#B8D8E4', '#C8E2EA', '#94C48E'))))
for k in (0, 80): d.rectangle((k, 0, k + 3, 160), fill=rgb('#3E4A54')); d.rectangle((0, k, 160, k + 3), fill=rgb('#3E4A54'))
im.save(T('xt_glass'))
# red marble waves, the sculpture on the cafe lane
im, d = pic(240, 240, '#E8465E')
for k in range(-6, 30):
    pts = [(x, k * 11 + 9 * math.sin(x / 19 + k * .5) + 6 * math.sin(x / 8.5 + k)) for x in range(0, 244, 4)]; d.line(pts, fill=rgb(('#FFC8CC', '#C01E3A', '#F87A88')[k % 3]), width=3)
im.save(T('xt_swirl'))
# flats behind the street: beige with green-blue windows and round balconies (4 x 3 metres)
for n, wall, line, glass in (('xt_flats', '#D8B48C', '#EAD6B8', '#5E9EB8'), ('xt_flats2', '#C4A088', '#E8E0D0', '#4EA0A8')):
    im, d = pic(160, 120, wall); d.rectangle((0, 108, 160, 116), fill=rgb(line)); d.rectangle((14, 26, 62, 82), fill=rgb(line)); d.rectangle((18, 30, 58, 78), fill=rgb(glass)); d.rectangle((37, 30, 39, 78), fill=rgb(line)); d.rectangle((82, 18, 150, 100), fill=rgb('#4A5E6A')); d.rectangle((86, 22, 146, 64), fill=rgb(glass)); d.rectangle((78, 66, 154, 102), fill=rgb('#A8D4DA')); d.rectangle((78, 64, 154, 69), fill=rgb(line)); [d.rectangle((x, 66, x + 1, 102), fill=rgb(line)) for x in range(78, 156, 15)]; im.save(T(n))

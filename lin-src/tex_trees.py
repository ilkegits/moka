# python tex_trees.py : draws the pictures of Suzhou Creek's walkway, the cream towers beside it and 1000 Trees (38-trees.js)
# into tex/, after ilkem's photos of 1 January 2027. Shop names are plain words, nobody's brand
import os, random
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__)); T = lambda n: os.path.join(here, 'tex', n + '.png'); R = random.Random(41)
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def pic(w, h, c): im = Image.new('RGB', (w, h), rgb(c)); return im, ImageDraw.Draw(im)
def put(im, s, x, y, size, c, step=None, down=0):
    f = ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc', size); step = step or size + 4
    for k, ch in enumerate(s):
        o = (k - (len(s) - 1) / 2) * step; m = Image.new('L', im.size, 0)
        ImageDraw.Draw(m).text((x + (0 if down else o), y + (o if down else 0)), ch, 255, f, anchor='mm'); im.paste(rgb(c), (0, 0), m.point(lambda v: 255 if v > 120 else 0))
def glass(d, x0, y0, x1, y1, c, hi, bars=1):
    d.rectangle((x0, y0, x1, y1), fill=rgb(c)); w = x1 - x0
    for y in range(y0, y0 + (y1 - y0) // 2): d.line((x0, y, x0 + max(0, int(w * .55) - (y - y0)), y), fill=rgb(hi))
    for k in range(1, bars + 1): x = x0 + (w * k) // (bars + 1); d.line((x, y0, x, y1), fill=rgb('#20262C'), width=2)

# ---- 1000 Trees: slabs of grey stone in bands, dark windows as high as the floor. One bay is 4.4 x 3.6 m
GREY = ['#8C9494', '#7C8688', '#9AA09C', '#6E7A7E', '#868E8C', '#A2A6A0']
for n, wins in (('tt_stone', [(14, 62), (104, 124)]), ('tt_stone2', [(30, 50), (78, 142)])):
    im, d = pic(176, 144, '#848C8C')
    for y in range(0, 144, 18):
        x = -R.randrange(40)
        while x < 176: w = R.randrange(34, 70); d.rectangle((x, y, x + w, y + 17), fill=rgb(R.choice(GREY))); x += w + 1
        d.line((0, y, 175, y), fill=rgb('#6A7274'))
    for a, b in wins: d.rectangle((a - 3, 10, b + 3, 133), fill=rgb('#262C32')); glass(d, a, 13, b, 130, '#3E5468', '#5E7C92', 1 if b - a < 30 else 3); d.line((a, 50, b, 50), fill=rgb('#20262C'), width=3)
    d.rectangle((0, 138, 175, 143), fill=rgb('#7A5644')); im.save(T(n))
# the pale concrete of columns and bowls, cast in thin layers
im, d = pic(64, 64, '#C6C0B2')
for y in range(0, 64, 4):
    c = R.choice(['#CFC9BC', '#BEB8A8', '#D6D0C4', '#C2BCAE']); d.rectangle((0, y, 63, y + 2), fill=rgb(c)); d.line((0, y + 3, 63, y + 3), fill=rgb('#A39C8C'))
    for k in range(5): x = R.randrange(60); d.line((x, y + 1, x + 5, y + 1), fill=rgb('#DAD5CA'))
im.save(T('tt_rib'))
# the way in: dark frames, glass, the words for shopping centre entrance on the panes, doors in the middle. 8.8 x 5.4 m
im, d = pic(352, 216, '#22282E')
for k in range(8):
    x = 6 + k * 43; glass(d, x, 30, x + 38, 84, '#56788E', '#7C9EB2', 0); glass(d, x, 90, x + 38, 210, '#41606F' if k in (3, 4) else '#4E6E82', '#7292A4', 0)
put(im, '商场入口', 176, 58, 40, '#EAF2F4', 86)
d.rectangle((132, 104, 219, 215), fill=rgb('#1A1E22')); d.rectangle((140, 110, 173, 215), fill=rgb('#F2D08A')); d.rectangle((178, 110, 211, 215), fill=rgb('#F6DCA0'))
for x in (150, 190): d.rectangle((x, 138, x + 11, 176), fill=rgb('#B88A4A')); d.rectangle((x + 2, 128, x + 9, 137), fill=rgb('#8E6636'))
im.save(T('front_trees'))
# a small bakery next to it
im, d = pic(120, 128, '#22262A'); glass(d, 6, 28, 113, 122, '#6E4E34', '#8E6A46', 2); d.rectangle((6, 66, 113, 70), fill=rgb('#C89A5A')); d.rectangle((6, 98, 113, 102), fill=rgb('#C89A5A'))
for y in (58, 90):
    for x in range(14, 106, 17): d.ellipse((x, y, x + 12, y + 9), fill=rgb(R.choice(['#E8B060', '#D8924A', '#F2CC88'])))
put(im, '面包', 60, 14, 20, '#F6E2B8', 26); im.save(T('sh_tbread'))

# ---- the cream towers: bay windows with green glass, loggias, air conditioners on ledges, some washing. 4 x 3 m
def wall():
    im, d = pic(160, 120, '#E6D8C2')
    for k in range(70): x, y = R.randrange(158), R.randrange(120); d.line((x, y, x + 4, y), fill=rgb(R.choice(['#DECFB6', '#EDE1CE'])))
    return im, d
im, d = wall()
d.rectangle((6, 22, 78, 88), fill=rgb('#F4ECDE')); glass(d, 10, 26, 74, 84, '#3E6E74', '#7FB0B0', 2); d.rectangle((2, 89, 82, 95), fill=rgb('#CDBBA0'))
d.rectangle((94, 30, 124, 78), fill=rgb('#F4ECDE')); glass(d, 97, 33, 121, 75, '#4A7A7E', '#86B4B2', 1)
d.rectangle((130, 74, 156, 96), fill=rgb('#CFC9BE')); d.ellipse((136, 77, 152, 93), fill=rgb('#9A9C9C')); d.rectangle((128, 97, 158, 100), fill=rgb('#B4A48C'))
d.rectangle((0, 112, 159, 119), fill=rgb('#D2C2A8')); im.save(T('tt_flat'))
im, d = wall() # a round bay: glass all the way round, thin white ledges. 4 x 3 m
d.rectangle((0, 24, 159, 92), fill=rgb('#F4ECDE'))
for k in range(4): glass(d, 3 + k * 40, 28, 37 + k * 40, 88, ['#3E6E74', '#4E8086', '#457478', '#568A8C'][k], '#8ABAB8', 0); d.line((3 + k * 40, 62, 37 + k * 40, 62), fill=rgb('#DDE4DE'), width=2)
d.rectangle((0, 93, 159, 99), fill=rgb('#FBF6EA')); d.rectangle((0, 110, 159, 119), fill=rgb('#CDBBA0'))
for k, c in enumerate(['#D8605A', '#F2F0EA', '#5A7AA8']): d.rectangle((92 + k * 9, 70, 98 + k * 9, 86), fill=rgb(c))
im.save(T('tt_bay'))

# ---- the walkway: big irregular stones in warm greys. 4 x 4 m, fits to itself
W = 160; pts = [(R.randrange(W), R.randrange(W), R.choice(['#B4AEA4', '#A8A29A', '#BEB8AC', '#ACA8A2', '#C2BAAC', '#B2A898'])) for _ in range(34)]
im = Image.new('RGB', (W, W))
for y in range(W):
    for x in range(W):
        l = sorted((min(abs(x - a), W - abs(x - a)) ** 2 + min(abs(y - b), W - abs(y - b)) ** 2, c) for a, b, c in pts)[:2]
        im.putpixel((x, y), rgb('#8C867C') if l[1][0] ** .5 - l[0][0] ** .5 < 1.5 else rgb(l[0][1]))
im.save(T('tt_flag'))

# ---- signs
def sign(n, s, w, h, size, bg, c, edge, step=None, down=0): im, d = pic(w, h, bg); d.rectangle((0, 0, w - 1, h - 1), outline=rgb(edge), width=3); put(im, s, w // 2, h // 2, size, c, step, down); im.save(T(n))
sign('sign_t_trees', '千树', 120, 52, 38, '#2A3034', '#F6E6C0', '#7A5644', 48)
sign('sign_t_way', '滨河步道', 190, 44, 30, '#8A5E4A', '#FFF4E0', '#6A4434', 40)
sign('sign_t_creek', '苏州河', 64, 170, 40, '#F4F2EC', '#2E6E86', '#C8C4BA', 50, 1)
sign('sign_t_pier', '游船码头', 190, 44, 30, '#F4F2EC', '#1E6EA8', '#1E6EA8', 40)
im, d = pic(72, 100, '#F2C22A'); d.rectangle((0, 0, 71, 99), outline=rgb('#2A2A2A'), width=3); put(im, '注意安全', 36, 22, 14, '#2A2A2A', 15)
for y in range(40, 90, 9): d.rectangle((10, y, 10 + R.randrange(36, 52), y + 3), fill=rgb('#6A5A1E'))
im.save(T('sign_t_care'))
S = Image.new('RGB', (1100, 480), 'white'); x = y = 4
for n in 'tt_stone tt_stone2 tt_rib front_trees tt_flat tt_bay tt_flag sh_tbread sign_t_trees sign_t_way sign_t_creek sign_t_pier sign_t_care'.split():
    im = Image.open(T(n)); 
    if x + im.width > 1096: x = 4; y += 222
    S.paste(im, (x, y)); x += im.width + 6
S.save(os.environ.get('SHEET', os.devnull), 'png') if os.environ.get('SHEET') else None

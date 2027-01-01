# python tex_jingan.py : the carvings, railings and inside walls of the big Jing'an Temple (39-jingan.js) into tex/. Its older pictures are in tex.py
import os, math, random
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__)); T = lambda n: os.path.join(here, 'tex', n + '.png'); R = random.Random(47)
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in rgb(c))
def pic(w, h, c): im = Image.new('RGB', (w, h), rgb(c)); return im, ImageDraw.Draw(im)
def clear(w, h): im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)
def put(im, s, x, y, size, c, step=None, font='msyhbd.ttc'):
    f = ImageFont.truetype('C:/Windows/Fonts/' + font, size); step = step or size + 4
    for k, ch in enumerate(s):
        m = Image.new('L', im.size, 0); ImageDraw.Draw(m).text((x + (k - (len(s) - 1) / 2) * step, y), ch, 255, f, anchor='mm'); im.paste(rgb(c), (0, 0), m.point(lambda v: 255 if v > 120 else 0))
def swirl(d, x, y, r, c, w=3, s=1):  # a curl of cloud
    d.arc((x - r, y - r, x + r, y + r), 0 if s > 0 else 180, 290 if s > 0 else 470, fill=rgb(c), width=w); q = r * .5; d.arc((x - q, y - q, x + q, y + q), 90, 360, fill=rgb(c), width=w)

# ---- the carved stone in the middle of the great stair: a dragon between clouds, waves at the foot (1.6 x 7.5 m)
im, d = pic(128, 600, '#CFC8BA')
for y in range(18, 590, 34):
    for x in (22, 64, 106): swirl(d, x + R.randint(-5, 5), y + R.randint(-5, 5), R.randint(9, 13), '#AFA798', 3, R.choice((-1, 1)))
pts = [(64 + 30 * math.sin(k / 9.5), 110 + k * 7) for k in range(60)]
for k, (x, y) in enumerate(pts): r = 13 - k * .14; d.ellipse((x - r - 3, y - r - 3, x + r + 3, y + r + 3), fill=rgb('#8E8678'))
for k, (x, y) in enumerate(pts):
    r = 13 - k * .14; d.ellipse((x - r, y - r, x + r, y + r), fill=rgb('#F2EDE2' if k % 2 else '#DDD6C8'))
for k in (9, 21, 33, 46):
    x, y = pts[k]; s = 1 if k % 2 else -1
    for a in (-7, 0, 7): d.line((x + s * 10, y, x + s * 32, y + 10 + a), fill=rgb('#F2EDE2'), width=4)
d.ellipse((38, 66, 90, 116), fill=rgb('#8E8678')); d.ellipse((42, 70, 86, 112), fill=rgb('#F2EDE2')); d.rectangle((50, 54, 78, 80), fill=rgb('#F2EDE2'))
for s in (-1, 1): d.line((64 + s * 14, 72, 64 + s * 30, 44), fill=rgb('#F2EDE2'), width=5); d.ellipse((64 + s * 11 - 5, 82, 64 + s * 11 + 5, 92), fill=rgb('#4A4438')); d.line((64 + s * 8, 58, 64 + s * 34, 70), fill=rgb('#DDD6C8'), width=3)
d.ellipse((52, 14, 76, 38), fill=rgb('#F2EDE2'), outline=rgb('#8E8678'), width=3)
for j, y in enumerate((548, 566, 584)):
    for x in range(-16 + j % 2 * 16, 140, 32): d.arc((x, y - 10, x + 32, y + 22), 180, 360, fill=rgb('#8E8678'), width=3); d.arc((x + 7, y - 3, x + 25, y + 15), 180, 360, fill=rgb('#F2EDE2'), width=3)
d.rectangle((0, 0, 127, 599), outline=rgb('#8E8678'), width=5); d.rectangle((5, 5, 122, 594), outline=rgb('#EDE8DC'), width=3); im.save(T('ja_dragon'))

# ---- a lotus cut into the floor of the yard (4 x 4 m)
im, d = pic(320, 320, '#ACA298')
for k in range(0, 320, 80): d.line((k, 0, k, 319), fill=rgb('#968C82'), width=2); d.line((0, k, 319, k), fill=rgb('#968C82'), width=2)
d.ellipse((8, 8, 311, 311), fill=rgb('#C2B8AA'), outline=rgb('#857B70'), width=5); d.ellipse((24, 24, 295, 295), outline=rgb('#857B70'), width=3)
for n, a, b, w, c in ((16, 78, 128, 17, '#D2C9BC'), (12, 48, 96, 19, '#DDD5C8'), (8, 22, 62, 17, '#E8E1D5')):
    for k in range(n):
        t = 2 * math.pi * (k + (n == 12) * .5) / n; u = (math.cos(t), math.sin(t)); v = (-u[1], u[0]); m = (a + b) / 2
        p = [(160 + u[0] * q + v[0] * s, 160 + u[1] * q + v[1] * s) for q, s in ((a, -w * .4), (m, -w), (b - 8, -w * .7), (b + 4, 0), (b - 8, w * .7), (m, w), (a, w * .4))]
        d.polygon(p, fill=rgb(c)); d.line(p + [p[0]], fill=rgb('#857B70'), width=3)
d.ellipse((134, 134, 186, 186), fill=rgb('#CFC6B8'), outline=rgb('#857B70'), width=3)
for k in range(7): a = k * math.pi / 3; x, y = (160, 160) if k == 6 else (160 + 15 * math.cos(a), 160 + 15 * math.sin(a)); d.ellipse((x - 4, y - 4, x + 4, y + 4), fill=rgb('#857B70'))
im.save(T('ja_lotusfloor'))

# ---- railings. White stone with a wheel in every panel, lotus buds on the posts (2 m, .75 high); dark wood lattice (2 m, .9 high)
im, d = clear(160, 60)
for x in (0, 80):
    d.rectangle((x + 2, 15, x + 14, 60), fill=rgb('#F4F2EC')); d.rectangle((x + 11, 15, x + 14, 60), fill=rgb('#CBC7BC')); d.ellipse((x + 2, 3, x + 14, 16), fill=rgb('#F4F2EC')); d.polygon([(x + 5, 6), (x + 11, 6), (x + 8, 0)], fill=rgb('#F4F2EC'))
    d.rectangle((x + 15, 19, x + 81, 26), fill=rgb('#F4F2EC')); d.rectangle((x + 15, 26, x + 81, 28), fill=rgb('#CBC7BC')); d.rectangle((x + 15, 28, x + 81, 60), fill=rgb('#E4DFD4')); d.rectangle((x + 20, 32, x + 76, 56), outline=rgb('#BDB8AC'), width=2)
    c = (x + 48, 44); d.ellipse((c[0] - 11, c[1] - 11, c[0] + 11, c[1] + 11), fill=rgb('#F4F2EC'), outline=rgb('#A8A294'), width=2)
    for a in range(4): u = a * math.pi / 4; d.line((c[0] - 9 * math.cos(u), c[1] - 9 * math.sin(u), c[0] + 9 * math.cos(u), c[1] + 9 * math.sin(u)), fill=rgb('#A8A294'), width=1)
    for s in (-1, 1): d.ellipse((c[0] + s * 20 - 4, 40, c[0] + s * 20 + 4, 48), outline=rgb('#BDB8AC'), width=2)
im.save(T('ja_wheel'))
im, d = clear(160, 72); w = rgb('#8E3A2A'); k = rgb('#5E241C')
for x in (0, 80):
    d.rectangle((x, 2, x + 9, 72), fill=w); d.rectangle((x + 7, 2, x + 9, 72), fill=k); d.rectangle((x, 0, x + 9, 4), fill=rgb('#E0AE3A'))
    for (a, b, c, e) in ((16, 22, 73, 26), (16, 58, 73, 62), (16, 22, 20, 62), (69, 22, 73, 62), (28, 30, 61, 34), (28, 50, 61, 54), (28, 30, 32, 54), (57, 30, 61, 54), (20, 40, 28, 44), (61, 40, 69, 44), (43, 26, 47, 30), (43, 54, 47, 58), (38, 38, 51, 46)): d.rectangle((x + a, b, x + c, e), fill=w)
for y, e in ((8, 15), (66, 71)): d.rectangle((0, y, 160, e), fill=w); d.rectangle((0, e - 1, 160, e), fill=k)
im.save(T('ja_fret'))

# ---- a round carving in wood with two deer and the wheel (1.6 m)
im, d = clear(128, 128); d.ellipse((0, 0, 127, 127), fill=rgb('#5A2A1A')); d.ellipse((6, 6, 121, 121), fill=rgb('#B0703A')); d.ellipse((12, 12, 115, 115), fill=rgb('#7A4424'))
for x, y in ((40, 28), (88, 28), (30, 46), (98, 46), (64, 22)): swirl(d, x, y, 8, '#B0703A', 2)
d.rectangle((24, 92, 104, 97), fill=rgb('#B0703A')); d.ellipse((50, 42, 78, 70), outline=rgb('#F2C860'), width=4); d.rectangle((62, 70, 66, 92), fill=rgb('#E0AE3A'))
for a in range(4): u = a * math.pi / 4; d.line((64 - 11 * math.cos(u), 56 - 11 * math.sin(u), 64 + 11 * math.cos(u), 56 + 11 * math.sin(u)), fill=rgb('#F2C860'), width=2)
for s in (-1, 1):
    q = lambda a, b, c, e, f='#E8AE5E': d.rectangle((min(64 + s * a, 64 + s * c), b, max(64 + s * a, 64 + s * c), e), fill=rgb(f))
    q(16, 74, 38, 84); q(16, 64, 21, 76); q(11, 60, 21, 67); q(18, 54, 20, 61); q(36, 72, 41, 76)
    for x in (17, 22, 31, 36): q(x, 84, x + 2, 92)
im.save(T('ja_deer'))

# ---- golden writing on dark wood over the moon gates, and the gate itself: a yellow wall with a round way through (2 x 3.5 m)
im, d = pic(176, 64, '#2A1A16'); d.rectangle((3, 3, 172, 60), outline=rgb('#E0AE3A'), width=4); put(im, '福田', 88, 32, 40, '#F6D266', 62); im.save(T('ja_seal'))
im, d = clear(160, 280); d.rectangle((0, 0, 159, 279), fill=rgb('#E2B04A')); d.rectangle((0, 0, 159, 12), fill=rgb('#8E3A2A'))
d.ellipse((4, 92, 155, 292), fill=rgb('#DDD2BC')); d.ellipse((14, 102, 145, 286), fill=(0, 0, 0, 0)); d.rectangle((14, 196, 145, 279), fill=(0, 0, 0, 0))
for a in range(0, 181, 20): u = math.radians(a); d.line((80 - 66 * math.cos(u), 192 - 91 * math.sin(u), 80 - 76 * math.cos(u), 192 - 100 * math.sin(u)), fill=rgb('#B8AC94'), width=2)
im.save(T('ja_moon'))

# ---- inside the great hall: the ceiling in squares (1.5 m)
im, d = pic(120, 120, '#7A2A1E'); d.rectangle((6, 6, 113, 113), fill=rgb('#C88A2A')); d.rectangle((12, 12, 107, 107), fill=rgb('#2E5A5E')); d.ellipse((24, 24, 95, 95), fill=rgb('#3E7A78'), outline=rgb('#F2C850'), width=4)
for k in range(8): u = k * math.pi / 4; x, y = 60 + 20 * math.cos(u), 60 + 20 * math.sin(u); d.ellipse((x - 9, y - 9, x + 9, y + 9), fill=rgb('#F2C850'), outline=rgb('#8A5418'), width=2)
d.ellipse((50, 50, 69, 69), fill=rgb('#C8403A'), outline=rgb('#F2C850'), width=3); im.save(T('ja_ceiling'))

# ---- the shopping house next door: shop windows (3 x 2.8 m), and the golden plates of its bands
im, d = pic(240, 224, '#8A2E26'); d.rectangle((6, 14, 233, 218), fill=rgb('#3A2A2C'))
for j, x in enumerate((10, 86, 162)):
    d.rectangle((x, 18, x + 67, 214), fill=rgb('#F6DCA8')); d.rectangle((x, 176, x + 67, 214), fill=rgb('#D8B080')); d.rectangle((x, 18, x + 67, 30), fill=rgb('#FFF0CC'))
    if j == 1: d.rectangle((x + 32, 18, x + 35, 214), fill=rgb('#3A2A2C')); d.rectangle((x + 26, 110, x + 28, 136), fill=rgb('#C8A050')); d.rectangle((x + 39, 110, x + 41, 136), fill=rgb('#C8A050'))
    else:
        for q, c in ((14, '#C8503E'), (42, '#3E6E7A')): d.ellipse((x + q, 70, x + q + 10, 82), fill=rgb('#E8C8A8')); d.polygon([(x + q - 3, 84), (x + q + 13, 84), (x + q + 17, 150), (x + q - 7, 150)], fill=rgb(c if j == 0 else {'#C8503E': '#4A5A8A', '#3E6E7A': '#D8982E'}[c])); d.rectangle((x + q + 1, 150, x + q + 3, 176), fill=rgb('#5A4A42')); d.rectangle((x + q + 8, 150, x + q + 10, 176), fill=rgb('#5A4A42'))
im.save(T('ja_mall'))
im, d = pic(128, 64, '#D8A848')
for x in range(0, 128, 32): d.rectangle((x, 0, x + 2, 64), fill=rgb('#A87820')); d.rectangle((x + 3, 0, x + 6, 64), fill=rgb('#F2CE78'))
for y in (0, 32): d.rectangle((0, y, 128, y + 1), fill=rgb('#A87820'))
im.save(T('ja_band'))

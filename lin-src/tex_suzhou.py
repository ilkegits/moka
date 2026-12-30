# python tex_suzhou.py <folder> : draws the pictures of Suzhou (39-suzhou.js) into tex/, after photos of Hanshan Temple and Xiyuan Temple.
# <folder> holds the characters: zh.ttf and zd.ttf (font/*.woff2 saved as ttf) and one <hex>.ttf for each character those two lack.
import sys, os, random, math
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
here = os.path.dirname(os.path.abspath(__file__)); T = lambda n: os.path.join(here, 'tex', n + '.png'); F = sys.argv[1]
has = {n: set(TTFont(os.path.join(F, n + '.ttf')).getBestCmap()) for n in ('zh', 'zd')}; R = random.Random(8)
def one(c, size, bold):
    n = next((n for n in has if ord(c) in has[n]), '%x' % ord(c)); p = os.path.join(F, n + '.ttf')
    f = ImageFont.truetype(p if os.path.exists(p) else 'C:/Windows/Fonts/msyhbd.ttc', size); m = Image.new('L', (size * 2, size * 2))
    ImageDraw.Draw(m).text((size, size), c, 255, f, anchor='mm', stroke_width=bold); return m.point(lambda v: 255 if v > 120 else 0)
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in c)
def pic(w, h, c): im = Image.new('RGB', (w, h), rgb(c)); return im, ImageDraw.Draw(im)
def clear(w, h): im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)
def put(im, s, x, y, size, c, down=0, step=None, bold=1):  # text centred on x, y; down: one under the other
    step = step or size + 2; n = len(s)
    for k, ch in enumerate(s):
        o = (k - (n - 1) / 2) * step; X, Y = (x, y + o) if down else (x + o, y); m = one(ch, size, bold); im.paste(rgb(c), (int(X) - size, int(Y) - size), m)
def speck(d, w, h, cs, n):
    for k in range(n): x, y = R.randint(0, w), R.randint(0, h); d.line((x, y, x + R.randint(1, 5), y), fill=rgb(R.choice(cs)))
def lattice(d, x0, y0, x1, y1, c, s, w=2):
    for x in range(x0, x1, s): d.line((x, y0, x, y1), fill=rgb(c), width=w)
    for y in range(y0, y1, s): d.line((x0, y, x1, y), fill=rgb(c), width=w)
    d.rectangle((x0, y0, x1, y1), outline=rgb(c), width=w + 1)

# the yellow wall: warm plaster with faint brush marks; it must repeat without a seam
im, d = pic(160, 160, '#F0B02A'); speck(d, 154, 159, ('#F4B834', '#EAA824', '#F2B630'), 420); im.save(T('su_yellow'))
im, d = pic(160, 48, '#7E8488')
for y in range(0, 48, 12):
    for x in range(-(y // 12 % 2) * 16, 160, 32): d.rectangle((x, y, x + 31, y + 11), fill=shade(rgb('#868C90'), R.choice((.94, 1, 1.05))), outline=rgb('#6A7074'))
im.save(T('su_base'))
im, d = pic(160, 160, '#A89C8C')  # long slabs of the avenue, laid like bricks
for y in range(0, 160, 32):
    for x in range(-(y // 32 % 2) * 40, 160, 80): d.rectangle((x, y, x + 79, y + 31), fill=shade(rgb('#B9AA98'), R.choice((.95, 1, 1.03, .98))), outline=rgb('#948878'))
speck(d, 154, 159, ('#AFA08E', '#C2B4A2'), 160); im.save(T('su_pave'))
im, d = pic(160, 160, '#8C908C')  # small grey stones of the quays and lanes
for y in range(0, 160, 20):
    for x in range(-(y // 20 % 2) * 20, 160, 40): d.rectangle((x, y, x + 39, y + 19), fill=shade(rgb('#9CA09A'), R.choice((.93, .98, 1, 1.04))), outline=rgb('#7E827E'))
im.save(T('su_lane'))
im, d = pic(160, 160, '#6E9250'); speck(d, 156, 159, ('#7EA25A', '#5E8446', '#8AAC62', '#668C4A'), 700); im.save(T('su_grass'))
im, d = pic(160, 160, '#5E8A72'); p = im.load()  # the canal: jade green with soft light lines
for y in range(160):
    for x in range(160):
        v = math.sin(y * math.pi / 20 + math.sin(x * math.pi / 40) * 1.4) + .6 * math.sin(x * math.pi / 20 + y * math.pi / 40)
        p[x, y] = rgb('#52806A') if v < -.7 else rgb('#5E8C74') if v < .5 else rgb('#6A987E')
for k in range(14): x, y = R.randint(0, 130), R.randint(4, 154); d.line((x, y, x + R.randint(10, 26), y), fill=rgb('#A4CCB4'), width=2)
im.save(T('su_water'))
im, d = pic(160, 80, '#9A9A92')  # big stones of the quay wall
for y in range(0, 80, 20):
    for x in range(-(y // 20 % 2) * 26, 160, 53): d.rectangle((x, y, x + 52, y + 19), fill=shade(rgb('#A6A69C'), R.choice((.9, .96, 1, 1.05))), outline=rgb('#7E7E76'))
im.save(T('su_quay'))

# the three stone slabs in the wall, and the tall stone by the water
for n, c in (('su_si', '寺'), ('su_shan', '山'), ('su_han', '寒')):
    im, d = pic(88, 108, '#ECEBE4'); speck(d, 84, 107, ('#E0DFD6', '#F6F5F0'), 60); d.rectangle((0, 0, 87, 107), outline=rgb('#B8B6AA'), width=3); put(im, c, 45, 55, 66, '#5E9A62', bold=1); im.save(T(n))
im, d = pic(104, 288, '#8A8E8A'); speck(d, 100, 287, ('#7E827E', '#969A96'), 260); d.rectangle((0, 0, 103, 287), outline=rgb('#6A6E6A'), width=3); d.rectangle((9, 9, 94, 278), outline=rgb('#7A7E7A'), width=2)
for k, c in enumerate('枫桥夜泊'):
    f = ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc', 56); m = Image.new('L', (104, 72)); ImageDraw.Draw(m).text((52, 36), c, 255, f, anchor='mm'); im.paste(rgb('#2E5A44'), (0, 12 + k * 66), m.point(lambda v: 255 if v > 120 else 0))
im.save(T('su_stele'))

# boards with names
def board(name, s, w, h, size, bg, col='#F6D266', edge='#C8922E', down=0, step=None):
    im, d = pic(w, h, bg); d.rectangle((0, 0, w - 1, h - 1), outline=rgb(edge), width=3); d.rectangle((6, 6, w - 7, h - 7), outline=shade(rgb(edge), .7), width=1); put(im, s, w // 2, h // 2, size, col, down, step); im.save(T(name))
board('sign_su_han', '寒山寺', 200, 68, 46, '#2A2422', step=58); board('sign_su_xi', '西园寺', 200, 68, 46, '#2A2422', step=58); board('sign_su_wang', '天王殿', 216, 64, 44, '#8E2620', step=62)
board('sign_su_pu', '普明宝塔', 60, 172, 34, '#7A1E1A', down=1, step=38); board('sign_su_zhong', '钟楼', 120, 56, 38, '#2A2422', step=48); board('sign_su_hu', '湖心亭', 160, 52, 34, '#2A2422', step=46); board('sign_su_men', '寒山寺', 168, 52, 34, '#5E4A2A', step=48)
for n, c in zip('1234', '殿宝雄大'): im, d = pic(72, 72, '#C8281E'); d.rectangle((0, 0, 71, 71), outline=rgb('#8E1A14'), width=3); put(im, c, 36, 36, 52, '#FFD24A'); im.save(T('sign_su_d' + n))
def plate(name, s, base, w, col, step, h=46, size=33):
    im, d = pic(w, h, base); d.rectangle((0, 0, w - 1, h - 1), outline=shade(rgb(base), .45), width=2); d.rectangle((4, 4, w - 5, h - 5), outline=rgb('#E8B84A') if col != '#FFFFFF' else shade(rgb(base), 1.5)); put(im, s, w // 2, h // 2, size, col, step=step); im.save(T(name))
plate('sign_suzhou', '苏州站', '#8E1E1A', 240, '#F6D88A', 56); plate('sign_tohan', '寒山寺', '#1E5AA0', 168, '#FFFFFF', 46); plate('sign_toxi', '西园寺', '#1E5AA0', 168, '#FFFFFF', 46); plate('sign_yunhe', '运河', '#1E5AA0', 140, '#FFFFFF', 50)
im, d = pic(64, 22, '#101820'); put(im, '上海', 32, 11, 17, '#F6A23A', step=18, bold=0); im.save(T('to_sh'))
im, d = pic(276, 60, '#101820'); d.rectangle((0, 0, 275, 59), outline=rgb('#4A5A6A')); d.rectangle((3, 3, 272, 22), fill=rgb('#1E5AA0')); put(im, '开往', 32, 13, 15, '#FFFFFF', step=16, bold=0); put(im, '站台', 160, 13, 15, '#FFFFFF', step=16, bold=0)
put(im, '上海', 34, 41, 20, '#F6D266', step=22, bold=0); put(im, '1', 160, 41, 18, '#F6D266', bold=0); put(im, '到了', 236, 41, 18, '#8EE08A', step=20, bold=0); im.save(T('sign_su_board'))

# red doors of the great hall: six leaves, lattice above, carved panel below
def leaves(d, x, w, h, n, wood, line, light, gold, top=0):
    k = w / n
    for q in range(n):
        a = int(x + q * k) + 2; b = int(x + (q + 1) * k) - 3; m = top + int((h - top) * .62); d.rectangle((a, top, b, h), fill=rgb(wood)); d.rectangle((a + 5, top + 7, b - 5, m), fill=rgb(light))
        for t in range(a + 5, b - 4, 8): d.line((t, top + 7, t, m), fill=rgb(line), width=2)
        for t in range(top + 7, m, 9): d.line((a + 5, t, b - 5, t), fill=rgb(line), width=2)
        d.rectangle((a + 5, m + 8, b - 5, h - 8), outline=rgb(gold), width=2); d.ellipse((a + 9, m + 18, b - 9, h - 18), outline=rgb(gold), width=2)
im, d = pic(240, 272, '#7E1A14'); leaves(d, 0, 240, 272, 4, '#B02A20', '#6E1612', '#E0A050', '#D8902E', 26); d.rectangle((0, 0, 240, 20), fill=rgb('#2E3A5E'))
for x in range(4, 240, 20): d.rectangle((x, 4, x + 11, 15), fill=rgb('#D8A032')); d.rectangle((x + 3, 7, x + 8, 12), fill=rgb('#2E6A5E'))
im.save(T('su_door'))
im, d = pic(240, 272, '#1E1012'); d.rectangle((0, 0, 240, 20), fill=rgb('#2E3A5E')); d.ellipse((52, 34, 188, 190), fill=rgb('#6E3A14')); d.ellipse((66, 48, 174, 176), fill=rgb('#A8641E')); d.ellipse((86, 92, 154, 200), fill=rgb('#E8B03C'))
d.ellipse((98, 62, 142, 112), fill=rgb('#F6CC5A')); d.pieslice((96, 56, 144, 96), 180, 360, fill=rgb('#3A4A7A')); d.ellipse((66, 172, 174, 222), fill=rgb('#D89A2E')); d.line((104, 90, 114, 90), fill=rgb('#6E4210'), width=2); d.line((126, 90, 136, 90), fill=rgb('#6E4210'), width=2); d.line((114, 102, 126, 102), fill=rgb('#A8641E'), width=2)
d.rectangle((40, 220, 200, 272), fill=rgb('#A82A20')); d.rectangle((40, 220, 200, 227), fill=rgb('#F0C04A'))
for x in (56, 84, 156, 184): d.rectangle((x - 3, 204, x + 3, 220), fill=rgb('#E8503A')); d.rectangle((x - 2, 196, x + 2, 203), fill=rgb('#FFE890'))
leaves(d, 0, 38, 272, 1, '#B02A20', '#6E1612', '#E0A050', '#D8902E', 26); leaves(d, 202, 38, 272, 1, '#B02A20', '#6E1612', '#E0A050', '#D8902E', 26)
for x in range(4, 240, 20): d.rectangle((x, 4, x + 11, 15), fill=rgb('#D8A032'))
im.save(T('su_buddha'))
im, d = clear(108, 108); d.ellipse((0, 0, 107, 107), fill=rgb('#C8C4B4')); d.ellipse((9, 9, 98, 98), fill=rgb('#2E4A3E'))  # round window with a white net
for a in range(0, 108, 15): d.line((a, 9, a, 98), fill=rgb('#E8E4D6'), width=3); d.line((9, a, 98, a), fill=rgb('#E8E4D6'), width=3)
m = Image.new('L', (108, 108), 0); ImageDraw.Draw(m).ellipse((0, 0, 107, 107), fill=255); d.ellipse((2, 2, 105, 105), outline=rgb('#C8C4B4'), width=8); im.putalpha(m); im.save(T('su_round'))
im, d = pic(128, 108, '#8E1E18'); d.rectangle((9, 9, 118, 98), fill=rgb('#3E1614'))
for x in range(9, 119, 9): d.line((x, 9, x, 98), fill=rgb('#B83226'), width=4)
for y in (38, 68): d.line((9, y, 118, y), fill=rgb('#B83226'), width=4)
d.rectangle((4, 4, 123, 103), outline=rgb('#C83A2C'), width=3); im.save(T('su_square'))
def arch(name, w, h, rim, inside):
    im, d = clear(w, h); r = w // 2; d.pieslice((0, 0, w - 1, w - 1), 180, 360, fill=rgb(rim)); d.rectangle((0, r, w - 1, h - 1), fill=rgb(rim)); q = 9
    d.pieslice((q, q, w - 1 - q, w - 1 - q), 180, 360, fill=rgb('#17141A')); d.rectangle((q, r, w - 1 - q, h - 1), fill=rgb('#17141A')); inside(d, w, h, q); im.save(T(name))
def dark(d, w, h, q):
    d.rectangle((q + 14, h - 74, w - q - 15, h), fill=rgb('#241C20')); d.ellipse((w // 2 - 9, 44, w // 2 + 9, 66), fill=rgb('#E8842E')); d.rectangle((w // 2 - 5, 40, w // 2 + 5, 44), fill=rgb('#F6C24A')); d.line((w // 2, 12, w // 2, 40), fill=rgb('#3A2E2A'), width=2)
arch('su_arch', 112, 184, '#D8982A', dark)
def redgate(d, w, h, q):
    d.rectangle((q, h // 2 - 20, w - q - 1, h), fill=rgb('#6E1C18')); d.line((w // 2, h // 2 - 20, w // 2, h), fill=rgb('#3A0E0C'), width=3)
    for y in range(h // 2 - 8, h - 6, 18):
        for x in range(q + 9, w - q - 4, 16): d.ellipse((x - 3, y - 3, x + 3, y + 3), fill=rgb('#D8A032'))
arch('su_archdoor', 144, 208, '#CFC8B4', redgate)

# the pagoda: dark red wood, tall lattice windows between posts; a railing; brackets
im, d = pic(240, 184, '#5A1E1A')
for x in (0, 78, 156, 234): d.rectangle((x, 0, x + 6, 184), fill=rgb('#8A2E24'))
for x in (10, 88, 166):
    d.rectangle((x, 26, x + 63, 172), fill=rgb('#6E241E'))
    for q in (x + 4, x + 34): d.rectangle((q, 32, q + 25, 118), fill=rgb('#E0A458')); lattice(d, q, 32, q + 25, 118, '#4A1612', 8); d.rectangle((q, 126, q + 25, 164), outline=rgb('#9E4A30'), width=2)
d.rectangle((0, 0, 240, 16), fill=rgb('#3E1614'))
for x in range(0, 240, 20): d.polygon([(x + 2, 1), (x + 18, 1), (x + 14, 9), (x + 6, 9)], fill=rgb('#B0522E')); d.rectangle((x + 8, 9, x + 12, 16), fill=rgb('#8A3A24'))
im.save(T('su_pagoda'))
im, d = clear(160, 48); c = rgb('#8E3024')
for x in range(0, 160, 40): d.rectangle((x, 0, x + 5, 47), fill=c); d.rectangle((x + 12, 14, x + 32, 36), outline=c, width=3); d.line((x + 5, 25, x + 12, 25), fill=c, width=3); d.line((x + 32, 25, x + 40, 25), fill=c, width=3)
d.rectangle((0, 3, 159, 8), fill=rgb('#A83E2E')); d.rectangle((0, 40, 159, 45), fill=c); im.save(T('su_prail'))
im, d = pic(120, 128, '#3A2A28')  # the dark house on the pond: brown lattice walls
for x in (0, 58, 116): d.rectangle((x, 0, x + 4, 128), fill=rgb('#5E3E34'))
for x in (8, 66): d.rectangle((x, 10, x + 46, 92), fill=rgb('#D8B070')); lattice(d, x, 10, x + 46, 92, '#4A302A', 9); d.rectangle((x, 98, x + 46, 122), outline=rgb('#6E4C3E'), width=2)
im.save(T('su_dark'))
im, d = pic(224, 200, '#5A1A2A')  # the gate of the pagoda: wine-red doors with studs, white panels beside them
for x in (0, 174): d.rectangle((x, 104, x + 49, 200), fill=rgb('#EDE4E0')); d.rectangle((x + 3, 24, x + 46, 98), fill=rgb('#D8C8C0')); [d.line((q, 24, q, 98), fill=rgb('#4A1422'), width=4) for q in range(x + 6, x + 48, 9)]
d.rectangle((54, 20, 169, 200), fill=rgb('#6E1E30')); d.line((112, 20, 112, 200), fill=rgb('#2E0A14'), width=3)
for y in range(34, 196, 22):
    for x in range(64, 168, 16): abs(x - 112) > 4 and d.ellipse((x - 3, y - 3, x + 3, y + 3), fill=rgb('#C8923A'))
d.rectangle((0, 0, 224, 18), fill=rgb('#3E1220')); im.save(T('su_pgate'))

# white houses on the water: a wooden shop front, a door, a window
im, d = pic(240, 200, '#4A2E22'); d.rectangle((0, 0, 240, 26), fill=rgb('#3A2218'))
for x in range(6, 234, 38): d.rectangle((x, 32, x + 34, 196), fill=rgb('#6E4630')); d.rectangle((x + 4, 38, x + 30, 118), fill=rgb('#F0C880')); lattice(d, x + 4, 38, x + 30, 118, '#4A2E22', 9); d.rectangle((x + 4, 126, x + 30, 190), outline=rgb('#8E6044'), width=2)
im.save(T('su_shop'))
im, d = pic(112, 184, '#6A6E70'); d.rectangle((9, 9, 102, 184), fill=rgb('#3A2620')); d.line((56, 9, 56, 184), fill=rgb('#1E1210'), width=3)
for x in (44, 66): d.ellipse((x - 5, 96, x + 5, 106), outline=rgb('#C8923A'), width=2)
for x in (16, 62): d.rectangle((x, 18, x + 32, 176), outline=rgb('#4E362C'), width=2)
im.save(T('su_hdoor'))
im, d = pic(104, 88, '#3E2A22'); d.rectangle((7, 7, 96, 80), fill=rgb('#F0CC88')); lattice(d, 7, 7, 96, 80, '#4E342A', 12); d.line((52, 7, 52, 80), fill=rgb('#3E2A22'), width=5); im.save(T('su_win'))

# Pingjiang Road: rough warm stones under the houses, a wooden upper floor, boards of the shops, the blue plate of the canal
im, d = pic(160, 108, '#7E705C')
for y in range(0, 108, 18):
    x = -(y // 18 * 23 % 40)
    while x < 160:
        w = R.randint(22, 46); w = 160 - x if 160 - x - w < 16 else w; d.rectangle((x, y, x + w - 2, y + 16), fill=shade(rgb(R.choice(('#A08E72', '#94866E', '#AA987C', '#8C7E68'))), R.choice((.94, 1, 1.05)))); x += w
im.save(T('pj_stone'))
im, d = pic(200, 128, '#6E4A2E')  # warm boards below, a row of lattice windows above
for x in range(0, 200, 10): d.line((x, 78, x, 127), fill=rgb('#5E3E26'), width=2)
for x in range(4, 196, 39): d.rectangle((x, 8, x + 33, 72), fill=rgb('#F0C880')); lattice(d, x, 8, x + 33, 72, '#4A2E1E', 11)
d.rectangle((0, 0, 199, 5), fill=rgb('#4A2E1E')); d.rectangle((0, 74, 199, 80), fill=rgb('#4A2E1E')); im.save(T('pj_wood'))
im, d = pic(160, 8, '#E8B84A'); [d.line((x, 2, x + 9, 2), fill=rgb('#FFE8A0'), width=3) for x in range(0, 160, 14)]; im.save(T('sign_pj_led'))
board('sign_pj_tea', '茶馆', 128, 56, 40, '#2A2422', step=50); board('sign_pj_ping', '评弹', 128, 56, 40, '#7A1E1A', step=50); board('sign_pj_book', '书店', 128, 56, 40, '#24423A', step=50); board('sign_pj_cake', '糕点', 128, 56, 40, '#7A1E1A', step=50); board('sign_pj_noodle', '面馆', 128, 56, 40, '#2A2422', step=50)
plate('sign_pj_road', '平江路', '#1E5AA0', 140, '#F4F0EC', 40); plate('sign_pj_boat', '码头', '#1E5AA0', 104, '#F4F0EC', 40); plate('sign_pj_river', '平江路河', '#2E6A78', 168, '#F4F0EC', 38)

# ---- inside the temples, and what hangs on their walls; after ilkem's photos of 30 December 2026
def big(w, h, c=None, k=4): im = Image.new('RGBA', (w * k, h * k), (rgb(c) + (255,)) if c else (0, 0, 0, 0)); return im, ImageDraw.Draw(im)
def small(im, name, cut=0, k=4):
    im = im.resize((im.width // k, im.height // k), Image.BOX)
    if cut: im.putalpha(im.getchannel('A').point(lambda v: 255 if v > 127 else 0))
    (im if cut else im.convert('RGB')).save(T(name))
def curve(d, pts, w, c):
    d.line(pts, fill=c, width=w, joint='curve')
    for x, y in (pts[0], pts[-1]): d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=c)
# the round window like a wheel: seven white arms that curl at the rim, a red lattice behind them
im, d = big(128, 128); d.ellipse((0, 0, 511, 511), fill=rgb('#8E949C')); d.ellipse((12, 12, 499, 499), fill=rgb('#C4C8CE')); d.ellipse((34, 34, 477, 477), fill=rgb('#A4AAB2')); d.ellipse((50, 50, 461, 461), fill=rgb('#1E1418'))
q = Image.new('L', im.size, 0); ImageDraw.Draw(q).ellipse((50, 50, 461, 461), fill=255); l = Image.new('RGBA', im.size, (0, 0, 0, 0)); e = ImageDraw.Draw(l)
for x in (120, 190, 256, 322, 392): e.line((x, 110, x, 402), fill=rgb('#8E2230'), width=22 if x == 256 else 12)
for y in (110, 200, 312, 402): e.line((110, y, 402, y), fill=rgb('#8E2230'), width=14)
im.paste(l, (0, 0), Image.composite(l.getchannel('A'), Image.new('L', im.size, 0), q))
at = lambda r, a: (256 + r * math.cos(a), 256 + r * math.sin(a)); white = rgb('#F0F0EE')
for k in range(7):  # from the hub to the rim, and back in a hook
    a = k * math.tau / 7; curve(d, [at(34 + t * 1.6, a + .5 * math.sin(t / 100 * math.pi * 1.25)) for t in range(0, 101, 4)], 18, white)
    x, y = at(152, a + .17); g = a + 1.0; curve(d, [(x + (38 - t * .2) * math.cos(g - t * .045), y + (38 - t * .2) * math.sin(g - t * .045)) for t in range(0, 92, 4)], 14, white)
d.ellipse((216, 216, 296, 296), fill=white); d.ellipse((232, 232, 280, 280), fill=rgb('#1E1418')); d.ellipse((44, 44, 467, 467), outline=white, width=12); small(im, 'su_wheel', 1)
KAI = next((f for f in ('C:/Windows/Fonts/simkai.ttf', 'C:/Windows/Fonts/STKAITI.TTF', 'C:/Windows/Fonts/msyh.ttc') if os.path.exists(f)))
def brush(im, c, x, y, size, col, bold=1): m = Image.new('L', im.size, 0); ImageDraw.Draw(m).text((x, y), c, 255, ImageFont.truetype(KAI, size), anchor='mm', stroke_width=bold); im.paste(rgb(col), (0, 0), m.point(lambda v: 255 if v > 110 else 0))
# four stones in the wall, read from the right: far from dust, clear and pure
for n, c in zip('1234', '離垢清淨'): im, d = pic(88, 88, '#8E9298'); d.rectangle((3, 3, 84, 84), outline=rgb('#B4B8BC'), width=2); d.rectangle((9, 9, 78, 78), fill=rgb('#C8C6C0')); speck(d, 76, 78, ('#BEBCB6', '#D2D0CA'), 40); d.rectangle((0, 0, 87, 87), outline=rgb('#6E7278'), width=2); brush(im, c, 44, 44, 58, '#17171A', 0); im.save(T('su_li' + n))
# the golden board with a verse of the Buddha: from greed comes sorrow, from greed comes fear ...
im, d = pic(132, 312, '#B8862E'); d.rectangle((3, 3, 128, 308), fill=rgb('#E8AC48')); d.rectangle((8, 8, 123, 303), outline=rgb('#4A2418'), width=2)
for x, y, f in ((28, 26, 1), (102, 286, -1)):
    for u, v, r in ((-6, 0, 7), (5, -4, 8), (16, 1, 6)): d.ellipse((x + f * u - r, y + v - r, x + f * u + r, y + v + r), outline=rgb('#B8763A'), width=2)
    d.arc((x - 14, y + 2, x + 26, y + 16), 0, 180, fill=rgb('#B8763A'), width=2)
for col, x in (('由貪愛生憂由貪愛生怖', 88), ('若離于貪愛無憂亦無怖', 44)):
    for k, c in enumerate(col): brush(im, c, x, 58 + k * 21 + (k > 4) * 8, 21, '#1E1210', 0)
im.save(T('su_verse'))
# the pair of red boards on the pillars: two lines of the poem about this temple
for n, s in (('a', '姑苏城外寒山寺'), ('b', '夜半钟声到客船')):
    im, d = pic(44, 240, '#7A1E1C'); d.rectangle((0, 0, 43, 239), outline=rgb('#3A100E'), width=3); d.rectangle((5, 5, 38, 234), outline=rgb('#C8922E'), width=1)
    for k, c in enumerate(s): brush(im, c, 22, 27 + k * 31, 28, '#F0C24A', 0)
    im.save(T('su_pair_' + n))
# red silk with a blue border, a golden dragon, clouds and waves; the left half, the right one is turned round
im, d = big(152, 328); red, blue = rgb('#C4182C'), rgb('#2438B0')
edge = [(600, 0)] + [(600 - 40 * min(1, y / 500) - (230 * min(1, max(0, (y - 560) / 240)) ** 2) + 0, y) for y in range(0, 1313, 16)]
d.polygon([(0, 0)] + edge + [(0, 1312)], fill=blue); d.polygon([(0, 0)] + [(x - 30, y) for x, y in edge] + [(0, 1312)], fill=red)
for x in range(20, 560, 62): d.line([(x + 6 * math.sin(y / 90 + x), y) for y in range(0, 1312, 20) if x < 570 - 40 * min(1, y / 500) - (230 * min(1, max(0, (y - 560) / 240)) ** 2) - 44], fill=rgb('#A81224'), width=9)
G1, G2 = rgb('#F0C24A'), rgb('#B8801E')
body = [(270 + 150 * math.sin(t / 100 * math.tau * 1.15), 120 + t * 5.2) for t in range(101)]
for w, c in ((66, G2), (50, G1)): curve(d, body, w, c)
for k in range(2, 99, 3): x, y = body[k]; d.arc((x - 16, y - 16, x + 16, y + 16), 20, 160, fill=G2, width=6)
for k in range(4, 98, 6):
    (x, y), (u, v) = body[k], body[k + 1]; n = math.hypot(u - x, v - y) or 1; nx, ny = (v - y) / n, -(u - x) / n; d.polygon([(x + nx * 30 - 8, y + ny * 30 - 10), (x + nx * 54, y + ny * 54), (x + nx * 30 + 8, y + ny * 30 + 10)], fill=rgb('#3E9A5A'))
x, y = body[0]; d.ellipse((x - 62, y - 66, x + 62, y + 40), fill=G1); d.ellipse((x + 6, y - 30, x + 34, y - 2), fill=rgb('#FFFFFF')); d.ellipse((x + 14, y - 22, x + 28, y - 8), fill=rgb('#1E1210')); d.rectangle((x + 30, y, x + 96, y + 30), fill=G1); d.line((x + 34, y + 24, x + 96, y + 24), fill=rgb('#8E1A20'), width=8)
for s in (-34, 4): curve(d, [(x + s, y - 54), (x + s - 26, y - 92), (x + s - 60, y - 100)], 12, rgb('#F8E0A0'))
for k in (28, 66):
    x, y = body[k]
    for a in (-.6, 0, .6): curve(d, [(x, y), (x + 70 * math.cos(a + .5), y + 70 * math.sin(a + .5))], 12, G1)
for x, y, c in ((90, 90, '#F08AB4'), (470, 330, '#F2A040'), (80, 470, '#9A6AD0'), (420, 560, '#7AC08A'), (110, 760, '#F08AB4'), (230, 900, '#F2A040')):
    for u, v, r in ((-34, 0, 22), (0, -12, 28), (34, 2, 20)): d.ellipse((x + u - r, y + v - r, x + u + r, y + v + r), fill=rgb(c), outline=rgb('#F6E4B0'), width=5)
    curve(d, [(x - 60 - t * 3, y + 22 + 10 * math.sin(t / 3)) for t in range(12)], 9, rgb(c))
for r, c in ((150, '#2E8AC8'), (118, '#F4F0E8'), (92, '#3E9A5A'), (64, '#F0C24A'), (36, '#E86A8A')):
    for x in (30, 230): d.pieslice((x - r, 1312 - r, x + r, 1312 + r), 180, 360, fill=rgb(c))
im.putalpha(Image.composite(im.getchannel('A'), Image.new('L', im.size, 0), im.getchannel('A'))); small(im, 'su_silk', 1)
im, d = pic(160, 64, '#C4182C'); d.rectangle((0, 50, 159, 63), fill=rgb('#2438B0')); d.rectangle((0, 46, 159, 49), fill=rgb('#F0C24A'))  # the silk along the top; repeats
for x in range(20, 160, 40): d.ellipse((x - 9, 12, x + 9, 30), fill=rgb(('#F0C24A', '#F08AB4')[x // 40 % 2])); d.ellipse((x - 4, 17, x + 4, 25), fill=rgb('#FBE8B0')); [d.ellipse((x + u - 4, 36, x + u + 4, 42), fill=rgb('#3E9A5A')) for u in (-12, 12)]
im.save(T('su_valance'))
im, d = clear(48, 232); d.polygon([(0, 0), (47, 0), (47, 206), (24, 231), (0, 206)], fill=rgb('#F0C24A')); d.polygon([(4, 0), (43, 0), (43, 204), (24, 225), (4, 204)], fill=rgb('#C4182C'))  # a long silk flag
for y, c in ((26, '#F08AB4'), (72, '#7AC08A'), (118, '#F2A040'), (164, '#6AA8E0')):
    for a in range(6): X, Y = 24 + 10 * math.cos(a * math.tau / 6), y + 10 * math.sin(a * math.tau / 6); d.ellipse((X - 6, Y - 6, X + 6, Y + 6), fill=rgb(c))
    d.ellipse((19, y - 5, 29, y + 5), fill=rgb('#FBE8B0')); d.line((8, y + 23, 39, y + 23), fill=rgb('#F0C24A'), width=2)
im.save(T('su_flag'))
# painted beams: bands of blue, green and red with white cloud edges and a small picture in the middle; repeats
im, d = pic(240, 40, '#1E3A7A')
for x, w, c in ((0, 26, '#A82A24'), (26, 8, '#F2EEE2'), (34, 22, '#2E7A4E'), (56, 8, '#E0A83A'), (176, 8, '#E0A83A'), (184, 22, '#2E7A4E'), (206, 8, '#F2EEE2'), (214, 26, '#A82A24')): d.rectangle((x, 0, x + w - 1, 39), fill=rgb(c))
d.polygon([(70, 20), (84, 5), (156, 5), (170, 20), (156, 34), (84, 34)], fill=rgb('#F2EEE2')); d.line((92, 27, 120, 16, 148, 22), fill=rgb('#6A4A34'), width=2)
for x, y in ((102, 22), (112, 15), (124, 14), (136, 18), (146, 22)): d.ellipse((x - 4, y - 4, x + 4, y + 4), fill=rgb('#E0566A'))
for x in (13, 45, 195, 227): d.ellipse((x - 7, 13, x + 7, 27), outline=rgb('#F2EEE2'), width=2)
d.rectangle((0, 0, 239, 2), fill=rgb('#E0A83A')); d.rectangle((0, 37, 239, 39), fill=rgb('#E0A83A')); im.save(T('su_beam'))
im, d = pic(96, 96, '#3A1A18'); d.rectangle((7, 7, 88, 88), fill=rgb('#EFE6D2')); d.ellipse((15, 15, 80, 80), fill=rgb('#1E4A4A'), outline=rgb('#C8922E'), width=3); d.polygon([(28, 52), (44, 40), (66, 30), (54, 46), (68, 54), (48, 56), (38, 66)], fill=rgb('#F4F0E8'))  # the ceiling: a crane in every square
for x, y in ((14, 14), (81, 14), (14, 81), (81, 81)): d.ellipse((x - 5, y - 5, x + 5, y + 5), fill=rgb('#D8505A'))
im.save(T('su_ceil'))
im, d = pic(80, 80, '#7A1218')  # the towers of small lights: a tiny golden Buddha in every window
for y in range(0, 80, 16): d.rectangle((0, y, 79, y + 2), fill=rgb('#E0A83A')); [(d.rectangle((x, y + 5, x + 6, y + 14), fill=rgb('#FF4A3A')), d.rectangle((x + 2, y + 8, x + 4, y + 13), fill=rgb('#FFE08A')), d.point((x + 3, y + 6), fill=rgb('#FFE08A'))) for x in range(1, 80, 10)]
im.save(T('sign_su_tower'))
im, d = pic(96, 144, '#5A3420')  # the walls inside the halls: carved brown panels with a thin gold line (ilkem, 30 December 2026)
for x, y, w, h in ((5, 5, 86, 88), (5, 100, 86, 39)):
    d.rectangle((x, y, x + w - 1, y + h - 1), fill=rgb('#3E2214')); d.rectangle((x + 2, y + 2, x + w - 1, y + h - 1), fill=rgb('#7E5030')); d.rectangle((x + 4, y + 4, x + w - 4, y + h - 4), fill=rgb('#6E4428'))
    d.rectangle((x + 9, y + 9, x + w - 10, y + h - 10), outline=rgb('#B8842E')); d.rectangle((x + 11, y + 11, x + w - 12, y + h - 12), fill=rgb('#64391F'))
for x, y, n in ((24, 24, 30), (38, 40, 34), (56, 20, 26), (70, 44, 28), (30, 116, 10), (62, 118, 8)): d.line((x, y, x, y + n), fill=rgb('#573019'))
d.line((0, 0, 95, 0), fill=rgb('#7A4C2E')); d.line((0, 0, 0, 143), fill=rgb('#7A4C2E'))
im.save(T('su_brown'))
im, d = pic(96, 96, '#4E4642')  # the floor inside: big dark tiles, polished by feet, with a small warm stone at every corner
for x, y, c in ((0, 0, '#6E645E'), (48, 0, '#655B56'), (0, 48, '#685E58'), (48, 48, '#726862')): d.rectangle((x + 1, y + 1, x + 46, y + 46), fill=rgb(c)); d.line((x + 1, y + 1, x + 46, y + 1), fill=rgb('#857A72')); d.line((x + 10, y + 34, x + 30, y + 14), fill=rgb('#7A6F68'))
for x in (0, 48, 96):
    for y in (0, 48, 96): d.polygon([(x - 7, y), (x, y - 7), (x + 7, y), (x, y + 7)], fill=rgb('#A8603A'))
im.save(T('su_floor'))

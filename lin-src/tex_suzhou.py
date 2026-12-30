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

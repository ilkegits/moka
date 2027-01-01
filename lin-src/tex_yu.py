# python tex_yu.py : draws the pictures of the lake, the new half of Yu Garden, the City God Temple and the big square (38-yu.js)
# into tex/, after ilkem's photos of 1 January 2027. Shop names are plain words, nobody's brand
import os, random, math
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__)); T = lambda n: os.path.join(here, 'tex', n + '.png'); R = random.Random(27)
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def pic(w, h, c): im = Image.new('RGB', (w, h), rgb(c)); return im, ImageDraw.Draw(im)
def put(im, s, x, y, size, c, step=None, down=0, font='msyhbd.ttc'):
    f = ImageFont.truetype('C:/Windows/Fonts/' + font, size); step = step or size + 4
    for k, ch in enumerate(s):
        o = (k - (len(s) - 1) / 2) * step; m = Image.new('L', im.size, 0)
        ImageDraw.Draw(m).text((x + (0 if down else o), y + (o if down else 0)), ch, 255, f, anchor='mm'); im.paste(rgb(c), (0, 0), m.point(lambda v: 255 if v > 120 else 0))
def sign(name, s, w, h, size, bg, col, edge, step=None, down=0, font='msyhbd.ttc', line=3):
    im, d = pic(w, h, bg); d.rectangle((0, 0, w - 1, h - 1), outline=rgb(edge), width=line); put(im, s, w // 2, h // 2, size, col, step, down, font); im.save(T(name))

# ---- boards
K = 'simkai.ttf' if os.path.exists('C:/Windows/Fonts/simkai.ttf') else 'msyhbd.ttc'
sign('yv_haiyu', '保障海隅', 220, 56, 40, '#1E3A5E', '#F2C85A', '#C8922E', 50, 0, K, 4)
sign('yv_cheng', '城隍庙', 176, 60, 44, '#5A1814', '#F6D266', '#D8A23A', 54, 0, K, 4)
sign('yv_huo', '霍光殿', 160, 52, 38, '#2A1210', '#F2C85A', '#C8922E', 48, 0, K, 4)
sign('yv_god', '城隍殿', 160, 52, 38, '#2A1210', '#F2C85A', '#C8922E', 48, 0, K, 4)
sign('yv_sui', '三穗堂', 150, 46, 34, '#241412', '#E8C05A', '#A8781E', 44, 0, K, 3)
sign('yv_xin', '湖心亭', 150, 46, 34, '#241412', '#E8C05A', '#A8781E', 44, 0, K, 3)
sign('yv_tai', '古戏台', 150, 44, 32, '#5A1814', '#F6D266', '#D8A23A', 44, 0, K, 3)
sign('yv_lou', '挹秀楼', 150, 48, 36, '#3A1410', '#FFD872', '#D8A23A', 46, 0, K, 3)
sign('yv_moon', '明月楼', 150, 48, 36, '#3A1410', '#FFD872', '#D8A23A', 46, 0, K, 3)
sign('yv_gold', '黄金银楼', 200, 48, 36, '#8E1E1A', '#FFD872', '#F0B23A', 46, 0, 'msyhbd.ttc', 3)
sign('yv_herb', '百草堂', 150, 48, 36, '#1E3A2E', '#F2C85A', '#A8781E', 46, 0, K, 3)
sign('yv_tea', '茶', 44, 64, 34, '#C8322A', '#FFF0D0', '#F0B23A')
sign('yv_xiang', '香', 44, 64, 34, '#E0A42A', '#7A1A14', '#8E2A20')
# the neon line of the food house, and the arch over the food street
im, d = pic(260, 56, '#3A0E12'); put(im, '豫园美食街', 130, 28, 40, '#FF6A4A', 48); put(im, '豫园美食街', 129, 27, 40, '#FFE6A0', 48)
d.rectangle((0, 0, 259, 55), outline=rgb('#FF5A3A'), width=3); im.save(T('yv_neon'))
im, d = pic(300, 72, '#C8281E'); d.rectangle((0, 0, 299, 71), outline=rgb('#FFD24A'), width=4)
put(im, '美食街', 150, 29, 38, '#FFE9A8', 54); f = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 13); d.text((150, 58), 'YUYUAN  FOOD  STREET', rgb('#FFD24A'), f, anchor='mm')
for x in (34, 266): # a dumpling with a face on both sides
    d.pieslice((x - 20, 18, x + 20, 58), 180, 360, fill=rgb('#FFF6E4')); d.rectangle((x - 20, 37, x + 20, 48), fill=rgb('#FFF6E4'))
    for a in (-8, 0, 8): d.line((x + a, 24, x, 16), fill=rgb('#D8B98A'), width=2)
    d.rectangle((x - 9, 36, x - 6, 40), fill=rgb('#3A2018')); d.rectangle((x + 6, 36, x + 9, 40), fill=rgb('#3A2018')); d.arc((x - 5, 38, x + 5, 46), 0, 180, fill=rgb('#C8402E'), width=2)
im.save(T('yv_food'))
# the big word for chemist's on a white wall
im, d = pic(200, 130, '#EFEAE0'); put(im, '药局', 100, 62, 84, '#1E1A18', 92, 0, K); im.save(T('yv_yao'))

# ---- the lake: green-blue, lit from below
im, d = pic(128, 128, '#2E8A8E')
for k in range(420):
    x, y, l = R.randrange(128), R.randrange(128), R.randrange(4, 15); c = rgb(R.choice(['#3A9EA0', '#267A82', '#48B0AC', '#227078', '#3496A0']))
    for q in range(l): im.putpixel(((x + q) % 128, (y + int(math.sin(q / 2) * 1.2)) % 128), c)
im.save(T('yv_lake'))
# a stone railing whose lower edge glows orange, like the crooked bridge at night. 2 m x 0.8 m
im = Image.new('RGBA', (80, 32), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
d.rectangle((0, 5, 79, 9), fill=rgb('#D8CFBE') + (255,)); d.rectangle((0, 10, 79, 10), fill=rgb('#FFB04A') + (255,)); d.rectangle((0, 25, 79, 31), fill=rgb('#FF9A32') + (255,)); d.rectangle((0, 25, 79, 26), fill=rgb('#FFD48A') + (255,))
for x in (0, 40): d.rectangle((x, 0, x + 6, 31), fill=rgb('#CFC5B2') + (255,)); d.rectangle((x + 1, 0, x + 2, 31), fill=rgb('#E6DECE') + (255,))
for x in range(12, 80, 8):
    if x % 40 > 8: d.rectangle((x, 11, x + 3, 24), fill=rgb('#F0A04A') + (255,))
im.save(T('yv_glow'))

# ---- the front of a big hall: dark red lattice doors, warm inside. One bay is 3 x 3.6 m
im, d = pic(120, 144, '#4A1712'); d.rectangle((0, 0, 119, 15), fill=rgb('#2E5A4C')); d.rectangle((0, 16, 119, 19), fill=rgb('#D8A23A'))
for x in range(4, 116, 28):
    d.rectangle((x, 24, x + 25, 143), fill=rgb('#7E2A20')); d.rectangle((x + 3, 28, x + 22, 92), fill=rgb('#FFD890'))
    for a in range(x + 3, x + 23, 5): d.rectangle((a, 28, a, 92), fill=rgb('#6A2018'))
    for b in range(28, 93, 7): d.rectangle((x + 3, b, x + 22, b), fill=rgb('#6A2018'))
    d.rectangle((x + 3, 98, x + 22, 138), fill=rgb('#6A2018')); d.rectangle((x + 6, 102, x + 19, 134), outline=rgb('#C8922E'))
im.save(T('yv_front'))
# the grey gate of Yu Garden: carved brick over an open arch, two round pictures. 4.6 x 4.4 m, 40 points a metre
W, H = 184, 176; im, d = pic(W, H, '#8C8E88')
for y in range(0, H, 8):
    for x in range(-(y // 8 % 2) * 8, W, 16): d.rectangle((x, y, x + 14, y + 6), fill=rgb(R.choice(['#989A94', '#92948E', '#A0A29A', '#8E908A'])))
def relief(x0, y0, x1, y1, n):
    d.rectangle((x0, y0, x1, y1), fill=rgb('#6E706A'), outline=rgb('#B4B6AC'))
    for _ in range(n):
        x, y = R.randrange(x0 + 4, x1 - 5), R.randrange(y0 + 4, y1 - 4); r = R.randrange(2, 5); d.ellipse((x - r, y - r, x + r, y + r), fill=rgb(R.choice(['#A8AAA0', '#C0C2B8', '#9A9C92']))); d.point((x - 1, y - 1), fill=rgb('#D4D6CC'))
relief(10, 6, 174, 26, 60); relief(10, 62, 174, 76, 46)
d.rectangle((34, 30, 150, 58), fill=rgb('#DAD6CA'), outline=rgb('#5E605A'), width=2); put(im, '豫园', 92, 44, 24, '#2A2622', 42, 0, K)
for x in (20, 164): d.ellipse((x - 12, 32, x + 12, 56), fill=rgb('#5E605A')); d.ellipse((x - 10, 34, x + 10, 54), fill=rgb('#B8BAB0')); [d.ellipse((x + a - 2, 44 + b - 2, x + a + 2, 44 + b + 2), fill=rgb('#7E8078')) for a, b in ((-4, -3), (3, -4), (0, 3), (5, 3), (-5, 4))]
d.pieslice((56, 82, 128, 154), 180, 360, fill=rgb('#5A5C56')); d.rectangle((56, 118, 128, 175), fill=rgb('#5A5C56'))
m = Image.new('L', (W, H), 255); ImageDraw.Draw(m).pieslice((58, 84, 126, 152), 180, 360, fill=0); ImageDraw.Draw(m).rectangle((58, 118, 126, 175), fill=0); im.putalpha(m); im.save(T('yv_gate'))
# carved stone wall beside the temple gate: clouds and a dragon in a round frame
im, d = pic(160, 120, '#A8A59A'); d.rectangle((6, 6, 153, 113), fill=rgb('#BDBAAE'), outline=rgb('#7E7C72'), width=2); d.rectangle((14, 14, 145, 105), fill=rgb('#96938A'))
for _ in range(90): x, y, r = R.randrange(18, 142), R.randrange(18, 102), R.randrange(2, 6); d.arc((x - r, y - r, x + r, y + r), 150, 400, fill=rgb('#C8C5B8'))
d.ellipse((44, 22, 116, 98), fill=rgb('#8A877C'), outline=rgb('#D0CDC0'), width=3)
p = [(80 + math.cos(k / 9 * 2) * (26 - k * .5), 60 + math.sin(k / 9 * 2) * (26 - k * .5)) for k in range(36)]
for a, b in zip(p, p[1:]): d.line((*a, *b), fill=rgb('#DEDBCE'), width=5)
for a in p[::2]: d.point(a, fill=rgb('#7E7C72'))
d.ellipse((76, 54, 88, 66), fill=rgb('#E6E3D6')); im.save(T('yv_carved'))
# red temple wall with a grey foot, 2 x 2.6 m; the little pictures of the sixty gods, 6 x 1.6 m
im, d = pic(80, 104, '#A8402E')
for _ in range(240): x, y = R.randrange(80), R.randrange(84); d.point((x, y), fill=rgb(R.choice(['#B04A36', '#9E3A2A', '#B8523C'])))
d.rectangle((0, 84, 79, 103), fill=rgb('#8A877E')); [d.rectangle((x, y, x + 24, y + 8), fill=rgb(R.choice(['#96938A', '#8E8B82', '#9E9B92']))) for y in (85, 95) for x in range(-(y == 95) * 13, 80, 26)]; im.save(T('yv_red'))
im, d = pic(240, 64, '#3A1410'); d.rectangle((0, 0, 239, 3), fill=rgb('#D8A23A')); d.rectangle((0, 60, 239, 63), fill=rgb('#D8A23A'))
for k in range(12):
    x = 2 + k * 20; d.rectangle((x, 7, x + 16, 57), fill=rgb('#6A2018')); d.rectangle((x, 7, x + 16, 9), fill=rgb('#E8B84A')); c = rgb(['#C8402E', '#2E6AA0', '#3E8A4A', '#D8A23A', '#7A4A9A', '#2E8A8E'][k % 6])
    d.polygon([(x + 8, 24), (x + 1, 54), (x + 15, 54)], fill=c); d.rectangle((x + 4, 30, x + 12, 46), fill=c); d.ellipse((x + 5, 17, x + 11, 25), fill=rgb('#E8C49A')); d.rectangle((x + 4, 13, x + 12, 17), fill=rgb('#26201E')); d.rectangle((x + 7, 32, x + 9, 50), fill=rgb('#F0D27A')); k % 3 == 0 and d.rectangle((x + 6, 24, x + 10, 29), fill=rgb('#2A2624'))
im.save(T('yv_sixty'))
# eight-sided window in a white wall
im, d = pic(72, 72, '#EFEAE0'); o = [(36 + math.cos(a * math.pi / 4 + math.pi / 8) * 33, 36 + math.sin(a * math.pi / 4 + math.pi / 8) * 33) for a in range(8)]; d.polygon(o, fill=rgb('#4E1C1A')); o = [(36 + (x - 36) * .84, 36 + (y - 36) * .84) for x, y in o]; d.polygon(o, fill=rgb('#FFD890'))
for a in range(12, 62, 10): d.line((a, 8, a, 64), fill=rgb('#6A2018'), width=2); d.line((8, a, 64, a), fill=rgb('#6A2018'), width=2)
d.line([*o, o[0]], fill=rgb('#4E1C1A'), width=5)
m = Image.new('L', (72, 72), 255); ImageDraw.Draw(m).polygon([(36 + math.cos(a * math.pi / 4 + math.pi / 8) * 35, 36 + math.sin(a * math.pi / 4 + math.pi / 8) * 35) for a in range(8)], fill=0); im.paste(rgb('#EFEAE0'), (0, 0), m); im.save(T('yv_oct'))
print('done')

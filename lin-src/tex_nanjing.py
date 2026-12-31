# python tex_nanjing.py : draws the pictures of Nanjing Road (38-nanjing.js) into tex/. All names are plain words, nobody's brand
import os, random, math
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__)); T = lambda n: os.path.join(here, 'tex', n + '.png'); R = random.Random(88)
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in (rgb(c) if isinstance(c, str) else c))
def pic(w, h, c): im = Image.new('RGB', (w, h), rgb(c)); return im, ImageDraw.Draw(im)
def put(im, s, x, y, size, c, step=None, down=0):
    f = ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc', size); step = step or size + 4
    for k, ch in enumerate(s):
        o = (k - (len(s) - 1) / 2) * step; m = Image.new('L', im.size, 0)
        ImageDraw.Draw(m).text((x + (0 if down else o), y + (o if down else 0)), ch, 255, f, anchor='mm'); im.paste(rgb(c), (0, 0), m.point(lambda v: 255 if v > 120 else 0))
def bulbs(d, w, h, c, step=12, r=2, m=5):
    for x in range(m, w - m + 1, step): [d.ellipse((x - r, y - r, x + r, y + r), fill=rgb(c)) for y in (m, h - m)]
    for y in range(m, h - m + 1, step): [d.ellipse((x - r, y - r, x + r, y + r), fill=rgb(c)) for x in (m, w - m)]
def sign(name, s, w, h, size, bg, col, edge, step=None, down=0, lamps=None):
    im, d = pic(w, h, bg); d.rectangle((0, 0, w - 1, h - 1), outline=rgb(edge), width=3)
    if lamps: bulbs(d, w, h, lamps)
    put(im, s, w // 2, h // 2, size, col, step, down); im.save(T(name))

# ---- the ground: granite slabs in warm and cool grey (4 x 4 m), and the lighter band down the middle
for n, cols, a, b in (('nj_slab', ('#B9B0A8', '#C2B9B0', '#AFA8A2', '#C8BDB2', '#B4AAA6'), 40, 20), ('nj_band', ('#D8C49A', '#E0CEA8', '#D0BA8E', '#DCC8A0'), 20, 20)):
    im, d = pic(160, 160, '#9A928C' if n == 'nj_slab' else '#B8A478')
    for j, y in enumerate(range(0, 160, b)):
        for x in range(-(j % 2) * (a // 2), 160, a): d.rectangle((x, y, x + a - 2, y + b - 2), fill=rgb(R.choice(cols)))
    im.save(T(n))

# ---- walls, one floor each
def arch(d, x, y, w, h, frame, glass):
    d.pieslice((x - 4, y - w / 2 - 4, x + w + 4, y + w / 2 + 4), 180, 360, fill=rgb(frame)); d.rectangle((x - 4, y, x + w + 4, y + h + 4), fill=rgb(frame))
    d.pieslice((x, y - w / 2, x + w, y + w / 2), 180, 360, fill=rgb(glass)); d.rectangle((x, y, x + w, y + h), fill=rgb(glass)); d.rectangle((x + w / 2 - 1, y - w / 2, x + w / 2 + 1, y + h), fill=rgb(frame)); d.rectangle((x, y, x + w, y + 2), fill=rgb(frame))
im, d = pic(120, 120, '#E6CFA0'); d.rectangle((0, 0, 119, 7), fill=rgb('#F4E4BE')); d.rectangle((0, 8, 119, 10), fill=rgb('#C0A070'))
for x in (0, 108): d.rectangle((x, 11, x + 11, 119), fill=rgb('#F2DEB2')); d.rectangle((x + 5, 14, x + 6, 116), fill=rgb('#CDB080'))
arch(d, 38, 46, 44, 58, '#FAEECB', '#5E6E78'); d.rectangle((28, 109, 92, 114), fill=rgb('#FAEECB')); im.save(T('ns_food'))
im, d = pic(120, 120, '#C08A78')
for y in range(0, 120, 6):
    for x in range(-(y // 6 % 2) * 7, 120, 14): d.rectangle((x, y, x + 12, y + 4), fill=shade('#C48E7C', R.choice((.92, .98, 1.04))))
for x in (14, 68): d.rectangle((x, 22, x + 38, 100), fill=rgb('#F0E2CC')); d.rectangle((x + 5, 28, x + 33, 94), fill=rgb('#56666E')); d.rectangle((x + 18, 28, x + 20, 94), fill=rgb('#F0E2CC')); d.rectangle((x + 5, 50, x + 33, 52), fill=rgb('#F0E2CC'))
d.rectangle((0, 110, 119, 119), fill=rgb('#E6D6BE')); im.save(T('ns_pink'))
im, d = pic(120, 128, '#CDB48E')
for x in (0, 60): d.rectangle((x, 0, x + 13, 127), fill=rgb('#E4CEA6')); d.rectangle((x + 13, 0, x + 14, 127), fill=rgb('#A88E68')); d.rectangle((x + 22, 18, x + 52, 104), fill=rgb('#EFDDB8')); d.rectangle((x + 26, 22, x + 48, 100), fill=rgb('#4E5E6A')); d.rectangle((x + 36, 22, x + 37, 100), fill=rgb('#EFDDB8')); d.rectangle((x + 24, 106, x + 50, 112), fill=rgb('#A07E50'))
d.rectangle((0, 119, 119, 127), fill=rgb('#EFDDB8')); im.save(T('ns_hotel'))
im, d = pic(120, 120, '#8E5A44')
for y in range(0, 120, 6):
    for x in range(-(y // 6 % 2) * 7, 120, 14): d.rectangle((x, y, x + 12, y + 4), fill=shade('#96604A', R.choice((.9, .98, 1.05))))
d.rectangle((14, 20, 106, 92), fill=rgb('#3A2018')); d.rectangle((18, 24, 102, 88), fill=rgb('#5E6E76'))
for x in range(18, 104, 14): d.rectangle((x, 24, x + 2, 88), fill=rgb('#3A2018'))
for y in (40, 56, 72): d.rectangle((18, y, 102, y + 2), fill=rgb('#3A2018'))
d.rectangle((0, 104, 119, 119), fill=rgb('#6E2A1E')); [d.rectangle((x, 104, x + 5, 119), fill=rgb('#D8A84A')) for x in range(6, 120, 24)]; im.save(T('ns_snack'))

# ---- shop fronts, 4 x 3 metres
def thing(d, kind, x, y):
    P = lambda *c: rgb(R.choice(c))
    if kind == 'tea': c = P('#B8342E', '#2E6A4A', '#D8A83A', '#26466A'); d.rectangle((x + 1, y - 14, x + 11, y), fill=c); d.rectangle((x + 1, y - 16, x + 11, y - 13), fill=rgb('#E8C878')); d.rectangle((x + 3, y - 10, x + 9, y - 4), fill=rgb('#F4ECD8'))
    elif kind == 'sweet': d.rectangle((x, y - 15, x + 12, y), fill=rgb('#E4F0F2')); [d.rectangle((x + 1 + a * 3, y - 2 - b * 3, x + 3 + a * 3, y - b * 3), fill=P('#E8485A', '#F6C23A', '#5AB87A', '#F08AB0', '#6AA8E8', '#F4F0E8')) for a in range(4) for b in range(4)]; d.rectangle((x, y - 17, x + 12, y - 15), fill=rgb('#C8323A'))
    elif kind == 'silk': c = P('#C8323A', '#D88AA8', '#3A72B4', '#E8B84A', '#5E9A7A', '#7A5A9A'); d.rectangle((x, y - 30, x + 13, y), fill=c); [d.line((x + k, y - 30, x + k, y), fill=shade(c, .8)) for k in (3, 8)]; d.point([(x + 5, y - 20), (x + 10, y - 12), (x + 6, y - 6)], fill=rgb('#F6E6BC'))
    elif kind == 'gold': d.ellipse((x + 1, y - 14, x + 11, y - 4), outline=rgb('#E0A82E'), width=2); d.rectangle((x, y - 2, x + 12, y), fill=rgb('#8E1E26')); d.rectangle((x + 5, y - 5, x + 7, y - 2), fill=rgb('#F6D266'))
    elif kind == 'bun': [d.rectangle((x, y - 6 - k * 6, x + 13, y - 1 - k * 6), fill=rgb('#D8B070' if k % 2 else '#C89C5C')) for k in range(3)]; d.ellipse((x + 2, y - 23, x + 11, y - 17), fill=rgb('#FBF4E6'))
    elif kind == 'cake': c = P('#E8C070', '#D8A050', '#9ABA6A', '#F0D8A0'); [d.rectangle((x + a * 7, y - 5 - b * 6, x + 5 + a * 7, y - 1 - b * 6), fill=c) for a in range(2) for b in range(2)]
    elif kind == 'shoe': c = P('#26262C', '#C8323A', '#3A4A7A', '#E8B8C4'); d.ellipse((x, y - 7, x + 13, y), fill=c); d.rectangle((x, y - 1, x + 13, y + 1), fill=rgb('#F4F0E8')); d.ellipse((x + 3, y - 6, x + 8, y - 3), fill=shade(c, .55))
    elif kind == 'med': c = P('#F4F0E8', '#C8343A', '#3E8A5A', '#E8C24A'); d.rectangle((x, y - 11, x + 12, y), fill=c); d.rectangle((x, y - 7, x + 12, y - 4), fill=shade(c, .72))
def shop(name, s, wall, band, text, kind, glow='#FBE8C0'):
    im, d = pic(160, 120, wall); d.rectangle((0, 0, 160, 4), fill=shade(wall, .8)); d.rectangle((6, 7, 153, 33), fill=rgb(band)); d.rectangle((6, 7, 153, 33), outline=rgb('#E8B84A'), width=2); put(im, s, 80, 20, 20, text, 28)
    for a, b in ((8, 58), (102, 152)):
        d.rectangle((a, 38, b, 106), fill=rgb('#3E2A20')); d.rectangle((a + 2, 40, b - 2, 104), fill=rgb(glow)); d.rectangle((a + 2, 92, b - 2, 104), fill=shade(glow, .84))
        for y in ((98,) if kind == 'silk' else (66, 98)): d.rectangle((a + 4, y + 2, b - 4, y + 4), fill=rgb('#8E5A32')); [thing(d, kind, x, y) for x in (a + 5, a + 19, a + 33)]
        d.rectangle((a, 106, b, 119), fill=shade(wall, .7))
    d.rectangle((62, 38, 98, 119), fill=rgb('#3E2A20')); d.rectangle((65, 41, 95, 119), fill=rgb('#FFF2CE')); d.rectangle((65, 100, 95, 119), fill=rgb('#D8B888')); d.rectangle((70, 78, 90, 100), fill=rgb('#A8683A')); [thing(d, kind, x, 77) for x in (68, 81)]; im.save(T(name))
shop('sh_nfood', '食品', '#8E2A22', '#5A1E6E', '#F6D88A', 'cake'); shop('sh_ntea', '茶叶', '#2E4A36', '#1E3626', '#F6D88A', 'tea'); shop('sh_nsweet', '糖果', '#E8C8B0', '#D8303A', '#FFFFFF', 'sweet'); shop('sh_nsilk', '丝绸', '#5A2632', '#7A1E2E', '#F6E6BC', 'silk')
shop('sh_ngold', '金店', '#A8202A', '#8E1620', '#F6D266', 'gold', '#FFF0C8'); shop('sh_ncake', '糕点', '#C89858', '#8E3A22', '#FBE8C0', 'cake'); shop('sh_nshoe', '布鞋', '#4A3A2E', '#2A2220', '#F6D88A', 'shoe'); shop('sh_nbun', '汤包', '#7A2A20', '#B4261E', '#FFE9A8', 'bun', '#FFDE9A'); shop('sh_nmed', '药房', '#3A3230', '#26201E', '#E8C878', 'med')

# ---- signs and neon
im, d = pic(420, 60, '#4A1E8E'); [d.line((x, 0, x, 59), fill=shade('#6A2EC0', .7 + .5 * abs(math.sin(x / 40)))) for x in range(420)]; d.rectangle((0, 0, 419, 59), outline=rgb('#E8A8FF'), width=3); put(im, '上海食品商店', 210, 30, 40, '#FFF0C0', 62); im.save(T('sign_nfood'))
sign('sign_nhotel', '欢迎光临', 300, 64, 42, '#5A1418', '#FFE08A', '#F6C24A', 72, 0, '#FFF0B0')
sign('sign_nzong', '粽子', 72, 180, 46, '#1E6A3E', '#FFF6DA', '#F6D266', 60, 1)
sign('sign_nsnack', '上海小吃', 300, 64, 42, '#8E1A16', '#FFE08A', '#FF6A3A', 64, 0, '#FFD070')
sign('sign_nalley', '小吃街', 240, 64, 42, '#26101E', '#FF5A6A', '#5AE0FF', 66, 0, '#FFD070')
sign('sign_nphoto', '老上海照相馆', 320, 56, 34, '#2E1A12', '#F6D88A', '#C8922E', 48)
sign('sign_nsquid', '烤鱿鱼', 348, 46, 34, '#C8321E', '#FFF2C0', '#F6C24A', 70)
sign('sign_nbun', '生煎包', 160, 50, 34, '#F6C24A', '#8E1A16', '#8E1A16', 46); sign('sign_ntea', '竹筒茶', 160, 50, 34, '#1E5A36', '#C8F6A0', '#8AE06A', 46); sign('sign_nskew', '一串8元', 160, 50, 30, '#FFF2C0', '#C8201E', '#C8201E', 33)
sign('sign_nroof', '大酒店', 280, 90, 74, '#2A0A0C', '#FF3A32', '#2A0A0C', 90)
for n, s, bg, c, e in (('sign_nv1', '茶庄', '#10281C', '#6AF0A0', '#3AE88A'), ('sign_nv2', '丝绸', '#2A0E2A', '#FF7AD0', '#FF5AC8'), ('sign_nv3', '饭店', '#2A0E0C', '#FF6A4A', '#FFB03A'), ('sign_nv4', '药房', '#0E1E32', '#6AD8FF', '#5AD0FF'), ('sign_nv5', '点心', '#32200A', '#FFD84A', '#FF8A3A')): sign(n, s, 64, 150, 42, bg, c, e, 58, 1)
im, d = pic(160, 160, '#1A0A0A'); d.ellipse((4, 4, 155, 155), fill=rgb('#A81A16'), outline=rgb('#FFD070'), width=5); d.ellipse((18, 18, 141, 141), outline=rgb('#FF8A4A'), width=3); put(im, '汤', 80, 78, 92, '#FFF0C0'); im.save(T('sign_ntang'))
# the tall column of light: blue at the top, violet and pink below, with falling sparks (2 x 13 m)
im, d = pic(64, 416, '#2030C0')
for y in range(416): k = y / 415; d.line((0, y, 63, y), fill=(int(30 + 200 * k), int(110 - 60 * k), int(250 - 40 * k)))
for y in range(0, 416, 8): d.line((0, y, 63, y), fill=(20, 20, 90))
for x in range(0, 64, 8): d.line((x, 0, x, 415), fill=(20, 20, 90))
for _ in range(70): x, y = R.randrange(8) * 8 + 1, R.randrange(52) * 8 + 1; d.rectangle((x, y, x + 6, y + 6), fill=rgb(R.choice(('#BFE8FF', '#FFFFFF', '#FFB0F0', '#8AB8FF'))))
im.save(T('sign_nled'))
# the tree of the food hall, in red light
im, d = pic(120, 150, '#3A0E10'); d.ellipse((4, 4, 115, 105), fill=rgb('#5A1214'))
def limb(x, y, a, l, w):
    if l < 7: d.ellipse((x - 4, y - 4, x + 4, y + 4), fill=rgb('#FF4A3A')); return
    e, f = x + math.cos(a) * l, y + math.sin(a) * l; d.line((x, y, e, f), fill=rgb('#FF6A4A'), width=max(2, int(w))); [limb(e, f, a + q, l * .74, w * .7) for q in (-.5, .42)]
limb(60, 146, -math.pi / 2, 38, 10); im.save(T('sign_ntree'))
# old Shanghai in brown: a street with a tram, a tower and people with parasols
im, d = pic(420, 180, '#D8B888'); d.rectangle((0, 120, 419, 179), fill=rgb('#B08E62'))
for k, (x, w, h) in enumerate(((0, 60, 84), (60, 46, 66), (106, 58, 96), (256, 54, 90), (310, 44, 70), (354, 66, 100))):
    c = ('#8E6A46', '#A07E56', '#7E5C3C')[k % 3]; d.rectangle((x, 120 - h, x + w - 2, 124), fill=rgb(c)); [d.rectangle((a, b, a + 6, b + 9), fill=rgb('#F0D8A8')) for a in range(x + 6, x + w - 8, 12) for b in range(126 - h, 104, 16)]
d.rectangle((196, 30, 216, 122), fill=rgb('#9A7850')); d.polygon([(192, 30), (206, 6), (220, 30)], fill=rgb('#6E5034')); d.ellipse((199, 36, 213, 50), fill=rgb('#F6E6C4')); d.line((206, 43, 206, 38), fill=rgb('#4A3422')); d.line((206, 43, 210, 45), fill=rgb('#4A3422'))
for y in (138, 164): d.line((0, y, 419, y - 4), fill=rgb('#8E6E48'), width=2)
d.rectangle((226, 104, 300, 146), fill=rgb('#5E7050')); d.rectangle((226, 104, 300, 112), fill=rgb('#E8D8B0')); [d.rectangle((x, 116, x + 9, 128), fill=rgb('#F6E6C4')) for x in range(230, 296, 12)]; [d.ellipse((x, 141, x + 9, 150), fill=rgb('#3A2A1E')) for x in (236, 282)]; d.line((263, 104, 280, 84), fill=rgb('#4A3422'), width=2); d.line((0, 84, 419, 84), fill=rgb('#7E6040'))
for x, c, p in ((40, '#5A3A2A', '#C86A5A'), (84, '#3A3440', 0), (128, '#8E4A5A', '#E8D8B0'), (160, '#4A3A30', 0), (336, '#6E4A5E', '#D89A6A'), (384, '#3A3028', 0)): d.ellipse((x - 4, 128, x + 4, 136), fill=rgb('#E8C49A')); d.polygon([(x - 5, 137), (x + 5, 137), (x + 8, 166), (x - 8, 166)], fill=rgb(c)); p and (d.pieslice((x - 16, 112, x + 16, 138), 180, 360, fill=rgb(p)), d.line((x, 124, x + 5, 146), fill=rgb('#4A3422')))
d.rectangle((0, 0, 419, 179), outline=rgb('#5A3A22'), width=6); im.save(T('sign_nmural'))
im, d = pic(80, 110, '#3A2418'); d.rectangle((5, 5, 74, 104), fill=rgb('#E0C294'))  # a photo board: a lady in a long dress
d.ellipse((31, 20, 49, 42), fill=rgb('#F0D4AE')); d.pieslice((28, 14, 52, 38), 180, 360, fill=rgb('#3A241A')); d.ellipse((46, 24, 55, 34), fill=rgb('#3A241A')); d.polygon([(28, 44), (52, 44), (56, 98), (24, 98)], fill=rgb('#A8483E')); [d.ellipse((x, y, x + 5, y + 5), fill=rgb('#F0D090')) for x, y in ((32, 54), (44, 64), (32, 76), (45, 86))]; im.save(T('sign_nboard'))
# the price board of the squid stall
im, d = pic(90, 78, '#F6ECD2'); d.rectangle((0, 0, 89, 77), outline=rgb('#8E2A1E'), width=3)
for y, a, b in ((17, '烤鱿鱼', '8'), (39, '生煎包', '10'), (61, '热茶', '3')): put(im, a, 30, y, 14, '#5A221C', 15); put(im, b, 72, y, 15, '#C8201E', 9)
im.save(T('board_squid'))
# tall name boards that hang over the street, one behind the other
for n, t, bg, c in (('sign_nw1', '眼镜大全', '#1E4A3A', '#F4ECD0'), ('sign_nw2', '百年钟表', '#1E3E7A', '#F6E6BC'), ('sign_nw3', '老号食品', '#7A1A1E', '#F6D88A'), ('sign_nw4', '布鞋帽子', '#C8861E', '#3A1A0E'), ('sign_nw5', '百货商场', '#124E48', '#FFFFFF')):
    im, d = pic(64, 256, '#1E1A22'); d.rounded_rectangle((2, 2, 61, 253), 22, fill=rgb(bg), outline=rgb('#D8B060'), width=3); put(im, t, 32, 128, 40, c, 54, 1); im.save(T(n))

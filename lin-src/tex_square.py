# python tex_square.py : draws the pictures of People's Square and the old banks (38-square.js) into tex/. All names are plain words, nobody's brand
import os, random
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__)); T = lambda n: os.path.join(here, 'tex', n + '.png'); R = random.Random(61)
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in rgb(c))
def pic(w, h, c): im = Image.new('RGB', (w, h), rgb(c)); return im, ImageDraw.Draw(im)
def put(im, s, x, y, size, c, step=None, down=0, font='msyhbd.ttc'):
    f = ImageFont.truetype('C:/Windows/Fonts/' + font, size); step = step or size + 4
    for k, ch in enumerate(s):
        o = (k - (len(s) - 1) / 2) * step; m = Image.new('L', im.size, 0)
        ImageDraw.Draw(m).text((x + (0 if down else o), y + (o if down else 0)), ch, 255, f, anchor='mm'); im.paste(rgb(c), (0, 0), m.point(lambda v: 255 if v > 120 else 0))
def sign(name, s, w, h, size, bg, col, edge, step=None, down=0):
    im, d = pic(w, h, bg); d.rectangle((0, 0, w - 1, h - 1), outline=rgb(edge), width=3); put(im, s, w // 2, h // 2, size, col, step, down); im.save(T(name))
def blocks(d, w, h, c, bw, bh):
    for j, y in enumerate(range(0, h, bh)):
        for x in range(-(j % 2) * (bw // 2), w, bw): d.rectangle((x, y, x + bw - 2, y + bh - 2), fill=shade(c, R.choice((.95, .98, 1, 1.03))))

# ---- the custom house: grey stone, a tall window between two ribs (3 x 3.4 m)
im, d = pic(120, 136, '#8E8878'); blocks(d, 120, 136, '#B4AC9A', 40, 17)
for x in (0, 102): d.rectangle((x, 0, x + 17, 135), fill=rgb('#C4BCA8')); d.rectangle((x + 17, 0, x + 18, 135), fill=rgb('#8E8674'))
d.rectangle((36, 16, 84, 112), fill=rgb('#D0C8B4')); d.rectangle((41, 21, 79, 107), fill=rgb('#465A6C'))
for x in (53, 66): d.rectangle((x, 21, x + 2, 107), fill=rgb('#2E3A46'))
for y in (48, 76): d.rectangle((41, y, 79, y + 2), fill=rgb('#2E3A46'))
d.rectangle((32, 112, 88, 118), fill=rgb('#DAD2BE')); im.save(T('bk_stone'))
# its frieze: a band of upright grooves
im, d = pic(120, 48, '#C4BCA8')
for x in range(4, 120, 12): d.rectangle((x, 10, x + 5, 38), fill=rgb('#948C7A'))
d.rectangle((0, 0, 119, 5), fill=rgb('#DAD2BE')); d.rectangle((0, 42, 119, 47), fill=rgb('#DAD2BE')); im.save(T('bk_frieze'))
# ---- the pale one of 1930: smooth plaster, a small blue window in many panes (2.8 x 3.4 m)
im, d = pic(112, 136, '#D8D2BC')
for x in (0, 96): d.rectangle((x, 0, x + 15, 135), fill=rgb('#E6E0CC')); d.rectangle((x + (15 if not x else 0), 0, x + (15 if not x else 0), 135), fill=rgb('#B4AE98'))
d.rectangle((30, 30, 82, 104), fill=rgb('#A8A28E')); d.rectangle((33, 33, 79, 101), fill=rgb('#4E7088'))
for x in (44, 56, 67): d.rectangle((x, 33, x + 1, 101), fill=rgb('#26343E'))
for y in (49, 66, 83): d.rectangle((33, y, 79, y + 1), fill=rgb('#26343E'))
d.rectangle((28, 102, 84, 106), fill=rgb('#EEE8D6')); im.save(T('bk_pale'))
# its gate: black polished stone and a golden grille
im, d = pic(176, 176, '#1E242C'); blocks(d, 176, 176, '#262E38', 44, 22); d.rectangle((34, 56, 142, 175), fill=rgb('#10141A'))
for x in range(38, 140, 12): d.rectangle((x, 60, x + 4, 175), fill=rgb('#C89A3E')); d.rectangle((x, 60, x + 1, 175), fill=rgb('#F0CC74'))
for y in (66, 96, 138, 168):
    d.rectangle((36, y, 140, y + 4), fill=rgb('#D8AC4E'))
for x in range(44, 136, 24): d.ellipse((x - 5, 110, x + 9, 124), outline=rgb('#F0CC74'), width=3)
put(im, '银行', 88, 30, 34, '#F0CC74', 46); im.save(T('front_bank'))
# ---- the clock tower house by the park: grey stone, and a strip of red brick between white frames (3 x 3.4 m)
im, d = pic(120, 136, '#A8A08E'); blocks(d, 120, 136, '#C2BAA8', 40, 17)
d.rectangle((34, 20, 86, 112), fill=rgb('#E2DAC8')); d.rectangle((40, 26, 80, 106), fill=rgb('#4E6070')); d.rectangle((59, 26, 61, 106), fill=rgb('#E2DAC8')); d.rectangle((40, 54, 80, 56), fill=rgb('#E2DAC8')); d.rectangle((30, 112, 90, 117), fill=rgb('#E8E0CE')); im.save(T('ps_stone'))
im, d = pic(40, 80, '#A8503C')
for y in range(0, 80, 8):
    for x in range(-(y // 8 % 2) * 6, 40, 12): d.rectangle((x, y, x + 9, y + 5), fill=shade('#B85A44', R.choice((.84, .95, 1.06))))
im.save(T('ps_brick'))
# ---- the department store: bent glass in green and white bands (4 x 3 m), and its name
im, d = pic(160, 120, '#EDE6D6'); d.rectangle((0, 24, 159, 104), fill=rgb('#5E8A86'))
for x in range(0, 160, 32): d.rectangle((x, 24, x + 2, 104), fill=rgb('#DDE8E4')); d.polygon([(x + 6, 100), (x + 18, 28), (x + 24, 28), (x + 12, 100)], fill=rgb('#7EAAA4'))
d.rectangle((0, 62, 159, 65), fill=rgb('#3E625E')); im.save(T('ps_glass'))
sign('sign_pstore', '百货大楼', 224, 56, 40, '#F2ECDE', '#D0342C', '#D8C8A0', 52)
# ---- signs
sign('sign_people', '人民广场', 224, 64, 44, '#7E2E26', '#F6DC9A', '#C89A54', 52)
sign('sign_park', '人民公园', 208, 56, 38, '#2E5A3E', '#F4EFE0', '#E0CC94', 48)
sign('sign_museum', '博物馆', 176, 56, 42, '#5E4A38', '#F6E2B0', '#C8A468', 54)
sign('sign_metro', '地铁', 112, 56, 40, '#C8323A', '#FFFFFF', '#F4F0EC', 46)
sign('sign_peoplew', '人民广场', 180, 60, 34, '#1E5AA0', '#FFFFFF', '#FFFFFF', 40)
sign('sign_custom', '海关', 120, 52, 36, '#A89F8A', '#F6E2B0', '#C4BCA8', 46)
sign('sign_marry', '相亲角', 160, 56, 40, '#F4DDE0', '#C8324E', '#E8909E', 48)
# the golden tower says it to the whole river: I love Shanghai
im, d = pic(240, 84, '#2A1A10'); put(im, '我爱上海', 120, 42, 50, '#FF6A5A', 57); im.save(T('sign_love'))
# ---- a big screen, all red with a dancer made of light
im, d = pic(200, 150, '#7E1218')
for k in range(9): d.polygon([(200 - k * 26, 0), (230 - k * 26, 0), (60 - k * 26, 150), (24 - k * 26, 150)], fill=shade('#D8242C', .55 + k * .07))
d.ellipse((104, 30, 118, 46), fill=rgb('#2A0A10')); d.polygon([(106, 46), (118, 46), (126, 92), (98, 92)], fill=rgb('#2A0A10')); d.polygon([(118, 48), (150, 26), (152, 30), (120, 58)], fill=rgb('#2A0A10')); d.polygon([(106, 48), (78, 70), (80, 74), (106, 58)], fill=rgb('#2A0A10')); d.polygon([(98, 92), (106, 92), (98, 134), (92, 134)], fill=rgb('#2A0A10')); d.polygon([(116, 92), (126, 92), (140, 130), (134, 132)], fill=rgb('#2A0A10'))
im.save(T('sign_pscreen'))
# ---- the papers of the parents in the park: who I am, how tall, what I look for
for n, (c, s) in enumerate((('#FBF6E8', '女'), ('#F8E4E8', '男'), ('#E6F0F4', '女'))):
    im, d = pic(56, 76, c); d.rectangle((0, 0, 55, 75), outline=rgb('#B4A890')); put(im, s, 28, 18, 24, '#C8323A')
    for y in range(36, 72, 7): d.rectangle((7, y, 7 + R.randint(22, 40), y + 2), fill=rgb('#5A5660'))
    im.save(T('ps_note%d' % n))
# ---- a flag for the lamps of the square
im, d = pic(40, 96, '#E8E0F0'); [d.rectangle((0, y, 39, y + 11), fill=shade('#9A7AC4', 1.35 - y / 200)) for y in range(60, 96, 12)]; put(im, '上海', 20, 32, 22, '#5A3A8A', 25, 1); im.save(T('ps_flag'))
# ---- the tall tower behind the park: blue glass between pale upright bars (3 x 3 m a piece of 6 floors, as the other towers)
im, d = pic(64, 96, '#7E94A6')
for j in range(6):
    for i in range(4): d.rectangle((i * 16 + 3, j * 16 + 2, i * 16 + 15, j * 16 + 13), fill=shade('#4E7694', R.choice((.86, .95, 1.05, 1.16))))
for i in range(4): d.rectangle((i * 16, 0, i * 16 + 1, 95), fill=rgb('#C4CED6'))
im.save(T('tw_blue'))
# green glass for the river front
im, d = pic(64, 96, '#2E4E4C')
for j in range(6):
    for i in range(4): d.rectangle((i * 16 + 1, j * 16 + 3, i * 16 + 14, j * 16 + 13), fill=shade('#3E7A72', R.choice((.8, .92, 1.05, 1.2))))
im.save(T('tw_green'))

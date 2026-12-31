# python tex_school.py : draws the pictures of the streets behind the canal in Suzhou (39-suzhou-school.js) into tex/
import os, random, math
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__)); T = lambda n: os.path.join(here, 'tex', n + '.png'); R = random.Random(5)
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in c)
def pic(w, h, c): im = Image.new('RGB', (w, h), rgb(c)); return im, ImageDraw.Draw(im)
def put(im, s, x, y, size, c, step=None, down=0):
    f = ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc', size); step = step or size + 4
    for k, ch in enumerate(s):
        o = (k - (len(s) - 1) / 2) * step; m = Image.new('L', im.size, 0)
        ImageDraw.Draw(m).text((x + (0 if down else o), y + (o if down else 0)), ch, 255, f, anchor='mm'); im.paste(rgb(c), (0, 0), m.point(lambda v: 255 if v > 120 else 0))
def plate(name, s, w, h, size, bg, col, edge, step=None, down=0):
    im, d = pic(w, h, bg); d.rectangle((0, 0, w - 1, h - 1), outline=rgb(edge), width=3); d.rectangle((6, 6, w - 7, h - 7), outline=shade(rgb(edge), .8)); put(im, s, w // 2, h // 2, size, col, step, down); im.save(T(name))
plate('sign_sc_school', '平江小学', 280, 64, 46, '#8E2620', '#F6D88A', '#C8922E', 62)
plate('sign_sc_post', '平江小学', 58, 232, 38, '#F4F0E4', '#2A2422', '#B08A4A', 50, 1)
plate('sign_sc_way', '学校', 104, 46, 32, '#1E5AA0', '#FFFFFF', '#0E2E5A', 42)
plate('sign_sc_food', '早点', 128, 56, 40, '#B4342A', '#FFE6A0', '#7A1E1A', 52)
plate('sign_sc_veg', '蔬菜', 128, 56, 40, '#2E6A44', '#F4F0E4', '#1E4A2E', 52)
# one flat, one floor high: a window with an air conditioner under it, and a glazed balcony. Repeats sideways and upwards
im, d = pic(160, 112, '#E4DCCB')
for k in range(260): x, y = R.randint(0, 156), R.randint(0, 111); d.line((x, y, x + 3, y), fill=rgb(R.choice(('#DDD4C2', '#EAE3D4'))))
d.rectangle((0, 0, 159, 5), fill=rgb('#B8AE9C')); d.rectangle((0, 6, 159, 7), fill=rgb('#CFC6B4'))
d.rectangle((14, 28, 62, 74), fill=rgb('#F6F2E8')); d.rectangle((18, 32, 58, 70), fill=rgb('#5A7686')); d.polygon((18, 32, 40, 32, 18, 58), fill=rgb('#7E9AA8')); d.rectangle((37, 32, 39, 70), fill=rgb('#F6F2E8'))
d.rectangle((22, 82, 54, 104), fill=rgb('#F2F0EA'), outline=rgb('#A8A49A')); d.ellipse((25, 85, 42, 102), fill=rgb('#8E9294')); d.ellipse((30, 90, 37, 97), fill=rgb('#5E6266'))
d.rectangle((78, 20, 150, 108), fill=rgb('#C8BEAA')); d.rectangle((82, 24, 146, 72), fill=rgb('#6A8694'))
for x in (82, 103, 124, 144): d.rectangle((x, 24, x + 2, 72), fill=rgb('#EDE8DC'))
d.rectangle((86, 40, 98, 72), fill=rgb('#C87A5A')); d.rectangle((106, 34, 120, 72), fill=rgb('#D8C08A')); d.rectangle((82, 74, 146, 104), fill=rgb('#D8CFBC'))
for x in range(88, 146, 8): d.rectangle((x, 78, x + 1, 100), fill=rgb('#A89E8C'))
im.save(T('sc_flat'))
# one bay of the school: big windows over a coloured panel
im, d = pic(160, 128, '#F2EBDA'); d.rectangle((0, 0, 159, 7), fill=rgb('#B4543A')); d.rectangle((0, 8, 7, 127), fill=rgb('#D8C8AA'))
d.rectangle((18, 24, 150, 92), fill=rgb('#FFFFFF'))
for x in (22, 54, 86, 118): d.rectangle((x, 28, x + 28, 88), fill=rgb('#5E8CA0')); d.polygon((x, 28, x + 18, 28, x, 56), fill=rgb('#86B0C0')); d.rectangle((x, 56, x + 28, 58), fill=rgb('#FFFFFF'))
for x, c in ((26, '#F2C23A'), (60, '#E8604A'), (92, '#6AB86A'), (126, '#F2C23A')): d.rectangle((x, 72, x + 12, 86), fill=rgb(c))
d.rectangle((18, 96, 150, 120), fill=rgb('#D8785A')); d.rectangle((18, 96, 150, 98), fill=rgb('#B4543A')); im.save(T('sc_bay'))
# the clock on the school: four o'clock
im, d = pic(72, 72, '#8E2620'); d.ellipse((4, 4, 67, 67), fill=rgb('#FBF6E8'), outline=rgb('#E8B84A'), width=3)
for k in range(12): a = k * math.pi / 6; d.line((36 + 25 * math.sin(a), 36 - 25 * math.cos(a), 36 + 28 * math.sin(a), 36 - 28 * math.cos(a)), fill=rgb('#2A2422'), width=3)
base = im.copy()
for n, h in (('8', 8), ('4', 4)):
    im = base.copy(); d = ImageDraw.Draw(im); a = h * math.pi / 6; d.line((36, 36, 36 + 15 * math.sin(a), 36 - 15 * math.cos(a)), fill=rgb('#2A2422'), width=5); d.line((36, 36, 36, 14), fill=rgb('#2A2422'), width=3); d.ellipse((33, 33, 39, 39), fill=rgb('#C8281E')); im.save(T('sc_clock' + n))
# the running track, and squares to hop on
im, d = pic(160, 160, '#C8583E')
for k in range(500): x, y = R.randint(0, 157), R.randint(0, 159); d.point((x, y), fill=rgb(R.choice(('#D4644A', '#B84E36'))))
for x in (0, 53, 106): d.rectangle((x, 0, x + 3, 159), fill=rgb('#F4EDE0'))
im.save(T('sc_track'))
im, d = pic(96, 224, '#8C9490')
for k, (x, c) in enumerate(((32, '#F2C23A'), (32, '#6AB86A'), (0, '#E8604A'), (64, '#5E9AD0'), (32, '#F2C23A'), (0, '#6AB86A'), (64, '#E8604A'))):
    y = 192 - (0, 1, 2, 2, 3, 4, 4)[k] * 36; d.rectangle((x + 2, y - 4, x + 29, y + 28), fill=rgb(c), outline=rgb('#F4EDE0'), width=2); put(im, str(k + 1), x + 16, y + 12, 20, '#FFFFFF')
im.save(T('sc_hop'))

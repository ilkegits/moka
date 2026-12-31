# python tex_huaihai.py : draws the pictures of Huaihai Road, the longer Anfu Road and the skyscraper streets
# (38-lujiazui.js, 38-huaihai.js) into tex/. All names on shops are plain words, nobody's brand
import os, random, math
from PIL import Image, ImageDraw, ImageFont
here = os.path.dirname(os.path.abspath(__file__)); T = lambda n: os.path.join(here, 'tex', n + '.png'); R = random.Random(31)
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in c)
def pic(w, h, c): im = Image.new('RGB', (w, h), rgb(c)); return im, ImageDraw.Draw(im)
def put(im, s, x, y, size, c, step=None, down=0):
    f = ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc', size); step = step or size + 4
    for k, ch in enumerate(s):
        o = (k - (len(s) - 1) / 2) * step; m = Image.new('L', im.size, 0)
        ImageDraw.Draw(m).text((x + (0 if down else o), y + (o if down else 0)), ch, 255, f, anchor='mm'); im.paste(rgb(c), (0, 0), m.point(lambda v: 255 if v > 120 else 0))
def plate(name, s, w, h, size, bg, col, edge, step=None, down=0):
    im, d = pic(w, h, bg); d.rectangle((0, 0, w - 1, h - 1), outline=rgb(edge), width=3); put(im, s, w // 2, h // 2, size, col, step, down); im.save(T(name))
# street signs and name boards
for n, s, w in (('sign_huaihai', '淮海路', 180), ('sign_century', '世纪大道', 220), ('sign_lujiazui', '陆家嘴', 180)): plate(n, s, w, 60, 40, '#1E5AA0', '#FFFFFF', '#F4F0E8', 46)
plate('sign_wukang', '武康大楼', 256, 64, 44, '#4A2A20', '#F6D88A', '#C8922E', 56)
plate('sign_sweet', '甜品', 200, 64, 46, '#F4E8CE', '#B4261E', '#B4261E', 72)
plate('sign_mall', '购物中心', 288, 64, 46, '#F4F2EE', '#C8202A', '#C8202A', 62)
plate('sign_build', '前方施工', 256, 64, 42, '#F2C21E', '#26262C', '#26262C', 54)
# shop fronts, 4 x 3 metres: big clean display windows
def goods(d, kind, x, y):
    if kind == 'shoe':
        c = rgb(R.choice(('#D8303A', '#2E6AB0', '#F4F2EE', '#E8B03A'))); d.polygon([(x, y), (x, y - 7), (x + 5, y - 7), (x + 9, y - 3), (x + 14, y - 2), (x + 14, y)], fill=c); d.line((x, y + 1, x + 14, y + 1), fill=rgb('#FFFFFF'), width=2)
    elif kind == 'bag':
        c = rgb(R.choice(('#8E3A2A', '#26262C', '#D88A3A', '#C86A7E'))); d.arc((x + 2, y - 15, x + 11, y - 4), 180, 360, fill=c, width=2); d.rectangle((x, y - 10, x + 13, y), fill=c); d.rectangle((x + 5, y - 7, x + 8, y - 5), fill=rgb('#F6D266'))
    elif kind == 'cake':
        c = rgb(R.choice(('#F6D8E0', '#8E4A2A', '#F8E8B8', '#9ACA8E'))); d.rectangle((x, y - 6, x + 13, y), fill=c); d.rectangle((x, y - 8, x + 13, y - 5), fill=rgb('#FFFDF6')); d.ellipse((x + 5, y - 12, x + 9, y - 8), fill=rgb('#D8282A'))
    elif kind == 'toy':
        c = rgb(R.choice(('#E8883A', '#5AA0D8', '#F0C83A', '#D86A9A', '#8ABA5A'))); d.ellipse((x + 1, y - 9, x + 12, y), fill=c); d.ellipse((x + 2, y - 16, x + 11, y - 7), fill=c); d.ellipse((x, y - 18, x + 4, y - 14), fill=c); d.ellipse((x + 9, y - 18, x + 13, y - 14), fill=c); d.point([(x + 5, y - 12), (x + 8, y - 12)], fill=0)
    elif kind == 'glass':
        c = rgb(R.choice(('#26262C', '#8E3A2A', '#2E5E8E'))); d.ellipse((x, y - 8, x + 6, y - 2), outline=c, width=2); d.ellipse((x + 8, y - 8, x + 14, y - 2), outline=c, width=2)
    elif kind == 'coat':
        c = rgb(R.choice(('#C8A070', '#3A4A6A', '#A83A3A', '#E8E0D0', '#4E6E52'))); d.ellipse((x + 4, y - 34, x + 10, y - 28), fill=rgb('#E8D8C4')); d.polygon([(x + 1, y - 27), (x + 13, y - 27), (x + 15, y - 6), (x - 1, y - 6)], fill=c); d.rectangle((x + 4, y - 6, x + 10, y), fill=shade(c, .5))
def shop(name, s, wall, band, text, kind, glow='#FBE8C0'):
    im, d = pic(160, 120, wall); d.rectangle((0, 0, 160, 4), fill=shade(rgb(wall), .8)); d.rectangle((6, 8, 153, 32), fill=rgb(band)); d.rectangle((6, 30, 153, 32), fill=shade(rgb(band), .75)); put(im, s, 80, 20, 20, text, 26)
    for a, b in ((8, 58), (102, 152)):
        d.rectangle((a, 38, b, 106), fill=rgb('#3A3A40')); d.rectangle((a + 2, 40, b - 2, 104), fill=rgb(glow)); d.rectangle((a + 2, 40, b - 2, 48), fill=shade(rgb(glow), 1.06)); d.rectangle((a + 2, 92, b - 2, 104), fill=shade(rgb(glow), .84))
        if kind == 'coat': [goods(d, kind, x, 98) for x in (a + 7, a + 28)]
        else:
            for y in (66, 98):
                d.rectangle((a + 4, y + 2, b - 4, y + 4), fill=rgb('#A88A62')); [goods(d, kind, x, y) for x in (a + 6, a + 27)]
        d.line((a + 6, 86, a + 22, 44), fill=rgb('#FFFFFF')); d.rectangle((a, 106, b, 119), fill=shade(rgb(wall), .82))
    d.rectangle((64, 38, 96, 119), fill=rgb('#3A3A40')); d.rectangle((67, 41, 79, 116), fill=shade(rgb(glow), .92)); d.rectangle((81, 41, 93, 116), fill=shade(rgb(glow), .92)); d.rectangle((77, 74, 78, 86), fill=rgb('#C8A03A')); d.rectangle((82, 74, 83, 86), fill=rgb('#C8A03A')); im.save(T(name))
shop('sh_hshoe', '鞋店', '#F2F0EC', '#F2F0EC', '#26262C', 'shoe'); shop('sh_hbag', '皮包', '#E8E0D4', '#6E1E2A', '#F6D88A', 'bag'); shop('sh_hcake', '蛋糕', '#F4E8CE', '#F4E8CE', '#B4261E', 'cake')
shop('sh_htoy', '玩具', '#F0C83A', '#D8302E', '#FFFFFF', 'toy'); shop('sh_hglass', '眼镜', '#DCE4E8', '#2E4A6A', '#FFFFFF', 'glass'); shop('sh_hcoat', '时装', '#26282E', '#26282E', '#F4F0E8', 'coat', '#F6E4C4'); shop('sh_hcafe', '咖啡', '#2E4A3E', '#2E4A3E', '#F6E6BC', 'cake', '#F2C888')
# the way into the mall: a red frame two floors high, 6 x 6 metres
im, d = pic(240, 240, '#C01E28'); d.rectangle((14, 58, 225, 239), fill=rgb('#2A2226')); d.rectangle((20, 64, 219, 239), fill=rgb('#FBE4B0'))
for x in range(20, 220, 40): d.rectangle((x, 64, x + 3, 239), fill=rgb('#5A4A44'))
d.rectangle((20, 140, 219, 148), fill=rgb('#8E7A5E')); [goods(d, 'coat', x, 138) for x in (32, 72, 112, 152, 192)]; d.rectangle((90, 156, 150, 239), fill=rgb('#FFF6DA')); d.rectangle((119, 156, 121, 239), fill=rgb('#5A4A44')); put(im, '购物中心', 120, 31, 38, '#FFFFFF', 50); im.save(T('sh_hgate'))
# mall walls: pale stone fins; a glittering one; the golden lattice
im, d = pic(160, 120, '#E8E6E2')
for x in range(0, 160, 20): d.rectangle((x, 0, x + 5, 120), fill=rgb('#CFCCC6')); d.rectangle((x + 6, 0, x + 7, 120), fill=rgb('#B4B0AA'))
d.rectangle((0, 112, 160, 120), fill=rgb('#BDB9B2')); im.save(T('hh_fins'))
im, d = pic(160, 160, '#8E98A6')
for y in range(0, 160, 10):
    for x in range(0, 160, 10): d.polygon([(x, y + 10), (x + 5, y), (x + 10, y + 10)], fill=rgb(R.choice(('#C4D0DC', '#E8EEF4', '#7E8A9A', '#A8B6C6', '#F4E8C8'))))
im.save(T('hh_glitter'))
im, d = pic(160, 160, '#5E4420')
for k in range(-160, 320, 32): d.line((k, 0, k + 160, 160), fill=rgb('#E0B04A'), width=7); d.line((k + 160, 0, k, 160), fill=rgb('#F2CC6E'), width=6)
for x in range(0, 160, 32): d.line((x, 0, x, 160), fill=rgb('#C8963A'), width=3)
im.save(T('hh_lattice'))
# grey brick with red bands, a window with black shutters (3 x 3 metres)
im, d = pic(160, 160, '#7E8286')
for y in range(0, 160, 8):
    red = 64 < y < 84 or y > 140
    for x in range(-(y // 8 % 2) * 9, 160, 18): d.rectangle((x, y, x + 16, y + 6), fill=shade(rgb('#A8543E' if red else '#8A8E92'), R.choice((.9, .97, 1.03))))
d.rectangle((52, 24, 108, 128), fill=rgb('#D8CEB8')); d.rectangle((58, 30, 102, 120), fill=rgb('#4A5A62'))
for y in (30, 60, 90): d.rectangle((60, y + 3, 78, y + 27), fill=rgb('#A8C0C8')); d.rectangle((82, y + 3, 100, y + 27), fill=rgb('#C4D6DA'))
for x in (24, 108): d.rectangle((x, 26, x + 28, 126), fill=rgb('#26282C')); [d.line((x + 3, y, x + 25, y), fill=rgb('#40444A'), width=2) for y in range(32, 124, 7)]
im.save(T('hh_shiku'))
# stone gate with a black door (3 x 3.4 metres)
im, d = pic(160, 180, '#84888C'); d.rectangle((26, 30, 134, 180), fill=rgb('#D0C6B0')); d.pieslice((26, 0, 134, 90), 180, 360, fill=rgb('#D0C6B0')); d.pieslice((42, 14, 118, 80), 180, 360, fill=rgb('#A8543E')); d.rectangle((42, 48, 118, 58), fill=rgb('#D0C6B0')); d.rectangle((46, 60, 114, 180), fill=rgb('#1E1E22')); d.line((80, 60, 80, 180), fill=rgb('#3E3E46'), width=3)
for x in (70, 90): d.ellipse((x - 5, 114, x + 5, 124), outline=rgb('#D8A83A'), width=3)
im.save(T('hh_gate'))
# cream flats of the 1930s: window, balcony (3 x 3 metres), and a pink one
for n, wall, trim in (('hh_cream', '#E6D8B8', '#F6EED8'), ('hh_rose', '#D8A494', '#F2E0D2')):
    im, d = pic(160, 120, wall); d.rectangle((0, 112, 160, 120), fill=rgb(trim)); d.rectangle((0, 0, 160, 3), fill=shade(rgb(wall), .88))
    d.rectangle((16, 22, 66, 90), fill=rgb(trim)); d.rectangle((21, 27, 61, 85), fill=rgb('#4E6470')); d.rectangle((23, 29, 39, 83), fill=rgb('#A4BCC4')); d.rectangle((43, 29, 59, 83), fill=rgb('#C0D2D6')); d.rectangle((23, 50, 59, 52), fill=rgb(trim))
    d.rectangle((92, 14, 146, 100), fill=rgb(trim)); d.rectangle((97, 19, 141, 100), fill=rgb('#4E6470')); d.rectangle((99, 21, 118, 98), fill=rgb('#B4C8CE')); d.rectangle((121, 21, 139, 98), fill=rgb('#96B0BA'))
    d.rectangle((84, 74, 154, 77), fill=rgb('#2E3238')); d.rectangle((84, 100, 154, 106), fill=rgb(trim)); [d.line((x, 74, x, 102), fill=rgb('#2E3238'), width=2) for x in range(85, 155, 6)]
    im.save(T(n))
# green hoarding round a building site, and the net on the scaffolding
im, d = pic(160, 100, '#2E8A5A')
for x in range(0, 160, 40): d.rectangle((x, 0, x + 2, 100), fill=rgb('#1E6A42')); d.rectangle((x + 3, 0, x + 4, 100), fill=rgb('#4EA878'))
d.rectangle((0, 0, 160, 6), fill=rgb('#F4F2EC')); d.rectangle((0, 88, 160, 100), fill=rgb('#F2C21E')); [d.polygon([(x, 100), (x + 10, 88), (x + 20, 88), (x + 10, 100)], fill=rgb('#26262C')) for x in range(0, 160, 20)]; im.save(T('hh_hoard'))
im, d = pic(160, 160, '#3E7E62')
for k in range(0, 160, 20): d.line((k, 0, k, 160), fill=rgb('#6E9E86'), width=2); d.line((0, k, 160, k), fill=rgb('#C8A060' if k % 40 == 0 else '#6E9E86'), width=3)
im.save(T('hh_net'))
# big posters
def poster(name, w, h, sky, draw): im, d = pic(w, h, sky); draw(im, d); im.save(T(name))
def spring(im, d):
    for k in range(70): x = R.randint(0, 720); y = int(120 + 100 * abs(math.sin(x / 140))) + R.randint(-60, 80); r = R.randint(9, 24); c = rgb(R.choice(('#F6A8BC', '#F8C8D4', '#E8708E', '#FBE4EA'))); [d.ellipse((x + math.cos(a) * r - r * .6, y + math.sin(a) * r - r * .6, x + math.cos(a) * r + r * .6, y + math.sin(a) * r + r * .6), fill=c) for a in (0, 1.26, 2.5, 3.77, 5)]; d.ellipse((x - 4, y - 4, x + 4, y + 4), fill=rgb('#F6D266'))
    put(im, '春天', 360, 92, 104, '#C01E3E', 130)
def runner(im, d):
    d.polygon([(0, 240), (720, 120), (720, 240)], fill=rgb('#26262C')); d.polygon([(420, 176), (420, 100), (500, 100), (560, 146), (650, 158), (662, 182)], fill=rgb('#FFFFFF')); d.polygon([(416, 178), (664, 184), (660, 206), (420, 206)], fill=rgb('#F6D23A')); [d.line((510 + k * 16, 112 + k * 11, 496 + k * 16, 128 + k * 11), fill=rgb('#D8302E'), width=5) for k in range(4)]; put(im, '跑起来', 190, 100, 92, '#FFFFFF', 108)
def trip(im, d):
    d.ellipse((540, 24, 640, 124), fill=rgb('#FFF0C0')); d.polygon([(0, 240), (140, 90), (260, 200), (380, 60), (560, 240)], fill=rgb('#3E6E8E')); d.polygon([(380, 60), (340, 112), (372, 104), (396, 122), (418, 98)], fill=rgb('#F4F8FA')); d.rectangle((0, 200, 720, 240), fill=rgb('#2E8E9E')); put(im, '去旅行', 470, 140, 86, '#FFFFFF', 104)
poster('nj_ad4', 720, 240, '#FBEFF2', spring); poster('nj_ad5', 720, 240, '#E8502E', runner); poster('nj_ad6', 720, 240, '#F0A05A', trip)
# skyscrapers. The hall on the ground: 4 x 5 metres, warm light behind glass
im, d = pic(160, 200, '#39424C'); d.rectangle((4, 22, 155, 196), fill=rgb('#F6DFA8')); d.rectangle((4, 22, 155, 60), fill=rgb('#FFF0C8')); d.rectangle((4, 150, 155, 196), fill=rgb('#D8BC88')); [d.ellipse((x, 32, x + 12, 40), fill=rgb('#FFFFFF')) for x in (22, 74, 126)]; d.rectangle((30, 116, 90, 150), fill=rgb('#8E5E3A')); d.rectangle((26, 110, 94, 116), fill=rgb('#F4F0E8'))
for x in (0, 52, 104, 156): d.rectangle((x, 20, x + 4, 200), fill=rgb('#39424C'))
d.rectangle((0, 100, 160, 104), fill=rgb('#4E5A66')); d.line((12, 180, 42, 40), fill=rgb('#FFFFFF'), width=2); im.save(T('front_lobby'))
im, d = pic(160, 200, '#39424C'); d.rectangle((6, 22, 153, 196), fill=rgb('#FFEEC4')); d.rectangle((0, 58, 160, 64), fill=rgb('#4E5A66'))
for x in (6, 52, 104, 150): d.rectangle((x, 20, x + 3, 200), fill=rgb('#39424C'))
for x in (78,): d.rectangle((x, 64, x + 3, 200), fill=rgb('#39424C')); d.rectangle((x - 6, 110, x - 4, 150), fill=rgb('#C8A03A')); d.rectangle((x + 7, 110, x + 9, 150), fill=rgb('#C8A03A'))
d.rectangle((52, 196, 108, 200), fill=rgb('#8A929A')); im.save(T('front_revolve'))
def tower(name, frame, panes, vx, hy, fin=None):  # 4 x 4 metres
    im, d = pic(80, 80, frame)
    for y in range(0, 80, hy):
        for x in range(0, 80, vx): c = rgb(R.choice(panes)); d.rectangle((x + 2, y + 2, x + vx - 1, y + hy - 2), fill=c); d.line((x + 3, y + hy - 4, x + vx - 3, y + 4), fill=shade(c, 1.12))
    if fin:
        for x in range(0, 80, vx): d.rectangle((x, 0, x + 2, 80), fill=rgb(fin))
    im.save(T(name))
tower('tw_fin', '#6E8CA2', ('#7EA8C4', '#8EB6D0', '#6E98B6', '#9CC2DA'), 10, 20, '#D8E2EA'); tower('tw_dark', '#1E2A36', ('#34506A', '#2C4458', '#3E5E7A', '#4A6E8A'), 16, 20)
tower('tw_gold', '#C8A86A', ('#8A6A3A', '#A8844A', '#7A5C32', '#C09A58'), 16, 16, '#EAD09A'); tower('tw_band', '#E8ECEE', ('#6A8CA0', '#7C9EB2', '#5C7E94'), 20, 16)
# planks along the water and in the garden
im, d = pic(160, 160, '#5A4A42')
for y in range(0, 160, 10):
    for x in range(-(y // 10 % 3) * 30, 160, 90): d.rectangle((x, y, x + 88, y + 8), fill=shade(rgb('#7A665A'), R.choice((.88, .96, 1.02, 1.1))))
im.save(T('plank'))
im, d = pic(160, 160, '#2E5A34')
for k in range(420): x, y = R.randint(-4, 160), R.randint(-4, 160); d.ellipse((x, y, x + 9, y + 7), fill=rgb(R.choice(('#3E7A44', '#4E8E4E', '#2E6638', '#6AA45A', '#A8443A'))))
im.save(T('ivy'))

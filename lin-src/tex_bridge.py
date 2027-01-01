# the name on Nanpu Bridge: red characters on the pale beam. python -X utf8 tex_bridge.py
from PIL import Image, ImageDraw, ImageFont
im = Image.new('RGB', (156, 42), '#D4D6D4'); d = ImageDraw.Draw(im); f = ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc', 30); d.fontmode = '1'
for k, c in enumerate('南浦大桥'): d.text((22 + k * 37.5, 21), c, font=f, fill='#C8281E', anchor='mm')
im.save('tex/sign_nanpu.png')

# python fonts.py NotoSansSC[wght].ttf : cuts the two Chinese fonts down to the characters the game uses
# (font from github.com/google/fonts/tree/main/ofl/notosanssc ; needs fonttools and brotli)
import sys, json, os, re, tempfile
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
here = os.path.dirname(os.path.abspath(__file__)); at = lambda *p: os.path.join(here, *p)
lines = {}
for f in ('lines.json', 'lines-new.json'):
    if os.path.exists(at('data', f)): lines.update(json.load(open(at('data', f))))
cjk = lambda s: {c for c in s if '\u4e00' <= c <= '\u9fff'}
used = cjk(json.dumps(lines, ensure_ascii=False)) | cjk(open(at('page.html')).read()) | cjk(''.join(open(at('src', f)).read() for f in os.listdir(at('src'))))
words = cjk(open(at('data/words.txt')).read()) | cjk(open(at('data/english.json')).read() if os.path.exists(at('data/english.json')) else '')
extra = set(map(chr, range(32, 127))) | set('āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüńňǹḿ，。！？：、…·“”《》（）—％¥～ ')
font = instantiateVariableFont(TTFont(sys.argv[1]), {'wght': 600})
tmp = os.path.join(tempfile.gettempdir(), 'noto600.ttf'); font.save(tmp)
for name, chars in (('zh', used | extra), ('zd', words - used)):
    f = TTFont(tmp); o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'mark', 'mkmk', 'ccmp', 'locl']
    s = subset.Subsetter(o); s.populate(text=''.join(chars)); s.subset(f); f.flavor = 'woff2'; f.save(at('font', name + '.woff2'))
    print(name, len(chars), os.path.getsize(at('font', name + '.woff2')) // 1024, 'KB')
json.dump(''.join(sorted(words - used)), open(at('font/zd.json'), 'w'), ensure_ascii=False)

# python voices.py [part parts] : makes the missing voice clips in ../lin/voice/ (needs edge-tts and internet)
# Lines that anybody can say ("*") are made once for every kind of voice: <id>.<kind>.mp3
import asyncio, json, os, ssl, sys, edge_tts, edge_tts.communicate as c
if os.environ.get('SSL_CERT_FILE'): c.SSL_CTX = ssl.create_default_context(cafile=os.environ['SSL_CERT_FILE'])
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '..', 'lin', 'voice')
L = json.load(open(os.path.join(here, 'data/lines-new.json')))
X, I, J, U, A, N, B = [f'zh-CN-{v}Neural' for v in ('Xiaoxiao', 'Xiaoyi', 'Yunjian', 'Yunxi', 'Yunxia', 'Yunyang', 'liaoning-Xiaobei')]
WHO = {'Lin': (U, '+0%', '+4Hz'), 'Voice': (X, '-5%', '+8Hz'), 'Clerk': (I, '-5%', '+18Hz'), 'Uncle': (N, '-10%', '-10Hz'), 'Baker': (J, '-8%', '-8Hz'), 'Fruit seller': (X, '-6%', '+4Hz'), 'Xiaoyu': (I, '-10%', '-20Hz'), 'Traveller': (N, '-4%', '+6Hz'), 'Shop assistant': (X, '-5%', '+10Hz'), 'Cashier': (I, '-6%', '-8Hz'), 'Grandma': (B, '-10%', '-18Hz'), 'Tanghulu man': (J, '-5%', '+2Hz'), 'Granny Li': (X, '-12%', '-14Hz'), 'Kai': (U, '-3%', '-6Hz'), 'Young monk': (A, '-7%', '-4Hz'), 'Master': (J, '-15%', '-16Hz'), 'Tourist': (I, '-3%', '+8Hz'), 'Barista': (U, '-5%', '-5Hz'), 'Grandpa Zhou': (J, '-12%', '-10Hz'), 'Qingqing': (I, '-4%', '+12Hz'),
 'Pastry chef': (X, '-4%', '+16Hz'), 'Florist': (I, '-8%', '+4Hz'), 'Bookseller': (B, '-8%', '-8Hz'), 'Dumpling chef': (N, '-4%', '-4Hz'), 'Squid seller': (U, '+0%', '-8Hz'), 'Gift seller': (X, '-3%', '+8Hz'), 'Ticket lady': (I, '-6%', '-14Hz'), 'Manager': (N, '-8%', '-14Hz'), 'Xiaolan': (I, '-3%', '+6Hz'), 'Station lady': (X, '-6%', '-6Hz'), 'Dali': (U, '-2%', '-16Hz'), 'Waitress': (I, '-2%', '+22Hz'), 'Shop boy': (U, '-3%', '+14Hz'), 'Mr Chen': (N, '-14%', '-18Hz'), 'Meimei': (I, '-5%', '+8Hz'), 'Old Master': (J, '-20%', '-22Hz'), 'Guide': (X, '-4%', '+2Hz'), 'Taxi driver': (J, '-4%', '+4Hz'), 'Guard': (N, '-3%', '-6Hz'),
 # the caller is the baker with a deeper voice: whoever listens well can guess it
 'Unknown caller': (J, '-10%', '-16Hz'), 'Unknown woman': (X, '-14%', '-20Hz'), 'Man': (U, '+2%', '-8Hz'),
 # the boy who calls the wrong number, and the woman who takes photos, once they have a name
 'Scooter seller': (J, '+2%', '+8Hz'), 'House agent': (X, '+2%', '+12Hz'), 'Madam Ye': (X, '-10%', '-26Hz'),
 # the other Lin has Lin's own voice, only lower: that is the clue
 'Little girl': (I, '-6%', '+30Hz'), 'Ladder man': (J, '-12%', '-6Hz'),
 'A whisper': (U, '-14%', '-12Hz'), 'The other Lin': (U, '-6%', '-12Hz'), 'Xiaomu': (U, '-6%', '-12Hz'),
 'Yun': (X, '-3%', '+10Hz'), 'Lele': (A, '-4%', '+22Hz'), 'Teacher Wang': (X, '-8%', '+0Hz'), 'Breakfast lady': (B, '-6%', '-6Hz'), 'Vegetable man': (N, '-5%', '-6Hz'), 'Xiaohu': (A, '-2%', '+8Hz'),
 'A boy': (A, '-6%', '+6Hz'), 'Xiaoming': (A, '-6%', '+6Hz'), 'Xiaohong': (X, '-14%', '-20Hz')}
KIND = {'girl': (I, '-6%', '+0Hz'), 'woman': (X, '-5%', '+6Hz'), 'granny': (B, '-10%', '-14Hz'), 'boy': (U, '-4%', '-4Hz'), 'man': (N, '-6%', '-2Hz'), 'grandpa': (J, '-10%', '-10Hz')}
jobs = []
for i, l in L.items():
    z = ''.join(p[0] for p in l['zh'])
    for f, v in ([(f'{i}.{k}', v) for k, v in KIND.items()] if l['who'] == '*' else [(i, WHO[l['who']])]):
        p = os.path.join(out, f + '.mp3')
        if not os.path.exists(p) or os.path.getsize(p) < 900: jobs.append((p, z, v))
if len(sys.argv) > 2: jobs = jobs[int(sys.argv[1])::int(sys.argv[2])]
sem = asyncio.Semaphore(6)
async def make(p, z, v):
    async with sem:
        for k in range(5):
            try:
                await edge_tts.Communicate(z, v[0], rate=v[1], pitch=v[2]).save(p + '.part'); os.replace(p + '.part', p); return
            except Exception as e: err = e; await asyncio.sleep(1 + 2 * k)
        print('failed', p, err)
async def main(): await asyncio.gather(*[make(*j) for j in jobs])
print(len(jobs), 'clips'); asyncio.run(main())

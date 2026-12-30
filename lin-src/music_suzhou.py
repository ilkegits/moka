"""python music_suzhou.py : writes ../lin/music-suzhou.mp3, an original calm piece for Suzhou. Slow, three beats to the bar, five-note scale on D (D F G A C):
a bamboo flute (xiao) sings, a guzheng answers, a pipa plays a few high notes, and a temple bell rings far away. Shanghai's piece is in G, four beats, with piano.
The piece is LOOP seconds long and rings out after that; the game starts the next round at LOOP (SONGS in 82-audio.js) while the last notes still fade."""
import numpy as np, subprocess, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lin', 'music-suzhou.mp3')
SR = 32000; BPM = 56; BEAT = 60 / BPM; BARS = 32; LOOP = BARS * 3 * BEAT; TAIL = 8; N = int((LOOP + TAIL) * SR); R = np.random.default_rng(21)
dry = np.zeros((2, N)); wet = np.zeros((2, N)); NOTE = {n: i for i, n in enumerate('C C# D D# E F F# G G# A A# B'.split())}
hz = lambda n: 440 * 2 ** ((NOTE[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
def put(s, at, pan, vol, rev):
    i = int(at * SR); s = s[:max(0, N - i)] * vol; g = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)])[:, None] * s; dry[:, i:i + len(s)] += g; wet[:, i:i + len(s)] += g * rev
def piano(f, d=5.0): # felt piano: few overtones, soft start
    t = np.arange(int(d * SR)) / SR; s = sum(a * np.sin(2 * np.pi * f * k * (1 + .00025 * k * k) * t + k) * np.exp(-t * (.75 + .5 * k) * (f / 260) ** .35) for k, a in ((1, 1), (2, .34), (3, .12), (4, .05), (5, .02))); return s * np.minimum(1, t / .012) * np.minimum(1, (d - t) / .4)
def zheng(f, d=4.0, bend=0): # a plucked string, the bend slides up into the note
    n = int(d * SR); p = SR / f; L = int(p - .5); x = R.uniform(-1, 1, L); x = np.convolve(np.r_[x, x, x], np.ones(7) / 7, 'same')[L:2 * L]; x -= x.mean(); y = np.zeros(n); y[:L] = x; a = p - .5 - L
    for i in range(L + 1, n, L - 1):
        e = min(n, i + L - 1); j = np.arange(i, e); q = (1 - a) * y[j - L] + a * y[j - L - 1]; r = (1 - a) * y[np.maximum(0, j - L - 1)] + a * y[np.maximum(0, j - L - 2)]; y[i:e] = (.5 * q + .5 * r) * (.9972 if f < 500 else .996)
    t = np.arange(n) / SR
    if bend: pos = np.cumsum(1 - (1 - 2 ** (-bend / 12)) * np.exp(-t / .07)); y = np.interp(pos, np.arange(n), y)
    return y * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .5) * 2.2
def flute(f, d): # xiao: soft, a little air, slow vibrato that comes in late
    t = np.arange(int(d * SR)) / SR; v = 1 + .0045 * np.sin(2 * np.pi * 4.6 * t) * np.clip((t - .5) / .8, 0, 1); ph = 2 * np.pi * np.cumsum(f * v) / SR; s = np.sin(ph) + .16 * np.sin(2 * ph) + .07 * np.sin(3 * ph); air = R.normal(0, 1, len(t)); air = np.convolve(air, np.ones(9) / 9, 'same') * .025; return (s + air) * np.minimum(1, t / .22) * np.minimum(1, (d - t) / .5)
def pad(f, d): t = np.arange(int(d * SR)) / SR; return sum(np.sin(2 * np.pi * f * k * c * t + o) * a for k, a in ((1, 1), (2, .22)) for c, o in ((.9985, 0), (1.0015, 2))) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .8
def pipa(f, d=2.2): s = zheng(f, d); t = np.arange(len(s)) / SR; return s * np.exp(-t * 1.6) + .25 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 7)
def bell(f, d=11.0): # a big bronze bell across the water
    t = np.arange(int(d * SR)) / SR; return sum(a * np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * r) for k, a, r in ((.5, .5, .28), (1, 1, .38), (1.19, .45, .6), (1.5, .3, .8), (2, .4, .9), (2.74, .16, 1.6))) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / 1)
C = {'Dm': ('D2', 'A2', 'F3', 'A3', 'D4'), 'F': ('F2', 'C3', 'A3', 'C4', 'G4'), 'Bb': ('A#2', 'F3', 'D4', 'F4', 'C4'), 'C': ('C3', 'G3', 'D4', 'G4', 'A4'), 'Gm': ('G2', 'D3', 'A#3', 'D4', 'G4'), 'Am': ('A2', 'E3', 'A3', 'C4', 'G4')}
PLAN = 'Dm Dm F F  Dm Bb F C  Dm Am Bb C  Gm Bb C Dm  Bb C Dm Am  Gm Dm Bb C  Dm F Bb C  Gm C Dm Dm'.split()
for b, c in enumerate(PLAN):
    t0 = b * 3 * BEAT; q = C[c]
    for i, f in enumerate(q[:3]): put(pad(hz(f), 3 * BEAT + 2.8), max(0, t0 - .5), (-.5, .5, 0)[i], .034 if f[-1] == '2' else .022, .8)
    for beat, k, v in ((0, 0, .15), (1, 1, .09), (1.5, 2, .08), (2, 3, .09)) if 4 <= b < 28 else ((0, 0, .14), (1, 2, .08)): put(zheng(hz(q[k]), 4.6), t0 + beat * BEAT + R.uniform(0, .03), .25 - .1 * k, v * 1.2 * R.uniform(.85, 1.05), .7)
for b in (0, 8, 16, 24): put(bell(hz('D3')), b * 3 * BEAT + .05, -.1, .05, 1.4)
# melody: bar, beat, note, instrument (f flute with its length, z guzheng, i pipa), loudness
MEL = """0 1 A4 z .09|1 1 D5 z .09|1 2 C5 z .08|2 0 A4 z .10 b|2 2 G4 z .08|3 1 F4 z .08|3 2 G4 z .08
4 0 A4 f4 .06|5 1 G4 f1 .05|5 2 F4 f1 .05|6 0 G4 f2 .06|6 2 A4 f1 .05|7 0 C5 f3 .058
8 0 D5 f4 .062|9 1 C5 f1 .05|9 2 A4 f1 .05|10 0 F4 f2 .056|10 2 G4 f1 .05|11 0 G4 f3 .054|11 1 D5 i .06|11 1.5 C5 i .05|11 2 A4 i .05
12 0 D5 z .13 b|12 1 F5 z .10|12 2 D5 z .10|13 0 C5 z .12|13 1.5 A4 z .10|14 0 G4 z .12 b|14 1 A4 z .10|14 2 C5 z .10|15 0 D5 z .13|15 2 A4 z .09
16 0 F5 f3 .056|16 1 A#4 i .05|16 2 D5 i .05|17 0 G5 f1 .05|17 1 F5 f2 .052|18 0 D5 f4 .06|18 1 A4 i .05|18 2 F5 i .05|19 1 C5 f2 .054
20 0 A#4 z .11|20 1 D5 z .10|20 2 G5 z .11 b|21 0 F5 z .11|21 1 D5 z .10|21 2 A4 z .09|22 0 C5 z .11 b|22 1.5 A4 z .09|22 2 F4 z .09|23 0 G4 z .11|23 2 C5 z .08
24 0 D5 f3 .06|24 2 F5 i .05|25 0 C5 f2 .056|25 2 A4 f1 .05|25 1 A5 i .04|26 0 A4 f1 .05|26 1 G4 f1 .05|26 2 F4 f1 .05|27 0 G4 f4 .056
28 1 D5 z .10|28 2 A#4 z .08|29 0 A4 z .10 b|29 2 G4 z .08|30 0 F4 z .09|30 1 G4 z .07|30 2 A4 z .08|31 0 D4 z .10|31 1.5 A5 i .035"""
for m in MEL.replace('\n', '|').split('|'):
    b, k, n, i, v, *o = m.split(); at = (int(b) * 3 + float(k)) * BEAT + R.uniform(0, .03); v = float(v)
    if i == 'z': put(zheng(hz(n), 4.4, 2 if o else 0), at, .3, v * 1.5, .8)
    elif i == 'i': put(pipa(hz(n)), at, .55, v * 1.3, .9)
    else: put(flute(hz(n), float(i[1:]) * BEAT + .6), at, -.3, v, 1.2)
# a soft room around everything
n = int(3.6 * SR); M = 1 << int(np.ceil(np.log2(N + n))); t = np.arange(n) / SR; out = dry * .8
for c in (0, 1):
    h = R.normal(0, 1, n) * np.exp(-t * 1.9) * np.minimum(1, t / .02); H = np.fft.rfft(h, M); f = np.fft.rfftfreq(M, 1 / SR); H *= 1 / (1 + (f / 2600) ** 2); out[c] += np.fft.irfft(np.fft.rfft(wet[c], M) * H, M)[:N] * .5 / np.sqrt(np.sum(h ** 2))
F = np.fft.rfft(out, axis=1); f = np.fft.rfftfreq(N, 1 / SR); out = np.fft.irfft(F * (1 / (1 + (f / 5200) ** 4)) * (f / np.hypot(f, 45)), N, axis=1); out[:, -SR:] *= np.linspace(1, 0, SR); out *= .7 / np.abs(out).max()
raw = (out.T * 32767).astype('<i2').tobytes(); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '72k', OUT], input=raw, check=True)
e = [np.sqrt(np.mean(out[:, int(b * 3 * BEAT * SR):int((b + 1) * 3 * BEAT * SR)] ** 2)) for b in range(BARS)]; print(f'loop {LOOP:.3f} s, {os.path.getsize(OUT) // 1024} KB, loudness per bar', ' '.join(f'{20 * np.log10(x):.0f}' for x in e)); print('biggest jump between two samples', round(float(np.abs(np.diff(out)).max()), 3))
# is the plucked string in tune? measured pitch against the wanted one
for q in ('D4', 'A4', 'D5', 'G5'): s = zheng(hz(q)); X = np.abs(np.fft.rfft(s[3000:3000 + SR * 2] * np.hanning(SR * 2), SR * 16)); w = np.fft.rfftfreq(SR * 16, 1 / SR); m = (w > hz(q) * .94) & (w < hz(q) * 1.06); print(q, 'off by', round(1200 * np.log2(w[m][X[m].argmax()] / hz(q)), 1), 'cents')

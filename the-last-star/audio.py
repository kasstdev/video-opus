"""Score and neon foley for "The Last Star", driven by events.json (exported from index.html).
Usage: python audio.py events.json mix.wav     (numpy only; everything is synthesised)
Music: 120 bpm in C major. The chorus melody is "Deck the Halls" (traditional, public domain)."""
import json, sys, wave
import numpy as np

SR = 44100
ev = json.load(open(sys.argv[1]))
DUR = ev['dur']; EV = ev['ev']
N = int(SR * (DUR + 0.5))
L = np.zeros(N); Rt = np.zeros(N)
rng = np.random.default_rng(7)
BEAT = 0.5

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    s = sig[: N - i] * gain
    L[i:i + len(s)] += s * np.sqrt((1 - pan) / 2) * 1.414
    Rt[i:i + len(s)] += s * np.sqrt((1 + pan) / 2) * 1.414

def tt(d): return np.arange(int(d * SR)) / SR
def midi(m): return 440 * 2 ** ((m - 69) / 12)

def bell(f, d=1.6, bright=1.0):
    x = tt(d)
    s = (np.sin(2 * np.pi * f * x) + 0.5 * bright * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x * 6)
         + 0.25 * bright * np.sin(2 * np.pi * f * 5.4 * x) * np.exp(-x * 10))
    return s * np.exp(-x * 3.2) * np.minimum(1, x * 400)

def pluck(f, d=0.6):
    x = tt(d)
    s = sum(np.sin(2 * np.pi * f * k * x) / k ** 1.5 for k in range(1, 6))
    return s * np.exp(-x * 7) * np.minimum(1, x * 600) * 0.5

def pad(fs, d):
    x = tt(d)
    s = sum(np.sin(2 * np.pi * f * x + 0.3 * np.sin(2 * np.pi * 0.3 * x)) + 0.6 * np.sin(2 * np.pi * f * 1.003 * x) for f in fs)
    env = np.minimum(1, x / 0.6) * np.minimum(1, (d - x) / 0.8)
    return s * env / len(fs) * 0.5

def click(d=0.012, g=1.0):
    x = tt(d); return rng.standard_normal(len(x)) * np.exp(-x * 500) * g

def lowpass(s, a):
    out = np.empty_like(s); acc = 0.0
    for i in range(len(s)): acc += a * (s[i] - acc); out[i] = acc
    return out

# rain bed (filtered noise, gentle swell) and transformer hum
rain = rng.standard_normal(N)
rain = np.convolve(rain, np.ones(6) / 6, 'same') - np.convolve(rain, np.ones(60) / 60, 'same')
fade = np.minimum(1, np.arange(N) / SR / 1.5) * np.clip((DUR + 0.2 - np.arange(N) / SR) / 1.5, 0, 1)
L += rain * 0.10 * fade; Rt += np.roll(rain, 997) * 0.10 * fade
x = np.arange(N) / SR
hum = (np.sin(2 * np.pi * 120 * x) * 0.5 + np.sin(2 * np.pi * 240 * x) * 0.25 + np.sign(np.sin(2 * np.pi * 120 * x)) * 0.05)
humenv = np.clip((x - 1.6) * 4, 0, 1) * np.clip((DUR - 0.5 - x) / 3, 0, 1) * (0.5 + 0.5 * np.clip((x - 8) / 2, 0, 1))
L += hum * humenv * 0.035; Rt += hum * humenv * 0.035

SCALE = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93]  # C major pentatonic, rising line for strikes

for e in EV:
    t = e['t']; ty = e['type']
    if ty == 'strike':
        add(click(g=0.5), t); add(click(g=0.35), t + 0.12)
        add(bell(midi(SCALE[min(e['note'], 9)]), 1.8), t + 0.2, 0.22, rng.uniform(-0.5, 0.5))
    elif ty == 'crackle':
        for k in range(int(e['dur'] * 40)):
            if rng.random() < 0.55: add(click(0.006, rng.uniform(0.1, 0.5)), t + k / 40 + rng.random() / 40, 1, 0.1)
    elif ty == 'crack':
        xx = tt(1.2)
        ting = sum(np.sin(2 * np.pi * f * xx) * np.exp(-xx * r) for f, r in [(3150, 5), (4720, 7), (6210, 9)])
        add(ting * 0.25, t, 0.8, 0.1); add(click(0.08, 0.8), t, 0.8, 0.1)
        add(rng.standard_normal(int(SR * 0.7)) * np.exp(-tt(0.7) * 5) * 0.08, t + 0.02)  # sizzle
    elif ty == 'relay':
        add(click(0.008, 0.35 if e.get('soft') else 0.6), t, 1, rng.uniform(-0.3, 0.3))
    elif ty == 'flap':
        add(click(0.005, 0.18), t)
    elif ty == 'land':
        xx = tt(0.25); add(np.sin(2 * np.pi * 70 * xx) * np.exp(-xx * 18) * 0.5, t)
    elif ty == 'spark':
        xx = tt(0.6); add(np.sin(2 * np.pi * (800 + 2400 * xx) * xx) * np.minimum(1, xx * 5) * np.exp(-(0.6 - xx) * 0) * (0.6 - xx) * 0.3, t)
    elif ty == 'life':
        add(click(g=0.8), t); add(click(g=0.6), t + 0.12)
        for i, m in enumerate([60, 64, 67, 72, 76, 79, 84]):
            add(bell(midi(m), 3.5), t + 0.2 + i * 0.06, 0.12, (i - 3) / 4)
    elif ty == 'off':
        add(click(g=0.4), t)
        n = e['note']
        add(bell(midi(SCALE[n] - 12 if n >= 0 else 60), 1.4, 0.6), t + 0.04, 0.16, rng.uniform(-0.4, 0.4))

# ---------- music ----------
C, Am, F, G = [48, 55, 60, 64, 67], [45, 52, 57, 60, 64], [41, 53, 57, 60, 65], [43, 50, 55, 59, 62]
def chords(t0, seq, bar=2.0, g=0.18):
    for i, ch in enumerate(seq):
        add(pad([midi(m) for m in ch], bar + 0.6), t0 + i * bar, g)
        add(pluck(midi(ch[0] - 12), 1.2), t0 + i * bar, 0.5)

chords(5.0, [C, Am, F])            # the street lights up
chords(11.0, [G], 1.0, 0.10)        # the star fails: then one bar of near-silence (hum only)
# the bird's errand: soft 8th-note arpeggios
arp = {0: C, 1: Am, 2: F, 3: G}
for b in range(0, 18):
    ch = arp[(b // 4) % 4]; t0 = 14.0 + b * BEAT
    for k in range(2):
        add(pluck(midi(ch[1 + (b * 2 + k) % 4] + 12), 0.5), t0 + k * 0.25, 0.22, 0.3 if k else -0.3)
    if b % 4 == 0: add(pad([midi(m) for m in ch], 2.6), t0, 0.12)
# chorus: Deck the Halls (public domain), bell lead over pads
mel = [(79, 1.5), (77, .5), (76, 1), (74, 1), (72, 1), (74, 1), (76, 1), (72, 1),
       (74, .5), (76, .5), (77, .5), (74, .5), (76, 1.5), (74, .5), (72, 1), (71, 1), (72, 2)]
tm = 25.0
for m, d in mel:
    add(bell(midi(m), 1.2 + d * 0.5), tm, 0.30, 0.1); add(bell(midi(m + 12), 0.8, 0.5), tm, 0.06, -0.2); tm += d * BEAT
chords(25.0, [C, G, C, G], 2.0, 0.20)
chords(33.0, [F, C], 2.0, 0.14)
chords(37.0, [[48, 55, 60, 64, 67, 72]], 5.0, 0.16)

mix = np.stack([L, Rt], 1)
mix = np.tanh(mix * 1.2) * 0.8
mix /= np.max(np.abs(mix)) / 0.9
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[2], f'{DUR:.1f}s')

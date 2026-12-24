"""Material foley & master mix for The Broken String (50.0 s, 48 kHz stereo).
Reads events.json exported from index.html + out/score.wav from score.py -> out/mix.wav.
All foley synthesized procedurally from material physics (washi paper, baren pad, bamboo, hemp cord,
harbour water, twin rain, glass chime, seal paste, snow hush).
"""
import os, sys, json
import numpy as np
import soundfile as sf
from scipy.ndimage import uniform_filter1d

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.abspath('/home/antigravity/lemo-opuscar')
if LIB not in sys.path:
    sys.path.insert(0, LIB)

from core.audio.sfx import SR, t_, env_exp, bp, lp, hp, norm, limit, add

E = json.load(open(os.path.join(HERE, 'events.json')))
DUR = float(E['dur'])
N = int(round(DUR * SR))
rng = np.random.default_rng(2026)

def nz(d):    return rng.standard_normal(int(round(d * SR)))
def brown(d):
    w = np.cumsum(nz(d))
    w -= np.linspace(w[0], w[-1], len(w))
    return norm(hp(w, 22))
def fade(x, a=0.008, r=0.04):
    n = len(x); x = x.copy()
    A, R = min(n, int(a * SR)), min(n, int(r * SR))
    if A: x[:A] *= np.linspace(0, 1, A)
    if R: x[n - R:] *= np.linspace(1, 0, R)
    return x
def sines(fs, d, taus, amps):
    tt = t_(d)
    return sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt / tau) for f, tau, a in zip(fs, taus, amps))
def slow(d, rate, depth, seed=0):
    k = max(2, int(d * rate) + 3)
    r = np.random.default_rng(seed).random(k)
    return 1 - depth + depth * np.interp(np.linspace(0, k - 1, int(round(d * SR))), np.arange(k), r)

# —— Material Foley Synthesizers ——
def baren(d=0.44, v=1.0):
    tt = t_(d)
    m = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 4.5 * tt))
    e = np.sin(np.pi * tt / d) ** 0.7
    return norm(bp(nz(d), 720, 5000) * m * e + lp(nz(d), 480) * e * 0.28) * v

def block(v=1.0):
    d = 0.22
    x = sines([175, 405, 940], d, [0.055, 0.032, 0.015], [1.0, 0.6, 0.3])
    x[:int(0.004 * SR)] += nz(0.004) * 0.5
    return norm(lp(x, 2800)) * v

def slip(v=1.0):
    d = 0.28; tt = t_(d)
    return norm(hp(nz(d), 1800) * np.sin(np.pi * tt / d) ** 2 * (1 - tt / d * 0.5)) * v

def seal(v=1.0):
    # Low cushioned stamp thud + subtle tacky lift of vermilion paste
    d = 0.35
    x = sines([84, 175], d, [0.075, 0.03], [1.0, 0.42])
    x[:int(0.012 * SR)] += bp(nz(0.012), 200, 1400) * 0.9
    y = np.zeros(int(0.46 * SR))
    y[:len(x)] += x
    k = int(0.22 * SR)
    c = hp(nz(0.08), 3100) * env_exp(0.08, 0.02) * 0.16
    y[k:k + len(c)] += c
    return norm(lp(y, 2600)) * v

def scroll(d=2.0, v=1.0):
    tt = t_(d); e = np.sin(np.pi * np.minimum(tt / d, 1)) ** 1.15
    f = np.interp(tt, [0, d], [1100, 2900])
    x = np.zeros_like(tt); blk = 2400; src = nz(d)
    for i in range(0, len(tt), blk):
        seg = bp(src[max(0, i - 4800):i + blk], f[i] * 0.6, f[i] * 1.6)
        x[i:i + blk] = seg[-len(x[i:i + blk]):]
    cr = hp(nz(d), 4200) * (rng.random(len(tt)) > 0.9986) * 2.8
    return norm(x * e + lp(cr, 8500) * e * 0.36) * v

def kite_flutter(d=3.6, v=1.0):
    tt = t_(d)
    mod = (0.4 + 0.6 * np.sin(2 * np.pi * 6.5 * tt) ** 2) * np.sin(np.pi * tt / d) ** 0.6
    return norm(bp(nz(d), 420, 2400) * mod + hp(nz(d), 3200) * mod * 0.25) * v

def gust(d=2.75, v=1.0):
    tt = t_(d)
    e = (tt / d) ** 1.4
    return norm(bp(brown(d) + nz(d) * 0.04, 240, 1750) * e) * v

def gust_hit(v=1.0):
    d = 0.65; tt = t_(d)
    e = np.sin(np.pi * tt / d) ** 1.8
    return norm(bp(nz(d), 350, 2200) * e + lp(brown(d), 320) * e * 0.6) * v

def string_strain(d=0.65, v=1.0):
    # Rising creak of taut hemp string right before snap
    tt = t_(d)
    f = np.interp(tt, [0, d], [680, 1480])
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (tt / d) ** 1.6
    grit = bp(nz(d), 1400, 4800) * (tt / d) ** 2 * 0.55
    return norm(s * 0.55 + grit) * v

def snap(v=1.0):
    # Crisp, dry whip-crack + taut cord parting!
    d = 0.22; tt = t_(d)
    crack = hp(nz(d), 1400) * np.exp(-tt / 0.004) * 1.4
    whip = bp(nz(d), 600, 3200) * np.exp(-tt / 0.018) * 0.85
    twang = sines([890, 1940, 3420], d, [0.028, 0.014, 0.008], [0.7, 0.45, 0.25])
    return norm(crack + whip + twang) * v

def bamboo_clack(v=1.0):
    # Hollow bamboo culms knocking together in the squall
    d = 0.35
    x1 = sines([520, 1140, 2280], d, [0.048, 0.025, 0.012], [1.0, 0.55, 0.25])
    x1[:int(0.003 * SR)] += bp(nz(0.003), 1200, 5000) * 0.6
    y = np.zeros(int(0.45 * SR)); y[:len(x1)] += x1
    k = int(0.095 * SR)
    x2 = sines([590, 1290], 0.25, [0.04, 0.02], [0.65, 0.35])
    y[k:k + len(x2)] += x2
    return norm(lp(y, 4000)) * v

def kite_whip(d=1.2, v=1.0):
    tt = t_(d); e = np.sin(np.pi * tt / d) ** 1.4
    return norm(bp(nz(d), 480, 3400) * e * (0.65 + 0.35 * np.sin(2 * np.pi * 11 * tt))) * v

def chime(v=1.0):
    d = 2.4
    x = sines([2340, 5120, 7920, 2352], d, [0.85, 0.42, 0.22, 0.85], [1.0, 0.45, 0.2, 0.5])
    x[:int(0.002 * SR)] += nz(0.002) * 0.3
    y = np.zeros(int(2.8 * SR)); y[:len(x)] += x
    k = int(0.36 * SR)
    x2 = sines([2340, 5120], 1.8, [0.6, 0.3], [0.48, 0.2])
    y[k:k + len(x2)] += x2
    return norm(y) * v

def hull_creak(v=1.0):
    d = 0.7; tt = t_(d)
    f = 190 + 45 * np.sin(2 * np.pi * 2.2 * tt)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 1.5
    return norm(bp(s + nz(d) * 0.08, 160, 1100)) * v

def snag_thud(v=1.0):
    d = 0.28; tt = t_(d)
    th = sines([145, 320, 690], d, [0.055, 0.028, 0.015], [1.0, 0.55, 0.28])
    fl = bp(nz(d), 900, 3800) * np.exp(-tt / 0.03) * 0.7
    return norm(th + fl) * v

def cloth_flap(d=2.35, v=1.0):
    tt = t_(d)
    pulses = np.maximum(0, np.sin(2 * np.pi * 4.2 * tt + 0.4 * np.sin(2 * np.pi * 1.1 * tt))) ** 3
    return norm(bp(nz(d), 550, 3200) * pulses * np.sin(np.pi * tt / d) ** 0.4) * v

def snag_free(v=1.0):
    d = 0.45; tt = t_(d)
    flick = hp(nz(d), 1500) * np.exp(-tt / 0.018) * 1.1
    whoosh = bp(nz(d), 450, 2600) * np.sin(np.pi * tt / d) ** 1.5 * 0.75
    return norm(flick + whoosh) * v

def reunion_chime(v=1.0):
    d = 3.2
    x = sines([1174.66, 2349.32, 3520.0], d, [1.5, 0.9, 0.45], [0.7, 0.4, 0.18])
    x[:int(0.003 * SR)] += nz(0.003) * 0.15
    return norm(x) * v

def kite_land(v=1.0):
    d = 0.50; tt = t_(d)
    return norm(bp(nz(d), 900, 4200) * np.sin(np.pi * tt / d) ** 2 + lp(nz(d), 350) * np.exp(-tt / 0.06) * 0.35) * v

def snow_wash(d=3.3, v=1.0):
    tt = t_(d)
    e = np.sin(np.pi * tt / d) ** 1.2
    return norm(bp(nz(d), 1400, 5800) * e * 0.55 + lp(brown(d), 420) * e * 0.45) * v

# —— Scene Ambience Beds ——
def amb(w, d):
    tt = t_(d)
    if w == 'spring_bay':
        sw = 0.35 + 0.65 * (np.sin(2 * np.pi * tt / 3.8) * 0.5 + 0.5) ** 2
        sea = lp(brown(d), 550) * sw * 0.65 + bp(nz(d), 700, 3200) * sw ** 2 * 0.18
        breeze = bp(brown(d) + nz(d) * 0.02, 220, 1100) * slow(d, 0.5, 0.5, 1) * 0.35
        return norm(sea + breeze) * 0.42
    if w == 'bamboo_rain':
        bed = hp(nz(d), 950) * 0.52 + bp(nz(d), 320, 2100) * 0.28
        drops = np.zeros_like(tt)
        idx = rng.integers(0, max(1, len(tt) - 400), int(d * 65))
        for i in idx:
            drops[i:i + 180] += np.exp(-np.arange(180) / 28) * (rng.random() - 0.5) * 2.8
        gale = bp(brown(d), 160, 950) * slow(d, 0.8, 0.55, 2) * 0.55
        return norm(bed + hp(drops, 2400) * 0.38 + gale) * 0.65
    if w == 'dusk_harbour':
        sw = 0.40 + 0.60 * (np.sin(2 * np.pi * tt / 4.8 + 0.5) * 0.5 + 0.5) ** 2
        return norm(lp(brown(d), 460) * sw * 0.72 + bp(nz(d), 600, 2200) * sw ** 2 * 0.14) * 0.38
    if w == 'snow_hush':
        return norm(bp(brown(d) + nz(d) * 0.015, 280, 1400) * slow(d, 0.35, 0.45, 7)) * 0.22
    return np.zeros_like(tt)

fx = np.zeros((N, 2), np.float32)
ab = np.zeros((N, 2), np.float32)

for e in E['ev']:
    t, ty, v = e['t'], e['type'], e.get('v', 1.0)
    if   ty == 'amb':           add(ab, fade(amb(e['w'], e['d']), 0.45, 0.55), t, 0.30, 0.0)
    elif ty == 'baren':         add(fx, baren(e['d'], v), t, 0.38, 0.10)
    elif ty == 'block':         add(fx, block(v), t, 0.32, -0.10)
    elif ty == 'slip':          add(fx, slip(v), t, 0.18, 0.20)
    elif ty == 'seal':          add(fx, seal(v), t, 0.58, 0.00)
    elif ty == 'scroll':        add(fx, scroll(e['d'], v), t, 0.26, 0.00)
    elif ty == 'kite_flutter':  add(fx, kite_flutter(e['d'], v), t, 0.18, -0.15)
    elif ty == 'gust':          add(ab, gust(e['d'], v), t, 0.28, -0.20)
    elif ty == 'gust_hit':      add(fx, gust_hit(v), t, 0.24, -0.18)
    elif ty == 'string_strain': add(fx, string_strain(e['d'], v), t, 0.34, -0.10)
    elif ty == 'snap':          add(fx, snap(v), t, 0.88, -0.12)
    elif ty == 'bamboo_clack':  add(fx, bamboo_clack(v), t, 0.26, 0.22)
    elif ty == 'kite_whip':     add(fx, kite_whip(e['d'], v), t, 0.26, -0.15)
    elif ty == 'chime':         add(fx, chime(v), t, 0.12, -0.35)
    elif ty == 'hull_creak':    add(fx, hull_creak(v), t, 0.14, 0.25)
    elif ty == 'snag_thud':     add(fx, snag_thud(v), t, 0.44, -0.25)
    elif ty == 'cloth_flap':    add(fx, cloth_flap(e['d'], v), t, 0.24, -0.20)
    elif ty == 'snag_free':     add(fx, snag_free(v), t, 0.48, -0.15)
    elif ty == 'reunion_chime': add(fx, reunion_chime(v), t, 0.16, 0.18)
    elif ty == 'kite_land':     add(fx, kite_land(v), t, 0.28, -0.08)
    elif ty == 'snow_wash':     add(fx, snow_wash(e['d'], v), t, 0.22, 0.00)

# Load score
mu, msr = sf.read(os.path.join(HERE, 'out', 'score.wav'))
if mu.ndim == 1: mu = np.stack([mu, mu], 1)
mu = mu[:N]
if len(mu) < N:
    mu = np.pad(mu, ((0, N - len(mu)), (0, 0)))

# Subtle music duck under key foley moments (snap, winter baren sweeps, final seal)
duck = np.ones(N, dtype=np.float32)
for t0, t1, depth in [(10.8, 11.35, 0.78), (32.6, 34.6, 0.72), (45.2, 45.7, 0.80)]:
    duck[int(t0 * SR):int(t1 * SR)] = np.minimum(duck[int(t0 * SR):int(t1 * SR)], depth)
duck = uniform_filter1d(duck, int(0.18 * SR))

MIX = mu * duck[:, None] * 1.0 + fx * 0.95 + ab * 0.90

# Enforce BOTH real ma silences on the FULL MIX (reverb & ambience tails cut cleanly!)
# Silence #1: 11.42 -> 12.00 s (lets the 170 ms dry string snap crack ring, then dead silence!)
a1, b1, c1 = int(11.42 * SR), int(11.46 * SR), int(12.00 * SR)
MIX[a1:b1] *= np.linspace(1, 0, b1 - a1)[:, None]
MIX[b1:c1] = 0.0

# Silence #2: 35.00 -> 36.60 s (1.60 s hushed winter ma before the crystal reunion bell!)
a2, b2, c2 = int(35.00 * SR), int(35.07 * SR), int(36.60 * SR)
MIX[a2:b2] *= np.linspace(1, 0, b2 - a2)[:, None]
MIX[b2:c2] = 0.0

# Gentle final fade-out over last 0.65 s
k = int((DUR - 0.65) * SR)
MIX[k:] *= np.linspace(1, 0, N - k)[:, None]

MIX = limit(MIX, 0.92)
out_wav = os.path.join(HERE, 'out', 'mix.wav')
sf.write(out_wav, MIX.astype(np.float32), SR)

def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
sections = [
    ('sec1_spring', 0.0, 11.25),
    ('ma1_silence', 11.46, 12.00),
    ('sec2_squall', 12.00, 22.50),
    ('sec3_dusk',   22.50, 32.50),
    ('sec4_print',  32.50, 35.00),
    ('ma2_silence', 35.07, 36.60),
    ('sec4_return', 36.60, 50.00),
]
for name, ta, tb in sections:
    s = slice(int(ta * SR), int(tb * SR))
    print(f'{name:12s} mix {db(MIX[s]):6.1f}  mu {db(mu[s]):6.1f}  fx {db(fx[s]):6.1f}  amb {db(ab[s]):6.1f}')
print(f'peak {np.abs(MIX).max():.3f}  out {out_wav}')

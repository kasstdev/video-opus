"""Original Japanese woodblock score for The Broken String (50.0 s, 48 kHz stereo).
Instruments (100% CC0 samples + physical modelling):
  - Shamisen & Koto: physically modelled plucked strings (core/audio/pluck.py — sawari buzz, oshide bends, harmonics)
  - Shakuhachi: crafted from CC0 recorder (VCSL) + flute (VSCO 2 CE) samples with vibrato flattened, slides, meri/kari bends, muraiki breath
  - Taiko & Shime-daiko: CC0 gran_cassa + toms + frame_drum (VCSL) + synthesised pitch-dropping drum head
  - Hyoshigi clappers: CC0 claves (VSCO 2 CE) + woodblock (VCSL) + hardwood resonance modes
  - Small temple bell & chimes: CC0 gong2:small + hand_chimes (VCSL)

Run from lemo-opuscar root:
  .venv/bin/python /path/to/the-broken-string/score.py
"""
import os, sys, json
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.abspath('/home/antigravity/lemo-opuscar')
if LIB not in sys.path:
    sys.path.insert(0, LIB)

from core.audio import sampler as S, pluck as P
from core.audio.sfx import SR, add

DUR = 50.0
N = int(DUR * SR)
rng = np.random.default_rng(2026)
S.seed(26)

def bpf(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lpf(x, f, o=2):      return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hpf(x, f, o=2):      return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def st():                return np.zeros((N, 2), np.float32)

stems = {k: st() for k in ['koto', 'shamisen', 'shakuhachi', 'taiko', 'hyoshigi', 'bell']}
EVENTS = []

def put(k, x, t, g=1.0, pan=0.0, note=None):
    add(stems[k], x, t, g, pan)
    if note:
        EVENTS.append((round(t, 3), k, note))

# —— Hyoshigi wooden clappers (claves + woodblock + hardwood modes) ——
def hyoshigi(v=1.0):
    L = int(0.45 * SR); t = np.arange(L) / SR
    y = np.zeros(L)
    for f, a, tau in [(1210, 1.0, 0.048), (2490, 0.68, 0.032), (3920, 0.42, 0.020), (5400, 0.22, 0.011), (780, 0.34, 0.065)]:
        y += a * np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t / tau)
    cl = rng.standard_normal(L) * np.exp(-t / 0.0018)
    y += 1.5 * bpf(cl, 1600, 8800)
    y /= (np.abs(y).max() + 1e-9)
    s1 = S.hit('claves', None, 0.9)
    s2 = S.hit('woodblock', 'a', 0.9)
    out = y * 0.85
    out[:min(L, len(s1))] += s1[:L] / (np.abs(s1).max() + 1e-9) * 0.72
    out[:min(L, len(s2))] += s2[:L] / (np.abs(s2).max() + 1e-9) * 0.42
    d = int(0.0032 * SR)
    out[d:] += 0.34 * out[:-d]
    return (out / (np.abs(out).max() + 1e-9) * 0.85 * v).astype(np.float32)

# —— Taiko & Shime-daiko ——
def odaiko(v=1.0, big=False):
    L = int(2.2 * SR); t = np.arange(L) / SR
    f = 60 + 60 * np.exp(-t / 0.045)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = (np.sin(ph) * np.exp(-t / (0.50 if big else 0.38))
            + 0.34 * np.sin(1.59 * ph + 1.0) * np.exp(-t / 0.20)
            + 0.16 * np.sin(2.14 * ph) * np.exp(-t / 0.11))
    don = bpf(rng.standard_normal(L), 95, 880) * np.exp(-t / 0.02) * 0.75
    stick = bpf(rng.standard_normal(L), 1200, 4800) * np.exp(-t / 0.004) * 0.25
    syn = body + don + stick
    syn /= (np.abs(syn).max() + 1e-9)
    out = syn * 0.80
    for inst, var, g in [('gran_cassa', 'hit', 0.52), ('toms', 'low_mallet', 0.36), ('frame_drum', 'large', 0.32)]:
        s = S.hit(inst, var, min(1.0, 0.55 + 0.45 * v))
        s = s[:L] / (np.abs(s).max() + 1e-9)
        out[:len(s)] += s * g
    out = lpf(out, 3200)
    return (out / (np.abs(out).max() + 1e-9) * v).astype(np.float32)

def cut_len(x, d):
    n = int(d * SR)
    if n >= len(x): return x
    x = x[:n].copy()
    k = min(n, int(0.06 * SR))
    x[-k:] *= np.linspace(1, 0, k)
    return x

def shime(v=0.6):
    L = int(0.55 * SR); t = np.arange(L) / SR
    f = 385 + 135 * np.exp(-t / 0.01)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / 0.065) + 0.48 * bpf(rng.standard_normal(L), 800, 4200) * np.exp(-t / 0.006)
    s = S.hit('frame_drum', 'small_muted', 0.72)
    s = s[:L] / (np.abs(s).max() + 1e-9)
    y = y / (np.abs(y).max() + 1e-9) * 0.68
    y[:len(s)] += s * 0.50
    return (y / (np.abs(y).max() + 1e-9) * v).astype(np.float32)

def frame_soft(v=0.5):
    s = S.hit('frame_drum', 'large_muted', min(1.0, v + 0.2))
    s = lpf(s, 900)
    return (s / (np.abs(s).max() + 1e-9) * v).astype(np.float32)

# —— Small temple bell (VCSL gong2:small + gentle crystalline harmonic) ——
def temple_bell(v=0.75, dur=3.8):
    s = S.hit('gong2', 'small', min(1.0, 0.55 + 0.4 * v))
    L = max(len(s), int(dur * SR))
    out = np.zeros(L, dtype=np.float64)
    out[:len(s)] += s / (np.abs(s).max() + 1e-9) * 0.85
    # Add pure bell shimmer at D5/A5/D6 partials
    tt = np.arange(L) / SR
    shimmer = (0.28 * np.sin(2 * np.pi * 587.33 * tt) * np.exp(-tt / 1.9)
               + 0.16 * np.sin(2 * np.pi * 1174.66 * tt) * np.exp(-tt / 1.3)
               + 0.09 * np.sin(2 * np.pi * 1760.0 * tt) * np.exp(-tt / 0.85))
    shimmer[:int(0.006 * SR)] *= np.linspace(0, 1, int(0.006 * SR))
    out += shimmer
    return cut_len((out / (np.abs(out).max() + 1e-9) * v).astype(np.float32), dur)

# —— Shamisen & Koto ——
def sam(p, v=0.7, dur=None, **kw):
    kw.setdefault('buzz', 0.72)
    return P.pluck('shamisen', p, dur, v, **kw)

def koto(p, v=0.7, dur=None, **kw):
    return P.pluck('koto', p, dur, v, **kw)

# —— Shakuhachi (VCSL recorder + VSCO2CE flute -> flattened vibrato, breathy slides & meri drops) ——
def _f0track(y, f):
    hop, Nw = 480, 2048; out = []
    for s in range(0, max(1, len(y) - Nw), hop):
        fr = y[s:s + Nw] * np.hanning(Nw)
        sp = np.abs(np.fft.rfft(fr, 8 * Nw))
        fq = np.fft.rfftfreq(8 * Nw, 1 / SR)
        m = (fq > f * 0.85) & (fq < f * 1.18)
        out.append(fq[m][np.argmax(sp[m])] if sp[m].max() > 1e-6 else f)
    return np.array(out), hop

def shaku(p, dur, v=0.7, slide=-1.5, fall=0.0, kari=0.0, swell=0.5, breath=1.0, rel=0.35):
    m = S.midi(p); f = 440 * 2 ** ((m - 69) / 12)
    ext = dur + rel + 0.8
    a = S.note('recorder', max(m, S.midi('F4') - 3), ext, 0.7, release=0.2)
    b = S.note('flute', max(m, S.midi('C4')), ext, 0.6, release=0.2)
    n = min(len(a), len(b))
    y = 0.62 * a[:n] / (np.abs(a).max() + 1e-9) + 0.38 * b[:n] / (np.abs(b).max() + 1e-9)
    y = y.astype(np.float64)
    # Remove tremolo & pitch vibrato
    w = int(0.06 * SR)
    e = np.sqrt(np.convolve(y ** 2, np.ones(w) / w, 'same')) + 1e-4
    e = np.convolve(e, np.ones(w) / w, 'same')
    y = y / e
    y[:int(0.03 * SR)] *= np.linspace(0, 1, int(0.03 * SR))
    tr, hop = _f0track(y, f)
    dev = np.clip(12 * np.log2(tr / (np.median(tr[3:]) + 1e-9)), -0.6, 0.6)
    tt = np.arange(n) / SR
    devs = np.interp(tt, np.arange(len(dev)) * hop / SR + 1024 / SR, dev)
    L = int((dur + rel) * SR); to = np.arange(L) / SR
    bend = np.zeros(L)
    if slide:
        sl = 0.16
        bend += np.where(to < sl, slide * (1 - np.sin(np.clip(to / sl, 0, 1) * np.pi / 2)), 0)
    if fall:
        k = np.clip((to - max(0.05, dur - 0.45)) / 0.5, 0, 1)
        bend += fall * k * k
    if kari:
        k = np.clip((to - max(0.05, dur - 0.30)) / 0.3, 0, 1)
        bend += kari * np.sin(k * np.pi / 2)
    dv = np.interp(to + 0.05, tt, devs)
    phase = 0.05 * SR + np.concatenate([[0], np.cumsum(2 ** ((bend[:-1] - dv[:-1]) / 12))])
    phase = np.minimum(phase, n - 2)
    z = np.interp(phase, np.arange(n), y)
    # Breathy shakuhachi envelope + muraiki attack burst
    at = 0.12
    envl = np.clip(to / at, 0, 1) ** 1.6
    mid = 1 + swell * np.sin(np.clip(to / max(dur, 0.1), 0, 1) * np.pi) ** 1.5 * 0.8
    relk = np.clip((to - dur) / rel, 0, 1)
    envl = envl * mid * (1 - relk) ** 2
    z = z * envl
    z = lpf(z, 3200) * 0.8 + bpf(z, 900, 1600) * 0.5
    nz = bpf(rng.standard_normal(L), 1000, 4000, 3)
    be = 0.22 * envl + 0.85 * np.exp(-np.clip(to, 0, None) / 0.07) * np.clip(to / 0.012, 0, 1)
    z = z / (np.abs(z).max() + 1e-9) + breath * 0.48 * nz / (np.abs(nz).max() + 1e-9) * be
    z[-min(len(z), 480):] *= np.linspace(1, 0, min(len(z), 480))
    return (z / (np.abs(z).max() + 1e-9) * v).astype(np.float32)

# ============================================================================
# SECTION 1: CEDAR PIER, SPRING (0.00 – 11.25 s, 80 BPM = 0.75 s/beat, luminous yō mode)
# ============================================================================
# 0.00 s: Sparkling spring koto sweep + warm shamisen anchor as close-up red kite flutters!
for i, p in enumerate(['D4', 'E4', 'G4', 'A4', 'B4', 'D5']):
    put('koto', koto(p, 0.62 + i * 0.04, t60=2.6), 0.04 + i * 0.075, 0.85, -0.35 + i * 0.14, 'spring koto sweep' if i == 0 else None)
put('shamisen', P.strum('shamisen', ['D3', 'A3', 'D4'], None, 0.72, spread=0.02, buzz=0.65, t60=2.0), 0.30, 0.85, -0.18, 'title shamisen chord')

# Breezy spring shamisen + koto dance (80 BPM, 0.75 s/beat)
bt1 = 0.75
spring_sam = [
    (1.50, 'D3', 0.58), (1.875, 'A3', 0.42), (2.25, 'E3', 0.52), (2.625, 'B3', 0.40),
    (3.00, 'G3', 0.56), (3.375, 'D4', 0.44), (3.75, 'A3', 0.60),
    (4.50, 'D3', 0.58), (4.875, 'A3', 0.44), (5.25, 'G3', 0.54), (5.625, 'D4', 0.42),
    (6.00, 'A3', 0.58), (6.375, 'E4', 0.44), (6.75, 'D3', 0.60), (7.50, 'A3', 0.56),
]
for ts, p, v in spring_sam:
    put('shamisen', sam(p, v, buzz=0.58), ts, 0.72, -0.22 if ts % 1.5 < 0.7 else 0.18)

# Corner seal stamp at 4.20 s: crisp high shamisen "chin"
put('shamisen', sam('D5', 0.72, t60=0.9, buzz=0.45), 4.20, 0.88, 0.25, 'seal1 shamisen chin')

# Sunlit spring shakuhachi melody (yō mode: A4 - B4 - D5 - B4 - A4 ... G4 - A4 - E4 - D4)
put('shakuhachi', shaku('A4', 1.15, 0.65, slide=-1.5, swell=0.55), 1.55, 0.88, 0.12, 'spring shakuhachi motif')
put('shakuhachi', shaku('B4', 0.55, 0.60, slide=0, swell=0.25), 2.78, 0.85, 0.12)
put('shakuhachi', shaku('D5', 1.10, 0.68, slide=-1.0, fall=-0.4, swell=0.50), 3.38, 0.90, 0.12)
put('shakuhachi', shaku('B4', 0.55, 0.56, slide=0, swell=0.20), 5.25, 0.82, 0.10)
put('shakuhachi', shaku('A4', 0.70, 0.58, slide=0, fall=-0.5, swell=0.30), 5.88, 0.82, 0.10)
put('shakuhachi', shaku('G4', 0.72, 0.56, slide=-1.0, swell=0.35), 6.65, 0.82, 0.10)
put('shakuhachi', shaku('E4', 0.85, 0.52, slide=0, fall=-0.8, swell=0.30), 7.45, 0.78, 0.10)

# Delicate koto spring ornaments
for ts, p, v, pan in [(2.25, 'D5', 0.52, 0.35), (3.00, 'E5', 0.55, 0.30), (5.25, 'A4', 0.55, -0.30), (6.00, 'B4', 0.58, 0.30), (6.75, 'D5', 0.60, 0.20), (7.50, 'A4', 0.52, -0.25)]:
    put('koto', koto(p, v, t60=2.1), ts, 0.72, pan)

# Escalating 3 wind gusts (8.50 -> 11.25 s): mode darkens to Bb, tension coils up to SNAP at 11.25 s!
put('taiko', odaiko(0.55), 9.00, 0.65, -0.15, 'gust 1 taiko')
put('taiko', odaiko(0.72), 9.75, 0.78,  0.15, 'gust 2 taiko')
put('taiko', odaiko(0.88), 10.50, 0.92, 0.0,  'gust 3 taiko')

gust_pat = [
    (8.625, 'D4', 0.55), (9.00, 'A3', 0.66), (9.25, 'Bb3', 0.60), (9.50, 'D4', 0.64),
    (9.75, 'Eb4', 0.72), (10.00, 'D4', 0.68), (10.25, 'G4', 0.74),
    (10.50, 'A4', 0.80), (10.70, 'Bb4', 0.84), (10.90, 'D5', 0.88), (11.08, 'Eb5', 0.90),
]
for ts, p, v in gust_pat:
    put('shamisen', sam(p, v, buzz=0.82), ts, 0.82, -0.18)
    put('koto', koto(p, v * 0.78, t60=1.2), ts + 0.02, 0.70, 0.25)

# 11.25 s: STRING SNAP — sharp taut shamisen snap-twang cut clean into MA SILENCE #1 (11.28..12.00 s)!
put('shamisen', sam('D5', 0.98, dur=0.06, buzz=0.95), 11.25, 1.0, 0.0, 'STRING SNAP')

# ============================================================================
# SILENCE #1 (MA): 11.28 – 12.00 s (enforced below with hard reverb cut!)
# ============================================================================

# ============================================================================
# SECTION 2: SCROLL #1 & BAMBOO SQUALL (12.00 – 22.50 s, ACCELERATION 120 BPM, miyako-bushi)
# ============================================================================
# 12.00 – 13.85 s: Accelerating hyoshigi clappers + upward koto rush across the tan scroll mount!
hyo_times = [12.00, 12.50, 12.92, 13.26, 13.54, 13.78]
for i, ts in enumerate(hyo_times):
    put('hyoshigi', hyoshigi(0.76 + i * 0.05), ts, 1.0, (-0.25, 0.25)[i % 2], 'scroll1 hyoshigi' if i == 0 else None)
for i, p in enumerate(['D3', 'Eb3', 'G3', 'A3', 'Bb3', 'D4', 'Eb4', 'G4', 'A4', 'Bb4', 'D5']):
    put('koto', koto(p, 0.56 + i * 0.035, t60=1.4), 12.60 + i * 0.11, 0.78, -0.35 + i * 0.07)

# 14.00 – 20.50 s: Driving 120 BPM Bamboo Squall (0.50 s/beat, 0.25 s eighths)
e8 = 0.25
squall_pat = ['D4', 'A3', 'D4', 'Eb4', 'D4', 'A3', 'G3', 'A3', 'Bb3', 'A3', 'G3', 'Eb4', 'D4', 'A3', 'G3', 'A3']
t = 14.00; idx = 0
while t < 20.45:
    p = squall_pat[idx % len(squall_pat)]
    acc = 1.0 if idx % 4 == 0 else (0.82 if idx % 2 == 0 else 0.68)
    put('shamisen', sam(p, 0.68 * acc, buzz=0.80), t, 0.85, -0.22 + 0.44 * (idx % 2), 'squall ostinato' if idx == 0 else None)
    # Layered taiko storm pulse
    if idx % 4 == 0:
        put('taiko', cut_len(odaiko(0.76 if idx % 8 == 0 else 0.62, big=(idx % 8 == 0)), 0.70), t, 0.86, -0.10)
    if idx % 4 == 2:
        put('taiko', shime(0.62), t, 0.88, 0.28)
    if idx % 8 == 7:
        put('taiko', shime(0.45), t + e8 * 0.5, 0.78, 0.22)
    t += e8; idx += 1

# 17.00 s (kite swoops past stone lantern & rockets upward on updraft!): koto blaze + high shakuhachi call + taiko roll!
for i, p in enumerate(['D4', 'Eb4', 'G4', 'A4', 'Bb4', 'D5', 'Eb5', 'G5']):
    put('koto', koto(p, 0.72 + i * 0.03, t60=1.6), 17.00 + i * 0.09, 0.88, 0.30 - i * 0.08, 'squall koto blaze' if i == 0 else None)
put('shakuhachi', shaku('D5', 0.85, 0.86, slide=-2.0, kari=0.9, swell=0.6, breath=1.9, rel=0.18), 17.15, 0.88, 0.08, 'squall shakuhachi cry')
put('shakuhachi', shaku('Eb5', 0.48, 0.82, slide=0, swell=0.3, breath=1.6, rel=0.15), 18.08, 0.86, 0.08)
put('shakuhachi', shaku('A4', 1.15, 0.76, slide=0, fall=-1.2, swell=0.5, breath=1.4, rel=0.25), 18.60, 0.85, 0.08)

# Accelerating taiko roll as kite clears bamboo crests (18.60 -> 19.90 s)
rt = 18.60; rj = 0
while rt < 19.95:
    k = (rt - 18.60) / 1.35
    put('taiko', cut_len(odaiko(0.62 + 0.32 * k), 0.28), rt, 0.45 + 0.25 * k, (-0.2, 0.2)[rj % 2])
    rt += 0.14 - 0.05 * k; rj += 1
put('taiko', odaiko(0.95, big=True), 20.00, 1.0, 0.0, 'squall exit taiko')
put('hyoshigi', hyoshigi(0.88), 20.00, 0.90, 0.20)

# Scroll #2 (20.50 -> 22.50 s): descending koto sigh + J-cut temple bell at 21.20 s!
for i, p in enumerate(['D5', 'A4', 'G4', 'Eb4', 'D4']):
    put('koto', koto(p, 0.56 - i * 0.06, t60=2.2), 20.65 + i * 0.22, 0.72, 0.25 - i * 0.12)
put('bell', temple_bell(0.74, dur=3.8), 21.20, 0.82, -0.25, 'J-cut dusk harbour bell')

# ============================================================================
# SECTION 3: LANTERN WATCH AT DUSK (22.50 – 32.50 s, DECELERATION 90 BPM = 0.667 s/beat)
# ============================================================================
# Spacious evening harbour pulse (gentle koto fifths + soft frame drum)
dusk_koto = [
    (22.50, 'D3', 0.52, -0.25), (22.83, 'A3', 0.46, 0.20), (23.83, 'G3', 0.48, -0.20), (24.50, 'D4', 0.52, 0.25),
    (25.50, 'A3', 0.62, -0.15), (26.17, 'Bb3', 0.58, 0.22), (26.83, 'A3', 0.54, -0.18), (27.50, 'Eb4', 0.56, 0.20),
]
for ts, p, v, pan in dusk_koto:
    put('koto', koto(p, v, t60=2.8), ts, 0.78, pan)
for ts in [22.50, 23.83, 25.50, 26.83]:
    put('taiko', frame_soft(0.46), ts, 0.70, -0.12)

# Yearning dusk shakuhachi melody (slow expressive slides & meri drops!)
put('shakuhachi', shaku('A4', 1.45, 0.66, slide=-1.8, fall=-0.9, swell=0.65, breath=1.15), 22.85, 0.92, 0.10, 'dusk shakuhachi')
put('shakuhachi', shaku('G4', 0.95, 0.58, slide=-1.0, fall=-0.8, swell=0.45, breath=1.10), 24.45, 0.88, 0.10)

# 25.50 – 28.00 s: SNAGGED ON WATCHTOWER EAVE — tense fluttering shamisen + poignant high shakuhachi meri drop!
for i, ts in enumerate([25.55, 25.90, 26.25, 26.60, 26.95, 27.30, 27.65]):
    put('shamisen', sam('A3' if i % 2 == 0 else 'Bb3', 0.48 + (i % 3) * 0.06, buzz=0.62), ts, 0.66, -0.24)
put('shakuhachi', shaku('Bb4', 1.35, 0.68, slide=-1.2, fall=-1.4, swell=0.70, breath=1.35), 25.70, 0.94, 0.08, 'snag meri sigh')
put('shakuhachi', shaku('G4', 0.72, 0.56, slide=0, fall=-0.7, swell=0.35, breath=1.10), 27.22, 0.86, 0.08)

# 28.00 s: KITE BREAKS FREE! Radiant ascending koto arpeggio + soaring shakuhachi kari lift!
for i, p in enumerate(['D4', 'G4', 'A4', 'D5', 'E5', 'G5']):
    put('koto', koto(p, 0.66 + i * 0.04, t60=2.6), 28.00 + i * 0.095, 0.90, -0.28 + i * 0.11, 'escape koto arpeggio' if i == 0 else None)
put('shamisen', P.strum('shamisen', ['D3', 'A3', 'D4'], None, 0.68, spread=0.025, buzz=0.65, t60=2.2), 28.00, 0.78, -0.15)
put('shakuhachi', shaku('A4', 0.65, 0.65, slide=-1.0, swell=0.4), 28.35, 0.88, 0.10)
put('shakuhachi', shaku('D5', 1.50, 0.68, slide=-1.5, kari=0.7, swell=0.65, rel=0.45), 29.05, 0.90, 0.10, 'escape shakuhachi lift')

# 30.50 – 32.50 s: Calm scroll #3 fading gently into winter hush
put('shakuhachi', shaku('D4', 2.05, 0.44, slide=-1.0, fall=-0.5, swell=0.55, breath=1.2, rel=0.45), 30.85, 0.78, 0.06)

# ============================================================================
# SECTION 4: CEDAR PIER, FIRST SNOW — ALTERNATE IMPRESSION & REUNION (32.50 – 50.00 s, 64 BPM)
# ============================================================================
# 32.70, 33.40, 34.10 s: Three crystalline koto harmonics timed to the three winter baren passes!
put('koto', koto('D5', 0.56, t60=2.4, harmonic=True), 32.70, 0.85, -0.20, 'winter reprint 1 harmonic')
put('koto', koto('A4', 0.54, t60=2.4, harmonic=True), 33.40, 0.85,  0.20, 'winter reprint 2 harmonic')
put('koto', koto('E5', 0.58, t60=2.4, harmonic=True), 34.10, 0.85,  0.00, 'winter reprint 3 harmonic')
put('taiko', frame_soft(0.42), 32.70, 0.62, 0.0)

# ============================================================================
# SILENCE #2 (MA): 35.00 – 36.60 s (1.60 s of pure snow silence — reverb tails cut dead!)
# ============================================================================

# 36.60 s: THE MOST IMPORTANT SOUND AFTER SILENCE — crystal temple bell + high koto harmonic as kite enters top border!
put('bell', temple_bell(0.86, dur=4.4), 36.60, 0.92, 0.0, 'REUNION BELL (kite enters top border)')
put('koto', koto('D6', 0.68, t60=3.4, harmonic=True), 36.62, 0.92, 0.15)

# 37.30 – 40.30 s: Snow-spiral koto descent + tender winter return of Section 1's luminous yō motif!
snow_koto = [
    (37.40, 'D5', 0.50, 0.28), (37.90, 'B4', 0.48, -0.18), (38.40, 'A4', 0.52, 0.22),
    (38.90, 'G4', 0.50, -0.22), (39.40, 'E4', 0.52, 0.16), (39.90, 'D4', 0.54, -0.12),
]
for ts, p, v, pan in snow_koto:
    put('koto', koto(p, v, t60=2.8), ts, 0.78, pan)

put('shakuhachi', shaku('A4', 1.25, 0.56, slide=-1.5, swell=0.55, breath=1.15), 37.55, 0.86, 0.08, 'winter reunion shakuhachi')
put('shakuhachi', shaku('B4', 0.75, 0.54, slide=0, swell=0.30, breath=1.05), 38.92, 0.84, 0.08)
put('shakuhachi', shaku('A4', 0.70, 0.52, slide=0, fall=-0.5, swell=0.25, breath=1.05), 39.72, 0.82, 0.08)

# 40.40 s: KITE TOUCHES DOWN BESIDE LANTERN! Lush resolved yō cadence!
for i, p in enumerate(['D3', 'A3', 'D4', 'E4', 'A4', 'B4', 'D5']):
    put('koto', koto(p, 0.62 + i * 0.03, t60=3.8), 40.40 + i * 0.085, 0.90, -0.32 + i * 0.11, 'landing yō cadence' if i == 0 else None)
put('shamisen', P.strum('shamisen', ['D3', 'A3', 'D4'], None, 0.76, spread=0.035, buzz=0.72, t60=3.4), 40.42, 0.86, -0.18)
put('taiko', frame_soft(0.50), 40.40, 0.70, 0.0)
put('shakuhachi', shaku('D5', 3.10, 0.62, slide=-1.8, fall=-0.4, swell=0.60, breath=1.10, rel=0.80), 40.85, 0.90, 0.08, 'resolved tonic D5')

# Gentle snow-wash harmonics (42.50 -> 44.60 s)
put('koto', koto('A4', 0.46, t60=3.0, harmonic=True), 42.60, 0.75, -0.22)
put('koto', koto('E5', 0.44, t60=3.0, harmonic=True), 43.45, 0.72,  0.22)
put('koto', koto('D5', 0.46, t60=3.2, harmonic=True), 44.30, 0.74,  0.00)

# 45.30 s: FINAL CHIPPED RED SEAL STAMP! Deep sawari shamisen tonic + crystal temple bell + koto harmonic!
put('shamisen', sam('D3', 0.78, t60=4.2, buzz=0.88), 45.30, 0.95, -0.10, 'final seal shamisen D3')
put('bell', temple_bell(0.70, dur=4.4), 45.32, 0.78, 0.12, 'final seal temple bell')
put('koto', koto('D5', 0.54, t60=4.0, harmonic=True), 45.55, 0.80, 0.18)

# ============================================================================
# REVERB, HARD MA SILENCES (REVERB CUT!), BALANCE & EXPORT
# ============================================================================
wet = {
    'koto':       (0.50, 0.22),
    'shamisen':   (0.44, 0.18),
    'shakuhachi': (0.62, 0.30),
    'taiko':      (0.60, 0.20),
    'hyoshigi':   (0.32, 0.12),
    'bell':       (0.75, 0.34),
}
for k, (sz, mx) in wet.items():
    if np.abs(stems[k]).max() > 0:
        stems[k] = S.room(stems[k], size=sz, mix=mx).astype(np.float32)

GAIN = {'koto': 0.95, 'shamisen': 0.95, 'shakuhachi': 0.84, 'taiko': 0.92, 'hyoshigi': 0.95, 'bell': 0.88}

# Enforce both real ma silences (including cutting all reverb tails!)
# Silence #1: 11.29 -> 12.00 s (right after the crisp string snap at 11.25 s)
# Silence #2: 35.00 -> 36.60 s (hushed winter breath before crystal bell at 36.60 s)
def apply_silence(x, t0, t1, fade_s=0.045):
    a = int(t0 * SR); b = int((t0 + fade_s) * SR); c = int(t1 * SR)
    x[a:b] *= np.linspace(1, 0, b - a)[:, None]
    x[b:c] = 0.0

tail = int((DUR - 0.55) * SR)
for k in stems:
    x = stems[k] * GAIN[k]
    apply_silence(x, 11.29, 12.00, fade_s=0.035)
    apply_silence(x, 35.00, 36.60, fade_s=0.060)
    x[tail:] *= np.linspace(1, 0, N - tail)[:, None]
    stems[k] = x.astype(np.float32)

score_mix = sum(stems.values())
pk = np.abs(score_mix).max()
if pk > 0:
    sc = 0.88 / pk
    score_mix *= sc
    for k in stems:
        stems[k] *= sc

out_dir = os.path.join(HERE, 'out')
os.makedirs(out_dir, exist_ok=True)
sf.write(os.path.join(out_dir, 'score.wav'), score_mix.astype(np.float32), SR, subtype='FLOAT')

# Low-end balance & silence self-check
mono = score_mix.mean(1)
low_rms = 20 * np.log10(np.sqrt(np.mean(bpf(mono, 20, 120) ** 2)) + 1e-12)
full_rms = 20 * np.log10(np.sqrt(np.mean(mono ** 2)) + 1e-12)
ma1_ok = bool(np.all(score_mix[int(11.33 * SR):int(12.00 * SR)] == 0))
ma2_ok = bool(np.all(score_mix[int(35.07 * SR):int(36.60 * SR)] == 0))
print(json.dumps({
    'dur': round(len(score_mix) / SR, 3),
    'peak': round(float(np.abs(score_mix).max()), 3),
    'full_rms_db': round(float(full_rms), 1),
    'low_20_120_rel_db': round(float(low_rms - full_rms), 1),
    'ma1_silent': ma1_ok,
    'ma2_silent': ma2_ok,
    'events_count': len(EVENTS),
}))

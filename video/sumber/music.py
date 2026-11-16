# Muzik latar asal (sintesis) untuk video Laporan Rondaan — 100 BPM, F major, selaras garis masa video.
import sys, wave
import numpy as np

SR = 44100
DUR = 38.4 + 0.6
N = int(SR * DUR)
L = np.zeros(N); Rr = np.zeros(N)
rng = np.random.default_rng(3)
BEAT = 0.6
mf = lambda m: 440.0 * 2 ** ((m - 69) / 12)

def add(sig, t0, gain=1.0, pan=0.0):
    i0 = int(t0 * SR)
    if i0 >= N: return
    sig = sig[: N - i0]
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    L[i0:i0 + len(sig)] += sig * gain * l * 1.414
    Rr[i0:i0 + len(sig)] += sig * gain * r * 1.414

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    m = ((f >= lo) & (f <= hi)).astype(float)
    # tepi lembut
    m = np.convolve(m, np.ones(40) / 40, mode='same')
    return np.fft.irfft(X * m, len(x))

# ---- Akord ----
CH = {  # pad voicing, bass root, arp notes
    'F':  ([53, 57, 60, 65], 41, [65, 69, 72, 77]),
    'Dm': ([50, 57, 62, 65], 38, [62, 65, 69, 74]),
    'Bb': ([53, 58, 62, 65], 34, [62, 65, 70, 74]),
    'C':  ([52, 55, 60, 64], 36, [64, 67, 72, 76]),
}
PROG = [(0.0, 'F'), (6.0, 'Dm'), (10.8, 'Bb'), (15.6, 'C'), (20.4, 'Dm'), (22.8, 'C'), (25.2, 'F'), (30.0, 'Bb'), (32.4, 'C'), (34.8, 'F'), (DUR, None)]

def pad_note(freq, dur, bright=1.0):
    t = np.arange(int(dur * SR)) / SR
    s = np.zeros_like(t)
    for det in (-0.006, 0.0, 0.006):
        f = freq * (1 + det)
        for h in range(1, 9):
            if f * h > 9000: break
            amp = (1 / h) * np.exp(-(h - 1) * (0.55 / bright))
            s += amp * np.sin(2 * np.pi * f * h * t + rng.uniform(0, 6.28))
    return s / 3

# Pad
for (t0, ch), (t1, _) in zip(PROG[:-1], PROG[1:]):
    dur = t1 - t0 + 0.5
    notes, _, _ = CH[ch]
    seg = sum(pad_note(mf(n), dur, bright=0.8 if t0 < 6 else 1.0) for n in notes) / len(notes)
    tt = np.arange(len(seg)) / SR
    envp = np.minimum(1, tt / (0.9 if t0 == 0 else 0.25)) * np.clip((dur - tt) / 0.5, 0, 1)
    g = 0.25 if ch and t0 < 34.8 else 0.3
    if t0 >= 34.8: envp *= np.exp(-np.maximum(0, tt - 1.2) * 0.9)
    add(seg * envp, t0, g, 0)

def chord_at(t):
    for (a, ch), (b, _) in zip(PROG[:-1], PROG[1:]):
        if a <= t < b: return ch
    return 'F'

# Arpeggio pluck (mula pada hook)
pattern = [0, 1, 2, 3, 2, 1, 2, 3]
step = BEAT / 2
t = 2.4; k = 0
while t < 34.8 - 1e-6:
    ch = chord_at(t + 1e-6)
    n = CH[ch][2][pattern[k % 8]]
    d = 0.9; tt = np.arange(int(d * SR)) / SR
    f = mf(n)
    s = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(4 * np.pi * f * tt) + 0.12 * np.sin(6 * np.pi * f * tt))
    s *= np.exp(-tt * 7.5) * np.minimum(1, tt / 0.004)
    vel = 0.85 if k % 2 == 0 else 0.6
    g = 0.10 if t < 6.0 else 0.115
    add(s * vel, t, g, 0.35 if k % 2 else -0.35)
    t += step; k += 1

# Bass (dari 6.0) — not 1 & 'and' of 2
t = 6.0
while t < 34.8 - 1e-6:
    ch = chord_at(t + 1e-6)
    f = mf(CH[ch][1] + 12)
    for off, ln in ((0, 0.5), (0.9, 0.25), (1.2, 0.5), (2.1, 0.25)):
        if t + off >= 34.8: break
        d = ln + 0.15; tt = np.arange(int(d * SR)) / SR
        s = np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt)
        s *= np.minimum(1, tt / 0.008) * np.clip((d - tt) / 0.12, 0, 1)
        add(s, t + off, 0.13, 0)
    t += 2.4

# Dram
kick_env = np.zeros(N)
def kick(t0, g=0.5):
    d = 0.35; tt = np.arange(int(d * SR)) / SR
    f = 45 + 85 * np.exp(-tt * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-tt * 9) * np.minimum(1, tt / 0.002)
    add(s, t0, g, 0)
    i0 = int(t0 * SR); e = np.exp(-np.arange(int(0.3 * SR)) / SR * 10)
    kick_env[i0:i0 + len(e)] = np.maximum(kick_env[i0:i0 + len(e)], e[: N - i0])
hat_src = band(rng.standard_normal(int(0.08 * SR)), 7000, 16000)
clap_src = band(rng.standard_normal(int(0.25 * SR)), 900, 3500)
def hat(t0, g=0.05):
    tt = np.arange(len(hat_src)) / SR
    add(hat_src * np.exp(-tt * 70), t0, g, 0.25)
def clap(t0, g=0.11):
    tt = np.arange(len(clap_src)) / SR
    e = np.exp(-tt * 22) * (1 + 0.6 * ((tt % 0.011) < 0.004) * (tt < 0.03))
    add(clap_src * e, t0, g, -0.1)

t = 6.0; b = 0
while t < 34.8 - 1e-6:
    feat = 30.0 <= t < 34.8
    kick(t, 0.28 if not feat else 0.24)
    hat(t + BEAT / 2, 0.045)
    if t >= 10.8 and b % 2 == 1: clap(t, 0.09)
    t += BEAT; b += 1
# isi dram sebelum outro
for i in range(4): hat(34.8 - 0.6 + i * 0.15, 0.05)

# ---- Kesan bunyi ----
def whoosh(tc, d=0.7, g=0.10, up=True):
    n = int(d * SR); x = rng.standard_normal(n)
    lo = band(x, 300, 1500); hi = band(x, 1500, 7000)
    tt = np.linspace(0, 1, n)
    mix = tt if up else 1 - tt
    e = np.sin(np.pi * tt) ** 2
    add((lo * (1 - mix) + hi * mix) * e, tc - d / 2, g, 0)

def click(t0, g=0.13):
    d = 0.06; tt = np.arange(int(d * SR)) / SR
    s = np.sin(2 * np.pi * 1900 * tt) * np.exp(-tt * 90) + 0.5 * band(rng.standard_normal(len(tt)), 2000, 9000) * np.exp(-tt * 200)
    add(s, t0, g, 0)

def bell(t0, m, g=0.09, pan=0):
    d = 2.2; tt = np.arange(int(d * SR)) / SR; f = mf(m)
    s = (np.sin(2 * np.pi * f * tt) * np.exp(-tt * 2.2) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 5) + 0.2 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt * 9))
    s *= np.minimum(1, tt / 0.003)
    add(s, t0, g, pan)

def impact(t0, g=0.5):
    d = 1.4; tt = np.arange(int(d * SR)) / SR
    f = 38 + 60 * np.exp(-tt * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.6) * np.minimum(1, tt / 0.004)
    add(s, t0, g, 0)

impact(0.05, 0.45)
for i, m in enumerate([77, 81, 84, 89]): bell(0.1 + i * 0.09, m, 0.05, -0.3 + i * 0.2)
whoosh(4.95, 0.9, 0.09)          # telefon naik
whoosh(10.5, 0.6, 0.08)          # ke skrin sunting
whoosh(16.65, 0.6, 0.06)         # lembaran naik
whoosh(20.35, 0.6, 0.08)         # ke skrin AI
whoosh(25.2, 0.6, 0.07)          # skrin siap
whoosh(29.95, 0.8, 0.09, up=False)  # telefon keluar
whoosh(34.75, 0.8, 0.08)
for tc in (9.35, 16.05, 18.55, 21.15): click(tc)
# bunyi "menaip" AI
for a, b in ((21.55, 23.0), (23.3, 24.75)):
    t = a
    while t < b:
        d = 0.03; tt = np.arange(int(d * SR)) / SR
        add(band(rng.standard_normal(len(tt)), 2500, 8000) * np.exp(-tt * 160), t, 0.035, rng.uniform(-.4, .4))
        t += rng.uniform(0.06, 0.11)
# loceng kejayaan
for i, m in enumerate([77, 81, 84, 89, 93]): bell(25.55 + i * 0.075, m, 0.075, -0.4 + i * 0.2)
# akhir
for i, m in enumerate([65, 69, 72, 77]): bell(34.9 + i * 0.12, m + 12, 0.05, -0.3 + i * 0.2)

# Pam ringan (sidechain) — dikira pada isyarat penuh tidak praktikal; guna sampul tendangan pada keseluruhan untuk pad sahaja tidak dipisah,
# jadi terapkan sedikit pada keseluruhan campuran.
duck = 1 - 0.18 * kick_env
L *= duck; Rr *= duck
# re-add kick tanpa duck tidak perlu (kesan halus)

# Fade masuk/keluar & pengehad lembut
tt = np.arange(N) / SR
fade = np.minimum(1, tt / 0.03) * np.clip((DUR - 0.2 - tt) / 1.6, 0, 1)
L *= fade; Rr *= fade
st = np.stack([L, Rr], 1)
st = st / np.max(np.abs(st)) * 1.25
st = np.tanh(st) / np.tanh(1.25) * 0.89
pcm = (st * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', DUR)

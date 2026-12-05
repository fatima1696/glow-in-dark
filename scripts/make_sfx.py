"""python3 scripts/make_sfx.py public/sfx
Synthesises every cue the code asks for (3 variants each) plus two looping beds.
ALL OF THESE ARE PLACEHOLDERS. Phenomenon sounds (lamp, absorb, jump, trap, flash, lamp_hum, glow_shimmer) should be replaced with real
recordings or licensed samples of the same names before publishing, and every one needs a listen check."""
import sys, wave, os
import numpy as np
SR = 22050
out = sys.argv[1] if len(sys.argv) > 1 else 'public/sfx'
os.makedirs(out, exist_ok=True)

def write(name, x):
    x = np.asarray(x, dtype=np.float64); x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    with wave.open(f'{out}/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
def tt(d): return np.arange(int(SR * d)) / SR
def env(t, a, d): return np.minimum(t / a, 1) * np.exp(-t / d)
def lp(x, n): return np.convolve(x, np.ones(n) / n, mode='same')
def hp(x, n): return x - lp(x, n)
def noise(rng, d): return rng.standard_normal(int(SR * d))
def sweep(t, f0, f1): return np.sin(2 * np.pi * (f0 * t + (f1 - f0) * t * t / (2 * t[-1])))
def impulses(rng, d, rate, decay):
    x = np.zeros(int(SR * d)); n = rng.poisson(rate * d)
    for p in rng.integers(0, len(x) - 1, n): x[p] += rng.uniform(0.3, 1.0) * rng.choice([-1, 1])
    return x

for v in range(3):
    rng = np.random.default_rng(100 + v); k = 1 + 0.12 * v
    # ---- narrative ----
    t = tt(0.35); write(f'thud_{v}', np.sin(2 * np.pi * 70 * k * t) * env(t, 0.003, 0.09) + lp(noise(rng, 0.35), 40) * env(t, 0.002, 0.05))
    t = tt(0.6); write(f'whoosh_{v}', lp(noise(rng, 0.6), 12 + 4 * v) * np.sin(np.pi * t / 0.6) ** 2)
    t = tt(0.12); write(f'pop_{v}', sweep(t, 700 * k, 260) * env(t, 0.002, 0.03))
    t = tt(0.05); write(f'tick_{v}', np.sin(2 * np.pi * 1500 * k * t) * env(t, 0.001, 0.01))
    t = tt(0.8); write(f'chime_{v}', (np.sin(2 * np.pi * 880 * k * t) + 0.5 * np.sin(2 * np.pi * 1320 * k * t)) * env(t, 0.005, 0.25))
    t = tt(0.95); write(f'riser_{v}', (lp(noise(rng, 0.95), 6) * (t / 0.95) ** 2) * (t < 0.8) + np.sin(2 * np.pi * 60 * t) * np.exp(-(t - 0.8).clip(0) / 0.08) * (t >= 0.8) * 2)
    t = tt(0.3); write(f'sparkle_{v}', sum(np.sin(2 * np.pi * f * k * t) for f in (2200, 3100, 4300)) * env(t, 0.001, 0.07))
    t = tt(0.3); write(f'swish_{v}', lp(noise(rng, 0.3), 5) * np.sin(np.pi * t / 0.3))
    t = tt(0.6); write(f'rwhoosh_{v}', lp(noise(rng, 0.6), 12) * (t / 0.6) ** 2)
    # ---- phenomenon (sonification: glow itself is silent; these sounds follow the physics events) ----
    t = tt(0.09); write(f'lamp_{v}', np.sin(2 * np.pi * 130 * k * t) * env(t, 0.001, 0.03) + noise(rng, 0.09) * np.exp(-t / 0.002) * 0.8 + 0.4 * np.roll(np.sin(2 * np.pi * 2200 * t) * np.exp(-t / 0.004), int(SR * 0.02)))   # switch click + relay tick
    t = tt(0.05); write(f'absorb_{v}', hp(noise(rng, 0.05), 5) * np.exp(-t / 0.012) * 0.7 + 0.5 * np.sin(2 * np.pi * 2600 * k * t) * env(t, 0.001, 0.01))      # soft "tsk" of a photon landing
    t = tt(0.12); write(f'jump_{v}', sweep(t, 400 * k, 1700 * k) * env(t, 0.003, 0.05))                                                                       # rising blip
    t = tt(0.1); write(f'trap_{v}', np.sin(2 * np.pi * 180 * k * t) * env(t, 0.002, 0.04) + 0.5 * noise(rng, 0.1) * np.exp(-t / 0.004))                       # low click into place
    t = tt(0.32); write(f'flash_{v}', sum(a * np.sin(2 * np.pi * f * k * t) for a, f in ((1.0, 2400), (0.6, 3600), (0.35, 5200))) * env(t, 0.001, 0.11))       # glassy ping
t = tt(1.2); write('stinger_0', (np.sin(2 * np.pi * 110 * t) + 0.6 * np.sin(2 * np.pi * 165 * t)) * env(t, 0.01, 0.4))
t = tt(0.5); write('button_0', np.sin(2 * np.pi * 523 * t) * env(t, 0.003, 0.15))
# ---- beds (loop, whole cycles per 4 s so they loop seamlessly): mains hum for the lamp, airy shimmer for the glow
rng = np.random.default_rng(7); d = 4.0; t = tt(d)
hum = np.sin(2 * np.pi * 100 * t) + 0.5 * np.sin(2 * np.pi * 200 * t) + 0.25 * np.sin(2 * np.pi * 300 * t); write('lamp_hum', hum)
sh = sum(np.sin(2 * np.pi * f * t + i) * (0.55 + 0.45 * np.sin(2 * np.pi * m * t + 1.7 * i)) for i, (f, m) in enumerate(((1800, 0.25), (2250, 0.5), (2700, 0.75), (3150, 0.25), (3600, 1.0))))
write('glow_shimmer', sh)
print('sfx written to', out)

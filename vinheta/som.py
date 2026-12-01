"""Gera o som da vinheta (sintetizado, sem músicas de terceiros) e junta com o vídeo.

Uso:  python vinheta/som.py   (depois de python vinheta/gravar.py)
"""
import os, subprocess, wave
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
SR, DUR = 48000, 10.0
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(3)
L = np.zeros(N); R = np.zeros(N)


def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR); sig = sig[:max(0, N - i)] * gain
    L[i:i + len(sig)] += sig * np.sqrt((1 - pan) / 2)
    R[i:i + len(sig)] += sig * np.sqrt((1 + pan) / 2)


def env(n, a, d):  # ataque rápido, decaimento exponencial
    x = np.arange(n) / SR
    return np.minimum(1, x / a) * np.exp(-x / d)


def sino(freq, dur, d=1.2):  # sino/celesta: parciais inarmônicas
    n = int(dur * SR); x = np.arange(n) / SR
    s = sum(amp * np.sin(2 * np.pi * freq * m * x) * np.exp(-x / (d / m ** .5))
            for m, amp in [(1, 1), (2.0, .45), (3.01, .22), (4.2, .12), (5.43, .07)])
    return s * np.minimum(1, x / .004)


# 1) tapete suave (acorde de Ré maior, entra e sai devagar)
pad = np.zeros(N)
for f in [73.42, 146.83, 220.0, 293.66, 369.99, 440.0]:
    pad += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * (1 + .3 * np.sin(2 * np.pi * .23 * t + f))
pad *= np.clip(t / 2.5, 0, 1) * np.clip((DUR - t) / 2.0, 0, 1) * .035
add(pad, 0)

# 2) "whoosh" subindo até a estrela chegar (2,2 s)
n = int(1.7 * SR); x = np.arange(n) / SR
ruido = rng.standard_normal(n)
k = np.linspace(.01, .25, n)  # filtro abrindo
wh = np.empty(n); acc = 0.0
for i in range(n):
    acc += k[i] * (ruido[i] - acc); wh[i] = acc
wh *= (x / x[-1]) ** 2.2 * .55
add(wh, 0.5, pan=-.2)

# 3) impacto: grave + brilho de sinos
n = int(3.0 * SR); x = np.arange(n) / SR
boom = np.sin(2 * np.pi * (48 + 40 * np.exp(-x * 9)) * x) * np.exp(-x / .7)
add(boom, 2.2, gain=.8)
for f, p in [(587.33, -.3), (880.0, .3), (1174.66, 0), (1760.0, .15)]:
    add(sino(f, 3.5, 1.6), 2.2, pan=p, gain=.16)

# 4) brilhinhos da explosão
for _ in range(26):
    st = 2.2 + rng.uniform(0, 1.3)
    add(sino(rng.choice([2349.3, 2637.0, 2960.0, 3520.0, 3951.1]), .8, .25), st, pan=rng.uniform(-.8, .8), gain=.035)

# 5) palavras entrando (notas suaves) e 2026 (arpejo)
add(sino(440.0, 2.5, 1.2), 2.6, -.2, .12)
add(sino(587.33, 2.5, 1.2), 3.1, .2, .12)
for i, f in enumerate([880.0, 1108.73, 1318.51, 1760.0]):
    add(sino(f, 2, .9), 3.95 + i * .12, pan=-.4 + i * .27, gain=.09)

# 6) brilho passando nas letras (~5,2 s): varredura aguda
n = int(1.6 * SR); x = np.arange(n) / SR
shim = sum(np.sin(2 * np.pi * f * x) for f in [3520, 4186, 4699]) * np.sin(np.pi * x / x[-1]) ** 2 * (1 + .5 * np.sin(2 * np.pi * 18 * x))
add(shim, 5.2, gain=.02)
add(sino(1760.0, 2.5, 1.0), 5.5, .3, .06)

mix = np.stack([L, R], 1)
mix = np.tanh(mix * 1.4) / np.tanh(1.4)
mix *= .89 / np.abs(mix).max()
mix[-int(.3 * SR):] *= np.linspace(1, 0, int(.3 * SR))[:, None]
wav = os.path.join(AQUI, 'som.wav')
with wave.open(wav, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())

video = os.path.join(AQUI, 'video-sem-som.mp4')
final = os.path.join(AQUI, 'vinheta-melhores-do-ano-2026.mp4')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', video, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                '-shortest', '-movflags', '+faststart', final], check=True)
os.remove(wav); os.remove(video)
print('ok:', final)

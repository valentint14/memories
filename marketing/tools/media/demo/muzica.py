#!/usr/bin/env python3
"""
Muzica video-ului de prezentare: instrumentală, veselă, fără voce, sintetizată de la zero (fără
mostre sau licențe). Pian electric în arpegii, bas, pad, tobe ușoare și o melodie de clopoței;
progresia I–V–vi–IV în Sol major, 112 BPM. Se termină pe acordul de Sol, care se stinge.

    python3 marketing/tools/media/demo/muzica.py --durata 70.5 --out muzica.wav

Doar numpy și biblioteca standard.
"""
import argparse
import wave

import numpy as np

SR = 48000
BPM = 112
BATAIE = 60 / BPM

# Sol major: G – D – Em – C (note MIDI ale acordurilor, fundamentala basului)
ACORDURI = [
    ([55, 59, 62, 67], 43),  # G
    ([54, 57, 62, 66], 38),  # D (cu Fa# în bas pe arpegiu)
    ([52, 55, 59, 64], 40),  # Em
    ([52, 55, 60, 64], 36),  # C
]
# Melodia de clopoței, pe câte un acord (bătaie, notă MIDI, durată în bătăi)
MELODIE = [
    [(0, 79, 1), (1, 81, 0.5), (1.5, 83, 1.5), (3, 81, 1)],
    [(0, 78, 1.5), (1.5, 76, 0.5), (2, 74, 2)],
    [(0, 76, 1), (1, 79, 1), (2, 83, 1), (3, 81, 1)],
    [(0, 79, 2), (2, 76, 1), (3, 74, 1)],
]


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def anvelopa(n, atac=0.005, cadere=0.6):
    t = np.arange(n) / SR
    a = np.minimum(1, t / max(atac, 1e-4))
    return a * np.exp(-t / cadere)


def pian(f, durata, vol=0.18):
    n = int(durata * SR)
    t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.25)
         + 0.12 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t / 0.12))
    return vol * s * anvelopa(n, 0.004, 0.45)


def clopotel(f, durata, vol=0.09):
    n = int(durata * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.18) + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / 0.06)
    return vol * s * anvelopa(n, 0.002, 0.7)


def bas(f, durata, vol=0.32):
    n = int(durata * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    return vol * s * anvelopa(n, 0.008, 0.35)


def pad(note, durata, vol=0.035):
    n = int(durata * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for m in note:
        for d in (-0.08, 0.08):
            f = hz(m + d)
            for k in range(1, 5):
                s += np.sin(2 * np.pi * f * k * t + k) / k
    a = np.minimum(1, t / 0.4) * np.minimum(1, (durata - t) / 0.4)
    return vol * s * np.clip(a, 0, 1) / len(note)


def toba_mare(vol=0.55):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t / 0.04)
    faza = 2 * np.pi * np.cumsum(f) / SR
    return vol * np.sin(faza) * np.exp(-t / 0.12)


rng = np.random.default_rng(7)


def palme(vol=0.07):
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    z = rng.standard_normal(n)
    z = z - np.convolve(z, np.ones(8) / 8, mode="same")  # fără frecvențele joase
    z = np.convolve(z, np.ones(3) / 3, mode="same")  # nici cele foarte înalte
    z /= z.std()
    return vol * z * np.exp(-t / 0.06)


def cinel(vol=0.018, cadere=0.025):
    n = int(0.1 * SR)
    t = np.arange(n) / SR
    z = np.diff(rng.standard_normal(n + 1))  # frecvențele înalte, moderat
    z /= z.std()
    return vol * z * np.exp(-t / cadere)


def adauga(pista, sunet, la, pan=0.0):
    i = int(la * SR)
    if i >= pista.shape[1]:
        return
    j = min(pista.shape[1], i + len(sunet))
    s = sunet[: j - i].copy()
    # stingere de 20 ms la capăt: fără pocnituri când nota se oprește înainte să se stingă singură
    k = min(len(s), int(0.02 * SR))
    s[-k:] *= np.linspace(1, 0, k)
    pista[0, i:j] += s * (1 - max(0, pan))
    pista[1, i:j] += s * (1 + min(0, pan))


def reverb(x, durata=1.8, umed=0.22):
    n = int(durata * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal((2, n)) * np.exp(-t / (durata / 5))
    ir[:, : int(0.012 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True))
    m = x.shape[1] + n - 1
    lung = 1 << (m - 1).bit_length()
    y = np.stack([np.fft.irfft(np.fft.rfft(x[c], lung) * np.fft.rfft(ir[c], lung), lung)[: x.shape[1]] for c in range(2)])
    return (1 - umed) * x + umed * y


def compune(durata):
    pista = np.zeros((2, int((durata + 2.5) * SR)))
    masura = 4 * BATAIE
    final = durata - 3.2  # ultimele secunde: acordul de Sol care se stinge
    nr = int(final // masura)
    for k in range(nr):
        t0 = k * masura
        note, fundamentala = ACORDURI[k % 4]
        plin = k >= 2  # primele două măsuri: doar pian și pad
        adauga(pista, pad(note, masura + 0.3), t0)
        # arpegiu în optimi
        ordine = [0, 1, 2, 3, 2, 1, 2, 3]
        for i, o in enumerate(ordine):
            adauga(pista, pian(hz(note[o] + 12), 0.9, 0.11 if i % 2 else 0.14), t0 + i * BATAIE / 2, pan=0.25 if i % 2 else -0.25)
        if plin:
            for b, d in ((0, 1.2), (1.5, 0.5), (2, 1.2), (3.5, 0.5)):
                adauga(pista, bas(hz(fundamentala), d * BATAIE + 0.15), t0 + b * BATAIE)
            for b in (0, 2, 2.5):
                adauga(pista, toba_mare(0.5 if b != 2.5 else 0.3), t0 + b * BATAIE)
            for b in (1, 3):
                adauga(pista, palme(), t0 + b * BATAIE, pan=0.1)
            for i in range(8):
                adauga(pista, cinel(0.02 if i % 2 else 0.012), t0 + i * BATAIE / 2, pan=-0.35)
        if k >= 4 and (k // 4) % 2 == 1:
            for b, m, d in MELODIE[k % 4]:
                adauga(pista, clopotel(hz(m), d * BATAIE + 0.6), t0 + b * BATAIE, pan=0.2)
    # finalul: Sol, arpegiu lent și acord ținut
    t0 = nr * masura
    note, fundamentala = ACORDURI[0]
    for i, m in enumerate(note + [note[0] + 12]):
        adauga(pista, pian(hz(m + 12), 3.0, 0.13), t0 + i * 0.09)
    adauga(pista, clopotel(hz(79), 3.0, 0.08), t0 + 0.4)
    adauga(pista, bas(hz(fundamentala), 3.0, 0.3), t0)
    adauga(pista, pad(note, 3.2, 0.04), t0)
    adauga(pista, toba_mare(0.45), t0)
    pista = reverb(pista)[:, : int(durata * SR)]
    # stingere în ultimele 1,2 s și limitare ușoară
    n = pista.shape[1]
    stingere = np.ones(n)
    k = int(1.2 * SR)
    stingere[-k:] = np.linspace(1, 0, k) ** 2
    pista *= stingere
    pista = np.tanh(pista * 1.2) / np.tanh(1.2)
    pista /= np.abs(pista).max() / 0.89
    return pista


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--durata", type=float, required=True)
    p.add_argument("--out", required=True)
    a = p.parse_args()
    x = compune(a.durata)
    date = (np.clip(x.T, -1, 1) * 32767).astype("<i2")
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(date.tobytes())
    print(f"{a.out}: {a.durata:.2f} s")


if __name__ == "__main__":
    main()

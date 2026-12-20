import os
import wave
import numpy as np

OUT_DIR = "assets/audio"
os.makedirs(OUT_DIR, exist_ok=True)
SR = 44100


def save_wav(filename: str, samples: np.ndarray):
    path = os.path.join(OUT_DIR, filename)
    samples = np.clip(samples, -1.0, 1.0)
    pcm = (samples * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def env_ad(n: int, attack: float, decay: float) -> np.ndarray:
    t = np.linspace(0, n / SR, n, endpoint=False)
    a = np.clip(t / max(attack, 1e-4), 0.0, 1.0)
    d = np.exp(-np.maximum(t - attack, 0.0) / max(decay, 1e-4))
    return a * d


def tone(freq: float, dur: float, wave_type="sine", attack=0.01, decay=0.15, vol=0.5):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    if wave_type == "sine":
        s = np.sin(2 * np.pi * freq * t)
    elif wave_type == "tri":
        s = 2.0 * np.abs(2.0 * (t * freq - np.floor(t * freq + 0.5))) - 1.0
    elif wave_type == "bell":
        s = (
            np.sin(2 * np.pi * freq * t)
            + 0.45 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t * 8)
            + 0.25 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t * 14)
        )
    else:
        s = np.sin(2 * np.pi * freq * t)
    return s * env_ad(n, attack, decay) * vol


def mix_at(buf: np.ndarray, clip: np.ndarray, offset_sec: float):
    idx = int(offset_sec * SR)
    end = min(len(buf), idx + len(clip))
    if end > idx:
        buf[idx:end] += clip[: end - idx]


# 1. Magic Spell Cast (sparkling ascending arpeggio + shimmer)
buf = np.zeros(int(SR * 0.75))
notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]
for i, f in enumerate(notes):
    mix_at(buf, tone(f, 0.32, "bell", 0.008, 0.14, 0.28), i * 0.055)
save_wav("sfx_spell_cast.wav", buf)

# 2. Monster Caught (cheerful magical chime fanfare + playful pop)
buf = np.zeros(int(SR * 0.95))
pop_n = int(SR * 0.12)
t = np.linspace(0, 0.12, pop_n, endpoint=False)
pop = np.sin(2 * np.pi * (320 + 680 * t / 0.12) * t) * env_ad(pop_n, 0.005, 0.04) * 0.45
mix_at(buf, pop, 0.0)
chord = [523.25, 659.25, 783.99, 1046.5]
for i, f in enumerate(chord):
    mix_at(buf, tone(f, 0.45, "bell", 0.01, 0.22, 0.28), 0.10 + i * 0.07)
mix_at(buf, tone(1567.98, 0.45, "bell", 0.01, 0.25, 0.25), 0.38)
save_wav("sfx_monster_caught.wav", buf)

# 3. Coin Jingle (bright double metallic chime)
buf = np.zeros(int(SR * 0.45))
mix_at(buf, tone(987.77, 0.22, "bell", 0.004, 0.09, 0.38), 0.0)
mix_at(buf, tone(1318.51, 0.34, "bell", 0.004, 0.14, 0.42), 0.075)
save_wav("sfx_coin.wav", buf)

# 4. Gentle Error (soft friendly wooden boing — never harsh for an 8yo)
buf = np.zeros(int(SR * 0.35))
n = int(SR * 0.28)
t = np.linspace(0, 0.28, n, endpoint=False)
freq_sweep = 310.0 - 95.0 * (t / 0.28)
boing = np.sin(2 * np.pi * np.cumsum(freq_sweep) / SR) * env_ad(n, 0.01, 0.12) * 0.35
mix_at(buf, boing, 0.02)
save_wav("sfx_error.wav", buf)

# 5. UI Click (crisp warm wooden/magical tap)
buf = np.zeros(int(SR * 0.12))
mix_at(buf, tone(740.0, 0.08, "tri", 0.003, 0.03, 0.32), 0.0)
mix_at(buf, tone(1110.0, 0.06, "sine", 0.003, 0.025, 0.20), 0.01)
save_wav("sfx_click.wav", buf)

# 6. Shop Buy (magical sparkle + coin flourish)
buf = np.zeros(int(SR * 0.80))
buy_notes = [587.33, 739.99, 880.0, 1174.66]
for i, f in enumerate(buy_notes):
    mix_at(buf, tone(f, 0.35, "bell", 0.008, 0.16, 0.30), i * 0.075)
save_wav("sfx_shop_buy.wav", buf)

# 7. Level Up Fanfare
buf = np.zeros(int(SR * 1.35))
fanfare = [
    (523.25, 0.0),
    (659.25, 0.11),
    (783.99, 0.22),
    (1046.50, 0.34),
    (783.99, 0.48),
    (1046.50, 0.60),
    (1318.51, 0.60),
    (1567.98, 0.62),
]
for f, off in fanfare:
    mix_at(buf, tone(f, 0.55, "bell", 0.01, 0.28, 0.26), off)
save_wav("sfx_level_up.wav", buf)

print("Generated 7 SFX wav files in", OUT_DIR)

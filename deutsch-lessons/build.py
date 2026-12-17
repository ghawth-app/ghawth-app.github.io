"""Baut aus Frames + Audiospur das fertige MP4.

Aufruf:
    python3 build.py lektion2.json [arbeitsordner]

Ablauf:
 1. liest lektion2.json und <arbeit>/audio/line01.mp3 … lineNN.mp3
 2. legt die Tonspur mit festen Pausen (LEAD/TAIL/MINDUR) zusammen -> track.wav
 3. schreibt list.txt (concat-Demuxer) und timeline.json
 4. encodiert mit ffmpeg zu <lektion>/<lesson.json:out>
"""
import json
import os
import subprocess
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
LESSON = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "lektion2.json"))
_data = json.load(open(LESSON, encoding="utf-8"))
META, LINES = _data["meta"], _data["lines"]
WORK = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(
    os.path.dirname(LESSON), "work", os.path.splitext(os.path.basename(LESSON))[0])
os.makedirs(WORK, exist_ok=True)
D = WORK
OUT = os.path.join(D, META["out"])

SR = 44100
LEAD = 0.40      # Stille vor jeder Zeile
TAIL = 1.60      # Stille nach jeder Zeile
INTRO = 2.5      # Dauer des Titelbildes
OUTRO = 3.0      # Dauer der Abschlusskarte
MINDUR = 5.0     # Mindestdauer einer Karte (auch bei kurzer Ansage)
FPS = 30
CRF = 19


def decode(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "s16le", "-ac", "2",
                          "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).reshape(-1, 2).astype(np.float32) / 32768.0


segs = [("intro", INTRO, 0.0)]
t = INTRO
audio, rows = [], []
for i, l in enumerate(LINES, 1):
    a = decode(os.path.join(D, "audio", f"line{i:02d}.mp3"))
    dur = max(MINDUR, LEAD + len(a) / SR + TAIL)
    audio.append((t + LEAD, a))
    segs.append((f"line{i:02d}", dur, t))
    rows.append((i, t, LEAD, len(a) / SR, dur))
    t += dur
segs.append(("outro", OUTRO, t))
TOTAL = t + OUTRO

N = int(TOTAL * SR) + SR // 10
buf = np.zeros((N, 2), dtype=np.float32)
for s, a in audio:
    k = int(s * SR)
    buf[k:k + len(a)] += a
fi = int(0.25 * SR)
buf[:fi] *= np.linspace(0, 1, fi)[:, None]
fo = int(0.6 * SR)
buf[-fo:] *= np.linspace(1, 0, fo)[:, None]
peak = float(np.max(np.abs(buf)))
buf *= min(3.0, 0.89 / max(peak, 1e-6))

with wave.open(os.path.join(D, "track.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((buf * 32767).clip(-32768, 32767).astype(np.int16).tobytes())

with open(os.path.join(D, "list.txt"), "w") as f:
    for n, dur, _ in segs:
        f.write(f"file '{os.path.join(D, 'frames', n)}.png'\nduration {dur:.4f}\n")
    f.write(f"file '{os.path.join(D, 'frames', 'outro')}.png'\n")

json.dump({"total": TOTAL, "rows": rows}, open(os.path.join(D, "timeline.json"), "w"), indent=1)

# --- der exakte ffmpeg-Aufruf, der die veröffentlichten Videos erzeugt hat ---
cmd = ["ffmpeg", "-y", "-v", "error",
       "-f", "concat", "-safe", "0", "-i", os.path.join(D, "list.txt"),
       "-i", os.path.join(D, "track.wav"),
       "-vf", "fps=%d,format=yuv420p,fade=t=in:st=0:d=0.35,fade=t=out:st=%.2f:d=0.5" % (FPS, TOTAL - 0.55),
       "-c:v", "libx264", "-preset", "veryfast", "-crf", str(CRF),
       "-c:a", "aac", "-b:a", "160k", "-ar", str(SR),
       "-movflags", "+faststart", "-shortest", OUT]
print(" ".join(cmd))
r = subprocess.run(cmd, capture_output=True, text=True)
print("rc", r.returncode, r.stderr[-300:])
print("total", round(TOTAL, 2), "->", OUT)

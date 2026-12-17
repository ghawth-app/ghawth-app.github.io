"""Erzeugt die deutschen Ansagen (eine MP3 pro Karte).

Aufruf:
    python3 gen_audio.py lektion2.json [arbeitsordner]

Braucht: pip install edge-tts  (Internetzugang)
Stimme: de-DE-ChristophNeural, --rate=-12% (langsam und deutlich, so vom Nutzer verlangt).
Schreibt <arbeit>/audio/line01.mp3 … lineNN.mp3
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LESSON = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "lektion2.json"))
_data = json.load(open(LESSON, encoding="utf-8"))
META, LINES = _data["meta"], _data["lines"]
WORK = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(
    os.path.dirname(LESSON), "work", os.path.splitext(os.path.basename(LESSON))[0])
os.makedirs(WORK, exist_ok=True)

os.makedirs(os.path.join(D, "audio"), exist_ok=True)

for i, l in enumerate(LINES, 1):
    p = os.path.join(D, "audio", f"line{i:02d}.mp3")
    r = subprocess.run(["python3", "-m", "edge_tts", "--voice", "de-DE-ChristophNeural",
                        "--rate=-12%", "--text", l["de"], "--write-media", p],
                       capture_output=True, text=True)
    if r.returncode:
        print(i, "ERR", r.stderr[-300:])
print("done", len(LINES), "files ->", os.path.join(D, "audio"))

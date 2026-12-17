"""Erzeugt das Titelbild (Cover) in zwei Formaten: 1080×1350 und 1080×1920.

Aufruf:
    python3 thumb.py lektion2.json [arbeitsordner]

Nimmt label/headline/subline/thumb aus lesson.json.
Ausgabe: <arbeit>/<thumb>.jpg (1080×1350) und <thumb>-story.jpg (1080×1920)
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
FD = os.path.join(HERE, "fonts")


def F(name):
    p = os.path.join(FD, name)
    return p if os.path.exists(p) else "/usr/share/fonts/truetype/noto/" + name


LESSON = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "lektion2.json"))
_data = json.load(open(LESSON, encoding="utf-8"))
META, LINES = _data["meta"], _data["lines"]
WORK = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(
    os.path.dirname(LESSON), "work", os.path.splitext(os.path.basename(LESSON))[0])
os.makedirs(WORK, exist_ok=True)

F_KUFI = F("NotoKufiArabic-Bold.ttf")
F_LAT_SB = F("NotoSans-SemiBold.ttf")
CREAM = (246, 240, 228)
GOLD = (240, 199, 118)
RTL = {"direction": "rtl", "language": "ar"}


def bg(W, H):
    img = Image.new("RGB", (W, H), (6, 13, 22))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / (H - 1)
        d.line([(0, y), (W, y)], fill=(int(6 + 9 * t), int(13 + 20 * t), int(22 + 30 * t)))
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([0, int(H * 0.10), W, int(H * 0.62)], fill=(24, 54, 84))
    glow = glow.filter(ImageFilter.GaussianBlur(240))
    img = Image.blend(img, Image.blend(img, glow, 0.5), 0.55)
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    for x in range(-300, W + 400, 300):
        od.line([(x, 0), (x + 300, int(H * 0.47))], fill=(255, 255, 255, 7), width=2)
    return Image.alpha_composite(img.convert("RGBA"), ov)


def fitw(d, text, size, maxw):
    while size > 20:
        f = ImageFont.truetype(F_KUFI, size)
        if d.textlength(text, font=f, **RTL) <= maxw:
            return f
        size -= 2
    return ImageFont.truetype(F_KUFI, size)


def flag(d, cx, cy, w, h, gap):
    cols = [(16, 16, 18), (196, 52, 44), (240, 199, 118)]
    total = 3 * h + 2 * gap
    for i, c in enumerate(cols):
        y = cy - total / 2 + i * (h + gap)
        d.rounded_rectangle([cx - w / 2, y, cx + w / 2, y + h], radius=5, fill=c,
                            outline=(255, 255, 255, 95), width=2)


def card(W, H):
    img = bg(W, H)
    d = ImageDraw.Draw(img)
    s = W / 1080
    BLOCK = int(820 * s)
    top = int((H - BLOCK) / 2) - int(10 * s)

    def Y(off):
        return top + int(off * s)

    lab = META["label"]
    fl = ImageFont.truetype(F_KUFI, int(36 * s))
    lw = d.textlength(lab, font=fl, **RTL)
    ph = int(72 * s)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lay)
    ld.rounded_rectangle([W / 2 - (lw + 96 * s) / 2, Y(0), W / 2 + (lw + 96 * s) / 2, Y(0) + ph],
                         radius=ph // 2, fill=(240, 199, 118, 26), outline=(240, 199, 118, 190), width=2)
    img = Image.alpha_composite(img, lay)
    d = ImageDraw.Draw(img)
    d.text((W / 2, Y(36)), lab, font=fl, fill=GOLD, anchor="mm", **RTL)

    for i, line in enumerate(META["headline"]):
        f = fitw(d, line, int(96 * s), int(780 * s))
        d.text((W / 2, Y(180 + i * 118)), line, font=f, fill=CREAM, anchor="mm", **RTL)

    d.rounded_rectangle([W / 2 - int(80 * s), Y(512), W / 2 + int(80 * s), Y(512) + max(4, int(6 * s))],
                        radius=3, fill=GOLD)

    sup = META["subline"]
    fs = fitw(d, sup, int(44 * s), int(900 * s))
    d.text((W / 2, Y(590)), sup, font=fs, fill=GOLD, anchor="mm", **RTL)

    flag(d, W / 2, Y(706), int(300 * s), int(26 * s), int(5 * s))
    d.text((W / 2, Y(802)), "Deutsch  ·  A1", font=ImageFont.truetype(F_LAT_SB, int(42 * s)),
           fill=(255, 255, 255, 220), anchor="mm")
    return img.convert("RGB")


if __name__ == "__main__":
    base = os.path.join(WORK, META["thumb"])
    card(1080, 1920).save(base + "-story.jpg", quality=93, subsampling=0)
    card(1080, 1350).save(base + ".jpg", quality=93, subsampling=0)
    print("thumbs ok ->", base + ".jpg", "+", base + "-story.jpg")

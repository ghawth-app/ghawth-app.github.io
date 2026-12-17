"""Erzeugt alle Einzelbilder (Frames) einer Lekion.

Aufruf:
    python3 render.py lektion2.json [arbeitsordner]

lektion2.json enthält {"meta": …, "lines": […]}; lines = eine Karte pro Eintrag
{"cat","de","ar","tr"}. Ohne zweiten Parameter wird work/<name>/ benutzt.
Schreibt nach <arbeit>/frames/: intro.png, line01.png … lineNN.png, outro.png (1080×1920)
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


W, H = 1080, 1920
LESSON = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "lektion2.json"))
_data = json.load(open(LESSON, encoding="utf-8"))
META, LINES = _data["meta"], _data["lines"]
WORK = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(
    os.path.dirname(LESSON), "work", os.path.splitext(os.path.basename(LESSON))[0])
os.makedirs(WORK, exist_ok=True)
LABEL = META["label"]
TOPIC = META["topic"]

F_KUFI = F("NotoKufiArabic-Bold.ttf")
F_AR_SB = F("NotoSansArabic-SemiBold.ttf")
F_AR_R = F("NotoSansArabic-Regular.ttf")
F_LAT_B = F("NotoSans-Bold.ttf")
F_LAT_SB = F("NotoSans-SemiBold.ttf")
CREAM = (246, 240, 228)
GOLD = (240, 199, 118)
RTL = {"direction": "rtl", "language": "ar"}


def bg():
    img = Image.new("RGB", (W, H), (6, 13, 22))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / (H - 1)
        d.line([(0, y), (W, y)], fill=(int(6 + 9 * t), int(13 + 20 * t), int(22 + 30 * t)))
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([W * 0.0, 150, W * 1.0, 1150], fill=(24, 54, 84))
    glow = glow.filter(ImageFilter.GaussianBlur(240))
    img = Image.blend(img, Image.blend(img, glow, 0.5), 0.55)
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    for x in range(-300, W + 400, 300):
        od.line([(x, 0), (x + 300, 900)], fill=(255, 255, 255, 7), width=2)
    return Image.alpha_composite(img.convert("RGBA"), ov)


def wrap(d, text, font, maxw, maxlines=2, rtl=False):
    kw = RTL if rtl else {}
    if d.textlength(text, font=font, **kw) <= maxw:
        return [text]
    out, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if d.textlength(t, font=font, **kw) <= maxw or not cur:
            cur = t
        else:
            out.append(cur)
            cur = w
    if cur:
        out.append(cur)
    return out[:maxlines]


def fit(d, text, path, start, maxw, maxlines=2, rtl=False):
    s = start
    while s > 20:
        f = ImageFont.truetype(path, s)
        ls = wrap(d, text, f, maxw, maxlines, rtl)
        if len(ls) <= maxlines:
            return f, ls
        s -= 2
    f = ImageFont.truetype(path, 20)
    return f, wrap(d, text, f, maxw, maxlines, rtl)


def pill(img, txt, y, size=40, h=92, alpha=170):
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(F_AR_SB, size)
    tw = d.textlength(txt, font=f, **RTL)
    pw = tw + 96
    d.rounded_rectangle([(W - pw) / 2, y, (W + pw) / 2, y + h], radius=h // 2,
                        fill=(8, 18, 30, alpha), outline=(255, 255, 255, 45), width=2)
    d.text((W / 2, y + h / 2), txt, font=f, fill=CREAM, anchor="mm", **RTL)


def card(l, idx, total):
    img = bg()
    pill(img, LABEL, 96, 40, 92)
    d = ImageDraw.Draw(img)
    MAXW = 880
    fde, lde = fit(d, l["de"], F_LAT_B, 66, MAXW, 2)
    far, lar = fit(d, l["ar"], F_AR_SB, 54, MAXW, 2, rtl=True)
    ftr, ltr = fit(d, l["tr"], F_AR_R, 42, MAXW - 40, 2, rtl=True)
    h_de = len(lde) * int(fde.size * 1.3)
    h_ar = len(lar) * int(far.size * 1.55)
    h_tr = len(ltr) * int(ftr.size * 1.5)
    inner = 120 + 40 + 60 + h_de + 40 + 2 + 44 + h_ar + 18 + h_tr + 70
    y0 = int(1010 - inner / 2)
    y1 = y0 + inner
    fc = ImageFont.truetype(F_AR_SB, 30)
    cw = d.textlength(l["cat"], font=fc, **RTL)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lay)
    ld.rounded_rectangle([64, y0, 1016, y1], radius=52, fill=(255, 255, 255, 16),
                         outline=(255, 255, 255, 36), width=2)
    ld.rounded_rectangle([W / 2 - (cw + 64) / 2, y0 + 34, W / 2 + (cw + 64) / 2, y0 + 34 + 56],
                         radius=28, fill=(240, 199, 118, 34), outline=(240, 199, 118, 170), width=2)
    img = Image.alpha_composite(img, lay)
    d = ImageDraw.Draw(img)
    d.text((W / 2, y0 + 62), l["cat"], font=fc, fill=GOLD, anchor="mm", **RTL)
    y = y0 + 120
    for t in lde:
        d.text((W / 2, y), t, font=fde, fill=(255, 255, 255), anchor="ma")
        y += int(fde.size * 1.3)
    y += 40
    d.line([(W / 2 - 90, y), (W / 2 + 90, y)], fill=(255, 255, 255, 60), width=2)
    y += 52
    for t in lar:
        d.text((W / 2, y), t, font=far, fill=GOLD, anchor="ma", **RTL)
        y += int(far.size * 1.55)
    y += 18
    for t in ltr:
        d.text((W / 2, y), t, font=ftr, fill=(206, 220, 234, 205), anchor="ma", **RTL)
        y += int(ftr.size * 1.5)
    n = total
    r = 6
    gap = min(32, int(720 / n))
    tot = n * gap
    for i in range(n):
        cx = W / 2 - tot / 2 + gap / 2 + i * gap
        cy = 250
        if i == idx - 1:
            d.ellipse([cx - 9, cy - 9, cx + 9, cy + 9], fill=GOLD)
        else:
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, 80))
    d.text((W / 2, 302), f"{idx} / {total}", font=ImageFont.truetype(F_LAT_SB, 26),
           fill=(255, 255, 255, 150), anchor="mm")
    d.text((W / 2, 1620), "استمع ثم أعد الجملة بصوتك", font=ImageFont.truetype(F_AR_R, 36),
           fill=(255, 255, 255, 110), anchor="mm", **RTL)
    return img


def flag(d, cx, cy, w=300, h=26, gap=5):
    cols = [(16, 16, 18), (196, 52, 44), (240, 199, 118)]
    total = 3 * h + 2 * gap
    for i, c in enumerate(cols):
        y = cy - total / 2 + i * (h + gap)
        d.rounded_rectangle([cx - w / 2, y, cx + w / 2, y + h], radius=5, fill=c,
                            outline=(255, 255, 255, 95), width=2)


def intro():
    img = bg()
    d = ImageDraw.Draw(img)
    d.text((W / 2, 680), LABEL, font=ImageFont.truetype(F_KUFI, 120), fill=CREAM, anchor="mm", **RTL)
    d.text((W / 2, 830), TOPIC, font=ImageFont.truetype(F_KUFI, 66), fill=(255, 255, 255, 235),
           anchor="mm", **RTL)
    flag(d, W / 2, 1010)
    d.text((W / 2, 1110), "Deutsch  ·  A1", font=ImageFont.truetype(F_LAT_SB, 42), fill=GOLD, anchor="mm")
    return img


def outro():
    img = bg()
    d = ImageDraw.Draw(img)
    d.text((W / 2, 820), "Bis zum nächsten Mal!", font=ImageFont.truetype(F_LAT_B, 74),
           fill=CREAM, anchor="mm")
    d.text((W / 2, 960), "إلى اللقاء في الدرس القادم", font=ImageFont.truetype(F_AR_SB, 54),
           fill=GOLD, anchor="mm", **RTL)
    flag(d, W / 2, 1140)
    return img


if __name__ == "__main__":
    FR = os.path.join(WORK, "frames")
    os.makedirs(FR, exist_ok=True)
    n = len(LINES)
    intro().convert("RGB").save(os.path.join(FR, "intro.png"))
    for i, l in enumerate(LINES, 1):
        card(l, i, n).convert("RGB").save(os.path.join(FR, f"line{i:02d}.png"))
    outro().convert("RGB").save(os.path.join(FR, "outro.png"))
    print("frames ok", n, "cards ->", FR)

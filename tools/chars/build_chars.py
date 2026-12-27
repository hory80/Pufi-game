#!/usr/bin/env python3
"""Personajele din chars/raw/<personaj>/<ipostază>.png → src/late_chars_img.html.

Toate imaginile primesc ACELAȘI decupaj (uniunea contururilor), deci personajele
rămân la aceeași scară și pe aceeași linie de sol în orice ipostază.
Ieșire: window.__CHARIMG = {"pufi/cheer": {"w":..,"h":..,"d":"<webp base64>"}, ...}
Rulare din rădăcina repo-ului: python3 tools/chars/build_chars.py
"""
import base64, io, json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW = os.path.join(ROOT, "chars", "raw")
OUT = os.path.join(ROOT, "src", "late_chars_img.html")
H = 300          # înălțimea finală (px); afișat la ~150 px CSS pe ecrane retina
Q = 80           # calitate WebP

files = []
for who in sorted(os.listdir(RAW)):
    d = os.path.join(RAW, who)
    if who.startswith("_") or not os.path.isdir(d):
        continue
    for f in sorted(os.listdir(d)):
        if f.endswith(".png"):
            files.append((f"{who}/{f[:-4]}", os.path.join(d, f)))

# decupajul comun: uniunea contururilor (alfa > 24) + o margine mică
box = None
ims = {}
for key, p in files:
    im = Image.open(p).convert("RGBA")
    if im.size != (1024, 1024):
        im = im.resize((1024, 1024), Image.LANCZOS)
    ims[key] = im
    bb = im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
    box = bb if box is None else (min(box[0], bb[0]), min(box[1], bb[1]), max(box[2], bb[2]), max(box[3], bb[3]))
pad = 8
box = (max(0, box[0] - pad), max(0, box[1] - pad), min(1024, box[2] + pad), min(1024, box[3] + pad))

out, total = {}, 0
for key, im in ims.items():
    c = im.crop(box)
    w = round(c.width * H / c.height)
    c = c.resize((w, H), Image.LANCZOS)
    buf = io.BytesIO()
    c.save(buf, "WEBP", quality=Q, method=6, alpha_quality=90)
    b = base64.b64encode(buf.getvalue()).decode()
    out[key] = {"w": w, "h": H, "d": b}
    total += len(b)

with open(OUT, "w", encoding="utf-8") as fh:
    fh.write("<script>\n/* personajele lui Pufi (Codex, task 07), WebP, decupaj comun: aceeași scară și linie de sol */\n")
    fh.write("window.__CHARIMG=" + json.dumps(out, separators=(",", ":")) + ";\n")
    fh.write("window.charImg=k=>{ const o=(window.__CHARIMG||{})[k]; return o?'data:image/webp;base64,'+o.d:null; };\n</script>\n")
print(f"{len(out)} imagini, decupaj {box}, {total // 1024} KB base64 → {os.path.relpath(OUT, ROOT)}", file=sys.stderr)

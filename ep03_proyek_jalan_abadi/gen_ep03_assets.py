#!/usr/bin/env python3
"""
gen_ep03_assets.py — Generate bespoke Episode 03 2.5D crew vests/helmets/props & export ep03_subtitles.srt.
Matches RIG_SPEC.json (1024x1024 canvas, crisp ink outlines, cohesive cel shading).
"""
import colorsys
import os
import re
import shutil
from PIL import Image, ImageDraw

BASE = "/home/antigravity/character-assets-25d"
EP02_ASSETS = os.path.join(BASE, "ep02_es_teh_konglomerat", "assets")
OUT = os.path.join(BASE, "ep03_proyek_jalan_abadi", "assets")
os.makedirs(OUT, exist_ok=True)

# 1. Reuse verified Dadang back-view sprites & sweat drop prop from EP02
for fname in (
    "dadang_back_head_hair.png",
    "dadang_back_shirt.png",
    "dadang_back_sarung.png",
    "dadang_back_legs.png",
    "prop_sweat.png",
):
    shutil.copy2(os.path.join(EP02_ASSETS, fname), os.path.join(OUT, fname))

INK = (26, 26, 36, 255)


def recolor_hue_sat(src_path, dst_path, target_hue_deg, sat_scale=1.0, val_scale=1.0, min_sat=0.28, whiten=False):
    """Recolor bright chromatic garment/helmet fill pixels while preserving dark ink outlines & grey reflective stripes."""
    im = Image.open(src_path).convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 10:
                continue
            rf, gf, bf = r / 255.0, g / 255.0, b / 255.0
            hh, ss, vv = colorsys.rgb_to_hsv(rf, gf, bf)
            # Only recolor saturated colored areas (skip black outlines and silver/white reflective stripes)
            if ss >= min_sat and vv > 0.25:
                if whiten:
                    # Crisp safety white helmet with cool subtle shading
                    nv = min(0.98, 0.72 + vv * 0.28)
                    nr, ng, nb = colorsys.hsv_to_rgb(210 / 360.0, 0.06, nv)
                else:
                    ns = min(1.0, ss * sat_scale)
                    nv = min(1.0, vv * val_scale)
                    nr, ng, nb = colorsys.hsv_to_rgb((target_hue_deg % 360) / 360.0, ns, nv)
                px[x, y] = (int(nr * 255), int(ng * 255), int(nb * 255), a)
    im.save(dst_path)


def make_team_variants():
    src_vest = os.path.join(BASE, "assets", "baju", "png", "baju_13_rompi_proyek_oranye.png")
    src_helm = os.path.join(BASE, "assets", "aksesoris", "png", "aks_06_helm_proyek_kuning.png")

    # Tim 2 (Pipa Air): Royal Blue safety vest + White safety helmet
    recolor_hue_sat(src_vest, os.path.join(OUT, "baju_rompi_proyek_biru.png"), target_hue_deg=214, sat_scale=1.05, val_scale=0.92)
    recolor_hue_sat(src_helm, os.path.join(OUT, "aks_helm_proyek_putih.png"), target_hue_deg=210, whiten=True)

    # Tim 3 (Kabel Bawah Tanah): Hi-Vis Lime-Yellow vest + Red safety helmet
    recolor_hue_sat(src_vest, os.path.join(OUT, "baju_rompi_proyek_kuning.png"), target_hue_deg=56, sat_scale=1.05, val_scale=1.04)
    recolor_hue_sat(src_helm, os.path.join(OUT, "aks_helm_proyek_merah.png"), target_hue_deg=4, sat_scale=1.08, val_scale=0.90)


def make_tear_prop():
    """Sparkling joyful tears on both cheeks for Beat 7 ('Dadang terharu')."""
    im = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # Left cheek gleaming teardrop
    pts_l = [(432, 348), (446, 378), (440, 392), (432, 396), (424, 392), (418, 378)]
    d.polygon(pts_l, fill=(135, 224, 255, 240))
    d.line(pts_l + [pts_l[0]], fill=INK, width=5, joint="curve")
    d.ellipse([426, 374, 434, 386], fill=(245, 252, 255, 235))
    # Right cheek gleaming teardrop
    pts_r = [(592, 348), (606, 378), (600, 392), (592, 396), (584, 392), (578, 378)]
    d.polygon(pts_r, fill=(135, 224, 255, 240))
    d.line(pts_r + [pts_r[0]], fill=INK, width=5, joint="curve")
    d.ellipse([586, 374, 594, 386], fill=(245, 252, 255, 235))
    # Small golden sparkle stars near head (tears of joy!)
    for (cx, cy, r) in [(360, 268, 22), (664, 264, 24), (692, 326, 15)]:
        star = [
            (cx, cy - r), (cx + r * 0.28, cy - r * 0.28),
            (cx + r, cy), (cx + r * 0.28, cy + r * 0.28),
            (cx, cy + r), (cx - r * 0.28, cy + r * 0.28),
            (cx - r, cy), (cx - r * 0.28, cy - r * 0.28),
        ]
        d.polygon(star, fill=(255, 236, 118, 245))
        d.line(star + [star[0]], fill=INK, width=4)
    im.save(os.path.join(OUT, "prop_tear.png"))


def export_srt():
    js_path = os.path.join(BASE, "ep03_proyek_jalan_abadi", "subtitles.js")
    srt_path = os.path.join(BASE, "ep03_proyek_jalan_abadi", "ep03_subtitles.srt")
    txt = open(js_path, encoding="utf-8").read()
    pat = re.compile(r'start:\s*([0-9.]+),\s*end:\s*([0-9.]+).*?text:\s*"([^"]+)"')
    cues = pat.findall(txt)

    def fmt(sec):
        ms = int(round(float(sec) * 1000))
        h = ms // 3600000
        ms %= 3600000
        m = ms // 60000
        ms %= 60000
        s = ms // 1000
        ms %= 1000
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

    lines = []
    for idx, (st, en, text) in enumerate(cues, 1):
        lines.append(f"{idx}\n{fmt(st)} --> {fmt(en)}\n{text}\n")
    with open(srt_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"Exported {len(cues)} cues to {srt_path}")


if __name__ == "__main__":
    make_team_variants()
    make_tear_prop()
    export_srt()
    print("All EP03 custom assets & SRT generated cleanly!")

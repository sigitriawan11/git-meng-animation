#!/usr/bin/env python3
"""
make_cover.py — Native 1080x1920 (9:16) Cover Art Generator for Episode 03
("Retakan 30 Senti Jadi Proyek Jalan Abadi")
Strictly follows README.md rules:
- No "EPISODE 03" numbering on cover (uses series badge "CERITA SI DADANG")
- Safe typography zones for Reels / TikTok / YT Shorts AND Instagram 4:5 / 3:4 grid crops
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from playwright.sync_api import sync_playwright

EP = Path("/home/antigravity/character-assets-25d/ep03_proyek_jalan_abadi")
OUT_DIR = EP / "cover"
OUT_DIR.mkdir(parents=True, exist_ok=True)

CLEAN_PATH = OUT_DIR / "cover_ep03_9x16_clean.png"
VIRAL_PATH = OUT_DIR / "cover_ep03_9x16_viral.png"
FONT_EB = str(EP / "fonts/Poppins-ExtraBold.ttf")
FONT_B = str(EP / "fonts/Poppins-Bold.ttf")


def render_base_threejs():
    url = "http://127.0.0.1:8765/ep03_proyek_jalan_abadi/index.html?render=1&w=1080&h=1920"
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=[
                "--use-gl=angle",
                "--use-angle=swiftshader",
                "--enable-unsafe-swiftshader",
                "--enable-webgl",
                "--ignore-gpu-blocklist",
            ],
        )
        ctx = browser.new_context(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        page = ctx.new_page()
        page.goto(url, wait_until="networkidle", timeout=90000)
        page.wait_for_function("() => window.__EP03_READY__ === true", timeout=90000)
        page.evaluate("() => { window.resizeRender(1080, 1920); window.renderCoverPose(); }")
        page.wait_for_timeout(150)
        page.locator("#displayCanvas").screenshot(path=str(CLEAN_PATH), type="png")
        browser.close()
    print(f"Rendered clean 1080x1920 cover -> {CLEAN_PATH}")


def draw_outlined_centered(
    base_img: Image.Image,
    y: int,
    text: str,
    font: ImageFont.FreeTypeFont,
    fill,
    stroke_fill=(15, 18, 28, 255),
    stroke_w=16,
    shadow_offset=(0, 12),
):
    w, h = base_img.size
    shadow_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow_layer)
    sd.text(
        (w // 2 + shadow_offset[0], y + shadow_offset[1]),
        text,
        font=font,
        fill=(0, 0, 0, 200),
        anchor="mm",
        stroke_width=stroke_w,
        stroke_fill=(0, 0, 0, 200),
    )
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(radius=10))
    base_img.alpha_composite(shadow_layer)

    draw = ImageDraw.Draw(base_img)
    draw.text(
        (w // 2, y),
        text,
        font=font,
        fill=fill,
        anchor="mm",
        stroke_width=stroke_w,
        stroke_fill=stroke_fill,
    )


def build_viral_cover():
    img = Image.open(CLEAN_PATH).convert("RGBA")
    w, h = img.size

    # Top & bottom cinema scrims keeping middle crane cab, Rumah Dadang, bridge & pit bright & punchy!
    scrim = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    sd = ImageDraw.Draw(scrim)
    for y in range(0, 720):
        a = int(195 * (1 - y / 720) ** 1.35)
        sd.line([(0, y), (w, y)], fill=(10, 12, 20, a))
    for y in range(h - 360, h):
        a = int(190 * ((y - (h - 360)) / 360) ** 1.4)
        sd.line([(0, y), (w, y)], fill=(10, 12, 20, a))
    img.alpha_composite(scrim)

    f_badge = ImageFont.truetype(FONT_EB, 36)
    f_sub = ImageFont.truetype(FONT_EB, 74)
    f_big = ImageFont.truetype(FONT_EB, 94)
    f_huge = ImageFont.truetype(FONT_EB, 98)
    f_foot = ImageFont.truetype(FONT_B, 34)

    # Top series pill badge (NO episode number!)
    badge_text = "CERITA SI DADANG"
    draw = ImageDraw.Draw(img)
    bbox = draw.textbbox((0, 0), badge_text, font=f_badge)
    bw = (bbox[2] - bbox[0]) + 72
    bh = 68
    bx0 = (w - bw) // 2
    by0 = 195
    draw.rounded_rectangle(
        [bx0, by0, bx0 + bw, by0 + bh],
        radius=34,
        fill=(24, 34, 48, 242),
        outline=(250, 204, 21, 255),
        width=4,
    )
    draw.text((w // 2, by0 + bh // 2 + 1), badge_text, font=f_badge, fill=(254, 249, 195, 255), anchor="mm")

    # Stacked High-Impact Viral Headline (safe inside IG 3:4 & 4:5 grid crops!)
    draw_outlined_centered(img, 332, "RETAKAN 30 SENTI", f_big, fill=(255, 255, 255, 255), stroke_w=17)
    draw_outlined_centered(img, 430, "MALAH JADI", f_sub, fill=(254, 240, 199, 255), stroke_w=14)

    # Tilted Construction-Hazard Crimson/Amber Ribbon behind "PROYEK ABADI!"
    rib = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rib)
    rx0, ry0, rx1, ry1 = 96, 482, w - 96, 628
    rd.rounded_rectangle(
        [rx0, ry0, rx1, ry1],
        radius=28,
        fill=(153, 27, 27, 244),
        outline=(250, 204, 21, 255),
        width=6,
    )
    rib = rib.rotate(-2.0, resample=Image.Resampling.BICUBIC, center=(w // 2, (ry0 + ry1) // 2))
    img.alpha_composite(rib)

    draw_outlined_centered(
        img,
        556,
        "PROYEK ABADI!",
        f_huge,
        fill=(250, 204, 21, 255),
        stroke_fill=(24, 14, 10, 255),
        stroke_w=18,
    )

    # Bottom hook teaser well below the 3-tier pit foreground
    draw_outlined_centered(
        img,
        1825,
        "BARU SELESAI 5 TAHUN, 3 DETIK TAHAP 2?!",
        f_foot,
        fill=(248, 250, 252, 246),
        stroke_w=9,
        shadow_offset=(0, 5),
    )

    img.convert("RGB").save(VIRAL_PATH, quality=96)
    print(f"Built viral 1080x1920 cover -> {VIRAL_PATH}")


if __name__ == "__main__":
    render_base_threejs()
    build_viral_cover()

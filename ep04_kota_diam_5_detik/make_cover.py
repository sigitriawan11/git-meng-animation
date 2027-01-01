#!/usr/bin/env python3
"""
make_cover.py — Native 1080x1920 (9:16) Cover Art Generator for EP04
("Di Kota Ini: Diam 5 Detik, Langsung Jadi Fasilitas Umum")
Strictly follows README.md rules:
- No "EPISODE 04" numbering on cover (uses series badge "DI KOTA INI...")
- Poppins ExtraBold typography safe for Reels / TikTok / YT Shorts AND IG 4:5 / 3:4 grid crops
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from playwright.sync_api import sync_playwright

EP = Path("/home/antigravity/character-assets-25d/ep04_kota_diam_5_detik")
OUT_DIR = EP / "cover"
OUT_DIR.mkdir(parents=True, exist_ok=True)

CLEAN_PATH = OUT_DIR / "cover_ep04_9x16_clean.png"
VIRAL_PATH = OUT_DIR / "cover_ep04_9x16_viral.png"
FONT_EB = str(EP / "fonts/Poppins-ExtraBold.ttf")
FONT_B = str(EP / "fonts/Poppins-Bold.ttf")


def render_base_threejs():
    url = "http://127.0.0.1:8765/ep04_kota_diam_5_detik/index.html?render=1&w=1080&h=1920"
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
        page.wait_for_function("() => window.__EP04_READY__ === true", timeout=90000)
        page.evaluate("() => { window.resizeRender(1080, 1920); window.renderCoverPose(); }")
        page.wait_for_timeout(180)
        page.locator("#displayCanvas").screenshot(path=str(CLEAN_PATH), type="png")
        browser.close()
    print(f"Rendered clean 1080x1920 cover -> {CLEAN_PATH}")


def draw_outlined_centered(
    base_img: Image.Image,
    y: int,
    text: str,
    font: ImageFont.FreeTypeFont,
    fill,
    stroke_fill=(12, 16, 28, 255),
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
        fill=(0, 0, 0, 210),
        anchor="mm",
        stroke_width=stroke_w,
        stroke_fill=(0, 0, 0, 210),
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

    # Top & bottom cinema scrims keeping middle Raka Streetlight & glowing city bright!
    scrim = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    sd = ImageDraw.Draw(scrim)
    for y in range(0, 720):
        a = int(198 * (1 - y / 720) ** 1.32)
        sd.line([(0, y), (w, y)], fill=(10, 14, 24, a))
    for y in range(h - 340, h):
        a = int(195 * ((y - (h - 340)) / 340) ** 1.35)
        sd.line([(0, y), (w, y)], fill=(10, 14, 24, a))
    img.alpha_composite(scrim)

    f_badge = ImageFont.truetype(FONT_EB, 38)
    f_sub = ImageFont.truetype(FONT_EB, 72)
    f_big = ImageFont.truetype(FONT_EB, 100)
    f_huge = ImageFont.truetype(FONT_EB, 84)
    f_foot = ImageFont.truetype(FONT_B, 34)

    # Top series pill badge (NO episode number per README.md!)
    badge_text = "DI KOTA INI..."
    draw = ImageDraw.Draw(img)
    bbox = draw.textbbox((0, 0), badge_text, font=f_badge)
    bw = (bbox[2] - bbox[0]) + 76
    bh = 68
    bx0 = (w - bw) // 2
    by0 = 195
    draw.rounded_rectangle(
        [bx0, by0, bx0 + bw, by0 + bh],
        radius=34,
        fill=(15, 44, 89, 244),
        outline=(250, 204, 21, 255),
        width=4,
    )
    draw.text((w // 2, by0 + bh // 2 + 1), badge_text, font=f_badge, fill=(254, 249, 195, 255), anchor="mm")

    # Stacked Viral Headline (100% safe inside IG 3:4 & 4:5 grid crops!)
    draw_outlined_centered(img, 332, "DIAM 5 DETIK", f_big, fill=(255, 255, 255, 255), stroke_w=18)
    draw_outlined_centered(img, 432, "LANGSUNG JADI", f_sub, fill=(254, 240, 199, 255), stroke_w=14)

    # Tilted Official Street-Sign Emerald/Gold Ribbon behind "FASILITAS UMUM!"
    rib = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rib)
    rx0, ry0, rx1, ry1 = 76, 488, w - 76, 628
    rd.rounded_rectangle(
        [rx0, ry0, rx1, ry1],
        radius=28,
        fill=(21, 128, 61, 244),
        outline=(250, 204, 21, 255),
        width=6,
    )
    rib = rib.rotate(-2.0, resample=Image.Resampling.BICUBIC, center=(w // 2, (ry0 + ry1) // 2))
    img.alpha_composite(rib)

    draw_outlined_centered(
        img,
        558,
        "FASILITAS UMUM!",
        f_huge,
        fill=(250, 204, 21, 255),
        stroke_fill=(15, 23, 18, 255),
        stroke_w=17,
    )

    # Bottom hook teaser well below the concrete base
    draw_outlined_centered(
        img,
        1824,
        "CUMA NYARI KUNCI MOTOR, LANGSUNG DICOR?!",
        f_foot,
        fill=(248, 250, 252, 248),
        stroke_w=9,
        shadow_offset=(0, 5),
    )

    img.convert("RGB").save(VIRAL_PATH, quality=96)
    print(f"Built viral 1080x1920 cover -> {VIRAL_PATH}")


if __name__ == "__main__":
    render_base_threejs()
    build_viral_cover()

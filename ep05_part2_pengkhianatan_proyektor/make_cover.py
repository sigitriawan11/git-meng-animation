#!/usr/bin/env python3
"""
make_cover.py — Native 1080x1920 (9:16) Cover Art Generator for EP05 Part 2
("Pengkhianatan di Layar Proyektor" — Seri 5 Part)
Strictly follows README.md SOP:
- No "EPISODE" numbering on cover (uses thriller badge "DRAMA PLOT TWIST  •  PART 2")
- Poppins ExtraBold typography safe for Reels/TikTok/YT Shorts AND IG 3:4 / 4:5 grid crops
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from playwright.sync_api import sync_playwright

EP = Path("/home/antigravity/character-assets-25d/ep05_part2_pengkhianatan_proyektor")
ART = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/b0bff213-5f3a-4a87-bc49-6529c8218da0")
OUT_DIR = EP / "cover"
OUT_DIR.mkdir(parents=True, exist_ok=True)

CLEAN_PATH = OUT_DIR / "cover_ep05_p2_9x16_clean.png"
VIRAL_PATH = OUT_DIR / "cover_ep05_p2_9x16_viral.png"
FONT_EB = str(EP / "fonts/Poppins-ExtraBold.ttf")
FONT_B = str(EP / "fonts/Poppins-Bold.ttf")


def render_base_threejs():
    url = "http://127.0.0.1:8765/ep05_part2_pengkhianatan_proyektor/index.html?render=1&w=1080&h=1920"
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=["--use-gl=angle", "--use-angle=swiftshader"],
        )
        ctx = browser.new_context(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        page = ctx.new_page()
        page.goto(url, wait_until="networkidle", timeout=60000)
        page.wait_for_function("() => window.__EP05_P2_READY__ === true", timeout=30000)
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
    stroke_fill=(12, 10, 18, 255),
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
        fill=(0, 0, 0, 220),
        anchor="mm",
        stroke_width=stroke_w,
        stroke_fill=(0, 0, 0, 220),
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

    # Top & bottom noir cinema scrims keeping middle trio & CCTV projector crystal-clear!
    scrim = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    sd = ImageDraw.Draw(scrim)
    for y in range(0, 740):
        a = int(218 * (1 - y / 740) ** 1.25)
        sd.line([(0, y), (w, y)], fill=(10, 8, 18, a))
    for y in range(h - 360, h):
        a = int(224 * ((y - (h - 360)) / 360) ** 1.25)
        sd.line([(0, y), (w, y)], fill=(10, 8, 16, a))
    img.alpha_composite(scrim)

    f_badge = ImageFont.truetype(FONT_EB, 36)
    f_sub = ImageFont.truetype(FONT_EB, 52)
    f_big = ImageFont.truetype(FONT_EB, 88)
    f_huge = ImageFont.truetype(FONT_EB, 82)
    f_foot = ImageFont.truetype(FONT_B, 34)

    # Top thriller badge (NO episode numbering per SOP!)
    badge_text = "DRAMA PLOT TWIST  •  PART 2"
    draw = ImageDraw.Draw(img)
    bbox = draw.textbbox((0, 0), badge_text, font=f_badge)
    bw = (bbox[2] - bbox[0]) + 76
    bh = 66
    bx0 = (w - bw) // 2
    by0 = 218
    draw.rounded_rectangle(
        [bx0, by0, bx0 + bw, by0 + bh],
        radius=33,
        fill=(140, 22, 46, 245),
        outline=(250, 204, 21, 255),
        width=4,
    )
    draw.text((w // 2, by0 + bh // 2 + 1), badge_text, font=f_badge, fill=(254, 249, 195, 255), anchor="mm")

    # Stacked Viral Headline (100% safe inside IG 3:4 & 4:5 grid crops!)
    draw_outlined_centered(img, 350, "CCTV BRANKAS", f_big, fill=(255, 255, 255, 255), stroke_w=18)

    # Tilted Crimson/Gold Ribbon behind "BONGKAR DALANGNYA!"
    rib = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rib)
    rx0, ry0, rx1, ry1 = 56, 422, w - 56, 562
    rd.rounded_rectangle(
        [rx0, ry0, rx1, ry1],
        radius=28,
        fill=(185, 28, 42, 248),
        outline=(250, 204, 21, 255),
        width=6,
    )
    rib = rib.rotate(-2.0, resample=Image.Resampling.BICUBIC, center=(w // 2, (ry0 + ry1) // 2))
    img.alpha_composite(rib)

    draw_outlined_centered(
        img,
        494,
        "TERNYATA ADIKNYA!",
        f_huge,
        fill=(254, 240, 138, 255),
        stroke_fill=(18, 10, 14, 255),
        stroke_w=17,
    )

    draw_outlined_centered(img, 612, "DAN SIAPA BAGAS SEBENARNYA?", f_sub, fill=(248, 250, 252, 250), stroke_w=13)

    # Bottom hook teaser
    draw_outlined_centered(
        img,
        1808,
        "4 TAHUN DIHINA, TERNYATA PENJAGA NYAWANYA!",
        f_foot,
        fill=(253, 224, 71, 252),
        stroke_w=10,
        shadow_offset=(0, 6),
    )

    img.convert("RGB").save(VIRAL_PATH, "PNG", optimize=True)
    Image.open(CLEAN_PATH).save(ART / "cover_ep05_p2_9x16_clean.png")
    Image.open(VIRAL_PATH).save(ART / "cover_ep05_p2_9x16_viral.png")
    print(f"Rendered viral 1080x1920 cover -> {VIRAL_PATH}")


if __name__ == "__main__":
    render_base_threejs()
    build_viral_cover()

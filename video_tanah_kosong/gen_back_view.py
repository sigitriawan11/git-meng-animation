"""Generate clean matching 2.5D back-view layer PNGs for Mas Santuy (v2 Original Stickman)
so when the 2.5D character turns away from the camera to face INTO the empty lot,
we see the true back of his head, goofy Jambul Tsunami hair, teal shirt, and sarung!
"""

from __future__ import annotations
import subprocess
from pathlib import Path
import sys

sys.path.insert(0, "/home/antigravity/character-assets-25d/scripts")
from rig_common import (
    HEAD_H,
    HEAD_RX,
    HEAD_W,
    HEAD_X,
    HEAD_Y,
    INK,
    SARUNG_PATH,
    SKIN,
    SKIN_SHADE,
    STROKE_MAIN,
    build_lower_svg,
    build_torso_svg,
    pattern_tenun_ikat,
    wrap_svg,
)

OUT_DIR = Path("/home/antigravity/character-assets-25d/video_tanah_kosong/assets")
OUT_DIR.mkdir(parents=True, exist_ok=True)


def make_back_head_hair() -> str:
    """Back view of Mas Santuy's head + ears + full back hair coverage + Jambul Tsunami silhouette."""
    nape_fill = "#EFE0CC"
    body = f"""
    <!-- Short neck stem -->
    <rect x="492" y="394" width="40" height="44" rx="14" fill="{SKIN_SHADE}" stroke="{INK}" stroke-width="9"/>
    <!-- Ears seen from behind -->
    <circle cx="386" cy="304" r="20" fill="{nape_fill}" stroke="{INK}" stroke-width="9"/>
    <circle cx="638" cy="304" r="20" fill="{nape_fill}" stroke="{INK}" stroke-width="9"/>
    <!-- Lower nape skin subtly shaded so it never blows out in golden sunlight -->
    <rect x="{HEAD_X}" y="{HEAD_Y}" width="{HEAD_W}" height="{HEAD_H}" rx="{HEAD_RX}" fill="{nape_fill}" stroke="{INK}" stroke-width="{STROKE_MAIN}"/>
    <!-- Full back hair covering cranium down to lower nape + iconic Jambul Tsunami wave crest! -->
    <path d="M 386 356 C 380 276, 384 196, 434 156 C 460 136, 476 136, 488 134 C 520 74, 626 62, 668 122 C 686 150, 662 186, 628 176 C 638 148, 616 128, 590 142 C 626 172, 644 228, 638 356 C 594 378, 430 378, 386 356 Z"
          fill="#261E2B" stroke="{INK}" stroke-width="{STROKE_MAIN}" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Subtle comic sheen & layered back hair volume -->
    <path d="M 524 114 C 572 94, 622 98, 644 126" fill="none" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="7" stroke-linecap="round"/>
    <path d="M 434 232 C 476 212, 550 212, 594 234" fill="none" stroke="#453752" stroke-width="8" stroke-linecap="round"/>
    <path d="M 420 364 L 424 342 M 466 370 L 468 346 M 512 372 L 512 348 M 558 370 L 556 346 M 602 364 L 598 342"
          stroke="{INK}" stroke-width="5.5" stroke-linecap="round"/>
    """
    return wrap_svg(body)


def make_back_shirt() -> str:
    """Back of the teal SANTUY tee (clean back seam + collar band + subtle comic shoulder crease)."""
    return build_torso_svg(
        "clip_back_b01",
        "#0E6E67",
        sleeve_fill="#0C847B",
        interior_svg=(
            f'<path d="M 466 426 Q 512 444, 558 426" fill="none" stroke="#115E59" stroke-width="14" stroke-linecap="round"/>'
            f'<line x1="416" y1="458" x2="608" y2="458" stroke="#115E59" stroke-width="3.5" stroke-dasharray="10 8"/>'
            f'<path d="M 444 574 Q 512 586, 580 574" fill="none" stroke="#094E49" stroke-opacity="0.4" stroke-width="6" stroke-linecap="round"/>'
        ),
    )


def make_back_sarung() -> str:
    """Back of the Tenun Ikat sarung."""
    return build_lower_svg(
        "clip_back_c01",
        SARUNG_PATH,
        "url(#pat_bc01)",
        kind="sarung",
        defs_extra=pattern_tenun_ikat("pat_bc01", "#1E3A5F", "#0F766E", "#D97706", "#FEF08A"),
    )


def make_back_legs() -> str:
    """Stickman legs & heel view of sneakers from behind."""
    body = f"""
    <path d="M 460 660 L 460 916" fill="none" stroke="{INK}" stroke-width="17" stroke-linecap="round"/>
    <path d="M 564 660 L 564 916" fill="none" stroke="{INK}" stroke-width="17" stroke-linecap="round"/>
    <rect x="434" y="910" width="54" height="36" rx="14" fill="#334155" stroke="{INK}" stroke-width="8"/>
    <rect x="434" y="934" width="54" height="14" rx="5" fill="#E2E8F0" stroke="{INK}" stroke-width="6"/>
    <rect x="536" y="910" width="54" height="36" rx="14" fill="#334155" stroke="{INK}" stroke-width="8"/>
    <rect x="536" y="934" width="54" height="14" rx="5" fill="#E2E8F0" stroke="{INK}" stroke-width="6"/>
    """
    return wrap_svg(body)


def main() -> None:
    files = {
        "back_head_hair": make_back_head_hair(),
        "back_shirt": make_back_shirt(),
        "back_sarung": make_back_sarung(),
        "back_legs": make_back_legs(),
    }
    for name, svg in files.items():
        sp = OUT_DIR / f"{name}.svg"
        pp = OUT_DIR / f"{name}.png"
        sp.write_text(svg, encoding="utf-8")
        subprocess.run(["rsvg-convert", "-w", "1024", "-h", "1024", "-o", str(pp), str(sp)], check=True)
    print("Regenerated back-view assets:", list(files.keys()))


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Parallel Deterministic Headless Three.js Video Renderer (Playwright + Chrome WebGL2 + FFmpeg)
Splits frames across N worker browser processes, captures exact timestamps via window.renderAtTime(t),
encodes crisp H.264 MP4 (yuv420p, +faststart), and builds a 6-panel QC storyboard from the final MP4.
"""
import argparse
import concurrent.futures
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
URL = "http://127.0.0.1:8765/video_tanah_kosong/index.html?render=1"


def launch_browser(p):
    chrome_path = "/usr/bin/google-chrome"
    launch_kwargs = {
        "headless": True,
        "args": [
            "--no-sandbox",
            "--disable-dev-shm-usage",
            "--use-gl=angle",
            "--use-angle=swiftshader",
            "--enable-webgl",
            "--enable-unsafe-swiftshader",
            "--ignore-gpu-blocklist",
            "--disable-gpu-sandbox",
        ],
    }
    if os.path.exists(chrome_path):
        launch_kwargs["executable_path"] = chrome_path
    return p.chromium.launch(**launch_kwargs)


def render_worker(worker_id, frame_indices, total_frames, duration, width, height, frames_dir):
    page_errors = []
    console_errors = []
    t0 = time.time()
    with sync_playwright() as p:
        browser = launch_browser(p)
        context = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=1)
        page = context.new_page()
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.on(
            "console",
            lambda msg: console_errors.append(f"[{msg.type}] {msg.text}") if msg.type == "error" else None,
        )
        page.goto(URL, wait_until="networkidle", timeout=90000)
        page.wait_for_function("() => window.__SCENE_READY__ === true", timeout=90000)
        print(f"[W{worker_id}] Scene ready in {time.time() - t0:.1f}s ({len(frame_indices)} frames assigned)", flush=True)

        wt0 = time.time()
        for idx_pos, frame_idx in enumerate(frame_indices):
            ts = (frame_idx / (total_frames - 1)) * duration if total_frames > 1 else 0.0
            page.evaluate("t => window.renderAtTime(t)", ts)
            out_path = frames_dir / f"frame_{frame_idx:04d}.png"
            page.screenshot(path=str(out_path), type="png")
            if (idx_pos + 1) % 15 == 0 or idx_pos == len(frame_indices) - 1:
                el = time.time() - wt0
                rate = (idx_pos + 1) / max(el, 1e-6)
                print(f"[W{worker_id}] {idx_pos + 1:3d}/{len(frame_indices)} done ({rate:.2f} f/s)", flush=True)
        browser.close()

    return {"worker_id": worker_id, "page_errors": page_errors, "console_errors": console_errors}


def run_keyframes(args):
    out_dir = ROOT / "keyframes"
    out_dir.mkdir(parents=True, exist_ok=True)
    times = [float(x) for x in args.times.split(",")]
    page_errors = []
    with sync_playwright() as p:
        browser = launch_browser(p)
        context = browser.new_context(viewport={"width": args.width, "height": args.height}, device_scale_factor=1)
        page = context.new_page()
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        t0 = time.time()
        page.goto(URL, wait_until="networkidle", timeout=90000)
        page.wait_for_function("() => window.__SCENE_READY__ === true", timeout=90000)
        print(f"Scene ready in {time.time() - t0:.2f}s", flush=True)
        for ts in times:
            ft0 = time.time()
            page.evaluate("t => window.renderAtTime(t)", ts)
            out_path = out_dir / f"kf_{ts:.1f}.png"
            page.screenshot(path=str(out_path), type="png")
            print(f"  Saved {out_path.name} ({time.time() - ft0:.2f}s)", flush=True)
        browser.close()
    if page_errors:
        print("PAGE ERRORS:", *page_errors, sep="\n  ", file=sys.stderr)
        sys.exit(1)


def build_storyboard_qc(mp4_path: Path, out_qc: Path):
    """Extract 6 frames from the encoded MP4 and tile them into a 3x2 labeled storyboard contact sheet."""
    from PIL import Image, ImageDraw

    tmp_dir = ROOT / "_qc_tmp"
    if tmp_dir.exists():
        shutil.rmtree(tmp_dir)
    tmp_dir.mkdir(parents=True)

    stamps = [0.0, 2.0, 4.2, 6.2, 7.8, 9.8]
    tiles = []
    for i, ts in enumerate(stamps):
        img_path = tmp_dir / f"t_{i}.png"
        subprocess.run(
            ["ffmpeg", "-y", "-ss", f"{ts:.2f}", "-i", str(mp4_path), "-frames:v", "1", str(img_path)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        im = Image.open(img_path).convert("RGB").resize((640, 360), Image.Resampling.LANCZOS)
        draw = ImageDraw.Draw(im)
        label = f"t = {ts:.1f}s"
        draw.rectangle([10, 10, 118, 40], fill=(15, 20, 28))
        draw.text((22, 17), label, fill=(255, 240, 200))
        tiles.append(im)

    sheet = Image.new("RGB", (640 * 3 + 24, 360 * 2 + 24), (16, 19, 25))
    for idx, tile in enumerate(tiles):
        r, c = divmod(idx, 3)
        sheet.paste(tile, (8 + c * (640 + 4), 8 + r * (360 + 8)))
    sheet.save(out_qc)
    shutil.rmtree(tmp_dir)
    print(f"Saved storyboard QC sheet -> {out_qc}", flush=True)


def run_full_render(args):
    total_frames = int(round(args.duration * args.fps))
    frames_dir = ROOT / "_frames_tmp"
    if not args.resume and frames_dir.exists():
        shutil.rmtree(frames_dir)
    frames_dir.mkdir(parents=True, exist_ok=True)

    missing_indices = []
    for i in range(total_frames):
        fp = frames_dir / f"frame_{i:04d}.png"
        if args.resume and fp.exists() and fp.stat().st_size > 10000:
            continue
        missing_indices.append(i)

    t_start = time.time()
    if missing_indices:
        workers = max(1, min(args.workers, len(missing_indices)))
        chunks = [[] for _ in range(workers)]
        for pos, frame_idx in enumerate(missing_indices):
            chunks[pos % workers].append(frame_idx)

        print(
            f"Rendering {len(missing_indices)}/{total_frames} frames ({args.duration:.1f}s @ {args.fps}fps, "
            f"{args.width}x{args.height}) across {workers} parallel workers...",
            flush=True,
        )
        errors = []
        with concurrent.futures.ProcessPoolExecutor(max_workers=workers) as ex:
            futs = [
                ex.submit(render_worker, wid, chunks[wid], total_frames, args.duration, args.width, args.height, frames_dir)
                for wid in range(workers)
            ]
            for fut in concurrent.futures.as_completed(futs):
                res = fut.result()
                if res["page_errors"] or res["console_errors"]:
                    errors.append(res)

        if errors:
            print("RENDER WORKER ERRORS:", errors, file=sys.stderr)
            sys.exit(1)

        print(f"Remaining {len(missing_indices)} PNG frames rendered in {time.time() - t_start:.1f}s!", flush=True)
    else:
        print(f"All {total_frames} frames already present!", flush=True)

    out_mp4 = ROOT / args.output
    ffmpeg_cmd = [
        "ffmpeg",
        "-y",
        "-framerate", str(args.fps),
        "-i", str(frames_dir / "frame_%04d.png"),
        "-c:v", "libx264",
        "-crf", str(args.crf),
        "-preset", "medium",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        str(out_mp4),
    ]
    subprocess.run(ffmpeg_cmd, check=True)
    shutil.rmtree(frames_dir)
    print(f"Encoded final MP4 -> {out_mp4} (total {time.time() - t_start:.1f}s)", flush=True)

    build_storyboard_qc(out_mp4, ROOT / "video_storyboard_qc.png")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--keyframes-only", action="store_true")
    parser.add_argument("--resume", action="store_true")
    parser.add_argument("--times", type=str, default="0.0,2.0,4.2,6.2,7.8,9.8")
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--width", type=int, default=1280)
    parser.add_argument("--height", type=int, default=720)
    parser.add_argument("--fps", type=int, default=24)
    parser.add_argument("--duration", type=float, default=10.0)
    parser.add_argument("--crf", type=int, default=17)
    parser.add_argument("--output", type=str, default="video_tanah_kosong_10s.mp4")
    args = parser.parse_args()

    if args.keyframes_only:
        run_keyframes(args)
    else:
        run_full_render(args)


if __name__ == "__main__":
    main()

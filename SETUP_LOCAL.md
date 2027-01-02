# Panduan Setup & Render Video Three.js di Browser Laptop Lokal (GPU Real-Time)

## Apa Maksud "Render Langsung di Browser Laptop Lokal"?

Adegan 3D Three.js sebenarnya adalah halaman web (`index.html` + `scene.js`) yang menggambar 3D ke kanvas (`<canvas>`) secara **real-time** menggunakan **GPU laptop kamu** lewat Chrome/Edge.

Saat kamu klik tombol **Export Video** di pojok kanan bawah player:
1. Browser langsung mengunci resolusi kanvas ke **1280×720 (HD)** atau **1920×1080 (Full HD)** rasio 16:9.
2. GPU laptopmu memutar animasi 3D dari `0.0s` sampai `10.0s` secara mulus (`30 FPS` / `60 FPS`).
3. Fitur bawaan browser (`canvas.captureStream` + `MediaRecorder`) langsung merekam kanvas dan **otomatis mengunduh file `.mp4`** (di Chrome/Edge terbaru) atau `.webm` ke folder **Downloads** laptopmu dalam **~10 detik saja**—tanpa perlu install Blender, FFmpeg, atau Playwright!

---

## Step-by-Step Setup di Laptop Windows (Sekali Jalan, ~1 Menit)

### 1. Download & Ekstrak Paket Portabel
1. Download file **`stickman_3d_local_pack.zip`** dari folder Google Drive (`videos/`).
2. Klik kanan file ZIP → **Extract All...** (misal ke `C:\Projects\stickman_3d_local_pack\`).
   > Semua library Three.js r188 dan seluruh 120 aset karakter 2.5D sudah ada di dalam paket—**tidak perlu `npm install` dan tidak butuh internet**.

### 2. Pastikan Ada Node.js atau Python (Pilih Salah Satu)
Browser memblokir modul JS jika `index.html` dibuka langsung via `file://`, jadi kita perlu server lokal ringan.
- Cek di **Windows Terminal** (`node -v` atau `python --version`).
- Jika salah satu sudah ada, langsung lanjut ke **Langkah 3**.
- Jika keduanya belum ada, install salah satu (gratis, 1 menit):
  - **Node.js LTS**: https://nodejs.org/
  - atau **Python 3**: https://www.python.org/downloads/ (centang *Add Python to PATH*).
  - *(Alternatif tanpa Node/Python: buka folder di **VS Code** → install ekstensi **Live Server** → buka `video_tanah_kosong/index.html` → klik **Go Live**).*

### 3. Jalankan Server Lokal (1 Klik!)
1. Buka folder hasil ekstrak.
2. **Double-click `START_WINDOWS.bat`**.
3. Jendela terminal hitam akan muncul dan Chrome/Edge otomatis terbuka ke server lokal (`http://localhost:8765`):
   - **Episode 05 — Pengkhianatan di Layar Proyektor (Part 2 dari 5, Cel-Shaded Drama, 9:16)**: `http://localhost:8765/ep05_part2_pengkhianatan_proyektor/`
   - **Episode 05 — Sopir yang Dicap Maling Receh (Part 1 dari 5, Cel-Shaded Drama, 9:16)**: `http://localhost:8765/ep05_sopir_maling_receh/`
   - **Episode 04 — Kota Diam 5 Detik (Blocky 3D, 9:16)**: `http://localhost:8765/ep04_kota_diam_5_detik/`
   - **Studio Karakter Blocky 3D (+ Export `.glb`)**: `http://localhost:8765/preview_blocky/`
   - **Studio Karakter 2.5D**: `http://localhost:8765/preview/`
   - **Episode 03 — Proyek Jalan Abadi (9:16)**: `http://localhost:8765/ep03_proyek_jalan_abadi/`
   - **Episode 02 — Es Teh Konglomerat (9:16)**: `http://localhost:8765/ep02_es_teh_konglomerat/`
   - **Video Player 16:9**: `http://localhost:8765/video_tanah_kosong/`

### 4. Export Video dengan GPU Laptop (~10 Detik Jadi!)
1. Di bilah kontrol bawah halaman `video_tanah_kosong/`:
   - Pilih resolusi: **`720p HD`** atau **`1080p Full HD`**.
   - Pilih frame rate: **`30 FPS`** atau **`60 FPS`**.
2. Klik tombol hijau **`Export Video`**.
3. Biarkan tab tetap terlihat selama **10 detik** hingga tulisan berubah menjadi `Selesai! Terunduh: video_tanah_kosong_10s_...mp4`.
4. Cek folder **Downloads** di Windows kamu — video langsung siap diputar atau diunggah!

---

## Tips Agar Render Mulus Maksimal di Laptop
- **Aktifkan Hardware Acceleration di Chrome**: Buka `chrome://settings/system` → pastikan **"Use graphics acceleration when available"** aktif (**ON**).
- **Jangan pindah tab / minimize Chrome** selama 10 detik proses rekaman agar browser tidak memperlambat `requestAnimationFrame`.
- **Ingin edit adegan / ganti pakaian karakter?** Edit file `video_tanah_kosong/scene.js` di VS Code (ganti nama PNG rambut/baju/celana/aksesoris dari folder `assets/`), tekan **Refresh (F5)** di Chrome, lalu klik **Export Video** lagi!

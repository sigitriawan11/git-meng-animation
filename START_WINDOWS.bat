@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ============================================================
echo   2.5D Stickman + Three.js Local GPU Studio ^& Video Exporter
echo ============================================================
echo.

where node >nul 2>nul
if %errorlevel%==0 (
  echo [OK] Node.js terdeteksi. Menjalankan server lokal di port 8765...
  start "" "http://localhost:8765/video_tanah_kosong/"
  node local_server.js
  goto :end
)

where python >nul 2>nul
if %errorlevel%==0 (
  echo [OK] Python terdeteksi. Menjalankan server lokal di port 8765...
  start "" "http://localhost:8765/video_tanah_kosong/"
  python -m http.server 8765 --bind 127.0.0.1
  goto :end
)

where py >nul 2>nul
if %errorlevel%==0 (
  echo [OK] Python Launcher (py) terdeteksi. Menjalankan server lokal di port 8765...
  start "" "http://localhost:8765/video_tanah_kosong/"
  py -m http.server 8765 --bind 127.0.0.1
  goto :end
)

echo [!] Node.js maupun Python belum terpasang di PATH Windows kamu.
echo     Install salah satu (gratis):
echo       - Node.js LTS : https://nodejs.org/
echo       - Python 3    : https://www.python.org/downloads/
echo     Atau buka folder ini di VS Code lalu klik "Go Live" (ekstensi Live Server).
echo.
pause

:end

# Panduan Produksi Video Animasi Hybrid: 3D Realistis + Karakter 2.5D Stickman Orisinal

Dokumen ini menjadi panduan standar (*single source of truth*) untuk seluruh produksi aset, penulisan prompt 3D/environment, dan integrasi karakter 2.5D Stickman di proyek ini.

---

## 1. Standar Style 3D & Rendering (Wajib Disesuaikan dengan Konteks Adegan)

Semua objek, latar (*environment*), dan properti 3D dalam video harus mengikuti standar kualitas visual di bawah ini.

> **Aturan Penting:** **Jangan menumpuk semua keyword sekaligus dalam satu prompt/render.** Pilih hanya style, render engine, dan efek fisik yang **benar-benar relevan** dengan isi adegan agar visual tetap konsisten, fokus, dan tidak saling bertabrakan.

### Daftar 12 Style & Teknik 3D Standar

#### 1. Photorealistic / Hyperrealistic 3D
- **Maksudnya:** Gaya 3D dengan detail ekstrem hingga nyaris mustahil dibedakan dari hasil jepretan kamera asli.
- **Kapan dipakai:** Sebagai keyword dasar hampir di semua prompt kalau tujuan utamamu memang tampilan yang super nyata (baik benda mati maupun makhluk hidup).

#### 2. CGI (Computer-Generated Imagery) / VFX
- **Maksudnya:** Kualitas visual 3D sekelas efek khusus film live-action Hollywood.
- **Kapan dipakai:** Saat bikin makhluk hidup nyata maupun imajiner (hewan, monster, naga), efek ledakan/asap, atau adegan dramatis yang ingin terlihat seperti cuplikan film layar lebar.

#### 3. Ray Tracing / Path Tracing
- **Maksudnya:** Teknik simulasi cahaya yang menghitung arah pantulan, bayangan, dan pembiasan sesuai hukum fisika dunia nyata.
- **Kapan dipakai:** Saat adeganmu punya banyak permukaan memantul (logam, jalanan basah, cermin, bodi mobil) atau butuh bayangan yang super akurat.

#### 4. Photogrammetry / Quixel Megascans
- **Maksudnya:** Aset dan tekstur 3D yang dibuat dari hasil 3D scan objek asli di dunia nyata.
- **Kapan dipakai:** Saat fokus ke benda mati atau elemen alam bertekstur kasar dan organik—seperti batu, tanah, batang kayu, lumut, aspal, atau tembok tua.

#### 5. Unreal Engine 5 (UE5) / Nanite & Lumen
- **Maksudnya:** Game engine modern yang terkenal dengan detail poligon sangat padat (Nanite) dan pencahayaan realistis otomatis (Lumen).
- **Kapan dipakai:** Saat bikin pemandangan luas (*environment*), hutan, kota, atau karakter manusia realistis ala game next-gen.

#### 6. V-Ray / Corona Render (ArchViz)
- **Maksudnya:** Render engine standar industri arsitektur dan fotografi komersial yang hasilnya bersih, rapi, dan pencahayaannya akurat.
- **Kapan dipakai:** Khusus untuk benda mati seperti desain interior ruangan, eksterior bangunan, furnitur, produk komersial, atau makanan.

#### 7. Octane Render / Redshift
- **Maksudnya:** Render engine yang terkenal menghasilkan visual tajam, kontras kuat, pencahayaan dramatis, dan material yang terlihat mewah.
- **Kapan dipakai:** Saat bikin visual iklan produk *high-end*, gaya futuristik/sci-fi, atau objek dengan pencahayaan studio dan neon yang mencolok.

#### 8. Arnold Render / Blender Cycles
- **Maksudnya:** Render engine yang fokus pada pencahayaan dan material natural/lembut (tidak terlalu mengilap atau "lebay").
- **Kapan dipakai:** Saat bikin potret karakter/manusia realistis, hewan berbulu, atau adegan dengan pencahayaan alami yang tenang.

#### 9. Subsurface Scattering (SSS)
- **Maksudnya:** Efek cahaya yang sedikit menembus ke dalam permukaan lalu menyebar sebelum keluar lagi (contohnya warna kemerahan saat telinga atau jari disenter).
- **Kapan dipakai:** Wajib untuk makhluk hidup (kulit manusia, telinga, hewan) dan benda semi-tembus cahaya (daun, kelopak bunga, buah, lilin, susu, batu giok) biar gak kelihatan keras kayak plastik.

#### 10. Surface Imperfections
- **Maksudnya:** Detail ketidaksempurnaan alami pada permukaan seperti debu halus, goresan tipis (*micro-scratches*), noda sidik jari, kerutan, atau pori-pori kulit.
- **Kapan dipakai:** Sangat penting untuk gambar *close-up* benda mati maupun kulit agar hasil 3D gak terlihat terlalu licin/mulus buatan komputer.

#### 11. Global Illumination (GI)
- **Maksudnya:** Pantulan cahaya tidak langsung antar objek di sekitarnya (misalnya sinar matahari memantul dari lantai kayu cokelat, membuat tembok putih di sebelahnya agak hangat kecokelatan).
- **Kapan dipakai:** Saat bikin adegan ruangan (*indoor*) atau pencahayaan siang hari agar warna suasana menyatu natural dan bayangannya tidak hitam kaku.

#### 12. Caustics
- **Maksudnya:** Pola cahaya bias terang yang muncul ketika sinar menembus benda bening atau air (seperti pola cahaya bergelombang di dasar kolam renang atau di meja bawah gelas air).
- **Kapan dipakai:** Saat objekmu melibatkan air, kaca bening, botol parfum, es batu, kristal, atau perhiasan/berlian.

---

## 2. Matriks Pemilihan Cepat (Kapan Pakai Kombinasi Apa)

Gunakan tabel ini untuk memilih kombinasi keyword 3D secara tepat sesuai kebutuhan naskah setiap adegan:

| Jenis Adegan / Objek 3D | Base Style | Render Engine / Pipeline | Efek Fisik Wajib | Hindari / Tidak Perlu |
| :--- | :--- | :--- | :--- | :--- |
| **Interior Rumah / Warung / Kantor (Siang Hari)** | `Photorealistic / Hyperrealistic 3D` | `V-Ray / Corona Render (ArchViz)` | `Global Illumination (GI)`, `Surface Imperfections` | `CGI / VFX` (kecuali ada ledakan/aksi), `Octane neon` |
| **Outdoor Luas (Jalan Kampung, Kota, Hutan, Taman)** | `Photorealistic / Hyperrealistic 3D` | `Unreal Engine 5 (UE5) / Nanite & Lumen`, `Photogrammetry / Quixel Megascans` | `Global Illumination (GI)`, `Subsurface Scattering (SSS)` (untuk daun/tanaman) | `V-Ray ArchViz` studio bersih |
| **Jalanan Basah / Hujan / Kendaraan / Logam / Cermin** | `Photorealistic / Hyperrealistic 3D` | `Unreal Engine 5 (UE5)` atau `Octane Render / Redshift` | `Ray Tracing / Path Tracing`, `Surface Imperfections` | — |
| **Close-up Makanan, Minuman, Es Teh, Botol Kaca, Air** | `Photorealistic / Hyperrealistic 3D` | `V-Ray / Corona Render` atau `Octane Render` | `Caustics`, `Subsurface Scattering (SSS)` (buah/susu/makanan), `Surface Imperfections` | `UE5` landscape |
| **Makhluk Hidup, Hewan, Monster, Efek Ledakan/Asap** | `Photorealistic / Hyperrealistic 3D`, `CGI (Computer-Generated Imagery) / VFX` | `Arnold Render / Blender Cycles` (natural) atau `UE5` | `Subsurface Scattering (SSS)`, `Surface Imperfections` | `V-Ray ArchViz` |
| **Adegan Malam / Neon / Sci-Fi / Produk Mewah** | `Photorealistic / Hyperrealistic 3D` | `Octane Render / Redshift` | `Ray Tracing / Path Tracing`, `Caustics` (jika ada kaca/kristal), `Surface Imperfections` | `Arnold` pencahayaan datar |
| **Benda Alam Kasar (Batu, Tanah, Kayu, Aspal, Tembok Tua)** | `Photorealistic / Hyperrealistic 3D` | `Photogrammetry / Quixel Megascans`, `Arnold Render / Blender Cycles` | `Surface Imperfections`, `Global Illumination (GI)` | Material mengilap buatan |

### Aturan Memilih Render Engine (Pilih 1 Utama per Adegan)
- **Ruangan / Bangunan / Furnitur / Makanan:** `V-Ray / Corona Render (ArchViz)`
- **Environment Luas / Dunia Terbuka:** `Unreal Engine 5 (UE5) / Nanite & Lumen`
- **Dramatis / Neon / Produk High-End / Sci-Fi:** `Octane Render / Redshift`
- **Natural / Lembut / Hewan / Organik:** `Arnold Render / Blender Cycles`

---

## 3. Prinsip Integrasi Hybrid (Karakter 2.5D Stickman di Dunia 3D Realistis)

- **Kontras yang Disengaja:** Lingkungan & objek 3D menggunakan standar realisme tinggi di atas, sementara karakter menggunakan **2.5D Original Comedy Stickman** (kepala *squircle-pill* krem hangat + telinga kecil, hidung lengkung komik ikonik, badan trapesium *paper-cut*, tangan/kaki *stickman*, rambut cowok/unisex konyol & rambut/kerudung cewek rapih).
- **Menyatukan Pencahayaan:** Karakter 2.5D tetap memproyeksikan **bayangan siluet 3D akurat** (*shadow casting*) ke permukaan tanah/lantai 3D dan menyesuaikan arah cahaya *Global Illumination* / matahari dari scene 3D agar tidak terlihat seperti tempelan datar.
- **Modular Randomizer (2.5D):** Seluruh 120 aset karakter (30 rambut, 30 baju, 30 celana, 30 aksesoris) + 8 ekspresi wajah tersusun pada kanvas **1024×1024 px** (SVG & PNG transparan) dan siap dipanggil acak sesuai naskah lewat `manifest.json` dan rig Three.js r188 (`threejs/Character25D.js`).
- **Sistem Karakter Blocky 3D Volumetrik (`threejs/CharacterBlocky3D.js`):** Alternatif karakter 3D penuh bergaya **Chibi Blocky Beveled** (*vinyl-toy* ber-bevel halus, tinggi ~1,85 m sehingga *drop-in* langsung ke dunia EP01–EP03). Dilengkapi sendi hierarkis penuh (pelvis, torso, leher/kepala, bahu, siku, pinggul, lutut, kaki), **8 ekspresi komedi + kedip mata otomatis**, katalog PBR modular (8 rambut 3D, 10 baju khas Indonesia, 8 bawahan termasuk sarung 3D berlipat & rok lipit, 4 sepatu, topi/helm, kacamata, aksesoris multi-slot, 6 prop tangan 3D), **10 animasi 3D prosedural**, 6 preset siap pakai, **Studio Preview 360°** di `/preview_blocky/`, serta tombol **Export `.glb`** (binary glTF siap buka di Blender/Unity/Godot).
- **Sistem Karakter Cel-Shaded Drama Non-Blocky (`threejs/CharacterCelDrama3D.js`):** Karakter 3D mulus bergaya *cel-shaded anime/webtoon drama* (*Vibe Video 2*) tanpa bentuk kotak blocky. Menggabungkan pahatan kepala oval-anime halus, outline tinta tipis (*normal-extruded inverted hull*), shading 3-tone cel, kanvas ekspresi drama 1024px (*lip-sync* aktif, kedip mata, sorot mata tajam, *dread shadow* & keringat dingin panik), rambut melengkung berlapis, busana tailored 1024px (tuksedo, seragam sopir, gaun malam), serta tangan berjari untuk interaksi properti drama.

---

## 4. Standar Cameraman & Metode Pengaturan POV Kamera 3D

Berikut adalah daftar lengkap metode pengaturan dan *editing* POV kamera dalam animasi 3D, lengkap dengan penjelasan dan kapan waktu terbaik untuk memakainya:

1. **Manual Keyframing (Free Camera)**
   - **Apa itu:** Menggerakkan posisi dan rotasi kamera secara manual di *timeline* dari satu *frame* ke *frame* lain.
   - **Kapan harus pakai:** Saat gerakan kamera sederhana (seperti geser perlahan ke samping atau *zoom-in* pelan) dan tidak butuh jalur yang rumit.

2. **Parenting / Bone Attachment**
   - **Apa itu:** Menempelkan kamera secara langsung ke objek atau tulang (*bone*) karakter agar bergerak mengikuti objek tersebut secara otomatis.
   - **Kapan harus pakai:** Saat ingin membuat **First-Person POV** (sudut pandang mata karakter), atau memasang kamera di kendaraan (kap mobil, helm pembalap, sayap pesawat).

3. **Target / Aim Constraint (Look-At)**
   - **Apa itu:** Mengunci arah lensa kamera agar selalu menghadap ke satu titik target (objek atau *Empty/Null*), meskipun kameranya bergerak bebas.
   - **Kapan harus pakai:** Saat adegan karakter berlari, bertarung, atau ketika kamera harus berputar mengelilingi objek (*orbit shot*) tanpa kehilangan fokus dari subjek utama.

4. **Follow Path / Spline Animation**
   - **Apa itu:** Memasang kamera di atas sebuah garis kurva (*path/spline*) agar kamera meluncur mengikuti bentuk jalur tersebut.
   - **Kapan harus pakai:** Saat membuat gerakan **FPV Drone**, tur ruangan/arsitektur, atau adegan kejar-kejaran berkecepatan tinggi yang butuh belokan mulus dan presisi.

5. **Camera Rigging (Dolly, Crane, Gimbal Rig)**
   - **Apa itu:** Menggunakan kerangka kontrol virtual yang meniru alat kamera film asli (rel dorong, *crane*, atau *gimbal*).
   - **Kapan harus pakai:** Saat mengerjakan animasi sinematik yang membutuhkan pergerakan kamera profesional, halus, dan mudah direvisi per bagian (misal: hanya ingin mengubah ketinggian tanpa merusak jaraknya).

6. **Procedural Noise / Camera Shake**
   - **Apa itu:** Menambahkan getaran acak berbasis rumus/modifier pada posisi atau rotasi kamera di *Graph Editor*.
   - **Kapan harus pakai:** Saat ingin memberi kesan kamera genggam (*handheld*), efek ledakan, gempa bumi, atau guncangan napas saat karakter kelelahan/panik.

7. **Virtual Camera (VCam / Motion Capture)**
   - **Apa itu:** Merekam gerakan kamera di dunia 3D secara *real-time* menggunakan HP, tablet, atau sensor *motion capture* fisik.
   - **Kapan harus pakai:** Saat menginginkan gerakan POV manusia yang sangat organik dan natural (sulit ditiru dengan *keyframe* manual), seperti adegan bergaya dokumenter atau *found footage*.

8. **Single Camera (Stepped / Constant Keyframe)**
   - **Apa itu:** Menggunakan 1 kamera saja untuk seluruh adegan, lalu memindahkan posisinya secara instan dalam 1 *frame* (mengubah tipe *keyframe* menjadi *Stepped/Constant*) untuk efek potong gambar (*cut*).
   - **Kapan harus pakai:** Saat proyek berskala kecil/sederhana dan ingin menjaga *file scene* tetap ringan tanpa menumpuk banyak objek kamera.

9. **Multi-Camera Switcher (Di dalam Software 3D)**
   - **Apa itu:** Memasang banyak kamera di dalam *scene* (untuk sudut pandang berbeda), lalu mengatur pergantian kamera aktif langsung di *timeline* 3D (misal: *Bind to Markers* di Blender atau *Camera Cut Track* di Unreal).
   - **Kapan harus pakai:** Saat membuat animasi panjang dengan banyak pergantian sudut pandang dan ingin langsung melihat hasil *editing* (tempo/ritme adegan) sebelum melakukan *rendering*.

10. **Render Terpisah + Editing di Video Editor (NLE)**
    - **Apa itu:** Merender setiap sudut POV kamera menjadi file video/gambar terpisah, lalu memotong dan menyambungnya di software editing seperti Premiere Pro atau DaVinci Resolve.
    - **Kapan harus pakai:** Saat mengerjakan produksi serius/profesional yang membutuhkan kontrol penuh terhadap *pacing* (tempo), transisi, *color grading*, dan sinkronisasi suara/musik di tahap akhir.

---

## 5. SOP & Checklist Wajib Setelah Selesai Membuat Script / Scene Video

### A. Aturan Penulisan Naskah & Tampilan Video (`9:16` Reels / TikTok / YouTube Shorts)
- **`Dialog / Nama :`** → Naskah dialog karakter. **Wajib menampilkan badge nama pembicara berwarna gelap/tidak terang** di atas teks dialog.
- **`Monolog :`** → Naskah narasi/monolog (**tanpa badge nama** di atas teks).
- **`POV Kamera :`** → Arahan pengambilan sudut & pergerakan kamera (pilih metode yang paling pas dari Bagian 4 di atas).
- **`Design :`** → Arahan objek, properti, suasana, serta alur aksi yang harus muncul di adegan.
- **Standar Subtitle:** Font **Poppins ExtraBold**, diletakkan di bagian bawah agak ke tengah (*safe-zone* ~71–72% tinggi frame 9:16 agar tidak tertutup UI Reels/TikTok/Shorts).

### B. Checklist Wajib Upload ke Google Drive Setelah Script Selesai
Setiap kali pembuatan script & scene Three.js selesai dan lolos pengecekan visual (*keyframe QC*), **WAJIB langsung membuat dan mengunggah seluruh file deliverable berikut ke folder episode di Google Drive (`scene_dan_output/`):**

- [ ] **Paket Drop-in Scene (`*_dropin.zip`)** — berisi `index.html`, `scene.js`, `worlds.js`, `characters.js`, `subtitles.js`, `audio/master_audio.mp3`, `fonts/Poppins-*.ttf`, aset karakter baru, serta tombol **Export Video + Audio** (GPU browser).
- [ ] **File Subtitle Terpisah (`*.srt`)** — sinkron dengan audio master.
- [ ] **Cover `.png` (`1080×1920` 9:16)** — dibuat langsung dari scene/karakter asli video dalam 2 versi:
  - Versi siap upload dengan judul **Poppins ExtraBold** *(tanpa tulisan "Episode 1/2/..." kecuali diminta eksplisit)*, aman untuk potongan grid IG (`3:4`/`4:5`).
  - Versi polos (*clean*) tanpa teks.
- [ ] **`metadata.txt`** — siap copy-paste berisi:
  - Pilihan judul (*hook*)
  - Caption **Instagram Reels** (baris 1 utuh <125 karakter, 1 CTA komentar, kata kunci pencarian natural, **maks. 5 hashtag spesifik** tanpa tag generik seperti `#fyp`/`#viral`)
  - Caption **TikTok**
  - Judul, deskripsi, & tags **YouTube Shorts**
  - *Pinned first comment* & *Alt text* cover


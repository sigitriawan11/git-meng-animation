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
- **Modular Randomizer:** Seluruh 120 aset karakter (30 rambut, 30 baju, 30 celana, 30 aksesoris) + 8 ekspresi wajah tersusun pada kanvas **1024×1024 px** (SVG & PNG transparan) dan siap dipanggil acak sesuai naskah lewat `manifest.json` dan rig Three.js r188 (`threejs/Character25D.js`).

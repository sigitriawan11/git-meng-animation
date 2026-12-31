# EP03 — Storyboard & Checklist Rekaman WAV (AI Studio)

**Judul Konsep:** Nambal 1 Retakan Aspal → Proyek Jalan Abadi  
**Format:** 9:16 Vertical (Reels / TikTok / YouTube Shorts)  
**Target Durasi:** ~58–62 detik (Full Monolog — ABT Berantai)  
**Subtitle:** `Poppins ExtraBold`, posisi bawah agak ke tengah (~71.5%), **tanpa badge nama** (full monolog).

---

## 1. Naskah Bersih Siap Paste ke AI Studio (1 Voice — Monolog)

Salin seluruh teks di bawah ini ke Google AI Studio (tanpa label `"Monolog :"`):

> Begini jadinya kalau ada retakan aspal cuma 30 senti di depan rumah Dadang.
>
> Awalnya cuma retakan kecil, tapi besoknya datang tim proyek langsung pasang pagar seng dan ngebor aspal.
>
> Seminggu kemudian, jalan selesai dicor mulus sampai mengilap!
>
> Tapi besok paginya, tim lain datang bongkar lagi buat pasang pipa air!
>
> Baru aja ditutup rapi, eh minggu depannya digali lagi buat narik kabel bawah tanah!
>
> Gara-gara gak pernah janjian, tiap dibongkar galiannya makin dalam, alat beratnya makin raksasa, sampai retakan 30 senti berubah jadi kawah proyek bertingkat lengkap sama crane raksasa di depan rumah Dadang!
>
> Akhirnya, setelah 5 tahun, jalan selesai total dan diresmikan meriah pakai gunting pita.
>
> Dadang terharu akhirnya bisa lewat dengan tenang.
>
> Tapi pas mobil pertama melintas... aspalnya langsung retak lagi di titik yang persis sama!
>
> Dan dalam 3 detik, pagar proyek tahap dua langsung berdiri lagi!

---

## 2. Arahan Intonasi & Tempo Voice Over

- **Gaya bicara:** Santai, cepat-berirama ala pencerita *storytelling* komedi Indonesia, tidak datar.
- **Jeda mikro (±0.3–0.5 detik)** di tiap transisi *"Tapi..."*, *"Baru aja..."*, *"Akhirnya..."*, dan sebelum *"aspalnya langsung retak lagi..."* agar transisi kamera 3D dan *punchline* nendang.
- **Simpan file hasil generate (`.wav`) ke subfolder `audio_wav/`** di dalam folder Drive ini (nama file bebas, misalnya `narasi_ep03.wav`).

---

## 3. Ringkasan Beat & Checklist Properti 3D (`README.md`)

1. **Beat 1 (`0–5s`) — Retakan 30 cm:** Crane spline turun ke retakan PBR 30 cm di depan gerbang rumah Dadang; jalan 360° padat bangunan & pohon SSS.
2. **Beat 2 (`5–11s`) — Bongkar Tahap 1:** Build 1-per-1 cone + pagar seng bergelombang + papan proyek + 2 pekerja rompi oranye ngebor jackhammer + serpihan kerikil + *camera shake*.
3. **Beat 3 (`11–16s`) — Cor Mulus Mengilap:** Truk Molen 3D sculpted (drum berputar + talang cor) melintas, hamparan aspal baru reflektif (*Ray Tracing*), Dadang lega.
4. **Beat 4 (`16–22s`) — Bongkar Pipa Air:** Hard cut! Aspal baru dibongkar, Excavator kuning 3D sculpted (lengan hidrolik + bucket) menggali parit solid, pipa air biru + flange turun 1-per-1.
5. **Beat 5 (`22–28s`) — Bongkar Kabel Bawah Tanah:** Parit melebar, drum kabel kayu raksasa berputar, 3 jalur pipa kabel oranye/kuning/biru memanjang progresif (`setDrawRange`).
6. **Beat 6 (`28–39s`) — Kawah Proyek Bertingkat + Tower Crane:** Kawah 3 tingkat berdinding *steel sheet-piling* & *I-beam shoring* solid, jembatan darurat depan rumah Dadang, Tower Crane raksasa tumbuh bertingkat & memutar balok beton (*golden hour*).
7. **Beat 7 (`39–49s`) — Peresmian 5 Tahun:** Jalanan 2 jalur mulus sempurna, gapura peresmian, pejabat menggunting pita merah hingga terbelah dua + konfeti 3D, Dadang terharu.
8. **Beat 8 (`49–60s`) — Twist Klimaks:** Sedan 3D mengilap melintas → ban belakang memicu retakan 30 cm yang sama (*KRAK!* + impact shake) → dalam 3 detik cone, pagar seng, dan papan `"PROYEK JALAN • TAHAP 2 (5 TAHUN LAGI)"` langsung slam berdiri lagi!

---

## 4. Checklist Upload

- [ ] Upload file audio `.wav` dari AI Studio ke subfolder **`audio_wav/`**
- [ ] Kabari di chat (`"udh ada wav nya"`) → langsung kita mastering audio, buat `subtitles.js` presisi, bangun scene Three.js photorealistic v3, verifikasi Playwright, push tanpa `.zip` ke GitHub `sigitriawan11/git-meng-animation`, serta upload drop-in ZIP, `.srt`, `cover` 9:16, dan `metadata.txt` ke **`scene_dan_output/`**.

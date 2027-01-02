/**
 * subtitles.js — Video-2 Style Karaoke Word-Highlight Subtitles, Top Impact Stamps & Dashcam HUD (EP05)
 * - Font: Poppins ExtraBold (800) in lower-middle safe zone (~72.5% height)
 * - Active spoken word highlighted in Video-2 coral-red (#FF5A5F) / warm gold (#FDE047)
 * - Dark speaker badge rendered ONLY on Dialog / Nama cues per README.md SOP (no badge on Monolog)
 * - Top Impact Stamps at ~12.5% height (200 TAMU, BUKAN BAGAS, 4 TAHUN LALU, 10 MENIT SEBELUM PESTA, BUKAN PENCURI)
 */

export const DURATION = 161.99;

export const IMPACT_STAMPS = [
  { start: 6.70,   end: 13.15,  text: "200 TAMU",               color: "#FFFFFF" },
  { start: 29.70,  end: 34.45,  text: "BUKAN BAGAS",            color: "#FF5A5F" },
  { start: 35.30,  end: 39.20,  text: "4 TAHUN LALU",           color: "#FDE047" },
  { start: 77.10,  end: 82.10,  text: "10 MENIT SEBELUM PESTA", color: "#FDE047" },
  { start: 101.40, end: 111.10, text: "BUKAN PENCURI",          color: "#FF5A5F" },
];

export const SUBTITLE_CUES = [{"id": "W1_BALLROOM_SHOUT_0", "block": "W1_BALLROOM_SHOUT", "start": 0.31, "end": 6.31, "type": "dialog", "speaker": "Pak Wijaya", "text": "Lihat sendiri di layar! Empat tahun saya gaji, ternyata cuma maling receh! Keluar dari rumah ini sekarang!", "emph": ["maling receh!", "Keluar"], "words": [{"w": "Lihat", "s": 0.35, "e": 0.65}, {"w": "sendiri", "s": 0.65, "e": 0.89}, {"w": "di", "s": 0.89, "e": 1.09}, {"w": "layar!", "s": 1.09, "e": 1.41}, {"w": "Empat", "s": 1.93, "e": 2.37}, {"w": "tahun", "s": 2.37, "e": 2.67}, {"w": "saya", "s": 2.67, "e": 2.91}, {"w": "gaji,", "s": 2.91, "e": 3.31}, {"w": "ternyata", "s": 3.31, "e": 3.69}, {"w": "cuma", "s": 3.69, "e": 3.89}, {"w": "maling", "s": 3.89, "e": 4.21}, {"w": "receh!", "s": 4.21, "e": 4.99}, {"w": "Keluar", "s": 4.99, "e": 5.33}, {"w": "dari", "s": 5.33, "e": 5.57}, {"w": "rumah", "s": 5.57, "e": 5.73}, {"w": "ini", "s": 5.73, "e": 5.91}, {"w": "sekarang!", "s": 5.91, "e": 6.15}]}, {"id": "N1_PARADOX_SETUP_0", "block": "N1_PARADOX_SETUP", "start": 6.725, "end": 13.255, "type": "monolog", "speaker": null, "text": "Di depan dua ratus tamu ulang tahun pernikahannya, Pak Wijaya mempermalukan sopir pribadinya.", "emph": ["dua ratus", "mempermalukan"], "words": [{"w": "Di", "s": 6.765, "e": 6.905}, {"w": "depan", "s": 6.905, "e": 7.265}, {"w": "dua", "s": 7.265, "e": 7.605}, {"w": "ratus", "s": 7.605, "e": 8.185}, {"w": "tamu", "s": 8.185, "e": 8.445}, {"w": "ulang", "s": 8.445, "e": 8.705}, {"w": "tahun", "s": 8.705, "e": 9.545}, {"w": "pernikahannya,", "s": 10.115, "e": 10.635}, {"w": "Pak", "s": 10.635, "e": 11.015}, {"w": "Wijaya", "s": 11.015, "e": 12.015}, {"w": "mempermalukan", "s": 12.015, "e": 12.455}, {"w": "sopir", "s": 12.455, "e": 12.835}, {"w": "pribadinya.", "s": 12.835, "e": 13.095}]}, {"id": "N1_PARADOX_SETUP_1", "block": "N1_PARADOX_SETUP", "start": 13.645, "end": 16.265, "type": "monolog", "speaker": null, "text": "Anehnya, Bagas tidak menangis.", "emph": ["tidak menangis."], "words": [{"w": "Anehnya,", "s": 13.685, "e": 14.405}, {"w": "Bagas", "s": 15.025, "e": 15.305}, {"w": "tidak", "s": 15.305, "e": 15.505}, {"w": "menangis.", "s": 15.505, "e": 16.105}]}, {"id": "N1_PARADOX_SETUP_2", "block": "N1_PARADOX_SETUP", "start": 16.725, "end": 21.285, "type": "monolog", "speaker": null, "text": "Ia hanya menaruh sebuah amplop cokelat tebal di meja, menunduk hormat.", "emph": ["amplop cokelat"], "words": [{"w": "Ia", "s": 16.765, "e": 17.005}, {"w": "hanya", "s": 17.005, "e": 17.185}, {"w": "menaruh", "s": 17.185, "e": 17.625}, {"w": "sebuah", "s": 17.625, "e": 18.025}, {"w": "amplop", "s": 18.025, "e": 18.385}, {"w": "cokelat", "s": 18.385, "e": 18.725}, {"w": "tebal", "s": 18.725, "e": 19.085}, {"w": "di", "s": 19.085, "e": 19.245}, {"w": "meja,", "s": 19.245, "e": 19.565}, {"w": "menunduk", "s": 20.285, "e": 20.745}, {"w": "hormat.", "s": 20.745, "e": 21.125}]}, {"id": "B1_BAGAS_CALM_0", "block": "B1_BAGAS_CALM", "start": 22.36, "end": 25.48, "type": "dialog", "speaker": "Bagas", "text": "Baik, Pak. Tolong dibuka setelah saya keluar pagar.", "emph": ["keluar pagar."], "words": [{"w": "Baik,", "s": 22.4, "e": 22.7}, {"w": "Pak.", "s": 22.7, "e": 22.84}, {"w": "Tolong", "s": 23.38, "e": 23.88}, {"w": "dibuka", "s": 23.88, "e": 24.2}, {"w": "setelah", "s": 24.2, "e": 24.58}, {"w": "saya", "s": 24.58, "e": 24.74}, {"w": "keluar", "s": 24.74, "e": 24.92}, {"w": "pagar.", "s": 24.92, "e": 25.32}]}, {"id": "N2_NOT_BAGAS_3", "block": "N2_NOT_BAGAS", "start": 25.955, "end": 27.515, "type": "monolog", "speaker": null, "text": "Semua tamu menertawakannya.", "emph": ["menertawakannya."], "words": [{"w": "Semua", "s": 25.995, "e": 26.275}, {"w": "tamu", "s": 26.275, "e": 26.595}, {"w": "menertawakannya.", "s": 26.595, "e": 27.355}]}, {"id": "N2_NOT_BAGAS_4", "block": "N2_NOT_BAGAS", "start": 28.155, "end": 29.195, "type": "monolog", "speaker": null, "text": "Mereka tidak tahu...", "emph": ["tidak tahu..."], "words": [{"w": "Mereka", "s": 28.195, "e": 28.515}, {"w": "tidak", "s": 28.515, "e": 28.675}, {"w": "tahu...", "s": 28.675, "e": 29.035}]}, {"id": "N2_NOT_BAGAS_5", "block": "N2_NOT_BAGAS", "start": 29.735, "end": 34.055, "type": "monolog", "speaker": null, "text": "sepuluh menit lagi, yang kehilangan segalanya bukan Bagas.", "emph": ["bukan Bagas."], "words": [{"w": "sepuluh", "s": 29.775, "e": 30.075}, {"w": "menit", "s": 30.075, "e": 30.455}, {"w": "lagi,", "s": 30.455, "e": 30.735}, {"w": "yang", "s": 31.315, "e": 31.515}, {"w": "kehilangan", "s": 31.515, "e": 31.975}, {"w": "segalanya", "s": 31.975, "e": 32.615}, {"w": "bukan", "s": 32.615, "e": 33.255}, {"w": "Bagas.", "s": 33.255, "e": 33.895}]}, {"id": "N3_FLASHBACK_4Y_6", "block": "N3_FLASHBACK_4Y", "start": 35.525, "end": 37.405, "type": "monolog", "speaker": null, "text": "Kita mundur empat tahun ke belakang.", "emph": ["empat tahun"], "words": [{"w": "Kita", "s": 35.565, "e": 35.816}, {"w": "mundur", "s": 35.816, "e": 36.192}, {"w": "empat", "s": 36.192, "e": 36.505}, {"w": "tahun", "s": 36.505, "e": 36.818}, {"w": "ke", "s": 36.818, "e": 36.944}, {"w": "belakang.", "s": 36.944, "e": 37.445}]}, {"id": "N3_FLASHBACK_4Y_7", "block": "N3_FLASHBACK_4Y", "start": 37.435, "end": 45.035, "type": "monolog", "speaker": null, "text": "Sejak istri pertama Pak Wijaya meninggal, Bagas adalah satu-satunya orang di rumah ini yang tak pernah berhenti bekerja.", "emph": ["istri pertama", "tak pernah berhenti"], "words": [{"w": "Sejak", "s": 37.475, "e": 37.845}, {"w": "istri", "s": 37.845, "e": 38.215}, {"w": "pertama", "s": 38.215, "e": 38.733}, {"w": "Pak", "s": 38.733, "e": 38.955}, {"w": "Wijaya", "s": 38.955, "e": 39.399}, {"w": "meninggal,", "s": 39.399, "e": 40.065}, {"w": "Bagas", "s": 40.065, "e": 40.435}, {"w": "adalah", "s": 40.435, "e": 40.879}, {"w": "satu-satunya", "s": 40.879, "e": 41.693}, {"w": "orang", "s": 41.693, "e": 42.063}, {"w": "di", "s": 42.063, "e": 42.211}, {"w": "rumah", "s": 42.211, "e": 42.581}, {"w": "ini", "s": 42.581, "e": 42.803}, {"w": "yang", "s": 42.803, "e": 43.099}, {"w": "tak", "s": 43.099, "e": 43.321}, {"w": "pernah", "s": 43.321, "e": 43.765}, {"w": "berhenti", "s": 43.765, "e": 44.357}, {"w": "bekerja.", "s": 44.357, "e": 44.875}]}, {"id": "N3_FLASHBACK_4Y_8", "block": "N3_FLASHBACK_4Y", "start": 45.705, "end": 50.825, "type": "monolog", "speaker": null, "text": "Setiap pagi, sebelum mesin dinyalakan, ia selalu jongkok mengecek rem mobil.", "emph": ["mengecek rem mobil."], "words": [{"w": "Setiap", "s": 45.745, "e": 46.214}, {"w": "pagi,", "s": 46.214, "e": 46.526}, {"w": "sebelum", "s": 46.526, "e": 47.073}, {"w": "mesin", "s": 47.073, "e": 47.463}, {"w": "dinyalakan,", "s": 47.463, "e": 48.244}, {"w": "ia", "s": 48.244, "e": 48.4}, {"w": "selalu", "s": 48.4, "e": 48.869}, {"w": "jongkok", "s": 48.869, "e": 49.415}, {"w": "mengecek", "s": 49.415, "e": 50.04}, {"w": "rem", "s": 50.04, "e": 50.275}, {"w": "mobil.", "s": 50.275, "e": 50.665}]}, {"id": "N3_FLASHBACK_4Y_9", "block": "N3_FLASHBACK_4Y", "start": 51.385, "end": 54.845, "type": "monolog", "speaker": null, "text": "Bahkan saat hujan deras, dan gajinya dipotong tanpa alasan.", "emph": ["dipotong tanpa alasan."], "words": [{"w": "Bahkan", "s": 51.425, "e": 51.824}, {"w": "saat", "s": 51.824, "e": 52.09}, {"w": "hujan", "s": 52.09, "e": 52.423}, {"w": "deras,", "s": 52.423, "e": 52.756}, {"w": "dan", "s": 52.756, "e": 52.955}, {"w": "gajinya", "s": 52.955, "e": 53.421}, {"w": "dipotong", "s": 53.421, "e": 53.953}, {"w": "tanpa", "s": 53.953, "e": 54.286}, {"w": "alasan.", "s": 54.286, "e": 54.685}]}, {"id": "N3_FLASHBACK_4Y_10", "block": "N3_FLASHBACK_4Y", "start": 55.325, "end": 59.865, "type": "monolog", "speaker": null, "text": "Tapi setahun terakhir, Pak Wijaya memasang kamera tersembunyi di mobilnya.", "emph": ["kamera tersembunyi"], "words": [{"w": "Tapi", "s": 55.365, "e": 55.845}, {"w": "setahun", "s": 55.845, "e": 56.205}, {"w": "terakhir,", "s": 56.205, "e": 56.625}, {"w": "Pak", "s": 57.185, "e": 57.345}, {"w": "Wijaya", "s": 57.345, "e": 57.665}, {"w": "memasang", "s": 57.665, "e": 58.185}, {"w": "kamera", "s": 58.185, "e": 58.485}, {"w": "tersembunyi", "s": 58.485, "e": 59.145}, {"w": "di", "s": 59.145, "e": 59.245}, {"w": "mobilnya.", "s": 59.245, "e": 59.705}]}, {"id": "N3_FLASHBACK_4Y_11", "block": "N3_FLASHBACK_4Y", "start": 60.325, "end": 64.375, "type": "monolog", "speaker": null, "text": "Dan rekaman itu menangkap hal yang sama... berulang kali.", "emph": ["berulang kali."], "words": [{"w": "Dan", "s": 60.365, "e": 60.685}, {"w": "rekaman", "s": 60.685, "e": 61.025}, {"w": "itu", "s": 61.025, "e": 61.345}, {"w": "menangkap", "s": 61.345, "e": 62.165}, {"w": "hal", "s": 62.165, "e": 62.365}, {"w": "yang", "s": 62.365, "e": 62.585}, {"w": "sama...", "s": 62.585, "e": 62.925}, {"w": "berulang", "s": 63.685, "e": 64.165}, {"w": "kali.", "s": 64.165, "e": 64.445}]}, {"id": "N3_FLASHBACK_4Y_12", "block": "N3_FLASHBACK_4Y", "start": 64.405, "end": 67.935, "type": "monolog", "speaker": null, "text": "Lima ribu... sepuluh ribu...", "emph": ["Lima ribu...", "sepuluh ribu..."], "words": [{"w": "Lima", "s": 64.445, "e": 65.525}, {"w": "ribu...", "s": 65.525, "e": 65.985}, {"w": "sepuluh", "s": 66.465, "e": 66.785}, {"w": "ribu...", "s": 66.785, "e": 67.925}]}, {"id": "N3_FLASHBACK_4Y_13", "block": "N3_FLASHBACK_4Y", "start": 67.965, "end": 72.405, "type": "monolog", "speaker": null, "text": "selalu diambil tepat setelah mobil selesai dipakai istri barunya, Bu Clara.", "emph": ["istri barunya,", "Bu Clara."], "words": [{"w": "selalu", "s": 68.005, "e": 68.409}, {"w": "diambil", "s": 68.409, "e": 68.88}, {"w": "tepat", "s": 68.88, "e": 69.216}, {"w": "setelah", "s": 69.216, "e": 69.688}, {"w": "mobil", "s": 69.688, "e": 70.024}, {"w": "selesai", "s": 70.024, "e": 70.495}, {"w": "dipakai", "s": 70.495, "e": 70.966}, {"w": "istri", "s": 70.966, "e": 71.303}, {"w": "barunya,", "s": 71.303, "e": 71.774}, {"w": "Bu", "s": 71.774, "e": 71.908}, {"w": "Clara.", "s": 71.908, "e": 72.245}]}, {"id": "N3_FLASHBACK_4Y_14", "block": "N3_FLASHBACK_4Y", "start": 73.105, "end": 75.825, "type": "monolog", "speaker": null, "text": "Bagi Pak Wijaya, itu bukti Bagas serakah.", "emph": ["Bagas serakah."], "words": [{"w": "Bagi", "s": 73.145, "e": 73.445}, {"w": "Pak", "s": 73.445, "e": 73.585}, {"w": "Wijaya,", "s": 73.585, "e": 73.965}, {"w": "itu", "s": 74.545, "e": 74.725}, {"w": "bukti", "s": 74.725, "e": 75.125}, {"w": "Bagas", "s": 75.125, "e": 75.365}, {"w": "serakah.", "s": 75.365, "e": 75.665}]}, {"id": "N4_TWIST1_DRAWER_15", "block": "N4_TWIST1_DRAWER", "start": 77.315, "end": 79.355, "type": "monolog", "speaker": null, "text": "Sepuluh menit sebelum pesta dimulai,", "emph": ["Sepuluh menit"], "words": [{"w": "Sepuluh", "s": 77.355, "e": 77.815}, {"w": "menit", "s": 77.815, "e": 78.135}, {"w": "sebelum", "s": 78.135, "e": 78.435}, {"w": "pesta", "s": 78.435, "e": 78.715}, {"w": "dimulai,", "s": 78.715, "e": 79.195}]}, {"id": "N4_TWIST1_DRAWER_16", "block": "N4_TWIST1_DRAWER", "start": 79.815, "end": 82.095, "type": "monolog", "speaker": null, "text": "Bagas merapikan laci kecil di pos sopirnya.", "emph": ["laci kecil"], "words": [{"w": "Bagas", "s": 79.855, "e": 80.144}, {"w": "merapikan", "s": 80.144, "e": 80.664}, {"w": "laci", "s": 80.664, "e": 80.895}, {"w": "kecil", "s": 80.895, "e": 81.184}, {"w": "di", "s": 81.184, "e": 81.299}, {"w": "pos", "s": 81.299, "e": 81.473}, {"w": "sopirnya.", "s": 81.473, "e": 81.935}]}, {"id": "N4_TWIST1_DRAWER_17", "block": "N4_TWIST1_DRAWER", "start": 82.745, "end": 85.245, "type": "monolog", "speaker": null, "text": "Uang receh itu tidak pernah ia belanjakan.", "emph": ["tidak pernah"], "words": [{"w": "Uang", "s": 82.785, "e": 83.025}, {"w": "receh", "s": 83.025, "e": 83.365}, {"w": "itu", "s": 83.365, "e": 83.565}, {"w": "tidak", "s": 83.565, "e": 84.145}, {"w": "pernah", "s": 84.145, "e": 84.445}, {"w": "ia", "s": 84.445, "e": 84.645}, {"w": "belanjakan.", "s": 84.645, "e": 85.085}]}, {"id": "N4_TWIST1_DRAWER_18", "block": "N4_TWIST1_DRAWER", "start": 85.865, "end": 90.405, "type": "monolog", "speaker": null, "text": "Setiap lembarnya adalah uang kembalian bengkel liar dan apotek gelap—", "emph": ["bengkel liar", "apotek gelap—"], "words": [{"w": "Setiap", "s": 85.905, "e": 86.346}, {"w": "lembarnya", "s": 86.346, "e": 87.008}, {"w": "adalah", "s": 87.008, "e": 87.45}, {"w": "uang", "s": 87.45, "e": 87.744}, {"w": "kembalian", "s": 87.744, "e": 88.406}, {"w": "bengkel", "s": 88.406, "e": 88.921}, {"w": "liar", "s": 88.921, "e": 89.215}, {"w": "dan", "s": 89.215, "e": 89.436}, {"w": "apotek", "s": 89.436, "e": 89.877}, {"w": "gelap—", "s": 89.877, "e": 90.245}]}, {"id": "N4_TWIST1_DRAWER_19", "block": "N4_TWIST1_DRAWER", "start": 90.585, "end": 92.755, "type": "monolog", "speaker": null, "text": "setiap kali mobil itu dibawa diam-diam.", "emph": ["diam-diam."], "words": [{"w": "setiap", "s": 90.625, "e": 91.037}, {"w": "kali", "s": 91.037, "e": 91.312}, {"w": "mobil", "s": 91.312, "e": 91.656}, {"w": "itu", "s": 91.656, "e": 91.862}, {"w": "dibawa", "s": 91.862, "e": 92.275}, {"w": "diam-diam.", "s": 92.275, "e": 92.825}]}, {"id": "N4_TWIST1_DRAWER_20", "block": "N4_TWIST1_DRAWER", "start": 92.785, "end": 95.405, "type": "monolog", "speaker": null, "text": "Diikat rapi bersama tanggal,", "emph": ["bersama tanggal,"], "words": [{"w": "Diikat", "s": 92.825, "e": 94.025}, {"w": "rapi", "s": 94.025, "e": 94.405}, {"w": "bersama", "s": 94.405, "e": 94.725}, {"w": "tanggal,", "s": 94.725, "e": 95.245}]}, {"id": "N4_TWIST1_DRAWER_21", "block": "N4_TWIST1_DRAWER", "start": 95.845, "end": 98.425, "type": "monolog", "speaker": null, "text": "nota baut rem yang sengaja dilonggarkan,", "emph": ["sengaja dilonggarkan,"], "words": [{"w": "nota", "s": 95.885, "e": 96.405}, {"w": "baut", "s": 96.405, "e": 96.625}, {"w": "rem", "s": 96.625, "e": 96.845}, {"w": "yang", "s": 96.845, "e": 97.065}, {"w": "sengaja", "s": 97.065, "e": 97.665}, {"w": "dilonggarkan,", "s": 97.665, "e": 98.265}]}, {"id": "N4_TWIST1_DRAWER_22", "block": "N4_TWIST1_DRAWER", "start": 98.785, "end": 100.865, "type": "monolog", "speaker": null, "text": "dan botol obat jantung Pak Wijaya.", "emph": ["obat jantung"], "words": [{"w": "dan", "s": 98.825, "e": 99.305}, {"w": "botol", "s": 99.305, "e": 99.605}, {"w": "obat", "s": 99.605, "e": 99.865}, {"w": "jantung", "s": 99.865, "e": 100.225}, {"w": "Pak", "s": 100.225, "e": 100.385}, {"w": "Wijaya.", "s": 100.385, "e": 100.705}]}, {"id": "N4_TWIST1_DRAWER_23", "block": "N4_TWIST1_DRAWER", "start": 101.505, "end": 105.785, "type": "monolog", "speaker": null, "text": "Empat tahun ini, Bagas tidak sedang bekerja sebagai sopir biasa.", "emph": ["sopir biasa."], "words": [{"w": "Empat", "s": 101.545, "e": 101.925}, {"w": "tahun", "s": 101.925, "e": 102.185}, {"w": "ini,", "s": 102.185, "e": 102.545}, {"w": "Bagas", "s": 103.085, "e": 103.505}, {"w": "tidak", "s": 103.505, "e": 103.705}, {"w": "sedang", "s": 103.705, "e": 104.065}, {"w": "bekerja", "s": 104.065, "e": 104.505}, {"w": "sebagai", "s": 104.505, "e": 104.745}, {"w": "sopir", "s": 104.745, "e": 105.225}, {"w": "biasa.", "s": 105.225, "e": 105.625}]}, {"id": "N4_TWIST1_DRAWER_24", "block": "N4_TWIST1_DRAWER", "start": 106.235, "end": 110.895, "type": "monolog", "speaker": null, "text": "Ia sedang menjalankan wasiat rahasia... dari almarhumah istri pertama.", "emph": ["wasiat rahasia..."], "words": [{"w": "Ia", "s": 106.275, "e": 106.735}, {"w": "sedang", "s": 106.735, "e": 106.995}, {"w": "menjalankan", "s": 106.995, "e": 107.575}, {"w": "wasiat", "s": 107.575, "e": 107.975}, {"w": "rahasia...", "s": 107.975, "e": 108.455}, {"w": "dari", "s": 108.455, "e": 109.415}, {"w": "almarhumah", "s": 109.415, "e": 110.135}, {"w": "istri", "s": 110.135, "e": 110.435}, {"w": "pertama.", "s": 110.435, "e": 110.735}]}, {"id": "W2_WIJAYA_SMUG_1", "block": "W2_WIJAYA_SMUG", "start": 112.925, "end": 116.445, "type": "dialog", "speaker": "Pak Wijaya", "text": "Heh, paling cuma surat minta maaf... atau pengakuan maling!", "emph": ["pengakuan maling!"], "words": [{"w": "Heh,", "s": 112.965, "e": 113.182}, {"w": "paling", "s": 113.182, "e": 113.615}, {"w": "cuma", "s": 113.615, "e": 113.903}, {"w": "surat", "s": 113.903, "e": 114.264}, {"w": "minta", "s": 114.264, "e": 114.625}, {"w": "maaf...", "s": 114.625, "e": 114.914}, {"w": "atau", "s": 114.914, "e": 115.202}, {"w": "pengakuan", "s": 115.202, "e": 115.852}, {"w": "maling!", "s": 115.852, "e": 116.285}]}, {"id": "N5_TWIST2_DEED_25", "block": "N5_TWIST2_DEED", "start": 116.995, "end": 119.575, "type": "monolog", "speaker": null, "text": "Pak Wijaya merobek amplop itu dengan sombong.", "emph": ["merobek amplop"], "words": [{"w": "Pak", "s": 117.035, "e": 117.335}, {"w": "Wijaya", "s": 117.335, "e": 117.715}, {"w": "merobek", "s": 117.715, "e": 118.155}, {"w": "amplop", "s": 118.155, "e": 118.455}, {"w": "itu", "s": 118.455, "e": 118.675}, {"w": "dengan", "s": 118.675, "e": 118.875}, {"w": "sombong.", "s": 118.875, "e": 119.415}]}, {"id": "N5_TWIST2_DEED_26", "block": "N5_TWIST2_DEED", "start": 120.035, "end": 121.595, "type": "monolog", "speaker": null, "text": "Tapi senyumnya langsung mati.", "emph": ["langsung mati."], "words": [{"w": "Tapi", "s": 120.075, "e": 120.415}, {"w": "senyumnya", "s": 120.415, "e": 120.795}, {"w": "langsung", "s": 120.795, "e": 121.015}, {"w": "mati.", "s": 121.015, "e": 121.435}]}, {"id": "N5_TWIST2_DEED_27", "block": "N5_TWIST2_DEED", "start": 122.095, "end": 125.205, "type": "monolog", "speaker": null, "text": "Isinya adalah akta asli rumah megah tempat pesta ini digelar—", "emph": ["akta asli rumah"], "words": [{"w": "Isinya", "s": 122.135, "e": 122.475}, {"w": "adalah", "s": 122.475, "e": 122.775}, {"w": "akta", "s": 122.775, "e": 123.155}, {"w": "asli", "s": 123.155, "e": 123.635}, {"w": "rumah", "s": 123.635, "e": 123.815}, {"w": "megah", "s": 123.815, "e": 124.155}, {"w": "tempat", "s": 124.155, "e": 124.415}, {"w": "pesta", "s": 124.415, "e": 124.695}, {"w": "ini", "s": 124.695, "e": 124.875}, {"w": "digelar—", "s": 124.875, "e": 125.275}]}, {"id": "N5_TWIST2_DEED_28", "block": "N5_TWIST2_DEED", "start": 125.235, "end": 129.655, "type": "monolog", "speaker": null, "text": "lengkap dengan surat pencabutan hak waris yang baru disahkan pagi ini.", "emph": ["pencabutan hak waris"], "words": [{"w": "lengkap", "s": 125.275, "e": 125.776}, {"w": "dengan", "s": 125.776, "e": 126.205}, {"w": "surat", "s": 126.205, "e": 126.562}, {"w": "pencabutan", "s": 126.562, "e": 127.278}, {"w": "hak", "s": 127.278, "e": 127.492}, {"w": "waris", "s": 127.492, "e": 127.85}, {"w": "yang", "s": 127.85, "e": 128.136}, {"w": "baru", "s": 128.136, "e": 128.422}, {"w": "disahkan", "s": 128.422, "e": 128.994}, {"w": "pagi", "s": 128.994, "e": 129.28}, {"w": "ini.", "s": 129.28, "e": 129.495}]}, {"id": "N5_TWIST2_DEED_29", "block": "N5_TWIST2_DEED", "start": 130.155, "end": 133.435, "type": "monolog", "speaker": null, "text": "Di sebelahnya, gelas di tangan Bu Clara langsung bergetar.", "emph": ["langsung bergetar."], "words": [{"w": "Di", "s": 130.195, "e": 130.323}, {"w": "sebelahnya,", "s": 130.323, "e": 130.965}, {"w": "gelas", "s": 130.965, "e": 131.286}, {"w": "di", "s": 131.286, "e": 131.414}, {"w": "tangan", "s": 131.414, "e": 131.799}, {"w": "Bu", "s": 131.799, "e": 131.927}, {"w": "Clara", "s": 131.927, "e": 132.248}, {"w": "langsung", "s": 132.248, "e": 132.762}, {"w": "bergetar.", "s": 132.762, "e": 133.275}]}, {"id": "N5_TWIST2_DEED_30", "block": "N5_TWIST2_DEED", "start": 134.045, "end": 135.465, "type": "monolog", "speaker": null, "text": "Wajahnya pucat pasi.", "emph": ["pucat pasi."], "words": [{"w": "Wajahnya", "s": 134.085, "e": 134.645}, {"w": "pucat", "s": 134.645, "e": 134.965}, {"w": "pasi.", "s": 134.965, "e": 135.305}]}, {"id": "C1_CLARA_SLIP_2", "block": "C1_CLARA_SLIP", "start": 136.425, "end": 142.945, "type": "dialog", "speaker": "Bu Clara", "text": "Mas... kok dia bisa dapat dokumen asli dari brankas?! Padahal brankas itu baru dibuka kemarin sore!", "emph": ["brankas?!", "kemarin sore!"], "words": [{"w": "Mas...", "s": 136.465, "e": 136.845}, {"w": "kok", "s": 137.425, "e": 137.645}, {"w": "dia", "s": 137.645, "e": 137.805}, {"w": "bisa", "s": 137.805, "e": 138.005}, {"w": "dapat", "s": 138.005, "e": 138.265}, {"w": "dokumen", "s": 138.265, "e": 138.645}, {"w": "asli", "s": 138.645, "e": 139.025}, {"w": "dari", "s": 139.025, "e": 139.225}, {"w": "brankas?!", "s": 139.225, "e": 139.845}, {"w": "Padahal", "s": 139.845, "e": 140.945}, {"w": "brankas", "s": 140.945, "e": 141.545}, {"w": "itu", "s": 141.545, "e": 141.685}, {"w": "baru", "s": 141.685, "e": 141.865}, {"w": "dibuka", "s": 141.865, "e": 142.205}, {"w": "kemarin", "s": 142.205, "e": 142.525}, {"w": "sore!", "s": 142.525, "e": 142.785}]}, {"id": "N6_CLIFFHANGER_31", "block": "N6_CLIFFHANGER", "start": 144.27, "end": 145.55, "type": "monolog", "speaker": null, "text": "Aula pesta mendadak hening.", "emph": ["mendadak hening."], "words": [{"w": "Aula", "s": 144.31, "e": 144.49}, {"w": "pesta", "s": 144.49, "e": 144.79}, {"w": "mendadak", "s": 144.79, "e": 145.09}, {"w": "hening.", "s": 145.09, "e": 145.39}]}, {"id": "N6_CLIFFHANGER_32", "block": "N6_CLIFFHANGER", "start": 146.29, "end": 148.55, "type": "monolog", "speaker": null, "text": "Pak Wijaya membeku menatap mata istrinya.", "emph": ["membeku"], "words": [{"w": "Pak", "s": 146.33, "e": 146.57}, {"w": "Wijaya", "s": 146.57, "e": 146.81}, {"w": "membeku", "s": 146.81, "e": 147.35}, {"w": "menatap", "s": 147.35, "e": 147.75}, {"w": "mata", "s": 147.75, "e": 147.85}, {"w": "istrinya.", "s": 147.85, "e": 148.39}]}, {"id": "N6_CLIFFHANGER_33", "block": "N6_CLIFFHANGER", "start": 149.1, "end": 152.56, "type": "monolog", "speaker": null, "text": "Karena kemarin sore... Pak Wijaya sedang dinas di luar kota.", "emph": ["dinas di luar kota."], "words": [{"w": "Karena", "s": 149.14, "e": 149.46}, {"w": "kemarin", "s": 149.46, "e": 149.92}, {"w": "sore...", "s": 149.92, "e": 150.16}, {"w": "Pak", "s": 150.56, "e": 151.04}, {"w": "Wijaya", "s": 151.04, "e": 151.3}, {"w": "sedang", "s": 151.3, "e": 151.58}, {"w": "dinas", "s": 151.58, "e": 151.84}, {"w": "di", "s": 151.84, "e": 151.96}, {"w": "luar", "s": 151.96, "e": 152.12}, {"w": "kota.", "s": 152.12, "e": 152.4}]}, {"id": "N6_CLIFFHANGER_34", "block": "N6_CLIFFHANGER", "start": 153.08, "end": 156.2, "type": "monolog", "speaker": null, "text": "Dan kunci brankas itu... cuma dipegang dua orang.", "emph": ["dua orang."], "words": [{"w": "Dan", "s": 153.12, "e": 153.36}, {"w": "kunci", "s": 153.36, "e": 153.64}, {"w": "brankas", "s": 153.64, "e": 153.98}, {"w": "itu...", "s": 153.98, "e": 154.24}, {"w": "cuma", "s": 154.9, "e": 155.18}, {"w": "dipegang", "s": 155.18, "e": 155.6}, {"w": "dua", "s": 155.6, "e": 155.78}, {"w": "orang.", "s": 155.78, "e": 156.04}]}, {"id": "N6_CLIFFHANGER_35", "block": "N6_CLIFFHANGER", "start": 156.64, "end": 159.08, "type": "monolog", "speaker": null, "text": "Pak Wijaya... dan Bu Clara sendiri.", "emph": ["Bu Clara sendiri."], "words": [{"w": "Pak", "s": 156.68, "e": 156.938}, {"w": "Wijaya...", "s": 156.938, "e": 157.455}, {"w": "dan", "s": 157.455, "e": 157.714}, {"w": "Bu", "s": 157.714, "e": 157.886}, {"w": "Clara", "s": 157.886, "e": 158.317}, {"w": "sendiri.", "s": 158.317, "e": 158.92}]}];

export function getActiveCue(t) {
  for (let i = 0; i < SUBTITLE_CUES.length; i++) {
    const c = SUBTITLE_CUES[i];
    if (t >= c.start && t <= c.end) return c;
  }
  return null;
}

export function getActiveSpeaker(t) {
  const c = getActiveCue(t);
  return c && c.type === "dialog" ? c.speaker : null;
}

function wrapWordLines(ctx, words, maxWidth) {
  const lines = [];
  let cur = [];
  let curStr = "";
  for (const wObj of words) {
    const test = curStr ? curStr + " " + wObj.w : wObj.w;
    if (ctx.measureText(test).width > maxWidth && cur.length > 0) {
      lines.push(cur);
      cur = [wObj];
      curStr = wObj.w;
    } else {
      cur.push(wObj);
      curStr = test;
    }
  }
  if (cur.length > 0) lines.push(cur);
  return lines;
}

export function drawDramaOverlay(ctx, width, height, t, opts = {}) {
  const s = width / 1080;

  // 1. Subtle cinematic dark top/bottom vignette for readable Video-2 drama framing
  const vigTop = ctx.createLinearGradient(0, 0, 0, height * 0.22);
  vigTop.addColorStop(0, "rgba(8, 8, 14, 0.56)");
  vigTop.addColorStop(1, "rgba(8, 8, 14, 0)");
  ctx.fillStyle = vigTop;
  ctx.fillRect(0, 0, width, height * 0.22);

  const vigBot = ctx.createLinearGradient(0, height * 0.62, 0, height);
  vigBot.addColorStop(0, "rgba(8, 8, 14, 0)");
  vigBot.addColorStop(0.55, "rgba(8, 8, 14, 0.42)");
  vigBot.addColorStop(1, "rgba(8, 8, 14, 0.72)");
  ctx.fillStyle = vigBot;
  ctx.fillRect(0, height * 0.62, width, height * 0.38);

  // 2. Dashcam CCTV REC HUD during Scene 3
  if (opts.dashcamHud) {
    ctx.save();
    ctx.fillStyle = "rgba(0, 12, 18, 0.14)";
    for (let y = 0; y < height; y += Math.max(4, Math.round(7 * s))) {
      ctx.fillRect(0, y, width, Math.max(1, Math.round(2 * s)));
    }
    const pad = Math.round(48 * s);
    const bl = Math.round(52 * s);
    ctx.strokeStyle = "rgba(226, 232, 240, 0.72)";
    ctx.lineWidth = Math.max(2, Math.round(4 * s));
    const corners = [
      [pad, pad + 60 * s, 1, 1],
      [width - pad, pad + 60 * s, -1, 1],
      [pad, height - pad - 180 * s, 1, -1],
      [width - pad, height - pad - 180 * s, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * bl, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * bl);
      ctx.stroke();
    }
    if (Math.floor(t * 2.2) % 2 === 0) {
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(pad + 34 * s, pad + 100 * s, 13 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#f8fafc";
    ctx.font = `800 ${Math.round(32 * s)}px monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("REC  CAM-01", pad + 62 * s, pad + 100 * s);
    ctx.fillStyle = "#94e2ff";
    ctx.font = `700 ${Math.round(24 * s)}px monospace`;
    ctx.fillText("22:14:08  •  B 1880 WJY", pad + 26 * s, pad + 144 * s);
    ctx.restore();
  }

  // 3. Video-2 Signature TOP IMPACT STAMP
  for (const st of IMPACT_STAMPS) {
    if (t >= st.start && t <= st.end) {
      const age = t - st.start;
      const scale = age < 0.14 ? 1.24 - 0.24 * (age / 0.14) : 1.0;
      const alpha = age < 0.08 ? age / 0.08 : (t > st.end - 0.18 ? Math.max(0, (st.end - t) / 0.18) : 1.0);
      ctx.save();
      ctx.globalAlpha = alpha;
      const sy = height * 0.125;
      ctx.translate(width * 0.5, sy);
      ctx.scale(scale, scale);
      const stampSize = st.text.length > 15 ? Math.round(62 * s) : Math.round(88 * s);
      ctx.font = `800 ${stampSize}px "Poppins", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
      ctx.shadowBlur = Math.round(18 * s);
      ctx.shadowOffsetY = Math.round(7 * s);
      ctx.strokeStyle = "#0b0c12";
      ctx.lineWidth = Math.max(7, Math.round(17 * s));
      ctx.strokeText(st.text, 0, 0);
      ctx.fillStyle = st.color;
      ctx.fillText(st.text, 0, 0);
      ctx.restore();
      break;
    }
  }

  // 4. Ending Cliffhanger Blackout Card (159.15s -> end)
  if (t >= 159.15) {
    const p = Math.min(1, (t - 159.15) / 0.45);
    ctx.save();
    ctx.fillStyle = `rgba(6, 6, 10, ${0.96 * p})`;
    ctx.fillRect(0, 0, width, height);

    if (p > 0.35) {
      const tp = Math.min(1, (p - 0.35) / 0.65);
      ctx.globalAlpha = tp;
      const sc = 0.90 + 0.10 * tp;
      ctx.translate(width * 0.5, height * 0.46);
      ctx.scale(sc, sc);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.fillStyle = "#dc2626";
      ctx.fillRect(-130 * s, -95 * s, 260 * s, 7 * s);

      ctx.font = `800 ${Math.round(74 * s)}px "Poppins", sans-serif`;
      ctx.fillStyle = "#ffffff";
      ctx.fillText("BERSAMBUNG", 0, -24 * s);
      ctx.fillStyle = "#ff5a5f";
      ctx.fillText("KE PART 2", 0, 62 * s);

      ctx.font = `700 ${Math.round(33 * s)}px "Poppins", sans-serif`;
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText("Siapa yang buka brankas bareng Bu Clara?", 0, 152 * s);
      ctx.fillStyle = "#fde047";
      ctx.font = `800 ${Math.round(31 * s)}px "Poppins", sans-serif`;
      ctx.fillText("Tulis teorimu di kolom komentar!", 0, 204 * s);
    }
    ctx.restore();
    return;
  }

  // 5. Video-2 KARAOKE WORD-HIGHLIGHT SUBTITLE (Poppins ExtraBold, Safe-Zone ~72.5%)
  const cue = getActiveCue(t);
  if (!cue) return;

  const fontSize = Math.round(50 * s);
  const lineHeight = Math.round(fontSize * 1.24);
  const maxTextWidth = width * 0.86;
  const baseCenterY = height * 0.725;

  const age = Math.max(0, t - cue.start);
  const pop = age < 0.08 ? 0.93 + (age / 0.08) * 0.07 : 1.0;

  ctx.save();
  ctx.translate(width * 0.5, baseCenterY);
  ctx.scale(pop, pop);
  ctx.translate(-width * 0.5, -baseCenterY);

  ctx.font = `800 ${fontSize}px "Poppins", sans-serif`;
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  const words = cue.words && cue.words.length > 0
    ? cue.words
    : cue.text.split(/\s+/).map((w) => ({ w, s: cue.start, e: cue.end }));

  const lines = wrapWordLines(ctx, words, maxTextWidth);
  const totalTextH = lines.length * lineHeight;
  const firstLineY = baseCenterY - totalTextH * 0.5 + lineHeight * 0.5;

  // SOP README.md 5A: Dark speaker badge ONLY on Dialog / Nama cues (NO badge on Monolog!)
  if (cue.type === "dialog" && cue.speaker) {
    ctx.save();
    const badgeFont = Math.round(28 * s);
    ctx.font = `800 ${badgeFont}px "Poppins", sans-serif`;
    const label = cue.speaker.toUpperCase();
    const tw = ctx.measureText(label).width;
    const bw = tw + 46 * s;
    const bh = 48 * s;
    const bx = width * 0.5 - bw * 0.5;
    const by = firstLineY - lineHeight * 0.5 - bh - 16 * s;

    ctx.fillStyle = "rgba(15, 17, 26, 0.92)";
    ctx.strokeStyle = cue.speaker === "Bu Clara"
      ? "rgba(244, 63, 94, 0.72)"
      : (cue.speaker === "Pak Wijaya" ? "rgba(234, 179, 8, 0.72)" : "rgba(148, 163, 184, 0.72)");
    ctx.lineWidth = Math.max(2, Math.round(3 * s));
    const r = 12 * s;
    ctx.beginPath();
    ctx.moveTo(bx + r, by);
    ctx.lineTo(bx + bw - r, by);
    ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
    ctx.lineTo(bx + bw, by + bh - r);
    ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
    ctx.lineTo(bx + r, by + bh);
    ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
    ctx.lineTo(bx, by + r);
    ctx.quadraticCurveTo(bx, by, bx + r, by);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f1f5f9";
    ctx.textAlign = "center";
    ctx.fillText(label, width * 0.5, by + bh * 0.52);
    ctx.restore();
  }

  ctx.font = `800 ${fontSize}px "Poppins", sans-serif`;
  ctx.textAlign = "left";
  const spaceW = ctx.measureText(" ").width;
  const activeColor = cue.type === "dialog" ? "#FDE047" : "#FF5A5F";

  for (let li = 0; li < lines.length; li++) {
    const lineWords = lines[li];
    const ly = firstLineY + li * lineHeight;
    let totalW = 0;
    const widths = lineWords.map((wObj) => ctx.measureText(wObj.w).width);
    for (let wi = 0; wi < widths.length; wi++) {
      totalW += widths[wi] + (wi > 0 ? spaceW : 0);
    }
    let wx = width * 0.5 - totalW * 0.5;

    for (let wi = 0; wi < lineWords.length; wi++) {
      const wObj = lineWords[wi];
      const isActive = t >= wObj.s - 0.04 && t <= wObj.e + 0.14;

      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.86)";
      ctx.shadowBlur = Math.round(14 * s);
      ctx.shadowOffsetY = Math.round(5 * s);
      ctx.strokeStyle = "#0b0c12";
      ctx.lineWidth = Math.max(5, Math.round(13 * s));
      ctx.strokeText(wObj.w, wx, ly);
      ctx.restore();

      ctx.strokeStyle = "#0b0c12";
      ctx.lineWidth = Math.max(5, Math.round(13 * s));
      ctx.strokeText(wObj.w, wx, ly);

      ctx.fillStyle = isActive ? activeColor : "#FFFFFF";
      ctx.fillText(wObj.w, wx, ly);

      wx += widths[wi] + spaceW;
    }
  }

  ctx.restore();
}

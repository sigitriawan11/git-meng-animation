/**
 * subtitles.js — Video-2 Bilingual Short-Chunk Karaoke Subtitles (3-6 Words), Top Impact Stamps & Part 2 HUD
 * EP05 Part 2: "Pengkhianatan di Layar Proyektor" (Seri 5 Part)
 * - Snappy 3-6 word Indonesian karaoke highlights (max 1-2 lines) + small italic English sub-caption
 * - Dark speaker badge ONLY on Dialog / Nama cues per README.md SOP (NO badge on Monolog!)
 * - Distinct AUDIO DASHCAM badge for hidden car audio recordings played over ballroom PA
 */

export const DURATION = 169.14;

export const IMPACT_STAMPS = [
  { start: 29.25,  end: 35.45,  text: "KEMARIN SORE",             color: "#FDE047" },
  { start: 52.80,  end: 59.25,  text: "REKAMAN DASHCAM",          color: "#FF5A5F" },
  { start: 70.00,  end: 77.15,  text: "PENGKHIANAT SEBENARNYA",   color: "#FF5A5F" },
  { start: 83.10,  end: 91.55,  text: "4 TAHUN MENYELAMATKANNYA", color: "#FDE047" },
  { start: 128.70, end: 138.45, text: "SIAPA BAGAS SEBENARNYA?",  color: "#FF5A5F" },
];

export const SUBTITLE_CUES = [{"id": "N1_FAKE_CRY_SETUP_0_p0", "block": "N1_FAKE_CRY_SETUP", "start": 0.27, "end": 2.043, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Aula masih hening.", "en": "The ballroom stayed dead silent.", "words": [{"w": "Aula", "s": 0.3, "e": 0.777}, {"w": "masih", "s": 0.777, "e": 1.373}, {"w": "hening.", "s": 1.373, "e": 2.088}]}, {"id": "N1_FAKE_CRY_SETUP_0_p1", "block": "N1_FAKE_CRY_SETUP", "start": 2.058, "end": 3.95, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Tapi dalam sekejap,", "en": "Yet within a heartbeat,", "words": [{"w": "Tapi", "s": 2.088, "e": 2.565}, {"w": "dalam", "s": 2.565, "e": 3.161}, {"w": "sekejap,", "s": 3.161, "e": 3.995}]}, {"id": "N1_FAKE_CRY_SETUP_0_p2", "block": "N1_FAKE_CRY_SETUP", "start": 3.965, "end": 6.4, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "air mata Bu Clara jatuh.", "en": "Clara's tears began to fall.", "words": [{"w": "air", "s": 3.995, "e": 4.353}, {"w": "mata", "s": 4.353, "e": 4.83}, {"w": "Bu", "s": 4.83, "e": 5.068}, {"w": "Clara", "s": 5.068, "e": 5.664}, {"w": "jatuh.", "s": 5.664, "e": 6.26}]}, {"id": "N1_FAKE_CRY_SETUP_1_p0", "block": "N1_FAKE_CRY_SETUP", "start": 6.74, "end": 8.28, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Ia memeluk suaminya", "en": "She clung to her husband", "words": [{"w": "Ia", "s": 6.77, "e": 6.953}, {"w": "memeluk", "s": 6.953, "e": 7.594}, {"w": "suaminya", "s": 7.594, "e": 8.325}]}, {"id": "N1_FAKE_CRY_SETUP_1_p1", "block": "N1_FAKE_CRY_SETUP", "start": 8.295, "end": 10.019, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "di depan dua ratus tamu...", "en": "before two hundred guests...", "words": [{"w": "di", "s": 8.325, "e": 8.508}, {"w": "depan", "s": 8.508, "e": 8.966}, {"w": "dua", "s": 8.966, "e": 9.241}, {"w": "ratus", "s": 9.241, "e": 9.698}, {"w": "tamu...", "s": 9.698, "e": 10.064}]}, {"id": "N1_FAKE_CRY_SETUP_1_p2", "block": "N1_FAKE_CRY_SETUP", "start": 10.034, "end": 12.4, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "memutar balik semua tuduhan.", "en": "twisting every single accusation.", "words": [{"w": "memutar", "s": 10.064, "e": 10.704}, {"w": "balik", "s": 10.704, "e": 11.162}, {"w": "semua", "s": 11.162, "e": 11.619}, {"w": "tuduhan.", "s": 11.619, "e": 12.26}]}, {"id": "C1_CLARA_FAKE_CRY_0_p0", "block": "C1_CLARA_FAKE_CRY", "start": 12.66, "end": 14.385, "type": "dialog", "speaker": "Bu Clara", "raw_speaker": "Bu Clara", "dashcam_audio": false, "text": "Mas, demi Tuhan", "en": "Honey, I swear to God", "words": [{"w": "Mas,", "s": 12.69, "e": 12.95}, {"w": "demi", "s": 13.69, "e": 14.11}, {"w": "Tuhan", "s": 14.11, "e": 14.43}]}, {"id": "C1_CLARA_FAKE_CRY_0_p1", "block": "C1_CLARA_FAKE_CRY", "start": 14.4, "end": 15.38, "type": "dialog", "speaker": "Bu Clara", "raw_speaker": "Bu Clara", "dashcam_audio": false, "text": "aku tidak tahu!", "en": "I know nothing about this!", "words": [{"w": "aku", "s": 14.43, "e": 14.67}, {"w": "tidak", "s": 14.67, "e": 14.89}, {"w": "tahu!", "s": 14.89, "e": 15.35}]}, {"id": "C1_CLARA_FAKE_CRY_0_p2", "block": "C1_CLARA_FAKE_CRY", "start": 15.74, "end": 17.025, "type": "dialog", "speaker": "Bu Clara", "raw_speaker": "Bu Clara", "dashcam_audio": false, "text": "Pasti sopir itu", "en": "That driver must have", "words": [{"w": "Pasti", "s": 15.77, "e": 16.45}, {"w": "sopir", "s": 16.45, "e": 16.81}, {"w": "itu", "s": 16.81, "e": 17.07}]}, {"id": "C1_CLARA_FAKE_CRY_0_p3", "block": "C1_CLARA_FAKE_CRY", "start": 17.04, "end": 18.67, "type": "dialog", "speaker": "Bu Clara", "raw_speaker": "Bu Clara", "dashcam_audio": false, "text": "yang mencuri kunci dari tasku!", "en": "stolen the key from my bag!", "words": [{"w": "yang", "s": 17.07, "e": 17.23}, {"w": "mencuri", "s": 17.23, "e": 17.53}, {"w": "kunci", "s": 17.53, "e": 17.85}, {"w": "dari", "s": 17.85, "e": 18.05}, {"w": "tasku!", "s": 18.05, "e": 18.53}]}, {"id": "N2_LIGHTS_OUT_2_p0", "block": "N2_LIGHTS_OUT", "start": 19.07, "end": 20.94, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Tamu mulai berbisik percaya.", "en": "Guests began whispering, convinced.", "words": [{"w": "Tamu", "s": 19.1, "e": 19.54}, {"w": "mulai", "s": 19.54, "e": 19.84}, {"w": "berbisik", "s": 19.84, "e": 20.32}, {"w": "percaya.", "s": 20.32, "e": 20.8}]}, {"id": "N2_LIGHTS_OUT_3_p0", "block": "N2_LIGHTS_OUT", "start": 21.38, "end": 22.2, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Pak Wijaya goyah...", "en": "Mr. Wijaya wavered...", "words": [{"w": "Pak", "s": 21.41, "e": 21.57}, {"w": "Wijaya", "s": 21.57, "e": 21.83}, {"w": "goyah...", "s": 21.83, "e": 22.17}]}, {"id": "N2_LIGHTS_OUT_3_p1", "block": "N2_LIGHTS_OUT", "start": 22.37, "end": 24.275, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "sampai mendadak,", "en": "until suddenly,", "words": [{"w": "sampai", "s": 22.4, "e": 23.66}, {"w": "mendadak,", "s": 23.66, "e": 24.32}]}, {"id": "N2_LIGHTS_OUT_3_p2", "block": "N2_LIGHTS_OUT", "start": 24.29, "end": 27.1, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "seluruh lampu aula padam.", "en": "every ballroom light went out.", "words": [{"w": "seluruh", "s": 24.32, "e": 25.62}, {"w": "lampu", "s": 25.62, "e": 26.14}, {"w": "aula", "s": 26.14, "e": 26.44}, {"w": "padam.", "s": 26.44, "e": 26.96}]}, {"id": "N2_PROJECTOR_ON_4_p0", "block": "N2_PROJECTOR_ON", "start": 27.7, "end": 28.89, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Proyektor menyala sendiri.", "en": "The projector turned on itself.", "words": [{"w": "Proyektor", "s": 27.73, "e": 28.15}, {"w": "menyala", "s": 28.15, "e": 28.41}, {"w": "sendiri.", "s": 28.41, "e": 28.75}]}, {"id": "N2_PROJECTOR_ON_5_p0", "block": "N2_PROJECTOR_ON", "start": 29.29, "end": 30.315, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Muncul rekaman CCTV", "en": "Vault CCTV footage appeared", "words": [{"w": "Muncul", "s": 29.32, "e": 29.64}, {"w": "rekaman", "s": 29.64, "e": 30.06}, {"w": "CCTV", "s": 30.06, "e": 30.36}]}, {"id": "N2_PROJECTOR_ON_5_p1", "block": "N2_PROJECTOR_ON", "start": 30.33, "end": 32.08, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "kamar brankas kemarin sore.", "en": "from yesterday afternoon.", "words": [{"w": "kamar", "s": 30.36, "e": 30.94}, {"w": "brankas", "s": 30.94, "e": 31.38}, {"w": "kemarin", "s": 31.38, "e": 31.72}, {"w": "sore.", "s": 31.72, "e": 31.94}]}, {"id": "N2_PROJECTOR_ON_6_p0", "block": "N2_PROJECTOR_ON", "start": 32.46, "end": 34.285, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Bu Clara menyerahkan akta rumah", "en": "Clara handed the house deed", "words": [{"w": "Bu", "s": 32.49, "e": 32.99}, {"w": "Clara", "s": 32.99, "e": 33.57}, {"w": "menyerahkan", "s": 33.57, "e": 33.87}, {"w": "akta", "s": 33.87, "e": 34.11}, {"w": "rumah", "s": 34.11, "e": 34.33}]}, {"id": "N2_PROJECTOR_ON_6_p1", "block": "N2_PROJECTOR_ON", "start": 34.3, "end": 35.35, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "pada pria berkacamata...", "en": "to a man in glasses...", "words": [{"w": "pada", "s": 34.33, "e": 34.59}, {"w": "pria", "s": 34.59, "e": 34.89}, {"w": "berkacamata...", "s": 34.89, "e": 35.21}]}, {"id": "N2_PROJECTOR_ON_7_p0", "block": "N2_PROJECTOR_ON", "start": 35.59, "end": 37.2, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Rendra...", "en": "Rendra...", "words": [{"w": "Rendra...", "s": 35.62, "e": 37.06}]}, {"id": "N2_PROJECTOR_ON_8_p0", "block": "N2_PROJECTOR_ON", "start": 37.46, "end": 38.95, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "adik kandung Pak Wijaya.", "en": "Mr. Wijaya's own younger brother.", "words": [{"w": "adik", "s": 37.49, "e": 37.754}, {"w": "kandung", "s": 37.754, "e": 38.216}, {"w": "Pak", "s": 38.216, "e": 38.414}, {"w": "Wijaya.", "s": 38.414, "e": 38.81}]}, {"id": "W1_WIJAYA_SHOCK_1_p0", "block": "W1_WIJAYA_SHOCK", "start": 39.33, "end": 41.155, "type": "dialog", "speaker": "Pak Wijaya", "raw_speaker": "Pak Wijaya", "dashcam_audio": false, "text": "Rendra?! Kenapa kamu", "en": "Rendra?! Why were you", "words": [{"w": "Rendra?!", "s": 39.36, "e": 40.0}, {"w": "Kenapa", "s": 40.72, "e": 41.02}, {"w": "kamu", "s": 41.02, "e": 41.2}]}, {"id": "W1_WIJAYA_SHOCK_1_p1", "block": "W1_WIJAYA_SHOCK", "start": 41.17, "end": 42.075, "type": "dialog", "speaker": "Pak Wijaya", "raw_speaker": "Pak Wijaya", "dashcam_audio": false, "text": "di kamar brankas saya", "en": "inside my vault room", "words": [{"w": "di", "s": 41.2, "e": 41.38}, {"w": "kamar", "s": 41.38, "e": 41.54}, {"w": "brankas", "s": 41.54, "e": 41.9}, {"w": "saya", "s": 41.9, "e": 42.12}]}, {"id": "W1_WIJAYA_SHOCK_1_p2", "block": "W1_WIJAYA_SHOCK", "start": 42.09, "end": 42.76, "type": "dialog", "speaker": "Pak Wijaya", "raw_speaker": "Pak Wijaya", "dashcam_audio": false, "text": "kemarin sore?!", "en": "yesterday afternoon?!", "words": [{"w": "kemarin", "s": 42.12, "e": 42.44}, {"w": "sore?!", "s": 42.44, "e": 42.62}]}, {"id": "C2_CLARA_PANIC_2_p0", "block": "C2_CLARA_PANIC", "start": 43.04, "end": 44.22, "type": "dialog", "speaker": "Bu Clara", "raw_speaker": "Bu Clara", "dashcam_audio": false, "text": "Matikan layar itu!", "en": "Turn off that screen!", "words": [{"w": "Matikan", "s": 43.07, "e": 43.57}, {"w": "layar", "s": 43.57, "e": 43.93}, {"w": "itu!", "s": 43.93, "e": 44.19}]}, {"id": "C2_CLARA_PANIC_2_p1", "block": "C2_CLARA_PANIC", "start": 44.78, "end": 46.37, "type": "dialog", "speaker": "Bu Clara", "raw_speaker": "Bu Clara", "dashcam_audio": false, "text": "Itu cuma berkas kantor, Mas!", "en": "Those are just office files, honey!", "words": [{"w": "Itu", "s": 44.81, "e": 45.11}, {"w": "cuma", "s": 45.11, "e": 45.31}, {"w": "berkas", "s": 45.31, "e": 45.61}, {"w": "kantor,", "s": 45.61, "e": 45.99}, {"w": "Mas!", "s": 45.99, "e": 46.23}]}, {"id": "N3_DASHCAM_SWITCH_9_p0", "block": "N3_DASHCAM_SWITCH", "start": 46.81, "end": 47.84, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Layar berpindah.", "en": "The screen switched.", "words": [{"w": "Layar", "s": 46.84, "e": 47.18}, {"w": "berpindah.", "s": 47.18, "e": 47.7}]}, {"id": "N3_DASHCAM_SWITCH_10_p0", "block": "N3_DASHCAM_SWITCH", "start": 48.2, "end": 50.025, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Kini... rekaman suara", "en": "Now... an audio recording", "words": [{"w": "Kini...", "s": 48.23, "e": 48.61}, {"w": "rekaman", "s": 49.25, "e": 49.73}, {"w": "suara", "s": 49.73, "e": 50.07}]}, {"id": "N3_DASHCAM_SWITCH_10_p1", "block": "N3_DASHCAM_SWITCH", "start": 50.04, "end": 50.805, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "dari kamera mobil", "en": "from the car camera", "words": [{"w": "dari", "s": 50.07, "e": 50.23}, {"w": "kamera", "s": 50.23, "e": 50.45}, {"w": "mobil", "s": 50.45, "e": 50.85}]}, {"id": "N3_DASHCAM_SWITCH_10_p2", "block": "N3_DASHCAM_SWITCH", "start": 50.82, "end": 52.47, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "yang dipasang Pak Wijaya sendiri.", "en": "Mr. Wijaya installed himself.", "words": [{"w": "yang", "s": 50.85, "e": 51.05}, {"w": "dipasang", "s": 51.05, "e": 51.53}, {"w": "Pak", "s": 51.53, "e": 51.69}, {"w": "Wijaya", "s": 51.69, "e": 51.95}, {"w": "sendiri.", "s": 51.95, "e": 52.33}]}, {"id": "R1_DASHCAM_RENDRA_0_p0", "block": "R1_DASHCAM_RENDRA", "start": 52.83, "end": 55.546, "type": "dialog", "speaker": "AUDIO DASHCAM • Rendra", "raw_speaker": "Rendra", "dashcam_audio": true, "text": "Baut remnya sudah kulonggarkan,", "en": "I loosened the brake bolts,", "words": [{"w": "Baut", "s": 52.86, "e": 53.265}, {"w": "remnya", "s": 53.265, "e": 53.871}, {"w": "sudah", "s": 53.871, "e": 54.377}, {"w": "kulonggarkan,", "s": 54.377, "e": 55.591}]}, {"id": "R1_DASHCAM_RENDRA_0_p1", "block": "R1_DASHCAM_RENDRA", "start": 55.561, "end": 57.67, "type": "dialog", "speaker": "AUDIO DASHCAM • Rendra", "raw_speaker": "Rendra", "dashcam_audio": true, "text": "obat jantungnya kutukar", "en": "swapped his heart pills", "words": [{"w": "obat", "s": 55.591, "e": 55.996}, {"w": "jantungnya", "s": 55.996, "e": 57.007}, {"w": "kutukar", "s": 57.007, "e": 57.715}]}, {"id": "R1_DASHCAM_RENDRA_0_p2", "block": "R1_DASHCAM_RENDRA", "start": 57.685, "end": 59.17, "type": "dialog", "speaker": "AUDIO DASHCAM • Rendra", "raw_speaker": "Rendra", "dashcam_audio": true, "text": "vitamin kosong.", "en": "with empty vitamins.", "words": [{"w": "vitamin", "s": 57.715, "e": 58.423}, {"w": "kosong.", "s": 58.423, "e": 59.03}]}, {"id": "R1_DASHCAM_RENDRA_1_p0", "block": "R1_DASHCAM_RENDRA", "start": 59.61, "end": 60.97, "type": "dialog", "speaker": "AUDIO DASHCAM • Rendra", "raw_speaker": "Rendra", "dashcam_audio": true, "text": "Seminggu lagi,", "en": "Within a week,", "words": [{"w": "Seminggu", "s": 59.64, "e": 60.52}, {"w": "lagi,", "s": 60.52, "e": 60.94}]}, {"id": "R1_DASHCAM_RENDRA_1_p1", "block": "R1_DASHCAM_RENDRA", "start": 61.67, "end": 63.52, "type": "dialog", "speaker": "AUDIO DASHCAM • Rendra", "raw_speaker": "Rendra", "dashcam_audio": true, "text": "Mas Wijaya tumbang sendiri.", "en": "Wijaya will drop dead himself.", "words": [{"w": "Mas", "s": 61.7, "e": 61.88}, {"w": "Wijaya", "s": 61.88, "e": 62.32}, {"w": "tumbang", "s": 62.32, "e": 62.94}, {"w": "sendiri.", "s": 62.94, "e": 63.38}]}, {"id": "C3_DASHCAM_CLARA_3_p0", "block": "C3_DASHCAM_CLARA", "start": 63.9, "end": 65.593, "type": "dialog", "speaker": "AUDIO DASHCAM • Bu Clara", "raw_speaker": "Bu Clara", "dashcam_audio": true, "text": "Begitu warisan pindah nama,", "en": "Once the estate transfers,", "words": [{"w": "Begitu", "s": 63.93, "e": 64.375}, {"w": "warisan", "s": 64.375, "e": 64.895}, {"w": "pindah", "s": 64.895, "e": 65.341}, {"w": "nama,", "s": 65.341, "e": 65.638}]}, {"id": "C3_DASHCAM_CLARA_3_p1", "block": "C3_DASHCAM_CLARA", "start": 65.608, "end": 67.226, "type": "dialog", "speaker": "AUDIO DASHCAM • Bu Clara", "raw_speaker": "Bu Clara", "dashcam_audio": true, "text": "buang sopir itu ke penjara...", "en": "throw that driver in jail...", "words": [{"w": "buang", "s": 65.638, "e": 66.009}, {"w": "sopir", "s": 66.009, "e": 66.38}, {"w": "itu", "s": 66.38, "e": 66.603}, {"w": "ke", "s": 66.603, "e": 66.751}, {"w": "penjara...", "s": 66.751, "e": 67.271}]}, {"id": "C3_DASHCAM_CLARA_3_p2", "block": "C3_DASHCAM_CLARA", "start": 67.241, "end": 69.49, "type": "dialog", "speaker": "AUDIO DASHCAM • Bu Clara", "raw_speaker": "Bu Clara", "dashcam_audio": true, "text": "dan Mas Wijaya takkan bangun lagi.", "en": "and Wijaya will never wake up.", "words": [{"w": "dan", "s": 67.271, "e": 67.494}, {"w": "Mas", "s": 67.494, "e": 67.717}, {"w": "Wijaya", "s": 67.717, "e": 68.162}, {"w": "takkan", "s": 68.162, "e": 68.608}, {"w": "bangun", "s": 68.608, "e": 69.053}, {"w": "lagi.", "s": 69.053, "e": 69.35}]}, {"id": "N4_CROWD_UPROAR_11_p0", "block": "N4_CROWD_UPROAR", "start": 70.03, "end": 71.8, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Seluruh aula meledak riuh.", "en": "The entire hall erupted in shock.", "words": [{"w": "Seluruh", "s": 70.06, "e": 70.64}, {"w": "aula", "s": 70.64, "e": 70.9}, {"w": "meledak", "s": 70.9, "e": 71.4}, {"w": "riuh.", "s": 71.4, "e": 71.66}]}, {"id": "N4_CROWD_UPROAR_12_p0", "block": "N4_CROWD_UPROAR", "start": 72.14, "end": 73.85, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Ratusan ponsel terangkat.", "en": "Hundreds of phones shot up.", "words": [{"w": "Ratusan", "s": 72.17, "e": 72.71}, {"w": "ponsel", "s": 72.71, "e": 73.15}, {"w": "terangkat.", "s": 73.15, "e": 73.71}]}, {"id": "N4_CROWD_UPROAR_13_p0", "block": "N4_CROWD_UPROAR", "start": 74.21, "end": 75.735, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Semua mata menatap keduanya", "en": "Every eye glared at them", "words": [{"w": "Semua", "s": 74.24, "e": 74.56}, {"w": "mata", "s": 74.56, "e": 74.84}, {"w": "menatap", "s": 74.84, "e": 75.38}, {"w": "keduanya", "s": 75.38, "e": 75.78}]}, {"id": "N4_CROWD_UPROAR_13_p1", "block": "N4_CROWD_UPROAR", "start": 75.75, "end": 77.12, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "penuh jijik.", "en": "in pure disgust.", "words": [{"w": "penuh", "s": 75.78, "e": 76.42}, {"w": "jijik.", "s": 76.42, "e": 76.98}]}, {"id": "N5_TRUTH_FLASH_14_p0", "block": "N5_TRUTH_FLASH", "start": 77.7, "end": 80.705, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Seketika, ingatan empat tahun terakhir", "en": "Instantly, four years of memories", "words": [{"w": "Seketika,", "s": 77.73, "e": 78.41}, {"w": "ingatan", "s": 79.37, "e": 79.77}, {"w": "empat", "s": 79.77, "e": 80.09}, {"w": "tahun", "s": 80.09, "e": 80.29}, {"w": "terakhir", "s": 80.29, "e": 80.75}]}, {"id": "N5_TRUTH_FLASH_14_p1", "block": "N5_TRUTH_FLASH", "start": 80.72, "end": 82.77, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "menghantam Pak Wijaya seperti petir.", "en": "struck Mr. Wijaya like lightning.", "words": [{"w": "menghantam", "s": 80.75, "e": 81.35}, {"w": "Pak", "s": 81.35, "e": 81.53}, {"w": "Wijaya", "s": 81.53, "e": 81.85}, {"w": "seperti", "s": 81.85, "e": 82.11}, {"w": "petir.", "s": 82.11, "e": 82.63}]}, {"id": "N5_TRUTH_FLASH_15_p0", "block": "N5_TRUTH_FLASH", "start": 83.15, "end": 84.52, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Bagas tak pernah mencuri.", "en": "Bagas never stole a cent.", "words": [{"w": "Bagas", "s": 83.18, "e": 83.6}, {"w": "tak", "s": 83.6, "e": 83.74}, {"w": "pernah", "s": 83.74, "e": 83.92}, {"w": "mencuri.", "s": 83.92, "e": 84.38}]}, {"id": "N5_TRUTH_FLASH_16_p0", "block": "N5_TRUTH_FLASH", "start": 84.82, "end": 86.6, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Setiap subuh,", "en": "Every single dawn,", "words": [{"w": "Setiap", "s": 84.85, "e": 86.09}, {"w": "subuh,", "s": 86.09, "e": 86.57}]}, {"id": "N5_TRUTH_FLASH_16_p1", "block": "N5_TRUTH_FLASH", "start": 86.68, "end": 88.265, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "ia menukar balik obat palsu itu", "en": "he secretly swapped the fake pills", "words": [{"w": "ia", "s": 86.71, "e": 86.91}, {"w": "menukar", "s": 86.91, "e": 87.31}, {"w": "balik", "s": 87.31, "e": 87.59}, {"w": "obat", "s": 87.59, "e": 87.83}, {"w": "palsu", "s": 87.83, "e": 88.15}, {"w": "itu", "s": 88.15, "e": 88.31}]}, {"id": "N5_TRUTH_FLASH_16_p2", "block": "N5_TRUTH_FLASH", "start": 88.28, "end": 89.29, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "dengan obat asli...", "en": "back with real medicine...", "words": [{"w": "dengan", "s": 88.31, "e": 88.45}, {"w": "obat", "s": 88.45, "e": 88.75}, {"w": "asli...", "s": 88.75, "e": 89.15}]}, {"id": "N5_TRUTH_FLASH_17_p0", "block": "N5_TRUTH_FLASH", "start": 89.59, "end": 91.48, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "memakai gajinya yang dipotong.", "en": "using his own docked wages.", "words": [{"w": "memakai", "s": 89.62, "e": 90.26}, {"w": "gajinya", "s": 90.26, "e": 90.66}, {"w": "yang", "s": 90.66, "e": 90.82}, {"w": "dipotong.", "s": 90.82, "e": 91.34}]}, {"id": "N5_TRUTH_FLASH_18_p0", "block": "N5_TRUTH_FLASH", "start": 91.86, "end": 93.52, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Setiap pagi di tengah hujan,", "en": "Every morning in the rain,", "words": [{"w": "Setiap", "s": 91.89, "e": 92.47}, {"w": "pagi", "s": 92.47, "e": 92.77}, {"w": "di", "s": 92.77, "e": 92.89}, {"w": "tengah", "s": 92.89, "e": 93.13}, {"w": "hujan,", "s": 93.13, "e": 93.49}]}, {"id": "N5_TRUTH_FLASH_18_p1", "block": "N5_TRUTH_FLASH", "start": 94.1, "end": 95.425, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "ia mengencangkan baut rem", "en": "he tightened the brake bolts", "words": [{"w": "ia", "s": 94.13, "e": 94.27}, {"w": "mengencangkan", "s": 94.27, "e": 94.99}, {"w": "baut", "s": 94.99, "e": 95.25}, {"w": "rem", "s": 95.25, "e": 95.47}]}, {"id": "N5_TRUTH_FLASH_18_p2", "block": "N5_TRUTH_FLASH", "start": 95.44, "end": 97.09, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "agar tuannya tetap hidup.", "en": "just to keep his master alive.", "words": [{"w": "agar", "s": 95.47, "e": 95.93}, {"w": "tuannya", "s": 95.93, "e": 96.27}, {"w": "tetap", "s": 96.27, "e": 96.59}, {"w": "hidup.", "s": 96.59, "e": 96.95}]}, {"id": "N5_TRUTH_FLASH_19_p0", "block": "N5_TRUTH_FLASH", "start": 97.51, "end": 98.868, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Orang yang ia maki", "en": "The man he cursed", "words": [{"w": "Orang", "s": 97.54, "e": 97.998}, {"w": "yang", "s": 97.998, "e": 98.364}, {"w": "ia", "s": 98.364, "e": 98.547}, {"w": "maki", "s": 98.547, "e": 98.913}]}, {"id": "N5_TRUTH_FLASH_19_p1", "block": "N5_TRUTH_FLASH", "start": 98.883, "end": 100.06, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "maling receh...", "en": "as a petty thief...", "words": [{"w": "maling", "s": 98.913, "e": 99.462}, {"w": "receh...", "s": 99.462, "e": 99.92}]}, {"id": "N5_TRUTH_FLASH_20_p0", "block": "N5_TRUTH_FLASH", "start": 100.34, "end": 103.09, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "ternyata penjaga nyawanya setiap hari.", "en": "was saving his life every day.", "words": [{"w": "ternyata", "s": 100.37, "e": 100.93}, {"w": "penjaga", "s": 100.93, "e": 101.49}, {"w": "nyawanya", "s": 101.49, "e": 102.11}, {"w": "setiap", "s": 102.11, "e": 102.65}, {"w": "hari.", "s": 102.65, "e": 102.95}]}, {"id": "N5_WIJAYA_KNEEL_21_p0", "block": "N5_WIJAYA_KNEEL", "start": 103.55, "end": 105.5, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Lutut pengusaha sombong itu lemas.", "en": "The arrogant tycoon's knees gave out.", "words": [{"w": "Lutut", "s": 103.58, "e": 103.92}, {"w": "pengusaha", "s": 103.92, "e": 104.38}, {"w": "sombong", "s": 104.38, "e": 104.74}, {"w": "itu", "s": 104.74, "e": 104.92}, {"w": "lemas.", "s": 104.92, "e": 105.36}]}, {"id": "N5_WIJAYA_KNEEL_22_p0", "block": "N5_WIJAYA_KNEEL", "start": 105.84, "end": 107.454, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Di depan dua ratus tamu,", "en": "Before two hundred guests,", "words": [{"w": "Di", "s": 105.87, "e": 106.041}, {"w": "depan", "s": 106.041, "e": 106.47}, {"w": "dua", "s": 106.47, "e": 106.727}, {"w": "ratus", "s": 106.727, "e": 107.156}, {"w": "tamu,", "s": 107.156, "e": 107.499}]}, {"id": "N5_WIJAYA_KNEEL_22_p1", "block": "N5_WIJAYA_KNEEL", "start": 107.469, "end": 109.61, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Pak Wijaya ambruk berlutut,", "en": "Mr. Wijaya collapsed to his knees,", "words": [{"w": "Pak", "s": 107.499, "e": 107.756}, {"w": "Wijaya", "s": 107.756, "e": 108.27}, {"w": "ambruk", "s": 108.27, "e": 108.784}, {"w": "berlutut,", "s": 108.784, "e": 109.47}]}, {"id": "N5_WIJAYA_KNEEL_23_p0", "block": "N5_WIJAYA_KNEEL", "start": 109.87, "end": 111.92, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "menangis membasahi akta di tangannya.", "en": "weeping onto the deed in his hands.", "words": [{"w": "menangis", "s": 109.9, "e": 110.44}, {"w": "membasahi", "s": 110.44, "e": 110.92}, {"w": "akta", "s": 110.92, "e": 111.26}, {"w": "di", "s": 111.26, "e": 111.4}, {"w": "tangannya.", "s": 111.4, "e": 111.78}]}, {"id": "W2_WIJAYA_WEEP_4_p0", "block": "W2_WIJAYA_WEEP", "start": 112.34, "end": 113.839, "type": "dialog", "speaker": "Pak Wijaya", "raw_speaker": "Pak Wijaya", "dashcam_audio": false, "text": "Bagas... maafkan saya, Gas...", "en": "Bagas... forgive me, Gas...", "words": [{"w": "Bagas...", "s": 112.37, "e": 112.769}, {"w": "maafkan", "s": 112.769, "e": 113.326}, {"w": "saya,", "s": 113.326, "e": 113.645}, {"w": "Gas...", "s": 113.645, "e": 113.884}]}, {"id": "W2_WIJAYA_WEEP_4_p1", "block": "W2_WIJAYA_WEEP", "start": 113.854, "end": 116.071, "type": "dialog", "speaker": "Pak Wijaya", "raw_speaker": "Pak Wijaya", "dashcam_audio": false, "text": "saya mengusir satu-satunya orang", "en": "I threw out the only person", "words": [{"w": "saya", "s": 113.884, "e": 114.203}, {"w": "mengusir", "s": 114.203, "e": 114.841}, {"w": "satu-satunya", "s": 114.841, "e": 115.717}, {"w": "orang", "s": 115.717, "e": 116.116}]}, {"id": "W2_WIJAYA_WEEP_4_p2", "block": "W2_WIJAYA_WEEP", "start": 116.086, "end": 117.85, "type": "dialog", "speaker": "Pak Wijaya", "raw_speaker": "Pak Wijaya", "dashcam_audio": false, "text": "yang menjaga nyawa saya...", "en": "who guarded my life...", "words": [{"w": "yang", "s": 116.116, "e": 116.435}, {"w": "menjaga", "s": 116.435, "e": 116.993}, {"w": "nyawa", "s": 116.993, "e": 117.391}, {"w": "saya...", "s": 117.391, "e": 117.71}]}, {"id": "N6_RENDRA_CLAP_24_p0", "block": "N6_RENDRA_CLAP", "start": 118.686, "end": 122.136, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Tiba-tiba, terdengar tepuk tangan pelan.", "en": "Suddenly, a slow clap echoed.", "words": [{"w": "Tiba-tiba,", "s": 118.716, "e": 119.512}, {"w": "terdengar", "s": 119.512, "e": 120.406}, {"w": "tepuk", "s": 120.406, "e": 120.903}, {"w": "tangan", "s": 120.903, "e": 121.5}, {"w": "pelan.", "s": 121.5, "e": 121.996}]}, {"id": "N6_RENDRA_CLAP_25_p0", "block": "N6_RENDRA_CLAP", "start": 122.496, "end": 124.566, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Rendra maju tanpa rasa takut,", "en": "Rendra stepped forward fearlessly,", "words": [{"w": "Rendra", "s": 122.526, "e": 122.966}, {"w": "maju", "s": 122.966, "e": 123.346}, {"w": "tanpa", "s": 123.346, "e": 123.727}, {"w": "rasa", "s": 123.727, "e": 123.886}, {"w": "takut,", "s": 123.886, "e": 124.426}]}, {"id": "N6_RENDRA_CLAP_26_p0", "block": "N6_RENDRA_CLAP", "start": 124.867, "end": 126.315, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "mengangkat tablet rekam medis", "en": "raising a hospital record tablet", "words": [{"w": "mengangkat", "s": 124.897, "e": 125.459}, {"w": "tablet", "s": 125.459, "e": 125.797}, {"w": "rekam", "s": 125.797, "e": 126.078}, {"w": "medis", "s": 126.078, "e": 126.36}]}, {"id": "N6_RENDRA_CLAP_26_p1", "block": "N6_RENDRA_CLAP", "start": 126.33, "end": 128.356, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "hari wafatnya istri pertama Pak Wijaya.", "en": "from his first wife's passing.", "words": [{"w": "hari", "s": 126.36, "e": 126.585}, {"w": "wafatnya", "s": 126.585, "e": 127.035}, {"w": "istri", "s": 127.035, "e": 127.316}, {"w": "pertama", "s": 127.316, "e": 127.71}, {"w": "Pak", "s": 127.71, "e": 127.879}, {"w": "Wijaya.", "s": 127.879, "e": 128.216}]}, {"id": "R2_RENDRA_TWIST_2_p0", "block": "R2_RENDRA_TWIST", "start": 128.757, "end": 130.19, "type": "dialog", "speaker": "Rendra", "raw_speaker": "Rendra", "dashcam_audio": false, "text": "Lucu sekali, Mas.", "en": "How hilarious, brother.", "words": [{"w": "Lucu", "s": 128.787, "e": 129.232}, {"w": "sekali,", "s": 129.232, "e": 129.901}, {"w": "Mas.", "s": 129.901, "e": 130.235}]}, {"id": "R2_RENDRA_TWIST_2_p1", "block": "R2_RENDRA_TWIST", "start": 130.205, "end": 132.641, "type": "dialog", "speaker": "Rendra", "raw_speaker": "Rendra", "dashcam_audio": false, "text": "Cek rekam medis Mbak Ratna", "en": "Check Ratna's medical file", "words": [{"w": "Cek", "s": 130.235, "e": 130.569}, {"w": "rekam", "s": 130.569, "e": 131.126}, {"w": "medis", "s": 131.126, "e": 131.683}, {"w": "Mbak", "s": 131.683, "e": 132.129}, {"w": "Ratna", "s": 132.129, "e": 132.686}]}, {"id": "R2_RENDRA_TWIST_2_p2", "block": "R2_RENDRA_TWIST", "start": 132.656, "end": 134.201, "type": "dialog", "speaker": "Rendra", "raw_speaker": "Rendra", "dashcam_audio": false, "text": "empat tahun lalu.", "en": "from four years ago.", "words": [{"w": "empat", "s": 132.686, "e": 133.243}, {"w": "tahun", "s": 133.243, "e": 133.8}, {"w": "lalu.", "s": 133.8, "e": 134.246}]}, {"id": "R2_RENDRA_TWIST_2_p3", "block": "R2_RENDRA_TWIST", "start": 134.216, "end": 138.397, "type": "dialog", "speaker": "Rendra", "raw_speaker": "Rendra", "dashcam_audio": false, "text": "Golongan darah sopirmu identik dengannya...", "en": "Your driver shares her exact blood type...", "words": [{"w": "Golongan", "s": 134.246, "e": 135.137}, {"w": "darah", "s": 135.137, "e": 135.694}, {"w": "sopirmu", "s": 135.694, "e": 136.474}, {"w": "identik", "s": 136.474, "e": 137.254}, {"w": "dengannya...", "s": 137.254, "e": 138.257}]}, {"id": "R2_RENDRA_TWIST_3_p0", "block": "R2_RENDRA_TWIST", "start": 138.797, "end": 139.822, "type": "dialog", "speaker": "Rendra", "raw_speaker": "Rendra", "dashcam_audio": false, "text": "dan dia melamar", "en": "and he applied for work", "words": [{"w": "dan", "s": 138.827, "e": 139.166}, {"w": "dia", "s": 139.166, "e": 139.406}, {"w": "melamar", "s": 139.406, "e": 139.867}]}, {"id": "R2_RENDRA_TWIST_3_p1", "block": "R2_RENDRA_TWIST", "start": 139.837, "end": 142.486, "type": "dialog", "speaker": "Rendra", "raw_speaker": "Rendra", "dashcam_audio": false, "text": "persis tujuh hari setelah pemakaman.", "en": "exactly seven days after her funeral.", "words": [{"w": "persis", "s": 139.867, "e": 140.746}, {"w": "tujuh", "s": 140.746, "e": 141.246}, {"w": "hari", "s": 141.246, "e": 141.487}, {"w": "setelah", "s": 141.487, "e": 141.786}, {"w": "pemakaman.", "s": 141.786, "e": 142.346}]}, {"id": "R2_RENDRA_TWIST_4_p0", "block": "R2_RENDRA_TWIST", "start": 142.946, "end": 144.322, "type": "dialog", "speaker": "Rendra", "raw_speaker": "Rendra", "dashcam_audio": false, "text": "Kau benar-benar tak tahu", "en": "Do you truly have no idea", "words": [{"w": "Kau", "s": 142.976, "e": 143.185}, {"w": "benar-benar", "s": 143.185, "e": 143.88}, {"w": "tak", "s": 143.88, "e": 144.089}, {"w": "tahu", "s": 144.089, "e": 144.367}]}, {"id": "R2_RENDRA_TWIST_4_p1", "block": "R2_RENDRA_TWIST", "start": 144.337, "end": 145.897, "type": "dialog", "speaker": "Rendra", "raw_speaker": "Rendra", "dashcam_audio": false, "text": "siapa yang baru kau usir?", "en": "who you just threw out?", "words": [{"w": "siapa", "s": 144.367, "e": 144.714}, {"w": "yang", "s": 144.714, "e": 144.992}, {"w": "baru", "s": 144.992, "e": 145.27}, {"w": "kau", "s": 145.27, "e": 145.479}, {"w": "usir?", "s": 145.479, "e": 145.757}]}, {"id": "N7_RAIN_LOCKET_27_p0", "block": "N7_RAIN_LOCKET", "start": 146.542, "end": 147.382, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Di luar gerbang,", "en": "Outside the mansion gates,", "words": [{"w": "Di", "s": 146.572, "e": 146.792}, {"w": "luar", "s": 146.792, "e": 146.972}, {"w": "gerbang,", "s": 146.972, "e": 147.352}]}, {"id": "N7_RAIN_LOCKET_27_p1", "block": "N7_RAIN_LOCKET", "start": 147.942, "end": 149.052, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "di tengah hujan deras...", "en": "in the pouring rain...", "words": [{"w": "di", "s": 147.972, "e": 148.132}, {"w": "tengah", "s": 148.132, "e": 148.352}, {"w": "hujan", "s": 148.352, "e": 148.552}, {"w": "deras...", "s": 148.552, "e": 148.912}]}, {"id": "N7_RAIN_LOCKET_28_p0", "block": "N7_RAIN_LOCKET", "start": 149.432, "end": 150.942, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Bagas berdiri sendirian.", "en": "Bagas stood all alone.", "words": [{"w": "Bagas", "s": 149.462, "e": 149.922}, {"w": "berdiri", "s": 149.922, "e": 150.282}, {"w": "sendirian.", "s": 150.282, "e": 150.802}]}, {"id": "N7_RAIN_LOCKET_29_p0", "block": "N7_RAIN_LOCKET", "start": 151.382, "end": 153.312, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Tangannya membuka liontin emas tua—", "en": "His hand opened an old gold locket—", "words": [{"w": "Tangannya", "s": 151.412, "e": 151.812}, {"w": "membuka", "s": 151.812, "e": 152.172}, {"w": "liontin", "s": 152.172, "e": 152.612}, {"w": "emas", "s": 152.612, "e": 152.872}, {"w": "tua—", "s": 152.872, "e": 153.172}]}, {"id": "N7_RAIN_LOCKET_30_p0", "block": "N7_RAIN_LOCKET", "start": 153.632, "end": 154.817, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "berisi foto anak kecil", "en": "holding a photo of a little boy", "words": [{"w": "berisi", "s": 153.662, "e": 154.102}, {"w": "foto", "s": 154.102, "e": 154.302}, {"w": "anak", "s": 154.302, "e": 154.522}, {"w": "kecil", "s": 154.522, "e": 154.862}]}, {"id": "N7_RAIN_LOCKET_30_p1", "block": "N7_RAIN_LOCKET", "start": 154.832, "end": 156.742, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "dalam pelukan almarhumah Ibu Ratna.", "en": "in the late Mrs. Ratna's arms.", "words": [{"w": "dalam", "s": 154.862, "e": 155.042}, {"w": "pelukan", "s": 155.042, "e": 155.382}, {"w": "almarhumah", "s": 155.382, "e": 156.062}, {"w": "Ibu", "s": 156.062, "e": 156.242}, {"w": "Ratna.", "s": 156.242, "e": 156.602}]}, {"id": "N7_CLIFFHANGER_31_p0", "block": "N7_CLIFFHANGER", "start": 157.262, "end": 159.132, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Malam itu Pak Wijaya baru sadar...", "en": "That night, Mr. Wijaya realized...", "words": [{"w": "Malam", "s": 157.292, "e": 157.732}, {"w": "itu", "s": 157.732, "e": 157.912}, {"w": "Pak", "s": 157.912, "e": 158.052}, {"w": "Wijaya", "s": 158.052, "e": 158.352}, {"w": "baru", "s": 158.352, "e": 158.572}, {"w": "sadar...", "s": 158.572, "e": 158.992}]}, {"id": "N7_CLIFFHANGER_32_p0", "block": "N7_CLIFFHANGER", "start": 159.472, "end": 160.877, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "yang ia usir seperti pengemis", "en": "the man he cast out like a beggar", "words": [{"w": "yang", "s": 159.502, "e": 159.702}, {"w": "ia", "s": 159.702, "e": 159.862}, {"w": "usir", "s": 159.862, "e": 160.182}, {"w": "seperti", "s": 160.182, "e": 160.422}, {"w": "pengemis", "s": 160.422, "e": 160.922}]}, {"id": "N7_CLIFFHANGER_32_p1", "block": "N7_CLIFFHANGER", "start": 160.892, "end": 162.142, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "bukanlah sopir biasa.", "en": "was no ordinary driver.", "words": [{"w": "bukanlah", "s": 160.922, "e": 161.182}, {"w": "sopir", "s": 161.182, "e": 161.602}, {"w": "biasa.", "s": 161.602, "e": 162.002}]}, {"id": "N7_CLIFFHANGER_33_p0", "block": "N7_CLIFFHANGER", "start": 162.282, "end": 164.115, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "Melainkan satu-satunya keluarga", "en": "He was the only family left", "words": [{"w": "Melainkan", "s": 162.312, "e": 162.906}, {"w": "satu-satunya", "s": 162.906, "e": 163.632}, {"w": "keluarga", "s": 163.632, "e": 164.16}]}, {"id": "N7_CLIFFHANGER_33_p1", "block": "N7_CLIFFHANGER", "start": 164.13, "end": 166.412, "type": "monolog", "speaker": null, "raw_speaker": null, "dashcam_audio": false, "text": "yang dititipkan almarhumah istrinya.", "en": "entrusted by his late wife.", "words": [{"w": "yang", "s": 164.16, "e": 164.424}, {"w": "dititipkan", "s": 164.424, "e": 165.084}, {"w": "almarhumah", "s": 165.084, "e": 165.744}, {"w": "istrinya.", "s": 165.744, "e": 166.272}]}];

export function getActiveCue(t) {
  for (let i = 0; i < SUBTITLE_CUES.length; i++) {
    const c = SUBTITLE_CUES[i];
    if (t >= c.start && t <= c.end) return c;
  }
  return null;
}

export function getActiveSpeaker(t) {
  const c = getActiveCue(t);
  return c && c.type === "dialog" ? c.raw_speaker : null;
}

export function isDashcamPlaybackCue(t) {
  const c = getActiveCue(t);
  return !!(c && c.dashcam_audio);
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
  if (lines.length === 2 && lines[1].length === 1 && lines[0].length >= 3) {
    const moved = lines[0].pop();
    lines[1].unshift(moved);
  }
  return lines;
}

export function drawDramaOverlay(ctx, width, height, t, opts = {}) {
  const s = width / 1080;

  // 1. Subtle cinematic top/bottom scrims
  const vigTop = ctx.createLinearGradient(0, 0, 0, height * 0.22);
  vigTop.addColorStop(0, "rgba(8, 8, 14, 0.56)");
  vigTop.addColorStop(1, "rgba(8, 8, 14, 0)");
  ctx.fillStyle = vigTop;
  ctx.fillRect(0, 0, width, height * 0.22);

  const vigBot = ctx.createLinearGradient(0, height * 0.62, 0, height);
  vigBot.addColorStop(0, "rgba(8, 8, 14, 0)");
  vigBot.addColorStop(0.55, "rgba(8, 8, 14, 0.44)");
  vigBot.addColorStop(1, "rgba(8, 8, 14, 0.74)");
  ctx.fillStyle = vigBot;
  ctx.fillRect(0, height * 0.62, width, height * 0.38);

  // 2. Subtle camera flash burst during crowd scandal uproar!
  if (opts.flashAlpha && opts.flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 255, 255, ${opts.flashAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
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
      let stampSize = st.text.length > 20 ? Math.round(56 * s) : (st.text.length > 14 ? Math.round(66 * s) : Math.round(86 * s));
      ctx.font = `800 ${stampSize}px "Poppins", sans-serif`;
      while (ctx.measureText(st.text).width > width * 0.90 && stampSize > Math.round(36 * s)) {
        stampSize -= 2;
        ctx.font = `800 ${stampSize}px "Poppins", sans-serif`;
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
      ctx.shadowBlur = Math.round(18 * s);
      ctx.shadowOffsetY = Math.round(7 * s);
      ctx.strokeStyle = "#0b0c12";
      ctx.lineWidth = Math.max(7, Math.round(16 * s));
      ctx.strokeText(st.text, 0, 0);
      ctx.fillStyle = st.color;
      ctx.fillText(st.text, 0, 0);
      ctx.restore();
      break;
    }
  }

  // 4. Ending Cliffhanger Blackout Card ("BERSAMBUNG KE PART 3")
  if (t >= 166.49) {
    const p = Math.min(1, (t - 166.49) / 0.45);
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
      ctx.fillText("KE PART 3", 0, 62 * s);

      ctx.font = `700 ${Math.round(33 * s)}px "Poppins", sans-serif`;
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText("Siapa anak kecil di dalam liontin Bagas?", 0, 152 * s);
      ctx.fillStyle = "#fde047";
      ctx.font = `800 ${Math.round(31 * s)}px "Poppins", sans-serif`;
      ctx.fillText("Tulis teorimu di kolom komentar!", 0, 204 * s);
    }
    ctx.restore();
    return;
  }

  // 5. Video-2 SHORT BILINGUAL KARAOKE SUBTITLE (3-6 words + italic EN sub-line)
  const cue = getActiveCue(t);
  if (!cue) return;

  const fontSize = Math.round(52 * s);
  const lineHeight = Math.round(fontSize * 1.22);
  const maxTextWidth = width * 0.85;
  const baseCenterY = height * 0.725;

  const age = Math.max(0, t - cue.start);
  const pop = age < 0.07 ? 0.92 + (age / 0.07) * 0.08 : 1.0;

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
  const totalMainH = lines.length * lineHeight;
  const enGap = cue.en ? Math.round(36 * s) : 0;
  const firstLineY = baseCenterY - (totalMainH + enGap) * 0.5 + lineHeight * 0.5;

  // SOP README.md 5A: Dark speaker badge ONLY on Dialog / Nama cues (NO badge on Monolog!)
  if (cue.type === "dialog" && cue.speaker) {
    ctx.save();
    const badgeFont = Math.round(25 * s);
    ctx.font = `800 ${badgeFont}px "Poppins", sans-serif`;
    const label = cue.speaker.toUpperCase();
    const tw = ctx.measureText(label).width;
    const bw = tw + 44 * s;
    const bh = 44 * s;
    const bx = width * 0.5 - bw * 0.5;
    const by = firstLineY - lineHeight * 0.5 - bh - 14 * s;

    ctx.fillStyle = cue.dashcam_audio ? "rgba(28, 12, 18, 0.94)" : "rgba(14, 16, 24, 0.92)";
    ctx.strokeStyle = cue.dashcam_audio
      ? "rgba(239, 68, 68, 0.85)"
      : (cue.raw_speaker === "Bu Clara"
          ? "rgba(244, 63, 94, 0.72)"
          : (cue.raw_speaker === "Rendra" ? "rgba(52, 211, 153, 0.72)" : "rgba(234, 179, 8, 0.72)"));
    ctx.lineWidth = Math.max(2, Math.round(3 * s));
    const r = 11 * s;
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

    ctx.fillStyle = cue.dashcam_audio ? "#fecaca" : "#f1f5f9";
    ctx.textAlign = "center";
    ctx.fillText(label, width * 0.5, by + bh * 0.52);
    ctx.restore();
  }

  // Indonesian Main Lines (Karaoke Coral-Red / Gold highlight!)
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
      ctx.shadowColor = "rgba(0, 0, 0, 0.88)";
      ctx.shadowBlur = Math.round(14 * s);
      ctx.shadowOffsetY = Math.round(5 * s);
      ctx.strokeStyle = "#0b0c12";
      ctx.lineWidth = Math.max(5, Math.round(14 * s));
      ctx.strokeText(wObj.w, wx, ly);
      ctx.restore();

      ctx.strokeStyle = "#0b0c12";
      ctx.lineWidth = Math.max(5, Math.round(14 * s));
      ctx.strokeText(wObj.w, wx, ly);

      ctx.fillStyle = isActive ? activeColor : "#FFFFFF";
      ctx.fillText(wObj.w, wx, ly);

      wx += widths[wi] + spaceW;
    }
  }

  // Video-2 Signature Small Italic English Sub-Caption Underneath!
  if (cue.en) {
    const enY = firstLineY + (lines.length - 1) * lineHeight + Math.round(48 * s);
    let enSize = Math.round(27 * s);
    ctx.font = `italic 700 ${enSize}px "Poppins", sans-serif`;
    while (ctx.measureText(cue.en).width > width * 0.86 && enSize > Math.round(20 * s)) {
      enSize -= 1;
      ctx.font = `italic 700 ${enSize}px "Poppins", sans-serif`;
    }
    ctx.textAlign = "center";
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.90)";
    ctx.shadowBlur = Math.round(8 * s);
    ctx.shadowOffsetY = Math.round(3 * s);
    ctx.strokeStyle = "#090a0f";
    ctx.lineWidth = Math.max(3, Math.round(7.5 * s));
    ctx.strokeText(cue.en, width * 0.5, enY);
    ctx.restore();

    ctx.strokeStyle = "#090a0f";
    ctx.lineWidth = Math.max(3, Math.round(7.5 * s));
    ctx.strokeText(cue.en, width * 0.5, enY);

    ctx.fillStyle = "rgba(241, 245, 249, 0.95)";
    ctx.fillText(cue.en, width * 0.5, enY);
  }

  ctx.restore();
}

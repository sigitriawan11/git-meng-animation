/**
 * subtitles.js — Frame-Accurate Subtitle Data & Poppins ExtraBold Canvas Renderer (EP03)
 * Episode 03: "Nambal 1 Retakan Aspal -> Proyek Jalan Abadi" (67.0s)
 * Format: 9:16 Reels / TikTok / YouTube Shorts (Full Monolog — ABT Berantai)
 * - Font: Poppins ExtraBold (800), crisp white fill + bold dark outline + soft drop shadow
 * - Position: Lower-middle safe zone (~71.5% frame height) clear of TikTok/Reels bottom UI
 * - Speaker Badge: Disabled for pure monolog per README.md rules
 */

export const DURATION = 67.0;

export const SUBTITLE_CUES = [
  // Beat 1 — Retakan Aspal 30 Senti (0.00 - 8.40)
  { start: 0.00, end: 2.96, type: "monolog", speaker: null, text: "Begini jadinya kalau ada retakan aspal" },
  { start: 2.96, end: 6.20, type: "monolog", speaker: null, text: "cuma 30 senti di depan rumah Dadang." },
  { start: 6.50, end: 8.38, type: "monolog", speaker: null, text: "Awalnya cuma retakan kecil," },

  // Beat 2 — Tim Proyek Pasang Pagar Seng & Ngebor Aspal (8.68 - 14.25)
  { start: 8.68, end: 11.42, type: "monolog", speaker: null, text: "tapi besoknya datang tim proyek" },
  { start: 11.42, end: 14.25, type: "monolog", speaker: null, text: "langsung pasang pagar seng dan ngebor aspal." },

  // Beat 3 — Seminggu Kemudian Dicor Mulus Mengilap (14.66 - 18.90)
  { start: 14.66, end: 16.75, type: "monolog", speaker: null, text: "Seminggu kemudian, jalan selesai" },
  { start: 16.75, end: 18.90, type: "monolog", speaker: null, text: "dicor mulus sampai mengilap!" },

  // Beat 4 — Besok Paginya Tim Lain Bongkar Pasang Pipa Air (19.16 - 24.62)
  { start: 19.16, end: 21.86, type: "monolog", speaker: null, text: "Tapi besok paginya, tim lain datang" },
  { start: 21.86, end: 24.62, type: "monolog", speaker: null, text: "bongkar lagi buat pasang pipa air!" },

  // Beat 5 — Baru Ditutup Rapi, Digali Lagi Tarik Kabel (25.34 - 30.92)
  { start: 25.34, end: 27.20, type: "monolog", speaker: null, text: "Baru aja ditutup rapi, eh," },
  { start: 27.32, end: 30.92, type: "monolog", speaker: null, text: "minggu depannya digali lagi buat narik kabel bawah tanah!" },

  // Beat 6 — Eskalasi Kawah Proyek Bertingkat + Crane Raksasa (31.10 - 44.55)
  { start: 31.10, end: 33.80, type: "monolog", speaker: null, text: "Gara-gara gak pernah janjian, tiap dibongkar," },
  { start: 33.90, end: 37.10, type: "monolog", speaker: null, text: "galiannya makin dalam, alat beratnya makin raksasa," },
  { start: 37.38, end: 41.36, type: "monolog", speaker: null, text: "sampai retakan 30 senti berubah jadi kawah proyek bertingkat" },
  { start: 41.48, end: 44.55, type: "monolog", speaker: null, text: "lengkap sama crane raksasa di depan rumah Dadang!" },

  // Beat 7 — Setelah 5 Tahun Selesai & Diresmikan Gunting Pita (45.10 - 54.30)
  { start: 45.10, end: 48.52, type: "monolog", speaker: null, text: "Akhirnya, setelah 5 tahun, jalan selesai total" },
  { start: 48.52, end: 51.18, type: "monolog", speaker: null, text: "dan diresmikan meriah pakai gunting pita." },
  { start: 51.72, end: 54.30, type: "monolog", speaker: null, text: "Dadang terharu akhirnya bisa lewat dengan tenang." },

  // Beat 8 — Mobil Melintas, Retak Lagi, 3 Detik Tahap 2! (54.72 - 65.72)
  { start: 54.72, end: 57.62, type: "monolog", speaker: null, text: "Tapi pas mobil pertama melintas..." },
  { start: 57.92, end: 61.12, type: "monolog", speaker: null, text: "aspalnya langsung retak lagi di titik yang persis sama!" },
  { start: 61.42, end: 64.32, type: "monolog", speaker: null, text: "Dan dalam 3 detik, pagar proyek tahap dua" },
  { start: 64.42, end: 65.78, type: "monolog", speaker: null, text: "langsung berdiri lagi!" },
];

export function getActiveCue(t) {
  for (let i = 0; i < SUBTITLE_CUES.length; i++) {
    const c = SUBTITLE_CUES[i];
    if (t >= c.start && t <= c.end) return c;
  }
  return null;
}

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/**
 * Renders crisp Poppins ExtraBold subtitles directly onto the 9:16 composite canvas
 * so burned-in subtitles are 100% captured inside Browser GPU Export Video.
 */
export function drawSubtitleOverlay(ctx, width, height, t) {
  const cue = getActiveCue(t);
  if (!cue) return;

  const s = width / 1080;
  const fontSize = Math.round(54 * s);
  const lineHeight = Math.round(fontSize * 1.24);
  const maxTextWidth = width * 0.86;
  const baseCenterY = height * 0.715;

  const age = Math.max(0, t - cue.start);
  const pop = age < 0.08 ? 0.92 + (age / 0.08) * 0.08 : 1.0;

  ctx.save();
  ctx.translate(width * 0.5, baseCenterY);
  ctx.scale(pop, pop);
  ctx.translate(-width * 0.5, -baseCenterY);

  ctx.font = `800 ${fontSize}px "Poppins", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  const lines = wrapLines(ctx, cue.text, maxTextWidth);
  const totalTextH = lines.length * lineHeight;
  const firstLineY = baseCenterY - totalTextH * 0.5 + lineHeight * 0.5;

  for (let i = 0; i < lines.length; i++) {
    const ly = firstLineY + i * lineHeight;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.78)";
    ctx.shadowBlur = Math.round(14 * s);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.round(5 * s);
    ctx.strokeStyle = "#111218";
    ctx.lineWidth = Math.max(5, Math.round(12 * s));
    ctx.strokeText(lines[i], width * 0.5, ly);
    ctx.restore();

    ctx.strokeStyle = "#0F1016";
    ctx.lineWidth = Math.max(5, Math.round(12 * s));
    ctx.strokeText(lines[i], width * 0.5, ly);

    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(lines[i], width * 0.5, ly);
  }

  ctx.restore();
}

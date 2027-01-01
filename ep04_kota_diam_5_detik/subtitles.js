/**
 * subtitles.js — Frame-Accurate Subtitle Data & Poppins ExtraBold Canvas Renderer (EP04)
 * Episode 04: "Di Kota Ini: Diam 5 Detik, Langsung Jadi Fasilitas Umum" (83.2s)
 * Format: 9:16 Reels / TikTok / YouTube Shorts (Full Monolog — Debut Karakter Blocky 3D)
 * - Font: Poppins ExtraBold (800), crisp white fill + bold dark outline + soft drop shadow
 * - Position: Lower-middle safe zone (~71.5% frame height) clear of TikTok/Reels bottom UI
 * - Speaker Badge: Disabled for pure monolog per README.md rules
 */

export const DURATION = 83.2;

export const SUBTITLE_CUES = [
  // Beat 1 — Aturan Kota & Semua Warga Lari (0.00 - 14.30)
  { start: 0.00, end: 3.45, type: "monolog", speaker: null, text: "Di kota ini, ada satu aturan paling aneh di dunia:" },
  { start: 3.90, end: 6.48, type: "monolog", speaker: null, text: "dilarang diam di tempat lebih dari lima detik!" },
  { start: 7.00, end: 10.75, type: "monolog", speaker: null, text: "Makanya, setiap pagi semua warga makan sambil lari," },
  { start: 10.95, end: 14.22, type: "monolog", speaker: null, text: "ngopi sambil lari, bahkan ngobrol pun sambil lari di tempat." },

  // Beat 2 — Raka Lupa Aturan & Berhenti 6 Detik (14.70 - 21.40)
  { start: 14.72, end: 19.05, type: "monolog", speaker: null, text: "Tapi pagi itu, Raka lupa aturan dan berhenti enam detik di trotoar..." },
  { start: 19.38, end: 21.38, type: "monolog", speaker: null, text: "cuma buat nyari kunci motor di kantongnya." },

  // Beat 3 — Raka Jadi Tiang Lampu Jalan Build 1-per-1 (21.82 - 33.40)
  { start: 21.84, end: 25.30, type: "monolog", speaker: null, text: "Begitu hitungan habis, pondasi beton langsung mengecor kakinya," },
  { start: 25.56, end: 29.36, type: "monolog", speaker: null, text: "tiang baja naik di punggungnya, lampu menyala di atas kepala—" },
  { start: 29.94, end: 33.38, type: "monolog", speaker: null, text: "dalam tiga detik, Raka resmi jadi tiang lampu jalan!" },

  // Beat 4 — Bu Sari Jadi Halte Bus Build 1-per-1 (33.85 - 48.18)
  { start: 33.86, end: 36.88, type: "monolog", speaker: null, text: "Di seberang jalan, Bu Sari ikut berhenti enam detik" },
  { start: 36.88, end: 39.10, type: "monolog", speaker: null, text: "gara-gara bingung mau masak apa hari ini." },
  { start: 39.54, end: 44.52, type: "monolog", speaker: null, text: "Seketika lantai keramik, rangka baja, atap, dan bangku besi berdiri mengelilinginya..." },
  { start: 44.68, end: 48.16, type: "monolog", speaker: null, text: "jadi Halte Bus resmi lengkap sama penumpang yang langsung nunggu!" },

  // Beat 5 — Bima Ojol Jadi Lampu Merah (48.50 - 56.35)
  { start: 48.52, end: 51.78, type: "monolog", speaker: null, text: "Bahkan Bima si abang ojol yang berhenti ngecek peta di perempatan..." },
  { start: 51.98, end: 56.32, type: "monolog", speaker: null, text: "langsung dipasangi lampu merah di atas helmnya, dan semua mobil langsung patuh berhenti!" },

  // Beat 6 — Pak Wali Lupa Teks -> Tugu Marmer Air Mancur (56.78 - 69.42)
  { start: 56.80, end: 61.06, type: "monolog", speaker: null, text: "Puncaknya, Pak Wali naik podium membanggakan kota paling produktif di dunia..." },
  { start: 61.22, end: 63.84, type: "monolog", speaker: null, text: "tapi malah diam enam detik karena lupa teks pidatonya!" },
  { start: 64.22, end: 69.40, type: "monolog", speaker: null, text: "Detik itu juga, podiumnya langsung tumbuh jadi tugu marmer raksasa lengkap sama kolam air mancur!" },

  // Beat 7 — Twist Golden Hour & Punchline Raka (69.85 - 82.65)
  { start: 69.86, end: 72.64, type: "monolog", speaker: null, text: "Sekarang separuh warga sudah berubah jadi fasilitas umum—" },
  { start: 72.90, end: 77.08, type: "monolog", speaker: null, text: "anehnya, kota malah rapi, terang, bebas macet, dan nol anggaran!" },
  { start: 77.88, end: 80.02, type: "monolog", speaker: null, text: "Raka si tiang lampu cuma senyum pasrah..." },
  { start: 80.28, end: 82.68, type: "monolog", speaker: null, text: "minimal bulan ini nggak perlu bayar kontrakan!" },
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
  const fontSize = Math.round(52 * s);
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

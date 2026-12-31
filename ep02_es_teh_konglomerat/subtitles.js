/**
 * subtitles.js — Frame-Accurate Subtitle Data & Poppins ExtraBold Canvas Renderer (EP02)
 * Format: 9:16 Reels / TikTok / YouTube Shorts (Full Monolog — ABT Berantai)
 * - Font: Poppins ExtraBold (800), crisp white fill + bold dark outline + soft drop shadow
 * - Position: Lower-middle safe zone (~71.5% frame height) clear of TikTok/Reels bottom UI
 * - Speaker Badge: Disabled for pure monolog per README.md rules (only dialog shows muted badge)
 */

export const DURATION = 67.0;

export const SUBTITLE_CUES = [
  // Beat 1 — Hook & AND (0.00 - 5.24)
  { start: 0.00, end: 2.15, type: "monolog", speaker: null, text: "Begini jadinya kalau Dadang nekat" },
  { start: 2.28, end: 5.30, type: "monolog", speaker: null, text: "jualan es teh 3 ribuan sampai bikin heboh!" },

  // Beat 2 — BUT 1 -> THEREFORE 1: Meja Lipat -> Gerobak Ber-AC (6.30 - 16.75)
  { start: 6.30, end: 8.78, type: "monolog", speaker: null, text: "Awalnya cuma modal meja lipat dan termos." },
  { start: 9.05, end: 11.72, type: "monolog", speaker: null, text: "Tapi cuaca panas bikin esnya cepat cair." },
  { start: 12.08, end: 14.68, type: "monolog", speaker: null, text: "Akhirnya, Dadang modif gerobak pakai kulkas mini" },
  { start: 14.68, end: 16.75, type: "monolog", speaker: null, text: "dan aki truk biar ber-AC!" },

  // Beat 3 — BUT 2 -> THEREFORE 2: Viral & Antrean -> Pabrik Conveyor (17.65 - 27.35)
  { start: 17.65, end: 19.95, type: "monolog", speaker: null, text: "Es tehnya langsung viral!" },
  { start: 20.08, end: 22.70, type: "monolog", speaker: null, text: "Tapi antrean membludak sampai tangannya kram ngaduk." },
  { start: 23.02, end: 25.22, type: "monolog", speaker: null, text: "Akhirnya, dia rakit mesin dispenser raksasa" },
  { start: 25.36, end: 27.35, type: "monolog", speaker: null, text: "plus ban berjalan otomatis kayak pabrik!" },

  // Beat 4 — BUT 3 -> THEREFORE 3: 10 Saingan Rp2.000 -> Pipa PDET Bawah Tanah (28.20 - 40.65)
  { start: 28.20, end: 29.80, type: "monolog", speaker: null, text: "Omzetnya meledak!" },
  { start: 30.40, end: 33.60, type: "monolog", speaker: null, text: "Tapi muncul 10 saingan jual 2 ribuan segede ember." },
  { start: 33.98, end: 35.32, type: "monolog", speaker: null, text: "Dadang gak kalah akal:" },
  { start: 35.42, end: 36.82, type: "monolog", speaker: null, text: "dia gali trotoar," },
  { start: 37.00, end: 39.15, type: "monolog", speaker: null, text: "pasang pipa es teh kayak PDAM" },
  { start: 39.28, end: 40.65, type: "monolog", speaker: null, text: "langsung ke keran rumah warga!" },

  // Beat 5 — BUT 4 -> THEREFORE 4: Stok Ludes -> Menara Es Teh Raksasa (41.45 - 52.25)
  { start: 41.45, end: 43.68, type: "monolog", speaker: null, text: "Saingannya langsung bangkrut!" },
  { start: 43.80, end: 46.32, type: "monolog", speaker: null, text: "Tapi stok teh dan es sekota ikut ludes." },
  { start: 46.62, end: 48.78, type: "monolog", speaker: null, text: "Akhirnya, Dadang sulap gedung pencakar langit" },
  { start: 48.90, end: 50.24, type: "monolog", speaker: null, text: "jadi Menara Es Teh Raksasa," },
  { start: 50.34, end: 52.22, type: "monolog", speaker: null, text: "lengkap sama kebun teh di atapnya!" },

  // Beat 6 — TWIST KLIMAKS: Konglomerat -> Demo Tukang Galon & Petugas Pajak (53.20 - 65.70)
  { start: 53.20, end: 55.25, type: "monolog", speaker: null, text: "Dadang resmi jadi konglomerat!" },
  { start: 55.80, end: 57.42, type: "monolog", speaker: null, text: "Tapi pas santai di puncak menara," },
  { start: 57.54, end: 59.56, type: "monolog", speaker: null, text: "ratusan tukang galon demo besar-besaran," },
  { start: 59.88, end: 61.65, type: "monolog", speaker: null, text: "plus petugas pajak ngeblokir gerbang!" },
  { start: 62.15, end: 63.74, type: "monolog", speaker: null, text: "Niat jualan 3 ribuan," },
  { start: 63.94, end: 65.85, type: "monolog", speaker: null, text: "malah bikin krisis air sekota!" },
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
 * so burned-in subtitles are 100% captured inside Browser GPU Export Video!
 */
export function drawSubtitleOverlay(ctx, width, height, t) {
  const cue = getActiveCue(t);
  if (!cue) return;

  const s = width / 1080;
  const fontSize = Math.round(54 * s);
  const lineHeight = Math.round(fontSize * 1.24);
  const maxTextWidth = width * 0.86;
  const baseCenterY = height * 0.715; // lower-middle safe zone

  // Subtle snappy pop-in scale for ABT kinetic readability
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

    // Soft readability drop shadow
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.78)";
    ctx.shadowBlur = Math.round(14 * s);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.round(5 * s);
    ctx.strokeStyle = "#111218";
    ctx.lineWidth = Math.max(5, Math.round(12 * s));
    ctx.strokeText(lines[i], width * 0.5, ly);
    ctx.restore();

    // Crisp dark outline + bright white fill
    ctx.strokeStyle = "#0F1016";
    ctx.lineWidth = Math.max(5, Math.round(12 * s));
    ctx.strokeText(lines[i], width * 0.5, ly);

    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(lines[i], width * 0.5, ly);
  }

  ctx.restore();
}

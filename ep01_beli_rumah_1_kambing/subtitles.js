/**
 * subtitles.js — Frame-Accurate Subtitle Data & Poppins ExtraBold Canvas Renderer
 * Format: 9:16 Reels / TikTok / YouTube Shorts
 * - Font: Poppins ExtraBold (800), white fill + bold dark outline + subtle shadow
 * - Position: Lower-middle safe zone (~72% frame height) so Reels/TikTok bottom UI never covers text
 * - Dialogue Speaker Badge: Muted dark colored pill directly above dialogue lines (NEVER on Monolog!)
 */

export const DURATION = 120.25;

// Muted, non-bright badge palette (strictly per user spec: "badge berwarna tidak terang")
export const SPEAKER_BADGES = {
  Dadang: { bg: "#2A4D44", border: "#4E8275", text: "#ECF7F4" },
  "Aki Jebul": { bg: "#3F2A52", border: "#6E4F8A", text: "#F4EEFA" },
  Polisi: { bg: "#213652", border: "#466894", text: "#ECF3FC" },
  Penjaga: { bg: "#4F3D2B", border: "#7D644B", text: "#FAF2E8" },
};

// Synchronized directly against beli-rumah-cuma-pake-1-kambing.wav (silencedetect + audio review)
export const SUBTITLE_CUES = [
  { start: 0.00, end: 2.75, type: "monolog", speaker: null, text: "Beli rumah cuma pake 1 kambing?!" },
  { start: 2.90, end: 5.80, type: "monolog", speaker: null, text: "Kali ini si Dadang, orang yang kurang mampu," },
  { start: 5.80, end: 8.38, type: "monolog", speaker: null, text: "ingin mewujudkan mimpinya." },

  { start: 8.80, end: 11.68, type: "dialog", speaker: "Dadang", text: "Weh, kebetulan ada tanah kosong nih!" },
  { start: 12.35, end: 16.38, type: "dialog", speaker: "Dadang", text: "Kira-kira kalau gua bangun rumah di sini, bisa nggak ya?" },

  { start: 16.72, end: 19.98, type: "monolog", speaker: null, text: "Si Dadang mengambil handphone di tangannya," },
  { start: 20.05, end: 21.92, type: "monolog", speaker: null, text: "ingin nelpon dukun!" },

  { start: 22.30, end: 24.04, type: "dialog", speaker: "Dadang", text: "Halo Ki, bisa ke saya sekarang?" },
  { start: 24.10, end: 25.42, type: "dialog", speaker: "Dadang", text: "Saya mau bikin rumah!" },

  { start: 25.75, end: 28.82, type: "monolog", speaker: null, text: "Tidak lama kemudian, dukunnya dateng." },
  { start: 29.15, end: 31.60, type: "monolog", speaker: null, text: "Namanya... Aki Jebul." },
  { start: 32.25, end: 35.02, type: "monolog", speaker: null, text: "Menurut Dadang, dia dukun paling sakti." },

  { start: 35.45, end: 38.12, type: "dialog", speaker: "Aki Jebul", text: "Kamu mau bayar pake apa?" },

  { start: 38.60, end: 41.20, type: "dialog", speaker: "Dadang", text: "Saya... nggak punya uang, Ki." },
  { start: 41.70, end: 43.45, type: "dialog", speaker: "Dadang", text: "Tapi saya ada kambing." },
  { start: 44.15, end: 45.18, type: "dialog", speaker: "Dadang", text: "Pake kambing aja ya?" },

  { start: 45.50, end: 49.25, type: "monolog", speaker: null, text: "Aki Jebul langsung merapalkan mantra untuk bangun rumah si Dadang," },
  { start: 49.45, end: 50.95, type: "monolog", speaker: null, text: "satu per satu ruangan." },
  { start: 51.18, end: 52.22, type: "monolog", speaker: null, text: "Mulai dari garasinya," },
  { start: 52.42, end: 54.45, type: "monolog", speaker: null, text: "langsung membuat ruang tamu dan kamarnya," },
  { start: 54.62, end: 55.60, type: "monolog", speaker: null, text: "serta dapurnya." },
  { start: 55.82, end: 58.28, type: "monolog", speaker: null, text: "Tinggal atapnya deh, biar si Dadang nggak kepanasan!" },

  { start: 58.70, end: 61.82, type: "dialog", speaker: "Dadang", text: "Makasih Ki! Ini... kambingnya!" },

  { start: 62.20, end: 67.18, type: "monolog", speaker: null, text: "Aki Jebul langsung ambil kambingnya, lalu berjalan pergi menjauh." },
  { start: 67.35, end: 70.25, type: "monolog", speaker: null, text: "Dan Dadang akhirnya punya rumah baru," },
  { start: 70.60, end: 72.55, type: "monolog", speaker: null, text: "dan langsung ke rumah barunya." },

  { start: 72.95, end: 74.92, type: "monolog", speaker: null, text: "Setelah 24 jam di rumah," },
  { start: 75.35, end: 76.42, type: "monolog", speaker: null, text: "Dadang bosan," },
  { start: 76.70, end: 78.15, type: "monolog", speaker: null, text: "lalu ia keluar rumah." },

  { start: 78.52, end: 82.05, type: "dialog", speaker: "Polisi", text: "Kamu saya tangkap karena membuat rumah ilegal!" },

  { start: 82.45, end: 86.45, type: "monolog", speaker: null, text: "Akhirnya rumah dijual sama negara." },
  { start: 87.30, end: 92.42, type: "monolog", speaker: null, text: "Dadang sedih, karena baru 1 hari mimpinya terwujudkan." },

  { start: 92.82, end: 95.32, type: "monolog", speaker: null, text: "Aki Jebul merasa senang dapat kambing," },
  { start: 95.35, end: 98.15, type: "monolog", speaker: null, text: "karena dia punya mantra menggandakan kambing!" },
  { start: 98.18, end: 102.25, type: "monolog", speaker: null, text: "Makanya satu per satu kambing digandakan sampai 10." },

  { start: 102.60, end: 105.90, type: "monolog", speaker: null, text: "Akhirnya Aki Jebul balik lagi ke rumah Dadang," },
  { start: 106.20, end: 108.38, type: "monolog", speaker: null, text: "bawa 10 kambing yang tadi!" },

  { start: 108.75, end: 111.55, type: "dialog", speaker: "Aki Jebul", text: "Pak, saya mau beli rumahnya." },
  { start: 112.05, end: 114.02, type: "dialog", speaker: "Penjaga", text: "Mau bayar pake apa, Ki?" },
  { start: 114.48, end: 117.75, type: "dialog", speaker: "Aki Jebul", text: "Nih Pak, pakai 10 kambing saya!" },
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

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Renders crisp Poppins ExtraBold subtitles directly onto the 9:16 composite canvas
 * so burned-in subtitles are 100% captured inside Export Video!
 */
export function drawSubtitleOverlay(ctx, width, height, t) {
  const cue = getActiveCue(t);
  if (!cue) return;

  // Pop-in micro-animation over first 0.10s of each cue
  const enter = Math.min(1, (t - cue.start) / 0.10);
  const easeOut = 1 - Math.pow(1 - enter, 3);
  const scale = 0.94 + 0.06 * easeOut;

  const fontSize = Math.round(width * 0.056); // ~60px at 1080w, ~40px at 720w
  const lineHeight = Math.round(fontSize * 1.24);
  const maxTextWidth = width * 0.84;

  // Lower-middle safe zone (~71.5% height) — safely above Reels/TikTok/Shorts captions & buttons!
  const anchorY = Math.round(height * 0.715);

  ctx.save();
  ctx.translate(width * 0.5, anchorY);
  ctx.scale(scale, scale);

  ctx.font = `800 ${fontSize}px "Poppins", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";

  const lines = wrapLines(ctx, cue.text, maxTextWidth);
  const totalTextH = lines.length * lineHeight;
  const startY = -totalTextH * 0.5 + lineHeight * 0.5;

  // Optional Muted Dark Speaker Badge strictly above Dialogue lines!
  if (cue.type === "dialog" && cue.speaker) {
    const style = SPEAKER_BADGES[cue.speaker] || { bg: "#2E3744", border: "#556478", text: "#F1F5F9" };
    const badgeFontSize = Math.round(width * 0.031);
    ctx.save();
    ctx.font = `800 ${badgeFontSize}px "Poppins", sans-serif`;
    const label = cue.speaker.toUpperCase();
    const tw = ctx.measureText(label).width;
    const padX = Math.round(badgeFontSize * 0.85);
    const badgeW = tw + padX * 2;
    const badgeH = Math.round(badgeFontSize * 1.72);
    const badgeX = -badgeW * 0.5;
    const badgeY = startY - lineHeight * 0.62 - badgeH - Math.round(width * 0.014);

    // Subtle elevation shadow under badge
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, Math.round(badgeH * 0.34));
    ctx.fillStyle = style.bg;
    ctx.fill();

    ctx.shadowColor = "transparent";
    ctx.lineWidth = Math.max(2, Math.round(width * 0.0028));
    ctx.strokeStyle = style.border;
    ctx.stroke();

    ctx.fillStyle = style.text;
    ctx.fillText(label, 0, badgeY + badgeH * 0.52);
    ctx.restore();
  }

  // Draw Poppins ExtraBold Subtitle Lines with bold dark outline & crisp contrast
  const strokeW = Math.max(6, Math.round(fontSize * 0.2));
  for (let i = 0; i < lines.length; i++) {
    const ly = startY + i * lineHeight;
    // Soft grounded drop shadow
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
    ctx.shadowBlur = Math.round(fontSize * 0.28);
    ctx.shadowOffsetY = Math.round(fontSize * 0.08);
    ctx.lineWidth = strokeW;
    ctx.strokeStyle = "#111318";
    ctx.strokeText(lines[i], 0, ly);
    ctx.restore();

    // Crisp bright fill (warm off-white for Monolog, crisp white for Dialog)
    ctx.fillStyle = cue.type === "dialog" ? "#FFFFFF" : "#FFF8E7";
    ctx.fillText(lines[i], 0, ly);
  }

  ctx.restore();
}

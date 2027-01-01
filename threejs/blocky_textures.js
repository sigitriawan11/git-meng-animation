/**
 * blocky_textures.js — Procedural High-DPI Comedy Face Expressions (w/ Auto-Blink)
 * and PBR Indonesian Outfit Textures for CharacterBlocky3D (Chibi Blocky Beveled).
 *
 * Designed so every CanvasTexture converts cleanly to embedded PNG inside GLTFExporter (.glb)!
 */

import * as THREE from "three";

const texCache = new Map();

function cachedTex(key, builder, { srgb = true, repeat = [1, 1] } = {}) {
  if (texCache.has(key)) return texCache.get(key);
  const canvas = builder();
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 8;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

// ============================================================================
// 1. EXPRESSIVE COMEDY FACES (8 Expressions + Blink — Transparent Alpha Overlay!)
// ============================================================================

export const FACE_LIST = [
  { id: "senang", label: "Senang Ceria" },
  { id: "smirk", label: "Santuy Smirk" },
  { id: "kaget", label: "Kaget Melongo" },
  { id: "bingung", label: "Bingung Loading" },
  { id: "emosi", label: "Emosi Ngomel" },
  { id: "sedih", label: "Sedih Mewek" },
  { id: "ngakak", label: "Ngakak Parah" },
  { id: "julid", label: "Julid Datar" },
];

export const SKIN_TONES = [
  { id: "warm_tan", label: "Sawo Cerah", hex: "#f2c197" },
  { id: "sawo_matang", label: "Sawo Matang", hex: "#d99b6c" },
  { id: "fair_warm", label: "Kuning Langsat", hex: "#f7d4b2" },
  { id: "deep_tan", label: "Eksotis Gelap", hex: "#b8794c" },
];

function drawFaceCanvas(expression, blinking = false) {
  const w = 512;
  const h = 512;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, w, h);

  const INK = "#1b171b";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const drawBlush = (alpha = 0.28) => {
    for (const cx of [122, 390]) {
      const g = ctx.createRadialGradient(cx, 318, 6, cx, 318, 46);
      g.addColorStop(0, `rgba(244, 114, 114, ${alpha})`);
      g.addColorStop(1, "rgba(244, 114, 114, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, 318, 46, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawCuteNose = () => {
    ctx.strokeStyle = "rgba(135, 78, 44, 0.55)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(256, 286, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  };

  const drawStandardEye = (cx, cy, rX = 38, rY = 48, pupilScale = 0.6, lookX = 0, lookY = 0) => {
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rX, rY, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(cx + lookX, cy + lookY + 3, rX * pupilScale, rY * pupilScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx + lookX - rX * 0.22, cy + lookY - rY * 0.24, Math.max(7, rX * 0.25), 0, Math.PI * 2);
    ctx.fill();
  };

  const drawBlinkEyes = () => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 15;
    for (const cx of [162, 350]) {
      ctx.beginPath();
      ctx.moveTo(cx - 40, 232);
      ctx.quadraticCurveTo(cx, 260, cx + 40, 232);
      ctx.stroke();
    }
  };

  // --- EYES & EYEBROWS ---
  if (blinking && expression !== "ngakak") {
    drawBlinkEyes();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 17;
    for (const [cx, dir] of [[162, -1], [350, 1]]) {
      ctx.beginPath();
      ctx.moveTo(cx - 40, 152);
      ctx.quadraticCurveTo(cx, 136, cx + 40, 152 + (expression === "emosi" ? -dir * 18 : 0));
      ctx.stroke();
    }
  } else if (expression === "senang") {
    drawStandardEye(162, 226, 38, 48, 0.6);
    drawStandardEye(350, 226, 38, 48, 0.6);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(120, 156);
    ctx.quadraticCurveTo(162, 130, 202, 152);
    ctx.moveTo(310, 152);
    ctx.quadraticCurveTo(350, 130, 392, 156);
    ctx.stroke();
  } else if (expression === "smirk") {
    drawStandardEye(162, 232, 36, 42, 0.6, 5, 0);
    drawStandardEye(350, 232, 36, 42, 0.6, 5, 0);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(120, 168);
    ctx.lineTo(202, 158);
    ctx.moveTo(308, 156);
    ctx.quadraticCurveTo(350, 126, 394, 150);
    ctx.stroke();
  } else if (expression === "kaget") {
    drawStandardEye(160, 222, 46, 54, 0.24);
    drawStandardEye(352, 222, 46, 54, 0.24);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(114, 134);
    ctx.quadraticCurveTo(160, 106, 204, 132);
    ctx.moveTo(308, 132);
    ctx.quadraticCurveTo(352, 106, 398, 134);
    ctx.stroke();
  } else if (expression === "bingung") {
    drawStandardEye(162, 230, 40, 48, 0.44, 7, -4);
    drawStandardEye(350, 230, 30, 35, 0.52, -4, 4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(120, 140);
    ctx.quadraticCurveTo(162, 114, 204, 146);
    ctx.moveTo(312, 174);
    ctx.lineTo(392, 166);
    ctx.stroke();
  } else if (expression === "emosi") {
    drawStandardEye(162, 236, 38, 40, 0.48, 5, 2);
    drawStandardEye(350, 236, 38, 40, 0.48, -5, 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(114, 146);
    ctx.lineTo(210, 192);
    ctx.moveTo(398, 146);
    ctx.lineTo(302, 192);
    ctx.stroke();
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(408, 104);
    ctx.lineTo(422, 122);
    ctx.lineTo(442, 112);
    ctx.moveTo(432, 144);
    ctx.lineTo(422, 128);
    ctx.lineTo(404, 138);
    ctx.stroke();
  } else if (expression === "sedih") {
    drawStandardEye(162, 232, 40, 48, 0.6, 2, 5);
    drawStandardEye(350, 232, 40, 48, 0.6, -2, 5);
    ctx.fillStyle = "#7dd3fc";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    for (const tx of [134, 378]) {
      ctx.beginPath();
      ctx.ellipse(tx, 286, 15, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(120, 174);
    ctx.quadraticCurveTo(164, 164, 202, 136);
    ctx.moveTo(392, 174);
    ctx.quadraticCurveTo(348, 164, 310, 136);
    ctx.stroke();
  } else if (expression === "ngakak") {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(120, 194);
    ctx.lineTo(198, 226);
    ctx.lineTo(120, 258);
    ctx.moveTo(392, 194);
    ctx.lineTo(314, 226);
    ctx.lineTo(392, 258);
    ctx.stroke();
    ctx.fillStyle = "#38bdf8";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    for (const [tx, rot] of [[98, -0.5], [414, 0.5]]) {
      ctx.save();
      ctx.translate(tx, 260);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(120, 148);
    ctx.quadraticCurveTo(162, 124, 204, 146);
    ctx.moveTo(308, 146);
    ctx.quadraticCurveTo(350, 124, 392, 148);
    ctx.stroke();
  } else if (expression === "julid") {
    drawStandardEye(162, 234, 38, 40, 0.5, 11, 2);
    drawStandardEye(350, 234, 38, 40, 0.5, 11, 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(116, 218);
    ctx.lineTo(208, 218);
    ctx.moveTo(304, 218);
    ctx.lineTo(396, 218);
    ctx.stroke();
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(120, 162);
    ctx.lineTo(204, 166);
    ctx.moveTo(308, 166);
    ctx.lineTo(392, 162);
    ctx.stroke();
  }

  drawBlush(expression === "emosi" ? 0.44 : 0.28);
  drawCuteNose();

  // --- MOUTHS ---
  if (expression === "senang" || expression === "ngakak") {
    const big = expression === "ngakak";
    const mw = big ? 114 : 96;
    const mh = big ? 84 : 66;
    const my = big ? 330 : 334;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(256 - mw, my);
    ctx.lineTo(256 + mw, my);
    ctx.quadraticCurveTo(256 + mw, my + mh * 1.45, 256, my + mh * 1.45);
    ctx.quadraticCurveTo(256 - mw, my + mh * 1.45, 256 - mw, my);
    ctx.closePath();
    ctx.fillStyle = "#7f1d1d";
    ctx.fill();
    ctx.clip();
    // Bright white upper teeth
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(256 - mw, my, mw * 2, 22);
    // Cute pink tongue
    ctx.fillStyle = "#f472b6";
    ctx.beginPath();
    ctx.ellipse(256, my + mh * 1.25, mw * 0.62, mh * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Bold outline around smile
    ctx.strokeStyle = INK;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(256 - mw, my);
    ctx.lineTo(256 + mw, my);
    ctx.quadraticCurveTo(256 + mw, my + mh * 1.45, 256, my + mh * 1.45);
    ctx.quadraticCurveTo(256 - mw, my + mh * 1.45, 256 - mw, my);
    ctx.closePath();
    ctx.stroke();
  } else if (expression === "smirk") {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(204, 356);
    ctx.quadraticCurveTo(270, 376, 326, 336);
    ctx.stroke();
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(318, 328);
    ctx.lineTo(334, 344);
    ctx.stroke();
  } else if (expression === "kaget") {
    ctx.fillStyle = "#7f1d1d";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.ellipse(256, 374, 42, 54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f472b6";
    ctx.beginPath();
    ctx.ellipse(256, 404, 24, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === "bingung") {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(198, 362);
    ctx.bezierCurveTo(222, 340, 242, 382, 266, 356);
    ctx.bezierCurveTo(286, 336, 304, 372, 322, 354);
    ctx.stroke();
  } else if (expression === "emosi") {
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.roundRect(184, 336, 144, 62, 22);
    ctx.fill();
    ctx.stroke();
    // Gritted teeth grid lines
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(186, 367);
    ctx.lineTo(326, 367);
    for (const gx of [220, 256, 292]) {
      ctx.moveTo(gx, 338);
      ctx.lineTo(gx, 396);
    }
    ctx.stroke();
  } else if (expression === "sedih") {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(202, 382);
    ctx.quadraticCurveTo(256, 342, 310, 382);
    ctx.stroke();
  } else if (expression === "julid") {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(198, 362);
    ctx.lineTo(314, 354);
    ctx.stroke();
  }

  return c;
}

export function getFaceTexture(expression = "senang", blinking = false) {
  const key = `face_${expression}_${blinking ? "blink" : "open"}`;
  return cachedTex(key, () => drawFaceCanvas(expression, blinking), { srgb: true });
}

// ============================================================================
// 2. PROCEDURAL PBR FABRIC BUMP MAP (Shared Fine Cotton/Woven Grain)
// ============================================================================

export function getFabricBumpTexture() {
  return cachedTex(
    "fabric_bump_weave",
    () => {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.16)";
        ctx.fillRect(0, y, 256, 2);
      }
      for (let x = 0; x < 256; x += 4) {
        ctx.fillStyle = x % 8 === 0 ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.14)";
        ctx.fillRect(x, 0, 2, 256);
      }
      return c;
    },
    { srgb: false, repeat: [2, 2] }
  );
}

// ============================================================================
// 3. TOPS / SHIRT TEXTURES (10 Indonesian Outfits!)
// ============================================================================

export const TOPS_CATALOG = [
  { id: "kaos_santuy_toska", label: "Kaos Santuy Toska", sleeveHex: "#15919b", shortSleeve: true },
  { id: "rompi_proyek_oranye", label: "Rompi Proyek Oranye", sleeveHex: "#272b34", shortSleeve: true },
  { id: "rompi_proyek_biru", label: "Rompi Proyek Biru", sleeveHex: "#1e293b", shortSleeve: true },
  { id: "jas_hitam_formal", label: "Jas Hitam Formal", sleeveHex: "#1b1f27", shortSleeve: false },
  { id: "batik_kawung", label: "Batik Kawung Coklat", sleeveHex: "#6b3e1f", shortSleeve: false },
  { id: "jaket_ojol_hijau", label: "Jaket Ojol Hijau", sleeveHex: "#15803d", shortSleeve: false },
  { id: "kemeja_flanel_merah", label: "Flanel Kotak Merah", sleeveHex: "#991b1b", shortSleeve: false },
  { id: "hoodie_kuning_santai", label: "Hoodie Kuning Santai", sleeveHex: "#d99b1e", shortSleeve: false },
  { id: "kaos_garis_pelaut", label: "Kaos Garis Pelaut", sleeveHex: "#f1f5f9", shortSleeve: true },
  { id: "daster_bunga_kuning", label: "Daster Bunga Kuning", sleeveHex: "#facc15", shortSleeve: true },
];

function drawTopFrontCanvas(topId) {
  const w = 512;
  const h = 512;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  const addSubtleStitch = (color = "rgba(0,0,0,0.16)") => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.setLineDash([]);
  };

  if (topId === "kaos_santuy_toska") {
    ctx.fillStyle = "#15919b";
    ctx.fillRect(0, 0, w, h);
    // Subtle collar ribbing
    ctx.fillStyle = "#0e6d75";
    ctx.beginPath();
    ctx.ellipse(256, 8, 96, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    // Crisp bold white "SANTUY" print matching Si Dadang hero render!
    ctx.fillStyle = "#ffffff";
    ctx.font = '900 84px "Poppins", "Arial Black", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SANTUY", 256, 236);
    addSubtleStitch("rgba(255,255,255,0.18)");
  } else if (topId === "rompi_proyek_oranye" || topId === "rompi_proyek_biru") {
    const vestCol = topId === "rompi_proyek_oranye" ? "#f97316" : "#0284c7";
    ctx.fillStyle = vestCol;
    ctx.fillRect(0, 0, w, h);
    // Inner dark shirt V-neck
    ctx.fillStyle = "#1e242d";
    ctx.beginPath();
    ctx.moveTo(156, 0);
    ctx.lineTo(356, 0);
    ctx.lineTo(256, 172);
    ctx.closePath();
    ctx.fill();
    // Center zipper line
    ctx.strokeStyle = "#18181b";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(256, 168);
    ctx.lineTo(256, h);
    ctx.stroke();
    // High-vis silver reflective safety bands!
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, 290, w, 46);
    ctx.fillRect(0, 396, w, 46);
    ctx.fillRect(92, 0, 44, 300);
    ctx.fillRect(376, 0, 44, 300);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 290, w, 46);
    ctx.strokeRect(0, 396, w, 46);
  } else if (topId === "jas_hitam_formal") {
    ctx.fillStyle = "#1c2029";
    ctx.fillRect(0, 0, w, h);
    // Crisp white dress shirt V opening
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(164, 0);
    ctx.lineTo(348, 0);
    ctx.lineTo(256, 246);
    ctx.closePath();
    ctx.fill();
    // Tailored dark lapels
    ctx.fillStyle = "#2b313f";
    ctx.beginPath();
    ctx.moveTo(164, 0);
    ctx.lineTo(106, 98);
    ctx.lineTo(256, 254);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(348, 0);
    ctx.lineTo(406, 98);
    ctx.lineTo(256, 254);
    ctx.closePath();
    ctx.fill();
    // Pocket square & suit buttons
    ctx.fillStyle = "#facc15";
    ctx.fillRect(334, 152, 66, 18);
    ctx.fillStyle = "#0f172a";
    for (const by of [302, 388]) {
      ctx.beginPath();
      ctx.arc(256, by, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (topId === "batik_kawung") {
    ctx.fillStyle = "#5c3317";
    ctx.fillRect(0, 0, w, h);
    // Traditional Javanese Batik Kawung geometric floral-oval grid!
    for (let y = 32; y < h; y += 64) {
      for (let x = 32; x < w; x += 64) {
        ctx.fillStyle = "#d99b43";
        for (const [dx, dy, ang] of [[16, 16, 0.78], [-16, 16, -0.78], [16, -16, -0.78], [-16, -16, 0.78]]) {
          ctx.save();
          ctx.translate(x + dx, y + dy);
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.ellipse(0, 0, 15, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = "#fef3c7";
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Button placket down center
    ctx.fillStyle = "#3f220e";
    ctx.fillRect(238, 0, 36, h);
    ctx.fillStyle = "#f5d08a";
    for (let by = 74; by < h; by += 84) {
      ctx.beginPath();
      ctx.arc(256, by, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (topId === "jaket_ojol_hijau") {
    ctx.fillStyle = "#16a34a";
    ctx.fillRect(0, 0, w, h);
    // Black athletic side & chest panels
    ctx.fillStyle = "#18181b";
    ctx.fillRect(0, 0, 86, h);
    ctx.fillRect(w - 86, 0, 86, h);
    ctx.fillRect(0, 0, w, 92);
    // Silver reflective horizontal stripe + zipper
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, 180, w, 24);
    ctx.fillStyle = "#09090b";
    ctx.fillRect(248, 0, 16, h);
    // Chest badge
    ctx.fillStyle = "#facc15";
    ctx.roundRect(114, 114, 96, 44, 10);
    ctx.fill();
  } else if (topId === "kemeja_flanel_merah") {
    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(15, 23, 42, 0.58)";
    for (let i = 0; i < w; i += 84) {
      ctx.fillRect(i, 0, 28, h);
      ctx.fillRect(0, i, w, 28);
    }
    ctx.fillStyle = "rgba(254, 240, 138, 0.36)";
    for (let i = 40; i < w; i += 84) {
      ctx.fillRect(i, 0, 8, h);
      ctx.fillRect(0, i, w, 8);
    }
    ctx.fillStyle = "#7f1d1d";
    ctx.fillRect(240, 0, 32, h);
  } else if (topId === "hoodie_kuning_santai") {
    ctx.fillStyle = "#eab308";
    ctx.fillRect(0, 0, w, h);
    // Kangaroo pocket
    ctx.fillStyle = "#ca8a04";
    ctx.strokeStyle = "#854d0e";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(108, 320, 296, 148, 24);
    ctx.fill();
    ctx.stroke();
    // White hoodie drawstrings
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(214, 12);
    ctx.lineTo(206, 204);
    ctx.moveTo(298, 12);
    ctx.lineTo(306, 204);
    ctx.stroke();
  } else if (topId === "kaos_garis_pelaut") {
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1e3a8a";
    for (let y = 32; y < h; y += 64) {
      ctx.fillRect(0, y, w, 30);
    }
  } else if (topId === "daster_bunga_kuning") {
    ctx.fillStyle = "#fde047";
    ctx.fillRect(0, 0, w, h);
    // Cheerful Indonesian floral batik/daster petals
    const petals = [[96, 110], [260, 92], [412, 138], [148, 276], [344, 292], [96, 424], [272, 434], [428, 412]];
    for (const [fx, fy] of petals) {
      ctx.fillStyle = "#f43f5e";
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(ang) * 20, fy + Math.sin(ang) * 20, 14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#fffbeb";
      ctx.beginPath();
      ctx.arc(fx, fy, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return c;
}

function drawTopBaseCanvas(topId) {
  // Side & back fabric (matches front without chest text/buttons)
  if (["batik_kawung", "kemeja_flanel_merah", "kaos_garis_pelaut", "daster_bunga_kuning"].includes(topId)) {
    return drawTopFrontCanvas(topId);
  }
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const entry = TOPS_CATALOG.find((t) => t.id === topId) || TOPS_CATALOG[0];
  let col = entry.sleeveHex;
  if (topId === "rompi_proyek_oranye") col = "#f97316";
  if (topId === "rompi_proyek_biru") col = "#0284c7";
  ctx.fillStyle = col;
  ctx.fillRect(0, 0, 256, 256);
  if (topId === "rompi_proyek_oranye" || topId === "rompi_proyek_biru") {
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, 145, 256, 24);
    ctx.fillRect(0, 198, 256, 24);
  }
  return c;
}

export function getTopTextures(topId) {
  return {
    front: cachedTex(`top_front_${topId}`, () => drawTopFrontCanvas(topId)),
    side: cachedTex(`top_side_${topId}`, () => drawTopBaseCanvas(topId)),
  };
}

// ============================================================================
// 4. BOTTOMS / SARUNG / TROUSERS TEXTURES (8 Styles!)
// ============================================================================

export const BOTTOMS_CATALOG = [
  { id: "sarung_tenun_ikat", label: "Sarung Tenun Ikat", style: "sarung", baseHex: "#2e4b73" },
  { id: "sarung_hijau_wadimor", label: "Sarung Hijau Wadimor", style: "sarung", baseHex: "#14532d" },
  { id: "jeans_biru_klasik", label: "Jeans Biru Klasik", style: "pants", baseHex: "#26497a" },
  { id: "celana_bahan_hitam", label: "Celana Bahan Hitam", style: "pants", baseHex: "#1c2028" },
  { id: "celana_kargo_army", label: "Celana Kargo Army", style: "pants", baseHex: "#4b5a3c" },
  { id: "celana_chino_khaki", label: "Chino Khaki", style: "pants", baseHex: "#b89c74" },
  { id: "celana_pendek_santai", label: "Celana Pendek Santai", style: "shorts", baseHex: "#1e3a5f" },
  { id: "rok_lipit_mocca", label: "Rok Lipit Mocca", style: "skirt", baseHex: "#8c6244" },
];

function drawBottomCanvas(bottomId) {
  const w = 512;
  const h = 512;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  if (bottomId === "sarung_tenun_ikat") {
    // Authentic Indonesian woven blue-orange-cream plaid sarung (matches Column A!)
    ctx.fillStyle = "#2b4d77";
    ctx.fillRect(0, 0, w, h);
    // Horizontal warm cream & orange woven bands
    for (let y = 0; y < h; y += 96) {
      ctx.fillStyle = "rgba(244, 232, 206, 0.78)";
      ctx.fillRect(0, y, w, 22);
      ctx.fillStyle = "rgba(217, 119, 54, 0.82)";
      ctx.fillRect(0, y + 26, w, 16);
      ctx.fillStyle = "rgba(26, 46, 74, 0.65)";
      ctx.fillRect(0, y + 58, w, 14);
    }
    // Vertical woven stripes creating rich authentic plaid!
    for (let x = 0; x < w; x += 96) {
      ctx.fillStyle = "rgba(244, 232, 206, 0.62)";
      ctx.fillRect(x, 0, 20, h);
      ctx.fillStyle = "rgba(217, 119, 54, 0.66)";
      ctx.fillRect(x + 24, 0, 14, h);
      ctx.fillStyle = "rgba(18, 34, 58, 0.52)";
      ctx.fillRect(x + 56, 0, 14, h);
    }
  } else if (bottomId === "sarung_hijau_wadimor") {
    ctx.fillStyle = "#14532d";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 86) {
      ctx.fillStyle = "rgba(250, 204, 21, 0.7)";
      ctx.fillRect(0, y, w, 14);
      ctx.fillStyle = "rgba(248, 250, 252, 0.55)";
      ctx.fillRect(0, y + 22, w, 10);
    }
    for (let x = 0; x < w; x += 86) {
      ctx.fillStyle = "rgba(250, 204, 21, 0.52)";
      ctx.fillRect(x, 0, 14, h);
      ctx.fillStyle = "rgba(15, 23, 42, 0.45)";
      ctx.fillRect(x + 36, 0, 18, h);
    }
  } else if (bottomId === "jeans_biru_klasik") {
    ctx.fillStyle = "#2b4d7c";
    ctx.fillRect(0, 0, w, h);
    // Subtle denim diagonal twill & golden pocket stitching
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 3;
    for (let i = -h; i < w + h; i += 10) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
    }
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(20, 20, w - 40, 88);
    ctx.setLineDash([]);
  } else if (bottomId === "rok_lipit_mocca") {
    ctx.fillStyle = "#8c6244";
    ctx.fillRect(0, 0, w, h);
    // Vertical skirt pleat shadows
    for (let x = 0; x < w; x += 48) {
      const g = ctx.createLinearGradient(x, 0, x + 48, 0);
      g.addColorStop(0, "rgba(0,0,0,0.22)");
      g.addColorStop(0.45, "rgba(255,255,255,0.08)");
      g.addColorStop(1, "rgba(0,0,0,0.22)");
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 48, h);
    }
  } else {
    const entry = BOTTOMS_CATALOG.find((b) => b.id === bottomId) || BOTTOMS_CATALOG[2];
    ctx.fillStyle = entry.baseHex;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(0,0,0,0.14)";
    ctx.fillRect(0, 0, w, 46); // waistband band
  }
  return c;
}

export function getBottomTexture(bottomId) {
  return cachedTex(`bottom_${bottomId}`, () => drawBottomCanvas(bottomId));
}

export const SHOES_CATALOG = [
  { id: "sandal_kulit", label: "Sandal Kulit Santuy" },
  { id: "sneakers_putih", label: "Sneakers Putih Oranye" },
  { id: "sepatu_boot_proyek", label: "Sepatu Boot Proyek" },
  { id: "pantofel_hitam", label: "Pantofel Hitam Glossy" },
];

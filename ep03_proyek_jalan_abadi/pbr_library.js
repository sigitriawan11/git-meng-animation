/**
 * pbr_library.js — Self-Contained Photorealistic PBR & HDR Environment Library (Three.js r188)
 * Strictly follows README.md 3D Standards:
 * - Photogrammetry / Quixel Megascans procedural bump, roughness & weathered albedo maps
 * - Surface Imperfections (grime, micro-scratches, wood grain, rust drips, grout recesses, cracks)
 * - Global Illumination (Golden-Hour & Dramatic Sunset Equirectangular Cloud Sky PMREM)
 * - Caustics (animated interference caustic shimmer texture)
 * - Botanical Alpha-Cutout Foliage (SSS tropical tree leaf clusters + tea shrubs + wild grass tufts)
 */

import * as THREE from "three";
import {
  createAsphaltPBR,
  createBarkPBR,
  createContactShadowTexture,
  createEarthSoilPBR,
  createExposedBrickPBR,
  createGentengPBR,
  createLeafClusterTexture,
  createMetalSlatsPBR,
  createPlasterWallPBR,
  createSidewalkPBR,
  createTropicalSkyEnvironment,
  createWildWeedTuftTexture,
} from "./pbr_textures_base.js";

export {
  createAsphaltPBR,
  createBarkPBR,
  createContactShadowTexture,
  createEarthSoilPBR,
  createExposedBrickPBR,
  createGentengPBR,
  createLeafClusterTexture,
  createMetalSlatsPBR,
  createPlasterWallPBR,
  createSidewalkPBR,
  createTropicalSkyEnvironment,
  createWildWeedTuftTexture,
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function toTex(canvas, { srgb = true, rx = 1, ry = 1, anisotropy = 8 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = anisotropy;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/**
 * Dramatic Golden-Sunset Urban Sky Equirectangular PMREM for Octane / UE5 Skyscraper & Climax.
 */
export function createSunsetSkyEnvironment(renderer) {
  const w = 1024;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, "#0f1c3f");
  grad.addColorStop(0.22, "#1f3566");
  grad.addColorStop(0.39, "#6d4868");
  grad.addColorStop(0.47, "#d96c45");
  grad.addColorStop(0.51, "#f7a454");
  grad.addColorStop(0.56, "#7a4a3a");
  grad.addColorStop(0.76, "#2c282b");
  grad.addColorStop(1.0, "#15161a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const sunX = w * 0.68;
  const sunY = h * 0.44;
  const halo = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 260);
  halo.addColorStop(0.0, "rgba(255, 245, 210, 1.0)");
  halo.addColorStop(0.14, "rgba(255, 186, 102, 0.85)");
  halo.addColorStop(0.42, "rgba(235, 108, 62, 0.34)");
  halo.addColorStop(1.0, "rgba(220, 80, 45, 0.0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  const rand = mulberry32(991);
  for (let i = 0; i < 48; i++) {
    const cx = rand() * w;
    const cy = h * (0.14 + rand() * 0.31);
    const rx = 45 + rand() * 105;
    const ry = 10 + rand() * 24;
    const baseG = ctx.createRadialGradient(cx, cy + ry * 0.25, rx * 0.08, cx, cy + ry * 0.2, rx);
    baseG.addColorStop(0, "rgba(42, 34, 62, 0.48)");
    baseG.addColorStop(1, "rgba(42, 34, 62, 0)");
    ctx.fillStyle = baseG;
    ctx.beginPath();
    ctx.ellipse(cx, cy + ry * 0.2, rx, ry * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();

    const litG = ctx.createRadialGradient(cx + rx * 0.14, cy - ry * 0.2, rx * 0.05, cx, cy - ry * 0.1, rx * 0.92);
    litG.addColorStop(0, "rgba(255, 198, 128, 0.72)");
    litG.addColorStop(0.55, "rgba(244, 130, 82, 0.26)");
    litG.addColorStop(1, "rgba(244, 130, 82, 0)");
    ctx.fillStyle = litG;
    ctx.beginPath();
    ctx.ellipse(cx, cy - ry * 0.1, rx * 0.92, ry * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const equirect = new THREE.CanvasTexture(c);
  equirect.colorSpace = THREE.SRGBColorSpace;
  equirect.mapping = THREE.EquirectangularReflectionMapping;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(equirect);
  pmrem.dispose();

  return { background: equirect, environment: envRT.texture };
}

/**
 * Weathered Timber Wood Planks PBR (knots, wood grain fibers, plank seams & nail heads).
 */
export function createWoodPlankPBR(baseHex = "#8d5e37", rx = 2, ry = 1) {
  const s = 512;
  const col = makeCanvas(s, s);
  const bump = makeCanvas(s, s);
  const rough = makeCanvas(s, s);
  const cc = col.getContext("2d");
  const bc = bump.getContext("2d");
  const rc = rough.getContext("2d");
  const rand = mulberry32(314);

  cc.fillStyle = baseHex;
  cc.fillRect(0, 0, s, s);
  bc.fillStyle = "#888888";
  bc.fillRect(0, 0, s, s);
  rc.fillStyle = "#c8c8c8";
  rc.fillRect(0, 0, s, s);

  const planks = 6;
  const ph = s / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * ph;
    const tone = (rand() - 0.5) * 28;
    cc.fillStyle = tone > 0 ? `rgba(255,220,180,${tone / 160})` : `rgba(30,15,5,${-tone / 140})`;
    cc.fillRect(0, y0, s, ph);

    // Fine wood grain streaks
    for (let g = 0; g < 46; g++) {
      const gy = y0 + rand() * ph;
      cc.strokeStyle = rand() > 0.5 ? "rgba(42,22,8,0.18)" : "rgba(220,175,125,0.12)";
      cc.lineWidth = 1 + rand() * 2.2;
      cc.beginPath();
      cc.moveTo(0, gy);
      cc.bezierCurveTo(s * 0.33, gy + (rand() - 0.5) * 8, s * 0.66, gy + (rand() - 0.5) * 8, s, gy);
      cc.stroke();
      bc.strokeStyle = rand() > 0.5 ? "rgba(65,65,65,0.35)" : "rgba(180,180,180,0.3)";
      bc.lineWidth = 1.5;
      bc.beginPath();
      bc.moveTo(0, gy);
      bc.lineTo(s, gy);
      bc.stroke();
    }

    // Plank recessed dark groove
    cc.fillStyle = "rgba(24,14,6,0.75)";
    cc.fillRect(0, y0, s, 4);
    bc.fillStyle = "#181818";
    bc.fillRect(0, y0, s, 5);
    rc.fillStyle = "#f2f2f2";
    rc.fillRect(0, y0, s, 5);
  }

  return {
    map: toTex(col, { srgb: true, rx, ry }),
    bumpMap: toTex(bump, { srgb: false, rx, ry }),
    roughnessMap: toTex(rough, { srgb: false, rx, ry }),
  };
}

/**
 * Brushed Scratched Stainless Steel PBR (Surface Imperfections: micro-scratches, smudges, directional grain).
 */
export function createBrushedSteelPBR(baseHex = "#bfc8d2", rx = 2, ry = 2) {
  const s = 512;
  const col = makeCanvas(s, s);
  const bump = makeCanvas(s, s);
  const rough = makeCanvas(s, s);
  const cc = col.getContext("2d");
  const bc = bump.getContext("2d");
  const rc = rough.getContext("2d");
  const rand = mulberry32(417);

  cc.fillStyle = baseHex;
  cc.fillRect(0, 0, s, s);
  bc.fillStyle = "#808080";
  bc.fillRect(0, 0, s, s);
  rc.fillStyle = "#686868";
  rc.fillRect(0, 0, s, s);

  for (let i = 0; i < 650; i++) {
    const y = rand() * s;
    const x0 = rand() * s;
    const len = 35 + rand() * 140;
    const light = rand() > 0.5;
    cc.strokeStyle = light ? "rgba(255,255,255,0.12)" : "rgba(30,40,55,0.12)";
    cc.lineWidth = 1;
    cc.beginPath();
    cc.moveTo(x0, y);
    cc.lineTo(x0 + len, y + (rand() - 0.5) * 1.5);
    cc.stroke();
    bc.strokeStyle = light ? "rgba(180,180,180,0.35)" : "rgba(70,70,70,0.35)";
    bc.beginPath();
    bc.moveTo(x0, y);
    bc.lineTo(x0 + len, y);
    bc.stroke();
  }
  // Subtle smudge / surface imperfection blotches
  for (let k = 0; k < 18; k++) {
    const x = rand() * s;
    const y = rand() * s;
    const r = 24 + rand() * 64;
    const g = rc.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, "rgba(165,165,165,0.45)");
    g.addColorStop(1, "rgba(165,165,165,0)");
    rc.fillStyle = g;
    rc.beginPath();
    rc.arc(x, y, r, 0, Math.PI * 2);
    rc.fill();
  }

  return {
    map: toTex(col, { srgb: true, rx, ry }),
    bumpMap: toTex(bump, { srgb: false, rx, ry }),
    roughnessMap: toTex(rough, { srgb: false, rx, ry }),
  };
}

/**
 * Hammered Patina Copper PBR (for industrial brewing pipes & PDET underground flanges).
 */
export function createCopperPatinaPBR(rx = 2, ry = 1) {
  const s = 512;
  const col = makeCanvas(s, s);
  const bump = makeCanvas(s, s);
  const rough = makeCanvas(s, s);
  const cc = col.getContext("2d");
  const bc = bump.getContext("2d");
  const rc = rough.getContext("2d");
  const rand = mulberry32(552);

  cc.fillStyle = "#b86b35";
  cc.fillRect(0, 0, s, s);
  bc.fillStyle = "#808080";
  bc.fillRect(0, 0, s, s);
  rc.fillStyle = "#5c5c5c";
  rc.fillRect(0, 0, s, s);

  for (let i = 0; i < 420; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const r = 6 + rand() * 18;
    cc.fillStyle = rand() > 0.18 ? "rgba(148,74,28,0.16)" : "rgba(62,138,118,0.22)"; // subtle verdigris patina!
    cc.beginPath();
    cc.arc(x, y, r, 0, Math.PI * 2);
    cc.fill();
    bc.fillStyle = rand() > 0.5 ? "rgba(150,150,150,0.28)" : "rgba(90,90,90,0.28)";
    bc.beginPath();
    bc.arc(x, y, r * 0.85, 0, Math.PI * 2);
    bc.fill();
    rc.fillStyle = rand() > 0.25 ? "rgba(90,90,90,0.3)" : "rgba(195,195,195,0.45)";
    rc.beginPath();
    rc.arc(x, y, r, 0, Math.PI * 2);
    rc.fill();
  }

  return {
    map: toTex(col, { srgb: true, rx, ry }),
    bumpMap: toTex(bump, { srgb: false, rx, ry }),
    roughnessMap: toTex(rough, { srgb: false, rx, ry }),
  };
}

/**
 * Indonesian Red-White Checkered Warung Vinyl Tablecloth (Taplak Kotak-Kotak) with fabric weave bump.
 */
export function createCheckeredClothPBR(c1 = "#c82323", c2 = "#f5ece0", rx = 3, ry = 2) {
  const s = 256;
  const col = makeCanvas(s, s);
  const bump = makeCanvas(s, s);
  const cc = col.getContext("2d");
  const bc = bump.getContext("2d");
  const step = 32;
  for (let gx = 0; gx < 8; gx++) {
    for (let gy = 0; gy < 8; gy++) {
      const even = (gx + gy) % 2 === 0;
      const mid = gx % 2 === 0 || gy % 2 === 0;
      cc.fillStyle = even ? c1 : mid ? "#e2766b" : c2;
      cc.fillRect(gx * step, gy * step, step, step);
    }
  }
  bc.fillStyle = "#808080";
  bc.fillRect(0, 0, s, s);
  bc.strokeStyle = "rgba(180,180,180,0.35)";
  for (let i = 0; i < s; i += 4) {
    bc.beginPath();
    bc.moveTo(i, 0);
    bc.lineTo(i, s);
    bc.moveTo(0, i);
    bc.lineTo(s, i);
    bc.stroke();
  }
  return {
    map: toTex(col, { srgb: true, rx, ry }),
    bumpMap: toTex(bump, { srgb: false, rx, ry }),
  };
}

/**
 * Striped Indonesian Tenda Warung Canvas PBR with woven texture & fold shading.
 */
export function createStripedCanvasPBR(c1 = "#0f766e", c2 = "#f8fafc", rx = 3, ry = 1) {
  const s = 256;
  const col = makeCanvas(s, s);
  const bump = makeCanvas(s, s);
  const cc = col.getContext("2d");
  const bc = bump.getContext("2d");
  for (let i = 0; i < 4; i++) {
    cc.fillStyle = i % 2 === 0 ? c1 : c2;
    cc.fillRect(i * 64, 0, 64, s);
  }
  // Subtle grime & fabric crease shading
  const g = cc.createLinearGradient(0, 0, 0, s);
  g.addColorStop(0, "rgba(0,0,0,0.12)");
  g.addColorStop(0.5, "rgba(255,255,255,0.06)");
  g.addColorStop(1, "rgba(20,15,10,0.22)");
  cc.fillStyle = g;
  cc.fillRect(0, 0, s, s);

  bc.fillStyle = "#808080";
  bc.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 3) {
    bc.fillStyle = y % 6 === 0 ? "#969696" : "#6c6c6c";
    bc.fillRect(0, y, s, 1);
  }
  return {
    map: toTex(col, { srgb: true, rx, ry }),
    bumpMap: toTex(bump, { srgb: false, rx, ry }),
  };
}

/**
 * V-Ray ArchViz Glossy Ceramic Subway Kitchen Tiles PBR (beveled glaze + recessed grout lines).
 */
export function createCeramicTilePBR(rx = 3, ry = 3) {
  const s = 512;
  const col = makeCanvas(s, s);
  const bump = makeCanvas(s, s);
  const rough = makeCanvas(s, s);
  const cc = col.getContext("2d");
  const bc = bump.getContext("2d");
  const rc = rough.getContext("2d");
  const rand = mulberry32(606);

  cc.fillStyle = "#7a8591"; // Grout color
  cc.fillRect(0, 0, s, s);
  bc.fillStyle = "#202020"; // Recessed grout
  bc.fillRect(0, 0, s, s);
  rc.fillStyle = "#eaeaea"; // Matte grout
  rc.fillRect(0, 0, s, s);

  const rows = 8;
  const cols = 4;
  const tw = s / cols;
  const th = s / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (tw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * tw + off + 4;
      const y = r * th + 4;
      const v = 224 + Math.floor(rand() * 16);
      cc.fillStyle = `rgb(${v - 8},${v},${v - 2})`; // Warm pastel-sage ceramic glaze
      cc.fillRect(x, y, tw - 8, th - 8);
      bc.fillStyle = "#e0e0e0";
      bc.fillRect(x + 2, y + 2, tw - 12, th - 12);
      rc.fillStyle = "#2c2c2c"; // Glossy ceramic surface
      rc.fillRect(x, y, tw - 8, th - 8);
    }
  }
  return {
    map: toTex(col, { srgb: true, rx, ry }),
    bumpMap: toTex(bump, { srgb: false, rx, ry }),
    roughnessMap: toTex(rough, { srgb: false, rx, ry }),
  };
}

/**
 * Architectural Skyscraper Glass Curtain-Wall PBR (Mullions, Spandrel Floor Slabs, Lit Interior Offices!).
 */
export function createCurtainGlassPBR(rx = 2, ry = 3) {
  const s = 512;
  const col = makeCanvas(s, s);
  const em = makeCanvas(s, s);
  const rough = makeCanvas(s, s);
  const cc = col.getContext("2d");
  const ec = em.getContext("2d");
  const rc = rough.getContext("2d");
  const rand = mulberry32(777);

  cc.fillStyle = "#16263b";
  cc.fillRect(0, 0, s, s);
  ec.fillStyle = "#000000";
  ec.fillRect(0, 0, s, s);
  rc.fillStyle = "#242424"; // Mirror-like skyscraper glass
  rc.fillRect(0, 0, s, s);

  const cols = 4;
  const rows = 4;
  const pw = s / cols;
  const ph = s / rows;
  for (let r = 0; r < rows; r++) {
    // Spandrel floor slab beam
    cc.fillStyle = "#1e293b";
    cc.fillRect(0, r * ph, s, 26);
    rc.fillStyle = "#9e9e9e";
    rc.fillRect(0, r * ph, s, 26);
    for (let c = 0; c < cols; c++) {
      const x = c * pw + 8;
      const y = r * ph + 28;
      const lit = rand() > 0.42;
      const g = cc.createLinearGradient(x, y, x, y + ph - 34);
      g.addColorStop(0, lit ? "#38638c" : "#1a3049");
      g.addColorStop(1, lit ? "#856a47" : "#0e1d30");
      cc.fillStyle = g;
      cc.fillRect(x, y, pw - 16, ph - 34);

      if (lit) {
        ec.fillStyle = rand() > 0.5 ? "rgba(255, 206, 120, 0.55)" : "rgba(120, 205, 255, 0.32)";
        ec.fillRect(x + 4, y + 6, pw - 24, ph - 48);
        // Subtle venetian blinds lines
        ec.fillStyle = "rgba(0,0,0,0.45)";
        for (let bl = y + 8; bl < y + 36; bl += 6) {
          ec.fillRect(x + 4, bl, pw - 24, 2);
        }
      }
      // Vertical steel mullion
      cc.fillStyle = "#111827";
      cc.fillRect(c * pw, r * ph, 8, ph);
      rc.fillStyle = "#787878";
      rc.fillRect(c * pw, r * ph, 8, ph);
    }
  }
  return {
    map: toTex(col, { srgb: true, rx, ry }),
    emissiveMap: toTex(em, { srgb: true, rx, ry }),
    roughnessMap: toTex(rough, { srgb: false, rx, ry }),
  };
}

/**
 * Sparkling Caustics Light Pattern Texture (for melting ice puddles, tea vat floor & PDET underground trench!).
 */
export function createCausticTexture() {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, s, s);
  const rand = mulberry32(808);
  for (let i = 0; i < 42; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const r = 14 + rand() * 34;
    ctx.strokeStyle = `rgba(255, 210, 120, ${0.14 + rand() * 0.25})`;
    ctx.lineWidth = 2 + rand() * 3;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.45 + rand() * 0.55), rand() * Math.PI, 0, Math.PI * 2);
    ctx.stroke();
  }
  return toTex(c, { srgb: true, rx: 3, ry: 2 });
}

/**
 * High-contrast weathered sign / banner texture with optional canvas texture & border grommets.
 */
export function createSignTexture(
  lines,
  {
    w = 512,
    h = 256,
    bg = "#facc15",
    border = "#1e293b",
    textColors = ["#111827", "#dc2626"],
    fontSizes = null,
    weathered = true,
    glow = false,
  } = {}
) {
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "rgba(255,255,255,0.1)");
  grad.addColorStop(1, "rgba(0,0,0,0.22)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (weathered) {
    const rand = mulberry32(lines.join("").length * 97 + 13);
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = rand() > 0.5 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.05)";
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 6, 2 + rand() * 4);
    }
  }

  const bw = Math.max(8, Math.round(h * 0.055));
  ctx.strokeStyle = border;
  ctx.lineWidth = bw;
  ctx.strokeRect(bw * 0.5, bw * 0.5, w - bw, h - bw);

  // Corner metal banner grommets for street realism!
  if (weathered) {
    ctx.fillStyle = "#334155";
    for (const [gx, gy] of [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]]) {
      ctx.beginPath();
      ctx.arc(gx, gy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const count = lines.length;
  for (let i = 0; i < count; i++) {
    const fs = fontSizes ? fontSizes[i] : Math.round((h * 0.58) / count);
    ctx.font = `900 ${fs}px "Poppins", Impact, Arial Black, sans-serif`;
    const cy = (h / (count + 1)) * (i + 1) + (count === 2 ? (i === 0 ? -h * 0.03 : h * 0.04) : 0);
    if (glow) {
      ctx.shadowColor = textColors[i % textColors.length];
      ctx.shadowBlur = 14;
    } else {
      ctx.shadowColor = "rgba(0,0,0,0.32)";
      ctx.shadowBlur = 4;
    }
    ctx.fillStyle = textColors[i % textColors.length];
    ctx.fillText(lines[i], w * 0.5, cy, w * 0.86);
  }
  return toTex(c, { srgb: true, rx: 1, ry: 1 });
}

/**
 * Shared Photorealistic Material & Foliage Factory (Matches & Exceeds Episode 01!)
 */
export function createSharedLibrary() {
  const asphalt = createAsphaltPBR(10, 1.4);
  const sidewalk = createSidewalkPBR(16, 1);
  const plasterCream = createPlasterWallPBR("#e5dccd", 301, 2, 2);
  const plasterWhite = createPlasterWallPBR("#eceae4", 302, 2, 2);
  const plasterTeal = createPlasterWallPBR("#43747a", 303, 2, 2);
  const plasterOchre = createPlasterWallPBR("#d5ae6e", 304, 2, 2);
  const plasterSage = createPlasterWallPBR("#aebca7", 306, 2, 2);
  const exposedBrick = createExposedBrickPBR(3.2, 2.2);
  const gentengRed = createGentengPBR("terracotta", 4, 3);
  const gentengSlate = createGentengPBR("slate", 4, 3);
  const earthSoil = createEarthSoilPBR(4.0, 2.0);
  const rustyZinc = createMetalSlatsPBR({ rusted: true, repeatX: 1.5, repeatY: 1 });
  const rollingTeal = createMetalSlatsPBR({ rusted: false, baseHex: "#36606b", repeatX: 2, repeatY: 2 });
  const barkPBR = createBarkPBR(2, 3);
  const woodPlank = createWoodPlankPBR("#8c5e35", 2, 1);
  const woodDark = createWoodPlankPBR("#54351e", 2, 1);
  const brushedSteel = createBrushedSteelPBR("#c4cdd6", 2, 2);
  const darkSteel = createBrushedSteelPBR("#343e4c", 2, 2);
  const copperPBR = createCopperPatinaPBR(2, 1);
  const clothCheck = createCheckeredClothPBR();
  const tilesPBR = createCeramicTilePBR(3, 3);
  const curtainGlass = createCurtainGlassPBR(3, 3);
  const causticTex = createCausticTexture();
  const leafClusterTex = createLeafClusterTexture();
  const wildWeedTex = createWildWeedTuftTexture();
  const contactShadowTex = createContactShadowTexture();

  const plasterMat = (texSet, roughness = 0.88) =>
    new THREE.MeshStandardMaterial({
      map: texSet.map,
      bumpMap: texSet.bumpMap,
      bumpScale: 0.04,
      roughnessMap: texSet.roughnessMap,
      roughness,
    });

  const matConcreteDark = new THREE.MeshStandardMaterial({ color: 0x5c5a55, roughness: 0.9, metalness: 0.05 });
  const matIronBlack = new THREE.MeshStandardMaterial({
    map: darkSteel.map,
    bumpMap: darkSteel.bumpMap,
    bumpScale: 0.02,
    roughnessMap: darkSteel.roughnessMap,
    roughness: 0.42,
    metalness: 0.78,
  });
  const matBrushedSteel = new THREE.MeshStandardMaterial({
    map: brushedSteel.map,
    bumpMap: brushedSteel.bumpMap,
    bumpScale: 0.022,
    roughnessMap: brushedSteel.roughnessMap,
    roughness: 0.3,
    metalness: 0.88,
  });
  const matCopper = new THREE.MeshStandardMaterial({
    map: copperPBR.map,
    bumpMap: copperPBR.bumpMap,
    bumpScale: 0.03,
    roughnessMap: copperPBR.roughnessMap,
    roughness: 0.32,
    metalness: 0.88,
  });
  const matWoodPlank = new THREE.MeshStandardMaterial({
    map: woodPlank.map,
    bumpMap: woodPlank.bumpMap,
    bumpScale: 0.05,
    roughnessMap: woodPlank.roughnessMap,
    roughness: 0.82,
  });
  const matWoodDark = new THREE.MeshStandardMaterial({
    map: woodDark.map,
    bumpMap: woodDark.bumpMap,
    bumpScale: 0.05,
    roughnessMap: woodDark.roughnessMap,
    roughness: 0.86,
  });
  const matBark = new THREE.MeshStandardMaterial({
    map: barkPBR.map,
    bumpMap: barkPBR.bumpMap,
    bumpScale: 0.075,
    roughness: 0.94,
  });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0x7aa6be,
    roughness: 0.05,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.95,
  });
  const matBrickWall = new THREE.MeshStandardMaterial({
    map: exposedBrick.map,
    bumpMap: exposedBrick.bumpMap,
    bumpScale: 0.095,
    roughness: 0.92,
  });
  const matGentengRed = new THREE.MeshStandardMaterial({
    map: gentengRed.map,
    bumpMap: gentengRed.bumpMap,
    bumpScale: 0.1,
    roughness: 0.78,
  });
  const matGentengSlate = new THREE.MeshStandardMaterial({
    map: gentengSlate.map,
    bumpMap: gentengSlate.bumpMap,
    bumpScale: 0.09,
    roughness: 0.74,
  });
  const matRustyZinc = new THREE.MeshStandardMaterial({
    map: rustyZinc.map,
    bumpMap: rustyZinc.bumpMap,
    bumpScale: 0.075,
    roughnessMap: rustyZinc.roughnessMap,
    roughness: 0.82,
    metalness: 0.52,
    side: THREE.DoubleSide,
  });
  const matEarth = new THREE.MeshStandardMaterial({
    map: earthSoil.map,
    bumpMap: earthSoil.bumpMap,
    bumpScale: 0.14,
    roughness: 0.96,
  });
  const matTile = new THREE.MeshStandardMaterial({
    map: tilesPBR.map,
    bumpMap: tilesPBR.bumpMap,
    bumpScale: 0.035,
    roughnessMap: tilesPBR.roughnessMap,
    roughness: 0.35,
  });
  const matClothCheck = new THREE.MeshStandardMaterial({
    map: clothCheck.map,
    bumpMap: clothCheck.bumpMap,
    bumpScale: 0.025,
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
  const matCurtainGlass = new THREE.MeshStandardMaterial({
    map: curtainGlass.map,
    emissiveMap: curtainGlass.emissiveMap,
    emissive: new THREE.Color(0xfff1d6),
    emissiveIntensity: 0.65,
    roughnessMap: curtainGlass.roughnessMap,
    roughness: 0.18,
    metalness: 0.78,
  });
  const treeLeafMat = new THREE.MeshStandardMaterial({
    map: leafClusterTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.66,
    emissive: 0x264a12,
    emissiveIntensity: 0.18,
  });

  // 72-Card Instanced SSS Botanical Tropical Tree (Matches video_tanah_kosong / ep01!)
  function makeTropicalTree(x, z, scale = 1.0, seed = 1, cardCount = 68) {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    t.scale.setScalar(scale);

    let s = seed * 12347;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.27, 3.0, 9), matBark);
    trunk.position.y = 1.5;
    trunk.rotation.z = (rnd() - 0.5) * 0.08;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    t.add(trunk);

    for (const ang of [0.4, 2.5, 4.6]) {
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.5, 6), matBark);
      limb.position.set(Math.cos(ang) * 0.45, 2.95, Math.sin(ang) * 0.45);
      limb.rotation.z = -Math.cos(ang) * 0.58;
      limb.rotation.x = Math.sin(ang) * 0.58;
      limb.castShadow = true;
      t.add(limb);
    }

    const cardGeo = new THREE.PlaneGeometry(1.52, 1.52);
    const inst = new THREE.InstancedMesh(cardGeo, treeLeafMat, cardCount);
    inst.castShadow = true;
    inst.receiveShadow = true;
    inst.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: leafClusterTex,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
    });

    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const tints = [0x7eb855, 0xa2cc68, 0x659942, 0xb8d678, 0x548538];
    const coreCut = Math.floor(cardCount * 0.32);

    for (let i = 0; i < cardCount; i++) {
      const isCore = i < coreCut;
      const phi = Math.acos(1 - 2 * ((i + 0.5) / cardCount));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i + rnd() * 0.55;
      const rad = isCore ? 0.25 + rnd() * 0.72 : 0.78 + rnd() * 1.05;
      const cx = Math.sin(phi) * Math.cos(theta) * rad * 1.35;
      const cy = 3.78 + Math.cos(phi) * rad * 0.94;
      const cz = Math.sin(phi) * Math.sin(theta) * rad * 1.22;

      dummy.position.set(cx, cy, cz);
      dummy.rotation.set(rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI);
      const sc = isCore ? 0.92 + rnd() * 0.48 : 0.74 + rnd() * 0.56;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);

      col.setHex(tints[Math.floor(rnd() * tints.length)]);
      const heightShade = THREE.MathUtils.clamp((cy - 2.55) / 2.25, 0.48, 1.12);
      col.multiplyScalar(isCore ? heightShade * 0.65 : heightShade);
      inst.setColorAt(i, col);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    t.add(inst);
    return t;
  }

  return {
    asphalt,
    sidewalk,
    plasterCream,
    plasterWhite,
    plasterTeal,
    plasterOchre,
    plasterSage,
    rollingTeal,
    causticTex,
    leafClusterTex,
    wildWeedTex,
    contactShadowTex,
    plasterMat,
    matConcreteDark,
    matIronBlack,
    matBrushedSteel,
    matCopper,
    matWoodPlank,
    matWoodDark,
    matBark,
    matGlass,
    matBrickWall,
    matGentengRed,
    matGentengSlate,
    matRustyZinc,
    matEarth,
    matTile,
    matClothCheck,
    matCurtainGlass,
    treeLeafMat,
    makeTropicalTree,
  };
}

/**
 * pbr_textures.js — High-Detail Procedural Photogrammetry-Style PBR Texture Library (Three.js r188)
 * Adheres strictly to README.md 3D Standards:
 * - Photorealistic / Hyperrealistic 3D + Photogrammetry / Quixel Megascans feel
 * - Surface Imperfections (grime, micro-scratches, weathered paint, moss, cracks, rust drips)
 * - Global Illumination (golden-hour tropical sky HDR-like equirectangular PMREM)
 * - Botanical Alpha-Cutout Foliage Textures (detailed tropical tree leaf clusters + fine alang-alang wild grass tufts)
 */

import * as THREE from "three";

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

function toTexture(canvas, { srgb = true, repeatX = 1, repeatY = 1, anisotropy = 8, clamp = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Rich Golden-Hour Tropical Sky Equirectangular Canvas for Global Illumination (GI) & Reflections.
 */
export function createTropicalSkyEnvironment(renderer) {
  const w = 1024;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, "#1c4d8c");
  grad.addColorStop(0.24, "#3f7ec2");
  grad.addColorStop(0.41, "#8bbbe0");
  grad.addColorStop(0.485, "#f5d7ab");
  grad.addColorStop(0.515, "#f8c98a");
  grad.addColorStop(0.55, "#b39675");
  grad.addColorStop(0.74, "#655d51");
  grad.addColorStop(1.0, "#38342d");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Warm late-afternoon sun disc & atmospheric scattering glow
  const sunX = w * 0.72;
  const sunY = h * 0.36;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 240);
  halo.addColorStop(0.0, "rgba(255, 250, 224, 1.0)");
  halo.addColorStop(0.11, "rgba(255, 226, 168, 0.92)");
  halo.addColorStop(0.4, "rgba(255, 198, 130, 0.38)");
  halo.addColorStop(1.0, "rgba(255, 190, 120, 0.0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Volumetric backlit tropical cumulus cloud puffs (golden lit tops, cool blue-grey undersides)
  const rand = mulberry32(42);
  for (let i = 0; i < 42; i++) {
    const cx = rand() * w;
    const cy = h * (0.16 + rand() * 0.28);
    const rx = 38 + rand() * 92;
    const ry = 10 + rand() * 22;

    // Cool cloud base shadow
    const baseG = ctx.createRadialGradient(cx, cy + ry * 0.25, rx * 0.08, cx, cy + ry * 0.2, rx);
    baseG.addColorStop(0, "rgba(138, 152, 174, 0.36)");
    baseG.addColorStop(1, "rgba(138, 152, 174, 0)");
    ctx.fillStyle = baseG;
    ctx.beginPath();
    ctx.ellipse(cx, cy + ry * 0.2, rx, ry * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm golden sunlit cloud crown
    const topG = ctx.createRadialGradient(cx + rx * 0.12, cy - ry * 0.25, rx * 0.06, cx, cy - ry * 0.1, rx * 0.92);
    topG.addColorStop(0, "rgba(255, 246, 226, 0.72)");
    topG.addColorStop(0.55, "rgba(252, 232, 202, 0.28)");
    topG.addColorStop(1, "rgba(252, 232, 202, 0)");
    ctx.fillStyle = topG;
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

  return {
    background: equirect,
    environment: envRT.texture,
  };
}

/**
 * Photogrammetry-style weathered Indonesian asphalt road with aggregate grain, tire tracks, cracks & dashed markings.
 */
export function createAsphaltPBR(repeatX = 8, repeatY = 2) {
  const s = 512;
  const colC = makeCanvas(s, s);
  const roughC = makeCanvas(s, s);
  const bumpC = makeCanvas(s, s);
  const cCtx = colC.getContext("2d");
  const rCtx = roughC.getContext("2d");
  const bCtx = bumpC.getContext("2d");
  const rand = mulberry32(101);

  cCtx.fillStyle = "#34373c";
  cCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = "#c8c8c8";
  rCtx.fillRect(0, 0, s, s);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, s, s);

  for (const ty of [130, 360]) {
    const g = cCtx.createLinearGradient(0, ty - 55, 0, ty + 55);
    g.addColorStop(0, "rgba(18,20,24,0)");
    g.addColorStop(0.5, "rgba(18,20,24,0.26)");
    g.addColorStop(1, "rgba(18,20,24,0)");
    cCtx.fillStyle = g;
    cCtx.fillRect(0, ty - 55, s, 110);

    const rg = rCtx.createLinearGradient(0, ty - 45, 0, ty + 45);
    rg.addColorStop(0, "rgba(105,105,105,0)");
    rg.addColorStop(0.5, "rgba(105,105,105,0.48)");
    rg.addColorStop(1, "rgba(105,105,105,0)");
    rCtx.fillStyle = rg;
    rCtx.fillRect(0, ty - 45, s, 90);
  }

  for (let i = 0; i < 18000; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const sz = 1 + rand() * 2.2;
    const v = 38 + Math.floor(rand() * 48);
    cCtx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
    cCtx.fillRect(x, y, sz, sz);
    const bv = 85 + Math.floor(rand() * 90);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, sz, sz);
  }

  cCtx.strokeStyle = "rgba(15, 16, 18, 0.72)";
  bCtx.strokeStyle = "rgba(18, 18, 18, 0.92)";
  for (let k = 0; k < 6; k++) {
    let px = rand() * s;
    let py = rand() * s;
    cCtx.lineWidth = 1.2;
    bCtx.lineWidth = 2.0;
    cCtx.beginPath();
    bCtx.beginPath();
    cCtx.moveTo(px, py);
    bCtx.moveTo(px, py);
    for (let step = 0; step < 9; step++) {
      px += (rand() - 0.5) * 44;
      py += (rand() - 0.5) * 44;
      cCtx.lineTo(px, py);
      bCtx.lineTo(px, py);
    }
    cCtx.stroke();
    bCtx.stroke();
  }

  cCtx.fillStyle = "rgba(232, 228, 216, 0.76)";
  cCtx.fillRect(48, s / 2 - 10, 220, 20);
  for (let i = 0; i < 420; i++) {
    cCtx.fillStyle = "rgba(52,55,60,0.58)";
    cCtx.fillRect(48 + rand() * 220, s / 2 - 10 + rand() * 20, 3, 2);
  }

  return {
    map: toTexture(colC, { srgb: true, repeatX, repeatY }),
    roughnessMap: toTexture(roughC, { srgb: false, repeatX, repeatY }),
    bumpMap: toTexture(bumpC, { srgb: false, repeatX, repeatY }),
  };
}

/**
 * Weathered Indonesian Concrete Sidewalk (Trotoar) with paving slab joints, dirt grime,
 * subtle weeds/moss in seams, and yellow tactile guiding blocks.
 */
export function createSidewalkPBR(repeatX = 14, repeatY = 1) {
  const s = 512;
  const colC = makeCanvas(s, s);
  const roughC = makeCanvas(s, s);
  const bumpC = makeCanvas(s, s);
  const cCtx = colC.getContext("2d");
  const rCtx = roughC.getContext("2d");
  const bCtx = bumpC.getContext("2d");
  const rand = mulberry32(202);

  cCtx.fillStyle = "#b2ada3";
  cCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = "#d8d8d8";
  rCtx.fillRect(0, 0, s, s);
  bCtx.fillStyle = "#909090";
  bCtx.fillRect(0, 0, s, s);

  const step = s / 4;
  for (let gx = 0; gx < 4; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      const shade = 160 + Math.floor(rand() * 24);
      cCtx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 10})`;
      cCtx.fillRect(gx * step + 3, gy * step + 3, step - 6, step - 6);
      cCtx.strokeStyle = "#625d55";
      cCtx.lineWidth = 5;
      cCtx.strokeRect(gx * step, gy * step, step, step);
      bCtx.strokeStyle = "#222222";
      bCtx.lineWidth = 6;
      bCtx.strokeRect(gx * step, gy * step, step, step);
    }
  }

  // Iconic Indonesian Yellow Tactile Guiding Strip
  const ty = 216;
  const th = 72;
  cCtx.fillStyle = "#cfa024";
  cCtx.fillRect(0, ty, s, th);
  bCtx.fillStyle = "#b8b8b8";
  bCtx.fillRect(0, ty, s, th);
  for (let ry = ty + 10; ry < ty + th - 6; ry += 14) {
    cCtx.fillStyle = "#e4b73b";
    cCtx.fillRect(0, ry, s, 6);
    cCtx.fillStyle = "#8f6710";
    cCtx.fillRect(0, ry + 6, s, 3);
    bCtx.fillStyle = "#f0f0f0";
    bCtx.fillRect(0, ry, s, 6);
  }

  for (let i = 0; i < 12000; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const alpha = 0.05 + rand() * 0.14;
    cCtx.fillStyle = rand() > 0.5 ? `rgba(58,53,46,${alpha})` : `rgba(235,230,220,${alpha * 0.65})`;
    cCtx.fillRect(x, y, 2 + rand() * 3, 2 + rand() * 3);
    const rv = 175 + Math.floor(rand() * 70);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, y, 3, 3);
  }

  // Subtle grime & oil spots near gutter
  const grime = cCtx.createLinearGradient(0, s - 80, 0, s);
  grime.addColorStop(0, "rgba(42,46,34,0)");
  grime.addColorStop(1, "rgba(38,42,30,0.46)");
  cCtx.fillStyle = grime;
  cCtx.fillRect(0, s - 80, s, 80);

  return {
    map: toTexture(colC, { srgb: true, repeatX, repeatY }),
    roughnessMap: toTexture(roughC, { srgb: false, repeatX, repeatY }),
    bumpMap: toTexture(bumpC, { srgb: false, repeatX, repeatY }),
  };
}

/**
 * Weathered Indonesian Plaster / Stucco Wall with rain streaks & lower splash dirt.
 */
export function createPlasterWallPBR(baseHex = "#e8dfd1", seed = 303, repeatX = 2, repeatY = 2) {
  const s = 512;
  const colC = makeCanvas(s, s);
  const bumpC = makeCanvas(s, s);
  const roughC = makeCanvas(s, s);
  const cCtx = colC.getContext("2d");
  const bCtx = bumpC.getContext("2d");
  const rCtx = roughC.getContext("2d");
  const rand = mulberry32(seed);

  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, s, s);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = "#d2d2d2";
  rCtx.fillRect(0, 0, s, s);

  for (let i = 0; i < 240; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const r = 16 + rand() * 52;
    const g = cCtx.createRadialGradient(x, y, 2, x, y, r);
    const dark = rand() > 0.45;
    g.addColorStop(0, dark ? "rgba(65,58,48,0.09)" : "rgba(255,252,245,0.07)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  for (let i = 0; i < 28; i++) {
    const rx = rand() * s;
    const len = 80 + rand() * 260;
    const g = cCtx.createLinearGradient(rx, 0, rx, len);
    g.addColorStop(0, "rgba(58,54,46,0.22)");
    g.addColorStop(1, "rgba(58,54,46,0)");
    cCtx.fillStyle = g;
    cCtx.fillRect(rx, 0, 4 + rand() * 10, len);
  }

  const damp = cCtx.createLinearGradient(0, s - 120, 0, s);
  damp.addColorStop(0, "rgba(56,50,40,0)");
  damp.addColorStop(1, "rgba(54,48,38,0.36)");
  cCtx.fillStyle = damp;
  cCtx.fillRect(0, s - 120, s, 120);

  for (let i = 0; i < 9500; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const v = 96 + Math.floor(rand() * 64);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(x, y, 2, 2);
    const rv = 185 + Math.floor(rand() * 60);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, y, 3, 3);
  }

  return {
    map: toTexture(colC, { srgb: true, repeatX, repeatY }),
    bumpMap: toTexture(bumpC, { srgb: false, repeatX, repeatY }),
    roughnessMap: toTexture(roughC, { srgb: false, repeatX, repeatY }),
  };
}

/**
 * Exposed Unplastered Red Brick & Raw Cement Side Wall (with gritty mortar, concrete patches & tropical moss!).
 */
export function createExposedBrickPBR(repeatX = 3, repeatY = 2) {
  const s = 512;
  const colC = makeCanvas(s, s);
  const bumpC = makeCanvas(s, s);
  const cCtx = colC.getContext("2d");
  const bCtx = bumpC.getContext("2d");
  const rand = mulberry32(404);

  cCtx.fillStyle = "#7d7972";
  cCtx.fillRect(0, 0, s, s);
  bCtx.fillStyle = "#2d2d2d";
  bCtx.fillRect(0, 0, s, s);

  const rows = 18;
  const cols = 8;
  const bh = s / rows;
  const bw = s / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * bw + offset;
      const y = r * bh;
      const red = 122 + Math.floor(rand() * 48);
      const grn = 60 + Math.floor(rand() * 26);
      const blu = 46 + Math.floor(rand() * 20);
      cCtx.fillStyle = `rgb(${red},${grn},${blu})`;
      cCtx.fillRect(x + 2.5, y + 2.5, bw - 5, bh - 5);

      const bv = 155 + Math.floor(rand() * 75);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x + 2.5, y + 2.5, bw - 5, bh - 5);
    }
  }

  // Raw cement trowel smears & rain erosion streaks
  for (let i = 0; i < 22; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const rad = 26 + rand() * 68;
    const g = cCtx.createRadialGradient(x, y, 4, x, y, rad);
    g.addColorStop(0, "rgba(122,120,114,0.62)");
    g.addColorStop(1, "rgba(122,120,114,0)");
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(x, y, rad, 0, Math.PI * 2);
    cCtx.fill();
  }
  // Vertical tropical damp & algae streaks down from eaves
  for (let i = 0; i < 24; i++) {
    const rx = rand() * s;
    const len = 110 + rand() * 320;
    const g = cCtx.createLinearGradient(rx, 0, rx, len);
    g.addColorStop(0, "rgba(32, 36, 26, 0.34)");
    g.addColorStop(1, "rgba(32, 36, 26, 0)");
    cCtx.fillStyle = g;
    cCtx.fillRect(rx, 0, 5 + rand() * 14, len);
  }
  const moss = cCtx.createLinearGradient(0, s - 140, 0, s);
  moss.addColorStop(0, "rgba(44,62,32,0)");
  moss.addColorStop(1, "rgba(42,58,28,0.68)");
  cCtx.fillStyle = moss;
  cCtx.fillRect(0, s - 140, s, 140);

  return {
    map: toTexture(colC, { srgb: true, repeatX, repeatY }),
    bumpMap: toTexture(bumpC, { srgb: false, repeatX, repeatY }),
  };
}

/**
 * Indonesian Terracotta / Slate Clay Roof Tiles (Genteng) with weathering & moss specks.
 */
export function createGentengPBR(baseTone = "terracotta", repeatX = 4, repeatY = 3) {
  const s = 512;
  const colC = makeCanvas(s, s);
  const bumpC = makeCanvas(s, s);
  const cCtx = colC.getContext("2d");
  const bCtx = bumpC.getContext("2d");
  const rand = mulberry32(baseTone === "terracotta" ? 505 : 506);

  const isDark = baseTone === "slate";
  cCtx.fillStyle = isDark ? "#383f45" : "#964329";
  cCtx.fillRect(0, 0, s, s);
  bCtx.fillStyle = "#404040";
  bCtx.fillRect(0, 0, s, s);

  const rows = 10;
  const cols = 10;
  const th = s / rows;
  const tw = s / cols;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * tw;
      const y = r * th;
      const g = cCtx.createLinearGradient(x, y, x + tw, y);
      if (isDark) {
        const d = Math.floor(rand() * 18);
        g.addColorStop(0, `rgb(${40 + d},${46 + d},${52 + d})`);
        g.addColorStop(0.55, `rgb(${74 + d},${82 + d},${90 + d})`);
        g.addColorStop(1, `rgb(${32 + d},${38 + d},${44 + d})`);
      } else {
        const d = Math.floor(rand() * 28);
        g.addColorStop(0, `rgb(${114 + d},${48 + d * 0.5},${28 + d * 0.4})`);
        g.addColorStop(0.55, `rgb(${172 + d},${78 + d * 0.6},${44 + d * 0.4})`);
        g.addColorStop(1, `rgb(${96 + d},${40 + d * 0.4},${22 + d * 0.3})`);
      }
      cCtx.fillStyle = g;
      cCtx.fillRect(x, y, tw, th - 3);
      cCtx.fillStyle = "rgba(18,12,10,0.48)";
      cCtx.fillRect(x, y + th - 5, tw, 5);

      const bg = bCtx.createLinearGradient(x, y, x + tw, y);
      bg.addColorStop(0, "#404040");
      bg.addColorStop(0.55, "#e6e6e6");
      bg.addColorStop(1, "#303030");
      bCtx.fillStyle = bg;
      bCtx.fillRect(x, y, tw, th - 4);
    }
  }
  // Subtle roof weathering patina
  for (let i = 0; i < 40; i++) {
    const px = rand() * s;
    const py = rand() * s;
    const rad = 14 + rand() * 38;
    const mg = cCtx.createRadialGradient(px, py, 2, px, py, rad);
    mg.addColorStop(0, "rgba(38,44,30,0.28)");
    mg.addColorStop(1, "rgba(38,44,30,0)");
    cCtx.fillStyle = mg;
    cCtx.beginPath();
    cCtx.arc(px, py, rad, 0, Math.PI * 2);
    cCtx.fill();
  }

  return {
    map: toTexture(colC, { srgb: true, repeatX, repeatY }),
    bumpMap: toTexture(bumpC, { srgb: false, repeatX, repeatY }),
  };
}

/**
 * Photogrammetry Organic Empty-Lot Earth / Mud / Pebbles / Wild Moss texture.
 */
export function createEarthSoilPBR(repeatX = 3, repeatY = 4) {
  const s = 512;
  const colC = makeCanvas(s, s);
  const bumpC = makeCanvas(s, s);
  const roughC = makeCanvas(s, s);
  const cCtx = colC.getContext("2d");
  const bCtx = bumpC.getContext("2d");
  const rCtx = roughC.getContext("2d");
  const rand = mulberry32(606);

  cCtx.fillStyle = "#523e2b";
  cCtx.fillRect(0, 0, s, s);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = "#e0e0e0";
  rCtx.fillRect(0, 0, s, s);

  for (let i = 0; i < 240; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const rad = 16 + rand() * 58;
    const pick = rand();
    const col =
      pick < 0.35
        ? "rgba(52,36,22,0.42)"
        : pick < 0.65
        ? "rgba(104,80,52,0.32)"
        : "rgba(62,82,36,0.42)";
    const g = cCtx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, col);
    g.addColorStop(1, "rgba(0,0,0,0)");
    cCtx.fillStyle = g;
    cCtx.beginPath();
    cCtx.arc(x, y, rad, 0, Math.PI * 2);
    cCtx.fill();
  }

  for (let i = 0; i < 14000; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const sz = 1 + rand() * 3.2;
    const t = rand();
    cCtx.fillStyle = t < 0.2 ? "#847462" : t < 0.55 ? "#3e2d1d" : "#624d34";
    cCtx.fillRect(x, y, sz, sz);
    const bv = 50 + Math.floor(rand() * 165);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, sz, sz);
  }

  return {
    map: toTexture(colC, { srgb: true, repeatX, repeatY }),
    bumpMap: toTexture(bumpC, { srgb: false, repeatX, repeatY }),
    roughnessMap: toTexture(roughC, { srgb: false, repeatX, repeatY }),
  };
}

/**
 * High-Detail Rusted Corrugated Zinc (Seng Karat) & Rolling Door Metal Slats.
 * Realistic fine corrugation, vertical drip rust streaks, flaky bottom oxidation (NO blurry circles!).
 */
export function createMetalSlatsPBR({ rusted = false, baseHex = "#486b7a", repeatX = 2, repeatY = 2 } = {}) {
  const s = 512;
  const colC = makeCanvas(s, s);
  const bumpC = makeCanvas(s, s);
  const roughC = makeCanvas(s, s);
  const cCtx = colC.getContext("2d");
  const bCtx = bumpC.getContext("2d");
  const rCtx = roughC.getContext("2d");
  const rand = mulberry32(rusted ? 719 : 708);

  cCtx.fillStyle = rusted ? "#7e858c" : baseHex;
  cCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = rusted ? "#a6a6a6" : "#8c8c8c";
  rCtx.fillRect(0, 0, s, s);

  const count = rusted ? 26 : 22;
  for (let i = 0; i < count; i++) {
    if (rusted) {
      const x = (i / count) * s;
      const w = s / count;
      const g = cCtx.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, "rgba(0,0,0,0.34)");
      g.addColorStop(0.45, "rgba(255,255,255,0.22)");
      g.addColorStop(1, "rgba(0,0,0,0.34)");
      cCtx.fillStyle = g;
      cCtx.fillRect(x, 0, w, s);
      const bg = bCtx.createLinearGradient(x, 0, x + w, 0);
      bg.addColorStop(0, "#242424");
      bg.addColorStop(0.48, "#f5f5f5");
      bg.addColorStop(1, "#242424");
      bCtx.fillStyle = bg;
      bCtx.fillRect(x, 0, w, s);
    } else {
      const y = (i / count) * s;
      const h = s / count;
      cCtx.fillStyle = "rgba(0,0,0,0.28)";
      cCtx.fillRect(0, y, s, 3);
      cCtx.fillStyle = "rgba(255,255,255,0.12)";
      cCtx.fillRect(0, y + 3, s, 3);
      bCtx.fillStyle = "#282828";
      bCtx.fillRect(0, y, s, 4);
      bCtx.fillStyle = "#d4d4d4";
      bCtx.fillRect(0, y + 4, s, h - 4);
    }
  }

  if (rusted) {
    // Bottom moisture-wicking rust band + vertical oxidized streaks along corrugation valleys
    const botRust = cCtx.createLinearGradient(0, s * 0.52, 0, s);
    botRust.addColorStop(0, "rgba(112, 48, 20, 0)");
    botRust.addColorStop(0.55, "rgba(116, 52, 22, 0.52)");
    botRust.addColorStop(1, "rgba(74, 32, 14, 0.88)");
    cCtx.fillStyle = botRust;
    cCtx.fillRect(0, s * 0.52, s, s * 0.48);

    // Fine vertical rust drips & corroded flaky specks
    for (let i = 0; i < 160; i++) {
      const rx = rand() * s;
      const ry = rand() * s * 0.85;
      const rw = 2 + rand() * 9;
      const rh = 24 + rand() * 145;
      const dg = cCtx.createLinearGradient(rx, ry, rx, ry + rh);
      dg.addColorStop(0, "rgba(128, 56, 22, 0.55)");
      dg.addColorStop(0.6, "rgba(96, 40, 16, 0.35)");
      dg.addColorStop(1, "rgba(96, 40, 16, 0)");
      cCtx.fillStyle = dg;
      cCtx.fillRect(rx, ry, rw, rh);
      rCtx.fillStyle = "rgba(240,240,240,0.65)";
      rCtx.fillRect(rx, ry, rw, rh * 0.7);
    }
    for (let i = 0; i < 6500; i++) {
      const sx = rand() * s;
      const sy = rand() * s;
      const nearBot = sy / s;
      if (rand() < 0.25 + nearBot * 0.65) {
        cCtx.fillStyle = rand() > 0.4 ? "rgba(104,44,18,0.45)" : "rgba(148,72,28,0.35)";
        cCtx.fillRect(sx, sy, 1.5 + rand() * 3.5, 1.5 + rand() * 3.5);
      }
    }
  }

  return {
    map: toTexture(colC, { srgb: true, repeatX, repeatY }),
    bumpMap: toTexture(bumpC, { srgb: false, repeatX, repeatY }),
    roughnessMap: toTexture(roughC, { srgb: false, repeatX, repeatY }),
  };
}

/**
 * Procedural Tropical Tree Bark PBR (fissures, warm brown grain, lichen specks).
 */
export function createBarkPBR(repeatX = 2, repeatY = 3) {
  const s = 256;
  const colC = makeCanvas(s, s);
  const bumpC = makeCanvas(s, s);
  const cCtx = colC.getContext("2d");
  const bCtx = bumpC.getContext("2d");
  const rand = mulberry32(909);

  cCtx.fillStyle = "#4b3b2c";
  cCtx.fillRect(0, 0, s, s);
  bCtx.fillStyle = "#787878";
  bCtx.fillRect(0, 0, s, s);

  for (let i = 0; i < 240; i++) {
    const x = rand() * s;
    const w = 2 + rand() * 7;
    cCtx.fillStyle = rand() > 0.5 ? "rgba(32,24,18,0.55)" : "rgba(96,80,64,0.35)";
    cCtx.fillRect(x, 0, w, s);
    bCtx.fillStyle = rand() > 0.5 ? "#303030" : "#c8c8c8";
    bCtx.fillRect(x, 0, w, s);
  }
  for (let i = 0; i < 1200; i++) {
    cCtx.fillStyle = rand() > 0.75 ? "rgba(92,108,68,0.28)" : "rgba(28,20,14,0.35)";
    cCtx.fillRect(rand() * s, rand() * s, 2 + rand() * 4, 4 + rand() * 14);
  }

  return {
    map: toTexture(colC, { srgb: true, repeatX, repeatY }),
    bumpMap: toTexture(bumpC, { srgb: false, repeatX, repeatY }),
  };
}

/**
 * High-Detail Alpha-Cutout Tropical Leaf Cluster Texture for Photorealistic 3D Trees!
 */
export function createLeafClusterTexture() {
  const s = 512;
  const c = makeCanvas(s, s);
  const ctx = c.getContext("2d");
  const rand = mulberry32(1111);

  ctx.clearRect(0, 0, s, s);

  // Fine branching dark twigs radiating from center
  ctx.strokeStyle = "#3f3222";
  ctx.lineCap = "round";
  for (let b = 0; b < 9; b++) {
    const ang = (b / 9) * Math.PI * 2 + (rand() - 0.5) * 0.4;
    const len = 110 + rand() * 90;
    ctx.lineWidth = 4 + rand() * 3;
    ctx.beginPath();
    ctx.moveTo(s / 2, s / 2);
    ctx.quadraticCurveTo(
      s / 2 + Math.cos(ang + 0.25) * len * 0.5,
      s / 2 + Math.sin(ang + 0.25) * len * 0.5,
      s / 2 + Math.cos(ang) * len,
      s / 2 + Math.sin(ang) * len
    );
    ctx.stroke();
  }

  // 75 realistic layered tropical mango/angsana leaves with midribs & sunlit specular variation
  const leafPalette = ["#27541f", "#346926", "#447e2d", "#559436", "#6aa83f", "#2e5f23"];
  for (let i = 0; i < 78; i++) {
    const r = Math.pow(rand(), 0.65) * 190;
    const theta = rand() * Math.PI * 2;
    const lx = s / 2 + Math.cos(theta) * r;
    const ly = s / 2 + Math.sin(theta) * r;
    const lw = 28 + rand() * 34;
    const lh = 13 + rand() * 14;
    const rot = theta + (rand() - 0.5) * 1.1;

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);

    // Pointed elliptical leaf silhouette
    const col = leafPalette[Math.floor(rand() * leafPalette.length)];
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-lw * 0.55, 0);
    ctx.quadraticCurveTo(0, -lh, lw * 0.58, 0);
    ctx.quadraticCurveTo(0, lh, -lw * 0.55, 0);
    ctx.closePath();
    ctx.fill();

    // Subtle sunlit upper half + leaf midrib vein
    ctx.fillStyle = "rgba(185, 224, 96, 0.18)";
    ctx.beginPath();
    ctx.moveTo(-lw * 0.5, 0);
    ctx.quadraticCurveTo(0, -lh * 0.85, lw * 0.52, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(195, 225, 118, 0.35)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-lw * 0.45, 0);
    ctx.lineTo(lw * 0.48, 0);
    ctx.stroke();

    ctx.restore();
  }

  return toTexture(c, { srgb: true, clamp: true, anisotropy: 8 });
}

/**
 * Photogrammetry-Style Alpha-Cutout Indonesian Wild Alang-Alang Grass & Tropical Weed Tuft!
 * Replaces chunky low-poly cones with thin tapered curving grass blades, dry straw & broadleaf weeds.
 */
export function createWildWeedTuftTexture() {
  const s = 512;
  const c = makeCanvas(s, s);
  const ctx = c.getContext("2d");
  const rand = mulberry32(1337);

  ctx.clearRect(0, 0, s, s);

  // 42 slender curving alang-alang blades + golden dry grass stalks
  for (let i = 0; i < 46; i++) {
    const baseX = 56 + rand() * (s - 112);
    const height = 160 + rand() * 315;
    const lean = (baseX - s / 2) * 0.55 + (rand() - 0.5) * 145;
    const width = 5 + rand() * 9;

    const isDry = rand() < 0.18;
    const g = ctx.createLinearGradient(baseX, s, baseX + lean, s - height);
    if (isDry) {
      g.addColorStop(0, "#5e5128");
      g.addColorStop(0.55, "#9c8a44");
      g.addColorStop(1, "#c9b86b");
    } else {
      const bright = rand();
      g.addColorStop(0, "#243d14");
      g.addColorStop(0.45, bright > 0.5 ? "#4a7824" : "#3a661c");
      g.addColorStop(1, bright > 0.5 ? "#87b53c" : "#6b992e");
    }

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(baseX - width * 0.5, s);
    ctx.quadraticCurveTo(baseX + lean * 0.35 - width * 0.25, s - height * 0.55, baseX + lean, s - height);
    ctx.quadraticCurveTo(baseX + lean * 0.35 + width * 0.3, s - height * 0.52, baseX + width * 0.5, s);
    ctx.closePath();
    ctx.fill();
  }

  // Low broadleaf tropical weed leaves near base for organic density
  for (let i = 0; i < 16; i++) {
    const lx = 80 + rand() * (s - 160);
    const ly = s - 28 - rand() * 115;
    const lw = 24 + rand() * 30;
    const lh = 12 + rand() * 14;
    const rot = (rand() - 0.5) * 1.4;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.fillStyle = rand() > 0.5 ? "#35611f" : "#497828";
    ctx.beginPath();
    ctx.ellipse(0, 0, lw * 0.5, lh * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return toTexture(c, { srgb: true, clamp: true, anisotropy: 8 });
}

/**
 * Soft radial ground contact shadow texture (Ambient Occlusion disk under 2.5D character feet).
 */
export function createContactShadowTexture() {
  const s = 128;
  const c = makeCanvas(s, s);
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2);
  g.addColorStop(0.0, "rgba(18, 16, 14, 0.52)");
  g.addColorStop(0.55, "rgba(18, 16, 14, 0.24)");
  g.addColorStop(1.0, "rgba(18, 16, 14, 0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  return toTexture(c, { srgb: true, clamp: true });
}

/**
 * Weathered Indonesian Signage Texture (Toko, Warung, Tanah Kosong plank).
 */
export function createSignTexture({ bg, border, title, subtitle = "", titleColor = "#ffffff", subColor = "#fef08a", weathered = true }) {
  const c = makeCanvas(1024, 320);
  const ctx = c.getContext("2d");
  const rand = mulberry32(title.length * 97);

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.strokeStyle = border;
  ctx.lineWidth = 16;
  ctx.strokeRect(14, 14, c.width - 28, c.height - 28);

  ctx.fillStyle = titleColor;
  ctx.font = "900 84px Arial Black, DejaVu Sans, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, c.width / 2, subtitle ? 124 : 164);

  if (subtitle) {
    ctx.fillStyle = subColor;
    ctx.font = "700 40px DejaVu Sans, sans-serif";
    ctx.fillText(subtitle, c.width / 2, 224);
  }

  if (weathered) {
    for (let i = 0; i < 2000; i++) {
      ctx.fillStyle = rand() > 0.5 ? "rgba(35,28,22,0.09)" : "rgba(255,250,240,0.06)";
      ctx.fillRect(rand() * c.width, rand() * c.height, 3 + rand() * 8, 2 + rand() * 4);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

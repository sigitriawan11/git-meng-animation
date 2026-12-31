/**
 * worlds.js — Photorealistic Sculpted 3D Stages, Heavy Machinery, Tower Crane & Inauguration Props (EP03)
 * Episode 03: "Nambal 1 Retakan Aspal -> Proyek Jalan Abadi"
 *
 * Strictly obeys README.md Standards & User Zero-Defect Criteria:
 * - ZERO plain blank boxes, ZERO hollow Lathe back-face bugs (closed profiles + DoubleSide),
 *   ZERO Z-fighting collars, ZERO floating geometry.
 * - Modular sub-arrays for crisp 1-per-1 progressive construction builds.
 * - True 3D open steel lattice trusses on the 25-meter Tower Crane.
 */

import * as THREE from "three";
import { createSignTexture } from "./pbr_library.js";
import { buildBaseStreet, createCorrugatedMetalPBR, enableShadows } from "./worlds_street.js";

export { buildBaseStreet };

// ============================================================================
// Shared Sculpted Helpers (Wheels, Cones, Signboards, Lattice Trusses)
// ============================================================================

function makeHeavyWheel(lib, radius = 0.44, width = 0.3, rimHex = 0xd4d8de) {
  const wg = new THREE.Group();
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.9 });
  const rimMat = new THREE.MeshStandardMaterial({ color: rimHex, roughness: 0.32, metalness: 0.72 });

  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 20), rubberMat);
  tire.rotation.x = Math.PI / 2;
  tire.castShadow = true;
  wg.add(tire);

  // Sidewall shoulder torus so tire has rounded realistic profile
  for (const sz of [-width * 0.42, width * 0.42]) {
    const sh = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.86, radius * 0.14, 8, 20), rubberMat);
    sh.position.z = sz;
    wg.add(sh);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.03, 14), rimMat);
  hub.rotation.x = Math.PI / 2;
  wg.add(hub);

  // 5-spoke lug pattern
  for (let i = 0; i < 5; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.92, radius * 0.14, width + 0.05), lib.matIronBlack);
    spoke.rotation.z = (i / 5) * Math.PI;
    wg.add(spoke);
  }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.18, radius * 0.18, width + 0.08, 10), lib.matIronBlack);
  cap.rotation.x = Math.PI / 2;
  wg.add(cap);
  return wg;
}

/**
 * Closed DoubleSide LatheGeometry Traffic Cone with offset reflective white collars (ZERO hollow/Z-fighting!).
 */
function makeTrafficCone(scale = 1.0) {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x18191e, roughness: 0.85 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.36, metalness: 0.06, side: THREE.DoubleSide });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xe2e8f0,
    emissiveIntensity: 0.22,
    roughness: 0.22,
    side: THREE.DoubleSide,
  });

  // Heavy square rubber weighted base
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.42 * scale, 0.055 * scale, 0.42 * scale), baseMat);
  base.position.y = 0.0275 * scale;
  g.add(base);

  // Closed thick-walled Lathe cone profile (outer wall -> rounded top rim -> inner cavity -> closed base)
  const pts = [
    new THREE.Vector2(0.0, 0.05),
    new THREE.Vector2(0.165, 0.05),
    new THREE.Vector2(0.052, 0.72),
    new THREE.Vector2(0.044, 0.73),
    new THREE.Vector2(0.036, 0.72),
    new THREE.Vector2(0.032, 0.62),
    new THREE.Vector2(0.0, 0.62),
  ].map((p) => p.multiplyScalar(scale));
  const cone = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), orangeMat);
  g.add(cone);

  // Two crisp reflective white collars with +0.008 radius offset (prevents any Z-fighting!)
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.088 * scale, 0.112 * scale, 0.13 * scale, 18, 1, true), stripeMat);
  c1.position.y = 0.48 * scale;
  g.add(c1);

  const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.124 * scale, 0.145 * scale, 0.11 * scale, 18, 1, true), stripeMat);
  c2.position.y = 0.27 * scale;
  g.add(c2);

  return enableShadows(g);
}

function makeProjectSignBoard(lib, lines, { bg = "#facc15", border = "#111827", textColors = ["#111827", "#b91c1c", "#111827"], fontSizes = [44, 38, 30], w = 1.95, h = 1.18, beacon = false } = {}) {
  const g = new THREE.Group();
  const tex = createSignTexture(lines, { w: 512, h: 320, bg, border, textColors, fontSizes, weathered: true });
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 0.06),
    [
      lib.matIronBlack,
      lib.matIronBlack,
      lib.matIronBlack,
      lib.matIronBlack,
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 }),
      lib.matBrushedSteel,
    ]
  );
  board.position.y = 1.12;
  g.add(board);

  // Steel A-frame legs with diagonal cross-braces & ground feet
  for (const sx of [-w * 0.36, w * 0.36]) {
    const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.55, 8), lib.matIronBlack);
    legF.position.set(sx, 0.76, 0.18);
    legF.rotation.x = -0.18;
    g.add(legF);
    const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.55, 8), lib.matIronBlack);
    legB.position.set(sx, 0.76, -0.22);
    legB.rotation.x = 0.22;
    g.add(legB);
  }
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.76, 0.045, 0.045), lib.matIronBlack);
  crossbar.position.set(0, 0.32, 0.26);
  g.add(crossbar);

  let beaconMesh = null;
  if (beacon) {
    const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.08, 12), lib.matIronBlack);
    bBase.position.set(0, 1.12 + h * 0.5 + 0.04, 0);
    g.add(bBase);
    beaconMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.095, 0.18, 14),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xff6b00, emissiveIntensity: 3.2, roughness: 0.18 })
    );
    beaconMesh.position.set(0, 1.12 + h * 0.5 + 0.16, 0);
    g.add(beaconMesh);
  }

  g.userData.beacon = beaconMesh;
  return enableShadows(g);
}

/**
 * Procedural Photorealistic 30cm Asphalt Crack Decal Texture (crisp branching fissure + chipped edge aggregate).
 */
function createCrackTexture() {
  const w = 512;
  const h = 512;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, w, h);

  // Subtle dusty chipped asphalt apron along fissure
  const grad = ctx.createRadialGradient(256, 256, 18, 256, 256, 185);
  grad.addColorStop(0, "rgba(24, 24, 28, 0.65)");
  grad.addColorStop(0.55, "rgba(62, 60, 56, 0.32)");
  grad.addColorStop(1, "rgba(62, 60, 56, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Bright weathered concrete/aggregate highlight rim just beside the dark crack
  const mainPath = [
    [98, 282], [148, 256], [192, 272], [238, 240],
    [282, 254], [334, 224], [386, 246], [426, 228],
  ];
  const branchA = [[192, 272], [218, 326], [254, 356]];
  const branchB = [[282, 254], [308, 198], [338, 162]];
  const branchC = [[238, 240], [214, 194], [186, 174]];

  function drawFissure(pts, width, strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "miter";
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }

  // Pale chipped rim highlight
  drawFissure(mainPath, 26, "rgba(155, 148, 138, 0.55)");
  drawFissure(branchA, 16, "rgba(155, 148, 138, 0.45)");
  drawFissure(branchB, 14, "rgba(155, 148, 138, 0.45)");
  drawFissure(branchC, 12, "rgba(155, 148, 138, 0.4)");

  // Deep shadow chasm
  drawFissure(mainPath, 15, "#0a0b0e");
  drawFissure(branchA, 9, "#0f1014");
  drawFissure(branchB, 8, "#0f1014");
  drawFissure(branchC, 7, "#14161b");

  // Fine hairline micro-cracks
  drawFissure([[148, 256], [134, 214]], 4, "#15171c");
  drawFissure([[334, 224], [362, 278]], 4, "#15171c");

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// STAGE 1: 30cm Asphalt Crack + Loose Gravel + Impact Debris Burst (Beat 1 & 8)
// ============================================================================

export function buildStage1Crack() {
  const group = new THREE.Group();
  group.position.set(0, 0.008, 1.15);

  const crackTex = createCrackTexture();
  const crackPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 1.18),
    new THREE.MeshStandardMaterial({
      map: crackTex,
      transparent: true,
      roughness: 0.92,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  crackPlane.rotation.x = -Math.PI / 2;
  crackPlane.receiveShadow = true;
  group.add(crackPlane);

  // Scattered 3D chipped asphalt pebbles right along the crack edge
  const chipMat = new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.92 });
  const pebbles = [];
  const pCoords = [
    [-0.32, 0.08], [-0.14, -0.11], [0.08, 0.14], [0.24, -0.07],
    [0.39, 0.06], [-0.04, 0.24], [0.16, -0.22], [-0.26, -0.18],
  ];
  for (let i = 0; i < pCoords.length; i++) {
    const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.026 + (i % 3) * 0.012, 0), chipMat);
    ch.position.set(pCoords[i][0], 0.018, pCoords[i][1]);
    ch.scale.set(1.3, 0.55, 1.1);
    ch.rotation.set(i * 0.7, i * 1.1, 0);
    ch.castShadow = true;
    group.add(ch);
    pebbles.push(ch);
  }

  // Dynamic KRAK impact debris burst (used in Beat 8 when sedan cracks the fresh road!)
  const debrisBurst = new THREE.Group();
  debrisBurst.visible = false;
  const burstChips = [];
  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * Math.PI * 2 + 0.17;
    const spd = 0.8 + (i % 4) * 0.42;
    const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.032 + (i % 3) * 0.014, 0), chipMat);
    debrisBurst.add(ch);
    burstChips.push({ mesh: ch, vx: Math.cos(ang) * spd, vz: Math.sin(ang) * spd, vy: 2.2 + (i % 5) * 0.55 });
  }
  group.add(debrisBurst);

  return { group, crackPlane, pebbles, debrisBurst, burstChips };
}

// ============================================================================
// STAGE 2: Pagar Seng, Cones, Signboards (Tahap 1 & Tahap 2), Compressor & Jackhammers
// ============================================================================

export function buildStage2Tahap1(lib) {
  const group = new THREE.Group();
  group.visible = false;

  // 1. Six Sculpted Traffic Cones (built 1-per-1)
  const cones = [];
  const conePos = [
    [-2.55, 2.55], [-1.35, 2.72], [1.35, 2.72], [2.55, 2.55],
    [-2.68, -0.22], [2.68, -0.22],
  ];
  for (const [cx, cz] of conePos) {
    const c = makeTrafficCone(1.0);
    c.position.set(cx, 0, cz);
    c.userData.baseY = 0;
    group.add(c);
    cones.push(c);
  }

  // 2. Galvanized Steel Fence Posts + Corrugated Zinc Panels (Pagar Seng U-perimeter around crack!)
  const zincTex = createCorrugatedMetalPBR({ baseHex: "#9aa3ae", rustAmount: 0.25, ribs: 20, hazardBottom: true, rx: 1, ry: 1 });
  const zincMat = new THREE.MeshStandardMaterial({
    map: zincTex.map,
    bumpMap: zincTex.bumpMap,
    bumpScale: 0.055,
    roughnessMap: zincTex.roughnessMap,
    roughness: 0.48,
    metalness: 0.58,
    side: THREE.DoubleSide,
  });

  const fencePosts = [];
  const postCoords = [
    [-2.35, -0.15], [-0.8, -0.15], [0.8, -0.15], [2.35, -0.15],
    [-2.35, 2.25], [2.35, 2.25], [-1.25, 2.25], [1.25, 2.25],
  ];
  for (const [px, pz] of postCoords) {
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);
    pg.userData.baseY = 0;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.24), lib.matConcreteDark);
    foot.position.y = 0.07;
    pg.add(foot);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.56, 8), lib.matBrushedSteel);
    pole.position.y = 0.78;
    pg.add(pole);
    enableShadows(pg);
    group.add(pg);
    fencePosts.push(pg);
  }

  const fencePanels = [];
  // Rear 3 panels (z = -0.15), Left side panel (x = -2.35), Right side panel (x = +2.35), Front-left & Front-right wings (leaving middle open for camera view of jackhammers!)
  const panelSpecs = [
    { x: -1.57, z: -0.15, w: 1.56, rotY: 0 },
    { x: 0.0, z: -0.15, w: 1.6, rotY: 0 },
    { x: 1.57, z: -0.15, w: 1.56, rotY: 0 },
    { x: -2.35, z: 1.05, w: 2.4, rotY: Math.PI / 2 },
    { x: 2.35, z: 1.05, w: 2.4, rotY: Math.PI / 2 },
    { x: -1.8, z: 2.25, w: 1.12, rotY: 0 },
    { x: 1.8, z: 2.25, w: 1.12, rotY: 0 },
  ];
  for (const ps of panelSpecs) {
    const p = new THREE.Group();
    p.position.set(ps.x, 0, ps.z);
    p.rotation.y = ps.rotY;
    p.userData.baseY = 0;
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(ps.w, 1.38, 0.045), zincMat);
    sheet.position.y = 0.76;
    p.add(sheet);
    // Steel top & bottom frame rails
    for (const ry of [0.1, 1.44]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(ps.w + 0.04, 0.045, 0.065), lib.matIronBlack);
      rail.position.y = ry;
      p.add(rail);
    }
    enableShadows(p);
    group.add(p);
    fencePanels.push(p);
  }

  // 3. Project Signboards: Tahap 1 (Beat 2) and Tahap 2 (Beat 8 Punchline!)
  const signT1 = makeProjectSignBoard(lib, ["PROYEK JALAN", "TAHAP 1", "HARAP HATI-HATI"], {
    bg: "#facc15",
    border: "#111827",
    textColors: ["#111827", "#dc2626", "#111827"],
    fontSizes: [44, 52, 28],
    w: 1.48,
    h: 0.96,
    beacon: true,
  });
  signT1.position.set(-0.78, 0, 2.52);
  signT1.rotation.y = 0.14;
  signT1.userData.baseY = 0;
  group.add(signT1);

  const signT2 = makeProjectSignBoard(lib, ["PROYEK JALAN", "TAHAP 2", "5 TAHUN LAGI!"], {
    bg: "#facc15",
    border: "#dc2626",
    textColors: ["#111827", "#dc2626", "#111827"],
    fontSizes: [44, 56, 38],
    w: 1.52,
    h: 1.04,
    beacon: true,
  });
  signT2.position.set(-0.72, 0, 2.66);
  signT2.rotation.y = 0.12;
  signT2.userData.baseY = 0;
  signT2.visible = false;
  group.add(signT2);

  // 4. Sculpted Yellow Towable Portable Air Compressor feeding the jackhammers!
  const compressor = new THREE.Group();
  compressor.position.set(2.85, 0, 0.85);
  compressor.rotation.y = -0.35;
  compressor.userData.baseY = 0;
  const compYellow = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.36, metalness: 0.28 });
  const compBody = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.72, 0.78), compYellow);
  compBody.position.set(0, 0.62, 0);
  compressor.add(compBody);
  const compLid = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 0.74), lib.matIronBlack);
  compLid.position.set(0, 1.02, 0);
  compressor.add(compLid);
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 8), lib.matIronBlack);
  exhaust.position.set(0.42, 1.22, -0.18);
  compressor.add(exhaust);
  const hitch = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.07, 0.08), lib.matIronBlack);
  hitch.position.set(-0.92, 0.34, 0);
  compressor.add(hitch);
  for (const wz of [-0.44, 0.44]) {
    const wh = makeHeavyWheel(lib, 0.28, 0.16);
    wh.position.set(0, 0.28, wz);
    compressor.add(wh);
  }
  enableShadows(compressor);
  group.add(compressor);

  // 5. Two Sculpted 3D Pneumatic Jackhammers + Coiled Yellow Air Hoses biting into the crack!
  function makeJackhammer(x, z, hoseEndX, hoseEndZ) {
    const jg = new THREE.Group();
    jg.position.set(x, 0, z);
    jg.userData.baseY = 0;

    const chisel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.008, 0.42, 6), lib.matBrushedSteel);
    chisel.position.y = 0.21;
    jg.add(chisel);

    const chuck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.14, 10), lib.matIronBlack);
    chuck.position.y = 0.45;
    jg.add(chuck);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.48, 12), compYellow);
    barrel.position.y = 0.74;
    jg.add(barrel);

    const muff = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.09), lib.matIronBlack);
    muff.position.set(0.085, 0.74, 0);
    jg.add(muff);

    const tBar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.46, 8), lib.matIronBlack);
    tBar.rotation.z = Math.PI / 2;
    tBar.position.y = 1.0;
    jg.add(tBar);
    for (const gx of [-0.19, 0.19]) {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.13, 8), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.72 }));
      grip.rotation.z = Math.PI / 2;
      grip.position.set(gx, 1.0, 0);
      jg.add(grip);
    }

    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.08, 0.85, 0),
      new THREE.Vector3(0.32, 0.22, 0.12),
      new THREE.Vector3((hoseEndX - x) * 0.55, 0.04, (hoseEndZ - z) * 0.45 + 0.28),
      new THREE.Vector3(hoseEndX - x, 0.36, hoseEndZ - z),
    ]);
    const hose = new THREE.Mesh(
      new THREE.TubeGeometry(hoseCurve, 18, 0.022, 6, false),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 })
    );
    jg.add(hose);

    enableShadows(jg);
    return jg;
  }

  const jhLeft = makeJackhammer(-0.42, 1.18, 2.35, 0.9);
  const jhRight = makeJackhammer(0.46, 1.12, 2.35, 0.82);
  group.add(jhLeft, jhRight);

  // 6. Crisp Fine Concrete Dust Puffs & Flying Gravel Chips around Jackhammers!
  const dustFX = new THREE.Group();
  const dustMat = new THREE.MeshStandardMaterial({ color: 0xded9cf, roughness: 0.96, transparent: true, opacity: 0.42 });
  const chipMat = new THREE.MeshStandardMaterial({ color: 0x292d34, roughness: 0.9 });
  const dustItems = [];
  for (let i = 0; i < 24; i++) {
    const isChip = i % 3 === 0;
    const m = new THREE.Mesh(
      isChip ? new THREE.DodecahedronGeometry(0.024, 0) : new THREE.DodecahedronGeometry(0.055 + (i % 4) * 0.018, 1),
      isChip ? chipMat : dustMat
    );
    dustFX.add(m);
    dustItems.push({
      mesh: m,
      isChip,
      originX: i % 2 === 0 ? -0.42 : 0.46,
      originZ: 1.15,
      ang: (i / 24) * Math.PI * 2 * 3,
      phase: (i * 0.37) % 1.0,
      rad: 0.12 + (i % 5) * 0.06,
    });
  }
  group.add(dustFX);

  return {
    group,
    cones,
    fencePosts,
    fencePanels,
    signT1,
    signT2,
    compressor,
    jackhammers: [jhLeft, jhRight],
    dustFX,
    dustItems,
  };
}

// ============================================================================
// STAGE 3: Sculpted 3D Concrete Mixer Truck (Truk Molen) + Glossy Fresh Asphalt Overlay
// ============================================================================

function createMixerDrumTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(0, 0, 512, 512);
  // Iconic Indonesian diagonal orange/blue spiral safety stripes on mixer drum!
  ctx.fillStyle = "#ea580c";
  for (let y = -512; y < 1024; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + 256);
    ctx.lineTo(512, y + 312);
    ctx.lineTo(0, y + 56);
    ctx.closePath();
    ctx.fill();
  }
  // Subtle concrete dust wear
  ctx.fillStyle = "rgba(120, 118, 112, 0.14)";
  ctx.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

export function buildStage3MixerGlossy(lib) {
  const group = new THREE.Group();
  group.visible = false;

  // 1. Freshly-Poured Gleaming Mirror-Gloss Dark Asphalt / Concrete Overlay!
  const freshMat = new THREE.MeshPhysicalMaterial({
    color: 0x161920,
    roughness: 0.08,
    metalness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    bumpMap: lib.asphalt.bumpMap,
    bumpScale: 0.012,
  });
  // Anchored at left edge x = -11 so scaling X smoothly rolls fresh gleaming asphalt from left -> right!
  const freshPivot = new THREE.Group();
  freshPivot.position.set(-11.0, 0.012, 1.45);
  const freshGeo = new THREE.BoxGeometry(22.0, 0.022, 5.85);
  freshGeo.translate(11.0, 0, 0);
  const freshOverlay = new THREE.Mesh(freshGeo, freshMat);
  freshOverlay.receiveShadow = true;
  freshPivot.add(freshOverlay);
  group.add(freshPivot);

  // 2. Sculpted 3D Concrete Mixer Truck (Truk Molen — faces +X driving left-to-right!)
  const truck = new THREE.Group();
  truck.position.set(-6.0, 0, 1.45);
  const wheels = [];

  const cabOrange = new THREE.MeshPhysicalMaterial({
    color: 0xea580c,
    roughness: 0.22,
    metalness: 0.35,
    clearcoat: 0.85,
  });
  const darkGlass = new THREE.MeshPhysicalMaterial({
    color: 0x0b1220,
    roughness: 0.08,
    metalness: 0.85,
    clearcoat: 1.0,
  });

  // Heavy twin steel chassis rails + rear bumper
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.26, 1.95), lib.matIronBlack);
  chassis.position.set(0.05, 0.62, 0);
  truck.add(chassis);

  // Sculpted Cab-Over Truck Cabin (ExtrudeGeometry silhouette!)
  const cabShape = new THREE.Shape();
  cabShape.moveTo(1.3, 0.72);
  cabShape.lineTo(3.05, 0.72);
  cabShape.lineTo(3.12, 1.45);
  cabShape.lineTo(2.92, 2.48);
  cabShape.lineTo(2.68, 2.66);
  cabShape.lineTo(1.36, 2.66);
  cabShape.closePath();
  const cabGeo = new THREE.ExtrudeGeometry(cabShape, { depth: 1.98, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 2 });
  cabGeo.translate(0, 0, -0.99);
  const cab = new THREE.Mesh(cabGeo, cabOrange);
  truck.add(cab);

  // Windshield, side windows, chrome radiator grille, headlights, mirrors, roof beacon!
  const ws = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.82, 1.76), darkGlass);
  ws.position.set(3.01, 2.02, 0);
  ws.rotation.z = 0.16;
  truck.add(ws);
  for (const sz of [-1.06, 1.06]) {
    const sw = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.74), darkGlass);
    sw.position.set(2.15, 2.04, sz);
    if (sz < 0) sw.rotation.y = Math.PI;
    truck.add(sw);
    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.12), lib.matIronBlack);
    mir.position.set(2.85, 2.05, sz * 1.15);
    truck.add(mir);
  }
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 1.45), lib.matBrushedSteel);
  grille.position.set(3.13, 1.18, 0);
  truck.add(grille);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 2.15), lib.matIronBlack);
  bumper.position.set(3.12, 0.68, 0);
  truck.add(bumper);
  const hlMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 2.5 });
  for (const hz of [-0.74, 0.74]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.32), hlMat);
    hl.position.set(3.15, 0.96, hz);
    truck.add(hl);
  }
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.12, 0.2, 12),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 3.0 })
  );
  beacon.position.set(2.15, 2.82, 0);
  truck.add(beacon);

  // Rear Mixer Drum Support Pedestals + Water Tank
  const frontPed = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.45, 1.15), lib.matIronBlack);
  frontPed.position.set(0.95, 1.38, 0);
  truck.add(frontPed);
  const rearPed = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.65, 1.35), lib.matIronBlack);
  rearPed.position.set(-2.35, 1.48, 0);
  truck.add(rearPed);

  // Sculpted LatheGeometry Spinning Concrete Mixer Drum (tilted 14 deg, spins around its own axis!)
  const drumPivot = new THREE.Group();
  drumPivot.position.set(-0.65, 1.98, 0);
  drumPivot.rotation.z = -0.22; // tilts rear slightly upward like real mixer trucks!
  const drum = new THREE.Group();
  const drumPts = [
    new THREE.Vector2(0.0, -1.85),
    new THREE.Vector2(0.56, -1.85),
    new THREE.Vector2(1.06, -0.95),
    new THREE.Vector2(1.12, 0.15),
    new THREE.Vector2(0.95, 1.25),
    new THREE.Vector2(0.58, 1.92),
    new THREE.Vector2(0.48, 1.92),
    new THREE.Vector2(0.45, 1.65),
  ];
  const drumGeo = new THREE.LatheGeometry(drumPts, 24);
  drumGeo.rotateZ(Math.PI / 2); // align along X axis
  const drumMat = new THREE.MeshStandardMaterial({
    map: createMixerDrumTexture(),
    roughness: 0.42,
    metalness: 0.25,
    side: THREE.DoubleSide,
  });
  const drumMesh = new THREE.Mesh(drumGeo, drumMat);
  drum.add(drumMesh);

  // Raised steel reinforcing drum roller rings
  for (const rx of [-1.0, 0.0, 0.95]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rx === 0 ? 1.13 : 1.04, 0.045, 8, 24), lib.matIronBlack);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = rx;
    drum.add(ring);
  }
  drumPivot.add(drum);
  truck.add(drumPivot);

  // Rear Hopper + Articulated Discharge Chute (Talang Cor) + Pouring Wet Concrete Stream!
  const hopper = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.56, 12, 1, true), lib.matIronBlack);
  hopper.rotation.x = Math.PI;
  hopper.position.set(-2.62, 2.55, 0);
  truck.add(hopper);

  const chute = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.18, 0.42), lib.matBrushedSteel);
  chute.position.set(-3.12, 1.22, 0);
  chute.rotation.z = 0.62;
  truck.add(chute);

  const pourStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.28, 0.92, 10),
    new THREE.MeshPhysicalMaterial({ color: 0x3b4048, roughness: 0.16, clearcoat: 0.9 })
  );
  pourStream.position.set(-3.72, 0.46, 0);
  truck.add(pourStream);

  // 6 Heavy Sculpted Truck Wheels (front axle + twin rear axles!)
  for (const wx of [2.15, -1.15, -2.18]) {
    for (const wz of [-1.04, 1.04]) {
      const wh = makeHeavyWheel(lib, 0.46, 0.34);
      wh.position.set(wx, 0.46, wz);
      truck.add(wh);
      wheels.push(wh);
    }
  }

  enableShadows(truck);
  group.add(truck);

  return { group, freshPivot, freshOverlay, truck, drum, wheels, pourStream };
}

// ============================================================================
// STAGE 4: Sculpted Yellow Hydraulic Excavator + 1-per-1 Blue Flanged Water Pipes
// ============================================================================

export function makeSculptedExcavator(lib, scale = 1.0) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const catYellow = new THREE.MeshPhysicalMaterial({
    color: 0xeab308,
    roughness: 0.34,
    metalness: 0.25,
    clearcoat: 0.45,
  });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x20242b, roughness: 0.65, metalness: 0.68 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.94 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0e1826, roughness: 0.08, metalness: 0.72, transparent: true, opacity: 0.72 });

  // 1. Heavy Dual Tracked Undercarriage sitting flush on y = 0!
  const trackShape = new THREE.Shape();
  trackShape.absarc(-1.15, 0.34, 0.34, Math.PI / 2, (Math.PI * 3) / 2, false);
  trackShape.absarc(1.15, 0.34, 0.34, -Math.PI / 2, Math.PI / 2, false);
  trackShape.closePath();
  const trackGeo = new THREE.ExtrudeGeometry(trackShape, { depth: 0.48, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 2 });
  trackGeo.translate(0, 0, -0.24);

  for (const tz of [-0.95, 0.95]) {
    const tr = new THREE.Mesh(trackGeo, darkMetal);
    tr.position.z = tz;
    root.add(tr);
    // Track sprocket hubs & rollers
    for (const rx of [-1.12, -0.55, 0.0, 0.55, 1.12]) {
      const rol = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.54, 10), lib.matBrushedSteel);
      rol.rotation.x = Math.PI / 2;
      rol.position.set(rx, 0.34, tz);
      root.add(rol);
    }
  }
  // Undercarriage H-frame & slewing turntable ring
  const carbody = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.32, 1.55), darkMetal);
  carbody.position.set(0, 0.52, 0);
  root.add(carbody);
  const slewRing = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.82, 0.24, 18), darkMetal);
  slewRing.position.set(0, 0.78, 0);
  root.add(slewRing);

  // 2. Rotating Upper House (Turret!)
  const turret = new THREE.Group();
  turret.position.set(0, 0.9, 0);
  root.add(turret);

  // Main rear engine deck + rounded yellow counterweight
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.82, 2.08), catYellow);
  deck.position.set(-0.32, 0.48, 0);
  turret.add(deck);

  const counterWeight = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.04, 0.86, 16, 1, false, Math.PI * 0.5, Math.PI), catYellow);
  counterWeight.position.set(-1.32, 0.48, 0);
  turret.add(counterWeight);
  const stripeRear = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 1.82), darkMetal);
  stripeRear.position.set(-1.68, 0.36, 0);
  turret.add(stripeRear);

  // Vertical black exhaust stack + engine vent grille
  const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.72, 10), darkMetal);
  exh.position.set(-0.95, 1.24, -0.52);
  turret.add(exh);

  // Operator Glass Cab on left-front (+Z side so visible from street camera!)
  const cabFrame = new THREE.Group();
  cabFrame.position.set(0.32, 0.9, 0.52);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.12, 0.98), catYellow);
  cabRoof.position.y = 1.18;
  cabFrame.add(cabRoof);
  const cabSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.44), darkMetal);
  cabSeat.position.set(-0.18, 0.36, 0);
  cabFrame.add(cabSeat);
  // 4 corner cab pillars + tinted glass panes
  for (const [px, pz] of [[-0.58, -0.44], [0.58, -0.44], [-0.58, 0.44], [0.58, 0.44]]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.18, 0.08), darkMetal);
    pil.position.set(px, 0.59, pz);
    cabFrame.add(pil);
  }
  const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.04, 0.88), glassMat);
  cabGlass.position.y = 0.58;
  cabFrame.add(cabGlass);
  // Roof amber strobe
  const strobe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.095, 0.16, 10),
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 3.0 })
  );
  strobe.position.set(-0.2, 1.32, 0);
  cabFrame.add(strobe);
  turret.add(cabFrame);

  // 3. Articulated 2-Joint Hydraulic Arm (Boom -> Stick -> Toothed Bucket!)
  const boomPivot = new THREE.Group();
  boomPivot.position.set(0.68, 0.82, -0.22);
  turret.add(boomPivot);

  // Curved dogleg yellow boom (2 angled welded box sections!)
  const boomA = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.38, 0.34), catYellow);
  boomA.position.set(0.95, 0.78, 0);
  boomA.rotation.z = 0.68;
  boomPivot.add(boomA);

  const boomB = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.32, 0.32), catYellow);
  boomB.position.set(2.58, 1.32, 0);
  boomB.rotation.z = -0.14;
  boomPivot.add(boomB);

  // Twin hydraulic lift cylinders under boom
  for (const cz of [-0.22, 0.22]) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.25, 10), darkMetal);
    cyl.position.set(0.88, 0.28, cz);
    cyl.rotation.z = -0.92;
    boomPivot.add(cyl);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.9, 10), chromeMat);
    rod.position.set(1.22, 0.56, cz);
    rod.rotation.z = -0.92;
    boomPivot.add(rod);
  }

  // Stick (Dipper Arm) pivoted at boom tip (3.55, 1.18, 0)
  const stickPivot = new THREE.Group();
  stickPivot.position.set(3.52, 1.16, 0);
  boomPivot.add(stickPivot);

  const stick = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.35, 0.26), catYellow);
  stick.position.set(0, -1.02, 0);
  stickPivot.add(stick);

  const crowdCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 1.2, 10), darkMetal);
  crowdCyl.position.set(-0.22, -0.35, 0);
  stickPivot.add(crowdCyl);
  const crowdRod = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.92, 10), chromeMat);
  crowdRod.position.set(-0.22, -1.15, 0);
  stickPivot.add(crowdRod);

  // Sculpted Curved Heavy Digging Bucket with 4 Forged Teeth!
  const bucketPivot = new THREE.Group();
  bucketPivot.position.set(0, -2.18, 0);
  stickPivot.add(bucketPivot);

  const buckShape = new THREE.Shape();
  buckShape.moveTo(0, 0);
  buckShape.lineTo(0.45, -0.18);
  buckShape.quadraticCurveTo(0.68, -0.58, 0.24, -0.82);
  buckShape.lineTo(-0.46, -0.74);
  buckShape.lineTo(-0.34, -0.52);
  buckShape.lineTo(0.18, -0.56);
  buckShape.quadraticCurveTo(0.36, -0.42, 0.24, -0.22);
  buckShape.lineTo(-0.08, -0.1);
  buckShape.closePath();
  const buckGeo = new THREE.ExtrudeGeometry(buckShape, { depth: 0.78, bevelEnabled: false });
  buckGeo.translate(0, 0, -0.39);
  const bucketMesh = new THREE.Mesh(buckGeo, darkMetal);
  bucketPivot.add(bucketMesh);

  for (let t = 0; t < 4; t++) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.24, 5), lib.matBrushedSteel);
    tooth.rotation.z = Math.PI / 2;
    tooth.position.set(-0.56, -0.68, -0.27 + t * 0.18);
    bucketPivot.add(tooth);
  }
  // Dirt scoop inside bucket
  const dirtLoad = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), lib.matEarth);
  dirtLoad.position.set(0.06, -0.48, 0);
  dirtLoad.scale.set(1.1, 0.75, 1.25);
  bucketPivot.add(dirtLoad);

  enableShadows(root);
  return { group: root, turret, boomPivot, stickPivot, bucketPivot };
}

export function buildStage4ExcavatorPipes(lib) {
  const group = new THREE.Group();
  group.visible = false;

  // 1. Yellow Hydraulic Excavator positioned cleanly on left asphalt digging right into pipe trench!
  const excavator = makeSculptedExcavator(lib, 0.78);
  excavator.group.position.set(-3.35, 0, 1.35);
  group.add(excavator.group);

  // 2. Modular Blue Industrial Water Pipes with Bolted Flanges (4 segments built 1-per-1!)
  const pipeMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.22,
    metalness: 0.18,
    clearcoat: 0.75,
  });
  const flangeMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.36, metalness: 0.55 });
  const boltMat = lib.matBrushedSteel;

  const pipes = [];
  const segLen = 1.38;
  for (let i = 0; i < 4; i++) {
    const pg = new THREE.Group();
    const px = -1.65 + i * segLen;
    pg.position.set(px, -0.84, 1.35);
    pg.userData.targetY = -0.84;

    // Concrete saddle cradle resting solidly on gravel trench floor (y = -1.25 -> local -0.41)
    const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.76), lib.matConcreteDark);
    cradle.position.y = -0.25;
    pg.add(cradle);

    // Main bright blue pipe barrel
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, segLen - 0.04, 18), pipeMat);
    barrel.rotation.z = Math.PI / 2;
    pg.add(barrel);

    // Dual bolted steel end flanges with 6 bolts around perimeter
    for (const fx of [-segLen * 0.46, segLen * 0.46]) {
      const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.07, 18), flangeMat);
      fl.rotation.z = Math.PI / 2;
      fl.position.x = fx;
      pg.add(fl);
      for (let b = 0; b < 6; b++) {
        const ang = (b / 6) * Math.PI * 2;
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.11, 6), boltMat);
        bolt.rotation.z = Math.PI / 2;
        bolt.position.set(fx, Math.cos(ang) * 0.32, Math.sin(ang) * 0.32);
        pg.add(bolt);
      }
    }

    // Center red spoked industrial gate valve on segments #2 & #3!
    if (i === 1 || i === 2) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.42, 8), flangeMat);
      stem.position.y = 0.36;
      pg.add(stem);
      const wheel = new THREE.Mesh(
        new THREE.TorusGeometry(0.18, 0.028, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.4 })
      );
      wheel.rotation.x = Math.PI / 2;
      wheel.position.y = 0.58;
      pg.add(wheel);
    }

    enableShadows(pg);
    group.add(pg);
    pipes.push(pg);
  }

  // 3. Red-White Plastic Water Barriers + "PROYEK PIPA AIR" Signboard!
  const barrierColors = [0xdc2626, 0xf8fafc];
  for (let i = 0; i < 4; i++) {
    const bw = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.72, 0.34),
      new THREE.MeshStandardMaterial({ color: barrierColors[i % 2], roughness: 0.48 })
    );
    bw.position.set(-1.6 + i * 1.38, 0.36, -0.05);
    bw.castShadow = true;
    bw.receiveShadow = true;
    group.add(bw);
  }
  const signPipe = makeProjectSignBoard(lib, ["PROYEK PIPA AIR", "GALI TUTUP RESMI", "DINAS AIR BERSIH"], {
    bg: "#0284c7",
    border: "#f8fafc",
    textColors: ["#ffffff", "#fef08a", "#e0f2fe"],
    fontSizes: [46, 36, 28],
    w: 1.68,
    h: 1.02,
    beacon: true,
  });
  signPipe.position.set(2.25, 0, 2.85);
  signPipe.rotation.y = -0.28;
  group.add(signPipe);

  return { group, excavator, pipes, signPipe };
}

// ============================================================================
// STAGE 5: Beat 5a Neat Asphalt Patch + Beat 5b Spinning Cable Reel & 3 Progressive Conduits
// ============================================================================

export function buildStage5PatchAndCables(lib) {
  // 5a: Neat Fresh Asphalt Patch ("Baru aja ditutup rapi...")
  const freshPatchGroup = new THREE.Group();
  freshPatchGroup.visible = false;
  const patchMat = new THREE.MeshStandardMaterial({
    color: 0x1e2128,
    bumpMap: lib.asphalt.bumpMap,
    bumpScale: 0.025,
    roughness: 0.58,
  });
  const patch = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.028, 2.35), patchMat);
  patch.position.set(0.2, 0.014, 1.35);
  patch.receiveShadow = true;
  freshPatchGroup.add(patch);
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x0f1115, roughness: 0.3 });
  for (const [rx, rz, rw, rd] of [[0.2, 0.16, 7.28, 0.08], [0.2, 2.54, 7.28, 0.08], [-3.42, 1.35, 0.08, 2.46], [3.82, 1.35, 0.08, 2.46]]) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.032, rd), rimMat);
    seam.position.set(rx, 0.016, rz);
    freshPatchGroup.add(seam);
  }

  // 5b: Cable Reel Drum + 3 Progressive Color-Coded Underground Conduits!
  const cableRigGroup = new THREE.Group();
  cableRigGroup.visible = false;

  // Giant Sculpted Wooden Cable Reel Drum on Steel A-Frame Stand at x = -3.65, z = 1.4
  const reelStand = new THREE.Group();
  reelStand.position.set(-3.65, 0, 1.4);
  reelStand.scale.setScalar(0.82);
  for (const sz of [-0.62, 0.62]) {
    const baseSkid = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.14), lib.matIronBlack);
    baseSkid.position.set(0, 0.05, sz);
    reelStand.add(baseSkid);
    for (const dir of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.35, 0.1), lib.matIronBlack);
      strut.position.set(dir * 0.32, 0.66, sz);
      strut.rotation.z = dir * 0.44;
      reelStand.add(strut);
    }
  }
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.55, 10), lib.matBrushedSteel);
  axle.rotation.x = Math.PI / 2;
  axle.position.y = 1.24;
  reelStand.add(axle);

  const cableReel = new THREE.Group();
  cableReel.position.set(0, 1.24, 0);
  for (const fz of [-0.46, 0.46]) {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.09, 20), lib.matWoodPlank);
    flange.rotation.x = Math.PI / 2;
    flange.position.z = fz;
    cableReel.add(flange);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.13, 12), lib.matIronBlack);
    hub.rotation.x = Math.PI / 2;
    hub.position.z = fz;
    cableReel.add(hub);
    for (let s = 0; s < 4; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.05, 0.11), lib.matWoodDark);
      slat.rotation.z = (s / 4) * Math.PI;
      slat.position.z = fz;
      cableReel.add(slat);
    }
  }
  for (let c = 0; c < 6; c++) {
    const coil = new THREE.Mesh(
      new THREE.TorusGeometry(0.74, 0.075, 8, 22),
      new THREE.MeshStandardMaterial({ color: c % 2 === 0 ? 0xf97316 : 0xeab308, roughness: 0.42 })
    );
    coil.position.z = -0.32 + c * 0.128;
    cableReel.add(coil);
  }
  reelStand.add(cableReel);
  enableShadows(reelStand);
  cableRigGroup.add(reelStand);

  // 3 Bold Progressive Color-Coded Underground Conduits clearly visible side-by-side inside trench!
  const conduitSpecs = [
    { color: 0xf97316, zOff: 0.58, label: "Fiber Optic" },  // Orange
    { color: 0xfacc15, zOff: 1.06, label: "PLN HV" },       // Yellow
    { color: 0x38bdf8, zOff: 1.54, label: "Telekom" },      // Bright Blue
  ];
  const conduits = [];
  const tubularSegs = 64;
  const radialSegs = 10;

  for (const cs of conduitSpecs) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.35, 0.45, 1.25),
      new THREE.Vector3(-2.75, 0.04, cs.zOff),
      new THREE.Vector3(-2.15, -0.72, cs.zOff),
      new THREE.Vector3(-0.2, -0.78, cs.zOff),
      new THREE.Vector3(2.0, -0.78, cs.zOff),
      new THREE.Vector3(4.0, -0.72, cs.zOff),
    ]);
    const geo = new THREE.TubeGeometry(curve, tubularSegs, 0.13, radialSegs, false);
    const mat = new THREE.MeshPhysicalMaterial({
      color: cs.color,
      roughness: 0.24,
      metalness: 0.12,
      clearcoat: 0.65,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    cableRigGroup.add(mesh);

    const head = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.34, 10), lib.matBrushedSteel);
    head.castShadow = true;
    cableRigGroup.add(head);

    conduits.push({ mesh, curve, head, tubularSegs, radialSegs });
  }

  // Open Safety Tape Ribbons on Steel Posts along North rim (never blocks trench view!)
  const tapeTex = createSignTexture(["AWAS GALIAN KABEL • BAHAYA TEGANGAN TINGGI • AWAS GALIAN KABEL"], {
    w: 1024,
    h: 96,
    bg: "#facc15",
    border: "#111827",
    textColors: ["#111827"],
    fontSizes: [36],
    weathered: false,
  });
  const tapeMat = new THREE.MeshStandardMaterial({ map: tapeTex, roughness: 0.45, side: THREE.DoubleSide });
  for (const ty of [0.55, 0.92]) {
    const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 0.14), tapeMat);
    ribbon.position.set(0.7, ty, -0.05);
    cableRigGroup.add(ribbon);
  }
  for (let px = -2.9; px <= 4.4; px += 2.4) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.08, 8), lib.matIronBlack);
    post.position.set(px, 0.54, -0.05);
    cableRigGroup.add(post);
  }

  const signCable = makeProjectSignBoard(lib, ["PROYEK KABEL", "BAWAH TANAH", "FIBER • LISTRIK • TELKOM"], {
    bg: "#f97316",
    border: "#111827",
    textColors: ["#ffffff", "#fef08a", "#111827"],
    fontSizes: [46, 40, 26],
    w: 1.68,
    h: 1.02,
    beacon: true,
  });
  signCable.position.set(2.85, 0, 3.12);
  signCable.rotation.y = -0.34;
  cableRigGroup.add(signCable);

  return { freshPatchGroup, cableRigGroup, cableReel, conduits, signCable };
}

// ============================================================================
// STAGE 6: Heavy Dump Truck, Pit Excavator, Stacked Signs & 25m Open-Lattice Tower Crane!
// ============================================================================

function makeDumpTruck(lib) {
  const g = new THREE.Group();
  const yellow = new THREE.MeshPhysicalMaterial({ color: 0xd97706, roughness: 0.34, metalness: 0.28, clearcoat: 0.5 });
  const bedMat = new THREE.MeshStandardMaterial({ color: 0x3f4650, roughness: 0.62, metalness: 0.58 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0b1220, roughness: 0.08, metalness: 0.85 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.28, 1.9), lib.matIronBlack);
  chassis.position.set(0, 0.64, 0);
  g.add(chassis);

  // Cab facing -X (toward the pit!)
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.65, 1.92), yellow);
  cab.position.set(-1.75, 1.58, 0);
  g.add(cab);
  const ws = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 1.72), glass);
  ws.position.set(-2.51, 1.94, 0);
  g.add(ws);

  // Ribbed Steel Dump Bed loaded with excavated soil mound!
  const bed = new THREE.Mesh(new THREE.BoxGeometry(3.45, 1.15, 2.08), bedMat);
  bed.position.set(0.88, 1.38, 0);
  g.add(bed);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 2.06), bedMat);
  canopy.position.set(-1.35, 2.52, 0);
  g.add(canopy);
  const dirt = new THREE.Mesh(new THREE.DodecahedronGeometry(1.18, 1), lib.matEarth);
  dirt.position.set(0.9, 2.08, 0);
  dirt.scale.set(1.38, 0.52, 0.82);
  g.add(dirt);

  for (const wx of [-1.7, 0.7, 1.75]) {
    for (const wz of [-1.02, 1.02]) {
      const wh = makeHeavyWheel(lib, 0.45, 0.34);
      wh.position.set(wx, 0.45, wz);
      g.add(wh);
    }
  }
  return enableShadows(g);
}

/**
 * True Open 3D Steel Lattice Mast Section (4 corner angles + X-bracing diagonals — ZERO solid monolith!).
 */
function makeLatticeMastSection(size = 1.45, height = 2.6, mat) {
  const g = new THREE.Group();
  const h = height;
  const r = size * 0.5;

  // 4 vertical steel chords
  for (const [cx, cz] of [[-r, -r], [r, -r], [-r, r], [r, r]]) {
    const chord = new THREE.Mesh(new THREE.BoxGeometry(0.11, h, 0.11), mat);
    chord.position.set(cx, h * 0.5, cz);
    g.add(chord);
  }
  // Horizontal collar ties at bottom, mid, top
  for (const hy of [0.06, h * 0.5, h - 0.06]) {
    for (const sz of [-r, r]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(size, 0.065, 0.065), mat);
      b.position.set(0, hy, sz);
      g.add(b);
    }
    for (const sx of [-r, r]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, size), mat);
      b.position.set(sx, hy, 0);
      g.add(b);
    }
  }
  // Diagonal X-bracing on all 4 vertical faces!
  const diagLen = Math.hypot(size, h * 0.5);
  const diagAng = Math.atan2(h * 0.5, size);
  for (const bayY of [h * 0.25, h * 0.75]) {
    for (const sz of [-r, r]) {
      for (const dir of [-1, 1]) {
        const d = new THREE.Mesh(new THREE.BoxGeometry(diagLen, 0.055, 0.055), mat);
        d.position.set(0, bayY, sz);
        d.rotation.z = dir * diagAng;
        g.add(d);
      }
    }
    for (const sx of [-r, r]) {
      for (const dir of [-1, 1]) {
        const d = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, diagLen), mat);
        d.position.set(sx, bayY, 0);
        d.rotation.x = dir * diagAng;
        g.add(d);
      }
    }
  }
  return enableShadows(g);
}

export function buildStage6MegaPitAndCrane(lib) {
  const group = new THREE.Group();
  group.visible = false;

  // 1. Secondary Heavy Machinery inside & beside the Mega Pit
  const pitExcavator = makeSculptedExcavator(lib, 0.88);
  pitExcavator.group.position.set(-5.2, -2.0, 1.95); // sits solidly on Tier 1 concrete terrace!
  pitExcavator.group.rotation.y = 0.25;
  group.add(pitExcavator.group);

  const dumpTruck = makeDumpTruck(lib);
  dumpTruck.position.set(9.1, 0, 1.85); // parked solidly on East road rim!
  dumpTruck.rotation.y = 0.14;
  group.add(dumpTruck);

  // Precast concrete culverts & steel rebar stacks on Tier 2 ledge (y = -4.0)
  for (let i = 0; i < 3; i++) {
    const culv = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 1.5, 14, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.88, side: THREE.DoubleSide })
    );
    culv.rotation.z = Math.PI / 2;
    culv.position.set(-4.35, -3.54, 0.45 + i * 1.05);
    culv.castShadow = true;
    group.add(culv);
  }

  // Absurd Stacked Overlapping Project Signboards along Pit Rim!
  const signs = [];
  const sA = makeProjectSignBoard(lib, ["PROYEK TERPADU", "TAHAP 1B • PIPA • KABEL", "HARAP PUTAR BALIK"], {
    bg: "#facc15",
    border: "#111827",
    textColors: ["#111827", "#dc2626", "#111827"],
    fontSizes: [42, 32, 28],
    beacon: true,
  });
  sA.position.set(-4.6, 0.13, -2.28);
  sA.rotation.y = 0.16;
  group.add(sA);
  signs.push(sA);

  const sB = makeProjectSignBoard(lib, ["ESTIMASI SELESAI:", "5 TAHUN LAGI", "KONTRAKTOR GABUNGAN"], {
    bg: "#dc2626",
    border: "#facc15",
    textColors: ["#fef08a", "#ffffff", "#fecaca"],
    fontSizes: [34, 48, 26],
    beacon: true,
  });
  sB.position.set(4.65, 0.13, -2.28);
  sB.rotation.y = -0.18;
  group.add(sB);
  signs.push(sB);

  // 2. COLOSSAL OPEN-LATTICE TOWER CRANE (Anchored on Tier 3 Concrete Footing at y = -6.0!)
  const craneRoot = new THREE.Group();
  craneRoot.position.set(2.95, -6.0, 1.35);
  group.add(craneRoot);

  const craneYellow = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.38, metalness: 0.38 });
  const craneRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.36, metalness: 0.32 });
  const cabGlass = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.85, clearcoat: 1.0 });

  // Reinforced concrete ballast footing block (y = 0..1.6 in craneRoot -> world y = -6.0..-4.4)
  const baseFooting = new THREE.Group();
  const footSlab = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.5, 3.1), lib.matConcreteDark);
  footSlab.position.y = 0.75;
  baseFooting.add(footSlab);
  const footCollar = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.45, 1.85), lib.matIronBlack);
  footCollar.position.y = 1.65;
  baseFooting.add(footCollar);
  enableShadows(baseFooting);
  craneRoot.add(baseFooting);

  // 6 Modular Yellow Steel Lattice Mast Sections stacking 1-per-1 up to world y = +9.95m (jib + apex ~13.8m -> 100% inside 9:16!)
  const mastSections = [];
  const secH = 2.35;
  for (let i = 0; i < 6; i++) {
    const sec = makeLatticeMastSection(1.36, secH, craneYellow);
    const targetY = 1.85 + i * secH;
    sec.position.y = targetY;
    sec.userData.targetY = targetY;
    craneRoot.add(sec);
    mastSections.push(sec);
  }

  // Slewing Head + Red Operator Cabin + Apex A-Frame + Rotating Lattice Jib + Suspended Concrete Box Girder!
  const slewHead = new THREE.Group();
  const slewY = 1.85 + 6 * secH; // local 15.95 -> world +9.95m!
  slewHead.position.y = slewY;
  slewHead.userData.targetY = slewY;
  craneRoot.add(slewHead);

  const slewRing = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.45, 18), lib.matIronBlack);
  slewRing.position.y = 0.22;
  slewHead.add(slewRing);

  const jibGroup = new THREE.Group();
  jibGroup.position.y = 0.45;
  slewHead.add(jibGroup);

  const opCab = new THREE.Group();
  opCab.position.set(-0.65, 0.72, 1.16);
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.44, 1.22), craneRed);
  opCab.add(cabBody);
  const cabWin = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.84, 1.02), cabGlass);
  cabWin.position.set(-0.04, 0.12, 0.12);
  opCab.add(cabWin);
  jibGroup.add(opCab);

  const apexY = 3.55;
  for (const [bx, bz] of [[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.082, 3.75, 6), craneYellow);
    leg.position.set(bx * 0.5, apexY * 0.5, bz * 0.5);
    leg.lookAt(0, apexY, 0);
    leg.rotateX(Math.PI / 2);
    jibGroup.add(leg);
  }
  const aviationLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xff2222, emissiveIntensity: 4.5 })
  );
  aviationLight.position.set(0, apexY + 0.24, 0);
  jibGroup.add(aviationLight);

  // Main 10.5m Open Triangular Lattice Jib extending toward -X (frames right over Rumah Dadang & Pit!)
  const jibLen = 10.5;
  const jibW = 1.12;
  const jibH = 1.05;
  const topChord = new THREE.Mesh(new THREE.BoxGeometry(jibLen, 0.11, 0.11), craneYellow);
  topChord.position.set(-jibLen * 0.5, jibH, 0);
  jibGroup.add(topChord);
  for (const bz of [-jibW * 0.5, jibW * 0.5]) {
    const botChord = new THREE.Mesh(new THREE.BoxGeometry(jibLen, 0.11, 0.11), craneYellow);
    botChord.position.set(-jibLen * 0.5, 0.06, bz);
    jibGroup.add(botChord);
  }
  const bays = 7;
  const bayW = jibLen / bays;
  for (let b = 0; b <= bays; b++) {
    const bx = -b * bayW;
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, jibW), craneYellow);
    tie.position.set(bx, 0.06, 0);
    jibGroup.add(tie);
    for (const sz of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, Math.hypot(jibH, jibW * 0.5), 6), craneYellow);
      strut.position.set(bx, jibH * 0.53, sz * jibW * 0.25);
      strut.rotation.x = sz * 0.48;
      jibGroup.add(strut);
    }
    if (b < bays) {
      const dLen = Math.hypot(bayW, jibH);
      const dAng = Math.atan2(jibH, bayW);
      for (const sz of [-1, 1]) {
        const diag = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, dLen, 6), craneYellow);
        diag.position.set(bx - bayW * 0.5, jibH * 0.53, sz * jibW * 0.25);
        diag.rotation.z = Math.PI / 2 - dAng;
        diag.rotation.x = sz * 0.34;
        jibGroup.add(diag);
      }
    }
  }

  // Counter-Jib (+X) + 4 Precast Grey Concrete Counterweight Slabs!
  const cjLen = 4.6;
  for (const bz of [-0.55, 0.55]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(cjLen, 0.24, 0.14), craneYellow);
    beam.position.set(cjLen * 0.5, 0.22, bz);
    jibGroup.add(beam);
  }
  const cwDeck = new THREE.Mesh(new THREE.BoxGeometry(cjLen - 0.3, 0.1, 1.18), lib.matIronBlack);
  cwDeck.position.set(cjLen * 0.5, 0.14, 0);
  jibGroup.add(cwDeck);
  for (let w = 0; w < 4; w++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.48, 1.38), lib.matConcreteDark);
    slab.position.set(2.55 + w * 0.48, 0.86, 0);
    jibGroup.add(slab);
  }

  const cableMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.8 });
  function addGuyCable(p1, p2) {
    const d = p1.distanceTo(p2);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, d, 6), cableMat);
    c.position.copy(p1).add(p2).multiplyScalar(0.5);
    c.lookAt(p2);
    c.rotateX(Math.PI / 2);
    jibGroup.add(c);
  }
  addGuyCable(new THREE.Vector3(0, apexY, 0), new THREE.Vector3(-8.8, jibH, 0));
  addGuyCable(new THREE.Vector3(0, apexY, 0), new THREE.Vector3(-4.8, jibH, 0));
  addGuyCable(new THREE.Vector3(0, apexY, 0), new THREE.Vector3(4.1, 0.35, 0));

  // Trolley + Twin Steel Hoist Cables + Striped Hook Block + Suspended Precast Concrete Box Girder!
  const trolley = new THREE.Group();
  trolley.position.set(-5.8, -0.1, 0);
  const trolBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 1.24), craneRed);
  trolley.add(trolBody);

  const hoistLen = 4.2;
  for (const cz of [-0.22, 0.22]) {
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, hoistLen, 6), cableMat);
    line.position.set(0, -hoistLen * 0.5, cz);
    trolley.add(line);
  }
  const hookBlock = new THREE.Group();
  hookBlock.position.set(0, -hoistLen, 0);
  const pulleyBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.54, 0.52), craneYellow);
  hookBlock.add(pulleyBox);
  const hookCurve = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.042, 8, 14, Math.PI * 1.45), lib.matIronBlack);
  hookCurve.position.y = -0.38;
  hookCurve.rotation.z = 0.6;
  hookBlock.add(hookCurve);

  for (const sx of [-1.1, 1.1]) {
    const sling = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.55, 6), cableMat);
    sling.position.set(sx * 0.5, -1.0, 0);
    sling.rotation.z = sx > 0 ? 0.56 : -0.56;
    hookBlock.add(sling);
  }
  const girder = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.52, 0.6), lib.matConcreteDark);
  girder.position.y = -1.68;
  hookBlock.add(girder);
  for (const gx of [-1.45, 1.45]) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.54, 0.62), craneRed);
    cap.position.set(gx, -1.68, 0);
    hookBlock.add(cap);
  }
  trolley.add(hookBlock);
  jibGroup.add(trolley);

  enableShadows(slewHead);

  return {
    group,
    pitExcavator,
    dumpTruck,
    signs,
    craneRoot,
    baseFooting,
    mastSections,
    slewHead,
    jibGroup,
    trolley,
    hookBlock,
    aviationLight,
  };
}

// ============================================================================
// STAGE 7: Brand-New 2-Lane Road Markings, LED Lamps, Gapura, Splittable Ribbon, Chrome Scissors & Confetti!
// ============================================================================

export function buildStage7Inauguration(lib) {
  const newRoadGroup = new THREE.Group();
  newRoadGroup.visible = false;

  // Pristine dark satin-sheen newly-paved 2-lane asphalt surface overlay (x = -38..+38)
  const pristineMat = new THREE.MeshStandardMaterial({
    color: 0x20242c,
    bumpMap: lib.asphalt.bumpMap,
    bumpScale: 0.018,
    roughness: 0.48,
    metalness: 0.06,
  });
  const topCoat = new THREE.Mesh(new THREE.BoxGeometry(76, 0.016, 6.26), pristineMat);
  topCoat.position.set(0, 0.008, 1.45);
  topCoat.receiveShadow = true;
  newRoadGroup.add(topCoat);

  // Crisp reflective white lane markings + shoulder edge stripes + zebra crossing!
  const paintMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.36 });
  for (let x = -32; x <= 32; x += 4.2) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.16), paintMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, 0.019, 1.45);
    newRoadGroup.add(dash);
  }
  for (const ez of [-1.42, 4.32]) {
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(74, 0.12), paintMat);
    edge.rotation.x = -Math.PI / 2;
    edge.position.set(0, 0.019, ez);
    newRoadGroup.add(edge);
  }
  // Pedestrian zebra crossing near x = -4.2
  for (let z = -1.15; z <= 4.05; z += 0.65) {
    const zb = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.34), paintMat);
    zb.rotation.x = -Math.PI / 2;
    zb.position.set(-4.6, 0.02, z);
    newRoadGroup.add(zb);
  }

  // 6 Sleek Modern Galvanized Curved LED Street Lamps lining both sidewalks!
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.75 });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfef08a, emissiveIntensity: 2.2 });
  for (const [lx, lz, dirZ] of [[-12, -2.05, 1], [-2.8, -2.05, 1], [8.2, -2.05, 1], [-8.5, 4.95, -1], [4.0, 4.95, -1], [14.0, 4.95, -1]]) {
    const lg = new THREE.Group();
    lg.position.set(lx, 0.13, lz);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.105, 5.4, 10), poleMat);
    mast.position.y = 2.7;
    lg.add(mast);
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 5.3, 0),
      new THREE.Vector3(0, 5.85, dirZ * 0.55),
      new THREE.Vector3(0, 5.88, dirZ * 1.45),
    ]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 10, 0.048, 8, false), poleMat);
    lg.add(arm);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.56), lib.matIronBlack);
    head.position.set(0, 5.85, dirZ * 1.62);
    lg.add(head);
    const bulb = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.44), ledMat);
    bulb.rotation.x = Math.PI / 2;
    bulb.position.set(0, 5.79, dirZ * 1.62);
    lg.add(bulb);
    enableShadows(lg);
    newRoadGroup.add(lg);
  }

  // ============================================================================
  // Grand Ceremonial Archway (Gapura Peresmian) + Splittable Ribbon + 3D Chrome Scissors + Confetti!
  // Positioned at x = 0.6 spanning the road (z = -1.6..+4.5), facing +X (camera looks -X down road!)
  // ============================================================================
  const ceremonyGroup = new THREE.Group();
  ceremonyGroup.visible = false;

  const archRed = new THREE.MeshPhysicalMaterial({ color: 0xb91c1c, roughness: 0.34, clearcoat: 0.4 });
  const archGold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.85 });
  const archWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });

  // Red Ceremonial Carpet Runner centered under archway
  const carpet = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.02, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.88 })
  );
  carpet.position.set(1.2, 0.022, 1.45);
  carpet.receiveShadow = true;
  ceremonyGroup.add(carpet);

  // Twin Classical-Modern Red & Gold Archway Pillars at x = 0.25, z = -1.55 and z = +4.45
  for (const pz of [-1.55, 4.45]) {
    const pil = new THREE.Group();
    pil.position.set(0.25, 0, pz);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.58, 0.92), archWhite);
    plinth.position.y = 0.29;
    pil.add(plinth);
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.0, 0.62), archRed);
    col.position.y = 2.02;
    pil.add(col);
    for (const gy of [0.62, 2.05, 3.48]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.13, 0.72), archGold);
      band.position.y = gy;
      pil.add(band);
    }
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), archGold);
    finial.position.y = 4.32;
    pil.add(finial);
    enableShadows(pil);
    ceremonyGroup.add(pil);
  }

  // Ornate Archway Overhead Banner Spanning Across the Road (100% readable edge-to-edge in 9:16!)
  const headerTex = createSignTexture(["PERESMIAN JALAN RAYA", "PROYEK 5 TAHUN SELESAI!"], {
    w: 1024,
    h: 256,
    bg: "#991b1b",
    border: "#facc15",
    textColors: ["#fef08a", "#ffffff"],
    fontSizes: [58, 40],
    weathered: false,
  });
  const headerMat = new THREE.MeshStandardMaterial({ map: headerTex, roughness: 0.38 });
  const headerBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 1.12, 5.5),
    [headerMat, headerMat, archGold, archGold, archRed, archRed]
  );
  headerBoard.position.set(0.25, 3.78, 1.45);
  headerBoard.castShadow = true;
  ceremonyGroup.add(headerBoard);

  // Decorative Red/White Pennant Flags strung under archway header
  for (let i = 0; i < 10; i++) {
    const fz = -1.0 + i * 0.54;
    const fl = new THREE.Mesh(
      new THREE.ConeGeometry(0.15, 0.34, 3),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xdc2626 : 0xf8fafc, roughness: 0.5, side: THREE.DoubleSide })
    );
    fl.rotation.x = Math.PI;
    fl.position.set(0.25, 3.08, fz);
    ceremonyGroup.add(fl);
  }

  // Brass Ribbon Stanchions (LatheGeometry!) at x = 1.65, z = -0.25 and z = +3.15
  const stanchPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.22, 0.0),
    new THREE.Vector2(0.19, 0.06),
    new THREE.Vector2(0.045, 0.12),
    new THREE.Vector2(0.038, 1.12),
    new THREE.Vector2(0.09, 1.22),
    new THREE.Vector2(0.0, 1.3),
  ];
  const stanchGeo = new THREE.LatheGeometry(stanchPts, 16);
  for (const sz of [-0.25, 3.15]) {
    const st = new THREE.Mesh(stanchGeo, archGold);
    st.position.set(1.65, 0.02, sz);
    st.castShadow = true;
    ceremonyGroup.add(st);
  }

  // Splittable Crimson Satin Ribbon (Left & Right Pivots at Stanchions + Center Decorative Bow!)
  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    roughness: 0.28,
    metalness: 0.14,
    clearcoat: 0.5,
    side: THREE.DoubleSide,
  });

  const ribbonLeft = new THREE.Group();
  ribbonLeft.position.set(1.65, 1.16, -0.25);
  const rGeoL = new THREE.BoxGeometry(0.024, 0.15, 1.72);
  rGeoL.translate(0, 0, 0.86);
  ribbonLeft.add(new THREE.Mesh(rGeoL, ribbonMat));
  ceremonyGroup.add(ribbonLeft);

  const ribbonRight = new THREE.Group();
  ribbonRight.position.set(1.65, 1.16, 3.15);
  const rGeoR = new THREE.BoxGeometry(0.024, 0.15, 1.72);
  rGeoR.translate(0, 0, -0.86);
  ribbonRight.add(new THREE.Mesh(rGeoR, ribbonMat));
  ceremonyGroup.add(ribbonRight);

  const ribbonBow = new THREE.Group();
  ribbonBow.position.set(1.65, 1.16, 1.45);
  for (const side of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.042, 8, 14), ribbonMat);
    loop.position.set(0.03, 0.04, side * 0.13);
    loop.rotation.y = Math.PI / 2;
    ribbonBow.add(loop);
  }
  ceremonyGroup.add(ribbonBow);

  // Sculpted 3D Giant Chrome Ceremonial Scissors (Gunting Krom!) right at cut point!
  const scissors = new THREE.Group();
  scissors.position.set(1.88, 1.16, 1.45);
  const chromeBladeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.12, metalness: 0.96 });

  function makeScissorHalf(dir) {
    const hg = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.072, 0.018), chromeBladeMat);
    blade.position.set(-0.22, dir * 0.024, dir * 0.01);
    hg.add(blade);
    const shank = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.048, 0.018), archGold);
    shank.position.set(0.14, dir * 0.024, dir * 0.01);
    hg.add(shank);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.024, 8, 16), archGold);
    ring.position.set(0.32, dir * 0.078, dir * 0.01);
    hg.add(ring);
    return hg;
  }
  const bladeTop = makeScissorHalf(1);
  const bladeBot = makeScissorHalf(-1);
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.05, 10), archGold);
  screw.rotation.x = Math.PI / 2;
  scissors.add(bladeTop, bladeBot, screw);
  enableShadows(scissors);
  ceremonyGroup.add(scissors);

  // 100 Vibrant Metallic 3D Confetti Ribbons showering center-frame on ribbon-cut!
  const confettiGroup = new THREE.Group();
  confettiGroup.visible = false;
  const confColors = [0xef4444, 0xfacc15, 0x38bdf8, 0x22c55e, 0xf472b6, 0xffffff];
  const confettiItems = [];
  for (let i = 0; i < 100; i++) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.11),
      new THREE.MeshStandardMaterial({
        color: confColors[i % confColors.length],
        emissive: confColors[i % confColors.length],
        emissiveIntensity: 0.28,
        roughness: 0.24,
        metalness: 0.45,
        side: THREE.DoubleSide,
      })
    );
    const fromNorth = i % 2 === 0;
    confettiGroup.add(m);
    confettiItems.push({
      mesh: m,
      ox: 1.45 + ((i * 19) % 10) * 0.16,
      oy: 2.25 + ((i * 7) % 6) * 0.18,
      oz: fromNorth ? 0.15 : 2.75,
      vx: 0.35 + ((i * 31) % 15) * 0.14,
      vy: 1.35 + ((i * 13) % 9) * 0.26,
      vz: (fromNorth ? 1 : -1) * (0.65 + ((i * 23) % 13) * 0.22),
      spin: 4.0 + (i % 5) * 1.4,
      phase: i * 0.47,
    });
  }
  ceremonyGroup.add(confettiGroup);

  return {
    newRoadGroup,
    ceremonyGroup,
    ribbonLeft,
    ribbonRight,
    ribbonBow,
    scissors,
    bladeTop,
    bladeBot,
    confettiGroup,
    confettiItems,
  };
}

// ============================================================================
// STAGE 8: Sleek Sculpted Metallic Burgundy 3D Sedan ("Mobil Pertama Melintas!")
// ============================================================================

export function buildStage8Sedan(lib) {
  const car = new THREE.Group();
  car.visible = false;
  car.position.set(11.0, 0.04, 1.15);
  car.rotation.y = Math.PI; // Faces -X driving smoothly right -> left across crack at (0, 0, 1.15)!
  const wheels = [];

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: 0x991b1b,
    roughness: 0.14,
    metalness: 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1220,
    roughness: 0.06,
    metalness: 0.88,
    clearcoat: 1.0,
  });

  // Authentic 3-Box Modern Sedan ExtrudeGeometry Profile (faces +X locally; rotated PI to drive -X!)
  const shape = new THREE.Shape();
  shape.moveTo(-2.12, 0.34);
  shape.lineTo(2.16, 0.34);
  shape.lineTo(2.22, 0.72);  // front bumper
  shape.lineTo(2.04, 0.94);  // front nose
  shape.lineTo(1.06, 1.02);  // hood cowl
  shape.lineTo(0.46, 1.48);  // sleek raked windshield
  shape.lineTo(-0.78, 1.48); // curved roofline
  shape.lineTo(-1.38, 1.02); // raked rear window
  shape.lineTo(-2.06, 0.96); // trunk deck!
  shape.lineTo(-2.16, 0.68); // rear bumper
  shape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.66,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.07,
    bevelSegments: 3,
  });
  bodyGeo.translate(0, 0, -0.83);
  const body = new THREE.Mesh(bodyGeo, paintMat);
  car.add(body);

  // Raked front windshield, rear window & side cabin windows
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 1.46), glassMat);
  frontGlass.position.set(0.78, 1.27, 0);
  frontGlass.rotation.z = -0.66;
  car.add(frontGlass);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.06, 1.46), glassMat);
  rearGlass.position.set(-1.08, 1.26, 0);
  rearGlass.rotation.z = 0.66;
  car.add(rearGlass);

  for (const sz of [-0.91, 0.91]) {
    const sw = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.42), glassMat);
    sw.position.set(-0.18, 1.23, sz);
    if (sz < 0) sw.rotation.y = Math.PI;
    car.add(sw);
    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.22), paintMat);
    mir.position.set(0.68, 1.05, sz * 1.12);
    car.add(mir);
  }

  // Chrome radiator grille + LED headlights + red tail lamps + Indonesian license plate!
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.96), lib.matBrushedSteel);
  grille.position.set(2.22, 0.68, 0);
  car.add(grille);

  const hlMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 2.8 });
  const tlMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 2.4 });
  for (const hz of [-0.62, 0.62]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.34), hlMat);
    hl.position.set(2.18, 0.78, hz);
    car.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.36), tlMat);
    tl.position.set(-2.14, 0.82, hz);
    car.add(tl);
  }

  const plateTex = createSignTexture(["B 1234 JLN"], {
    w: 256,
    h: 96,
    bg: "#111827",
    border: "#f8fafc",
    textColors: ["#ffffff"],
    fontSizes: [42],
    weathered: false,
  });
  const plateF = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.16), new THREE.MeshStandardMaterial({ map: plateTex }));
  plateF.rotation.y = Math.PI / 2;
  plateF.position.set(2.27, 0.52, 0);
  car.add(plateF);

  // 4 Sculpted Sedan Wheels with 5-Spoke Chrome Alloy Rims!
  for (const wx of [-1.26, 1.28]) {
    for (const wz of [-0.86, 0.86]) {
      const wh = makeHeavyWheel(lib, 0.34, 0.22, 0xe2e8f0);
      wh.position.set(wx, 0.34, wz);
      car.add(wh);
      wheels.push(wh);
    }
  }

  enableShadows(car);
  return { group: car, wheels };
}

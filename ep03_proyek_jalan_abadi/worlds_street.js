/**
 * worlds_street.js — Photorealistic 360° Wall-to-Wall Indonesian Street, Rumah Dadang,
 * Utility Poles, and 4 Mutually-Exclusive Solid Road/Trench/3-Tier Excavation Pit States (EP03).
 *
 * ZERO hollow gaps, ZERO floating terrain, ZERO Z-fighting!
 * - North Side (z = -9.5): Rumah Dadang (x = 0) flanked wall-to-wall by houses & warungs + trees + skyline
 * - South Side (z = +13.0): Continuous wall-to-wall buildings (center in southCenterGroup for wide Beat 6 camera)
 * - Far West / East Endcaps (x = ±36): Lush trees + horizon buildings so 1-point road shots never see empty void
 * - Center Road (x = -10..+10, z = -1.75..+4.65): 4 crisp solid swap configurations
 */

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createSignTexture, createStripedCanvasPBR } from "./pbr_library.js";

export function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

/**
 * Procedural Corrugated Galvanized Steel / Sheet-Pile PBR Texture (for Pagar Seng & Pit Retaining Walls).
 */
export function createCorrugatedMetalPBR({
  baseHex = "#8b939c",
  rustAmount = 0.22,
  ribs = 22,
  hazardBottom = false,
  rx = 1,
  ry = 1,
} = {}) {
  const w = 512;
  const h = 512;
  const colC = document.createElement("canvas");
  colC.width = w;
  colC.height = h;
  const cctx = colC.getContext("2d");

  const bumpC = document.createElement("canvas");
  bumpC.width = w;
  bumpC.height = h;
  const bctx = bumpC.getContext("2d");

  const roughC = document.createElement("canvas");
  roughC.width = w;
  roughC.height = h;
  const rctx = roughC.getContext("2d");

  cctx.fillStyle = baseHex;
  cctx.fillRect(0, 0, w, h);
  rctx.fillStyle = "#888888";
  rctx.fillRect(0, 0, w, h);

  // Vertical sinusoidal corrugation waves in albedo, bump, and roughness
  for (let x = 0; x < w; x++) {
    const wave = Math.sin((x / w) * Math.PI * 2 * ribs);
    const bVal = Math.round(128 + wave * 110);
    bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bctx.fillRect(x, 0, 1, h);

    const shade = wave > 0 ? `rgba(255,255,255,${(wave * 0.17).toFixed(3)})` : `rgba(12,18,26,${(-wave * 0.24).toFixed(3)})`;
    cctx.fillStyle = shade;
    cctx.fillRect(x, 0, 1, h);
  }

  // Subtle horizontal rivets & weathered rust drips
  let seed = 4219;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < Math.round(90 * rustAmount); i++) {
    const rxp = rnd() * w;
    const ryp = rnd() * h;
    const rw = 6 + rnd() * 24;
    const rh = 18 + rnd() * 72;
    const g = cctx.createLinearGradient(rxp, ryp, rxp, ryp + rh);
    g.addColorStop(0, "rgba(124, 58, 22, 0.34)");
    g.addColorStop(1, "rgba(124, 58, 22, 0.0)");
    cctx.fillStyle = g;
    cctx.fillRect(rxp, ryp, rw, rh);
    rctx.fillStyle = "rgba(230,230,230,0.45)";
    rctx.fillRect(rxp, ryp, rw, rh);
  }

  // Optional bottom yellow-black safety hazard stripe (for Pagar Seng construction fence!)
  if (hazardBottom) {
    const bandY = Math.round(h * 0.78);
    const bandH = h - bandY;
    cctx.save();
    cctx.beginPath();
    cctx.rect(0, bandY, w, bandH);
    cctx.clip();
    cctx.fillStyle = "#eab308";
    cctx.fillRect(0, bandY, w, bandH);
    cctx.fillStyle = "#18181b";
    for (let sx = -h; sx < w + h; sx += 56) {
      cctx.beginPath();
      cctx.moveTo(sx, bandY);
      cctx.lineTo(sx + 28, bandY);
      cctx.lineTo(sx - 18, h);
      cctx.lineTo(sx - 46, h);
      cctx.closePath();
      cctx.fill();
    }
    // Re-apply subtle corrugation shading over hazard stripe so it looks painted on corrugated metal
    for (let x = 0; x < w; x++) {
      const wave = Math.sin((x / w) * Math.PI * 2 * ribs);
      cctx.fillStyle = wave > 0 ? `rgba(255,255,255,${(wave * 0.12).toFixed(3)})` : `rgba(0,0,0,${(-wave * 0.22).toFixed(3)})`;
      cctx.fillRect(x, bandY, 1, bandH);
    }
    cctx.restore();
  }

  const wrap = (c, srgb) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return {
    map: wrap(colC, true),
    bumpMap: wrap(bumpC, false),
    roughnessMap: wrap(roughC, false),
  };
}

/**
 * Stratified Excavated Soil/Sub-base Cross-Section PBR Texture (asphalt aggregate -> sub-base -> red clay -> dark earth).
 */
export function createStratifiedSoilPBR(rx = 2, ry = 1) {
  const w = 512;
  const h = 512;
  const colC = document.createElement("canvas");
  colC.width = w;
  colC.height = h;
  const ctx = colC.getContext("2d");

  const bumpC = document.createElement("canvas");
  bumpC.width = w;
  bumpC.height = h;
  const bctx = bumpC.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, "#35383e");   // Broken asphalt edge
  grad.addColorStop(0.11, "#6b655c");  // Crushed gravel sub-base
  grad.addColorStop(0.28, "#7c5a3c");  // Sandy brown fill
  grad.addColorStop(0.62, "#6a3c24");  // Indonesian red-brown laterite clay
  grad.addColorStop(1.0, "#3e2618");   // Deep damp earth
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, w, h);

  let s = 8813;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  // Pebbles, root streaks & compacted strata grain
  for (let i = 0; i < 650; i++) {
    const px = rnd() * w;
    const py = rnd() * h;
    const rad = 2 + rnd() * (py < h * 0.25 ? 8 : 5);
    const bright = rnd() > 0.5;
    ctx.fillStyle = bright ? "rgba(186,168,144,0.34)" : "rgba(28,16,10,0.42)";
    ctx.beginPath();
    ctx.ellipse(px, py, rad * 1.4, rad * 0.85, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
    bctx.fillStyle = bright ? "#c8c8c8" : "#3a3a3a";
    bctx.beginPath();
    bctx.arc(px, py, rad, 0, Math.PI * 2);
    bctx.fill();
  }

  const wrap = (c, srgb) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return { map: wrap(colC, true), bumpMap: wrap(bumpC, false) };
}

function makeWindowUnit(lib, w = 1.15, h = 1.25, litInterior = false) {
  const wg = new THREE.Group();
  wg.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, h + 0.18, 0.16), lib.matConcreteDark));
  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 0.04, h - 0.04),
    new THREE.MeshStandardMaterial({
      color: litInterior ? 0xe8c47a : 0x17202b,
      emissive: litInterior ? 0xf59e0b : 0x000000,
      emissiveIntensity: litInterior ? 0.35 : 0,
      roughness: 0.9,
    })
  );
  back.position.z = 0.05;
  wg.add(back);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lib.matGlass);
  pane.position.z = 0.085;
  wg.add(pane);
  const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.04), lib.matIronBlack);
  mullV.position.z = 0.095;
  wg.add(mullV);
  const mullH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.04), lib.matIronBlack);
  mullH.position.z = 0.095;
  wg.add(mullH);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(w + 0.38, 0.11, 0.44), lib.matConcreteDark);
  hood.position.set(0, h / 2 + 0.11, 0.19);
  hood.castShadow = true;
  wg.add(hood);
  return wg;
}

function makeGableRoof(width, depth, ridgeHeight, roofMat, gableMat) {
  const rg = new THREE.Group();
  const halfD = depth / 2 + 0.45;
  const slopeLen = Math.hypot(halfD, ridgeHeight);
  const slopeAngle = Math.atan2(ridgeHeight, halfD);

  for (const dir of [-1, 1]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.68, 0.14, slopeLen), roofMat);
    slab.position.set(0, ridgeHeight * 0.5, dir * (halfD * 0.5));
    slab.rotation.x = dir * slopeAngle;
    slab.castShadow = true;
    slab.receiveShadow = true;
    rg.add(slab);
  }
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, width + 0.72, 8), roofMat);
  ridge.rotation.z = Math.PI / 2;
  ridge.position.y = ridgeHeight + 0.04;
  rg.add(ridge);

  const shape = new THREE.Shape();
  shape.moveTo(-depth / 2, 0);
  shape.lineTo(depth / 2, 0);
  shape.lineTo(0, ridgeHeight);
  shape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(shape, { depth: width - 0.04, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  gableGeo.translate(-(width - 0.04) / 2, 0, 0);
  const gableMesh = new THREE.Mesh(gableGeo, gableMat);
  gableMesh.castShadow = true;
  gableMesh.receiveShadow = true;
  rg.add(gableMesh);
  return rg;
}

function makeOutdoorACBox(lib) {
  const ac = new THREE.Group();
  ac.add(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.54, 0.32), new THREE.MeshStandardMaterial({ color: 0xdedbd4, roughness: 0.65 })));
  const grille = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16), lib.matIronBlack);
  grille.rotation.x = Math.PI / 2;
  grille.position.set(-0.14, 0, 0.16);
  ac.add(grille);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.016, 6, 16), lib.matBrushedSteel);
  ring.position.set(-0.14, 0, 0.185);
  ac.add(ring);
  return ac;
}

function makeParkedScooter(lib, bodyColor = 0x1e3a8a) {
  const sc = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.24, metalness: 0.45 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.88 });
  for (const wx of [-0.46, 0.46]) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.055, 8, 16), rubber);
    w.position.set(wx, 0.22, 0);
    sc.add(w);
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.12, 0.34), lib.matIronBlack);
  deck.position.set(0, 0.28, 0);
  sc.add(deck);
  const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.32, 0.38), paint);
  rearBody.position.set(-0.24, 0.52, 0);
  sc.add(rearBody);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.11, 0.32), new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.78 }));
  seat.position.set(-0.2, 0.72, 0);
  sc.add(seat);
  const frontShield = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.38), paint);
  frontShield.position.set(0.36, 0.58, 0);
  frontShield.rotation.z = 0.22;
  sc.add(frontShield);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.54, 8), lib.matBrushedSteel);
  bar.rotation.x = Math.PI / 2;
  bar.position.set(0.28, 0.92, 0);
  sc.add(bar);
  return enableShadows(sc);
}

function makeDirtMound(w, h, d, soilMat, seed = 1) {
  const geo = new THREE.SphereGeometry(1, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const bump = 1.0 + 0.14 * Math.sin(x * 5.2 + seed) * Math.cos(z * 4.8 - seed * 1.3);
    pos.setXYZ(i, x * w * 0.5 * bump, y * h * (0.92 + 0.16 * Math.sin(x * 7 + z * 6 + seed)), z * d * 0.5 * bump);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, soilMat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/**
 * Builds Dadang's Signature Hero House at x = 0, z = -9.5 with front tiled terrace,
 * concrete + wrought-iron fence, open double gate at z = -4.95, house plaque "NO. 12 • RUMAH DADANG",
 * potted bougainvillea, and parked scooter in carport!
 */
function buildRumahDadang(lib) {
  const g = new THREE.Group();
  g.position.set(0, 0.13, -9.8);
  const w = 6.2;
  const d = 6.4;
  const h = 6.1;
  const wm = lib.plasterMat(lib.plasterCream);
  const accentMat = lib.plasterMat(lib.plasterTeal);

  // Main 2-story body
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [lib.matBrickWall, lib.matBrickWall, wm, wm, wm, wm]);
  body.position.y = h / 2;
  g.add(body);

  // Lower stone plinth & teal decorative front band
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.58, d + 0.12), lib.matConcreteDark);
  plinth.position.y = 0.29;
  g.add(plinth);
  const frontAccent = new THREE.Mesh(new THREE.BoxGeometry(2.35, 5.7, 0.14), accentMat);
  frontAccent.position.set(-1.7, 3.05, d / 2 + 0.04);
  g.add(frontAccent);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.22, d + 0.16), lib.matConcreteDark);
  belt.position.y = 3.15;
  g.add(belt);

  // Carved wooden front door + brass knob + warm transom window
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.26, 2.38, 0.18), lib.matConcreteDark);
  doorFrame.position.set(-1.65, 1.24, d / 2 + 0.06);
  g.add(doorFrame);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.08, 2.24, 0.14), lib.matWoodDark);
  door.position.set(-1.65, 1.2, d / 2 + 0.11);
  g.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), lib.matCopper);
  knob.position.set(-1.26, 1.12, d / 2 + 0.21);
  g.add(knob);

  // Porch canopy + ceramic tiled terrace + columns + balcony railing
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.16, 1.75), lib.matTile);
  terrace.position.set(0, 0.08, d / 2 + 0.85);
  g.add(terrace);
  const porch = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.15, 1.65), lib.matConcreteDark);
  porch.position.set(0, 2.95, d / 2 + 0.82);
  g.add(porch);
  for (const px of [-2.65, -0.35, 2.65]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.95, 0.24), wm);
    col.position.set(px, 1.48, d / 2 + 1.52);
    g.add(col);
  }
  const w1 = makeWindowUnit(lib, 1.65, 1.35, true);
  w1.position.set(1.25, 1.62, d / 2 + 0.03);
  g.add(w1);
  const w2a = makeWindowUnit(lib, 1.25, 1.32, true);
  w2a.position.set(-1.65, 4.65, d / 2 + 0.06);
  g.add(w2a);
  const w2b = makeWindowUnit(lib, 1.48, 1.32, true);
  w2b.position.set(1.25, 4.65, d / 2 + 0.03);
  g.add(w2b);
  const ac = makeOutdoorACBox(lib);
  ac.position.set(2.4, 3.68, d / 2 + 0.22);
  g.add(ac);

  // Iron balcony railing
  const rail = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.06, 0.06), lib.matIronBlack);
  rail.position.set(0, 3.82, d / 2 + 1.54);
  g.add(rail);
  for (let rx = -2.75; rx <= 2.76; rx += 0.36) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.84, 0.038), lib.matIronBlack);
    post.position.set(rx, 3.4, d / 2 + 1.54);
    g.add(post);
  }

  // Terracotta gable roof
  const roof = makeGableRoof(w, d, 2.1, lib.matGentengRed, wm);
  roof.position.y = h;
  g.add(roof);

  // Front yard paved apron extending forward to the fence at z_local = +4.85 (world z = -4.95)
  const yardSlab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.1, 3.2), lib.matConcreteDark);
  yardSlab.position.set(0, 0.04, d / 2 + 1.7);
  g.add(yardSlab);

  // Low front yard wall + black iron fence + open swing gate centered around x = 0!
  const fenceZ = d / 2 + 1.75; // world z = -4.85
  for (const side of [-1, 1]) {
    // Low plastered concrete wall
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.72, 0.24), wm);
    wall.position.set(side * 2.1, 0.36, fenceZ);
    g.add(wall);
    // Gate pillar
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.58, 0.34), lib.matConcreteDark);
    pil.position.set(side * 1.12, 0.79, fenceZ);
    g.add(pil);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.42), lib.matIronBlack);
    cap.position.set(side * 1.12, 1.62, fenceZ);
    g.add(cap);
    // Warm pillar lantern
    const lamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.24, 0.18),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.75, roughness: 0.2 })
    );
    lamp.position.set(side * 1.12, 1.79, fenceZ);
    g.add(lamp);

    // Wrought-iron bars atop low wall
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.05, 0.05), lib.matIronBlack);
    topBar.position.set(side * 2.1, 1.44, fenceZ);
    g.add(topBar);
    for (let bx = 0.18; bx < 1.88; bx += 0.22) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.72, 0.032), lib.matIronBlack);
      bar.position.set(side * (1.22 + bx), 1.08, fenceZ);
      g.add(bar);
    }

    // Open inward-swung iron gate leaf!
    const leaf = new THREE.Group();
    leaf.position.set(side * 1.02, 0, fenceZ);
    leaf.rotation.y = side * -1.32; // swung cleanly open into yard
    const lTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.055, 0.045), lib.matIronBlack);
    lTop.position.set(-side * 0.46, 1.38, 0);
    leaf.add(lTop);
    const lBot = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.055, 0.045), lib.matIronBlack);
    lBot.position.set(-side * 0.46, 0.22, 0);
    leaf.add(lBot);
    for (let k = 0; k < 5; k++) {
      const vbar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.2, 0.035), lib.matIronBlack);
      vbar.position.set(-side * (0.12 + k * 0.18), 0.8, 0);
      leaf.add(vbar);
    }
    g.add(leaf);
  }

  // Crisp House Plaque on Right Gate Pillar: "NO. 12 • RUMAH DADANG"
  const plaqueTex = createSignTexture(["NO. 12", "RUMAH DADANG"], {
    w: 384,
    h: 192,
    bg: "#0f766e",
    border: "#fef08a",
    textColors: ["#fef08a", "#ffffff"],
    fontSizes: [56, 42],
    weathered: false,
  });
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.74, 0.38, 0.05),
    new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35 })
  );
  plaque.position.set(1.68, 0.52, fenceZ + 0.15);
  g.add(plaque);

  // Potted tropical shrubs flanking the front porch!
  const potMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.72 });
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
  const bloomMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.65 });
  for (const px of [-2.25, 2.25]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.36, 12), potMat);
    pot.position.set(px, 0.22, fenceZ - 0.42);
    g.add(pot);
    const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 1), bushMat);
    foliage.position.set(px, 0.56, fenceZ - 0.42);
    foliage.scale.set(1.1, 0.9, 1.1);
    g.add(foliage);
    for (let f = 0; f < 4; f++) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.065, 7, 7), bloomMat);
      fl.position.set(px + Math.cos(f * 1.6) * 0.22, 0.66 + (f % 2) * 0.12, fenceZ - 0.42 + Math.sin(f * 1.6) * 0.22);
      g.add(fl);
    }
  }

  // Dadang's parked blue scooter in the right carport!
  const scooter = makeParkedScooter(lib, 0x0f766e);
  scooter.position.set(1.95, 0.1, d / 2 + 0.68);
  scooter.rotation.y = -0.55;
  g.add(scooter);

  return enableShadows(g);
}

/**
 * Builds Indonesian Concrete Utility Pole (Tiang Listrik) with steel cross-arm & insulators.
 */
function makeUtilityPole(lib, x, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0.12, z);
  g.rotation.y = rotY;

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 7.6, 10), lib.matConcreteDark);
  pole.position.y = 3.8;
  g.add(pole);

  // Classic Indonesian painted black-white warning stripes near base
  for (let i = 0; i < 4; i++) {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165 - i * 0.004, 0.17 - i * 0.004, 0.28, 10),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf8fafc : 0x18181b, roughness: 0.78 })
    );
    band.position.y = 0.65 + i * 0.28;
    g.add(band);
  }

  // Upper galvanized steel cross-arm + 3 ceramic insulators
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 1.35), lib.matBrushedSteel);
  arm.position.set(0, 7.15, 0);
  g.add(arm);
  const insMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.25 });
  for (const iz of [-0.52, 0, 0.52]) {
    const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.14, 10), insMat);
    ins.position.set(0, 7.26, iz);
    g.add(ins);
  }
  return enableShadows(g);
}

/**
 * Builds the entire 360° Indonesian Street + Rumah Dadang + 4 Mutually-Exclusive Solid Road States!
 */
export function buildBaseStreet(lib) {
  const root = new THREE.Group();

  // Deep bedrock sub-plane (below the deepest 3-tier pit at y = -6.0 so zero sky leak ever!)
  const subGround = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), lib.matEarth);
  subGround.rotation.x = -Math.PI / 2;
  subGround.position.y = -7.2;
  root.add(subGround);

  // Photogrammetry Indonesian Asphalt Road Material
  const roadMat = new THREE.MeshStandardMaterial({
    map: lib.asphalt.map,
    roughnessMap: lib.asphalt.roughnessMap,
    bumpMap: lib.asphalt.bumpMap,
    bumpScale: 0.036,
    roughness: 0.86,
  });

  // Left & Right Permanent Asphalt Road Slabs (x = -58..-10 and x = +10..+58)
  const roadLeft = new THREE.Mesh(new THREE.BoxGeometry(48, 0.36, 6.4), roadMat);
  roadLeft.position.set(-34, -0.18, 1.45);
  roadLeft.receiveShadow = true;
  root.add(roadLeft);

  const roadRight = new THREE.Mesh(new THREE.BoxGeometry(48, 0.36, 6.4), roadMat);
  roadRight.position.set(34, -0.18, 1.45);
  roadRight.receiveShadow = true;
  root.add(roadRight);

  // ============================================================================
  // 4 MUTUALLY-EXCLUSIVE CENTER ROAD STATES (x = -10..+10, z = -1.75..+4.65)
  // ============================================================================

  // STATE A: Intact Asphalt Road (Beats 1, 2, 3, 5a, 7, 8)
  const roadCenterIntact = new THREE.Group();
  const intactSlab = new THREE.Mesh(new THREE.BoxGeometry(20.04, 0.36, 6.4), roadMat);
  intactSlab.position.set(0, -0.18, 1.45);
  intactSlab.receiveShadow = true;
  roadCenterIntact.add(intactSlab);
  root.add(roadCenterIntact);

  // Shared stratified soil & corrugated sheet-pile PBR materials for trenches & 3-tier pit
  const stratSoilTex = createStratifiedSoilPBR(3, 1);
  const stratSoilMat = new THREE.MeshStandardMaterial({
    map: stratSoilTex.map,
    bumpMap: stratSoilTex.bumpMap,
    bumpScale: 0.06,
    roughness: 0.94,
  });
  const gravelBedMat = new THREE.MeshStandardMaterial({
    map: lib.matEarth.map,
    bumpMap: lib.matEarth.bumpMap,
    bumpScale: 0.05,
    color: 0x8d8578,
    roughness: 0.95,
  });
  const sheetPileTex = createCorrugatedMetalPBR({ baseHex: "#626d78", rustAmount: 0.45, ribs: 28, rx: 4, ry: 1 });
  const sheetPileMat = new THREE.MeshStandardMaterial({
    map: sheetPileTex.map,
    bumpMap: sheetPileTex.bumpMap,
    bumpScale: 0.08,
    roughnessMap: sheetPileTex.roughnessMap,
    roughness: 0.62,
    metalness: 0.65,
  });
  const steelBeamMat = new THREE.MeshStandardMaterial({
    color: 0x2b323c,
    roughness: 0.46,
    metalness: 0.72,
  });
  const yellowSteelMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.42,
    metalness: 0.32,
  });

  // Helper to build a solid asphalt frame around a rectangular cutout [xMin..xMax, zMin..zMax] inside [-10..10, -1.75..4.65]
  function addCutoutRoadFrame(parent, xMin, xMax, zMin, zMax) {
    const t = 0.36;
    const addSlab = (x0, x1, z0, z1) => {
      const w = x1 - x0;
      const d = z1 - z0;
      if (w <= 0.02 || d <= 0.02) return;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), roadMat);
      m.position.set((x0 + x1) * 0.5, -t * 0.5, (z0 + z1) * 0.5);
      m.receiveShadow = true;
      parent.add(m);
    };
    addSlab(-10.02, xMin, -1.75, 4.65);
    addSlab(xMax, 10.02, -1.75, 4.65);
    addSlab(xMin, xMax, -1.75, zMin);
    addSlab(xMin, xMax, zMax, 4.65);
  }

  // Helper to build SOLID enclosed pit walls + floor (zero see-through gaps!)
  function addEnclosedRecess(parent, xMin, xMax, zMin, zMax, yTop, yBot, wallMat, floorMat) {
    const w = xMax - xMin;
    const d = zMax - zMin;
    const h = yTop - yBot;
    const cx = (xMin + xMax) * 0.5;
    const cz = (zMin + zMax) * 0.5;
    const cy = (yTop + yBot) * 0.5;
    const wt = 0.28;

    // North wall
    const wN = new THREE.Mesh(new THREE.BoxGeometry(w + wt * 2, h, wt), wallMat);
    wN.position.set(cx, cy, zMin - wt * 0.5);
    wN.receiveShadow = true;
    parent.add(wN);
    // South wall
    const wS = new THREE.Mesh(new THREE.BoxGeometry(w + wt * 2, h, wt), wallMat);
    wS.position.set(cx, cy, zMax + wt * 0.5);
    wS.receiveShadow = true;
    parent.add(wS);
    // West wall
    const wW = new THREE.Mesh(new THREE.BoxGeometry(wt, h, d + wt * 2), wallMat);
    wW.position.set(xMin - wt * 0.5, cy, cz);
    wW.receiveShadow = true;
    parent.add(wW);
    // East wall
    const wE = new THREE.Mesh(new THREE.BoxGeometry(wt, h, d + wt * 2), wallMat);
    wE.position.set(xMax + wt * 0.5, cy, cz);
    wE.receiveShadow = true;
    parent.add(wE);
    // Solid floor slab
    const fl = new THREE.Mesh(new THREE.BoxGeometry(w + wt * 2, 0.34, d + wt * 2), floorMat);
    fl.position.set(cx, yBot - 0.17, cz);
    fl.receiveShadow = true;
    parent.add(fl);
  }

  // STATE B: Pipe Trench Cutout (Beat 4: x = -2.4..+3.2, z = 0.35..2.35, depth -1.25m)
  const roadPipeTrench = new THREE.Group();
  roadPipeTrench.visible = false;
  addCutoutRoadFrame(roadPipeTrench, -2.4, 3.2, 0.35, 2.35);
  addEnclosedRecess(roadPipeTrench, -2.4, 3.2, 0.35, 2.35, 0.0, -1.25, stratSoilMat, gravelBedMat);
  // Broken asphalt rubble edges & excavated earth mounds piled solidly on asphalt edge!
  const chunkMat = new THREE.MeshStandardMaterial({ color: 0x2c3037, roughness: 0.92 });
  for (let i = 0; i < 16; i++) {
    const cx = -2.2 + (i / 15) * 5.2;
    const cz = i % 2 === 0 ? 0.28 : 2.42;
    const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.1 + (i % 3) * 0.035, 0), chunkMat);
    ch.position.set(cx, 0.05, cz);
    ch.scale.set(1.4, 0.55, 1.1);
    ch.castShadow = true;
    roadPipeTrench.add(ch);
  }
  const m1 = makeDirtMound(2.6, 0.72, 1.2, lib.matEarth, 3);
  m1.position.set(1.8, 0, -0.58);
  roadPipeTrench.add(m1);
  const m2 = makeDirtMound(2.2, 0.62, 1.1, lib.matEarth, 7);
  m2.position.set(-1.3, 0, 3.15);
  roadPipeTrench.add(m2);
  root.add(roadPipeTrench);

  // STATE C: Wider Cable Trench Cutout (Beat 5b: x = -2.8..+4.2, z = 0.15..2.65, depth -1.32m)
  const roadCableTrench = new THREE.Group();
  roadCableTrench.visible = false;
  addCutoutRoadFrame(roadCableTrench, -2.8, 4.2, 0.15, 2.65);
  addEnclosedRecess(roadCableTrench, -2.8, 4.2, 0.15, 2.65, 0.0, -1.32, stratSoilMat, gravelBedMat);
  // Timber shoring boards + steel trench spreader jacks across top of trench!
  for (const sx of [-2.1, 0.2, 2.5]) {
    for (const sz of [0.22, 2.58]) {
      const soldier = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.38, 0.12), lib.matWoodDark);
      soldier.position.set(sx, -0.66, sz);
      soldier.castShadow = true;
      roadCableTrench.add(soldier);
    }
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.32, 8), yellowSteelMat);
    strut.rotation.x = Math.PI / 2;
    strut.position.set(sx, -0.26, 1.4);
    strut.castShadow = true;
    roadCableTrench.add(strut);
  }
  const cm1 = makeDirtMound(2.8, 0.72, 1.15, lib.matEarth, 11);
  cm1.position.set(2.2, 0, -0.78);
  roadCableTrench.add(cm1);
  const cm2 = makeDirtMound(2.6, 0.66, 1.2, lib.matEarth, 19);
  cm2.position.set(-1.6, 0, 3.45);
  roadCableTrench.add(cm2);
  root.add(roadCableTrench);

  // STATE D: 3-TIER MEGA EXCAVATION CRATER + EMERGENCY STEEL FOOTBRIDGE (Beat 6!)
  // Completely enclosed stepped civil-engineering excavation pit (x = -7.6..+7.6, z = -1.75..+4.65, depth = -6.0m)!
  const roadMegaPit = new THREE.Group();
  roadMegaPit.visible = false;
  addCutoutRoadFrame(roadMegaPit, -7.6, 7.6, -1.75, 4.65);

  function addPitTierWalls(xMin, xMax, zMin, zMax, yTop, yBot, wallMat) {
    const w = xMax - xMin;
    const d = zMax - zMin;
    const h = yTop - yBot;
    const cx = (xMin + xMax) * 0.5;
    const cz = (zMin + zMax) * 0.5;
    const cy = (yTop + yBot) * 0.5;
    const wt = 0.3;
    const specs = [
      [w + wt * 2, h, wt, cx, cy, zMin - wt * 0.5],
      [w + wt * 2, h, wt, cx, cy, zMax + wt * 0.5],
      [wt, h, d + wt * 2, xMin - wt * 0.5, cy, cz],
      [wt, h, d + wt * 2, xMax + wt * 0.5, cy, cz],
    ];
    for (const [bw, bh, bd, px, py, pz] of specs) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), wallMat);
      m.position.set(px, py, pz);
      m.receiveShadow = true;
      m.castShadow = true;
      roadMegaPit.add(m);
    }
  }

  function addBenchRing(oxMin, oxMax, ozMin, ozMax, ixMin, ixMax, izMin, izMax, ySurface, mat) {
    const t = 0.34;
    const addB = (x0, x1, z0, z1) => {
      const w = x1 - x0;
      const d = z1 - z0;
      if (w <= 0.02 || d <= 0.02) return;
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), mat);
      m.position.set((x0 + x1) * 0.5, ySurface - t * 0.5, (z0 + z1) * 0.5);
      m.receiveShadow = true;
      roadMegaPit.add(m);
    };
    addB(oxMin - 0.15, ixMin, ozMin - 0.15, ozMax + 0.15);
    addB(ixMax, oxMax + 0.15, ozMin - 0.15, ozMax + 0.15);
    addB(ixMin, ixMax, ozMin - 0.15, izMin);
    addB(ixMin, ixMax, izMax, ozMax + 0.15);
  }

  // Tier 1: x = -7.6..+7.6, z = -1.75..+4.65 (y = +0.16 -> -2.0)
  addPitTierWalls(-7.6, 7.6, -1.75, 4.65, 0.16, -2.0, sheetPileMat);
  addBenchRing(-7.6, 7.6, -1.75, 4.65, -5.6, 5.6, -0.75, 3.65, -2.0, lib.matConcreteDark);

  // Tier 2: x = -5.6..+5.6, z = -0.75..+3.65 (y = -2.0 -> -4.0)
  addPitTierWalls(-5.6, 5.6, -0.75, 3.65, -1.98, -4.0, sheetPileMat);
  addBenchRing(-5.6, 5.6, -0.75, 3.65, -3.7, 3.7, 0.1, 2.8, -4.0, gravelBedMat);

  // Tier 3 (Deep Core): x = -3.7..+3.7, z = 0.1..+2.8 (y = -4.0 -> -6.0) + SOLID reinforced concrete mat slab!
  addPitTierWalls(-3.7, 3.7, 0.1, 2.8, -3.98, -6.0, stratSoilMat);
  const coreFloor = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.45, 3.5), lib.matConcreteDark);
  coreFloor.position.set(0, -6.22, 1.45);
  coreFloor.receiveShadow = true;
  roadMegaPit.add(coreFloor);

  // Heavy Steel I-Beam Shoring Waler Frames & Cross-Struts at y = -0.75 and y = -2.75!
  function addIBeamShoring(xMin, xMax, zMin, zMax, y) {
    const w = xMax - xMin;
    const d = zMax - zMin;
    const cx = (xMin + xMax) * 0.5;
    const cz = (zMin + zMax) * 0.5;
    for (const sz of [zMin + 0.16, zMax - 0.16]) {
      const waler = new THREE.Mesh(new THREE.BoxGeometry(w, 0.28, 0.24), steelBeamMat);
      waler.position.set(cx, y, sz);
      roadMegaPit.add(waler);
    }
    for (const sx of [xMin + 0.16, xMax - 0.16]) {
      const waler = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, d), steelBeamMat);
      waler.position.set(sx, y, cz);
      roadMegaPit.add(waler);
    }
    const count = Math.max(2, Math.round(w / 4.2));
    for (let i = 1; i < count; i++) {
      const bx = xMin + (i / count) * w;
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, d - 0.2), steelBeamMat);
      strut.position.set(bx, y, cz);
      strut.castShadow = true;
      roadMegaPit.add(strut);
    }
    for (const [sx, sz, rot] of [
      [xMin + 0.85, zMin + 0.85, Math.PI / 4],
      [xMax - 0.85, zMin + 0.85, -Math.PI / 4],
      [xMin + 0.85, zMax - 0.85, -Math.PI / 4],
      [xMax - 0.85, zMax - 0.85, Math.PI / 4],
    ]) {
      const diag = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.22, 0.18), yellowSteelMat);
      diag.position.set(sx, y, sz);
      diag.rotation.y = rot;
      roadMegaPit.add(diag);
    }
  }
  addIBeamShoring(-7.55, 7.55, -1.7, 4.6, -0.78);
  addIBeamShoring(-5.55, 5.55, -0.7, 3.6, -2.82);

  // Steel safety access ladders descending Tier 1 -> Tier 2 -> Tier 3
  for (const [lx, lz, yTop, yBot] of [[-4.8, -0.68, 0.4, -2.0], [-3.1, 0.18, -1.65, -4.0], [-1.9, 0.18, -3.7, -6.0]]) {
    const lh = yTop - yBot;
    for (const rx of [-0.22, 0.22]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, lh, 6), yellowSteelMat);
      rail.position.set(lx + rx, (yTop + yBot) * 0.5, lz);
      roadMegaPit.add(rail);
    }
    const rungs = Math.floor(lh / 0.34);
    for (let r = 0; r < rungs; r++) {
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 6), yellowSteelMat);
      rung.rotation.z = Math.PI / 2;
      rung.position.set(lx, yBot + 0.24 + r * 0.34, lz);
      roadMegaPit.add(rung);
    }
  }

  // JEMBATAN DARURAT BAJA (Steel Emergency Footbridge right outside Dadang's Gate!)
  const emergencyBridge = new THREE.Group();
  emergencyBridge.position.set(-0.2, 0.13, 1.45);
  const bridgeLen = 7.9;
  const bridgeW = 1.65;
  for (const bx of [-bridgeW * 0.46, bridgeW * 0.46]) {
    const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, bridgeLen), steelBeamMat);
    stringer.position.set(bx, 0.04, 0);
    stringer.castShadow = true;
    emergencyBridge.add(stringer);
  }
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(bridgeW, 0.1, bridgeLen),
    new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.62, metalness: 0.68 })
  );
  deck.position.set(0, 0.16, 0);
  deck.receiveShadow = true;
  deck.castShadow = true;
  emergencyBridge.add(deck);
  for (const sz of [-bridgeLen * 0.5 - 0.22, bridgeLen * 0.5 + 0.22]) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(bridgeW + 0.16, 0.22, 0.52), lib.matConcreteDark);
    ramp.position.set(0, 0.07, sz);
    emergencyBridge.add(ramp);
  }
  for (const bx of [-bridgeW * 0.48, bridgeW * 0.48]) {
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, bridgeLen), yellowSteelMat);
    topRail.position.set(bx, 1.16, 0);
    emergencyBridge.add(topRail);
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, bridgeLen), yellowSteelMat);
    midRail.position.set(bx, 0.68, 0);
    emergencyBridge.add(midRail);
    for (let pz = -bridgeLen * 0.48; pz <= bridgeLen * 0.49; pz += 1.05) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.04, 0.055), yellowSteelMat);
      post.position.set(bx, 0.66, pz);
      emergencyBridge.add(post);
    }
  }
  // Yellow-black bridge sign mounted cleanly on the South-end handrail side (NEVER blocks Dadang's face!)
  const brSignTex = createSignTexture(["JEMBATAN DARURAT", "KHUSUS WARGA • HATI-HATI"], {
    w: 512,
    h: 160,
    bg: "#facc15",
    border: "#111827",
    textColors: ["#111827", "#b91c1c"],
    fontSizes: [44, 30],
    weathered: true,
  });
  const brSign = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.44, 0.06), new THREE.MeshStandardMaterial({ map: brSignTex, roughness: 0.4 }));
  brSign.position.set(-1.72, 0.92, bridgeLen * 0.42);
  emergencyBridge.add(brSign);
  roadMegaPit.add(emergencyBridge);

  // Corrugated steel barrier walls lining the outer left/right pit perimeter (away from bridge opening)
  const rimZincTex = createCorrugatedMetalPBR({ baseHex: "#9aa2ac", rustAmount: 0.3, ribs: 18, hazardBottom: true, rx: 2, ry: 1 });
  const rimZincMat = new THREE.MeshStandardMaterial({
    map: rimZincTex.map,
    bumpMap: rimZincTex.bumpMap,
    bumpScale: 0.05,
    roughnessMap: rimZincTex.roughnessMap,
    roughness: 0.52,
    metalness: 0.55,
    side: THREE.DoubleSide,
  });
  for (const [fx, fz, fw, rotY] of [
    [-4.8, -1.88, 5.4, 0],
    [4.4, -1.88, 6.2, 0],
    [-7.75, 1.45, 6.5, Math.PI / 2],
    [7.75, 1.45, 6.5, Math.PI / 2],
  ]) {
    const pan = new THREE.Mesh(new THREE.BoxGeometry(fw, 1.65, 0.06), rimZincMat);
    pan.position.set(fx, 0.96, fz);
    pan.rotation.y = rotY;
    pan.castShadow = true;
    roadMegaPit.add(pan);
  }
  root.add(roadMegaPit);

  // ============================================================================
  // SIDEWALKS, CURBS & APRONS (SOLID 360° FOUNDATION)
  // ============================================================================

  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: lib.sidewalk.map,
    roughnessMap: lib.sidewalk.roughnessMap,
    bumpMap: lib.sidewalk.bumpMap,
    bumpScale: 0.032,
    roughness: 0.88,
  });

  const northWalk = new THREE.Mesh(new THREE.BoxGeometry(118, 0.3, 4.2), sidewalkMat);
  northWalk.position.set(0, -0.02, -3.82);
  northWalk.receiveShadow = true;
  root.add(northWalk);

  const apronNorth = new THREE.Mesh(new THREE.BoxGeometry(128, 0.26, 30), lib.matConcreteDark);
  apronNorth.position.set(0, -0.05, -19.5);
  apronNorth.receiveShadow = true;
  root.add(apronNorth);

  const southWalkGroup = new THREE.Group();
  const southWalk = new THREE.Mesh(new THREE.BoxGeometry(118, 0.3, 5.2), sidewalkMat);
  southWalk.position.set(0, -0.02, 7.22);
  southWalk.receiveShadow = true;
  southWalkGroup.add(southWalk);

  const apronSouth = new THREE.Mesh(new THREE.BoxGeometry(128, 0.26, 30), lib.matConcreteDark);
  apronSouth.position.set(0, -0.05, 23.2);
  apronSouth.receiveShadow = true;
  southWalkGroup.add(apronSouth);

  // Black-White Concrete Curbstones (Kanstin)
  const cLight = new THREE.MeshStandardMaterial({ color: 0xd9d4c9, roughness: 0.86 });
  const cDark = new THREE.MeshStandardMaterial({ color: 0x22252b, roughness: 0.88 });
  for (let i = -32; i <= 32; i++) {
    const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.22, 0.22), i % 2 === 0 ? cLight : cDark);
    m1.position.set(i, 0.04, -1.72);
    m1.castShadow = true;
    m1.receiveShadow = true;
    root.add(m1);

    const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.22, 0.22), i % 2 === 0 ? cDark : cLight);
    m2.position.set(i, 0.04, 4.62);
    m2.castShadow = true;
    m2.receiveShadow = true;
    southWalkGroup.add(m2);
  }
  root.add(southWalkGroup);

  // ============================================================================
  // WALL-TO-WALL NORTH & SOUTH NEIGHBORHOOD BUILDINGS (ZERO EMPTY PLOTS!)
  // ============================================================================

  function addRumah({ x, z = -9.8, rotY = 0, w = 6.0, d = 6.4, wallTex = lib.plasterCream, roofMat = lib.matGentengRed, parent = root }) {
    const g = new THREE.Group();
    g.position.set(x, 0.13, z);
    g.rotation.y = rotY;
    const h = 6.0;
    const wm = lib.plasterMat(wallTex);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [lib.matBrickWall, lib.matBrickWall, wm, wm, wm, wm]);
    body.position.y = h / 2;
    g.add(body);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.55, d + 0.1), lib.matConcreteDark);
    plinth.position.y = 0.275;
    g.add(plinth);
    const belt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.22, d + 0.14), lib.matConcreteDark);
    belt.position.y = 3.1;
    g.add(belt);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.25, 0.14), lib.matWoodDark);
    door.position.set(-w * 0.22, 1.18, d / 2 + 0.04);
    g.add(door);
    const porch = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.14, 1.4), lib.matConcreteDark);
    porch.position.set(0, 2.85, d / 2 + 0.68);
    g.add(porch);
    for (const px of [-w * 0.38, w * 0.38]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.85, 0.24), wm);
      col.position.set(px, 1.425, d / 2 + 1.25);
      g.add(col);
    }
    const w1 = makeWindowUnit(lib, 1.45, 1.32, true);
    w1.position.set(w * 0.2, 1.55, d / 2 + 0.02);
    g.add(w1);
    const w2a = makeWindowUnit(lib, 1.22, 1.32, false);
    w2a.position.set(-w * 0.22, 4.6, d / 2 + 0.02);
    g.add(w2a);
    const w2b = makeWindowUnit(lib, 1.32, 1.32, true);
    w2b.position.set(w * 0.22, 4.6, d / 2 + 0.02);
    g.add(w2b);
    const ac = makeOutdoorACBox(lib);
    ac.position.set(w * 0.36, 3.65, d / 2 + 0.2);
    g.add(ac);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.06, 0.06), lib.matIronBlack);
    rail.position.set(0, 3.7, d / 2 + 1.28);
    g.add(rail);
    for (let rx = -w * 0.38; rx <= w * 0.39; rx += 0.38) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.84, 0.038), lib.matIronBlack);
      post.position.set(rx, 3.28, d / 2 + 1.28);
      g.add(post);
    }
    const roof = makeGableRoof(w, d, 2.0, roofMat, wm);
    roof.position.y = h;
    g.add(roof);
    parent.add(enableShadows(g));
  }

  function addWarungToko({ x, z = -9.6, rotY = 0, w = 6.0, title, sub, wallTex, stripeA, stripeB, hasScooter = false, parent = root }) {
    const g = new THREE.Group();
    g.position.set(x, 0.13, z);
    g.rotation.y = rotY;
    const d = 6.4;
    const h = 5.6;
    const wm = lib.plasterMat(wallTex);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [lib.matBrickWall, lib.matBrickWall, wm, wm, wm, wm]);
    body.position.y = h / 2;
    g.add(body);

    const rollMat = new THREE.MeshStandardMaterial({
      map: lib.rollingTeal.map,
      bumpMap: lib.rollingTeal.bumpMap,
      bumpScale: 0.05,
      roughness: 0.55,
      metalness: 0.48,
    });
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.75, 0.12), rollMat);
    shutter.position.set(-1.15, 1.4, d / 2 + 0.04);
    g.add(shutter);

    const shopInt = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 2.65),
      new THREE.MeshStandardMaterial({ color: 0xf4dca8, emissive: 0xd97706, emissiveIntensity: 0.35 })
    );
    shopInt.position.set(1.15, 1.4, d / 2 + 0.02);
    g.add(shopInt);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 2.68), lib.matGlass);
    glass.position.set(1.15, 1.4, d / 2 + 0.09);
    g.add(glass);

    for (const wx of [-1.3, 1.3]) {
      const win = makeWindowUnit(lib, 1.2, 1.25, wx > 0);
      win.position.set(wx, 4.3, d / 2 + 0.02);
      g.add(win);
    }
    const ac = makeOutdoorACBox(lib);
    ac.position.set(2.2, 3.55, d / 2 + 0.22);
    g.add(ac);

    const stripeTex = createStripedCanvasPBR(stripeA, stripeB, 3, 1);
    const awningMat = new THREE.MeshStandardMaterial({ map: stripeTex.map, bumpMap: stripeTex.bumpMap, bumpScale: 0.04, roughness: 0.72, side: THREE.DoubleSide });
    const awning = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.08, 2.1), awningMat);
    awning.position.set(0, 2.95, d / 2 + 1.02);
    awning.rotation.x = 0.24;
    g.add(awning);
    for (const px of [-w / 2 + 0.14, w / 2 - 0.14]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.75, 8), lib.matIronBlack);
      pole.position.set(px, 1.38, d / 2 + 1.98);
      g.add(pole);
    }

    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.46, 0.42), lib.matWoodPlank);
    bench.position.set(-0.9, 0.23, d / 2 + 1.35);
    g.add(bench);
    for (const [sx, sc] of [[0.65, 0xdc2626], [1.25, 0x2563eb]]) {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.44, 12), new THREE.MeshStandardMaterial({ color: sc, roughness: 0.55 }));
      stool.position.set(sx, 0.22, d / 2 + 1.45);
      g.add(stool);
    }

    if (hasScooter) {
      const scooter = makeParkedScooter(lib, 0x1e3a8a);
      scooter.position.set(1.85, 0, d / 2 + 1.85);
      scooter.rotation.y = -0.35;
      g.add(scooter);
    }

    const stex = createSignTexture([title, sub], { bg: stripeA, border: "#facc15", textColors: ["#ffffff", "#fef08a"], fontSizes: [54, 34] });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.86, 0.14), new THREE.MeshStandardMaterial({ map: stex, roughness: 0.45 }));
    sign.position.set(0, 3.45, d / 2 + 0.16);
    g.add(sign);

    const roof = makeGableRoof(w, d, 1.9, lib.matGentengRed, wm);
    roof.position.y = h;
    g.add(roof);
    parent.add(enableShadows(g));
  }

  // Hero House: RUMAH DADANG right at x = 0!
  root.add(buildRumahDadang(lib));

  // North Row Wall-to-Wall flanking Rumah Dadang (zero gaps!)
  addRumah({ x: -6.4, wallTex: lib.plasterOchre, roofMat: lib.matGentengSlate });
  addWarungToko({ x: -12.8, title: "WARUNG KOPI", sub: "NASI RAMES • KOPI • GORENGAN", wallTex: lib.plasterCream, stripeA: "#166534", stripeB: "#f8fafc", hasScooter: true });
  addWarungToko({ x: -19.2, title: "TOKO BERKAH", sub: "SEMBAKO • GAS • GALON", wallTex: lib.plasterWhite, stripeA: "#0f766e", stripeB: "#e2e8f0" });
  addRumah({ x: -25.6, wallTex: lib.plasterSage, roofMat: lib.matGentengRed });
  addWarungToko({ x: -32.0, title: "BENGKEL JAYA", sub: "TAMBAL BAN • SERVIS", wallTex: lib.plasterOchre, stripeA: "#1e3a8a", stripeB: "#f8fafc" });

  addWarungToko({ x: 6.4, title: "BAKSO MANTAP", sub: "MIE AYAM • PANGSIT", wallTex: lib.plasterSage, stripeA: "#991b1b", stripeB: "#fef9c3", hasScooter: true });
  addRumah({ x: 12.8, wallTex: lib.plasterWhite, roofMat: lib.matGentengSlate });
  addWarungToko({ x: 19.2, title: "APOTEK SEHAT", sub: "OBAT • VITAMIN • 24 JAM", wallTex: lib.plasterCream, stripeA: "#0369a1", stripeB: "#e0f2fe" });
  addRumah({ x: 25.6, wallTex: lib.plasterOchre, roofMat: lib.matGentengRed });
  addWarungToko({ x: 32.0, title: "TOKO BANGUNAN", sub: "SEMEN • CAT • PASIR", wallTex: lib.plasterWhite, stripeA: "#b45309", stripeB: "#fef3c7" });

  // Continuous North compound wall + tropical trees + North city skyline!
  const nWall = new THREE.Mesh(new THREE.BoxGeometry(72, 2.8, 0.36), lib.matBrickWall);
  nWall.position.set(0, 1.52, -9.6);
  nWall.receiveShadow = true;
  root.add(nWall);

  for (const tx of [-22.4, -16.0, -9.6, -3.2, 3.2, 9.6, 16.0, 22.4]) {
    root.add(lib.makeTropicalTree(tx, -14.8, 1.38, Math.abs(Math.round(tx * 3)) + 5, 56));
  }
  for (let i = -4; i <= 4; i++) {
    const bh = 15 + ((Math.abs(i) * 7 + 4) % 14);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(7.8, bh, 6.2), lib.matCurtainGlass);
    tower.position.set(i * 9.5, bh * 0.5, -31 - (Math.abs(i) % 2) * 5);
    root.add(tower);
  }

  // South Row Wall-to-Wall (z = 13.0, facing North) with removable southCenterGroup!
  const southCenterGroup = new THREE.Group();
  addRumah({ x: -31.8, z: 13.0, rotY: Math.PI, wallTex: lib.plasterCream, roofMat: lib.matGentengRed, parent: southWalkGroup });
  addRumah({ x: -25.4, z: 13.0, rotY: Math.PI, wallTex: lib.plasterOchre, roofMat: lib.matGentengSlate, parent: southWalkGroup });
  addWarungToko({ x: -19.2, z: 13.0, rotY: Math.PI, title: "WARUNG PADANG", sub: "RENDANG • AYAM POP • GULAI", wallTex: lib.plasterCream, stripeA: "#b91c1c", stripeB: "#fef3c7", hasScooter: true, parent: southWalkGroup });
  addRumah({ x: -13.0, z: 13.0, rotY: Math.PI, wallTex: lib.plasterWhite, roofMat: lib.matGentengRed, parent: southWalkGroup });

  addWarungToko({ x: -6.8, z: 13.0, rotY: Math.PI, title: "TOKO KELONTONG", sub: "BERAS • TELUR • MIE INSTAN", wallTex: lib.plasterSage, stripeA: "#0f766e", stripeB: "#f0fdf4", parent: southCenterGroup });
  addWarungToko({ x: -0.6, z: 13.0, rotY: Math.PI, w: 6.2, title: "FOTOCOPY & ATK", sub: "PRINT • JILID • PULSA", wallTex: lib.plasterCream, stripeA: "#1d4ed8", stripeB: "#fef08a", hasScooter: true, parent: southCenterGroup });
  addRumah({ x: 5.6, z: 13.0, rotY: Math.PI, w: 6.2, wallTex: lib.plasterOchre, roofMat: lib.matGentengRed, parent: southCenterGroup });

  addWarungToko({ x: 11.8, z: 13.0, rotY: Math.PI, title: "SOTO & MIE AYAM", sub: "SOTO BETAWI • ES JERUK", wallTex: lib.plasterWhite, stripeA: "#c2410c", stripeB: "#fff7ed", hasScooter: true, parent: southWalkGroup });
  addRumah({ x: 18.0, z: 13.0, rotY: Math.PI, wallTex: lib.plasterCream, roofMat: lib.matGentengSlate, parent: southWalkGroup });
  addRumah({ x: 24.2, z: 13.0, rotY: Math.PI, wallTex: lib.plasterSage, roofMat: lib.matGentengRed, parent: southWalkGroup });
  addRumah({ x: 30.6, z: 13.0, rotY: Math.PI, wallTex: lib.plasterWhite, roofMat: lib.matGentengSlate, parent: southWalkGroup });

  const sWallLeft = new THREE.Mesh(new THREE.BoxGeometry(24, 2.9, 0.36), lib.matBrickWall);
  sWallLeft.position.set(-22, 1.58, 13.2);
  southWalkGroup.add(sWallLeft);
  const sWallRight = new THREE.Mesh(new THREE.BoxGeometry(24, 2.9, 0.36), lib.matBrickWall);
  sWallRight.position.set(21, 1.58, 13.2);
  southWalkGroup.add(sWallRight);
  const sWallCenter = new THREE.Mesh(new THREE.BoxGeometry(19.6, 2.9, 0.36), lib.matBrickWall);
  sWallCenter.position.set(-0.6, 1.58, 13.2);
  southCenterGroup.add(sWallCenter);

  for (const tx of [-16.0, -9.8, 14.8, 21.0]) {
    southWalkGroup.add(lib.makeTropicalTree(tx, 17.8, 1.38, Math.abs(Math.round(tx * 5)), 56));
  }
  for (const tx of [-3.6, 2.5, 8.6]) {
    southCenterGroup.add(lib.makeTropicalTree(tx, 17.8, 1.42, Math.abs(Math.round(tx * 7)) + 15, 56));
  }
  for (let i = -3; i <= 3; i++) {
    const bh = 14 + ((Math.abs(i) * 5 + 3) % 12);
    const sTower = new THREE.Mesh(new THREE.BoxGeometry(7.2, bh, 6.0), lib.matCurtainGlass);
    sTower.position.set(i * 9.2, bh * 0.5, 31 + (Math.abs(i) % 2) * 4);
    (Math.abs(i) <= 1 ? southCenterGroup : southWalkGroup).add(sTower);
  }
  southWalkGroup.add(southCenterGroup);

  // Far West & East Road-End Visual Horizon Closers (x = ±42: lush green boulevard trees + distant skyline towers!)
  for (const side of [-1, 1]) {
    const ex = side * 43;
    for (const ez of [-6.5, -1.8, 4.8, 9.5]) {
      root.add(lib.makeTropicalTree(ex, ez, 1.55, Math.abs(Math.round(ez * 9)) + (side > 0 ? 31 : 7), 56));
    }
    for (let k = -1; k <= 1; k++) {
      const bh = 18 + Math.abs(k) * 5;
      const b = new THREE.Mesh(new THREE.BoxGeometry(6.8, bh, 7.6), lib.matCurtainGlass);
      b.position.set(side * 52, bh * 0.5, 1.45 + k * 9.0);
      root.add(b);
    }
  }

  // Indonesian Concrete Utility Poles & Sagging Catenary Overhead Cables along North Sidewalk!
  const poleXs = [-24, -12, 5.2, 17.5, 29.5];
  for (const px of poleXs) {
    root.add(makeUtilityPole(lib, px, -2.05, 0));
  }
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x15181d });
  for (let i = 0; i < poleXs.length - 1; i++) {
    const x0 = poleXs[i];
    const x1 = poleXs[i + 1];
    for (const wz of [-2.55, -2.05, -1.55]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x0, 7.36, wz),
        new THREE.Vector3((x0 + x1) * 0.5, 6.72, wz),
        new THREE.Vector3(x1, 7.36, wz),
      ]);
      const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.014, 4, false), wireMat);
      root.add(wire);
    }
  }

  return {
    root,
    roadCenterIntact,
    roadPipeTrench,
    roadCableTrench,
    roadMegaPit,
    southWalkGroup,
    southCenterGroup,
    emergencyBridge,
  };
}

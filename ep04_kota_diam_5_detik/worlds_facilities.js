/**
 * worlds_facilities.js — Realistic Step-by-Step ("Build 1-per-1") Public Facilities,
 * 3D Hologram Countdown Timer, Realistic City Bus & Traffic Cars for EP04.
 *
 * Every prop is strictly grounded with real physical geometry (no floating/hollow boxes):
 * 1. CountdownTimer3D: Crisp glowing 5..4..3..2..1..0 LED ring above stopped characters
 * 2. RakaStreetlightFacility: Octagonal concrete foundation -> galvanized pole -> LED lamp + "JL. ANTIGABUT" sign
 * 3. BuSariBusStopFacility: Tactile ceramic platform -> blue steel frame -> polycarbonate roof -> stainless benches + "HALTE BU SARI" + 3D City Bus
 * 4. BimaTrafficLightFacility: Striped curb pedestal -> helmet bracket -> 3-lens Traffic Light box + 3 realistic 3D cars obeying red/green
 * 5. PakWaliMonumentFacility: Inauguration podium -> circular stone fountain basin + chain posts -> 10.5m tiered marble obelisk + "TUGU LUPA TEKS" + fountain water jets + uplights
 */

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createMarblePBR, makeSignTexture } from "./worlds_city.js";

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function easeOutBack(x) {
  const t = clamp01(x);
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutCubic(x) {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 3);
}

// ============================================================================
// 1. HOLOGRAPHIC 3D COUNTDOWN TIMER RING (5 -> 4 -> 3 -> 2 -> 1 -> 0!)
// ============================================================================
export function createCountdownTimer3D() {
  const g = new THREE.Group();
  g.visible = false;

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const spriteMat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(0.74, 0.74, 1);
  g.add(sprite);

  let lastKey = "";

  function update(remainingSec, active) {
    if (!active) {
      g.visible = false;
      return;
    }
    g.visible = true;
    const clamped = Math.max(0, remainingSec);
    const num = Math.ceil(clamped);
    const urgent = clamped <= 1.2;
    const key = `${num}_${Math.floor(clamped * 10)}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.clearRect(0, 0, 256, 256);

    // Dark translucent disc
    ctx.fillStyle = urgent ? "rgba(185, 28, 28, 0.92)" : "rgba(15, 23, 42, 0.88)";
    ctx.beginPath();
    ctx.arc(128, 128, 102, 0, Math.PI * 2);
    ctx.fill();

    // Background track ring
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(128, 128, 88, 0, Math.PI * 2);
    ctx.stroke();

    // Progress arc
    const frac = clamp01(clamped / 5.0);
    ctx.strokeStyle = urgent ? "#fde047" : frac < 0.45 ? "#f97316" : "#38bdf8";
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(128, 128, 88, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    ctx.stroke();

    // Crisp countdown number
    ctx.fillStyle = "#ffffff";
    ctx.font = '800 108px "Poppins", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(clamped <= 0.05 ? "0!" : String(num), 128, 134);

    tex.needsUpdate = true;
  }

  return { group: g, update };
}

// ============================================================================
// 2. RAKA'S STREETLIGHT FACILITY ("JL. ANTIGABUT ->") — BUILD 1-PER-1
// ============================================================================
export function createRakaStreetlightFacility(lib) {
  const g = new THREE.Group();
  g.name = "RakaStreetlightFacility";

  // Stage 1: Octagonal Concrete Foundation + Steel Anchor Bolts locking Raka's shoes
  const baseGroup = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.88, bumpMap: lib.sidewalk.bumpMap, bumpScale: 0.025 });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.34, 8), concreteMat);
  plinth.position.y = 0.17;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  baseGroup.add(plinth);

  const collarPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.04, 8), lib.matIronBlack);
  collarPlate.position.y = 0.35;
  baseGroup.add(collarPlate);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.07, 6), lib.matBrushedSteel);
    bolt.position.set(Math.cos(a) * 0.31, 0.39, Math.sin(a) * 0.31);
    baseGroup.add(bolt);
  }
  baseGroup.visible = false;
  g.add(baseGroup);

  // Stage 2: Galvanized Steel Lamp Pole rising behind Raka's back + waist/shoulder clamps
  const poleGroup = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.82 });
  const mainPole = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.095, 3.85, 16), steelMat);
  mainPole.position.set(0, 1.925, -0.27);
  mainPole.castShadow = true;
  poleGroup.add(mainPole);

  // Neat metal ring braces securing pole cleanly behind torso (zero clipping)
  for (const cy of [0.82, 1.18]) {
    const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 16), lib.matIronBlack);
    clamp.rotation.x = Math.PI / 2;
    clamp.position.set(0, cy, -0.27);
    poleGroup.add(clamp);
  }
  poleGroup.visible = false;
  g.add(poleGroup);

  // Stage 3: Curved Arm + Modern LED Lamp Head + Warm PointLight (pivoted at pole top — ZERO seam gap!)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0, 3.65, -0.27);
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.15, 0),
    new THREE.Vector3(0, 0.53, 0.22),
    new THREE.Vector3(0, 0.59, 0.92),
  ]);
  const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 16, 0.056, 10, false), steelMat);
  arm.castShadow = true;
  lampGroup.add(arm);

  const lampHousing = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.14, 0.72, 3, 0.04), lib.matIronBlack);
  lampHousing.position.set(0, 0.58, 1.13);
  lampHousing.castShadow = true;
  lampGroup.add(lampHousing);

  const lampLensMat = new THREE.MeshStandardMaterial({
    color: 0xfff8dc,
    emissive: 0xffd27d,
    emissiveIntensity: 0.0,
    roughness: 0.15,
  });
  const lampLens = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.56), lampLensMat);
  lampLens.position.set(0, 0.5, 1.13);
  lampGroup.add(lampLens);

  const lampLight = new THREE.PointLight(0xffcf77, 0.0, 14, 1.4);
  lampLight.position.set(0, 0.25, 1.17);
  lampGroup.add(lampLight);
  lampGroup.visible = false;
  g.add(lampGroup);

  // Stage 4: Realistic Green Indonesian Street Sign ("JL. ANTIGABUT ->") held by Raka's right side
  const signGroup = new THREE.Group();
  const signTex = makeSignTexture([
    { text: "JL. ANTIGABUT  →", size: 58, color: "#ffffff" },
  ], { bg: "#15803d", border: "#ffffff", w: 640, h: 180 });
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 });
  const signPlate = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.34, 0.055),
    [lib.matBrushedSteel, lib.matBrushedSteel, lib.matBrushedSteel, lib.matBrushedSteel, signMat, signMat]
  );
  signPlate.position.set(0.84, 1.24, 0.14);
  signPlate.castShadow = true;
  signGroup.add(signPlate);

  const signStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.52, 8), lib.matBrushedSteel);
  signStrut.rotation.z = Math.PI / 2;
  signStrut.position.set(0.35, 1.24, 0.12);
  signGroup.add(signStrut);
  signGroup.visible = false;
  g.add(signGroup);

  function update(pBase, pPole, pLamp, pSign, glowBoost = 1.0) {
    baseGroup.visible = pBase > 0.001;
    if (baseGroup.visible) {
      const s = easeOutCubic(pBase);
      baseGroup.scale.set(1, Math.max(0.01, s), 1);
    }

    poleGroup.visible = pPole > 0.001;
    if (poleGroup.visible) {
      const s = easeOutCubic(pPole);
      poleGroup.scale.set(1, Math.max(0.01, s), 1);
    }

    lampGroup.visible = pLamp > 0.001;
    if (lampGroup.visible) {
      const s = easeOutBack(pLamp);
      lampGroup.scale.setScalar(Math.max(0.01, s));
      const lit = clamp01((pLamp - 0.35) / 0.65);
      lampLensMat.emissiveIntensity = lit * 3.4 * glowBoost;
      lampLight.intensity = lit * 7.5 * glowBoost;
    }

    signGroup.visible = pSign > 0.001;
    if (signGroup.visible) {
      const s = easeOutBack(pSign);
      signGroup.scale.set(Math.max(0.01, s), Math.max(0.01, s), 1);
    }
  }

  return { group: g, update };
}

// ============================================================================
// 3. BU SARI'S BUS STOP FACILITY ("HALTE BU SARI") + REALISTIC 3D CITY BUS
// ============================================================================
export function createBuSariBusStopFacility(lib) {
  const g = new THREE.Group();
  g.name = "BuSariBusStopFacility";

  // Stage 1: Ceramic Platform + Yellow Tactile Guiding Strip
  const floorGroup = new THREE.Group();
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.09, 4.5),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72 })
  );
  deck.position.set(0, 0.045, 0);
  deck.receiveShadow = true;
  deck.castShadow = true;
  floorGroup.add(deck);

  const tactile = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.015, 4.35),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 })
  );
  tactile.position.set(-0.78, 0.098, 0);
  floorGroup.add(tactile);
  floorGroup.visible = false;
  g.add(floorGroup);

  // Stage 2: 4 Blue Steel Columns + Upper Cross Beams
  const frameGroup = new THREE.Group();
  const blueSteel = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.34, metalness: 0.65 });
  for (const [px, pz] of [[0.82, -1.95], [0.82, 1.95], [-0.55, -1.95], [-0.55, 1.95]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.75, 0.11), blueSteel);
    post.position.set(px, 1.46, pz);
    post.castShadow = true;
    frameGroup.add(post);
  }
  const topBeamBack = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 4.05), blueSteel);
  topBeamBack.position.set(0.82, 2.82, 0);
  frameGroup.add(topBeamBack);
  const topBeamFront = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 4.05), blueSteel);
  topBeamFront.position.set(-0.55, 2.82, 0);
  frameGroup.add(topBeamFront);
  frameGroup.visible = false;
  g.add(frameGroup);

  // Stage 3: Curved Polycarbonate Roof + Rear Tempered Glass + Route Map Panel
  const roofGroup = new THREE.Group();
  const roofMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.18,
    metalness: 0.1,
    transparent: true,
    opacity: 0.72,
  });
  const roof = new THREE.Mesh(new RoundedBoxGeometry(2.35, 0.1, 4.55, 3, 0.03), roofMat);
  roof.position.set(0.05, 2.94, 0);
  roof.rotation.z = 0.06;
  roof.castShadow = true;
  roofGroup.add(roof);

  const glassBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 2.35, 3.8),
    new THREE.MeshPhysicalMaterial({ color: 0xcbe9ff, roughness: 0.08, transparent: true, opacity: 0.42 })
  );
  glassBack.position.set(0.82, 1.45, 0);
  roofGroup.add(glassBack);

  const mapTex = makeSignTexture([
    { text: "PETA KORIDOR 01", size: 38, color: "#fde047", y: 0.2 },
    { text: "HALTE RAKA → BU SARI", size: 34, color: "#ffffff", y: 0.52 },
    { text: "→ BIMA → TUGU WALI", size: 34, color: "#86efac", y: 0.8 },
  ], { bg: "#0f172a", border: "#38bdf8", w: 512, h: 320 });
  const mapBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 1.05, 1.55),
    new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.35 })
  );
  mapBoard.position.set(0.76, 1.62, 0);
  roofGroup.add(mapBoard);

  // Overhead warm bus-stop strip light
  const shelterLight = new THREE.PointLight(0xfff1cc, 0, 9, 1.6);
  shelterLight.position.set(0, 2.65, 0);
  roofGroup.add(shelterLight);
  roofGroup.visible = false;
  g.add(roofGroup);

  // Stage 4: Stainless Steel Waiting Benches + Illuminated "HALTE BU SARI" Top Fascia Sign
  const benchGroup = new THREE.Group();
  const metalSeat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.28, metalness: 0.85 });
  for (const bz of [-1.22, 1.22]) {
    const seat = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.07, 1.26, 2, 0.02), metalSeat);
    seat.position.set(0.38, 0.52, bz);
    seat.castShadow = true;
    seat.receiveShadow = true;
    benchGroup.add(seat);
    for (const lz of [-0.46, 0.46]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.06), lib.matIronBlack);
      leg.position.set(0.38, 0.28, bz + lz);
      benchGroup.add(leg);
    }
  }

  const fasciaTex = makeSignTexture([
    { text: "HALTE BU SARI", size: 66, color: "#fde047" },
  ], { bg: "#1e3a8a", border: "#ffffff", w: 680, h: 160 });
  const fasciaMat = new THREE.MeshStandardMaterial({ map: fasciaTex, emissive: 0x1d4ed8, emissiveIntensity: 0.25, roughness: 0.3 });
  const fascia = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.56, 3.2),
    [fasciaMat, fasciaMat, blueSteel, blueSteel, blueSteel, blueSteel]
  );
  fascia.position.set(-0.62, 3.16, 0);
  fascia.castShadow = true;
  benchGroup.add(fascia);
  benchGroup.visible = false;
  g.add(benchGroup);

  function update(pFloor, pFrame, pRoof, pBench, nightGlow = 0.0) {
    floorGroup.visible = pFloor > 0.001;
    if (floorGroup.visible) floorGroup.scale.set(easeOutCubic(pFloor), 1, easeOutCubic(pFloor));

    frameGroup.visible = pFrame > 0.001;
    if (frameGroup.visible) frameGroup.scale.set(1, Math.max(0.01, easeOutCubic(pFrame)), 1);

    roofGroup.visible = pRoof > 0.001;
    if (roofGroup.visible) {
      const s = easeOutBack(pRoof);
      roofGroup.scale.setScalar(Math.max(0.01, s));
      shelterLight.intensity = 2.0 + nightGlow * 5.0;
    }

    benchGroup.visible = pBench > 0.001;
    if (benchGroup.visible) {
      const s = easeOutBack(pBench);
      benchGroup.scale.setScalar(Math.max(0.01, s));
      fasciaMat.emissiveIntensity = 0.22 + nightGlow * 0.7;
    }
  }

  return { group: g, update };
}

export function createCityBus3D(lib) {
  const bus = new THREE.Group();
  bus.name = "CityBus3D";

  const bodyBlue = new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, roughness: 0.24, metalness: 0.25, clearcoat: 0.8 });
  const bodyWhite = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.26, clearcoat: 0.7 });
  const accentOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 });

  // Lower skirt & upper body (grounded via wheels of radius 0.44)
  const lower = new THREE.Mesh(new RoundedBoxGeometry(2.3, 1.02, 7.2, 4, 0.08), bodyBlue);
  lower.position.set(0, 0.94, 0);
  lower.castShadow = true;
  lower.receiveShadow = true;
  bus.add(lower);

  const upper = new THREE.Mesh(new RoundedBoxGeometry(2.26, 1.38, 7.1, 4, 0.1), bodyWhite);
  upper.position.set(0, 2.02, 0);
  upper.castShadow = true;
  bus.add(upper);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.33, 0.16, 7.16), accentOrange);
  stripe.position.set(0, 1.42, 0);
  bus.add(stripe);

  // Dark tinted panoramic windows
  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(2.31, 0.86, 5.85), lib.matGlass);
  sideWin.position.set(0, 2.06, -0.05);
  bus.add(sideWin);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.04, 1.08, 0.12), lib.matGlass);
  windshield.position.set(0, 2.0, -3.54);
  bus.add(windshield);

  // LED destination marquee
  const ledTex = makeSignTexture([{ text: "KORIDOR 01 • ANTIGABUT", size: 40, color: "#fde047" }], {
    bg: "#090d16",
    border: "#1e293b",
    w: 512,
    h: 96,
  });
  const ledBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 0.32), new THREE.MeshBasicMaterial({ map: ledTex }));
  ledBoard.position.set(0, 2.66, -3.57);
  ledBoard.rotation.y = Math.PI;
  bus.add(ledBoard);

  // Roof AC pod
  const acPod = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.32, 2.6, 3, 0.08), bodyWhite);
  acPod.position.set(0, 2.84, 0.2);
  acPod.castShadow = true;
  bus.add(acPod);

  // Headlights & Taillights
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3c4, emissiveIntensity: 2.2 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.5 });
  for (const sx of [-0.78, 0.78]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.08), headMat);
    hl.position.set(sx, 0.76, -3.6);
    bus.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.08), tailMat);
    tl.position.set(sx, 0.85, 3.6);
    bus.add(tl);
  }

  // 4 Rotating Wheels grounded exactly at y=0
  const wheels = [];
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.25, metalness: 0.8 });
  for (const [wx, wz] of [[-1.12, -2.2], [1.12, -2.2], [-1.12, 2.1], [1.12, 2.1]]) {
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, 0.44, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.28, 20), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wGroup.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.3, 12), rimMat);
    rim.rotation.z = Math.PI / 2;
    wGroup.add(rim);
    bus.add(wGroup);
    wheels.push(wGroup);
  }

  return { group: bus, wheels };
}

// ============================================================================
// 4. BIMA OJOL'S TRAFFIC LIGHT FACILITY + 3 REALISTIC 3D CARS
// ============================================================================
export function createBimaTrafficLightFacility(lib) {
  const g = new THREE.Group();
  g.name = "BimaTrafficLightFacility";

  // Stage 1: Black-White Striped Concrete Curb Pedestal locking Bima's boots
  const pedGroup = new THREE.Group();
  const baseBlack = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.32, 0.86, 3, 0.04), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));
  baseBlack.position.y = 0.16;
  baseBlack.castShadow = true;
  baseBlack.receiveShadow = true;
  pedGroup.add(baseBlack);
  const stripeW = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.11, 0.88), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }));
  stripeW.position.y = 0.17;
  pedGroup.add(stripeW);
  pedGroup.visible = false;
  g.add(pedGroup);

  // Stage 2: Curved Steel Bracket Rising cleanly behind Bima's backpack to above helmet
  const brkGroup = new THREE.Group();
  const brkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.28, -0.32),
    new THREE.Vector3(0, 1.35, -0.44),
    new THREE.Vector3(0, 2.08, -0.32),
    new THREE.Vector3(0, 2.18, 0.02),
  ]);
  const brk = new THREE.Mesh(new THREE.TubeGeometry(brkCurve, 18, 0.042, 10, false), lib.matBrushedSteel);
  brk.castShadow = true;
  brkGroup.add(brk);
  brkGroup.visible = false;
  g.add(brkGroup);

  // Stage 3: 3-Lens Traffic Light Housing right on top of Bima's green ojol helmet!
  const boxGroup = new THREE.Group();
  boxGroup.position.set(0, 2.52, 0.02);
  const housing = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.92, 0.34, 3, 0.045), lib.matIronBlack);
  housing.castShadow = true;
  boxGroup.add(housing);

  // Yellow-black border backing board (classic Indonesian traffic signal)
  const backplate = new THREE.Mesh(
    new RoundedBoxGeometry(0.48, 1.02, 0.04, 2, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
  );
  backplate.position.z = -0.15;
  boxGroup.add(backplate);

  const redMat = new THREE.MeshStandardMaterial({ color: 0x450a0a, emissive: 0xef4444, emissiveIntensity: 0.0, roughness: 0.2 });
  const yelMat = new THREE.MeshStandardMaterial({ color: 0x422006, emissive: 0xfacc15, emissiveIntensity: 0.0, roughness: 0.2 });
  const grnMat = new THREE.MeshStandardMaterial({ color: 0x052e16, emissive: 0x22c55e, emissiveIntensity: 0.0, roughness: 0.2 });

  const lenses = [
    [0.27, redMat],
    [0.0, yelMat],
    [-0.27, grnMat],
  ];
  for (const [ly, mat] of lenses) {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 18), mat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, ly, 0.165);
    boxGroup.add(lens);

    // Anti-glare hood visor over each lens
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.125, 0.125, 0.16, 16, 1, true, -Math.PI * 0.5, Math.PI),
      lib.matIronBlack
    );
    visor.rotation.x = Math.PI / 2;
    visor.rotation.z = Math.PI / 2;
    visor.position.set(0, ly + 0.01, 0.23);
    boxGroup.add(visor);
  }

  const sigLight = new THREE.PointLight(0xef4444, 0, 9, 1.5);
  sigLight.position.set(0, 0.2, 0.5);
  boxGroup.add(sigLight);
  boxGroup.visible = false;
  g.add(boxGroup);

  function update(pPed, pBrk, pBox, state = "red") {
    pedGroup.visible = pPed > 0.001;
    if (pedGroup.visible) pedGroup.scale.set(1, Math.max(0.01, easeOutCubic(pPed)), 1);

    brkGroup.visible = pBrk > 0.001;
    if (brkGroup.visible) brkGroup.scale.set(1, Math.max(0.01, easeOutCubic(pBrk)), 1);

    boxGroup.visible = pBox > 0.001;
    if (boxGroup.visible) {
      boxGroup.scale.setScalar(Math.max(0.01, easeOutBack(pBox)));
      redMat.emissiveIntensity = state === "red" ? 4.2 : 0.08;
      yelMat.emissiveIntensity = state === "yellow" ? 3.8 : 0.08;
      grnMat.emissiveIntensity = state === "green" ? 4.2 : 0.08;
      sigLight.color.setHex(state === "green" ? 0x22c55e : state === "yellow" ? 0xfacc15 : 0xef4444);
      sigLight.intensity = 5.0 * clamp01(pBox);
    }
  }

  return { group: g, update };
}

export function createCar3D(lib, paintHex = 0xdc2626) {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: paintHex,
    roughness: 0.2,
    metalness: 0.35,
    clearcoat: 0.9,
  });

  // Lower chassis
  const lower = new THREE.Mesh(new RoundedBoxGeometry(1.86, 0.68, 4.15, 4, 0.12), bodyMat);
  lower.position.set(0, 0.64, 0);
  lower.castShadow = true;
  lower.receiveShadow = true;
  car.add(lower);

  // Cabin greenhouse
  const cabin = new THREE.Mesh(new RoundedBoxGeometry(1.56, 0.62, 2.05, 4, 0.14), bodyMat);
  cabin.position.set(0, 1.2, 0.18);
  cabin.castShadow = true;
  car.add(cabin);

  // Tinted Windows
  const glass = new THREE.Mesh(new RoundedBoxGeometry(1.6, 0.44, 1.76, 3, 0.06), lib.matGlass);
  glass.position.set(0, 1.22, 0.16);
  car.add(glass);

  // Headlights & Brake lights
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff5d6, emissiveIntensity: 2.0 });
  const brakeMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, emissive: 0xef4444, emissiveIntensity: 0.6 });
  for (const sx of [-0.62, 0.62]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), headMat);
    hl.position.set(sx, 0.68, -2.06);
    car.add(hl);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.15, 0.08), brakeMat);
    bl.position.set(sx, 0.72, 2.06);
    car.add(bl);
  }

  // 4 Rotating Wheels grounded at y=0
  const wheels = [];
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.85 });
  for (const [wx, wz] of [[-0.92, -1.25], [0.92, -1.25], [-0.92, 1.25], [0.92, 1.25]]) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.34, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 18), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.24, 10), rimMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(rim);
    car.add(wg);
    wheels.push(wg);
  }

  return { group: car, wheels, brakeMat };
}

// ============================================================================
// 5. PAK WALI'S PODIUM -> 10.5M MARBLE MONUMENT + CIRCULAR FOUNTAIN (BUILD 1-PER-1)
// ============================================================================
export function createPakWaliMonumentFacility(lib) {
  const g = new THREE.Group();
  g.name = "PakWaliMonumentFacility";

  const marbleTex = createMarblePBR();
  const marbleMat = new THREE.MeshPhysicalMaterial({
    map: marbleTex,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.55,
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.26, metalness: 0.86 });
  const maroonMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.52 });

  // Initial Inauguration Stage + Lectern (always grounded at y=0 local = y=0.16 island top)
  const stageGroup = new THREE.Group();
  const stageBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.32, 2.8), maroonMat);
  stageBase.position.y = 0.16;
  stageBase.castShadow = true;
  stageBase.receiveShadow = true;
  stageGroup.add(stageBase);

  const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.06, 2.9), goldMat);
  stageTrim.position.y = 0.33;
  stageGroup.add(stageTrim);

  // Lectern in front of Pak Wali (moves up with Pak Wali!)
  const lectern = new THREE.Group();
  const lecBody = new THREE.Mesh(new RoundedBoxGeometry(0.76, 1.02, 0.52, 3, 0.04), maroonMat);
  lecBody.position.set(0, 0.51, 0.62);
  lecBody.castShadow = true;
  lectern.add(lecBody);
  const lecTop = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.62), lib.matWoodDark);
  lecTop.position.set(0, 1.04, 0.62);
  lecTop.rotation.x = 0.14;
  lectern.add(lecTop);
  const lecSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 18), goldMat);
  lecSeal.rotation.x = Math.PI / 2;
  lecSeal.position.set(0, 0.68, 0.89);
  lectern.add(lecSeal);
  g.add(stageGroup);

  // Stage 1: Circular Marble Fountain Basin + Glowing Caustic Water + Chain Bollards
  const basinGroup = new THREE.Group();
  const basinOuter = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.3, 0.72, 36), marbleMat);
  basinOuter.position.y = 0.36;
  basinOuter.castShadow = true;
  basinOuter.receiveShadow = true;
  basinGroup.add(basinOuter);

  const basinRim = new THREE.Mesh(new THREE.TorusGeometry(4.95, 0.22, 12, 36), marbleMat);
  basinRim.rotation.x = Math.PI / 2;
  basinRim.position.y = 0.72;
  basinGroup.add(basinRim);

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    emissive: 0x0284c7,
    emissiveIntensity: 0.25,
    map: lib.causticTex,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.88,
  });
  const waterDisc = new THREE.Mesh(new THREE.CircleGeometry(4.82, 36), waterMat);
  waterDisc.rotation.x = -Math.PI / 2;
  waterDisc.position.y = 0.68;
  basinGroup.add(waterDisc);

  // 12 Bollard Posts + Golden Chains surrounding fountain
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.92, 10), lib.matIronBlack);
    bollard.position.set(Math.cos(a) * 5.65, 0.46, Math.sin(a) * 5.65);
    bollard.castShadow = true;
    basinGroup.add(bollard);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), goldMat);
    finial.position.set(Math.cos(a) * 5.65, 0.96, Math.sin(a) * 5.65);
    basinGroup.add(finial);
  }
  const chainRing = new THREE.Mesh(new THREE.TorusGeometry(5.65, 0.028, 8, 48), goldMat);
  chainRing.rotation.x = Math.PI / 2;
  chainRing.position.y = 0.74;
  basinGroup.add(chainRing);
  basinGroup.visible = false;
  g.add(basinGroup);

  // Stage 2: Tiered Marble Monument Tower lifting Pak Wali high up (0.34m -> 8.2m pedestal!)
  const towerGroup = new THREE.Group();
  const tier1 = new THREE.Mesh(new RoundedBoxGeometry(3.4, 1.5, 3.4, 3, 0.08), marbleMat);
  tier1.position.y = 0.75;
  tier1.castShadow = true;
  tier1.receiveShadow = true;
  towerGroup.add(tier1);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.48, 6.2, 8), marbleMat);
  shaft.position.y = 4.5;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  towerGroup.add(shaft);

  for (const gy of [1.52, 4.4, 7.62]) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.62 - gy * 0.04, 1.66 - gy * 0.04, 0.18, 8), goldMat);
    ring.position.y = gy;
    towerGroup.add(ring);
  }

  const topCap = new THREE.Mesh(new RoundedBoxGeometry(2.35, 0.44, 2.35, 3, 0.06), marbleMat);
  topCap.position.y = 7.98;
  topCap.castShadow = true;
  towerGroup.add(topCap);

  // Bronze & Gold Monument Plaque ("TUGU LUPA TEKS")
  const plaqueTex = makeSignTexture([
    { text: "MONUMEN NASIONAL", size: 32, color: "#fef08a", y: 0.24 },
    { text: "TUGU LUPA TEKS", size: 62, color: "#ffffff", y: 0.56 },
    { text: "DIAM 6 DETIK DI PODIUM", size: 30, color: "#fde047", y: 0.84 },
  ], { bg: "#3b2307", border: "#eab308", w: 680, h: 280 });
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 1.08, 0.14),
    new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35, metalness: 0.35 })
  );
  plaque.position.set(0, 4.65, 1.32);
  towerGroup.add(plaque);
  towerGroup.visible = false;
  g.add(towerGroup);

  // Pak Wali Mount Platform (moves smoothly with tower growth!)
  const waliPlatform = new THREE.Group();
  waliPlatform.position.y = 0.34;
  waliPlatform.add(lectern);
  g.add(waliPlatform);

  // Stage 3: Sparkling 3D Fountain Water Arcs + Dramatic Uplights
  const fountainGroup = new THREE.Group();
  const jetMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.45,
    roughness: 0.1,
    transparent: true,
    opacity: 0.78,
  });
  const jets = [];
  const JET_COUNT = 12;
  for (let i = 0; i < JET_COUNT; i++) {
    const a = (i / JET_COUNT) * Math.PI * 2;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 4.35, 0.72, Math.sin(a) * 4.35),
      new THREE.Vector3(Math.cos(a) * 3.1, 3.15, Math.sin(a) * 3.1),
      new THREE.Vector3(Math.cos(a) * 1.9, 0.76, Math.sin(a) * 1.9),
    ]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.055, 8, false), jetMat);
    fountainGroup.add(tube);
    jets.push(tube);
  }
  // Animated sparkling splash droplets
  const drops = [];
  const dropGeo = new THREE.SphereGeometry(0.085, 8, 8);
  for (let i = 0; i < 36; i++) {
    const d = new THREE.Mesh(dropGeo, jetMat);
    fountainGroup.add(d);
    drops.push({ mesh: d, angle: (i / 36) * Math.PI * 2, phase: (i * 0.27) % 1 });
  }
  const monLight = new THREE.PointLight(0xffd782, 0, 26, 1.3);
  monLight.position.set(0, 6.2, 3.2);
  fountainGroup.add(monLight);
  fountainGroup.visible = false;
  g.add(fountainGroup);

  function update(pBasin, pTower, pFountain, timeSec, nightBoost = 1.0) {
    basinGroup.visible = pBasin > 0.001;
    if (basinGroup.visible) {
      const s = easeOutCubic(pBasin);
      basinGroup.scale.set(Math.max(0.01, s), Math.max(0.01, s), Math.max(0.01, s));
      lib.causticTex.offset.set(timeSec * 0.06, timeSec * 0.04);
    }

    towerGroup.visible = pTower > 0.001;
    if (towerGroup.visible) {
      const s = easeOutCubic(pTower);
      towerGroup.scale.set(1, Math.max(0.01, s), 1);
      waliPlatform.position.y = 0.34 + s * 7.86;
      stageGroup.visible = pTower < 0.25;
    } else {
      waliPlatform.position.y = 0.34;
      stageGroup.visible = true;
    }

    fountainGroup.visible = pFountain > 0.001;
    if (fountainGroup.visible) {
      const s = easeOutCubic(pFountain);
      fountainGroup.scale.set(1, Math.max(0.01, s), 1);
      drops.forEach((d) => {
        const u = (timeSec * 1.15 + d.phase) % 1;
        const r = 4.35 - u * 2.45;
        const y = 0.72 + Math.sin(u * Math.PI) * 2.75;
        d.mesh.position.set(Math.cos(d.angle) * r, y, Math.sin(d.angle) * r);
      });
      monLight.intensity = s * 16.0 * nightBoost;
    }
  }

  return { group: g, waliPlatform, update };
}

// ============================================================================
// 6. EXTRA BACKGROUND CITIZEN-FACILITIES FOR BEAT 7 ("SEPARUH WARGA JADI FASILITAS")
// ============================================================================
export function createMiniLampFacility(lib, label = "JL. NGEBUT") {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.5, 0.3, 8),
    new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.88 })
  );
  base.position.y = 0.15;
  base.castShadow = true;
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 3.6, 12), lib.matBrushedSteel);
  pole.position.set(0, 1.8, -0.25);
  pole.castShadow = true;
  g.add(pole);

  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xffd27d, emissiveIntensity: 3.0 })
  );
  globe.position.set(0, 3.72, -0.25);
  g.add(globe);

  const signTex = makeSignTexture([{ text: label, size: 52, color: "#ffffff" }], {
    bg: "#15803d",
    border: "#ffffff",
    w: 512,
    h: 150,
  });
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.28, 0.05),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
  );
  sign.position.set(0.68, 1.2, 0.12);
  g.add(sign);
  return g;
}

// ============================================================================
// 7. STORYTELLING PROPS FOR BEAT 1 ("MAKAN, NGOPI, NGOBROL SAMBIL LARI")
// ============================================================================
export function createFoodBowlProp3D() {
  const g = new THREE.Group();
  // Classic Indonesian Ayam Jago white ceramic bowl with red rim
  const bowlMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28 });
  const redRimMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.095, 0.14, 16), bowlMat);
  bowl.castShadow = true;
  g.add(bowl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.162, 0.012, 8, 20), redRimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.068;
  g.add(rim);

  // Golden noodles, broth, 2 meatballs (bakso) & green scallion bits
  const noodle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.14, 0.03, 14),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 })
  );
  noodle.position.y = 0.05;
  g.add(noodle);
  const baksoMat = new THREE.MeshStandardMaterial({ color: 0x8b6b56, roughness: 0.5 });
  for (const [bx, bz] of [[-0.045, 0.02], [0.05, -0.025]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), baksoMat);
    b.position.set(bx, 0.075, bz);
    g.add(b);
  }
  // Wooden chopsticks sticking out
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.65 });
  for (const ox of [-0.015, 0.02]) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.34, 6), woodMat);
    stick.position.set(0.05 + ox, 0.14, 0.02);
    stick.rotation.z = -0.42;
    g.add(stick);
  }
  return g;
}

export function createHotCoffeeProp3D() {
  const g = new THREE.Group();
  const mugMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.26 });
  const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72 });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.068, 0.19, 14), mugMat);
  cup.castShadow = true;
  g.add(cup);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.083, 0.075, 0.085, 14), sleeveMat);
  g.add(sleeve);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.09, 0.032, 14), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 }));
  lid.position.y = 0.105;
  g.add(lid);
  // Crisp white stylized hot coffee steam puffs rising above lid!
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.82 });
  const puffs = [];
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.032 + i * 0.008, 8, 8), steamMat);
    p.position.set((i - 1) * 0.022, 0.17 + i * 0.075, 0);
    g.add(p);
    puffs.push(p);
  }
  g.userData.puffs = puffs;
  return g;
}

export function createChatBubble3D(text = "LARI TERUS!", bg = "#ffffff", textColor = "#0f172a") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(16, 16, 480, 128, 36);
  ctx.fill();
  ctx.stroke();
  // Pointer tail
  ctx.beginPath();
  ctx.moveTo(220, 144);
  ctx.lineTo(256, 184);
  ctx.lineTo(292, 144);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.font = '800 50px "Poppins", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 82);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(1.18, 0.44, 1);
  return sp;
}

// ============================================================================
// 8. BU SARI MARKET SHOPPING BASKET & "MASAK APA YA?" THOUGHT BUBBLE
// ============================================================================
export function createShoppingBagProp3D() {
  const g = new THREE.Group();
  // Woven market basket filled with fresh carrots, green onions & cabbage!
  const basketMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.82 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.24, 0.22, 3, 0.03), basketMat);
  body.castShadow = true;
  g.add(body);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 16, Math.PI), basketMat);
  handle.position.y = 0.12;
  g.add(handle);
  // Green scallions sticking out
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 });
  for (const [gx, rz] of [[-0.06, 0.18], [-0.02, 0.05], [0.02, -0.1]]) {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.26, 8), greenMat);
    stalk.position.set(gx, 0.16, 0.02);
    stalk.rotation.z = rz;
    g.add(stalk);
  }
  // Orange carrots & red tomato poking out of basket
  const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.18, 8), new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }));
  carrot.position.set(0.075, 0.16, -0.02);
  carrot.rotation.z = -0.35;
  g.add(carrot);
  const tomato = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 }));
  tomato.position.set(-0.08, 0.13, -0.03);
  g.add(tomato);
  return g;
}

export function createThoughtBubble3D() {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 360;
  const ctx = c.getContext("2d");
  // Fluffy comic thought cloud
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(24, 20, 592, 236, 64);
  ctx.fill();
  ctx.stroke();
  // Little thought trail bubbles
  for (const [bx, by, br] of [[150, 290, 22], [110, 330, 13]]) {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#0f172a";
  ctx.font = '800 50px "Poppins", sans-serif';
  ctx.fillText("MASAK APA YA??", 320, 96);
  ctx.fillStyle = "#ea580c";
  ctx.font = '800 31px "Poppins", sans-serif';
  ctx.fillText("SAYUR SOP • AYAM • BALADO?", 320, 176);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(1.5, 0.84, 1);
  return sp;
}

// ============================================================================
// 9. REALISTIC 3D OJOL SCOOTER (MOTOR MATIC OJOL) + 3D GPS MAPS POP-UP HOLOGRAM
// ============================================================================
export function createOjolMotor3D(lib) {
  const moto = new THREE.Group();
  moto.name = "OjolMotor3D";

  const greenBody = new THREE.MeshPhysicalMaterial({ color: 0x16a34a, roughness: 0.22, metalness: 0.18, clearcoat: 0.85 });
  const darkBody = new THREE.MeshPhysicalMaterial({ color: 0x18181b, roughness: 0.35, clearcoat: 0.5 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.82 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.9 });

  // Grounded wheels (radius 0.28, front at z=+0.66, rear at z=-0.64 -> faces +Z!)
  const wheels = [];
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.88 });
  for (const wz of [0.68, -0.66]) {
    const wg = new THREE.Group();
    wg.position.set(0, 0.28, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 18), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.155, 10), chromeMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(rim);
    moto.add(wg);
    wheels.push(wg);
  }

  // Footboard deck & rear engine/body fairing
  const footboard = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.12, 0.68, 3, 0.03), darkBody);
  footboard.position.set(0, 0.32, 0.06);
  footboard.castShadow = true;
  moto.add(footboard);

  const rearBody = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.42, 0.95, 4, 0.08), greenBody);
  rearBody.position.set(0, 0.58, -0.42);
  rearBody.castShadow = true;
  moto.add(rearBody);

  // Cushioned scooter seat
  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.14, 0.78, 3, 0.05), seatMat);
  seat.position.set(0, 0.83, -0.34);
  moto.add(seat);

  // Front shield & steering column
  const frontShield = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.64, 0.28, 4, 0.07), greenBody);
  frontShield.position.set(0, 0.68, 0.52);
  frontShield.rotation.x = -0.22;
  frontShield.castShadow = true;
  moto.add(frontShield);

  // Front Headlight LED
  const headLamp = new THREE.Mesh(
    new RoundedBoxGeometry(0.24, 0.14, 0.08, 2, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff5c0, emissiveIntensity: 2.5 })
  );
  headLamp.position.set(0, 0.82, 0.66);
  moto.add(headLamp);

  // Handlebars, Grips, Mirrors & Phone Holder Mount!
  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.76, 10), chromeMat);
  handleBar.rotation.z = Math.PI / 2;
  handleBar.position.set(0, 1.06, 0.44);
  moto.add(handleBar);
  for (const sx of [-0.36, 0.36]) {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 10), darkBody);
    grip.rotation.z = Math.PI / 2;
    grip.position.set(sx, 1.06, 0.44);
    moto.add(grip);
    // Rearview mirror
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.22, 6), chromeMat);
    stem.position.set(sx * 0.68, 1.18, 0.44);
    stem.rotation.z = sx > 0 ? -0.25 : 0.25;
    moto.add(stem);
    const mir = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.08, 0.03, 2, 0.01), darkBody);
    mir.position.set(sx * 0.82, 1.29, 0.44);
    moto.add(mir);
  }
  // Smartphone mounted in handlebar GPS holder!
  const holderPhone = new THREE.Mesh(
    new RoundedBoxGeometry(0.14, 0.24, 0.03, 2, 0.01),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.9 })
  );
  holderPhone.position.set(0, 1.18, 0.42);
  holderPhone.rotation.x = -0.35;
  moto.add(holderPhone);

  // Iconic Green Ojol Delivery Thermal Box ("OJOL KILAT") on Rear Rack!
  const boxTex = makeSignTexture([
    { text: "OJOL KILAT", size: 54, color: "#fde047", y: 0.38 },
    { text: "ANTAR CEPAT", size: 32, color: "#ffffff", y: 0.74 },
  ], { bg: "#15803d", border: "#ffffff", w: 512, h: 320 });
  const boxSideMat = new THREE.MeshStandardMaterial({ map: boxTex, roughness: 0.38 });
  const deliveryBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.48, 0.54),
    [boxSideMat, boxSideMat, greenBody, darkBody, boxSideMat, boxSideMat]
  );
  deliveryBox.position.set(0, 1.14, -0.78);
  deliveryBox.castShadow = true;
  moto.add(deliveryBox);

  // Chrome Exhaust Pipe
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.65, 10), chromeMat);
  exhaust.rotation.x = Math.PI / 2 - 0.14;
  exhaust.position.set(0.28, 0.34, -0.58);
  moto.add(exhaust);

  return { group: moto, wheels };
}

export function createMapsHologram3D() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext("2d");

  // Smartphone / Floating GPS Maps Card frame
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.roundRect(14, 14, 484, 612, 42);
  ctx.fill();
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 10;
  ctx.stroke();

  // Map cream/mint city background
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(30, 86, 452, 444, 22);
  ctx.clip();
  ctx.fillStyle = "#e8f0e4";
  ctx.fillRect(30, 86, 452, 444);

  // City blocks
  ctx.fillStyle = "#d5e0d0";
  for (const [bx, by, bw, bh] of [
    [48, 108, 120, 96], [206, 108, 130, 96], [364, 108, 104, 96],
    [48, 240, 120, 118], [206, 240, 130, 118], [364, 240, 104, 118],
    [48, 396, 120, 112], [206, 396, 262, 112],
  ]) {
    ctx.fillRect(bx, by, bw, bh);
  }
  // White roads grid
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.moveTo(186, 86); ctx.lineTo(186, 530);
  ctx.moveTo(348, 86); ctx.lineTo(348, 530);
  ctx.moveTo(30, 220); ctx.lineTo(482, 220);
  ctx.moveTo(30, 376); ctx.lineTo(482, 376);
  ctx.stroke();

  // Confusing Winding Blue GPS Route Line!
  ctx.strokeStyle = "#2563eb";
  ctx.lineWidth = 16;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(186, 495);
  ctx.lineTo(186, 376);
  ctx.lineTo(348, 376);
  ctx.lineTo(348, 220);
  ctx.lineTo(186, 220);
  ctx.lineTo(186, 152);
  ctx.lineTo(295, 152);
  ctx.stroke();

  // Blue Driver Dot (Bima) at bottom
  ctx.fillStyle = "#2563eb";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(186, 490, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Red Destination Pin ("?")
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.arc(295, 146, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = '800 32px "Poppins", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("?", 295, 148);
  ctx.restore();

  // Header & Footer labels
  ctx.fillStyle = "#fde047";
  ctx.font = '800 34px "Poppins", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("GPS MAPS • TITIK ANTAR?", 256, 60);

  ctx.fillStyle = "#22c55e";
  ctx.beginPath();
  ctx.roundRect(54, 546, 404, 58, 16);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = '800 30px "Poppins", sans-serif';
  ctx.fillText("BELOK KIRI? KANAN? MUTER?", 256, 585);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(1.12, 1.4, 1);
  return sp;
}


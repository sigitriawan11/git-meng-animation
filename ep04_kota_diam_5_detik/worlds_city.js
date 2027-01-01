/**
 * worlds_city.js — Dense 360° Photorealistic Tropical Indonesian City Environment (EP04)
 * Strictly follows README.md Standards:
 * - Zero hollow/empty gaps anywhere in 360° view (full street, intersection, roundabout plaza,
 *   2-3 story ruko facades on both sides, skyline towers behind, SSS tropical trees)
 * - Grounded geometry on y=0 road & y=0.14 sidewalks with PBR asphalt, conblock, plaster, glass & metal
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

export function makeSignTexture(lines, {
  bg = "#0f3d7a",
  border = "#f8fafc",
  titleColor = "#facc15",
  textColor = "#ffffff",
  w = 768,
  h = 420,
} = {}) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = border;
  ctx.lineWidth = Math.max(10, Math.round(w * 0.022));
  ctx.strokeRect(18, 18, w - 36, h - 36);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const count = lines.length;
  lines.forEach((line, idx) => {
    const isTop = idx === 0 && count > 1;
    const fs = line.size || (isTop ? Math.round(h * 0.14) : Math.round(h * 0.17));
    ctx.font = `800 ${fs}px "Poppins", system-ui, sans-serif`;
    ctx.fillStyle = line.color || (isTop ? titleColor : textColor);
    const y = line.y !== undefined ? line.y * h : ((idx + 1) / (count + 1)) * h;
    ctx.fillText(typeof line === "string" ? line : line.text, w * 0.5, y);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createMarblePBR() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#f4f1ea";
  ctx.fillRect(0, 0, 512, 512);

  const rnd = mulberry32(404);
  for (let i = 0; i < 42; i++) {
    ctx.strokeStyle = `rgba(176, 168, 152, ${0.08 + rnd() * 0.18})`;
    ctx.lineWidth = 1 + rnd() * 3.5;
    ctx.beginPath();
    let x = rnd() * 512;
    let y = 0;
    ctx.moveTo(x, y);
    for (let s = 0; s < 10; s++) {
      x += (rnd() - 0.45) * 65;
      y += 56;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(130, 122, 108, 0.25)";
  ctx.lineWidth = 2;
  for (let y = 0; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function buildRukoBlock(lib, {
  width = 8.4,
  height = 8.2,
  depth = 7.6,
  floors = 2,
  plasterTex,
  awningColor = 0xe11d48,
  signTitle = "KOPI LARI",
  signBg = "#1e293b",
  facingX = 1,
}) {
  const g = new THREE.Group();
  const wallMat = lib.plasterMat(plasterTex);

  // Main solid building volume (grounded at y=0)
  const body = new THREE.Mesh(new THREE.BoxGeometry(depth, height, width), wallMat);
  body.position.set(0, height * 0.5, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Concrete plinth base & roof parapet
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(depth + 0.16, 0.55, width + 0.12), lib.matConcreteDark);
  plinth.position.set(0, 0.275, 0);
  plinth.receiveShadow = true;
  g.add(plinth);

  const parapet = new THREE.Mesh(new THREE.BoxGeometry(depth + 0.24, 0.42, width + 0.24), lib.matConcreteDark);
  parapet.position.set(0, height + 0.21, 0);
  parapet.castShadow = true;
  g.add(parapet);

  const faceX = facingX * (depth * 0.5 + 0.03);
  const rotY = facingX > 0 ? Math.PI / 2 : -Math.PI / 2;

  // Ground floor storefront glass + aluminum frame
  const storeW = width * 0.78;
  const storeGlass = new THREE.Mesh(new THREE.PlaneGeometry(storeW, 2.75), lib.matGlass);
  storeGlass.position.set(faceX + facingX * 0.02, 1.85, 0);
  storeGlass.rotation.y = rotY;
  g.add(storeGlass);

  // Warm interior backing glow behind glass
  const interiorMat = new THREE.MeshStandardMaterial({
    color: 0x3b352e,
    emissive: 0xffd296,
    emissiveIntensity: 0.18,
    roughness: 0.9,
  });
  const storeFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.9, storeW + 0.16), lib.matIronBlack);
  storeFrame.position.set(faceX - facingX * 0.04, 1.85, 0);
  g.add(storeFrame);
  const innerBack = new THREE.Mesh(new THREE.PlaneGeometry(storeW - 0.16, 2.6), interiorMat);
  innerBack.position.set(faceX + facingX * 0.005, 1.85, 0);
  innerBack.rotation.y = rotY;
  g.add(innerBack);

  // Awning canopy
  const awningMat = new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.65 });
  const awning = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.14, width * 0.88), awningMat);
  awning.position.set(faceX + facingX * 0.62, 3.42, 0);
  awning.rotation.z = -facingX * 0.24;
  awning.castShadow = true;
  awning.receiveShadow = true;
  g.add(awning);

  // Crisp Shop Signboard
  const signTex = makeSignTexture([{ text: signTitle, size: 68, color: "#ffffff" }], {
    bg: signBg,
    border: "#facc15",
    w: 512,
    h: 150,
  });
  const signBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.92, width * 0.72),
    [
      facingX > 0 ? new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }) : lib.matIronBlack,
      facingX < 0 ? new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }) : lib.matIronBlack,
      lib.matIronBlack,
      lib.matIronBlack,
      lib.matIronBlack,
      lib.matIronBlack,
    ]
  );
  signBox.position.set(faceX + facingX * 0.12, 4.18, 0);
  signBox.castShadow = true;
  g.add(signBox);

  // Upper floor windows + balconies + AC outdoor units
  for (let fl = 1; fl < floors; fl++) {
    const fy = 1.6 + fl * 3.45;
    for (const wz of [-width * 0.24, width * 0.24]) {
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.65, 1.55), lib.matIronBlack);
      winFrame.position.set(faceX, fy, wz);
      g.add(winFrame);
      const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.48), lib.matCurtainGlass);
      winGlass.position.set(faceX + facingX * 0.08, fy, wz);
      winGlass.rotation.y = rotY;
      g.add(winGlass);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 1.72), lib.matConcreteDark);
      sill.position.set(faceX + facingX * 0.12, fy - 0.85, wz);
      g.add(sill);
    }
    // AC Outdoor box
    const ac = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 0.65), new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.5 }));
    ac.position.set(faceX + facingX * 0.16, fy - 0.35, 0);
    ac.castShadow = true;
    g.add(ac);
  }

  return g;
}

export function buildCityWorld(lib) {
  const world = new THREE.Group();
  world.name = "CityWorldEP04";
  const rnd = mulberry32(42027);

  // 1. Continuous solid ground base plane (prevents any horizon gap in 360°)
  const baseGround = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 260),
    new THREE.MeshStandardMaterial({ color: 0x3b4438, roughness: 0.96 })
  );
  baseGround.rotation.x = -Math.PI / 2;
  baseGround.position.y = -0.025;
  baseGround.receiveShadow = true;
  world.add(baseGround);

  // 2. Main North-South Road (x = -4.5..+4.5, z = -76..+64)
  const asphaltMainMat = new THREE.MeshStandardMaterial({
    map: lib.asphalt.map.clone(),
    bumpMap: lib.asphalt.bumpMap,
    bumpScale: 0.032,
    roughnessMap: lib.asphalt.roughnessMap,
    roughness: 0.84,
    metalness: 0.06,
  });
  asphaltMainMat.map.repeat.set(2.5, 28);
  asphaltMainMat.map.needsUpdate = true;

  const mainRoad = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 140), asphaltMainMat);
  mainRoad.rotation.x = -Math.PI / 2;
  mainRoad.position.set(0, 0.0, -6);
  mainRoad.receiveShadow = true;
  world.add(mainRoad);

  // Cross East-West Road at Intersection (z = -22..-14, x = -70..+70)
  const asphaltCrossMat = new THREE.MeshStandardMaterial({
    map: lib.asphalt.map.clone(),
    bumpMap: lib.asphalt.bumpMap,
    bumpScale: 0.03,
    roughness: 0.85,
  });
  asphaltCrossMat.map.repeat.set(24, 2.2);
  asphaltCrossMat.map.needsUpdate = true;

  const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(140, 8.2), asphaltCrossMat);
  crossRoad.rotation.x = -Math.PI / 2;
  crossRoad.position.set(0, 0.004, -18.0);
  crossRoad.receiveShadow = true;
  world.add(crossRoad);

  // Roundabout Ring Road at Alun-Alun (center x=0, z=-48, outer radius 15.5)
  const ringRoad = new THREE.Mesh(
    new THREE.RingGeometry(7.2, 15.5, 48),
    asphaltCrossMat
  );
  ringRoad.rotation.x = -Math.PI / 2;
  ringRoad.position.set(0, 0.006, -48.0);
  ringRoad.receiveShadow = true;
  world.add(ringRoad);

  // 3. Road Markings (Center dashed lines, edge lines, 4 Zebra Crossings at z=-18!)
  const paintMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f0, roughness: 0.58 });
  const yellowPaintMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 });

  // Center dashed line North-South (skipping intersection & roundabout)
  for (let z = 54; z >= -34; z -= 4.2) {
    if (z > -23.5 && z < -12.5) continue;
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 2.1), paintMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(0, 0.014, z);
    world.add(dash);
  }
  // Yellow side edge lines
  for (const sx of [-4.22, 4.22]) {
    for (const [z1, z2] of [[56, -12.8], [-23.2, -35.5]]) {
      const len = Math.abs(z1 - z2);
      const line = new THREE.Mesh(new THREE.PlaneGeometry(0.12, len), yellowPaintMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(sx, 0.014, (z1 + z2) * 0.5);
      world.add(line);
    }
  }
  // Stop line & Zebra Crossing South & North of Intersection (z=-13.2 & z=-22.8)
  for (const zz of [-13.3, -22.7]) {
    for (let x = -3.6; x <= 3.6; x += 0.9) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 2.2), paintMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(x, 0.016, zz);
      world.add(stripe);
    }
  }
  // Stop bar for southbound/northbound cars at z = -11.8
  const stopBar = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 0.28), paintMat);
  stopBar.rotation.x = -Math.PI / 2;
  stopBar.position.set(-2.2, 0.017, -11.75);
  world.add(stopBar);

  // Zebra Crossings East & West of Intersection
  for (const xx of [-5.8, 5.8]) {
    for (let z = -21.2; z <= -14.8; z += 0.9) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.44), paintMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(xx, 0.016, z);
      world.add(stripe);
    }
  }

  // 4. Sidewalks (Conblock PBR, height y=0.14) — split cleanly around intersection & roundabout
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: lib.sidewalk.map,
    bumpMap: lib.sidewalk.bumpMap,
    bumpScale: 0.025,
    roughnessMap: lib.sidewalk.roughnessMap,
    roughness: 0.86,
  });

  const addSidewalkSlab = (x, z, w, d) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), sidewalkMat);
    slab.position.set(x, 0.07, z);
    slab.receiveShadow = true;
    slab.castShadow = true;
    world.add(slab);
  };

  // South stretch (z = -13.9 to +58 -> len 71.9, center z=22.05)
  addSidewalkSlab(-7.2, 22.05, 5.4, 71.9);
  addSidewalkSlab(7.2, 22.05, 5.4, 71.9);
  // Mid stretch between intersection & roundabout (z = -35.5 to -22.1 -> len 13.4, center z=-28.8)
  addSidewalkSlab(-7.2, -28.8, 5.4, 13.4);
  addSidewalkSlab(7.2, -28.8, 5.4, 13.4);
  // Sidewalks along cross street
  addSidewalkSlab(-36, -12.4, 52, 3.0);
  addSidewalkSlab(36, -12.4, 52, 3.0);
  addSidewalkSlab(-36, -23.6, 52, 3.0);
  addSidewalkSlab(36, -23.6, 52, 3.0);

  // Outer plaza pavement framing the roundabout (z=-68..-34, x=-34..+34)
  const plazaOuter = new THREE.Mesh(new THREE.RingGeometry(15.4, 34, 48), sidewalkMat);
  plazaOuter.rotation.x = -Math.PI / 2;
  plazaOuter.position.set(0, 0.08, -48.0);
  plazaOuter.receiveShadow = true;
  world.add(plazaOuter);

  // 5. Alun-Alun Roundabout Central Island (x=0, z=-48, radius 7.4, height y=0.16)
  const islandBase = new THREE.Mesh(
    new THREE.CylinderGeometry(7.4, 7.55, 0.16, 48),
    sidewalkMat
  );
  islandBase.position.set(0, 0.08, -48.0);
  islandBase.receiveShadow = true;
  world.add(islandBase);

  const islandGrass = new THREE.Mesh(
    new THREE.RingGeometry(5.3, 7.05, 48),
    new THREE.MeshStandardMaterial({ color: 0x4d7c3f, roughness: 0.92 })
  );
  islandGrass.rotation.x = -Math.PI / 2;
  islandGrass.position.set(0, 0.165, -48.0);
  islandGrass.receiveShadow = true;
  world.add(islandGrass);

  // Red-white festive curb ring around roundabout
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.17, 0.22),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf8fafc : 0x1e293b, roughness: 0.72 })
    );
    curb.position.set(Math.cos(a) * 7.45, 0.09, -48.0 + Math.sin(a) * 7.45);
    curb.rotation.y = -a + Math.PI / 2;
    world.add(curb);
  }

  // 6. PERDA 01 Official Street Sign with Rotating Red Warning Beacon (x=-5.15, z=19.8)
  const perdaGroup = new THREE.Group();
  perdaGroup.position.set(-5.15, 0.14, 19.8);
  perdaGroup.rotation.y = 0.25;
  for (const px of [-0.62, 0.62]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 2.55, 12), lib.matBrushedSteel);
    pole.position.set(px, 1.275, -0.075);
    pole.castShadow = true;
    perdaGroup.add(pole);
  }
  const perdaTex = makeSignTexture([
    { text: "PERDA KOTA NO. 01", size: 36, color: "#fde047", y: 0.19 },
    { text: "DILARANG DIAM > 5 DETIK!", size: 42, color: "#ffffff", y: 0.49 },
    { text: "SANKSI: DICOR JADI FASILITAS UMUM", size: 26, color: "#fca5a5", y: 0.78 },
  ], { bg: "#0f2c59", border: "#f8fafc", w: 768, h: 420 });
  const perdaBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.88, 1.06, 0.08),
    [
      lib.matIronBlack,
      lib.matIronBlack,
      lib.matIronBlack,
      lib.matIronBlack,
      new THREE.MeshStandardMaterial({ map: perdaTex, roughness: 0.32 }),
      lib.matBrushedSteel,
    ]
  );
  perdaBoard.position.set(0, 2.08, 0);
  perdaBoard.castShadow = true;
  perdaGroup.add(perdaBoard);

  // Warning Red Siren Beacon mounted on top of PERDA sign
  const beaconBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.08, 12), lib.matIronBlack);
  beaconBase.position.set(0, 2.65, 0);
  perdaGroup.add(beaconBase);
  const beaconDomeMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xef4444,
    emissiveIntensity: 3.2,
    roughness: 0.18,
  });
  const beaconDome = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.16, 14), beaconDomeMat);
  beaconDome.position.set(0, 2.77, 0);
  perdaGroup.add(beaconDome);
  world.add(perdaGroup);

  // 6B. Empty Outdoor Warteg Table & Stools on Left Sidewalk (z=12.6) — Nobody dares to sit!
  const wartegSet = new THREE.Group();
  wartegSet.position.set(-8.2, 0.14, 12.6);
  const wTable = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 1.9), lib.matWoodPlank);
  wTable.position.y = 0.74;
  wTable.castShadow = true;
  wTable.receiveShadow = true;
  wartegSet.add(wTable);
  for (const [lx, lz] of [[-0.48, -0.82], [0.48, -0.82], [-0.48, 0.82], [0.48, 0.82]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.74, 0.07), lib.matIronBlack);
    leg.position.set(lx, 0.37, lz);
    wartegSet.add(leg);
  }
  // Empty stools pushed around empty table + condiment jars
  for (const sz of [-0.5, 0.5]) {
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.46, 12), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 }));
    stool.position.set(0.76, 0.23, sz);
    stool.castShadow = true;
    wartegSet.add(stool);
  }
  const emptyTagTex = makeSignTexture([{ text: "KURSI KOSONG (DILARANG DIAM!)", size: 32, color: "#fde047" }], {
    bg: "#7f1d1d",
    border: "#ffffff",
    w: 580,
    h: 110,
  });
  const emptyTag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 1.45), new THREE.MeshStandardMaterial({ map: emptyTagTex, roughness: 0.4 }));
  emptyTag.position.set(0.58, 0.92, 0);
  wartegSet.add(emptyTag);
  world.add(wartegSet);

  // 6C. Realistic 3D Vegetable & Groceries Stall ("LAPAK SAYUR SEGAR") behind Bu Sari (x=8.35, z=-1.5)
  const sayurStall = new THREE.Group();
  sayurStall.position.set(8.45, 0.14, -1.5);

  // Wooden stall counter & shelves
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.88, 3.8), lib.matWoodPlank);
  counter.position.set(0, 0.44, 0);
  counter.castShadow = true;
  counter.receiveShadow = true;
  sayurStall.add(counter);

  const clothSkirt = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.72, 3.84),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 })
  );
  clothSkirt.position.set(0, 0.36, 0);
  sayurStall.add(clothSkirt);

  // 4 Bamboo/Wood roof poles + striped green-orange market canopy
  for (const [px, pz] of [[-0.5, -1.78], [0.5, -1.78], [-0.5, 1.78], [0.5, 1.78]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 2.55, 8), lib.matWoodDark);
    p.position.set(px, 1.275, pz);
    p.castShadow = true;
    sayurStall.add(p);
  }
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.1, 4.1),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.65 })
  );
  canopy.position.set(-0.18, 2.56, 0);
  canopy.rotation.z = 0.14;
  canopy.castShadow = true;
  sayurStall.add(canopy);

  // Crisp Market Signboard ("LAPAK SAYUR & BUMBU MASAK")
  const sayurSignTex = makeSignTexture([
    { text: "LAPAK SAYUR SEGAR", size: 54, color: "#fde047", y: 0.35 },
    { text: "CABAI • WORTEL • AYAM • SOP", size: 32, color: "#ffffff", y: 0.74 },
  ], { bg: "#14532d", border: "#facc15", w: 680, h: 180 });
  const sayurSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.54, 2.9),
    [
      lib.matWoodDark,
      new THREE.MeshStandardMaterial({ map: sayurSignTex, roughness: 0.35 }),
      lib.matWoodDark,
      lib.matWoodDark,
      lib.matWoodDark,
      lib.matWoodDark,
    ]
  );
  sayurSign.position.set(-0.85, 2.34, 0);
  sayurStall.add(sayurSign);

  // 5 Wooden Crates packed with colorful 3D vegetables (tomatoes, carrots, cabbages, chilies, potatoes!)
  const crateSpecs = [
    { z: -1.35, color: 0xef4444, r: 0.085, count: 14 }, // Red tomatoes
    { z: -0.68, color: 0xf97316, r: 0.075, count: 16 }, // Orange carrots
    { z: 0.0,   color: 0x4ade80, r: 0.115, count: 8  }, // Green cabbages
    { z: 0.68,  color: 0xdc2626, r: 0.055, count: 18 }, // Red chilies
    { z: 1.35,  color: 0xfacc15, r: 0.08,  count: 14 }, // Corn / Tofu / Spices
  ];
  crateSpecs.forEach((cs, ci) => {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.56), lib.matWoodDark);
    crate.position.set(-0.14, 0.96, cs.z);
    crate.rotation.z = 0.14;
    crate.castShadow = true;
    sayurStall.add(crate);

    const vegMat = new THREE.MeshStandardMaterial({ color: cs.color, roughness: 0.48 });
    const vegGeo = new THREE.SphereGeometry(cs.r, 8, 8);
    for (let k = 0; k < cs.count; k++) {
      const v = new THREE.Mesh(vegGeo, vegMat);
      const gx = ((k % 3) - 1) * 0.15;
      const gz = (Math.floor(k / 3) % 3 - 1) * 0.14;
      const gy = Math.floor(k / 9) * 0.08;
      v.position.set(-0.14 + gx, 1.07 + gy + (ci % 2) * 0.01, cs.z + gz);
      sayurStall.add(v);
    }
  });
  world.add(sayurStall);

  // 7. Dense 2–3 Story Ruko Buildings lining BOTH sides of the avenue (Zero Empty Gaps!)
  const plasters = [lib.plasterCream, lib.plasterTeal, lib.plasterOchre, lib.plasterWhite, lib.plasterSage];
  const awnings = [0xdc2626, 0x0284c7, 0xd97706, 0x059669, 0x7c3aed, 0xea580c];
  const shopNamesL = ["WARKOP NGEBUT", "ROTI LARI 24J", "APOTEK KILAT", "WARTEG SPRINT", "LAUNDRY EXPRES", "TOKO KUNCI"];
  const shopNamesR = ["KOPI JOGGING", "MINIMARKET +62", "BAKSO KILAT", "FOTOKOPI JET", "BARBER CEPAT", "SALON SARI"];

  // Left side South of intersection (z = 29, 19.5, 10, 0.5, -8.5)
  const zSlotsSouth = [34, 24.6, 15.2, 5.8, -3.6];
  zSlotsSouth.forEach((zz, i) => {
    const bL = buildRukoBlock(lib, {
      width: 9.0,
      height: 7.4 + (i % 2) * 2.8,
      depth: 7.8,
      floors: 2 + (i % 2),
      plasterTex: plasters[i % plasters.length],
      awningColor: awnings[i % awnings.length],
      signTitle: shopNamesL[i % shopNamesL.length],
      signBg: i % 2 === 0 ? "#0f172a" : "#7c2d12",
      facingX: 1,
    });
    bL.position.set(-13.8, 0.14, zz);
    world.add(bL);

    const bR = buildRukoBlock(lib, {
      width: 9.0,
      height: 8.0 + ((i + 1) % 2) * 2.4,
      depth: 7.8,
      floors: 2 + ((i + 1) % 2),
      plasterTex: plasters[(i + 2) % plasters.length],
      awningColor: awnings[(i + 3) % awnings.length],
      signTitle: shopNamesR[i % shopNamesR.length],
      signBg: i % 2 === 0 ? "#064e3b" : "#1e3a8a",
      facingX: -1,
    });
    bR.position.set(13.8, 0.14, zz);
    world.add(bR);
  });

  // Mid stretch buildings (between intersection z=-22 and roundabout z=-35)
  for (const [sx, fX, title, idx] of [
    [-13.8, 1, "BANK CEPAT", 0],
    [13.8, -1, "KAFE ANTIDIAM", 1],
  ]) {
    const bm = buildRukoBlock(lib, {
      width: 9.6,
      height: 10.2,
      depth: 7.8,
      floors: 3,
      plasterTex: plasters[(idx + 1) % plasters.length],
      awningColor: awnings[(idx + 2) % awnings.length],
      signTitle: title,
      facingX: fX,
    });
    bm.position.set(sx, 0.14, -29.2);
    world.add(bm);
  }

  // Cross-street buildings flanking East & West so intersection cameras see zero empty void!
  for (const cx of [-24, -34, 24, 34]) {
    for (const [cz, rot] of [[-9.0, Math.PI], [-27.0, 0]]) {
      const bc = buildRukoBlock(lib, {
        width: 8.8,
        height: 8.5 + (Math.abs(cx) % 3) * 1.4,
        depth: 7.2,
        floors: 2,
        plasterTex: plasters[Math.abs(cx + cz) % plasters.length],
        awningColor: awnings[Math.abs(cx) % awnings.length],
        signTitle: cx < 0 ? "TOKO SERBA CEPAT" : "KEDAI SPRINT",
        facingX: 1,
      });
      bc.position.set(cx, 0.14, cz);
      bc.rotation.y = rot - Math.PI / 2;
      world.add(bc);
    }
  }

  // 8. Grand City Hall ("BALAI KOTA ANTIGABUT") framing the Roundabout North Backdrop (z=-71)
  const cityHall = new THREE.Group();
  cityHall.position.set(0, 0.08, -72.0);
  const hallMain = new THREE.Mesh(new THREE.BoxGeometry(34, 15.5, 11), lib.plasterMat(lib.plasterWhite));
  hallMain.position.y = 7.75;
  hallMain.castShadow = true;
  hallMain.receiveShadow = true;
  cityHall.add(hallMain);
  // Classical columns along front
  for (let x = -12; x <= 12; x += 4) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 11.5, 14), lib.plasterMat(lib.plasterCream));
    col.position.set(x, 5.75, 5.9);
    col.castShadow = true;
    cityHall.add(col);
  }
  const hallRoof = new THREE.Mesh(new THREE.BoxGeometry(35.4, 1.4, 12.6), lib.matConcreteDark);
  hallRoof.position.y = 16.0;
  cityHall.add(hallRoof);
  const hallGlass = new THREE.Mesh(new THREE.PlaneGeometry(28, 10.5), lib.matCurtainGlass);
  hallGlass.position.set(0, 7.6, 5.54);
  cityHall.add(hallGlass);
  const hallSignTex = makeSignTexture([{ text: "BALAI KOTA ANTIGABUT", size: 46, color: "#fde047" }], {
    bg: "#1e293b",
    border: "#f59e0b",
    w: 768,
    h: 140,
  });
  const hallSign = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 1.7, 0.28),
    new THREE.MeshStandardMaterial({ map: hallSignTex, roughness: 0.35 })
  );
  hallSign.position.set(0, 14.1, 5.8);
  cityHall.add(hallSign);
  world.add(cityHall);

  // 9. City Skyline High-Rise Towers surrounding the entire 360° horizon
  const towerPositions = [
    [-26, -64, 12, 28, 12],
    [26, -64, 13, 34, 12],
    [-32, -46, 11, 24, 11],
    [32, -46, 12, 27, 12],
    [-28, 12, 11, 26, 12],
    [28, 8, 12, 30, 12],
    [-27, 36, 12, 22, 11],
    [27, 34, 11, 25, 12],
    [-14, -84, 14, 38, 12],
    [15, -84, 14, 42, 12],
    [0, 56, 18, 22, 12],
    [-20, 54, 13, 28, 12],
    [20, 54, 13, 25, 12],
  ];
  towerPositions.forEach(([tx, tz, tw, th, td], idx) => {
    const tMat = idx % 2 === 0 ? lib.matCurtainGlass : lib.plasterMat(plasters[idx % plasters.length]);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), tMat);
    tower.position.set(tx, th * 0.5, tz);
    tower.receiveShadow = true;
    world.add(tower);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.5, 0.8, td + 0.5), lib.matConcreteDark);
    cap.position.set(tx, th + 0.4, tz);
    world.add(cap);
  });

  // 10. Tropical SSS Trees & Planters along sidewalks (carefully spaced away from hero spots!)
  const treeSpots = [
    [-8.4, 21.5], [8.4, 21.5],
    [-8.4, 10.2], [8.4, 10.2],
    [-8.4, -7.2], [8.4, -7.8],
    [-8.4, -31.5], [8.4, -31.5],
    [-17.5, -42.0], [17.5, -42.0],
    [-17.5, -55.0], [17.5, -55.0],
  ];
  treeSpots.forEach(([tx, tz], i) => {
    const sc = 0.86 + rnd() * 0.16;
    const tree = lib.makeTropicalTree(tx, tz, sc, 120 + i * 37, 46);
    tree.position.y = 0.14;
    world.add(tree);
    // Raised concrete planter curb around base
    const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.28, 12), lib.matConcreteDark);
    planter.position.set(tx, 0.28, tz);
    planter.castShadow = true;
    planter.receiveShadow = true;
    world.add(planter);
  });

  return { world };
}

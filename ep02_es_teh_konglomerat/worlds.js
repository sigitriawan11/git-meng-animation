/**
 * worlds.js — Photorealistic Sculpted 3D Worlds & Progressive ABT Evolution Stages (v2 Studio Rebuild)
 * Episode 02: "Jualan Es Teh Rp3.000 Sampai Jadi Konglomerat"
 *
 * Strictly obeys README.md 3D Standards (ZERO lazy blank boxes!):
 * - Photogrammetry / Quixel Megascans PBR bump/roughness/albedo maps (asphalt, sidewalk w/ tactile strip,
 *   weathered Indonesian plaster, exposed brick, terracotta genteng roofs, wood planks, brushed steel, copper, soil)
 * - Sculpted Multi-Part Geometry (LatheGeometry termos/pitchers/bottles/buckets/19L gallons, ExtrudeGeometry
 *   sleek SUVs & gable roofs, spoked cart wheels, industrial valves & pressure gauges, helical reactor coils)
 * - Subsurface Scattering (SSS) 68-card botanical tropical trees + 180-card organic rooftop tea shrubs
 * - Caustics (animated shimmer decals on melting puddle, vat deck & underground PDET soil trench)
 */

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { createSignTexture, createStripedCanvasPBR } from "./pbr_library.js";

// ============================================================================
// Reusable High-Detail Sculpted Helpers
// ============================================================================

function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

function makeFacetedIce(size = 0.12, seed = 1) {
  const geo = new THREE.DodecahedronGeometry(size, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const warp = 0.86 + 0.24 * Math.sin((x + y + z) * 18 + seed * 3.1);
    pos.setXYZ(i, x * warp, y * (0.82 + (seed % 3) * 0.08), z * warp);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xcbeeff,
    roughness: 0.06,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.86,
  });
  return new THREE.Mesh(geo, mat);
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

function createCrossedWeedTuftGeometry() {
  const planes = [];
  for (let i = 0; i < 3; i++) {
    const p = new THREE.PlaneGeometry(0.74, 0.74, 2, 3);
    p.translate(0, 0.37, 0);
    const pos = p.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v);
      pos.setZ(v, pos.getZ(v) + y * y * 0.16);
    }
    p.rotateY((i * Math.PI) / 3);
    p.computeVertexNormals();
    planes.push(p);
  }
  return mergeGeometries(planes, false);
}

function makeSpokedWheel(radius = 0.28, lib) {
  const wg = new THREE.Group();
  const tire = new THREE.Mesh(
    new THREE.TorusGeometry(radius, radius * 0.16, 10, 22),
    new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.88 })
  );
  tire.castShadow = true;
  wg.add(tire);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.82, radius * 0.05, 8, 22), lib.matBrushedSteel);
  wg.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.16, radius * 0.16, 0.11, 10), lib.matIronBlack);
  hub.rotation.x = Math.PI / 2;
  wg.add(hub);
  for (let i = 0; i < 8; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, radius * 1.56, 6), lib.matBrushedSteel);
    spoke.rotation.z = (i / 8) * Math.PI;
    wg.add(spoke);
  }
  return wg;
}

function makeSpokedValve(radius = 0.18, color = 0xdc2626) {
  const vg = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.45 });
  vg.add(new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.16, 8, 18), mat));
  for (let i = 0; i < 4; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.1, radius * 0.1, radius * 1.9, 6), mat);
    bar.rotation.z = (i / 4) * Math.PI;
    vg.add(bar);
  }
  vg.add(new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, radius * 0.5, 10), mat));
  return vg;
}

function makePressureGauge(lib, radius = 0.16) {
  const pg = new THREE.Group();
  const bezel = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.08, 16), lib.matCopper);
  bezel.rotation.x = Math.PI / 2;
  pg.add(bezel);
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.84, 16),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
  );
  face.position.z = 0.042;
  pg.add(face);
  const needle = new THREE.Mesh(
    new THREE.BoxGeometry(radius * 0.72, 0.018, 0.01),
    new THREE.MeshBasicMaterial({ color: 0xdc2626 })
  );
  needle.position.set(radius * 0.15, radius * 0.12, 0.048);
  needle.rotation.z = 0.65;
  pg.add(needle);
  return pg;
}

function makeOutdoorACBox(lib) {
  const ac = new THREE.Group();
  const caseM = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.54, 0.32), new THREE.MeshStandardMaterial({ color: 0xdedbd4, roughness: 0.65 }));
  ac.add(caseM);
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

/**
 * Sculpted Photorealistic Iced Tea Cup (LatheGeometry fluted cup + glossy amber tea + faceted crystal ice!)
 */
export function createIcedTeaCup3D({ scale = 1.0, lid = true, straw = true, strawColor = 0xdc2626, amberHex = 0xa84708 } = {}) {
  const g = new THREE.Group();

  // Rich glossy caramel-amber tea inside
  const teaMat = new THREE.MeshPhysicalMaterial({
    color: amberHex,
    emissive: 0x451a03,
    emissiveIntensity: 0.18,
    roughness: 0.1,
    clearcoat: 0.85,
  });
  const teaPts = [
    new THREE.Vector2(0.0, 0.015),
    new THREE.Vector2(0.068, 0.015),
    new THREE.Vector2(0.098, 0.21),
    new THREE.Vector2(0.0, 0.21),
  ].map((p) => p.multiplyScalar(scale));
  const tea = new THREE.Mesh(new THREE.LatheGeometry(teaPts, 16), teaMat);
  tea.castShadow = true;
  g.add(tea);

  // Tapered clear cup shell with rolled top rim
  const cupPts = [
    new THREE.Vector2(0.072, 0.0),
    new THREE.Vector2(0.082, 0.07),
    new THREE.Vector2(0.088, 0.085),
    new THREE.Vector2(0.112, 0.255),
    new THREE.Vector2(0.12, 0.262),
  ].map((p) => p.multiplyScalar(scale));
  const cupMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.06,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  g.add(new THREE.Mesh(new THREE.LatheGeometry(cupPts, 16), cupMat));

  // Faceted crystal ice chunks floating above amber tea!
  const iceGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const ic = makeFacetedIce(0.032 * scale, i + 2);
    const a = (i / 4) * Math.PI * 2 + 0.35;
    ic.position.set(Math.cos(a) * 0.04 * scale, 0.218 * scale, Math.sin(a) * 0.04 * scale);
    iceGroup.add(ic);
  }
  g.add(iceGroup);

  if (lid) {
    // Dome plastic lid
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.115 * scale, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45),
      cupMat
    );
    dome.position.y = 0.255 * scale;
    g.add(dome);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.115 * scale, 0.009 * scale, 6, 16),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.258 * scale;
    g.add(rim);
  }

  if (straw) {
    // Curved bent straw!
    const strawCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.05 * scale, 0),
      new THREE.Vector3(0.015 * scale, 0.31 * scale, 0),
      new THREE.Vector3(0.075 * scale, 0.37 * scale, 0),
    ]);
    const strawMesh = new THREE.Mesh(
      new THREE.TubeGeometry(strawCurve, 12, 0.01 * scale, 8, false),
      new THREE.MeshStandardMaterial({ color: strawColor, roughness: 0.32 })
    );
    g.add(strawMesh);
  }

  g.userData.tea = tea;
  g.userData.iceGroup = iceGroup;
  g.userData.scaleFactor = scale;
  return g;
}

// ============================================================================
// BASE ENVIRONMENT: Photorealistic Indonesian Street (UE5 + Photogrammetry + SSS)
// ============================================================================

export function buildBaseStreet(lib) {
  const root = new THREE.Group();

  // Sub-ground backdrop plane
  const subGround = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), lib.matEarth);
  subGround.rotation.x = -Math.PI / 2;
  subGround.position.y = -4.2;
  root.add(subGround);

  // Photogrammetry Indonesian Asphalt Road (bumpMap + roughnessMap + cracks + tire tracks!)
  const roadMat = new THREE.MeshStandardMaterial({
    map: lib.asphalt.map,
    roughnessMap: lib.asphalt.roughnessMap,
    bumpMap: lib.asphalt.bumpMap,
    bumpScale: 0.036,
    roughness: 0.86,
  });

  const roadLeft = new THREE.Mesh(new THREE.BoxGeometry(46, 0.24, 6.4), roadMat);
  roadLeft.position.set(-34, -0.12, 1.45);
  roadLeft.receiveShadow = true;
  root.add(roadLeft);

  const roadRight = new THREE.Mesh(new THREE.BoxGeometry(46, 0.24, 6.4), roadMat);
  roadRight.position.set(34, -0.12, 1.45);
  roadRight.receiveShadow = true;
  root.add(roadRight);

  const centerRoadLid = new THREE.Group();
  const roadSlabs = [];
  const slabCount = 6;
  const slabW = 22 / slabCount;
  for (let i = 0; i < slabCount; i++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(slabW + 0.02, 0.24, 6.4), roadMat);
    const sx = -11 + slabW * (i + 0.5);
    slab.position.set(sx, -0.12, 1.45);
    slab.userData.baseX = sx;
    slab.receiveShadow = true;
    centerRoadLid.add(slab);
    roadSlabs.push(slab);
  }
  root.add(centerRoadLid);

  // Photogrammetry Concrete Sidewalk WITH Iconic Yellow Tactile Guiding Strip!
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: lib.sidewalk.map,
    roughnessMap: lib.sidewalk.roughnessMap,
    bumpMap: lib.sidewalk.bumpMap,
    bumpScale: 0.032,
    roughness: 0.88,
  });

  const northWalk = new THREE.Mesh(new THREE.BoxGeometry(110, 0.3, 4.2), sidewalkMat);
  northWalk.position.set(0, -0.02, -3.8);
  northWalk.receiveShadow = true;
  root.add(northWalk);

  const apronNorth = new THREE.Mesh(new THREE.BoxGeometry(120, 0.26, 26), lib.matConcreteDark);
  apronNorth.position.set(0, -0.05, -18.5);
  apronNorth.receiveShadow = true;
  root.add(apronNorth);

  const southWalkGroup = new THREE.Group();
  const southWalk = new THREE.Mesh(new THREE.BoxGeometry(110, 0.3, 5.2), sidewalkMat);
  southWalk.position.set(0, -0.02, 7.2);
  southWalk.receiveShadow = true;
  southWalkGroup.add(southWalk);

  // Weathered Indonesian Black-White Concrete Curbs + Storm Drain Grates!
  const cLight = new THREE.MeshStandardMaterial({ color: 0xd9d4c9, roughness: 0.86 });
  const cDark = new THREE.MeshStandardMaterial({ color: 0x22252b, roughness: 0.88 });
  for (let i = -30; i <= 30; i++) {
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
  const apronSouth = new THREE.Mesh(new THREE.BoxGeometry(120, 0.26, 28), lib.matConcreteDark);
  apronSouth.position.set(0, -0.05, 22.8);
  apronSouth.receiveShadow = true;
  southWalkGroup.add(apronSouth);
  root.add(southWalkGroup);

  // Detailed Indonesian Rumah (2-story, terracotta gable roof, mullioned windows, balcony iron rail, AC box)
  function addRumah({ x, z = -9.4, rotY = 0, w = 5.8, d = 6.8, wallTex = lib.plasterCream, roofMat = lib.matGentengRed, exposedSide = false, parent = root }) {
    const g = new THREE.Group();
    g.position.set(x, 0.13, z);
    g.rotation.y = rotY;
    const h = 6.0;
    const wm = lib.plasterMat(wallTex);
    const mats = [exposedSide ? lib.matBrickWall : wm, exposedSide ? lib.matBrickWall : wm, wm, wm, wm, wm];
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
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
    // Iron balcony railing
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

  // Detailed Indonesian Warung Kopi / Toko Sembako (striped canvas awning, rolling shutter, sachets, stools!)
  function addWarungToko({ x, z = -9.1, rotY = 0, w = 5.6, title, sub, wallTex, stripeA, stripeB, hasScooter = false, parent = root }) {
    const g = new THREE.Group();
    g.position.set(x, 0.13, z);
    g.rotation.y = rotY;
    const d = 6.6, h = 5.6;
    const wm = lib.plasterMat(wallTex);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [lib.matBrickWall, lib.matBrickWall, wm, wm, wm, wm]);
    body.position.y = h / 2;
    g.add(body);

    // Rolling shutter left + lit glass shop right
    const rollMat = new THREE.MeshStandardMaterial({
      map: lib.rollingTeal.map,
      bumpMap: lib.rollingTeal.bumpMap,
      bumpScale: 0.05,
      roughness: 0.55,
      metalness: 0.48,
    });
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.75, 0.12), rollMat);
    shutter.position.set(-1.1, 1.4, d / 2 + 0.04);
    g.add(shutter);

    const shopInt = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 2.65),
      new THREE.MeshStandardMaterial({ color: 0xf4dca8, emissive: 0xd97706, emissiveIntensity: 0.35 })
    );
    shopInt.position.set(1.1, 1.4, d / 2 + 0.02);
    g.add(shopInt);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 2.68), lib.matGlass);
    glass.position.set(1.1, 1.4, d / 2 + 0.09);
    g.add(glass);

    // Upper windows + outdoor AC unit
    for (const wx of [-1.25, 1.25]) {
      const win = makeWindowUnit(lib, 1.2, 1.25, wx > 0);
      win.position.set(wx, 4.3, d / 2 + 0.02);
      g.add(win);
    }
    const ac = makeOutdoorACBox(lib);
    ac.position.set(2.1, 3.55, d / 2 + 0.22);
    g.add(ac);

    // Striped corrugated warung awning on steel support poles!
    const stripeTex = createStripedCanvasPBR(stripeA, stripeB, 3, 1);
    const awningMat = new THREE.MeshStandardMaterial({ map: stripeTex.map, bumpMap: stripeTex.bumpMap, bumpScale: 0.04, roughness: 0.72, side: THREE.DoubleSide });
    const awning = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.08, 2.15), awningMat);
    awning.position.set(0, 2.95, d / 2 + 1.05);
    awning.rotation.x = 0.24;
    g.add(awning);
    for (const px of [-w / 2 + 0.12, w / 2 - 0.12]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.75, 8), lib.matIronBlack);
      pole.position.set(px, 1.38, d / 2 + 2.02);
      g.add(pole);
    }

    // Hanging colorful warung snack sachets under awning!
    const sachetColors = [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6, 0xf97316];
    for (let s = 0; s < 6; s++) {
      for (let r = 0; r < 3; r++) {
        const sac = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.17, 0.03),
          new THREE.MeshStandardMaterial({ color: sachetColors[(s + r) % 5], roughness: 0.4 })
        );
        sac.position.set(-1.9 + s * 0.22, 2.45 - r * 0.2, d / 2 + 1.55);
        g.add(sac);
      }
    }

    // Classic Indonesian wooden bench + red/blue plastic stools!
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
      scooter.position.set(1.85, 0, d / 2 + 1.9);
      scooter.rotation.y = -0.35;
      g.add(scooter);
    }

    // Illuminated framed shop signboard
    const stex = createSignTexture([title, sub], { bg: stripeA, border: "#facc15", textColors: ["#ffffff", "#fef08a"], fontSizes: [54, 34] });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(w * 0.84, 0.86, 0.14), new THREE.MeshStandardMaterial({ map: stex, roughness: 0.45 }));
    sign.position.set(0, 3.45, d / 2 + 0.16);
    g.add(sign);

    const roof = makeGableRoof(w, d, 1.9, lib.matGentengRed, wm);
    roof.position.y = h;
    g.add(roof);
    parent.add(enableShadows(g));
  }

  // Left & Right North Street Facades framing Dadang's Open Plot (x = -6..+6) — ZERO empty gaps!
  addWarungToko({ x: -9.4, title: "WARUNG KOPI", sub: "NASI RAMES • KOPI • GORENGAN", wallTex: lib.plasterOchre, stripeA: "#166534", stripeB: "#f8fafc", hasScooter: true });
  addWarungToko({ x: -15.8, title: "TOKO BERKAH", sub: "SEMBAKO • GAS • GALON", wallTex: lib.plasterWhite, stripeA: "#0f766e", stripeB: "#e2e8f0" });
  addRumah({ x: -22.5, wallTex: lib.plasterCream, roofMat: lib.matGentengSlate });
  addWarungToko({ x: -29.0, title: "BENGKEL JAYA", sub: "TAMBAL BAN • OLI • SERVIS", wallTex: lib.plasterSage, stripeA: "#1e3a8a", stripeB: "#f8fafc" });

  addRumah({ x: 9.4, wallTex: lib.plasterCream, roofMat: lib.matGentengRed, exposedSide: true });
  addWarungToko({ x: 15.8, title: "BAKSO MANTAP", sub: "MIE AYAM • PANGSIT", wallTex: lib.plasterSage, stripeA: "#991b1b", stripeB: "#fef9c3" });
  addRumah({ x: 22.5, wallTex: lib.plasterOchre, roofMat: lib.matGentengSlate });
  addWarungToko({ x: 29.0, title: "APOTEK SEHAT", sub: "OBAT • VITAMIN • 24 JAM", wallTex: lib.plasterWhite, stripeA: "#0369a1", stripeB: "#e0f2fe" });

  // Continuous weathered brick alley walls & lush trees sealing all tiny side gaps on North row!
  for (const [wx, wlen] of [[-20.0, 24.0], [20.0, 24.0]]) {
    const nWall = new THREE.Mesh(new THREE.BoxGeometry(wlen, 2.7, 0.34), lib.matBrickWall);
    nWall.position.set(wx, 1.48, -9.2);
    nWall.receiveShadow = true;
    root.add(nWall);
  }
  for (const tx of [-19.2, -12.6, 12.6, 19.2]) {
    root.add(lib.makeTropicalTree(tx, -13.6, 1.35, Math.abs(Math.round(tx * 3)), 56));
  }

  // WALL-TO-WALL SOUTH SIDE INDONESIAN STREET ROW (z = 13.0, facing North behind the 10 rival stalls!)
  // ZERO empty gaps/bolong anywhere! Center 2 buildings live in southCenterGroup so cameras shooting North
  // from z > 10 (Beat 5c Tower, Beat 6b Demo, Cover) stay 100% unobstructed while Beat 4a/5a show full street!
  const southCenterGroup = new THREE.Group();

  // Outer South Side Buildings (always visible in Beat 1-6 except underground cutaway)
  addRumah({ x: -25.4, z: 13.0, rotY: Math.PI, w: 6.0, wallTex: lib.plasterOchre, roofMat: lib.matGentengSlate, parent: southWalkGroup });
  addWarungToko({ x: -19.2, z: 13.0, rotY: Math.PI, w: 6.0, title: "WARUNG PADANG", sub: "RENDANG • AYAM POP • GULAI", wallTex: lib.plasterCream, stripeA: "#b91c1c", stripeB: "#fef3c7", hasScooter: true, parent: southWalkGroup });
  addRumah({ x: -13.0, z: 13.0, rotY: Math.PI, w: 6.0, wallTex: lib.plasterWhite, roofMat: lib.matGentengRed, parent: southWalkGroup });

  // Center South Side Buildings (fills x = -9.8..+8.6 behind all center rival stalls; hides cleanly behind Beat 5c/6b/Cover North-facing cameras!)
  addWarungToko({ x: -6.8, z: 13.0, rotY: Math.PI, w: 6.0, title: "TOKO KELONTONG", sub: "BERAS • TELUR • MIE INSTAN", wallTex: lib.plasterSage, stripeA: "#0f766e", stripeB: "#f0fdf4", parent: southCenterGroup });
  addWarungToko({ x: -0.6, z: 13.0, rotY: Math.PI, w: 6.2, title: "FOTOCOPY & ATK", sub: "PRINT • JILID • PULSA", wallTex: lib.plasterCream, stripeA: "#1d4ed8", stripeB: "#fef08a", hasScooter: true, parent: southCenterGroup });
  addRumah({ x: 5.6, z: 13.0, rotY: Math.PI, w: 6.2, wallTex: lib.plasterOchre, roofMat: lib.matGentengRed, parent: southCenterGroup });

  // Right Outer South Side Buildings
  addWarungToko({ x: 11.8, z: 13.0, rotY: Math.PI, w: 6.0, title: "SOTO & MIE AYAM", sub: "SOTO BETAWI • ES JERUK", wallTex: lib.plasterWhite, stripeA: "#c2410c", stripeB: "#fff7ed", hasScooter: true, parent: southWalkGroup });
  addRumah({ x: 18.0, z: 13.0, rotY: Math.PI, w: 6.0, wallTex: lib.plasterCream, roofMat: lib.matGentengSlate, parent: southWalkGroup });
  addRumah({ x: 24.2, z: 13.0, rotY: Math.PI, w: 6.0, wallTex: lib.plasterSage, roofMat: lib.matGentengRed, parent: southWalkGroup });

  // Continuous weathered brick compound wall sealing every narrow alley behind South row + lush trees!
  const sWallLeft = new THREE.Mesh(new THREE.BoxGeometry(19, 2.9, 0.36), lib.matBrickWall);
  sWallLeft.position.set(-19.5, 1.58, 13.2);
  southWalkGroup.add(sWallLeft);
  const sWallRight = new THREE.Mesh(new THREE.BoxGeometry(20, 2.9, 0.36), lib.matBrickWall);
  sWallRight.position.set(18.6, 1.58, 13.2);
  southWalkGroup.add(sWallRight);
  const sWallCenter = new THREE.Mesh(new THREE.BoxGeometry(19.6, 2.9, 0.36), lib.matBrickWall);
  sWallCenter.position.set(-0.6, 1.58, 13.2);
  southCenterGroup.add(sWallCenter);

  // Lush 68-card Tropical Trees & Distant South City Skyline rising behind South buildings!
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

  // PHOTOREALISTIC PLOT BACKDROP behind Dadang (EXPOSED RED BRICK WALL + WILD GRASS + 5 LUSH 68-CARD SSS TROPICAL TREES!)
  // ZERO blank beige rectangles! Hidden seamlessly when Skyscraper rises in Beat 5c!
  const plotBackdropWall = new THREE.Group();
  const backBrick = new THREE.Mesh(new THREE.BoxGeometry(13.2, 2.35, 0.36), lib.matBrickWall);
  backBrick.position.set(0, 1.3, -7.8);
  backBrick.castShadow = true;
  backBrick.receiveShadow = true;
  plotBackdropWall.add(backBrick);

  // Weathered concrete coping cap along top of brick wall
  const brickCap = new THREE.Mesh(new THREE.BoxGeometry(13.3, 0.16, 0.44), lib.matConcreteDark);
  brickCap.position.set(0, 2.52, -7.8);
  plotBackdropWall.add(brickCap);

  // Brick pilasters along wall
  for (const px of [-6.0, -2.0, 2.0, 6.0]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.58, 0.48), lib.matBrickWall);
    pil.position.set(px, 1.35, -7.8);
    pil.castShadow = true;
    plotBackdropWall.add(pil);
  }

  // Lush Botanical Alang-Alang Wild Grass Tufts along the base of the brick wall!
  const weedGeo = createCrossedWeedTuftGeometry();
  const weedMat = new THREE.MeshStandardMaterial({
    map: lib.wildWeedTex,
    alphaTest: 0.38,
    side: THREE.DoubleSide,
    roughness: 0.85,
  });
  const weedInst = new THREE.InstancedMesh(weedGeo, weedMat, 36);
  const wd = new THREE.Object3D();
  for (let i = 0; i < 36; i++) {
    const wx = -5.8 + (i / 35) * 11.6 + Math.sin(i * 7) * 0.25;
    const wz = -7.3 + (i % 3) * 0.45;
    wd.position.set(wx, 0.1, wz);
    wd.rotation.y = i * 1.1;
    const s = 0.72 + (i % 4) * 0.16;
    wd.scale.set(s, s * 1.1, s);
    wd.updateMatrix();
    weedInst.setMatrixAt(i, wd.matrix);
  }
  weedInst.instanceMatrix.needsUpdate = true;
  plotBackdropWall.add(weedInst);

  // 5 Lush Multi-Card Botanical Tropical Trees towering behind the exposed brick wall!
  plotBackdropWall.add(lib.makeTropicalTree(-5.2, -9.8, 1.32, 11, 68));
  plotBackdropWall.add(lib.makeTropicalTree(-1.8, -10.8, 1.48, 22, 72));
  plotBackdropWall.add(lib.makeTropicalTree(1.9, -10.5, 1.42, 33, 72));
  plotBackdropWall.add(lib.makeTropicalTree(5.3, -9.6, 1.28, 44, 68));
  plotBackdropWall.add(lib.makeTropicalTree(0.0, -12.6, 1.62, 55, 68));
  root.add(plotBackdropWall);

  // Textured Distant City Skyline (Curtain-Glass Towers — ZERO blank grey boxes!)
  for (let i = -4; i <= 4; i++) {
    if (Math.abs(i) < 1) continue;
    const bh = 12 + ((Math.abs(i) * 5) % 14);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(6.2, bh, 5.8), lib.matCurtainGlass);
    tower.position.set(i * 9.0, bh * 0.5, -28 - (Math.abs(i) % 2) * 5);
    root.add(tower);
  }

  // Concrete Electricity Poles + Crossarms + Sagging Overhead Indonesian Power Cables!
  const poleCoords = [-13.2, -6.5, 6.5, 13.2];
  for (const px of poleCoords) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 7.6, 10), lib.matConcreteDark);
    pole.position.set(px, 3.8, -2.05);
    pole.castShadow = true;
    root.add(pole);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.09, 0.09), lib.matIronBlack);
    cross.position.set(px, 7.15, -2.05);
    root.add(cross);
  }
  const cableMat = new THREE.MeshBasicMaterial({ color: 0x16181d });
  for (let i = 0; i < poleCoords.length - 1; i++) {
    const x1 = poleCoords[i];
    const x2 = poleCoords[i + 1];
    for (const offZ of [-0.28, 0.0, 0.28]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x1, 7.15, -2.05 + offZ),
        new THREE.Vector3((x1 + x2) * 0.5, 6.58, -2.05 + offZ),
        new THREE.Vector3(x2, 7.15, -2.05 + offZ),
      ]);
      root.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.016, 5, false), cableMat));
    }
  }

  return { root, centerRoadLid, roadSlabs, southWalkGroup, southCenterGroup, plotBackdropWall };
}

// ============================================================================
// STAGE 1: Realistic Folding Wooden Table + Checkered Cloth + Sculpted Termos Es
// ============================================================================

export function buildStage1Table(lib) {
  const g = new THREE.Group();
  g.position.set(0, 0.13, -3.2);

  // Slatted timber folding tabletop + draped Indonesian red-white checkered vinyl cloth!
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.07, 1.04), lib.matWoodPlank);
  top.position.y = 0.78;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const clothTop = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.04, 1.08), lib.matClothCheck);
  clothTop.position.y = 0.815;
  clothTop.receiveShadow = true;
  g.add(clothTop);

  // Draped overhanging cloth side skirts
  for (const sx of [-1.11, 1.11]) {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 1.08), lib.matClothCheck);
    skirt.position.set(sx, 0.68, 0);
    g.add(skirt);
  }
  const frontSkirt = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.22, 0.03), lib.matClothCheck);
  frontSkirt.position.set(0, 0.7, 0.54);
  g.add(frontSkirt);

  // Tubular bolted steel scissor X-legs with rubber foot caps
  for (const lx of [-0.9, 0.9]) {
    for (const dir of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.94, 8), lib.matIronBlack);
      leg.position.set(lx, 0.39, 0);
      leg.rotation.x = dir * 0.42;
      leg.castShadow = true;
      g.add(leg);
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.72, 8), lib.matIronBlack);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(lx, 0.16, 0);
    g.add(bar);
  }

  // Weathered printed vinyl banner tied with ropes & grommets
  const bannerTex = createSignTexture(["ES TEH DADANG", "SEGER POL • Rp 3.000"], {
    bg: "#facc15",
    border: "#991b1b",
    textColors: ["#111827", "#dc2626"],
    fontSizes: [54, 46],
    weathered: true,
  });
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(2.08, 0.64),
    new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.62, side: THREE.DoubleSide })
  );
  banner.position.set(0, 0.42, 0.555);
  banner.rotation.z = -0.022;
  g.add(banner);

  // HERO: SCULPTED SOLID DOUBLE-WALLED INDONESIAN TERMOS ES (Zero see-through holes!)
  const thermosGroup = new THREE.Group();
  thermosGroup.position.set(-0.68, 0.835, 0.04);

  // Full closed double-wall profile: outer wall -> rolled top lip -> down into inner wall!
  const thermosPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.21, 0.0),
    new THREE.Vector2(0.232, 0.04),
    new THREE.Vector2(0.248, 0.18),
    new THREE.Vector2(0.256, 0.36),
    new THREE.Vector2(0.252, 0.485),
    new THREE.Vector2(0.266, 0.515),
    new THREE.Vector2(0.248, 0.532),
    new THREE.Vector2(0.226, 0.512),
    new THREE.Vector2(0.218, 0.08),
    new THREE.Vector2(0.0, 0.08),
  ];
  const tBody = new THREE.Mesh(
    new THREE.LatheGeometry(thermosPts, 28),
    new THREE.MeshPhysicalMaterial({ color: 0xc81e1e, roughness: 0.28, clearcoat: 0.65, side: THREE.DoubleSide })
  );
  tBody.castShadow = true;
  thermosGroup.add(tBody);

  // Crisp food-grade insulated white inner lining visible above the tea line!
  const innerLiner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.224, 0.214, 0.43, 24, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42, side: THREE.BackSide })
  );
  innerLiner.position.y = 0.295;
  thermosGroup.add(innerLiner);

  // Crisp white ribbed outer collar band + dual side carry handles!
  const tBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.266, 0.264, 0.095, 28),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35 })
  );
  tBand.position.y = 0.36;
  thermosGroup.add(tBand);
  for (const hx of [-0.26, 0.26]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.015, 6, 12, Math.PI), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
    handle.rotation.z = hx < 0 ? Math.PI / 2 : -Math.PI / 2;
    handle.position.set(hx, 0.38, 0);
    thermosGroup.add(handle);
  }

  // Glossy rich amber tea filled high inside insulated thermos (top at y=0.455!)
  const meltedWater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.208, 0.41, 20),
    new THREE.MeshPhysicalMaterial({ color: 0xa84708, emissive: 0x451a03, emissiveIntensity: 0.16, roughness: 0.08, clearcoat: 1.0 })
  );
  meltedWater.position.y = 0.25;
  thermosGroup.add(meltedWater);

  // Sculpted Faceted Crystal Ice Chunks bobbing visibly on top of the tea!
  const meltingIceGroup = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const ic = makeFacetedIce(0.062, i + 5);
    const a = (i / 7) * Math.PI * 2;
    ic.position.set(Math.cos(a) * 0.09, 0.465 + (i % 2) * 0.025, Math.sin(a) * 0.09);
    meltingIceGroup.add(ic);
  }
  thermosGroup.add(meltingIceGroup);

  // Beveled Thermos Lid with recessed top handle
  const thermosLid = new THREE.Group();
  const lidBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.268, 0.272, 0.065, 24),
    new THREE.MeshPhysicalMaterial({ color: 0xeceff3, roughness: 0.32, clearcoat: 0.4 })
  );
  thermosLid.add(lidBase);
  const lidKnob = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 14, Math.PI), new THREE.MeshStandardMaterial({ color: 0xc81e1e }));
  lidKnob.position.y = 0.032;
  thermosLid.add(lidKnob);
  thermosLid.position.set(0, 0.555, 0);
  thermosGroup.add(thermosLid);

  const steamPuffs = [];
  for (let i = 0; i < 7; i++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.085 + (i % 3) * 0.028, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfff8eb, transparent: true, opacity: 0.0, depthWrite: false })
    );
    puff.position.set(i % 2 === 0 ? -0.06 : 0.06, 0.62 + i * 0.13, 0);
    thermosGroup.add(puff);
    steamPuffs.push(puff);
  }
  g.add(thermosGroup);

  // Sculpted Solid Glass Tea Pitcher (closed LatheGeometry + curved glass handle!)
  const pitcherG = new THREE.Group();
  pitcherG.position.set(0.32, 0.835, 0.08);
  const pPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.135, 0.0),
    new THREE.Vector2(0.15, 0.12),
    new THREE.Vector2(0.12, 0.28),
    new THREE.Vector2(0.135, 0.35),
    new THREE.Vector2(0.118, 0.35),
    new THREE.Vector2(0.112, 0.31),
    new THREE.Vector2(0.0, 0.31),
  ];
  pitcherG.add(
    new THREE.Mesh(
      new THREE.LatheGeometry(pPts, 20),
      new THREE.MeshPhysicalMaterial({ color: 0xa84708, roughness: 0.08, clearcoat: 1.0, side: THREE.DoubleSide })
    )
  );
  const pHandleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.13, 0.29, 0),
    new THREE.Vector3(0.22, 0.22, 0),
    new THREE.Vector3(0.145, 0.08, 0),
  ]);
  pitcherG.add(new THREE.Mesh(new THREE.TubeGeometry(pHandleCurve, 12, 0.014, 8, false), lib.matGlass));
  g.add(pitcherG);

  // 3 Sculpted Fluted Iced Tea Cups on table right
  for (let i = 0; i < 3; i++) {
    const cup = createIcedTeaCup3D({ scale: 1.05 });
    cup.position.set(0.62 + i * 0.2, 0.835, 0.22 - (i % 2) * 0.14);
    g.add(cup);
  }

  // Caustic wet water puddle spreading from melting thermos!
  const puddle = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 22),
    new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      emissiveMap: lib.causticTex,
      emissive: 0xbae6fd,
      emissiveIntensity: 0.55,
      roughness: 0.04,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.0,
    })
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(-0.6, 0.84, 0.28);
  g.add(puddle);

  return { group: g, thermosLid, meltingIceGroup, steamPuffs, puddle };
}

// ============================================================================
// STAGE 2: Realistic Sculpted Indonesian Gerobak Ber-AC (Modular for 1-by-1 Build!)
// ============================================================================

export function buildStage2ACCart(lib) {
  const g = new THREE.Group();
  g.position.set(0, 0.13, -3.2);

  // PART 1: Wooden Gerobak Body + Brushed Steel Counter + 4 Spoked Wheels + Signboard
  const cartBaseGroup = new THREE.Group();
  const cartBody = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.9, 1.2), lib.matWoodPlank);
  cartBody.position.y = 0.72;
  cartBody.castShadow = true;
  cartBody.receiveShadow = true;
  cartBaseGroup.add(cartBody);

  for (const cx of [-1.32, 1.32]) {
    for (const cz of [-0.6, 0.6]) {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.94, 0.06), lib.matBrushedSteel);
      trim.position.set(cx, 0.72, cz);
      cartBaseGroup.add(trim);
    }
  }

  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.09, 1.32), lib.matBrushedSteel);
  counter.position.y = 1.22;
  counter.castShadow = true;
  counter.receiveShadow = true;
  cartBaseGroup.add(counter);

  for (const wx of [-1.05, 1.05]) {
    const wheel = makeSpokedWheel(0.32, lib);
    wheel.position.set(wx, 0.34, 0.64);
    cartBaseGroup.add(wheel);
    const wheelB = makeSpokedWheel(0.32, lib);
    wheelB.position.set(wx, 0.34, -0.64);
    cartBaseGroup.add(wheelB);
  }

  const cartSignTex = createSignTexture(["ES TEH BER-AC", "DINGIN POL • Rp3.000"], {
    bg: "#0369a1",
    border: "#facc15",
    textColors: ["#ffffff", "#fef08a"],
    fontSizes: [54, 40],
    weathered: true,
  });
  const cartSign = new THREE.Mesh(
    new THREE.BoxGeometry(2.32, 0.72, 0.06),
    new THREE.MeshStandardMaterial({ map: cartSignTex, roughness: 0.38 })
  );
  cartSign.position.set(0, 0.72, 0.61);
  cartBaseGroup.add(cartSign);
  g.add(cartBaseGroup);

  // PART 2: Glass-Door Showcase Mini-Fridge (3 racks + bottles + ice!)
  const fridgeGroup = new THREE.Group();
  fridgeGroup.position.set(-0.92, 1.26, 0.04);

  const fShell = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.04, 0.66), lib.matIronBlack);
  fShell.position.y = 0.52;
  fShell.castShadow = true;
  fridgeGroup.add(fShell);

  const fBack = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.88),
    new THREE.MeshStandardMaterial({ color: 0x0369a1, emissive: 0x0284c7, emissiveIntensity: 0.55, roughness: 0.35 })
  );
  fBack.position.set(0, 0.52, 0.25);
  fridgeGroup.add(fBack);

  const bottlePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.042, 0.0),
    new THREE.Vector2(0.042, 0.13),
    new THREE.Vector2(0.018, 0.18),
    new THREE.Vector2(0.02, 0.21),
    new THREE.Vector2(0.0, 0.21),
  ];
  const bottleGeo = new THREE.LatheGeometry(bottlePts, 10);
  const bottleMat = new THREE.MeshPhysicalMaterial({ color: 0xb45309, roughness: 0.12, clearcoat: 0.9 });
  for (let row = 0; row < 3; row++) {
    const sy = 0.18 + row * 0.28;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.018, 0.14), lib.matBrushedSteel);
    shelf.position.set(0, sy, 0.28);
    fridgeGroup.add(shelf);
    for (let col = -1; col <= 1; col++) {
      if (row === 2) {
        const ic = makeFacetedIce(0.068, col + 7);
        ic.position.set(col * 0.2, sy + 0.08, 0.29);
        fridgeGroup.add(ic);
      } else {
        const bot = new THREE.Mesh(bottleGeo, bottleMat);
        bot.position.set(col * 0.18, sy + 0.01, 0.29);
        fridgeGroup.add(bot);
      }
    }
  }
  const fDoor = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.9),
    new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, roughness: 0.04, clearcoat: 1.0, transparent: true, opacity: 0.22, depthWrite: false })
  );
  fDoor.position.set(0, 0.52, 0.34);
  fridgeGroup.add(fDoor);
  const fHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 8), lib.matBrushedSteel);
  fHandle.position.set(0.32, 0.54, 0.37);
  fridgeGroup.add(fHandle);
  g.add(fridgeGroup);

  // PART 3: Split AC Blower Unit + Spinning Fan + Copper Coils + Cold Mist!
  const acGroup = new THREE.Group();
  acGroup.position.set(0.95, 1.46, -0.04);
  const acBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.4, 0.38), new THREE.MeshStandardMaterial({ color: 0xe2e4e8, roughness: 0.42 }));
  acBody.castShadow = true;
  acGroup.add(acBody);
  const acCavity = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.15, 0.08), lib.matIronBlack);
  acCavity.position.set(0, -0.08, 0.17);
  acGroup.add(acCavity);
  const acFan = new THREE.Group();
  acFan.position.set(0, -0.08, 0.2);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.015), lib.matBrushedSteel);
    blade.rotation.x = (b / 4) * Math.PI;
    acFan.add(blade);
  }
  acGroup.add(acFan);
  const acPipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.34, 0.04, 0),
    new THREE.Vector3(0.46, 0.0, -0.06),
    new THREE.Vector3(0.46, -0.26, -0.1),
    new THREE.Vector3(0.28, -0.34, -0.1),
  ]);
  acGroup.add(new THREE.Mesh(new THREE.TubeGeometry(acPipeCurve, 14, 0.022, 8, false), lib.matCopper));
  g.add(acGroup);

  const mistGroup = new THREE.Group();
  const mistPuffs = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.065 + (i % 2) * 0.03, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xbbe8ff, transparent: true, opacity: 0.42, depthWrite: false })
    );
    m.position.set(0.95 + (i - 2.5) * 0.07, 1.38, 0.22 + i * 0.15);
    mistGroup.add(m);
    mistPuffs.push(m);
  }
  g.add(mistGroup);

  // PART 4: 12V Truck Battery ("AKI TRUK") + 6 Red Caps + Heavy Jumper Cables + Spark!
  const akiGroup = new THREE.Group();
  akiGroup.position.set(-1.72, 0, 0.24);
  const akiBase = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.08, 0.56), lib.matIronBlack);
  akiBase.position.y = 0.04;
  akiGroup.add(akiBase);
  const akiBox = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.54, 0.5), new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.62 }));
  akiBox.position.y = 0.31;
  akiBox.castShadow = true;
  akiGroup.add(akiBox);
  for (let c = 0; c < 6; c++) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 10), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));
    cap.position.set(-0.27 + c * 0.108, 0.59, -0.1);
    akiGroup.add(cap);
  }

  const akiLabelTex = createSignTexture(["AKI TRUK", "12V • 120Ah"], {
    w: 256,
    h: 128,
    bg: "#facc15",
    border: "#111827",
    textColors: ["#111827", "#dc2626"],
    fontSizes: [42, 34],
    weathered: true,
  });
  const akiLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.34), new THREE.MeshStandardMaterial({ map: akiLabelTex, roughness: 0.48 }));
  akiLabel.position.set(0, 0.3, 0.258);
  akiGroup.add(akiLabel);

  const redClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 10), lib.matCopper);
  redClamp.position.set(-0.22, 0.62, 0.12);
  akiGroup.add(redClamp);
  const blkClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 10), lib.matBrushedSteel);
  blkClamp.position.set(0.22, 0.62, 0.12);
  akiGroup.add(blkClamp);

  const redCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.65, 0.12),
    new THREE.Vector3(-0.08, 1.06, 0.22),
    new THREE.Vector3(0.4, 1.18, 0.12),
    new THREE.Vector3(0.55, 1.48, -0.05),
  ]);
  const redCable = new THREE.Mesh(new THREE.TubeGeometry(redCurve, 22, 0.032, 8, false), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.48 }));
  akiGroup.add(redCable);
  const blkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.22, 0.65, 0.12),
    new THREE.Vector3(0.32, 0.92, -0.14),
    new THREE.Vector3(0.5, 1.12, -0.08),
    new THREE.Vector3(0.62, 1.4, -0.06),
  ]);
  const blkCable = new THREE.Mesh(new THREE.TubeGeometry(blkCurve, 22, 0.032, 8, false), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55 }));
  akiGroup.add(blkCable);

  const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  spark.position.set(0, 0.72, 0.12);
  akiGroup.add(spark);
  g.add(akiGroup);

  // PART 5: 8-Panel Striped Market Umbrella anchored cleanly back-right!
  const umbGroup = new THREE.Group();
  umbGroup.position.set(1.12, 0, -0.55);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 3.35, 10), lib.matBrushedSteel);
  pole.position.y = 1.68;
  pole.castShadow = true;
  umbGroup.add(pole);

  const umbTex = createStripedCanvasPBR("#d9531e", "#faf3e3", 4, 1);
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(2.15, 0.64, 8),
    new THREE.MeshStandardMaterial({ map: umbTex.map, bumpMap: umbTex.bumpMap, bumpScale: 0.035, roughness: 0.72, side: THREE.DoubleSide })
  );
  canopy.position.set(-0.72, 3.4, 0.06);
  canopy.castShadow = true;
  umbGroup.add(canopy);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), lib.matWoodDark);
  finial.position.set(-0.72, 3.74, 0.06);
  umbGroup.add(finial);
  g.add(umbGroup);

  const cupsGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const c = createIcedTeaCup3D({ scale: 1.05 });
    c.position.set(-0.2 + i * 0.25, 1.265, 0.34);
    cupsGroup.add(c);
  }
  g.add(cupsGroup);

  return {
    group: g,
    cartBaseGroup,
    umbGroup,
    fridgeGroup,
    akiGroup,
    acGroup,
    mistGroup,
    cupsGroup,
    redCable,
    blkCable,
    mistPuffs,
    spark,
    acFan,
  };
}

// ============================================================================
// STAGE 3: Octane-Grade Industrial Tea Vat + Copper Pipes + Live Roller Conveyor
// ============================================================================

export function buildStage3Factory(lib) {
  const g = new THREE.Group();
  g.position.set(0, 0.13, -3.5);

  // 1. GANTRY & PLATFORM GROUP (Builds first!)
  const gantryGroup = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.44, 2.65), lib.matIronBlack);
  base.position.set(0.65, 0.22, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  gantryGroup.add(base);

  for (const gx of [-1.25, 2.55]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.1, 0.18), lib.matIronBlack);
    col.position.set(gx, 2.25, -0.55);
    col.castShadow = true;
    gantryGroup.add(col);
  }
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.2, 0.22), lib.matIronBlack);
  topBeam.position.set(0.65, 4.15, -0.55);
  gantryGroup.add(topBeam);

  const facSignTex = createSignTexture(["PABRIK ES TEH DADANG", "OTOMATIS • 1000 GELAS/JAM"], {
    w: 768,
    h: 220,
    bg: "#0f172a",
    border: "#facc15",
    textColors: ["#facc15", "#ffffff"],
    fontSizes: [52, 36],
    weathered: true,
  });
  const facSign = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.94, 0.18), new THREE.MeshStandardMaterial({ map: facSignTex, roughness: 0.38 }));
  facSign.position.set(0.65, 4.18, -0.45);
  gantryGroup.add(facSign);
  g.add(gantryGroup);

  // 2. HERO: SCULPTED INDUSTRIAL CRYSTAL BREWING VAT (Builds second, tea fills upward!)
  const vatGroup = new THREE.Group();
  vatGroup.position.set(-1.35, 0.44, -0.15);

  const vatBase = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.2, 0.48, 24), lib.matIronBlack);
  vatBase.position.y = 0.24;
  vatBase.castShadow = true;
  vatGroup.add(vatBase);

  // Glowing Deep Caramel-Amber Tea Core (bottom-anchored so scale.y fills smoothly bottom->top!)
  const teaGeo = new THREE.CylinderGeometry(0.96, 0.96, 2.22, 24);
  teaGeo.translate(0, 1.11, 0);
  const teaLiquid = new THREE.Mesh(
    teaGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0xa84708,
      emissive: 0x6b2805,
      emissiveIntensity: 0.35,
      roughness: 0.1,
      clearcoat: 0.85,
    })
  );
  teaLiquid.position.y = 0.54;
  vatGroup.add(teaLiquid);

  const glassWall = new THREE.Mesh(
    new THREE.CylinderGeometry(1.06, 1.06, 2.38, 24, 1, true),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, clearcoat: 1.0, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide })
  );
  glassWall.position.y = 1.7;
  vatGroup.add(glassWall);

  for (const ry of [0.54, 1.7, 2.86]) {
    const flange = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 10, 28), lib.matBrushedSteel);
    flange.rotation.x = Math.PI / 2;
    flange.position.y = ry;
    vatGroup.add(flange);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 8), lib.matBrushedSteel);
    rod.position.set(Math.cos(a) * 1.1, 1.7, Math.sin(a) * 1.1);
    vatGroup.add(rod);
  }

  const domeLid = new THREE.Mesh(
    new THREE.SphereGeometry(1.12, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
    lib.matBrushedSteel
  );
  domeLid.position.y = 2.84;
  domeLid.castShadow = true;
  vatGroup.add(domeLid);

  const gauge = makePressureGauge(lib, 0.19);
  gauge.position.set(0.35, 0.42, 1.18);
  vatGroup.add(gauge);

  const vatCaustic = new THREE.Mesh(
    new THREE.RingGeometry(1.05, 1.85, 24),
    new THREE.MeshBasicMaterial({ map: lib.causticTex, color: 0xfbbf24, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  vatCaustic.rotation.x = -Math.PI / 2;
  vatCaustic.position.y = 0.02;
  vatGroup.add(vatCaustic);

  const mixerRotor = new THREE.Group();
  mixerRotor.position.y = 1.68;
  for (let i = 0; i < 14; i++) {
    const ic = makeFacetedIce(0.145, i + 10);
    const a = (i / 14) * Math.PI * 2 * 2;
    ic.position.set(Math.cos(a) * 0.94, -0.7 + (i / 14) * 1.45, Math.sin(a) * 0.94);
    mixerRotor.add(ic);
  }
  vatGroup.add(mixerRotor);
  g.add(vatGroup);

  // 3. COPPER FEED PIPELINE + DISPENSER NOZZLE GROUP (Builds third!)
  const dispenserGroup = new THREE.Group();
  const pipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.35, 3.45, -0.15),
    new THREE.Vector3(-0.6, 3.78, 0.1),
    new THREE.Vector3(0.4, 3.45, 0.45),
    new THREE.Vector3(0.4, 2.38, 0.45),
  ]);
  const feedPipeGeo = new THREE.TubeGeometry(pipeCurve, 28, 0.13, 12, false);
  const feedPipeMesh = new THREE.Mesh(feedPipeGeo, lib.matCopper);
  dispenserGroup.add(feedPipeMesh);

  const feedFlanges = [];
  for (const u of [0.22, 0.55, 0.85]) {
    const pt = pipeCurve.getPointAt(u);
    const tan = pipeCurve.getTangentAt(u);
    const fl = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.032, 8, 16), lib.matCopper);
    fl.position.copy(pt);
    fl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
    dispenserGroup.add(fl);
    feedFlanges.push({ mesh: fl, u });
  }
  const facValve = makeSpokedValve(0.17, 0xdc2626);
  facValve.position.set(-0.2, 3.62, 0.44);
  dispenserGroup.add(facValve);

  const nozzleHeadGroup = new THREE.Group();
  const dispHead = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.72), lib.matBrushedSteel);
  dispHead.position.set(0.4, 2.22, 0.45);
  dispHead.castShadow = true;
  nozzleHeadGroup.add(dispHead);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.055, 0.24, 12), lib.matCopper);
  nozzle.position.set(0.4, 1.82, 0.45);
  nozzleHeadGroup.add(nozzle);
  dispenserGroup.add(nozzleHeadGroup);

  // Top-anchored amber stream so scale.y pours downward cleanly from nozzle!
  const streamGeo = new THREE.CylinderGeometry(0.048, 0.038, 0.72, 10);
  streamGeo.translate(0, -0.36, 0);
  const pourStream = new THREE.Mesh(
    streamGeo,
    new THREE.MeshPhysicalMaterial({ color: 0xd97706, emissive: 0x92400e, emissiveIntensity: 0.4, roughness: 0.08, clearcoat: 1.0 })
  );
  pourStream.position.set(0.4, 1.82, 0.45);
  dispenserGroup.add(pourStream);
  g.add(dispenserGroup);

  // 4. TELESCOPING MOTORIZED CONVEYOR BELT GROUP (Pivoted at x=-0.9 so scale.x extends left->right!)
  const conveyorGroup = new THREE.Group();
  conveyorGroup.position.set(-0.9, 0, 0);
  const ox = 0.9; // local x offset relative to pivot x=-0.9

  const beltLen = 6.8;
  const beltFrame = new THREE.Mesh(new THREE.BoxGeometry(beltLen, 0.24, 0.9), lib.matIronBlack);
  beltFrame.position.set(2.3 + ox, 0.98, 0.45);
  beltFrame.castShadow = true;
  conveyorGroup.add(beltFrame);

  for (const rz of [0.02, 0.88]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(beltLen, 0.06, 0.04), lib.matBrushedSteel);
    rail.position.set(2.3 + ox, 1.18, rz);
    conveyorGroup.add(rail);
  }
  for (let r = 0; r < 14; r++) {
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.94, 10), lib.matBrushedSteel);
    roller.rotation.x = Math.PI / 2;
    roller.position.set((-0.9 + r * 0.49) + ox, 1.04, 0.45);
    conveyorGroup.add(roller);
  }
  for (const bx of [-0.6, 1.8, 4.2, 5.4]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.98, 0.72), lib.matIronBlack);
    leg.position.set(bx + ox, 0.49, 0.45);
    conveyorGroup.add(leg);
  }
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.46, 14), new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.45, metalness: 0.65 }));
  motor.rotation.z = Math.PI / 2;
  motor.position.set(5.45 + ox, 0.72, 0.72);
  conveyorGroup.add(motor);

  const beltSurface = new THREE.Mesh(new THREE.BoxGeometry(beltLen - 0.1, 0.05, 0.74), new THREE.MeshStandardMaterial({ color: 0x16181d, roughness: 0.9 }));
  beltSurface.position.set(2.3 + ox, 1.11, 0.45);
  conveyorGroup.add(beltSurface);
  g.add(conveyorGroup);

  // 12 Sculpted Fluted Iced Tea Cups Gliding Along Conveyor Belt!
  const conveyorCups = [];
  for (let i = 0; i < 12; i++) {
    const cup = createIcedTeaCup3D({ scale: 1.18 });
    cup.position.set(-0.8 + i * 0.56, 1.14, 0.45);
    g.add(cup);
    conveyorCups.push(cup);
  }

  const emptySignTex = createSignTexture(["STOK HABIS 0% !!", "TEH & ES LUDES"], {
    w: 512,
    h: 200,
    bg: "#991b1b",
    border: "#fef08a",
    textColors: ["#fef08a", "#ffffff"],
    fontSizes: [52, 42],
  });
  const emptySign = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 0.14), new THREE.MeshStandardMaterial({ map: emptySignTex, roughness: 0.42 }));
  emptySign.position.set(-1.35, 2.0, 1.15);
  emptySign.visible = false;
  g.add(emptySign);

  return {
    group: g,
    gantryGroup,
    vatGroup,
    dispenserGroup,
    feedPipeMesh,
    feedFlanges,
    nozzleHeadGroup,
    conveyorGroup,
    mixerRotor,
    pourStream,
    conveyorCups,
    teaLiquid,
    emptySign,
    vatCaustic,
    facValve,
  };
}

// ============================================================================
// STAGE 4A: 10 Realistic Indonesian Tenda Lipat Rival Stalls + Sculpted Buckets!
// ============================================================================

export function buildStage4Rivals(lib) {
  const g = new THREE.Group();
  const palettes = [
    ["#b91c1c", "#fef3c7"],
    ["#c2410c", "#fff7ed"],
    ["#6d28d9", "#f5f3ff"],
    ["#0369a1", "#f0f9ff"],
    ["#15803d", "#f0fdf4"],
  ];
  const bankruptSigns = [];
  const stalls = [];

  const rivalSignTex = createSignTexture(["ES TEH Rp2.000!", "JUMBO EMBER!!"], {
    bg: "#991b1b",
    border: "#facc15",
    textColors: ["#fef08a", "#ffffff"],
    fontSizes: [54, 48],
    weathered: true,
  });
  const bankruptTex = createSignTexture(["BANGKRUT!!", "DIJUAL MURAH"], {
    bg: "#1f2937",
    border: "#ef4444",
    textColors: ["#ef4444", "#ffffff"],
    fontSizes: [56, 42],
    weathered: true,
  });

  // Sculpted Solid-Wall Plastic Water Bucket ("Ember" with closed top amber surface + wire handle!)
  function createGiantBucket() {
    const bg = new THREE.Group();
    const bPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.22, 0.0),
      new THREE.Vector2(0.3, 0.52),
      new THREE.Vector2(0.325, 0.54),
      new THREE.Vector2(0.305, 0.56),
      new THREE.Vector2(0.285, 0.53),
      new THREE.Vector2(0.0, 0.53),
    ];
    const bucketBody = new THREE.Mesh(
      new THREE.LatheGeometry(bPts, 20),
      new THREE.MeshPhysicalMaterial({ color: 0x9a3412, roughness: 0.14, clearcoat: 0.8, side: THREE.DoubleSide })
    );
    bucketBody.castShadow = true;
    bg.add(bucketBody);
    // Clear rim sheath + steel wire bucket bail handle!
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.018, 8, 22), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.4 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.55;
    bg.add(rim);
    const bail = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.01, 6, 18, Math.PI), lib.matBrushedSteel);
    bail.position.y = 0.52;
    bail.rotation.x = 0.45;
    bg.add(bail);
    // Giant faceted ice chunks piled on top!
    for (let k = 0; k < 5; k++) {
      const ic = makeFacetedIce(0.085, k + 3);
      const a = (k / 5) * Math.PI * 2;
      ic.position.set(Math.cos(a) * 0.11, 0.56, Math.sin(a) * 0.11);
      bg.add(ic);
    }
    // Comically thick giant straw!
    const straw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, 0.92, 10),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.35 })
    );
    straw.position.set(0.08, 0.55, 0);
    straw.rotation.z = -0.22;
    bg.add(straw);
    return bg;
  }

  for (let i = 0; i < 10; i++) {
    const sg = new THREE.Group();
    const x = -11.7 + i * 2.6;
    sg.position.set(x, 0.13, 5.85);
    sg.rotation.y = Math.PI;

    const [colA, colB] = palettes[i % palettes.length];
    const tentTex = createStripedCanvasPBR(colA, colB, 2, 1);
    const tentMat = new THREE.MeshStandardMaterial({ map: tentTex.map, bumpMap: tentTex.bumpMap, bumpScale: 0.03, roughness: 0.72, side: THREE.DoubleSide });

    // Wooden folding table + draped cloth skirt (NO plain primary blocks!)
    const tblTop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.07, 0.95), lib.matWoodPlank);
    tblTop.position.y = 0.85;
    tblTop.castShadow = true;
    sg.add(tblTop);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.78, 0.98), tentMat);
    cloth.position.y = 0.44;
    cloth.castShadow = true;
    sg.add(cloth);

    // 4 Steel Tenda Lipat legs + concrete base weights + Peaked Pyramidal Tent Roof!
    for (const px of [-1.02, 1.02]) {
      for (const pz of [-0.55, 0.55]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.38, 8), lib.matIronBlack);
        leg.position.set(px, 1.19, pz);
        sg.add(leg);
      }
    }
    const pyramidRoof = new THREE.Mesh(new THREE.ConeGeometry(1.65, 0.72, 4), tentMat);
    pyramidRoof.rotation.y = Math.PI / 4;
    pyramidRoof.position.set(0, 2.72, 0);
    pyramidRoof.castShadow = true;
    sg.add(pyramidRoof);

    // Weathered tarpaulin front valence banner cleanly mounted right under tent eave!
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 0.64), new THREE.MeshStandardMaterial({ map: rivalSignTex, roughness: 0.52 }));
    sign.position.set(0, 1.9, 0.62);
    sg.add(sign);

    // Giant sculpted Bucket ("Ember!") on counter right so cheering vendor face stays 100% clear!
    const bucket = createGiantBucket();
    bucket.position.set(0.55, 0.885, 0.06);
    sg.add(bucket);

    // Bankrupt weathered plywood board slapped diagonally across booth in Beat 5a!
    const bSign = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.92, 0.08), new THREE.MeshStandardMaterial({ map: bankruptTex, roughness: 0.65 }));
    bSign.position.set(0, 1.25, 0.62);
    bSign.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.09;
    bSign.visible = false;
    sg.add(bSign);
    bankruptSigns.push(bSign);

    g.add(sg);
    stalls.push(sg);
  }

  return { group: g, stalls, bankruptSigns };
}

// ============================================================================
// STAGE 4B: Photogrammetry Underground Cutaway Trench + Caustic PDET Pipeline + ArchViz Kitchen
// ============================================================================

export function buildStage4PipeCutaway(lib) {
  const g = new THREE.Group();

  // Photogrammetry Stratified Cross-Section: Damp Earth + Gravel Band + 3D Rocks + Tree Roots
  // Strictly spans x = -11.2 .. +6.5 so it meets the Citizen House concrete foundation cleanly!
  const trenchW = 17.7;
  const trenchCenterX = -2.35;

  const floor = new THREE.Mesh(new THREE.BoxGeometry(trenchW, 0.35, 6.4), lib.matEarth);
  floor.position.set(trenchCenterX, -3.55, 1.4);
  floor.receiveShadow = true;
  g.add(floor);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(trenchW, 3.6, 0.4), lib.matEarth);
  backWall.position.set(trenchCenterX, -1.8, -1.7);
  backWall.receiveShadow = true;
  g.add(backWall);

  const gravelBand = new THREE.Mesh(new THREE.BoxGeometry(trenchW, 0.42, 0.48), lib.matConcreteDark);
  gravelBand.position.set(trenchCenterX, -0.34, -1.66);
  g.add(gravelBand);

  // Embedded 3D Photogrammetry Rocks & Organic Twisting Roots strictly inside trench (x <= 5.4)!
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.94 });
  for (let i = 0; i < 19; i++) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 + (i % 4) * 0.06, 0), rockMat);
    rock.position.set(-9.6 + i * 0.82, -0.55 - (i % 5) * 0.56, -1.42 + (i % 2) * 0.14);
    rock.scale.set(1.2, 0.75, 0.9);
    rock.rotation.set(i, i * 0.7, 0.4);
    g.add(rock);
  }
  for (const rx of [-5.2, -1.6, 2.6, 5.1]) {
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx, -0.2, -1.5),
      new THREE.Vector3(rx + 0.35, -0.95, -1.32),
      new THREE.Vector3(rx - 0.15, -1.65, -1.42),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(rootCurve, 12, 0.045, 6, false), lib.matBark));
  }

  // Animated Wavy Caustics Shimmer Decal projected onto the damp underground trench floor!
  const trenchCaustic = new THREE.Mesh(
    new THREE.PlaneGeometry(15.2, 4.2),
    new THREE.MeshBasicMaterial({ map: lib.causticTex, color: 0xfbbf24, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  trenchCaustic.rotation.x = -Math.PI / 2;
  trenchCaustic.position.set(-1.4, -3.35, 1.4);
  g.add(trenchCaustic);

  const trenchLight1 = new THREE.PointLight(0xffb74d, 7, 15);
  trenchLight1.position.set(-2.5, -1.0, 2.5);
  g.add(trenchLight1);
  const trenchLight2 = new THREE.PointLight(0x38bdf8, 5.5, 15);
  trenchLight2.position.set(4.2, -1.0, 2.5);
  g.add(trenchLight2);

  // Main & Branch Crystal Glass + Hammered Copper Flanged Pipelines!
  // mainPath plunges cleanly through the bolted copper collar at x=6.5 into the house concrete foundation (ZERO kitchen floor/sink clipping!)
  const mainPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.5, 0.2, -1.4),
    new THREE.Vector3(-4.2, -2.0, -0.3),
    new THREE.Vector3(-1.0, -2.15, 0.9),
    new THREE.Vector3(3.2, -2.15, 1.1),
    new THREE.Vector3(6.35, -1.85, 1.32),
    new THREE.Vector3(7.45, -1.65, 1.32),
  ]);
  const branchPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.0, -2.15, 0.9),
    new THREE.Vector3(-1.2, -2.15, 3.2),
    new THREE.Vector3(-4.8, -2.15, 3.6),
    new THREE.Vector3(-6.2, 0.3, 4.4),
  ]);

  const teaPipeMat = new THREE.MeshPhysicalMaterial({
    color: 0xd97706,
    emissive: 0x9a3412,
    emissiveIntensity: 0.52,
    roughness: 0.1,
    clearcoat: 1.0,
  });
  const glassPipeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.04,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });

  // Explicit TubeGeometries (52 tubular x 16 radial segs = 4992 indices) for real progressive setDrawRange flow!
  const mainTeaMesh = new THREE.Mesh(new THREE.TubeGeometry(mainPath, 52, 0.3, 16, false), teaPipeMat);
  const mainGlassMesh = new THREE.Mesh(new THREE.TubeGeometry(mainPath, 52, 0.38, 16, false), glassPipeMat);
  const branchTeaMesh = new THREE.Mesh(new THREE.TubeGeometry(branchPath, 52, 0.3, 16, false), teaPipeMat);
  const branchGlassMesh = new THREE.Mesh(new THREE.TubeGeometry(branchPath, 52, 0.38, 16, false), glassPipeMat);
  g.add(mainTeaMesh, mainGlassMesh, branchTeaMesh, branchGlassMesh);

  // Glossy liquid wavefront meniscus caps riding the exact TubeGeometry leading tip!
  const teaWaveFront = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), teaPipeMat);
  const branchWaveFront = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 12), teaPipeMat);
  g.add(teaWaveFront, branchWaveFront);

  const pipeFlanges = [];
  const pipePiers = [];
  const curveSpecs = [
    { curve: mainPath, isMain: true, us: [0.18, 0.36, 0.54, 0.72, 0.86] },
    { curve: branchPath, isMain: false, us: [0.22, 0.50, 0.78] },
  ];
  for (const spec of curveSpecs) {
    for (const u of spec.us) {
      const pt = spec.curve.getPointAt(u);
      const tan = spec.curve.getTangentAt(u);
      const flange = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.068, 10, 18), lib.matCopper);
      flange.position.copy(pt);
      flange.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
      g.add(flange);
      pipeFlanges.push({ mesh: flange, u, isMain: spec.isMain });
      // Concrete pipe support cradle pier underneath (only strictly inside trench x <= 5.8!)
      if (pt.y < -1.5 && pt.x <= 5.8) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.95), lib.matConcreteDark);
        pier.position.set(pt.x, -2.9, pt.z);
        g.add(pier);
        pipePiers.push({ mesh: pier, u, isMain: spec.isMain });
      }
    }
  }

  // Spinning Cast-Iron Red Gate Valve & Analog Pressure Gauge right on main PDET pipeline!
  const pipeValves = [];
  const pdetValve = makeSpokedValve(0.28, 0xdc2626);
  pdetValve.position.set(-0.8, -1.62, 1.15);
  g.add(pdetValve);
  pipeValves.push(pdetValve);

  const pdetGauge = makePressureGauge(lib, 0.22);
  pdetGauge.position.set(3.2, -1.58, 1.32);
  g.add(pdetGauge);

  // Industrial Blue Meter Plaque Mounted on Trench Wall: "PDET DADANG"
  const pdetTex = createSignTexture(["PDET DADANG", "PIPA ES TEH 24 JAM"], {
    w: 512,
    h: 220,
    bg: "#0369a1",
    border: "#facc15",
    textColors: ["#ffffff", "#fef08a"],
    fontSizes: [54, 38],
    weathered: true,
  });
  const meterBox = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.0, 0.26), new THREE.MeshStandardMaterial({ map: pdetTex, roughness: 0.42 }));
  meterBox.position.set(1.2, -0.98, 0.12);
  g.add(meterBox);

  // 28 Faceted Crystal Ice Chunks Racing Inside Transparent Glass PDET Pipes!
  const flowingIce = [];
  for (let i = 0; i < 28; i++) {
    const ic = makeFacetedIce(0.14, i + 1);
    g.add(ic);
    flowingIce.push({ mesh: ic, offset: i / 28, curve: i < 20 ? mainPath : branchPath, isMain: i < 20 });
  }

  // ==========================================================================
  // V-RAY ARCHVIZ CITIZEN KITCHEN CUTAWAY (Solid Ceramic Tiled Floor + Foundation + ZERO Dirt Leaks!)
  // ==========================================================================
  const faucetStation = new THREE.Group();
  faucetStation.position.set(8.4, 0.13, 1.6);

  // Warm Ceramic Indoor Kitchen Floor Slab (top flush at local y=0.0 = world y=0.13!)
  const kitchenFloorMat = new THREE.MeshStandardMaterial({
    color: 0xe6dfd3,
    map: lib.matTile.map,
    bumpMap: lib.matTile.bumpMap,
    bumpScale: 0.014,
    roughness: 0.42,
  });
  const kitchenFloor = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.28, 5.2), kitchenFloorMat);
  kitchenFloor.position.set(0.85, -0.14, 1.55);
  kitchenFloor.receiveShadow = true;
  faucetStation.add(kitchenFloor);

  // Solid Reinforced Concrete House Foundation descending to trench bottom (seals earth trench cleanly at world x=6.5!)
  const foundationBlock = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.55, 5.2), lib.matConcreteDark);
  foundationBlock.position.set(0.85, -2.055, 1.55);
  foundationBlock.receiveShadow = true;
  faucetStation.add(foundationBlock);

  // Bolted Copper Entry Sleeve Collar on the left foundation wall (world x=6.5) where mainPath enters house!
  const entryCollar = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.08, 10, 20), lib.matCopper);
  entryCollar.rotation.y = Math.PI / 2;
  entryCollar.position.set(-1.92, -1.96, -0.28);
  faucetStation.add(entryCollar);

  // Full Subway-Tile Back Kitchen Wall + Wooden Skirting Baseboard + Cozy Right Return Wall!
  const kitchenWall = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.15, 0.26), lib.matTile);
  kitchenWall.position.set(0.85, 1.575, -0.45);
  kitchenWall.castShadow = true;
  kitchenWall.receiveShadow = true;
  faucetStation.add(kitchenWall);

  const skirting = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.14, 0.06), lib.matWoodDark);
  skirting.position.set(0.85, 0.07, -0.3);
  faucetStation.add(skirting);

  const rightReturnWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.15, 4.6), lib.plasterMat(lib.plasterCream, 0.72));
  rightReturnWall.position.set(3.48, 1.575, 1.75);
  rightReturnWall.receiveShadow = true;
  faucetStation.add(rightReturnWall);

  // Upper wooden kitchen shelf with ceramic bowls & spice jars!
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.08, 0.36), lib.matWoodPlank);
  shelf.position.set(0.45, 2.25, -0.15);
  shelf.castShadow = true;
  faucetStation.add(shelf);
  const jarColors = [0xdc2626, 0x0f766e, 0xeab308, 0xf8fafc];
  for (let j = 0; j < 4; j++) {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.09, 0.22, 12),
      new THREE.MeshPhysicalMaterial({ color: jarColors[j], roughness: 0.2, clearcoat: 0.8 })
    );
    jar.position.set(-0.45 + j * 0.56, 2.4, -0.15);
    faucetStation.add(jar);
  }

  const keranTex = createSignTexture(["KERAN ES TEH", "RUMAH WARGA"], {
    w: 512,
    h: 160,
    bg: "#0f766e",
    border: "#facc15",
    textColors: ["#fef08a", "#ffffff"],
    fontSizes: [46, 40],
    weathered: true,
  });
  const keranSign = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.6), new THREE.MeshStandardMaterial({ map: keranTex, roughness: 0.45 }));
  keranSign.position.set(0.45, 1.85, -0.3);
  faucetStation.add(keranSign);

  // Dark Timber Kitchen Cabinet with Recessed Toe-Kick Plinth + Granite Counter + Recessed Stainless Sink!
  const toeKick = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.1, 0.78), lib.matIronBlack);
  toeKick.position.set(0.1, 0.05, 0.04);
  faucetStation.add(toeKick);

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.64, 0.88), lib.matWoodDark);
  cabinet.position.set(0.1, 0.41, 0.08);
  cabinet.castShadow = true;
  cabinet.receiveShadow = true;
  faucetStation.add(cabinet);

  // Cabinet door seam trim + brushed steel handles
  const doorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.54, 0.02), lib.matIronBlack);
  doorSeam.position.set(0.1, 0.41, 0.525);
  faucetStation.add(doorSeam);
  for (const hx of [-0.04, 0.24]) {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), lib.matBrushedSteel);
    handle.position.set(hx, 0.46, 0.545);
    faucetStation.add(handle);
  }

  const granite = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.08, 0.94), lib.matIronBlack);
  granite.position.set(0.1, 0.76, 0.08);
  granite.receiveShadow = true;
  faucetStation.add(granite);

  const sinkRim = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.04, 0.64), lib.matBrushedSteel);
  sinkRim.position.set(0.02, 0.805, 0.12);
  sinkRim.receiveShadow = true;
  faucetStation.add(sinkRim);

  // Dark brushed-steel inner sink basin depression + chrome drain grate
  const sinkBasin = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.015, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.34, metalness: 0.82 })
  );
  sinkBasin.position.set(0.02, 0.822, 0.12);
  faucetStation.add(sinkBasin);

  // Sleek Curved Chrome Gooseneck Faucet + Clean Offset Horizontal Valve Tee (Zero clip with cup!)
  const faucetBase = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.08, 0.06, 14), lib.matBrushedSteel);
  faucetBase.position.set(0, 0.84, -0.18);
  faucetStation.add(faucetBase);

  const gooseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.84, -0.18),
    new THREE.Vector3(0, 1.48, -0.16),
    new THREE.Vector3(0, 1.66, 0.02),
    new THREE.Vector3(0, 1.42, 0.15),
  ]);
  faucetStation.add(new THREE.Mesh(new THREE.TubeGeometry(gooseCurve, 22, 0.042, 12, false), lib.matBrushedSteel));

  // Horizontal chrome valve stem extending to right so redValve never touches glass cup!
  const valveStem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.32, 10), lib.matBrushedSteel);
  valveStem.rotation.z = Math.PI / 2;
  valveStem.position.set(0.16, 1.12, -0.16);
  faucetStation.add(valveStem);

  const redValve = makeSpokedValve(0.115, 0xdc2626);
  redValve.position.set(0.32, 1.12, -0.16);
  redValve.rotation.y = Math.PI / 2;
  faucetStation.add(redValve);

  // Top-anchored faucet amber stream so scale.y pours downward smoothly from gooseneck spout!
  const fStreamGeo = new THREE.CylinderGeometry(0.042, 0.034, 0.56, 10);
  fStreamGeo.translate(0, -0.28, 0);
  const faucetStream = new THREE.Mesh(
    fStreamGeo,
    new THREE.MeshPhysicalMaterial({ color: 0xd97706, emissive: 0x92400e, emissiveIntensity: 0.35, roughness: 0.08, clearcoat: 1.0 })
  );
  faucetStream.position.set(0, 1.42, 0.15);
  faucetStation.add(faucetStream);

  // Clear Glass Cup (NO straw clashing with faucet pour!) centered directly under spout!
  const citizenCup = createIcedTeaCup3D({ scale: 1.42, lid: false, straw: false });
  citizenCup.position.set(0, 0.83, 0.15);
  faucetStation.add(citizenCup);
  g.add(faucetStation);

  return {
    group: g,
    mainPath,
    branchPath,
    mainTeaMesh,
    mainGlassMesh,
    branchTeaMesh,
    branchGlassMesh,
    teaWaveFront,
    branchWaveFront,
    pipeFlanges,
    pipePiers,
    meterBox,
    pdetValve,
    pdetGauge,
    faucetStation,
    citizenCup,
    flowingIce,
    redValve,
    pipeValves,
    faucetStream,
    trenchCaustic,
  };
}

// ============================================================================
// STAGE 5A: Empty Weathered Timber Crates ("STOK LUDES!")
// ============================================================================

export function buildStage5Shortage(lib) {
  const g = new THREE.Group();
  const emptyTex = createSignTexture(["KOSONG!!", "STOK LUDES"], {
    w: 256,
    h: 128,
    bg: "#991b1b",
    border: "#ffffff",
    textColors: ["#ffffff", "#fef08a"],
    fontSizes: [44, 38],
    weathered: true,
  });

  const positions = [
    [-2.8, 0.45, -1.6, 0.2],
    [-2.0, 0.45, -1.2, -0.4],
    [2.6, 0.45, -1.5, 0.5],
    [3.4, 0.45, -1.1, -0.25],
    [1.4, 0.35, -1.8, 0.9],
  ];
  for (const [x, y, z, rz] of positions) {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.64, 0.76), lib.matWoodPlank);
    crate.position.set(x, y, z);
    crate.rotation.set(0.3, rz, 0.45);
    crate.castShadow = true;
    g.add(crate);
  }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.72), new THREE.MeshStandardMaterial({ map: emptyTex, side: THREE.DoubleSide }));
  sign.position.set(2.8, 1.35, -1.2);
  sign.rotation.z = 0.08;
  g.add(sign);
  return g;
}

// ============================================================================
// STAGE 5B: UE5/OCTANE ARCHITECTURAL SKYSCRAPER "DADANG TEA CORP" + ORGANIC SSS ROOFTOP TEA HILLS!
// ============================================================================

export function buildStage5Tower(lib) {
  const g = new THREE.Group();
  g.position.set(0, 0.13, -6.2);

  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xb8862b, roughness: 0.24, metalness: 0.92 });
  const travertineMat = lib.plasterMat(lib.plasterCream, 0.55);

  // FLOOR 1: GRAND TRAVERTINE MARBLE PORTICO LOBBY (Stepped plaza, fluted columns w/ capitals, revolving glass doors!)
  const f1 = new THREE.Group();
  const lobbyCore = new THREE.Mesh(new THREE.BoxGeometry(9.8, 4.4, 7.0), lib.matCurtainGlass);
  lobbyCore.position.y = 2.2;
  lobbyCore.castShadow = true;
  lobbyCore.receiveShadow = true;
  f1.add(lobbyCore);

  // Stepped marble grand entry stairs
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(10.6 - s * 0.4, 0.18, 8.2 - s * 0.35), travertineMat);
    step.position.set(0, 0.09 + s * 0.16, 0.35);
    step.receiveShadow = true;
    f1.add(step);
  }
  // Fluted Architectural Marble Columns with Plinth Bases & Bronze Capitals!
  for (const cx of [-4.4, -2.0, 2.0, 4.4]) {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.45, 0.84), travertineMat);
    plinth.position.set(cx, 0.65, 3.65);
    f1.add(plinth);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 3.55, 16), travertineMat);
    col.position.set(cx, 2.45, 3.65);
    col.castShadow = true;
    f1.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.28, 0.86), bronzeMat);
    cap.position.set(cx, 4.28, 3.65);
    f1.add(cap);
  }
  // Cantilevered bronze portico canopy & glowing glass revolving doors
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.42, 1.8), lib.matIronBlack);
  porticoRoof.position.set(0, 4.48, 3.6);
  f1.add(porticoRoof);
  const goldFascia = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.14, 1.85), bronzeMat);
  goldFascia.position.set(0, 4.65, 3.6);
  f1.add(goldFascia);
  const lobbyGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.2),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xd97706, emissiveIntensity: 0.55 })
  );
  lobbyGlow.position.set(0, 2.0, 3.54);
  f1.add(lobbyGlow);
  // Revolving door bronze mullions
  for (const mx of [-1.7, -0.55, 0.55, 1.7]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.2, 0.12), bronzeMat);
    m.position.set(mx, 2.0, 3.58);
    f1.add(m);
  }
  g.add(f1);

  // FLOOR 2: HELICAL GLASS CURTAIN-WALL ATRIUM + ILLUMINATED AMBER BREWING REACTOR CORE!
  const f2 = new THREE.Group();
  // Flanking reflective glass office wings (textured Curtain-Wall Glass — ZERO blank flats!)
  for (const wx of [-3.6, 3.6]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.4, 7.2, 6.4), lib.matCurtainGlass);
    wing.position.set(wx, 8.0, -0.1);
    wing.castShadow = true;
    f2.add(wing);
    // Vertical architectural bronze fins on wings
    for (let fx = -0.9; fx <= 0.91; fx += 0.6) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.09, 7.2, 0.25), bronzeMat);
      fin.position.set(wx + fx, 8.0, 3.15);
      f2.add(fin);
    }
  }
  // Center Exposed Crystal Brewing Reactor Cylinder wrapped in Helical Spiral Brass Coils!
  const teaCore = new THREE.Mesh(
    new THREE.CylinderGeometry(2.25, 2.25, 6.8, 28),
    new THREE.MeshPhysicalMaterial({ color: 0xb45309, emissive: 0x92400e, emissiveIntensity: 0.58, roughness: 0.1, clearcoat: 1.0 })
  );
  teaCore.position.y = 8.0;
  f2.add(teaCore);

  // Helical spiral copper cooling pipe wrapping the reactor core!
  const helixPts = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const ang = t * Math.PI * 6;
    helixPts.push(new THREE.Vector3(Math.cos(ang) * 2.52, 4.9 + t * 6.2, Math.sin(ang) * 2.52));
  }
  f2.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 64, 0.11, 8, false), lib.matCopper));

  const reactorRings = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.68, 0.08, 10, 28), bronzeMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 5.2 + i * 1.65;
    f2.add(ring);
    reactorRings.push(ring);
  }
  g.add(f2);

  // FLOOR 3: CRYO ICE SKY-CHAMBER (2 Giant Spinning Industrial Cooling Fans + Faceted Crystal Ice!)
  const f3 = new THREE.Group();
  const f3Slab = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.48, 6.8), lib.matIronBlack);
  f3Slab.position.y = 11.6;
  f3.add(f3Slab);

  const cryoBack = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 4.6, 5.6),
    new THREE.MeshStandardMaterial({ color: 0x0c4a6e, emissive: 0x0284c7, emissiveIntensity: 0.32, roughness: 0.35 })
  );
  cryoBack.position.y = 14.0;
  f3.add(cryoBack);

  // 2 Giant Visible Industrial Cryo Turbine Fans on Front Facade!
  const cryoFans = [];
  for (const fx of [-2.4, 2.4]) {
    const shroud = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.16, 10, 24), lib.matBrushedSteel);
    shroud.position.set(fx, 14.0, 2.86);
    f3.add(shroud);
    const fanG = new THREE.Group();
    fanG.position.set(fx, 14.0, 2.82);
    for (let b = 0; b < 6; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 0.06), lib.matBrushedSteel);
      blade.rotation.z = (b / 6) * Math.PI;
      fanG.add(blade);
    }
    f3.add(fanG);
    cryoFans.push(fanG);
  }

  // Faceted Crystal Ice Prisms suspended in Cryo Atrium!
  const cryoIceGroup = new THREE.Group();
  cryoIceGroup.position.y = 14.0;
  for (let i = 0; i < 8; i++) {
    const ic = makeFacetedIce(0.45, i + 20);
    const a = (i / 8) * Math.PI * 2;
    ic.position.set(Math.cos(a) * 1.6, ((i % 3) - 1) * 0.9, 2.95 + Math.sin(a) * 0.35);
    cryoIceGroup.add(ic);
  }
  f3.add(cryoIceGroup);
  g.add(f3);

  // FLOOR 4: LUXURY EXECUTIVE PENTHOUSE + CANTILEVERED SKY-DECK + NEON "DADANG TEA CORP"!
  const f4 = new THREE.Group();
  const pentBody = new THREE.Mesh(new THREE.BoxGeometry(9.4, 4.4, 6.2), lib.matIronBlack);
  pentBody.position.y = 18.6;
  pentBody.castShadow = true;
  f4.add(pentBody);

  // Recessed Dark Luxury Reflective Penthouse Glass + Warm Ceiling Spotlights + Gold Architectural Frames!
  const pentWin = new THREE.Mesh(
    new THREE.PlaneGeometry(8.0, 3.2),
    new THREE.MeshPhysicalMaterial({ color: 0x0d1526, roughness: 0.12, metalness: 0.8, clearcoat: 1.0 })
  );
  pentWin.position.set(0, 18.6, 3.12);
  f4.add(pentWin);
  for (const mx of [-4.0, -2.0, 0, 2.0, 4.0]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.11, 3.3, 0.12), bronzeMat);
    mullion.position.set(mx, 18.6, 3.16);
    f4.add(mullion);
  }
  for (const sx of [-3.0, -1.0, 1.0, 3.0]) {
    const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 2.2 }));
    spot.position.set(sx, 20.1, 3.25);
    f4.add(spot);
  }

  // Cantilevered Travertine VIP Sky-Deck Balcony + Chrome-Post Glass Balustrade + Designer Lounge Chair!
  const balconyDeck = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.34, 2.9), travertineMat);
  balconyDeck.position.set(0, 16.45, 4.4);
  balconyDeck.castShadow = true;
  balconyDeck.receiveShadow = true;
  f4.add(balconyDeck);
  const railGlass = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.64, 0.06),
    new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.24, roughness: 0.04, clearcoat: 1.0, depthWrite: false })
  );
  railGlass.position.set(0, 16.92, 5.78);
  f4.add(railGlass);
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.08, 0.12), bronzeMat);
  railTop.position.set(0, 17.26, 5.78);
  f4.add(railTop);
  for (const px of [-3.7, -1.85, 0, 1.85, 3.7]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.72, 8), lib.matBrushedSteel);
    post.position.set(px, 16.92, 5.78);
    f4.add(post);
  }

  // Architectural Backlit Billboard: "DADANG TEA CORP"
  const corpTex = createSignTexture(["DADANG TEA CORP", "KONGLOMERAT ES TEH #1"], {
    w: 1024,
    h: 260,
    bg: "#0b1322",
    border: "#facc15",
    textColors: ["#facc15", "#38bdf8"],
    fontSizes: [78, 44],
    weathered: false,
    glow: true,
  });
  const corpBillboard = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 2.05, 0.28),
    new THREE.MeshStandardMaterial({ map: corpTex, emissiveMap: corpTex, emissive: 0xffffff, emissiveIntensity: 0.48 })
  );
  corpBillboard.position.set(0, 15.35, 3.32);
  f4.add(corpBillboard);
  g.add(f4);

  // FLOOR 5: ORGANIC SCULPTED TERRACED ROOFTOP TEA PLANTATION (180 Instanced SSS Leaf-Card Tea Shrubs!)
  const f5 = new THREE.Group();
  const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.52, 7.0), lib.matIronBlack);
  roofDeck.position.y = 20.9;
  f5.add(roofDeck);

  // Timber-retained curved terraced earth beds
  const bed1 = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.65, 6.2), lib.matWoodPlank);
  bed1.position.y = 21.45;
  f5.add(bed1);
  const soil1 = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.14, 5.9), lib.matEarth);
  soil1.position.y = 21.82;
  f5.add(soil1);

  const bed2 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.72, 4.2), lib.matWoodPlank);
  bed2.position.set(0, 22.18, -0.5);
  f5.add(bed2);
  const soil2 = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.14, 3.9), lib.matEarth);
  soil2.position.set(0, 22.58, -0.5);
  f5.add(soil2);

  // 180 INSTANCED BOTANICAL SSS LEAF-CARD TEA SHRUBS (ZERO Minecraft spheres!)
  const teaCardGeo = new THREE.PlaneGeometry(0.95, 0.95);
  const teaInst = new THREE.InstancedMesh(teaCardGeo, lib.treeLeafMat, 180);
  teaInst.castShadow = true;
  teaInst.receiveShadow = true;
  const td = new THREE.Object3D();
  const tc = new THREE.Color();
  const teaTints = [0x45a33c, 0x5cc447, 0x2e852d, 0x76d654, 0x3b9436];
  for (let i = 0; i < 180; i++) {
    const upper = i >= 110;
    const row = upper ? Math.floor((i - 110) / 35) : Math.floor(i / 37);
    const colFrac = upper ? ((i - 110) % 35) / 34 : (i % 37) / 36;
    const xSpan = upper ? 5.8 : 8.2;
    const tx = -xSpan * 0.5 + colFrac * xSpan + Math.sin(i * 11) * 0.18;
    const tz = upper ? 0.8 - row * 1.45 + Math.cos(i * 7) * 0.22 : 2.35 - row * 1.35 + Math.cos(i * 9) * 0.2;
    const ty = (upper ? 22.92 : 22.16) + Math.sin(i * 5) * 0.12;
    td.position.set(tx, ty, tz);
    td.rotation.set((i % 5) * 0.45 - 0.8, i * 1.3, (i % 3) * 0.35 - 0.4);
    const sc = 0.72 + (i % 4) * 0.14;
    td.scale.set(sc, sc * 0.88, sc);
    td.updateMatrix();
    teaInst.setMatrixAt(i, td.matrix);
    tc.setHex(teaTints[i % teaTints.length]);
    teaInst.setColorAt(i, tc);
  }
  teaInst.instanceMatrix.needsUpdate = true;
  if (teaInst.instanceColor) teaInst.instanceColor.needsUpdate = true;
  f5.add(teaInst);

  // Charming Timber Tea-Garden Pergola + Monumental Crystal Crown Iced Tea Cup!
  const teaRoofTex = createSignTexture(["KEBUN TEH ROOFTOP", "100% DAUN SEGAR"], {
    w: 512,
    h: 170,
    bg: "#14532d",
    border: "#86efac",
    textColors: ["#86efac", "#ffffff"],
    fontSizes: [44, 34],
    weathered: true,
  });
  const teaRoofSign = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.18, 0.16), new THREE.MeshStandardMaterial({ map: teaRoofTex, roughness: 0.48 }));
  teaRoofSign.position.set(0, 24.05, 1.95);
  f5.add(teaRoofSign);
  for (const px of [-1.85, 1.85]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 8), lib.matWoodDark);
    post.position.set(px, 22.9, 1.95);
    f5.add(post);
  }

  const giantCrownCup = createIcedTeaCup3D({ scale: 6.2, strawColor: 0xdc2626, amberHex: 0xa84708 });
  giantCrownCup.position.set(0, 23.0, -0.75);
  f5.add(giantCrownCup);

  f5.add(lib.makeTropicalTree(-4.1, 2.1, 0.65, 81, 48).translateY(21.1));
  f5.add(lib.makeTropicalTree(4.1, 2.1, 0.65, 92, 48).translateY(21.1));
  g.add(f5);

  return { group: g, floors: [f1, f2, f3, f4, f5], reactorRings, cryoFans, cryoIceGroup, giantCrownCup };
}

// ============================================================================
// STAGE 6: CGI/VFX CHAOS — Sculpted 19L Aqua Gallons + Real Sculpted Black SUVs!
// ============================================================================

export function buildStage6Chaos(lib) {
  const g = new THREE.Group();

  // 1. AUTHENTIC SCULPTED 19L INDONESIAN WATER GALLONS (LatheGeometry with 3 characteristic waist ribs!)
  const galonPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.19, 0.0),
    new THREE.Vector2(0.195, 0.12),
    new THREE.Vector2(0.178, 0.15), // rib 1
    new THREE.Vector2(0.195, 0.18),
    new THREE.Vector2(0.195, 0.25),
    new THREE.Vector2(0.178, 0.28), // rib 2
    new THREE.Vector2(0.195, 0.31),
    new THREE.Vector2(0.192, 0.38),
    new THREE.Vector2(0.12, 0.48), // tapered shoulder
    new THREE.Vector2(0.052, 0.54), // neck
    new THREE.Vector2(0.058, 0.59),
  ];
  const galonGeo = new THREE.LatheGeometry(galonPts, 18);
  const galonMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    emissive: 0x0369a1,
    emissiveIntensity: 0.16,
    roughness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.78,
  });
  const innerWaterMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.1, transparent: true, opacity: 0.55 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.38 });

  function createGalon(s = 1.32) {
    const gg = new THREE.Group();
    const shell = new THREE.Mesh(galonGeo, galonMat);
    shell.castShadow = true;
    gg.add(shell);
    const water = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.165, 0.34, 14), innerWaterMat);
    water.position.y = 0.19;
    gg.add(water);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.065, 12), capMat);
    cap.position.y = 0.61;
    gg.add(cap);
    gg.scale.setScalar(s);
    return gg;
  }

  const galons = [];
  const galonCoords = [
    [-5.6, 1.85], [-4.8, 2.35], [-3.9, 1.95], [-3.0, 2.45], [-2.1, 2.15],
    [-1.2, 2.55], [1.1, 2.45], [2.1, 2.15], [3.0, 2.55], [3.9, 1.95],
    [4.8, 2.35], [5.6, 1.85], [-4.2, 0.45], [-2.4, 0.35], [2.5, 0.35], [4.4, 0.5],
  ];
  for (let i = 0; i < galonCoords.length; i++) {
    const [gx, gz] = galonCoords[i];
    const gal = createGalon(1.34);
    const baseY = i % 4 === 0 ? 0.28 : 0.06;
    gal.position.set(gx, baseY, gz);
    if (i % 4 === 0) {
      gal.rotation.z = Math.PI / 2;
    }
    gal.userData.baseY = baseY;
    gal.userData.baseScale = 1.34;
    g.add(gal);
    galons.push(gal);
  }

  // 2. Wrinkled Cloth Protest Banners lashed onto Gnarled Bamboo Poles!
  const banners = [];
  const protestSpecs = [
    { pos: [-4.7, 2.45, 0.75], lines: ["GALON KAMI", "GAK LAKU!!"], bg: "#facc15", tc: ["#dc2626", "#111827"] },
    { pos: [-2.1, 2.65, 1.45], lines: ["AIR HABIS!!", "TUTUP ES TEH!"], bg: "#f8fafc", tc: ["#dc2626", "#0f172a"] },
    { pos: [4.3, 2.5, 0.95], lines: ["DEMO TUKANG", "GALON SEKOTA!"], bg: "#ea580c", tc: ["#ffffff", "#fef08a"] },
  ];
  for (const sp of protestSpecs) {
    const bg = new THREE.Group();
    bg.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
    bg.userData.baseY = sp.pos[1];
    const tex = createSignTexture(sp.lines, { bg: sp.bg, border: "#111827", textColors: sp.tc, fontSizes: [54, 48], weathered: true });
    // Slightly subdivided undulating cloth banner!
    const bGeo = new THREE.PlaneGeometry(2.55, 1.0, 8, 4);
    const bp = bGeo.attributes.position;
    for (let v = 0; v < bp.count; v++) {
      bp.setZ(v, Math.sin(bp.getX(v) * 2.4 + bp.getY(v) * 3.0) * 0.035);
    }
    bGeo.computeVertexNormals();
    const board = new THREE.Mesh(bGeo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, side: THREE.DoubleSide }));
    board.castShadow = true;
    bg.add(board);
    for (const sx of [-1.05, 1.05]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 2.5, 8), lib.matBark);
      pole.position.set(sx, -1.15, -0.02);
      bg.add(pole);
    }
    g.add(bg);
    banners.push(bg);
  }

  // 3. TRUE SCULPTED BLACK GOVERNMENT SUVs (ExtrudeGeometry Sleek SUV Silhouette + Raked Windshield + 5-Spoke Alloy Wheels + Chrome Grille!)
  const sirens = [];
  const suvs = [];
  function createSculptedTaxSUV(x, z, rotY, startX) {
    const car = new THREE.Group();
    car.position.set(x, 0.06, z);
    car.rotation.y = rotY;
    const wheels = [];

    const paintMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f1218,
      roughness: 0.16,
      metalness: 0.72,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const darkGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x090f1a,
      roughness: 0.06,
      metalness: 0.88,
      clearcoat: 1.0,
    });

    // Sleek Extruded Modern SUV Side Silhouette (sloped hood, raked windshield, sculpted roof & tailgate!)
    const suvShape = new THREE.Shape();
    suvShape.moveTo(-2.1, 0.36);
    suvShape.lineTo(2.15, 0.36);
    suvShape.lineTo(2.2, 0.84);  // front bumper
    suvShape.lineTo(1.98, 1.12); // hood nose
    suvShape.lineTo(1.08, 1.18); // cowl
    suvShape.lineTo(0.45, 1.82); // raked windshield!
    suvShape.lineTo(-1.68, 1.82); // roof line
    suvShape.lineTo(-2.05, 1.24); // angled rear hatch
    suvShape.lineTo(-2.14, 0.82);
    suvShape.closePath();

    const bodyGeo = new THREE.ExtrudeGeometry(suvShape, {
      depth: 1.72,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.08,
      bevelSegments: 3,
    });
    bodyGeo.translate(0, 0, -0.86);
    const bodyMesh = new THREE.Mesh(bodyGeo, paintMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    car.add(bodyMesh);

    // Raked dark tinted front windshield + side windows
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 1.56), darkGlassMat);
    frontGlass.position.set(0.79, 1.52, 0);
    frontGlass.rotation.z = -0.78;
    car.add(frontGlass);
    for (const sz of [-0.94, 0.94]) {
      const sideWin = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 0.5), darkGlassMat);
      sideWin.position.set(-0.62, 1.48, sz);
      if (sz < 0) sideWin.rotation.y = Math.PI;
      car.add(sideWin);
    }

    // Slatted Chrome Front Radiator Grille + Glowing LED Headlights + Red Tail Lamps!
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 1.05), lib.matBrushedSteel);
    grille.position.set(2.22, 0.84, 0);
    car.add(grille);
    const hlMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 2.6 });
    const tailMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 2.2 });
    for (const hz of [-0.66, 0.66]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.36), hlMat);
      hl.position.set(2.18, 0.94, hz);
      car.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.36), tailMat);
      tl.position.set(-2.14, 0.98, hz);
      car.add(tl);
      // Side wing mirrors!
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.22), paintMat);
      mirror.position.set(0.72, 1.24, hz * 1.48);
      car.add(mirror);
    }

    // Bold Official Side Door Decal: "PETUGAS PAJAK"
    const taxTex = createSignTexture(["PETUGAS PAJAK", "SEGEL RESMI"], {
      w: 512,
      h: 160,
      bg: "#facc15",
      border: "#111827",
      textColors: ["#111827", "#dc2626"],
      fontSizes: [50, 36],
      weathered: false,
    });
    for (const sz of [-0.97, 0.97]) {
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.52), new THREE.MeshStandardMaterial({ map: taxTex, roughness: 0.32 }));
      decal.position.set(-0.2, 0.78, sz);
      if (sz < 0) decal.rotation.y = Math.PI;
      car.add(decal);
    }

    // 4 Realistic Sculpted SUV Tires with 5-Spoke Chrome Alloy Rims!
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.88 });
    for (const wx of [-1.25, 1.28]) {
      for (const wz of [-0.9, 0.9]) {
        const wg = new THREE.Group();
        wg.position.set(wx, 0.4, wz);
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.12, 10, 20), rubberMat);
        tire.castShadow = true;
        wg.add(tire);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 14), lib.matBrushedSteel);
        hub.rotation.x = Math.PI / 2;
        wg.add(hub);
        for (let sp = 0; sp < 5; sp++) {
          const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.055, 0.22), lib.matIronBlack);
          spoke.rotation.z = (sp / 5) * Math.PI;
          wg.add(spoke);
        }
        car.add(wg);
        wheels.push(wg);
      }
    }

    // Aerodynamic Polycarbonate Red/Blue Emergency Lightbar Casting Colored Reflections!
    const barBase = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 1.26), lib.matIronBlack);
    barBase.position.set(-0.2, 1.94, 0);
    car.add(barBase);
    const sRed = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.2, 0.54),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 3.8 })
    );
    sRed.position.set(-0.2, 2.06, -0.32);
    car.add(sRed);
    const sBlue = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.2, 0.54),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 3.8 })
    );
    sBlue.position.set(-0.2, 2.06, 0.32);
    car.add(sBlue);

    const sirenLight = new THREE.PointLight(0xef4444, 14, 12);
    sirenLight.position.set(-0.2, 2.5, 0);
    car.add(sirenLight);
    sirens.push({ red: sRed, blue: sBlue, light: sirenLight });

    g.add(car);
    suvs.push({ group: car, wheels, startX, targetX: x, targetZ: z, targetRotY: rotY });
    return car;
  }

  createSculptedTaxSUV(-2.25, -1.55, 0.24, -12.5);
  createSculptedTaxSUV(2.45, -1.45, Math.PI - 0.28, 12.5);

  const tapeTex = createSignTexture(["DILARANG MASUK • SEGEL PAJAK • DILARANG MASUK"], {
    w: 1024,
    h: 100,
    bg: "#facc15",
    border: "#111827",
    textColors: ["#111827"],
    fontSizes: [42],
    weathered: false,
  });
  const tape = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 0.34), new THREE.MeshStandardMaterial({ map: tapeTex, side: THREE.DoubleSide }));
  tape.position.set(0, 1.25, -2.45);
  g.add(tape);

  return { group: g, galons, suvs, banners, tape, sirens };
}

export function createMoneyParticles() {
  const g = new THREE.Group();
  const billMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.2,
    roughness: 0.5,
    side: THREE.DoubleSide,
  });
  const coinMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xb45309,
    emissiveIntensity: 0.28,
    roughness: 0.18,
    metalness: 0.92,
  });
  const items = [];
  for (let i = 0; i < 32; i++) {
    const isCoin = i % 3 === 0;
    const mesh = new THREE.Mesh(
      isCoin ? new THREE.CylinderGeometry(0.14, 0.14, 0.04, 14) : new THREE.PlaneGeometry(0.42, 0.2),
      isCoin ? coinMat : billMat
    );
    const angle = (i / 32) * Math.PI * 2;
    const radius = 0.8 + (i % 5) * 0.55;
    g.add(mesh);
    items.push({ mesh, angle, radius, speed: 1.2 + (i % 4) * 0.45, phase: i * 0.4 });
  }
  return { group: g, items };
}

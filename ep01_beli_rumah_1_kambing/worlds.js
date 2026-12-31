/**
 * worlds.js — All 3 Photorealistic 3D Environments for Episode 01 (Three.js r188)
 * Implements README.md standards contextually:
 * - World A (0,0,0): Indonesian Street + Trotoar + Tanah Kosong + Progressive Cutaway Magic House + Police Patrol Car
 * - World B (120,0,0): Dadang's Bedroom Set + Hero 3D 24-Hour Spinning Wall Clock with Day-Night Lighting Cycle
 * - World C (-120,0,0): Aki Jebul's Dense Tropical Forest Stilt Hut (Gubuk) + Wooden Goat Pen (Kandang)
 * - CGI/VFX: Glowing Mystic Spell Rings, Particle Orbs & Duplication Flash Bursts
 */

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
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
  createSignTexture,
  createWildWeedTuftTexture,
} from "../video_tanah_kosong/pbr_textures.js";

// ==================== SHARED MATERIAL & TEXTURE PACK ====================
export function createSharedLibrary() {
  const asphalt = createAsphaltPBR(10, 1.4);
  const sidewalk = createSidewalkPBR(16, 1);
  const plasterCream = createPlasterWallPBR("#e5dccd", 301, 2, 2);
  const plasterWhite = createPlasterWallPBR("#eceae4", 302, 2, 2);
  const plasterTeal = createPlasterWallPBR("#43747a", 303, 2, 2);
  const plasterOchre = createPlasterWallPBR("#d5ae6e", 304, 2, 2);
  const plasterGrey = createPlasterWallPBR("#c4c6c2", 305, 2, 2);
  const plasterSage = createPlasterWallPBR("#aebca7", 306, 2, 2);
  const exposedBrick = createExposedBrickPBR(3, 2.3);
  const gentengRed = createGentengPBR("terracotta", 4, 3);
  const gentengSlate = createGentengPBR("slate", 4, 3);
  const earthSoil = createEarthSoilPBR(2.8, 4.0);
  const rustyZinc = createMetalSlatsPBR({ rusted: true, repeatX: 1.5, repeatY: 1 });
  const rollingTeal = createMetalSlatsPBR({ rusted: false, baseHex: "#36606b", repeatX: 2, repeatY: 2 });
  const barkPBR = createBarkPBR(2, 3);
  const leafClusterTex = createLeafClusterTexture();
  const wildWeedTex = createWildWeedTuftTexture();
  const contactShadowTex = createContactShadowTexture();

  const plasterMat = (texSet, roughness = 0.88) =>
    new THREE.MeshStandardMaterial({
      map: texSet.map,
      bumpMap: texSet.bumpMap,
      bumpScale: 0.038,
      roughnessMap: texSet.roughnessMap,
      roughness,
    });

  const matConcreteDark = new THREE.MeshStandardMaterial({ color: 0x5c5a55, roughness: 0.9, metalness: 0.05 });
  const matIronBlack = new THREE.MeshStandardMaterial({ color: 0x202429, roughness: 0.42, metalness: 0.72 });
  const matSignCase = new THREE.MeshStandardMaterial({ color: 0x2b3036, roughness: 0.5, metalness: 0.55 });
  const matWoodDark = new THREE.MeshStandardMaterial({ color: 0x563922, roughness: 0.85 });
  const matWoodWarm = new THREE.MeshStandardMaterial({ color: 0x91643a, roughness: 0.8 });
  const matBark = new THREE.MeshStandardMaterial({
    map: barkPBR.map,
    bumpMap: barkPBR.bumpMap,
    bumpScale: 0.07,
    roughness: 0.94,
  });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0x82a7be,
    roughness: 0.05,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.95,
  });
  const matBrickWall = new THREE.MeshStandardMaterial({
    map: exposedBrick.map,
    bumpMap: exposedBrick.bumpMap,
    bumpScale: 0.09,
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
  const treeLeafMat = new THREE.MeshStandardMaterial({
    map: leafClusterTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.68,
    emissive: 0x264410,
    emissiveIntensity: 0.18,
  });

  function makeSignBox(w, h, d, signTex, emissiveIntensity = 0.12) {
    const frontMat = new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: emissiveIntensity > 0 ? signTex : null,
      emissive: new THREE.Color(emissiveIntensity > 0 ? 0xfff8e6 : 0x000000),
      emissiveIntensity,
      roughness: 0.52,
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [
      matSignCase,
      matSignCase,
      matSignCase,
      matSignCase,
      frontMat,
      matSignCase,
    ]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function makeTropicalTree(x, z, scale = 1.0, seed = 1, cardCount = 72) {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    t.scale.setScalar(scale);

    let s = seed * 12347;
    const rnd = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.28, 3.0, 9), matBark);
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
    const tints = [0x8cc060, 0xadd472, 0x72a64c, 0xc4de82, 0x629642];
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
    plasterGrey,
    plasterSage,
    earthSoil,
    rollingTeal,
    leafClusterTex,
    wildWeedTex,
    contactShadowTex,
    plasterMat,
    matConcreteDark,
    matIronBlack,
    matWoodDark,
    matWoodWarm,
    matBark,
    matGlass,
    matBrickWall,
    matGentengRed,
    matGentengSlate,
    matRustyZinc,
    makeSignBox,
    makeTropicalTree,
  };
}

function addShadows(obj, cast = true, receive = true) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return obj;
}

function makeWindowUnit(lib, w = 1.15, h = 1.25, litInterior = false) {
  const wg = new THREE.Group();
  wg.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.15), lib.matConcreteDark));
  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 0.04, h - 0.04),
    new THREE.MeshStandardMaterial({
      color: litInterior ? 0xf6d48f : 0x1a212b,
      emissive: litInterior ? 0xffae42 : 0x000000,
      emissiveIntensity: litInterior ? 0.4 : 0,
      roughness: 0.9,
    })
  );
  back.position.z = 0.045;
  wg.add(back);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lib.matGlass);
  pane.position.z = 0.08;
  wg.add(pane);
  const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.04), lib.matIronBlack);
  mullV.position.z = 0.09;
  wg.add(mullV);
  const mullH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.04), lib.matIronBlack);
  mullH.position.z = 0.09;
  wg.add(mullH);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.11, 0.44), lib.matConcreteDark);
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
    const slab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.65, 0.14, slopeLen), roofMat);
    slab.position.set(0, ridgeHeight * 0.5, dir * (halfD * 0.5));
    slab.rotation.x = dir * slopeAngle;
    slab.castShadow = true;
    slab.receiveShadow = true;
    rg.add(slab);
  }
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, width + 0.68, 8), roofMat);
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
    const p = new THREE.PlaneGeometry(0.76, 0.78, 2, 3);
    p.translate(0, 0.39, 0);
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

// ==================== WORLD A: INDONESIAN STREET + TANAH KOSONG ====================
export function buildStreetWorld(scene, lib) {
  const world = new THREE.Group();

  // Base earth, road, sidewalk, curbs
  const worldGround = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 140),
    new THREE.MeshStandardMaterial({ color: 0x566143, roughness: 0.96 })
  );
  worldGround.rotation.x = -Math.PI / 2;
  worldGround.position.y = -0.45;
  worldGround.receiveShadow = true;
  world.add(worldGround);

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(72, 8.0),
    new THREE.MeshStandardMaterial({
      map: lib.asphalt.map,
      roughnessMap: lib.asphalt.roughnessMap,
      bumpMap: lib.asphalt.bumpMap,
      bumpScale: 0.032,
      roughness: 0.86,
    })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.12, 8.55);
  road.receiveShadow = true;
  world.add(road);

  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(72, 0.14, 2.5),
    new THREE.MeshStandardMaterial({
      map: lib.sidewalk.map,
      roughnessMap: lib.sidewalk.roughnessMap,
      bumpMap: lib.sidewalk.bumpMap,
      bumpScale: 0.028,
      roughness: 0.88,
    })
  );
  sidewalk.position.set(0, -0.07, 3.3);
  sidewalk.receiveShadow = true;
  world.add(sidewalk);

  for (let i = -34; i < 34; i++) {
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.16, 0.16),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xdedbd2 : 0x222428, roughness: 0.86 })
    );
    curb.position.set(i + 0.5, -0.06, 4.58);
    curb.castShadow = true;
    curb.receiveShadow = true;
    world.add(curb);
  }

  const oppSidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(72, 0.14, 2.4),
    new THREE.MeshStandardMaterial({ color: 0xa09b91, roughness: 0.9 })
  );
  oppSidewalk.position.set(0, -0.07, 13.75);
  oppSidewalk.receiveShadow = true;
  world.add(oppSidewalk);

  const apronLeft = new THREE.Mesh(new THREE.BoxGeometry(36.0, 0.12, 11.8), new THREE.MeshStandardMaterial({ color: 0x999389, roughness: 0.9 }));
  apronLeft.position.set(-17.9, -0.06, -3.8);
  apronLeft.receiveShadow = true;
  world.add(apronLeft);
  const apronRight = new THREE.Mesh(new THREE.BoxGeometry(30.0, 0.12, 11.8), new THREE.MeshStandardMaterial({ color: 0x999389, roughness: 0.9 }));
  apronRight.position.set(21.7, -0.06, -3.8);
  apronRight.receiveShadow = true;
  world.add(apronRight);

  // Buildings helper: Rumah
  function addRumah({ x, width = 5.4, depth = 7.4, stories = 2, wallTex = lib.plasterCream, roofMat = lib.matGentengRed, exposedLeft = false, exposedRight = false }) {
    const g = new THREE.Group();
    g.position.set(x, 0, -2.5);
    const wallM = lib.plasterMat(wallTex);
    const h = stories === 2 ? 6.2 : 3.4;
    const mats = [exposedRight ? lib.matBrickWall : wallM, exposedLeft ? lib.matBrickWall : wallM, wallM, wallM, wallM, wallM];
    const body = new THREE.Mesh(new THREE.BoxGeometry(width, h, depth), mats);
    body.position.y = h / 2;
    g.add(body);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.55, depth + 0.08), lib.matConcreteDark);
    plinth.position.y = 0.275;
    g.add(plinth);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.2, 0.14), lib.matWoodDark);
    door.position.set(-width * 0.22, 1.15, depth / 2 + 0.04);
    g.add(door);
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(width * 0.9, 0.14, 1.45), lib.matConcreteDark);
    porchRoof.position.set(0, 2.85, depth / 2 + 0.7);
    g.add(porchRoof);
    for (const px of [-width * 0.4, width * 0.4]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.85, 0.24), wallM);
      col.position.set(px, 1.425, depth / 2 + 1.28);
      g.add(col);
    }
    const w1 = makeWindowUnit(lib, 1.5, 1.35, true);
    w1.position.set(width * 0.2, 1.55, depth / 2 + 0.02);
    g.add(w1);
    if (stories === 2) {
      const belt = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, 0.22, depth + 0.14), lib.matConcreteDark);
      belt.position.y = 3.12;
      g.add(belt);
      const w2a = makeWindowUnit(lib, 1.25, 1.35, false);
      w2a.position.set(-width * 0.22, 4.65, depth / 2 + 0.02);
      g.add(w2a);
      const w2b = makeWindowUnit(lib, 1.35, 1.35, true);
      w2b.position.set(width * 0.22, 4.65, depth / 2 + 0.02);
      g.add(w2b);
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, 0.06, 0.06), lib.matIronBlack);
      railTop.position.set(0, 3.72, depth / 2 + 1.32);
      g.add(railTop);
      for (let rx = -width * 0.4; rx <= width * 0.4 + 0.01; rx += 0.38) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.85, 0.04), lib.matIronBlack);
        post.position.set(rx, 3.3, depth / 2 + 1.32);
        g.add(post);
      }
    }
    const fenceZ = depth / 2 + 1.82;
    const lowWall = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.72, 0.2), wallM);
    lowWall.position.set(0, 0.36, fenceZ);
    g.add(lowWall);
    for (let fx = -width * 0.44; fx <= width * 0.44; fx += 0.28) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.78, 0.035), lib.matIronBlack);
      bar.position.set(fx, 1.05, fenceZ);
      g.add(bar);
    }
    const roof = makeGableRoof(width, depth, 2.05, roofMat, wallM);
    roof.position.y = h;
    g.add(roof);
    world.add(addShadows(g));
  }

  function addToko({ x, title, subtitle, accent, signBg }) {
    const g = new THREE.Group();
    g.position.set(x, 0, -2.1);
    const w = 5.2, d = 7.4, h = 6.6;
    const mainM = lib.plasterMat(lib.plasterWhite);
    const accentM = lib.plasterMat(accent);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mainM);
    body.position.y = h / 2;
    g.add(body);
    for (const px of [-w / 2 + 0.28, w / 2 - 0.28]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.52, h, 0.22), accentM);
      pier.position.set(px, h / 2, d / 2 + 0.08);
      g.add(pier);
    }
    const rollMat = new THREE.MeshStandardMaterial({ map: lib.rollingTeal.map, bumpMap: lib.rollingTeal.bumpMap, bumpScale: 0.05, roughness: 0.55, metalness: 0.45 });
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.8, 0.12), rollMat);
    shutter.position.set(-1.08, 1.48, d / 2 + 0.02);
    g.add(shutter);
    const shopInt = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.65), new THREE.MeshStandardMaterial({ color: 0xf7e3b7, emissive: 0xffc766, emissiveIntensity: 0.4 }));
    shopInt.position.set(1.06, 1.42, d / 2 + 0.01);
    g.add(shopInt);
    const storeGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 2.68), lib.matGlass);
    storeGlass.position.set(1.06, 1.42, d / 2 + 0.09);
    g.add(storeGlass);
    const step = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, 1.1), new THREE.MeshStandardMaterial({ color: 0xcbc3b6, roughness: 0.68 }));
    step.position.set(0, 0.11, d / 2 + 0.55);
    g.add(step);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.12, 1.5), accentM);
    awning.position.set(0, 3.15, d / 2 + 0.72);
    awning.rotation.x = 0.22;
    g.add(awning);
    const signTex = createSignTexture({ bg: signBg, border: "#facc15", title, subtitle });
    const signBoard = lib.makeSignBox(4.5, 1.1, 0.2, signTex, 0.14);
    signBoard.position.set(0, 3.95, d / 2 + 0.24);
    g.add(signBoard);
    for (const wx of [-1.2, 1.2]) {
      const win = makeWindowUnit(lib, 1.2, 1.3, false);
      win.position.set(wx, 5.45, d / 2 + 0.02);
      g.add(win);
    }
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.55, d + 0.24), lib.matConcreteDark);
    parapet.position.y = h + 0.25;
    g.add(parapet);
    world.add(addShadows(g));
  }

  function addWarung(x) {
    const g = new THREE.Group();
    g.position.set(x, 0, -2.0);
    const w = 5.6, d = 7.2, h = 3.85;
    const wallM = lib.plasterMat(lib.plasterOchre);
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [lib.matBrickWall, wallM, wallM, wallM, wallM, wallM]);
    body.position.y = h / 2;
    g.add(body);
    const roof = makeGableRoof(w, d, 1.45, lib.matGentengRed, wallM);
    roof.position.y = h;
    g.add(roof);
    const awning = new THREE.Group();
    awning.position.set(0, 2.95, d / 2 + 0.95);
    awning.rotation.x = 0.26;
    const stripes = 9, sw = (w + 0.2) / stripes;
    for (let i = 0; i < stripes; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.08, 1.9), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x166534 : 0xdad0be, roughness: 0.85 }));
      slat.position.x = -(w + 0.2) / 2 + sw * (i + 0.5);
      awning.add(slat);
    }
    g.add(awning);
    for (const px of [-w / 2 + 0.16, w / 2 - 0.16]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.75, 8), lib.matIronBlack);
      pole.position.set(px, 1.375, d / 2 + 1.78);
      g.add(pole);
    }
    const counterBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.92, 0.72), lib.matWoodWarm);
    counterBase.position.set(-0.8, 0.46, d / 2 + 0.48);
    g.add(counterBase);
    const etalaseGlass = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.85, 0.62), lib.matGlass);
    etalaseGlass.position.set(-0.8, 1.35, d / 2 + 0.48);
    g.add(etalaseGlass);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.42, 0.38), lib.matWoodDark);
    bench.position.set(-0.8, 0.21, d / 2 + 1.32);
    g.add(bench);
    const signTex = createSignTexture({ bg: "#14532d", border: "#fde047", title: "WARUNG BU SITI", subtitle: "NASI RAME • KOPI • ES TEH" });
    const sign = lib.makeSignBox(4.4, 0.92, 0.16, signTex, 0.1);
    sign.position.set(0, 3.65, d / 2 + 0.52);
    g.add(sign);
    world.add(addShadows(g));
  }

  addRumah({ x: -20.0, wallTex: lib.plasterSage, roofMat: lib.matGentengSlate });
  addRumah({ x: -14.2, wallTex: lib.plasterCream, roofMat: lib.matGentengRed });
  addToko({ x: -8.4, title: "TOKO BERKAH", subtitle: "SEMBAKO • MINUMAN • ATK", accent: lib.plasterTeal, signBg: "#0f4c5c" });
  addWarung(-2.6);
  addRumah({ x: 9.75, width: 6.4, depth: 7.6, wallTex: lib.plasterGrey, roofMat: lib.matGentengSlate, exposedLeft: true });
  addToko({ x: 16.0, title: "APOTEK SEHAT", subtitle: "BUKA 24 JAM • FOTOKOPI", accent: lib.plasterSage, signBg: "#1e3a5f" });

  // PLN Poles & fine cables
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x8b8a84, roughness: 0.9 });
  const poleXs = [-17.5, -5.5, 6.95, 19.2];
  const poleZ = 4.44;
  for (const px of poleXs) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 8.2, 8), poleMat);
    pole.position.set(px, 4.1, poleZ);
    pole.castShadow = true;
    world.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 1.2), lib.matIronBlack);
    arm.position.set(px, 7.45, poleZ);
    world.add(arm);
  }
  const cableMat = new THREE.MeshBasicMaterial({ color: 0x22252b });
  for (let i = 0; i < poleXs.length - 1; i++) {
    const x1 = poleXs[i], x2 = poleXs[i + 1];
    for (const [dz, dy, sag] of [[-0.4, 7.48, 0.48], [0, 7.48, 0.56], [0.4, 7.48, 0.45]]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x1, dy, poleZ + dz),
        new THREE.Vector3((x1 + x2) * 0.5, dy - sag, poleZ + dz),
        new THREE.Vector3(x2, dy, poleZ + dz),
      ]);
      world.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.0085, 4, false), cableMat));
    }
  }

  // Background trees & opposite street silhouettes
  world.add(lib.makeTropicalTree(1.2, -9.8, 1.35, 11, 68));
  world.add(lib.makeTropicalTree(4.8, -10.0, 1.48, 22, 68));
  world.add(lib.makeTropicalTree(7.8, -10.6, 1.25, 33, 56));
  world.add(lib.makeTropicalTree(-17.8, -10.2, 1.25, 44, 54));

  const oppMat = lib.plasterMat(lib.plasterSage);
  for (let i = -2; i <= 2; i++) {
    const ox = i * 8.2 - 1.5;
    const ob = new THREE.Mesh(new THREE.BoxGeometry(6.8, 5.4, 6.0), oppMat);
    ob.position.set(ox, 2.7, 17.6);
    world.add(ob);
  }

  // ---- TANAH KOSONG (x = 0.25 .. 6.55, z = -7.5 .. +2.0) ----
  const cx = 3.4, lotW = 6.5, lotD = 9.8;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(lotW + 1.8, 2.95, 0.36), lib.matBrickWall);
  backWall.position.set(cx, 1.45, -7.55);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  world.add(backWall);
  const backCap = new THREE.Mesh(new THREE.BoxGeometry(lotW + 1.85, 0.12, 0.44), lib.matConcreteDark);
  backCap.position.set(cx, 2.96, -7.55);
  world.add(backCap);

  // Sculpted Soil Terrain (always stays beneath lot)
  const terrainGeo = new THREE.PlaneGeometry(lotW, lotD, 28, 30);
  terrainGeo.rotateX(-Math.PI / 2);
  const tPos = terrainGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const px = tPos.getX(i), pz = tPos.getZ(i);
    const edgeFade = Math.min(1, Math.max(0, (4.85 - pz) / 1.2));
    const h = (Math.sin(px * 1.2 + 0.5) * 0.07 + Math.cos(pz * 0.9) * 0.07) * edgeFade;
    tPos.setY(i, h - 0.04);
  }
  terrainGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      map: lib.earthSoil.map,
      bumpMap: lib.earthSoil.bumpMap,
      bumpScale: 0.14,
      roughnessMap: lib.earthSoil.roughnessMap,
      roughness: 0.95,
    })
  );
  terrain.position.set(cx, 0, -2.8);
  terrain.receiveShadow = true;
  world.add(terrain);

  // Empty-lot clutter that disappears cleanly when Aki Jebul's house spell clears the plot!
  const emptyLotProps = new THREE.Group();

  // Puddle
  const puddle = new THREE.Mesh(
    new THREE.CircleGeometry(1.08, 24),
    new THREE.MeshPhysicalMaterial({ color: 0x262119, roughness: 0.03, metalness: 0.18, clearcoat: 1.0, transparent: true, opacity: 0.86 })
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.scale.set(1.25, 0.85, 1);
  puddle.position.set(2.9, -0.02, -2.0);
  emptyLotProps.add(puddle);

  // Rusty zinc barrier on left, rustic timber rail on right
  for (const postX of [0.58, 1.92]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.3, 0.1), lib.matWoodDark);
    post.position.set(postX, 0.64, 1.88);
    emptyLotProps.add(post);
  }
  const frontZinc = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.06), lib.matRustyZinc);
  frontZinc.position.set(1.24, 0.56, 1.94);
  frontZinc.rotation.set(0.03, 0.04, 0.02);
  emptyLotProps.add(frontZinc);
  for (const rx of [5.38, 6.32]) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.06, 0.09), lib.matWoodDark);
    st.position.set(rx, 0.52, 1.88);
    emptyLotProps.add(st);
  }
  const railR = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.09, 0.05), lib.matWoodWarm);
  railR.position.set(5.85, 0.78, 1.92);
  railR.rotation.z = -0.05;
  emptyLotProps.add(railR);

  // "TANAH KOSONG" weathered signpost
  const signPost = new THREE.Group();
  signPost.position.set(4.5, 0, -1.65);
  signPost.rotation.set(0, -0.14, 0.035);
  const stake = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.88, 0.1), lib.matWoodDark);
  stake.position.y = 0.92;
  signPost.add(stake);
  const plankTex = createSignTexture({
    bg: "#dbd0bc",
    border: "#7f1d1d",
    title: "TANAH KOSONG",
    subtitle: "LUAS 120 m² • HUB. 0812-XXXX",
    titleColor: "#7f1d1d",
    subColor: "#27272a",
    weathered: true,
  });
  const plank = lib.makeSignBox(1.56, 0.62, 0.06, plankTex, 0.0);
  plank.position.set(0, 1.54, 0.06);
  signPost.add(plank);
  emptyLotProps.add(signPost);

  // 260 Crossed Botanical Wild Weed Tufts (fast + lush!)
  const tuftGeo = createCrossedWeedTuftGeometry();
  const weedMat = new THREE.MeshStandardMaterial({
    map: lib.wildWeedTex,
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.78,
    emissive: 0x2d4a10,
    emissiveIntensity: 0.16,
  });
  const TUFT_COUNT = 260;
  const weedsInst = new THREE.InstancedMesh(tuftGeo, weedMat, TUFT_COUNT);
  weedsInst.castShadow = true;
  weedsInst.receiveShadow = true;
  const weedData = [];
  let ws = 808;
  const wrnd = () => ((ws = (ws * 1664525 + 1013904223) >>> 0) / 4294967296);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const pal = [0x9ec466, 0xb7d47c, 0x86ab54, 0xc7cf76];
  for (let i = 0; i < TUFT_COUNT; i++) {
    let wx = 0.6 + wrnd() * 5.5;
    let wz = -7.2 + wrnd() * 8.6;
    if (Math.hypot((wx - 2.9) / 1.4, (wz + 2.0) / 1.0) < 1.1) wx = wrnd() > 0.5 ? 5.3 + wrnd() * 0.9 : 0.65 + wrnd() * 0.8;
    const scaleY = 0.62 + wrnd() * 1.05;
    const scaleXZ = 0.75 + wrnd() * 0.65;
    const rotY = wrnd() * Math.PI * 2;
    const phase = wrnd() * Math.PI * 2;
    weedData.push({ wx, wz, scaleY, scaleXZ, rotY, phase });
    dummy.position.set(wx, -0.04, wz);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(scaleXZ, scaleY, scaleXZ);
    dummy.updateMatrix();
    weedsInst.setMatrixAt(i, dummy.matrix);
    col.setHex(pal[Math.floor(wrnd() * pal.length)]);
    weedsInst.setColorAt(i, col);
  }
  weedsInst.instanceMatrix.needsUpdate = true;
  if (weedsInst.instanceColor) weedsInst.instanceColor.needsUpdate = true;
  emptyLotProps.add(weedsInst);
  world.add(emptyLotProps);

  scene.add(world);

  function updateWeeds(t) {
    if (!emptyLotProps.visible) return;
    for (let i = 0; i < weedData.length; i++) {
      const b = weedData[i];
      const sway = Math.sin(t * 2.1 + b.phase + b.wx * 0.65) * 0.06;
      dummy.position.set(b.wx, -0.04, b.wz);
      dummy.rotation.set(sway, b.rotY, sway * 0.5);
      dummy.scale.set(b.scaleXZ, b.scaleY, b.scaleXZ);
      dummy.updateMatrix();
      weedsInst.setMatrixAt(i, dummy.matrix);
    }
    weedsInst.instanceMatrix.needsUpdate = true;
  }

  return { world, emptyLotProps, updateWeeds };
}

// ==================== PROGRESSIVE CUTAWAY MAGIC HOUSE INSIDE TANAH KOSONG ====================
export function buildMagicHouse(scene, lib) {
  const root = new THREE.Group();
  // Centered on Tanah Kosong: x = 3.4, spanning x: 0.35..6.45 (w=6.1), z: -7.3..+1.95 (d=9.25)
  root.position.set(3.4, 0, 0);

  const wallClean = lib.plasterMat(lib.plasterWhite, 0.82);
  const wallAccent = lib.plasterMat(lib.plasterTeal, 0.84);
  const floorTile = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.45 });
  const woodFloor = new THREE.MeshStandardMaterial({ color: 0x9b6e44, roughness: 0.65 });
  const garageFloor = new THREE.MeshStandardMaterial({ color: 0x8a8780, roughness: 0.82 });
  const kitchenTile = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.5 });

  // ---- LAYER 1: GARASI / PARKIRAN MOBIL (Front: z = -0.6 .. +1.95) ----
  const layerGarage = new THREE.Group();
  const gSlab = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.18, 2.6), garageFloor);
  gSlab.position.set(0, 0.09, 0.68);
  layerGarage.add(gSlab);
  // Crisp white parking bay lines & yellow wheel-stop bumper
  for (const lx of [-1.45, 1.45]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 2.15), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 }));
    stripe.position.set(lx, 0.19, 0.65);
    layerGarage.add(stripe);
  }
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.16), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.5 }));
  bumper.position.set(0, 0.22, -0.25);
  layerGarage.add(bumper);
  // Carport side support pillars (canopy descends later with layerFacadeAndRoof so interior cutaway stays 100% unobstructed!)
  for (const px of [-2.85, 2.85]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.1, 0.32), wallAccent);
    col.position.set(px, 1.65, 1.82);
    layerGarage.add(col);
  }
  // Neat garage side tool rack
  const gShelf = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 1.4), lib.matIronBlack);
  gShelf.position.set(-2.6, 0.78, 0.45);
  layerGarage.add(gShelf);
  root.add(addShadows(layerGarage));

  // ---- LAYER 2: RUANG TAMU (Left) & KAMAR DADANG (Right) (Middle: z = -4.3 .. -0.6) ----
  const layerRooms = new THREE.Group();
  const rSlab = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.2, 3.75), woodFloor);
  rSlab.position.set(0, 0.1, -2.45);
  layerRooms.add(rSlab);
  // Side exterior walls & middle cutaway room divider
  for (const sx of [-2.95, 2.95]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 3.75), wallClean);
    sw.position.set(sx, 1.7, -2.45);
    layerRooms.add(sw);
  }
  // Half-height cutaway interior divider between Ruang Tamu & Kamar Dadang so BOTH interiors shine from overhead!
  const midDiv = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 3.6), wallClean);
  midDiv.position.set(0.05, 1.2, -2.45);
  layerRooms.add(midDiv);

  // RUANG TAMU (Left: x = -2.8 .. -0.1, z = -4.2 .. -0.7)
  const rug = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.03, 1.5), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.92 }));
  rug.position.set(-1.45, 0.22, -2.4);
  layerRooms.add(rug);
  // Teal L-Sofa
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.85 });
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.78), sofaMat);
  sofaBase.position.set(-1.45, 0.42, -3.55);
  layerRooms.add(sofaBase);
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.78, 0.2), sofaMat);
  sofaBack.position.set(-1.45, 0.72, -3.86);
  layerRooms.add(sofaBack);
  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 0.62), lib.matWoodWarm);
  coffeeTable.position.set(-1.45, 0.38, -2.4);
  layerRooms.add(coffeeTable);
  // TV Cabinet + Flat TV
  const tvCab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.48, 0.4), lib.matWoodDark);
  tvCab.position.set(-1.45, 0.44, -1.0);
  layerRooms.add(tvCab);
  const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.62, 0.06), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.2, metalness: 0.6 }));
  tvScreen.position.set(-1.45, 0.98, -0.95);
  layerRooms.add(tvScreen);

  // KAMAR DADANG (Right: x = +0.15 .. +2.8, z = -4.2 .. -0.7)
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.38, 2.05), lib.matWoodDark);
  bedFrame.position.set(1.85, 0.39, -2.55);
  layerRooms.add(bedFrame);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.24, 1.96), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.88 }));
  mattress.position.set(1.85, 0.66, -2.55);
  layerRooms.add(mattress);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.39, 0.26, 1.28), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.88 }));
  blanket.position.set(1.85, 0.67, -2.18);
  layerRooms.add(blanket);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.42), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.9 }));
  pillow.position.set(1.85, 0.84, -3.28);
  layerRooms.add(pillow);
  const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.95, 1.25), lib.matWoodWarm);
  wardrobe.position.set(0.55, 1.18, -3.35);
  layerRooms.add(wardrobe);
  // Soft warm interior glow during cutaway reveal (no white bloom glare!)
  const roomLight = new THREE.PointLight(0xffdf9e, 5.5, 8.5);
  roomLight.position.set(0, 2.4, -2.4);
  layerRooms.add(roomLight);
  root.add(addShadows(layerRooms));

  // ---- LAYER 3: DAPUR (Back: z = -7.25 .. -4.3) ----
  const layerKitchen = new THREE.Group();
  const kSlab = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.2, 3.0), kitchenTile);
  kSlab.position.set(0, 0.1, -5.8);
  layerKitchen.add(kSlab);
  for (const sx of [-2.95, 2.95]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 3.0), wallClean);
    sw.position.set(sx, 1.7, -5.8);
    layerKitchen.add(sw);
  }
  const backW = new THREE.Mesh(new THREE.BoxGeometry(6.1, 3.2, 0.2), wallClean);
  backW.position.set(0, 1.7, -7.2);
  layerKitchen.add(backW);
  // Kitchen Countertop + Stove + Sink + Silver Fridge + Dining Table
  const counter = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.92, 0.72), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 }));
  counter.position.set(-0.75, 0.66, -6.72);
  layerKitchen.add(counter);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.08, 0.76), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3 }));
  counterTop.position.set(-0.75, 1.15, -6.72);
  layerKitchen.add(counterTop);
  for (const bx of [-1.45, -0.95]) {
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12), lib.matIronBlack);
    burner.position.set(bx, 1.2, -6.72);
    layerKitchen.add(burner);
  }
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.95, 0.78), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.65 }));
  fridge.position.set(2.25, 1.18, -6.62);
  layerKitchen.add(fridge);
  const diningTbl = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.76, 0.85), lib.matWoodWarm);
  diningTbl.position.set(0.35, 0.58, -5.2);
  layerKitchen.add(diningTbl);
  root.add(addShadows(layerKitchen));

  // ---- LAYER 4: FRONT FACADE WALL + HINGED FRONT DOOR + PITCHED ROOF (Closes the house!) ----
  const layerFacadeAndRoof = new THREE.Group();
  // Front wall at z = -0.55 split around doorway (x = -0.55 .. +0.55, y = 0.2..2.4)
  const fwLeft = new THREE.Mesh(new THREE.BoxGeometry(2.45, 3.2, 0.22), wallClean);
  fwLeft.position.set(-1.78, 1.7, -0.55);
  layerFacadeAndRoof.add(fwLeft);
  const fwRight = new THREE.Mesh(new THREE.BoxGeometry(2.45, 3.2, 0.22), wallClean);
  fwRight.position.set(1.78, 1.7, -0.55);
  layerFacadeAndRoof.add(fwRight);
  const fwTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.9, 0.22), wallClean);
  fwTop.position.set(0, 2.85, -0.55);
  layerFacadeAndRoof.add(fwTop);
  // Front ArchViz windows flanking door
  const winL = makeWindowUnit(lib, 1.35, 1.3, true);
  winL.position.set(-1.78, 1.7, -0.42);
  layerFacadeAndRoof.add(winL);
  const winR = makeWindowUnit(lib, 1.35, 1.3, true);
  winR.position.set(1.78, 1.7, -0.42);
  layerFacadeAndRoof.add(winR);
  // Functional Hinged Front Door!
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.55, 0.2, -0.52);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.08, 2.18, 0.1), lib.matWoodDark);
  doorPanel.position.set(0.54, 1.09, 0);
  doorPivot.add(doorPanel);
  const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.2 }));
  doorKnob.position.set(0.94, 1.02, 0.08);
  doorPivot.add(doorKnob);
  layerFacadeAndRoof.add(doorPivot);
  // Carport concrete slab roof arrives together with the house roof!
  const carportCanopy = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.14, 2.55), lib.matConcreteDark);
  carportCanopy.position.set(0, 3.22, 0.72);
  layerFacadeAndRoof.add(carportCanopy);
  // Pitched Modern Roof covering the entire house!
  const roof = makeGableRoof(6.15, 7.1, 1.95, lib.matGentengSlate, wallAccent);
  roof.position.set(0, 3.25, -3.95);
  layerFacadeAndRoof.add(roof);
  // House number plaque "RUMAH DADANG"
  const numTex = createSignTexture({ bg: "#0f4c5c", border: "#facc15", title: "RUMAH DADANG", subtitle: "NO. 01", weathered: false });
  const plaque = lib.makeSignBox(1.5, 0.44, 0.08, numTex, 0.15);
  plaque.position.set(0, 2.86, -0.38);
  layerFacadeAndRoof.add(plaque);
  root.add(addShadows(layerFacadeAndRoof));

  // ---- LAYER 5: POLICE SEIZURE SIGN + YELLOW POLICE LINE TAPE + PATROL CAR ----
  const seizureGroup = new THREE.Group();
  const stateSignTex = createSignTexture({
    bg: "#991b1b",
    border: "#fde047",
    title: "DISITA NEGARA",
    subtitle: "RUMAH DIJUAL • ILEGAL",
    titleColor: "#ffffff",
    subColor: "#fef08a",
    weathered: false,
  });
  const sPost = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.95, 0.1), lib.matIronBlack);
  sPost.position.set(-2.1, 0.98, 1.75);
  seizureGroup.add(sPost);
  const sBoard = lib.makeSignBox(1.85, 0.72, 0.08, stateSignTex, 0.15);
  sBoard.position.set(-2.1, 1.72, 1.8);
  sBoard.rotation.y = 0.12;
  seizureGroup.add(sBoard);
  // Yellow-black police line tape stretched across front pillars
  const tapeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
  const tape = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.11, 0.02), tapeMat);
  tape.position.set(0, 1.25, 1.85);
  seizureGroup.add(tape);
  seizureGroup.visible = false;
  root.add(seizureGroup);

  // Police Patrol Car parked at roadside (only visible during arrest scene 78.5..92.6s)
  const patrolCar = new THREE.Group();
  patrolCar.position.set(3.2, -0.1, 6.2); // world x = 6.6, z = 6.2
  const carWhite = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.25, metalness: 0.3 });
  const carDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.4 });
  const bodyLow = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.68, 1.78), carWhite);
  bodyLow.position.y = 0.6;
  patrolCar.add(bodyLow);
  const stripePol = new THREE.Mesh(new THREE.BoxGeometry(4.12, 0.18, 1.8), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35 }));
  stripePol.position.y = 0.62;
  patrolCar.add(stripePol);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.6, 1.56), carDark);
  cabin.position.set(-0.15, 1.22, 0);
  patrolCar.add(cabin);
  for (const [wx, wz] of [[-1.3, 0.88], [1.3, 0.88], [-1.3, -0.88], [1.3, -0.88]]) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14), lib.matIronBlack);
    wh.rotation.x = Math.PI / 2;
    wh.position.set(wx, 0.32, wz);
    patrolCar.add(wh);
  }
  const sirenRed = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.5), new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.2 }));
  sirenRed.position.set(-0.15, 1.58, 0.28);
  patrolCar.add(sirenRed);
  const sirenBlue = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.5), new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 2.2 }));
  sirenBlue.position.set(-0.15, 1.58, -0.28);
  patrolCar.add(sirenBlue);
  patrolCar.visible = false;
  root.add(addShadows(patrolCar));

  scene.add(root);

  function setBuildProgress(pGarage, pRooms, pKitchen, pRoof) {
    const apply = (grp, p, dropY = false) => {
      grp.visible = p > 0.005;
      if (!grp.visible) return;
      const e = 1 - Math.pow(1 - Math.min(1, p), 3);
      if (dropY) {
        grp.position.y = (1 - e) * 4.5;
        grp.scale.set(1, 1, 1);
      } else {
        grp.position.y = 0;
        grp.scale.set(0.7 + 0.3 * e, Math.max(0.01, e), 0.7 + 0.3 * e);
      }
    };
    apply(layerGarage, pGarage, false);
    apply(layerRooms, pRooms, false);
    apply(layerKitchen, pKitchen, false);
    apply(layerFacadeAndRoof, pRoof, true);
  }

  return {
    root,
    doorPivot,
    seizureGroup,
    patrolCar,
    sirenRed,
    sirenBlue,
    setBuildProgress,
  };
}

// ==================== WORLD B: DADANG'S BEDROOM & 24-HOUR SPINNING WALL CLOCK ====================
export function buildClockBedroomWorld(scene, lib) {
  const root = new THREE.Group();
  root.position.set(120, 0, 0);

  // Warm plaster bedroom wall + baseboard + subtle bedside headboard edge
  const wallMat = lib.plasterMat(lib.plasterCream, 0.88);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.5, 6.2, 0.25), wallMat);
  backWall.position.set(0, 3.0, -1.2);
  backWall.receiveShadow = true;
  root.add(backWall);

  // Subtle decorative wall wood shelf below clock with small alarm / plant
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.12, 0.38), lib.matWoodWarm);
  shelf.position.set(0, 1.45, -0.95);
  shelf.castShadow = true;
  root.add(shelf);
  const book1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.22), new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.7 }));
  book1.position.set(-1.1, 1.69, -0.95);
  root.add(book1);
  const book2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.22), new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 }));
  book2.position.set(-0.84, 1.67, -0.95);
  root.add(book2);

  // HERO 3D WALL CLOCK (High-res procedural dial + walnut frame + independently spinning hour & minute hands!)
  const clockGroup = new THREE.Group();
  clockGroup.position.set(0, 3.15, -1.04);

  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.095, 16, 48),
    new THREE.MeshStandardMaterial({ color: 0x4b2e19, roughness: 0.42, metalness: 0.15 })
  );
  bezel.castShadow = true;
  clockGroup.add(bezel);

  // Procedural crisp 1024x1024 clock dial canvas
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#faf6ee";
  ctx.fillRect(0, 0, 1024, 1024);
  const cx = 512, cy = 512;
  // Subtle cream vignette ring
  const rg = ctx.createRadialGradient(cx, cy, 320, cx, cy, 485);
  rg.addColorStop(0, "rgba(255,252,245,0)");
  rg.addColorStop(1, "rgba(180,165,140,0.38)");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(cx, cy, 490, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHr = i % 5 === 0;
    const r0 = isHr ? 408 : 434;
    const r1 = 462;
    ctx.strokeStyle = isHr ? "#1f242d" : "#78716c";
    ctx.lineWidth = isHr ? 11 : 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.fillStyle = "#181a20";
  ctx.font = "800 84px Poppins, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let h = 1; h <= 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(h), cx + Math.cos(a) * 340, cy + Math.sin(a) * 340);
  }
  // Subtle brand mark
  ctx.fillStyle = "#6b7280";
  ctx.font = "700 32px Poppins, Arial, sans-serif";
  ctx.fillText("24 JAM", cx, cy + 160);

  const dialTex = new THREE.CanvasTexture(c);
  dialTex.colorSpace = THREE.SRGBColorSpace;
  dialTex.anisotropy = 8;

  const dial = new THREE.Mesh(
    new THREE.CircleGeometry(0.89, 48),
    new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.55 })
  );
  dial.receiveShadow = true;
  clockGroup.add(dial);

  // Hour Hand Pivot (clockwise = negative Z rotation!)
  const hourPivot = new THREE.Group();
  hourPivot.position.z = 0.03;
  const hourBar = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.52, 0.02), lib.matIronBlack);
  hourBar.position.y = 0.21;
  hourBar.castShadow = true;
  hourPivot.add(hourBar);
  clockGroup.add(hourPivot);

  // Minute Hand Pivot
  const minPivot = new THREE.Group();
  minPivot.position.z = 0.055;
  const minBar = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.72, 0.02), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 }));
  minBar.position.y = 0.31;
  minBar.castShadow = true;
  minPivot.add(minBar);
  clockGroup.add(minPivot);

  // Brass Center Pin
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 16), new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.2 }));
  hub.rotation.x = Math.PI / 2;
  hub.position.z = 0.075;
  clockGroup.add(hub);

  root.add(clockGroup);

  // Dedicated dynamic Day -> Sunset -> Night -> Dawn -> Day room light for 24-hour visual drama!
  const clockLight = new THREE.PointLight(0xffe8ba, 22, 12);
  clockLight.position.set(1.8, 4.4, 2.5);
  root.add(clockLight);

  // Subtle AM/PM indicator badge floating softly or lit color wash via clockLight
  scene.add(root);

  function updateClock24h(progress01) {
    // 0 -> 1 = 24 hours: 12:00 Noon -> 12:00 Midnight (0.5) -> 12:00 Noon (1.0)
    const p = Math.max(0, Math.min(1, progress01));
    hourPivot.rotation.z = -p * Math.PI * 4; // 2 full 12-hour sweeps!
    minPivot.rotation.z = -p * Math.PI * 48; // 24 full 60-min sweeps!

    // Day (0) -> Golden Sunset (0.25) -> Deep Blue Night (0.5) -> Dawn (0.75) -> Bright Noon (1.0)
    const dayAmount = Math.cos(p * Math.PI * 2) * 0.5 + 0.5; // 1 at noon, 0 at midnight
    const cDay = new THREE.Color(0xfff1d6);
    const cNight = new THREE.Color(0x284b8c);
    clockLight.color.lerpColors(cNight, cDay, dayAmount);
    clockLight.intensity = 10 + dayAmount * 18;
  }

  return { root, updateClock24h };
}

// ==================== WORLD C: AKI JEBUL'S DENSE FOREST HUT & GOAT PEN ====================
export function buildForestHutWorld(scene, lib) {
  const root = new THREE.Group();
  root.position.set(-120, 0, 0);

  // Mossy woodland clearing ground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 54),
    new THREE.MeshStandardMaterial({
      map: lib.earthSoil.map,
      bumpMap: lib.earthSoil.bumpMap,
      bumpScale: 0.14,
      color: 0x7b8c58,
      roughness: 0.95,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  root.add(ground);

  // Traditional Indonesian Elevated Bamboo/Wood Stilt Hut (Gubuk Tengah Hutan!)
  const hut = new THREE.Group();
  hut.position.set(-1.3, 0, -3.2);
  // Stilt posts
  for (const [sx, sz] of [[-1.6, -1.3], [1.6, -1.3], [-1.6, 1.3], [1.6, 1.3], [0, 1.3]]) {
    const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.1, 8), lib.matWoodDark);
    stilt.position.set(sx, 0.55, sz);
    hut.add(stilt);
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 3.6), lib.matWoodWarm);
  deck.position.set(0, 1.12, 0.25);
  hut.add(deck);
  // Woven bamboo walls
  const bambooWallMat = new THREE.MeshStandardMaterial({ color: 0x8f6b43, roughness: 0.92 });
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.35, 2.6), bambooWallMat);
  cabin.position.set(0, 2.35, -0.2);
  hut.add(cabin);
  const hutDoor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.75, 0.1), lib.matWoodDark);
  hutDoor.position.set(0, 2.05, 1.12);
  hut.add(hutDoor);
  // Rustic pitched thatch / rumbia roof
  const thatchMat = new THREE.MeshStandardMaterial({ color: 0x5c4a2b, roughness: 0.96 });
  const hutRoof = makeGableRoof(3.8, 3.5, 1.65, thatchMat, lib.matWoodDark);
  hutRoof.position.set(0, 3.5, 0.05);
  hut.add(hutRoof);
  // Wooden ladder steps + warm glowing hanging lantern!
  for (let s = 0; s < 3; s++) {
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.26), lib.matWoodDark);
    rung.position.set(0, 0.28 + s * 0.32, 2.2 - s * 0.22);
    hut.add(rung);
  }
  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.1, 0.26, 8),
    new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffa62b, emissiveIntensity: 2.2 })
  );
  lantern.position.set(1.25, 2.75, 1.65);
  hut.add(lantern);
  const lanternLight = new THREE.PointLight(0xffa940, 18, 11);
  lanternLight.position.set(1.25, 2.7, 1.75);
  hut.add(lanternLight);
  root.add(addShadows(hut));

  // Wooden Fenced Goat Pen (Kandang Kambing) right in front-right of hut (local x: -1.4..+3.2, z: -0.4..+3.6)
  const pen = new THREE.Group();
  pen.position.set(0.9, 0, 1.4);
  // Hay/straw bedding patch inside pen
  const hay = new THREE.Mesh(
    new THREE.BoxGeometry(4.3, 0.06, 3.6),
    new THREE.MeshStandardMaterial({ color: 0xb6954c, roughness: 0.96 })
  );
  hay.position.y = 0.03;
  hay.receiveShadow = true;
  pen.add(hay);
  // Rustic fence posts & double rails along all 4 sides (lower in front so goats are super clear!)
  const fencePts = [
    [-2.2, -1.85], [-0.7, -1.85], [0.8, -1.85], [2.2, -1.85],
    [-2.2, 1.85], [-0.7, 1.85], [0.8, 1.85], [2.2, 1.85],
    [-2.2, 0.0], [2.2, 0.0],
  ];
  for (const [fx, fz] of fencePts) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.05, 6), lib.matWoodDark);
    p.position.set(fx, 0.52, fz);
    pen.add(p);
  }
  for (const ry of [0.38, 0.78]) {
    // Back & front horizontal rails
    for (const fz of [-1.85, 1.85]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.07, 0.06), lib.matWoodWarm);
      r.position.set(0, ry, fz);
      pen.add(r);
    }
    // Left & right rails
    for (const fx of [-2.2, 2.2]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 3.75), lib.matWoodWarm);
      r.position.set(fx, ry, 0);
      pen.add(r);
    }
  }
  root.add(addShadows(pen));

  // Dense Surrounding Tropical Forest (24 multi-layered leafy trees enveloping every horizon!)
  const treeCoords = [
    [-6.2, -6.5, 1.55], [-2.5, -7.8, 1.7], [1.6, -7.2, 1.65], [4.6, -5.8, 1.65],
    [7.2, -4.6, 1.75], [3.6, -3.8, 1.5], [5.8, -1.6, 1.6], [8.2, -1.2, 1.75],
    [-7.5, -2.0, 1.45], [-7.2, 2.8, 1.4], [6.4, 2.5, 1.45],
    [-5.0, -9.8, 1.9], [0.0, -10.5, 2.0], [4.4, -9.2, 1.95], [8.8, -8.0, 2.0],
    [-9.2, -5.5, 1.75], [10.2, -4.5, 1.85], [-5.2, 6.8, 1.35], [5.2, 6.5, 1.3],
  ];
  treeCoords.forEach(([tx, tz, sc], idx) => {
    root.add(lib.makeTropicalTree(tx, tz, sc, 200 + idx * 7, 56));
  });

  // Forest undergrowth weed tufts around pen & hut base
  const tuftGeo = createCrossedWeedTuftGeometry();
  const weedMat = new THREE.MeshStandardMaterial({
    map: lib.wildWeedTex,
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.8,
    emissive: 0x264210,
    emissiveIntensity: 0.16,
  });
  const forestWeeds = new THREE.InstancedMesh(tuftGeo, weedMat, 140);
  const d = new THREE.Object3D();
  let fs = 515;
  const frnd = () => ((fs = (fs * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 140; i++) {
    const ang = frnd() * Math.PI * 2;
    const rad = 3.2 + frnd() * 6.5;
    d.position.set(Math.cos(ang) * rad, -0.02, Math.sin(ang) * rad - 0.8);
    d.rotation.set(0, frnd() * Math.PI * 2, 0);
    const sc = 0.8 + frnd() * 1.1;
    d.scale.set(sc, sc * (0.8 + frnd() * 0.6), sc);
    d.updateMatrix();
    forestWeeds.setMatrixAt(i, d.matrix);
  }
  forestWeeds.instanceMatrix.needsUpdate = true;
  root.add(forestWeeds);

  scene.add(root);
  return { root };
}

// ==================== CGI / VFX MYSTICAL SPELL RINGS & FLOATING ORBS ====================
export function createMagicSpellVFX(scene) {
  const group = new THREE.Group();
  group.visible = false;

  const ringMat1 = new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
  const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85, side: THREE.DoubleSide });

  const outerRing = new THREE.Mesh(new THREE.RingGeometry(2.5, 2.75, 48), ringMat1);
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.08;
  group.add(outerRing);

  const innerRing = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.66, 36), ringMat2);
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.1;
  group.add(innerRing);

  // Rising glowing spell orbs (InstancedMesh for crisp GPU speed!)
  const ORB_COUNT = 44;
  const orbGeo = new THREE.SphereGeometry(0.085, 8, 8);
  const orbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const orbs = new THREE.InstancedMesh(orbGeo, orbMat, ORB_COUNT);
  const orbSeeds = [];
  for (let i = 0; i < ORB_COUNT; i++) {
    orbSeeds.push({
      ang: (i / ORB_COUNT) * Math.PI * 2,
      rad: 0.8 + (i % 7) * 0.35,
      speed: 0.9 + (i % 5) * 0.28,
      phase: i * 0.63,
    });
  }
  const orbCol = new THREE.Color();
  for (let i = 0; i < ORB_COUNT; i++) {
    orbCol.setHex(i % 2 === 0 ? 0xfde047 : 0xd8b4fe);
    orbs.setColorAt(i, orbCol);
  }
  if (orbs.instanceColor) orbs.instanceColor.needsUpdate = true;
  group.add(orbs);

  const spellLight = new THREE.PointLight(0xd946ef, 24, 14);
  spellLight.position.y = 2.0;
  group.add(spellLight);

  scene.add(group);
  const dummy = new THREE.Object3D();

  function update(t, active, posX, posY, posZ, scale = 1.0, intensity = 1.0) {
    group.visible = active && intensity > 0.02;
    if (!group.visible) return;
    group.position.set(posX, posY, posZ);
    group.scale.setScalar(scale);

    outerRing.rotation.z = t * 1.6;
    innerRing.rotation.z = -t * 2.4;
    ringMat1.opacity = 0.68 * intensity;
    ringMat2.opacity = 0.82 * intensity;
    spellLight.intensity = 9 * intensity * (0.85 + Math.sin(t * 14) * 0.15);

    for (let i = 0; i < ORB_COUNT; i++) {
      const s = orbSeeds[i];
      const h = ((t * s.speed + s.phase) % 3.8);
      const a = s.ang + t * 1.4;
      dummy.position.set(Math.cos(a) * s.rad, h, Math.sin(a) * s.rad);
      const sc = Math.sin((h / 3.8) * Math.PI) * (0.7 + 0.5 * intensity);
      dummy.scale.setScalar(Math.max(0.01, sc));
      dummy.updateMatrix();
      orbs.setMatrixAt(i, dummy.matrix);
    }
    orbs.instanceMatrix.needsUpdate = true;
  }

  return { group, update };
}

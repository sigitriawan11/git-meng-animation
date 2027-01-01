/**
 * CharacterBlocky3D.js — True 3D Modular Chibi Blocky Beveled Character System (Three.js r188)
 *
 * Features:
 * - 100% Volumetric 3D Beveled Vinyl-Toy Proportions (~1.85m tall — drop-in compatible with EP01–EP03 worlds!)
 * - Articulated Hierarchical Joints: Pelvis, Torso, Neck/Head, Shoulders, Elbows, Hips, Knees, Ankles
 * - 8 Crisp Comedy Expressions + Deterministic Auto-Blink
 * - Modular PBR Catalog: 8 Sculpted 3D Hairstyles, 10 Indonesian Tops, 8 Bottoms (Sarung/Pants/Shorts/Skirt),
 *   4 Footwear Styles, Multi-Slot 3D Accessories, 6 3D Handheld Props
 * - 10 Silky Procedural 3D Animations + Clean Binary .GLB Export (via GLTFExporter)
 */

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";

import {
  BOTTOMS_CATALOG,
  FACE_LIST,
  SHOES_CATALOG,
  SKIN_TONES,
  TOPS_CATALOG,
  getBottomTexture,
  getFabricBumpTexture,
  getFaceTexture,
  getTopTextures,
} from "./blocky_textures.js";

import {
  EXTRA_ACC_CATALOG,
  EYEWEAR_CATALOG,
  HAIR_CATALOG,
  HAT_CATALOG,
  PROP_CATALOG,
  buildBackpack3D,
  buildEyewear3D,
  buildFoot3D,
  buildHair3D,
  buildHandProp3D,
  buildHat3D,
  buildMustache3D,
  buildTie3D,
} from "./blocky_parts.js";

export {
  BOTTOMS_CATALOG,
  EXTRA_ACC_CATALOG,
  EYEWEAR_CATALOG,
  FACE_LIST,
  HAIR_CATALOG,
  HAT_CATALOG,
  PROP_CATALOG,
  SHOES_CATALOG,
  SKIN_TONES,
  TOPS_CATALOG,
};

export const ANIMATION_LIST = [
  { id: "idle", label: "Idle Santuy" },
  { id: "walk", label: "Jalan (Walk)" },
  { id: "run", label: "Lari (Run)" },
  { id: "wave", label: "Sapa / Melambai" },
  { id: "jump_cheer", label: "Lompat Senang" },
  { id: "shocked", label: "Kaget Panik" },
  { id: "think", label: "Mikir / Bingung" },
  { id: "work", label: "Kerja / Ayun Prop" },
  { id: "dance", label: "Joget Komedi" },
  { id: "sit", label: "Duduk Santai" },
];

export const BLOCKY_PRESETS = {
  dadang: {
    name: "Si Dadang (Santuy)",
    skin: "warm_tan",
    face: "senang",
    hair: "jambul_tsunami",
    top: "kaos_santuy_toska",
    bottom: "sarung_tenun_ikat",
    shoes: "sandal_kulit",
    hat: "none",
    eyewear: "none",
    extras: [],
    prop: "none",
    anim: "idle",
  },
  pekerja_proyek: {
    name: "Mandor Proyek",
    skin: "sawo_matang",
    face: "smirk",
    hair: "rambut_rapi_belah",
    top: "rompi_proyek_oranye",
    bottom: "celana_kargo_army",
    shoes: "sepatu_boot_proyek",
    hat: "helm_proyek_kuning",
    eyewear: "none",
    extras: [],
    prop: "palu_proyek",
    anim: "work",
  },
  bos_ceo: {
    name: "Dadang CEO",
    skin: "warm_tan",
    face: "smirk",
    hair: "jambul_tsunami",
    top: "jas_hitam_formal",
    bottom: "celana_bahan_hitam",
    shoes: "pantofel_hitam",
    hat: "none",
    eyewear: "kacamata_hitam_gaul",
    extras: ["dasi_merah"],
    prop: "koper_bos",
    anim: "walk",
  },
  bang_ojol: {
    name: "Bang Ojol",
    skin: "sawo_matang",
    face: "senang",
    hair: "landak_spiky",
    top: "jaket_ojol_hijau",
    bottom: "jeans_biru_klasik",
    shoes: "sneakers_putih",
    hat: "helm_ojol_hijau",
    eyewear: "none",
    extras: ["tas_ransel"],
    prop: "smartphone",
    anim: "wave",
  },
  pak_pejabat: {
    name: "Pejabat Peresmian",
    skin: "fair_warm",
    face: "senang",
    hair: "botak_3_helai",
    top: "batik_kawung",
    bottom: "celana_bahan_hitam",
    shoes: "pantofel_hitam",
    hat: "peci_hitam",
    eyewear: "kacamata_bulat",
    extras: ["kumis_melintir"],
    prop: "mikrofon",
    anim: "idle",
  },
  ibu_warga: {
    name: "Ibu Komplek",
    skin: "fair_warm",
    face: "julid",
    hair: "bob_rapi",
    top: "daster_bunga_kuning",
    bottom: "rok_lipit_mocca",
    shoes: "sandal_kulit",
    hat: "none",
    eyewear: "none",
    extras: [],
    prop: "es_teh_cup",
    anim: "think",
  },
};

function createContactShadowTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, "rgba(0,0,0,0.52)");
  g.addColorStop(0.6, "rgba(0,0,0,0.22)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
}

function clearGroup(g) {
  while (g.children.length > 0) {
    g.remove(g.children[0]);
  }
}

function enableShadows(obj) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  return obj;
}

/**
 * Builds the signature sculpted Chibi Blocky Vinyl-Toy C-Grip Hand (thumb + curved blocky fingers!).
 */
function buildBlockyHand(side, skinMat) {
  const g = new THREE.Group();
  g.name = side < 0 ? "Hand_L" : "Hand_R";
  // Wrist & rounded blocky palm
  const palm = new THREE.Mesh(new RoundedBoxGeometry(0.115, 0.11, 0.125, 3, 0.032), skinMat);
  palm.position.set(0, -0.04, 0);
  g.add(palm);

  // Outer curled blocky finger block forming C-grip
  const fingers = new THREE.Mesh(new RoundedBoxGeometry(0.055, 0.115, 0.115, 3, 0.022), skinMat);
  fingers.position.set(side * 0.052, -0.105, 0.008);
  fingers.rotation.z = side * -0.26;
  g.add(fingers);

  // Inner opposable thumb nub
  const thumb = new THREE.Mesh(new RoundedBoxGeometry(0.052, 0.088, 0.068, 3, 0.02), skinMat);
  thumb.position.set(side * -0.048, -0.092, 0.032);
  thumb.rotation.z = side * 0.36;
  g.add(thumb);

  return enableShadows(g);
}

export class CharacterBlocky3D {
  constructor(initialConfig = {}, { showContactShadow = true } = {}) {
    this.config = {
      ...BLOCKY_PRESETS.dadang,
      ...initialConfig,
      extras: [...(initialConfig.extras || BLOCKY_PRESETS.dadang.extras)],
    };

    this.autoBlink = true;
    this._lastBlinkState = false;

    // Outer root (position/rotation in world)
    this.group = new THREE.Group();
    this.group.name = "CharacterBlocky3D";

    // Export root holds pure 3D character hierarchy (excludes ground contact shadow plane!)
    this.exportRoot = new THREE.Group();
    this.exportRoot.name = "BlockyCharacterMesh";
    this.group.add(this.exportRoot);

    // Optional soft ground contact shadow
    if (showContactShadow) {
      this.contactShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 0.72),
        new THREE.MeshBasicMaterial({
          map: createContactShadowTexture(),
          transparent: true,
          depthWrite: false,
          opacity: 0.75,
        })
      );
      this.contactShadow.rotation.x = -Math.PI / 2;
      this.contactShadow.position.y = 0.005;
      this.group.add(this.contactShadow);
    }

    // Shared materials updated dynamically when config changes
    this.fabricBump = getFabricBumpTexture();
    this.skinMat = new THREE.MeshStandardMaterial({
      color: 0xf2c197,
      roughness: 0.48,
      metalness: 0.02,
    });
    this.jointMat = new THREE.MeshStandardMaterial({
      color: 0xdba47a,
      roughness: 0.52,
      metalness: 0.04,
    });
    this.topBodyMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      bumpMap: this.fabricBump,
      bumpScale: 0.008,
      roughness: 0.72,
      metalness: 0.04,
    });
    this.topFrontMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      bumpMap: this.fabricBump,
      bumpScale: 0.006,
      roughness: 0.68,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    this.sleeveMat = new THREE.MeshStandardMaterial({
      color: 0x15919b,
      bumpMap: this.fabricBump,
      bumpScale: 0.008,
      roughness: 0.72,
      metalness: 0.04,
    });
    this.bottomMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      bumpMap: this.fabricBump,
      bumpScale: 0.01,
      roughness: 0.78,
      metalness: 0.03,
    });
    this.faceMat = new THREE.MeshStandardMaterial({
      map: getFaceTexture(this.config.face, false),
      transparent: true,
      alphaTest: 0.04,
      roughness: 0.42,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });

    this.pivots = {};
    this.mounts = {};
    this._limbMeshes = {};

    this._buildRig();
    this.applyConfig(this.config);
  }

  _buildRig() {
    // 1. Body Root & Pelvis (Pelvis rests at y = 0.58 so articulated legs + shoes touch y = 0.00!)
    const pelvis = new THREE.Group();
    pelvis.name = "Pelvis";
    pelvis.position.set(0, 0.58, 0);
    this.exportRoot.add(pelvis);
    this.pivots.pelvis = pelvis;

    const pelvisBlock = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.16, 0.31, 4, 0.045), this.bottomMat);
    pelvisBlock.position.y = 0.02;
    pelvis.add(pelvisBlock);

    // Sarung / Skirt 3D Wrap Mount (visible when bottom style is sarung or skirt!)
    const sarungMount = new THREE.Group();
    sarungMount.name = "SarungWrapMount";
    pelvis.add(sarungMount);
    this.mounts.sarung = sarungMount;

    // 2. Articulated Legs (Left = -X, Right = +X)
    for (const [key, side] of [["L", -1], ["R", 1]]) {
      const hip = new THREE.Group();
      hip.name = `Hip_${key}`;
      hip.position.set(side * 0.145, 0.0, 0);
      pelvis.add(hip);
      this.pivots[`hip${key}`] = hip;

      const thigh = new THREE.Mesh(new RoundedBoxGeometry(0.195, 0.22, 0.22, 4, 0.042), this.bottomMat);
      thigh.position.y = -0.11;
      hip.add(thigh);

      // Articulated Knee Hinge Pivot (y = -0.22 from hip -> world 0.36)
      const knee = new THREE.Group();
      knee.name = `Knee_${key}`;
      knee.position.set(0, -0.22, 0);
      hip.add(knee);
      this.pivots[`knee${key}`] = knee;

      const kneeRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.14, 12), this.jointMat);
      kneeRoller.rotation.z = Math.PI / 2;
      knee.add(kneeRoller);

      const shin = new THREE.Mesh(new RoundedBoxGeometry(0.178, 0.22, 0.2, 4, 0.038), this.bottomMat);
      shin.position.y = -0.11;
      knee.add(shin);

      // Foot Mount (y = -0.36 from knee -> foot bottom at 0.58 - 0.22 - 0.36 = 0.00!)
      const footPivot = new THREE.Group();
      footPivot.name = `FootPivot_${key}`;
      footPivot.position.set(0, -0.36, 0);
      knee.add(footPivot);
      this.pivots[`foot${key}`] = footPivot;
      this.mounts[`foot${key}`] = footPivot;

      this._limbMeshes[`thigh${key}`] = thigh;
      this._limbMeshes[`shin${key}`] = shin;
    }

    // 3. Torso (Chunky Beveled Vinyl-Toy Block, y = 0.04..0.52 relative to pelvis -> world 0.62..1.10)
    const torso = new THREE.Group();
    torso.name = "Torso";
    torso.position.set(0, 0.04, 0);
    pelvis.add(torso);
    this.pivots.torso = torso;

    const torsoBody = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.48, 0.34, 5, 0.068), this.topBodyMat);
    torsoBody.position.y = 0.25;
    torso.add(torsoBody);

    // Flush crisp front chest graphic panel (displays "SANTUY", suit lapels, vest zipper, etc. ONLY on front!)
    const torsoFront = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.4), this.topFrontMat);
    torsoFront.position.set(0, 0.255, 0.172);
    torso.add(torsoFront);

    // Subtle neck collar ring
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.155, 0.055, 16), this.sleeveMat);
    collar.position.y = 0.495;
    torso.add(collar);

    // Torso Accessories Mount (Tie, Backpack)
    const torsoAccMount = new THREE.Group();
    torsoAccMount.name = "TorsoAccMount";
    torso.add(torsoAccMount);
    this.mounts.torsoAcc = torsoAccMount;

    // 4. Articulated 2-Segment Arms (Shoulders + Vinyl-Toy Beveled Elbows + C-Grip Hands!)
    for (const [key, side] of [["L", -1], ["R", 1]]) {
      const shoulder = new THREE.Group();
      shoulder.name = `Shoulder_${key}`;
      shoulder.position.set(side * 0.345, 0.41, 0);
      torso.add(shoulder);
      this.pivots[`shoulder${key}`] = shoulder;

      // Chunky angled short-sleeve cap matching Column A!
      const sleeveCap = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.17, 0.21, 4, 0.045), this.sleeveMat);
      sleeveCap.position.set(side * 0.015, -0.025, 0);
      sleeveCap.rotation.z = side * 0.18;
      shoulder.add(sleeveCap);

      // Upper arm segment
      const upperArm = new THREE.Mesh(new RoundedBoxGeometry(0.135, 0.19, 0.145, 4, 0.036), this.skinMat);
      upperArm.position.set(side * 0.028, -0.145, 0);
      shoulder.add(upperArm);

      // Articulated Beveled Vinyl-Toy Elbow Hinge!
      const elbow = new THREE.Group();
      elbow.name = `Elbow_${key}`;
      elbow.position.set(side * 0.028, -0.255, 0);
      shoulder.add(elbow);
      this.pivots[`elbow${key}`] = elbow;

      const elbowJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.125, 12), this.jointMat);
      elbowJoint.rotation.z = Math.PI / 2;
      elbow.add(elbowJoint);

      const forearm = new THREE.Mesh(new RoundedBoxGeometry(0.128, 0.175, 0.138, 4, 0.034), this.skinMat);
      forearm.position.set(0, -0.095, 0);
      elbow.add(forearm);

      const hand = buildBlockyHand(side, this.skinMat);
      hand.position.set(0, -0.195, 0);
      elbow.add(hand);

      if (key === "R") {
        const propSocket = new THREE.Group();
        propSocket.name = "RightHandPropSocket";
        propSocket.position.set(0.01, -0.095, 0.035);
        hand.add(propSocket);
        this.mounts.handProp = propSocket;
      }

      this._limbMeshes[`upperArm${key}`] = upperArm;
      this._limbMeshes[`forearm${key}`] = forearm;
    }

    // 5. Expressive Beveled Cubic Vinyl-Toy Head + Side Ears + Crisp Front Face Plane!
    const head = new THREE.Group();
    head.name = "Head";
    head.position.set(0, 0.51, 0);
    torso.add(head);
    this.pivots.head = head;

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.115, 0.11, 14), this.skinMat);
    neck.position.y = 0.03;
    head.add(neck);

    // Signature Chibi Beveled Cubic Head (0.64 x 0.56 x 0.54, generous 0.11 chamfer!)
    const headBox = new THREE.Mesh(new RoundedBoxGeometry(0.64, 0.56, 0.54, 5, 0.11), this.skinMat);
    headBox.name = "HeadSkull";
    headBox.position.y = 0.3;
    head.add(headBox);

    // Cute rounded blocky ears on both sides!
    for (const sx of [-0.33, 0.33]) {
      const ear = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.16, 0.13, 3, 0.038), this.skinMat);
      ear.position.set(sx, 0.275, -0.01);
      head.add(ear);
    }

    // Sharp 2D Comedy Face Overlay (supports 8 expressions + automatic eye blink!)
    const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.49), this.faceMat);
    facePlane.name = "FaceExpression";
    facePlane.position.set(0, 0.285, 0.273);
    head.add(facePlane);
    this.faceMesh = facePlane;

    // Head Mounts (Hair, Hat, Eyewear, Mustache)
    this.mounts.hair = new THREE.Group();
    this.mounts.hat = new THREE.Group();
    this.mounts.eyewear = new THREE.Group();
    this.mounts.mustache = new THREE.Group();
    head.add(this.mounts.hair, this.mounts.hat, this.mounts.eyewear, this.mounts.mustache);

    enableShadows(this.exportRoot);
  }

  _rebuildSarungWrap(style) {
    clearGroup(this.mounts.sarung);
    if (style !== "sarung" && style !== "skirt") return;

    if (style === "sarung") {
      // Authentic Chibi Blocky Woven Sarung with rolled waistband & crisp front overlapping pleat (matches Column A!)
      const wrap = new THREE.Mesh(new RoundedBoxGeometry(0.57, 0.42, 0.37, 4, 0.052), this.bottomMat);
      wrap.position.set(0, -0.15, 0);
      this.mounts.sarung.add(wrap);

      // Rolled waistband fold ("lipatan pinggang sarung")
      const roll = new THREE.Mesh(new RoundedBoxGeometry(0.59, 0.085, 0.39, 3, 0.035), this.bottomMat);
      roll.position.set(0, 0.05, 0);
      this.mounts.sarung.add(roll);

      // Crisp vertical front overlapping pleat panel
      const pleat = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.41, 0.045, 3, 0.015), this.bottomMat);
      pleat.position.set(0.06, -0.15, 0.185);
      this.mounts.sarung.add(pleat);
    } else {
      // Tapered pleated skirt
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.4, 16), this.bottomMat);
      skirt.position.set(0, -0.14, 0);
      skirt.scale.set(1.06, 1.0, 0.72);
      this.mounts.sarung.add(skirt);
    }
    enableShadows(this.mounts.sarung);
  }

  applyConfig(partial = {}) {
    this.config = {
      ...this.config,
      ...partial,
      extras: partial.extras !== undefined ? [...partial.extras] : this.config.extras,
    };

    // 1. Skin Tone
    const skinEntry = SKIN_TONES.find((s) => s.id === this.config.skin) || SKIN_TONES[0];
    this.skinMat.color.set(skinEntry.hex);
    this.jointMat.color.set(skinEntry.hex).multiplyScalar(0.88);

    // 2. Face Expression
    this.setFace(this.config.face, false);

    // 3. Top Outfit (Front + Side/Back + Short/Long Sleeves!)
    const topEntry = TOPS_CATALOG.find((t) => t.id === this.config.top) || TOPS_CATALOG[0];
    const topTex = getTopTextures(topEntry.id);
    this.topFrontMat.map = topTex.front;
    this.topFrontMat.needsUpdate = true;
    this.topBodyMat.map = topTex.side;
    this.topBodyMat.needsUpdate = true;
    this.sleeveMat.color.set(topEntry.sleeveHex);

    const armMat = topEntry.shortSleeve ? this.skinMat : this.sleeveMat;
    this._limbMeshes.upperArmL.material = armMat;
    this._limbMeshes.upperArmR.material = armMat;
    this._limbMeshes.forearmL.material = armMat;
    this._limbMeshes.forearmR.material = armMat;

    // 4. Bottom Outfit (Sarung / Pants / Shorts / Skirt!)
    const botEntry = BOTTOMS_CATALOG.find((b) => b.id === this.config.bottom) || BOTTOMS_CATALOG[0];
    this.bottomMat.map = getBottomTexture(botEntry.id);
    this.bottomMat.needsUpdate = true;

    const showBareShin = botEntry.style === "shorts" || botEntry.style === "sarung" || botEntry.style === "skirt";
    this._limbMeshes.thighL.material = botEntry.style === "sarung" || botEntry.style === "skirt" ? this.skinMat : this.bottomMat;
    this._limbMeshes.thighR.material = botEntry.style === "sarung" || botEntry.style === "skirt" ? this.skinMat : this.bottomMat;
    this._limbMeshes.shinL.material = showBareShin ? this.skinMat : this.bottomMat;
    this._limbMeshes.shinR.material = showBareShin ? this.skinMat : this.bottomMat;
    this._rebuildSarungWrap(botEntry.style);

    // 5. Footwear
    for (const key of ["L", "R"]) {
      clearGroup(this.mounts[`foot${key}`]);
      this.mounts[`foot${key}`].add(buildFoot3D(this.config.shoes, this.skinMat));
    }

    // 6 & 7. Hat / Helmet + Sculpted 3D Hair (compact hair under hats/helmets so zero dome clipping!)
    clearGroup(this.mounts.hat);
    const hasHat = this.config.hat && this.config.hat !== "none";
    if (hasHat) {
      this.mounts.hat.add(buildHat3D(this.config.hat));
    }
    clearGroup(this.mounts.hair);
    this.mounts.hair.add(buildHair3D(this.config.hair, undefined, Boolean(hasHat)));
    this.mounts.hair.visible = true;

    // 8. Eyewear
    clearGroup(this.mounts.eyewear);
    if (this.config.eyewear && this.config.eyewear !== "none") {
      this.mounts.eyewear.add(buildEyewear3D(this.config.eyewear));
    }

    // 9. Extra Accessories (Mustache, Tie, Backpack)
    clearGroup(this.mounts.mustache);
    clearGroup(this.mounts.torsoAcc);
    const extras = new Set(this.config.extras || []);
    if (extras.has("kumis_melintir")) this.mounts.mustache.add(buildMustache3D());
    if (extras.has("dasi_merah")) this.mounts.torsoAcc.add(buildTie3D());
    if (extras.has("tas_ransel")) this.mounts.torsoAcc.add(buildBackpack3D());

    // 10. Handheld 3D Prop
    clearGroup(this.mounts.handProp);
    if (this.config.prop && this.config.prop !== "none") {
      this.mounts.handProp.add(buildHandProp3D(this.config.prop));
    }
  }

  setFace(expression, blinking = false) {
    this.config.face = expression;
    this._lastBlinkState = blinking;
    this.faceMat.map = getFaceTexture(expression, blinking);
    this.faceMat.needsUpdate = true;
  }

  /**
   * Smooth 3D Articulated Procedural Animation (10 Modes + Deterministic Auto-Blink!).
   */
  animate(t, mode = this.config.anim || "idle", phaseOffset = 0) {
    const tt = t + phaseOffset;

    // Deterministic natural auto-blink every 3.4 seconds (duration 0.13s)
    if (this.autoBlink) {
      const cycle = ((tt % 3.4) + 3.4) % 3.4;
      const shouldBlink = cycle > 3.24 && cycle < 3.37;
      if (shouldBlink !== this._lastBlinkState) {
        this.setFace(this.config.face, shouldBlink);
      }
    }

    const { pelvis, torso, head, shoulderL, shoulderR, elbowL, elbowR, hipL, hipR, kneeL, kneeR, footL, footR } = this.pivots;

    // Reset neutral grounded pose (shoulderL -Z flares outward left, shoulderR +Z flares outward right!)
    pelvis.position.set(0, 0.58, 0);
    pelvis.rotation.set(0, 0, 0);
    pelvis.scale.set(1, 1, 1);
    torso.rotation.set(0, 0, 0);
    head.rotation.set(0, 0, 0);
    shoulderL.rotation.set(0, 0, -0.14);
    shoulderR.rotation.set(0, 0, 0.14);
    elbowL.rotation.set(-0.18, 0, 0);
    elbowR.rotation.set(-0.18, 0, 0);
    hipL.rotation.set(0, 0, 0);
    hipR.rotation.set(0, 0, 0);
    kneeL.rotation.set(0, 0, 0);
    kneeR.rotation.set(0, 0, 0);
    footL.rotation.set(0, 0, 0);
    footR.rotation.set(0, 0, 0);
    if (this.contactShadow) this.contactShadow.scale.setScalar(1.0);

    const hasSarung = this.config.bottom === "sarung_tenun_ikat" || this.config.bottom === "sarung_hijau_wadimor";
    const legLimit = hasSarung ? 0.42 : 1.0;

    if (mode === "idle") {
      const b = Math.sin(tt * 2.5);
      pelvis.position.y = 0.58 + b * 0.012;
      torso.rotation.x = b * 0.025;
      head.rotation.y = Math.sin(tt * 1.1) * 0.12;
      head.rotation.z = Math.sin(tt * 1.6) * 0.04;
      shoulderL.rotation.x = Math.sin(tt * 2.5) * 0.06;
      shoulderR.rotation.x = -Math.sin(tt * 2.5) * 0.06;
      elbowL.rotation.x = -0.22 - b * 0.04;
      elbowR.rotation.x = -0.22 + b * 0.04;
    } else if (mode === "walk") {
      const w = tt * 5.8;
      const s = Math.sin(w);
      const bob = Math.abs(Math.cos(w)) * 0.042;
      pelvis.position.y = 0.58 + bob;
      pelvis.rotation.y = s * 0.1;
      torso.rotation.y = -s * 0.12;
      torso.rotation.x = 0.06;
      head.rotation.y = s * 0.06;

      hipL.rotation.x = s * 0.58 * legLimit;
      hipR.rotation.x = -s * 0.58 * legLimit;
      kneeL.rotation.x = Math.max(0, -Math.cos(w)) * 0.65 * legLimit;
      kneeR.rotation.x = Math.max(0, Math.cos(w)) * 0.65 * legLimit;

      shoulderL.rotation.x = -s * 0.55;
      shoulderR.rotation.x = s * 0.55;
      elbowL.rotation.x = -0.25 - Math.max(0, s) * 0.4;
      elbowR.rotation.x = -0.25 - Math.max(0, -s) * 0.4;
    } else if (mode === "run") {
      const w = tt * 10.5;
      const s = Math.sin(w);
      const bob = Math.abs(Math.cos(w)) * 0.085;
      pelvis.position.y = 0.56 + bob;
      pelvis.rotation.y = s * 0.16;
      torso.rotation.x = 0.24;
      torso.rotation.y = -s * 0.18;
      head.rotation.x = -0.16;

      hipL.rotation.x = s * 0.85 * legLimit;
      hipR.rotation.x = -s * 0.85 * legLimit;
      kneeL.rotation.x = Math.max(0.1, -Math.cos(w) + 0.35) * 0.85 * legLimit;
      kneeR.rotation.x = Math.max(0.1, Math.cos(w) + 0.35) * 0.85 * legLimit;

      shoulderL.rotation.x = -s * 0.95;
      shoulderR.rotation.x = s * 0.95;
      elbowL.rotation.x = -1.1;
      elbowR.rotation.x = -1.1;
    } else if (mode === "wave") {
      // Friendly right arm raised OUTWARD & UPWARD (+Z on +X shoulder!) with joyful hand wave!
      const b = Math.sin(tt * 3.0);
      pelvis.position.y = 0.58 + b * 0.014;
      torso.rotation.z = -0.05;
      head.rotation.z = 0.09 + Math.sin(tt * 3.0) * 0.04;
      shoulderR.rotation.z = 2.38;
      shoulderR.rotation.x = -0.18;
      elbowR.rotation.z = Math.sin(tt * 10.0) * 0.35;
      elbowR.rotation.x = -0.25;
      shoulderL.rotation.z = -0.24;
      elbowL.rotation.x = -0.32;
    } else if (mode === "jump_cheer") {
      // Both arms raised wide OUTWARD & UPWARD in joyous celebration!
      const hop = Math.abs(Math.sin(tt * 6.2));
      pelvis.position.y = 0.58 + hop * 0.24;
      pelvis.scale.set(1 - hop * 0.04, 1 + hop * 0.05, 1 - hop * 0.04);
      if (this.contactShadow) this.contactShadow.scale.setScalar(1 - hop * 0.28);
      shoulderL.rotation.z = -2.35 - hop * 0.26;
      shoulderR.rotation.z = 2.35 + hop * 0.26;
      elbowL.rotation.x = -0.22;
      elbowR.rotation.x = -0.22;
      hipL.rotation.x = -hop * 0.35 * legLimit;
      hipR.rotation.x = -hop * 0.35 * legLimit;
      kneeL.rotation.x = hop * 0.55 * legLimit;
      kneeR.rotation.x = hop * 0.55 * legLimit;
      head.rotation.x = -0.1;
    } else if (mode === "shocked") {
      const vib = Math.sin(tt * 38.0);
      pelvis.position.y = 0.6 + Math.abs(Math.sin(tt * 14.0)) * 0.045;
      torso.rotation.x = -0.1;
      torso.rotation.z = vib * 0.035;
      head.rotation.z = -vib * 0.06;
      shoulderL.rotation.x = -1.65;
      shoulderL.rotation.z = -0.45;
      elbowL.rotation.x = -1.05;
      shoulderR.rotation.x = -1.65;
      shoulderR.rotation.z = 0.45;
      elbowR.rotation.x = -1.05;
    } else if (mode === "think") {
      const sw = Math.sin(tt * 2.0);
      pelvis.position.y = 0.58 + sw * 0.008;
      head.rotation.z = 0.14 + sw * 0.04;
      head.rotation.y = 0.14;
      shoulderR.rotation.x = -1.2;
      shoulderR.rotation.z = 0.18;
      elbowR.rotation.x = -1.25;
      shoulderL.rotation.x = -0.32;
      shoulderL.rotation.z = -0.22;
      elbowL.rotation.x = -0.82;
    } else if (mode === "work") {
      const swing = Math.sin(tt * 7.8);
      torso.rotation.x = 0.14 + swing * 0.08;
      head.rotation.x = 0.12;
      shoulderR.rotation.x = -1.35 + swing * 0.85;
      shoulderR.rotation.z = 0.18;
      elbowR.rotation.x = -0.55 - Math.max(0, -swing) * 0.45;
      shoulderL.rotation.x = -0.45;
      shoulderL.rotation.z = -0.22;
      elbowL.rotation.x = -0.65;
    } else if (mode === "dance") {
      const d = tt * 7.0;
      const bounce = Math.abs(Math.sin(d));
      pelvis.position.y = 0.55 + bounce * 0.09;
      pelvis.rotation.z = Math.sin(d * 0.5) * 0.14;
      torso.rotation.y = Math.cos(d * 0.5) * 0.22;
      head.rotation.z = -Math.sin(d * 0.5) * 0.18;
      shoulderL.rotation.x = -0.85 + Math.sin(d) * 0.45;
      shoulderL.rotation.z = -0.45;
      elbowL.rotation.x = -0.9;
      shoulderR.rotation.x = -0.85 - Math.sin(d) * 0.45;
      shoulderR.rotation.z = 0.45;
      elbowR.rotation.x = -0.9;
      kneeL.rotation.x = (1 - bounce) * 0.25 * legLimit;
      kneeR.rotation.x = (1 - bounce) * 0.25 * legLimit;
    } else if (mode === "sit") {
      pelvis.position.y = 0.38;
      torso.rotation.x = -0.05;
      hipL.rotation.x = -1.42;
      hipR.rotation.x = -1.42;
      kneeL.rotation.x = 1.42;
      kneeR.rotation.x = 1.42;
      shoulderL.rotation.x = -0.35;
      shoulderR.rotation.x = -0.35;
      elbowL.rotation.x = -0.55;
      elbowR.rotation.x = -0.55;
      head.rotation.y = Math.sin(tt * 1.4) * 0.15;
    }
  }

  /**
   * Exports the pure 3D character hierarchy (without ground shadow plane) to binary .GLB ArrayBuffer!
   */
  async exportGLBArrayBuffer() {
    this.exportRoot.updateMatrixWorld(true);
    const exporter = new GLTFExporter();
    return exporter.parseAsync(this.exportRoot, { binary: true });
  }

  async downloadGLB(filename = "character_blocky_3d.glb") {
    const buffer = await this.exportGLBArrayBuffer();
    const blob = new Blob([buffer], { type: "model/gltf-binary" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    return buffer.byteLength;
  }
}

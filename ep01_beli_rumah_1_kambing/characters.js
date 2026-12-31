/**
 * characters.js — Modular Dual-Sided 2.5D Stickman Cast + Articulated 3D Goat & Tether Rope
 * Reuses the original 120-asset v2 stickman pack + Episode 01 bespoke uniforms & props.
 */

import * as THREE from "three";

const CHAR_H = 1.85;
const GROUND_Y_PX = 950;
const CANVAS_PX = 1024;
const texLoader = new THREE.TextureLoader();
const texCache = new Map();

function pxToWorld(px, py) {
  const s = CHAR_H / CANVAS_PX;
  return { x: (px - CANVAS_PX * 0.5) * s, y: (GROUND_Y_PX - py) * s };
}

export async function loadTexCached(url) {
  if (texCache.has(url)) return texCache.get(url);
  const p = texLoader.loadAsync(url).then((t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  });
  texCache.set(url, p);
  return p;
}

export class Stickman25D {
  constructor(contactShadowTex, { height = CHAR_H } = {}) {
    this.height = height;
    this.group = new THREE.Group();
    this.bodyRoot = new THREE.Group();
    this.group.add(this.bodyRoot);

    this.contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.52),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.76,
      })
    );
    this.contactShadow.rotation.x = -Math.PI / 2;
    this.contactShadow.position.set(0, 0.01, 0);
    this.contactShadow.renderOrder = 1;
    this.group.add(this.contactShadow);

    const pHead = pxToWorld(512, 412);
    const pTorso = pxToWorld(512, 634);
    const pArmL = pxToWorld(406, 474);
    const pArmR = pxToWorld(618, 474);
    const pLower = pxToWorld(512, 650);

    this.pivots = {
      lower: this._pivot(pLower),
      torso: this._pivot(pTorso),
      armLeft: this._pivot(pArmL),
      armRight: this._pivot(pArmR),
      head: this._pivot(pHead),
    };
    this.headRestY = pHead.y;
    this.center = pxToWorld(512, 512);
    this.faceMesh = null;
    this.faceTextures = {};
    this.props = {};
  }

  _pivot(pos) {
    const g = new THREE.Group();
    g.position.set(pos.x, pos.y, 0);
    this.bodyRoot.add(g);
    return g;
  }

  _addPlane(pivotKey, tex, { z, order, side = THREE.FrontSide, castShadow = true }) {
    const p = this.pivots[pivotKey];
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      color: 0xf4eee5,
      transparent: true,
      alphaTest: 0.08,
      depthWrite: false,
      side,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(this.height, this.height), mat);
    m.position.set(this.center.x - p.position.x, this.center.y - p.position.y, z);
    m.renderOrder = order;
    m.castShadow = castShadow;
    if (castShadow) {
      m.customDepthMaterial = new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        map: tex,
        alphaTest: 0.45,
        side: THREE.DoubleSide,
      });
    }
    p.add(m);
    return m;
  }

  async init(cfg) {
    const [headF, legsF, armL, armR, bajuF, celanaF, hairF] = await Promise.all([
      loadTexCached("../assets/base/png/base_head.png"),
      loadTexCached("../assets/base/png/base_legs.png"),
      loadTexCached("../assets/base/png/arm_left.png"),
      loadTexCached("../assets/base/png/arm_right.png"),
      loadTexCached(cfg.baju),
      loadTexCached(cfg.celana),
      loadTexCached(cfg.rambut),
    ]);

    // Load all requested expression textures
    const faceKeys = Object.keys(cfg.faces);
    const faceLoaded = await Promise.all(faceKeys.map((k) => loadTexCached(cfg.faces[k])));
    faceKeys.forEach((k, i) => {
      this.faceTextures[k] = faceLoaded[i];
    });

    const hasBack = Boolean(cfg.back);
    const frontSide = hasBack ? THREE.FrontSide : THREE.DoubleSide;

    // Front layers
    this._addPlane("lower", legsF, { z: -0.022, order: 2, side: frontSide });
    this._addPlane("lower", celanaF, { z: -0.012, order: 3, side: frontSide });
    this._addPlane("armLeft", armL, { z: -0.004, order: 4, side: THREE.DoubleSide });
    this._addPlane("torso", bajuF, { z: 0.006, order: 5, side: frontSide });
    this._addPlane("armRight", armR, { z: 0.022, order: 8, side: THREE.DoubleSide });
    this._addPlane("head", headF, { z: 0.032, order: 9, side: frontSide });
    this.faceMesh = this._addPlane("head", this.faceTextures[cfg.defaultFace || faceKeys[0]], {
      z: 0.04,
      order: 10,
      side: frontSide,
      castShadow: false,
    });
    this._addPlane("head", hairF, { z: 0.052, order: 13, side: frontSide });

    // Optional permanent head/face accessories (blangkon, police cap, beard, mustache, etc.)
    if (cfg.headAccessories) {
      let ord = 14;
      let zOff = 0.058;
      for (const accUrl of cfg.headAccessories) {
        const atex = await loadTexCached(accUrl);
        this._addPlane("head", atex, { z: zOff, order: ord++, side: frontSide, castShadow: false });
        zOff += 0.006;
      }
    }

    // Optional toggleable props (smartphone, handcuffs, dukun staff)
    if (cfg.props) {
      for (const [key, pDef] of Object.entries(cfg.props)) {
        const ptex = await loadTexCached(pDef.url);
        const mesh = this._addPlane(pDef.pivot, ptex, {
          z: pDef.z ?? 0.068,
          order: pDef.order ?? 16,
          side: THREE.DoubleSide,
          castShadow: false,
        });
        mesh.visible = Boolean(pDef.visible);
        this.props[key] = mesh;
      }
    }

    // Optional matching Back-View layers (for characters who face away from camera into Tanah Kosong!)
    if (hasBack) {
      const [bLegs, bCelana, bShirt, bHead] = await Promise.all([
        loadTexCached(cfg.back.legs),
        loadTexCached(cfg.back.celana),
        loadTexCached(cfg.back.baju),
        loadTexCached(cfg.back.head),
      ]);
      this._addPlane("lower", bLegs, { z: -0.026, order: 2, side: THREE.BackSide, castShadow: false });
      this._addPlane("lower", bCelana, { z: -0.034, order: 3, side: THREE.BackSide, castShadow: false });
      this._addPlane("torso", bShirt, { z: -0.044, order: 5, side: THREE.BackSide, castShadow: false });
      this._addPlane("head", bHead, { z: -0.056, order: 9, side: THREE.BackSide, castShadow: false });
    }
  }

  setFace(key) {
    if (this.faceMesh && this.faceTextures[key]) {
      this.faceMesh.material.map = this.faceTextures[key];
      this.faceMesh.material.needsUpdate = true;
    }
  }

  setProp(key, visible) {
    if (this.props[key]) this.props[key].visible = visible;
  }

  animate(t, mode = "idle", talking = false) {
    const { head, torso, armLeft, armRight, lower } = this.pivots;
    this.bodyRoot.position.y = 0;
    this.bodyRoot.scale.set(1, 1, 1);
    head.rotation.set(0, 0, 0);
    head.position.y = this.headRestY;
    torso.rotation.set(0, 0, 0);
    armLeft.rotation.set(0, 0, 0);
    armRight.rotation.set(0, 0, 0);
    lower.rotation.set(0, 0, 0);
    this.contactShadow.scale.setScalar(1.0);

    const talkBob = talking ? Math.abs(Math.sin(t * 16.0)) * 0.035 : 0;

    if (mode === "walk") {
      const step = t * 8.2;
      const bounce = Math.abs(Math.sin(step));
      this.bodyRoot.position.y = bounce * 0.08;
      this.bodyRoot.scale.set(1 + (1 - bounce) * 0.026, 1 - (1 - bounce) * 0.03, 1);
      this.contactShadow.scale.setScalar(1.0 - bounce * 0.14);
      torso.rotation.z = Math.sin(step) * 0.045;
      head.rotation.z = -Math.sin(step) * 0.05 + (talking ? Math.sin(t * 13) * 0.04 : 0);
      lower.rotation.z = Math.sin(step) * 0.065;
      armLeft.rotation.z = Math.sin(step) * 0.30;
      armRight.rotation.z = -Math.sin(step) * 0.26;
    } else if (mode === "ponder") {
      const breath = Math.sin(t * 2.4);
      this.bodyRoot.scale.set(1 + breath * 0.012, 1 - breath * 0.014, 1);
      head.rotation.z = Math.sin(t * 1.6) * 0.085;
      armLeft.rotation.z = 0.08 + Math.sin(t * 1.8) * 0.04;
      armRight.rotation.z = -0.08;
    } else if (mode === "pocket") {
      // Reaching right hand down into hip pocket to grab phone!
      head.rotation.z = -0.14;
      armRight.rotation.z = -0.45 + Math.sin(t * 10) * 0.12;
      armLeft.rotation.z = 0.1;
    } else if (mode === "phone") {
      // Holding smartphone up to ear while chatting!
      const breath = Math.sin(t * 3.0);
      this.bodyRoot.scale.set(1 + breath * 0.012 + talkBob * 0.4, 1 - breath * 0.012 + talkBob * 0.5, 1);
      armRight.rotation.z = 1.68 + Math.sin(t * 4.5) * 0.04;
      armLeft.rotation.z = 0.15 + Math.sin(t * 2.5) * 0.06;
      head.rotation.z = -0.06 + (talking ? Math.sin(t * 14) * 0.05 : 0);
    } else if (mode === "chant") {
      // Aki Jebul dramatically chanting spell with raised arms & rhythmic sway!
      const wave = Math.sin(t * 6.5);
      this.bodyRoot.position.y = Math.abs(Math.sin(t * 3.2)) * 0.05;
      torso.rotation.z = wave * 0.07;
      head.rotation.z = -wave * 0.1;
      armRight.rotation.z = 1.15 + Math.sin(t * 7.5) * 0.25;
      armLeft.rotation.z = -1.05 - Math.sin(t * 7.5) * 0.22;
    } else if (mode === "shocked") {
      const shake = Math.sin(t * 36) * 0.03;
      this.bodyRoot.position.y = 0.06 + Math.abs(Math.sin(t * 14)) * 0.04;
      torso.rotation.z = shake;
      head.rotation.z = -shake * 1.6;
      armLeft.rotation.z = -1.25;
      armRight.rotation.z = 1.25;
    } else if (mode === "handcuffed_walk") {
      // Sad slumped walk with both arms bound in front by handcuffs!
      const step = t * 5.8;
      const bounce = Math.abs(Math.sin(step));
      this.bodyRoot.position.y = bounce * 0.045;
      torso.rotation.z = Math.sin(step) * 0.035;
      head.rotation.z = 0.16 + Math.sin(step * 0.5) * 0.05;
      head.position.y = this.headRestY - 0.04;
      lower.rotation.z = Math.sin(step) * 0.05;
      armLeft.rotation.z = 0.58;
      armRight.rotation.z = -0.58;
    } else if (mode === "laugh") {
      // Aki Jebul laughing triumphantly at the ending (arms angled out so staff orb stays clear of face!)
      const ha = Math.abs(Math.sin(t * 11.5));
      this.bodyRoot.position.y = ha * 0.075;
      this.bodyRoot.scale.set(1 + ha * 0.04, 1 - ha * 0.03, 1);
      head.rotation.z = Math.sin(t * 11.5) * 0.12;
      armLeft.rotation.z = -0.45 - ha * 0.25;
      armRight.rotation.z = -0.22 - ha * 0.16;
    } else {
      // Idle / Talking
      const breath = Math.sin(t * 2.6);
      this.bodyRoot.scale.set(1 + breath * 0.012 + talkBob * 0.3, 1 - breath * 0.012 + talkBob * 0.5, 1);
      head.rotation.z = talking ? Math.sin(t * 14) * 0.065 : Math.sin(t * 1.4) * 0.03;
      armLeft.rotation.z = talking ? 0.18 + Math.sin(t * 9) * 0.14 : 0.05;
      armRight.rotation.z = talking ? -0.18 - Math.sin(t * 9) * 0.12 : -0.05;
    }
  }
}

// ==================== ARTICULATED 3D INDONESIAN GOAT (KAMBING) ====================
export function createGoat3D({ coatColor = 0xf0ebe1, patchColor = 0x7c573a, scale = 1.0 } = {}) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);
  root.scale.setScalar(scale);

  const woolMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.92 });
  const patchMat = new THREE.MeshStandardMaterial({ color: patchColor, roughness: 0.9 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0x22201d, roughness: 0.7 });
  const hornMat = new THREE.MeshStandardMaterial({ color: 0x4b3b2c, roughness: 0.65 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6 });
  const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyePupil = new THREE.MeshBasicMaterial({ color: 0x111318 });

  // Torso (fluffy barrel + cute brown saddle patch)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.44, 8, 12), woolMat);
  torso.rotation.z = Math.PI / 2;
  torso.position.set(0, 0.56, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  const patch = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), patchMat);
  patch.position.set(-0.04, 0.61, 0);
  patch.scale.set(1.2, 0.95, 1.05);
  bodyPivot.add(patch);

  // Neck + Collar
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.34, 10), woolMat);
  neck.position.set(0.32, 0.72, 0);
  neck.rotation.z = -0.45;
  neck.castShadow = true;
  bodyPivot.add(neck);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.025, 8, 14), collarMat);
  collar.position.set(0.31, 0.71, 0);
  collar.rotation.y = Math.PI / 2;
  collar.rotation.x = 0.45;
  bodyPivot.add(collar);

  // Head pivot (can nod / chew / look around!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0.42, 0.86, 0);
  bodyPivot.add(headPivot);

  const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.2), woolMat);
  cranium.position.set(0.08, 0, 0);
  cranium.castShadow = true;
  headPivot.add(cranium);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.15), patchMat);
  snout.position.set(0.26, -0.03, 0);
  headPivot.add(snout);

  // Iconic goat goatee beard!
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 6), woolMat);
  beard.rotation.z = Math.PI;
  beard.position.set(0.2, -0.16, 0);
  headPivot.add(beard);

  // Curved Horns & Floppy Ears & Expressive Googly Eyes
  for (const side of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.2, 7), hornMat);
    horn.position.set(0.0, 0.17, side * 0.065);
    horn.rotation.z = 0.42;
    horn.rotation.x = side * 0.22;
    headPivot.add(horn);

    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.15, 0.03), patchMat);
    ear.position.set(0.02, 0.02, side * 0.13);
    ear.rotation.x = side * 0.55;
    headPivot.add(ear);

    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), eyeWhite);
    ew.position.set(0.16, 0.04, side * 0.1);
    headPivot.add(ew);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.021, 8, 8), eyePupil);
    ep.position.set(0.185, 0.04, side * 0.115);
    headPivot.add(ep);
  }

  // Cute upright twitching goat tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.15, 6), patchMat);
  tail.position.set(-0.37, 0.68, 0);
  tail.rotation.z = 0.7;
  bodyPivot.add(tail);

  // 4 Articulated Legs with Dark Hooves
  const legs = [];
  const legPositions = [
    [0.2, 0.42, 0.12],
    [0.2, 0.42, -0.12],
    [-0.2, 0.42, 0.12],
    [-0.2, 0.42, -0.12],
  ];
  for (const [lx, ly, lz] of legPositions) {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, ly, lz);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.34, 8), woolMat);
    upper.position.y = -0.17;
    upper.castShadow = true;
    legPivot.add(upper);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.046, 0.08, 8), hoofMat);
    hoof.position.y = -0.38;
    hoof.castShadow = true;
    legPivot.add(hoof);
    bodyPivot.add(legPivot);
    legs.push(legPivot);
  }

  // World-space anchor point on collar for rope tether
  const collarAnchor = new THREE.Object3D();
  collarAnchor.position.set(0.35, 0.72, 0);
  bodyPivot.add(collarAnchor);

  function animate(t, walking = false, phase = 0) {
    const p = t * 9.5 + phase;
    if (walking) {
      bodyPivot.position.y = Math.abs(Math.sin(p)) * 0.045;
      legs[0].rotation.z = Math.sin(p) * 0.42;
      legs[3].rotation.z = Math.sin(p) * 0.42;
      legs[1].rotation.z = -Math.sin(p) * 0.42;
      legs[2].rotation.z = -Math.sin(p) * 0.42;
      headPivot.rotation.z = Math.sin(p * 0.5) * 0.08;
    } else {
      bodyPivot.position.y = 0;
      legs.forEach((l) => (l.rotation.z = 0));
      headPivot.rotation.z = Math.sin(t * 2.2 + phase) * 0.08 - 0.05;
      headPivot.rotation.y = Math.sin(t * 1.1 + phase) * 0.14;
    }
    tail.rotation.x = Math.sin(t * 8.0 + phase) * 0.25;
  }

  return { group: root, collarAnchor, animate };
}

/**
 * Dynamic 3D sagging rope connecting a character's hand to a goat's collar.
 */
export function createRopeTether() {
  const segs = 12;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array((segs + 1) * 3);
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.LineBasicMaterial({ color: 0xc29b61, linewidth: 2 });
  const line = new THREE.Line(geo, mat);

  // Also add a thin visible 3D tube-like series of beads/segments? Line + slightly thicker rope mesh!
  const ropeGroup = new THREE.Group();
  ropeGroup.add(line);
  const segMeshes = [];
  const segGeo = new THREE.CylinderGeometry(0.015, 0.015, 1, 6);
  const segMat = new THREE.MeshStandardMaterial({ color: 0xb68d52, roughness: 0.9 });
  for (let i = 0; i < segs; i++) {
    const m = new THREE.Mesh(segGeo, segMat);
    m.castShadow = true;
    ropeGroup.add(m);
    segMeshes.push(m);
  }

  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();

  function update(pStart, pEnd, sag = 0.22) {
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const pt = new THREE.Vector3().lerpVectors(pStart, pEnd, u);
      pt.y -= Math.sin(u * Math.PI) * sag;
      pts.push(pt);
      positions[i * 3] = pt.x;
      positions[i * 3 + 1] = pt.y;
      positions[i * 3 + 2] = pt.z;
    }
    geo.attributes.position.needsUpdate = true;
    for (let i = 0; i < segs; i++) {
      a.copy(pts[i]);
      b.copy(pts[i + 1]);
      dir.subVectors(b, a);
      const len = dir.length();
      const m = segMeshes[i];
      m.position.copy(a).addScaledVector(dir, 0.5);
      m.scale.set(1, Math.max(len, 0.001), 1);
      if (len > 0.0001) {
        m.quaternion.setFromUnitVectors(up, dir.normalize());
      }
    }
  }

  return { group: ropeGroup, update };
}

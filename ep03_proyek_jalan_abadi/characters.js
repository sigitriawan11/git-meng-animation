/**
 * characters.js — Modular 2.5D Stickman Cast for EP03 (Retakan 30 cm -> Proyek Jalan Abadi)
 * Uses original v2 120-asset library + bespoke Episode 03 team uniforms & expressive props.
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

export const FACES = {
  smirk: "../assets/base/png/face_01_santuy_smirk.png",
  julid: "../assets/base/png/face_02_julid_datar.png",
  senang: "../assets/base/png/face_03_senang_ceria.png",
  kaget: "../assets/base/png/face_04_kaget_melongo.png",
  emosi: "../assets/base/png/face_05_emosi_ngomel.png",
  bingung: "../assets/base/png/face_06_bingung_loading.png",
  sedih: "../assets/base/png/face_07_sedih_mewek.png",
  ngakak: "../assets/base/png/face_08_ngakak_parah.png",
};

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
        opacity: 0.74,
      })
    );
    this.contactShadow.rotation.x = -Math.PI / 2;
    this.contactShadow.position.set(0, 0.012, 0);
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

    const faceMap = cfg.faces || FACES;
    const faceKeys = Object.keys(faceMap);
    const faceLoaded = await Promise.all(faceKeys.map((k) => loadTexCached(faceMap[k])));
    faceKeys.forEach((k, i) => {
      this.faceTextures[k] = faceLoaded[i];
    });

    const hasBack = Boolean(cfg.back);
    const frontSide = hasBack ? THREE.FrontSide : THREE.DoubleSide;

    this._addPlane("lower", legsF, { z: -0.022, order: 2, side: frontSide });
    this._addPlane("lower", celanaF, { z: -0.012, order: 3, side: frontSide });
    this._addPlane("armLeft", armL, { z: -0.004, order: 4, side: THREE.DoubleSide });
    this._addPlane("torso", bajuF, { z: 0.006, order: 5, side: frontSide });
    this._addPlane("armRight", armR, { z: 0.022, order: 8, side: THREE.DoubleSide });
    this._addPlane("head", headF, { z: 0.032, order: 9, side: frontSide });
    this.faceMesh = this._addPlane("head", this.faceTextures[cfg.defaultFace || "smirk"], {
      z: 0.04,
      order: 10,
      side: frontSide,
      castShadow: false,
    });
    this._addPlane("head", hairF, { z: 0.052, order: 13, side: frontSide });

    if (cfg.torsoAccessories) {
      let ord = 7;
      let zOff = 0.014;
      for (const accUrl of cfg.torsoAccessories) {
        const atex = await loadTexCached(accUrl);
        this._addPlane("torso", atex, { z: zOff, order: ord++, side: frontSide, castShadow: false });
        zOff += 0.004;
      }
    }

    if (cfg.headAccessories) {
      let ord = 14;
      let zOff = 0.058;
      for (const accUrl of cfg.headAccessories) {
        const atex = await loadTexCached(accUrl);
        this._addPlane("head", atex, { z: zOff, order: ord++, side: frontSide, castShadow: false });
        zOff += 0.006;
      }
    }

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

  animate(t, mode = "idle", phaseOffset = 0) {
    const tt = t + phaseOffset;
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

    if (mode === "point_crack") {
      // Dadang pointing down puzzled at the 30cm crack
      const b = Math.sin(tt * 2.4);
      this.bodyRoot.scale.set(1 + b * 0.012, 1 - b * 0.012, 1);
      torso.rotation.z = -0.06;
      head.rotation.z = -0.14 + Math.sin(tt * 2.0) * 0.06;
      armRight.rotation.z = -0.35 + Math.sin(tt * 4.0) * 0.08;
      armLeft.rotation.z = -0.42;
    } else if (mode === "cover_ears") {
      // Dadang flinching and raising both hands near ears from deafening jackhammer
      const vib = Math.sin(tt * 34.0) * 0.028;
      this.bodyRoot.scale.set(1.02, 0.96, 1);
      torso.rotation.z = vib;
      head.rotation.z = -vib * 1.4 - 0.08;
      armLeft.rotation.z = -1.45;
      armRight.rotation.z = 1.45;
    } else if (mode === "jackhammer") {
      // Worker furiously vibrating pneumatic jackhammer into asphalt
      const vib = Math.sin(tt * 52.0);
      this.bodyRoot.position.y = Math.abs(vib) * 0.028;
      this.bodyRoot.scale.set(1.0 + vib * 0.018, 0.97 - vib * 0.018, 1);
      torso.rotation.z = vib * 0.035;
      head.rotation.z = -vib * 0.05;
      armLeft.rotation.z = 0.25 + vib * 0.09;
      armRight.rotation.z = -0.25 - vib * 0.09;
    } else if (mode === "shovel_guide") {
      // Crew directing excavator / lowering water pipes
      const sw = Math.sin(tt * 4.2);
      this.bodyRoot.scale.set(1 + sw * 0.01, 1 - sw * 0.01, 1);
      head.rotation.z = sw * 0.06;
      armRight.rotation.z = 0.85 + Math.sin(tt * 6.5) * 0.34;
      armLeft.rotation.z = -0.28 + Math.cos(tt * 3.5) * 0.12;
    } else if (mode === "cable_pull") {
      // Crew pulling heavy underground cable rhythmically
      const heave = Math.sin(tt * 5.2);
      this.bodyRoot.position.y = Math.max(0, heave) * 0.025;
      torso.rotation.z = 0.08 + heave * 0.12;
      head.rotation.z = -heave * 0.08;
      armLeft.rotation.z = 0.42 + heave * 0.28;
      armRight.rotation.z = 0.55 + heave * 0.28;
    } else if (mode === "headshake_sweat") {
      // Dadang shaking head in utter disbelief & exhaustion
      const sh = Math.sin(tt * 7.5);
      this.bodyRoot.scale.set(1.015, 0.975, 1);
      head.rotation.z = sh * 0.18;
      torso.rotation.z = sh * 0.04;
      armLeft.rotation.z = -0.78 + Math.sin(tt * 3.5) * 0.12;
      armRight.rotation.z = 0.32;
    } else if (mode === "teary_happy") {
      // Dadang deeply moved to tears finally walking freely on finished road
      const sway = Math.sin(tt * 2.6);
      this.bodyRoot.scale.set(1 + sway * 0.015, 1 - sway * 0.015, 1);
      head.rotation.z = 0.08 + sway * 0.07;
      armLeft.rotation.z = -0.58 + sway * 0.08;
      armRight.rotation.z = 0.58 - sway * 0.08;
    } else if (mode === "ribbon_cut") {
      // Official leaning ceremoniously to cut the inauguration ribbon
      const breath = Math.sin(tt * 2.5);
      this.bodyRoot.scale.set(1 + breath * 0.01, 1 - breath * 0.01, 1);
      torso.rotation.z = -0.05;
      head.rotation.z = 0.06;
      armRight.rotation.z = 0.62 + Math.sin(tt * 5.0) * 0.12;
      armLeft.rotation.z = -0.26;
    } else if (mode === "deadpan_shock") {
      // Frozen wide-eyed micro-tremble staring at Tahap 2 sign
      const trem = Math.sin(tt * 40.0) * 0.018;
      torso.rotation.z = trem;
      head.rotation.z = -trem * 1.4;
      armLeft.rotation.z = -0.14;
      armRight.rotation.z = 0.14;
    } else if (mode === "proud") {
      const b = Math.sin(tt * 3.0);
      this.bodyRoot.scale.set(1 + b * 0.015, 1 - b * 0.015, 1);
      head.rotation.z = Math.sin(tt * 1.8) * 0.07;
      armRight.rotation.z = 0.55 + Math.sin(tt * 3.5) * 0.14;
      armLeft.rotation.z = -0.18 + Math.sin(tt * 2.2) * 0.05;
    } else if (mode === "shocked") {
      const shake = Math.sin(tt * 36.0) * 0.036;
      this.bodyRoot.position.y = 0.04 + Math.abs(Math.sin(tt * 15.0)) * 0.045;
      torso.rotation.z = shake;
      head.rotation.z = -shake * 1.6;
      armLeft.rotation.z = -1.22;
      armRight.rotation.z = 1.22;
    } else if (mode === "cheer") {
      const hop = Math.abs(Math.sin(tt * 7.5));
      this.bodyRoot.position.y = hop * 0.14;
      this.contactShadow.scale.setScalar(1.0 - hop * 0.18);
      armLeft.rotation.z = -1.15 - hop * 0.25;
      armRight.rotation.z = 1.15 + hop * 0.25;
      head.rotation.z = Math.sin(tt * 7.5) * 0.09;
    } else {
      // idle
      const breath = Math.sin(tt * 2.6);
      this.bodyRoot.scale.set(1 + breath * 0.014, 1 - breath * 0.015, 1);
      head.rotation.z = Math.sin(tt * 1.5) * 0.04;
      armLeft.rotation.z = 0.05;
      armRight.rotation.z = -0.05;
    }
  }
}

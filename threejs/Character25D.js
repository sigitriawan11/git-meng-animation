/**
 * Character25D.js — Reusable Three.js r188 2.5D Hybrid Character Rig
 *
 * Mounts layered 1024x1024 transparent PNG assets from manifest.json onto anatomical
 * pivot groups (head, torso, left arm, right arm + held prop, lower body) with true 2.5D
 * Z-depth parallax, silhouette shadow casting, procedural idle/walk/talk/wave animation,
 * and script-role aware randomizer.
 */

import * as THREE from "three";

const CANVAS_SIZE = 1024;
const CHAR_HEIGHT = 2.0; // 1024px maps to 2.0 Three.js world units
const GROUND_Y_PX = 952; // feet resting line in 1024px space

function pxToWorld(px, py) {
  const scale = CHAR_HEIGHT / CANVAS_SIZE;
  const x = (px - CANVAS_SIZE * 0.5) * scale;
  const y = (GROUND_Y_PX - py) * scale;
  return { x, y };
}

// Shared texture cache so spawning/randomizing many characters never leaks GPU memory
const textureCache = new Map();
const textureLoader = new THREE.TextureLoader();

function loadTextureCached(url) {
  if (textureCache.has(url)) return textureCache.get(url);
  const promise = textureLoader.loadAsync(url).then((tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  });
  textureCache.set(url, promise);
  return promise;
}

// Canonical Z-depth & render order matching RIG_SPEC.json
const LAYER_SPEC = {
  rambut_back:         { z: -0.055, order: 1,  pivot: "head" },
  base_legs:           { z: -0.024, order: 2,  pivot: "lower" },
  celana:              { z: -0.014, order: 3,  pivot: "lower" },
  arm_left:            { z: -0.005, order: 4,  pivot: "armLeft" },
  baju:                { z:  0.005, order: 5,  pivot: "torso" },
  aksesoris_body:      { z:  0.016, order: 6,  pivot: "torso" },
  aksesoris_neck:      { z:  0.022, order: 7,  pivot: "torso" },
  arm_right:           { z:  0.028, order: 8,  pivot: "armRight" },
  base_head:           { z:  0.036, order: 9,  pivot: "head" },
  face_expression:     { z:  0.044, order: 10, pivot: "head" },
  face_eyelashes:      { z:  0.047, order: 11, pivot: "head" },
  aksesoris_face:      { z:  0.052, order: 12, pivot: "head" },
  aksesoris_eyewear:   { z:  0.058, order: 13, pivot: "head" },
  rambut_front:        { z:  0.064, order: 14, pivot: "head" },
  aksesoris_headgear:  { z:  0.075, order: 15, pivot: "head" },
  aksesoris_hand_prop: { z:  0.083, order: 16, pivot: "armRight" },
};

export class Character25D {
  /**
   * @param {object} manifest Parsed manifest.json object
   * @param {{ baseUrl?: string, assetBundle?: Record<string, string>, lit?: boolean, castShadow?: boolean }} options
   */
  constructor(manifest, options = {}) {
    this.manifest = manifest;
    this.baseUrl = (options.baseUrl ?? "../").replace(/\/?$/, "/");
    this.assetBundle = options.assetBundle ?? null;
    this.lit = options.lit ?? false;
    this.castShadow = options.castShadow ?? true;

    this.group = new THREE.Group();
    this.group.name = "Character25D";

    // Body root handles vertical walk bounce and subtle breathing squash-stretch
    this.bodyRoot = new THREE.Group();
    this.group.add(this.bodyRoot);

    // Anatomical pivots derived directly from RIG_SPEC.json v2.0 anchor pixels
    const headPos = pxToWorld(512, 412);
    const torsoPos = pxToWorld(512, 634);
    const armLPos = pxToWorld(406, 474);
    const armRPos = pxToWorld(618, 474);
    const lowerPos = pxToWorld(512, 650);

    this.pivots = {
      lower: this._makePivot("lower", lowerPos),
      torso: this._makePivot("torso", torsoPos),
      armLeft: this._makePivot("armLeft", armLPos),
      armRight: this._makePivot("armRight", armRPos),
      head: this._makePivot("head", headPos),
    };

    // Plane center in world coordinates (relative to group origin at feet ground)
    this.canvasCenter = pxToWorld(CANVAS_SIZE * 0.5, CANVAS_SIZE * 0.5);

    this.layerMeshes = new Map();
    this.currentConfig = null;
    this.animMode = "idle";
    this.facing = 1; // 1 = right/default, -1 = mirrored left
    this._phase = Math.random() * Math.PI * 2;
    this._buildRequestId = 0;

    // Pre-create all layer planes with pivot-compensated local offsets
    for (const [layerName, spec] of Object.entries(LAYER_SPEC)) {
      const pivotGroup = this.pivots[spec.pivot];
      const geo = new THREE.PlaneGeometry(CHAR_HEIGHT, CHAR_HEIGHT);
      const mat = this.lit
        ? new THREE.MeshLambertMaterial({
            transparent: true,
            alphaTest: 0.04,
            depthWrite: false,
            side: THREE.DoubleSide,
          })
        : new THREE.MeshBasicMaterial({
            transparent: true,
            alphaTest: 0.04,
            depthWrite: false,
            side: THREE.DoubleSide,
          });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = `layer_${layerName}`;
      mesh.visible = false;
      mesh.renderOrder = spec.order;
      mesh.position.set(
        this.canvasCenter.x - pivotGroup.position.x,
        this.canvasCenter.y - pivotGroup.position.y,
        spec.z
      );
      mesh.castShadow = this.castShadow;
      mesh.receiveShadow = false;
      pivotGroup.add(mesh);
      this.layerMeshes.set(layerName, mesh);
    }
  }

  _makePivot(name, pos) {
    const g = new THREE.Group();
    g.name = `pivot_${name}`;
    g.position.set(pos.x, pos.y, 0);
    this.bodyRoot.add(g);
    return g;
  }

  _resolveUrl(relPath) {
    const clean = relPath.replace(/^\/+/, "");
    if (this.assetBundle && this.assetBundle[clean]) {
      return this.assetBundle[clean];
    }
    return `${this.baseUrl}${clean}`;
  }

  async _setLayerTexture(layerName, relPath) {
    const mesh = this.layerMeshes.get(layerName);
    if (!mesh) return;
    if (!relPath) {
      mesh.visible = false;
      return;
    }
    const tex = await loadTextureCached(this._resolveUrl(relPath));
    mesh.material.map = tex;
    mesh.material.needsUpdate = true;

    // Accurate alpha silhouette shadow casting for 3D ground shadows
    if (this.castShadow) {
      if (!mesh.customDepthMaterial) {
        mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
          depthPacking: THREE.RGBADepthPacking,
          alphaTest: 0.45,
          side: THREE.DoubleSide,
        });
      }
      mesh.customDepthMaterial.map = tex;
      mesh.customDepthMaterial.needsUpdate = true;
    }
    mesh.visible = true;
  }

  /**
   * Apply a full character configuration object (from randomize() or script preset).
   */
  async applyConfig(config) {
    const reqId = ++this._buildRequestId;
    this.currentConfig = structuredClone(config);

    const { base, categories } = this.manifest;
    const rambut = categories.rambut.find((r) => r.id === config.rambut) || categories.rambut[0];
    const baju = categories.baju.find((b) => b.id === config.baju) || categories.baju[0];
    const celana = categories.celana.find((c) => c.id === config.celana) || categories.celana[0];
    const face = base.faces.find((f) => f.id === config.face) || base.faces[0];

    const aksIds = Array.isArray(config.aksesoris)
      ? config.aksesoris
      : config.aksesoris
      ? [config.aksesoris]
      : [];
    const aksList = aksIds
      .map((id) => categories.aksesoris.find((a) => a.id === id))
      .filter(Boolean);

    const bySocket = (sock) => aksList.find((a) => a.socket === sock) || null;
    const headgear = bySocket("headgear");
    const eyewear = bySocket("eyewear");
    const faceAks = bySocket("face");
    const neckAks = bySocket("neck");
    const bodyAks = bySocket("body");
    const handProp = bySocket("hand_prop");

    // Compatibility guards: full helmet replaces hair; hijab skips conflicting headgear
    const hideHair = Boolean(headgear?.replacesHair);
    const hideHeadgear = Boolean(rambut?.replacesHeadgear && headgear);

    const assignments = {
      base_head: base.parts.base_head.png,
      base_legs: base.parts.base_legs.png,
      arm_left: base.parts.arm_left.png,
      arm_right: base.parts.arm_right.png,
      face_expression: face.png,
      face_eyelashes: config.eyelashes ? base.parts.face_eyelashes.png : null,
      rambut_back: !hideHair && rambut.backPng ? rambut.backPng : null,
      rambut_front: !hideHair ? rambut.png : null,
      baju: baju.png,
      celana: celana.png,
      aksesoris_headgear: !hideHeadgear && headgear ? headgear.png : null,
      aksesoris_eyewear: eyewear ? eyewear.png : null,
      aksesoris_face: faceAks ? faceAks.png : null,
      aksesoris_neck: neckAks ? neckAks.png : null,
      aksesoris_body: bodyAks ? bodyAks.png : null,
      aksesoris_hand_prop: handProp ? handProp.png : null,
    };

    const entries = Object.entries(assignments);
    await Promise.all(
      entries.map(async ([layerName, relPath]) => {
        if (reqId !== this._buildRequestId) return;
        await this._setLayerTexture(layerName, relPath);
      })
    );

    return this.currentConfig;
  }

  /**
   * Generate a coherent random outfit config based on script role, gender, or signature lock.
   * @param {{ role?: string, gender?: string, keepSignatureFace?: boolean, keepSignatureHair?: boolean, accessoryCount?: number }} opts
   */
  generateRandomConfig(opts = {}) {
    const { categories, base, scriptRoles } = this.manifest;
    const roleDef = opts.role && opts.role !== "any" ? scriptRoles[opts.role] : null;

    let gender = opts.gender && opts.gender !== "any" ? opts.gender : roleDef?.gender || "any";
    if (gender === "any") {
      gender = Math.random() < 0.55 ? "male" : "female";
    }
    const roleTags = roleDef?.tags || [];

    const pickWeighted = (list, filterFn = () => true) => {
      const pool = list.filter((item) => {
        const genderOk = item.gender === "unisex" || item.gender === gender;
        return genderOk && filterFn(item);
      });
      const fallback = pool.length ? pool : list;
      if (!roleTags.length) {
        return fallback[Math.floor(Math.random() * fallback.length)];
      }
      const tagged = fallback.filter((it) => it.tags?.some((t) => roleTags.includes(t)));
      const finalPool = tagged.length && Math.random() < 0.85 ? tagged : fallback;
      return finalPool[Math.floor(Math.random() * finalPool.length)];
    };

    // Signature style locks: allow reusing face/hair repeatedly as series identity!
    const current = this.currentConfig;
    const face =
      opts.keepSignatureFace && current?.face
        ? current.face
        : base.faces[Math.floor(Math.random() * base.faces.length)].id;

    const rambutObj =
      opts.keepSignatureHair && current?.rambut
        ? categories.rambut.find((r) => r.id === current.rambut) || pickWeighted(categories.rambut)
        : pickWeighted(categories.rambut);

    const bajuObj = pickWeighted(categories.baju);
    const celanaObj = pickWeighted(categories.celana);

    // Pick 1–3 non-conflicting accessories across distinct sockets
    const desiredAksCount = opts.accessoryCount ?? (1 + Math.floor(Math.random() * 2));
    const availableSockets = ["eyewear", "hand_prop", "neck", "body", "face"];
    if (!rambutObj.replacesHeadgear) {
      availableSockets.unshift("headgear");
    }
    // Shuffle sockets
    for (let i = availableSockets.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [availableSockets[i], availableSockets[j]] = [availableSockets[j], availableSockets[i]];
    }

    const chosenAks = [];
    for (const sock of availableSockets) {
      if (chosenAks.length >= desiredAksCount) break;
      const cand = pickWeighted(categories.aksesoris, (a) => a.socket === sock && !(opts.keepSignatureHair && a.replacesHair));
      if (cand) chosenAks.push(cand.id);
    }

    return {
      face,
      eyelashes: roleDef?.defaultEyelashes ?? gender === "female",
      rambut: rambutObj.id,
      baju: bajuObj.id,
      celana: celanaObj.id,
      aksesoris: chosenAks,
    };
  }

  setFacing(dir) {
    this.facing = dir >= 0 ? 1 : -1;
    this.group.scale.x = Math.abs(this.group.scale.x) * this.facing;
  }

  setAnimMode(mode) {
    this.animMode = mode;
  }

  /**
   * Procedural 2.5D comic animation loop (call every frame with Three.js Timer elapsed & delta).
   */
  update(elapsed) {
    const t = elapsed + this._phase;
    const { head, torso, armLeft, armRight, lower } = this.pivots;

    // Reset baseline
    this.bodyRoot.position.y = 0;
    this.bodyRoot.scale.set(1, 1, 1);
    head.rotation.set(0, 0, 0);
    torso.rotation.set(0, 0, 0);
    armLeft.rotation.set(0, 0, 0);
    armRight.rotation.set(0, 0, 0);
    lower.rotation.set(0, 0, 0);

    if (this.animMode === "idle") {
      const breath = Math.sin(t * 2.4);
      this.bodyRoot.scale.set(1 + breath * 0.012, 1 - breath * 0.015, 1);
      head.rotation.z = Math.sin(t * 1.4) * 0.045;
      armLeft.rotation.z = Math.sin(t * 1.8) * 0.05;
      armRight.rotation.z = -Math.sin(t * 1.8) * 0.05;
    } else if (this.animMode === "walk") {
      const step = t * 7.5;
      const bounce = Math.abs(Math.sin(step));
      this.bodyRoot.position.y = bounce * 0.09;
      this.bodyRoot.scale.set(1 + (1 - bounce) * 0.03, 1 - (1 - bounce) * 0.035, 1);
      torso.rotation.z = Math.sin(step) * 0.045;
      head.rotation.z = -Math.sin(step) * 0.06;
      lower.rotation.z = Math.sin(step) * 0.07;
      armLeft.rotation.z = Math.sin(step) * 0.28;
      armRight.rotation.z = -Math.sin(step) * 0.24;
    } else if (this.animMode === "talk") {
      const talk = Math.sin(t * 11.0);
      const emphasis = Math.sin(t * 3.8);
      this.bodyRoot.scale.set(1 + talk * 0.016, 1 - talk * 0.02, 1);
      head.rotation.z = emphasis * 0.08;
      head.position.y = pxToWorld(512, 412).y + Math.abs(talk) * 0.025;
      armRight.rotation.z = 0.22 + Math.sin(t * 8.0) * 0.18;
      armLeft.rotation.z = -0.12 - Math.sin(t * 6.5) * 0.12;
      return;
    } else if (this.animMode === "wave") {
      const wave = Math.sin(t * 10.5);
      head.rotation.z = 0.07 + Math.sin(t * 3.0) * 0.04;
      armRight.rotation.z = 0.52 + wave * 0.22;
      armLeft.rotation.z = Math.sin(t * 2.2) * 0.06;
    }

    // Keep head anchored cleanly when leaving talk mode
    head.position.y = pxToWorld(512, 412).y;
  }

  dispose() {
    for (const mesh of this.layerMeshes.values()) {
      mesh.geometry.dispose();
      mesh.material.dispose();
      if (mesh.customDepthMaterial) mesh.customDepthMaterial.dispose();
    }
  }
}

/**
 * preview_blocky/app.js — Interactive 360° Three.js r188 Studio for CharacterBlocky3D
 * Supports OrbitControls, Turntable 360°, 3 Lighting Moods, 6 Presets, Modular Wardrobe,
 * 8 Expressions + Auto-Blink, 10 Articulated Animations, JSON Config Copy, and Binary .GLB Export.
 */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import {
  ANIMATION_LIST,
  BLOCKY_PRESETS,
  BOTTOMS_CATALOG,
  CharacterBlocky3D,
  EXTRA_ACC_CATALOG,
  EYEWEAR_CATALOG,
  FACE_LIST,
  HAIR_CATALOG,
  HAT_CATALOG,
  PROP_CATALOG,
  SHOES_CATALOG,
  SKIN_TONES,
  TOPS_CATALOG,
} from "../threejs/CharacterBlocky3D.js";

const params = new URLSearchParams(window.location.search);
const isStageOnly = params.get("stage") === "1";
if (isStageOnly) document.body.classList.add("stage-only");

const canvas = document.getElementById("stageCanvas");
const toastEl = document.getElementById("toast");

function showToast(msg, ms = 2800) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(showToast._tid);
  showToast._tid = setTimeout(() => toastEl.classList.remove("show"), ms);
}

// ============================================================================
// Three.js Renderer, Soft Studio PMREM Environment & Turntable Pedestal
// ============================================================================

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();

function createStudioPMREM(topHex, midHex, botHex) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, topHex);
  g.addColorStop(0.52, midHex);
  g.addColorStop(1.0, botHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);
  // Soft studio softbox key highlight
  const box = ctx.createRadialGradient(340, 74, 6, 340, 74, 110);
  box.addColorStop(0, "rgba(255,252,245,0.95)");
  box.addColorStop(1, "rgba(255,252,245,0)");
  ctx.fillStyle = box;
  ctx.fillRect(0, 0, 512, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(tex).texture;
  pmrem.dispose();
  return { bg: tex, env };
}

const envs = {
  studio: createStudioPMREM("#dce4ef", "#eef2f6", "#b9c4d4"),
  day: createStudioPMREM("#4ea0e8", "#cfe9ff", "#988a78"),
  sunset: createStudioPMREM("#1f305e", "#e27a4d", "#3c2a2a"),
};

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x8a95a5, 0.9);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff7eb, 2.05);
keyLight.position.set(3.4, 5.4, 4.2);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 20;
keyLight.shadow.camera.left = -2.5;
keyLight.shadow.camera.right = 2.5;
keyLight.shadow.camera.top = 2.8;
keyLight.shadow.camera.bottom = -1.2;
keyLight.shadow.bias = -0.0004;
keyLight.shadow.normalBias = 0.018;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.72);
rimLight.position.set(-3.8, 3.2, -3.5);
scene.add(rimLight);

// Clean circular vinyl-toy showcase pedestal + shadow catcher floor!
const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(0.95, 1.04, 0.14, 40),
  new THREE.MeshStandardMaterial({ color: 0xe6ebf2, roughness: 0.58, metalness: 0.08 })
);
pedestal.position.y = -0.07;
pedestal.receiveShadow = true;
scene.add(pedestal);

const pedRing = new THREE.Mesh(
  new THREE.TorusGeometry(0.95, 0.016, 10, 48),
  new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35, metalness: 0.45 })
);
pedRing.rotation.x = Math.PI / 2;
pedRing.position.y = -0.002;
scene.add(pedRing);

const floorPlane = new THREE.Mesh(
  new THREE.CircleGeometry(18, 48),
  new THREE.ShadowMaterial({ opacity: 0.2 })
);
floorPlane.rotation.x = -Math.PI / 2;
floorPlane.position.y = -0.14;
floorPlane.receiveShadow = true;
scene.add(floorPlane);

function setLightMood(mood) {
  const e = envs[mood] || envs.studio;
  scene.background = e.bg;
  scene.environment = e.env;
  scene.environmentIntensity = mood === "studio" ? 0.8 : 0.75;
  if (mood === "studio") {
    keyLight.color.setHex(0xfff7eb);
    keyLight.intensity = 2.05;
    hemiLight.color.setHex(0xffffff);
    hemiLight.groundColor.setHex(0x8a95a5);
    rimLight.color.setHex(0x93c5fd);
    pedestal.material.color.setHex(0xe6ebf2);
  } else if (mood === "day") {
    keyLight.color.setHex(0xffebd0);
    keyLight.intensity = 2.35;
    hemiLight.color.setHex(0xd9ecff);
    hemiLight.groundColor.setHex(0x7c6346);
    rimLight.color.setHex(0x7dd3fc);
    pedestal.material.color.setHex(0xd8d3c8);
  } else {
    keyLight.color.setHex(0xffa95c);
    keyLight.intensity = 2.55;
    hemiLight.color.setHex(0xffcfa0);
    hemiLight.groundColor.setHex(0x4b3226);
    rimLight.color.setHex(0x818cf8);
    pedestal.material.color.setHex(0x4c444c);
  }
}
setLightMood("studio");

// Camera + OrbitControls
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.target.set(0, 0.96, 0);
controls.minDistance = 1.6;
controls.maxDistance = 7.0;
controls.maxPolarAngle = Math.PI * 0.56;

function setCameraView(view) {
  controls.target.set(0, 0.96, 0);
  if (view === "front") camera.position.set(0, 1.15, 3.65);
  else if (view === "side") camera.position.set(3.65, 1.15, 0);
  else if (view === "back") camera.position.set(0, 1.15, -3.65);
  else camera.position.set(1.65, 1.32, 3.35); // 3/4 hero
  controls.update();
}
setCameraView("threequarter");

function handleResize() {
  const wrap = canvas.parentElement;
  const w = Math.max(1, wrap.clientWidth);
  const h = Math.max(1, wrap.clientHeight);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", handleResize);
handleResize();

// ============================================================================
// Instantiate Modular Blocky 3D Character (Default: Si Dadang!)
// ============================================================================

const character = new CharacterBlocky3D(BLOCKY_PRESETS.dadang);
scene.add(character.group);

let activePreset = "dadang";
let activeCat = "hair";
let turntable = false;
let animPlaying = true;
let simTime = 0;
let lastNow = performance.now();

// ============================================================================
// Build Customizer UI Controls
// ============================================================================

const presetGrid = document.getElementById("presetGrid");
const skinRow = document.getElementById("skinRow");
const faceGrid = document.getElementById("faceGrid");
const animGrid = document.getElementById("animGrid");
const catBody = document.getElementById("catBody");

function renderPresets() {
  presetGrid.innerHTML = "";
  for (const [id, p] of Object.entries(BLOCKY_PRESETS)) {
    const b = document.createElement("button");
    b.className = `pill ${activePreset === id ? "active" : ""}`;
    b.textContent = p.name;
    b.onclick = () => {
      activePreset = id;
      character.applyConfig(p);
      renderAllUI();
    };
    presetGrid.appendChild(b);
  }
}

function renderSkins() {
  skinRow.innerHTML = "";
  for (const s of SKIN_TONES) {
    const b = document.createElement("button");
    b.className = `swatch ${character.config.skin === s.id ? "active" : ""}`;
    b.style.background = s.hex;
    b.title = s.label;
    b.onclick = () => {
      activePreset = "";
      character.applyConfig({ skin: s.id });
      renderAllUI();
    };
    skinRow.appendChild(b);
  }
}

function renderFaces() {
  faceGrid.innerHTML = "";
  for (const f of FACE_LIST) {
    const b = document.createElement("button");
    b.className = `pill ${character.config.face === f.id ? "active" : ""}`;
    b.textContent = f.label.split(" ")[0];
    b.title = f.label;
    b.onclick = () => {
      character.setFace(f.id, false);
      renderFaces();
    };
    faceGrid.appendChild(b);
  }
}

function renderAnims() {
  animGrid.innerHTML = "";
  for (const a of ANIMATION_LIST) {
    const b = document.createElement("button");
    b.className = `pill ${character.config.anim === a.id ? "active" : ""}`;
    b.textContent = a.label;
    b.onclick = () => {
      character.config.anim = a.id;
      renderAnims();
    };
    animGrid.appendChild(b);
  }
}

function renderCatBody() {
  catBody.innerHTML = "";
  const makeGrid = (items, activeId, onPick, cols = 2) => {
    const wrap = document.createElement("div");
    wrap.className = cols === 3 ? "grid-3" : "grid-2";
    for (const it of items) {
      const b = document.createElement("button");
      b.className = `pill ${activeId === it.id ? "active" : ""}`;
      b.textContent = it.label;
      b.onclick = () => {
        activePreset = "";
        onPick(it.id);
        renderAllUI();
      };
      wrap.appendChild(b);
    }
    return wrap;
  };

  if (activeCat === "hair") {
    catBody.appendChild(makeGrid(HAIR_CATALOG, character.config.hair, (id) => character.applyConfig({ hair: id })));
  } else if (activeCat === "top") {
    catBody.appendChild(makeGrid(TOPS_CATALOG, character.config.top, (id) => character.applyConfig({ top: id })));
  } else if (activeCat === "bottom") {
    catBody.appendChild(makeGrid(BOTTOMS_CATALOG, character.config.bottom, (id) => character.applyConfig({ bottom: id })));
  } else if (activeCat === "shoes") {
    catBody.appendChild(makeGrid(SHOES_CATALOG, character.config.shoes, (id) => character.applyConfig({ shoes: id })));
  } else if (activeCat === "prop") {
    catBody.appendChild(makeGrid(PROP_CATALOG, character.config.prop, (id) => character.applyConfig({ prop: id })));
  } else if (activeCat === "acc") {
    const addLbl = (t) => {
      const d = document.createElement("div");
      d.className = "sec-title";
      d.style.marginTop = "8px";
      d.textContent = t;
      catBody.appendChild(d);
    };
    addLbl("Topi / Helm 3D");
    catBody.appendChild(makeGrid(HAT_CATALOG, character.config.hat, (id) => character.applyConfig({ hat: id })));
    addLbl("Kacamata 3D");
    catBody.appendChild(makeGrid(EYEWEAR_CATALOG, character.config.eyewear, (id) => character.applyConfig({ eyewear: id })));
    addLbl("Tambahan (Bisa Gabung)");
    const exWrap = document.createElement("div");
    exWrap.className = "grid-3";
    const curSet = new Set(character.config.extras || []);
    for (const ex of EXTRA_ACC_CATALOG) {
      const b = document.createElement("button");
      b.className = `pill ${curSet.has(ex.id) ? "active" : ""}`;
      b.textContent = ex.label;
      b.onclick = () => {
        activePreset = "";
        if (curSet.has(ex.id)) curSet.delete(ex.id);
        else curSet.add(ex.id);
        character.applyConfig({ extras: [...curSet] });
        renderAllUI();
      };
      exWrap.appendChild(b);
    }
    catBody.appendChild(exWrap);
  }
}

function renderAllUI() {
  renderPresets();
  renderSkins();
  renderFaces();
  renderAnims();
  renderCatBody();
}
renderAllUI();

// Tabs & Buttons Wiring
document.querySelectorAll("#catTabs .tab").forEach((btn) => {
  btn.onclick = () => {
    activeCat = btn.dataset.cat;
    document.querySelectorAll("#catTabs .tab").forEach((b) => b.classList.toggle("active", b === btn));
    renderCatBody();
  };
});

document.querySelectorAll("[data-view]").forEach((btn) => {
  btn.onclick = () => {
    turntable = false;
    document.getElementById("btnTurntable").classList.remove("active");
    document.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("active", b === btn));
    setCameraView(btn.dataset.view);
  };
});

document.getElementById("btnTurntable").onclick = (e) => {
  turntable = !turntable;
  e.target.classList.toggle("active", turntable);
};

document.querySelectorAll("[data-light]").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll("[data-light]").forEach((b) => b.classList.toggle("active", b === btn));
    setLightMood(btn.dataset.light);
  };
});

document.getElementById("chkBlink").onchange = (e) => {
  character.autoBlink = e.target.checked;
};

document.getElementById("chkPlay").onchange = (e) => {
  animPlaying = e.target.checked;
};

document.getElementById("btnRandom").onclick = () => {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
  activePreset = "";
  character.applyConfig({
    skin: pick(SKIN_TONES),
    face: pick(FACE_LIST),
    hair: pick(HAIR_CATALOG),
    top: pick(TOPS_CATALOG),
    bottom: pick(BOTTOMS_CATALOG),
    shoes: pick(SHOES_CATALOG),
    hat: Math.random() > 0.45 ? pick(HAT_CATALOG) : "none",
    eyewear: Math.random() > 0.6 ? pick(EYEWEAR_CATALOG) : "none",
    extras: EXTRA_ACC_CATALOG.filter(() => Math.random() > 0.72).map((x) => x.id),
    prop: Math.random() > 0.45 ? pick(PROP_CATALOG) : "none",
  });
  renderAllUI();
};

async function doExportGLB() {
  try {
    const slug = activePreset || `${character.config.top}_${character.config.hair}`;
    const bytes = await character.downloadGLB(`blocky3d_${slug}.glb`);
    showToast(`Berhasil export .GLB (${(bytes / 1024).toFixed(1)} KB) — siap import Blender/Three.js!`);
  } catch (err) {
    showToast(`Gagal export GLB: ${err.message}`);
  }
}

document.getElementById("btnExportGlb").onclick = doExportGLB;
document.getElementById("btnGlbTop").onclick = doExportGLB;

document.getElementById("btnCopyJson").onclick = async () => {
  const txt = JSON.stringify(character.config, null, 2);
  try {
    await navigator.clipboard.writeText(txt);
    showToast("Config JSON karakter tersalin ke clipboard!");
  } catch {
    showToast("Salin manual dari console (clipboard diblokir).");
    console.log(txt);
  }
};

// ============================================================================
// Render Loop + Automated QC Hooks
// ============================================================================

function renderStep(now) {
  requestAnimationFrame(renderStep);
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (animPlaying) simTime += dt;
  if (turntable) character.group.rotation.y += dt * 0.9;
  character.animate(simTime, character.config.anim);
  controls.update();
  renderer.render(scene, camera);
}

// Deterministic QC / Screenshot API for Playwright verification!
window.setStudioPreset = (presetId, opts = {}) => {
  const base = BLOCKY_PRESETS[presetId] || BLOCKY_PRESETS.dadang;
  activePreset = presetId;
  character.group.rotation.y = opts.rotY ?? 0;
  character.applyConfig({ ...base, ...opts });
  if (opts.blink !== undefined) {
    character.autoBlink = false;
    character.setFace(character.config.face, opts.blink);
  }
  if (opts.view) setCameraView(opts.view);
  if (opts.light) setLightMood(opts.light);
  character.animate(opts.t ?? 0.45, character.config.anim);
  controls.update();
  renderer.render(scene, camera);
  renderAllUI();
};

window.testExportGLB = async () => {
  const buf = await character.exportGLBArrayBuffer();
  const u8 = new Uint8Array(buf);
  const magic = String.fromCharCode(u8[0], u8[1], u8[2], u8[3]);
  return { byteLength: buf.byteLength, magic };
};

(async () => {
  await document.fonts.ready;
  character.animate(0, character.config.anim);
  renderer.render(scene, camera);
  window.__BLOCKY_STUDIO_READY__ = true;
  requestAnimationFrame(renderStep);
})();

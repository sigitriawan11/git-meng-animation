/**
 * Interactive Three.js r188 2.5D Original Comedy Stickman Studio
 * Features a 100% ORIGINAL stylized 3D Indonesian Street Corner / Teras Kedai Kopi & Taman Kota set
 * (warm paving terrace, pastel kedai kopi counter with striped awning, wooden park bench,
 * vintage street lamp, terracotta potted plants) with animated 2.5D modular stickman characters.
 */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { Character25D } from "../threejs/Character25D.js";

const canvas = document.getElementById("stage");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xfce7c8); // Warm golden morning sky
scene.fog = new THREE.Fog(0xfdecd2, 16, 42);

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(0.35, 1.42, 4.05);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.target.set(0, 1.05, 0);
controls.minDistance = 2.0;
controls.maxDistance = 11.0;
controls.maxPolarAngle = Math.PI * 0.49;

// Warm golden-hour studio/street lighting
scene.add(new THREE.HemisphereLight(0xfff6e5, 0x7a9668, 1.15));
const sun = new THREE.DirectionalLight(0xfff0d4, 2.25);
sun.position.set(4.5, 7.5, 5.5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 24;
sun.shadow.camera.left = -7;
sun.shadow.camera.right = 7;
sun.shadow.camera.top = 7;
sun.shadow.camera.bottom = -3;
sun.shadow.bias = -0.0005;
scene.add(sun);

// ==================== 100% ORIGINAL 3D TERAS KEDAI & TAMAN KOTA SET ====================
function buildOriginalStreetSet() {
  const env = new THREE.Group();

  // Warm urban park grass lawn
  const lawn = new THREE.Mesh(
    new THREE.CircleGeometry(28, 48),
    new THREE.MeshStandardMaterial({ color: 0x7ab86b, roughness: 0.92 })
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  env.add(lawn);

  // Stylized warm terracotta/sandstone paving sidewalk platform
  const terrace = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.12, 4.6),
    new THREE.MeshStandardMaterial({ color: 0xe6d5bc, roughness: 0.88 })
  );
  terrace.position.set(0, -0.055, 0.35);
  terrace.receiveShadow = true;
  env.add(terrace);

  // Curb edge
  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(10.7, 0.14, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xc2b29b, roughness: 0.85 })
  );
  curb.position.set(0, -0.04, 2.68);
  curb.receiveShadow = true;
  env.add(curb);

  // Cute Stylized 3D Kedai Kopi / Warung Modern (back-right)
  const kedai = new THREE.Group();
  kedai.position.set(2.15, 0, -3.5);
  kedai.rotation.y = -0.18;

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfff3e0, roughness: 0.85 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.72 });
  const counterMat = new THREE.MeshStandardMaterial({ color: 0xb47b47, roughness: 0.78 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.6, 2.1), wallMat);
  body.position.set(0, 1.3, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  kedai.add(body);

  // Teal lower wainscot band
  const lowerBand = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.95, 2.16), trimMat);
  lowerBand.position.set(0, 0.48, 0);
  lowerBand.castShadow = true;
  kedai.add(lowerBand);

  // Serving window + wooden counter shelf
  const winBack = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.92, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x263140, roughness: 0.5 })
  );
  winBack.position.set(0, 1.56, 1.02);
  kedai.add(winBack);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.12, 0.52), counterMat);
  counter.position.set(0, 1.08, 1.18);
  counter.castShadow = true;
  kedai.add(counter);

  // Striped Coral & Cream Canopy Awning
  const awning = new THREE.Group();
  awning.position.set(0, 2.26, 1.38);
  awning.rotation.x = 0.28;
  const stripeCount = 7;
  const stripeW = 3.5 / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    const col = i % 2 === 0 ? 0xe11d48 : 0xfffbeb;
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(stripeW, 0.1, 0.95),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 })
    );
    slat.position.set(-1.75 + stripeW * (i + 0.5), 0, 0);
    slat.castShadow = true;
    awning.add(slat);
  }
  kedai.add(awning);

  // Roof signboard
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.44, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 })
  );
  sign.position.set(0, 2.86, 0.96);
  sign.castShadow = true;
  kedai.add(sign);
  env.add(kedai);

  // Stylized Park Bench (back-left)
  const bench = new THREE.Group();
  bench.position.set(-2.35, 0, -2.55);
  bench.rotation.y = 0.22;
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x27303f, roughness: 0.55, metalness: 0.35 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.52), counterMat);
  seat.position.set(0, 0.48, 0);
  seat.castShadow = true;
  bench.add(seat);
  const backRest = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.38, 0.08), counterMat);
  backRest.position.set(0, 0.78, -0.22);
  backRest.rotation.x = -0.15;
  backRest.castShadow = true;
  bench.add(backRest);
  for (const bx of [-0.72, 0.72]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.46), ironMat);
    leg.position.set(bx, 0.24, 0);
    leg.castShadow = true;
    bench.add(leg);
  }
  env.add(bench);

  // Vintage Street Lamp (left)
  const lamp = new THREE.Group();
  lamp.position.set(-3.35, 0, -2.35);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 3.6, 12), ironMat);
  pole.position.y = 1.8;
  pole.castShadow = true;
  lamp.add(pole);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xffd166, emissiveIntensity: 0.55, roughness: 0.2 })
  );
  globe.position.y = 3.68;
  lamp.add(globe);
  env.add(lamp);

  // Terracotta Potted Ornamental Plants framing the terrace
  const potMat = new THREE.MeshStandardMaterial({ color: 0xc96444, roughness: 0.78 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.75 });
  const leafLight = new THREE.MeshStandardMaterial({ color: 0x48bb78, roughness: 0.75 });
  for (const [px, pz, sc] of [[-3.1, -0.6, 1.0], [3.15, -0.8, 0.92], [-0.45, -3.1, 0.85]]) {
    const planter = new THREE.Group();
    planter.position.set(px, 0, pz);
    planter.scale.setScalar(sc);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.44, 14), potMat);
    pot.position.y = 0.22;
    pot.castShadow = true;
    planter.add(pot);
    const bush1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), leafMat);
    bush1.position.set(0, 0.74, 0);
    bush1.castShadow = true;
    planter.add(bush1);
    const bush2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), leafLight);
    bush2.position.set(0.22, 0.94, 0.14);
    bush2.castShadow = true;
    planter.add(bush2);
    env.add(planter);
  }

  scene.add(env);
}

buildOriginalStreetSet();

// ==================== APPLICATION STATE ====================
let manifest = null;
let pngBundle = null;
let mainChar = null;
let castChars = [];
let showCast = false;
let activeTab = "rambut";
let activeFilter = "all";

const PRESET_MAS_KONYOL = {
  face: "face_01_santuy_smirk",
  eyelashes: false,
  rambut: "rambut_01_jambul_tsunami",
  baju: "baju_01_kaos_santuy_toska",
  celana: "celana_01_sarung_tenun_ikat",
  aksesoris: ["aks_27_es_teh_plastik"],
};

const PRESET_MBAK_HIJAB = {
  face: "face_03_senang_ceria",
  eyelashes: true,
  rambut: "rambut_26_krudung_pashmina_rose",
  baju: "baju_28_tunik_muslimah_sage",
  celana: "celana_30_rok_panjang_sage",
  aksesoris: ["aks_11_kacamata_bulat", "aks_23_lanyard_id_card"],
};

const PRESET_BANG_SARANG = {
  face: "face_06_bingung_loading",
  eyelashes: false,
  rambut: "rambut_04_sarang_burung",
  baju: "baju_02_kaos_raglan_oranye",
  celana: "celana_05_jeans_biru_klasik",
  aksesoris: ["aks_28_raket_nyamuk"],
};

const state = structuredClone(PRESET_MAS_KONYOL);

// ==================== UI ELEMENTS ====================
const roleSelect = document.getElementById("roleSelect");
const genderSelect = document.getElementById("genderSelect");
const lockFaceEl = document.getElementById("lockFace");
const lockHairEl = document.getElementById("lockHair");
const toggleLashesEl = document.getElementById("toggleLashes");
const subfilterBar = document.getElementById("subfilterBar");
const assetGrid = document.getElementById("assetGrid");
const recipeSummary = document.getElementById("recipeSummary");
const toastEl = document.getElementById("toast");

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.remove("show"), 1800);
}

async function syncMainCharacter() {
  toggleLashesEl.checked = Boolean(state.eyelashes);
  await mainChar.applyConfig(state);
  updateRecipeSummary();
  renderGrid();
}

function updateRecipeSummary() {
  const r = manifest.categories.rambut.find((x) => x.id === state.rambut)?.name || "-";
  const b = manifest.categories.baju.find((x) => x.id === state.baju)?.name || "-";
  const c = manifest.categories.celana.find((x) => x.id === state.celana)?.name || "-";
  recipeSummary.textContent = `${r} • ${b} • ${c} • ${state.aksesoris.length} aksesoris`;
}

function renderSubfilters() {
  subfilterBar.innerHTML = "";
  let chips = [];
  if (activeTab === "aksesoris") {
    chips = [
      ["all", "Semua (30)"],
      ["headgear", "Kepala (10)"],
      ["eyewear", "Kacamata (5)"],
      ["face", "Wajah (4)"],
      ["neck", "Leher (4)"],
      ["body", "Badan (3)"],
      ["hand_prop", "Tangan (4)"],
    ];
  } else if (activeTab === "faces") {
    chips = [["all", "Semua Ekspresi (8)"]];
  } else if (activeTab === "rambut") {
    chips = [
      ["all", "Semua (30)"],
      ["male", "Pria Konyol"],
      ["female", "Cewek Rapih & Kerudung"],
      ["unisex", "Unisex Konyol"],
    ];
  } else {
    chips = [
      ["all", "Semua (30)"],
      ["male", "Pria"],
      ["female", "Wanita"],
      ["unisex", "Unisex"],
    ];
  }
  if (!chips.some(([v]) => v === activeFilter)) activeFilter = "all";

  for (const [val, label] of chips) {
    const btn = document.createElement("button");
    btn.className = `chip ${activeFilter === val ? "active" : ""}`;
    btn.textContent = label;
    btn.onclick = () => {
      activeFilter = val;
      renderSubfilters();
      renderGrid();
    };
    subfilterBar.appendChild(btn);
  }
}

function renderGrid() {
  assetGrid.innerHTML = "";
  const list =
    activeTab === "faces"
      ? manifest.base.faces
      : manifest.categories[activeTab].filter((it) => {
          if (activeFilter === "all") return true;
          if (activeTab === "aksesoris") return it.socket === activeFilter;
          return it.gender === activeFilter;
        });

  for (const item of list) {
    const card = document.createElement("button");
    card.type = "button";
    const isSelected =
      activeTab === "faces"
        ? state.face === item.id
        : activeTab === "aksesoris"
        ? state.aksesoris.includes(item.id)
        : state[activeTab] === item.id;

    card.className = `asset-card ${isSelected ? "selected" : ""}`;

    const thumbUrl = pngBundle?.[item.png] || `../${item.png}`;
    const metaLabel =
      activeTab === "aksesoris"
        ? item.socket
        : activeTab === "faces"
        ? item.tags[0] || "ekspresi"
        : item.gender;

    card.innerHTML = `
      <div class="thumb-box">
        <img src="${thumbUrl}" alt="${item.name}" />
      </div>
      <div class="asset-title">${item.name}</div>
      <div class="asset-meta">${metaLabel}</div>
    `;

    card.onclick = async () => {
      if (activeTab === "faces") {
        state.face = item.id;
      } else if (activeTab === "aksesoris") {
        if (state.aksesoris.includes(item.id)) {
          state.aksesoris = state.aksesoris.filter((id) => id !== item.id);
        } else {
          state.aksesoris = state.aksesoris.filter((id) => {
            const existing = manifest.categories.aksesoris.find((a) => a.id === id);
            return existing?.socket !== item.socket;
          });
          state.aksesoris.push(item.id);
        }
      } else {
        state[activeTab] = item.id;
        if (activeTab === "rambut") {
          state.eyelashes = item.gender === "female";
        }
      }
      await syncMainCharacter();
    };
    assetGrid.appendChild(card);
  }
}

async function setupCastMode(enabled) {
  showCast = enabled;
  document.getElementById("btnCastToggle").classList.toggle("active", enabled);

  if (enabled && castChars.length === 0) {
    const leftExtra = new Character25D(manifest, { baseUrl: "../", assetBundle: pngBundle });
    leftExtra.group.position.set(-1.42, 0, -0.35);
    leftExtra.setAnimMode("talk");
    await leftExtra.applyConfig(PRESET_MBAK_HIJAB);
    scene.add(leftExtra.group);

    const rightExtra = new Character25D(manifest, { baseUrl: "../", assetBundle: pngBundle });
    rightExtra.group.position.set(1.42, 0, -0.35);
    rightExtra.setFacing(-1);
    rightExtra.setAnimMode("idle");
    await rightExtra.applyConfig(PRESET_BANG_SARANG);
    scene.add(rightExtra.group);

    castChars.push(leftExtra, rightExtra);
  }

  for (const c of castChars) {
    c.group.visible = enabled;
  }

  setCameraPreset(enabled ? "scene" : "front");
}

function setCameraPreset(preset) {
  if (preset === "front") {
    camera.position.set(0.25, 1.38, 3.85);
    controls.target.set(0, 1.05, 0);
  } else if (preset === "parallax") {
    camera.position.set(1.95, 1.48, 3.15);
    controls.target.set(0, 1.05, 0);
  } else if (preset === "scene") {
    camera.position.set(0.45, 1.75, 5.65);
    controls.target.set(0, 1.15, -0.45);
  }
  controls.update();
}

// ==================== WIRE EVENTS ====================
document.getElementById("categoryTabs").addEventListener("click", (e) => {
  const btn = e.target.closest(".tab-btn");
  if (!btn) return;
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  activeTab = btn.dataset.tab;
  activeFilter = "all";
  renderSubfilters();
  renderGrid();
});

document.getElementById("btnRandom").onclick = async () => {
  const next = mainChar.generateRandomConfig({
    role: roleSelect.value,
    gender: genderSelect.value,
    keepSignatureFace: lockFaceEl.checked,
    keepSignatureHair: lockHairEl.checked,
  });
  Object.assign(state, next);
  await syncMainCharacter();

  if (showCast) {
    for (const extra of castChars) {
      const cfg = extra.generateRandomConfig({
        keepSignatureFace: lockFaceEl.checked,
      });
      await extra.applyConfig(cfg);
    }
  }
};

document.getElementById("btnPreset1").onclick = async () => {
  Object.assign(state, structuredClone(PRESET_MAS_KONYOL));
  await syncMainCharacter();
};

document.getElementById("btnPreset2").onclick = async () => {
  Object.assign(state, structuredClone(PRESET_MBAK_HIJAB));
  await syncMainCharacter();
};

toggleLashesEl.onchange = async () => {
  state.eyelashes = toggleLashesEl.checked;
  await syncMainCharacter();
};

document.querySelectorAll("[data-anim]").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll("[data-anim]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    mainChar?.setAnimMode(btn.dataset.anim);
  };
});

document.querySelectorAll("[data-cam]").forEach((btn) => {
  btn.onclick = () => setCameraPreset(btn.dataset.cam);
});

document.getElementById("btnMirror").onclick = () => {
  if (!mainChar) return;
  mainChar.setFacing(-mainChar.facing);
};

document.getElementById("btnCastToggle").onclick = () => setupCastMode(!showCast);

document.getElementById("btnCopyJson").onclick = async () => {
  const jsonText = JSON.stringify(state, null, 2);
  try {
    await navigator.clipboard.writeText(jsonText);
    showToast("Preset JSON disalin ke clipboard!");
  } catch {
    console.log("Character preset JSON:", jsonText);
    showToast("JSON dicetak ke console!");
  }
};

// ==================== RESIZE & RENDER LOOP ====================
function handleResize() {
  const wrap = canvas.parentElement;
  const w = wrap.clientWidth || window.innerWidth;
  const h = wrap.clientHeight || window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
window.addEventListener("resize", handleResize);
handleResize();

const timer = new THREE.Timer();
timer.connect(document);

renderer.setAnimationLoop(() => {
  timer.update();
  const elapsed = timer.getElapsed();
  controls.update();
  if (mainChar) mainChar.update(elapsed);
  for (const c of castChars) {
    if (c.group.visible) c.update(elapsed);
  }
  renderer.render(scene, camera);
});

// ==================== BOOTSTRAP ====================
async function init() {
  const [manifestRes, bundleRes] = await Promise.all([
    fetch("../manifest.json"),
    fetch("../assets/png_bundle.json"),
  ]);
  manifest = await manifestRes.json();
  pngBundle = await bundleRes.json();

  for (const [key, def] of Object.entries(manifest.scriptRoles)) {
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = `Role: ${def.label}`;
    roleSelect.appendChild(opt);
  }

  mainChar = new Character25D(manifest, { baseUrl: "../", assetBundle: pngBundle, castShadow: true });
  scene.add(mainChar.group);

  renderSubfilters();
  await syncMainCharacter();
}

init();

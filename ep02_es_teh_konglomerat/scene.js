/**
 * scene.js — Master 9:16 Photorealistic Three.js r188 ABT Berantai Director (v2 Studio Rebuild)
 * Episode 02: "Jualan Es Teh Rp3.000 Sampai Jadi Konglomerat" (67.0s)
 *
 * Implements README.md Standards Contextually:
 * - Real Equirectangular Tropical Cloud Sky & Dramatic Sunset Sky PMREM IBL Environments
 * - Crisp Golden-Hour Directional Shadow Maps + Warm Ground GI Bounce + Selective Bloom
 * - Authentic README.md Section 4 Cameraman Techniques:
 *   1. Camera Rigging (Diagonal Establishing Crane + Skyscraper Architectural Crane)
 *   2. Target / Aim Constraint (Look-At curved orbits)
 *   3. Follow Path / Spline Animation (CatmullRomCurve3 sweeps through AC cart, Conveyor, & Underground PDET Pipes!)
 *   4. Single Camera Stepped Cuts (crisp comic whip-cuts across street)
 *   5. Procedural Noise / Camera Shake (handheld cramp panic & chaotic protest climax)
 */

import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

import { Stickman25D } from "./characters.js";
import {
  createSharedLibrary,
  createTropicalSkyEnvironment,
  createSunsetSkyEnvironment,
} from "./pbr_library.js";
import {
  buildBaseStreet,
  buildStage1Table,
  buildStage2ACCart,
  buildStage3Factory,
  buildStage4Rivals,
  buildStage4PipeCutaway,
  buildStage5Shortage,
  buildStage5Tower,
  buildStage6Chaos,
  createMoneyParticles,
} from "./worlds.js";
import { DURATION, drawSubtitleOverlay } from "./subtitles.js";

const params = new URLSearchParams(window.location.search);
const isRenderMode = params.get("render") === "1";
const initW = parseInt(params.get("w") || "720", 10);
const initH = parseInt(params.get("h") || "1280", 10);

const displayCanvas = document.getElementById("displayCanvas");
displayCanvas.width = initW;
displayCanvas.height = initH;
const dctx = displayCanvas.getContext("2d");

const sceneBar = document.getElementById("sceneBar");
const hud = document.getElementById("hud");
const btnPlay = document.getElementById("btnPlay");
const scrubber = document.getElementById("scrubber");
const timeLabel = document.getElementById("timeLabel");
const btnExport = document.getElementById("btnExport");
const exportRes = document.getElementById("exportRes");
const exportFps = document.getElementById("exportFps");
const toastEl = document.getElementById("toast");
const masterAudio = document.getElementById("masterAudio");

if (isRenderMode) {
  document.body.classList.add("render-mode");
  sceneBar.classList.add("hidden");
  hud.classList.add("hidden");
}

function showToast(msg, ms = 3500) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(showToast._tid);
  if (ms > 0) showToast._tid = setTimeout(() => toastEl.classList.remove("show"), ms);
}

// ============================================================================
// Three.js Renderer, Real Equirectangular Tropical & Sunset HDR Sky PMREM
// ============================================================================

const glCanvas = document.createElement("canvas");
const renderer = new THREE.WebGLRenderer({
  canvas: glCanvas,
  antialias: true,
  powerPreference: "high-performance",
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.setSize(initW, initH, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.98;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();

// Real Photorealistic Equirectangular Cloud Sky PMREM Environments (Daylight & Sunset!)
const dayEnv = createTropicalSkyEnvironment(renderer);
const sunsetEnv = createSunsetSkyEnvironment(renderer);
scene.background = dayEnv.background;
scene.environment = dayEnv.environment;
scene.environmentIntensity = 0.72;
scene.fog = new THREE.FogExp2(0xd6c7b2, 0.0048);

// Warm Golden-Hour Global Illumination + Crisp Angled Sun Shadows (Matches video_tanah_kosong!)
const hemiLight = new THREE.HemisphereLight(0xd9ecff, 0x7b5d3f, 0.74);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffebd0, 2.25);
sunLight.position.set(19, 25, 16);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 110;
const sd = 28;
sunLight.shadow.camera.left = -sd;
sunLight.shadow.camera.right = sd;
sunLight.shadow.camera.top = sd;
sunLight.shadow.camera.bottom = -sd;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.025;
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0x9bc4f5, 0.48);
fillLight.position.set(-16, 12, -12);
scene.add(fillLight);

const camera = new THREE.PerspectiveCamera(44, initW / initH, 0.15, 220);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(initW, initH), 0.16, 0.48, 1.85);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

function resizeRender(w, h) {
  displayCanvas.width = w;
  displayCanvas.height = h;
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  bloomPass.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

// ============================================================================
// Build Photorealistic PBR Material Library, Worlds & 2.5D Cast
// ============================================================================

const lib = createSharedLibrary();
const street = buildBaseStreet(lib);
scene.add(street.root);

const stage1 = buildStage1Table(lib);
const stage2 = buildStage2ACCart(lib);
const stage3 = buildStage3Factory(lib);
const stage4Rivals = buildStage4Rivals(lib);
const stage4Pipes = buildStage4PipeCutaway(lib);
const stage5Shortage = buildStage5Shortage(lib);
const stage5Tower = buildStage5Tower(lib);
const stage6Chaos = buildStage6Chaos(lib);
const moneyFx = createMoneyParticles();

scene.add(
  stage1.group,
  stage2.group,
  stage3.group,
  stage4Rivals.group,
  stage4Pipes.group,
  stage5Shortage,
  stage5Tower.group,
  stage6Chaos.group,
  moneyFx.group
);

// ============================================================================
// Pre-Computed Follow-Path / Spline Camera Curves (README.md Section 4!)
// ============================================================================

const splineBeat1Crane = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-5.8, 10.2, 10.8),
  new THREE.Vector3(-2.6, 5.4, 7.6),
  new THREE.Vector3(-0.6, 2.5, 4.4),
  new THREE.Vector3(0.15, 2.25, 3.65),
]);

const splineBeat2AC = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-3.3, 2.15, 4.2),
  new THREE.Vector3(-1.4, 2.55, 5.2),
  new THREE.Vector3(0.85, 2.45, 5.15),
  new THREE.Vector3(2.1, 2.35, 4.6),
]);

const splineBeat3Factory = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-2.8, 3.1, 6.2),
  new THREE.Vector3(-0.6, 2.75, 6.9),
  new THREE.Vector3(1.5, 2.85, 6.8),
  new THREE.Vector3(3.1, 2.6, 6.2),
]);

const splineBeat4Pipes = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-3.8, 0.85, 7.2),
  new THREE.Vector3(-0.4, 0.45, 7.4),
  new THREE.Vector3(2.4, 0.3, 7.3),
  new THREE.Vector3(5.4, 0.7, 6.8),
]);

const splineBeat5Tower = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-4.2, 4.8, 19.5),
  new THREE.Vector3(-1.2, 10.2, 22.8),
  new THREE.Vector3(2.8, 15.8, 24.4),
  new THREE.Vector3(4.6, 18.8, 23.6),
]);

// ============================================================================
// Modular 2.5D Comedy Stickman Cast
// ============================================================================

const cast = {
  dadang: null,
  dadangCEO: null,
  queue: [],
  rivals: [],
  citizen: null,
  protesters: [],
  taxOfficers: [],
};

async function initCast() {
  cast.dadang = new Stickman25D(lib.contactShadowTex, { height: 1.9 });
  await cast.dadang.init({
    rambut: "../assets/rambut/png/rambut_01_jambul_tsunami.png",
    baju: "../assets/baju/png/baju_01_kaos_santuy_toska.png",
    celana: "../assets/celana/png/celana_01_sarung_tenun_ikat.png",
    defaultFace: "senang",
    props: {
      cup: { url: "./assets/prop_esteh_cup.png", pivot: "armRight", z: 0.068, order: 16, visible: true },
      ladle: { url: "./assets/prop_ladle.png", pivot: "armRight", z: 0.072, order: 17, visible: false },
      sweat: { url: "./assets/prop_sweat.png", pivot: "head", z: 0.074, order: 18, visible: false },
    },
    back: {
      head: "./assets/dadang_back_head_hair.png",
      baju: "./assets/dadang_back_shirt.png",
      celana: "./assets/dadang_back_sarung.png",
      legs: "./assets/dadang_back_legs.png",
    },
  });
  scene.add(cast.dadang.group);

  cast.dadangCEO = new Stickman25D(lib.contactShadowTex, { height: 1.95 });
  await cast.dadangCEO.init({
    rambut: "../assets/rambut/png/rambut_01_jambul_tsunami.png",
    baju: "../assets/baju/png/baju_11_jas_hitam_formal.png",
    celana: "../assets/celana/png/celana_09_bahan_hitam_kantor.png",
    defaultFace: "ngakak",
    torsoAccessories: [
      "../assets/aksesoris/png/aks_20_dasi_merah_kantor.png",
      "../assets/aksesoris/png/aks_22_kalung_emas_juragan.png",
    ],
    headAccessories: ["../assets/aksesoris/png/aks_13_kacamata_hitam_gaul.png"],
    props: {
      cup: { url: "./assets/prop_esteh_cup.png", pivot: "armRight", z: 0.07, order: 17, visible: true },
      sweat: { url: "./assets/prop_sweat.png", pivot: "head", z: 0.076, order: 19, visible: false },
    },
    back: {
      head: "./assets/dadang_back_head_hair.png",
      baju: "./assets/dadang_ceo_back_suit.png",
      celana: "./assets/dadang_ceo_back_pants.png",
      legs: "./assets/dadang_back_legs.png",
    },
  });
  scene.add(cast.dadangCEO.group);

  const queueSpecs = [
    { r: "rambut_02_nanas_palem", b: "baju_12_jaket_ojol_hijau", c: "celana_05_jeans_biru_klasik", ha: ["aks_07_helm_ojol_hijau"] },
    { r: "rambut_26_krudung_pashmina_rose", b: "baju_28_tunik_muslimah_sage", c: "celana_30_rok_panjang_sage" },
    { r: "rambut_21_kuncir_kuda_rapi", b: "baju_16_seragam_sma_putih", c: "celana_23_rok_lipit_abu_sma" },
    { r: "rambut_03_antena_sinyal", b: "baju_13_rompi_proyek_oranye", c: "celana_10_kargo_hijau_army", ha: ["aks_06_helm_proyek_kuning"] },
    { r: "rambut_25_krudung_segiempat_navy", b: "baju_23_daster_bunga_kuning", c: "celana_27_rok_bunga_daster" },
    { r: "rambut_18_duri_landak", b: "baju_09_kemeja_putih_kantor", c: "celana_09_bahan_hitam_kantor", ta: ["aks_23_lanyard_id_card"] },
    { r: "rambut_19_bob_rapi", b: "baju_27_cardigan_rajut_coral", c: "celana_26_rok_denim_biru" },
    { r: "rambut_17_ekor_komet", b: "baju_19_jersey_bola_merah", c: "celana_17_celana_bola_putih" },
    { r: "rambut_29_krudung_mustard_bros", b: "baju_26_blus_kantor_cream", c: "celana_28_celana_kulot_cream" },
    { r: "rambut_16_tirai_lebay", b: "baju_14_hoodie_abu_tali", c: "celana_12_jogger_abu" },
    { r: "rambut_22_kepang_samping_rapi", b: "baju_29_kaos_oversize_pastel", c: "celana_07_jeans_sobek_gaul" },
  ];
  for (let i = 0; i < queueSpecs.length; i++) {
    const sp = queueSpecs[i];
    const ch = new Stickman25D(lib.contactShadowTex, { height: 1.8 });
    await ch.init({
      rambut: `../assets/rambut/png/${sp.r}.png`,
      baju: `../assets/baju/png/${sp.b}.png`,
      celana: `../assets/celana/png/${sp.c}.png`,
      defaultFace: "senang",
      headAccessories: sp.ha ? sp.ha.map((x) => `../assets/aksesoris/png/${x}.png`) : undefined,
      torsoAccessories: sp.ta ? sp.ta.map((x) => `../assets/aksesoris/png/${x}.png`) : undefined,
    });
    ch.group.position.set(2.3 + i * 1.15, 0.13, -2.55 + (i % 2) * 0.35);
    scene.add(ch.group);
    cast.queue.push(ch);
  }

  const rivalOutfits = [
    { r: "rambut_02_nanas_palem", b: "baju_02_kaos_raglan_oranye", c: "celana_06_jeans_hitam_slim" },
    { r: "rambut_16_tirai_lebay", b: "baju_04_kaos_garis_pelaut", c: "celana_08_chino_khaki" },
    { r: "rambut_18_duri_landak", b: "baju_20_sweater_rajut_kuning", c: "celana_05_jeans_biru_klasik" },
    { r: "rambut_03_antena_sinyal", b: "baju_10_kemeja_flanel_kotak", c: "celana_15_pendek_jeans" },
    { r: "rambut_17_ekor_komet", b: "baju_21_kaos_polo_hijau", c: "celana_11_training_garis_putih" },
    { r: "rambut_23_cepol_rapi_modern", b: "baju_24_daster_batik_biru", c: "celana_25_rok_batik_lilit" },
  ];
  for (let i = 0; i < 10; i++) {
    const sp = rivalOutfits[i % rivalOutfits.length];
    const ch = new Stickman25D(lib.contactShadowTex, { height: 1.8 });
    await ch.init({
      rambut: `../assets/rambut/png/${sp.r}.png`,
      baju: `../assets/baju/png/${sp.b}.png`,
      celana: `../assets/celana/png/${sp.c}.png`,
      defaultFace: "ngakak",
    });
    ch.group.position.set(-12.0 + i * 2.6, 0.25, 6.72);
    ch.group.rotation.y = Math.PI;
    scene.add(ch.group);
    cast.rivals.push(ch);
  }

  cast.citizen = new Stickman25D(lib.contactShadowTex, { height: 1.82 });
  await cast.citizen.init({
    rambut: "../assets/rambut/png/rambut_27_krudung_bergo_sage.png",
    baju: "../assets/baju/png/baju_23_daster_bunga_kuning.png",
    celana: "../assets/celana/png/celana_27_rok_bunga_daster.png",
    defaultFace: "senang",
  });
  cast.citizen.group.position.set(9.35, 0.13, 1.65);
  scene.add(cast.citizen.group);

  const protestPos = [
    [-5.6, 0.6], [-4.8, 1.05], [-3.9, 0.6], [-3.1, 1.25], [-2.3, 0.95], [-1.6, 1.65],
    [2.6, 1.55], [3.3, 1.0], [4.0, 1.3], [4.6, 0.6], [5.3, 1.0], [6.0, 0.65],
  ];
  const protestOutfits = [
    { r: "rambut_02_nanas_palem", b: "baju_05_singlet_putih", c: "celana_13_kolor_santai_biru", ta: ["aks_25_handuk_leher_ronda"] },
    { r: "rambut_18_duri_landak", b: "baju_03_kaos_oblong_putih", c: "celana_16_pendek_kargo_coklat" },
    { r: "rambut_03_antena_sinyal", b: "baju_02_kaos_raglan_oranye", c: "celana_05_jeans_biru_klasik", ta: ["aks_25_handuk_leher_ronda"] },
    { r: "rambut_16_tirai_lebay", b: "baju_15_jaket_denim_biru", c: "celana_11_training_garis_putih" },
    { r: "rambut_17_ekor_komet", b: "baju_22_jaket_bomber_army", c: "celana_10_kargo_hijau_army" },
  ];
  for (let i = 0; i < protestPos.length; i++) {
    const sp = protestOutfits[i % protestOutfits.length];
    const ch = new Stickman25D(lib.contactShadowTex, { height: 1.82 });
    await ch.init({
      rambut: `../assets/rambut/png/${sp.r}.png`,
      baju: `../assets/baju/png/${sp.b}.png`,
      celana: `../assets/celana/png/${sp.c}.png`,
      defaultFace: "emosi",
      torsoAccessories: sp.ta ? sp.ta.map((x) => `../assets/aksesoris/png/${x}.png`) : undefined,
    });
    ch.group.position.set(protestPos[i][0], 0.08, protestPos[i][1]);
    scene.add(ch.group);
    cast.protesters.push(ch);
  }

  const taxPos = [[-0.5, -0.35], [0.55, -0.55], [1.65, -0.25]];
  for (let i = 0; i < taxPos.length; i++) {
    const ch = new Stickman25D(lib.contactShadowTex, { height: 1.88 });
    await ch.init({
      rambut: `../assets/rambut/png/${i === 1 ? "rambut_23_cepol_rapi_modern" : "rambut_16_tirai_lebay"}.png`,
      baju: "../assets/baju/png/baju_17_seragam_pns_khaki.png",
      celana: "../assets/celana/png/celana_19_celana_pns_khaki.png",
      defaultFace: "julid",
      headAccessories: ["../assets/aksesoris/png/aks_12_kacamata_kotak_tebal.png"],
      torsoAccessories: ["../assets/aksesoris/png/aks_23_lanyard_id_card.png"],
    });
    ch.group.position.set(taxPos[i][0], 0.08, taxPos[i][1]);
    scene.add(ch.group);
    cast.taxOfficers.push(ch);
  }
}

// ============================================================================
// Camera Rig & Spline Helpers (README.md Section 4)
// ============================================================================

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t, a, b) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const easeOutCubic = (x) => {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
};
const easeOutBack = (x) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const lerp = (a, b, f) => a + (b - a) * f;

function setTubeProgress(mesh, u, tubularSegs, radialSegs) {
  const segs = Math.floor(clamp01(u) * tubularSegs);
  mesh.geometry.setDrawRange(0, segs * radialSegs * 6);
  mesh.visible = segs > 0;
}

function applyCamera(px, py, pz, lx, ly, lz, fov = 45, shake = 0, t = 0) {
  if (shake > 0) {
    camera.position.set(
      px + Math.sin(t * 27.3) * shake,
      py + Math.cos(t * 33.1) * shake * 0.72,
      pz + Math.sin(t * 19.7) * shake * 0.5
    );
  } else {
    camera.position.set(px, py, pz);
  }
  camera.lookAt(lx, ly, lz);
  if (Math.abs(camera.fov - fov) > 0.05) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
}

function setCam(posA, posB, lookA, lookB, f, fov = 45, shake = 0, t = 0) {
  applyCamera(
    lerp(posA[0], posB[0], f),
    lerp(posA[1], posB[1], f),
    lerp(posA[2], posB[2], f),
    lerp(lookA[0], lookB[0], f),
    lerp(lookA[1], lookB[1], f),
    lerp(lookA[2], lookB[2], f),
    fov,
    shake,
    t
  );
}

function setCamSpline(curve, u, lookA, lookB, fov = 46, shake = 0, t = 0) {
  const pt = curve.getPoint(clamp01(u));
  applyCamera(
    pt.x,
    pt.y,
    pt.z,
    lerp(lookA[0], lookB[0], u),
    lerp(lookA[1], lookB[1], u),
    lerp(lookA[2], lookB[2], u),
    fov,
    shake,
    t
  );
}

// ============================================================================
// Master Deterministic Frame Evaluator (t in [0, 67.0])
// ============================================================================

let isCoverMode = false;

function setSkyMode(mode) {
  if (mode === "sunset") {
    scene.background = sunsetEnv.background;
    scene.environment = sunsetEnv.environment;
    scene.environmentIntensity = 0.85;
    scene.fog.color.setHex(0x6b4540);
    scene.fog.density = 0.0044;
  } else {
    scene.background = dayEnv.background;
    scene.environment = dayEnv.environment;
    scene.environmentIntensity = 0.72;
    scene.fog.color.setHex(0xd6c7b2);
    scene.fog.density = 0.0048;
  }
}

function resetStageDefaults() {
  // Street excavation slabs reset cleanly closed
  street.centerRoadLid.visible = true;
  street.roadSlabs.forEach((slab) => {
    slab.visible = true;
    slab.position.set(slab.userData.baseX, -0.12, 1.45);
    slab.rotation.set(0, 0, 0);
    slab.scale.setScalar(1);
  });
  street.southWalkGroup.visible = true;
  street.southCenterGroup.visible = true;
  street.plotBackdropWall.visible = true;

  // Stage 2 sub-groups reset to full built state
  stage2.group.scale.setScalar(1);
  stage2.cartBaseGroup.visible = true;
  stage2.cartBaseGroup.scale.setScalar(1);
  stage2.cartBaseGroup.position.set(0, 0, 0);
  stage2.umbGroup.visible = true;
  stage2.umbGroup.scale.setScalar(1);
  stage2.cupsGroup.visible = true;
  stage2.cupsGroup.scale.setScalar(1);
  stage2.fridgeGroup.visible = true;
  stage2.fridgeGroup.scale.setScalar(1);
  stage2.fridgeGroup.position.set(-0.92, 1.26, 0.04);
  stage2.akiGroup.visible = true;
  stage2.akiGroup.scale.setScalar(1);
  stage2.akiGroup.position.set(-1.72, 0, 0.24);
  stage2.redCable.visible = true;
  stage2.redCable.geometry.setDrawRange(0, Infinity);
  stage2.blkCable.visible = true;
  stage2.blkCable.geometry.setDrawRange(0, Infinity);
  stage2.acGroup.visible = true;
  stage2.acGroup.scale.setScalar(1);
  stage2.acGroup.position.set(0.95, 1.46, -0.04);
  stage2.mistGroup.visible = true;

  // Stage 3 sub-groups reset to full built state
  stage3.group.scale.setScalar(1);
  stage3.gantryGroup.visible = true;
  stage3.gantryGroup.scale.setScalar(1);
  stage3.vatGroup.visible = true;
  stage3.vatGroup.scale.setScalar(1);
  stage3.teaLiquid.visible = true;
  stage3.teaLiquid.scale.setScalar(1);
  stage3.dispenserGroup.visible = true;
  stage3.feedPipeMesh.visible = true;
  stage3.feedPipeMesh.geometry.setDrawRange(0, Infinity);
  stage3.feedFlanges.forEach((f) => {
    f.mesh.visible = true;
    f.mesh.scale.setScalar(1);
  });
  stage3.facValve.visible = true;
  stage3.facValve.scale.setScalar(1);
  stage3.nozzleHeadGroup.visible = true;
  stage3.nozzleHeadGroup.scale.setScalar(1);
  stage3.pourStream.visible = true;
  stage3.pourStream.scale.setScalar(1);
  stage3.conveyorGroup.visible = true;
  stage3.conveyorGroup.scale.setScalar(1);
  stage3.conveyorCups.forEach((c) => {
    c.visible = true;
    c.scale.setScalar(1);
  });

  // Stage 4A rival stalls reset
  stage4Rivals.group.scale.setScalar(1);
  stage4Rivals.stalls.forEach((s) => {
    s.visible = true;
    s.scale.setScalar(1);
  });
  stage4Rivals.bankruptSigns.forEach((b) => {
    b.visible = false;
    b.scale.setScalar(1);
  });

  // Stage 4B pipes & kitchen reset
  stage4Pipes.mainGlassMesh.visible = true;
  stage4Pipes.mainGlassMesh.geometry.setDrawRange(0, Infinity);
  stage4Pipes.branchGlassMesh.visible = true;
  stage4Pipes.branchGlassMesh.geometry.setDrawRange(0, Infinity);
  stage4Pipes.mainTeaMesh.visible = true;
  stage4Pipes.mainTeaMesh.geometry.setDrawRange(0, Infinity);
  stage4Pipes.branchTeaMesh.visible = true;
  stage4Pipes.branchTeaMesh.geometry.setDrawRange(0, Infinity);
  stage4Pipes.teaWaveFront.visible = false;
  stage4Pipes.branchWaveFront.visible = false;
  stage4Pipes.pipeFlanges.forEach((f) => {
    f.mesh.visible = true;
    f.mesh.scale.setScalar(1);
  });
  stage4Pipes.pipePiers.forEach((p) => {
    p.mesh.visible = true;
    p.mesh.scale.setScalar(1);
  });
  stage4Pipes.meterBox.visible = true;
  stage4Pipes.meterBox.scale.setScalar(1);
  stage4Pipes.pdetValve.visible = true;
  stage4Pipes.pdetValve.scale.setScalar(1);
  stage4Pipes.pdetGauge.visible = true;
  stage4Pipes.pdetGauge.scale.setScalar(1);
  stage4Pipes.faucetStream.visible = true;
  stage4Pipes.faucetStream.scale.setScalar(1);
  stage4Pipes.trenchCaustic.material.opacity = 0.42;
  if (stage4Pipes.citizenCup.userData.tea) {
    stage4Pipes.citizenCup.userData.tea.scale.setScalar(1);
  }
  if (stage4Pipes.citizenCup.userData.iceGroup) {
    stage4Pipes.citizenCup.userData.iceGroup.position.y = 0;
  }

  // Stage 6 chaos reset
  stage6Chaos.galons.forEach((gal) => {
    gal.visible = true;
    gal.scale.setScalar(gal.userData.baseScale);
    gal.position.y = gal.userData.baseY;
  });
  stage6Chaos.banners.forEach((b) => {
    b.visible = true;
    b.scale.setScalar(1);
    b.position.y = b.userData.baseY;
    b.rotation.z = 0;
  });
  stage6Chaos.suvs.forEach((s) => {
    s.group.visible = true;
    s.group.position.set(s.targetX, 0.06, s.targetZ);
    s.group.rotation.set(0, s.targetRotY, 0);
  });
  stage6Chaos.tape.visible = true;
  stage6Chaos.tape.scale.setScalar(1);
}

function evaluateScene(t) {
  if (!cast.dadang) return;

  stage1.group.visible = false;
  stage2.group.visible = false;
  stage3.group.visible = false;
  stage4Rivals.group.visible = false;
  stage4Pipes.group.visible = false;
  stage5Shortage.visible = false;
  stage5Tower.group.visible = false;
  stage6Chaos.group.visible = false;
  moneyFx.group.visible = false;

  resetStageDefaults();

  cast.dadang.group.visible = false;
  cast.dadangCEO.group.visible = false;
  cast.citizen.group.visible = false;
  cast.queue.forEach((c) => (c.group.visible = false));
  cast.rivals.forEach((c) => (c.group.visible = false));
  cast.protesters.forEach((c) => (c.group.visible = false));
  cast.taxOfficers.forEach((c) => (c.group.visible = false));

  // Animate global caustic light shimmer smoothly!
  lib.causticTex.offset.set(t * 0.14, t * 0.1);

  setSkyMode("day");
  sunLight.color.setHex(0xffebd0);
  sunLight.intensity = 2.15;
  hemiLight.intensity = 0.72;

  // ==========================================================================
  // BEAT 1 & 2a (0.00s -> 12.08s): Diagonal Street Crane -> Look-At Orbit Melting Termos
  // ==========================================================================
  if (t < 12.08) {
    stage1.group.visible = true;
    stage1.group.scale.setScalar(1);
    cast.dadang.group.visible = true;
    cast.dadang.group.position.set(0.1, 0.34, -3.9);
    cast.dadang.group.rotation.y = 0;

    if (t < 8.85) {
      cast.dadang.setFace("senang");
      cast.dadang.setProp("cup", true);
      cast.dadang.setProp("ladle", false);
      cast.dadang.setProp("sweat", false);
      cast.dadang.animate(t, "proud");

      stage1.thermosLid.position.set(0, 0.555, 0);
      stage1.thermosLid.rotation.z = 0;
      stage1.meltingIceGroup.scale.setScalar(1.0);
      stage1.puddle.material.opacity = 0;
      stage1.steamPuffs.forEach((p) => (p.material.opacity = 0));

      // README.md #4 & #5: Curved Crane Spline down the Indonesian street onto Dadang's table!
      const u = smooth(t, 0.0, 5.2);
      setCamSpline(splineBeat1Crane, u, [-1.5, 1.4, -3.5], [0.05, 1.25, -3.35], 45);
    } else {
      const hm = smooth(t, 8.85, 11.8);
      sunLight.color.setHex(0xffc970);
      sunLight.intensity = 2.45 + hm * 0.3;

      cast.dadang.setFace("sedih");
      cast.dadang.setProp("cup", false);
      cast.dadang.setProp("sweat", true);
      cast.dadang.animate(t, "sweat_heat");

      stage1.thermosLid.position.set(-0.35, 0.44, 0.12);
      stage1.thermosLid.rotation.z = 0.85;
      stage1.meltingIceGroup.scale.setScalar(Math.max(0.15, 1.0 - hm * 0.85));
      stage1.puddle.material.opacity = hm * 0.78;
      stage1.steamPuffs.forEach((p, idx) => {
        const cycle = (t * 1.4 + idx * 0.25) % 1.0;
        p.position.y = 0.58 + cycle * 0.85;
        p.position.x = Math.sin(t * 4 + idx) * 0.09;
        p.scale.setScalar(0.6 + cycle * 1.15);
        p.material.opacity = hm * (1.0 - cycle) * 0.58;
      });

      // README.md #3: Target/Aim Look-At Orbit around steaming termos & sweating Dadang!
      const ang = lerp(-0.1, -0.52, hm);
      const rad = lerp(5.4, 4.6, hm);
      applyCamera(
        -0.25 + Math.sin(ang) * rad,
        lerp(2.25, 2.05, hm),
        -3.25 + Math.cos(ang) * rad,
        -0.25,
        1.42,
        -3.35,
        43
      );
    }
  }

  // ==========================================================================
  // BEAT 2b & 3a (12.08s -> 23.02s): 1-by-1 Gerobak Ber-AC Build -> Queue Dolly + Shake!
  // ==========================================================================
  else if (t < 23.02) {
    stage2.group.visible = true;

    // 1-by-1 Progressive Assembly synced to narration:
    // 12.08-13.2s: Gerobak Frame + Umbrella + Cups
    // 13.25-14.2s: "pakai kulkas mini" -> Showcase Fridge drops onto left counter
    // 14.50-15.4s: "dan aki truk" -> 12V Battery drops + Red/Black Jumper Cables wire in!
    // 15.25-16.2s: "biar ber-AC!" -> Split AC mounts + Fan spins up + Cold Mist blasts!
    const pCart = easeOutCubic((t - 12.08) / 0.65);
    stage2.cartBaseGroup.visible = pCart > 0.001;
    stage2.cartBaseGroup.scale.set(pCart, pCart, pCart);
    stage2.cartBaseGroup.position.y = (1 - pCart) * -0.22;

    const pUmb = easeOutCubic((t - 12.55) / 0.55);
    stage2.umbGroup.visible = pUmb > 0.001;
    stage2.umbGroup.scale.set(pUmb, pUmb, pUmb);

    const pCups = easeOutCubic((t - 12.92) / 0.38);
    stage2.cupsGroup.visible = pCups > 0.001;
    stage2.cupsGroup.scale.setScalar(pCups);

    const pFridge = easeOutCubic((t - 13.25) / 0.68);
    stage2.fridgeGroup.visible = pFridge > 0.001;
    stage2.fridgeGroup.scale.setScalar(0.25 + pFridge * 0.75);
    stage2.fridgeGroup.position.set(-0.92, 1.26 + (1 - pFridge) * 1.15, 0.04);

    const pAki = easeOutCubic((t - 14.48) / 0.55);
    stage2.akiGroup.visible = pAki > 0.001;
    stage2.akiGroup.scale.setScalar(0.25 + pAki * 0.75);
    stage2.akiGroup.position.set(-1.72 - (1 - pAki) * 0.65, (1 - pAki) * 0.55, 0.24);

    const pCable = clamp01((t - 14.92) / 0.48);
    setTubeProgress(stage2.redCable, pCable, 22, 8);
    setTubeProgress(stage2.blkCable, pCable, 22, 8);

    const pAC = easeOutCubic((t - 15.22) / 0.62);
    stage2.acGroup.visible = pAC > 0.001;
    stage2.acGroup.scale.setScalar(0.22 + pAC * 0.78);
    stage2.acGroup.position.set(0.95 + (1 - pAC) * 0.65, 1.46 + (1 - pAC) * 0.32, -0.04);

    const pMist = clamp01((t - 15.72) / 0.45);
    stage2.mistGroup.visible = pMist > 0.01;
    stage2.acFan.rotation.x = t * 18.0 * pAC;
    stage2.mistPuffs.forEach((m, idx) => {
      const cyc = (t * 1.8 + idx * 0.18) % 1.0;
      m.position.z = 0.2 + cyc * 1.05;
      m.position.y = 1.38 - cyc * 0.16 + Math.sin(t * 7 + idx) * 0.05;
      m.scale.setScalar(0.6 + cyc * 1.05);
      m.material.opacity = pMist * (1.0 - cyc) * 0.48;
    });
    stage2.spark.visible = t >= 15.32 && Math.floor(t * 14) % 3 === 0;
    stage2.spark.rotation.y = t * 10;

    cast.dadang.group.visible = true;
    cast.dadang.group.position.set(0.12, 0.56, -4.05);
    cast.dadang.group.rotation.y = 0;

    if (t < 17.65) {
      cast.dadang.setFace("ngakak");
      cast.dadang.setProp("cup", true);
      cast.dadang.setProp("ladle", false);
      cast.dadang.setProp("sweat", false);
      cast.dadang.animate(t, "proud");

      // README.md #4: Follow-Path Spline framing Cart -> Fridge -> Aki Truk -> AC Blower!
      const u = smooth(t, 12.15, 17.2);
      setCamSpline(splineBeat2AC, u, [-0.55, 1.42, -3.2], [-0.05, 1.5, -3.25], 47);
    } else {
      const qReveal = clamp01((t - 17.65) / 1.4);
      cast.queue.forEach((ch, idx) => {
        const showThreshold = idx / cast.queue.length;
        ch.group.visible = qReveal >= showThreshold * 0.7;
        ch.setFace(idx % 3 === 0 ? "senang" : "smirk");
        ch.animate(t, "queue_wait", idx * 0.7);
      });

      const isCramp = t >= 20.1;
      cast.dadang.setFace(isCramp ? "kaget" : "senang");
      cast.dadang.setProp("cup", !isCramp);
      cast.dadang.setProp("ladle", isCramp);
      cast.dadang.setProp("sweat", isCramp);
      cast.dadang.animate(t, isCramp ? "stir_cramp" : "proud");

      if (t < 20.4) {
        const f = smooth(t, 17.65, 20.4);
        setCam([2.2, 3.1, 6.2], [4.8, 3.8, 7.8], [1.4, 1.4, -3.0], [3.3, 1.3, -2.9], f, 48);
      } else {
        // README.md #6: Procedural Handheld Camera Shake as Dadang's arm cramps!
        const f = smooth(t, 20.4, 22.9);
        setCam([2.4, 2.65, 5.4], [0.95, 2.35, 3.85], [1.0, 1.55, -3.3], [0.55, 1.65, -3.7], f, 44, 0.036, t);
      }
    }
  }

  // ==========================================================================
  // BEAT 3b (23.02s -> 30.35s): 1-by-1 Factory Build (Gantry -> Vat -> Copper Pipe -> Telescoping Conveyor!)
  // ==========================================================================
  else if (t < 30.35) {
    stage3.group.visible = true;
    stage3.emptySign.visible = false;

    // 1. Platform + Gantry Marquee rises (23.02-23.58s)
    const pGantry = easeOutCubic((t - 23.02) / 0.56);
    stage3.gantryGroup.visible = pGantry > 0.001;
    stage3.gantryGroup.scale.set(1, Math.max(0.01, pGantry), 1);

    // 2. Industrial Crystal Vat builds (23.42-24.08s) + Amber Tea fills bottom->top (23.82-24.55s)
    const pVat = easeOutCubic((t - 23.42) / 0.65);
    stage3.vatGroup.visible = pVat > 0.001;
    stage3.vatGroup.scale.setScalar(pVat);

    const pTeaFill = easeOutCubic((t - 23.82) / 0.72);
    stage3.teaLiquid.visible = pTeaFill > 0.01;
    stage3.teaLiquid.scale.set(1, Math.max(0.02, pTeaFill), 1);

    // 3. Hammered Copper Feed Pipe draws out (24.18-24.85s) + Flanges + Valve + Nozzle Head + Stream!
    const pPipe = clamp01((t - 24.18) / 0.68);
    setTubeProgress(stage3.feedPipeMesh, pPipe, 28, 12);
    stage3.feedFlanges.forEach((fl) => {
      const pf = easeOutCubic((pPipe - fl.u) / 0.14);
      fl.mesh.visible = pf > 0.001;
      fl.mesh.scale.setScalar(pf);
    });
    const pValve = easeOutCubic((t - 24.52) / 0.3);
    stage3.facValve.visible = pValve > 0.001;
    stage3.facValve.scale.setScalar(pValve);

    const pHead = easeOutCubic((t - 24.65) / 0.4);
    stage3.nozzleHeadGroup.visible = pHead > 0.001;
    stage3.nozzleHeadGroup.scale.setScalar(pHead);

    const pPour = easeOutCubic((t - 25.0) / 0.36);
    stage3.pourStream.visible = pPour > 0.01;
    stage3.pourStream.scale.set(1 + Math.sin(t * 28) * 0.12, pPour, 1 + Math.cos(t * 28) * 0.12);

    // 4. Motorized Conveyor Belt telescopes cleanly left->right ("plus ban berjalan otomatis kayak pabrik!")
    const pBelt = easeOutCubic((t - 25.25) / 0.92);
    stage3.conveyorGroup.visible = pBelt > 0.001;
    stage3.conveyorGroup.scale.set(Math.max(0.04, pBelt), 1, 1);

    stage3.mixerRotor.rotation.y = t * 3.8 * pVat;
    stage3.facValve.rotation.z = t * 2.5;

    const beltSpan = 6.6;
    const beltReachX = -0.9 + pBelt * beltSpan;
    const cupsActive = clamp01((t - 25.62) / 0.75);
    stage3.conveyorCups.forEach((cup, i) => {
      const u = ((i / 12) + t * 0.24) % 1.0;
      const cx = -0.9 + u * beltSpan;
      cup.position.x = cx;
      cup.position.y = 1.14 + Math.sin(u * Math.PI * 10) * 0.008;
      // Only show cups that fit along the currently-extended conveyor belt!
      cup.visible = cupsActive > 0.01 && cx <= beltReachX - 0.18 && cx >= -0.85;
      cup.scale.setScalar(Math.min(1, cupsActive * 1.4));
    });

    for (let i = 0; i < 5; i++) {
      const ch = cast.queue[i];
      ch.group.visible = t >= 26.2 + i * 0.12;
      ch.group.position.set(6.4 + i * 1.15, 0.13, -2.9 + (i % 2) * 0.4);
      ch.setFace("senang");
      ch.animate(t, "cheer", i * 0.6);
    }

    cast.dadang.group.visible = true;
    cast.dadang.group.position.set(1.9, 0.55, -4.45);
    cast.dadang.group.rotation.y = 0;
    cast.dadang.setFace("ngakak");
    cast.dadang.setProp("cup", true);
    cast.dadang.setProp("ladle", false);
    cast.dadang.setProp("sweat", false);
    cast.dadang.animate(t, t >= 28.2 ? "cheer" : "proud");

    if (t < 28.15) {
      const u = smooth(t, 23.02, 28.0);
      setCamSpline(splineBeat3Factory, u, [-0.5, 2.05, -3.5], [1.1, 1.8, -3.3], 48);
    } else {
      moneyFx.group.visible = true;
      moneyFx.group.position.set(1.6, 1.6, -3.2);
      moneyFx.items.forEach((it) => {
        const cyc = (t * it.speed * 0.55 + it.phase) % 1.0;
        const r = it.radius * (0.45 + cyc * 1.35);
        it.mesh.position.set(Math.cos(it.angle + t * 1.2) * r, cyc * 3.8, Math.sin(it.angle + t * 1.2) * r);
        it.mesh.rotation.set(t * 4 + it.phase, t * 3, t * 2);
      });
      const f = smooth(t, 28.15, 30.3);
      setCam([2.2, 2.75, 5.2], [1.75, 2.45, 3.5], [1.4, 1.85, -3.8], [1.75, 1.85, -4.1], f, 45);
    }
  }

  // ==========================================================================
  // BEAT 4a (30.35s -> 33.98s): 1-by-1 Domino Pop-Up — 10 Indonesian Tenda Lipat Rivals!
  // ==========================================================================
  else if (t < 33.98) {
    stage3.group.visible = true;
    stage4Rivals.group.visible = true;

    stage4Rivals.stalls.forEach((stall, idx) => {
      const startT = 30.35 + idx * 0.14;
      const p = easeOutCubic((t - startT) / 0.38);
      stall.visible = p > 0.001;
      stall.scale.set(0.35 + p * 0.65, p, 0.35 + p * 0.65);

      const ch = cast.rivals[idx];
      ch.group.visible = p > 0.45;
      ch.group.position.set(-12.0 + idx * 2.6, 0.25, 6.72);
      ch.setFace("ngakak");
      ch.animate(t, "cheer", idx * 0.5);
    });

    const f = smooth(t, 30.4, 33.85);
    setCam([-8.2, 3.8, -1.8], [4.2, 3.3, -1.6], [-2.5, 1.45, 5.8], [2.5, 1.45, 5.8], f, 48);
  }

  // ==========================================================================
  // BEAT 4b (33.98s -> 35.42s): Stepped Reaction Cut — Dadang Scheming!
  // ==========================================================================
  else if (t < 35.42) {
    stage3.group.visible = true;
    stage4Rivals.group.visible = true;
    cast.dadang.group.visible = true;
    cast.dadang.group.position.set(0.8, 0.13, -2.5);
    cast.dadang.group.rotation.y = 0;
    cast.dadang.setFace("smirk");
    cast.dadang.setProp("cup", false);
    cast.dadang.setProp("sweat", false);
    cast.dadang.animate(t, "scheme");

    const f = smooth(t, 33.98, 35.4);
    setCam([0.8, 2.05, 1.6], [0.8, 1.9, 0.85], [0.8, 1.45, -2.5], [0.8, 1.45, -2.5], f, 40);
  }

  // ==========================================================================
  // BEAT 4c (35.42s -> 41.45s): Progressive Excavation -> PDET Pipe Assembly -> Real Flowing Tea Wave -> ArchViz Kitchen!
  // ==========================================================================
  else if (t < 41.45) {
    stage3.group.visible = true;
    stage4Pipes.group.visible = true;
    street.southWalkGroup.visible = false;

    // 1. "dia gali trotoar," (35.42-36.35s): 6 asphalt road slabs visibly split & peel away cleanly left->right!
    street.centerRoadLid.visible = t < 36.45;
    street.roadSlabs.forEach((slab, idx) => {
      const pDig = clamp01((t - (35.42 + idx * 0.11)) / 0.36);
      const ed = easeOutCubic(pDig);
      slab.visible = pDig < 0.99;
      slab.position.set(slab.userData.baseX, -0.12 - ed * 0.55, 1.45 + ed * 5.2);
      slab.rotation.x = ed * 0.32;
      slab.scale.setScalar(1 - ed * 0.55);
    });

    // 2. "pasang pipa es teh kayak PDAM" (36.02-37.18s): Glass pipes extrude + Concrete Piers + Copper Flanges + Meter!
    const pGlass = clamp01((t - 36.02) / 1.12);
    const pBranchGlass = clamp01((pGlass - 0.3) / 0.6);
    setTubeProgress(stage4Pipes.mainGlassMesh, pGlass, 52, 16);
    setTubeProgress(stage4Pipes.branchGlassMesh, pBranchGlass, 52, 16);

    stage4Pipes.pipePiers.forEach((pr) => {
      const refP = pr.isMain ? pGlass : pBranchGlass;
      const pp = easeOutCubic((refP - (pr.u - 0.14)) / 0.18);
      pr.mesh.visible = pp > 0.001;
      pr.mesh.scale.set(1, Math.max(0.01, pp), 1);
    });
    stage4Pipes.pipeFlanges.forEach((fl) => {
      const refP = fl.isMain ? pGlass : pBranchGlass;
      const pf = easeOutCubic((refP - fl.u) / 0.12);
      fl.mesh.visible = pf > 0.001;
      fl.mesh.scale.setScalar(pf);
    });

    const pHardware = easeOutCubic((t - 36.68) / 0.48);
    stage4Pipes.meterBox.visible = pHardware > 0.001;
    stage4Pipes.meterBox.scale.setScalar(pHardware);
    stage4Pipes.pdetValve.visible = pHardware > 0.001;
    stage4Pipes.pdetValve.scale.setScalar(pHardware);
    stage4Pipes.pdetGauge.visible = pHardware > 0.001;
    stage4Pipes.pdetGauge.scale.setScalar(pHardware);

    // 3. REAL PROGRESSIVE FLOWING AMBER ICED TEA WAVE UNDERGROUND (37.12-39.05s)!
    const pFlow = clamp01((t - 37.12) / 1.9);
    const pBranchFlow = clamp01((pFlow - 0.32) / 0.62);
    const mainFlowSegs = Math.floor(pFlow * 52);
    const branchFlowSegs = Math.floor(pBranchFlow * 52);
    const exactMainU = mainFlowSegs / 52;
    const exactBranchU = branchFlowSegs / 52;

    setTubeProgress(stage4Pipes.mainTeaMesh, pFlow, 52, 16);
    setTubeProgress(stage4Pipes.branchTeaMesh, pBranchFlow, 52, 16);

    if (mainFlowSegs > 0 && exactMainU < 0.94) {
      stage4Pipes.teaWaveFront.visible = true;
      stage4Pipes.teaWaveFront.position.copy(stage4Pipes.mainPath.getPointAt(exactMainU));
    } else {
      stage4Pipes.teaWaveFront.visible = false;
    }
    if (branchFlowSegs > 0 && exactBranchU < 0.94) {
      stage4Pipes.branchWaveFront.visible = true;
      stage4Pipes.branchWaveFront.position.copy(stage4Pipes.branchPath.getPointAt(exactBranchU));
    } else {
      stage4Pipes.branchWaveFront.visible = false;
    }

    // Faceted Crystal Ice Chunks ride strictly INSIDE the surging amber tea wave (arc-length aligned!)
    stage4Pipes.flowingIce.forEach((item) => {
      const maxU = item.isMain ? 0.86 : 0.92;
      const u = ((item.offset + t * 0.22) % 1.0) * maxU;
      const flowLimit = item.isMain ? exactMainU : exactBranchU;
      item.mesh.visible = flowLimit > 0.06 && u < flowLimit - 0.02;
      if (item.mesh.visible) {
        const pt = item.curve.getPointAt(u);
        item.mesh.position.set(pt.x, pt.y + 0.06, pt.z + 0.16);
        item.mesh.rotation.set(t * 3 + item.offset * 10, t * 2.5, t * 2);
      }
    });

    stage4Pipes.trenchCaustic.material.opacity = 0.05 + pFlow * 0.4;
    stage4Pipes.pipeValves.forEach((v) => (v.rotation.z = -t * 3.5 * pFlow));

    // 4. "langsung ke keran rumah warga!" (39.25-41.45s): Red valve spins, amber tea shoots down into cup & fills up!
    const pValveOpen = clamp01((t - 39.26) / 0.45);
    stage4Pipes.redValve.rotation.z = t * 5.2 * pValveOpen;

    const pPourDown = easeOutCubic((t - 39.42) / 0.42);
    stage4Pipes.faucetStream.visible = pPourDown > 0.01;
    stage4Pipes.faucetStream.scale.set(
      1 + Math.sin(t * 25) * 0.14,
      pPourDown,
      1 + Math.cos(t * 25) * 0.14
    );

    const pCupFill = easeOutCubic((t - 39.68) / 1.15);
    if (stage4Pipes.citizenCup.userData.tea) {
      stage4Pipes.citizenCup.userData.tea.scale.set(1, 0.12 + pCupFill * 0.88, 1);
    }
    if (stage4Pipes.citizenCup.userData.iceGroup) {
      stage4Pipes.citizenCup.userData.iceGroup.position.y = (pCupFill - 1.0) * 0.25;
    }

    cast.citizen.group.visible = true;
    cast.citizen.group.position.set(9.45, 0.13, 1.68);
    cast.citizen.setFace("senang");
    cast.citizen.animate(t, "cheer");

    if (t < 39.25) {
      const u = smooth(t, 35.42, 39.2);
      setCamSpline(splineBeat4Pipes, u, [-0.6, -1.55, 0.6], [2.4, -1.45, 0.8], 48);
    } else {
      const f = smooth(t, 39.25, 41.35);
      setCam([8.45, 2.02, 6.4], [8.88, 1.9, 5.75], [8.88, 1.32, 1.6], [8.92, 1.32, 1.6], f, 44);
    }
  }

  // ==========================================================================
  // BEAT 5a (41.45s -> 43.80s): Stepped Cut — Rivals Bankrupt Boards Slap In 1-by-1!
  // ==========================================================================
  else if (t < 43.8) {
    stage3.group.visible = true;
    stage4Rivals.group.visible = true;

    stage4Rivals.bankruptSigns.forEach((s, idx) => {
      const p = easeOutCubic((t - (41.45 + idx * 0.14)) / 0.26);
      s.visible = p > 0.001;
      const sc = lerp(1.38, 1.0, p);
      s.scale.set(sc, sc, sc);
    });

    cast.rivals.forEach((ch, idx) => {
      ch.group.visible = true;
      ch.group.position.set(-12.0 + idx * 2.6, 0.25, 6.72);
      ch.setFace("sedih");
      ch.animate(t, "sweat_heat", idx * 0.4);
    });

    const f = smooth(t, 41.45, 43.75);
    setCam([-5.2, 3.2, -1.4], [3.6, 3.2, -1.4], [-2.2, 1.35, 5.8], [2.4, 1.35, 5.8], f, 46);
  }

  // ==========================================================================
  // BEAT 5b (43.80s -> 46.62s): Citywide Tea & Ice Shortage!
  // ==========================================================================
  else if (t < 46.62) {
    stage3.group.visible = true;
    stage3.teaLiquid.visible = false;
    stage3.pourStream.visible = false;
    stage3.emptySign.visible = true;
    stage5Shortage.visible = true;

    cast.dadang.group.visible = true;
    cast.dadang.group.position.set(1.15, 0.13, -2.55);
    cast.dadang.group.rotation.y = 0;
    cast.dadang.setFace("bingung");
    cast.dadang.setProp("cup", false);
    cast.dadang.setProp("sweat", true);
    cast.dadang.animate(t, "sweat_heat");

    const f = smooth(t, 43.8, 46.55);
    setCam([0.8, 2.55, 4.8], [-0.2, 2.35, 4.0], [0.2, 1.65, -3.2], [-0.2, 1.75, -3.2], f, 45);
  }

  // ==========================================================================
  // BEAT 5c & 6a (46.62s -> 57.45s): Architectural Sunset Crane -> Floor-by-Floor Tower -> Rooftop Tea -> CEO Dadang!
  // ==========================================================================
  else if (t < 57.45) {
    street.plotBackdropWall.visible = false;
    street.southCenterGroup.visible = false;
    stage5Tower.group.visible = true;

    setSkyMode("sunset");
    sunLight.color.setHex(0xffbe6b);
    sunLight.intensity = 2.05;
    hemiLight.intensity = 0.66;

    stage5Tower.floors.forEach((fl, idx) => {
      const startT = 46.62 + idx * 0.56;
      const p = clamp01((t - startT) / 0.62);
      fl.visible = p > 0.001;
      const sc = easeOutCubic(p);
      fl.scale.set(sc, sc, sc);
    });

    stage5Tower.reactorRings.forEach((r, i) => {
      r.position.y = 5.0 + ((i * 1.65 + t * 1.35) % 6.2);
    });
    stage5Tower.cryoFans.forEach((fn, i) => (fn.rotation.z = t * (i === 0 ? 5.5 : -5.5)));
    stage5Tower.cryoIceGroup.rotation.y = t * 1.2;
    stage5Tower.giantCrownCup.rotation.y = t * 0.65;

    cast.dadangCEO.group.visible = t >= 49.0;
    cast.dadangCEO.group.position.set(0, 16.75, -1.85);
    cast.dadangCEO.group.scale.setScalar(1.0);
    cast.dadangCEO.group.rotation.y = 0;
    cast.dadangCEO.setFace("ngakak");
    cast.dadangCEO.setProp("cup", true);
    cast.dadangCEO.setProp("sweat", false);
    cast.dadangCEO.animate(t, "ceo_chill");

    if (t < 50.35) {
      const u = smooth(t, 46.62, 50.3);
      setCamSpline(splineBeat5Tower, u, [0, 7.2, -6.2], [0, 13.8, -6.2], 48);
    } else if (t < 53.2) {
      const f = smooth(t, 50.35, 53.1);
      const ang = lerp(0.42, -0.38, f);
      applyCamera(Math.sin(ang) * 16.5, 27.6, -6.2 + Math.cos(ang) * 16.5, 0, 22.8, -6.2, 46);
    } else {
      moneyFx.group.visible = t < 55.9;
      moneyFx.group.position.set(0, 16.9, -1.6);
      moneyFx.items.forEach((it) => {
        const cyc = (t * it.speed * 0.45 + it.phase) % 1.0;
        const r = it.radius * 0.95;
        it.mesh.position.set(Math.cos(it.angle + t) * r, cyc * 2.8, Math.sin(it.angle + t) * r);
        it.mesh.rotation.set(t * 3 + it.phase, t * 2, t);
      });

      const f = smooth(t, 53.2, 57.3);
      setCam([-1.8, 18.35, 3.6], [1.3, 18.2, 2.5], [0, 17.75, -2.0], [0, 17.75, -1.9], f, 42);
    }
  }

  // ==========================================================================
  // BEAT 6b & 6c (57.45s -> 67.0s): TWIST KLIMAKS — Progressive Demo Wave -> Driving-In Tax SUVs -> CEO Panic!
  // ==========================================================================
  else {
    street.plotBackdropWall.visible = false;
    street.southCenterGroup.visible = false;
    stage5Tower.group.visible = true;
    stage5Tower.floors.forEach((fl) => {
      fl.visible = true;
      fl.scale.setScalar(1);
    });
    stage5Tower.reactorRings.forEach((r, i) => {
      r.position.y = 5.0 + ((i * 1.65 + t * 1.35) % 6.2);
    });
    stage5Tower.cryoFans.forEach((fn, i) => (fn.rotation.z = t * (i === 0 ? 5.5 : -5.5)));
    stage5Tower.cryoIceGroup.rotation.y = t * 1.2;
    stage5Tower.giantCrownCup.rotation.y = t * 0.65;

    setSkyMode("sunset");
    sunLight.color.setHex(0xffab5e);
    sunLight.intensity = 1.75;
    hemiLight.intensity = 0.6;

    stage6Chaos.group.visible = true;

    // 1. 19L Aqua Gallons & Protest Banners surge in staggered waves (57.45-58.65s)!
    stage6Chaos.galons.forEach((gal, idx) => {
      const pg = easeOutCubic((t - (57.45 + idx * 0.055)) / 0.34);
      gal.visible = pg > 0.001;
      gal.scale.setScalar(gal.userData.baseScale * pg);
      gal.position.y = gal.userData.baseY + (1 - pg) * 0.9;
    });

    stage6Chaos.banners.forEach((b, idx) => {
      const pb = easeOutCubic((t - (57.62 + idx * 0.16)) / 0.38);
      b.visible = pb > 0.001;
      b.scale.setScalar(pb);
      b.position.y = b.userData.baseY - (1 - pb) * 1.2 + Math.sin(t * 9.5 + idx * 1.7) * 0.14 * pb;
      b.rotation.z = Math.sin(t * 6.0 + idx) * 0.06;
    });

    // 2. Sculpted Black Government Tax SUVs physically DRIVE IN with spinning wheels & brake pitch (59.45-60.95s)!
    const pDrive = easeOutCubic((t - 59.45) / 1.42);
    const brakeDip = pDrive > 0.72 && pDrive < 1.0 ? Math.sin(((pDrive - 0.72) / 0.28) * Math.PI) * 0.045 : 0;
    stage6Chaos.suvs.forEach((suv, idx) => {
      suv.group.visible = t >= 59.35;
      const curX = lerp(suv.startX, suv.targetX, pDrive);
      suv.group.position.set(curX, 0.06, suv.targetZ);
      suv.group.rotation.set(0, suv.targetRotY, idx === 0 ? -brakeDip : -brakeDip);
      const distTraveled = Math.abs(curX - suv.startX);
      suv.wheels.forEach((w) => {
        w.rotation.z = -distTraveled / 0.36;
      });
    });

    // 3. "DILARANG MASUK • SEGEL PAJAK" yellow tape stretches across gate (60.55-61.25s)!
    const pTape = easeOutCubic((t - 60.55) / 0.65);
    stage6Chaos.tape.visible = pTape > 0.01;
    stage6Chaos.tape.scale.set(Math.max(0.02, pTape), 1, 1);

    const flashA = Math.floor(t * 10) % 2 === 0;
    stage6Chaos.sirens.forEach((sr, idx) => {
      const redOn = idx % 2 === 0 ? flashA : !flashA;
      sr.red.material.emissiveIntensity = redOn ? 4.4 : 0.25;
      sr.blue.material.emissiveIntensity = redOn ? 0.25 : 4.4;
      sr.light.color.setHex(redOn ? 0xef4444 : 0x3b82f6);
    });

    cast.protesters.forEach((ch, idx) => {
      const pp = easeOutCubic((t - (57.45 + idx * 0.06)) / 0.45);
      ch.group.visible = pp > 0.01;
      ch.setFace("emosi");
      ch.animate(t, "protest", idx * 0.45);
    });

    cast.taxOfficers.forEach((ch, idx) => {
      ch.group.visible = t >= 60.35 + idx * 0.14;
      ch.setFace("julid");
      ch.animate(t, "stern", idx * 0.5);
    });

    cast.dadangCEO.group.visible = true;
    cast.dadangCEO.group.position.set(0, 16.75, -1.85);
    cast.dadangCEO.group.scale.setScalar(1.0);
    cast.dadangCEO.group.rotation.y = 0;
    cast.dadangCEO.setFace("kaget");
    cast.dadangCEO.setProp("cup", true);
    cast.dadangCEO.setProp("sweat", true);
    cast.dadangCEO.animate(t, "shocked");

    if (t < 59.45) {
      const f = smooth(t, 57.45, 59.4);
      setCam([-1.8, 4.9, 13.4], [-0.4, 3.6, 11.4], [-0.2, 1.5, 0.4], [-0.1, 1.45, 0.6], f, 48, 0.044, t);
    } else if (t < 62.15) {
      // Wide-to-medium tracking catching BOTH Black Petugas Pajak SUVs driving in & braking in front of the gate!
      const f = smooth(t, 59.45, 62.1);
      setCam([0.8, 3.2, 9.2], [0.2, 2.45, 7.2], [0.0, 1.25, -1.4], [0.1, 1.25, -1.4], f, 47, 0.036, t);
    } else {
      const f = smooth(t, 62.15, 66.2);
      setCam([1.5, 18.35, 2.8], [0.45, 18.1, 1.15], [0.0, 17.75, -1.85], [0.0, 17.78, -1.85], f, 41, 0.025, t);
    }
  }
}

// ============================================================================
// Native 1080x1920 Hero Cover Pose Helper (Called by make_cover.py!)
// ============================================================================

window.renderCoverPose = function (w = 1080, h = 1920) {
  isCoverMode = true;
  resizeRender(w, h);
  resetStageDefaults();

  stage1.group.visible = false;
  stage2.group.visible = false;
  stage3.group.visible = false;
  stage4Rivals.group.visible = false;
  stage4Pipes.group.visible = false;
  stage5Shortage.visible = false;
  stage5Tower.group.visible = true;
  stage5Tower.floors.forEach((fl) => {
    fl.visible = true;
    fl.scale.setScalar(1);
  });
  stage6Chaos.group.visible = true;
  street.plotBackdropWall.visible = false;
  street.centerRoadLid.visible = true;
  street.southWalkGroup.visible = true;
  street.southCenterGroup.visible = false;

  cast.dadang.group.visible = false;
  cast.citizen.group.visible = false;
  cast.queue.forEach((c) => (c.group.visible = false));
  cast.rivals.forEach((c) => (c.group.visible = false));
  cast.protesters.forEach((c) => (c.group.visible = false));
  cast.taxOfficers.forEach((c) => (c.group.visible = false));

  setSkyMode("sunset");
  sunLight.color.setHex(0xffbe6b);
  sunLight.intensity = 2.1;
  hemiLight.intensity = 0.68;

  cast.dadangCEO.group.visible = true;
  cast.dadangCEO.group.position.set(0.0, 0.52, 6.55);
  cast.dadangCEO.group.scale.setScalar(1.06);
  cast.dadangCEO.group.rotation.y = 0;
  cast.dadangCEO.setFace("ngakak");
  cast.dadangCEO.setProp("cup", true);
  cast.dadangCEO.setProp("sweat", false);
  cast.dadangCEO.animate(2.2, "ceo_chill");

  moneyFx.group.visible = true;
  moneyFx.group.position.set(0, 1.8, 4.4);
  moneyFx.items.forEach((it, idx) => {
    const a = (idx / moneyFx.items.length) * Math.PI * 2;
    const r = 1.85 + (idx % 3) * 0.7;
    it.mesh.position.set(Math.cos(a) * r, 0.5 + (idx % 5) * 0.72, Math.sin(a) * 0.6);
    it.mesh.rotation.set(idx * 0.8, idx * 0.5, idx * 0.3);
  });

  stage6Chaos.banners.forEach((b) => (b.visible = false));
  stage6Chaos.sirens.forEach((sr) => {
    sr.red.material.emissiveIntensity = 4.4;
    sr.blue.material.emissiveIntensity = 4.4;
  });

  camera.fov = 50;
  camera.updateProjectionMatrix();
  camera.position.set(0.0, 2.35, 13.8);
  camera.lookAt(0.0, 6.2, -6.2);

  composer.render();
  dctx.clearRect(0, 0, w, h);
  dctx.drawImage(glCanvas, 0, 0, w, h);
  return true;
};

// ============================================================================
// Render Frame, Playback Loop & 1-Click GPU Video+Audio Exporter
// ============================================================================

let curTime = 0;
let playing = false;
let lastRaf = 0;
let exporting = false;
let audioCtx = null;
let mediaSrcNode = null;
let mediaDestNode = null;

function renderAt(t, drawSubs = true) {
  curTime = Math.max(0, Math.min(DURATION, t));
  evaluateScene(curTime);
  composer.render();
  dctx.clearRect(0, 0, displayCanvas.width, displayCanvas.height);
  dctx.drawImage(glCanvas, 0, 0, displayCanvas.width, displayCanvas.height);
  if (drawSubs) {
    drawSubtitleOverlay(dctx, displayCanvas.width, displayCanvas.height, curTime);
  }
  scrubber.value = curTime.toFixed(2);
  timeLabel.textContent = `${curTime.toFixed(2)}s / ${DURATION.toFixed(1)}s`;
}

window.renderAtTime = (t, subs = true) => {
  isCoverMode = false;
  renderAt(t, subs);
};

function ensureAudioGraph() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    mediaSrcNode = audioCtx.createMediaElementSource(masterAudio);
    mediaDestNode = audioCtx.createMediaStreamDestination();
    mediaSrcNode.connect(audioCtx.destination);
    mediaSrcNode.connect(mediaDestNode);
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function tick(now) {
  requestAnimationFrame(tick);
  if (isCoverMode) return;
  if (playing) {
    if (!masterAudio.paused && !Number.isNaN(masterAudio.currentTime)) {
      curTime = masterAudio.currentTime;
    } else if (lastRaf) {
      curTime += (now - lastRaf) / 1000;
    }
    if (curTime >= DURATION) {
      curTime = DURATION;
      playing = false;
      masterAudio.pause();
      btnPlay.textContent = "Play";
      if (exporting) finishExport();
    }
    renderAt(curTime, true);
  }
  lastRaf = now;
}

btnPlay.addEventListener("click", () => {
  if (exporting) return;
  ensureAudioGraph();
  if (!playing) {
    if (curTime >= DURATION - 0.1) curTime = 0;
    masterAudio.currentTime = curTime;
    masterAudio.play().catch(() => {});
    playing = true;
    btnPlay.textContent = "Pause";
  } else {
    playing = false;
    masterAudio.pause();
    btnPlay.textContent = "Play";
  }
});

scrubber.addEventListener("input", () => {
  if (exporting) return;
  const v = parseFloat(scrubber.value);
  if (playing) masterAudio.currentTime = v;
  renderAt(v, true);
});

document.querySelectorAll(".chip").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (exporting) return;
    const targetT = parseFloat(btn.dataset.t);
    if (playing) masterAudio.currentTime = targetT;
    renderAt(targetT, true);
  });
});

let recorder = null;
let recChunks = [];
let recExt = "mp4";

function finishExport() {
  exporting = false;
  btnExport.classList.remove("recording");
  btnExport.textContent = "Export Video + Audio";
  btnPlay.disabled = false;
  exportRes.disabled = false;
  exportFps.disabled = false;
  if (recorder && recorder.state !== "inactive") recorder.stop();
}

btnExport.addEventListener("click", async () => {
  if (exporting) {
    playing = false;
    masterAudio.pause();
    finishExport();
    showToast("Export dibatalkan.", 2500);
    return;
  }

  ensureAudioGraph();
  const [ew, eh] = exportRes.value.split("x").map(Number);
  const fps = parseInt(exportFps.value, 10);
  resizeRender(ew, eh);

  const canvasStream = displayCanvas.captureStream(fps);
  const combined = new MediaStream([
    ...canvasStream.getVideoTracks(),
    ...mediaDestNode.stream.getAudioTracks(),
  ]);

  const candidates = [
    { mime: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", ext: "mp4" },
    { mime: "video/mp4", ext: "mp4" },
    { mime: "video/webm;codecs=vp9,opus", ext: "webm" },
    { mime: "video/webm;codecs=vp8,opus", ext: "webm" },
  ];
  let chosen = candidates[candidates.length - 1];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mime)) {
      chosen = c;
      break;
    }
  }
  recExt = chosen.ext;
  recChunks = [];
  recorder = new MediaRecorder(combined, {
    mimeType: chosen.mime,
    videoBitsPerSecond: ew >= 1080 ? 12_000_000 : 7_500_000,
    audioBitsPerSecond: 192_000,
  });

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) recChunks.push(ev.data);
  };
  recorder.onstop = () => {
    const blob = new Blob(recChunks, { type: chosen.mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `es_teh_konglomerat_${ew}x${eh}_${fps}fps.${recExt}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
    showToast(`Selesai! Video tersimpan (.${recExt}) — ${(blob.size / 1048576).toFixed(1)} MB`, 6000);
  };

  exporting = true;
  btnExport.classList.add("recording");
  btnExport.textContent = "Stop Export...";
  btnPlay.disabled = true;
  exportRes.disabled = true;
  exportFps.disabled = true;

  curTime = 0;
  masterAudio.currentTime = 0;
  renderAt(0, true);
  recorder.start(250);
  await masterAudio.play().catch(() => {});
  playing = true;
  showToast(`Merekam ${ew}×${eh} @ ${fps} FPS + Audio (${DURATION.toFixed(0)}s)...`, 0);
});

(async () => {
  await Promise.all([
    document.fonts.load('800 54px "Poppins"'),
    document.fonts.load('700 32px "Poppins"'),
    initCast(),
  ]);
  await document.fonts.ready;
  renderAt(0, true);
  window.__EP02_READY__ = true;
  requestAnimationFrame(tick);
})();

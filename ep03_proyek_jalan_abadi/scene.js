/**
 * scene.js — Master 9:16 Photorealistic Three.js r188 ABT Berantai Director (EP03)
 * Episode 03: "Nambal 1 Retakan Aspal -> Proyek Jalan Abadi" (67.0s)
 *
 * Implements README.md Standards Contextually:
 * - Equirectangular Tropical Daylight & Golden Hour Sunset HDR Sky PMREM IBL
 * - Crisp Directional Shadow Maps + Warm Ground GI Bounce + Selective Bloom
 * - Authentic README.md Section 4 Cameraman Techniques:
 *   1. Crane Spline Establishing Shot (Beat 1)
 *   2. Handheld Procedural Camera Shake + Orbit (Beat 2 & Beat 8 Impact)
 *   3. Low Glossy Dolly-Track (Beat 3 Concrete Mixer & Mirror-Gloss Asphalt)
 *   4. Hard Stepped Cuts (Beat 4 Excavator, Beat 5b, Beat 7b Tearful Close-up)
 *   5. Follow-Path Spline (Beat 5b Cable Conduits, Beat 6 Architectural Mega-Pit Crane Pullback)
 *   6. 1-Point Perspective Ceremonial Dolly-In (Beat 7a Inauguration Ribbon Cutting)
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
  buildStage1Crack,
  buildStage2Tahap1,
  buildStage3MixerGlossy,
  buildStage4ExcavatorPipes,
  buildStage5PatchAndCables,
  buildStage6MegaPitAndCrane,
  buildStage7Inauguration,
  buildStage8Sedan,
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
// Three.js Renderer, Photorealistic Sky PMREM & Lighting Rig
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
const dayEnv = createTropicalSkyEnvironment(renderer);
const sunsetEnv = createSunsetSkyEnvironment(renderer);
scene.background = dayEnv.background;
scene.environment = dayEnv.environment;
scene.environmentIntensity = 0.72;
scene.fog = new THREE.FogExp2(0xd6c7b2, 0.0046);

const hemiLight = new THREE.HemisphereLight(0xd9ecff, 0x7b5d3f, 0.74);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffebd0, 2.25);
sunLight.position.set(19, 25, 16);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 115;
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

const camera = new THREE.PerspectiveCamera(44, initW / initH, 0.15, 230);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(initW, initH), 0.15, 0.46, 1.88);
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
// Build Shared PBR Library, 360° Street + 8 Modular Sculpted Stages
// ============================================================================

const lib = createSharedLibrary();
const street = buildBaseStreet(lib);
scene.add(street.root);

const stage1 = buildStage1Crack();
const stage2 = buildStage2Tahap1(lib);
const stage3 = buildStage3MixerGlossy(lib);
const stage4 = buildStage4ExcavatorPipes(lib);
const stage5 = buildStage5PatchAndCables(lib);
const stage6 = buildStage6MegaPitAndCrane(lib);
const stage7 = buildStage7Inauguration(lib);
const stage8 = buildStage8Sedan(lib);

scene.add(
  stage1.group,
  stage2.group,
  stage3.group,
  stage4.group,
  stage5.freshPatchGroup,
  stage5.cableRigGroup,
  stage6.group,
  stage7.newRoadGroup,
  stage7.ceremonyGroup,
  stage8.group
);

// ============================================================================
// Pre-Computed Follow-Path / Crane Spline Camera Curves (README.md Section 4)
// ============================================================================

const splineBeat1Crane = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-4.6, 6.4, 9.6),
  new THREE.Vector3(-1.9, 3.8, 6.8),
  new THREE.Vector3(-0.55, 2.35, 5.15),
  new THREE.Vector3(-0.22, 1.92, 4.35),
]);

const splineBeat5Cables = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-2.4, 5.2, 8.9),
  new THREE.Vector3(-0.8, 5.05, 9.0),
  new THREE.Vector3(0.6, 4.95, 8.8),
  new THREE.Vector3(1.6, 5.05, 8.5),
]);

const splineBeat6Pit = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-3.8, 4.2, 9.2),
  new THREE.Vector3(-1.4, 6.4, 13.8),
  new THREE.Vector3(1.1, 8.8, 19.8),
  new THREE.Vector3(2.2, 10.6, 24.8),
]);

// ============================================================================
// Modular 2.5D Comedy Stickman Cast
// ============================================================================

const cast = {
  dadang: null,
  workerT1A: null,
  workerT1B: null,
  workerT2A: null,
  workerT2B: null,
  workerT3A: null,
  workerT3B: null,
  pejabat: null,
  warga1: null,
  warga2: null,
  warga3: null,
};

async function initCast() {
  const mk = async (cfg) => {
    const ch = new Stickman25D(lib.contactShadowTex, { height: cfg.height || 1.85 });
    await ch.init(cfg);
    ch.group.visible = false;
    scene.add(ch.group);
    return ch;
  };

  cast.dadang = await mk({
    rambut: "../assets/rambut/png/rambut_01_jambul_tsunami.png",
    baju: "../assets/baju/png/baju_01_kaos_santuy_toska.png",
    celana: "../assets/celana/png/celana_01_sarung_tenun_ikat.png",
    defaultFace: "bingung",
    props: {
      sweat: { url: "./assets/prop_sweat.png", pivot: "head", z: 0.068, order: 17 },
      tear: { url: "./assets/prop_tear.png", pivot: "head", z: 0.066, order: 17 },
    },
    back: {
      legs: "./assets/dadang_back_legs.png",
      celana: "./assets/dadang_back_sarung.png",
      baju: "./assets/dadang_back_shirt.png",
      head: "./assets/dadang_back_head_hair.png",
    },
  });

  // Tim 1 — Proyek Jalan (Rompi Oranye + Helm Kuning)
  cast.workerT1A = await mk({
    rambut: "../assets/rambut/png/rambut_07_sapu_ijuk.png",
    baju: "../assets/baju/png/baju_13_rompi_proyek_oranye.png",
    celana: "../assets/celana/png/celana_05_jeans_biru_klasik.png",
    headAccessories: ["../assets/aksesoris/png/aks_06_helm_proyek_kuning.png"],
    defaultFace: "smirk",
  });
  cast.workerT1B = await mk({
    rambut: "../assets/rambut/png/rambut_05_brokoli_kribo.png",
    baju: "../assets/baju/png/baju_13_rompi_proyek_oranye.png",
    celana: "../assets/celana/png/celana_10_kargo_hijau_army.png",
    headAccessories: ["../assets/aksesoris/png/aks_06_helm_proyek_kuning.png"],
    defaultFace: "emosi",
  });

  // Tim 2 — Pipa Air (Rompi Biru + Helm Putih)
  cast.workerT2A = await mk({
    rambut: "../assets/rambut/png/rambut_03_antena_sinyal.png",
    baju: "./assets/baju_rompi_proyek_biru.png",
    celana: "../assets/celana/png/celana_06_jeans_hitam_slim.png",
    headAccessories: ["./assets/aks_helm_proyek_putih.png"],
    defaultFace: "smirk",
  });
  cast.workerT2B = await mk({
    rambut: "../assets/rambut/png/rambut_18_duri_landak.png",
    baju: "./assets/baju_rompi_proyek_biru.png",
    celana: "../assets/celana/png/celana_05_jeans_biru_klasik.png",
    headAccessories: ["./assets/aks_helm_proyek_putih.png"],
    defaultFace: "senang",
  });

  // Tim 3 — Kabel Bawah Tanah (Rompi Kuning + Helm Merah)
  cast.workerT3A = await mk({
    rambut: "../assets/rambut/png/rambut_06_jamur_payung.png",
    baju: "./assets/baju_rompi_proyek_kuning.png",
    celana: "../assets/celana/png/celana_10_kargo_hijau_army.png",
    headAccessories: ["./assets/aks_helm_proyek_merah.png"],
    defaultFace: "emosi",
  });
  cast.workerT3B = await mk({
    rambut: "../assets/rambut/png/rambut_12_mie_instan.png",
    baju: "./assets/baju_rompi_proyek_kuning.png",
    celana: "../assets/celana/png/celana_06_jeans_hitam_slim.png",
    headAccessories: ["./assets/aks_helm_proyek_merah.png"],
    defaultFace: "smirk",
  });

  // Pejabat Fiktif Non-Partisan (Jas Hitam + Dasi Merah + Kumis + Kacamata)
  cast.pejabat = await mk({
    rambut: "../assets/rambut/png/rambut_09_botak_3_helai.png",
    baju: "../assets/baju/png/baju_11_jas_hitam_formal.png",
    celana: "../assets/celana/png/celana_09_bahan_hitam_kantor.png",
    torsoAccessories: ["../assets/aksesoris/png/aks_20_dasi_merah_kantor.png"],
    headAccessories: [
      "../assets/aksesoris/png/aks_12_kacamata_kotak_tebal.png",
      "../assets/aksesoris/png/aks_16_kumis_melintir.png",
    ],
    defaultFace: "senang",
  });

  // 3 Cheering Neighborhood Residents (Beat 7a Peresmian)
  cast.warga1 = await mk({
    rambut: "../assets/rambut/png/rambut_23_cepol_rapi_modern.png",
    baju: "../assets/baju/png/baju_23_daster_bunga_kuning.png",
    celana: "../assets/celana/png/celana_27_rok_bunga_daster.png",
    defaultFace: "senang",
  });
  cast.warga2 = await mk({
    rambut: "../assets/rambut/png/rambut_02_nanas_palem.png",
    baju: "../assets/baju/png/baju_10_kemeja_flanel_kotak.png",
    celana: "../assets/celana/png/celana_08_chino_khaki.png",
    defaultFace: "ngakak",
  });
  cast.warga3 = await mk({
    rambut: "../assets/rambut/png/rambut_27_krudung_bergo_sage.png",
    baju: "../assets/baju/png/baju_28_tunik_muslimah_sage.png",
    celana: "../assets/celana/png/celana_30_rok_panjang_sage.png",
    defaultFace: "senang",
  });
}

// ============================================================================
// Math, Easing & Progressive 1-per-1 Build Helpers (Zero Overshoot!)
// ============================================================================

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (x) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};
const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);

function placeChar(ch, x, y, z, rotY = 0, face = "smirk", anim = "idle", t = 0, phase = 0) {
  if (!ch) return;
  ch.group.visible = true;
  ch.group.position.set(x, y, z);
  ch.group.rotation.y = rotY;
  ch.setFace(face);
  ch.animate(t, anim, phase);
}

/**
 * Drops an item cleanly from dropHeight down onto baseY using easeOutCubic (ZERO floating overshoot!).
 */
function dropItem(obj, u, baseY = 0, dropHeight = 2.6, scaleIn = true) {
  const c = clamp01(u);
  if (c <= 0.001) {
    obj.visible = false;
    return;
  }
  obj.visible = true;
  const e = easeOutCubic(c);
  obj.position.y = lerp(baseY + dropHeight, baseY, e);
  if (scaleIn) {
    const sc = lerp(0.45, 1.0, e);
    obj.scale.set(sc, sc, sc);
  } else {
    obj.scale.set(1, 1, 1);
  }
}

/**
 * Progressive TubeGeometry reveal via setDrawRange + aligned leading tip via getPointAt/getTangentAt!
 */
const _tmpPt = new THREE.Vector3();
const _tmpTan = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);
function setTubeProgress(conduit, u) {
  const c = clamp01(u);
  if (c <= 0.005) {
    conduit.mesh.visible = false;
    conduit.head.visible = false;
    return;
  }
  conduit.mesh.visible = true;
  const segs = Math.max(1, Math.floor(c * conduit.tubularSegs));
  conduit.mesh.geometry.setDrawRange(0, segs * conduit.radialSegs * 6);
  const actualU = segs / conduit.tubularSegs;
  conduit.curve.getPointAt(actualU, _tmpPt);
  conduit.curve.getTangentAt(actualU, _tmpTan);
  conduit.head.visible = actualU < 0.99;
  conduit.head.position.copy(_tmpPt);
  conduit.head.quaternion.setFromUnitVectors(_upVec, _tmpTan.normalize());
}

// ============================================================================
// Camera Helpers (Target / Spline / Shake)
// ============================================================================

const camPos = new THREE.Vector3();
const camTarget = new THREE.Vector3();

function setCam(px, py, pz, tx, ty, tz, fov = 44) {
  camPos.set(px, py, pz);
  camTarget.set(tx, ty, tz);
  if (Math.abs(camera.fov - fov) > 0.05) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
}

function setCamSpline(curve, u, tx, ty, tz, fov = 44) {
  curve.getPoint(clamp01(u), camPos);
  camTarget.set(tx, ty, tz);
  if (Math.abs(camera.fov - fov) > 0.05) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
}

function applyCamera(shakeAmp = 0, t = 0) {
  if (shakeAmp > 0.0001) {
    const sx = (Math.sin(t * 47.3) + Math.cos(t * 73.1) * 0.5) * shakeAmp;
    const sy = (Math.cos(t * 53.7) + Math.sin(t * 81.2) * 0.5) * shakeAmp;
    camera.position.set(camPos.x + sx, camPos.y + sy, camPos.z);
    camera.lookAt(camTarget.x + sx * 0.35, camTarget.y + sy * 0.35, camTarget.z);
  } else {
    camera.position.copy(camPos);
    camera.lookAt(camTarget);
  }
}

// ============================================================================
// Lighting Mood Presets (Crisp Tropical Daylight vs Dramatic Golden Sunset)
// ============================================================================

function setDaylightMood() {
  scene.background = dayEnv.background;
  scene.environment = dayEnv.environment;
  scene.environmentIntensity = 0.72;
  scene.fog.color.setHex(0xd6c7b2);
  scene.fog.density = 0.0046;
  hemiLight.color.setHex(0xd9ecff);
  hemiLight.groundColor.setHex(0x7b5d3f);
  hemiLight.intensity = 0.74;
  sunLight.color.setHex(0xffebd0);
  sunLight.intensity = 2.25;
  sunLight.position.set(19, 25, 16);
  fillLight.color.setHex(0x9bc4f5);
  fillLight.intensity = 0.48;
  renderer.toneMappingExposure = 0.98;
}

function setGoldenHourMood() {
  scene.background = sunsetEnv.background;
  scene.environment = sunsetEnv.environment;
  scene.environmentIntensity = 0.78;
  scene.fog.color.setHex(0xc88e66);
  scene.fog.density = 0.0052;
  hemiLight.color.setHex(0xffcfa0);
  hemiLight.groundColor.setHex(0x523626);
  hemiLight.intensity = 0.68;
  sunLight.color.setHex(0xffb56b);
  sunLight.intensity = 2.55;
  sunLight.position.set(24, 15, 14);
  fillLight.color.setHex(0x7aa4e0);
  fillLight.intensity = 0.42;
  renderer.toneMappingExposure = 0.95;
}

// ============================================================================
// Deterministic Reset Before Every Frame (Flawless Scrubbing!)
// ============================================================================

function resetStageDefaults() {
  setDaylightMood();

  // Road defaults: Intact center road, 360° south buildings ON
  street.roadCenterIntact.visible = true;
  street.roadPipeTrench.visible = false;
  street.roadCableTrench.visible = false;
  street.roadMegaPit.visible = false;
  street.southWalkGroup.visible = true;
  street.southCenterGroup.visible = true;

  // Hide all 8 stage overlays
  stage1.group.visible = false;
  stage1.group.position.y = 0.008;
  stage1.debrisBurst.visible = false;

  stage2.group.visible = false;
  stage2.signT1.visible = true;
  stage2.signT2.visible = false;
  stage2.dustFX.visible = false;
  for (const c of stage2.cones) {
    c.visible = true;
    c.position.y = 0;
    c.scale.set(1, 1, 1);
  }
  for (const p of stage2.fencePosts) {
    p.visible = true;
    p.position.y = 0;
    p.scale.set(1, 1, 1);
  }
  for (const p of stage2.fencePanels) {
    p.visible = true;
    p.position.y = 0;
    p.scale.set(1, 1, 1);
  }
  stage2.compressor.visible = true;
  stage2.compressor.position.y = 0;
  stage2.compressor.scale.set(1, 1, 1);
  stage2.signT1.position.y = 0;
  stage2.signT1.scale.set(1, 1, 1);
  stage2.signT2.position.y = 0;
  stage2.signT2.scale.set(1, 1, 1);
  for (const jh of stage2.jackhammers) {
    jh.visible = true;
    jh.position.y = 0;
    jh.scale.set(1, 1, 1);
  }

  stage3.group.visible = false;
  stage4.group.visible = false;
  for (const p of stage4.pipes) {
    p.visible = true;
    p.position.y = p.userData.targetY;
    p.scale.set(1, 1, 1);
  }

  stage5.freshPatchGroup.visible = false;
  stage5.cableRigGroup.visible = false;

  stage6.group.visible = false;
  stage6.baseFooting.visible = true;
  stage6.baseFooting.position.y = 0;
  stage6.baseFooting.scale.set(1, 1, 1);
  for (const sec of stage6.mastSections) {
    sec.visible = true;
    sec.position.y = sec.userData.targetY;
    sec.scale.set(1, 1, 1);
  }
  stage6.slewHead.visible = true;
  stage6.slewHead.position.y = stage6.slewHead.userData.targetY;
  stage6.slewHead.scale.set(1, 1, 1);
  stage6.jibGroup.rotation.y = 0;

  stage7.newRoadGroup.visible = false;
  stage7.ceremonyGroup.visible = false;
  stage7.confettiGroup.visible = false;
  stage7.ribbonLeft.rotation.set(0, 0, 0);
  stage7.ribbonRight.rotation.set(0, 0, 0);
  stage7.ribbonBow.visible = true;
  stage7.ribbonBow.position.set(1.65, 1.16, 1.45);
  stage7.ribbonBow.rotation.set(0, 0, 0);
  stage7.bladeTop.rotation.z = 0.42;
  stage7.bladeBot.rotation.z = -0.42;

  stage8.group.visible = false;

  // Hide all cast & props
  for (const ch of Object.values(cast)) {
    if (ch) ch.group.visible = false;
  }
  if (cast.dadang) {
    cast.dadang.setProp("sweat", false);
    cast.dadang.setProp("tear", false);
  }
}

// ============================================================================
// Animate Jackhammer Dust Particles Helper (reused in Beat 2 & Beat 8c)
// ============================================================================

function updateJackhammerDust(t, active) {
  stage2.dustFX.visible = active;
  if (!active) return;
  for (const it of stage2.dustItems) {
    const cyc = (t * (it.isChip ? 2.4 : 1.5) + it.phase) % 1.0;
    const spread = it.rad * (0.35 + cyc * 1.9);
    const x = it.originX + Math.cos(it.ang + t * 1.2) * spread;
    const z = it.originZ + Math.sin(it.ang + t * 1.2) * spread;
    const y = it.isChip
      ? Math.max(0.03, 0.08 + cyc * 1.25 - cyc * cyc * 1.4)
      : 0.08 + cyc * 1.15;
    it.mesh.position.set(x, y, z);
    const sc = it.isChip ? 1.0 - cyc * 0.45 : 0.45 + Math.sin(cyc * Math.PI) * 1.15;
    it.mesh.scale.setScalar(Math.max(0.01, sc));
    it.mesh.rotation.set(t * 4 + it.phase, t * 3, 0);
  }
}

// ============================================================================
// Master Frame-Accurate Timeline Evaluator (0.00s -> 67.00s)
// ============================================================================

function evaluateScene(t) {
  resetStageDefaults();
  let shakeAmp = 0;

  // --------------------------------------------------------------------------
  // BEAT 1 (0.00 - 8.55s): Retakan Aspal Cuma 30 Senti di Depan Rumah Dadang
  // --------------------------------------------------------------------------
  if (t < 8.55) {
    stage1.group.visible = true;
    stage1.group.position.y = 0.008;

    // Dadang stands right beside the 30cm crack pointing down confused (100% inside 9:16!)
    placeChar(cast.dadang, -0.78, 0.0, 0.52, 0.32, "bingung", "point_crack", t, 0);

    const u = smoothstep(t / 7.8);
    setCamSpline(
      splineBeat1Crane,
      u,
      lerp(0.0, -0.18, u),
      lerp(1.45, 0.68, u),
      lerp(-1.2, 0.72, u),
      lerp(45, 44, u)
    );
  }

  // --------------------------------------------------------------------------
  // BEAT 2 (8.55 - 14.55s): Build 1-per-1 Pagar Seng + Tim Proyek Ngebor Aspal
  // --------------------------------------------------------------------------
  else if (t < 14.55) {
    const lt = t - 8.55;
    stage1.group.visible = true;
    stage2.group.visible = true;
    stage2.signT1.visible = true;
    stage2.signT2.visible = false;

    // 1-per-1 Progressive Build: Cones -> Posts -> Zinc Panels -> Compressor & Sign -> Jackhammers!
    stage2.cones.forEach((c, i) => dropItem(c, (lt - i * 0.11) / 0.32, 0, 2.2));
    stage2.fencePosts.forEach((p, i) => dropItem(p, (lt - 0.55 - i * 0.07) / 0.3, 0, 2.4));
    stage2.fencePanels.forEach((p, i) => dropItem(p, (lt - 0.92 - i * 0.11) / 0.34, 0, 2.6));
    dropItem(stage2.compressor, (lt - 1.55) / 0.42, 0, 2.4);
    dropItem(stage2.signT1, (lt - 1.72) / 0.4, 0, 2.5);

    const drilling = lt >= 2.25;
    stage2.jackhammers.forEach((jh, i) => {
      dropItem(jh, (lt - 1.95 - i * 0.16) / 0.35, 0, 2.0);
      if (drilling) {
        jh.position.y = Math.abs(Math.sin(t * 58 + i * 1.4)) * 0.055;
      }
    });

    if (stage2.signT1.userData.beacon) {
      stage2.signT1.userData.beacon.material.emissiveIntensity = 1.6 + Math.abs(Math.sin(t * 10)) * 3.2;
    }

    if (lt >= 1.9) {
      placeChar(cast.workerT1A, -0.45, 0.0, 0.72, 0.12, "smirk", drilling ? "jackhammer" : "idle", t, 0.2);
      placeChar(cast.workerT1B, 0.52, 0.0, 0.68, -0.14, "emosi", drilling ? "jackhammer" : "idle", t, 1.5);
    }

    // Dadang retreats onto North sidewalk covering ears!
    placeChar(cast.dadang, -1.15, 0.13, -2.35, 0.18, "kaget", drilling ? "cover_ears" : "shocked", t, 0);
    cast.dadang.setProp("sweat", drilling);

    updateJackhammerDust(t, drilling);
    if (drilling) shakeAmp = 0.036;

    const u = smoothstep(lt / 5.8);
    street.southCenterGroup.visible = false;
    setCam(lerp(0.22, 0.45, u), lerp(2.55, 2.28, u), lerp(8.35, 7.85, u), -0.05, 1.08, 0.95, 46);
  }

  // --------------------------------------------------------------------------
  // BEAT 3 (14.55 - 19.05s): Seminggu Kemudian, Jalan Dicor Mulus Mengilap!
  // --------------------------------------------------------------------------
  else if (t < 19.05) {
    const lt = t - 14.55;
    const u = clamp01(lt / 4.4);
    stage3.group.visible = true;
    street.southCenterGroup.visible = false;

    // Sculpted Concrete Mixer Truck rolls smoothly left -> right laying mirror-gloss asphalt!
    const truckX = lerp(-4.2, 4.6, smoothstep(u));
    stage3.truck.position.set(truckX, 0, 1.55);
    stage3.drum.rotation.x = lt * 2.8;
    for (const wh of stage3.wheels) {
      wh.rotation.z = -truckX / 0.46;
    }

    // Fresh glossy clearcoat overlay spreads smoothly directly behind the rear chute!
    const pourX = truckX - 3.2;
    const coverRatio = clamp01((pourX + 11.0) / 22.0);
    stage3.freshPivot.scale.x = Math.max(0.02, coverRatio);
    stage3.pourStream.visible = truckX < 4.5;

    // Dadang beams proudly on his sidewalk!
    placeChar(cast.dadang, 0.1, 0.13, -2.25, 0.05, "senang", "proud", t, 0);

    // Wide unobstructed glossy dolly-track framing FULL Concrete Mixer Truck + mirror-gloss asphalt + Dadang!
    const camX = lerp(-1.2, 2.1, u);
    setCam(camX, 2.95, 11.8, lerp(-0.5, 1.1, u), 1.25, 0.85, 48);
  }

  // --------------------------------------------------------------------------
  // BEAT 4 (19.05 - 25.15s): Hard Cut! Tim Lain Bongkar Pasang Pipa Air
  // --------------------------------------------------------------------------
  else if (t < 25.15) {
    const lt = t - 19.05;
    street.roadCenterIntact.visible = false;
    street.roadPipeTrench.visible = true;
    street.southCenterGroup.visible = false;
    stage4.group.visible = true;

    // Sculpted Yellow Hydraulic Excavator digging cycle into solid stratified trench!
    const digCycle = Math.sin(lt * 2.4);
    stage4.excavator.turret.rotation.y = Math.sin(lt * 1.1) * 0.14;
    stage4.excavator.boomPivot.rotation.z = -0.18 + digCycle * 0.22;
    stage4.excavator.stickPivot.rotation.z = 0.22 - digCycle * 0.32;
    stage4.excavator.bucketPivot.rotation.z = -0.15 + Math.cos(lt * 2.4) * 0.4;

    // 4 Modular Blue Flanged Water Pipes lower 1-per-1 cleanly into trench cradles!
    stage4.pipes.forEach((p, i) => {
      dropItem(p, (lt - 0.85 - i * 0.62) / 0.62, p.userData.targetY, 2.6, false);
    });

    if (stage4.signPipe.userData.beacon) {
      stage4.signPipe.userData.beacon.material.emissiveIntensity = 1.6 + Math.abs(Math.sin(t * 9)) * 3.0;
    }

    // Tim 2 Blue-Vest White-Helmet crew solidly on intact asphalt beside trench!
    placeChar(cast.workerT2A, 1.35, 0.0, -0.35, -0.2, "smirk", "shovel_guide", t, 0.3);
    placeChar(cast.workerT2B, -0.45, 0.0, 2.88, 0.38, "senang", "shovel_guide", t, 1.7);

    // Dadang shocked on his front sidewalk!
    placeChar(cast.dadang, -0.25, 0.13, -2.35, 0.08, "kaget", "shocked", t, 0);
    cast.dadang.setProp("sweat", true);

    // High angled framing showing FULL Excavator + Stratified Solid Trench + Blue Flanged Pipes + Crew + Dadang!
    const u = smoothstep(lt / 6.0);
    setCam(lerp(0.65, -0.85, u), lerp(4.75, 4.45, u), lerp(10.2, 9.8, u), -0.65, 0.22, 0.95, 47);
  }

  // --------------------------------------------------------------------------
  // BEAT 5a (25.15 - 27.32s): "Baru aja ditutup rapi, eh..."
  // --------------------------------------------------------------------------
  else if (t < 27.32) {
    const lt = t - 25.15;
    street.roadCenterIntact.visible = true;
    stage5.freshPatchGroup.visible = true;

    placeChar(cast.dadang, 0.05, 0.13, -2.15, 0.0, "senang", "proud", t, 0);

    const u = smoothstep(lt / 2.1);
    setCam(lerp(1.15, 0.55, u), 2.25, lerp(5.65, 5.1, u), 0.0, 0.78, 0.45, 44);
  }

  // --------------------------------------------------------------------------
  // BEAT 5b (27.32 - 31.05s): "...minggu depannya digali lagi narik kabel!"
  // --------------------------------------------------------------------------
  else if (t < 31.05) {
    const lt = t - 27.32;
    street.roadCenterIntact.visible = false;
    street.roadCableTrench.visible = true;
    street.southCenterGroup.visible = false;
    stage5.cableRigGroup.visible = true;

    // Spin wooden cable reel & grow 3 bright color-coded conduits progressively via setDrawRange!
    stage5.cableReel.rotation.z = -lt * 2.35;
    stage5.conduits.forEach((cond, i) => {
      const cu = clamp01((lt - i * 0.25) / 2.55);
      setTubeProgress(cond, 0.12 + easeOutCubic(cu) * 0.88);
    });
    if (stage5.signCable.userData.beacon) {
      stage5.signCable.userData.beacon.material.emissiveIntensity = 1.6 + Math.abs(Math.sin(t * 10)) * 3.0;
    }

    // Tim 3 Yellow-Vest Red-Helmet crew pulling cable on intact South asphalt rim!
    placeChar(cast.workerT3A, -2.45, 0.0, 3.18, 0.35, "emosi", "cable_pull", t, 0.1);
    placeChar(cast.workerT3B, 1.35, 0.0, 3.2, -0.35, "smirk", "cable_pull", t, 1.3);

    // Dadang shaking head in disbelief on sidewalk!
    placeChar(cast.dadang, 0.2, 0.13, -2.35, 0.0, "emosi", "headshake_sweat", t, 0);
    cast.dadang.setProp("sweat", true);

    const u = smoothstep(lt / 3.65);
    setCamSpline(splineBeat5Cables, u, lerp(-1.45, 0.35, u), -0.42, 0.95, 48);
  }

  // --------------------------------------------------------------------------
  // BEAT 6 (31.05 - 44.85s): Kawah Proyek 3 Tingkat + Tower Crane Raksasa (Golden Hour!)
  // --------------------------------------------------------------------------
  else if (t < 44.85) {
    const lt = t - 31.05;
    setGoldenHourMood();

    street.roadCenterIntact.visible = false;
    street.roadMegaPit.visible = true;
    stage6.group.visible = true;

    // Hide center South buildings once camera pulls back past z > 9.5 looking North!
    street.southCenterGroup.visible = lt < 1.8;

    const dig = Math.sin(lt * 2.1);
    stage6.pitExcavator.turret.rotation.y = Math.sin(lt * 0.9) * 0.25;
    stage6.pitExcavator.boomPivot.rotation.z = -0.15 + dig * 0.22;
    stage6.pitExcavator.stickPivot.rotation.z = 0.2 - dig * 0.3;

    for (const s of stage6.signs) {
      if (s.userData.beacon) {
        s.userData.beacon.material.emissiveIntensity = 1.6 + Math.abs(Math.sin(t * 9)) * 3.5;
      }
    }
    stage6.aviationLight.material.emissiveIntensity = 2.5 + Math.abs(Math.sin(t * 6)) * 4.5;

    // 1-per-1 Modular Tower Crane Build (Footing -> 6 Lattice Mast Sections -> Slew Head & Jib!)
    dropItem(stage6.baseFooting, (lt - 0.45) / 0.5, 0, 2.2, false);
    stage6.mastSections.forEach((sec, i) => {
      dropItem(sec, (lt - 1.05 - i * 0.65) / 0.58, sec.userData.targetY, 3.2, false);
    });
    dropItem(stage6.slewHead, (lt - 5.2) / 0.9, stage6.slewHead.userData.targetY, 4.0, false);

    if (lt > 6.1) {
      const st = lt - 6.1;
      stage6.jibGroup.rotation.y = Math.sin(st * 0.42) * 0.32;
      stage6.trolley.position.x = -5.8 + Math.sin(st * 0.55) * 1.25;
      stage6.hookBlock.rotation.z = Math.sin(st * 1.2) * 0.04;
    }

    // 5 Multi-Color Workers standing solidly on Pit Terraces & Rim!
    placeChar(cast.workerT1A, -6.35, -2.0, -0.35, 0.32, "smirk", "shovel_guide", t, 0.0);
    placeChar(cast.workerT2A, 4.65, -2.0, 2.85, -0.42, "senang", "shovel_guide", t, 0.9);
    placeChar(cast.workerT3A, -2.65, -4.0, 2.95, 0.2, "emosi", "cable_pull", t, 1.5);
    placeChar(cast.workerT1B, 1.45, -4.0, 2.95, -0.25, "smirk", "idle", t, 2.1);
    placeChar(cast.workerT2B, 6.25, 0.13, -2.1, -0.3, "smirk", "shovel_guide", t, 0.4);

    // Dadang stunned right on the Steel Emergency Footbridge outside his front gate!
    placeChar(cast.dadang, -0.2, 0.34, -1.95, 0.0, "kaget", "shocked", t, 0);
    cast.dadang.setProp("sweat", true);

    // Epic Architectural Crane Pull-Back revealing FULL 3-Tier Pit + FULL Tower Crane Cab, Apex, Jib & Girder!
    const u = smoothstep(lt / 13.4);
    setCamSpline(
      splineBeat6Pit,
      u,
      lerp(-0.4, 0.45, u),
      lerp(-0.85, 5.2, u),
      lerp(0.6, 0.2, u),
      lerp(46, 52, u)
    );
  }

  // --------------------------------------------------------------------------
  // BEAT 7a (44.85 - 51.45s): Setelah 5 Tahun, Jalan Selesai & Gunting Pita!
  // --------------------------------------------------------------------------
  else if (t < 51.45) {
    const lt = t - 44.85;
    street.roadCenterIntact.visible = true;
    stage7.newRoadGroup.visible = true;
    stage7.ceremonyGroup.visible = true;

    const cutT = 49.85;
    const isCut = t >= cutT;
    const postCut = Math.max(0, t - cutT);

    placeChar(cast.pejabat, 2.18, 0.02, 1.12, Math.PI / 2, "senang", "ribbon_cut", t, 0);
    stage7.scissors.position.set(1.88, 1.16, 1.45);
    const snap = isCut ? easeOutCubic(postCut / 0.14) : 0;
    const openAng = lerp(0.42, 0.04, snap);
    stage7.bladeTop.rotation.z = openAng;
    stage7.bladeBot.rotation.z = -openAng;

    // Ribbon splits cleanly into Left & Right drooping halves + bow drops + 100 Vibrant 3D Confetti!
    if (isCut) {
      const drape = easeOutCubic(postCut / 0.62);
      const flutter = Math.sin(postCut * 12.0) * 0.06 * drape;
      stage7.ribbonLeft.rotation.x = drape * 1.18 + flutter;
      stage7.ribbonRight.rotation.x = -drape * 1.18 - flutter;

      stage7.ribbonBow.position.y = Math.max(0.08, 1.16 - postCut * postCut * 3.8);
      stage7.ribbonBow.rotation.z = postCut * 4.5;

      stage7.confettiGroup.visible = true;
      for (const cf of stage7.confettiItems) {
        const dt = postCut;
        const x = cf.ox + cf.vx * dt;
        const y = Math.max(0.05, cf.oy + cf.vy * dt - 2.3 * dt * dt);
        const z = cf.oz + cf.vz * dt + Math.sin(dt * 5 + cf.phase) * 0.18;
        cf.mesh.position.set(x, y, z);
        cf.mesh.rotation.set(dt * cf.spin + cf.phase, dt * cf.spin * 0.7, cf.phase);
      }
    }

    // Cheering residents framed cleanly flanking the archway & ribbon!
    placeChar(cast.warga1, 1.05, 0.02, -0.75, 1.15, "senang", "cheer", t, 0.2);
    placeChar(cast.warga2, 1.15, 0.02, 3.65, 2.0, "ngakak", "cheer", t, 0.8);
    placeChar(cast.warga3, 2.85, 0.13, 4.75, 2.25, "senang", "cheer", t, 1.5);
    placeChar(cast.dadang, 2.75, 0.13, -1.95, 0.92, "senang", "proud", t, 0);

    // 1-Point Perspective Ceremonial Dolly-In framing FULL Gapura Header + Pejabat + Crowd + Confetti!
    const u = smoothstep(lt / 6.2);
    setCam(lerp(11.6, 8.75, u), lerp(2.45, 2.15, u), lerp(1.65, 1.5, u), 0.35, lerp(1.92, 1.78, u), 1.45, 48);
  }

  // --------------------------------------------------------------------------
  // BEAT 7b (51.45 - 54.50s): "Dadang terharu akhirnya bisa lewat dengan tenang."
  // --------------------------------------------------------------------------
  else if (t < 54.5) {
    const lt = t - 51.45;
    street.roadCenterIntact.visible = true;
    stage7.newRoadGroup.visible = true;
    stage7.ceremonyGroup.visible = false;

    placeChar(cast.dadang, 0.0, 0.016, 0.35, 0.0, "senang", "teary_happy", t, 0);
    cast.dadang.setProp("tear", true);

    const u = smoothstep(lt / 2.9);
    setCam(lerp(0.55, 0.12, u), lerp(1.52, 1.42, u), lerp(4.15, 3.55, u), 0.0, 0.96, 0.3, 42);
  }

  // --------------------------------------------------------------------------
  // BEAT 8a (54.50 - 58.60s): "Tapi pas mobil pertama melintas..."
  // --------------------------------------------------------------------------
  else if (t < 58.6) {
    const lt = t - 54.5;
    const u = clamp01(lt / 4.1);
    street.roadCenterIntact.visible = true;
    street.southCenterGroup.visible = false;
    stage7.newRoadGroup.visible = true;
    stage8.group.visible = true;

    const carX = lerp(9.6, -1.26, u);
    stage8.group.position.set(carX, 0.04, 1.15);
    for (const wh of stage8.wheels) {
      wh.rotation.z = (9.6 - carX) / 0.34;
    }

    placeChar(cast.dadang, -0.85, 0.13, -2.05, 0.15, "senang", "proud", t, 0);

    // Wide unobstructed tracking shot showing ENTIRE sleek metallic burgundy sedan + spinning wheels + Dadang!
    const trackX = Math.max(-0.5, Math.min(3.5, carX * 0.55));
    setCam(trackX - 0.65, 2.55, 10.4, trackX, 0.92, 0.75, 48);
  }

  // --------------------------------------------------------------------------
  // BEAT 8b (58.60 - 61.35s): "...aspalnya langsung retak lagi di titik persis sama!"
  // --------------------------------------------------------------------------
  else if (t < 61.35) {
    const lt = t - 58.6;
    street.roadCenterIntact.visible = true;
    stage7.newRoadGroup.visible = true;

    const carX = -1.26 - lt * 5.4;
    stage8.group.visible = carX > -15.5;
    stage8.group.position.set(carX, 0.04, 1.15);
    for (const wh of stage8.wheels) {
      wh.rotation.z = (9.6 - carX) / 0.34;
    }

    stage1.group.visible = true;
    stage1.group.position.y = 0.022;
    const crackPop = easeOutCubic(lt / 0.14);
    stage1.crackPlane.scale.setScalar(lerp(0.15, 1.0, crackPop));

    if (lt < 1.15) {
      stage1.debrisBurst.visible = true;
      for (const ch of stage1.burstChips) {
        const y = Math.max(0.02, ch.vy * lt - 4.6 * lt * lt);
        ch.mesh.position.set(ch.vx * lt, y, ch.vz * lt);
        ch.mesh.rotation.set(lt * 9, lt * 7, 0);
      }
    }

    if (lt < 0.45) shakeAmp = 0.095 * (1 - lt / 0.45);

    placeChar(cast.dadang, -0.58, 0.13, -1.92, 0.15, "kaget", "shocked", t, 0);
    cast.dadang.setProp("sweat", true);

    const u = smoothstep(lt / 2.6);
    setCam(lerp(-0.75, -0.18, u), lerp(2.25, 1.82, u), lerp(5.25, 4.35, u), -0.05, lerp(0.72, 0.55, u), 0.72, 44);
  }

  // --------------------------------------------------------------------------
  // BEAT 8c (61.35 - 67.00s): "Dan dalam 3 detik, pagar proyek tahap dua langsung berdiri lagi!"
  // --------------------------------------------------------------------------
  else {
    const lt = t - 61.35;
    street.roadCenterIntact.visible = true;
    street.southCenterGroup.visible = false;
    stage7.newRoadGroup.visible = true;
    stage1.group.visible = true;
    stage1.group.position.y = 0.022;
    stage1.crackPlane.scale.setScalar(1.0);

    stage2.group.visible = true;
    stage2.signT1.visible = false;
    stage2.signT2.visible = true;

    // Rapid-Fire < 3-Second Comic 1-per-1 Slam Build!
    stage2.cones.forEach((c, i) => dropItem(c, (lt - i * 0.07) / 0.22, 0.016, 4.2));
    stage2.fencePosts.forEach((p, i) => dropItem(p, (lt - 0.45 - i * 0.05) / 0.22, 0.016, 4.4));
    stage2.fencePanels.forEach((p, i) => dropItem(p, (lt - 0.78 - i * 0.08) / 0.24, 0.016, 4.6));
    dropItem(stage2.compressor, (lt - 1.32) / 0.26, 0.016, 4.2);
    dropItem(stage2.signT2, (lt - 1.52) / 0.28, 0.016, 4.8);

    const drilling = lt >= 2.25;
    stage2.jackhammers.forEach((jh, i) => {
      dropItem(jh, (lt - 1.85 - i * 0.12) / 0.26, 0.016, 3.8);
      if (drilling) jh.position.y = 0.016 + Math.abs(Math.sin(t * 58 + i * 1.4)) * 0.055;
    });

    if (stage2.signT2.userData.beacon) {
      stage2.signT2.userData.beacon.material.emissiveIntensity = 1.8 + Math.abs(Math.sin(t * 14)) * 3.8;
    }

    if (lt < 2.2) {
      shakeAmp = Math.abs(Math.sin(lt * 16)) * 0.04;
    } else {
      shakeAmp = 0.022;
    }

    if (lt >= 1.95) {
      placeChar(cast.workerT1A, -0.45, 0.016, 0.72, 0.12, "smirk", drilling ? "jackhammer" : "idle", t, 0.2);
      placeChar(cast.workerT1B, 0.52, 0.016, 0.68, -0.14, "ngakak", drilling ? "jackhammer" : "idle", t, 1.5);
    }
    updateJackhammerDust(t, drilling);

    // PUNCHLINE HERO FRAMING (100% readable edge-to-edge in 9:16!):
    // Left foreground: full "PROYEK JALAN • TAHAP 2 • 5 TAHUN LAGI!" sign (x = -0.72, z = 2.66)
    // Right foreground: Deadpan shocked Dadang (x = +0.86, z = 2.66)
    placeChar(cast.dadang, 0.86, 0.016, 2.66, -0.14, "kaget", "deadpan_shock", t, 0);
    cast.dadang.setProp("sweat", true);

    const u = smoothstep(lt / 4.2);
    setCam(lerp(0.15, 0.0, u), lerp(2.35, 2.08, u), lerp(9.45, 8.75, u), 0.0, lerp(1.12, 1.05, u), 1.85, 47);
  }

  applyCamera(shakeAmp, t);
}

// ============================================================================
// Dedicated Hero Viral Cover Renderer (9:16, Zero Subtitles, Golden Hour Climax!)
// ============================================================================

let isCoverMode = false;

function renderCoverPose() {
  isCoverMode = true;
  resetStageDefaults();
  setGoldenHourMood();

  street.roadCenterIntact.visible = false;
  street.roadMegaPit.visible = true;
  street.southCenterGroup.visible = false;
  stage6.group.visible = true;

  stage6.jibGroup.rotation.y = 0.16;
  stage6.trolley.position.x = -5.6;
  stage6.pitExcavator.boomPivot.rotation.z = -0.12;
  stage6.pitExcavator.stickPivot.rotation.z = 0.18;

  // Workers visible on terraces & Dadang shocked prominently on the Steel Emergency Footbridge!
  placeChar(cast.workerT1A, -6.2, -2.0, -0.35, 0.35, "smirk", "shovel_guide", 1.2, 0);
  placeChar(cast.workerT2A, 4.5, -2.0, 2.8, -0.4, "senang", "shovel_guide", 1.2, 0.8);
  placeChar(cast.workerT3A, -2.4, -4.0, 2.9, 0.2, "emosi", "cable_pull", 1.2, 1.3);
  placeChar(cast.dadang, -0.2, 0.34, 0.85, 0.0, "kaget", "shocked", 1.2, 0);
  cast.dadang.setProp("sweat", true);

  // Epic Golden-Hour Hero Composition: Full Tower Crane cab & jib framed cleanly below viral headline + Rumah Dadang + Dadang on Emergency Bridge + 3-Tier Pit!
  setCam(1.85, 8.8, 26.2, 0.35, 7.1, 0.2, 52);
  applyCamera(0, 0);

  composer.render();
  dctx.clearRect(0, 0, displayCanvas.width, displayCanvas.height);
  dctx.drawImage(glCanvas, 0, 0, displayCanvas.width, displayCanvas.height);
}

// ============================================================================
// Composite Render Loop, Scrubber, Audio Sync & Browser GPU Export
// ============================================================================

let curTime = 0;
let playing = false;
let exporting = false;
let lastRaf = 0;

let audioCtx = null;
let mediaSrcNode = null;
let mediaDestNode = null;

function ensureAudioGraph() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    mediaSrcNode = audioCtx.createMediaElementSource(masterAudio);
    mediaDestNode = audioCtx.createMediaStreamDestination();
    mediaSrcNode.connect(audioCtx.destination);
    mediaSrcNode.connect(mediaDestNode);
  }
  if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
}

function renderAt(t, withSubs = true) {
  isCoverMode = false;
  curTime = Math.max(0, Math.min(DURATION, t));
  evaluateScene(curTime);
  composer.render();

  dctx.clearRect(0, 0, displayCanvas.width, displayCanvas.height);
  dctx.drawImage(glCanvas, 0, 0, displayCanvas.width, displayCanvas.height);
  if (withSubs) {
    drawSubtitleOverlay(dctx, displayCanvas.width, displayCanvas.height, curTime);
  }

  scrubber.value = curTime.toFixed(2);
  timeLabel.textContent = `${curTime.toFixed(2)}s / ${DURATION.toFixed(1)}s`;
}

window.renderAtTime = (t, withSubs = true) => renderAt(t, withSubs);
window.renderCoverPose = () => renderCoverPose();
window.resizeRender = (w, h) => resizeRender(w, h);
window.DURATION = DURATION;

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
    a.download = `proyek_jalan_abadi_${ew}x${eh}_${fps}fps.${recExt}`;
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
  window.__EP03_READY__ = true;
  requestAnimationFrame(tick);
})();

/**
 * scene.js — Master 9:16 Photorealistic Three.js r188 Director for EP04 (Debut CharacterBlocky3D!)
 * Episode 04: "Di Kota Ini: Diam 5 Detik, Langsung Jadi Fasilitas Umum" (83.2s)
 *
 * Implements README.md Standards Contextually:
 * - Equirectangular Tropical Daylight -> Golden Hour Sunset Sky PMREM IBL Transition
 * - 100% Volumetric Blocky 3D Chibi Beveled Cast (Raka, Bu Sari, Bima Ojol, Pak Wali, City Runners, Bus Passengers)
 * - Word-Accurate Step-by-Step "Build 1-per-1" Facilities synced to ASR Timestamps
 * - Authentic README.md Section 4 Camera Techniques (Spline Follow-Path, Look-At Zoom,
 *   Dolly+Crane Climb, Stepped Cuts, Low-Angle Hero, Procedural Shake, Wide Crane, 360° Orbit)
 */

import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

import { BLOCKY_PRESETS, CharacterBlocky3D } from "../threejs/CharacterBlocky3D.js";
import {
  createSharedLibrary,
  createSunsetSkyEnvironment,
  createTropicalSkyEnvironment,
} from "./pbr_library.js";
import { buildCityWorld } from "./worlds_city.js";
import {
  createBimaTrafficLightFacility,
  createBuSariBusStopFacility,
  createCar3D,
  createChatBubble3D,
  createCityBus3D,
  createCountdownTimer3D,
  createFoodBowlProp3D,
  createHotCoffeeProp3D,
  createMapsHologram3D,
  createMiniLampFacility,
  createOjolMotor3D,
  createPakWaliMonumentFacility,
  createRakaStreetlightFacility,
  createShoppingBagProp3D,
  createThoughtBubble3D,
} from "./worlds_facilities.js";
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
// Renderer, Sky PMREM (Daylight & Golden Sunset) & Lighting Rig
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
scene.fog = new THREE.FogExp2(0xd8e5f2, 0.0038);

const hemiLight = new THREE.HemisphereLight(0xd9ecff, 0x7b634b, 0.78);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffeed8, 2.25);
sunLight.position.set(22, 30, 18);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 140;
const sd = 34;
sunLight.shadow.camera.left = -sd;
sunLight.shadow.camera.right = sd;
sunLight.shadow.camera.top = sd;
sunLight.shadow.camera.bottom = -sd;
sunLight.shadow.bias = -0.00045;
sunLight.shadow.normalBias = 0.025;
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0x9bc4f5, 0.5);
fillLight.position.set(-18, 14, -14);
scene.add(fillLight);

const camera = new THREE.PerspectiveCamera(44, initW / initH, 0.15, 260);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(initW, initH), 0.14, 0.45, 1.85);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// ============================================================================
// Build 360° City World + Step-by-Step Public Facilities + Vehicles
// ============================================================================

const lib = createSharedLibrary();
const { world } = buildCityWorld(lib);
scene.add(world);

// 1. Raka Streetlight Facility at Left Sidewalk (x=-5.6, y=0.14, z=4.0)
const RAKA_POS = new THREE.Vector3(-5.6, 0.14, 4.0);
const RAKA_ROT_Y = 0.95; // Faces diagonally out toward road & camera
const rakaFacility = createRakaStreetlightFacility(lib);
rakaFacility.group.position.copy(RAKA_POS);
rakaFacility.group.rotation.y = RAKA_ROT_Y;
scene.add(rakaFacility.group);

const rakaTimer = createCountdownTimer3D();
rakaTimer.group.position.set(RAKA_POS.x, RAKA_POS.y + 2.24, RAKA_POS.z);
scene.add(rakaTimer.group);

// 2. Bu Sari Bus Stop Facility across the street (x=5.8, y=0.14, z=-1.5)
const SARI_POS = new THREE.Vector3(5.8, 0.14, -1.5);
const sariFacility = createBuSariBusStopFacility(lib);
sariFacility.group.position.copy(SARI_POS);
scene.add(sariFacility.group);

const sariTimer = createCountdownTimer3D();
sariTimer.group.position.set(SARI_POS.x, SARI_POS.y + 2.24, SARI_POS.z);
scene.add(sariTimer.group);

const cityBus = createCityBus3D(lib);
cityBus.group.position.set(2.35, 0.0, 28.0);
scene.add(cityBus.group);

// 3. Bima Ojol Traffic Light Facility at Intersection Corner (x=-5.2, y=0.14, z=-12.6)
const BIMA_POS = new THREE.Vector3(-5.2, 0.14, -12.6);
const BIMA_ROT_Y = 0.35; // Faces oncoming traffic coming from +Z
const bimaFacility = createBimaTrafficLightFacility(lib);
bimaFacility.group.position.copy(BIMA_POS);
bimaFacility.group.rotation.y = BIMA_ROT_Y;
scene.add(bimaFacility.group);

const bimaTimer = createCountdownTimer3D();
bimaTimer.group.position.set(BIMA_POS.x, BIMA_POS.y + 2.34, BIMA_POS.z);
scene.add(bimaTimer.group);

// 3 Realistic 3D Cars obeying Bima's Red/Green Helmet Signal (driving North -Z on x=-2.2)
const trafficCars = [
  { ...createCar3D(lib, 0xdc2626), stopZ: -8.6, laneX: -2.2 },
  { ...createCar3D(lib, 0xf1f5f9), stopZ: -3.1, laneX: -2.2 },
  { ...createCar3D(lib, 0x1d4ed8), stopZ: 2.4, laneX: -2.2 },
];
trafficCars.forEach((c) => {
  c.group.position.set(c.laneX, 0.0, c.stopZ + 22);
  scene.add(c.group);
});

// 4. Pak Wali Podium -> 10.5m Marble Monument + Fountain at Roundabout (x=0, y=0.16, z=-48.0)
const WALI_BASE = new THREE.Vector3(0, 0.16, -48.0);
const waliFacility = createPakWaliMonumentFacility(lib);
waliFacility.group.position.copy(WALI_BASE);
scene.add(waliFacility.group);

const waliTimer = createCountdownTimer3D();
waliTimer.group.position.set(WALI_BASE.x, WALI_BASE.y + 2.6, WALI_BASE.z);
scene.add(waliTimer.group);

// 5. Extra Transformed Citizen-Lamps for Beat 7 ("Separuh warga sudah berubah jadi fasilitas umum!")
const extraFacilitiesGroup = new THREE.Group();
const extraFacSpecs = [
  { x: 5.5, z: -26.8, rotY: -Math.PI * 0.5, label: "JL. SPRINT", cfg: { hair: "landak_spiky", top: "kaos_garis_pelaut", bottom: "jeans_biru_klasik", shoes: "sneakers_putih", face: "kaget" } },
  { x: -5.5, z: -27.5, rotY: Math.PI * 0.5, label: "JL. KILAT", cfg: { hair: "bob_rapi", top: "daster_bunga_kuning", bottom: "rok_lipit_mocca", shoes: "sandal_kulit", face: "kaget" } },
  { x: 5.6, z: 10.8, rotY: -Math.PI * 0.5, label: "JL. LARI", cfg: { hair: "kribo_brokoli", top: "rompi_proyek_oranye", bottom: "celana_kargo_army", shoes: "boot_proyek", face: "kaget" } },
];
const extraFacChars = [];
extraFacSpecs.forEach((sp) => {
  const holder = new THREE.Group();
  holder.position.set(sp.x, 0.14, sp.z);
  holder.rotation.y = sp.rotY;
  const lamp = createMiniLampFacility(lib, sp.label);
  holder.add(lamp);
  const ch = new CharacterBlocky3D(sp.cfg, { showContactShadow: false });
  holder.add(ch.group);
  extraFacChars.push(ch);
  extraFacilitiesGroup.add(holder);
});
extraFacilitiesGroup.visible = false;
scene.add(extraFacilitiesGroup);

// ============================================================================
// Blocky 3D Cast (100% Volumetric CharacterBlocky3D — Zero Dadang!)
// ============================================================================

// Hero 1: Raka (Red Flannel + Khaki Chino + Sneakers — 100% distinct from Dadang!)
const raka = new CharacterBlocky3D({
  skin: "warm_tan",
  hair: "rambut_rapi_belah",
  top: "kemeja_flanel_merah",
  bottom: "celana_chino_khaki",
  shoes: "sneakers_putih",
  hat: "none",
  eyewear: "none",
  extras: [],
  prop: "none",
  face: "senang",
});
raka.group.position.copy(RAKA_POS);
raka.group.rotation.y = RAKA_ROT_Y;
scene.add(raka.group);

// Hero 2: Bu Sari (Navy Hijab + Yellow Hoodie + Pleated Skirt + Vegetable Market Basket!)
const buSari = new CharacterBlocky3D({
  skin: "fair_warm",
  hair: "hijab_navy",
  top: "hoodie_kuning_santai",
  bottom: "rok_lipit_mocca",
  shoes: "sneakers_putih",
  hat: "none",
  eyewear: "none",
  extras: [],
  prop: "none",
  face: "bingung",
});
buSari.group.position.set(SARI_POS.x + 0.25, SARI_POS.y + 0.09, SARI_POS.z);
buSari.group.rotation.y = -Math.PI * 0.5;
// Attach woven shopping basket filled with scallions, carrot & tomato to Bu Sari's left hand!
const sariBasket = createShoppingBagProp3D();
sariBasket.position.set(0.0, -0.26, 0.06);
buSari.pivots.elbowL.add(sariBasket);
scene.add(buSari.group);

const sariThought = createThoughtBubble3D();
sariThought.position.set(SARI_POS.x + 0.25, SARI_POS.y + 2.38, SARI_POS.z - 0.85);
sariThought.visible = false;
scene.add(sariThought);

// 2 Bus Stop Passengers who run in and sit next to Bu Sari!
const pass1 = new CharacterBlocky3D({
  skin: "sawo_matang",
  hair: "kribo_brokoli",
  top: "kaos_garis_pelaut",
  bottom: "celana_pendek_santai",
  shoes: "sneakers_putih",
  prop: "es_teh_cup",
  face: "senang",
});
scene.add(pass1.group);

const pass2 = new CharacterBlocky3D({
  skin: "fair_warm",
  hair: "kuncir_kuda",
  top: "kaos_santuy_toska",
  bottom: "jeans_biru_klasik",
  shoes: "sneakers_putih",
  prop: "smartphone",
  face: "smirk",
});
scene.add(pass2.group);

// Hero 3: Bima (Bang Ojol — Green Helmet + Jacket + 3D Backpack + Smartphone + 3D OJOL SCOOTER + GPS MAPS!)
const bima = new CharacterBlocky3D({
  ...BLOCKY_PRESETS.bang_ojol,
  face: "bingung",
});
bima.group.position.copy(BIMA_POS);
bima.group.rotation.y = BIMA_ROT_Y;
scene.add(bima.group);

const ojolMotor = createOjolMotor3D(lib);
ojolMotor.group.position.set(-4.05, 0.0, -12.1);
ojolMotor.group.rotation.y = Math.PI; // Facing North (-Z) driving toward intersection
ojolMotor.group.visible = false;
scene.add(ojolMotor.group);

const bimaMapsPopup = createMapsHologram3D();
bimaMapsPopup.scale.set(0.94, 1.18, 1);
bimaMapsPopup.position.set(BIMA_POS.x + 1.15, BIMA_POS.y + 1.98, BIMA_POS.z + 0.08);
bimaMapsPopup.visible = false;
scene.add(bimaMapsPopup);

// Hero 4: Pak Wali (Batik Kawung + Peci + Round Glasses + Mustache + Microphone!)
const pakWali = new CharacterBlocky3D({
  ...BLOCKY_PRESETS.pak_pejabat,
  face: "senang",
});
pakWali.group.position.set(0, 0, -0.05);
waliFacility.waliPlatform.add(pakWali.group);

// Crisp White Speech Paper held near Pak Wali's left hand at the lectern
const speechPaper = new THREE.Mesh(
  new THREE.BoxGeometry(0.24, 0.3, 0.015),
  new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 })
);
speechPaper.position.set(-0.24, 1.09, 0.42);
speechPaper.rotation.set(-0.45, 0.18, 0.08);
waliFacility.waliPlatform.add(speechPaper);

// ============================================================================
// BEAT 1 STORYTELLING CAST ("Explain the World & Rule Clearly in Seconds 0–15!")
// ============================================================================

// A. 2 Already-Concreted Citizens visible right from t=0s as instant visual proof of the city's absurd rule!
const earlyProofGroup = new THREE.Group();
for (const [ex, ez, erot, elabel, ecfg] of [
  [5.25, 18.2, -Math.PI * 0.55, "JL. ANTIGABUT", { skin: "warm_tan", hair: "botak_3_helai", top: "rompi_proyek_oranye", bottom: "celana_kargo_army", shoes: "boot_proyek", face: "kaget" }],
  [-5.35, 10.6, Math.PI * 0.45, "DILARANG DIAM", { skin: "fair_warm", hair: "bob_rapi", top: "daster_bunga_kuning", bottom: "rok_lipit_mocca", shoes: "sandal_kulit", face: "kaget" }],
]) {
  const holder = new THREE.Group();
  holder.position.set(ex, 0.14, ez);
  holder.rotation.y = erot;
  holder.add(createMiniLampFacility(lib, elabel));
  const ch = new CharacterBlocky3D(ecfg, { showContactShadow: false });
  ch.animate(0, "idle", 0);
  ch.pivots.pelvis.position.y = 0.58;
  ch.pivots.shoulderR.rotation.set(0, 0, 1.32);
  holder.add(ch.group);
  earlyProofGroup.add(holder);
}
scene.add(earlyProofGroup);

// B. Demo Citizen right next to PERDA 01 Sign (t=3.9–7.0s): pauses -> timer 3..2..1 flashes -> PANICS & sprints away!
const panicRunner = new CharacterBlocky3D({
  skin: "sawo_matang",
  hair: "kribo_brokoli",
  top: "kaos_santuy_toska",
  bottom: "celana_pendek_santai",
  shoes: "sneakers_putih",
  face: "kaget",
});
panicRunner.group.position.set(-6.65, 0.14, 19.35);
scene.add(panicRunner.group);

const panicTimer = createCountdownTimer3D();
panicTimer.group.position.set(-6.65, 0.14 + 2.22, 19.35);
scene.add(panicTimer.group);

// C. Dedicated "Makan Sambil Lari" Citizen (t=7.0–10.8s) holding 3D Noodle/Bakso Bowl passing empty Warteg chairs!
const eatRunner = new CharacterBlocky3D({
  skin: "warm_tan",
  hair: "landak_spiky",
  top: "kaos_santuy_toska",
  bottom: "jeans_biru_klasik",
  shoes: "sneakers_putih",
  face: "senang",
});
const eatBowl = createFoodBowlProp3D();
eatBowl.position.set(0.02, -0.23, 0.06);
eatBowl.rotation.x = 1.48;
eatRunner.pivots.elbowL.add(eatBowl);
scene.add(eatRunner.group);

// D. Dedicated "Ngopi Sambil Lari" Office Worker (t=10.8–12.4s) holding Hot Steaming Coffee + Briefcase!
const coffeeRunner = new CharacterBlocky3D({
  skin: "sawo_matang",
  hair: "jambul_tsunami",
  top: "jas_hitam_formal",
  bottom: "celana_bahan_hitam",
  shoes: "pantofel_hitam",
  extras: ["dasi_merah"],
  prop: "koper_bos",
  face: "smirk",
});
const hotCoffeeCup = createHotCoffeeProp3D();
hotCoffeeCup.position.set(0.0, -0.23, 0.06);
hotCoffeeCup.rotation.x = 1.52;
coffeeRunner.pivots.elbowL.add(hotCoffeeCup);
scene.add(coffeeRunner.group);

// E. Additional Background Crowd Runners visible in opening avenue (0.0–3.9s & beyond)
const runners = [
  {
    char: new CharacterBlocky3D({ skin: "fair_warm", hair: "bob_rapi", top: "hoodie_kuning_santai", bottom: "rok_lipit_mocca", shoes: "sneakers_putih", prop: "es_teh_cup", face: "ngakak" }),
    x: 6.3, zStart: 24.5, zEnd: 6, speed: 3.3, dir: -1, phase: 0.4,
  },
  {
    char: new CharacterBlocky3D({ skin: "sawo_matang", hair: "kribo_brokoli", top: "rompi_proyek_biru", bottom: "celana_kargo_army", shoes: "boot_proyek", hat: "topi_baseball_biru", prop: "smartphone", face: "senang" }),
    x: -6.3, zStart: 24.8, zEnd: 11.5, speed: 3.5, dir: -1, phase: 0.0,
  },
  {
    char: new CharacterBlocky3D({ skin: "warm_tan", hair: "kuncir_kuda", top: "kaos_garis_pelaut", bottom: "jeans_biru_klasik", shoes: "sneakers_putih", prop: "es_teh_cup", face: "senang" }),
    x: 5.2, zStart: 12.5, zEnd: 24.5, speed: 3.2, dir: 1, phase: 1.1,
  },
  {
    char: new CharacterBlocky3D({ skin: "fair_warm", hair: "rambut_rapi_belah", top: "kemeja_flanel_merah", bottom: "celana_chino_khaki", shoes: "sneakers_putih", prop: "koper_bos", face: "smirk" }),
    x: 7.2, zStart: 15.0, zEnd: 25.0, speed: 3.1, dir: 1, phase: 0.5,
  },
];
runners.forEach((r) => scene.add(r.char.group));

// F. 2 Citizens Chatting Enthusiastically While Jogging in Place + Comic Chat Bubbles (12.3–14.6s)
const chatJoggerA = new CharacterBlocky3D({
  skin: "warm_tan",
  hair: "kuncir_kuda",
  top: "kaos_garis_pelaut",
  bottom: "jeans_biru_klasik",
  shoes: "sneakers_putih",
  face: "ngakak",
});
const chatCoffeeA = createHotCoffeeProp3D();
chatCoffeeA.position.set(0.0, -0.22, 0.06);
chatCoffeeA.rotation.x = 1.48;
chatJoggerA.pivots.elbowR.add(chatCoffeeA);
chatJoggerA.group.position.set(6.2, 0.14, 13.0);
chatJoggerA.group.rotation.y = 0.08;
scene.add(chatJoggerA.group);

const chatJoggerB = new CharacterBlocky3D({
  skin: "sawo_matang",
  hair: "rambut_rapi_belah",
  top: "kemeja_flanel_merah",
  bottom: "celana_pendek_santai",
  shoes: "sneakers_putih",
  prop: "smartphone",
  face: "senang",
});
chatJoggerB.group.position.set(6.2, 0.14, 14.55);
chatJoggerB.group.rotation.y = Math.PI - 0.08;
scene.add(chatJoggerB.group);

const chatBubbleA = createChatBubble3D("HAHAHA!", "#ffffff", "#0f172a");
chatBubbleA.position.set(6.2, 0.14 + 2.25, 13.0);
scene.add(chatBubbleA);

const chatBubbleB = createChatBubble3D("LARI TERUS!", "#fef08a", "#0f172a");
chatBubbleB.position.set(6.2, 0.14 + 2.25, 14.55);
scene.add(chatBubbleB);

// ============================================================================
// Helper Interpolation & Camera Choreography
// ============================================================================

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * clamp01(t);
}

const _camPos = new THREE.Vector3();
const _camLook = new THREE.Vector3();

function setCam(px, py, pz, lx, ly, lz, fov = 44) {
  _camPos.set(px, py, pz);
  _camLook.set(lx, ly, lz);
  camera.position.copy(_camPos);
  if (Math.abs(camera.fov - fov) > 0.05) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(_camLook);
}

function setFaceIfChanged(char, face) {
  if (char.config.face !== face) {
    char.setFace(face, false);
  }
}

let lastEnvMode = "day";

function updateWorldAt(t) {
  // --------------------------------------------------------------------------
  // A. SKY & GOLDEN HOUR TRANSITION (Daylight -> Golden Hour Sunset in Beat 7!)
  // --------------------------------------------------------------------------
  const goldenMix = smoothstep(69.6, 74.0, t);
  const envMode = goldenMix > 0.45 ? "sunset" : "day";
  if (envMode !== lastEnvMode) {
    scene.background = envMode === "sunset" ? sunsetEnv.background : dayEnv.background;
    scene.environment = envMode === "sunset" ? sunsetEnv.environment : dayEnv.environment;
    lastEnvMode = envMode;
  }
  sunLight.color.setRGB(
    lerp(1.0, 1.0, goldenMix),
    lerp(0.93, 0.64, goldenMix),
    lerp(0.84, 0.38, goldenMix)
  );
  sunLight.intensity = lerp(2.25, 1.85, goldenMix);
  sunLight.position.set(lerp(22, 28, goldenMix), lerp(30, 11, goldenMix), lerp(18, -14, goldenMix));
  hemiLight.intensity = lerp(0.78, 0.48, goldenMix);
  scene.fog.color.setRGB(
    lerp(0.85, 0.78, goldenMix),
    lerp(0.90, 0.56, goldenMix),
    lerp(0.95, 0.42, goldenMix)
  );
  bloomPass.strength = lerp(0.14, 0.28, goldenMix);

  // --------------------------------------------------------------------------
  // B. BEAT 1 STORYTELLING CAST (0.0–15.0s: World Proof, Panic Timer, Eat, Coffee, Chat!)
  // --------------------------------------------------------------------------
  const showRunners = t < 35.0;
  runners.forEach((r, idx) => {
    // Keep PERDA demo shot (3.8–7.2s) & noodle-eat shot (7.0–10.9s) unobstructed on left sidewalk
    const hideLeftDistraction = idx === 1 && t >= 3.6 && t < 11.2;
    r.char.group.visible = showRunners && !hideLeftDistraction;
    if (!r.char.group.visible) return;
    const span = Math.abs(r.zEnd - r.zStart);
    const dist = (t * r.speed + r.phase * 4.0) % span;
    const zz = r.dir < 0 ? r.zStart - dist : r.zStart + dist;
    r.char.group.position.set(r.x, 0.14, zz);
    r.char.group.rotation.y = r.dir < 0 ? Math.PI : 0;
    r.char.animate(t, "run", r.phase);
  });

  // B1. Demo citizen next to PERDA 01 sign (3.8–7.1s): pauses -> timer 3..2..1 -> panics & sprints away!
  const showPanic = t >= 3.5 && t < 7.2;
  panicRunner.group.visible = showPanic;
  if (showPanic) {
    if (t < 5.55) {
      panicRunner.group.position.set(-6.68, 0.14, 19.45);
      panicRunner.group.rotation.y = 0.4;
      setFaceIfChanged(panicRunner, t < 4.5 ? "bingung" : "kaget");
      panicRunner.animate(t, t < 4.5 ? "think" : "shocked", 0.0);
      const rem = 3.2 - Math.max(0, t - 3.9) * 1.35;
      panicTimer.group.position.set(-6.68, 0.14 + 2.22, 19.45);
      panicTimer.update(Math.max(0.8, rem), t >= 3.9);
    } else {
      const bolt = (t - 5.55) * 5.2;
      panicRunner.group.position.set(-6.68, 0.14, 19.45 - bolt);
      panicRunner.group.rotation.y = Math.PI;
      setFaceIfChanged(panicRunner, "kaget");
      panicRunner.animate(t, "run", 0.0);
      panicTimer.update(5, false);
    }
  } else {
    panicTimer.update(5, false);
  }

  // B2. Dedicated "Makan Sambil Lari" Citizen (7.0–10.85s) holding upright Noodle/Bakso Bowl passing empty Warteg table!
  const showEat = t >= 6.8 && t < 11.2;
  eatRunner.group.visible = showEat;
  if (showEat) {
    const uEat = smoothstep(7.0, 10.85, t);
    const ez = lerp(15.8, 10.2, uEat);
    eatRunner.group.position.set(-6.35, 0.14, ez);
    eatRunner.group.rotation.y = Math.PI - 0.15;
    eatRunner.animate(t, "run", 0.2);
    eatRunner.pivots.shoulderL.rotation.set(-0.92, 0.18, -0.15);
    eatRunner.pivots.elbowL.rotation.set(-0.55, 0, 0);
    const scoop = Math.sin(t * 7.5) * 0.35;
    eatRunner.pivots.shoulderR.rotation.set(-1.05 + scoop, -0.25, 0.15);
    eatRunner.pivots.elbowR.rotation.set(-1.1 - scoop * 0.4, 0, 0);
  }

  // B3. Dedicated "Ngopi Sambil Lari" Office Worker (10.7–12.38s) holding upright Hot Steaming Coffee + Briefcase!
  const showCoffee = t >= 10.5 && t < 12.38;
  coffeeRunner.group.visible = showCoffee;
  if (showCoffee) {
    const uCof = smoothstep(10.8, 12.38, t);
    const cz = lerp(18.6, 15.2, uCof);
    coffeeRunner.group.position.set(6.05, 0.14, cz);
    coffeeRunner.group.rotation.y = Math.PI + 0.15;
    coffeeRunner.animate(t, "run", 0.8);
    coffeeRunner.pivots.shoulderL.rotation.set(-0.98, 0.15, -0.12);
    coffeeRunner.pivots.elbowL.rotation.set(-0.62, 0, 0);
    if (hotCoffeeCup.userData.puffs) {
      hotCoffeeCup.userData.puffs.forEach((p, idx) => {
        p.position.y = 0.17 + ((t * 0.9 + idx * 0.33) % 1) * 0.24;
      });
    }
  }

  // B4. 2 Citizens Chatting While Jogging in Place + Chat Bubbles (12.3–14.6s)
  const showChat = t < 35.0;
  chatJoggerA.group.visible = showChat;
  chatJoggerB.group.visible = showChat;
  const showChatBubbles = t >= 12.2 && t < 14.8;
  chatBubbleA.visible = showChatBubbles;
  chatBubbleB.visible = showChatBubbles;
  if (showChat) {
    chatJoggerA.animate(t, "run", 0.0);
    chatJoggerB.animate(t, "run", 1.5);
    chatJoggerA.pivots.shoulderR.rotation.set(-0.82, -0.15, 0.12);
    chatJoggerA.pivots.elbowR.rotation.set(-0.68, 0, 0);
    chatBubbleA.position.y = 0.14 + 2.24 + Math.sin(t * 9.0) * 0.04;
    chatBubbleB.position.y = 0.14 + 2.24 + Math.cos(t * 9.0) * 0.04;
  }

  // --------------------------------------------------------------------------
  // C. HERO 1 — RAKA -> STREETLIGHT FACILITY ("JL. ANTIGABUT ->")
  // --------------------------------------------------------------------------
  raka.group.visible = t >= 12.4;
  if (t < 15.6) {
    const approach = smoothstep(12.5, 15.6, t);
    raka.group.position.set(RAKA_POS.x, RAKA_POS.y, lerp(11.5, RAKA_POS.z, approach));
    raka.group.rotation.y = lerp(Math.PI, RAKA_ROT_Y, smoothstep(14.8, 15.6, t));
    setFaceIfChanged(raka, "senang");
    raka.animate(t, "run", 0.3);
    rakaTimer.update(5, false);
    rakaFacility.update(0, 0, 0, 0, 1.0);
  } else if (t < 23.1) {
    raka.group.position.copy(RAKA_POS);
    raka.group.rotation.y = RAKA_ROT_Y;
    setFaceIfChanged(raka, t < 22.1 ? "bingung" : "kaget");
    raka.animate(t, t < 22.1 ? "think" : "shocked", 0.0);
    const rem = 5.0 - Math.max(0, t - 16.9) * (5.0 / 5.4);
    rakaTimer.update(rem, t >= 16.4 && t <= 23.0);
    rakaFacility.update(0, 0, 0, 0, 1.0);
  } else {
    raka.group.position.copy(RAKA_POS);
    raka.group.rotation.y = RAKA_ROT_Y;
    rakaTimer.update(0, false);

    const pBase = smoothstep(23.2, 25.1, t);
    const pPole = smoothstep(25.6, 27.4, t);
    const pLamp = smoothstep(27.8, 29.5, t);
    const pSign = smoothstep(29.9, 31.6, t);
    rakaFacility.update(pBase, pPole, pLamp, pSign, 1.0 + goldenMix * 1.15);

    const isEnding = t >= 77.5;
    setFaceIfChanged(raka, isEnding ? "smirk" : "kaget");
    raka.animate(t, "idle", 0.0);
    raka.pivots.pelvis.position.y = 0.58;
    raka.pivots.torso.rotation.set(0, 0, 0);
    raka.pivots.hipL.rotation.set(0, 0, 0);
    raka.pivots.hipR.rotation.set(0, 0, 0);
    raka.pivots.kneeL.rotation.set(0, 0, 0);
    raka.pivots.kneeR.rotation.set(0, 0, 0);
    raka.pivots.shoulderR.rotation.set(0, 0, pSign * 1.38);
    raka.pivots.elbowR.rotation.set(-pSign * 0.15, 0, 0);
    raka.pivots.shoulderL.rotation.set(0, 0, -0.14);
    raka.pivots.head.rotation.y = isEnding ? Math.sin(t * 1.2) * 0.14 : Math.sin(t * 4.5) * 0.05;
  }

  // --------------------------------------------------------------------------
  // D. HERO 2 — BU SARI AT VEGETABLE STALL ("MASAK APA YA??") -> HALTE BUS
  // --------------------------------------------------------------------------
  if (t < 39.6) {
    buSari.group.position.set(SARI_POS.x + 0.72, SARI_POS.y, SARI_POS.z);
    buSari.group.rotation.y = -Math.PI * 0.42;
    const isStopped = t >= 34.1;
    setFaceIfChanged(buSari, isStopped ? "bingung" : "senang");
    buSari.animate(t, isStopped ? "think" : "walk", 0.4);
    buSari.pivots.shoulderL.rotation.set(-0.52, 0, -0.18);
    buSari.pivots.elbowL.rotation.set(-0.45, 0, 0);

    const rem = 5.0 - Math.max(0, t - 34.6) * (5.0 / 4.6);
    sariTimer.group.position.set(SARI_POS.x + 0.72, SARI_POS.y + 2.24, SARI_POS.z + 0.72);
    sariTimer.update(rem, t >= 34.6 && t < 39.55);

    sariThought.visible = t >= 34.2 && t < 39.55;
    sariThought.position.set(SARI_POS.x + 0.72, SARI_POS.y + 2.52 + Math.sin(t * 3.5) * 0.04, SARI_POS.z - 0.65);
    sariFacility.update(0, 0, 0, 0, 0);
  } else {
    sariTimer.update(0, false);
    sariThought.visible = false;
    const pFloor = smoothstep(39.7, 41.0, t);
    const pFrame = smoothstep(41.0, 42.1, t);
    const pRoof = smoothstep(42.0, 42.9, t);
    const pBench = smoothstep(42.7, 44.1, t);
    sariFacility.update(pFloor, pFrame, pRoof, pBench, goldenMix);

    buSari.group.position.set(lerp(SARI_POS.x + 0.72, SARI_POS.x + 0.14, smoothstep(39.6, 40.6, t)), SARI_POS.y + pFloor * 0.09, SARI_POS.z);
    buSari.group.rotation.y = -Math.PI * 0.5;
    setFaceIfChanged(buSari, "kaget");
    buSari.animate(t, "idle", 0.9);
    buSari.pivots.pelvis.position.y = 0.58;
    buSari.pivots.torso.rotation.set(0, 0, 0);
    buSari.pivots.shoulderL.rotation.set(-0.32, 0, -0.14);
    buSari.pivots.elbowL.rotation.set(-0.35, 0, 0);
    buSari.pivots.head.rotation.y = Math.sin(t * 2.2) * 0.12;
  }

  // 2 Bus Passengers run in & sit neatly on the stainless benches at t=44.2..46.4
  const showPass = t >= 43.8;
  pass1.group.visible = showPass;
  pass2.group.visible = showPass;
  if (showPass) {
    const p1Move = smoothstep(44.0, 45.6, t);
    const p2Move = smoothstep(44.3, 46.0, t);
    pass1.group.position.set(lerp(SARI_POS.x + 0.6, SARI_POS.x + 0.34, p1Move), SARI_POS.y + 0.09, lerp(SARI_POS.z - 5.2, SARI_POS.z - 1.22, p1Move));
    pass1.group.rotation.y = lerp(0, -Math.PI * 0.5, smoothstep(45.2, 45.7, t));
    pass1.animate(t, p1Move < 0.98 ? "run" : "sit", 0.2);

    pass2.group.position.set(lerp(SARI_POS.x + 0.6, SARI_POS.x + 0.34, p2Move), SARI_POS.y + 0.09, lerp(SARI_POS.z + 5.2, SARI_POS.z + 1.22, p2Move));
    pass2.group.rotation.y = lerp(Math.PI, -Math.PI * 0.5, smoothstep(45.6, 46.1, t));
    pass2.animate(t, p2Move < 0.98 ? "run" : "sit", 1.1);
  }

  // City Bus smoothly arrives at Halte Bu Sari at t=44.2..47.4, then drives on in Beat 7!
  let busZ = 34.0;
  let busWheelSpin = 0;
  if (t >= 43.5 && t < 70.5) {
    const arr = smoothstep(43.8, 47.4, t);
    busZ = lerp(26.0, -1.5, arr);
    busWheelSpin = (26.0 - busZ) / 0.44;
  } else if (t >= 70.5) {
    const dep = (t - 70.5) * 6.5;
    busZ = -1.5 - dep;
    if (busZ < -34) busZ = 22 - ((dep - 32.5) % 56);
    busWheelSpin = dep / 0.44;
  }
  cityBus.group.visible = t >= 43.5;
  cityBus.group.position.set(2.35, 0.0, busZ);
  cityBus.wheels.forEach((w) => { w.rotation.x = -busWheelSpin; });

  // --------------------------------------------------------------------------
  // E. HERO 3 — BIMA RIDES OJOL SCOOTER -> STOPS TO CHECK GPS MAPS -> RED LIGHT!
  // --------------------------------------------------------------------------
  const showMotor = t >= 47.8;
  ojolMotor.group.visible = showMotor;

  if (t < 49.85) {
    const ride = smoothstep(48.1, 49.85, t);
    const mz = lerp(-3.6, -12.15, ride);
    const mx = lerp(-3.55, -3.9, ride);
    ojolMotor.group.position.set(mx, 0.0, mz);
    ojolMotor.group.rotation.y = Math.PI + 0.14 * (1 - ride);
    const spin = (-3.6 - mz) / 0.28;
    ojolMotor.wheels.forEach((w) => { w.rotation.x = spin; });

    bima.group.position.set(mx, 0.34, mz + 0.28);
    bima.group.rotation.y = ojolMotor.group.rotation.y;
    setFaceIfChanged(bima, "senang");
    bima.animate(t, "sit", 0.0);
    bima.pivots.shoulderL.rotation.set(-1.12, 0.12, -0.15);
    bima.pivots.elbowL.rotation.set(-0.22, 0, 0);
    bima.pivots.shoulderR.rotation.set(-1.12, -0.12, 0.15);
    bima.pivots.elbowR.rotation.set(-0.22, 0, 0);

    bimaTimer.update(5, false);
    bimaMapsPopup.visible = false;
    bimaFacility.update(0, 0, 0, "red");
  } else if (t < 52.05) {
    // Scooter parked cleanly to Bima's right so Bima's face, Timer, GPS Maps Popup & "OJOL KILAT" box NEVER overlap!
    ojolMotor.group.position.set(-3.72, 0.0, -12.45);
    ojolMotor.group.rotation.y = Math.PI + 0.42;

    const hop = smoothstep(49.85, 50.25, t);
    bima.group.position.set(lerp(-4.55, BIMA_POS.x, hop), BIMA_POS.y, lerp(-12.2, BIMA_POS.z, hop));
    bima.group.rotation.y = BIMA_ROT_Y;
    setFaceIfChanged(bima, "bingung");
    bima.animate(t, "idle", 0.2);
    bima.pivots.pelvis.position.y = 0.58;
    bima.pivots.shoulderR.rotation.set(-0.85, -0.2, 0.12);
    bima.pivots.elbowR.rotation.set(-0.92, 0, 0);
    bima.pivots.shoulderL.rotation.set(-0.65, 0.25, -0.15);
    bima.pivots.elbowL.rotation.set(-0.75, 0, 0);
    bima.pivots.head.rotation.x = 0.18;

    const rem = 5.0 - Math.max(0, t - 49.9) * (5.0 / 2.05);
    bimaTimer.group.position.set(BIMA_POS.x - 0.1, BIMA_POS.y + 2.38, BIMA_POS.z);
    bimaTimer.update(rem, true);

    bimaMapsPopup.visible = true;
    bimaMapsPopup.position.set(BIMA_POS.x + 1.38, BIMA_POS.y + 2.02 + Math.sin(t * 4) * 0.03, BIMA_POS.z - 0.05);
    bimaFacility.update(0, 0, 0, "red");
  } else {
    ojolMotor.group.position.set(-3.72, 0.0, -12.45);
    ojolMotor.group.rotation.y = Math.PI + 0.42;

    bima.group.position.copy(BIMA_POS);
    bima.group.rotation.y = BIMA_ROT_Y;
    bimaTimer.update(0, false);
    bimaMapsPopup.visible = false;

    const pPed = smoothstep(52.05, 52.85, t);
    const pBrk = smoothstep(52.5, 53.3, t);
    const pBox = smoothstep(53.0, 54.0, t);
    const sigState = t >= 72.2 ? "green" : "red";
    bimaFacility.update(pPed, pBrk, pBox, sigState);

    setFaceIfChanged(bima, t >= 72.2 ? "smirk" : "emosi");
    bima.animate(t, "idle", 0.5);
    bima.pivots.pelvis.position.y = 0.58;
    bima.pivots.torso.rotation.set(0, 0, 0);
    bima.pivots.hipL.rotation.set(0, 0, 0);
    bima.pivots.hipR.rotation.set(0, 0, 0);
    bima.pivots.kneeL.rotation.set(0, 0, 0);
    bima.pivots.kneeR.rotation.set(0, 0, 0);
    bima.pivots.shoulderR.rotation.set(-0.65, 0, 0.16);
    bima.pivots.elbowR.rotation.set(-0.85, 0, 0);
  }

  // 3 Cars driving North along left lane (x=-2.2), braking cleanly behind zebra cross when Red!
  const carsVisible = t >= 48.0;
  trafficCars.forEach((c, idx) => {
    c.group.visible = carsVisible;
    if (!carsVisible) return;
    let cz = c.stopZ;
    let braking = false;
    if (t < 55.6) {
      const p = smoothstep(49.5 + idx * 0.45, 55.2 + idx * 0.25, t);
      cz = lerp(c.stopZ + 21.0, c.stopZ, p);
      braking = p > 0.72;
    } else if (t < 72.2) {
      cz = c.stopZ;
      braking = true;
    } else {
      const dt = t - 72.2;
      const move = dt * 8.5;
      cz = c.stopZ - move;
      if (cz < -34) cz = 22 - ((move - (c.stopZ + 34)) % 56);
      braking = false;
    }
    c.group.position.set(c.laneX, 0.0, cz);
    c.brakeMat.emissiveIntensity = braking ? 3.5 : 0.45;
    const spin = -cz / 0.34;
    c.wheels.forEach((w) => { w.rotation.x = spin; });
  });

  // --------------------------------------------------------------------------
  // F. HERO 4 — PAK WALI -> 10.5M MARBLE MONUMENT + FOUNTAIN ("TUGU LUPA TEKS")
  // --------------------------------------------------------------------------
  if (t < 61.1) {
    setFaceIfChanged(pakWali, "senang");
    pakWali.animate(t, "wave", 0.0);
    waliTimer.update(5, false);
    waliFacility.update(0, 0, 0, t, 1.0);
  } else if (t < 64.25) {
    setFaceIfChanged(pakWali, "bingung");
    pakWali.animate(t, "think", 0.2);
    const rem = 5.0 - Math.max(0, t - 61.25) * (5.0 / 2.85);
    waliTimer.update(rem, t >= 61.2 && t < 64.2);
    waliFacility.update(0, 0, 0, t, 1.0);
  } else {
    waliTimer.update(0, false);
    const pBasin = smoothstep(64.4, 66.2, t);
    const pTower = smoothstep(65.4, 68.2, t);
    const pFountain = smoothstep(67.6, 69.3, t);
    waliFacility.update(pBasin, pTower, pFountain, t, 1.0 + goldenMix * 1.4);

    setFaceIfChanged(pakWali, "kaget");
    pakWali.animate(t, "idle", 0.0);
    pakWali.pivots.pelvis.position.y = 0.58;
    pakWali.pivots.torso.rotation.set(0, 0, 0);
    pakWali.pivots.shoulderR.rotation.set(-0.72, 0, 0.2);
    pakWali.pivots.elbowR.rotation.set(-0.8, 0, 0);
  }

  // --------------------------------------------------------------------------
  // G. EXTRA CITIZEN-FACILITIES FOR BEAT 7 WIDE SHOT
  // --------------------------------------------------------------------------
  extraFacilitiesGroup.visible = t >= 69.5;
  if (extraFacilitiesGroup.visible) {
    extraFacChars.forEach((ch, idx) => {
      ch.animate(t, "idle", idx * 0.7);
      ch.pivots.pelvis.position.y = 0.58;
      ch.pivots.shoulderR.rotation.set(0, 0, 1.32);
    });
  }

  // --------------------------------------------------------------------------
  // H. CINEMATIC 9:16 CAMERA CHOREOGRAPHY (Crystal-Clear Visual Storytelling!)
  // --------------------------------------------------------------------------
  if (t < 3.9) {
    // 1. Establishing Shot (0–3.9s): Direct foreground view of running crowd passing ALREADY-CONCRETED citizen lamp!
    const u = smoothstep(0.0, 3.9, t);
    setCam(lerp(0.8, 1.3, u), lerp(2.35, 2.05, u), lerp(24.8, 22.4, u), 5.3, 1.5, 17.6, 48);
  } else if (t < 7.0) {
    // 2. Explaining the Rule & Danger (3.9–7.0s): Full PERDA 01 Sign w/ red siren + Panic Citizen w/ Timer 3..2..1 -> bolting!
    const u = smoothstep(3.9, 7.0, t);
    setCam(lerp(-3.25, -3.55, u), lerp(2.22, 2.08, u), lerp(26.3, 25.5, u), -5.8, 1.78, 19.6, 48);
  } else if (t < 10.85) {
    // 3. "Makan Sambil Lari" (7.0–10.85s): Clear dolly tracking citizen eating upright Noodle/Bakso bowl past empty Warteg table!
    const u = smoothstep(7.0, 10.85, t);
    const ez = lerp(15.8, 10.2, u);
    setCam(-3.55, 1.65, ez - 2.4, -6.7, 1.25, ez, 44);
  } else if (t < 12.35) {
    // 4a. "Ngopi Sambil Lari" (10.85–12.35s): Tracking office worker running with upright Hot Steaming Coffee + briefcase!
    const u = smoothstep(10.85, 12.35, t);
    const cz = lerp(18.6, 15.2, u);
    setCam(3.2, 1.65, cz - 2.2, 6.05, 1.32, cz, 42);
  } else if (t < 14.6) {
    // 4b. "Ngobrol Sambil Lari di Tempat" (12.35–14.6s): 2 Citizens jogging in place with Hot Coffee & Comic Chat Bubbles!
    const u = smoothstep(12.35, 14.6, t);
    setCam(lerp(1.4, 1.9, u), 1.68, lerp(15.6, 14.3, u), 6.2, 1.32, 13.8, 46);
  } else if (t < 21.85) {
    // 5. Look-At Slow Zoom on Raka stopping to search pockets + Countdown 5..1
    const u = smoothstep(14.6, 21.85, t);
    setCam(lerp(-1.6, -2.55, u), lerp(1.95, 1.85, u), lerp(8.1, 6.75, u), RAKA_POS.x, 1.62, RAKA_POS.z, 44);
  } else if (t < 25.55) {
    // 6a. Low-Angle Concrete Pour onto Raka's shoes + subtle impact shake
    const u = smoothstep(21.85, 25.55, t);
    const shake = t > 23.2 && t < 24.8 ? Math.sin(t * 48) * 0.035 : 0;
    setCam(lerp(-2.7, -2.95, u) + shake, lerp(1.35, 1.05, u), lerp(6.6, 6.25, u), RAKA_POS.x, 0.96, RAKA_POS.z, 44);
  } else if (t < 29.75) {
    // 6b. Crane Climb tracking steel pole rising behind Raka -> LED lamp lighting up!
    const u = smoothstep(25.55, 29.75, t);
    setCam(lerp(-2.9, -2.2, u), lerp(1.75, 3.25, u), lerp(6.6, 7.6, u), RAKA_POS.x, lerp(1.85, 3.1, u), RAKA_POS.z, 45);
  } else if (t < 33.75) {
    // 6c. Hero Pull-Back revealing complete Raka Streetlight + "JL. ANTIGABUT ->"
    const u = smoothstep(29.75, 33.75, t);
    setCam(lerp(-1.85, -1.35, u), lerp(2.25, 2.15, u), lerp(8.4, 9.1, u), RAKA_POS.x + 0.42, 2.05, RAKA_POS.z, 46);
  } else if (t < 39.55) {
    // 7a. Bu Sari at "LAPAK SAYUR SEGAR" holding vegetable basket + "MASAK APA YA??" Thought Bubble + Timer 5..0!
    const u = smoothstep(33.75, 39.55, t);
    setCam(lerp(1.4, 2.15, u), lerp(1.92, 1.85, u), lerp(1.8, 1.15, u), SARI_POS.x + 0.95, 1.65, SARI_POS.z - 0.15, 48);
  } else if (t < 44.5) {
    // 7b. Pan & Pull-Back as Ceramic Floor -> Blue Frame -> Roof -> Benches Build 1-per-1!
    const u = smoothstep(39.55, 44.5, t);
    setCam(lerp(1.9, -0.35, u), lerp(2.0, 2.35, u), lerp(2.8, 4.3, u), SARI_POS.x, 1.65, SARI_POS.z, 48);
  } else if (t < 48.45) {
    // 7c. Clear Wide Front-Diagonal Shot: Full Halte Bu Sari + 2 Sitting Passengers & Full City Bus "KORIDOR 01"!
    const u = smoothstep(44.5, 48.45, t);
    setCam(lerp(2.2, 1.4, u), lerp(2.85, 2.65, u), lerp(-11.2, -10.4, u), 3.75, 1.65, -1.6, 52);
  } else if (t < 49.9) {
    // 8a-1. Bima ACTUALLY RIDING his Green Ojol Scooter ("OJOL KILAT") into the intersection!
    const u = smoothstep(48.45, 49.9, t);
    const mz = lerp(-4.5, -12.15, smoothstep(48.1, 49.85, t));
    setCam(lerp(-1.2, -1.5, u), 1.75, mz - 3.4, -3.9, 1.15, mz, 46);
  } else if (t < 52.05) {
    // 8a-2. Clean Side-by-Side: Bima + Timer (left), GPS Maps Popup (top right), Parked Ojol Scooter "OJOL KILAT" (bottom right)!
    const u = smoothstep(49.9, 52.05, t);
    setCam(lerp(-3.8, -4.0, u), 1.78, lerp(-7.3, -7.6, u), BIMA_POS.x + 0.72, 1.62, BIMA_POS.z + 0.05, 48);
  } else if (t < 54.3) {
    // 8b. Tilt-Up as Traffic Light Box snaps on top of Bima's green helmet cleanly beside his Ojol Scooter!
    const u = smoothstep(52.05, 54.3, t);
    const shake = t > 53.0 && t < 53.7 ? Math.sin(t * 50) * 0.03 : 0;
    setCam(-3.55 + shake, lerp(1.75, 2.02, u), lerp(-7.7, -7.3, u), BIMA_POS.x + 0.52, lerp(1.55, 1.78, u), BIMA_POS.z, 46);
  } else if (t < 56.65) {
    // 8c. Elevated Intersection Pull-Back showing Bima Traffic Light + Ojol Scooter + ALL 3 Cars stopped at Zebra Cross!
    const u = smoothstep(54.3, 56.65, t);
    setCam(lerp(0.8, 2.9, u), lerp(3.4, 4.4, u), lerp(-2.2, 2.6, u), -2.8, 1.25, -8.6, 52);
  } else if (t < 61.15) {
    // 9a. Ceremonial 1-Point Dolly-In on Pak Wali waving proudly at roundabout podium
    const u = smoothstep(56.65, 61.15, t);
    setCam(lerp(0.6, 0.2, u), lerp(2.15, 1.9, u), lerp(-42.5, -44.2, u), 0, 1.65, -48.0, 42);
  } else if (t < 64.25) {
    // 9b. Close-Up on Pak Wali forgetting speech notes + Timer 5..0
    const u = smoothstep(61.15, 64.25, t);
    setCam(lerp(0.2, 0.0, u), 1.95, lerp(-43.8, -44.6, u), 0, 1.85, -48.0, 42);
  } else if (t < 69.65) {
    // 9c. Grand Crane Pull-Back & Rise + Rumble Shake as 10.5m Marble Monument & Fountain Erupt!
    const u = smoothstep(64.25, 69.65, t);
    const shake = t > 65.2 && t < 68.2 ? Math.sin(t * 42) * 0.065 : 0;
    setCam(lerp(0.8, 4.4, u) + shake, lerp(2.4, 7.2, u) + shake * 0.6, lerp(-42.5, -31.2, u), 0, lerp(2.8, 5.1, u), -48.0, 48);
  } else if (t < 77.7) {
    // 10. Golden Hour Wide Crane Sweep across the entire transformed traffic-free glowing city!
    const u = smoothstep(69.65, 77.7, t);
    setCam(lerp(3.8, -0.8, u), lerp(11.4, 7.4, u), lerp(-21.0, 16.5, u), 0, lerp(3.4, 2.2, u), lerp(-42.0, -14.0, u), 50);
  } else {
    // 11. Finale 360° Golden Hour Orbit around Raka the Streetlight smiling wryly!
    const u = smoothstep(77.7, 83.2, t);
    const ang = lerp(-0.25, 0.58, u);
    const rad = lerp(4.75, 4.25, u);
    const cx = RAKA_POS.x + Math.cos(ang) * rad;
    const cz = RAKA_POS.z + Math.sin(ang) * rad;
    setCam(cx, lerp(2.2, 2.02, u), cz, RAKA_POS.x + 0.56, lerp(1.9, 1.72, u), RAKA_POS.z, 46);
  }
}

// ============================================================================
// Render Loop, Scrubber, Audio Graph & Browser GPU Video+Audio Exporter
// ============================================================================

let curTime = 0;
let playing = false;
let exporting = false;
let lastRaf = performance.now();

let audioCtx = null;
let audioSourceNode = null;
let mediaDestNode = null;

function ensureAudioGraph() {
  if (audioCtx) {
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AC();
  audioSourceNode = audioCtx.createMediaElementSource(masterAudio);
  mediaDestNode = audioCtx.createMediaStreamDestination();
  audioSourceNode.connect(audioCtx.destination);
  audioSourceNode.connect(mediaDestNode);
}

function resizeRender(w, h) {
  displayCanvas.width = w;
  displayCanvas.height = h;
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function renderAt(t, drawSubs = true) {
  curTime = Math.max(0, Math.min(DURATION, t));
  updateWorldAt(curTime);
  composer.render();

  dctx.clearRect(0, 0, displayCanvas.width, displayCanvas.height);
  dctx.drawImage(glCanvas, 0, 0, displayCanvas.width, displayCanvas.height);
  if (drawSubs) {
    drawSubtitleOverlay(dctx, displayCanvas.width, displayCanvas.height, curTime);
  }

  scrubber.value = curTime.toFixed(2);
  timeLabel.textContent = `${curTime.toFixed(2)}s / ${DURATION.toFixed(1)}s`;
}

window.renderAt = renderAt;
window.setRenderSize = resizeRender;
window.resizeRender = resizeRender;
window.renderCoverPose = () => {
  // Golden Hour hero cover composition: Raka Streetlight (kaget + glowing lamp + JL. ANTIGABUT)
  // centered cleanly in the 4:5/3:4 safe zone, with glowing street, cars, Bus, Bima & Pak Wali Tugu behind!
  updateWorldAt(74.8);
  setFaceIfChanged(raka, "kaget");
  raka.pivots.head.rotation.y = 0.06;
  setCam(-3.55, 2.02, 8.95, -5.0, 2.05, 3.6, 46);
  composer.render();
  dctx.clearRect(0, 0, displayCanvas.width, displayCanvas.height);
  dctx.drawImage(glCanvas, 0, 0, displayCanvas.width, displayCanvas.height);
};

function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.1, (now - lastRaf) / 1000);
  if (playing) {
    if (!masterAudio.paused && !masterAudio.ended && masterAudio.readyState >= 2) {
      curTime = masterAudio.currentTime;
    } else {
      curTime += dt;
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
    a.download = `ep04_kota_diam_5_detik_${ew}x${eh}_${fps}fps.${recExt}`;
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
    document.fonts.load('800 52px "Poppins"'),
    document.fonts.load('700 32px "Poppins"'),
  ]);
  await document.fonts.ready;
  renderAt(0, true);
  window.__EP04_READY__ = true;
  requestAnimationFrame(tick);
})();

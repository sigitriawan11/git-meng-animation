/**
 * scene.js — Director Timeline & 9:16 Cel-Shaded Drama Player (EP05 Part 1)
 * "Sopir yang Dicap Maling Receh" (161.99s, Vibe Video 2 Non-Blocky Cel-Shaded)
 * - 5 full 360° enclosed worlds + razor-sharp macro prop inserts
 * - Frame-accurate lip-sync, expressions, camera rigging (dolly/aim/shake/stepped cuts)
 * - Video-2 Top Impact Stamps + Karaoke Word-Highlight Subtitles + Dark Dialog Badges
 * - GPU Browser Video + Audio Export (MediaRecorder WebM/MP4)
 */
import * as THREE from "three";
import { CharacterCelDrama3D } from "/threejs/CharacterCelDrama3D.js";
import {
  createMicrophone,
  createBrownEnvelope,
  createChampagneFlute,
  createFlashlight,
  createWrench,
  createUmbrella,
} from "./props_ep05.js";
import {
  buildBallroomWorld,
  buildGarageWorld,
  buildCarInteriorWorld,
  buildGuardroomWorld,
  buildMacroStageWorld,
} from "./worlds_ep05.js";
import { createDuskCarEnvMap } from "./sedan_ep05.js";
import { DURATION, drawDramaOverlay, getActiveSpeaker } from "./subtitles.js";

const params = new URLSearchParams(location.search);
const isRenderMode = params.get("render") === "1";
const hideUi = isRenderMode || params.get("noui") === "1";

const displayCanvas = document.getElementById("displayCanvas");
const dctx = displayCanvas.getContext("2d");
const sceneBar = document.getElementById("sceneBar");
const hud = document.getElementById("hud");
const btnPlay = document.getElementById("btnPlay");
const scrubber = document.getElementById("scrubber");
const timeLabel = document.getElementById("timeLabel");
const btnExport = document.getElementById("btnExport");
const exportRes = document.getElementById("exportRes");
const exportFps = document.getElementById("exportFps");
const toast = document.getElementById("toast");
const masterAudio = document.getElementById("masterAudio");

if (hideUi) {
  document.body.classList.add("render-mode");
  sceneBar.classList.add("hidden");
  hud.classList.add("hidden");
}

function showToast(msg, ms = 3200) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(showToast._tm);
  showToast._tm = setTimeout(() => toast.classList.remove("show"), ms);
}

// ============================================================
// THREE.JS RENDERER, CAMERA & MOODY DRAMA LIGHTING RIG
// ============================================================
let renderW = parseInt(params.get("w") || "720", 10);
let renderH = parseInt(params.get("h") || "1280", 10);
displayCanvas.width = renderW;
displayCanvas.height = renderH;

const webglCanvas = document.createElement("canvas");
const renderer = new THREE.WebGLRenderer({
  canvas: webglCanvas,
  antialias: true,
  preserveDrawingBuffer: true,
  alpha: false,
});
renderer.setSize(renderW, renderH, false);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color("#1a1322");

const camera = new THREE.PerspectiveCamera(36, renderW / renderH, 0.08, 90);

// Moody multi-mood drama light rig (smoothly switched per world/act!)
const hemiLight = new THREE.HemisphereLight(0xfff1dc, 0x3b2740, 0.85);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xffe4b8, 1.35);
keyLight.position.set(2.8, 5.2, 4.2);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.52);
rimLight.position.set(-3.2, 3.0, -3.5);
scene.add(rimLight);

const accentPoint = new THREE.PointLight(0xffcf70, 0, 14, 1.6);
accentPoint.position.set(0, 4.2, 0);
scene.add(accentPoint);

// ============================================================
// BUILD ALL 5 WORLDS & MAIN CAST (NON-BLOCKY CEL-SHADED 3D!)
// ============================================================
const wBallroom = buildBallroomWorld();
const wGarage = buildGarageWorld();
const wCar = buildCarInteriorWorld();
const wGuard = buildGuardroomWorld();
const wMacro = buildMacroStageWorld();

const ALL_WORLDS = [wBallroom.group, wGarage.group, wCar.group, wGuard.group, wMacro.group];
for (const w of ALL_WORLDS) {
  w.visible = false;
  scene.add(w);
}

// Main 3 Hero Characters (re-positioned cleanly per world)
const wijaya = new CharacterCelDrama3D("wijaya");
const bagas = new CharacterCelDrama3D("bagas");
const clara = new CharacterCelDrama3D("clara");
scene.add(wijaya.group, bagas.group, clara.group);

// Attachable hand props
const micProp = createMicrophone();
micProp.rotation.set(0.35, 0, 0.12);
wijaya.leftPropSocket.add(micProp);

const claraFlute = createChampagneFlute();
claraFlute.position.set(0, -0.02, 0.04);
clara.rightPropSocket.add(claraFlute);

const flashlightProp = createFlashlight();
flashlightProp.position.set(0, -0.01, 0.05);
bagas.rightPropSocket.add(flashlightProp);

const wrenchProp = createWrench();
wrenchProp.position.set(0, -0.01, 0.05);
bagas.leftPropSocket.add(wrenchProp);

const umbrellaProp = createUmbrella();
umbrellaProp.position.set(0, 0.04, 0.03);
bagas.rightPropSocket.add(umbrellaProp);

// Brown red-taped envelopes (one held by Bagas, one resting on VIP table / torn by Pak Wijaya!)
const bagasEnvelope = createBrownEnvelope();
bagasEnvelope.scale.setScalar(0.95);
bagasEnvelope.rotation.set(Math.PI * 0.42, 0, 0.15);
bagasEnvelope.position.set(0.02, -0.03, 0.09);
bagas.rightPropSocket.add(bagasEnvelope);

const tableEnvelope = createBrownEnvelope();
tableEnvelope.position.set(0.28, 0.915, -1.60);
tableEnvelope.rotation.y = -0.18;
wBallroom.group.add(tableEnvelope);

const guardEnvelope = createBrownEnvelope();
guardEnvelope.position.set(0.18, 0.855, 0.12);
guardEnvelope.rotation.y = 0.22;
wGuard.desk.add(guardEnvelope);

// Utility interpolation helpers
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smooth = (t, a, b) => {
  const x = clamp((t - a) / Math.max(0.0001, b - a), 0, 1);
  return x * x * (3 - 2 * x);
};
const lerp = (a, b, k) => a + (b - a) * k;

function setCam(px, py, pz, lx, ly, lz, fov = 36) {
  camera.fov = fov;
  camera.updateProjectionMatrix();
  camera.position.set(px, py, pz);
  camera.lookAt(lx, ly, lz);
}

function setWorld(activeGroup) {
  for (const w of ALL_WORLDS) w.visible = (w === activeGroup);
}

const duskEnvMap = createDuskCarEnvMap(renderer);

function resetPropVisibility() {
  micProp.visible = false;
  claraFlute.visible = false;
  flashlightProp.visible = false;
  wrenchProp.visible = false;
  umbrellaProp.visible = false;
  bagasEnvelope.visible = false;
  tableEnvelope.visible = false;
  tableEnvelope.userData.setRip(0);
  wBallroom.laughBubbles.visible = false;
  for (const lt of wBallroom.laughingTrio) lt.char.group.visible = false;
  wMacro.lawyerCard.visible = false;
  wMacro.legalDeed.visible = false;
  wMacro.tremblingGlassGrp.visible = false;
  wijaya.group.visible = false;
  bagas.group.visible = false;
  clara.group.visible = false;
}

function setLightingMood(mood) {
  scene.environment = (mood === "garage_dusk") ? duskEnvMap : null;
  if (mood === "ballroom_warm") {
    scene.background.set("#281722");
    hemiLight.color.set("#fff0d6");
    hemiLight.groundColor.set("#4d2a3d");
    hemiLight.intensity = 0.92;
    keyLight.color.set("#ffe1a8");
    keyLight.intensity = 1.42;
    keyLight.position.set(2.5, 5.2, 3.8);
    rimLight.color.set("#f472b6");
    rimLight.intensity = 0.45;
    rimLight.position.set(-3.0, 3.5, -3.5);
    accentPoint.color.set("#ffcf70");
    accentPoint.intensity = 2.6;
    accentPoint.position.set(0, 4.4, -1.2);
  } else if (mood === "ballroom_freeze") {
    // Abrupt dramatic dimming on dead-silence cliffhanger!
    scene.background.set("#0a0c16");
    hemiLight.color.set("#7c96c4");
    hemiLight.groundColor.set("#121524");
    hemiLight.intensity = 0.34;
    keyLight.color.set("#dbeafe");
    keyLight.intensity = 1.15;
    keyLight.position.set(1.2, 4.5, 2.2);
    rimLight.color.set("#ef4444");
    rimLight.intensity = 0.65;
    rimLight.position.set(-2.4, 2.6, -2.5);
    accentPoint.color.set("#93c5fd");
    accentPoint.intensity = 1.4;
    accentPoint.position.set(0.2, 2.4, -1.0);
  } else if (mood === "garage_dusk") {
    scene.background.set("#282c4a");
    hemiLight.color.set("#c7dcff");
    hemiLight.groundColor.set("#4c394d");
    hemiLight.intensity = 1.15;
    keyLight.color.set("#ffc685");
    keyLight.intensity = 1.48;
    keyLight.position.set(4.0, 4.6, 4.2);
    rimLight.color.set("#93c5fd");
    rimLight.intensity = 0.85;
    rimLight.position.set(-4.0, 3.2, -2.5);
    accentPoint.color.set("#fde08d");
    accentPoint.intensity = 3.2;
    accentPoint.position.set(1.8, 2.5, 2.2);
  } else if (mood === "dashcam_night") {
    scene.background.set("#0b131c");
    hemiLight.color.set("#7dd3fc");
    hemiLight.groundColor.set("#162330");
    hemiLight.intensity = 0.78;
    keyLight.color.set("#bae6fd");
    keyLight.intensity = 1.18;
    keyLight.position.set(1.0, 2.4, -0.5);
    rimLight.color.set("#fde68a");
    rimLight.intensity = 0.42;
    rimLight.position.set(-1.5, 1.8, -2.0);
    accentPoint.color.set("#38bdf8");
    accentPoint.intensity = 1.2;
    accentPoint.position.set(0.2, 1.2, -0.3);
  } else if (mood === "guardroom_noir") {
    scene.background.set("#141016");
    hemiLight.color.set("#d6b99c");
    hemiLight.groundColor.set("#1e1620");
    hemiLight.intensity = 0.56;
    keyLight.color.set("#ffd17a");
    keyLight.intensity = 1.55;
    keyLight.position.set(-1.2, 2.8, 1.4);
    rimLight.color.set("#60a5fa");
    rimLight.intensity = 0.52;
    rimLight.position.set(2.2, 2.4, -2.2);
    accentPoint.color.set("#ffca58");
    accentPoint.intensity = 3.2;
    accentPoint.position.set(-0.45, 1.35, -0.35);
  } else if (mood === "macro_bokeh") {
    scene.background.set("#1b1328");
    hemiLight.color.set("#fff5e6");
    hemiLight.groundColor.set("#2f1f40");
    hemiLight.intensity = 1.05;
    keyLight.color.set("#fff1d0");
    keyLight.intensity = 1.35;
    keyLight.position.set(1.6, 2.8, 3.8);
    rimLight.color.set("#facc15");
    rimLight.intensity = 0.48;
    rimLight.position.set(-2.2, 1.8, -1.5);
    accentPoint.intensity = 0;
  }
}

// ============================================================
// FULL 161.99s CINEMATIC TIMELINE EVALUATION
// ============================================================
function updateScene(t) {
  resetPropVisibility();
  const speaker = getActiveSpeaker(t);
  let dashcamHud = false;

  // ------------------------------------------------------------
  // ACT 1: LUXURY BALLROOM HUMILIATION & PARADOX (0.00 - 34.80s)
  // ------------------------------------------------------------
  if (t < 34.80) {
    setWorld(wBallroom.group);
    setLightingMood("ballroom_warm");
    wBallroom.projector.userData.update(t);
    wBallroom.bokehGroup.visible = true;

    const isLaughBeat = t >= 25.80 && t < 29.65;
    wBallroom.laughBubbles.visible = isLaughBeat;

    // Animate background guests + foreground laughing trio!
    for (const g of wBallroom.guests) {
      if (isLaughBeat) {
        g.char.setExpression("laugh_mock");
      } else {
        g.char.setExpression("stoic_calm");
      }
      g.char.applyLife(t, { isSpeaking: false, seed: g.seed });
      g.char.head.rotation.y = Math.sin(t * 1.4 + g.seed) * 0.14;
    }
    for (const lt of wBallroom.laughingTrio) {
      lt.char.group.visible = isLaughBeat || t >= 6.65;
      if (isLaughBeat) {
        lt.char.setPose(lt.basePose, t + lt.seed * 0.2);
        lt.char.setExpression("laugh_mock");
      } else {
        lt.char.setPose("polite_clasp", t);
        lt.char.setExpression("stoic_calm");
      }
      lt.char.applyLife(t, { isSpeaking: false, seed: lt.seed });
    }

    // Place cast in Ballroom
    wijaya.group.visible = true;
    bagas.group.visible = true;
    clara.group.visible = true;

    // Pak Wijaya on raised stage (y = 0.56) pointing down furiously
    wijaya.group.position.set(-0.55, 0.56, -4.15);
    wijaya.group.rotation.set(0, 0.16, 0);
    wijaya.setPose(t < 13.5 ? "point_angry" : "freeze_stare_clara", t);
    wijaya.setExpression(t < 13.5 ? "arrogant_shout" : "smug_smirk");
    wijaya.applyLife(t, { isSpeaking: speaker === "Pak Wijaya", seed: 1.1 });
    micProp.visible = true;

    // Bu Clara standing smugly beside VIP table right
    clara.group.position.set(1.52, 0, -2.10);
    clara.group.rotation.set(0, -0.45, 0);
    clara.setPose("hold_glass_calm", t);
    clara.setExpression(isLaughBeat ? "laugh_mock" : "elegant_smirk");
    clara.applyLife(t, { isSpeaking: false, seed: 2.3 });
    claraFlute.visible = true;

    // Bagas on red carpet in front of VIP table
    bagas.group.position.set(0.20, 0, -0.82);
    bagas.group.rotation.set(0, Math.PI, 0); // facing stage/VIP table
    if (t < 16.5) {
      bagas.setPose("polite_clasp", t);
      bagas.setExpression("stoic_calm");
      bagasEnvelope.visible = false;
      tableEnvelope.visible = false;
    } else if (t < 19.35) {
      // Leaning forward placing thick red-taped brown envelope squarely onto VIP table!
      bagas.setPose("place_envelope", t);
      bagas.setExpression("stoic_calm");
      const placed = t >= 18.25;
      bagasEnvelope.visible = !placed;
      tableEnvelope.visible = placed;
      tableEnvelope.position.set(0.24, 0.915, -1.52);
      tableEnvelope.rotation.set(0, -0.18, 0);
    } else if (t < 22.1) {
      // Clearly visible DEEP RESPECTFUL BOW beside the brown envelope on the VIP table!
      const bowProg = smooth(t, 19.35, 20.65);
      bagas.group.position.set(0.20, 0, -0.78);
      bagas.group.rotation.set(0, Math.PI - 0.15, 0);
      bagas.setPose("respectful_bow", bowProg);
      bagas.setExpression("stoic_calm");
      tableEnvelope.visible = true;
      tableEnvelope.position.set(0.24, 0.915, -1.52);
      tableEnvelope.rotation.set(0, -0.18, 0);
    } else if (t < 25.8) {
      bagas.group.position.set(0.20, 0, -0.70);
      bagas.group.rotation.set(0, 0.12, 0);
      bagas.setPose("polite_clasp", t);
      bagas.setExpression("stoic_calm");
      tableEnvelope.visible = true;
    } else if (t < 29.65) {
      // Bagas walking calmly past the laughing crowd toward the exit
      const wp = smooth(t, 25.8, 29.65);
      bagas.group.position.set(0.65, 0, lerp(-0.35, 1.45, wp));
      bagas.group.rotation.set(0, 0.08, 0);
      bagas.setPose("walk", t);
      bagas.setExpression("stoic_calm");
      tableEnvelope.visible = true;
    } else {
      // BUKAN BAGAS! Iconic Video-2 close-up turn with subtle knowing half-smile!
      bagas.group.position.set(0.0, 0, 2.0);
      bagas.group.rotation.set(0, 0.08, 0);
      bagas.setPose("polite_clasp", t);
      bagas.setExpression("subtle_smile");
      tableEnvelope.visible = true;
    }
    bagas.applyLife(t, { isSpeaking: speaker === "Bagas", seed: 0.4 });

    // CAMERA CHOREOGRAPHY — ACT 1
    if (t < 3.40) {
      const p = smooth(t, 0, 3.40);
      setCam(lerp(0.25, -0.15, p), lerp(2.65, 2.35, p), lerp(2.4, 0.3, p), -0.1, 2.45, -5.8, 42);
    } else if (t < 6.65) {
      const shx = Math.sin(t * 28) * 0.015;
      const shy = Math.cos(t * 34) * 0.012;
      setCam(-0.48 + shx, 2.02 + shy, -2.55, -0.55, 2.08, -4.15, 34);
    } else if (t < 13.50) {
      const p = smooth(t, 6.65, 13.50);
      setCam(lerp(-3.2, 3.4, p), lerp(2.15, 1.95, p), lerp(5.4, 4.6, p), 0.0, 1.25, -1.2, 48);
    } else if (t < 16.70) {
      bagas.group.rotation.set(0, 0.14, 0);
      const p = smooth(t, 13.50, 16.70);
      setCam(0.25, 1.54, lerp(0.55, 0.25, p), 0.20, 1.52, -0.82, 33);
    } else if (t < 19.35) {
      // FIXED Beat 1D-a: Framing BOTH Bagas's body/hand placing the brown envelope AND the VIP table!
      const p = smooth(t, 16.70, 19.35);
      setCam(lerp(1.62, 1.48, p), lerp(1.56, 1.48, p), lerp(-0.08, -0.24, p), 0.22, 1.15, -1.22, 38);
    } else if (t < 22.10) {
      // FIXED Beat 1D-b: Crystal-clear side-3/4 shot showing BOTH envelope on table AND Bagas bowing deeply!
      const p = smooth(t, 19.35, 22.10);
      setCam(lerp(1.92, 1.76, p), lerp(1.42, 1.34, p), lerp(0.32, 0.18, p), 0.20, 1.06, -1.04, 40);
    } else if (t < 25.80) {
      const p = smooth(t, 22.10, 25.80);
      setCam(0.18, 1.54, lerp(0.65, 0.42, p), 0.20, 1.50, -0.70, 32);
    } else if (t < 29.65) {
      // FIXED Beat 1F: All 3 laughing guests + uncropped HA HA HA! & MALING RECEH! bubbles with clean breathing margin!
      const p = smooth(t, 25.80, 29.65);
      setCam(lerp(2.38, 2.48, p), 1.54, lerp(5.15, 4.88, p), 2.48, 1.48, 1.98, 42);
    } else {
      const p = smooth(t, 29.65, 34.40);
      setCam(0.02, 1.56, lerp(3.15, 2.74, p), 0.0, 1.54, 2.0, 30);
    }
  }

  // ------------------------------------------------------------
  // ACT 2: FLASHBACK 4 YEARS — RAINY DUSK GARAGE & STYLIZED 3D LUXURY SEDAN (34.80 - 55.10s)
  // ------------------------------------------------------------
  else if (t < 55.10) {
    setWorld(wGarage.group);
    setLightingMood("garage_dusk");
    wGarage.updateRain(t);

    bagas.group.visible = true;

    if (t < 45.45) {
      // Heroic front-3/4 showcase showing FULL Stylized Material 3D Sedan nose, chrome vertical grille, LED DRLs & Bagas!
      bagas.group.position.set(1.42, 0, 0.55);
      bagas.group.rotation.set(0, -0.28, 0);
      bagas.setPose("polite_clasp", t);
      bagas.setExpression("stoic_calm");
      bagas.applyLife(t, { isSpeaking: false, seed: 0.9 });

      const p = smooth(t, 34.80, 45.45);
      setCam(lerp(3.85, 3.15, p), lerp(1.46, 1.32, p), lerp(5.35, 4.35, p), 0.10, 0.86, 0.72, 44);
    } else if (t < 51.25) {
      // Bagas crouching next to sculpted 10-spoke alloy wheel & vivid RED Brembo brake caliper!
      bagas.group.position.set(1.36, 0, 1.42);
      bagas.group.rotation.set(0, -0.82, 0);
      bagas.setPose("crouch_brake", t);
      bagas.setExpression("cold_focused");
      bagas.applyLife(t, { isSpeaking: false, seed: 1.5 });
      flashlightProp.visible = true;
      wrenchProp.visible = true;

      const p = smooth(t, 45.45, 51.25);
      setCam(lerp(2.65, 2.28, p), lerp(0.92, 0.78, p), lerp(3.25, 2.82, p), 0.88, 0.58, 1.24, 38);
    } else {
      // Bagas holding black umbrella upright overhead while Pak Wijaya walks past coldly!
      bagas.group.position.set(1.68, 0, 0.15);
      bagas.group.rotation.set(0, -0.35, 0);
      bagas.setPose("hold_umbrella", t);
      bagas.setExpression("stoic_calm");
      bagas.applyLife(t, { isSpeaking: false, seed: 2.1 });
      umbrellaProp.visible = true;
      umbrellaProp.position.set(0, -0.04, 0.04);
      umbrellaProp.rotation.set(1.82, 0, 0.12);

      wijaya.group.visible = true;
      const wp = smooth(t, 51.25, 55.0);
      wijaya.group.position.set(lerp(1.15, 0.92, wp), 0, lerp(1.85, 0.72, wp));
      wijaya.group.rotation.set(0, -0.55, 0);
      wijaya.setPose("walk", t);
      wijaya.setExpression("smug_smirk");
      wijaya.applyLife(t, { isSpeaking: false, seed: 3.3 });

      setCam(3.75, 1.65, 3.65, 1.25, 1.22, 0.65, 42);
    }
  }

  // ------------------------------------------------------------
  // ACT 3: INSTALLING HIDDEN SPY DASHCAM -> DASHCAM REC POV & CONSOLE (55.10 - 76.60s)
  // ------------------------------------------------------------
  else if (t < 76.60) {
    if (t < 72.60) {
      setWorld(wCar.group);
      setLightingMood("dashcam_night");

      if (t < 60.15) {
        // FIXED Beat 3A: Pak Wijaya visible smirking inside lit car cabin while physically mounting spy dashcam on rearview mirror!
        dashcamHud = false;
        accentPoint.color.set("#fde68a");
        accentPoint.intensity = 2.6;
        accentPoint.position.set(0.05, 1.42, -0.25);

        const instP = smooth(t, 55.25, 59.75);
        wCar.updateInstallCamera(instP);

        // Pak Wijaya positioned cleanly beside mirror so BOTH his full smirking face AND mounting hand fit inside 9:16!
        wijaya.group.visible = true;
        wijaya.group.position.set(-0.30, -0.34, -0.58);
        wijaya.group.rotation.set(0, 0.36, 0);
        wijaya.setPose("polite_clasp", t);
        wijaya.setExpression("smug_smirk", { gazeX: 0.35, gazeY: -0.15 });
        wijaya.applyLife(t, { isSpeaking: false, seed: 5.2 });

        const cp = smooth(t, 55.10, 60.10);
        setCam(lerp(0.18, 0.08, cp), lerp(1.14, 1.20, cp), lerp(0.86, 0.56, cp), -0.14, 1.24, -0.76, 44);
      } else if (t < 64.40) {
        // Beat 3B: "Dan rekaman itu menangkap hal yang sama... berulang kali." -> INSTANT DASHCAM REC POV!
        dashcamHud = true;
        wCar.camLed.visible = Math.floor(t * 2.5) % 2 === 0;
        wCar.updateConsoleAction(0.0);
        const p = smooth(t, 60.15, 64.40);
        setCam(lerp(-0.14, 0.04, p), lerp(1.34, 1.24, p), lerp(-0.80, -0.66, p), 0.04, 0.60, -0.18, 48);
      } else {
        // Beat 3C: "Lima ribu... sepuluh ribu..." -> Tight macro on console & ziplock pouch!
        dashcamHud = true;
        wCar.camLed.visible = Math.floor(t * 2.5) % 2 === 0;
        const actP = smooth(t, 64.60, 71.80);
        wCar.updateConsoleAction(actP);
        setCam(0.04, 1.24, -0.58, 0.02, 0.60, -0.18, 38);
      }
    } else {
      setWorld(wBallroom.group);
      setLightingMood("ballroom_freeze");
      wijaya.group.visible = true;
      wijaya.group.position.set(0, 0, -1.5);
      wijaya.group.rotation.set(0, 0.05, 0);
      wijaya.setPose("read_deed_shock", t);
      wijaya.setExpression("cold_glare");
      wijaya.applyLife(t, { isSpeaking: false, seed: 4.1 });
      const p = smooth(t, 72.60, 76.50);
      setCam(0.06, 1.56, lerp(-0.42, -0.66, p), 0.0, 1.52, -1.5, 31);
    }
  }

  // ------------------------------------------------------------
  // ACT 4: TWIST 1 — GUARDROOM NOIR & EVIDENCE MACRO INSERTS (76.60 - 112.00s)
  // ------------------------------------------------------------
  else if (t < 112.00) {
    if (t < 101.40) {
      setWorld(wGuard.group);
      setLightingMood("guardroom_noir");

      bagas.group.visible = true;
      bagas.group.position.set(0, 0, 0.25);
      bagas.group.rotation.set(0, Math.PI, 0);
      bagas.setPose("sit_desk", t);
      bagas.setExpression("cold_focused");
      bagas.applyLife(t, { isSpeaking: false, seed: 0.7 });

      const drOpen = smooth(t, 78.2, 81.8);
      wGuard.drawer.position.z = lerp(0.16, 0.62, drOpen);

      if (t < 82.45) {
        const p = smooth(t, 76.60, 82.45);
        setCam(lerp(1.48, 0.95, p), lerp(1.88, 1.56, p), lerp(1.55, 0.95, p), -0.05, 0.98, -0.35, 38);
      } else if (t < 95.60) {
        bagas.group.visible = false;
        const p = smooth(t, 82.45, 95.60);
        setCam(lerp(-0.20, 0.20, p), lerp(1.62, 1.46, p), lerp(0.46, 0.54, p), lerp(-0.12, 0.12, p), 0.70, 0.14, 36);
      } else if (t < 98.70) {
        // Pulled back cleanly so 100% of Workshop Receipt + Red Stamp + Loose Bolt fit above subtitle!
        bagas.group.visible = false;
        const p = smooth(t, 95.60, 98.70);
        setCam(-0.22, lerp(2.05, 1.88, p), -0.02, -0.22, 0.86, -0.43, 35);
      } else {
        // Pulled back cleanly so 100% of Heart Med Bottle + Entire Gold Portrait of Alm. Ibu Ratna are centered!
        bagas.group.visible = false;
        const p = smooth(t, 98.70, 101.40);
        setCam(0.44, lerp(1.24, 1.18, p), lerp(0.68, 0.52, p), 0.44, 0.98, -0.58, 35);
      }
    } else if (t < 106.10) {
      // "BUKAN PENCURI" — Entire Black & Gold Investigator Card cleanly framed ABOVE subtitle!
      setWorld(wMacro.group);
      setLightingMood("macro_bokeh");
      wMacro.lawyerCard.visible = true;
      const p = smooth(t, 101.40, 106.10);
      wMacro.lawyerCard.position.set(0, lerp(0.10, 0.14, p), 0);
      wMacro.lawyerCard.rotation.set(0.03, Math.sin(p * Math.PI) * 0.12 - 0.04, 0);
      setCam(0, 0.04, lerp(1.76, 1.56, p), 0, 0.04, 0, 34);
    } else {
      // Iconic Video-2 Intense Eyes Dolly-In on Bagas!
      setWorld(wGuard.group);
      setLightingMood("guardroom_noir");
      bagas.group.visible = true;
      bagas.group.position.set(0, 0, 0.0);
      bagas.group.rotation.set(0, 0, 0);
      bagas.setPose("polite_clasp", t);
      bagas.setExpression("cold_focused");
      bagas.applyLife(t, { isSpeaking: false, seed: 2.2 });
      const p = smooth(t, 106.10, 111.90);
      setCam(0.0, 1.57, lerp(0.95, 0.58, p), 0.0, 1.56, 0.0, 29);
    }
  }

  // ------------------------------------------------------------
  // ACT 5: TWIST 2 — ENVELOPE RIP, HOUSE DEED & CHILLING CLIFFHANGER (112.00 - 161.99s)
  // ------------------------------------------------------------
  else {
    if (t >= 121.85 && t < 129.95) {
      // Official Legal Deed elevated cleanly above subtitle so "DISAHKAN HARI INI" is 100% readable!
      setWorld(wMacro.group);
      setLightingMood("macro_bokeh");
      wMacro.legalDeed.visible = true;
      const p = smooth(t, 121.85, 129.95);
      wMacro.legalDeed.position.set(0, lerp(0.24, 0.15, p), 0);
      wMacro.legalDeed.rotation.set(0, Math.sin(p * Math.PI) * 0.06, 0);
      setCam(0, 0.02, lerp(1.94, 1.78, p), 0, 0.02, 0, 36);
    } else if (t >= 129.95 && t < 133.85) {
      setWorld(wMacro.group);
      setLightingMood("macro_bokeh");
      wMacro.tremblingGlassGrp.visible = true;
      const shx = Math.sin(t * 48) * 0.022;
      const shy = Math.cos(t * 54) * 0.014;
      wMacro.tremblingGlassGrp.position.set(shx, 0.08 + shy, 0);
      wMacro.tremblingGlassGrp.rotation.z = Math.sin(t * 42) * 0.09;
      if (wMacro.flute.userData.liquid) {
        wMacro.flute.userData.liquid.rotation.z = Math.cos(t * 50) * 0.16;
      }
      setCam(0.05, 0.08, 1.38, 0.02, 0.06, 0, 34);
    } else {
      setWorld(wBallroom.group);
      const isFreeze = t >= 143.25;
      setLightingMood(isFreeze ? "ballroom_freeze" : "ballroom_warm");
      wBallroom.projector.userData.update(t);
      wBallroom.bokehGroup.visible = !isFreeze;

      for (const g of wBallroom.guests) {
        if (!isFreeze) {
          g.char.applyLife(t, { isSpeaking: false, seed: g.seed });
          g.char.head.rotation.y = Math.sin(t * 1.4 + g.seed) * 0.12;
        }
      }

      wijaya.group.visible = true;
      clara.group.visible = true;

      // Stand close enough for dramatic 9:16 two-shot standoff!
      wijaya.group.position.set(-0.34, 0, -2.35);
      wijaya.group.rotation.set(0, 0.08, 0);
      clara.group.position.set(0.36, 0, -2.35);
      clara.group.rotation.set(0, -0.10, 0);
      claraFlute.visible = true;

      if (t < 118.0) {
        bagas.group.visible = true;
        const bp = smooth(t, 112.0, 117.5);
        bagas.group.position.set(0, 0, lerp(9.2, 12.2, bp));
        bagas.group.rotation.set(0, 0, 0);
        bagas.setPose("walk", t);
        bagas.setExpression("subtle_smile");
      }

      if (t < 116.80) {
        wijaya.setPose("rip_envelope", t);
        wijaya.setExpression("smug_smirk");
        clara.setPose("hold_glass_calm", t);
        clara.setExpression("elegant_smirk");
        tableEnvelope.visible = true;
        tableEnvelope.position.set(-0.32, 1.08, -1.98);
        tableEnvelope.rotation.set(1.22, 0.10, 0);
        tableEnvelope.userData.setRip(0);
        const p = smooth(t, 112.0, 116.8);
        setCam(0.02, 1.52, lerp(-0.15, -0.35, p), 0.02, 1.44, -2.35, 36);
      } else if (t < 121.85) {
        const ripP = smooth(t, 116.8, 119.4);
        const shocked = t >= 119.75;
        wijaya.setPose(shocked ? "read_deed_shock" : "rip_envelope", t);
        wijaya.setExpression(shocked ? "shock_freeze" : "smug_smirk");
        clara.setPose("hold_glass_calm", t);
        clara.setExpression(shocked ? "uneasy_glance" : "elegant_smirk");
        tableEnvelope.visible = true;
        tableEnvelope.position.set(-0.34, 1.06, -1.98);
        tableEnvelope.rotation.set(1.25, 0.08, 0);
        tableEnvelope.userData.setRip(ripP);

        const sh = shocked && t < 120.4 ? Math.sin(t * 50) * 0.015 : 0;
        setCam(-0.34 + sh, 1.54, lerp(-0.68, -1.04, smooth(t, 116.8, 121.8)), -0.34, 1.46, -2.35, 32);
      } else if (t < 143.25) {
        wijaya.setPose("read_deed_shock", t);
        wijaya.setExpression("shock_freeze");
        clara.setPose("hold_glass_tremble", t);
        clara.setExpression("pale_panic");
        const shx = speaker === "Bu Clara" ? Math.sin(t * 24) * 0.010 : 0;
        const shy = speaker === "Bu Clara" ? Math.cos(t * 29) * 0.008 : 0;
        const p = smooth(t, 133.85, 143.25);
        setCam(0.36 + shx, 1.50 + shy, lerp(-1.08, -1.36, p), 0.35, 1.46, -2.35, 31);
      } else if (t < 146.15) {
        // "Aula pesta mendadak hening." — Abrupt icy spotlight two-shot showing BOTH clearly!
        wijaya.setPose("freeze_stare_clara", t);
        wijaya.setExpression("shock_freeze");
        clara.setPose("hold_glass_tremble", t);
        clara.setExpression("pale_panic");
        setCam(0.02, 1.54, 0.45, 0.02, 1.46, -2.35, 36);
      } else if (t < 152.95) {
        wijaya.setPose("freeze_stare_clara", t);
        const turnP = smooth(t, 146.2, 149.2);
        wijaya.head.rotation.y = lerp(0.05, 0.56, turnP);
        wijaya.setExpression(t > 149.0 ? "cold_glare" : "shock_freeze", { gazeX: 0.55 });
        clara.setPose("hold_glass_tremble", t);
        clara.setExpression("pale_panic");
        const dp = smooth(t, 146.15, 152.95);
        setCam(lerp(-0.24, -0.14, dp), 1.56, lerp(-0.98, -1.34, dp), -0.34, 1.54, -2.35, 29);
      } else if (t < 156.45) {
        // "Dan kunci brankas itu... cuma dipegang dua orang." — FIXED dramatic two-shot framing BOTH faces cleanly!
        wijaya.setPose("freeze_stare_clara", t);
        wijaya.head.rotation.y = 0.52;
        wijaya.setExpression("cold_glare", { gazeX: 0.58 });
        clara.setPose("hold_glass_tremble", t);
        clara.head.rotation.y = -0.45;
        clara.setExpression("pale_panic", { gazeX: -0.52 });
        const dp = smooth(t, 152.95, 156.45);
        setCam(0.01, 1.52, lerp(0.22, -0.12, dp), 0.01, 1.48, -2.35, 35);
      } else {
        wijaya.setPose("freeze_stare_clara", t);
        wijaya.setExpression("cold_glare");
        clara.setPose("hold_glass_tremble", t);
        clara.head.rotation.y = -0.18;
        clara.setExpression("pale_panic");
        const dp = smooth(t, 156.45, 159.15);
        setCam(0.36, 1.50, lerp(-1.26, -1.50, dp), 0.36, 1.48, -2.35, 28);
      }

      wijaya.applyLife(t, { isSpeaking: speaker === "Pak Wijaya", seed: 1.1 });
      clara.applyLife(t, { isSpeaking: speaker === "Bu Clara", seed: 2.3 });
    }
  }

  // Render 3D scene -> Composite onto 9:16 Display Canvas + Video-2 Overlays/Subtitles!
  renderer.render(scene, camera);
  dctx.clearRect(0, 0, renderW, renderH);
  dctx.drawImage(webglCanvas, 0, 0, renderW, renderH);
  drawDramaOverlay(dctx, renderW, renderH, t, { dashcamHud });
}

// ============================================================
// PLAYBACK, SCRUBBER, SCENE CHIPS & GPU VIDEO+AUDIO EXPORT
// ============================================================
let currentTime = parseFloat(params.get("t") || "0");
let isPlaying = false;
let isExporting = false;
let lastWall = performance.now();

function syncHud(t) {
  scrubber.value = t.toFixed(2);
  timeLabel.textContent = `${t.toFixed(2)}s / ${DURATION.toFixed(2)}s`;
  const chips = sceneBar.querySelectorAll(".chip");
  let activeChip = null;
  for (const ch of chips) {
    const ct = parseFloat(ch.dataset.t);
    if (t >= ct - 0.5) activeChip = ch;
  }
  chips.forEach((ch) => ch.classList.toggle("active", ch === activeChip));
}

window.seekAndRender = (t) => {
  currentTime = clamp(t, 0, DURATION);
  updateScene(currentTime);
  syncHud(currentTime);
};

window.resizeRender = (w, h) => {
  renderW = w;
  renderH = h;
  displayCanvas.width = w;
  displayCanvas.height = h;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
};

window.renderCoverPose = () => {
  resetPropVisibility();
  setWorld(wBallroom.group);
  setLightingMood("ballroom_warm");
  wBallroom.projector.userData.update(2.2);
  wBallroom.bokehGroup.visible = true;

  // Dramatic 3-character thriller poster staging: ALL 3 faces 100% inside 9:16 frame!
  bagas.group.visible = true;
  bagas.group.position.set(0.0, 0, 0.38);
  bagas.group.rotation.set(0, 0.03, 0);
  bagas.setPose("polite_clasp", 0);
  bagas.setExpression("cold_focused");
  bagas.applyLife(0.5, { isSpeaking: false, seed: 1 });

  // Red-taped brown envelope held prominently right below Bagas's chest!
  tableEnvelope.visible = true;
  tableEnvelope.position.set(0.0, 1.04, 0.65);
  tableEnvelope.rotation.set(1.40, 0.04, -0.05);
  tableEnvelope.scale.setScalar(1.12);
  tableEnvelope.userData.setRip(0);

  wijaya.group.visible = true;
  wijaya.group.position.set(-0.46, 0.14, -0.45);
  wijaya.group.rotation.set(0, 0.22, 0);
  wijaya.setPose("point_angry", 0.15);
  wijaya.setExpression("arrogant_shout", { mouthOpen: 0.55 });
  micProp.visible = true;

  clara.group.visible = true;
  clara.group.position.set(0.46, 0.14, -0.42);
  clara.group.rotation.set(0, -0.24, 0);
  clara.setPose("hold_glass_tremble", 0.1);
  clara.setExpression("pale_panic");
  claraFlute.visible = true;

  // Frame all 3 characters cleanly inside 9:16 width with spacious top for viral cover headline!
  setCam(0.0, 1.66, 3.45, 0.0, 1.56, -0.08, 36);
  renderer.render(scene, camera);
  dctx.clearRect(0, 0, renderW, renderH);
  dctx.drawImage(webglCanvas, 0, 0, renderW, renderH);
  // Reset scale in case user later plays
  tableEnvelope.scale.setScalar(1.0);
};

btnPlay.addEventListener("click", async () => {
  if (isExporting) return;
  if (!isPlaying) {
    if (currentTime >= DURATION - 0.1) currentTime = 0;
    try {
      masterAudio.currentTime = currentTime;
      await masterAudio.play();
    } catch (e) {
      console.warn("Audio autoplay fallback:", e);
    }
    isPlaying = true;
    btnPlay.textContent = "Pause";
    lastWall = performance.now();
  } else {
    isPlaying = false;
    masterAudio.pause();
    btnPlay.textContent = "Play";
  }
});

scrubber.addEventListener("input", () => {
  if (isExporting) return;
  currentTime = parseFloat(scrubber.value);
  if (Number.isFinite(masterAudio.duration)) {
    masterAudio.currentTime = Math.min(currentTime, masterAudio.duration);
  }
  updateScene(currentTime);
  syncHud(currentTime);
});

sceneBar.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    if (isExporting) return;
    const t = parseFloat(chip.dataset.t);
    currentTime = t;
    if (Number.isFinite(masterAudio.duration)) {
      masterAudio.currentTime = Math.min(t, masterAudio.duration);
    }
    updateScene(currentTime);
    syncHud(currentTime);
  });
});

// GPU Browser Video + Audio Export (WebM/MP4 via MediaRecorder)
let audioCtx = null;
let audioSource = null;
let audioDest = null;

btnExport.addEventListener("click", async () => {
  if (isExporting) return;
  const [ew, eh] = exportRes.value.split("x").map(Number);
  const fps = parseInt(exportFps.value, 10) || 30;

  isExporting = true;
  isPlaying = false;
  masterAudio.pause();
  btnExport.classList.add("recording");
  btnExport.textContent = "Merekam 0%...";

  const prevW = renderW, prevH = renderH;
  renderW = ew; renderH = eh;
  displayCanvas.width = ew; displayCanvas.height = eh;
  renderer.setSize(ew, eh, false);
  camera.aspect = ew / eh;
  camera.updateProjectionMatrix();

  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      audioSource = audioCtx.createMediaElementSource(masterAudio);
      audioDest = audioCtx.createMediaStreamDestination();
      audioSource.connect(audioDest);
      audioSource.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") await audioCtx.resume();

    const videoStream = displayCanvas.captureStream(fps);
    const combined = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...audioDest.stream.getAudioTracks(),
    ]);

    const mimeCandidates = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
    const recorder = new MediaRecorder(combined, {
      mimeType: mimeType || undefined,
      videoBitsPerSecond: ew >= 1080 ? 12_000_000 : 7_500_000,
    });

    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

    const donePromise = new Promise((resolve) => {
      recorder.onstop = () => {
        const ext = mimeType.includes("mp4") ? "mp4" : "webm";
        const blob = new Blob(chunks, { type: mimeType || "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `ep05_sopir_maling_receh_part1_${ew}x${eh}_${fps}fps.${ext}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        resolve(ext);
      };
    });

    currentTime = 0;
    masterAudio.currentTime = 0;
    updateScene(0);
    recorder.start(250);
    await masterAudio.play();

    showToast(`Merekam EP05 Part 1 (${ew}×${eh} @ ${fps}fps)... Jangan minimize tab!`);

    const exportLoop = () => {
      if (!isExporting) return;
      currentTime = Math.min(DURATION, masterAudio.currentTime);
      updateScene(currentTime);
      syncHud(currentTime);
      const pct = Math.min(100, Math.round((currentTime / DURATION) * 100));
      btnExport.textContent = `Merekam ${pct}%...`;
      if (currentTime >= DURATION - 0.04 || masterAudio.ended) {
        updateScene(DURATION - 0.01);
        setTimeout(() => {
          recorder.stop();
          masterAudio.pause();
        }, 200);
        return;
      }
      requestAnimationFrame(exportLoop);
    };
    requestAnimationFrame(exportLoop);

    const ext = await donePromise;
    showToast(`Selesai! Video + Audio EP05 Part 1 (.${ext}) berhasil diunduh.`, 5000);
  } catch (err) {
    console.error("Export error:", err);
    showToast("Gagal export: " + err.message, 5000);
  } finally {
    isExporting = false;
    btnExport.classList.remove("recording");
    btnExport.textContent = "Export Video + Audio";
    renderW = prevW; renderH = prevH;
    displayCanvas.width = prevW; displayCanvas.height = prevH;
    renderer.setSize(prevW, prevH, false);
    camera.aspect = prevW / prevH;
    camera.updateProjectionMatrix();
    updateScene(currentTime);
  }
});

// Main animation loop (skipped in deterministic ?render=1 snapshot mode)
function animate(now) {
  requestAnimationFrame(animate);
  if (isExporting) return;
  const dt = Math.min(0.1, (now - lastWall) / 1000);
  lastWall = now;
  if (isPlaying) {
    if (!masterAudio.paused && Number.isFinite(masterAudio.currentTime)) {
      currentTime = masterAudio.currentTime;
    } else {
      currentTime += dt;
    }
    if (currentTime >= DURATION) {
      currentTime = DURATION;
      isPlaying = false;
      masterAudio.pause();
      btnPlay.textContent = "Play";
    }
    updateScene(currentTime);
    syncHud(currentTime);
  }
}

// Wait for Poppins webfont before initial render so subtitles & Impact Stamps never fall back!
document.fonts.ready.then(() => {
  updateScene(currentTime);
  syncHud(currentTime);
  window.__EP05_READY__ = true;
  if (!isRenderMode) {
    lastWall = performance.now();
    requestAnimationFrame(animate);
  }
});

/**
 * scene.js — Director Timeline & 9:16 Cel-Shaded Drama Player (EP05 Part 2)
 * "Pengkhianatan di Layar Proyektor" (169.14s, Seri 5 Part — Vibe Video 2 Non-Blocky Cel-Shaded)
 * - 4 full 360° enclosed worlds + 3 razor-sharp macro evidence inserts
 * - New antagonist character: Rendra (3D thin glasses, charcoal suit, emerald tie)
 * - Emotional expressions: fake_cry, tears_regret, disgust_glare, rain_sorrow
 * - Animated CCTV vault screen, live pulsing Dashcam audio waveform, dawn pill-swap,
 *   hospital medical-record tablet, and hinged opening antique gold locket in pouring rain!
 * - GPU Browser Video + Audio Export (MediaRecorder WebM/MP4)
 */
import * as THREE from "three";
import { CharacterCelDrama3D } from "/threejs/CharacterCelDrama3D.js";
import {
  createLegalDeedHandProp,
  createMedicalRecordTablet,
  createGoldLocketInsert,
  createFlashlight,
  createWrench,
  createClapImpactBurst,
} from "./props_ep05_p2.js";
import {
  buildBallroomP2World,
  buildGarageDawnWorld,
  buildRainyGateWorld,
  buildMacroP2World,
} from "./worlds_ep05_p2.js";
import { createDuskCarEnvMap } from "./sedan_ep05.js";
import { DURATION, drawDramaOverlay, getActiveSpeaker, isDashcamPlaybackCue } from "./subtitles.js";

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
// BUILD ALL 4 WORLDS & 4 HERO CAST MEMBERS (CEL-SHADED 3D!)
// ============================================================
const wBallroom = buildBallroomP2World();
const wGarage = buildGarageDawnWorld();
const wGate = buildRainyGateWorld();
const wMacro = buildMacroP2World();

const ALL_WORLDS = [wBallroom.group, wGarage.group, wGate.group, wMacro.group];
for (const w of ALL_WORLDS) {
  w.visible = false;
  scene.add(w);
}

const wijaya = new CharacterCelDrama3D("wijaya");
const clara = new CharacterCelDrama3D("clara");
const rendra = new CharacterCelDrama3D("rendra");
const bagas = new CharacterCelDrama3D("bagas");
scene.add(wijaya.group, clara.group, rendra.group, bagas.group);

// Attachable hero hand props
const deedHandProp = createLegalDeedHandProp();
deedHandProp.position.set(-0.04, -0.02, 0.06);
deedHandProp.rotation.set(0.28, -0.25, 0.08);
wijaya.leftPropSocket.add(deedHandProp);

const rendraTabletProp = createMedicalRecordTablet(false);
rendraTabletProp.position.set(0.02, -0.02, 0.08);
rendraTabletProp.rotation.set(-0.22, 0.14, 0.04);
rendra.rightPropSocket.add(rendraTabletProp);

const clapBurstProp = createClapImpactBurst();
clapBurstProp.position.set(0.0, 0.34, 0.42);
clapBurstProp.visible = false;
rendra.torso.add(clapBurstProp);

const flashlightProp = createFlashlight();
flashlightProp.position.set(0, -0.01, 0.05);
bagas.rightPropSocket.add(flashlightProp);

const wrenchProp = createWrench();
wrenchProp.position.set(0, -0.01, 0.05);
bagas.leftPropSocket.add(wrenchProp);

const handLocketProp = createGoldLocketInsert(false);
handLocketProp.position.set(0, -0.02, 0.06);
handLocketProp.rotation.set(-0.35, 0, 0);
bagas.rightPropSocket.add(handLocketProp);

// Utility helpers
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

function resetVisibility() {
  wijaya.group.visible = false;
  clara.group.visible = false;
  rendra.group.visible = false;
  bagas.group.visible = false;
  deedHandProp.visible = false;
  rendraTabletProp.visible = false;
  clapBurstProp.visible = false;
  flashlightProp.visible = false;
  wrenchProp.visible = false;
  handLocketProp.visible = false;
  wBallroom.uproarBubbles.visible = false;
  wBallroom.sorrowSpotPool.visible = false;
  wBallroom.fallenGlass.visible = false;
  for (const rt of wBallroom.reactionTrio) rt.char.group.visible = false;
  wMacro.pillSwap.visible = false;
  wMacro.medicalTablet.visible = false;
  wMacro.goldLocket.visible = false;
  wMacro.macroRain.visible = false;
}

function setLightingMood(mood) {
  scene.environment = (mood === "garage_dawn" || mood === "rainy_gate") ? duskEnvMap : null;

  if (mood === "ballroom_tense") {
    scene.background.set("#221520");
    hemiLight.color.set("#ffe8cc");
    hemiLight.groundColor.set("#3f2235");
    hemiLight.intensity = 0.88;
    keyLight.color.set("#ffdfa8");
    keyLight.intensity = 1.36;
    keyLight.position.set(2.5, 5.2, 3.8);
    rimLight.color.set("#60a5fa");
    rimLight.intensity = 0.45;
    rimLight.position.set(-3.0, 3.5, -3.5);
    accentPoint.color.set("#ffcf70");
    accentPoint.intensity = 2.2;
    accentPoint.position.set(0, 4.2, -1.2);
  } else if (mood === "ballroom_blackout") {
    scene.background.set("#070b14");
    hemiLight.color.set("#b8cce8");
    hemiLight.groundColor.set("#111728");
    hemiLight.intensity = 0.62;
    keyLight.color.set("#fff2de"); // natural warm skin key even in dim hall!
    keyLight.intensity = 1.18;
    keyLight.position.set(1.2, 4.2, 1.8);
    rimLight.color.set("#38bdf8"); // bold electric cyan thriller rim!
    rimLight.intensity = 0.92;
    rimLight.position.set(-2.6, 2.8, -4.5);
    accentPoint.color.set("#38bdf8");
    accentPoint.intensity = 2.0;
    accentPoint.position.set(0, 3.0, -5.2);
  } else if (mood === "ballroom_audio_red") {
    scene.background.set("#110810");
    hemiLight.color.set("#f5d4d8");
    hemiLight.groundColor.set("#180c16");
    hemiLight.intensity = 0.62;
    keyLight.color.set("#fff0e0");
    keyLight.intensity = 1.18;
    keyLight.position.set(1.0, 4.0, 1.6);
    rimLight.color.set("#ef4444");
    rimLight.intensity = 0.95;
    rimLight.position.set(-2.5, 3.0, -4.5);
    accentPoint.color.set("#ef4444");
    accentPoint.intensity = 2.4;
    accentPoint.position.set(0, 3.1, -5.0);
  } else if (mood === "ballroom_uproar") {
    scene.background.set("#201420");
    hemiLight.color.set("#e2e8f0");
    hemiLight.groundColor.set("#362030");
    hemiLight.intensity = 0.82;
    keyLight.color.set("#fff4dc");
    keyLight.intensity = 1.32;
    keyLight.position.set(2.2, 4.8, 3.6);
    rimLight.color.set("#f43f5e");
    rimLight.intensity = 0.58;
    rimLight.position.set(-2.8, 3.0, -3.2);
    accentPoint.color.set("#fef08a");
    accentPoint.intensity = 1.8;
    accentPoint.position.set(-2.2, 3.2, 2.6);
  } else if (mood === "ballroom_sorrow") {
    // Solitary mournful cool-warm spotlight on kneeling weeping Pak Wijaya!
    scene.background.set("#0a0d18");
    hemiLight.color.set("#8faad4");
    hemiLight.groundColor.set("#141826");
    hemiLight.intensity = 0.58;
    keyLight.color.set("#ffecd1");
    keyLight.intensity = 1.38;
    keyLight.position.set(1.0, 5.2, 2.5);
    rimLight.color.set("#60a5fa");
    rimLight.intensity = 0.72;
    rimLight.position.set(-2.6, 2.8, -3.2);
    accentPoint.color.set("#fde68a");
    accentPoint.intensity = 2.2;
    accentPoint.position.set(-0.4, 2.8, -2.6);
  } else if (mood === "garage_dawn") {
    scene.background.set("#1c243d");
    hemiLight.color.set("#c7dcff");
    hemiLight.groundColor.set("#36384d");
    hemiLight.intensity = 1.10;
    keyLight.color.set("#ffd099");
    keyLight.intensity = 1.42;
    keyLight.position.set(4.0, 4.5, 4.0);
    rimLight.color.set("#93c5fd");
    rimLight.intensity = 0.85;
    rimLight.position.set(-4.0, 3.0, -2.5);
    accentPoint.color.set("#fde08d");
    accentPoint.intensity = 2.8;
    accentPoint.position.set(1.8, 2.4, 2.2);
  } else if (mood === "rainy_gate") {
    scene.background.set("#081020");
    hemiLight.color.set("#8fb8e8");
    hemiLight.groundColor.set("#131d2e");
    hemiLight.intensity = 0.78;
    keyLight.color.set("#fde68a"); // warm gate lantern glow on one side of Bagas's face!
    keyLight.intensity = 1.38;
    keyLight.position.set(2.4, 3.8, 2.6);
    rimLight.color.set("#60a5fa"); // cold storm moonlight rim on the other cheek!
    rimLight.intensity = 0.95;
    rimLight.position.set(-3.2, 3.4, -2.2);
    accentPoint.color.set("#fbbf24");
    accentPoint.intensity = 2.4;
    accentPoint.position.set(1.8, 3.3, -1.6);
  } else if (mood === "macro_warm") {
    scene.background.set("#181224");
    hemiLight.color.set("#fff5e6");
    hemiLight.groundColor.set("#2e1e3e");
    hemiLight.intensity = 1.05;
    keyLight.color.set("#ffe4b5");
    keyLight.intensity = 1.45;
    keyLight.position.set(1.8, 3.2, 3.6);
    rimLight.color.set("#facc15");
    rimLight.intensity = 0.58;
    rimLight.position.set(-2.2, 1.8, -1.5);
    accentPoint.intensity = 0;
  } else if (mood === "macro_locket") {
    scene.background.set("#0b1222");
    hemiLight.color.set("#b6d4f8");
    hemiLight.groundColor.set("#181e30");
    hemiLight.intensity = 0.92;
    keyLight.color.set("#fff0c4");
    keyLight.intensity = 1.48;
    keyLight.position.set(1.2, 2.4, 3.8);
    rimLight.color.set("#60a5fa");
    rimLight.intensity = 0.75;
    rimLight.position.set(-2.4, 2.2, -1.2);
    accentPoint.color.set("#fde047");
    accentPoint.intensity = 1.4;
    accentPoint.position.set(0.2, 0.3, 1.1);
  }
}

// ============================================================
// FULL 169.14s CINEMATIC TIMELINE EVALUATION
// ============================================================
function updateScene(t) {
  resetVisibility();
  const speaker = getActiveSpeaker(t);
  const isDashSpk = isDashcamPlaybackCue(t);
  let flashAlpha = 0;

  // ------------------------------------------------------------
  // ACT 1: BU CLARA'S CROCODILE TEARS GASLIGHTING (0.00 - 27.30s)
  // ------------------------------------------------------------
  if (t < 27.30) {
    setWorld(wBallroom.group);
    const isOut = t >= 25.60;
    setLightingMood(isOut ? "ballroom_blackout" : "ballroom_tense");
    wBallroom.setLightsOut(isOut);
    wBallroom.projector.userData.updateScreen("off", t);

    for (const g of wBallroom.guests) {
      g.char.setPose("sit_guest", t);
      g.char.setExpression("uneasy_glance");
      g.phone.visible = false;
      g.char.applyLife(t, { isSpeaking: false, seed: g.seed });
      g.char.head.rotation.y = Math.sin(t * 1.6 + g.seed) * 0.16;
    }

    const showWhisperTrio = t >= 18.85 && t < 22.80;
    for (const rt of wBallroom.reactionTrio) {
      rt.char.group.visible = showWhisperTrio;
      rt.phone.visible = false;
      rt.char.setPose("polite_clasp", t);
      rt.char.setExpression("uneasy_glance");
      rt.char.applyLife(t, { isSpeaking: false, seed: rt.seed });
      rt.char.head.rotation.y = Math.sin(t * 3.2 + rt.seed) * 0.22;
    }

    wijaya.group.visible = true;
    clara.group.visible = true;
    deedHandProp.visible = true;

    wijaya.group.position.set(-0.36, 0.56, -4.10);
    wijaya.group.rotation.set(0, 0.28, 0);
    wijaya.setPose("freeze_stare_clara", t);
    wijaya.setExpression(t < 18.85 ? "cold_glare" : "uneasy_glance");
    wijaya.applyLife(t, { isSpeaking: false, seed: 1.1 });

    const hugP = smooth(t, 5.2, 7.6);
    clara.group.position.set(lerp(0.46, 0.12, hugP), 0.56, lerp(-4.05, -3.98, hugP));
    clara.group.rotation.set(0, lerp(-0.38, -0.58, hugP), 0);
    clara.setPose(t < 5.2 ? "hold_glass_tremble" : "plead_hug", t);
    clara.setExpression(t < 2.2 ? "pale_panic" : "fake_cry");
    clara.applyLife(t, { isSpeaking: speaker === "Bu Clara" && !isDashSpk, seed: 2.3 });

    if (t < 5.20) {
      const p = smooth(t, 0.0, 5.20);
      setCam(lerp(0.06, 0.34, p), 2.12, lerp(-2.25, -2.92, p), lerp(0.04, 0.44, p), 2.04, -4.05, lerp(36, 30, p));
    } else if (t < 12.60) {
      const p = smooth(t, 5.20, 12.60);
      setCam(lerp(0.28, -0.10, p), 2.10, lerp(-2.10, -2.35, p), -0.06, 1.98, -4.02, 37);
    } else if (t < 18.85) {
      const p = smooth(t, 12.60, 18.85);
      setCam(lerp(-0.18, -0.06, p), 2.07, lerp(-2.78, -2.98, p), 0.12, 2.04, -3.98, 30);
    } else if (t < 22.80) {
      const p = smooth(t, 18.85, 22.80);
      setCam(lerp(-2.28, -2.36, p), 1.54, lerp(4.75, 4.45, p), -2.32, 1.48, 1.90, 40);
    } else if (t < 25.60) {
      const p = smooth(t, 22.80, 25.60);
      setCam(-0.14, 2.15, lerp(-2.68, -2.95, p), -0.36, 2.14, -4.10, 30);
    } else {
      setCam(0.0, 2.70, 2.6, 0.0, 2.60, -6.5, 44);
    }
  }

  // ------------------------------------------------------------
  // ACT 2: GIANT PROJECTOR AUTO-PLAY — CCTV VAULT & RENDRA REVEAL (27.30 - 46.60s)
  // ------------------------------------------------------------
  else if (t < 46.60) {
    setWorld(wBallroom.group);
    setLightingMood("ballroom_blackout");
    wBallroom.setLightsOut(true);
    wBallroom.projector.userData.updateScreen("cctv_vault", t);

    for (const g of wBallroom.guests) {
      g.char.setPose("sit_guest", t);
      g.char.setExpression("shock_freeze");
      g.phone.visible = false;
      g.char.applyLife(t, { isSpeaking: false, seed: g.seed });
    }

    wijaya.group.visible = true;
    clara.group.visible = true;
    rendra.group.visible = true;
    deedHandProp.visible = true;

    wijaya.group.position.set(-0.68, 0.56, -4.15);
    wijaya.group.rotation.set(0, 0.48, 0);
    wijaya.setPose(t >= 39.20 ? "point_angry" : "read_deed_shock", t);
    wijaya.setExpression(t >= 39.20 ? "arrogant_shout" : "shock_freeze");
    wijaya.applyLife(t, { isSpeaking: speaker === "Pak Wijaya", seed: 1.1 });

    clara.group.position.set(0.55, 0.56, -4.10);
    clara.group.rotation.set(0, -0.32, 0);
    clara.setPose(t >= 42.90 ? "panic_point_screen" : "hold_glass_tremble", t);
    clara.setExpression("pale_panic");
    clara.applyLife(t, { isSpeaking: speaker === "Bu Clara" && !isDashSpk, seed: 2.3 });

    rendra.group.position.set(2.45, 0, -1.85);
    rendra.group.rotation.set(0, -0.35, 0);
    rendra.setPose("polite_clasp", t);
    rendra.setExpression("smug_smirk");
    rendra.applyLife(t, { isSpeaking: false, seed: 3.7 });

    if (t < 35.50) {
      // Portrait-safe zoom framing ENTIRE centered CCTV Vault feed + safe + Clara + Rendra + AKTA RUMAH!
      const p = smooth(t, 27.30, 35.50);
      setCam(0.0, lerp(3.12, 3.22, p), lerp(1.25, 0.35, p), 0.0, 3.20, -6.5, lerp(44, 41, p));
    } else if (t < 39.20) {
      const p = smooth(t, 35.50, 39.20);
      setCam(lerp(1.98, 2.10, p), 1.56, lerp(-0.18, -0.52, p), 2.45, 1.52, -1.85, 31);
    } else if (t < 42.90) {
      const sh = Math.sin(t * 28) * 0.014;
      setCam(-0.18 + sh, 2.12 + sh * 0.6, -2.75, -0.68, 2.10, -4.15, 32);
    } else {
      const sh = Math.cos(t * 26) * 0.014;
      setCam(0.20 + sh, 2.04, -2.55, 0.55, 2.00, -4.10, 34);
    }
  }

  // ------------------------------------------------------------
  // ACT 3: DASHCAM AUDIO PLAYBACK & BALLROOM SCANDAL UPROAR (46.60 - 77.30s)
  // ------------------------------------------------------------
  else if (t < 77.30) {
    setWorld(wBallroom.group);
    const isUproar = t >= 69.70;
    setLightingMood(isUproar ? "ballroom_uproar" : "ballroom_audio_red");
    wBallroom.setLightsOut(!isUproar);

    const screenMode = isUproar ? "exposed_alert" : "dashcam_audio";
    wBallroom.projector.userData.updateScreen(screenMode, t, isDashSpk ? speaker : null);

    if (isUproar) {
      const fPulse = Math.pow(Math.max(0, Math.sin(t * 14.0)), 18);
      flashAlpha = fPulse * 0.28;
    }

    for (const g of wBallroom.guests) {
      g.char.setPose(isUproar ? "sit_guest_phone" : "sit_guest", t);
      if (isUproar) {
        g.char.rightShoulder.rotation.set(-1.12, -0.06, 0.14);
        g.char.rightElbow.rotation.set(-0.78, 0, 0);
        if (g.phone.userData.updateFlash) g.phone.userData.updateFlash(t, g.seed);
      }
      g.char.setExpression(isUproar ? "disgust_glare" : "shock_freeze");
      g.phone.visible = isUproar;
      g.char.applyLife(t, { isSpeaking: false, seed: g.seed });
    }

    wBallroom.uproarBubbles.visible = isUproar;
    for (const rt of wBallroom.reactionTrio) {
      rt.char.group.visible = isUproar;
      rt.phone.visible = isUproar;
      rt.char.setPose("sit_guest_phone", t);
      rt.char.pelvis.position.set(0, 0.86, 0);
      rt.char.leftHip.rotation.set(0, 0, 0); rt.char.leftKnee.rotation.set(0, 0, 0);
      rt.char.rightHip.rotation.set(0, 0, 0); rt.char.rightKnee.rotation.set(0, 0, 0);
      // Exact -1.90 rad combined lift matches +1.90 rad phone counter-rotation -> 100% UPRIGHT recording smartphone cleanly in front of guest's own shoulder!
      rt.char.rightShoulder.rotation.set(-1.12, -0.22, 0.06);
      rt.char.rightElbow.rotation.set(-0.78, 0, 0);
      if (rt.phone.userData.updateFlash) rt.phone.userData.updateFlash(t, rt.seed);
      rt.char.setExpression("disgust_glare");
      rt.char.applyLife(t, { isSpeaking: false, seed: rt.seed });
    }

    wijaya.group.visible = true;
    clara.group.visible = true;
    deedHandProp.visible = true;

    wijaya.group.position.set(-0.62, 0.56, -4.15);
    wijaya.group.rotation.set(0, 0.14, 0);
    wijaya.setPose("read_deed_shock", t);
    wijaya.setExpression("shock_freeze");
    wijaya.applyLife(t, { isSpeaking: false, seed: 1.1 });

    clara.group.position.set(0.68, 0.56, -4.10);
    clara.group.rotation.set(0, -0.18, 0);
    clara.setPose("hold_glass_tremble", t);
    clara.setExpression("pale_panic");
    clara.applyLife(t, { isSpeaking: false, seed: 2.3 });

    if (t < 58.60) {
      // Portrait-safe framing of ENTIRE centered Dashcam Audio Header + Speaker Box + Waveform!
      const p = smooth(t, 46.60, 58.60);
      setCam(0.0, lerp(3.22, 3.16, p), lerp(0.55, 0.15, p), 0.0, 3.16, -6.5, 42);
    } else if (t < 63.75) {
      const p = smooth(t, 58.60, 63.75);
      setCam(-0.46, 2.13, lerp(-2.60, -2.98, p), -0.62, 2.12, -4.15, 30);
    } else if (t < 66.80) {
      setCam(0.0, 3.20, 0.25, 0.0, 3.18, -6.5, 42);
    } else if (t < 69.70) {
      const p = smooth(t, 66.80, 69.70);
      setCam(0.48, 2.04, lerp(-2.62, -2.94, p), 0.68, 2.03, -4.10, 30);
    } else {
      const p = smooth(t, 69.70, 77.30);
      setCam(lerp(-2.34, -2.26, p), 1.54, lerp(5.85, 5.55, p), -2.30, 1.50, 1.92, 44);
    }
  }

  // ------------------------------------------------------------
  // ACT 4A: REALIZATION HITS PAK WIJAYA LIKE LIGHTNING (77.30 - 84.60s)
  // ------------------------------------------------------------
  else if (t < 84.60) {
    setWorld(wBallroom.group);
    setLightingMood("ballroom_sorrow");
    wBallroom.setLightsOut(true);
    wBallroom.projector.userData.updateScreen("exposed_alert", t);

    wijaya.group.visible = true;
    deedHandProp.visible = true;
    wijaya.group.position.set(-0.20, 0.56, -4.05);
    wijaya.group.rotation.set(0, 0.06, 0);
    wijaya.setPose("read_deed_shock", t);
    wijaya.setExpression("tears_regret");
    wijaya.applyLife(t, { isSpeaking: false, seed: 1.1 });

    const p = smooth(t, 77.30, 84.60);
    setCam(-0.14, 2.14, lerp(-2.45, -2.92, p), -0.20, 2.12, -4.05, 30);
  }

  // ------------------------------------------------------------
  // ACT 4B: FLASHBACK MACRO #1 — DAWN PILL-SWAP BY BAGAS (84.60 - 91.65s)
  // ------------------------------------------------------------
  else if (t < 91.65) {
    setWorld(wMacro.group);
    setLightingMood("macro_warm");
    wMacro.pillSwap.visible = true;
    const p = smooth(t, 84.60, 91.65);
    wMacro.pillSwap.userData.animateSwap(p);
    wMacro.pillSwap.rotation.set(0.36, lerp(-0.08, 0.06, p), 0);
    // Pulled back cleanly so BOTH Fake Vitamin & Real Heart Med bottles + organizer + Bagas's hand + receipt fit 100%!
    setCam(0.0, 0.92, lerp(2.12, 1.94, p), 0.0, 0.14, 0.0, 40);
  }

  // ------------------------------------------------------------
  // ACT 4C: FLASHBACK WORLD 2 — BAGAS TIGHTENING BRAKES IN DAWN RAIN (91.65 - 103.30s)
  // ------------------------------------------------------------
  else if (t < 103.30) {
    setWorld(wGarage.group);
    setLightingMood("garage_dawn");
    wGarage.updateRain(t);

    bagas.group.visible = true;
    flashlightProp.visible = true;
    wrenchProp.visible = true;

    if (t < 97.30) {
      bagas.group.position.set(1.12, 0, 0.44);
      bagas.group.rotation.set(0, -1.28, 0);
      bagas.setPose("crouch_brake", t);
      bagas.setExpression("cold_focused");
      bagas.applyLife(t, { isSpeaking: false, seed: 0.4 });
      const p = smooth(t, 91.65, 97.30);
      setCam(lerp(2.75, 2.32, p), lerp(1.18, 0.96, p), lerp(2.55, 2.18, p), 0.55, 0.72, 0.20, 40);
    } else {
      bagas.group.position.set(1.15, 0, 0.60);
      bagas.group.rotation.set(0, 0.12, 0);
      bagas.setPose("polite_clasp", t);
      bagas.setExpression("rain_sorrow");
      bagas.applyLife(t, { isSpeaking: false, seed: 0.4 });
      const p = smooth(t, 97.30, 103.30);
      setCam(1.20, 1.54, lerp(2.02, 1.72, p), 1.15, 1.52, 0.60, 31);
    }
  }

  // ------------------------------------------------------------
  // ACT 4D: TEARJERKER CLIMAX — PAK WIJAYA COLLAPSES KNEELING & HIGH-ANGLE TOP-DOWN POV (103.30 - 118.00s)
  // ------------------------------------------------------------
  else if (t < 118.00) {
    setWorld(wBallroom.group);
    setLightingMood("ballroom_sorrow");
    wBallroom.setLightsOut(true);
    wBallroom.sorrowSpotPool.visible = true;
    wBallroom.fallenGlass.visible = true;
    wBallroom.projector.userData.updateScreen("off", t);

    for (const g of wBallroom.guests) {
      g.char.setPose("sit_guest", t);
      g.char.setExpression("uneasy_glance");
      g.phone.visible = false;
      g.char.applyLife(t, { isSpeaking: false, seed: g.seed });
    }

    wijaya.group.visible = true;
    deedHandProp.visible = true;
    wijaya.group.position.set(0.0, 0.56, -3.95);
    wijaya.group.rotation.set(0, 0.04, 0);
    wijaya.setPose("kneel_regret", t);
    wijaya.setExpression("tears_regret");
    wijaya.applyLife(t, { isSpeaking: speaker === "Pak Wijaya", seed: 1.1 });

    if (t < 112.10) {
      // Sweeping crane UP into high-angle establishing shot showing Pak Wijaya collapsing onto both knees!
      const p = smooth(t, 103.30, 112.10);
      setCam(lerp(0.55, 0.28, p), lerp(2.15, 4.30, p), lerp(-1.35, -1.40, p), 0.0, lerp(1.25, 0.86, p), -3.72, lerp(40, 48, p));
    } else {
      // USER-REQUESTED HIGH-ANGLE TOP-DOWN POV looking DOWN showing Pak Wijaya head-to-bottom + surrounding dark stage, footlights, carpet & VIP ballroom area!
      wijaya.torso.rotation.x = 0.14 + Math.sin(t * 7.2) * 0.025;
      wijaya.head.rotation.x = -0.32;
      const p = smooth(t, 112.10, 118.00);
      setCam(lerp(0.28, -0.18, p), lerp(4.30, 4.95, p), lerp(-1.40, -1.00, p), 0.0, 0.78, -3.62, 49);
    }
  }

  // ------------------------------------------------------------
  // ACT 5A: RENDRA SLOW CLAP & MEDICAL RECORD TWIST BOMB (118.00 - 146.05s)
  // ------------------------------------------------------------
  else if (t < 146.05) {
    if (t >= 132.40 && t < 138.60) {
      // MACRO INSERT #2: CRISP HOSPITAL MEDICAL RECORD TABLET (Clear of Top Stamp & Subtitle!)
      setWorld(wMacro.group);
      setLightingMood("macro_warm");
      wMacro.medicalTablet.visible = true;
      wMacro.medicalTablet.position.set(0, 0.14, 0);
      wMacro.medicalTablet.userData.update(t);
      const p = smooth(t, 132.40, 138.60);
      wMacro.medicalTablet.rotation.set(0, lerp(-0.06, 0.05, p), 0);
      setCam(0.0, 0.14, lerp(2.14, 1.98, p), 0.0, 0.10, 0.0, 36);
    } else {
      setWorld(wBallroom.group);
      setLightingMood("ballroom_blackout");
      wBallroom.setLightsOut(true);
      wBallroom.projector.userData.updateScreen("off", t);

      wijaya.group.visible = true;
      rendra.group.visible = true;
      deedHandProp.visible = true;

      wijaya.group.position.set(-0.36, 0.56, -3.95);
      wijaya.group.rotation.set(0, 0.34, 0);
      wijaya.setPose("kneel_regret", t);
      wijaya.setExpression(t >= 142.60 ? "shock_freeze" : "tears_regret");
      wijaya.applyLife(t, { isSpeaking: false, seed: 1.1 });

      const walkP = smooth(t, 118.00, 124.70);
      rendra.group.position.set(lerp(1.45, 0.42, walkP), 0.56, lerp(-3.60, -3.92, walkP));
      rendra.group.rotation.set(0, -0.30, 0);

      const holdingTablet = t >= 124.70;
      rendraTabletProp.visible = holdingTablet;
      rendra.setPose(holdingTablet ? "hold_tablet_smug" : "slow_clap", t);
      rendra.setExpression("smug_smirk");
      rendra.applyLife(t, { isSpeaking: speaker === "Rendra" && !isDashSpk, seed: 3.7 });

      // Crisp anime "PLOK!" clap starburst synced to Rendra's palms striking together!
      if (!holdingTablet && rendra.clapHitStrength > 0.02) {
        clapBurstProp.visible = true;
        clapBurstProp.material.opacity = Math.min(1.0, rendra.clapHitStrength * 1.15);
        const sc = 0.28 + (1.0 - rendra.clapHitStrength) * 0.16;
        clapBurstProp.scale.set(sc, sc, 1);
      } else {
        clapBurstProp.visible = false;
      }

      if (t < 124.70) {
        // Framed cleanly from head to waist so BOTH clapping palms + "PLOK!" burst sit prominently ABOVE subtitle!
        const p = smooth(t, 118.00, 124.70);
        setCam(lerp(1.12, 0.52, p), 1.98, lerp(-1.25, -1.85, p), lerp(1.38, 0.42, p), 1.78, -3.80, 38);
      } else if (t < 132.40) {
        const p = smooth(t, 124.70, 132.40);
        setCam(lerp(0.18, 0.28, p), 2.10, lerp(-2.22, -2.62, p), 0.42, 2.02, -3.92, 33);
      } else if (t < 142.60) {
        const p = smooth(t, 138.60, 142.60);
        setCam(0.04, 1.92, lerp(-0.55, -0.82, p), 0.04, 1.70, -3.94, 38);
      } else {
        const p = smooth(t, 142.60, 146.05);
        setCam(-0.14, 1.66, lerp(-2.55, -2.85, p), -0.36, 1.66, -3.95, 29);
      }
    }
  }

  // ------------------------------------------------------------
  // ACT 5B: RAINY NIGHT MANSION GATE & ANIMATED GOLD LOCKET CLIFFHANGER (146.05 - 169.14s)
  // ------------------------------------------------------------
  else {
    if (t >= 151.15 && t < 157.05) {
      // MACRO INSERT #3: ANIMATED 3D OPENING GOLD LOCKET — BOTH engraved lid & warm portrait 100% uncropped!
      setWorld(wMacro.group);
      setLightingMood("macro_locket");
      wMacro.goldLocket.visible = true;
      wMacro.macroRain.visible = true;
      wMacro.updateMacroRain(t);

      const openP = smooth(t, 151.85, 153.15);
      wMacro.goldLocket.userData.setOpen(openP);
      wMacro.goldLocket.rotation.set(0.06, lerp(0.12, -0.02, openP), 0);
      setCam(0.0, 0.16, lerp(1.96, 2.18, openP), 0.0, 0.16, 0.0, 37);
    } else if (t >= 157.05 && t < 161.60) {
      // Brief haunting return to Ballroom: Pak Wijaya alone on his knees realizing the devastating truth!
      setWorld(wBallroom.group);
      setLightingMood("ballroom_sorrow");
      wBallroom.setLightsOut(true);
      wBallroom.projector.userData.updateScreen("off", t);

      wijaya.group.visible = true;
      deedHandProp.visible = true;
      wijaya.group.position.set(0.0, 0.56, -3.95);
      wijaya.group.rotation.set(0, 0.0, 0);
      wijaya.setPose("kneel_regret", t);
      wijaya.setExpression("tears_regret");
      wijaya.applyLife(t, { isSpeaking: false, seed: 1.1 });

      const p = smooth(t, 157.05, 161.60);
      setCam(0.0, lerp(1.88, 2.35, p), lerp(-2.10, -1.05, p), 0.0, 1.38, -3.95, 40);
    } else {
      // WORLD 3: RAINY NIGHT MANSION GATE EXTERIOR — BAGAS STANDING ALONE IN POURING RAIN!
      setWorld(wGate.group);
      setLightingMood("rainy_gate");
      wGate.updateRain(t);

      bagas.group.visible = true;
      handLocketProp.visible = true;
      handLocketProp.userData.setOpen(t >= 161.60 ? 1.0 : 0.0);

      bagas.group.position.set(0.0, 0, 0.25);
      bagas.group.rotation.set(0, 0.08, 0);
      bagas.setPose("hold_locket_rain", t);
      bagas.setExpression("rain_sorrow");
      bagas.applyLife(t, { isSpeaking: false, seed: 0.4 });

      if (t < 151.15) {
        // Wide moody rainy gate reveal showing glowing Wijaya Mansion + towering iron gate + solitary Bagas!
        const p = smooth(t, 146.05, 151.15);
        setCam(lerp(0.55, 0.16, p), lerp(1.62, 1.48, p), lerp(3.45, 2.45, p), 0.0, 1.38, -0.5, 42);
      } else {
        // Chilling final emotional close-up on Bagas in the storm looking forward!
        bagas.head.rotation.set(0.02, 0, 0);
        const p = smooth(t, 161.60, 166.55);
        setCam(0.04, 1.54, lerp(1.70, 1.40, p), 0.0, 1.52, 0.25, 30);
      }
    }
  }

  renderer.render(scene, camera);
  dctx.clearRect(0, 0, renderW, renderH);
  dctx.drawImage(webglCanvas, 0, 0, renderW, renderH);
  drawDramaOverlay(dctx, renderW, renderH, t, { flashAlpha });
}

// ============================================================
// COVER POSE HELPER (Native 1080x1920 Viral Thumbnail Render!)
// ============================================================
window.renderCoverPose = function () {
  resetVisibility();
  setWorld(wBallroom.group);
  setLightingMood("ballroom_audio_red");
  wBallroom.setLightsOut(true);
  wBallroom.projector.userData.updateScreen("cctv_vault", 33.0);

  for (const g of wBallroom.guests) g.char.group.visible = false;

  // Dramatic 3-Character Trio cleanly framed 100% uncropped in front of giant glowing CCTV Projector!
  // Left: Bu Clara (panicked pale horror!)
  clara.group.visible = true;
  clara.group.position.set(-0.56, 0.56, -3.68);
  clara.group.rotation.set(0, 0.24, 0);
  clara.setPose("hold_glass_tremble", 1.2);
  clara.setExpression("pale_panic");
  clara.applyLife(0.5, { isSpeaking: false, seed: 2.3 });

  // Center-Front: Pak Wijaya (weeping heartbroken shock clutching legal deed!)
  wijaya.group.visible = true;
  deedHandProp.visible = true;
  wijaya.group.position.set(0.0, 0.42, -3.20);
  wijaya.group.rotation.set(0, 0.0, 0);
  wijaya.setPose("read_deed_shock", 0);
  wijaya.setExpression("tears_regret");
  wijaya.applyLife(0.5, { isSpeaking: false, seed: 1.1 });

  // Right: Rendra (cold smirking mastermind in glasses holding medical tablet!)
  rendra.group.visible = true;
  rendraTabletProp.visible = true;
  rendra.group.position.set(0.58, 0.56, -3.65);
  rendra.group.rotation.set(0, -0.24, 0);
  rendra.setPose("hold_tablet_smug", 0);
  rendra.setExpression("smug_smirk");
  rendra.applyLife(0.5, { isSpeaking: false, seed: 3.7 });

  // Wide portrait framing keeping ALL 3 faces + tablet + deed cleanly in lower-middle safe band!
  setCam(0.0, 2.28, 1.38, 0.0, 2.02, -3.85, 42);
  renderer.render(scene, camera);
  dctx.clearRect(0, 0, renderW, renderH);
  dctx.drawImage(webglCanvas, 0, 0, renderW, renderH);
};

// ============================================================
// PLAYBACK, SCRUBBER, SCENE CHIPS & GPU VIDEO+AUDIO EXPORT
// ============================================================
let isPlaying = false;
let isExporting = false;
let curTime = parseFloat(params.get("t") || "0") || 0;
let lastRaf = 0;

function resizeRender(w, h) {
  renderW = w;
  renderH = h;
  displayCanvas.width = w;
  displayCanvas.height = h;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  updateScene(curTime);
}
window.resizeRender = resizeRender;

function syncHud() {
  scrubber.value = curTime.toFixed(2);
  timeLabel.textContent = `${curTime.toFixed(2)}s / ${DURATION.toFixed(2)}s`;
}

function seekTo(t) {
  curTime = clamp(t, 0, DURATION);
  if (!isExporting && masterAudio.readyState >= 1) {
    try { masterAudio.currentTime = curTime; } catch (_) {}
  }
  updateScene(curTime);
  syncHud();
}
window.seekTo = seekTo;

btnPlay.addEventListener("click", async () => {
  if (isExporting) return;
  if (isPlaying) {
    isPlaying = false;
    masterAudio.pause();
    btnPlay.textContent = "Play";
  } else {
    if (curTime >= DURATION - 0.1) curTime = 0;
    try {
      masterAudio.currentTime = curTime;
      await masterAudio.play();
    } catch (_) {}
    isPlaying = true;
    lastRaf = performance.now();
    btnPlay.textContent = "Pause";
  }
});

scrubber.addEventListener("input", () => {
  if (isExporting) return;
  seekTo(parseFloat(scrubber.value));
});

document.querySelectorAll("#sceneBar .chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    if (isExporting) return;
    document.querySelectorAll("#sceneBar .chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    seekTo(parseFloat(chip.dataset.t));
  });
});

// GPU Browser Video + Audio Export
let sharedAudioCtx = null;
let sharedAudioSource = null;
let sharedAudioDest = null;

async function startGpuExport() {
  if (isExporting) return;
  const [ew, eh] = exportRes.value.split("x").map((v) => parseInt(v, 10));
  const fps = parseInt(exportFps.value, 10) || 30;
  const prevW = renderW, prevH = renderH;

  isPlaying = false;
  masterAudio.pause();
  btnPlay.textContent = "Play";
  isExporting = true;
  btnExport.classList.add("recording");
  btnExport.textContent = "Recording... 0%";
  showToast(`Merekam ${ew}×${eh} @ ${fps}fps + Audio (${DURATION.toFixed(1)}s)...`, 5000);

  resizeRender(ew, eh);

  if (!sharedAudioCtx) {
    sharedAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    sharedAudioSource = sharedAudioCtx.createMediaElementSource(masterAudio);
    sharedAudioDest = sharedAudioCtx.createMediaStreamDestination();
    sharedAudioSource.connect(sharedAudioDest);
    sharedAudioSource.connect(sharedAudioCtx.destination);
  }
  if (sharedAudioCtx.state === "suspended") await sharedAudioCtx.resume();

  const canvasStream = displayCanvas.captureStream(fps);
  const combinedStream = new MediaStream([
    ...canvasStream.getVideoTracks(),
    ...sharedAudioDest.stream.getAudioTracks(),
  ]);

  const mimeCandidates = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  const chosenMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
  const recorder = new MediaRecorder(combinedStream, {
    ...(chosenMime ? { mimeType: chosenMime } : {}),
    videoBitsPerSecond: ew >= 1080 ? 12_000_000 : 8_000_000,
    audioBitsPerSecond: 192_000,
  });

  const chunks = [];
  recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

  const donePromise = new Promise((resolve) => {
    recorder.onstop = () => {
      const ext = chosenMime.includes("mp4") ? "mp4" : "webm";
      const blob = new Blob(chunks, { type: chosenMime || "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ep05_part2_pengkhianatan_proyektor_${ew}x${eh}_${fps}fps.${ext}`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1500);
      resolve(ext);
    };
  });

  curTime = 0;
  masterAudio.currentTime = 0;
  updateScene(0);
  recorder.start(250);
  await masterAudio.play();

  await new Promise((resolve) => {
    const step = () => {
      curTime = masterAudio.currentTime;
      if (masterAudio.ended || curTime >= DURATION) {
        curTime = DURATION;
        updateScene(curTime);
        syncHud();
        resolve();
        return;
      }
      updateScene(curTime);
      syncHud();
      const pct = Math.min(99, Math.round((curTime / DURATION) * 100));
      btnExport.textContent = `Recording... ${pct}%`;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  recorder.stop();
  masterAudio.pause();
  const ext = await donePromise;
  resizeRender(prevW, prevH);
  isExporting = false;
  btnExport.classList.remove("recording");
  btnExport.textContent = "Export Video + Audio";
  showToast(`Export selesai! File .${ext} otomatis ter-download.`, 5500);
}

btnExport.addEventListener("click", startGpuExport);

function rafLoop(now) {
  requestAnimationFrame(rafLoop);
  if (isExporting) return;
  if (isPlaying) {
    if (!masterAudio.paused && !masterAudio.ended && masterAudio.readyState >= 2) {
      curTime = masterAudio.currentTime;
    } else {
      const dt = Math.min(0.05, (now - lastRaf) / 1000);
      curTime += dt;
    }
    lastRaf = now;
    if (curTime >= DURATION) {
      curTime = DURATION;
      isPlaying = false;
      masterAudio.pause();
      btnPlay.textContent = "Play";
    }
    updateScene(curTime);
    syncHud();
  }
}

document.fonts.ready.then(() => {
  updateScene(curTime);
  syncHud();
  window.__EP05_P2_READY__ = true;
  if (!isRenderMode) requestAnimationFrame(rafLoop);
});

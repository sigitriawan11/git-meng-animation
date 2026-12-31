/**
 * scene.js — Episode 01: "Beli Rumah Cuma Pake 1 Kambing" (120.25s · 9:16 Vertical Reels/TikTok/Shorts)
 * Three.js r188 Hybrid 3D + 2.5D Stickman Cinema Engine + Synchronized Master Audio + Burned-in Poppins ExtraBold Subtitles
 */

import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { createTropicalSkyEnvironment } from "../video_tanah_kosong/pbr_textures.js";
import {
  buildClockBedroomWorld,
  buildForestHutWorld,
  buildMagicHouse,
  buildStreetWorld,
  createMagicSpellVFX,
  createSharedLibrary,
} from "./worlds.js";
import { createGoat3D, createRopeTether, Stickman25D } from "./characters.js";
import { drawSubtitleOverlay, DURATION, getActiveCue } from "./subtitles.js";

const params = new URLSearchParams(window.location.search);
const IS_RENDER_MODE = params.get("render") === "1";

const displayCanvas = document.getElementById("displayCanvas");
const displayCtx = displayCanvas.getContext("2d");
const hudEl = document.getElementById("hud");
const sceneBarEl = document.getElementById("sceneBar");
const btnPlay = document.getElementById("btnPlay");
const scrubber = document.getElementById("scrubber");
const timeLabel = document.getElementById("timeLabel");
const btnExport = document.getElementById("btnExport");
const exportRes = document.getElementById("exportRes");
const exportFps = document.getElementById("exportFps");
const toastEl = document.getElementById("toast");
const audioEl = document.getElementById("masterAudio");

if (IS_RENDER_MODE) {
  document.body.classList.add("render-mode");
  hudEl.classList.add("hidden");
  sceneBarEl.classList.add("hidden");
}

// ==================== INTERNAL 9:16 WEBGL RENDERER & COMPOSER ====================
let renderW = parseInt(params.get("w") || "720", 10);
let renderH = parseInt(params.get("h") || "1280", 10);
displayCanvas.width = renderW;
displayCanvas.height = renderH;

const glCanvas = document.createElement("canvas");
glCanvas.width = renderW;
glCanvas.height = renderH;

const renderer = new THREE.WebGLRenderer({
  canvas: glCanvas,
  antialias: true,
  powerPreference: "high-performance",
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.setSize(renderW, renderH, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xe2d4be, 0.0105);

// Vertical 9:16 perspective camera (FOV 52° gives crisp vertical portrait balance!)
const camera = new THREE.PerspectiveCamera(52, renderW / renderH, 0.1, 180);

// Global Illumination Golden-Hour Tropical Sky Environment
const skyEnv = createTropicalSkyEnvironment(renderer);
scene.background = skyEnv.background;
scene.environment = skyEnv.environment;
scene.environmentIntensity = 0.82;

const renderTarget = new THREE.WebGLRenderTarget(renderW, renderH, {
  type: THREE.HalfFloatType,
  samples: 2,
});
const composer = new EffectComposer(renderer, renderTarget);
composer.setPixelRatio(1);
composer.setSize(renderW, renderH);
composer.addPass(new RenderPass(scene, camera));

const bloomPass = new UnrealBloomPass(new THREE.Vector2(renderW, renderH), 0.2, 0.5, 1.16);
composer.addPass(bloomPass);

const CineGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    vignetteStrength: { value: 0.2 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float vignetteStrength;
    varying vec2 vUv;
    void main() {
      vec4 col = texture2D(tDiffuse, vUv);
      vec2 dist = vUv - vec2(0.5);
      float vig = 1.0 - dot(dist, dist) * vignetteStrength * 1.9;
      vec3 graded = pow(max(col.rgb * vig, vec3(0.0)), vec3(0.995, 1.004, 1.022));
      gl_FragColor = vec4(graded, col.a);
    }
  `,
};
composer.addPass(new ShaderPass(CineGradeShader));
composer.addPass(new OutputPass());

// ==================== LIGHTING (Golden-Hour GI + Dynamic Shadows) ====================
const hemiLight = new THREE.HemisphereLight(0xa3cef5, 0x7b664b, 0.74);
scene.add(hemiLight);

const sun = new THREE.DirectionalLight(0xffdca3, 3.0);
sun.position.set(17, 16, 16);
sun.target.position.set(0, 0, 0);
scene.add(sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 2;
sun.shadow.camera.far = 75;
sun.shadow.camera.left = -24;
sun.shadow.camera.right = 24;
sun.shadow.camera.top = 18;
sun.shadow.camera.bottom = -16;
sun.shadow.normalBias = 0.025;
sun.shadow.bias = -0.00025;
sun.shadow.radius = 2.5;
scene.add(sun);

const bounceLight = new THREE.DirectionalLight(0xb8d4f0, 0.56);
bounceLight.position.set(-15, 9, -11);
scene.add(bounceLight);

// ==================== BUILD ALL 3 WORLDS & VFX ====================
const lib = createSharedLibrary();
const streetWorld = buildStreetWorld(scene, lib);
const magicHouse = buildMagicHouse(scene, lib);
const clockWorld = buildClockBedroomWorld(scene, lib);
const forestWorld = buildForestHutWorld(scene, lib);
const spellVFX = createMagicSpellVFX(scene);

// ==================== CAST: 5 STICKMEN + 10 ARTICULATED 3D GOATS + TETHER ROPE ====================
const dadang = new Stickman25D(lib.contactShadowTex);
const akiJebul = new Stickman25D(lib.contactShadowTex);
const polisi1 = new Stickman25D(lib.contactShadowTex);
const polisi2 = new Stickman25D(lib.contactShadowTex);
const penjaga = new Stickman25D(lib.contactShadowTex);

scene.add(dadang.group, akiJebul.group, polisi1.group, polisi2.group, penjaga.group);

// 10 Articulated 3D Goats (Goat 0 = Dadang's original goat; Goats 1..9 = magically multiplied clones!)
const goatCoats = [
  { coatColor: 0xf4efe6, patchColor: 0x7c573a, scale: 1.0 },
  { coatColor: 0xefe9de, patchColor: 0x5c4028, scale: 0.96 },
  { coatColor: 0xf7f3eb, patchColor: 0x8f6642, scale: 1.02 },
  { coatColor: 0xe9e1d2, patchColor: 0x4b3624, scale: 0.94 },
  { coatColor: 0xf5f0e5, patchColor: 0x6b4c32, scale: 0.98 },
  { coatColor: 0xede6d8, patchColor: 0x7e5a3b, scale: 0.95 },
  { coatColor: 0xf6f2ea, patchColor: 0x523925, scale: 1.01 },
  { coatColor: 0xece4d5, patchColor: 0x8a613e, scale: 0.97 },
  { coatColor: 0xf2ece1, patchColor: 0x61442c, scale: 0.99 },
  { coatColor: 0xeee8dc, patchColor: 0x735035, scale: 0.96 },
];
const goats = goatCoats.map((cfg) => {
  const g = createGoat3D(cfg);
  scene.add(g.group);
  return g;
});

const rope = createRopeTether();
scene.add(rope.group);

// Predefined pen coordinates inside World C (-120, 0, 0) goat pen (pen center at x=-119.1, z=1.4)
const PEN_GOAT_SLOTS = [
  [-119.1, 1.4, 0.2],
  [-120.3, 0.7, 0.6],
  [-118.0, 0.8, -0.5],
  [-119.8, 2.2, 0.9],
  [-118.3, 2.3, -0.8],
  [-120.6, 1.6, 0.3],
  [-117.6, 1.6, -0.4],
  [-119.1, 0.4, 0.1],
  [-119.0, 2.5, -0.2],
  [-120.1, 0.2, 0.7],
];

// Herd formation behind Aki Jebul marching back to Rumah Dadang (Beat 10!)
const HERD_OFFSETS = [
  [-1.1, 0.35], [-1.7, -0.32], [-2.3, 0.45], [-2.8, -0.15], [-3.4, 0.38],
  [-3.9, -0.35], [-4.5, 0.22], [-5.0, -0.25], [-5.5, 0.42], [-6.1, -0.1],
];

// ==================== EASING HELPERS ====================
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (t) => { const x = clamp01(t); return x * x * (3 - 2 * x); };
const smootherstep = (t) => { const x = clamp01(t); return x * x * x * (x * (x * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;

const tmpCollar = new THREE.Vector3();
const tmpHand = new THREE.Vector3();
const camPos = new THREE.Vector3();
const camTgt = new THREE.Vector3();

function setSunFocus(cx, cz) {
  sun.position.set(cx + 17, 16, cz + 16);
  sun.target.position.set(cx, 0, cz);
  sun.target.updateMatrixWorld();
}

// ==================== MASTER 120.25-SECOND CHOREOGRAPHY ENGINE ====================
function updateSceneAtTime(rawT) {
  const t = Math.max(0, Math.min(DURATION, rawT));
  const cue = getActiveCue(t);
  const activeSpeaker = cue && cue.type === "dialog" ? cue.speaker : null;

  // Reset visibility defaults cleanly every frame (100% deterministic scrubbing!)
  dadang.group.visible = false;
  akiJebul.group.visible = false;
  polisi1.group.visible = false;
  polisi2.group.visible = false;
  penjaga.group.visible = false;
  rope.group.visible = false;
  dadang.setProp("phone", false);
  dadang.setProp("handcuffs", false);
  akiJebul.setProp("staff", true);
  goats.forEach((g) => {
    g.group.visible = false;
    g.group.scale.setScalar(1);
  });
  magicHouse.doorPivot.rotation.y = 0;
  magicHouse.seizureGroup.visible = false;
  magicHouse.patrolCar.visible = false;
  spellVFX.update(t, false, 0, 0, 0);

  // Toggle active world for fast performance & zero light bleed
  const inClockWorld = t >= 72.8 && t < 78.4;
  const inForestWorld = t >= 92.75 && t < 102.5;
  streetWorld.world.visible = !inClockWorld && !inForestWorld;
  magicHouse.root.visible = !inClockWorld && !inForestWorld;
  clockWorld.root.visible = inClockWorld;
  forestWorld.root.visible = inForestWorld;

  if (!inClockWorld && !inForestWorld) {
    setSunFocus(0, 0);
    scene.fog.density = 0.0105;
    streetWorld.updateWeeds(t);
  }

  // Empty lot vs progressive house visibility
  if (t < 48.8) {
    streetWorld.emptyLotProps.visible = true;
    magicHouse.setBuildProgress(0, 0, 0, 0);
  } else if (t < 58.5) {
    streetWorld.emptyLotProps.visible = t < 50.6;
    const pGarage = clamp01((t - 50.8) / 1.45);
    const pRooms = clamp01((t - 52.35) / 2.0);
    const pKitchen = clamp01((t - 54.45) / 1.25);
    const pRoof = clamp01((t - 55.85) / 2.3);
    magicHouse.setBuildProgress(pGarage, pRooms, pKitchen, pRoof);
  } else {
    streetWorld.emptyLotProps.visible = false;
    magicHouse.setBuildProgress(1, 1, 1, 1);
  }

  // ==================== BEAT 1 (0.00s - 8.50s): OVERHEAD WALK WITH 1 GOAT ON ROPE ====================
  if (t < 8.5) {
    const u = clamp01(t / 8.3);
    const decel = u < 0.85 ? (u / 0.85) * 0.90 : 0.90 + smoothstep((u - 0.85) / 0.15) * 0.10;
    const dx = lerp(-12.2, 2.25, decel);

    dadang.group.visible = true;
    dadang.group.position.set(dx, 0, 3.55);
    dadang.group.rotation.set(-0.18, 0.24, 0);
    dadang.setFace("smirk");
    dadang.animate(t, u < 0.97 ? "walk" : "idle", false);

    // Goat #0 trotting faithfully behind Dadang on a rope!
    const g0 = goats[0];
    g0.group.visible = true;
    g0.group.position.set(dx - 1.35, 0, 3.5);
    g0.group.rotation.set(0, 0.08, 0);
    g0.animate(t, u < 0.97, 0);

    // Dynamic sagging tether rope from Dadang's left hand to Goat collar
    g0.group.updateMatrixWorld(true);
    g0.collarAnchor.getWorldPosition(tmpCollar);
    tmpHand.set(dx - 0.35, 0.96, 3.55);
    rope.group.visible = true;
    rope.update(tmpHand, tmpCollar, 0.22);

    // High overhead 9:16 POV tracking Dadang + Goat past Rumah, Toko, Warung -> Tanah Kosong!
    // Pitch slightly further forward so Dadang + Goat sit cleanly ABOVE the 71.5% subtitle safe-zone!
    camPos.set(dx + lerp(0.5, 1.4, u), lerp(11.6, 10.6, u), lerp(12.2, 11.4, u));
    camTgt.set(dx + lerp(0.5, 0.8, u), 0.35, lerp(2.1, 0.9, u));
  }

  // ==================== BEAT 2 (8.50s - 16.50s): SHIFT TO FRONT OF TANAH KOSONG ====================
  else if (t < 16.5) {
    const sweepU = smootherstep((t - 8.5) / 2.2);
    const turnU = smootherstep((t - 8.5) / 1.1);
    const holdU = smoothstep((t - 10.7) / 5.8);

    dadang.group.visible = true;
    dadang.group.position.set(2.45, 0, 3.55);
    dadang.group.rotation.set(lerp(-0.18, 0, turnU), lerp(0.24, Math.PI * 0.90, turnU), 0);
    dadang.setFace("bingung");
    dadang.animate(t, "ponder", activeSpeaker === "Dadang");

    const g0 = goats[0];
    g0.group.visible = true;
    g0.group.position.set(1.48, 0, 3.45);
    g0.group.rotation.set(0, lerp(0.08, 1.25, turnU), 0);
    g0.animate(t, false, 0);

    g0.group.updateMatrixWorld(true);
    g0.collarAnchor.getWorldPosition(tmpCollar);
    tmpHand.set(2.1, 0.92, 3.55);
    rope.group.visible = true;
    rope.update(tmpHand, tmpCollar, 0.22);

    const sPos = new THREE.Vector3(3.65, 10.6, 11.4);
    const sTgt = new THREE.Vector3(3.05, 0.35, 0.9);
    const ePos = new THREE.Vector3(3.15, 2.0, 10.6);
    const eTgt = new THREE.Vector3(3.1, 1.25, -1.6);

    if (t < 10.7) {
      camPos.lerpVectors(sPos, ePos, sweepU);
      camPos.x += Math.sin(sweepU * Math.PI) * 1.4;
      camTgt.lerpVectors(sTgt, eTgt, sweepU);
    } else {
      camPos.set(lerp(3.15, 3.05, holdU), lerp(2.0, 1.9, holdU), lerp(10.6, 9.75, holdU));
      camTgt.set(lerp(3.1, 3.1, holdU), lerp(1.25, 1.2, holdU), lerp(-1.6, -2.0, holdU));
    }
  }

  // ==================== BEAT 3 (16.50s - 25.60s): TURN TO STREET -> POCKET CLOSE-UP -> CALL DUKUN ====================
  else if (t < 25.6) {
    const turnBackU = smootherstep((t - 16.5) / 0.95);
    dadang.group.visible = true;
    dadang.group.position.set(2.35, 0, 3.55);
    dadang.group.rotation.set(0, lerp(Math.PI * 0.90, 0.05, turnBackU), 0);

    const g0 = goats[0];
    g0.group.visible = true;
    g0.group.position.set(1.42, 0, 3.48);
    g0.group.rotation.set(0, 0.35, 0);
    g0.animate(t, false, 0);

    g0.group.updateMatrixWorld(true);
    g0.collarAnchor.getWorldPosition(tmpCollar);
    tmpHand.set(2.0, 0.92, 3.55);
    rope.group.visible = true;
    rope.update(tmpHand, tmpCollar, 0.24);

    if (t < 19.9) {
      const zoomU = smootherstep((t - 17.3) / 1.1);
      dadang.setFace("smirk");
      dadang.setProp("phone", t > 18.4);
      dadang.animate(t, t < 18.8 ? "pocket" : "phone", false);

      camPos.lerpVectors(new THREE.Vector3(3.05, 1.9, 9.75), new THREE.Vector3(2.55, 0.98, 5.45), zoomU);
      camTgt.lerpVectors(new THREE.Vector3(3.1, 1.2, -2.0), new THREE.Vector3(2.42, 0.85, 3.55), zoomU);
    } else {
      const pullU = smootherstep((t - 19.9) / 1.4);
      dadang.setFace("senang");
      dadang.setProp("phone", true);
      dadang.animate(t, "phone", activeSpeaker === "Dadang");

      camPos.lerpVectors(new THREE.Vector3(2.55, 0.98, 5.45), new THREE.Vector3(2.25, 1.55, 8.2), pullU);
      camTgt.lerpVectors(new THREE.Vector3(2.42, 0.85, 3.55), new THREE.Vector3(2.1, 1.12, 3.55), pullU);
    }
  }

  // ==================== BEAT 4 (25.60s - 45.40s): AKI JEBUL ARRIVES & FACE-TO-FACE NEGOTIATION ====================
  else if (t < 45.4) {
    const faceAkiU = smootherstep((t - 26.2) / 0.8);
    dadang.group.visible = true;
    dadang.group.position.set(2.35, 0, 3.55);
    dadang.group.rotation.set(0, lerp(0.05, 0.34, faceAkiU), 0);
    dadang.setProp("phone", t < 26.1);
    dadang.setFace(activeSpeaker === "Dadang" ? "smirk" : "bingung");
    dadang.animate(t, "idle", activeSpeaker === "Dadang");

    const g0 = goats[0];
    g0.group.visible = true;
    g0.group.position.set(1.45, 0, 3.5);
    g0.group.rotation.set(0, 0.15, 0);
    g0.animate(t, false, 0);
    g0.group.updateMatrixWorld(true);
    g0.collarAnchor.getWorldPosition(tmpCollar);
    tmpHand.set(2.0, 0.92, 3.55);
    rope.group.visible = true;
    rope.update(tmpHand, tmpCollar, 0.24);

    const arriveU = smootherstep((t - 26.2) / 5.0);
    const akiX = lerp(8.5, 3.95, arriveU);
    akiJebul.group.visible = t >= 26.0;
    akiJebul.group.position.set(akiX, 0, 3.55);
    akiJebul.group.rotation.set(0, -0.34, 0);
    akiJebul.setFace(activeSpeaker === "Aki Jebul" ? "smirk" : "julid");
    akiJebul.animate(t, arriveU < 0.96 ? "walk" : "idle", activeSpeaker === "Aki Jebul");

    if (t >= 26.2 && t < 31.2) {
      const aura = Math.sin(clamp01((t - 26.2) / 5.0) * Math.PI);
      spellVFX.update(t, true, akiX, 0.02, 3.55, 0.42, aura * 0.75);
    }

    // Balanced 9:16 portrait two-shot keeping BOTH Dadang + Goat + Aki Jebul comfortably inside!
    const widenU = smootherstep((t - 25.6) / 1.8);
    let focusX = 3.05;
    if (activeSpeaker === "Aki Jebul") focusX = 3.22;
    else if (activeSpeaker === "Dadang") focusX = 2.85;
    camPos.set(lerp(2.25, focusX, widenU), lerp(1.55, 1.65, widenU), lerp(8.2, 10.75, widenU));
    camTgt.set(lerp(2.1, focusX, widenU), 1.0, 3.4);
  }

  // ==================== BEAT 5 (45.40s - 58.50s): HIGH OVERHEAD CUTAWAY MAGIC HOUSE BUILD ====================
  else if (t < 58.5) {
    const turnInU = smootherstep((t - 45.4) / 1.0);
    const camUpU = smootherstep((t - 45.4) / 2.2);

    dadang.group.visible = true;
    dadang.group.position.set(2.35, 0, 3.55);
    dadang.group.rotation.set(0, lerp(0.34, Math.PI * 0.92, turnInU), 0);
    dadang.animate(t, "ponder", false);

    akiJebul.group.visible = true;
    akiJebul.group.position.set(4.15, 0, 3.55);
    akiJebul.group.rotation.set(0, lerp(-0.34, Math.PI * 1.08, turnInU), 0);
    akiJebul.animate(t, "chant", false);

    const g0 = goats[0];
    g0.group.visible = true;
    g0.group.position.set(1.3, 0, 3.55);
    g0.group.rotation.set(0, 1.25, 0);
    g0.animate(t, false, 0);
    g0.group.updateMatrixWorld(true);
    g0.collarAnchor.getWorldPosition(tmpCollar);
    tmpHand.set(2.0, 0.92, 3.55);
    rope.group.visible = true;
    rope.update(tmpHand, tmpCollar, 0.24);

    const spellIntensity = Math.sin(clamp01((t - 45.8) / 12.5) * Math.PI);
    let spellZ = -2.2;
    if (t >= 50.8 && t < 52.3) spellZ = 0.6;
    else if (t >= 52.3 && t < 54.4) spellZ = -2.4;
    else if (t >= 54.4 && t < 55.8) spellZ = -5.8;
    else if (t >= 55.8) spellZ = -3.4;
    spellVFX.update(t, true, 3.4, 0.15, spellZ, 1.15, Math.max(0.3, spellIntensity));

    // Steeper overhead diorama POV so Garasi -> Ruang Tamu + Kamar Dadang -> Dapur interiors are 100% crystal clear!
    const startP = new THREE.Vector3(3.05, 1.65, 10.75);
    const startT = new THREE.Vector3(3.05, 1.0, 3.4);
    const highP = new THREE.Vector3(3.4, 14.2, 9.8);
    const highT = new THREE.Vector3(3.4, 0.6, -2.0);

    camPos.lerpVectors(startP, highP, camUpU);
    camTgt.lerpVectors(startT, highT, camUpU);
    if (t > 55.8) {
      const rU = smoothstep((t - 55.8) / 2.6);
      camPos.y = lerp(14.2, 11.2, rU);
      camPos.z = lerp(9.8, 12.2, rU);
    }
  }

  // ==================== BEAT 6 (58.50s - 72.80s): THANK YOU -> AKI TAKES GOAT -> DADANG ENTERS HOUSE ====================
  else if (t < 72.8) {
    const camInU = smootherstep((t - 58.5) / 1.5);
    const turnFaceU = smootherstep((t - 58.5) / 0.8);

    dadang.group.visible = true;
    akiJebul.group.visible = true;
    const g0 = goats[0];
    g0.group.visible = true;

    if (t < 62.2) {
      // Dadang & Aki Jebul chat in front of the brand-new house; Dadang hands over the goat!
      dadang.group.position.set(2.35, 0, 3.55);
      dadang.group.rotation.set(0, lerp(Math.PI * 0.92, 0.35, turnFaceU), 0);
      dadang.setFace("senang");
      dadang.animate(t, "idle", activeSpeaker === "Dadang");

      akiJebul.group.position.set(4.35, 0, 3.55);
      akiJebul.group.rotation.set(0, lerp(Math.PI * 1.08, -0.35, turnFaceU), 0);
      akiJebul.setFace("smirk");
      akiJebul.animate(t, "idle", false);

      // Goat trots across from Dadang toward Aki Jebul
      const handU = smootherstep((t - 59.5) / 2.2);
      g0.group.position.set(lerp(1.1, 3.45, handU), 0, 3.52);
      g0.group.rotation.set(0, 0.05, 0);
      g0.animate(t, handU > 0.05 && handU < 0.95, 0);

      g0.group.updateMatrixWorld(true);
      g0.collarAnchor.getWorldPosition(tmpCollar);
      tmpHand.set(lerp(2.65, 4.05, handU), 0.95, 3.55);
      rope.group.visible = true;
      rope.update(tmpHand, tmpCollar, 0.22);

      camPos.lerpVectors(new THREE.Vector3(3.4, 10.6, 12.6), new THREE.Vector3(3.35, 1.85, 9.8), camInU);
      camTgt.lerpVectors(new THREE.Vector3(3.4, 1.0, -2.1), new THREE.Vector3(3.35, 1.3, 1.8), camInU);
    } else {
      // 62.2s -> 67.3s: Aki Jebul walks away rightward leading the goat; 67.3s -> 72.8s: Dadang walks into his new house!
      const leaveU = clamp01((t - 62.2) / 5.2);
      const akiX = lerp(4.35, 15.0, leaveU);
      akiJebul.group.visible = leaveU < 0.98;
      akiJebul.group.position.set(akiX, 0, 3.55);
      akiJebul.group.rotation.set(0, 0.25, 0);
      akiJebul.setFace("ngakak");
      akiJebul.animate(t, "walk", false);

      g0.group.visible = leaveU < 0.98;
      g0.group.position.set(akiX - 1.35, 0, 3.52);
      g0.group.rotation.set(0, 0.05, 0);
      g0.animate(t, true, 0);
      if (g0.group.visible) {
        g0.group.updateMatrixWorld(true);
        g0.collarAnchor.getWorldPosition(tmpCollar);
        tmpHand.set(akiX - 0.35, 0.95, 3.55);
        rope.group.visible = true;
        rope.update(tmpHand, tmpCollar, 0.22);
      }

      // Dadang happily watches Aki go, then walks straight into his brand-new house!
      const enterU = smootherstep((t - 67.5) / 4.8);
      const dx = lerp(2.35, 3.4, enterU);
      const dz = lerp(3.55, -1.0, enterU);
      const turnHouse = smootherstep((t - 67.2) / 0.8);
      dadang.group.position.set(dx, 0, dz);
      dadang.group.rotation.set(0, lerp(0.2, Math.PI, turnHouse), 0);
      dadang.setFace("senang");
      dadang.animate(t, t > 67.6 && enterU < 0.95 ? "walk" : "idle", false);

      // Front door swings open cleanly as Dadang approaches!
      magicHouse.doorPivot.rotation.y = smootherstep((t - 69.2) / 1.1) * -1.45;

      // Camera briefly follows Aki leaving then smoothly frames Dadang entering his dream home!
      const followAki = Math.sin(clamp01((t - 62.2) / 5.2) * Math.PI);
      camPos.set(3.35 + followAki * 1.6, 1.95, lerp(9.8, 8.8, enterU));
      camTgt.set(3.35 + followAki * 2.2, 1.45, lerp(1.8, -0.5, enterU));
    }
  }

  // ==================== BEAT 7 (72.80s - 78.40s): HARD CUT TO 24-HOUR SPINNING WALL CLOCK ====================
  else if (t < 78.4) {
    setSunFocus(120, 0);
    scene.fog.density = 0.002;
    const p24 = clamp01((t - 72.9) / 5.2);
    clockWorld.updateClock24h(p24);

    // Full hero 9:16 close-up of the spinning wall clock with gentle push-in!
    camPos.set(120, 3.0, lerp(2.85, 2.25, p24));
    camTgt.set(120, 3.0, -1.04);
  }

  // ==================== BEAT 8 (78.40s - 92.75s): HARD CUT TO POLICE ARREST & HANDCUFFED WALK ====================
  else if (t < 92.75) {
    magicHouse.patrolCar.visible = true;
    // Flashing red/blue police sirens!
    const flash = Math.sin(t * 18) > 0;
    magicHouse.sirenRed.material.emissiveIntensity = flash ? 3.5 : 0.25;
    magicHouse.sirenBlue.material.emissiveIntensity = flash ? 0.25 : 3.5;

    dadang.group.visible = true;
    polisi1.group.visible = true;
    polisi2.group.visible = true;

    if (t < 82.45) {
      // 78.4s -> 82.45s: Dadang opens front door & steps out SHOCKED seeing 2 Police!
      const stepOutU = smootherstep((t - 78.4) / 1.15);
      magicHouse.doorPivot.rotation.y = lerp(0, -1.5, clamp01((t - 78.4) / 0.55));

      dadang.group.position.set(3.4, 0, lerp(-0.55, 0.95, stepOutU));
      dadang.group.rotation.set(0, 0, 0);
      dadang.setFace("kaget");
      dadang.animate(t, stepOutU < 0.92 ? "walk" : "shocked", false);

      // 2 Police standing sternly right outside front porch!
      polisi1.group.position.set(2.45, 0, 2.85);
      polisi1.group.rotation.set(0, 0.45, 0);
      polisi1.setFace("emosi");
      polisi1.animate(t, "idle", activeSpeaker === "Polisi");

      polisi2.group.position.set(4.35, 0, 2.85);
      polisi2.group.rotation.set(0, -0.45, 0);
      polisi2.setFace("julid");
      polisi2.animate(t, "idle", false);

      // Dramatic POV framing Dadang shocked in doorway & 2 Police confronting him!
      camPos.set(3.4, 1.85, lerp(8.1, 7.3, stepOutU));
      camTgt.set(3.4, 1.28, 1.2);
    } else {
      // 82.45s -> 92.75s: House seized ("DISITA NEGARA" + yellow police tape); Dadang HANDCUFFED walks sadly away!
      magicHouse.seizureGroup.visible = true;
      const walkAwayU = clamp01((t - 82.45) / 10.1);
      const dx = lerp(3.4, -7.2, walkAwayU);

      dadang.group.position.set(dx, 0, 3.55);
      dadang.group.rotation.set(0, -0.25, 0);
      dadang.setFace("sedih");
      dadang.setProp("handcuffs", true);
      dadang.animate(t, "handcuffed_walk", false);

      // 2 Police escorting Dadang on both sides!
      polisi1.group.position.set(dx - 1.15, 0, 3.45);
      polisi1.group.rotation.set(0, -0.25, 0);
      polisi1.setFace("emosi");
      polisi1.animate(t, "walk", false);

      polisi2.group.position.set(dx + 1.15, 0, 3.62);
      polisi2.group.rotation.set(0, -0.25, 0);
      polisi2.setFace("julid");
      polisi2.animate(t, "walk", false);

      // Camera starts showing seized house + Dadang leaving, then slowly tracks sad handcuffed Dadang walking away!
      const panU = smoothstep((t - 82.45) / 4.0);
      camPos.set(lerp(3.2, dx + 1.6, panU), lerp(2.15, 1.75, panU), lerp(10.5, 9.4, panU));
      camTgt.set(lerp(3.2, dx + 0.4, panU), 1.2, lerp(0.8, 3.1, panU));
    }
  }

  // ==================== BEAT 9 (92.75s - 102.50s): HARD CUT TO FOREST HUT & 1 -> 10 GOAT MULTIPLICATION ====================
  else if (t < 102.5) {
    setSunFocus(-120, 0);
    scene.fog.density = 0.014;

    // Aki Jebul stands clearly visible right between the gubuk & wooden goat pen casting his duplication spell!
    akiJebul.group.visible = true;
    akiJebul.group.position.set(-120.75, 0, 0.35);
    akiJebul.group.rotation.set(0, 0.28, 0);
    const casting = t >= 95.6;
    akiJebul.setFace(casting ? "ngakak" : "senang");
    akiJebul.animate(t, casting ? "chant" : "idle", false);

    // Goat #0 is always inside the pen; Goats #1..#9 POP IN 1-by-1 from 96.0s -> 101.6s!
    for (let i = 0; i < 10; i++) {
      const [gx, gz, gry] = PEN_GOAT_SLOTS[i];
      const spawnT = i === 0 ? 0 : 96.0 + (i - 1) * 0.62;
      if (t >= spawnT) {
        const g = goats[i];
        g.group.visible = true;
        g.group.position.set(gx, 0, gz);
        g.group.rotation.set(0, gry, 0);
        const popU = i === 0 ? 1 : clamp01((t - spawnT) / 0.32);
        const bounce = popU < 1 ? 1 + Math.sin(popU * Math.PI) * 0.35 : 1;
        g.group.scale.setScalar(Math.max(0.05, popU * bounce) * goatCoats[i].scale);
        g.animate(t, false, i * 1.1);
      }
    }

    if (casting) {
      const pulse = 0.65 + Math.sin(t * 14) * 0.25;
      spellVFX.update(t, true, -119.1, 0.08, 1.4, 0.92, pulse);
    }

    // 9:16 Forest Hero Shot: dense tall jungle trees + rustic gubuk stilt hut + Aki Jebul chanting + pen of 10 goats!
    const pushU = smoothstep((t - 92.75) / 9.5);
    camPos.set(lerp(-119.8, -119.6, pushU), lerp(3.45, 3.05, pushU), lerp(11.4, 9.8, pushU));
    camTgt.set(-119.7, 1.55, 0.35);
  }

  // ==================== BEAT 10 (102.50s - 120.25s): HARD CUT BACK TO HOUSE -> 10 GOATS -> ENDING LAUGH ====================
  else {
    magicHouse.seizureGroup.visible = true;

    // Penjaga standing guard right beside Rumah Dadang!
    penjaga.group.visible = true;
    penjaga.group.position.set(4.1, 0, 3.25);
    penjaga.group.rotation.set(0, -0.32, 0);
    penjaga.setFace(t > 114.2 ? "bingung" : activeSpeaker === "Penjaga" ? "bingung" : "julid");
    penjaga.animate(t, "idle", activeSpeaker === "Penjaga");

    // Aki Jebul marches in from left (102.5s -> 108.4s) leading ALL 10 GOATS in a glorious herd!
    const marchU = smootherstep((t - 102.5) / 5.7);
    const akiX = lerp(-4.5, 2.55, marchU);
    const isWalking = marchU < 0.96;

    akiJebul.group.visible = true;
    akiJebul.group.position.set(akiX, 0, 3.45);
    akiJebul.group.rotation.set(0, t >= 117.7 ? 0.0 : 0.32, 0);

    if (t >= 117.7) {
      akiJebul.setFace("ngakak");
      akiJebul.animate(t, "laugh", true);
    } else {
      akiJebul.setFace(activeSpeaker === "Aki Jebul" ? "smirk" : "senang");
      akiJebul.animate(t, isWalking ? "walk" : "idle", activeSpeaker === "Aki Jebul");
    }

    // All 10 Goats marching & gathering visibly right behind & beside Aki Jebul!
    for (let i = 0; i < 10; i++) {
      const [ox, oz] = HERD_OFFSETS[i];
      const g = goats[i];
      g.group.visible = true;
      g.group.scale.setScalar(goatCoats[i].scale);
      g.group.position.set(akiX + ox * 0.72, 0, 3.5 + oz * 1.4);
      g.group.rotation.set(0, Math.sin(i * 1.7) * 0.2, 0);
      g.animate(t, isWalking, i * 0.85);
    }

    goats[0].group.updateMatrixWorld(true);
    goats[0].collarAnchor.getWorldPosition(tmpCollar);
    tmpHand.set(akiX - 0.35, 0.95, 3.45);
    rope.group.visible = true;
    rope.update(tmpHand, tmpCollar, 0.22);

    if (t < 108.5) {
      camPos.set(lerp(1.4, 3.1, marchU), 2.35, 11.8);
      camTgt.set(lerp(1.8, 3.15, marchU), 1.3, 2.4);
    } else if (t < 117.65) {
      // Wide-enough 9:16 two-shot keeping Penjaga (right), Aki Jebul (center), AND herd of 10 goats (left) ALL visible!
      let fx = 3.15;
      if (activeSpeaker === "Aki Jebul") fx = 2.95;
      else if (activeSpeaker === "Penjaga") fx = 3.45;
      camPos.set(fx, 1.92, 11.4);
      camTgt.set(fx, 1.25, 2.6);
    } else {
      // ENDING HERO PUNCH-IN: Zoom smoothly straight onto Aki Jebul laughing happily!
      const laughU = smootherstep((t - 117.65) / 1.35);
      camPos.lerpVectors(new THREE.Vector3(2.95, 1.92, 11.4), new THREE.Vector3(2.55, 1.34, 6.4), laughU);
      camTgt.lerpVectors(new THREE.Vector3(2.95, 1.25, 2.6), new THREE.Vector3(2.55, 1.18, 3.45), laughU);
    }
  }

  camera.position.copy(camPos);
  camera.lookAt(camTgt);
}

// ==================== COMPOSITE FRAME RENDERER (3D WebGL + Poppins ExtraBold Subtitles!) ====================
function setResolution(w, h) {
  renderW = w;
  renderH = h;
  displayCanvas.width = w;
  displayCanvas.height = h;
  glCanvas.width = w;
  glCanvas.height = h;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
}

function renderFrame(t) {
  updateSceneAtTime(t);
  composer.render();

  // Composite WebGL 3D scene + crisp Poppins ExtraBold 9:16 subtitles & muted speaker badges!
  displayCtx.clearRect(0, 0, renderW, renderH);
  displayCtx.drawImage(glCanvas, 0, 0, renderW, renderH);
  drawSubtitleOverlay(displayCtx, renderW, renderH, t);

  if (!IS_RENDER_MODE) {
    scrubber.value = t.toFixed(2);
    timeLabel.textContent = `${t.toFixed(2)}s / ${DURATION.toFixed(1)}s`;
  }
}

window.renderAtTime = (tSeconds) => {
  renderFrame(tSeconds);
  return true;
};

window.renderCoverPose = () => {
  // Stage bespoke high-CTR 9:16 Poster Hero Shot inside World A!
  streetWorld.world.visible = true;
  streetWorld.emptyLotProps.visible = false;
  magicHouse.root.visible = true;
  magicHouse.setBuildProgress(1, 1, 1, 1);
  magicHouse.doorPivot.rotation.y = 0;
  magicHouse.seizureGroup.visible = false;
  magicHouse.patrolCar.visible = false;
  clockWorld.root.visible = false;
  forestWorld.root.visible = false;
  setSunFocus(0, 0);
  scene.fog.density = 0.0095;

  polisi1.group.visible = false;
  polisi2.group.visible = false;
  penjaga.group.visible = false;
  goats.forEach((g) => (g.group.visible = false));

  // Hero Cast Triangle: Dadang (left, hyped/shocked) + Aki Jebul (right, smug laugh) + Hero Goat #0 (front-center!)
  dadang.group.visible = true;
  dadang.group.position.set(2.38, 0, 3.25);
  dadang.group.rotation.set(0, 0.22, 0);
  dadang.setProp("phone", false);
  dadang.setProp("handcuffs", false);
  dadang.setFace("kaget");
  dadang.animate(80.3, "shocked", false);

  akiJebul.group.visible = true;
  akiJebul.group.position.set(4.38, 0, 3.25);
  akiJebul.group.rotation.set(0, -0.22, 0);
  akiJebul.setProp("staff", true);
  akiJebul.setFace("ngakak");
  akiJebul.animate(118.4, "laugh", false);

  // Hero 3D Goat front-and-center looking cheekily toward camera!
  const g0 = goats[0];
  g0.group.visible = true;
  g0.group.position.set(3.26, 0, 4.12);
  g0.group.rotation.set(0, -0.82, 0);
  g0.group.scale.setScalar(1.22);
  g0.animate(1.2, false, 0.4);
  g0.group.updateMatrixWorld(true);
  g0.collarAnchor.getWorldPosition(tmpCollar);
  tmpHand.set(2.72, 0.96, 3.35);
  rope.group.visible = true;
  rope.update(tmpHand, tmpCollar, 0.22);

  // Glowing golden-purple CGI magic aura shimmering cleanly BEHIND characters around Rumah Dadang!
  spellVFX.update(53.4, true, 3.4, 0.15, -1.0, 0.86, 0.78);

  // Hero 9:16 low-angle poster camera with generous side margins for outstretched hands & staff!
  camera.fov = 48;
  camera.updateProjectionMatrix();
  camera.position.set(3.38, 1.92, 10.4);
  camera.lookAt(3.38, 1.88, 0.3);

  composer.render();
  displayCtx.clearRect(0, 0, renderW, renderH);
  displayCtx.drawImage(glCanvas, 0, 0, renderW, renderH);
  return true;
};

// ==================== INTERACTIVE PLAYBACK + WEB AUDIO + 1-CLICK GPU EXPORT ====================
let playing = false;
let isExporting = false;
let currentTime = 0;
let audioCtx = null;
let audioSourceNode = null;
let audioDestNode = null;

function showToast(msg, durationMs = 4500) {
  if (!toastEl || IS_RENDER_MODE) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(showToast._tid);
  if (durationMs > 0) showToast._tid = setTimeout(() => toastEl.classList.remove("show"), durationMs);
}

function ensureAudioGraph() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC();
    audioSourceNode = audioCtx.createMediaElementSource(audioEl);
    audioDestNode = audioCtx.createMediaStreamDestination();
    audioSourceNode.connect(audioCtx.destination); // speaker monitoring
    audioSourceNode.connect(audioDestNode);        // direct clean feed for MediaRecorder!
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
}

btnPlay.onclick = async () => {
  if (isExporting) return;
  ensureAudioGraph();
  if (!playing) {
    if (currentTime >= DURATION - 0.1) currentTime = 0;
    audioEl.currentTime = currentTime;
    try {
      await audioEl.play();
    } catch {
      // Fallback silent clock if autoplay restricted
    }
    playing = true;
    btnPlay.textContent = "Pause";
  } else {
    audioEl.pause();
    playing = false;
    btnPlay.textContent = "Play";
  }
};

scrubber.oninput = () => {
  if (isExporting) return;
  const t = parseFloat(scrubber.value);
  currentTime = t;
  audioEl.pause();
  audioEl.currentTime = Math.min(t, audioEl.duration || DURATION);
  playing = false;
  btnPlay.textContent = "Play";
  renderFrame(t);
};

// Quick Scene Jump Buttons
document.querySelectorAll(".chip").forEach((btn) => {
  btn.onclick = () => {
    if (isExporting) return;
    const t = parseFloat(btn.dataset.t);
    currentTime = t;
    audioEl.pause();
    audioEl.currentTime = Math.min(t, audioEl.duration || DURATION);
    playing = false;
    btnPlay.textContent = "Play";
    renderFrame(t);
  };
});

function pickBestAVMime() {
  const list = [
    { mime: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", ext: "mp4" },
    { mime: "video/mp4", ext: "mp4" },
    { mime: "video/webm;codecs=vp9,opus", ext: "webm" },
    { mime: "video/webm;codecs=vp8,opus", ext: "webm" },
    { mime: "video/webm", ext: "webm" },
  ];
  for (const c of list) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c.mime)) return c;
  }
  return { mime: "", ext: "webm" };
}

async function exportVideoWithAudio() {
  if (isExporting) return;
  if (typeof MediaRecorder === "undefined" || !displayCanvas.captureStream) {
    showToast("Browser belum mendukung MediaRecorder. Gunakan Chrome/Edge terbaru.", 6000);
    return;
  }

  isExporting = true;
  playing = false;
  audioEl.pause();
  btnPlay.disabled = true;
  scrubber.disabled = true;
  exportRes.disabled = true;
  exportFps.disabled = true;
  btnExport.disabled = true;
  btnExport.classList.add("recording");

  const [w, h] = exportRes.value.split("x").map(Number);
  const fps = parseInt(exportFps.value, 10) || 30;
  const { mime, ext } = pickBestAVMime();
  const bitrate = w >= 1080 ? 14_000_000 : 9_000_000;

  try {
    ensureAudioGraph();
    setResolution(w, h);
    renderFrame(0);

    // Combine 9:16 Composite Canvas (3D + Poppins ExtraBold Subtitles) + Master Audio Track!
    const videoStream = displayCanvas.captureStream(fps);
    const combinedStream = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...audioDestNode.stream.getAudioTracks(),
    ]);

    const recOpts = { videoBitsPerSecond: bitrate, audioBitsPerSecond: 192_000 };
    if (mime) recOpts.mimeType = mime;
    const recorder = new MediaRecorder(combinedStream, recOpts);
    const chunks = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    const donePromise = new Promise((resolve) => (recorder.onstop = resolve));

    showToast(`Merekam ${w}×${h} @ ${fps} FPS + Audio (${ext.toUpperCase()}) dengan GPU browser... Jangan pindah tab!`, 0);
    audioEl.currentTime = 0;
    recorder.start(250);
    await audioEl.play().catch(() => {});

    const startPerf = performance.now();
    await new Promise((resolve) => {
      function step(now) {
        const audioT = !audioEl.paused && !audioEl.ended ? audioEl.currentTime : (now - startPerf) / 1000;
        const t = Math.min(DURATION, Math.max(audioT, (now - startPerf) / 1000));
        renderFrame(t);
        btnExport.textContent = `Merekam ${t.toFixed(1)}s / ${DURATION.toFixed(0)}s`;
        if (t < DURATION) {
          requestAnimationFrame(step);
        } else {
          setTimeout(resolve, 160);
        }
      }
      requestAnimationFrame(step);
    });

    audioEl.pause();
    recorder.stop();
    await donePromise;
    videoStream.getTracks().forEach((tr) => tr.stop());

    const blob = new Blob(chunks, { type: mime || `video/${ext}` });
    const fileName = `ep01_beli_rumah_1_kambing_9x16_${w}x${h}_${fps}fps.${ext}`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 6000);

    window.__LAST_EXPORT_BYTES__ = blob.size;
    window.__LAST_EXPORT_FILE__ = fileName;
    showToast(`Selesai! Terunduh: ${fileName} (${(blob.size / (1024 * 1024)).toFixed(2)} MB)`, 7000);
  } catch (err) {
    console.error("Export failed:", err);
    showToast(`Gagal export: ${err.message}`, 6000);
  } finally {
    setResolution(720, 1280);
    isExporting = false;
    btnPlay.disabled = false;
    scrubber.disabled = false;
    exportRes.disabled = false;
    exportFps.disabled = false;
    btnExport.disabled = false;
    btnExport.classList.remove("recording");
    btnExport.textContent = "Export Video + Audio";
    btnPlay.textContent = "Play";
  }
}

if (btnExport) btnExport.onclick = exportVideoWithAudio;
window.exportVideoWithAudio = exportVideoWithAudio;

// ==================== INITIALIZE ALL CAST + POPPINS FONT ====================
async function initCast() {
  const allFaces = {
    smirk: "../assets/base/png/face_01_santuy_smirk.png",
    julid: "../assets/base/png/face_02_julid_datar.png",
    senang: "../assets/base/png/face_03_senang_ceria.png",
    kaget: "../assets/base/png/face_04_kaget_melongo.png",
    emosi: "../assets/base/png/face_05_emosi_ngomel.png",
    bingung: "../assets/base/png/face_06_bingung_loading.png",
    sedih: "../assets/base/png/face_07_sedih_mewek.png",
    ngakak: "../assets/base/png/face_08_ngakak_parah.png",
  };

  await Promise.all([
    dadang.init({
      rambut: "../assets/rambut/png/rambut_01_jambul_tsunami.png",
      baju: "../assets/baju/png/baju_01_kaos_santuy_toska.png",
      celana: "../assets/celana/png/celana_01_sarung_tenun_ikat.png",
      faces: allFaces,
      defaultFace: "smirk",
      props: {
        phone: { url: "../assets/aksesoris/png/aks_29_smartphone.png", pivot: "armRight", z: 0.068, order: 16, visible: false },
        handcuffs: { url: "./assets/prop_handcuffs.png", pivot: "torso", z: 0.072, order: 17, visible: false },
      },
      back: {
        head: "./assets/dadang_back_head_hair.png",
        baju: "./assets/dadang_back_shirt.png",
        celana: "./assets/dadang_back_sarung.png",
        legs: "./assets/dadang_back_legs.png",
      },
    }),
    akiJebul.init({
      rambut: "../assets/rambut/png/rambut_09_botak_3_helai.png",
      baju: "./assets/aki_jubah_front.png",
      celana: "../assets/celana/png/celana_04_sarung_hitam_polos.png",
      faces: allFaces,
      defaultFace: "julid",
      headAccessories: [
        "../assets/aksesoris/png/aks_03_blangkon_jawa.png",
        "../assets/aksesoris/png/aks_16_kumis_melintir.png",
        "../assets/aksesoris/png/aks_17_jenggot_rapi.png",
      ],
      props: {
        staff: { url: "./assets/prop_staff_dukun.png", pivot: "armRight", z: 0.065, order: 16, visible: true },
      },
      back: {
        head: "./assets/aki_back_head.png",
        baju: "./assets/aki_jubah_back.png",
        celana: "./assets/aki_back_sarung.png",
        legs: "./assets/dadang_back_legs.png",
      },
    }),
    polisi1.init({
      rambut: "../assets/rambut/png/rambut_09_botak_3_helai.png",
      baju: "./assets/polisi_seragam.png",
      celana: "../assets/celana/png/celana_09_bahan_hitam_kantor.png",
      faces: allFaces,
      defaultFace: "emosi",
      headAccessories: ["./assets/polisi_topi.png", "../assets/aksesoris/png/aks_16_kumis_melintir.png"],
    }),
    polisi2.init({
      rambut: "../assets/rambut/png/rambut_09_botak_3_helai.png",
      baju: "./assets/polisi_seragam.png",
      celana: "../assets/celana/png/celana_09_bahan_hitam_kantor.png",
      faces: allFaces,
      defaultFace: "julid",
      headAccessories: ["./assets/polisi_topi.png"],
    }),
    penjaga.init({
      rambut: "../assets/rambut/png/rambut_09_botak_3_helai.png",
      baju: "../assets/baju/png/baju_18_seragam_satpam.png",
      celana: "../assets/celana/png/celana_09_bahan_hitam_kantor.png",
      faces: allFaces,
      defaultFace: "julid",
      headAccessories: ["../assets/aksesoris/png/aks_02_peci_hitam.png", "../assets/aksesoris/png/aks_16_kumis_melintir.png"],
    }),
  ]);
}

async function start() {
  // Ensure offline Poppins ExtraBold font finishes loading before first subtitle paint!
  if (document.fonts && document.fonts.load) {
    await Promise.all([
      document.fonts.load('800 48px "Poppins"'),
      document.fonts.load('700 28px "Poppins"'),
    ]).catch(() => {});
  }
  await initCast();
  renderFrame(0);
  window.__SCENE_READY__ = true;

  if (!IS_RENDER_MODE) {
    const timer = new THREE.Timer();
    timer.connect(document);
    renderer.setAnimationLoop(() => {
      timer.update();
      if (playing && !isExporting) {
        if (!audioEl.paused && !audioEl.ended) {
          currentTime = audioEl.currentTime;
        } else {
          currentTime += timer.getDelta();
        }
        if (currentTime >= DURATION) {
          currentTime = DURATION;
          playing = false;
          audioEl.pause();
          btnPlay.textContent = "Play";
        }
        renderFrame(currentTime);
      }
    });
  }
}

start();

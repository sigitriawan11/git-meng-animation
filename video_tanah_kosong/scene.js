/**
 * scene.js — 10-Second Cinematic Hybrid 3D + 2.5D Video (Three.js r188)
 *
 * Implements README.md 3D Standards for Outdoor Urban Neighborhood + Empty Lot:
 * - Photorealistic / Hyperrealistic 3D base with golden-hour late-afternoon lighting
 * - Unreal Engine 5 (Nanite & Lumen) atmosphere + Photogrammetry / Quixel Megascans PBR textures
 * - V-Ray / Corona ArchViz architectural detail (Rumah, Toko Berkah, Warung Bu Siti)
 * - Global Illumination (PMREM Tropical Sky IBL + bounce HemisphereLight)
 * - Ray Tracing IBL reflections (storefront glass, rainwater puddle, wet road sheen)
 * - Surface Imperfections (rain streaks, weathered plaster, raw brick, algae, vertical rust drips)
 * - Subsurface Scattering (SSS) sunlit leaf-card trees & botanical alang-alang wild weeds
 *
 * 10.0-Second Shot Choreography:
 * - 0.0s -> 5.4s: High overhead POV tracking our 2.5D Stickman walking along the trotoar past
 *                 Rumah, Toko Berkah, and Warung Bu Siti until reaching 1 empty plot (tanah kosong)
 *                 tightly sandwiched between buildings.
 * - 5.4s -> 7.7s: Smooth crane camera sweep down & around to the front of the empty plot while
 *                 the character stops and turns cleanly (true back-view!) to face into the empty plot.
 * - 7.7s -> 10.0s: Cinematic push-in in front of Tanah Kosong showing the full character facing into it.
 */

import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  createAsphaltPBR,
  createBarkPBR,
  createContactShadowTexture,
  createEarthSoilPBR,
  createExposedBrickPBR,
  createGentengPBR,
  createLeafClusterTexture,
  createMetalSlatsPBR,
  createPlasterWallPBR,
  createSidewalkPBR,
  createSignTexture,
  createTropicalSkyEnvironment,
  createWildWeedTuftTexture,
} from "./pbr_textures.js";

const DURATION = 10.0;
const params = new URLSearchParams(window.location.search);
const IS_RENDER_MODE = params.get("render") === "1";

const hudEl = document.getElementById("hud");
const btnPlay = document.getElementById("btnPlay");
const scrubber = document.getElementById("scrubber");
const timeLabel = document.getElementById("timeLabel");
if (IS_RENDER_MODE) hudEl.classList.add("hidden");

// ==================== RENDERER & COMPOSER (r188) ====================
const canvas = document.getElementById("stage");
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance",
  preserveDrawingBuffer: IS_RENDER_MODE,
});
renderer.setPixelRatio(IS_RENDER_MODE ? 1 : Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap; // r188 standard soft shadows
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xe2d4be, 0.0115); // Warm golden-hour aerial depth

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 160);

// Procedural Golden-Hour Tropical Sky Environment (Global Illumination + Reflections)
const skyEnv = createTropicalSkyEnvironment(renderer);
scene.background = skyEnv.background;
scene.environment = skyEnv.environment;
scene.environmentIntensity = 0.82;

// Cinematic Post-Processing Chain (2x MSAA HalfFloat -> RenderPass -> subtle HDR Bloom -> Film Grade -> OutputPass)
const renderTarget = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, {
  type: THREE.HalfFloatType,
  samples: 2,
});
const composer = new EffectComposer(renderer, renderTarget);
composer.setPixelRatio(renderer.getPixelRatio());
composer.setSize(window.innerWidth, window.innerHeight);
composer.addPass(new RenderPass(scene, camera));

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.18, // subtle natural golden highlight glow
  0.48,
  1.18  // high HDR threshold so 2.5D character lines NEVER halo/bloom!
);
composer.addPass(bloomPass);

// Subtle Cinematic Film Vignette & Warm-Sun / Cool-Shadow Color Separation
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
      float vig = 1.0 - dot(dist, dist) * vignetteStrength * 2.1;
      vec3 graded = col.rgb * vig;
      // Rich late-afternoon warm contrast & natural shadow density
      graded = pow(max(graded, vec3(0.0)), vec3(0.995, 1.005, 1.025));
      gl_FragColor = vec4(graded, col.a);
    }
  `,
};
composer.addPass(new ShaderPass(CineGradeShader));
composer.addPass(new OutputPass());

// ==================== LIGHTING (Golden-Hour GI + Crisp Architectural Shadows) ====================
const hemiLight = new THREE.HemisphereLight(0xa3cef5, 0x7b664b, 0.72);
scene.add(hemiLight);

const sun = new THREE.DirectionalLight(0xffdca3, 3.05);
sun.position.set(17, 15.5, 16);
sun.target.position.set(0, 0, 0);
scene.add(sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 2;
sun.shadow.camera.far = 65;
sun.shadow.camera.left = -24;
sun.shadow.camera.right = 22;
sun.shadow.camera.top = 15;
sun.shadow.camera.bottom = -14;
sun.shadow.normalBias = 0.025;
sun.shadow.bias = -0.00025;
sun.shadow.radius = 2.6;
scene.add(sun);

// Cool sky bounce light from opposite street facade for natural shadow fill (GI feel)
const bounceLight = new THREE.DirectionalLight(0xb8d4f0, 0.56);
bounceLight.position.set(-15, 9, -11);
scene.add(bounceLight);

// ==================== SHARED PBR MATERIALS ====================
const asphaltTex = createAsphaltPBR(10, 1.4);
const sidewalkTex = createSidewalkPBR(16, 1);
const plasterCream = createPlasterWallPBR("#e5dccd", 301, 2, 2);
const plasterWhite = createPlasterWallPBR("#e8e6e0", 302, 2, 2);
const plasterTeal = createPlasterWallPBR("#43747a", 303, 2, 2);
const plasterOchre = createPlasterWallPBR("#d5ae6e", 304, 2, 2);
const plasterGrey = createPlasterWallPBR("#c4c6c2", 305, 2, 2);
const plasterSage = createPlasterWallPBR("#aebca7", 306, 2, 2);
const exposedBrick = createExposedBrickPBR(3, 2.3);
const gentengRed = createGentengPBR("terracotta", 4, 3);
const gentengSlate = createGentengPBR("slate", 4, 3);
const earthSoil = createEarthSoilPBR(2.8, 4.0);
const rustyZinc = createMetalSlatsPBR({ rusted: true, repeatX: 1.5, repeatY: 1 });
const rollingTeal = createMetalSlatsPBR({ rusted: false, baseHex: "#36606b", repeatX: 2, repeatY: 2 });
const barkPBR = createBarkPBR(2, 3);
const leafClusterTex = createLeafClusterTexture();
const wildWeedTex = createWildWeedTuftTexture();
const contactShadowTex = createContactShadowTexture();

const matConcreteDark = new THREE.MeshStandardMaterial({ color: 0x5c5a55, roughness: 0.9, metalness: 0.05 });
const matIronBlack = new THREE.MeshStandardMaterial({ color: 0x202429, roughness: 0.42, metalness: 0.72 });
const matSignCase = new THREE.MeshStandardMaterial({ color: 0x2b3036, roughness: 0.5, metalness: 0.55 });
const matWoodDark = new THREE.MeshStandardMaterial({ color: 0x563922, roughness: 0.85 });
const matWoodWarm = new THREE.MeshStandardMaterial({ color: 0x91643a, roughness: 0.8 });
const matBark = new THREE.MeshStandardMaterial({
  map: barkPBR.map,
  bumpMap: barkPBR.bumpMap,
  bumpScale: 0.07,
  roughness: 0.94,
});
const matGlass = new THREE.MeshPhysicalMaterial({
  color: 0x82a7be,
  roughness: 0.05,
  metalness: 0.08,
  clearcoat: 1.0,
  clearcoatRoughness: 0.04,
  reflectivity: 0.95,
});
const matBrickWall = new THREE.MeshStandardMaterial({
  map: exposedBrick.map,
  bumpMap: exposedBrick.bumpMap,
  bumpScale: 0.09,
  roughness: 0.92,
});
const matGentengRed = new THREE.MeshStandardMaterial({
  map: gentengRed.map,
  bumpMap: gentengRed.bumpMap,
  bumpScale: 0.1,
  roughness: 0.78,
});
const matGentengSlate = new THREE.MeshStandardMaterial({
  map: gentengSlate.map,
  bumpMap: gentengSlate.bumpMap,
  bumpScale: 0.09,
  roughness: 0.74,
});
const matRustyZinc = new THREE.MeshStandardMaterial({
  map: rustyZinc.map,
  bumpMap: rustyZinc.bumpMap,
  bumpScale: 0.075,
  roughnessMap: rustyZinc.roughnessMap,
  roughness: 0.82,
  metalness: 0.52,
  side: THREE.DoubleSide,
});

function plasterMat(texSet, roughness = 0.88) {
  return new THREE.MeshStandardMaterial({
    map: texSet.map,
    bumpMap: texSet.bumpMap,
    bumpScale: 0.038,
    roughnessMap: texSet.roughnessMap,
    roughness,
  });
}

function makeSignBox(w, h, d, signTex, emissiveIntensity = 0.16) {
  const frontMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: emissiveIntensity > 0 ? signTex : null,
    emissive: new THREE.Color(emissiveIntensity > 0 ? 0xfff8e6 : 0x000000),
    emissiveIntensity,
    roughness: 0.52,
  });
  // Only +Z face (index 4) has the sign graphic; top/bottom/sides/back are realistic dark metal casing!
  const mats = [matSignCase, matSignCase, matSignCase, matSignCase, frontMat, matSignCase];
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function addShadows(obj, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
  return obj;
}

// ==================== STREET, TROTOAR & CURB ====================
function buildStreetBase() {
  const g = new THREE.Group();

  const worldGround = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 140),
    new THREE.MeshStandardMaterial({ color: 0x566143, roughness: 0.96 })
  );
  worldGround.rotation.x = -Math.PI / 2;
  worldGround.position.y = -0.45;
  worldGround.receiveShadow = true;
  g.add(worldGround);

  // Weathered Asphalt Road (z: +4.55 .. +12.55)
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(72, 8.0),
    new THREE.MeshStandardMaterial({
      map: asphaltTex.map,
      roughnessMap: asphaltTex.roughnessMap,
      bumpMap: asphaltTex.bumpMap,
      bumpScale: 0.032,
      roughness: 0.86,
    })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.12, 8.55);
  road.receiveShadow = true;
  g.add(road);

  // Subtle wet asphalt rainwater sheen near roadside gutter (Ray-Tracing IBL reflection cue!)
  const wetRoadPatch = new THREE.Mesh(
    new THREE.CircleGeometry(1.55, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0x22252a,
      roughness: 0.06,
      metalness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.5,
    })
  );
  wetRoadPatch.rotation.x = -Math.PI / 2;
  wetRoadPatch.scale.set(2.0, 0.5, 1);
  wetRoadPatch.position.set(-1.1, -0.115, 5.28);
  g.add(wetRoadPatch);

  // Main Sidewalk / Trotoar (z: +2.05 .. +4.55, top y = 0.0)
  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(72, 0.14, 2.5),
    new THREE.MeshStandardMaterial({
      map: sidewalkTex.map,
      roughnessMap: sidewalkTex.roughnessMap,
      bumpMap: sidewalkTex.bumpMap,
      bumpScale: 0.028,
      roughness: 0.88,
    })
  );
  sidewalk.position.set(0, -0.07, 3.3);
  sidewalk.receiveShadow = true;
  g.add(sidewalk);

  // Iconic Indonesian Black-White Painted Roadside Curb (Kanstin)
  for (let i = -34; i < 34; i++) {
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.16, 0.16),
      new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0xdedbd2 : 0x222428,
        roughness: 0.86,
      })
    );
    curb.position.set(i + 0.5, -0.06, 4.58);
    curb.castShadow = true;
    curb.receiveShadow = true;
    g.add(curb);
  }

  // Opposite-side sidewalk
  const oppSidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(72, 0.14, 2.4),
    new THREE.MeshStandardMaterial({ color: 0xa09b91, roughness: 0.9 })
  );
  oppSidewalk.position.set(0, -0.07, 13.75);
  oppSidewalk.receiveShadow = true;
  g.add(oppSidewalk);

  // Building yard apron strip split cleanly AROUND the empty lot (tucked under flanking walls!)
  const apronLeft = new THREE.Mesh(
    new THREE.BoxGeometry(36.0, 0.12, 11.8),
    new THREE.MeshStandardMaterial({ color: 0x999389, roughness: 0.9 })
  );
  apronLeft.position.set(-17.9, -0.06, -3.8);
  apronLeft.receiveShadow = true;
  g.add(apronLeft);

  const apronRight = new THREE.Mesh(
    new THREE.BoxGeometry(30.0, 0.12, 11.8),
    new THREE.MeshStandardMaterial({ color: 0x999389, roughness: 0.9 })
  );
  apronRight.position.set(21.7, -0.06, -3.8);
  apronRight.receiveShadow = true;
  g.add(apronRight);

  scene.add(g);
}

// ==================== ARCHITECTURAL HELPERS ====================
function makeWindowUnit(w = 1.15, h = 1.25, litInterior = false) {
  const wg = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.15), matConcreteDark);
  wg.add(frame);

  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 0.04, h - 0.04),
    new THREE.MeshStandardMaterial({
      color: litInterior ? 0xf6d48f : 0x1a212b,
      emissive: litInterior ? 0xffae42 : 0x000000,
      emissiveIntensity: litInterior ? 0.45 : 0,
      roughness: 0.9,
    })
  );
  back.position.z = 0.045;
  wg.add(back);

  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matGlass);
  pane.position.z = 0.08;
  wg.add(pane);

  const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.04), matIronBlack);
  mullV.position.z = 0.09;
  wg.add(mullV);
  const mullH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.04), matIronBlack);
  mullH.position.z = 0.09;
  wg.add(mullH);

  // Concrete rain hood (topi-topi jendela khas Indonesia)
  const hood = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.11, 0.44), matConcreteDark);
  hood.position.set(0, h / 2 + 0.11, 0.19);
  hood.castShadow = true;
  wg.add(hood);
  return wg;
}

function makeGableRoof(width, depth, ridgeHeight, roofMat, gableMat) {
  const rg = new THREE.Group();
  const halfD = depth / 2 + 0.46;
  const slopeLen = Math.hypot(halfD, ridgeHeight);
  const slopeAngle = Math.atan2(ridgeHeight, halfD);

  for (const dir of [-1, 1]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.65, 0.14, slopeLen), roofMat);
    slab.position.set(0, ridgeHeight * 0.5, dir * (halfD * 0.5));
    slab.rotation.x = dir * slopeAngle;
    slab.castShadow = true;
    slab.receiveShadow = true;
    rg.add(slab);
  }
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, width + 0.68, 8), roofMat);
  ridge.rotation.z = Math.PI / 2;
  ridge.position.y = ridgeHeight + 0.04;
  rg.add(ridge);

  const shape = new THREE.Shape();
  shape.moveTo(-depth / 2, 0);
  shape.lineTo(depth / 2, 0);
  shape.lineTo(0, ridgeHeight);
  shape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(shape, { depth: width - 0.04, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  gableGeo.translate(-(width - 0.04) / 2, 0, 0);
  const gableMesh = new THREE.Mesh(gableGeo, gableMat);
  gableMesh.castShadow = true;
  gableMesh.receiveShadow = true;
  rg.add(gableMesh);

  return rg;
}

function makeACUnit() {
  const ac = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.52, 0.3),
    new THREE.MeshStandardMaterial({ color: 0xd5d3cc, roughness: 0.58, metalness: 0.25 })
  );
  box.castShadow = true;
  ac.add(box);
  const grille = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 16), matIronBlack);
  grille.rotation.x = Math.PI / 2;
  grille.position.set(-0.12, 0, 0.15);
  ac.add(grille);
  return ac;
}

function makePottedPlant() {
  const p = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.15, 0.34, 12),
    new THREE.MeshStandardMaterial({ color: 0x9c4c2f, roughness: 0.85 })
  );
  pot.position.y = 0.17;
  pot.castShadow = true;
  p.add(pot);
  const leafMat = new THREE.MeshStandardMaterial({
    map: leafClusterTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.72,
  });
  for (let i = 0; i < 3; i++) {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.65), leafMat);
    card.position.y = 0.55;
    card.rotation.y = (i * Math.PI) / 3;
    card.castShadow = true;
    p.add(card);
  }
  return p;
}

function makeScooter(bodyColor = 0x1e40af) {
  const sc = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: bodyColor, roughness: 0.22, metalness: 0.45, clearcoat: 0.8 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x191b1f, roughness: 0.92 });
  for (const wz of [-0.52, 0.52]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.075, 10, 18), tireMat);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(0, 0.27, wz);
    wheel.castShadow = true;
    sc.add(wheel);
  }
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.34, 1.08), bodyMat);
  chassis.position.set(0, 0.56, -0.05);
  chassis.castShadow = true;
  sc.add(chassis);
  const frontShield = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.22), bodyMat);
  frontShield.position.set(0, 0.76, 0.45);
  frontShield.rotation.x = -0.18;
  frontShield.castShadow = true;
  sc.add(frontShield);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.64), matIronBlack);
  seat.position.set(0, 0.78, -0.2);
  sc.add(seat);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.64, 8), matIronBlack);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 1.1, 0.39);
  sc.add(bar);
  return sc;
}

// ==================== PHOTOREALISTIC LEAF-CARD TROPICAL TREE ====================
const treeLeafMat = new THREE.MeshStandardMaterial({
  map: leafClusterTex,
  alphaTest: 0.42,
  side: THREE.DoubleSide,
  roughness: 0.68,
  emissive: 0x264410, // warm backlit Subsurface Scattering glow through tropical canopy
  emissiveIntensity: 0.18,
});

function makeTropicalTree(x, z, scale = 1.0, seed = 1) {
  const t = new THREE.Group();
  t.position.set(x, 0, z);
  t.scale.setScalar(scale);

  let s = seed * 12347;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  // Tapered textured bark trunk + 3 structural limbs
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.28, 3.0, 10), matBark);
  trunk.position.y = 1.5;
  trunk.rotation.z = (rnd() - 0.5) * 0.08;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  t.add(trunk);

  const limbAngles = [0.4, 2.5, 4.6];
  for (const ang of limbAngles) {
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.55, 7), matBark);
    limb.position.set(Math.cos(ang) * 0.45, 2.95, Math.sin(ang) * 0.45);
    limb.rotation.z = -Math.cos(ang) * 0.58;
    limb.rotation.x = Math.sin(ang) * 0.58;
    limb.castShadow = true;
    t.add(limb);
  }

  // 88 densely layered alpha-cutout leaf cluster cards (darker deep canopy core + sunlit golden-green outer crown, zero geometric sphere!)
  const cardGeo = new THREE.PlaneGeometry(1.52, 1.52);
  const CARD_COUNT = 88;
  const inst = new THREE.InstancedMesh(cardGeo, treeLeafMat, CARD_COUNT);
  inst.castShadow = true;
  inst.receiveShadow = true;
  inst.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: leafClusterTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
  });

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const tints = [0x8cc060, 0xadd472, 0x72a64c, 0xc4de82, 0x629642];

  for (let i = 0; i < CARD_COUNT; i++) {
    const isCore = i < 28;
    const phi = Math.acos(1 - 2 * ((i + 0.5) / CARD_COUNT));
    const theta = Math.PI * (1 + Math.sqrt(5)) * i + rnd() * 0.55;
    const rad = isCore ? 0.25 + rnd() * 0.72 : 0.78 + rnd() * 1.05;
    const cx = Math.sin(phi) * Math.cos(theta) * rad * 1.35;
    const cy = 3.78 + Math.cos(phi) * rad * 0.94;
    const cz = Math.sin(phi) * Math.sin(theta) * rad * 1.22;

    dummy.position.set(cx, cy, cz);
    dummy.rotation.set(rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI);
    const sc = isCore ? 0.92 + rnd() * 0.48 : 0.74 + rnd() * 0.56;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);

    col.setHex(tints[Math.floor(rnd() * tints.length)]);
    const heightShade = THREE.MathUtils.clamp((cy - 2.55) / 2.25, 0.48, 1.12);
    col.multiplyScalar(isCore ? heightShade * 0.65 : heightShade);
    inst.setColorAt(i, col);
  }
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  t.add(inst);

  return t;
}

// ==================== BUILDING 1: RUMAH INDONESIAN 2-STORY ====================
function buildRumah({ x, width = 5.4, depth = 7.4, stories = 2, wallTex = plasterCream, roofMat = matGentengRed, exposedLeft = false, exposedRight = false }) {
  const g = new THREE.Group();
  g.position.set(x, 0, -2.5);

  const wallM = plasterMat(wallTex);
  const h = stories === 2 ? 6.2 : 3.4;

  const mats = [
    exposedRight ? matBrickWall : wallM,
    exposedLeft ? matBrickWall : wallM,
    wallM,
    wallM,
    wallM,
    wallM,
  ];
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, h, depth), mats);
  body.position.set(0, h / 2, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.55, depth + 0.08), matConcreteDark);
  plinth.position.y = 0.275;
  g.add(plinth);

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.2, 0.14), matWoodDark);
  door.position.set(-width * 0.22, 1.15, depth / 2 + 0.04);
  g.add(door);

  const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(width * 0.9, 0.14, 1.45), matConcreteDark);
  porchRoof.position.set(0, 2.85, depth / 2 + 0.7);
  porchRoof.castShadow = true;
  porchRoof.receiveShadow = true;
  g.add(porchRoof);

  for (const px of [-width * 0.4, width * 0.4]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.85, 0.24), wallM);
    col.position.set(px, 1.425, depth / 2 + 1.28);
    col.castShadow = true;
    g.add(col);
  }

  // Potted porch plant
  const plant = makePottedPlant();
  plant.position.set(width * 0.34, 0, depth / 2 + 1.05);
  g.add(plant);

  const w1 = makeWindowUnit(1.5, 1.35, true);
  w1.position.set(width * 0.2, 1.55, depth / 2 + 0.02);
  g.add(w1);

  if (stories === 2) {
    const belt = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, 0.22, depth + 0.14), matConcreteDark);
    belt.position.y = 3.12;
    g.add(belt);

    const w2a = makeWindowUnit(1.25, 1.35, false);
    w2a.position.set(-width * 0.22, 4.65, depth / 2 + 0.02);
    g.add(w2a);

    const w2b = makeWindowUnit(1.35, 1.35, true);
    w2b.position.set(width * 0.22, 4.65, depth / 2 + 0.02);
    g.add(w2b);

    const railTop = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, 0.06, 0.06), matIronBlack);
    railTop.position.set(0, 3.72, depth / 2 + 1.32);
    g.add(railTop);
    for (let rx = -width * 0.4; rx <= width * 0.4 + 0.01; rx += 0.35) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.85, 0.04), matIronBlack);
      post.position.set(rx, 3.3, depth / 2 + 1.32);
      g.add(post);
    }

    const ac = makeACUnit();
    ac.position.set(width * 0.35, 3.65, depth / 2 + 0.22);
    g.add(ac);
  }

  // Front Fence & Gate along sidewalk edge
  const fenceZ = depth / 2 + 1.82;
  const lowWall = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.72, 0.2), wallM);
  lowWall.position.set(0, 0.36, fenceZ);
  lowWall.castShadow = true;
  lowWall.receiveShadow = true;
  g.add(lowWall);
  for (let fx = -width * 0.44; fx <= width * 0.44; fx += 0.24) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.78, 0.035), matIronBlack);
    bar.position.set(fx, 1.05, fenceZ);
    bar.castShadow = true;
    g.add(bar);
  }
  const fenceCap = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.06, 0.07), matIronBlack);
  fenceCap.position.set(0, 1.44, fenceZ);
  g.add(fenceCap);

  const roof = makeGableRoof(width, depth, 2.05, roofMat, wallM);
  roof.position.y = h;
  g.add(roof);

  scene.add(addShadows(g));
}

// ==================== BUILDING 2: TOKO / RUKO ("TOKO BERKAH") ====================
function buildToko({ x, title = "TOKO BERKAH", subtitle = "SEMBAKO • MINUMAN • ATK", accent = plasterTeal, signBg = "#0f4c5c" }) {
  const g = new THREE.Group();
  g.position.set(x, 0, -2.1);
  const w = 5.2;
  const d = 7.4;
  const h = 6.6;

  const mainM = plasterMat(plasterWhite);
  const accentM = plasterMat(accent);

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mainM);
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  for (const px of [-w / 2 + 0.28, w / 2 - 0.28]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.52, h, 0.22), accentM);
    pier.position.set(px, h / 2, d / 2 + 0.08);
    g.add(pier);
  }

  const rollMat = new THREE.MeshStandardMaterial({
    map: rollingTeal.map,
    bumpMap: rollingTeal.bumpMap,
    bumpScale: 0.05,
    roughness: 0.55,
    metalness: 0.45,
  });
  const shutter = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.8, 0.12), rollMat);
  shutter.position.set(-1.08, 1.48, d / 2 + 0.02);
  g.add(shutter);

  const shopInterior = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 2.65),
    new THREE.MeshStandardMaterial({ color: 0xf7e3b7, emissive: 0xffc766, emissiveIntensity: 0.42 })
  );
  shopInterior.position.set(1.06, 1.42, d / 2 + 0.01);
  g.add(shopInterior);
  for (const sy of [0.7, 1.3, 1.9]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.08), matWoodDark);
    shelf.position.set(1.06, sy, d / 2 + 0.04);
    g.add(shelf);
  }
  const storeGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 2.68), matGlass);
  storeGlass.position.set(1.06, 1.42, d / 2 + 0.09);
  g.add(storeGlass);

  const step = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, 1.1), new THREE.MeshStandardMaterial({ color: 0xcbc3b6, roughness: 0.68 }));
  step.position.set(0, 0.11, d / 2 + 0.55);
  g.add(step);

  const awning = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.12, 1.5), accentM);
  awning.position.set(0, 3.15, d / 2 + 0.72);
  awning.rotation.x = 0.22;
  awning.castShadow = true;
  g.add(awning);

  // Clean 6-face Shop Signboard (NO repeated texture on top face!)
  const signTex = createSignTexture({ bg: signBg, border: "#facc15", title, subtitle });
  const signBoard = makeSignBox(4.5, 1.1, 0.2, signTex, 0.15);
  signBoard.position.set(0, 3.95, d / 2 + 0.24);
  g.add(signBoard);

  for (const wx of [-1.2, 1.2]) {
    const win = makeWindowUnit(1.2, 1.3, false);
    win.position.set(wx, 5.45, d / 2 + 0.02);
    g.add(win);
  }

  const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.55, d + 0.24), matConcreteDark);
  parapet.position.y = h + 0.25;
  g.add(parapet);

  const crateCols = [0x1e40af, 0xb91c1c, 0x166534];
  for (let c = 0; c < 3; c++) {
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.34, 0.42),
      new THREE.MeshStandardMaterial({ color: crateCols[c], roughness: 0.62 })
    );
    crate.position.set(-1.9, 0.38 + c * 0.34, d / 2 + 0.72);
    crate.rotation.y = (c - 1) * 0.08;
    crate.castShadow = true;
    g.add(crate);
  }
  const scooter = makeScooter(0x1e3a8a);
  scooter.position.set(1.7, 0.0, d / 2 + 0.86);
  scooter.rotation.y = -1.35;
  g.add(scooter);

  scene.add(addShadows(g));
}

// ==================== BUILDING 3: WARUNG ("WARUNG BU SITI") ====================
function buildWarung(x) {
  const g = new THREE.Group();
  g.position.set(x, 0, -2.0);
  const w = 5.6;
  const d = 7.2;
  const h = 3.85;

  const wallM = plasterMat(plasterOchre);
  // Right wall (+x, facing straight into Tanah Kosong!) is weathered exposed raw red brick!
  const mats = [matBrickWall, wallM, wallM, wallM, wallM, wallM];
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const roof = makeGableRoof(w, d, 1.45, matGentengRed, wallM);
  roof.position.y = h;
  g.add(roof);

  // Weathered Striped Green & Warm Canvas Awning (never clipped pure white!)
  const awning = new THREE.Group();
  awning.position.set(0, 2.95, d / 2 + 0.95);
  awning.rotation.x = 0.26;
  const stripes = 9;
  const sw = (w + 0.2) / stripes;
  for (let i = 0; i < stripes; i++) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(sw, 0.08, 1.9),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x166534 : 0xdad0be, roughness: 0.85 })
    );
    slat.position.x = -(w + 0.2) / 2 + sw * (i + 0.5);
    slat.castShadow = true;
    awning.add(slat);
  }
  g.add(awning);

  for (const px of [-w / 2 + 0.16, w / 2 - 0.16]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.75, 8), matIronBlack);
    pole.position.set(px, 1.375, d / 2 + 1.78);
    pole.castShadow = true;
    g.add(pole);
  }

  // Hanging colorful Indonesian warung snack/kopi sachet strips under awning!
  const sachetCols = [0xdc2626, 0xeab308, 0x2563eb, 0x16a34a, 0xf97316];
  for (let s = 0; s < 5; s++) {
    const sx = -2.15 + s * 0.28;
    for (let k = 0; k < 4; k++) {
      const pack = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.18, 0.03),
        new THREE.MeshStandardMaterial({ color: sachetCols[(s + k) % sachetCols.length], roughness: 0.45 })
      );
      pack.position.set(sx, 2.52 - k * 0.21, d / 2 + 1.55);
      g.add(pack);
    }
  }

  // Warm open warung interior + glass etalase cabinet
  const opening = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 2.35),
    new THREE.MeshStandardMaterial({ color: 0x352519, emissive: 0x854e20, emissiveIntensity: 0.3 })
  );
  opening.position.set(-0.3, 1.35, d / 2 + 0.02);
  g.add(opening);

  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.92, 0.72), matWoodWarm);
  counterBase.position.set(-0.8, 0.46, d / 2 + 0.48);
  counterBase.castShadow = true;
  g.add(counterBase);
  const etalaseGlass = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.85, 0.62), matGlass);
  etalaseGlass.position.set(-0.8, 1.35, d / 2 + 0.48);
  g.add(etalaseGlass);
  for (let t = 0; t < 4; t++) {
    const tray = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.08, 0.42),
      new THREE.MeshStandardMaterial({ color: [0xd97706, 0x16a34a, 0xb91c1c, 0xca8a04][t], roughness: 0.48 })
    );
    tray.position.set(-1.45 + t * 0.43, 1.06, d / 2 + 0.48);
    g.add(tray);
  }

  // Wooden bench + realistic 4-legged plastic warung stools
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.42, 0.38), matWoodDark);
  bench.position.set(-0.8, 0.21, d / 2 + 1.32);
  bench.castShadow = true;
  g.add(bench);

  for (const [sx, col] of [[1.15, 0x1d4ed8], [1.75, 0xb91c1c]]) {
    const stoolG = new THREE.Group();
    const sm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.48 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.34), sm);
    seat.position.y = 0.44;
    stoolG.add(seat);
    for (const [lx, lz] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.44, 6), sm);
      leg.position.set(lx, 0.22, lz);
      stoolG.add(leg);
    }
    stoolG.position.set(sx, 0, d / 2 + 1.25);
    g.add(stoolG);
  }

  // Blue 19L Water Gallon & Green 3kg LPG Gas Cylinder
  const gallon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.46, 14),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.14, transmission: 0.4, clearcoat: 0.85 })
  );
  gallon.position.set(2.15, 0.23, d / 2 + 0.45);
  g.add(gallon);
  const lpg = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.36, 14),
    new THREE.MeshStandardMaterial({ color: 0x38b365, roughness: 0.45, metalness: 0.32 })
  );
  lpg.position.set(2.18, 0.18, d / 2 + 0.86);
  g.add(lpg);

  const bulbLight = new THREE.PointLight(0xffb454, 15, 7.0);
  bulbLight.position.set(-0.4, 2.55, d / 2 + 0.75);
  g.add(bulbLight);

  // Clean 6-face Warung Signboard
  const signTex = createSignTexture({
    bg: "#14532d",
    border: "#fde047",
    title: "WARUNG BU SITI",
    subtitle: "NASI RAME • KOPI • ES TEH",
  });
  const sign = makeSignBox(4.4, 0.92, 0.16, signTex, 0.1);
  sign.position.set(0, 3.65, d / 2 + 0.52);
  g.add(sign);

  scene.add(addShadows(g));
}

// ==================== HERO ELEMENT: 1 PETAK TANAH KOSONG YANG DIAPIT BANGUNAN ====================
let wildWeedsInstanced = null;
const weedBaseData = [];

function createCrossedWeedTuftGeometry() {
  // 3 intersecting slightly curved planes per tuft so botanical alang-alang blades look volumetric from EVERY angle!
  const planes = [];
  for (let i = 0; i < 3; i++) {
    const p = new THREE.PlaneGeometry(0.76, 0.78, 2, 3);
    p.translate(0, 0.39, 0);
    const pos = p.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v);
      // Slight graceful arch near blade tips
      pos.setZ(v, pos.getZ(v) + y * y * 0.16);
    }
    p.rotateY((i * Math.PI) / 3);
    p.computeVertexNormals();
    planes.push(p);
  }
  return mergeGeometries(planes, false);
}

function buildTanahKosong() {
  const g = new THREE.Group();
  // Lot spans x: +0.2 .. +6.6 (center x = +3.4), z: -7.6 .. +2.05
  const cx = 3.4;
  const lotW = 6.5;
  const lotD = 9.8;

  // 1. Sculpted Photogrammetry Earth Terrain Mesh with clean concave rainwater basin
  const terrainGeo = new THREE.PlaneGeometry(lotW, lotD, 36, 38);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i); // local X around cx = 3.4
    const pz = pos.getZ(i); // local Z around cz = -2.8
    const wx = cx + px;
    const wz = -2.8 + pz;

    const edgeFade = Math.min(1, Math.max(0, (2.05 - wz) / 1.2));
    let h =
      (Math.sin(px * 1.2 + 0.5) * 0.08 +
        Math.cos(pz * 0.9 - 0.3) * 0.08 +
        Math.sin((px + pz) * 2.2) * 0.04) *
      edgeFade;

    // Smooth concave rainwater puddle basin centered at world (2.95, -2.05)
    const dx = (wx - 2.95) / 1.5;
    const dz = (wz + 2.05) / 1.05;
    const dp = Math.hypot(dx, dz);
    if (dp < 1.35) {
      const dip = Math.cos((dp / 1.35) * (Math.PI / 2));
      h -= dip * dip * 0.16;
    }
    pos.setY(i, h - 0.025);
  }
  terrainGeo.computeVertexNormals();

  const terrain = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      map: earthSoil.map,
      bumpMap: earthSoil.bumpMap,
      bumpScale: 0.15,
      roughnessMap: earthSoil.roughnessMap,
      roughness: 0.95,
    })
  );
  terrain.position.set(cx, 0, -2.8);
  terrain.receiveShadow = true;
  g.add(terrain);

  // 2. Reflective Rainwater Puddle sitting cleanly INSIDE the concave mud basin (ZERO z-clipping!)
  const puddle = new THREE.Mesh(
    new THREE.CircleGeometry(1.12, 32),
    new THREE.MeshPhysicalMaterial({
      color: 0x262119,
      roughness: 0.03,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      reflectivity: 1.0,
      transparent: true,
      opacity: 0.88,
    })
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.scale.set(1.32, 0.88, 1);
  puddle.position.set(2.95, -0.095, -2.05);
  puddle.receiveShadow = true;
  g.add(puddle);

  // 3. Seamless Weathered Raw-Brick Back Boundary Wall tucked tightly into BOTH flanking buildings (ZERO gap!)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(lotW + 1.8, 2.95, 0.36), matBrickWall);
  backWall.position.set(cx, 1.45, -7.55);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  g.add(backWall);
  // Concrete weather coping cap along top of back wall
  const backCap = new THREE.Mesh(new THREE.BoxGeometry(lotW + 1.85, 0.12, 0.44), matConcreteDark);
  backCap.position.set(cx, 2.96, -7.55);
  backCap.castShadow = true;
  g.add(backCap);

  // 4. Asymmetric Realistic Partial Empty-Lot Site Boundary (Left weathered zinc panel on timber posts, Right rustic batako stack + timber rail!)
  // Left leaning corrugated rusty zinc sheet + timber fence posts
  for (const postX of [0.58, 1.92]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.32, 0.1), matWoodDark);
    post.position.set(postX, 0.64, 1.88);
    post.rotation.z = postX < 1.0 ? 0.03 : -0.04;
    post.castShadow = true;
    g.add(post);
  }
  const frontZinc = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.06), matRustyZinc);
  frontZinc.position.set(1.24, 0.56, 1.94);
  frontZinc.rotation.set(0.03, 0.04, 0.02);
  frontZinc.castShadow = true;
  frontZinc.receiveShadow = true;
  g.add(frontZinc);

  // Leaning extra scrap zinc panel against left brick wall inside the lot
  const sideZinc = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.08), matRustyZinc);
  sideZinc.position.set(0.42, 0.54, -1.6);
  sideZinc.rotation.set(0, Math.PI / 2, 0.12);
  sideZinc.castShadow = true;
  sideZinc.receiveShadow = true;
  g.add(sideZinc);

  // Right rustic wooden stake + weathered crossbar (leaving center wide open for Mas Santuy to peer in!)
  for (const rx of [5.38, 6.32]) {
    const stakeR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.08, 0.09), matWoodDark);
    stakeR.position.set(rx, 0.52, 1.88);
    stakeR.rotation.z = rx > 6.0 ? -0.05 : 0.04;
    stakeR.castShadow = true;
    g.add(stakeR);
  }
  const railR = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.09, 0.05), matWoodWarm);
  railR.position.set(5.85, 0.78, 1.92);
  railR.rotation.z = -0.05;
  railR.castShadow = true;
  g.add(railR);

  // 5. Scattered Brick Rubble & Concrete Batako (Photogrammetry Imperfections!)
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x934029, roughness: 0.92 });
  const batakoMat = new THREE.MeshStandardMaterial({ color: 0x76756f, roughness: 0.95 });
  const rubbleCoords = [
    [1.35, 0.07, -0.35, 0.3, brickMat],
    [1.62, 0.07, -0.52, 1.1, brickMat],
    [1.48, 0.21, -0.44, 0.7, brickMat],
    [5.55, 0.1, 1.35, 0.25, batakoMat],
    [5.88, 0.1, 1.48, 1.15, batakoMat],
    [5.72, 0.27, 1.42, 0.55, batakoMat],
    [5.25, 0.1, -3.5, 0.4, batakoMat],
    [4.98, 0.1, -3.75, 1.3, batakoMat],
    [2.1, 0.07, -4.6, 0.5, batakoMat],
  ];
  for (const [rx, ry, rz, rot, m] of rubbleCoords) {
    const blk = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.17, 0.19), m);
    blk.position.set(rx, ry, rz);
    blk.rotation.y = rot;
    blk.castShadow = true;
    blk.receiveShadow = true;
    g.add(blk);
  }

  // 6. Weathered Wooden Signpost "TANAH KOSONG / DIJUAL" inside the empty plot
  const signPost = new THREE.Group();
  signPost.position.set(4.52, 0, -1.65);
  signPost.rotation.y = -0.15;
  signPost.rotation.z = 0.035;
  const stake = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.9, 0.1), matWoodDark);
  stake.position.y = 0.92;
  stake.castShadow = true;
  signPost.add(stake);

  const plankTex = createSignTexture({
    bg: "#dbd0bc",
    border: "#7f1d1d",
    title: "TANAH KOSONG",
    subtitle: "LUAS 120 m² • HUB. 0812-XXXX",
    titleColor: "#7f1d1d",
    subColor: "#27272a",
    weathered: true,
  });
  const plank = makeSignBox(1.56, 0.62, 0.06, plankTex, 0.0);
  plank.position.set(0, 1.54, 0.06);
  signPost.add(plank);
  g.add(signPost);

  // 7. Photogrammetry-Style Crossed Botanical Alang-Alang & Wild Weed Tufts (with warm SSS translucency!)
  const tuftGeo = createCrossedWeedTuftGeometry();
  const weedMat = new THREE.MeshStandardMaterial({
    map: wildWeedTex,
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.78,
    emissive: 0x2d4a10, // warm backlit Subsurface Scattering glow through fine blades
    emissiveIntensity: 0.16,
  });

  const TUFT_COUNT = 340;
  wildWeedsInstanced = new THREE.InstancedMesh(tuftGeo, weedMat, TUFT_COUNT);
  wildWeedsInstanced.castShadow = true;
  wildWeedsInstanced.receiveShadow = true;
  wildWeedsInstanced.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: wildWeedTex,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
  });

  let seed = 808;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const palette = [0x9ec466, 0xb7d47c, 0x86ab54, 0xc7cf76, 0x799e4c];

  for (let i = 0; i < TUFT_COUNT; i++) {
    let wx, wz, heightBias;
    const mode = rnd();
    if (mode < 0.28) {
      // Thick wild growth hugging the left brick wall (Warung side)
      wx = 0.55 + rnd() * 1.25;
      wz = -7.2 + rnd() * 8.6;
      heightBias = 1.15;
    } else if (mode < 0.56) {
      // Thick wild growth hugging the right brick wall (Rumah 2 side)
      wx = 5.0 + rnd() * 1.3;
      wz = -7.2 + rnd() * 8.6;
      heightBias = 1.15;
    } else if (mode < 0.80) {
      // Tall dense overgrown alang-alang in the rear half
      wx = 0.6 + rnd() * 5.6;
      wz = -7.25 + rnd() * 3.4;
      heightBias = 1.28;
    } else {
      // Shorter scattered patches around front-center, keeping puddle & muddy dirt visible!
      wx = 0.75 + rnd() * 5.2;
      wz = -3.8 + rnd() * 5.25;
      heightBias = 0.72;
      if (Math.hypot((wx - 2.95) / 1.45, (wz + 2.05) / 1.05) < 1.12) {
        wx = rnd() > 0.5 ? 5.35 + rnd() * 0.85 : 0.65 + rnd() * 0.85;
      }
    }

    const scaleY = (0.58 + rnd() * 0.92) * heightBias;
    const scaleXZ = 0.72 + rnd() * 0.68;
    const rotY = rnd() * Math.PI * 2;
    const tiltX = (rnd() - 0.5) * 0.14;
    const phase = rnd() * Math.PI * 2;

    weedBaseData.push({ wx, wz, scaleY, scaleXZ, rotY, tiltX, phase });

    dummy.position.set(wx, -0.04, wz);
    dummy.rotation.set(tiltX, rotY, 0);
    dummy.scale.set(scaleXZ, scaleY, scaleXZ);
    dummy.updateMatrix();
    wildWeedsInstanced.setMatrixAt(i, dummy.matrix);

    col.setHex(palette[Math.floor(rnd() * palette.length)]);
    wildWeedsInstanced.setColorAt(i, col);
  }
  wildWeedsInstanced.instanceMatrix.needsUpdate = true;
  if (wildWeedsInstanced.instanceColor) wildWeedsInstanced.instanceColor.needsUpdate = true;
  g.add(wildWeedsInstanced);

  // 8. Lush Photorealistic Tropical Trees rising behind the back brick wall of Tanah Kosong!
  g.add(makeTropicalTree(1.2, -9.5, 1.38, 11));
  g.add(makeTropicalTree(4.8, -9.8, 1.52, 22));
  g.add(makeTropicalTree(7.8, -10.5, 1.25, 33));

  // 9. Distant Sunlit Urban Neighborhood Rooftops behind the lot (real Indonesian skyline depth!)
  const distWall1 = new THREE.MeshStandardMaterial({ color: 0xc9c2b6, roughness: 0.9 });
  const distWall2 = new THREE.MeshStandardMaterial({ color: 0xbcb7ad, roughness: 0.9 });
  const distBuildings = [
    [-4.5, -18.5, 7.5, 6.8, 6.5, distWall1, matGentengRed],
    [3.8, -21.0, 8.2, 7.4, 7.0, distWall2, matGentengSlate],
    [13.0, -19.0, 7.0, 6.5, 6.5, distWall1, matGentengRed],
  ];
  for (const [bx, bz, bw, bh, bd, bm, rm] of distBuildings) {
    const db = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), bm);
    db.position.set(bx, bh / 2, bz);
    g.add(db);
    const dr = makeGableRoof(bw, bd, 1.8, rm, bm);
    dr.position.set(bx, bh, bz);
    g.add(dr);
  }

  scene.add(g);
}

// ==================== STREET INFRASTRUCTURE: POLES, FINE CABLES & OPPOSITE FACADES ====================
function buildStreetPropsAndCables() {
  const g = new THREE.Group();

  // Concrete PLN Utility Poles placed cleanly on building seams (NEVER blocking signage or Tanah Kosong!)
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x8b8a84, roughness: 0.9 });
  const poleXs = [-17.5, -5.5, 6.95, 19.2];
  const poleZ = 4.44;

  for (const px of poleXs) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 8.2, 10), poleMat);
    pole.position.set(px, 4.1, poleZ);
    pole.castShadow = true;
    g.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 1.25), matIronBlack);
    arm.position.set(px, 7.45, poleZ);
    g.add(arm);

    const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.9), matIronBlack);
    lampArm.position.set(px, 6.7, poleZ + 0.44);
    g.add(lampArm);
    const lampHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.09, 0.38),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, emissive: 0xffe8b0, emissiveIntensity: 0.25 })
    );
    lampHead.position.set(px, 6.62, poleZ + 0.84);
    g.add(lampHead);
  }

  // Realistic fine draped catenary power cables
  const cableMat = new THREE.MeshBasicMaterial({ color: 0x22252b });
  for (let i = 0; i < poleXs.length - 1; i++) {
    const x1 = poleXs[i];
    const x2 = poleXs[i + 1];
    for (const [dz, dy, sag] of [[-0.42, 7.48, 0.48], [0.0, 7.48, 0.56], [0.42, 7.48, 0.45]]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x1, dy, poleZ + dz),
        new THREE.Vector3((x1 + x2) * 0.5, dy - sag, poleZ + dz),
        new THREE.Vector3(x2, dy, poleZ + dz),
      ]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.0085, 5, false), cableMat);
      g.add(tube);
    }
  }

  // Background backyard trees behind buildings & across the road (never blocking foreground camera!)
  g.add(makeTropicalTree(-17.8, -10.0, 1.3, 44));
  g.add(makeTropicalTree(-10.5, -10.5, 1.2, 55));
  g.add(makeTropicalTree(-11.0, 14.3, 1.1, 66));
  g.add(makeTropicalTree(10.5, 14.3, 1.15, 77));

  // Opposite-side street buildings for realistic storefront glass reflections & shadow depth
  const oppMat1 = plasterMat(plasterSage);
  const oppMat2 = plasterMat(plasterCream);
  for (let i = -2; i <= 2; i++) {
    const ox = i * 8.2 - 1.5;
    const ob = new THREE.Mesh(new THREE.BoxGeometry(6.8, 5.4, 6.0), i % 2 === 0 ? oppMat1 : oppMat2);
    ob.position.set(ox, 2.7, 17.6);
    ob.receiveShadow = true;
    g.add(ob);
    const orf = makeGableRoof(6.8, 6.0, 1.6, i % 2 === 0 ? matGentengRed : matGentengSlate, i % 2 === 0 ? oppMat1 : oppMat2);
    orf.position.set(ox, 5.4, 17.6);
    g.add(orf);
  }

  scene.add(g);
}

// ==================== ASSEMBLE ENTIRE 3D INDONESIAN STREET BLOCK ====================
buildStreetBase();
buildRumah({ x: -20.0, width: 5.4, depth: 7.4, stories: 2, wallTex: plasterSage, roofMat: matGentengSlate });
buildRumah({ x: -14.2, width: 5.4, depth: 7.4, stories: 2, wallTex: plasterCream, roofMat: matGentengRed });
buildToko({ x: -8.4, title: "TOKO BERKAH", subtitle: "SEMBAKO • MINUMAN • ATK", accent: plasterTeal, signBg: "#0f4c5c" });
buildWarung(-2.6);
buildTanahKosong();
buildRumah({ x: 9.75, width: 6.4, depth: 7.6, stories: 2, wallTex: plasterGrey, roofMat: matGentengSlate, exposedLeft: true });
buildToko({ x: 16.0, title: "APOTEK SEHAT", subtitle: "BUKA 24 JAM • FOTOKOPI", accent: plasterSage, signBg: "#1e3a5f" });
buildStreetPropsAndCables();

// ==================== 2.5D STICKMAN CHARACTER WITH TRUE FRONT + BACK LAYERS ====================
const CHAR_H = 1.85;
const GROUND_Y_PX = 950;
const CANVAS_PX = 1024;
const texLoader = new THREE.TextureLoader();

function pxToWorld(px, py) {
  const s = CHAR_H / CANVAS_PX;
  return { x: (px - CANVAS_PX * 0.5) * s, y: (GROUND_Y_PX - py) * s };
}

async function loadTex(url) {
  const t = await texLoader.loadAsync(url);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

class DualSidedStickman25D {
  constructor() {
    this.group = new THREE.Group();
    this.bodyRoot = new THREE.Group();
    this.group.add(this.bodyRoot);

    // Soft grounded Ambient Occlusion contact shadow directly beneath feet
    this.contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.92, 0.52),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.78,
      })
    );
    this.contactShadow.rotation.x = -Math.PI / 2;
    this.contactShadow.position.set(0, 0.008, 0);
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
      color: 0xf4eee5, // subtle golden-hour integration so 2.5D art never clips/blooms!
      transparent: true,
      alphaTest: 0.08,
      depthWrite: false,
      side,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(CHAR_H, CHAR_H), mat);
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

  async init() {
    const [
      headF,
      faceSmirk,
      faceBingung,
      hairF,
      bajuF,
      celanaF,
      legsF,
      armL,
      armR,
      esTeh,
      headBack,
      shirtBack,
      sarungBack,
      legsBack,
    ] = await Promise.all([
      loadTex("../assets/base/png/base_head.png"),
      loadTex("../assets/base/png/face_01_santuy_smirk.png"),
      loadTex("../assets/base/png/face_06_bingung_loading.png"),
      loadTex("../assets/rambut/png/rambut_01_jambul_tsunami.png"),
      loadTex("../assets/baju/png/baju_01_kaos_santuy_toska.png"),
      loadTex("../assets/celana/png/celana_01_sarung_tenun_ikat.png"),
      loadTex("../assets/base/png/base_legs.png"),
      loadTex("../assets/base/png/arm_left.png"),
      loadTex("../assets/base/png/arm_right.png"),
      loadTex("../assets/aksesoris/png/aks_27_es_teh_plastik.png"),
      loadTex("./assets/back_head_hair.png"),
      loadTex("./assets/back_shirt.png"),
      loadTex("./assets/back_sarung.png"),
      loadTex("./assets/back_legs.png"),
    ]);

    this.faceTextures = { smirk: faceSmirk, bingung: faceBingung };

    // Front layers (visible while walking along sidewalk)
    this._addPlane("lower", legsF, { z: -0.022, order: 2, side: THREE.FrontSide });
    this._addPlane("lower", celanaF, { z: -0.012, order: 3, side: THREE.FrontSide });
    this._addPlane("armLeft", armL, { z: -0.004, order: 4, side: THREE.DoubleSide });
    this._addPlane("torso", bajuF, { z: 0.006, order: 5, side: THREE.FrontSide });
    this._addPlane("armRight", armR, { z: 0.022, order: 8, side: THREE.DoubleSide });
    this._addPlane("head", headF, { z: 0.032, order: 9, side: THREE.FrontSide });
    this.faceMesh = this._addPlane("head", faceSmirk, { z: 0.04, order: 10, side: THREE.FrontSide, castShadow: false });
    this._addPlane("head", hairF, { z: 0.052, order: 14, side: THREE.FrontSide });
    this._addPlane("armRight", esTeh, { z: 0.068, order: 16, side: THREE.DoubleSide });

    // Back layers (seamlessly revealed when character turns around to face INTO Tanah Kosong!)
    this._addPlane("lower", legsBack, { z: -0.026, order: 2, side: THREE.BackSide, castShadow: false });
    this._addPlane("lower", sarungBack, { z: -0.034, order: 3, side: THREE.BackSide, castShadow: false });
    this._addPlane("torso", shirtBack, { z: -0.044, order: 5, side: THREE.BackSide, castShadow: false });
    this._addPlane("head", headBack, { z: -0.056, order: 9, side: THREE.BackSide, castShadow: false });
  }

  setFace(key) {
    if (this.faceMesh && this.faceTextures[key]) {
      this.faceMesh.material.map = this.faceTextures[key];
      this.faceMesh.material.needsUpdate = true;
    }
  }

  animate(t, mode) {
    const { head, torso, armLeft, armRight, lower } = this.pivots;
    this.bodyRoot.position.y = 0;
    this.bodyRoot.scale.set(1, 1, 1);
    head.rotation.set(0, 0, 0);
    head.position.y = this.headRestY;
    torso.rotation.set(0, 0, 0);
    armLeft.rotation.set(0, 0, 0);
    armRight.rotation.set(0, 0, 0);
    lower.rotation.set(0, 0, 0);

    if (mode === "walk") {
      const step = t * 8.4;
      const bounce = Math.abs(Math.sin(step));
      this.bodyRoot.position.y = bounce * 0.085;
      this.bodyRoot.scale.set(1 + (1 - bounce) * 0.028, 1 - (1 - bounce) * 0.032, 1);
      this.contactShadow.scale.setScalar(1.0 - bounce * 0.14);
      torso.rotation.z = Math.sin(step) * 0.048;
      head.rotation.z = -Math.sin(step) * 0.055;
      lower.rotation.z = Math.sin(step) * 0.068;
      armLeft.rotation.z = Math.sin(step) * 0.32;
      armRight.rotation.z = -Math.sin(step) * 0.24;
    } else if (mode === "ponder") {
      const breath = Math.sin(t * 2.5);
      this.bodyRoot.scale.set(1 + breath * 0.012, 1 - breath * 0.014, 1);
      this.contactShadow.scale.setScalar(1.0);
      head.rotation.z = Math.sin((t - 6.6) * 1.55) * 0.09;
      armLeft.rotation.z = 0.08 + Math.sin(t * 1.7) * 0.04;
      armRight.rotation.z = -0.06 - Math.sin(t * 1.7) * 0.04;
    }
  }
}

const hero = new DualSidedStickman25D();
scene.add(hero.group);

// ==================== EASING & DETERMINISTIC 10-SECOND CHOREOGRAPHY ====================
function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}
function smoothstep(t) {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}
function smootherstep(t) {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}

const weedDummy = new THREE.Object3D();

function getCharX(t) {
  const walkU = clamp01(t / 5.55);
  const decel = walkU < 0.82 ? (walkU / 0.82) * 0.88 : 0.88 + smoothstep((walkU - 0.82) / 0.18) * 0.12;
  return lerp(-12.8, 2.32, decel);
}

function updateSceneAtTime(rawT) {
  const t = Math.max(0, Math.min(DURATION, rawT));

  // Gentle breeze swaying the botanical alang-alang tufts inside Tanah Kosong
  if (wildWeedsInstanced) {
    for (let i = 0; i < weedBaseData.length; i++) {
      const b = weedBaseData[i];
      const sway = Math.sin(t * 2.1 + b.phase + b.wx * 0.65) * 0.065;
      weedDummy.position.set(b.wx, -0.04, b.wz);
      weedDummy.rotation.set(b.tiltX + sway, b.rotY, sway * 0.55);
      weedDummy.scale.set(b.scaleXZ, b.scaleY, b.scaleXZ);
      weedDummy.updateMatrix();
      wildWeedsInstanced.setMatrixAt(i, weedDummy.matrix);
    }
    wildWeedsInstanced.instanceMatrix.needsUpdate = true;
  }

  // ---- CHARACTER PATH & SNAPPY 2.5D TURN-AROUND ----
  const charX = getCharX(t);
  const charZ = 3.55;
  hero.group.position.set(charX, 0.0, charZ);

  // Subtle rightward walking angle -> snappy turn at 5.55s..6.45s to face straight INTO Tanah Kosong!
  const turnU = smootherstep((t - 5.55) / 0.9);
  hero.group.rotation.y = lerp(0.22, Math.PI * 0.9, turnU);
  // Subtle overhead tilt during walk so 2.5D character reads crisply from above
  hero.group.rotation.x = lerp(-0.18, 0.0, smootherstep((t - 5.25) / 1.35));

  if (t < 5.55) {
    hero.setFace("smirk");
    hero.animate(t, "walk");
  } else {
    hero.setFace("bingung");
    hero.animate(t, "ponder");
  }

  // ---- CAMERA CHOREOGRAPHY ----
  // Beat 1 (0.0s -> 5.4s): High Overhead POV tracking character along trotoar past Rumah, Toko, Warung -> revealing Tanah Kosong
  // Beat 2 (5.4s -> 7.7s): Smooth cinematic crane sweep down & around to directly in front of Tanah Kosong
  // Beat 3 (7.7s -> 10.0s): Slow intimate push-in showing full head-to-toe character facing straight into Tanah Kosong!
  const camPos = new THREE.Vector3();
  const camTarget = new THREE.Vector3();

  const charX54 = getCharX(5.4);
  const sPos = new THREE.Vector3(charX54 + 2.35, 9.2, 10.0);
  const sTgt = new THREE.Vector3(charX54 + 1.35, 0.75, -0.35);
  const midPos = new THREE.Vector3(3.62, 1.88, 8.35);
  const midTgt = new THREE.Vector3(3.35, 1.44, -2.2);

  if (t <= 5.4) {
    const u = t / 5.4;
    camPos.set(
      charX + lerp(1.35, 2.35, u),
      lerp(10.0, 9.2, u),
      lerp(10.6, 10.0, u)
    );
    camTarget.set(
      charX + lerp(1.75, 1.35, u),
      0.75,
      lerp(0.45, -0.35, u)
    );
  } else if (t <= 7.7) {
    const u = smootherstep((t - 5.4) / 2.3);
    const arcX = Math.sin(u * Math.PI) * 1.55;
    const arcZ = Math.sin(u * Math.PI) * 0.85;
    camPos.lerpVectors(sPos, midPos, u);
    camPos.x += arcX;
    camPos.z += arcZ;
    camTarget.lerpVectors(sTgt, midTgt, u);
  } else {
    const u = smoothstep((t - 7.7) / 2.3);
    camPos.set(
      lerp(3.62, 3.55, u),
      lerp(1.88, 1.80, u),
      lerp(8.35, 7.88, u)
    );
    camTarget.set(
      lerp(3.35, 3.38, u),
      lerp(1.44, 1.40, u),
      lerp(-2.2, -2.55, u)
    );
  }

  camera.position.copy(camPos);
  camera.lookAt(camTarget);
}

// ==================== PLAYBACK, 1-CLICK BROWSER GPU EXPORT & HEADLESS API ====================
const btnExport = document.getElementById("btnExport");
const exportRes = document.getElementById("exportRes");
const exportFps = document.getElementById("exportFps");
const toastEl = document.getElementById("toast");

let playing = !IS_RENDER_MODE;
let isExporting = false;
let currentTime = 0;

function showToast(msg, durationMs = 4500) {
  if (!toastEl || IS_RENDER_MODE) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(showToast._tid);
  if (durationMs > 0) {
    showToast._tid = setTimeout(() => toastEl.classList.remove("show"), durationMs);
  }
}

function applyViewportSize(w, h, pixelRatio = IS_RENDER_MODE ? 1 : Math.min(window.devicePixelRatio, 2)) {
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(w, h, false);
  composer.setPixelRatio(pixelRatio);
  composer.setSize(w, h);
}

function renderFrame(t) {
  currentTime = t;
  updateSceneAtTime(t);
  composer.render();
  if (!IS_RENDER_MODE) {
    scrubber.value = t.toFixed(2);
    timeLabel.textContent = `${t.toFixed(2)}s / ${DURATION.toFixed(1)}s`;
  }
}

window.renderAtTime = (tSeconds) => {
  renderFrame(tSeconds);
  return true;
};

window.addEventListener("resize", () => {
  if (isExporting) return;
  applyViewportSize(window.innerWidth, window.innerHeight);
});

btnPlay.onclick = () => {
  if (isExporting) return;
  playing = !playing;
  btnPlay.textContent = playing ? "Pause" : "Play";
};
scrubber.oninput = () => {
  if (isExporting) return;
  playing = false;
  btnPlay.textContent = "Play";
  renderFrame(parseFloat(scrubber.value));
};

function pickBestMimeType() {
  const candidates = [
    { mime: "video/mp4;codecs=avc1.42E01E", ext: "mp4" },
    { mime: "video/mp4", ext: "mp4" },
    { mime: "video/webm;codecs=vp9", ext: "webm" },
    { mime: "video/webm;codecs=vp8", ext: "webm" },
    { mime: "video/webm", ext: "webm" },
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c.mime)) {
      return c;
    }
  }
  return { mime: "", ext: "webm" };
}

async function exportVideoInBrowser() {
  if (isExporting) return;
  if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
    showToast("Browser ini belum mendukung MediaRecorder. Gunakan Chrome/Edge terbaru.", 6000);
    return;
  }

  isExporting = true;
  const prevPlaying = playing;
  playing = false;
  btnPlay.disabled = true;
  scrubber.disabled = true;
  exportRes.disabled = true;
  exportFps.disabled = true;
  btnExport.disabled = true;
  btnExport.classList.add("recording");

  const [w, h] = exportRes.value.split("x").map(Number);
  const fps = parseInt(exportFps.value, 10) || 30;
  const { mime, ext } = pickBestMimeType();
  const bitrate = w >= 1920 ? 14_000_000 : 9_000_000;

  try {
    // Lock exact 16:9 HD/Full-HD canvas buffer for crisp export regardless of browser window aspect ratio
    applyViewportSize(w, h, 1);
    renderFrame(0);

    const stream = canvas.captureStream(fps);
    const recOpts = { videoBitsPerSecond: bitrate };
    if (mime) recOpts.mimeType = mime;
    const recorder = new MediaRecorder(stream, recOpts);
    const chunks = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const donePromise = new Promise((resolve) => {
      recorder.onstop = () => resolve();
    });

    showToast(`Merekam ${w}×${h} @ ${fps} FPS (${ext.toUpperCase()}) dengan GPU browser...`, 0);
    recorder.start(200);

    // Real-time GPU-driven 10.0s recording loop (finishes in ~10s on a GPU laptop!)
    const startPerf = performance.now();
    await new Promise((resolve) => {
      function step(now) {
        const elapsed = (now - startPerf) / 1000;
        const clamped = Math.min(DURATION, elapsed);
        renderFrame(clamped);
        btnExport.textContent = `Merekam ${clamped.toFixed(1)}s / ${DURATION.toFixed(0)}s`;
        if (elapsed < DURATION) {
          requestAnimationFrame(step);
        } else {
          // Hold final frame briefly so last timestamp flushes cleanly into stream
          setTimeout(resolve, 120);
        }
      }
      requestAnimationFrame(step);
    });

    recorder.stop();
    await donePromise;
    stream.getTracks().forEach((tr) => tr.stop());

    const blob = new Blob(chunks, { type: mime || `video/${ext}` });
    const fileName = `video_tanah_kosong_10s_${w}x${h}_${fps}fps.${ext}`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);

    window.__LAST_EXPORT_BYTES__ = blob.size;
    window.__LAST_EXPORT_FILE__ = fileName;
    showToast(`Selesai! Terunduh: ${fileName} (${(blob.size / (1024 * 1024)).toFixed(2)} MB)`, 6500);
  } catch (err) {
    console.error("Browser video export failed:", err);
    showToast(`Gagal export: ${err.message}`, 6000);
  } finally {
    applyViewportSize(window.innerWidth, window.innerHeight);
    isExporting = false;
    playing = prevPlaying;
    btnPlay.disabled = false;
    scrubber.disabled = false;
    exportRes.disabled = false;
    exportFps.disabled = false;
    btnExport.disabled = false;
    btnExport.classList.remove("recording");
    btnExport.textContent = "Export Video";
    btnPlay.textContent = playing ? "Pause" : "Play";
  }
}

if (btnExport) {
  btnExport.onclick = exportVideoInBrowser;
}
window.exportVideoInBrowser = exportVideoInBrowser;

async function start() {
  await hero.init();
  renderFrame(0);
  window.__SCENE_READY__ = true;

  if (!IS_RENDER_MODE) {
    const timer = new THREE.Timer();
    timer.connect(document);
    renderer.setAnimationLoop(() => {
      timer.update();
      if (playing && !isExporting) {
        currentTime = (currentTime + timer.getDelta()) % DURATION;
        renderFrame(currentTime);
      }
    });
  }
}

start();

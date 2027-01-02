/**
 * sedan_ep05.js — Stylized Material 3D Luxury Executive Sedan (Mercedes S-Class / Maybach inspired)
 * Built with smooth beveled ExtrudeGeometry aerodynamic silhouette, carved wheel arches,
 * glossy clearcoat Stylized PBR paint (catching dusk/garage reflections via PMREM),
 * vertical-slat chrome luxury grille, glowing L-shaped LED DRL headlights, 10-spoke
 * metallic alloy rims, vented brake rotors, and vivid red Brembo brake calipers.
 */
import * as THREE from "three";

function makeTex(w, h, drawFn) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates a stylized rainy-dusk garage HDR-like environment texture for glossy clearcoat car reflections.
 */
export function createDuskCarEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  // Soft dusk blue-indigo upper sky + warm amber garage lantern reflection bands!
  const skyGeo = new THREE.SphereGeometry(20, 32, 16);
  const skyTex = makeTex(1024, 512, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.0, "#1c2848");
    g.addColorStop(0.32, "#354672");
    g.addColorStop(0.47, "#8298c4");
    g.addColorStop(0.51, "#ffd28a"); // bright warm horizon reflection streak across car shoulder line!
    g.addColorStop(0.56, "#2a2e3e");
    g.addColorStop(1.0, "#12151e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Overhead softbox garage canopy light bars (creates gorgeous S-Class hood/roof specular strips!)
    ctx.fillStyle = "rgba(255, 245, 224, 0.92)";
    ctx.fillRect(140, 80, 260, 26);
    ctx.fillRect(620, 80, 260, 26);

    // Warm golden side wall lantern reflections
    for (const lx of [160, 500, 840]) {
      const rg = ctx.createRadialGradient(lx, 245, 8, lx, 245, 78);
      rg.addColorStop(0, "rgba(255, 214, 130, 0.95)");
      rg.addColorStop(0.5, "rgba(255, 174, 88, 0.40)");
      rg.addColorStop(1, "rgba(255, 174, 88, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(lx, 245, 78, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const skyMesh = new THREE.Mesh(
    skyGeo,
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
  );
  envScene.add(skyMesh);

  const rt = pmrem.fromScene(envScene, 0.02);
  pmrem.dispose();
  return rt.texture;
}

/**
 * Builds a single realistic stylized 10-spoke luxury alloy wheel with rubber sidewall,
 * metallic vented brake disc, and vivid red brake caliper!
 */
function buildLuxuryWheel(isRightSide, showProminentCaliper = true) {
  const wg = new THREE.Group();
  const s = isRightSide ? 1 : -1;

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x181a20,
    roughness: 0.78,
    metalness: 0.08,
  });
  const rimMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe3ee,
    metalness: 0.92,
    roughness: 0.16,
    clearcoat: 0.6,
  });
  const innerBarrelMat = new THREE.MeshStandardMaterial({
    color: 0x1e222b,
    metalness: 0.6,
    roughness: 0.45,
  });
  const rotorMat = new THREE.MeshStandardMaterial({
    color: 0xaab4c2,
    metalness: 0.85,
    roughness: 0.28,
  });
  const caliperMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    metalness: 0.35,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
  });

  // Sculpted rounded-shoulder rubber tire (Lathe profile rotated to X axle)
  const tirePts = [
    new THREE.Vector2(0.245, -0.135),
    new THREE.Vector2(0.355, -0.138),
    new THREE.Vector2(0.378, -0.112),
    new THREE.Vector2(0.382, 0.0),
    new THREE.Vector2(0.378, 0.112),
    new THREE.Vector2(0.355, 0.138),
    new THREE.Vector2(0.245, 0.135),
  ];
  const tireG = new THREE.LatheGeometry(tirePts, 32);
  tireG.rotateZ(-Math.PI / 2);
  const tire = new THREE.Mesh(tireG, tireMat);
  wg.add(tire);

  // Dark recessed wheel barrel
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.24, 24), innerBarrelMat);
  barrel.rotation.z = Math.PI / 2;
  wg.add(barrel);

  // Brushed metallic brake rotor disc inside wheel!
  const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.032, 24), rotorMat);
  rotor.rotation.z = Math.PI / 2;
  rotor.position.x = s * 0.045;
  wg.add(rotor);

  // Vivid Red 6-Piston Brembo-Style Brake Caliper clamping rear/upper edge of rotor!
  if (showProminentCaliper) {
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.145, 0.082), caliperMat);
    cal.position.set(s * 0.068, 0.035, -0.145);
    cal.rotation.x = 0.22;
    wg.add(cal);
    // Caliper bolt detail line
    const cStrip = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.018, 0.055), rimMat);
    cStrip.position.set(s * 0.068, 0.035, -0.148);
    cStrip.rotation.x = 0.22;
    wg.add(cStrip);
  }

  // Outer polished metallic lip ring
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.016, 10, 28), rimMat);
  lip.rotation.y = Math.PI / 2;
  lip.position.x = s * 0.125;
  wg.add(lip);

  // Center luxury hub cap + 5 lug bolts
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.066, 0.04, 18), rimMat);
  hub.rotation.z = Math.PI / 2;
  hub.position.x = s * 0.118;
  wg.add(hub);
  const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.046, 14), innerBarrelMat);
  centerCap.rotation.z = Math.PI / 2;
  centerCap.position.x = s * 0.122;
  wg.add(centerCap);

  // 10 crisp split-V stylized alloy spokes!
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2 + (i % 2 === 0 ? -0.07 : 0.07);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.205, 0.021), rimMat);
    spoke.position.set(s * 0.114, Math.cos(ang) * 0.142, Math.sin(ang) * 0.142);
    spoke.rotation.x = -ang;
    wg.add(spoke);
  }

  return wg;
}

/**
 * Builds the Stylized Material 3D Black Luxury Executive Sedan (matching reference sheet!).
 * Length ~4.88m (Z from -2.40 rear to +2.48 front), Width ~1.98m, Height ~1.48m.
 */
export function buildStylizedLuxurySedan() {
  const car = new THREE.Group();
  car.name = "StylizedLuxurySedan";

  // Stylized Glossy Obsidian Clearcoat Paint (catches warm amber + cool twilight reflections!)
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: 0x222734,
    metalness: 0.62,
    roughness: 0.20,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    envMapIntensity: 1.75,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x12151c,
    metalness: 0.25,
    roughness: 0.55,
  });

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8eff8,
    metalness: 0.96,
    roughness: 0.10,
    clearcoat: 0.4,
    envMapIntensity: 2.0,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b2738,
    metalness: 0.22,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.9,
  });

  const drlMat = new THREE.MeshBasicMaterial({ color: 0xf8fbff });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xef233c });

  // ============================================================
  // 1. SCULPTED AERODYNAMIC LOWER BODY (Curved Side Profile with Carved Wheel Arches!)
  // ============================================================
  // In 2D shape coordinates: sx = car Z (-2.38 rear -> +2.44 front), sy = car Y (height)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.32, 0.30);
  // Rear lower diffuser up to rear wheel arch (rear axle at z = -1.42)
  lowerShape.lineTo(-1.86, 0.26);
  // Carved semicircular rear wheel well arch!
  lowerShape.absarc(-1.42, 0.38, 0.435, Math.PI * 1.06, -0.06, true);
  // Low sleek side rocker skirt between wheels
  lowerShape.lineTo(1.02, 0.24);
  // Carved semicircular front wheel well arch (front axle at z = +1.46)!
  lowerShape.absarc(1.46, 0.38, 0.435, Math.PI * 1.06, -0.06, true);
  // Front lower sport splitter & curved nose!
  lowerShape.lineTo(2.34, 0.25);
  lowerShape.quadraticCurveTo(2.47, 0.32, 2.46, 0.54);
  lowerShape.quadraticCurveTo(2.43, 0.78, 2.26, 0.86);
  // Long sculpted executive hood sloping gracefully up to windshield base!
  lowerShape.bezierCurveTo(1.90, 0.94, 1.40, 0.97, 0.98, 1.00);
  // Beltline shoulder running smoothly along doors to rear deck
  lowerShape.lineTo(-1.58, 1.02);
  // Sleek trunk lid & rear tail lip
  lowerShape.bezierCurveTo(-1.98, 1.00, -2.26, 0.94, -2.35, 0.84);
  lowerShape.quadraticCurveTo(-2.42, 0.56, -2.32, 0.30);

  const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, {
    depth: 1.72,
    bevelEnabled: true,
    bevelThickness: 0.13,
    bevelSize: 0.085,
    bevelSegments: 6,
    curveSegments: 24,
  });
  // Extrude runs along +Z; rotate so shape X -> +Z (front), extrude depth -> centered along X!
  lowerGeo.translate(0, 0, -0.86);
  lowerGeo.rotateY(-Math.PI / 2);
  lowerGeo.computeVertexNormals();

  const lowerBody = new THREE.Mesh(lowerGeo, paintMat);
  car.add(lowerBody);

  // Dark inner underbody chassis floor & wheel-well backing (zero see-through gaps!)
  const underbody = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.36, 4.30), darkTrimMat);
  underbody.position.set(0, 0.48, 0.02);
  car.add(underbody);

  // ============================================================
  // 2. SLEEK ARCHED GREENHOUSE CABIN (Couped Executive Roofline + Raked Pillars!)
  // ============================================================
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-1.68, 0.97);
  cabinShape.lineTo(1.04, 0.96);
  // Raked aerodynamic A-pillar windshield
  cabinShape.quadraticCurveTo(0.68, 1.24, 0.34, 1.44);
  // Graceful arched luxury roofline
  cabinShape.bezierCurveTo(-0.08, 1.50, -0.58, 1.48, -0.96, 1.38);
  // Smooth C-pillar fastback slope into trunk
  cabinShape.quadraticCurveTo(-1.38, 1.22, -1.68, 0.97);

  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.36,
    bevelEnabled: true,
    bevelThickness: 0.15,
    bevelSize: 0.075,
    bevelSegments: 6,
    curveSegments: 24,
  });
  cabinGeo.translate(0, 0, -0.68);
  cabinGeo.rotateY(-Math.PI / 2);
  cabinGeo.computeVertexNormals();

  const cabinBody = new THREE.Mesh(cabinGeo, paintMat);
  car.add(cabinBody);

  // Glossy Tinted Side Window Arches + Chrome Window Surround Trim + B-Pillar!
  const winShape = new THREE.Shape();
  winShape.moveTo(-1.26, 1.03);
  winShape.lineTo(0.76, 1.02);
  winShape.quadraticCurveTo(0.46, 1.25, 0.22, 1.39);
  winShape.bezierCurveTo(-0.10, 1.44, -0.54, 1.42, -0.86, 1.32);
  winShape.quadraticCurveTo(-1.12, 1.20, -1.26, 1.03);

  const winGeo = new THREE.ExtrudeGeometry(winShape, {
    depth: 1.67,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 20,
  });
  winGeo.translate(0, 0, -0.835);
  winGeo.rotateY(-Math.PI / 2);
  const sideWindows = new THREE.Mesh(winGeo, glassMat);
  car.add(sideWindows);

  // Crisp Chrome Window Trim Accent Arch along upper window curve on both sides!
  const archPts = [
    new THREE.Vector3(0, 1.03, 0.78),
    new THREE.Vector3(0, 1.26, 0.44),
    new THREE.Vector3(0, 1.41, 0.14),
    new THREE.Vector3(0, 1.44, -0.35),
    new THREE.Vector3(0, 1.35, -0.86),
    new THREE.Vector3(0, 1.04, -1.28),
  ];
  const archCurve = new THREE.CatmullRomCurve3(archPts);
  for (const sx of [-0.84, 0.84]) {
    const trimMesh = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 24, 0.013, 6, false), chromeMat);
    trimMesh.position.x = sx;
    car.add(trimMesh);

    // Lower chrome window sill bar
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 2.08), chromeMat);
    sill.position.set(sx, 1.025, -0.25);
    car.add(sill);

    // Glossy black B-pillar dividing front and rear side doors
    const bPil = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.42, 0.085), darkTrimMat);
    bPil.position.set(sx, 1.22, -0.18);
    car.add(bPil);

    // Sleek lower chrome rocker strip + 2 sculpted chrome door handles!
    const rock = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.026, 1.96), chromeMat);
    rock.position.set(sx * 1.155, 0.28, 0.02);
    car.add(rock);

    for (const hz of [0.10, -0.78]) {
      const hdl = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.026, 0.15), chromeMat);
      hdl.position.set(sx * 1.145, 0.89, hz);
      car.add(hdl);
    }

    // Subtle dark vertical door seam lines
    for (const dz of [0.80, -0.18, -1.10]) {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.62, 0.008), darkTrimMat);
      seam.position.set(sx * 1.16, 0.66, dz);
      car.add(seam);
    }

    // Aerodynamic Sculpted Wing Side Mirrors!
    const mirStalk = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.032, 0.045), darkTrimMat);
    mirStalk.position.set(sx * 1.06, 1.04, 0.66);
    car.add(mirStalk);
    const mirHead = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), paintMat);
    mirHead.scale.set(1.45, 0.72, 0.85);
    mirHead.position.set(sx * 1.18, 1.07, 0.64);
    car.add(mirHead);
  }

  // Raked Front Windshield & Rear Glass panels flush with A/C pillars!
  const fWind = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.04, 0.86), glassMat);
  fWind.position.set(0, 1.24, 0.72);
  fWind.rotation.x = 0.54;
  car.add(fWind);

  const rWind = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.04, 0.82), glassMat);
  rWind.position.set(0, 1.22, -1.32);
  rWind.rotation.x = -0.48;
  car.add(rWind);

  // Subtle shark-fin roof antenna
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.11, 4), paintMat);
  fin.position.set(0, 1.52, -0.86);
  fin.rotation.x = -0.42;
  car.add(fin);

  // ============================================================
  // 3. LUXURY MAYBACH-STYLE FRONT GRILLE, LED DRL HEADLIGHTS & REAR LIGHTS
  // ============================================================
  // Chrome grille outer bezel
  const grilleBezel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.36, 0.06), chromeMat);
  grilleBezel.position.set(0, 0.62, 2.50);
  car.add(grilleBezel);
  const grilleBack = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.30, 0.065), darkTrimMat);
  grilleBack.position.set(0, 0.62, 2.505);
  car.add(grilleBack);
  // 13 crisp vertical chrome grille slats (exact reference look!)
  for (let i = -6; i <= 6; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.28, 0.075), chromeMat);
    slat.position.set(i * 0.066, 0.62, 2.51);
    car.add(slat);
  }
  // Hood star/crest ornament
  const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.045, 10), chromeMat);
  crest.position.set(0, 0.89, 2.28);
  car.add(crest);

  // Lower sporty air intakes with chrome frame + center lip
  for (const sx of [-0.64, 0.64]) {
    const intk = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.06), darkTrimMat);
    intk.position.set(sx, 0.37, 2.49);
    car.add(intk);
    const intkTrim = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.022, 0.07), chromeMat);
    intkTrim.position.set(sx, 0.44, 2.495);
    car.add(intkTrim);
  }

  // Sculpted Multi-Element LED Headlights with Glowing L-Shape DRLs!
  for (const sx of [-0.70, 0.70]) {
    const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.145, 0.18), glassMat);
    hlHousing.position.set(sx, 0.74, 2.41);
    hlHousing.rotation.y = sx > 0 ? 0.22 : -0.22;
    car.add(hlHousing);
    // Crisp glowing white LED DRL bar along top & outer edge
    const drl = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.026, 0.04), drlMat);
    drl.position.set(sx, 0.785, 2.49);
    drl.rotation.y = sx > 0 ? 0.22 : -0.22;
    car.add(drl);
    // 2 bright projector dots inside housing
    for (const dx of [-0.08, 0.08]) {
      const proj = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), drlMat);
      proj.position.set(sx + dx, 0.73, 2.48);
      car.add(proj);
    }

    // Wrap-around glowing crimson LED Tail Lights + Chrome Rear Exhaust Tips!
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.16), tailMat);
    tl.position.set(sx, 0.79, -2.38);
    tl.rotation.y = sx > 0 ? -0.20 : 0.20;
    car.add(tl);

    const ex = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.08), chromeMat);
    ex.position.set(sx * 0.92, 0.30, -2.41);
    car.add(ex);
  }

  // Chrome trunk bar
  const rearChrome = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.024, 0.04), chromeMat);
  rearChrome.position.set(0, 0.84, -2.43);
  car.add(rearChrome);

  // License plate "B 1880 WJY" (front & rear — matches brake receipt!)
  const plateTex = makeTex(256, 88, (ctx, W, H) => {
    ctx.fillStyle = "#11131a"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 6; ctx.strokeRect(5, 5, W - 10, H - 10);
    ctx.fillStyle = "#ffffff"; ctx.font = "800 34px monospace"; ctx.textAlign = "center";
    ctx.fillText("B 1880 WJY", W / 2, 58);
  });
  const fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.15), new THREE.MeshBasicMaterial({ map: plateTex }));
  fPlate.position.set(0, 0.39, 2.535);
  car.add(fPlate);
  const rPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.15), new THREE.MeshBasicMaterial({ map: plateTex }));
  rPlate.position.set(0, 0.65, -2.455);
  rPlate.rotation.y = Math.PI;
  car.add(rPlate);

  // ============================================================
  // 4. FOUR 10-SPOKE LUXURY ALLOY WHEELS WITH RED BRAKE CALIPERS!
  // ============================================================
  const wheelSpecs = [
    [0.91, 0.38, 1.46, true, true],   // Front-Right (Bagas inspects brake caliper right here!)
    [-0.91, 0.38, 1.46, false, true], // Front-Left
    [0.91, 0.38, -1.42, true, true],  // Rear-Right
    [-0.91, 0.38, -1.42, false, true],// Rear-Left
  ];
  for (const [wx, wy, wz, isRight, showCal] of wheelSpecs) {
    const w = buildLuxuryWheel(isRight, showCal);
    w.position.set(wx, wy, wz);
    car.add(w);
  }

  return car;
}

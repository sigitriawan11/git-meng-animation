/**
 * CharacterCelDrama3D.js — Polished Non-Blocky 3D Cel-Shaded Drama Character System (Vibe Video 2)
 * - Strictly outward-facing smooth Lathe & BufferGeometry meshes (zero inverted-normal bugs)
 * - Clean thin normal-extruded dark espresso ink outlines (Video 2 cel-shaded lineart look)
 * - Smooth sculpted oval-anime head + crisp 1024px dynamic expressive face canvas (large glossy eyes,
 *   animated eyelids/brows/mouth lip-sync, dread shadows, cold sweat, mature lines)
 * - Tailored 1024px cel-shaded clothing textures (tuxedo lapels, chauffeur uniform, draped evening gown)
 * - Layered curved hair locks strictly framed above eyebrows + glossy anime hair highlight arc
 * - Seamless pelvis/hip bridge, tapered limbs, and sculpted 3D hands with thumb + fingers
 */
import * as THREE from "three";

let _toonGrad3 = null;
let _toonGrad4 = null;

export function getToonGradient(bands = 3) {
  if (bands === 3 && _toonGrad3) return _toonGrad3;
  if (bands === 4 && _toonGrad4) return _toonGrad4;
  // Soft bright cel-shaded ramp matching Video 2 warm pastel/drama look (never crushed pitch black)
  const arr =
    bands === 4
      ? new Uint8Array([125, 175, 222, 255])
      : new Uint8Array([148, 208, 255]);
  const tex = new THREE.DataTexture(arr, arr.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  if (bands === 4) _toonGrad4 = tex;
  else _toonGrad3 = tex;
  return tex;
}

export function createCelMaterial(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color: new THREE.Color(color),
    gradientMap: getToonGradient(opts.bands || 3),
    map: opts.map || null,
    transparent: !!opts.transparent,
    opacity: opts.opacity !== undefined ? opts.opacity : 1.0,
    side: opts.side || THREE.FrontSide,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity || 0,
  });
}

/**
 * Adds a delicate, uniform normal-extruded dark ink outline (Video 2 cel-outline look).
 */
export function addInkOutline(mesh, thickness = 0.0038, color = 0x221822) {
  const srcGeom = mesh.geometry;
  if (!srcGeom) return null;
  const g = srcGeom.clone();
  g.computeVertexNormals();
  const pos = g.attributes.position;
  const norm = g.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    pos.setXYZ(
      i,
      pos.getX(i) + norm.getX(i) * thickness,
      pos.getY(i) + norm.getY(i) * thickness,
      pos.getZ(i) + norm.getZ(i) * thickness
    );
  }
  pos.needsUpdate = true;
  const outlineMat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
  });
  const outline = new THREE.Mesh(g, outlineMat);
  outline.name = (mesh.name || "part") + "_outline";
  outline.castShadow = false;
  outline.receiveShadow = false;
  mesh.add(outline);
  return outline;
}

/**
 * Strictly bottom-to-top Lathe builder guaranteeing outward-facing normals for cel shading & outlines.
 */
function buildLatheOutward(ptsBottomToTop, radialSegs = 24) {
  const vecs = ptsBottomToTop.map((p) => new THREE.Vector2(Math.max(0.0005, p[0]), p[1]));
  // Ensure monotonically non-decreasing y
  vecs.sort((a, b) => a.y - b.y);
  const g = new THREE.LatheGeometry(vecs, radialSegs);
  g.computeVertexNormals();
  return g;
}

/**
 * Smooth organic tapered limb segment built bottom-to-top (guaranteed outward normals!).
 * Origin is at the top joint (y = 0) extending downward to y = -len.
 */
function buildTaperedLimb(len, rTop, rMid, rBot, radialSegs = 18) {
  const pts = [];
  const steps = 10;
  // Build from bottom (y = -len) UP to top (y = 0) so normals point OUTWARD!
  for (let i = steps; i >= 0; i--) {
    const t = i / steps; // 1 = bottom, 0 = top
    const y = -t * len;
    let r = (1 - t) * (1 - t) * rTop + 2 * (1 - t) * t * rMid + t * t * rBot;
    if (i === steps) pts.push([0.001, y - rBot * 0.18]);
    pts.push([Math.max(0.005, r), y]);
    if (i === 0) pts.push([0.001, y + rTop * 0.18]);
  }
  const g = new THREE.LatheGeometry(
    pts.map((p) => new THREE.Vector2(p[0], p[1])),
    radialSegs
  );
  g.computeVertexNormals();
  return g;
}

/**
 * Smooth oval-anime head profile (Video 2 refined soft chin + round upper cranium).
 */
function headRadiusProfile(yNorm) {
  if (yNorm < -1 || yNorm > 1) return 0;
  const base = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
  // Soft full anime cheeks + gentle chin taper
  const chinShape = yNorm < 0 ? 1.0 + 0.14 * yNorm * (1 - Math.abs(yNorm) * 0.35) : 1.0 + 0.03 * yNorm * (1 - yNorm);
  return base * chinShape;
}

function buildSculptedHeadGeometry(rx = 0.158, ry = 0.178, rz = 0.148, segU = 36, segV = 28) {
  const geom = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = chin, 1 = crown
    const theta = (v - 0.5) * Math.PI;
    const yNorm = Math.sin(theta);
    const prof = headRadiusProfile(yNorm);
    const y = yNorm * ry;

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const phi = u * Math.PI * 2;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);
      let x = sinP * prof * rx;
      let z = cosP * prof * rz;
      if (yNorm < -0.15 && cosP > 0) {
        z *= 0.94 + 0.06 * (1 + yNorm);
        x *= 0.90 + 0.10 * (1 + yNorm);
      }
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      // Outward winding so skin normals face out and inverted-hull outline sits cleanly behind
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Tight frontal curved face overlay with distortion-free rectilinear UV
 * covering purely the visible front face (below hairline, above chin tip).
 */
function buildFaceOverlayGeometry(rx = 0.158, ry = 0.178, rz = 0.148, offset = 0.0026) {
  const segX = 24;
  const segY = 24;
  const geom = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];

  const maxPhi = 0.94;     // wide frontal face wrap so big eyes & feathered shadows have zero seams
  const minTheta = -0.84;  // chin area
  const maxTheta = 0.68;   // upper forehead under bangs

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY; // 0 = bottom (chin), 1 = top (forehead)
    const theta = minTheta + v * (maxTheta - minTheta);
    const yNorm = Math.sin(theta);
    const prof = headRadiusProfile(yNorm);
    const y = yNorm * (ry + offset * 0.4);

    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX; // 0 = viewer's left (-X), 1 = viewer's right (+X)
      const phi = (u - 0.5) * 2 * maxPhi;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);

      let x = sinP * prof * (rx + offset);
      let z = cosP * prof * (rz + offset);
      if (yNorm < -0.15 && cosP > 0) {
        z *= 0.94 + 0.06 * (1 + yNorm);
        x *= 0.90 + 0.10 * (1 + yNorm);
      }
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      // Front-facing outward (+Z)
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Stylized sculpted 3D hand with palm, thumb, and curved fingers (guaranteed outward normals!).
 */
function buildStylizedHand(skinMat, isRight = true, scale = 1.0) {
  const grp = new THREE.Group();
  const s = scale;
  const side = isRight ? 1 : -1;

  const palmGeom = new THREE.SphereGeometry(0.036 * s, 14, 12);
  palmGeom.scale(1.02, 1.22, 0.54);
  const palm = new THREE.Mesh(palmGeom, skinMat);
  palm.position.set(0, -0.034 * s, 0);
  addInkOutline(palm, 0.0026 * s);
  grp.add(palm);

  const thumbGeom = new THREE.CapsuleGeometry(0.0115 * s, 0.026 * s, 6, 10);
  const thumb = new THREE.Mesh(thumbGeom, skinMat);
  thumb.position.set(-side * 0.030 * s, -0.034 * s, 0.014 * s);
  thumb.rotation.set(0.25, 0, side * 0.48);
  addInkOutline(thumb, 0.0022 * s);
  grp.add(thumb);

  const fingerGroup = new THREE.Group();
  fingerGroup.position.set(0, -0.060 * s, 0.004 * s);
  const fOffsets = [-0.021, -0.007, 0.007, 0.021];
  const fLens = [0.028, 0.034, 0.032, 0.024];
  for (let i = 0; i < 4; i++) {
    const fg = new THREE.CapsuleGeometry(0.008 * s, fLens[i] * s, 5, 8);
    const fm = new THREE.Mesh(fg, skinMat);
    fm.position.set(fOffsets[i] * s, -fLens[i] * 0.5 * s, 0);
    addInkOutline(fm, 0.0018 * s);
    fingerGroup.add(fm);
  }
  fingerGroup.rotation.x = 0.22;
  grp.add(fingerGroup);
  grp.userData.fingers = fingerGroup;
  return grp;
}

/**
 * Generates crisp 1024x1024 tailored cel-shaded clothing canvas textures for torso
 * (tuxedo peak lapels, shirt placket, pockets, gown draping — exact Video 2 cleanliness!).
 */
function buildOutfitTorsoTexture(cfg) {
  const cv = document.createElement("canvas");
  cv.width = 1024;
  cv.height = 1024;
  const ctx = cv.getContext("2d");

  // Note: Three.js LatheGeometry maps u=0..1 around azimuth where phi=0 (+X) -> phi=PI/2 (-Z)?
  // Actually in Three.js LatheGeometry: x = sin(phi)*r, z = cos(phi)*r, so phi=0 -> +Z (FRONT) at u=0 and u=1!
  // Let's rotate the torso mesh by rotation.y = Math.PI so FRONT (+Z) sits squarely at u = 0.5 (x=512)!
  if (cfg.outfit === "tuxedo") {
    ctx.fillStyle = cfg.suitColor || "#262a36";
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle tailored vertical seam lines
    ctx.strokeStyle = "rgba(12, 14, 20, 0.55)";
    ctx.lineWidth = 4;
    for (const sx of [340, 684]) {
      ctx.beginPath();
      ctx.moveTo(sx, 120);
      ctx.lineTo(sx + (sx < 512 ? 12 : -12), 960);
      ctx.stroke();
    }

    // Crisp white V-shirt triangle centered at x = 512
    ctx.fillStyle = cfg.shirtColor || "#f8f7f2";
    ctx.beginPath();
    ctx.moveTo(432, 0);
    ctx.lineTo(592, 0);
    ctx.lineTo(512, 460);
    ctx.closePath();
    ctx.fill();

    // Burgundy silk tie centered cleanly inside V-shirt
    ctx.fillStyle = cfg.tieColor || "#8b1d30";
    ctx.beginPath();
    ctx.moveTo(492, 42);
    ctx.lineTo(532, 42);
    ctx.lineTo(538, 390);
    ctx.lineTo(512, 455);
    ctx.lineTo(486, 390);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#1a131a";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Tie knot & subtle cel highlight
    ctx.fillStyle = "#a8293e";
    ctx.beginPath();
    ctx.moveTo(490, 26);
    ctx.lineTo(534, 26);
    ctx.lineTo(525, 76);
    ctx.lineTo(499, 76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Satin tuxedo lapels (left & right of V-shirt) with sleek cel edge!
    ctx.fillStyle = "#181a24";
    ctx.strokeStyle = "#0e0f15";
    ctx.lineWidth = 6;
    // Left lapel
    ctx.beginPath();
    ctx.moveTo(432, 0);
    ctx.lineTo(368, 175);
    ctx.lineTo(394, 210);
    ctx.lineTo(372, 238);
    ctx.lineTo(512, 475);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right lapel
    ctx.beginPath();
    ctx.moveTo(592, 0);
    ctx.lineTo(656, 175);
    ctx.lineTo(630, 210);
    ctx.lineTo(652, 238);
    ctx.lineTo(512, 475);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Center suit closure line + 2 glossy buttons
    ctx.strokeStyle = "#11131a";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(512, 472);
    ctx.lineTo(512, 1024);
    ctx.stroke();
    for (const by of [550, 700]) {
      ctx.fillStyle = "#3c4252";
      ctx.beginPath();
      ctx.arc(532, by, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Burgundy silk pocket square on wearer's left chest (viewer right, x ~ 615)
    ctx.fillStyle = cfg.tieColor || "#8b1d30";
    ctx.beginPath();
    ctx.moveTo(590, 280);
    ctx.lineTo(616, 252);
    ctx.lineTo(654, 280);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#151720";
    ctx.fillRect(584, 280, 78, 16);
  } else if (cfg.outfit === "chauffeur") {
    // Crisp tailored white chauffeur shirt
    ctx.fillStyle = "#f4f6f9";
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle soft blue-gray cel shirt shading folds
    ctx.fillStyle = "#e4e8f0";
    ctx.fillRect(496, 0, 32, 960);
    ctx.strokeStyle = "#8a94a8";
    ctx.lineWidth = 4;
    ctx.strokeRect(496, 0, 32, 960);

    // Two crisp uniform chest pockets with pointed flaps & buttons
    for (const px of [388, 560]) {
      ctx.fillStyle = "#edf0f5";
      ctx.strokeStyle = "#363c4a";
      ctx.lineWidth = 5;
      ctx.fillRect(px, 235, 78, 104);
      ctx.strokeRect(px, 235, 78, 104);
      // Flap
      ctx.fillStyle = "#f7f9fc";
      ctx.beginPath();
      ctx.moveTo(px - 2, 235);
      ctx.lineTo(px + 80, 235);
      ctx.lineTo(px + 80, 266);
      ctx.lineTo(px + 39, 284);
      ctx.lineTo(px - 2, 266);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2b303d";
      ctx.beginPath();
      ctx.arc(px + 39, 268, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sleek black chauffeur tie centered cleanly at x = 512
    ctx.fillStyle = "#1c1f28";
    ctx.strokeStyle = "#0e1016";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(494, 48);
    ctx.lineTo(530, 48);
    ctx.lineTo(536, 740);
    ctx.lineTo(512, 792);
    ctx.lineTo(488, 740);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Silver tie clip!
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(486, 460, 52, 13);
    ctx.strokeRect(486, 460, 52, 13);

    // Belt band at bottom of torso
    ctx.fillStyle = "#1c202a";
    ctx.fillRect(0, 915, 1024, 109);
    ctx.fillStyle = "#cbd5e1";
    ctx.strokeStyle = "#14161e";
    ctx.lineWidth = 6;
    ctx.fillRect(472, 932, 80, 74);
    ctx.strokeRect(472, 932, 80, 74);
  } else {
    // Draped burgundy/emerald evening gown bodice with crisp V-neckline & silk folds
    ctx.fillStyle = cfg.gownColor || "#841c35";
    ctx.fillRect(0, 0, 1024, 1024);

    // Smooth upper skin V-neckline cleanly drawn onto bodice top!
    ctx.fillStyle = cfg.skin || "#f3cdb7";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1024, 0);
    ctx.lineTo(1024, 175);
    ctx.lineTo(635, 175);
    ctx.quadraticCurveTo(565, 290, 512, 365);
    ctx.quadraticCurveTo(459, 290, 389, 175);
    ctx.lineTo(0, 175);
    ctx.closePath();
    ctx.fill();

    // Gown shoulder straps
    ctx.fillStyle = cfg.gownColor || "#841c35";
    ctx.fillRect(364, 0, 34, 190);
    ctx.fillRect(626, 0, 34, 190);

    // Delicate dark neckline outline
    ctx.strokeStyle = "#2b0d16";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(389, 175);
    ctx.quadraticCurveTo(459, 290, 512, 365);
    ctx.quadraticCurveTo(565, 290, 635, 175);
    ctx.stroke();

    // Gleaming pearl necklace resting cleanly on collarbone above V-neck!
    for (let i = 0; i < 15; i++) {
      const t = i / 14;
      const px = 428 + t * 168;
      const arch = Math.sin(t * Math.PI);
      const py = 74 + arch * 78;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#2a2028";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(px, py, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#d8dce6";
      ctx.beginPath();
      ctx.arc(px + 2.5, py + 3, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft silk drape folds across bodice
    ctx.strokeStyle = "rgba(45, 8, 20, 0.45)";
    ctx.lineWidth = 6;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(360, 420 + i * 75);
      ctx.quadraticCurveTo(512, 515 + i * 65, 670, 385 + i * 72);
      ctx.stroke();
    }
    // Satin highlight sheen
    ctx.strokeStyle = "rgba(255, 185, 200, 0.25)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(395, 455);
    ctx.quadraticCurveTo(512, 540, 640, 425);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Dynamic 1024x1024 Cel-Shaded Anime/Webtoon Drama Face Renderer (Video 2 Style!).
 * Tightly proportioned for big, unmistakable, readable drama expressions on 9:16 mobile.
 */
function drawCelDramaFace(ctx, cfg, state) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.clearRect(0, 0, W, H);

  const expr = state.expression || "stoic_calm";
  const blink = Math.max(0, Math.min(1, state.blink || 0));
  const mouthOpen = Math.max(0, Math.min(1, state.mouthOpen || 0));
  const gazeX = (state.gazeX || 0) * 18;
  const gazeY = (state.gazeY || 0) * 12;

  const isFemale = cfg.gender === "female";
  const isOlder = cfg.age === "older";
  const irisColor = cfg.irisColor || "#3c231c";
  const irisGlow = cfg.irisGlow || "#9c6242";
  const browColor = cfg.browColor || "#221a20";
  const lipColor = cfg.lipColor || (isFemale ? "#b43c52" : "#b86b5e");

  // 1. Feathered anime thriller dread shadow (zero sharp edges on temples!)
  if (expr === "pale_panic" || expr === "shock_freeze" || expr === "cold_focused" || expr === "tears_regret") {
    const grad = ctx.createRadialGradient(512, 180, 60, 512, 260, 440);
    if (expr === "pale_panic") {
      grad.addColorStop(0, "rgba(74, 84, 152, 0.52)");
      grad.addColorStop(0.65, "rgba(105, 118, 178, 0.20)");
      grad.addColorStop(1, "rgba(105, 118, 178, 0)");
    } else if (expr === "shock_freeze") {
      grad.addColorStop(0, "rgba(24, 34, 68, 0.66)");
      grad.addColorStop(0.65, "rgba(38, 52, 92, 0.26)");
      grad.addColorStop(1, "rgba(38, 52, 92, 0)");
    } else if (expr === "tears_regret") {
      grad.addColorStop(0, "rgba(36, 48, 92, 0.46)");
      grad.addColorStop(0.65, "rgba(56, 72, 120, 0.16)");
      grad.addColorStop(1, "rgba(56, 72, 120, 0)");
    } else {
      grad.addColorStop(0, "rgba(26, 20, 48, 0.36)");
      grad.addColorStop(0.68, "rgba(26, 20, 48, 0.12)");
      grad.addColorStop(1, "rgba(26, 20, 48, 0)");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 620);
  }

  // Soft anime cheek blush (matches Video 2 warm skin vitality)
  if (expr !== "pale_panic" && expr !== "shock_freeze") {
    const blushAlpha = (expr === "fake_cry" || expr === "tears_regret")
      ? 0.34
      : (isFemale ? 0.28 : 0.16);
    for (const sx of [235, 789]) {
      const g = ctx.createRadialGradient(sx, 635, 10, sx, 635, 105);
      g.addColorStop(0, `rgba(238, 118, 112, ${blushAlpha})`);
      g.addColorStop(1, "rgba(238, 118, 112, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, 635, 105, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Mature character cheek & brow lines (Pak Wijaya)
  if (isOlder) {
    ctx.strokeStyle = "rgba(110, 64, 48, 0.48)";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(512 + side * 105, 675);
      ctx.quadraticCurveTo(512 + side * 145, 735, 512 + side * 135, 815);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(512 + side * 116, 588);
      ctx.quadraticCurveTo(512 + side * 195, 610, 512 + side * 272, 582);
      ctx.stroke();
      ctx.lineWidth = 5;
    }
    if (expr === "arrogant_shout" || expr === "shock_freeze" || expr === "cold_glare" || expr === "tears_regret") {
      ctx.strokeStyle = "rgba(86, 46, 36, 0.65)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(490, 325);
      ctx.lineTo(496, 392);
      ctx.moveTo(534, 325);
      ctx.lineTo(528, 392);
      ctx.stroke();
    }
  }

  // 2. LARGE GLOSSY VIDEO-2 ANIME EYES! (Big charismatic focal point!)
  const eyeY = 492;
  const eyeOffset = 204;
  const eyeW = isFemale ? 236 : (isOlder ? 204 : 230);
  let eyeH = isFemale ? 182 : (isOlder ? 132 : 172);

  if (expr === "shock_freeze" || expr === "pale_panic") eyeH *= 1.18;
  else if (expr === "cold_focused" || expr === "cold_glare" || expr === "disgust_glare") eyeH *= 0.78;
  else if (expr === "smug_smirk" || expr === "elegant_smirk") eyeH *= 0.88;
  else if (expr === "arrogant_shout") eyeH *= 0.88;
  else if (expr === "rain_sorrow") eyeH *= 0.84;
  else if (expr === "fake_cry" || expr === "tears_regret") eyeH *= 0.94;

  const openRatio = Math.max(0.05, 1.0 - blink * 0.95);
  const curEyeH = eyeH * openRatio;

  for (const side of [-1, 1]) {
    const cx = 512 + side * eyeOffset;
    ctx.save();

    if (blink > 0.82) {
      ctx.strokeStyle = "#191218";
      ctx.lineWidth = isFemale ? 16 : 13;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - eyeW * 0.52, eyeY + 8);
      ctx.quadraticCurveTo(cx, eyeY + 32, cx + eyeW * 0.52, eyeY + 6);
      ctx.stroke();
      ctx.restore();
      continue;
    }

    if (expr === "laugh_mock") {
      // Iconic anime/Video-2 squinting laughing ^ ^ eyes!
      ctx.strokeStyle = "#191218";
      ctx.lineWidth = isFemale ? 18 : 16;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - eyeW * 0.50, eyeY + 18);
      ctx.quadraticCurveTo(cx, eyeY - 46, cx + eyeW * 0.50, eyeY + 18);
      ctx.stroke();
      // Subtle under-eye cheek squint crease
      ctx.strokeStyle = "rgba(120, 72, 58, 0.55)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx - eyeW * 0.36, eyeY + 46);
      ctx.quadraticCurveTo(cx, eyeY + 28, cx + eyeW * 0.36, eyeY + 46);
      ctx.stroke();
      ctx.restore();
      continue;
    }

    // Sclera curve
    ctx.beginPath();
    ctx.moveTo(cx - eyeW * 0.52, eyeY + 6);
    ctx.quadraticCurveTo(cx, eyeY - curEyeH * 0.92, cx + eyeW * 0.52, eyeY + 4);
    ctx.quadraticCurveTo(cx, eyeY + curEyeH * 0.78, cx - eyeW * 0.52, eyeY + 6);
    ctx.closePath();

    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.save();
    ctx.clip();

    // Soft cool shadow at top of sclera
    const sclGrad = ctx.createLinearGradient(0, eyeY - curEyeH, 0, eyeY + curEyeH * 0.15);
    sclGrad.addColorStop(0, "rgba(155, 168, 205, 0.45)");
    sclGrad.addColorStop(0.6, "rgba(155, 168, 205, 0)");
    ctx.fillStyle = sclGrad;
    ctx.fillRect(cx - eyeW, eyeY - curEyeH, eyeW * 2, curEyeH * 2);

    // Iris (shrinks sharply in shock/panic!)
    const pupilScale = expr === "shock_freeze" ? 0.52 : (expr === "pale_panic" ? 0.58 : 1.0);
    const irisRx = (isFemale ? 72 : 66) * pupilScale;
    const irisRy = (isFemale ? 84 : 76) * pupilScale;
    const ix = cx + gazeX;
    const iy = eyeY + 4 + gazeY;

    const ig = ctx.createLinearGradient(ix, iy - irisRy, ix, iy + irisRy);
    ig.addColorStop(0, "#160d12");
    ig.addColorStop(0.45, irisColor);
    ig.addColorStop(0.88, irisGlow);
    ig.addColorStop(1, irisColor);
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.ellipse(ix, iy, irisRx, irisRy, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#180f14";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Deep glossy pupil
    ctx.fillStyle = "#0d070b";
    ctx.beginPath();
    ctx.ellipse(ix, iy + 3, irisRx * 0.48, irisRy * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Signature Video-2 glossy dual sparkle catchlights!
    if (expr !== "shock_freeze") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(ix - irisRx * 0.34, iy - irisRy * 0.34, irisRx * 0.30, irisRy * 0.25, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ix + irisRx * 0.32, iy + irisRy * 0.30, irisRx * 0.16, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.beginPath();
      ctx.arc(ix - irisRx * 0.26, iy - irisRy * 0.26, irisRx * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shimmering watery tear pool brimming along lower rim for fake_cry / tears_regret / rain_sorrow!
    if (expr === "fake_cry" || expr === "tears_regret" || expr === "rain_sorrow") {
      const tearAlpha = expr === "rain_sorrow" ? 0.52 : 0.86;
      ctx.fillStyle = `rgba(210, 244, 255, ${tearAlpha})`;
      ctx.beginPath();
      ctx.ellipse(cx, eyeY + curEyeH * 0.42, eyeW * 0.44, curEyeH * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(cx - side * 22, eyeY + curEyeH * 0.34, 22, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore(); // end clip

    // Thick expressive upper eyelash line
    ctx.strokeStyle = "#181016";
    ctx.lineWidth = isFemale ? 20 : 16;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - eyeW * 0.54, eyeY + 6);
    ctx.quadraticCurveTo(cx, eyeY - curEyeH * 0.94, cx + eyeW * 0.54, eyeY + 4);
    ctx.stroke();

    if (isFemale) {
      const outerX = cx + side * eyeW * 0.52;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(outerX, eyeY + 4);
      ctx.lineTo(outerX + side * 26, eyeY - 16);
      ctx.stroke();
    }

    // Crisp lower lash line
    ctx.strokeStyle = (expr === "tears_regret" || expr === "fake_cry")
      ? "rgba(180, 68, 86, 0.85)"
      : "rgba(35, 22, 28, 0.78)";
    ctx.lineWidth = (expr === "tears_regret" || expr === "fake_cry") ? 8 : 6;
    ctx.beginPath();
    ctx.moveTo(cx - eyeW * 0.40, eyeY + curEyeH * 0.46);
    ctx.quadraticCurveTo(cx, eyeY + curEyeH * 0.72, cx + eyeW * 0.40, eyeY + curEyeH * 0.46);
    ctx.stroke();

    // Eyelid fold line
    ctx.strokeStyle = "rgba(96, 56, 46, 0.65)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - eyeW * 0.42, eyeY - curEyeH * 0.80 - 16);
    ctx.quadraticCurveTo(cx, eyeY - curEyeH * 1.06 - 18, cx + eyeW * 0.42, eyeY - curEyeH * 0.80 - 16);
    ctx.stroke();

    ctx.restore();
  }

  // 3. EXPRESSIVE EYEBROWS (clear & readable right above eyes, well below hairline!)
  for (const side of [-1, 1]) {
    const cx = 512 + side * eyeOffset;
    const bxInner = cx - side * 82;
    const bxOuter = cx + side * 92;
    let yIn = 315;
    let yMid = 294;
    let yOut = 312;

    if (expr === "arrogant_shout" || expr === "cold_glare" || expr === "disgust_glare") {
      yIn = 354; yMid = 316; yOut = 286;
    } else if (expr === "cold_focused") {
      yIn = 342; yMid = 312; yOut = 298;
    } else if (expr === "pale_panic" || expr === "uneasy_glance") {
      yIn = 278; yMid = 304; yOut = 338;
    } else if (expr === "fake_cry" || expr === "tears_regret") {
      yIn = 258; yMid = 296; yOut = 350;
    } else if (expr === "rain_sorrow") {
      yIn = 282; yMid = 302; yOut = 332;
    } else if (expr === "shock_freeze") {
      yIn = 256; yMid = 248; yOut = 284;
    } else if (expr === "smug_smirk" || expr === "elegant_smirk") {
      if (side === 1) { yIn = 324; yMid = 280; yOut = 296; }
      else { yIn = 334; yMid = 314; yOut = 318; }
    } else if (expr === "subtle_smile") {
      yIn = 308; yMid = 288; yOut = 306;
    }

    ctx.strokeStyle = browColor;
    ctx.lineWidth = isFemale ? 15 : (isOlder ? 26 : 22);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bxInner, yIn);
    ctx.quadraticCurveTo(cx, yMid, bxOuter, yOut);
    ctx.stroke();

    if (isOlder) {
      ctx.strokeStyle = "rgba(220, 226, 236, 0.58)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx - side * 14, yMid + 2);
      ctx.lineTo(bxOuter - side * 16, yOut - 1);
      ctx.stroke();
    }
  }

  // 4. REFINED ANIME NOSE
  ctx.fillStyle = "rgba(132, 78, 58, 0.36)";
  ctx.beginPath();
  ctx.moveTo(510, 550);
  ctx.lineTo(494, 656);
  ctx.lineTo(524, 662);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(70, 40, 32, 0.78)";
  ctx.lineWidth = 5.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(496, 656);
  ctx.quadraticCurveTo(512, 668, 526, 658);
  ctx.stroke();

  // Distinguished graying mustache (Pak Wijaya)
  if (cfg.mustache) {
    ctx.fillStyle = "#3c3b44";
    ctx.beginPath();
    ctx.moveTo(512, 704);
    ctx.quadraticCurveTo(454, 700, 404, 742);
    ctx.quadraticCurveTo(440, 760, 512, 746);
    ctx.quadraticCurveTo(584, 760, 620, 742);
    ctx.quadraticCurveTo(570, 700, 512, 704);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#1a161e";
    ctx.lineWidth = 5.5;
    ctx.stroke();
    ctx.strokeStyle = "rgba(224, 230, 240, 0.68)";
    ctx.lineWidth = 4.5;
    for (const dx of [-64, -32, 26, 58]) {
      ctx.beginPath();
      ctx.moveTo(512 + dx, 714);
      ctx.lineTo(512 + dx * 1.15, 742);
      ctx.stroke();
    }
  }

  // 5. EXPRESSIVE MOUTH + REAL-TIME LIP-SYNC
  const my = cfg.mustache ? 798 : 782;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (mouthOpen > 0.14 || expr === "arrogant_shout" || expr === "laugh_mock") {
    const isLaugh = expr === "laugh_mock";
    const openH = isLaugh
      ? 68
      : Math.max(24, (expr === "arrogant_shout" ? 72 : 56) * Math.max(0.55, mouthOpen));
    const openW = isLaugh
      ? 106
      : (expr === "arrogant_shout" ? 105 : (expr === "pale_panic" || expr === "tears_regret" ? 74 : 78));

    ctx.fillStyle = isLaugh ? "#7c1d30" : "#5c1a27";
    ctx.beginPath();
    ctx.moveTo(512 - openW, my - 10);
    ctx.quadraticCurveTo(512, my - (isLaugh ? 2 : (expr === "arrogant_shout" ? 28 : 16)), 512 + openW, my - 10);
    ctx.quadraticCurveTo(512, my + openH + (isLaugh ? 14 : 0), 512 - openW, my - 10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(512 - openW * 0.78, my - 12, openW * 1.56, Math.min(26, openH * 0.40));

    ctx.fillStyle = "#e06277";
    ctx.beginPath();
    ctx.ellipse(512, my + openH * 0.50, openW * 0.52, openH * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#1b1117";
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(512 - openW, my - 10);
    ctx.quadraticCurveTo(512, my - (isLaugh ? 2 : (expr === "arrogant_shout" ? 28 : 16)), 512 + openW, my - 10);
    ctx.quadraticCurveTo(512, my + openH + (isLaugh ? 14 : 0), 512 - openW, my - 10);
    ctx.closePath();
    ctx.stroke();
  } else {
    ctx.strokeStyle = "#20131a";
    ctx.lineWidth = isFemale ? 8.5 : 9.5;
    ctx.beginPath();
    if (expr === "subtle_smile" || expr === "elegant_smirk") {
      ctx.moveTo(436, my - 4);
      ctx.quadraticCurveTo(512, my + 34, 592, my - 12);
    } else if (expr === "smug_smirk") {
      ctx.moveTo(448, my + 10);
      ctx.quadraticCurveTo(520, my + 16, 598, my - 24);
    } else if (expr === "shock_freeze") {
      ctx.fillStyle = "#521a25";
      ctx.ellipse(512, my + 10, 38, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === "tears_regret" || expr === "fake_cry") {
      // Quivering heartbroken sobbing frown
      ctx.moveTo(442, my + 24);
      ctx.quadraticCurveTo(512, my - 18, 582, my + 24);
    } else if (expr === "pale_panic" || expr === "uneasy_glance" || expr === "disgust_glare") {
      ctx.moveTo(446, my + 16);
      ctx.quadraticCurveTo(512, my - 12, 578, my + 20);
    } else if (expr === "rain_sorrow") {
      ctx.moveTo(454, my + 10);
      ctx.quadraticCurveTo(512, my - 2, 570, my + 10);
    } else {
      ctx.moveTo(446, my + 4);
      ctx.quadraticCurveTo(512, my + 12, 578, my + 2);
    }
    if (expr !== "shock_freeze") ctx.stroke();

    if (isFemale && expr !== "shock_freeze") {
      ctx.fillStyle = expr === "pale_panic" ? "rgba(182, 128, 144, 0.52)" : lipColor;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.ellipse(512, my + 16, 48, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;
    }
  }

  // 6. Cold anime sweat drop on temple during pale_panic!
  if (expr === "pale_panic") {
    ctx.save();
    ctx.translate(820, 360);
    ctx.fillStyle = "#d9f4ff";
    ctx.strokeStyle = "#3a6ea5";
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.bezierCurveTo(30, 4, 34, 36, 0, 48);
    ctx.bezierCurveTo(-34, 36, -30, 4, 0, -48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-8, 12, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 7. Glistening Anime Tear Streams & Falling Droplets for fake_cry & tears_regret!
  if (expr === "fake_cry" || expr === "tears_regret") {
    const isHeavy = expr === "tears_regret";
    for (const side of [-1, 1]) {
      const tx = 512 + side * (eyeOffset - 36);
      const ty0 = eyeY + curEyeH * 0.45;
      const streamLen = isHeavy ? 215 : 155;

      // Translucent shimmering tear stream down cheek
      const tg = ctx.createLinearGradient(tx, ty0, tx + side * 14, ty0 + streamLen);
      tg.addColorStop(0, "rgba(224, 246, 255, 0.92)");
      tg.addColorStop(0.7, "rgba(180, 232, 255, 0.72)");
      tg.addColorStop(1, "rgba(180, 232, 255, 0.15)");
      ctx.strokeStyle = tg;
      ctx.lineWidth = isHeavy ? 18 : 13;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tx, ty0);
      ctx.quadraticCurveTo(tx + side * 8, ty0 + streamLen * 0.55, tx + side * 16, ty0 + streamLen);
      ctx.stroke();

      // Glossy tear droplet bead at cheek
      ctx.save();
      ctx.translate(tx + side * 16, ty0 + streamLen - 18);
      ctx.fillStyle = "#e0f7ff";
      ctx.strokeStyle = "#4b86b4";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.bezierCurveTo(18, 4, 18, 22, 0, 26);
      ctx.bezierCurveTo(-18, 22, -18, 4, 0, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-5, 6, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

/**
 * Builds sculpted non-blocky cel-shaded anime hair strictly framed ABOVE the forehead/brows!
 * Zero face obstruction, glossy hair highlight arc, clean dark ink outline.
 */
function buildSculptedHair(style, hairColor, accentColor = null) {
  const grp = new THREE.Group();
  const hairMat = createCelMaterial(hairColor, { bands: 3 });
  const accentMat = accentColor ? createCelMaterial(accentColor, { bands: 3 }) : null;
  const shineMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.18,
  });

  // Top & back hair dome fitted snugly to sleeker oval head
  const capGeom = new THREE.SphereGeometry(0.156, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.58);
  capGeom.scale(1.01, 1.12, 1.05);
  const cap = new THREE.Mesh(capGeom, hairMat);
  cap.position.set(0, 0.036, -0.020);
  cap.rotation.x = -0.46; // sits cleanly right at upper forehead hairline
  addInkOutline(cap, 0.0036);
  grp.add(cap);

  // Glossy anime hair halo highlight band across upper crown
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.0085, 6, 22, Math.PI * 0.72), shineMat);
  halo.position.set(0, 0.130, 0.044);
  halo.rotation.set(1.22, 0, -Math.PI * 0.86);
  grp.add(halo);

  // Back nape volume (covers back of head smoothly from 3/4 & rear views)
  const backGeom = new THREE.SphereGeometry(0.145, 22, 16);
  backGeom.scale(0.98, 1.06, 0.86);
  const back = new THREE.Mesh(backGeom, hairMat);
  back.position.set(0, -0.006, -0.056);
  addInkOutline(back, 0.0036);
  grp.add(back);

  const addLock = (pts, rStart, rEnd, mat = hairMat) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const segs = 14;
    const radSegs = 10;
    const g = new THREE.TubeGeometry(curve, segs, rStart, radSegs, false);
    const pos = g.attributes.position;
    const center = new THREE.Vector3();
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      curve.getPointAt(t, center);
      const scale = 1 - (1 - rEnd / rStart) * Math.pow(t, 1.25);
      for (let j = 0; j <= radSegs; j++) {
        const idx = i * (radSegs + 1) + j;
        pos.setXYZ(
          idx,
          center.x + (pos.getX(idx) - center.x) * scale,
          center.y + (pos.getY(idx) - center.y) * scale,
          center.z + (pos.getZ(idx) - center.z) * scale
        );
      }
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat);
    addInkOutline(m, 0.0026);
    grp.add(m);
  };

  if (style === "wijaya_swept") {
    // Sleek regal aristocratic swept waves (like Panel B — low smooth pompadour, NOT spiky!)
    addLock([[-0.08, 0.118, 0.105], [-0.075, 0.172, 0.055], [-0.055, 0.165, -0.07]], 0.044, 0.022);
    addLock([[-0.02, 0.125, 0.112], [-0.01, 0.184, 0.060], [0.00, 0.172, -0.08]], 0.048, 0.024);
    addLock([[0.045, 0.122, 0.110], [0.055, 0.178, 0.052], [0.055, 0.162, -0.08]], 0.046, 0.022);
    addLock([[0.095, 0.110, 0.092], [0.112, 0.150, 0.025], [0.098, 0.128, -0.08]], 0.038, 0.020);
    // Side-parted wave tuck at left forehead
    addLock([[-0.02, 0.132, 0.108], [-0.088, 0.112, 0.112], [-0.132, 0.062, 0.082]], 0.032, 0.012);
    // Silver graying temple streaks (signature Pak Wijaya!)
    const tMat = accentMat || hairMat;
    addLock([[-0.132, 0.075, 0.055], [-0.150, 0.048, -0.018], [-0.125, 0.012, -0.095]], 0.025, 0.014, tMat);
    addLock([[0.132, 0.075, 0.055], [0.150, 0.048, -0.018], [0.125, 0.012, -0.095]], 0.025, 0.014, tMat);
  } else if (style === "bagas_parted") {
    // Iconic Video-2 Galang sleek parted curtain bangs framing forehead down just above brows!
    addLock([[0.005, 0.175, 0.055], [-0.048, 0.140, 0.130], [-0.108, 0.066, 0.118]], 0.045, 0.011);
    addLock([[-0.012, 0.172, 0.062], [-0.032, 0.122, 0.136], [-0.062, 0.058, 0.136]], 0.036, 0.009);
    addLock([[0.012, 0.178, 0.058], [0.045, 0.136, 0.136], [0.078, 0.062, 0.132]], 0.044, 0.010);
    addLock([[0.035, 0.172, 0.052], [0.092, 0.130, 0.122], [0.128, 0.056, 0.098]], 0.042, 0.011);
    // Clean sideburn locks framing ears
    addLock([[-0.095, 0.145, 0.03], [-0.138, 0.082, 0.074], [-0.140, 0.005, 0.042]], 0.028, 0.009);
    addLock([[0.098, 0.142, 0.03], [0.140, 0.080, 0.070], [0.142, 0.005, 0.040]], 0.028, 0.009);
  } else if (style === "clara_bun") {
    // Sleek dark evening updo chignon bun + graceful sweeping side-parted bangs framing forehead!
    const bunGeom = new THREE.SphereGeometry(0.092, 22, 18);
    bunGeom.scale(1.06, 0.94, 0.96);
    const bun = new THREE.Mesh(bunGeom, hairMat);
    bun.position.set(0, 0.052, -0.170);
    addInkOutline(bun, 0.0036);
    grp.add(bun);

    const pinMat = createCelMaterial(0xfacc15, { bands: 3 });
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.18, 8), pinMat);
    pin.position.set(0, 0.086, -0.168);
    pin.rotation.z = 1.24;
    addInkOutline(pin, 0.0016);
    grp.add(pin);

    // Sweeping glamorous side-parted bangs framing forehead gracefully (eyes 100% open!)
    addLock([[0.020, 0.175, 0.062], [-0.042, 0.140, 0.130], [-0.106, 0.072, 0.118], [-0.136, -0.015, 0.062]], 0.042, 0.010);
    addLock([[-0.015, 0.168, 0.070], [-0.068, 0.118, 0.128], [-0.124, 0.048, 0.105]], 0.032, 0.008);
    addLock([[0.024, 0.175, 0.062], [0.082, 0.136, 0.124], [0.134, 0.064, 0.098], [0.138, -0.018, 0.055]], 0.040, 0.010);
    addLock([[-0.075, 0.155, 0.01], [-0.144, 0.088, 0.01], [-0.140, 0.028, -0.095]], 0.032, 0.015);
    addLock([[0.075, 0.155, 0.01], [0.144, 0.088, 0.01], [0.140, 0.028, -0.095]], 0.032, 0.015);
  } else if (style === "rendra_slick") {
    // Sleek scheming slicked-back executive hair with one razor-sharp side lock framing forehead!
    addLock([[-0.075, 0.130, 0.098], [-0.058, 0.180, 0.042], [-0.045, 0.166, -0.08]], 0.042, 0.020);
    addLock([[-0.010, 0.138, 0.104], [0.005, 0.186, 0.048], [0.010, 0.172, -0.085]], 0.046, 0.022);
    addLock([[0.058, 0.132, 0.096], [0.075, 0.174, 0.040], [0.070, 0.158, -0.08]], 0.042, 0.020);
    // Razor-sharp asymmetric front lock sweeping cleanly above right brow
    addLock([[0.052, 0.162, 0.086], [0.098, 0.128, 0.128], [0.128, 0.068, 0.106]], 0.030, 0.009);
    // Crisp trimmed sideburns
    addLock([[-0.118, 0.085, 0.045], [-0.142, 0.032, 0.025], [-0.132, -0.018, 0.005]], 0.022, 0.008);
    addLock([[0.118, 0.085, 0.045], [0.142, 0.032, 0.025], [0.132, -0.018, 0.005]], 0.022, 0.008);
  } else {
    addLock([[0.00, 0.17, 0.06], [-0.07, 0.13, 0.125], [-0.125, 0.06, 0.095]], 0.038, 0.011);
    addLock([[0.01, 0.17, 0.06], [0.08, 0.13, 0.125], [0.125, 0.06, 0.095]], 0.038, 0.011);
    if (style === "guest_bob") {
      addLock([[-0.13, 0.075, 0.04], [-0.150, -0.04, 0.03], [-0.12, -0.14, 0.01]], 0.038, 0.016);
      addLock([[0.13, 0.075, 0.04], [0.150, -0.04, 0.03], [0.12, -0.14, 0.01]], 0.038, 0.016);
    }
  }

  return grp;
}

/**
 * CharacterCelDrama3D — Non-Blocky 3D Cel-Shaded Drama Character (Vibe Video 2).
 */
export class CharacterCelDrama3D {
  constructor(presetName = "bagas", overrides = {}) {
    const PRESETS = {
      wijaya: {
        name: "Pak Wijaya",
        gender: "male",
        age: "older",
        height: 1.80,
        skin: "#eabfa0",
        hairStyle: "wijaya_swept",
        hairColor: "#404252",
        hairAccent: "#d4dbe6",
        irisColor: "#3d261c",
        irisGlow: "#8c5f42",
        browColor: "#2d2d38",
        mustache: true,
        outfit: "tuxedo",
        suitColor: "#2b303f",
        shirtColor: "#faf9f5",
        tieColor: "#921e32",
        pantsColor: "#222634",
        shoeColor: "#1b1c24",
        defaultExpr: "arrogant_shout",
      },
      bagas: {
        name: "Bagas",
        gender: "male",
        age: "young",
        height: 1.77,
        skin: "#f2cbb0",
        hairStyle: "bagas_parted",
        hairColor: "#312b38",
        hairAccent: null,
        irisColor: "#2f1e18",
        irisGlow: "#996444",
        browColor: "#221c26",
        mustache: false,
        outfit: "chauffeur",
        suitColor: "#f4f6f9",
        shirtColor: "#f4f6f9",
        tieColor: "#1e222d",
        pantsColor: "#262c3a",
        shoeColor: "#1b1d24",
        defaultExpr: "stoic_calm",
      },
      clara: {
        name: "Bu Clara",
        gender: "female",
        age: "young",
        height: 1.69,
        skin: "#f8d8c4",
        hairStyle: "clara_bun",
        hairColor: "#3a2932",
        hairAccent: null,
        irisColor: "#341e22",
        irisGlow: "#9e5c52",
        browColor: "#2e2128",
        lipColor: "#b8364e",
        mustache: false,
        outfit: "gown",
        gownColor: "#8c1d38",
        gownAccent: "#5e1125",
        shoeColor: "#461220",
        defaultExpr: "elegant_smirk",
      },
      rendra: {
        name: "Rendra",
        gender: "male",
        age: "young",
        height: 1.79,
        skin: "#ecc3a7",
        hairStyle: "rendra_slick",
        hairColor: "#26242f",
        hairAccent: "#64748b",
        irisColor: "#1e3a3a",
        irisGlow: "#4d8b80",
        browColor: "#1e1c26",
        mustache: false,
        glasses: true,
        outfit: "tuxedo",
        suitColor: "#4d5566",
        shirtColor: "#f8fafc",
        tieColor: "#14532d",
        pantsColor: "#3b4150",
        shoeColor: "#181a22",
        defaultExpr: "smug_smirk",
      },
      guest_male: {
        name: "Tamu Pria",
        gender: "male",
        age: "young",
        height: 1.74,
        skin: "#edc4a6",
        hairStyle: "bagas_parted",
        hairColor: "#2d2630",
        irisColor: "#33221c",
        irisGlow: "#7d543e",
        outfit: "tuxedo",
        suitColor: "#2c3854",
        shirtColor: "#f5f6f8",
        tieColor: "#475569",
        pantsColor: "#212b42",
        shoeColor: "#1a1c24",
        defaultExpr: "stoic_calm",
      },
      guest_female: {
        name: "Tamu Wanita",
        gender: "female",
        age: "young",
        height: 1.66,
        skin: "#f6d5c0",
        hairStyle: "guest_bob",
        hairColor: "#36272c",
        irisColor: "#38221e",
        irisGlow: "#8a5646",
        outfit: "gown",
        gownColor: "#215c64",
        gownAccent: "#164046",
        shoeColor: "#1f2a33",
        defaultExpr: "stoic_calm",
      },
    };

    this.cfg = { ...(PRESETS[presetName] || PRESETS.bagas), ...overrides };
    this.group = new THREE.Group();
    this.group.name = "CelDrama_" + (this.cfg.name || presetName);

    this.faceState = {
      expression: this.cfg.defaultExpr || "stoic_calm",
      blink: 0,
      mouthOpen: 0,
      gazeX: 0,
      gazeY: 0,
    };
    this._lastFaceKey = "";

    this.faceCanvas = document.createElement("canvas");
    this.faceCanvas.width = 1024;
    this.faceCanvas.height = 1024;
    this.faceCtx = this.faceCanvas.getContext("2d");
    this.faceTex = new THREE.CanvasTexture(this.faceCanvas);
    this.faceTex.colorSpace = THREE.SRGBColorSpace;
    this.faceTex.anisotropy = 4;

    this._buildRig();
    this._updateFaceTexture(true);

    const scaleY = (this.cfg.height || 1.76) / 1.76;
    this.group.scale.setScalar(scaleY);
  }

  _buildRig() {
    const c = this.cfg;
    const isFemale = c.gender === "female";
    const skinMat = createCelMaterial(c.skin, { bands: 3 });

    // Root pelvis (y = 0.86m)
    this.pelvis = new THREE.Group();
    this.pelvis.position.set(0, 0.86, 0);
    this.group.add(this.pelvis);

    // ===== TORSO & TAILORED CEL-TEXTURED WARDROBE =====
    this.torso = new THREE.Group();
    this.torso.position.set(0, 0.03, 0);
    this.pelvis.add(this.torso);

    const torsoTex = buildOutfitTorsoTexture(c);
    const torsoMat = createCelMaterial(0xffffff, { bands: 3, map: torsoTex });

    if (c.outfit === "gown") {
      const gownMat = createCelMaterial(c.gownColor, { bands: 3 });
      const darkGownMat = createCelMaterial(c.gownAccent || "#560e1f", { bands: 3 });

      const bodiceG = buildLatheOutward([
        [0.132, -0.02],
        [0.106, 0.14],
        [0.136, 0.30],
        [0.146, 0.43],
        [0.064, 0.495],
      ], 28);
      bodiceG.scale(1.06, 1.0, 0.70);
      const bodice = new THREE.Mesh(bodiceG, torsoMat);
      // Rotate Y by PI so Lathe seam sits at back (-Z) and u=0.5 sits squarely at FRONT (+Z)!
      bodice.rotation.y = Math.PI;
      bodice.castShadow = true;
      addInkOutline(bodice, 0.0042);
      this.torso.add(bodice);

      // Draped waist belt accent
      const sash = new THREE.Mesh(new THREE.TorusGeometry(0.114, 0.015, 10, 24), darkGownMat);
      sash.scale.set(1.05, 0.72, 1.0);
      sash.rotation.x = Math.PI * 0.5 + 0.10;
      sash.position.set(0, 0.142, 0);
      addInkOutline(sash, 0.0024);
      this.torso.add(sash);

      // Pearl necklace resting cleanly on Bu Clara's collarbone!
      const pearlMat = createCelMaterial(0xffffff, { bands: 3 });
      for (let i = 0; i < 15; i++) {
        const ang = -Math.PI * 0.44 + (i / 14) * Math.PI * 0.88;
        const px = Math.sin(ang) * 0.070;
        const pz = Math.cos(ang) * 0.072 + 0.014;
        const py = 0.456 - Math.cos(ang) * 0.026;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), pearlMat);
        p.position.set(px, py, pz);
        addInkOutline(p, 0.0014);
        this.torso.add(p);
      }

      // Flowing floor-length sculpted evening skirt (built bottom-to-top = outward normals!)
      const skirtG = buildLatheOutward([
        [0.242, -0.82],
        [0.210, -0.50],
        [0.172, -0.20],
        [0.136, 0.04],
      ], 28);
      skirtG.scale(1.05, 1.0, 0.76);
      const skirt = new THREE.Mesh(skirtG, gownMat);
      skirt.castShadow = true;
      addInkOutline(skirt, 0.0045);
      this.pelvis.add(skirt);
    } else {
      const torsoG = buildLatheOutward([
        [0.146, -0.02],
        [0.142, 0.14],
        [0.174, 0.35],
        [0.194, 0.455],
        [0.072, 0.505],
      ], 28);
      torsoG.scale(1.06, 1.0, 0.65);
      const torsoMesh = new THREE.Mesh(torsoG, torsoMat);
      torsoMesh.rotation.y = Math.PI;
      torsoMesh.castShadow = true;
      addInkOutline(torsoMesh, 0.0044);
      this.torso.add(torsoMesh);

      // Crisp folded shirt collar around neck base
      const collarMat = createCelMaterial(c.shirtColor || "#f8f9fa", { bands: 3 });
      const collarG = buildLatheOutward([
        [0.078, 0.482],
        [0.068, 0.528],
      ], 20);
      const collar = new THREE.Mesh(collarG, collarMat);
      addInkOutline(collar, 0.0024);
      this.torso.add(collar);

      if (c.outfit === "chauffeur") {
        // Dark chauffeur epaulets with gold bars
        const epMat = createCelMaterial("#202430", { bands: 3 });
        const goldMat = createCelMaterial("#facc15", { bands: 3 });
        for (const side of [-1, 1]) {
          const ep = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.013, 0.038), epMat);
          ep.position.set(side * 0.136, 0.478, 0.0);
          ep.rotation.z = -side * 0.22;
          addInkOutline(ep, 0.002);
          this.torso.add(ep);
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.015, 0.040), goldMat);
          bar.position.set(side * 0.158, 0.474, 0.0);
          bar.rotation.z = -side * 0.22;
          this.torso.add(bar);
        }
      }

      // Seamless pelvis/hips bridge (zero gap between belt and legs!)
      const hipBridgeColor = c.outfit === "tuxedo" ? c.suitColor : c.pantsColor;
      const hipBridgeMat = createCelMaterial(hipBridgeColor, { bands: 3 });
      const hipG = buildLatheOutward([
        [0.156, c.outfit === "tuxedo" ? -0.17 : -0.09],
        [0.152, 0.04],
      ], 24);
      hipG.scale(1.06, 1.0, 0.68);
      const hipMesh = new THREE.Mesh(hipG, hipBridgeMat);
      addInkOutline(hipMesh, 0.004);
      this.pelvis.add(hipMesh);
    }

    // ===== NECK & SCULPTED HEAD (Video 2 Proportions!) =====
    this.neck = new THREE.Group();
    this.neck.position.set(0, 0.495, 0);
    this.torso.add(this.neck);

    const neckGeom = new THREE.CylinderGeometry(isFemale ? 0.042 : 0.050, isFemale ? 0.048 : 0.056, 0.095, 16);
    const neckMesh = new THREE.Mesh(neckGeom, skinMat);
    neckMesh.position.set(0, 0.038, 0);
    addInkOutline(neckMesh, 0.0032);
    this.neck.add(neckMesh);

    const nShadow = new THREE.Mesh(
      new THREE.CylinderGeometry(isFemale ? 0.044 : 0.052, isFemale ? 0.045 : 0.053, 0.026, 16),
      createCelMaterial("#c29379", { bands: 3 })
    );
    nShadow.position.set(0, 0.062, 0.004);
    this.neck.add(nShadow);

    this.head = new THREE.Group();
    this.head.position.set(0, 0.215, 0.008);
    this.neck.add(this.head);

    const rx = isFemale ? 0.135 : 0.144;
    const ry = isFemale ? 0.164 : 0.172;
    const rz = isFemale ? 0.134 : 0.142;

    const headMesh = new THREE.Mesh(buildSculptedHeadGeometry(rx, ry, rz), skinMat);
    headMesh.castShadow = true;
    addInkOutline(headMesh, 0.0045);
    this.head.add(headMesh);

    // Smooth curved distortion-free anime face overlay
    const faceMat = new THREE.MeshBasicMaterial({
      map: this.faceTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    this.faceMesh = new THREE.Mesh(buildFaceOverlayGeometry(rx, ry, rz, 0.0028), faceMat);
    this.head.add(this.faceMesh);

    // Ears (+ pearl drop earrings for Bu Clara)
    for (const side of [-1, 1]) {
      const earG = new THREE.SphereGeometry(0.026, 12, 10);
      earG.scale(0.55, 1.25, 0.72);
      const ear = new THREE.Mesh(earG, skinMat);
      ear.position.set(side * (rx * 0.96), -0.012, -0.012);
      addInkOutline(ear, 0.0026);
      this.head.add(ear);

      if (isFemale && c.outfit === "gown") {
        const er = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), createCelMaterial(0xffffff, { bands: 3 }));
        er.position.set(side * (rx * 0.98), -0.048, -0.004);
        addInkOutline(er, 0.0016);
        this.head.add(er);
      }
    }

    // Layered sculpted curved anime hair (strictly clear of eyes & eyebrows!)
    this.hair = buildSculptedHair(c.hairStyle, c.hairColor, c.hairAccent);
    this.head.add(this.hair);

    // Optional sleek 3D thin half-rim metallic glasses (signature Rendra look!)
    if (c.glasses) {
      const glGrp = new THREE.Group();
      const rimMat = createCelMaterial("#1e2430", { bands: 3 });
      const lensMat = new THREE.MeshBasicMaterial({
        color: 0xdbeafe,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const sheenMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      });

      for (const side of [-1, 1]) {
        const lensHold = new THREE.Group();
        lensHold.position.set(side * 0.054, -0.006, 0.149);
        lensHold.rotation.y = side * 0.18;

        // Translucent sleek rectangular lens
        const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.038), lensMat);
        lensHold.add(lens);

        // Anime diagonal glasses glint slash!
        const glint = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.034), sheenMat);
        glint.position.set(side * 0.012, 0.001, 0.001);
        glint.rotation.z = -0.35;
        lensHold.add(glint);

        // Crisp upper & side thin gunmetal frame bars
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.0065, 0.005), rimMat);
        topBar.position.set(0, 0.020, 0.001);
        lensHold.add(topBar);
        const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.0032, 0.004), rimMat);
        botBar.position.set(0, -0.020, 0.001);
        lensHold.add(botBar);
        const outBar = new THREE.Mesh(new THREE.BoxGeometry(0.0045, 0.042, 0.005), rimMat);
        outBar.position.set(side * 0.034, 0, 0.001);
        lensHold.add(outBar);
        const inBar = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.042, 0.005), rimMat);
        inBar.position.set(-side * 0.034, 0, 0.001);
        lensHold.add(inBar);

        glGrp.add(lensHold);

        // Thin temple arms sweeping cleanly back to ears
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.0045, 0.0055, 0.145), rimMat);
        arm.position.set(side * 0.118, 0.008, 0.074);
        arm.rotation.y = side * -0.22;
        glGrp.add(arm);
      }

      // Nose bridge connecting left & right frames
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.005, 0.005), rimMat);
      bridge.position.set(0, 0.011, 0.156);
      glGrp.add(bridge);

      this.glassesGroup = glGrp;
      this.head.add(glGrp);
    }

    // ===== ARMS & SCULPTED HANDS (Outward Normals = Crisp Cel-Shaded Sleeves/Skin!) =====
    const sleeveMat = c.outfit === "gown" ? skinMat : createCelMaterial(c.suitColor, { bands: 3 });
    const shX = isFemale ? 0.154 : 0.188;
    const armRTop = isFemale ? 0.036 : 0.048;
    const armRMid = isFemale ? 0.032 : 0.043;
    const armRBot = isFemale ? 0.027 : 0.036;

    const buildArm = (side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * shX, 0.435, 0);
      this.torso.add(shoulder);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(armRTop * 1.02, 14, 12), sleeveMat);
      shoulder.add(cap);

      const upper = new THREE.Mesh(buildTaperedLimb(0.27, armRTop, armRMid, armRBot), sleeveMat);
      upper.castShadow = true;
      addInkOutline(upper, 0.0034);
      shoulder.add(upper);

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.27, 0);
      shoulder.add(elbow);

      // Elbow joint cap for seamless bending
      const eCap = new THREE.Mesh(new THREE.SphereGeometry(armRBot * 0.96, 12, 10), sleeveMat);
      elbow.add(eCap);

      const fore = new THREE.Mesh(buildTaperedLimb(0.25, armRBot * 0.96, armRBot * 0.85, armRBot * 0.70), sleeveMat);
      fore.castShadow = true;
      addInkOutline(fore, 0.0032);
      elbow.add(fore);

      if (c.outfit === "tuxedo") {
        const cuff = new THREE.Mesh(
          new THREE.CylinderGeometry(armRBot * 0.72, armRBot * 0.70, 0.026, 14),
          createCelMaterial("#fafaf8", { bands: 3 })
        );
        cuff.position.set(0, -0.252, 0);
        addInkOutline(cuff, 0.0022);
        elbow.add(cuff);
      }

      const hand = buildStylizedHand(skinMat, side > 0, isFemale ? 0.88 : 1.0);
      hand.position.set(0, -0.255, 0);
      elbow.add(hand);

      const propSocket = new THREE.Group();
      propSocket.position.set(0, -0.048, 0.026);
      hand.add(propSocket);

      return { shoulder, elbow, hand, propSocket };
    };

    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);
    this.leftShoulder = leftArm.shoulder;
    this.leftElbow = leftArm.elbow;
    this.leftHand = leftArm.hand;
    this.leftPropSocket = leftArm.propSocket;

    this.rightShoulder = rightArm.shoulder;
    this.rightElbow = rightArm.elbow;
    this.rightHand = rightArm.hand;
    this.rightPropSocket = rightArm.propSocket;

    // ===== LEGS & SHOES (Outward Normals!) =====
    const legMat = c.outfit === "gown" ? skinMat : createCelMaterial(c.pantsColor || "#222634", { bands: 3 });
    const shoeMat = createCelMaterial(c.shoeColor || "#181920", { bands: 3 });
    const hipX = isFemale ? 0.072 : 0.088;

    const buildLeg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(side * hipX, -0.03, 0);
      this.pelvis.add(hip);

      const thigh = new THREE.Mesh(
        buildTaperedLimb(0.41, isFemale ? 0.066 : 0.078, isFemale ? 0.055 : 0.068, isFemale ? 0.044 : 0.056),
        legMat
      );
      thigh.castShadow = true;
      addInkOutline(thigh, 0.0036);
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.set(0, -0.41, 0);
      hip.add(knee);

      const shin = new THREE.Mesh(
        buildTaperedLimb(0.39, isFemale ? 0.044 : 0.055, isFemale ? 0.039 : 0.050, isFemale ? 0.032 : 0.043),
        legMat
      );
      shin.castShadow = true;
      addInkOutline(shin, 0.0034);
      knee.add(shin);

      const foot = new THREE.Group();
      foot.position.set(0, -0.40, 0.035);
      knee.add(foot);

      const shoeG = new THREE.CapsuleGeometry(isFemale ? 0.033 : 0.041, 0.105, 6, 12);
      shoeG.rotateX(Math.PI * 0.5);
      shoeG.scale(1.0, 0.72, 1.0);
      const shoe = new THREE.Mesh(shoeG, shoeMat);
      shoe.position.set(0, -0.012, 0.02);
      addInkOutline(shoe, 0.003);
      foot.add(shoe);

      return { hip, knee, foot };
    };

    const leftLeg = buildLeg(-1);
    const rightLeg = buildLeg(1);
    this.leftHip = leftLeg.hip;
    this.leftKnee = leftLeg.knee;
    this.rightHip = rightLeg.hip;
    this.rightKnee = rightLeg.knee;

    this.resetPose();
  }

  setExpression(expr, opts = {}) {
    this.faceState.expression = expr;
    if (opts.blink !== undefined) this.faceState.blink = opts.blink;
    if (opts.mouthOpen !== undefined) this.faceState.mouthOpen = opts.mouthOpen;
    if (opts.gazeX !== undefined) this.faceState.gazeX = opts.gazeX;
    if (opts.gazeY !== undefined) this.faceState.gazeY = opts.gazeY;
    this._updateFaceTexture(false);
  }

  _updateFaceTexture(force = false) {
    const s = this.faceState;
    const key = `${s.expression}|${Math.round(s.blink * 10)}|${Math.round(s.mouthOpen * 8)}|${Math.round(s.gazeX * 10)}|${Math.round(s.gazeY * 10)}`;
    if (!force && key === this._lastFaceKey) return;
    this._lastFaceKey = key;
    drawCelDramaFace(this.faceCtx, this.cfg, s);
    this.faceTex.needsUpdate = true;
  }

  applyLife(t, { isSpeaking = false, seed = 0 } = {}) {
    const breath = Math.sin(t * 2.2 + seed) * 0.005;
    this.torso.position.y = 0.03 + breath;

    const cycle = (t + seed * 1.7) % 3.9;
    let blink = 0;
    if (cycle > 3.74) {
      const p = (cycle - 3.74) / 0.16;
      blink = Math.sin(p * Math.PI);
    }
    if (this.faceState.expression === "shock_freeze" || this.faceState.expression === "pale_panic") {
      blink = 0;
    }

    const mouthOpen = isSpeaking
      ? Math.max(0, 0.35 + 0.45 * Math.sin(t * 17.5 + seed) + 0.2 * Math.sin(t * 29.0))
      : 0;

    this.faceState.blink = blink;
    this.faceState.mouthOpen = mouthOpen;
    this._updateFaceTexture(false);
  }

  resetPose() {
    this.pelvis.position.set(0, 0.86, 0);
    this.pelvis.rotation.set(0, 0, 0);
    this.torso.rotation.set(0, 0, 0);
    this.head.rotation.set(0, 0, 0);
    this.leftShoulder.rotation.set(0.04, 0, -0.10);
    this.leftElbow.rotation.set(-0.16, 0, 0);
    this.leftHand.rotation.set(0, 0, 0);
    this.rightShoulder.rotation.set(0.04, 0, 0.10);
    this.rightElbow.rotation.set(-0.16, 0, 0);
    this.rightHand.rotation.set(0, 0, 0);
    this.leftHip.rotation.set(0, 0, 0);
    this.leftKnee.rotation.set(0, 0, 0);
    this.rightHip.rotation.set(0, 0, 0);
    this.rightKnee.rotation.set(0, 0, 0);
  }

  setPose(poseName, t = 0) {
    this.resetPose();
    switch (poseName) {
      case "point_angry": {
        this.torso.rotation.set(0.08, -0.14, 0);
        this.head.rotation.set(0.04, 0.12, -0.03);
        this.rightShoulder.rotation.set(-1.32 + Math.sin(t * 8) * 0.08, -0.12, 0.12);
        this.rightElbow.rotation.set(-0.18, 0, 0);
        this.leftShoulder.rotation.set(-0.72, 0.28, -0.16);
        this.leftElbow.rotation.set(-1.08, 0, 0);
        break;
      }
      case "polite_clasp": {
        this.leftShoulder.rotation.set(-0.34, 0.30, -0.16);
        this.leftElbow.rotation.set(-0.74, 0.28, 0);
        this.rightShoulder.rotation.set(-0.34, -0.30, 0.16);
        this.rightElbow.rotation.set(-0.74, -0.28, 0);
        break;
      }
      case "place_envelope": {
        this.torso.rotation.set(0.24, 0, 0);
        this.head.rotation.set(0.18, 0, 0);
        this.rightShoulder.rotation.set(-0.92, -0.15, 0.08);
        this.rightElbow.rotation.set(-0.42, 0, 0);
        this.leftShoulder.rotation.set(-0.32, 0.18, -0.14);
        this.leftElbow.rotation.set(-0.55, 0, 0);
        break;
      }
      case "respectful_bow": {
        // Deep, dignified, unmistakable respectful bow!
        const bowP = Math.min(1, Math.max(0, t));
        this.torso.rotation.set(0.18 + bowP * 0.46, 0, 0);
        this.head.rotation.set(0.14 + bowP * 0.26, 0, 0);
        this.leftShoulder.rotation.set(-0.22 * bowP, 0.16, -0.08);
        this.leftElbow.rotation.set(-0.35 * bowP, 0, 0);
        this.rightShoulder.rotation.set(-0.22 * bowP, -0.16, 0.08);
        this.rightElbow.rotation.set(-0.35 * bowP, 0, 0);
        break;
      }
      case "laugh_point": {
        // Seated or standing guest pointing & shaking with mocking laughter!
        const b = Math.sin(t * 15);
        this.torso.rotation.set(-0.08 + b * 0.06, -0.12, 0);
        this.head.rotation.set(-0.18 + b * 0.08, 0.06, b * 0.05);
        this.rightShoulder.rotation.set(-1.18 + b * 0.06, -0.22, 0.14);
        this.rightElbow.rotation.set(-0.24, 0, 0);
        this.leftShoulder.rotation.set(-0.62, 0.25, -0.14);
        this.leftElbow.rotation.set(-0.95, 0, 0);
        break;
      }
      case "laugh_giggle": {
        // Guest covering mouth / clutching stomach shaking with mocking laughter!
        const b = Math.sin(t * 16 + 1.1);
        this.torso.rotation.set(0.06 + b * 0.06, 0.10, 0);
        this.head.rotation.set(-0.12 + b * 0.07, -0.08, -b * 0.05);
        this.rightShoulder.rotation.set(-0.92 + b * 0.05, -0.32, 0.12);
        this.rightElbow.rotation.set(-1.32, 0.28, 0);
        this.leftShoulder.rotation.set(-0.42, 0.28, -0.14);
        this.leftElbow.rotation.set(-0.88, 0, 0);
        break;
      }
      case "crouch_brake": {
        this.pelvis.position.set(0, 0.44, 0);
        this.torso.rotation.set(0.34, 0.18, 0);
        this.head.rotation.set(-0.18, -0.10, 0);
        this.leftHip.rotation.set(-1.35, 0.18, 0);
        this.leftKnee.rotation.set(1.70, 0, 0);
        this.rightHip.rotation.set(-0.85, -0.12, 0);
        this.rightKnee.rotation.set(1.52, 0, 0);
        this.rightShoulder.rotation.set(-1.02, -0.22, 0.12);
        this.rightElbow.rotation.set(-0.45, 0, 0);
        this.leftShoulder.rotation.set(-0.80, 0.25, -0.10);
        this.leftElbow.rotation.set(-0.62, 0, 0);
        break;
      }
      case "hold_umbrella": {
        this.rightShoulder.rotation.set(-1.02, -0.1, 0.15);
        this.rightElbow.rotation.set(-0.85, 0, 0);
        this.leftShoulder.rotation.set(-0.45, 0.2, -0.12);
        this.leftElbow.rotation.set(-0.35, 0, 0);
        break;
      }
      case "walk": {
        const w = Math.sin(t * 4.4);
        this.pelvis.position.y = 0.86 + Math.abs(w) * 0.025;
        this.leftHip.rotation.x = w * 0.42;
        this.rightHip.rotation.x = -w * 0.42;
        this.leftKnee.rotation.x = Math.max(0, -w * 0.52);
        this.rightKnee.rotation.x = Math.max(0, w * 0.52);
        this.leftShoulder.rotation.x = -w * 0.34;
        this.rightShoulder.rotation.x = w * 0.34;
        break;
      }
      case "hold_glass_calm": {
        this.rightShoulder.rotation.set(-0.46, -0.22, 0.16);
        this.rightElbow.rotation.set(-1.08, 0, 0);
        this.leftShoulder.rotation.set(-0.20, 0.18, -0.12);
        this.leftElbow.rotation.set(-0.46, 0, 0);
        break;
      }
      case "hold_glass_tremble": {
        const sh = Math.sin(t * 38) * 0.048;
        const sh2 = Math.cos(t * 45) * 0.036;
        this.torso.rotation.set(-0.04, -0.20, 0);
        this.head.rotation.set(0.02, -0.32, sh2 * 0.28);
        this.rightShoulder.rotation.set(-0.58 + sh, -0.18, 0.20 + sh2);
        this.rightElbow.rotation.set(-1.22 + sh * 0.8, 0, 0);
        this.leftShoulder.rotation.set(-0.70, 0.35, -0.15);
        this.leftElbow.rotation.set(-1.12, 0, 0);
        break;
      }
      case "rip_envelope": {
        this.rightShoulder.rotation.set(-0.76, -0.32, 0.14);
        this.rightElbow.rotation.set(-0.98, 0, 0);
        this.leftShoulder.rotation.set(-0.76, 0.32, -0.14);
        this.leftElbow.rotation.set(-0.98, 0, 0);
        break;
      }
      case "read_deed_shock": {
        this.torso.rotation.set(0.04, 0, 0);
        this.head.rotation.set(0.14, 0, 0);
        this.rightShoulder.rotation.set(-0.70, -0.24, 0.12);
        this.rightElbow.rotation.set(-0.92, 0, 0);
        this.leftShoulder.rotation.set(-0.70, 0.24, -0.12);
        this.leftElbow.rotation.set(-0.92, 0, 0);
        break;
      }
      case "freeze_stare_clara": {
        this.torso.rotation.set(0.0, 0.08, 0);
        this.head.rotation.set(-0.02, 0.42, 0);
        this.rightShoulder.rotation.set(-0.40, -0.12, 0.12);
        this.rightElbow.rotation.set(-0.58, 0, 0);
        this.leftShoulder.rotation.set(-0.40, 0.12, -0.12);
        this.leftElbow.rotation.set(-0.58, 0, 0);
        break;
      }
      case "sit_guest": {
        this.pelvis.position.set(0, 0.48, 0);
        this.leftHip.rotation.set(-1.45, 0.08, 0);
        this.leftKnee.rotation.set(1.45, 0, 0);
        this.rightHip.rotation.set(-1.45, -0.08, 0);
        this.rightKnee.rotation.set(1.45, 0, 0);
        this.leftShoulder.rotation.set(-0.34, 0.2, -0.12);
        this.leftElbow.rotation.set(-0.62, 0, 0);
        this.rightShoulder.rotation.set(-0.34, -0.2, 0.12);
        this.rightElbow.rotation.set(-0.62, 0, 0);
        break;
      }
      case "sit_guest_phone": {
        this.setPose("sit_guest", t);
        this.rightShoulder.rotation.set(-1.12, -0.12, 0.10);
        this.rightElbow.rotation.set(-0.88, 0, 0);
        break;
      }
      case "sit_desk": {
        this.setPose("sit_guest", t);
        this.torso.rotation.set(0.18, 0, 0);
        this.head.rotation.set(0.22, 0, 0);
        this.rightShoulder.rotation.set(-0.66, -0.18, 0.10);
        this.rightElbow.rotation.set(-0.78, 0, 0);
        this.leftShoulder.rotation.set(-0.60, 0.22, -0.10);
        this.leftElbow.rotation.set(-0.74, 0, 0);
        break;
      }
      case "plead_hug": {
        // Bu Clara gaslighting fake-cry pose leaning in & clasping Wijaya's arm dramatically!
        const sob = Math.sin(t * 9.5) * 0.025;
        this.torso.rotation.set(0.10 + sob, -0.22, -0.06);
        this.head.rotation.set(-0.10 + sob, -0.18, 0.09);
        this.rightShoulder.rotation.set(-0.88 + sob, -0.35, 0.22);
        this.rightElbow.rotation.set(-1.05, 0.25, 0);
        this.leftShoulder.rotation.set(-0.82 - sob, 0.42, -0.14);
        this.leftElbow.rotation.set(-0.98, -0.18, 0);
        break;
      }
      case "panic_point_screen": {
        // Bu Clara frantically gesturing toward projector shouting "Matikan layar itu!"
        const sh = Math.sin(t * 22) * 0.04;
        this.torso.rotation.set(-0.04, 0.34, 0);
        this.head.rotation.set(-0.08, -0.22, sh * 0.3);
        this.rightShoulder.rotation.set(-1.55 + sh, -0.28, 0.24);
        this.rightElbow.rotation.set(-0.22, 0, 0);
        this.leftShoulder.rotation.set(-0.72, 0.45, -0.15);
        this.leftElbow.rotation.set(-1.25, 0, 0);
        break;
      }
      case "kneel_regret": {
        // Pak Wijaya collapsing onto both knees on the ballroom stage weeping over the deed!
        const heave = Math.sin(t * 7.2) * 0.028;
        this.pelvis.position.set(0, 0.44, 0);
        this.torso.rotation.set(0.28 + heave, 0, 0);
        this.head.rotation.set(0.22 + heave * 0.6, 0, Math.sin(t * 3.8) * 0.04);
        // Thighs vertical down to grounded knees, shins folded cleanly backward!
        this.leftHip.rotation.set(-0.08, 0.08, 0);
        this.leftKnee.rotation.set(1.56, 0, 0);
        this.rightHip.rotation.set(-0.08, -0.08, 0);
        this.rightKnee.rotation.set(1.56, 0, 0);
        // Both hands clutching the legal deed close to chest/face in heartbroken regret
        this.rightShoulder.rotation.set(-0.82 + heave, -0.28, 0.14);
        this.rightElbow.rotation.set(-1.08, 0.18, 0);
        this.leftShoulder.rotation.set(-0.82 + heave, 0.28, -0.14);
        this.leftElbow.rotation.set(-1.08, -0.18, 0);
        break;
      }
      case "slow_clap": {
        // True mocking slow clap: both palms brought HIGH & DEAD-CENTER in front of chest/tie (above subtitle!)
        const period = 0.88;
        const phase = (((t - 118.09) % period) + period) % period / period;
        // Strike sharply at phase 0..0.22 (palms touching!), then open smoothly 0.22..0.85, swing fast back 0.85..1.0
        let openAmt = 0;
        if (phase < 0.22) {
          openAmt = 0.0;
        } else if (phase < 0.72) {
          const p = (phase - 0.22) / 0.50;
          openAmt = Math.sin(p * Math.PI * 0.5);
        } else {
          const p = (phase - 0.72) / 0.28;
          openAmt = Math.cos(p * Math.PI * 0.5);
        }
        this.clapHitStrength = phase < 0.24 ? (1.0 - phase / 0.24) : 0.0;

        this.torso.rotation.set(-0.02, 0.04, 0);
        this.head.rotation.set(0.03, -0.05, -0.05);
        // Shoulders lifted forward to bring elbows & hands right in front of upper chest!
        this.rightShoulder.rotation.set(-0.82, 0, -0.06);
        this.leftShoulder.rotation.set(-0.82, 0, 0.06);
        // Negative Z on right elbow & positive Z on left elbow angles forearms INWARD to center x=0!
        this.rightElbow.rotation.set(-1.26, 0, -0.74 + openAmt * 0.42);
        this.leftElbow.rotation.set(-1.26, 0, 0.74 - openAmt * 0.42);
        // Angle palms flat facing each other for unmistakable clapping silhouette!
        this.rightHand.rotation.set(0.22, -0.85, 0.14);
        this.leftHand.rotation.set(0.22, 0.85, -0.14);
        break;
      }
      case "hold_tablet_smug": {
        // Rendra holding up hospital medical-record tablet with cold mocking smirk!
        this.torso.rotation.set(-0.04, -0.14, 0);
        this.head.rotation.set(-0.02, 0.12, -0.05);
        this.rightShoulder.rotation.set(-0.98, -0.18, 0.14);
        this.rightElbow.rotation.set(-0.62, 0.12, 0);
        this.leftShoulder.rotation.set(0.08, 0.18, -0.16);
        this.leftElbow.rotation.set(-0.42, 0, 0);
        break;
      }
      case "hold_locket_rain": {
        // Bagas standing dignified in pouring rain looking down tenderly at open gold locket!
        this.torso.rotation.set(0.08, 0, 0);
        this.head.rotation.set(0.24, 0, 0.03);
        this.rightShoulder.rotation.set(-0.68, -0.26, 0.12);
        this.rightElbow.rotation.set(-1.05, 0.20, 0);
        this.leftShoulder.rotation.set(-0.64, 0.28, -0.12);
        this.leftElbow.rotation.set(-1.02, -0.18, 0);
        break;
      }
    }
  }
}

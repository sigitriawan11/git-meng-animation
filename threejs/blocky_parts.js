/**
 * blocky_parts.js — Sculpted 3D Beveled Hairstyles, 3D Accessories, Footwear & 3D Handheld Props
 * for CharacterBlocky3D (Chibi Blocky Beveled Vinyl-Toy Style).
 *
 * Uses RoundedBoxGeometry, LatheGeometry, ExtrudeGeometry, and standard PBR materials
 * so every single part casts real 3D shadows and exports 100% cleanly to .glb!
 */

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

function enableShadows(obj) {
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  return obj;
}

// ============================================================================
// 1. SCULPTED 3D HAIRSTYLES (8 Styles, mounted on headPivot — head box is 0.64 x 0.56 x 0.54)
// ============================================================================

export const HAIR_CATALOG = [
  { id: "jambul_tsunami", label: "Jambul Tsunami (Dadang)" },
  { id: "rambut_rapi_belah", label: "Rapi Belah Samping" },
  { id: "kribo_brokoli", label: "Kribo Brokoli" },
  { id: "landak_spiky", label: "Spiky Landak" },
  { id: "bob_rapi", label: "Bob Rapi Modern" },
  { id: "kuncir_kuda", label: "Kuncir Kuda" },
  { id: "hijab_navy", label: "Hijab Modern Navy" },
  { id: "botak_3_helai", label: "Botak 3 Helai" },
];

export function buildHair3D(hairId, colorHex = 0x1e1c21, compactForHat = false) {
  const g = new THREE.Group();
  g.name = `Hair_${hairId}`;
  if (!hairId || hairId === "none") return g;
  const hairMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.42,
    metalness: 0.06,
  });

  // Helper base cap hugging top & back of beveled cubic head (head center is 0, 0.28, 0)
  const addBaseCap = (mat = hairMat, backDrop = 0.42, includeTop = true) => {
    if (includeTop) {
      const topCap = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.16, 0.58, 4, 0.07), mat);
      topCap.position.set(0, 0.54, -0.02);
      g.add(topCap);
    }
    const backCap = new THREE.Mesh(new RoundedBoxGeometry(0.66, backDrop, 0.14, 4, 0.055), mat);
    backCap.position.set(0, 0.5 - backDrop * 0.44, -0.245);
    g.add(backCap);
    for (const sx of [-0.31, 0.31]) {
      const side = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.28, 0.36, 3, 0.03), mat);
      side.position.set(sx, 0.4, -0.08);
      g.add(side);
    }
  };

  if (compactForHat && ["jambul_tsunami", "rambut_rapi_belah", "kribo_brokoli", "landak_spiky"].includes(hairId)) {
    // Keep clean sideburn & back nape hair visible under helmets/hats with zero crown clipping!
    addBaseCap(hairMat, 0.4, false);
    return enableShadows(g);
  }

  if (hairId === "jambul_tsunami") {
    addBaseCap(hairMat, 0.42);
    // Sleek sculpted swooping 3D pompadour matching Column A vinyl-toy hero!
    const waveShape = new THREE.Shape();
    waveShape.moveTo(-0.26, 0.0);
    waveShape.quadraticCurveTo(-0.22, 0.2, -0.04, 0.21);
    waveShape.quadraticCurveTo(0.14, 0.2, 0.28, 0.09);
    waveShape.quadraticCurveTo(0.25, 0.01, 0.16, -0.01);
    waveShape.lineTo(-0.22, -0.01);
    waveShape.closePath();
    const waveGeo = new THREE.ExtrudeGeometry(waveShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.045,
      bevelSegments: 4,
    });
    waveGeo.translate(0, 0, -0.17);
    const wave = new THREE.Mesh(waveGeo, hairMat);
    wave.position.set(-0.01, 0.56, 0.05);
    wave.rotation.z = -0.05;
    g.add(wave);

    const curl = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.085, 0.13, 3, 0.038), hairMat);
    curl.position.set(0.16, 0.57, 0.16);
    curl.rotation.z = -0.22;
    g.add(curl);
  } else if (hairId === "rambut_rapi_belah") {
    addBaseCap(hairMat, 0.44);
    const puffL = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.14, 0.46, 4, 0.06), hairMat);
    puffL.position.set(-0.12, 0.6, 0.04);
    puffL.rotation.z = 0.06;
    g.add(puffL);
    const puffR = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.11, 0.44, 4, 0.05), hairMat);
    puffR.position.set(0.22, 0.58, 0.04);
    puffR.rotation.z = -0.1;
    g.add(puffR);
  } else if (hairId === "kribo_brokoli") {
    const puffs = [
      [0, 0.68, -0.02, 0.34],
      [-0.24, 0.62, 0.02, 0.24],
      [0.24, 0.62, 0.02, 0.24],
      [-0.28, 0.46, -0.12, 0.21],
      [0.28, 0.46, -0.12, 0.21],
      [0, 0.54, -0.24, 0.28],
      [-0.14, 0.76, -0.1, 0.22],
      [0.14, 0.76, -0.1, 0.22],
    ];
    for (const [x, y, z, r] of puffs) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 2), hairMat);
      m.position.set(x, y, z);
      g.add(m);
    }
  } else if (hairId === "landak_spiky") {
    addBaseCap(hairMat, 0.42);
    const spikes = [
      [0.0, 0.74, 0.12, 0.32, 0.0, 0.25],
      [-0.2, 0.72, 0.06, 0.28, 0.32, 0.15],
      [0.2, 0.72, 0.06, 0.28, -0.32, 0.15],
      [-0.14, 0.72, -0.14, 0.3, 0.24, -0.35],
      [0.14, 0.72, -0.14, 0.3, -0.24, -0.35],
      [0.0, 0.7, -0.24, 0.28, 0.0, -0.55],
    ];
    for (const [x, y, z, h, rz, rx] of spikes) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.12, h, 5), hairMat);
      sp.position.set(x, y, z);
      sp.rotation.set(rx, 0, rz);
      g.add(sp);
    }
  } else if (hairId === "bob_rapi") {
    const bobMat = new THREE.MeshStandardMaterial({ color: 0x2a1d19, roughness: 0.38 });
    addBaseCap(bobMat, 0.56);
    for (const sx of [-0.33, 0.33]) {
      const flap = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.52, 0.44, 4, 0.05), bobMat);
      flap.position.set(sx, 0.28, -0.04);
      g.add(flap);
    }
    const bangs = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.12, 0.12, 3, 0.04), bobMat);
    bangs.position.set(0, 0.52, 0.26);
    g.add(bangs);
  } else if (hairId === "kuncir_kuda") {
    const ponyMat = new THREE.MeshStandardMaterial({ color: 0x251a17, roughness: 0.4 });
    addBaseCap(ponyMat, 0.48);
    const tie = new THREE.Mesh(
      new THREE.TorusGeometry(0.085, 0.028, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.4 })
    );
    tie.position.set(0, 0.46, -0.34);
    g.add(tie);
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.46, -0.34),
      new THREE.Vector3(0, 0.38, -0.52),
      new THREE.Vector3(0, 0.14, -0.56),
      new THREE.Vector3(0, -0.04, -0.48),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 14, 0.11, 10, false), ponyMat);
    g.add(tail);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), ponyMat);
    tip.position.set(0, -0.04, -0.48);
    g.add(tip);
  } else if (hairId === "hijab_navy") {
    const hijabMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.68 });
    const innerMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
    // Open-face sculpted hijab wrap framing head cleanly without covering the skin face!
    const topArch = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.16, 0.62, 4, 0.07), hijabMat);
    topArch.position.set(0, 0.56, -0.02);
    g.add(topArch);
    const backHood = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.64, 0.24, 4, 0.08), hijabMat);
    backHood.position.set(0, 0.28, -0.22);
    g.add(backHood);
    for (const sx of [-0.345, 0.345]) {
      const cheekSide = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.62, 0.58, 4, 0.05), hijabMat);
      cheekSide.position.set(sx, 0.28, -0.01);
      g.add(cheekSide);
    }
    // Delicate white inner ciput band just along the top hairline
    const ciput = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.06, 0.08, 2, 0.02), innerMat);
    ciput.position.set(0, 0.51, 0.25);
    g.add(ciput);
    // Modest chin & shoulder chest drape fold
    const chinWrap = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.18, 0.52, 4, 0.06), hijabMat);
    chinWrap.position.set(0, -0.03, 0.02);
    g.add(chinWrap);
  } else if (hairId === "botak_3_helai") {
    for (const [ox, rz] of [[-0.08, 0.32], [0.0, 0.02], [0.08, -0.3]]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(ox, 0.56, 0.02),
        new THREE.Vector3(ox * 1.4, 0.72, 0.06),
        new THREE.Vector3(ox * 2.1, 0.68, 0.14),
      ]);
      const strand = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.018, 6, false), hairMat);
      strand.rotation.z = rz * 0.25;
      g.add(strand);
    }
  }

  return enableShadows(g);
}

// ============================================================================
// 2. SCULPTED 3D ACCESSORIES (Multi-Slot: Hat, Eyewear, Mustache, Tie, Backpack)
// ============================================================================

export const HAT_CATALOG = [
  { id: "none", label: "Tanpa Topi/Helm" },
  { id: "helm_proyek_kuning", label: "Helm Proyek Kuning" },
  { id: "helm_proyek_putih", label: "Helm Proyek Putih" },
  { id: "helm_ojol_hijau", label: "Helm Ojol Hijau" },
  { id: "peci_hitam", label: "Peci Hitam" },
  { id: "topi_baseball_biru", label: "Topi Baseball Biru" },
];

export const EYEWEAR_CATALOG = [
  { id: "none", label: "Tanpa Kacamata" },
  { id: "kacamata_bulat", label: "Kacamata Bulat" },
  { id: "kacamata_hitam_gaul", label: "Kacamata Hitam Gaul" },
];

export const EXTRA_ACC_CATALOG = [
  { id: "kumis_melintir", label: "Kumis Melintir", slot: "head" },
  { id: "dasi_merah", label: "Dasi Merah Kantor", slot: "torso" },
  { id: "tas_ransel", label: "Tas Ransel 3D", slot: "torso" },
];

export function buildHat3D(hatId) {
  const g = new THREE.Group();
  g.name = `Hat_${hatId}`;
  if (hatId === "none") return g;

  if (hatId === "helm_proyek_kuning" || hatId === "helm_proyek_putih") {
    const col = hatId === "helm_proyek_kuning" ? 0xfacc15 : 0xf1f5f9;
    const mat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.22, clearcoat: 0.75 });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), mat);
    dome.scale.set(1.02, 0.84, 0.94);
    dome.position.set(0, 0.48, -0.01);
    g.add(dome);
    const ridge = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.16, 0.68, 3, 0.04), mat);
    ridge.position.set(0, 0.76, -0.01);
    g.add(ridge);
    const brim = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.055, 0.88, 3, 0.025), mat);
    brim.position.set(0, 0.5, 0.08);
    g.add(brim);
  } else if (hatId === "helm_ojol_hijau") {
    const greenMat = new THREE.MeshPhysicalMaterial({ color: 0x16a34a, roughness: 0.2, clearcoat: 0.9 });
    const visorMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.52 });
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.44, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), greenMat);
    shell.scale.set(1.0, 0.9, 0.95);
    shell.position.set(0, 0.48, -0.02);
    g.add(shell);
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28 });
    const stripeArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.415, 0.032, 10, 24, Math.PI * 0.86),
      stripeMat
    );
    stripeArc.rotation.y = Math.PI / 2;
    stripeArc.rotation.z = Math.PI * 0.07;
    stripeArc.scale.set(0.95, 0.9, 1.0);
    stripeArc.position.set(0, 0.49, -0.02);
    g.add(stripeArc);
    // Flip-up translucent tinted visor resting nicely above the eyes!
    const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.14, 20, 1, true, -Math.PI * 0.34, Math.PI * 0.68), visorMat);
    visor.position.set(0, 0.5, 0.03);
    g.add(visor);
  } else if (hatId === "peci_hitam") {
    const velvet = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.92 });
    const body = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.26, 0.56, 4, 0.07), velvet);
    body.position.set(0, 0.64, -0.01);
    g.add(body);
    const trim = new THREE.Mesh(new RoundedBoxGeometry(0.635, 0.032, 0.575, 2, 0.01), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.5 }));
    trim.position.set(0, 0.535, -0.01);
    g.add(trim);
  } else if (hatId === "topi_baseball_biru") {
    const capMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.68 });
    const visorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.62 });
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.41, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), capMat);
    crown.scale.set(1.0, 0.82, 0.92);
    crown.position.set(0, 0.49, -0.01);
    g.add(crown);
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
    btn.position.set(0, 0.83, -0.01);
    g.add(btn);
    const peak = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.045, 0.4, 3, 0.02), visorMat);
    peak.position.set(0, 0.51, 0.34);
    peak.rotation.x = 0.08;
    g.add(peak);
  }

  return enableShadows(g);
}

export function buildEyewear3D(eyeId) {
  const g = new THREE.Group();
  g.name = `Eyewear_${eyeId}`;
  if (eyeId === "none") return g;

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x16181e, roughness: 0.32, metalness: 0.55 });
  const clearLens = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, roughness: 0.08, transparent: true, opacity: 0.32, clearcoat: 1.0 });
  const darkLens = new THREE.MeshPhysicalMaterial({ color: 0x090c14, roughness: 0.06, metalness: 0.65, clearcoat: 1.0 });

  if (eyeId === "kacamata_bulat") {
    for (const sx of [-0.135, 0.135]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.014, 8, 20), frameMat);
      ring.position.set(sx, 0.3, 0.305);
      g.add(ring);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.088, 18), clearLens);
      lens.position.set(sx, 0.3, 0.302);
      g.add(lens);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.018, 0.018), frameMat);
    bridge.position.set(0, 0.31, 0.305);
    g.add(bridge);
    for (const sx of [-0.32, 0.32]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.018, 0.34), frameMat);
      arm.position.set(sx, 0.31, 0.14);
      g.add(arm);
    }
  } else if (eyeId === "kacamata_hitam_gaul") {
    for (const sx of [-0.145, 0.145]) {
      const rim = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.15, 0.032, 2, 0.014), frameMat);
      rim.position.set(sx, 0.3, 0.305);
      g.add(rim);
      const lens = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.11, 0.038, 2, 0.01), darkLens);
      lens.position.set(sx, 0.3, 0.308);
      g.add(lens);
    }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.034, 0.032), frameMat);
    bar.position.set(0, 0.355, 0.305);
    g.add(bar);
    for (const sx of [-0.325, 0.325]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.03, 0.36), frameMat);
      arm.position.set(sx, 0.33, 0.13);
      g.add(arm);
    }
  }

  return enableShadows(g);
}

export function buildMustache3D() {
  const g = new THREE.Group();
  g.name = "Acc_Kumis";
  const mat = new THREE.MeshStandardMaterial({ color: 0x1d1a1f, roughness: 0.6 });
  for (const dir of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.195, 0.295),
      new THREE.Vector3(dir * 0.08, 0.205, 0.308),
      new THREE.Vector3(dir * 0.16, 0.178, 0.298),
      new THREE.Vector3(dir * 0.205, 0.208, 0.292),
    ]);
    const half = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.026, 8, false), mat);
    g.add(half);
  }
  return enableShadows(g);
}

export function buildTie3D() {
  const g = new THREE.Group();
  g.name = "Acc_DasiMerah";
  const mat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38 });
  const knot = new THREE.Mesh(new RoundedBoxGeometry(0.085, 0.075, 0.055, 2, 0.015), mat);
  knot.position.set(0, 0.45, 0.185);
  g.add(knot);
  const shape = new THREE.Shape();
  shape.moveTo(-0.032, 0);
  shape.lineTo(0.032, 0);
  shape.lineTo(0.058, -0.26);
  shape.lineTo(0, -0.34);
  shape.lineTo(-0.058, -0.26);
  shape.closePath();
  const tieGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.024, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2 });
  const blade = new THREE.Mesh(tieGeo, mat);
  blade.position.set(0, 0.42, 0.172);
  g.add(blade);
  return enableShadows(g);
}

export function buildBackpack3D() {
  const g = new THREE.Group();
  g.name = "Acc_TasRansel";
  const bagMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72 });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.8 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.7 });

  const body = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.46, 0.22, 4, 0.06), bagMat);
  body.position.set(0, 0.26, -0.26);
  g.add(body);
  const pocket = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.2, 0.08, 3, 0.03), new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 }));
  pocket.position.set(0, 0.16, -0.37);
  g.add(pocket);
  const zip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.02), buckleMat);
  zip.position.set(0, 0.24, -0.41);
  g.add(zip);
  // Shoulder straps wrapping cleanly over shoulders
  for (const sx of [-0.15, 0.15]) {
    const strap = new THREE.Mesh(new RoundedBoxGeometry(0.055, 0.42, 0.38, 2, 0.015), strapMat);
    strap.position.set(sx, 0.28, -0.02);
    g.add(strap);
  }
  return enableShadows(g);
}

// ============================================================================
// 3. SCULPTED 3D FOOTWEAR (4 Styles, Grounded Flush on y = 0.0!)
// ============================================================================

export function buildFoot3D(shoeId, skinMat) {
  const g = new THREE.Group();
  g.name = `Foot_${shoeId}`;

  if (shoeId === "sandal_kulit") {
    const soleMat = new THREE.MeshStandardMaterial({ color: 0x5c3820, roughness: 0.85 });
    const strapMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2a, roughness: 0.68 });
    const sole = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.048, 0.3, 3, 0.018), soleMat);
    sole.position.set(0, 0.024, 0.035);
    g.add(sole);
    const bareFoot = new THREE.Mesh(new RoundedBoxGeometry(0.165, 0.082, 0.24, 3, 0.03), skinMat);
    bareFoot.position.set(0, 0.082, 0.035);
    g.add(bareFoot);
    const strap = new THREE.Mesh(new RoundedBoxGeometry(0.185, 0.042, 0.095, 2, 0.014), strapMat);
    strap.position.set(0, 0.105, 0.06);
    g.add(strap);
  } else if (shoeId === "sneakers_putih") {
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.42 });
    const sole = new THREE.Mesh(new RoundedBoxGeometry(0.21, 0.055, 0.32, 3, 0.02), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }));
    sole.position.set(0, 0.0275, 0.04);
    g.add(sole);
    const upper = new THREE.Mesh(new RoundedBoxGeometry(0.19, 0.105, 0.28, 4, 0.038), whiteMat);
    upper.position.set(0, 0.095, 0.035);
    g.add(upper);
    const stripe = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.036, 0.11, 2, 0.01), accentMat);
    stripe.position.set(0, 0.095, 0.04);
    g.add(stripe);
  } else if (shoeId === "sepatu_boot_proyek") {
    const bootMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
    const treadMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 });
    const sole = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.062, 0.33, 3, 0.018), treadMat);
    sole.position.set(0, 0.031, 0.04);
    g.add(sole);
    const body = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.135, 0.29, 4, 0.042), bootMat);
    body.position.set(0, 0.115, 0.03);
    g.add(body);
    const cuff = new THREE.Mesh(new RoundedBoxGeometry(0.21, 0.04, 0.21, 2, 0.014), treadMat);
    cuff.position.set(0, 0.18, -0.01);
    g.add(cuff);
  } else {
    // pantofel_hitam
    const leather = new THREE.MeshPhysicalMaterial({ color: 0x14161c, roughness: 0.18, clearcoat: 0.85 });
    const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.195, 0.12, 0.32, 4, 0.04), leather);
    shoe.position.set(0, 0.06, 0.045);
    g.add(shoe);
  }

  return enableShadows(g);
}

// ============================================================================
// 4. SCULPTED 3D HANDHELD PROPS (Snap cleanly into Right C-Grip Hand Socket!)
// ============================================================================

export const PROP_CATALOG = [
  { id: "none", label: "Tangan Kosong" },
  { id: "es_teh_cup", label: "Gelas Es Teh 3K" },
  { id: "smartphone", label: "Smartphone" },
  { id: "mikrofon", label: "Mikrofon Reporter" },
  { id: "palu_proyek", label: "Palu Proyek" },
  { id: "koper_bos", label: "Koper Eksekutif" },
];

export function buildHandProp3D(propId) {
  const g = new THREE.Group();
  g.name = `Prop_${propId}`;
  if (propId === "none") return g;

  if (propId === "es_teh_cup") {
    const teaMat = new THREE.MeshPhysicalMaterial({ color: 0xb45309, roughness: 0.15, clearcoat: 0.85 });
    const cupMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.08, transparent: true, opacity: 0.28, side: THREE.DoubleSide });
    const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.062, 0.19, 14), teaMat);
    tea.position.y = 0.04;
    g.add(tea);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.068, 0.23, 14, 1, true), cupMat);
    cup.position.y = 0.05;
    g.add(cup);
    const lid = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.01, 6, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }));
    lid.rotation.x = Math.PI / 2;
    lid.position.y = 0.165;
    g.add(lid);
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 8), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 }));
    straw.position.set(0.02, 0.22, 0);
    straw.rotation.z = -0.18;
    g.add(straw);
  } else if (propId === "smartphone") {
    const body = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.2, 0.022, 2, 0.008), new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.28, metalness: 0.6 }));
    body.position.set(0, 0.06, 0.04);
    g.add(body);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.092, 0.175), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 }));
    scr.position.set(0, 0.06, 0.053);
    g.add(scr);
  } else if (propId === "mikrofon") {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.02, 0.24, 10), new THREE.MeshStandardMaterial({ color: 0x1e242d, roughness: 0.4, metalness: 0.5 }));
    handle.position.y = 0.06;
    g.add(handle);
    const grille = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 12), new THREE.MeshStandardMaterial({ color: 0xd4d8de, roughness: 0.28, metalness: 0.85 }));
    grille.position.y = 0.21;
    g.add(grille);
    const flag = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.075, 0.09, 2, 0.01), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));
    flag.position.y = 0.11;
    g.add(flag);
  } else if (propId === "palu_proyek") {
    const wood = new THREE.MeshStandardMaterial({ color: 0x9a5b2c, roughness: 0.72 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.85 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.38, 8), wood);
    shaft.position.set(0, 0.12, 0.05);
    shaft.rotation.x = 0.4;
    g.add(shaft);
    const head = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.085, 0.22, 2, 0.016), steel);
    head.position.set(0, 0.28, 0.12);
    head.rotation.x = 0.4;
    g.add(head);
  } else if (propId === "koper_bos") {
    const leather = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.32, metalness: 0.22 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.85 });
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 6, 12, Math.PI), leather);
    handle.position.set(0, -0.02, 0);
    g.add(handle);
    const box = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.32, 0.44, 3, 0.024), leather);
    box.position.set(0, -0.19, 0);
    g.add(box);
    for (const lz of [-0.12, 0.12]) {
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.04, 0.045), gold);
      latch.position.set(0, -0.06, lz);
      g.add(latch);
    }
  }

  return enableShadows(g);
}

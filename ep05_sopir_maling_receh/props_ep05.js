/**
 * props_ep05.js — High-Res Cel-Shaded 3D Props & Video-2 Macro Evidence Inserts (EP05)
 * Every prop has crisp 1024px CanvasTexture typography/artwork + clean dark ink outlines
 * so close-up inserts are razor-sharp and 100% consistent with the naskah.
 */
import * as THREE from "three";
import { createCelMaterial, addInkOutline } from "/threejs/CharacterCelDrama3D.js";

function makeCanvasTex(w, h, drawFn) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, cv, ctx };
}

/**
 * Giant stage projector screen playing looping CCTV dashcam footage of Bagas at the car console.
 */
export function createProjectorScreen() {
  const grp = new THREE.Group();

  const { tex, ctx, cv } = makeCanvasTex(1024, 600, () => {});
  const screenMat = new THREE.MeshBasicMaterial({ map: tex });

  // Matte black frame + white screen
  const frame = new THREE.Mesh(new THREE.BoxGeometry(4.65, 2.78, 0.12), createCelMaterial("#161822"));
  addInkOutline(frame, 0.012);
  grp.add(frame);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.36, 2.48), screenMat);
  screen.position.z = 0.066;
  grp.add(screen);

  // Two dark steel truss support legs
  const legMat = createCelMaterial("#242836");
  for (const sx of [-1.85, 1.85]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 2.2, 10), legMat);
    leg.position.set(sx, -2.35, 0);
    addInkOutline(leg, 0.008);
    grp.add(leg);
  }

  function updateDashcamFrame(t) {
    const W = cv.width, H = cv.height;
    // Cool night CCTV green-slate tint
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#101c24");
    bg.addColorStop(1, "#091117");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Car dashboard & steering silhouette inside CCTV frame
    ctx.fillStyle = "#182934";
    ctx.fillRect(0, 290, W, 310);
    ctx.strokeStyle = "#325266";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(240, 410, 145, 0, Math.PI * 2);
    ctx.stroke();

    // Center console tray
    ctx.fillStyle = "#223745";
    ctx.strokeStyle = "#48748f";
    ctx.lineWidth = 5;
    ctx.fillRect(420, 320, 310, 210);
    ctx.strokeRect(420, 320, 310, 210);

    // Stylized Rp10.000 bill resting on console & animated hand reaching in!
    const cycle = (t * 0.45) % 1.0;
    const grab = Math.sin(Math.min(1, cycle * 1.4) * Math.PI);
    const handX = 880 - grab * 305;
    const handY = 470 - grab * 65;

    // Rp10.000 note (moves with hand after grab peak)
    const billX = cycle > 0.35 && cycle < 0.85 ? handX - 55 : 515;
    const billY = cycle > 0.35 && cycle < 0.85 ? handY - 12 : 400;
    ctx.save();
    ctx.translate(billX, billY);
    ctx.rotate(-0.12);
    ctx.fillStyle = "#8a5ea8";
    ctx.strokeStyle = "#e8d6ff";
    ctx.lineWidth = 3;
    ctx.fillRect(-55, -26, 110, 52);
    ctx.strokeRect(-55, -26, 110, 52);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 22px Poppins, sans-serif";
    ctx.fillText("10000", -36, 8);
    ctx.restore();

    // Chauffeur white sleeve + hand reaching onto console
    ctx.save();
    ctx.fillStyle = "#dbe4ec";
    ctx.strokeStyle = "#0b141a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(W + 30, 540);
    ctx.lineTo(handX + 35, handY + 25);
    ctx.lineTo(handX + 55, handY - 35);
    ctx.lineTo(W + 30, 440);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#cfa98f";
    ctx.beginPath();
    ctx.ellipse(handX, handY, 54, 34, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Red target box highlight around hand/money!
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(435, 330, 280, 190);
    ctx.setLineDash([]);

    // Scanlines
    ctx.fillStyle = "rgba(0, 0, 0, 0.20)";
    for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);

    // CCTV HUD overlay
    const blinkOn = Math.floor(t * 2.2) % 2 === 0;
    if (blinkOn) {
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(54, 52, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 32px monospace";
    ctx.fillText("REC  DASHCAM CAM-01", 82, 62);
    ctx.fillStyle = "#94e2ff";
    ctx.font = "700 26px monospace";
    ctx.fillText("22:14:08  •  GARASI UTAMA", 42, H - 34);
    ctx.fillStyle = "#fde047";
    ctx.font = "800 26px Poppins, sans-serif";
    ctx.fillText("BUKTI PENGAMBILAN UANG", W - 385, 62);

    tex.needsUpdate = true;
  }

  updateDashcamFrame(0);
  grp.userData.update = updateDashcamFrame;
  return grp;
}

export function createMicrophone() {
  const grp = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.013, 0.19, 12), createCelMaterial("#232733"));
  addInkOutline(handle, 0.0025);
  grp.add(handle);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), createCelMaterial("#94a3b8"));
  head.position.y = 0.105;
  addInkOutline(head, 0.0028);
  grp.add(head);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.004, 8, 16), createCelMaterial("#facc15"));
  ring.rotation.x = Math.PI * 0.5;
  ring.position.y = 0.105;
  grp.add(ring);
  return grp;
}

/**
 * Thick Kraft Brown Envelope sealed with bold Red Tape — with interactive tear + deed slide-out!
 */
export function createBrownEnvelope() {
  const grp = new THREE.Group();
  const { tex } = makeCanvasTex(512, 680, (ctx, W, H) => {
    ctx.fillStyle = "#b5834c";
    ctx.fillRect(0, 0, W, H);
    // Paper kraft subtle grain & border
    ctx.strokeStyle = "#6e4b27";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, W - 16, H - 16);
    // Flap fold lines
    ctx.beginPath();
    ctx.moveTo(12, 12);
    ctx.lineTo(W / 2, 150);
    ctx.lineTo(W - 12, 12);
    ctx.stroke();
    // Bold RED SEAL TAPE across flap!
    ctx.fillStyle = "#c81e2b";
    ctx.fillRect(140, 108, 232, 48);
    ctx.strokeStyle = "#5c0d14";
    ctx.lineWidth = 4;
    ctx.strokeRect(140, 108, 232, 48);
    ctx.fillStyle = "#fff5f5";
    ctx.font = "800 22px Poppins, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("RAHASIA • PRIBADI", W / 2, 140);
    // Subtle formal stamp at bottom
    ctx.fillStyle = "#4d3216";
    ctx.font = "700 24px Poppins, sans-serif";
    ctx.fillText("UNTUK: BPK. WIJAYA", W / 2, 340);
    ctx.font = "700 18px Poppins, sans-serif";
    ctx.fillText("BUKA SETELAH SAYA PERGI", W / 2, 380);
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.27, 0.022, 0.35),
    createCelMaterial(0xffffff, { map: tex })
  );
  addInkOutline(body, 0.0032);
  grp.add(body);

  // Torn top strip (visible & lifting off during rip!)
  const tornStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.274, 0.026, 0.055),
    createCelMaterial("#b5834c")
  );
  tornStrip.position.set(0, 0.002, -0.15);
  addInkOutline(tornStrip, 0.0025);
  grp.add(tornStrip);

  // Official green/blue legal folio peeking out when opened
  const innerDeed = new THREE.Mesh(
    new THREE.BoxGeometry(0.245, 0.015, 0.32),
    createCelMaterial("#1e5b4f")
  );
  innerDeed.position.set(0, 0.003, 0);
  innerDeed.visible = false;
  addInkOutline(innerDeed, 0.0025);
  grp.add(innerDeed);

  grp.userData.setRip = (p) => {
    const k = Math.max(0, Math.min(1, p));
    if (k <= 0.01) {
      tornStrip.position.set(0, 0.002, -0.15);
      tornStrip.rotation.set(0, 0, 0);
      innerDeed.visible = false;
    } else {
      tornStrip.position.set(k * 0.14, k * 0.08, -0.15 - k * 0.06);
      tornStrip.rotation.set(k * 0.5, k * 0.35, -k * 0.65);
      innerDeed.visible = true;
      innerDeed.position.set(0, 0.008, -k * 0.22);
    }
  };
  return grp;
}

/**
 * Macro Close-Up Legal Deed Insert: "AKTA KEPEMILIKAN RUMAH & PENCABUTAN HAK WARIS"
 */
export function createLegalDeedInsert() {
  const grp = new THREE.Group();
  const { tex } = makeCanvasTex(960, 1280, (ctx, W, H) => {
    // Rich cream archival legal paper inside deep emerald folder
    ctx.fillStyle = "#164e3f";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fbf7ec";
    ctx.fillRect(36, 36, W - 72, H - 72);
    ctx.strokeStyle = "#b8860b";
    ctx.lineWidth = 10;
    ctx.strokeRect(56, 56, W - 112, H - 112);
    ctx.strokeStyle = "#164e3f";
    ctx.lineWidth = 3;
    ctx.strokeRect(72, 72, W - 144, H - 144);

    // Gold notary crest emblem at top
    ctx.fillStyle = "#ca8a04";
    ctx.beginPath();
    ctx.arc(W / 2, 162, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#713f12";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = "#fefce8";
    ctx.font = "800 38px serif";
    ctx.textAlign = "center";
    ctx.fillText("⚖", W / 2, 176);

    ctx.fillStyle = "#134e4a";
    ctx.font = "800 34px Poppins, sans-serif";
    ctx.fillText("SERTIFIKAT HAK MILIK RUMAH", W / 2, 268);
    ctx.fillStyle = "#991b1b";
    ctx.font = "800 38px Poppins, sans-serif";
    ctx.fillText("& PENCABUTAN HAK WARIS", W / 2, 322);

    ctx.fillStyle = "#334155";
    ctx.fillRect(110, 352, W - 220, 4);

    // Crisp readable legal details
    ctx.textAlign = "left";
    ctx.fillStyle = "#1e293b";
    ctx.font = "700 26px Poppins, sans-serif";
    const lines = [
      "NO. AKTA   : 048 / NOT-WAS / 2027",
      "OBJEK ASET : RUMAH MEGAH KEDIAMAN WIJAYA",
      "PEMILIK ASLI: ALM. RATNA WIJAYA (ISTRI I)",
      "",
      "MENETAPKAN SECARA SAH & MENGIKAT:",
      "1. Seluruh hak kepemilikan rumah dan aset",
      "   dialihkan sesuai klausul wasiat rahasia.",
      "2. Hak waris & kuasa aset atas nama",
      "   BPK. WIJAYA & IBU CLARA resmi DICABUT",
      "   akibat pelanggaran klausul keselamatan.",
    ];
    let ly = 420;
    for (const ln of lines) {
      ctx.fillText(ln, 112, ly);
      ly += 52;
    }

    // Wet red angled notary stamp: "DISAHKAN HARI INI"
    ctx.save();
    ctx.translate(W * 0.62, 1020);
    ctx.rotate(-0.18);
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 10;
    ctx.strokeRect(-220, -68, 440, 136);
    ctx.lineWidth = 3;
    ctx.strokeRect(-208, -56, 416, 112);
    ctx.fillStyle = "rgba(220, 38, 38, 0.10)";
    ctx.fillRect(-220, -68, 440, 136);
    ctx.fillStyle = "#dc2626";
    ctx.textAlign = "center";
    ctx.font = "800 38px Poppins, sans-serif";
    ctx.fillText("DISAHKAN HARI INI", 0, -4);
    ctx.font = "700 24px Poppins, sans-serif";
    ctx.fillText("NOTARIS & KUASA WASIAT SAH", 0, 36);
    ctx.restore();

    // Signature scribble at bottom-left
    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(140, 1045);
    ctx.bezierCurveTo(180, 980, 230, 1080, 290, 1010);
    ctx.bezierCurveTo(320, 985, 340, 1040, 375, 1025);
    ctx.stroke();
    ctx.fillStyle = "#334155";
    ctx.font = "700 20px Poppins, sans-serif";
    ctx.fillText("Kuasa Pelaksana Wasiat", 130, 1100);
  });

  const doc = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.90, 0.024),
    createCelMaterial(0xffffff, { map: tex })
  );
  addInkOutline(doc, 0.006);
  grp.add(doc);
  return grp;
}

/**
 * Crystal champagne flute with golden liquid that ripples when Bu Clara trembles!
 */
export function createChampagneFlute() {
  const grp = new THREE.Group();
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.58,
    roughness: 0.08,
    metalness: 0.1,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.008, 16), glassMat);
  grp.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.006, 0.095, 10), glassMat);
  stem.position.y = 0.05;
  grp.add(stem);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.015, 0.125, 16, 1, true), glassMat);
  bowl.position.y = 0.155;
  addInkOutline(bowl, 0.002, 0x334155);
  grp.add(bowl);

  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.027, 0.014, 0.082, 16),
    createCelMaterial("#facc15", { transparent: true, opacity: 0.88 })
  );
  liquid.position.y = 0.142;
  grp.add(liquid);
  grp.userData.liquid = liquid;
  return grp;
}

export function createFlashlight() {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.21, 14), createCelMaterial("#272b36"));
  body.rotation.x = Math.PI * 0.5;
  addInkOutline(body, 0.0025);
  grp.add(body);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.023, 0.055, 14), createCelMaterial("#3f4554"));
  head.rotation.x = Math.PI * 0.5;
  head.position.z = 0.12;
  addInkOutline(head, 0.0025);
  grp.add(head);
  const lens = new THREE.Mesh(
    new THREE.CircleGeometry(0.031, 14),
    new THREE.MeshBasicMaterial({ color: 0xfffbeb })
  );
  lens.position.z = 0.149;
  grp.add(lens);
  // Soft volumetric translucent flashlight beam cone!
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 1.35, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfef3c7,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  beam.rotation.x = -Math.PI * 0.5;
  beam.position.z = 0.82;
  grp.add(beam);
  return grp;
}

export function createWrench() {
  const grp = new THREE.Group();
  const mat = createCelMaterial("#cbd5e1");
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.012, 0.26), mat);
  addInkOutline(bar, 0.0022);
  grp.add(bar);
  const jaw = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.009, 6, 12, Math.PI * 1.45), mat);
  jaw.rotation.x = Math.PI * 0.5;
  jaw.position.z = 0.14;
  addInkOutline(jaw, 0.002);
  grp.add(jaw);
  return grp;
}

export function createUmbrella() {
  const grp = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.92, 10), createCelMaterial("#1e2028"));
  pole.position.y = 0.42;
  addInkOutline(pole, 0.002);
  grp.add(pole);
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.36),
    createCelMaterial("#181c26", { side: THREE.DoubleSide })
  );
  canopy.position.y = 0.62;
  addInkOutline(canopy, 0.005);
  grp.add(canopy);
  return grp;
}

export function createSmartphone() {
  const grp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.145, 0.012), createCelMaterial("#11131a"));
  addInkOutline(body, 0.002);
  grp.add(body);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.066, 0.132),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  screen.position.z = 0.007;
  grp.add(screen);
  return grp;
}

/**
 * Stylized Indonesian Rupiah Banknote (Rp10.000 violet or Rp5.000 warm amber).
 */
export function createRupiahBill(denom = 10000) {
  const is10k = denom === 10000;
  const { tex } = makeCanvasTex(512, 240, (ctx, W, H) => {
    ctx.fillStyle = is10k ? "#7e519e" : "#b8793e";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = is10k ? "#e9d8f5" : "#fae8d0";
    ctx.fillRect(18, 18, W - 36, H - 36);
    ctx.fillStyle = is10k ? "#6b3f8c" : "#9c5e27";
    ctx.fillRect(28, 28, W - 56, 48);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 32px Poppins, sans-serif";
    ctx.fillText("BANK INDONESIA", 44, 62);
    ctx.fillStyle = is10k ? "#4c1d6e" : "#6e3b10";
    ctx.font = "800 72px Poppins, sans-serif";
    ctx.fillText(is10k ? "10000" : "5000", 48, 168);
    ctx.font = "700 24px Poppins, sans-serif";
    ctx.fillText(is10k ? "SEPULUH RIBU RUPIAH" : "LIMA RIBU RUPIAH", 48, 206);
    // Decorative medallion circle on right
    ctx.strokeStyle = is10k ? "#7e519e" : "#b8793e";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(410, 142, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = is10k ? "#7e519e" : "#b8793e";
    ctx.font = "800 30px Poppins, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Rp", 410, 152);
  });

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.145, 0.004, 0.068),
    createCelMaterial(0xffffff, { map: tex })
  );
  addInkOutline(mesh, 0.0016);
  return mesh;
}

/**
 * Translucent Ziplock Evidence Pouch holding a Rupiah note + handwritten date/location label!
 */
export function createZiplockEvidencePouch(denom = 10000, dateStr = "14/03", placeStr = "Bengkel Km 9") {
  const grp = new THREE.Group();
  const bill = createRupiahBill(denom);
  bill.scale.set(0.86, 1, 0.86);
  bill.position.set(0, 0.003, 0.012);
  grp.add(bill);

  // Translucent plastic bag shell with red zip strip + crisp handwritten white sticker label!
  const { tex } = makeCanvasTex(512, 384, (ctx, W, H) => {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "rgba(230, 244, 255, 0.28)";
    ctx.fillRect(0, 0, W, H);
    // Red ziplock seal bar at top
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(0, 24, W, 14);
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.fillRect(0, 38, W, 6);
    // Crisp plastic edge shine
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H - 10);
    // White handwritten evidence tape label at bottom!
    ctx.fillStyle = "#fffdf5";
    ctx.fillRect(28, H - 118, W - 56, 94);
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 4;
    ctx.strokeRect(28, H - 118, W - 56, 94);
    ctx.fillStyle = "#b91c1c";
    ctx.font = "800 32px Poppins, sans-serif";
    ctx.fillText(`BUKTI ${dateStr}`, 46, H - 76);
    ctx.fillStyle = "#0f172a";
    ctx.font = "700 28px Poppins, sans-serif";
    ctx.fillText(placeStr, 46, H - 38);
  });

  const bag = new THREE.Mesh(
    new THREE.BoxGeometry(0.165, 0.011, 0.125),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  bag.position.y = 0.006;
  grp.add(bag);
  return grp;
}

/**
 * Macro Insert: Workshop Receipt with Red Stamp "BAUT SELANG REM SENGAJA DILONGGARKAN" + Loose Bolt!
 */
export function createBrakeReceiptInsert() {
  const grp = new THREE.Group();
  const { tex } = makeCanvasTex(900, 1100, (ctx, W, H) => {
    ctx.fillStyle = "#f8f5ea";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 18, W - 36, H - 36);

    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "center";
    ctx.font = "800 40px Poppins, sans-serif";
    ctx.fillText("NOTA PEMERIKSAAN BENGKEL", W / 2, 102);
    ctx.font = "700 26px monospace";
    ctx.fillText("PLAT: B 1880 WJY  •  SEDAN HITAM", W / 2, 152);
    ctx.fillRect(60, 180, W - 120, 4);

    ctx.textAlign = "left";
    ctx.font = "700 28px monospace";
    const rows = [
      "TGL CEK  : 19 AGUSTUS — 05:45 WIB",
      "TEMUAN   : KALIPER REM DEPAN KANAN",
      "KONDISI  : MINYAK REM BOCOR HALUS",
      "PENYEBAB : BEKAS KUNCI PAS BARU",
      "           (BUKAN AUS NORMAL!)",
      "TINDAKAN : DIKENCANGKAN DARURAT",
      "           OLEH SOPIR (BAGAS)",
    ];
    let y = 250;
    for (const r of rows) {
      ctx.fillText(r, 72, y);
      y += 58;
    }

    // Giant urgent red angled warning stamp!
    ctx.save();
    ctx.translate(W / 2, 825);
    ctx.rotate(-0.14);
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 12;
    ctx.strokeRect(-365, -96, 730, 192);
    ctx.fillStyle = "rgba(220, 38, 38, 0.12)";
    ctx.fillRect(-365, -96, 730, 192);
    ctx.fillStyle = "#dc2626";
    ctx.textAlign = "center";
    ctx.font = "800 42px Poppins, sans-serif";
    ctx.fillText("BAUT SELANG REM", 0, -18);
    ctx.fillText("SENGAJA DILONGGARKAN!", 0, 44);
    ctx.restore();
  });

  const paper = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.008, 0.52),
    createCelMaterial(0xffffff, { map: tex })
  );
  addInkOutline(paper, 0.004);
  grp.add(paper);

  // Realistic 3D steel hex bolt resting on top corner of receipt!
  const boltMat = createCelMaterial("#94a3b8");
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.018, 6), boltMat);
  head.position.set(0.13, 0.026, -0.15);
  head.rotation.set(0.3, 0.5, 1.35);
  addInkOutline(head, 0.0025);
  grp.add(head);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.075, 10), boltMat);
  shaft.position.set(0.165, 0.020, -0.14);
  shaft.rotation.set(0.3, 0.5, 1.35);
  addInkOutline(shaft, 0.0022);
  grp.add(shaft);

  return grp;
}

/**
 * Macro Insert: Heart Medication Bottle + Gold-Framed Portrait of Almarhumah Istri Pertama.
 */
export function createHeartMedAndPhotoInsert() {
  const grp = new THREE.Group();

  // 1. Amber medicine bottle with warning label
  const { tex: medTex } = makeCanvasTex(512, 320, (ctx, W, H) => {
    ctx.fillStyle = "#fffdf7";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(0, 0, W, 74);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 32px Poppins, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("OBAT JANTUNG", W / 2, 48);
    ctx.fillStyle = "#0f172a";
    ctx.font = "800 28px Poppins, sans-serif";
    ctx.fillText("BPK. WIJAYA", W / 2, 128);
    ctx.fillStyle = "#b91c1c";
    ctx.font = "800 36px Poppins, sans-serif";
    ctx.fillText("✕ DOSIS DITUKAR!", W / 2, 206);
    ctx.fillStyle = "#334155";
    ctx.font = "700 22px monospace";
    ctx.fillText("APOTEK GELAP • BUKTI LAB", W / 2, 268);
  });

  const bottleGrp = new THREE.Group();
  bottleGrp.position.set(-0.15, 0, 0.06);
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.056, 0.17, 20),
    createCelMaterial("#b45309")
  );
  glass.position.y = 0.085;
  addInkOutline(glass, 0.0032);
  bottleGrp.add(glass);

  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.058, 0.105, 20, 1, true, -Math.PI * 0.6, Math.PI * 1.2),
    createCelMaterial(0xffffff, { map: medTex })
  );
  label.position.y = 0.086;
  bottleGrp.add(label);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 0.036, 18),
    createCelMaterial("#f8fafc")
  );
  cap.position.y = 0.185;
  addInkOutline(cap, 0.0028);
  bottleGrp.add(cap);
  grp.add(bottleGrp);

  // 2. Gold framed portrait of Almarhumah Istri Pertama (warm cel-art tribute!)
  const { tex: photoTex } = makeCanvasTex(512, 640, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#f5e6cc");
    g.addColorStop(1, "#dfc298");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Warm gentle anime portrait of Ibu Ratna (kebaya cream & kind smile)
    ctx.fillStyle = "#5a4134"; // soft bun hair
    ctx.beginPath();
    ctx.arc(W / 2, 235, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f2ccb0"; // oval face
    ctx.beginPath();
    ctx.ellipse(W / 2, 260, 88, 106, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2b1c18";
    ctx.lineWidth = 5;
    ctx.stroke();
    // Hair bangs
    ctx.fillStyle = "#453026";
    ctx.beginPath();
    ctx.arc(W / 2, 222, 92, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    // Kind smiling eyes
    ctx.strokeStyle = "#261816";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    for (const sx of [-36, 36]) {
      ctx.beginPath();
      ctx.arc(W / 2 + sx, 266, 18, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    // Gentle warm smile
    ctx.beginPath();
    ctx.arc(W / 2, 306, 22, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // Cream kebaya shoulders
    ctx.fillStyle = "#fff8eb";
    ctx.beginPath();
    ctx.ellipse(W / 2, 520, 165, 150, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Bottom ribbon label
    ctx.fillStyle = "rgba(42, 28, 22, 0.85)";
    ctx.fillRect(0, H - 92, W, 92);
    ctx.fillStyle = "#fde68a";
    ctx.textAlign = "center";
    ctx.font = "800 28px Poppins, sans-serif";
    ctx.fillText("ALM. IBU RATNA WIJAYA", W / 2, H - 38);
  });

  const frameGrp = new THREE.Group();
  frameGrp.position.set(0.14, 0.155, -0.02);
  frameGrp.rotation.set(-0.22, -0.25, 0);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.30, 0.022), createCelMaterial("#ca8a04"));
  addInkOutline(frame, 0.0035);
  frameGrp.add(frame);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.255), new THREE.MeshBasicMaterial({ map: photoTex }));
  pic.position.z = 0.013;
  frameGrp.add(pic);
  grp.add(frameGrp);

  return grp;
}

/**
 * Iconic Video-2 ID Card Reveal: Black & Gold Embossed Legal Investigator Card!
 */
export function createLawyerCardInsert() {
  const grp = new THREE.Group();
  const { tex } = makeCanvasTex(1024, 620, (ctx, W, H) => {
    // Rich obsidian matte card with gold geometric double border
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#14161f");
    g.addColorStop(0.5, "#1f2230");
    g.addColorStop(1, "#101219");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 10;
    ctx.strokeRect(26, 26, W - 52, H - 52);
    ctx.strokeStyle = "rgba(234, 179, 8, 0.45)";
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, W - 84, H - 84);

    // Gold crest header
    ctx.fillStyle = "#facc15";
    ctx.textAlign = "center";
    ctx.font = "800 52px serif";
    ctx.fillText("⚖", W / 2, 128);

    ctx.fillStyle = "#fde047";
    ctx.font = "800 42px Poppins, sans-serif";
    ctx.fillText("KANTOR HUKUM & NOTARIS WASIAT", W / 2, 202);

    ctx.fillStyle = "#eab308";
    ctx.fillRect(140, 232, W - 280, 4);

    // Crimson/Gold Authority Banner (Video 2 "TIM ANTI PENIPUAN" punch!)
    ctx.fillStyle = "#991b1b";
    ctx.fillRect(130, 272, W - 260, 88);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 4;
    ctx.strokeRect(130, 272, W - 260, 88);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 42px Poppins, sans-serif";
    ctx.fillText("KUASA PELAKSANA WASIAT", W / 2, 330);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 46px Poppins, sans-serif";
    ctx.fillText("BAGAS PRATAMA, S.H.", W / 2, 444);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "700 26px Poppins, sans-serif";
    ctx.fillText("TIM INVESTIGASI & PERLINDUNGAN ASET KELUARGA", W / 2, 502);
    ctx.fillStyle = "#facc15";
    ctx.font = "700 22px monospace";
    ctx.fillText("MANDAT RESMI: ALM. RATNA WIJAYA • NO. REG 048/W", W / 2, 548);
  });

  const card = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.34, 0.014),
    createCelMaterial(0xffffff, { map: tex })
  );
  addInkOutline(card, 0.005);
  grp.add(card);
  return grp;
}

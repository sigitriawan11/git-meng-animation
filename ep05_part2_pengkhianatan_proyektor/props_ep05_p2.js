/**
 * props_ep05_p2.js — High-Res Cel-Shaded 3D Props & Macro Evidence Inserts (EP05 Part 2)
 * "Pengkhianatan di Layar Proyektor"
 *  1. Multi-mode Giant Stage Projector (Off / CCTV Kamar Brankas / Live Audio Dashcam Waveform / Alert)
 *  2. Dawn Pill-Swap Flashback Macro Insert (Fake Vitamin vs Real Heart Medicine + Bagas's hand)
 *  3. Hospital Medical Record Tablet (Hand prop + 1024px Macro Insert with pulsing red blood-type circle)
 *  4. Animated Opening 3D Antique Gold Locket (Engraved lid swinging open to Ibu Ratna & Little Boy portrait!)
 *  5. Ballroom & Garage Props (Legal Deed folio, Smartphones with camera flash, Wrench, Flashlight, Champagne Flute)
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
 * 1. GIANT MULTI-MODE STAGE PROJECTOR SCREEN (Part 2 Signature Centerpiece!)
 * Modes: "off" | "cctv_vault" | "dashcam_audio" | "exposed_alert"
 */
export function createPart2ProjectorScreen() {
  const grp = new THREE.Group();
  const { tex, ctx, cv } = makeCanvasTex(1024, 600, () => {});
  const screenMat = new THREE.MeshBasicMaterial({ map: tex });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(4.80, 2.86, 0.14), createCelMaterial("#141722"));
  addInkOutline(frame, 0.012);
  grp.add(frame);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.52, 2.58), screenMat);
  screen.position.z = 0.075;
  grp.add(screen);

  // Truss support legs
  const legMat = createCelMaterial("#232736");
  for (const sx of [-1.92, 1.92]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 2.25, 10), legMat);
    leg.position.set(sx, -2.38, 0);
    addInkOutline(leg, 0.008);
    grp.add(leg);
  }

  function updateScreen(mode, t, activeSpeaker = null) {
    const W = cv.width, H = cv.height;

    if (mode === "off") {
      ctx.fillStyle = "#080a10";
      ctx.fillRect(0, 0, W, H);
      // Subtle standby dot
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.arc(W - 36, H - 28, 7, 0, Math.PI * 2);
      ctx.fill();
      tex.needsUpdate = true;
      return;
    }

    if (mode === "cctv_vault") {
      // Moody night-vision teal/slate CCTV security feed of Master Vault Room!
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#12212b");
      bg.addColorStop(1, "#0a131a");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Room wall molding + bookshelves silhouette
      ctx.fillStyle = "#172834";
      ctx.fillRect(0, 95, W, 380);
      ctx.fillStyle = "#0e1a22";
      ctx.fillRect(0, 475, W, 125);

      // OPEN HEAVY STEEL WALL SAFE (Portrait-safe x=182..328)
      ctx.fillStyle = "#263b4a";
      ctx.strokeStyle = "#527892";
      ctx.lineWidth = 6;
      ctx.fillRect(195, 195, 145, 225);
      ctx.strokeRect(195, 195, 145, 225);
      ctx.fillStyle = "#091117";
      ctx.fillRect(212, 214, 112, 186);
      ctx.fillStyle = "#355063";
      ctx.beginPath();
      ctx.moveTo(195, 195);
      ctx.lineTo(154, 216);
      ctx.lineTo(154, 434);
      ctx.lineTo(195, 420);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#94c6e7";
      ctx.font = "800 20px monospace";
      ctx.textAlign = "center";
      ctx.fillText("BRANKAS", 268, 182);

      // Animated subtle handoff motion between Bu Clara (left-center) and Rendra (right-center)
      const sway = Math.sin(t * 2.4) * 6;

      // === BU CLARA SILHOUETTE / CEL CCTV FIGURE (x=405) ===
      ctx.save();
      ctx.translate(405, 300);
      ctx.fillStyle = "#5a293c";
      ctx.strokeStyle = "#0c141a";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-58, 300);
      ctx.lineTo(-44, 42);
      ctx.quadraticCurveTo(0, 22, 44, 42);
      ctx.lineTo(60, 300);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2b2029";
      ctx.beginPath();
      ctx.arc(-40, -40, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#c8b3a8";
      ctx.beginPath();
      ctx.ellipse(2, -32, 40, 48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2b2029";
      ctx.beginPath();
      ctx.arc(0, -46, 42, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c8b3a8";
      ctx.beginPath();
      ctx.moveTo(30, 74);
      ctx.lineTo(132 + sway, 92);
      ctx.lineTo(132 + sway, 122);
      ctx.lineTo(30, 114);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // === RENDRA CEL CCTV FIGURE (x=668 — CHARCOAL SUIT + GLINTING GLASSES!) ===
      ctx.save();
      ctx.translate(668, 292);
      ctx.fillStyle = "#3a4959";
      ctx.strokeStyle = "#0b131a";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-72, 310);
      ctx.lineTo(-62, 40);
      ctx.quadraticCurveTo(0, 18, 62, 40);
      ctx.lineTo(74, 310);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.moveTo(-24, 34); ctx.lineTo(24, 34); ctx.lineTo(0, 118); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#166534";
      ctx.beginPath();
      ctx.moveTo(-8, 42); ctx.lineTo(8, 42); ctx.lineTo(11, 116); ctx.lineTo(0, 130); ctx.lineTo(-11, 116); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#c4ada0";
      ctx.beginPath();
      ctx.ellipse(-4, -34, 42, 50, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1d222c";
      ctx.beginPath();
      ctx.arc(-2, -52, 44, Math.PI * 0.96, Math.PI * 2.08);
      ctx.fill();
      // SIGNATURE BRIGHT GLINTING GLASSES ON RENDRA!
      ctx.fillStyle = "rgba(224, 242, 254, 0.90)";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 4;
      ctx.fillRect(-40, -44, 30, 17);
      ctx.strokeRect(-40, -44, 30, 17);
      ctx.fillRect(-2, -44, 24, 17);
      ctx.strokeRect(-2, -44, 24, 17);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-35, -31); ctx.lineTo(-20, -42);
      ctx.moveTo(3, -31); ctx.lineTo(14, -42);
      ctx.stroke();
      ctx.fillStyle = "#3a4959";
      ctx.strokeStyle = "#0b131a";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-54, 72);
      ctx.lineTo(-132 + sway, 88);
      ctx.lineTo(-132 + sway, 122);
      ctx.lineTo(-48, 116);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // === EMERALD LEGAL DEED FOLDER BEING EXCHANGED AT CENTER (x=538) ===
      ctx.save();
      ctx.translate(538 + sway, 396);
      ctx.rotate(-0.12);
      ctx.fillStyle = "#166534";
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 4;
      ctx.fillRect(-48, -64, 96, 128);
      ctx.strokeRect(-48, -64, 96, 128);
      ctx.fillStyle = "#fef9c3";
      ctx.font = "800 18px Poppins, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("AKTA", 0, -10);
      ctx.fillText("RUMAH", 0, 14);
      ctx.restore();

      // Red face-detection / evidence tracking boxes!
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 7]);
      ctx.strokeRect(348, 208, 114, 116);
      ctx.strokeRect(610, 198, 116, 120);
      ctx.strokeStyle = "#facc15";
      ctx.strokeRect(478 + sway, 322, 120, 148);
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(220, 38, 38, 0.90)";
      ctx.fillRect(348, 174, 128, 30);
      ctx.fillRect(610, 164, 152, 30);
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 18px monospace";
      ctx.textAlign = "left";
      ctx.fillText("BU CLARA", 358, 195);
      ctx.fillText("RENDRA (ADIK)", 620, 185);

      // Scanlines
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);

      // Portrait-safe centered CCTV HUD Header & Footer!
      ctx.fillStyle = "rgba(8, 14, 22, 0.88)";
      ctx.fillRect(0, 0, W, 94);
      if (Math.floor(t * 2.2) % 2 === 0) {
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(248, 40, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 28px monospace";
      ctx.textAlign = "center";
      ctx.fillText("REC  CCTV KAMAR BRANKAS • CAM-04", W / 2 + 18, 48);
      ctx.fillStyle = "#fde047";
      ctx.font = "800 24px monospace";
      ctx.fillText("KEMARIN  16:42:19  •  RUANG BRANKAS", W / 2, 82);

      ctx.fillStyle = "rgba(10, 16, 24, 0.86)";
      ctx.fillRect(0, H - 56, W, 56);
      ctx.fillStyle = "#94e2ff";
      ctx.font = "700 22px monospace";
      ctx.textAlign = "center";
      ctx.fillText("ARSIP KEAMANAN RUMAH WIJAYA", W / 2, H - 20);

      tex.needsUpdate = true;
      return;
    }

    if (mode === "dashcam_audio" || mode === "exposed_alert") {
      // Forensic Noir Audio Dashcam Playback Screen (100% centered portrait-safe!)
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#170b14");
      bg.addColorStop(0.55, "#0d0d18");
      bg.addColorStop(1, "#16080f");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = "rgba(248, 113, 113, 0.12)";
      ctx.lineWidth = 2;
      for (let x = 0; x < W; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 0; y < H; y += 64) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // Clean 2-line centered header bar — ZERO text overlap!
      ctx.fillStyle = "rgba(153, 27, 27, 0.94)";
      ctx.fillRect(0, 0, W, 102);
      if (Math.floor(t * 2.8) % 2 === 0) {
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(240, 42, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 30px monospace";
      ctx.textAlign = "center";
      ctx.fillText("AUDIO DASHCAM • KURSI BELAKANG", W / 2 + 16, 48);
      ctx.fillStyle = "#fde047";
      ctx.font = "800 24px monospace";
      ctx.fillText("21:08:44  •  CAM-01 (B 1880 WJY)", W / 2, 86);

      const isRendra = activeSpeaker === "Rendra";
      const isClara = activeSpeaker === "Bu Clara";
      const isAlert = mode === "exposed_alert";
      const speaking = isRendra || isClara;

      ctx.textAlign = "center";
      if (isAlert) {
        ctx.fillStyle = "#ef4444";
        ctx.font = "800 44px Poppins, sans-serif";
        ctx.fillText("PENGKHIANATAN TERBONGKAR!", W / 2, 228);
        ctx.fillStyle = "#fde047";
        ctx.font = "800 26px Poppins, sans-serif";
        ctx.fillText("BUKTI BRANKAS & DASHCAM TERSIMPAN", W / 2, 294);
      } else {
        const badgeLabel = isRendra
          ? "SUARA: RENDRA (ADIK)"
          : (isClara ? "SUARA: BU CLARA (ISTRI)" : "MEMUTAR REKAMAN MOBIL...");
        const badgeBg = isRendra ? "#14532d" : (isClara ? "#9f1239" : "#1e293b");
        ctx.fillStyle = badgeBg;
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(236, 126, W - 472, 62, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 28px Poppins, sans-serif";
        ctx.fillText(badgeLabel, W / 2, 166);
      }

      // Live 26-bar animated crimson/amber audio waveform centered cleanly in middle 60%!
      const bars = 26;
      const barW = 14;
      const gap = 8;
      const totalW = bars * (barW + gap);
      const x0 = (W - totalW) / 2;
      const cy = isAlert ? 420 : 352;

      for (let i = 0; i < bars; i++) {
        const centerWeight = 1.0 - Math.abs((i - bars / 2) / (bars / 2)) * 0.62;
        const energy = speaking
          ? (0.28 + 0.72 * Math.abs(Math.sin(t * 11.5 + i * 0.62) * Math.cos(t * 6.8 - i * 0.35))) * centerWeight
          : (0.08 + 0.10 * Math.abs(Math.sin(t * 4.0 + i * 0.5))) * centerWeight;
        const bh = Math.max(12, energy * 230);
        const barColor = isRendra
          ? (energy > 0.55 ? "#4ade80" : "#ef4444")
          : (energy > 0.55 ? "#fde047" : "#f43f5e");
        ctx.fillStyle = barColor;
        ctx.beginPath();
        ctx.roundRect(x0 + i * (barW + gap), cy - bh / 2, barW, bh, 6);
        ctx.fill();
      }

      // Centered horizontal timeline scrub bar
      ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
      ctx.fillRect(220, H - 78, W - 440, 10);
      const prog = (t * 0.08) % 1.0;
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(220, H - 78, (W - 440) * prog, 10);
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(220 + (W - 440) * prog, H - 73, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "700 22px monospace";
      ctx.textAlign = "center";
      ctx.fillText("LIVE PLAYBACK • SPEAKER AULA", W / 2, H - 28);

      ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
      for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);

      tex.needsUpdate = true;
    }
  }

  updateScreen("off", 0);
  grp.userData.updateScreen = updateScreen;
  return grp;
}

/**
 * 2. FLASHBACK MACRO INSERT #1: DAWN PILL-SWAP SCENE
 * "Setiap subuh, ia menukar balik obat palsu itu dengan obat asli... memakai gajinya yang dipotong."
 */
export function createPillSwapInsert() {
  const grp = new THREE.Group();

  // Warm dawn wooden bedside/tabletop base
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.06, 0.85),
    createCelMaterial("#593a28")
  );
  desk.position.set(0, -0.03, 0);
  addInkOutline(desk, 0.005);
  grp.add(desk);

  // Weekly pill organizer box (Center: 4 compartments!)
  const orgMat = createCelMaterial("#e2e8f0");
  const organizer = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.16), orgMat);
  organizer.position.set(0, 0.028, 0.06);
  addInkOutline(organizer, 0.004);
  grp.add(organizer);

  // Compartments + bright red-white REAL heart capsules resting inside!
  const realPillRed = createCelMaterial("#dc2626");
  const realPillWht = createCelMaterial("#ffffff");
  const fakePillMat = createCelMaterial("#cbd5e1");
  for (let i = 0; i < 4; i++) {
    const cx = -0.165 + i * 0.11;
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.014, 0.12), createCelMaterial("#94a3b8"));
    slot.position.set(cx, 0.056, 0.06);
    grp.add(slot);

    // Put real bright red-white capsules in first 3 slots
    if (i < 3) {
      const cap = new THREE.Group();
      const topHalf = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.018, 6, 10), realPillRed);
      topHalf.position.x = -0.008;
      topHalf.rotation.z = Math.PI * 0.5;
      const botHalf = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.018, 6, 10), realPillWht);
      botHalf.position.x = 0.008;
      botHalf.rotation.z = Math.PI * 0.5;
      cap.add(topHalf, botHalf);
      cap.position.set(cx, 0.072, 0.06);
      cap.rotation.y = 0.35 + i * 0.4;
      grp.add(cap);
    }
  }

  // LEFT BOTTLE: FAKE VITAMIN (Crossed out with bold red "PALSU!" warning label)
  const { tex: fakeLblTex } = makeCanvasTex(512, 320, (ctx, W, H) => {
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, 0, W, 62);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 32px Poppins, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("VITAMIN KOSONG", W / 2, 42);
    ctx.fillStyle = "#dc2626";
    ctx.font = "800 58px Poppins, sans-serif";
    ctx.fillText("OBAT PALSU!", W / 2, 162);
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 10;
    ctx.strokeRect(26, 98, W - 52, 92);
    ctx.fillStyle = "#334155";
    ctx.font = "700 24px Poppins, sans-serif";
    ctx.fillText("DITUKAR RENDRA & CLARA", W / 2, 258);
  });
  const fakeBottle = new THREE.Group();
  fakeBottle.position.set(-0.22, 0.145, -0.18);
  fakeBottle.rotation.set(0, 0.12, 0.16);
  const fbBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.080, 0.080, 0.24, 22),
    createCelMaterial("#cbd5e1")
  );
  addInkOutline(fbBody, 0.004);
  fakeBottle.add(fbBody);
  const fbCap = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.048, 18), createCelMaterial("#64748b"));
  fbCap.position.y = 0.142;
  addInkOutline(fbCap, 0.003);
  fakeBottle.add(fbCap);
  const fbTag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.15),
    new THREE.MeshBasicMaterial({ map: fakeLblTex })
  );
  fbTag.position.set(0, 0.01, 0.086);
  addInkOutline(fbTag, 0.003);
  fakeBottle.add(fbTag);
  grp.add(fakeBottle);

  // Spilled chalky fake pills tossed beside fake bottle
  for (const [px, pz, ry] of [[-0.22, 0.22, 0.4], [-0.28, 0.26, 1.1], [-0.15, 0.26, -0.5]]) {
    const fp = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.022, 6, 8), fakePillMat);
    fp.rotation.set(Math.PI * 0.5, 0, ry);
    fp.position.set(px, 0.014, pz);
    addInkOutline(fp, 0.002);
    grp.add(fp);
  }

  // RIGHT BOTTLE: REAL HEART MEDICATION (Amber prescription bottle + emerald pharmacy label!)
  const { tex: realLblTex } = makeCanvasTex(512, 320, (ctx, W, H) => {
    ctx.fillStyle = "#ecfdf5";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#047857";
    ctx.fillRect(0, 0, W, 68);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 32px Poppins, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("OBAT JANTUNG ASLI", W / 2, 46);
    ctx.fillStyle = "#065f46";
    ctx.font = "800 36px Poppins, sans-serif";
    ctx.fillText("RESEP BPK. WIJAYA", W / 2, 146);
    ctx.fillStyle = "#dc2626";
    ctx.font = "800 30px Poppins, sans-serif";
    ctx.fillText("♥ PENYELAMAT NYAWA", W / 2, 206);
    ctx.fillStyle = "#1e293b";
    ctx.font = "700 22px Poppins, sans-serif";
    ctx.fillText("APOTEK RESMI • DIBELI BAGAS", W / 2, 272);
  });
  const realBottle = new THREE.Group();
  realBottle.position.set(0.22, 0.15, -0.17);
  realBottle.rotation.y = -0.10;
  const rbBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.084, 0.084, 0.25, 22),
    createCelMaterial("#b45309")
  );
  addInkOutline(rbBody, 0.004);
  realBottle.add(rbBody);
  const rbCap = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.052, 18), createCelMaterial("#f8fafc"));
  rbCap.position.y = 0.15;
  addInkOutline(rbCap, 0.003);
  realBottle.add(rbCap);
  const rbTag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.25, 0.155),
    new THREE.MeshBasicMaterial({ map: realLblTex })
  );
  rbTag.position.set(0, 0.01, 0.090);
  addInkOutline(rbTag, 0.003);
  realBottle.add(rbTag);
  grp.add(realBottle);

  // Small Pharmacy Receipt ("STRUK APOTEK • GAJI BAGAS") resting front-center-right!
  const { tex: recTex } = makeCanvasTex(360, 220, (ctx, W, H) => {
    ctx.fillStyle = "#fffbeb";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, W - 16, H - 16);
    ctx.fillStyle = "#1e293b";
    ctx.font = "800 24px monospace";
    ctx.textAlign = "center";
    ctx.fillText("STRUK APOTEK RESMI", W / 2, 52);
    ctx.font = "700 22px monospace";
    ctx.fillText("Obat Jantung Asli x1", W / 2, 102);
    ctx.fillStyle = "#b91c1c";
    ctx.font = "800 26px Poppins, sans-serif";
    ctx.fillText("LUNAS • GAJI BAGAS", W / 2, 162);
  });
  const receipt = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.006, 0.17),
    createCelMaterial(0xffffff, { map: recTex })
  );
  receipt.position.set(0.14, 0.008, 0.25);
  receipt.rotation.y = -0.10;
  addInkOutline(receipt, 0.0025);
  grp.add(receipt);

  // Animated Chauffeur White-Cuffed Hand placing the 4th REAL red-white heart pill into the organizer!
  const handGrp = new THREE.Group();
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.28, 16), createCelMaterial("#f4f6f9"));
  cuff.rotation.z = Math.PI * 0.42;
  cuff.position.set(0.24, 0.14, 0);
  addInkOutline(cuff, 0.003);
  handGrp.add(cuff);

  const skinMat = createCelMaterial("#f2cbb0");
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), skinMat);
  palm.scale.set(1.25, 0.72, 0.92);
  palm.position.set(0.08, 0.075, 0);
  addInkOutline(palm, 0.003);
  handGrp.add(palm);

  const finger1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.055, 6, 10), skinMat);
  finger1.rotation.z = 0.85;
  finger1.position.set(0.02, 0.042, 0.012);
  addInkOutline(finger1, 0.002);
  handGrp.add(finger1);

  const finger2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.050, 6, 10), skinMat);
  finger2.rotation.z = 1.15;
  finger2.position.set(0.018, 0.025, -0.014);
  addInkOutline(finger2, 0.002);
  handGrp.add(finger2);

  // Held real bright red-white heart capsule!
  const heldPill = new THREE.Group();
  const hpR = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.020, 6, 10), realPillRed);
  hpR.position.x = -0.009;
  hpR.rotation.z = Math.PI * 0.5;
  const hpW = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.020, 6, 10), realPillWht);
  hpW.position.x = 0.009;
  hpW.rotation.z = Math.PI * 0.5;
  heldPill.add(hpR, hpW);
  heldPill.position.set(-0.012, 0.016, 0);
  handGrp.add(heldPill);

  handGrp.position.set(0.165, 0.14, 0.06);
  grp.add(handGrp);

  grp.userData.animateSwap = (p) => {
    // Gently dips hand down into slot 4 placing the genuine red-white capsule!
    const dip = Math.sin(Math.min(1, Math.max(0, p)) * Math.PI);
    handGrp.position.set(0.165 + (1 - dip) * 0.05, 0.19 - dip * 0.11, 0.06);
  };

  return grp;
}

/**
 * 3. HOSPITAL MEDICAL RECORD TABLET (Rendra's Twist Bomb!)
 * Crisp 960x1240 screen texture with pulsing red blood-type circle ("GOLONGAN DARAH: AB- IDENTIK!")
 */
export function createMedicalRecordTablet(isMacro = false) {
  const grp = new THREE.Group();
  const { tex, ctx, cv } = makeCanvasTex(900, 1180, () => {});

  function drawTablet(t) {
    const W = cv.width, H = cv.height;
    // Crisp clinical off-white hospital archive card
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, W, H);

    // Top hospital header bar
    ctx.fillStyle = "#0f2942";
    ctx.fillRect(0, 0, W, 152);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(54, 46, 56, 56);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(74, 54, 16, 40);
    ctx.fillRect(62, 66, 40, 16);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 36px Poppins, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("RS MEDIKA UTAMA", 132, 76);
    ctx.fillStyle = "#93c5fd";
    ctx.font = "700 24px Poppins, sans-serif";
    ctx.fillText("ARSIP REKAM MEDIS  •  RAHASIA", 132, 116);

    // Patient 1 Card: ALM. RATNA WIJAYA
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(44, 186, W - 88, 360, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.font = "800 34px Poppins, sans-serif";
    ctx.fillText("PASIEN: ALM. RATNA WIJAYA", 78, 250);
    ctx.fillStyle = "#475569";
    ctx.font = "700 26px Poppins, sans-serif";
    ctx.fillText("Status   : Istri Pertama Bpk. Wijaya", 78, 304);
    ctx.fillText("Wafat    : 14 Oktober (4 Tahun Lalu)", 78, 352);

    // Highlighted blood type row
    ctx.fillStyle = "#fef2f2";
    ctx.fillRect(72, 396, W - 144, 114);
    ctx.fillStyle = "#1e293b";
    ctx.font = "800 30px Poppins, sans-serif";
    ctx.fillText("GOLONGAN DARAH :", 96, 464);
    ctx.fillStyle = "#dc2626";
    ctx.font = "800 54px Poppins, sans-serif";
    ctx.fillText("AB- (LANGKA)", 432, 470);

    // Patient 2 Comparison Card: BAGAS (SOPIR)
    ctx.fillStyle = "#fffbeb";
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(44, 588, W - 88, 410, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#92400e";
    ctx.font = "800 30px Poppins, sans-serif";
    ctx.fillText("COCOKKAN DATA KARYAWAN:", 78, 650);
    ctx.fillStyle = "#0f172a";
    ctx.font = "800 36px Poppins, sans-serif";
    ctx.fillText("NAMA : BAGAS (SOPIR PRIBADI)", 78, 714);
    ctx.fillStyle = "#b91c1c";
    ctx.font = "800 34px Poppins, sans-serif";
    ctx.fillText("GOL. DARAH : AB-  (100% IDENTIK!)", 78, 782);
    ctx.fillStyle = "#1e293b";
    ctx.font = "700 28px Poppins, sans-serif";
    ctx.fillText("Tgl Melamar : 21 Oktober (4 Tahun Lalu)", 78, 846);
    ctx.fillStyle = "#dc2626";
    ctx.font = "800 30px Poppins, sans-serif";
    ctx.fillText("→ PERSIS 7 HARI SETELAH PEMAKAMAN!", 78, 916);

    // Pulsing bold hand-drawn RED MARKER CIRCLE around AB- blood type match!
    const pulse = 1.0 + 0.03 * Math.sin(t * 7.0);
    ctx.save();
    ctx.translate(W * 0.54, 622);
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(98, -165, 200, 56, -0.04, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(42, 154, 315, 42, 0.02, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Connecting red arrow between both AB- blood types!
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(615, 515);
    ctx.lineTo(615, 720);
    ctx.stroke();
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(596, 706);
    ctx.lineTo(634, 706);
    ctx.lineTo(615, 738);
    ctx.closePath();
    ctx.fill();

    // Bottom stamp
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, H - 108, W, 108);
    ctx.fillStyle = "#fde047";
    ctx.textAlign = "center";
    ctx.font = "800 32px Poppins, sans-serif";
    ctx.fillText("SIAPA BAGAS SEBENARNYA?!", W / 2, H - 42);

    tex.needsUpdate = true;
  }

  drawTablet(0);

  const w = isMacro ? 0.64 : 0.22;
  const h = isMacro ? 0.84 : 0.29;
  const d = isMacro ? 0.028 : 0.014;

  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.04, h + 0.04, d),
    createCelMaterial("#141822")
  );
  addInkOutline(bezel, isMacro ? 0.006 : 0.0025);
  grp.add(bezel);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  screen.position.z = d * 0.5 + 0.002;
  grp.add(screen);

  grp.userData.update = drawTablet;
  return grp;
}

/**
 * 4. ANIMATED OPENING 3D ANTIQUE GOLD LOCKET (Cliffhanger Crown Jewel!)
 * Engraved gold lid swings smoothly open to reveal warm portrait of Little Boy in Alm. Ibu Ratna's arms!
 */
export function createGoldLocketInsert(isMacro = true) {
  const grp = new THREE.Group();
  const s = isMacro ? 1.0 : 0.24;

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xeab308,
    metalness: 0.72,
    roughness: 0.24,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });
  const darkGoldMat = createCelMaterial("#a16207");

  // Warm nostalgic 1024px cel-shaded portrait inside the locket (Ibu Ratna smiling hugging Little Boy!)
  const { tex: photoTex } = makeCanvasTex(768, 920, (ctx, W, H) => {
    // Warm sunlit sepia-gold vintage studio glow
    const bg = ctx.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H / 2, 490);
    bg.addColorStop(0, "#fff4d2");
    bg.addColorStop(0.55, "#e7c38a");
    bg.addColorStop(1, "#9a6c3a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Soft glowing sun rays
    ctx.fillStyle = "rgba(255, 250, 224, 0.24)";
    ctx.beginPath();
    ctx.arc(W * 0.30, H * 0.22, 160, 0, Math.PI * 2);
    ctx.fill();

    // === ALMARHUMAH IBU RATNA (Gentle, radiant, loving smile — left/upper center) ===
    ctx.save();
    ctx.translate(W * 0.42, H * 0.44);
    // Warm cream silk kebaya/dress shoulders
    ctx.fillStyle = "#f5efe6";
    ctx.strokeStyle = "#3b2316";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-210, 480);
    ctx.quadraticCurveTo(-185, 165, -75, 118);
    ctx.lineTo(135, 130);
    ctx.quadraticCurveTo(220, 210, 230, 480);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Flowing dark chestnut hair behind head
    ctx.fillStyle = "#2d1e1c";
    ctx.beginPath();
    ctx.ellipse(-18, -10, 148, 178, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Neck & gentle oval face
    ctx.fillStyle = "#f4cbb0";
    ctx.fillRect(-34, 65, 68, 72);
    ctx.beginPath();
    ctx.ellipse(-6, -24, 108, 126, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft bangs framing warm face
    ctx.fillStyle = "#2d1e1c";
    ctx.beginPath();
    ctx.arc(-8, -56, 112, Math.PI * 0.96, Math.PI * 2.04);
    ctx.fill();
    // Side locks
    ctx.beginPath();
    ctx.moveTo(-112, -52); ctx.quadraticCurveTo(-124, 48, -90, 120);
    ctx.lineTo(-68, 105); ctx.quadraticCurveTo(-92, 34, -84, -46); ctx.closePath(); ctx.fill();

    // Warm loving smiling eyes (gentle curved arcs!)
    ctx.strokeStyle = "#241614";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-68, -24); ctx.quadraticCurveTo(-44, -46, -20, -24);
    ctx.moveTo(18, -24); ctx.quadraticCurveTo(42, -46, 66, -24);
    ctx.stroke();
    // Warm rosy cheeks
    ctx.fillStyle = "rgba(232, 116, 108, 0.34)";
    ctx.beginPath(); ctx.arc(-56, 14, 24, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(50, 14, 24, 0, Math.PI * 2); ctx.fill();
    // Gentle loving smile
    ctx.strokeStyle = "#7c2d38";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-30, 40);
    ctx.quadraticCurveTo(-2, 66, 28, 38);
    ctx.stroke();
    ctx.restore();

    // === LITTLE BOY IN HER ARMS (6yo Little Bagas! Matching parted dark hair & warm big eyes!) ===
    ctx.save();
    ctx.translate(W * 0.62, H * 0.64);
    // Cute striped childhood shirt
    ctx.fillStyle = "#3b82f6";
    ctx.strokeStyle = "#241814";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-128, 290);
    ctx.quadraticCurveTo(-110, 96, 0, 82);
    ctx.quadraticCurveTo(112, 96, 128, 290);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // White collar on boy's shirt
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-42, 84); ctx.lineTo(0, 128); ctx.lineTo(42, 84); ctx.closePath(); ctx.fill();

    // Boy's adorable round face
    ctx.fillStyle = "#f4cbb0";
    ctx.beginPath();
    ctx.ellipse(0, -16, 88, 98, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Boy's parted dark hair (unmistakably YOUNG BAGAS!)
    ctx.fillStyle = "#2a2330";
    ctx.beginPath();
    ctx.arc(0, -34, 94, Math.PI * 0.94, Math.PI * 2.06);
    ctx.fill();
    // Signature parted bangs
    ctx.beginPath();
    ctx.moveTo(-6, -112); ctx.quadraticCurveTo(-48, -68, -78, -28); ctx.lineTo(-42, -38); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, -112); ctx.quadraticCurveTo(50, -68, 80, -26); ctx.lineTo(42, -38); ctx.closePath(); ctx.fill();

    // Big bright happy sparkling child eyes!
    for (const sx of [-34, 34]) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(sx, -12, 22, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#362018";
      ctx.beginPath(); ctx.ellipse(sx, -10, 14, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(sx - 5, -16, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#1c1216";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(sx - 24, -18); ctx.quadraticCurveTo(sx, -40, sx + 24, -18); ctx.stroke();
    }
    // Rosy cheeks + big happy beam smile!
    ctx.fillStyle = "rgba(240, 118, 110, 0.38)";
    ctx.beginPath(); ctx.arc(-48, 18, 18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(48, 18, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#a8384a";
    ctx.strokeStyle = "#241418";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-28, 30);
    ctx.quadraticCurveTo(0, 62, 28, 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ibu Ratna's gentle hugging arm wrapped lovingly around the little boy's shoulders!
    ctx.fillStyle = "#f4cbb0";
    ctx.strokeStyle = "#3b2316";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(-102, 134, 42, 24, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Vintage oval gold inner vignette frame
    ctx.strokeStyle = "rgba(120, 72, 20, 0.55)";
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.ellipse(W / 2, H / 2, W * 0.48, H * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Engraved outer & inner lid canvas textures!
  const { tex: lidOutTex } = makeCanvasTex(512, 620, (ctx, W, H) => {
    const g = ctx.createRadialGradient(W * 0.38, H * 0.32, 20, W / 2, H / 2, 340);
    g.addColorStop(0, "#fef08a");
    g.addColorStop(0.55, "#eab308");
    g.addColorStop(1, "#a16207");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#713f12";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.ellipse(W / 2, H / 2, 198, 250, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(W / 2, H / 2, 174, 224, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#713f12";
    ctx.font = "800 84px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("R.W", W / 2, H / 2);
  });

  const { tex: lidInTex } = makeCanvasTex(512, 620, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#ca8a04");
    g.addColorStop(0.5, "#fef08a");
    g.addColorStop(1, "#a16207");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#713f12";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(W / 2, H / 2, 195, 245, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#451a03";
    ctx.font = "italic 700 34px serif";
    ctx.textAlign = "center";
    ctx.fillText('"Jaga dia', W / 2, H * 0.40);
    ctx.fillText('untukku..."', W / 2, H * 0.48);
    ctx.font = "800 30px serif";
    ctx.fillText("— Ratna W.", W / 2, H * 0.60);
  });

  // Locket assembly
  const locket = new THREE.Group();
  locket.scale.setScalar(s);

  // Back gold oval casing
  const baseG = new THREE.CylinderGeometry(0.24, 0.24, 0.036, 36);
  baseG.rotateX(Math.PI * 0.5);
  baseG.scale(0.84, 1.04, 1.0);
  const backCase = new THREE.Mesh(baseG, goldMat);
  addInkOutline(backCase, 0.005);
  locket.add(backCase);

  // Portrait plate nestled cleanly inside right/base half!
  const photoG = new THREE.CircleGeometry(0.215, 36);
  photoG.scale(0.83, 1.03, 1.0);
  const photoMesh = new THREE.Mesh(photoG, new THREE.MeshBasicMaterial({ map: photoTex }));
  photoMesh.position.z = 0.020;
  locket.add(photoMesh);

  // Raised gold bezel ring framing the photo
  const bezelG = new THREE.TorusGeometry(0.218, 0.016, 10, 36);
  bezelG.scale(0.84, 1.04, 1.0);
  const bezel = new THREE.Mesh(bezelG, goldMat);
  bezel.position.z = 0.022;
  addInkOutline(bezel, 0.003);
  locket.add(bezel);

  // Top golden bail loop & subtle gold chain
  const bail = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 8, 18), goldMat);
  bail.position.set(0, 0.272, 0);
  addInkOutline(bail, 0.002);
  locket.add(bail);

  for (let i = 1; i <= 7; i++) {
    const lnk = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.005, 6, 12), darkGoldMat);
    lnk.position.set(-i * 0.022, 0.295 + i * 0.036, -0.008);
    lnk.rotation.y = (i % 2) * Math.PI * 0.5;
    locket.add(lnk);
    const lnkR = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.005, 6, 12), darkGoldMat);
    lnkR.position.set(i * 0.022, 0.295 + i * 0.036, -0.008);
    lnkR.rotation.y = (i % 2) * Math.PI * 0.5;
    locket.add(lnkR);
  }

  // HINGED FRONT LID (pivots cleanly open from LEFT edge x = -0.205!)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(-0.205, 0, 0.024);
  locket.add(lidPivot);

  const lidBodyG = new THREE.CylinderGeometry(0.24, 0.24, 0.022, 36);
  lidBodyG.rotateX(Math.PI * 0.5);
  lidBodyG.scale(0.84, 1.04, 1.0);
  const lidBody = new THREE.Mesh(lidBodyG, goldMat);
  lidBody.position.set(0.205, 0, 0.012);
  addInkOutline(lidBody, 0.004);
  lidPivot.add(lidBody);

  const lidFrontG = new THREE.CircleGeometry(0.222, 36);
  lidFrontG.scale(0.84, 1.04, 1.0);
  const lidFront = new THREE.Mesh(lidFrontG, new THREE.MeshBasicMaterial({ map: lidOutTex }));
  lidFront.position.set(0.205, 0, 0.025);
  lidPivot.add(lidFront);

  const lidBackG = new THREE.CircleGeometry(0.214, 36);
  lidBackG.scale(0.84, 1.04, 1.0);
  const lidBack = new THREE.Mesh(lidBackG, new THREE.MeshBasicMaterial({ map: lidInTex }));
  lidBack.rotation.y = Math.PI;
  lidBack.position.set(0.205, 0, -0.001);
  lidPivot.add(lidBack);

  // Subtle warm golden glow halo emitted when open!
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xfde68a,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), glowMat);
  glow.position.set(0, 0, 0.026);
  locket.add(glow);

  grp.add(locket);

  // If macro showcase, add Bagas's rain-wet cupped hand gently cradling the locket from below!
  if (isMacro) {
    const handSkin = createCelMaterial("#ecc3a7");
    const handBack = new THREE.Group();
    const palmM = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), handSkin);
    palmM.scale.set(1.25, 0.92, 0.42);
    palmM.position.set(0.02, -0.14, -0.16);
    addInkOutline(palmM, 0.005);
    handBack.add(palmM);

    // Rain-wet dark wet chauffeur cuff at bottom
    const wetCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.42, 16), createCelMaterial("#cbd5e1"));
    wetCuff.position.set(0.04, -0.48, -0.18);
    addInkOutline(wetCuff, 0.005);
    handBack.add(wetCuff);

    // Shimmering rain droplets on palm edge
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72 });
    for (const [dx, dy, dz] of [[-0.22, -0.08, -0.04], [0.24, -0.14, -0.04], [-0.14, -0.26, -0.03], [0.18, 0.04, -0.06]]) {
      const dr = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), dropMat);
      dr.position.set(dx, dy, dz);
      handBack.add(dr);
    }
    grp.add(handBack);
  }

  grp.userData.setOpen = (p) => {
    const k = Math.max(0, Math.min(1, p));
    lidPivot.rotation.y = -k * 2.52;
    glowMat.opacity = k * 0.24;
    // Shift locket smoothly right as lid swings left so BOTH engraved lid & portrait stay centered!
    locket.position.x = isMacro ? k * 0.195 : 0;
  };

  grp.userData.setOpen(0);
  return grp;
}

/**
 * 5. Hand-held Legal Deed Folio (clutched & tear-stained by Pak Wijaya while kneeling!)
 */
export function createLegalDeedHandProp() {
  const grp = new THREE.Group();
  const { tex } = makeCanvasTex(512, 640, (ctx, W, H) => {
    ctx.fillStyle = "#164e3f";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fbf7ec";
    ctx.fillRect(24, 24, W - 48, H - 48);
    ctx.strokeStyle = "#b8860b";
    ctx.lineWidth = 8;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.fillStyle = "#134e4a";
    ctx.font = "800 30px Poppins, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("AKTA HAK MILIK", W / 2, 130);
    ctx.fillStyle = "#991b1b";
    ctx.font = "800 34px Poppins, sans-serif";
    ctx.fillText("PENCABUTAN WARIS", W / 2, 182);
    ctx.fillStyle = "#334155";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(72, 240 + i * 44, W - 144, 10);
    }
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 7;
    ctx.strokeRect(180, 515, 240, 68);
    ctx.fillStyle = "#dc2626";
    ctx.font = "800 28px Poppins, sans-serif";
    ctx.fillText("DISAHKAN", 300, 560);
    // Subtle glistening tear stain drops on the paper!
    ctx.fillStyle = "rgba(147, 197, 253, 0.42)";
    ctx.beginPath(); ctx.arc(170, 320, 26, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(240, 395, 19, 0, Math.PI * 2); ctx.fill();
  });
  const doc = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.30, 0.014),
    createCelMaterial(0xffffff, { map: tex })
  );
  addInkOutline(doc, 0.003);
  grp.add(doc);
  return grp;
}

export function createSmartphone() {
  const grp = new THREE.Group();
  // High-contrast metallic graphite-slate upright smartphone body (100% visible against dark ballroom!)
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.184, 0.016), createCelMaterial("#364156"));
  addInkOutline(body, 0.0034);
  grp.add(body);

  // Subtle silver bezel trim plate on back (+Z) so upright rectangular phone silhouette pops immediately!
  const backPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.086, 0.172),
    createCelMaterial("#475569")
  );
  backPlate.position.z = 0.0085;
  grp.add(backPlate);

  // Glowing live recording screen on -Z face (facing guest holding it)
  const { tex: scrTex } = makeCanvasTex(256, 480, (ctx, W, H) => {
    ctx.fillStyle = "#142234";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ef4444";
    ctx.beginPath(); ctx.arc(54, 48, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 30px monospace";
    ctx.fillText("REC", 80, 58);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 96, W - 48, H - 180);
  });
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.084, 0.164),
    new THREE.MeshBasicMaterial({ map: scrTex })
  );
  screen.position.z = -0.0088;
  screen.rotation.y = Math.PI;
  grp.add(screen);

  // Crisp dark camera module island at upper-left of upright phone back (+Z face!)
  const camIsland = new THREE.Mesh(
    new THREE.BoxGeometry(0.048, 0.062, 0.007),
    createCelMaterial("#111622")
  );
  camIsland.position.set(-0.017, 0.052, 0.010);
  addInkOutline(camIsland, 0.0020);
  grp.add(camIsland);

  // Dual glossy dark camera lenses
  const lensRingMat = createCelMaterial("#090b10");
  const lensGlassMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (const ly of [0.066, 0.038]) {
    const lr = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.005, 14), lensRingMat);
    lr.rotation.x = Math.PI * 0.5;
    lr.position.set(-0.027, ly, 0.013);
    grp.add(lr);
    const lg = new THREE.Mesh(new THREE.CircleGeometry(0.006, 10), lensGlassMat);
    lg.position.set(-0.027, ly, 0.0165);
    grp.add(lg);
  }

  // CRISP BRIGHT CAMERA LED FLASH + BALANCED 4-POINT STARBURST + SOFT CAMERA LIGHT CONE!
  const ledPos = new THREE.Vector3(-0.003, 0.052, 0.016);
  const ledBulb = new THREE.Mesh(
    new THREE.CircleGeometry(0.009, 12),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  ledBulb.position.copy(ledPos);
  grp.add(ledBulb);

  const { tex: flareTex } = makeCanvasTex(256, 256, (ctx, W, H) => {
    const cx = W / 2, cy = H / 2;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 118);
    g.addColorStop(0, "rgba(255, 255, 255, 1.0)");
    g.addColorStop(0.24, "rgba(255, 252, 220, 0.88)");
    g.addColorStop(0.55, "rgba(186, 230, 255, 0.30)");
    g.addColorStop(1, "rgba(186, 230, 255, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
    ctx.beginPath();
    ctx.moveTo(cx, 14); ctx.lineTo(cx + 10, cy - 10); ctx.lineTo(W - 14, cy);
    ctx.lineTo(cx + 10, cy + 10); ctx.lineTo(cx, H - 14); ctx.lineTo(cx - 10, cy + 10);
    ctx.lineTo(14, cy); ctx.lineTo(cx - 10, cy - 10); ctx.closePath();
    ctx.fill();
  });
  const flashMat = new THREE.SpriteMaterial({
    map: flareTex,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flashSprite = new THREE.Sprite(flashMat);
  flashSprite.position.set(ledPos.x, ledPos.y, ledPos.z + 0.014);
  flashSprite.scale.set(0.17, 0.17, 1);
  grp.add(flashSprite);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfffbeb,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 16, 1, true), beamMat);
  beam.rotation.x = -Math.PI * 0.5;
  beam.position.set(ledPos.x, ledPos.y, ledPos.z + 0.18);
  grp.add(beam);

  grp.userData.flash = flashSprite;
  grp.userData.updateFlash = (t, seed = 0) => {
    const spike = Math.pow(Math.max(0, Math.sin(t * 7.5 + seed)), 10);
    const sz = 0.15 + spike * 0.12;
    flashSprite.scale.set(sz, sz, 1);
    flashMat.opacity = 0.78 + spike * 0.22;
    beamMat.opacity = 0.13 + spike * 0.14;
  };
  return grp;
}

/**
 * Crisp anime clap impact burst ("PLOK!" radial shock lines) placed between Rendra's clapping palms!
 */
export function createClapImpactBurst() {
  const { tex } = makeCanvasTex(512, 512, (ctx, W, H) => {
    const cx = W / 2, cy = H / 2;
    ctx.clearRect(0, 0, W, H);
    // Bright crisp starburst shock rays
    const rays = 10;
    ctx.strokeStyle = "#fef08a";
    ctx.lineCap = "round";
    for (let i = 0; i < rays; i++) {
      const ang = (i / rays) * Math.PI * 2 + 0.18;
      const r0 = 78;
      const r1 = i % 2 === 0 ? 185 : 145;
      ctx.lineWidth = i % 2 === 0 ? 14 : 9;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.stroke();
    }
    // Crisp white inner shock ring
    ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 58, 0, Math.PI * 2);
    ctx.stroke();
    // Subtle anime SFX tag "PLOK!" above impact
    ctx.font = "800 54px Poppins, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = "#0b0c12";
    ctx.lineWidth = 12;
    ctx.strokeText("PLOK!", cx, 78);
    ctx.fillStyle = "#fde047";
    ctx.fillText("PLOK!", cx, 78);
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  }));
  sp.scale.set(0.36, 0.36, 1);
  return sp;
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
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.031, 14), new THREE.MeshBasicMaterial({ color: 0xfffbeb }));
  lens.position.z = 0.149;
  grp.add(lens);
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

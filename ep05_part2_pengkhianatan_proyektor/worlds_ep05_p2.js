/**
 * worlds_ep05_p2.js — 4 Complete 360° Moody Cel-Shaded Drama Environments (EP05 Part 2)
 * Zero empty voids, zero floating gaps, cohesive Vibe Video 2 thriller drama atmosphere:
 *  1. Luxury Ballroom Part 2 (Multi-mode CCTV/Dashcam Projector + 12 guests + 3 foreground scandal/phone guests + lights-out support)
 *  2. Rainy Dawn Mansion Garage (Stylized Material 3D Luxury Sedan + Bagas tightening brake bolts in rain)
 *  3. Rainy Night Mansion Gate Exterior (360° pouring rain night courtyard outside grand wrought-iron gates + glowing mansion silhouette)
 *  4. Dedicated Macro Evidence Showcase Stage (Dawn Pill-Swap, Hospital Medical Tablet, Animated Opening Gold Locket)
 */
import * as THREE from "three";
import { CharacterCelDrama3D, createCelMaterial, addInkOutline } from "/threejs/CharacterCelDrama3D.js";
import {
  createPart2ProjectorScreen,
  createPillSwapInsert,
  createMedicalRecordTablet,
  createGoldLocketInsert,
  createSmartphone,
} from "./props_ep05_p2.js";
import { buildStylizedLuxurySedan } from "./sedan_ep05.js";

function makeTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d");
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

function createRainSystem(count = 220, bounds = { x: 8, y: 6.5, zMin: -5, zMax: 5 }) {
  const rainMat = new THREE.MeshBasicMaterial({
    color: 0xcce8ff,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const rainDrops = [];
  const rainGrp = new THREE.Group();
  const dropG = new THREE.CylinderGeometry(0.0045, 0.0045, 0.46, 4);
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(dropG, rainMat);
    const rx = (Math.sin(i * 12.9898) * 43758.5453 % 1);
    const ry = (Math.sin(i * 78.233) * 43758.5453 % 1);
    const rz = (Math.sin(i * 37.719) * 43758.5453 % 1);
    const x = (Math.abs(rx) - 0.5) * bounds.x;
    const y = Math.abs(ry) * bounds.y;
    const z = bounds.zMin + Math.abs(rz) * (bounds.zMax - bounds.zMin);
    m.position.set(x, y, z);
    m.rotation.z = -0.11;
    rainGrp.add(m);
    rainDrops.push({ mesh: m, x, y0: y, z, speed: 6.2 + (i % 5) * 0.9 });
  }
  const updateRain = (t) => {
    for (const d of rainDrops) {
      let y = (d.y0 - t * d.speed) % bounds.y;
      if (y < 0) y += bounds.y;
      d.mesh.position.set(d.x - (bounds.y - y) * 0.08, y, d.z);
    }
  };
  return { rainGrp, updateRain };
}

/**
 * WORLD 1: LUXURY ANNIVERSARY BALLROOM (PART 2 — WITH MULTI-MODE PROJECTOR & SCANDAL CROWD!)
 */
export function buildBallroomP2World() {
  const grp = new THREE.Group();
  grp.name = "World_Ballroom_P2";

  // 1. Cream & gold inlaid marble floor
  const floorTex = makeTex(512, 512, (ctx, W, H) => {
    ctx.fillStyle = "#e8dcc8";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#b89658";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.strokeStyle = "rgba(184, 150, 88, 0.35)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2);
    ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H);
    ctx.stroke();
  }, 6, 6);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    createCelMaterial(0xffffff, { map: floorTex })
  );
  floor.rotation.x = -Math.PI / 2;
  grp.add(floor);

  const carpet = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.014, 13.5), createCelMaterial("#7c182a"));
  carpet.position.set(0, 0.007, 1.0);
  grp.add(carpet);
  for (const sx of [-1.24, 1.24]) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.018, 13.5), createCelMaterial("#d9a944"));
    trim.position.set(sx, 0.009, 1.0);
    grp.add(trim);
  }

  // 2. Enclosed 360° Luxury Wainscoted Walls + Ceiling
  const wallTex = makeTex(512, 512, (ctx, W, H) => {
    ctx.fillStyle = "#4b2232";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#693245";
    ctx.fillRect(28, 34, W - 56, 290);
    ctx.strokeStyle = "#d4a64a";
    ctx.lineWidth = 8;
    ctx.strokeRect(28, 34, W - 56, 290);
    ctx.fillStyle = "#2b161e";
    ctx.fillRect(0, 350, W, H - 350);
    ctx.fillStyle = "#d4a64a";
    ctx.fillRect(0, 344, W, 12);
  }, 4, 1);

  const wallMat = createCelMaterial(0xffffff, { map: wallTex });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 7.2), wallMat);
  backWall.position.set(0, 3.6, -7.5);
  grp.add(backWall);

  const sconceMeshes = [];
  for (const sx of [-8.5, 8.5]) {
    const sw = new THREE.Mesh(new THREE.PlaneGeometry(18, 7.2), wallMat);
    sw.position.set(sx, 3.6, 0.5);
    sw.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    grp.add(sw);
    for (const sz of [-4.2, -0.5, 3.2]) {
      const scMat = new THREE.MeshBasicMaterial({ color: 0xffe4a3 });
      const sc = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), scMat);
      sc.position.set(sx + (sx < 0 ? 0.25 : -0.25), 3.3, sz);
      grp.add(sc);
      sconceMeshes.push(scMat);
    }
  }

  const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 7.2), wallMat);
  frontWall.position.set(0, 3.6, 8.5);
  frontWall.rotation.y = Math.PI;
  grp.add(frontWall);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), createCelMaterial("#2a1520"));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 7.0;
  grp.add(ceiling);

  // 3. Multi-tier Golden Chandelier (bulbs dim cleanly when lights cut out!)
  const chand = new THREE.Group();
  chand.position.set(0, 5.2, 0.2);
  const goldMat = createCelMaterial("#eab308");
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 10), goldMat);
  rod.position.y = 0.9;
  chand.add(rod);
  for (const [ry, rad, n] of [[0.0, 1.25, 12], [-0.45, 0.78, 8]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.055, 8, 28), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    addInkOutline(ring, 0.008);
    chand.add(ring);
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), bulbMat);
      b.position.set(Math.cos(ang) * rad, ry + 0.12, Math.sin(ang) * rad);
      chand.add(b);
    }
  }
  grp.add(chand);

  // 4. Raised Stage (Rich Dark Mahogany Wood Deck + Thin Gold Border Trim + Footlights & Stage Context!)
  const stage = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.56, 3.6), createCelMaterial("#361a24"));
  stage.position.set(0, 0.28, -5.2);
  addInkOutline(stage, 0.014);
  grp.add(stage);
  const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(8.74, 0.07, 3.74), goldMat);
  stageTrim.position.set(0, 0.525, -5.2);
  grp.add(stageTrim);

  const stageDeckTex = makeTex(512, 512, (ctx, W, H) => {
    ctx.fillStyle = "#2b131d";
    ctx.fillRect(0, 0, W, H);
    // Subtle mahogany woodgrain planks
    const planks = 12;
    for (let i = 0; i < planks; i++) {
      const y = (i / planks) * H;
      ctx.fillStyle = i % 2 === 0 ? "#321622" : "#261019";
      ctx.fillRect(0, y, W, H / planks - 2);
      ctx.fillStyle = "#1a0a11";
      ctx.fillRect(0, y + H / planks - 2, W, 2);
    }
    // Elegant dark crimson & thin gold stage center carpet inlay
    ctx.strokeStyle = "rgba(217, 169, 68, 0.55)";
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, W - 48, H - 48);
  }, 2, 1);
  const stageDeck = new THREE.Mesh(
    new THREE.BoxGeometry(8.52, 0.024, 3.52),
    createCelMaterial(0xffffff, { map: stageDeckTex })
  );
  stageDeck.position.set(0, 0.564, -5.2);
  grp.add(stageDeck);

  // Subtle stage-edge footlights & anniversary floral pedestals (visible in high-angle top-down POV!)
  for (const fx of [-1.55, -0.78, 0.78, 1.55]) {
    const flHousing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.11), createCelMaterial("#1e1b24"));
    flHousing.position.set(fx, 0.59, -3.50);
    grp.add(flHousing);
    const flGlow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
    flGlow.position.set(fx, 0.595, -3.56);
    grp.add(flGlow);
  }
  // Stage-left gold standing microphone + stage-back floral pedestals + fallen glass for grounded story area
  const micStand = new THREE.Group();
  micStand.position.set(-1.12, 0.576, -4.52);
  const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.03, 14), createCelMaterial("#1f2430"));
  micBase.position.y = 0.015;
  const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 1.38, 8), goldMat);
  micPole.position.y = 0.70;
  const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), createCelMaterial("#cbd5e1"));
  micHead.position.set(0, 1.40, 0.03);
  micStand.add(micBase, micPole, micHead);
  grp.add(micStand);

  for (const sx of [-2.45, 2.45]) {
    const ped = new THREE.Group();
    ped.position.set(sx, 0.576, -5.45);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.68, 12), createCelMaterial("#efe8dc"));
    col.position.y = 0.34;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 12), goldMat);
    cap.position.y = 0.69;
    const bouquet = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), createCelMaterial("#991b1b"));
    bouquet.position.y = 0.88;
    const leafRing = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.055, 6, 12), createCelMaterial("#166534"));
    leafRing.rotation.x = Math.PI / 2;
    leafRing.position.y = 0.76;
    ped.add(col, cap, leafRing, bouquet);
    grp.add(ped);
  }

  // Fallen champagne flute on stage right (dropped during scandal!)
  const fallenGlass = new THREE.Group();
  fallenGlass.position.set(0.92, 0.61, -3.92);
  fallenGlass.rotation.set(0, 0.65, Math.PI / 2);
  const fgMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.72 });
  const fgBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.018, 0.12, 10), fgMat);
  fgBowl.position.y = 0.08;
  const fgStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.10, 8), fgMat);
  const fgBase = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.012, 10), fgMat);
  fgBase.position.y = -0.05;
  fallenGlass.add(fgBowl, fgStem, fgBase);
  grp.add(fallenGlass);


  const bannerTex = makeTex(1024, 180, (ctx, W, H) => {
    ctx.fillStyle = "#5c1428";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, W - 20, H - 20);
    ctx.fillStyle = "#fef08a";
    ctx.textAlign = "center";
    ctx.font = "800 44px Poppins, sans-serif";
    ctx.fillText("HAPPY ANNIVERSARY  •  WIJAYA & CLARA", W / 2, 108);
  });
  const banner = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.95, 0.08), createCelMaterial(0xffffff, { map: bannerTex }));
  banner.position.set(0, 5.45, -7.2);
  addInkOutline(banner, 0.01);
  grp.add(banner);

  const projector = createPart2ProjectorScreen();
  projector.position.set(0, 3.28, -6.5);
  grp.add(projector);

  // 5. VIP Table in front of stage
  const vipTable = new THREE.Group();
  vipTable.position.set(0, 0, -1.65);
  const clothMat = createCelMaterial("#f8f4ec");
  const vtTop = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.88, 0.96), clothMat);
  vtTop.position.y = 0.44;
  addInkOutline(vtTop, 0.008);
  vipTable.add(vtTop);
  const vtRunner = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.03, 0.42), createCelMaterial("#8b1d35"));
  vtRunner.position.y = 0.89;
  vipTable.add(vtRunner);
  grp.add(vipTable);

  // 6. Round Banquet Tables + 12 Seated Guests with Raiseable Filming Smartphones!
  const guests = [];
  const tableCoords = [
    [-2.05, 0.4], [2.05, 0.4],
    [-3.1, -1.6], [3.1, -1.6],
    [-2.2, 3.1],  [2.2, 3.1],
  ];
  const gownCols = ["#1d5c63", "#4c2a6b", "#92400e", "#1e3a5f", "#6d2842", "#2e5c3e"];
  const suitCols = ["#24304a", "#2b2d3b", "#1e3a4c", "#3b2c38", "#223344", "#2f3442"];

  tableCoords.forEach(([tx, tz], ti) => {
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.82, 20), clothMat);
    tb.position.set(tx, 0.41, tz);
    addInkOutline(tb, 0.008);
    grp.add(tb);

    for (let gi = 0; gi < 2; gi++) {
      const isF = (ti + gi) % 2 === 1;
      const gChar = new CharacterCelDrama3D(isF ? "guest_female" : "guest_male", isF ? {
        gownColor: gownCols[(ti + gi) % gownCols.length],
      } : {
        suitColor: suitCols[(ti + gi) % suitCols.length],
      });
      const ang = (gi === 0 ? 0.55 : -0.55) + (tx < 0 ? 0.35 : -0.35);
      gChar.group.position.set(tx + Math.sin(ang) * 1.12, 0, tz + Math.cos(ang) * 1.12);
      gChar.group.lookAt(0, 0, -3.2);
      const ph = createSmartphone();
      // Counter-rotate for upright vertical recording hold in raised hand!
      ph.rotation.set(1.90, 0, -0.10);
      ph.position.set(0.0, -0.02, 0.085);
      gChar.rightPropSocket.add(ph);
      gChar.setPose("sit_guest", 0);
      grp.add(gChar.group);
      guests.push({ char: gChar, phone: ph, seed: ti * 3.1 + gi * 1.7 });
    }
  });

  // Dedicated 3-guest foreground reaction cluster ("Tamu berbisik percaya" -> "Ratusan ponsel terangkat, menatap penuh jijik!")
  const reactionTrio = [];
  const specs = [
    { type: "guest_male",   pos: [-2.88, 0, 1.92], rotY: 0.18,  suitColor: "#263656", seed: 10.4 },
    { type: "guest_female", pos: [-2.32, 0, 1.78], rotY: 0.04,  gownColor: "#1f6169", seed: 11.9 },
    { type: "guest_male",   pos: [-1.76, 0, 1.94], rotY: -0.14, suitColor: "#3b2c44", seed: 13.3 },
  ];
  for (const sp of specs) {
    const ch = new CharacterCelDrama3D(sp.type, sp.suitColor ? { suitColor: sp.suitColor } : { gownColor: sp.gownColor });
    ch.group.position.set(...sp.pos);
    ch.group.rotation.y = sp.rotY;
    const ph = createSmartphone();
    // Counter-rotate exact arm lift (-1.12 - 0.78 = -1.90 rad) so phone stands 100% UPRIGHT recording with bright camera light!
    ph.rotation.set(1.90, 0, -0.06);
    ph.position.set(0.0, -0.02, 0.105);
    ch.rightPropSocket.add(ph);
    grp.add(ch.group);
    reactionTrio.push({ char: ch, phone: ph, seed: sp.seed });
  }

  // Solitary dramatic circular floor spotlight pool on dark mahogany stage for Pak Wijaya's top-down breakdown POV!
  const spotTex = makeTex(512, 512, (ctx, W, H) => {
    const g = ctx.createRadialGradient(W / 2, H / 2, 16, W / 2, H / 2, 240);
    g.addColorStop(0, "rgba(255, 245, 214, 0.56)");
    g.addColorStop(0.42, "rgba(253, 224, 138, 0.26)");
    g.addColorStop(0.75, "rgba(147, 197, 253, 0.09)");
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  });
  const sorrowSpotPool = new THREE.Mesh(
    new THREE.PlaneGeometry(2.75, 2.75),
    new THREE.MeshBasicMaterial({
      map: spotTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sorrowSpotPool.rotation.x = -Math.PI / 2;
  sorrowSpotPool.position.set(0.0, 0.584, -3.95);
  sorrowSpotPool.visible = false;
  grp.add(sorrowSpotPool);

  // Scandal reaction comic speech bubbles ("PENGKHIANAT!", "PARAH BANGET!")
  const uproarBubbles = new THREE.Group();
  const makeTag = (text, w, h, color = "#dc2626") => {
    const tex = makeTex(w, h, (ctx, W, H) => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255, 250, 240, 0.96)";
      ctx.strokeStyle = "#1b141e";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(12, 12, W - 24, H - 36, 26);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = "800 40px Poppins, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, W / 2, (H - 22) / 2);
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(0.46, 0.18, 1);
    return sp;
  };
  const ub1 = makeTag("PENGKHIANAT!", 440, 156, "#b91c1c");
  ub1.position.set(-2.65, 1.94, 1.92);
  const ub2 = makeTag("TEGA BANGET!", 420, 156, "#7c2d12");
  ub2.position.set(-2.00, 2.02, 1.88);
  uproarBubbles.add(ub1, ub2);
  uproarBubbles.visible = false;
  grp.add(uproarBubbles);

  const bokehMat = new THREE.MeshBasicMaterial({ color: 0xffe8a3, transparent: true, opacity: 0.16, depthWrite: false });
  const bokehGroup = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.18 + (i % 4) * 0.08, 16), bokehMat);
    b.position.set(Math.sin(i * 2.1) * 5.2, 2.0 + (i % 5) * 0.72, -4.8 + (i % 3) * 1.8);
    bokehGroup.add(b);
  }
  grp.add(bokehGroup);

  const setLightsOut = (isOut) => {
    bulbMat.color.set(isOut ? 0x1e2230 : 0xfff3c4);
    for (const sm of sconceMeshes) sm.color.set(isOut ? 0x1e2230 : 0xffe4a3);
    bokehGroup.visible = !isOut;
  };

  return {
    group: grp,
    projector,
    guests,
    reactionTrio,
    uproarBubbles,
    sorrowSpotPool,
    fallenGlass,
    setLightsOut,
  };
}

/**
 * WORLD 2: RAINY DAWN MANSION GARAGE (ACT 4 FLASHBACK — BAGAS TIGHTENING BRAKE BOLTS!)
 */
export function buildGarageDawnWorld() {
  const grp = new THREE.Group();
  grp.name = "World_Garage_Dawn";

  const floorTex = makeTex(512, 512, (ctx, W, H) => {
    ctx.fillStyle = "#222938";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#141822";
    ctx.lineWidth = 6;
    for (let y = 0; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let x = 0; x < W; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    ctx.fillStyle = "rgba(180, 210, 255, 0.14)";
    ctx.beginPath(); ctx.ellipse(250, 220, 140, 48, 0.1, 0, Math.PI * 2); ctx.fill();
  }, 4, 4);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshPhysicalMaterial({
      map: floorTex,
      roughness: 0.24,
      metalness: 0.18,
      clearcoat: 0.72,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.35,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  grp.add(floor);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 0.4), createCelMaterial("#363c4d"));
  backWall.position.set(0, 3.1, -5.8);
  grp.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.2, 16), createCelMaterial("#404658"));
  leftWall.position.set(-5.6, 3.1, 1.0);
  grp.add(leftWall);

  const dawnTex = makeTex(512, 512, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#141d38");
    g.addColorStop(0.60, "#2f3e66");
    g.addColorStop(0.86, "#7b647d");
    g.addColorStop(1, "#25293a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  });
  const dawnBg = new THREE.Mesh(new THREE.PlaneGeometry(24, 10), new THREE.MeshBasicMaterial({ map: dawnTex }));
  dawnBg.position.set(6.5, 4.5, 1.0);
  dawnBg.rotation.y = -Math.PI / 2;
  grp.add(dawnBg);
  const frontBg = new THREE.Mesh(new THREE.PlaneGeometry(20, 10), new THREE.MeshBasicMaterial({ map: dawnTex }));
  frontBg.position.set(0, 4.5, 8.5);
  frontBg.rotation.y = Math.PI;
  grp.add(frontBg);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(16, 0.35, 16), createCelMaterial("#232734"));
  roof.position.set(0, 5.6, 0.5);
  grp.add(roof);

  const sedan = buildStylizedLuxurySedan();
  sedan.position.set(-0.35, 0, -0.30);
  grp.add(sedan);

  const { rainGrp, updateRain } = createRainSystem(210, { x: 8, y: 6.0, zMin: -4, zMax: 5 });
  grp.add(rainGrp);

  return { group: grp, sedan, updateRain };
}

/**
 * WORLD 3: RAINY NIGHT MANSION GATE EXTERIOR (CLIFFHANGER HERO WORLD!)
 * "Di luar gerbang, di tengah hujan deras... Bagas berdiri sendirian."
 */
export function buildRainyGateWorld() {
  const grp = new THREE.Group();
  grp.name = "World_RainyGate";

  // 1. Dark storm-night sky dome / enclosed backdrop with faint bluish lightning haze
  const skyTex = makeTex(512, 512, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#050914");
    g.addColorStop(0.48, "#0e1a30");
    g.addColorStop(0.82, "#1c2d4a");
    g.addColorStop(1, "#0b1322");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Faint moon glow veiled in storm clouds
    const mg = ctx.createRadialGradient(W * 0.72, H * 0.24, 10, W * 0.72, H * 0.24, 145);
    mg.addColorStop(0, "rgba(186, 224, 255, 0.35)");
    mg.addColorStop(1, "rgba(186, 224, 255, 0)");
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, W, H);
  });
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(24, 24, 16), skyMat);
  grp.add(skyDome);

  // 2. Wet rain-slicked dark asphalt road & cobblestone curb outside gate
  const roadTex = makeTex(512, 512, (ctx, W, H) => {
    ctx.fillStyle = "#141b28";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(147, 197, 253, 0.14)";
    ctx.beginPath(); ctx.ellipse(240, 260, 175, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(253, 224, 71, 0.16)";
    ctx.beginPath(); ctx.ellipse(160, 140, 110, 32, 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(360, 140, 110, 32, -0.08, 0, Math.PI * 2); ctx.fill();
  }, 3, 3);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshPhysicalMaterial({
      map: roadTex,
      roughness: 0.18,
      metalness: 0.15,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  grp.add(ground);

  // 3. Grand Stone Perimeter Wall + Wrought-Iron Mansion Gate (z = -2.2)
  const stoneMat = createCelMaterial("#334155");
  const ironMat = createCelMaterial("#0f172a");
  const goldTrim = createCelMaterial("#ca8a04");

  for (const sx of [-5.8, 5.8]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.75, 0.45), stoneMat);
    wall.position.set(sx, 1.375, -2.2);
    addInkOutline(wall, 0.012);
    grp.add(wall);
  }

  // Twin Grand Gate Pillars topped with warm golden rain-haze lanterns!
  const glowOrbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  for (const px of [-2.05, 2.05]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.25, 0.62), stoneMat);
    pillar.position.set(px, 1.625, -2.2);
    addInkOutline(pillar, 0.012);
    grp.add(pillar);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.16, 0.74), createCelMaterial("#475569"));
    cap.position.set(px, 3.30, -2.2);
    addInkOutline(cap, 0.008);
    grp.add(cap);

    const lampBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 0.28), glowOrbMat);
    lampBox.position.set(px, 3.58, -2.2);
    grp.add(lampBox);

    const halo = new THREE.Mesh(new THREE.CircleGeometry(0.95, 20), haloMat);
    halo.position.set(px, 3.58, -1.9);
    grp.add(halo);
  }

  // Ornate Wrought-Iron Closed Gate Leaves with golden "W" crest!
  for (let i = -8; i <= 8; i++) {
    const gx = i * 0.21;
    const barH = 2.65 + Math.cos((i / 8) * Math.PI * 0.5) * 0.55;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, barH, 6), ironMat);
    bar.position.set(gx, barH * 0.5 + 0.12, -2.2);
    grp.add(bar);
    // Gold spear tip
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.14, 6), goldTrim);
    tip.position.set(gx, barH + 0.19, -2.2);
    grp.add(tip);
  }
  for (const hy of [0.35, 1.55, 2.55]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.07, 0.07), ironMat);
    rail.position.set(0, hy, -2.2);
    grp.add(rail);
  }

  // 4. Grand Wijaya Mansion Silhouette in the background (z = -9.5) with warm glowing ballroom windows!
  const mansion = new THREE.Group();
  mansion.position.set(0, 0, -9.8);
  const mBody = new THREE.Mesh(new THREE.BoxGeometry(11.5, 5.8, 4.0), createCelMaterial("#1e2638"));
  mBody.position.y = 2.9;
  addInkOutline(mBody, 0.02);
  mansion.add(mBody);
  const mRoof = new THREE.Mesh(new THREE.ConeGeometry(8.5, 2.4, 4), createCelMaterial("#111724"));
  mRoof.position.y = 7.0;
  mRoof.rotation.y = Math.PI * 0.25;
  mansion.add(mRoof);

  // Warm glowing mansion windows shining through the storm behind the iron gate!
  const winMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
  for (const wx of [-3.6, -1.8, 0, 1.8, 3.6]) {
    for (const wy of [1.85, 4.05]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.35), winMat);
      win.position.set(wx, wy, 2.02);
      mansion.add(win);
    }
  }
  grp.add(mansion);

  // Dark lush cypress hedges flanking the road so sides have zero voids!
  const hedgeMat = createCelMaterial("#10221d");
  for (const [hx, hz, hr] of [[-4.8, -1.2, 1.5], [4.8, -1.2, 1.5], [-5.4, 1.8, 1.7], [5.4, 1.8, 1.7]]) {
    const hMesh = new THREE.Mesh(new THREE.SphereGeometry(hr, 12, 10), hedgeMat);
    hMesh.scale.set(1.0, 1.65, 1.0);
    hMesh.position.set(hx, hr * 1.1, hz);
    grp.add(hMesh);
  }

  // Heavy pouring night rain streaks!
  const { rainGrp, updateRain } = createRainSystem(340, { x: 9, y: 7.0, zMin: -4.0, zMax: 5.0 });
  grp.add(rainGrp);

  return { group: grp, updateRain };
}

/**
 * WORLD 4: MACRO EVIDENCE SHOWCASE STAGE (3 Crisp Part 2 Close-Up Inserts!)
 */
export function buildMacroP2World() {
  const grp = new THREE.Group();
  grp.name = "World_Macro_P2";

  const bgTex = makeTex(512, 512, (ctx, W, H) => {
    const g = ctx.createRadialGradient(W * 0.5, H * 0.42, 30, W * 0.5, H * 0.5, 380);
    g.addColorStop(0, "#261d3a");
    g.addColorStop(0.58, "#121020");
    g.addColorStop(1, "#07070d");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(250, 204, 21, 0.08)" : "rgba(147, 197, 253, 0.08)";
      ctx.beginPath();
      ctx.arc((i * 173) % W, (i * 131) % H, 26 + (i % 4) * 16, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(8, 12), new THREE.MeshBasicMaterial({ map: bgTex }));
  bg.position.set(0, 0, -2.5);
  grp.add(bg);

  // Macro 1: Dawn Pill-Swap Tabletop
  const pillSwap = createPillSwapInsert();
  pillSwap.position.set(0, 0.14, 0);
  pillSwap.visible = false;
  grp.add(pillSwap);

  // Macro 2: Hospital Medical Record Tablet
  const medicalTablet = createMedicalRecordTablet(true);
  medicalTablet.position.set(0, 0.22, 0);
  medicalTablet.visible = false;
  grp.add(medicalTablet);

  // Macro 3: Animated Opening Gold Locket in Bagas's Rain-Wet Hand + Falling Rain Streaks!
  const goldLocket = createGoldLocketInsert(true);
  goldLocket.position.set(0, 0.24, 0);
  goldLocket.visible = false;
  grp.add(goldLocket);

  const { rainGrp: macroRain, updateRain: updateMacroRain } = createRainSystem(95, { x: 2.4, y: 3.2, zMin: -0.8, zMax: 1.0 });
  macroRain.position.y = -1.2;
  macroRain.visible = false;
  grp.add(macroRain);

  return {
    group: grp,
    pillSwap,
    medicalTablet,
    goldLocket,
    macroRain,
    updateMacroRain,
  };
}

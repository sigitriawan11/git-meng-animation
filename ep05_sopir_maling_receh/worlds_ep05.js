/**
 * worlds_ep05.js — 5 Complete 360° Moody Cel-Shaded Drama Environments (EP05)
 * Zero empty voids, zero floating gaps, cohesive warm/noir Vibe Video 2 atmosphere:
 *  1. Luxury Anniversary Ballroom (360° enclosed + chandelier + 14 guests + stage + rear gate)
 *  2. Rainy Dusk Mansion Garage (360° enclosed + detailed 3D black sedan + brake caliper + rain)
 *  3. Car Cabin Interior Dashcam POV (full interior + console + animated Bagas evidence hand)
 *  4. Chauffeur Guardroom Noir (desk lamp spotlight + animated pull-out drawer + evidence array)
 *  5. Dedicated Macro Insert Showcase Stage (clean moody bokeh backdrop for Video-2 close-ups)
 */
import * as THREE from "three";
import { CharacterCelDrama3D, createCelMaterial, addInkOutline } from "/threejs/CharacterCelDrama3D.js";
import {
  createProjectorScreen,
  createSmartphone,
  createRupiahBill,
  createZiplockEvidencePouch,
  createBrakeReceiptInsert,
  createHeartMedAndPhotoInsert,
  createLawyerCardInsert,
  createLegalDeedInsert,
  createChampagneFlute,
} from "./props_ep05.js";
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

/**
 * WORLD 1 & 5: LUXURY ANNIVERSARY BALLROOM (360° ENCLOSED, ZERO EMPTY SPACE!)
 */
export function buildBallroomWorld() {
  const grp = new THREE.Group();
  grp.name = "World_Ballroom";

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
    // Subtle marble veins
    ctx.strokeStyle = "rgba(140, 118, 92, 0.20)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(40, 90); ctx.bezierCurveTo(180, 140, 290, 60, 470, 220);
    ctx.moveTo(80, 420); ctx.bezierCurveTo(220, 340, 350, 450, 480, 310);
    ctx.stroke();
  }, 6, 6);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    createCelMaterial(0xffffff, { map: floorTex })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  grp.add(floor);

  // Red velvet VIP carpet runner down the center
  const carpet = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.014, 13.5),
    createCelMaterial("#7c182a")
  );
  carpet.position.set(0, 0.007, 1.0);
  grp.add(carpet);
  for (const sx of [-1.24, 1.24]) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.018, 13.5), createCelMaterial("#d9a944"));
    trim.position.set(sx, 0.009, 1.0);
    grp.add(trim);
  }

  // 2. Enclosed 360° Luxury Cream/Burgundy Wainscoted Walls + Gold Trim + Ceiling
  const wallTex = makeTex(512, 512, (ctx, W, H) => {
    ctx.fillStyle = "#4b2232";
    ctx.fillRect(0, 0, W, H);
    // Warm cream upper panels framed in gold
    ctx.fillStyle = "#693245";
    ctx.fillRect(28, 34, W - 56, 290);
    ctx.strokeStyle = "#d4a64a";
    ctx.lineWidth = 8;
    ctx.strokeRect(28, 34, W - 56, 290);
    // Lower dark mahogany wainscoting
    ctx.fillStyle = "#2b161e";
    ctx.fillRect(0, 350, W, H - 350);
    ctx.fillStyle = "#d4a64a";
    ctx.fillRect(0, 344, W, 12);
  }, 4, 1);

  const wallMat = createCelMaterial(0xffffff, { map: wallTex });
  // Back wall behind stage (z = -7.5)
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 7.2), wallMat);
  backWall.position.set(0, 3.6, -7.5);
  grp.add(backWall);

  // Side walls (x = ±8.5)
  for (const sx of [-8.5, 8.5]) {
    const sw = new THREE.Mesh(new THREE.PlaneGeometry(18, 7.2), wallMat);
    sw.position.set(sx, 3.6, 0.5);
    sw.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    grp.add(sw);
    // Warm wall sconces along sides
    for (const sz of [-4.2, -0.5, 3.2]) {
      const sc = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe4a3 }));
      sc.position.set(sx + (sx < 0 ? 0.25 : -0.25), 3.3, sz);
      grp.add(sc);
    }
  }

  // Front/Rear Exit Wall (z = +8.5) with Tall Arched Glass Doors looking out at Mansion Gate!
  for (const sx of [-5.8, 5.8]) {
    const fw = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 7.2), wallMat);
    fw.position.set(sx, 3.6, 8.5);
    fw.rotation.y = Math.PI;
    grp.add(fw);
  }
  const topDoorWall = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), wallMat);
  topDoorWall.position.set(0, 5.8, 8.5);
  topDoorWall.rotation.y = Math.PI;
  grp.add(topDoorWall);

  // Glass exit doors + moonlit exterior courtyard & wrought-iron gate outside (z = 11.5)
  const nightBack = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 9),
    new THREE.MeshBasicMaterial({ color: 0x10182a })
  );
  nightBack.position.set(0, 3.5, 13.5);
  nightBack.rotation.y = Math.PI;
  grp.add(nightBack);

  const extGround = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), createCelMaterial("#1e293b"));
  extGround.rotation.x = -Math.PI / 2;
  extGround.position.set(0, 0.01, 11.2);
  grp.add(extGround);

  // Wrought-iron gate pillars + glowing gate lantern visible through exit doors!
  const pillarMat = createCelMaterial("#334155");
  for (const gx of [-1.75, 1.75]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.8, 0.45), pillarMat);
    pil.position.set(gx, 1.4, 11.4);
    grp.add(pil);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
    lamp.position.set(gx, 2.95, 11.4);
    grp.add(lamp);
  }
  for (let i = -5; i <= 5; i++) {
    if (Math.abs(i) < 2) continue; // open gate center so Bagas exits cleanly!
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 6), createCelMaterial("#0f172a"));
    bar.position.set(i * 0.34, 1.2, 11.4);
    grp.add(bar);
  }

  // Ceiling
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), createCelMaterial("#2a1520"));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 7.0;
  grp.add(ceiling);

  // 3. Grand Multi-Tier Golden Crystal Chandelier + Floating Warm Bokeh Orbs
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

  // 4. Raised Stage + Gold Anniversary Banner + Giant CCTV Projector Screen!
  const stage = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.56, 3.6), createCelMaterial("#361a24"));
  stage.position.set(0, 0.28, -5.2);
  stage.receiveShadow = true;
  addInkOutline(stage, 0.014);
  grp.add(stage);

  const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.08, 3.7), goldMat);
  stageTrim.position.set(0, 0.56, -5.2);
  grp.add(stageTrim);

  // Anniversary banner above projector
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
  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.95, 0.08),
    createCelMaterial(0xffffff, { map: bannerTex })
  );
  banner.position.set(0, 5.45, -7.2);
  addInkOutline(banner, 0.01);
  grp.add(banner);

  const projector = createProjectorScreen();
  projector.position.set(0, 3.28, -6.5);
  grp.add(projector);

  // 5. VIP Table in front of stage (where Bagas sets the red-taped brown envelope!)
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

  // Floral vase centerpiece on left edge (leaving center/right clean for envelope!)
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.24, 12), goldMat);
  vase.position.set(-0.92, 1.01, -0.08);
  addInkOutline(vase, 0.004);
  vipTable.add(vase);
  for (const [fx, fy, fz, col] of [
    [-0.92, 1.22, -0.08, "#e11d48"],
    [-0.82, 1.18, -0.02, "#fb7185"],
    [-1.02, 1.17, -0.12, "#fda4af"],
    [-0.90, 1.16, 0.02, "#f43f5e"],
  ]) {
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), createCelMaterial(col));
    fl.position.set(fx, fy, fz);
    addInkOutline(fl, 0.003);
    vipTable.add(fl);
  }
  // Champagne flute standing on VIP table
  const vipGlass = createChampagneFlute();
  vipGlass.position.set(0.85, 0.90, 0.08);
  vipTable.add(vipGlass);
  grp.add(vipTable);

  // 6. Round Guest Banquet Tables + 12 Cel-Shaded Background Guests (Full Ballroom!)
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

    // Mini candle centerpiece
    const cdl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 10), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    cdl.position.set(tx, 0.90, tz);
    grp.add(cdl);

    // 2 guests per table facing toward the stage/VIP drama!
    for (let gi = 0; gi < 2; gi++) {
      const isF = (ti + gi) % 2 === 1;
      const gChar = new CharacterCelDrama3D(isF ? "guest_female" : "guest_male", isF ? {
        gownColor: gownCols[(ti + gi) % gownCols.length],
      } : {
        suitColor: suitCols[(ti + gi) % suitCols.length],
      });
      const ang = (gi === 0 ? 0.55 : -0.55) + (tx < 0 ? 0.35 : -0.35);
      const gx = tx + Math.sin(ang) * 1.12;
      const gz = tz + Math.cos(ang) * 1.12;
      gChar.group.position.set(gx, 0, gz);
      gChar.group.lookAt(0, 0, -3.2);

      // Front-row guests hold glowing phones up recording the humiliation!
      const filming = ti < 4 && gi === 0;
      gChar.setPose(filming ? "sit_guest_phone" : "sit_guest", 0);
      if (filming) {
        const ph = createSmartphone();
        ph.rotation.set(0.2, 0, 0);
        gChar.rightPropSocket.add(ph);
      }
      grp.add(gChar.group);
      guests.push({ char: gChar, filming, seed: ti * 3.1 + gi * 1.7 });
    }
  });

  // Dedicated 3-guest foreground cluster in clean open area for unmistakable "Semua tamu menertawakannya" shot!
  const laughingTrio = [];
  const laughSpecs = [
    { type: "guest_male",   pos: [2.06, 0, 2.02], rotY: -0.18, pose: "laugh_point",  suitColor: "#263656", seed: 11.2 },
    { type: "guest_female", pos: [2.48, 0, 1.88], rotY: -0.08, pose: "laugh_giggle", gownColor: "#1f6169", seed: 12.7 },
    { type: "guest_male",   pos: [2.88, 0, 2.04], rotY: -0.26, pose: "laugh_giggle", suitColor: "#3b2c44", seed: 14.1 },
  ];
  for (const ls of laughSpecs) {
    const ch = new CharacterCelDrama3D(ls.type, ls.suitColor ? { suitColor: ls.suitColor } : { gownColor: ls.gownColor });
    ch.group.position.set(...ls.pos);
    ch.group.rotation.y = ls.rotY;
    ch.setPose("polite_clasp", 0);
    grp.add(ch.group);
    laughingTrio.push({ char: ch, basePose: ls.pose, seed: ls.seed });
  }

  // Stylized Video-2 mocking laugh bubbles sized cleanly to fit 100% inside 9:16 vertical frame!
  const laughBubbles = new THREE.Group();
  const makeLaughTag = (text, w, h) => {
    const tex = makeTex(w, h, (ctx, W, H) => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255, 250, 238, 0.96)";
      ctx.strokeStyle = "#1b141e";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(12, 12, W - 24, H - 36, 26);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#b91c1c";
      ctx.font = "800 42px Poppins, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, W / 2, (H - 22) / 2);
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sp.scale.set(0.46, 0.18, 1);
    return sp;
  };
  const b1 = makeLaughTag("HA HA HA!", 400, 156);
  b1.position.set(2.16, 1.98, 2.02);
  const b2 = makeLaughTag("MALING RECEH!", 460, 156);
  b2.position.set(2.74, 2.12, 1.94);
  laughBubbles.add(b1, b2);
  laughBubbles.visible = false;
  grp.add(laughBubbles);

  // Floating warm golden chandelier bokeh spheres for true Video-2 atmospheric richness
  const bokehMat = new THREE.MeshBasicMaterial({ color: 0xffe8a3, transparent: true, opacity: 0.16, depthWrite: false });
  const bokehGroup = new THREE.Group();
  for (let i = 0; i < 18; i++) {
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.18 + (i % 4) * 0.08, 16), bokehMat);
    b.position.set((Math.sin(i * 2.1) * 5.2), 2.0 + (i % 5) * 0.72, -4.8 + (i % 3) * 1.8);
    bokehGroup.add(b);
  }
  grp.add(bokehGroup);

  return {
    group: grp,
    projector,
    guests,
    laughingTrio,
    laughBubbles,
    chandelier: chand,
    bokehGroup,
    vipTable,
  };
}

/**
 * WORLD 2: RAINY DUSK MANSION GARAGE (360° ENCLOSED + DETAILED 3D BLACK SEDAN & BRAKE CALIPER!)
 */
export function buildGarageWorld() {
  const grp = new THREE.Group();
  grp.name = "World_Garage";

  // 1. Wet dark slate cobblestone garage driveway
  const floorTex = makeTex(512, 512, (ctx, W, H) => {
    ctx.fillStyle = "#242a38";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#161a24";
    ctx.lineWidth = 6;
    for (let y = 0; y < H; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    for (let x = 0; x < W; x += 128) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    // Rain puddle shimmer highlights
    ctx.fillStyle = "rgba(180, 210, 255, 0.12)";
    ctx.beginPath(); ctx.ellipse(250, 220, 140, 48, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(251, 191, 36, 0.12)";
    ctx.beginPath(); ctx.ellipse(340, 390, 110, 35, -0.1, 0, Math.PI * 2); ctx.fill();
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

  // 2. Enclosed 360° Mansion Garage Walls + Dusk Sky + Canopy Roof
  const garageWallMat = createCelMaterial("#393e4e");
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 0.4), garageWallMat);
  backWall.position.set(0, 3.1, -5.8);
  grp.add(backWall);

  // Warm mansion side wall + tool rack + amber garage lantern!
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.2, 16), createCelMaterial("#44495a"));
  leftWall.position.set(-5.6, 3.1, 1.0);
  grp.add(leftWall);

  // Dusk twilight gradient backdrop on right/front (moody sunset orange -> indigo blue!)
  const duskTex = makeTex(512, 512, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#171d38");
    g.addColorStop(0.55, "#362b54");
    g.addColorStop(0.84, "#9a4b3c");
    g.addColorStop(1, "#2a2335");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  });
  const duskBg = new THREE.Mesh(new THREE.PlaneGeometry(24, 10), new THREE.MeshBasicMaterial({ map: duskTex }));
  duskBg.position.set(6.5, 4.5, 1.0);
  duskBg.rotation.y = -Math.PI / 2;
  grp.add(duskBg);

  const frontDusk = new THREE.Mesh(new THREE.PlaneGeometry(24, 10), new THREE.MeshBasicMaterial({ map: duskTex }));
  frontDusk.position.set(0, 4.5, 9.2);
  frontDusk.rotation.y = Math.PI;
  grp.add(frontDusk);

  // Steel & frosted glass garage canopy roof + support pillars
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(11.6, 0.16, 11.8),
    createCelMaterial("#2a3244", { transparent: true, opacity: 0.85 })
  );
  canopy.position.set(0, 4.2, -0.2);
  grp.add(canopy);

  for (const [px, pz] of [[5.2, -4.5], [5.2, 0.8], [5.2, 5.2], [-5.2, 5.2]]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.2, 0.36), createCelMaterial("#262b38"));
    pil.position.set(px, 2.1, pz);
    addInkOutline(pil, 0.008);
    grp.add(pil);
  }
  // Glowing warm amber wall lanterns
  for (const lz of [-3.4, 1.4]) {
    const fix = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.28), new THREE.MeshBasicMaterial({ color: 0xfde08d }));
    fix.position.set(-5.25, 2.85, lz);
    addInkOutline(fix, 0.006);
    grp.add(fix);
  }

  // Tool shelf against back wall so garage feels 100% lived-in
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 0.6), createCelMaterial("#2c3242"));
  shelf.position.set(-3.4, 0.9, -5.2);
  addInkOutline(shelf, 0.008);
  grp.add(shelf);
  const redBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.32, 0.34), createCelMaterial("#b91c1c"));
  redBox.position.set(-3.4, 1.96, -5.15);
  addInkOutline(redBox, 0.006);
  grp.add(redBox);

  // 3. SCULPTED STYLIZED MATERIAL 3D LUXURY EXECUTIVE SEDAN (Mercedes S-Class / Maybach style!)
  const car = buildStylizedLuxurySedan();
  car.position.set(-0.35, 0, -0.3);
  grp.add(car);

  // 4. Animated Falling Rain Streaks catching dusk light
  const rainCount = 260;
  const rainPos = new Float32Array(rainCount * 6);
  for (let i = 0; i < rainCount; i++) {
    const rx = (Math.random() - 0.5) * 11;
    const ry = Math.random() * 6.0;
    const rz = (Math.random() - 0.5) * 10;
    rainPos[i * 6] = rx; rainPos[i * 6 + 1] = ry; rainPos[i * 6 + 2] = rz;
    rainPos[i * 6 + 3] = rx - 0.05; rainPos[i * 6 + 4] = ry - 0.42; rainPos[i * 6 + 5] = rz;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
  const rainLines = new THREE.LineSegments(
    rainGeo,
    new THREE.LineBasicMaterial({ color: 0xcbe4ff, transparent: true, opacity: 0.46 })
  );
  grp.add(rainLines);

  function updateRain(t) {
    const attr = rainGeo.attributes.position;
    for (let i = 0; i < rainCount; i++) {
      const base = ((i * 0.37 + t * 5.8) % 6.0);
      const y = 6.0 - base;
      const x = attr.getX(i * 2);
      const z = attr.getZ(i * 2);
      attr.setXYZ(i * 2, x, y, z);
      attr.setXYZ(i * 2 + 1, x - 0.05, y - 0.42, z);
    }
    attr.needsUpdate = true;
  }

  return { group: grp, car, updateRain };
}

/**
 * WORLD 3: CAR INTERIOR DASHCAM POV & CENTER CONSOLE MACRO
 * Shows the exact Rp10.000 & Rp5.000 bills on console + Bagas's hand sliding note into ziplock pouch!
 */
export function buildCarInteriorWorld() {
  const grp = new THREE.Group();
  grp.name = "World_CarInterior";

  const leatherMat = createCelMaterial("#232936");
  const trimMat = createCelMaterial("#364154");
  const darkMat = createCelMaterial("#161a24");

  // Cabin floor & enclosed side doors + roof
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 3.2), darkMat);
  cabFloor.position.set(0, -0.05, 0);
  grp.add(cabFloor);

  for (const sx of [-1.15, 1.15]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 3.2), leatherMat);
    door.position.set(sx, 0.72, 0);
    grp.add(door);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 3.2), darkMat);
  roof.position.set(0, 1.55, 0);
  grp.add(roof);

  // Night garage backdrop beyond windshield
  const nightOut = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 4.2), new THREE.MeshBasicMaterial({ color: 0x0e1522 }));
  nightOut.position.set(0, 1.1, -2.6);
  grp.add(nightOut);
  const garLamp = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16), new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.45 }));
  garLamp.position.set(1.2, 1.7, -2.55);
  grp.add(garLamp);

  // Dashboard & Steering Wheel (Right-hand drive Indonesian sedan! Driver sits on +X right side!)
  const dash = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.56, 0.72), leatherMat);
  dash.position.set(0, 0.76, -1.02);
  addInkOutline(dash, 0.008);
  grp.add(dash);

  // Glowing cyan speedometer cluster on driver side (+X)
  const cluster = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.16), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  cluster.position.set(0.55, 0.86, -0.65);
  grp.add(cluster);

  // Steering wheel on driver right side (+X = 0.55)
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 10, 24), darkMat);
  wheel.position.set(0.55, 0.82, -0.45);
  wheel.rotation.x = 0.35;
  addInkOutline(wheel, 0.004);
  grp.add(wheel);

  // Center Console Box & Gear Shifter (X = 0)
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 1.55), trimMat);
  consoleBox.position.set(0, 0.28, -0.15);
  addInkOutline(consoleBox, 0.007);
  grp.add(consoleBox);

  // Recessed console tray holding the bills
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.04, 0.56), darkMat);
  tray.position.set(0, 0.55, -0.28);
  grp.add(tray);

  // Gear shift lever
  const shifter = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.19, 10), createCelMaterial("#94a3b8"));
  shifter.position.set(0, 0.64, -0.62);
  shifter.rotation.x = -0.15;
  addInkOutline(shifter, 0.0025);
  grp.add(shifter);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), darkMat);
  knob.position.set(0, 0.74, -0.65);
  addInkOutline(knob, 0.003);
  grp.add(knob);

  // Two Leather Front Seats (Driver right, Passenger left)
  for (const sx of [-0.58, 0.58]) {
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.82, 0.16), leatherMat);
    seatBack.position.set(sx, 0.68, 0.62);
    seatBack.rotation.x = -0.14;
    addInkOutline(seatBack, 0.007);
    grp.add(seatBack);
  }

  // 3D Rearview Mirror mounted on upper windshield stalk
  const mirrorStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.14, 10), darkMat);
  mirrorStalk.position.set(0, 1.46, -0.82);
  mirrorStalk.rotation.x = 0.28;
  grp.add(mirrorStalk);

  const mirrorBody = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.085, 0.032), darkMat);
  mirrorBody.position.set(0, 1.38, -0.78);
  addInkOutline(mirrorBody, 0.003);
  grp.add(mirrorBody);

  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.27, 0.068),
    new THREE.MeshBasicMaterial({ color: 0x3b4d66 })
  );
  mirrorGlass.position.set(0, 1.38, -0.762);
  grp.add(mirrorGlass);

  // Detailed Mini Hidden Spy Dashcam (matte obsidian body + metallic lens ring + red mount pad + glowing REC LED!)
  const spyCam = new THREE.Group();
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.068, 0.072), createCelMaterial("#1a1e28"));
  addInkOutline(camBody, 0.003);
  spyCam.add(camBody);
  const lensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.022, 16), createCelMaterial("#cbd5e1"));
  lensRing.rotation.x = Math.PI / 2;
  lensRing.position.set(-0.018, 0, 0.040);
  addInkOutline(lensRing, 0.002);
  spyCam.add(lensRing);
  const lensCore = new THREE.Mesh(new THREE.CircleGeometry(0.017, 14), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  lensCore.position.set(-0.018, 0, 0.052);
  spyCam.add(lensCore);
  const lensGlint = new THREE.Mesh(new THREE.CircleGeometry(0.006, 8), new THREE.MeshBasicMaterial({ color: 0x7dd3fc }));
  lensGlint.position.set(-0.012, 0.006, 0.053);
  spyCam.add(lensGlint);
  const redPad = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.012, 0.055), createCelMaterial("#dc2626"));
  redPad.position.set(0, 0.038, 0);
  spyCam.add(redPad);
  const camLed = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2a3c }));
  camLed.position.set(0.034, 0.012, 0.038);
  spyCam.add(camLed);
  // Glowing red activation ring pulse when Pak Wijaya switches the hidden camera ON!
  const ledPulse = new THREE.Mesh(
    new THREE.RingGeometry(0.016, 0.036, 20),
    new THREE.MeshBasicMaterial({ color: 0xff3b4e, transparent: true, opacity: 0.0, side: THREE.DoubleSide })
  );
  ledPulse.position.set(0.034, 0.012, 0.042);
  spyCam.add(ledPulse);
  spyCam.position.set(0.0, 1.29, -0.84);
  grp.add(spyCam);

  // Articulated Pak Wijaya Suit-Sleeved Hand + Gold Wristwatch physically mounting the Spy Dashcam!
  const installHand = new THREE.Group();
  const wSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.054, 0.44, 14), createCelMaterial("#2b303f"));
  wSleeve.rotation.z = Math.PI / 2;
  wSleeve.position.set(-0.27, -0.02, 0);
  addInkOutline(wSleeve, 0.003);
  installHand.add(wSleeve);
  const wCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.045, 14), createCelMaterial("#f8fafc"));
  wCuff.rotation.z = Math.PI / 2;
  wCuff.position.set(-0.06, -0.01, 0);
  installHand.add(wCuff);
  const goldWatch = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.024, 14), createCelMaterial("#eab308"));
  goldWatch.rotation.z = Math.PI / 2;
  goldWatch.position.set(-0.04, -0.01, 0);
  addInkOutline(goldWatch, 0.002);
  installHand.add(goldWatch);
  const wPalm = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), createCelMaterial("#eabfa0"));
  wPalm.scale.set(1.25, 0.85, 0.92);
  addInkOutline(wPalm, 0.003);
  installHand.add(wPalm);
  const wThumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.036, 6, 10), createCelMaterial("#eabfa0"));
  wThumb.position.set(0.032, 0.025, 0.022);
  wThumb.rotation.z = -0.65;
  addInkOutline(wThumb, 0.002);
  installHand.add(wThumb);
  installHand.visible = false;
  grp.add(installHand);

  function updateInstallCamera(p) {
    // p in [0..1]: 0..0.48 Pak Wijaya lifts spyCam up behind rearview mirror ->
    // 0.48..0.72 sticks it firmly onto mount -> 0.72..1.0 presses power button & RED LED flashes ON!
    const k = Math.max(0, Math.min(1, p));
    installHand.visible = true;
    const mountX = 0.0, mountY = 1.29, mountZ = -0.83;
    if (k < 0.48) {
      const a = k / 0.48;
      const ease = a * a * (3 - 2 * a);
      const cx = -0.26 + ease * (mountX + 0.26);
      const cy = 1.02 + ease * (mountY - 1.02);
      const cz = -0.58 + ease * (mountZ + 0.58);
      spyCam.position.set(cx, cy, cz);
      spyCam.rotation.set(0, 0.22 * (1 - ease), -0.18 * (1 - ease));
      installHand.position.set(cx - 0.055, cy - 0.02, cz + 0.035);
      camLed.visible = false;
      ledPulse.material.opacity = 0;
    } else if (k < 0.72) {
      const a = (k - 0.48) / 0.24;
      const press = Math.sin(a * Math.PI) * 0.016;
      spyCam.position.set(mountX, mountY + press, mountZ);
      spyCam.rotation.set(0, 0, 0);
      installHand.position.set(mountX - 0.052, mountY - 0.018 + press, mountZ + 0.038);
      camLed.visible = a > 0.65;
      ledPulse.material.opacity = 0;
    } else {
      const a = (k - 0.72) / 0.28;
      spyCam.position.set(mountX, mountY, mountZ);
      spyCam.rotation.set(0, 0, 0);
      // Hand pulls gently away revealing glowing active RED REC LED & pulse!
      installHand.position.set(mountX - 0.055 - a * 0.22, mountY - 0.02 - a * 0.14, mountZ + 0.04 + a * 0.12);
      camLed.visible = true;
      const pulse = (a * 2.2) % 1.0;
      ledPulse.scale.setScalar(0.6 + pulse * 2.4);
      ledPulse.material.opacity = (1.0 - pulse) * 0.92;
    }
  }

  // Rp10.000 & Rp5.000 Bills sitting upright toward the dashcam in the console tray!
  const bill10k = createRupiahBill(10000);
  bill10k.position.set(-0.04, 0.585, -0.26);
  bill10k.rotation.y = Math.PI + 0.14;
  grp.add(bill10k);

  const bill5k = createRupiahBill(5000);
  bill5k.position.set(0.06, 0.578, -0.16);
  bill5k.rotation.y = Math.PI - 0.18;
  grp.add(bill5k);

  // Clear Ziplock Evidence Pouch centered cleanly for crystal-clear reading!
  const ziplock = createZiplockEvidencePouch(10000, "19/08", "Bengkel Km 9");
  ziplock.position.set(0.04, 0.65, -0.18);
  ziplock.rotation.set(0.18, Math.PI, 0.0);
  ziplock.visible = false;
  grp.add(ziplock);

  // Stylized Animated Bagas Hand + White Chauffeur Sleeve reaching in to bag the evidence!
  const reachHand = new THREE.Group();
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.42, 14), createCelMaterial("#f4f6f9"));
  sleeve.rotation.z = Math.PI / 2;
  sleeve.position.set(0.25, 0, 0);
  addInkOutline(sleeve, 0.003);
  reachHand.add(sleeve);
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), createCelMaterial("#f2cbb0"));
  palm.scale.set(1.3, 0.65, 1.0);
  addInkOutline(palm, 0.003);
  reachHand.add(palm);
  reachHand.position.set(0.45, 0.76, -0.26);
  grp.add(reachHand);

  // Pocket evidence notebook beside console
  const notebook = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.19), createCelMaterial("#1e293b"));
  notebook.position.set(0.14, 0.585, 0.04);
  notebook.rotation.y = -0.25;
  addInkOutline(notebook, 0.003);
  grp.add(notebook);

  function updateConsoleAction(p) {
    installHand.visible = false;
    ledPulse.material.opacity = 0;
    spyCam.position.set(0.0, 1.29, -0.83);
    const k = Math.max(0, Math.min(1, p));
    if (k < 0.32) {
      const a = k / 0.32;
      reachHand.position.set(0.42 - a * 0.42, 0.76 - a * 0.16, -0.25);
      bill10k.position.set(-0.04, 0.585, -0.26);
      bill10k.visible = true;
      ziplock.visible = false;
    } else if (k < 0.58) {
      const a = (k - 0.32) / 0.26;
      reachHand.position.set(0.0 + a * 0.16, 0.60 + a * 0.11, -0.25 + a * 0.08);
      bill10k.position.set(-0.04 + a * 0.08, 0.59 + a * 0.09, -0.26 + a * 0.08);
      bill10k.visible = true;
      ziplock.visible = a > 0.35;
    } else {
      const a = (k - 0.58) / 0.42;
      reachHand.position.set(0.16 + a * 0.06, 0.71 - a * 0.03, -0.17);
      bill10k.visible = false;
      ziplock.visible = true;
      ziplock.position.set(0.02, 0.66 + Math.sin(a * Math.PI) * 0.03, -0.18);
    }
  }

  return { group: grp, camLed, spyCam, installHand, updateInstallCamera, updateConsoleAction };
}

/**
 * WORLD 4: CHAUFFEUR GUARDROOM NOIR (Warm Yellow Desk Lamp + Pull-Out Evidence Drawer!)
 */
export function buildGuardroomWorld() {
  const grp = new THREE.Group();
  grp.name = "World_Guardroom";

  // 1. Warm intimate guardroom 360° walls, tiled floor, ceiling
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), createCelMaterial("#312624"));
  floor.rotation.x = -Math.PI / 2;
  grp.add(floor);

  const wallMat = createCelMaterial("#4a3a35");
  const backW = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.5), wallMat);
  backW.position.set(0, 2.25, -2.2);
  grp.add(backW);
  for (const sx of [-3.2, 3.2]) {
    const sw = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.5), wallMat);
    sw.position.set(sx, 2.25, 0.8);
    sw.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    grp.add(sw);
  }
  const frontW = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.5), wallMat);
  frontW.position.set(0, 2.25, 3.8);
  frontW.rotation.y = Math.PI;
  grp.add(frontW);

  // Shuttered night window on back wall showing warm distant ballroom lights!
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.25, 0.12), createCelMaterial("#261c1a"));
  winFrame.position.set(-1.1, 2.25, -2.16);
  addInkOutline(winFrame, 0.008);
  grp.add(winFrame);
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.06), new THREE.MeshBasicMaterial({ color: 0x161f36 }));
  winGlass.position.set(-1.1, 2.25, -2.09);
  grp.add(winGlass);
  // Warm mansion party light bokeh seen outside window
  for (const [bx, by] of [[-1.4, 2.1], [-0.95, 2.0], [-0.75, 2.35]]) {
    const orb = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.65 }));
    orb.position.set(bx, by, -2.07);
    grp.add(orb);
  }

  // Wall corkboard / calendar on right
  const cal = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.92, 0.04), createCelMaterial("#e5dcc8"));
  cal.position.set(1.25, 2.15, -2.16);
  addInkOutline(cal, 0.006);
  grp.add(cal);

  // 2. Heavy Dark Oak Desk with Animated Pull-Out Evidence Drawer!
  const woodMat = createCelMaterial("#593a27");
  const darkWoodMat = createCelMaterial("#3c2518");
  const desk = new THREE.Group();
  desk.position.set(0, 0, -0.45);

  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.09, 0.98), woodMat);
  deskTop.position.set(0, 0.80, 0);
  deskTop.receiveShadow = true;
  addInkOutline(deskTop, 0.007);
  desk.add(deskTop);

  for (const [lx, lz] of [[-0.86, -0.40], [0.86, -0.40], [-0.86, 0.40], [0.86, 0.40]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.78, 0.09), darkWoodMat);
    leg.position.set(lx, 0.39, lz);
    addInkOutline(leg, 0.005);
    desk.add(leg);
  }
  const deskBack = new THREE.Mesh(new THREE.BoxGeometry(1.80, 0.66, 0.06), darkWoodMat);
  deskBack.position.set(0, 0.44, -0.42);
  desk.add(deskBack);

  // Animated Pull-Out Evidence Drawer!
  const drawer = new THREE.Group();
  drawer.position.set(0, 0.68, 0.16);
  const drBottom = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.03, 0.66), darkWoodMat);
  drawer.add(drBottom);
  const drFront = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.15, 0.04), woodMat);
  drFront.position.set(0, 0.06, 0.33);
  addInkOutline(drFront, 0.004);
  drawer.add(drFront);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), createCelMaterial("#eab308"));
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0, 0.06, 0.37);
  drawer.add(handle);
  for (const sx of [-0.47, 0.47]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.13, 0.66), darkWoodMat);
    side.position.set(sx, 0.06, 0);
    drawer.add(side);
  }

  // Neat array of 9 Ziplock Rupiah Evidence Pouches INSIDE the drawer!
  const evidenceData = [
    [10000, "14/03", "Bengkel Km 9"],
    [5000,  "02/04", "Apotek Gelap"],
    [10000, "19/05", "Bengkel Liar"],
    [10000, "08/06", "Parkir Klinik"],
    [5000,  "24/06", "Apotek Malam"],
    [10000, "19/08", "Bengkel Km 9"],
    [5000,  "03/09", "Parkir Gelap"],
    [10000, "21/10", "Bengkel Liar"],
    [10000, "12/11", "Apotek Gelap"],
  ];
  evidenceData.forEach(([denom, dt, pl], idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const pouch = createZiplockEvidencePouch(denom, dt, pl);
    pouch.position.set(-0.27 + col * 0.27, 0.025 + row * 0.004, -0.18 + row * 0.18);
    pouch.rotation.y = ((idx % 3) - 1) * 0.06;
    drawer.add(pouch);
  });
  desk.add(drawer);

  // 3. Dramatic Warm Yellow Architect Desk Lamp (Iconic Noir Key Light!)
  const lampGrp = new THREE.Group();
  lampGrp.position.set(-0.68, 0.85, -0.22);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.035, 16), createCelMaterial("#1e293b"));
  addInkOutline(lampBase, 0.004);
  lampGrp.add(lampBase);
  const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 8), createCelMaterial("#334155"));
  arm1.position.set(0.05, 0.20, 0.02);
  arm1.rotation.z = -0.24;
  lampGrp.add(arm1);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.18, 16, 1, true), createCelMaterial("#ca8a04", { side: THREE.DoubleSide }));
  shade.position.set(0.18, 0.42, 0.06);
  shade.rotation.z = 0.55;
  addInkOutline(shade, 0.004);
  lampGrp.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), new THREE.MeshBasicMaterial({ color: 0xfff7cc }));
  bulb.position.set(0.19, 0.37, 0.06);
  lampGrp.add(bulb);
  desk.add(lampGrp);

  // Desk evidence items arranged cleanly right under the yellow lamp!
  const brakeReceipt = createBrakeReceiptInsert();
  brakeReceipt.position.set(-0.22, 0.855, 0.02);
  brakeReceipt.rotation.y = 0.08;
  desk.add(brakeReceipt);

  const medAndPhoto = createHeartMedAndPhotoInsert();
  medAndPhoto.position.set(0.44, 0.85, -0.14);
  desk.add(medAndPhoto);

  grp.add(desk);

  return { group: grp, desk, drawer, brakeReceipt, medAndPhoto };
}

/**
 * WORLD 5: DEDICATED MACRO INSERT SHOWCASE STAGE (Video-2 Bokeh Card / Deed / Glass Reveals!)
 */
export function buildMacroStageWorld() {
  const grp = new THREE.Group();
  grp.name = "World_MacroStage";

  // Rich moody deep indigo-burgundy Video-2 bokeh backdrop (matches Video 2 t=80.6s & t=96.1s!)
  const bgTex = makeTex(720, 1280, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1c1528");
    g.addColorStop(0.5, "#2b1d3d");
    g.addColorStop(1, "#140f1e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Soft Video-2 diagonal bokeh circles!
    const orbs = [
      [180, 260, 120, "rgba(250, 204, 21, 0.12)"],
      [560, 380, 160, "rgba(244, 114, 182, 0.09)"],
      [340, 620, 190, "rgba(147, 197, 253, 0.10)"],
      [520, 880, 150, "rgba(251, 191, 36, 0.11)"],
      [150, 980, 140, "rgba(196, 181, 253, 0.10)"],
    ];
    for (const [x, y, r, col] of orbs) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 9.5), new THREE.MeshBasicMaterial({ map: bgTex }));
  bg.position.set(0, 0, -1.6);
  grp.add(bg);

  const lawyerCard = createLawyerCardInsert();
  lawyerCard.visible = false;
  grp.add(lawyerCard);

  const legalDeed = createLegalDeedInsert();
  legalDeed.visible = false;
  grp.add(legalDeed);

  // Trembling champagne glass + stylized Bu Clara hand for macro shake insert!
  const tremblingGlassGrp = new THREE.Group();
  const flute = createChampagneFlute();
  flute.scale.setScalar(2.4);
  flute.position.set(0, -0.25, 0);
  tremblingGlassGrp.add(flute);
  // Clara's slender cel-shaded fingers wrapping the stem
  const handMat = createCelMaterial("#f8d8c4");
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.095, 6, 10), handMat);
    f.rotation.z = Math.PI / 2 - 0.18;
    f.position.set(0.04, -0.14 + i * 0.048, 0.042);
    addInkOutline(f, 0.004);
    tremblingGlassGrp.add(f);
  }
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.34, 14), handMat);
  wrist.rotation.z = Math.PI / 2 - 0.25;
  wrist.position.set(0.26, -0.18, 0.02);
  addInkOutline(wrist, 0.005);
  tremblingGlassGrp.add(wrist);
  tremblingGlassGrp.visible = false;
  grp.add(tremblingGlassGrp);

  return { group: grp, lawyerCard, legalDeed, tremblingGlassGrp, flute };
}

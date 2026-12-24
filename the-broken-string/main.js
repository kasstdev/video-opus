// Master renderer for The Broken String (Ukiyo-e, 50.0 s, 24 fps, 1920x1080)
// Exposes window.DUR, window.EV, window.render(t), window.TEXTS(t), window.READY.
import { clamp, lerp, ss, eio, eo } from '/core/lib.js';
import { DUR, W, H, GAP, STEP, SHEET_X, T, buildEvents } from './story.js';
import {
  PAL, FR, TX, buildTextures, drawKiteSeal, drawTitleCartouche, drawViewCartouche, rgba,
} from './print.js';
import { drawKite, WATCHTOWER_SNAG, pierDeckY } from './motifs.js';
import { buildAllPrints } from './prints.js';

const params = new URLSearchParams(location.search);
const POSTER_MODE = params.get('poster') === '1';

const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

let PRINTS = null;
let mountPattern = null;

// —— Smooth 24 fps Camera (world center X, world center Y, zoom) ——
function getCamera(t) {
  // Default sheet centers
  const c0 = SHEET_X[0] + W / 2; //  960
  const c1 = SHEET_X[1] + W / 2; // -1240
  const c2 = SHEET_X[2] + W / 2; // -3440
  const c3 = SHEET_X[3] + W / 2; // -5640

  // 0.00 -> 4.20: Close-crop opening tight on beni-red kite, smooth pull-back along taut string to full Print I
  if (t < T.pullEnd) {
    const u = eio(clamp(t / T.pullEnd, 0, 1));
    return {
      x: lerp(635, c0, u),
      y: lerp(305, H / 2, u),
      z: lerp(2.35, 1.0, Math.pow(u, 0.85)),
    };
  }
  // 4.20 -> 11.25: Gentle push-in & leftward drift toward pier, child, and left ink border as gusts build
  if (t < T.snap) {
    const u = ss(clamp((t - T.pullEnd) / (T.snap - T.pullEnd), 0, 1));
    return {
      x: lerp(c0, c0 - 75, u),
      y: lerp(H / 2, H / 2 - 18, u),
      z: lerp(1.0, 1.12, u),
    };
  }
  // 11.25 -> 12.00: Ma hold right on string snap as kite tears past left border onto tan mount
  if (t < T.scroll1Start) {
    const u = eo(clamp((t - T.snap) / (T.scroll1Start - T.snap), 0, 1));
    return {
      x: lerp(c0 - 75, c0 - 150, u),
      y: lerp(H / 2 - 18, H / 2, u),
      z: lerp(1.12, 1.02, u),
    };
  }
  // 12.00 -> 14.00: Handscroll slide #1 right -> left across tan silk mounting gap into Print II
  if (t < T.scroll1End) {
    const u = eio(clamp((t - T.scroll1Start) / (T.scroll1End - T.scroll1Start), 0, 1));
    return {
      x: lerp(c0 - 150, c1 + 70, u),
      y: H / 2,
      z: lerp(1.02, 1.04, Math.sin(u * Math.PI) * 0.5 + u * 0.5),
    };
  }
  // 14.00 -> 20.50: Print II Bamboo Squall — dynamic tracking pan following kite dive & updraft climb
  if (t < T.scroll2Start) {
    const u = clamp((t - T.scroll1End) / (T.scroll2Start - T.scroll1End), 0, 1);
    const dive = Math.sin(u * Math.PI);
    return {
      x: lerp(c1 + 70, c1 - 85, eio(u)),
      y: H / 2 + Math.sin(u * Math.PI * 1.1) * 32,
      z: 1.04 - dive * 0.05 + (u > 0.65 ? ss((u - 0.65) / 0.35) * 0.04 : 0),
    };
  }
  // 20.50 -> 22.50: Handscroll slide #2 (urgent) into Print III Lantern Watch
  if (t < T.scroll2End) {
    const u = eio(clamp((t - T.scroll2Start) / (T.scroll2End - T.scroll2Start), 0, 1));
    return {
      x: lerp(c1 - 85, c2, u),
      y: H / 2,
      z: lerp(1.03, 1.0, u),
    };
  }
  // 22.50 -> 30.50: Print III — slow upward push-in toward illuminated watchtower eaves where kite snags!
  if (t < T.scroll3Start) {
    const pushIn = ss(clamp((t - 23.2) / 3.4, 0, 1));
    const pullOut = ss(clamp((t - 28.1) / 2.2, 0, 1));
    const k = pushIn * (1 - pullOut * 0.72);
    return {
      x: lerp(c2, SHEET_X[2] + 640, k),
      y: lerp(H / 2, 435, k),
      z: lerp(1.0, 1.26, k),
    };
  }
  // 30.50 -> 32.50: Handscroll slide #3 (calm decelerating glide into winter Cedar Pier)
  if (t < T.scroll3End) {
    const u = eio(clamp((t - T.scroll3Start) / (T.scroll3End - T.scroll3Start), 0, 1));
    return {
      x: lerp(lerp(c2, SHEET_X[2] + 640, 0.28), c3, u),
      y: lerp(lerp(H / 2, 435, 0.28), H / 2, u),
      z: lerp(1.07, 1.0, u),
    };
  }
  // 32.50 -> 41.80: Print IV Winter Alternate Impression (locked reprint -> gentle ma breath -> full sheet reunion)
  if (t < T.washStart) {
    const breathIn = ss(clamp((t - 34.7) / 1.9, 0, 1));
    const openUp = ss(clamp((t - 36.8) / 3.4, 0, 1));
    const k = breathIn * (1 - openUp);
    return {
      x: lerp(c3, SHEET_X[3] + 1040, k * 0.55),
      y: lerp(H / 2, 575, k * 0.45),
      z: lerp(1.0, 1.08, k),
    };
  }
  // 41.80 -> 50.00: Paper-is-the-white wash & calm push to centered chipped red seal
  const u = ss(clamp((t - T.washStart) / (T.sealFinal - T.washStart), 0, 1));
  return {
    x: c3,
    y: H / 2,
    z: lerp(1.0, 1.05, u),
  };
}

// —— Continuous World-Space Kite Choreography (escapes sheet & border clips!) ——
function getKite(t) {
  // Helper: smooth cubic/hermite segment
  const drift = Math.sin(t * 2.1) * 18;
  const bob = Math.cos(t * 2.7) * 14;

  // Sec 1 (0.00 -> 11.25): Tethered over Print I, escalating left across three wind gusts
  if (t < T.snap) {
    const g1 = ss(clamp((t - T.gust1) / 0.55, 0, 1));
    const g2 = ss(clamp((t - T.gust2) / 0.55, 0, 1));
    const g3 = ss(clamp((t - T.gust3) / 0.65, 0, 1));
    const px = 635 + drift * (1 - g2 * 0.5) - g1 * 115 - g2 * 110 - g3 * 165;
    const py = 295 + bob * (1 - g3 * 0.3) - g1 * 16 + g2 * 26 - g3 * 36;
    const rot = -0.26 + Math.sin(t * 3.4) * 0.08 - g1 * 0.10 - g2 * 0.14 - g3 * 0.18;
    return { x: SHEET_X[0] + px, y: py, sc: 1.05, rot, broken: false, flutter: 0.75 + (g1 + g2 + g3) * 0.55, tailLen: 1.0, alpha: 1 };
  }

  // Border Escape + Scroll 1 (11.25 -> 14.00): Shoots straight past Print I's left border (x=46) across tan silk into Print II!
  if (t < T.scroll1End) {
    const u = clamp((t - T.snap) / (T.scroll1End - T.snap), 0, 1);
    const e = Math.pow(u, 0.92);
    const x0 = SHEET_X[0] + 245;
    const x1 = SHEET_X[1] + 1655;
    const px = lerp(x0, x1, e);
    const py = lerp(269, 285, e) - Math.sin(u * Math.PI) * 75 + Math.sin(u * Math.PI * 3) * 28;
    const rot = -0.68 - Math.sin(u * Math.PI * 2.2) * 0.25;
    return { x: px, y: py, sc: 1.02, rot, broken: true, flutter: 1.65, tailLen: 1.05, alpha: 1 };
  }

  // Print II Bamboo Squall (14.00 -> 20.50): Plunges down-left past stone lantern, whips up on updraft, exits left border!
  if (t < T.scroll2Start) {
    const u = clamp((t - T.scroll1End) / (T.scroll2Start - T.scroll1End), 0, 1);
    if (u < 0.48) {
      // Dive down-left toward stone lantern
      const s = eio(u / 0.48);
      const px = SHEET_X[1] + lerp(1655, 920, s);
      const py = lerp(285, 675, s) + Math.sin(s * Math.PI * 2) * 38;
      const rot = lerp(-0.68, -1.18, s) + Math.sin(t * 9) * 0.12;
      return { x: px, y: py, sc: 0.98, rot, broken: true, flutter: 2.1, tailLen: 1.0, alpha: 1 };
    } else {
      // Updraft bank & steep climb over bamboo canopy and past left ink border!
      const s = eio((u - 0.48) / 0.52);
      const px = SHEET_X[1] + lerp(920, -40, s);
      const py = lerp(675, 250, Math.pow(s, 0.85)) - Math.sin(s * Math.PI) * 55;
      const rot = lerp(-1.05, -0.42, s) + Math.sin(t * 11) * 0.14;
      return { x: px, y: py, sc: 0.96, rot, broken: true, flutter: 2.0, tailLen: 1.0, alpha: 1 };
    }
  }

  // Scroll 2 (20.50 -> 22.50): Rides across Mounting Gap #2 into Print III dusk sky
  if (t < T.scroll2End) {
    const u = eio(clamp((t - T.scroll2Start) / (T.scroll2End - T.scroll2Start), 0, 1));
    const px = lerp(SHEET_X[1] - 40, SHEET_X[2] + 1580, u);
    const py = lerp(250, 295, u) + Math.sin(u * Math.PI) * 40;
    return { x: px, y: py, sc: 0.92, rot: -0.45 + u * 0.15, broken: true, flutter: 1.25, tailLen: 1.0, alpha: 1 };
  }

  // Print III Approach to Watchtower (22.50 -> 25.50): Glides over glowing dusk boats toward watchtower eave
  if (t < T.snagStart) {
    const u = eio(clamp((t - T.scroll2End) / (T.snagStart - T.scroll2End), 0, 1));
    const px = SHEET_X[2] + lerp(1580, WATCHTOWER_SNAG[0] + 108, u);
    const py = lerp(295, WATCHTOWER_SNAG[1] - 62, u) + Math.sin(u * Math.PI * 1.5) * 42;
    return { x: px, y: py, sc: 0.90, rot: lerp(-0.32, -0.58, u), broken: true, flutter: 1.0, tailLen: 1.0, alpha: 1 };
  }

  // Print III Snagged on Watchtower Corner Eave (25.50 -> 28.00): Struggles & flaps tethered to roof eave!
  if (t < T.snagFree) {
    const dt = t - T.snagStart;
    const tug = Math.sin(dt * 7.5) * 14 + Math.sin(dt * 15) * 6;
    const dip = Math.cos(dt * 6.2) * 12;
    const px = SHEET_X[2] + WATCHTOWER_SNAG[0] + 102 + tug;
    const py = WATCHTOWER_SNAG[1] - 60 + dip;
    const rot = -0.62 + Math.sin(dt * 9.5) * 0.24;
    return {
      x: px, y: py, sc: 0.90, rot, broken: true, flutter: 1.85, tailLen: 0.95, alpha: 1,
      snagPt: [SHEET_X[2] + WATCHTOWER_SNAG[0], WATCHTOWER_SNAG[1]],
    };
  }

  // Print III Escape Upward Out Top-Left Border (28.00 -> 31.10)
  if (t < 31.10) {
    const u = eio(clamp((t - T.snagFree) / (31.10 - T.snagFree), 0, 1));
    const px = SHEET_X[2] + lerp(WATCHTOWER_SNAG[0] + 102, 110, u);
    const py = lerp(WATCHTOWER_SNAG[1] - 60, -165, Math.pow(u, 0.92)) - Math.sin(u * Math.PI) * 30;
    return { x: px, y: py, sc: lerp(0.90, 0.80, u), rot: lerp(-0.55, -0.25, u), broken: true, flutter: 1.35, tailLen: 1.0, alpha: 1 };
  }

  // Offscreen high in winter dusk sky during Print IV reprint & Silence #2 (31.10 -> 36.60)
  if (t < T.ma2End) {
    return null;
  }

  // Print IV Grand Return from ABOVE Top Border (36.60 -> 40.40): Spirals gracefully down to snowy pier beside child's lantern!
  const landX = SHEET_X[3] + 1014;
  const landY = pierDeckY(1014) - 44;
  if (t < T.kiteLand) {
    const u = clamp((t - T.ma2End) / (T.kiteLand - T.ma2End), 0, 1);
    const e = ss(u);
    const spiral = Math.sin(u * Math.PI * 2.5) * (1 - e) * 145;
    const px = SHEET_X[3] + lerp(1310, 1014, e) + spiral;
    const py = lerp(-95, landY, Math.pow(u, 0.88));
    const rot = Math.cos(u * Math.PI * 2.5) * 0.34 * (1 - e) - 0.22 * e;
    return { x: px, y: py, sc: lerp(0.76, 0.82, e), rot, broken: true, flutter: lerp(0.95, 0.22, e), tailLen: 0.90, alpha: 1 };
  }

  // Resting gently on the snowy pier planks beside the child's warm glowing lantern (40.40 -> 41.80)
  if (t < T.washStart) {
    const u = ss(clamp((t - T.kiteLand) / 0.5, 0, 1));
    return {
      x: landX, y: landY + u * 4, sc: 0.82, rot: lerp(-0.22, -0.34, u),
      broken: true, flutter: 0.10, tailLen: 0.82, alpha: 1,
    };
  }

  // Paper-is-the-white wash (41.80 -> 45.30): Kite glides peacefully to dead center to become the chipped artist seal!
  if (t < T.sealFinal) {
    const u = eio(clamp((t - T.washStart) / (T.sealFinal - T.washStart), 0, 1));
    const px = lerp(landX, SHEET_X[3] + W / 2, u);
    const py = lerp(landY + 4, 442, u);
    const sc = lerp(0.82, 1.02, u);
    const rot = lerp(-0.34, 0.0, u);
    const tailLen = lerp(0.85, 0.0, ss(clamp((u - 0.35) / 0.65, 0, 1)));
    return {
      x: px, y: py, sc, rot,
      broken: tailLen > 0.05,
      flutter: lerp(0.18, 0.0, u),
      tailLen,
      alpha: 1 - ss(clamp((t - (T.sealFinal - 0.14)) / 0.14, 0, 1)),
    };
  }

  return null;
}

// —— Cartouche opacity & slide helper ——
function cardState(t, t0, t1) {
  if (t < t0 || t > t1) return { a: 0, drop: 0 };
  const fin = ss(clamp((t - t0) / 0.32, 0, 1));
  const fout = ss(clamp((t1 - t) / 0.35, 0, 1));
  return { a: Math.min(fin, fout), drop: (1 - fin) * 14 };
}

// Active text boxes collected each frame for window.TEXTS(t)
let lastTexts = [];

function drawMountBackground(x, cam) {
  if (!mountPattern) mountPattern = x.createPattern(TX.mountPat, 'repeat');
  const hw = (W / 2) / cam.z + 60, hh = (H / 2) / cam.z + 60;
  const x0 = cam.x - hw, y0 = cam.y - hh, rw = hw * 2, rh = hh * 2;
  x.fillStyle = mountPattern;
  x.fillRect(x0, y0, rw, rh);

  // Subtle decorative dark silk border stripes along top and bottom of the handscroll mount
  x.fillStyle = PAL.mountD;
  x.fillRect(x0, -18, rw, 18);
  x.fillRect(x0, H, rw, 18);

  // Handscroll lacquered cedar wooden roller rod at the far left end of the scroll!
  const rx = SHEET_X[3] - 165;
  if (rx + 60 > x0 && rx < x0 + rw) {
    x.fillStyle = PAL.roller;
    x.fillRect(rx, -60, 56, H + 120);
    x.fillStyle = PAL.rollerL;
    x.fillRect(rx + 10, -60, 14, H + 120);
    x.strokeStyle = PAL.sumi; x.lineWidth = 3;
    x.strokeRect(rx, -60, 56, H + 120);
  }

  // Soft cast shadow under visible mounted print sheets
  for (let i = 0; i < 4; i++) {
    if (SHEET_X[i] + W + 20 < x0 || SHEET_X[i] > x0 + rw) continue;
    x.fillStyle = 'rgba(42,32,18,0.16)';
    x.fillRect(SHEET_X[i] + 8, 8, W, H);
  }
}

function renderFrame(t) {
  const ct = clamp(t, 0, DUR);
  lastTexts = [];

  if (POSTER_MODE) {
    renderPoster();
    return;
  }

  const cam = getCamera(ct);
  const kite = getKite(ct);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = PAL.mount;
  ctx.fillRect(0, 0, W, H);

  // —— World space pass (scroll + visible sheets + border-escaping protagonist kite) ——
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(cam.z, cam.z);
  ctx.translate(-cam.x, -cam.y);

  drawMountBackground(ctx, cam);

  // View culling: only paint sheets intersecting current camera frustum
  const viewHalfW = (W / 2) / cam.z + 220;
  for (let i = 0; i < 4; i++) {
    const sx = SHEET_X[i];
    if (sx + W < cam.x - viewHalfW || sx > cam.x + viewHalfW) continue;
    ctx.save();
    ctx.translate(sx, 0);
    const kiteLocal = (i === 0 && kite) ? [kite.x - sx, kite.y] : null;
    PRINTS[i].paint(ctx, ct, kiteLocal);
    ctx.restore();
  }

  // Draw the Beni-Red Kite OUTSIDE sheet & ink-border clips so it visibly breaks out onto the tan scroll mount!
  if (kite) {
    drawKite(ctx, kite.x, kite.y, kite.sc, kite.rot, ct, {
      broken: kite.broken,
      tailLen: kite.tailLen,
      flutter: kite.flutter,
      snagPt: kite.snagPt || null,
      alpha: kite.alpha,
    });
  }

  // Final Chipped Red Artist Seal stamping cleanly onto bare washi at center of Sheet 4 (t >= 45.30 s)!
  if (ct >= T.sealFinal) {
    const sp = clamp((ct - T.sealFinal) / 0.24, 0, 1);
    drawKiteSeal(ctx, SHEET_X[3] + W / 2, 442, 138, sp, { seed: 99, rot: -0.015, normal: false });
  }

  ctx.restore();

  // —— Screen-space Woodblock Cartouches & Closing Inscription (guaranteed legible & tracked in window.TEXTS) ——
  // 1. Opening Title Cartouche (0.30..4.80 s = 4.5 s hold >= 4.0 s!)
  {
    const st = cardState(ct, T.titleIn, T.titleOut);
    if (st.a > 0) {
      const box = drawTitleCartouche(ctx, 1365, 86, 'THE BROKEN STRING', 'FOUR WINDS OF THE BAY', st.a, st.drop);
      if (box && st.a > 0.65) {
        lastTexts.push({ id: 'title', text: 'THE BROKEN STRING', ...box });
      }
    }
  }

  // 2. View Cartouches I–IV (tucked cleanly top-left inside frame, never overlapping kite or child)
  const views = [
    { id: 'view1', num: 'I',   title: 'CEDAR PIER, SPRING', t0: T.view1In, t1: T.view1Out, x: 86, y: 78 },
    { id: 'view2', num: 'II',  title: 'BAMBOO SQUALL',      t0: T.view2In, t1: T.view2Out, x: 86, y: 78 },
    { id: 'view3', num: 'III', title: 'LANTERN WATCH',      t0: T.view3In, t1: T.view3Out, x: 1315, y: 78 }, // top-right so watchtower left stays wide open!
    { id: 'view4', num: 'IV',  title: 'CEDAR PIER, SNOW',   t0: T.view4In, t1: T.view4Out, x: 86, y: 78 },
  ];
  for (const v of views) {
    const st = cardState(ct, v.t0, v.t1);
    if (st.a > 0) {
      const box = drawViewCartouche(ctx, v.x, v.y, v.num, v.title, st.a, st.drop);
      if (box && st.a > 0.65) {
        lastTexts.push({ id: v.id, text: `${v.num} · ${v.title}`, ...box });
      }
    }
  }

  // 3. Closing Title Inscription beneath the Chipped Red Artist Seal (45.50..50.00 s = 4.5 s hold >= 4.0 s!)
  if (ct >= T.endTitleIn) {
    const a = ss(clamp((ct - T.endTitleIn) / 0.45, 0, 1));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = PAL.sumi;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 44px Shippori, serif';
    ctx.fillText('THE BROKEN STRING', W / 2, 616);

    // Subtle hairline rule & edition subtitle
    ctx.strokeStyle = rgba(PAL.sumi, 0.55);
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(W / 2 - 165, 650); ctx.lineTo(W / 2 + 165, 650); ctx.stroke();
    ctx.font = '500 22px Shippori, serif';
    ctx.fillStyle = PAL.sumiL;
    ctx.fillText('FOUR WINDS OF THE BAY', W / 2, 682);
    ctx.restore();

    if (a > 0.65) {
      lastTexts.push({ id: 'end_title', text: 'THE BROKEN STRING', x0: W / 2 - 280, y0: 584, x1: W / 2 + 280, y1: 648 });
      lastTexts.push({ id: 'end_sub', text: 'FOUR WINDS OF THE BAY', x0: W / 2 - 210, y0: 664, x1: W / 2 + 210, y1: 700 });
    }
  }
}

// —— Iconic Poster Frame (?poster=1): Print I at full beauty + dynamic beni-red kite + title cartouche & seal ——
function renderPoster() {
  const t = 4.5;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const kite = getKite(t);
  PRINTS[0].paint(ctx, t, [kite.x, kite.y]);
  drawKite(ctx, kite.x, kite.y, 1.15, -0.28, t, { broken: false, tailLen: 1.05, flutter: 0.9, alpha: 1 });
  drawTitleCartouche(ctx, 1365, 92, 'THE BROKEN STRING', 'AN UKIYO-E SHORT FILM · FOUR WINDS OF THE BAY', 1, 0);
  drawKiteSeal(ctx, 1795, 958, 72, 1, { seed: 11, rot: -0.03 });
}

function computeTexts(t) {
  const ct = clamp(t, 0, DUR);
  const out = [];
  // Opening Title Cartouche
  {
    const st = cardState(ct, T.titleIn, T.titleOut);
    if (st.a > 0.65) {
      const y0 = 86 - st.drop;
      out.push({ id: 'title', text: 'THE BROKEN STRING', x0: 1365 - 340, y0, x1: 1365 + 340, y1: y0 + 128 });
    }
  }
  // View Cartouches I-IV
  const views = [
    { id: 'view1', num: 'I',   title: 'CEDAR PIER, SPRING', t0: T.view1In, t1: T.view1Out, x: 86,   y: 78, w: 460 },
    { id: 'view2', num: 'II',  title: 'BAMBOO SQUALL',      t0: T.view2In, t1: T.view2Out, x: 86,   y: 78, w: 410 },
    { id: 'view3', num: 'III', title: 'LANTERN WATCH',      t0: T.view3In, t1: T.view3Out, x: 1315, y: 78, w: 420 },
    { id: 'view4', num: 'IV',  title: 'CEDAR PIER, SNOW',   t0: T.view4In, t1: T.view4Out, x: 86,   y: 78, w: 440 },
  ];
  for (const v of views) {
    const st = cardState(ct, v.t0, v.t1);
    if (st.a > 0.65) {
      const y0 = v.y - st.drop;
      out.push({ id: v.id, text: `${v.num} · ${v.title}`, x0: v.x, y0, x1: v.x + v.w, y1: y0 + 64 });
    }
  }
  // Closing Inscription
  if (ct >= T.endTitleIn) {
    const a = ss(clamp((ct - T.endTitleIn) / 0.45, 0, 1));
    if (a > 0.65) {
      out.push({ id: 'end_title', text: 'THE BROKEN STRING', x0: W / 2 - 280, y0: 584, x1: W / 2 + 280, y1: 648 });
      out.push({ id: 'end_sub', text: 'FOUR WINDS OF THE BAY', x0: W / 2 - 210, y0: 664, x1: W / 2 + 210, y1: 700 });
    }
  }
  return out;
}

// —— Boot & Page Contract ——
async function init() {
  await document.fonts.ready;
  // Explicitly touch all OFL faces so Canvas2D has them raster-ready on frame 0
  await Promise.all([
    document.fonts.load('500 24px Shippori'),
    document.fonts.load('700 54px Shippori'),
    document.fonts.load('400 44px Yuji'),
  ]).catch(() => {});

  buildTextures();
  PRINTS = buildAllPrints();

  window.DUR = DUR;
  window.EV = buildEvents();
  window.render = renderFrame;
  window.TEXTS = computeTexts;
  renderFrame(0);
  window.READY = true;
}

init();

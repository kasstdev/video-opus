// The Four Woodblock Prints of The Broken String
// Built from separate cached colour separation blocks (g0 key, g1 blue, g2 green/wood, g3 warm/red)
// with fixed woodblock misregistration offsets, woodgrain, baren rubbing, and goma-zuri specks.
// Print I and Print IV share the EXACT same Cedar Pier key-block geometry (Alternate Impressions!).
import { clamp, lerp, ss } from '/core/lib.js';
import { W, H, T } from './story.js';
import {
  PAL, FR, TX, mk, inkify, bokashi, kasumi, stampLayer, drawBorder,
  drawKiteSeal, carve, wob, poly, printTex,
} from './print.js';
import {
  drawPine, drawRock, drawPier, drawSea, drawChild, drawBambooStalk,
  drawStoneLantern, drawRain, drawWatchtower, drawBoat, drawForegroundPost,
  drawPetals, drawSnow, pierDeckY,
} from './motifs.js';

// Fixed registration offsets per colour separation block (the unmistakable printed look!)
const REG = {
  g0: [0, 0],
  g1: [2.2, -1.4],
  g2: [-1.8, 1.8],
  g3: [1.6, 2.0],
};

// Shared geometry for Cedar Pier Headland (used identically in Print I Spring & Print IV Winter!)
const RIGHT_CLIFF = [
  [1495, 1042], [1545, 868], [1610, 772], [1710, 725], [1876, 685], [1876, 1042],
];
const RIGHT_CLIFF_FACETS = [
  [[1528, 922], [1596, 836], [1652, 858], [1578, 978], [1508, 995]],
  [[1635, 795], [1742, 742], [1832, 768], [1768, 868], [1668, 845]],
  [[1755, 892], [1868, 818], [1876, 945], [1792, 992]],
];
const RIGHT_CLIFF_SNOW = [
  [1585, 782], [1610, 766], [1710, 718], [1876, 678], [1876, 726], [1730, 758], [1625, 796],
];
const FAR_HEADLAND = [
  [44, 650], [140, 616], [285, 608], [415, 628], [545, 652], [44, 655],
];
const SEA_ROCK_A = [[224, 712], [254, 676], [284, 666], [316, 678], [342, 712]];
const SEA_ROCK_B = [[370, 720], [390, 695], [414, 694], [434, 704], [446, 720]];

function clipFrame(x) {
  x.beginPath();
  x.rect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0);
  x.clip();
}

// ============================================================================
// PRINT I: CEDAR PIER, SPRING (Full woodblock print + live sea, petals, child, taut/snapped string)
// ============================================================================
function buildPrintI() {
  const g0 = mk(), g1 = mk(), g2 = mk(), g3 = mk();
  const x0 = g0.getContext('2d'), x1 = g1.getContext('2d'), x2 = g2.getContext('2d'), x3 = g3.getContext('2d');
  [x0, x1, x2, x3].forEach(clipFrame);

  // g1 (Prussian Blue block): smooth hand-wiped spring sky bokashi fading cleanly to 0.0 + distant misty cape
  bokashi(x1, FR.x0, FR.y0, FR.x1, 470, PAL.prus, 0.90, 0.0, { rough: 28, seed: 12, col2: PAL.sky, ease: 0.78 });
  bokashi(x1, FR.x0, 560, FR.x1, 665, PAL.skyL, 0.0, 0.48, { rough: 20, seed: 13, col2: PAL.sky });
  x1.fillStyle = PAL.prusL; x1.beginPath(); poly(x1, FAR_HEADLAND); x1.fill();

  // g2 (Cedar Wood, Pine Green & Sea-Stack Rock block — drawn ABOVE water so rocks sit solid in the bay!)
  drawRock(x2, SEA_ROCK_A, { fill: PAL.slate, facetCol: PAL.prusD, facets: [[[278, 668], [316, 678], [336, 711], [288, 711]]], lines: false });
  drawRock(x2, SEA_ROCK_B, { fill: PAL.slate, facetCol: PAL.indigo, facets: [[[410, 695], [434, 704], [442, 719], [412, 719]]], lines: false });
  // Subtle unprinted white-paper foam skirts where the sea stacks meet water
  x2.fillStyle = PAL.white;
  x2.beginPath(); x2.ellipse(283, 713, 66, 6, 0, 0, Math.PI * 2); x2.fill();
  x2.beginPath(); x2.ellipse(408, 721, 44, 4.5, 0, 0, Math.PI * 2); x2.fill();

  drawRock(x2, RIGHT_CLIFF, { fill: PAL.grey, facetCol: PAL.greyD, facets: RIGHT_CLIFF_FACETS, lines: false });
  drawPine(x2, 1690, 742, 1.32, { seed: 17, lean: -0.38, fills: true, lines: false, bark: PAL.woodD, needle: PAL.pine });
  drawPier(x2, { fills: true, lines: false, snow: false, wood: PAL.wood, woodD: PAL.woodD });

  // g3 (Warm Spring Blush block): soft pale beni spring horizon glow & delicate suyari-gasumi mist
  bokashi(x3, FR.x0, 445, FR.x1, 650, PAL.beniP, 0.0, 0.34, { rough: 24, seed: 15, col2: PAL.beniL });
  kasumi(x3, 460, 560, 760, 42, PAL.white, 0.62, 0.55);
  kasumi(x3, 1280, 515, 620, 36, PAL.white, 0.54, 0.55);

  // g0 (Sumi Key Block): carved outlines for headland, sea rocks, gnarled pine, Cedar Pier
  x0.fillStyle = PAL.sumiL;
  carve(x0, wob(FAR_HEADLAND.slice(0, 5), 1.8, 14), 2.0, { seed: 14 });
  drawRock(x0, SEA_ROCK_A, { facets: [[[278, 668], [316, 678], [336, 711]]], lines: true, lw: 2.3, seed: 15 });
  drawRock(x0, SEA_ROCK_B, { lines: true, lw: 2.1, seed: 16 });
  drawRock(x0, RIGHT_CLIFF, { facets: RIGHT_CLIFF_FACETS, lines: true, lw: 2.8, seed: 17 });
  drawPine(x0, 1690, 742, 1.32, { seed: 17, lean: -0.38, fills: false, lines: true, lw: 2.6 });
  drawPier(x0, { fills: false, lines: true, snow: false, lw: 2.6 });

  // Texture each colour block authentically!
  inkify(g1, { grain: 0.16, baren: 0.34, speck: 0.28, gx: 40, bx: 10 });
  inkify(g2, { grain: 0.12, baren: 0.26, speck: 0.28, gx: 180, bx: 90 });
  inkify(g3, { grain: 0.09, baren: 0.28, speck: 0.24, gx: 90, bx: 140 });
  inkify(g0, { grain: 0.0,  baren: 0.0,  speck: 0.12 });

  // Pre-composite static colour blocks once (preserving exact block offsets, woodgrain, baren, and goma-zuri)
  const bg = mk(), bgx = bg.getContext('2d');
  bgx.drawImage(TX.paper, 0, 0);
  bgx.save(); clipFrame(bgx);
  stampLayer(bgx, g1, 1, REG.g1);
  stampLayer(bgx, g3, 1, REG.g3);
  bgx.restore();

  const fg = mk(), fgx = fg.getContext('2d');
  fgx.save(); clipFrame(fgx);
  stampLayer(fgx, g2, 1, REG.g2);
  stampLayer(fgx, g0, 1, REG.g0);
  fgx.restore();

  return {
    paint(x, t, kiteLocal) {
      x.drawImage(bg, 0, 0);
      x.save();
      clipFrame(x);

      // Live spring banded Prussian-blue bay water (with woodgrain & baren texture clipped!)
      x.save();
      x.beginPath(); x.rect(FR.x0, 650, FR.x1 - FR.x0, FR.y1 - 650); x.clip();
      drawSea(x, 650, FR.y1, t, {
        cols: [PAL.sky, PAL.prusL, PAL.prus, PAL.prusD],
        foamCol: PAL.white,
        inkCol: PAL.prusD,
        speed: 1.0 + clamp((t - 8.5) / 2.75, 0, 1) * 1.4,
      });
      printTex(x, 0.11, 0.34, 0, 0);
      x.restore();

      // Pier, headland, pine, and crisp carved sumi key block on top
      x.drawImage(fg, 0, 0);

      // Escalating gusts 1..3 -> child leans back & raises spool; after snap -> arms reach high!
      const g1w = ss(clamp((t - 8.85) / 0.45, 0, 1)) * 0.28;
      const g2w = ss(clamp((t - 9.65) / 0.40, 0, 1)) * 0.28;
      const g3w = ss(clamp((t - 10.40) / 0.45, 0, 1)) * 0.44;
      const gustAmt = g1w + g2w + g3w;
      const snapped = t >= T.snap;
      const postSnap = snapped ? ss(clamp((t - T.snap) / 0.35, 0, 1)) : 0;

      const childX = 1095, childY = pierDeckY(childX) + 1;
      const lean = lerp(0.06, 0.34, gustAmt) * (1 - postSnap) - postSnap * 0.18;
      const armLift = lerp(0.32, 0.62, gustAmt) * (1 - postSnap) + postSnap * 0.96;
      const lookUp = lerp(0.45, 0.72, gustAmt) + postSnap * 0.22;

      const hand = drawChild(x, childX, childY, 1.16, { lean, armLift, lookUp, mode: 'spring', t });

      // Taut kite string before 11.25 s; whipping severed cord curling back down after 11.25 s!
      if (!snapped && kiteLocal) {
        const kx = kiteLocal[0], ky = kiteLocal[1] + 12;
        const vib = gustAmt * Math.sin(t * 52) * 3.5;
        const midX = lerp(hand[0], kx, 0.5) + 26 * (1 - gustAmt * 0.85) + vib;
        const midY = lerp(hand[1], ky, 0.5) + 42 * (1 - gustAmt * 0.88) + vib * 0.5;
        x.strokeStyle = PAL.white; x.lineWidth = 3.2;
        x.beginPath(); x.moveTo(hand[0], hand[1]); x.quadraticCurveTo(midX, midY, kx, ky); x.stroke();
        x.strokeStyle = PAL.sumi; x.lineWidth = 1.6;
        x.beginPath(); x.moveTo(hand[0], hand[1] + 1); x.quadraticCurveTo(midX, midY + 1, kx, ky + 1); x.stroke();
      } else if (snapped) {
        const dt = t - T.snap;
        const k12 = Math.floor(t * 12) / 12;
        const recoil = ss(clamp(dt / 0.65, 0, 1));
        const sp = [];
        for (let i = 0; i <= 10; i++) {
          const u = i / 10;
          const sx = hand[0] - u * lerp(260, 120, recoil) + Math.sin(k12 * 18 - u * 7) * (18 * u);
          const sy = hand[1] - u * lerp(210, -55, recoil) + u * u * 110 * recoil;
          sp.push([sx, sy]);
        }
        x.strokeStyle = PAL.white; x.lineWidth = 2.8;
        x.beginPath();
        x.moveTo(sp[0][0], sp[0][1]);
        sp.forEach(([px, py]) => x.lineTo(px, py));
        x.stroke();
        x.strokeStyle = PAL.sumi; x.lineWidth = 1.4;
        x.stroke();
        // Crisp snap star flash right at 11.25..11.45 s!
        if (dt < 0.22) {
          const p = 1 - dt / 0.22;
          const sx = hand[0] - 180, sy = hand[1] - 145;
          x.save();
          x.strokeStyle = PAL.beni; x.lineWidth = 3.0 * p;
          for (let a = 0; a < 6; a++) {
            const ang = a * Math.PI / 3 + 0.3;
            x.beginPath();
            x.moveTo(sx + Math.cos(ang) * 10, sy + Math.sin(ang) * 10);
            x.lineTo(sx + Math.cos(ang) * (28 + 24 * (1 - p)), sy + Math.sin(ang) * (28 + 24 * (1 - p)));
            x.stroke();
          }
          x.restore();
        }
      }

      // Drifting spring cherry petals (8 fps)
      drawPetals(x, t, [FR.x0, FR.y0, FR.x1, FR.y1], gustAmt);

      // Corner red artist seal stamps at t = 4.20 s
      const sealP = clamp((t - T.seal1) / 0.35, 0, 1);
      if (sealP > 0) drawKiteSeal(x, 1795, 958, 66, sealP, { seed: 11, rot: -0.03 });

      x.restore();
      x.drawImage(TX.fiber, 0, 0);
      drawBorder(x);
    },
  };
}

// ============================================================================
// PRINT II: BAMBOO SQUALL (Sumi storm bokashi, bending bamboo grove, stone lantern, twin rain)
// ============================================================================
function buildPrintII() {
  const g0 = mk(), g1 = mk(), g2 = mk();
  const x0 = g0.getContext('2d'), x1 = g1.getContext('2d'), x2 = g2.getContext('2d');
  [x0, x1, x2].forEach(clipFrame);

  // g1 (Storm Sumi & Prussian Slate Sky): heavy dark top bokashi sweeping smoothly down to 0.0
  bokashi(x1, FR.x0, FR.y0, FR.x1, 620, PAL.sumi, 0.88, 0.0, { rough: 32, seed: 22, col2: PAL.slate, ease: 0.72 });
  bokashi(x1, FR.x0, 780, FR.x1, FR.y1, PAL.slateD, 0.0, 0.85, { rough: 24, seed: 23, col2: PAL.prusD });

  // Distant terraced storm slope & swirling suyari-gasumi mist bands
  const hillBack = [[44, 880], [340, 770], [720, 745], [1160, 790], [1600, 720], [1876, 755], [1876, 1042], [44, 1042]];
  x1.fillStyle = PAL.slate; x1.beginPath(); poly(x1, hillBack); x1.fill();
  kasumi(x1, 640, 620, 960, 68, PAL.white, 0.58, 0.55);
  kasumi(x1, 1460, 520, 820, 54, PAL.white, 0.52, 0.55);

  // g2 (Bamboo embankment + stone lantern + midground bamboo forest)
  const bank = [[44, 960], [520, 912], [1080, 940], [1560, 868], [1876, 890], [1876, 1042], [44, 1042]];
  x2.fillStyle = PAL.pineD; x2.beginPath(); poly(x2, bank); x2.fill();
  for (const [bx, w, lean, sd] of [[240, 10, -0.18, 1], [310, 8, -0.22, 2], [580, 11, -0.16, 3], [1180, 12, -0.20, 4], [1310, 9, -0.24, 5], [1640, 11, -0.18, 6]]) {
    drawBambooStalk(x2, bx, 960, 860, w, lean, -0.45, { fill: PAL.slate, hi: PAL.greyL, lines: false, seed: sd, leafScale: 0.72 });
  }
  drawStoneLantern(x2, 1065, 945, 1.32, { fills: true, lines: false, glow: true });

  // g0 (Sumi key lines for slope, embankment, stone lantern)
  x0.fillStyle = PAL.sumi;
  carve(x0, wob(hillBack.slice(0, 6), 2.5, 24), 2.4, { seed: 24 });
  carve(x0, wob(bank.slice(0, 5), 2.6, 25), 3.2, { seed: 25 });
  drawStoneLantern(x0, 1065, 945, 1.32, { fills: false, lines: true, glow: false });

  inkify(g1, { grain: 0.17, baren: 0.36, speck: 0.30, gx: 110, bx: 50 });
  inkify(g2, { grain: 0.13, baren: 0.28, speck: 0.28, gx: 220, bx: 140 });
  inkify(g0, { grain: 0.0,  baren: 0.0,  speck: 0.12 });

  const bg = mk(), bgx = bg.getContext('2d');
  bgx.drawImage(TX.paper, 0, 0);
  bgx.save(); clipFrame(bgx);
  stampLayer(bgx, g1, 1, REG.g1);
  stampLayer(bgx, g2, 1, REG.g2);
  stampLayer(bgx, g0, 1, REG.g0);
  bgx.restore();

  return {
    paint(x, t) {
      x.drawImage(bg, 0, 0);
      x.save();
      clipFrame(x);

      // Live flexing Hiroshige EXTREME FOREGROUND bamboo culms (stepped at 8 fps for woodblock feel!)
      const k8 = Math.floor(t * 8) / 8;
      const gale = -0.78 - 0.36 * Math.sin(k8 * 2.8) - 0.18 * Math.cos(k8 * 5.1);

      drawBambooStalk(x, 420,  1055, 1040, 17, -0.18, gale * 0.72, { fill: PAL.bamboo, hi: PAL.bambooL, lines: true, seed: 41, leafScale: 1.05 });
      drawBambooStalk(x, 1465, 1055, 1060, 20, -0.15, gale * 0.68, { fill: PAL.bamboo, hi: PAL.bambooL, lines: true, seed: 42, leafScale: 1.12 });
      drawBambooStalk(x, 168,  1065, 1120, 34, -0.10, gale * 0.48, { fill: PAL.pine, hi: PAL.bamboo, lines: true, seed: 43, leafScale: 1.35 });
      drawBambooStalk(x, 1765, 1065, 1120, 38, -0.14, gale * 0.44, { fill: PAL.pine, hi: PAL.bamboo, lines: true, seed: 44, leafScale: 1.42 });

      // Twin-angle slanted storm rain (12 fps)
      drawRain(x, t, [FR.x0, FR.y0, FR.x1, FR.y1]);

      // Small red seal tucked cleanly at lower left
      drawKiteSeal(x, 128, 958, 56, 1, { seed: 22, rot: 0.02, normal: true });

      x.restore();
      x.drawImage(TX.fiber, 0, 0);
      drawBorder(x);
    },
  };
}

// ============================================================================
// PRINT III: LANTERN WATCH (Deep Indigo + Persimmon Sunset Bokashi, Watchtower, Boats, Foreground Post)
// ============================================================================
function buildPrintIII() {
  const g0 = mk(), g1 = mk(), g2 = mk(), g3 = mk();
  const x0 = g0.getContext('2d'), x1 = g1.getContext('2d'), x2 = g2.getContext('2d'), x3 = g3.getContext('2d');
  [x0, x1, x2, x3].forEach(clipFrame);

  bokashi(x1, FR.x0, FR.y0, FR.x1, 610, PAL.prusD, 0.94, 0.0, { rough: 28, seed: 31, col2: PAL.prus, ease: 0.86 });
  const farCoast = [[44, 668], [320, 622], [690, 636], [1080, 610], [1510, 634], [1876, 615], [1876, 678], [44, 678]];
  x1.fillStyle = PAL.prusD; x1.beginPath(); poly(x1, farCoast); x1.fill();

  bokashi(x3, FR.x0, 385, FR.x1, 668, PAL.persim, 0.0, 0.78, { rough: 24, seed: 32, col2: PAL.beniL, ease: 1.1 });
  kasumi(x3, 1140, 562, 920, 36, PAL.ochreL, 0.36, 0.65);

  drawWatchtower(x2, { fills: true, lines: false, glow: true });
  drawForegroundPost(x2, { fills: true, lines: false });

  x0.fillStyle = PAL.sumi;
  carve(x0, wob(farCoast.slice(0, 6), 1.8, 33), 2.2, { seed: 33 });
  drawWatchtower(x0, { fills: false, lines: true, glow: false });
  drawForegroundPost(x0, { fills: false, lines: true });

  inkify(g1, { grain: 0.16, baren: 0.34, speck: 0.28, gx: 60, bx: 120 });
  inkify(g2, { grain: 0.12, baren: 0.24, speck: 0.26, gx: 150, bx: 60 });
  inkify(g3, { grain: 0.10, baren: 0.30, speck: 0.24, gx: 20, bx: 190 });
  inkify(g0, { grain: 0.0,  baren: 0.0,  speck: 0.12 });

  const bg = mk(), bgx = bg.getContext('2d');
  bgx.drawImage(TX.paper, 0, 0);
  bgx.save(); clipFrame(bgx);
  stampLayer(bgx, g1, 1, REG.g1);
  stampLayer(bgx, g3, 1, REG.g3);
  bgx.restore();

  const fg = mk(), fgx = fg.getContext('2d');
  fgx.save(); clipFrame(fgx);
  stampLayer(fgx, g2, 1, REG.g2);
  stampLayer(fgx, g0, 1, REG.g0);
  fgx.restore();

  return {
    paint(x, t) {
      x.drawImage(bg, 0, 0);
      x.save();
      clipFrame(x);

      // Banded dusk indigo sea with warm shimmering lantern reflections!
      x.save();
      x.beginPath(); x.rect(FR.x0, 668, FR.x1 - FR.x0, FR.y1 - 668); x.clip();
      drawSea(x, 668, FR.y1, t, {
        cols: [PAL.indigo, PAL.prus, PAL.prusD, '#0c1a33'],
        foamCol: PAL.ochreL,
        inkCol: '#091428',
        speed: 0.65,
        reflections: [
          [412, 862, 54, PAL.ochre],
          [855, 815, 34, PAL.glow],
          [1160, 885, 42, PAL.glow],
          [1430, 835, 32, PAL.glow],
        ],
      });
      printTex(x, 0.12, 0.30, 60, 20);
      x.restore();

      // Three moored wooden Edo fishing boats bobbing gently (8 fps)
      drawBoat(x, 760,  785, 0.78, t, 1);
      drawBoat(x, 1055, 855, 1.02, t, 2);
      drawBoat(x, 1345, 795, 0.72, t, 3);

      // Watchtower & extreme foreground right jetty post on top
      x.drawImage(fg, 0, 0);

      // Artist seal drawn source-over (never multiply on dark twilight ground!)
      drawKiteSeal(x, 128, 958, 56, 1, { seed: 33, rot: -0.02, normal: true });

      x.restore();
      x.drawImage(TX.fiber, 0, 0);
      drawBorder(x);
    },
  };
}

// ============================================================================
// PRINT IV: CEDAR PIER, FIRST SNOW — ALTERNATE IMPRESSION OF PRINT I!
// Uses the EXACT SAME carved key block geometry (pier, gnarled pine, headland, sea-rocks),
// with winter colour blocks swept on live by three quiet baren passes (32.7, 33.4, 34.1 s)!
// ============================================================================
function buildPrintIV() {
  const g0 = mk(), g1 = mk(), g2 = mk(), g3 = mk();
  const x0 = g0.getContext('2d'), x1 = g1.getContext('2d'), x2 = g2.getContext('2d'), x3 = g3.getContext('2d');
  [x0, x1, x2, x3].forEach(clipFrame);

  // g1 (Winter Cold Slate-Indigo Sky Bokashi): crisp twilight snowfall sky fading seamlessly to 0.0
  bokashi(x1, FR.x0, FR.y0, FR.x1, 610, PAL.slateD, 0.90, 0.0, { rough: 28, seed: 41, col2: PAL.slate, ease: 0.78 });
  // Distant snowy headland — dark indigo base + pure white-paper snow ridge
  x1.fillStyle = PAL.slateD; x1.beginPath(); poly(x1, FAR_HEADLAND); x1.fill();
  x1.fillStyle = PAL.white;
  x1.beginPath();
  x1.moveTo(44, 646); x1.lineTo(140, 614); x1.lineTo(285, 606); x1.lineTo(415, 626); x1.lineTo(525, 648);
  x1.lineTo(395, 636); x1.lineTo(265, 624); x1.lineTo(135, 628); x1.closePath();
  x1.fill();

  // g2 (Snow-blanketed Sea-Stacks, Pine, Headland & Cedar Pier — drawn ABOVE water!)
  drawRock(x2, SEA_ROCK_A, { fill: PAL.prusD, snowCap: [[246, 682], [254, 675], [284, 665], [316, 677], [322, 688]], lines: false });
  drawRock(x2, SEA_ROCK_B, { fill: PAL.slateD, snowCap: [[384, 704], [390, 694], [414, 693], [434, 703], [430, 709]], lines: false });
  x2.fillStyle = PAL.white;
  x2.beginPath(); x2.ellipse(283, 713, 66, 5.5, 0, 0, Math.PI * 2); x2.fill();
  x2.beginPath(); x2.ellipse(408, 721, 44, 4.0, 0, 0, Math.PI * 2); x2.fill();

  drawRock(x2, RIGHT_CLIFF, {
    fill: PAL.slateD, facetCol: PAL.prusD, facets: RIGHT_CLIFF_FACETS,
    snowCap: RIGHT_CLIFF_SNOW, lines: false,
  });
  drawPine(x2, 1690, 742, 1.32, {
    seed: 17, lean: -0.38, fills: true, lines: false, snow: true,
    bark: PAL.sumiL, needle: PAL.pineD,
  });
  drawPier(x2, { fills: true, lines: false, snow: true, wood: PAL.woodD, woodD: '#3d3024' });

  // g3 (Subtle pale mist band above horizon)
  kasumi(x3, 980, 610, 780, 44, PAL.white, 0.48, 0.60);

  // g0 (IDENTICAL carved sumi key block as Print I! Alternate impression signature!)
  x0.fillStyle = PAL.sumi;
  carve(x0, wob(FAR_HEADLAND.slice(0, 5), 1.8, 14), 2.0, { seed: 14 });
  drawRock(x0, SEA_ROCK_A, { facets: [[[278, 668], [316, 678], [336, 711]]], lines: true, lw: 2.3, seed: 15 });
  drawRock(x0, SEA_ROCK_B, { lines: true, lw: 2.1, seed: 16 });
  drawRock(x0, RIGHT_CLIFF, { facets: RIGHT_CLIFF_FACETS, snowCap: RIGHT_CLIFF_SNOW, lines: true, lw: 2.8, seed: 17 });
  drawPine(x0, 1690, 742, 1.32, { seed: 17, lean: -0.38, fills: false, lines: true, lw: 2.6 });
  drawPier(x0, { fills: false, lines: true, snow: true, lw: 2.6 });

  inkify(g1, { grain: 0.16, baren: 0.35, speck: 0.28, gx: 80, bx: 40 });
  inkify(g2, { grain: 0.12, baren: 0.26, speck: 0.28, gx: 170, bx: 90 });
  inkify(g3, { grain: 0.08, baren: 0.22, speck: 0.20, gx: 30, bx: 120 });
  inkify(g0, { grain: 0.0,  baren: 0.0,  speck: 0.12 });

  return {
    paint(x, t) {
      x.drawImage(TX.paper, 0, 0);

      // Live alternate-impression baren sweeps (32.70, 33.40, 34.10 s)
      const revSky = clamp((t - T.reprint1) / 0.45, 0, 1);
      const revWood = clamp((t - T.reprint2) / 0.45, 0, 1);
      const revLantern = clamp((t - T.reprint3) / 0.45, 0, 1);

      // Paper-is-the-white snow wash (41.80 -> 45.10 s): ink smoothly recedes back into pure warm washi!
      const wash = ss(clamp((t - T.washStart) / (T.washEnd - T.washStart), 0, 1));
      const worldAlpha = 1 - wash;

      if (worldAlpha > 0.002) {
        x.save();
        x.globalAlpha = worldAlpha;
        clipFrame(x);

        // Sky block sweeps on with baren
        stampLayer(x, g1, revSky, REG.g1, [8, -5]);
        stampLayer(x, g3, revSky, REG.g3, [-5, 4]);

        // Deep hushed winter sea appears with revWood
        if (revWood > 0) {
          x.save();
          x.globalAlpha = worldAlpha * ss(revWood);
          x.beginPath(); x.rect(FR.x0, 650, FR.x1 - FR.x0, FR.y1 - 650); x.clip();
          drawSea(x, 650, FR.y1, t, {
            cols: [PAL.slate, PAL.indigo, PAL.prusD, '#0e1d36'],
            foamCol: PAL.white,
            inkCol: '#0b1629',
            speed: 0.42,
            reflections: revLantern > 0.1 ? [[1055, 765, 36 * revLantern, PAL.glow]] : null,
          });
          printTex(x, 0.12, 0.34, 40, 10);
          x.restore();
        }

        // Snowy pier/pine/headland colour block sweeps on
        stampLayer(x, g2, revWood, REG.g2, [-7, 5]);
        // Exact Print I sumi key block is ALREADY printed on the winter sheet when scroll arrives!
        stampLayer(x, g0, 1, REG.g0);

        // Child stands quietly at the exact same spot on Cedar Pier, holding a warm ochre lantern!
        const childX = 1095, childY = pierDeckY(childX) + 1;
        const seeKite = ss(clamp((t - T.ma2End) / 1.4, 0, 1));
        const landed = ss(clamp((t - T.kiteLand) / 0.85, 0, 1));
        const armLift = lerp(0.18, 0.42, landed);
        const lookUp = lerp(0.32, 0.78, seeKite) * (1 - landed * 0.75);
        drawChild(x, childX, childY, 1.16, {
          lean: lerp(0.02, -0.08, landed),
          armLift,
          lookUp,
          mode: 'winter',
          lanternGlow: revLantern,
          t,
        });

        // Peaceful falling white-paper snow (thickens gently into the snow wash!)
        if (revSky > 0.2) {
          const snowDens = lerp(0.95, 2.5, ss(clamp((t - 41.2) / 2.6, 0, 1)));
          drawSnow(x, t, [FR.x0, FR.y0, FR.x1, FR.y1], snowDens);
        }

        x.restore();
      }

      // Soft drifting white-paper veil during the final snow wash so the transition back to bare washi feels tactile!
      if (wash > 0.05 && wash < 0.99) {
        x.save();
        x.globalAlpha = Math.sin(wash * Math.PI) * 0.55;
        drawSnow(x, t, [0, 0, W, H], 2.2);
        x.restore();
      }

      x.drawImage(TX.fiber, 0, 0);
      drawBorder(x, worldAlpha);
    },
  };
}

export function buildAllPrints() {
  return [buildPrintI(), buildPrintII(), buildPrintIII(), buildPrintIV()];
}

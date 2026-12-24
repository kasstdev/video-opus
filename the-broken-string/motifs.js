// Handcrafted Edo Woodblock Motifs for The Broken String
// All original compositions: beni-red kite, coastal child, Cedar Pier, gnarled pine,
// bamboo squall grove & stone lantern, dusk harbour watchtower & fishing boats, sea, rain, petals, snow.
import { clamp, lerp, mulberry, vnoise, TAU } from '/core/lib.js';
import { PAL, W, H, poly, smooth, carve, wob, line, rgba, printTex } from './print.js';

// —— 1. The Protagonist: Beni-Red Edo Diamond Kite ——
export function drawKite(x, px, py, sc, rot, t, { broken = false, tailLen = 1.0, flutter = 1.0, snagPt = null, alpha = 1.0 } = {}) {
  if (alpha <= 0) return;
  const k12 = Math.floor(t * 12) / 12; // 12 fps crisp woodblock kite flutter
  x.save();
  x.globalAlpha = alpha;

  // If snagged on watchtower eave, draw taut fluttering tether from snag point to kite's bridle/tail
  if (snagPt) {
    const bx = px + Math.sin(rot) * 62 * sc;
    const by = py + Math.cos(rot) * 62 * sc;
    const midX = (snagPt[0] + bx) * 0.5 + Math.sin(k12 * 26) * 8;
    const midY = (snagPt[1] + by) * 0.5 + 10 + Math.cos(k12 * 22) * 5;
    x.strokeStyle = PAL.white;
    x.lineWidth = Math.max(2.0, 2.4 * sc);
    x.beginPath(); x.moveTo(snagPt[0], snagPt[1]); x.quadraticCurveTo(midX, midY, bx, by); x.stroke();
    x.strokeStyle = PAL.sumi;
    x.lineWidth = Math.max(1.2, 1.4 * sc);
    x.beginPath(); x.moveTo(snagPt[0], snagPt[1] + 1); x.quadraticCurveTo(midX, midY + 1, bx, by + 1); x.stroke();
  }

  x.translate(px, py);
  x.rotate(rot);
  x.scale(sc, sc);

  // Subtle wind-flutter bow on diamond corners
  const bow = Math.sin(k12 * 19 + px * 0.01) * 2.8 * flutter;
  const top = [0, -78];
  const rgt = [62 + bow, -12];
  const bot = [0, 74];
  const lft = [-62 + bow, -12];

  // Twin swallowtail ribbons anchored flush onto lower-left & lower-right kite edges
  const drawStreamer = (ox, oy, side, len, col) => {
    const pts = [];
    const segs = 9;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const wave = Math.sin(k12 * (14 + side * 2) - u * 5.0 + side) * (u * 24) * flutter;
      pts.push([ox + side * (u * len * 0.26) + wave * 0.72, oy + u * len + Math.abs(wave) * 0.10]);
    }
    const L = [], R = [];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const w = lerp(7.5, 5.2, u);
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(segs, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
      R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
    }
    // Forked swallowtail V-notch at tip
    const tip = pts[segs], prev = pts[segs - 1];
    let tdx = tip[0] - prev[0], tdy = tip[1] - prev[1]; const td = Math.hypot(tdx, tdy) || 1; tdx /= td; tdy /= td;
    const notch = [tip[0] - tdx * 11, tip[1] - tdy * 11];
    const shape = L.concat([notch], R.reverse());
    x.fillStyle = col;
    x.beginPath(); poly(x, shape); x.fill();
    x.strokeStyle = PAL.sumi; x.lineWidth = 2.0; x.lineJoin = 'round';
    x.beginPath(); poly(x, shape); x.stroke();
  };

  // Anchor flush inside the lower kite flanks so zero floating gap ever appears
  drawStreamer(-26, 26, -1, 108 * tailLen, PAL.white);
  drawStreamer(26,  26,  1, 116 * tailLen, PAL.beni);

  // Trailing broken hemp string whipping behind bottom vertex when snapped free
  if (broken && !snagPt) {
    const sp = [];
    const segs = 12;
    const sLen = 135 * tailLen;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const wx = Math.sin(k12 * 16 - u * 6.4) * (6 + u * 26) * flutter;
      sp.push([u * 38 + wx, 74 + u * sLen]);
    }
    x.lineCap = 'round';
    x.strokeStyle = PAL.white; x.lineWidth = 3.2;
    x.beginPath(); smooth(x, sp); x.stroke();
    x.strokeStyle = PAL.sumi; x.lineWidth = 1.6;
    x.beginPath(); smooth(x, sp); x.stroke();
  }

  // Kite diamond body — slightly bowed Edo rokkaku/hishi silhouette
  const kiteOutline = () => {
    x.beginPath();
    x.moveTo(top[0], top[1]);
    x.quadraticCurveTo(36, -54, rgt[0], rgt[1]);
    x.quadraticCurveTo(34, 38, bot[0], bot[1]);
    x.quadraticCurveTo(-34, 38, lft[0], lft[1]);
    x.quadraticCurveTo(-36, -54, top[0], top[1]);
    x.closePath();
  };

  // Slight woodblock colour-block misregistration (beni ink shifted +1.8, +1.6)
  x.save();
  x.translate(1.8, 1.6);
  kiteOutline();
  x.fillStyle = PAL.beni;
  x.fill();
  x.clip();
  // Woodgrain & baren texture inside the crimson kite face!
  printTex(x, 0.14, 0.28, -px * 0.2, -py * 0.2);

  // Bold upper ochre corner accent & lower dark beni band (classic Edo kite painting)
  x.fillStyle = PAL.beniD;
  x.beginPath();
  x.moveTo(lft[0] - 10, 18); x.lineTo(rgt[0] + 10, 18);
  x.lineTo(rgt[0] + 10, 86); x.lineTo(lft[0] - 10, 86);
  x.closePath(); x.fill();

  // Unprinted warm washi paper inner diamond crest
  x.fillStyle = PAL.white;
  x.beginPath();
  x.moveTo(0, -48); x.lineTo(34, -10); x.lineTo(0, 34); x.lineTo(-34, -10); x.closePath();
  x.fill();

  // Carved beni-red sun disc & twin wind-wave arcs inside white crest
  x.fillStyle = PAL.beni;
  x.beginPath(); x.arc(0, -14, 15, 0, TAU); x.fill();
  x.strokeStyle = PAL.sumi; x.lineWidth = 2.0;
  x.beginPath(); x.arc(0, -14, 15, 0, TAU); x.stroke();
  x.strokeStyle = PAL.prus; x.lineWidth = 2.4;
  x.beginPath();
  x.moveTo(-18, 8); x.quadraticCurveTo(-8, 1, 0, 8); x.quadraticCurveTo(8, 15, 18, 8);
  x.stroke();
  x.restore();

  // Key-block sumi outline & crossed bamboo frame spars
  kiteOutline();
  x.strokeStyle = PAL.sumi;
  x.lineWidth = 3.6;
  x.lineJoin = 'round';
  x.stroke();

  // Crossed bamboo spine & bow spar (subtle sumi ink + tiny tie knot)
  x.strokeStyle = PAL.sumi;
  x.lineWidth = 2.4;
  x.beginPath();
  x.moveTo(top[0], top[1]); x.lineTo(bot[0], bot[1]);
  x.moveTo(lft[0], lft[1]); x.quadraticCurveTo(0, -24, rgt[0], rgt[1]);
  x.stroke();

  // Inner crest sumi border
  x.lineWidth = 2.2;
  x.beginPath();
  x.moveTo(0, -48); x.lineTo(34, -10); x.lineTo(0, 34); x.lineTo(-34, -10); x.closePath();
  x.stroke();

  // Bamboo spar lashings at tips & center knot
  x.fillStyle = PAL.sumi;
  for (const [kx, ky] of [top, rgt, bot, lft, [0, -18]]) {
    x.beginPath(); x.arc(kx, ky, 3.2, 0, TAU); x.fill();
  }

  x.restore();
}

// —— 2. The Coastal Child (Edo silhouette, smooth blended poses stepped at 8 fps) ——
export function drawChild(x, cx, cy, sc, {
  lean = 0,          // -0.35..+0.45 (positive = leaning back right against wind)
  armLift = 0.3,     // 0..1 (raising arms toward kite or reaching after snap)
  lookUp = 0.4,      // 0..1 head tilt up-left
  mode = 'spring',   // 'spring' | 'winter'
  lanternGlow = 1.0, // 0..1 warm ochre glow in winter
  t = 0,
} = {}) {
  const k8 = Math.floor(t * 8) / 8;
  x.save();
  x.translate(cx, cy);
  x.scale(sc, sc);

  // Feet & wooden geta sandals planted firmly on pier planks
  const foot = (fx, fy) => {
    x.fillStyle = PAL.white;
    x.beginPath(); x.ellipse(fx, fy - 4, 9, 4.5, 0, 0, TAU); x.fill();
    x.strokeStyle = PAL.sumi; x.lineWidth = 2.0; x.stroke();
    // Wooden geta sole + twin teeth
    x.fillStyle = PAL.wood;
    x.fillRect(fx - 11, fy - 2, 22, 4.5);
    x.fillRect(fx - 8, fy + 2.5, 3.5, 4);
    x.fillRect(fx + 4.5, fy + 2.5, 3.5, 4);
    x.strokeStyle = PAL.sumi; x.lineWidth = 1.8;
    x.strokeRect(fx - 11, fy - 2, 22, 4.5);
  };
  foot(-11, 0);
  foot(12, 0);

  // Torso pivots cleanly from ankles (lean right when bracing against leftward gust)
  x.save();
  x.translate(0, -8);
  x.rotate(lean);

  // Lower indigo kimono hem + fluttering hem flap in wind
  const flap = Math.sin(k8 * 14) * (mode === 'spring' ? 4.5 : 2.0);
  const coatPts = [
    [-16, -78], [16, -78],
    [25 + flap * 0.5, -18], [20 + flap, -4],
    [-22 + flap * 0.3, -3], [-24, -22],
  ];
  x.fillStyle = mode === 'winter' ? PAL.prusD : PAL.indigo;
  x.beginPath(); poly(x, coatPts); x.fill();

  // Warm cream inner winter collar / spring inner white lapel
  x.fillStyle = mode === 'winter' ? PAL.white : PAL.paper;
  x.beginPath();
  x.moveTo(-8, -79); x.lineTo(0, -61); x.lineTo(9, -79); x.closePath();
  x.fill();

  // Subtle pale hem stripe
  x.strokeStyle = mode === 'winter' ? PAL.sky : PAL.ochreL;
  x.lineWidth = 3.0;
  x.beginPath(); x.moveTo(-21, -11); x.lineTo(20 + flap * 0.8, -11); x.stroke();

  // Warm ochre obi sash with knotted bow at back (right)
  x.fillStyle = PAL.ochre;
  x.fillRect(-19, -46, 38, 12);
  x.beginPath(); x.ellipse(21, -40, 8, 6.5, 0.2, 0, TAU); x.fill();
  x.strokeStyle = PAL.sumi; x.lineWidth = 2.0;
  x.strokeRect(-19, -46, 38, 12);
  x.beginPath(); x.ellipse(21, -40, 8, 6.5, 0.2, 0, TAU); x.stroke();

  // Coat sumi outline
  x.strokeStyle = PAL.sumi; x.lineWidth = 2.6; x.lineJoin = 'round';
  x.beginPath(); poly(x, coatPts); x.stroke();

  // Head & expressive Edo profile (facing left toward kite / sky)
  x.save();
  x.translate(-2, -93);
  x.rotate(lookUp * 0.38); // tilt chin up-left toward the sky

  // Warm paper-skin face profile
  x.fillStyle = PAL.skin;
  x.beginPath();
  x.arc(0, 0, 14.5, 0, TAU);
  x.fill();
  x.strokeStyle = PAL.sumi; x.lineWidth = 2.3; x.stroke();

  // Black bobbed hair & wind-tossed back tuft + tiny beni-red tie!
  x.fillStyle = PAL.sumi;
  x.beginPath();
  x.arc(3, -3, 14.8, -Math.PI * 0.88, Math.PI * 0.35);
  x.quadraticCurveTo(16, 8, 19 + flap * 0.4, 14);
  x.quadraticCurveTo(10, 12, 4, 8);
  x.quadraticCurveTo(1, -2, -11, -7);
  x.closePath();
  x.fill();

  // Tiny vivid beni-red hair cord (ties the child visually to the red kite!)
  x.fillStyle = PAL.beni;
  x.beginPath(); x.arc(14, 1, 4.0, 0, TAU); x.fill();
  x.strokeStyle = PAL.sumi; x.lineWidth = 1.4; x.stroke();

  // Single delicate Edo ink eye looking up-left
  x.strokeStyle = PAL.sumi; x.lineWidth = 2.0; x.lineCap = 'round';
  x.beginPath(); x.moveTo(-9.5, -2.5); x.lineTo(-5.5, -3.5); x.stroke();
  x.fillStyle = PAL.sumi;
  x.beginPath(); x.arc(-7.5, -2.0, 1.5, 0, TAU); x.fill();
  x.restore();

  // Front sleeve & hand (blended continuously by armLift, no seam over torso)
  const shoulderX = -6, shoulderY = -70;
  const armAng = lerp(0.15, -1.08, armLift); // 0 = forward-left, -1.08 = raised high up-left
  const handX = shoulderX - Math.cos(armAng) * 34;
  const handY = shoulderY + Math.sin(armAng) * 34;

  x.fillStyle = mode === 'winter' ? PAL.prusD : PAL.indigo;
  x.beginPath();
  x.moveTo(shoulderX + 6, shoulderY - 6);
  x.lineTo(handX + 3, handY - 5);
  x.lineTo(handX - 2, handY + 12);
  x.quadraticCurveTo(shoulderX - 12, shoulderY + 20, shoulderX + 4, shoulderY + 14);
  x.closePath();
  x.fill();
  // Stroke outer sleeve edge only (avoid puppet seam on torso side per DIRECTOR.md §10)
  x.strokeStyle = PAL.sumi; x.lineWidth = 2.4;
  x.beginPath();
  x.moveTo(shoulderX + 2, shoulderY - 6);
  x.lineTo(handX + 3, handY - 5);
  x.lineTo(handX - 2, handY + 12);
  x.quadraticCurveTo(shoulderX - 12, shoulderY + 20, shoulderX + 2, shoulderY + 14);
  x.stroke();

  // Hand
  x.fillStyle = PAL.skin;
  x.beginPath(); x.arc(handX - 2, handY + 2, 5.2, 0, TAU); x.fill();
  x.strokeStyle = PAL.sumi; x.lineWidth = 1.8; x.stroke();

  // Held prop: wooden kite spool (spring) OR warm glowing paper lantern on bamboo pole (winter)
  let handWorldOffset = { x: handX - 2, y: handY + 2 };
  if (mode === 'spring') {
    x.save();
    x.translate(handX - 4, handY + 2);
    x.rotate(-0.4);
    x.fillStyle = PAL.woodL;
    x.fillRect(-5, -11, 10, 22);
    x.strokeStyle = PAL.sumi; x.lineWidth = 1.8;
    x.strokeRect(-5, -11, 10, 22);
    // White wound string wraps
    x.strokeStyle = PAL.white; x.lineWidth = 2.2;
    x.beginPath(); x.moveTo(-4, -5); x.lineTo(4, -5); x.moveTo(-4, 0); x.lineTo(4, 0); x.moveTo(-4, 5); x.lineTo(4, 5); x.stroke();
    x.restore();
  } else if (mode === 'winter' && lanternGlow > 0.01) {
    // Thin bamboo pole extending out-left from hand + glowing warm ochre chochin lantern!
    const tipX = handX - 38, tipY = handY - 12;
    x.strokeStyle = PAL.sumi; x.lineWidth = 2.4;
    x.beginPath(); x.moveTo(handX + 8, handY + 6); x.lineTo(tipX, tipY); x.stroke();
    const sway = Math.sin(k8 * 5.2) * 3.5;
    const lx = tipX + sway, ly = tipY + 24;
    // Soft warm woodblock ochre glow halo (printed aura)
    if (lanternGlow > 0.05) {
      x.save();
      const gr = x.createRadialGradient(lx, ly, 8, lx, ly, 125 * lanternGlow);
      gr.addColorStop(0, rgba(PAL.glow, 0.52 * lanternGlow));
      gr.addColorStop(0.45, rgba(PAL.ochre, 0.20 * lanternGlow));
      gr.addColorStop(1, rgba(PAL.ochre, 0));
      x.fillStyle = gr;
      x.beginPath(); x.arc(lx, ly, 125 * lanternGlow, 0, TAU); x.fill();
      x.restore();
    }
    // Hanging cord
    x.strokeStyle = PAL.sumi; x.lineWidth = 1.6;
    x.beginPath(); x.moveTo(tipX, tipY); x.lineTo(lx, ly - 15); x.stroke();
    // Paper lantern body
    x.fillStyle = mixCol(PAL.ochre, PAL.glow, 0.55);
    x.beginPath(); x.ellipse(lx, ly, 13, 17, 0, 0, TAU); x.fill();
    x.strokeStyle = PAL.sumi; x.lineWidth = 2.2; x.stroke();
    // Horizontal lantern ribs + caps
    x.lineWidth = 1.1;
    for (const dy of [-7, 0, 7]) {
      x.beginPath(); x.moveTo(lx - 11, ly + dy); x.quadraticCurveTo(lx, ly + dy + 2.5, lx + 11, ly + dy); x.stroke();
    }
    x.fillStyle = PAL.sumi;
    x.fillRect(lx - 7, ly - 19, 14, 4);
    x.fillRect(lx - 6, ly + 15, 12, 4);
  }

  x.restore();
  x.restore();

  // Compute exact world-space hand position for kite string anchor
  const cR = Math.cos(lean), sR = Math.sin(lean);
  const hx = cx + (handWorldOffset.x * cR - (handWorldOffset.y - 8) * sR) * sc;
  const hy = cy + (handWorldOffset.x * sR + (handWorldOffset.y - 8) * cR) * sc;
  return [hx, hy];
}

function mixCol(a, b, t) {
  const h = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const A = h(a), B = h(b);
  return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`;
}

// —— 3. Coastal Gnarled Pine (authentic flat-topped Edo needle pads, optional white-paper snow) ——
function drawPinePad(x, cx, cy, r, { fillCol, snow, lines, lw }, R) {
  const n = Math.max(3, Math.round(r / 16)), top = [], wdt = r * 1.38, ht = r * 0.44;
  for (let i = 0; i <= n; i++) {
    const u = i / n, X = cx - wdt + u * 2 * wdt;
    top.push([X, cy - ht * Math.pow(Math.sin(u * Math.PI), 0.7) * (0.82 + R() * 0.28)]);
  }
  const bot = [[cx + wdt, cy + ht * 0.14], [cx + wdt * 0.3, cy + ht * 0.24], [cx - wdt * 0.4, cy + ht * 0.20], [cx - wdt, cy + ht * 0.12]];

  if (fillCol) {
    x.fillStyle = fillCol;
    x.beginPath();
    x.moveTo(top[0][0], top[0][1]);
    for (let i = 1; i <= n; i++) {
      const p0 = top[i - 1], p1 = top[i];
      x.quadraticCurveTo((p0[0] + p1[0]) / 2, Math.min(p0[1], p1[1]) - r * 0.16, p1[0], p1[1]);
    }
    bot.forEach(q => x.lineTo(q[0], q[1]));
    x.closePath();
    x.fill();
  }

  // Winter snow cap: pure unprinted warm white paper resting atop the flat pad
  if (snow) {
    x.fillStyle = PAL.white;
    x.beginPath();
    x.moveTo(top[0][0] + 4, top[0][1] + 2);
    for (let i = 1; i <= n; i++) {
      const p0 = top[i - 1], p1 = top[i];
      x.quadraticCurveTo((p0[0] + p1[0]) / 2, Math.min(p0[1], p1[1]) - r * 0.22, p1[0], p1[1]);
    }
    x.quadraticCurveTo(cx + wdt * 0.35, cy - ht * 0.08, cx, cy - ht * 0.14);
    x.quadraticCurveTo(cx - wdt * 0.45, cy - ht * 0.04, top[0][0] + 4, top[0][1] + 2);
    x.closePath();
    x.fill();
  }

  if (lines) {
    x.strokeStyle = PAL.sumi;
    x.lineCap = 'round';
    for (let i = 1; i <= n; i++) {
      const p0 = top[i - 1], p1 = top[i];
      const mx = (p0[0] + p1[0]) / 2, my = Math.min(p0[1], p1[1]) - r * 0.16;
      const base = [mx, my + r * 0.34];
      x.lineWidth = lw * 0.5;
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        const ex = lerp(p0[0], p1[0], u), ey = lerp(p0[1], p1[1], u) - Math.sin(u * Math.PI) * r * 0.16;
        x.beginPath(); x.moveTo(base[0], base[1]); x.lineTo(lerp(base[0], ex, 0.92), lerp(base[1], ey, 0.92)); x.stroke();
      }
    }
    x.lineWidth = lw * 0.92;
    x.beginPath(); x.moveTo(bot[3][0], bot[3][1]);
    bot.slice().reverse().forEach(q => x.lineTo(q[0], q[1]));
    x.stroke();
  }
}

export function drawPine(x, bx, by, sc, { seed = 17, lean = -0.36, lw = 2.6, fills = true, lines = true, snow = false, bark = PAL.woodD, needle = PAL.pine } = {}) {
  const R = mulberry(seed);
  const trunk = [];
  for (let i = 0; i <= 8; i++) {
    const s = i / 8;
    trunk.push([bx + Math.sin(s * 3.0 + seed) * 28 * sc + lean * s * 220 * sc, by - s * 310 * sc]);
  }
  const th = i => (18 - i * 1.65) * sc;
  const tl = trunk.map(([a, b], i) => [a - th(i), b]);
  const tr = trunk.map(([a, b], i) => [a + th(i), b]);

  if (fills) {
    x.fillStyle = bark;
    x.beginPath(); poly(x, tl.concat(tr.slice().reverse())); x.fill();
  }

  const pads = [];
  trunk.forEach(([a, b], i) => {
    if (i < 2) return;
    const side = (i + seed) % 2 ? 1 : -1;
    const len = (72 + R() * 88) * sc;
    const ex = a + side * len, ey = b - (8 + R() * 24) * sc;
    if (fills) {
      x.strokeStyle = bark; x.lineWidth = 8.5 * sc; x.lineCap = 'round';
      x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + side * len * 0.5, b + 10 * sc, ex, ey); x.stroke();
    }
    if (lines) {
      x.strokeStyle = PAL.sumi; x.lineWidth = lw * 0.72;
      x.beginPath(); x.moveTo(a, b - 4 * sc); x.quadraticCurveTo(a + side * len * 0.5, b + 6 * sc, ex, ey - 4 * sc); x.stroke();
    }
    pads.push([ex, ey, (40 + R() * 20) * sc]);
  });
  pads.push([trunk[8][0], trunk[8][1] - 8 * sc, 56 * sc]);
  pads.push([trunk[6][0] - 115 * sc, trunk[6][1] + 22 * sc, 48 * sc]);

  pads.sort((p, q) => p[1] - q[1]).forEach(([cx, cy, r]) => {
    drawPinePad(x, cx, cy, r, { fillCol: fills ? needle : null, snow: fills && snow, lines, lw }, R);
  });

  if (lines) {
    x.fillStyle = PAL.sumi;
    carve(x, tl, lw * 1.25, { taper: [0, 0.25], seed: seed + 1 });
    carve(x, tr, lw * 1.25, { taper: [0, 0.25], seed: seed + 2 });
    x.strokeStyle = PAL.sumi; x.lineWidth = lw * 0.48;
    for (let i = 0; i < 8; i++) {
      for (let k = 0; k < 3; k++) {
        const a = trunk[i], b = trunk[i + 1], u = (k + 0.5) / 3;
        const px = lerp(a[0], b[0], u) + (R() - 0.5) * th(i);
        const py = lerp(a[1], b[1], u);
        x.beginPath(); x.arc(px, py, 4.5 * sc, Math.PI * 0.12, Math.PI * 0.88); x.stroke();
      }
    }
  }
}

// —— 4. Faceted Coastal Rocks (with cun ink strokes & optional snow drift) ——
export function drawRock(x, pts, { fill, facetCol, facets = [], snowCap = null, lines = true, lw = 2.6, seed = 1 } = {}) {
  if (fill) {
    x.fillStyle = fill;
    x.beginPath(); poly(x, pts); x.fill();
  }
  if (facetCol && facets.length) {
    x.save(); x.beginPath(); poly(x, pts); x.clip();
    x.fillStyle = facetCol;
    facets.forEach(f => { x.beginPath(); poly(x, f); x.fill(); });
    x.restore();
  }
  if (snowCap) {
    x.fillStyle = PAL.white;
    x.beginPath(); poly(x, snowCap); x.fill();
  }
  if (lines) {
    x.fillStyle = PAL.sumi;
    carve(x, wob(pts, 2.2, seed), lw * 1.2, { closed: true, jit: 0.34, seed });
    facets.forEach((f, i) => carve(x, f.slice(0, 3), lw * 0.78, { taper: [0.2, 0.55], seed: seed + i + 5 }));
    if (snowCap) {
      line(x, snowCap.slice(0, Math.ceil(snowCap.length * 0.65)), lw * 0.72, PAL.sumi);
    }
  }
}

// —— 5. Cedar Pier (shared exact geometry between Print I Spring and Print IV Winter Alternate Impression!) ——
export function pierDeckY(px) {
  // Subtle traditional curved arch from right headland (x=1660) out to pier tip (x=940)
  const u = clamp((px - 940) / (1660 - 940), 0, 1);
  return 736 - Math.sin(u * Math.PI) * 34 + u * 18;
}

export function drawPier(x, { fills = true, lines = true, snow = false, wood = PAL.wood, woodD = PAL.woodD, lw = 2.6 } = {}) {
  const xStart = 940, xEnd = 1665;
  const pilings = [975, 1110, 1255, 1405, 1555];

  // Pilings & cross-braces extending into bay water
  for (let i = 0; i < pilings.length; i++) {
    const px = pilings[i], dy = pierDeckY(px);
    const botY = 935 + (i % 2) * 26;
    if (fills) {
      x.fillStyle = woodD;
      x.fillRect(px - 10, dy + 8, 20, botY - dy);
      // Diagonal timber bracing between pilings
      if (i < pilings.length - 1) {
        const nx = pilings[i + 1], ndy = pierDeckY(nx);
        x.strokeStyle = woodD; x.lineWidth = 10;
        x.beginPath();
        x.moveTo(px + 6, dy + 24); x.lineTo(nx - 6, ndy + 115);
        x.moveTo(px + 6, dy + 115); x.lineTo(nx - 6, ndy + 24);
        x.stroke();
      }
    }
    if (lines) {
      x.strokeStyle = PAL.sumi; x.lineWidth = lw;
      x.strokeRect(px - 10, dy + 8, 20, botY - dy);
      if (i < pilings.length - 1) {
        const nx = pilings[i + 1], ndy = pierDeckY(nx);
        x.lineWidth = lw * 0.85;
        x.beginPath();
        x.moveTo(px + 6, dy + 20); x.lineTo(nx - 6, ndy + 111);
        x.moveTo(px + 6, dy + 28); x.lineTo(nx - 6, ndy + 119);
        x.moveTo(px + 6, dy + 111); x.lineTo(nx - 6, ndy + 20);
        x.moveTo(px + 6, dy + 119); x.lineTo(nx - 6, ndy + 28);
        x.stroke();
      }
    }
  }

  // Arched cedar deck beam
  const deckTop = [], deckBot = [];
  for (let i = 0; i <= 24; i++) {
    const px = lerp(xStart, xEnd, i / 24), dy = pierDeckY(px);
    deckTop.push([px, dy]);
    deckBot.push([px, dy + 24]);
  }
  const deckPoly = deckTop.concat(deckBot.slice().reverse());
  if (fills) {
    x.fillStyle = wood;
    x.beginPath(); poly(x, deckPoly); x.fill();
    if (snow) {
      // Unprinted white-paper snow blanket atop the pier deck
      const sTop = deckTop.map(([px, dy], i) => [px, dy - 7 - Math.sin(i * 1.1) * 2.5]);
      const sBot = deckTop.map(([px, dy]) => [px, dy + 6]);
      x.fillStyle = PAL.white;
      x.beginPath(); poly(x, sTop.concat(sBot.reverse())); x.fill();
    }
  }
  if (lines) {
    x.fillStyle = PAL.sumi;
    carve(x, deckTop, lw * 1.15, { taper: [0.05, 0.05], seed: 31 });
    carve(x, deckBot, lw * 1.15, { taper: [0.05, 0.05], seed: 32 });
    x.strokeStyle = PAL.sumi; x.lineWidth = lw;
    x.beginPath(); x.moveTo(xStart, pierDeckY(xStart)); x.lineTo(xStart, pierDeckY(xStart) + 24); x.stroke();
    // Plank joint tick marks
    x.lineWidth = lw * 0.55;
    for (let px = xStart + 28; px < xEnd - 10; px += 32) {
      const dy = pierDeckY(px);
      x.beginPath(); x.moveTo(px, dy + 3); x.lineTo(px - 2, dy + 22); x.stroke();
    }
  }

  // Far-side railing posts + curved handrail with bronze/ochre giboshi finials
  const railPts = deckTop.map(([px, dy]) => [px, dy - 42]);
  if (fills) {
    x.strokeStyle = wood; x.lineWidth = 8.5; x.lineCap = 'round';
    x.beginPath(); smooth(x, railPts); x.stroke();
    for (const px of [955, 1110, 1255, 1405, 1555]) {
      const dy = pierDeckY(px);
      x.fillStyle = woodD; x.fillRect(px - 5, dy - 48, 10, 50);
      // Giboshi finial cap
      x.fillStyle = snow ? PAL.white : PAL.ochre;
      x.beginPath(); x.arc(px, dy - 52, 7.5, 0, TAU); x.fill();
    }
    if (snow) {
      x.strokeStyle = PAL.white; x.lineWidth = 6.5; x.lineCap = 'round';
      x.beginPath(); smooth(x, railPts.map(([px, dy]) => [px, dy - 4])); x.stroke();
    }
  }
  if (lines) {
    x.fillStyle = PAL.sumi;
    carve(x, railPts.map(([px, dy]) => [px, dy - 4]), lw * 0.9, { taper: [0.04, 0.04], seed: 35 });
    carve(x, railPts.map(([px, dy]) => [px, dy + 4]), lw * 0.85, { taper: [0.04, 0.04], seed: 36 });
    x.strokeStyle = PAL.sumi; x.lineWidth = lw * 0.85;
    for (const px of [955, 1110, 1255, 1405, 1555]) {
      const dy = pierDeckY(px);
      x.strokeRect(px - 5, dy - 48, 10, 50);
      x.beginPath(); x.arc(px, dy - 52, 7.5, 0, TAU); x.stroke();
    }
  }
}

// —— 6. Layered Edo Banded Sea Water (12 fps rhythmic shimmer & carved wave ripples) ——
export function drawSea(x, yTop, yBot, t, {
  cols = [PAL.sky, PAL.prusL, PAL.prus, PAL.prusD],
  foamCol = PAL.white,
  inkCol = PAL.prusD,
  speed = 1.0,
  reflections = null, // optional array of [rx, ry, rw, col] for dusk lantern reflections
} = {}) {
  const k12 = Math.floor(t * 12) / 12;
  const rows = 9;
  const bandH = (yBot - yTop) / rows;
  x.save();
  for (let r = 0; r < rows; r++) {
    const u = r / (rows - 1);
    const y0 = yTop + r * bandH;
    const colIdx = Math.min(cols.length - 1, Math.floor(u * cols.length));
    const amp = 4 + u * 9;
    const freq = 0.011 - u * 0.004;
    const phase = k12 * speed * (1.4 + r * 0.25) + r * 1.9;

    const pts = [];
    for (let px = 40; px <= W - 40; px += 28) {
      const wy = y0 + Math.sin(px * freq + phase) * amp + Math.cos(px * freq * 1.9 - phase * 0.7) * amp * 0.35;
      pts.push([px, wy]);
    }
    x.fillStyle = cols[colIdx];
    x.beginPath();
    x.moveTo(40, yBot + 10);
    pts.forEach(([px, wy]) => x.lineTo(px, wy));
    x.lineTo(W - 40, yBot + 10);
    x.closePath();
    x.fill();

    // Organic Edo carved wave-crest ripples (varied scalloped arcs, never uniform dashes!)
    const R = mulberry(410 + r * 37);
    x.lineCap = 'round';
    x.strokeStyle = rgba(foamCol, 0.30 + u * 0.24);
    x.lineWidth = 1.4 + u * 1.1;
    x.beginPath();
    for (let i = 0; i < pts.length - 4; ) {
      const span = 2 + Math.floor(R() * 3);
      if (R() < 0.42) {
        const yOff = 2.5 + R() * 4.0;
        x.moveTo(pts[i][0], pts[i][1] + yOff);
        for (let k = 1; k <= span && i + k < pts.length; k++) {
          x.lineTo(pts[i + k][0], pts[i + k][1] + yOff + Math.sin((k / span) * Math.PI) * 2.5);
        }
      }
      i += span + 1 + Math.floor(R() * 3);
    }
    x.stroke();

    // Secondary soft inner water swell line (classic woodblock horizontal ripple)
    x.strokeStyle = rgba(inkCol, 0.34 + u * 0.22);
    x.lineWidth = 1.2 + u * 0.7;
    x.beginPath();
    for (let i = 1; i < pts.length - 5; i += 4) {
      const midY = bandH * 0.48;
      x.moveTo(pts[i][0], pts[i][1] + midY);
      x.quadraticCurveTo(pts[i + 1][0], pts[i + 1][1] + midY - 4, pts[i + 2][0], pts[i + 2][1] + midY);
    }
    x.stroke();

    // Primary band contour ink line
    x.strokeStyle = rgba(inkCol, 0.56 + u * 0.24);
    x.lineWidth = 1.5 + u * 0.9;
    x.beginPath(); smooth(x, pts); x.stroke();
  }

  // Optional warm ochre dusk lantern water reflections (horizontal broken shimmer strokes)
  if (reflections) {
    for (const [rx, ry, rw, col] of reflections) {
      x.strokeStyle = col;
      x.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const y = ry + i * 16 + Math.sin(k12 * 5 + i) * 2;
        const w = rw * (1 - i * 0.09) * (0.75 + 0.25 * Math.sin(k12 * 7 + i * 2.1));
        const ox = Math.sin(k12 * 6 + i * 1.7) * 9;
        x.lineWidth = Math.max(2, 5.5 - i * 0.45);
        x.globalAlpha = 0.78 - i * 0.08;
        x.beginPath(); x.moveTo(rx + ox - w, y); x.lineTo(rx + ox + w, y); x.stroke();
      }
      x.globalAlpha = 1;
    }
  }
  x.restore();
}

// —— 7. Bamboo Squall: Extreme Foreground Stalks + Stone Lantern + Twin Rain ——
export function drawBambooStalk(x, bx, by, h, w, lean, bend, { fill = PAL.bamboo, hi = PAL.bambooL, lines = true, seed = 1, leafScale = 1 } = {}) {
  const segs = 7;
  const pts = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const px = bx + lean * u * h + bend * u * u * 160;
    const py = by - u * h;
    pts.push([px, py]);
  }
  // Draw tapered jointed culm segments
  for (let i = 0; i < segs; i++) {
    const a = pts[i], b = pts[i + 1];
    const u0 = i / segs, u1 = (i + 1) / segs;
    const w0 = w * lerp(1.0, 0.62, u0), w1 = w * lerp(1.0, 0.62, u1);
    let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const nx = -dy, ny = dx;
    const segPoly = [
      [a[0] - nx * w0, a[1] - ny * w0],
      [a[0] + nx * w0, a[1] + ny * w0],
      [b[0] + nx * w1, b[1] + ny * w1],
      [b[0] - nx * w1, b[1] - ny * w1],
    ];
    if (fill) {
      x.fillStyle = fill;
      x.beginPath(); poly(x, segPoly); x.fill();
      // Narrow highlight stripe on right flank
      x.fillStyle = hi;
      x.beginPath();
      x.moveTo(a[0] + nx * w0 * 0.22, a[1] + ny * w0 * 0.22);
      x.lineTo(a[0] + nx * w0 * 0.72, a[1] + ny * w0 * 0.72);
      x.lineTo(b[0] + nx * w1 * 0.72, b[1] + ny * w1 * 0.72);
      x.lineTo(b[0] + nx * w1 * 0.22, b[1] + ny * w1 * 0.22);
      x.closePath(); x.fill();
    }
    if (lines) {
      x.strokeStyle = PAL.sumi; x.lineWidth = Math.max(2.0, w * 0.14);
      x.beginPath(); poly(x, segPoly); x.stroke();
      // Iconic horizontal bamboo node ring
      x.lineWidth = Math.max(2.6, w * 0.20);
      x.beginPath();
      x.moveTo(b[0] - nx * w1 * 1.15, b[1] - ny * w1 * 1.15);
      x.lineTo(b[0] + nx * w1 * 1.15, b[1] + ny * w1 * 1.15);
      x.stroke();
    }

    // Whipping tapered bamboo leaf clusters off upper nodes
    if (i >= 2 && leafScale > 0) {
      const R = mulberry(seed * 31 + i * 7);
      const count = 4 + (i % 2);
      for (let k = 0; k < count; k++) {
        const ang = Math.PI + 0.15 + (R() - 0.5) * 0.95 + bend * 0.4; // blowing hard leftward!
        const L = (52 + R() * 58) * leafScale;
        const lw = (6 + R() * 5) * leafScale;
        const ex = b[0] + Math.cos(ang) * L, ey = b[1] + Math.sin(ang) * L;
        const mx = (b[0] + ex) * 0.5, my = (b[1] + ey) * 0.5;
        const lx = -Math.sin(ang) * lw, ly = Math.cos(ang) * lw;
        if (fill) {
          x.fillStyle = k % 2 ? fill : PAL.pineD;
          x.beginPath();
          x.moveTo(b[0], b[1]);
          x.quadraticCurveTo(mx + lx, my + ly, ex, ey);
          x.quadraticCurveTo(mx - lx, my - ly, b[0], b[1]);
          x.fill();
        }
        if (lines) {
          x.strokeStyle = PAL.sumi; x.lineWidth = 1.8;
          x.beginPath();
          x.moveTo(b[0], b[1]);
          x.quadraticCurveTo(mx + lx, my + ly, ex, ey);
          x.quadraticCurveTo(mx - lx, my - ly, b[0], b[1]);
          x.stroke();
        }
      }
    }
  }
}

export function drawStoneLantern(x, cx, by, sc, { fills = true, lines = true, glow = true } = {}) {
  x.save();
  x.translate(cx, by);
  x.scale(sc, sc);
  const shapes = [
    // Base pedestal
    [[-34, 0], [34, 0], [26, -24], [-26, -24]],
    // Column
    [[-13, -24], [13, -24], [11, -94], [-11, -94]],
    // Mid lotus platform
    [[-30, -94], [30, -94], [22, -110], [-22, -110]],
    // Firebox frame
    [[-20, -110], [20, -110], [20, -148], [-20, -148]],
    // Swept pagoda cap roof
    [[-46, -144], [46, -144], [28, -162], [0, -178], [-28, -162]],
  ];
  if (fills) {
    shapes.forEach((p, idx) => {
      x.fillStyle = idx === 4 ? PAL.greyD : PAL.grey;
      x.beginPath(); poly(x, p); x.fill();
    });
    // Warm flickering stone-lantern window
    x.fillStyle = glow ? PAL.glow : PAL.ochre;
    x.fillRect(-12, -142, 24, 26);
    if (glow) {
      const gr = x.createRadialGradient(0, -129, 6, 0, -129, 75);
      gr.addColorStop(0, rgba(PAL.glow, 0.42));
      gr.addColorStop(1, rgba(PAL.ochre, 0));
      x.fillStyle = gr;
      x.beginPath(); x.arc(0, -129, 75, 0, TAU); x.fill();
    }
    // Finial jewel
    x.fillStyle = PAL.greyD;
    x.beginPath(); x.arc(0, -184, 7, 0, TAU); x.fill();
  }
  if (lines) {
    x.strokeStyle = PAL.sumi; x.lineWidth = 2.6; x.lineJoin = 'round';
    shapes.forEach(p => { x.beginPath(); poly(x, p); x.stroke(); });
    x.strokeRect(-12, -142, 24, 26);
    x.beginPath(); x.arc(0, -184, 7, 0, TAU); x.stroke();
  }
  x.restore();
}

export function drawRain(x, t, rect) {
  const k = Math.floor(t * 12); // crisp 12 fps Hiroshige twin-angle rain
  const R = mulberry(2400 + k);
  const [x0, y0, x1, y1] = rect;
  const sets = [
    [-1.26, 280, 2.2, PAL.sumi, 0.56],
    [-1.14, 170, 1.5, PAL.greyD, 0.44],
    [-1.20,  65, 1.8, PAL.white, 0.34], // unprinted paper rain glint!
  ];
  x.save();
  x.lineCap = 'butt';
  for (const [ang, n, lw, col, a] of sets) {
    x.strokeStyle = rgba(col, a);
    x.lineWidth = lw;
    x.beginPath();
    const dx = Math.cos(ang), dy = Math.sin(ang);
    for (let i = 0; i < n; i++) {
      const L = 85 + R() * 210;
      const px = x0 - 100 + R() * (x1 - x0 + 360);
      const py = y0 + R() * (y1 - y0 + L);
      x.moveTo(px, py);
      x.lineTo(px - dx * L, py - dy * L);
    }
    x.stroke();
  }
  x.restore();
}

// —— 8. Print III: Harbour Watchtower (Yagura) + Fishing Boats + Foreground Jetty Post ——
// Exact upturned right roof eave snag coordinate exported so kite trajectory locks 100%!
export const WATCHTOWER_SNAG = [542, 366];

export function drawWatchtower(x, { fills = true, lines = true, glow = true } = {}) {
  const cx = 412, baseY = 820;
  // Stone breakwater mole beneath watchtower
  const mole = [[44, 835], [44, 765], [220, 755], [485, 768], [585, 818], [625, 852], [44, 860]];
  if (fills) {
    x.fillStyle = PAL.slateD;
    x.beginPath(); poly(x, mole); x.fill();
  }
  if (lines) {
    x.fillStyle = PAL.sumi;
    carve(x, wob(mole.slice(1, 6), 2.5, 81), 3.0, { seed: 81 });
  }

  // Tall timber stilts & X-braces
  const posts = [
    [cx - 86, baseY - 26, cx - 64, 480],
    [cx + 86, baseY - 26, cx + 64, 480],
    [cx - 34, baseY - 22, cx - 24, 480],
    [cx + 34, baseY - 22, cx + 24, 480],
  ];
  if (fills) {
    x.strokeStyle = PAL.woodD; x.lineWidth = 14; x.lineCap = 'square';
    posts.forEach(([x0, y0, x1, y1]) => { x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); });
    // Horizontal girts & cross braces
    x.lineWidth = 9;
    for (const gy of [690, 585]) {
      const half = lerp(80, 66, (baseY - gy) / 340);
      x.beginPath(); x.moveTo(cx - half, gy); x.lineTo(cx + half, gy); x.stroke();
    }
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(cx - 78, 690); x.lineTo(cx + 71, 585);
    x.moveTo(cx + 78, 690); x.lineTo(cx - 71, 585);
    x.moveTo(cx - 70, 585); x.lineTo(cx + 64, 482);
    x.moveTo(cx + 70, 585); x.lineTo(cx - 64, 482);
    x.stroke();
  }
  if (lines) {
    x.strokeStyle = PAL.sumi; x.lineWidth = 2.6;
    posts.forEach(([x0, y0, x1, y1]) => {
      x.beginPath(); x.moveTo(x0 - 7, y0); x.lineTo(x1 - 6, y1); x.moveTo(x0 + 7, y0); x.lineTo(x1 + 6, y1); x.stroke();
    });
    x.lineWidth = 2.0;
    x.beginPath();
    x.moveTo(cx - 78, 690); x.lineTo(cx + 71, 585);
    x.moveTo(cx + 78, 690); x.lineTo(cx - 71, 585);
    x.moveTo(cx - 70, 585); x.lineTo(cx + 64, 482);
    x.moveTo(cx + 70, 585); x.lineTo(cx - 64, 482);
    x.stroke();
  }

  // Lookout balcony platform + railing
  if (fills) {
    x.fillStyle = PAL.wood;
    x.fillRect(cx - 94, 466, 188, 18);
    // Warm glowing shoji beacon chamber!
    if (glow) {
      const gr = x.createRadialGradient(cx, 418, 18, cx, 418, 220);
      gr.addColorStop(0, rgba(PAL.glow, 0.50));
      gr.addColorStop(0.5, rgba(PAL.ochre, 0.18));
      gr.addColorStop(1, rgba(PAL.ochre, 0));
      x.fillStyle = gr;
      x.beginPath(); x.arc(cx, 418, 220, 0, TAU); x.fill();
    }
    x.fillStyle = PAL.glow;
    x.fillRect(cx - 58, 376, 116, 90);
    x.fillStyle = PAL.woodD;
    x.fillRect(cx - 66, 376, 12, 90);
    x.fillRect(cx + 54, 376, 12, 90);
  }
  if (lines) {
    x.strokeStyle = PAL.sumi; x.lineWidth = 2.6;
    x.strokeRect(cx - 94, 466, 188, 18);
    // Balcony balusters
    x.strokeRect(cx - 92, 434, 184, 32);
    for (let px = cx - 72; px <= cx + 72; px += 24) {
      x.beginPath(); x.moveTo(px, 434); x.lineTo(px, 466); x.stroke();
    }
    // Shoji lattice inside glowing beacon window
    x.lineWidth = 2.0;
    x.strokeRect(cx - 54, 376, 108, 58);
    for (let px = cx - 27; px <= cx + 27; px += 27) {
      x.beginPath(); x.moveTo(px, 376); x.lineTo(px, 434); x.stroke();
    }
    x.beginPath(); x.moveTo(cx - 54, 405); x.lineTo(cx + 54, 405); x.stroke();
  }

  // Sweeping upturned Edo tiled roof (right eave tip lands cleanly at WATCHTOWER_SNAG [542, 366]!)
  const roof = [
    [cx - 134, 366], [cx - 88, 344], [cx - 46, 304],
    [cx - 40, 292], [cx + 40, 292],
    [cx + 46, 304], [cx + 88, 344], [WATCHTOWER_SNAG[0], WATCHTOWER_SNAG[1]],
    [cx + 108, 384], [cx - 108, 384],
  ];
  if (fills) {
    x.fillStyle = PAL.prusD;
    x.beginPath(); poly(x, roof); x.fill();
    // Ridge ornament beam sitting cleanly atop flat roof crest
    x.fillStyle = PAL.ochre;
    x.fillRect(cx - 44, 280, 88, 13);
  }
  if (lines) {
    x.strokeStyle = PAL.sumi; x.lineWidth = 2.6; x.lineJoin = 'round';
    x.beginPath(); poly(x, roof); x.stroke();
    // Roof tile ribs
    x.lineWidth = 1.6;
    for (let i = -4; i <= 4; i++) {
      x.beginPath();
      x.moveTo(cx + i * 9.5, 294);
      x.quadraticCurveTo(cx + i * 19, 340, cx + i * 26, 382);
      x.stroke();
    }
    x.lineWidth = 2.6;
    x.strokeRect(cx - 44, 280, 88, 13);
  }
}

export function drawBoat(x, cx, cy, sc, t, seed = 1) {
  const k8 = Math.floor(t * 8) / 8;
  const bob = Math.sin(k8 * 2.4 + seed * 2.1) * 4.5 * sc;
  const tilt = Math.cos(k8 * 2.1 + seed) * 0.035;
  x.save();
  x.translate(cx, cy + bob);
  x.rotate(tilt);
  x.scale(sc, sc);

  // Curved Edo wasen fishing hull
  const hull = [[-95, -18], [-55, 8], [58, 8], [102, -24], [74, -6], [-62, -6]];
  x.fillStyle = PAL.woodD;
  x.beginPath(); poly(x, hull); x.fill();
  x.strokeStyle = PAL.sumi; x.lineWidth = 2.6; x.stroke();

  // Bowed reed canopy (toma)
  x.fillStyle = PAL.wood;
  x.beginPath();
  x.moveTo(-36, -6); x.quadraticCurveTo(-4, -38, 32, -6); x.closePath();
  x.fill(); x.stroke();

  // Warm glowing bow lantern hanging from short prow pole
  x.strokeStyle = PAL.sumi; x.lineWidth = 2.2;
  x.beginPath(); x.moveTo(86, -16); x.lineTo(96, -42); x.lineTo(106, -42); x.stroke();
  const gr = x.createRadialGradient(106, -28, 4, 106, -28, 62);
  gr.addColorStop(0, rgba(PAL.glow, 0.55));
  gr.addColorStop(1, rgba(PAL.ochre, 0));
  x.fillStyle = gr;
  x.beginPath(); x.arc(106, -28, 62, 0, TAU); x.fill();

  x.fillStyle = PAL.glow;
  x.beginPath(); x.ellipse(106, -28, 8.5, 11.5, 0, 0, TAU); x.fill();
  x.strokeStyle = PAL.sumi; x.lineWidth = 2.0; x.stroke();
  x.restore();
}

export function drawForegroundPost(x, { fills = true, lines = true } = {}) {
  // Bold Hiroshige foreground mooring post & coiled rope framing right edge of Print III
  const post = [[1695, 1044], [1682, 275], [1768, 275], [1788, 1044]];
  if (fills) {
    x.fillStyle = PAL.woodD;
    x.beginPath(); poly(x, post); x.fill();
    // Weathered grain highlight band
    x.fillStyle = PAL.wood;
    x.fillRect(1692, 280, 26, 760);
    // Coiled mooring hemp rope wrapped around upper post
    x.fillStyle = PAL.ochre;
    for (let i = 0; i < 4; i++) {
      x.beginPath();
      x.ellipse(1730, 415 + i * 16, 52, 11, -0.06, 0, TAU);
      x.fill();
    }
  }
  if (lines) {
    x.fillStyle = PAL.sumi;
    carve(x, [[1695, 1044], [1682, 275]], 4.0, { seed: 91 });
    carve(x, [[1768, 275], [1788, 1044]], 4.0, { seed: 92 });
    x.strokeStyle = PAL.sumi; x.lineWidth = 3.2;
    x.beginPath(); x.moveTo(1682, 275); x.lineTo(1768, 275); x.stroke();
    // Hanging mooring line sweeping cleanly off right frame
    x.lineWidth = 6.0;
    x.beginPath(); x.moveTo(1774, 462); x.quadraticCurveTo(1820, 565, 1878, 540); x.stroke();
    x.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      x.beginPath(); x.ellipse(1730, 415 + i * 16, 52, 11, -0.06, 0, TAU); x.stroke();
    }
  }
}

// —— 9. Spring Cherry Petals & Winter Paper Snow (8 fps authentic woodblock stepping) ——
export function drawPetals(x, t, rect, gustAmt = 0) {
  const k8 = Math.floor(t * 8) / 8;
  const R = mulberry(707);
  const [x0, y0, x1, y1] = rect;
  x.save();
  for (let i = 0; i < 38; i++) {
    const sx = R() * (x1 - x0), sy = R() * (y1 - y0);
    const spdX = 48 + R() * 55 + gustAmt * 185;
    const spdY = 22 + R() * 34 - gustAmt * 12;
    const px = x0 + ((sx - k8 * spdX) % (x1 - x0) + (x1 - x0)) % (x1 - x0);
    const py = y0 + ((sy + k8 * spdY + Math.sin(k8 * 2.5 + i) * 26) % (y1 - y0) + (y1 - y0)) % (y1 - y0);
    const ang = k8 * (1.8 + R() * 2) + i;
    const sz = 5.5 + R() * 5.0;
    x.save();
    x.translate(px, py);
    x.rotate(ang);
    x.fillStyle = i % 3 === 0 ? PAL.white : PAL.blossom;
    x.beginPath();
    x.moveTo(-sz, 0); x.quadraticCurveTo(0, -sz * 0.72, sz, 0); x.quadraticCurveTo(0, sz * 0.72, -sz, 0);
    x.fill();
    x.strokeStyle = rgba(PAL.sumi, 0.55); x.lineWidth = 1.1; x.stroke();
    x.restore();
  }
  x.restore();
}

export function drawSnow(x, t, rect, density = 1.0) {
  const k8 = Math.floor(t * 8) / 8;
  const R = mulberry(909);
  const [x0, y0, x1, y1] = rect;
  const count = Math.round(95 * density);
  x.save();
  for (let i = 0; i < count; i++) {
    const sx = R() * (x1 - x0), sy = R() * (y1 - y0);
    const spdY = 32 + R() * 48;
    const drift = Math.sin(k8 * 1.6 + i * 1.3) * 34 - k8 * (14 + R() * 18);
    const px = x0 + ((sx + drift) % (x1 - x0) + (x1 - x0)) % (x1 - x0);
    const py = y0 + ((sy + k8 * spdY) % (y1 - y0) + (y1 - y0)) % (y1 - y0);
    const r = (2.8 + R() * 5.5) * (0.8 + density * 0.35);
    x.fillStyle = PAL.white;
    x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill();
  }
  x.restore();
}

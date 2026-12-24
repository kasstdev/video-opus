// Edo Woodblock Print Engine for The Broken String
// Washi paper, warped growth-ring woodgrain, baren circular rub marks, goma-zuri ink specks,
// per-pixel hand-wiped bokashi gradients, tapered carved sumi key lines, baren reveal masks,
// chipped beni-red kite seal, and woodblock English cartouches.
import { clamp, lerp, mulberry, vnoise, ss, TAU } from '/core/lib.js';
import { W, H } from './story.js';
export { W, H };

// Double ink border geometry inside each 1920x1080 sheet
export const FR = { x0: 46, y0: 40, x1: 1874, y1: 1040 };

// Authentic Edo woodblock pigment set (6–9 flat pigment families over warm washi)
export const PAL = {
  paper:   '#efe3c7',
  paperD:  '#e2d3af',
  mount:   '#c7b38b',
  mountD:  '#ad9870',
  roller:  '#3d2d20',
  rollerL: '#664e39',
  // Blues (Prussian blue family — dominant carrier)
  prus:    '#1d3b66',
  prusD:   '#112545',
  prusL:   '#4b6f99',
  indigo:  '#28456b',
  sky:     '#8ab0c8',
  skyL:    '#bdd2da',
  slate:   '#596d82',
  slateD:  '#354659',
  // Sumi key block & storm greys
  sumi:    '#211d1a',
  sumiL:   '#46413b',
  greyD:   '#575852',
  grey:    '#828379',
  greyL:   '#b2b0a3',
  // Beni red (rare accent — protagonist kite, seals, dusk glow, cartouche tab)
  beni:    '#c13525',
  beniD:   '#8f2419',
  beniL:   '#e19c86',
  beniP:   '#f0c2a5',
  persim:  '#d46a3a',
  // Warm ochres & cedar timber
  ochre:   '#d4a246',
  ochreL:  '#ecc978',
  glow:    '#f5d98a',
  wood:    '#8c6a47',
  woodD:   '#5b432c',
  woodL:   '#b39066',
  // Coastal pine & bamboo greens
  pine:    '#385437',
  pineD:   '#243a25',
  green:   '#688547',
  greenL:  '#9ab069',
  bamboo:  '#4e6e3e',
  bambooL: '#7d9b58',
  // Unprinted white paper accent
  white:   '#f7f0dd',
  skin:    '#ebd4b0',
  blossom: '#eab6b0',
};

export const mk = (w = W, h = H) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
};

// —— Smooth lattice noise & fBM ——
function field(w, h, cell, seed) {
  const R = mulberry(seed);
  const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2;
  const g = new Float32Array(gw * gh);
  for (let i = 0; i < g.length; i++) g[i] = R();
  const f = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const fy = y / cell, iy = fy | 0, ty = fy - iy, sy = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < w; x++) {
      const fx = x / cell, ix = fx | 0, tx = fx - ix, sx = tx * tx * (3 - 2 * tx);
      const o = iy * gw + ix;
      const a = g[o], b = g[o + 1], c = g[o + gw], d = g[o + gw + 1];
      f[y * w + x] = (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy;
    }
  }
  return f;
}

export function fbm(w, h, cells, seed, weights) {
  const out = new Float32Array(w * h);
  let tot = 0;
  cells.forEach((c, i) => {
    const wt = weights ? weights[i] : 1 / (i + 1);
    tot += wt;
    const f = field(w, h, c, seed + i * 107);
    for (let k = 0; k < out.length; k++) out[k] += f[k] * wt;
  });
  for (let k = 0; k < out.length; k++) out[k] /= tot;
  return out;
}

const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
export const rgba = (s, a = 1) => { const [r, g, b] = hex(s); return `rgba(${r},${g},${b},${a})`; };
export const mix = (s1, s2, t) => {
  const a = hex(s1), b = hex(s2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join('');
};

// —— Procedural print textures (generated deterministically once at startup) ——
export const TX = {};

function fibers(x, n, col, a, lw, seed, len = 62) {
  const R = mulberry(seed);
  x.strokeStyle = col;
  x.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    let px = R() * W, py = R() * H, ang = R() * TAU;
    const L = len * (0.3 + R()), steps = 5;
    x.globalAlpha = a * (0.4 + R() * 0.6);
    x.lineWidth = lw * (0.5 + R());
    x.beginPath();
    x.moveTo(px, py);
    for (let s = 0; s < steps; s++) {
      ang += (R() - 0.5) * 0.9;
      px += Math.cos(ang) * L / steps;
      py += Math.sin(ang) * L / steps;
      x.lineTo(px, py);
    }
    x.stroke();
  }
  x.globalAlpha = 1;
}

export function buildTextures() {
  // 1. Warm washi base sheet (subtle mottling + mulberry fibres + warm edge patina)
  {
    const c = mk(), x = c.getContext('2d');
    const w = 480, h = 270, m = fbm(w, h, [90, 30, 9, 3], 19);
    const sm = mk(w, h), sx = sm.getContext('2d'), id = sx.createImageData(w, h);
    const [r, g, b] = hex(PAL.paper);
    for (let i = 0; i < w * h; i++) {
      const v = (m[i] - 0.5) * 20;
      id.data[i * 4]     = clamp(r + v, 0, 255);
      id.data[i * 4 + 1] = clamp(g + v * 0.95, 0, 255);
      id.data[i * 4 + 2] = clamp(b + v * 0.82, 0, 255);
      id.data[i * 4 + 3] = 255;
    }
    sx.putImageData(id, 0, 0);
    x.imageSmoothingQuality = 'high';
    x.drawImage(sm, 0, 0, W, H);
    fibers(x, 4800, '#fbf6e8', 0.28, 1.0, 101);
    fibers(x, 1400, '#c6b690', 0.15, 0.8, 102);
    fibers(x, 150,  '#f8f1df', 0.34, 1.5, 103, 145);
    const R = mulberry(104);
    for (let i = 0; i < 65; i++) {
      x.fillStyle = `rgba(148,108,58,${0.03 + R() * 0.05})`;
      x.beginPath();
      x.arc(R() * W, R() * H, 0.6 + R() * 2.1, 0, TAU);
      x.fill();
    }
    const gr = x.createRadialGradient(W / 2, H / 2, 400, W / 2, H / 2, 1180);
    gr.addColorStop(0, 'rgba(155,115,58,0)');
    gr.addColorStop(1, 'rgba(145,104,52,0.15)');
    x.fillStyle = gr;
    x.fillRect(0, 0, W, H);
    TX.paper = c;
  }

  // 1b. Tan silk scroll mount texture (fine horizontal silk weave)
  {
    const c = mk(512, 512), x = c.getContext('2d');
    x.fillStyle = PAL.mount;
    x.fillRect(0, 0, 512, 512);
    const R = mulberry(109);
    for (let y = 0; y < 512; y += 3) {
      x.fillStyle = `rgba(92,74,45,${0.03 + R() * 0.05})`;
      x.fillRect(0, y, 512, 1.5);
    }
    for (let px = 0; px < 512; px += 8) {
      x.fillStyle = `rgba(255,244,218,${0.02 + R() * 0.035})`;
      x.fillRect(px, 0, 1.5, 512);
    }
    TX.mountPat = c;
  }

  // 2. Light fibres laid over finished sheet (paper showing gently through ink)
  {
    const c = mk(), x = c.getContext('2d');
    fibers(x, 2800, '#f4ead4', 0.085, 0.8, 201);
    fibers(x, 85,   '#f4ead4', 0.12,  1.2, 202, 155);
    TX.fiber = c;
  }

  // 3. Goma-zuri (sesame-seed speckle) mask for destination-out
  {
    const w = 960, h = 540, m = fbm(w, h, [60, 16], 301), R = mulberry(302);
    const c = mk(w, h), x = c.getContext('2d'), id = x.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const p = 0.018 + 0.30 * Math.pow(m[i], 3.4);
      id.data[i * 4 + 3] = R() < p ? 85 + R() * 135 : 0;
    }
    x.putImageData(id, 0, 0);
    TX.speck = c;
  }

  // 4. Cherrywood block grain (warped growth-ring iso-lines + knots, built at 960x540 for crisp fast startup)
  {
    const w = 960, h = 540, m = fbm(w / 2, h / 2, [80, 24, 7], 401, [1, 0.45, 0.2]);
    const sm = mk(w, h), sx = sm.getContext('2d'), id = sx.createImageData(w, h);
    const knots = [[180, 130], [710, 360], [820, 105], [410, 440]];
    for (let y = 0; y < h; y++) {
      for (let X = 0; X < w; X++) {
        const i = y * w + X;
        const mv = m[(y >> 1) * (w / 2) + (X >> 1)];
        let u = y * 0.068 + mv * 9.0 + Math.sin(X * 0.0044) * 1.4;
        for (const [kx, ky] of knots) {
          const dx = (X - kx) * 0.5, dy = y - ky;
          u += 2.1 * Math.exp(-(dx * dx + dy * dy) / 1300);
        }
        const f = u - Math.floor(u);
        const d = Math.abs(f - 0.5) * 2;
        const line = d > 0.8 ? Math.pow((d - 0.8) / 0.2, 1.6) : 0;
        const band = 0.5 + 0.5 * Math.sin(u * 0.9);
        id.data[i * 4] = 24;
        id.data[i * 4 + 1] = 20;
        id.data[i * 4 + 2] = 30;
        id.data[i * 4 + 3] = (line * 0.85 + band * 0.26) * 255;
      }
    }
    sx.putImageData(id, 0, 0);
    const c = mk(), x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(sm, 0, 0, W, H);
    TX.grain = c;
  }

  // 5. Baren hand-rubbing pad marks (draw all arcs once onto offscreen canvas, then blur ONCE!)
  {
    const raw = mk(960, 540), rx = raw.getContext('2d'), R = mulberry(501);
    rx.lineCap = 'round';
    for (let i = 0; i < 250; i++) {
      const cx = R() * 960, cy = R() * 540, r = 21 + R() * 82, a0 = R() * TAU;
      rx.strokeStyle = `rgba(0,0,0,${0.05 + R() * 0.11})`;
      rx.lineWidth = 7 + R() * 19;
      rx.beginPath();
      rx.arc(cx, cy, r, a0, a0 + 1.0 + R() * 3.4);
      rx.stroke();
    }
    for (let i = 0; i < 65; i++) {
      let px = R() * 960, py = R() * 540;
      rx.strokeStyle = `rgba(0,0,0,${0.04 + R() * 0.08})`;
      rx.lineWidth = 10 + R() * 14;
      rx.beginPath();
      rx.moveTo(px, py);
      for (let k = 0; k < 6; k++) {
        px += 30 + R() * 40;
        py += (k % 2 ? 1 : -1) * (14 + R() * 24);
        rx.lineTo(px, py);
      }
      rx.stroke();
    }
    const c = mk(), x = c.getContext('2d');
    x.filter = 'blur(7px)';
    x.drawImage(raw, 0, 0, W, H);
    x.filter = 'none';
    TX.baren = c;
    const p = mk(), px = p.getContext('2d');
    px.fillStyle = PAL.paper;
    px.fillRect(0, 0, W, H);
    px.globalCompositeOperation = 'destination-in';
    px.drawImage(c, 0, 0);
    TX.barenPaper = p;
  }

  // 6. Diagonal baren sweep reveal masks (13 crisp levels for alternate-impression reprinting)
  {
    const w = 960, h = 540, m = fbm(w, h, [120, 40, 12, 3], 601, [1, 0.7, 0.45, 0.35]);
    TX.reveal = [];
    for (let k = 0; k <= 12; k++) {
      const thr = 1.35 - (k / 12) * 1.75;
      const c = mk(w, h), x = c.getContext('2d'), id = x.createImageData(w, h);
      for (let i = 0; i < w * h; i++) {
        const X = i % w, Y = (i / w) | 0;
        const v = 1 - ((X / w) * 0.75 + (Y / h) * 0.25) + (m[i] - 0.5) * 0.55;
        id.data[i * 4 + 3] = clamp((v - thr) / 0.06, 0, 1) * 255;
      }
      x.putImageData(id, 0, 0);
      TX.reveal.push(c);
    }
  }
  TX.tmp = mk();
  TX.tmp2 = mk();
}

// Apply authentic woodblock surface texture to a single colour separation block
export function inkify(c, { speck = 0.30, grain = 0.12, gx = 0, gy = 0, baren = 0.34, bx = 0, by = 0 } = {}) {
  const x = c.getContext('2d');
  x.save();
  if (grain) {
    x.globalCompositeOperation = 'source-atop';
    x.globalAlpha = grain;
    x.drawImage(TX.grain, gx, gy, W, H);
    x.drawImage(TX.grain, gx - W, gy, W, H);
  }
  if (baren) {
    x.globalCompositeOperation = 'destination-out';
    x.globalAlpha = baren;
    x.drawImage(TX.baren, bx, by);
  }
  if (speck) {
    x.globalCompositeOperation = 'destination-out';
    x.globalAlpha = speck;
    x.drawImage(TX.speck, 0, 0, W, H);
  }
  x.restore();
  return c;
}

// Apply print grain & paper baren texture inside an active clip (for live animated areas)
export function printTex(x, grain = 0.11, baren = 0.42, ox = 0, oy = 0) {
  x.save();
  x.globalAlpha = grain;
  x.drawImage(TX.grain, ox, oy);
  x.globalAlpha = baren;
  x.drawImage(TX.barenPaper, -ox * 0.5, oy * 0.3);
  x.restore();
}

// —— Vector path helpers & hand-carved woodblock lines ——
export function poly(x, p) {
  x.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length; i++) x.lineTo(p[i][0], p[i][1]);
  x.closePath();
}

export function smooth(x, p, closed = false) {
  const n = p.length;
  if (n < 2) return;
  if (!closed) {
    x.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < n - 1; i++) {
      x.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
    }
    x.lineTo(p[n - 1][0], p[n - 1][1]);
  } else {
    const m = i => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2];
    const s = m(n - 1);
    x.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) {
      const e = m(i);
      x.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]);
    }
    x.closePath();
  }
}

export function dense(p, per = 8, closed = false) {
  const n = p.length, out = [], N = closed ? n : n - 1;
  const P = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
  for (let i = 0; i < N; i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    for (let s = 0; s < per; s++) {
      const t = s / per, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * b[0] + (-a[0] + c[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (-a[0] + 3 * b[0] - 3 * c[0] + d[0]) * t3),
        0.5 * (2 * b[1] + (-a[1] + c[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (-a[1] + 3 * b[1] - 3 * c[1] + d[1]) * t3),
      ]);
    }
  }
  if (!closed) out.push(p[n - 1]);
  return out;
}

export function carve(x, pts, w, { taper = [0.22, 0.22], seed = 1, jit = 0.24, closed = false, per = 6, col } = {}) {
  const p = dense(pts, per, closed), n = p.length;
  if (n < 2) return;
  const L = [0];
  for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const tot = L[n - 1] || 1, left = [], right = [];
  for (let i = 0; i < n; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1;
    dx /= d; dy /= d;
    const u = L[i] / tot;
    let prof = 1;
    if (!closed) {
      if (taper[0] > 0 && u < taper[0]) prof = Math.sin((u / taper[0]) * Math.PI / 2);
      if (taper[1] > 0 && u > 1 - taper[1]) prof = Math.min(prof, Math.sin(((1 - u) / taper[1]) * Math.PI / 2));
    }
    const ww = w * 0.5 * (0.25 + 0.75 * prof) * (1 + jit * (vnoise(L[i] * 0.035 + seed * 13.1) - 0.5) * 2);
    left.push([p[i][0] - dy * ww, p[i][1] + dx * ww]);
    right.push([p[i][0] + dy * ww, p[i][1] - dx * ww]);
  }
  if (col) x.fillStyle = col;
  x.beginPath();
  x.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i < n; i++) x.lineTo(left[i][0], left[i][1]);
  for (let i = n - 1; i >= 0; i--) x.lineTo(right[i][0], right[i][1]);
  x.closePath();
  x.fill();
}

export function wob(pts, amp = 2.0, seed = 1, f = 0.02) {
  return pts.map(([a, b]) => [
    a + (vnoise(a * f + b * f * 0.7 + seed * 7.3) - 0.5) * 2 * amp,
    b + (vnoise(b * f + a * f * 0.6 + seed * 3.1 + 50) - 0.5) * 2 * amp,
  ]);
}

export function line(x, pts, w = 2.6, col = PAL.sumi, closed = false) {
  x.strokeStyle = col;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  smooth(x, pts, closed);
  x.stroke();
}

// Per-pixel hand-wiped bokashi gradient (wandering edge per column, zero seams)
export function bokashi(x, x0, y0, x1, y1, col, a0, a1, { rough = 24, seed = 3, col2, ease = 1 } = {}) {
  const X0 = Math.max(0, Math.floor(x0)), X1 = Math.min(W, Math.ceil(x1));
  const Y0 = Math.max(0, Math.floor(Math.min(y0, y1) - rough * 1.4));
  const Y1 = Math.min(H, Math.ceil(Math.max(y0, y1) + rough * 1.4));
  const w = X1 - X0, h = Y1 - Y0;
  if (w <= 0 || h <= 0) return;
  const c = mk(w, h), cx = c.getContext('2d'), id = cx.createImageData(w, h), d = id.data;
  const A = hex(col), B = hex(col2 || col);
  for (let i = 0; i < w; i++) {
    const X = X0 + i;
    const off = (vnoise(X * 0.006 + seed) - 0.5) * 2 * rough + (vnoise(X * 0.03 + seed * 5) - 0.5) * rough * 0.35;
    for (let j = 0; j < h; j++) {
      const Y = Y0 + j;
      let u = (Y - (y0 + off)) / (y1 - y0);
      u = u < 0 ? 0 : u > 1 ? 1 : u;
      if (ease !== 1) u = Math.pow(u, ease);
      const a = a0 + (a1 - a0) * u;
      const k = (j * w + i) * 4;
      d[k]     = A[0] + (B[0] - A[0]) * u;
      d[k + 1] = A[1] + (B[1] - A[1]) * u;
      d[k + 2] = A[2] + (B[2] - A[2]) * u;
      d[k + 3] = a * 255;
    }
  }
  cx.putImageData(id, 0, 0);
  x.drawImage(c, X0, Y0);
}

// Horizontal mist band (suyari-gasumi)
export function kasumi(x, cx, cy, w, h, col, a = 1, vfade = 0) {
  if (vfade) {
    x.save();
    const t = mk(W, H), tx = t.getContext('2d');
    kasumi(tx, cx, cy, w, h, col, a);
    tx.globalCompositeOperation = 'destination-in';
    const vg = tx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
    vg.addColorStop(0, 'rgba(0,0,0,1)');
    vg.addColorStop(0.35, 'rgba(0,0,0,1)');
    vg.addColorStop(1, `rgba(0,0,0,${1 - vfade})`);
    tx.fillStyle = vg;
    tx.fillRect(0, 0, W, H);
    x.drawImage(t, 0, 0);
    x.restore();
    return;
  }
  x.save();
  const g = x.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  g.addColorStop(0, rgba(col, 0));
  g.addColorStop(0.14, rgba(col, a));
  g.addColorStop(0.86, rgba(col, a));
  g.addColorStop(1, rgba(col, 0));
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(cx - w / 2 + h / 2, cy - h / 2);
  x.lineTo(cx + w / 2 - h / 2, cy - h / 2);
  x.arc(cx + w / 2 - h / 2, cy, h / 2, -Math.PI / 2, Math.PI / 2);
  x.lineTo(cx - w / 2 + h / 2, cy + h / 2);
  x.arc(cx - w / 2 + h / 2, cy, h / 2, Math.PI / 2, Math.PI * 1.5);
  x.fill();
  x.restore();
}

// Stamp a colour separation block with baren reveal and registration settle
export function stampLayer(dst, src, reveal = 1, reg = [0, 0], shift = [6, -4]) {
  if (reveal <= 0) return;
  if (reveal >= 1) { dst.drawImage(src, reg[0], reg[1]); return; }
  const k = Math.min(12, Math.floor(reveal * 12.999));
  const t = TX.tmp, x = t.getContext('2d');
  const e = 1 - ss(clamp(reveal * 1.55, 0, 1));
  const ox = reg[0] + shift[0] * e, oy = reg[1] + shift[1] * e;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = 'copy';
  x.drawImage(src, ox, oy);
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(TX.reveal[k], 0, 0, W, H);
  x.globalCompositeOperation = 'source-over';
  dst.drawImage(t, 0, 0);
}

// Double sumi ink border of a woodblock sheet
export function drawBorder(x, alpha = 1) {
  x.save();
  x.globalAlpha = alpha;
  x.strokeStyle = PAL.sumi;
  x.lineWidth = 3.6;
  x.strokeRect(FR.x0, FR.y0, FR.x1 - FR.x0, FR.y1 - FR.y0);
  x.lineWidth = 1.3;
  x.strokeRect(FR.x0 - 8, FR.y0 - 8, FR.x1 - FR.x0 + 16, FR.y1 - FR.y0 + 16);
  x.restore();
}

// —— Chipped Beni-Red Artist Seal (carved miniature kite crest + wind curl) ——
const sealCache = {};
export function kiteSealCanvas(size, { seed = 11, col = PAL.beni } = {}) {
  const key = `${size}_${seed}_${col}`;
  if (sealCache[key]) return sealCache[key];
  const pad = 8, c = mk(size + pad * 2, size + pad * 2), x = c.getContext('2d');
  const R = mulberry(seed);
  // Hand-cut slightly irregular square stamp
  const q = [
    [pad + R() * 2.5, pad + R() * 2.2],
    [pad + size - R() * 2.2, pad + R() * 2.6],
    [pad + size - R() * 2.4, pad + size - R() * 2.2],
    [pad + R() * 2.6, pad + size - R() * 2.4],
  ];
  x.fillStyle = col;
  x.beginPath(); poly(x, q); x.fill();

  // Carve inner kite crest & broken string out of seal paste (white-line intaglio)
  x.globalCompositeOperation = 'destination-out';
  const cx = pad + size / 2, cy = pad + size * 0.45, kr = size * 0.27;
  // Inner hairline frame
  x.strokeStyle = '#000';
  x.lineWidth = Math.max(2, size * 0.045);
  x.strokeRect(pad + size * 0.09, pad + size * 0.09, size * 0.82, size * 0.82);

  // Carved diamond kite outline + cross spars
  x.lineWidth = Math.max(2.6, size * 0.065);
  x.lineJoin = 'miter';
  x.beginPath();
  x.moveTo(cx, cy - kr);
  x.lineTo(cx + kr * 0.82, cy);
  x.lineTo(cx, cy + kr * 0.95);
  x.lineTo(cx - kr * 0.82, cy);
  x.closePath();
  x.stroke();

  x.lineWidth = Math.max(2.0, size * 0.045);
  x.beginPath();
  x.moveTo(cx, cy - kr); x.lineTo(cx, cy + kr * 0.95);
  x.moveTo(cx - kr * 0.82, cy); x.lineTo(cx + kr * 0.82, cy);
  x.stroke();

  // Curved broken string curl beneath kite
  x.lineWidth = Math.max(2.0, size * 0.048);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(cx, cy + kr * 0.95);
  x.bezierCurveTo(cx + size * 0.14, cy + kr * 1.35, cx - size * 0.16, cy + kr * 1.48, cx + size * 0.10, pad + size * 0.86);
  x.stroke();

  // Chipped edges & porous vermilion paste texture
  for (let i = 0; i < size * 1.8; i++) {
    x.globalAlpha = 0.22 + R() * 0.58;
    const ed = R() < 0.5;
    const px = ed ? pad + (R() < 0.5 ? R() * 4.5 : size - R() * 4.5) : pad + R() * size;
    const py = ed ? pad + R() * size : pad + (R() < 0.5 ? R() * 4.5 : size - R() * 4.5);
    x.beginPath(); x.arc(px, py, 0.6 + R() * 1.9, 0, TAU); x.fill();
  }
  for (let i = 0; i < size * 2.2; i++) {
    x.globalAlpha = 0.10 + R() * 0.28;
    x.beginPath(); x.arc(pad + R() * size, pad + R() * size, 0.4 + R() * 1.1, 0, TAU); x.fill();
  }
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-over';
  return sealCache[key] = c;
}

export function drawKiteSeal(x, cx, cy, size, p, { rot = -0.02, seed = 11, normal = false } = {}) {
  if (p <= 0) return;
  const c = kiteSealCanvas(size, { seed });
  const s = p < 1 ? lerp(1.36, 1.0, ss(clamp(p / 0.55, 0, 1))) : 1;
  const a = clamp(p / 0.35, 0, 1);
  x.save();
  x.globalAlpha = a * 0.94;
  x.translate(cx, cy);
  x.rotate(rot);
  x.scale(s, s);
  x.globalCompositeOperation = normal ? 'source-over' : 'multiply';
  x.drawImage(c, -c.width / 2, -c.height / 2);
  x.restore();
}

// —— Woodblock Cartouches (English-only print slips with double sumi border & pale beni series tab) ——
export function drawTitleCartouche(x, cx, y0, title, series, alpha, dropPx = 0) {
  if (alpha <= 0) return null;
  x.save();
  x.globalAlpha = alpha;
  const w = 680, th = 86, sh = 42, h = th + sh;
  const x0 = cx - w / 2, Y0 = y0 - dropPx;

  // Subtle drop shadow onto paper
  x.fillStyle = 'rgba(33,29,26,0.12)';
  x.fillRect(x0 + 5, Y0 + 6, w, h);

  // Cream slip body + pale beni series tab at bottom
  x.fillStyle = '#f4e8ca';
  x.fillRect(x0, Y0, w, th);
  x.fillStyle = PAL.beniL;
  x.fillRect(x0, Y0 + th, w, sh);

  // Double sumi border
  x.strokeStyle = PAL.sumi;
  x.lineWidth = 3.2;
  x.strokeRect(x0, Y0, w, h);
  x.lineWidth = 1.2;
  x.strokeRect(x0 + 6, Y0 + 6, w - 12, h - 12);
  x.lineWidth = 1.6;
  x.beginPath(); x.moveTo(x0 + 6, Y0 + th); x.lineTo(x0 + w - 6, Y0 + th); x.stroke();

  // Title text in Yuji / Shippori
  x.fillStyle = PAL.sumi;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = '700 54px Shippori, serif';
  x.fillText(title, cx, Y0 + th * 0.52);

  x.font = '500 20px Shippori, serif';
  x.fillStyle = PAL.sumi;
  x.fillText(series, cx, Y0 + th + sh * 0.52);

  x.restore();
  return { x0, y0: Y0, x1: x0 + w, y1: Y0 + h };
}

export function drawViewCartouche(x, x0, y0, num, title, alpha, dropPx = 0) {
  if (alpha <= 0) return null;
  x.save();
  x.globalAlpha = alpha;
  x.font = '700 32px Shippori, serif';
  const tw = x.measureText(title).width;
  const tabW = 54, padX = 28, w = Math.max(300, tabW + tw + padX * 2), h = 64;
  const Y0 = y0 - dropPx;

  x.fillStyle = 'rgba(33,29,26,0.12)';
  x.fillRect(x0 + 4, Y0 + 5, w, h);

  x.fillStyle = '#f4e8ca';
  x.fillRect(x0, Y0, w, h);
  x.fillStyle = PAL.beniL;
  x.fillRect(x0, Y0, tabW, h);

  x.strokeStyle = PAL.sumi;
  x.lineWidth = 2.8;
  x.strokeRect(x0, Y0, w, h);
  x.lineWidth = 1.1;
  x.strokeRect(x0 + 5, Y0 + 5, w - 10, h - 10);
  x.lineWidth = 1.5;
  x.beginPath(); x.moveTo(x0 + tabW, Y0 + 5); x.lineTo(x0 + tabW, Y0 + h - 5); x.stroke();

  x.fillStyle = PAL.sumi;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = '700 26px Shippori, serif';
  x.fillText(num, x0 + tabW / 2, Y0 + h * 0.52);

  x.textAlign = 'left';
  x.font = '700 30px Shippori, serif';
  x.fillText(title, x0 + tabW + 22, Y0 + h * 0.52);

  x.restore();
  return { x0, y0: Y0, x1: x0 + w, y1: Y0 + h };
}

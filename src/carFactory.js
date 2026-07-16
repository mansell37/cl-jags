// Procedural car models, one blueprint per specific car.
//
// Each body is a side-profile silhouette (traced from the real car) extruded
// across the car's width, with wheel-arch cutouts. Detail comes from painted
// canvas textures: the sides (windows, door seams, handles, cladding), and
// the front/rear fascias (grille, lights, badge, number plate per car).
//
// Car local space: forward = +Z, up = +Y. Units are metres.
// Blueprint heights are metres above the GROUND; the code subtracts
// `clearance` so the shape sits on its wheels.

import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Blueprints
// ---------------------------------------------------------------------------
// silhouette: outline from the front bumper up over the roof to the tail,
//   as [z, heightAboveGround]. The bottom edge + wheel arches are generated.
// windscreen / rearGlass: [topPoint, basePoint] segments for glass quads.
// windows: side-glass polygons in the same [z, height] space.
// front / rear: fascia texture styles. seams: door-shutline z positions.

const BLUEPRINTS = {
  'lancer-1993': {
    length: 4.26, width: 1.67, clearance: 0.22, wheelR: 0.29, archR: 0.36,
    axleF: 1.28, axleR: -1.28, rim: 'steel', trim: 0.62, antenna: true,
    silhouette: [
      [2.13, 0.45], [2.07, 0.72], [0.85, 0.82], [0.28, 1.36],
      [-0.75, 1.37], [-1.45, 0.92], [-2.08, 0.87], [-2.13, 0.50],
    ],
    windscreen: [[0.28, 1.33], [0.82, 0.85]],
    rearGlass: [[-0.78, 1.34], [-1.40, 0.94]],
    belt: 0.9,
    windows: [
      [[0.78, 0.9], [0.30, 1.29], [-0.14, 1.29], [-0.14, 0.9]],
      [[-0.20, 0.9], [-0.20, 1.29], [-0.76, 1.29], [-1.16, 0.9]],
    ],
    seams: [0.76, -0.17, -1.2],
    handles: [0.05, -0.55],
    front: { lights: 'rect', grille: 'slats', badge: 'mmc', bumper: 'grey' },
    rear: { style: 'band90', badge: 'mmc' },
  },

  'corolla-1996': {
    length: 4.1, width: 1.69, clearance: 0.21, wheelR: 0.29, archR: 0.37,
    axleF: 1.23, axleR: -1.23, rim: 'steel', trim: 0.58, antenna: true, rearWiper: true,
    silhouette: [
      [2.05, 0.48], [1.96, 0.66], [0.9, 0.82], [0.28, 1.33],
      [-0.85, 1.36], [-1.58, 1.25], [-1.95, 0.74], [-2.05, 0.48],
    ],
    windscreen: [[0.30, 1.30], [0.86, 0.85]],
    rearGlass: [[-1.60, 1.22], [-1.92, 0.78]],
    belt: 0.88,
    windows: [
      [[0.82, 0.88], [0.34, 1.26], [-0.24, 1.28], [-0.24, 0.88]],
      [[-0.30, 0.88], [-0.30, 1.28], [-1.02, 1.24], [-1.42, 0.88]],
    ],
    seams: [0.8, -0.28],
    handles: [0.1, -0.75],
    front: { lights: 'oval', grille: 'slot', badge: 'toyota', bumper: 'body' },
    rear: { style: 'hatch90', badge: 'toyota' },
  },

  'legacy-2002': {
    length: 4.68, width: 1.7, clearance: 0.19, wheelR: 0.3, archR: 0.38,
    axleF: 1.42, axleR: -1.42, rim: 'alloy', rails: true, trim: 0.68, rearWiper: true, spoiler: true,
    silhouette: [
      [2.34, 0.47], [2.27, 0.72], [0.95, 0.86], [0.28, 1.36],
      [-1.75, 1.36], [-2.20, 0.96], [-2.34, 0.52],
    ],
    windscreen: [[0.30, 1.33], [0.92, 0.89]],
    rearGlass: [[-1.78, 1.33], [-2.14, 0.99]],
    belt: 0.93,
    windows: [
      [[0.88, 0.93], [0.36, 1.29], [-0.10, 1.29], [-0.10, 0.93]],
      [[-0.16, 0.93], [-0.16, 1.29], [-0.94, 1.29], [-0.94, 0.93]],
      [[-1.00, 0.93], [-1.00, 1.29], [-1.70, 1.29], [-2.00, 0.96]],
    ],
    seams: [0.86, -0.12, -0.98],
    handles: [0.35, -0.55],
    front: { lights: 'quad', grille: 'split', badge: 'subaru', bumper: 'body' },
    rear: { style: 'wagon', badge: 'subaru' },
  },

  'legacy-30r-2005': {
    length: 4.73, width: 1.73, clearance: 0.19, wheelR: 0.31, archR: 0.39,
    axleF: 1.44, axleR: -1.44, rim: 'alloy', rails: true, trim: 0.7, rearWiper: true, spoiler: true,
    silhouette: [
      [2.36, 0.5], [2.29, 0.74], [1.0, 0.88], [0.22, 1.38],
      [-1.80, 1.36], [-2.26, 1.0], [-2.36, 0.55],
    ],
    windscreen: [[0.24, 1.35], [0.97, 0.91]],
    rearGlass: [[-1.83, 1.33], [-2.20, 1.03]],
    belt: 0.95,
    windows: [
      [[0.92, 0.95], [0.30, 1.31], [-0.12, 1.31], [-0.12, 0.95]],
      [[-0.18, 0.95], [-0.18, 1.31], [-0.98, 1.31], [-0.98, 0.95]],
      [[-1.04, 0.95], [-1.04, 1.31], [-1.75, 1.31], [-2.05, 0.99]],
    ],
    seams: [0.9, -0.14, -1.02],
    handles: [0.38, -0.58],
    front: { lights: 'swept', grille: 'wing', badge: 'subaru', bumper: 'body' },
    rear: { style: 'wagon', badge: 'subaru' },
  },

  'xv-2016': {
    length: 4.45, width: 1.78, clearance: 0.32, wheelR: 0.33, archR: 0.43,
    axleF: 1.32, axleR: -1.32, rim: 'alloy', cladding: true, rearWiper: true, spoiler: true,
    silhouette: [
      [2.22, 0.58], [2.14, 0.88], [0.9, 1.0], [0.25, 1.47],
      [-1.05, 1.5], [-1.72, 1.42], [-2.08, 0.98], [-2.22, 0.64],
    ],
    windscreen: [[0.27, 1.44], [0.86, 1.03]],
    rearGlass: [[-1.74, 1.39], [-2.02, 1.02]],
    belt: 1.06,
    windows: [
      [[0.82, 1.06], [0.31, 1.4], [-0.20, 1.43], [-0.20, 1.06]],
      [[-0.26, 1.06], [-0.26, 1.43], [-1.0, 1.42], [-1.32, 1.06]],
      [[-1.38, 1.06], [-1.38, 1.41], [-1.68, 1.38], [-1.85, 1.08]],
    ],
    seams: [0.78, -0.32],
    handles: [0.25, -0.7],
    front: { lights: 'swept', grille: 'hex', badge: 'subaru', bumper: 'clad' },
    rear: { style: 'modern', badge: 'subaru' },
  },

  'outback-2025': {
    length: 4.87, width: 1.85, clearance: 0.3, wheelR: 0.34, archR: 0.44,
    axleF: 1.45, axleR: -1.45, rim: 'alloy', cladding: true, rearWiper: true, spoiler: true,
    silhouette: [
      [2.43, 0.58], [2.35, 0.9], [1.05, 1.02], [0.3, 1.52],
      [-1.68, 1.52], [-2.24, 1.06], [-2.43, 0.65],
    ],
    windscreen: [[0.32, 1.49], [1.0, 1.05]],
    rearGlass: [[-1.71, 1.49], [-2.17, 1.09]],
    belt: 1.08,
    windows: [
      [[0.95, 1.08], [0.38, 1.45], [-0.10, 1.45], [-0.10, 1.08]],
      [[-0.16, 1.08], [-0.16, 1.45], [-1.04, 1.45], [-1.04, 1.08]],
      [[-1.10, 1.08], [-1.10, 1.45], [-1.65, 1.45], [-1.98, 1.11]],
    ],
    seams: [0.95, -0.18, -1.08],
    handles: [0.4, -0.62],
    front: { lights: 'slim', grille: 'hexbig', badge: 'subaru', bumper: 'clad' },
    rear: { style: 'modern', badge: 'subaru' },
  },
};

// Fallback for cars added later without a blueprint of their own.
const BODY_FALLBACK = {
  sedan: 'lancer-1993', hatch: 'corolla-1996', wagon: 'legacy-2002',
  crossover: 'xv-2016', outback: 'outback-2025', suv: 'xv-2016',
};

// ---------------------------------------------------------------------------
// Shared materials / colours
// ---------------------------------------------------------------------------
const CLAD = '#2b2d2f';
const wheelWellMat = new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: 1 });

// Windscreen / rear glass textures: tint band, highlight streak, wipers,
// rear-window defroster lines. Shared across cars.
const glassTexCache = {};
function makeGlassTexture(kind, wiper) {
  const key = `${kind}-${wiper}`;
  if (glassTexCache[key]) return glassTexCache[key];
  const W = 512;
  const H = 256;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#060b10');
  g.addColorStop(0.35, '#12212e');
  g.addColorStop(1, '#1a2c3b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Diagonal reflection streak
  ctx.fillStyle = 'rgba(220,235,245,0.07)';
  ctx.beginPath();
  ctx.moveTo(W * 0.15, 0);
  ctx.lineTo(W * 0.35, 0);
  ctx.lineTo(W * 0.1, H);
  ctx.lineTo(W * -0.1, H);
  ctx.closePath();
  ctx.fill();
  if (kind === 'front') {
    // Top tint band + interior mirror
    ctx.fillStyle = 'rgba(2,4,6,0.55)';
    ctx.fillRect(0, 0, W, H * 0.14);
    ctx.fillStyle = '#05080b';
    ctx.fillRect(W / 2 - 22, H * 0.08, 44, 18);
  } else {
    // Defroster lines
    ctx.strokeStyle = 'rgba(150,90,60,0.28)';
    ctx.lineWidth = 2;
    for (let y = H * 0.2; y < H * 0.85; y += H * 0.09) {
      ctx.beginPath();
      ctx.moveTo(W * 0.06, y);
      ctx.lineTo(W * 0.94, y);
      ctx.stroke();
    }
  }
  if (wiper) {
    ctx.strokeStyle = '#04070a';
    ctx.lineWidth = 5;
    const n = kind === 'front' ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const px = kind === 'front' ? W * (0.3 + i * 0.34) : W * 0.5;
      ctx.beginPath();
      ctx.arc(px, H * 1.05, H * 0.28, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  }
  const tex = canvasTexture(canvas);
  glassTexCache[key] = new THREE.MeshStandardMaterial({
    map: tex, roughness: 0.14, metalness: 0.5,
  });
  return glassTexCache[key];
}
const tyreMat = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.95 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd8dcdf, roughness: 0.15, metalness: 1.0 });
const claddingMat = new THREE.MeshStandardMaterial({ color: 0x2b2d2f, roughness: 0.85 });

function css(hex) {
  return `#${hex.toString(16).padStart(6, '0')}`;
}
function shade(hex, f) {
  const c = new THREE.Color(hex).multiplyScalar(f);
  return `#${c.getHexString()}`;
}

function canvasTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// ---------------------------------------------------------------------------
// Body shape (side profile with wheel-arch cutouts)
// ---------------------------------------------------------------------------
function buildBodyShape(bp) {
  const zR = -bp.length / 2;
  const zF = bp.length / 2;
  const shape = new THREE.Shape();
  shape.moveTo(zR, 0);
  for (const axle of [bp.axleR, bp.axleF]) {
    shape.lineTo(axle - bp.archR, 0);
    shape.absarc(axle, 0, bp.archR, Math.PI, 0, true);
  }
  shape.lineTo(zF, 0);

  // Silhouette with filleted corners: at each interior vertex, come in short
  // along both edges and turn through a quadratic curve. Bumper-top corners
  // (first/last) stay crisp so the fascia quads still sit flush.
  const pts = bp.silhouette.map(([z, h]) => [z, h - bp.clearance]);
  const outline = [[zF, 0], ...pts, [zR, 0]];
  for (let i = 1; i < outline.length - 1; i++) {
    const [vz, vy] = outline[i];
    if (i === 1 || i === outline.length - 2) {
      shape.lineTo(vz, vy);
      continue;
    }
    // Smaller fillet next to the fascia quads so they stay flush
    const r = (i === 2 || i === outline.length - 3) ? 0.04 : 0.1;
    const [pz, py] = outline[i - 1];
    const [nz, ny] = outline[i + 1];
    const dp = Math.hypot(pz - vz, py - vy);
    const dn = Math.hypot(nz - vz, ny - vy);
    const tp = Math.min(r, dp * 0.4) / dp;
    const tn = Math.min(r, dn * 0.4) / dn;
    shape.lineTo(vz + (pz - vz) * tp, vy + (py - vy) * tp);
    shape.quadraticCurveTo(vz, vy, vz + (nz - vz) * tn, vy + (ny - vy) * tn);
  }
  shape.closePath();
  return shape;
}

// ---------------------------------------------------------------------------
// Side texture (windows, seams, handles, cladding) in profile space
// ---------------------------------------------------------------------------
function makeSideTexture(bp, colorHex) {
  const H = bp.silhouette.reduce((m, p) => Math.max(m, p[1]), 0) - bp.clearance;
  const W = 1024;
  const PH = Math.ceil(W * (H / bp.length));
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = PH;
  const ctx = canvas.getContext('2d');
  const X = (z) => ((z + bp.length / 2) / bp.length) * W;
  const Y = (h) => PH - (((h - bp.clearance) / H) * PH);

  // Paint with subtle vertical shading
  const grad = ctx.createLinearGradient(0, 0, 0, PH);
  grad.addColorStop(0, shade(colorHex, 1.08));
  grad.addColorStop(0.55, css(colorHex));
  grad.addColorStop(1, shade(colorHex, 0.7));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, PH);

  // Lower cladding band for the crossovers
  if (bp.cladding) {
    ctx.fillStyle = CLAD;
    ctx.fillRect(0, Y(bp.clearance + 0.24), W, PH);
  }

  // Dark wheel-arch surrounds (thick flares on cladded cars)
  ctx.strokeStyle = bp.cladding ? CLAD : 'rgba(0,0,0,0.45)';
  ctx.lineWidth = bp.cladding ? PH * 0.09 : PH * 0.025;
  for (const axle of [bp.axleF, bp.axleR]) {
    ctx.beginPath();
    ctx.arc(X(axle), Y(bp.clearance), (bp.archR / bp.length) * W, Math.PI, 0, false);
    ctx.stroke();
  }

  // Side glass
  for (const poly of bp.windows) {
    ctx.beginPath();
    poly.forEach(([z, h], i) => (i ? ctx.lineTo(X(z), Y(h)) : ctx.moveTo(X(z), Y(h))));
    ctx.closePath();
    const g = ctx.createLinearGradient(0, Y(1.5), 0, Y(bp.belt));
    g.addColorStop(0, '#31414f');
    g.addColorStop(1, '#0c141c');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#0a0d10';
    ctx.lineWidth = 5;
    ctx.stroke();
  }

  // Door shutlines
  ctx.strokeStyle = 'rgba(0,0,0,0.38)';
  ctx.lineWidth = 2;
  for (const z of bp.seams) {
    ctx.beginPath();
    ctx.moveTo(X(z), Y(bp.belt + 0.02));
    ctx.lineTo(X(z), Y(bp.clearance + (bp.cladding ? 0.26 : 0.06)));
    ctx.stroke();
  }

  // Door handles
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  for (const z of bp.handles) {
    const y = Y(bp.belt - 0.06);
    ctx.fillRect(X(z) - 14, y, 28, 7);
  }

  // Body-side trim strip (90s rub strips)
  if (bp.trim) {
    ctx.fillStyle = 'rgba(10,10,12,0.8)';
    ctx.fillRect(0, Y(bp.trim), W, Math.max(4, PH * 0.02));
  }

  // Grey bumper end caps wrapping around from the fascias
  const hBumpF = bp.silhouette[0][1];
  const hBumpR = bp.silhouette[bp.silhouette.length - 1][1];
  if (bp.front.bumper === 'grey') {
    ctx.fillStyle = '#8f9296';
    ctx.fillRect(X(bp.length / 2 - 0.22), Y(hBumpF + 0.02), W, PH);
    ctx.fillRect(0, Y(hBumpR + 0.02), X(-bp.length / 2 + 0.24), PH);
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(X(bp.length / 2 - 0.22), Y(hBumpF - 0.01), W, Math.max(5, PH * 0.026));
    ctx.fillRect(0, Y(hBumpR - 0.01), X(-bp.length / 2 + 0.24), Math.max(5, PH * 0.026));
  }

  // Wraparound lamps at fascia-light height: indicator front, taillight rear
  const modern = !['rect', 'oval'].includes(bp.front.lights);
  const hLampF = bp.silhouette[1][1] - 0.055;
  const hLampR = bp.silhouette[bp.silhouette.length - 2][1] - 0.055;
  const lampH = (0.09 / (H)) * PH;
  ctx.fillStyle = modern ? '#aeb9c2' : '#d78a2c';
  ctx.fillRect(X(bp.length / 2 - 0.14), Y(hLampF), W, lampH * (modern ? 0.7 : 1));
  ctx.fillStyle = '#8c1016';
  ctx.fillRect(0, Y(hLampR), X(-bp.length / 2 + 0.16), lampH);

  // Rocker shadow
  if (!bp.cladding) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, Y(bp.clearance + 0.09), W, PH);
  }

  return { tex: canvasTexture(canvas), H };
}

// ---------------------------------------------------------------------------
// Fascia textures (front grille/lights, rear lights) per car style
// ---------------------------------------------------------------------------
function drawBadge(ctx, kind, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'mmc') {
    ctx.fillStyle = '#c8102e';
    for (const a of [0, 1, 2]) {
      ctx.save();
      ctx.rotate((a * 2 * Math.PI) / 3);
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.5, 0);
      ctx.lineTo(0, s * 0.18);
      ctx.lineTo(-s * 0.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else if (kind === 'toyota') {
    ctx.strokeStyle = '#d9dde0';
    ctx.lineWidth = s * 0.22;
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 1.35, s * 0.85, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.55, s * 0.85, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // subaru: blue oval with star cluster
    ctx.fillStyle = '#123a8c';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 1.5, s * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9ced4';
    ctx.lineWidth = s * 0.12;
    ctx.stroke();
    ctx.fillStyle = '#e8ecf0';
    const stars = [[-0.8, 0], [-0.35, -0.3], [-0.35, 0.3], [0.25, -0.15], [0.25, 0.15], [0.85, 0]];
    for (const [sx, sy] of stars) {
      ctx.beginPath();
      ctx.arc(sx * s, sy * s, s * 0.13, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawPlate(ctx, x, y, w, h, text) {
  ctx.fillStyle = '#e9eaec';
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = '#1a1a1a';
  ctx.font = `bold ${Math.floor(h * 0.68)}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

function makeFrontTexture(bp, colorHex, plateText) {
  const W = 1024;
  const H = 360;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const f = bp.front;

  ctx.fillStyle = css(colorHex);
  ctx.fillRect(0, 0, W, H);
  if (f.bumper === 'clad') {
    ctx.fillStyle = CLAD;
    ctx.fillRect(0, H * 0.42, W, H);
  } else if (f.bumper === 'grey') {
    ctx.fillStyle = '#8f9296';
    ctx.fillRect(0, H * 0.52, W, H * 0.34);
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(0, H * 0.66, W, H * 0.07);
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, H * 0.86, W, H);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0, H * 0.55, W, H * 0.05); // bumper seam
  }

  const lightY = H * 0.22;
  const lampGrad = (x, w) => {
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, '#dfe6ea');
    g.addColorStop(0.6, '#b9c4cc');
    g.addColorStop(1, '#8fa0ab');
    return g;
  };

  if (f.lights === 'rect') {
    for (const s of [-1, 1]) {
      const x = W / 2 + s * W * 0.335 - W * 0.115;
      ctx.fillStyle = lampGrad(x, W * 0.23);
      ctx.fillRect(x, lightY - 26, W * 0.23, 62);
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 5;
      ctx.strokeRect(x, lightY - 26, W * 0.23, 62);
      ctx.fillStyle = '#e2952f'; // indicator corner
      ctx.fillRect(s > 0 ? x + W * 0.23 - 26 : x, lightY - 26, 26, 62);
    }
  } else if (f.lights === 'oval') {
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(W / 2 + s * W * 0.33, lightY + 6);
      ctx.beginPath();
      ctx.ellipse(0, 0, W * 0.115, 40, s * -0.12, 0, Math.PI * 2);
      ctx.fillStyle = lampGrad(-W * 0.1, W * 0.2);
      ctx.fill();
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
    }
  } else if (f.lights === 'quad') {
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(W / 2 + s * W * 0.32, lightY);
      ctx.beginPath();
      ctx.moveTo(-s * W * 0.13, -30);
      ctx.lineTo(s * W * 0.115, -34);
      ctx.lineTo(s * W * 0.125, 30);
      ctx.lineTo(-s * W * 0.1, 34);
      ctx.closePath();
      ctx.fillStyle = lampGrad(-W * 0.12, W * 0.24);
      ctx.fill();
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(40,40,40,0.6)'; // quad split line
      ctx.beginPath();
      ctx.moveTo(0, -32);
      ctx.lineTo(0, 32);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // 'swept' and 'slim': angled units sweeping toward the sides
    const hh = f.lights === 'slim' ? 22 : 32;
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(W / 2 + s * W * 0.335, lightY);
      ctx.beginPath();
      ctx.moveTo(-s * W * 0.145, -hh * 0.5);
      ctx.lineTo(s * W * 0.13, -hh);
      ctx.lineTo(s * W * 0.145, hh * 0.6);
      ctx.lineTo(-s * W * 0.1, hh);
      ctx.closePath();
      ctx.fillStyle = lampGrad(-W * 0.13, W * 0.26);
      ctx.fill();
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Grille
  const gy = lightY;
  if (f.grille === 'slats') {
    ctx.fillStyle = '#17181a';
    ctx.fillRect(W * 0.315, gy - 22, W * 0.37, 50);
    ctx.strokeStyle = '#9aa0a6';
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(W * 0.32, gy - 12 + i * 16);
      ctx.lineTo(W * 0.685, gy - 12 + i * 16);
      ctx.stroke();
    }
    drawBadge(ctx, f.badge, W / 2, gy + 2, 16);
  } else if (f.grille === 'slot') {
    ctx.fillStyle = '#17181a';
    ctx.fillRect(W * 0.4, gy + 4, W * 0.2, 22);
    drawBadge(ctx, f.badge, W / 2, gy - 18, 15);
  } else if (f.grille === 'split') {
    ctx.fillStyle = '#17181a';
    for (const s of [-1, 1]) {
      ctx.fillRect(W / 2 + s * W * 0.105 - W * 0.075, gy - 20, W * 0.15, 46);
    }
    ctx.strokeStyle = '#b9bfc5';
    ctx.lineWidth = 4;
    for (const s of [-1, 1]) {
      ctx.strokeRect(W / 2 + s * W * 0.105 - W * 0.075, gy - 20, W * 0.15, 46);
    }
    drawBadge(ctx, f.badge, W / 2, gy + 3, 15);
  } else {
    // 'wing', 'hex', 'hexbig': trapezoid grille, chrome frame, centre badge
    const gw = f.grille === 'hexbig' ? W * 0.2 : W * 0.16;
    const gh = f.grille === 'hexbig' ? 66 : 48;
    ctx.beginPath();
    ctx.moveTo(W / 2 - gw, gy - gh / 2);
    ctx.lineTo(W / 2 + gw, gy - gh / 2);
    ctx.lineTo(W / 2 + gw * 0.82, gy + gh / 2);
    ctx.lineTo(W / 2 - gw * 0.82, gy + gh / 2);
    ctx.closePath();
    ctx.fillStyle = '#17181a';
    ctx.fill();
    ctx.strokeStyle = '#b9bfc5';
    ctx.lineWidth = 5;
    ctx.stroke();
    if (f.grille === 'wing') {
      ctx.strokeStyle = '#d5dade';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(W / 2 - gw * 0.9, gy);
      ctx.lineTo(W / 2 + gw * 0.9, gy);
      ctx.stroke();
    }
    drawBadge(ctx, f.badge, W / 2, gy, 15);
  }

  // Fog lights on cladded bumpers
  if (f.bumper === 'clad') {
    ctx.fillStyle = '#101112';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(W / 2 + s * W * 0.36, H * 0.62, 20, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Lower air intake + number plate
  ctx.fillStyle = 'rgba(10,10,10,0.75)';
  ctx.fillRect(W * 0.38, H * 0.72, W * 0.24, H * 0.14);
  drawPlate(ctx, W / 2, H * 0.62, W * 0.17, H * 0.13, plateText);

  return canvasTexture(canvas);
}

function makeRearTexture(bp, colorHex, plateText) {
  const W = 1024;
  const H = 360;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const r = bp.rear;

  ctx.fillStyle = css(colorHex);
  ctx.fillRect(0, 0, W, H);
  if (bp.cladding) {
    ctx.fillStyle = CLAD;
    ctx.fillRect(0, H * 0.55, W, H);
  } else {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, H * 0.8, W, H);
  }

  const lampFill = (x, w) => {
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, '#a01018');
    g.addColorStop(0.65, '#7c0c12');
    g.addColorStop(1, '#5d090e');
    return g;
  };
  const ly = H * 0.24;

  if (r.style === 'band90') {
    // near-full-width lamp band, amber outboard segments
    ctx.fillStyle = lampFill(W * 0.09, W * 0.82);
    ctx.fillRect(W * 0.09, ly - 28, W * 0.82, 60);
    ctx.strokeStyle = '#1c1c1c';
    ctx.lineWidth = 5;
    ctx.strokeRect(W * 0.09, ly - 28, W * 0.82, 60);
    ctx.fillStyle = '#d78a2c';
    ctx.fillRect(W * 0.09, ly - 28, 40, 60);
    ctx.fillRect(W * 0.91 - 40, ly - 28, 40, 60);
    ctx.fillStyle = '#e6e8ea';
    ctx.fillRect(W * 0.40, ly - 28, 30, 60);
    ctx.fillRect(W * 0.60 - 30, ly - 28, 30, 60);
  } else if (r.style === 'hatch90') {
    for (const s of [-1, 1]) {
      const x = W / 2 + s * W * 0.36 - W * 0.075;
      ctx.fillStyle = lampFill(x, W * 0.15);
      ctx.fillRect(x, ly - 34, W * 0.15, 84);
      ctx.strokeStyle = '#1c1c1c';
      ctx.lineWidth = 5;
      ctx.strokeRect(x, ly - 34, W * 0.15, 84);
      ctx.fillStyle = '#d78a2c';
      ctx.fillRect(x, ly + 18, W * 0.15, 24);
    }
  } else if (r.style === 'wagon') {
    for (const s of [-1, 1]) {
      const x = W / 2 + s * W * 0.385 - W * 0.06;
      ctx.fillStyle = lampFill(x, W * 0.12);
      ctx.fillRect(x, ly - 34, W * 0.12, 100);
      ctx.strokeStyle = '#1c1c1c';
      ctx.lineWidth = 5;
      ctx.strokeRect(x, ly - 34, W * 0.12, 100);
      ctx.fillStyle = '#e6e8ea';
      ctx.fillRect(x + (s > 0 ? 0 : W * 0.06), ly + 30, W * 0.06, 36);
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; // tailgate seam
    ctx.strokeRect(W * 0.2, ly - 40, W * 0.6, H * 0.5);
  } else {
    // 'modern': swept LED-look units pointing inward
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(W / 2 + s * W * 0.36, ly);
      ctx.beginPath();
      ctx.moveTo(-s * W * 0.14, -20);
      ctx.lineTo(s * W * 0.12, -30);
      ctx.lineTo(s * W * 0.13, 26);
      ctx.lineTo(-s * W * 0.06, 20);
      ctx.closePath();
      ctx.fillStyle = lampFill(-W * 0.12, W * 0.24);
      ctx.fill();
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();
    }
  }

  drawBadge(ctx, r.badge, W / 2, ly - 4, 13);
  drawPlate(ctx, W / 2, H * 0.62, W * 0.17, H * 0.13, plateText);
  return canvasTexture(canvas);
}

// ---------------------------------------------------------------------------
// Wheels
// ---------------------------------------------------------------------------
const rimTextures = {};
function getRimTexture(kind) {
  if (rimTextures[kind]) return rimTextures[kind];
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#101010';
  ctx.fillRect(0, 0, S, S);
  ctx.translate(S / 2, S / 2);
  if (kind === 'steel') {
    ctx.fillStyle = '#b7babd';
    ctx.beginPath();
    ctx.arc(0, 0, S * 0.33, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7e8184';
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * S * 0.2, Math.sin(a) * S * 0.2, S * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#9a9da0';
    ctx.beginPath();
    ctx.arc(0, 0, S * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#c3c7cb';
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i / 5) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(-S * 0.045, 0);
      ctx.lineTo(-S * 0.028, -S * 0.36);
      ctx.lineTo(S * 0.028, -S * 0.36);
      ctx.lineTo(S * 0.045, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, S * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c3c7cb';
    ctx.lineWidth = S * 0.03;
    ctx.beginPath();
    ctx.arc(0, 0, S * 0.36, 0, Math.PI * 2);
    ctx.stroke();
  }
  rimTextures[kind] = canvasTexture(canvas);
  return rimTextures[kind];
}

function addWheel(group, bp, x, z, steer = 0) {
  const wheel = new THREE.Group();
  wheel.position.set(x, bp.wheelR, z);
  wheel.rotation.y = steer;

  const tyre = new THREE.Mesh(
    new THREE.CylinderGeometry(bp.wheelR, bp.wheelR, 0.24, 24),
    tyreMat,
  );
  tyre.rotation.z = Math.PI / 2;
  tyre.castShadow = true;
  wheel.add(tyre);

  const face = new THREE.Mesh(
    new THREE.CircleGeometry(bp.wheelR * 0.72, 24),
    new THREE.MeshStandardMaterial({
      map: getRimTexture(bp.rim), roughness: 0.35, metalness: 0.7,
    }),
  );
  face.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2;
  face.position.x = x > 0 ? 0.125 : -0.125;
  wheel.add(face);

  group.add(wheel);
}

// ---------------------------------------------------------------------------
// Glass / fascia quads placed on silhouette segments
// ---------------------------------------------------------------------------
// Places a plane spanning segment [top, base] (profile [z, heightAboveGround]
// points), facing forward (+z) if facing > 0, rearward if < 0. The plane is
// oriented with an exact basis (across, along-segment, outward-normal) and
// pushed out slightly along the normal to avoid z-fighting with the body.
function segmentQuad(bp, top, base, width, material, facing, offset = 0.02) {
  const [zT, hT] = top;
  const [zB, hB] = base;
  const dy = hT - hB;
  const dz = zT - zB;
  const len = Math.hypot(dy, dz);
  const d = new THREE.Vector3(0, dy, dz).normalize();
  const n = (facing > 0
    ? new THREE.Vector3(0, -dz, dy)
    : new THREE.Vector3(0, dz, -dy)).normalize();
  const xAxis = new THREE.Vector3(facing > 0 ? 1 : -1, 0, 0);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(width, len), material);
  quad.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAxis, d, n));
  // Group origin is at ground level, so profile heights are world heights
  quad.position.set(0, (hT + hB) / 2 + n.y * offset, (zT + zB) / 2 + n.z * offset);
  return quad;
}

// The nose/tail profile is two segments (upper face + bumper face). Split the
// fascia texture at the kink height and drape one quad over each segment.
function addFascia(group, bp, points, width, texture, facing) {
  const hTop = points[0][1];
  const hBase = points[points.length - 1][1];
  for (let i = 0; i < points.length - 1; i++) {
    const top = points[i];
    const base = points[i + 1];
    const v1 = (top[1] - hBase) / (hTop - hBase);
    const v0 = (base[1] - hBase) / (hTop - hBase);
    const tex = texture.clone();
    tex.offset.set(0, v0);
    tex.repeat.set(1, v1 - v0);
    tex.needsUpdate = true;
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.3 });
    group.add(segmentQuad(bp, top, base, width, mat, facing));
  }
}

// ---------------------------------------------------------------------------
// Main builder
// ---------------------------------------------------------------------------
export function buildCar(car) {
  const bp = BLUEPRINTS[car.id] || BLUEPRINTS[BODY_FALLBACK[car.bodyType] || 'lancer-1993'];
  const group = new THREE.Group();
  const plateText = String(car.year);

  const paintMat = new THREE.MeshStandardMaterial({
    color: car.colorHex, roughness: 0.3, metalness: 0.5,
  });

  // Body: extruded side profile. Material 0 = the two textured side faces,
  // material 1 = the swept band (roof, bonnet, nose, tail) in plain paint.
  const side = makeSideTexture(bp, car.colorHex);
  side.tex.repeat.set(1 / bp.length, 1 / side.H);
  side.tex.offset.set(0.5, 0);
  const sideMat = new THREE.MeshStandardMaterial({
    map: side.tex, roughness: 0.3, metalness: 0.5,
  });
  const bodyW = bp.width * 0.94;
  const geo = new THREE.ExtrudeGeometry(buildBodyShape(bp), {
    depth: bodyW, bevelEnabled: false,
  });
  geo.translate(0, 0, -bodyW / 2);
  const body = new THREE.Mesh(geo, [sideMat, paintMat]);
  body.rotation.y = -Math.PI / 2; // profile x-axis becomes car z (forward)
  body.position.y = bp.clearance;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Windscreen + rear glass (textured: tint, wipers, defroster lines)
  group.add(segmentQuad(
    bp, bp.windscreen[0], bp.windscreen[1], bp.width * 0.86,
    makeGlassTexture('front', true), 1,
  ));
  group.add(segmentQuad(
    bp, bp.rearGlass[0], bp.rearGlass[1], bp.width * 0.86,
    makeGlassTexture('rear', !!bp.rearWiper), -1,
  ));

  // Front / rear fascias draped over the nose and tail profile segments
  const sil = bp.silhouette;
  addFascia(
    group, bp,
    [sil[1], sil[0], [bp.length / 2, bp.clearance + 0.02]],
    bp.width * 0.97, makeFrontTexture(bp, car.colorHex, plateText), 1,
  );
  addFascia(
    group, bp,
    [sil[sil.length - 2], sil[sil.length - 1], [-bp.length / 2, bp.clearance + 0.02]],
    bp.width * 0.97, makeRearTexture(bp, car.colorHex, plateText), -1,
  );

  // Dark wheel-well filler so you can't see through the arch cutouts
  for (const axle of [bp.axleF, bp.axleR]) {
    const well = new THREE.Mesh(
      new THREE.CylinderGeometry(bp.archR - 0.01, bp.archR - 0.01, bp.width * 0.86, 16),
      wheelWellMat,
    );
    well.rotation.z = Math.PI / 2;
    well.position.set(0, bp.clearance, axle);
    group.add(well);
  }

  // Wheels — fronts turned slightly for a showroom pose
  const wx = bp.width / 2 - 0.12;
  addWheel(group, bp, wx, bp.axleF, 0.16);
  addWheel(group, bp, -wx, bp.axleF, 0.16);
  addWheel(group, bp, wx, bp.axleR);
  addWheel(group, bp, -wx, bp.axleR);

  // Mirrors at the windscreen base
  for (const s of [-1, 1]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.16), paintMat);
    mirror.position.set(s * (bp.width / 2 + 0.05), bp.belt + 0.04, bp.windscreen[1][0] - 0.05);
    group.add(mirror);
  }

  // Exhaust
  const pipeGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.14, 10);
  const pipeXs = car.twinExhaust ? [-0.62, -0.46, 0.46, 0.62] : [-0.5];
  for (const px of pipeXs) {
    const pipe = new THREE.Mesh(pipeGeo, chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(px, bp.clearance - 0.04, -(bp.length / 2 + 0.02));
    group.add(pipe);
  }

  // Roof rails / crossbars along the flat part of the roof
  const roofPts = bp.silhouette.filter(([, h]) => h > bp.belt + 0.3);
  const roofH = Math.max(...roofPts.map(([, h]) => h)) - bp.clearance;
  const roofZs = roofPts.map(([z]) => z);
  const railLen = (Math.max(...roofZs) - Math.min(...roofZs)) * 0.8;
  const railZ = (Math.max(...roofZs) + Math.min(...roofZs)) / 2;
  if (bp.rails || car.roofRails || car.roofRacks) {
    for (const s of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, railLen), chromeMat);
      rail.position.set(s * bp.width * 0.33, roofH + 0.05, railZ);
      group.add(rail);
    }
  }
  if (car.roofRacks) {
    for (const s of [-1, 1]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(bp.width * 0.72, 0.05, 0.08), claddingMat);
      bar.position.set(0, roofH + 0.1, railZ + s * railLen * 0.32);
      group.add(bar);
    }
  }

  // Tail spoiler at the top of the rear glass (wagons / crossovers)
  if (bp.spoiler) {
    const [spZ, spH] = bp.rearGlass[0];
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(bp.width * 0.78, 0.045, 0.3), paintMat);
    spoiler.position.set(0, spH + 0.02, spZ - 0.08);
    spoiler.rotation.x = -0.12;
    group.add(spoiler);
  }

  // Whip antenna on the front wing (90s cars)
  if (bp.antenna) {
    const antenna = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.55, 6),
      claddingMat,
    );
    antenna.position.set(
      bp.width / 2 - 0.12,
      bp.silhouette[2][1] + 0.24,
      bp.windscreen[1][0] + 0.18,
    );
    antenna.rotation.x = -0.22;
    group.add(antenna);
  }

  group.userData.car = car;
  group.userData.length = bp.length;
  return group;
}

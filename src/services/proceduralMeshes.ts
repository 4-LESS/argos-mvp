import type { Triangle, Vec3 } from "./stlParser";

export type SectionSceneId = "hero" | "cotizador" | "nodos" | "makers";
export type HeroExtraId = "hero" | "turbine" | "gyro" | "ribbon";

export interface ScenePalette {
  base: [number, number, number];
  hi: [number, number, number];
  edge: string;
  edgeHi: string;
}

export interface ScenePreset {
  id: string;
  tris: Triangle[];
  palette: ScenePalette;
  anchorX: number;
  scale: number;
}

function norm(tris: Triangle[]): Triangle[] {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const t of tris) {
    for (const [x, y, z] of t) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
  }
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, cz = (minZ + maxZ) / 2;
  const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 0.001);
  const s = 1.95 / span;
  return tris.map((t) => [
    [(t[0][0] - cx) * s, (t[0][1] - cy) * s, (t[0][2] - cz) * s],
    [(t[1][0] - cx) * s, (t[1][1] - cy) * s, (t[1][2] - cz) * s],
    [(t[2][0] - cx) * s, (t[2][1] - cy) * s, (t[2][2] - cz) * s],
  ]);
}

function add(a: Vec3, b: Vec3): Vec3 { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function sub(a: Vec3, b: Vec3): Vec3 { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function mul(a: Vec3, s: number): Vec3 { return [a[0] * s, a[1] * s, a[2] * s]; }
function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function unit(a: Vec3): Vec3 {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

// --- HERO MODELOS ---

// 1. Torus Knot escultórico
function buildTorusKnot(p = 2, q = 3, segU = 72, segV = 14, tube = 0.28): Triangle[] {
  const center = (u: number): Vec3 => {
    const r = 0.85 + 0.36 * Math.cos(q * u);
    return [r * Math.cos(p * u), r * Math.sin(p * u), 0.42 * Math.sin(q * u)];
  };
  const ring: Vec3[][] = [];
  for (let i = 0; i < segU; i++) {
    const u = (i / segU) * Math.PI * 2;
    const c = center(u);
    const t = unit(sub(center(u + 0.01), c));
    const n = unit(cross(t, [0, 0, 1]));
    const b = unit(cross(t, n));
    const pts: Vec3[] = [];
    for (let j = 0; j < segV; j++) {
      const v = (j / segV) * Math.PI * 2;
      pts.push(add(c, add(mul(n, Math.cos(v) * tube), mul(b, Math.sin(v) * tube))));
    }
    ring.push(pts);
  }
  const tris: Triangle[] = [];
  for (let i = 0; i < segU; i++) {
    const ni = (i + 1) % segU;
    for (let j = 0; j < segV; j++) {
      const nj = (j + 1) % segV;
      tris.push([ring[i][j], ring[ni][j], ring[ni][nj]], [ring[i][j], ring[ni][nj], ring[i][nj]]);
    }
  }
  return norm(tris);
}

// 2. Turbina / Engranaje helicoidal torcido
function buildHelicalTurbine(teeth = 14, slices = 8): Triangle[] {
  const tris: Triangle[] = [];
  const steps = teeth * 4;
  const h = 0.82;
  const ringAt = (y: number, twist: number): [number, number][] => {
    const pts: [number, number][] = [];
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2 + twist;
      const m = i % 4;
      const r = m === 1 || m === 2 ? 1.0 : 0.78;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return pts;
  };
  for (let s = 0; s < slices; s++) {
    const y0 = -h / 2 + (s / slices) * h;
    const y1 = -h / 2 + ((s + 1) / slices) * h;
    const r0 = ringAt(y0, (s / slices) * 0.65);
    const r1 = ringAt(y1, ((s + 1) / slices) * 0.65);
    for (let i = 0; i < steps; i++) {
      const j = (i + 1) % steps;
      const a: Vec3 = [r0[i][0], y0, r0[i][1]];
      const b: Vec3 = [r0[j][0], y0, r0[j][1]];
      const c: Vec3 = [r1[j][0], y1, r1[j][1]];
      const d: Vec3 = [r1[i][0], y1, r1[i][1]];
      tris.push([a, b, c], [a, c, d]);
      if (s === 0) tris.push([[0, y0, 0], b, a]);
      if (s === slices - 1) tris.push([[0, y1, 0], d, c]);
    }
  }
  return norm(tris);
}

// 3. Giroscopio (dos anillos concéntricos inclinados + núcleo)
function buildTorusRing(R: number, r: number, segU: number, segV: number, tiltX: number, tiltZ: number): Triangle[] {
  const cx = Math.cos(tiltX), sx = Math.sin(tiltX);
  const cz = Math.cos(tiltZ), sz = Math.sin(tiltZ);
  const rot = (v: Vec3): Vec3 => {
    const y1 = v[1] * cx - v[2] * sx;
    const z1 = v[1] * sx + v[2] * cx;
    const x2 = v[0] * cz - y1 * sz;
    const y2 = v[0] * sz + y1 * cz;
    return [x2, y2, z1];
  };
  const grid: Vec3[][] = [];
  for (let i = 0; i < segU; i++) {
    const u = (i / segU) * Math.PI * 2;
    const cu = Math.cos(u), su = Math.sin(u);
    const pts: Vec3[] = [];
    for (let j = 0; j < segV; j++) {
      const v = (j / segV) * Math.PI * 2;
      const cv = Math.cos(v), sv = Math.sin(v);
      pts.push(rot([(R + r * cv) * cu, r * sv, (R + r * cv) * su]));
    }
    grid.push(pts);
  }
  const tris: Triangle[] = [];
  for (let i = 0; i < segU; i++) {
    const ni = (i + 1) % segU;
    for (let j = 0; j < segV; j++) {
      const nj = (j + 1) % segV;
      tris.push([grid[i][j], grid[ni][j], grid[ni][nj]], [grid[i][j], grid[ni][nj], grid[i][nj]]);
    }
  }
  return tris;
}

function buildGyro(): Triangle[] {
  return norm([
    ...buildTorusRing(1.0, 0.13, 44, 12, 0.35, 0.2),
    ...buildTorusRing(0.68, 0.11, 36, 10, -0.9, 0.55),
    ...buildTorusRing(0.32, 0.12, 24, 10, 1.2, -0.3),
  ]);
}

// 4. Cinta Möbius continua
function buildMobiusRibbon(segU = 64, width = 0.56): Triangle[] {
  const tris: Triangle[] = [];
  const pt = (u: number, w: number): Vec3 => {
    const a = u * Math.PI * 2;
    const half = a / 2;
    const r = 0.95 + w * Math.cos(half);
    return [r * Math.cos(a), w * Math.sin(half), r * Math.sin(a)];
  };
  for (let i = 0; i < segU; i++) {
    const u0 = i / segU;
    const u1 = (i + 1) / segU;
    const a = pt(u0, -width / 2);
    const b = pt(u1, -width / 2);
    const c = pt(u1, width / 2);
    const d = pt(u0, width / 2);
    tris.push([a, b, c], [a, c, d]);
    // Doble cara con pequeño offset visual
    tris.push([a, c, b], [a, d, c]);
  }
  return norm(tris);
}

// --- SECCIONES DE SCROLL ---

function buildLayeredPrism(sides = 6, layers = 9): Triangle[] {
  const tris: Triangle[] = [];
  const hTotal = 1.8;
  for (let l = 0; l < layers; l++) {
    const y0 = -hTotal / 2 + (l / layers) * hTotal;
    const y1 = -hTotal / 2 + ((l + 0.88) / layers) * hTotal;
    const twist0 = l * 0.24;
    const twist1 = (l + 0.88) * 0.24;
    const r0 = 0.72 + 0.16 * Math.sin((l / layers) * Math.PI);
    const r1 = 0.72 + 0.16 * Math.sin(((l + 0.88) / layers) * Math.PI);
    for (let i = 0; i < sides; i++) {
      const a0 = (i / sides) * Math.PI * 2 + twist0;
      const a1 = ((i + 1) / sides) * Math.PI * 2 + twist0;
      const b0 = (i / sides) * Math.PI * 2 + twist1;
      const b1 = ((i + 1) / sides) * Math.PI * 2 + twist1;
      const p0: Vec3 = [Math.cos(a0) * r0, y0, Math.sin(a0) * r0];
      const p1: Vec3 = [Math.cos(a1) * r0, y0, Math.sin(a1) * r0];
      const q0: Vec3 = [Math.cos(b0) * r1, y1, Math.sin(b0) * r1];
      const q1: Vec3 = [Math.cos(b1) * r1, y1, Math.sin(b1) * r1];
      tris.push([p0, p1, q1], [p0, q1, q0]);
      if (l === 0) tris.push([[0, y0, 0], p1, p0]);
      if (l === layers - 1) tris.push([[0, y1, 0], q0, q1]);
    }
  }
  return norm(tris);
}

function buildNetworkSphere(): Triangle[] {
  const t = (1 + Math.sqrt(5)) / 2;
  const rawV: Vec3[] = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map((v) => unit(v as Vec3));
  let faces: [number, number, number][] = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];
  const verts = [...rawV];
  const midCache = new Map<string, number>();
  const mid = (i: number, j: number) => {
    const key = i < j ? `${i}_${j}` : `${j}_${i}`;
    if (midCache.has(key)) return midCache.get(key)!;
    const m = unit(mul(add(verts[i], verts[j]), 0.5));
    const idx = verts.length;
    verts.push(m);
    midCache.set(key, idx);
    return idx;
  };
  const next: [number, number, number][] = [];
  for (const [a, b, c] of faces) {
    const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
    next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
  }
  faces = next;
  return norm(faces.map(([a, b, c]) => [verts[a], verts[b], verts[c]]));
}

function buildSpiralVase(segU = 36, segV = 24): Triangle[] {
  const tris: Triangle[] = [];
  const pt = (i: number, j: number): Vec3 => {
    const v = j / segV;
    const y = (v - 0.5) * 1.9;
    const a = (i / segU) * Math.PI * 2 + v * 1.4;
    const r = 0.55 + 0.24 * Math.sin(v * Math.PI) + 0.08 * Math.sin(a * 6);
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  };
  for (let j = 0; j < segV; j++) {
    for (let i = 0; i < segU; i++) {
      const ni = (i + 1) % segU;
      const a = pt(i, j), b = pt(ni, j), c = pt(ni, j + 1), d = pt(i, j + 1);
      tris.push([a, b, c], [a, c, d]);
    }
  }
  return norm(tris);
}

export const HERO_PRESETS: Record<HeroExtraId, ScenePreset> = {
  hero: {
    id: "hero",
    tris: buildTorusKnot(),
    palette: { base: [224, 79, 22], hi: [255, 196, 132], edge: "rgba(154,42,8,0.22)", edgeHi: "rgba(255,250,240,0.45)" },
    anchorX: 0.72,
    scale: 1.0,
  },
  turbine: {
    id: "turbine",
    tris: buildHelicalTurbine(),
    palette: { base: [30, 64, 175], hi: [147, 197, 253], edge: "rgba(23,37,84,0.24)", edgeHi: "rgba(255,255,255,0.45)" },
    anchorX: 0.72,
    scale: 0.96,
  },
  gyro: {
    id: "gyro",
    tris: buildGyro(),
    palette: { base: [15, 118, 110], hi: [153, 246, 228], edge: "rgba(17,94,89,0.26)", edgeHi: "rgba(255,255,255,0.48)" },
    anchorX: 0.72,
    scale: 1.02,
  },
  ribbon: {
    id: "ribbon",
    tris: buildMobiusRibbon(),
    palette: { base: [194, 65, 12], hi: [253, 186, 116], edge: "rgba(124,45,18,0.24)", edgeHi: "rgba(255,247,237,0.46)" },
    anchorX: 0.72,
    scale: 1.02,
  },
};

export const HERO_SEQUENCE: string[] = ["hero", "turbine", "gyro", "ribbon", "cotizador", "nodos", "makers"];

export const SCENE_PRESETS: Record<SectionSceneId, ScenePreset> = {
  hero: HERO_PRESETS.hero,
  cotizador: {
    id: "cotizador",
    tris: buildLayeredPrism(),
    palette: { base: [37, 99, 235], hi: [147, 197, 253], edge: "rgba(30,58,138,0.20)", edgeHi: "rgba(255,255,255,0.42)" },
    anchorX: 0.90,
    scale: 0.66,
  },
  nodos: {
    id: "nodos",
    tris: buildNetworkSphere(),
    palette: { base: [13, 148, 136], hi: [153, 246, 228], edge: "rgba(15,118,110,0.26)", edgeHi: "rgba(255,255,255,0.50)" },
    anchorX: 0.90,
    scale: 0.68,
  },
  makers: {
    id: "makers",
    tris: buildSpiralVase(),
    palette: { base: [234, 88, 12], hi: [253, 186, 116], edge: "rgba(154,52,18,0.22)", edgeHi: "rgba(255,247,237,0.45)" },
    anchorX: 0.90,
    scale: 0.72,
  },
};

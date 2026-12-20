export type Vec3 = [number, number, number];
export type Triangle = [Vec3, Vec3, Vec3];

export interface StlEstimate {
  grams: number;
  hours: number;
  cm3: number;
  tris: Triangle[];
}

export function estimateFromSTLBuffer(buf: ArrayBuffer): StlEstimate | null {
  try {
    if (buf.byteLength < 84) return null;
    const view = new DataView(buf);
    const triCount = view.getUint32(80, true);
    if (84 + triCount * 50 !== buf.byteLength) return null;

    let vol = 0;
    const step = Math.max(1, Math.floor(triCount / 900));
    const tris: Triangle[] = [];

    for (let i = 0; i < triCount; i++) {
      const off = 84 + i * 50 + 12;
      const x1 = view.getFloat32(off, true);
      const y1 = view.getFloat32(off + 4, true);
      const z1 = view.getFloat32(off + 8, true);
      const x2 = view.getFloat32(off + 12, true);
      const y2 = view.getFloat32(off + 16, true);
      const z2 = view.getFloat32(off + 20, true);
      const x3 = view.getFloat32(off + 24, true);
      const y3 = view.getFloat32(off + 28, true);
      const z3 = view.getFloat32(off + 32, true);

      vol +=
        (x1 * (y2 * z3 - y3 * z2) -
          y1 * (x2 * z3 - x3 * z2) +
          z1 * (x2 * y3 - x3 * y2)) /
        6.0;

      if (i % step === 0 && tris.length < 900) {
        tris.push([
          [x1, y1, z1],
          [x2, y2, z2],
          [x3, y3, z3],
        ]);
      }
    }

    const cm3 = Math.abs(vol) / 1000.0;
    if (!Number.isFinite(cm3) || cm3 <= 0) return null;

    const grams = Math.min(1000, Math.max(10, Math.round((cm3 * 1.24 * 0.45) / 5) * 5));
    const hours = Math.min(30, Math.max(0.5, Math.round((grams / 32) * 2) / 2));
    return { grams, hours, cm3: Math.round(cm3 * 10) / 10, tris };
  } catch {
    return null;
  }
}

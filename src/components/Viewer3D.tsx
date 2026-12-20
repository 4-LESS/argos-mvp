import { useEffect, useRef } from "react";
import { HERO_PRESETS, HERO_SEQUENCE, SCENE_PRESETS, type ScenePreset, type SectionSceneId } from "../services/proceduralMeshes";
import type { Triangle } from "../services/stlParser";

function normalizeSTL(rawTris: Triangle[]): Triangle[] {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const t of rawTris) {
    for (const [x, y, z] of t) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
    }
  }
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, cz = (minZ + maxZ) / 2;
  const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ, 0.001);
  const s = 1.95 / span;
  return rawTris.map((t) => [
    [(t[0][0] - cx) * s, (t[0][1] - cy) * s, (t[0][2] - cz) * s],
    [(t[1][0] - cx) * s, (t[1][1] - cy) * s, (t[1][2] - cz) * s],
    [(t[2][0] - cx) * s, (t[2][1] - cy) * s, (t[2][2] - cz) * s],
  ]);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpRGB(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

// Paleta continua y armónica para el fondo (sin saltos bruscos al scrollear rápido)
const BG_STOPS: {
  t: number;
  top: [number, number, number];
  mid: [number, number, number];
  bot: [number, number, number];
  glowA: [number, number, number];
  glowB: [number, number, number];
}[] = [
  { t: 0.0,  top: [255, 245, 235], mid: [248, 226, 205], bot: [241, 239, 233], glowA: [224, 79, 22],  glowB: [245, 158, 11] },
  { t: 0.35, top: [248, 244, 239], mid: [239, 238, 234], bot: [242, 236, 229], glowA: [217, 119, 6],  glowB: [59, 130, 246] },
  { t: 0.68, top: [240, 247, 245], mid: [233, 242, 240], bot: [244, 241, 235], glowA: [13, 148, 136], glowB: [224, 79, 22] },
  { t: 1.0,  top: [255, 243, 232], mid: [249, 224, 200], bot: [244, 239, 234], glowA: [234, 88, 12],  glowB: [245, 158, 11] },
];

function sampleBg(p: number) {
  const clamped = Math.max(0, Math.min(1, p));
  let i = 0;
  while (i < BG_STOPS.length - 2 && clamped > BG_STOPS[i + 1].t) i++;
  const a = BG_STOPS[i], b = BG_STOPS[i + 1];
  const local = (clamped - a.t) / Math.max(0.0001, b.t - a.t);
  return {
    top: lerpRGB(a.top, b.top, local),
    mid: lerpRGB(a.mid, b.mid, local),
    bot: lerpRGB(a.bot, b.bot, local),
    glowA: lerpRGB(a.glowA, b.glowA, local),
    glowB: lerpRGB(a.glowB, b.glowB, local),
  };
}

interface Viewer3DProps {
  activeSection: SectionSceneId;
  customMesh: Triangle[] | null;
  backdropRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Fondo continuo + escenario 3D que se "construye" capa por capa al scrollear.
 * Interpolación continua por requestAnimationFrame para evitar saltos bruscos.
 */
export function Viewer3D({ activeSection, customMesh, backdropRef }: Viewer3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sectionRef = useRef<SectionSceneId>(activeSection);
  const customRef = useRef<Triangle[] | null>(null);

  useEffect(() => {
    sectionRef.current = activeSection;
  }, [activeSection]);

  useEffect(() => {
    customRef.current = customMesh && customMesh.length > 0 ? normalizeSTL(customMesh) : null;
  }, [customMesh]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rotX = -0.34;
    let rotY = 0.25;
    let smoothScroll = 0;
    let curX = SCENE_PRESETS.hero.anchorX;
    let curScale = SCENE_PRESETS.hero.scale;
    let curBase: [number, number, number] = [...SCENE_PRESETS.hero.palette.base];
    let curHi: [number, number, number] = [...SCENE_PRESETS.hero.palette.hi];
    let shownId = "hero";
    let buildProgress = 1; // 0 = base, 1 = pieza completa impresa
    let targetBuild = 1;
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Scroll suavizado continuamente (elimina saltos al scrollear rápido)
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
      const rawScroll = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      smoothScroll = lerp(smoothScroll, rawScroll, 0.065);

      // Actualiza el degradado de fondo en tiempo real de forma continua
      const bg = sampleBg(smoothScroll);
      if (backdropRef.current) {
        const gA = `rgba(${Math.round(bg.glowA[0])},${Math.round(bg.glowA[1])},${Math.round(bg.glowA[2])},0.28)`;
        const gB = `rgba(${Math.round(bg.glowB[0])},${Math.round(bg.glowB[1])},${Math.round(bg.glowB[2])},0.16)`;
        const top = `rgb(${Math.round(bg.top[0])},${Math.round(bg.top[1])},${Math.round(bg.top[2])})`;
        const mid = `rgb(${Math.round(bg.mid[0])},${Math.round(bg.mid[1])},${Math.round(bg.mid[2])})`;
        const bot = `rgb(${Math.round(bg.bot[0])},${Math.round(bg.bot[1])},${Math.round(bg.bot[2])})`;
        const gx = Math.round(lerp(78, 20, smoothScroll));
        const gy = Math.round(lerp(18, 62, smoothScroll));
        backdropRef.current.style.background =
          `radial-gradient(62% 55% at ${gx}% ${gy}%, ${gA}, transparent 70%), ` +
          `radial-gradient(54% 48% at ${100 - gx}% ${Math.min(88, 100 - gy)}%, ${gB}, transparent 72%), ` +
          `linear-gradient(160deg, ${top} 0%, ${mid} 50%, ${bot} 100%)`;
      }

      const getPresetById = (id: string): ScenePreset => {
        if (id in HERO_PRESETS) return HERO_PRESETS[id as keyof typeof HERO_PRESETS];
        return SCENE_PRESETS[id as SectionSceneId] ?? SCENE_PRESETS.hero;
      };

      // En el Hero alterna figuras exclusivas (torus, turbina helicoidal, giroscopio, cinta Möbius)
      const target = SCENE_PRESETS[sectionRef.current];
      const useCustom = sectionRef.current === "cotizador" && customRef.current !== null;
      const desiredId =
        sectionRef.current === "hero"
          ? HERO_SEQUENCE[Math.floor(performance.now() / 5800) % HERO_SEQUENCE.length]
          : target.id;
      const desiredPreset = getPresetById(desiredId);

      // Efecto "impresión 3D capa por capa": al cambiar de figura, baja a 0 y se imprime hacia arriba
      if (shownId !== desiredId) {
        targetBuild = 0;
        buildProgress = lerp(buildProgress, 0, 0.14);
        if (buildProgress < 0.06) {
          shownId = desiredId;
          targetBuild = 1;
        }
      } else {
        targetBuild = 1;
        buildProgress = lerp(buildProgress, targetBuild, 0.055);
      }

      const shownPreset = getPresetById(shownId);
      const tris = useCustom ? customRef.current! : shownPreset.tris;
      const mobile = w < 900;
      const targetX = mobile ? 0.5 : (sectionRef.current === "hero" ? 0.73 : target.anchorX);
      const targetScale = mobile
        ? (sectionRef.current === "hero" ? 0.82 : target.scale * 0.68)
        : (sectionRef.current === "hero" ? 1.38 : target.scale);

      curX = lerp(curX, targetX, 0.05);
      curScale = lerp(curScale, targetScale, 0.05);
      curBase = lerpRGB(curBase, desiredPreset.palette.base, 0.04);
      curHi = lerpRGB(curHi, desiredPreset.palette.hi, 0.04);

      rotY += 0.0045;
      const rx = rotX + Math.sin(smoothScroll * Math.PI * 2) * 0.28;
      const ry = rotY + smoothScroll * 2.1;

      const cy = Math.cos(ry), sy = Math.sin(ry);
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const focal = Math.min(w, h) * 0.85 * curScale;
      const centerX = w * curX;
      const centerY = h * (mobile ? 0.52 : 0.5);

      // Plano de corte "Z de impresión": de -1.1 (base) a +1.1 (tope)
      const printCutY = lerp(-1.12, 1.15, buildProgress);

      const project = ([x, y, z]: [number, number, number]) => {
        const x1 = x * cy - z * sy;
        const z1 = x * sy + z * cy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        const dist = 3.9;
        const f = focal / (dist + z2);
        return [centerX + x1 * f, centerY - y2 * f, z2, x1, y2, z2] as const;
      };

      const faces: {
        p0: ReturnType<typeof project>;
        p1: ReturnType<typeof project>;
        p2: ReturnType<typeof project>;
        depth: number;
        light: number;
        atNozzle: boolean;
      }[] = [];

      for (let i = 0; i < tris.length; i++) {
        const t = tris[i];
        const avgY = (t[0][1] + t[1][1] + t[2][1]) / 3;
        if (avgY > printCutY) continue; // Aún no se ha "impreso" esta capa

        const p0 = project(t[0]);
        const p1 = project(t[1]);
        const p2 = project(t[2]);
        const ux = p1[3] - p0[3], uy = p1[4] - p0[4], uz = p1[5] - p0[5];
        const vx = p2[3] - p0[3], vy = p2[4] - p0[4], vz = p2[5] - p0[5];
        const nx = uy * vz - uz * vy;
        const ny = uz * vx - ux * vz;
        const nz = ux * vy - uy * vx;
        const len = Math.hypot(nx, ny, nz) || 1;
        const light = Math.max(0, Math.min(1, ((nx * 0.45 + ny * 0.6 + nz * -0.66) / len) * 0.55 + 0.5));
        const atNozzle = buildProgress < 0.96 && avgY > printCutY - 0.14;
        faces.push({ p0, p1, p2, depth: (p0[2] + p1[2] + p2[2]) / 3, light, atNozzle });
      }
      faces.sort((a, b) => b.depth - a.depth);

      const alphaBase = sectionRef.current === "hero" ? 0.92 : 0.22;
      ctx.save();
      for (const f of faces) {
        if (f.atNozzle) {
          // Resalte sutil de la capa activa siendo extruida
          ctx.fillStyle = `rgba(224, 79, 22, ${Math.min(0.95, alphaBase + 0.25)})`;
          ctx.strokeStyle = "rgba(255, 240, 225, 0.78)";
        } else {
          const lt = f.light;
          const r = Math.round(curBase[0] + (curHi[0] - curBase[0]) * lt);
          const g = Math.round(curBase[1] + (curHi[1] - curBase[1]) * lt);
          const b = Math.round(curBase[2] + (curHi[2] - curBase[2]) * lt);
          ctx.fillStyle = `rgba(${r},${g},${b},${alphaBase})`;
          ctx.strokeStyle = lt > 0.72 ? shownPreset.palette.edgeHi : shownPreset.palette.edge;
        }
        ctx.lineWidth = sectionRef.current === "hero" ? 0.85 : 0.7;
        ctx.beginPath();
        ctx.moveTo(f.p0[0], f.p0[1]);
        ctx.lineTo(f.p1[0], f.p1[1]);
        ctx.lineTo(f.p2[0], f.p2[1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [backdropRef]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100vw", height: "100vh" }}
      className="fixed inset-0 z-0 pointer-events-none block"
      aria-hidden="true"
    />
  );
}

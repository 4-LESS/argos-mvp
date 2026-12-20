import { useState } from "react";

interface ScrollTickRailProps {
  /** Progreso normalizado 0..1 */
  progress: number;
  count?: number;
}

/**
 * Riel vertical de puntos/barras horizontales con efecto de proximidad.
 * Reemplaza la barra porcentual tradicional; clic en cualquier punto para navegar.
 */
export function ScrollTickRail({ progress, count = 16 }: ScrollTickRailProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const activePos = Math.max(0, Math.min(count - 1, progress * (count - 1)));

  const jumpTo = (idx: number) => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: (idx / (count - 1)) * max, behavior: "smooth" });
  };

  return (
    <nav
      aria-label="Navegación de scroll"
      className="fixed right-5 top-1/2 -translate-y-1/2 z-20 hidden lg:flex flex-col items-end gap-[9px]"
      onMouseLeave={() => setHoverIdx(null)}
    >
      {Array.from({ length: count }, (_, i) => {
        const focus = hoverIdx !== null ? hoverIdx : activePos;
        const dist = Math.abs(i - focus);
        // Se expande en barra horizontal cerca de la posición activa / cursor
        const weight = Math.max(0, 1 - dist / 2.6);
        const width = 5 + weight * 17; // 5px (punto) → 22px (barra)
        const isCurrent = Math.round(activePos) === i;
        const passed = i <= Math.round(activePos);

        return (
          <button
            key={i}
            type="button"
            aria-label={`Ir al ${Math.round((i / (count - 1)) * 100)}%`}
            onMouseEnter={() => setHoverIdx(i)}
            onClick={() => jumpTo(i)}
            className="group py-0.5 pl-3 cursor-pointer flex items-center justify-end"
          >
            <span
              className="block rounded-full transition-[width,background-color,opacity,transform] duration-200 ease-out"
              style={{
                width: `${width}px`,
                height: isCurrent ? "3.5px" : "3px",
                backgroundColor: isCurrent
                  ? "#e04f16"
                  : passed
                    ? "rgba(17, 17, 16, 0.42)"
                    : "rgba(17, 17, 16, 0.16)",
                opacity: hoverIdx === i ? 1 : 0.72 + weight * 0.28,
              }}
            />
          </button>
        );
      })}
    </nav>
  );
}

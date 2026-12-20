# Argos — Web MVP (React 19 + Vite + Tailwind v4 + Liquid Glass)

Prototipo web modular del marketplace **Argos** con estética editorial **Formlabs × Teenage Engineering** y componentes reales de **`liquidglass.onemorethink.dev`** (WebGL2 optical refraction shaders + física de resorte).

## Comandos
```powershell
npm.cmd install      # Instalar dependencias (React 19, Vite, Tailwind v4, @ui-sdk)
npm.cmd run dev      # Servidor de desarrollo HMR
npm.cmd run build    # Compila TypeScript + Vite → dist/
```

## Estructura
- `src/config/pricing.ts` — tarifas oficiales (88% maker / 12% Argos, PLA/PETG/Técnicos, Cat. A/B/C).
- `src/models/` — contratos `MakerNode` y `DemoOrder`.
- `src/services/` — `pricingService`, `dispatchService`, `stlParser` (binario local) y `storageService`.
- `src/components/` — `Viewer3D`, `QuotePanel` (`GlassTabs` + `GlassSlideToConfirm`), `NodesTable` (`GlassBadge`), `MakerForm` (`GlassButton`).
- `src/components/liquid-glass/` — 38 archivos oficiales de `liquidglass.onemorethink.dev` (MIT).
- `public/img/` — fotografías reales de Wikimedia Commons (licencia Creative Commons).
- `.github/workflows/deploy.yml` — deploy automático a **GitHub Pages** al hacer push a `main`.
- `docs/` — [ARCHITECTURE.md](./docs/ARCHITECTURE.md) y [ROADMAP.md](./docs/ROADMAP.md).

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { GlassButton } from "./components/liquid-glass";
import { Viewer3D } from "./components/Viewer3D";
import { ScrollTickRail } from "./components/ScrollTickRail";
import { QuotePanel } from "./components/QuotePanel";
import { NodesTable } from "./components/NodesTable";
import { MakerForm } from "./components/MakerForm";
import { ImageCarousel } from "./components/ImageCarousel";
import { createNode, type MakerNode, type NewNodeInput } from "./models/nodeModel";
import { createOrder, type DemoOrder } from "./models/orderModel";
import { loadNodes, loadOrders, saveNodes, saveOrders } from "./services/storageService";
import type { SectionSceneId } from "./services/proceduralMeshes";
import type { Triangle } from "./services/stlParser";
import { formatCLP } from "./utils/format";

export function App() {
  const [nodes, setNodes] = useState<MakerNode[]>(() => loadNodes());
  const [orders, setOrders] = useState<DemoOrder[]>(() => loadOrders());
  const [customMesh, setCustomMesh] = useState<Triangle[] | null>(null);
  const [activeSection, setActiveSection] = useState<SectionSceneId>("hero");
  const [scrollProg, setScrollProg] = useState(0);
  const [modalOrder, setModalOrder] = useState<DemoOrder | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ids: SectionSceneId[] = ["hero", "cotizador", "nodos", "makers"];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProg(Math.max(0, Math.min(1, window.scrollY / max)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sectionObs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) {
          setActiveSection(visible.target.id as SectionSceneId);
        }
      },
      { threshold: [0.35, 0.6], rootMargin: "-10% 0px -10% 0px" }
    );
    els.forEach((el) => sectionObs.observe(el));

    // Revelado escalonado "capa por capa" en cada caja individual
    const revealEls = Array.from(document.querySelectorAll(".print-reveal"));
    const revealObs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-printed");
            revealObs.unobserve(e.target);
          }
        }
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => revealObs.observe(el));

    return () => {
      window.removeEventListener("scroll", onScroll);
      sectionObs.disconnect();
      revealObs.disconnect();
    };
  }, []);

  const handleAddMaker = (input: NewNodeInput) => {
    const next = [createNode(nodes.length + 1, input), ...nodes];
    setNodes(next);
    saveNodes(next);
  };

  const scrollPct = scrollProg * 100;
  const lineStyle = (offset: number) =>
    ({ "--line-fill": `${Math.max(0, Math.min(100, (scrollPct - offset) * 4))}%` } as CSSProperties);
  const delay = (ms: number) => ({ "--print-delay": `${ms}ms` } as CSSProperties);

  return (
    <div id="top" className="relative min-h-screen text-[#111110]">
      <div ref={backdropRef} className="page-atmosphere" />
      <Viewer3D activeSection={activeSection} customMesh={customMesh} backdropRef={backdropRef} />
      <ScrollTickRail progress={scrollProg} count={16} />

      {/* NAV FLOTANTE */}
      <div className="fixed top-4 inset-x-0 z-30 px-4 sm:px-7">
        <header className="max-w-[1160px] mx-auto h-14 px-5 rounded-full glass-surface-soft shadow-[0_8px_30px_-16px_rgba(17,17,16,0.22)] flex items-center justify-between">
          <a href="#hero" className="inline-flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#e04f16] inline-block" />
            <span className="font-display font-bold tracking-wider text-base">ARGOS</span>
          </a>
          <nav className="flex items-center gap-6 text-sm text-[#52524c]">
            <a href="#cotizador" className="hidden sm:inline hover:text-[#111110] transition-colors">Pedir</a>
            <a href="#nodos" className="hidden sm:inline hover:text-[#111110] transition-colors">Nodos</a>
            <GlassButton asChild material="tinted" size="sm" className="bg-[#111110] text-white">
              <a href="#makers">Soy maker</a>
            </GlassButton>
          </nav>
        </header>
      </div>

      {/* HERO A PANTALLA COMPLETA — TEXTO + 3 PASOS INTEGRADOS A LA IZQUIERDA */}
      <section id="hero" className="relative z-10 min-h-[100svh] flex items-center px-5 sm:px-7 pt-24 pb-14">
        <div className="max-w-[1160px] w-full mx-auto">
          <div className="max-w-[35rem] text-left">
            <h1 className="text-5xl sm:text-7xl lg:text-[5.75rem] font-bold tracking-[-0.048em] leading-[0.92] text-[#111110] mb-5">
              Impresión 3D a pedido.
            </h1>
            <p className="text-base sm:text-lg text-[#2e2e29] max-w-[44ch] mb-7 leading-relaxed">
              Conecta con impresoras cercanas sin depender de un solo taller.
              Recibe tu pieza impresa en tu comuna por makers verificados.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 mb-9">
              <GlassButton asChild material="tinted" size="lg" className="bg-[#e04f16] text-white font-semibold px-8">
                <a href="#cotizador">Pedir</a>
              </GlassButton>
              <GlassButton asChild material="clear" size="lg" className="px-8 text-[#111110]">
                <a href="#makers">Soy maker</a>
              </GlassButton>
            </div>

            <ol className="space-y-3.5 border-t border-black/[0.12] pt-6">
              {[
                ["01", "Subes tu archivo", "Ves el precio exacto al instante."],
                ["02", "Pagas protegido", "Asignamos el nodo mejor evaluado."],
                ["03", "Recibes tu pieza", "El maker cobra el 88% contra entrega."],
              ].map(([step, title, desc]) => (
                <li key={step} className="flex items-baseline gap-3.5">
                  <span className="font-mono-tab text-xs font-semibold text-[#e04f16] shrink-0">
                    {step}
                  </span>
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <strong className="text-[15px] sm:text-base font-semibold text-[#111110]">{title}</strong>
                    <span className="text-[15px] sm:text-base text-[#44443d]">{desc}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <main className="relative z-10 max-w-[1160px] mx-auto px-4 sm:px-7">
        <div className="layer-divider" style={lineStyle(8)} />

        {/* COTIZADOR */}
        <section id="cotizador" className="py-24">
          <div className="mb-8 print-reveal" style={delay(0)}>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">Cotiza tu pieza</h2>
            <p className="text-sm sm:text-base text-[#52524c]">
              Tarifa única por material, tiempo y preparación.
            </p>
          </div>
          <div className="print-reveal" style={delay(90)}>
            <QuotePanel
              nodes={nodes}
              onMeshLoaded={(_name, tris) => setCustomMesh(tris)}
              onConfirmOrder={(q) => {
                const nodesText = q.picked.map((n) => n.name).join(" + ");
                const order = createOrder(orders.length + 1, q, nodesText);
                const next = [...orders, order];
                setOrders(next);
                saveOrders(next);
                setModalOrder(order);
              }}
            />
          </div>
        </section>

        <div className="layer-divider" style={lineStyle(32)} />

        {/* GALERÍA DE INSPIRACIÓN (CARRUSEL CONTINUO INFINITO) */}
        <section className="py-16 -mx-4 sm:-mx-7 lg:mx-[calc((100vw-1160px)/-2)] print-reveal" style={delay(0)}>
          <ImageCarousel />
        </section>

        <div className="layer-divider" style={lineStyle(50)} />

        {/* NODOS */}
        <section id="nodos" className="py-24 print-reveal" style={delay(40)}>
          <NodesTable nodes={nodes} />
        </section>

        <div className="layer-divider" style={lineStyle(76)} />

        {/* MAKERS */}
        <section id="makers" className="py-24 grid grid-cols-1 lg:grid-cols-[0.82fr_1.18fr] gap-10 items-center">
          <div className="print-reveal" style={delay(0)}>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
              Monetiza tu impresora.
            </h2>
            <p className="text-[#52524c] text-base max-w-[36ch]">
              Conservas el 88% de cada pedido y accedes a lotes B2B con puntaje ≥ 4,7.
            </p>
          </div>
          <div className="print-reveal" style={delay(110)}>
            <MakerForm onAddMaker={handleAddMaker} />
          </div>
        </section>

        {/* PEDIDOS SIMULADOS */}
        {orders.length > 0 && (
          <section className="pb-16">
            <h2 className="text-2xl font-bold mb-4">Pedidos ({orders.length})</h2>
            <div className="grid gap-2.5">
              {orders.slice().reverse().map((o) => (
                <div
                  key={o.id}
                  className="flex flex-wrap justify-between items-center gap-3 px-5 py-3.5 rounded-2xl glass-surface-soft text-sm"
                >
                  <span>
                    <strong className="font-mono-tab">{o.id}</strong> · {o.qty}× {o.matName} → {o.nodesText}
                  </span>
                  <strong className="font-mono-tab">{formatCLP(o.total)}</strong>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="relative z-10 border-t border-black/[0.08] py-8 text-xs text-[#52524c]">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-7 flex flex-wrap justify-between gap-2">
          <span className="font-display font-semibold text-[#111110]">ARGOS</span>
          <span>Impresión 3D distribuida · Referencias enlazadas a Pinterest</span>
        </div>
      </footer>

      {modalOrder && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 backdrop-blur-sm p-4">
          <div className="w-full max-w-md glass-surface p-7 bg-white/90">
            <h3 className="text-xl font-bold mb-3">Pedido creado</h3>
            <div className="text-sm space-y-2 mb-6">
              <p><strong>{modalOrder.id}</strong> · {modalOrder.isB2B ? "Lote B2B" : "P2P"}</p>
              <p><strong>Nodo:</strong> {modalOrder.nodesText}</p>
              <p><strong>Total:</strong> {formatCLP(modalOrder.total)}</p>
            </div>
            <div className="text-right">
              <GlassButton
                material="tinted"
                size="sm"
                className="bg-[#111110] text-white"
                onClick={() => setModalOrder(null)}
              >
                Listo
              </GlassButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useMemo, useRef, useState, type DragEvent } from "react";
import { GlassTabs, GlassSlideToConfirm } from "./liquid-glass";
import { GlassSelect } from "./liquid-glass/glass-select";
import { RangeSlider } from "./liquid-glass/controls/RangeSlider";
import { PRICING_CONFIG, type MaterialId, type PrinterCatId } from "../config/pricing";
import type { MakerNode } from "../models/nodeModel";
import { calculateQuote, type QuoteResult } from "../services/pricingService";
import { pickRecommendedNodes } from "../services/dispatchService";
import { estimateFromSTLBuffer, type Triangle } from "../services/stlParser";
import { formatCLP } from "../utils/format";

interface QuotePanelProps {
  nodes: MakerNode[];
  onMeshLoaded: (filename: string, tris: Triangle[]) => void;
  onConfirmOrder: (quote: QuoteResult & { matName: string; catShort: string; picked: MakerNode[] }) => void;
}

const COMMUNE_OPTIONS = PRICING_CONFIG.communes.map((c) => ({ value: c, label: c }));

export function QuotePanel({ nodes, onMeshLoaded, onConfirmOrder }: QuotePanelProps) {
  const [matId, setMatId] = useState<MaterialId>("PLA");
  const [catId, setCatId] = useState<PrinterCatId>("A");
  const [grams, setGrams] = useState(200);
  const [hours, setHours] = useState(6);
  const [qty, setQty] = useState(1);
  const [comuna, setComuna] = useState<string>(PRICING_CONFIG.communes[0]);
  const [fileStatus, setFileStatus] = useState("Opcional · calcula peso y tiempo al instante");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const mat = useMemo(() => PRICING_CONFIG.materials.find((m) => m.id === matId)!, [matId]);
  const cat = useMemo(() => PRICING_CONFIG.printerCategories.find((c) => c.id === catId)!, [catId]);

  const quote = useMemo(
    () =>
      calculateQuote({
        pricePerG: mat.pricePerGram,
        pricePerH: cat.pricePerHour,
        grams,
        hours,
        qty,
      }),
    [mat.pricePerGram, cat.pricePerHour, grams, hours, qty]
  );

  const picked = useMemo(
    () => pickRecommendedNodes(nodes, comuna, matId, quote.qty),
    [nodes, comuna, matId, quote.qty]
  );

  const handleFile = (file?: File) => {
    if (!file) return;
    setFileStatus(`Analizando ${file.name}...`);
    const reader = new FileReader();
    reader.onload = (e) => {
      const buf = e.target?.result;
      if (buf instanceof ArrayBuffer) {
        const res = estimateFromSTLBuffer(buf);
        if (res) {
          setGrams(res.grams);
          setHours(res.hours);
          setFileStatus(`${file.name} · ${res.cm3} cm³`);
          onMeshLoaded(file.name, res.tris);
          return;
        }
      }
      setFileStatus(`${file.name} cargado`);
    };
    reader.readAsArrayBuffer(file);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.22fr_0.78fr] dark-glass overflow-hidden">
      <div className="p-7 lg:p-9 border-b lg:border-b-0 lg:border-r border-black/[0.09] space-y-6">
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`flex items-center justify-between gap-4 px-5 py-4 rounded-2xl border border-dashed cursor-pointer transition-colors ${
            dragging
              ? "border-[#e04f16] bg-[#e04f16]/10"
              : "border-black/20 bg-black/[0.03] hover:border-[#e04f16] hover:bg-black/[0.05]"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".stl,.3mf"
            hidden
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <div>
            <strong className="block text-sm font-semibold text-[#111110]">Subir .STL o .3MF</strong>
            <span className="text-xs text-[#52524c]">{fileStatus}</span>
          </div>
          <span className="pill-static border border-black/15 bg-white/55 text-[#111110]">
            Elegir
          </span>
        </div>

        <div>
          <span className="block font-mono-tab text-[11px] uppercase tracking-wider text-[#52524c] mb-2">
            Material
          </span>
          <GlassTabs<MaterialId>
            aria-label="Material"
            value={matId}
            onValueChange={setMatId}
            size="md"
            className="w-full justify-between"
            highlightClassName="bg-white shadow-sm"
            options={PRICING_CONFIG.materials.map((m) => ({
              value: m.id,
              label: m.short,
            }))}
          />
        </div>

        <div>
          <span className="block font-mono-tab text-[11px] uppercase tracking-wider text-[#52524c] mb-2">
            Acabado / velocidad
          </span>
          <GlassTabs<PrinterCatId>
            aria-label="Acabado o velocidad"
            value={catId}
            onValueChange={setCatId}
            size="md"
            className="w-full justify-between"
            highlightClassName="bg-white shadow-sm"
            options={PRICING_CONFIG.printerCategories.map((c) => ({
              value: c.id,
              label: c.label,
            }))}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tab text-[11px] uppercase tracking-wider text-[#52524c]">Peso</span>
              <div className="inline-flex items-center gap-1 rounded-full border border-black/12 bg-white/55 px-2.5 py-0.5">
                <input
                  type="number"
                  min={1}
                  max={50000}
                  value={grams}
                  onChange={(e) => setGrams(Math.max(1, Number(e.target.value) || 1))}
                  className="w-16 text-right font-mono-tab text-xs font-semibold text-[#111110] bg-transparent outline-none"
                  aria-label="Peso en gramos"
                />
                <span className="font-mono-tab text-[11px] text-[#52524c]">g</span>
              </div>
            </div>
            <RangeSlider
              label=""
              showValue={false}
              value={Math.min(2000, grams)}
              onChange={setGrams}
              min={10}
              max={2000}
              step={10}
              color="#e04f16"
              size="sm"
              theme="light"
              restFrost={0.92}
              lensScale={0.78}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tab text-[11px] uppercase tracking-wider text-[#52524c]">Tiempo</span>
              <div className="inline-flex items-center gap-1 rounded-full border border-black/12 bg-white/55 px-2.5 py-0.5">
                <input
                  type="number"
                  min={0.5}
                  max={500}
                  step={0.5}
                  value={hours}
                  onChange={(e) => setHours(Math.max(0.5, Number(e.target.value) || 0.5))}
                  className="w-14 text-right font-mono-tab text-xs font-semibold text-[#111110] bg-transparent outline-none"
                  aria-label="Tiempo en horas"
                />
                <span className="font-mono-tab text-[11px] text-[#52524c]">h</span>
              </div>
            </div>
            <RangeSlider
              label=""
              showValue={false}
              value={Math.min(72, hours)}
              onChange={setHours}
              min={0.5}
              max={72}
              step={0.5}
              color="#e04f16"
              size="sm"
              theme="light"
              restFrost={0.92}
              lensScale={0.78}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-end pt-1">
          <div>
            <div className="flex justify-between font-mono-tab text-[11px] uppercase tracking-wider text-[#52524c] mb-2">
              <span>Cantidad</span>
              {quote.isB2B && (
                <span className="text-[#e04f16] font-semibold">Multi-nodo</span>
              )}
            </div>
            <div className="inline-flex items-center rounded-full border border-black/12 bg-white/45 p-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-9 h-9 rounded-full font-mono-tab text-base text-[#111110] hover:bg-white/70 transition-colors cursor-pointer"
              >
                −
              </button>
              <input
                type="number"
                min={1}
                max={10000}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-14 h-9 text-center font-mono-tab text-sm text-[#111110] bg-transparent outline-none"
              />
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="w-9 h-9 rounded-full font-mono-tab text-base text-[#111110] hover:bg-white/70 transition-colors cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          <GlassSelect
            label={<span className="font-mono-tab text-[11px] uppercase tracking-wider text-[#52524c]">Comuna</span>}
            value={comuna}
            onValueChange={(v) => v && setComuna(v)}
            options={COMMUNE_OPTIONS}
            tempo="quick"
            className="w-full"
          />
        </div>
      </div>

      {/* Resumen limpio */}
      <div className="p-7 lg:p-9 flex flex-col justify-between bg-black/[0.025]">
        <div>
          <span className="font-mono-tab text-[11px] uppercase tracking-widest text-[#52524c]">
            Total estimado
          </span>
          <div className="font-mono-tab text-4xl sm:text-[2.6rem] font-semibold tracking-tight text-[#111110] mt-1.5 mb-6">
            {formatCLP(quote.total)}
          </div>

          <dl className="border-t border-black/[0.09] text-sm">
            <div className="flex justify-between py-2.5 border-b border-black/[0.09]">
              <dt className="text-[#52524c]">Filamento <span className="font-mono-tab text-[11px]">(${mat.pricePerGram}/g)</span></dt>
              <dd className="font-mono-tab font-medium text-[#111110]">{formatCLP(quote.matTotal)}</dd>
            </div>
            <div className="flex justify-between py-2.5 border-b border-black/[0.09]">
              <dt className="text-[#52524c]">Impresión <span className="font-mono-tab text-[11px]">(${cat.pricePerHour.toLocaleString("es-CL")}/h)</span></dt>
              <dd className="font-mono-tab font-medium text-[#111110]">{formatCLP(quote.machTotal)}</dd>
            </div>
            <div className="flex justify-between py-2.5 border-b border-black/[0.09]">
              <dt className="text-[#52524c]">Preparación</dt>
              <dd className="font-mono-tab font-medium text-[#111110]">{formatCLP(quote.setupTotal)}</dd>
            </div>
            <div className="flex justify-between gap-2 py-2.5 border-b border-black/[0.09]">
              <dt className="text-[#52524c] shrink-0">Asignado a</dt>
              <dd className="text-right text-xs font-semibold text-[#111110]">
                {picked.map((n) => n.name).join(" + ")}
              </dd>
            </div>
          </dl>

          <div className="my-6">
            <div className="flex h-1.5 w-full rounded-full overflow-hidden bg-black/10">
              <div className="w-[88%] bg-[#111110]" />
              <div className="w-[12%] bg-[#e04f16]" />
            </div>
            <div className="flex justify-between font-mono-tab text-[11px] text-[#52524c] mt-2">
              <span>Maker <strong className="text-[#111110]">{formatCLP(quote.makerPay)}</strong></span>
              <span>Argos <strong className="text-[#111110]">{formatCLP(quote.argosFee)}</strong></span>
            </div>
          </div>
        </div>

        <div>
          <GlassSlideToConfirm
            size="md"
            resetAfter={2000}
            fillClassName="bg-[#e04f16] text-white"
            pendingLabel="Creando orden..."
            successLabel="Orden en custodia"
            onConfirm={async () => {
              onConfirmOrder({ ...quote, matName: mat.name, catShort: cat.label, picked });
            }}
            className="w-full"
          >
            Desliza para pedir
          </GlassSlideToConfirm>
          <p className="text-[11px] text-[#52524c] mt-3">
            Simulación sin cobro real · sin despacho.
          </p>
        </div>
      </div>
    </div>
  );
}

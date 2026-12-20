import { useState, type FormEvent } from "react";
import { GlassButton } from "./liquid-glass";
import { GlassInput } from "./liquid-glass/glass-input";
import { GlassSelect } from "./liquid-glass/glass-select";
import { Checkbox } from "./liquid-glass/controls/Checkbox";
import { PRICING_CONFIG, type MaterialId, type PrinterCatId } from "../config/pricing";
import type { NewNodeInput } from "../models/nodeModel";

interface MakerFormProps {
  onAddMaker: (input: NewNodeInput) => void;
}

const COMMUNE_OPTIONS = PRICING_CONFIG.communes.map((c) => ({ value: c, label: c }));
const CAT_OPTIONS = PRICING_CONFIG.printerCategories.map((c) => ({
  value: c.id,
  label: c.makerLabel,
}));

export function MakerForm({ onAddMaker }: MakerFormProps) {
  const [name, setName] = useState("");
  const [comuna, setComuna] = useState<string>(PRICING_CONFIG.communes[0]);
  const [printer, setPrinter] = useState("");
  const [cat, setCat] = useState<PrinterCatId>("A");
  const [mats, setMats] = useState<MaterialId[]>(["PLA", "PETG"]);
  const [msg, setMsg] = useState("");

  const toggleMat = (id: MaterialId, checked: boolean) => {
    setMats((prev) =>
      checked ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((x) => x !== id)
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !printer.trim() || mats.length === 0) return;
    onAddMaker({ name, comuna, printer, cat, mats });
    setMsg(`✓ "${name.trim()}" agregado a la red demo (${comuna}).`);
    setName("");
    setPrinter("");
  };

  return (
    <form onSubmit={handleSubmit} className="dark-glass p-7 lg:p-8 space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
        <div className="flex flex-col gap-2">
          <label className="font-mono-tab text-[11px] uppercase tracking-wider text-[#52524c]">
            Nombre / Taller
          </label>
          <GlassInput
            value={name}
            onValueChange={(v) => setName(v)}
            placeholder="Taller Maipú Lab"
            clearLabel="Limpiar nombre"
            required
            size="lg"
            className="w-full"
          />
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
        <div className="flex flex-col gap-2">
          <label className="font-mono-tab text-[11px] uppercase tracking-wider text-[#52524c]">
            Modelo impresora
          </label>
          <GlassInput
            value={printer}
            onValueChange={(v) => setPrinter(v)}
            placeholder="Bambu Lab A1"
            clearLabel="Limpiar modelo"
            required
            size="lg"
            className="w-full"
          />
        </div>

        <GlassSelect
          label={<span className="font-mono-tab text-[11px] uppercase tracking-wider text-[#52524c]">Categoría</span>}
          value={cat}
          onValueChange={(v) => v && setCat(v as PrinterCatId)}
          options={CAT_OPTIONS}
          tempo="quick"
          className="w-full"
        />
      </div>

      <div>
        <span className="block font-mono-tab text-[11px] uppercase tracking-wider text-[#52524c] mb-2.5">
          Materiales disponibles
        </span>
        <div className="flex flex-wrap gap-5">
          {PRICING_CONFIG.materials.map((m) => (
            <Checkbox
              key={m.id}
              checked={mats.includes(m.id)}
              onChange={(checked) => toggleMat(m.id, checked)}
              label={m.short}
              color="#e04f16"
              size="sm"
              theme="light"
            />
          ))}
        </div>
      </div>

      <GlassButton
        type="submit"
        material="tinted"
        size="lg"
        className="w-full bg-[#e04f16] text-white font-semibold"
      >
        Registrar nodo demo
      </GlassButton>
      {msg && <p className="text-xs text-[#e04f16] font-mono-tab">{msg}</p>}
    </form>
  );
}

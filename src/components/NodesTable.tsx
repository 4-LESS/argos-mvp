import { useMemo, useState } from "react";
import { GlassSelect } from "./liquid-glass/glass-select";
import { SantiagoMap } from "./SantiagoMap";
import { PRICING_CONFIG } from "../config/pricing";
import type { MakerNode } from "../models/nodeModel";
import { filterNodes } from "../services/dispatchService";

interface NodesTableProps {
  nodes: MakerNode[];
}

const MAT_OPTIONS = [
  { value: "ALL", label: "Todos los materiales" },
  { value: "PLA", label: "PLA" },
  { value: "PETG", label: "PETG" },
  { value: "ABS/ASA/TPU", label: "Técnicos" },
];

const TIER_OPTIONS = [
  { value: "ALL", label: "Todos los niveles" },
  { value: "B2B", label: "Solo B2B (≥ 4,7)" },
  { value: "P2P", label: "Estándar P2P" },
];

export function NodesTable({ nodes }: NodesTableProps) {
  const [matFilter, setMatFilter] = useState("ALL");
  const [tierFilter, setTierFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const list = useMemo(
    () => filterNodes(nodes, matFilter, tierFilter),
    [nodes, matFilter, tierFilter]
  );

  return (
    <div>
      <div className="flex flex-wrap justify-between items-end gap-5 mb-7">
        <div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Red de nodos</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <GlassSelect
            label={<span className="sr-only">Material</span>}
            value={matFilter}
            onValueChange={(v) => v && setMatFilter(v)}
            options={MAT_OPTIONS}
            tempo="quick"
            className="w-48"
          />
          <GlassSelect
            label={<span className="sr-only">Nivel</span>}
            value={tierFilter}
            onValueChange={(v) => v && setTierFilter(v)}
            options={TIER_OPTIONS}
            tempo="quick"
            className="w-44"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-5 items-stretch">
        <div className="overflow-x-auto dark-glass">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-black/[0.03] border-b border-black/[0.08] font-mono-tab text-[11px] uppercase tracking-wider text-[#52524c]">
                <th className="text-left px-5 py-3.5 font-medium">Nombre</th>
                <th className="text-left px-4 py-3.5 font-medium">Comuna</th>
                <th className="text-left px-4 py-3.5 font-medium">Score</th>
                <th className="text-left px-5 py-3.5 font-medium">Nivel</th>
              </tr>
            </thead>
            <tbody>
              {list.map((n) => (
                <tr
                  key={n.id}
                  onClick={() => setSelectedId(n.id)}
                  className={`border-b border-black/[0.06] last:border-b-0 cursor-pointer transition-colors ${
                    selectedId === n.id ? "bg-[#e04f16]/[0.08]" : "hover:bg-black/[0.03]"
                  }`}
                >
                  <td className="px-5 py-3.5 font-semibold text-[#111110]">{n.name}</td>
                  <td className="px-4 py-3.5 text-[#3a3a35]">{n.comuna}</td>
                  <td className="px-4 py-3.5 font-mono-tab font-semibold text-[#111110]">{n.score.toFixed(1)}</td>
                  <td className="px-5 py-3.5">
                    {n.score >= PRICING_CONFIG.b2bMinScore ? (
                      <span className="pill-static bg-[#e04f16]/12 text-[#b93c0e] border border-[#e04f16]/35">
                        B2B
                      </span>
                    ) : (
                      <span className="pill-static bg-black/[0.05] text-[#52524c] border border-black/10">
                        P2P
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <SantiagoMap nodes={list} selectedId={selectedId} onSelect={setSelectedId} />
      </div>
    </div>
  );
}

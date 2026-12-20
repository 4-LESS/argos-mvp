import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { PRICING_CONFIG } from "../config/pricing";
import type { MakerNode } from "../models/nodeModel";

const COMMUNE_COORDS: Record<string, [number, number]> = {
  "Santiago Centro": [-33.4489, -70.6693],
  "Providencia": [-33.4289, -70.611],
  "Ñuñoa": [-33.4569, -70.5976],
  "Las Condes": [-33.4103, -70.5673],
  "Maipú": [-33.5106, -70.7573],
  "La Florida": [-33.5227, -70.5983],
  "San Joaquín": [-33.4959, -70.6299],
  "Quilicura": [-33.3613, -70.7289],
};

function getNodeCoords(node: MakerNode): [number, number] {
  const base = COMMUNE_COORDS[node.comuna] ?? [-33.45, -70.65];
  // Pequeño desplazamiento determinístico para evitar superposición en la misma comuna
  let hash = 0;
  for (let i = 0; i < node.id.length; i++) {
    hash = (hash * 31 + node.id.charCodeAt(i)) % 1000;
  }
  const latOff = ((hash % 17) - 8) * 0.0014;
  const lngOff = (((hash >> 3) % 17) - 8) * 0.0016;
  return [base[0] + latOff, base[1] + lngOff];
}

interface SantiagoMapProps {
  nodes: MakerNode[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function SantiagoMap({ nodes, selectedId, onSelect }: SantiagoMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Map<string, L.CircleMarker>>(new Map());

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [-33.455, -70.648],
      zoom: 11,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      markersRef.current.clear();
    };
  }, []);

  useEffect(() => {
    const group = layerRef.current;
    if (!group) return;
    group.clearLayers();
    markersRef.current.clear();

    for (const node of nodes) {
      const coords = getNodeCoords(node);
      const isB2B = node.score >= PRICING_CONFIG.b2bMinScore;
      const isSelected = node.id === selectedId;

      const marker = L.circleMarker(coords, {
        radius: isSelected ? 10 : isB2B ? 8 : 6.5,
        fillColor: isB2B ? "#e04f16" : "#111110",
        color: "#ffffff",
        weight: isSelected ? 3 : 2,
        opacity: 1,
        fillOpacity: isSelected ? 1 : 0.9,
      });

      const badge = isB2B
        ? `<span style="display:inline-block;padding:1px 7px;border-radius:999px;background:rgba(224,79,22,0.14);color:#b93c0e;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:600;">B2B</span>`
        : `<span style="display:inline-block;padding:1px 7px;border-radius:999px;background:rgba(17,17,16,0.08);color:#52524c;font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:600;">P2P</span>`;

      marker.bindPopup(
        `<div style="font-family:'IBM Plex Sans',sans-serif;min-width:170px;color:#111110;line-height:1.4;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
            <strong style="font-family:'Space Grotesk',sans-serif;font-size:13px;">${node.name}</strong>
            ${badge}
          </div>
          <div style="font-size:11.5px;color:#52524c;margin-bottom:4px;">${node.comuna} · ${node.printer}</div>
          <div style="font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#3e3e38;">
            ${node.mats.join(" · ")} · ★ ${node.score.toFixed(1)}
          </div>
        </div>`,
        { closeButton: false, offset: [0, -6] }
      );

      marker.on("click", () => onSelect(node.id));
      marker.addTo(group);
      markersRef.current.set(node.id, marker);
    }
  }, [nodes, selectedId, onSelect]);

  useEffect(() => {
    if (!selectedId || !mapRef.current) return;
    const marker = markersRef.current.get(selectedId);
    if (marker) {
      mapRef.current.panTo(marker.getLatLng(), { animate: true, duration: 0.4 });
      marker.openPopup();
    }
  }, [selectedId]);

  return (
    <div className="dark-glass p-2 h-full min-h-[380px] flex flex-col overflow-hidden">
      <div className="relative flex-1 rounded-[22px] overflow-hidden border border-black/[0.08]">
        <div ref={containerRef} className="w-full h-full min-h-[364px] z-0" />
        <div className="absolute top-3 right-3 z-[400] flex items-center gap-3 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-black/[0.08] text-[11px] font-mono-tab text-[#3e3e38] shadow-sm pointer-events-none">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#e04f16] border border-white shadow-xs" />
            B2B (≥ 4,7)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#111110] border border-white shadow-xs" />
            P2P
          </span>
        </div>
      </div>
    </div>
  );
}

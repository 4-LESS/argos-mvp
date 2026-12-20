export type MaterialId = "PLA" | "PETG" | "ABS/ASA/TPU";
export type PrinterCatId = "A" | "B" | "C";

export interface MaterialOption {
  id: MaterialId;
  short: string;
  name: string;
  pricePerGram: number;
  tier: "MVP" | "B2B";
}

export interface PrinterCategory {
  id: PrinterCatId;
  /** Etiqueta simple para clientes (sin jerga técnica ni "Cat. A/B/C") */
  label: string;
  /** Etiqueta con referencia técnica para formulario de makers */
  makerLabel: string;
  pricePerHour: number;
}

export const PRICING_CONFIG = {
  commissionRate: 0.12, // 12% Argos / 88% Maker
  makerRate: 0.88,
  setupFeeCLP: 2500,
  b2bMinQty: 10,
  b2bMinScore: 4.7,
  communes: [
    "Santiago Centro",
    "Providencia",
    "Ñuñoa",
    "Las Condes",
    "Maipú",
    "La Florida",
    "San Joaquín",
    "Quilicura",
  ] as const,
  materials: [
    { id: "PLA", short: "PLA", name: "PLA", pricePerGram: 25, tier: "MVP" },
    { id: "PETG", short: "PETG", name: "PETG", pricePerGram: 30, tier: "MVP" },
    { id: "ABS/ASA/TPU", short: "Técnico", name: "ABS / ASA / TPU", pricePerGram: 42.5, tier: "B2B" },
  ] as readonly MaterialOption[],
  printerCategories: [
    { id: "A", label: "Estándar", makerLabel: "Estándar (FDM)", pricePerHour: 1500 },
    { id: "B", label: "Rápida", makerLabel: "Rápida (CoreXY)", pricePerHour: 2200 },
    { id: "C", label: "Alta precisión", makerLabel: "Alta precisión (Cerrada / Resina)", pricePerHour: 3000 },
  ] as readonly PrinterCategory[],
} as const;

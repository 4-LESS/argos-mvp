import type { MaterialId, PrinterCatId } from "../config/pricing";

export interface MakerNode {
  id: string;
  name: string;
  comuna: string;
  printer: string;
  cat: PrinterCatId;
  mats: MaterialId[];
  score: number;
  onTime: number;
  reprint: number;
  hoursFree: number;
}

export const DEFAULT_NODES: MakerNode[] = [
  { id: "N-01", name: "Taller Ñuñoa Lab", comuna: "Ñuñoa", printer: "Bambu Lab P1S", cat: "B", mats: ["PLA", "PETG", "ABS/ASA/TPU"], score: 4.9, onTime: 98, reprint: 1.2, hoursFree: 42 },
  { id: "N-02", name: "Diego Print RM", comuna: "Providencia", printer: "Bambu Lab A1", cat: "B", mats: ["PLA", "PETG"], score: 4.8, onTime: 96, reprint: 2.0, hoursFree: 28 },
  { id: "N-03", name: "Capa Sur Studio", comuna: "San Joaquín", printer: "Creality K1C", cat: "C", mats: ["PLA", "PETG", "ABS/ASA/TPU"], score: 4.8, onTime: 97, reprint: 1.8, hoursFree: 35 },
  { id: "N-04", name: "Maker Centro", comuna: "Santiago Centro", printer: "Ender 3 V3 SE", cat: "A", mats: ["PLA", "PETG"], score: 4.5, onTime: 92, reprint: 4.1, hoursFree: 50 },
  { id: "N-05", name: "Poniente 3D", comuna: "Maipú", printer: "Neptune 4 Pro", cat: "A", mats: ["PLA", "PETG"], score: 4.7, onTime: 95, reprint: 2.6, hoursFree: 60 },
  { id: "N-06", name: "Oriente Proto", comuna: "Las Condes", printer: "Prusa MK4", cat: "C", mats: ["PLA", "PETG", "ABS/ASA/TPU"], score: 4.9, onTime: 99, reprint: 0.9, hoursFree: 22 },
  { id: "N-07", name: "Andes Fab", comuna: "La Florida", printer: "Ender 3 S1", cat: "A", mats: ["PLA"], score: 4.4, onTime: 90, reprint: 4.8, hoursFree: 45 },
  { id: "N-08", name: "Norte Lotes", comuna: "Quilicura", printer: "Creality K1 Max", cat: "B", mats: ["PLA", "PETG"], score: 4.6, onTime: 94, reprint: 3.1, hoursFree: 38 },
];

export interface NewNodeInput {
  name: string;
  comuna: string;
  printer: string;
  cat: PrinterCatId;
  mats: MaterialId[];
}

export function createNode(index: number, input: NewNodeInput): MakerNode {
  return {
    id: `N-${String(index).padStart(2, "0")}`,
    name: input.name.trim(),
    comuna: input.comuna,
    printer: input.printer.trim(),
    cat: input.cat,
    mats: input.mats,
    score: 4.7,
    onTime: 96,
    reprint: 2.0,
    hoursFree: 30,
  };
}

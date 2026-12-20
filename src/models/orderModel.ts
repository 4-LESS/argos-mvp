import type { QuoteResult } from "../services/pricingService";

export interface DemoOrder {
  id: string;
  matName: string;
  catShort: string;
  grams: number;
  hours: number;
  qty: number;
  total: number;
  makerPay: number;
  argosFee: number;
  isB2B: boolean;
  nodesText: string;
  status: string;
  createdAt: string;
}

export function createOrder(
  seq: number,
  quote: QuoteResult & { matName: string; catShort: string },
  nodesText: string
): DemoOrder {
  return {
    id: `ARG-${String(seq).padStart(4, "0")}`,
    matName: quote.matName,
    catShort: quote.catShort,
    grams: quote.grams,
    hours: quote.hours,
    qty: quote.qty,
    total: quote.total,
    makerPay: quote.makerPay,
    argosFee: quote.argosFee,
    isB2B: quote.isB2B,
    nodesText,
    status: "Escrow simulado",
    createdAt: new Date().toLocaleString("es-CL"),
  };
}

import { PRICING_CONFIG } from "../config/pricing";

export interface QuoteInput {
  pricePerG: number;
  pricePerH: number;
  grams: number;
  hours: number;
  qty: number;
}

export interface QuoteResult {
  qty: number;
  grams: number;
  hours: number;
  matTotal: number;
  machTotal: number;
  setupTotal: number;
  total: number;
  argosFee: number;
  makerPay: number;
  isB2B: boolean;
}

export function calculateQuote(input: QuoteInput): QuoteResult {
  const qty = Math.max(1, Math.floor(input.qty || 1));
  const matTotal = input.pricePerG * input.grams * qty;
  const machTotal = input.pricePerH * input.hours * qty;
  const setupTotal = PRICING_CONFIG.setupFeeCLP;
  const total = matTotal + machTotal + setupTotal;
  const argosFee = total * PRICING_CONFIG.commissionRate;
  const makerPay = total - argosFee;
  const isB2B = qty >= PRICING_CONFIG.b2bMinQty;

  return {
    qty,
    grams: input.grams,
    hours: input.hours,
    matTotal,
    machTotal,
    setupTotal,
    total,
    argosFee,
    makerPay,
    isB2B,
  };
}

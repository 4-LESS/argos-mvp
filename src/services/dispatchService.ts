import { PRICING_CONFIG, type MaterialId } from "../config/pricing";
import type { MakerNode } from "../models/nodeModel";

export function pickRecommendedNodes(
  nodes: MakerNode[],
  comuna: string,
  matKey: MaterialId,
  qty: number
): MakerNode[] {
  const needB2B = qty >= PRICING_CONFIG.b2bMinQty || matKey === "ABS/ASA/TPU";
  let candidates = nodes.filter((n) => n.mats.includes(matKey));
  if (needB2B) {
    candidates = candidates.filter((n) => n.score >= PRICING_CONFIG.b2bMinScore);
  }
  if (!candidates.length) candidates = nodes.slice();

  candidates.sort((a, b) => {
    const sameA = a.comuna === comuna ? 1 : 0;
    const sameB = b.comuna === comuna ? 1 : 0;
    if (sameB !== sameA) return sameB - sameA;
    return b.score - a.score;
  });

  return qty >= PRICING_CONFIG.b2bMinQty
    ? candidates.slice(0, Math.min(3, candidates.length))
    : candidates.slice(0, 1);
}

export function filterNodes(
  nodes: MakerNode[],
  matFilter: string,
  tierFilter: string
): MakerNode[] {
  return nodes.filter((n) => {
    if (matFilter !== "ALL" && !n.mats.includes(matFilter as MaterialId)) return false;
    if (tierFilter === "B2B" && n.score < PRICING_CONFIG.b2bMinScore) return false;
    if (tierFilter === "P2P" && n.score >= PRICING_CONFIG.b2bMinScore) return false;
    return true;
  });
}

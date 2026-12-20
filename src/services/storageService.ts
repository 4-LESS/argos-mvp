import { DEFAULT_NODES, type MakerNode } from "../models/nodeModel";
import type { DemoOrder } from "../models/orderModel";

const KEYS = {
  nodes: "argos_nodes_v2",
  orders: "argos_orders_v2",
} as const;

export function loadNodes(): MakerNode[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEYS.nodes) || "null");
    if (Array.isArray(raw) && raw.length) return raw;
  } catch {
    // ignore storage errors
  }
  return structuredClone(DEFAULT_NODES);
}

export function saveNodes(nodes: MakerNode[]): void {
  localStorage.setItem(KEYS.nodes, JSON.stringify(nodes));
}

export function loadOrders(): DemoOrder[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEYS.orders) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveOrders(orders: DemoOrder[]): void {
  localStorage.setItem(KEYS.orders, JSON.stringify(orders));
}

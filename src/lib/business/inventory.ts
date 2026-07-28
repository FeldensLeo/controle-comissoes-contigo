import type { InventoryMovementType } from "@/types/database";

export function computeAverageCost(
  currentQty: number,
  currentAvg: number,
  incomingQty: number,
  incomingUnitCost: number
) {
  const totalQty = currentQty + incomingQty;
  if (totalQty <= 0) return incomingUnitCost;
  return (
    (currentQty * currentAvg + incomingQty * incomingUnitCost) / totalQty
  );
}

export function stockLineValue(qty: number, averageCost: number) {
  return Math.round(qty * averageCost * 100) / 100;
}

/** Quantidade com sinal: positivo = entrada, negativo = saída */
export function signedQuantity(
  type: InventoryMovementType,
  quantity: number
): number {
  const abs = Math.abs(quantity);
  switch (type) {
    case "purchase":
    case "returned":
      return abs;
    case "sale":
    case "broken":
    case "lost":
    case "stolen":
    case "exchanged":
      return -abs;
    case "adjustment":
    case "inventory":
      return quantity;
    default:
      return quantity;
  }
}

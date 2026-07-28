export interface ClosingInput {
  totalPurchases: number;
  totalSales: number;
  grossProfit: number;
  andersonFixed: number;
  marlonPercent: number;
  miguelPercent: number;
  ronaldoPercent: number;
}

export interface ClosingResult {
  totalPurchases: number;
  totalSales: number;
  grossProfit: number;
  andersonAmount: number;
  afterAnderson: number;
  marlonPercent: number;
  marlonAmount: number;
  afterMarlon: number;
  miguelPercent: number;
  miguelAmount: number;
  ronaldoPercent: number;
  ronaldoAmount: number;
  netProfit: number;
}

/** Fechamento CONTIGO: Anderson → Marlon → Miguel/Ronaldo */
export function calculateClosing(input: ClosingInput): ClosingResult {
  const andersonAmount = input.andersonFixed;
  const afterAnderson = input.grossProfit - andersonAmount;
  const marlonAmount = round2(afterAnderson * (input.marlonPercent / 100));
  const afterMarlon = round2(afterAnderson - marlonAmount);
  const miguelAmount = round2(afterMarlon * (input.miguelPercent / 100));
  const ronaldoAmount = round2(afterMarlon - miguelAmount);

  return {
    totalPurchases: input.totalPurchases,
    totalSales: input.totalSales,
    grossProfit: input.grossProfit,
    andersonAmount,
    afterAnderson: round2(afterAnderson),
    marlonPercent: input.marlonPercent,
    marlonAmount,
    afterMarlon,
    miguelPercent: input.miguelPercent,
    miguelAmount,
    ronaldoPercent: input.ronaldoPercent,
    ronaldoAmount,
    netProfit: afterMarlon,
  };
}

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

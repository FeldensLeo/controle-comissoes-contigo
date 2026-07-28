import { calculateClosing } from "@/lib/business/commissions";
import {
  computeAverageCost,
  signedQuantity,
  stockLineValue,
} from "@/lib/business/inventory";
import { getStore, saveStore, resetStore } from "@/lib/demo/store";
import type {
  CommissionClosing,
  Company,
  Customer,
  CustomerHistory,
  CustomerHistoryType,
  DashboardMetrics,
  Expense,
  ExpenseCategory,
  GlobalSearchResult,
  InventoryMovement,
  InventoryMovementType,
  PaymentMethod,
  Product,
  Purchase,
  Sale,
  SaleStatus,
  Settings,
  Supplier,
} from "@/types/database";

function nowIso() {
  return new Date().toISOString();
}

function recomputeStock(store: Awaited<ReturnType<typeof getStore>>) {
  store.company.stock_value =
    Math.round(
      store.products.reduce(
        (sum, p) => sum + stockLineValue(p.quantity, p.average_cost),
        0
      ) * 100
    ) / 100;
  store.company.updated_at = nowIso();
}

function productName(
  store: Awaited<ReturnType<typeof getStore>>,
  productId: string
) {
  return store.products.find((p) => p.id === productId)?.name ?? "Produto";
}

// —— Company / Dashboard ————————————————————————————————

export async function getCompany() {
  const store = await getStore();
  return store.company;
}

export async function getFinancialSnapshot() {
  const company = await getCompany();
  return {
    company_id: company.id,
    name: company.name,
    initial_capital: company.initial_capital,
    cash_balance: company.cash_balance,
    stock_value: company.stock_value,
    net_worth: company.cash_balance + company.stock_value,
    updated_at: company.updated_at,
  };
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const store = await getStore();
  const activeSales = store.sales.filter((s) => s.status !== "cancelled");
  const grossProfit = activeSales.reduce((s, x) => s + x.gross_profit, 0);
  const totalSold = activeSales.reduce((s, x) => s + x.total, 0);
  const settings = store.settings;

  const closing = calculateClosing({
    totalPurchases: store.purchases.reduce((s, p) => s + p.total, 0),
    totalSales: totalSold,
    grossProfit,
    andersonFixed: settings.anderson_fixed,
    marlonPercent: settings.marlon_percent,
    miguelPercent: settings.miguel_percent,
    ronaldoPercent: settings.ronaldo_percent,
  });

  const lowStockProducts = store.products.filter(
    (p) => p.is_active && p.quantity <= p.min_stock
  );

  const months: DashboardMetrics["monthly"] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("pt-BR", {
      month: "short",
      year: "2-digit",
    });
    const sales = activeSales
      .filter((s) => s.sale_date.startsWith(key))
      .reduce((sum, s) => sum + s.total, 0);
    const profit = activeSales
      .filter((s) => s.sale_date.startsWith(key))
      .reduce((sum, s) => sum + s.gross_profit, 0);
    const purchases = store.purchases
      .filter((p) => p.purchase_date.startsWith(key))
      .reduce((sum, p) => sum + p.total, 0);
    months.push({ month: label, sales, profit, purchases });
  }

  return {
    netWorth: store.company.cash_balance + store.company.stock_value,
    cashBalance: store.company.cash_balance,
    stockValue: store.company.stock_value,
    grossProfit,
    netProfitEstimate: closing.netProfit,
    commissionsTotal:
      closing.andersonAmount +
      closing.marlonAmount +
      closing.miguelAmount +
      closing.ronaldoAmount,
    totalSold,
    salesCount: activeSales.length,
    productsInStock: store.products.filter((p) => p.is_active && p.quantity > 0)
      .length,
    lowStockCount: lowStockProducts.length,
    lowStockProducts,
    monthly: months,
    recentMovements: [...store.movements]
      .sort(
        (a, b) =>
          new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime()
      )
      .slice(0, 10),
  };
}

// —— Settings ————————————————————————————————————————————

export async function getSettings() {
  return (await getStore()).settings;
}

export async function updateSettings(
  patch: Partial<
    Pick<
      Settings,
      | "marlon_percent"
      | "miguel_percent"
      | "ronaldo_percent"
      | "anderson_fixed"
      | "low_stock_alert"
    >
  >
) {
  const store = await getStore();
  const miguel = patch.miguel_percent ?? store.settings.miguel_percent;
  const ronaldo = patch.ronaldo_percent ?? store.settings.ronaldo_percent;
  if (Math.abs(miguel + ronaldo - 100) > 0.001) {
    throw new Error("Miguel + Ronaldo devem somar 100%");
  }
  store.settings = {
    ...store.settings,
    ...patch,
    updated_at: nowIso(),
  };
  await saveStore(store);
  return store.settings;
}

// —— Customers ———————————————————————————————————————————

export async function listCustomers() {
  const store = await getStore();
  return store.customers
    .filter((c) => c.is_active)
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export async function getCustomer(id: string) {
  return (await getStore()).customers.find((c) => c.id === id) ?? null;
}

export async function createCustomer(
  input: Omit<
    Customer,
    "id" | "company_id" | "is_active" | "created_at" | "updated_at"
  >
) {
  const store = await getStore();
  const customer: Customer = {
    id: crypto.randomUUID(),
    company_id: store.company.id,
    ...input,
    is_active: true,
    created_at: nowIso(),
    updated_at: nowIso(),
  };
  store.customers.push(customer);
  await saveStore(store);
  return customer;
}

export async function updateCustomer(
  id: string,
  patch: Partial<
    Omit<Customer, "id" | "company_id" | "created_at" | "updated_at">
  >
) {
  const store = await getStore();
  const idx = store.customers.findIndex((c) => c.id === id);
  if (idx < 0) throw new Error("Cliente não encontrado");
  store.customers[idx] = {
    ...store.customers[idx],
    ...patch,
    updated_at: nowIso(),
  };
  await saveStore(store);
  return store.customers[idx];
}

export async function deleteCustomer(id: string) {
  return updateCustomer(id, { is_active: false });
}

export async function listCustomerHistory(customerId: string) {
  const store = await getStore();
  return store.customerHistory
    .filter((h) => h.customer_id === customerId)
    .sort(
      (a, b) =>
        new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime()
    );
}

export async function addCustomerHistory(input: {
  customer_id: string;
  type: CustomerHistoryType;
  title?: string | null;
  content: string;
  occurred_at?: string;
}) {
  const store = await getStore();
  const entry: CustomerHistory = {
    id: crypto.randomUUID(),
    company_id: store.company.id,
    customer_id: input.customer_id,
    created_by: null,
    type: input.type,
    title: input.title ?? null,
    content: input.content,
    occurred_at: input.occurred_at ?? nowIso(),
    created_at: nowIso(),
  };
  store.customerHistory.push(entry);
  await saveStore(store);
  return entry;
}

// —— Suppliers ———————————————————————————————————————————

export async function listSuppliers() {
  const store = await getStore();
  return store.suppliers
    .filter((s) => s.is_active)
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export async function createSupplier(
  input: Omit<
    Supplier,
    "id" | "company_id" | "is_active" | "created_at" | "updated_at"
  >
) {
  const store = await getStore();
  const supplier: Supplier = {
    id: crypto.randomUUID(),
    company_id: store.company.id,
    ...input,
    is_active: true,
    created_at: nowIso(),
    updated_at: nowIso(),
  };
  store.suppliers.push(supplier);
  await saveStore(store);
  return supplier;
}

export async function updateSupplier(
  id: string,
  patch: Partial<
    Omit<Supplier, "id" | "company_id" | "created_at" | "updated_at">
  >
) {
  const store = await getStore();
  const idx = store.suppliers.findIndex((s) => s.id === id);
  if (idx < 0) throw new Error("Fornecedor não encontrado");
  store.suppliers[idx] = {
    ...store.suppliers[idx],
    ...patch,
    updated_at: nowIso(),
  };
  await saveStore(store);
  return store.suppliers[idx];
}

export async function deleteSupplier(id: string) {
  return updateSupplier(id, { is_active: false });
}

export async function updateCompany(
  patch: Partial<
    Pick<
      Company,
      | "name"
      | "trade_name"
      | "document"
      | "email"
      | "phone"
      | "address"
      | "initial_capital"
    >
  >
) {
  const store = await getStore();
  store.company = {
    ...store.company,
    ...patch,
    updated_at: nowIso(),
  };
  await saveStore(store);
  return store.company;
}

export async function updateSaleStatus(id: string, status: SaleStatus) {
  const store = await getStore();
  const idx = store.sales.findIndex((s) => s.id === id);
  if (idx < 0) throw new Error("Venda não encontrada");
  store.sales[idx] = {
    ...store.sales[idx],
    status,
    updated_at: nowIso(),
  };
  await saveStore(store);
  return store.sales[idx];
}

// —— Products ————————————————————————————————————————————

export async function listProducts() {
  const store = await getStore();
  return store.products
    .filter((p) => p.is_active)
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export async function getProduct(id: string) {
  return (await getStore()).products.find((p) => p.id === id) ?? null;
}

export async function createProduct(
  input: Omit<
    Product,
    | "id"
    | "company_id"
    | "average_cost"
    | "is_active"
    | "created_at"
    | "updated_at"
  > & { average_cost?: number }
) {
  const store = await getStore();
  const product: Product = {
    id: crypto.randomUUID(),
    company_id: store.company.id,
    ...input,
    average_cost: input.average_cost ?? input.cost_price,
    is_active: true,
    created_at: nowIso(),
    updated_at: nowIso(),
  };
  store.products.push(product);
  recomputeStock(store);
  await saveStore(store);
  return product;
}

export async function updateProduct(
  id: string,
  patch: Partial<
    Omit<Product, "id" | "company_id" | "created_at" | "updated_at">
  >
) {
  const store = await getStore();
  const idx = store.products.findIndex((p) => p.id === id);
  if (idx < 0) throw new Error("Produto não encontrado");
  store.products[idx] = {
    ...store.products[idx],
    ...patch,
    updated_at: nowIso(),
  };
  recomputeStock(store);
  await saveStore(store);
  return store.products[idx];
}

export async function deleteProduct(id: string) {
  return updateProduct(id, { is_active: false });
}

// —— Purchases ———————————————————————————————————————————

export async function listPurchases() {
  const store = await getStore();
  return [...store.purchases].sort((a, b) =>
    b.purchase_date.localeCompare(a.purchase_date)
  );
}

export async function getPurchase(id: string) {
  const store = await getStore();
  const purchase = store.purchases.find((p) => p.id === id);
  if (!purchase) return null;
  const items = store.purchaseItems.filter((i) => i.purchase_id === id);
  return { ...purchase, items };
}

export async function createPurchase(input: {
  supplier_id: string | null;
  invoice_number?: string | null;
  purchase_date: string;
  discount?: number;
  notes?: string | null;
  items: { product_id: string; quantity: number; unit_cost: number }[];
}) {
  if (!input.items.length) throw new Error("Informe ao menos um item");
  const store = await getStore();
  const purchaseId = crypto.randomUUID();
  const discount = input.discount ?? 0;
  const subtotal = input.items.reduce(
    (s, i) => s + i.quantity * i.unit_cost,
    0
  );
  const total = Math.round((subtotal - discount) * 100) / 100;

  const purchase: Purchase = {
    id: purchaseId,
    company_id: store.company.id,
    supplier_id: input.supplier_id,
    created_by: null,
    invoice_number: input.invoice_number ?? null,
    purchase_date: input.purchase_date,
    subtotal,
    discount,
    total,
    notes: input.notes ?? null,
    status: "confirmed",
    created_at: nowIso(),
    updated_at: nowIso(),
  };
  store.purchases.push(purchase);

  for (const item of input.items) {
    const product = store.products.find((p) => p.id === item.product_id);
    if (!product) throw new Error("Produto não encontrado");

    store.purchaseItems.push({
      id: crypto.randomUUID(),
      company_id: store.company.id,
      purchase_id: purchaseId,
      product_id: item.product_id,
      quantity: item.quantity,
      unit_cost: item.unit_cost,
      total_cost: item.quantity * item.unit_cost,
      created_at: nowIso(),
    });

    product.average_cost = computeAverageCost(
      product.quantity,
      product.average_cost,
      item.quantity,
      item.unit_cost
    );
    product.cost_price = item.unit_cost;
    product.quantity += item.quantity;
    product.updated_at = nowIso();

    store.movements.push({
      id: crypto.randomUUID(),
      company_id: store.company.id,
      product_id: item.product_id,
      created_by: null,
      type: "purchase",
      quantity: item.quantity,
      unit_cost: item.unit_cost,
      total_cost: item.quantity * item.unit_cost,
      reference_type: "purchase",
      reference_id: purchaseId,
      notes: null,
      occurred_at: nowIso(),
      created_at: nowIso(),
    });
  }

  store.company.cash_balance =
    Math.round((store.company.cash_balance - total) * 100) / 100;
  recomputeStock(store);
  await saveStore(store);
  return purchase;
}

// —— Sales ——————————————————————————————————————————————

export async function listSales() {
  const store = await getStore();
  return [...store.sales].sort((a, b) => b.sale_date.localeCompare(a.sale_date));
}

export async function getSale(id: string) {
  const store = await getStore();
  const sale = store.sales.find((s) => s.id === id);
  if (!sale) return null;
  const items = store.saleItems.filter((i) => i.sale_id === id);
  return { ...sale, items };
}

export async function createSale(input: {
  customer_id: string | null;
  sale_date: string;
  date_label?: string | null;
  payment_method?: PaymentMethod | null;
  status?: SaleStatus;
  discount?: number;
  notes?: string | null;
  deposit_1?: number;
  deposit_2?: number;
  items: {
    product_id: string;
    quantity: number;
    unit_price: number;
    unit_cost?: number;
    pack_quantity?: number;
  }[];
}) {
  if (!input.items.length) throw new Error("Informe ao menos um item");
  const store = await getStore();
  const saleId = crypto.randomUUID();
  const discount = input.discount ?? 0;

  let subtotal = 0;
  let costTotal = 0;
  const resolved: {
    product_id: string;
    pack_quantity: number;
    quantity: number;
    unit_price: number;
    unit_cost: number;
    total_price: number;
    total_cost: number;
  }[] = [];

  for (const item of input.items) {
    const product = store.products.find((p) => p.id === item.product_id);
    if (!product) throw new Error("Produto/peça não encontrado");
    if (product.quantity < item.quantity) {
      throw new Error(`Estoque insuficiente: ${product.name}`);
    }
    const unitCost = item.unit_cost ?? product.average_cost;
    const total_price = item.quantity * item.unit_price;
    const total_cost = item.quantity * unitCost;
    subtotal += total_price;
    costTotal += total_cost;
    resolved.push({
      product_id: item.product_id,
      pack_quantity: item.pack_quantity ?? 0,
      quantity: item.quantity,
      unit_price: item.unit_price,
      unit_cost: unitCost,
      total_price,
      total_cost,
    });
  }

  const total = Math.round((subtotal - discount) * 100) / 100;
  const grossProfit = Math.round((total - costTotal) * 100) / 100;
  const deposit1 = input.deposit_1 ?? total;
  const deposit2 = input.deposit_2 ?? 0;
  const totalDeposited = Math.round((deposit1 + deposit2) * 100) / 100;
  const saleNumber = `VD-${new Date().getFullYear()}-${String(store.sales.length + 1).padStart(3, "0")}`;

  const sale: Sale = {
    id: saleId,
    company_id: store.company.id,
    customer_id: input.customer_id,
    created_by: null,
    sale_number: saleNumber,
    sale_date: input.sale_date,
    date_label: input.date_label ?? null,
    status:
      input.status ??
      (totalDeposited + 0.01 >= total ? "paid" : "confirmed"),
    payment_method: input.payment_method ?? "pix",
    subtotal,
    discount,
    total,
    cost_total: costTotal,
    gross_profit: grossProfit,
    deposit_1: deposit1,
    deposit_2: deposit2,
    total_deposited: totalDeposited,
    credit_debit: 0,
    aporte: costTotal,
    notes: input.notes ?? null,
    created_at: nowIso(),
    updated_at: nowIso(),
  };
  store.sales.push(sale);

  for (const item of resolved) {
    const product = store.products.find((p) => p.id === item.product_id)!;
    product.quantity -= item.quantity;
    product.updated_at = nowIso();

    store.saleItems.push({
      id: crypto.randomUUID(),
      company_id: store.company.id,
      sale_id: saleId,
      ...item,
      created_at: nowIso(),
    });

    store.movements.push({
      id: crypto.randomUUID(),
      company_id: store.company.id,
      product_id: item.product_id,
      created_by: null,
      type: "sale",
      quantity: item.quantity,
      unit_cost: item.unit_cost,
      total_cost: item.total_cost,
      reference_type: "sale",
      reference_id: saleId,
      notes: null,
      occurred_at: nowIso(),
      created_at: nowIso(),
    });
  }

  // Caixa sobe pelo valor depositado (como na planilha)
  store.company.cash_balance =
    Math.round((store.company.cash_balance + totalDeposited) * 100) / 100;

  if (deposit1 > 0) {
    store.payments.push({
      id: crypto.randomUUID(),
      company_id: store.company.id,
      sale_id: saleId,
      expense_id: null,
      created_by: null,
      direction: "in",
      method: input.payment_method ?? "pix",
      amount: deposit1,
      payment_date: input.sale_date,
      notes: "Depósito 1",
      created_at: nowIso(),
    });
  }
  if (deposit2 > 0) {
    store.payments.push({
      id: crypto.randomUUID(),
      company_id: store.company.id,
      sale_id: saleId,
      expense_id: null,
      created_by: null,
      direction: "in",
      method: input.payment_method ?? "pix",
      amount: deposit2,
      payment_date: input.sale_date,
      notes: "Depósito 2",
      created_at: nowIso(),
    });
  }

  recomputeStock(store);
  await saveStore(store);
  return sale;
}

// —— Inventory / Losses ——————————————————————————————————

export async function listMovements() {
  const store = await getStore();
  return [...store.movements].sort(
    (a, b) =>
      new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime()
  );
}

export async function createLossMovement(input: {
  product_id: string;
  type: InventoryMovementType;
  quantity: number;
  notes?: string | null;
}) {
  const allowed: InventoryMovementType[] = [
    "broken",
    "lost",
    "stolen",
    "returned",
    "exchanged",
    "adjustment",
    "inventory",
  ];
  if (!allowed.includes(input.type)) {
    throw new Error("Tipo de movimentação inválido");
  }

  const store = await getStore();
  const product = store.products.find((p) => p.id === input.product_id);
  if (!product) throw new Error("Produto não encontrado");

  const delta = signedQuantity(input.type, input.quantity);
  const nextQty = product.quantity + delta;
  if (nextQty < 0) throw new Error("Quantidade resultante não pode ser negativa");

  product.quantity = nextQty;
  product.updated_at = nowIso();

  const movement: InventoryMovement = {
    id: crypto.randomUUID(),
    company_id: store.company.id,
    product_id: input.product_id,
    created_by: null,
    type: input.type,
    quantity: Math.abs(input.quantity),
    unit_cost: product.average_cost,
    total_cost: Math.abs(delta) * product.average_cost,
    reference_type: null,
    reference_id: null,
    notes: input.notes ?? null,
    occurred_at: nowIso(),
    created_at: nowIso(),
  };
  store.movements.push(movement);

  // Perdas (saída) não voltam ao caixa — patrimônio cai via stock_value
  if (input.type === "returned" && delta > 0) {
    // devolução ao estoque: não altera caixa aqui
  }

  recomputeStock(store);
  await saveStore(store);
  return movement;
}

export async function getProductLabel(productId: string) {
  const store = await getStore();
  return productName(store, productId);
}

// —— Expenses / Payments —————————————————————————————————

export async function listExpenses() {
  const store = await getStore();
  return [...store.expenses].sort((a, b) =>
    b.expense_date.localeCompare(a.expense_date)
  );
}

export async function createExpense(input: {
  category: ExpenseCategory;
  description: string;
  amount: number;
  expense_date: string;
  affects_cash?: boolean;
  notes?: string | null;
}) {
  const store = await getStore();
  const expense: Expense = {
    id: crypto.randomUUID(),
    company_id: store.company.id,
    created_by: null,
    category: input.category,
    description: input.description,
    amount: input.amount,
    expense_date: input.expense_date,
    affects_cash: input.affects_cash ?? true,
    notes: input.notes ?? null,
    created_at: nowIso(),
    updated_at: nowIso(),
  };
  store.expenses.push(expense);

  if (expense.affects_cash) {
    store.company.cash_balance =
      Math.round((store.company.cash_balance - expense.amount) * 100) / 100;
    store.company.updated_at = nowIso();
    store.payments.push({
      id: crypto.randomUUID(),
      company_id: store.company.id,
      sale_id: null,
      expense_id: expense.id,
      created_by: null,
      direction: "out",
      method: "transfer",
      amount: expense.amount,
      payment_date: expense.expense_date,
      notes: expense.description,
      created_at: nowIso(),
    });
  }

  await saveStore(store);
  return expense;
}

export async function listPayments() {
  const store = await getStore();
  return [...store.payments].sort((a, b) =>
    b.payment_date.localeCompare(a.payment_date)
  );
}

// —— Commission closings —————————————————————————————————

export async function listClosings() {
  const store = await getStore();
  return [...store.closings].sort((a, b) =>
    b.period_end.localeCompare(a.period_end)
  );
}

export async function createClosing(input: {
  period_start: string;
  period_end: string;
  notes?: string | null;
}) {
  const store = await getStore();
  const sales = store.sales.filter(
    (s) =>
      s.status !== "cancelled" &&
      s.sale_date >= input.period_start &&
      s.sale_date <= input.period_end
  );

  const totalSales = sales.reduce((s, x) => s + x.total, 0);
  // Na planilha, "TOTAL GERAL CUSTO" = soma do custo das peças vendidas
  const totalPurchases = sales.reduce((s, x) => s + x.cost_total, 0);
  const grossProfit = sales.reduce((s, x) => s + x.gross_profit, 0);
  const settings = store.settings;

  const calc = calculateClosing({
    totalPurchases,
    totalSales,
    grossProfit,
    andersonFixed: settings.anderson_fixed,
    marlonPercent: settings.marlon_percent,
    miguelPercent: settings.miguel_percent,
    ronaldoPercent: settings.ronaldo_percent,
  });

  const closing: CommissionClosing = {
    id: crypto.randomUUID(),
    company_id: store.company.id,
    created_by: null,
    period_start: input.period_start,
    period_end: input.period_end,
    total_purchases: calc.totalPurchases,
    total_sales: calc.totalSales,
    gross_profit: calc.grossProfit,
    anderson_amount: calc.andersonAmount,
    after_anderson: calc.afterAnderson,
    marlon_percent: calc.marlonPercent,
    marlon_amount: calc.marlonAmount,
    after_marlon: calc.afterMarlon,
    miguel_percent: calc.miguelPercent,
    miguel_amount: calc.miguelAmount,
    ronaldo_percent: calc.ronaldoPercent,
    ronaldo_amount: calc.ronaldoAmount,
    net_profit: calc.netProfit,
    notes: input.notes ?? null,
    status: "closed",
    closed_at: nowIso(),
    created_at: nowIso(),
    updated_at: nowIso(),
  };

  store.closings.push(closing);
  await saveStore(store);
  return closing;
}

// —— Search & reset ——————————————————————————————————————

export async function searchGlobal(query: string): Promise<GlobalSearchResult[]> {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const store = await getStore();
  const results: GlobalSearchResult[] = [];

  for (const c of store.customers) {
    if (
      c.name.toLowerCase().includes(q) ||
      c.phone?.includes(q) ||
      c.document?.includes(q) ||
      c.whatsapp?.includes(q)
    ) {
      results.push({
        type: "customer",
        id: c.id,
        title: c.name,
        subtitle: c.phone ?? c.document ?? "Cliente",
        href: `/clientes/${c.id}`,
      });
    }
  }

  for (const p of store.products) {
    if (
      p.name.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.brand?.toLowerCase().includes(q)
    ) {
      results.push({
        type: "product",
        id: p.id,
        title: p.name,
        subtitle: p.code,
        href: `/produtos`,
      });
    }
  }

  for (const s of store.suppliers) {
    if (s.name.toLowerCase().includes(q) || s.document?.includes(q)) {
      results.push({
        type: "supplier",
        id: s.id,
        title: s.name,
        subtitle: s.document ?? "Fornecedor",
        href: `/compras`,
      });
    }
  }

  for (const s of store.sales) {
    if (s.sale_number?.toLowerCase().includes(q)) {
      results.push({
        type: "sale",
        id: s.id,
        title: s.sale_number,
        subtitle: s.sale_date,
        href: `/vendas`,
      });
    }
  }

  return results.slice(0, 20);
}

export async function resetDemoData() {
  return resetStore();
}

export async function getStoreSnapshot() {
  return getStore();
}

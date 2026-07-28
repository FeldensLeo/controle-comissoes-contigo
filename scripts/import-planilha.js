const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");

const CID = "00000000-0000-4000-8000-000000000001";
const now = "2026-07-27T12:00:00.000Z";

function excelDate(n) {
  if (typeof n === "number") {
    const d = new Date(Date.UTC(1899, 11, 30) + n * 86400000);
    return d.toISOString().slice(0, 10);
  }
  if (typeof n === "string" && n.includes("/")) {
    // keep label like 14/07 A 15/07 — use midpoint approx
    return { label: n, iso: "2026-07-14" };
  }
  return String(n || "");
}

function uid(n) {
  return `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
}

const wb = XLSX.readFile(path.join(process.cwd(), ".data", "planilha-original.xlsx"));
const rows = XLSX.utils.sheet_to_json(wb.Sheets.Planilha1, {
  header: 1,
  defval: "",
});

const customersMap = new Map();
const productsMap = new Map();
const sales = [];
const saleItems = [];
const payments = [];

let customerSeq = 21;
let productSeq = 101;
let saleSeq = 61;
let itemSeq = 71;
let paySeq = 95;

function ensureCustomer(name) {
  const key = String(name).trim().toUpperCase();
  if (!key) return null;
  if (customersMap.has(key)) return customersMap.get(key);
  const id = uid(customerSeq++);
  const customer = {
    id,
    company_id: CID,
    name: String(name).trim(),
    phone: null,
    whatsapp: null,
    email: null,
    company_name: null,
    document: null,
    notes: null,
    is_active: true,
    created_at: now,
    updated_at: now,
  };
  customersMap.set(key, customer);
  return customer;
}

function ensureProduct(code, name, unitCost, unitSale) {
  const key = String(code).trim().toUpperCase();
  if (productsMap.has(key)) {
    const p = productsMap.get(key);
    return p;
  }
  const id = uid(productSeq++);
  const product = {
    id,
    company_id: CID,
    supplier_id: "00000000-0000-4000-8000-000000000011",
    code: String(code).trim(),
    name: String(name).trim(),
    brand: "Samsung",
    category: "Peça",
    cost_price: Number(unitCost) || 0,
    average_cost: Number(unitCost) || 0,
    sale_price: Number(unitSale) || 0,
    quantity: 5000,
    min_stock: 10,
    location: "Estoque peças",
    notes: null,
    is_active: true,
    created_at: now,
    updated_at: now,
  };
  productsMap.set(key, product);
  return product;
}

for (let i = 0; i < rows.length; i++) {
  const r = rows[i];
  if (!r || !r[2] || r[2] === "CÓDIGO") continue;
  if (typeof r[5] !== "number" && !Number(r[5])) continue;

  const rawDate = excelDate(r[0]);
  const saleDate =
    typeof rawDate === "object" ? rawDate.iso : rawDate || "2026-07-01";
  const dateLabel = typeof rawDate === "object" ? rawDate.label : null;

  const customer = ensureCustomer(r[1]);
  const product = ensureProduct(r[2], r[3], r[6], r[8]);
  const pack = Number(r[4]) || 0;
  const qty = Number(r[5]) || 0;
  const unitCost = Number(r[6]) || 0;
  const totalCost = Number(r[7]) || qty * unitCost;
  const unitSale = Number(r[8]) || 0;
  const totalSale = Number(r[9]) || qty * unitSale;
  const dep1 = Number(r[10]) || 0;
  const dep2 = Number(r[11]) || 0;
  // In first block col12 is credit/debit; in second block it's total deposited
  let totalDep = Number(r[12]) || 0;
  if (!totalDep && (dep1 || dep2)) totalDep = dep1 + (Number(r[11]) ? dep2 : 0);
  // Prefer explicit total when it looks like deposited total matching sale
  if (Math.abs((dep1 + dep2) - totalSale) < 0.05) totalDep = dep1 + dep2;
  if (!totalDep) totalDep = dep1 + dep2;

  const saleId = uid(saleSeq++);
  const gross = Math.round((totalSale - totalCost) * 100) / 100;
  const status = totalDep + 0.01 >= totalSale ? "paid" : "confirmed";

  sales.push({
    id: saleId,
    company_id: CID,
    customer_id: customer?.id ?? null,
    created_by: null,
    sale_number: `VD-2026-${String(sales.length + 1).padStart(3, "0")}`,
    sale_date: saleDate,
    date_label: dateLabel,
    status,
    payment_method: "pix",
    subtotal: totalSale,
    discount: 0,
    total: totalSale,
    cost_total: totalCost,
    gross_profit: gross,
    deposit_1: dep1,
    deposit_2: dep2,
    total_deposited: totalDep || dep1,
    credit_debit: 0,
    aporte: totalCost,
    notes: null,
    created_at: now,
    updated_at: now,
  });

  saleItems.push({
    id: uid(itemSeq++),
    company_id: CID,
    sale_id: saleId,
    product_id: product.id,
    pack_quantity: pack,
    quantity: qty,
    unit_price: unitSale,
    unit_cost: unitCost,
    total_price: totalSale,
    total_cost: totalCost,
    created_at: now,
  });

  if (dep1 > 0) {
    payments.push({
      id: uid(paySeq++),
      company_id: CID,
      sale_id: saleId,
      expense_id: null,
      created_by: null,
      direction: "in",
      method: "pix",
      amount: dep1,
      payment_date: saleDate,
      notes: "Depósito 1",
      created_at: now,
    });
  }
  if (dep2 > 0) {
    payments.push({
      id: uid(paySeq++),
      company_id: CID,
      sale_id: saleId,
      expense_id: null,
      created_by: null,
      direction: "in",
      method: "pix",
      amount: dep2,
      payment_date: saleDate,
      notes: "Depósito 2",
      created_at: now,
    });
  }
}

const products = [...productsMap.values()];
const customers = [...customersMap.values()];
const totalSales = sales.reduce((s, x) => s + x.total, 0);
const totalCost = sales.reduce((s, x) => s + x.cost_total, 0);
const stockValue =
  Math.round(
    products.reduce((s, p) => s + p.quantity * p.average_cost, 0) * 100
  ) / 100;

const store = {
  company: {
    id: CID,
    name: "CONTIGO",
    trade_name: "Controle de Comissões - CONTIGO",
    document: "12.345.678/0001-90",
    email: "contato@contigo.com.br",
    phone: "(51) 3333-4444",
    address: "Porto Alegre, RS",
    initial_capital: 150000,
    cash_balance: Math.round((totalSales - 5000) * 100) / 100,
    stock_value: stockValue,
    is_active: true,
    created_at: now,
    updated_at: now,
  },
  settings: {
    id: uid(2),
    company_id: CID,
    marlon_percent: 3,
    miguel_percent: 70,
    ronaldo_percent: 30,
    anderson_fixed: 1200,
    low_stock_alert: true,
    currency: "BRL",
    created_at: now,
    updated_at: now,
  },
  suppliers: [
    {
      id: uid(11),
      company_id: CID,
      name: "Samsung / ABC SAM",
      document: null,
      email: null,
      phone: null,
      whatsapp: null,
      address: null,
      notes: "Aporte ABC SAM",
      is_active: true,
      created_at: now,
      updated_at: now,
    },
  ],
  customers,
  customerHistory: [],
  products,
  purchases: [],
  purchaseItems: [],
  sales,
  saleItems,
  movements: [],
  expenses: [
    {
      id: uid(91),
      company_id: CID,
      created_by: null,
      category: "salary",
      description: "Anderson — fechamento",
      amount: 1200,
      expense_date: "2026-07-17",
      affects_cash: false,
      notes: "Descontado no fechamento",
      created_at: now,
      updated_at: now,
    },
  ],
  payments,
  closings: [
    {
      id: uid(201),
      company_id: CID,
      created_by: null,
      period_start: "2026-06-27",
      period_end: "2026-07-04",
      total_purchases: 92887.94,
      total_sales: 107500.31,
      gross_profit: 14612.37,
      anderson_amount: 1200,
      after_anderson: 13412.37,
      marlon_percent: 3,
      marlon_amount: 402.37,
      after_marlon: 13010,
      miguel_percent: 70,
      miguel_amount: 9107,
      ronaldo_percent: 30,
      ronaldo_amount: 3903,
      net_profit: 13010,
      notes: "FECHAMENTO 04/07/26",
      status: "closed",
      closed_at: now,
      created_at: now,
      updated_at: now,
    },
    {
      id: uid(202),
      company_id: CID,
      created_by: null,
      period_start: "2026-07-05",
      period_end: "2026-07-17",
      total_purchases: 86417.59,
      total_sales: 101004,
      gross_profit: 14586.41,
      anderson_amount: 1200,
      after_anderson: 13386.41,
      marlon_percent: 3,
      marlon_amount: 401.59,
      after_marlon: 12984.82,
      miguel_percent: 70,
      miguel_amount: 9089.37,
      ronaldo_percent: 30,
      ronaldo_amount: 3895.45,
      net_profit: 12984.82,
      notes: "FECHAMENTO 17/07/26",
      status: "closed",
      closed_at: now,
      updated_at: now,
      created_at: now,
    },
  ],
};

fs.writeFileSync(
  path.join(process.cwd(), ".data", "demo-store.json"),
  JSON.stringify(store, null, 2)
);

console.log({
  customers: customers.length,
  products: products.length,
  sales: sales.length,
  totalSales,
  totalCost,
  profit: totalSales - totalCost,
});

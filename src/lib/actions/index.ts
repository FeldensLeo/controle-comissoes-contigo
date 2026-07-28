"use server";

import { revalidatePath } from "next/cache";
import * as repo from "@/lib/data/repository";
import { requireCanWrite, requireAdmin } from "@/lib/auth/permissions";
import type {
  CustomerHistoryType,
  ExpenseCategory,
  InventoryMovementType,
  PaymentMethod,
  SaleStatus,
} from "@/types/database";

function revalidateAll() {
  revalidatePath("/", "layout");
}

export async function actionGetDashboard() {
  return repo.getDashboardMetrics();
}

export async function actionListCustomers() {
  return repo.listCustomers();
}

export async function actionGetCustomer(id: string) {
  const customer = await repo.getCustomer(id);
  const history = customer ? await repo.listCustomerHistory(id) : [];
  const sales = customer
    ? (await repo.listSales()).filter((s) => s.customer_id === id)
    : [];
  return { customer, history, sales };
}

export async function actionCreateCustomer(formData: FormData) {
  await requireCanWrite();
  await repo.createCustomer({
    name: String(formData.get("name") || "").trim(),
    phone: String(formData.get("phone") || "") || null,
    whatsapp: String(formData.get("whatsapp") || "") || null,
    email: String(formData.get("email") || "") || null,
    company_name: String(formData.get("company_name") || "") || null,
    document: String(formData.get("document") || "") || null,
    notes: String(formData.get("notes") || "") || null,
  });
  revalidateAll();
}

export async function actionUpdateCustomer(id: string, formData: FormData) {
  await requireCanWrite();
  await repo.updateCustomer(id, {
    name: String(formData.get("name") || "").trim(),
    phone: String(formData.get("phone") || "") || null,
    whatsapp: String(formData.get("whatsapp") || "") || null,
    email: String(formData.get("email") || "") || null,
    company_name: String(formData.get("company_name") || "") || null,
    document: String(formData.get("document") || "") || null,
    notes: String(formData.get("notes") || "") || null,
  });
  revalidateAll();
}

export async function actionDeleteCustomer(id: string) {
  await requireCanWrite();
  await repo.deleteCustomer(id);
  revalidateAll();
}

export async function actionAddHistory(formData: FormData) {
  await requireCanWrite();
  await repo.addCustomerHistory({
    customer_id: String(formData.get("customer_id")),
    type: String(formData.get("type")) as CustomerHistoryType,
    title: String(formData.get("title") || "") || null,
    content: String(formData.get("content") || ""),
  });
  revalidateAll();
}

export async function actionListProducts() {
  return repo.listProducts();
}

export async function actionCreateProduct(formData: FormData) {
  await requireCanWrite();
  await repo.createProduct({
    supplier_id: String(formData.get("supplier_id") || "") || null,
    code: String(formData.get("code") || "").trim(),
    name: String(formData.get("name") || "").trim(),
    brand: String(formData.get("brand") || "") || null,
    category: String(formData.get("category") || "") || null,
    cost_price: Number(formData.get("cost_price") || 0),
    sale_price: Number(formData.get("sale_price") || 0),
    quantity: Number(formData.get("quantity") || 0),
    min_stock: Number(formData.get("min_stock") || 0),
    location: String(formData.get("location") || "") || null,
    notes: String(formData.get("notes") || "") || null,
  });
  revalidateAll();
}

export async function actionUpdateProduct(id: string, formData: FormData) {
  await requireCanWrite();
  await repo.updateProduct(id, {
    code: String(formData.get("code") || "").trim(),
    name: String(formData.get("name") || "").trim(),
    brand: String(formData.get("brand") || "") || null,
    category: String(formData.get("category") || "") || null,
    cost_price: Number(formData.get("cost_price") || 0),
    sale_price: Number(formData.get("sale_price") || 0),
    min_stock: Number(formData.get("min_stock") || 0),
    location: String(formData.get("location") || "") || null,
    notes: String(formData.get("notes") || "") || null,
    supplier_id: String(formData.get("supplier_id") || "") || null,
  });
  revalidateAll();
}

export async function actionDeleteProduct(id: string) {
  await requireCanWrite();
  await repo.deleteProduct(id);
  revalidateAll();
}

export async function actionListSuppliers() {
  return repo.listSuppliers();
}

export async function actionCreateSupplier(formData: FormData) {
  await requireCanWrite();
  await repo.createSupplier({
    name: String(formData.get("name") || "").trim(),
    document: String(formData.get("document") || "") || null,
    email: String(formData.get("email") || "") || null,
    phone: String(formData.get("phone") || "") || null,
    whatsapp: String(formData.get("whatsapp") || "") || null,
    address: String(formData.get("address") || "") || null,
    notes: String(formData.get("notes") || "") || null,
  });
  revalidateAll();
}

export async function actionUpdateSupplier(id: string, formData: FormData) {
  await requireCanWrite();
  await repo.updateSupplier(id, {
    name: String(formData.get("name") || "").trim(),
    document: String(formData.get("document") || "") || null,
    email: String(formData.get("email") || "") || null,
    phone: String(formData.get("phone") || "") || null,
    whatsapp: String(formData.get("whatsapp") || "") || null,
    address: String(formData.get("address") || "") || null,
    notes: String(formData.get("notes") || "") || null,
  });
  revalidateAll();
}

export async function actionDeleteSupplier(id: string) {
  await requireCanWrite();
  await repo.deleteSupplier(id);
  revalidateAll();
}

export async function actionListPurchases() {
  return repo.listPurchases();
}

export async function actionCreatePurchase(payload: {
  supplier_id: string | null;
  invoice_number?: string | null;
  purchase_date: string;
  discount?: number;
  notes?: string | null;
  items: { product_id: string; quantity: number; unit_cost: number }[];
}) {
  await requireCanWrite();
  const purchase = await repo.createPurchase(payload);
  revalidateAll();
  return purchase;
}

export async function actionListSales() {
  return repo.listSales();
}

export async function actionCreateSale(payload: {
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
  await requireCanWrite();
  const sale = await repo.createSale(payload);
  revalidateAll();
  return sale;
}

export async function actionUpdateSaleStatus(
  id: string,
  status: "paid" | "confirmed"
) {
  await requireCanWrite();
  await repo.updateSaleStatus(id, status);
  revalidateAll();
}

export async function actionUpdateCompany(formData: FormData) {
  await requireCanWrite();
  await repo.updateCompany({
    name: String(formData.get("name") || "").trim(),
    trade_name: String(formData.get("trade_name") || "") || null,
    document: String(formData.get("document") || "") || null,
    email: String(formData.get("email") || "") || null,
    phone: String(formData.get("phone") || "") || null,
    address: String(formData.get("address") || "") || null,
    initial_capital: Number(formData.get("initial_capital") || 0),
  });
  revalidateAll();
}

export async function actionListMovements() {
  return repo.listMovements();
}

export async function actionCreateLoss(payload: {
  product_id: string;
  type: InventoryMovementType;
  quantity: number;
  notes?: string | null;
}) {
  await requireCanWrite();
  const movement = await repo.createLossMovement(payload);
  revalidateAll();
  return movement;
}

export async function actionListExpenses() {
  return repo.listExpenses();
}

export async function actionCreateExpense(formData: FormData) {
  await requireCanWrite();
  await repo.createExpense({
    category: String(formData.get("category")) as ExpenseCategory,
    description: String(formData.get("description") || ""),
    amount: Number(formData.get("amount") || 0),
    expense_date: String(formData.get("expense_date")),
    affects_cash: formData.get("affects_cash") !== "false",
    notes: String(formData.get("notes") || "") || null,
  });
  revalidateAll();
}

export async function actionListPayments() {
  return repo.listPayments();
}

export async function actionGetSettings() {
  return repo.getSettings();
}

export async function actionUpdateSettings(formData: FormData) {
  await requireCanWrite();
  await repo.updateSettings({
    anderson_fixed: Number(formData.get("anderson_fixed") || 0),
    marlon_percent: Number(formData.get("marlon_percent") || 0),
    miguel_percent: Number(formData.get("miguel_percent") || 0),
    ronaldo_percent: Number(formData.get("ronaldo_percent") || 0),
  });
  revalidateAll();
}

export async function actionListClosings() {
  return repo.listClosings();
}

export async function actionCreateClosing(formData: FormData) {
  await requireCanWrite();
  const closing = await repo.createClosing({
    period_start: String(formData.get("period_start")),
    period_end: String(formData.get("period_end")),
    notes: String(formData.get("notes") || "") || null,
  });
  revalidateAll();
  return closing;
}

export async function actionSearch(query: string) {
  return repo.searchGlobal(query);
}

export async function actionGetFinancial() {
  const snapshot = await repo.getFinancialSnapshot();
  const expenses = await repo.listExpenses();
  const payments = await repo.listPayments();
  const sales = await repo.listSales();
  const purchases = await repo.listPurchases();
  const metrics = await repo.getDashboardMetrics();
  return { snapshot, expenses, payments, sales, purchases, metrics };
}

export async function actionResetDemo() {
  await requireAdmin();
  await repo.resetDemoData();
  revalidateAll();
}

export async function actionGetReportData() {
  const store = await repo.getStoreSnapshot();
  const metrics = await repo.getDashboardMetrics();
  return { store, metrics };
}

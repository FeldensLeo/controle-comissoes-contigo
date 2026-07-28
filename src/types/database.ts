export type UserRole = "admin" | "gerente" | "financeiro" | "vendedor";

export type SaleStatus =
  | "draft"
  | "confirmed"
  | "paid"
  | "partially_paid"
  | "cancelled";

export type PaymentMethod =
  | "cash"
  | "pix"
  | "debit"
  | "credit"
  | "transfer"
  | "boleto"
  | "other";

export type InventoryMovementType =
  | "purchase"
  | "sale"
  | "broken"
  | "lost"
  | "stolen"
  | "returned"
  | "exchanged"
  | "adjustment"
  | "inventory";

export type CustomerHistoryType =
  | "call"
  | "whatsapp"
  | "email"
  | "visit"
  | "note";

export type AttachmentEntity =
  | "customer"
  | "sale"
  | "purchase"
  | "product"
  | "expense"
  | "closing";

export type ExpenseCategory =
  | "salary"
  | "commission"
  | "rent"
  | "utilities"
  | "logistics"
  | "marketing"
  | "taxes"
  | "loss"
  | "other";

export interface Company {
  id: string;
  name: string;
  trade_name: string | null;
  document: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  initial_capital: number;
  cash_balance: number;
  stock_value: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  company_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Settings {
  id: string;
  company_id: string;
  marlon_percent: number;
  miguel_percent: number;
  ronaldo_percent: number;
  anderson_fixed: number;
  low_stock_alert: boolean;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  company_id: string;
  name: string;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  company_name: string | null;
  document: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CustomerHistory {
  id: string;
  company_id: string;
  customer_id: string;
  created_by: string | null;
  type: CustomerHistoryType;
  title: string | null;
  content: string;
  occurred_at: string;
  created_at: string;
}

export interface Supplier {
  id: string;
  company_id: string;
  name: string;
  document: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  company_id: string;
  supplier_id: string | null;
  code: string;
  name: string;
  brand: string | null;
  category: string | null;
  cost_price: number;
  average_cost: number;
  sale_price: number;
  quantity: number;
  min_stock: number;
  location: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface InventoryMovement {
  id: string;
  company_id: string;
  product_id: string;
  created_by: string | null;
  type: InventoryMovementType;
  quantity: number;
  unit_cost: number;
  total_cost: number;
  reference_type: string | null;
  reference_id: string | null;
  notes: string | null;
  occurred_at: string;
  created_at: string;
}

export interface Purchase {
  id: string;
  company_id: string;
  supplier_id: string | null;
  created_by: string | null;
  invoice_number: string | null;
  purchase_date: string;
  subtotal: number;
  discount: number;
  total: number;
  notes: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface PurchaseItem {
  id: string;
  company_id: string;
  purchase_id: string;
  product_id: string;
  quantity: number;
  unit_cost: number;
  total_cost: number;
  created_at: string;
}

export interface Sale {
  id: string;
  company_id: string;
  customer_id: string | null;
  created_by: string | null;
  sale_number: string | null;
  sale_date: string;
  date_label: string | null;
  status: SaleStatus;
  payment_method: PaymentMethod | null;
  subtotal: number;
  discount: number;
  total: number;
  cost_total: number;
  gross_profit: number;
  deposit_1: number;
  deposit_2: number;
  total_deposited: number;
  credit_debit: number;
  aporte: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface SaleItem {
  id: string;
  company_id: string;
  sale_id: string;
  product_id: string;
  pack_quantity: number;
  quantity: number;
  unit_price: number;
  unit_cost: number;
  total_price: number;
  total_cost: number;
  created_at: string;
}

export interface Expense {
  id: string;
  company_id: string;
  created_by: string | null;
  category: ExpenseCategory;
  description: string;
  amount: number;
  expense_date: string;
  affects_cash: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  company_id: string;
  sale_id: string | null;
  expense_id: string | null;
  created_by: string | null;
  direction: "in" | "out";
  method: PaymentMethod;
  amount: number;
  payment_date: string;
  notes: string | null;
  created_at: string;
}

export interface CommissionClosing {
  id: string;
  company_id: string;
  created_by: string | null;
  period_start: string;
  period_end: string;
  total_purchases: number;
  total_sales: number;
  gross_profit: number;
  anderson_amount: number;
  after_anderson: number;
  marlon_percent: number;
  marlon_amount: number;
  after_marlon: number;
  miguel_percent: number;
  miguel_amount: number;
  ronaldo_percent: number;
  ronaldo_amount: number;
  net_profit: number;
  notes: string | null;
  status: string;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Attachment {
  id: string;
  company_id: string;
  uploaded_by: string | null;
  entity_type: AttachmentEntity;
  entity_id: string;
  file_name: string;
  file_path: string;
  file_size: number | null;
  mime_type: string | null;
  created_at: string;
}

export interface CompanyFinancialSnapshot {
  company_id: string;
  name: string;
  initial_capital: number;
  cash_balance: number;
  stock_value: number;
  net_worth: number;
  updated_at: string;
}

export interface MonthlyChartPoint {
  month: string;
  sales: number;
  profit: number;
  purchases: number;
}

export interface DashboardMetrics {
  netWorth: number;
  cashBalance: number;
  stockValue: number;
  grossProfit: number;
  netProfitEstimate: number;
  commissionsTotal: number;
  totalSold: number;
  salesCount: number;
  productsInStock: number;
  lowStockCount: number;
  lowStockProducts: Product[];
  monthly: MonthlyChartPoint[];
  recentMovements: InventoryMovement[];
}

export interface GlobalSearchResult {
  type: "customer" | "product" | "sale" | "supplier" | "purchase";
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

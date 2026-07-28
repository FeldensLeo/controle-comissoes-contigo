import type {
  CommissionClosing,
  Company,
  Customer,
  CustomerHistory,
  Expense,
  InventoryMovement,
  Payment,
  Product,
  Purchase,
  PurchaseItem,
  Sale,
  SaleItem,
  Settings,
  Supplier,
} from "@/types/database";
import type { AppUser } from "@/types/auth";
import { hashPassword } from "@/lib/auth/password";
import planilhaSeed from "@/lib/demo/planilha-seed.json";

export interface DemoStore {
  company: Company;
  settings: Settings;
  suppliers: Supplier[];
  customers: Customer[];
  customerHistory: CustomerHistory[];
  products: Product[];
  purchases: Purchase[];
  purchaseItems: PurchaseItem[];
  sales: Sale[];
  saleItems: SaleItem[];
  movements: InventoryMovement[];
  expenses: Expense[];
  payments: Payment[];
  closings: CommissionClosing[];
  users: AppUser[];
}

export const COMPANY_ID = "00000000-0000-4000-8000-000000000001";

function createAdminUser(): AppUser {
  const now = new Date().toISOString();
  return {
    id: "00000000-0000-4000-8000-000000000010",
    email: "admin@contigo.local",
    full_name: "Administrador",
    password_hash: hashPassword("admin123"),
    role: "admin",
    is_active: true,
    created_at: now,
    updated_at: now,
  };
}

/** Seed baseado na planilha original de controle de comissões */
export function createSeedStore(): DemoStore {
  const base = structuredClone(planilhaSeed) as Omit<DemoStore, "users">;
  return {
    ...base,
    users: [createAdminUser()],
  };
}

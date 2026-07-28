export const APP_NAME = "CONTIGO";
export const APP_FULL_NAME = "Controle de Comissões - CONTIGO";

export const ROLES = {
  admin: "Administrador",
  gerente: "Gerente",
  financeiro: "Financeiro",
  vendedor: "Vendedor",
} as const;

export type UserRole = keyof typeof ROLES;

export const NAV_ITEMS = [
  { title: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  { title: "Clientes", href: "/clientes", icon: "Users" },
  { title: "Produtos", href: "/produtos", icon: "Package" },
  { title: "Compras", href: "/compras", icon: "Truck" },
  { title: "Estoque", href: "/estoque", icon: "Warehouse" },
  { title: "Lançamentos", href: "/vendas", icon: "ShoppingCart" },
  { title: "Financeiro", href: "/financeiro", icon: "Wallet" },
  { title: "Comissões", href: "/comissoes", icon: "Percent" },
  { title: "Relatórios", href: "/relatorios", icon: "FileBarChart" },
  { title: "Contextualização", href: "/contextualizacao", icon: "BookOpen" },
  { title: "Configurações", href: "/configuracoes", icon: "Settings" },
] as const;

export const DEFAULT_COMMISSIONS = {
  marlonPercent: 3,
  miguelPercent: 70,
  ronaldoPercent: 30,
  andersonFixed: 1200,
} as const;

export const INVENTORY_MOVEMENT_TYPES = {
  purchase: "Compra",
  sale: "Venda",
  broken: "Quebrado",
  lost: "Perdido",
  stolen: "Roubado",
  returned: "Devolvido",
  exchanged: "Trocado",
  adjustment: "Ajuste",
  inventory: "Inventário",
} as const;

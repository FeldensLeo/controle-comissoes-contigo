-- CONTIGO — Schema inicial multi-tenant
-- Execute no SQL Editor do Supabase ou via CLI

create extension if not exists "pgcrypto";

-- =============================================================================
-- ENUMS
-- =============================================================================

create type public.user_role as enum ('admin', 'gerente', 'financeiro', 'vendedor');

create type public.sale_status as enum (
  'draft',
  'confirmed',
  'paid',
  'partially_paid',
  'cancelled'
);

create type public.payment_method as enum (
  'cash',
  'pix',
  'debit',
  'credit',
  'transfer',
  'boleto',
  'other'
);

create type public.inventory_movement_type as enum (
  'purchase',
  'sale',
  'broken',
  'lost',
  'stolen',
  'returned',
  'exchanged',
  'adjustment',
  'inventory'
);

create type public.customer_history_type as enum (
  'call',
  'whatsapp',
  'email',
  'visit',
  'note'
);

create type public.attachment_entity as enum (
  'customer',
  'sale',
  'purchase',
  'product',
  'expense',
  'closing'
);

create type public.expense_category as enum (
  'salary',
  'commission',
  'rent',
  'utilities',
  'logistics',
  'marketing',
  'taxes',
  'loss',
  'other'
);

-- =============================================================================
-- COMPANIES (multi-tenant root)
-- =============================================================================

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  trade_name text,
  document text,
  email text,
  phone text,
  address text,
  initial_capital numeric(14, 2) not null default 0,
  cash_balance numeric(14, 2) not null default 0,
  stock_value numeric(14, 2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.companies is 'Empresas (tenant). Patrimônio = caixa + estoque.';
comment on column public.companies.cash_balance is 'Dinheiro em caixa atual.';
comment on column public.companies.stock_value is 'Valor total do estoque (custo médio).';

-- =============================================================================
-- PROFILES (auth.users + company + role)
-- =============================================================================

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  company_id uuid not null references public.companies (id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  role public.user_role not null default 'vendedor',
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_company_id_idx on public.profiles (company_id);

-- =============================================================================
-- SETTINGS / COMMISSION CONFIG
-- =============================================================================

create table public.settings (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null unique references public.companies (id) on delete cascade,
  marlon_percent numeric(5, 2) not null default 3.00,
  miguel_percent numeric(5, 2) not null default 70.00,
  ronaldo_percent numeric(5, 2) not null default 30.00,
  anderson_fixed numeric(14, 2) not null default 1200.00,
  low_stock_alert boolean not null default true,
  currency text not null default 'BRL',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint settings_miguel_ronaldo_sum check (miguel_percent + ronaldo_percent = 100)
);

-- =============================================================================
-- SUPPLIERS
-- =============================================================================

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  name text not null,
  document text,
  email text,
  phone text,
  whatsapp text,
  address text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index suppliers_company_id_idx on public.suppliers (company_id);
create index suppliers_name_idx on public.suppliers (company_id, name);

-- =============================================================================
-- CUSTOMERS
-- =============================================================================

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  name text not null,
  phone text,
  whatsapp text,
  email text,
  company_name text,
  document text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index customers_company_id_idx on public.customers (company_id);
create index customers_name_idx on public.customers (company_id, name);
create index customers_document_idx on public.customers (company_id, document);
create index customers_phone_idx on public.customers (company_id, phone);

create table public.customer_history (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  customer_id uuid not null references public.customers (id) on delete cascade,
  created_by uuid references public.profiles (id) on delete set null,
  type public.customer_history_type not null default 'note',
  title text,
  content text not null,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index customer_history_customer_id_idx on public.customer_history (customer_id, occurred_at desc);

-- =============================================================================
-- PRODUCTS + INVENTORY
-- =============================================================================

create table public.products (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  supplier_id uuid references public.suppliers (id) on delete set null,
  code text not null,
  name text not null,
  brand text,
  category text,
  cost_price numeric(14, 2) not null default 0,
  average_cost numeric(14, 2) not null default 0,
  sale_price numeric(14, 2) not null default 0,
  quantity numeric(14, 3) not null default 0,
  min_stock numeric(14, 3) not null default 0,
  location text,
  notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, code)
);

create index products_company_id_idx on public.products (company_id);
create index products_name_idx on public.products (company_id, name);
create index products_brand_idx on public.products (company_id, brand);

create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  created_by uuid references public.profiles (id) on delete set null,
  type public.inventory_movement_type not null,
  quantity numeric(14, 3) not null,
  unit_cost numeric(14, 2) not null default 0,
  total_cost numeric(14, 2) not null default 0,
  reference_type text,
  reference_id uuid,
  notes text,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index inventory_movements_company_id_idx on public.inventory_movements (company_id, occurred_at desc);
create index inventory_movements_product_id_idx on public.inventory_movements (product_id, occurred_at desc);

-- =============================================================================
-- PURCHASES
-- =============================================================================

create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  supplier_id uuid references public.suppliers (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null,
  invoice_number text,
  purchase_date date not null default current_date,
  subtotal numeric(14, 2) not null default 0,
  discount numeric(14, 2) not null default 0,
  total numeric(14, 2) not null default 0,
  notes text,
  status text not null default 'confirmed',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index purchases_company_id_idx on public.purchases (company_id, purchase_date desc);

create table public.purchase_items (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  purchase_id uuid not null references public.purchases (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  quantity numeric(14, 3) not null,
  unit_cost numeric(14, 2) not null,
  total_cost numeric(14, 2) not null,
  created_at timestamptz not null default now()
);

create index purchase_items_purchase_id_idx on public.purchase_items (purchase_id);

-- =============================================================================
-- SALES
-- =============================================================================

create table public.sales (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  customer_id uuid references public.customers (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null,
  sale_number text,
  sale_date date not null default current_date,
  status public.sale_status not null default 'confirmed',
  payment_method public.payment_method,
  subtotal numeric(14, 2) not null default 0,
  discount numeric(14, 2) not null default 0,
  total numeric(14, 2) not null default 0,
  cost_total numeric(14, 2) not null default 0,
  gross_profit numeric(14, 2) not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index sales_company_id_idx on public.sales (company_id, sale_date desc);
create index sales_customer_id_idx on public.sales (customer_id);

create table public.sale_items (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  sale_id uuid not null references public.sales (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  quantity numeric(14, 3) not null,
  unit_price numeric(14, 2) not null,
  unit_cost numeric(14, 2) not null default 0,
  total_price numeric(14, 2) not null,
  total_cost numeric(14, 2) not null default 0,
  created_at timestamptz not null default now()
);

create index sale_items_sale_id_idx on public.sale_items (sale_id);

-- =============================================================================
-- EXPENSES / PAYMENTS
-- =============================================================================

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  created_by uuid references public.profiles (id) on delete set null,
  category public.expense_category not null default 'other',
  description text not null,
  amount numeric(14, 2) not null,
  expense_date date not null default current_date,
  affects_cash boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index expenses_company_id_idx on public.expenses (company_id, expense_date desc);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  sale_id uuid references public.sales (id) on delete set null,
  expense_id uuid references public.expenses (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null,
  direction text not null check (direction in ('in', 'out')),
  method public.payment_method not null default 'pix',
  amount numeric(14, 2) not null,
  payment_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);

create index payments_company_id_idx on public.payments (company_id, payment_date desc);

-- =============================================================================
-- COMMISSION CLOSINGS
-- =============================================================================

create table public.commission_closings (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  created_by uuid references public.profiles (id) on delete set null,
  period_start date not null,
  period_end date not null,
  total_purchases numeric(14, 2) not null default 0,
  total_sales numeric(14, 2) not null default 0,
  gross_profit numeric(14, 2) not null default 0,
  anderson_amount numeric(14, 2) not null default 0,
  after_anderson numeric(14, 2) not null default 0,
  marlon_percent numeric(5, 2) not null,
  marlon_amount numeric(14, 2) not null default 0,
  after_marlon numeric(14, 2) not null default 0,
  miguel_percent numeric(5, 2) not null,
  miguel_amount numeric(14, 2) not null default 0,
  ronaldo_percent numeric(5, 2) not null,
  ronaldo_amount numeric(14, 2) not null default 0,
  net_profit numeric(14, 2) not null default 0,
  notes text,
  status text not null default 'draft',
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index commission_closings_company_id_idx on public.commission_closings (company_id, period_end desc);

-- =============================================================================
-- ATTACHMENTS (Supabase Storage)
-- =============================================================================

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  uploaded_by uuid references public.profiles (id) on delete set null,
  entity_type public.attachment_entity not null,
  entity_id uuid not null,
  file_name text not null,
  file_path text not null,
  file_size bigint,
  mime_type text,
  created_at timestamptz not null default now()
);

create index attachments_entity_idx on public.attachments (entity_type, entity_id);
create index attachments_company_id_idx on public.attachments (company_id);

-- =============================================================================
-- HELPERS
-- =============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger companies_updated_at before update on public.companies
  for each row execute function public.set_updated_at();
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger settings_updated_at before update on public.settings
  for each row execute function public.set_updated_at();
create trigger suppliers_updated_at before update on public.suppliers
  for each row execute function public.set_updated_at();
create trigger customers_updated_at before update on public.customers
  for each row execute function public.set_updated_at();
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();
create trigger purchases_updated_at before update on public.purchases
  for each row execute function public.set_updated_at();
create trigger sales_updated_at before update on public.sales
  for each row execute function public.set_updated_at();
create trigger expenses_updated_at before update on public.expenses
  for each row execute function public.set_updated_at();
create trigger commission_closings_updated_at before update on public.commission_closings
  for each row execute function public.set_updated_at();

-- Patrimonio calculado (view)
create or replace view public.company_financial_snapshot as
select
  c.id as company_id,
  c.name,
  c.initial_capital,
  c.cash_balance,
  c.stock_value,
  (c.cash_balance + c.stock_value) as net_worth,
  c.updated_at
from public.companies c;

-- Company do usuário autenticado
create or replace function public.current_company_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select company_id from public.profiles where id = auth.uid()
$$;

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

-- =============================================================================
-- RLS
-- =============================================================================

alter table public.companies enable row level security;
alter table public.profiles enable row level security;
alter table public.settings enable row level security;
alter table public.suppliers enable row level security;
alter table public.customers enable row level security;
alter table public.customer_history enable row level security;
alter table public.products enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.purchases enable row level security;
alter table public.purchase_items enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.expenses enable row level security;
alter table public.payments enable row level security;
alter table public.commission_closings enable row level security;
alter table public.attachments enable row level security;

-- Profiles: usuário vê o próprio perfil e colegas da mesma empresa
create policy profiles_select_own_company on public.profiles
  for select using (company_id = public.current_company_id() or id = auth.uid());

create policy profiles_update_own on public.profiles
  for update using (id = auth.uid());

create policy profiles_admin_manage on public.profiles
  for all using (
    company_id = public.current_company_id()
    and public.current_user_role() in ('admin', 'gerente')
  );

-- Companies: membros veem a própria empresa
create policy companies_select_own on public.companies
  for select using (id = public.current_company_id());

create policy companies_update_admin on public.companies
  for update using (
    id = public.current_company_id()
    and public.current_user_role() in ('admin', 'gerente', 'financeiro')
  );

-- Helper macro-style policies for tenant tables
create policy settings_tenant on public.settings
  for all using (company_id = public.current_company_id())
  with check (company_id = public.current_company_id());

create policy suppliers_tenant on public.suppliers
  for all using (company_id = public.current_company_id())
  with check (company_id = public.current_company_id());

create policy customers_tenant on public.customers
  for all using (company_id = public.current_company_id())
  with check (company_id = public.current_company_id());

create policy customer_history_tenant on public.customer_history
  for all using (company_id = public.current_company_id())
  with check (company_id = public.current_company_id());

create policy products_tenant on public.products
  for all using (company_id = public.current_company_id())
  with check (company_id = public.current_company_id());

create policy inventory_movements_tenant on public.inventory_movements
  for all using (company_id = public.current_company_id())
  with check (company_id = public.current_company_id());

create policy purchases_tenant on public.purchases
  for all using (company_id = public.current_company_id())
  with check (company_id = public.current_company_id());

create policy purchase_items_tenant on public.purchase_items
  for all using (company_id = public.current_company_id())
  with check (company_id = public.current_company_id());

create policy sales_tenant on public.sales
  for all using (company_id = public.current_company_id())
  with check (company_id = public.current_company_id());

create policy sale_items_tenant on public.sale_items
  for all using (company_id = public.current_company_id())
  with check (company_id = public.current_company_id());

create policy expenses_tenant on public.expenses
  for all using (company_id = public.current_company_id())
  with check (company_id = public.current_company_id());

create policy payments_tenant on public.payments
  for all using (company_id = public.current_company_id())
  with check (company_id = public.current_company_id());

create policy commission_closings_tenant on public.commission_closings
  for all using (company_id = public.current_company_id())
  with check (company_id = public.current_company_id());

create policy attachments_tenant on public.attachments
  for all using (company_id = public.current_company_id())
  with check (company_id = public.current_company_id());

-- =============================================================================
-- STORAGE BUCKET
-- =============================================================================

insert into storage.buckets (id, name, public)
values ('attachments', 'attachments', false)
on conflict (id) do nothing;

create policy attachments_storage_select on storage.objects
  for select using (
    bucket_id = 'attachments'
    and (storage.foldername(name))[1] = public.current_company_id()::text
  );

create policy attachments_storage_insert on storage.objects
  for insert with check (
    bucket_id = 'attachments'
    and (storage.foldername(name))[1] = public.current_company_id()::text
  );

create policy attachments_storage_update on storage.objects
  for update using (
    bucket_id = 'attachments'
    and (storage.foldername(name))[1] = public.current_company_id()::text
  );

create policy attachments_storage_delete on storage.objects
  for delete using (
    bucket_id = 'attachments'
    and (storage.foldername(name))[1] = public.current_company_id()::text
  );

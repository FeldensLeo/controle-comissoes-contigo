-- Seed inicial CONTIGO (execute após criar o usuário no Auth)
-- 1) Crie o usuário no Supabase Auth (Dashboard > Authentication)
-- 2) Substitua USER_UUID pelo id do usuário criado
-- 3) Execute este script

-- Exemplo (descomente e ajuste):
/*
do $$
declare
  v_company_id uuid;
  v_user_id uuid := 'USER_UUID'; -- <- coloque o UUID do auth.users
begin
  insert into public.companies (name, trade_name, initial_capital, cash_balance, stock_value)
  values ('CONTIGO', 'Controle de Comissões - CONTIGO', 150000, 150000, 0)
  returning id into v_company_id;

  insert into public.profiles (id, company_id, full_name, email, role)
  values (v_user_id, v_company_id, 'Miguel', 'miguel@contigo.local', 'admin');

  insert into public.settings (company_id)
  values (v_company_id);
end $$;
*/

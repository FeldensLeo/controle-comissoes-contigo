# Controle de Comissões — CONTIGO

ERP web para revenda de equipamentos de informática: estoque, compras, vendas, patrimônio, financeiro e comissões.

## Stack

- Next.js 16 · React 19 · TypeScript · Tailwind CSS · Shadcn UI
- Supabase (PostgreSQL, Auth, Storage) — schema pronto
- Recharts · jsPDF · SheetJS · Vercel

## Funcionalidades

- Dashboard com patrimônio, caixa, estoque, lucro e gráficos
- Clientes com timeline de histórico
- Produtos, compras, estoque, perdas e vendas com cálculo automático
- Financeiro (fluxo, despesas, patrimônio)
- Comissões: Anderson → Marlon → Miguel/Ronaldo
- Relatórios PDF e Excel
- Pesquisa global
- Página de Contextualização (manual do negócio)
- Modo demo com dados persistidos em `.data/` (sem Supabase)

## Setup

```bash
npm install
cp .env.example .env.local   # opcional — Supabase
npm run dev
```

Abra http://localhost:3000 — o seed demo carrega automaticamente.

### Supabase (produção)

1. Crie o projeto no Supabase
2. Execute `supabase/migrations/001_initial_schema.sql`
3. Crie o usuário e rode `supabase/seed.sql`
4. Preencha `.env.local`

## Identidade

- Primária: `#BD0003`
- Fundo: branco
- Visual empresarial limpo

## Fórmula do fechamento

1. Lucro bruto − Anderson (fixo)
2. Marlon recebe % do restante
3. Do que sobra: Miguel 70% / Ronaldo 30% (editável)

import { PageHeader } from "@/components/layout/page-header";
import { ReportsPanel } from "@/components/relatorios/reports-panel";
import { getDashboardMetrics, getStoreSnapshot } from "@/lib/data/repository";

export default async function RelatoriosPage() {
  const [metrics, store] = await Promise.all([
    getDashboardMetrics(),
    getStoreSnapshot(),
  ]);

  const payload = {
    company: store.company.name,
    generatedAt: new Date().toISOString(),
    metrics: {
      netWorth: metrics.netWorth,
      cashBalance: metrics.cashBalance,
      stockValue: metrics.stockValue,
      grossProfit: metrics.grossProfit,
      netProfitEstimate: metrics.netProfitEstimate,
      commissionsTotal: metrics.commissionsTotal,
      totalSold: metrics.totalSold,
      salesCount: metrics.salesCount,
    },
    sales: store.sales.map((s) => ({
      number: s.sale_number,
      date: s.sale_date,
      total: s.total,
      profit: s.gross_profit,
      status: s.status,
    })),
    products: store.products
      .filter((p) => p.is_active)
      .map((p) => ({
        code: p.code,
        name: p.name,
        qty: p.quantity,
        avgCost: p.average_cost,
        value: p.quantity * p.average_cost,
      })),
    customers: store.customers
      .filter((c) => c.is_active)
      .map((c) => ({
        name: c.name,
        phone: c.phone,
        document: c.document,
      })),
    closings: store.closings.map((c) => ({
      start: c.period_start,
      end: c.period_end,
      gross: c.gross_profit,
      anderson: c.anderson_amount,
      marlon: c.marlon_amount,
      miguel: c.miguel_amount,
      ronaldo: c.ronaldo_amount,
    })),
  };

  return (
    <div>
      <PageHeader
        title="Relatórios"
        description="Exporte fechamentos, vendas, estoque, clientes e comissões."
      />
      <ReportsPanel data={payload} />
    </div>
  );
}

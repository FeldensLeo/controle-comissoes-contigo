import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Package,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MonthlyCharts } from "@/components/dashboard/monthly-charts";
import { getDashboardMetrics, getStoreSnapshot } from "@/lib/data/repository";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { INVENTORY_MOVEMENT_TYPES } from "@/lib/constants";

export default async function DashboardPage() {
  const metrics = await getDashboardMetrics();
  const store = await getStoreSnapshot();

  const cards = [
    {
      title: "Patrimônio",
      value: formatCurrency(metrics.netWorth),
      hint: "Caixa + Estoque",
      icon: TrendingUp,
    },
    {
      title: "Caixa",
      value: formatCurrency(metrics.cashBalance),
      hint: "Disponível",
      icon: Wallet,
    },
    {
      title: "Estoque",
      value: formatCurrency(metrics.stockValue),
      hint: `${metrics.productsInStock} produtos com saldo`,
      icon: Package,
    },
    {
      title: "Total vendido",
      value: formatCurrency(metrics.totalSold),
      hint: `${metrics.salesCount} vendas`,
      icon: ShoppingCart,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Visão geral alinhada à planilha: custo, vendas e comissões."
        actions={
          <Link
            href="/contextualizacao"
            className={buttonVariants({ variant: "outline" })}
          >
            Como funciona
            <ArrowRight />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((metric) => (
          <Card key={metric.title} className="shadow-none">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div>
                <CardDescription>{metric.title}</CardDescription>
                <CardTitle className="mt-1 text-2xl font-semibold tracking-tight">
                  {metric.value}
                </CardTitle>
              </div>
              <div className="rounded-lg bg-primary/10 p-2 text-primary">
                <metric.icon className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">{metric.hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricMini label="Lucro bruto" value={formatCurrency(metrics.grossProfit)} />
        <MetricMini
          label="Lucro líquido (est.)"
          value={formatCurrency(metrics.netProfitEstimate)}
        />
        <MetricMini
          label="Comissões (est.)"
          value={formatCurrency(metrics.commissionsTotal)}
        />
        <MetricMini
          label="Estoque baixo"
          value={String(metrics.lowStockCount)}
          warn={metrics.lowStockCount > 0}
        />
      </div>

      <Card className="mt-6 shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Gráficos</CardTitle>
          <CardDescription>Últimos 6 meses</CardDescription>
        </CardHeader>
        <CardContent>
          <MonthlyCharts data={metrics.monthly} />
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">Últimas movimentações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {metrics.recentMovements.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem movimentações</p>
            ) : (
              metrics.recentMovements.map((m) => {
                const product = store.products.find((p) => p.id === m.product_id);
                return (
                  <div
                    key={m.id}
                    className="flex items-start justify-between gap-3 border-b border-border/60 pb-3 last:border-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {product?.name ?? "Produto"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {INVENTORY_MOVEMENT_TYPES[m.type]} · qtd {m.quantity} ·{" "}
                        {formatDateTime(m.occurred_at)}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {formatCurrency(m.total_cost)}
                    </Badge>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card className="shadow-none">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="size-4 text-primary" />
              Produtos com estoque baixo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {metrics.lowStockProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nenhum alerta no momento
              </p>
            ) : (
              metrics.lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 border-b border-border/60 pb-3 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.code}</p>
                  </div>
                  <Badge variant="outline">
                    {p.quantity} / mín. {p.min_stock}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricMini({
  label,
  value,
  warn = false,
}: {
  label: string;
  value: string;
  warn?: boolean;
}) {
  return (
    <Card className={`shadow-none ${warn ? "border-primary/30 bg-accent/40" : ""}`}>
      <CardContent className="pt-4">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 text-lg font-semibold tracking-tight">{value}</p>
      </CardContent>
    </Card>
  );
}

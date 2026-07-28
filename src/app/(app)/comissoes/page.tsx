import { PageHeader } from "@/components/layout/page-header";
import { ClosingCreateForm } from "@/components/comissoes/closing-create-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getSettings, listClosings, getDashboardMetrics } from "@/lib/data/repository";
import { calculateClosing } from "@/lib/business/commissions";
import { formatCurrency, formatDate } from "@/lib/format";

export default async function ComissoesPage() {
  const [settings, closings, metrics] = await Promise.all([
    getSettings(),
    listClosings(),
    getDashboardMetrics(),
  ]);

  const preview = calculateClosing({
    totalPurchases: 0,
    totalSales: metrics.totalSold,
    grossProfit: metrics.grossProfit,
    andersonFixed: settings.anderson_fixed,
    marlonPercent: settings.marlon_percent,
    miguelPercent: settings.miguel_percent,
    ronaldoPercent: settings.ronaldo_percent,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Comissões"
        description="Fechamentos automáticos: Anderson → Marlon → Miguel / Ronaldo."
      />

      <div className="grid gap-4 md:grid-cols-4">
        <ConfigCard
          title="Anderson"
          value={formatCurrency(settings.anderson_fixed)}
          hint="Valor fixo por fechamento"
        />
        <ConfigCard
          title="Marlon"
          value={`${settings.marlon_percent}%`}
          hint="Sobre o valor após Anderson"
        />
        <ConfigCard
          title="Miguel"
          value={`${settings.miguel_percent}%`}
          hint="Do restante após Marlon"
        />
        <ConfigCard
          title="Ronaldo"
          value={`${settings.ronaldo_percent}%`}
          hint="Do restante após Marlon"
        />
      </div>

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Simulação com lucro acumulado</CardTitle>
          <CardDescription>
            Lucro bruto atual: {formatCurrency(metrics.grossProfit)}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          <Sim label="Anderson" value={formatCurrency(preview.andersonAmount)} />
          <Sim label="Após Anderson" value={formatCurrency(preview.afterAnderson)} />
          <Sim label="Marlon" value={formatCurrency(preview.marlonAmount)} />
          <Sim label="Após Marlon" value={formatCurrency(preview.afterMarlon)} />
          <Sim label="Miguel" value={formatCurrency(preview.miguelAmount)} />
          <Sim label="Ronaldo" value={formatCurrency(preview.ronaldoAmount)} />
          <Sim label="Líquido distribuído" value={formatCurrency(preview.netProfit)} />
        </CardContent>
      </Card>

      <ClosingCreateForm />

      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Período</TableHead>
              <TableHead>Lucro bruto</TableHead>
              <TableHead>Anderson</TableHead>
              <TableHead>Marlon</TableHead>
              <TableHead>Miguel</TableHead>
              <TableHead>Ronaldo</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {closings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-muted-foreground">
                  Nenhum fechamento ainda
                </TableCell>
              </TableRow>
            ) : (
              closings.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    {formatDate(c.period_start)} — {formatDate(c.period_end)}
                  </TableCell>
                  <TableCell>{formatCurrency(c.gross_profit)}</TableCell>
                  <TableCell>{formatCurrency(c.anderson_amount)}</TableCell>
                  <TableCell>{formatCurrency(c.marlon_amount)}</TableCell>
                  <TableCell>{formatCurrency(c.miguel_amount)}</TableCell>
                  <TableCell>{formatCurrency(c.ronaldo_amount)}</TableCell>
                  <TableCell>{c.status}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function ConfigCard({
  title,
  value,
  hint,
}: {
  title: string;
  value: string;
  hint: string;
}) {
  return (
    <Card className="shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold">{value}</p>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

function Sim({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-muted/20 px-3 py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}

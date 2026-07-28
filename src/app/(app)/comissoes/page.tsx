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
import {
  getSettings,
  listClosings,
  listSales,
} from "@/lib/data/repository";
import { calculateClosing } from "@/lib/business/commissions";
import { formatCurrency, formatDate } from "@/lib/format";

export default async function ComissoesPage() {
  const [settings, closings, sales] = await Promise.all([
    getSettings(),
    listClosings(),
    listSales(),
  ]);

  const totalCusto = sales.reduce((s, x) => s + x.cost_total, 0);
  const totalVendas = sales.reduce((s, x) => s + x.total, 0);
  const grossProfit = sales.reduce((s, x) => s + x.gross_profit, 0);

  const preview = calculateClosing({
    totalPurchases: totalCusto,
    totalSales: totalVendas,
    grossProfit,
    andersonFixed: settings.anderson_fixed,
    marlonPercent: settings.marlon_percent,
    miguelPercent: settings.miguel_percent,
    ronaldoPercent: settings.ronaldo_percent,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Comissões / Fechamento"
        description="Mesma lógica da planilha: Anderson → Marlon → Miguel / Ronaldo."
      />

      <Card className="overflow-hidden border-primary/20 shadow-none">
        <CardHeader className="bg-accent/40">
          <CardTitle className="text-base">Resumo geral (estilo planilha)</CardTitle>
          <CardDescription>
            Totais acumulados dos lançamentos · Anderson R${" "}
            {settings.anderson_fixed} · Marlon {settings.marlon_percent}% ·
            Miguel {settings.miguel_percent}% · Ronaldo {settings.ronaldo_percent}%
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
          <SheetCell
            label="Total geral custo"
            value={formatCurrency(preview.totalPurchases)}
          />
          <SheetCell
            label="Anderson"
            value={formatCurrency(preview.andersonAmount)}
          />
          <SheetCell
            label="Total de vendas"
            value={formatCurrency(preview.totalSales)}
          />
          <SheetCell
            label="Comissões"
            value={formatCurrency(preview.grossProfit)}
            highlight
          />
          <SheetCell
            label="Valor a pagar de comissão"
            value={formatCurrency(preview.afterAnderson)}
          />
          <SheetCell
            label="Marlon"
            value={formatCurrency(preview.marlonAmount)}
          />
          <SheetCell
            label="Comissão a pagar"
            value={formatCurrency(preview.afterMarlon)}
          />
          <SheetCell
            label="Miguel"
            value={formatCurrency(preview.miguelAmount)}
          />
          <SheetCell
            label="Ronaldo"
            value={formatCurrency(preview.ronaldoAmount)}
          />
        </CardContent>
      </Card>

      <ClosingCreateForm />

      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fechamento</TableHead>
              <TableHead>Período</TableHead>
              <TableHead>Total custo</TableHead>
              <TableHead>Total vendas</TableHead>
              <TableHead>Comissões</TableHead>
              <TableHead>Anderson</TableHead>
              <TableHead>Marlon</TableHead>
              <TableHead>Miguel</TableHead>
              <TableHead>Ronaldo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {closings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-muted-foreground">
                  Nenhum fechamento ainda
                </TableCell>
              </TableRow>
            ) : (
              closings.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">
                    {c.notes || `FECHAMENTO ${formatDate(c.period_end)}`}
                  </TableCell>
                  <TableCell>
                    {formatDate(c.period_start)} — {formatDate(c.period_end)}
                  </TableCell>
                  <TableCell>{formatCurrency(c.total_purchases)}</TableCell>
                  <TableCell>{formatCurrency(c.total_sales)}</TableCell>
                  <TableCell>{formatCurrency(c.gross_profit)}</TableCell>
                  <TableCell>{formatCurrency(c.anderson_amount)}</TableCell>
                  <TableCell>{formatCurrency(c.marlon_amount)}</TableCell>
                  <TableCell>{formatCurrency(c.miguel_amount)}</TableCell>
                  <TableCell>{formatCurrency(c.ronaldo_amount)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function SheetCell({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border px-3 py-3 ${
        highlight ? "border-primary/30 bg-accent/50" : "bg-background"
      }`}
    >
      <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 text-lg font-semibold tracking-tight">{value}</p>
    </div>
  );
}

import { PageHeader } from "@/components/layout/page-header";
import { ExpenseCreateForm } from "@/components/financeiro/expense-create-form";
import {
  Card,
  CardContent,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  getFinancialSnapshot,
  listExpenses,
  listPayments,
  getDashboardMetrics,
} from "@/lib/data/repository";
import { formatCurrency, formatDate } from "@/lib/format";

export default async function FinanceiroPage() {
  const [snapshot, expenses, payments, metrics] = await Promise.all([
    getFinancialSnapshot(),
    listExpenses(),
    listPayments(),
    getDashboardMetrics(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financeiro"
        description="Caixa, patrimônio, despesas, recebimentos e fluxo."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat title="Caixa atual" value={formatCurrency(snapshot.cash_balance)} />
        <Stat title="Valor estoque" value={formatCurrency(snapshot.stock_value)} />
        <Stat title="Patrimônio" value={formatCurrency(snapshot.net_worth)} />
        <Stat title="Lucro bruto" value={formatCurrency(metrics.grossProfit)} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Stat
          title="Lucro líquido (est.)"
          value={formatCurrency(metrics.netProfitEstimate)}
        />
        <Stat
          title="Comissões (est.)"
          value={formatCurrency(metrics.commissionsTotal)}
        />
      </div>

      <Tabs defaultValue="fluxo">
        <TabsList>
          <TabsTrigger value="fluxo">Fluxo de caixa</TabsTrigger>
          <TabsTrigger value="despesas">Despesas</TabsTrigger>
          <TabsTrigger value="nova">Nova despesa</TabsTrigger>
        </TabsList>

        <TabsContent value="fluxo" className="mt-4">
          <div className="overflow-x-auto rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Direção</TableHead>
                  <TableHead>Método</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Obs.</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{formatDate(p.payment_date)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={p.direction === "in" ? "secondary" : "outline"}
                      >
                        {p.direction === "in" ? "Entrada" : "Saída"}
                      </Badge>
                    </TableCell>
                    <TableCell>{p.method}</TableCell>
                    <TableCell
                      className={
                        p.direction === "in"
                          ? "font-medium text-emerald-700"
                          : "font-medium text-primary"
                      }
                    >
                      {formatCurrency(p.amount)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {p.notes ?? "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="despesas" className="mt-4">
          <div className="overflow-x-auto rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell>{formatDate(e.expense_date)}</TableCell>
                    <TableCell>{e.category}</TableCell>
                    <TableCell>{e.description}</TableCell>
                    <TableCell>{formatCurrency(e.amount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="nova" className="mt-4">
          <ExpenseCreateForm />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Stat({ title, value }: { title: string; value: string }) {
  return (
    <Card className="shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-normal text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="text-2xl font-semibold tracking-tight">
        {value}
      </CardContent>
    </Card>
  );
}

import { PageHeader } from "@/components/layout/page-header";
import { SaleCreateForm } from "@/components/vendas/sale-create-form";
import { SaleStatusBadge } from "@/components/vendas/sale-status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  listSales,
  listProducts,
  listCustomers,
  getStoreSnapshot,
} from "@/lib/data/repository";
import { formatCurrency, formatDate } from "@/lib/format";

export default async function VendasPage() {
  const [sales, products, customers, store] = await Promise.all([
    listSales(),
    listProducts(),
    listCustomers(),
    getStoreSnapshot(),
  ]);

  const rows = sales.map((s) => {
    const item = store.saleItems.find((i) => i.sale_id === s.id);
    const product = store.products.find((p) => p.id === item?.product_id);
    const customer = store.customers.find((c) => c.id === s.customer_id);
    return { sale: s, item, product, customer };
  });

  const totalCusto = sales.reduce((s, x) => s + x.cost_total, 0);
  const totalVenda = sales.reduce((s, x) => s + x.total, 0);
  const totalComissao = sales.reduce((s, x) => s + x.gross_profit, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lançamentos / Vendas"
        description="Tabela no estilo da planilha: peça, custo, venda e depósitos."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Summary label="Total geral custo" value={formatCurrency(totalCusto)} />
        <Summary label="Total de vendas" value={formatCurrency(totalVenda)} />
        <Summary
          label="Comissões (lucro bruto)"
          value={formatCurrency(totalComissao)}
        />
      </div>

      <SaleCreateForm
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          code: p.code,
          sale_price: p.sale_price,
          cost_price: p.cost_price,
          quantity: p.quantity,
        }))}
        customers={customers.map((c) => ({ id: c.id, name: c.name }))}
      />

      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Código</TableHead>
              <TableHead>Nome da peça</TableHead>
              <TableHead>Pack</TableHead>
              <TableHead>Quant.</TableHead>
              <TableHead>Custo</TableHead>
              <TableHead>Total custo</TableHead>
              <TableHead>Venda</TableHead>
              <TableHead>Total venda</TableHead>
              <TableHead>Depósito 1</TableHead>
              <TableHead>Depósito 2</TableHead>
              <TableHead>Total dep.</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ sale, item, product, customer }) => (
              <TableRow key={sale.id}>
                <TableCell className="whitespace-nowrap">
                  {sale.date_label || formatDate(sale.sale_date)}
                </TableCell>
                <TableCell>{customer?.name ?? "—"}</TableCell>
                <TableCell className="font-mono text-xs">
                  {product?.code ?? "—"}
                </TableCell>
                <TableCell className="max-w-[180px] truncate">
                  {product?.name ?? "—"}
                </TableCell>
                <TableCell>{item?.pack_quantity ?? 0}</TableCell>
                <TableCell>{item?.quantity ?? 0}</TableCell>
                <TableCell>
                  {formatCurrency(item?.unit_cost ?? 0)}
                </TableCell>
                <TableCell>{formatCurrency(sale.cost_total)}</TableCell>
                <TableCell>
                  {formatCurrency(item?.unit_price ?? 0)}
                </TableCell>
                <TableCell className="font-medium">
                  {formatCurrency(sale.total)}
                </TableCell>
                <TableCell>{formatCurrency(sale.deposit_1 ?? 0)}</TableCell>
                <TableCell>{formatCurrency(sale.deposit_2 ?? 0)}</TableCell>
                <TableCell>
                  {formatCurrency(sale.total_deposited ?? 0)}
                </TableCell>
                <TableCell>
                  <SaleStatusBadge saleId={sale.id} status={sale.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-muted/20 px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}

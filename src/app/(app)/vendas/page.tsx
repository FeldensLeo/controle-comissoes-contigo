import { PageHeader } from "@/components/layout/page-header";
import { SaleCreateForm } from "@/components/vendas/sale-create-form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendas"
        description="Pedidos com atualização automática de caixa, estoque e lucro."
      />

      <SaleCreateForm
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          code: p.code,
          sale_price: p.sale_price,
          quantity: p.quantity,
        }))}
        customers={customers.map((c) => ({ id: c.id, name: c.name }))}
      />

      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nº</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Lucro</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sales.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.sale_number}</TableCell>
                <TableCell>{formatDate(s.sale_date)}</TableCell>
                <TableCell>
                  {store.customers.find((c) => c.id === s.customer_id)?.name ??
                    "—"}
                </TableCell>
                <TableCell>{formatCurrency(s.total)}</TableCell>
                <TableCell className="text-emerald-700">
                  {formatCurrency(s.gross_profit)}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{s.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

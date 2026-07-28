import { PageHeader } from "@/components/layout/page-header";
import { PurchaseCreateForm } from "@/components/compras/purchase-create-form";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  listPurchases,
  listProducts,
  listSuppliers,
  getStoreSnapshot,
} from "@/lib/data/repository";
import { formatCurrency, formatDate } from "@/lib/format";

export default async function ComprasPage() {
  const [purchases, products, suppliers, store] = await Promise.all([
    listPurchases(),
    listProducts(),
    listSuppliers(),
    getStoreSnapshot(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Compras"
        description="Entrada de mercadoria com impacto automático em estoque e caixa."
      />

      <PurchaseCreateForm
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          code: p.code,
          cost_price: p.cost_price,
        }))}
        suppliers={suppliers.map((s) => ({ id: s.id, name: s.name }))}
      />

      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>NF</TableHead>
              <TableHead>Fornecedor</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {purchases.map((p) => (
              <TableRow key={p.id}>
                <TableCell>{formatDate(p.purchase_date)}</TableCell>
                <TableCell>{p.invoice_number ?? "—"}</TableCell>
                <TableCell>
                  {store.suppliers.find((s) => s.id === p.supplier_id)?.name ??
                    "—"}
                </TableCell>
                <TableCell className="font-medium">
                  {formatCurrency(p.total)}
                </TableCell>
                <TableCell>{p.status}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

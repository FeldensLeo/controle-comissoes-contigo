import { PageHeader } from "@/components/layout/page-header";
import { PurchaseCreateForm } from "@/components/compras/purchase-create-form";
import { SuppliersPanel } from "@/components/compras/suppliers-panel";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  listPurchases,
  listProducts,
  listSuppliers,
  getStoreSnapshot,
} from "@/lib/data/repository";
import { formatCurrency, formatDate, purchaseStatusLabel } from "@/lib/format";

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
        description="Fornecedores, entradas de mercadoria e histórico."
      />

      <Tabs defaultValue="nova">
        <TabsList>
          <TabsTrigger value="nova">Nova compra</TabsTrigger>
          <TabsTrigger value="fornecedores">Fornecedores</TabsTrigger>
          <TabsTrigger value="historico">Histórico</TabsTrigger>
        </TabsList>

        <TabsContent value="nova" className="mt-4">
          <PurchaseCreateForm
            products={products.map((p) => ({
              id: p.id,
              name: p.name,
              code: p.code,
              cost_price: p.cost_price,
            }))}
            suppliers={suppliers.map((s) => ({ id: s.id, name: s.name }))}
          />
        </TabsContent>

        <TabsContent value="fornecedores" className="mt-4">
          <SuppliersPanel suppliers={suppliers} />
        </TabsContent>

        <TabsContent value="historico" className="mt-4">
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
                      {store.suppliers.find((s) => s.id === p.supplier_id)
                        ?.name ?? "—"}
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(p.total)}
                    </TableCell>
                    <TableCell>{purchaseStatusLabel(p.status)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

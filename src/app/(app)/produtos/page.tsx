import { PageHeader } from "@/components/layout/page-header";
import { ProductCreateDialog } from "@/components/produtos/product-create-dialog";
import { ProductRowActions } from "@/components/produtos/product-row-actions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { listProducts } from "@/lib/data/repository";
import { formatCurrency } from "@/lib/format";

export default async function ProdutosPage() {
  const products = await listProducts();

  return (
    <div>
      <PageHeader
        title="Produtos"
        description="Catálogo com custos, preços, edição e exclusão."
        actions={<ProductCreateDialog />}
      />
      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Marca</TableHead>
              <TableHead>Custo médio</TableHead>
              <TableHead>Venda</TableHead>
              <TableHead>Qtd</TableHead>
              <TableHead>Local</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-mono text-xs">{p.code}</TableCell>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.brand ?? "—"}</TableCell>
                <TableCell>{formatCurrency(p.average_cost)}</TableCell>
                <TableCell>{formatCurrency(p.sale_price)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {p.quantity}
                    {p.quantity <= p.min_stock ? (
                      <Badge variant="outline" className="text-primary">
                        baixo
                      </Badge>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell>{p.location ?? "—"}</TableCell>
                <TableCell>
                  <ProductRowActions product={p} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

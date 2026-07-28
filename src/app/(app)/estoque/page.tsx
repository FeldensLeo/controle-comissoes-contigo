import { PageHeader } from "@/components/layout/page-header";
import { LossCreateForm } from "@/components/estoque/loss-create-form";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  listMovements,
  listProducts,
  getCompany,
  getStoreSnapshot,
} from "@/lib/data/repository";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { INVENTORY_MOVEMENT_TYPES } from "@/lib/constants";

export default async function EstoquePage() {
  const [products, movements, company, store] = await Promise.all([
    listProducts(),
    listMovements(),
    getCompany(),
    getStoreSnapshot(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Estoque"
        description="Saldos, movimentações, perdas e ajustes com impacto automático."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Valor em estoque
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {formatCurrency(company.stock_value)}
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Itens com saldo
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {products.filter((p) => p.quantity > 0).length}
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Estoque baixo
            </CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {products.filter((p) => p.quantity <= p.min_stock).length}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="saldos">
        <TabsList>
          <TabsTrigger value="saldos">Saldos</TabsTrigger>
          <TabsTrigger value="movimentacoes">Movimentações</TabsTrigger>
          <TabsTrigger value="perdas">Perdas / Ajustes</TabsTrigger>
        </TabsList>

        <TabsContent value="saldos" className="mt-4">
          <div className="overflow-x-auto rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead>Qtd</TableHead>
                  <TableHead>Custo médio</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.code}</p>
                    </TableCell>
                    <TableCell>{p.quantity}</TableCell>
                    <TableCell>{formatCurrency(p.average_cost)}</TableCell>
                    <TableCell>
                      {formatCurrency(p.quantity * p.average_cost)}
                    </TableCell>
                    <TableCell>
                      {p.quantity <= p.min_stock ? (
                        <Badge variant="outline" className="text-primary">
                          Baixo
                        </Badge>
                      ) : (
                        <Badge variant="secondary">OK</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <ProductRowActions product={p} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="movimentacoes" className="mt-4">
          <div className="overflow-x-auto rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Produto</TableHead>
                  <TableHead>Qtd</TableHead>
                  <TableHead>Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movements.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell>{formatDateTime(m.occurred_at)}</TableCell>
                    <TableCell>
                      {INVENTORY_MOVEMENT_TYPES[m.type] ?? m.type}
                    </TableCell>
                    <TableCell>
                      {store.products.find((p) => p.id === m.product_id)?.name}
                    </TableCell>
                    <TableCell>{m.quantity}</TableCell>
                    <TableCell>{formatCurrency(m.total_cost)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="perdas" className="mt-4">
          <LossCreateForm
            products={products.map((p) => ({
              id: p.id,
              name: p.name,
              code: p.code,
              quantity: p.quantity,
            }))}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

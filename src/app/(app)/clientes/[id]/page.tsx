import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { CustomerHistoryForm } from "@/components/clientes/customer-history-form";
import { CustomerRowActions } from "@/components/clientes/customer-row-actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getCustomer,
  listCustomerHistory,
  listSales,
} from "@/lib/data/repository";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  saleStatusLabel,
} from "@/lib/format";

export default async function ClienteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomer(id);
  if (!customer || !customer.is_active) notFound();

  const history = await listCustomerHistory(id);
  const sales = (await listSales()).filter((s) => s.customer_id === id);
  const total = sales.reduce((s, x) => s + x.total, 0);

  return (
    <div>
      <PageHeader
        title={customer.name}
        description={customer.company_name ?? "Cliente"}
        actions={<CustomerRowActions customer={customer} hideOpen />}
      />

      <Tabs defaultValue="dados">
        <TabsList>
          <TabsTrigger value="dados">Dados</TabsTrigger>
          <TabsTrigger value="historico">Histórico</TabsTrigger>
          <TabsTrigger value="pedidos">Pedidos</TabsTrigger>
          <TabsTrigger value="financeiro">Financeiro</TabsTrigger>
        </TabsList>

        <TabsContent value="dados" className="mt-4">
          <Card className="shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Informações</CardTitle>
              <CardDescription>
                Use Editar na barra acima para alterar ou excluir este cliente.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
              <Info label="Telefone" value={customer.phone} />
              <Info label="WhatsApp" value={customer.whatsapp} />
              <Info label="E-mail" value={customer.email} />
              <Info label="CPF/CNPJ" value={customer.document} />
              <Info label="Empresa" value={customer.company_name} />
              <Info label="Cadastro" value={formatDate(customer.created_at)} />
              <div className="sm:col-span-2">
                <Info label="Observações" value={customer.notes} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="historico" className="mt-4 space-y-4">
          <CustomerHistoryForm customerId={id} />
          <Card className="shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Timeline</CardTitle>
              <CardDescription>Ligações, WhatsApp, visitas e notas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {history.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sem histórico</p>
              ) : (
                history.map((h) => (
                  <div key={h.id} className="border-l-2 border-primary/30 pl-4">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{h.type}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDateTime(h.occurred_at)}
                      </span>
                    </div>
                    {h.title ? (
                      <p className="mt-1 text-sm font-medium">{h.title}</p>
                    ) : null}
                    <p className="text-sm text-muted-foreground">{h.content}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pedidos" className="mt-4">
          <Card className="shadow-none">
            <CardContent className="space-y-3 pt-6">
              {sales.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sem pedidos</p>
              ) : (
                sales.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between border-b pb-3 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium">{s.sale_number}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(s.sale_date)} · {saleStatusLabel(s.status)}
                      </p>
                    </div>
                    <p className="font-medium">{formatCurrency(s.total)}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financeiro" className="mt-4">
          <Card className="shadow-none">
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">Total em compras</p>
              <p className="text-2xl font-semibold">{formatCurrency(total)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {sales.length} pedidos registrados
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium">{value || "—"}</p>
    </div>
  );
}

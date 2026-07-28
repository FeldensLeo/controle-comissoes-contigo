import { PageHeader } from "@/components/layout/page-header";
import { CustomerCreateDialog } from "@/components/clientes/customer-create-dialog";
import { CustomerRowActions } from "@/components/clientes/customer-row-actions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listCustomers } from "@/lib/data/repository";
import { formatDate } from "@/lib/format";

export default async function ClientesPage() {
  const customers = await listCustomers();

  return (
    <div>
      <PageHeader
        title="Clientes"
        description="Cadastro, edição, exclusão e relacionamento comercial."
        actions={<CustomerCreateDialog />}
      />

      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>Empresa</TableHead>
              <TableHead>Documento</TableHead>
              <TableHead>Cadastro</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell>{c.phone ?? "—"}</TableCell>
                <TableCell>{c.company_name ?? "—"}</TableCell>
                <TableCell>{c.document ?? "—"}</TableCell>
                <TableCell>{formatDate(c.created_at)}</TableCell>
                <TableCell>
                  <CustomerRowActions customer={c} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {customers.length} clientes
      </p>
    </div>
  );
}

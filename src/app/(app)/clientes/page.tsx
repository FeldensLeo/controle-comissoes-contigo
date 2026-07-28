import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { CustomerCreateDialog } from "@/components/clientes/customer-create-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { listCustomers } from "@/lib/data/repository";
import { formatDate } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";

export default async function ClientesPage() {
  const customers = await listCustomers();

  return (
    <div>
      <PageHeader
        title="Clientes"
        description="Cadastro, histórico e relacionamento comercial."
        actions={<CustomerCreateDialog />}
      />

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>Empresa</TableHead>
              <TableHead>Documento</TableHead>
              <TableHead>Cadastro</TableHead>
              <TableHead />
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
                <TableCell className="text-right">
                  <Link
                    href={`/clientes/${c.id}`}
                    className={buttonVariants({ variant: "ghost", size: "sm" })}
                  >
                    Abrir
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {customers.length} clientes · <Badge variant="secondary">demo</Badge>
      </p>
    </div>
  );
}

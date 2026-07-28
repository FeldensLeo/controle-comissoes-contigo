"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import {
  actionDeleteCustomer,
  actionUpdateCustomer,
} from "@/lib/actions";
import type { Customer } from "@/types/database";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { WriteGate } from "@/components/auth/auth-context";

export function CustomerRowActions({
  customer,
  hideOpen = false,
}: {
  customer: Customer;
  hideOpen?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function onSave(formData: FormData) {
    setPending(true);
    try {
      await actionUpdateCustomer(customer.id, formData);
      toast.success("Cliente atualizado");
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    } finally {
      setPending(false);
    }
  }

  async function onDelete() {
    setDeleting(true);
    try {
      await actionDeleteCustomer(customer.id);
      toast.success("Cliente excluído");
      if (hideOpen) {
        router.push("/clientes");
      }
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex items-center justify-end gap-1">
      {!hideOpen ? (
        <Link
          href={`/clientes/${customer.id}`}
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
        >
          Abrir
        </Link>
      ) : null}
      <WriteGate>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setOpen(true)}
          title="Editar"
        >
          <Pencil />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setDeleteOpen(true)}
          title="Excluir"
        >
          <Trash2 />
        </Button>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Editar cliente</DialogTitle>
            </DialogHeader>
            <form action={onSave} className="grid gap-3">
              <Field
                name="name"
                label="Nome"
                defaultValue={customer.name}
                required
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  name="phone"
                  label="Telefone"
                  defaultValue={customer.phone ?? ""}
                />
                <Field
                  name="whatsapp"
                  label="WhatsApp"
                  defaultValue={customer.whatsapp ?? ""}
                />
              </div>
              <Field
                name="email"
                label="E-mail"
                type="email"
                defaultValue={customer.email ?? ""}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  name="company_name"
                  label="Empresa"
                  defaultValue={customer.company_name ?? ""}
                />
                <Field
                  name="document"
                  label="CPF/CNPJ"
                  defaultValue={customer.document ?? ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Observações</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  rows={3}
                  defaultValue={customer.notes ?? ""}
                />
              </div>
              <Button type="submit" disabled={pending}>
                {pending ? "Salvando..." : "Salvar alterações"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        <ConfirmDeleteDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          description={`O cliente "${customer.name}" será removido.`}
          pending={deleting}
          onConfirm={onDelete}
        />
      </WriteGate>
    </div>
  );
}

function Field({
  name,
  label,
  type = "text",
  required = false,
  defaultValue = "",
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
      />
    </div>
  );
}

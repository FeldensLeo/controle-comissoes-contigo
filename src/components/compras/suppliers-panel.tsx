"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  actionCreateSupplier,
  actionDeleteSupplier,
  actionUpdateSupplier,
} from "@/lib/actions";
import type { Supplier } from "@/types/database";
import { Button } from "@/components/ui/button";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { WriteGate, useCanWrite } from "@/components/auth/auth-context";

export function SuppliersPanel({ suppliers }: { suppliers: Supplier[] }) {
  const router = useRouter();
  const canWrite = useCanWrite();
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [deleting, setDeleting] = useState<Supplier | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  async function onCreate(formData: FormData) {
    await actionCreateSupplier(formData);
    toast.success("Fornecedor cadastrado");
    setCreateOpen(false);
    router.refresh();
  }

  async function onUpdate(formData: FormData) {
    if (!editing) return;
    await actionUpdateSupplier(editing.id, formData);
    toast.success("Fornecedor atualizado");
    setEditing(null);
    router.refresh();
  }

  async function onDelete() {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await actionDeleteSupplier(deleting.id);
      toast.success("Fornecedor excluído");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <div className="space-y-4">
      <WriteGate>
        <div className="flex justify-end">
          <Button onClick={() => setCreateOpen(true)}>
            <Plus />
            Novo fornecedor
          </Button>
        </div>
      </WriteGate>

      <div className="overflow-x-auto rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Documento</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>E-mail</TableHead>
              {canWrite ? (
                <TableHead className="text-right">Ações</TableHead>
              ) : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {suppliers.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell>{s.document ?? "—"}</TableCell>
                <TableCell>{s.phone ?? "—"}</TableCell>
                <TableCell>{s.email ?? "—"}</TableCell>
                {canWrite ? (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setEditing(s)}
                        title="Editar"
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setDeleting(s)}
                        title="Excluir"
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </TableCell>
                ) : null}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <SupplierDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Novo fornecedor"
        onSubmit={onCreate}
      />
      <SupplierDialog
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        title="Editar fornecedor"
        supplier={editing ?? undefined}
        onSubmit={onUpdate}
      />

      <ConfirmDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        description={
          deleting
            ? `O fornecedor "${deleting.name}" será removido.`
            : undefined
        }
        pending={deletePending}
        onConfirm={onDelete}
      />
    </div>
  );
}

function SupplierDialog({
  open,
  onOpenChange,
  title,
  supplier,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  supplier?: Supplier;
  onSubmit: (formData: FormData) => Promise<void>;
}) {
  const [pending, setPending] = useState(false);

  async function handle(formData: FormData) {
    setPending(true);
    try {
      await onSubmit(formData);
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form action={handle} className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2 space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              name="name"
              required
              defaultValue={supplier?.name ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="document">CNPJ/CPF</Label>
            <Input
              id="document"
              name="document"
              defaultValue={supplier?.document ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Telefone</Label>
            <Input
              id="phone"
              name="phone"
              defaultValue={supplier?.phone ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="whatsapp">WhatsApp</Label>
            <Input
              id="whatsapp"
              name="whatsapp"
              defaultValue={supplier?.whatsapp ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={supplier?.email ?? ""}
            />
          </div>
          <div className="sm:col-span-2 space-y-2">
            <Label htmlFor="address">Endereço</Label>
            <Input
              id="address"
              name="address"
              defaultValue={supplier?.address ?? ""}
            />
          </div>
          <div className="sm:col-span-2 space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              name="notes"
              rows={2}
              defaultValue={supplier?.notes ?? ""}
            />
          </div>
          <Button type="submit" disabled={pending} className="sm:col-span-2">
            {pending ? "Salvando..." : "Salvar"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

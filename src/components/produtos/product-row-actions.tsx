"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import {
  actionDeleteProduct,
  actionUpdateProduct,
} from "@/lib/actions";
import type { Product } from "@/types/database";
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
import { toast } from "sonner";
import { WriteGate } from "@/components/auth/auth-context";

export function ProductRowActions({ product }: { product: Product }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function onSave(formData: FormData) {
    setPending(true);
    try {
      await actionUpdateProduct(product.id, formData);
      toast.success("Produto atualizado");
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
      await actionDeleteProduct(product.id);
      toast.success("Produto excluído");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <WriteGate>
    <div className="flex items-center justify-end gap-1">
      <Button variant="ghost" size="icon-sm" onClick={() => setOpen(true)} title="Editar">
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
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar produto</DialogTitle>
          </DialogHeader>
          <form action={onSave} className="grid gap-3 sm:grid-cols-2">
            <Field name="code" label="Código" defaultValue={product.code} required />
            <Field name="name" label="Nome" defaultValue={product.name} required />
            <Field name="brand" label="Marca" defaultValue={product.brand ?? ""} />
            <Field name="category" label="Categoria" defaultValue={product.category ?? ""} />
            <Field
              name="cost_price"
              label="Preço de custo"
              type="number"
              defaultValue={String(product.cost_price)}
              required
            />
            <Field
              name="sale_price"
              label="Preço de venda"
              type="number"
              defaultValue={String(product.sale_price)}
              required
            />
            <Field
              name="min_stock"
              label="Estoque mínimo"
              type="number"
              defaultValue={String(product.min_stock)}
            />
            <Field
              name="location"
              label="Localização"
              defaultValue={product.location ?? ""}
            />
            <Button type="submit" disabled={pending} className="sm:col-span-2">
              {pending ? "Salvando..." : "Salvar alterações"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        description={`O produto "${product.name}" será removido.`}
        pending={deleting}
        onConfirm={onDelete}
      />
    </div>
    </WriteGate>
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
        step={type === "number" ? "0.01" : undefined}
      />
    </div>
  );
}

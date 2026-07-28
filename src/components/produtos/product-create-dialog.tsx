"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { actionCreateProduct } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WriteGate } from "@/components/auth/auth-context";

export function ProductCreateDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    try {
      await actionCreateProduct(formData);
      setOpen(false);
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setPending(false);
    }
  }

  return (
    <WriteGate>
      <Button onClick={() => setOpen(true)}>
        <Plus />
        Novo produto
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Novo produto</DialogTitle>
          </DialogHeader>
          <form action={onSubmit} className="grid gap-3 sm:grid-cols-2">
            <Field name="code" label="Código" required />
            <Field name="name" label="Nome" required />
            <Field name="brand" label="Marca" />
            <Field name="category" label="Categoria" />
            <Field name="cost_price" label="Preço de custo" type="number" required />
            <Field name="sale_price" label="Preço de venda" type="number" required />
            <Field name="quantity" label="Quantidade" type="number" />
            <Field name="min_stock" label="Estoque mínimo" type="number" />
            <div className="sm:col-span-2">
              <Field name="location" label="Localização" />
            </div>
            <Button type="submit" disabled={pending} className="sm:col-span-2">
              {pending ? "Salvando..." : "Salvar"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </WriteGate>
  );
}

function Field({
  name,
  label,
  type = "text",
  required = false,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type={type}
        required={required}
        step={type === "number" ? "0.01" : undefined}
      />
    </div>
  );
}

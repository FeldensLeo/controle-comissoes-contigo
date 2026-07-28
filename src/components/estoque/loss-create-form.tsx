"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionCreateLoss } from "@/lib/actions";
import type { InventoryMovementType } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { WriteGate } from "@/components/auth/auth-context";

const TYPES: { value: InventoryMovementType; label: string }[] = [
  { value: "broken", label: "Quebrado" },
  { value: "lost", label: "Perdido" },
  { value: "stolen", label: "Roubado" },
  { value: "returned", label: "Devolvido (entrada)" },
  { value: "exchanged", label: "Trocado (saída)" },
  { value: "adjustment", label: "Ajuste (+/-)" },
];

export function LossCreateForm({
  products,
}: {
  products: { id: string; name: string; code: string; quantity: number }[];
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [type, setType] = useState<InventoryMovementType>("broken");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      await actionCreateLoss({
        product_id: productId,
        type,
        quantity,
        notes: notes || null,
      });
      toast.success("Movimentação registrada — estoque atualizado");
      setNotes("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    } finally {
      setPending(false);
    }
  }

  return (
    <WriteGate>
    <Card className="max-w-xl shadow-none">
      <CardHeader>
        <CardTitle className="text-base">Registrar perda ou ajuste</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="space-y-2">
            <Label>Produto</Label>
            <select
              className="flex h-8 w-full rounded-lg border border-input px-2.5 text-sm"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.name} (saldo {p.quantity})
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Tipo</Label>
              <select
                className="flex h-8 w-full rounded-lg border border-input px-2.5 text-sm"
                value={type}
                onChange={(e) =>
                  setType(e.target.value as InventoryMovementType)
                }
              >
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Quantidade</Label>
              <Input
                type="number"
                step="0.001"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Observações</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
          <Button type="submit" disabled={pending}>
            {pending ? "Salvando..." : "Registrar"}
          </Button>
        </form>
      </CardContent>
    </Card>
    </WriteGate>
  );
}

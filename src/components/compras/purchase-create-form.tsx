"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { actionCreatePurchase } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";

type ProductOpt = { id: string; name: string; code: string; cost_price: number };
type SupplierOpt = { id: string; name: string };
type Line = { product_id: string; quantity: number; unit_cost: number };

export function PurchaseCreateForm({
  products,
  suppliers,
}: {
  products: ProductOpt[];
  suppliers: SupplierOpt[];
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? "");
  const [invoice, setInvoice] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [lines, setLines] = useState<Line[]>([
    {
      product_id: products[0]?.id ?? "",
      quantity: 1,
      unit_cost: products[0]?.cost_price ?? 0,
    },
  ]);

  function updateLine(index: number, patch: Partial<Line>) {
    setLines((prev) =>
      prev.map((line, i) => (i === index ? { ...line, ...patch } : line))
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      await actionCreatePurchase({
        supplier_id: supplierId || null,
        invoice_number: invoice || null,
        purchase_date: date,
        items: lines.filter((l) => l.product_id && l.quantity > 0),
      });
      toast.success("Compra registrada — estoque e caixa atualizados");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="shadow-none">
      <CardHeader>
        <CardTitle className="text-base">Nova compra</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>Fornecedor</Label>
              <select
                className="flex h-8 w-full rounded-lg border border-input px-2.5 text-sm"
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Nota fiscal</Label>
              <Input value={invoice} onChange={(e) => setInvoice(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Data</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            {lines.map((line, index) => (
              <div
                key={index}
                className="grid gap-2 sm:grid-cols-[1fr_100px_120px_40px]"
              >
                <select
                  className="flex h-8 w-full rounded-lg border border-input px-2.5 text-sm"
                  value={line.product_id}
                  onChange={(e) => {
                    const product = products.find((p) => p.id === e.target.value);
                    updateLine(index, {
                      product_id: e.target.value,
                      unit_cost: product?.cost_price ?? 0,
                    });
                  }}
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.name}
                    </option>
                  ))}
                </select>
                <Input
                  type="number"
                  min={0.001}
                  step="0.001"
                  value={line.quantity}
                  onChange={(e) =>
                    updateLine(index, { quantity: Number(e.target.value) })
                  }
                />
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={line.unit_cost}
                  onChange={(e) =>
                    updateLine(index, { unit_cost: Number(e.target.value) })
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() =>
                    setLines((prev) => prev.filter((_, i) => i !== index))
                  }
                  disabled={lines.length === 1}
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setLines((prev) => [
                  ...prev,
                  {
                    product_id: products[0]?.id ?? "",
                    quantity: 1,
                    unit_cost: products[0]?.cost_price ?? 0,
                  },
                ])
              }
            >
              <Plus />
              Item
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Salvando..." : "Registrar compra"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

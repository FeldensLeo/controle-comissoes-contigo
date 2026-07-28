"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { actionCreateSale } from "@/lib/actions";
import type { PaymentMethod } from "@/types/database";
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

type ProductOpt = {
  id: string;
  name: string;
  code: string;
  sale_price: number;
  quantity: number;
};
type CustomerOpt = { id: string; name: string };
type Line = { product_id: string; quantity: number; unit_price: number };

export function SaleCreateForm({
  products,
  customers,
}: {
  products: ProductOpt[];
  customers: CustomerOpt[];
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [method, setMethod] = useState<PaymentMethod>("pix");
  const [discount, setDiscount] = useState(0);
  const [lines, setLines] = useState<Line[]>([
    {
      product_id: products[0]?.id ?? "",
      quantity: 1,
      unit_price: products[0]?.sale_price ?? 0,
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
      await actionCreateSale({
        customer_id: customerId || null,
        sale_date: date,
        payment_method: method,
        discount,
        items: lines.filter((l) => l.product_id && l.quantity > 0),
      });
      toast.success("Venda registrada — caixa, estoque e lucro atualizados");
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
        <CardTitle className="text-base">Nova venda</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="space-y-2 sm:col-span-2">
              <Label>Cliente</Label>
              <select
                className="flex h-8 w-full rounded-lg border border-input px-2.5 text-sm"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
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
            <div className="space-y-2">
              <Label>Pagamento</Label>
              <select
                className="flex h-8 w-full rounded-lg border border-input px-2.5 text-sm"
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentMethod)}
              >
                <option value="pix">PIX</option>
                <option value="cash">Dinheiro</option>
                <option value="debit">Débito</option>
                <option value="credit">Crédito</option>
                <option value="transfer">Transferência</option>
                <option value="boleto">Boleto</option>
              </select>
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
                      unit_price: product?.sale_price ?? 0,
                    });
                  }}
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} — {p.name} (est. {p.quantity})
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
                  value={line.unit_price}
                  onChange={(e) =>
                    updateLine(index, { unit_price: Number(e.target.value) })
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

          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-2">
              <Label>Desconto</Label>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="w-36"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setLines((prev) => [
                  ...prev,
                  {
                    product_id: products[0]?.id ?? "",
                    quantity: 1,
                    unit_price: products[0]?.sale_price ?? 0,
                  },
                ])
              }
            >
              <Plus />
              Item
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Salvando..." : "Registrar venda"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

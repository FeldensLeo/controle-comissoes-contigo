"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { actionCreateSale } from "@/lib/actions";
import type { PaymentMethod } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DateInputBr } from "@/components/ui/date-input-br";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/format";
import { WriteGate } from "@/components/auth/auth-context";

type ProductOpt = {
  id: string;
  name: string;
  code: string;
  sale_price: number;
  cost_price: number;
  quantity: number;
};
type CustomerOpt = { id: string; name: string };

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
  const [productId, setProductId] = useState(products[0]?.id ?? "");
  const [packQty, setPackQty] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [unitCost, setUnitCost] = useState(products[0]?.cost_price ?? 0);
  const [unitPrice, setUnitPrice] = useState(products[0]?.sale_price ?? 0);
  const [deposit1, setDeposit1] = useState(products[0]?.sale_price ?? 0);
  const [deposit2, setDeposit2] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>("pix");
  const [status, setStatus] = useState<"paid" | "confirmed">("paid");

  const totals = useMemo(() => {
    const totalCost = quantity * unitCost;
    const totalSale = quantity * unitPrice;
    const profit = totalSale - totalCost;
    const deposited = deposit1 + deposit2;
    return { totalCost, totalSale, profit, deposited };
  }, [quantity, unitCost, unitPrice, deposit1, deposit2]);

  function onProductChange(id: string) {
    const product = products.find((p) => p.id === id);
    setProductId(id);
    if (!product) return;
    setUnitCost(product.cost_price);
    setUnitPrice(product.sale_price);
    setDeposit1(product.sale_price * quantity);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    try {
      await actionCreateSale({
        customer_id: customerId || null,
        sale_date: date,
        payment_method: method,
        status,
        deposit_1: deposit1,
        deposit_2: deposit2,
        items: [
          {
            product_id: productId,
            quantity,
            unit_price: unitPrice,
            unit_cost: unitCost,
            pack_quantity: packQty,
          },
        ],
      });
      toast.success("Lançamento registrado como na planilha");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setPending(false);
    }
  }

  return (
    <WriteGate>
    <Card className="shadow-none">
      <CardHeader>
        <CardTitle className="text-base">Novo lançamento</CardTitle>
        <CardDescription>
          Mesmos campos da planilha: peça, quantidade, custo, venda e depósitos.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label>Data</Label>
              <DateInputBr value={date} onChange={setDate} required />
            </div>
            <div className="space-y-2 lg:col-span-2">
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
              <Label>Status</Label>
              <select
                className="flex h-8 w-full rounded-lg border border-input px-2.5 text-sm"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "paid" | "confirmed")
                }
              >
                <option value="paid">Pago</option>
                <option value="confirmed">Pendente</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2 lg:col-span-2">
              <Label>Código / Nome da peça</Label>
              <select
                className="flex h-8 w-full rounded-lg border border-input px-2.5 text-sm"
                value={productId}
                onChange={(e) => onProductChange(e.target.value)}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Quant. Pack</Label>
              <Input
                type="number"
                min={0}
                step="1"
                value={packQty}
                onChange={(e) => setPackQty(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label>Quantidade</Label>
              <Input
                type="number"
                min={0.001}
                step="0.001"
                value={quantity}
                onChange={(e) => {
                  const q = Number(e.target.value);
                  setQuantity(q);
                  setDeposit1(Math.round(q * unitPrice * 100) / 100);
                }}
                required
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label>Valor de custo</Label>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={unitCost}
                onChange={(e) => setUnitCost(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label>Valor de venda</Label>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={unitPrice}
                onChange={(e) => {
                  const price = Number(e.target.value);
                  setUnitPrice(price);
                  setDeposit1(Math.round(quantity * price * 100) / 100);
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>Depósito 1</Label>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={deposit1}
                onChange={(e) => setDeposit1(Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label>Depósito 2</Label>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={deposit2}
                onChange={(e) => setDeposit2(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 rounded-lg border bg-muted/20 p-3 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Total custo</p>
              <p className="font-semibold">{formatCurrency(totals.totalCost)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total venda</p>
              <p className="font-semibold">{formatCurrency(totals.totalSale)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Comissão (lucro)</p>
              <p className="font-semibold text-emerald-700">
                {formatCurrency(totals.profit)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total depositado</p>
              <p className="font-semibold">{formatCurrency(totals.deposited)}</p>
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
                <option value="transfer">Transferência</option>
                <option value="credit">Crédito</option>
                <option value="debit">Débito</option>
              </select>
            </div>
          </div>

          <Button type="submit" disabled={pending}>
            {pending ? "Salvando..." : "Registrar lançamento"}
          </Button>
        </form>
      </CardContent>
    </Card>
    </WriteGate>
  );
}

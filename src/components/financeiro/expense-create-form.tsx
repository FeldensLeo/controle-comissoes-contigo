"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionCreateExpense } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DateInputBr } from "@/components/ui/date-input-br";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { WriteGate } from "@/components/auth/auth-context";

export function ExpenseCreateForm() {
  const router = useRouter();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  async function onSubmit(formData: FormData) {
    try {
      formData.set("expense_date", date);
      await actionCreateExpense(formData);
      toast.success("Despesa registrada");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    }
  }

  return (
    <WriteGate>
    <Card className="max-w-lg shadow-none">
      <CardHeader>
        <CardTitle className="text-base">Nova despesa</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={onSubmit} className="grid gap-3">
          <div className="space-y-2">
            <Label htmlFor="category">Categoria</Label>
            <select
              id="category"
              name="category"
              className="flex h-8 w-full rounded-lg border border-input px-2.5 text-sm"
              defaultValue="other"
            >
              <option value="rent">Aluguel</option>
              <option value="utilities">Utilidades</option>
              <option value="salary">Salário</option>
              <option value="commission">Comissão</option>
              <option value="logistics">Logística</option>
              <option value="marketing">Marketing</option>
              <option value="taxes">Impostos</option>
              <option value="loss">Perda</option>
              <option value="other">Outro</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Input id="description" name="description" required />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="amount">Valor</Label>
              <Input
                id="amount"
                name="amount"
                type="number"
                step="0.01"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expense_date">Data</Label>
              <DateInputBr
                id="expense_date"
                value={date}
                onChange={setDate}
                required
              />
            </div>
          </div>
          <Button type="submit">Salvar despesa</Button>
        </form>
      </CardContent>
    </Card>
    </WriteGate>
  );
}

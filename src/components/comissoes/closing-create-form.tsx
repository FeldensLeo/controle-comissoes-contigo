"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionCreateClosing } from "@/lib/actions";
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

export function ClosingCreateForm() {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const monthStart = `${today.slice(0, 8)}01`;
  const [start, setStart] = useState(monthStart);
  const [end, setEnd] = useState(today);

  async function onSubmit(formData: FormData) {
    try {
      formData.set("period_start", start);
      formData.set("period_end", end);
      await actionCreateClosing(formData);
      toast.success("Fechamento calculado e salvo");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    }
  }

  return (
    <WriteGate>
    <Card className="shadow-none">
      <CardHeader>
        <CardTitle className="text-base">Novo fechamento</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={onSubmit} className="flex flex-wrap items-end gap-3">
          <div className="space-y-2">
            <Label htmlFor="period_start">Início</Label>
            <DateInputBr
              id="period_start"
              value={start}
              onChange={setStart}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="period_end">Fim</Label>
            <DateInputBr
              id="period_end"
              value={end}
              onChange={setEnd}
              required
            />
          </div>
          <div className="space-y-2 min-w-[200px] flex-1">
            <Label htmlFor="notes">Observações</Label>
            <Input id="notes" name="notes" />
          </div>
          <Button type="submit">Calcular fechamento</Button>
        </form>
      </CardContent>
    </Card>
    </WriteGate>
  );
}

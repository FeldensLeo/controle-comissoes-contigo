"use client";

import { useRouter } from "next/navigation";
import { actionCreateClosing } from "@/lib/actions";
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

export function ClosingCreateForm() {
  const router = useRouter();

  async function onSubmit(formData: FormData) {
    try {
      await actionCreateClosing(formData);
      toast.success("Fechamento calculado e salvo");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  const monthStart = `${today.slice(0, 8)}01`;

  return (
    <Card className="shadow-none">
      <CardHeader>
        <CardTitle className="text-base">Novo fechamento</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={onSubmit} className="flex flex-wrap items-end gap-3">
          <div className="space-y-2">
            <Label htmlFor="period_start">Início</Label>
            <Input
              id="period_start"
              name="period_start"
              type="date"
              required
              defaultValue={monthStart}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="period_end">Fim</Label>
            <Input
              id="period_end"
              name="period_end"
              type="date"
              required
              defaultValue={today}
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
  );
}

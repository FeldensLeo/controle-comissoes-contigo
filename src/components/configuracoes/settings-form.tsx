"use client";

import { useRouter } from "next/navigation";
import { actionUpdateSettings } from "@/lib/actions";
import type { Settings } from "@/types/database";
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

export function SettingsForm({ settings }: { settings: Settings }) {
  const router = useRouter();

  async function onSubmit(formData: FormData) {
    try {
      await actionUpdateSettings(formData);
      toast.success("Configurações salvas");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    }
  }

  return (
    <Card className="shadow-none">
      <CardHeader>
        <CardTitle className="text-base">Comissões</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={onSubmit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="anderson_fixed">Anderson (R$ fixo)</Label>
            <Input
              id="anderson_fixed"
              name="anderson_fixed"
              type="number"
              step="0.01"
              defaultValue={settings.anderson_fixed}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="marlon_percent">Marlon (%)</Label>
            <Input
              id="marlon_percent"
              name="marlon_percent"
              type="number"
              step="0.01"
              defaultValue={settings.marlon_percent}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="miguel_percent">Miguel (%)</Label>
            <Input
              id="miguel_percent"
              name="miguel_percent"
              type="number"
              step="0.01"
              defaultValue={settings.miguel_percent}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ronaldo_percent">Ronaldo (%)</Label>
            <Input
              id="ronaldo_percent"
              name="ronaldo_percent"
              type="number"
              step="0.01"
              defaultValue={settings.ronaldo_percent}
              required
            />
          </div>
          <p className="sm:col-span-2 lg:col-span-4 text-xs text-muted-foreground">
            Miguel + Ronaldo devem somar 100%.
          </p>
          <Button type="submit" className="sm:col-span-2 lg:col-span-4 w-fit">
            Salvar percentuais
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

"use client";

import { useState } from "react";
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
  const [pending, setPending] = useState(false);
  const [form, setForm] = useState({
    anderson_fixed: String(settings.anderson_fixed),
    marlon_percent: String(settings.marlon_percent),
    miguel_percent: String(settings.miguel_percent),
    ronaldo_percent: String(settings.ronaldo_percent),
  });

  function setField(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.set(key, value));
      await actionUpdateSettings(formData);
      toast.success("Configurações salvas");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="shadow-none">
      <CardHeader>
        <CardTitle className="text-base">Comissões</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={onSubmit}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="space-y-2">
            <Label htmlFor="anderson_fixed">Anderson (R$ fixo)</Label>
            <Input
              id="anderson_fixed"
              type="number"
              step="0.01"
              required
              value={form.anderson_fixed}
              onChange={(e) => setField("anderson_fixed", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="marlon_percent">Marlon (%)</Label>
            <Input
              id="marlon_percent"
              type="number"
              step="0.01"
              required
              value={form.marlon_percent}
              onChange={(e) => setField("marlon_percent", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="miguel_percent">Miguel (%)</Label>
            <Input
              id="miguel_percent"
              type="number"
              step="0.01"
              required
              value={form.miguel_percent}
              onChange={(e) => setField("miguel_percent", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ronaldo_percent">Ronaldo (%)</Label>
            <Input
              id="ronaldo_percent"
              type="number"
              step="0.01"
              required
              value={form.ronaldo_percent}
              onChange={(e) => setField("ronaldo_percent", e.target.value)}
            />
          </div>
          <p className="sm:col-span-2 lg:col-span-4 text-xs text-muted-foreground">
            Miguel + Ronaldo devem somar 100%.
          </p>
          <Button
            type="submit"
            className="sm:col-span-2 lg:col-span-4 w-fit"
            disabled={pending}
          >
            {pending ? "Salvando..." : "Salvar percentuais"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { actionAddHistory } from "@/lib/actions";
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
import { WriteGate } from "@/components/auth/auth-context";

export function CustomerHistoryForm({ customerId }: { customerId: string }) {
  const router = useRouter();

  async function onSubmit(formData: FormData) {
    formData.set("customer_id", customerId);
    await actionAddHistory(formData);
    router.refresh();
  }

  return (
    <WriteGate>
    <Card className="shadow-none">
      <CardHeader>
        <CardTitle className="text-base">Registrar interação</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={onSubmit} className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="type">Tipo</Label>
            <select
              id="type"
              name="type"
              className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
              defaultValue="note"
            >
              <option value="call">Ligação</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="email">E-mail</option>
              <option value="visit">Visita</option>
              <option value="note">Observação</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Título</Label>
            <Input id="title" name="title" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="content">Conteúdo</Label>
            <Textarea id="content" name="content" required rows={3} />
          </div>
          <Button type="submit" className="sm:col-span-2 sm:w-fit">
            Adicionar à timeline
          </Button>
        </form>
      </CardContent>
    </Card>
    </WriteGate>
  );
}

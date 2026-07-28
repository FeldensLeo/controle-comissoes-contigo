"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { actionUpdateCompany } from "@/lib/actions";
import type { Company } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";

export function CompanyForm({ company }: { company: Company }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [form, setForm] = useState({
    name: company.name,
    trade_name: company.trade_name ?? "",
    document: company.document ?? "",
    phone: company.phone ?? "",
    email: company.email ?? "",
    initial_capital: String(company.initial_capital),
    address: company.address ?? "",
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
      await actionUpdateCompany(formData);
      toast.success("Dados da empresa salvos");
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
        <CardTitle className="text-base">Empresa</CardTitle>
        <CardDescription>Dados cadastrais exibidos no sistema</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              required
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="trade_name">Nome fantasia</Label>
            <Input
              id="trade_name"
              value={form.trade_name}
              onChange={(e) => setField("trade_name", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="document">CNPJ</Label>
            <Input
              id="document"
              value={form.document}
              onChange={(e) => setField("document", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Telefone</Label>
            <Input
              id="phone"
              value={form.phone}
              onChange={(e) => setField("phone", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="initial_capital">Capital inicial (R$)</Label>
            <Input
              id="initial_capital"
              type="number"
              step="0.01"
              value={form.initial_capital}
              onChange={(e) => setField("initial_capital", e.target.value)}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="address">Endereço</Label>
            <Input
              id="address"
              value={form.address}
              onChange={(e) => setField("address", e.target.value)}
            />
          </div>
          <Button type="submit" className="w-fit" disabled={pending}>
            {pending ? "Salvando..." : "Salvar empresa"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

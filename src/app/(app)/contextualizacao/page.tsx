import {
  Calculator,
  CircleDollarSign,
  ClipboardList,
  FileSpreadsheet,
  Store,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/format";

const sections = [
  {
    id: "objetivo",
    title: "Objetivo do sistema",
    icon: Store,
    content:
      "Digitalizar a planilha de Controle de Comissões: lançar peças vendidas, controlar depósitos e calcular automaticamente Anderson, Marlon, Miguel e Ronaldo.",
  },
  {
    id: "fluxo",
    title: "Fluxo do negócio (como na planilha)",
    icon: FileSpreadsheet,
    content:
      "Cada linha é um lançamento: Data, Cliente, Código, Nome da peça, Quant. Pack, Quantidade, Custo, Venda e Depósitos. No fechamento, o sistema soma custo, vendas e comissões.",
  },
  {
    id: "lancamento",
    title: "Como lançar",
    icon: ClipboardList,
    content:
      "Em Lançamentos, informe a peça (código), quantidades, valor de custo, valor de venda e os depósitos (1 e 2). O total de custo, total de venda e lucro saem sozinhos.",
  },
  {
    id: "lucro",
    title: "Comissões (lucro bruto)",
    icon: TrendingUp,
    content:
      "Comissão da linha = Total de venda − Total de custo. No fechamento, a soma dessas comissões vira o lucro bruto do período.",
  },
  {
    id: "fechamento",
    title: "Fechamento",
    icon: Calculator,
    content:
      "Igual à planilha: Total geral custo, Total de vendas, Comissões. Depois desconta Anderson, calcula Marlon (3%) e divide o restante Miguel 70% / Ronaldo 30%.",
  },
  {
    id: "comissao",
    title: "Ordem das comissões",
    icon: CircleDollarSign,
    content:
      "1) Anderson (valor fixo) → 2) Marlon (% sobre o restante) → 3) do que sobra, Miguel e Ronaldo. Percentuais editáveis em Configurações.",
  },
  {
    id: "depositos",
    title: "Depósitos",
    icon: Wallet,
    content:
      "Depósito 1 e Depósito 2 acompanham o que o cliente já pagou. O status Pago/Pendente ajuda a ver o que ainda falta receber.",
  },
] as const;

const closingExample = {
  custo: 92887.94,
  venda: 107500.31,
  lucroBruto: 14612.37,
  anderson: 1200,
  aposAnderson: 13412.37,
  marlon: 402.37,
  restante: 13010,
  miguel: 9107,
  ronaldo: 3903,
};

export default function ContextualizacaoPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Contextualização"
        description="Manual baseado na planilha original de controle de comissões."
      />

      <Card className="mb-8 overflow-hidden border-primary/20 shadow-none">
        <div className="bg-gradient-to-br from-primary to-[#8a0002] px-6 py-8 text-primary-foreground">
          <Badge className="mb-3 border-white/15 bg-white/15 text-white hover:bg-white/20">
            Planilha → Sistema
          </Badge>
          <h2 className="max-w-2xl text-2xl font-semibold tracking-tight md:text-3xl">
            Mesma lógica da planilha, sem calculadora
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-white/85 md:text-base">
            Lançamentos de peças Samsung, depósitos e fechamento automático de
            comissões para Anderson, Marlon, Miguel e Ronaldo.
          </p>
        </div>
        <CardContent className="grid gap-4 p-6 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Exemplo de vendas
            </p>
            <p className="mt-1 text-xl font-semibold">
              {formatCurrency(closingExample.venda)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Lucro bruto
            </p>
            <p className="mt-1 text-xl font-semibold">
              {formatCurrency(closingExample.lucroBruto)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Após Marlon
            </p>
            <p className="mt-1 text-xl font-semibold">
              {formatCurrency(closingExample.restante)}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="mb-8 grid gap-4 md:grid-cols-2">
        {sections.map((section) => (
          <Card key={section.id} id={section.id} className="shadow-none">
            <CardHeader className="pb-2">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <section.icon className="size-4" />
              </div>
              <CardTitle className="text-base">{section.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {section.content}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mb-8 shadow-none">
        <CardHeader>
          <CardTitle className="text-lg">Exemplo real (FECHAMENTO 04/07/26)</CardTitle>
          <CardDescription>
            Números da planilha original importados para o sistema.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Total geral custo" value={formatCurrency(closingExample.custo)} />
            <Metric label="Total de vendas" value={formatCurrency(closingExample.venda)} />
            <Metric
              label="Comissões"
              value={formatCurrency(closingExample.lucroBruto)}
              highlight
            />
            <Metric
              label="Anderson"
              value={formatCurrency(closingExample.anderson)}
            />
          </div>
          <Separator />
          <ol className="space-y-3 text-sm">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                1
              </span>
              <p>
                Valor a pagar de comissão:{" "}
                <strong>{formatCurrency(closingExample.aposAnderson)}</strong>
              </p>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                2
              </span>
              <p>
                Marlon 3%: <strong>{formatCurrency(closingExample.marlon)}</strong>{" "}
                → comissão a pagar{" "}
                <strong>{formatCurrency(closingExample.restante)}</strong>
              </p>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                3
              </span>
              <p>
                Miguel 70%:{" "}
                <strong>{formatCurrency(closingExample.miguel)}</strong> · Ronaldo
                30%: <strong>{formatCurrency(closingExample.ronaldo)}</strong>
              </p>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border px-3 py-3 ${
        highlight ? "border-primary/30 bg-accent/60" : "bg-muted/30"
      }`}
    >
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-semibold tracking-tight">{value}</p>
    </div>
  );
}

import {
  ArrowRightLeft,
  Calculator,
  CircleDollarSign,
  ClipboardList,
  PackageMinus,
  PiggyBank,
  ShoppingBag,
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
      "O CONTIGO substitui a planilha diária por um ERP enxuto: estoque, compras, vendas, patrimônio, financeiro e comissões em um só lugar. O usuário cadastra fatos; o sistema calcula tudo.",
  },
  {
    id: "fluxo",
    title: "Fluxo do negócio",
    icon: ArrowRightLeft,
    content:
      "Capital inicial vira compras → estoque. Vendas reduzem estoque e aumentam caixa. Perdas e ajustes corrigem quantidade e valor. O patrimônio acompanha automaticamente.",
  },
  {
    id: "patrimonio",
    title: "Patrimônio",
    icon: PiggyBank,
    content:
      "Patrimônio = Caixa + Valor do estoque. Exemplo: R$ 150.000 em caixa e R$ 0 em estoque → patrimônio R$ 150.000. Após comprar mercadoria, o dinheiro migra para estoque; o patrimônio permanece.",
  },
  {
    id: "estoque",
    title: "Estoque",
    icon: ClipboardList,
    content:
      "Cada produto tem quantidade, custo médio e preço de venda. Compras entram; vendas e perdas saem. O valor do estoque usa o custo médio para refletir o capital imobilizado.",
  },
  {
    id: "lucro",
    title: "Lucro",
    icon: TrendingUp,
    content:
      "Lucro bruto da venda = total vendido − custo das mercadorias. Lucro líquido do fechamento desconta Anderson, Marlon e demais custos configurados.",
  },
  {
    id: "fechamento",
    title: "Fechamento",
    icon: Calculator,
    content:
      "Soma vendas e compras do período, calcula lucro bruto, desconta o salário fixo do Anderson e aplica as comissões percentuais na ordem definida.",
  },
  {
    id: "comissao",
    title: "Comissões",
    icon: CircleDollarSign,
    content:
      "Ordem: 1) Anderson (fixo) → 2) Marlon (ex.: 3% do restante) → 3) do que sobra, Miguel 70% e Ronaldo 30%. Percentuais e valor fixo são editáveis em Configurações.",
  },
  {
    id: "compras",
    title: "Registrar compras",
    icon: ShoppingBag,
    content:
      "Informe fornecedor, data, itens, quantidades, preços e anexe a NF. Ao salvar, o estoque sobe, o valor em estoque sobe e o caixa cai no valor da compra.",
  },
  {
    id: "vendas",
    title: "Registrar vendas",
    icon: Wallet,
    content:
      "Selecione cliente, produtos, quantidades, pagamento e status. Ao confirmar: estoque cai, caixa sobe, lucro bruto é calculado e o patrimônio se atualiza.",
  },
  {
    id: "perdas",
    title: "Registrar perdas",
    icon: PackageMinus,
    content:
      "Quebrado, perdido, roubado, devolvido ou trocado. Cada movimentação ajusta quantidade, valor de estoque, patrimônio e impacto no lucro do período.",
  },
] as const;

const closingExample = {
  compra: 150000,
  venda: 164600,
  lucroBruto: 14600,
  anderson: 1200,
  aposAnderson: 13400,
  marlon: 402,
  restante: 12998,
  miguel: 9098.6,
  ronaldo: 3899.4,
};

export default function ContextualizacaoPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Contextualização"
        description="Manual interno: como o negócio funciona e como o CONTIGO foi pensado."
      />

      <Card className="mb-8 overflow-hidden border-primary/20 shadow-none">
        <div className="bg-gradient-to-br from-primary to-[#8a0002] px-6 py-8 text-primary-foreground">
          <Badge className="mb-3 border-white/20 bg-white/15 text-white hover:bg-white/20">
            Documentação
          </Badge>
          <h2 className="max-w-2xl text-2xl font-semibold tracking-tight md:text-3xl">
            Do capital ao fechamento — sem calculadora
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-white/85 md:text-base">
            Revenda de informática com controle completo: patrimônio, estoque,
            vendas, perdas e divisão automática de comissões.
          </p>
        </div>
        <CardContent className="grid gap-4 p-6 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Capital inicial
            </p>
            <p className="mt-1 text-xl font-semibold">
              {formatCurrency(150000)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Fórmula do patrimônio
            </p>
            <p className="mt-1 text-xl font-semibold">Caixa + Estoque</p>
          </div>
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Princípio
            </p>
            <p className="mt-1 text-xl font-semibold">Cálculo automático</p>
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
          <CardTitle className="text-lg">Exemplo de fechamento</CardTitle>
          <CardDescription>
            Mesma lógica da planilha, aplicada automaticamente pelo sistema.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Compra" value={formatCurrency(closingExample.compra)} />
            <Metric label="Venda" value={formatCurrency(closingExample.venda)} />
            <Metric
              label="Lucro bruto"
              value={formatCurrency(closingExample.lucroBruto)}
              highlight
            />
            <Metric
              label="Anderson (fixo)"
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
                Após Anderson:{" "}
                <strong>{formatCurrency(closingExample.aposAnderson)}</strong>
              </p>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                2
              </span>
              <p>
                Marlon 3%:{" "}
                <strong>{formatCurrency(closingExample.marlon)}</strong> → resta{" "}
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

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-lg">Como interpretar o Dashboard</CardTitle>
          <CardDescription>
            Os cards principais resumem a saúde financeira do negócio.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-3 text-sm md:grid-cols-2">
            <DashItem
              title="Patrimônio total"
              text="Soma de caixa e estoque — capital da empresa no momento."
            />
            <DashItem
              title="Dinheiro em caixa"
              text="Saldo disponível após compras, vendas e despesas."
            />
            <DashItem
              title="Valor em estoque"
              text="Capital parado em mercadorias, pelo custo médio."
            />
            <DashItem
              title="Lucro bruto / líquido"
              text="Bruto antes das comissões; líquido após Anderson, Marlon e divisão."
            />
            <DashItem
              title="Comissões"
              text="Valores provisionados ou fechados no período selecionado."
            />
            <DashItem
              title="Estoque baixo"
              text="Produtos abaixo do mínimo cadastrado — atenção para reposição."
            />
          </ul>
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

function DashItem({ title, text }: { title: string; text: string }) {
  return (
    <li className="rounded-lg border bg-muted/20 px-3 py-3">
      <p className="font-medium text-foreground">{title}</p>
      <p className="mt-1 text-muted-foreground">{text}</p>
    </li>
  );
}

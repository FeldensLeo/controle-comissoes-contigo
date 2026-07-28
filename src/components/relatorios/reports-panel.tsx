"use client";

import { FileDown, FileSpreadsheet } from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import { toast } from "sonner";

export type ReportPayload = {
  company: string;
  generatedAt: string;
  metrics: {
    netWorth: number;
    cashBalance: number;
    stockValue: number;
    grossProfit: number;
    netProfitEstimate: number;
    commissionsTotal: number;
    totalSold: number;
    salesCount: number;
  };
  sales: {
    number: string | null;
    date: string;
    total: number;
    profit: number;
    status: string;
  }[];
  products: {
    code: string;
    name: string;
    qty: number;
    avgCost: number;
    value: number;
  }[];
  customers: {
    name: string;
    phone: string | null;
    document: string | null;
  }[];
  closings: {
    start: string;
    end: string;
    gross: number;
    anderson: number;
    marlon: number;
    miguel: number;
    ronaldo: number;
  }[];
};

export function ReportsPanel({ data }: { data: ReportPayload }) {
  function exportPdf(kind: string) {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`CONTIGO — ${kind}`, 14, 18);
    doc.setFontSize(10);
    doc.text(`${data.company} · ${new Date().toLocaleString("pt-BR")}`, 14, 26);

    if (kind === "Fechamento" || kind === "Lucro") {
      autoTable(doc, {
        startY: 32,
        head: [["Indicador", "Valor"]],
        body: [
          ["Patrimônio", formatCurrency(data.metrics.netWorth)],
          ["Caixa", formatCurrency(data.metrics.cashBalance)],
          ["Estoque", formatCurrency(data.metrics.stockValue)],
          ["Lucro bruto", formatCurrency(data.metrics.grossProfit)],
          ["Lucro líquido est.", formatCurrency(data.metrics.netProfitEstimate)],
          ["Comissões est.", formatCurrency(data.metrics.commissionsTotal)],
        ],
      });
    }

    if (kind === "Vendas") {
      autoTable(doc, {
        startY: 32,
        head: [["Nº", "Data", "Total", "Lucro", "Status"]],
        body: data.sales.map((s) => [
          s.number ?? "",
          s.date,
          formatCurrency(s.total),
          formatCurrency(s.profit),
          s.status,
        ]),
      });
    }

    if (kind === "Estoque") {
      autoTable(doc, {
        startY: 32,
        head: [["Código", "Produto", "Qtd", "Custo médio", "Valor"]],
        body: data.products.map((p) => [
          p.code,
          p.name,
          String(p.qty),
          formatCurrency(p.avgCost),
          formatCurrency(p.value),
        ]),
      });
    }

    if (kind === "Clientes") {
      autoTable(doc, {
        startY: 32,
        head: [["Nome", "Telefone", "Documento"]],
        body: data.customers.map((c) => [
          c.name,
          c.phone ?? "",
          c.document ?? "",
        ]),
      });
    }

    if (kind === "Comissões") {
      autoTable(doc, {
        startY: 32,
        head: [
          ["Período", "Bruto", "Anderson", "Marlon", "Miguel", "Ronaldo"],
        ],
        body:
          data.closings.length > 0
            ? data.closings.map((c) => [
                `${c.start} a ${c.end}`,
                formatCurrency(c.gross),
                formatCurrency(c.anderson),
                formatCurrency(c.marlon),
                formatCurrency(c.miguel),
                formatCurrency(c.ronaldo),
              ])
            : [["Sem fechamentos", "", "", "", "", ""]],
      });
    }

    doc.save(`contigo-${kind.toLowerCase()}.pdf`);
    toast.success(`PDF ${kind} gerado`);
  }

  function exportExcel() {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([data.metrics]),
      "Resumo"
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(data.sales),
      "Vendas"
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(data.products),
      "Estoque"
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(data.customers),
      "Clientes"
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(data.closings),
      "Comissoes"
    );
    XLSX.writeFile(wb, "contigo-relatorios.xlsx");
    toast.success("Excel exportado");
  }

  const reports = [
    "Fechamento",
    "Lucro",
    "Vendas",
    "Estoque",
    "Clientes",
    "Comissões",
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="shadow-none md:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Exportar Excel completo</CardTitle>
          <CardDescription>
            Planilha com abas de resumo, vendas, estoque, clientes e comissões.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={exportExcel}>
            <FileSpreadsheet />
            Baixar Excel
          </Button>
        </CardContent>
      </Card>

      {reports.map((kind) => (
        <Card key={kind} className="shadow-none">
          <CardHeader>
            <CardTitle className="text-base">PDF — {kind}</CardTitle>
            <CardDescription>Relatório pronto para impressão</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => exportPdf(kind)}>
              <FileDown />
              Gerar PDF
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

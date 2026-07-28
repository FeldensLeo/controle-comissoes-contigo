import { PageHeader } from "@/components/layout/page-header";
import { SettingsForm } from "@/components/configuracoes/settings-form";
import { ResetDemoButton } from "@/components/configuracoes/reset-demo-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getSettings, getCompany } from "@/lib/data/repository";
import { formatCurrency } from "@/lib/format";

export default async function ConfiguracoesPage() {
  const [settings, company] = await Promise.all([getSettings(), getCompany()]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Configurações"
        description="Empresa, percentuais de comissão e dados demo."
      />

      <Card className="shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Empresa</CardTitle>
          <CardDescription>{company.trade_name}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3 text-sm">
          <div>
            <p className="text-xs text-muted-foreground">Nome</p>
            <p className="font-medium">{company.name}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Capital inicial</p>
            <p className="font-medium">
              {formatCurrency(company.initial_capital)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Documento</p>
            <p className="font-medium">{company.document}</p>
          </div>
        </CardContent>
      </Card>

      <SettingsForm settings={settings} />

      <Card className="border-dashed shadow-none">
        <CardHeader>
          <CardTitle className="text-base">Dados de demonstração</CardTitle>
          <CardDescription>
            Restaura o seed inicial (útil para portfólio e testes).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResetDemoButton />
        </CardContent>
      </Card>
    </div>
  );
}

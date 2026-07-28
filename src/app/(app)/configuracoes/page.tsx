import { PageHeader } from "@/components/layout/page-header";
import { SettingsForm } from "@/components/configuracoes/settings-form";
import { CompanyForm } from "@/components/configuracoes/company-form";
import { ResetDemoButton } from "@/components/configuracoes/reset-demo-button";
import { UsersAdminPanel } from "@/components/configuracoes/users-admin-panel";
import { WriteGate } from "@/components/auth/auth-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getSettings,
  getCompany,
  getFinancialSnapshot,
} from "@/lib/data/repository";
import { formatCurrency } from "@/lib/format";
import { getCurrentUserSafe } from "@/lib/auth/permissions";
import { listUsers } from "@/lib/auth/users";

export default async function ConfiguracoesPage() {
  const [settings, company, snapshot, currentUser] = await Promise.all([
    getSettings(),
    getCompany(),
    getFinancialSnapshot(),
    getCurrentUserSafe(),
  ]);

  const users =
    currentUser?.canManageUsers ? await listUsers() : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Configurações"
        description="Empresa, comissões, usuários e utilitários do sistema."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Caixa</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-semibold">
            {formatCurrency(snapshot.cash_balance)}
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Estoque</CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-semibold">
            {formatCurrency(snapshot.stock_value)}
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              Patrimônio
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xl font-semibold">
            {formatCurrency(snapshot.net_worth)}
          </CardContent>
        </Card>
      </div>

      {currentUser?.canManageUsers ? (
        <UsersAdminPanel users={users} currentUserId={currentUser.id} />
      ) : null}

      <WriteGate>
        <div className="space-y-6">
          <CompanyForm key={company.updated_at} company={company} />
          <SettingsForm key={settings.updated_at} settings={settings} />

          <Card className="border-dashed shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Dados de demonstração</CardTitle>
              <CardDescription>
                Restaura o seed inicial com produtos, clientes e vendas de
                exemplo. Só administradores podem executar o reset.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResetDemoButton />
            </CardContent>
          </Card>
        </div>
      </WriteGate>
    </div>
  );
}

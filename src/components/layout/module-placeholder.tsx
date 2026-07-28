import { Construction } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";

interface ModulePlaceholderProps {
  title: string;
  description: string;
  stage: string;
}

export function ModulePlaceholder({
  title,
  description,
  stage,
}: ModulePlaceholderProps) {
  return (
    <div>
      <PageHeader title={title} description={description} />
      <Card className="border-dashed">
        <CardHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Construction className="size-5" />
          </div>
          <CardTitle className="text-lg">Módulo em construção</CardTitle>
          <CardDescription>
            Esta área será implementada na {stage}. A estrutura base, autenticação
            e navegação já estão prontas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            O fluxo de dados, regras de negócio e telas deste módulo serão
            desenvolvidos na etapa correspondente, com cálculos automáticos e
            integração ao patrimônio.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

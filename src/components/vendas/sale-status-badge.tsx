"use client";

import { useRouter } from "next/navigation";
import { actionUpdateSaleStatus } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { saleStatusLabel } from "@/lib/format";
import { toast } from "sonner";
import { useCanWrite } from "@/components/auth/auth-context";

export function SaleStatusBadge({
  saleId,
  status,
}: {
  saleId: string;
  status: string;
}) {
  const router = useRouter();
  const canWrite = useCanWrite();
  const label = saleStatusLabel(status);
  const isPaid = label === "Pago";

  async function toggle() {
    try {
      const next = isPaid ? "confirmed" : "paid";
      await actionUpdateSaleStatus(saleId, next);
      toast.success(
        next === "paid" ? "Marcada como Paga" : "Marcada como Pendente"
      );
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Badge variant={isPaid ? "secondary" : "outline"}>{label}</Badge>
      {canWrite && label !== "Cancelado" ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={toggle}
          className="h-7 px-2 text-xs"
        >
          {isPaid ? "Pendente" : "Pago"}
        </Button>
      ) : null}
    </div>
  );
}

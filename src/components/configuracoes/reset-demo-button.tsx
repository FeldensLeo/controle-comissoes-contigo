"use client";

import { useRouter } from "next/navigation";
import { actionResetDemo } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function ResetDemoButton() {
  const router = useRouter();

  async function onReset() {
    await actionResetDemo();
    toast.success("Dados demo restaurados");
    router.refresh();
  }

  return (
    <Button variant="outline" onClick={onReset}>
      Restaurar dados demo
    </Button>
  );
}

"use client";

import { Eye } from "lucide-react";
import { useAuth } from "@/components/auth/auth-context";

export function ViewOnlyBanner() {
  const { canWrite } = useAuth();
  if (canWrite) return null;

  return (
    <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
      <Eye className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        Sua conta está em <strong>somente visualização</strong>. Para adicionar,
        editar ou excluir dados, peça a um administrador para liberar a
        permissão em Configurações → Usuários.
      </p>
    </div>
  );
}

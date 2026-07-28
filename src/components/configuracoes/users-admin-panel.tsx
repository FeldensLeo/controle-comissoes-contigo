"use client";

import { useRouter } from "next/navigation";
import {
  actionDeactivateUser,
  actionSetUserRole,
} from "@/lib/actions/auth";
import type { AppRole } from "@/types/auth";
import { ROLE_LABELS } from "@/types/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import { toast } from "sonner";
import { useState } from "react";

type SafeUser = {
  id: string;
  email: string;
  full_name: string;
  role: AppRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export function UsersAdminPanel({
  users,
  currentUserId,
}: {
  users: SafeUser[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<SafeUser | null>(null);
  const [pending, setPending] = useState(false);

  async function changeRole(userId: string, role: AppRole) {
    try {
      await actionSetUserRole(userId, role);
      toast.success("Permissão atualizada");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    }
  }

  async function onDeactivate() {
    if (!deleting) return;
    setPending(true);
    try {
      await actionDeactivateUser(deleting.id);
      toast.success("Conta desativada");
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
        <CardTitle className="text-base">Usuários e permissões</CardTitle>
        <CardDescription>
          Contas novas nascem como visualização. Libere edição só para quem você
          escolher.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Permissão</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">
                    {user.full_name}
                    {user.id === currentUserId ? (
                      <Badge variant="secondary" className="ml-2">
                        você
                      </Badge>
                    ) : null}
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <select
                      className="flex h-8 rounded-lg border border-input px-2 text-sm"
                      value={user.role}
                      onChange={(e) =>
                        changeRole(user.id, e.target.value as AppRole)
                      }
                    >
                      <option value="viewer">{ROLE_LABELS.viewer}</option>
                      <option value="editor">{ROLE_LABELS.editor}</option>
                      <option value="admin">{ROLE_LABELS.admin}</option>
                    </select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={user.id === currentUserId}
                      onClick={() => setDeleting(user)}
                    >
                      Desativar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <ConfirmDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Tem certeza que deseja apagar?"
        description={
          deleting
            ? `A conta "${deleting.full_name}" será desativada.`
            : undefined
        }
        pending={pending}
        onConfirm={onDeactivate}
      />
    </Card>
  );
}

import { getSession } from "@/lib/auth/session";
import { findUserById } from "@/lib/auth/users";
import { canManageUsers, canWrite, type AppRole } from "@/types/auth";

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

export async function requireUser() {
  const session = await getSession();
  if (!session) {
    throw new AuthError("Faça login para continuar");
  }
  const user = await findUserById(session.sub);
  if (!user) {
    throw new AuthError("Sessão inválida. Faça login novamente");
  }
  return user;
}

export async function requireCanWrite() {
  const user = await requireUser();
  if (!canWrite(user.role)) {
    throw new AuthError(
      "Sua conta é somente visualização. Peça ao administrador para liberar edição."
    );
  }
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (!canManageUsers(user.role)) {
    throw new AuthError("Apenas administradores podem gerenciar usuários");
  }
  return user;
}

export async function getCurrentUserSafe() {
  try {
    const session = await getSession();
    if (!session) return null;
    const user = await findUserById(session.sub);
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role as AppRole,
      canWrite: canWrite(user.role),
      canManageUsers: canManageUsers(user.role),
    };
  } catch {
    return null;
  }
}

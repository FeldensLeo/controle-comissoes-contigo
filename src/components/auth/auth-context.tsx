"use client";

import { createContext, useContext } from "react";
import type { AppRole } from "@/types/auth";

export type AuthUserView = {
  id: string;
  email: string;
  full_name: string;
  role: AppRole;
  canWrite: boolean;
  canManageUsers: boolean;
};

const AuthContext = createContext<AuthUserView | null>(null);

export function AuthProvider({
  user,
  children,
}: {
  user: AuthUserView;
  children: React.ReactNode;
}) {
  return <AuthContext.Provider value={user}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return ctx;
}

export function useCanWrite() {
  const ctx = useContext(AuthContext);
  return ctx?.canWrite ?? false;
}

/** Só renderiza filhos se a conta puder editar */
export function WriteGate({
  children,
  fallback = null,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const canWrite = useCanWrite();
  if (!canWrite) return <>{fallback}</>;
  return <>{children}</>;
}

export type AppRole = "admin" | "editor" | "viewer";

export interface AppUser {
  id: string;
  email: string;
  full_name: string;
  password_hash: string;
  role: AppRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const ROLE_LABELS: Record<AppRole, string> = {
  admin: "Administrador",
  editor: "Pode editar",
  viewer: "Somente visualização",
};

export function canWrite(role: AppRole) {
  return role === "admin" || role === "editor";
}

export function canManageUsers(role: AppRole) {
  return role === "admin";
}

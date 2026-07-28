"use server";

import { redirect } from "next/navigation";
import {
  authenticateUser,
  deactivateUser,
  listUsers,
  registerUser,
  updateUserRole,
} from "@/lib/auth/users";
import {
  clearSessionCookie,
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth/session";
import {
  AuthError,
  getCurrentUserSafe,
  requireAdmin,
  requireCanWrite,
} from "@/lib/auth/permissions";
import type { AppRole } from "@/types/auth";
import { revalidatePath } from "next/cache";

function revalidateAll() {
  revalidatePath("/", "layout");
}

export async function actionRegister(formData: FormData) {
  const full_name = String(formData.get("full_name") || "");
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");

  if (password !== confirm) {
    throw new Error("As senhas não coincidem");
  }

  const user = await registerUser({ full_name, email, password });
  const token = await createSessionToken({
    sub: user.id,
    email: user.email,
    name: user.full_name,
    role: user.role,
  });
  await setSessionCookie(token);
  redirect("/dashboard");
}

export async function actionLogin(formData: FormData) {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const redirectTo = String(formData.get("redirectTo") || "/dashboard");

  const user = await authenticateUser(email, password);
  if (!user) {
    throw new Error("E-mail ou senha inválidos");
  }

  const token = await createSessionToken({
    sub: user.id,
    email: user.email,
    name: user.full_name,
    role: user.role,
  });
  await setSessionCookie(token);
  redirect(redirectTo.startsWith("/") ? redirectTo : "/dashboard");
}

export async function actionLogout() {
  await clearSessionCookie();
  redirect("/login");
}

export async function actionGetCurrentUser() {
  return getCurrentUserSafe();
}

export async function actionListUsers() {
  await requireAdmin();
  return listUsers();
}

export async function actionSetUserRole(userId: string, role: AppRole) {
  await requireAdmin();
  await updateUserRole(userId, role);
  revalidateAll();
}

export async function actionDeactivateUser(userId: string) {
  const admin = await requireAdmin();
  await deactivateUser(userId, admin.id);
  revalidateAll();
}

export async function assertCanWrite() {
  try {
    await requireCanWrite();
    return true;
  } catch (err) {
    if (err instanceof AuthError) throw err;
    throw err;
  }
}

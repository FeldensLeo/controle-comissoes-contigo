import { getStore, saveStore } from "@/lib/demo/store";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import type { AppRole, AppUser } from "@/types/auth";

function nowIso() {
  return new Date().toISOString();
}

export async function ensureUsersInitialized() {
  const store = await getStore();
  if (!store.users) {
    store.users = [];
  }
  if (store.users.length === 0) {
    store.users.push({
      id: crypto.randomUUID(),
      email: "admin@contigo.local",
      full_name: "Administrador",
      password_hash: hashPassword("admin123"),
      role: "admin",
      is_active: true,
      created_at: nowIso(),
      updated_at: nowIso(),
    });
    await saveStore(store);
  }
  return store.users;
}

export async function listUsers() {
  await ensureUsersInitialized();
  const store = await getStore();
  return store.users
    .filter((u) => u.is_active)
    .map(({ password_hash: _, ...safe }) => safe)
    .sort((a, b) => a.full_name.localeCompare(b.full_name, "pt-BR"));
}

export async function findUserByEmail(email: string) {
  await ensureUsersInitialized();
  const store = await getStore();
  return (
    store.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.is_active
    ) ?? null
  );
}

export async function findUserById(id: string) {
  await ensureUsersInitialized();
  const store = await getStore();
  return store.users.find((u) => u.id === id && u.is_active) ?? null;
}

export async function registerUser(input: {
  email: string;
  full_name: string;
  password: string;
}) {
  await ensureUsersInitialized();
  const email = input.email.trim().toLowerCase();
  if (!email || !input.password || input.password.length < 6) {
    throw new Error("Informe e-mail e senha com pelo menos 6 caracteres");
  }
  if (!input.full_name.trim()) {
    throw new Error("Informe o nome");
  }

  const store = await getStore();
  if (store.users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error("Já existe uma conta com este e-mail");
  }

  const user: AppUser = {
    id: crypto.randomUUID(),
    email,
    full_name: input.full_name.trim(),
    password_hash: hashPassword(input.password),
    role: "viewer",
    is_active: true,
    created_at: nowIso(),
    updated_at: nowIso(),
  };
  store.users.push(user);
  await saveStore(store);
  return user;
}

export async function authenticateUser(email: string, password: string) {
  const user = await findUserByEmail(email);
  if (!user) return null;
  if (!verifyPassword(password, user.password_hash)) return null;
  return user;
}

export async function updateUserRole(userId: string, role: AppRole) {
  const store = await getStore();
  const idx = store.users.findIndex((u) => u.id === userId);
  if (idx < 0) throw new Error("Usuário não encontrado");

  const admins = store.users.filter((u) => u.is_active && u.role === "admin");
  if (
    store.users[idx].role === "admin" &&
    role !== "admin" &&
    admins.length <= 1
  ) {
    throw new Error("É preciso manter pelo menos um administrador");
  }

  store.users[idx] = {
    ...store.users[idx],
    role,
    updated_at: nowIso(),
  };
  await saveStore(store);
  return store.users[idx];
}

export async function deactivateUser(userId: string, actorId: string) {
  if (userId === actorId) {
    throw new Error("Você não pode desativar a própria conta");
  }
  const store = await getStore();
  const idx = store.users.findIndex((u) => u.id === userId);
  if (idx < 0) throw new Error("Usuário não encontrado");

  if (store.users[idx].role === "admin") {
    const admins = store.users.filter((u) => u.is_active && u.role === "admin");
    if (admins.length <= 1) {
      throw new Error("É preciso manter pelo menos um administrador");
    }
  }

  store.users[idx] = {
    ...store.users[idx],
    is_active: false,
    updated_at: nowIso(),
  };
  await saveStore(store);
}

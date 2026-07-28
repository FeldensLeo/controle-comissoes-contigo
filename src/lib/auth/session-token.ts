import { SignJWT, jwtVerify } from "jose";
import type { AppRole } from "@/types/auth";

export const SESSION_COOKIE = "contigo_session";

export type SessionPayload = {
  sub: string;
  email: string;
  name: string;
  role: AppRole;
};

function getSecret() {
  const secret =
    process.env.AUTH_SECRET ||
    process.env.NEXT_PUBLIC_APP_NAME ||
    "contigo-demo-secret-change-me";
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(payload: SessionPayload) {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecret());
}

export async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (!payload.sub || typeof payload.email !== "string") return null;
    return {
      sub: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : payload.email,
      role: (payload.role as AppRole) || "viewer",
    } satisfies SessionPayload;
  } catch {
    return null;
  }
}

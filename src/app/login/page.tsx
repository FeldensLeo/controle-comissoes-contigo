import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="relative flex min-h-svh items-center justify-center bg-[radial-gradient(ellipse_at_top,_#fef2f2_0%,_#ffffff_55%)] p-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      <Suspense fallback={<div className="text-sm text-muted-foreground">Carregando...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}

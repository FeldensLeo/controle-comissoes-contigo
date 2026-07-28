import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="relative flex min-h-svh items-center justify-center bg-[radial-gradient(ellipse_at_top,_#fef2f2_0%,_#ffffff_55%)] p-6">
      <Suspense
        fallback={
          <div className="text-sm text-muted-foreground">Carregando...</div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}

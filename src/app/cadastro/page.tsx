import { RegisterForm } from "@/components/auth/register-form";

export default function CadastroPage() {
  return (
    <div className="relative flex min-h-svh items-center justify-center bg-[radial-gradient(ellipse_at_top,_#fef2f2_0%,_#ffffff_55%)] p-6">
      <RegisterForm />
    </div>
  );
}

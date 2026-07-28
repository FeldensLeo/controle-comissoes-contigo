import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppHeader } from "@/components/layout/app-header";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ROLES, type UserRole } from "@/lib/constants";

async function getSessionUser() {
  if (!isSupabaseConfigured()) {
    return { name: "Miguel", roleLabel: "Administrador" };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { name: "Miguel", roleLabel: "Administrador" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, role")
      .eq("id", user.id)
      .maybeSingle();

    const role = (profile?.role as UserRole | undefined) ?? "admin";

    return {
      name: profile?.full_name ?? user.email ?? "Usuário",
      roleLabel: ROLES[role],
    };
  } catch {
    return { name: "Miguel", roleLabel: "Administrador" };
  }
}

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  return (
    <SidebarProvider>
      <AppSidebar userName={user.name} userRole={user.roleLabel} />
      <SidebarInset className="bg-background">
        <AppHeader />
        <div className="flex flex-1 flex-col p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

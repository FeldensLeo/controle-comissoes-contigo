import { redirect } from "next/navigation";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppHeader } from "@/components/layout/app-header";
import { AuthProvider } from "@/components/auth/auth-context";
import { ViewOnlyBanner } from "@/components/auth/view-only-banner";
import { getCurrentUserSafe } from "@/lib/auth/permissions";
import { ROLE_LABELS } from "@/types/auth";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUserSafe();
  if (!user) {
    redirect("/login");
  }

  return (
    <AuthProvider user={user}>
      <SidebarProvider>
        <AppSidebar
          userName={user.full_name}
          userRole={ROLE_LABELS[user.role]}
        />
        <SidebarInset className="bg-background">
          <AppHeader />
          <div className="flex flex-1 flex-col p-4 md:p-6">
            <ViewOnlyBanner />
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </AuthProvider>
  );
}

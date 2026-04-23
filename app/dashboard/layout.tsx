import { ReactNode } from "react";
import AuthGuard from "@/components/AuthGuard";
import DashboardShell from "@/components/Sidebar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <DashboardShell>{children}</DashboardShell>
    </AuthGuard>
  );
}

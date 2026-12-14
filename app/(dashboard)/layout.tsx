import type { ReactNode } from "react";

import DashboardShell from "@/components/dashboard/dashboard-shell";
import { requireSession } from "@/lib/auth-guard";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  // Prevent unauthenticated visitors from accessing workspace pages.
  await requireSession();

  return <DashboardShell>{children}</DashboardShell>;
}
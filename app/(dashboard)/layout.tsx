import type { ReactNode } from "react";

import DashboardShell from "@/components/dashboard/dashboard-shell";
import { requireSession } from "@/lib/auth-guard";

type DashboardLayoutProps = {
  // Represents the page or nested layout rendered inside the dashboard workspace.
  children: ReactNode;
};

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  // Protect every page under this layout with a shared authentication check.
  // Unauthenticated visitors are redirected before the workspace is rendered.
  await requireSession();

  // Wrap all authenticated dashboard pages in the shared navigation and layout.
  return <DashboardShell>{children}</DashboardShell>;
}
import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth-guard";

type AuthLayoutProps = {
  children: ReactNode;
};

export default async function AuthLayout({
  children,
}: AuthLayoutProps) {
  // Check the current session before rendering authentication pages.
  const session = await getSession();

  // Signed-in users should go directly to their workspace.
  if (session) {
    // Prevent authenticated users from revisiting sign-in or sign-up pages.
    redirect("/");
  }

  // Render the requested authentication page when no active session exists.
  return <>{children}</>;
}
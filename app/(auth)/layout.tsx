import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth-guard";

type AuthLayoutProps = {
  children: ReactNode;
};

export default async function AuthLayout({
  children,
}: AuthLayoutProps) {
  const session = await getSession();

  // Signed-in users should go directly to their workspace.
  if (session) {
    redirect("/");
  }

  return <>{children}</>;
}
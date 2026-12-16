import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

// Retrieves the current user's session using the request headers.
// Better Auth uses these headers to identify the authenticated user.
export async function getSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

// Protects server-rendered pages by redirecting unauthenticated users
// before allowing them to access session-dependent content.
export async function requireSession() {
  const session = await getSession();

  if (!session) {
    redirect("/sign-in");
  }

  return session;
}
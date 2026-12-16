
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

export default function SignOutButton() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSignOut() {
    setError("");
    setIsLoading(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        setError(error.message || "Unable to sign out.");
        return;
      }

      // Replace the current history entry so the user does not return
      // to the protected page by navigating back after signing out.
      router.replace("/sign-in");

      // Refresh server-rendered content so it reflects the updated session.
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      // Reset the loading state whether sign-out succeeds or fails.
      setIsLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleSignOut}
        disabled={isLoading}
        className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium disabled:opacity-60"
      >
        {isLoading ? "Signing out..." : "Sign out"}
      </button>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

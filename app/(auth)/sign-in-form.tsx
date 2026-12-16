"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Eye, EyeOff } from "lucide-react";



export default function SignInForm() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    // Controls whether the password is displayed as plain text.
    const [showPassword, setshowPassword] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setIsLoading(true);

        try {
            // Delegate credential verification and session creation to Better Auth.
            const { error } = await authClient.signIn.email({
                email,
                password,
            });

            if (error) {
                // Display the authentication failure without exposing internal details.
                setError(error.message || "Invalid email or password.");
                return;
            }


            setEmail("");
            setPassword("");

            // A successful sign-in establishes a session in the browser.
            // Refresh server-rendered components so they can read the new session.
            router.push("/");
            router.refresh();
        } catch {
            // Handle unexpected failures that occur outside the normal auth response.
            setError("Something went wrong. Please try again.");
        } finally {
            // Restore the submit button whether sign-in succeeds or fails.
            setIsLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center px-4 py-10">
            <div className="w-full max-w-md space-y-6">
                <div className="text-center">
                    <h1 className="text-2xl font-bold">Welcome back</h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Sign in to continue managing your job search.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="email" className="mb-1 block text-sm font-medium">
                            Email address
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                            autoComplete="email"
                            className="w-full rounded-lg border px-3 py-2"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-1 block text-sm font-medium"
                        >
                            Password
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                required
                                autoComplete="current-password"
                                className="w-full rounded-lg border px-3 py-2"
                            />
                            {/* Allow users to reveal or conceal their password while typing. */}
                            <button
                                type="button"
                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                onClick={() => setshowPassword(!showPassword)}
                            >
                                {showPassword ? (
                                    <EyeOff className="size-5 text-base-content/40 cursor-pointer" />
                                ) : (
                                    <Eye className="size-5 text-base-content/40 cursor-pointer" />
                                )}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full rounded-lg bg-black px-4 py-2.5 text-white disabled:opacity-60 cursor-pointer"
                    >
                        {isLoading ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-500">
                    Don't have an account?{" "}
                    <Link href="/sign-up" className="font-medium text-gray-200 underline">
                        Create an account
                    </Link>
                </p>
            </div>
        </main>
    );
}
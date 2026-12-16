"use client";

import { useState } from "react";

import Link from "next/link";
import {
    BriefcaseBusiness,
    ChartNoAxesCombined,
    FileText,
    LayoutDashboard,
    Menu,
    X,
    LogOut
} from "lucide-react";

import { usePathname, useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

// Centralized navigation configuration keeps sidebar links consistent
// and makes it easy to add or update navigation items.
const navigation = [
    {
        label: "Dashboard",
        href: "/",
        icon: LayoutDashboard,
    },
    {
        label: "Applications",
        href: "/applications",
        icon: BriefcaseBusiness,
    },
    {
        label: "CV Builder",
        href: "/cv-builder",
        icon: FileText,
    },
    {
        label: "Saved CVs",
        href: "/cvs",
        icon: ChartNoAxesCombined,
    },
];

// Generate initials from the user's name, falling back to their email.
function getUserInitials(name?: string | null, email?: string | null) {
    const value = name?.trim() || email?.trim() || "";

    if (!value) return "U";

    const parts = value.split(/\s+/).filter(Boolean);

    // Use the first and last initials for multi-part names.
    if (parts.length > 1) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }

    return value.slice(0, 2).toUpperCase();
}

function Sidebar({
    onNavigate,
}: {
    // Optional callback used by the mobile sidebar to close its drawer
    // after a navigation link is clicked.
    onNavigate?: () => void;
}) {
    const pathName = usePathname();
    const router = useRouter();

    const [isSigningOut, setIsSigningOut] = useState(false);
    const [signOutError, setSignOutError] = useState("");

    // Retrieve the currently authenticated user's session.
    const { data: session } = authClient.useSession();

    const userInitials = getUserInitials(
        session?.user?.name,
        session?.user?.email
    );

    async function handleSignOut() {
        setIsSigningOut(true);
        setSignOutError("");

        try {
            const { error } = await authClient.signOut();

            if (error) {
                setSignOutError("Unable to sign out. Please try again.");
                return;
            }

            onNavigate?.();

            // Replace the current history entry and refresh server-rendered session data.
            router.replace("/sign-in");
            router.refresh();
        } catch {
            setSignOutError("Something went wrong. Please try again.");
        } finally {
            setIsSigningOut(false);
        }
    }

    return (
        <aside className="flex h-full w-64 flex-col border-r border-slate-200 bg-white">
            {/* Brand and dashboard link */}
            <Link
                href="/"
                onClick={onNavigate}
                className="flex h-19 items-center gap-3 border-b border-slate-100 px-6"
            >
                <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <BriefcaseBusiness size={21} />
                </span>

                <span className="text-lg font-bold tracking-tight text-slate-900">
                    CareerStation
                </span>
            </Link>

            {/* Primary navigation links */}
            <div className="px-4 py-6">
                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Workspace
                </p>

                <nav aria-label="Main navigation" className="space-y-1">
                    {navigation.map((item) => {
                        const Icon = item.icon;

                        // Highlight the link matching the current route.
                        const isActive = item.href === pathName;

                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                onClick={onNavigate}
                                aria-current={isActive ? "page" : undefined}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive
                                        ? "bg-indigo-50 text-indigo-700"
                                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                    }`}
                            >
                                <Icon size={19} strokeWidth={1.8} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Workspace identity displayed at the bottom of the sidebar */}
            <div className="mt-auto border-t border-slate-100 p-4">
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                        {userInitials}
                    </div>

                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                            Your workspace
                        </p>
                        <p className="truncate text-xs text-slate-500">
                            Personal job search
                        </p>
                    </div>
                </div>

                {signOutError && (
                    <p role="alert" className="mt-3 px-2 text-xs text-red-600">
                        {signOutError}
                    </p>
                )}

                <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white transition-colors bg-red-400 hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <LogOut size={19} strokeWidth={1.8} />
                    {isSigningOut ? "Signing out..." : "Sign out"}
                </button>
            </div>
        </aside>
    );
}

export default function DashboardShell({
    children,
}: {
    children: React.ReactNode;
}) {
    // Controls the visibility of the navigation drawer on smaller screens.
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Persistent sidebar for large screens */}
            <div className="hidden print:hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block">
                <Sidebar />
            </div>

            {/* Main content shifts right to accommodate the desktop sidebar */}
            <div className="lg:pl-64">
                {/* Mobile header: displays the brand and menu toggle */}
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:hidden print:hidden">
                    <Link href="/" className="flex items-center gap-2.5">
                        <span className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
                            <BriefcaseBusiness size={19} />
                        </span>
                        <span className="font-bold text-slate-900">
                            CareerStation
                        </span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((open) => !open)}
                        aria-label={
                            mobileMenuOpen ? "Close navigation" : "Open navigation"
                        }
                        aria-expanded={mobileMenuOpen}
                        className="flex size-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                        {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </header>

                {/* Render the mobile drawer only while it is open */}
                {mobileMenuOpen && (
                    <div className="fixed inset-0 z-40 print:hidden lg:hidden">
                        {/* Clicking the backdrop closes the drawer */}
                        <button
                            type="button"
                            aria-label="Close navigation"
                            onClick={() => setMobileMenuOpen(false)}
                            className="absolute inset-0 bg-slate-950/30"
                        />

                        {/* Reuse the same sidebar component and close it after navigation */}
                        <div className="absolute inset-y-0 left-0">
                            <Sidebar onNavigate={() => setMobileMenuOpen(false)} />
                        </div>
                    </div>
                )}

                {/* Page content shared by the dashboard and its child routes */}
                <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8 print:max-w-none print:p-0">
                    {children}
                </main>
            </div>
        </div>
    );
}
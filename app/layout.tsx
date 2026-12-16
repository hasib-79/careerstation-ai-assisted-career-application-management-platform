import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// Load and configure the fonts once so they can be used throughout the application.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Define default metadata used by the application for browser titles and search previews.
export const metadata: Metadata = {
  title: "CareerStation — A central place for your career journey",
  description:
    "Organize job applications, manage follow-ups, and create tailored CVs in one workspace.",
};

// The root layout wraps every route and provides the shared HTML document structure.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
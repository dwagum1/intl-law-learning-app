import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import ClaudeChatWidget from "@/components/claude-chat-widget";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "International Law Learning",
  description: "Duolingo-style app for must-know international law cases.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b border-pink-200 bg-white">
          <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
            <Link href="/" className="text-lg font-semibold text-pink-700">
              International Law Learning
            </Link>
            <div className="flex gap-4 text-sm font-medium text-pink-700">
              <Link href="/cases">Cases</Link>
              <Link href="/finished">Finished</Link>
              <Link href="/search">Search</Link>
              <Link href="/progress">Progress</Link>
            </div>
          </nav>
        </header>
        {children}
        <ClaudeChatWidget />
      </body>
    </html>
  );
}

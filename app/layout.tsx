import type { Metadata } from "next";
import { Geist, Geist_Mono, Syne } from "next/font/google";
import AppWalletProvider from "@/components/WalletProvider";
import "./globals.css";
import "@dialectlabs/blinks/index.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const syne = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Squads Blinks UI",
  description:
    "OSS Blink + Solana Pay host for Squads v4 vote and execute. Self-hostable.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${syne.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[var(--ink)] text-[var(--foreground)]">
        <AppWalletProvider>{children}</AppWalletProvider>
      </body>
    </html>
  );
}

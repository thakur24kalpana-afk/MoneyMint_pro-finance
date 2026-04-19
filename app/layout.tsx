import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "MoneyMint - Smart Finance Tracking",
  description: "Track your income and expenses with MoneyMint, a modern finance management app. Beautiful charts, real-time analytics, and smart categorization.",
  keywords: ["finance", "money", "tracking", "budget", "expense", "income"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-screen w-screen antialiased overflow-hidden`}
    >
      <body className="h-screen w-screen overflow-hidden">{children}</body>
    </html>
  );
}

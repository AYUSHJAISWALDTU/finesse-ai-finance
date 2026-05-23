import "./globals.css";
import { DM_Sans } from "next/font/google";

const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata = {
  title: "AI-Driven | Personal Finance Analytics Platform",
  description: "AI-powered personal finance platform with bank/UPI transaction analysis, smart categorization, and document parsing. Built by Ayush Jaiswal.",
  keywords: ["fintech", "personal finance", "AI", "UPI", "transaction analysis", "Account Aggregator"],
  authors: [{ name: "Ayush Jaiswal" }],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={dmSans.className}>{children}</body>
    </html>
  );
}

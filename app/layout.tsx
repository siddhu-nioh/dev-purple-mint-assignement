import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter-face" });

export const metadata: Metadata = {
  title: { default: "Creators.app", template: "%s · Creators.app" },
  description: "Sign in, set your hours and manage 1:1 call bookings from fans and brands.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${inter.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}

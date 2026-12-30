import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ProbashBondhu | Know Before You Go",
    template: "%s | ProbashBondhu",
  },
  description: "Understand your overseas employment contract, compare promises, and estimate your migration finances.",
  applicationName: "ProbashBondhu",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn" data-scroll-behavior="smooth">
      <body><SiteShell>{children}</SiteShell></body>
    </html>
  );
}

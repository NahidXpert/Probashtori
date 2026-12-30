"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { AppProvider, useAppState } from "@/lib/session";

const links = [
  { href: "/", key: "home" },
  { href: "/analyze", key: "analyzer" },
  { href: "/calculator", key: "calculator" },
  { href: "/help", key: "help" },
] as const;

export function Header() {
  const { language, setLanguage, t } = useAppState();
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <Link className="brand" href="/" aria-label="ProbashBondhu home">
          <span className="brand-mark"><ShieldCheck size={23} strokeWidth={2.2} /></span>
          <span><strong>{t("brand")}</strong><small>Know before you go</small></span>
        </Link>
        <button
          className="mobile-menu-button icon-button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Menu size={22} />
        </button>
        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {t(link.key)}
            </Link>
          ))}
          <Link href="/docs" onClick={() => setMenuOpen(false)}>{t("docs")}</Link>
          <button
            className="language-toggle"
            onClick={() => setLanguage(language === "bn" ? "en" : "bn")}
            aria-label={`Switch language to ${t("language")}`}
          >
            {t("language")}
          </button>
          <Link className="button button-small" href="/analyze" onClick={() => setMenuOpen(false)}>
            {t("analyze")} <ArrowUpRight size={16} />
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  const { t } = useAppState();
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link className="brand footer-brand" href="/">
            <span className="brand-mark"><ShieldCheck size={22} /></span>
            <span><strong>{t("brand")}</strong><small>Know before you go</small></span>
          </Link>
          <p className="muted footer-note">A practical tool to help migrant workers understand written employment terms.</p>
        </div>
        <div className="footer-links">
          <Link href="/analyze">{t("analyzer")}</Link>
          <Link href="/calculator">{t("calculator")}</Link>
          <Link href="/help">{t("help")}</Link>
          <Link href="/docs">{t("docs")}</Link>
          <Link href="/privacy">Privacy</Link>
        </div>
        <p className="footer-disclaimer">{t("disclaimer")}</p>
      </div>
      <div className="container footer-bottom">
        <span>© ProbashBondhu · Synthetic demo data only</span>
        <span>Made for safer, more informed migration</span>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <SiteContent>{children}</SiteContent>
    </AppProvider>
  );
}

function SiteContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { hydrated, language } = useAppState();
  const needsSession = pathname.startsWith("/analyze") || pathname === "/calculator" || pathname === "/report";
  return (
    <>
      <Header />
      {needsSession && !hydrated
        ? <main className="session-loading" role="status" aria-live="polite">{language === "bn" ? "আপনার বিশ্লেষণ প্রস্তুত হচ্ছে…" : "Restoring your analysis…"}</main>
        : children}
      <Footer />
    </>
  );
}

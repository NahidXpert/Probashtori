import Link from "next/link";
import { Check, CircleHelp, X } from "lucide-react";
import type { ComparisonStatus } from "@/lib/comparison";

export function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="page-heading">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}

export function StatusBadge({ status }: { status: ComparisonStatus }) {
  const text = {
    matched: "Matched · মিলেছে",
    mismatch: "Mismatch · অমিল",
    missing: "Not mentioned · উল্লেখ নেই",
    unverified: "Unverified · যাচাই করুন",
  }[status];
  const Icon = status === "matched" ? Check : status === "mismatch" ? X : CircleHelp;
  return <span className={`status-pill status-${status}`}><Icon size={14} aria-hidden="true" />{text}</span>;
}

export function Stepper({ active }: { active: number }) {
  return (
    <div className="stepper" aria-label={`Step ${active} of 3`}>
      {[1, 2, 3].map((step) => <span key={step} className={step <= active ? "active" : ""} />)}
    </div>
  );
}

export function ContinueLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link className="button" href={href}>{children}</Link>;
}

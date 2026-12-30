"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, CircleHelp, FileCheck2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fieldKeys, fieldLabels, type FieldKey } from "@/lib/contracts";
import { useAppState } from "@/lib/session";
import { PageHeading, Stepper } from "@/components/ui";

export default function ReviewPage() {
  const router = useRouter();
  const { language, contract, setContract, source, fileName } = useAppState();
  const bn = language === "bn";
  const [confirmed, setConfirmed] = useState<Record<string, boolean>>({});
  const [error, setError] = useState("");
  const needsConfirmation = fieldKeys.filter((key) => contract[key].value && contract[key].confidence === "low");

  function updateValue(key: FieldKey, value: string) {
    setContract({
      ...contract,
      [key]: {
        ...contract[key],
        value: value.trim() ? value : null,
        confidence: value.trim() ? (source === "manual" ? "medium" : contract[key].confidence) : "low",
      },
    });
  }

  const identified = fieldKeys.filter((key) => contract[key].value).length;
  return (
    <main className="page-main">
      <div className="container">
        <PageHeading
          eyebrow={bn ? "ধাপ ২ · তথ্য যাচাই" : "Step 2 · Review details"}
          title={bn ? "চুক্তির তথ্য মিলিয়ে নিন" : "Review the contract details"}
          description={bn
            ? "তথ্যগুলো আসল চুক্তির সঙ্গে মিলিয়ে দেখুন। কিছু না লেখা থাকলে ফাঁকা রাখুন—অনুমান করে পূরণ করবেন না।"
            : "Check each value against the source contract. Leave absent information blank—do not guess."}
        />
        <Stepper active={1} />
        <div className="page-grid">
          <section className="panel">
            <div className="panel-heading">
              <div><h2>{bn ? "চুক্তির শর্ত" : "Employment terms"}</h2><p>{fileName ?? (bn ? "ম্যানুয়ালি দেওয়া তথ্য" : "Manually entered details")} · {identified}/{fieldKeys.length} {bn ? "টি তথ্য আছে" : "fields found"}</p></div>
              <FileCheck2 color="var(--teal)" />
            </div>
            <div className="field-review">
              {fieldKeys.map((key) => {
                const item = contract[key];
                const label = fieldLabels[key][language];
                return (
                  <div className="review-row" key={key}>
                    <label className="review-label" htmlFor={`field-${key}`}>{label}</label>
                    <div>
                      <input
                        className="input"
                        id={`field-${key}`}
                        value={item.value ?? ""}
                        placeholder={bn ? "উল্লেখ নেই" : "Not mentioned"}
                        onChange={(event) => updateValue(key, event.target.value)}
                      />
                      <small className="confidence">
                        {bn ? "যাচাই:" : "Confidence:"} {item.confidence === "high" ? (bn ? "উচ্চ" : "high") : item.confidence === "medium" ? (bn ? "মাঝারি" : "medium") : (bn ? "নিশ্চিত নয়" : "unverified")}
                      </small>
                      {item.evidence && <details className="evidence">
                        <summary>{bn ? "চুক্তির মূল উদ্ধৃতি" : "View source evidence"}{item.page ? ` · ${bn ? "পৃষ্ঠা" : "page"} ${item.page}` : ""}</summary>
                        <blockquote style={{ margin: "8px 0", paddingInlineStart: 12, borderInlineStart: "3px solid var(--line)" }}>{item.evidence}</blockquote>
                        {item.explanation && <p style={{ margin: "5px 0" }}>{item.explanation}</p>}
                      </details>}
                      {item.value && item.confidence === "low" && <label className="confidence-confirm">
                        <input
                          type="checkbox"
                          checked={!!confirmed[key]}
                          onChange={(event) => setConfirmed((current) => ({ ...current, [key]: event.currentTarget.checked }))}
                        />
                        {bn ? "আমি মূল চুক্তি দেখে এই তথ্য যাচাই করেছি" : "I checked this value against the source contract"}
                      </label>}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="inline-actions">
              <button className="button" onClick={() => {
                const unconfirmed = needsConfirmation.find((key) => !confirmed[key]);
                if (unconfirmed) {
                  setError(bn ? "নিশ্চিত নয় চিহ্নিত তথ্য মূল চুক্তির সঙ্গে মিলিয়ে নিশ্চিত করুন।" : "Confirm each low-confidence value against the source contract before continuing.");
                  document.getElementById(`field-${unconfirmed}`)?.focus();
                  return;
                }
                setError("");
                router.push("/analyze/promises");
              }}>{bn ? "প্রতিশ্রুতি যোগ করুন" : "Add recruitment promises"} <ArrowRight size={17} /></button>
              <Link className="button button-quiet" href="/analyze">{bn ? "পেছনে যান" : "Back"}</Link>
            </div>
            {error && <p role="alert" style={{ color: "var(--amber)", marginTop: 12 }}>{error}</p>}
          </section>
          <aside className="stack">
            <div className="helper-banner"><CheckCircle2 size={19} /><span>{source === "ai"
              ? (bn ? "এআই থেকে পাওয়া তথ্য—চুক্তির সঙ্গে প্রতিটি তথ্য যাচাই করে নিন।" : "AI-extracted details—please verify each item against the source.")
              : source === "sample"
                ? (bn ? "ডেমো মোড: কাল্পনিক নমুনার তথ্য, এটি বাস্তব বিশ্লেষণ নয়।" : "Sample mode: synthetic example data, not a real document analysis.")
                : (bn ? "ম্যানুয়াল মোড: আপনার জানা তথ্য লিখুন, না জানা থাকলে ফাঁকা রাখুন।" : "Manual mode: enter what you know, and leave unknown terms blank.")}</span></div>
            <div className="panel">
              <h3>{bn ? "মনে রাখবেন" : "Keep in mind"}</h3>
              <p className="muted">{bn ? "এআই ভুল পড়তে পারে। “নিশ্চিত নয়” লেখা তথ্য বা অস্পষ্ট উদ্ধৃতি চুক্তির মূল কপি দেখে যাচাই করুন।" : "AI may misread a document. Verify uncertain values and quotations against the original contract."}</p>
              <p className="muted">{bn ? "কোনো শর্ত না থাকলে “উল্লেখ নেই”—এটি নিজে থেকে অমিল বা বেআইনি হওয়ার প্রমাণ নয়।" : "A missing clause is marked as missing, not as proof of a mismatch or illegality."}</p>
              <Link className="text-link" href="/help">{bn ? "কীভাবে যাচাই করবেন" : "How to verify"} <CircleHelp size={15} /></Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

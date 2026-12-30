"use client";

import Link from "next/link";
import { ArrowRight, CircleAlert, FileText, HandCoins, ShieldCheck } from "lucide-react";
import { comparePromises, salaryImpact } from "@/lib/comparison";
import { calculateFinance, currencyRatesWithOverride, formatBdt } from "@/lib/finance";
import { assessRisks } from "@/lib/risks";
import { useAppState } from "@/lib/session";
import { PageHeading, StatusBadge } from "@/components/ui";

export default function ResultsPage() {
  const { language, contract, promises, finance, source, sampleId } = useAppState();
  const bn = language === "bn";
  const exchangeRates = currencyRatesWithOverride(finance.salaryCurrency, finance.exchangeRate);
  const items = comparePromises(contract, promises, exchangeRates);
  const months = Number(contract.contract_duration.value?.match(/\d+(?:\.\d+)?/)?.[0]) || finance.contractMonths;
  const impact = salaryImpact(items, months);
  const financeResults = calculateFinance(finance);
  const risks = assessRisks(contract, promises, financeResults, language, exchangeRates);
  const differenceHours = Number(contract.working_hours.value?.match(/\d+(?:\.\d+)?/)?.[0]) - promises.hours;
  const locale = language;
  const money = (amount: number) => formatBdt(amount, locale);
  const statusCount = {
    mismatch: items.filter((item) => item.status === "mismatch").length,
    missing: items.filter((item) => item.status === "missing").length,
    matched: items.filter((item) => item.status === "matched").length,
  };
  const priorityLabel = (priority: "high" | "clarify" | "info") => ({
    high: bn ? "গুরুত্বপূর্ণ" : "High priority",
    clarify: bn ? "ব্যাখ্যা নিন" : "Needs clarification",
    info: bn ? "তথ্য" : "Informational",
  })[priority];

  return (
    <main className="page-main">
      <div className="container">
        <PageHeading
          eyebrow={bn ? "তুলনার ফলাফল" : "Comparison results"}
          title={bn ? "প্রতিশ্রুতি ও চুক্তি মিলিয়ে দেখুন" : "Promises compared with written terms"}
          description={bn
            ? "এগুলো আপনার দেওয়া তথ্যের ভিত্তিতে চিহ্নিত পার্থক্য—প্রতারণা বা আইনভঙ্গের সিদ্ধান্ত নয়।"
            : "These are differences based on the information you provided—not a finding of fraud or illegality."}
        />
        {source === "sample" && <div className="helper-banner warning-banner" style={{ marginBottom: 20 }}><ShieldCheck size={19} /><span>{bn ? `নমুনা মোড${sampleId ? ` · ${sampleId}` : ""}: ফলাফলগুলো কাল্পনিক ডেটা থেকে তৈরি হয়েছে।` : `Sample mode${sampleId ? ` · ${sampleId}` : ""}: these results use synthetic data.`}</span></div>}
        <div className="page-grid">
          <div className="stack">
            <section className="panel">
              <div className="panel-heading"><div><h2>{bn ? "শর্তের তুলনা" : "Terms side by side"}</h2><p>{bn ? "উদ্ধৃতি দেখতে প্রতিটি তথ্যের নিচে খুলুন।" : "Expand a source note to inspect the supporting text."}</p></div></div>
              <div className="table-overflow table-desktop">
                <table className="comparison-table">
                  <thead><tr><th>{bn ? "শর্ত" : "Term"}</th><th>{bn ? "প্রতিশ্রুত" : "Promised"}</th><th>{bn ? "চুক্তিতে" : "In contract"}</th><th>{bn ? "ফলাফল" : "Status"}</th></tr></thead>
                  <tbody>{items.map((item) => (
                    <tr key={item.key}>
                      <td>{({
                        salary: bn ? "মাসিক বেতন" : "Monthly salary",
                        hours: bn ? "কর্মঘণ্টা" : "Working hours",
                        job: bn ? "পদের নাম" : "Job title",
                        accommodation: bn ? "থাকার ব্যবস্থা" : "Accommodation",
                        food: bn ? "খাবার" : "Food",
                      } as Record<string, string>)[item.key]}</td>
                      <td>{item.promised}</td><td>{item.contract}{item.evidence && <details className="evidence"><summary>{bn ? "প্রমাণ দেখুন" : "View evidence"}</summary><blockquote style={{ margin: "6px 0", paddingInlineStart: 10, borderInlineStart: "3px solid var(--line)" }}>{item.evidence}</blockquote></details>}</td>
                      <td><StatusBadge status={item.status} /></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
              <div className="comparison-mobile">
                {items.map((item) => <article className="comparison-card" key={item.key}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <h3>{({
                      salary: bn ? "মাসিক বেতন" : "Monthly salary",
                      hours: bn ? "কর্মঘণ্টা" : "Working hours",
                      job: bn ? "পদের নাম" : "Job title",
                      accommodation: bn ? "থাকার ব্যবস্থা" : "Accommodation",
                      food: bn ? "খাবার" : "Food",
                    } as Record<string, string>)[item.key]}</h3>
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="comparison-values">
                    <div><small>{bn ? "প্রতিশ্রুত" : "Promised"}</small><strong>{item.promised}</strong></div>
                    <div><small>{bn ? "চুক্তিতে" : "In contract"}</small><strong>{item.contract}</strong></div>
                  </div>
                  {item.evidence && <details className="evidence"><summary>{bn ? "প্রমাণ দেখুন" : "View evidence"}</summary><blockquote style={{ margin: "6px 0", paddingInlineStart: 10, borderInlineStart: "3px solid var(--line)" }}>{item.evidence}</blockquote></details>}
                </article>)}
              </div>
            </section>
            <section className="panel">
              <div className="panel-heading"><div><h2>{bn ? "সম্ভাব্য আর্থিক প্রভাব" : "Potential financial impact"}</h2><p>{bn ? "চুক্তির সময়কাল এবং নির্বাচিত বিনিময় হারের ভিত্তিতে।" : "Based on the contract duration and estimated currency conversion."}</p></div><HandCoins color="var(--teal)" /></div>
              <div className="metrics-grid">
                <div className="metric"><small>{bn ? "মাসিক বেতন পার্থক্য" : "Monthly salary difference"}</small><strong className="money">{money(impact.monthly)}</strong></div>
                <div className="metric"><small>{bn ? "বার্ষিক পার্থক্য" : "Annual difference"}</small><strong className="money">{money(impact.annual)}</strong></div>
                <div className="metric highlight"><small>{bn ? `${months} মাসে বেতন পার্থক্য` : `Difference over ${months} months`}</small><strong className="money">{money(impact.contractTotal)}</strong></div>
              </div>
              <div className="impact-card" style={{ marginTop: 14 }}>
                <small>{bn ? "প্রতিশ্রুত বেতনের তুলনায়" : "Compared with promised salary"}</small>
                <strong>{impact.percentage.toFixed(1)}%</strong>
                <p>{bn ? "এটি বেতনের পার্থক্যের আনুমানিক হার। বিনিময় হার পরিবর্তিত হলে টাকার অঙ্কও বদলাবে।" : "Estimated percentage difference in salary. BDT amounts change when exchange rates change."}</p>
              </div>
              {Number.isFinite(differenceHours) && differenceHours > 0 && <div className="helper-banner warning-banner" style={{ marginTop: 14 }}><CircleAlert size={18} /><span>{bn
                ? `প্রতিদিন ${differenceHours} ঘণ্টা বেশি কাজের কথা চুক্তিতে আছে—সপ্তাহে ৬ কর্মদিবস ধরলে প্রায় ${differenceHours * 6} ঘণ্টা অতিরিক্ত।`
                : `${differenceHours} additional hours per day are stated—about ${differenceHours * 6} extra hours in a six-day work week.`}</span></div>}
              <p className="notice" style={{ marginTop: 14 }}>{bn
                ? "বেতনের হিসাব মাসিক ধরে করা হয়েছে; চুক্তির বেতন প্রদানের সময় অন্যরকম হলে আগে তথ্য সংশোধন করুন। খাবার বা বাসস্থানের সুবিধার অঙ্ক দেওয়া হয়নি, তাই তুলনায় অর্থমূল্য যোগ করা হয়নি।"
                : "Salary is normalized to a monthly amount. Confirm its frequency in the contract. No cash value is assigned to food or accommodation because you did not provide a benefit amount."}</p>
            </section>
            <section className="panel">
              <div className="panel-heading"><div><h2>{bn ? "ঝুঁকি ও প্রশ্ন" : "Points to clarify"}</h2><p>{bn ? "প্রতিটি বিষয়ের পাশে নিয়োগকর্তাকে করার মতো প্রশ্ন আছে।" : "Each finding includes a suggested question for your recruiter."}</p></div></div>
              {risks.length === 0 ? <div className="empty-state">{bn ? "এই তথ্যের ভিত্তিতে কোনো নিয়মভিত্তিক সতর্কতা পাওয়া যায়নি। তবুও মূল চুক্তি যাচাই করুন।" : "No rule-based concerns were identified from these details. Still verify the original contract."}</div> : <div className="risk-list">
                {risks.map((risk) => <article className="risk-card" key={risk.id}>
                  <div className="risk-head"><span className={`status-pill priority-${risk.priority}`}>{priorityLabel(risk.priority)}</span><h3>{risk.title}</h3></div>
                  <p>{risk.explanation}</p>
                  {risk.evidence && <details className="evidence"><summary>{bn ? "চুক্তির প্রমাণ" : "Contract evidence"}</summary><blockquote style={{ margin: "7px 0", paddingInlineStart: 10, borderInlineStart: "3px solid var(--line)" }}>{risk.evidence}</blockquote></details>}
                  <p><strong>{bn ? "সম্ভাব্য প্রভাব:" : "Potential impact:"}</strong> {risk.impact}</p>
                  <p className="risk-question"><strong>{bn ? "যে প্রশ্নটি করতে পারেন:" : "Ask the recruiter:"}</strong> {risk.question}</p>
                </article>)}
              </div>}
            </section>
          </div>
          <aside className="stack">
            <div className="panel">
              <h2 style={{ marginBottom: 9 }}>{bn ? "এক নজরে" : "At a glance"}</h2>
              <p className="muted">{bn ? `মিলেছে ${statusCount.matched}টি · অমিল ${statusCount.mismatch}টি · উল্লেখ নেই ${statusCount.missing}টি` : `${statusCount.matched} matched · ${statusCount.mismatch} mismatches · ${statusCount.missing} missing`}</p>
              <div className="notice">{bn ? "অনুপস্থিত তথ্যকে অমিল বলা হয়নি। ফলাফল সিদ্ধান্ত নেওয়ার আগে তথ্য যাচাই করতে সাহায্য করে।" : "Missing information is not counted as a mismatch. Use these findings to guide further checks."}</div>
            </div>
            <div className="panel">
              <h3>{bn ? "পরবর্তী পদক্ষেপ" : "Next steps"}</h3>
              <div className="stack">
                <Link className="button" href="/calculator">{bn ? "আর্থিক হিসাব দেখুন" : "Estimate your finances"} <ArrowRight size={17} /></Link>
                <Link className="button button-secondary" href="/report"><FileText size={17} /> {bn ? "প্রতিবেদন দেখুন" : "Preview report"}</Link>
                <Link className="button button-quiet" href="/analyze/review">{bn ? "তথ্য সম্পাদনা" : "Edit contract details"}</Link>
              </div>
            </div>
            <div className="notice">{bn ? "এটি তথ্যভিত্তিক সিদ্ধান্ত সহায়তা, আইনি পরামর্শ নয়। কোনো নিয়োগকর্তাকে প্রতারক বা চুক্তিকে বেআইনি ঘোষণা করা হয় না।" : "Decision support only, not legal advice. The app does not label an employer fraudulent or a contract illegal."}</div>
          </aside>
        </div>
      </div>
    </main>
  );
}

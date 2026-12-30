"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, Printer, Share2 } from "lucide-react";
import { comparePromises, salaryImpact } from "@/lib/comparison";
import { calculateFinance, currencyRatesWithOverride, formatBdt } from "@/lib/finance";
import { assessRisks } from "@/lib/risks";
import { fieldKeys, fieldLabels } from "@/lib/contracts";
import { useAppState } from "@/lib/session";
import { PageHeading, StatusBadge } from "@/components/ui";

export default function ReportPage() {
  const { language, contract, promises, finance, source, fileName } = useAppState();
  const bn = language === "bn";
  const [date, setDate] = useState("");
  const [shareError, setShareError] = useState("");
  const exchangeRates = currencyRatesWithOverride(finance.salaryCurrency, finance.exchangeRate);
  const comparisons = useMemo(() => comparePromises(contract, promises, exchangeRates), [contract, promises, exchangeRates]);
  const result = useMemo(() => calculateFinance(finance), [finance]);
  const risks = useMemo(() => assessRisks(contract, promises, result, language, exchangeRates), [contract, promises, result, language, exchangeRates]);
  const contractMonths = Number(contract.contract_duration.value?.match(/\d+(?:\.\d+)?/)?.[0]) || finance.contractMonths;
  const impact = salaryImpact(comparisons, contractMonths);
  const money = (amount: number) => formatBdt(amount, language);

  useEffect(() => {
    // The report date is browser-only so it does not make prerender output time-dependent.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDate(new Date().toISOString().slice(0, 10));
  }, []);

  async function shareSummary() {
    setShareError("");
    if (!navigator.share) {
      setShareError(bn ? "এই ব্রাউজারে শেয়ার সুবিধা নেই। প্রিন্ট বা PDF সেভ করতে ব্যবহার করুন।" : "Sharing is not supported here. Use print or save as PDF instead.");
      return;
    }
    try {
      await navigator.share({
        title: bn ? "প্রবাসবন্ধু চুক্তি প্রতিবেদন" : "ProbashBondhu contract report",
        text: bn
          ? `চুক্তি বিশ্লেষণ: মাসিক বেতন পার্থক্য ${money(impact.monthly)}। যাচাই করে দেখুন।`
          : `Contract review: estimated monthly salary difference ${money(impact.monthly)}. Verify the source details.`,
        url: window.location.href,
      });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setShareError(bn ? "শেয়ার করা যায়নি। আবার চেষ্টা করুন বা প্রিন্ট ব্যবহার করুন।" : "Could not share the report. Try again or use print.");
      }
    }
  }

  return (
    <main className="page-main">
      <div className="container">
        <div className="no-print">
          <PageHeading
            eyebrow={bn ? "আপনার প্রতিবেদন" : "Your report"}
            title={bn ? "চুক্তি বিশ্লেষণের প্রতিবেদন" : "Contract review report"}
            description={bn ? "প্রতিবেদনটি পর্যালোচনা করুন। প্রিন্ট ডায়ালগে “Save as PDF” বেছে নিলে PDF তৈরি হবে।" : "Review your report, then choose “Save as PDF” in the print dialog to create a PDF."}
          />
          <div className="inline-actions" style={{ marginBottom: 20 }}>
            <button className="button" onClick={() => window.print()}><Printer size={18} /> {bn ? "প্রিন্ট / PDF সেভ" : "Print / save as PDF"}</button>
            <button className="button button-secondary" onClick={shareSummary}><Share2 size={18} /> {bn ? "সারাংশ শেয়ার" : "Share summary"}</button>
            <Link className="button button-quiet" href="/analyze/results"><ArrowLeft size={17} /> {bn ? "ফলাফলে ফিরুন" : "Back to results"}</Link>
          </div>
          {shareError && <div className="helper-banner warning-banner" role="status" style={{ marginBottom: 15 }}>{shareError}</div>}
        </div>

        <article className="report-sheet" lang={language}>
          <header className="report-cover">
            <span className="eyebrow">ProbashBondhu · প্রবাসবন্ধু</span>
            <h1>{bn ? "চাকরির চুক্তি পর্যালোচনা" : "Employment contract review"}</h1>
            <p>{bn ? "বিদেশ যাওয়ার আগে, চুক্তি বুঝে নিন।" : "Know your contract before you go."}</p>
            <div className="field-grid" style={{ maxWidth: 700 }}>
              <div><strong>{bn ? "প্রতিবেদনের তারিখ" : "Report date"}:</strong> {date || "—"}</div>
              <div><strong>{bn ? "গন্তব্য দেশ" : "Destination country"}:</strong> {finance.destinationCountry}</div>
              <div><strong>{bn ? "তথ্যের উৎস" : "Analysis source"}:</strong> {source === "sample" ? (bn ? "কাল্পনিক নমুনা" : "Synthetic sample") : source === "ai" ? "Gemini AI extraction" : (bn ? "ম্যানুয়ালি দেওয়া তথ্য" : "Manual entry")}</div>
              {fileName && <div><strong>{bn ? "ফাইল" : "File"}:</strong> {fileName}</div>}
            </div>
          </header>

          <section>
            <h2>{bn ? "চুক্তির সারাংশ" : "Contract summary"}</h2>
            <div className="field-grid">
              {fieldKeys.map((key) => (
                <div key={key}><strong>{fieldLabels[key][language]}:</strong> {contract[key].value ?? (bn ? "উল্লেখ নেই" : "Not mentioned")}</div>
              ))}
            </div>
          </section>

          <section>
            <h2>{bn ? "প্রতিশ্রুতি বনাম চুক্তি" : "Promises vs contract"}</h2>
            <div className="table-overflow"><table className="comparison-table">
              <thead><tr><th>{bn ? "শর্ত" : "Term"}</th><th>{bn ? "প্রতিশ্রুত" : "Promised"}</th><th>{bn ? "চুক্তিতে" : "Contract"}</th><th>{bn ? "অবস্থা" : "Status"}</th></tr></thead>
              <tbody>{comparisons.map((item) => <tr key={item.key}>
                <td>{item.label}</td><td>{item.promised}</td><td>{item.contract}</td><td><StatusBadge status={item.status} /></td>
              </tr>)}</tbody>
            </table></div>
            {comparisons.some((item) => item.evidence) && <div>
              <h3>{bn ? "চুক্তির উদ্ধৃতি" : "Supporting contract text"}</h3>
              {comparisons.filter((item) => item.evidence).map((item) => <p key={item.key}><strong>{item.label}:</strong> “{item.evidence}”</p>)}
            </div>}
          </section>

          <section>
            <h2>{bn ? "আর্থিক হিসাব" : "Financial estimate"}</h2>
            <div className="field-grid">
              <div><strong>{bn ? "মোট প্রাথমিক খরচ" : "Initial migration expenses"}:</strong> {money(result.totalInvestment)}</div>
              <div><strong>{bn ? "মাসিক মোট বেতন" : "Monthly gross salary"}:</strong> {money(result.monthlyGrossBdt)}</div>
              <div><strong>{bn ? "মাসিক হাতে থাকা আয়" : "Monthly disposable income"}:</strong> {money(result.monthlyDisposableIncome)}</div>
              <div><strong>{bn ? "মাসিক ঋণের কিস্তি" : "Monthly loan installment"}:</strong> {money(result.monthlyLoanPayment)}</div>
              <div><strong>{bn ? "ঋণের মোট সুদ" : "Total loan interest"}:</strong> {money(result.totalLoanInterest)}</div>
              <div><strong>{bn ? "সম্ভাব্য সঞ্চয়" : "Projected savings"}:</strong> {money(result.projectedSavings)}</div>
              <div><strong>{bn ? "চুক্তিতে বেতন পার্থক্য" : "Salary difference over contract"}:</strong> {money(impact.contractTotal)}</div>
              <div><strong>{bn ? "খরচ ওঠার সময়" : "Estimated break-even"}:</strong> {result.recoveryMonths === null ? (bn ? "চুক্তির মধ্যে সম্ভব নয়" : "Not reached within contract") : `${result.recoveryMonths} ${bn ? "মাস" : "months"}`}</div>
            </div>
            <p className="notice" style={{ marginTop: 14 }}>{bn
              ? `হিসাবের অনুমান: ১ ${finance.salaryCurrency} = ৳${finance.exchangeRate}। প্রাথমিক খরচ ও ঋণকে আলাদা রাখা হয়েছে; ঋণ দিয়ে পরিশোধ করা খরচ দ্বিতীয়বার গণনা করা হয়নি।`
              : `Assumptions: 1 ${finance.salaryCurrency} = BDT ${finance.exchangeRate}. Loan financing is kept separate from migration expenses to avoid double-counting principal.`}</p>
          </section>

          <section>
            <h2>{bn ? "যে বিষয়গুলো যাচাই করা দরকার" : "Points to clarify"}</h2>
            {risks.length ? risks.map((risk) => <div key={risk.id} className="risk-card">
              <h3>{risk.title}</h3><p>{risk.explanation}</p>
              {risk.evidence && <p><strong>{bn ? "প্রমাণ:" : "Evidence:"}</strong> “{risk.evidence}”</p>}
              <p><strong>{bn ? "প্রস্তাবিত প্রশ্ন:" : "Suggested question:"}</strong> {risk.question}</p>
            </div>) : <p>{bn ? "প্রদত্ত তথ্য থেকে কোনো নিয়মভিত্তিক সতর্কতা পাওয়া যায়নি।" : "No rule-based findings were identified from the entered details."}</p>}
          </section>

          <section>
            <h2>{bn ? "পরবর্তী পদক্ষেপ" : "Suggested next steps"}</h2>
            <ol>
              <li>{bn ? "প্রতিটি বেতন ও সুবিধার শর্ত চুক্তির মূল কপির সঙ্গে মিলিয়ে নিন।" : "Verify salary and benefits against the original written contract."}</li>
              <li>{bn ? "অস্পষ্ট বা অনুপস্থিত শর্ত লিখিতভাবে পরিষ্কার করতে নিয়োগকর্তাকে প্রশ্ন করুন।" : "Ask the recruiter to clarify unclear or missing terms in writing."}</li>
              <li>{bn ? "গুরুত্বপূর্ণ সিদ্ধান্তের আগে সরকারি বা যোগ্য পেশাদার সহায়তা নিন।" : "Consult official or qualified support before making a significant commitment."}</li>
            </ol>
          </section>
          <footer className="notice" style={{ marginTop: 26 }}>
            <strong>{bn ? "দায়সীমা:" : "Disclaimer:"}</strong> {bn
              ? "ProbashBondhu তথ্যভিত্তিক সিদ্ধান্ত সহায়তা; এটি আইনি, আর্থিক বা নিয়োগ পরামর্শ নয়। এআই আউটপুট ভুল বা অসম্পূর্ণ হতে পারে। চুক্তির মূল কপি ও সরকারি/পেশাদার সূত্রে সব তথ্য যাচাই করুন। কোনো ব্যক্তিগত পরিচয়পত্র নম্বর এই প্রতিবেদনে রাখা হয়নি।"
              : "ProbashBondhu provides decision support, not legal, financial, or recruitment advice. AI extraction may be incomplete or incorrect. Verify facts against the original contract and official or qualified sources. This report intentionally excludes personal identity numbers."}
          </footer>
        </article>
        <span className="sr-only"><Check aria-hidden="true" /></span>
      </div>
    </main>
  );
}

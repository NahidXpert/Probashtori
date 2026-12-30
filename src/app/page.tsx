"use client";

import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, BookOpenCheck, Calculator, Check,
  ChevronRight, FileCheck2, HandCoins, ShieldCheck, UserRound,
} from "lucide-react";
import { useAppState } from "@/lib/session";

export default function Home() {
  const { language, t } = useAppState();
  const bn = language === "bn";
  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow"><ShieldCheck size={15} /> {bn ? "বিদেশে কাজের আগে আপনার পাশে" : "A clearer start to working abroad"}</span>
            <h1>{bn ? <>বিদেশ যাওয়ার আগে,<br /><span>চুক্তি বুঝে নিন।</span></> : <>Know your contract<br /><span>before you go.</span></>}</h1>
            <p className="hero-copy">{bn
              ? "চাকরির চুক্তি বুঝুন, এজেন্টের প্রতিশ্রুতির সঙ্গে মিলিয়ে দেখুন এবং বিদেশ যাওয়ার আগে সম্ভাব্য আয়-ব্যয়ের হিসাব করুন।"
              : "Understand your employment contract, compare recruitment promises, and estimate your real finances before you migrate."}</p>
            <div className="hero-actions">
              <Link className="button" href="/analyze">{t("analyze")} <ArrowRight size={18} /></Link>
              <Link className="button button-secondary" href="/analyze#samples"><BookOpenCheck size={18} /> {t("sample")}</Link>
            </div>
            <div className="hero-trust"><Check size={17} /> {bn ? "অ্যাকাউন্ট লাগবে না · চুক্তি স্থায়ীভাবে রাখা হয় না" : "No account needed · contracts are not stored permanently"}</div>
          </div>
          <div className="hero-art" aria-label="Illustration of a worker reviewing an employment document" role="img">
            <div className="float-note note-top"><BadgeCheck size={18} /> {bn ? "চুক্তির শর্ত যাচাই" : "Check your written terms"}</div>
            <div className="worker-card">
              <div className="worker-top"><strong>{bn ? "চাকরির চুক্তি" : "Employment contract"}</strong><span>OFFER · 01</span></div>
              <div className="contract-line mid" /><div className="contract-line" /><div className="contract-line short" />
              <div className="contract-highlight"><span>{bn ? "প্রতিশ্রুত বেতন" : "Promised salary"}</span><strong>SAR 2,000</strong></div>
              <div className="contract-highlight" style={{ borderColor: "#f0c8c1", color: "var(--red)", background: "#fff5f3" }}>
                <span>{bn ? "চুক্তির বেতন" : "Contract salary"}</span><strong>SAR 1,200</strong>
              </div>
              <div className="worker-figure">
                <span className="worker-avatar"><UserRound size={34} /></span>
                <span><b>{bn ? "সিদ্ধান্ত আপনার" : "A clearer choice is yours"}</b><small>{bn ? "জেনে বুঝে পরবর্তী পদক্ষেপ নিন" : "Understand the details before you decide"}</small></span>
              </div>
            </div>
            <div className="float-note note-bottom"><FileCheck2 size={18} /> {bn ? "প্রমাণসহ ব্যাখ্যা" : "Evidence, not guesswork"}</div>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">{bn ? "সহজ ও কার্যকর" : "Practical support"}</span>
            <h2>{bn ? "বিদেশ যাওয়ার সিদ্ধান্তে পরিষ্কার ধারণা" : "Clarity for a life-changing decision"}</h2>
            <p>{bn ? "আপনার চুক্তি, প্রতিশ্রুতি ও খরচ—সবকিছু বুঝতে এক জায়গায় প্রয়োজনীয় সহায়তা।" : "Make sense of the terms, promises, and costs that shape your decision."}</p>
          </div>
          <div className="service-grid">
            <article className="card service-card"><span className="service-icon"><FileCheck2 size={23} /></span><h3>{bn ? "চুক্তি বিশ্লেষণ" : "Understand your contract"}</h3><p>{bn ? "সহজ ভাষায় শর্ত পড়ুন এবং কোন তথ্য অনুপস্থিত তা চিহ্নিত করুন।" : "Review key employment terms and see what the document does not mention."}</p><Link className="text-link" href="/analyze">{bn ? "চুক্তি যাচাই করুন" : "Review a contract"} <ArrowUpRight size={16} /></Link></article>
            <article className="card service-card"><span className="service-icon"><BadgeCheck size={23} /></span><h3>{bn ? "প্রতিশ্রুতি মিলিয়ে দেখুন" : "Compare the promises"}</h3><p>{bn ? "কথায় বলা শর্ত এবং লিখিত চুক্তির পার্থক্য প্রমাণসহ দেখুন।" : "Spot differences between what you were told and what is written."}</p><Link className="text-link" href="/analyze/promises">{bn ? "তুলনা শুরু করুন" : "Start comparing"} <ArrowUpRight size={16} /></Link></article>
            <article className="card service-card"><span className="service-icon"><Calculator size={23} /></span><h3>{bn ? "আয়ের হিসাব করুন" : "Plan your finances"}</h3><p>{bn ? "খরচ, ঋণ ও বেতনের ভিত্তিতে সম্ভাব্য সঞ্চয় এবং খরচ ওঠার সময় দেখুন।" : "Estimate take-home income, loan repayments, savings, and break-even time."}</p><Link className="text-link" href="/calculator">{bn ? "হিসাব করুন" : "Open calculator"} <ArrowUpRight size={16} /></Link></article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="split-copy">
            <span className="eyebrow">{bn ? "প্রতিশ্রুতি বনাম বাস্তবতা" : "Promises, checked against paper"}</span>
            <h2>{bn ? "মুখের কথার সঙ্গে চুক্তির শর্ত মিলছে তো?" : "Does the written offer match what you were promised?"}</h2>
            <p>{bn ? "বেতনের অমিল বছরে কত পার্থক্য তৈরি করতে পারে তা বুঝুন। তথ্য না থাকলে সেটিকে অমিল নয়, “উল্লেখ নেই” হিসেবে দেখানো হয়।" : "See the difference clearly, with cited contract evidence. Missing terms are marked as missing—not treated as proof of a mismatch."}</p>
            <Link className="button" href="/analyze">{bn ? "আমার চুক্তি যাচাই করি" : "Check my contract"} <ArrowRight size={18} /></Link>
          </div>
          <div className="card comparison-preview">
            <h3>{bn ? "নমুনা তুলনা" : "A sample comparison"}</h3>
            <div className="preview-row"><span>{bn ? "মাসিক বেতন" : "Monthly salary"}</span><strong>SAR 2,000</strong><strong>SAR 1,200</strong></div>
            <div className="preview-row"><span>{bn ? "কর্মঘণ্টা" : "Working hours"}</span><strong>8h/day</strong><strong>12h/day</strong></div>
            <div className="preview-row"><span>{bn ? "থাকার ব্যবস্থা" : "Accommodation"}</span><strong>{bn ? "বিনামূল্যে" : "Free"}</strong><strong>{bn ? "বিনামূল্যে" : "Free"}</strong></div>
            <div className="preview-row"><span>{bn ? "খাবার" : "Food"}</span><strong>{bn ? "বিনামূল্যে" : "Free"}</strong><strong>{bn ? "উল্লেখ নেই" : "Not mentioned"}</strong></div>
            <div className="helper-banner" style={{ marginTop: 14 }}><ShieldCheck size={18} /><span>{bn ? "নমুনার সব নাম ও তথ্য কাল্পনিক।" : "All names and details in this example are fictional."}</span></div>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-heading"><span className="eyebrow">{bn ? "মাত্র তিনটি ধাপ" : "Three simple steps"}</span><h2>{bn ? "চুক্তি থেকে সিদ্ধান্ত—সহজ প্রক্রিয়া" : "From contract to a more informed decision"}</h2></div>
          <div className="steps-grid">
            <article className="card step-card"><span className="step-number">1</span><h3>{bn ? "চুক্তি দিন" : "Add your contract"}</h3><p>{bn ? "নমুনা দিয়ে শুরু করুন, অথবা চুক্তি আপলোড করে এআই বিশ্লেষণ বা ম্যানুয়াল এন্ট্রি বেছে নিন।" : "Try a synthetic sample, upload a document for AI extraction, or enter the terms manually."}</p></article>
            <article className="card step-card"><span className="step-number">2</span><h3>{bn ? "তথ্য যাচাই করুন" : "Review and compare"}</h3><p>{bn ? "চুক্তির তথ্য ও এজেন্টের প্রতিশ্রুতি মিলিয়ে প্রমাণসহ পার্থক্য দেখুন।" : "Check extracted terms and compare them with the promises you recorded."}</p></article>
            <article className="card step-card"><span className="step-number">3</span><h3>{bn ? "হিসাব ও প্রতিবেদন" : "Plan and take action"}</h3><p>{bn ? "নিজের খরচ ও ঋণ যোগ করে আর্থিক হিসাব দেখুন এবং প্রতিবেদন প্রিন্ট করুন।" : "Estimate the financial impact, prepare questions, and print a report to PDF."}</p></article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container calculator-preview">
          <div>
            <span className="eyebrow"><HandCoins size={15} /> {bn ? "বিদেশযাত্রার খরচ বুঝুন" : "Know your numbers"}</span>
            <h2>{bn ? "আপনার উপার্জন থেকে হাতে থাকবে কত?" : "How much might you actually keep?"}</h2>
            <p>{bn ? "বেতন, বিনিময় হার, মাসিক খরচ ও ঋণের কিস্তি যোগ করে আপনার সম্ভাব্য আয়-ব্যয়ের হিসাব করুন।" : "Estimate take-home income after living expenses and loan payments using editable assumptions."}</p>
            <Link className="button button-secondary" href="/calculator">{bn ? "আর্থিক হিসাব খুলুন" : "Open financial calculator"} <ArrowRight size={17} /></Link>
          </div>
          <div className="preview-stat">
            <small>{bn ? "প্রতিমাসের হিসাব" : "Monthly estimate"}</small>
            <strong>SAR 1,200</strong>
            <div className="bar-row"><span>{bn ? "মোট বেতন" : "Gross salary"}</span><span className="bar-track"><span className="bar-fill" style={{ width: "100%" }} /></span><b>৳39k</b></div>
            <div className="bar-row"><span>{bn ? "খরচ ও ঋণ" : "Costs & loan"}</span><span className="bar-track"><span className="bar-fill" style={{ width: "58%", background: "#e2a638" }} /></span><b>৳23k</b></div>
            <div className="bar-row"><span>{bn ? "হাতে থাকবে" : "Disposable"}</span><span className="bar-track"><span className="bar-fill" style={{ width: "42%" }} /></span><b>৳16k</b></div>
            <p style={{ marginBottom: 0, fontSize: 12 }}>{bn ? "শুধু নমুনা হিসাব—আপনার তথ্য দিয়ে পরিবর্তন করুন।" : "Illustrative figures only. Enter your own assumptions."}</p>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-heading"><span className="eyebrow">{bn ? "প্রায়শই জিজ্ঞাসা" : "Common questions"}</span><h2>{bn ? "জেনে শুরু করুন" : "Good to know"}</h2></div>
          <div className="faq-grid">
            <article className="card faq-item"><h3>{bn ? "আমার চুক্তি কি সংরক্ষণ করা হয়?" : "Is my contract saved?"}</h3><p>{bn ? "না। এই ডেমো আপনার ব্রাউজার ট্যাবে বিশ্লেষণের তথ্য সাময়িকভাবে রাখে; ট্যাব বন্ধ করলে তা মুছে যায়। আপলোড করা ফাইল সার্ভারে রাখা হয় না।" : "No permanent storage. Analysis data stays in your current browser tab session; uploaded files are not stored on the server."}</p></article>
            <article className="card faq-item"><h3>{bn ? "এটি কি আইনি পরামর্শ?" : "Is this legal advice?"}</h3><p>{bn ? "না। এটি চুক্তি বুঝতে সহায়ক একটি তথ্যভিত্তিক টুল। গুরুত্বপূর্ণ সিদ্ধান্তের আগে সরকারি বা পেশাদার সহায়তা নিন।" : "No. This is a decision-support tool, not legal advice. Consult an official or qualified support service for important decisions."}</p></article>
            <article className="card faq-item"><h3>{bn ? "এআই ছাড়া ব্যবহার করা যাবে?" : "Can I use it without AI?"}</h3><p>{bn ? "হ্যাঁ। নমুনা চুক্তি বেছে নিন অথবা চুক্তির তথ্য নিজে লিখুন। এআই কনফিগার না থাকলে এটি মিথ্যা বিশ্লেষণ দেখায় না।" : "Yes. Use a synthetic sample or manually enter contract details. The app never pretends an AI analysis ran when it did not."}</p></article>
            <article className="card faq-item"><h3>{bn ? "ফলাফল কি নিশ্চিত?" : "Are the results definitive?"}</h3><p>{bn ? "না। তথ্য, বিনিময় হার ও হিসাব অনুমানভিত্তিক হতে পারে। চুক্তির মূল কপি ও নিয়োগকর্তার সঙ্গে যাচাই করুন।" : "No. Results depend on the document and your assumptions. Verify the source contract and clarify terms with the employer."}</p></article>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container cta-band">
          <div><h2>{bn ? "পরবর্তী পদক্ষেপের আগে নিশ্চিত হন" : "Get clarity before you commit"}</h2><p>{bn ? "নমুনা দিয়ে শুরু করতে কোনো অ্যাকাউন্ট লাগবে না।" : "Start with a synthetic sample—no account required."}</p></div>
          <Link className="button" href="/analyze#samples">{t("sample")} <ChevronRight size={18} /></Link>
        </div>
      </section>
    </main>
  );
}

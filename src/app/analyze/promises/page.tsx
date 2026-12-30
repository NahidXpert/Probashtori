"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Mic2, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAppState } from "@/lib/session";
import { PageHeading, Stepper } from "@/components/ui";

export default function PromisesPage() {
  const router = useRouter();
  const { language, promises, setPromises, sampleId } = useAppState();
  const bn = language === "bn";
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const salary = Number(data.get("salary"));
    const hours = Number(data.get("hours"));
    const job = String(data.get("job") ?? "").trim();
    if (!Number.isFinite(salary) || salary <= 0 || !Number.isFinite(hours) || hours <= 0 || !job) {
      setError(bn ? "বেতন, কর্মঘণ্টা ও পদের নাম সঠিকভাবে পূরণ করুন।" : "Enter a valid salary, working hours, and job title.");
      return;
    }
    setError("");
    setPromises({
      salary,
      currency: String(data.get("currency")),
      hours,
      job,
      accommodation: data.get("accommodation") as typeof promises.accommodation,
      food: data.get("food") as typeof promises.food,
    });
    router.push("/analyze/results");
  }
  const fieldLabel = (en: string, bangla: string) => bn ? bangla : en;

  return (
    <main className="page-main">
      <div className="container">
        <PageHeading
          eyebrow={bn ? "ধাপ ৩ · প্রতিশ্রুতি লিখুন" : "Step 3 · Record promises"}
          title={bn ? "নিয়োগের সময় কী বলা হয়েছিল?" : "What did the recruiter promise?"}
          description={bn ? "যা বলা হয়েছিল তা লিখুন। না জানলে সুবিধার ক্ষেত্রে “জানি না” বেছে নিন।" : "Enter what you were told. Choose “not sure” when you do not know about a benefit."}
        />
        <Stepper active={2} />
        <div className="page-grid">
          <form className="panel" onSubmit={submit}>
            <div className="panel-heading"><div><h2>{bn ? "প্রতিশ্রুতির তথ্য" : "Promised terms"}</h2><p>{sampleId ? (bn ? "নমুনার তথ্য আগে থেকে দেওয়া হয়েছে—আপনি বদলাতে পারেন।" : "Sample values are prefilled and can be changed.") : (bn ? "কথায় বলা চাকরির শর্ত লিখুন।" : "Enter the employment terms you were told.")}</p></div></div>
            <div className="field-grid">
              <div className="form-field"><label htmlFor="promise-salary">{fieldLabel("Promised monthly salary", "প্রতিশ্রুত মাসিক বেতন")}</label><input className="input" id="promise-salary" name="salary" type="number" min="1" step="any" required defaultValue={promises.salary} /></div>
              <div className="form-field"><label htmlFor="promise-currency">{fieldLabel("Currency", "মুদ্রা")}</label><select className="select" id="promise-currency" name="currency" defaultValue={promises.currency}>{["SAR", "AED", "USD", "QAR", "KWD", "BDT"].map((currency) => <option key={currency}>{currency}</option>)}</select></div>
              <div className="form-field"><label htmlFor="promise-hours">{fieldLabel("Working hours per day", "প্রতিদিনের কর্মঘণ্টা")}</label><input className="input" id="promise-hours" name="hours" type="number" min="1" max="24" step="0.5" required defaultValue={promises.hours} /></div>
              <div className="form-field"><label htmlFor="promise-job">{fieldLabel("Promised job title", "প্রতিশ্রুত পদের নাম")}</label><input className="input" id="promise-job" name="job" required maxLength={120} defaultValue={promises.job} /></div>
              <div className="form-field"><label htmlFor="promise-accommodation">{fieldLabel("Accommodation", "থাকার ব্যবস্থা")}</label><select className="select" id="promise-accommodation" name="accommodation" defaultValue={promises.accommodation}><option value="free">{fieldLabel("Free", "বিনামূল্যে")}</option><option value="paid">{fieldLabel("Paid by worker", "নিজের খরচে")}</option><option value="unknown">{fieldLabel("Not sure", "জানি না")}</option></select></div>
              <div className="form-field"><label htmlFor="promise-food">{fieldLabel("Food", "খাবার")}</label><select className="select" id="promise-food" name="food" defaultValue={promises.food}><option value="free">{fieldLabel("Free food", "বিনামূল্যে খাবার")}</option><option value="allowance">{fieldLabel("Food allowance", "খাবার ভাতা")}</option><option value="paid">{fieldLabel("Paid by worker", "নিজের খরচে")}</option><option value="unknown">{fieldLabel("Not sure", "জানি না")}</option></select></div>
            </div>
            {error && <p role="alert" style={{ color: "var(--red)", marginTop: 15 }}>{error}</p>}
            <div className="inline-actions">
              <button className="button" type="submit">{bn ? "তুলনা দেখুন" : "Compare the terms"} <ArrowRight size={17} /></button>
              <Link className="button button-quiet" href="/analyze/review"><ArrowLeft size={17} /> {bn ? "চুক্তির তথ্য" : "Contract details"}</Link>
            </div>
          </form>
          <aside className="stack">
            <div className="helper-banner"><ShieldCheck size={19} /><span>{bn ? "যা মনে আছে তাই লিখুন। পরে এজেন্টের সঙ্গে কথা বলে তথ্য সংশোধন করতে পারবেন।" : "Record what you remember. You can change these details if you clarify them later."}</span></div>
            <div className="panel">
              <h3>{fieldLabel("Voice input", "কণ্ঠে বলুন")}</h3>
              <p className="muted">{fieldLabel("Bangla voice input is optional and not enabled in this demo. Use your keyboard to enter promises.", "এই ডেমোতে বাংলা কণ্ঠে লেখার সুবিধা চালু নেই। অনুগ্রহ করে কিবোর্ডে লিখুন।")}</p>
              <button className="button button-quiet" disabled aria-disabled="true"><Mic2 size={17} /> {fieldLabel("Voice input unavailable", "কণ্ঠে লেখার সুবিধা নেই")}</button>
            </div>
            <div className="notice">{bn ? "প্রতিশ্রুতির তথ্য আপনার বর্তমান ব্রাউজার ট্যাবে থাকে, সার্ভারে পাঠানো হয় না।" : "Promise details stay in this browser tab session and are not sent to a server."}</div>
          </aside>
        </div>
      </div>
    </main>
  );
}

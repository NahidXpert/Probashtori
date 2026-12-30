"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { ArrowRight, Info, RefreshCcw } from "lucide-react";
import { calculateFinance, currencyRatesWithOverride, defaultCurrencyRates, formatBdt, type FinanceInputs } from "@/lib/finance";
import { useAppState } from "@/lib/session";
import { PageHeading } from "@/components/ui";

type FinanceNumberKey = Exclude<keyof FinanceInputs, "salaryCurrency" | "destinationCountry">;
const initialFields: Array<{ key: FinanceNumberKey; label: string; bn: string }> = [
  { key: "recruitmentFees", label: "Recruitment fees", bn: "রিক্রুটমেন্ট ফি" },
  { key: "visaExpenses", label: "Visa and processing", bn: "ভিসা ও প্রসেসিং" },
  { key: "flightExpenses", label: "Flight", bn: "বিমানভাড়া" },
  { key: "medicalExpenses", label: "Medical", bn: "চিকিৎসা" },
  { key: "trainingExpenses", label: "Training", bn: "প্রশিক্ষণ" },
  { key: "otherInitialExpenses", label: "Other initial costs", bn: "অন্যান্য প্রাথমিক খরচ" },
];
const monthlyFields: Array<{ key: FinanceNumberKey; label: string; bn: string }> = [
  { key: "accommodationMonthly", label: "Accommodation", bn: "থাকার খরচ" },
  { key: "foodMonthly", label: "Food", bn: "খাবার খরচ" },
  { key: "transportMonthly", label: "Transport", bn: "যাতায়াত" },
  { key: "otherMonthlyExpenses", label: "Other monthly costs", bn: "অন্যান্য মাসিক খরচ" },
];

export default function CalculatorPage() {
  const { language, finance, setFinance, promises } = useAppState();
  const bn = language === "bn";
  const result = useMemo(() => calculateFinance(finance), [finance]);
  const money = (amount: number) => formatBdt(amount, language);
  const monthlyData = [
    { name: bn ? "মোট বেতন" : "Gross salary", amount: result.monthlyGrossBdt },
    { name: bn ? "মাসিক খরচ" : "Living costs", amount: result.monthlyLivingExpenses },
    { name: bn ? "ঋণের কিস্তি" : "Loan payment", amount: result.monthlyLoanPayment },
    { name: bn ? "হাতে থাকবে" : "Disposable", amount: result.monthlyDisposableIncome },
  ];
  const expenseData = [
    { name: bn ? "থাকা" : "Accommodation", value: finance.accommodationMonthly },
    { name: bn ? "খাবার" : "Food", value: finance.foodMonthly },
    { name: bn ? "যাতায়াত" : "Transport", value: finance.transportMonthly },
    { name: bn ? "অন্যান্য" : "Other costs", value: finance.otherMonthlyExpenses },
    { name: bn ? "ঋণের কিস্তি" : "Loan payment", value: result.monthlyLoanPayment },
  ].filter((item) => item.value > 0);
  const colors = ["#006d62", "#61a99d", "#9ccbc2", "#cce4dd", "#e2a638"];
  const rates = currencyRatesWithOverride(finance.salaryCurrency, finance.exchangeRate);
  const promisedBdt = promises.salary * (rates[promises.currency] ?? defaultCurrencyRates.SAR);
  const barData = [
    { name: bn ? "প্রতিশ্রুত বেতন" : "Promised", amount: promisedBdt },
    { name: bn ? "চুক্তির বেতন" : "Contract", amount: result.monthlyGrossBdt },
  ];

  function update<K extends keyof FinanceInputs>(key: K, value: FinanceInputs[K]) {
    setFinance({ ...finance, [key]: value });
  }

  function numberField(key: FinanceNumberKey, label: string, value: number, hint?: string) {
    return <div className="form-field" key={key}>
      <label htmlFor={`finance-${key}`}>{label}</label>
      <input
        id={`finance-${key}`}
        className="input"
        type="number"
        inputMode="decimal"
        min="0"
        step="any"
        value={value}
        max={key === "contractMonths" || key === "loanMonths" ? 600 : key === "annualInterestRate" ? 1_000_000 : 1_000_000_000_000}
        onChange={(event) => {
          const parsed = Number(event.currentTarget.value);
          update(key, Number.isFinite(parsed) ? Math.max(0, parsed) : 0);
        }}
      />
      {hint && <small>{hint}</small>}
    </div>;
  }

  return (
    <main className="page-main">
      <div className="container">
        <PageHeading
          eyebrow={bn ? "আর্থিক হিসাব" : "Migration finance"}
          title={bn ? "বিদেশযাত্রার খরচ ও সম্ভাব্য সঞ্চয়" : "Estimate costs, income, and savings"}
          description={bn ? "সব হিসাব আপনার দেওয়া তথ্য অনুযায়ী তাৎক্ষণিক বদলায়। মুদ্রা বিনিময় হার আপনি সম্পাদনা করতে পারেন।" : "Estimates update as you enter figures. Exchange rates are assumptions and can be changed."}
        />
        <div className="stack">
          <section className="panel">
            <div className="panel-heading"><div><h2>{bn ? "বেতন ও বিনিময় হার" : "Salary and exchange rate"}</h2><p>{bn ? "বিদেশি মুদ্রার বেতন বাংলাদেশি টাকায় রূপান্তর করুন।" : "Convert your foreign salary into Bangladeshi taka."}</p></div></div>
            <div className="field-grid">
              <div className="form-field"><label htmlFor="finance-country">{bn ? "গন্তব্য দেশ" : "Destination country"}</label><select className="select" id="finance-country" value={finance.destinationCountry} onChange={(event) => update("destinationCountry", event.currentTarget.value)}>{["Saudi Arabia", "United Arab Emirates", "Qatar", "Kuwait", "Oman", "Jordan", "Other"].map((country) => <option key={country}>{country}</option>)}</select></div>
              <div className="form-field"><label htmlFor="finance-currency">{bn ? "বেতনের মুদ্রা" : "Salary currency"}</label><select className="select" id="finance-currency" value={finance.salaryCurrency} onChange={(event) => setFinance({ ...finance, salaryCurrency: event.currentTarget.value, exchangeRate: defaultCurrencyRates[event.currentTarget.value] ?? 1 })}>{Object.keys(defaultCurrencyRates).map((currency) => <option key={currency}>{currency}</option>)}</select></div>
              {numberField("salary", bn ? "মাসিক বেতন" : "Monthly salary", finance.salary)}
              {numberField("exchangeRate", bn ? "১ একক = কত টাকা" : "Exchange rate · BDT per unit", finance.exchangeRate, bn ? "হালনাগাদ হার যাচাই করে লিখুন।" : "Check a current rate and enter it here.")}
              {numberField("contractMonths", bn ? "চুক্তির মেয়াদ (মাস)" : "Contract duration (months)", finance.contractMonths)}
            </div>
            <div className="inline-actions"><button className="button button-quiet" onClick={() => update("exchangeRate", rates[finance.salaryCurrency] ?? 32.5)}><RefreshCcw size={16} /> {bn ? "আনুমানিক হার ফিরিয়ে দিন" : "Use indicative rate"}</button><span className="muted" style={{ alignSelf: "center", fontSize: 13 }}>{bn ? "হারটি আনুমানিক এবং সম্পাদনাযোগ্য।" : "Indicative only; always verify before making decisions."}</span></div>
          </section>

          <section className="panel">
            <div className="panel-heading"><div><h2>{bn ? "বিদেশ যাওয়ার প্রাথমিক খরচ (টাকা)" : "Initial migration expenses (BDT)"}</h2><p>{bn ? "ঋণের মূল টাকা আলাদা; এখানে খরচ একবারই যোগ করুন।" : "Loan principal is financing, not another migration cost. Enter each cost once."}</p></div></div>
            <div className="field-grid">{initialFields.map((item) => numberField(item.key, bn ? item.bn : item.label, finance[item.key]))}</div>
          </section>

          <section className="panel">
            <div className="panel-heading"><div><h2>{bn ? "মাসিক খরচ ও ঋণ (টাকা)" : "Monthly expenses and loan (BDT)"}</h2><p>{bn ? "ঋণের কিস্তি ও সুদ হিসাব করতে ঋণের পরিমাণ এবং মেয়াদ দিন।" : "Enter loan terms for a monthly repayment estimate."}</p></div></div>
            {finance.loanAmount > 0 && finance.loanMonths === 0 && <div className="helper-banner warning-banner" role="alert" style={{ marginBottom: 16 }}><Info size={18} /><span>{bn ? "ঋণের পরিমাণ দিলে পরিশোধের মেয়াদ অন্তত ১ মাস হতে হবে। শূন্য মাসে ঋণকে নিজস্ব অর্থায়ন হিসেবে দেখানো হচ্ছে।" : "Enter a loan term of at least one month. With a zero-month term, the calculation treats the amount as self-funded."}</span></div>}
            <div className="field-grid">{monthlyFields.map((item) => numberField(item.key, bn ? item.bn : item.label, finance[item.key]))}
              {numberField("loanAmount", bn ? "ঋণের পরিমাণ" : "Loan amount", finance.loanAmount, bn ? "প্রাথমিক খরচের চেয়ে বেশি হলে হিসাব খরচের সমান ঋণ ধরে।" : "Financed amount is capped at the entered initial expenses.")}
              {numberField("annualInterestRate", bn ? "বার্ষিক সুদের হার (%)" : "Annual interest rate (%)", finance.annualInterestRate)}
              {numberField("loanMonths", bn ? "ঋণ পরিশোধের মেয়াদ (মাস)" : "Loan repayment term (months)", finance.loanMonths)}
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading"><div><h2>{bn ? "আপনার আনুমানিক হিসাব" : "Your estimated outcome"}</h2><p>{bn ? "এগুলো পূর্বাভাস—বাস্তব আয়, খরচ বা বিনিয়োগ ফেরতের নিশ্চয়তা নয়।" : "These are projections, not a guarantee of actual income or recovery."}</p></div></div>
            <div className="metrics-grid">
              <Metric label={bn ? "মোট প্রাথমিক খরচ" : "Total migration costs"} amount={result.totalInvestment} money={money} />
              <Metric label={bn ? "মাসিক মোট বেতন (টাকা)" : "Monthly gross salary (BDT)"} amount={result.monthlyGrossBdt} money={money} />
              <Metric label={bn ? "মাসিক জীবনযাত্রার খরচ" : "Monthly living expenses"} amount={result.monthlyLivingExpenses} money={money} />
              <Metric label={bn ? "মাসিক ঋণের কিস্তি" : "Monthly loan installment"} amount={result.monthlyLoanPayment} money={money} />
              <Metric label={bn ? "মাসিক হাতে থাকা আয়" : "Monthly disposable income"} amount={result.monthlyDisposableIncome} money={money} highlight />
              <Metric label={bn ? "ঋণের মোট সুদ" : "Total loan interest"} amount={result.totalLoanInterest} money={money} />
              <Metric label={bn ? "সম্ভাব্য মোট উপার্জন" : "Projected gross earnings"} amount={result.projectedEarnings} money={money} />
              <Metric label={bn ? "সম্ভাব্য সঞ্চয় (ঋণ পরিশোধের পর)" : "Projected savings after loan payments"} amount={result.projectedSavings} money={money} />
              <div className="metric"><small>{bn ? "খরচ ওঠার আনুমানিক সময়" : "Estimated break-even"}</small><strong>{result.recoveryMonths === null ? (bn ? "এই মেয়াদে সম্ভব নয়" : "Not reached") : `${result.recoveryMonths} ${bn ? "মাস" : "months"}`}</strong></div>
              <Metric label={bn ? "ঋণের পর নিজের প্রাথমিক বিনিয়োগ" : "Upfront equity after financing"} amount={result.upfrontEquity} money={money} />
              <Metric label={bn ? "চুক্তি শেষে আনুমানিক নিট সুবিধা" : "Estimated net benefit"} amount={result.netBenefit} money={money} highlight />
            </div>
            <div className="notice" style={{ marginTop: 16 }}>{bn
              ? "হিসাবের ধরন: মাসিক ঋণকিস্তি কম্পাউন্ড সুদের সূত্রে; ০% সুদে সমান মূল কিস্তি। ঋণ দিয়ে মেটানো প্রাথমিক খরচ একবারই গণনা করা হয়েছে—নিট সুবিধায় নিজের অর্থায়িত অংশ বাদ দেওয়া হয়েছে। মাসিক হাতে থাকা আয় থেকে মাসিক খরচ ও ঋণকিস্তি বাদ যায়।"
              : "Method: loan installments use standard monthly amortization; at 0% interest principal is divided evenly. Loan-funded initial costs are counted once: net benefit subtracts only your upfront equity, while monthly disposable income subtracts living costs and loan payments."}</div>
          </section>

          <div className="field-grid">
            <section className="panel chart-card">
              <div className="panel-heading"><div><h2>{bn ? "মাসিক আয়ের ভাগ" : "Monthly income breakdown"}</h2><p>{bn ? "টাকা (BDT)" : "Amounts in BDT"}</p></div></div>
              <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6eeeb" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} />
                  <YAxis tick={{ fontSize: 11 }} width={62} />
                  <Tooltip formatter={(value) => money(Number(value))} />
                  <Bar dataKey="amount" name={bn ? "টাকা" : "BDT"} radius={[6, 6, 0, 0]} fill="#006d62" />
                </BarChart>
              </ResponsiveContainer></div>
            </section>
            <section className="panel chart-card">
              <div className="panel-heading"><div><h2>{bn ? "মাসিক খরচের ভাগ" : "Monthly expense distribution"}</h2><p>{bn ? "জীবনযাত্রার খরচ এবং ঋণকিস্তি" : "Living expenses and loan payment"}</p></div></div>
              {expenseData.length === 0 ? <div className="empty-state">{bn ? "খরচের তথ্য দিলে চার্ট তৈরি হবে।" : "Enter expenses to see the breakdown."}</div> : <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%">
                <PieChart><Pie data={expenseData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={86} paddingAngle={2} label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                  {expenseData.map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}
                </Pie><Tooltip formatter={(value) => money(Number(value))} /></PieChart>
              </ResponsiveContainer></div>}
            </section>
          </div>
          <section className="panel chart-card">
            <div className="panel-heading"><div><h2>{bn ? "মাসভিত্তিক সঞ্চয় ও খরচ ওঠা" : "Cumulative savings and break-even"}</h2><p>{bn ? "নিজের অর্থায়িত বিনিয়োগ এবং মাসিক সঞ্চয়ের ভিত্তিতে।" : "Based on upfront equity and monthly take-home after expenses and loan payments."}</p></div></div>
            <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%">
              <AreaChart data={result.timeline} margin={{ top: 10, right: 15, left: 5, bottom: 5 }}>
                <defs><linearGradient id="savingsFill" x1="0" x2="0" y1="0" y2="1"><stop offset="5%" stopColor="#006d62" stopOpacity={0.3} /><stop offset="95%" stopColor="#006d62" stopOpacity={0.02} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6eeeb" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} label={{ value: bn ? "মাস" : "Months", position: "insideBottom", offset: -3, fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} width={64} />
                <Tooltip formatter={(value) => money(Number(value))} labelFormatter={(label) => `${bn ? "মাস" : "Month"} ${label}`} />
                <ReferenceLine y={0} stroke="#9aaba7" strokeDasharray="4 4" />
                <Area type="monotone" dataKey="cumulative" name={bn ? "ক্রমপুঞ্জিত সঞ্চয়" : "Cumulative net savings"} stroke="#006d62" strokeWidth={2.5} fill="url(#savingsFill)" />
              </AreaChart>
            </ResponsiveContainer></div>
          </section>
          <section className="panel chart-card">
            <div className="panel-heading"><div><h2>{bn ? "প্রতিশ্রুত ও চুক্তির বেতন" : "Promised vs contracted salary"}</h2><p>{bn ? "উভয়ই আনুমানিক বাংলাদেশি টাকায়" : "Both amounts estimated in BDT"}</p></div></div>
            <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6eeeb" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} width={62} />
                <Tooltip formatter={(value) => money(Number(value))} />
                <Legend />
                <Bar dataKey="amount" name={bn ? "মাসিক বেতন" : "Monthly salary"} radius={[6, 6, 0, 0]}>
                  {barData.map((entry, index) => <Cell key={entry.name} fill={index === 0 ? "#e2a638" : "#006d62"} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer></div>
          </section>
          <div className="helper-banner"><Info size={19} /><span>{bn ? "গন্তব্য দেশ ও মুদ্রা বেছে নিন, তারপর স্থানীয় ওয়েজ বোর্ড বা ব্যাংকের বর্তমান বিনিময় হার লিখুন। বিদেশে খরচগুলো বাংলাদেশি টাকায় লিখুন।" : "Select the destination and currency, then enter a current rate from a reliable source. Enter overseas expenses converted to BDT."}</span></div>
          <div className="inline-actions"><Link className="button" href="/analyze/results">{bn ? "চুক্তির তুলনায় ফিরে যান" : "Back to comparison"} <ArrowRight size={17} /></Link><Link className="button button-secondary" href="/report">{bn ? "প্রতিবেদন তৈরি করুন" : "Open analysis report"}</Link></div>
        </div>
      </div>
    </main>
  );
}

function Metric({ label, amount, money, highlight = false }: { label: string; amount: number; money: (amount: number) => string; highlight?: boolean }) {
  return <div className={`metric ${highlight ? "highlight" : ""}`}><small>{label}</small><strong className="money">{money(amount)}</strong></div>;
}

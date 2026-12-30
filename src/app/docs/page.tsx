import Link from "next/link";
import { PageHeading } from "@/components/ui";

export const metadata = { title: "Documentation" };

export default function DocsPage() {
  return (
    <main className="page-main">
      <div className="container doc-content">
        <PageHeading eyebrow="Project documentation · Public" title="How ProbashBondhu works" description="A transparent overview of the application, its assumptions, third-party services, and current limitations." />
        <section>
          <h2>What the app does</h2>
          <p>ProbashBondhu helps Bangladeshi migrant workers review overseas employment terms, compare written conditions with user-entered recruitment promises, and estimate migration costs, loan repayments, and projected savings.</p>
          <ol>
            <li>Choose a clearly labeled synthetic sample, upload a contract for configured AI extraction, or manually enter contract details.</li>
            <li>Review and edit each extracted field before comparing promises against contract values and quoted source text.</li>
            <li>Adjust financial assumptions, review rule-based points to clarify, and print the report or save it as PDF.</li>
          </ol>
        </section>
        <section>
          <h2>Architecture and data flow</h2>
          <ul>
            <li>Next.js App Router, React, TypeScript, Tailwind CSS, and Next.js Route Handlers.</li>
            <li>Uploaded PDF/JPG/PNG files are validated on the server for size, declared MIME type, and file signature before processing.</li>
            <li>When configured, the server sends the document to Google Gemini with instructions to extract contract terms only. The response is validated with Zod. API keys remain server-side.</li>
            <li>Comparison, risk rules, currency conversions, loan amortization, savings, and break-even estimates run deterministically in TypeScript; no arithmetic is delegated to AI.</li>
            <li>Contract details and calculator inputs persist in the current browser tab&apos;s session storage. The uploaded source file is not stored by this app.</li>
            <li>The report is a printable HTML document. Use the browser print dialog to save it as PDF; Bangla glyph shaping is handled by the browser/font environment.</li>
          </ul>
        </section>
        <section>
          <h2>AI and sample-data disclosure</h2>
          <p>AI-assisted code was used to build this project. Gemini is an optional third-party document processor; it is used only when <code>GEMINI_API_KEY</code> is configured and the user submits a document for analysis. Uploaded documents are sent to Google for processing. Review Google’s current terms and privacy policy before enabling this feature for real users.</p>
          <p>All built-in examples are original, fictional synthetic samples. Sample mode loads predefined structured data and does not claim to have analyzed an uploaded document. It contains no real worker identity data or employer information.</p>
        </section>
        <section>
          <h2>Third-party software</h2>
          <p>Runtime dependencies: Next.js, React, Lucide React, Recharts, and Zod. Development dependencies include TypeScript, Tailwind CSS, ESLint, and Vitest. Bangla Hind Siliguri and English Inter fonts are requested from Google Fonts by the interface; use a self-hosted font source where network privacy or offline use is required.</p>
        </section>
        <section>
          <h2>Financial assumptions</h2>
          <ul>
            <li>Initial expenses are entered in BDT. The borrowed principal is treated as financing, not a second expense.</li>
            <li>Loan installments use standard monthly amortization; projected savings subtract installments only during the entered loan term.</li>
            <li>The exchange rate is an editable estimate, not a live rate feed. Users should verify it with a reliable current source.</li>
            <li>Investment recovery uses upfront expenses not covered by the loan and subsequent disposable income.</li>
            <li>Food and accommodation benefits are compared as contract terms but not assigned a cash value in the absence of user-provided amounts.</li>
          </ul>
        </section>
        <section>
          <h2>Limitations and safety</h2>
          <ul>
            <li>AI extraction can be wrong or incomplete. Users must verify each field and source quotation against the original document.</li>
            <li>Missing information is not treated as a confirmed mismatch. Findings are rule-based prompts to ask questions, not legal findings or fraud scores.</li>
            <li>The in-memory rate limit is per server instance and is not a substitute for production-wide abuse protection.</li>
            <li>The demo does not implement accounts, persistent cloud storage, offline operation, live exchange-rate feeds, or certified legal translation.</li>
            <li>This tool provides decision support, not legal, financial, immigration, or recruitment advice. Use official government resources for current guidance.</li>
          </ul>
        </section>
        <section>
          <h2>Three-minute demo</h2>
          <ol>
            <li>Open Contract Analyzer and choose “Salary and hours differ”.</li>
            <li>Review the synthetic contract terms and source evidence, then continue to prefilled promises.</li>
            <li>Inspect the SAR 2,000 vs SAR 1,200 salary and 8 vs 12 hour comparison, missing food term, and suggested recruiter questions.</li>
            <li>Open the financial calculator; adjust the exchange rate, costs, expenses, and loan term to see charts and break-even change.</li>
            <li>Open the report and use Print / Save as PDF. Explain that the sample data is fictional and this is decision support only.</li>
          </ol>
        </section>
        <p className="notice">See <Link href="/privacy">privacy information</Link> for data-handling details. Deployment and environment configuration are documented in the repository README.</p>
      </div>
    </main>
  );
}

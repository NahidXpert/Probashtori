# ProbashBondhu (প্রবাসবন্ধু)

**Know Before You Go · বিদেশ যাওয়ার আগে, চুক্তি বুঝে নিন।**

ProbashBondhu is a Bangla-first decision-support MVP for Bangladeshi migrant workers. It helps people review overseas employment terms, compare written contract conditions with recruitment promises, estimate migration costs and loan repayments, and prepare questions before making a decision.

> **Not legal or financial advice.** Results are estimates and should be verified against the signed contract and official or qualified support. The built-in examples are fictional synthetic data.

## Features

- Responsive Bangla/English interface with persistent language preference.
- PDF/JPG/PNG upload with client and server-side type, signature, and size checks.
- Optional server-side Gemini document extraction with Zod-validated JSON, source quotations, confidence, and manual review.
- Manual entry and clearly labeled synthetic sample mode when AI is unavailable.
- Promise comparison with matched, mismatch, missing, and unverified statuses.
- Rule-based, explainable questions to clarify; no fraud probability score or legal conclusions.
- Deterministic BDT financial calculator for exchange rates, migration costs, loan amortization, expenses, savings, and break-even.
- Interactive income, expense, salary comparison, and savings charts.
- Printable report; use the browser print dialog's **Save as PDF** option for a PDF.
- Official Bangladesh ministry/BMET links and a pre-migration checklist.
- Session-only browser storage for analysis data; no accounts or server-side document archive.

## Requirements

- Node.js 20.9 or newer
- npm
- Optional: a Google Gemini API key to enable real contract extraction

## Run locally

```powershell
cd D:\Coding\hackathon\Probashtori
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. Without a Gemini key, use one of the built-in synthetic samples or enter contract information manually. Uploading a document will return a clear “AI not configured” message rather than simulated extraction.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | No | Server-only key for Google Gemini document extraction. Never prefix it with `NEXT_PUBLIC_`. |
| `GEMINI_MODEL` | No | Gemini model identifier; defaults to `gemini-2.5-flash`. |

To enable AI:

1. Create a Gemini API key in Google's AI developer console.
2. Add it to `.env.local` as `GEMINI_API_KEY=your_key_here`.
3. Optionally set `GEMINI_MODEL=gemini-2.5-flash`.
4. Restart the development server and upload a PDF, JPG, or PNG smaller than 10 MB.

The file is sent to Google Gemini for processing only after the user selects **Analyze with AI**. Review Google's current privacy, data-retention, and service terms before using real employment documents. The app does not persist the source file or log its contents. See `/privacy` in the running app.

## Tests and checks

```powershell
npm run test
npm run typecheck
npm run lint
npm run build
```

Tests cover loan arithmetic, cost financing, recovery edge cases, currency conversion, promise comparisons, missing fields, document signatures, AI response validation, and language selection.

## Deploy to Vercel

1. Import this repository into Vercel and select the Next.js framework preset.
2. Set `GEMINI_API_KEY` and (optionally) `GEMINI_MODEL` in the project's server-side environment variables.
3. Deploy and test the manual and sample workflows before enabling AI uploads.
4. Confirm the provider's file-processing terms, production request limits, and privacy notices before real user data is accepted.

This MVP uses a per-process in-memory rate limiter. It is not a production-wide abuse-prevention system; add shared rate limiting and operational monitoring before public production use.

## Project structure

```text
src/
  app/                  App Router pages and /api/analyze Route Handler
  components/           Shared layout and interface components
  lib/                  Contract types, AI schema, comparisons, finance, risks, i18n
  lib/domain.test.ts     Focused Vitest suite
public/samples/         Original fictional synthetic text examples
```

## Disclosures

- **Generative AI:** AI-assisted code was used during development. Gemini is an optional third-party document processor; the app uses it only when configured and explicitly requested by the user.
- **Libraries:** Next.js, React, Lucide React, Recharts, Zod, TypeScript, Tailwind CSS, ESLint, and Vitest. See `package.json` for versions.
- **Fonts:** Hind Siliguri and Inter are requested from Google Fonts; the system has fallback fonts.
- **Data:** All provided contract examples and employer names are invented. No private employment contracts or personal identity data are included.
- **Government resources:** Links in Help Center point to official Bangladesh ministry/BMET sites. Confirm current contact details directly with those sites.
- **AI vs team contributions:** The source implementation was developed specifically for this project with AI assistance. Contract comparisons, risk rules, and financial arithmetic are deterministic application logic; model output is not treated as a legal decision.

## Known limitations

- Gemini extraction requires a configured server-side API key, quotas, and network access. OCR quality depends on document clarity and the provider.
- The downloaded sample documents are synthetic text excerpts; selecting a sample loads predefined structured demo data and does not run document analysis.
- Exchange rates are editable indicative defaults, not a live feed. Expenses are entered in BDT.
- Report PDF creation uses the browser print dialog, whose font availability and Bangla shaping may vary by device.
- No accounts, saved history, database, live agency integration, or country-specific legal interpretations are implemented.

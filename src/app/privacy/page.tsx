import { PageHeading } from "@/components/ui";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <main className="page-main">
      <div className="container doc-content">
        <PageHeading eyebrow="Privacy" title="Your contract, your choice" description="This demo is designed to minimize data collection and avoid permanent document storage." />
        <section>
          <h2>What stays in this browser</h2>
          <p>To support the current analysis workflow, contract fields, promises, and financial inputs are stored in session storage for this browser tab. Closing the tab clears the session. Your language preference is saved in local storage until you change it or clear browser data.</p>
          <p>Use “Clear current analysis” from the analyzer to reset the active session. Never enter passport, national ID, bank, or other identity numbers; the app does not need them.</p>
        </section>
        <section>
          <h2>Uploaded documents and AI</h2>
          <p>When a Gemini API key is configured, an uploaded PDF, JPG, or PNG is sent to Google Gemini for extraction. The app sends the file only after you press Analyze with AI, keeps it in memory while the request runs, and does not save it to app storage or application logs. The returned text may appear in your browser session until the tab closes.</p>
          <p>Google processes the file under its own terms. Do not upload a real contract unless you have reviewed the third-party provider’s current privacy and retention policies and obtained any required consent.</p>
        </section>
        <section>
          <h2>Sharing and reports</h2>
          <p>Reports are generated in your browser and can be printed or saved as PDF. If you select Share, the text and page URL are passed to your device’s native sharing interface; you choose whether and with whom to share them.</p>
        </section>
        <section>
          <h2>Scope</h2>
          <p>This hackathon MVP has no accounts, analytics, database, or server-side document archive. Its per-instance request limiter is temporary in-memory data. This page describes the current demo implementation, not a substitute for legal privacy advice or a production privacy audit.</p>
        </section>
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { AlertCircle, ArrowRight, FileImage, FileText, LoaderCircle, ShieldCheck, UploadCloud } from "lucide-react";
import { useRouter } from "next/navigation";
import { sampleDescriptions, type SampleId } from "@/lib/contracts";
import { useAppState } from "@/lib/session";
import { PageHeading } from "@/components/ui";
import { contractRecordSchema } from "@/lib/contract-schema";

const acceptedTypes = ["application/pdf", "image/jpeg", "image/png"];
const maxBytes = 10 * 1024 * 1024;

export default function AnalyzePage() {
  const router = useRouter();
  const { language, setSample, setContract, setFileName, setSource, clearAnalysis } = useAppState();
  const bn = language === "bn";
  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
  }, []);

  function resetFile() {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = null;
    setPreviewUrl(null);
    setFile(null);
  }

  function chooseFile(candidate?: File) {
    setError("");
    if (!candidate) return;
    if (!acceptedTypes.includes(candidate.type)) {
      resetFile();
      setError(bn ? "শুধু PDF, JPG বা PNG ফাইল দিন।" : "Choose a PDF, JPG, or PNG file.");
      return;
    }
    if (candidate.size === 0 || candidate.size > maxBytes) {
      resetFile();
      setError(bn ? "ফাইলটি ১০ MB-এর কম হতে হবে।" : "The file must be smaller than 10 MB.");
      return;
    }
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = URL.createObjectURL(candidate);
    setPreviewUrl(previewUrlRef.current);
    setFile(candidate);
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    chooseFile(event.target.files?.[0]);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    chooseFile(event.dataTransfer.files[0]);
  }

  async function analyzeFile() {
    if (!file) return;
    setBusy(true);
    setError("");
    const form = new FormData();
    form.append("file", file);
    form.append("language", language);
    try {
      const response = await fetch("/api/analyze", { method: "POST", body: form });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const message = payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string"
          ? payload.error
          : "Could not analyze this document.";
        throw new Error(message);
      }
      if (!payload || typeof payload !== "object" || !("contract" in payload)) {
        throw new Error("The analysis response was incomplete. Please retry.");
      }
      const contractResult = contractRecordSchema.safeParse(payload.contract);
      if (!contractResult.success) throw new Error("The analysis returned contract fields in an unsupported format.");
      setContract(contractResult.data);
      setSource("ai");
      setFileName(bn ? "আপলোড করা চুক্তি" : "Uploaded contract");
      router.push("/analyze/review");
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "";
      setError(bn
        ? message.includes("not configured")
          ? "এআই বিশ্লেষণ সেটআপ করা নেই। নমুনা ব্যবহার করুন অথবা তথ্য নিজে লিখুন।"
          : message.includes("Too many requests")
            ? "অনেকবার চেষ্টা হয়েছে। এক মিনিট অপেক্ষা করে আবার চেষ্টা করুন।"
            : "বিশ্লেষণ করা যায়নি। আবার চেষ্টা করুন অথবা তথ্য নিজে লিখুন।"
        : message || "Analysis failed. Please retry or continue with manual entry.");
    } finally {
      setBusy(false);
    }
  }

  function startSample(id: SampleId) {
    setSample(id);
    router.push("/analyze/review");
  }

  function startManual() {
    clearAnalysis();
    setSource("manual");
    router.push("/analyze/review");
  }

  return (
    <main className="page-main">
      <div className="container">
        <PageHeading
          eyebrow={bn ? "ধাপ ১ · চুক্তি যোগ করুন" : "Step 1 · Add a contract"}
          title={bn ? "আপনার চাকরির চুক্তি বুঝুন" : "Understand your employment contract"}
          description={bn
            ? "নমুনা বেছে নিন, PDF বা ছবি আপলোড করে কনফিগার করা এআই দিয়ে তথ্য তুলুন, অথবা নিজে তথ্য লিখুন।"
            : "Choose a sample, upload a PDF or image for configured AI extraction, or enter the details yourself."}
        />
        <div className="helper-banner" style={{ marginBottom: 20 }}>
          <ShieldCheck size={19} />
          <span>{bn
            ? "গোপনীয়তা: আপলোড করা ফাইল বিশ্লেষণের সময় তৃতীয় পক্ষের Google Gemini-তে পাঠানো হয়। সার্ভারে ফাইল রাখা হয় না। সংবেদনশীল নথি আপলোডের আগে সম্মতি নিন।"
            : "Privacy: uploaded files are sent to Google Gemini for analysis when configured and are not stored by this app. Review the provider’s processing terms before uploading sensitive documents."}</span>
        </div>
        <div className="page-grid">
          <div className="stack">
            <section className="panel">
              <div className="panel-heading"><div><h2>{bn ? "চুক্তি আপলোড করুন" : "Upload your contract"}</h2><p>{bn ? "PDF, JPG বা PNG · সর্বোচ্চ ১০ MB" : "PDF, JPG, or PNG · up to 10 MB"}</p></div><button className="button button-quiet" onClick={() => { clearAnalysis(); resetFile(); setError(""); }}>{bn ? "বিশ্লেষণ মুছুন" : "Clear analysis"}</button></div>
              <div
                className={`upload-zone ${dragging ? "dragging" : ""}`}
                onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
              >
                {file?.type === "application/pdf" ? <FileText size={38} /> : <FileImage size={38} />}
                <h2>{file ? file.name : (bn ? "চুক্তির ফাইল এখানে আনুন" : "Drop your contract here")}</h2>
                <p>{file
                  ? `${(file.size / 1024 / 1024).toFixed(2)} MB · ${file.type}`
                  : (bn ? "অথবা ফাইল বেছে নিন। ছবি তুলতে ক্যামেরা ব্যবহার করুন।" : "Or choose a file. On mobile, use the camera to capture a page.")}</p>
                <input
                  ref={inputRef}
                  className="sr-only"
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  capture="environment"
                  onChange={onInputChange}
                  aria-label={bn ? "চুক্তির PDF বা ছবি বেছে নিন" : "Choose a contract PDF or image"}
                />
                <button className="button button-secondary" type="button" onClick={() => inputRef.current?.click()}>
                  <UploadCloud size={18} /> {file ? (bn ? "অন্য ফাইল বাছুন" : "Replace file") : (bn ? "ফাইল বেছে নিন" : "Choose file")}
                </button>
              </div>
              {previewUrl && file && <div className="document-preview">
                {file.type === "application/pdf"
                  ? <iframe src={previewUrl} title={bn ? "আপলোড করা চুক্তির প্রিভিউ" : "Uploaded contract preview"} />
                  : <Image src={previewUrl} alt={bn ? "আপলোড করা চুক্তির প্রিভিউ" : "Uploaded contract preview"} width={720} height={460} unoptimized />}
              </div>}
              {error && <div className="helper-banner danger-banner" role="alert" style={{ marginTop: 15 }}><AlertCircle size={18} /><span>{error}</span></div>}
              <div className="inline-actions">
                {file && <button className="button" type="button" onClick={analyzeFile} disabled={busy}>
                  {busy ? <><LoaderCircle className="spin" size={18} /> {bn ? "বিশ্লেষণ হচ্ছে..." : "Analyzing..."}</> : <>{bn ? "এআই দিয়ে বিশ্লেষণ" : "Analyze with AI"} <ArrowRight size={17} /></>}
                </button>}
                {file && <button className="button button-quiet" type="button" onClick={() => { resetFile(); setError(""); if (inputRef.current) inputRef.current.value = ""; }}>{bn ? "ফাইল সরান" : "Remove file"}</button>}
              </div>
            </section>
            <section className="panel">
              <div className="panel-heading"><div><h2>{bn ? "এআই ব্যবহার না করেই চালিয়ে যান" : "Continue without AI"}</h2><p>{bn ? "চুক্তির তথ্য নিজে লিখে পরের ধাপে যান।" : "Manually enter what your contract says and continue."}</p></div></div>
              <div className="helper-banner warning-banner"><AlertCircle size={18} /><span>{bn ? "এআই সেটআপ না থাকলে আপলোড বিশ্লেষণ করা যাবে না। আপনি চাইলে ম্যানুয়াল পদ্ধতিতে এগোতে পারেন।" : "AI analysis requires a server-side Gemini API key. No simulated extraction is shown when AI is unavailable."}</span></div>
              <div className="inline-actions"><button className="button button-quiet" onClick={startManual}>{bn ? "তথ্য নিজে লিখুন" : "Enter details manually"} <ArrowRight size={17} /></button></div>
            </section>
          </div>

          <aside className="panel" id="samples">
            <div className="panel-heading"><div><h2>{bn ? "নমুনা দিয়ে দেখুন" : "Try a sample contract"}</h2><p>{bn ? "সম্পূর্ণ কাল্পনিক নমুনা—বাস্তব ব্যক্তি বা নিয়োগকর্তা নয়।" : "Synthetic examples only—not real workers or employers."}</p></div></div>
            <div className="sample-list">
              {(Object.entries(sampleDescriptions) as [SampleId, typeof sampleDescriptions[SampleId]][]).map(([id, sample]) => (
                <div className="sample-option" key={id}>
                  <button className="sample-choice" onClick={() => startSample(id)}>
                    <span><strong>{bn ? ({
                      matched: "প্রতিশ্রুতির সঙ্গে মিলে যায়",
                      discrepancies: "বেতন ও কর্মঘণ্টায় অমিল",
                      unclear: "সুবিধার শর্ত অস্পষ্ট",
                    }[id]) : sample.title}</strong><small>{bn ? ({
                      matched: "কাল্পনিক আরবি ভাষার নমুনা · মিল আছে",
                      discrepancies: "কাল্পনিক নমুনা · স্পষ্ট পার্থক্য",
                      unclear: "কাল্পনিক নমুনা · কিছু তথ্য অনুপস্থিত",
                    }[id]) : sample.description}</small></span>
                    <ArrowRight size={18} />
                  </button>
                  <a className="sample-download" href={`/samples/${id === "matched" ? "matched-arabic-sample" : id === "discrepancies" ? "salary-hours-sample" : "unclear-benefits-sample"}.txt`} download>
                    {bn ? "ডাউনলোড" : "Download"}
                  </a>
                </div>
              ))}
            </div>
            <p className="notice" style={{ marginTop: 16 }}>{bn ? "নমুনা বেছে নিলে আগে থেকে প্রস্তুত কাল্পনিক তথ্য দিয়ে ডেমো দেখানো হবে—এটি AI বিশ্লেষণ নয়।" : "Samples load clearly labeled synthetic data; this is not an AI analysis."}</p>
          </aside>
        </div>
        <p style={{ marginTop: 20, color: "var(--muted)", fontSize: 13 }}>
          {bn ? "সহায়তা লাগবে?" : "Need help?"} <Link href="/help" style={{ color: "var(--teal)", fontWeight: 700 }}>{bn ? "সহায়তা কেন্দ্র দেখুন" : "Visit the help center"}</Link>
        </p>
      </div>
    </main>
  );
}

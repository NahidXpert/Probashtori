"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, CheckCircle2, ExternalLink, Phone, ShieldCheck } from "lucide-react";
import { useAppState } from "@/lib/session";
import { PageHeading } from "@/components/ui";

const resources = [
  {
    title: "Probashi Kallyan Ministry",
    bangla: "প্রবাসী কল্যাণ ও বৈদেশিক কর্মসংস্থান মন্ত্রণালয়",
    description: "Official migrant worker services, government channels, and published notices.",
    href: "https://probashi.gov.bd/",
  },
  {
    title: "BMET",
    bangla: "জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো",
    description: "Official bureau resources for overseas employment and worker services.",
    href: "https://bmet.gov.bd/",
  },
  {
    title: "Recruiting Agents’ Information System",
    bangla: "রিক্রুটিং এজেন্টের তথ্য ব্যবস্থা (RAIMS)",
    description: "Search the government recruiting-agent registry and verify current license status.",
    href: "https://raims.oep.gov.bd/agencies",
  },
];

const checklist = [
  "Read the full contract in a language you understand.",
  "Confirm job title, salary, currency, and payment frequency in writing.",
  "Ask about work hours, weekly rest, and overtime payment.",
  "Clarify who pays for accommodation, food, transport, and medical care.",
  "Get an itemized written list of recruitment and travel expenses.",
  "Keep copies of the signed contract, receipts, and official documents.",
  "Verify the recruiting agent through the official government registry.",
];

export default function HelpPage() {
  const { language } = useAppState();
  const bn = language === "bn";
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  return (
    <main className="page-main">
      <div className="container">
        <PageHeading
          eyebrow={bn ? "সরকারি তথ্য ও সহায়তা" : "Official information and support"}
          title={bn ? "সহায়তা কেন্দ্র" : "Help and support center"}
          description={bn ? "নিয়োগ সংস্থা যাচাই করুন, প্রস্তুতির তালিকা দেখুন এবং সরকারি সূত্র থেকে সর্বশেষ যোগাযোগের তথ্য নিশ্চিত করুন।" : "Check official sources, use a pre-migration checklist, and confirm the latest contact details directly with government services."}
        />
        <div className="helper-banner warning-banner" style={{ marginBottom: 22 }}><ShieldCheck size={19} /><span>{bn ? "সরকারি ফোন নম্বর বা সেবা বদলাতে পারে। যোগাযোগের আগে সংশ্লিষ্ট সরকারি ওয়েবসাইটে সর্বশেষ তথ্য মিলিয়ে নিন।" : "Government contact details and services can change. Confirm current information on the linked official site before relying on it."}</span></div>
        <div className="page-grid">
          <section className="stack">
            <div className="panel">
              <div className="panel-heading"><div><h2>{bn ? "সরকারি সূত্র" : "Official resources"}</h2><p>{bn ? "চালু/হালনাগাদ তথ্যের জন্য সরাসরি সরকারি ওয়েবসাইট দেখুন।" : "Follow these government sources for current guidance."}</p></div></div>
              <div className="resource-list">
                {resources.map((resource) => <a className="card resource-link" key={resource.href} href={resource.href} target="_blank" rel="noopener noreferrer">
                  <span><h3>{bn ? resource.bangla : resource.title}</h3><p>{bn ? resource.title : resource.description}</p></span><ExternalLink size={18} color="var(--teal)" />
                </a>)}
              </div>
              <p className="notice" style={{ marginTop: 16 }}>{bn ? "বাংলাদেশ প্রবাসী কল্যাণ মন্ত্রণালয়ের সাইটে প্রবাসবন্ধু কল সেন্টার: দেশে ১৬১৩৫ (টোল-ফ্রি), বিদেশ থেকে +৮৮ ০৯৬১০ ১০২ ০৩০ উল্লেখ আছে। কল করার আগে সরকারি সাইটে নম্বরটি যাচাই করুন।" : "The Ministry website lists Probashi Bondhu call center numbers: 16135 toll-free within Bangladesh and +880 9610 102 030 from abroad. Verify the latest numbers on the official website before calling."}</p>
              <a className="text-link" href="https://probashi.gov.bd/" target="_blank" rel="noopener noreferrer"><Phone size={16} /> {bn ? "সরকারি সাইটে যোগাযোগের তথ্য যাচাই করুন" : "Verify contact details on the ministry site"} <ArrowUpRight size={16} /></a>
            </div>
            <div className="panel">
              <div className="panel-heading"><div><h2>{bn ? "বিদেশযাত্রার আগে যাচাই তালিকা" : "Pre-migration checklist"}</h2><p>{bn ? "সম্পন্ন বিষয়গুলো চিহ্নিত করুন।" : "Mark items as you complete them."}</p></div></div>
              <div className="stack">
                {checklist.map((item, index) => <label key={item} className="review-row" style={{ gridTemplateColumns: "28px 1fr", alignItems: "center" }}>
                  <input type="checkbox" checked={!!checked[index]} onChange={(event) => setChecked((current) => ({ ...current, [index]: event.currentTarget.checked }))} aria-label={bn ? `সম্পন্ন: ${item}` : `Completed: ${item}`} />
                  <span>{bn ? [
                    "সম্পূর্ণ চুক্তি আপনার বোঝা ভাষায় পড়ুন।",
                    "পদের নাম, বেতন, মুদ্রা এবং বেতন দেওয়ার সময় লিখিতভাবে নিশ্চিত করুন।",
                    "কর্মঘণ্টা, সাপ্তাহিক ছুটি ও অতিরিক্ত কাজের বেতন জেনে নিন।",
                    "থাকা, খাবার, যাতায়াত ও চিকিৎসার খরচ কে দেবে তা পরিষ্কার করুন।",
                    "রিক্রুটমেন্ট ও যাতায়াত খরচের বিস্তারিত লিখিত হিসাব নিন।",
                    "স্বাক্ষর করা চুক্তি, রসিদ ও সরকারি নথির কপি রাখুন।",
                    "সরকারি রেজিস্ট্রিতে রিক্রুটিং এজেন্ট যাচাই করুন।",
                  ][index] : item}</span>
                </label>)}
              </div>
            </div>
            <div className="panel">
              <h2>{bn ? "সাধারণ প্রশ্ন" : "Frequently asked"}</h2>
              <details className="evidence"><summary>{bn ? "এজেন্টের লাইসেন্স কীভাবে যাচাই করব?" : "How can I check a recruiting agent?"}</summary><p>{bn ? "BMET/OEP-এর RAIMS রেজিস্ট্রি খুলে এজেন্সির নাম বা লাইসেন্স নম্বর খুঁজুন। বর্তমান অবস্থা এবং মেয়াদ সরকারি সাইটে মিলিয়ে নিন।" : "Use the BMET/OEP RAIMS registry to search by agency or license number. Confirm the status and expiry directly on the government site."}</p></details>
              <details className="evidence"><summary>{bn ? "চুক্তিতে তথ্য না থাকলে কী করব?" : "What if a contract term is missing?"}</summary><p>{bn ? "স্বাক্ষরের আগে লিখিতভাবে শর্তটি যোগ করতে বা ব্যাখ্যা দিতে বলুন। শুধু মৌখিক আশ্বাসের ওপর নির্ভর করবেন না।" : "Ask for the term to be clarified in writing before signing. Do not rely on a verbal assurance alone."}</p></details>
              <details className="evidence"><summary>{bn ? "অভিযোগ কোথায় জানাব?" : "Where can I raise a complaint?"}</summary><p>{bn ? "মন্ত্রণালয়ের সরকারি সাইটে অভিযোগ প্রতিকার ব্যবস্থা ও বর্তমান সরকারি যোগাযোগের তথ্য দেখুন।" : "Visit the ministry website for its official grievance redress system and current contact information."}</p><Link className="text-link" href="https://probashi.gov.bd/" target="_blank">{bn ? "মন্ত্রণালয়ের ওয়েবসাইট" : "Ministry website"} <ArrowUpRight size={15} /></Link></details>
            </div>
          </section>
          <aside className="stack">
            <div className="panel">
              <h2>{bn ? "জরুরি পরিস্থিতি" : "If you need urgent help"}</h2>
              <p className="muted">{bn ? "বিদেশে জরুরি পরিস্থিতিতে স্থানীয় জরুরি সেবা বা নিকটস্থ বাংলাদেশ দূতাবাস/মিশনের সরকারি ওয়েবসাইট ব্যবহার করুন। দূতাবাসের যোগাযোগের তথ্য মন্ত্রণালয়ের সরকারি সাইট থেকে খুঁজুন।" : "For an emergency abroad, contact local emergency services or find the nearest Bangladesh mission through the ministry’s official website. Verify mission contact details there."}</p>
              <a className="button button-secondary" href="https://probashi.gov.bd/" target="_blank" rel="noopener noreferrer">{bn ? "সরকারি সহায়তা খুঁজুন" : "Find official support"} <ExternalLink size={16} /></a>
            </div>
            <div className="helper-banner"><CheckCircle2 size={19} /><span>{bn ? "এখানে কোনো নিয়োগকর্তা, এজেন্সি বা সেবার সঙ্গে অংশীদারিত্ব দাবি করা হচ্ছে না।" : "ProbashBondhu does not claim endorsement or partnership with employers, agencies, or government services."}</span></div>
            <div className="notice">{bn ? "এই তালিকা সাধারণ তথ্য দেয়; আপনার দেশের নির্দিষ্ট ভিসা বা শ্রম আইনের ব্যাখ্যা নয়।" : "This checklist is general guidance, not country-specific visa or labor-law advice."}</div>
          </aside>
        </div>
      </div>
    </main>
  );
}

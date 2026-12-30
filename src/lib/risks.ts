import type { ContractRecord, PromiseRecord } from "@/lib/contracts";
import type { FinanceResults } from "@/lib/finance";
import { comparePromises } from "@/lib/comparison";
import type { Language } from "@/lib/i18n";

export type RiskFinding = {
  id: string;
  priority: "high" | "clarify" | "info";
  title: string;
  explanation: string;
  evidence: string | null;
  impact: string;
  question: string;
};

export function assessRisks(
  contract: ContractRecord,
  promises: PromiseRecord,
  finance?: FinanceResults,
  language: Language = "en",
  exchangeRates?: Record<string, number>,
): RiskFinding[] {
  const comparisons = comparePromises(contract, promises, exchangeRates);
  const findings: RiskFinding[] = [];
  const salary = comparisons.find((item) => item.key === "salary");
  const hours = comparisons.find((item) => item.key === "hours");
  const job = comparisons.find((item) => item.key === "job");

  if (salary?.status === "mismatch") {
    findings.push({
      id: "salary-difference",
      priority: "high",
      title: "Written salary is lower than promised",
      explanation: "The monthly salary in the contract differs from the amount you entered as the recruitment promise.",
      evidence: salary.evidence,
      impact: "Your expected income may be lower each month. Confirm the agreed amount before signing.",
      question: "Will you amend the written contract to show the promised salary and payment frequency?",
    });
  } else if (salary?.status === "missing" || salary?.status === "unverified") {
    findings.push({
      id: salary.status === "missing" ? "salary-missing" : "salary-unverified",
      priority: "clarify",
      title: salary.status === "missing" ? "Salary is not specified" : "Salary needs verification",
      explanation: salary.status === "missing"
        ? "The contract text provided does not state a salary amount."
        : "The extracted salary amount could not be confirmed with confidence.",
      evidence: salary.evidence,
      impact: "You may not be able to confirm expected monthly income or plan your costs.",
      question: "What is the basic salary, currency, and payment frequency? Can these be written into the contract?",
    });
  }
  if (hours?.status === "mismatch" || hours?.status === "missing") {
    findings.push({
      id: "working-hours",
      priority: hours.status === "mismatch" ? "high" : "clarify",
      title: hours.status === "missing" ? "Working hours are not specified" : "Working hours differ from the promise",
      explanation: hours.status === "missing"
        ? "The contract text provided does not state daily working hours."
        : "The stated hours do not match the working hours you entered as promised.",
      evidence: hours.evidence,
      impact: "Unclear hours can make it difficult to plan rest time or check overtime pay.",
      question: "What are the exact daily and weekly hours, and how is overtime paid?",
    });
  }
  if (job?.status === "mismatch") {
    findings.push({
      id: "job-title",
      priority: "high",
      title: "Job title differs from the promise",
      explanation: "The written job title does not appear to match the role you entered as promised.",
      evidence: job.evidence,
      impact: "Different duties can affect your work conditions and expectations.",
      question: "Can the contract state the exact job title and responsibilities you were offered?",
    });
  }
  for (const [key, title, question] of [
    ["accommodation", "Accommodation terms are missing", "Who pays for accommodation, and where will it be?"],
    ["overtime", "Overtime pay is unclear", "What rate applies to overtime and how is it recorded?"],
    ["deductions", "Salary deductions need clarification", "What deductions may be made, and how much can they be?"],
    ["termination", "Termination terms are missing", "What notice and conditions apply if either side ends the contract?"],
    ["medical_insurance", "Medical coverage is not mentioned", "Who arranges and pays for medical coverage?"],
  ] as const) {
    const item = contract[key];
    if (!item.value || /unclear|may apply|as agreed/i.test(item.value)) {
      findings.push({
        id: key,
        priority: "clarify",
        title,
        explanation: item.value
          ? "The clause contains broad or unclear wording that needs a specific written explanation."
          : "The information available does not state this employment condition.",
        evidence: item.evidence,
        impact: "You may not be able to confirm who is responsible for these costs or conditions.",
        question,
      });
    }
  }
  if (finance && finance.recoveryMonths === null) {
    findings.push({
      id: "recovery-period",
      priority: "high",
      title: "Migration costs may not be recovered during this contract",
      explanation: "Based on your entered salary, expenses and loan terms, the estimated break-even point is beyond the contract or cannot be reached.",
      evidence: null,
      impact: "You could finish the contract without recovering the money invested.",
      question: "Can the recruitment costs, salary, or contract term be clarified before you commit?",
    });
  }
  if (language === "en") return findings;
  const bangla: Record<string, Partial<Pick<RiskFinding, "title" | "explanation" | "impact" | "question">>> = {
    "salary-difference": {
      title: "লিখিত বেতন প্রতিশ্রুতির চেয়ে কম",
      explanation: "চুক্তির মাসিক বেতন আপনার দেওয়া নিয়োগের প্রতিশ্রুতির সঙ্গে মেলে না।",
      impact: "প্রতি মাসে আপনার প্রত্যাশিত আয় কম হতে পারে। স্বাক্ষরের আগে সম্মত বেতন নিশ্চিত করুন।",
      question: "প্রতিশ্রুত বেতন ও প্রদানের সময় চুক্তিতে লিখে দিতে পারবেন?",
    },
    "salary-missing": {
      title: "চুক্তিতে বেতন উল্লেখ নেই",
      explanation: "দেওয়া চুক্তির তথ্য থেকে বেতনের পরিমাণ পাওয়া যায়নি।",
      impact: "প্রত্যাশিত মাসিক আয় নিশ্চিত করা বা খরচের পরিকল্পনা করা কঠিন হতে পারে।",
      question: "মূল বেতন, মুদ্রা ও প্রদানের সময় কী? এগুলো কি চুক্তিতে লেখা যাবে?",
    },
    "salary-unverified": {
      title: "বেতন যাচাই করা দরকার",
      explanation: "তথ্য থেকে পাওয়া বেতনের পরিমাণ নিশ্চিতভাবে যাচাই করা যায়নি।",
      impact: "প্রত্যাশিত মাসিক আয় নিশ্চিত করা বা খরচের পরিকল্পনা করা কঠিন হতে পারে।",
      question: "মূল বেতন, মুদ্রা ও প্রদানের সময় কী? এগুলো কি চুক্তিতে লেখা যাবে?",
    },
    "working-hours": {
      title: "কর্মঘণ্টা উল্লেখ নেই",
      explanation: "দেওয়া চুক্তির তথ্য থেকে দৈনিক কর্মঘণ্টা জানা যায়নি।",
      impact: "কর্মঘণ্টা অস্পষ্ট হলে বিশ্রাম বা অতিরিক্ত কাজের বেতন যাচাই কঠিন হতে পারে।",
      question: "প্রতিদিন ও সপ্তাহে ঠিক কত ঘণ্টা কাজ, এবং অতিরিক্ত কাজের বেতন কীভাবে হিসাব হবে?",
    },
    "job-title": {
      title: "পদের নাম প্রতিশ্রুতির সঙ্গে মেলে না",
      explanation: "লিখিত পদের নাম আপনার দেওয়া প্রতিশ্রুত পদের সঙ্গে মেলে না বলে মনে হচ্ছে।",
      impact: "ভিন্ন দায়িত্ব আপনার কাজের পরিবেশ ও প্রত্যাশায় প্রভাব ফেলতে পারে।",
      question: "চুক্তিতে প্রতিশ্রুত পদের নাম ও দায়িত্ব স্পষ্টভাবে লেখা যাবে?",
    },
    accommodation: {
      title: "থাকার ব্যবস্থার শর্ত উল্লেখ নেই",
      explanation: "দেওয়া তথ্য থেকে থাকার ব্যবস্থার কথা জানা যায়নি।",
      impact: "থাকার খরচ বা দায়িত্ব কার তা নিশ্চিত করা কঠিন হতে পারে।",
      question: "থাকার ব্যবস্থা কে দেবে এবং কর্মস্থল থেকে কত দূরে হবে?",
    },
    overtime: {
      title: "অতিরিক্ত কাজের বেতন অস্পষ্ট",
      explanation: "চুক্তিতে অতিরিক্ত কাজের নির্দিষ্ট বেতন বা হিসাবের পদ্ধতি পাওয়া যায়নি।",
      impact: "অতিরিক্ত কাজের জন্য কীভাবে ও কত বেতন পাবেন তা নিশ্চিত নাও হতে পারে।",
      question: "অতিরিক্ত কাজের হার কত এবং কাজের সময় কীভাবে নথিভুক্ত হবে?",
    },
    deductions: {
      title: "বেতন কর্তনের শর্ত পরিষ্কার করা দরকার",
      explanation: "চুক্তিতে কর্তনের কারণ বা পরিমাণের ভাষা অস্পষ্ট।",
      impact: "কী কারণে বা কত টাকা বেতন থেকে কাটা যেতে পারে তা নিশ্চিত নয়।",
      question: "কোন কোন কারণে বেতন কাটা হতে পারে এবং সর্বোচ্চ কত?",
    },
    termination: {
      title: "চুক্তি বাতিলের শর্ত উল্লেখ নেই",
      explanation: "দেওয়া তথ্য থেকে চুক্তি শেষ করার শর্ত জানা যায়নি।",
      impact: "কোনো পক্ষ চুক্তি শেষ করলে কী হবে তা নিশ্চিত নাও হতে পারে।",
      question: "চুক্তি শেষ করতে কী নোটিশ ও শর্ত প্রযোজ্য?",
    },
    medical_insurance: {
      title: "চিকিৎসা সুবিধার কথা উল্লেখ নেই",
      explanation: "দেওয়া তথ্য থেকে চিকিৎসা বীমা বা চিকিৎসা কভারেজ জানা যায়নি।",
      impact: "চিকিৎসার ব্যবস্থা ও খরচ কে বহন করবে তা অস্পষ্ট থাকতে পারে।",
      question: "চিকিৎসা কভারেজ কে করবে এবং এর খরচ কে দেবে?",
    },
    "recovery-period": {
      title: "চুক্তির মেয়াদে খরচ ওঠার সম্ভাবনা নেই",
      explanation: "আপনার দেওয়া বেতন, খরচ ও ঋণের তথ্য অনুযায়ী চুক্তি শেষ হওয়ার আগে খরচ ওঠার হিসাব মেলেনি।",
      impact: "চুক্তি শেষ হলেও বিনিয়োগের টাকা পুরোপুরি ফিরে নাও আসতে পারে।",
      question: "চুক্তিতে সম্মতির আগে খরচ, বেতন বা মেয়াদ নিয়ে আরও পরিষ্কার তথ্য পাওয়া যাবে?",
    },
  };
  return findings.map((finding) => ({
    ...finding,
    ...bangla[finding.id],
    ...(finding.id === "working-hours" && finding.title.includes("not specified")
      ? { title: "কর্মঘণ্টা উল্লেখ নেই" }
      : finding.id === "working-hours" ? { title: "কর্মঘণ্টা প্রতিশ্রুতির সঙ্গে মেলে না" } : {}),
    ...(finding.id === "working-hours" && finding.title.includes("differ")
      ? { explanation: "চুক্তিতে উল্লেখ করা কর্মঘণ্টা আপনার দেওয়া প্রতিশ্রুতির সঙ্গে মেলে না." }
      : {}),
  }));
}

export const fieldKeys = [
  "employer",
  "job_title",
  "country",
  "location",
  "salary",
  "currency",
  "salary_frequency",
  "working_hours",
  "working_days",
  "overtime",
  "accommodation",
  "food",
  "transportation",
  "medical_insurance",
  "weekly_holiday",
  "annual_leave",
  "contract_duration",
  "probation",
  "deductions",
  "termination",
  "return_airfare",
  "other_conditions",
] as const;

export type FieldKey = (typeof fieldKeys)[number];
export type Confidence = "high" | "medium" | "low";

export type ContractField = {
  value: string | null;
  evidence: string | null;
  page: number | null;
  explanation: string | null;
  confidence: Confidence;
};

export type ContractRecord = Record<FieldKey, ContractField>;

export type PromiseRecord = {
  salary: number;
  currency: string;
  hours: number;
  job: string;
  accommodation: "free" | "paid" | "unknown";
  food: "free" | "allowance" | "paid" | "unknown";
};

export type SampleId = "matched" | "discrepancies" | "unclear";

export const fieldLabels: Record<FieldKey, { en: string; bn: string }> = {
  employer: { en: "Employer", bn: "নিয়োগকর্তা" },
  job_title: { en: "Job title", bn: "পদের নাম" },
  country: { en: "Destination country", bn: "গন্তব্য দেশ" },
  location: { en: "Work location", bn: "কর্মস্থল" },
  salary: { en: "Basic salary", bn: "মূল বেতন" },
  currency: { en: "Currency", bn: "মুদ্রা" },
  salary_frequency: { en: "Salary frequency", bn: "বেতন প্রদানের সময়" },
  working_hours: { en: "Working hours", bn: "কর্মঘণ্টা" },
  working_days: { en: "Working days", bn: "কর্মদিবস" },
  overtime: { en: "Overtime", bn: "অতিরিক্ত কাজ" },
  accommodation: { en: "Accommodation", bn: "থাকার ব্যবস্থা" },
  food: { en: "Food", bn: "খাবার" },
  transportation: { en: "Transportation", bn: "যাতায়াত" },
  medical_insurance: { en: "Medical insurance", bn: "চিকিৎসা বীমা" },
  weekly_holiday: { en: "Weekly holiday", bn: "সাপ্তাহিক ছুটি" },
  annual_leave: { en: "Annual leave", bn: "বার্ষিক ছুটি" },
  contract_duration: { en: "Contract duration", bn: "চুক্তির মেয়াদ" },
  probation: { en: "Probation period", bn: "পরীক্ষাকাল" },
  deductions: { en: "Salary deductions", bn: "বেতন কর্তন" },
  termination: { en: "Termination", bn: "চুক্তি বাতিল" },
  return_airfare: { en: "Return airfare", bn: "ফেরার বিমানভাড়া" },
  other_conditions: { en: "Other conditions", bn: "অন্যান্য শর্ত" },
};

export function emptyField(): ContractField {
  return { value: null, evidence: null, page: null, explanation: null, confidence: "low" };
}

export function emptyContract(): ContractRecord {
  return Object.fromEntries(fieldKeys.map((key) => [key, emptyField()])) as ContractRecord;
}

export function field(
  value: string | null,
  evidence: string | null,
  page = 1,
  confidence: Confidence = "high",
  explanation: string | null = null,
): ContractField {
  return { value, evidence, page: value ? page : null, explanation, confidence };
}

const samplePromises: Record<SampleId, PromiseRecord> = {
  matched: {
    salary: 1500,
    currency: "SAR",
    hours: 8,
    job: "Electrician",
    accommodation: "free",
    food: "allowance",
  },
  discrepancies: {
    salary: 2000,
    currency: "SAR",
    hours: 8,
    job: "Electrician",
    accommodation: "free",
    food: "free",
  },
  unclear: {
    salary: 1800,
    currency: "SAR",
    hours: 8,
    job: "Driver",
    accommodation: "free",
    food: "free",
  },
};

export function samplePromise(id: SampleId): PromiseRecord {
  return { ...samplePromises[id] };
}

export function sampleContract(id: SampleId): ContractRecord {
  const record = emptyContract();
  const values: Record<FieldKey, string | null> = {
    employer: "Al Noor Technical Services (fictional)",
    job_title: id === "discrepancies" ? "General Labourer" : id === "unclear" ? "Driver" : "Electrician",
    country: "Saudi Arabia",
    location: "Riyadh",
    salary: id === "discrepancies" ? "1,200" : id === "unclear" ? "1,800" : "1,500",
    currency: "SAR",
    salary_frequency: "Monthly",
    working_hours: id === "discrepancies" ? "12 hours per day" : "8 hours per day",
    working_days: "6 days per week",
    overtime: id === "unclear" ? null : "Overtime paid according to applicable rules",
    accommodation: id === "unclear" ? null : "Employer-provided accommodation at no charge",
    food: id === "discrepancies" || id === "unclear" ? null : "Monthly food allowance of 200 SAR",
    transportation: "Employer transport between accommodation and worksite",
    medical_insurance: id === "unclear" ? null : "Medical coverage provided",
    weekly_holiday: "One rest day per week",
    annual_leave: "21 days paid annual leave",
    contract_duration: "24 months",
    probation: "90 days",
    deductions: id === "unclear" ? "Other deductions may apply" : null,
    termination: id === "unclear" ? null : "Either party may terminate subject to written notice",
    return_airfare: null,
    other_conditions: "Synthetic sample for demonstration only. No real employer or worker.",
  };
  for (const key of fieldKeys) {
    const value = values[key];
    const evidence = value ? `Sample clause: ${value}` : null;
    record[key] = field(
      value,
      evidence,
      value ? 1 : 0,
      value ? "high" : "low",
      value ? "Synthetic sample clause for demonstration; verify against a real contract." : null,
    );
  }
  return record;
}

export const sampleDescriptions: Record<SampleId, { title: string; description: string }> = {
  matched: { title: "Conditions mostly match", description: "Synthetic Arabic-language sample · matching promises" },
  discrepancies: { title: "Salary and hours differ", description: "Synthetic sample · clear salary and hours differences" },
  unclear: { title: "Benefits need clarification", description: "Synthetic sample · missing and ambiguous terms" },
};

import type { ContractRecord, PromiseRecord } from "@/lib/contracts";
import { convertCurrencyToBdt, defaultCurrencyRates } from "@/lib/finance";

export type ComparisonStatus = "matched" | "mismatch" | "missing" | "unverified";
export type ComparisonItem = {
  key: string;
  label: string;
  promised: string;
  contract: string;
  status: ComparisonStatus;
  evidence: string | null;
  monthlyDifferenceBdt?: number;
  promisedMonthlyBdt?: number;
};

function numberFromText(value: string | null): number | null {
  if (!value) return null;
  const number = Number(value.replace(/[,\s]/g, "").match(/-?\d+(?:\.\d+)?/)?.[0]);
  return Number.isFinite(number) ? number : null;
}

function salaryMonthly(value: string, frequency: string | null): number | null {
  const amount = numberFromText(value);
  if (amount === null) return null;
  const period = (frequency ?? "monthly").toLowerCase();
  if (/year|annual/.test(period)) return amount / 12;
  if (/week/.test(period)) return (amount * 52) / 12;
  if (/day|daily/.test(period)) return (amount * 26);
  return amount;
}

export function comparePromises(
  contract: ContractRecord,
  promises: PromiseRecord,
  ratesToBdt: Record<string, number> = defaultCurrencyRates,
): ComparisonItem[] {
  const contractSalary = contract.salary.value
    ? salaryMonthly(contract.salary.value, contract.salary_frequency.value)
    : null;
  const contractCurrency = (contract.currency.value ?? promises.currency).toUpperCase();
  const promisedRate = ratesToBdt[promises.currency] ?? ratesToBdt.SAR;
  const contractRate = ratesToBdt[contractCurrency] ?? promisedRate;
  const promisedMonthlyBdt = convertCurrencyToBdt(promises.salary, promisedRate);
  const contractedMonthlyBdt = contractSalary === null ? null : convertCurrencyToBdt(contractSalary, contractRate);

  const salaryStatus: ComparisonStatus = contractSalary === null
    ? "missing"
    : contract.salary.confidence === "low"
      ? "unverified"
      : Math.abs(promisedMonthlyBdt - contractedMonthlyBdt!) <= 1
        ? "matched"
        : "mismatch";
  const salaryDifference = contractedMonthlyBdt === null ? undefined : contractedMonthlyBdt - promisedMonthlyBdt;
  const hours = numberFromText(contract.working_hours.value);
  const hoursStatus: ComparisonStatus = hours === null
    ? "missing"
    : contract.working_hours.confidence === "low"
      ? "unverified"
      : Math.abs(hours - promises.hours) <= 0.01
        ? "matched"
        : "mismatch";
  const jobStatus: ComparisonStatus = !contract.job_title.value
    ? "missing"
    : contract.job_title.confidence === "low"
      ? "unverified"
      : contract.job_title.value.toLowerCase().includes(promises.job.toLowerCase()) ||
          promises.job.toLowerCase().includes(contract.job_title.value.toLowerCase())
        ? "matched"
        : "mismatch";
  const benefitStatus = (
    value: string | null,
    confidence: string,
    promised: string,
  ): ComparisonStatus => {
    if (!value) return "missing";
    if (confidence === "low") return "unverified";
    const lower = value.toLowerCase();
    if (/not provided|employee.{0,15}(?:pay|responsib)|deduct/.test(lower)) return "mismatch";
    if (promised === "free" && /free|provided|no charge|employer/.test(lower)) return "matched";
    if (promised === "allowance" && /allowance/.test(lower)) return "matched";
    return "unverified";
  };
  return [
    {
      key: "salary",
      label: "Monthly salary",
      promised: `${promises.salary.toLocaleString()} ${promises.currency}`,
      contract: contract.salary.value
        ? `${contract.salary.value} ${contractCurrency}`
        : "Not mentioned",
      status: salaryStatus,
      evidence: contract.salary.evidence,
      monthlyDifferenceBdt: salaryDifference,
      promisedMonthlyBdt: promisedMonthlyBdt,
    },
    {
      key: "hours",
      label: "Working hours",
      promised: `${promises.hours} hours/day`,
      contract: contract.working_hours.value ?? "Not mentioned",
      status: hoursStatus,
      evidence: contract.working_hours.evidence,
    },
    {
      key: "job",
      label: "Job title",
      promised: promises.job,
      contract: contract.job_title.value ?? "Not mentioned",
      status: jobStatus,
      evidence: contract.job_title.evidence,
    },
    {
      key: "accommodation",
      label: "Accommodation",
      promised: promises.accommodation === "free" ? "Free" : promises.accommodation,
      contract: contract.accommodation.value ?? "Not mentioned",
      status: benefitStatus(contract.accommodation.value, contract.accommodation.confidence, promises.accommodation),
      evidence: contract.accommodation.evidence,
    },
    {
      key: "food",
      label: "Food",
      promised: promises.food === "free" ? "Free" : promises.food,
      contract: contract.food.value ?? "Not mentioned",
      status: benefitStatus(contract.food.value, contract.food.confidence, promises.food),
      evidence: contract.food.evidence,
    },
  ];
}

export function salaryImpact(items: ComparisonItem[], contractMonths: number): {
  monthly: number;
  annual: number;
  contractTotal: number;
  percentage: number;
} {
  const salary = items.find((item) => item.key === "salary");
  const monthly = salary?.monthlyDifferenceBdt ?? 0;
  const promisedBdt = salary?.promisedMonthlyBdt ?? 0;
  return {
    monthly,
    annual: monthly * 12,
    contractTotal: monthly * Math.max(0, contractMonths),
    percentage: promisedBdt === 0 ? 0 : Math.abs(monthly / promisedBdt) * 100,
  };
}

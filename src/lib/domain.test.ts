import { describe, expect, it } from "vitest";
import { comparePromises } from "@/lib/comparison";
import { contractRecordSchema } from "@/lib/contract-schema";
import { emptyContract, sampleContract, samplePromise } from "@/lib/contracts";
import { calculateFinance, calculateLoanPayment, defaultFinanceInputs } from "@/lib/finance";
import { isSupportedDocument, MAX_DOCUMENT_BYTES } from "@/lib/document-validation";
import { getMessage } from "@/lib/i18n";
import { assessRisks } from "@/lib/risks";

describe("financial calculations", () => {
  it("amortizes zero-interest loans evenly", () => {
    expect(calculateLoanPayment(120_000, 0, 12)).toBe(10_000);
  });

  it("does not double-count loan-funded migration principal", () => {
    const result = calculateFinance(defaultFinanceInputs);
    expect(result.totalInvestment).toBe(550_000);
    expect(result.upfrontEquity).toBe(250_000);
    expect(result.netBenefit).toBe(result.projectedSavings - 250_000);
  });

  it("stops loan payments after the repayment term", () => {
    const result = calculateFinance({
      ...defaultFinanceInputs,
      salary: 0,
      exchangeRate: 1,
      recruitmentFees: 120_000,
      visaExpenses: 0,
      flightExpenses: 0,
      medicalExpenses: 0,
      trainingExpenses: 0,
      otherInitialExpenses: 0,
      accommodationMonthly: 0,
      foodMonthly: 0,
      transportMonthly: 0,
      otherMonthlyExpenses: 0,
      loanAmount: 120_000,
      annualInterestRate: 0,
      loanMonths: 1,
      contractMonths: 3,
    });
    expect(result.projectedSavings).toBe(-120_000);
    expect(result.timeline.map((point) => point.cumulative)).toEqual([0, -120_000, -120_000, -120_000]);
  });

  it("reports no break-even when the contract cannot recover the investment", () => {
    const result = calculateFinance({
      ...defaultFinanceInputs,
      salary: 0,
      loanAmount: 0,
      contractMonths: 12,
      recruitmentFees: 10_000,
    });
    expect(result.recoveryMonths).toBeNull();
    expect(result.netBenefit).toBeLessThan(0);
  });

  it("converts an editable foreign salary into BDT", () => {
    const result = calculateFinance({ ...defaultFinanceInputs, salary: 1_000, exchangeRate: 34 });
    expect(result.monthlyGrossBdt).toBe(34_000);
  });

  it("bounds unreasonable durations and normalizes invalid numeric values", () => {
    const result = calculateFinance({
      ...defaultFinanceInputs,
      salary: Number.POSITIVE_INFINITY,
      contractMonths: 100_000,
      loanMonths: 0,
      loanAmount: 300_000,
    });
    expect(result.projectedEarnings).toBeLessThanOrEqual(0);
    expect(result.timeline).toHaveLength(601);
    expect(result.upfrontEquity).toBe(result.totalInvestment);
  });
});

describe("promise comparison", () => {
  it("separates mismatches from missing information", () => {
    const items = comparePromises(sampleContract("discrepancies"), samplePromise("discrepancies"));
    expect(items.find((item) => item.key === "salary")?.status).toBe("mismatch");
    expect(items.find((item) => item.key === "hours")?.status).toBe("mismatch");
    expect(items.find((item) => item.key === "food")?.status).toBe("missing");
  });

  it("does not call absent contract fields mismatches", () => {
    const items = comparePromises(emptyContract(), samplePromise("discrepancies"));
    expect(items.every((item) => item.status === "missing")).toBe(true);
  });

  it("normalizes an annual salary to a monthly comparison", () => {
    const contract = sampleContract("matched");
    contract.salary.value = "18,000";
    contract.salary_frequency.value = "Annual";
    const items = comparePromises(contract, { ...samplePromise("matched"), salary: 1_500 });
    expect(items.find((item) => item.key === "salary")?.status).toBe("matched");
  });

  it("applies the selected exchange rate when normalizing promise currencies", () => {
    const contract = sampleContract("discrepancies");
    const standard = comparePromises(contract, { ...samplePromise("discrepancies"), currency: "AED" });
    const custom = comparePromises(contract, { ...samplePromise("discrepancies"), currency: "AED" }, { SAR: 32.5, AED: 40 });
    expect(custom[0].monthlyDifferenceBdt).not.toBe(standard[0].monthlyDifferenceBdt);
  });
});

describe("risk assessment", () => {
  it("returns evidence-based high-priority questions for mismatches", () => {
    const risks = assessRisks(sampleContract("discrepancies"), samplePromise("discrepancies"));
    const salary = risks.find((risk) => risk.id === "salary-difference");
    expect(salary?.priority).toBe("high");
    expect(salary?.evidence).toContain("Sample clause");
    expect(salary?.question).toContain("salary");
  });

  it("localizes risk findings without declaring missing salary a mismatch", () => {
    const risks = assessRisks(emptyContract(), samplePromise("discrepancies"), undefined, "bn");
    expect(risks.some((risk) => risk.id === "salary-missing")).toBe(true);
    expect(risks.some((risk) => risk.id === "salary-difference")).toBe(false);
    expect(risks.find((risk) => risk.id === "salary-missing")?.title).toContain("বেতন");
  });
});

describe("document and AI validation", () => {
  it("accepts declared formats only when signatures match", () => {
    expect(isSupportedDocument("application/pdf", new TextEncoder().encode("%PDF-1.7"))).toBe(true);
    expect(isSupportedDocument("application/pdf", new TextEncoder().encode("plain text"))).toBe(false);
    expect(isSupportedDocument("image/jpeg", Uint8Array.from([0xff, 0xd8, 0xff, 0x00]))).toBe(true);
    expect(isSupportedDocument("image/png", Uint8Array.from([0, 1, 2, 3]))).toBe(false);
    expect(isSupportedDocument("text/plain", new TextEncoder().encode("contract"))).toBe(false);
    expect(MAX_DOCUMENT_BYTES).toBe(10 * 1024 * 1024);
  });

  it("rejects malformed AI fields and accepts a complete nullable record", () => {
    const empty = emptyContract();
    expect(contractRecordSchema.safeParse(empty).success).toBe(true);
    expect(contractRecordSchema.safeParse({ ...empty, salary: { ...empty.salary, confidence: "certain" } }).success).toBe(false);
  });
});

describe("language selection", () => {
  it("selects the requested language and falls back for untranslated keys", () => {
    expect(getMessage("bn", "analyze")).toBe("চুক্তি যাচাই করুন");
    expect(getMessage("en", "analyze")).toBe("Analyze contract");
  });
});

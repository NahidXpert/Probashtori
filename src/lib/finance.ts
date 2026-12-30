export type FinanceInputs = {
  destinationCountry: string;
  salary: number;
  salaryCurrency: string;
  exchangeRate: number;
  recruitmentFees: number;
  visaExpenses: number;
  flightExpenses: number;
  medicalExpenses: number;
  trainingExpenses: number;
  otherInitialExpenses: number;
  accommodationMonthly: number;
  foodMonthly: number;
  transportMonthly: number;
  otherMonthlyExpenses: number;
  loanAmount: number;
  annualInterestRate: number;
  loanMonths: number;
  contractMonths: number;
};

export const defaultCurrencyRates: Record<string, number> = {
  SAR: 32.5,
  AED: 33.2,
  USD: 122,
  QAR: 33.5,
  KWD: 396,
  BDT: 1,
};

export const defaultFinanceInputs: FinanceInputs = {
  destinationCountry: "Saudi Arabia",
  salary: 1200,
  salaryCurrency: "SAR",
  exchangeRate: 32.5,
  recruitmentFees: 350000,
  visaExpenses: 60000,
  flightExpenses: 65000,
  medicalExpenses: 15000,
  trainingExpenses: 20000,
  otherInitialExpenses: 40000,
  accommodationMonthly: 0,
  foodMonthly: 4500,
  transportMonthly: 2500,
  otherMonthlyExpenses: 3000,
  loanAmount: 300000,
  annualInterestRate: 12,
  loanMonths: 24,
  contractMonths: 24,
};

export type FinanceResults = {
  totalInvestment: number;
  monthlyGrossBdt: number;
  monthlyLivingExpenses: number;
  monthlyLoanPayment: number;
  monthlyDisposableIncome: number;
  totalLoanInterest: number;
  recoveryMonths: number | null;
  projectedEarnings: number;
  projectedSavings: number;
  upfrontEquity: number;
  netBenefit: number;
  timeline: Array<{ month: number; cumulative: number }>;
};

function safeNumber(value: number): number {
  return Number.isFinite(value) ? Math.min(1_000_000_000_000, Math.max(0, value)) : 0;
}

export function calculateLoanPayment(principal: number, annualRatePercent: number, months: number): number {
  const amount = safeNumber(principal);
  const duration = Math.min(600, Math.floor(safeNumber(months)));
  const monthlyRate = safeNumber(annualRatePercent) / 100 / 12;
  if (amount === 0 || duration === 0) return 0;
  if (monthlyRate === 0) return amount / duration;
  return (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -duration));
}

export function calculateFinance(input: FinanceInputs): FinanceResults {
  const totalInvestment = [
    input.recruitmentFees,
    input.visaExpenses,
    input.flightExpenses,
    input.medicalExpenses,
    input.trainingExpenses,
    input.otherInitialExpenses,
  ].reduce((total, value) => total + safeNumber(value), 0);
  const monthlyGrossBdt = safeNumber(input.salary) * safeNumber(input.exchangeRate);
  const monthlyLivingExpenses = [
    input.accommodationMonthly,
    input.foodMonthly,
    input.transportMonthly,
    input.otherMonthlyExpenses,
  ].reduce((total, value) => total + safeNumber(value), 0);
  const loanDuration = Math.min(600, Math.floor(safeNumber(input.loanMonths)));
  const loanAmount = loanDuration > 0 ? Math.min(safeNumber(input.loanAmount), totalInvestment) : 0;
  const monthlyLoanPayment = calculateLoanPayment(loanAmount, input.annualInterestRate, loanDuration);
  const totalLoanInterest = loanAmount === 0 || loanDuration === 0
    ? 0
    : Math.max(0, monthlyLoanPayment * loanDuration - loanAmount);
  const monthlyDisposableIncome = monthlyGrossBdt - monthlyLivingExpenses - monthlyLoanPayment;
  const contractMonths = Math.min(600, Math.floor(safeNumber(input.contractMonths)));
  const projectedEarnings = monthlyGrossBdt * contractMonths;
  let projectedSavings = 0;
  const upfrontEquity = totalInvestment - loanAmount;

  let recoveryMonths: number | null = null;
  let cumulative = upfrontEquity === 0 ? 0 : -upfrontEquity;
  const timeline = [{ month: 0, cumulative }];
  if (upfrontEquity === 0) recoveryMonths = 0;
  for (let month = 1; month <= contractMonths; month += 1) {
    const payment = month <= loanDuration ? monthlyLoanPayment : 0;
    const netForMonth = monthlyGrossBdt - monthlyLivingExpenses - payment;
    projectedSavings += netForMonth;
    cumulative += netForMonth;
    if (recoveryMonths === null && cumulative >= 0) recoveryMonths = month;
    timeline.push({ month, cumulative });
  }
  const netBenefit = projectedSavings - upfrontEquity;

  return {
    totalInvestment,
    monthlyGrossBdt,
    monthlyLivingExpenses,
    monthlyLoanPayment,
    monthlyDisposableIncome,
    totalLoanInterest,
    recoveryMonths,
    projectedEarnings,
    projectedSavings,
    upfrontEquity,
    netBenefit,
    timeline,
  };
}

export function convertCurrencyToBdt(amount: number, rateToBdt: number): number {
  return safeNumber(amount) * safeNumber(rateToBdt);
}

export function currencyRatesWithOverride(currency: string, rateToBdt: number): Record<string, number> {
  return { ...defaultCurrencyRates, [currency.toUpperCase()]: safeNumber(rateToBdt) };
}

export function formatBdt(amount: number, locale: "en" | "bn" = "bn"): string {
  return new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-BD", {
    maximumFractionDigits: 0,
  }).format(Math.round(Number.isFinite(amount) ? amount : 0)) + " ৳";
}

import {
  calculatorTaxModeTokens,
  calculatorTokens,
  type CalculatorTaxModeId,
  type PaymentScenarioId,
} from '@tokens/index'

export function calculateAnnuityMonthlyPayment(amount: number, months: number, annualRate: number) {
  const monthlyRate = annualRate / 12
  const factor =
    (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1)
  return amount * factor
}

/** Убывающий график: равные доли основного долга + проценты на остаток. */
export function calculateDecreasingSchedule(
  amount: number,
  months: number,
  annualRate: number,
): { first: number; last: number; total: number } {
  const monthlyRate = annualRate / 12
  const principal = amount / months
  let total = 0
  let first = 0
  for (let k = 0; k < months; k += 1) {
    const balance = amount - principal * k
    const payment = principal + balance * monthlyRate
    total += payment
    if (k === 0) first = payment
  }
  const last = principal + principal * monthlyRate
  return { first, last, total }
}

export function monthlyPaymentForScenario(
  scenario: PaymentScenarioId,
  amount: number,
  months: number,
  annualRate: number,
): { primary: number; secondary?: number; label: 'equal' | 'range' | 'average' } {
  if (scenario === 'annuity') {
    return {
      primary: calculateAnnuityMonthlyPayment(amount, months, annualRate),
      label: 'equal',
    }
  }
  if (scenario === 'decreasing') {
    const { first, last } = calculateDecreasingSchedule(amount, months, annualRate)
    return { primary: first, secondary: last, label: 'range' }
  }
  const annuity = calculateAnnuityMonthlyPayment(amount, months, annualRate)
  return {
    primary: annuity * calculatorTokens.seasonalToAnnuityFactor,
    label: 'average',
  }
}

export function totalRepaymentForScenario(
  scenario: PaymentScenarioId,
  amount: number,
  months: number,
  annualRate: number,
): number {
  if (scenario === 'decreasing') {
    return calculateDecreasingSchedule(amount, months, annualRate).total
  }
  if (scenario === 'seasonal') {
    return monthlyPaymentForScenario(scenario, amount, months, annualRate).primary * months
  }
  return monthlyPaymentForScenario(scenario, amount, months, annualRate).primary * months
}

export function leaseInterestTotal(amount: number, totalRepayment: number) {
  return Math.max(0, totalRepayment - amount)
}

export function scaledTaxSavings(
  amount: number,
  leaseInterestTotalValue: number,
  taxMode: CalculatorTaxModeId,
) {
  const { vatDisplayFactor, profitTaxDisplayFactor } = calculatorTaxModeTokens[taxMode]
  const vatSavings =
    (amount * calculatorTokens.vatSavingsRate +
      leaseInterestTotalValue *
        calculatorTokens.vatSavingsRate *
        calculatorTokens.leaseFinanceVatFactor) *
    vatDisplayFactor
  const profitTaxSavings =
    calculatorTokens.profitTaxSavingsRate *
    (amount * calculatorTokens.profitTaxAssetShare + leaseInterestTotalValue) *
    profitTaxDisplayFactor
  return { vatSavings, profitTaxSavings }
}

export function costWithProgram(amount: number, leaseInterestTotalValue: number) {
  return amount * (1 - calculatorTokens.programDiscountShare) + leaseInterestTotalValue
}

export function totalProgramBenefitEstimate(vatSavings: number, profitTaxSavings: number) {
  return vatSavings + profitTaxSavings
}

export const calculatorTokens = {
  minAmount: 500_000,
  maxAmount: 30_000_000,
  minMonths: 6,
  maxMonths: 60,
  annualRate: 0.16,
  vatSavingsRate: 0.2,
  profitTaxSavingsRate: 0.2,
  /** Доля скидки по программе «до 15%» от стоимости предмета лизинга */
  programDiscountShare: 0.15,
  /** Доля базы по активу в упрощённой модели экономии на налоге на прибыль */
  profitTaxAssetShare: 0.5,
  /**
   * Доля процентов по договору, учитываемая в модели восстановимого НДС с финансовой части
   * (приближение для зависимости от срока/переплаты).
   */
  leaseFinanceVatFactor: 0.2,
  /**
   * Средний платёж для сезонного графика как доля от аннуитетного (упрощённая модель).
   */
  seasonalToAnnuityFactor: 0.92,
} as const

/** Множители для отображения налоговых выгод по режиму учёта (демо-модель). */
export const calculatorTaxModeTokens = {
  osn: { vatDisplayFactor: 1, profitTaxDisplayFactor: 1 },
  usn: { vatDisplayFactor: 0, profitTaxDisplayFactor: 0.75 },
} as const

export type CalculatorTaxModeId = keyof typeof calculatorTaxModeTokens

export type PaymentScenarioId = 'annuity' | 'decreasing' | 'seasonal'

import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { PartnerLogo, type PartnerLogoRepresentation } from '../PartnerLogo'
import {
  calculatorTokens,
  type CalculatorTaxModeId,
  type PaymentScenarioId,
} from '@tokens/index'
import {
  costWithProgram,
  leaseInterestTotal,
  monthlyPaymentForScenario,
  scaledTaxSavings,
  totalProgramBenefitEstimate,
  totalRepaymentForScenario,
} from './calculatorModel'
import styles from './LeasingPromoPage.module.css'

type VehicleCategory = 'light' | 'commercial' | 'special'

const heroFeatures = [
  { title: 'до 30 000 000 ₽', subtitle: 'Сумма', icon: IconRuble },
  { title: 'до 5 лет', subtitle: 'Срок', icon: IconCalendar },
  { title: 'от 0 до 49%', subtitle: 'Аванс', icon: IconPercent },
  { title: 'до 15% скидка', subtitle: 'От стоимости предмета лизинга', icon: IconDiscount },
] as const

const marketPains = [
  {
    pain: 'Долгое оформление',
    counter: 'Решение и договор — до 2 часов онлайн, без очередей и визита в офис.',
  },
  {
    pain: 'Непрозрачные условия',
    counter:
      'Все платежи в предложении: без скрытых комиссий, фиксируем ставку и график до подписания.',
  },
  {
    pain: 'Нет персонализации',
    counter: 'Менеджер подберёт транспорт под вашу задачу и поможет согласовать условия с дилером.',
  },
] as const

const useCases = [
  {
    title: 'Обновление личного авто',
    description:
      'Замена автомобиля для руководителя или владельца бизнеса без отвлечения от операционных задач.',
  },
  {
    title: 'Расширение автопарка',
    description:
      'Добавление машин для доставки, выезда к клиентам и роста числа точек контроля.',
  },
  {
    title: 'Замена сломанного рабочего авто',
    description:
      'Быстрое восстановление мобильности бизнеса, когда простой техники дороже платежа.',
  },
  {
    title: 'Нехватка собственных средств',
    description:
      'Сохранение оборотных средств: вкладываем в маркетинг и закупки, а не в единоразовую покупку авто.',
  },
] as const

type OfferCard =
  | { kind: 'text'; title: string; body: string }
  | {
      kind: 'media'
      title: string
      body: string
      imageSrc: string
      imageAlt: string
    }

const offerCards: OfferCard[] = [
  {
    kind: 'text',
    title: 'Полностью онлайн',
    body: 'Заявка, согласование условий и подписание договора — удалённо, без поездок в офис.',
  },
  {
    kind: 'text',
    title: 'Скидки от производителей',
    body: 'Подключаем партнёрские программы брендов и дилеров — выгода отражается в договоре.',
  },
  {
    kind: 'text',
    title: 'Спецпредложения для ИП: HAVAL и TANK',
    body: 'Отдельные комплектации и условия для индивидуальных предпринимателей на избранные модели.',
  },
  {
    kind: 'text',
    title: 'Интеграция с расчётным счётом в Точке',
    body: 'Платежи и контроль лимитов в привычном интерфейсе РКО — меньше ручных согласований.',
  },
  {
    kind: 'text',
    title: 'Минимум документов для клиентов Точки',
    body: 'Для старта заявки достаточно паспорта и карточки по счёту. Скоринг — около 5 минут.',
  },
  {
    kind: 'text',
    title: 'Скидка до 15% по программе',
    body: 'Показываем влияние программы на итоговую стоимость в калькуляторе до подписания.',
  },
  {
    kind: 'text',
    title: 'CARCADE и поддержка Минпромторга',
    body:
      'Льготный лизинг и госпрограммы на российскую технику — выгода до 35% по отдельным направлениям (условия уточняет менеджер).',
  },
  {
    kind: 'media',
    title: 'Оформление за 2 часа',
    body: 'Рассчитаем условия и подпишем договор без встречи в офисе',
    imageSrc: '/leasing-promo/watch.png',
    imageAlt: 'Иллюстрация: быстрые сроки оформления',
  },
  {
    kind: 'media',
    title: 'Персональный менеджер',
    body: 'Поможет подобрать транспорт под ваши задачи и договориться с дилером о цене',
    imageSrc: '/leasing-promo/manager.png',
    imageAlt: 'Иллюстрация: менеджер помогает с подбором авто',
  },
  {
    kind: 'text',
    title: 'Прозрачные условия',
    body:
      'Указываем в предложении все платежи без скрытых комиссий. Каско можно оплатить сразу или включить в платежи.',
  },
]

const vehicleTypes = [
  {
    title: 'Легковой автомобиль',
    description: 'LADA, HAVAL, TANK, EXEED, OMODA, JAECOO, Geely и другие бренды',
  },
  {
    title: 'Коммерческий транспорт',
    description: 'Пикапы, фургоны, микроавтобусы, тягачи, грузовики, самосвалы',
  },
]

const processSteps = [
  {
    title: 'Оставьте заявку',
    subtitle: 'Партнёр рассмотрит её за 1 рабочий день',
  },
  {
    title: 'Обсудите детали',
    subtitle: 'Вам позвонит менеджер Т-Лизинга, чтобы согласовать условия',
  },
  {
    title: 'Подпишите договор',
    subtitle: 'Без визита в офис',
  },
  {
    title: 'Получите авто',
    subtitle: 'В дилерском центре',
  },
] as const

const vehicleTabs: { id: VehicleCategory; label: string }[] = [
  { id: 'light', label: 'Легковой' },
  { id: 'commercial', label: 'Коммерческий' },
  { id: 'special', label: 'Спецтехника' },
]

const taxModeTabs: { id: CalculatorTaxModeId; label: string; hint: string }[] = [
  { id: 'osn', label: 'ОСНО', hint: 'Показываем экономию на НДС и налоге на прибыль.' },
  { id: 'usn', label: 'УСН', hint: 'Модель выгоды упрощена: акцент на налоге на прибыль, НДС не учитываем.' },
]

const paymentScenarios: { id: PaymentScenarioId; label: string; hint: string }[] = [
  { id: 'annuity', label: 'Аннуитет', hint: 'Равные платежи на весь срок.' },
  { id: 'decreasing', label: 'Убывающий', hint: 'Доля основного долга равномерно, проценты на остаток — платёж снижается.' },
  { id: 'seasonal', label: 'Сезонный', hint: 'Упрощённая модель: средний платёж ниже базового аннуитета.' },
]

type SocialProofPartner = {
  name: string
  logo: PartnerLogoRepresentation
}

const socialProof: SocialProofPartner[] = [
  { name: 'ЛогистикПлюс', logo: {} },
  { name: 'ГрузТранс', logo: {} },
  { name: 'СибАвтоСервис', logo: {} },
  { name: 'ФермерПро', logo: {} },
]

const faqItems = [
  {
    q: 'Это окончательное предложение?',
    a: 'Нет. Калькулятор даёт предварительную оценку для планирования. Итоговые условия фиксируются после проверки и одобрения заявки.',
  },
  {
    q: 'Какие документы понадобятся?',
    a: 'Для клиентов Точки на старте достаточно паспорта и карточки по счёту. Полный пакет согласуем до подписания.',
  },
  {
    q: 'Можно ли досрочный выкуп или замену авто?',
    a: 'Да, варианты прописываются в договоре. Уточните сценарий менеджеру — подберём график под задачу.',
  },
  {
    q: 'Что входит в «до 15%» и «до 35%»?',
    a: 'Это верхние ориентиры по программам партнёров и господдержки. Точная скидка зависит от модели, производителя и программы — отразим в персональном предложении.',
  },
  {
    q: 'Как быстро получить ответ?',
    a: 'Скоринг занимает около 5 минут. Решение по заявке — до одного рабочего дня у партнёра, оформление — от 2 часов после согласования.',
  },
] as const

const calcWizardSteps = [
  'Тип транспорта',
  'Сумма',
  'Срок',
  'Режим и график',
] as const

function formatCurrency(value: number) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatCurrencyDetailed(value: number) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function publicAsset(path: string) {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/')
  return `${base}${path.replace(/^\/+/, '')}`
}

function formatMonthsLabel(months: number) {
  const mod10 = months % 10
  const mod100 = months % 100
  if (mod10 === 1 && mod100 !== 11) {
    return `${months} месяц`
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
    return `${months} месяца`
  }
  return `${months} месяцев`
}

type FormErrors = Partial<Record<'name' | 'phone' | 'company' | 'consent', string>>

export function LeasingPromoPage() {
  const [calcStep, setCalcStep] = useState(1)
  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory>('light')
  const [amount, setAmount] = useState(3_000_000)
  const [months, setMonths] = useState(36)
  const [taxMode, setTaxMode] = useState<CalculatorTaxModeId>('osn')
  const [paymentScenario, setPaymentScenario] = useState<PaymentScenarioId>('annuity')

  const [formName, setFormName] = useState('')
  const [formPhone, setFormPhone] = useState('')
  const [formCompany, setFormCompany] = useState('')
  const [formComment, setFormComment] = useState('')
  const [formConsent, setFormConsent] = useState(false)
  const [formErrors, setFormErrors] = useState<FormErrors>({})
  const [formSubmitted, setFormSubmitted] = useState(false)

  const effectiveScenario: PaymentScenarioId = calcStep >= 4 ? paymentScenario : 'annuity'
  const effectiveTax: CalculatorTaxModeId = calcStep >= 4 ? taxMode : 'osn'

  const totalRepayment = useMemo(
    () =>
      totalRepaymentForScenario(
        effectiveScenario,
        amount,
        months,
        calculatorTokens.annualRate,
      ),
    [effectiveScenario, amount, months],
  )

  const interestTotal = useMemo(
    () => leaseInterestTotal(amount, totalRepayment),
    [amount, totalRepayment],
  )

  const monthlyBreakdown = useMemo(
    () =>
      monthlyPaymentForScenario(
        effectiveScenario,
        amount,
        months,
        calculatorTokens.annualRate,
      ),
    [effectiveScenario, amount, months],
  )

  const { vatSavings, profitTaxSavings } = useMemo(
    () => scaledTaxSavings(amount, interestTotal, effectiveTax),
    [amount, interestTotal, effectiveTax],
  )

  const programCost = useMemo(
    () => costWithProgram(amount, interestTotal),
    [amount, interestTotal],
  )

  const totalBenefit = useMemo(
    () => totalProgramBenefitEstimate(vatSavings, profitTaxSavings),
    [vatSavings, profitTaxSavings],
  )

  const monthlyRatePercent = (calculatorTokens.annualRate / 12) * 100
  const commissionLabel = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(monthlyRatePercent)

  const paymentHeading =
    effectiveScenario === 'decreasing'
      ? 'Платежи по графику'
      : effectiveScenario === 'seasonal'
        ? 'Средний платёж'
        : 'Ежемесячный платёж'

  const paymentNote =
    calcStep < 4 ? 'Ориентир по аннуитету до выбора сценария и режима налогообложения.' : undefined

  function goCalcNext() {
    setCalcStep((s) => Math.min(4, s + 1))
  }

  function goCalcBack() {
    setCalcStep((s) => Math.max(1, s - 1))
  }

  function onSubmitForm(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    const next: FormErrors = {}
    const name = formName.trim()
    const company = formCompany.trim()
    const digits = formPhone.replace(/\D/g, '')
    if (name.length < 2) next.name = 'Введите имя или ФИО (от 2 символов).'
    if (digits.length < 10) next.phone = 'Введите телефон: не менее 10 цифр.'
    if (company.length < 2) next.company = 'Укажите компанию или ИП (от 2 символов).'
    if (!formConsent) next.consent = 'Нужно согласие на обработку данных для заявки.'
    setFormErrors(next)
    if (Object.keys(next).length > 0) return
    setFormSubmitted(true)
  }

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.topbar__inner}>
          <Link className={styles.topbar__logoLink} to="/" aria-label="Точка Банк, на главную">
            <img
              className={styles.topbar__logoImg}
              src={publicAsset('/leasing-promo/logo-tochka.svg')}
              alt=""
              width={73}
              height={34}
            />
          </Link>
          <nav className={styles.topbar__nav} aria-label="Основная навигация">
            <a className={styles.topbar__link} href="#leasing-hero-title">
              Лизинг
            </a>
            <a className={styles.topbar__link} href="#calculator">
              Калькулятор
            </a>
            <a className={styles.topbar__link} href="#faq-title">
              Вопросы
            </a>
            <a className={styles.topbar__link} href="#application">
              Заявка
            </a>
          </nav>
          <div className={styles.topbar__user}>
            <div className={styles.topbar__profile}>
              <div className={styles.topbar__avatar} aria-hidden="true">
                НО
              </div>
              <div className={styles.topbar__nameRow}>
                <span className={styles.topbar__name}>Носковец О.Н., ИП</span>
                <IconChevronDown className={styles.topbar__chevron} aria-hidden />
              </div>
            </div>
            <div className={styles.topbar__actions} role="toolbar" aria-label="Сервисные действия">
              <button type="button" className={styles.topbar__iconBtn} aria-label="Уведомления">
                <span className={styles.topbar__bellWrap}>
                  <IconBell />
                  <span className={styles.topbar__notifyDot} aria-hidden />
                </span>
              </button>
              <button type="button" className={styles.topbar__iconBtn} aria-label="Подарки и акции">
                <IconGift />
              </button>
              <button type="button" className={styles.topbar__iconBtn} aria-label="Настройки">
                <IconGear />
              </button>
              <button type="button" className={styles.topbar__iconBtn} aria-label="Выйти">
                <IconLogout />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className={styles.content}>
        <section
          className={`${styles.hero} ${styles.sectionAnchor}`}
          id="leasing-hero"
          aria-labelledby="leasing-hero-title"
        >
          <button className={styles.backButton} type="button" aria-label="Назад">
            <IconArrowLeft aria-hidden />
          </button>
          <h1 className={styles.hero__title} id="leasing-hero-title">
            Лизинг авто для бизнеса
          </h1>
          <p className={styles.hero__subtitle}>
            Оформление за 2 часа онлайн, прозрачные условия и персональный подбор под ваш сценарий —
            от личного авто до расширения автопарка.
          </p>
          <div className={styles.hero__actions}>
            <a className={styles.primaryCta} href="#calculator">
              Рассчитать условия
            </a>
            <a className={styles.secondaryCta} href="#application">
              Оставить заявку
            </a>
          </div>
          <ul className={styles.featureList}>
            {heroFeatures.map((item) => (
              <li className={styles.featureList__row} key={item.title}>
                <span className={styles.featureList__icon} aria-hidden>
                  <item.icon />
                </span>
                <div className={styles.featureList__text}>
                  <span className={styles.featureList__title}>{item.title}</span>
                  <span className={styles.featureList__subtitle}>{item.subtitle}</span>
                </div>
              </li>
            ))}
            <li className={styles.featureList__row}>
              <span className={styles.featureList__icon} aria-hidden>
                <span className={styles.partnerMark}>Т</span>
              </span>
              <div className={styles.featureList__text}>
                <span className={styles.featureList__title}>Т-Лизинг</span>
                <span className={styles.featureList__subtitle}>Партнёр</span>
              </div>
              <button
                type="button"
                className={styles.iconGhost}
                title="Информация о партнёре"
                aria-label="Информация о партнёре Т-Лизинг"
              >
                <IconHelp />
              </button>
            </li>
          </ul>
        </section>

        <section className={`${styles.section} ${styles.sectionAnchor}`} aria-labelledby="pains-title">
          <h2 className={styles.section__titleLg} id="pains-title">
            Знакомые сложности — понятные ответы
          </h2>
          <div className={styles.painGrid}>
            {marketPains.map((item) => (
              <article className={styles.painCard} key={item.pain}>
                <span className={styles.painCard__mark} aria-hidden>
                  ✓
                </span>
                <h3 className={styles.painCard__label}>{item.pain}</h3>
                <p className={styles.painCard__counter}>{item.counter}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="usecases-title">
          <h2 className={styles.section__titleLg} id="usecases-title">
            Когда лизинг особенно уместен
          </h2>
          <div className={styles.useCaseGrid}>
            {useCases.map((uc) => (
              <article className={styles.useCaseCard} key={uc.title}>
                <h3 className={styles.useCaseCard__title}>{uc.title}</h3>
                <p className={styles.useCaseCard__text}>{uc.description}</p>
              </article>
            ))}
          </div>
        </section>

        <div className={styles.ctaBand}>
          <p className={styles.ctaBand__text}>
            Подберите параметры в калькуляторе или сразу оставьте заявку — менеджер свяжется и
            уточнит детали.
          </p>
          <div className={styles.ctaBand__actions}>
            <a className={styles.primaryCta} href="#calculator">
              Перейти к расчёту
            </a>
            <a className={styles.secondaryCta} href="#application">
              Заполнить заявку
            </a>
          </div>
        </div>

        <section className={styles.section} aria-labelledby="offers-title">
          <h2 className={styles.section__titleLg} id="offers-title">
            Сильное предложение Точки и партнёров
          </h2>
          <p className={styles.offersNote}>
            Прозрачные условия, онлайн‑оформление, интеграция с РКО и программы производителей — в
            одном потоке до подписания.
          </p>
          <div className={styles.advGrid}>
            {offerCards.map((card) =>
              card.kind === 'text' ? (
                <article className={styles.advCard} key={card.title}>
                  <h3 className={styles.advCard__title}>{card.title}</h3>
                  <p className={styles.advCard__text}>{card.body}</p>
                </article>
              ) : (
                <article className={styles.advCardTall} key={card.title}>
                  <div className={styles.advCardTall__head}>
                    <h3 className={styles.advCard__title}>{card.title}</h3>
                    <p className={styles.advCard__text}>{card.body}</p>
                  </div>
                  <div className={styles.advCardTall__media}>
                    <img
                      className={styles.advCardTall__img}
                      src={publicAsset(card.imageSrc)}
                      alt={card.imageAlt}
                    />
                  </div>
                </article>
              ),
            )}
          </div>
        </section>

        <div className={styles.ctaBand}>
          <p className={styles.ctaBand__text}>Уже знаете сумму и срок? Сравните сценарии платежей.</p>
          <div className={styles.ctaBand__actions}>
            <a className={styles.primaryCta} href="#calculator">
              Открыть калькулятор
            </a>
          </div>
        </div>

        <section className={`${styles.section} ${styles.sectionAnchor}`} aria-labelledby="vehicles-title">
          <h2 className={styles.section__titleLg} id="vehicles-title">
            Что можно взять в лизинг
          </h2>
          <div className={styles.transportGrid}>
            {vehicleTypes.map((item) => (
              <article className={styles.transportCard} key={item.title}>
                <h3 className={styles.transportCard__title}>{item.title}</h3>
                <p className={styles.transportCard__text}>{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={`${styles.section} ${styles.sectionAnchor}`} id="calculator" aria-labelledby="calc-title">
          <div className={styles.calcIntro}>
            <h2 className={styles.calculatorSection__title} id="calc-title">
              Калькулятор лизинга
            </h2>
            <p className={styles.calculatorSection__intro}>
              Прогрессивный шаг: тип транспорта → сумма → срок → режим налогообложения и график
              платежей. Параметры в допусках до 30 млн ₽ и 6–60 месяцев; расчёт обновляется сразу.
            </p>
          </div>

          <ol className={styles.calcWizard__track} aria-label="Шаги калькулятора">
            {calcWizardSteps.map((label, i) => {
              const n = i + 1
              const active = calcStep === n
              return (
                <li
                  key={label}
                  className={`${styles.calcWizard__step} ${active ? styles.calcWizard__stepActive : ''}`}
                  aria-current={active ? 'step' : undefined}
                >
                  <span className={styles.calcWizard__stepNum}>{n}</span>
                  {label}
                </li>
              )
            })}
          </ol>

          <div className={styles.calcBody}>
            {calcStep >= 1 && (
              <div className={styles.calcWizard__panel}>
                <div className={styles.chipRow} role="tablist" aria-label="Тип транспорта">
                  {vehicleTabs.map((tab) => {
                    const selected = vehicleCategory === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        className={selected ? styles.chip : styles.chipMuted}
                        onClick={() => setVehicleCategory(tab.id)}
                      >
                        {tab.label}
                      </button>
                    )
                  })}
                </div>
                {calcStep === 1 && (
                  <div className={styles.calcWizard__nav}>
                    <button type="button" className={styles.primaryCta} onClick={goCalcNext}>
                      Далее: сумма
                    </button>
                  </div>
                )}
              </div>
            )}

            {calcStep >= 2 && (
              <div className={styles.calcWizard__panel}>
                <div className={styles.sliderPanel}>
                  <div className={styles.sliderPanel__head}>
                    <div className={styles.sliderPanel__labelRow}>
                      <span className={styles.sliderPanel__label}>Сумма</span>
                      <button
                        type="button"
                        className={styles.iconGhostSm}
                        title="Справка по сумме лизинга"
                        aria-label="Справка по сумме лизинга"
                      >
                        <IconHelpSm />
                      </button>
                    </div>
                    <p className={styles.sliderPanel__value}>{formatCurrency(amount)}</p>
                  </div>
                  <div className={styles.sliderPanel__controls}>
                    <label className={styles.rangeLabel} htmlFor="calc-amount">
                      <span className={styles.visuallyHidden}>Сумма лизинга</span>
                      <input
                        id="calc-amount"
                        className={styles.range}
                        type="range"
                        min={calculatorTokens.minAmount}
                        max={calculatorTokens.maxAmount}
                        step={100_000}
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value))}
                      />
                    </label>
                    <div className={styles.rangeLegend}>
                      <span>от {formatCurrency(calculatorTokens.minAmount)}</span>
                      <span>до {formatCurrency(calculatorTokens.maxAmount)}</span>
                    </div>
                  </div>
                </div>
                {calcStep === 2 && (
                  <div className={styles.calcWizard__nav}>
                    <button type="button" className={styles.secondaryCta} onClick={goCalcBack}>
                      Назад
                    </button>
                    <button type="button" className={styles.primaryCta} onClick={goCalcNext}>
                      Далее: срок
                    </button>
                  </div>
                )}
              </div>
            )}

            {calcStep >= 3 && (
              <div className={styles.calcWizard__panel}>
                <div className={styles.sliderPanel}>
                  <div className={styles.sliderPanel__head}>
                    <div className={styles.sliderPanel__labelRow}>
                      <span className={styles.sliderPanel__label}>Срок</span>
                      <button
                        type="button"
                        className={styles.iconGhostSm}
                        title="Справка по сроку лизинга"
                        aria-label="Справка по сроку лизинга"
                      >
                        <IconHelpSm />
                      </button>
                    </div>
                    <p className={styles.sliderPanel__value}>{formatMonthsLabel(months)}</p>
                  </div>
                  <div className={styles.sliderPanel__controls}>
                    <label className={styles.rangeLabel} htmlFor="calc-months">
                      <span className={styles.visuallyHidden}>Срок лизинга в месяцах</span>
                      <input
                        id="calc-months"
                        className={styles.range}
                        type="range"
                        min={calculatorTokens.minMonths}
                        max={calculatorTokens.maxMonths}
                        step={1}
                        value={months}
                        onChange={(e) => setMonths(Number(e.target.value))}
                      />
                    </label>
                    <div className={styles.rangeLegend}>
                      <span>от {calculatorTokens.minMonths} мес.</span>
                      <span>до {calculatorTokens.maxMonths} мес.</span>
                    </div>
                  </div>
                </div>
                {calcStep === 3 && (
                  <div className={styles.calcWizard__nav}>
                    <button type="button" className={styles.secondaryCta} onClick={goCalcBack}>
                      Назад
                    </button>
                    <button type="button" className={styles.primaryCta} onClick={goCalcNext}>
                      Далее: налоги и график
                    </button>
                  </div>
                )}
              </div>
            )}

            {calcStep >= 4 && (
              <div className={styles.calcWizard__panel}>
                <p className={styles.hintText}>Выбранный тип транспорта: {vehicleTabs.find((t) => t.id === vehicleCategory)?.label}.</p>
                <div className={styles.chipRow} role="group" aria-label="Режим налогообложения">
                  {taxModeTabs.map((tab) => {
                    const selected = taxMode === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        className={selected ? styles.chip : styles.chipMuted}
                        title={tab.hint}
                        onClick={() => setTaxMode(tab.id)}
                      >
                        {tab.label}
                      </button>
                    )
                  })}
                </div>
                <p className={styles.hintText}>{taxModeTabs.find((t) => t.id === taxMode)?.hint}</p>
                <div className={styles.chipRow} role="group" aria-label="Сценарий платежей">
                  {paymentScenarios.map((s) => {
                    const selected = paymentScenario === s.id
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className={selected ? styles.chip : styles.chipMuted}
                        title={s.hint}
                        onClick={() => setPaymentScenario(s.id)}
                      >
                        {s.label}
                      </button>
                    )
                  })}
                </div>
                <p className={styles.hintText}>{paymentScenarios.find((s) => s.id === paymentScenario)?.hint}</p>
                <div className={styles.calcWizard__nav}>
                  <button type="button" className={styles.secondaryCta} onClick={goCalcBack}>
                    Назад
                  </button>
                </div>
              </div>
            )}

            <aside className={styles.summaryCard} aria-label="Результат расчёта">
              <div className={styles.summaryRow}>
                <span className={styles.summaryRow__label}>{paymentHeading}</span>
                <span className={styles.summaryRow__value}>
                  {monthlyBreakdown.label === 'range' && monthlyBreakdown.secondary !== undefined ? (
                    <>
                      {formatCurrencyDetailed(monthlyBreakdown.primary)}
                      <span className={styles.summaryRow__sub}>
                        … до {formatCurrencyDetailed(monthlyBreakdown.secondary)} в последний месяц
                      </span>
                    </>
                  ) : (
                    formatCurrencyDetailed(monthlyBreakdown.primary)
                  )}
                </span>
              </div>
              {paymentNote ? <p className={styles.hintText}>{paymentNote}</p> : null}
              <div className={styles.summaryRow}>
                <span className={styles.summaryRow__labelInline}>
                  Ставка
                  <button
                    type="button"
                    className={styles.iconGhostSm}
                    title="Процентная ставка в месяц по базовой годовой модели калькулятора"
                    aria-label="Процентная ставка в месяц по базовой годовой модели калькулятора"
                  >
                    <IconHelpSm />
                  </button>
                </span>
                <span className={styles.summaryRow__value}>{commissionLabel}% в месяц</span>
              </div>
              <div className={styles.summaryDivider} />
              <div className={`${styles.summaryRow} ${styles.summaryRow_total}`}>
                <span className={styles.summaryRow__totalLabel}>Итого выплат</span>
                <span className={styles.summaryRow__totalValue}>
                  {formatCurrencyDetailed(totalRepayment)}
                </span>
              </div>
            </aside>

            <div className={styles.calcExtras} aria-label="Дополнительные показатели расчёта">
              <article className={styles.metric}>
                <span className={styles.metric__label}>Экономия на НДС (модель)</span>
                <strong className={styles.metric__value}>{formatCurrency(vatSavings)}</strong>
              </article>
              <article className={styles.metric}>
                <span className={styles.metric__label}>
                  Экономия налога
                  <br />
                  на прибыль
                </span>
                <strong className={styles.metric__value}>{formatCurrency(profitTaxSavings)}</strong>
              </article>
              <article className={`${styles.metric} ${styles.metricHighlight}`}>
                <span className={styles.metric__label}>Суммарная выгода (оценка)</span>
                <strong className={styles.metric__value}>{formatCurrency(totalBenefit)}</strong>
              </article>
              <article className={styles.metric}>
                <span className={styles.metric__label}>
                  Стоимость с программой
                  <br />
                  до 15%
                </span>
                <strong className={styles.metric__value}>{formatCurrency(programCost)}</strong>
              </article>
            </div>
            <p className={styles.disclaimer}>
              Демо‑модель для планирования. На УСН блок НДС может не применяться — множители заданы в
              токенах калькулятора.
            </p>
          </div>
        </section>

        <div className={styles.ctaBand}>
          <p className={styles.ctaBand__text}>Готовы обсудить персональные условия по телефону?</p>
          <div className={styles.ctaBand__actions}>
            <a className={styles.primaryCta} href="#application">
              Оставить контакты
            </a>
          </div>
        </div>

        <section className={styles.section} aria-labelledby="process-title">
          <h2 className={styles.section__titleMdPad} id="process-title">
            Как оформить
          </h2>
          <ol className={styles.stepsList}>
            {processSteps.map((step, index) => (
              <li className={styles.stepRow} key={step.title}>
                <span className={styles.stepRow__badge} aria-hidden>
                  {index + 1}
                </span>
                <div className={styles.stepRow__content}>
                  <h3 className={styles.stepRow__title}>{step.title}</h3>
                  <p className={styles.stepRow__subtitle}>{step.subtitle}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.section} aria-labelledby="social-title">
          <h2 className={styles.section__titleLg} id="social-title">
            Компании, которые уже оформили лизинг
          </h2>
          <div className={styles.partnerGrid}>
            {socialProof.map((partner) => (
              <article className={styles.partnerCard} key={partner.name}>
                <PartnerLogo name={partner.name} representation={partner.logo} />
                <p className={styles.partnerCard__name}>{partner.name}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={`${styles.section} ${styles.sectionAnchor}`} aria-labelledby="faq-title">
          <h2 className={styles.section__titleLg} id="faq-title">
            Вопросы до заявки
          </h2>
          <ul className={styles.faqList}>
            {faqItems.map((item) => (
              <li className={styles.faqItem} key={item.q}>
                <details>
                  <summary>{item.q}</summary>
                  <p className={styles.faqAnswer}>{item.a}</p>
                </details>
              </li>
            ))}
          </ul>
        </section>

        <section
          className={`${styles.formSection} ${styles.sectionAnchor}`}
          id="application"
          aria-labelledby="form-title"
        >
          <h2 className={styles.section__titleLg} id="form-title">
            Заявка на консультацию
          </h2>
          <p className={styles.calculatorSection__intro}>
            Минимальные поля для связи. После отправки покажем подтверждение; интеграция с CRM на
            этом этапе не требуется.
          </p>
          {formSubmitted ? (
            <div className={styles.formSuccess} role="status" aria-live="polite">
              <h3 className={styles.formSuccess__title}>Заявка отправлена</h3>
              <p className={styles.formSuccess__text}>
                Спасибо! Менеджер свяжется с вами в рабочее время. Параметры расчёта:{' '}
                {vehicleTabs.find((t) => t.id === vehicleCategory)?.label}, {formatCurrency(amount)},{' '}
                {formatMonthsLabel(months)}, сценарий «{paymentScenarios.find((s) => s.id === paymentScenario)?.label}
                », режим {taxModeTabs.find((t) => t.id === taxMode)?.label}.
              </p>
            </div>
          ) : (
            <form className={styles.form} onSubmit={onSubmitForm} noValidate>
              <div className={styles.formField}>
                <label className={styles.formLabel} htmlFor="lead-name">
                  Имя или ФИО <span aria-hidden>*</span>
                </label>
                <input
                  id="lead-name"
                  className={styles.formInput}
                  name="name"
                  autoComplete="name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  aria-invalid={Boolean(formErrors.name)}
                  aria-describedby={formErrors.name ? 'lead-name-err' : undefined}
                />
                {formErrors.name ? (
                  <p className={styles.formError} id="lead-name-err">
                    {formErrors.name}
                  </p>
                ) : null}
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel} htmlFor="lead-phone">
                  Телефон <span aria-hidden>*</span>
                </label>
                <input
                  id="lead-phone"
                  className={styles.formInput}
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  aria-invalid={Boolean(formErrors.phone)}
                  aria-describedby={formErrors.phone ? 'lead-phone-err' : undefined}
                />
                {formErrors.phone ? (
                  <p className={styles.formError} id="lead-phone-err">
                    {formErrors.phone}
                  </p>
                ) : null}
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel} htmlFor="lead-company">
                  Компания или ИП <span aria-hidden>*</span>
                </label>
                <input
                  id="lead-company"
                  className={styles.formInput}
                  name="company"
                  autoComplete="organization"
                  value={formCompany}
                  onChange={(e) => setFormCompany(e.target.value)}
                  aria-invalid={Boolean(formErrors.company)}
                  aria-describedby={formErrors.company ? 'lead-company-err' : undefined}
                />
                {formErrors.company ? (
                  <p className={styles.formError} id="lead-company-err">
                    {formErrors.company}
                  </p>
                ) : null}
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel} htmlFor="lead-comment">
                  Комментарий
                </label>
                <textarea
                  id="lead-comment"
                  className={styles.formTextarea}
                  name="comment"
                  rows={3}
                  value={formComment}
                  onChange={(e) => setFormComment(e.target.value)}
                />
              </div>
              <div className={styles.formField}>
                <label className={styles.formCheckboxRow}>
                  <input
                    type="checkbox"
                    checked={formConsent}
                    onChange={(e) => setFormConsent(e.target.checked)}
                    aria-invalid={Boolean(formErrors.consent)}
                    aria-describedby={formErrors.consent ? 'lead-consent-err' : undefined}
                  />
                  <span className={styles.formLabel}>
                    Согласен(на) на обработку персональных данных для обратной связи по заявке{' '}
                    <span aria-hidden>*</span>
                  </span>
                </label>
                {formErrors.consent ? (
                  <p className={styles.formError} id="lead-consent-err">
                    {formErrors.consent}
                  </p>
                ) : null}
              </div>
              <button type="submit" className={styles.primaryCta}>
                Отправить заявку
              </button>
            </form>
          )}
        </section>
      </div>

      <div className={styles.stickyBar}>
        <p className={styles.stickyBar__text}>Дальше — выбор условий или заявка менеджеру</p>
        <a className={`${styles.stickyBar__button} ${styles.stickyBar__anchor}`} href="#application">
          Заполнить заявку
        </a>
      </div>
    </main>
  )
}

function IconArrowLeft({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M15 6L9 12L15 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconRuble() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path
        d="M9 8H6M9 15H6M9 11.5H6M9 11.5C12 11.5 14 10.5 14 8.5C14 6.5 12 5.5 9 5.5H9V14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function IconCalendar() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="4" y="6" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M8 4V8M16 4V8M4 10H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function IconPercent() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="7" cy="8" r="2" stroke="currentColor" strokeWidth="2" />
      <circle cx="17" cy="16" r="2" stroke="currentColor" strokeWidth="2" />
      <path d="M6 18L18 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function IconDiscount() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M9 9L15 15M10 6L6 10L14 18L18 14L10 6Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="8.5" cy="8.5" r="1" fill="currentColor" />
    </svg>
  )
}

function IconHelp() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 16V15.5C12 14 13 13.5 14 12.5C14.8284 11.6716 15 11 15 10C15 8.34315 13.6569 7 12 7C10.3431 7 9 8.34315 9 10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="12" cy="17.5" r="0.75" fill="currentColor" />
    </svg>
  )
}

function IconHelpSm() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 16V15.5C12 14 13 13.5 14 12.5C14.8284 11.6716 15 11 15 10C15 8.34315 13.6569 7 12 7C10.3431 7 9 8.34315 9 10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="12" cy="17.5" r="0.75" fill="currentColor" />
    </svg>
  )
}

function IconChevronDown({ className }: { className?: string }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M7 10L12 15L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function IconBell() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 5C9.5 5 8 7 8 10V14L6 16H18L16 14V10C16 7 14.5 5 12 5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M10 18C10 19 11 20 12 20C13 20 14 19 14 18" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

function IconGift() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="10" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M12 10V21" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 10H9C7.5 10 6.5 9 6.5 7.5C6.5 6 7.5 5 9 5C11 5 12 7 12 7C12 7 13 5 15 5C16.5 5 17.5 6 17.5 7.5C17.5 9 16.5 10 15 10H12Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconGear() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M12 1V3.5M12 20.5V23M4.22 4.22L5.99 5.99M18.01 18.01L19.78 19.78M1 12H3.5M20.5 12H23M4.22 19.78L5.99 18.01M18.01 5.99L19.78 4.22"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function IconLogout() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M10 7V5C10 3.89543 10.8954 3 12 3H18C19.1046 3 20 3.89543 20 5V19C20 20.1046 19.1046 21 18 21H12C10.8954 21 10 20.1046 10 19V17"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M14 12H4M4 12L7 9M4 12L7 15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

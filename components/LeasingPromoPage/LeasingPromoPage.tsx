import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PartnerLogo, type PartnerLogoRepresentation } from '../PartnerLogo'
import { calculatorTokens } from '@tokens/index'
import styles from './LeasingPromoPage.module.css'

type VehicleCategory = 'light' | 'commercial' | 'special'

const heroFeatures = [
  { title: 'до 30 000 000 ₽', subtitle: 'Сумма', icon: IconRuble },
  { title: 'до 5 лет', subtitle: 'Срок', icon: IconCalendar },
  { title: 'от 0 до 49%', subtitle: 'Аванс', icon: IconPercent },
  { title: 'до 15% скидка', subtitle: 'От стоимости предмета лизинга', icon: IconDiscount },
] as const

const advantageCards = [
  {
    kind: 'text' as const,
    title: 'Прозрачные условия',
    body:
      'Указываем в предложении все платежи без скрытых комиссий. Каско можно оплатить сразу или включить в платежи.',
  },
  {
    kind: 'text' as const,
    title: 'Без лишних документов',
    body: 'Для клиентов Точки для оформления заявки достаточно паспорта и карточки по счёту. Скоринг занимает около 5 минут.',
  },
  {
    kind: 'media' as const,
    title: 'Оформление за 2 часа',
    body: 'Рассчитаем условия и подпишем договор без встречи в офисе',
    imageSrc: '/leasing-promo/watch.png',
    imageAlt: 'Иллюстрация: быстрые сроки оформления',
  },
  {
    kind: 'media' as const,
    title: 'Персональный менеджер',
    body: 'Поможет подобрать транспорт под ваши задачи и договориться с дилером о цене',
    imageSrc: '/leasing-promo/manager.png',
    imageAlt: 'Иллюстрация: менеджер помогает с подбором авто',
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
    subtitle: 'Без визита в офис',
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

function calculateMonthlyPayment(amount: number, months: number) {
  const monthlyRate = calculatorTokens.annualRate / 12
  const annuityFactor =
    (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1)
  return amount * annuityFactor
}

export function LeasingPromoPage() {
  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory>('light')
  const [amount, setAmount] = useState(3_000_000)
  const [months, setMonths] = useState(36)

  const monthlyPayment = useMemo(() => calculateMonthlyPayment(amount, months), [amount, months])

  const totalRepayment = useMemo(() => monthlyPayment * months, [monthlyPayment, months])

  const leaseInterestTotal = useMemo(
    () => Math.max(0, totalRepayment - amount),
    [totalRepayment, amount],
  )

  const vatSavings = useMemo(
    () =>
      amount * calculatorTokens.vatSavingsRate +
      leaseInterestTotal *
        calculatorTokens.vatSavingsRate *
        calculatorTokens.leaseFinanceVatFactor,
    [amount, leaseInterestTotal],
  )

  const profitTaxSavings = useMemo(
    () =>
      calculatorTokens.profitTaxSavingsRate *
      (amount * calculatorTokens.profitTaxAssetShare + leaseInterestTotal),
    [amount, leaseInterestTotal],
  )

  const costWithProgram = useMemo(
    () =>
      amount * (1 - calculatorTokens.programDiscountShare) + leaseInterestTotal,
    [amount, leaseInterestTotal],
  )
  const monthlyRatePercent = (calculatorTokens.annualRate / 12) * 100
  const commissionLabel = new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(monthlyRatePercent)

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
            <a className={styles.topbar__link} href="#">
              Главная
            </a>
            <a className={styles.topbar__link} href="#">
              Платежи
            </a>
            <a className={styles.topbar__link} href="#">
              Сервисы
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
        <section className={styles.hero} aria-labelledby="leasing-hero-title">
          <button className={styles.backButton} type="button" aria-label="Назад">
            <IconArrowLeft aria-hidden />
          </button>
          <h1 className={styles.hero__title} id="leasing-hero-title">
            Лизинг авто для бизнеса
          </h1>
          <p className={styles.hero__subtitle}>
            Быстрое оформление для опытного бизнеса: решение за 2 часа, прозрачные условия и сценарии
            под ваш запрос.
          </p>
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

        <section className={styles.section} aria-labelledby="advantages-title">
          <h2 className={styles.section__titleLg} id="advantages-title">
            Делаем лизинг удобным
          </h2>
          <div className={styles.advGrid}>
            {advantageCards.map((card) =>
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

        <section className={styles.section} aria-labelledby="vehicles-title">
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

        <section className={styles.section} id="calculator" aria-labelledby="calc-title">
          <div className={styles.calcIntro}>
            <h2 className={styles.calculatorSection__title} id="calc-title">
              Выберите условия
            </h2>
            <p className={styles.calculatorSection__intro}>
              Предварительный расчёт без обязательств: подставьте сумму и срок — покажем платёж и итог до
              подписания.
            </p>
          </div>

          <div className={styles.calcBody}>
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

            <aside className={styles.summaryCard} aria-label="Результат расчёта">
              <div className={styles.summaryRow}>
                <span className={styles.summaryRow__label}>Ежемесячный платёж</span>
                <span className={styles.summaryRow__value}>{formatCurrencyDetailed(monthlyPayment)}</span>
              </div>
              <div className={styles.summaryRow}>
                <span className={styles.summaryRow__labelInline}>
                  Комиссия
                  <button
                    type="button"
                    className={styles.iconGhostSm}
                    title="Процентная ставка в месяц по базовой годовой модели калькулятора"
                    aria-label="Процентная ставка в месяц по базовой годовой модели калькулятора"
                  >
                    <IconHelpSm />
                  </button>
                </span>
                <span className={styles.summaryRow__value}>
                  {commissionLabel}% в месяц
                </span>
              </div>
              <div className={styles.summaryDivider} />
              <div className={`${styles.summaryRow} ${styles.summaryRow_total}`}>
                <span className={styles.summaryRow__totalLabel}>Итог</span>
                <span className={styles.summaryRow__totalValue}>
                  {formatCurrencyDetailed(totalRepayment)}
                </span>
              </div>
            </aside>

            <div className={styles.calcExtras} aria-label="Дополнительные показатели расчёта">
              <article className={styles.metric}>
                <span className={styles.metric__label}>Экономия на НДС</span>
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
              <article className={styles.metric}>
                <span className={styles.metric__label}>
                  Стоимость с программой
                  <br />
                  до 15%
                </span>
                <strong className={styles.metric__value}>{formatCurrency(costWithProgram)}</strong>
              </article>
            </div>
          </div>
        </section>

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
      </div>

      <div className={styles.stickyBar}>
        <p className={styles.stickyBar__text}>Дальше предложим выбрать условия</p>
        <button type="button" className={styles.stickyBar__button}>
          Заполнить заявку
        </button>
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
      <path d="M14 12H4M4 12L7 9M4 12L7 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

import {
  Brain,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  XCircle,
} from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { LEARNING_ANALYTICS_TRANSLATIONS } from '../../i18n/learningAnalyticsTranslations'
import type { StudentAnalyticsSnapshot } from '../../types/learningAnalytics'

interface AnalyticsOverviewCardsProps {
  overview: StudentAnalyticsSnapshot['overview']
}

export function AnalyticsOverviewCards({
  overview,
}: AnalyticsOverviewCardsProps) {
  const { language } = useLanguage()
  const lat = LEARNING_ANALYTICS_TRANSLATIONS[language]
  const fmt = new Intl.NumberFormat(language)

  const cards = [
    {
      label: lat.overview.attempts,
      value: fmt.format(overview.totalAttempts),
      icon: ClipboardCheck,
      style: 'bg-royal-50 text-royal-600 ring-royal-100',
    },
    {
      label: lat.overview.conceptsAssessed,
      value: `${fmt.format(overview.conceptsAssessed)}/${fmt.format(overview.totalCatalogConcepts)}`,
      icon: Brain,
      style: 'bg-violet-soft-50 text-violet-soft-600 ring-violet-soft-100',
    },
    {
      label: lat.overview.correct,
      value: fmt.format(overview.correctCount),
      icon: CheckCircle2,
      style: 'bg-progress-50 text-progress-700 ring-progress-100',
    },
    {
      label: lat.overview.incorrect,
      value: fmt.format(overview.incorrectCount),
      icon: XCircle,
      style: 'bg-rose-50 text-rose-600 ring-rose-200',
    },
    {
      label: lat.overview.coverage,
      value: `${fmt.format(overview.evidenceCoveragePercent)}%`,
      icon: Layers,
      style: 'bg-navy-900/8 text-navy-900 ring-slate-200',
    },
  ]

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map(({ label, value, icon: Icon, style }) => (
        <article
          key={label}
          className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-600">{label}</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900">
                {value}
              </p>
            </div>
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${style}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </article>
      ))}
    </section>
  )
}

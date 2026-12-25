import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  HelpCircle,
  Layers,
} from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { LGF_TRANSLATIONS } from '../../i18n/lgfTranslations'
import type { LgfOverviewMetrics } from '../../types/lgf'

interface LgfOverviewCardsProps {
  metrics: LgfOverviewMetrics
}

export function LgfOverviewCards({ metrics }: LgfOverviewCardsProps) {
  const { language } = useLanguage()
  const lt = LGF_TRANSLATIONS[language]

  const cards = [
    {
      label: lt.overview.assessed,
      sub: lt.overview.assessedSub,
      value: `${metrics.conceptsAssessed} / ${metrics.totalCatalogConcepts}`,
      icon: ClipboardList,
      iconStyle: 'bg-royal-50 text-royal-600 ring-royal-100',
    },
    {
      label: lt.overview.strong,
      sub: lt.overview.strongSub,
      value: String(metrics.strongEvidenceCount),
      icon: CheckCircle2,
      iconStyle: 'bg-progress-50 text-progress-700 ring-progress-100',
    },
    {
      label: lt.overview.needsPractice,
      sub: lt.overview.needsPracticeSub,
      value: String(metrics.needsPracticeCount),
      icon: AlertCircle,
      iconStyle: 'bg-violet-soft-50 text-violet-soft-600 ring-violet-soft-100',
    },
    {
      label: lt.overview.notAssessed,
      sub: lt.overview.notAssessedSub,
      value: String(metrics.notAssessedCount),
      icon: HelpCircle,
      iconStyle: 'bg-slate-100 text-slate-600 ring-slate-200',
    },
  ]

  return (
    <section className="space-y-4" aria-label={lt.overview.coverage}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, sub, value, icon: Icon, iconStyle }) => (
          <article
            key={label}
            className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] transition-colors hover:border-slate-300"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-600">{label}</p>
                <p className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900">
                  {value}
                </p>
              </div>
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${iconStyle}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-2.5 text-xs text-slate-500">{sub}</p>
          </article>
        ))}
      </div>

      {/* Overall Evidence Coverage Bar */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-progress-300">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-navy-900">
                {lt.overview.coverage}
              </p>
              <p className="text-xs text-slate-500">{lt.overview.coverageSub}</p>
            </div>
          </div>
          <span className="text-lg font-bold text-progress-700">
            {metrics.evidenceCoveragePercent}%
          </span>
        </div>

        <div
          className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-label={lt.overview.coverage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={metrics.evidenceCoveragePercent}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-royal-600 via-violet-soft-600 to-progress-500 transition-all duration-300"
            style={{ width: `${metrics.evidenceCoveragePercent}%` }}
          />
        </div>
      </div>
    </section>
  )
}

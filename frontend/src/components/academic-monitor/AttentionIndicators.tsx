import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { ACADEMIC_MONITOR_TRANSLATIONS } from '../../i18n/academicMonitorTranslations'
import type { AttentionIndicator } from '../../types/academicMonitor'

interface AttentionIndicatorsProps {
  indicators: AttentionIndicator[]
}

export function AttentionIndicators({ indicators }: AttentionIndicatorsProps) {
  const { language } = useLanguage()
  const mt = ACADEMIC_MONITOR_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="monitor-indicators-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-soft-50 text-violet-soft-600 ring-1 ring-inset ring-violet-soft-100">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="monitor-indicators-heading"
              className="text-lg font-bold tracking-tight text-navy-900"
            >
              {mt.indicators.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {mt.indicators.subtitle}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-violet-soft-100 bg-violet-soft-50 px-2.5 py-0.5 text-xs font-medium text-violet-soft-700">
          {mt.indicators.cautionBadge}
        </span>
      </div>

      {indicators.length === 0 ? (
        <div className="mt-5 flex items-start gap-3 rounded-lg border border-progress-100 bg-progress-50/70 p-4 text-sm text-slate-700">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-progress-700"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-navy-900">
              {mt.indicators.emptyTitle}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              {mt.indicators.emptyMessage}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {indicators.map((ind) => (
            <article
              key={ind.id}
              className="flex flex-col rounded-xl border border-slate-200/90 bg-slate-50/60 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-bold text-navy-900">
                  {ind.titleText[language]}
                </p>
                <span className="shrink-0 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                  {ind.evidenceSummary}
                </span>
              </div>

              <div className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-600">
                <p>
                  <strong className="font-semibold text-navy-900">
                    {mt.indicators.observedLabel}:
                  </strong>{' '}
                  {mt.indicators.observedTexts[ind.observedKey]}
                </p>
                <p>
                  <strong className="font-semibold text-navy-900">
                    {mt.indicators.reasonLabel}:
                  </strong>{' '}
                  {mt.indicators.reasonTexts[ind.reasonKey]}
                </p>
              </div>

              <div className="mt-auto pt-4">
                <Link
                  to={ind.actionPath}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-royal-600 transition-colors hover:border-royal-200 hover:bg-royal-50 hover:text-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
                >
                  <span>{mt.actions[ind.actionLabelKey]}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

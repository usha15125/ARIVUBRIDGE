import { ArrowRight, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { ACADEMIC_MONITOR_TRANSLATIONS } from '../../i18n/academicMonitorTranslations'
import type { MonitorRecommendation } from '../../types/academicMonitor'

interface PersonalisedRecommendationsProps {
  recommendations: MonitorRecommendation[]
}

export function PersonalisedRecommendations({
  recommendations,
}: PersonalisedRecommendationsProps) {
  const { language } = useLanguage()
  const mt = ACADEMIC_MONITOR_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="monitor-recs-heading"
      className="flex h-full flex-col rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-600 ring-1 ring-inset ring-royal-100">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="monitor-recs-heading"
              className="text-lg font-bold tracking-tight text-navy-900"
            >
              {mt.recommendations.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {mt.recommendations.subtitle}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-royal-100 bg-royal-50 px-2.5 py-0.5 text-[11px] font-semibold text-royal-700">
          {mt.recommendations.ruleBasedBadge}
        </span>
      </div>

      {recommendations.length === 0 ? (
        <p className="mt-5 text-sm text-slate-600">
          {mt.recommendations.emptyMessage}
        </p>
      ) : (
        <ul className="mt-5 space-y-3">
          {recommendations.map((rec) => (
            <li
              key={rec.id}
              className="flex flex-col gap-3 rounded-lg border border-slate-200/90 bg-slate-50/60 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <span className="inline-flex rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-navy-900">
                  {mt.recommendations.kindLabels[rec.kind]}
                </span>
                <p className="mt-1.5 text-sm font-semibold text-navy-900">
                  {rec.conceptLabel
                    ? rec.conceptLabel[language]
                    : rec.subjectLabel[language]}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  {mt.recommendations.reasonTexts[rec.reasonKey]}
                </p>
              </div>

              <Link
                to={rec.actionPath}
                className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-royal-600 transition-colors hover:border-royal-200 hover:bg-royal-50 hover:text-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
              >
                <span>{mt.actions[rec.actionLabelKey]}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

import { Lightbulb } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { LEARNING_ANALYTICS_TRANSLATIONS } from '../../i18n/learningAnalyticsTranslations'
import type { AnalyticsInsight } from '../../types/learningAnalytics'

interface AnalyticsInsightsProps {
  insights: AnalyticsInsight[]
}

export function AnalyticsInsights({ insights }: AnalyticsInsightsProps) {
  const { language } = useLanguage()
  const lat = LEARNING_ANALYTICS_TRANSLATIONS[language]

  const renderText = (insight: AnalyticsInsight): string => {
    switch (insight.kind) {
      case 'most_attempts_subject':
        return lat.insights.mostAttempts(
          insight.subjectLabel?.[language] ?? '',
          insight.secondarySubjectLabel?.[language] ?? '',
          insight.attempts ?? 0,
        )
      case 'provisional_gap':
        return lat.insights.provisionalGap(
          insight.conceptLabel?.[language] ?? '',
          insight.attempts ?? 0,
        )
      case 'needs_more_attempts':
        return lat.insights.needsMoreAttempts(
          insight.conceptLabel?.[language] ?? '',
        )
      case 'strong_evidence':
        return lat.insights.strongEvidence(
          insight.conceptLabel?.[language] ?? '',
          insight.attempts ?? 0,
        )
      default:
        return lat.insights.noData
    }
  }

  return (
    <section
      aria-labelledby="analytics-insights-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-600 ring-1 ring-inset ring-royal-100">
            <Lightbulb className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="analytics-insights-heading"
              className="text-lg font-bold tracking-tight text-navy-900"
            >
              {lat.insights.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {lat.insights.subtitle}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-royal-100 bg-royal-50 px-2.5 py-0.5 text-[11px] font-semibold text-royal-700">
          {lat.insights.ruleBasedBadge}
        </span>
      </div>

      <ul className="mt-4 space-y-2.5">
        {insights.map((insight) => (
          <li
            key={insight.id}
            className="rounded-lg border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-sm text-slate-700"
          >
            {renderText(insight)}
          </li>
        ))}
      </ul>
    </section>
  )
}

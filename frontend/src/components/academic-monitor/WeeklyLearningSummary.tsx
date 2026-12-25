import { CalendarRange, Info } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { ACADEMIC_MONITOR_TRANSLATIONS } from '../../i18n/academicMonitorTranslations'
import type {
  MonitorRecommendation,
  WeeklyMonitorSummary,
} from '../../types/academicMonitor'

interface WeeklyLearningSummaryProps {
  summary: WeeklyMonitorSummary
  recommendations: MonitorRecommendation[]
}

export function WeeklyLearningSummary({
  summary,
  recommendations,
}: WeeklyLearningSummaryProps) {
  const { language } = useLanguage()
  const mt = ACADEMIC_MONITOR_TRANSLATIONS[language]

  const items = [
    {
      label: mt.weekly.recordedActivities,
      value: summary.recordedActivities,
    },
    {
      label: mt.weekly.assessmentsCompleted,
      value: summary.assessmentsCompleted,
    },
    {
      label: mt.weekly.conceptsPractised,
      value: summary.conceptsPractised,
    },
    {
      label: mt.weekly.needsAttention,
      value: summary.conceptsNeedingAttention,
    },
    {
      label: mt.weekly.completedGoals,
      value: summary.completedGoals,
    },
  ]

  return (
    <section
      aria-labelledby="monitor-weekly-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-soft-50 text-violet-soft-600 ring-1 ring-inset ring-violet-soft-100">
          <CalendarRange className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="monitor-weekly-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {mt.weekly.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">{mt.weekly.subtitle}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 text-center"
          >
            <p className="text-2xl font-bold text-navy-900">{item.value}</p>
            <p className="mt-1 text-[11px] font-medium text-slate-600">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      {!summary.hasSufficientData && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
          <p>{mt.weekly.insufficientNote}</p>
        </div>
      )}

      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
        <p className="text-xs font-semibold text-navy-900">
          {mt.weekly.nextStepsTitle}
        </p>
        {recommendations.length > 0 ? (
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
            {recommendations.slice(0, 3).map((rec) => (
              <li key={rec.id}>
                <strong className="font-semibold text-navy-900">
                  {mt.recommendations.kindLabels[rec.kind]}:
                </strong>{' '}
                {rec.conceptLabel
                  ? rec.conceptLabel[language]
                  : rec.subjectLabel[language]}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1.5 text-xs text-slate-600">
            {mt.weekly.nextStepsFallback}
          </p>
        )}
      </div>
    </section>
  )
}

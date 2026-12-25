import { BarChart3, Info } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { LEARNING_ANALYTICS_TRANSLATIONS } from '../../i18n/learningAnalyticsTranslations'
import type { AnalyticsSubjectSummary } from '../../types/learningAnalytics'

interface SubjectPerformanceChartsProps {
  summaries: AnalyticsSubjectSummary[]
}

export function SubjectPerformanceCharts({
  summaries,
}: SubjectPerformanceChartsProps) {
  const { language } = useLanguage()
  const lat = LEARNING_ANALYTICS_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="analytics-subjects-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-600 ring-1 ring-inset ring-royal-100">
          <BarChart3 className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="analytics-subjects-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {lat.subjects.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {lat.subjects.subtitle}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {summaries.map((subj) => (
          <article
            key={subj.subjectId}
            className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
          >
            <h3 className="text-sm font-bold text-navy-900">
              {subj.title[language]}
            </h3>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">
                  {lat.subjects.accuracyLabel}
                </span>
                <span className="font-bold text-violet-soft-700">
                  {subj.accuracyPercent !== null
                    ? `${subj.accuracyPercent}%`
                    : lat.subjects.noAccuracyYet}
                </span>
              </div>
              {subj.accuracyPercent !== null ? (
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-violet-soft-600"
                    style={{ width: `${subj.accuracyPercent}%` }}
                  />
                </div>
              ) : (
                <div className="h-2 w-full rounded-full border border-dashed border-slate-300 bg-white" />
              )}
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">
                  {lat.subjects.coverageLabel}
                </span>
                <span className="font-bold text-progress-700">
                  {subj.conceptsAssessed}/{subj.totalConcepts} (
                  {subj.evidenceCoveragePercent}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-progress-500"
                  style={{ width: `${subj.evidenceCoveragePercent}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 text-[11px] text-slate-600">
              <span>
                <strong className="text-navy-900">{subj.totalAttempts}</strong>{' '}
                {lat.subjects.attemptsLabel}
              </span>
              <span>
                <strong className="text-navy-900">
                  {subj.conceptsNeedingEvidence}
                </strong>{' '}
                {lat.subjects.needsEvidenceLabel}
              </span>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-4 flex items-start gap-1.5 text-xs text-slate-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{lat.subjects.disclaimer}</span>
      </p>
    </section>
  )
}

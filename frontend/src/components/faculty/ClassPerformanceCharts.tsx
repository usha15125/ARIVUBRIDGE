import { BarChart3, Info } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { FACULTY_TRANSLATIONS } from '../../i18n/facultyTranslations'
import type {
  SubjectClassPerformance,
  TopicClassPerformance,
} from '../../types/faculty'

interface ClassPerformanceChartsProps {
  subjectPerformance: SubjectClassPerformance[]
  topicPerformance: TopicClassPerformance[]
  hasLongitudinalSessions: boolean
}

export function ClassPerformanceCharts({
  subjectPerformance,
  topicPerformance,
  hasLongitudinalSessions,
}: ClassPerformanceChartsProps) {
  const { language } = useLanguage()
  const ft = FACULTY_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="faculty-analytics-heading"
      className="space-y-5 rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-600 ring-1 ring-inset ring-royal-100">
          <BarChart3 className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="faculty-analytics-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {ft.charts.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">{ft.charts.subtitle}</p>
        </div>
      </div>

      {/* Subject-wise Summary Cards */}
      <div>
        <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
          {ft.charts.subjectHeading}
        </h3>
        <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {subjectPerformance.map((subj) => (
            <article
              key={subj.subjectId}
              className="space-y-3 rounded-lg border border-slate-200/80 bg-slate-50/70 p-4"
            >
              <p className="text-sm font-bold text-navy-900">
                {subj.title[language]}
              </p>

              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    {ft.charts.accuracyLabel}
                  </span>
                  <span className="font-bold text-violet-soft-700">
                    {subj.accuracyPercent !== null
                      ? `${subj.accuracyPercent}%`
                      : ft.charts.noAccuracyYet}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-violet-soft-600"
                    style={{ width: `${subj.accuracyPercent ?? 0}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    {ft.charts.coverageLabel}
                  </span>
                  <span className="font-bold text-progress-700">
                    {subj.evidenceCoveragePercent}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-progress-500"
                    style={{ width: `${subj.evidenceCoveragePercent}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    {ft.charts.participationLabel}
                  </span>
                  <span className="font-bold text-royal-700">
                    {subj.studentCountWithEvidence}/{subj.totalStudents} (
                    {subj.participationPercent}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-royal-600"
                    style={{ width: `${subj.participationPercent}%` }}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Topic-wise Accuracy Bars */}
      <div>
        <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
          {ft.charts.topicHeading}
        </h3>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {topicPerformance.map((tp) => (
            <div
              key={tp.topicId}
              className="rounded-lg border border-slate-200/80 bg-white px-3.5 py-2.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-medium text-navy-900">
                  {tp.topicName[language]}
                </span>
                <span className="shrink-0 font-bold text-slate-700">
                  {tp.accuracyPercent !== null
                    ? `${tp.accuracyPercent}%`
                    : ft.charts.noAccuracyYet}
                </span>
              </div>
              {tp.accuracyPercent !== null ? (
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      tp.accuracyPercent >= 70
                        ? 'bg-progress-500'
                        : tp.accuracyPercent >= 50
                          ? 'bg-royal-500'
                          : 'bg-violet-soft-600'
                    }`}
                    style={{ width: `${tp.accuracyPercent}%` }}
                  />
                </div>
              ) : (
                <div className="mt-1.5 h-1.5 w-full rounded-full border border-dashed border-slate-300 bg-slate-50" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Longitudinal Notice */}
      <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <div className="space-y-0.5">
          <p className="font-semibold text-navy-900">
            {ft.charts.longitudinalTitle}
          </p>
          <p>
            {hasLongitudinalSessions
              ? ft.charts.longitudinalAvailable
              : ft.charts.longitudinalEmpty}
          </p>
          <p className="text-slate-500">{ft.charts.disclaimer}</p>
        </div>
      </div>
    </section>
  )
}

import { BarChart3, Info } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { ACADEMIC_MONITOR_TRANSLATIONS } from '../../i18n/academicMonitorTranslations'
import type { SubjectMonitorStats } from '../../types/academicMonitor'

interface SubjectProgressMonitorProps {
  subjects: SubjectMonitorStats[]
}

export function SubjectProgressMonitor({
  subjects,
}: SubjectProgressMonitorProps) {
  const { language } = useLanguage()
  const mt = ACADEMIC_MONITOR_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="monitor-subjects-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-600 ring-1 ring-inset ring-royal-100">
          <BarChart3 className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="monitor-subjects-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {mt.subjects.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {mt.subjects.subtitle}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
        <p className="leading-relaxed">{mt.subjects.disclaimer}</p>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {subjects.map((subject) => (
          <article
            key={subject.subjectId}
            className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
          >
            <h3 className="text-sm font-bold text-navy-900">
              {subject.title[language]}
            </h3>

            {/* Evidence Coverage */}
            <div className="mt-4 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">
                  {mt.subjects.coverageLabel}
                </span>
                <span className="font-bold text-progress-700">
                  {subject.conceptsAssessed}/{subject.totalConcepts} (
                  {subject.evidenceCoveragePercent}%)
                </span>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-label={`${subject.title[language]} ${mt.subjects.coverageLabel}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={subject.evidenceCoveragePercent}
              >
                <div
                  className="h-full rounded-full bg-progress-500"
                  style={{ width: `${subject.evidenceCoveragePercent}%` }}
                />
              </div>
            </div>

            {/* Assessment Accuracy */}
            <div className="mt-3.5 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">
                  {mt.subjects.accuracyLabel}
                </span>
                <span className="font-bold text-violet-soft-700">
                  {subject.accuracyPercent !== null
                    ? `${subject.accuracyPercent}%`
                    : mt.subjects.noAccuracyYet}
                </span>
              </div>
              {subject.accuracyPercent !== null ? (
                <div
                  className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
                  role="progressbar"
                  aria-label={`${subject.title[language]} ${mt.subjects.accuracyLabel}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={subject.accuracyPercent}
                >
                  <div
                    className="h-full rounded-full bg-violet-soft-600"
                    style={{ width: `${subject.accuracyPercent}%` }}
                  />
                </div>
              ) : (
                <div className="h-2 w-full rounded-full border border-dashed border-slate-300 bg-white" />
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 text-[11px] text-slate-600">
              <span>
                <strong className="text-navy-900">
                  {subject.totalAttempts}
                </strong>{' '}
                {mt.subjects.attemptsLabel}
              </span>
              <span>
                <strong className="text-navy-900">
                  {subject.reassessedConceptsCount}
                </strong>{' '}
                {mt.subjects.reassessedLabel}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

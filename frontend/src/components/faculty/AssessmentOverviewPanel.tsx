import { ClipboardCheck } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { FACULTY_TRANSLATIONS } from '../../i18n/facultyTranslations'
import type { AssessmentOverviewRow } from '../../types/faculty'

interface AssessmentOverviewPanelProps {
  rows: AssessmentOverviewRow[]
}

export function AssessmentOverviewPanel({ rows }: AssessmentOverviewPanelProps) {
  const { language } = useLanguage()
  const ft = FACULTY_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="faculty-assessments-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-progress-50 text-progress-700 ring-1 ring-inset ring-progress-100">
            <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="faculty-assessments-heading"
              className="text-lg font-bold tracking-tight text-navy-900"
            >
              {ft.assessments.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {ft.assessments.subtitle}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          {ft.assessments.futureBadge}
        </span>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              <th className="py-2.5 pr-3">{ft.assessments.conceptCol}</th>
              <th className="px-3 py-2.5">{ft.assessments.topicCol}</th>
              <th className="px-3 py-2.5 text-center">{ft.assessments.attemptsCol}</th>
              <th className="px-3 py-2.5 text-center">{ft.assessments.participationCol}</th>
              <th className="py-2.5 pl-3 text-right">{ft.assessments.accuracyCol}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.questionId} className="hover:bg-slate-50">
                <td className="py-3 pr-3">
                  <p className="font-semibold text-navy-900">
                    {row.conceptLabel[language]}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {row.subjectLabel[language]}
                  </p>
                </td>
                <td className="px-3 py-3 text-slate-700">
                  {row.topicLabel[language]}
                </td>
                <td className="px-3 py-3 text-center font-medium text-navy-900">
                  {row.attemptCount}
                </td>
                <td className="px-3 py-3 text-center text-slate-700">
                  {row.participatingStudents}/{row.totalStudents} (
                  {row.participationPercent}%)
                </td>
                <td className="py-3 pl-3 text-right font-bold text-navy-900">
                  {row.accuracyPercent !== null
                    ? `${row.accuracyPercent}%`
                    : ft.assessments.noAccuracyYet}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

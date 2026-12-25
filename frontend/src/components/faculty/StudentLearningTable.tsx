import { Users } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { FACULTY_TRANSLATIONS } from '../../i18n/facultyTranslations'
import type { FacultyStudentSummary } from '../../types/faculty'

interface StudentLearningTableProps {
  summaries: FacultyStudentSummary[]
  selectedStudentId: string | null
  onSelectStudent: (studentId: string) => void
}

export function StudentLearningTable({
  summaries,
  selectedStudentId,
  onSelectStudent,
}: StudentLearningTableProps) {
  const { language } = useLanguage()
  const ft = FACULTY_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="faculty-students-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-600 ring-1 ring-inset ring-royal-100">
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="faculty-students-heading"
              className="text-lg font-bold tracking-tight text-navy-900"
            >
              {ft.students.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {ft.students.subtitle}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
          {ft.students.fictionalBadge}
        </span>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[660px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              <th className="py-2.5 pr-3">{ft.students.idCol}</th>
              <th className="px-3 py-2.5">{ft.students.nameCol}</th>
              <th className="px-3 py-2.5 text-center">{ft.students.attemptsCol}</th>
              <th className="px-3 py-2.5 text-center">{ft.students.accuracyCol}</th>
              <th className="px-3 py-2.5">{ft.students.statusesCol}</th>
              <th className="py-2.5 pl-3 text-right">{ft.students.actionCol}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {summaries.map((summary) => {
              const isSelected = summary.student.id === selectedStudentId
              return (
                <tr
                  key={summary.student.id}
                  className={isSelected ? 'bg-royal-50/60' : 'hover:bg-slate-50'}
                >
                  <td className="py-3 pr-3 font-mono text-[11px] font-semibold text-navy-900">
                    {summary.student.code}
                  </td>
                  <td className="px-3 py-3 font-semibold text-navy-900">
                    {summary.student.displayName}
                  </td>
                  <td className="px-3 py-3 text-center text-slate-700">
                    {summary.totalAttempts}
                  </td>
                  <td className="px-3 py-3 text-center font-semibold text-navy-900">
                    {summary.accuracyPercent !== null
                      ? `${summary.accuracyPercent}%`
                      : '—'}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-1">
                      <span className="rounded bg-progress-50 px-1.5 py-0.5 text-[10px] font-semibold text-progress-700">
                        {summary.statusCounts.strong_evidence} {ft.heatmap.statuses.strong_evidence}
                      </span>
                      <span className="rounded bg-royal-50 px-1.5 py-0.5 text-[10px] font-semibold text-royal-700">
                        {summary.statusCounts.developing} {ft.heatmap.statuses.developing}
                      </span>
                      <span className="rounded bg-violet-soft-50 px-1.5 py-0.5 text-[10px] font-semibold text-violet-soft-700">
                        {summary.statusCounts.needs_more_practice} {ft.heatmap.statuses.needs_more_practice}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectStudent(summary.student.id)}
                      className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                        isSelected
                          ? 'border-royal-600 bg-royal-600 text-white'
                          : 'border-slate-300 bg-white text-royal-600 hover:bg-royal-50'
                      }`}
                    >
                      {ft.students.viewProfile}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

import { Info, User, X } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { FACULTY_TRANSLATIONS } from '../../i18n/facultyTranslations'
import { getConceptLabelById } from '../../services/lgfService'
import type { FacultyStudentSummary } from '../../types/faculty'
import type { LgfConceptStatus } from '../../types/lgf'

interface StudentDetailPanelProps {
  summary: FacultyStudentSummary
  onClose: () => void
}

const STATUS_BADGE_MAP: Record<LgfConceptStatus, string> = {
  strong_evidence: 'border-progress-100 bg-progress-50 text-progress-700',
  developing: 'border-royal-100 bg-royal-50 text-royal-700',
  needs_more_practice:
    'border-violet-soft-100 bg-violet-soft-50 text-violet-soft-700',
  not_assessed: 'border-slate-200 bg-slate-100 text-slate-600',
}

export function StudentDetailPanel({
  summary,
  onClose,
}: StudentDetailPanelProps) {
  const { language } = useLanguage()
  const ft = FACULTY_TRANSLATIONS[language]
  const assessedConcepts = summary.lgf.concepts.filter(
    (c) => c.totalAttempts > 0,
  )
  const hasGaps = summary.lgf.provisionalGaps.length > 0

  return (
    <section
      aria-labelledby="faculty-student-detail-heading"
      className="rounded-xl border border-royal-200 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-progress-300">
            <User className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-mono text-[11px] font-semibold text-royal-600">
              {summary.student.code} · {ft.students.detailTitle}
            </p>
            <h3
              id="faculty-student-detail-heading"
              className="text-lg font-bold text-navy-900"
            >
              {summary.student.displayName}
            </h3>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{ft.students.closeProfile}</span>
        </button>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
        <p>{ft.students.detailBanner}</p>
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3">
          <dt className="text-slate-500">{ft.students.programmeLabel}</dt>
          <dd className="mt-0.5 font-semibold text-navy-900">
            {summary.student.programme[language]}
          </dd>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3">
          <dt className="text-slate-500">{ft.students.semesterLabel}</dt>
          <dd className="mt-0.5 font-semibold text-navy-900">
            {summary.student.semester}
          </dd>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3">
          <dt className="text-slate-500">{ft.students.recentActivityLabel}</dt>
          <dd className="mt-0.5 font-semibold text-navy-900">
            {summary.lastActivityAt
              ? new Intl.DateTimeFormat(language, {
                  dateStyle: 'medium',
                }).format(new Date(summary.lastActivityAt))
              : '—'}
          </dd>
        </div>
      </dl>

      <div className="mt-4 rounded-lg border border-royal-100 bg-royal-50/60 p-3.5 text-xs leading-relaxed text-slate-700">
        <strong className="font-semibold text-navy-900">
          {ft.students.supportRecommendationLabel}:
        </strong>{' '}
        {summary.totalAttempts === 0
          ? ft.students.supportNoData
          : hasGaps
            ? ft.students.supportWithGap
            : ft.students.supportNoGap}
      </div>

      <div className="mt-5">
        <p className="text-xs font-semibold text-slate-700">
          {ft.students.lgfSummaryLabel}
        </p>

        {assessedConcepts.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            {ft.students.noActivityYet}
          </p>
        ) : (
          <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {assessedConcepts.map((concept) => (
              <li
                key={concept.conceptId}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-navy-900">
                    {concept.conceptLabel[language]}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_BADGE_MAP[concept.status]}`}
                  >
                    {ft.heatmap.statuses[concept.status]}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-600">
                  {concept.correctCount}/{concept.totalAttempts}
                  {concept.hasSufficientEvidence && concept.accuracyPercent !== null
                    ? ` · ${concept.accuracyPercent}%`
                    : ''}
                </p>
                {concept.prerequisiteConceptIds.length > 0 &&
                  concept.status === 'needs_more_practice' && (
                    <p className="mt-1 text-[11px] text-slate-500">
                      {ft.students.prerequisitesLabel}:{' '}
                      {concept.prerequisiteConceptIds
                        .map((pid) => getConceptLabelById(pid)[language])
                        .join(', ')}
                    </p>
                  )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ASSESSMENT_SUBJECTS } from '../../data/assessmentQuestionBank'
import { useLanguage } from '../../hooks/useLanguage'
import { LGF_TRANSLATIONS } from '../../i18n/lgfTranslations'
import { getConceptLabelById } from '../../services/lgfService'
import type { ConceptEvidenceProfile } from '../../types/lgf'

interface LearningGapAnalysisProps {
  gaps: ConceptEvidenceProfile[]
}

export function LearningGapAnalysis({ gaps }: LearningGapAnalysisProps) {
  const { language } = useLanguage()
  const lt = LGF_TRANSLATIONS[language]
  const subjectLookup = new Map(
    ASSESSMENT_SUBJECTS.map((subject) => [subject.id, subject.title]),
  )

  return (
    <section
      aria-labelledby="lgf-gaps-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-soft-50 text-violet-soft-600 ring-1 ring-inset ring-violet-soft-100">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="lgf-gaps-heading"
              className="text-lg font-bold tracking-tight text-navy-900"
            >
              {lt.gaps.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">{lt.gaps.subtitle}</p>
          </div>
        </div>
        <span className="rounded-full border border-violet-soft-100 bg-violet-soft-50 px-2.5 py-0.5 text-xs font-medium text-violet-soft-700">
          {lt.gaps.badge}
        </span>
      </div>

      {gaps.length === 0 ? (
        <div className="mt-5 flex items-start gap-3 rounded-lg border border-progress-100 bg-progress-50/70 p-4 text-sm text-slate-700">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-progress-700"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-navy-900">{lt.gaps.emptyTitle}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              {lt.gaps.emptyMessage}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {gaps.map((gap) => (
            <article
              key={gap.conceptId}
              className="flex flex-col rounded-xl border border-violet-soft-100 bg-violet-soft-50/40 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-base font-bold text-navy-900">
                    {gap.conceptLabel[language]}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {subjectLookup.get(gap.subjectId)?.[language]} ·{' '}
                    {gap.topicName[language]}
                  </p>
                </div>
                <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                  {lt.confidenceLevels[gap.confidence]}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                  <p className="text-lg font-bold text-navy-900">
                    {gap.totalAttempts}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {lt.gaps.attemptsSummary}
                  </p>
                </div>
                <div className="rounded-lg border border-progress-100 bg-progress-50 p-2.5">
                  <p className="text-lg font-bold text-progress-700">
                    {gap.correctCount}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {lt.gaps.correctLabel}
                  </p>
                </div>
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-2.5">
                  <p className="text-lg font-bold text-rose-700">
                    {gap.incorrectCount}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {lt.gaps.incorrectLabel}
                  </p>
                </div>
              </div>

              {gap.prerequisiteConceptIds.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-slate-700">
                    {lt.gaps.prerequisitesLabel}:
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {gap.prerequisiteConceptIds.map((prereqId) => (
                      <span
                        key={prereqId}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-xs text-slate-700"
                      >
                        {getConceptLabelById(prereqId)[language]}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <p className="mt-4 text-xs leading-relaxed text-slate-600">
                <strong className="font-semibold text-navy-900">
                  {lt.gaps.recommendedActivityLabel}:
                </strong>{' '}
                {lt.gaps.recommendedActivityText}
              </p>

              <div className="mt-auto pt-4">
                <Link
                  to={`/dashboard/assessment/${gap.subjectId}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-royal-700/20 bg-royal-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
                >
                  <span>{lt.gaps.practiceButton}</span>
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

import { ArrowRight, CheckCircle2, Info, Lightbulb } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { FACULTY_TRANSLATIONS } from '../../i18n/facultyTranslations'
import type { FacultyInterventionRecommendation } from '../../types/faculty'

interface InterventionRecommendationsProps {
  interventions: FacultyInterventionRecommendation[]
}

export function InterventionRecommendations({
  interventions,
}: InterventionRecommendationsProps) {
  const { language } = useLanguage()
  const ft = FACULTY_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="faculty-interventions-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-soft-50 text-violet-soft-600 ring-1 ring-inset ring-violet-soft-100">
            <Lightbulb className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="faculty-interventions-heading"
              className="text-lg font-bold tracking-tight text-navy-900"
            >
              {ft.interventions.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {ft.interventions.subtitle}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-royal-100 bg-royal-50 px-2.5 py-0.5 text-xs font-semibold text-royal-700">
          {ft.interventions.ruleBasedBadge}
        </span>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
        <p>{ft.interventions.disclaimer}</p>
      </div>

      {interventions.length === 0 ? (
        <div className="mt-5 flex items-start gap-3 rounded-lg border border-progress-100 bg-progress-50/70 p-4 text-sm text-slate-700">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-progress-700"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-navy-900">
              {ft.interventions.emptyTitle}
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              {ft.interventions.emptyMessage}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {interventions.map((item) => (
            <article
              key={item.id}
              className="flex flex-col rounded-xl border border-violet-soft-100 bg-violet-soft-50/40 p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-violet-soft-700">
                    {item.subjectLabel[language]}
                  </p>
                  <p className="text-base font-bold text-navy-900">
                    {item.conceptLabel[language]}
                  </p>
                </div>
                <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-navy-900">
                  {item.evidenceSummary} {ft.interventions.affectedLabel}
                </span>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                {ft.interventions.suggestions[item.suggestionKey]}
              </p>

              {item.relatedPrerequisiteLabel && (
                <p className="mt-1.5 text-[11px] font-medium text-violet-soft-700">
                  {ft.interventions.prerequisitePrefix}{' '}
                  {item.relatedPrerequisiteLabel[language]}
                </p>
              )}

              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <Link
                  to="/dashboard/knowledge-graph"
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-royal-600 hover:bg-royal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
                >
                  <span>{ft.interventions.openGraph}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to={`/dashboard/assessment/${item.subjectId}`}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-royal-700/20 bg-royal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
                >
                  <span>{ft.interventions.openAssessment}</span>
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

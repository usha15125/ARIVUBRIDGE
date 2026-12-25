import { ArrowRight, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { LGF_TRANSLATIONS } from '../../i18n/lgfTranslations'
import type { LgfRecommendation } from '../../types/lgf'

interface LearningRecommendationsProps {
  recommendations: LgfRecommendation[]
}

const PRIORITY_STYLES: Record<1 | 2 | 3, string> = {
  1: 'border-violet-soft-100 bg-violet-soft-50 text-violet-soft-700',
  2: 'border-royal-100 bg-royal-50 text-royal-700',
  3: 'border-progress-100 bg-progress-50 text-progress-700',
}

export function LearningRecommendations({
  recommendations,
}: LearningRecommendationsProps) {
  const { language } = useLanguage()
  const lt = LGF_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="lgf-recs-heading"
      className="flex h-full flex-col rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-progress-50 text-progress-700 ring-1 ring-inset ring-progress-100">
          <Compass className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="lgf-recs-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {lt.recommendations.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {lt.recommendations.subtitle}
          </p>
        </div>
      </div>

      {recommendations.length === 0 ? (
        <p className="mt-5 text-sm text-slate-600">
          {lt.recommendations.emptyMessage}
        </p>
      ) : (
        <ol className="mt-5 space-y-3">
          {recommendations.map((rec) => (
            <li
              key={rec.id}
              className="flex flex-col gap-3 rounded-lg border border-slate-200/90 bg-slate-50/60 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <span
                  className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${PRIORITY_STYLES[rec.priority]}`}
                >
                  {lt.recommendations.priorityLabels[rec.priority]}
                </span>
                <p className="mt-1.5 text-sm font-semibold text-navy-900">
                  {lt.recommendations.kindTitles[rec.kind]}{' '}
                  {rec.conceptLabel[language]}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  {lt.recommendations.kindDescriptions[rec.kind]}
                  {rec.relatedPrerequisiteLabel
                    ? ` ${rec.relatedPrerequisiteLabel[language]}`
                    : ''}
                </p>
              </div>

              <Link
                to={`/dashboard/assessment/${rec.subjectId}`}
                className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-royal-600 transition-colors hover:border-royal-200 hover:bg-royal-50 hover:text-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
              >
                <span>{lt.recommendations.actionAssess}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

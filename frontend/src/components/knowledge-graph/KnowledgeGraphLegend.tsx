import { useLanguage } from '../../hooks/useLanguage'
import { KNOWLEDGE_GRAPH_TRANSLATIONS } from '../../i18n/knowledgeGraphTranslations'
import type { LgfConceptStatus } from '../../types/lgf'

const STATUS_DOTS: Array<{ status: LgfConceptStatus; dot: string; ring: string }> = [
  { status: 'strong_evidence', dot: 'bg-progress-500', ring: 'border-progress-300' },
  { status: 'developing', dot: 'bg-royal-500', ring: 'border-royal-300' },
  { status: 'needs_more_practice', dot: 'bg-violet-soft-600', ring: 'border-violet-soft-300' },
  { status: 'not_assessed', dot: 'bg-slate-400', ring: 'border-slate-300' },
]

export function KnowledgeGraphLegend() {
  const { language } = useLanguage()
  const kt = KNOWLEDGE_GRAPH_TRANSLATIONS[language]

  return (
    <section
      aria-label={kt.legend.title}
      className="rounded-xl border border-slate-200/90 bg-white px-5 py-4 shadow-[var(--shadow-card)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
          {kt.legend.title}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border-2 border-royal-600 bg-royal-50" aria-hidden="true" />
            <span>{kt.legend.selectedLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-5 rounded bg-violet-soft-600" aria-hidden="true" />
            <span>{kt.legend.prereqEdgeLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-5 rounded bg-progress-500" aria-hidden="true" />
            <span>{kt.legend.dependentEdgeLabel}</span>
          </span>
        </div>
      </div>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        {STATUS_DOTS.map(({ status, dot }) => (
          <div
            key={status}
            className="flex items-start gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2"
          >
            <span
              className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${dot}`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-navy-900">
                {kt.legend.statuses[status]}
              </p>
              <p className="text-[11px] leading-snug text-slate-500">
                {kt.legend.descriptions[status]}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

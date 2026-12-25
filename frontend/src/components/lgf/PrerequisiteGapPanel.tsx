import { ArrowRight, GitBranch, GitFork, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { KNOWLEDGE_GRAPH_TRANSLATIONS } from '../../i18n/knowledgeGraphTranslations'
import { LGF_TRANSLATIONS } from '../../i18n/lgfTranslations'
import type { PrerequisiteInsight, PrerequisiteLinkStatus } from '../../types/lgf'

interface PrerequisiteGapPanelProps {
  insights: PrerequisiteInsight[]
}

const LINK_BADGE_MAP: Record<PrerequisiteLinkStatus, string> = {
  prerequisite_needs_practice:
    'border-violet-soft-100 bg-violet-soft-50 text-violet-soft-700',
  prerequisite_developing: 'border-royal-100 bg-royal-50 text-royal-700',
  prerequisite_strong: 'border-progress-100 bg-progress-50 text-progress-700',
  prerequisite_insufficient_evidence:
    'border-slate-200 bg-slate-100 text-slate-600',
}

export function PrerequisiteGapPanel({ insights }: PrerequisiteGapPanelProps) {
  const { language } = useLanguage()
  const lt = LGF_TRANSLATIONS[language]
  const kt = KNOWLEDGE_GRAPH_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="lgf-prereq-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-600 ring-1 ring-inset ring-royal-100">
            <GitBranch className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="lgf-prereq-heading"
              className="text-lg font-bold tracking-tight text-navy-900"
            >
              {lt.prerequisites.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {lt.prerequisites.subtitle}
            </p>
          </div>
        </div>

        <Link
          to="/dashboard/knowledge-graph"
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-royal-600 transition-colors hover:border-royal-200 hover:bg-royal-50 hover:text-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
        >
          <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{kt.header.title}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-progress-100 bg-progress-50/70 px-3.5 py-2.5 text-xs text-slate-700">
        <Info
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-progress-700"
          aria-hidden="true"
        />
        <p className="leading-relaxed">{lt.prerequisites.cautionBanner}</p>
      </div>

      {insights.length === 0 ? (
        <p className="mt-5 text-sm text-slate-600">
          {lt.prerequisites.emptyMessage}
        </p>
      ) : (
        <div className="mt-5 space-y-3">
          {insights.map((insight) => (
            <article
              key={`${insight.targetConceptId}:${insight.prerequisiteId}`}
              className="rounded-lg border border-slate-200/90 bg-slate-50/60 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-navy-900">
                  <span>{insight.prerequisiteLabel[language]}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>{insight.targetConceptLabel[language]}</span>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${LINK_BADGE_MAP[insight.linkStatus]}`}
                >
                  {lt.prerequisites.linkLabels[insight.linkStatus]}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {lt.prerequisites.linkExplanations[insight.linkStatus]}
              </p>

              <p className="mt-1.5 text-[11px] text-slate-500">
                {lt.prerequisites.prerequisiteLabel}:{' '}
                <strong className="text-slate-700">
                  {insight.prerequisiteAttempts}
                </strong>{' '}
                {lt.map.attemptsLabel}
                {insight.prerequisiteAccuracyPercent !== null
                  ? ` · ${insight.prerequisiteAccuracyPercent}%`
                  : ''}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

import { ArrowRight, Brain, ClipboardCheck, GitBranch, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ASSESSMENT_SUBJECTS } from '../../data/assessmentQuestionBank'
import { useLanguage } from '../../hooks/useLanguage'
import { KNOWLEDGE_GRAPH_TRANSLATIONS } from '../../i18n/knowledgeGraphTranslations'
import { LGF_TRANSLATIONS } from '../../i18n/lgfTranslations'
import { PERSISTENT_KNOWLEDGE_GRAPH_TRANSLATIONS } from '../../i18n/persistentKnowledgeGraphTranslations'
import type { EnrichedGraphNode } from '../../types/knowledgeGraph'
import type { ApiConceptSummaryRef } from '../../types/knowledgeGraphApi'
import type { LgfConceptStatus } from '../../types/lgf'

interface ConceptDetailPanelProps {
  node: EnrichedGraphNode | null
  prerequisites: EnrichedGraphNode[]
  dependents: EnrichedGraphNode[]
  suggestedNextConcept?: ApiConceptSummaryRef | null
  onSelectNode: (nodeId: string) => void
}

const STATUS_BADGE_MAP: Record<LgfConceptStatus, string> = {
  strong_evidence: 'border-progress-100 bg-progress-50 text-progress-700',
  developing: 'border-royal-100 bg-royal-50 text-royal-700',
  needs_more_practice:
    'border-violet-soft-100 bg-violet-soft-50 text-violet-soft-700',
  not_assessed: 'border-slate-200 bg-slate-100 text-slate-600',
}

export function ConceptDetailPanel({
  node,
  prerequisites,
  dependents,
  suggestedNextConcept,
  onSelectNode,
}: ConceptDetailPanelProps) {
  const { language } = useLanguage()
  const kt = KNOWLEDGE_GRAPH_TRANSLATIONS[language]
  const lt = LGF_TRANSLATIONS[language]
  const pkt = PERSISTENT_KNOWLEDGE_GRAPH_TRANSLATIONS[language]

  if (!node) {
    return (
      <aside className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-[var(--shadow-card)]">
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <GitBranch className="h-6 w-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-base font-bold text-navy-900">
            {kt.detail.emptyTitle}
          </h3>
          <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-slate-600">
            {kt.detail.emptyMessage}
          </p>
        </div>
      </aside>
    )
  }

  const subject = ASSESSMENT_SUBJECTS.find((s) => s.id === node.subjectId)

  return (
    <aside
      aria-labelledby="selected-concept-heading"
      className="flex h-full flex-col rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE_MAP[node.status]}`}
        >
          {kt.legend.statuses[node.status]}
        </span>
        {node.isCrossSubjectReference && (
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
            {kt.legend.crossSubjectBadge}
          </span>
        )}
        {node.isFoundational && (
          <span className="rounded-full border border-progress-100 bg-progress-50 px-2.5 py-0.5 text-[11px] font-medium text-progress-700">
            {pkt.foundationalBadge}
          </span>
        )}
      </div>

      <h3
        id="selected-concept-heading"
        className="mt-3 text-xl font-bold tracking-tight text-navy-900"
      >
        {node.label[language]}
      </h3>
      <p className="mt-0.5 text-xs font-medium text-slate-500">
        {kt.detail.subjectLabel}: {subject?.title[language] ?? node.subjectId}
        {node.topicName ? ` · ${node.topicName[language]}` : ''}
      </p>

      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        {node.topicDescription[language]}
      </p>

      {/* Evidence Summary */}
      <div className="mt-4 rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
        {node.totalAttempts === 0 ? (
          <p className="text-xs leading-relaxed text-slate-600">
            {kt.detail.noEvidenceYet}
          </p>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-slate-500">{kt.detail.attemptsLabel}</p>
                <p className="mt-0.5 text-lg font-bold text-navy-900">
                  {node.totalAttempts}
                </p>
              </div>
              {node.hasSufficientEvidence && node.accuracyPercent !== null && (
                <div>
                  <p className="text-slate-500">{kt.detail.accuracyLabel}</p>
                  <p className="mt-0.5 text-lg font-bold text-progress-700">
                    {node.accuracyPercent}%
                  </p>
                </div>
              )}
            </div>
            {node.confidence && (
              <p className="text-xs text-slate-600">
                <span className="font-semibold text-navy-900">
                  {pkt.confidenceLabel}:
                </span>{' '}
                {lt.confidenceLevels[node.confidence]}
              </p>
            )}
            {!node.hasSufficientEvidence && (
              <p className="text-[11px] leading-relaxed text-royal-700">
                {kt.detail.insufficientAccuracyNote}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Prerequisites */}
      <div className="mt-5">
        <p className="text-xs font-semibold text-slate-700">
          {kt.detail.prerequisitesTitle}
        </p>
        {prerequisites.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {prerequisites.map((prereq) => (
              <button
                key={prereq.id}
                type="button"
                onClick={() => onSelectNode(prereq.id)}
                className="cursor-pointer rounded-md border border-violet-soft-100 bg-violet-soft-50 px-2.5 py-1 text-xs font-medium text-violet-soft-700 transition-colors hover:bg-violet-soft-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
              >
                {prereq.label[language]}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-1.5 text-xs text-slate-500">
            {kt.detail.noPrerequisites}
          </p>
        )}
      </div>

      {/* Dependent Concepts */}
      <div className="mt-4">
        <p className="text-xs font-semibold text-slate-700">
          {kt.detail.dependentsTitle}
        </p>
        {dependents.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {dependents.map((dep) => (
              <button
                key={dep.id}
                type="button"
                onClick={() => onSelectNode(dep.id)}
                className="cursor-pointer rounded-md border border-progress-100 bg-progress-50 px-2.5 py-1 text-xs font-medium text-progress-700 transition-colors hover:bg-progress-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
              >
                {dep.label[language]}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-1.5 text-xs text-slate-500">
            {kt.detail.noDependents}
          </p>
        )}
      </div>

      {/* Recommended Activity */}
      <div className="mt-5 rounded-lg border border-royal-100 bg-royal-50/60 p-3.5">
        <p className="text-xs font-semibold text-navy-900">
          {kt.detail.recommendedTitle}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-700">
          {kt.detail.recommendedByStatus[node.status]}
        </p>
        {suggestedNextConcept && suggestedNextConcept.concept_id !== node.id && (
          <button
            type="button"
            onClick={() => onSelectNode(suggestedNextConcept.concept_id)}
            className="mt-2.5 inline-flex cursor-pointer items-center gap-1 rounded-md border border-royal-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-royal-700 transition-colors hover:bg-royal-50"
          >
            <span>
              {pkt.suggestedNextLabel}: {suggestedNextConcept.concept_label[language]}
            </span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </button>
        )}
      </div>

      {node.externalPrerequisiteIds && node.externalPrerequisiteIds.length > 0 && (
        <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
          {pkt.externalPrereqNote}
        </p>
      )}

      <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{kt.detail.causalCautionNote}</span>
      </p>

      {/* Links */}
      <div className="mt-auto grid gap-2 pt-5">
        <Link
          to={`/dashboard/assessment/${node.subjectId}`}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-royal-700/20 bg-royal-600 px-4 py-2 text-xs font-semibold text-white shadow-[var(--shadow-button)] transition-colors hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
        >
          <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
          <span>{kt.detail.openAssessmentButton}</span>
        </Link>
        <Link
          to="/dashboard/lgf"
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-navy-900 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
        >
          <Brain className="h-4 w-4 text-violet-soft-600" aria-hidden="true" />
          <span>{kt.detail.openLgfButton}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </aside>
  )
}

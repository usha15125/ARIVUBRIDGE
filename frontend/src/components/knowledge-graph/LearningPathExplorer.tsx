import { ArrowRight, ChevronDown, Compass, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { KNOWLEDGE_GRAPH_TRANSLATIONS } from '../../i18n/knowledgeGraphTranslations'
import type {
  EnrichedGraphNode,
  LearningPathStep,
  LearningPathStepKind,
} from '../../types/knowledgeGraph'
import type { LgfConceptStatus } from '../../types/lgf'

interface LearningPathExplorerProps {
  nodes: EnrichedGraphNode[]
  targetNodeId: string
  steps: LearningPathStep[]
  directPrerequisites?: Array<{ status: LgfConceptStatus }>
  onSelectTarget: (nodeId: string) => void
}

const STEP_BADGE_MAP: Record<LearningPathStepKind, string> = {
  review_prerequisite:
    'border-violet-soft-100 bg-violet-soft-50 text-violet-soft-700',
  assess_prerequisite: 'border-amber-200 bg-amber-50 text-amber-800',
  study_concept: 'border-royal-100 bg-royal-50 text-royal-700',
  practice_questions: 'border-progress-100 bg-progress-50 text-progress-700',
  reassess_concept: 'border-slate-200 bg-slate-100 text-slate-700',
}

export function LearningPathExplorer({
  nodes,
  targetNodeId,
  steps,
  directPrerequisites = [],
  onSelectTarget,
}: LearningPathExplorerProps) {
  const { language } = useLanguage()
  const kt = KNOWLEDGE_GRAPH_TRANSLATIONS[language]
  const prereqSteps = steps.filter(
    (step) =>
      !step.isTarget &&
      (step.kind === 'review_prerequisite' ||
        step.kind === 'assess_prerequisite'),
  )
  const hasUnmetPrereq =
    prereqSteps.some((step) => step.status !== 'strong_evidence') ||
    directPrerequisites.some((prereq) => prereq.status !== 'strong_evidence')
  const hasAnyPrereq =
    directPrerequisites.length > 0 || prereqSteps.length > 0
  const targetNode = nodes.find((node) => node.id === targetNodeId)

  return (
    <section
      aria-labelledby="learning-path-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-progress-50 text-progress-700 ring-1 ring-inset ring-progress-100">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="learning-path-heading"
              className="text-lg font-bold tracking-tight text-navy-900"
            >
              {kt.pathExplorer.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {kt.pathExplorer.subtitle}
            </p>
          </div>
        </div>

        <div className="w-full space-y-1.5 lg:w-80">
          <label
            htmlFor="learning-path-target"
            className="block text-xs font-semibold text-slate-700"
          >
            {kt.pathExplorer.targetLabel}
          </label>
          <div className="relative">
            <select
              id="learning-path-target"
              value={targetNodeId}
              onChange={(e) => onSelectTarget(e.target.value)}
              className="h-11 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-3.5 pr-9 text-sm font-medium text-navy-900 transition-colors hover:border-slate-500 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
            >
              {nodes.map((node) => (
                <option key={node.id} value={node.id}>
                  {node.label[language]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
        <p className="leading-relaxed">{kt.pathExplorer.cautionNote}</p>
      </div>

      {hasUnmetPrereq ? (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs font-medium text-amber-900">
          {kt.pathExplorer.prereqsNeedAttentionNote}
        </p>
      ) : !hasAnyPrereq ? (
        <p className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-700">
          {kt.pathExplorer.noPrereqsRequiredNote}
        </p>
      ) : (
        <p className="mt-4 rounded-lg border border-progress-100 bg-progress-50/70 px-3.5 py-2.5 text-xs font-medium text-progress-700">
          {kt.pathExplorer.noPrereqsNeededNote}
        </p>
      )}

      <ol className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {steps.map((step) => (
          <li
            key={`${step.stepNumber}-${step.kind}-${step.conceptId}`}
            className="flex flex-col rounded-xl border border-slate-200/90 bg-slate-50/60 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STEP_BADGE_MAP[step.kind]}`}
              >
                {kt.pathExplorer.stepPrefix} {step.stepNumber}
              </span>
              <span className="text-[10px] font-medium text-slate-500">
                {kt.legend.statuses[step.status]}
              </span>
            </div>

            <p className="mt-2.5 text-sm font-semibold text-navy-900">
              {kt.pathExplorer.stepTitles[step.kind]}
            </p>
            <p className="mt-0.5 text-xs font-medium text-royal-700">
              {step.conceptLabel[language]}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {kt.pathExplorer.stepDescriptions[step.kind]}
            </p>
          </li>
        ))}
      </ol>

      {targetNode && (
        <div className="mt-5">
          <Link
            to={`/dashboard/assessment/${targetNode.subjectId}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-royal-700/20 bg-royal-600 px-4 py-2 text-xs font-semibold text-white shadow-[var(--shadow-button)] transition-colors hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            <span>{kt.pathExplorer.openAssessmentButton}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  )
}

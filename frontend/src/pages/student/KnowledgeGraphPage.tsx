import {
  ArrowRight,
  Brain,
  CheckCircle2,
  GitFork,
  Info,
  Sparkles,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ConceptDetailPanel } from '../../components/knowledge-graph/ConceptDetailPanel'
import { KnowledgeGraphCanvas } from '../../components/knowledge-graph/KnowledgeGraphCanvas'
import { KnowledgeGraphFilters } from '../../components/knowledge-graph/KnowledgeGraphFilters'
import { KnowledgeGraphLegend } from '../../components/knowledge-graph/KnowledgeGraphLegend'
import { LearningPathExplorer } from '../../components/knowledge-graph/LearningPathExplorer'
import { useLanguage } from '../../hooks/useLanguage'
import { KNOWLEDGE_GRAPH_TRANSLATIONS } from '../../i18n/knowledgeGraphTranslations'
import {
  attachLgfEvidenceToGraph,
  buildLearningPath,
  getDirectDependents,
  getDirectPrerequisites,
  getSubjectKnowledgeGraph,
  validateGraphCycles,
} from '../../services/knowledgeGraphService'
import {
  analyzeLgfEvidence,
  loadSessionAssessmentEvidence,
  SAMPLE_LGF_EVIDENCE,
} from '../../services/lgfService'
import type { SubjectId } from '../../types/assessment'
import type { LgfDataSource } from '../../types/lgf'

export function KnowledgeGraphPage() {
  const { language } = useLanguage()
  const kt = KNOWLEDGE_GRAPH_TRANSLATIONS[language]

  const sessionRecords = useMemo(() => loadSessionAssessmentEvidence(), [])
  const hasSessionData = sessionRecords.length > 0

  const [selectedSource, setSelectedSource] = useState<LgfDataSource>(
    hasSessionData ? 'session_assessment' : 'sample_demo',
  )
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('statistics')
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    'stat_dist_normal_symmetry',
  )
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })

  const effectiveSource: LgfDataSource =
    selectedSource === 'session_assessment' && hasSessionData
      ? 'session_assessment'
      : 'sample_demo'

  const lgfAnalysis = useMemo(
    () =>
      analyzeLgfEvidence(
        effectiveSource === 'session_assessment'
          ? sessionRecords
          : SAMPLE_LGF_EVIDENCE,
        effectiveSource,
      ),
    [effectiveSource, sessionRecords],
  )

  const graph = useMemo(
    () => getSubjectKnowledgeGraph(selectedSubject),
    [selectedSubject],
  )

  const cycleValidation = useMemo(
    () => validateGraphCycles(graph.nodes, graph.edges),
    [graph],
  )

  const enrichedNodes = useMemo(
    () => attachLgfEvidenceToGraph(graph, lgfAnalysis),
    [graph, lgfAnalysis],
  )

  const activeNode =
    enrichedNodes.find((node) => node.id === selectedNodeId) ??
    enrichedNodes[enrichedNodes.length - 1] ??
    null

  const directPrerequisites = useMemo(
    () =>
      activeNode
        ? getDirectPrerequisites(activeNode.id, enrichedNodes, graph.edges)
        : [],
    [activeNode, enrichedNodes, graph.edges],
  )

  const directDependents = useMemo(
    () =>
      activeNode
        ? getDirectDependents(activeNode.id, enrichedNodes, graph.edges)
        : [],
    [activeNode, enrichedNodes, graph.edges],
  )

  const learningPathSteps = useMemo(
    () =>
      activeNode
        ? buildLearningPath(activeNode.id, enrichedNodes, graph.edges)
        : [],
    [activeNode, enrichedNodes, graph.edges],
  )

  const handleSubjectChange = (subjectId: SubjectId) => {
    const nextGraph = getSubjectKnowledgeGraph(subjectId)
    setSelectedSubject(subjectId)
    setSelectedNodeId(
      nextGraph.nodes[nextGraph.nodes.length - 1]?.id ?? nextGraph.nodes[0].id,
    )
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  return (
    <div className="space-y-6">
      {/* Deep Navy Header Banner */}
      <section className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-7">
        <div
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-violet-soft-600/24 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-progress-500/16 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-soft-600/25 px-3 py-1 text-xs font-medium text-violet-soft-100 ring-1 ring-inset ring-violet-soft-400/35">
                <Sparkles
                  className="h-3.5 w-3.5 text-violet-soft-400"
                  aria-hidden="true"
                />
                {kt.header.badge}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${
                  cycleValidation.isValidDag
                    ? 'bg-progress-500/15 text-progress-100 ring-progress-300/30'
                    : 'bg-rose-500/20 text-rose-100 ring-rose-300/40'
                }`}
              >
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                {cycleValidation.isValidDag
                  ? kt.header.dagValidBadge
                  : kt.header.dagCycleWarning}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-progress-300 ring-1 ring-white/15">
                <GitFork className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {kt.header.title}
              </h2>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              {kt.header.subtitle}
            </p>
            <p className="mt-1.5 text-xs font-medium text-progress-300">
              {kt.header.edgeDirectionNote}
            </p>
          </div>

          <Link
            to="/dashboard/lgf"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
          >
            <Brain className="h-4 w-4 text-progress-300" aria-hidden="true" />
            <span>{kt.header.openLgfButton}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Source Switcher */}
        {hasSessionData && (
          <div className="relative z-10 mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
            <span className="text-xs font-medium text-slate-300">
              {kt.source.label}:
            </span>
            <div
              className="inline-flex rounded-lg bg-white/10 p-1 ring-1 ring-white/15"
              role="group"
              aria-label={kt.source.label}
            >
              <button
                type="button"
                onClick={() => setSelectedSource('sample_demo')}
                aria-pressed={effectiveSource === 'sample_demo'}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300 ${
                  effectiveSource === 'sample_demo'
                    ? 'bg-white text-navy-900'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {kt.source.sample}
              </button>
              <button
                type="button"
                onClick={() => setSelectedSource('session_assessment')}
                aria-pressed={effectiveSource === 'session_assessment'}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300 ${
                  effectiveSource === 'session_assessment'
                    ? 'bg-white text-navy-900'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {kt.source.session}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Transparent Evidence Source Notice */}
      <div
        role="status"
        className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-relaxed text-slate-700 ${
          effectiveSource === 'sample_demo'
            ? 'border-violet-soft-100 bg-violet-soft-50/80'
            : 'border-progress-100 bg-progress-50/80'
        }`}
      >
        <Info
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            effectiveSource === 'sample_demo'
              ? 'text-violet-soft-600'
              : 'text-progress-700'
          }`}
          aria-hidden="true"
        />
        <p>
          {effectiveSource === 'sample_demo'
            ? kt.source.sampleNotice
            : kt.source.sessionNotice}
        </p>
      </div>

      {/* Filters & Zoom Controls */}
      <KnowledgeGraphFilters
        selectedSubject={selectedSubject}
        zoom={zoom}
        onSelectSubject={handleSubjectChange}
        onZoomIn={() => setZoom((z) => Math.min(1.55, Number((z + 0.15).toFixed(2))))}
        onZoomOut={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
        onFitToScreen={() => {
          setZoom(1)
          setPan({ x: 0, y: 0 })
        }}
      />

      {/* Graph Canvas + Selected Node Detail Panel */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <KnowledgeGraphCanvas
            viewBoxWidth={graph.viewBoxWidth}
            viewBoxHeight={graph.viewBoxHeight}
            nodes={enrichedNodes}
            edges={graph.edges}
            selectedNodeId={activeNode?.id ?? null}
            zoom={zoom}
            pan={pan}
            onPanChange={setPan}
            onSelectNode={setSelectedNodeId}
          />
          <KnowledgeGraphLegend />
        </div>

        <div className="xl:col-span-4">
          <ConceptDetailPanel
            node={activeNode}
            prerequisites={directPrerequisites}
            dependents={directDependents}
            onSelectNode={setSelectedNodeId}
          />
        </div>
      </div>

      {/* Learning Path Explorer */}
      {activeNode && (
        <LearningPathExplorer
          nodes={enrichedNodes}
          targetNodeId={activeNode.id}
          steps={learningPathSteps}
          onSelectTarget={setSelectedNodeId}
        />
      )}
    </div>
  )
}

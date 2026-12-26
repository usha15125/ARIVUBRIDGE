import {
  AlertCircle,
  ArrowRight,
  Brain,
  CheckCircle2,
  GitFork,
  Info,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ConceptDetailPanel } from '../../components/knowledge-graph/ConceptDetailPanel'
import { KnowledgeGraphCanvas } from '../../components/knowledge-graph/KnowledgeGraphCanvas'
import { KnowledgeGraphFilters } from '../../components/knowledge-graph/KnowledgeGraphFilters'
import { KnowledgeGraphLegend } from '../../components/knowledge-graph/KnowledgeGraphLegend'
import { LearningPathExplorer } from '../../components/knowledge-graph/LearningPathExplorer'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import { KNOWLEDGE_GRAPH_TRANSLATIONS } from '../../i18n/knowledgeGraphTranslations'
import { PERSISTENT_KNOWLEDGE_GRAPH_TRANSLATIONS } from '../../i18n/persistentKnowledgeGraphTranslations'
import {
  fetchMyConceptPathway,
  fetchMyKnowledgeGraph,
} from '../../services/apiClient'
import {
  layoutApiKnowledgeGraph,
  mapApiPathwayToSteps,
} from '../../services/knowledgeGraphApiMapper'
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
  SAMPLE_LGF_EVIDENCE,
} from '../../services/lgfService'
import type { SubjectId } from '../../types/assessment'
import type {
  ApiConceptPathwayResponse,
  ApiKnowledgeGraphResponse,
} from '../../types/knowledgeGraphApi'

type ViewMode = 'live' | 'sample_demo'

export function KnowledgeGraphPage() {
  const { language } = useLanguage()
  const { session, isAuthenticated } = useAuth()
  const kt = KNOWLEDGE_GRAPH_TRANSLATIONS[language]
  const pkt = PERSISTENT_KNOWLEDGE_GRAPH_TRANSLATIONS[language]

  const accessToken = isAuthenticated ? (session?.access_token ?? null) : null
  const [viewMode, setViewMode] = useState<ViewMode>(
    accessToken ? 'live' : 'sample_demo',
  )
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('statistics')
  const [selectedTopicId, setSelectedTopicId] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedNodeId, setSelectedNodeId] = useState<string>('')
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })

  const [liveGraph, setLiveGraph] = useState<ApiKnowledgeGraphResponse | null>(
    null,
  )
  const [livePathway, setLivePathway] =
    useState<ApiConceptPathwayResponse | null>(null)
  const [loading, setLoading] = useState(Boolean(accessToken))
  const [loadError, setLoadError] = useState(false)
  const [reloadCount, setReloadCount] = useState(0)

  const activeMode: ViewMode = accessToken ? viewMode : 'sample_demo'
  const isLiveLoading = Boolean(accessToken) && activeMode === 'live' && loading

  // Fetch student-specific knowledge graph from FastAPI when authenticated.
  useEffect(() => {
    if (!accessToken || activeMode !== 'live') return
    const controller = new AbortController()
    void fetchMyKnowledgeGraph(
      accessToken,
      {
        subjectId: selectedSubject,
        topicId: selectedTopicId || undefined,
        search: searchQuery || undefined,
      },
      controller.signal,
    )
      .then((res) => {
        if (controller.signal.aborted) return
        setLiveGraph(res)
        setLoadError(false)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoadError(true)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })
    return () => controller.abort()
  }, [accessToken, activeMode, reloadCount, searchQuery, selectedSubject, selectedTopicId])

  // Static sample preview fallback (unauthenticated visitors or explicit opt-in demo toggle).
  const sampleLgfAnalysis = useMemo(
    () => analyzeLgfEvidence(SAMPLE_LGF_EVIDENCE, 'sample_demo'),
    [],
  )
  const sampleGraph = useMemo(
    () => getSubjectKnowledgeGraph(selectedSubject),
    [selectedSubject],
  )
  const sampleEnrichedNodes = useMemo(
    () => attachLgfEvidenceToGraph(sampleGraph, sampleLgfAnalysis),
    [sampleGraph, sampleLgfAnalysis],
  )
  const sampleCycleValidation = useMemo(
    () => validateGraphCycles(sampleGraph.nodes, sampleGraph.edges),
    [sampleGraph],
  )

  const liveLaidOut = useMemo(() => {
    if (!liveGraph) return null
    return layoutApiKnowledgeGraph(liveGraph.nodes, liveGraph.edges)
  }, [liveGraph])

  const displayedGraph =
    activeMode === 'live' && liveLaidOut
      ? liveLaidOut
      : {
          viewBoxWidth: sampleGraph.viewBoxWidth,
          viewBoxHeight: sampleGraph.viewBoxHeight,
          nodes: sampleEnrichedNodes,
          edges: sampleGraph.edges,
        }

  const isValidDag =
    activeMode === 'live' && liveGraph
      ? liveGraph.validation.is_valid_dag
      : sampleCycleValidation.isValidDag

  const activeNode =
    displayedGraph.nodes.find((node) => node.id === selectedNodeId) ??
    displayedGraph.nodes[displayedGraph.nodes.length - 1] ??
    null

  // Fetch personalized learning pathway for the selected concept in live mode.
  useEffect(() => {
    if (!accessToken || activeMode !== 'live' || !activeNode) return
    const controller = new AbortController()
    void fetchMyConceptPathway(accessToken, activeNode.id, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setLivePathway(res)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLivePathway(null)
        }
      })
    return () => controller.abort()
  }, [accessToken, activeMode, activeNode])

  const directPrerequisites = useMemo(
    () =>
      activeNode
        ? getDirectPrerequisites(
            activeNode.id,
            displayedGraph.nodes,
            displayedGraph.edges,
          )
        : [],
    [activeNode, displayedGraph.edges, displayedGraph.nodes],
  )

  const directDependents = useMemo(
    () =>
      activeNode
        ? getDirectDependents(
            activeNode.id,
            displayedGraph.nodes,
            displayedGraph.edges,
          )
        : [],
    [activeNode, displayedGraph.edges, displayedGraph.nodes],
  )

  const learningPathSteps = useMemo(() => {
    if (!activeNode) return []
    if (
      activeMode === 'live' &&
      livePathway &&
      livePathway.target_concept_id === activeNode.id
    ) {
      return mapApiPathwayToSteps(livePathway)
    }
    return buildLearningPath(
      activeNode.id,
      displayedGraph.nodes,
      displayedGraph.edges,
    )
  }, [activeMode, activeNode, displayedGraph.edges, displayedGraph.nodes, livePathway])

  const suggestedNextConcept =
    activeMode === 'live' &&
    livePathway &&
    activeNode &&
    livePathway.target_concept_id === activeNode.id
      ? livePathway.suggested_next_concept
      : null

  const handleSubjectChange = (subjectId: SubjectId) => {
    setSelectedSubject(subjectId)
    setSelectedTopicId('')
    setSearchQuery('')
    setSelectedNodeId('')
    setLivePathway(null)
    setZoom(1)
    setPan({ x: 0, y: 0 })
    if (accessToken && activeMode === 'live') {
      setLoading(true)
      setLoadError(false)
    }
  }

  const handleRetryLoad = () => {
    setLoading(true)
    setLoadError(false)
    setReloadCount((c) => c + 1)
  }

  const handleClearFilters = () => {
    setSelectedTopicId('')
    setSearchQuery('')
    if (accessToken && activeMode === 'live') {
      setLoading(true)
    }
  }

  const handleSelectNode = (nodeId: string) => {
    setSelectedNodeId(nodeId)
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
                  isValidDag
                    ? 'bg-progress-500/15 text-progress-100 ring-progress-300/30'
                    : 'bg-rose-500/20 text-rose-100 ring-rose-300/40'
                }`}
              >
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                {isValidDag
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

        {/* Source Switcher (strictly separates live PostgreSQL data from demo preview) */}
        {accessToken && (
          <div className="relative z-10 mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
            {activeMode === 'live' ? (
              <button
                type="button"
                onClick={() => {
                  setViewMode('sample_demo')
                  setSelectedNodeId('')
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/20 bg-white/8 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
              >
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{pkt.openSamplePreview}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setViewMode('live')
                  setSelectedNodeId('')
                  setLoading(true)
                  setLoadError(false)
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{pkt.returnToLive}</span>
              </button>
            )}
          </div>
        )}
      </section>

      {/* Transparent Evidence Source Notice */}
      <div
        role="status"
        className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-relaxed text-slate-700 ${
          activeMode === 'sample_demo'
            ? 'border-violet-soft-100 bg-violet-soft-50/80'
            : 'border-progress-100 bg-progress-50/80'
        }`}
      >
        {activeMode === 'sample_demo' ? (
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-violet-soft-600"
            aria-hidden="true"
          />
        ) : (
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-progress-700"
            aria-hidden="true"
          />
        )}
        <div className="space-y-1">
          <p>
            {activeMode === 'sample_demo' ? (
              kt.source.sampleNotice
            ) : (
              <>
                <strong className="font-semibold text-navy-900">
                  {pkt.liveNoticeTitle}:
                </strong>{' '}
                {pkt.liveNoticeMessage}
              </>
            )}
          </p>
          {activeMode === 'live' && liveGraph && !liveGraph.has_real_evidence && (
            <p className="font-medium text-royal-700">{pkt.noEvidenceBanner}</p>
          )}
        </div>
      </div>

      {/* Filters & Zoom Controls */}
      <KnowledgeGraphFilters
        selectedSubject={selectedSubject}
        zoom={zoom}
        topics={activeMode === 'live' ? liveGraph?.topics : undefined}
        selectedTopicId={selectedTopicId}
        searchQuery={searchQuery}
        onSelectSubject={handleSubjectChange}
        onSelectTopic={
          activeMode === 'live'
            ? (topicId) => {
                setSelectedTopicId(topicId)
                setSelectedNodeId('')
                setLoading(true)
              }
            : undefined
        }
        onSearchChange={
          activeMode === 'live'
            ? (query) => {
                setSearchQuery(query)
                setSelectedNodeId('')
              }
            : undefined
        }
        onZoomIn={() => setZoom((z) => Math.min(1.55, Number((z + 0.15).toFixed(2))))}
        onZoomOut={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
        onFitToScreen={() => {
          setZoom(1)
          setPan({ x: 0, y: 0 })
        }}
      />

      {/* Loading / Error / Empty Filter States */}
      {isLiveLoading && !liveGraph && (
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-14 text-center shadow-[var(--shadow-card)]"
        >
          <Loader2
            className="h-7 w-7 animate-spin text-royal-600"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-slate-700">
            {pkt.loadingTitle}
          </p>
        </div>
      )}

      {activeMode === 'live' && !isLiveLoading && loadError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center"
        >
          <AlertCircle
            className="mx-auto h-7 w-7 text-rose-600"
            aria-hidden="true"
          />
          <h3 className="mt-3 text-base font-bold text-rose-950">
            {pkt.loadErrorTitle}
          </h3>
          <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-rose-900">
            {pkt.loadErrorMessage}
          </p>
          <button
            type="button"
            onClick={handleRetryLoad}
            className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-royal-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{pkt.retryButton}</span>
          </button>
        </div>
      )}

      {activeMode === 'live' &&
        !isLiveLoading &&
        !loadError &&
        liveGraph &&
        displayedGraph.nodes.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <h3 className="text-base font-bold text-navy-900">
              {pkt.emptyFilterTitle}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              {pkt.emptyFilterMessage}
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
            >
              {pkt.clearFiltersButton}
            </button>
          </div>
        )}

      {/* Graph Canvas + Selected Node Detail Panel */}
      {(activeMode === 'sample_demo' ||
        (!loadError && liveGraph && displayedGraph.nodes.length > 0)) && (
        <>
          <div className="grid gap-6 xl:grid-cols-12">
            <div className="space-y-4 xl:col-span-8">
              <KnowledgeGraphCanvas
                viewBoxWidth={displayedGraph.viewBoxWidth}
                viewBoxHeight={displayedGraph.viewBoxHeight}
                nodes={displayedGraph.nodes}
                edges={displayedGraph.edges}
                selectedNodeId={activeNode?.id ?? null}
                zoom={zoom}
                pan={pan}
                onPanChange={setPan}
                onSelectNode={handleSelectNode}
              />
              <KnowledgeGraphLegend />
            </div>

            <div className="xl:col-span-4">
              <ConceptDetailPanel
                node={activeNode}
                prerequisites={directPrerequisites}
                dependents={directDependents}
                suggestedNextConcept={suggestedNextConcept}
                onSelectNode={handleSelectNode}
              />
            </div>
          </div>

          {activeNode && (
            <LearningPathExplorer
              nodes={displayedGraph.nodes}
              targetNodeId={activeNode.id}
              steps={learningPathSteps}
              directPrerequisites={
                activeMode === 'live' &&
                livePathway &&
                livePathway.target_concept_id === activeNode.id
                  ? livePathway.direct_prerequisites
                  : directPrerequisites
              }
              onSelectTarget={handleSelectNode}
            />
          )}
        </>
      )}
    </div>
  )
}

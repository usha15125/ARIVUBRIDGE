import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Brain,
  ClipboardCheck,
  GitFork,
  Lightbulb,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { UpcomingSectionPanel } from '../../components/dashboard/UpcomingSectionPanel'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import {
  MY_LEARNING_TRANSLATIONS,
  type MyLearningStatusFilter,
} from '../../i18n/myLearningTranslations'
import {
  ApiError,
  fetchMyAcademicMonitor,
  fetchMyKnowledgeGraph,
} from '../../services/apiClient'
import type {
  ApiAcademicMonitorResponse,
  ApiMonitorRecommendation,
} from '../../types/academicMonitorApi'
import type {
  ApiKnowledgeGraphNode,
  ApiKnowledgeGraphResponse,
} from '../../types/knowledgeGraphApi'
import type { LgfConceptStatus } from '../../types/lgf'

const STATUS_FILTERS: MyLearningStatusFilter[] = [
  'all',
  'assessed',
  'not_assessed',
  'needs_more_practice',
  'developing',
  'strong_evidence',
]

const STATUS_BADGE_CLASSES: Record<LgfConceptStatus, string> = {
  strong_evidence: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  developing: 'border-progress-100 bg-progress-50 text-progress-800',
  needs_more_practice: 'border-amber-200 bg-amber-50 text-amber-900',
  not_assessed: 'border-slate-200 bg-slate-100 text-slate-600',
}

function formatDate(iso: string, lang: 'en' | 'ta' | 'hi'): string {
  const locale = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function MyLearningPage() {
  const { language } = useLanguage()
  const { session, isAuthenticated } = useAuth()
  const mt = MY_LEARNING_TRANSLATIONS[language]

  const accessToken = isAuthenticated ? (session?.access_token ?? null) : null

  const [graph, setGraph] = useState<ApiKnowledgeGraphResponse | null>(null)
  const [monitor, setMonitor] = useState<ApiAcademicMonitorResponse | null>(null)
  const [loading, setLoading] = useState(Boolean(accessToken))
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<MyLearningStatusFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    void Promise.all([
      fetchMyKnowledgeGraph(accessToken, undefined, controller.signal),
      fetchMyAcademicMonitor(accessToken, controller.signal),
    ])
      .then(([graphRes, monitorRes]) => {
        if (controller.signal.aborted) return
        setGraph(graphRes)
        setMonitor(monitorRes)
        setLoadError(null)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setGraph(null)
        setMonitor(null)
        setLoadError(err instanceof ApiError ? err.message : mt.errorMessage)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [accessToken, reloadCount, mt.errorMessage])

  const handleRetry = () => {
    setLoading(true)
    setLoadError(null)
    setReloadCount((c) => c + 1)
  }

  const nodesById = useMemo(() => {
    const map = new Map<string, ApiKnowledgeGraphNode>()
    for (const node of graph?.nodes ?? []) {
      map.set(node.id, node)
    }
    return map
  }, [graph])

  const prereqsByTarget = useMemo(() => {
    const map = new Map<string, ApiKnowledgeGraphNode[]>()
    for (const edge of graph?.edges ?? []) {
      const sourceNode = nodesById.get(edge.source_id)
      if (!sourceNode) continue
      const existing = map.get(edge.target_id) ?? []
      existing.push(sourceNode)
      map.set(edge.target_id, existing)
    }
    return map
  }, [graph, nodesById])

  const filteredNodes = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()
    return (graph?.nodes ?? []).filter((node) => {
      if (selectedSubjectId !== 'all' && node.subject_id !== selectedSubjectId) {
        return false
      }
      if (statusFilter === 'assessed' && node.total_attempts === 0) {
        return false
      }
      if (
        statusFilter !== 'all' &&
        statusFilter !== 'assessed' &&
        node.status !== statusFilter
      ) {
        return false
      }
      if (normalizedQuery) {
        const hay = [
          node.label.en,
          node.label.ta,
          node.label.hi,
          node.topic_name.en,
          node.topic_name.ta,
          node.topic_name.hi,
          node.description.en,
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(normalizedQuery)) return false
      }
      return true
    })
  }, [graph, selectedSubjectId, statusFilter, searchQuery])

  const groupedBySubjectAndTopic = useMemo(() => {
    if (!graph) return []
    const topicsById = new Map(graph.topics.map((t) => [t.id, t]))
    const result: Array<{
      subject: (typeof graph.subjects)[number]
      topics: Array<{
        topic: (typeof graph.topics)[number]
        nodes: ApiKnowledgeGraphNode[]
      }>
    }> = []

    for (const subject of graph.subjects) {
      if (selectedSubjectId !== 'all' && subject.id !== selectedSubjectId) {
        continue
      }
      const subjectNodes = filteredNodes.filter((n) => n.subject_id === subject.id)
      if (subjectNodes.length === 0) continue

      const topicOrder: string[] = []
      const topicMap = new Map<string, ApiKnowledgeGraphNode[]>()
      for (const node of subjectNodes) {
        if (!topicMap.has(node.topic_id)) {
          topicOrder.push(node.topic_id)
          topicMap.set(node.topic_id, [])
        }
        topicMap.get(node.topic_id)!.push(node)
      }

      const topics = topicOrder
        .map((topicId) => {
          const topic = topicsById.get(topicId)
          if (!topic) return null
          return { topic, nodes: topicMap.get(topicId) ?? [] }
        })
        .filter((entry): entry is NonNullable<typeof entry> => entry !== null)

      if (topics.length > 0) {
        result.push({ subject, topics })
      }
    }
    return result
  }, [graph, filteredNodes, selectedSubjectId])

  const renderRecommendationReason = (rec: ApiMonitorRecommendation): string => {
    const subjectTitle = rec.subject_title[language]
    const conceptTitle = rec.concept_label?.[language] ?? ''
    const prereqTitle = rec.prerequisite_label?.[language] ?? ''
    switch (rec.reason_code) {
      case 'why_prereq':
        return mt.recommendations.reasons.why_prereq(prereqTitle, conceptTitle)
      case 'why_practice':
        return mt.recommendations.reasons.why_practice(conceptTitle)
      case 'why_evidence':
        return mt.recommendations.reasons.why_evidence(conceptTitle)
      case 'why_goal':
        return mt.recommendations.reasons.why_goal(subjectTitle)
      default:
        return mt.recommendations.reasons.why_start_diagnostic(subjectTitle)
    }
  }

  // Preserve honest preview screen for unauthenticated visitors.
  if (!accessToken) {
    return <UpcomingSectionPanel section="learning" />
  }

  const totalAssessed = (graph?.nodes ?? []).filter((n) => n.total_attempts > 0).length
  const totalNotAssessed = (graph?.nodes ?? []).filter((n) => n.total_attempts === 0).length
  const recommendations = (monitor?.recommendations ?? []).slice(0, 4)

  return (
    <div className="space-y-6">
      {/* Deep Navy Hero Banner */}
      <section className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-7">
        <div
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-violet-soft-600/24 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-progress-500/16 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-progress-300 ring-1 ring-inset ring-white/15">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {mt.hero.badge}
          </span>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-progress-300 ring-1 ring-white/15">
              <BookOpen className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {mt.hero.title}
            </h2>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            {mt.hero.subtitle}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              to="/dashboard/assessment"
              className="inline-flex items-center gap-1.5 rounded-lg bg-royal-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-royal-700"
            >
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{mt.hero.links.assessment}</span>
            </Link>
            <Link
              to="/dashboard/knowledge-graph"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15"
            >
              <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{mt.hero.links.knowledgeGraph}</span>
            </Link>
            <Link
              to="/dashboard/lgf"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15"
            >
              <Brain className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{mt.hero.links.lgf}</span>
            </Link>
            <Link
              to="/dashboard/mentor"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15"
            >
              <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{mt.hero.links.mentor}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Honest Data Notice */}
      <div
        role="status"
        className="flex items-start gap-2.5 rounded-xl border border-progress-100 bg-progress-50/80 px-4 py-3 text-xs leading-relaxed text-slate-700"
      >
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-progress-700"
          aria-hidden="true"
        />
        <p>
          <strong className="font-semibold text-navy-900">
            {mt.notice.title}:
          </strong>{' '}
          {mt.notice.message}
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-14 text-center shadow-[var(--shadow-card)]"
        >
          <Loader2
            className="h-7 w-7 animate-spin text-royal-600"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-slate-700">{mt.loadingTitle}</p>
        </div>
      )}

      {/* Error */}
      {!loading && (loadError || !graph) && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center"
        >
          <AlertCircle
            className="mx-auto h-7 w-7 text-rose-600"
            aria-hidden="true"
          />
          <h3 className="mt-3 text-base font-bold text-rose-950">
            {mt.errorTitle}
          </h3>
          <p className="mx-auto mt-1 max-w-lg text-xs text-rose-800">
            {loadError || mt.errorMessage}
          </p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{mt.retryButton}</span>
          </button>
        </div>
      )}

      {/* Live Workspace */}
      {!loading && !loadError && graph && (
        <>
          {/* Evidence Summary Strip */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-slate-500">
                {mt.summary.subjects}
              </p>
              <p className="mt-1.5 text-2xl font-bold text-navy-900">
                {graph.subjects.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-slate-500">
                {mt.summary.topics}
              </p>
              <p className="mt-1.5 text-2xl font-bold text-navy-900">
                {graph.topics.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-slate-500">
                {mt.summary.assessed}
              </p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-700">
                {totalAssessed}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-slate-500">
                {mt.summary.notAssessed}
              </p>
              <p className="mt-1.5 text-2xl font-bold text-slate-600">
                {totalNotAssessed}
              </p>
            </div>
          </section>

          {/* Suggested Next Learning Actions */}
          <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lightbulb
                  className="h-4 w-4 text-violet-soft-600"
                  aria-hidden="true"
                />
                <h3 className="text-base font-bold text-navy-900">
                  {mt.recommendations.title}
                </h3>
              </div>
              <span className="rounded-full border border-violet-soft-100 bg-violet-soft-50 px-2.5 py-0.5 text-[10px] font-semibold text-violet-soft-800">
                {mt.recommendations.badge}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {mt.recommendations.subtitle}
            </p>

            {recommendations.length === 0 ? (
              <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-4 py-3 text-xs text-slate-600">
                {mt.recommendations.emptyText}
              </p>
            ) : (
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {recommendations.map((rec) => (
                  <li
                    key={rec.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-xs"
                  >
                    <p className="leading-relaxed text-slate-700">
                      {renderRecommendationReason(rec)}
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-navy-900">
                        {rec.subject_title[language]}
                      </span>
                      <Link
                        to={rec.action_path || `/dashboard/assessment/${rec.subject_id}`}
                        className="inline-flex items-center gap-1 font-semibold text-royal-600 hover:text-royal-700"
                      >
                        <span>{mt.recommendations.actionOpen}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Subject / Status / Search Filters */}
          <section className="space-y-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)] sm:p-5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedSubjectId('all')}
                aria-pressed={selectedSubjectId === 'all'}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selectedSubjectId === 'all'
                    ? 'border-royal-600 bg-royal-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {mt.filters.allSubjects}
              </button>
              {graph.subjects.map((subject) => (
                <button
                  key={subject.id}
                  type="button"
                  onClick={() => setSelectedSubjectId(subject.id)}
                  aria-pressed={selectedSubjectId === subject.id}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selectedSubjectId === subject.id
                      ? 'border-royal-600 bg-royal-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {subject.title[language]}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1">
                <label
                  htmlFor="mylearning-status"
                  className="block text-[11px] font-semibold text-slate-600"
                >
                  {mt.filters.statusLabel}
                </label>
                <select
                  id="mylearning-status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as MyLearningStatusFilter)
                  }
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                >
                  {STATUS_FILTERS.map((s) => (
                    <option key={s} value={s}>
                      {mt.filters.statuses[s]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 sm:col-span-1 lg:col-span-2">
                <label
                  htmlFor="mylearning-search"
                  className="block text-[11px] font-semibold text-slate-600"
                >
                  {mt.filters.searchLabel}
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="mylearning-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={mt.filters.searchPlaceholder}
                    className="h-9 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-xs text-navy-900 placeholder:text-slate-400 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Subjects -> Topics -> Concepts */}
          {graph.subjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <h3 className="text-base font-bold text-navy-900">
                {mt.empty.noCatalogTitle}
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">
                {mt.empty.noCatalogMessage}
              </p>
            </div>
          ) : groupedBySubjectAndTopic.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <h3 className="text-base font-bold text-navy-900">
                {mt.empty.noMatchesTitle}
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">
                {mt.empty.noMatchesMessage}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSubjectId('all')
                  setStatusFilter('all')
                  setSearchQuery('')
                }}
                className="mt-4 cursor-pointer rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700"
              >
                {mt.filters.clearFilters}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {groupedBySubjectAndTopic.map(({ subject, topics }) => (
                <section
                  key={subject.id}
                  className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                    <div>
                      <h3 className="text-lg font-bold tracking-tight text-navy-900">
                        {subject.title[language]}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {subject.description[language]}
                      </p>
                    </div>
                    <Link
                      to={`/dashboard/assessment/${subject.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-royal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-royal-700"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{mt.card.links.assess}</span>
                    </Link>
                  </div>

                  <div className="mt-5 space-y-5">
                    {topics.map(({ topic, nodes }) => (
                      <div key={topic.id} className="space-y-3">
                        <div>
                          <h4 className="text-sm font-bold text-navy-900">
                            {topic.name[language]}
                          </h4>
                          <p className="text-xs text-slate-500">
                            {topic.description[language]}
                          </p>
                        </div>

                        <div className="grid gap-3 md:grid-cols-2">
                          {nodes.map((node) => {
                            const isAssessed = node.total_attempts > 0
                            const prereqs = prereqsByTarget.get(node.id) ?? []
                            return (
                              <article
                                key={node.id}
                                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-xs"
                              >
                                <div className="space-y-2">
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <h5 className="text-sm font-bold text-navy-900">
                                      {node.label[language]}
                                    </h5>
                                    <span
                                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_BADGE_CLASSES[node.status]}`}
                                    >
                                      {mt.card.statuses[node.status]}
                                    </span>
                                  </div>

                                  <p className="leading-relaxed text-slate-600">
                                    {node.description[language]}
                                  </p>

                                  {/* Real evidence vs honest Not Assessed state */}
                                  {isAssessed ? (
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-emerald-100 bg-white px-3 py-2 text-[11px] text-slate-700">
                                      <span className="font-semibold text-emerald-700">
                                        {mt.card.assessedBadge}
                                      </span>
                                      <span>
                                        {mt.card.attemptsLabel(
                                          node.correct_count,
                                          node.total_attempts,
                                        )}
                                      </span>
                                      {node.accuracy_percent !== null && (
                                        <span className="font-semibold text-navy-900">
                                          {mt.card.accuracyLabel(
                                            node.accuracy_percent,
                                          )}
                                        </span>
                                      )}
                                      <span>
                                        {mt.card.confidenceLabel}:{' '}
                                        {mt.card.confidence[node.confidence]}
                                      </span>
                                      {node.last_assessed_at && (
                                        <span className="text-slate-500">
                                          {mt.card.lastAssessedLabel}:{' '}
                                          {formatDate(
                                            node.last_assessed_at,
                                            language,
                                          )}
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <p className="rounded-lg border border-dashed border-slate-300 bg-white/80 px-3 py-2 text-[11px] text-slate-500">
                                      <strong className="font-semibold text-slate-700">
                                        {mt.card.notAssessedBadge}:
                                      </strong>{' '}
                                      {mt.card.noEvidenceText}
                                    </p>
                                  )}

                                  {/* Real Prerequisite Relationships */}
                                  <p className="text-[11px] text-slate-500">
                                    <strong className="font-semibold text-slate-700">
                                      {mt.card.prerequisitesLabel}:
                                    </strong>{' '}
                                    {prereqs.length > 0
                                      ? prereqs
                                          .map((p) => p.label[language])
                                          .join(', ')
                                      : mt.card.noPrerequisitesLabel}
                                  </p>
                                </div>

                                {/* Navigation Actions */}
                                <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-200/80 pt-3">
                                  <Link
                                    to={`/dashboard/assessment/${node.subject_id}`}
                                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-royal-700 hover:bg-royal-50"
                                  >
                                    <ClipboardCheck
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    <span>{mt.card.links.assess}</span>
                                  </Link>
                                  <Link
                                    to="/dashboard/knowledge-graph"
                                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                                  >
                                    <GitFork className="h-3 w-3" aria-hidden="true" />
                                    <span>{mt.card.links.graph}</span>
                                  </Link>
                                  <Link
                                    to="/dashboard/lgf"
                                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                                  >
                                    <Brain className="h-3 w-3" aria-hidden="true" />
                                    <span>{mt.card.links.lgf}</span>
                                  </Link>
                                  <Link
                                    to="/dashboard/mentor"
                                    className="inline-flex items-center gap-1 rounded-md border border-violet-soft-100 bg-violet-soft-50 px-2.5 py-1 text-[11px] font-semibold text-violet-soft-800 hover:bg-violet-soft-100"
                                  >
                                    <MessageSquareText
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    <span>{mt.card.links.mentor}</span>
                                  </Link>
                                </div>
                              </article>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

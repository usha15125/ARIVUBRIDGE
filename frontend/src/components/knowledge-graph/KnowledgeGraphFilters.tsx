import { Maximize2, Search, ZoomIn, ZoomOut } from 'lucide-react'
import { ASSESSMENT_SUBJECTS } from '../../data/assessmentQuestionBank'
import { useLanguage } from '../../hooks/useLanguage'
import { KNOWLEDGE_GRAPH_TRANSLATIONS } from '../../i18n/knowledgeGraphTranslations'
import { PERSISTENT_KNOWLEDGE_GRAPH_TRANSLATIONS } from '../../i18n/persistentKnowledgeGraphTranslations'
import type { SubjectId } from '../../types/assessment'
import type { ApiGraphTopicSummary } from '../../types/knowledgeGraphApi'

interface KnowledgeGraphFiltersProps {
  selectedSubject: SubjectId
  zoom: number
  topics?: ApiGraphTopicSummary[]
  selectedTopicId?: string
  searchQuery?: string
  onSelectSubject: (subjectId: SubjectId) => void
  onSelectTopic?: (topicId: string) => void
  onSearchChange?: (query: string) => void
  onZoomIn: () => void
  onZoomOut: () => void
  onFitToScreen: () => void
}

export function KnowledgeGraphFilters({
  selectedSubject,
  zoom,
  topics,
  selectedTopicId = '',
  searchQuery = '',
  onSelectSubject,
  onSelectTopic,
  onSearchChange,
  onZoomIn,
  onZoomOut,
  onFitToScreen,
}: KnowledgeGraphFiltersProps) {
  const { language } = useLanguage()
  const kt = KNOWLEDGE_GRAPH_TRANSLATIONS[language]
  const pkt = PERSISTENT_KNOWLEDGE_GRAPH_TRANSLATIONS[language]

  return (
    <div className="space-y-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Subject Selector Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">
            {kt.filters.subjectLabel}:
          </span>
          <div
            className="inline-flex flex-wrap gap-1 rounded-lg border border-slate-200/80 bg-slate-100 p-1"
            role="group"
            aria-label={kt.filters.subjectLabel}
          >
            {ASSESSMENT_SUBJECTS.map((subject) => {
              const active = selectedSubject === subject.id
              return (
                <button
                  key={subject.id}
                  type="button"
                  onClick={() => onSelectSubject(subject.id)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                    active
                      ? 'bg-white font-semibold text-navy-900 shadow-xs ring-1 ring-slate-200/80'
                      : 'font-medium text-slate-600 hover:bg-white/60 hover:text-navy-900'
                  }`}
                >
                  {subject.title[language]}
                </button>
              )
            })}
          </div>
        </div>

        {/* Zoom & Fit Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="hidden text-[11px] text-slate-500 xl:inline">
            {kt.filters.panHint}
          </span>

          <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={onZoomOut}
              disabled={zoom <= 0.65}
              aria-label={kt.filters.zoomOut}
              title={kt.filters.zoomOut}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-navy-900 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ZoomOut className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="min-w-12 text-center text-xs font-semibold text-navy-900">
              {Math.round(zoom * 100)}%
            </span>

            <button
              type="button"
              onClick={onZoomIn}
              disabled={zoom >= 1.55}
              aria-label={kt.filters.zoomIn}
              title={kt.filters.zoomIn}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-navy-900 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ZoomIn className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onFitToScreen}
              aria-label={kt.filters.fitToScreen}
              title={kt.filters.fitToScreen}
              className="ml-0.5 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-navy-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{kt.filters.fitToScreen}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Optional Topic Filter & Concept Search (live backend mode) */}
      {(onSelectTopic || onSearchChange) && (
        <div className="grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
          {onSelectTopic && topics && (
            <div className="space-y-1">
              <label
                htmlFor="kg-topic-filter"
                className="block text-[11px] font-semibold text-slate-600"
              >
                {pkt.topicFilterLabel}
              </label>
              <select
                id="kg-topic-filter"
                value={selectedTopicId}
                onChange={(e) => onSelectTopic(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
              >
                <option value="">{pkt.allTopics}</option>
                {topics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.name[language]}
                  </option>
                ))}
              </select>
            </div>
          )}

          {onSearchChange && (
            <div className="space-y-1">
              <label
                htmlFor="kg-search-input"
                className="block text-[11px] font-semibold text-slate-600"
              >
                {pkt.searchLabel}
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute inset-y-0 left-2.5 my-auto h-3.5 w-3.5 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="kg-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={pkt.searchPlaceholder}
                  className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 text-xs text-navy-900 placeholder:text-slate-400 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

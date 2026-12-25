import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react'
import { ASSESSMENT_SUBJECTS } from '../../data/assessmentQuestionBank'
import { useLanguage } from '../../hooks/useLanguage'
import { KNOWLEDGE_GRAPH_TRANSLATIONS } from '../../i18n/knowledgeGraphTranslations'
import type { SubjectId } from '../../types/assessment'

interface KnowledgeGraphFiltersProps {
  selectedSubject: SubjectId
  zoom: number
  onSelectSubject: (subjectId: SubjectId) => void
  onZoomIn: () => void
  onZoomOut: () => void
  onFitToScreen: () => void
}

export function KnowledgeGraphFilters({
  selectedSubject,
  zoom,
  onSelectSubject,
  onZoomIn,
  onZoomOut,
  onFitToScreen,
}: KnowledgeGraphFiltersProps) {
  const { language } = useLanguage()
  const kt = KNOWLEDGE_GRAPH_TRANSLATIONS[language]

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)] lg:flex-row lg:items-center lg:justify-between">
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
  )
}

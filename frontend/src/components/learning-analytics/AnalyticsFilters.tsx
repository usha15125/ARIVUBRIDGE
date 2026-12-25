import { ChevronDown, RotateCcw } from 'lucide-react'
import {
  ASSESSMENT_QUESTIONS,
  ASSESSMENT_SUBJECTS,
  ASSESSMENT_TOPICS,
} from '../../data/assessmentQuestionBank'
import { useLanguage } from '../../hooks/useLanguage'
import { LEARNING_ANALYTICS_TRANSLATIONS } from '../../i18n/learningAnalyticsTranslations'
import type { SubjectId } from '../../types/assessment'
import type { AnalyticsFilterState } from '../../types/learningAnalytics'

interface AnalyticsFiltersProps {
  filters: AnalyticsFilterState
  onChange: (next: AnalyticsFilterState) => void
  onReset: () => void
}

export function AnalyticsFilters({
  filters,
  onChange,
  onReset,
}: AnalyticsFiltersProps) {
  const { language } = useLanguage()
  const lat = LEARNING_ANALYTICS_TRANSLATIONS[language]

  const topics = ASSESSMENT_TOPICS.filter(
    (t) => filters.subject === 'all' || t.subjectId === filters.subject,
  )
  const concepts = ASSESSMENT_QUESTIONS.filter(
    (q) =>
      (filters.subject === 'all' || q.subjectId === filters.subject) &&
      (filters.topic === 'all' || q.topicId === filters.topic),
  )

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)] sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="space-y-1">
          <label
            htmlFor="analytics-subject"
            className="block text-xs font-semibold text-slate-700"
          >
            {lat.filters.subjectLabel}
          </label>
          <div className="relative">
            <select
              id="analytics-subject"
              value={filters.subject}
              onChange={(e) =>
                onChange({
                  ...filters,
                  subject: e.target.value as 'all' | SubjectId,
                  topic: 'all',
                  concept: 'all',
                })
              }
              className="h-10 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-3 pr-8 text-xs font-medium text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
            >
              <option value="all">{lat.filters.allSubjects}</option>
              {ASSESSMENT_SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title[language]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="analytics-topic"
            className="block text-xs font-semibold text-slate-700"
          >
            {lat.filters.topicLabel}
          </label>
          <div className="relative">
            <select
              id="analytics-topic"
              value={filters.topic}
              onChange={(e) =>
                onChange({
                  ...filters,
                  topic: e.target.value,
                  concept: 'all',
                })
              }
              className="h-10 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-3 pr-8 text-xs font-medium text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
            >
              <option value="all">{lat.filters.allTopics}</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name[language]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="analytics-concept"
            className="block text-xs font-semibold text-slate-700"
          >
            {lat.filters.conceptLabel}
          </label>
          <div className="relative">
            <select
              id="analytics-concept"
              value={filters.concept}
              onChange={(e) =>
                onChange({ ...filters, concept: e.target.value })
              }
              className="h-10 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-3 pr-8 text-xs font-medium text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
            >
              <option value="all">{lat.filters.allConcepts}</option>
              {concepts.map((c) => (
                <option key={c.conceptId} value={c.conceptId}>
                  {c.conceptLabel[language]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="analytics-period"
            className="block text-xs font-semibold text-slate-700"
          >
            {lat.filters.periodLabel}
          </label>
          <div className="relative">
            <select
              id="analytics-period"
              value={filters.period}
              onChange={(e) =>
                onChange({
                  ...filters,
                  period: e.target.value as AnalyticsFilterState['period'],
                })
              }
              className="h-10 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-3 pr-8 text-xs font-medium text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
            >
              <option value="all">{lat.filters.periodAll}</option>
              <option value="7d">{lat.filters.period7d}</option>
              <option value="30d">{lat.filters.period30d}</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-navy-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lat.filters.resetButton}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

import { ArrowLeft, ArrowRight, Check, Info } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { ASSESSMENT_TRANSLATIONS } from '../../i18n/assessmentTranslations'
import type { AssessmentSubject, AssessmentTopic } from '../../types/assessment'
import { PrimaryButton } from '../ui/PrimaryButton'

interface TopicSelectionViewProps {
  subject: AssessmentSubject
  topics: AssessmentTopic[]
  selectedTopicIds: string[]
  onToggleTopic: (topicId: string) => void
  onSelectAll: () => void
  onClearAll: () => void
  onBack: () => void
  onStart: () => void
}

export function TopicSelectionView({
  subject,
  topics,
  selectedTopicIds,
  onToggleTopic,
  onSelectAll,
  onClearAll,
  onBack,
  onStart,
}: TopicSelectionViewProps) {
  const { language } = useLanguage()
  const at = ASSESSMENT_TRANSLATIONS[language]
  const hasSelection = selectedTopicIds.length > 0

  return (
    <section
      aria-labelledby="assessment-topics-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-1 py-1 text-sm font-medium text-slate-600 transition-colors hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{at.topics.backToSubjects}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSelectAll}
            className="cursor-pointer rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-navy-900 transition-colors hover:border-slate-300 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            {at.topics.selectAll}
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="cursor-pointer rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            {at.topics.clearSelection}
          </button>
        </div>
      </div>

      <div className="mt-5">
        <h2
          id="assessment-topics-heading"
          className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl"
        >
          {at.topics.headingPrefix} {subject.title[language]}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">
          {at.topics.subheading}
        </p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {topics.map((topic) => {
          const isSelected = selectedTopicIds.includes(topic.id)
          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => onToggleTopic(topic.id)}
              aria-pressed={isSelected}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                isSelected
                  ? 'border-progress-600 bg-progress-50/70 ring-1 ring-progress-500/30'
                  : 'border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50'
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  isSelected
                    ? 'border-progress-600 bg-progress-600 text-white'
                    : 'border-slate-400 bg-white'
                }`}
                aria-hidden="true"
              >
                {isSelected && <Check className="h-3.5 w-3.5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-navy-900">
                  {topic.name[language]}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  {topic.description[language]}
                </p>
                <p className="mt-1.5 text-[11px] font-medium text-progress-700">
                  1 {at.topics.questionAvailable}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-navy-900">
            {selectedTopicIds.length} / {topics.length}{' '}
            {at.topics.selectedSummary}
          </p>
          {hasSelection ? (
            <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{at.topics.difficultyHint}</span>
            </p>
          ) : (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {at.topics.selectAtLeastOne}
            </p>
          )}
        </div>

        <PrimaryButton
          type="button"
          fullWidth={false}
          disabled={!hasSelection}
          onClick={onStart}
        >
          <span>{at.topics.startButton}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </PrimaryButton>
      </div>
    </section>
  )
}

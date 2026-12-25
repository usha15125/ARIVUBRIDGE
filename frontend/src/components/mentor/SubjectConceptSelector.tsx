import { ChevronDown, Globe } from 'lucide-react'
import {
  ASSESSMENT_QUESTIONS,
  ASSESSMENT_SUBJECTS,
} from '../../data/assessmentQuestionBank'
import { useLanguage } from '../../hooks/useLanguage'
import { LANGUAGE_OPTIONS } from '../../i18n/authTranslations'
import { MENTOR_TRANSLATIONS } from '../../i18n/mentorTranslations'
import type { SubjectId } from '../../types/assessment'
import type { LanguageCode } from '../../types/auth'

interface SubjectConceptSelectorProps {
  selectedSubject: SubjectId
  selectedConceptId: string
  responseLanguage: LanguageCode
  onSelectSubject: (subjectId: SubjectId) => void
  onSelectConcept: (conceptId: string) => void
  onSelectResponseLanguage: (code: LanguageCode) => void
}

export function SubjectConceptSelector({
  selectedSubject,
  selectedConceptId,
  responseLanguage,
  onSelectSubject,
  onSelectConcept,
  onSelectResponseLanguage,
}: SubjectConceptSelectorProps) {
  const { language } = useLanguage()
  const mt = MENTOR_TRANSLATIONS[language]
  const concepts = ASSESSMENT_QUESTIONS.filter(
    (q) => q.subjectId === selectedSubject,
  )

  return (
    <div className="grid gap-3 md:grid-cols-12">
      <div className="space-y-1 md:col-span-4">
        <label
          htmlFor="mentor-subject-select"
          className="block text-xs font-semibold text-slate-700"
        >
          {mt.selectors.subjectLabel}
        </label>
        <div className="relative">
          <select
            id="mentor-subject-select"
            value={selectedSubject}
            onChange={(e) => onSelectSubject(e.target.value as SubjectId)}
            className="h-10 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-3 pr-8 text-sm font-medium text-navy-900 transition-colors hover:border-slate-500 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
          >
            {ASSESSMENT_SUBJECTS.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.title[language]}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-slate-500"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="space-y-1 md:col-span-5">
        <label
          htmlFor="mentor-concept-select"
          className="block text-xs font-semibold text-slate-700"
        >
          {mt.selectors.conceptLabel}
        </label>
        <div className="relative">
          <select
            id="mentor-concept-select"
            value={selectedConceptId}
            onChange={(e) => onSelectConcept(e.target.value)}
            className="h-10 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-3 pr-8 text-sm font-medium text-navy-900 transition-colors hover:border-slate-500 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
          >
            {concepts.map((concept) => (
              <option key={concept.conceptId} value={concept.conceptId}>
                {concept.conceptLabel[language]}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-slate-500"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="space-y-1 md:col-span-3">
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
          <Globe className="h-3.5 w-3.5 text-progress-700" aria-hidden="true" />
          <span>{mt.selectors.responseLanguageLabel}</span>
        </span>
        <div
          className="grid h-10 grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
          role="group"
          aria-label={mt.selectors.responseLanguageLabel}
        >
          {LANGUAGE_OPTIONS.map((option) => {
            const active = responseLanguage === option.code
            return (
              <button
                key={option.code}
                type="button"
                onClick={() => onSelectResponseLanguage(option.code)}
                aria-pressed={active}
                title={mt.selectors.responseLanguageHint}
                lang={option.code}
                className={`cursor-pointer rounded-md text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                  active
                    ? 'bg-white font-semibold text-navy-900 shadow-xs'
                    : 'text-slate-600 hover:bg-white/60 hover:text-navy-900'
                }`}
              >
                {option.shortLabel}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

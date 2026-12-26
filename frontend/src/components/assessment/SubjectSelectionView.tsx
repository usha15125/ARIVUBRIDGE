import {
  ArrowRight,
  BarChart2,
  CheckCircle2,
  Clock,
  Code2,
  Sparkles,
} from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { ASSESSMENT_TRANSLATIONS } from '../../i18n/assessmentTranslations'
import {
  getQuestionCountForSubject,
  getTopicsForSubject,
} from '../../services/assessmentService'
import type {
  AssessmentSubject,
  AssessmentTopic,
  SubjectId,
} from '../../types/assessment'

interface SubjectSelectionViewProps {
  subjects: AssessmentSubject[]
  questionCounts?: Record<string, number>
  topicsBySubject?: Record<string, AssessmentTopic[]>
  onSelectSubject: (subjectId: SubjectId) => void
}

const SUBJECT_ICON_MAP = {
  statistics: BarChart2,
  computer_science: Code2,
  data_science: Sparkles,
}

const SUBJECT_ACCENT_STYLES: Record<
  AssessmentSubject['accent'],
  { iconBg: string; borderHover: string; badge: string }
> = {
  cyan: {
    iconBg: 'bg-progress-50 text-progress-700 ring-progress-100',
    borderHover: 'hover:border-progress-500/60',
    badge: 'border-progress-100 bg-progress-50 text-progress-700',
  },
  royal: {
    iconBg: 'bg-royal-50 text-royal-600 ring-royal-100',
    borderHover: 'hover:border-royal-500/60',
    badge: 'border-royal-100 bg-royal-50 text-royal-700',
  },
  violet: {
    iconBg: 'bg-violet-soft-50 text-violet-soft-600 ring-violet-soft-100',
    borderHover: 'hover:border-violet-soft-400/70',
    badge: 'border-violet-soft-100 bg-violet-soft-50 text-violet-soft-700',
  },
}

export function SubjectSelectionView({
  subjects,
  questionCounts,
  topicsBySubject,
  onSelectSubject,
}: SubjectSelectionViewProps) {
  const { language } = useLanguage()
  const at = ASSESSMENT_TRANSLATIONS[language]

  return (
    <section aria-labelledby="assessment-subjects-heading" className="space-y-5">
      <div>
        <h2
          id="assessment-subjects-heading"
          className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl"
        >
          {at.subjects.heading}
        </h2>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-600">
          {at.subjects.subheading}
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {subjects.map((subject) => {
          const Icon = SUBJECT_ICON_MAP[subject.id]
          const accent = SUBJECT_ACCENT_STYLES[subject.accent]
          const topics =
            topicsBySubject?.[subject.id] ?? getTopicsForSubject(subject.id)
          const questionCount =
            questionCounts?.[subject.id] ??
            getQuestionCountForSubject(subject.id)

          return (
            <article
              key={subject.id}
              className={`flex h-full flex-col rounded-xl border border-slate-200/90 bg-white p-6 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${accent.borderHover}`}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${accent.iconBg}`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${accent.badge}`}
                >
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  {at.subjects.availableBadge}
                </span>
              </div>

              <h3 className="mt-4 text-lg font-bold tracking-tight text-navy-900">
                {subject.title[language]}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {subject.description[language]}
              </p>

              {/* Topic Tags Preview */}
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {topics.map((topic) => (
                  <li
                    key={topic.id}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                  >
                    {topic.name[language]}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span>
                    <strong className="font-semibold text-navy-900">
                      {topics.length}
                    </strong>{' '}
                    {at.subjects.topicsCountLabel}
                  </span>
                  <span>
                    <strong className="font-semibold text-navy-900">
                      {questionCount}
                    </strong>{' '}
                    {at.subjects.questionsCountLabel}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />~
                    {subject.estimatedMinutes} {at.subjects.minutesLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectSubject(subject.id)}
                  className="mt-4 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-royal-700/20 bg-royal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-button)] transition-all duration-200 hover:-translate-y-px hover:bg-royal-700 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
                >
                  <span>{at.subjects.selectButton}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Send,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { ASSESSMENT_TRANSLATIONS } from '../../i18n/assessmentTranslations'
import type {
  AssessmentQuestion,
  AssessmentSubject,
  AssessmentTopic,
} from '../../types/assessment'
import { PrimaryButton } from '../ui/PrimaryButton'

interface QuestionRunnerProps {
  subject: AssessmentSubject
  topics: AssessmentTopic[]
  questions: AssessmentQuestion[]
  currentIndex: number
  answers: Record<string, string>
  onSelectAnswer: (questionId: string, optionId: string) => void
  onNavigate: (index: number) => void
  onBackToTopics: () => void
  onConfirmSubmit: () => void
}

const DIFFICULTY_BADGE_MAP = {
  foundational: 'border-progress-100 bg-progress-50 text-progress-700',
  intermediate: 'border-royal-100 bg-royal-50 text-royal-700',
  applied: 'border-violet-soft-100 bg-violet-soft-50 text-violet-soft-700',
}

export function QuestionRunner({
  subject,
  topics,
  questions,
  currentIndex,
  answers,
  onSelectAnswer,
  onNavigate,
  onBackToTopics,
  onConfirmSubmit,
}: QuestionRunnerProps) {
  const { language } = useLanguage()
  const at = ASSESSMENT_TRANSLATIONS[language]
  const [confirmOpen, setConfirmOpen] = useState(false)

  const currentQuestion = questions[currentIndex]
  const topic = topics.find((item) => item.id === currentQuestion.topicId)
  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length
  const unansweredCount = questions.length - answeredCount
  const progressPercent =
    questions.length > 0
      ? Math.round((answeredCount / questions.length) * 100)
      : 0

  const isFirst = currentIndex === 0
  const isLast = currentIndex === questions.length - 1

  useEffect(() => {
    if (!confirmOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setConfirmOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [confirmOpen])

  return (
    <div className="space-y-5">
      {/* Top Quiz Progress Card */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToTopics}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-1 py-1 text-sm font-medium text-slate-600 transition-colors hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{at.quiz.backToTopics}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-navy-900 px-3 py-1 font-semibold text-white">
              {subject.title[language]}
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-700">
              {answeredCount} / {questions.length} {at.quiz.answeredLabel}
            </span>
          </div>
        </div>

        <div
          className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-label={at.quiz.answeredLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
        >
          <div
            className="h-full rounded-full bg-progress-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Question Step Dots */}
        <nav
          aria-label={at.quiz.navigatorLabel}
          className="mt-4 flex flex-wrap items-center gap-2"
        >
          {questions.map((question, idx) => {
            const isCurrent = idx === currentIndex
            const isAnswered = Boolean(answers[question.id])
            return (
              <button
                key={question.id}
                type="button"
                onClick={() => onNavigate(idx)}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`${at.quiz.questionLabel} ${idx + 1}${isAnswered ? ` (${at.quiz.answeredLabel})` : ''}`}
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border text-xs font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                  isCurrent
                    ? 'border-royal-600 bg-royal-600 text-white shadow-xs'
                    : isAnswered
                      ? 'border-progress-500/60 bg-progress-50 text-progress-700 hover:bg-progress-100'
                      : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50'
                }`}
              >
                {idx + 1}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Question Card */}
      <article className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <p className="text-xs font-semibold tracking-wide text-royal-600 uppercase">
            {at.quiz.questionLabel} {currentIndex + 1} {at.quiz.ofLabel}{' '}
            {questions.length}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {topic && (
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {topic.name[language]}
              </span>
            )}
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${DIFFICULTY_BADGE_MAP[currentQuestion.difficulty]}`}
            >
              {at.quiz.difficulties[currentQuestion.difficulty]}
            </span>
          </div>
        </div>

        <fieldset className="mt-5 space-y-5">
          <legend className="text-lg font-bold leading-snug text-navy-900 sm:text-xl">
            {currentQuestion.prompt[language]}
          </legend>

          <p className="text-xs text-slate-500">
            <span className="font-medium text-slate-700">
              {at.quiz.conceptLabel}:
            </span>{' '}
            {currentQuestion.conceptLabel[language]}
          </p>

          <div className="space-y-3">
            {currentQuestion.options.map((option) => {
              const selected = answers[currentQuestion.id] === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onSelectAnswer(currentQuestion.id, option.id)}
                  aria-pressed={selected}
                  className={`flex min-h-13 w-full cursor-pointer items-center gap-3.5 rounded-xl border px-4 py-3 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                    selected
                      ? 'border-royal-600 bg-royal-50/80 text-navy-900 ring-1 ring-royal-500/40'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold uppercase transition-colors ${
                      selected
                        ? 'border-royal-600 bg-royal-600 text-white'
                        : 'border-slate-300 bg-slate-50 text-slate-600'
                    }`}
                    aria-hidden="true"
                  >
                    {option.id}
                  </span>
                  <span className="flex-1 text-sm font-medium leading-relaxed sm:text-[15px]">
                    {option.label[language]}
                  </span>
                  {selected && (
                    <CheckCircle2
                      className="h-5 w-5 shrink-0 text-royal-600"
                      aria-hidden="true"
                    />
                  )}
                </button>
              )
            })}
          </div>
        </fieldset>

        {/* Bottom Navigation Bar */}
        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => onNavigate(currentIndex - 1)}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{at.quiz.previousButton}</span>
          </button>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            {!isLast && (
              <button
                type="button"
                onClick={() => onNavigate(currentIndex + 1)}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-royal-700/20 bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-button)] transition-all duration-200 hover:-translate-y-px hover:bg-royal-700 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
              >
                <span>{at.quiz.nextButton}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                isLast
                  ? 'border border-royal-700/20 bg-royal-600 text-white shadow-[var(--shadow-button)] hover:-translate-y-px hover:bg-royal-700 hover:shadow-md'
                  : 'border border-navy-700/25 bg-navy-900 text-white hover:bg-navy-800'
              }`}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{at.quiz.submitButton}</span>
            </button>
          </div>
        </div>
      </article>

      {/* Accessible Confirmation Dialog */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-confirm-title"
        >
          <button
            type="button"
            aria-label={at.quiz.confirmCancel}
            onClick={() => setConfirmOpen(false)}
            className="fixed inset-0 cursor-pointer bg-navy-950/60 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3
              id="submit-confirm-title"
              className="text-lg font-bold text-navy-900"
            >
              {at.quiz.confirmTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {at.quiz.confirmBody}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-progress-100 bg-progress-50 p-3 text-center">
                <p className="text-xl font-bold text-progress-700">
                  {answeredCount}
                </p>
                <p className="text-xs font-medium text-slate-600">
                  {at.quiz.confirmAnsweredStat}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center">
                <p className="text-xl font-bold text-navy-900">
                  {unansweredCount}
                </p>
                <p className="text-xs font-medium text-slate-600">
                  {at.quiz.confirmUnansweredStat}
                </p>
              </div>
            </div>

            {unansweredCount > 0 && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
                <p className="leading-relaxed">
                  {at.quiz.confirmUnansweredWarning}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
              >
                {at.quiz.confirmCancel}
              </button>
              <PrimaryButton
                type="button"
                fullWidth={false}
                onClick={() => {
                  setConfirmOpen(false)
                  onConfirmSubmit()
                }}
              >
                {at.quiz.confirmSubmit}
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Database,
  Info,
  Lightbulb,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { ASSESSMENT_TRANSLATIONS } from '../../i18n/assessmentTranslations'
import { PERSISTENT_ASSESSMENT_TRANSLATIONS } from '../../i18n/persistentAssessmentTranslations'
import type {
  AssessmentResultSummary,
  AssessmentSubject,
} from '../../types/assessment'
import { PrimaryButton } from '../ui/PrimaryButton'

interface AssessmentResultsViewProps {
  subject: AssessmentSubject
  result: AssessmentResultSummary
  onRetake: () => void
  onChooseAnotherSubject: () => void
}

export function AssessmentResultsView({
  subject,
  result,
  onRetake,
  onChooseAnotherSubject,
}: AssessmentResultsViewProps) {
  const { language } = useLanguage()
  const at = ASSESSMENT_TRANSLATIONS[language]
  const pat = PERSISTENT_ASSESSMENT_TRANSLATIONS[language]

  return (
    <div className="space-y-6">
      {/* Score Summary Hero */}
      <section className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-8">
        <div
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-violet-soft-600/22 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-progress-500/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-progress-300 ring-1 ring-inset ring-white/15">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {result.isSampleDemonstration
                ? at.results.demoBadge
                : pat.liveBannerTitle}
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {at.results.heading} — {subject.title[language]}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {at.results.subheading}
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-white/15 bg-white/8 px-6 py-4 backdrop-blur-sm">
            <div>
              <p className="text-xs font-medium tracking-wide text-slate-300 uppercase">
                {at.results.scoreLabel}
              </p>
              <p className="mt-1 text-4xl font-extrabold tracking-tight text-progress-300">
                {result.scorePercent}%
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-white/12 bg-white/8 p-3.5">
            <p className="text-xs text-slate-300">{at.results.totalQuestions}</p>
            <p className="mt-1 text-xl font-bold text-white">
              {result.totalQuestions}
            </p>
          </div>
          <div className="rounded-lg border border-progress-300/25 bg-progress-500/15 p-3.5">
            <p className="text-xs text-progress-100">
              {at.results.correctAnswers}
            </p>
            <p className="mt-1 text-xl font-bold text-white">
              {result.correctCount}
            </p>
          </div>
          <div className="rounded-lg border border-rose-300/25 bg-rose-500/15 p-3.5">
            <p className="text-xs text-rose-100">
              {at.results.incorrectAnswers}
            </p>
            <p className="mt-1 text-xl font-bold text-white">
              {result.incorrectCount}
            </p>
          </div>
          <div className="rounded-lg border border-white/12 bg-white/8 p-3.5">
            <p className="text-xs text-slate-300">
              {at.results.unansweredLabel}
            </p>
            <p className="mt-1 text-xl font-bold text-white">
              {result.unansweredCount}
            </p>
          </div>
        </div>
      </section>

      {/* Provisional Evidence Notice */}
      <div
        role="status"
        className="flex items-start gap-3 rounded-xl border border-violet-soft-100 bg-violet-soft-50 p-4 text-sm text-slate-700"
      >
        <Info
          className="mt-0.5 h-5 w-5 shrink-0 text-violet-soft-600"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold text-navy-900">
            {at.results.provisionalTitle}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
            {at.results.provisionalMessage}
          </p>
        </div>
      </div>

      {/* Topic-wise Performance */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h3 className="text-lg font-bold tracking-tight text-navy-900">
          {at.results.topicPerformanceTitle}
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {result.topicPerformance.map((tp) => (
            <div
              key={tp.topicId}
              className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-navy-900">
                  {tp.topicName[language]}
                </p>
                <span className="shrink-0 text-sm font-bold text-progress-700">
                  {tp.scorePercent}%
                </span>
              </div>
              <div
                className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-label={tp.topicName[language]}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={tp.scorePercent}
              >
                <div
                  className={`h-full rounded-full ${
                    tp.scorePercent >= 70
                      ? 'bg-progress-500'
                      : 'bg-violet-soft-600'
                  }`}
                  style={{ width: `${tp.scorePercent}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                {tp.correct} / {tp.total} {at.results.correctAnswers}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Concept Strengths & Provisional Gaps */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
          <div className="flex items-center gap-2">
            <CheckCircle2
              className="h-5 w-5 text-progress-700"
              aria-hidden="true"
            />
            <h3 className="text-base font-bold text-navy-900">
              {at.results.strengthsTitle}
            </h3>
          </div>

          {result.strengths.length > 0 ? (
            <ul className="mt-4 space-y-2.5">
              {result.strengths.map((item) => (
                <li
                  key={item.conceptId}
                  className="rounded-lg border border-progress-100 bg-progress-50/60 p-3.5"
                >
                  <p className="text-sm font-semibold text-navy-900">
                    {item.conceptLabel[language]}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {item.topicName[language]}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              {at.results.strengthsEmpty}
            </p>
          )}
        </section>

        <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Brain
                className="h-5 w-5 text-violet-soft-600"
                aria-hidden="true"
              />
              <h3 className="text-base font-bold text-navy-900">
                {at.results.gapsTitle}
              </h3>
            </div>
            <span className="rounded-full border border-violet-soft-100 bg-violet-soft-50 px-2.5 py-0.5 text-[11px] font-medium text-violet-soft-700">
              {at.results.gapsBadge}
            </span>
          </div>

          {result.provisionalGaps.length > 0 ? (
            <ul className="mt-4 space-y-2.5">
              {result.provisionalGaps.map((item) => (
                <li
                  key={item.conceptId}
                  className="rounded-lg border border-violet-soft-100 bg-violet-soft-50/60 p-3.5"
                >
                  <p className="text-sm font-semibold text-navy-900">
                    {item.conceptLabel[language]}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {item.topicName[language]}
                  </p>
                  {item.prerequisiteConceptIds.length > 0 && (
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      <span className="font-medium text-slate-700">
                        {at.results.prerequisitesLabel}:
                      </span>{' '}
                      {item.prerequisiteConceptIds.join(', ')}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-600">
              {at.results.gapsEmpty}
            </p>
          )}
        </section>
      </div>

      {/* Recommendations */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-royal-600" aria-hidden="true" />
          <h3 className="text-base font-bold text-navy-900">
            {at.results.recommendationsTitle}
          </h3>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          {at.results.recommendationsIntro}
        </p>

        <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
          {result.provisionalGaps.length > 0 ? (
            <>
              {result.provisionalGaps.map((gap) => (
                <li
                  key={`rec-${gap.conceptId}`}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3"
                >
                  <span className="font-medium text-navy-900">
                    {at.results.recommendationReviewConcept}
                  </span>{' '}
                  {gap.conceptLabel[language]} ({gap.topicName[language]})
                  {gap.prerequisiteConceptIds.length > 0 && (
                    <p className="mt-1 text-xs text-slate-500">
                      {at.results.recommendationCheckPrereqs}{' '}
                      {gap.prerequisiteConceptIds.join(', ')}
                    </p>
                  )}
                </li>
              ))}
              <li className="rounded-lg border border-royal-100 bg-royal-50/60 px-4 py-3 text-navy-900">
                {at.results.recommendationTryMentor}
              </li>
            </>
          ) : (
            <li className="rounded-lg border border-progress-100 bg-progress-50/60 px-4 py-3 text-navy-900">
              {at.results.recommendationAllStrong}
            </li>
          )}
        </ul>
      </section>

      {/* Question-by-Question Review */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h3 className="text-base font-bold text-navy-900">
          {at.results.reviewTitle}
        </h3>
        <div className="mt-4 space-y-3">
          {result.reviews.map((review, index) => {
            const selectedOption = review.question.options.find(
              (o) => o.id === review.selectedOptionId,
            )
            const correctOption = review.question.options.find(
              (o) => o.id === review.question.correctOptionId,
            )
            return (
              <article
                key={review.question.id}
                className="rounded-lg border border-slate-200/90 bg-slate-50/50 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-navy-900">
                    {index + 1}. {review.question.prompt[language]}
                  </p>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      review.isCorrect
                        ? 'border-progress-100 bg-progress-50 text-progress-700'
                        : 'border-rose-200 bg-rose-50 text-rose-700'
                    }`}
                  >
                    {review.isCorrect ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {review.isCorrect
                      ? at.results.correctBadge
                      : at.results.incorrectBadge}
                  </span>
                </div>
                <div className="mt-2.5 grid gap-2 text-xs sm:grid-cols-2">
                  <p className="text-slate-600">
                    <span className="font-semibold text-slate-800">
                      {at.results.yourAnswerLabel}:
                    </span>{' '}
                    {selectedOption
                      ? selectedOption.label[language]
                      : at.results.notAnswered}
                  </p>
                  <p className="text-slate-600">
                    <span className="font-semibold text-slate-800">
                      {at.results.correctAnswerLabel}:
                    </span>{' '}
                    {correctOption?.label[language]}
                  </p>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {review.question.explanation[language]}
                </p>
              </article>
            )
          })}
        </div>
      </section>

      {/* LGF Evidence Readiness Note */}
      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
        <Database
          className="mt-0.5 h-4 w-4 shrink-0 text-navy-700"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          <strong className="font-semibold text-navy-900">
            {at.results.lgfPayloadTitle} ({result.evidenceRecords.length}):
          </strong>{' '}
          {at.results.lgfPayloadNote}
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <PrimaryButton type="button" fullWidth={false} onClick={onRetake}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{at.results.retakeButton}</span>
        </PrimaryButton>

        <button
          type="button"
          onClick={onChooseAnotherSubject}
          className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-navy-900 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
        >
          {at.results.chooseSubjectButton}
        </button>

        <Link
          to="/dashboard/lgf"
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-violet-soft-100 bg-violet-soft-50 px-4 py-2.5 text-sm font-semibold text-violet-soft-700 transition-colors hover:bg-violet-soft-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
        >
          <span>{at.results.viewLgfButton}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>

        <Link
          to="/dashboard"
          className="inline-flex min-h-11 items-center justify-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
        >
          {at.results.backToDashboardButton}
        </Link>
      </div>
    </div>
  )
}

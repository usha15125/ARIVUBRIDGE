import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Info,
  Lightbulb,
  RotateCcw,
  User,
  XCircle,
} from 'lucide-react'
import { useState } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { MENTOR_TRANSLATIONS } from '../../i18n/mentorTranslations'
import type { MentorMessage } from '../../types/mentor'

interface MentorMessageBubbleProps {
  message: MentorMessage
}

export function MentorMessageBubble({ message }: MentorMessageBubbleProps) {
  const { language } = useLanguage()
  const mt = MENTOR_TRANSLATIONS[language]

  const [activeStepIdx, setActiveStepIdx] = useState(0)
  const [revealedHints, setRevealedHints] = useState(1)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)

  if (message.role === 'student') {
    return (
      <div className="flex justify-end gap-2.5">
        <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-royal-600 px-4 py-3 text-sm leading-relaxed text-white shadow-xs sm:max-w-[75%]">
          <p className="mb-1 text-[10px] font-semibold tracking-wide text-royal-100 uppercase">
            {mt.chat.studentLabel}
          </p>
          <p className="whitespace-pre-wrap">{message.displayText}</p>
        </div>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-royal-50 text-royal-600 ring-1 ring-royal-100">
          <User className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    )
  }

  const response = message.response
  const contentLang = response?.responseLanguage ?? language
  const isPending = response?.source === 'backend_pending'

  return (
    <div className="flex items-start gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy-900 text-progress-300 ring-1 ring-navy-800">
        <GraduationCap className="h-4 w-4" aria-hidden="true" />
      </span>

      <div
        className={`w-full max-w-[90%] rounded-2xl rounded-tl-sm border p-4 shadow-xs sm:max-w-[82%] ${
          isPending
            ? 'border-amber-200 bg-amber-50/70'
            : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-navy-900">
            {mt.chat.mentorLabel}
          </p>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
              isPending
                ? 'border-amber-300 bg-amber-100 text-amber-900'
                : 'border-violet-soft-100 bg-violet-soft-50 text-violet-soft-700'
            }`}
          >
            <Info className="h-3 w-3" aria-hidden="true" />
            {isPending
              ? mt.chat.pendingSourceBadge
              : mt.chat.demoSourceBadge}
          </span>
        </div>

        <p
          lang={contentLang}
          className="mt-2 text-sm leading-relaxed text-slate-700"
        >
          {response ? response.text[contentLang] : message.displayText}
        </p>

        {/* Structured Explanation Card */}
        {response?.explanation && (
          <div
            lang={contentLang}
            className="mt-3 space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-700"
          >
            <div>
              <p className="font-bold text-navy-900">
                {mt.explanation.definitionLabel}
              </p>
              <p className="mt-0.5">{response.explanation.definition[contentLang]}</p>
            </div>
            <div>
              <p className="font-bold text-navy-900">
                {mt.explanation.whyItMattersLabel}
              </p>
              <p className="mt-0.5">{response.explanation.whyItMatters[contentLang]}</p>
            </div>
            <div>
              <p className="font-bold text-navy-900">
                {mt.explanation.stepsLabel}
              </p>
              <ol className="mt-1 list-decimal space-y-1 pl-4">
                {response.explanation.steps.map((step, idx) => (
                  <li key={idx}>{step[contentLang]}</li>
                ))}
              </ol>
            </div>
            <div>
              <p className="font-bold text-navy-900">
                {mt.explanation.exampleLabel}
              </p>
              <p className="mt-0.5">
                {response.explanation.everydayExample[contentLang]}
              </p>
            </div>
            <div>
              <p className="font-bold text-navy-900">
                {mt.explanation.keyPointsLabel}
              </p>
              <ul className="mt-1 list-disc space-y-1 pl-4">
                {response.explanation.keyPoints.map((pt, idx) => (
                  <li key={idx}>{pt[contentLang]}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Interactive Step-by-Step Card */}
        {response?.steps && response.steps.length > 0 && (
          <div
            lang={contentLang}
            className="mt-3 rounded-xl border border-progress-100 bg-progress-50/60 p-4"
          >
            <p className="text-[11px] font-semibold tracking-wide text-progress-700 uppercase">
              {mt.stepByStep.stepPrefix} {activeStepIdx + 1}{' '}
              {mt.stepByStep.ofLabel} {response.steps.length}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-navy-900">
              {response.steps[activeStepIdx][contentLang]}
            </p>

            {activeStepIdx === response.steps.length - 1 && (
              <p className="mt-2 text-xs text-progress-700">
                {mt.stepByStep.completedNote}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={activeStepIdx === 0}
                onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-navy-900 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{mt.stepByStep.previousStep}</span>
              </button>
              <button
                type="button"
                disabled={activeStepIdx >= response.steps.length - 1}
                onClick={() =>
                  setActiveStepIdx((i) =>
                    Math.min(response.steps!.length - 1, i + 1),
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-progress-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-progress-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>{mt.stepByStep.nextStep}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Progressive Hints Card */}
        {response?.hints && response.hints.length > 0 && (
          <div
            lang={contentLang}
            className="mt-3 space-y-2.5 rounded-xl border border-violet-soft-100 bg-violet-soft-50/60 p-4"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-violet-soft-700">
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
              <span>{mt.hints.title}</span>
            </div>
            <p className="text-[11px] text-slate-600">{mt.hints.introNote}</p>

            <ol className="space-y-2">
              {response.hints.slice(0, revealedHints).map((hint, idx) => (
                <li
                  key={idx}
                  className="rounded-lg border border-violet-soft-100 bg-white px-3 py-2 text-xs leading-relaxed text-navy-900"
                >
                  <strong className="font-semibold text-violet-soft-700">
                    {mt.hints.hintPrefix} {idx + 1}:
                  </strong>{' '}
                  {hint[contentLang]}
                </li>
              ))}
            </ol>

            {revealedHints < response.hints.length ? (
              <button
                type="button"
                onClick={() => setRevealedHints((n) => n + 1)}
                className="cursor-pointer rounded-md border border-violet-soft-400/50 bg-white px-3 py-1.5 text-xs font-semibold text-violet-soft-700 transition-colors hover:bg-violet-soft-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
              >
                {mt.hints.revealNext}
              </button>
            ) : (
              <p className="text-[11px] font-medium text-violet-soft-700">
                {mt.hints.allShown}
              </p>
            )}
          </div>
        )}

        {/* Real-World Examples Card */}
        {response?.realWorldExamples && response.realWorldExamples.length > 0 && (
          <div
            lang={contentLang}
            className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
          >
            <p className="text-xs font-bold text-navy-900">
              {mt.examples.title}
            </p>
            <ul className="space-y-2">
              {response.realWorldExamples.map((example, idx) => (
                <li
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs leading-relaxed text-slate-700"
                >
                  <strong className="font-semibold text-navy-900">
                    {mt.examples.examplePrefix} {idx + 1}:
                  </strong>{' '}
                  {example[contentLang]}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Interactive Demonstration Practice Question */}
        {response?.practiceQuestion && (
          <div
            lang={contentLang}
            className="mt-3 space-y-3 rounded-xl border border-royal-100 bg-royal-50/50 p-4"
          >
            <span className="inline-flex rounded-full border border-royal-100 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-royal-700">
              {mt.practice.badge}
            </span>
            <p className="text-sm font-semibold text-navy-900">
              {response.practiceQuestion.prompt[contentLang]}
            </p>
            {selectedOption === null && (
              <p className="text-[11px] text-slate-600">
                {mt.practice.submitPrompt}
              </p>
            )}

            <div className="space-y-2">
              {response.practiceQuestion.options.map((opt) => {
                const isSelected = selectedOption === opt.id
                const isCorrect =
                  opt.id === response.practiceQuestion!.correctOptionId
                const showState = selectedOption !== null
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={showState}
                    onClick={() => setSelectedOption(opt.id)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:cursor-default ${
                      showState && isCorrect
                        ? 'border-progress-500 bg-progress-50 text-navy-900'
                        : showState && isSelected && !isCorrect
                          ? 'border-rose-400 bg-rose-50 text-rose-900'
                          : 'border-slate-300 bg-white text-slate-800 hover:border-royal-400 hover:bg-white'
                    }`}
                  >
                    <span>
                      <strong className="uppercase">{opt.id}.</strong>{' '}
                      {opt.label[contentLang]}
                    </span>
                    {showState && isCorrect && (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-progress-700"
                        aria-hidden="true"
                      />
                    )}
                    {showState && isSelected && !isCorrect && (
                      <XCircle
                        className="h-4 w-4 shrink-0 text-rose-600"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                )
              })}
            </div>

            {selectedOption !== null && (
              <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700">
                <p
                  className={`font-semibold ${
                    selectedOption === response.practiceQuestion.correctOptionId
                      ? 'text-progress-700'
                      : 'text-rose-700'
                  }`}
                >
                  {selectedOption === response.practiceQuestion.correctOptionId
                    ? mt.practice.correctFeedback
                    : mt.practice.incorrectFeedback}
                </p>
                <p>
                  <strong className="font-semibold text-navy-900">
                    {mt.practice.explanationLabel}:
                  </strong>{' '}
                  {response.practiceQuestion.explanation[contentLang]}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedOption(null)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-navy-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>{mt.practice.tryAgain}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

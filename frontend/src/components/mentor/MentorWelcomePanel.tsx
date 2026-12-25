import { CheckCircle2, MessageSquareText, Sparkles } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { MENTOR_TRANSLATIONS } from '../../i18n/mentorTranslations'
import type { MentorLearningMode } from '../../types/mentor'

interface MentorWelcomePanelProps {
  onSelectPrompt: (mode: MentorLearningMode, text: string) => void
}

export function MentorWelcomePanel({ onSelectPrompt }: MentorWelcomePanelProps) {
  const { language } = useLanguage()
  const mt = MENTOR_TRANSLATIONS[language]

  return (
    <div className="space-y-5 py-2">
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-progress-300">
            <MessageSquareText className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-bold text-navy-900">
              {mt.welcome.title}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {mt.welcome.subtitle}
            </p>
          </div>
        </div>

        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {mt.welcome.capabilities.map((cap) => (
            <li
              key={cap}
              className="flex items-center gap-2 text-xs font-medium text-slate-700"
            >
              <CheckCircle2
                className="h-3.5 w-3.5 shrink-0 text-progress-700"
                aria-hidden="true"
              />
              <span>{cap}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
          <Sparkles className="h-3.5 w-3.5 text-violet-soft-600" aria-hidden="true" />
          <span>{mt.welcome.suggestedHeading}</span>
        </p>

        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
          {mt.welcome.prompts.map((prompt) => (
            <button
              key={prompt.id}
              type="button"
              onClick={() => onSelectPrompt(prompt.mode, prompt.text)}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-left text-xs font-medium leading-relaxed text-navy-900 transition-all duration-200 hover:border-royal-300 hover:bg-royal-50/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              {prompt.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

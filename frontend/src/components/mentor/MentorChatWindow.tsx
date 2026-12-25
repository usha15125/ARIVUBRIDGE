import { Trash2 } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { MENTOR_TRANSLATIONS } from '../../i18n/mentorTranslations'
import type { MentorLearningMode, MentorMessage } from '../../types/mentor'
import { MentorInput } from './MentorInput'
import { MentorMessageBubble } from './MentorMessageBubble'
import { MentorWelcomePanel } from './MentorWelcomePanel'

interface MentorChatWindowProps {
  activeSubjectLabel: string
  activeConceptLabel: string
  activeMode: MentorLearningMode
  messages: MentorMessage[]
  onSendMessage: (text: string) => void
  onSelectPrompt: (mode: MentorLearningMode, text: string) => void
  onClearConversation: () => void
}

export function MentorChatWindow({
  activeSubjectLabel,
  activeConceptLabel,
  activeMode,
  messages,
  onSendMessage,
  onSelectPrompt,
  onClearConversation,
}: MentorChatWindowProps) {
  const { language } = useLanguage()
  const mt = MENTOR_TRANSLATIONS[language]
  const endRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (messages.length > 0) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [messages.length])

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[var(--shadow-card)]">
      {/* Active Context Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-500">
            {mt.selectors.activeContextPrefix}
          </span>
          <span className="rounded-md bg-navy-900 px-2 py-0.5 font-semibold text-white">
            {activeSubjectLabel}
          </span>
          <span className="truncate rounded-md border border-slate-200 bg-white px-2 py-0.5 font-medium text-navy-900">
            {activeConceptLabel}
          </span>
          <span className="rounded-md border border-violet-soft-100 bg-violet-soft-50 px-2 py-0.5 font-medium text-violet-soft-700">
            {mt.modes[activeMode].shortLabel}
          </span>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={onClearConversation}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{mt.chat.clearButton}</span>
          </button>
        )}
      </div>

      {/* Scrollable Conversation Area */}
      <div
        className="max-h-[560px] min-h-[340px] flex-1 space-y-4 overflow-y-auto p-4 sm:p-5"
        aria-live="polite"
      >
        {messages.length === 0 ? (
          <MentorWelcomePanel onSelectPrompt={onSelectPrompt} />
        ) : (
          <>
            {messages.map((msg) => (
              <MentorMessageBubble key={msg.id} message={msg} />
            ))}
            <div ref={endRef} />
          </>
        )}
      </div>

      <MentorInput onSend={onSendMessage} />
    </div>
  )
}

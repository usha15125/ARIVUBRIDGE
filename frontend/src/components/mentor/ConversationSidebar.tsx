import { MessageSquarePlus, MessageSquareText, Trash2 } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { PERSISTENT_MENTOR_TRANSLATIONS } from '../../i18n/persistentMentorTranslations'
import type { ApiMentorConversationSummary } from '../../types/mentorApi'

interface ConversationSidebarProps {
  conversations: ApiMentorConversationSummary[]
  activeConversationId: string | null
  disabled?: boolean
  onSelectConversation: (id: string) => void
  onNewConversation: () => void
  onDeleteConversation: (id: string) => void
}

export function ConversationSidebar({
  conversations,
  activeConversationId,
  disabled = false,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
}: ConversationSidebarProps) {
  const { language } = useLanguage()
  const pmt = PERSISTENT_MENTOR_TRANSLATIONS[language]

  return (
    <aside className="flex flex-col rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-navy-900">{pmt.sidebarTitle}</h3>
        <button
          type="button"
          disabled={disabled}
          onClick={onNewConversation}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-royal-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:opacity-60"
        >
          <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{pmt.newConversationButton}</span>
        </button>
      </div>

      {conversations.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center text-xs leading-relaxed text-slate-500">
          {pmt.emptyConversations}
        </p>
      ) : (
        <ul className="mt-3 max-h-56 space-y-1.5 overflow-y-auto pr-0.5 xl:max-h-96">
          {conversations.map((conv) => {
            const isActive = conv.id === activeConversationId
            return (
              <li key={conv.id} className="group flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onSelectConversation(conv.id)}
                  className={`flex min-w-0 flex-1 cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                    isActive
                      ? 'border-royal-200 bg-royal-50 text-navy-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <MessageSquareText
                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                      isActive ? 'text-royal-600' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">
                      {conv.title || pmt.newConversationButton}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {conv.message_count} {pmt.messagesLabel} ·{' '}
                      {conv.preferred_language.toUpperCase()}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={pmt.deleteConversationLabel}
                  onClick={() => onDeleteConversation(conv.id)}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </aside>
  )
}

import { Send } from 'lucide-react'
import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { MENTOR_TRANSLATIONS } from '../../i18n/mentorTranslations'

interface MentorInputProps {
  onSend: (text: string) => void
  disabled?: boolean
}

export function MentorInput({ onSend, disabled = false }: MentorInputProps) {
  const { language } = useLanguage()
  const mt = MENTOR_TRANSLATIONS[language]
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submitMessage = () => {
    const trimmed = value.trim()
    if (!trimmed) {
      setError(mt.chat.emptyError)
      return
    }
    setError(null)
    onSend(trimmed)
    setValue('')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submitMessage()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submitMessage()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2 border-t border-slate-200 bg-slate-50/70 p-4">
      <label htmlFor="mentor-message-input" className="sr-only">
        {mt.chat.inputLabel}
      </label>

      <div className="flex items-end gap-2.5">
        <textarea
          id="mentor-message-input"
          rows={2}
          disabled={disabled}
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            if (error) setError(null)
          }}
          onKeyDown={handleKeyDown}
          placeholder={mt.chat.inputPlaceholder}
          aria-invalid={error ? 'true' : 'false'}
          className="min-h-12 flex-1 resize-none rounded-lg border border-slate-400/80 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 transition-colors hover:border-slate-500 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100 disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={disabled}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-royal-700/20 bg-royal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-button)] transition-all duration-200 hover:-translate-y-px hover:bg-royal-700 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">{mt.chat.sendButton}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        {error ? (
          <p role="alert" className="font-medium text-rose-600">
            {error}
          </p>
        ) : (
          <p className="text-slate-500">{mt.chat.inputHint}</p>
        )}
      </div>
    </form>
  )
}

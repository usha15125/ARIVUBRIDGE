import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  History,
  Loader2,
} from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { PERSISTENT_ASSESSMENT_TRANSLATIONS } from '../../i18n/persistentAssessmentTranslations'
import type { ApiAssessmentHistoryItem } from '../../types/assessmentApi'

interface AssessmentHistoryPanelProps {
  items: ApiAssessmentHistoryItem[]
  loading: boolean
  error: boolean
  onRetry: () => void
  onViewResults: (item: ApiAssessmentHistoryItem) => void
}

export function AssessmentHistoryPanel({
  items,
  loading,
  error,
  onRetry,
  onViewResults,
}: AssessmentHistoryPanelProps) {
  const { language } = useLanguage()
  const pat = PERSISTENT_ASSESSMENT_TRANSLATIONS[language].history
  const retryLabel = PERSISTENT_ASSESSMENT_TRANSLATIONS[language].retryButton

  const formatDate = (iso: string) => {
    try {
      const locale =
        language === 'ta' ? 'ta-IN' : language === 'hi' ? 'hi-IN' : 'en-IN'
      return new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso))
    } catch {
      return iso
    }
  }

  return (
    <section
      aria-labelledby="assessment-history-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-royal-50 text-royal-600 ring-1 ring-inset ring-royal-100">
          <History className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="assessment-history-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {pat.title}
          </h2>
          <p className="text-xs text-slate-600">{pat.subtitle}</p>
        </div>
      </div>

      {loading && (
        <div className="mt-5 flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
          <Loader2
            className="h-4 w-4 animate-spin text-royal-600"
            aria-hidden="true"
          />
          <span>{pat.loading}</span>
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <div className="flex items-center gap-2">
            <AlertCircle
              className="h-4 w-4 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <span>{pat.errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer rounded-md border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100"
          >
            {retryLabel}
          </button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center">
          <p className="text-sm font-semibold text-navy-900">
            {pat.emptyTitle}
          </p>
          <p className="mt-1 text-xs text-slate-600">{pat.emptyMessage}</p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                <th className="py-2.5 pr-3">{pat.dateCol}</th>
                <th className="py-2.5 pr-3">{pat.subjectCol}</th>
                <th className="py-2.5 pr-3">{pat.topicsCol}</th>
                <th className="py-2.5 pr-3">{pat.scoreCol}</th>
                <th className="py-2.5 pr-3">{pat.breakdownCol}</th>
                <th className="py-2.5 pr-3">{pat.statusCol}</th>
                <th className="py-2.5 text-right">{pat.actionCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => {
                const isSubmitted = item.status === 'submitted'
                const topicLabel = item.topic_names
                  .map((t) => t[language] ?? t.en)
                  .slice(0, 2)
                  .join(', ')
                const extraCount = Math.max(0, item.topic_names.length - 2)
                return (
                  <tr key={item.session_id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 text-xs whitespace-nowrap text-slate-600">
                      {formatDate(item.submitted_at ?? item.created_at)}
                    </td>
                    <td className="py-3 pr-3 font-semibold text-navy-900">
                      {item.subject_title[language] ?? item.subject_title.en}
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-600">
                      {topicLabel}
                      {extraCount > 0 ? ` +${extraCount}` : ''}
                    </td>
                    <td className="py-3 pr-3 font-semibold text-navy-900">
                      {isSubmitted ? `${Math.round(item.score_percent)}%` : '—'}
                    </td>
                    <td className="py-3 pr-3 text-xs whitespace-nowrap text-slate-700">
                      {isSubmitted
                        ? `${item.correct_count} ${pat.correctShort} / ${item.incorrect_count} ${pat.incorrectShort}`
                        : '—'}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          isSubmitted
                            ? 'bg-progress-50 text-progress-700 ring-1 ring-inset ring-progress-100'
                            : 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200'
                        }`}
                      >
                        {isSubmitted ? (
                          <CheckCircle2
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                        ) : (
                          <Clock className="h-3 w-3" aria-hidden="true" />
                        )}
                        {isSubmitted ? pat.statusSubmitted : pat.statusInProgress}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {isSubmitted ? (
                        <button
                          type="button"
                          onClick={() => onViewResults(item)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-royal-700 transition-colors hover:border-royal-300 hover:bg-royal-50"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{pat.viewResults}</span>
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">
                          {pat.notSubmittedYet}
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

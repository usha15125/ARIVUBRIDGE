import { Loader2 } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { LEARNING_ANALYTICS_TRANSLATIONS } from '../../i18n/learningAnalyticsTranslations'

export function RouteLoadingFallback() {
  const { language } = useLanguage()
  const lat = LEARNING_ANALYTICS_TRANSLATIONS[language]

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-xl border border-slate-200/90 bg-white p-8 text-slate-600 shadow-[var(--shadow-card)]"
    >
      <Loader2
        className="h-6 w-6 animate-spin text-royal-600"
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-navy-900">{lat.loading.label}</p>
    </div>
  )
}

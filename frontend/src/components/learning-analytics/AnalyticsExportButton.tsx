import { CheckCircle2, Download } from 'lucide-react'
import { useState } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { LEARNING_ANALYTICS_TRANSLATIONS } from '../../i18n/learningAnalyticsTranslations'

interface AnalyticsExportButtonProps {
  note: string
  onExport: () => void
  disabled?: boolean
}

export function AnalyticsExportButton({
  note,
  onExport,
  disabled = false,
}: AnalyticsExportButtonProps) {
  const { language } = useLanguage()
  const lat = LEARNING_ANALYTICS_TRANSLATIONS[language]
  const [exported, setExported] = useState(false)

  const handleClick = () => {
    onExport()
    setExported(true)
    window.setTimeout(() => setExported(false), 3000)
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={disabled}
        onClick={handleClick}
        className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-white/25 bg-white/12 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Download className="h-4 w-4 text-progress-300" aria-hidden="true" />
        <span>{lat.exportCsv.buttonLabel}</span>
      </button>

      {exported ? (
        <span
          role="status"
          className="inline-flex items-center gap-1 text-xs font-medium text-progress-300"
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          {lat.exportCsv.successMessage}
        </span>
      ) : (
        <span className="text-[11px] text-slate-300">{note}</span>
      )}
    </div>
  )
}

import { Globe } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { LANGUAGE_OPTIONS } from '../../i18n/authTranslations'

interface LanguageSwitcherProps {
  variant?: 'surface' | 'navy'
}

export function LanguageSwitcher({ variant = 'surface' }: LanguageSwitcherProps) {
  const { language, setLanguage, t } = useLanguage()
  const isNavy = variant === 'navy'

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-lg p-1 ${
        isNavy
          ? 'bg-white/10 ring-1 ring-white/15'
          : 'border border-slate-200 bg-white shadow-xs'
      }`}
      role="group"
      aria-label={t.common.switchLanguageLabel}
    >
      <Globe
        className={`ml-1.5 h-3.5 w-3.5 shrink-0 ${
          isNavy ? 'text-progress-300' : 'text-slate-400'
        }`}
        aria-hidden="true"
      />
      {LANGUAGE_OPTIONS.map((option) => {
        const isActive = option.code === language
        return (
          <button
            key={option.code}
            type="button"
            onClick={() => setLanguage(option.code)}
            aria-pressed={isActive}
            lang={option.code}
            title={option.englishName}
            className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
              isActive
                ? isNavy
                  ? 'bg-white text-navy-900 shadow-xs'
                  : 'bg-navy-900 text-white shadow-xs'
                : isNavy
                  ? 'text-slate-200 hover:bg-white/10 hover:text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
            }`}
          >
            {option.shortLabel}
          </button>
        )
      })}
    </div>
  )
}

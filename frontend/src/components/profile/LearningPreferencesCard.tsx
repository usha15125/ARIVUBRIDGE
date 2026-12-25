import { Check, Gauge, Globe, SlidersHorizontal, Sparkles } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { LANGUAGE_OPTIONS } from '../../i18n/authTranslations'
import { PROFILE_TRANSLATIONS } from '../../i18n/profileTranslations'
import type { LanguageCode } from '../../types/auth'
import type {
  AccessibilityPreferences,
  ExplanationStyle,
  LearningPace,
  StudentLearningPreferences,
} from '../../types/profile'

interface LearningPreferencesCardProps {
  data: StudentLearningPreferences
  isEditing: boolean
  onLanguageChange: (code: LanguageCode) => void
  onExplanationStyleChange: (style: ExplanationStyle) => void
  onLearningPaceChange: (pace: LearningPace) => void
  onToggleAccessibility: (key: keyof AccessibilityPreferences) => void
}

const EXPLANATION_STYLES: ExplanationStyle[] = [
  'simple',
  'detailed',
  'example_based',
]

const LEARNING_PACES: LearningPace[] = ['gradual', 'moderate', 'fast']

const ACCESSIBILITY_KEYS: Array<keyof AccessibilityPreferences> = [
  'highContrast',
  'largerText',
  'reducedMotion',
  'screenReaderHints',
]

export function LearningPreferencesCard({
  data,
  isEditing,
  onLanguageChange,
  onExplanationStyleChange,
  onLearningPaceChange,
  onToggleAccessibility,
}: LearningPreferencesCardProps) {
  const { language } = useLanguage()
  const pt = PROFILE_TRANSLATIONS[language]
  const activeLangOption =
    LANGUAGE_OPTIONS.find((item) => item.code === data.preferredLanguage) ??
    LANGUAGE_OPTIONS[0]

  return (
    <section
      aria-labelledby="learning-preferences-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-progress-50 text-progress-700 ring-1 ring-inset ring-progress-100">
          <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h3
            id="learning-preferences-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {pt.preferences.title}
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">
            {pt.preferences.subtitle}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-6">
        {/* Preferred Learning Language */}
        {isEditing ? (
          <fieldset className="space-y-2">
            <legend className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
              <Globe className="h-4 w-4 text-progress-700" aria-hidden="true" />
              <span>{pt.preferences.languageLabel}</span>
            </legend>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {LANGUAGE_OPTIONS.map((option) => {
                const selected = data.preferredLanguage === option.code
                return (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => onLanguageChange(option.code)}
                    aria-pressed={selected}
                    lang={option.code}
                    className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                      selected
                        ? 'border-progress-600 bg-progress-50 text-navy-900 ring-1 ring-progress-500/30'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    {selected && (
                      <Check
                        className="h-4 w-4 shrink-0 text-progress-700"
                        aria-hidden="true"
                      />
                    )}
                    <span>{option.nativeLabel}</span>
                  </button>
                )
              })}
            </div>
            <p className="text-xs text-slate-500">
              {pt.preferences.languageHint}
            </p>
          </fieldset>
        ) : (
          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="text-xs font-medium text-slate-500">
              {pt.preferences.languageLabel}
            </p>
            <p className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-navy-900">
              <Globe className="h-4 w-4 text-progress-700" aria-hidden="true" />
              <span>
                {activeLangOption.nativeLabel} ({activeLangOption.englishName})
              </span>
            </p>
          </div>
        )}

        {/* Explanation Style & Learning Pace */}
        <div className="grid gap-5 xl:grid-cols-2">
          {/* Explanation Style */}
          {isEditing ? (
            <fieldset className="space-y-2">
              <legend className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
                <Sparkles
                  className="h-4 w-4 text-violet-soft-600"
                  aria-hidden="true"
                />
                <span>{pt.preferences.explanationStyleLabel}</span>
              </legend>
              <div className="space-y-2">
                {EXPLANATION_STYLES.map((style) => {
                  const selected = data.explanationStyle === style
                  const info = pt.preferences.explanationStyles[style]
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => onExplanationStyleChange(style)}
                      aria-pressed={selected}
                      className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-lg border p-3.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                        selected
                          ? 'border-violet-soft-600 bg-violet-soft-50 ring-1 ring-violet-soft-400/40'
                          : 'border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          {info.label}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          {info.description}
                        </p>
                      </div>
                      {selected && (
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-violet-soft-600"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          ) : (
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-slate-500">
                {pt.preferences.explanationStyleLabel}
              </p>
              <p className="mt-1 text-sm font-semibold text-navy-900">
                {pt.preferences.explanationStyles[data.explanationStyle].label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {
                  pt.preferences.explanationStyles[data.explanationStyle]
                    .description
                }
              </p>
            </div>
          )}

          {/* Learning Pace */}
          {isEditing ? (
            <fieldset className="space-y-2">
              <legend className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800">
                <Gauge className="h-4 w-4 text-royal-600" aria-hidden="true" />
                <span>{pt.preferences.learningPaceLabel}</span>
              </legend>
              <div className="space-y-2">
                {LEARNING_PACES.map((pace) => {
                  const selected = data.learningPace === pace
                  const info = pt.preferences.learningPaces[pace]
                  return (
                    <button
                      key={pace}
                      type="button"
                      onClick={() => onLearningPaceChange(pace)}
                      aria-pressed={selected}
                      className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-lg border p-3.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                        selected
                          ? 'border-royal-600 bg-royal-50 ring-1 ring-royal-500/30'
                          : 'border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-navy-900">
                          {info.label}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          {info.description}
                        </p>
                      </div>
                      {selected && (
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-royal-600"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          ) : (
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-slate-500">
                {pt.preferences.learningPaceLabel}
              </p>
              <p className="mt-1 text-sm font-semibold text-navy-900">
                {pt.preferences.learningPaces[data.learningPace].label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {pt.preferences.learningPaces[data.learningPace].description}
              </p>
            </div>
          )}
        </div>

        {/* Accessibility Preferences */}
        <div className="space-y-2.5 border-t border-slate-100 pt-5">
          <div>
            <h4 className="text-sm font-semibold text-navy-900">
              {pt.preferences.accessibilityLabel}
            </h4>
            <p className="mt-0.5 text-xs text-slate-500">
              {pt.preferences.accessibilityHint}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {ACCESSIBILITY_KEYS.map((key) => {
              const enabled = data.accessibility[key]
              const item = pt.preferences.accessibilityItems[key]

              return isEditing ? (
                <button
                  key={key}
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => onToggleAccessibility(key)}
                  className={`flex cursor-pointer items-start justify-between gap-3 rounded-lg border p-3.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                    enabled
                      ? 'border-progress-600 bg-progress-50/70'
                      : 'border-slate-300 bg-white hover:border-slate-400'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-navy-900">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                  <span
                    className={`mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
                      enabled ? 'bg-progress-600' : 'bg-slate-300'
                    }`}
                    aria-hidden="true"
                  >
                    <span
                      className={`h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                        enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>
              ) : (
                <div
                  key={key}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-navy-900">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      enabled
                        ? 'border-progress-100 bg-progress-50 text-progress-700'
                        : 'border-slate-200 bg-white text-slate-500'
                    }`}
                  >
                    {enabled ? pt.preferences.enabled : pt.preferences.disabled}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

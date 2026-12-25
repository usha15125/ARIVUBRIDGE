import { Building2, Globe, GraduationCap, Sparkles } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { LANGUAGE_OPTIONS } from '../../i18n/authTranslations'
import { DASHBOARD_TRANSLATIONS } from '../../i18n/dashboardTranslations'
import type { StudentProfileSummary } from '../../types/dashboard'

interface WelcomeBannerProps {
  profile: StudentProfileSummary
}

export function WelcomeBanner({ profile }: WelcomeBannerProps) {
  const { language } = useLanguage()
  const dt = DASHBOARD_TRANSLATIONS[language]
  const currentLangOption =
    LANGUAGE_OPTIONS.find((item) => item.code === language) ??
    LANGUAGE_OPTIONS[0]

  return (
    <section
      aria-labelledby="dashboard-welcome-heading"
      className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-7"
    >
      {/* Subtle restrained ambient accents */}
      <div
        className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-violet-soft-600/22 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-progress-500/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-progress-300 ring-1 ring-inset ring-white/15">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {dt.welcome.greeting}
            </span>
          </div>

          <h2
            id="dashboard-welcome-heading"
            className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            {dt.welcome[profile.displayNameKey]}
          </h2>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap
                className="h-4 w-4 text-progress-300"
                aria-hidden="true"
              />
              {dt.welcome[profile.programKey]} · {dt.welcome[profile.yearKey]}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Building2
                className="h-4 w-4 text-violet-soft-400"
                aria-hidden="true"
              />
              {dt.welcome[profile.institutionKey]}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            {dt.welcome.summaryLine}
          </p>
        </div>

        {/* Status & Language Summary Cards */}
        <div className="grid gap-3 sm:grid-cols-2 lg:w-72 lg:grid-cols-1">
          <div className="rounded-lg border border-white/12 bg-white/8 px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-medium tracking-wide text-slate-300 uppercase">
              {dt.welcome.preferredLanguageLabel}
            </p>
            <p className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-white">
              <Globe
                className="h-4 w-4 text-progress-300"
                aria-hidden="true"
              />
              <span>
                {currentLangOption.nativeLabel} ({currentLangOption.englishName})
              </span>
            </p>
          </div>

          <div className="rounded-lg border border-progress-300/25 bg-progress-500/12 px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-medium tracking-wide text-progress-100 uppercase">
              {dt.welcome.learningStatusLabel}
            </p>
            <p className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-white">
              <span
                className="h-2 w-2 rounded-full bg-progress-300"
                aria-hidden="true"
              />
              <span>{dt.welcome[profile.learningStatusKey]}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

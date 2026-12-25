import {
  Activity,
  ArrowLeft,
  BarChart3,
  BookOpen,
  Brain,
  ClipboardCheck,
  GitFork,
  Info,
  MessageSquareText,
  Settings,
  User,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { DASHBOARD_TRANSLATIONS } from '../../i18n/dashboardTranslations'
import type { DashboardSectionId } from '../../types/dashboard'
import { LanguageSwitcher } from '../ui/LanguageSwitcher'

interface UpcomingSectionPanelProps {
  section: Exclude<DashboardSectionId, 'overview'>
}

const SECTION_ICON_MAP = {
  learning: BookOpen,
  assessment: ClipboardCheck,
  lgf: Brain,
  'knowledge-graph': GitFork,
  mentor: MessageSquareText,
  'academic-monitor': Activity,
  analytics: BarChart3,
  profile: User,
  settings: Settings,
}

export function UpcomingSectionPanel({ section }: UpcomingSectionPanelProps) {
  const { language } = useLanguage()
  const dt = DASHBOARD_TRANSLATIONS[language]
  const details = dt.upcoming.sections[section]
  const Icon = SECTION_ICON_MAP[section]

  return (
    <section className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-soft-100 bg-violet-soft-50 px-3 py-1 text-xs font-medium text-violet-soft-700">
          {dt.upcoming.badge}
        </span>

        <div className="mt-5 flex items-center gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-progress-300 shadow-sm">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-navy-900">
            {details.title}
          </h2>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
          {details.description}
        </p>

        <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-progress-100 bg-progress-50/70 p-4 text-sm text-slate-700">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-progress-700"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-navy-900">
              {dt.upcoming.plannedIntegrationLabel}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              {details.integrationNote}
            </p>
          </div>
        </div>

        {section === 'settings' && (
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="mb-2.5 text-sm font-medium text-navy-900">
              {dt.upcoming.languagePreferenceHint}
            </p>
            <LanguageSwitcher variant="surface" />
          </div>
        )}

        <div className="mt-6">
          <Link
            to="/dashboard"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-royal-700/20 bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-button)] transition-all duration-200 hover:-translate-y-px hover:bg-royal-700 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{dt.upcoming.returnToOverview}</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

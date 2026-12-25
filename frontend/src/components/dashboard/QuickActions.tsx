import {
  ArrowRight,
  BookOpen,
  Brain,
  ClipboardCheck,
  MessageSquareText,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { DASHBOARD_TRANSLATIONS } from '../../i18n/dashboardTranslations'

export function QuickActions() {
  const { language } = useLanguage()
  const dt = DASHBOARD_TRANSLATIONS[language]

  const actions = [
    {
      key: 'assessment' as const,
      to: '/dashboard/assessment',
      icon: ClipboardCheck,
      iconClasses: 'bg-royal-600 text-white',
      hoverBorder: 'hover:border-royal-500/50',
    },
    {
      key: 'learning' as const,
      to: '/dashboard/learning',
      icon: BookOpen,
      iconClasses: 'bg-progress-600 text-white',
      hoverBorder: 'hover:border-progress-500/50',
    },
    {
      key: 'mentor' as const,
      to: '/dashboard/mentor',
      icon: MessageSquareText,
      iconClasses: 'bg-violet-soft-600 text-white',
      hoverBorder: 'hover:border-violet-soft-400/70',
    },
    {
      key: 'lgf' as const,
      to: '/dashboard/lgf',
      icon: Brain,
      iconClasses: 'bg-navy-900 text-progress-300',
      hoverBorder: 'hover:border-navy-700/40',
    },
  ]

  return (
    <section
      aria-labelledby="quick-actions-heading"
      className="flex h-full flex-col rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div>
        <h2
          id="quick-actions-heading"
          className="text-lg font-bold tracking-tight text-navy-900"
        >
          {dt.quickActions.title}
        </h2>
        <p className="mt-0.5 text-sm text-slate-600">
          {dt.quickActions.subtitle}
        </p>
      </div>

      <div className="mt-5 grid flex-1 gap-3">
        {actions.map(({ key, to, icon: Icon, iconClasses, hoverBorder }) => (
          <Link
            key={key}
            to={to}
            className={`group flex items-center gap-3.5 rounded-lg border border-slate-200/90 bg-slate-50/50 p-3.5 transition-all duration-200 hover:-translate-y-px hover:bg-white hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${hoverBorder}`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg shadow-xs ${iconClasses}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-navy-900">
                {dt.quickActions.items[key].title}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                {dt.quickActions.items[key].description}
              </p>
            </div>

            <ArrowRight
              className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-royal-600"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </section>
  )
}

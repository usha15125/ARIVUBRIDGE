import {
  Activity,
  Brain,
  ClipboardCheck,
  Clock,
  Target,
} from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { ACADEMIC_MONITOR_TRANSLATIONS } from '../../i18n/academicMonitorTranslations'
import type { AcademicMonitorSnapshot } from '../../types/academicMonitor'

interface AcademicOverviewCardsProps {
  overview: AcademicMonitorSnapshot['overview']
}

export function AcademicOverviewCards({
  overview,
}: AcademicOverviewCardsProps) {
  const { language } = useLanguage()
  const mt = ACADEMIC_MONITOR_TRANSLATIONS[language]

  const stats = [
    {
      label: mt.overview.totalActivities,
      value: String(overview.totalActivities),
      sub: mt.overview.fromEvidenceSub,
      icon: Activity,
      iconStyle: 'bg-royal-50 text-royal-600 ring-royal-100',
    },
    {
      label: mt.overview.assessmentsCompleted,
      value: String(overview.assessmentsCompleted),
      sub: mt.overview.fromEvidenceSub,
      icon: ClipboardCheck,
      iconStyle: 'bg-progress-50 text-progress-700 ring-progress-100',
    },
    {
      label: mt.overview.conceptsAssessed,
      value: String(overview.conceptsAssessed),
      sub: mt.overview.fromEvidenceSub,
      icon: Brain,
      iconStyle: 'bg-violet-soft-50 text-violet-soft-600 ring-violet-soft-100',
    },
    {
      label: mt.overview.activeGoals,
      value: String(overview.activeGoals),
      sub: mt.overview.localGoalsSub,
      icon: Target,
      iconStyle: 'bg-navy-900/8 text-navy-900 ring-slate-200',
    },
  ]

  const recent = overview.recentActivity

  return (
    <section className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, sub, icon: Icon, iconStyle }) => (
          <article
            key={label}
            className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] transition-colors hover:border-slate-300"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-600">{label}</p>
                <p className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900">
                  {value}
                </p>
              </div>
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${iconStyle}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-2.5 text-xs text-slate-500">{sub}</p>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white px-5 py-3.5 shadow-[var(--shadow-card)]">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <Clock className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">
              {mt.overview.recentActivity}
            </p>
            <p className="truncate text-sm font-semibold text-navy-900">
              {recent
                ? `${mt.timeline.types[recent.type]}${
                    recent.goalTitle
                      ? `: ${recent.goalTitle}`
                      : recent.conceptLabel
                        ? ` · ${recent.conceptLabel[language]}`
                        : ''
                  }`
                : mt.overview.noRecentActivity}
            </p>
          </div>
        </div>

        {recent && (
          <span className="text-xs font-medium text-slate-500">
            {new Intl.DateTimeFormat(language, {
              dateStyle: 'medium',
              timeStyle: 'short',
            }).format(new Date(recent.timestamp))}
          </span>
        )}
      </div>
    </section>
  )
}

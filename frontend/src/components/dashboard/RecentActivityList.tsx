import {
  BookOpen,
  Brain,
  ClipboardCheck,
  MessageSquareText,
} from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { DASHBOARD_TRANSLATIONS } from '../../i18n/dashboardTranslations'
import type { ActivityType, LearningActivityItem } from '../../types/dashboard'

interface RecentActivityListProps {
  activities: LearningActivityItem[]
}

const TYPE_ICON_MAP: Record<
  ActivityType,
  { icon: typeof BookOpen; classes: string }
> = {
  lesson: { icon: BookOpen, classes: 'bg-progress-50 text-progress-700' },
  assessment: {
    icon: ClipboardCheck,
    classes: 'bg-royal-50 text-royal-600',
  },
  mentor: {
    icon: MessageSquareText,
    classes: 'bg-violet-soft-50 text-violet-soft-600',
  },
  lgf: { icon: Brain, classes: 'bg-navy-900/8 text-navy-900' },
}

const STATUS_BADGE_MAP: Record<LearningActivityItem['statusKey'], string> = {
  statusCompleted: 'bg-progress-50 text-progress-700 border-progress-100',
  statusPending: 'bg-amber-50 text-amber-800 border-amber-200',
  statusPreview: 'bg-violet-soft-50 text-violet-soft-700 border-violet-soft-100',
}

export function RecentActivityList({ activities }: RecentActivityListProps) {
  const { language } = useLanguage()
  const dt = DASHBOARD_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="recent-activity-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="recent-activity-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {dt.activity.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {dt.activity.subtitle}
          </p>
        </div>

        <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          {dt.activity.demoTag}
        </span>
      </div>

      <ul className="mt-5 divide-y divide-slate-100">
        {activities.map((item) => {
          const { icon: Icon, classes } = TYPE_ICON_MAP[item.type]
          return (
            <li
              key={item.id}
              className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${classes}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-navy-900">
                    {dt.activity.items[item.titleKey]}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {dt.overview.subjects[item.subjectKey]} ·{' '}
                    {dt.activity.times[item.timeKey]}
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex w-fit shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE_MAP[item.statusKey]}`}
              >
                {dt.activity.statuses[item.statusKey]}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

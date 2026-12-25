import {
  AlertCircle,
  ClipboardCheck,
  Layers,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { FACULTY_TRANSLATIONS } from '../../i18n/facultyTranslations'
import type { FacultyDashboardSnapshot } from '../../types/faculty'

interface FacultyOverviewCardsProps {
  overview: FacultyDashboardSnapshot['overview']
}

export function FacultyOverviewCards({ overview }: FacultyOverviewCardsProps) {
  const { language } = useLanguage()
  const ft = FACULTY_TRANSLATIONS[language]

  const cards = [
    {
      label: ft.overview.totalStudents,
      sub: ft.overview.totalStudentsSub,
      value: String(overview.totalStudents),
      icon: Users,
      iconStyle: 'bg-navy-900/8 text-navy-900 ring-slate-200',
    },
    {
      label: ft.overview.participation,
      sub: ft.overview.participationSub,
      value: `${overview.participationPercent}%`,
      icon: ClipboardCheck,
      iconStyle: 'bg-royal-50 text-royal-600 ring-royal-100',
    },
    {
      label: ft.overview.conceptsAssessed,
      sub: ft.overview.conceptsAssessedSub,
      value: `${overview.conceptsAssessed}/${overview.totalConcepts}`,
      icon: TrendingUp,
      iconStyle: 'bg-progress-50 text-progress-700 ring-progress-100',
    },
    {
      label: ft.overview.conceptsAttention,
      sub: ft.overview.conceptsAttentionSub,
      value: String(overview.conceptsRequiringAttention),
      icon: AlertCircle,
      iconStyle: 'bg-violet-soft-50 text-violet-soft-600 ring-violet-soft-100',
    },
    {
      label: ft.overview.coverage,
      sub: ft.overview.coverageSub,
      value: `${overview.evidenceCoveragePercent}%`,
      icon: Layers,
      iconStyle: 'bg-progress-50 text-progress-700 ring-progress-100',
    },
  ]

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map(({ label, sub, value, icon: Icon, iconStyle }) => (
        <article
          key={label}
          className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)] transition-colors hover:border-slate-300"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-600">{label}</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900">
                {value}
              </p>
            </div>
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${iconStyle}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">{sub}</p>
        </article>
      ))}
    </section>
  )
}

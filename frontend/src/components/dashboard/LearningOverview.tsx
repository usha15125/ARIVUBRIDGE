import { BookOpen, CheckCircle2, ClipboardList, Sparkles, TrendingUp } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { DASHBOARD_TRANSLATIONS } from '../../i18n/dashboardTranslations'
import type { DashboardOverviewData, SubjectProgress } from '../../types/dashboard'

interface LearningOverviewProps {
  metrics: DashboardOverviewData['metrics']
  subjects: SubjectProgress[]
}

const ACCENT_BAR_CLASSES: Record<SubjectProgress['accent'], string> = {
  cyan: 'bg-progress-500',
  royal: 'bg-royal-600',
  violet: 'bg-violet-soft-600',
}

const ACCENT_TEXT_CLASSES: Record<SubjectProgress['accent'], string> = {
  cyan: 'text-progress-700',
  royal: 'text-royal-700',
  violet: 'text-violet-soft-700',
}

export function LearningOverview({ metrics, subjects }: LearningOverviewProps) {
  const { language } = useLanguage()
  const dt = DASHBOARD_TRANSLATIONS[language]

  const statCards = [
    {
      label: dt.overview.metrics.subjects,
      sub: dt.overview.metrics.subjectsSub,
      value: String(metrics.subjectsCount),
      icon: BookOpen,
      iconStyle: 'bg-royal-50 text-royal-600',
    },
    {
      label: dt.overview.metrics.progress,
      sub: dt.overview.metrics.progressSub,
      value: `${metrics.overallProgressPercent}%`,
      icon: TrendingUp,
      iconStyle: 'bg-progress-50 text-progress-700',
      progress: metrics.overallProgressPercent,
    },
    {
      label: dt.overview.metrics.completed,
      sub: dt.overview.metrics.completedSub,
      value: String(metrics.completedActivities),
      icon: CheckCircle2,
      iconStyle: 'bg-progress-50 text-progress-700',
    },
    {
      label: dt.overview.metrics.pending,
      sub: dt.overview.metrics.pendingSub,
      value: String(metrics.pendingAssessments),
      icon: ClipboardList,
      iconStyle: 'bg-violet-soft-50 text-violet-soft-600',
    },
  ]

  return (
    <section aria-labelledby="learning-overview-heading" className="space-y-4">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2
            id="learning-overview-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {dt.overview.sectionTitle}
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-soft-50 px-2.5 py-0.5 text-xs font-medium text-violet-soft-700 ring-1 ring-inset ring-violet-soft-100">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {dt.lgf.sampleBadge}
          </span>
        </div>
        <p className="mt-0.5 text-sm text-slate-600">
          {dt.overview.sectionSubtitle}
        </p>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(({ label, sub, value, icon: Icon, iconStyle, progress }) => (
          <article
            key={label}
            className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] transition-all duration-200 hover:border-slate-300"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-600">{label}</p>
                <p className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900">
                  {value}
                </p>
              </div>
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconStyle}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>

            {typeof progress === 'number' ? (
              <div
                className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
              >
                <div
                  className="h-full rounded-full bg-progress-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            ) : (
              <p className="mt-2.5 text-xs text-slate-500">{sub}</p>
            )}
          </article>
        ))}
      </div>

      {/* Subjects Progress Grid */}
      <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h3 className="text-sm font-semibold text-navy-900">
          {dt.overview.subjectsTitle}
        </h3>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {subjects.map((subject) => (
            <div
              key={subject.id}
              className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4 transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-navy-900">
                  {dt.overview.subjects[subject.nameKey]}
                </p>
                <span
                  className={`shrink-0 text-sm font-bold ${ACCENT_TEXT_CLASSES[subject.accent]}`}
                >
                  {subject.progressPercent}%
                </span>
              </div>

              <div
                className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80"
                role="progressbar"
                aria-label={dt.overview.subjects[subject.nameKey]}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={subject.progressPercent}
              >
                <div
                  className={`h-full rounded-full ${ACCENT_BAR_CLASSES[subject.accent]}`}
                  style={{ width: `${subject.progressPercent}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-slate-500">
                {subject.moduleCountCompleted} / {subject.moduleCountTotal}{' '}
                {dt.overview.modulesLabel}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

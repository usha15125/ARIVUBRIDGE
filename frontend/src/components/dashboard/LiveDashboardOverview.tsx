import {
  AlertCircle,
  ArrowRight,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Target,
  TrendingUp,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { LIVE_DASHBOARD_OVERVIEW_TRANSLATIONS } from '../../i18n/liveDashboardOverviewTranslations'
import type { ApiAcademicMonitorResponse } from '../../types/academicMonitorApi'
import { QuickActions } from './QuickActions'

interface LiveDashboardOverviewProps {
  monitor: ApiAcademicMonitorResponse | null
  loading: boolean
  error: string | null
  onRetry: () => void
}

function formatDate(iso: string, lang: 'en' | 'ta' | 'hi'): string {
  const locale = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function LiveDashboardOverview({
  monitor,
  loading,
  error,
  onRetry,
}: LiveDashboardOverviewProps) {
  const { language } = useLanguage()
  const lt = LIVE_DASHBOARD_OVERVIEW_TRANSLATIONS[language]

  if (loading) {
    return (
      <div
        role="status"
        className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-14 text-center shadow-[var(--shadow-card)]"
      >
        <Loader2
          className="h-7 w-7 animate-spin text-royal-600"
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-slate-700">{lt.loadingTitle}</p>
      </div>
    )
  }

  if (error || !monitor) {
    return (
      <div className="space-y-6">
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center"
        >
          <AlertCircle
            className="mx-auto h-7 w-7 text-rose-600"
            aria-hidden="true"
          />
          <h3 className="mt-3 text-base font-bold text-rose-950">
            {lt.errorTitle}
          </h3>
          <p className="mx-auto mt-1 max-w-lg text-xs text-rose-800">
            {error || lt.errorMessage}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lt.retryButton}</span>
          </button>
        </div>

        <QuickActions />
      </div>
    )
  }

  const { overview, subjects, timeline } = monitor
  const recentItems = timeline.slice(0, 5)
  const kpiCards = [
    {
      label: lt.kpi.completedAssessments,
      value: String(overview.total_completed_assessments),
      sub: lt.kpi.completedAssessmentsSub(
        overview.total_submitted_evidence_records,
      ),
      icon: ClipboardCheck,
      iconStyle: 'bg-royal-50 text-royal-600',
    },
    {
      label: lt.kpi.conceptsAssessed,
      value: `${overview.concepts_assessed} / ${overview.total_catalog_concepts}`,
      sub: lt.kpi.conceptsAssessedSub(overview.total_catalog_concepts),
      icon: Brain,
      iconStyle: 'bg-violet-soft-50 text-violet-soft-600',
    },
    {
      label: lt.kpi.evidenceCoverage,
      value: `${overview.evidence_coverage_percent}%`,
      sub: '',
      icon: TrendingUp,
      iconStyle: 'bg-progress-50 text-progress-700',
      progress: overview.evidence_coverage_percent,
    },
    {
      label: lt.kpi.activeGoals,
      value: String(overview.active_goals_count),
      sub: lt.kpi.activeGoalsSub(overview.completed_goals_count),
      icon: Target,
      iconStyle: 'bg-emerald-50 text-emerald-700',
    },
  ]

  const lgfCounts = [
    {
      label: lt.lgf.strongEvidence,
      value: overview.strong_evidence_count,
      barClass: 'bg-emerald-500',
      textClass: 'text-emerald-700',
    },
    {
      label: lt.lgf.developing,
      value: overview.developing_count,
      barClass: 'bg-progress-500',
      textClass: 'text-progress-700',
    },
    {
      label: lt.lgf.needsPractice,
      value: overview.needs_more_practice_count,
      barClass: 'bg-amber-500',
      textClass: 'text-amber-700',
    },
    {
      label: lt.lgf.notAssessed,
      value: overview.not_assessed_count,
      barClass: 'bg-slate-400',
      textClass: 'text-slate-600',
    },
  ]

  const totalCatalog = Math.max(overview.total_catalog_concepts, 1)

  return (
    <>
      <section aria-labelledby="live-overview-heading" className="space-y-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="live-overview-heading"
              className="text-lg font-bold tracking-tight text-navy-900"
            >
              {lt.sectionTitle}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-progress-100 bg-progress-50 px-2.5 py-0.5 text-xs font-medium text-progress-700">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              {lt.liveBadge}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-600">{lt.sectionSubtitle}</p>
        </div>

        {/* 4 Real KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map(({ label, value, sub, icon: Icon, iconStyle, progress }) => (
            <article
              key={label}
              className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]"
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

        {/* Real Subject Coverage & Observed Accuracy */}
        {subjects.length > 0 && (
          <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
            <h3 className="text-sm font-semibold text-navy-900">
              {lt.subjects.title}
            </h3>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {subjects.map((subject) => (
                <article
                  key={subject.subject_id}
                  className="flex flex-col justify-between rounded-lg border border-slate-200/80 bg-slate-50/70 p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-navy-900">
                        {subject.title[language]}
                      </p>
                      <span className="shrink-0 text-xs font-bold text-progress-700">
                        {subject.evidence_coverage_percent}%
                      </span>
                    </div>

                    <div
                      className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80"
                      role="progressbar"
                      aria-label={subject.title[language]}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={subject.evidence_coverage_percent}
                    >
                      <div
                        className="h-full rounded-full bg-royal-600"
                        style={{ width: `${subject.evidence_coverage_percent}%` }}
                      />
                    </div>

                    <p className="mt-2 text-xs text-slate-600">
                      {lt.subjects.assessedLabel(
                        subject.concepts_assessed,
                        subject.total_concepts,
                      )}{' '}
                      · {lt.subjects.assessmentsLabel(subject.completed_assessments)}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 text-xs">
                    <span className="text-slate-600">
                      {lt.subjects.accuracyLabel}:{' '}
                      <strong className="font-semibold text-navy-900">
                        {subject.accuracy_percent === null
                          ? lt.subjects.notAssessedYet
                          : `${subject.accuracy_percent}%`}
                      </strong>
                    </span>
                    <Link
                      to={`/dashboard/assessment/${subject.subject_id}`}
                      className="font-semibold text-royal-600 hover:text-royal-700"
                    >
                      {lt.subjects.startDiagnostic}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Live LGF Summary + Quick Actions */}
      <div className="grid gap-6 xl:grid-cols-12">
        <section
          aria-labelledby="live-lgf-summary-heading"
          className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6 xl:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-soft-50 text-violet-soft-600 ring-1 ring-inset ring-violet-soft-100">
                <Brain className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="live-lgf-summary-heading"
                  className="text-lg font-bold tracking-tight text-navy-900"
                >
                  {lt.lgf.title}
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  {lt.lgf.subtitle}
                </p>
              </div>
            </div>

            <Link
              to="/dashboard/lgf"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-royal-600 transition-colors hover:border-royal-100 hover:bg-royal-50 hover:text-royal-700"
            >
              <span>{lt.lgf.openFullView}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {overview.concepts_assessed === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center">
              <p className="text-sm font-bold text-navy-900">
                {lt.lgf.emptyTitle}
              </p>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-600">
                {lt.lgf.emptyMessage}
              </p>
              <Link
                to="/dashboard/assessment"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700"
              >
                <span>{lt.lgf.startDiagnostic}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-3.5">
              {lgfCounts.map((item) => {
                const percent = Math.round((item.value / totalCatalog) * 100)
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-navy-900">
                        {item.label}
                      </span>
                      <span className={`font-bold ${item.textClass}`}>
                        {item.value}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${item.barClass}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                )
              })}
              <p className="pt-1 text-[11px] text-slate-500">
                {lt.lgf.honestyNote}
              </p>
            </div>
          )}
        </section>

        <div className="xl:col-span-5">
          <QuickActions />
        </div>
      </div>

      {/* Live Recent Activity Timeline */}
      <section
        aria-labelledby="live-recent-activity-heading"
        className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2
              id="live-recent-activity-heading"
              className="text-lg font-bold tracking-tight text-navy-900"
            >
              {lt.activity.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {lt.activity.subtitle}
            </p>
          </div>
          <Link
            to="/dashboard/academic-monitor"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-royal-600 hover:bg-royal-50"
          >
            <span>{lt.activity.viewMonitor}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {recentItems.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center">
            <p className="text-sm font-semibold text-navy-900">
              {lt.activity.emptyTitle}
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">
              {lt.activity.emptyMessage}
            </p>
          </div>
        ) : (
          <ul className="mt-5 divide-y divide-slate-100">
            {recentItems.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-progress-50 text-progress-700">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-navy-900">
                      {item.goal_title || lt.activity.labels[item.activity_type]}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.subject_title[language]}
                      {item.concept_label
                        ? ` · ${item.concept_label[language]}`
                        : ''}{' '}
                      · {formatDate(item.occurred_at, language)}
                    </p>
                  </div>
                </div>
                {item.score_percent !== null &&
                  item.correct_count !== null &&
                  item.total_questions !== null && (
                    <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-progress-100 bg-progress-50 px-2.5 py-0.5 text-xs font-semibold text-progress-800">
                      {lt.activity.scoreTag(
                        item.score_percent,
                        item.correct_count,
                        item.total_questions,
                      )}
                    </span>
                  )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

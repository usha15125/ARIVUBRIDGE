import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  ClipboardCheck,
  Info,
  Lightbulb,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnalyticsExportButton } from '../../components/learning-analytics/AnalyticsExportButton'
import { AnalyticsFilters } from '../../components/learning-analytics/AnalyticsFilters'
import { AnalyticsInsights } from '../../components/learning-analytics/AnalyticsInsights'
import { AnalyticsOverviewCards } from '../../components/learning-analytics/AnalyticsOverviewCards'
import { ConceptPerformanceTable } from '../../components/learning-analytics/ConceptPerformanceTable'
import { LearningTrendChart } from '../../components/learning-analytics/LearningTrendChart'
import { LgfDistributionChart } from '../../components/learning-analytics/LgfDistributionChart'
import { SubjectPerformanceCharts } from '../../components/learning-analytics/SubjectPerformanceCharts'
import { ASSESSMENT_SUBJECTS } from '../../data/assessmentQuestionBank'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import { LEARNING_ANALYTICS_TRANSLATIONS } from '../../i18n/learningAnalyticsTranslations'
import { PERSISTENT_ANALYTICS_TRANSLATIONS } from '../../i18n/persistentLearningAnalyticsTranslations'
import { ApiError, fetchMyLearningAnalytics } from '../../services/apiClient'
import {
  buildStudentAnalyticsCsv,
  buildStudentAnalyticsSnapshot,
  filterEvidenceRecords,
  triggerCsvDownload,
} from '../../services/learningAnalyticsService'
import {
  analyzeLgfEvidence,
  loadSessionAssessmentEvidence,
  SAMPLE_LGF_EVIDENCE,
} from '../../services/lgfService'
import type { SubjectId } from '../../types/assessment'
import type { AnalyticsFilterState } from '../../types/learningAnalytics'
import type {
  ApiAnalyticsConceptStatus,
  ApiAnalyticsInsight,
  ApiLearningAnalyticsResponse,
} from '../../types/learningAnalyticsApi'
import type { LgfDataSource } from '../../types/lgf'
import { useMemo } from 'react'

const DEFAULT_FILTERS: AnalyticsFilterState = {
  subject: 'all',
  topic: 'all',
  concept: 'all',
  period: 'all',
}

const STATUS_STYLE: Record<ApiAnalyticsConceptStatus, string> = {
  strong_evidence: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  developing: 'border-progress-100 bg-progress-50 text-progress-800',
  needs_more_practice: 'border-amber-200 bg-amber-50 text-amber-900',
  not_assessed: 'border-slate-200 bg-slate-100 text-slate-600',
}

const STATUS_BAR_COLOR: Record<ApiAnalyticsConceptStatus, string> = {
  strong_evidence: 'bg-emerald-500',
  developing: 'bg-progress-500',
  needs_more_practice: 'bg-amber-500',
  not_assessed: 'bg-slate-300',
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

function DemoLearningAnalyticsView() {
  const { language } = useLanguage()
  const lat = LEARNING_ANALYTICS_TRANSLATIONS[language]

  const sessionRecords = useMemo(() => loadSessionAssessmentEvidence(), [])
  const [selectedSource, setSelectedSource] = useState<LgfDataSource>(
    sessionRecords.length > 0 ? 'session_assessment' : 'sample_demo',
  )
  const [filters, setFilters] = useState<AnalyticsFilterState>(DEFAULT_FILTERS)

  const rawRecords =
    selectedSource === 'session_assessment'
      ? sessionRecords
      : SAMPLE_LGF_EVIDENCE

  const snapshot = useMemo(
    () => buildStudentAnalyticsSnapshot(rawRecords, selectedSource, filters),
    [rawRecords, selectedSource, filters],
  )

  const filteredConcepts = useMemo(() => {
    const filteredRecords = filterEvidenceRecords(rawRecords, filters)
    const lgf = analyzeLgfEvidence(filteredRecords, selectedSource)
    return lgf.concepts.filter((c) => {
      if (filters.subject !== 'all' && c.subjectId !== filters.subject) return false
      if (filters.topic !== 'all' && c.topicId !== filters.topic) return false
      if (filters.concept !== 'all' && c.conceptId !== filters.concept) return false
      return true
    })
  }, [rawRecords, selectedSource, filters])

  const handleExport = () => {
    const csv = buildStudentAnalyticsCsv(filteredConcepts, selectedSource)
    const suffix =
      selectedSource === 'sample_demo' ? 'sample-demo' : 'session-evidence'
    triggerCsvDownload(`arivubridge-student-analytics-${suffix}.csv`, csv)
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-7">
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-soft-600/25 px-3 py-1 text-xs font-medium text-violet-soft-100 ring-1 ring-inset ring-violet-soft-400/35">
            <Sparkles className="h-3.5 w-3.5 text-violet-soft-400" aria-hidden="true" />
            {lat.student.badge}
          </span>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-progress-300 ring-1 ring-white/15">
              <BarChart3 className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {lat.student.title}
            </h2>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            {lat.student.subtitle}
          </p>
        </div>

        <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-300">
              {lat.student.sourceLabel}:
            </span>
            <div
              className="inline-flex rounded-lg bg-white/10 p-1 ring-1 ring-white/15"
              role="group"
              aria-label={lat.student.sourceLabel}
            >
              <button
                type="button"
                onClick={() => setSelectedSource('sample_demo')}
                aria-pressed={selectedSource === 'sample_demo'}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  selectedSource === 'sample_demo'
                    ? 'bg-white text-navy-900'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {lat.student.sourceSample}
              </button>
              <button
                type="button"
                onClick={() => setSelectedSource('session_assessment')}
                aria-pressed={selectedSource === 'session_assessment'}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  selectedSource === 'session_assessment'
                    ? 'bg-white text-navy-900'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {lat.student.sourceSession} ({sessionRecords.length})
              </button>
            </div>
          </div>
          <AnalyticsExportButton
            note={lat.exportCsv.studentNote}
            onExport={handleExport}
            disabled={filteredConcepts.length === 0}
          />
        </div>
      </section>

      <div
        role="status"
        className="flex items-start gap-2.5 rounded-xl border border-violet-soft-100 bg-violet-soft-50/80 px-4 py-3 text-xs leading-relaxed text-slate-700"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-soft-600" aria-hidden="true" />
        <p>
          {snapshot.isSampleData
            ? lat.student.sampleNotice
            : sessionRecords.length === 0
              ? lat.student.emptySessionNotice
              : lat.student.sessionNotice}
        </p>
      </div>

      <AnalyticsFilters
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />
      <AnalyticsOverviewCards overview={snapshot.overview} />
      <SubjectPerformanceCharts summaries={snapshot.subjectSummaries} />
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <LearningTrendChart
            points={snapshot.trendPoints}
            reassessedCount={snapshot.reassessedConceptsCount}
          />
        </div>
        <div className="xl:col-span-5">
          <LgfDistributionChart statusCounts={snapshot.statusCounts} />
        </div>
      </div>
      <AnalyticsInsights insights={snapshot.insights} />
      <ConceptPerformanceTable concepts={filteredConcepts} />
    </div>
  )
}

function LiveLearningAnalyticsView({ accessToken }: { accessToken: string }) {
  const { language } = useLanguage()
  const lat = LEARNING_ANALYTICS_TRANSLATIONS[language]
  const pat = PERSISTENT_ANALYTICS_TRANSLATIONS[language]

  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all')
  const [data, setData] = useState<ApiLearningAnalyticsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    void fetchMyLearningAnalytics(
      accessToken,
      subjectFilter === 'all' ? null : subjectFilter,
      controller.signal,
    )
      .then((res) => {
        if (controller.signal.aborted) return
        setData(res)
        setLoadError(null)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setLoadError(err instanceof ApiError ? err.message : pat.loadErrorTitle)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [accessToken, subjectFilter, reloadCount, pat.loadErrorTitle])

  const handleSubjectSelect = (next: 'all' | SubjectId) => {
    setLoading(true)
    setLoadError(null)
    setSubjectFilter(next)
  }

  const handleRetry = () => {
    setLoading(true)
    setLoadError(null)
    setReloadCount((c) => c + 1)
  }

  const renderInsightText = (insight: ApiAnalyticsInsight): { text: string; path: string } => {
    const accStr =
      insight.accuracy_percent !== null ? `${insight.accuracy_percent}%` : pat.overview.noDataYet
    switch (insight.kind) {
      case 'most_attempts_subject':
        return {
          text: pat.insightsSection.mostAttempts(
            insight.subject_title?.[language] ?? '',
            insight.secondary_subject_title?.[language] ?? '',
            insight.attempts ?? 0,
          ),
          path: '/dashboard/assessment',
        }
      case 'prerequisite_link':
        return {
          text: pat.insightsSection.prerequisiteLink(
            insight.concept_label?.[language] ?? '',
            insight.prerequisite_label?.[language] ?? '',
            insight.attempts ?? 0,
          ),
          path: '/dashboard/knowledge-graph',
        }
      case 'provisional_gap':
        return {
          text: pat.insightsSection.provisionalGap(
            insight.concept_label?.[language] ?? '',
            insight.attempts ?? 0,
            accStr,
          ),
          path: '/dashboard/mentor',
        }
      case 'needs_more_attempts':
        return {
          text: pat.insightsSection.needsMoreAttempts(
            insight.concept_label?.[language] ?? '',
          ),
          path: '/dashboard/assessment',
        }
      case 'strong_evidence':
        return {
          text: pat.insightsSection.strongEvidence(
            insight.concept_label?.[language] ?? '',
            insight.attempts ?? 0,
            accStr,
          ),
          path: '/dashboard/lgf',
        }
      default:
        return {
          text: pat.insightsSection.noData,
          path: '/dashboard/assessment',
        }
    }
  }

  const totalDistCount = data
    ? data.status_distribution.strong_evidence +
      data.status_distribution.developing +
      data.status_distribution.needs_more_practice +
      data.status_distribution.not_assessed
    : 0

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-7">
        <div
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-violet-soft-600/24 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-progress-500/16 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-soft-600/25 px-3 py-1 text-xs font-medium text-violet-soft-100 ring-1 ring-inset ring-violet-soft-400/35">
            <Sparkles className="h-3.5 w-3.5 text-violet-soft-400" aria-hidden="true" />
            {lat.student.badge}
          </span>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-progress-300 ring-1 ring-white/15">
              <BarChart3 className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {lat.student.title}
            </h2>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            {lat.student.subtitle}
          </p>
        </div>

        {/* Subject Filter Chips */}
        <div className="relative z-10 mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => handleSubjectSelect('all')}
            aria-pressed={subjectFilter === 'all'}
            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              subjectFilter === 'all'
                ? 'bg-white text-navy-900'
                : 'bg-white/10 text-slate-200 hover:bg-white/20'
            }`}
          >
            {pat.filterAllSubjects}
          </button>
          {ASSESSMENT_SUBJECTS.map((subj) => (
            <button
              key={subj.id}
              type="button"
              onClick={() => handleSubjectSelect(subj.id)}
              aria-pressed={subjectFilter === subj.id}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                subjectFilter === subj.id
                  ? 'bg-white text-navy-900'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              {subj.title[language]}
            </button>
          ))}
        </div>
      </section>

      {/* Honest Live Data Notice */}
      <div
        role="status"
        className="flex items-start gap-2.5 rounded-xl border border-progress-100 bg-progress-50/80 px-4 py-3 text-xs leading-relaxed text-slate-700"
      >
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-progress-700" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-navy-900">
            {pat.liveBannerTitle}:
          </strong>{' '}
          {pat.liveBannerMessage}
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-14 text-center shadow-[var(--shadow-card)]"
        >
          <Loader2 className="h-7 w-7 animate-spin text-royal-600" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-700">{pat.loadingTitle}</p>
        </div>
      )}

      {/* Error */}
      {!loading && loadError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center"
        >
          <AlertCircle className="mx-auto h-7 w-7 text-rose-600" aria-hidden="true" />
          <h3 className="mt-3 text-base font-bold text-rose-950">
            {pat.loadErrorTitle}
          </h3>
          <p className="mt-1 text-xs text-rose-800">{loadError}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{pat.retryButton}</span>
          </button>
        </div>
      )}

      {/* Live Analytics Body */}
      {!loading && !loadError && data && (
        <>
          {!data.has_real_data && (
            <section className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center shadow-[var(--shadow-card)]">
              <ClipboardCheck className="mx-auto h-9 w-9 text-royal-600" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-navy-900">
                {pat.emptyOverviewTitle}
              </h3>
              <p className="mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-slate-600">
                {pat.emptyOverviewMessage}
              </p>
              <Link
                to="/dashboard/assessment"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700"
              >
                <span>{pat.startAssessmentCta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </section>
          )}

          {/* A. Performance Overview */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-slate-500">
                {pat.overview.submittedAssessments}
              </p>
              <p className="mt-2 text-2xl font-bold text-navy-900">
                {data.overview.total_submitted_assessments}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-slate-500">
                {pat.overview.overallAccuracy}
              </p>
              <p
                className={`mt-2 text-2xl font-bold ${
                  data.overview.overall_accuracy_percent === null
                    ? 'text-slate-500'
                    : 'text-navy-900'
                }`}
              >
                {data.overview.overall_accuracy_percent === null
                  ? pat.overview.noDataYet
                  : `${data.overview.overall_accuracy_percent}%`}
              </p>
              {data.overview.total_submitted_answers > 0 && (
                <p className="mt-1 text-[11px] text-slate-500">
                  {data.overview.correct_answers}/{data.overview.total_submitted_answers}{' '}
                  {pat.overview.answersLabel}
                </p>
              )}
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-slate-500">
                {pat.overview.conceptsAssessed}
              </p>
              <p className="mt-2 text-2xl font-bold text-navy-900">
                {data.overview.concepts_assessed}
                <span className="ml-1 text-xs font-medium text-slate-500">
                  {pat.overview.ofCatalog} {data.overview.total_catalog_concepts}
                </span>
              </p>
              <p className="mt-1 text-[11px] text-progress-700">
                {data.overview.evidence_coverage_percent}% {pat.overview.coverageLabel}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-slate-500">
                {pat.overview.reassessedConcepts}
              </p>
              <p className="mt-2 text-2xl font-bold text-navy-900">
                {data.overview.reassessed_concepts_count}
              </p>
            </div>
          </section>

          {/* B. Subject-Wise Analytics */}
          <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
            <h3 className="text-base font-bold text-navy-900">
              {pat.subjectsSection.title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {pat.subjectsSection.subtitle}
            </p>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {data.subjects.map((subj) => (
                <article
                  key={subj.subject_id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-navy-900">
                      {subj.title[language]}
                    </h4>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                      {subj.completed_assessments} {pat.subjectsSection.assessmentsLabel}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2.5 text-xs">
                    <div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span>{pat.subjectsSection.accuracyLabel}</span>
                        <strong
                          className={
                            subj.accuracy_percent === null
                              ? 'text-slate-500'
                              : 'text-navy-900'
                          }
                        >
                          {subj.accuracy_percent === null
                            ? pat.subjectsSection.notAssessedYet
                            : `${subj.accuracy_percent}% (${subj.correct_count}/${subj.total_attempts})`}
                        </strong>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        {subj.accuracy_percent !== null && (
                          <div
                            className="h-full rounded-full bg-royal-600 transition-all"
                            style={{
                              width: `${Math.min(100, Math.max(0, subj.accuracy_percent))}%`,
                            }}
                          />
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span>{pat.subjectsSection.coverageLabel}</span>
                        <strong className="text-navy-900">
                          {subj.concepts_assessed}/{subj.total_concepts} (
                          {subj.evidence_coverage_percent}%)
                        </strong>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-progress-500 transition-all"
                          style={{
                            width: `${Math.min(100, Math.max(0, subj.evidence_coverage_percent))}%`,
                          }}
                        />
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-500">
                      {subj.concepts_needing_evidence}{' '}
                      {pat.subjectsSection.needsEvidenceLabel}
                    </p>
                  </div>
                </article>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-slate-500">
              {pat.subjectsSection.accuracyNote}
            </p>
          </section>

          {/* C & D. Progress Over Time + LGF Distribution */}
          <div className="grid gap-6 xl:grid-cols-12">
            {/* Progress Over Time (responsive SVG bar/line chart) */}
            <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] xl:col-span-7">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-royal-600" aria-hidden="true" />
                <h3 className="text-base font-bold text-navy-900">
                  {pat.trendSection.title}
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {pat.trendSection.subtitle}
              </p>

              {!data.has_sufficient_trend ? (
                <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center">
                  <p className="text-sm font-semibold text-navy-900">
                    {pat.trendSection.emptyTitle}
                  </p>
                  <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-600">
                    {pat.trendSection.emptyMessage}
                  </p>
                  {data.progress_over_time.length === 1 && (
                    <p className="mt-3 inline-block rounded-full bg-royal-50 px-3 py-1 text-[11px] font-medium text-royal-800">
                      {pat.trendSection.singleSessionNote} (
                      {data.progress_over_time[0].score_percent}%)
                    </p>
                  )}
                </div>
              ) : (
                <div className="mt-4 space-y-3" aria-label={pat.trendSection.chartAriaLabel}>
                  <svg
                    viewBox="0 0 600 180"
                    className="h-44 w-full"
                    role="img"
                    aria-label={pat.trendSection.chartAriaLabel}
                  >
                    {[0, 50, 100].map((tick) => {
                      const y = 150 - tick * 1.25
                      return (
                        <g key={tick}>
                          <line
                            x1="40"
                            y1={y}
                            x2="580"
                            y2={y}
                            stroke="#e2e8f0"
                            strokeDasharray="4 4"
                          />
                          <text
                            x="32"
                            y={y + 4}
                            textAnchor="end"
                            fontSize="10"
                            fill="#64748b"
                          >
                            {tick}%
                          </text>
                        </g>
                      )
                    })}
                    {(() => {
                      const pts = data.progress_over_time
                      const coords = pts.map((pt, idx) => {
                        const x =
                          pts.length === 1
                            ? 310
                            : 60 + (idx * 500) / (pts.length - 1)
                        const y = 150 - pt.score_percent * 1.25
                        return { x, y, pt }
                      })
                      const pathD = coords
                        .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`)
                        .join(' ')
                      return (
                        <>
                          <path
                            d={pathD}
                            fill="none"
                            stroke="#2563eb"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          {coords.map(({ x, y, pt }) => (
                            <g key={pt.session_id}>
                              <circle
                                cx={x}
                                cy={y}
                                r="5"
                                fill="#0f172a"
                                stroke="#ffffff"
                                strokeWidth="2"
                              >
                                <title>
                                  {pt.subject_title[language]} · {formatDate(pt.submitted_at, language)} · {pat.trendSection.scoreLabel}: {pt.score_percent}% ({pt.correct_count}/{pt.total_questions})
                                </title>
                              </circle>
                              <text
                                x={x}
                                y="170"
                                textAnchor="middle"
                                fontSize="9"
                                fill="#64748b"
                              >
                                {formatDate(pt.submitted_at, language)}
                              </text>
                            </g>
                          ))}
                        </>
                      )
                    })()}
                  </svg>
                </div>
              )}
            </section>

            {/* LGF Distribution */}
            <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] xl:col-span-5">
              <h3 className="text-base font-bold text-navy-900">
                {pat.distributionSection.title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {pat.distributionSection.subtitle}
              </p>

              <div
                className="mt-5 space-y-3"
                aria-label={pat.distributionSection.legendAriaLabel}
              >
                {(
                  [
                    'strong_evidence',
                    'developing',
                    'needs_more_practice',
                    'not_assessed',
                  ] as const
                ).map((status) => {
                  const count = data.status_distribution[status]
                  const pct =
                    totalDistCount > 0
                      ? Math.round((count / totalDistCount) * 100)
                      : 0
                  return (
                    <div key={status} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-700">
                          {pat.distributionSection.statuses[status]}
                        </span>
                        <strong className="text-navy-900">
                          {count} {pat.distributionSection.totalLabel} ({pct}%)
                        </strong>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all ${STATUS_BAR_COLOR[status]}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>

              <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                {pat.distributionSection.notAssessedNote}
              </p>
            </section>
          </div>

          {/* E. Rule-Based Learning Insights */}
          <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-violet-soft-600" aria-hidden="true" />
                <h3 className="text-base font-bold text-navy-900">
                  {pat.insightsSection.title}
                </h3>
              </div>
              <span className="rounded-full border border-violet-soft-100 bg-violet-soft-50 px-2.5 py-0.5 text-[10px] font-semibold text-violet-soft-800">
                {pat.insightsSection.ruleBasedBadge}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {pat.insightsSection.subtitle}
            </p>

            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {data.insights.map((ins) => {
                const { text, path } = renderInsightText(ins)
                return (
                  <li
                    key={ins.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs"
                  >
                    <p className="leading-relaxed text-slate-700">{text}</p>
                    <Link
                      to={path}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-royal-700 hover:bg-royal-50"
                    >
                      <span>{pat.insightsSection.openAction}</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* Concept-Level Breakdown Table */}
          <section className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[var(--shadow-card)]">
            <div className="border-b border-slate-200 p-5">
              <h3 className="text-base font-bold text-navy-900">
                {pat.conceptsSection.title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {pat.conceptsSection.subtitle}
              </p>
            </div>

            {data.concepts.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-500">
                {pat.conceptsSection.emptyText}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                      <th className="px-4 py-3">{pat.conceptsSection.conceptCol}</th>
                      <th className="px-3 py-3 text-right">{pat.conceptsSection.attemptsCol}</th>
                      <th className="px-3 py-3 text-right">{pat.conceptsSection.correctCol}</th>
                      <th className="px-3 py-3 text-right">{pat.conceptsSection.incorrectCol}</th>
                      <th className="px-3 py-3 text-right">{pat.conceptsSection.accuracyCol}</th>
                      <th className="px-3 py-3">{pat.conceptsSection.statusCol}</th>
                      <th className="px-3 py-3">{pat.conceptsSection.confidenceCol}</th>
                      <th className="px-4 py-3">{pat.conceptsSection.prereqsCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.concepts.map((c) => (
                      <tr key={c.concept_id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-semibold text-navy-900">
                          {c.concept_label[language]}
                        </td>
                        <td className="px-3 py-3 text-right text-slate-700">
                          {c.total_attempts}
                        </td>
                        <td className="px-3 py-3 text-right text-emerald-700">
                          {c.correct_count}
                        </td>
                        <td className="px-3 py-3 text-right text-rose-700">
                          {c.incorrect_count}
                        </td>
                        <td className="px-3 py-3 text-right font-medium text-slate-700">
                          {c.accuracy_percent === null
                            ? pat.conceptsSection.notAssessedCell
                            : `${c.accuracy_percent}%`}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[c.status]}`}
                          >
                            {pat.distributionSection.statuses[c.status]}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-slate-600">
                          {pat.conceptsSection.confidences[c.confidence]}
                        </td>
                        <td className="px-4 py-3 text-[11px] text-slate-500">
                          {c.prerequisite_ids.length > 0
                            ? c.prerequisite_ids.join(', ')
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export function LearningAnalyticsPage() {
  const { session, isAuthenticated } = useAuth()
  const accessToken = isAuthenticated ? (session?.access_token ?? null) : null
  if (!accessToken) {
    return <DemoLearningAnalyticsView />
  }
  return <LiveLearningAnalyticsView accessToken={accessToken} />
}

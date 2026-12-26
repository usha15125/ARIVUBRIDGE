import {
  Activity,
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  Info,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AcademicOverviewCards } from '../../components/academic-monitor/AcademicOverviewCards'
import { AttentionIndicators } from '../../components/academic-monitor/AttentionIndicators'
import { LearningActivityTimeline } from '../../components/academic-monitor/LearningActivityTimeline'
import { LearningConsistencyPanel } from '../../components/academic-monitor/LearningConsistencyPanel'
import { LearningGoalsManager } from '../../components/academic-monitor/LearningGoalsManager'
import { PersonalisedRecommendations } from '../../components/academic-monitor/PersonalisedRecommendations'
import { SubjectProgressMonitor } from '../../components/academic-monitor/SubjectProgressMonitor'
import { WeeklyLearningSummary } from '../../components/academic-monitor/WeeklyLearningSummary'
import {
  ASSESSMENT_QUESTIONS,
  ASSESSMENT_SUBJECTS,
} from '../../data/assessmentQuestionBank'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import { ACADEMIC_MONITOR_TRANSLATIONS } from '../../i18n/academicMonitorTranslations'
import { PERSISTENT_MONITOR_TRANSLATIONS } from '../../i18n/persistentAcademicMonitorTranslations'
import {
  buildAcademicMonitorSnapshot,
  loadLearningGoals,
  saveLearningGoals,
} from '../../services/academicMonitorService'
import {
  ApiError,
  createLearningGoal,
  deleteLearningGoal,
  fetchMyAcademicMonitor,
  updateLearningGoal,
} from '../../services/apiClient'
import { loadSessionAssessmentEvidence } from '../../services/lgfService'
import type { LearningGoal } from '../../types/academicMonitor'
import type {
  ApiAcademicMonitorResponse,
  ApiMonitorConceptStatus,
} from '../../types/academicMonitorApi'
import type { SubjectId } from '../../types/assessment'
import type { LgfDataSource } from '../../types/lgf'

const STATUS_STYLE: Record<ApiMonitorConceptStatus, string> = {
  strong_evidence: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  developing: 'border-progress-100 bg-progress-50 text-progress-800',
  needs_more_practice: 'border-amber-200 bg-amber-50 text-amber-900',
  not_assessed: 'border-slate-200 bg-slate-100 text-slate-600',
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

function DemoAcademicMonitorView() {
  const { language } = useLanguage()
  const mt = ACADEMIC_MONITOR_TRANSLATIONS[language]

  const sessionRecords = useMemo(() => loadSessionAssessmentEvidence(), [])
  const [goals, setGoals] = useState<LearningGoal[]>(() => loadLearningGoals())
  const [selectedSource, setSelectedSource] = useState<LgfDataSource>(
    sessionRecords.length > 0 ? 'session_assessment' : 'sample_demo',
  )

  const snapshot = useMemo(
    () => buildAcademicMonitorSnapshot(selectedSource, sessionRecords, goals),
    [selectedSource, sessionRecords, goals],
  )

  const updateGoals = (next: LearningGoal[]) => {
    setGoals(next)
    saveLearningGoals(next)
  }

  const handleSaveGoal = (goal: LearningGoal) => {
    const exists = goals.some((g) => g.id === goal.id)
    updateGoals(
      exists ? goals.map((g) => (g.id === goal.id ? goal : g)) : [goal, ...goals],
    )
  }

  const handleToggleComplete = (goalId: string) => {
    updateGoals(
      goals.map((g) =>
        g.id === goalId
          ? {
              ...g,
              completed: !g.completed,
              completedAt: !g.completed ? new Date().toISOString() : undefined,
            }
          : g,
      ),
    )
  }

  const handleDeleteGoal = (goalId: string) => {
    updateGoals(goals.filter((g) => g.id !== goalId))
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-7">
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-soft-600/25 px-3 py-1 text-xs font-medium text-violet-soft-100 ring-1 ring-inset ring-violet-soft-400/35">
            <Sparkles className="h-3.5 w-3.5 text-violet-soft-400" aria-hidden="true" />
            {mt.header.badge}
          </span>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-progress-300 ring-1 ring-white/15">
              <Activity className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {mt.header.title}
            </h2>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            {mt.header.subtitle}
          </p>
        </div>

        <div className="relative z-10 mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
          <span className="text-xs font-medium text-slate-300">
            {mt.header.sourceLabel}:
          </span>
          <div
            className="inline-flex rounded-lg bg-white/10 p-1 ring-1 ring-white/15"
            role="group"
            aria-label={mt.header.sourceLabel}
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
              {mt.header.sourceSample}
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
              {mt.header.sourceSession} ({sessionRecords.length})
            </button>
          </div>
        </div>
      </section>

      <div
        role="status"
        className="flex items-start gap-2.5 rounded-xl border border-violet-soft-100 bg-violet-soft-50/80 px-4 py-3 text-xs leading-relaxed text-slate-700"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-soft-600" aria-hidden="true" />
        <p>
          {snapshot.isSampleData
            ? mt.header.sampleNotice
            : sessionRecords.length === 0
              ? mt.header.emptySessionNotice
              : mt.header.sessionNotice}
        </p>
      </div>

      <AcademicOverviewCards overview={snapshot.overview} />
      <SubjectProgressMonitor subjects={snapshot.subjects} />
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <LearningActivityTimeline activities={snapshot.timeline} />
        </div>
        <div className="xl:col-span-5">
          <LearningConsistencyPanel weeklySummary={snapshot.weeklySummary} />
        </div>
      </div>
      <AttentionIndicators indicators={snapshot.attentionIndicators} />
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <PersonalisedRecommendations recommendations={snapshot.recommendations} />
        </div>
        <div className="xl:col-span-5">
          <WeeklyLearningSummary
            summary={snapshot.weeklySummary}
            recommendations={snapshot.recommendations}
          />
        </div>
      </div>
      <LearningGoalsManager
        goals={goals}
        onSaveGoal={handleSaveGoal}
        onToggleComplete={handleToggleComplete}
        onDeleteGoal={handleDeleteGoal}
      />
    </div>
  )
}

function LiveAcademicMonitorView({ accessToken }: { accessToken: string }) {
  const { language } = useLanguage()
  const mt = ACADEMIC_MONITOR_TRANSLATIONS[language]
  const pmt = PERSISTENT_MONITOR_TRANSLATIONS[language]

  const [data, setData] = useState<ApiAcademicMonitorResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  const [statusFilter, setStatusFilter] = useState<'all' | ApiMonitorConceptStatus>('all')

  // Goal creation form state
  const [showGoalForm, setShowGoalForm] = useState(false)
  const [goalTitle, setGoalTitle] = useState('')
  const [goalSubject, setGoalSubject] = useState<SubjectId>('statistics')
  const [goalConceptId, setGoalConceptId] = useState('')
  const [goalTargetDate, setGoalTargetDate] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 7)
    return d.toISOString().slice(0, 10)
  })
  const [goalBusy, setGoalBusy] = useState(false)
  const [goalError, setGoalError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    void fetchMyAcademicMonitor(accessToken, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return
        setData(res)
        setLoadError(null)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setLoadError(err instanceof ApiError ? err.message : pmt.loadErrorTitle)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [accessToken, reloadCount, pmt.loadErrorTitle])

  const filteredConcepts = useMemo(() => {
    if (!data) return []
    if (statusFilter === 'all') return data.concepts
    return data.concepts.filter((c) => c.status === statusFilter)
  }, [data, statusFilter])

  const conceptsForGoalSubject = useMemo(
    () => ASSESSMENT_QUESTIONS.filter((q) => q.subjectId === goalSubject),
    [goalSubject],
  )

  const handleRetry = () => {
    setLoading(true)
    setLoadError(null)
    setReloadCount((c) => c + 1)
  }

  const handleCreateGoal = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setGoalError(null)
    const trimmed = goalTitle.trim()
    if (trimmed.length < 2) {
      setGoalError(pmt.goalsSection.validationTitle)
      return
    }
    if (!goalTargetDate) {
      setGoalError(pmt.goalsSection.validationDate)
      return
    }
    setGoalBusy(true)
    try {
      await createLearningGoal(accessToken, {
        subject_id: goalSubject,
        concept_id: goalConceptId || null,
        title: trimmed,
        target_date: goalTargetDate,
      })
      setGoalTitle('')
      setGoalConceptId('')
      setShowGoalForm(false)
      const refreshed = await fetchMyAcademicMonitor(accessToken)
      setData(refreshed)
    } catch (err) {
      setGoalError(err instanceof ApiError ? err.message : pmt.goalsSection.errorFallback)
    } finally {
      setGoalBusy(false)
    }
  }

  const handleToggleGoal = async (goalId: string, nextCompleted: boolean) => {
    setGoalError(null)
    setGoalBusy(true)
    try {
      await updateLearningGoal(accessToken, goalId, { completed: nextCompleted })
      const refreshed = await fetchMyAcademicMonitor(accessToken)
      setData(refreshed)
    } catch (err) {
      setGoalError(err instanceof ApiError ? err.message : pmt.goalsSection.errorFallback)
    } finally {
      setGoalBusy(false)
    }
  }

  const handleDeleteGoal = async (goalId: string) => {
    setGoalError(null)
    setGoalBusy(true)
    try {
      await deleteLearningGoal(accessToken, goalId)
      const refreshed = await fetchMyAcademicMonitor(accessToken)
      setData(refreshed)
    } catch (err) {
      setGoalError(err instanceof ApiError ? err.message : pmt.goalsSection.errorFallback)
    } finally {
      setGoalBusy(false)
    }
  }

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
            {mt.header.badge}
          </span>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-progress-300 ring-1 ring-white/15">
              <Activity className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {mt.header.title}
            </h2>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            {mt.header.subtitle}
          </p>
        </div>
      </section>

      {/* Honest Live Data Banner */}
      <div
        role="status"
        className="flex items-start gap-2.5 rounded-xl border border-progress-100 bg-progress-50/80 px-4 py-3 text-xs leading-relaxed text-slate-700"
      >
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-progress-700" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-navy-900">
            {pmt.liveBannerTitle}:
          </strong>{' '}
          {pmt.liveBannerMessage}
        </p>
      </div>

      {/* Loading State */}
      {loading && (
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-14 text-center shadow-[var(--shadow-card)]"
        >
          <Loader2 className="h-7 w-7 animate-spin text-royal-600" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-700">{pmt.loadingTitle}</p>
        </div>
      )}

      {/* Error State */}
      {!loading && loadError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center"
        >
          <AlertCircle className="mx-auto h-7 w-7 text-rose-600" aria-hidden="true" />
          <h3 className="mt-3 text-base font-bold text-rose-950">
            {pmt.loadErrorTitle}
          </h3>
          <p className="mt-1 text-xs text-rose-800">{loadError}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{pmt.retryButton}</span>
          </button>
        </div>
      )}

      {/* Loaded Live Content */}
      {!loading && !loadError && data && (
        <>
          {/* Empty Assessment History Notice */}
          {data.overview.total_completed_assessments === 0 && (
            <section className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center shadow-[var(--shadow-card)]">
              <ClipboardCheck
                className="mx-auto h-9 w-9 text-royal-600"
                aria-hidden="true"
              />
              <h3 className="mt-3 text-base font-bold text-navy-900">
                {pmt.emptyHistoryTitle}
              </h3>
              <p className="mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-slate-600">
                {pmt.emptyHistoryMessage}
              </p>
              <Link
                to="/dashboard/assessment"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-royal-700"
              >
                <span>{pmt.startAssessmentCta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </section>
          )}

          {/* Overview KPI Cards */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-slate-500">
                {pmt.overview.completedAssessments}
              </p>
              <p className="mt-2 text-2xl font-bold text-navy-900">
                {data.overview.total_completed_assessments}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-slate-500">
                {pmt.overview.conceptsAssessed}
              </p>
              <p className="mt-2 text-2xl font-bold text-navy-900">
                {data.overview.concepts_assessed}
                <span className="ml-1 text-xs font-medium text-slate-500">
                  {pmt.overview.ofCatalog} {data.overview.total_catalog_concepts}
                </span>
              </p>
              <p className="mt-1 text-[11px] text-progress-700">
                {data.overview.evidence_coverage_percent}% {pmt.overview.coverageLabel}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-slate-500">
                {pmt.overview.needsPractice}
              </p>
              <p className="mt-2 text-2xl font-bold text-amber-700">
                {data.overview.needs_more_practice_count}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-slate-500">
                {pmt.overview.activeGoals}
              </p>
              <p className="mt-2 text-2xl font-bold text-navy-900">
                {data.overview.active_goals_count}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
              <p className="text-xs font-medium text-slate-500">
                {pmt.overview.recordedActivities}
              </p>
              <p className="mt-2 text-2xl font-bold text-navy-900">
                {data.overview.total_recorded_activities}
              </p>
            </div>
          </section>

          {/* Subject-Wise Progress */}
          <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
            <h3 className="text-base font-bold text-navy-900">
              {pmt.subjectsSection.title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {pmt.subjectsSection.subtitle}
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {data.subjects.map((subj) => (
                <article
                  key={subj.subject_id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <h4 className="text-sm font-bold text-navy-900">
                    {subj.title[language]}
                  </h4>
                  <div className="mt-3 space-y-2 text-xs text-slate-600">
                    <div className="flex items-center justify-between">
                      <span>{pmt.subjectsSection.assessmentsLabel}</span>
                      <strong className="text-navy-900">
                        {subj.completed_assessments}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>{pmt.subjectsSection.coverageLabel}</span>
                      <strong className="text-navy-900">
                        {subj.concepts_assessed}/{subj.total_concepts} (
                        {subj.evidence_coverage_percent}%)
                      </strong>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-progress-500 transition-all"
                        style={{
                          width: `${Math.min(100, Math.max(0, subj.evidence_coverage_percent))}%`,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span>{pmt.subjectsSection.accuracyLabel}</span>
                      <strong
                        className={
                          subj.accuracy_percent === null
                            ? 'text-slate-500'
                            : 'text-navy-900'
                        }
                      >
                        {subj.accuracy_percent === null
                          ? pmt.subjectsSection.notAssessedYet
                          : `${subj.accuracy_percent}% (${subj.correct_count}/${subj.total_attempts} ${pmt.subjectsSection.attemptsLabel})`}
                      </strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Trends & Activity Timeline */}
          <div className="grid gap-6 xl:grid-cols-12">
            {/* Assessment Progress Trend */}
            <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] xl:col-span-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-royal-600" aria-hidden="true" />
                <h3 className="text-base font-bold text-navy-900">
                  {pmt.trendsSection.title}
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {pmt.trendsSection.subtitle}
              </p>

              {data.assessment_trends.length === 0 ? (
                <p className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-5 text-center text-xs text-slate-500">
                  {pmt.trendsSection.emptyText}
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {data.assessment_trends.map((pt) => (
                    <div key={pt.session_id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-navy-900">
                          {pt.subject_title[language]}
                        </span>
                        <span className="text-slate-500">
                          {formatDate(pt.submitted_at, language)} ·{' '}
                          <strong className="text-navy-900">
                            {pt.score_percent}%
                          </strong>{' '}
                          ({pt.correct_count}/{pt.total_questions})
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-royal-600 transition-all"
                          style={{
                            width: `${Math.min(100, Math.max(0, pt.score_percent))}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Activity Timeline */}
            <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] xl:col-span-6">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-royal-600" aria-hidden="true" />
                <h3 className="text-base font-bold text-navy-900">
                  {pmt.timelineSection.title}
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {pmt.timelineSection.subtitle}
              </p>

              {data.timeline.length === 0 ? (
                <p className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-5 text-center text-xs text-slate-500">
                  {pmt.timelineSection.emptyText}
                </p>
              ) : (
                <ul className="mt-4 max-h-72 space-y-2.5 overflow-y-auto pr-1">
                  {data.timeline.map((event) => (
                    <li
                      key={event.id}
                      className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-navy-900">
                          {pmt.timelineSection.types[event.activity_type]}
                        </p>
                        <p className="mt-0.5 text-slate-600">
                          {event.subject_title[language]}
                          {event.concept_label
                            ? ` · ${event.concept_label[language]}`
                            : ''}
                          {event.goal_title ? ` · ${event.goal_title}` : ''}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        {event.score_percent !== null && (
                          <span className="inline-block rounded-full bg-royal-50 px-2 py-0.5 text-[10px] font-semibold text-royal-700">
                            {pmt.timelineSection.scoreBadge}: {event.score_percent}%
                          </span>
                        )}
                        <p className="mt-1 text-[10px] text-slate-500">
                          {formatDate(event.occurred_at, language)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {/* Concept Progress (LGF Statuses) */}
          <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-navy-900">
                  {pmt.conceptsSection.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {pmt.conceptsSection.subtitle}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    'all',
                    'needs_more_practice',
                    'developing',
                    'strong_evidence',
                    'not_assessed',
                  ] as const
                ).map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setStatusFilter(filter)}
                    aria-pressed={statusFilter === filter}
                    className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      statusFilter === filter
                        ? 'border-royal-600 bg-royal-600 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {filter === 'all'
                      ? pmt.conceptsSection.filterAll
                      : pmt.conceptsSection.statuses[filter]}
                  </button>
                ))}
              </div>
            </div>

            {filteredConcepts.length === 0 ? (
              <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center text-xs text-slate-500">
                {pmt.conceptsSection.emptyFiltered}
              </p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredConcepts.map((c) => (
                  <article
                    key={c.concept_id}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-navy-900">
                        {c.concept_label[language]}
                      </h4>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[c.status]}`}
                      >
                        {pmt.conceptsSection.statuses[c.status]}
                      </span>
                    </div>
                    {c.status === 'not_assessed' ? (
                      <p className="mt-2 text-[11px] text-slate-500">
                        {pmt.conceptsSection.notAssessedNote}
                      </p>
                    ) : (
                      <p className="mt-2 text-[11px] text-slate-600">
                        {c.total_attempts} {pmt.conceptsSection.attemptsLabel}
                        {c.accuracy_percent !== null
                          ? ` · ${c.accuracy_percent}% ${pmt.conceptsSection.accuracyLabel}`
                          : ''}{' '}
                        · {pmt.conceptsSection.confidences[c.confidence]}{' '}
                        {pmt.conceptsSection.confidenceLabel}
                      </p>
                    )}
                    {c.prerequisite_ids.length > 0 && (
                      <p className="mt-1.5 text-[10px] text-slate-500">
                        {pmt.conceptsSection.prereqsLabel}:{' '}
                        {c.prerequisite_ids.join(', ')}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Learning Recommendations & Persisted Goals */}
          <div className="grid gap-6 xl:grid-cols-12">
            {/* Recommendations */}
            <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] xl:col-span-6">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-royal-600" aria-hidden="true" />
                <h3 className="text-base font-bold text-navy-900">
                  {pmt.recommendationsSection.title}
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {pmt.recommendationsSection.subtitle}
              </p>

              {data.recommendations.length === 0 ? (
                <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center text-xs text-slate-500">
                  {pmt.recommendationsSection.emptyText}
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {data.recommendations.map((rec) => (
                    <li
                      key={rec.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <span className="inline-block rounded-full bg-violet-soft-50 px-2 py-0.5 text-[10px] font-semibold text-violet-soft-800">
                            {pmt.recommendationsSection.reasons[rec.reason_code]}
                          </span>
                          <p className="mt-1.5 font-bold text-navy-900">
                            {rec.concept_label
                              ? rec.concept_label[language]
                              : rec.subject_title[language]}
                          </p>
                          <p className="mt-1 leading-relaxed text-slate-600">
                            {rec.reason}
                          </p>
                        </div>
                        <Link
                          to={rec.action_path}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-royal-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-royal-700"
                        >
                          <span>{pmt.recommendationsSection.openAction}</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Persisted Learning Goals */}
            <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] xl:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-royal-600" aria-hidden="true" />
                  <div>
                    <h3 className="text-base font-bold text-navy-900">
                      {pmt.goalsSection.title}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {pmt.goalsSection.subtitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGoalForm((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-royal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-royal-700"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{pmt.goalsSection.addGoalButton}</span>
                </button>
              </div>

              {goalError && (
                <div
                  role="alert"
                  className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
                >
                  {goalError}
                </div>
              )}

              {showGoalForm && (
                <form
                  onSubmit={(e) => void handleCreateGoal(e)}
                  className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs"
                >
                  <input
                    type="text"
                    value={goalTitle}
                    maxLength={200}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    placeholder={pmt.goalsSection.titlePlaceholder}
                    aria-label={pmt.goalsSection.titlePlaceholder}
                    className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-navy-900 focus:border-royal-600 focus:outline-none"
                  />
                  <div className="grid gap-2 sm:grid-cols-3">
                    <select
                      aria-label={pmt.goalsSection.subjectLabel}
                      value={goalSubject}
                      onChange={(e) => {
                        setGoalSubject(e.target.value as SubjectId)
                        setGoalConceptId('')
                      }}
                      className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-navy-900"
                    >
                      {ASSESSMENT_SUBJECTS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title[language]}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label={pmt.goalsSection.conceptOptionalLabel}
                      value={goalConceptId}
                      onChange={(e) => setGoalConceptId(e.target.value)}
                      className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-navy-900"
                    >
                      <option value="">{pmt.goalsSection.noneOption}</option>
                      {conceptsForGoalSubject.map((q) => (
                        <option key={q.conceptId} value={q.conceptId}>
                          {q.conceptLabel[language]}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      aria-label={pmt.goalsSection.targetDateLabel}
                      value={goalTargetDate}
                      onChange={(e) => setGoalTargetDate(e.target.value)}
                      className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-navy-900"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowGoalForm(false)}
                      className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
                    >
                      {pmt.goalsSection.cancelButton}
                    </button>
                    <button
                      type="submit"
                      disabled={goalBusy}
                      className="cursor-pointer rounded-lg bg-royal-600 px-3 py-1.5 font-semibold text-white hover:bg-royal-700 disabled:opacity-60"
                    >
                      {pmt.goalsSection.saveButton}
                    </button>
                  </div>
                </form>
              )}

              {data.goals.length === 0 ? (
                <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-4 text-center text-xs text-slate-500">
                  {pmt.goalsSection.emptyText}
                </p>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {data.goals.map((goal) => (
                    <li
                      key={goal.id}
                      className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <button
                          type="button"
                          disabled={goalBusy}
                          aria-label={
                            goal.completed
                              ? pmt.goalsSection.markActiveLabel
                              : pmt.goalsSection.markCompleteLabel
                          }
                          onClick={() =>
                            void handleToggleGoal(goal.id, !goal.completed)
                          }
                          className={`mt-0.5 cursor-pointer rounded-full ${
                            goal.completed
                              ? 'text-emerald-600'
                              : 'text-slate-400 hover:text-royal-600'
                          }`}
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <div className="min-w-0">
                          <p
                            className={`font-semibold ${
                              goal.completed
                                ? 'text-slate-500 line-through'
                                : 'text-navy-900'
                            }`}
                          >
                            {goal.title}
                          </p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500">
                            <span>{goal.subject_title[language]}</span>
                            <Calendar className="h-3 w-3" aria-hidden="true" />
                            <span>
                              {pmt.goalsSection.dueLabel}:{' '}
                              {formatDate(goal.target_date, language)}
                            </span>
                            {goal.completed && (
                              <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
                                {pmt.goalsSection.completedBadge}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={goalBusy}
                        aria-label={pmt.goalsSection.deleteLabel}
                        onClick={() => void handleDeleteGoal(goal.id)}
                        className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  )
}

export function AcademicMonitorPage() {
  const { session, isAuthenticated } = useAuth()
  const accessToken = isAuthenticated ? (session?.access_token ?? null) : null
  if (!accessToken) {
    return <DemoAcademicMonitorView />
  }
  return <LiveAcademicMonitorView accessToken={accessToken} />
}

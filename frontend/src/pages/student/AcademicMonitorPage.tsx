import { Activity, Info, ShieldCheck, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AcademicOverviewCards } from '../../components/academic-monitor/AcademicOverviewCards'
import { AttentionIndicators } from '../../components/academic-monitor/AttentionIndicators'
import { LearningActivityTimeline } from '../../components/academic-monitor/LearningActivityTimeline'
import { LearningConsistencyPanel } from '../../components/academic-monitor/LearningConsistencyPanel'
import { LearningGoalsManager } from '../../components/academic-monitor/LearningGoalsManager'
import { PersonalisedRecommendations } from '../../components/academic-monitor/PersonalisedRecommendations'
import { SubjectProgressMonitor } from '../../components/academic-monitor/SubjectProgressMonitor'
import { WeeklyLearningSummary } from '../../components/academic-monitor/WeeklyLearningSummary'
import { useLanguage } from '../../hooks/useLanguage'
import { ACADEMIC_MONITOR_TRANSLATIONS } from '../../i18n/academicMonitorTranslations'
import {
  buildAcademicMonitorSnapshot,
  loadLearningGoals,
  saveLearningGoals,
} from '../../services/academicMonitorService'
import { loadSessionAssessmentEvidence } from '../../services/lgfService'
import type { LearningGoal } from '../../types/academicMonitor'
import type { LgfDataSource } from '../../types/lgf'

export function AcademicMonitorPage() {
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
    const next = exists
      ? goals.map((g) => (g.id === goal.id ? goal : g))
      : [goal, ...goals]
    updateGoals(next)
  }

  const handleToggleComplete = (goalId: string) => {
    const next = goals.map((g) =>
      g.id === goalId
        ? {
            ...g,
            completed: !g.completed,
            completedAt: !g.completed ? new Date().toISOString() : undefined,
          }
        : g,
    )
    updateGoals(next)
  }

  const handleDeleteGoal = (goalId: string) => {
    updateGoals(goals.filter((g) => g.id !== goalId))
  }

  return (
    <div className="space-y-6">
      {/* Deep Navy Header Banner */}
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
            <Sparkles
              className="h-3.5 w-3.5 text-violet-soft-400"
              aria-hidden="true"
            />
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

        {/* Explicit Evidence Source Switcher */}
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
              className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300 ${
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
              className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300 ${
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

      {/* Privacy & Data Source Notices */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="flex items-start gap-2.5 rounded-xl border border-progress-100 bg-progress-50/75 px-4 py-3 text-xs leading-relaxed text-slate-700">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-progress-700"
            aria-hidden="true"
          />
          <p>
            <strong className="font-semibold text-navy-900">
              {mt.header.privacyTitle}:
            </strong>{' '}
            {mt.header.privacyMessage}
          </p>
        </div>

        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-relaxed text-slate-700 ${
            snapshot.isSampleData
              ? 'border-violet-soft-100 bg-violet-soft-50/80'
              : 'border-slate-200 bg-white'
          }`}
        >
          <Info
            className={`mt-0.5 h-4 w-4 shrink-0 ${
              snapshot.isSampleData
                ? 'text-violet-soft-600'
                : 'text-royal-600'
            }`}
            aria-hidden="true"
          />
          <p>
            {snapshot.isSampleData
              ? mt.header.sampleNotice
              : sessionRecords.length === 0
                ? mt.header.emptySessionNotice
                : mt.header.sessionNotice}
          </p>
        </div>
      </div>

      {/* A. Academic Overview */}
      <AcademicOverviewCards overview={snapshot.overview} />

      {/* C. Subject Progress Monitor */}
      <SubjectProgressMonitor subjects={snapshot.subjects} />

      {/* B & D. Activity Timeline + Learning Consistency */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <LearningActivityTimeline activities={snapshot.timeline} />
        </div>
        <div className="xl:col-span-5">
          <LearningConsistencyPanel weeklySummary={snapshot.weeklySummary} />
        </div>
      </div>

      {/* E. Early Attention Indicators */}
      <AttentionIndicators indicators={snapshot.attentionIndicators} />

      {/* Recommendations + Weekly Summary */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <PersonalisedRecommendations
            recommendations={snapshot.recommendations}
          />
        </div>
        <div className="xl:col-span-5">
          <WeeklyLearningSummary
            summary={snapshot.weeklySummary}
            recommendations={snapshot.recommendations}
          />
        </div>
      </div>

      {/* Student Learning Goals CRUD */}
      <LearningGoalsManager
        goals={goals}
        onSaveGoal={handleSaveGoal}
        onToggleComplete={handleToggleComplete}
        onDeleteGoal={handleDeleteGoal}
      />
    </div>
  )
}

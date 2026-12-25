import {
  CheckCircle2,
  ChevronDown,
  Info,
  Pencil,
  Plus,
  RotateCcw,
  Target,
  Trash2,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import {
  ASSESSMENT_QUESTIONS,
  ASSESSMENT_SUBJECTS,
} from '../../data/assessmentQuestionBank'
import { useLanguage } from '../../hooks/useLanguage'
import { ACADEMIC_MONITOR_TRANSLATIONS } from '../../i18n/academicMonitorTranslations'
import { createGoalId } from '../../services/academicMonitorService'
import { getConceptLabelById } from '../../services/lgfService'
import type { SubjectId } from '../../types/assessment'
import type { LearningGoal } from '../../types/academicMonitor'
import { PrimaryButton } from '../ui/PrimaryButton'

interface LearningGoalsManagerProps {
  goals: LearningGoal[]
  onSaveGoal: (goal: LearningGoal) => void
  onToggleComplete: (goalId: string) => void
  onDeleteGoal: (goalId: string) => void
}

function getDefaultTargetDate(): string {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  return d.toISOString().slice(0, 10)
}

export function LearningGoalsManager({
  goals,
  onSaveGoal,
  onToggleComplete,
  onDeleteGoal,
}: LearningGoalsManagerProps) {
  const { language } = useLanguage()
  const mt = ACADEMIC_MONITOR_TRANSLATIONS[language]

  const [tab, setTab] = useState<'active' | 'completed'>('active')
  const [formOpen, setFormOpen] = useState(false)
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [subjectId, setSubjectId] = useState<SubjectId>('statistics')
  const [conceptId, setConceptId] = useState('')
  const [targetDate, setTargetDate] = useState(getDefaultTargetDate)
  const [error, setError] = useState<string | null>(null)

  const subjectLookup = new Map(
    ASSESSMENT_SUBJECTS.map((s) => [s.id, s.title]),
  )
  const availableConcepts = ASSESSMENT_QUESTIONS.filter(
    (q) => q.subjectId === subjectId,
  )

  const activeGoals = goals.filter((g) => !g.completed)
  const completedGoals = goals.filter((g) => g.completed)
  const visibleGoals = tab === 'active' ? activeGoals : completedGoals

  const resetForm = () => {
    setFormOpen(false)
    setEditingGoalId(null)
    setTitle('')
    setSubjectId('statistics')
    setConceptId('')
    setTargetDate(getDefaultTargetDate())
    setError(null)
  }

  const handleStartEdit = (goal: LearningGoal) => {
    setEditingGoalId(goal.id)
    setTitle(goal.title)
    setSubjectId(goal.subjectId)
    setConceptId(goal.conceptId ?? '')
    setTargetDate(goal.targetDate)
    setError(null)
    setFormOpen(true)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim() || !targetDate) {
      setError(mt.goals.validationRequired)
      return
    }

    const existing = editingGoalId
      ? goals.find((g) => g.id === editingGoalId)
      : undefined

    onSaveGoal({
      id: existing?.id ?? createGoalId(),
      title: title.trim(),
      subjectId,
      conceptId: conceptId || undefined,
      targetDate,
      completed: existing?.completed ?? false,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      completedAt: existing?.completedAt,
      source: 'local_goal',
    })
    resetForm()
  }

  return (
    <section
      aria-labelledby="monitor-goals-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-progress-300">
            <Target className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="monitor-goals-heading"
                className="text-lg font-bold tracking-tight text-navy-900"
              >
                {mt.goals.title}
              </h2>
              <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                {mt.goals.localBadge}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-slate-600">{mt.goals.subtitle}</p>
          </div>
        </div>

        {!formOpen && (
          <PrimaryButton
            type="button"
            fullWidth={false}
            onClick={() => {
              resetForm()
              setFormOpen(true)
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{mt.goals.addButton}</span>
          </PrimaryButton>
        )}
      </div>

      <p className="mt-3 flex items-start gap-1.5 text-[11px] text-slate-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{mt.goals.localStorageNotice}</span>
      </p>

      {/* Add / Edit Goal Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1 sm:col-span-2">
              <label
                htmlFor="goal-title-input"
                className="block text-xs font-semibold text-slate-800"
              >
                {mt.goals.titleLabel}
              </label>
              <input
                id="goal-title-input"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (error) setError(null)
                }}
                placeholder={mt.goals.titlePlaceholder}
                className="h-10 w-full rounded-lg border border-slate-400/80 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="goal-subject-select"
                className="block text-xs font-semibold text-slate-800"
              >
                {mt.goals.subjectLabel}
              </label>
              <div className="relative">
                <select
                  id="goal-subject-select"
                  value={subjectId}
                  onChange={(e) => {
                    setSubjectId(e.target.value as SubjectId)
                    setConceptId('')
                  }}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-3 pr-8 text-sm text-slate-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                >
                  {ASSESSMENT_SUBJECTS.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.title[language]}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-slate-500"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="goal-concept-select"
                className="block text-xs font-semibold text-slate-800"
              >
                {mt.goals.conceptLabel}{' '}
                <span className="font-normal text-slate-500">
                  ({mt.goals.conceptOptional})
                </span>
              </label>
              <div className="relative">
                <select
                  id="goal-concept-select"
                  value={conceptId}
                  onChange={(e) => setConceptId(e.target.value)}
                  className="h-10 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-3 pr-8 text-sm text-slate-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                >
                  <option value="">—</option>
                  {availableConcepts.map((q) => (
                    <option key={q.conceptId} value={q.conceptId}>
                      {q.conceptLabel[language]}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-slate-500"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="goal-date-input"
                className="block text-xs font-semibold text-slate-800"
              >
                {mt.goals.targetDateLabel}
              </label>
              <input
                id="goal-date-input"
                type="date"
                value={targetDate}
                onChange={(e) => {
                  setTargetDate(e.target.value)
                  if (error) setError(null)
                }}
                className="h-10 w-full rounded-lg border border-slate-400/80 bg-white px-3 text-sm text-slate-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              {mt.goals.cancelButton}
            </button>
            <PrimaryButton type="submit" fullWidth={false}>
              {mt.goals.saveButton}
            </PrimaryButton>
          </div>
        </form>
      )}

      {/* Active / Completed Tabs */}
      <div
        className="mt-5 inline-flex gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1"
        role="group"
      >
        <button
          type="button"
          onClick={() => setTab('active')}
          aria-pressed={tab === 'active'}
          className={`cursor-pointer rounded-md px-3 py-1.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
            tab === 'active'
              ? 'bg-white font-semibold text-navy-900 shadow-xs'
              : 'font-medium text-slate-600 hover:text-navy-900'
          }`}
        >
          {mt.goals.activeTab} ({activeGoals.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('completed')}
          aria-pressed={tab === 'completed'}
          className={`cursor-pointer rounded-md px-3 py-1.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
            tab === 'completed'
              ? 'bg-white font-semibold text-navy-900 shadow-xs'
              : 'font-medium text-slate-600 hover:text-navy-900'
          }`}
        >
          {mt.goals.completedTab} ({completedGoals.length})
        </button>
      </div>

      {visibleGoals.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-xs text-slate-600">
          {tab === 'active' ? mt.goals.emptyActive : mt.goals.emptyCompleted}
        </p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {visibleGoals.map((goal) => (
            <li
              key={goal.id}
              className="flex flex-col gap-3 rounded-lg border border-slate-200/90 bg-slate-50/60 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p
                  className={`text-sm font-semibold ${
                    goal.completed
                      ? 'text-slate-500 line-through'
                      : 'text-navy-900'
                  }`}
                >
                  {goal.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {subjectLookup.get(goal.subjectId)?.[language]}
                  {goal.conceptId
                    ? ` · ${getConceptLabelById(goal.conceptId)[language]}`
                    : ''}
                  {' · '}
                  <span className="text-slate-500">
                    {mt.goals.duePrefix}{' '}
                    {new Intl.DateTimeFormat(language, {
                      dateStyle: 'medium',
                    }).format(new Date(`${goal.targetDate}T00:00:00`))}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleComplete(goal.id)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                    goal.completed
                      ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                      : 'border-progress-200 bg-progress-50 text-progress-700 hover:bg-progress-100'
                  }`}
                >
                  {goal.completed ? (
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {goal.completed ? mt.goals.reopen : mt.goals.markComplete}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStartEdit(goal)}
                  aria-label={`${mt.goals.edit}: ${goal.title}`}
                  className="inline-flex cursor-pointer items-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteGoal(goal.id)}
                  aria-label={`${mt.goals.delete}: ${goal.title}`}
                  className="inline-flex cursor-pointer items-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

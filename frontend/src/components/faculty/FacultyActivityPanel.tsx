import {
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Info,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ASSESSMENT_SUBJECTS } from '../../data/assessmentQuestionBank'
import { useLanguage } from '../../hooks/useLanguage'
import { FACULTY_TRANSLATIONS } from '../../i18n/facultyTranslations'
import { createFacultyNoteId } from '../../services/facultyService'
import type { SubjectId } from '../../types/assessment'
import type {
  FacultyInterventionNote,
  FacultyNoteActionType,
} from '../../types/faculty'
import { PrimaryButton } from '../ui/PrimaryButton'

interface FacultyActivityPanelProps {
  classId: string
  notes: FacultyInterventionNote[]
  onAddNote: (note: FacultyInterventionNote) => void
  onToggleComplete: (noteId: string) => void
  onDeleteNote: (noteId: string) => void
}

const ACTION_TYPES: FacultyNoteActionType[] = [
  'review_concept',
  'recommend_practice',
  'plan_revision',
  'intervention_completed',
]

export function FacultyActivityPanel({
  classId,
  notes,
  onAddNote,
  onToggleComplete,
  onDeleteNote,
}: FacultyActivityPanelProps) {
  const { language } = useLanguage()
  const ft = FACULTY_TRANSLATIONS[language]

  const [actionType, setActionType] =
    useState<FacultyNoteActionType>('review_concept')
  const [subjectId, setSubjectId] = useState<SubjectId>('statistics')
  const [noteText, setNoteText] = useState('')
  const [error, setError] = useState<string | null>(null)

  const subjectLookup = new Map(
    ASSESSMENT_SUBJECTS.map((s) => [s.id, s.title]),
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!noteText.trim()) {
      setError(ft.activity.validationError)
      return
    }
    setError(null)
    onAddNote({
      id: createFacultyNoteId(),
      classId,
      subjectId,
      actionType,
      note: noteText.trim(),
      completed: actionType === 'intervention_completed',
      createdAt: new Date().toISOString(),
      source: 'local_faculty_demo',
    })
    setNoteText('')
  }

  return (
    <section
      aria-labelledby="faculty-activity-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-progress-300">
            <ClipboardList className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="faculty-activity-heading"
              className="text-lg font-bold tracking-tight text-navy-900"
            >
              {ft.activity.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {ft.activity.subtitle}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          {ft.activity.localOnlyBadge}
        </span>
      </div>

      <p className="mt-3 flex items-start gap-1.5 text-[11px] text-slate-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{ft.activity.localOnlyNotice}</span>
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label
              htmlFor="faculty-action-select"
              className="block text-xs font-semibold text-slate-800"
            >
              {ft.activity.actionLabel}
            </label>
            <div className="relative">
              <select
                id="faculty-action-select"
                value={actionType}
                onChange={(e) =>
                  setActionType(e.target.value as FacultyNoteActionType)
                }
                className="h-10 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-3 pr-8 text-sm text-slate-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
              >
                {ACTION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {ft.activity.actions[type]}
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
              htmlFor="faculty-note-subject"
              className="block text-xs font-semibold text-slate-800"
            >
              {ft.activity.subjectLabel}
            </label>
            <div className="relative">
              <select
                id="faculty-note-subject"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value as SubjectId)}
                className="h-10 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-3 pr-8 text-sm text-slate-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
              >
                {ASSESSMENT_SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title[language]}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-slate-500"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="faculty-note-input"
            className="block text-xs font-semibold text-slate-800"
          >
            {ft.activity.noteLabel}
          </label>
          <textarea
            id="faculty-note-input"
            rows={2}
            value={noteText}
            onChange={(e) => {
              setNoteText(e.target.value)
              if (error) setError(null)
            }}
            placeholder={ft.activity.notePlaceholder}
            className="w-full resize-none rounded-lg border border-slate-400/80 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
          />
          {error && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end">
          <PrimaryButton type="submit" fullWidth={false}>
            {ft.activity.saveButton}
          </PrimaryButton>
        </div>
      </form>

      {notes.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-xs text-slate-600">
          {ft.activity.emptyNotes}
        </p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {notes.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 rounded-lg border border-slate-200/90 bg-slate-50/60 p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold">
                  <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-navy-900">
                    {ft.activity.actions[item.actionType]}
                  </span>
                  <span className="text-slate-500">
                    {subjectLookup.get(item.subjectId)?.[language]}
                  </span>
                </div>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    item.completed
                      ? 'text-slate-500 line-through'
                      : 'text-slate-800'
                  }`}
                >
                  {item.note}
                </p>
              </div>

              <div className="flex items-center gap-1.5 sm:shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleComplete(item.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-navy-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
                >
                  {item.completed ? (
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-3 w-3 text-progress-700" aria-hidden="true" />
                  )}
                  <span>
                    {item.completed ? ft.activity.reopen : ft.activity.markDone}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteNote(item.id)}
                  aria-label={ft.activity.deleteNote}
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

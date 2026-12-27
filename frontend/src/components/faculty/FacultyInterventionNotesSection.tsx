import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { FACULTY_PHASE25_TRANSLATIONS } from '../../i18n/persistentFacultyPhase25Translations'
import {
  ApiError,
  createFacultyInterventionNote,
  fetchFacultyInterventionNotes,
  updateFacultyInterventionNote,
} from '../../services/apiClient'
import type {
  ApiFacultyActionType,
  ApiFacultyClassSummary,
  ApiFacultyInterventionNote,
  ApiFacultyStudentSummary,
  ApiFacultySubjectSummary,
} from '../../types/facultyApi'

const ACTION_TYPES: ApiFacultyActionType[] = [
  'review_concept',
  'recommend_practice',
  'plan_revision',
  'intervention_completed',
]

interface FacultyInterventionNotesSectionProps {
  accessToken: string
  classes: ApiFacultyClassSummary[]
  selectedClassId: string
  subjects: ApiFacultySubjectSummary[]
  students: ApiFacultyStudentSummary[]
}

function formatDate(iso: string, lang: 'en' | 'ta' | 'hi'): string {
  const locale = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d)
}

export function FacultyInterventionNotesSection({
  accessToken,
  classes,
  selectedClassId,
  subjects,
  students,
}: FacultyInterventionNotesSectionProps) {
  const { language } = useLanguage()
  const t = FACULTY_PHASE25_TRANSLATIONS[language].notes

  const [notes, setNotes] = useState<ApiFacultyInterventionNote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  const subjectOptions = (() => {
    const map = new Map<string, { id: string; title: ApiFacultySubjectSummary['title'] }>()
    for (const s of subjects) {
      map.set(s.subject_id, { id: s.subject_id, title: s.title })
    }
    for (const c of classes) {
      if (c.subject_id && c.subject_title && !map.has(c.subject_id)) {
        map.set(c.subject_id, { id: c.subject_id, title: c.subject_title })
      }
    }
    return Array.from(map.values())
  })()

  // Add note form
  const [targetClassId, setTargetClassId] = useState(selectedClassId || classes[0]?.id || '')
  const [subjectId, setSubjectId] = useState(subjectOptions[0]?.id || '')
  const [studentId, setStudentId] = useState('')
  const [actionType, setActionType] = useState<ApiFacultyActionType>('review_concept')
  const [noteText, setNoteText] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Inline edit
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const [editAction, setEditAction] = useState<ApiFacultyActionType>('review_concept')

  // Derived fallbacks avoid synchronous setState inside useEffect when props change.
  const effectiveTargetClassId =
    classes.some((c) => c.id === targetClassId)
      ? targetClassId
      : selectedClassId || classes[0]?.id || ''
  const effectiveSubjectId =
    subjectOptions.some((s) => s.id === subjectId)
      ? subjectId
      : subjectOptions[0]?.id || ''

  useEffect(() => {
    const controller = new AbortController()
    void fetchFacultyInterventionNotes(
      accessToken,
      { classId: selectedClassId || null },
      controller.signal,
    )
      .then((res) => {
        if (controller.signal.aborted) return
        setNotes(res)
        setError(null)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(err instanceof ApiError ? err.message : t.error)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [accessToken, selectedClassId, reloadCount, t.error])

  const handleRetry = () => {
    setLoading(true)
    setError(null)
    setReloadCount((c) => c + 1)
  }

  const handleCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormError(null)
    if (!effectiveTargetClassId) {
      setFormError(t.validationClass)
      return
    }
    if (noteText.trim().length < 2) {
      setFormError(t.validationNote)
      return
    }
    setSaving(true)
    try {
      const created = await createFacultyInterventionNote(accessToken, {
        class_id: effectiveTargetClassId,
        subject_id: effectiveSubjectId || 'statistics',
        student_id: studentId || null,
        action_type: actionType,
        note: noteText.trim(),
      })
      setNotes((prev) => [created, ...prev])
      setNoteText('')
      setStudentId('')
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : t.error)
    } finally {
      setSaving(false)
    }
  }

  const handleToggleCompleted = async (note: ApiFacultyInterventionNote) => {
    setFormError(null)
    try {
      const updated = await updateFacultyInterventionNote(accessToken, note.id, {
        completed: !note.completed,
      })
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)))
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : t.error)
    }
  }

  const handleSaveEdit = async (noteId: string) => {
    if (editText.trim().length < 2) {
      setFormError(t.validationNote)
      return
    }
    setFormError(null)
    try {
      const updated = await updateFacultyInterventionNote(accessToken, noteId, {
        note: editText.trim(),
        action_type: editAction,
      })
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)))
      setEditingId(null)
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : t.error)
    }
  }

  return (
    <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-royal-600" aria-hidden="true" />
          <h3 className="text-base font-bold text-navy-900">{t.title}</h3>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-violet-soft-100 bg-violet-soft-50 px-2.5 py-0.5 text-[10px] font-semibold text-violet-soft-800">
          <Lock className="h-3 w-3" aria-hidden="true" />
          {t.privateBadge}
        </span>
      </div>
      <p className="mt-0.5 text-xs text-slate-500">{t.subtitle}</p>

      {formError && (
        <div role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900">
          {formError}
        </div>
      )}

      {classes.length > 0 && (
        <form
          onSubmit={(e) => void handleCreate(e)}
          className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs"
        >
          <p className="font-semibold text-navy-900">{t.addTitle}</p>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <select
              aria-label={t.classLabel}
              value={effectiveTargetClassId}
              onChange={(e) => setTargetClassId(e.target.value)}
              className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-navy-900"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.name[language]}
                </option>
              ))}
            </select>
            <select
              aria-label={t.subjectLabel}
              value={effectiveSubjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-navy-900"
            >
              {subjectOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title[language]}
                </option>
              ))}
            </select>
            <select
              aria-label={t.studentOptionalLabel}
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-navy-900"
            >
              <option value="">{t.wholeClassOption}</option>
              {students.map((stu) => (
                <option key={stu.student_id} value={stu.student_id}>
                  {stu.full_name}
                </option>
              ))}
            </select>
            <select
              aria-label={t.actionTypeLabel}
              value={actionType}
              onChange={(e) => setActionType(e.target.value as ApiFacultyActionType)}
              className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-navy-900"
            >
              {ACTION_TYPES.map((act) => (
                <option key={act} value={act}>
                  {t.actions[act]}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            value={noteText}
            maxLength={2000}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder={t.notePlaceholder}
            aria-label={t.notePlaceholder}
            className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-navy-900 focus:border-royal-600 focus:outline-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700 disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{saving ? t.savingButton : t.saveButton}</span>
            </button>
          </div>
        </form>
      )}

      {loading && (
        <div className="flex items-center justify-center py-8 text-xs text-slate-600">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-royal-600" aria-hidden="true" />
          <span>{t.loading}</span>
        </div>
      )}

      {!loading && error && (
        <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-center text-xs">
          <AlertCircle className="mx-auto h-5 w-5 text-rose-600" aria-hidden="true" />
          <p className="mt-1 font-medium text-rose-900">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-royal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-royal-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.retry}</span>
          </button>
        </div>
      )}

      {!loading && !error && (
        notes.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-5 text-center text-xs text-slate-500">
            {t.emptyText}
          </p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {notes.map((n) => {
              const isEditing = editingId === n.id
              return (
                <li
                  key={n.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-royal-50 px-2 py-0.5 text-[10px] font-semibold text-royal-800">
                        {t.actions[n.action_type]}
                      </span>
                      <span className="font-semibold text-navy-900">
                        {n.class_code} · {n.subject_title[language]}
                        {n.student_name ? ` · ${n.student_name}` : ''}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          n.completed
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {n.completed ? t.completedBadge : t.pendingBadge}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500">
                      {formatDate(n.created_at, language)}
                    </span>
                  </div>

                  {isEditing ? (
                    <div className="mt-2.5 space-y-2">
                      <select
                        value={editAction}
                        onChange={(e) => setEditAction(e.target.value as ApiFacultyActionType)}
                        className="h-8 rounded-lg border border-slate-300 bg-white px-2 text-xs text-navy-900"
                      >
                        {ACTION_TYPES.map((act) => (
                          <option key={act} value={act}>
                            {t.actions[act]}
                          </option>
                        ))}
                      </select>
                      <textarea
                        rows={2}
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs text-navy-900"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700"
                        >
                          {t.cancelButton}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleSaveEdit(n.id)}
                          className="cursor-pointer rounded-lg bg-royal-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          {t.updateButton}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
                      <p className="max-w-3xl whitespace-pre-wrap leading-relaxed text-slate-700">
                        {n.note}
                      </p>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(n.id)
                            setEditText(n.note)
                            setEditAction(n.action_type)
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          <span>{t.editButton}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleCompleted(n)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                            n.completed
                              ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>{n.completed ? t.markPending : t.markComplete}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )
      )}
    </section>
  )
}

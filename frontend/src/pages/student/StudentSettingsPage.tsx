import {
  AlertCircle,
  CheckCircle2,
  Globe,
  KeyRound,
  Loader2,
  LogOut,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UpcomingSectionPanel } from '../../components/dashboard/UpcomingSectionPanel'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import { LANGUAGE_OPTIONS } from '../../i18n/authTranslations'
import { SETTINGS_TRANSLATIONS } from '../../i18n/settingsTranslations'
import {
  ApiError,
  fetchMyStudentProfile,
  updateMyStudentProfile,
} from '../../services/apiClient'
import type { LanguageCode } from '../../types/auth'
import type {
  AcademicYearKey,
  AccessibilityPreferences,
  ExplanationStyle,
  LearningPace,
  PersistedStudentProfileResponse,
  StudentProfileUpdatePayload,
} from '../../types/profile'

const ACADEMIC_YEARS: AcademicYearKey[] = [
  'year_1',
  'year_2',
  'year_3',
  'year_4',
  'postgraduate',
]
const EXPLANATION_STYLES: ExplanationStyle[] = [
  'simple',
  'detailed',
  'example_based',
]
const LEARNING_PACES: LearningPace[] = ['gradual', 'moderate', 'fast']
const ACCESSIBILITY_KEYS: Array<keyof AccessibilityPreferences> = [
  'highContrast',
  'largerText',
  'reducedMotion',
  'screenReaderHints',
]

interface SettingsFormState {
  fullName: string
  institution: string
  preferredLanguage: LanguageCode
  academicYear: AcademicYearKey | ''
  degree: string
  department: string
  semester: string
  explanationStyle: ExplanationStyle
  learningPace: LearningPace
  accessibility: AccessibilityPreferences
}

function toFormState(data: PersistedStudentProfileResponse): SettingsFormState {
  const acc = data.accessibility_preferences ?? {}
  return {
    fullName: data.full_name,
    institution: data.institution ?? '',
    preferredLanguage: data.preferred_language,
    academicYear: data.academic_year ?? '',
    degree: data.degree ?? '',
    department: data.department ?? '',
    semester: data.semester ?? '',
    explanationStyle: data.explanation_style,
    learningPace: data.learning_pace,
    accessibility: {
      highContrast: Boolean(acc.highContrast),
      largerText: Boolean(acc.largerText),
      reducedMotion: Boolean(acc.reducedMotion),
      screenReaderHints: Boolean(acc.screenReaderHints),
    },
  }
}

export function StudentSettingsPage() {
  const { language, setLanguage } = useLanguage()
  const { session, isAuthenticated, refreshUser, logout } = useAuth()
  const navigate = useNavigate()
  const st = SETTINGS_TRANSLATIONS[language]

  const accessToken = isAuthenticated ? (session?.access_token ?? null) : null

  const [savedProfile, setSavedProfile] =
    useState<PersistedStudentProfileResponse | null>(null)
  const [form, setForm] = useState<SettingsFormState | null>(null)
  const [loading, setLoading] = useState(Boolean(accessToken))
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  const [saving, setSaving] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string
    semester?: string
  }>({})

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    void fetchMyStudentProfile(accessToken, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return
        setSavedProfile(res)
        setForm(toFormState(res))
        setLoadError(null)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setSavedProfile(null)
        setForm(null)
        setLoadError(err instanceof ApiError ? err.message : st.loadErrorMessage)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [accessToken, reloadCount, st.loadErrorMessage])

  const handleRetryLoad = () => {
    setLoading(true)
    setLoadError(null)
    setReloadCount((c) => c + 1)
  }

  const handleDiscardChanges = () => {
    if (!savedProfile) return
    setForm(toFormState(savedProfile))
    setFieldErrors({})
    setSaveError(null)
    setSaveSuccess(false)
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!accessToken || !form || saving) return

    setSaveSuccess(false)
    setSaveError(null)

    const nextErrors: { fullName?: string; semester?: string } = {}
    if (!form.fullName.trim()) {
      nextErrors.fullName = st.actions.validationFullName
    }
    const semRaw = form.semester.trim()
    if (semRaw) {
      const semNum = Number(semRaw)
      if (!Number.isInteger(semNum) || semNum < 1 || semNum > 8) {
        nextErrors.semester = st.actions.validationSemester
      }
    }
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      return
    }
    setFieldErrors({})

    const payload: StudentProfileUpdatePayload = {
      full_name: form.fullName.trim(),
      institution: form.institution.trim() || null,
      preferred_language: form.preferredLanguage,
      academic_year: form.academicYear || null,
      degree: form.degree.trim() || null,
      department: form.department.trim() || null,
      semester: semRaw || null,
      explanation_style: form.explanationStyle,
      learning_pace: form.learningPace,
      accessibility_preferences: form.accessibility,
    }

    setSaving(true)
    try {
      const updated = await updateMyStudentProfile(accessToken, payload)
      setSavedProfile(updated)
      setForm(toFormState(updated))
      setLanguage(updated.preferred_language)
      setSaveSuccess(true)
      void refreshUser()
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : st.actions.saveErrorMessage)
    } finally {
      setSaving(false)
    }
  }

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } finally {
      setSigningOut(false)
    }
  }

  // Preserve honest preview screen for unauthenticated visitors.
  if (!accessToken) {
    return <UpcomingSectionPanel section="settings" />
  }

  return (
    <div className="space-y-6">
      {/* Deep Navy Hero Banner */}
      <section className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-7">
        <div
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-violet-soft-600/24 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-progress-300 ring-1 ring-inset ring-white/15">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {st.hero.badge}
          </span>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-progress-300 ring-1 ring-white/15">
              <Settings className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {st.hero.title}
            </h2>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            {st.hero.subtitle}
          </p>
        </div>
      </section>

      {/* Loading */}
      {loading && (
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-14 text-center shadow-[var(--shadow-card)]"
        >
          <Loader2
            className="h-7 w-7 animate-spin text-royal-600"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-slate-700">{st.loadingTitle}</p>
        </div>
      )}

      {/* Load Error */}
      {!loading && (loadError || !savedProfile || !form) && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center"
        >
          <AlertCircle
            className="mx-auto h-7 w-7 text-rose-600"
            aria-hidden="true"
          />
          <h3 className="mt-3 text-base font-bold text-rose-950">
            {st.loadErrorTitle}
          </h3>
          <p className="mx-auto mt-1 max-w-lg text-xs text-rose-800">
            {loadError || st.loadErrorMessage}
          </p>
          <button
            type="button"
            onClick={handleRetryLoad}
            className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{st.retryButton}</span>
          </button>
        </div>
      )}

      {/* Live Settings Content */}
      {!loading && !loadError && savedProfile && form && (
        <>
          {/* Read-only Account Information */}
          <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-royal-600" aria-hidden="true" />
              <h3 className="text-base font-bold text-navy-900">
                {st.account.title}
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              {st.account.subtitle}
            </p>

            <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-[11px] font-medium text-slate-500">
                  {st.account.emailLabel}
                </dt>
                <dd className="mt-1 truncate text-xs font-semibold text-navy-900">
                  {savedProfile.email}
                </dd>
                <p className="mt-1 text-[10px] text-slate-500">
                  {st.account.emailReadOnlyHint}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-[11px] font-medium text-slate-500">
                  {st.account.roleLabel}
                </dt>
                <dd className="mt-1 inline-flex items-center gap-1 rounded-full border border-royal-100 bg-royal-50 px-2.5 py-0.5 text-xs font-semibold text-royal-700">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  {st.account.roleStudent}
                </dd>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-[11px] font-medium text-slate-500">
                  {st.account.statusLabel}
                </dt>
                <dd className="mt-1 inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {st.account.statusActive}
                </dd>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-[11px] font-medium text-slate-500">
                  {st.account.completionLabel}
                </dt>
                <dd className="mt-1 text-lg font-bold text-navy-900">
                  {savedProfile.completion.completion_percent}%
                </dd>
              </div>
            </dl>
          </section>

          {/* Editable Language + Academic Profile Form */}
          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
            {/* Save Feedback */}
            {saveSuccess && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
              >
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <span>{st.actions.savedMessage}</span>
              </div>
            )}
            {saveError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900"
              >
                <AlertCircle
                  className="h-4 w-4 shrink-0 text-rose-600"
                  aria-hidden="true"
                />
                <span>{saveError}</span>
              </div>
            )}

            {/* Preferred Learning Language */}
            <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-royal-600" aria-hidden="true" />
                <h3 className="text-base font-bold text-navy-900">
                  {st.languageSection.title}
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {st.languageSection.subtitle}
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                {LANGUAGE_OPTIONS.map((opt) => {
                  const active = form.preferredLanguage === opt.code
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setForm((prev) =>
                          prev ? { ...prev, preferredLanguage: opt.code } : prev,
                        )
                        setSaveSuccess(false)
                      }}
                      className={`cursor-pointer rounded-lg border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                        active
                          ? 'border-royal-600 bg-royal-600 text-white'
                          : 'border-slate-300 bg-white text-navy-900 hover:bg-slate-50'
                      }`}
                    >
                      {opt.nativeLabel} ({opt.englishName})
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Academic Profile & Learning Preferences */}
            <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
              <h3 className="text-base font-bold text-navy-900">
                {st.academicSection.title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {st.academicSection.subtitle}
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label
                    htmlFor="settings-full-name"
                    className="block text-xs font-semibold text-navy-900"
                  >
                    {st.academicSection.fullNameLabel}
                  </label>
                  <input
                    id="settings-full-name"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => {
                      setForm((prev) =>
                        prev ? { ...prev, fullName: e.target.value } : prev,
                      )
                      setFieldErrors((prev) => ({ ...prev, fullName: undefined }))
                      setSaveSuccess(false)
                    }}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                  />
                  {fieldErrors.fullName && (
                    <p role="alert" className="text-xs text-rose-700">
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="settings-institution"
                    className="block text-xs font-semibold text-navy-900"
                  >
                    {st.academicSection.institutionLabel}
                  </label>
                  <input
                    id="settings-institution"
                    type="text"
                    value={form.institution}
                    onChange={(e) => {
                      setForm((prev) =>
                        prev ? { ...prev, institution: e.target.value } : prev,
                      )
                      setSaveSuccess(false)
                    }}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="settings-academic-year"
                    className="block text-xs font-semibold text-navy-900"
                  >
                    {st.academicSection.academicYearLabel}
                  </label>
                  <select
                    id="settings-academic-year"
                    value={form.academicYear}
                    onChange={(e) => {
                      setForm((prev) =>
                        prev
                          ? {
                              ...prev,
                              academicYear: e.target.value as AcademicYearKey | '',
                            }
                          : prev,
                      )
                      setSaveSuccess(false)
                    }}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                  >
                    <option value="">
                      {st.academicSection.academicYearPlaceholder}
                    </option>
                    {ACADEMIC_YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {st.academicSection.years[yr]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="settings-degree"
                    className="block text-xs font-semibold text-navy-900"
                  >
                    {st.academicSection.degreeLabel}
                  </label>
                  <input
                    id="settings-degree"
                    type="text"
                    value={form.degree}
                    onChange={(e) => {
                      setForm((prev) =>
                        prev ? { ...prev, degree: e.target.value } : prev,
                      )
                      setSaveSuccess(false)
                    }}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="settings-department"
                    className="block text-xs font-semibold text-navy-900"
                  >
                    {st.academicSection.departmentLabel}
                  </label>
                  <input
                    id="settings-department"
                    type="text"
                    value={form.department}
                    onChange={(e) => {
                      setForm((prev) =>
                        prev ? { ...prev, department: e.target.value } : prev,
                      )
                      setSaveSuccess(false)
                    }}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="settings-semester"
                    className="block text-xs font-semibold text-navy-900"
                  >
                    {st.academicSection.semesterLabel}
                  </label>
                  <input
                    id="settings-semester"
                    type="text"
                    inputMode="numeric"
                    value={form.semester}
                    onChange={(e) => {
                      setForm((prev) =>
                        prev ? { ...prev, semester: e.target.value } : prev,
                      )
                      setFieldErrors((prev) => ({ ...prev, semester: undefined }))
                      setSaveSuccess(false)
                    }}
                    placeholder="1 - 8"
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                  />
                  <p className="text-[11px] text-slate-500">
                    {st.academicSection.semesterHint}
                  </p>
                  {fieldErrors.semester && (
                    <p role="alert" className="text-xs text-rose-700">
                      {fieldErrors.semester}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="settings-explanation-style"
                    className="block text-xs font-semibold text-navy-900"
                  >
                    {st.academicSection.explanationStyleLabel}
                  </label>
                  <select
                    id="settings-explanation-style"
                    value={form.explanationStyle}
                    onChange={(e) => {
                      setForm((prev) =>
                        prev
                          ? {
                              ...prev,
                              explanationStyle: e.target.value as ExplanationStyle,
                            }
                          : prev,
                      )
                      setSaveSuccess(false)
                    }}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                  >
                    {EXPLANATION_STYLES.map((style) => (
                      <option key={style} value={style}>
                        {st.academicSection.styles[style]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="settings-learning-pace"
                    className="block text-xs font-semibold text-navy-900"
                  >
                    {st.academicSection.learningPaceLabel}
                  </label>
                  <select
                    id="settings-learning-pace"
                    value={form.learningPace}
                    onChange={(e) => {
                      setForm((prev) =>
                        prev
                          ? {
                              ...prev,
                              learningPace: e.target.value as LearningPace,
                            }
                          : prev,
                      )
                      setSaveSuccess(false)
                    }}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-navy-900 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
                  >
                    {LEARNING_PACES.map((pace) => (
                      <option key={pace} value={pace}>
                        {st.academicSection.paces[pace]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Accessibility Preferences */}
              <div className="mt-5 border-t border-slate-200 pt-4">
                <p className="text-xs font-semibold text-navy-900">
                  {st.academicSection.accessibilityLabel}
                </p>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {ACCESSIBILITY_KEYS.map((key) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={form.accessibility[key]}
                        onChange={(e) => {
                          setForm((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  accessibility: {
                                    ...prev.accessibility,
                                    [key]: e.target.checked,
                                  },
                                }
                              : prev,
                          )
                          setSaveSuccess(false)
                        }}
                        className="h-4 w-4 rounded border-slate-300 text-royal-600 focus:ring-royal-500"
                      />
                      <span>{st.academicSection.accessibility[key]}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Save / Reset Controls */}
              <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleDiscardChanges}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 disabled:opacity-60"
                >
                  {st.actions.resetButton}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-5 py-2 text-xs font-semibold text-white hover:bg-royal-700 disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {saving ? st.actions.savingButton : st.actions.saveButton}
                  </span>
                </button>
              </div>
            </section>
          </form>

          {/* Session & Password Recovery */}
          <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
            <h3 className="text-base font-bold text-navy-900">
              {st.security.title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {st.security.subtitle}
            </p>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-xs">
                <div className="flex items-start gap-2.5">
                  <KeyRound
                    className="mt-0.5 h-4 w-4 shrink-0 text-royal-600"
                    aria-hidden="true"
                  />
                  <p className="leading-relaxed text-slate-700">
                    {st.security.passwordNote}
                  </p>
                </div>
                <Link
                  to="/forgot-password"
                  className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-semibold text-royal-700 hover:bg-royal-50"
                >
                  <span>{st.security.resetPasswordLink}</span>
                </Link>
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50/60 p-4 text-xs">
                <div>
                  <p className="font-semibold text-rose-950">
                    {st.security.signOutTitle}
                  </p>
                  <p className="mt-1 leading-relaxed text-rose-900">
                    {st.security.signOutDescription}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={signingOut}
                  onClick={() => void handleSignOut()}
                  className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-4 py-2 font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-60"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {signingOut
                      ? st.security.signingOutButton
                      : st.security.signOutButton}
                  </span>
                </button>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

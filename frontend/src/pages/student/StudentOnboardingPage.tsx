import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AcademicInfoCard } from '../../components/profile/AcademicInfoCard'
import { LearningPreferencesCard } from '../../components/profile/LearningPreferencesCard'
import { PersonalInfoCard } from '../../components/profile/PersonalInfoCard'
import { BrandLogo } from '../../components/ui/BrandLogo'
import { LanguageSwitcher } from '../../components/ui/LanguageSwitcher'
import { PrimaryButton } from '../../components/ui/PrimaryButton'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import { ONBOARDING_TRANSLATIONS } from '../../i18n/onboardingTranslations'
import { PROFILE_TRANSLATIONS } from '../../i18n/profileTranslations'
import {
  fetchMyStudentProfile,
  updateMyStudentProfile,
} from '../../services/apiClient'
import {
  cloneStudentProfile,
  mapPersistedToStudentProfile,
  mapStudentProfileToUpdatePayload,
} from '../../services/profileService'
import type { LanguageCode } from '../../types/auth'
import type {
  AcademicYearKey,
  AccessibilityPreferences,
  ExplanationStyle,
  LearningPace,
  PersistedProfileCompletion,
  ProfileErrorField,
  ProfileErrorMap,
  StudentPersonalInfo,
  StudentProfile,
  SubjectInterestKey,
} from '../../types/profile'

function validateOnboarding(profile: StudentProfile): ProfileErrorMap {
  const nextErrors: ProfileErrorMap = {}
  if (!profile.personal.fullName.trim()) {
    nextErrors.fullName = 'fullNameRequired'
  }
  const semRaw = profile.academic.semester.trim()
  if (semRaw) {
    const semNum = Number(semRaw)
    if (!Number.isInteger(semNum) || semNum < 1 || semNum > 8) {
      nextErrors.semester = 'semesterInvalid'
    }
  }
  return nextErrors
}

export function StudentOnboardingPage() {
  const { language, setLanguage } = useLanguage()
  const { session, refreshUser } = useAuth()
  const navigate = useNavigate()
  const ot = ONBOARDING_TRANSLATIONS[language]
  const pt = PROFILE_TRANSLATIONS[language]

  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [completion, setCompletion] =
    useState<PersistedProfileCompletion | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [reloadCount, setReloadCount] = useState(0)
  const [errors, setErrors] = useState<ProfileErrorMap>({})

  const accessToken = session?.access_token ?? null

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    void fetchMyStudentProfile(accessToken, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setProfile(mapPersistedToStudentProfile(data))
        setCompletion(data.completion)
        if (data.preferred_language) {
          setLanguage(data.preferred_language)
        }
        setLoadError(false)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoadError(true)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })
    return () => controller.abort()
  }, [accessToken, reloadCount, setLanguage])

  const handleRetryLoad = () => {
    setLoading(true)
    setLoadError(false)
    setReloadCount((c) => c + 1)
  }

  const clearError = (field: ProfileErrorField) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
    if (saveError) setSaveError(false)
  }

  const handlePersonalChange = (
    field: keyof StudentPersonalInfo,
    value: string,
    clearErrorField?: ProfileErrorField,
  ) => {
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            personal: {
              ...prev.personal,
              [field]:
                field === 'academicYear'
                  ? (value as AcademicYearKey | '')
                  : value,
            },
          }
        : prev,
    )
    if (clearErrorField) clearError(clearErrorField)
  }

  const handleAcademicFieldChange = (
    field: 'degree' | 'department' | 'semester',
    value: string,
  ) => {
    setProfile((prev) =>
      prev
        ? { ...prev, academic: { ...prev.academic, [field]: value } }
        : prev,
    )
    clearError(field)
  }

  const handleToggleSubject = (subject: SubjectInterestKey) => {
    setProfile((prev) => {
      if (!prev) return prev
      const exists = prev.academic.subjectsOfInterest.includes(subject)
      const next = exists
        ? prev.academic.subjectsOfInterest.filter((s) => s !== subject)
        : [...prev.academic.subjectsOfInterest, subject]
      return {
        ...prev,
        academic: { ...prev.academic, subjectsOfInterest: next },
      }
    })
  }

  const handleLanguageChange = (code: LanguageCode) => {
    setProfile((prev) =>
      prev
        ? { ...prev, preferences: { ...prev.preferences, preferredLanguage: code } }
        : prev,
    )
    setLanguage(code)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!profile || !session?.access_token || isSaving) return

    const draft = cloneStudentProfile(profile)
    const nextErrors = validateOnboarding(draft)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSaving(true)
    setSaveError(false)
    try {
      const updated = await updateMyStudentProfile(
        session.access_token,
        mapStudentProfileToUpdatePayload(draft),
      )
      setProfile(mapPersistedToStudentProfile(updated))
      setCompletion(updated.completion)
      await refreshUser()
      navigate('/dashboard', { replace: true })
    } catch {
      setSaveError(true)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/dashboard"
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            <BrandLogo tone="dark" subtitle={ot.badge} />
          </Link>
          <LanguageSwitcher variant="surface" />
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <section className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-8">
          <div
            className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-violet-soft-600/24 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-progress-300 ring-1 ring-inset ring-white/15">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {ot.badge}
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {ot.welcomeTitle}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {ot.welcomeSubtitle}
            </p>
          </div>

          {completion && (
            <div className="relative z-10 mt-6 max-w-lg rounded-lg border border-white/12 bg-white/8 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white">
                  {ot.completionTitle}
                </span>
                <span className="font-semibold text-progress-300">
                  {completion.completion_percent}% {ot.completionLabel}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={ot.completionTitle}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={completion.completion_percent}
                className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/15"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-progress-400 to-royal-400 transition-all duration-300"
                  style={{ width: `${completion.completion_percent}%` }}
                />
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-200">
                {completion.is_complete && (
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-progress-300"
                    aria-hidden="true"
                  />
                )}
                <span>
                  {completion.is_complete
                    ? ot.completeBadge
                    : ot.incompleteHint}
                </span>
              </p>
            </div>
          )}
        </section>

        {loading && (
          <div className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white p-10 text-sm text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin text-royal-600" aria-hidden="true" />
            <span>{ot.loadingProfile}</span>
          </div>
        )}

        {!loading && loadError && (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
              <p className="font-semibold">{ot.loadErrorTitle}</p>
            </div>
            <button
              type="button"
              onClick={handleRetryLoad}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ot.retryButton}</span>
            </button>
          </div>
        )}

        {!loading && !loadError && profile && (
          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
            {saveError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                <p className="font-medium">{ot.saveErrorTitle}</p>
              </div>
            )}

            {errors.fullName && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                <p>{pt.validation[errors.fullName]}</p>
              </div>
            )}

            <PersonalInfoCard
              data={profile.personal}
              isEditing
              emailReadOnly
              errors={errors}
              onChange={handlePersonalChange}
            />

            <AcademicInfoCard
              data={profile.academic}
              isEditing
              errors={errors}
              onFieldChange={handleAcademicFieldChange}
              onToggleSubject={handleToggleSubject}
            />

            <LearningPreferencesCard
              data={profile.preferences}
              isEditing
              onLanguageChange={handleLanguageChange}
              onExplanationStyleChange={(style: ExplanationStyle) =>
                setProfile((prev) =>
                  prev
                    ? {
                        ...prev,
                        preferences: { ...prev.preferences, explanationStyle: style },
                      }
                    : prev,
                )
              }
              onLearningPaceChange={(pace: LearningPace) =>
                setProfile((prev) =>
                  prev
                    ? {
                        ...prev,
                        preferences: { ...prev.preferences, learningPace: pace },
                      }
                    : prev,
                )
              }
              onToggleAccessibility={(key: keyof AccessibilityPreferences) =>
                setProfile((prev) =>
                  prev
                    ? {
                        ...prev,
                        preferences: {
                          ...prev.preferences,
                          accessibility: {
                            ...prev.preferences.accessibility,
                            [key]: !prev.preferences.accessibility[key],
                          },
                        },
                      }
                    : prev,
                )
              }
            />

            <div className="flex flex-col-reverse gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between">
              <Link
                to="/dashboard"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <span>{ot.skipToDashboard}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <PrimaryButton type="submit" fullWidth={false} disabled={isSaving}>
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{isSaving ? ot.savingButton : ot.saveAndContinue}</span>
              </PrimaryButton>
            </div>
          </form>
        )}
      </main>
    </div>
  )
}

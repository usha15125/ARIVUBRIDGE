import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Info,
  Loader2,
  RefreshCw,
  Save,
  X,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AcademicInfoCard } from '../../components/profile/AcademicInfoCard'
import { LearningPreferencesCard } from '../../components/profile/LearningPreferencesCard'
import { PersonalInfoCard } from '../../components/profile/PersonalInfoCard'
import { ProfileHeaderCard } from '../../components/profile/ProfileHeaderCard'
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

const PROFILE_FORM_ID = 'student-profile-form'

type FeedbackState =
  | { type: 'success' }
  | { type: 'error' }
  | { type: 'saveError' }
  | { type: 'cancelled' }
  | null

function validateProfile(profile: StudentProfile): ProfileErrorMap {
  const nextErrors: ProfileErrorMap = {}
  if (!profile.personal.fullName.trim()) {
    nextErrors.fullName = 'fullNameRequired'
  }
  const semRaw = profile.academic.semester.trim()
  if (semRaw) {
    const semNumber = Number(semRaw)
    if (!Number.isInteger(semNumber) || semNumber < 1 || semNumber > 8) {
      nextErrors.semester = 'semesterInvalid'
    }
  }
  return nextErrors
}

export function StudentProfilePage() {
  const { language, setLanguage } = useLanguage()
  const { session, refreshUser } = useAuth()
  const pt = PROFILE_TRANSLATIONS[language]
  const ot = ONBOARDING_TRANSLATIONS[language]

  const [savedProfile, setSavedProfile] = useState<StudentProfile | null>(null)
  const [draftProfile, setDraftProfile] = useState<StudentProfile | null>(null)
  const [completion, setCompletion] =
    useState<PersistedProfileCompletion | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [reloadCount, setReloadCount] = useState(0)
  const [errors, setErrors] = useState<ProfileErrorMap>({})
  const [feedback, setFeedback] = useState<FeedbackState>(null)

  const accessToken = session?.access_token ?? null

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    void fetchMyStudentProfile(accessToken, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        const mapped = mapPersistedToStudentProfile(data)
        setSavedProfile(mapped)
        setDraftProfile(cloneStudentProfile(mapped))
        setCompletion(data.completion)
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
  }, [accessToken, reloadCount])

  const handleRetryLoad = () => {
    setLoading(true)
    setLoadError(false)
    setReloadCount((c) => c + 1)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white p-10 text-sm text-slate-600">
        <Loader2 className="h-4 w-4 animate-spin text-royal-600" aria-hidden="true" />
        <span>{ot.loadingProfile}</span>
      </div>
    )
  }

  if (loadError || !savedProfile || !draftProfile) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between"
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
    )
  }

  const activeProfile = isEditing ? draftProfile : savedProfile

  const clearError = (field: ProfileErrorField) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
    if (feedback?.type === 'error' || feedback?.type === 'saveError') {
      setFeedback(null)
    }
  }

  const handleStartEdit = () => {
    setDraftProfile(cloneStudentProfile(savedProfile))
    setErrors({})
    setFeedback(null)
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    setDraftProfile(cloneStudentProfile(savedProfile))
    setLanguage(savedProfile.preferences.preferredLanguage)
    setErrors({})
    setIsEditing(false)
    setFeedback({ type: 'cancelled' })
  }

  const handlePersonalChange = (
    field: keyof StudentPersonalInfo,
    value: string,
    clearErrorField?: ProfileErrorField,
  ) => {
    setDraftProfile((prev) =>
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
    setDraftProfile((prev) =>
      prev
        ? { ...prev, academic: { ...prev.academic, [field]: value } }
        : prev,
    )
    clearError(field)
  }

  const handleToggleSubject = (subject: SubjectInterestKey) => {
    setDraftProfile((prev) => {
      if (!prev) return prev
      const exists = prev.academic.subjectsOfInterest.includes(subject)
      const nextSubjects = exists
        ? prev.academic.subjectsOfInterest.filter((item) => item !== subject)
        : [...prev.academic.subjectsOfInterest, subject]
      return {
        ...prev,
        academic: { ...prev.academic, subjectsOfInterest: nextSubjects },
      }
    })
    clearError('subjectsOfInterest')
  }

  const handleLanguageChange = (code: LanguageCode) => {
    setDraftProfile((prev) =>
      prev
        ? {
            ...prev,
            preferences: { ...prev.preferences, preferredLanguage: code },
          }
        : prev,
    )
    setLanguage(code)
  }

  const handleExplanationStyleChange = (style: ExplanationStyle) => {
    setDraftProfile((prev) =>
      prev
        ? {
            ...prev,
            preferences: { ...prev.preferences, explanationStyle: style },
          }
        : prev,
    )
  }

  const handleLearningPaceChange = (pace: LearningPace) => {
    setDraftProfile((prev) =>
      prev
        ? {
            ...prev,
            preferences: { ...prev.preferences, learningPace: pace },
          }
        : prev,
    )
  }

  const handleToggleAccessibility = (key: keyof AccessibilityPreferences) => {
    setDraftProfile((prev) =>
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!session?.access_token || isSaving) return

    const trimmed = cloneStudentProfile(draftProfile)
    const nextErrors = validateProfile(trimmed)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setFeedback({ type: 'error' })
      return
    }

    setIsSaving(true)
    setFeedback(null)
    try {
      const updated = await updateMyStudentProfile(
        session.access_token,
        mapStudentProfileToUpdatePayload(trimmed),
      )
      const mapped = mapPersistedToStudentProfile(updated)
      setSavedProfile(mapped)
      setDraftProfile(cloneStudentProfile(mapped))
      setCompletion(updated.completion)
      setIsEditing(false)
      setFeedback({ type: 'success' })
      await refreshUser()
    } catch {
      setFeedback({ type: 'saveError' })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <ProfileHeaderCard
        profile={activeProfile}
        isEditing={isEditing}
        onEdit={handleStartEdit}
        onCancel={handleCancelEdit}
        formId={PROFILE_FORM_ID}
      />

      {/* Profile Completion Bar */}
      {completion && (
        <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-navy-900">
                {ot.completionTitle}: {completion.completion_percent}%{' '}
                {ot.completionLabel}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                {completion.is_complete ? ot.completeBadge : ot.incompleteHint}
              </p>
            </div>
            {!completion.is_complete && (
              <Link
                to="/onboarding"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-royal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-royal-700"
              >
                <span>{ot.dashboardPromptButton}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
          <div
            role="progressbar"
            aria-label={ot.completionTitle}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={completion.completion_percent}
            className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-progress-500 to-royal-600 transition-all duration-300"
              style={{ width: `${completion.completion_percent}%` }}
            />
          </div>
        </section>
      )}

      {/* Persistence Confirmation */}
      <div className="flex items-start gap-2.5 rounded-xl border border-violet-soft-100 bg-violet-soft-50/70 px-4 py-3 text-sm text-slate-700">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-violet-soft-600"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          <strong className="font-semibold text-navy-900">
            {ot.persistedNoticeTitle}:
          </strong>{' '}
          {ot.persistedNoticeMessage}
        </p>
      </div>

      {feedback?.type === 'success' && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-progress-100 bg-progress-50 px-4 py-3 text-sm text-slate-700"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-progress-700"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-navy-900">{ot.savedToastTitle}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
              {ot.savedToastMessage}
            </p>
          </div>
        </div>
      )}

      {(feedback?.type === 'error' || feedback?.type === 'saveError') && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-rose-900">
              {feedback.type === 'saveError'
                ? ot.saveErrorTitle
                : pt.notices.validationErrorTitle}
            </p>
            {feedback.type === 'error' && (
              <p className="mt-0.5 text-xs leading-relaxed text-rose-700">
                {pt.notices.validationErrorMessage}
              </p>
            )}
          </div>
        </div>
      )}

      {feedback?.type === 'cancelled' && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
        >
          <Info className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          <span>{pt.notices.cancelledMessage}</span>
        </div>
      )}

      <form
        id={PROFILE_FORM_ID}
        onSubmit={(e) => void handleSubmit(e)}
        noValidate
        className="space-y-6"
      >
        <PersonalInfoCard
          data={activeProfile.personal}
          isEditing={isEditing}
          emailReadOnly
          errors={errors}
          onChange={handlePersonalChange}
        />

        <AcademicInfoCard
          data={activeProfile.academic}
          isEditing={isEditing}
          errors={errors}
          onFieldChange={handleAcademicFieldChange}
          onToggleSubject={handleToggleSubject}
        />

        <LearningPreferencesCard
          data={activeProfile.preferences}
          isEditing={isEditing}
          onLanguageChange={handleLanguageChange}
          onExplanationStyleChange={handleExplanationStyleChange}
          onLearningPaceChange={handleLearningPaceChange}
          onToggleAccessibility={handleToggleAccessibility}
        />

        {isEditing && (
          <div className="flex flex-col-reverse gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              disabled={isSaving}
              onClick={handleCancelEdit}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:opacity-60"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>{pt.header.cancelButton}</span>
            </button>
            <PrimaryButton type="submit" fullWidth={false} disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isSaving ? ot.savingButton : pt.header.saveButton}</span>
            </PrimaryButton>
          </div>
        )}
      </form>
    </div>
  )
}

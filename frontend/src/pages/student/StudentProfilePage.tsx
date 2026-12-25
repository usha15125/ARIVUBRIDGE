import { AlertCircle, CheckCircle2, Info, Save, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { AcademicInfoCard } from '../../components/profile/AcademicInfoCard'
import { LearningPreferencesCard } from '../../components/profile/LearningPreferencesCard'
import { PersonalInfoCard } from '../../components/profile/PersonalInfoCard'
import { ProfileHeaderCard } from '../../components/profile/ProfileHeaderCard'
import { PrimaryButton } from '../../components/ui/PrimaryButton'
import { useLanguage } from '../../hooks/useLanguage'
import { PROFILE_TRANSLATIONS } from '../../i18n/profileTranslations'
import {
  cloneStudentProfile,
  getInitialStudentProfile,
} from '../../services/profileService'
import type { LanguageCode } from '../../types/auth'
import type {
  AcademicYearKey,
  AccessibilityPreferences,
  ExplanationStyle,
  LearningPace,
  ProfileErrorField,
  ProfileErrorMap,
  StudentPersonalInfo,
  StudentProfile,
  SubjectInterestKey,
} from '../../types/profile'

const PROFILE_FORM_ID = 'student-profile-form'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type FeedbackState =
  | { type: 'success' }
  | { type: 'error' }
  | { type: 'cancelled' }
  | null

function validateProfile(profile: StudentProfile): ProfileErrorMap {
  const nextErrors: ProfileErrorMap = {}

  if (!profile.personal.fullName.trim()) {
    nextErrors.fullName = 'fullNameRequired'
  }

  const trimmedEmail = profile.personal.email.trim()
  if (!trimmedEmail) {
    nextErrors.email = 'emailRequired'
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    nextErrors.email = 'emailInvalid'
  }

  if (!profile.personal.institution.trim()) {
    nextErrors.institution = 'institutionRequired'
  }

  if (!profile.academic.degree.trim()) {
    nextErrors.degree = 'degreeRequired'
  }

  if (!profile.academic.department.trim()) {
    nextErrors.department = 'departmentRequired'
  }

  const semNumber = Number(profile.academic.semester)
  if (!Number.isInteger(semNumber) || semNumber < 1 || semNumber > 8) {
    nextErrors.semester = 'semesterInvalid'
  }

  if (profile.academic.subjectsOfInterest.length === 0) {
    nextErrors.subjectsOfInterest = 'subjectsRequired'
  }

  return nextErrors
}

export function StudentProfilePage() {
  const { language, setLanguage } = useLanguage()
  const pt = PROFILE_TRANSLATIONS[language]

  const [savedProfile, setSavedProfile] = useState<StudentProfile>(() => {
    const initial = getInitialStudentProfile()
    initial.preferences.preferredLanguage = language
    return initial
  })
  const [draftProfile, setDraftProfile] = useState<StudentProfile>(() =>
    cloneStudentProfile(savedProfile),
  )
  const [isEditing, setIsEditing] = useState(false)
  const [errors, setErrors] = useState<ProfileErrorMap>({})
  const [feedback, setFeedback] = useState<FeedbackState>(null)

  const activeProfile = isEditing ? draftProfile : savedProfile

  const clearError = (field: ProfileErrorField) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
    if (feedback?.type === 'error') {
      setFeedback(null)
    }
  }

  const handleStartEdit = () => {
    const nextDraft = cloneStudentProfile(savedProfile)
    nextDraft.preferences.preferredLanguage = language
    setDraftProfile(nextDraft)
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
    setDraftProfile((prev) => ({
      ...prev,
      personal: {
        ...prev.personal,
        [field]: field === 'academicYear' ? (value as AcademicYearKey) : value,
      },
    }))
    if (clearErrorField) {
      clearError(clearErrorField)
    }
  }

  const handleAcademicFieldChange = (
    field: 'degree' | 'department' | 'semester',
    value: string,
  ) => {
    setDraftProfile((prev) => ({
      ...prev,
      academic: { ...prev.academic, [field]: value },
    }))
    clearError(field)
  }

  const handleToggleSubject = (subject: SubjectInterestKey) => {
    setDraftProfile((prev) => {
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
    setDraftProfile((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, preferredLanguage: code },
    }))
    setLanguage(code)
  }

  const handleExplanationStyleChange = (style: ExplanationStyle) => {
    setDraftProfile((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, explanationStyle: style },
    }))
  }

  const handleLearningPaceChange = (pace: LearningPace) => {
    setDraftProfile((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, learningPace: pace },
    }))
  }

  const handleToggleAccessibility = (key: keyof AccessibilityPreferences) => {
    setDraftProfile((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        accessibility: {
          ...prev.preferences.accessibility,
          [key]: !prev.preferences.accessibility[key],
        },
      },
    }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedProfile = cloneStudentProfile(draftProfile)
    trimmedProfile.personal.fullName = trimmedProfile.personal.fullName.trim()
    trimmedProfile.personal.email = trimmedProfile.personal.email.trim()
    trimmedProfile.personal.institution =
      trimmedProfile.personal.institution.trim()
    trimmedProfile.academic.degree = trimmedProfile.academic.degree.trim()
    trimmedProfile.academic.department =
      trimmedProfile.academic.department.trim()

    const nextErrors = validateProfile(trimmedProfile)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setFeedback({ type: 'error' })
      return
    }

    setSavedProfile(trimmedProfile)
    setDraftProfile(cloneStudentProfile(trimmedProfile))
    setIsEditing(false)
    setFeedback({ type: 'success' })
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

      {/* Subtitle & Local-State Persistence Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-violet-soft-100 bg-violet-soft-50/70 px-4 py-3 text-sm text-slate-700">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-violet-soft-600"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          <strong className="font-semibold text-navy-900">
            {pt.notices.localOnlyTitle}:
          </strong>{' '}
          {pt.notices.localOnlyMessage}
        </p>
      </div>

      {/* Action Feedback Banners */}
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
            <p className="font-semibold text-navy-900">
              {pt.notices.saveSuccessTitle}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
              {pt.notices.saveSuccessMessage}
            </p>
          </div>
        </div>
      )}

      {feedback?.type === 'error' && (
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
              {pt.notices.validationErrorTitle}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-rose-700">
              {pt.notices.validationErrorMessage}
            </p>
          </div>
        </div>
      )}

      {feedback?.type === 'cancelled' && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700"
        >
          <Info
            className="h-4 w-4 shrink-0 text-slate-500"
            aria-hidden="true"
          />
          <span>{pt.notices.cancelledMessage}</span>
        </div>
      )}

      <form
        id={PROFILE_FORM_ID}
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6"
      >
        <PersonalInfoCard
          data={activeProfile.personal}
          isEditing={isEditing}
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

        {/* Bottom Form Action Bar in Edit Mode */}
        {isEditing && (
          <div className="flex flex-col-reverse gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>{pt.header.cancelButton}</span>
            </button>
            <PrimaryButton type="submit" fullWidth={false}>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{pt.header.saveButton}</span>
            </PrimaryButton>
          </div>
        )}
      </form>
    </div>
  )
}

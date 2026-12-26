import {
  Building2,
  GraduationCap,
  Mail,
  Pencil,
  Save,
  Sparkles,
  X,
} from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { ONBOARDING_TRANSLATIONS } from '../../i18n/onboardingTranslations'
import { PROFILE_TRANSLATIONS } from '../../i18n/profileTranslations'
import { getProfileInitials } from '../../services/profileService'
import type { StudentProfile } from '../../types/profile'

interface ProfileHeaderCardProps {
  profile: StudentProfile
  isEditing: boolean
  onEdit: () => void
  onCancel: () => void
  formId: string
}

export function ProfileHeaderCard({
  profile,
  isEditing,
  onEdit,
  onCancel,
  formId,
}: ProfileHeaderCardProps) {
  const { language } = useLanguage()
  const pt = PROFILE_TRANSLATIONS[language]
  const ot = ONBOARDING_TRANSLATIONS[language]
  const initials = getProfileInitials(profile.personal.fullName)
  const degreeLabel = profile.academic.degree || ot.notProvided
  const yearLabel = profile.personal.academicYear
    ? pt.personal.academicYearOptions[profile.personal.academicYear]
    : ot.notProvided
  const institutionLabel = profile.personal.institution || ot.notProvided

  return (
    <section
      aria-labelledby="profile-header-heading"
      className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-7"
    >
      {/* Subtle restrained ambient accents */}
      <div
        className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-violet-soft-600/22 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-progress-500/14 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {/* Avatar with initials fallback */}
          <div
            role="img"
            aria-label={`${pt.header.avatarAltPrefix} ${profile.personal.fullName}`}
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-royal-600 via-violet-soft-600 to-progress-600 text-2xl font-bold tracking-tight text-white shadow-md ring-2 ring-white/25"
          >
            {initials}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-progress-300 ring-1 ring-inset ring-white/15">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {profile.isSampleData
                  ? pt.header.sampleBadge
                  : ot.persistedNoticeTitle}
              </span>
              {isEditing && (
                <span className="inline-flex items-center rounded-full bg-violet-soft-600/30 px-2.5 py-0.5 text-xs font-medium text-violet-soft-100 ring-1 ring-inset ring-violet-soft-400/40">
                  {pt.header.editModeBadge}
                </span>
              )}
            </div>

            <h2
              id="profile-header-heading"
              className="mt-2 truncate text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              {profile.personal.fullName}
            </h2>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-4 w-4 text-progress-300" aria-hidden="true" />
                <span className="break-all">{profile.personal.email}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap
                  className="h-4 w-4 text-violet-soft-400"
                  aria-hidden="true"
                />
                <span>
                  {degreeLabel} · {yearLabel}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Building2
                  className="h-4 w-4 text-progress-300"
                  aria-hidden="true"
                />
                <span>{institutionLabel}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Mode Actions */}
        <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>{pt.header.cancelButton}</span>
              </button>
              <button
                type="submit"
                form={formId}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-royal-700/20 bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-button)] transition-all duration-200 hover:-translate-y-px hover:bg-royal-700 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{pt.header.saveButton}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-royal-700/20 bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-button)] transition-all duration-200 hover:-translate-y-px hover:bg-royal-700 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>{pt.header.editButton}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

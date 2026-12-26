import { Building2, Calendar, ChevronDown, Mail, User } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { ONBOARDING_TRANSLATIONS } from '../../i18n/onboardingTranslations'
import { PROFILE_TRANSLATIONS } from '../../i18n/profileTranslations'
import type {
  AcademicYearKey,
  ProfileErrorField,
  ProfileErrorMap,
  StudentPersonalInfo,
} from '../../types/profile'
import { FormInput } from '../ui/FormInput'

interface PersonalInfoCardProps {
  data: StudentPersonalInfo
  isEditing: boolean
  emailReadOnly?: boolean
  errors: ProfileErrorMap
  onChange: (
    field: keyof StudentPersonalInfo,
    value: string,
    clearErrorField?: ProfileErrorField,
  ) => void
}

const ACADEMIC_YEARS: AcademicYearKey[] = [
  'year_1',
  'year_2',
  'year_3',
  'year_4',
  'postgraduate',
]

export function PersonalInfoCard({
  data,
  isEditing,
  emailReadOnly = false,
  errors,
  onChange,
}: PersonalInfoCardProps) {
  const { language } = useLanguage()
  const pt = PROFILE_TRANSLATIONS[language]
  const ot = ONBOARDING_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="personal-info-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-600 ring-1 ring-inset ring-royal-100">
          <User className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h3
            id="personal-info-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {pt.personal.title}
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">
            {pt.personal.subtitle}
          </p>
        </div>
      </div>

      {isEditing ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <FormInput
            id="profile-full-name"
            name="fullName"
            label={pt.personal.fullNameLabel}
            placeholder={pt.personal.fullNamePlaceholder}
            icon={<User className="h-4 w-4" />}
            required
            value={data.fullName}
            onChange={(e) => onChange('fullName', e.target.value, 'fullName')}
            error={errors.fullName ? pt.validation[errors.fullName] : undefined}
          />

          <FormInput
            id="profile-email"
            name="email"
            type="email"
            label={pt.personal.emailLabel}
            placeholder={pt.personal.emailPlaceholder}
            icon={<Mail className="h-4 w-4" />}
            required={!emailReadOnly}
            disabled={emailReadOnly}
            value={data.email}
            onChange={(e) => onChange('email', e.target.value, 'email')}
            error={errors.email ? pt.validation[errors.email] : undefined}
          />

          <FormInput
            id="profile-institution"
            name="institution"
            label={pt.personal.institutionLabel}
            placeholder={pt.personal.institutionPlaceholder}
            icon={<Building2 className="h-4 w-4" />}
            required
            value={data.institution}
            onChange={(e) =>
              onChange('institution', e.target.value, 'institution')
            }
            error={
              errors.institution
                ? pt.validation[errors.institution]
                : undefined
            }
          />

          <div className="space-y-1.5">
            <label
              htmlFor="profile-academic-year"
              className="block text-sm font-medium text-slate-800"
            >
              {pt.personal.academicYearLabel}
              <span className="ml-0.5 text-rose-600" aria-hidden="true">
                *
              </span>
            </label>
            <div className="relative">
              <span
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500"
                aria-hidden="true"
              >
                <Calendar className="h-4 w-4" />
              </span>
              <select
                id="profile-academic-year"
                name="academicYear"
                value={data.academicYear}
                onChange={(e) => onChange('academicYear', e.target.value)}
                className="h-11 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-10 pr-9 text-sm text-slate-900 transition-all duration-200 hover:border-slate-500 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
              >
                <option value="">{ot.notProvided}</option>
                {ACADEMIC_YEARS.map((year) => (
                  <option key={year} value={year}>
                    {pt.personal.academicYearOptions[year]}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-slate-500"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      ) : (
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
            <dt className="text-xs font-medium text-slate-500">
              {pt.personal.fullNameLabel}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-navy-900">
              {data.fullName}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
            <dt className="text-xs font-medium text-slate-500">
              {pt.personal.emailLabel}
            </dt>
            <dd className="mt-1 break-all text-sm font-semibold text-navy-900">
              {data.email}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
            <dt className="text-xs font-medium text-slate-500">
              {pt.personal.institutionLabel}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-navy-900">
              {data.institution || (
                <span className="font-normal text-slate-400">
                  {ot.notProvided}
                </span>
              )}
            </dd>
          </div>
          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
            <dt className="text-xs font-medium text-slate-500">
              {pt.personal.academicYearLabel}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-navy-900">
              {data.academicYear ? (
                pt.personal.academicYearOptions[data.academicYear]
              ) : (
                <span className="font-normal text-slate-400">
                  {ot.notProvided}
                </span>
              )}
            </dd>
          </div>
        </dl>
      )}
    </section>
  )
}

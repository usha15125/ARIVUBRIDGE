import {
  BookOpen,
  Check,
  ChevronDown,
  GraduationCap,
  Layers,
} from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { PROFILE_TRANSLATIONS } from '../../i18n/profileTranslations'
import type {
  ProfileErrorMap,
  StudentAcademicInfo,
  SubjectInterestKey,
} from '../../types/profile'
import { FormInput } from '../ui/FormInput'

interface AcademicInfoCardProps {
  data: StudentAcademicInfo
  isEditing: boolean
  errors: ProfileErrorMap
  onFieldChange: (
    field: 'degree' | 'department' | 'semester',
    value: string,
  ) => void
  onToggleSubject: (subject: SubjectInterestKey) => void
}

const ALL_SUBJECTS: SubjectInterestKey[] = [
  'dataStructures',
  'discreteMath',
  'operatingSystems',
  'dbms',
  'aiMl',
  'webDevelopment',
  'computerNetworks',
  'softSkills',
]

const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8']

export function AcademicInfoCard({
  data,
  isEditing,
  errors,
  onFieldChange,
  onToggleSubject,
}: AcademicInfoCardProps) {
  const { language } = useLanguage()
  const pt = PROFILE_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="academic-info-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-soft-50 text-violet-soft-600 ring-1 ring-inset ring-violet-soft-100">
          <GraduationCap className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h3
            id="academic-info-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {pt.academic.title}
          </h3>
          <p className="mt-0.5 text-sm text-slate-600">
            {pt.academic.subtitle}
          </p>
        </div>
      </div>

      {isEditing ? (
        <div className="mt-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FormInput
              id="profile-degree"
              name="degree"
              label={pt.academic.degreeLabel}
              placeholder={pt.academic.degreePlaceholder}
              icon={<GraduationCap className="h-4 w-4" />}
              required
              value={data.degree}
              onChange={(e) => onFieldChange('degree', e.target.value)}
              error={errors.degree ? pt.validation[errors.degree] : undefined}
            />

            <FormInput
              id="profile-department"
              name="department"
              label={pt.academic.departmentLabel}
              placeholder={pt.academic.departmentPlaceholder}
              icon={<Layers className="h-4 w-4" />}
              required
              value={data.department}
              onChange={(e) => onFieldChange('department', e.target.value)}
              error={
                errors.department
                  ? pt.validation[errors.department]
                  : undefined
              }
            />

            <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
              <label
                htmlFor="profile-semester"
                className="block text-sm font-medium text-slate-800"
              >
                {pt.academic.semesterLabel}
                <span className="ml-0.5 text-rose-600" aria-hidden="true">
                  *
                </span>
              </label>
              <div className="relative">
                <span
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500"
                  aria-hidden="true"
                >
                  <BookOpen className="h-4 w-4" />
                </span>
                <select
                  id="profile-semester"
                  name="semester"
                  value={data.semester}
                  aria-invalid={errors.semester ? 'true' : 'false'}
                  onChange={(e) => onFieldChange('semester', e.target.value)}
                  className={`h-11 w-full appearance-none rounded-lg border bg-white pl-10 pr-9 text-sm text-slate-900 transition-all duration-200 focus:outline-none focus:ring-2 ${
                    errors.semester
                      ? 'border-rose-500 focus:border-rose-600 focus:ring-rose-200'
                      : 'border-slate-400/80 hover:border-slate-500 focus:border-royal-600 focus:ring-royal-100'
                  }`}
                >
                  {SEMESTERS.map((sem) => (
                    <option key={sem} value={sem}>
                      {pt.academic.semesterPrefix} {sem}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-slate-500"
                  aria-hidden="true"
                />
              </div>
              {errors.semester && (
                <p
                  role="alert"
                  className="text-xs font-medium text-rose-600"
                >
                  {pt.validation[errors.semester]}
                </p>
              )}
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-800">
              {pt.academic.subjectsLabel}
              <span className="ml-0.5 text-rose-600" aria-hidden="true">
                *
              </span>
            </legend>
            <p className="text-xs text-slate-500">
              {pt.academic.subjectsHint}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {ALL_SUBJECTS.map((subject) => {
                const selected = data.subjectsOfInterest.includes(subject)
                return (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => onToggleSubject(subject)}
                    aria-pressed={selected}
                    className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 sm:text-sm ${
                      selected
                        ? 'border-progress-600 bg-progress-50 text-navy-900 ring-1 ring-progress-500/30'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    {selected && (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-progress-700"
                        aria-hidden="true"
                      />
                    )}
                    <span>{pt.academic.subjects[subject]}</span>
                  </button>
                )
              })}
            </div>
            {errors.subjectsOfInterest && (
              <p
                role="alert"
                className="text-xs font-medium text-rose-600"
              >
                {pt.validation[errors.subjectsOfInterest]}
              </p>
            )}
          </fieldset>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
              <dt className="text-xs font-medium text-slate-500">
                {pt.academic.degreeLabel}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-navy-900">
                {data.degree}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
              <dt className="text-xs font-medium text-slate-500">
                {pt.academic.departmentLabel}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-navy-900">
                {data.department}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
              <dt className="text-xs font-medium text-slate-500">
                {pt.academic.semesterLabel}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-navy-900">
                {pt.academic.semesterPrefix} {data.semester}
              </dd>
            </div>
          </dl>

          <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="text-xs font-medium text-slate-500">
              {pt.academic.subjectsLabel}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {data.subjectsOfInterest.map((subject) => (
                <span
                  key={subject}
                  className="inline-flex items-center rounded-full border border-progress-100 bg-progress-50 px-3 py-1 text-xs font-medium text-progress-700"
                >
                  {pt.academic.subjects[subject]}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

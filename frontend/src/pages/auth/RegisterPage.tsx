import {
  AlertCircle,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  Info,
  Loader2,
  Lock,
  Mail,
  ShieldAlert,
  User,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { FormInput } from '../../components/ui/FormInput'
import { PrimaryButton } from '../../components/ui/PrimaryButton'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import {
  LANGUAGE_OPTIONS,
  type AuthTranslation,
} from '../../i18n/authTranslations'
import type {
  AcademicYearOption,
  AuthErrorCode,
  LanguageCode,
  RegisterFormValues,
} from '../../types/auth'

type RegisterErrorKeys = Partial<
  Record<
    'fullName' | 'email' | 'institution' | 'password' | 'confirmPassword',
    keyof AuthTranslation['validation']
  >
>

type RegistrationNotice =
  | { kind: 'email_verification_required' }
  | { kind: 'provisioning_pending'; errorCode: AuthErrorCode }
  | null

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const ACADEMIC_YEAR_VALUES: AcademicYearOption[] = [
  '',
  'year_1',
  'year_2',
  'year_3',
  'year_4',
  'postgraduate',
]

function getPasswordStrength(password: string): {
  score: number
  key: keyof AuthTranslation['register']['passwordStrengthLevels']
  barColor: string
} {
  let score = 0
  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1

  if (score <= 1) return { score: 1, key: 'weak', barColor: 'bg-rose-500' }
  if (score === 2) return { score: 2, key: 'fair', barColor: 'bg-amber-500' }
  if (score === 3) return { score: 3, key: 'good', barColor: 'bg-progress-500' }
  return { score: 4, key: 'strong', barColor: 'bg-royal-600' }
}

export function RegisterPage() {
  const { language, setLanguage, t } = useLanguage()
  const { registerStudent, completeStudentOnboarding, clearError } = useAuth()
  const navigate = useNavigate()

  const [values, setValues] = useState<RegisterFormValues>({
    fullName: '',
    email: '',
    institution: '',
    academicYear: '',
    preferredLanguage: language,
    password: '',
    confirmPassword: '',
  })
  const [errorKeys, setErrorKeys] = useState<RegisterErrorKeys>({})
  const [submitErrorCode, setSubmitErrorCode] = useState<AuthErrorCode | null>(
    null,
  )
  const [notice, setNotice] = useState<RegistrationNotice>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const passwordStrength = getPasswordStrength(values.password)

  const validate = (form: RegisterFormValues): RegisterErrorKeys => {
    const nextErrors: RegisterErrorKeys = {}

    if (!form.fullName.trim()) {
      nextErrors.fullName = 'fullNameRequired'
    }

    const trimmedEmail = form.email.trim()
    if (!trimmedEmail) {
      nextErrors.email = 'emailRequired'
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'emailInvalid'
    }

    if (!form.institution.trim()) {
      nextErrors.institution = 'institutionRequired'
    }

    if (!form.password) {
      nextErrors.password = 'passwordRequired'
    } else if (form.password.length < 8) {
      nextErrors.password = 'passwordMinLength'
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'confirmPasswordRequired'
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'passwordMismatch'
    }

    return nextErrors
  }

  const clearFieldError = (field: keyof RegisterErrorKeys) => {
    if (errorKeys[field]) {
      setErrorKeys((prev) => ({ ...prev, [field]: undefined }))
    }
    if (submitErrorCode) setSubmitErrorCode(null)
    if (notice) setNotice(null)
    clearError()
  }

  const handleLanguageSelect = (code: LanguageCode) => {
    setValues((prev) => ({ ...prev, preferredLanguage: code }))
    setLanguage(code)
    if (notice) setNotice(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitErrorCode(null)
    setNotice(null)
    clearError()

    const nextErrors = validate(values)
    setErrorKeys(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    try {
      const outcome = await registerStudent(values)
      if (outcome.status === 'authenticated') {
        const destination =
          outcome.user.role === 'faculty' ? '/faculty/dashboard' : '/dashboard'
        navigate(destination, { replace: true })
        return
      }
      if (outcome.status === 'email_verification_required') {
        setNotice({ kind: 'email_verification_required' })
        return
      }
      if (outcome.status === 'provisioning_pending') {
        setNotice({
          kind: 'provisioning_pending',
          errorCode: outcome.errorCode,
        })
        return
      }
      setSubmitErrorCode(outcome.errorCode)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRetryProvisioning = async () => {
    setSubmitErrorCode(null)
    clearError()
    setIsSubmitting(true)
    try {
      const outcome = await completeStudentOnboarding({
        full_name: values.fullName.trim() || null,
        institution: values.institution.trim() || null,
        academic_year: values.academicYear || null,
        preferred_language: values.preferredLanguage,
      })
      if (outcome.status === 'authenticated') {
        const destination =
          outcome.user.role === 'faculty' ? '/faculty/dashboard' : '/dashboard'
        navigate(destination, { replace: true })
        return
      }
      setNotice({ kind: 'provisioning_pending', errorCode: outcome.errorCode })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      mode="register"
      title={t.register.title}
      subtitle={t.register.subtitle}
    >
      <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/90 p-3 text-xs leading-relaxed text-amber-950">
        <ShieldAlert
          className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold">
            {t.register.facultyProvisioningTitle}
          </p>
          <p className="mt-0.5">{t.register.facultyProvisioningMessage}</p>
        </div>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
        <FormInput
          id="register-full-name"
          name="fullName"
          type="text"
          autoComplete="name"
          label={t.register.fullNameLabel}
          placeholder={t.register.fullNamePlaceholder}
          icon={<User className="h-4 w-4" />}
          required
          disabled={isSubmitting}
          value={values.fullName}
          onChange={(e) => {
            setValues((prev) => ({ ...prev, fullName: e.target.value }))
            clearFieldError('fullName')
          }}
          error={
            errorKeys.fullName ? t.validation[errorKeys.fullName] : undefined
          }
        />

        <FormInput
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          label={t.register.emailLabel}
          placeholder={t.register.emailPlaceholder}
          icon={<Mail className="h-4 w-4" />}
          required
          disabled={isSubmitting}
          value={values.email}
          onChange={(e) => {
            setValues((prev) => ({ ...prev, email: e.target.value }))
            clearFieldError('email')
          }}
          error={errorKeys.email ? t.validation[errorKeys.email] : undefined}
        />

        <FormInput
          id="register-institution"
          name="institution"
          type="text"
          autoComplete="organization"
          label={t.register.institutionLabel}
          placeholder={t.register.institutionPlaceholder}
          icon={<Building2 className="h-4 w-4" />}
          required
          disabled={isSubmitting}
          value={values.institution}
          onChange={(e) => {
            setValues((prev) => ({ ...prev, institution: e.target.value }))
            clearFieldError('institution')
          }}
          error={
            errorKeys.institution
              ? t.validation[errorKeys.institution]
              : undefined
          }
        />

        {/* Academic Year (Optional) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="register-academic-year"
              className="block text-sm font-medium text-slate-800"
            >
              {t.register.academicYearLabel}
            </label>
            <span className="text-xs text-slate-500">{t.common.optional}</span>
          </div>
          <div className="relative">
            <span
              className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500"
              aria-hidden="true"
            >
              <Calendar className="h-4 w-4" />
            </span>
            <select
              id="register-academic-year"
              name="academicYear"
              disabled={isSubmitting}
              value={values.academicYear}
              onChange={(e) => {
                setValues((prev) => ({
                  ...prev,
                  academicYear: e.target.value as AcademicYearOption,
                }))
                if (notice) setNotice(null)
              }}
              className="h-11 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-10 pr-9 text-sm text-slate-900 transition-all duration-200 hover:border-slate-500 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100 disabled:opacity-60"
            >
              {ACADEMIC_YEAR_VALUES.map((option) => (
                <option key={option || 'empty'} value={option}>
                  {t.register.academicYearOptions[option]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Preferred Learning Language */}
        <fieldset className="space-y-1.5">
          <legend className="block text-sm font-medium text-slate-800">
            {t.register.preferredLanguageLabel}
            <span className="ml-0.5 text-rose-600" aria-hidden="true">
              *
            </span>
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGE_OPTIONS.map((option) => {
              const isSelected = values.preferredLanguage === option.code
              return (
                <button
                  key={option.code}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleLanguageSelect(option.code)}
                  aria-pressed={isSelected}
                  lang={option.code}
                  className={`flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 text-sm font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:opacity-60 ${
                    isSelected
                      ? 'border-progress-600 bg-progress-50 text-navy-900 ring-1 ring-progress-500/30'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {isSelected && (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-progress-700"
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{option.nativeLabel}</span>
                </button>
              )
            })}
          </div>
          <p className="text-xs text-slate-500">
            {t.register.preferredLanguageHint}
          </p>
        </fieldset>

        {/* Password + Strength Meter */}
        <div className="space-y-2">
          <FormInput
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            label={t.register.passwordLabel}
            placeholder={t.register.passwordPlaceholder}
            hint={t.register.passwordHint}
            icon={<Lock className="h-4 w-4" />}
            required
            disabled={isSubmitting}
            value={values.password}
            onChange={(e) => {
              setValues((prev) => ({ ...prev, password: e.target.value }))
              clearFieldError('password')
            }}
            showPasswordLabel={t.common.showPassword}
            hidePasswordLabel={t.common.hidePassword}
            error={
              errorKeys.password ? t.validation[errorKeys.password] : undefined
            }
          />

          {values.password.length > 0 && (
            <div className="space-y-1" aria-live="polite">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  {t.register.passwordStrengthLabel}
                </span>
                <span className="font-medium text-slate-700">
                  {t.register.passwordStrengthLevels[passwordStrength.key]}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={t.register.passwordStrengthLabel}
                aria-valuemin={0}
                aria-valuemax={4}
                aria-valuenow={passwordStrength.score}
                aria-valuetext={
                  t.register.passwordStrengthLevels[passwordStrength.key]
                }
                className="grid grid-cols-4 gap-1.5"
              >
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className={`h-1.5 rounded-full transition-colors duration-200 ${
                      step <= passwordStrength.score
                        ? passwordStrength.barColor
                        : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <FormInput
          id="register-confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          label={t.register.confirmPasswordLabel}
          placeholder={t.register.confirmPasswordPlaceholder}
          icon={<Lock className="h-4 w-4" />}
          required
          disabled={isSubmitting}
          value={values.confirmPassword}
          onChange={(e) => {
            setValues((prev) => ({ ...prev, confirmPassword: e.target.value }))
            clearFieldError('confirmPassword')
          }}
          showPasswordLabel={t.common.showPassword}
          hidePasswordLabel={t.common.hidePassword}
          error={
            errorKeys.confirmPassword
              ? t.validation[errorKeys.confirmPassword]
              : undefined
          }
        />

        {notice?.kind === 'email_verification_required' && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-progress-100 bg-progress-50 p-3.5 text-sm text-slate-700"
          >
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-progress-700"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-navy-900">
                {t.register.emailVerificationTitle}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
                {t.register.emailVerificationMessage}
              </p>
            </div>
          </div>
        )}

        {notice?.kind === 'provisioning_pending' && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-950"
          >
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
              aria-hidden="true"
            />
            <div className="space-y-2">
              <p className="font-semibold">
                {t.register.provisioningPendingTitle}
              </p>
              <p className="text-xs leading-relaxed">
                {t.register.provisioningPendingMessage}
              </p>
              <p className="text-xs font-medium text-amber-900">
                {t.authErrors[notice.errorCode]}
              </p>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleRetryProvisioning()}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-950 transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:opacity-60"
              >
                {t.register.retryProvisioningButton}
              </button>
            </div>
          </div>
        )}

        {submitErrorCode && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <p className="text-xs leading-relaxed">
              {t.authErrors[submitErrorCode]}
            </p>
          </div>
        )}

        <div className="pt-1">
          <PrimaryButton type="submit" disabled={isSubmitting}>
            {isSubmitting && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>
              {isSubmitting
                ? t.register.creatingAccountButton
                : t.register.submitButton}
            </span>
          </PrimaryButton>
        </div>

        <p className="pt-1 text-center text-sm text-slate-600">
          {t.register.haveAccountPrompt}{' '}
          <Link
            to="/login"
            className="rounded font-semibold text-royal-600 transition-colors hover:text-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            {t.register.signInLink}
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}

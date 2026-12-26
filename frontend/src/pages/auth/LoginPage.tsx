import { AlertCircle, Loader2, Lock, Mail, ShieldCheck, UserPlus } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { FormInput } from '../../components/ui/FormInput'
import { PrimaryButton } from '../../components/ui/PrimaryButton'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import type { AuthTranslation } from '../../i18n/authTranslations'
import type { AuthErrorCode, LoginFormValues } from '../../types/auth'

type LoginErrorKeys = Partial<
  Record<'email' | 'password', keyof AuthTranslation['validation']>
>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginPage() {
  const { t } = useLanguage()
  const {
    login,
    completeStudentOnboarding,
    session,
    isAuthenticated,
    role,
    errorCode: contextErrorCode,
    clearError,
  } = useAuth()
  const navigate = useNavigate()

  const [values, setValues] = useState<LoginFormValues>({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [errorKeys, setErrorKeys] = useState<LoginErrorKeys>({})
  const [submitErrorCode, setSubmitErrorCode] = useState<AuthErrorCode | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isAuthenticated && role) {
      const target = role === 'faculty' ? '/faculty/dashboard' : '/dashboard'
      navigate(target, { replace: true })
    }
  }, [isAuthenticated, role, navigate])

  const activeErrorCode = submitErrorCode ?? contextErrorCode

  const validate = (form: LoginFormValues): LoginErrorKeys => {
    const nextErrors: LoginErrorKeys = {}
    const trimmedEmail = form.email.trim()

    if (!trimmedEmail) {
      nextErrors.email = 'emailRequired'
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'emailInvalid'
    }

    if (!form.password) {
      nextErrors.password = 'passwordRequired'
    } else if (form.password.length < 8) {
      nextErrors.password = 'passwordMinLength'
    }

    return nextErrors
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitErrorCode(null)
    clearError()

    const nextErrors = validate(values)
    setErrorKeys(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    try {
      const outcome = await login(values.email, values.password)
      if (outcome.status === 'authenticated') {
        const destination =
          outcome.user.role === 'faculty' ? '/faculty/dashboard' : '/dashboard'
        navigate(destination, { replace: true })
        return
      }
      setSubmitErrorCode(outcome.errorCode)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCompleteStudentSetup = async () => {
    setSubmitErrorCode(null)
    clearError()
    setIsSubmitting(true)
    try {
      const outcome = await completeStudentOnboarding()
      if (outcome.status === 'authenticated') {
        const destination =
          outcome.user.role === 'faculty' ? '/faculty/dashboard' : '/dashboard'
        navigate(destination, { replace: true })
        return
      }
      setSubmitErrorCode(outcome.errorCode)
    } finally {
      setIsSubmitting(false)
    }
  }

  const clearFieldError = (field: keyof LoginErrorKeys) => {
    if (errorKeys[field]) {
      setErrorKeys((prev) => ({ ...prev, [field]: undefined }))
    }
    if (submitErrorCode) {
      setSubmitErrorCode(null)
    }
    if (contextErrorCode) {
      clearError()
    }
  }

  return (
    <AuthLayout mode="login" title={t.login.title} subtitle={t.login.subtitle}>
      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-5">
        <FormInput
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          label={t.login.emailLabel}
          placeholder={t.login.emailPlaceholder}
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
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          label={t.login.passwordLabel}
          placeholder={t.login.passwordPlaceholder}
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

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <label
            htmlFor="login-remember"
            className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700"
          >
            <input
              id="login-remember"
              type="checkbox"
              checked={values.rememberMe}
              disabled={isSubmitting}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, rememberMe: e.target.checked }))
              }
              className="h-4 w-4 rounded border-slate-400 text-royal-600 accent-royal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            />
            <span>{t.login.rememberMe}</span>
          </label>

          <Link
            to="/forgot-password"
            className="rounded text-sm font-medium text-royal-600 transition-colors hover:text-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            {t.login.forgotPassword}
          </Link>
        </div>

        {activeErrorCode && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed">
                {t.authErrors[activeErrorCode]}
              </p>
            </div>
            {activeErrorCode === 'not_provisioned' && session !== null && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleCompleteStudentSetup()}
                className="inline-flex min-h-9 w-fit cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 disabled:opacity-60"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.access.completeStudentSetupButton}</span>
              </button>
            )}
          </div>
        )}

        <PrimaryButton type="submit" disabled={isSubmitting}>
          {isSubmitting && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          <span>
            {isSubmitting ? t.login.signingInButton : t.login.submitButton}
          </span>
        </PrimaryButton>

        <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/90 p-3 text-xs leading-relaxed text-slate-600">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-royal-600"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-navy-900">
              {t.login.facultyAccessNoteTitle}
            </p>
            <p className="mt-0.5">{t.login.facultyAccessNoteMessage}</p>
          </div>
        </div>

        <p className="pt-1 text-center text-sm text-slate-600">
          {t.login.noAccountPrompt}{' '}
          <Link
            to="/register"
            className="rounded font-semibold text-royal-600 transition-colors hover:text-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            {t.login.createAccountLink}
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}

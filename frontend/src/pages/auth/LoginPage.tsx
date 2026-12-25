import { Info, Lock, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { FormInput } from '../../components/ui/FormInput'
import { PrimaryButton } from '../../components/ui/PrimaryButton'
import { useLanguage } from '../../hooks/useLanguage'
import type { AuthTranslation } from '../../i18n/authTranslations'
import type { LoginFormValues } from '../../types/auth'

type LoginErrorKeys = Partial<
  Record<'email' | 'password', keyof AuthTranslation['validation']>
>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginPage() {
  const { t } = useLanguage()
  const [values, setValues] = useState<LoginFormValues>({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [errorKeys, setErrorKeys] = useState<LoginErrorKeys>({})
  const [showForgotNotice, setShowForgotNotice] = useState(false)
  const [showValidatedNotice, setShowValidatedNotice] = useState(false)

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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setShowForgotNotice(false)

    const nextErrors = validate(values)
    setErrorKeys(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setShowValidatedNotice(false)
      return
    }

    setShowValidatedNotice(true)
  }

  const clearFieldError = (field: keyof LoginErrorKeys) => {
    if (errorKeys[field]) {
      setErrorKeys((prev) => ({ ...prev, [field]: undefined }))
    }
    if (showValidatedNotice) {
      setShowValidatedNotice(false)
    }
  }

  return (
    <AuthLayout mode="login" title={t.login.title} subtitle={t.login.subtitle}>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormInput
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          label={t.login.emailLabel}
          placeholder={t.login.emailPlaceholder}
          icon={<Mail className="h-4 w-4" />}
          required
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
              onChange={(e) =>
                setValues((prev) => ({ ...prev, rememberMe: e.target.checked }))
              }
              className="h-4 w-4 rounded border-slate-400 text-royal-600 accent-royal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            />
            <span>{t.login.rememberMe}</span>
          </label>

          <button
            type="button"
            aria-expanded={showForgotNotice}
            onClick={() => {
              setShowValidatedNotice(false)
              setShowForgotNotice((prev) => !prev)
            }}
            className="cursor-pointer rounded text-sm font-medium text-royal-600 transition-colors hover:text-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            {t.login.forgotPassword}
          </button>
        </div>

        {showForgotNotice && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-violet-soft-100 bg-violet-soft-50 p-3.5 text-sm text-slate-700"
          >
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-violet-soft-600"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-navy-900">
                {t.login.forgotPasswordTitle}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                {t.login.forgotPasswordMessage}
              </p>
            </div>
          </div>
        )}

        {showValidatedNotice && (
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
                {t.common.backendNoticeTitle}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
                {t.login.validatedMessage}
              </p>
            </div>
          </div>
        )}

        <PrimaryButton type="submit">{t.login.submitButton}</PrimaryButton>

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

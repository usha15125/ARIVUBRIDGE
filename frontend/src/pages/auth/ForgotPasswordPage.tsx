import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { FormInput } from '../../components/ui/FormInput'
import { PrimaryButton } from '../../components/ui/PrimaryButton'
import { useLanguage } from '../../hooks/useLanguage'
import type { AuthTranslation } from '../../i18n/authTranslations'
import { PASSWORD_RECOVERY_TRANSLATIONS } from '../../i18n/passwordRecoveryTranslations'
import { requestPasswordReset } from '../../services/authService'
import type { AuthErrorCode } from '../../types/auth'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ForgotPasswordPage() {
  const { language, t } = useLanguage()
  const rt = PASSWORD_RECOVERY_TRANSLATIONS[language].forgot

  const [email, setEmail] = useState('')
  const [validationErrorKey, setValidationErrorKey] = useState<
    keyof AuthTranslation['validation'] | null
  >(null)
  const [submitErrorCode, setSubmitErrorCode] = useState<AuthErrorCode | null>(
    null,
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    setSubmitErrorCode(null)
    const trimmed = email.trim()
    if (!trimmed) {
      setValidationErrorKey('emailRequired')
      return
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      setValidationErrorKey('emailInvalid')
      return
    }
    setValidationErrorKey(null)

    setIsSubmitting(true)
    try {
      const result = await requestPasswordReset(trimmed)
      if (result.errorCode) {
        setSubmitErrorCode(result.errorCode)
        return
      }
      setIsSubmitted(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout mode="forgot-password" title={rt.title} subtitle={rt.subtitle}>
      {isSubmitted ? (
        <div className="space-y-5">
          <div
            role="status"
            className="flex items-start gap-3 rounded-lg border border-progress-100 bg-progress-50 p-4 text-sm text-navy-900"
          >
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-progress-700"
              aria-hidden="true"
            />
            <div className="space-y-1.5">
              <p className="font-semibold text-navy-900">{rt.successTitle}</p>
              <p className="text-xs leading-relaxed text-slate-700">
                {rt.successMessage}
              </p>
              <p className="text-xs leading-relaxed text-slate-600">
                {rt.successHint}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setIsSubmitted(false)
                setSubmitErrorCode(null)
              }}
              className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              {rt.sendAnotherButton}
            </button>
            <Link
              to="/login"
              className="inline-flex h-11 flex-1 items-center justify-center rounded-lg border border-royal-700/20 bg-royal-600 px-4 text-sm font-semibold text-white shadow-[var(--shadow-button)] transition-colors hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              {rt.backToSignIn}
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          noValidate
          className="space-y-5"
        >
          <FormInput
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            label={rt.emailLabel}
            placeholder={rt.emailPlaceholder}
            icon={<Mail className="h-4 w-4" />}
            required
            disabled={isSubmitting}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (validationErrorKey) setValidationErrorKey(null)
              if (submitErrorCode) setSubmitErrorCode(null)
            }}
            error={
              validationErrorKey ? t.validation[validationErrorKey] : undefined
            }
          />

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

          <PrimaryButton type="submit" disabled={isSubmitting}>
            {isSubmitting && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>{isSubmitting ? rt.sendingButton : rt.submitButton}</span>
          </PrimaryButton>

          <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/90 p-3 text-xs leading-relaxed text-slate-600">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-royal-600"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-navy-900">
                {rt.securityNoteTitle}
              </p>
              <p className="mt-0.5">{rt.securityNoteMessage}</p>
            </div>
          </div>

          <p className="pt-1 text-center text-sm text-slate-600">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded font-semibold text-royal-600 transition-colors hover:text-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{rt.backToSignIn}</span>
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  )
}

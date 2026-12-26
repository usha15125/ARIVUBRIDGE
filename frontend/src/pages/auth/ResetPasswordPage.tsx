import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { FormInput } from '../../components/ui/FormInput'
import { PrimaryButton } from '../../components/ui/PrimaryButton'
import { isSupabaseConfigured } from '../../config/env'
import { useLanguage } from '../../hooks/useLanguage'
import type { AuthTranslation } from '../../i18n/authTranslations'
import { PASSWORD_RECOVERY_TRANSLATIONS } from '../../i18n/passwordRecoveryTranslations'
import {
  exchangeRecoveryCode,
  getCurrentSession,
  parseRecoveryUrlParams,
  signOutAccount,
  subscribeToAuthStateChanges,
  updateRecoveredPassword,
} from '../../services/authService'
import type { AuthErrorCode } from '../../types/auth'

type ResetStage = 'verifying' | 'ready' | 'invalid' | 'success'

type ResetErrorKeys = Partial<
  Record<
    'newPassword' | 'confirmPassword',
    keyof AuthTranslation['validation']
  >
>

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

function scrubSensitiveUrlParams() {
  if (typeof window === 'undefined' || !window.history?.replaceState) return
  if (window.location.search || window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname)
  }
}

export function ResetPasswordPage() {
  const { language, t } = useLanguage()
  const rt = PASSWORD_RECOVERY_TRANSLATIONS[language].reset

  const [stage, setStage] = useState<ResetStage>(() =>
    isSupabaseConfigured() ? 'verifying' : 'invalid',
  )
  const [linkErrorCode, setLinkErrorCode] = useState<AuthErrorCode | null>(() =>
    isSupabaseConfigured() ? null : 'config_missing',
  )
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errorKeys, setErrorKeys] = useState<ResetErrorKeys>({})
  const [submitErrorCode, setSubmitErrorCode] = useState<AuthErrorCode | null>(
    null,
  )
  const [isSubmitting, setIsSubmitting] = useState(false)

  const initStartedRef = useRef(false)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true

    if (!isSupabaseConfigured()) {
      return () => {
        mountedRef.current = false
      }
    }

    if (initStartedRef.current) {
      return () => {
        mountedRef.current = false
      }
    }
    initStartedRef.current = true

    let recoveryConfirmed = false

    const unsubscribe = subscribeToAuthStateChanges((event, session) => {
      if (!mountedRef.current) return
      if (event === 'PASSWORD_RECOVERY' && session) {
        recoveryConfirmed = true
        scrubSensitiveUrlParams()
        setLinkErrorCode(null)
        setStage('ready')
      }
    })

    const establishRecoverySession = async () => {
      const urlParams = parseRecoveryUrlParams(window.location)

      if (urlParams.hasError) {
        scrubSensitiveUrlParams()
        if (!mountedRef.current) return
        setLinkErrorCode(urlParams.errorCode ?? 'invalid_recovery_link')
        setStage('invalid')
        return
      }

      if (urlParams.code) {
        const result = await exchangeRecoveryCode(urlParams.code)
        scrubSensitiveUrlParams()
        if (!mountedRef.current) return
        if (result.session) {
          recoveryConfirmed = true
          setLinkErrorCode(null)
          setStage('ready')
        } else {
          setLinkErrorCode(result.errorCode ?? 'invalid_recovery_link')
          setStage('invalid')
        }
        return
      }

      const sessionResult = await getCurrentSession()
      if (!mountedRef.current || recoveryConfirmed) {
        scrubSensitiveUrlParams()
        return
      }

      if (urlParams.hasTokenParams || urlParams.isRecoveryType) {
        scrubSensitiveUrlParams()
      }

      if (sessionResult.session) {
        setLinkErrorCode(null)
        setStage('ready')
        return
      }

      setLinkErrorCode(sessionResult.errorCode ?? 'invalid_recovery_link')
      setStage('invalid')
    }

    void establishRecoverySession()

    return () => {
      mountedRef.current = false
      unsubscribe()
    }
  }, [])

  const passwordStrength = getPasswordStrength(newPassword)

  const validate = (): ResetErrorKeys => {
    const next: ResetErrorKeys = {}
    if (!newPassword) {
      next.newPassword = 'passwordRequired'
    } else if (newPassword.length < 8) {
      next.newPassword = 'passwordMinLength'
    }

    if (!confirmPassword) {
      next.confirmPassword = 'confirmPasswordRequired'
    } else if (newPassword !== confirmPassword) {
      next.confirmPassword = 'passwordMismatch'
    }
    return next
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting || stage !== 'ready') return

    setSubmitErrorCode(null)
    const nextErrors = validate()
    setErrorKeys(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      const result = await updateRecoveredPassword(newPassword)
      if (result.errorCode) {
        setSubmitErrorCode(result.errorCode)
        return
      }

      // Immediately drop plaintext passwords from component state and end the
      // temporary recovery session so the user signs in cleanly with their new
      // password and backend role verification runs fresh.
      setNewPassword('')
      setConfirmPassword('')
      await signOutAccount()
      if (mountedRef.current) {
        setStage('success')
      }
    } finally {
      if (mountedRef.current) {
        setIsSubmitting(false)
      }
    }
  }

  return (
    <AuthLayout mode="reset-password" title={rt.title} subtitle={rt.subtitle}>
      {stage === 'verifying' && (
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 py-8 text-center"
        >
          <Loader2
            className="h-7 w-7 animate-spin text-royal-600"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-slate-700">
            {rt.verifyingLink}
          </p>
        </div>
      )}

      {stage === 'invalid' && (
        <div className="space-y-5">
          <div
            role="alert"
            className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
          >
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-semibold text-rose-950">
                {rt.invalidLinkTitle}
              </p>
              <p className="text-xs leading-relaxed text-rose-900">
                {linkErrorCode && linkErrorCode !== 'invalid_recovery_link'
                  ? t.authErrors[linkErrorCode]
                  : rt.invalidLinkMessage}
              </p>
            </div>
          </div>

          <Link
            to="/forgot-password"
            className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-royal-700/20 bg-royal-600 px-4 text-sm font-semibold text-white shadow-[var(--shadow-button)] transition-colors hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            {rt.requestNewLinkButton}
          </Link>

          <p className="text-center text-sm text-slate-600">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded font-semibold text-royal-600 transition-colors hover:text-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{rt.backToSignIn}</span>
            </Link>
          </p>
        </div>
      )}

      {stage === 'success' && (
        <div className="space-y-5">
          <div
            role="status"
            className="flex items-start gap-3 rounded-lg border border-progress-100 bg-progress-50 p-4 text-sm text-navy-900"
          >
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-progress-700"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-semibold text-navy-900">{rt.successTitle}</p>
              <p className="text-xs leading-relaxed text-slate-700">
                {rt.successMessage}
              </p>
            </div>
          </div>

          <Link
            to="/login"
            className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-royal-700/20 bg-royal-600 px-4 text-sm font-semibold text-white shadow-[var(--shadow-button)] transition-colors hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            {rt.goToSignInButton}
          </Link>
        </div>
      )}

      {stage === 'ready' && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          noValidate
          className="space-y-5"
        >
          <div className="space-y-2">
            <FormInput
              id="reset-new-password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              label={rt.newPasswordLabel}
              placeholder={rt.newPasswordPlaceholder}
              hint={rt.passwordHint}
              icon={<Lock className="h-4 w-4" />}
              required
              disabled={isSubmitting}
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value)
                if (errorKeys.newPassword) {
                  setErrorKeys((prev) => ({ ...prev, newPassword: undefined }))
                }
                if (submitErrorCode) setSubmitErrorCode(null)
              }}
              showPasswordLabel={t.common.showPassword}
              hidePasswordLabel={t.common.hidePassword}
              error={
                errorKeys.newPassword
                  ? t.validation[errorKeys.newPassword]
                  : undefined
              }
            />

            {newPassword && (
              <div className="space-y-1" aria-live="polite">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">
                    {t.register.passwordStrengthLabel}
                  </span>
                  <span className="font-semibold text-navy-900">
                    {t.register.passwordStrengthLevels[passwordStrength.key]}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <span
                      key={step}
                      className={`h-1.5 rounded-full transition-colors ${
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
            id="reset-confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            label={rt.confirmPasswordLabel}
            placeholder={rt.confirmPasswordPlaceholder}
            icon={<Lock className="h-4 w-4" />}
            required
            disabled={isSubmitting}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value)
              if (errorKeys.confirmPassword) {
                setErrorKeys((prev) => ({
                  ...prev,
                  confirmPassword: undefined,
                }))
              }
              if (submitErrorCode) setSubmitErrorCode(null)
            }}
            showPasswordLabel={t.common.showPassword}
            hidePasswordLabel={t.common.hidePassword}
            error={
              errorKeys.confirmPassword
                ? t.validation[errorKeys.confirmPassword]
                : undefined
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
            <span>{isSubmitting ? rt.updatingButton : rt.submitButton}</span>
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

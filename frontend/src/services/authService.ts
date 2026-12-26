import type { AuthChangeEvent, Session } from '@supabase/supabase-js'
import { getPasswordResetRedirectUrl } from '../config/env'
import { getSupabaseClient } from '../lib/supabaseClient'
import type {
  AcademicYearOption,
  AuthErrorCode,
  LanguageCode,
  RegisterFormValues,
  StudentProvisionPayload,
} from '../types/auth'
import { ApiError } from './apiClient'

const VALID_ACADEMIC_YEARS = new Set<Exclude<AcademicYearOption, ''>>([
  'year_1',
  'year_2',
  'year_3',
  'year_4',
  'postgraduate',
])

const VALID_LANGUAGES = new Set<LanguageCode>(['en', 'ta', 'hi'])

/**
 * Extracts strictly non-privileged onboarding metadata from a verified Supabase
 * session's user_metadata for POST /api/v1/auth/provision-student.
 *
 * SECURITY: Never reads or forwards role, is_active, UUID, email, or any
 * unexpected property. The backend rejects extra fields and always assigns
 * role="student" for new accounts.
 */
export function extractSafeStudentProvisionPayload(
  session: Session | null,
): StudentProvisionPayload {
  const metadata = session?.user?.user_metadata
  if (!metadata || typeof metadata !== 'object') {
    return {}
  }
  const record = metadata as Record<string, unknown>
  const payload: StudentProvisionPayload = {}

  if (typeof record.full_name === 'string') {
    const trimmed = record.full_name.trim().slice(0, 160)
    if (trimmed) payload.full_name = trimmed
  }
  if (typeof record.institution === 'string') {
    const trimmed = record.institution.trim().slice(0, 200)
    if (trimmed) payload.institution = trimmed
  }
  if (
    typeof record.academic_year === 'string' &&
    VALID_ACADEMIC_YEARS.has(record.academic_year as Exclude<AcademicYearOption, ''>)
  ) {
    payload.academic_year = record.academic_year as Exclude<AcademicYearOption, ''>
  }
  if (
    typeof record.preferred_language === 'string' &&
    VALID_LANGUAGES.has(record.preferred_language as LanguageCode)
  ) {
    payload.preferred_language = record.preferred_language as LanguageCode
  }

  return payload
}

export interface SessionCheckResult {
  session: Session | null
  errorCode: AuthErrorCode | null
}

/**
 * Maps Supabase Auth errors to safe, localizable error codes without leaking
 * internal server messages or credentials.
 */
export function mapSupabaseAuthError(error: unknown): AuthErrorCode {
  if (!error || typeof error !== 'object') return 'generic_error'
  const candidate = error as { message?: string; status?: number; code?: string }
  const msg = (candidate.message ?? '').toLowerCase()
  const code = (candidate.code ?? '').toLowerCase()

  if (
    msg.includes('invalid login credentials') ||
    code === 'invalid_credentials'
  ) {
    return 'invalid_credentials'
  }
  if (msg.includes('email not confirmed') || code === 'email_not_confirmed') {
    return 'email_not_confirmed'
  }
  if (
    msg.includes('already registered') ||
    msg.includes('already exists') ||
    code === 'user_already_exists'
  ) {
    return 'user_already_exists'
  }
  if (
    msg.includes('new password should be different') ||
    msg.includes('same password') ||
    code === 'same_password'
  ) {
    return 'same_password'
  }
  if (
    code === 'otp_expired' ||
    code === 'bad_code_verifier' ||
    code === 'flow_state_expired' ||
    code === 'flow_state_not_found' ||
    msg.includes('expired') ||
    msg.includes('invalid grant') ||
    msg.includes('code verifier') ||
    msg.includes('flow state') ||
    msg.includes('auth session missing')
  ) {
    return 'invalid_recovery_link'
  }
  if (msg.includes('password') && (msg.includes('weak') || msg.includes('least'))) {
    return 'weak_password'
  }
  if (candidate.status === 429 || msg.includes('rate limit')) {
    return 'rate_limited'
  }
  if (
    msg.includes('failed to fetch') ||
    msg.includes('network') ||
    candidate.status === 0
  ) {
    return 'network_error'
  }
  return 'generic_error'
}

/** Maps FastAPI auth/me errors to safe, localizable error codes. */
export function mapBackendAuthError(error: unknown): {
  status: 'unauthenticated' | 'unauthorized' | 'error'
  errorCode: AuthErrorCode
} {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return { status: 'unauthenticated', errorCode: 'session_expired' }
    }
    if (error.status === 403) {
      const lowered = error.message.toLowerCase()
      if (lowered.includes('inactive')) {
        return { status: 'unauthorized', errorCode: 'account_inactive' }
      }
      if (lowered.includes('verify your email')) {
        return { status: 'unauthorized', errorCode: 'email_not_confirmed' }
      }
      return { status: 'unauthorized', errorCode: 'not_provisioned' }
    }
    if (error.status === 503) {
      return { status: 'error', errorCode: 'auth_not_configured' }
    }
    if (error.status === 0) {
      return { status: 'error', errorCode: 'backend_unreachable' }
    }
    return { status: 'error', errorCode: 'generic_error' }
  }
  return { status: 'error', errorCode: 'backend_unreachable' }
}

/** Returns true if a Supabase session's expiry timestamp has already passed. */
export function isSessionExpired(session: Session | null): boolean {
  if (!session) return true
  if (typeof session.expires_at !== 'number') return false
  const nowSeconds = Math.floor(Date.now() / 1000)
  return session.expires_at <= nowSeconds
}

export async function getCurrentSession(): Promise<SessionCheckResult> {
  const client = getSupabaseClient()
  if (!client) {
    return { session: null, errorCode: 'config_missing' }
  }
  try {
    const { data, error } = await client.auth.getSession()
    if (error) {
      return { session: null, errorCode: mapSupabaseAuthError(error) }
    }
    if (data.session && isSessionExpired(data.session)) {
      await client.auth.signOut({ scope: 'local' })
      return { session: null, errorCode: 'session_expired' }
    }
    return { session: data.session, errorCode: null }
  } catch (err) {
    return { session: null, errorCode: mapSupabaseAuthError(err) }
  }
}

export async function signInWithEmailPassword(
  email: string,
  password: string,
): Promise<{ session: Session | null; errorCode: AuthErrorCode | null }> {
  const client = getSupabaseClient()
  if (!client) {
    return { session: null, errorCode: 'config_missing' }
  }
  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error || !data.session) {
      return {
        session: null,
        errorCode: error ? mapSupabaseAuthError(error) : 'invalid_credentials',
      }
    }
    return { session: data.session, errorCode: null }
  } catch (err) {
    return { session: null, errorCode: mapSupabaseAuthError(err) }
  }
}

/**
 * Registers a new student identity with Supabase Auth.
 *
 * SECURITY: Public registration NEVER sends or grants a faculty/admin role.
 * The backend PostgreSQL ``users`` table remains the sole authority for roles.
 * Passwords are sent directly to Supabase Auth and never saved to localStorage.
 */
export async function registerStudentAccount(
  values: RegisterFormValues,
): Promise<{
  session: Session | null
  needsEmailVerification: boolean
  errorCode: AuthErrorCode | null
}> {
  const client = getSupabaseClient()
  if (!client) {
    return {
      session: null,
      needsEmailVerification: false,
      errorCode: 'config_missing',
    }
  }
  try {
    const { data, error } = await client.auth.signUp({
      email: values.email.trim(),
      password: values.password,
      options: {
        data: {
          full_name: values.fullName.trim(),
          institution: values.institution.trim(),
          academic_year: values.academicYear || null,
          preferred_language: values.preferredLanguage,
        },
      },
    })
    if (error) {
      return {
        session: null,
        needsEmailVerification: false,
        errorCode: mapSupabaseAuthError(error),
      }
    }
    if (!data.session) {
      return {
        session: null,
        needsEmailVerification: true,
        errorCode: null,
      }
    }
    return {
      session: data.session,
      needsEmailVerification: false,
      errorCode: null,
    }
  } catch (err) {
    return {
      session: null,
      needsEmailVerification: false,
      errorCode: mapSupabaseAuthError(err),
    }
  }
}

export async function signOutAccount(): Promise<{ errorCode: AuthErrorCode | null }> {
  const client = getSupabaseClient()
  if (!client) {
    return { errorCode: null }
  }
  try {
    const { error } = await client.auth.signOut()
    if (error) {
      return { errorCode: mapSupabaseAuthError(error) }
    }
    return { errorCode: null }
  } catch (err) {
    return { errorCode: mapSupabaseAuthError(err) }
  }
}

export interface RecoveryUrlParams {
  hasError: boolean
  errorCode: AuthErrorCode | null
  code: string | null
  isRecoveryType: boolean
  hasTokenParams: boolean
}

/**
 * Safely inspects query and hash parameters on the password reset page without
 * logging or returning raw error descriptions or token values.
 */
export function parseRecoveryUrlParams(location: {
  search: string
  hash: string
}): RecoveryUrlParams {
  const searchParams = new URLSearchParams(
    location.search.startsWith('?') ? location.search.slice(1) : location.search,
  )
  const rawHash = location.hash.startsWith('#')
    ? location.hash.slice(1)
    : location.hash
  const hashParams = new URLSearchParams(rawHash)

  const errValue =
    hashParams.get('error') ??
    searchParams.get('error') ??
    hashParams.get('error_code') ??
    searchParams.get('error_code')

  const type = hashParams.get('type') ?? searchParams.get('type')
  const code = searchParams.get('code')
  const hasTokenParams =
    hashParams.has('access_token') || hashParams.has('refresh_token')

  return {
    hasError: Boolean(errValue),
    errorCode: errValue ? 'invalid_recovery_link' : null,
    code: code && code.trim() ? code.trim() : null,
    isRecoveryType: type === 'recovery',
    hasTokenParams,
  }
}

/**
 * Requests a Supabase Auth password recovery email.
 *
 * SECURITY: Always sends a strict same-origin /reset-password redirect URL.
 * Never reveals whether an email exists in Supabase Auth or creates users.
 */
export async function requestPasswordReset(
  email: string,
): Promise<{ errorCode: AuthErrorCode | null }> {
  const client = getSupabaseClient()
  if (!client) {
    return { errorCode: 'config_missing' }
  }
  const trimmedEmail = email.trim()
  if (!trimmedEmail) {
    return { errorCode: 'generic_error' }
  }
  try {
    const redirectTo = getPasswordResetRedirectUrl()
    const { error } = await client.auth.resetPasswordForEmail(trimmedEmail, {
      redirectTo,
    })
    if (error) {
      return { errorCode: mapSupabaseAuthError(error) }
    }
    return { errorCode: null }
  } catch (err) {
    return { errorCode: mapSupabaseAuthError(err) }
  }
}

/**
 * Exchanges a one-time PKCE recovery code from the URL query string for a
 * Supabase recovery session.
 */
export async function exchangeRecoveryCode(
  code: string,
): Promise<{ session: Session | null; errorCode: AuthErrorCode | null }> {
  const client = getSupabaseClient()
  if (!client) {
    return { session: null, errorCode: 'config_missing' }
  }
  try {
    const { data, error } = await client.auth.exchangeCodeForSession(code)
    if (error || !data.session) {
      return {
        session: null,
        errorCode: error ? mapSupabaseAuthError(error) : 'invalid_recovery_link',
      }
    }
    return { session: data.session, errorCode: null }
  } catch (err) {
    return { session: null, errorCode: mapSupabaseAuthError(err) }
  }
}

/**
 * Updates the password for the currently active Supabase recovery session.
 * Never persists or logs the password locally.
 */
export async function updateRecoveredPassword(
  newPassword: string,
): Promise<{ errorCode: AuthErrorCode | null }> {
  const client = getSupabaseClient()
  if (!client) {
    return { errorCode: 'config_missing' }
  }
  if (newPassword.length < 8) {
    return { errorCode: 'weak_password' }
  }
  try {
    const { error } = await client.auth.updateUser({
      password: newPassword,
    })
    if (error) {
      return { errorCode: mapSupabaseAuthError(error) }
    }
    return { errorCode: null }
  } catch (err) {
    return { errorCode: mapSupabaseAuthError(err) }
  }
}

export function subscribeToAuthStateChanges(
  handler: (event: AuthChangeEvent, session: Session | null) => void,
): () => void {
  const client = getSupabaseClient()
  if (!client) {
    return () => {}
  }
  const { data } = client.auth.onAuthStateChange(handler)
  return () => {
    data.subscription.unsubscribe()
  }
}

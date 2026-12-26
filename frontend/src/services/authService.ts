import type { AuthChangeEvent, Session } from '@supabase/supabase-js'
import { getSupabaseClient } from '../lib/supabaseClient'
import type {
  AuthErrorCode,
  RegisterFormValues,
} from '../types/auth'
import { ApiError } from './apiClient'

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

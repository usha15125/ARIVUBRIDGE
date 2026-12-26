import type { Session } from '@supabase/supabase-js'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { isSupabaseConfigured } from '../config/env'
import { fetchCurrentUser, provisionStudentAccount } from '../services/apiClient'
import {
  extractSafeStudentProvisionPayload,
  getCurrentSession,
  isSessionExpired,
  mapBackendAuthError,
  registerStudentAccount,
  signInWithEmailPassword,
  signOutAccount,
  subscribeToAuthStateChanges,
} from '../services/authService'
import type {
  AuthErrorCode,
  AuthLoginOutcome,
  AuthRegistrationOutcome,
  AuthStatus,
  AuthenticatedUser,
  RegisterFormValues,
  StudentProvisionPayload,
} from '../types/auth'
import { AuthContext } from './authContextInstance'

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured()

  const [status, setStatus] = useState<AuthStatus>(
    configured ? 'loading' : 'unauthenticated',
  )
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<AuthenticatedUser | null>(null)
  const [errorCode, setErrorCode] = useState<AuthErrorCode | null>(
    configured ? null : 'config_missing',
  )

  const verifiedTokenRef = useRef<string | null>(null)
  const verifiedUserRef = useRef<AuthenticatedUser | null>(null)
  const inflightAbortRef = useRef<AbortController | null>(null)
  const provisioningInFlightRef = useRef(false)
  const mountedRef = useRef(true)

  const cancelInflight = useCallback(() => {
    if (inflightAbortRef.current) {
      inflightAbortRef.current.abort()
      inflightAbortRef.current = null
    }
  }, [])

  const applyUnauthenticated = useCallback(
    (nextError: AuthErrorCode | null) => {
      verifiedTokenRef.current = null
      verifiedUserRef.current = null
      setSession(null)
      setUser(null)
      setErrorCode(nextError)
      setStatus('unauthenticated')
    },
    [],
  )

  /**
   * Verifies a Supabase access token against FastAPI GET /api/v1/auth/me.
   * Deduplicates repeated checks for the same already-verified token unless
   * ``force`` is true.
   */
  const verifySessionWithBackend = useCallback(
    async (
      nextSession: Session,
      options?: { force?: boolean },
    ): Promise<AuthLoginOutcome> => {
      if (isSessionExpired(nextSession)) {
        await signOutAccount()
        if (mountedRef.current) {
          applyUnauthenticated('session_expired')
        }
        return { status: 'unauthorized', errorCode: 'session_expired' }
      }

      const token = nextSession.access_token
      if (
        !options?.force &&
        verifiedTokenRef.current === token &&
        verifiedUserRef.current !== null
      ) {
        return { status: 'authenticated', user: verifiedUserRef.current }
      }

      cancelInflight()
      const controller = new AbortController()
      inflightAbortRef.current = controller

      if (mountedRef.current) {
        setSession(nextSession)
        setStatus('loading')
        setErrorCode(null)
      }

      try {
        const verifiedUser = await fetchCurrentUser(token, controller.signal)
        if (!mountedRef.current || controller.signal.aborted) {
          return { status: 'authenticated', user: verifiedUser }
        }

        if (!verifiedUser.is_active) {
          verifiedTokenRef.current = null
          verifiedUserRef.current = null
          setUser(null)
          setErrorCode('account_inactive')
          setStatus('unauthorized')
          return { status: 'unauthorized', errorCode: 'account_inactive' }
        }

        verifiedTokenRef.current = token
        verifiedUserRef.current = verifiedUser
        setSession(nextSession)
        setUser(verifiedUser)
        setErrorCode(null)
        setStatus('authenticated')
        return { status: 'authenticated', user: verifiedUser }
      } catch (err) {
        if (controller.signal.aborted) {
          return { status: 'error', errorCode: 'generic_error' }
        }
        const mapped = mapBackendAuthError(err)
        if (!mountedRef.current) {
          return mapped.status === 'error'
            ? { status: 'error', errorCode: mapped.errorCode }
            : { status: 'unauthorized', errorCode: mapped.errorCode }
        }

        if (mapped.status === 'unauthenticated') {
          await signOutAccount()
          applyUnauthenticated(mapped.errorCode)
          return { status: 'unauthorized', errorCode: mapped.errorCode }
        }

        verifiedTokenRef.current = null
        verifiedUserRef.current = null
        setSession(nextSession)
        setUser(null)
        setErrorCode(mapped.errorCode)
        setStatus(mapped.status)
        return mapped.status === 'error'
          ? { status: 'error', errorCode: mapped.errorCode }
          : { status: 'unauthorized', errorCode: mapped.errorCode }
      } finally {
        if (inflightAbortRef.current === controller) {
          inflightAbortRef.current = null
        }
      }
    },
    [applyUnauthenticated, cancelInflight],
  )

  const isOnResetPasswordRoute = () =>
    typeof window !== 'undefined' &&
    window.location.pathname === '/reset-password'

  useEffect(() => {
    mountedRef.current = true
    if (!configured) {
      return () => {
        mountedRef.current = false
        cancelInflight()
      }
    }

    const restore = async () => {
      // Let ResetPasswordPage manage temporary recovery sessions without
      // triggering premature /auth/me redirects or unprovisioned errors.
      if (isOnResetPasswordRoute()) {
        setStatus('unauthenticated')
        return
      }
      const result = await getCurrentSession()
      if (!mountedRef.current) return
      if (!result.session) {
        applyUnauthenticated(result.errorCode)
        return
      }
      await verifySessionWithBackend(result.session)
    }

    void restore()

    const unsubscribe = subscribeToAuthStateChanges((event, nextSession) => {
      if (!mountedRef.current) return

      if (event === 'PASSWORD_RECOVERY') {
        // Keep user on the password reset screen; do not treat recovery as a
        // completed dashboard login.
        cancelInflight()
        verifiedTokenRef.current = null
        verifiedUserRef.current = null
        setSession(nextSession)
        setUser(null)
        setErrorCode(null)
        setStatus('unauthenticated')
        return
      }

      if (event === 'SIGNED_OUT' || !nextSession) {
        cancelInflight()
        applyUnauthenticated(null)
        return
      }

      if (isOnResetPasswordRoute()) {
        return
      }

      if (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN') {
        // Avoid redundant /auth/me calls when the token is already verified.
        if (verifiedTokenRef.current === nextSession.access_token) {
          return
        }
        void verifySessionWithBackend(nextSession)
      }
    })

    return () => {
      mountedRef.current = false
      cancelInflight()
      unsubscribe()
    }
  }, [applyUnauthenticated, cancelInflight, configured, verifySessionWithBackend])

  const runStudentProvisionAndVerify = useCallback(
    async (
      targetSession: Session,
      payload: StudentProvisionPayload = {},
    ): Promise<AuthLoginOutcome> => {
      if (isSessionExpired(targetSession)) {
        await signOutAccount()
        if (mountedRef.current) {
          applyUnauthenticated('session_expired')
        }
        return { status: 'unauthorized', errorCode: 'session_expired' }
      }

      if (provisioningInFlightRef.current) {
        return { status: 'error', errorCode: 'generic_error' }
      }

      provisioningInFlightRef.current = true
      if (mountedRef.current) {
        setSession(targetSession)
        setStatus('loading')
        setErrorCode(null)
      }

      try {
        await provisionStudentAccount(targetSession.access_token, payload)
      } catch (err) {
        const mapped = mapBackendAuthError(err)
        if (mountedRef.current) {
          if (mapped.status === 'unauthenticated') {
            await signOutAccount()
            applyUnauthenticated(mapped.errorCode)
          } else {
            setSession(targetSession)
            setUser(null)
            setErrorCode(mapped.errorCode)
            setStatus(mapped.status)
          }
        }
        return mapped.status === 'error'
          ? { status: 'error', errorCode: mapped.errorCode }
          : { status: 'unauthorized', errorCode: mapped.errorCode }
      } finally {
        provisioningInFlightRef.current = false
      }

      return verifySessionWithBackend(targetSession, { force: true })
    },
    [applyUnauthenticated, verifySessionWithBackend],
  )

  const login = useCallback(
    async (email: string, password: string): Promise<AuthLoginOutcome> => {
      if (!isSupabaseConfigured()) {
        applyUnauthenticated('config_missing')
        return { status: 'error', errorCode: 'config_missing' }
      }

      const result = await signInWithEmailPassword(email, password)
      if (!result.session) {
        const nextErr = result.errorCode ?? 'invalid_credentials'
        setErrorCode(nextErr)
        setStatus('unauthenticated')
        return { status: 'error', errorCode: nextErr }
      }

      const verification = await verifySessionWithBackend(result.session, {
        force: true,
      })

      // Complete first-time provisioning for students who confirmed their email
      // link before signing in (signUp returned no session while verification
      // was pending). Backend remains the sole authority for roles and always
      // assigns "student" for new accounts.
      if (
        verification.status === 'unauthorized' &&
        verification.errorCode === 'not_provisioned'
      ) {
        return runStudentProvisionAndVerify(
          result.session,
          extractSafeStudentProvisionPayload(result.session),
        )
      }

      return verification
    },
    [applyUnauthenticated, runStudentProvisionAndVerify, verifySessionWithBackend],
  )

  const registerStudent = useCallback(
    async (values: RegisterFormValues): Promise<AuthRegistrationOutcome> => {
      if (!isSupabaseConfigured()) {
        setErrorCode('config_missing')
        return { status: 'error', errorCode: 'config_missing' }
      }

      const result = await registerStudentAccount(values)
      if (result.errorCode) {
        setErrorCode(result.errorCode)
        return { status: 'error', errorCode: result.errorCode }
      }

      if (result.needsEmailVerification || !result.session) {
        return {
          status: 'email_verification_required',
          email: values.email.trim(),
        }
      }

      const provisionPayload: StudentProvisionPayload = {
        full_name: values.fullName.trim() || null,
        institution: values.institution.trim() || null,
        academic_year: values.academicYear || null,
        preferred_language: values.preferredLanguage,
      }

      const verification = await runStudentProvisionAndVerify(
        result.session,
        provisionPayload,
      )
      if (verification.status === 'authenticated') {
        return { status: 'authenticated', user: verification.user }
      }

      return {
        status: 'provisioning_pending',
        email: values.email.trim(),
        errorCode: verification.errorCode,
      }
    },
    [runStudentProvisionAndVerify],
  )

  const completeStudentOnboarding = useCallback(
    async (payload?: StudentProvisionPayload): Promise<AuthLoginOutcome> => {
      if (!isSupabaseConfigured()) {
        applyUnauthenticated('config_missing')
        return { status: 'error', errorCode: 'config_missing' }
      }
      const activeSession = session ?? (await getCurrentSession()).session
      if (!activeSession) {
        applyUnauthenticated('session_expired')
        return { status: 'unauthorized', errorCode: 'session_expired' }
      }
      const resolvedPayload =
        payload ?? extractSafeStudentProvisionPayload(activeSession)
      return runStudentProvisionAndVerify(activeSession, resolvedPayload)
    },
    [applyUnauthenticated, runStudentProvisionAndVerify, session],
  )

  const logout = useCallback(async () => {
    cancelInflight()
    await signOutAccount()
    if (mountedRef.current) {
      applyUnauthenticated(null)
    }
  }, [applyUnauthenticated, cancelInflight])

  const refreshUser = useCallback(async () => {
    if (!session) {
      const result = await getCurrentSession()
      if (!result.session) {
        applyUnauthenticated(result.errorCode)
        return
      }
      await verifySessionWithBackend(result.session, { force: true })
      return
    }
    await verifySessionWithBackend(session, { force: true })
  }, [applyUnauthenticated, session, verifySessionWithBackend])

  const clearError = useCallback(() => {
    setErrorCode(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        status,
        session,
        user,
        role: user?.role ?? null,
        errorCode,
        isConfigured: configured,
        isLoading: status === 'loading',
        isAuthenticated: status === 'authenticated' && user !== null,
        login,
        registerStudent,
        completeStudentOnboarding,
        logout,
        refreshUser,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

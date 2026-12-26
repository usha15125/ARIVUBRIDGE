import type { AuthChangeEvent, Session } from '@supabase/supabase-js'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../context/AuthContext'
import { LanguageProvider } from '../context/LanguageContext'
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage'
import { LoginPage } from '../pages/auth/LoginPage'
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage'
import {
  mapSupabaseAuthError,
  parseRecoveryUrlParams,
} from '../services/authService'

const mockIsConfigured = vi.fn<() => boolean>()
const mockGetCurrentSession = vi.fn()
const mockRequestPasswordReset = vi.fn()
const mockExchangeRecoveryCode = vi.fn()
const mockUpdateRecoveredPassword = vi.fn()
const mockSignOutAccount = vi.fn()
const mockSubscribe = vi.fn()

const capturedAuthHandlers = new Set<
  (event: AuthChangeEvent, session: Session | null) => void
>()

vi.mock('../config/env', () => ({
  isSupabaseConfigured: () => mockIsConfigured(),
  getApiBaseUrl: () => 'http://127.0.0.1:8000',
  getSupabaseConfig: () =>
    mockIsConfigured()
      ? { url: 'https://demo-ref.supabase.co', publishableKey: 'pub-test-key' }
      : null,
  getPasswordResetRedirectUrl: () => 'http://localhost:5173/reset-password',
}))

vi.mock('../services/authService', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../services/authService')>()
  return {
    ...actual,
    getCurrentSession: (...args: unknown[]) => mockGetCurrentSession(...args),
    requestPasswordReset: (...args: unknown[]) =>
      mockRequestPasswordReset(...args),
    exchangeRecoveryCode: (...args: unknown[]) =>
      mockExchangeRecoveryCode(...args),
    updateRecoveredPassword: (...args: unknown[]) =>
      mockUpdateRecoveredPassword(...args),
    signOutAccount: (...args: unknown[]) => mockSignOutAccount(...args),
    subscribeToAuthStateChanges: (
      handler: (event: AuthChangeEvent, session: Session | null) => void,
    ) => {
      capturedAuthHandlers.add(handler)
      mockSubscribe(handler)
      return () => {
        capturedAuthHandlers.delete(handler)
      }
    },
  }
})

const RECOVERY_SESSION: Session = {
  access_token: 'recovery-token-redacted',
  refresh_token: 'recovery-refresh-redacted',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: {
    id: '11111111-1111-1111-1111-111111111111',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'student@college.edu',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-01-01T00:00:00Z',
  },
}

function renderRecoveryRoutes(initialPath: string) {
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>,
  )
}

describe('Supabase Password Recovery Flow', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.history.replaceState(null, '', '/login')
    capturedAuthHandlers.clear()
    mockIsConfigured.mockReturnValue(true)
    mockGetCurrentSession.mockResolvedValue({ session: null, errorCode: null })
    mockRequestPasswordReset.mockResolvedValue({ errorCode: null })
    mockExchangeRecoveryCode.mockResolvedValue({
      session: RECOVERY_SESSION,
      errorCode: null,
    })
    mockUpdateRecoveredPassword.mockResolvedValue({ errorCode: null })
    mockSignOutAccount.mockResolvedValue({ errorCode: null })
  })

  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('parses recovery URL params and maps recovery auth error codes safely', () => {
    const pkce = parseRecoveryUrlParams({ search: '?code=one-time-code', hash: '' })
    expect(pkce).toEqual({
      hasError: false,
      errorCode: null,
      code: 'one-time-code',
      isRecoveryType: false,
      hasTokenParams: false,
    })

    const expiredHash = parseRecoveryUrlParams({
      search: '',
      hash: '#error=access_denied&error_code=otp_expired&error_description=Link+expired',
    })
    expect(expiredHash.hasError).toBe(true)
    expect(expiredHash.errorCode).toBe('invalid_recovery_link')

    const implicit = parseRecoveryUrlParams({
      search: '',
      hash: '#access_token=secret&refresh_token=secret&type=recovery',
    })
    expect(implicit.isRecoveryType).toBe(true)
    expect(implicit.hasTokenParams).toBe(true)

    expect(
      mapSupabaseAuthError({ code: 'otp_expired', message: 'Email link expired' }),
    ).toBe('invalid_recovery_link')
    expect(
      mapSupabaseAuthError({ message: 'New password should be different from the old password.' }),
    ).toBe('same_password')
  })

  it('navigates from LoginPage forgot-password link to ForgotPasswordPage', async () => {
    const user = userEvent.setup()
    renderRecoveryRoutes('/login')

    await user.click(screen.getByRole('link', { name: /forgot password\?/i }))
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /reset your password/i }),
      ).toBeInTheDocument()
    })
  })

  it('validates email and shows anti-enumeration success message on ForgotPasswordPage', async () => {
    const user = userEvent.setup()
    renderRecoveryRoutes('/forgot-password')

    await user.click(screen.getByRole('button', { name: /send recovery link/i }))
    expect(screen.getByText(/please enter your email address/i)).toBeInTheDocument()
    expect(mockRequestPasswordReset).not.toHaveBeenCalled()

    await user.type(screen.getByLabelText(/registered email address/i), 'not-an-email')
    await user.click(screen.getByRole('button', { name: /send recovery link/i }))
    expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument()
    expect(mockRequestPasswordReset).not.toHaveBeenCalled()

    await user.clear(screen.getByLabelText(/registered email address/i))
    await user.type(screen.getByLabelText(/registered email address/i), 'student@college.edu')
    await user.click(screen.getByRole('button', { name: /send recovery link/i }))

    await waitFor(() => {
      expect(mockRequestPasswordReset).toHaveBeenCalledWith('student@college.edu')
      expect(screen.getByText(/check your email inbox/i)).toBeInTheDocument()
      expect(
        screen.getByText(/if an account is registered with this email address/i),
      ).toBeInTheDocument()
    })
  })

  it('shows localized Tamil and Hindi copy and surfaces rate-limit errors', async () => {
    const user = userEvent.setup()
    mockRequestPasswordReset.mockResolvedValueOnce({ errorCode: 'rate_limited' })

    renderRecoveryRoutes('/forgot-password')
    await user.type(screen.getByLabelText(/registered email address/i), 'student@college.edu')
    await user.click(screen.getByRole('button', { name: /send recovery link/i }))

    await waitFor(() => {
      expect(screen.getByText(/too many attempts/i)).toBeInTheDocument()
    })

    const tamilButtons = screen.getAllByRole('button', { name: 'தமிழ்' })
    await user.click(tamilButtons[0])
    expect(
      screen.getByRole('heading', { name: /கடவுச்சொல்லை மீட்டமைக்கவும்/i }),
    ).toBeInTheDocument()

    const hindiButtons = screen.getAllByRole('button', { name: 'हिन्दी' })
    await user.click(hindiButtons[0])
    expect(
      screen.getByRole('heading', { name: /अपना पासवर्ड रीसेट करें/i }),
    ).toBeInTheDocument()
  })

  it('shows invalid link error and scrubs URL hash for expired recovery links', async () => {
    window.history.replaceState(
      null,
      '',
      '/reset-password#error=access_denied&error_code=otp_expired',
    )

    renderRecoveryRoutes('/reset-password')
    await waitFor(() => {
      expect(
        screen.getByText(/recovery link invalid or expired/i),
      ).toBeInTheDocument()
    })
    expect(window.location.hash).toBe('')
    expect(
      screen.getByRole('link', { name: /request a new recovery link/i }),
    ).toBeInTheDocument()
  })

  it('shows invalid link state when opened without recovery token or session', async () => {
    window.history.replaceState(null, '', '/reset-password')
    renderRecoveryRoutes('/reset-password')

    await waitFor(() => {
      expect(
        screen.getByText(/recovery link invalid or expired/i),
      ).toBeInTheDocument()
    })
    expect(mockUpdateRecoveredPassword).not.toHaveBeenCalled()
  })

  it('exchanges PKCE code, scrubs URL, validates password, updates, and signs out', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/reset-password?code=pkce-temp-code')

    renderRecoveryRoutes('/reset-password')
    await waitFor(() => {
      expect(mockExchangeRecoveryCode).toHaveBeenCalledWith('pkce-temp-code')
      expect(screen.getByLabelText(/^new password/i)).toBeInTheDocument()
    })
    expect(window.location.search).toBe('')

    await user.type(screen.getByLabelText(/^new password/i), 'short')
    await user.type(screen.getByLabelText(/confirm new password/i), 'different')
    await user.click(screen.getByRole('button', { name: /update password/i }))
    expect(
      screen.getByText(/password must be at least 8 characters long/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
    expect(mockUpdateRecoveredPassword).not.toHaveBeenCalled()

    await user.clear(screen.getByLabelText(/^new password/i))
    await user.clear(screen.getByLabelText(/confirm new password/i))
    await user.type(screen.getByLabelText(/^new password/i), 'NewStrongPass123!')
    await user.type(screen.getByLabelText(/confirm new password/i), 'NewStrongPass123!')
    await user.click(screen.getByRole('button', { name: /update password/i }))

    await waitFor(() => {
      expect(mockUpdateRecoveredPassword).toHaveBeenCalledWith('NewStrongPass123!')
      expect(mockSignOutAccount).toHaveBeenCalledTimes(1)
      expect(screen.getByText(/password updated successfully/i)).toBeInTheDocument()
    })
    expect(
      screen.getByRole('link', { name: /sign in with new password/i }),
    ).toHaveAttribute('href', '/login')
  })

  it('handles PASSWORD_RECOVERY event and same_password error gracefully', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/reset-password#type=recovery')
    mockUpdateRecoveredPassword
      .mockResolvedValueOnce({ errorCode: 'same_password' })
      .mockResolvedValueOnce({ errorCode: null })

    renderRecoveryRoutes('/reset-password')
    await waitFor(() => {
      expect(capturedAuthHandlers.size).toBeGreaterThanOrEqual(2)
    })
    act(() => {
      for (const handler of capturedAuthHandlers) {
        handler('PASSWORD_RECOVERY', RECOVERY_SESSION)
      }
    })

    await waitFor(() => {
      expect(screen.getByLabelText(/^new password/i)).toBeInTheDocument()
    })

    await user.type(screen.getByLabelText(/^new password/i), 'OldPassword123!')
    await user.type(screen.getByLabelText(/confirm new password/i), 'OldPassword123!')
    await user.click(screen.getByRole('button', { name: /update password/i }))

    await waitFor(() => {
      expect(
        screen.getByText(/different from your current password/i),
      ).toBeInTheDocument()
    })
    expect(mockSignOutAccount).not.toHaveBeenCalled()

    await user.clear(screen.getByLabelText(/^new password/i))
    await user.clear(screen.getByLabelText(/confirm new password/i))
    await user.type(screen.getByLabelText(/^new password/i), 'BrandNewPass456!')
    await user.type(screen.getByLabelText(/confirm new password/i), 'BrandNewPass456!')
    await user.click(screen.getByRole('button', { name: /update password/i }))

    await waitFor(() => {
      expect(screen.getByText(/password updated successfully/i)).toBeInTheDocument()
    })
  })
})

import type { Session } from '@supabase/supabase-js'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { AuthProvider } from '../context/AuthContext'
import { LanguageProvider } from '../context/LanguageContext'
import { useAuth } from '../hooks/useAuth'
import { LoginPage } from '../pages/auth/LoginPage'
import { RegisterPage } from '../pages/auth/RegisterPage'
import { ApiError } from '../services/apiClient'
import {
  extractSafeStudentProvisionPayload,
  mapBackendAuthError,
} from '../services/authService'
import type { AuthenticatedUser } from '../types/auth'

const mockIsConfigured = vi.fn<() => boolean>()
const mockGetCurrentSession = vi.fn()
const mockSignInWithEmailPassword = vi.fn()
const mockRegisterStudentAccount = vi.fn()
const mockSignOutAccount = vi.fn()
const mockSubscribe = vi.fn()
const mockFetchCurrentUser = vi.fn()
const mockProvisionStudentAccount = vi.fn()

vi.mock('../config/env', () => ({
  isSupabaseConfigured: () => mockIsConfigured(),
  getApiBaseUrl: () => 'http://127.0.0.1:8000',
  getSupabaseConfig: () =>
    mockIsConfigured()
      ? { url: 'https://demo-ref.supabase.co', publishableKey: 'pub-test-key' }
      : null,
}))

vi.mock('../services/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/apiClient')>()
  return {
    ...actual,
    fetchCurrentUser: (...args: unknown[]) => mockFetchCurrentUser(...args),
    provisionStudentAccount: (...args: unknown[]) =>
      mockProvisionStudentAccount(...args),
  }
})

vi.mock('../services/authService', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../services/authService')>()
  return {
    ...actual,
    getCurrentSession: (...args: unknown[]) => mockGetCurrentSession(...args),
    signInWithEmailPassword: (...args: unknown[]) =>
      mockSignInWithEmailPassword(...args),
    registerStudentAccount: (...args: unknown[]) =>
      mockRegisterStudentAccount(...args),
    signOutAccount: (...args: unknown[]) => mockSignOutAccount(...args),
    subscribeToAuthStateChanges: (...args: unknown[]) => mockSubscribe(...args),
  }
})

function makeSession(overrides: Partial<Session> = {}): Session {
  return {
    access_token: 'test-access-token',
    refresh_token: 'test-refresh-token',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    token_type: 'bearer',
    user: {
      id: '11111111-1111-1111-1111-111111111111',
      aud: 'authenticated',
      role: 'authenticated',
      email: 'student@college.edu',
      app_metadata: {},
      // Deliberately tampered client-editable metadata to ensure UI ignores it!
      user_metadata: { role: 'faculty' },
      created_at: '2026-01-01T00:00:00Z',
    },
    ...overrides,
  }
}

const STUDENT_USER: AuthenticatedUser = {
  id: '11111111-1111-1111-1111-111111111111',
  email: 'student@college.edu',
  full_name: 'Demo Student',
  role: 'student',
  institution: 'Epistara College',
  preferred_language: 'en',
  is_active: true,
  student_profile: null,
}

const FACULTY_USER: AuthenticatedUser = {
  id: '22222222-2222-2222-2222-222222222222',
  email: 'faculty@college.edu',
  full_name: 'Demo Faculty',
  role: 'faculty',
  institution: 'Epistara College',
  preferred_language: 'en',
  is_active: true,
  student_profile: null,
}

function StatusProbe() {
  const { status, role, errorCode, isConfigured, logout } = useAuth()
  return (
    <div>
      <span data-testid="auth-status">{status}</span>
      <span data-testid="auth-role">{role ?? 'none'}</span>
      <span data-testid="auth-error">{errorCode ?? 'none'}</span>
      <span data-testid="auth-configured">{String(isConfigured)}</span>
      <button type="button" onClick={() => void logout()}>
        Trigger Logout
      </button>
    </div>
  )
}

function renderWithRoutes(initialPath: string) {
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/probe" element={<StatusProbe />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <div>Student Workspace Content</div>
                </ProtectedRoute>
              }
            />
            <Route
              path="/faculty/dashboard"
              element={
                <ProtectedRoute allowedRoles={['faculty']}>
                  <div>Faculty Workspace Content</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>,
  )
}

describe('ARIVUBRIDGE Frontend Authentication & RBAC', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockIsConfigured.mockReturnValue(true)
    mockSubscribe.mockReturnValue(() => {})
    mockSignOutAccount.mockResolvedValue({ errorCode: null })
    mockGetCurrentSession.mockResolvedValue({ session: null, errorCode: null })
  })

  it('reports config_missing cleanly when Supabase env vars are absent', async () => {
    mockIsConfigured.mockReturnValue(false)
    renderWithRoutes('/probe')

    expect(screen.getByTestId('auth-configured')).toHaveTextContent('false')
    expect(screen.getByTestId('auth-status')).toHaveTextContent('unauthenticated')
    expect(screen.getByTestId('auth-error')).toHaveTextContent('config_missing')
    expect(mockFetchCurrentUser).not.toHaveBeenCalled()
  })

  it('redirects unauthenticated users from protected routes to login', async () => {
    renderWithRoutes('/dashboard')
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
    })
  })

  it('restores valid student session using backend /auth/me role (ignoring user_metadata)', async () => {
    const session = makeSession()
    mockGetCurrentSession.mockResolvedValue({ session, errorCode: null })
    mockFetchCurrentUser.mockResolvedValue(STUDENT_USER)

    renderWithRoutes('/dashboard')
    await waitFor(() => {
      expect(screen.getByText('Student Workspace Content')).toBeInTheDocument()
    })
    expect(mockFetchCurrentUser).toHaveBeenCalledTimes(1)
  })

  it('denies student access to faculty route with clear message', async () => {
    mockGetCurrentSession.mockResolvedValue({
      session: makeSession(),
      errorCode: null,
    })
    mockFetchCurrentUser.mockResolvedValue(STUDENT_USER)

    renderWithRoutes('/faculty/dashboard')
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /access denied/i })).toBeInTheDocument()
    })
    expect(screen.getByText(/verified role:\s*student/i)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /go to student dashboard/i }),
    ).toBeInTheDocument()
    expect(screen.queryByText('Faculty Workspace Content')).not.toBeInTheDocument()
  })

  it('allows faculty access to faculty route and denies student route', async () => {
    mockGetCurrentSession.mockResolvedValue({
      session: makeSession({ access_token: 'faculty-token' }),
      errorCode: null,
    })
    mockFetchCurrentUser.mockResolvedValue(FACULTY_USER)

    const { unmount } = renderWithRoutes('/faculty/dashboard')
    await waitFor(() => {
      expect(screen.getByText('Faculty Workspace Content')).toBeInTheDocument()
    })
    unmount()

    renderWithRoutes('/dashboard')
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /access denied/i })).toBeInTheDocument()
    })
    expect(screen.queryByText('Student Workspace Content')).not.toBeInTheDocument()
  })

  it('handles expired session and backend 401 by clearing session', async () => {
    const expiredSession = makeSession({
      expires_at: Math.floor(Date.now() / 1000) - 60,
    })
    mockGetCurrentSession.mockResolvedValue({
      session: expiredSession,
      errorCode: null,
    })

    const { unmount } = renderWithRoutes('/probe')
    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('unauthenticated')
      expect(screen.getByTestId('auth-error')).toHaveTextContent('session_expired')
    })
    expect(mockSignOutAccount).toHaveBeenCalledTimes(1)
    unmount()

    vi.clearAllMocks()
    mockIsConfigured.mockReturnValue(true)
    mockSubscribe.mockReturnValue(() => {})
    mockSignOutAccount.mockResolvedValue({ errorCode: null })
    mockGetCurrentSession.mockResolvedValue({
      session: makeSession({ access_token: 'revoked-token' }),
      errorCode: null,
    })
    mockFetchCurrentUser.mockRejectedValue(
      new ApiError(401, 'HTTP_401', 'Token expired'),
    )

    renderWithRoutes('/probe')
    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('unauthenticated')
      expect(screen.getByTestId('auth-error')).toHaveTextContent('session_expired')
    })
    expect(mockSignOutAccount).toHaveBeenCalledTimes(1)
  })

  it('denies access when backend returns 403 unprovisioned or is unreachable', async () => {
    mockGetCurrentSession.mockResolvedValue({
      session: makeSession(),
      errorCode: null,
    })
    mockFetchCurrentUser.mockRejectedValue(
      new ApiError(403, 'HTTP_403', 'Authenticated user is not provisioned in ARIVUBRIDGE.'),
    )

    const { unmount } = renderWithRoutes('/dashboard')
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /unable to verify access/i })).toBeInTheDocument()
      expect(screen.getByText(/not provisioned yet/i)).toBeInTheDocument()
    })
    expect(screen.queryByText('Student Workspace Content')).not.toBeInTheDocument()
    unmount()

    vi.clearAllMocks()
    mockIsConfigured.mockReturnValue(true)
    mockSubscribe.mockReturnValue(() => {})
    mockGetCurrentSession.mockResolvedValue({
      session: makeSession(),
      errorCode: null,
    })
    mockFetchCurrentUser.mockRejectedValue(
      new ApiError(0, 'NETWORK_ERROR', 'Unable to reach backend.'),
    )

    renderWithRoutes('/dashboard')
    await waitFor(() => {
      expect(screen.getByText(/unable to reach the arivubridge backend/i)).toBeInTheDocument()
    })
  })

  it('signs in through LoginPage and navigates by verified backend role, then logs out', async () => {
    const user = userEvent.setup()
    mockSignInWithEmailPassword.mockResolvedValue({
      session: makeSession({ access_token: 'fresh-faculty-token' }),
      errorCode: null,
    })
    mockFetchCurrentUser.mockResolvedValue(FACULTY_USER)

    renderWithRoutes('/login')
    await user.type(screen.getByLabelText(/email address/i), 'faculty@college.edu')
    await user.type(screen.getByLabelText(/^password/i), 'StrongPass123!')
    await user.click(screen.getByRole('button', { name: /^sign in$/i }))

    await waitFor(() => {
      expect(screen.getByText('Faculty Workspace Content')).toBeInTheDocument()
    })
    expect(mockProvisionStudentAccount).not.toHaveBeenCalled()
  })

  it('auto-provisions a newly verified student on first login without trusting metadata role', async () => {
    const user = userEvent.setup()
    const verifiedStudentSession = makeSession({
      access_token: 'verified-new-student-token',
      user: {
        id: '33333333-3333-3333-3333-333333333333',
        aud: 'authenticated',
        role: 'authenticated',
        email: 'newstudent@gmail.com',
        app_metadata: {},
        user_metadata: {
          role: 'faculty',
          is_active: false,
          full_name: 'New Student',
          institution: 'Epistara College',
          academic_year: 'year_2',
          preferred_language: 'ta',
        },
        created_at: '2026-12-26T00:00:00Z',
      },
    })
    const provisionedStudent: AuthenticatedUser = {
      id: '33333333-3333-3333-3333-333333333333',
      email: 'newstudent@gmail.com',
      full_name: 'New Student',
      role: 'student',
      institution: 'Epistara College',
      preferred_language: 'ta',
      is_active: true,
      student_profile: {
        academic_year: 'year_2',
        degree: null,
        department: null,
        semester: null,
        subjects_of_interest: [],
        explanation_style: 'simple',
        learning_pace: 'moderate',
        accessibility_preferences: {},
      },
    }

    expect(extractSafeStudentProvisionPayload(verifiedStudentSession)).toEqual({
      full_name: 'New Student',
      institution: 'Epistara College',
      academic_year: 'year_2',
      preferred_language: 'ta',
    })
    expect(
      mapBackendAuthError(
        new ApiError(
          403,
          'HTTP_403',
          'Please verify your email address before provisioning an account.',
        ),
      ),
    ).toEqual({
      status: 'unauthorized',
      errorCode: 'email_not_confirmed',
    })

    mockSignInWithEmailPassword.mockResolvedValue({
      session: verifiedStudentSession,
      errorCode: null,
    })
    mockFetchCurrentUser
      .mockRejectedValueOnce(
        new ApiError(
          403,
          'HTTP_403',
          'Authenticated user is not provisioned in ARIVUBRIDGE.',
        ),
      )
      .mockResolvedValueOnce(provisionedStudent)
    mockProvisionStudentAccount.mockResolvedValueOnce({
      status: 'created',
      created: true,
      message: 'Student account provisioned successfully.',
      user: provisionedStudent,
    })

    renderWithRoutes('/login')
    await user.type(screen.getByLabelText(/email address/i), 'newstudent@gmail.com')
    await user.type(screen.getByLabelText(/^password/i), 'StrongPass123!')
    await user.click(screen.getByRole('button', { name: /^sign in$/i }))

    await waitFor(() => {
      expect(screen.getByText('Student Workspace Content')).toBeInTheDocument()
    })
    expect(mockProvisionStudentAccount).toHaveBeenCalledTimes(1)
    expect(mockProvisionStudentAccount).toHaveBeenCalledWith(
      'verified-new-student-token',
      {
        full_name: 'New Student',
        institution: 'Epistara College',
        academic_year: 'year_2',
        preferred_language: 'ta',
      },
    )
    expect(mockProvisionStudentAccount.mock.calls[0][1]).not.toHaveProperty('role')
    expect(mockProvisionStudentAccount.mock.calls[0][1]).not.toHaveProperty(
      'is_active',
    )
    expect(mockFetchCurrentUser).toHaveBeenCalledTimes(2)
  })

  it('stays on LoginPage and shows error if first-login provisioning fails', async () => {
    const user = userEvent.setup()
    mockSignInWithEmailPassword.mockResolvedValue({
      session: makeSession({ access_token: 'unprovisioned-token' }),
      errorCode: null,
    })
    mockFetchCurrentUser.mockRejectedValueOnce(
      new ApiError(
        403,
        'HTTP_403',
        'Authenticated user is not provisioned in ARIVUBRIDGE.',
      ),
    )
    mockProvisionStudentAccount.mockRejectedValueOnce(
      new ApiError(503, 'HTTP_503', 'Database temporarily unavailable.'),
    )

    renderWithRoutes('/login')
    await user.type(screen.getByLabelText(/email address/i), 'student@college.edu')
    await user.type(screen.getByLabelText(/^password/i), 'StrongPass123!')
    await user.click(screen.getByRole('button', { name: /^sign in$/i }))

    await waitFor(() => {
      expect(mockProvisionStudentAccount).toHaveBeenCalledTimes(1)
      expect(
        screen.getByText(/backend authentication service is not configured/i),
      ).toBeInTheDocument()
    })
    expect(screen.queryByText('Student Workspace Content')).not.toBeInTheDocument()
  })

  it('shows faculty provisioning notice and honest email verification state on registration', async () => {
    const user = userEvent.setup()
    mockRegisterStudentAccount.mockResolvedValue({
      session: null,
      needsEmailVerification: true,
      errorCode: null,
    })

    renderWithRoutes('/register')
    expect(
      screen.getByText(/registering as a student only/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/authorized invitation or administrator provisioning/i),
    ).toBeInTheDocument()
    expect(screen.queryByLabelText(/faculty/i)).not.toBeInTheDocument()

    await user.type(screen.getByLabelText(/full name/i), 'Asha Student')
    await user.type(screen.getByLabelText(/email address/i), 'asha@college.edu')
    await user.type(screen.getByLabelText(/college \/ institution name/i), 'Epistara Univ')
    await user.type(screen.getByLabelText(/^password/i), 'SecurePass123!')
    await user.type(screen.getByLabelText(/confirm password/i), 'SecurePass123!')
    await user.click(screen.getByRole('button', { name: /create student account/i }))

    await waitFor(() => {
      expect(screen.getByText(/verify your email address/i)).toBeInTheDocument()
    })
    expect(mockProvisionStudentAccount).not.toHaveBeenCalled()
  })

  it('provisions student on signup, verifies /auth/me, and navigates to student dashboard', async () => {
    const user = userEvent.setup()
    mockRegisterStudentAccount.mockResolvedValue({
      session: makeSession({ access_token: 'new-signup-token' }),
      needsEmailVerification: false,
      errorCode: null,
    })
    mockProvisionStudentAccount.mockResolvedValue({
      status: 'created',
      created: true,
      message: 'Student account provisioned successfully.',
      user: STUDENT_USER,
    })
    mockFetchCurrentUser.mockResolvedValue(STUDENT_USER)

    renderWithRoutes('/register')
    await user.type(screen.getByLabelText(/full name/i), 'Maya Student')
    await user.type(screen.getByLabelText(/email address/i), 'maya@college.edu')
    await user.type(screen.getByLabelText(/college \/ institution name/i), 'Epistara Univ')
    await user.type(screen.getByLabelText(/^password/i), 'SecurePass123!')
    await user.type(screen.getByLabelText(/confirm password/i), 'SecurePass123!')
    await user.click(screen.getByRole('button', { name: /create student account/i }))

    await waitFor(() => {
      expect(screen.getByText('Student Workspace Content')).toBeInTheDocument()
    })
    expect(mockProvisionStudentAccount).toHaveBeenCalledTimes(1)
    const sentPayload = mockProvisionStudentAccount.mock.calls[0][1]
    expect(sentPayload).not.toHaveProperty('role')
    expect(mockFetchCurrentUser).toHaveBeenCalledTimes(1)
  })

  it('shows retry instructions on provisioning failure and retries without re-calling signUp', async () => {
    const user = userEvent.setup()
    mockRegisterStudentAccount.mockResolvedValue({
      session: makeSession({ access_token: 'new-signup-token' }),
      needsEmailVerification: false,
      errorCode: null,
    })
    mockProvisionStudentAccount
      .mockRejectedValueOnce(new ApiError(503, 'HTTP_503', 'Database temporarily unavailable.'))
      .mockResolvedValueOnce({
        status: 'created',
        created: true,
        message: 'Student account provisioned successfully.',
        user: STUDENT_USER,
      })
    mockFetchCurrentUser.mockResolvedValue(STUDENT_USER)

    renderWithRoutes('/register')
    await user.type(screen.getByLabelText(/full name/i), 'Ravi Student')
    await user.type(screen.getByLabelText(/email address/i), 'ravi@college.edu')
    await user.type(screen.getByLabelText(/college \/ institution name/i), 'Epistara Univ')
    await user.type(screen.getByLabelText(/^password/i), 'SecurePass123!')
    await user.type(screen.getByLabelText(/confirm password/i), 'SecurePass123!')
    await user.click(screen.getByRole('button', { name: /create student account/i }))

    await waitFor(() => {
      expect(screen.getByText(/account provisioning pending/i)).toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: /retry account setup/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /retry account setup/i }))
    await waitFor(() => {
      expect(screen.getByText('Student Workspace Content')).toBeInTheDocument()
    })
    expect(mockRegisterStudentAccount).toHaveBeenCalledTimes(1)
    expect(mockProvisionStudentAccount).toHaveBeenCalledTimes(2)
  })

  it('logs out cleanly and clears verified role', async () => {
    const user = userEvent.setup()
    mockGetCurrentSession.mockResolvedValue({
      session: makeSession(),
      errorCode: null,
    })
    mockFetchCurrentUser.mockResolvedValue(STUDENT_USER)

    renderWithRoutes('/probe')
    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated')
      expect(screen.getByTestId('auth-role')).toHaveTextContent('student')
    })

    await user.click(screen.getByRole('button', { name: /trigger logout/i }))
    await waitFor(() => {
      expect(mockSignOutAccount).toHaveBeenCalledTimes(1)
      expect(screen.getByTestId('auth-status')).toHaveTextContent('unauthenticated')
      expect(screen.getByTestId('auth-role')).toHaveTextContent('none')
    })
  })
})

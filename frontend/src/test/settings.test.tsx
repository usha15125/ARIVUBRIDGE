import type { Session } from '@supabase/supabase-js'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { DashboardLayout } from '../components/dashboard/DashboardLayout'
import { AuthProvider } from '../context/AuthContext'
import { LanguageProvider } from '../context/LanguageContext'
import { StudentSettingsPage } from '../pages/student/StudentSettingsPage'
import { ApiError } from '../services/apiClient'
import type { AuthenticatedUser } from '../types/auth'
import type { PersistedStudentProfileResponse } from '../types/profile'

const mockGetCurrentSession = vi.fn()
const mockSignOutAccount = vi.fn()
const mockFetchCurrentUser = vi.fn()
const mockFetchMyStudentProfile = vi.fn()
const mockUpdateMyStudentProfile = vi.fn()

vi.mock('../config/env', () => ({
  isSupabaseConfigured: () => true,
  getApiBaseUrl: () => 'http://127.0.0.1:8000',
  getSupabaseConfig: () => ({
    url: 'https://demo-ref.supabase.co',
    publishableKey: 'pub-test-key',
  }),
}))

vi.mock('../services/authService', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../services/authService')>()
  return {
    ...actual,
    getCurrentSession: (...args: unknown[]) => mockGetCurrentSession(...args),
    signOutAccount: (...args: unknown[]) => mockSignOutAccount(...args),
    subscribeToAuthStateChanges: () => () => {},
  }
})

vi.mock('../services/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/apiClient')>()
  return {
    ...actual,
    fetchCurrentUser: (...args: unknown[]) => mockFetchCurrentUser(...args),
    fetchMyStudentProfile: (...args: unknown[]) =>
      mockFetchMyStudentProfile(...args),
    updateMyStudentProfile: (...args: unknown[]) =>
      mockUpdateMyStudentProfile(...args),
  }
})

const SESSION: Session = {
  access_token: 'settings-student-token',
  refresh_token: 'refresh-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: {
    id: '55555555-5555-5555-5555-555555555555',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'settings@college.edu',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-12-27T00:00:00Z',
  },
}

const STUDENT: AuthenticatedUser = {
  id: '55555555-5555-5555-5555-555555555555',
  email: 'settings@college.edu',
  full_name: 'Karthik Student',
  role: 'student',
  institution: 'Epistara College',
  preferred_language: 'en',
  is_active: true,
  student_profile: null,
}

const PROFILE: PersistedStudentProfileResponse = {
  id: STUDENT.id,
  email: STUDENT.email,
  role: 'student',
  is_active: true,
  full_name: 'Karthik Student',
  institution: 'Epistara College',
  preferred_language: 'en',
  academic_year: 'year_2',
  degree: 'BSc Data Science',
  department: 'Statistics',
  semester: '3',
  subjects_of_interest: ['statistics'],
  explanation_style: 'simple',
  learning_pace: 'moderate',
  accessibility_preferences: {
    highContrast: false,
    largerText: false,
    reducedMotion: false,
    screenReaderHints: false,
  },
  completion: {
    completed_fields: [
      'full_name',
      'institution',
      'preferred_language',
      'academic_year',
      'degree',
      'department',
      'semester',
      'subjects_of_interest',
    ],
    missing_fields: [],
    completion_percent: 100,
    is_complete: true,
    total_tracked_fields: 8,
  },
}

function renderSettings(authenticated = true) {
  if (!authenticated) {
    mockGetCurrentSession.mockResolvedValue({ session: null, errorCode: null })
  }
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={['/dashboard/settings']}>
          <Routes>
            <Route
              path="/dashboard/settings"
              element={
                authenticated ? (
                  <ProtectedRoute allowedRoles={['student']}>
                    <DashboardLayout activeSection="settings">
                      <StudentSettingsPage />
                    </DashboardLayout>
                  </ProtectedRoute>
                ) : (
                  <DashboardLayout activeSection="settings">
                    <StudentSettingsPage />
                  </DashboardLayout>
                )
              }
            />
            <Route path="/login" element={<div>Login Screen</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>,
  )
}

describe('Phase 29 Persistent Student Settings', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.clearAllMocks()
    mockGetCurrentSession.mockResolvedValue({ session: SESSION, errorCode: null })
    mockSignOutAccount.mockResolvedValue(undefined)
    mockFetchCurrentUser.mockResolvedValue(STUDENT)
    mockFetchMyStudentProfile.mockResolvedValue(PROFILE)
    mockUpdateMyStudentProfile.mockImplementation(async (_token, payload) => ({
      ...PROFILE,
      full_name: payload.full_name ?? PROFILE.full_name,
      institution: payload.institution ?? PROFILE.institution,
      preferred_language: payload.preferred_language ?? PROFILE.preferred_language,
      academic_year: payload.academic_year ?? PROFILE.academic_year,
      degree: payload.degree ?? PROFILE.degree,
      department: payload.department ?? PROFILE.department,
      semester: payload.semester ?? PROFILE.semester,
      explanation_style: payload.explanation_style ?? PROFILE.explanation_style,
      learning_pace: payload.learning_pace ?? PROFILE.learning_pace,
      accessibility_preferences: {
        ...PROFILE.accessibility_preferences,
        ...(payload.accessibility_preferences ?? {}),
      },
    }))
  })

  it('displays account info, updates language and academic fields in PostgreSQL, and hides secrets', async () => {
    const user = userEvent.setup()
    renderSettings(true)

    await waitFor(() => {
      expect(screen.getByText('Settings & Account Preferences')).toBeInTheDocument()
      expect(screen.getAllByText('settings@college.edu').length).toBeGreaterThanOrEqual(1)
    })

    // No Preview Module banner and no raw token/password exposed
    expect(screen.queryByText(/preview module/i)).not.toBeInTheDocument()
    expect(screen.queryByText('settings-student-token')).not.toBeInTheDocument()

    // Select Tamil language and update degree/semester
    const tamilBtn = await screen.findByRole('button', { name: /தமிழ் \(Tamil\)/i })
    await user.click(tamilBtn)
    const degreeInput = screen.getByLabelText(/degree \/ programme/i)
    await user.clear(degreeInput)
    await user.type(degreeInput, 'MSc Data Science')

    await user.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => {
      expect(mockUpdateMyStudentProfile).toHaveBeenCalledWith(
        'settings-student-token',
        expect.objectContaining({
          full_name: 'Karthik Student',
          preferred_language: 'ta',
          degree: 'MSc Data Science',
        }),
      )
      // Must never send privileged or read-only fields
      const sentPayload = mockUpdateMyStudentProfile.mock.calls[0][1]
      expect(sentPayload).not.toHaveProperty('email')
      expect(sentPayload).not.toHaveProperty('role')
      expect(sentPayload).not.toHaveProperty('id')
      expect(sentPayload).not.toHaveProperty('is_active')

      // App language switches to Tamil and success message appears
      expect(
        screen.getByText(/அமைப்புகளும் கல்விச் சுயவிவரமும் PostgreSQL-இல் சேமிக்கப்பட்டன/i),
      ).toBeInTheDocument()
    })
  })

  it('validates required full name and semester range before calling API', async () => {
    const user = userEvent.setup()
    renderSettings(true)

    const nameInput = await screen.findByLabelText(/full name/i)
    const semInput = screen.getByLabelText(/current semester/i)

    await user.clear(nameInput)
    await user.clear(semInput)
    await user.type(semInput, '9')
    await user.click(screen.getByRole('button', { name: /save changes/i }))

    expect(screen.getByText(/full name is required/i)).toBeInTheDocument()
    expect(
      screen.getByText(/semester must be a whole number between 1 and 8/i),
    ).toBeInTheDocument()
    expect(mockUpdateMyStudentProfile).not.toHaveBeenCalled()
  })

  it('handles load error retry and signs out cleanly via authService', async () => {
    const user = userEvent.setup()
    mockFetchMyStudentProfile
      .mockRejectedValueOnce(new ApiError(503, 'HTTP_503', 'Database offline'))
      .mockResolvedValueOnce(PROFILE)

    renderSettings(true)
    await waitFor(() => {
      expect(
        screen.getByText(/unable to load your account settings/i),
      ).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /try again/i }))
    await waitFor(() => {
      expect(screen.getByText('Account Information')).toBeInTheDocument()
    })

    const signOutButtons = screen.getAllByRole('button', { name: /sign out/i })
    await user.click(signOutButtons[signOutButtons.length - 1])
    await waitFor(() => {
      expect(mockSignOutAccount).toHaveBeenCalledTimes(1)
      expect(screen.getByText('Login Screen')).toBeInTheDocument()
    })
  })

  it('preserves unauthenticated preview mode cleanly without calling API', async () => {
    renderSettings(false)

    await waitFor(() => {
      expect(screen.getByText(/preview mode/i)).toBeInTheDocument()
      expect(screen.getByText(/sample data only · not signed in/i)).toBeInTheDocument()
    })
    expect(mockFetchMyStudentProfile).not.toHaveBeenCalled()
  })
})

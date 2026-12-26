import type { Session } from '@supabase/supabase-js'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { AuthProvider } from '../context/AuthContext'
import { LanguageProvider } from '../context/LanguageContext'
import { StudentOnboardingPage } from '../pages/student/StudentOnboardingPage'
import { StudentProfilePage } from '../pages/student/StudentProfilePage'
import { ApiError } from '../services/apiClient'
import type { AuthenticatedUser } from '../types/auth'
import type { PersistedStudentProfileResponse } from '../types/profile'

const mockGetCurrentSession = vi.fn()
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
  access_token: 'student-token',
  refresh_token: 'refresh-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: {
    id: '11111111-1111-1111-1111-111111111111',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'kavya@college.edu',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-01-01T00:00:00Z',
  },
}

const AUTH_USER: AuthenticatedUser = {
  id: '11111111-1111-1111-1111-111111111111',
  email: 'kavya@college.edu',
  full_name: 'Kavya Learner',
  role: 'student',
  institution: null,
  preferred_language: 'en',
  is_active: true,
  student_profile: null,
}

const INCOMPLETE_PROFILE: PersistedStudentProfileResponse = {
  id: '11111111-1111-1111-1111-111111111111',
  email: 'kavya@college.edu',
  role: 'student',
  is_active: true,
  full_name: 'Kavya Learner',
  institution: null,
  preferred_language: 'en',
  academic_year: null,
  degree: null,
  department: null,
  semester: null,
  subjects_of_interest: [],
  explanation_style: 'simple',
  learning_pace: 'moderate',
  accessibility_preferences: {
    highContrast: false,
    largerText: false,
    reducedMotion: false,
    screenReaderHints: false,
  },
  completion: {
    completed_fields: ['full_name', 'preferred_language'],
    missing_fields: [
      'institution',
      'academic_year',
      'degree',
      'department',
      'semester',
      'subjects_of_interest',
    ],
    completion_percent: 25,
    is_complete: false,
    total_tracked_fields: 8,
  },
}

const COMPLETE_PROFILE: PersistedStudentProfileResponse = {
  ...INCOMPLETE_PROFILE,
  institution: 'Epistara College',
  academic_year: 'year_2',
  degree: 'BSc Data Science',
  department: 'Data Science',
  semester: '4',
  subjects_of_interest: ['aiMl'],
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

function renderAppAt(path: string) {
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route
              path="/onboarding"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentOnboardingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/profile"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={<div>Student Dashboard Arrived</div>}
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>,
  )
}

describe('Phase 17 Student Onboarding & Persistent Profile', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockGetCurrentSession.mockResolvedValue({ session: SESSION, errorCode: null })
    mockFetchCurrentUser.mockResolvedValue(AUTH_USER)
    mockFetchMyStudentProfile.mockResolvedValue(INCOMPLETE_PROFILE)
    mockUpdateMyStudentProfile.mockResolvedValue(COMPLETE_PROFILE)
  })

  it('loads real incomplete profile without demo data and retries after load error', async () => {
    const user = userEvent.setup()
    mockFetchMyStudentProfile
      .mockRejectedValueOnce(new ApiError(503, 'HTTP_503', 'DB busy'))
      .mockResolvedValueOnce(INCOMPLETE_PROFILE)

    renderAppAt('/dashboard/profile')
    await waitFor(() => {
      expect(screen.getByText(/could not load your profile/i)).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /try again/i }))
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /kavya learner/i })).toBeInTheDocument()
    })
    expect(screen.queryByText(/sample learner/i)).not.toBeInTheDocument()
    expect(screen.getByText(/25% completed/i)).toBeInTheDocument()
    expect(screen.getAllByText(/not provided yet/i).length).toBeGreaterThan(0)
  })

  it('completes onboarding, sends only editable fields, and navigates to dashboard', async () => {
    const user = userEvent.setup()
    renderAppAt('/onboarding')

    await waitFor(() => {
      expect(screen.getByLabelText(/college \/ institution name/i)).toBeInTheDocument()
    })

    await user.type(screen.getByLabelText(/college \/ institution name/i), 'Epistara College')
    await user.type(screen.getByLabelText(/degree \/ programme/i), 'BSc Data Science')
    await user.type(screen.getByLabelText(/department/i), 'Data Science')
    await user.click(screen.getByRole('button', { name: /save & continue to dashboard/i }))

    await waitFor(() => {
      expect(screen.getByText('Student Dashboard Arrived')).toBeInTheDocument()
    })

    expect(mockUpdateMyStudentProfile).toHaveBeenCalledTimes(1)
    const sentPayload = mockUpdateMyStudentProfile.mock.calls[0][1]
    expect(sentPayload.institution).toBe('Epistara College')
    expect(sentPayload.degree).toBe('BSc Data Science')
    expect(sentPayload).not.toHaveProperty('id')
    expect(sentPayload).not.toHaveProperty('role')
    expect(sentPayload).not.toHaveProperty('email')
    expect(sentPayload).not.toHaveProperty('is_active')
  })

  it('shows save error cleanly when profile update fails', async () => {
    const user = userEvent.setup()
    mockUpdateMyStudentProfile.mockRejectedValue(
      new ApiError(0, 'NETWORK_ERROR', 'Offline'),
    )
    renderAppAt('/onboarding')

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /save & continue to dashboard/i })).toBeInTheDocument()
    })
    await user.click(screen.getByRole('button', { name: /save & continue to dashboard/i }))

    await waitFor(() => {
      expect(screen.getByText(/could not save your profile/i)).toBeInTheDocument()
    })
    expect(screen.queryByText('Student Dashboard Arrived')).not.toBeInTheDocument()
  })

  it('edits and saves persisted profile and displays updated completion', async () => {
    const user = userEvent.setup()
    renderAppAt('/dashboard/profile')

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /edit profile/i })).toBeInTheDocument()
    })
    await user.click(screen.getByRole('button', { name: /edit profile/i }))

    const instInput = screen.getByLabelText(/college \/ institution name/i)
    await user.type(instInput, 'Epistara College')
    await user.click(screen.getAllByRole('button', { name: /save changes/i })[0])

    await waitFor(() => {
      expect(screen.getByText(/profile saved/i)).toBeInTheDocument()
      expect(screen.getByText(/100% completed/i)).toBeInTheDocument()
    })
    expect(mockUpdateMyStudentProfile).toHaveBeenCalledTimes(1)
  })
})

import type { Session } from '@supabase/supabase-js'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { DashboardLayout } from '../components/dashboard/DashboardLayout'
import { AuthProvider } from '../context/AuthContext'
import { LanguageProvider } from '../context/LanguageContext'
import { StudentDashboardPage } from '../pages/student/StudentDashboardPage'
import type { AuthenticatedUser } from '../types/auth'
import type { PersistedStudentProfileResponse } from '../types/profile'

const mockGetCurrentSession = vi.fn()
const mockFetchCurrentUser = vi.fn()
const mockFetchMyStudentProfile = vi.fn()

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
  }
})

const STUDENT_SESSION: Session = {
  access_token: 'verified-student-token',
  refresh_token: 'refresh-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: {
    id: '44444444-4444-4444-4444-444444444444',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'ananya@gmail.com',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-12-26T00:00:00Z',
  },
}

const AUTH_STUDENT: AuthenticatedUser = {
  id: '44444444-4444-4444-4444-444444444444',
  email: 'ananya@gmail.com',
  full_name: 'Ananya Student',
  role: 'student',
  institution: 'Epistara Institute',
  preferred_language: 'en',
  is_active: true,
  student_profile: {
    academic_year: 'year_2',
    degree: 'B.Sc Computer Science',
    department: 'Computer Science',
    semester: '4',
    subjects_of_interest: ['algorithms'],
    explanation_style: 'simple',
    learning_pace: 'moderate',
    accessibility_preferences: {},
  },
}

const PERSISTED_PROFILE: PersistedStudentProfileResponse = {
  id: '44444444-4444-4444-4444-444444444444',
  email: 'ananya@gmail.com',
  role: 'student',
  is_active: true,
  full_name: 'Ananya Student',
  institution: 'Epistara Institute',
  preferred_language: 'en',
  academic_year: 'year_2',
  degree: 'B.Sc Computer Science',
  department: 'Computer Science',
  semester: '4',
  subjects_of_interest: ['algorithms'],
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
    ],
    missing_fields: ['subjects_of_interest'],
    completion_percent: 88,
    is_complete: false,
    total_tracked_fields: 8,
  },
}

function renderStudentDashboard() {
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={['/dashboard']}>
          <Routes>
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentDashboardPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>,
  )
}

function renderLayoutOnly(
  section:
    | 'overview'
    | 'profile'
    | 'assessment'
    | 'lgf'
    | 'knowledge-graph'
    | 'mentor'
    | 'academic-monitor'
    | 'analytics'
    | 'learning',
) {
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[`/dashboard/${section}`]}>
          <DashboardLayout activeSection={section}>
            <div>Module Body</div>
          </DashboardLayout>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>,
  )
}

describe('Dashboard Authenticated vs Demo Mode', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockGetCurrentSession.mockResolvedValue({
      session: STUDENT_SESSION,
      errorCode: null,
    })
    mockFetchCurrentUser.mockResolvedValue(AUTH_STUDENT)
    mockFetchMyStudentProfile.mockResolvedValue(PERSISTED_PROFILE)
  })

  it('shows live signed-in status and real persisted profile while clearly labelling sample overview cards', async () => {
    renderStudentDashboard()

    await waitFor(
      () => {
        expect(
          screen.getByRole('heading', { name: 'Ananya Student' }),
        ).toBeInTheDocument()
        expect(screen.getByText(/88%/)).toBeInTheDocument()
      },
      { timeout: 3000 },
    )

    // Real persisted identity & academic info displayed
    expect(screen.getByText(/B\.Sc Computer Science/i)).toBeInTheDocument()
    expect(screen.getByText(/Epistara Institute/i)).toBeInTheDocument()
    expect(screen.getByText('ananya@gmail.com')).toBeInTheDocument()
    expect(screen.getByText(/signed in · student account/i)).toBeInTheDocument()
    expect(
      screen.getByText(/signed in — live profile & sample overview/i),
    ).toBeInTheDocument()

    // Legacy unauthenticated demo strings must NOT appear
    expect(screen.queryByText(/preview mode/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/not signed in/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/not logged in/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/faculty demo view/i)).not.toBeInTheDocument()

    // Sample data cards remain honestly labelled
    expect(screen.getAllByText(/sample data/i).length).toBeGreaterThanOrEqual(2)
  })

  it('hides the redundant layout banner on live backend sections (profile/assessment/lgf/knowledge-graph) and shows Preview Module on pending sections', async () => {
    for (const liveSection of [
      'profile',
      'assessment',
      'lgf',
      'knowledge-graph',
      'mentor',
      'academic-monitor',
      'analytics',
    ] as const) {
      const { unmount } = renderLayoutOnly(liveSection)
      await waitFor(() => {
        expect(screen.getByText('ananya@gmail.com')).toBeInTheDocument()
      })
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
      expect(screen.queryByText(/preview module/i)).not.toBeInTheDocument()
      expect(screen.queryByText(/not logged in/i)).not.toBeInTheDocument()
      unmount()
    }

    renderLayoutOnly('learning')
    await waitFor(() => {
      expect(screen.getByText(/preview module/i)).toBeInTheDocument()
    })
    expect(screen.queryByText(/not logged in/i)).not.toBeInTheDocument()
  })

  it('preserves full Preview Mode demo banner for unauthenticated visitors', async () => {
    mockGetCurrentSession.mockResolvedValue({ session: null, errorCode: null })
    renderLayoutOnly('overview')

    await waitFor(() => {
      expect(screen.getByText(/preview mode/i)).toBeInTheDocument()
    })
    expect(screen.getByText(/sample data only · not signed in/i)).toBeInTheDocument()
    expect(
      screen.getByText(/demonstration view — not logged in/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/faculty demo view/i)).toBeInTheDocument()
  })

  it('localizes authenticated dashboard banners in Tamil and Hindi', async () => {
    const user = userEvent.setup()
    renderStudentDashboard()

    await waitFor(() => {
      expect(
        screen.getByText(/signed in — live profile & sample overview/i),
      ).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'தமிழ்' }))
    expect(
      screen.getByText(/உள்நுழைந்துள்ளீர்கள் — உண்மையான சுயவிவரம் & மாதிரி மேலோட்டம்/i),
    ).toBeInTheDocument()
    expect(screen.queryByText(/உள்நுழையவில்லை/i)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'हिन्दी' }))
    expect(
      screen.getByText(/साइन इन हैं — वास्तविक प्रोफ़ाइल और नमूना अवलोकन/i),
    ).toBeInTheDocument()
    expect(screen.queryByText(/लॉग इन नहीं/i)).not.toBeInTheDocument()
  })
})

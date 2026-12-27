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
import { ApiError } from '../services/apiClient'
import type { ApiAcademicMonitorResponse } from '../types/academicMonitorApi'
import type { AuthenticatedUser } from '../types/auth'
import type { PersistedStudentProfileResponse } from '../types/profile'

const mockGetCurrentSession = vi.fn()
const mockFetchCurrentUser = vi.fn()
const mockFetchMyStudentProfile = vi.fn()
const mockFetchMyAcademicMonitor = vi.fn()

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
    fetchMyAcademicMonitor: (...args: unknown[]) =>
      mockFetchMyAcademicMonitor(...args),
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

const LIVE_MONITOR: ApiAcademicMonitorResponse = {
  student_id: AUTH_STUDENT.id,
  has_real_data: true,
  generated_at: '2026-12-27T10:00:00Z',
  overview: {
    total_completed_assessments: 2,
    total_submitted_evidence_records: 10,
    concepts_assessed: 5,
    total_catalog_concepts: 15,
    strong_evidence_count: 2,
    developing_count: 1,
    needs_more_practice_count: 2,
    not_assessed_count: 10,
    evidence_coverage_percent: 33,
    active_goals_count: 1,
    completed_goals_count: 1,
    total_recorded_activities: 3,
    has_real_activity: true,
  },
  subjects: [
    {
      subject_id: 'statistics',
      title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
      completed_assessments: 2,
      total_attempts: 10,
      correct_count: 7,
      incorrect_count: 3,
      concepts_assessed: 5,
      total_concepts: 5,
      evidence_coverage_percent: 100,
      accuracy_percent: 70,
      latest_assessment_at: '2026-12-27T09:00:00Z',
    },
    {
      subject_id: 'computer-science',
      title: { en: 'Computer Science', ta: 'கணினி அறிவியல்', hi: 'कंप्यूटर विज्ञान' },
      completed_assessments: 0,
      total_attempts: 0,
      correct_count: 0,
      incorrect_count: 0,
      concepts_assessed: 0,
      total_concepts: 5,
      evidence_coverage_percent: 0,
      accuracy_percent: null,
      latest_assessment_at: null,
    },
  ],
  assessment_trends: [],
  concepts: [],
  recommendations: [],
  timeline: [
    {
      id: 'act-1',
      activity_type: 'assessment_completed',
      subject_id: 'statistics',
      subject_title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
      concept_id: null,
      concept_label: null,
      assessment_session_id: 'sess-1',
      score_percent: 70,
      correct_count: 7,
      total_questions: 10,
      goal_title: null,
      source: 'assessment',
      occurred_at: '2026-12-27T09:00:00Z',
    },
  ],
  goals: [],
}

const EMPTY_MONITOR: ApiAcademicMonitorResponse = {
  student_id: AUTH_STUDENT.id,
  has_real_data: false,
  generated_at: '2026-12-27T10:00:00Z',
  overview: {
    total_completed_assessments: 0,
    total_submitted_evidence_records: 0,
    concepts_assessed: 0,
    total_catalog_concepts: 15,
    strong_evidence_count: 0,
    developing_count: 0,
    needs_more_practice_count: 0,
    not_assessed_count: 15,
    evidence_coverage_percent: 0,
    active_goals_count: 0,
    completed_goals_count: 0,
    total_recorded_activities: 0,
    has_real_activity: false,
  },
  subjects: [],
  assessment_trends: [],
  concepts: [],
  recommendations: [],
  timeline: [],
  goals: [],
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
    | 'learning'
    | 'settings',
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
    vi.clearAllMocks()
    mockGetCurrentSession.mockResolvedValue({
      session: STUDENT_SESSION,
      errorCode: null,
    })
    mockFetchCurrentUser.mockResolvedValue(AUTH_STUDENT)
    mockFetchMyStudentProfile.mockResolvedValue(PERSISTED_PROFILE)
    mockFetchMyAcademicMonitor.mockResolvedValue(LIVE_MONITOR)
  })

  it('shows live signed-in status, persisted profile, and real PostgreSQL overview without sample cards', async () => {
    renderStudentDashboard()

    await waitFor(
      () => {
        expect(
          screen.getByRole('heading', { name: 'Ananya Student' }),
        ).toBeInTheDocument()
        expect(screen.getByText(/88%/)).toBeInTheDocument()
        expect(screen.getByText('5 / 15')).toBeInTheDocument()
      },
      { timeout: 3000 },
    )

    // Real persisted identity, academic info, and live overview metrics displayed
    expect(screen.getByText(/B\.Sc Computer Science/i)).toBeInTheDocument()
    expect(screen.getByText(/Epistara Institute/i)).toBeInTheDocument()
    expect(screen.getByText('ananya@gmail.com')).toBeInTheDocument()
    expect(screen.getByText(/signed in · student account/i)).toBeInTheDocument()
    expect(screen.getByText(/live postgresql data/i)).toBeInTheDocument()
    expect(screen.getByText(/active · 2 assessment\(s\) submitted/i)).toBeInTheDocument()
    expect(screen.getByText('70% (7/10)')).toBeInTheDocument()
    expect(screen.getByText(/not assessed yet/i)).toBeInTheDocument()

    // Legacy unauthenticated demo strings and sample data badges must NOT appear
    expect(screen.queryByText(/preview mode/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/not signed in/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/not logged in/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/faculty demo view/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/sample data/i)).not.toBeInTheDocument()
  })

  it('shows honest empty states on live overview when student has no assessments yet', async () => {
    mockFetchMyAcademicMonitor.mockResolvedValueOnce(EMPTY_MONITOR)
    renderStudentDashboard()

    await waitFor(() => {
      expect(screen.getByText(/no diagnostic evidence yet/i)).toBeInTheDocument()
      expect(screen.getByText(/no recorded activity yet/i)).toBeInTheDocument()
      expect(screen.getByText(/getting started · no assessments yet/i)).toBeInTheDocument()
    })
    expect(screen.queryByText(/sample data/i)).not.toBeInTheDocument()
  })

  it('shows error state and retries cleanly when live overview API fails', async () => {
    const user = userEvent.setup()
    mockFetchMyAcademicMonitor
      .mockRejectedValueOnce(new ApiError(503, 'HTTP_503', 'Backend unavailable'))
      .mockResolvedValueOnce(LIVE_MONITOR)

    renderStudentDashboard()
    await waitFor(() => {
      expect(
        screen.getByText(/unable to load your live dashboard summary/i),
      ).toBeInTheDocument()
    })
    expect(screen.queryByText(/sample data/i)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /try again/i }))
    await waitFor(() => {
      expect(screen.getByText('5 / 15')).toBeInTheDocument()
    })
  })

  it('hides the redundant layout banner on live backend sections (overview/profile/assessment/lgf/knowledge-graph) and shows Preview Module on pending sections', async () => {
    for (const liveSection of [
      'overview',
      'learning',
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

    renderLayoutOnly('settings')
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

  it('localizes authenticated live dashboard overview in Tamil and Hindi', async () => {
    const user = userEvent.setup()
    renderStudentDashboard()

    await waitFor(() => {
      expect(screen.getByText(/your learning overview/i)).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'தமிழ்' }))
    expect(screen.getByText(/உங்கள் கற்றல் மேலோட்டம்/i)).toBeInTheDocument()
    expect(screen.getByText(/நேரடி PostgreSQL தரவு/i)).toBeInTheDocument()
    expect(screen.queryByText(/உள்நுழையவில்லை/i)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'हिन्दी' }))
    expect(screen.getByText(/आपका शिक्षण अवलोकन/i)).toBeInTheDocument()
    expect(screen.getByText(/लाइव PostgreSQL डेटा/i)).toBeInTheDocument()
    expect(screen.queryByText(/लॉग इन नहीं/i)).not.toBeInTheDocument()
  })
})

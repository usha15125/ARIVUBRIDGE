import type { Session } from '@supabase/supabase-js'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { AuthProvider } from '../context/AuthContext'
import { LanguageProvider } from '../context/LanguageContext'
import { FacultyDashboardPage } from '../pages/faculty/FacultyDashboardPage'
import { ApiError } from '../services/apiClient'
import type { AuthenticatedUser } from '../types/auth'
import type {
  ApiFacultyDashboardResponse,
  ApiFacultyStudentDetailResponse,
} from '../types/facultyApi'

const mockGetCurrentSession = vi.fn()
const mockFetchCurrentUser = vi.fn()
const mockFetchFacultyDashboard = vi.fn()
const mockFetchFacultyStudentDetail = vi.fn()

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
    fetchFacultyDashboard: (...args: unknown[]) =>
      mockFetchFacultyDashboard(...args),
    fetchFacultyStudentDetail: (...args: unknown[]) =>
      mockFetchFacultyStudentDetail(...args),
  }
})

const FAC_SESSION: Session = {
  access_token: 'faculty-live-token',
  refresh_token: 'refresh-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: {
    id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'prof@college.edu',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-12-26T00:00:00Z',
  },
}

const FAC_USER: AuthenticatedUser = {
  id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  email: 'prof@college.edu',
  full_name: 'Prof. Epistara',
  role: 'faculty',
  institution: 'Epistara College',
  preferred_language: 'en',
  is_active: true,
  student_profile: null,
}

const LIVE_DASH: ApiFacultyDashboardResponse = {
  faculty_id: FAC_USER.id,
  faculty_name: FAC_USER.full_name,
  selected_class_id: null,
  generated_at: '2026-12-26T10:00:00Z',
  overview: {
    assigned_classes_count: 1,
    total_enrolled_students: 1,
    total_submitted_assessments: 1,
    total_submitted_evidence_records: 2,
    concepts_assessed_count: 1,
    concepts_requiring_attention_count: 1,
    has_assigned_classes: true,
    has_real_activity: true,
  },
  classes: [
    {
      id: 'cls-1',
      code: 'DS-101',
      name: { en: 'MSc Data Science Sem 1', ta: 'தரவு அறிவியல் 1', hi: 'डेटा विज्ञान 1' },
      programme: { en: 'MSc Data Science', ta: 'MSc', hi: 'MSc' },
      subject_id: 'statistics',
      subject_title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
      academic_year: '2026-27',
      semester: '1',
      enrolled_students_count: 1,
      submitted_assessments_count: 1,
      concepts_requiring_attention: 1,
    },
  ],
  subject_summaries: [
    {
      subject_id: 'statistics',
      title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
      submitted_assessments: 1,
      total_attempts: 2,
      correct_count: 0,
      accuracy_percent: 0,
      students_assessed: 1,
    },
  ],
  concept_evidence: [
    {
      concept_id: 'stat_var',
      subject_id: 'statistics',
      concept_label: { en: 'Variance', ta: 'மாறுபாடு', hi: 'प्रसरण' },
      strong_evidence_count: 0,
      developing_count: 0,
      needs_more_practice_count: 1,
      not_assessed_count: 0,
      total_attempts: 2,
      prerequisite_ids: ['stat_mean'],
    },
  ],
  support_insights: [
    {
      id: 'ins-prereq',
      kind: 'prerequisite_review',
      concept_id: 'stat_var',
      concept_label: { en: 'Variance', ta: 'மாறுபாடு', hi: 'प्रसरण' },
      prerequisite_id: 'stat_mean',
      prerequisite_label: { en: 'Mean', ta: 'சராசரி', hi: 'माध्य' },
      affected_students_count: 1,
    },
  ],
  students: [
    {
      student_id: 'stu-1',
      full_name: 'Student Alpha',
      email: 'alpha@college.edu',
      institution: 'Epistara College',
      preferred_language: 'ta',
      submitted_assessments_count: 1,
      total_attempts: 2,
      accuracy_percent: 0,
      strong_evidence_count: 0,
      developing_count: 0,
      needs_more_practice_count: 1,
      not_assessed_count: 1,
      last_assessed_at: '2026-12-25T10:00:00Z',
    },
  ],
}

const STUDENT_DETAIL: ApiFacultyStudentDetailResponse = {
  class_id: 'cls-1',
  student_id: 'stu-1',
  full_name: 'Student Alpha',
  email: 'alpha@college.edu',
  institution: 'Epistara College',
  preferred_language: 'ta',
  degree: 'MSc Data Science',
  department: 'Data Science',
  semester: '1',
  submitted_assessments_count: 1,
  total_attempts: 2,
  overall_accuracy_percent: 0,
  subjects: LIVE_DASH.subject_summaries,
  concepts: [
    {
      concept_id: 'stat_var',
      subject_id: 'statistics',
      concept_label: { en: 'Variance', ta: 'மாறுபாடு', hi: 'प्रसरण' },
      status: 'needs_more_practice',
      confidence: 'moderate',
      total_attempts: 2,
      correct_count: 0,
      incorrect_count: 2,
      accuracy_percent: 0,
      prerequisite_ids: ['stat_mean'],
    },
  ],
  recent_assessments: [
    {
      session_id: 'sess-1',
      subject_id: 'statistics',
      subject_title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
      score_percent: 0,
      correct_count: 0,
      total_questions: 2,
      submitted_at: '2026-12-25T10:00:00Z',
    },
  ],
}

const EMPTY_DASH: ApiFacultyDashboardResponse = {
  faculty_id: FAC_USER.id,
  faculty_name: FAC_USER.full_name,
  selected_class_id: null,
  generated_at: '2026-12-26T10:00:00Z',
  overview: {
    assigned_classes_count: 0,
    total_enrolled_students: 0,
    total_submitted_assessments: 0,
    total_submitted_evidence_records: 0,
    concepts_assessed_count: 0,
    concepts_requiring_attention_count: 0,
    has_assigned_classes: false,
    has_real_activity: false,
  },
  classes: [],
  subject_summaries: [],
  concept_evidence: [],
  support_insights: [
    {
      id: 'insight-no-classes',
      kind: 'no_classes',
      concept_id: null,
      concept_label: null,
      prerequisite_id: null,
      prerequisite_label: null,
      affected_students_count: 0,
    },
  ],
  students: [],
}

function renderFaculty() {
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={['/faculty/dashboard']}>
          <Routes>
            <Route
              path="/faculty/dashboard"
              element={
                <ProtectedRoute allowedRoles={['faculty']}>
                  <FacultyDashboardPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>,
  )
}

describe('Phase 23 Persistent Faculty Intelligence Dashboard', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockGetCurrentSession.mockResolvedValue({ session: FAC_SESSION, errorCode: null })
    mockFetchCurrentUser.mockResolvedValue(FAC_USER)
    mockFetchFacultyDashboard.mockResolvedValue(LIVE_DASH)
    mockFetchFacultyStudentDetail.mockResolvedValue(STUDENT_DETAIL)
  })

  it('loads real assigned classes, evidence matrix, support insight, student detail, and EN/TA/HI support', async () => {
    const user = userEvent.setup()
    renderFaculty()

    await waitFor(() => {
      expect(screen.getByText('Student Alpha')).toBeInTheDocument()
    })
    expect(screen.getByText(/authorized class data only/i)).toBeInTheDocument()
    expect(screen.getAllByText(/ds-101/i).length).toBeGreaterThanOrEqual(1)
    expect(
      screen.getByText(/variance shows practice needs for 1 enrolled student/i),
    ).toBeInTheDocument()

    // Open authorized student summary
    await user.click(screen.getByRole('button', { name: /view summary/i }))
    await waitFor(() => {
      expect(mockFetchFacultyStudentDetail).toHaveBeenCalledWith(
        'faculty-live-token',
        'cls-1',
        'stu-1',
      )
      expect(
        screen.getByText(/authorized student learning summary/i),
      ).toBeInTheDocument()
    })

    // Switch to Tamil and Hindi
    await user.click(screen.getByRole('button', { name: 'தமிழ்' }))
    expect(screen.getByText(/அங்கீகரிக்கப்பட்ட வகுப்புத் தரவு மட்டுமே/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'हिन्दी' }))
    expect(screen.getByText(/केवल अधिकृत कक्षा डेटा/i)).toBeInTheDocument()
  })

  it('shows honest empty state when no classes are assigned yet', async () => {
    mockFetchFacultyDashboard.mockResolvedValueOnce(EMPTY_DASH)
    renderFaculty()

    await waitFor(() => {
      expect(
        screen.getByText(/no classes assigned to your account yet/i),
      ).toBeInTheDocument()
    })
    expect(screen.queryByText(/student alpha/i)).not.toBeInTheDocument()
  })

  it('shows error state and retries cleanly when API fails', async () => {
    const user = userEvent.setup()
    mockFetchFacultyDashboard
      .mockRejectedValueOnce(new ApiError(503, 'HTTP_503', 'Database offline'))
      .mockResolvedValueOnce(LIVE_DASH)

    renderFaculty()
    await waitFor(() => {
      expect(
        screen.getByText(/unable to load faculty dashboard/i),
      ).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /try again/i }))
    await waitFor(() => {
      expect(screen.getByText('Student Alpha')).toBeInTheDocument()
    })
  })
})

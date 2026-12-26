import type { Session } from '@supabase/supabase-js'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { DashboardLayout } from '../components/dashboard/DashboardLayout'
import { LanguageSwitcher } from '../components/ui/LanguageSwitcher'
import { AuthProvider } from '../context/AuthContext'
import { LanguageProvider } from '../context/LanguageContext'
import { AcademicMonitorPage } from '../pages/student/AcademicMonitorPage'
import { ApiError } from '../services/apiClient'
import type { ApiAcademicMonitorResponse } from '../types/academicMonitorApi'
import type { AuthenticatedUser } from '../types/auth'

const mockGetCurrentSession = vi.fn()
const mockFetchCurrentUser = vi.fn()
const mockFetchMyAcademicMonitor = vi.fn()
const mockCreateLearningGoal = vi.fn()
const mockUpdateLearningGoal = vi.fn()
const mockDeleteLearningGoal = vi.fn()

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
    fetchMyAcademicMonitor: (...args: unknown[]) =>
      mockFetchMyAcademicMonitor(...args),
    createLearningGoal: (...args: unknown[]) => mockCreateLearningGoal(...args),
    updateLearningGoal: (...args: unknown[]) => mockUpdateLearningGoal(...args),
    deleteLearningGoal: (...args: unknown[]) => mockDeleteLearningGoal(...args),
  }
})

const SESSION: Session = {
  access_token: 'student-monitor-token',
  refresh_token: 'refresh-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: {
    id: '88888888-8888-8888-8888-888888888888',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'monitor@college.edu',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-12-26T00:00:00Z',
  },
}

const STUDENT: AuthenticatedUser = {
  id: '88888888-8888-8888-8888-888888888888',
  email: 'monitor@college.edu',
  full_name: 'Monitor Student',
  role: 'student',
  institution: 'Epistara College',
  preferred_language: 'en',
  is_active: true,
  student_profile: null,
}

const LIVE_MONITOR: ApiAcademicMonitorResponse = {
  student_id: STUDENT.id,
  has_real_data: true,
  generated_at: '2026-12-26T10:00:00Z',
  overview: {
    total_completed_assessments: 2,
    total_submitted_evidence_records: 3,
    concepts_assessed: 2,
    total_catalog_concepts: 3,
    strong_evidence_count: 0,
    developing_count: 1,
    needs_more_practice_count: 1,
    not_assessed_count: 1,
    evidence_coverage_percent: 66.7,
    active_goals_count: 1,
    completed_goals_count: 0,
    total_recorded_activities: 2,
    has_real_activity: true,
  },
  subjects: [
    {
      subject_id: 'statistics',
      title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
      completed_assessments: 1,
      total_attempts: 2,
      correct_count: 0,
      incorrect_count: 2,
      concepts_assessed: 1,
      total_concepts: 2,
      evidence_coverage_percent: 50,
      accuracy_percent: 0,
      latest_assessment_at: '2026-12-24T10:00:00Z',
    },
    {
      subject_id: 'cs',
      title: { en: 'Computer Science', ta: 'கணினி அறிவியல்', hi: 'कंप्यूटर विज्ञान' },
      completed_assessments: 1,
      total_attempts: 1,
      correct_count: 1,
      incorrect_count: 0,
      concepts_assessed: 1,
      total_concepts: 1,
      evidence_coverage_percent: 100,
      accuracy_percent: 100,
      latest_assessment_at: '2026-12-25T10:00:00Z',
    },
  ],
  assessment_trends: [
    {
      session_id: 'sess-1',
      subject_id: 'statistics',
      subject_title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
      score_percent: 0,
      correct_count: 0,
      total_questions: 2,
      submitted_at: '2026-12-24T10:00:00Z',
    },
    {
      session_id: 'sess-2',
      subject_id: 'cs',
      subject_title: { en: 'Computer Science', ta: 'கணினி அறிவியல்', hi: 'कंप्यूटर विज्ञान' },
      score_percent: 100,
      correct_count: 1,
      total_questions: 1,
      submitted_at: '2026-12-25T10:00:00Z',
    },
  ],
  concepts: [
    {
      concept_id: 'stat_variance',
      subject_id: 'statistics',
      topic_id: 'stat-spread',
      concept_label: { en: 'Variance', ta: 'மாறுபாடு', hi: 'प्रसरण' },
      status: 'needs_more_practice',
      confidence: 'moderate',
      total_attempts: 2,
      correct_count: 0,
      incorrect_count: 2,
      accuracy_percent: 0,
      has_sufficient_evidence: true,
      last_assessed_at: '2026-12-24T10:00:00Z',
      prerequisite_ids: ['stat_mean'],
    },
    {
      concept_id: 'stat_mean',
      subject_id: 'statistics',
      topic_id: 'stat-central',
      concept_label: { en: 'Mean & Median', ta: 'சராசரி', hi: 'माध्य' },
      status: 'not_assessed',
      confidence: 'none',
      total_attempts: 0,
      correct_count: 0,
      incorrect_count: 0,
      accuracy_percent: null,
      has_sufficient_evidence: false,
      last_assessed_at: null,
      prerequisite_ids: [],
    },
  ],
  recommendations: [
    {
      id: 'prereq-stat_variance-stat_mean',
      kind: 'revisit_prerequisite',
      subject_id: 'statistics',
      subject_title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
      concept_id: 'stat_variance',
      concept_label: { en: 'Variance', ta: 'மாறுபாடு', hi: 'प्रसरण' },
      prerequisite_id: 'stat_mean',
      prerequisite_label: { en: 'Mean & Median', ta: 'சராசரி', hi: 'माध्य' },
      reason_code: 'why_prereq',
      reason: "'Variance' shows repeated difficulty (0/2 correct) and its prerequisite 'Mean & Median' is not assessed.",
      action_path: '/dashboard/knowledge-graph',
    },
  ],
  timeline: [
    {
      id: 'session-sess-2',
      activity_type: 'assessment_completed',
      subject_id: 'cs',
      subject_title: { en: 'Computer Science', ta: 'கணினி அறிவியல்', hi: 'कंप्यूटर विज्ञान' },
      concept_id: null,
      concept_label: null,
      assessment_session_id: 'sess-2',
      score_percent: 100,
      correct_count: 1,
      total_questions: 1,
      goal_title: null,
      source: 'assessment',
      occurred_at: '2026-12-25T10:00:00Z',
    },
  ],
  goals: [
    {
      id: 'goal-1',
      subject_id: 'statistics',
      subject_title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
      concept_id: 'stat_mean',
      concept_label: { en: 'Mean & Median', ta: 'சராசரி', hi: 'माध्य' },
      title: 'Revise Mean fundamentals',
      target_date: '2026-12-30',
      completed: false,
      completed_at: null,
      created_at: '2026-12-26T09:00:00Z',
    },
  ],
}

const EMPTY_MONITOR: ApiAcademicMonitorResponse = {
  student_id: STUDENT.id,
  has_real_data: false,
  generated_at: '2026-12-26T10:00:00Z',
  overview: {
    total_completed_assessments: 0,
    total_submitted_evidence_records: 0,
    concepts_assessed: 0,
    total_catalog_concepts: 2,
    strong_evidence_count: 0,
    developing_count: 0,
    needs_more_practice_count: 0,
    not_assessed_count: 2,
    evidence_coverage_percent: 0,
    active_goals_count: 0,
    completed_goals_count: 0,
    total_recorded_activities: 0,
    has_real_activity: false,
  },
  subjects: [
    {
      subject_id: 'statistics',
      title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
      completed_assessments: 0,
      total_attempts: 0,
      correct_count: 0,
      incorrect_count: 0,
      concepts_assessed: 0,
      total_concepts: 2,
      evidence_coverage_percent: 0,
      accuracy_percent: null,
      latest_assessment_at: null,
    },
  ],
  assessment_trends: [],
  concepts: [
    {
      concept_id: 'stat_mean',
      subject_id: 'statistics',
      topic_id: 'stat-central',
      concept_label: { en: 'Mean & Median', ta: 'சராசரி', hi: 'माध्य' },
      status: 'not_assessed',
      confidence: 'none',
      total_attempts: 0,
      correct_count: 0,
      incorrect_count: 0,
      accuracy_percent: null,
      has_sufficient_evidence: false,
      last_assessed_at: null,
      prerequisite_ids: [],
    },
  ],
  recommendations: [
    {
      id: 'start-first-diagnostic',
      kind: 'start_diagnostic',
      subject_id: 'statistics',
      subject_title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
      concept_id: null,
      concept_label: null,
      prerequisite_id: null,
      prerequisite_label: null,
      reason_code: 'why_start_diagnostic',
      reason: 'No submitted diagnostic assessments exist yet.',
      action_path: '/dashboard/assessment',
    },
  ],
  timeline: [],
  goals: [],
}

function renderMonitor() {
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={['/dashboard/academic-monitor']}>
          <LanguageSwitcher variant="surface" />
          <Routes>
            <Route
              path="/dashboard/academic-monitor"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <DashboardLayout activeSection="academic-monitor">
                    <AcademicMonitorPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>,
  )
}

describe('Persistent AI Academic Monitor', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockGetCurrentSession.mockResolvedValue({ session: SESSION, errorCode: null })
    mockFetchCurrentUser.mockResolvedValue(STUDENT)
    mockFetchMyAcademicMonitor.mockResolvedValue(LIVE_MONITOR)
    mockCreateLearningGoal.mockResolvedValue(LIVE_MONITOR.goals[0])
    mockUpdateLearningGoal.mockResolvedValue({ ...LIVE_MONITOR.goals[0], completed: true })
    mockDeleteLearningGoal.mockResolvedValue(undefined)
  })

  it('displays live progress, hides Preview Module banner, distinguishes Not Assessed, and supports EN/TA/HI', async () => {
    const user = userEvent.setup()
    renderMonitor()

    await waitFor(() => {
      expect(
        screen.getByText(/not assessed yet — not a weakness/i),
      ).toBeInTheDocument()
    })
    expect(screen.queryByText(/preview module/i)).not.toBeInTheDocument()
    expect(
      screen.getByText(/live persistent academic monitor/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/prerequisite review suggested/i)).toBeInTheDocument()
    expect(screen.getByText(/revise mean fundamentals/i)).toBeInTheDocument()

    // Switch to Tamil & Hindi
    await user.click(screen.getAllByRole('button', { name: 'தமிழ்' })[0])
    expect(
      screen.getByText(/சேமிக்கப்பட்ட கல்வி கண்காணிப்பி/i),
    ).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'हिन्दी' })[0])
    expect(
      screen.getByText(/लाइव स्थायी शैक्षणिक मॉनिटर/i),
    ).toBeInTheDocument()
  })

  it('shows honest empty state without fabricated scores when no assessments exist', async () => {
    mockFetchMyAcademicMonitor.mockResolvedValueOnce(EMPTY_MONITOR)
    renderMonitor()

    await waitFor(() => {
      expect(
        screen.getByText(/no submitted assessments recorded yet/i),
      ).toBeInTheDocument()
    })
    expect(screen.getByText(/^not assessed yet$/i)).toBeInTheDocument()
    expect(screen.getByText(/not assessed yet — not a weakness/i)).toBeInTheDocument()
    expect(screen.getByText(/no recorded learning activity yet/i)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /start diagnostic assessment/i }),
    ).toBeInTheDocument()
  })

  it('supports creating, completing, and deleting persisted learning goals', async () => {
    const user = userEvent.setup()
    renderMonitor()

    await waitFor(() => {
      expect(screen.getByText(/revise mean fundamentals/i)).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /add goal/i }))
    await user.type(
      screen.getByPlaceholderText(/revise mean and median basics/i),
      'Practice Variance problems',
    )
    await user.click(screen.getByRole('button', { name: /save goal/i }))
    await waitFor(() => {
      expect(mockCreateLearningGoal).toHaveBeenCalledTimes(1)
    })

    await user.click(screen.getByRole('button', { name: /mark complete/i }))
    await waitFor(() => {
      expect(mockUpdateLearningGoal).toHaveBeenCalledWith(
        'student-monitor-token',
        'goal-1',
        { completed: true },
      )
    })

    await user.click(screen.getByRole('button', { name: /delete goal/i }))
    await waitFor(() => {
      expect(mockDeleteLearningGoal).toHaveBeenCalledWith(
        'student-monitor-token',
        'goal-1',
      )
    })
  })

  it('shows load error and retries cleanly when API fails', async () => {
    const user = userEvent.setup()
    mockFetchMyAcademicMonitor
      .mockRejectedValueOnce(new ApiError(503, 'HTTP_503', 'Database offline'))
      .mockResolvedValueOnce(LIVE_MONITOR)

    renderMonitor()
    await waitFor(() => {
      expect(
        screen.getByText(/unable to load academic monitor/i),
      ).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /try again/i }))
    await waitFor(() => {
      expect(
        screen.getByText(/live persistent academic monitor/i),
      ).toBeInTheDocument()
    })
  })
})

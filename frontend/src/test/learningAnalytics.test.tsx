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
import { LearningAnalyticsPage } from '../pages/student/LearningAnalyticsPage'
import { ApiError } from '../services/apiClient'
import type { AuthenticatedUser } from '../types/auth'
import type { ApiLearningAnalyticsResponse } from '../types/learningAnalyticsApi'

const mockGetCurrentSession = vi.fn()
const mockFetchCurrentUser = vi.fn()
const mockFetchMyLearningAnalytics = vi.fn()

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
    fetchMyLearningAnalytics: (...args: unknown[]) =>
      mockFetchMyLearningAnalytics(...args),
  }
})

const SESSION: Session = {
  access_token: 'student-analytics-token',
  refresh_token: 'refresh-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: {
    id: '99999999-9999-9999-9999-999999999999',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'analytics@college.edu',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-12-26T00:00:00Z',
  },
}

const STUDENT: AuthenticatedUser = {
  id: '99999999-9999-9999-9999-999999999999',
  email: 'analytics@college.edu',
  full_name: 'Analytics Student',
  role: 'student',
  institution: 'Epistara College',
  preferred_language: 'en',
  is_active: true,
  student_profile: null,
}

const LIVE_ANALYTICS: ApiLearningAnalyticsResponse = {
  student_id: STUDENT.id,
  has_real_data: true,
  has_sufficient_trend: true,
  generated_at: '2026-12-26T10:00:00Z',
  overview: {
    total_submitted_assessments: 2,
    total_submitted_answers: 4,
    correct_answers: 2,
    incorrect_answers: 2,
    overall_accuracy_percent: 50,
    concepts_assessed: 2,
    total_catalog_concepts: 4,
    evidence_coverage_percent: 50,
    reassessed_concepts_count: 2,
  },
  status_distribution: {
    strong_evidence: 1,
    developing: 0,
    needs_more_practice: 1,
    not_assessed: 2,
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
      concepts_needing_evidence: 1,
      evidence_coverage_percent: 50,
      accuracy_percent: 0,
      score_trend: [],
    },
    {
      subject_id: 'cs',
      title: { en: 'Computer Science', ta: 'கணினி அறிவியல்', hi: 'कंप्यूटर विज्ञान' },
      completed_assessments: 1,
      total_attempts: 2,
      correct_count: 2,
      incorrect_count: 0,
      concepts_assessed: 1,
      total_concepts: 1,
      concepts_needing_evidence: 0,
      evidence_coverage_percent: 100,
      accuracy_percent: 100,
      score_trend: [],
    },
    {
      subject_id: 'ds',
      title: { en: 'Data Science', ta: 'தரவு அறிவியல்', hi: 'डेटा विज्ञान' },
      completed_assessments: 0,
      total_attempts: 0,
      correct_count: 0,
      incorrect_count: 0,
      concepts_assessed: 0,
      total_concepts: 1,
      concepts_needing_evidence: 1,
      evidence_coverage_percent: 0,
      accuracy_percent: null,
      score_trend: [],
    },
  ],
  progress_over_time: [
    {
      session_id: 'sess-1',
      subject_id: 'statistics',
      subject_title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
      score_percent: 0,
      correct_count: 0,
      total_questions: 2,
      submitted_at: '2026-12-23T10:00:00Z',
    },
    {
      session_id: 'sess-2',
      subject_id: 'cs',
      subject_title: { en: 'Computer Science', ta: 'கணினி அறிவியல்', hi: 'कंप्यूटर विज्ञान' },
      score_percent: 100,
      correct_count: 2,
      total_questions: 2,
      submitted_at: '2026-12-25T10:00:00Z',
    },
  ],
  concepts: [
    {
      concept_id: 'stat_var',
      subject_id: 'statistics',
      topic_id: 't-stat',
      concept_label: { en: 'Variance', ta: 'மாறுபாடு', hi: 'प्रसरण' },
      status: 'needs_more_practice',
      confidence: 'moderate',
      total_attempts: 2,
      correct_count: 0,
      incorrect_count: 2,
      accuracy_percent: 0,
      prerequisite_ids: ['stat_mean'],
    },
    {
      concept_id: 'stat_mean',
      subject_id: 'statistics',
      topic_id: 't-stat',
      concept_label: { en: 'Mean', ta: 'சராசரி', hi: 'माध्य' },
      status: 'not_assessed',
      confidence: 'none',
      total_attempts: 0,
      correct_count: 0,
      incorrect_count: 0,
      accuracy_percent: null,
      prerequisite_ids: [],
    },
  ],
  insights: [
    {
      id: 'ins-1',
      kind: 'prerequisite_link',
      subject_id: 'statistics',
      subject_title: null,
      secondary_subject_title: null,
      concept_id: 'stat_var',
      concept_label: { en: 'Variance', ta: 'மாறுபாடு', hi: 'प्रसरण' },
      prerequisite_id: 'stat_mean',
      prerequisite_label: { en: 'Mean', ta: 'சராசரி', hi: 'माध्य' },
      attempts: 2,
      accuracy_percent: 0,
    },
  ],
}

const EMPTY_ANALYTICS: ApiLearningAnalyticsResponse = {
  student_id: STUDENT.id,
  has_real_data: false,
  has_sufficient_trend: false,
  generated_at: '2026-12-26T10:00:00Z',
  overview: {
    total_submitted_assessments: 0,
    total_submitted_answers: 0,
    correct_answers: 0,
    incorrect_answers: 0,
    overall_accuracy_percent: null,
    concepts_assessed: 0,
    total_catalog_concepts: 4,
    evidence_coverage_percent: 0,
    reassessed_concepts_count: 0,
  },
  status_distribution: {
    strong_evidence: 0,
    developing: 0,
    needs_more_practice: 0,
    not_assessed: 4,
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
      concepts_needing_evidence: 2,
      evidence_coverage_percent: 0,
      accuracy_percent: null,
      score_trend: [],
    },
  ],
  progress_over_time: [],
  concepts: [],
  insights: [
    {
      id: 'ins-empty',
      kind: 'no_data',
      subject_id: null,
      subject_title: null,
      secondary_subject_title: null,
      concept_id: null,
      concept_label: null,
      prerequisite_id: null,
      prerequisite_label: null,
      attempts: null,
      accuracy_percent: null,
    },
  ],
}

function renderAnalytics() {
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={['/dashboard/learning-analytics']}>
          <LanguageSwitcher variant="surface" />
          <Routes>
            <Route
              path="/dashboard/learning-analytics"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <DashboardLayout activeSection="analytics">
                    <LearningAnalyticsPage />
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

describe('Phase 22 Persistent Learning Analytics', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockGetCurrentSession.mockResolvedValue({ session: SESSION, errorCode: null })
    mockFetchCurrentUser.mockResolvedValue(STUDENT)
    mockFetchMyLearningAnalytics.mockResolvedValue(LIVE_ANALYTICS)
  })

  it('displays live metrics, trend chart, LGF distribution, insights, hides Preview Module, and supports EN/TA/HI', async () => {
    const user = userEvent.setup()
    renderAnalytics()

    await waitFor(() => {
      expect(
        screen.getByRole('img', { name: /chronological assessment score trend chart/i }),
      ).toBeInTheDocument()
    })

    expect(screen.queryByText(/preview module/i)).not.toBeInTheDocument()
    expect(screen.getByText(/live persistent learning analytics/i)).toBeInTheDocument()
    expect(screen.getByText(/^not assessed yet$/i)).toBeInTheDocument()
    expect(
      screen.getByText(/variance shows difficulty across 2 attempts and its curated prerequisite mean/i),
    ).toBeInTheDocument()

    // Filter by Statistics
    await user.click(screen.getByRole('button', { name: /^statistics$/i }))
    await waitFor(() => {
      expect(mockFetchMyLearningAnalytics).toHaveBeenCalledWith(
        'student-analytics-token',
        'statistics',
        expect.anything(),
      )
    })

    // Switch to Tamil & Hindi
    await user.click(screen.getAllByRole('button', { name: 'தமிழ்' })[0])
    expect(screen.getByText(/சேமிக்கப்பட்ட கற்றல் பகுப்பாய்வு/i)).toBeInTheDocument()
    expect(screen.getByText(/மாறுபாடு கருத்தில் 2 முயற்சிகளில் சிரமம்/i)).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: 'हिन्दी' })[0])
    expect(screen.getByText(/लाइव स्थायी अध्ययन विश्लेषण/i)).toBeInTheDocument()
    expect(screen.getByText(/प्रसरण में 2 प्रयासों में कठिनाई/i)).toBeInTheDocument()
  })

  it('shows honest empty state and insufficient trend message when no assessments exist', async () => {
    mockFetchMyLearningAnalytics.mockResolvedValueOnce(EMPTY_ANALYTICS)
    renderAnalytics()

    await waitFor(() => {
      expect(
        screen.getByText(/no submitted assessment data yet/i),
      ).toBeInTheDocument()
    })
    expect(screen.getByText(/no data yet/i)).toBeInTheDocument()
    expect(screen.getByText(/insufficient historical data/i)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /start diagnostic assessment/i }),
    ).toBeInTheDocument()
  })

  it('shows single-session insufficient trend notice cleanly', async () => {
    mockFetchMyLearningAnalytics.mockResolvedValueOnce({
      ...LIVE_ANALYTICS,
      has_sufficient_trend: false,
      progress_over_time: [LIVE_ANALYTICS.progress_over_time[0]],
    })
    renderAnalytics()

    await waitFor(() => {
      expect(screen.getByText(/1 submitted assessment recorded so far/i)).toBeInTheDocument()
    })
  })

  it('shows error state and retries cleanly when API fails', async () => {
    const user = userEvent.setup()
    mockFetchMyLearningAnalytics
      .mockRejectedValueOnce(new ApiError(503, 'HTTP_503', 'Offline'))
      .mockResolvedValueOnce(LIVE_ANALYTICS)

    renderAnalytics()
    await waitFor(() => {
      expect(screen.getByText(/unable to load learning analytics/i)).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /try again/i }))
    await waitFor(() => {
      expect(screen.getByText(/live persistent learning analytics/i)).toBeInTheDocument()
    })
  })
})

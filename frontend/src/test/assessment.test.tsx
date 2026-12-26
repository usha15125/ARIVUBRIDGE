import type { Session } from '@supabase/supabase-js'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { AuthProvider } from '../context/AuthContext'
import { LanguageProvider } from '../context/LanguageContext'
import { DiagnosticAssessmentPage } from '../pages/assessment/DiagnosticAssessmentPage'
import { ApiError } from '../services/apiClient'
import type {
  ApiAssessmentHistoryItem,
  ApiAssessmentSessionCreateResponse,
  ApiAssessmentSessionResults,
  ApiAssessmentSubject,
  ApiAssessmentTopic,
} from '../types/assessmentApi'
import type { AuthenticatedUser } from '../types/auth'

const mockGetCurrentSession = vi.fn()
const mockFetchCurrentUser = vi.fn()
const mockFetchSubjects = vi.fn()
const mockFetchTopics = vi.fn()
const mockFetchHistory = vi.fn()
const mockCreateSession = vi.fn()
const mockSubmitSession = vi.fn()
const mockFetchResults = vi.fn()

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
    fetchAssessmentSubjects: (...args: unknown[]) => mockFetchSubjects(...args),
    fetchAssessmentTopics: (...args: unknown[]) => mockFetchTopics(...args),
    fetchAssessmentHistory: (...args: unknown[]) => mockFetchHistory(...args),
    createAssessmentSession: (...args: unknown[]) => mockCreateSession(...args),
    submitAssessmentSession: (...args: unknown[]) => mockSubmitSession(...args),
    fetchAssessmentSessionResults: (...args: unknown[]) =>
      mockFetchResults(...args),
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
    email: 'student@college.edu',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-01-01T00:00:00Z',
  },
}

const STUDENT_USER: AuthenticatedUser = {
  id: '11111111-1111-1111-1111-111111111111',
  email: 'student@college.edu',
  full_name: 'Student One',
  role: 'student',
  institution: 'Epistara College',
  preferred_language: 'en',
  is_active: true,
  student_profile: null,
}

const SUBJECTS: ApiAssessmentSubject[] = [
  {
    id: 'statistics',
    title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
    description: {
      en: 'Check core foundations.',
      ta: 'அடிப்படைகளைச் சரிபார்க்கவும்.',
      hi: 'मुख्य बुनियाद जाँचें।',
    },
    estimated_minutes: 6,
    topic_ids: ['stat-probability'],
    question_count: 1,
  },
]

const TOPICS: ApiAssessmentTopic[] = [
  {
    id: 'stat-probability',
    subject_id: 'statistics',
    name: { en: 'Probability', ta: 'நிகழ்தகவு', hi: 'प्रायिकता' },
    description: {
      en: 'Chance basics.',
      ta: 'வாய்ப்பு அடிப்படைகள்.',
      hi: 'प्रायिकता मूल बातें।',
    },
    concept_ids: ['stat_prob_basic'],
    question_count: 1,
  },
]

const CREATED_SESSION: ApiAssessmentSessionCreateResponse = {
  session_id: 'sess-001',
  subject_id: 'statistics',
  status: 'in_progress',
  selected_topic_ids: ['stat-probability'],
  total_questions: 1,
  created_at: '2026-12-26T10:00:00Z',
  questions: [
    {
      id: 'stat-q4',
      subject_id: 'statistics',
      topic_id: 'stat-probability',
      concept_id: 'stat_prob_basic',
      concept_label: { en: 'Basic Probability', ta: 'அடிப்படை நிகழ்தகவு', hi: 'मूल प्रायिकता' },
      prerequisite_concept_ids: [],
      difficulty: 'foundational',
      prompt: {
        en: 'What is the probability of rolling an even number on a fair die?',
        ta: 'சமநிலைப் பகடையில் இரட்டை எண் கிடைக்கும் நிகழ்தகவு என்ன?',
        hi: 'एक निष्पक्ष पासे पर सम संख्या आने की प्रायिकता क्या है?',
      },
      options: [
        { id: 'a', label: { en: '1/2', ta: '1/2', hi: '1/2' } },
        { id: 'b', label: { en: '1/3', ta: '1/3', hi: '1/3' } },
        { id: 'c', label: { en: '1/6', ta: '1/6', hi: '1/6' } },
        { id: 'd', label: { en: '2/3', ta: '2/3', hi: '2/3' } },
      ],
    },
  ],
}

const SUBMITTED_RESULTS: ApiAssessmentSessionResults = {
  session_id: 'sess-001',
  student_id: STUDENT_USER.id,
  subject_id: 'statistics',
  status: 'submitted',
  is_provisional: true,
  total_questions: 1,
  correct_count: 1,
  incorrect_count: 0,
  unanswered_count: 0,
  score_percent: 100,
  completed_at: '2026-12-26T10:05:00Z',
  submitted_at: '2026-12-26T10:05:00Z',
  topic_performance: [
    {
      topic_id: 'stat-probability',
      topic_name: TOPICS[0].name,
      total: 1,
      correct: 1,
      incorrect: 0,
      score_percent: 100,
    },
  ],
  reviews: [
    {
      question_id: 'stat-q4',
      subject_id: 'statistics',
      topic_id: 'stat-probability',
      concept_id: 'stat_prob_basic',
      concept_label: CREATED_SESSION.questions[0].concept_label,
      prerequisite_concept_ids: [],
      difficulty: 'foundational',
      prompt: CREATED_SESSION.questions[0].prompt,
      options: CREATED_SESSION.questions[0].options,
      selected_option_id: 'a',
      correct_option_id: 'a',
      is_correct: true,
      explanation: {
        en: 'Three of the six faces (2, 4, 6) are even, so 3/6 = 1/2.',
        ta: 'ஆறு பக்கங்களில் மூன்று (2, 4, 6) இரட்டை எண்கள், எனவே 3/6 = 1/2.',
        hi: 'छह में से तीन फलक (2, 4, 6) सम हैं, इसलिए 3/6 = 1/2।',
      },
    },
  ],
  evidence_records: [
    {
      attempt_id: 'att-001',
      session_id: 'sess-001',
      student_id: STUDENT_USER.id,
      subject_id: 'statistics',
      topic_id: 'stat-probability',
      concept_id: 'stat_prob_basic',
      question_id: 'stat-q4',
      selected_option_id: 'a',
      correct_option_id: 'a',
      is_correct: true,
      difficulty: 'foundational',
      prerequisite_concept_ids: [],
      answered_at: '2026-12-26T10:05:00Z',
    },
  ],
}

const HISTORY_ITEM: ApiAssessmentHistoryItem = {
  session_id: 'sess-001',
  subject_id: 'statistics',
  subject_title: SUBJECTS[0].title,
  selected_topic_ids: ['stat-probability'],
  topic_names: [TOPICS[0].name],
  status: 'submitted',
  total_questions: 1,
  correct_count: 1,
  incorrect_count: 0,
  unanswered_count: 0,
  score_percent: 100,
  is_provisional: true,
  created_at: '2026-12-26T10:00:00Z',
  submitted_at: '2026-12-26T10:05:00Z',
}

function renderAssessment(initialPath = '/dashboard/assessment') {
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route
              path="/dashboard/assessment"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <DiagnosticAssessmentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/assessment/:subjectId"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <DiagnosticAssessmentPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>,
  )
}

describe('Phase 18 Persistent Diagnostic Assessment Flow', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockGetCurrentSession.mockResolvedValue({ session: SESSION, errorCode: null })
    mockFetchCurrentUser.mockResolvedValue(STUDENT_USER)
    mockFetchSubjects.mockResolvedValue(SUBJECTS)
    mockFetchTopics.mockResolvedValue(TOPICS)
    mockFetchHistory.mockResolvedValue([])
    mockCreateSession.mockResolvedValue(CREATED_SESSION)
    mockSubmitSession.mockResolvedValue(SUBMITTED_RESULTS)
    mockFetchResults.mockResolvedValue(SUBMITTED_RESULTS)
  })

  it('completes live flow: subjects -> topics -> quiz (no answers) -> submit -> results & explanation', async () => {
    const user = userEvent.setup()
    renderAssessment()

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /statistics/i })).toBeInTheDocument()
    })
    expect(screen.getByText(/no assessments recorded yet/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /explore topics/i }))
    await waitFor(() => {
      expect(screen.getByText(/probability/i)).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /start diagnostic assessment/i }))
    await waitFor(() => {
      expect(
        screen.getByText(/probability of rolling an even number/i),
      ).toBeInTheDocument()
    })
    // Explanation must NOT appear before submission.
    expect(screen.queryByText(/three of the six faces/i)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /1\/2/i }))
    await user.click(screen.getByRole('button', { name: /submit assessment/i }))
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /confirm & submit/i })).toBeInTheDocument()
    })
    await user.click(screen.getByRole('button', { name: /confirm & submit/i }))

    await waitFor(() => {
      expect(screen.getByText(/three of the six faces/i)).toBeInTheDocument()
    })
    expect(mockCreateSession).toHaveBeenCalledTimes(1)
    expect(mockSubmitSession).toHaveBeenCalledWith(
      'student-token',
      'sess-001',
      { 'stat-q4': 'a' },
    )
    // Persisted badge shown instead of sample demonstration badge.
    expect(screen.queryByText(/sample demonstration/i)).not.toBeInTheDocument()
  })

  it('renders assessment history and opens saved results after refresh', async () => {
    const user = userEvent.setup()
    mockFetchHistory.mockResolvedValue([HISTORY_ITEM])
    renderAssessment()

    await waitFor(() => {
      expect(screen.getByText(/your assessment history/i)).toBeInTheDocument()
      expect(screen.getByText(/100%/)).toBeInTheDocument()
      expect(screen.getByText(/1 correct \/ 0 incorrect/i)).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /view results/i }))
    await waitFor(() => {
      expect(mockFetchResults).toHaveBeenCalledWith('student-token', 'sess-001')
      expect(screen.getByText(/three of the six faces/i)).toBeInTheDocument()
    })
  })

  it('shows error and retries cleanly when backend subjects fail to load', async () => {
    const user = userEvent.setup()
    mockFetchSubjects
      .mockRejectedValueOnce(new ApiError(503, 'HTTP_503', 'Offline'))
      .mockResolvedValueOnce(SUBJECTS)

    renderAssessment()
    await waitFor(() => {
      expect(screen.getByText(/unable to load assessment data/i)).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /try again/i }))
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /statistics/i })).toBeInTheDocument()
    })
  })
})


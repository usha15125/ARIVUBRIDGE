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
import { MyLearningPage } from '../pages/student/MyLearningPage'
import { ApiError } from '../services/apiClient'
import type { ApiAcademicMonitorResponse } from '../types/academicMonitorApi'
import type { AuthenticatedUser } from '../types/auth'
import type { ApiKnowledgeGraphResponse } from '../types/knowledgeGraphApi'

const mockGetCurrentSession = vi.fn()
const mockFetchCurrentUser = vi.fn()
const mockFetchMyKnowledgeGraph = vi.fn()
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
    fetchMyKnowledgeGraph: (...args: unknown[]) =>
      mockFetchMyKnowledgeGraph(...args),
    fetchMyAcademicMonitor: (...args: unknown[]) =>
      mockFetchMyAcademicMonitor(...args),
  }
})

const SESSION: Session = {
  access_token: 'learning-student-token',
  refresh_token: 'refresh-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: {
    id: '99999999-9999-9999-9999-999999999999',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'learner@college.edu',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-12-27T00:00:00Z',
  },
}

const STUDENT: AuthenticatedUser = {
  id: '99999999-9999-9999-9999-999999999999',
  email: 'learner@college.edu',
  full_name: 'Learner Student',
  role: 'student',
  institution: 'Epistara College',
  preferred_language: 'en',
  is_active: true,
  student_profile: null,
}

const GRAPH_DATA: ApiKnowledgeGraphResponse = {
  student_id: STUDENT.id,
  has_real_evidence: true,
  subjects: [
    {
      id: 'statistics',
      title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
      description: {
        en: 'Core statistical reasoning',
        ta: 'அடிப்படை புள்ளியியல்',
        hi: 'मूल सांख्यिकी',
      },
    },
    {
      id: 'computer_science',
      title: { en: 'Computer Science', ta: 'கணினி அறிவியல்', hi: 'कंप्यूटर विज्ञान' },
      description: {
        en: 'Foundations of computing',
        ta: 'கணினியின் அடிப்படைகள்',
        hi: 'कंप्यूटिंग की नींव',
      },
    },
    {
      id: 'data_science',
      title: { en: 'Data Science', ta: 'தரவு அறிவியல்', hi: 'डेटा विज्ञान' },
      description: {
        en: 'From raw data to models',
        ta: 'தரவிலிருந்து மாதிரிகள் வரை',
        hi: 'डेटा से मॉडल तक',
      },
    },
  ],
  topics: [
    {
      id: 'stat-central',
      subject_id: 'statistics',
      name: { en: 'Central Tendency', ta: 'மையப்போக்கு', hi: 'केंद्रीय प्रवृत्ति' },
      description: { en: 'Mean and median', ta: 'சராசரி', hi: 'माध्य' },
    },
    {
      id: 'cs-algo',
      subject_id: 'computer_science',
      name: { en: 'Algorithms', ta: 'வழிமுறைகள்', hi: 'एल्गोरिदम' },
      description: { en: 'Search and sort', ta: 'தேடல்', hi: 'खोज' },
    },
    {
      id: 'ds-ml',
      subject_id: 'data_science',
      name: { en: 'Machine Learning', ta: 'இயந்திரக் கற்றல்', hi: 'मशीन लर्निंग' },
      description: { en: 'Supervised models', ta: 'மாதிரிகள்', hi: 'मॉडल' },
    },
  ],
  nodes: [
    {
      id: 'stat_mean',
      subject_id: 'statistics',
      topic_id: 'stat-central',
      topic_name: { en: 'Central Tendency', ta: 'மையப்போக்கு', hi: 'केंद्रीय प्रवृत्ति' },
      label: { en: 'Mean & Median', ta: 'சராசரி மற்றும் இடைநிலை', hi: 'माध्य और माध्यिका' },
      description: {
        en: 'Understanding outlier robustness',
        ta: 'புற மதிப்பு தாக்கம்',
        hi: 'आउटलायर का प्रभाव',
      },
      status: 'needs_more_practice',
      confidence: 'moderate',
      consistency: 'consistent',
      total_attempts: 2,
      correct_count: 0,
      incorrect_count: 2,
      accuracy_percent: 0,
      has_sufficient_evidence: true,
      is_foundational: true,
      is_dependent: false,
      prerequisite_count: 0,
      dependent_count: 1,
      external_prerequisite_ids: [],
      last_assessed_at: '2026-12-26T10:00:00Z',
    },
    {
      id: 'cs_search',
      subject_id: 'computer_science',
      topic_id: 'cs-algo',
      topic_name: { en: 'Algorithms', ta: 'வழிமுறைகள்', hi: 'एल्गोरिदम' },
      label: { en: 'Binary Search', ta: 'இருமத் தேடல்', hi: 'बाइनरी सर्च' },
      description: {
        en: 'Divide and conquer lookup',
        ta: 'பிரித்துத் தேடல்',
        hi: 'विभाजन खोज',
      },
      status: 'not_assessed',
      confidence: 'none',
      consistency: 'none',
      total_attempts: 0,
      correct_count: 0,
      incorrect_count: 0,
      accuracy_percent: null,
      has_sufficient_evidence: false,
      is_foundational: true,
      is_dependent: false,
      prerequisite_count: 0,
      dependent_count: 0,
      external_prerequisite_ids: [],
      last_assessed_at: null,
    },
    {
      id: 'ds_regression',
      subject_id: 'data_science',
      topic_id: 'ds-ml',
      topic_name: { en: 'Machine Learning', ta: 'இயந்திரக் கற்றல்', hi: 'मशीन लर्निंग' },
      label: { en: 'Linear Regression', ta: 'நேரியல் பின்னடைவு', hi: 'रैखिक प्रतिगमन' },
      description: {
        en: 'Predicting continuous outcomes',
        ta: 'தொடர்ச்சியான கணிப்பு',
        hi: 'सतत परिणाम पूर्वानुमान',
      },
      status: 'not_assessed',
      confidence: 'none',
      consistency: 'none',
      total_attempts: 0,
      correct_count: 0,
      incorrect_count: 0,
      accuracy_percent: null,
      has_sufficient_evidence: false,
      is_foundational: false,
      is_dependent: true,
      prerequisite_count: 1,
      dependent_count: 0,
      external_prerequisite_ids: [],
      last_assessed_at: null,
    },
  ],
  edges: [
    {
      id: 'edge-1',
      source_id: 'stat_mean',
      target_id: 'ds_regression',
      rationale: null,
      source: 'knowledge_graph',
    },
  ],
  missing_prerequisite_references: [],
  validation: {
    is_valid_dag: true,
    cycle_node_ids: [],
    topological_order: ['stat_mean', 'cs_search', 'ds_regression'],
    foundational_concept_ids: ['stat_mean', 'cs_search'],
    dependent_concept_ids: ['ds_regression'],
  },
  total_concepts: 3,
  total_edges: 1,
  generated_at: '2026-12-27T10:00:00Z',
}

const MONITOR_DATA: ApiAcademicMonitorResponse = {
  student_id: STUDENT.id,
  has_real_data: true,
  generated_at: '2026-12-27T10:00:00Z',
  overview: {
    total_completed_assessments: 1,
    total_submitted_evidence_records: 2,
    concepts_assessed: 1,
    total_catalog_concepts: 3,
    strong_evidence_count: 0,
    developing_count: 0,
    needs_more_practice_count: 1,
    not_assessed_count: 2,
    evidence_coverage_percent: 33,
    active_goals_count: 0,
    completed_goals_count: 0,
    total_recorded_activities: 1,
    has_real_activity: true,
  },
  subjects: [],
  assessment_trends: [],
  concepts: [],
  recommendations: [
    {
      id: 'rec-1',
      kind: 'revisit_prerequisite',
      subject_id: 'data_science',
      subject_title: { en: 'Data Science', ta: 'தரவு அறிவியல்', hi: 'डेटा विज्ञान' },
      concept_id: 'ds_regression',
      concept_label: {
        en: 'Linear Regression',
        ta: 'நேரியல் பின்னடைவு',
        hi: 'रैखिक प्रतिगमन',
      },
      prerequisite_id: 'stat_mean',
      prerequisite_label: {
        en: 'Mean & Median',
        ta: 'சராசரி மற்றும் இடைநிலை',
        hi: 'माध्य और माध्यिका',
      },
      reason_code: 'why_prereq',
      reason: 'Review prerequisite Mean & Median before Linear Regression.',
      action_path: '/dashboard/knowledge-graph',
    },
  ],
  timeline: [],
  goals: [],
}

function renderMyLearning(authenticated = true) {
  if (!authenticated) {
    mockGetCurrentSession.mockResolvedValue({ session: null, errorCode: null })
  }
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={['/dashboard/learning']}>
          <LanguageSwitcher variant="surface" />
          <Routes>
            <Route
              path="/dashboard/learning"
              element={
                authenticated ? (
                  <ProtectedRoute allowedRoles={['student']}>
                    <DashboardLayout activeSection="learning">
                      <MyLearningPage />
                    </DashboardLayout>
                  </ProtectedRoute>
                ) : (
                  <DashboardLayout activeSection="learning">
                    <MyLearningPage />
                  </DashboardLayout>
                )
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>,
  )
}

describe('Phase 28 Persistent My Learning Workspace', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.clearAllMocks()
    mockGetCurrentSession.mockResolvedValue({ session: SESSION, errorCode: null })
    mockFetchCurrentUser.mockResolvedValue(STUDENT)
    mockFetchMyKnowledgeGraph.mockResolvedValue(GRAPH_DATA)
    mockFetchMyAcademicMonitor.mockResolvedValue(MONITOR_DATA)
  })

  it('displays real subjects, topics, concepts, prerequisites, evidence distinction, recommendations, and EN/TA/HI support', async () => {
    const user = userEvent.setup()
    renderMyLearning(true)

    await waitFor(() => {
      expect(screen.getByText('My Learning Workspace')).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Mean & Median' })).toBeInTheDocument()
    })

    // Preview banner must NOT show for live My Learning
    expect(screen.queryByText(/preview module/i)).not.toBeInTheDocument()

    // All three real subjects displayed
    expect(screen.getByRole('heading', { name: 'Statistics' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Computer Science' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Data Science' })).toBeInTheDocument()

    // Real assessed evidence vs honest Not Assessed
    expect(screen.getByText('0/2 correct')).toBeInTheDocument()
    expect(
      screen.getAllByText(/no submitted assessment evidence for this concept yet/i),
    ).toHaveLength(2)

    // Evidence-based recommendation displayed
    expect(
      screen.getByText(/review prerequisite "mean & median" before advancing to "linear regression"/i),
    ).toBeInTheDocument()

    // Navigation links to Assessment, Graph, LGF, and Mentor exist
    expect(screen.getAllByRole('link', { name: /ask mentor/i }).length).toBe(3)
    expect(screen.getAllByRole('link', { name: /^graph$/i }).length).toBe(3)
    expect(screen.getAllByRole('link', { name: /^lgf$/i }).length).toBe(3)

    // EN -> TA -> HI switching
    const tamilBtns = screen.getAllByRole('button', { name: 'தமிழ்' })
    await user.click(tamilBtns[0])
    expect(screen.getByText('எனது கற்றல் பணித்தளம்')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'சராசரி மற்றும் இடைநிலை' })).toBeInTheDocument()

    const hindiBtns = screen.getAllByRole('button', { name: 'हिन्दी' })
    await user.click(hindiBtns[0])
    expect(screen.getByText('मेरा शिक्षण कार्यक्षेत्र')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'माध्य और माध्यिका' })).toBeInTheDocument()
  })

  it('filters by subject, evidence status, and search with empty reset state', async () => {
    const user = userEvent.setup()
    renderMyLearning(true)

    await waitFor(() => {
      expect(screen.getByText('Binary Search')).toBeInTheDocument()
    })

    // Filter to Assessed Only -> only Mean & Median stays visible
    await user.selectOptions(screen.getByLabelText(/evidence status/i), 'assessed')
    expect(screen.getByText('Mean & Median')).toBeInTheDocument()
    expect(screen.queryByText('Binary Search')).not.toBeInTheDocument()

    // Search with no match shows empty message and resets cleanly
    await user.type(screen.getByLabelText(/search concepts/i), 'nonexistent-xyz')
    expect(
      screen.getByText(/no concepts match your current filters/i),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /reset filters/i }))
    expect(screen.getByText('Binary Search')).toBeInTheDocument()
  })

  it('shows error state and retries cleanly when API fails', async () => {
    const user = userEvent.setup()
    mockFetchMyKnowledgeGraph
      .mockRejectedValueOnce(new ApiError(503, 'HTTP_503', 'Database offline'))
      .mockResolvedValueOnce(GRAPH_DATA)

    renderMyLearning(true)
    await waitFor(() => {
      expect(
        screen.getByText(/unable to load your my learning workspace/i),
      ).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /try again/i }))
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Mean & Median' })).toBeInTheDocument()
    })
  })

  it('preserves unauthenticated preview mode cleanly', async () => {
    renderMyLearning(false)

    await waitFor(() => {
      expect(screen.getByText(/preview mode/i)).toBeInTheDocument()
      expect(screen.getByText(/sample data only · not signed in/i)).toBeInTheDocument()
    })
    expect(mockFetchMyKnowledgeGraph).not.toHaveBeenCalled()
  })
})

import type { Session } from '@supabase/supabase-js'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { LanguageSwitcher } from '../components/ui/LanguageSwitcher'
import { AuthProvider } from '../context/AuthContext'
import { LanguageProvider } from '../context/LanguageContext'
import { LearningGapFingerprintPage } from '../pages/student/LearningGapFingerprintPage'
import { ApiError } from '../services/apiClient'
import type { AuthenticatedUser } from '../types/auth'
import type {
  ApiLgfHistoryItem,
  ApiLgfProfileResponse,
  ApiLgfRefreshResponse,
} from '../types/lgfApi'

const mockGetCurrentSession = vi.fn()
const mockFetchCurrentUser = vi.fn()
const mockFetchMyLgfProfile = vi.fn()
const mockFetchMyLgfHistory = vi.fn()
const mockRefreshMyLgfSnapshots = vi.fn()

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
    fetchMyLgfProfile: (...args: unknown[]) => mockFetchMyLgfProfile(...args),
    fetchMyLgfHistory: (...args: unknown[]) => mockFetchMyLgfHistory(...args),
    refreshMyLgfSnapshots: (...args: unknown[]) =>
      mockRefreshMyLgfSnapshots(...args),
  }
})

const SESSION: Session = {
  access_token: 'student-lgf-token',
  refresh_token: 'refresh-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: {
    id: '55555555-5555-5555-5555-555555555555',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'lgf@college.edu',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-12-26T00:00:00Z',
  },
}

const STUDENT: AuthenticatedUser = {
  id: '55555555-5555-5555-5555-555555555555',
  email: 'lgf@college.edu',
  full_name: 'LGF Student',
  role: 'student',
  institution: 'Epistara College',
  preferred_language: 'en',
  is_active: true,
  student_profile: null,
}

const EMPTY_PROFILE: ApiLgfProfileResponse = {
  student_id: STUDENT.id,
  has_real_evidence: false,
  minimum_evidence_for_gap: 2,
  minimum_evidence_for_strong: 2,
  metrics: {
    total_catalog_concepts: 2,
    concepts_assessed: 0,
    strong_evidence_count: 0,
    developing_count: 0,
    needs_practice_count: 0,
    not_assessed_count: 2,
    evidence_coverage_percent: 0,
    total_evidence_records: 0,
    total_snapshots: 0,
  },
  concepts: [],
  provisional_gaps: [],
  prerequisite_insights: [],
  recommendations: [],
  generated_at: '2026-12-26T10:00:00Z',
}

const POPULATED_PROFILE: ApiLgfProfileResponse = {
  student_id: STUDENT.id,
  has_real_evidence: true,
  minimum_evidence_for_gap: 2,
  minimum_evidence_for_strong: 2,
  metrics: {
    total_catalog_concepts: 2,
    concepts_assessed: 2,
    strong_evidence_count: 1,
    developing_count: 0,
    needs_practice_count: 1,
    not_assessed_count: 0,
    evidence_coverage_percent: 100,
    total_evidence_records: 4,
    total_snapshots: 2,
  },
  concepts: [
    {
      concept_id: 'stat_mean',
      concept_label: { en: 'Mean & Median', ta: 'சராசரி', hi: 'माध्य' },
      subject_id: 'statistics',
      topic_id: 'stat-central-tendency',
      topic_name: {
        en: 'Central Tendency',
        ta: 'மையப்போக்கு',
        hi: 'केंद्रीय प्रवृत्ति',
      },
      status: 'needs_more_practice',
      confidence: 'moderate',
      consistency: 'consistent',
      total_attempts: 2,
      correct_count: 0,
      incorrect_count: 2,
      accuracy_percent: 0,
      has_sufficient_evidence: true,
      difficulty_breakdown: { foundational: 2, intermediate: 0, applied: 0 },
      prerequisite_concept_ids: [],
      last_assessed_at: '2026-12-26T09:50:00Z',
      snapshot_id: 'snap-current',
      snapshot_generated_at: '2026-12-26T10:00:00Z',
      records: [
        {
          attempt_id: 'att-1',
          session_id: 'sess-1',
          subject_id: 'statistics',
          topic_id: 'stat-central-tendency',
          concept_id: 'stat_mean',
          question_id: 'q-stat-2',
          selected_option_id: 'a',
          correct_option_id: 'b',
          is_correct: false,
          difficulty: 'foundational',
          answered_at: '2026-12-26T09:50:00Z',
        },
      ],
    },
    {
      concept_id: 'stat_prob',
      concept_label: { en: 'Probability', ta: 'நிகழ்தகவு', hi: 'प्रायिकता' },
      subject_id: 'statistics',
      topic_id: 'stat-probability',
      topic_name: { en: 'Probability', ta: 'நிகழ்தகவு', hi: 'प्रायिकता' },
      status: 'strong_evidence',
      confidence: 'moderate',
      consistency: 'consistent',
      total_attempts: 2,
      correct_count: 2,
      incorrect_count: 0,
      accuracy_percent: 100,
      has_sufficient_evidence: true,
      difficulty_breakdown: { foundational: 2, intermediate: 0, applied: 0 },
      prerequisite_concept_ids: [],
      last_assessed_at: '2026-12-26T09:55:00Z',
      snapshot_id: 'snap-prob',
      snapshot_generated_at: '2026-12-26T10:00:00Z',
      records: [],
    },
  ],
  provisional_gaps: [],
  prerequisite_insights: [
    {
      prerequisite_id: 'stat_mean',
      prerequisite_label: { en: 'Mean & Median', ta: 'சராசரி', hi: 'माध्य' },
      target_concept_id: 'stat_variance',
      target_concept_label: { en: 'Variance', ta: 'வேறுபாட்டளவு', hi: 'प्रसरण' },
      target_subject_id: 'statistics',
      prerequisite_status: 'needs_more_practice',
      prerequisite_attempts: 2,
      prerequisite_accuracy_percent: 0,
      link_status: 'prerequisite_needs_practice',
      evidence_basis: 'direct_evidence',
      is_confirmed_gap: false,
      source: 'knowledge_graph',
    },
  ],
  recommendations: [],
  generated_at: '2026-12-26T10:00:00Z',
}

const HISTORY_ITEMS: ApiLgfHistoryItem[] = [
  {
    snapshot_id: 'snap-current',
    concept_id: 'stat_mean',
    concept_label: { en: 'Mean & Median', ta: 'சராசரி', hi: 'माध्य' },
    subject_id: 'statistics',
    topic_id: 'stat-central-tendency',
    topic_name: {
      en: 'Central Tendency',
      ta: 'மையப்போக்கு',
      hi: 'केंद्रीय प्रवृत्ति',
    },
    source_session_id: 'sess-2',
    is_current: true,
    status: 'needs_more_practice',
    confidence: 'moderate',
    total_attempts: 2,
    correct_count: 0,
    incorrect_count: 2,
    accuracy_percent: 0,
    has_sufficient_evidence: true,
    last_assessed_at: '2026-12-26T09:50:00Z',
    generated_at: '2026-12-26T10:00:00Z',
  },
  {
    snapshot_id: 'snap-old',
    concept_id: 'stat_mean',
    concept_label: { en: 'Mean & Median', ta: 'சராசரி', hi: 'माध्य' },
    subject_id: 'statistics',
    topic_id: 'stat-central-tendency',
    topic_name: {
      en: 'Central Tendency',
      ta: 'மையப்போக்கு',
      hi: 'केंद्रीय प्रवृत्ति',
    },
    source_session_id: 'sess-1',
    is_current: false,
    status: 'developing',
    confidence: 'low',
    total_attempts: 1,
    correct_count: 0,
    incorrect_count: 1,
    accuracy_percent: 0,
    has_sufficient_evidence: false,
    last_assessed_at: '2026-12-25T09:50:00Z',
    generated_at: '2026-12-25T10:00:00Z',
  },
]

const REFRESH_RESPONSE: ApiLgfRefreshResponse = {
  snapshots_created: 0,
  snapshots_skipped: 2,
  concepts_analyzed: 2,
  generated_at: '2026-12-26T10:05:00Z',
  profile: POPULATED_PROFILE,
}

function renderLgfPage(protectedRoute = true) {
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={['/dashboard/lgf']}>
          <LanguageSwitcher variant="surface" />
          <Routes>
            <Route
              path="/dashboard/lgf"
              element={
                protectedRoute ? (
                  <ProtectedRoute allowedRoles={['student']}>
                    <LearningGapFingerprintPage />
                  </ProtectedRoute>
                ) : (
                  <LearningGapFingerprintPage />
                )
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>,
  )
}

describe('Phase 19 Persistent Learning Gap Fingerprint (LGF)', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockGetCurrentSession.mockResolvedValue({ session: SESSION, errorCode: null })
    mockFetchCurrentUser.mockResolvedValue(STUDENT)
    mockFetchMyLgfProfile.mockResolvedValue(POPULATED_PROFILE)
    mockFetchMyLgfHistory.mockResolvedValue(HISTORY_ITEMS)
    mockRefreshMyLgfSnapshots.mockResolvedValue(REFRESH_RESPONSE)
  })

  it('displays real persisted LGF profile, snapshot history, refresh feedback, and EN/TA/HI support', async () => {
    const user = userEvent.setup()
    renderLgfPage()

    await waitFor(() => {
      expect(
        screen.getByText(/live persistent learning gap fingerprint/i),
      ).toBeInTheDocument()
    })
    expect(screen.getByText(/snapshot history & progress over time/i)).toBeInTheDocument()
    expect(screen.getByText('Current')).toBeInTheDocument()
    expect(screen.getByText('Historical')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /refresh lgf snapshots/i }))
    await waitFor(() => {
      expect(mockRefreshMyLgfSnapshots).toHaveBeenCalledWith('student-lgf-token')
      expect(screen.getByText(/0 new saved, 2 unchanged/i)).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'தமிழ்' }))
    expect(
      screen.getByText(/நேரடி சேமிக்கப்பட்ட கற்றல் இடைவெளி கைரேகை/i),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'हिन्दी' }))
    expect(
      screen.getByText(/लाइव सहेजा गया लर्निंग गैप फ़िंगरप्रिंट/i),
    ).toBeInTheDocument()
  })

  it('shows honest empty state for new students and keeps demo preview clearly separate', async () => {
    const user = userEvent.setup()
    mockFetchMyLgfProfile.mockResolvedValue(EMPTY_PROFILE)
    mockFetchMyLgfHistory.mockResolvedValue([])

    renderLgfPage()
    await waitFor(() => {
      expect(
        screen.getByText(/no submitted assessment evidence yet/i),
      ).toBeInTheDocument()
    })
    expect(screen.queryByText(/live persistent learning gap fingerprint/i)).not.toBeInTheDocument()

    const previewBtns = screen.getAllByRole('button', {
      name: /view sample preview \(demo only\)/i,
    })
    await user.click(previewBtns[0])
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /return to my live lgf/i })).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /return to my live lgf/i }))
    expect(
      screen.getByText(/no submitted assessment evidence yet/i),
    ).toBeInTheDocument()
  })

  it('shows error state and retries cleanly when LGF backend fails', async () => {
    const user = userEvent.setup()
    mockFetchMyLgfProfile
      .mockRejectedValueOnce(new ApiError(503, 'HTTP_503', 'Offline'))
      .mockResolvedValueOnce(POPULATED_PROFILE)

    renderLgfPage()
    await waitFor(() => {
      expect(
        screen.getByText(/unable to load your learning gap fingerprint/i),
      ).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /try again/i }))
    await waitFor(() => {
      expect(
        screen.getByText(/live persistent learning gap fingerprint/i),
      ).toBeInTheDocument()
    })
  })

  it('shows clearly labelled sample preview for unauthenticated visitors', async () => {
    mockGetCurrentSession.mockResolvedValue({ session: null, errorCode: null })
    renderLgfPage(false)

    await waitFor(() => {
      expect(
        screen.queryByText(/live persistent learning gap fingerprint/i),
      ).not.toBeInTheDocument()
    })
    expect(
      screen.queryByText(/refresh lgf snapshots/i),
    ).not.toBeInTheDocument()
  })
})

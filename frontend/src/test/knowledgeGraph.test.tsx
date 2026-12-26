import type { Session } from '@supabase/supabase-js'
import type { ReactElement } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { DashboardLayout } from '../components/dashboard/DashboardLayout'
import { LearningPathExplorer } from '../components/knowledge-graph/LearningPathExplorer'
import { LanguageSwitcher } from '../components/ui/LanguageSwitcher'
import { AuthProvider } from '../context/AuthContext'
import { LanguageProvider } from '../context/LanguageContext'
import { KnowledgeGraphPage } from '../pages/student/KnowledgeGraphPage'
import { ApiError } from '../services/apiClient'
import type { AuthenticatedUser } from '../types/auth'
import type {
  ApiConceptPathwayResponse,
  ApiKnowledgeGraphResponse,
} from '../types/knowledgeGraphApi'

const mockGetCurrentSession = vi.fn()
const mockFetchCurrentUser = vi.fn()
const mockFetchMyKnowledgeGraph = vi.fn()
const mockFetchMyConceptPathway = vi.fn()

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
    fetchMyConceptPathway: (...args: unknown[]) =>
      mockFetchMyConceptPathway(...args),
  }
})

const SESSION: Session = {
  access_token: 'student-kg-token',
  refresh_token: 'refresh-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: {
    id: '66666666-6666-6666-6666-666666666666',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'kg@college.edu',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-12-26T00:00:00Z',
  },
}

const STUDENT: AuthenticatedUser = {
  id: '66666666-6666-6666-6666-666666666666',
  email: 'kg@college.edu',
  full_name: 'Graph Student',
  role: 'student',
  institution: 'Epistara College',
  preferred_language: 'en',
  is_active: true,
  student_profile: null,
}

const LIVE_GRAPH: ApiKnowledgeGraphResponse = {
  student_id: STUDENT.id,
  has_real_evidence: true,
  subjects: [
    {
      id: 'statistics',
      title: { en: 'Statistics', ta: 'புள்ளியியல்', hi: 'सांख्यिकी' },
      description: { en: 'Stats', ta: 'Stats TA', hi: 'Stats HI' },
    },
  ],
  topics: [
    {
      id: 'stat-central-tendency',
      subject_id: 'statistics',
      name: { en: 'Central Tendency', ta: 'மையப்போக்கு', hi: 'केंद्रीय प्रवृत्ति' },
      description: { en: 'Mean', ta: 'சராசரி', hi: 'माध्य' },
    },
    {
      id: 'stat-variance-sd',
      subject_id: 'statistics',
      name: { en: 'Variance & SD', ta: 'மாறுபாடு', hi: 'प्रसरण' },
      description: { en: 'Spread', ta: 'பரவல்', hi: 'प्रसार' },
    },
  ],
  nodes: [
    {
      id: 'stat_mmm_outlier_robustness',
      subject_id: 'statistics',
      topic_id: 'stat-central-tendency',
      topic_name: { en: 'Central Tendency', ta: 'மையப்போக்கு', hi: 'केंद्रीय प्रवृत्ति' },
      label: { en: 'Mean & Median', ta: 'சராசரி & இடைநிலை', hi: 'माध्य और माध्यिका' },
      description: {
        en: 'Central tendency basics.',
        ta: 'மையப்போக்கு அடிப்படைகள்.',
        hi: 'केंद्रीय प्रवृत्ति मूल बातें।',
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
      external_prerequisite_ids: ['stat_arithmetic_mean'],
      last_assessed_at: '2026-12-26T10:00:00Z',
    },
    {
      id: 'stat_var_sd_relation',
      subject_id: 'statistics',
      topic_id: 'stat-variance-sd',
      topic_name: { en: 'Variance & SD', ta: 'மாறுபாடு', hi: 'प्रसरण' },
      label: { en: 'Variance & Std Dev', ta: 'மாறுபாட்டளவு', hi: 'प्रसरण और मानक विचलन' },
      description: {
        en: 'Square root relationship.',
        ta: 'வர்க்கமூலத் தொடர்பு.',
        hi: 'वर्गमूल संबंध।',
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
      source_id: 'stat_mmm_outlier_robustness',
      target_id: 'stat_var_sd_relation',
      rationale: {
        en: 'Mean prepares learners for variance.',
        ta: 'சராசரி மாறுபாட்டளவுக்கு உதவும்.',
        hi: 'माध्य प्रसरण के लिए आधार है।',
      },
      source: 'knowledge_graph',
    },
  ],
  missing_prerequisite_references: [],
  validation: {
    is_valid_dag: true,
    cycle_node_ids: [],
    topological_order: ['stat_mmm_outlier_robustness', 'stat_var_sd_relation'],
    foundational_concept_ids: ['stat_mmm_outlier_robustness'],
    dependent_concept_ids: ['stat_var_sd_relation'],
  },
  total_concepts: 2,
  total_edges: 1,
  generated_at: '2026-12-26T10:00:00Z',
}

const LIVE_PATHWAY: ApiConceptPathwayResponse = {
  student_id: STUDENT.id,
  target_concept_id: 'stat_var_sd_relation',
  target_concept_label: {
    en: 'Variance & Std Dev',
    ta: 'மாறுபாட்டளவு',
    hi: 'प्रसरण और मानक विचलन',
  },
  target_subject_id: 'statistics',
  target_status: 'not_assessed',
  is_valid_dag: true,
  cycle_detected: false,
  direct_prerequisites: [
    {
      concept_id: 'stat_mmm_outlier_robustness',
      concept_label: { en: 'Mean & Median', ta: 'சராசரி & இடைநிலை', hi: 'माध्य और माध्यिका' },
      subject_id: 'statistics',
      status: 'needs_more_practice',
      confidence: 'moderate',
    },
  ],
  direct_dependents: [],
  suggested_next_concept: {
    concept_id: 'stat_mmm_outlier_robustness',
    concept_label: { en: 'Mean & Median', ta: 'சராசரி & இடைநிலை', hi: 'माध्य और माध्यिका' },
    subject_id: 'statistics',
    status: 'needs_more_practice',
    confidence: 'moderate',
  },
  steps: [
    {
      step_number: 1,
      kind: 'review_prerequisite',
      concept_id: 'stat_mmm_outlier_robustness',
      concept_label: { en: 'Mean & Median', ta: 'சராசரி & இடைநிலை', hi: 'माध्य और माध्यिका' },
      subject_id: 'statistics',
      topic_id: 'stat-central-tendency',
      status: 'needs_more_practice',
      confidence: 'moderate',
      is_target: false,
      is_confirmed_gap: false,
      reason: 'prerequisite_needs_practice',
    },
    {
      step_number: 2,
      kind: 'study_concept',
      concept_id: 'stat_var_sd_relation',
      concept_label: {
        en: 'Variance & Std Dev',
        ta: 'மாறுபாட்டளவு',
        hi: 'प्रसरण और मानक विचलन',
      },
      subject_id: 'statistics',
      topic_id: 'stat-variance-sd',
      status: 'not_assessed',
      confidence: 'none',
      is_target: true,
      is_confirmed_gap: false,
      reason: 'target_unassessed',
    },
  ],
  generated_at: '2026-12-26T10:00:00Z',
}

function renderGraph(protectedRoute = true) {
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={['/dashboard/knowledge-graph']}>
          <LanguageSwitcher variant="surface" />
          <Routes>
            <Route
              path="/dashboard/knowledge-graph"
              element={
                protectedRoute ? (
                  <ProtectedRoute allowedRoles={['student']}>
                    <DashboardLayout activeSection="knowledge-graph">
                      <KnowledgeGraphPage />
                    </DashboardLayout>
                  </ProtectedRoute>
                ) : (
                  <KnowledgeGraphPage />
                )
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </LanguageProvider>,
  )
}

describe('Phase 20 Personalized Knowledge Graph', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockGetCurrentSession.mockResolvedValue({ session: SESSION, errorCode: null })
    mockFetchCurrentUser.mockResolvedValue(STUDENT)
    mockFetchMyKnowledgeGraph.mockResolvedValue(LIVE_GRAPH)
    mockFetchMyConceptPathway.mockResolvedValue(LIVE_PATHWAY)
  })

  it('loads student-specific graph, pathway, suggested next concept, and EN/TA/HI support', async () => {
    const user = userEvent.setup()
    renderGraph()

    await waitFor(() => {
      expect(
        screen.getByText(/live personalized knowledge graph/i),
      ).toBeInTheDocument()
      expect(
        screen.getByText(/suggested next concept: mean & median/i),
      ).toBeInTheDocument()
    })
    expect(screen.queryByText(/preview module/i)).not.toBeInTheDocument()
    expect(screen.getByText(/view sample preview \(demo only\)/i)).toBeInTheDocument()

    const tamilButtons = screen.getAllByRole('button', { name: 'தமிழ்' })
    await user.click(tamilButtons[0])
    expect(screen.getByText(/நேரடி தனிப்பயன் அறிவு வரைபடம்/i)).toBeInTheDocument()

    const hindiButtons = screen.getAllByRole('button', { name: 'हिन्दी' })
    await user.click(hindiButtons[0])
    expect(screen.getByText(/लाइव व्यक्तिगत ज्ञान ग्राफ़/i)).toBeInTheDocument()
  })

  it('shows honest empty-evidence notice when student has no submitted assessments', async () => {
    mockFetchMyKnowledgeGraph.mockResolvedValue({
      ...LIVE_GRAPH,
      has_real_evidence: false,
      nodes: LIVE_GRAPH.nodes.map((n) => ({
        ...n,
        status: 'not_assessed' as const,
        total_attempts: 0,
        accuracy_percent: null,
      })),
    })

    renderGraph()
    await waitFor(() => {
      expect(
        screen.getByText(/have not submitted any diagnostic assessments yet/i),
      ).toBeInTheDocument()
    })
  })

  it('shows empty filter state and error retry recovery cleanly', async () => {
    const user = userEvent.setup()
    mockFetchMyKnowledgeGraph
      .mockRejectedValueOnce(new ApiError(503, 'HTTP_503', 'Offline'))
      .mockResolvedValueOnce({ ...LIVE_GRAPH, nodes: [], edges: [] })

    renderGraph()
    await waitFor(() => {
      expect(
        screen.getByText(/unable to load knowledge graph/i),
      ).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /try again/i }))
    await waitFor(() => {
      expect(screen.getByText(/no matching concepts found/i)).toBeInTheDocument()
    })
  })

  it('preserves sample preview for unauthenticated visitors', async () => {
    mockGetCurrentSession.mockResolvedValue({ session: null, errorCode: null })
    renderGraph(false)

    await waitFor(() => {
      expect(
        screen.queryByText(/live personalized knowledge graph/i),
      ).not.toBeInTheDocument()
    })
  })

  it('shows truthful prerequisite summary banners across all 4 evidence states', () => {
    const baseNode = {
      id: 'stat_var_sd_relation',
      subjectId: 'statistics' as const,
      topicId: 'stat-variance-sd',
      label: { en: 'Variance–Standard Deviation Link', ta: 'மாறுபாடு', hi: 'प्रसरण' },
      topicDescription: { en: 'Desc', ta: 'Desc', hi: 'Desc' },
      x: 400,
      y: 200,
      status: 'not_assessed' as const,
      totalAttempts: 0,
      correctCount: 0,
      incorrectCount: 0,
      accuracyPercent: null,
      hasSufficientEvidence: false,
    }
    const prereqNode = {
      ...baseNode,
      id: 'stat_desc_dispersion',
      label: { en: 'Measures of Dispersion', ta: 'பரவல்', hi: 'प्रसार' },
    }

    const wrap = (node: ReactElement) =>
      render(
        <LanguageProvider>
          <MemoryRouter>{node}</MemoryRouter>
        </LanguageProvider>,
      )

    // 1. Prerequisite is Not Assessed -> NEVER show green strong-evidence banner
    const r1 = wrap(
      <LearningPathExplorer
        nodes={[prereqNode, baseNode]}
        targetNodeId={baseNode.id}
        directPrerequisites={[{ status: 'not_assessed' }]}
        steps={[
          {
            stepNumber: 1,
            kind: 'assess_prerequisite',
            conceptId: prereqNode.id,
            conceptLabel: prereqNode.label,
            subjectId: 'statistics',
            status: 'not_assessed',
            isTarget: false,
          },
          {
            stepNumber: 2,
            kind: 'study_concept',
            conceptId: baseNode.id,
            conceptLabel: baseNode.label,
            subjectId: 'statistics',
            status: 'not_assessed',
            isTarget: true,
          },
        ]}
        onSelectTarget={() => {}}
      />,
    )
    expect(
      screen.getByText(/some prerequisites still need assessment or review/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/assess prerequisite concept/i)).toBeInTheDocument()
    expect(
      screen.queryByText(/all earlier prerequisites inside this graph show strong evidence/i),
    ).not.toBeInTheDocument()
    r1.unmount()

    // 2. Prerequisite Needs More Practice -> warning banner
    const r2 = wrap(
      <LearningPathExplorer
        nodes={[prereqNode, baseNode]}
        targetNodeId={baseNode.id}
        directPrerequisites={[{ status: 'needs_more_practice' }]}
        steps={[
          {
            stepNumber: 1,
            kind: 'review_prerequisite',
            conceptId: prereqNode.id,
            conceptLabel: prereqNode.label,
            subjectId: 'statistics',
            status: 'needs_more_practice',
            isTarget: false,
          },
          {
            stepNumber: 2,
            kind: 'study_concept',
            conceptId: baseNode.id,
            conceptLabel: baseNode.label,
            subjectId: 'statistics',
            status: 'not_assessed',
            isTarget: true,
          },
        ]}
        onSelectTarget={() => {}}
      />,
    )
    expect(
      screen.getByText(/some prerequisites still need assessment or review/i),
    ).toBeInTheDocument()
    expect(
      screen.queryByText(/all earlier prerequisites inside this graph show strong evidence/i),
    ).not.toBeInTheDocument()
    r2.unmount()

    // 3. All prerequisites have Strong Evidence -> green banner
    const r3 = wrap(
      <LearningPathExplorer
        nodes={[{ ...prereqNode, status: 'strong_evidence' }, baseNode]}
        targetNodeId={baseNode.id}
        directPrerequisites={[{ status: 'strong_evidence' }]}
        steps={[
          {
            stepNumber: 1,
            kind: 'study_concept',
            conceptId: baseNode.id,
            conceptLabel: baseNode.label,
            subjectId: 'statistics',
            status: 'not_assessed',
            isTarget: true,
          },
        ]}
        onSelectTarget={() => {}}
      />,
    )
    expect(
      screen.getByText(/all earlier prerequisites inside this graph show strong evidence/i),
    ).toBeInTheDocument()
    r3.unmount()

    // 4. No prerequisites exist -> neutral no-prerequisites banner
    wrap(
      <LearningPathExplorer
        nodes={[baseNode]}
        targetNodeId={baseNode.id}
        directPrerequisites={[]}
        steps={[
          {
            stepNumber: 1,
            kind: 'study_concept',
            conceptId: baseNode.id,
            conceptLabel: baseNode.label,
            subjectId: 'statistics',
            status: 'not_assessed',
            isTarget: true,
          },
        ]}
        onSelectTarget={() => {}}
      />,
    )
    expect(
      screen.getByText(/no prerequisite concepts are required inside this graph/i),
    ).toBeInTheDocument()
    expect(
      screen.queryByText(/all earlier prerequisites inside this graph show strong evidence/i),
    ).not.toBeInTheDocument()
  })
})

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
import { AIFacultyMentorPage } from '../pages/student/AIFacultyMentorPage'
import { ApiError } from '../services/apiClient'
import type { AuthenticatedUser } from '../types/auth'
import type {
  ApiMentorConversationDetail,
  ApiMentorConversationSummary,
  ApiMentorStatusResponse,
  ApiSendMentorMessageResponse,
} from '../types/mentorApi'

const mockGetCurrentSession = vi.fn()
const mockFetchCurrentUser = vi.fn()
const mockFetchMentorStatus = vi.fn()
const mockFetchMentorConversations = vi.fn()
const mockCreateMentorConversation = vi.fn()
const mockFetchMentorConversation = vi.fn()
const mockDeleteMentorConversation = vi.fn()
const mockSendMentorMessage = vi.fn()
const mockFetchMyLgfProfile = vi.fn()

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
    fetchMentorStatus: (...args: unknown[]) => mockFetchMentorStatus(...args),
    fetchMentorConversations: (...args: unknown[]) =>
      mockFetchMentorConversations(...args),
    createMentorConversation: (...args: unknown[]) =>
      mockCreateMentorConversation(...args),
    fetchMentorConversation: (...args: unknown[]) =>
      mockFetchMentorConversation(...args),
    deleteMentorConversation: (...args: unknown[]) =>
      mockDeleteMentorConversation(...args),
    sendMentorMessage: (...args: unknown[]) => mockSendMentorMessage(...args),
    fetchMyLgfProfile: (...args: unknown[]) => mockFetchMyLgfProfile(...args),
  }
})

const SESSION: Session = {
  access_token: 'student-mentor-token',
  refresh_token: 'refresh-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: {
    id: '77777777-7777-7777-7777-777777777777',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'mentor@college.edu',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-12-26T00:00:00Z',
  },
}

const STUDENT: AuthenticatedUser = {
  id: '77777777-7777-7777-7777-777777777777',
  email: 'mentor@college.edu',
  full_name: 'Mentor Student',
  role: 'student',
  institution: 'Epistara College',
  preferred_language: 'en',
  is_active: true,
  student_profile: null,
}

const STATUS_READY: ApiMentorStatusResponse = {
  ai_configured: true,
  provider: 'gemini',
  model: 'gemini-2.5-flash',
  message: 'AI Faculty Mentor is configured and ready.',
}

const STATUS_MISSING_KEY: ApiMentorStatusResponse = {
  ai_configured: false,
  provider: 'gemini',
  model: 'gemini-2.5-flash',
  message: 'AI Faculty Mentor is unavailable because GEMINI_API_KEY is not configured in backend/.env.',
}

const CREATED_CONV: ApiMentorConversationDetail = {
  id: 'conv-001',
  subject_id: 'statistics',
  concept_id: 'stat_mmm_outlier_robustness',
  preferred_language: 'en',
  learning_mode: 'explain_concept',
  title: 'Explain this concept simply',
  messages: [],
  created_at: '2026-12-26T10:00:00Z',
  updated_at: '2026-12-26T10:00:00Z',
}

const CONV_SUMMARY: ApiMentorConversationSummary = {
  id: 'conv-001',
  subject_id: 'statistics',
  concept_id: 'stat_mmm_outlier_robustness',
  preferred_language: 'en',
  learning_mode: 'explain_concept',
  title: 'Explain this concept simply',
  message_count: 2,
  created_at: '2026-12-26T10:00:00Z',
  updated_at: '2026-12-26T10:01:00Z',
}

const SENT_RESPONSE: ApiSendMentorMessageResponse = {
  conversation: CONV_SUMMARY,
  student_message: {
    id: 'msg-student-1',
    conversation_id: 'conv-001',
    sender_role: 'student',
    content: 'Explain mean vs median simply',
    language: 'en',
    is_demo_response: false,
    metadata_json: null,
    created_at: '2026-12-26T10:00:30Z',
  },
  mentor_message: {
    id: 'msg-mentor-1',
    conversation_id: 'conv-001',
    sender_role: 'mentor',
    content: 'Median ignores extreme outliers, making it robust for skewed data.',
    language: 'en',
    is_demo_response: false,
    metadata_json: { is_ai_generated: true },
    created_at: '2026-12-26T10:01:00Z',
  },
  context_used: {
    subject_id: 'statistics',
    concept_id: 'stat_mmm_outlier_robustness',
    lgf_status: 'developing',
    total_attempts: 1,
    confidence: 'low',
    prerequisite_ids: [],
    has_real_evidence: true,
    is_ai_generated: true,
  },
}

function renderMentor() {
  return render(
    <LanguageProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={['/dashboard/mentor']}>
          <LanguageSwitcher variant="surface" />
          <Routes>
            <Route
              path="/dashboard/mentor"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <DashboardLayout activeSection="mentor">
                    <AIFacultyMentorPage />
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

describe('Phase 21 Persistent AI Faculty Mentor', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockGetCurrentSession.mockResolvedValue({ session: SESSION, errorCode: null })
    mockFetchCurrentUser.mockResolvedValue(STUDENT)
    mockFetchMentorStatus.mockResolvedValue(STATUS_READY)
    mockFetchMentorConversations.mockResolvedValue([])
    mockCreateMentorConversation.mockResolvedValue(CREATED_CONV)
    mockFetchMentorConversation.mockResolvedValue({
      ...CREATED_CONV,
      messages: [SENT_RESPONSE.student_message],
    })
    mockSendMentorMessage.mockResolvedValue(SENT_RESPONSE)
    mockFetchMyLgfProfile.mockResolvedValue({
      student_id: STUDENT.id,
      has_real_evidence: false,
      minimum_evidence_for_gap: 2,
      minimum_evidence_for_strong: 2,
      metrics: {
        total_catalog_concepts: 0,
        concepts_assessed: 0,
        strong_evidence_count: 0,
        developing_count: 0,
        needs_practice_count: 0,
        not_assessed_count: 0,
        evidence_coverage_percent: 0,
        total_evidence_records: 0,
        total_snapshots: 0,
      },
      concepts: [],
      provisional_gaps: [],
      prerequisite_insights: [],
      recommendations: [],
      generated_at: '2026-12-26T10:00:00Z',
    })
  })

  it('creates conversation, sends message, renders real AI reply, hides Preview Module banner, and supports EN/TA/HI', async () => {
    const user = userEvent.setup()
    renderMentor()

    await waitFor(() => {
      expect(
        screen.getByText(/persistent ai faculty mentor/i),
      ).toBeInTheDocument()
      expect(screen.getByText(/live ai · grounded mentor/i)).toBeInTheDocument()
    })
    expect(screen.queryByText(/demonstration mode/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/preview module/i)).not.toBeInTheDocument()

    const input = await screen.findByPlaceholderText(
      /ask your ai faculty mentor/i,
    )
    await user.type(input, 'Explain mean vs median simply')
    await user.click(screen.getByRole('button', { name: /^send$/i }))

    await waitFor(() => {
      expect(mockCreateMentorConversation).toHaveBeenCalledTimes(1)
      expect(mockSendMentorMessage).toHaveBeenCalledTimes(1)
      expect(
        screen.getByText(/median ignores extreme outliers/i),
      ).toBeInTheDocument()
      expect(screen.getByText(/ai-generated suggestion/i)).toBeInTheDocument()
    })

    const tamilButtons = screen.getAllByRole('button', { name: 'தமிழ்' })
    await user.click(tamilButtons[0])
    expect(
      screen.getByText(/சேமிக்கப்பட்ட AI ஆசிரியர் வழிகாட்டி/i),
    ).toBeInTheDocument()

    const hindiButtons = screen.getAllByRole('button', { name: 'हिन्दी' })
    await user.click(hindiButtons[0])
    expect(
      screen.getByText(/सहेजा गया AI फ़ैकल्टी मेंटर/i),
    ).toBeInTheDocument()
  })

  it('shows honest AI Provider Not Configured notice and never fabricates fake answers on 503', async () => {
    const user = userEvent.setup()
    mockFetchMentorStatus.mockResolvedValue(STATUS_MISSING_KEY)
    mockSendMentorMessage.mockRejectedValueOnce(
      new ApiError(
        503,
        'HTTP_503',
        'AI Faculty Mentor is not configured yet. Set a valid GEMINI_API_KEY in backend/.env.',
      ),
    )

    renderMentor()
    await waitFor(() => {
      expect(
        screen.getAllByText(/ai provider not configured/i).length,
      ).toBeGreaterThanOrEqual(2)
    })
    expect(
      screen.queryByText(/live ai · grounded mentor/i),
    ).not.toBeInTheDocument()

    await user.type(
      screen.getByPlaceholderText(/ask your ai faculty mentor/i),
      'Help me understand variance',
    )
    await user.click(screen.getByRole('button', { name: /^send$/i }))

    await waitFor(() => {
      expect(
        screen.getByText(/ai faculty mentor is not configured yet/i),
      ).toBeInTheDocument()
    })
    // Zero fake mentor reply badge displayed!
    expect(screen.queryByText(/ai-generated suggestion/i)).not.toBeInTheDocument()
  })

  it('shows load error and retries cleanly when mentor status fails', async () => {
    const user = userEvent.setup()
    mockFetchMentorStatus
      .mockRejectedValueOnce(new ApiError(503, 'HTTP_503', 'Offline'))
      .mockResolvedValueOnce(STATUS_READY)

    renderMentor()
    await waitFor(() => {
      expect(
        screen.getByText(/unable to load ai faculty mentor/i),
      ).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /try again/i }))
    await waitFor(() => {
      expect(
        screen.getByText(/persistent ai faculty mentor/i),
      ).toBeInTheDocument()
    })
  })

  it('supports all four learning modes, hint-first practice notice, simplify depth, and response language', async () => {
    const user = userEvent.setup()
    renderMentor()

    const modeSelect = await screen.findByLabelText(/learning mode/i)
    const langSelect = screen.getByLabelText(/response language/i)

    // Practice With Me shows hint-first notice
    await user.selectOptions(modeSelect, 'practice_with_me')
    expect(screen.getByText(/hint-first practice/i)).toBeInTheDocument()

    // Simplify This Topic shows Beginner / Intermediate / Advanced selector
    await user.selectOptions(modeSelect, 'simplify_topic')
    await user.click(screen.getByRole('button', { name: /^advanced$/i }))
    await user.selectOptions(langSelect, 'hi')

    await user.type(
      screen.getByPlaceholderText(/ask your ai faculty mentor/i),
      'Simplify variance',
    )
    await user.click(screen.getByRole('button', { name: /^send$/i }))

    await waitFor(() => {
      expect(mockSendMentorMessage).toHaveBeenCalledWith(
        'student-mentor-token',
        'conv-001',
        expect.objectContaining({
          content: 'Simplify variance',
          learning_mode: 'simplify_topic',
          difficulty_level: 'advanced',
          preferred_language: 'hi',
        }),
      )
    })
  })

  it('loads saved conversation history from sidebar and deletes a conversation', async () => {
    const user = userEvent.setup()
    mockFetchMentorConversations.mockResolvedValue([CONV_SUMMARY])
    mockFetchMentorConversation.mockResolvedValue({
      ...CREATED_CONV,
      messages: [SENT_RESPONSE.student_message, SENT_RESPONSE.mentor_message],
    })
    mockDeleteMentorConversation.mockResolvedValue(undefined)

    renderMentor()
    const historyBtn = await screen.findByRole('button', {
      name: /2 messages/i,
    })
    await user.click(historyBtn)

    await waitFor(() => {
      expect(
        screen.getByText(/median ignores extreme outliers/i),
      ).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /delete conversation/i }))
    await waitFor(() => {
      expect(mockDeleteMentorConversation).toHaveBeenCalledWith(
        'student-mentor-token',
        'conv-001',
      )
      expect(screen.getByText(/no saved conversations yet/i)).toBeInTheDocument()
    })
  })

  it('handles rate limit (429) safely with retry and never fabricates a reply', async () => {
    const user = userEvent.setup()
    mockSendMentorMessage
      .mockRejectedValueOnce(
        new ApiError(
          429,
          'HTTP_429',
          'The AI Mentor is temporarily rate-limited or quota-exceeded.',
        ),
      )
      .mockResolvedValueOnce(SENT_RESPONSE)

    renderMentor()
    const input = await screen.findByPlaceholderText(/ask your ai faculty mentor/i)
    await user.type(input, 'Explain mean vs median simply')
    await user.click(screen.getByRole('button', { name: /^send$/i }))

    await waitFor(() => {
      expect(screen.getByText(/temporarily rate-limited/i)).toBeInTheDocument()
    })
    expect(screen.queryByText(/ai-generated suggestion/i)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /try again/i }))
    await waitFor(() => {
      expect(
        screen.getByText(/median ignores extreme outliers/i),
      ).toBeInTheDocument()
    })
  })

  it('distinguishes evidence-grounded replies from general explanations with profile badge in EN/TA/HI', async () => {
    const user = userEvent.setup()
    mockFetchMentorConversations.mockResolvedValue([CONV_SUMMARY])
    mockFetchMentorConversation.mockResolvedValue({
      ...CREATED_CONV,
      messages: [
        SENT_RESPONSE.student_message,
        {
          ...SENT_RESPONSE.mentor_message,
          id: 'msg-grounded',
          content: 'Based on your saved attempts, review Mean first.',
          metadata_json: {
            context_summary: {
              total_attempts: 2,
              lgf_status: 'needs_more_practice',
              has_real_evidence: true,
              used_student_profile: true,
            },
          },
        },
        {
          ...SENT_RESPONSE.mentor_message,
          id: 'msg-general',
          content: 'In general, Variance measures spread around the Mean.',
          metadata_json: {
            context_summary: {
              total_attempts: 0,
              lgf_status: 'not_assessed',
              has_real_evidence: false,
              used_student_profile: false,
            },
          },
        },
      ],
    })

    renderMentor()
    await user.click(await screen.findByRole('button', { name: /2 messages/i }))

    await waitFor(() => {
      expect(
        screen.getByText(/grounded in 2 attempt\(s\) · needs_more_practice/i),
      ).toBeInTheDocument()
      expect(
        screen.getByText(/general explanation · no assessment evidence yet/i),
      ).toBeInTheDocument()
      expect(screen.getByText(/profile-personalised/i)).toBeInTheDocument()
    })

    const tamilButtons = screen.getAllByRole('button', { name: 'தமிழ்' })
    await user.click(tamilButtons[0])
    expect(
      screen.getByText(/2 முயற்சிச் சான்று · needs_more_practice/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/பொது விளக்கம் · மதிப்பீட்டுச் சான்று இல்லை/i),
    ).toBeInTheDocument()

    const hindiButtons = screen.getAllByRole('button', { name: 'हिन्दी' })
    await user.click(hindiButtons[0])
    expect(
      screen.getByText(/2 प्रयास साक्ष्य · needs_more_practice/i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/सामान्य व्याख्या · अभी कोई मूल्यांकन साक्ष्य नहीं/i),
    ).toBeInTheDocument()
  })

  it('renders mentor Markdown safely without allowing HTML or script injection', async () => {
    const user = userEvent.setup()
    mockFetchMentorConversations.mockResolvedValue([CONV_SUMMARY])
    mockFetchMentorConversation.mockResolvedValue({
      ...CREATED_CONV,
      messages: [
        SENT_RESPONSE.student_message,
        {
          ...SENT_RESPONSE.mentor_message,
          id: 'msg-md',
          content: [
            '### Key Idea',
            'Use **Median** when an `outlier` skews the data.',
            '- First item',
            '- Second item',
            '```python',
            'values = [1, 2, 100]',
            '```',
            '<script>alert("xss")</script>',
          ].join('\n'),
        },
      ],
    })

    const { container } = renderMentor()
    await user.click(await screen.findByRole('button', { name: /2 messages/i }))

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Key Idea' })).toBeInTheDocument()
      expect(screen.getByText('Median').tagName).toBe('STRONG')
      expect(screen.getByText('outlier').tagName).toBe('CODE')
      expect(screen.getByText('First item').tagName).toBe('LI')
      expect(screen.getByText('values = [1, 2, 100]').tagName).toBe('CODE')
      // Raw HTML/script must appear as escaped plain text, NEVER as a <script> tag
      expect(container.querySelector('script')).toBeNull()
      expect(screen.getByText('<script>alert("xss")</script>')).toBeInTheDocument()
    })
  })
})

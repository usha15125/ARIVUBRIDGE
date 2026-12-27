import { getApiBaseUrl } from '../config/env'
import type {
  ApiAcademicMonitorResponse,
  ApiLearningGoal,
} from '../types/academicMonitorApi'
import type {
  ApiAssessmentHistoryItem,
  ApiAssessmentSessionCreateResponse,
  ApiAssessmentSessionResults,
  ApiAssessmentSubject,
  ApiAssessmentTopic,
} from '../types/assessmentApi'
import type {
  AuthenticatedUser,
  StudentProvisionPayload,
  StudentProvisionResponse,
} from '../types/auth'
import type {
  ApiConceptPathwayResponse,
  ApiKnowledgeGraphResponse,
} from '../types/knowledgeGraphApi'
import type {
  ApiFacultyActionType,
  ApiFacultyClassDetailResponse,
  ApiFacultyClassSummary,
  ApiFacultyCohortTrendsResponse,
  ApiFacultyDashboardResponse,
  ApiFacultyEnrolledStudent,
  ApiFacultyInterventionNote,
  ApiFacultyStudentDetailResponse,
  ApiFacultySubjectOption,
} from '../types/facultyApi'
import type { ApiLearningAnalyticsResponse } from '../types/learningAnalyticsApi'
import type {
  ApiLgfHistoryItem,
  ApiLgfProfileResponse,
  ApiLgfRefreshResponse,
} from '../types/lgfApi'
import type {
  ApiMentorConversationDetail,
  ApiMentorConversationSummary,
  ApiMentorDifficultyLevel,
  ApiMentorLearningMode,
  ApiMentorStatusResponse,
  ApiSendMentorMessageResponse,
} from '../types/mentorApi'
import type {
  PersistedProfileCompletion,
  PersistedStudentProfileResponse,
  StudentProfileUpdatePayload,
} from '../types/profile'

export class ApiError extends Error {
  readonly status: number
  readonly errorCode: string

  constructor(status: number, errorCode: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errorCode = errorCode
  }
}

interface ApiRequestOptions extends Omit<RequestInit, 'headers'> {
  accessToken?: string
  headers?: Record<string, string>
}

interface BackendErrorEnvelope {
  error_code?: string
  message?: string
}

function isValidAuthenticatedUser(value: unknown): value is AuthenticatedUser {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<AuthenticatedUser>
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.email === 'string' &&
    typeof candidate.full_name === 'string' &&
    (candidate.role === 'student' || candidate.role === 'faculty') &&
    typeof candidate.is_active === 'boolean'
  )
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { accessToken, headers = {}, ...init } = options
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const url = `${getApiBaseUrl()}${normalizedPath}`

  const mergedHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...headers,
  }
  if (accessToken) {
    mergedHeaders.Authorization = `Bearer ${accessToken}`
  }

  let response: Response
  try {
    response = await fetch(url, {
      ...init,
      headers: mergedHeaders,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    throw new ApiError(0, 'NETWORK_ERROR', 'Unable to reach the ARIVUBRIDGE backend.')
  }

  if (!response.ok) {
    let errorCode = `HTTP_${response.status}`
    let message = 'Request failed.'
    try {
      const payload = (await response.json()) as BackendErrorEnvelope
      if (typeof payload.error_code === 'string' && payload.error_code) {
        errorCode = payload.error_code
      }
      if (typeof payload.message === 'string' && payload.message) {
        message = payload.message
      }
    } catch {
      // Non-JSON error body; keep generic safe message.
    }
    throw new ApiError(response.status, errorCode, message)
  }

  return (await response.json()) as T
}

/**
 * Fetches the authoritative user profile, role, and account status from FastAPI.
 * Role decisions must ALWAYS come from this backend endpoint, never from
 * frontend form state or client-editable Supabase user_metadata.
 */
export async function fetchCurrentUser(
  accessToken: string,
  signal?: AbortSignal,
): Promise<AuthenticatedUser> {
  const data = await apiRequest<unknown>('/api/v1/auth/me', {
    method: 'GET',
    accessToken,
    signal,
  })
  if (!isValidAuthenticatedUser(data)) {
    throw new ApiError(
      502,
      'INVALID_AUTH_RESPONSE',
      'Unexpected authentication profile response from backend.',
    )
  }
  return data
}

/**
 * Calls FastAPI POST /api/v1/auth/provision-student using the verified Supabase
 * access token. Never sends a role field; backend strictly assigns ``student``
 * for new accounts and preserves existing faculty accounts.
 */
export async function provisionStudentAccount(
  accessToken: string,
  payload: StudentProvisionPayload = {},
  signal?: AbortSignal,
): Promise<StudentProvisionResponse> {
  const data = await apiRequest<unknown>('/api/v1/auth/provision-student', {
    method: 'POST',
    accessToken,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  })
  if (
    !data ||
    typeof data !== 'object' ||
    !isValidAuthenticatedUser((data as Partial<StudentProvisionResponse>).user)
  ) {
    throw new ApiError(
      502,
      'INVALID_PROVISION_RESPONSE',
      'Unexpected provisioning response from backend.',
    )
  }
  return data as StudentProvisionResponse
}

/** Fetches the authenticated student's own persisted profile from PostgreSQL. */
export async function fetchMyStudentProfile(
  accessToken: string,
  signal?: AbortSignal,
): Promise<PersistedStudentProfileResponse> {
  return apiRequest<PersistedStudentProfileResponse>(
    '/api/v1/students/me/profile',
    {
      method: 'GET',
      accessToken,
      signal,
    },
  )
}

/** Updates only the authenticated student's own editable profile fields. */
export async function updateMyStudentProfile(
  accessToken: string,
  payload: StudentProfileUpdatePayload,
  signal?: AbortSignal,
): Promise<PersistedStudentProfileResponse> {
  return apiRequest<PersistedStudentProfileResponse>(
    '/api/v1/students/me/profile',
    {
      method: 'PUT',
      accessToken,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    },
  )
}

/** Fetches transparent completion metrics for the authenticated student's profile. */
export async function fetchMyStudentProfileCompletion(
  accessToken: string,
  signal?: AbortSignal,
): Promise<PersistedProfileCompletion> {
  return apiRequest<PersistedProfileCompletion>(
    '/api/v1/students/me/profile/completion',
    {
      method: 'GET',
      accessToken,
      signal,
    },
  )
}

export async function fetchAssessmentSubjects(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiAssessmentSubject[]> {
  return apiRequest<ApiAssessmentSubject[]>('/api/v1/assessments/subjects', {
    method: 'GET',
    accessToken,
    signal,
  })
}

export async function fetchAssessmentTopics(
  accessToken: string,
  subjectId: string,
  signal?: AbortSignal,
): Promise<ApiAssessmentTopic[]> {
  return apiRequest<ApiAssessmentTopic[]>(
    `/api/v1/assessments/subjects/${encodeURIComponent(subjectId)}/topics`,
    {
      method: 'GET',
      accessToken,
      signal,
    },
  )
}

export async function createAssessmentSession(
  accessToken: string,
  subjectId: string,
  topicIds: string[],
): Promise<ApiAssessmentSessionCreateResponse> {
  return apiRequest<ApiAssessmentSessionCreateResponse>(
    '/api/v1/assessments/sessions',
    {
      method: 'POST',
      accessToken,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject_id: subjectId, topic_ids: topicIds }),
    },
  )
}

export async function submitAssessmentSession(
  accessToken: string,
  sessionId: string,
  answers: Record<string, string | null>,
): Promise<ApiAssessmentSessionResults> {
  return apiRequest<ApiAssessmentSessionResults>(
    `/api/v1/assessments/sessions/${encodeURIComponent(sessionId)}/submit`,
    {
      method: 'POST',
      accessToken,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers }),
    },
  )
}

export async function fetchAssessmentHistory(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiAssessmentHistoryItem[]> {
  return apiRequest<ApiAssessmentHistoryItem[]>('/api/v1/assessments/sessions', {
    method: 'GET',
    accessToken,
    signal,
  })
}

export async function fetchAssessmentSessionResults(
  accessToken: string,
  sessionId: string,
  signal?: AbortSignal,
): Promise<ApiAssessmentSessionResults> {
  return apiRequest<ApiAssessmentSessionResults>(
    `/api/v1/assessments/sessions/${encodeURIComponent(sessionId)}/results`,
    {
      method: 'GET',
      accessToken,
      signal,
    },
  )
}

/** Fetches the authenticated student's live persisted LGF profile from FastAPI. */
export async function fetchMyLgfProfile(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiLgfProfileResponse> {
  return apiRequest<ApiLgfProfileResponse>('/api/v1/lgf/me', {
    method: 'GET',
    accessToken,
    signal,
  })
}

/** Fetches chronological historical LGF snapshots owned by the authenticated student. */
export async function fetchMyLgfHistory(
  accessToken: string,
  conceptId?: string,
  signal?: AbortSignal,
): Promise<ApiLgfHistoryItem[]> {
  const qs = conceptId ? `?concept_id=${encodeURIComponent(conceptId)}` : ''
  return apiRequest<ApiLgfHistoryItem[]>(`/api/v1/lgf/history${qs}`, {
    method: 'GET',
    accessToken,
    signal,
  })
}

/** Idempotently regenerates persisted LGF snapshots from submitted assessment evidence. */
export async function refreshMyLgfSnapshots(
  accessToken: string,
): Promise<ApiLgfRefreshResponse> {
  return apiRequest<ApiLgfRefreshResponse>('/api/v1/lgf/refresh', {
    method: 'POST',
    accessToken,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  })
}

/** Fetches the authenticated student's personalized Knowledge Graph from FastAPI. */
export async function fetchMyKnowledgeGraph(
  accessToken: string,
  params?: { subjectId?: string; topicId?: string; search?: string },
  signal?: AbortSignal,
): Promise<ApiKnowledgeGraphResponse> {
  const qs = new URLSearchParams()
  if (params?.subjectId) qs.set('subject_id', params.subjectId)
  if (params?.topicId) qs.set('topic_id', params.topicId)
  if (params?.search?.trim()) qs.set('search', params.search.trim())
  const suffix = qs.toString() ? `?${qs.toString()}` : ''
  return apiRequest<ApiKnowledgeGraphResponse>(
    `/api/v1/knowledge-graph/me${suffix}`,
    {
      method: 'GET',
      accessToken,
      signal,
    },
  )
}

/** Fetches the prerequisite-first personalized learning pathway for one concept. */
export async function fetchMyConceptPathway(
  accessToken: string,
  conceptId: string,
  signal?: AbortSignal,
): Promise<ApiConceptPathwayResponse> {
  return apiRequest<ApiConceptPathwayResponse>(
    `/api/v1/knowledge-graph/pathway/${encodeURIComponent(conceptId)}`,
    {
      method: 'GET',
      accessToken,
      signal,
    },
  )
}

/** Fetches backend Gemini AI availability status without exposing any secret keys. */
export async function fetchMentorStatus(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiMentorStatusResponse> {
  return apiRequest<ApiMentorStatusResponse>('/api/v1/mentor/status', {
    method: 'GET',
    accessToken,
    signal,
  })
}

export async function fetchMentorConversations(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiMentorConversationSummary[]> {
  return apiRequest<ApiMentorConversationSummary[]>(
    '/api/v1/mentor/conversations',
    {
      method: 'GET',
      accessToken,
      signal,
    },
  )
}

export async function createMentorConversation(
  accessToken: string,
  payload: {
    subject_id?: string | null
    concept_id?: string | null
    preferred_language: 'en' | 'ta' | 'hi'
    learning_mode: ApiMentorLearningMode
    title?: string | null
  },
): Promise<ApiMentorConversationDetail> {
  return apiRequest<ApiMentorConversationDetail>(
    '/api/v1/mentor/conversations',
    {
      method: 'POST',
      accessToken,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  )
}

export async function fetchMentorConversation(
  accessToken: string,
  conversationId: string,
  signal?: AbortSignal,
): Promise<ApiMentorConversationDetail> {
  return apiRequest<ApiMentorConversationDetail>(
    `/api/v1/mentor/conversations/${encodeURIComponent(conversationId)}`,
    {
      method: 'GET',
      accessToken,
      signal,
    },
  )
}

export async function deleteMentorConversation(
  accessToken: string,
  conversationId: string,
): Promise<void> {
  const response = await fetch(
    `${getApiBaseUrl()}/api/v1/mentor/conversations/${encodeURIComponent(conversationId)}`,
    {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    },
  )
  if (!response.ok) {
    throw new ApiError(response.status, `HTTP_${response.status}`, 'Request failed.')
  }
}

export async function sendMentorMessage(
  accessToken: string,
  conversationId: string,
  payload: {
    content: string
    preferred_language?: 'en' | 'ta' | 'hi'
    learning_mode?: ApiMentorLearningMode
    subject_id?: string | null
    concept_id?: string | null
    difficulty_level?: ApiMentorDifficultyLevel | null
  },
): Promise<ApiSendMentorMessageResponse> {
  return apiRequest<ApiSendMentorMessageResponse>(
    `/api/v1/mentor/conversations/${encodeURIComponent(conversationId)}/messages`,
    {
      method: 'POST',
      accessToken,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  )
}

export async function fetchMyAcademicMonitor(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiAcademicMonitorResponse> {
  return apiRequest<ApiAcademicMonitorResponse>('/api/v1/academic-monitor/me', {
    method: 'GET',
    accessToken,
    signal,
  })
}

export async function createLearningGoal(
  accessToken: string,
  payload: {
    subject_id: string
    concept_id?: string | null
    title: string
    target_date: string
  },
): Promise<ApiLearningGoal> {
  return apiRequest<ApiLearningGoal>('/api/v1/academic-monitor/goals', {
    method: 'POST',
    accessToken,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export async function updateLearningGoal(
  accessToken: string,
  goalId: string,
  payload: {
    title?: string
    target_date?: string
    completed?: boolean
  },
): Promise<ApiLearningGoal> {
  return apiRequest<ApiLearningGoal>(
    `/api/v1/academic-monitor/goals/${encodeURIComponent(goalId)}`,
    {
      method: 'PATCH',
      accessToken,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  )
}

export async function deleteLearningGoal(
  accessToken: string,
  goalId: string,
): Promise<void> {
  const response = await fetch(
    `${getApiBaseUrl()}/api/v1/academic-monitor/goals/${encodeURIComponent(goalId)}`,
    {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    },
  )
  if (!response.ok) {
    throw new ApiError(response.status, `HTTP_${response.status}`, 'Request failed.')
  }
}

export async function fetchMyLearningAnalytics(
  accessToken: string,
  subjectId?: string | null,
  signal?: AbortSignal,
): Promise<ApiLearningAnalyticsResponse> {
  const qs = subjectId ? `?subject_id=${encodeURIComponent(subjectId)}` : ''
  return apiRequest<ApiLearningAnalyticsResponse>(
    `/api/v1/learning-analytics/me${qs}`,
    {
      method: 'GET',
      accessToken,
      signal,
    },
  )
}

export async function fetchFacultyDashboard(
  accessToken: string,
  classId?: string | null,
  signal?: AbortSignal,
): Promise<ApiFacultyDashboardResponse> {
  const qs = classId ? `?class_id=${encodeURIComponent(classId)}` : ''
  return apiRequest<ApiFacultyDashboardResponse>(`/api/v1/faculty/dashboard${qs}`, {
    method: 'GET',
    accessToken,
    signal,
  })
}

export async function fetchFacultyStudentDetail(
  accessToken: string,
  classId: string,
  studentId: string,
  signal?: AbortSignal,
): Promise<ApiFacultyStudentDetailResponse> {
  return apiRequest<ApiFacultyStudentDetailResponse>(
    `/api/v1/faculty/classes/${encodeURIComponent(classId)}/students/${encodeURIComponent(studentId)}`,
    {
      method: 'GET',
      accessToken,
      signal,
    },
  )
}

export async function fetchFacultySubjects(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiFacultySubjectOption[]> {
  return apiRequest<ApiFacultySubjectOption[]>('/api/v1/faculty/subjects', {
    method: 'GET',
    accessToken,
    signal,
  })
}

export async function fetchFacultyClasses(
  accessToken: string,
  signal?: AbortSignal,
): Promise<ApiFacultyClassSummary[]> {
  return apiRequest<ApiFacultyClassSummary[]>('/api/v1/faculty/classes', {
    method: 'GET',
    accessToken,
    signal,
  })
}

export async function createFacultyClass(
  accessToken: string,
  payload: {
    class_name: string
    code?: string | null
    subject_id: string
    academic_year: string
    semester: string
    programme?: string | null
  },
): Promise<ApiFacultyClassSummary> {
  return apiRequest<ApiFacultyClassSummary>('/api/v1/faculty/classes', {
    method: 'POST',
    accessToken,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export async function fetchFacultyClassDetail(
  accessToken: string,
  classId: string,
  signal?: AbortSignal,
): Promise<ApiFacultyClassDetailResponse> {
  return apiRequest<ApiFacultyClassDetailResponse>(
    `/api/v1/faculty/classes/${encodeURIComponent(classId)}`,
    {
      method: 'GET',
      accessToken,
      signal,
    },
  )
}

export async function enrollStudentInClass(
  accessToken: string,
  classId: string,
  studentEmail: string,
): Promise<ApiFacultyEnrolledStudent> {
  return apiRequest<ApiFacultyEnrolledStudent>(
    `/api/v1/faculty/classes/${encodeURIComponent(classId)}/enrollments`,
    {
      method: 'POST',
      accessToken,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ student_email: studentEmail }),
    },
  )
}

export async function removeStudentFromClass(
  accessToken: string,
  classId: string,
  studentId: string,
): Promise<void> {
  const response = await fetch(
    `${getApiBaseUrl()}/api/v1/faculty/classes/${encodeURIComponent(classId)}/enrollments/${encodeURIComponent(studentId)}`,
    {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    },
  )
  if (!response.ok) {
    throw new ApiError(response.status, `HTTP_${response.status}`, 'Request failed.')
  }
}

export async function fetchFacultyInterventionNotes(
  accessToken: string,
  params?: { classId?: string | null; studentId?: string | null },
  signal?: AbortSignal,
): Promise<ApiFacultyInterventionNote[]> {
  const qs = new URLSearchParams()
  if (params?.classId) qs.set('class_id', params.classId)
  if (params?.studentId) qs.set('student_id', params.studentId)
  const suffix = qs.toString() ? `?${qs.toString()}` : ''
  return apiRequest<ApiFacultyInterventionNote[]>(
    `/api/v1/faculty/intervention-notes${suffix}`,
    {
      method: 'GET',
      accessToken,
      signal,
    },
  )
}

export async function createFacultyInterventionNote(
  accessToken: string,
  payload: {
    class_id: string
    subject_id: string
    concept_id?: string | null
    student_id?: string | null
    action_type: ApiFacultyActionType
    note: string
    completed?: boolean
  },
): Promise<ApiFacultyInterventionNote> {
  return apiRequest<ApiFacultyInterventionNote>(
    '/api/v1/faculty/intervention-notes',
    {
      method: 'POST',
      accessToken,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  )
}

export async function updateFacultyInterventionNote(
  accessToken: string,
  noteId: string,
  payload: {
    action_type?: ApiFacultyActionType
    note?: string
    completed?: boolean
  },
): Promise<ApiFacultyInterventionNote> {
  return apiRequest<ApiFacultyInterventionNote>(
    `/api/v1/faculty/intervention-notes/${encodeURIComponent(noteId)}`,
    {
      method: 'PATCH',
      accessToken,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  )
}

export async function fetchFacultyCohortTrends(
  accessToken: string,
  classId?: string | null,
  signal?: AbortSignal,
): Promise<ApiFacultyCohortTrendsResponse> {
  const qs = classId ? `?class_id=${encodeURIComponent(classId)}` : ''
  return apiRequest<ApiFacultyCohortTrendsResponse>(
    `/api/v1/faculty/cohort-trends${qs}`,
    {
      method: 'GET',
      accessToken,
      signal,
    },
  )
}

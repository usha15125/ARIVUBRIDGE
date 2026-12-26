import { getApiBaseUrl } from '../config/env'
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
  ApiLgfHistoryItem,
  ApiLgfProfileResponse,
  ApiLgfRefreshResponse,
} from '../types/lgfApi'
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

import type { SubjectId } from './assessment'
import type { LanguageCode } from './auth'

export type ApiMentorLearningMode =
  | 'explain_concept'
  | 'explain_gap'
  | 'practice_with_me'
  | 'simplify_topic'
  | 'step_by_step'
  | 'clarify_doubt'

export type ApiMentorDifficultyLevel = 'beginner' | 'intermediate' | 'advanced'

export interface ApiMentorStatusResponse {
  ai_configured: boolean
  provider: string
  model: string
  message: string
}

export interface ApiMentorMessage {
  id: string
  conversation_id: string
  sender_role: 'student' | 'mentor' | 'system'
  content: string
  language: LanguageCode
  is_demo_response: boolean
  metadata_json: Record<string, unknown> | null
  created_at: string
}

export interface ApiMentorConversationSummary {
  id: string
  subject_id: SubjectId | null
  concept_id: string | null
  preferred_language: LanguageCode
  learning_mode: ApiMentorLearningMode
  title: string | null
  message_count: number
  created_at: string
  updated_at: string
}

export interface ApiMentorConversationDetail {
  id: string
  subject_id: SubjectId | null
  concept_id: string | null
  preferred_language: LanguageCode
  learning_mode: ApiMentorLearningMode
  title: string | null
  messages: ApiMentorMessage[]
  created_at: string
  updated_at: string
}

export interface ApiMentorContextSummary {
  subject_id: string | null
  concept_id: string | null
  lgf_status: string | null
  total_attempts: number
  confidence: string | null
  prerequisite_ids: string[]
  has_real_evidence: boolean
  used_student_profile?: boolean
  is_ai_generated: boolean
}

export interface ApiSendMentorMessageResponse {
  conversation: ApiMentorConversationSummary
  student_message: ApiMentorMessage
  mentor_message: ApiMentorMessage
  context_used: ApiMentorContextSummary
}

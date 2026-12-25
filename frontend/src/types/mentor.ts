import type {
  AssessmentQuestion,
  LocalizedText,
  SubjectId,
} from './assessment'
import type { LanguageCode } from './auth'
import type { LgfConceptStatus } from './lgf'
import type { ExplanationStyle, LearningPace } from './profile'

export type MentorLearningMode =
  | 'explain'
  | 'step_by_step'
  | 'hint'
  | 'practice'
  | 'doubt'
  | 'examples'

export type MentorResponseSource = 'curated_demo' | 'backend_pending'

export interface MentorStructuredExplanation {
  definition: LocalizedText
  whyItMatters: LocalizedText
  steps: LocalizedText[]
  everydayExample: LocalizedText
  keyPoints: LocalizedText[]
}

export interface MentorDemoConceptContent {
  conceptId: string
  explanation: MentorStructuredExplanation
  stepByStep: LocalizedText[]
  hints: LocalizedText[]
  realWorldExamples: LocalizedText[]
}

export interface MentorStudentContext {
  studentIdPlaceholder: string
  preferredLanguage: LanguageCode
  explanationStyle: ExplanationStyle
  learningPace: LearningPace
  isDemoDefaults: true
}

export interface MentorLgfEvidenceContext {
  conceptId: string
  status: LgfConceptStatus
  totalAttempts: number
  accuracyPercent: number | null
  isSampleData: boolean
}

/**
 * Typed request contract prepared for future backend endpoint:
 *   POST /api/v1/mentor/chat
 */
export interface MentorChatRequest {
  conversationId: string
  userMessage: string
  subjectId: SubjectId
  conceptId: string
  responseLanguage: LanguageCode
  learningMode: MentorLearningMode
  prerequisiteConceptIds: string[]
  lgfEvidence: MentorLgfEvidenceContext | null
  studentContext: MentorStudentContext
}

export interface MentorChatResponse {
  responseId: string
  conversationId: string
  source: MentorResponseSource
  learningMode: MentorLearningMode
  responseLanguage: LanguageCode
  createdAt: string
  text: LocalizedText
  explanation?: MentorStructuredExplanation
  steps?: LocalizedText[]
  hints?: LocalizedText[]
  realWorldExamples?: LocalizedText[]
  practiceQuestion?: AssessmentQuestion
}

export interface MentorMessage {
  id: string
  role: 'student' | 'mentor'
  createdAt: string
  displayText: string
  response?: MentorChatResponse
}

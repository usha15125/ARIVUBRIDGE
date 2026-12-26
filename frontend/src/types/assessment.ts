import type { LanguageCode } from './auth'

export type SubjectId = 'statistics' | 'computer_science' | 'data_science'

export type DifficultyLevel = 'foundational' | 'intermediate' | 'applied'

export type LocalizedText = Record<LanguageCode, string>

export interface AssessmentTopic {
  id: string
  subjectId: SubjectId
  name: LocalizedText
  description: LocalizedText
  conceptIds: string[]
}

export interface AssessmentSubject {
  id: SubjectId
  title: LocalizedText
  description: LocalizedText
  availability: 'available'
  accent: 'cyan' | 'royal' | 'violet'
  estimatedMinutes: number
  topicIds: string[]
}

export interface AnswerOption {
  id: string
  label: LocalizedText
}

export interface AssessmentQuestion {
  id: string
  subjectId: SubjectId
  topicId: string
  conceptId: string
  conceptLabel: LocalizedText
  prerequisiteConceptIds: string[]
  difficulty: DifficultyLevel
  prompt: LocalizedText
  options: [AnswerOption, AnswerOption, AnswerOption, AnswerOption]
  correctOptionId: string
  explanation: LocalizedText
}

/**
 * Structured evidence record prepared for future FastAPI + LGF ingestion.
 * Note: One incorrect record is treated strictly as provisional evidence.
 */
export interface AssessmentEvidenceRecord {
  studentIdPlaceholder: string
  subjectId: SubjectId
  topicId: string
  conceptId: string
  questionId: string
  selectedOptionId: string | null
  correctOptionId: string
  isCorrect: boolean
  difficulty: DifficultyLevel
  answeredAt: string
  prerequisiteConceptIds: string[]
}

export interface TopicPerformance {
  topicId: string
  topicName: LocalizedText
  total: number
  correct: number
  incorrect: number
  scorePercent: number
}

export interface ConceptInsight {
  conceptId: string
  conceptLabel: LocalizedText
  topicId: string
  topicName: LocalizedText
  difficulty: DifficultyLevel
  prerequisiteConceptIds: string[]
  status: 'strength' | 'provisional_gap'
  isProvisional: boolean
}

export interface QuestionReviewItem {
  question: AssessmentQuestion
  selectedOptionId: string | null
  isCorrect: boolean
}

export interface AssessmentResultSummary {
  isSampleDemonstration: boolean
  isProvisional: true
  subjectId: SubjectId
  totalQuestions: number
  correctCount: number
  incorrectCount: number
  unansweredCount: number
  scorePercent: number
  completedAt: string
  topicPerformance: TopicPerformance[]
  strengths: ConceptInsight[]
  provisionalGaps: ConceptInsight[]
  reviews: QuestionReviewItem[]
  evidenceRecords: AssessmentEvidenceRecord[]
}

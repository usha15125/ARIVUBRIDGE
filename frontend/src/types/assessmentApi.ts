import type { LocalizedText, SubjectId } from './assessment'

export interface ApiAssessmentOption {
  id: string
  label: LocalizedText
}

export interface ApiAssessmentSubject {
  id: SubjectId
  title: LocalizedText
  description: LocalizedText
  estimated_minutes: number
  topic_ids: string[]
  question_count: number
}

export interface ApiAssessmentTopic {
  id: string
  subject_id: SubjectId
  name: LocalizedText
  description: LocalizedText
  concept_ids: string[]
  question_count: number
}

export interface ApiAssessmentQuestionPublic {
  id: string
  subject_id: SubjectId
  topic_id: string
  concept_id: string
  concept_label: LocalizedText
  prerequisite_concept_ids: string[]
  difficulty: 'foundational' | 'intermediate' | 'applied'
  prompt: LocalizedText
  options: ApiAssessmentOption[]
}

export interface ApiAssessmentSessionCreateResponse {
  session_id: string
  subject_id: SubjectId
  status: 'in_progress' | 'submitted'
  selected_topic_ids: string[]
  total_questions: number
  questions: ApiAssessmentQuestionPublic[]
  created_at: string
}

export interface ApiAssessmentHistoryItem {
  session_id: string
  subject_id: SubjectId
  subject_title: LocalizedText
  selected_topic_ids: string[]
  topic_names: LocalizedText[]
  status: 'in_progress' | 'submitted'
  total_questions: number
  correct_count: number
  incorrect_count: number
  unanswered_count: number
  score_percent: number
  is_provisional: boolean
  created_at: string
  submitted_at: string | null
}

export interface ApiAssessmentTopicPerformance {
  topic_id: string
  topic_name: LocalizedText
  total: number
  correct: number
  incorrect: number
  score_percent: number
}

export interface ApiQuestionReview {
  question_id: string
  subject_id: SubjectId
  topic_id: string
  concept_id: string
  concept_label: LocalizedText
  prerequisite_concept_ids: string[]
  difficulty: 'foundational' | 'intermediate' | 'applied'
  prompt: LocalizedText
  options: ApiAssessmentOption[]
  selected_option_id: string | null
  correct_option_id: string
  is_correct: boolean
  explanation: LocalizedText
}

export interface ApiAssessmentEvidenceItem {
  attempt_id: string
  session_id: string
  student_id: string
  subject_id: SubjectId
  topic_id: string
  concept_id: string
  question_id: string
  selected_option_id: string | null
  correct_option_id: string
  is_correct: boolean
  difficulty: 'foundational' | 'intermediate' | 'applied'
  prerequisite_concept_ids: string[]
  answered_at: string
}

export interface ApiAssessmentSessionResults {
  session_id: string
  student_id: string
  subject_id: SubjectId
  status: 'submitted'
  is_provisional: boolean
  total_questions: number
  correct_count: number
  incorrect_count: number
  unanswered_count: number
  score_percent: number
  completed_at: string
  submitted_at: string
  topic_performance: ApiAssessmentTopicPerformance[]
  reviews: ApiQuestionReview[]
  evidence_records: ApiAssessmentEvidenceItem[]
}

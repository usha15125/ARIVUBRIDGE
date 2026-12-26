import type { LocalizedText, SubjectId } from './assessment'

export type ApiAnalyticsConceptStatus =
  | 'strong_evidence'
  | 'developing'
  | 'needs_more_practice'
  | 'not_assessed'

export type ApiAnalyticsConfidence = 'none' | 'low' | 'moderate' | 'higher'

export type ApiAnalyticsInsightKind =
  | 'no_data'
  | 'strong_evidence'
  | 'provisional_gap'
  | 'prerequisite_link'
  | 'needs_more_attempts'
  | 'most_attempts_subject'

export interface ApiAnalyticsOverview {
  total_submitted_assessments: number
  total_submitted_answers: number
  correct_answers: number
  incorrect_answers: number
  overall_accuracy_percent: number | null
  concepts_assessed: number
  total_catalog_concepts: number
  evidence_coverage_percent: number
  reassessed_concepts_count: number
}

export interface ApiAnalyticsTrendPoint {
  session_id: string
  subject_id: SubjectId | string
  subject_title: LocalizedText
  score_percent: number
  correct_count: number
  total_questions: number
  submitted_at: string
}

export interface ApiSubjectAnalyticsItem {
  subject_id: SubjectId | string
  title: LocalizedText
  completed_assessments: number
  total_attempts: number
  correct_count: number
  incorrect_count: number
  concepts_assessed: number
  total_concepts: number
  concepts_needing_evidence: number
  evidence_coverage_percent: number
  accuracy_percent: number | null
  score_trend: ApiAnalyticsTrendPoint[]
}

export interface ApiLgfStatusDistribution {
  strong_evidence: number
  developing: number
  needs_more_practice: number
  not_assessed: number
}

export interface ApiAnalyticsConceptItem {
  concept_id: string
  subject_id: SubjectId | string
  topic_id: string
  concept_label: LocalizedText
  status: ApiAnalyticsConceptStatus
  confidence: ApiAnalyticsConfidence
  total_attempts: number
  correct_count: number
  incorrect_count: number
  accuracy_percent: number | null
  prerequisite_ids: string[]
}

export interface ApiAnalyticsInsight {
  id: string
  kind: ApiAnalyticsInsightKind
  subject_id: string | null
  subject_title: LocalizedText | null
  secondary_subject_title: LocalizedText | null
  concept_id: string | null
  concept_label: LocalizedText | null
  prerequisite_id: string | null
  prerequisite_label: LocalizedText | null
  attempts: number | null
  accuracy_percent: number | null
}

export interface ApiLearningAnalyticsResponse {
  student_id: string
  has_real_data: boolean
  has_sufficient_trend: boolean
  generated_at: string
  overview: ApiAnalyticsOverview
  status_distribution: ApiLgfStatusDistribution
  subjects: ApiSubjectAnalyticsItem[]
  progress_over_time: ApiAnalyticsTrendPoint[]
  concepts: ApiAnalyticsConceptItem[]
  insights: ApiAnalyticsInsight[]
}

import type { LocalizedText, SubjectId } from './assessment'

export type ApiMonitorConceptStatus =
  | 'strong_evidence'
  | 'developing'
  | 'needs_more_practice'
  | 'not_assessed'

export type ApiMonitorConfidence = 'none' | 'low' | 'moderate' | 'higher'

export type ApiMonitorActivityType =
  | 'assessment_completed'
  | 'concept_reassessed'
  | 'practice_completed'
  | 'goal_created'
  | 'goal_completed'

export type ApiMonitorRecommendationKind =
  | 'revisit_prerequisite'
  | 'practice_concept'
  | 'gather_evidence'
  | 'start_diagnostic'
  | 'review_goal'

export type ApiMonitorReasonCode =
  | 'why_prereq'
  | 'why_practice'
  | 'why_evidence'
  | 'why_start_diagnostic'
  | 'why_goal'

export interface ApiAcademicMonitorOverview {
  total_completed_assessments: number
  total_submitted_evidence_records: number
  concepts_assessed: number
  total_catalog_concepts: number
  strong_evidence_count: number
  developing_count: number
  needs_more_practice_count: number
  not_assessed_count: number
  evidence_coverage_percent: number
  active_goals_count: number
  completed_goals_count: number
  total_recorded_activities: number
  has_real_activity: boolean
}

export interface ApiSubjectProgressItem {
  subject_id: SubjectId | string
  title: LocalizedText
  completed_assessments: number
  total_attempts: number
  correct_count: number
  incorrect_count: number
  concepts_assessed: number
  total_concepts: number
  evidence_coverage_percent: number
  accuracy_percent: number | null
  latest_assessment_at: string | null
}

export interface ApiAssessmentTrendPoint {
  session_id: string
  subject_id: SubjectId | string
  subject_title: LocalizedText
  score_percent: number
  correct_count: number
  total_questions: number
  submitted_at: string
}

export interface ApiConceptProgressItem {
  concept_id: string
  subject_id: SubjectId | string
  topic_id: string
  concept_label: LocalizedText
  status: ApiMonitorConceptStatus
  confidence: ApiMonitorConfidence
  total_attempts: number
  correct_count: number
  incorrect_count: number
  accuracy_percent: number | null
  has_sufficient_evidence: boolean
  last_assessed_at: string | null
  prerequisite_ids: string[]
}

export interface ApiMonitorRecommendation {
  id: string
  kind: ApiMonitorRecommendationKind
  subject_id: SubjectId | string
  subject_title: LocalizedText
  concept_id: string | null
  concept_label: LocalizedText | null
  prerequisite_id: string | null
  prerequisite_label: LocalizedText | null
  reason_code: ApiMonitorReasonCode
  reason: string
  action_path: string
}

export interface ApiMonitorActivityItem {
  id: string
  activity_type: ApiMonitorActivityType
  subject_id: SubjectId | string
  subject_title: LocalizedText
  concept_id: string | null
  concept_label: LocalizedText | null
  assessment_session_id: string | null
  score_percent: number | null
  correct_count: number | null
  total_questions: number | null
  goal_title: string | null
  source: 'assessment' | 'goal' | 'activity_log'
  occurred_at: string
}

export interface ApiLearningGoal {
  id: string
  subject_id: SubjectId | string
  subject_title: LocalizedText
  concept_id: string | null
  concept_label: LocalizedText | null
  title: string
  target_date: string
  completed: boolean
  completed_at: string | null
  created_at: string
}

export interface ApiAcademicMonitorResponse {
  student_id: string
  has_real_data: boolean
  generated_at: string
  overview: ApiAcademicMonitorOverview
  subjects: ApiSubjectProgressItem[]
  assessment_trends: ApiAssessmentTrendPoint[]
  concepts: ApiConceptProgressItem[]
  recommendations: ApiMonitorRecommendation[]
  timeline: ApiMonitorActivityItem[]
  goals: ApiLearningGoal[]
}

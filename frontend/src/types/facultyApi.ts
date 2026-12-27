import type { LocalizedText } from './assessment'

export type ApiFacultyConceptStatus =
  | 'strong_evidence'
  | 'developing'
  | 'needs_more_practice'
  | 'not_assessed'

export type ApiFacultyInsightKind =
  | 'no_classes'
  | 'no_assessments'
  | 'concept_explanation'
  | 'prerequisite_review'

export interface ApiFacultyClassSummary {
  id: string
  code: string
  name: LocalizedText
  programme: LocalizedText
  subject_id: string | null
  subject_title: LocalizedText | null
  academic_year: string | null
  semester: string | null
  enrolled_students_count: number
  submitted_assessments_count: number
  concepts_requiring_attention: number
}

export interface ApiFacultySubjectOption {
  id: string
  title: LocalizedText
  description: LocalizedText
}

export interface ApiFacultyEnrolledStudent {
  student_id: string
  full_name: string
  email: string
  institution: string | null
  preferred_language: string
  enrolled_at: string
}

export interface ApiFacultyClassDetailResponse {
  class_info: ApiFacultyClassSummary
  students: ApiFacultyEnrolledStudent[]
}

export interface ApiFacultyOverview {
  assigned_classes_count: number
  total_enrolled_students: number
  total_submitted_assessments: number
  total_submitted_evidence_records: number
  concepts_assessed_count: number
  concepts_requiring_attention_count: number
  has_assigned_classes: boolean
  has_real_activity: boolean
}

export interface ApiFacultySubjectSummary {
  subject_id: string
  title: LocalizedText
  submitted_assessments: number
  total_attempts: number
  correct_count: number
  accuracy_percent: number | null
  students_assessed: number
}

export interface ApiFacultyConceptEvidence {
  concept_id: string
  subject_id: string
  concept_label: LocalizedText
  strong_evidence_count: number
  developing_count: number
  needs_more_practice_count: number
  not_assessed_count: number
  total_attempts: number
  prerequisite_ids: string[]
}

export interface ApiFacultySupportInsight {
  id: string
  kind: ApiFacultyInsightKind
  concept_id: string | null
  concept_label: LocalizedText | null
  prerequisite_id: string | null
  prerequisite_label: LocalizedText | null
  affected_students_count: number
}

export interface ApiFacultyStudentSummary {
  student_id: string
  full_name: string
  email: string
  institution: string | null
  preferred_language: string
  submitted_assessments_count: number
  total_attempts: number
  accuracy_percent: number | null
  strong_evidence_count: number
  developing_count: number
  needs_more_practice_count: number
  not_assessed_count: number
  last_assessed_at: string | null
}

export interface ApiFacultyDashboardResponse {
  faculty_id: string
  faculty_name: string
  selected_class_id: string | null
  generated_at: string
  overview: ApiFacultyOverview
  classes: ApiFacultyClassSummary[]
  subject_summaries: ApiFacultySubjectSummary[]
  concept_evidence: ApiFacultyConceptEvidence[]
  support_insights: ApiFacultySupportInsight[]
  students: ApiFacultyStudentSummary[]
}

export interface ApiFacultyStudentConceptItem {
  concept_id: string
  subject_id: string
  concept_label: LocalizedText
  status: ApiFacultyConceptStatus
  confidence: string
  total_attempts: number
  correct_count: number
  incorrect_count: number
  accuracy_percent: number | null
  prerequisite_ids: string[]
}

export interface ApiFacultyStudentAssessmentItem {
  session_id: string
  subject_id: string
  subject_title: LocalizedText
  score_percent: number
  correct_count: number
  total_questions: number
  submitted_at: string
}

export interface ApiFacultyStudentDetailResponse {
  class_id: string
  student_id: string
  full_name: string
  email: string
  institution: string | null
  preferred_language: string
  degree: string | null
  department: string | null
  semester: string | null
  submitted_assessments_count: number
  total_attempts: number
  overall_accuracy_percent: number | null
  subjects: ApiFacultySubjectSummary[]
  concepts: ApiFacultyStudentConceptItem[]
  recent_assessments: ApiFacultyStudentAssessmentItem[]
}

export type ApiFacultyActionType =
  | 'review_concept'
  | 'recommend_practice'
  | 'plan_revision'
  | 'intervention_completed'

export interface ApiFacultyInterventionNote {
  id: string
  faculty_user_id: string
  class_id: string
  class_code: string
  class_name: LocalizedText
  subject_id: string
  subject_title: LocalizedText
  concept_id: string | null
  concept_label: LocalizedText | null
  student_id: string | null
  student_name: string | null
  action_type: ApiFacultyActionType
  note: string
  completed: boolean
  created_at: string
  updated_at: string
}

export interface ApiCohortTrendPoint {
  date_key: string
  submitted_assessments_count: number
  total_attempts: number
  correct_count: number
  accuracy_percent: number
  unique_students_count: number
}

export interface ApiCohortConceptDelta {
  concept_id: string
  subject_id: string
  concept_label: LocalizedText
  earlier_date: string
  latest_date: string
  earlier_accuracy_percent: number
  latest_accuracy_percent: number
  change_percent: number
  total_attempts: number
  students_count: number
}

export interface ApiFacultyCohortTrendsResponse {
  class_id: string | null
  has_sufficient_data: boolean
  distinct_dates_count: number
  total_submitted_assessments: number
  total_attempts: number
  overall_accuracy_percent: number | null
  daily_trends: ApiCohortTrendPoint[]
  concept_changes: ApiCohortConceptDelta[]
}

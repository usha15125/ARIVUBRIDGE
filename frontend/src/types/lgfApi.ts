import type { DifficultyLevel, LocalizedText, SubjectId } from './assessment'
import type {
  EvidenceConfidence,
  LgfConceptStatus,
  PrerequisiteLinkStatus,
  LgfRecommendation,
} from './lgf'

export interface ApiLgfEvidenceItem {
  attempt_id: string
  session_id: string
  subject_id: SubjectId
  topic_id: string
  concept_id: string
  question_id: string
  selected_option_id: string | null
  correct_option_id: string
  is_correct: boolean
  difficulty: DifficultyLevel
  answered_at: string
}

export interface ApiLgfConceptProfile {
  concept_id: string
  concept_label: LocalizedText
  subject_id: SubjectId
  topic_id: string
  topic_name: LocalizedText
  status: LgfConceptStatus
  confidence: EvidenceConfidence
  consistency: 'none' | 'mixed' | 'consistent'
  total_attempts: number
  correct_count: number
  incorrect_count: number
  accuracy_percent: number | null
  has_sufficient_evidence: boolean
  difficulty_breakdown: Record<DifficultyLevel, number>
  prerequisite_concept_ids: string[]
  last_assessed_at: string | null
  snapshot_id: string | null
  snapshot_generated_at: string | null
  records: ApiLgfEvidenceItem[]
}

export interface ApiLgfPrerequisiteInsight {
  prerequisite_id: string
  prerequisite_label: LocalizedText
  target_concept_id: string
  target_concept_label: LocalizedText
  target_subject_id: SubjectId
  prerequisite_status: LgfConceptStatus | 'external'
  prerequisite_attempts: number
  prerequisite_accuracy_percent: number | null
  link_status: PrerequisiteLinkStatus
  evidence_basis: 'direct_evidence' | 'hypothesis_only'
  is_confirmed_gap: boolean
  source: 'knowledge_graph' | 'question_metadata'
}

export interface ApiLgfRecommendation {
  id: string
  priority: 1 | 2 | 3
  kind: LgfRecommendation['kind']
  subject_id: SubjectId
  concept_id: string
  concept_label: LocalizedText
  topic_name: LocalizedText
  related_prerequisite_label?: LocalizedText | null
}

export interface ApiLgfOverviewMetrics {
  total_catalog_concepts: number
  concepts_assessed: number
  strong_evidence_count: number
  developing_count: number
  needs_practice_count: number
  not_assessed_count: number
  evidence_coverage_percent: number
  total_evidence_records: number
  total_snapshots: number
}

export interface ApiLgfProfileResponse {
  student_id: string
  has_real_evidence: boolean
  minimum_evidence_for_gap: number
  minimum_evidence_for_strong: number
  metrics: ApiLgfOverviewMetrics
  concepts: ApiLgfConceptProfile[]
  provisional_gaps: ApiLgfConceptProfile[]
  prerequisite_insights: ApiLgfPrerequisiteInsight[]
  recommendations: ApiLgfRecommendation[]
  generated_at: string
}

export interface ApiLgfHistoryItem {
  snapshot_id: string
  concept_id: string
  concept_label: LocalizedText
  subject_id: SubjectId
  topic_id: string
  topic_name: LocalizedText
  source_session_id: string | null
  is_current: boolean
  status: LgfConceptStatus
  confidence: EvidenceConfidence
  total_attempts: number
  correct_count: number
  incorrect_count: number
  accuracy_percent: number | null
  has_sufficient_evidence: boolean
  last_assessed_at: string | null
  generated_at: string
}

export interface ApiLgfRefreshResponse {
  snapshots_created: number
  snapshots_skipped: number
  concepts_analyzed: number
  generated_at: string
  profile: ApiLgfProfileResponse
}

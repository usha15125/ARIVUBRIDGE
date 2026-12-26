import type { LocalizedText, SubjectId } from './assessment'
import type { EvidenceConfidence, LgfConceptStatus } from './lgf'

export interface ApiGraphSubjectSummary {
  id: SubjectId
  title: LocalizedText
  description: LocalizedText
}

export interface ApiGraphTopicSummary {
  id: string
  subject_id: SubjectId
  name: LocalizedText
  description: LocalizedText
}

export interface ApiKnowledgeGraphNode {
  id: string
  subject_id: SubjectId
  topic_id: string
  topic_name: LocalizedText
  label: LocalizedText
  description: LocalizedText
  status: LgfConceptStatus
  confidence: EvidenceConfidence
  consistency: 'none' | 'mixed' | 'consistent'
  total_attempts: number
  correct_count: number
  incorrect_count: number
  accuracy_percent: number | null
  has_sufficient_evidence: boolean
  is_foundational: boolean
  is_dependent: boolean
  prerequisite_count: number
  dependent_count: number
  external_prerequisite_ids: string[]
  last_assessed_at: string | null
}

export interface ApiKnowledgeGraphEdge {
  id: string
  source_id: string
  target_id: string
  rationale: LocalizedText | null
  source: 'knowledge_graph'
}

export interface ApiGraphValidation {
  is_valid_dag: boolean
  cycle_node_ids: string[]
  topological_order: string[]
  foundational_concept_ids: string[]
  dependent_concept_ids: string[]
}

export interface ApiMissingPrerequisiteRef {
  target_concept_id: string
  missing_prerequisite_id: string
  source: 'question_metadata' | 'dangling_edge'
}

export interface ApiKnowledgeGraphResponse {
  student_id: string
  has_real_evidence: boolean
  subjects: ApiGraphSubjectSummary[]
  topics: ApiGraphTopicSummary[]
  nodes: ApiKnowledgeGraphNode[]
  edges: ApiKnowledgeGraphEdge[]
  missing_prerequisite_references: ApiMissingPrerequisiteRef[]
  validation: ApiGraphValidation
  total_concepts: number
  total_edges: number
  generated_at: string
}

export type ApiPathwayStepKind =
  | 'review_prerequisite'
  | 'assess_prerequisite'
  | 'study_concept'
  | 'practice_questions'
  | 'reassess_concept'
  | 'advance_to_dependent'

export interface ApiConceptSummaryRef {
  concept_id: string
  concept_label: LocalizedText
  subject_id: SubjectId
  status: LgfConceptStatus
  confidence: EvidenceConfidence
}

export interface ApiPathwayStep {
  step_number: number
  kind: ApiPathwayStepKind
  concept_id: string
  concept_label: LocalizedText
  subject_id: SubjectId
  topic_id: string
  status: LgfConceptStatus
  confidence: EvidenceConfidence
  is_target: boolean
  is_confirmed_gap: boolean
  reason: string
}

export interface ApiConceptPathwayResponse {
  student_id: string
  target_concept_id: string
  target_concept_label: LocalizedText
  target_subject_id: SubjectId
  target_status: LgfConceptStatus
  is_valid_dag: boolean
  cycle_detected: boolean
  direct_prerequisites: ApiConceptSummaryRef[]
  direct_dependents: ApiConceptSummaryRef[]
  suggested_next_concept: ApiConceptSummaryRef | null
  steps: ApiPathwayStep[]
  generated_at: string
}

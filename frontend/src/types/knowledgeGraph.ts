import type { LocalizedText, SubjectId } from './assessment'
import type { EvidenceConfidence, LgfConceptStatus } from './lgf'

export interface KnowledgeGraphNode {
  id: string
  subjectId: SubjectId
  /** True when node is shown inside another subject's view as a cross-subject prerequisite. */
  isCrossSubjectReference?: boolean
  topicId: string
  label: LocalizedText
  topicDescription: LocalizedText
  x: number
  y: number
}

export interface KnowledgeGraphEdge {
  id: string
  sourceId: string
  targetId: string
  rationale: LocalizedText
}

export interface SubjectKnowledgeGraph {
  subjectId: SubjectId
  viewBoxWidth: number
  viewBoxHeight: number
  nodes: KnowledgeGraphNode[]
  edges: KnowledgeGraphEdge[]
}

export interface EnrichedGraphNode extends KnowledgeGraphNode {
  status: LgfConceptStatus
  confidence?: EvidenceConfidence
  topicName?: LocalizedText
  isFoundational?: boolean
  externalPrerequisiteIds?: string[]
  totalAttempts: number
  correctCount: number
  incorrectCount: number
  accuracyPercent: number | null
  hasSufficientEvidence: boolean
}

export interface CycleValidationResult {
  isValidDag: boolean
  cycleNodeIds: string[]
  topologicalOrder: string[]
}

export type LearningPathStepKind =
  | 'review_prerequisite'
  | 'assess_prerequisite'
  | 'study_concept'
  | 'practice_questions'
  | 'reassess_concept'

export interface LearningPathStep {
  stepNumber: number
  kind: LearningPathStepKind
  conceptId: string
  conceptLabel: LocalizedText
  subjectId: SubjectId
  status: LgfConceptStatus
  isTarget: boolean
}

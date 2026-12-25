import type {
  AssessmentEvidenceRecord,
  DifficultyLevel,
  LocalizedText,
  SubjectId,
} from './assessment'

export type LgfConceptStatus =
  | 'strong_evidence'
  | 'developing'
  | 'needs_more_practice'
  | 'not_assessed'

export type EvidenceConfidence = 'none' | 'low' | 'moderate' | 'higher'

export type LgfDataSource = 'sample_demo' | 'session_assessment'

export type PrerequisiteLinkStatus =
  | 'prerequisite_needs_practice'
  | 'prerequisite_developing'
  | 'prerequisite_strong'
  | 'prerequisite_insufficient_evidence'

export interface PrerequisiteInsight {
  prerequisiteId: string
  prerequisiteLabel: LocalizedText
  targetConceptId: string
  targetConceptLabel: LocalizedText
  targetSubjectId: SubjectId
  prerequisiteStatus: LgfConceptStatus | 'external'
  prerequisiteAttempts: number
  prerequisiteAccuracyPercent: number | null
  linkStatus: PrerequisiteLinkStatus
}

export interface ConceptEvidenceProfile {
  conceptId: string
  conceptLabel: LocalizedText
  subjectId: SubjectId
  topicId: string
  topicName: LocalizedText
  status: LgfConceptStatus
  confidence: EvidenceConfidence
  totalAttempts: number
  correctCount: number
  incorrectCount: number
  /** Null whenever evidence is insufficient (0 attempts) so UI never fakes mastery. */
  accuracyPercent: number | null
  hasSufficientEvidence: boolean
  difficultyBreakdown: Record<DifficultyLevel, number>
  prerequisiteConceptIds: string[]
  lastAssessedAt: string | null
  records: AssessmentEvidenceRecord[]
}

export interface LgfRecommendation {
  id: string
  priority: 1 | 2 | 3
  kind: 'revise_prerequisite' | 'practice_concept' | 'gather_more_evidence' | 'reassess_later'
  subjectId: SubjectId
  conceptId: string
  conceptLabel: LocalizedText
  topicName: LocalizedText
  relatedPrerequisiteLabel?: LocalizedText
}

export interface LgfOverviewMetrics {
  totalCatalogConcepts: number
  conceptsAssessed: number
  strongEvidenceCount: number
  developingCount: number
  needsPracticeCount: number
  notAssessedCount: number
  evidenceCoveragePercent: number
  totalEvidenceRecords: number
}

export interface LgfAnalysisResult {
  source: LgfDataSource
  isSampleData: boolean
  minimumEvidenceForGap: number
  minimumEvidenceForStrong: number
  metrics: LgfOverviewMetrics
  concepts: ConceptEvidenceProfile[]
  provisionalGaps: ConceptEvidenceProfile[]
  prerequisiteInsights: PrerequisiteInsight[]
  recommendations: LgfRecommendation[]
  generatedAt: string
}

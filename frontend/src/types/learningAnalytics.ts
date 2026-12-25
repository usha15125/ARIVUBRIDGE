import type { LocalizedText, SubjectId } from './assessment'
import type { LgfConceptStatus, LgfDataSource } from './lgf'

export interface AnalyticsFilterState {
  subject: 'all' | SubjectId
  topic: 'all' | string
  concept: 'all' | string
  period: 'all' | '7d' | '30d'
}

export interface AnalyticsSubjectSummary {
  subjectId: SubjectId
  title: LocalizedText
  totalAttempts: number
  correctCount: number
  incorrectCount: number
  conceptsAssessed: number
  totalConcepts: number
  conceptsNeedingEvidence: number
  evidenceCoveragePercent: number
  accuracyPercent: number | null
}

export interface AnalyticsTrendPoint {
  dateKey: string
  attempts: number
  correct: number
  accuracyPercent: number
}

export interface AnalyticsInsight {
  id: string
  kind:
    | 'most_attempts_subject'
    | 'provisional_gap'
    | 'needs_more_attempts'
    | 'strong_evidence'
    | 'no_data'
  subjectLabel?: LocalizedText
  secondarySubjectLabel?: LocalizedText
  conceptLabel?: LocalizedText
  attempts?: number
}

export interface StudentAnalyticsSnapshot {
  source: LgfDataSource
  isSampleData: boolean
  overview: {
    totalAttempts: number
    conceptsAssessed: number
    totalCatalogConcepts: number
    correctCount: number
    incorrectCount: number
    evidenceCoveragePercent: number
    accuracyPercent: number | null
  }
  statusCounts: Record<LgfConceptStatus, number>
  subjectSummaries: AnalyticsSubjectSummary[]
  trendPoints: AnalyticsTrendPoint[]
  hasMeaningfulTrend: boolean
  insights: AnalyticsInsight[]
  reassessedConceptsCount: number
}

export interface FacultySessionComparisonPoint {
  dateKey: string
  attempts: number
  correct: number
  accuracyPercent: number
}

import type { LocalizedText, SubjectId } from './assessment'
import type { LgfDataSource } from './lgf'

export type AcademicActivityType =
  | 'assessment_completed'
  | 'concept_reassessed'
  | 'practice_completed'
  | 'goal_created'
  | 'goal_completed'

export type MonitorEvidenceSource =
  | 'sample_demo'
  | 'session_assessment'
  | 'local_goal'

export interface AcademicActivityRecord {
  id: string
  type: AcademicActivityType
  subjectId: SubjectId
  conceptId?: string
  conceptLabel?: LocalizedText
  relatedAssessmentId?: string
  timestamp: string
  source: MonitorEvidenceSource
  isCorrect?: boolean
  goalTitle?: string
}

export interface LearningGoal {
  id: string
  title: string
  subjectId: SubjectId
  conceptId?: string
  targetDate: string
  completed: boolean
  createdAt: string
  completedAt?: string
  source: 'local_goal'
}

export type AttentionIndicatorKind =
  | 'repeated_difficulty'
  | 'prerequisite_review'
  | 'insufficient_evidence'
  | 'goal_deadline_approaching'

export interface AttentionIndicator {
  id: string
  kind: AttentionIndicatorKind
  subjectId: SubjectId
  conceptId?: string
  titleText: LocalizedText
  observedKey: 'observedRepeated' | 'observedPrereq' | 'observedSingle' | 'observedDeadline'
  evidenceSummary: string
  reasonKey: 'reasonRepeated' | 'reasonPrereq' | 'reasonSingle' | 'reasonDeadline'
  actionPath: string
  actionLabelKey: 'openAssessment' | 'openGraph' | 'openLgf' | 'openMentor'
}

export interface MonitorRecommendation {
  id: string
  kind:
    | 'revisit_prerequisite'
    | 'practice_concept'
    | 'gather_evidence'
    | 'reassess_after_revision'
    | 'review_goal'
  subjectId: SubjectId
  conceptId?: string
  subjectLabel: LocalizedText
  conceptLabel?: LocalizedText
  reasonKey:
    | 'whyPrereq'
    | 'whyPractice'
    | 'whyEvidence'
    | 'whyReassess'
    | 'whyGoal'
  actionPath: string
  actionLabelKey: 'openAssessment' | 'openGraph' | 'openLgf' | 'openMentor'
}

export interface SubjectMonitorStats {
  subjectId: SubjectId
  title: LocalizedText
  totalAttempts: number
  correctCount: number
  conceptsAssessed: number
  totalConcepts: number
  evidenceCoveragePercent: number
  accuracyPercent: number | null
  reassessedConceptsCount: number
}

export interface DailyActivityCount {
  dateKey: string
  label: string
  count: number
}

export interface WeeklyMonitorSummary {
  hasSufficientData: boolean
  recordedActivities: number
  assessmentsCompleted: number
  conceptsPractised: number
  conceptsNeedingAttention: number
  completedGoals: number
  activeDaysCount: number
  dailyDistribution: DailyActivityCount[]
}

export interface AcademicMonitorSnapshot {
  source: LgfDataSource
  isSampleData: boolean
  overview: {
    totalActivities: number
    assessmentsCompleted: number
    conceptsAssessed: number
    activeGoals: number
    recentActivity: AcademicActivityRecord | null
  }
  timeline: AcademicActivityRecord[]
  subjects: SubjectMonitorStats[]
  weeklySummary: WeeklyMonitorSummary
  attentionIndicators: AttentionIndicator[]
  recommendations: MonitorRecommendation[]
}

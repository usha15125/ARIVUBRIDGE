import type {
  AssessmentEvidenceRecord,
  LocalizedText,
  SubjectId,
} from './assessment'
import type { LgfAnalysisResult, LgfConceptStatus } from './lgf'

export type UserRolePlaceholder = 'student' | 'faculty'

export type FacultySectionId =
  | 'overview'
  | 'analytics'
  | 'heatmap'
  | 'students'
  | 'interventions'
  | 'assessments'
  | 'activity'

export interface FacultyClass {
  id: string
  name: LocalizedText
  programme: LocalizedText
  subjectIds: SubjectId[]
  isFictionalDemo: true
}

export interface FictionalStudentRecord {
  id: string
  code: string
  displayName: string
  classId: string
  programme: LocalizedText
  semester: string
  isFictionalDemo: true
  evidenceRecords: AssessmentEvidenceRecord[]
}

export interface ClassConceptHeatmapRow {
  conceptId: string
  conceptLabel: LocalizedText
  subjectId: SubjectId
  topicId: string
  topicName: LocalizedText
  totalStudents: number
  strongCount: number
  developingCount: number
  needsPracticeCount: number
  notAssessedCount: number
  sufficientEvidenceStudents: number
  insufficientEvidenceStudents: number
  /** Null if zero students have sufficient evidence. */
  aggregateAccuracyPercent: number | null
}

export interface SubjectClassPerformance {
  subjectId: SubjectId
  title: LocalizedText
  studentCountWithEvidence: number
  totalStudents: number
  participationPercent: number
  totalAttempts: number
  conceptsAssessed: number
  totalConcepts: number
  evidenceCoveragePercent: number
  accuracyPercent: number | null
}

export interface TopicClassPerformance {
  topicId: string
  topicName: LocalizedText
  subjectId: SubjectId
  totalAttempts: number
  correctCount: number
  accuracyPercent: number | null
}

export interface FacultyInterventionRecommendation {
  id: string
  subjectId: SubjectId
  conceptId: string
  conceptLabel: LocalizedText
  subjectLabel: LocalizedText
  affectedStudentsCount: number
  totalClassStudents: number
  evidenceSummary: string
  suggestionKey:
    | 'revisitProbability'
    | 'reviewPrerequisite'
    | 'guidedExamples'
    | 'additionalPractice'
  hasPrerequisiteAlert: boolean
  relatedPrerequisiteLabel?: LocalizedText
}

export interface AssessmentOverviewRow {
  questionId: string
  subjectId: SubjectId
  subjectLabel: LocalizedText
  topicId: string
  topicLabel: LocalizedText
  conceptLabel: LocalizedText
  attemptCount: number
  participatingStudents: number
  totalStudents: number
  participationPercent: number
  accuracyPercent: number | null
}

export type FacultyNoteActionType =
  | 'review_concept'
  | 'recommend_practice'
  | 'plan_revision'
  | 'intervention_completed'

export interface FacultyInterventionNote {
  id: string
  classId: string
  subjectId: SubjectId
  actionType: FacultyNoteActionType
  note: string
  completed: boolean
  createdAt: string
  source: 'local_faculty_demo'
}

export interface FacultyStudentSummary {
  student: FictionalStudentRecord
  lgf: LgfAnalysisResult
  totalAttempts: number
  accuracyPercent: number | null
  statusCounts: Record<LgfConceptStatus, number>
  lastActivityAt: string | null
}

export interface FacultyDashboardSnapshot {
  isFictionalDemo: true
  selectedClass: FacultyClass
  overview: {
    totalStudents: number
    participatingStudents: number
    participationPercent: number
    conceptsAssessed: number
    totalConcepts: number
    conceptsRequiringAttention: number
    evidenceCoveragePercent: number
    totalAttempts: number
  }
  hasLongitudinalSessions: boolean
  subjectPerformance: SubjectClassPerformance[]
  topicPerformance: TopicClassPerformance[]
  heatmapRows: ClassConceptHeatmapRow[]
  studentSummaries: FacultyStudentSummary[]
  interventions: FacultyInterventionRecommendation[]
  assessments: AssessmentOverviewRow[]
}

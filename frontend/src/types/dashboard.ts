export type DashboardSectionId =
  | 'overview'
  | 'learning'
  | 'assessment'
  | 'lgf'
  | 'knowledge-graph'
  | 'mentor'
  | 'academic-monitor'
  | 'analytics'
  | 'profile'
  | 'settings'

export interface StudentProfileSummary {
  displayNameKey: 'sampleStudentName'
  programKey: 'sampleProgram'
  yearKey: 'sampleYear'
  institutionKey: 'sampleInstitution'
  learningStatusKey: 'statusReady'
  isSampleProfile: true
}

export interface SubjectProgress {
  id: string
  nameKey: 'dataStructures' | 'discreteMath' | 'operatingSystems' | 'dbms'
  moduleCountCompleted: number
  moduleCountTotal: number
  progressPercent: number
  accent: 'cyan' | 'royal' | 'violet'
}

export interface LgfDimension {
  id: 'conceptClarity' | 'prerequisites' | 'guidedPractice' | 'learningProgress'
  score: number
  levelKey: 'strong' | 'steady' | 'focus'
  accent: 'cyan' | 'violet' | 'royal'
}

export interface LgfSnapshot {
  isSampleData: true
  lastUpdatedKey: 'notYetAssessed'
  dimensions: LgfDimension[]
}

export type ActivityType = 'lesson' | 'assessment' | 'mentor' | 'lgf'

export interface LearningActivityItem {
  id: string
  type: ActivityType
  titleKey:
    | 'activityArrays'
    | 'activityDiagnostic'
    | 'activityMentor'
    | 'activityLgfPreview'
  subjectKey: 'dataStructures' | 'discreteMath' | 'operatingSystems' | 'dbms'
  timeKey: 'timeTwoHours' | 'timeYesterday' | 'timeTwoDays' | 'timeThreeDays'
  statusKey: 'statusCompleted' | 'statusPending' | 'statusPreview'
}

export interface DashboardOverviewData {
  isSampleData: true
  profile: StudentProfileSummary
  metrics: {
    subjectsCount: number
    overallProgressPercent: number
    completedActivities: number
    pendingAssessments: number
  }
  subjects: SubjectProgress[]
  lgf: LgfSnapshot
  recentActivities: LearningActivityItem[]
}

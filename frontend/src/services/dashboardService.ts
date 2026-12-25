import type { DashboardOverviewData } from '../types/dashboard'

/**
 * Demonstration data boundary for the Phase 3 Student Dashboard.
 *
 * Future FastAPI integration point:
 * Replace this synchronous return with an authenticated request to:
 *   GET `${import.meta.env.VITE_API_BASE_URL}/api/v1/student/dashboard`
 */
const SAMPLE_DASHBOARD_DATA: DashboardOverviewData = {
  isSampleData: true,
  profile: {
    displayNameKey: 'sampleStudentName',
    programKey: 'sampleProgram',
    yearKey: 'sampleYear',
    institutionKey: 'sampleInstitution',
    learningStatusKey: 'statusReady',
    isSampleProfile: true,
  },
  metrics: {
    subjectsCount: 4,
    overallProgressPercent: 64,
    completedActivities: 12,
    pendingAssessments: 2,
  },
  subjects: [
    {
      id: 'ds',
      nameKey: 'dataStructures',
      moduleCountCompleted: 5,
      moduleCountTotal: 7,
      progressPercent: 72,
      accent: 'cyan',
    },
    {
      id: 'dm',
      nameKey: 'discreteMath',
      moduleCountCompleted: 4,
      moduleCountTotal: 8,
      progressPercent: 52,
      accent: 'violet',
    },
    {
      id: 'os',
      nameKey: 'operatingSystems',
      moduleCountCompleted: 4,
      moduleCountTotal: 6,
      progressPercent: 68,
      accent: 'royal',
    },
    {
      id: 'dbms',
      nameKey: 'dbms',
      moduleCountCompleted: 3,
      moduleCountTotal: 5,
      progressPercent: 64,
      accent: 'cyan',
    },
  ],
  lgf: {
    isSampleData: true,
    lastUpdatedKey: 'notYetAssessed',
    dimensions: [
      {
        id: 'conceptClarity',
        score: 76,
        levelKey: 'strong',
        accent: 'cyan',
      },
      {
        id: 'prerequisites',
        score: 58,
        levelKey: 'focus',
        accent: 'violet',
      },
      {
        id: 'guidedPractice',
        score: 69,
        levelKey: 'steady',
        accent: 'royal',
      },
      {
        id: 'learningProgress',
        score: 64,
        levelKey: 'steady',
        accent: 'cyan',
      },
    ],
  },
  recentActivities: [
    {
      id: 'act-1',
      type: 'lesson',
      titleKey: 'activityArrays',
      subjectKey: 'dataStructures',
      timeKey: 'timeTwoHours',
      statusKey: 'statusCompleted',
    },
    {
      id: 'act-2',
      type: 'assessment',
      titleKey: 'activityDiagnostic',
      subjectKey: 'discreteMath',
      timeKey: 'timeYesterday',
      statusKey: 'statusPending',
    },
    {
      id: 'act-3',
      type: 'mentor',
      titleKey: 'activityMentor',
      subjectKey: 'operatingSystems',
      timeKey: 'timeTwoDays',
      statusKey: 'statusPreview',
    },
    {
      id: 'act-4',
      type: 'lgf',
      titleKey: 'activityLgfPreview',
      subjectKey: 'dbms',
      timeKey: 'timeThreeDays',
      statusKey: 'statusPreview',
    },
  ],
}

export function getStudentDashboardDemoData(): DashboardOverviewData {
  return SAMPLE_DASHBOARD_DATA
}

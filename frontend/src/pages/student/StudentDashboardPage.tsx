import { lazy, Suspense } from 'react'
import { useParams } from 'react-router-dom'
import { DashboardLayout } from '../../components/dashboard/DashboardLayout'
import { LearningOverview } from '../../components/dashboard/LearningOverview'
import { LgfPreviewCard } from '../../components/dashboard/LgfPreviewCard'
import { QuickActions } from '../../components/dashboard/QuickActions'
import { RecentActivityList } from '../../components/dashboard/RecentActivityList'
import { UpcomingSectionPanel } from '../../components/dashboard/UpcomingSectionPanel'
import { WelcomeBanner } from '../../components/dashboard/WelcomeBanner'
import { RouteLoadingFallback } from '../../components/ui/RouteLoadingFallback'
import { getStudentDashboardDemoData } from '../../services/dashboardService'
import type { DashboardSectionId } from '../../types/dashboard'

const DiagnosticAssessmentPage = lazy(() =>
  import('../assessment/DiagnosticAssessmentPage').then((m) => ({
    default: m.DiagnosticAssessmentPage,
  })),
)
const LearningGapFingerprintPage = lazy(() =>
  import('./LearningGapFingerprintPage').then((m) => ({
    default: m.LearningGapFingerprintPage,
  })),
)
const KnowledgeGraphPage = lazy(() =>
  import('./KnowledgeGraphPage').then((m) => ({
    default: m.KnowledgeGraphPage,
  })),
)
const AIFacultyMentorPage = lazy(() =>
  import('./AIFacultyMentorPage').then((m) => ({
    default: m.AIFacultyMentorPage,
  })),
)
const AcademicMonitorPage = lazy(() =>
  import('./AcademicMonitorPage').then((m) => ({
    default: m.AcademicMonitorPage,
  })),
)
const LearningAnalyticsPage = lazy(() =>
  import('./LearningAnalyticsPage').then((m) => ({
    default: m.LearningAnalyticsPage,
  })),
)
const StudentProfilePage = lazy(() =>
  import('./StudentProfilePage').then((m) => ({
    default: m.StudentProfilePage,
  })),
)

const VALID_SECTIONS: DashboardSectionId[] = [
  'overview',
  'learning',
  'assessment',
  'lgf',
  'knowledge-graph',
  'mentor',
  'academic-monitor',
  'analytics',
  'profile',
  'settings',
]

function resolveSection(rawSection?: string): DashboardSectionId {
  if (rawSection === 'learning-analytics') return 'analytics'
  if (rawSection && VALID_SECTIONS.includes(rawSection as DashboardSectionId)) {
    return rawSection as DashboardSectionId
  }
  return 'overview'
}

export function StudentDashboardPage() {
  const { section, subjectId } = useParams<{
    section?: string
    subjectId?: string
  }>()
  const activeSection = subjectId ? 'assessment' : resolveSection(section)
  const data = getStudentDashboardDemoData()

  return (
    <DashboardLayout activeSection={activeSection}>
      {activeSection === 'overview' ? (
        <>
          <WelcomeBanner profile={data.profile} />

          <LearningOverview metrics={data.metrics} subjects={data.subjects} />

          <div className="grid gap-6 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <LgfPreviewCard lgf={data.lgf} />
            </div>
            <div className="xl:col-span-5">
              <QuickActions />
            </div>
          </div>

          <RecentActivityList activities={data.recentActivities} />
        </>
      ) : (
        <Suspense fallback={<RouteLoadingFallback />}>
          {activeSection === 'assessment' ? (
            <DiagnosticAssessmentPage />
          ) : activeSection === 'lgf' ? (
            <LearningGapFingerprintPage />
          ) : activeSection === 'knowledge-graph' ? (
            <KnowledgeGraphPage />
          ) : activeSection === 'mentor' ? (
            <AIFacultyMentorPage />
          ) : activeSection === 'academic-monitor' ? (
            <AcademicMonitorPage />
          ) : activeSection === 'analytics' ? (
            <LearningAnalyticsPage />
          ) : activeSection === 'profile' ? (
            <StudentProfilePage />
          ) : (
            <UpcomingSectionPanel section={activeSection} />
          )}
        </Suspense>
      )}
    </DashboardLayout>
  )
}

import { lazy, Suspense, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { DashboardLayout } from '../../components/dashboard/DashboardLayout'
import { LearningOverview } from '../../components/dashboard/LearningOverview'
import { LgfPreviewCard } from '../../components/dashboard/LgfPreviewCard'
import { LiveDashboardOverview } from '../../components/dashboard/LiveDashboardOverview'
import { QuickActions } from '../../components/dashboard/QuickActions'
import { RecentActivityList } from '../../components/dashboard/RecentActivityList'
import { UpcomingSectionPanel } from '../../components/dashboard/UpcomingSectionPanel'
import { WelcomeBanner } from '../../components/dashboard/WelcomeBanner'
import { RouteLoadingFallback } from '../../components/ui/RouteLoadingFallback'
import { useAuth } from '../../hooks/useAuth'
import {
  ApiError,
  fetchMyAcademicMonitor,
  fetchMyStudentProfile,
} from '../../services/apiClient'
import { getStudentDashboardDemoData } from '../../services/dashboardService'
import type { ApiAcademicMonitorResponse } from '../../types/academicMonitorApi'
import type { DashboardSectionId } from '../../types/dashboard'
import type { PersistedStudentProfileResponse } from '../../types/profile'

const DiagnosticAssessmentPage = lazy(() =>
  import('../assessment/DiagnosticAssessmentPage').then((m) => ({
    default: m.DiagnosticAssessmentPage,
  })),
)
const MyLearningPage = lazy(() =>
  import('./MyLearningPage').then((m) => ({
    default: m.MyLearningPage,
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
const StudentSettingsPage = lazy(() =>
  import('./StudentSettingsPage').then((m) => ({
    default: m.StudentSettingsPage,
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
  const { isAuthenticated, session, user } = useAuth()
  const accessToken = isAuthenticated ? (session?.access_token ?? null) : null
  const [persistedProfile, setPersistedProfile] =
    useState<PersistedStudentProfileResponse | null>(null)
  const [liveMonitor, setLiveMonitor] =
    useState<ApiAcademicMonitorResponse | null>(null)
  const [monitorLoading, setMonitorLoading] = useState(Boolean(accessToken))
  const [monitorError, setMonitorError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    if (activeSection !== 'overview' || !accessToken) return
    const controller = new AbortController()
    void fetchMyStudentProfile(accessToken, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setPersistedProfile(res)
        }
      })
      .catch(() => {
        // Leave persistedProfile null so UI never fabricates real profile data.
      })
    void fetchMyAcademicMonitor(accessToken, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setLiveMonitor(res)
          setMonitorError(null)
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setLiveMonitor(null)
          setMonitorError(err instanceof ApiError ? err.message : null)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setMonitorLoading(false)
        }
      })
    return () => controller.abort()
  }, [activeSection, accessToken, reloadCount])

  const handleRetryOverview = () => {
    setMonitorLoading(true)
    setMonitorError(null)
    setReloadCount((c) => c + 1)
  }

  return (
    <DashboardLayout activeSection={activeSection}>
      {activeSection === 'overview' ? (
        <>
          <WelcomeBanner
            profile={data.profile}
            persistedProfile={persistedProfile}
            authUser={user}
            liveAssessmentsCount={
              accessToken && liveMonitor
                ? liveMonitor.overview.total_completed_assessments
                : null
            }
          />

          {accessToken ? (
            <LiveDashboardOverview
              monitor={liveMonitor}
              loading={monitorLoading}
              error={monitorError}
              onRetry={handleRetryOverview}
            />
          ) : (
            <>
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
          )}
        </>
      ) : (
        <Suspense fallback={<RouteLoadingFallback />}>
          {activeSection === 'learning' ? (
            <MyLearningPage />
          ) : activeSection === 'assessment' ? (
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
          ) : activeSection === 'settings' ? (
            <StudentSettingsPage />
          ) : (
            <UpcomingSectionPanel section={activeSection} />
          )}
        </Suspense>
      )}
    </DashboardLayout>
  )
}

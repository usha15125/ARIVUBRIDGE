import {
  ArrowLeft,
  BarChart3,
  ClipboardCheck,
  ClipboardList,
  Grid,
  Info,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  ShieldAlert,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState, type ComponentType } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AssessmentOverviewPanel } from '../../components/faculty/AssessmentOverviewPanel'
import { ClassPerformanceCharts } from '../../components/faculty/ClassPerformanceCharts'
import { ClassSelector } from '../../components/faculty/ClassSelector'
import { FacultyActivityPanel } from '../../components/faculty/FacultyActivityPanel'
import { FacultyOverviewCards } from '../../components/faculty/FacultyOverviewCards'
import { InterventionRecommendations } from '../../components/faculty/InterventionRecommendations'
import { LearningGapHeatmap } from '../../components/faculty/LearningGapHeatmap'
import { StudentDetailPanel } from '../../components/faculty/StudentDetailPanel'
import { StudentLearningTable } from '../../components/faculty/StudentLearningTable'
import { BrandLogo } from '../../components/ui/BrandLogo'
import { LanguageSwitcher } from '../../components/ui/LanguageSwitcher'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import { FACULTY_TRANSLATIONS } from '../../i18n/facultyTranslations'
import {
  buildFacultyDashboardSnapshot,
  getFacultyDemoClasses,
  loadFacultyNotes,
  saveFacultyNotes,
} from '../../services/facultyService'
import type { SubjectId } from '../../types/assessment'
import type {
  FacultyInterventionNote,
  FacultySectionId,
} from '../../types/faculty'

const FACULTY_NAV: Array<{
  id: FacultySectionId
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>
}> = [
  { id: 'overview', icon: LayoutDashboard },
  { id: 'analytics', icon: BarChart3 },
  { id: 'heatmap', icon: Grid },
  { id: 'students', icon: Users },
  { id: 'interventions', icon: Lightbulb },
  { id: 'assessments', icon: ClipboardCheck },
  { id: 'activity', icon: ClipboardList },
]

export function FacultyDashboardPage() {
  const { language, t } = useLanguage()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const ft = FACULTY_TRANSLATIONS[language]
  const classes = useMemo(() => getFacultyDemoClasses(), [])

  const handleLogout = async () => {
    setMobileMenuOpen(false)
    await logout()
    navigate('/login', { replace: true })
  }

  const [activeSection, setActiveSection] =
    useState<FacultySectionId>('overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [selectedClassId, setSelectedClassId] = useState(classes[0].id)
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all')
  const [topicFilter, setTopicFilter] = useState<'all' | string>('all')
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null,
  )
  const [notes, setNotes] = useState<FacultyInterventionNote[]>(() =>
    loadFacultyNotes(),
  )

  useEffect(() => {
    if (!mobileMenuOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [mobileMenuOpen])

  const snapshot = useMemo(
    () =>
      buildFacultyDashboardSnapshot(selectedClassId, subjectFilter, topicFilter),
    [selectedClassId, subjectFilter, topicFilter],
  )

  const selectedStudentSummary =
    snapshot.studentSummaries.find((s) => s.student.id === selectedStudentId) ??
    null

  const classNotes = notes.filter((n) => n.classId === selectedClassId)

  const updateNotes = (next: FacultyInterventionNote[]) => {
    setNotes(next)
    saveFacultyNotes(next)
  }

  const handleClassChange = (nextClassId: string) => {
    setSelectedClassId(nextClassId)
    setSubjectFilter('all')
    setTopicFilter('all')
    setSelectedStudentId(null)
  }

  const handleSubjectChange = (nextSubject: 'all' | SubjectId) => {
    setSubjectFilter(nextSubject)
    setTopicFilter('all')
  }

  const renderSidebar = (isDrawer: boolean) => (
    <div className="flex h-full flex-col bg-navy-900 text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-progress-300"
        >
          <BrandLogo tone="light" subtitle={ft.nav.brandSubtitle} />
        </Link>
        {isDrawer && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label={ft.nav.closeMenu}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav
        aria-label={ft.nav.navigationLabel}
        className="flex-1 space-y-1 overflow-y-auto px-3 py-5"
      >
        {FACULTY_NAV.map(({ id, icon: Icon }) => {
          const isActive = activeSection === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setActiveSection(id)
                setMobileMenuOpen(false)
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex w-full cursor-pointer items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300 ${
                isActive
                  ? 'bg-violet-soft-600/30 font-semibold text-white ring-1 ring-inset ring-violet-soft-400/45'
                  : 'font-medium text-slate-300 hover:bg-white/8 hover:text-white'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive
                    ? 'text-progress-300'
                    : 'text-slate-400 group-hover:text-progress-300'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{ft.nav.items[id]}</span>
            </button>
          )
        })}
      </nav>

      <div className="space-y-2.5 border-t border-white/10 p-4">
        <div className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-violet-soft-100">
            <Info className="h-3.5 w-3.5 shrink-0 text-violet-soft-400" aria-hidden="true" />
            <span>{ft.nav.demoRoleTitle}</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
            {ft.nav.demoRoleSubtitle}
          </p>
        </div>

        <Link
          to="/faculty/analytics"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2 rounded-lg border border-progress-300/30 bg-progress-500/12 px-3 py-2 text-xs font-medium text-progress-100 transition-colors hover:bg-progress-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
        >
          <BarChart3 className="h-3.5 w-3.5 text-progress-300" aria-hidden="true" />
          <span>{ft.nav.items.analytics}</span>
        </Link>

        <Link
          to="/dashboard"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-progress-300 transition-colors hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
        >
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{ft.nav.switchToStudent}</span>
        </Link>

        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{ft.nav.backToHome}</span>
        </Link>

        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full cursor-pointer items-center gap-2 rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-100 transition-colors hover:bg-rose-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.common.signOut}</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-68 lg:shrink-0">
        {renderSidebar(false)}
      </aside>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={ft.nav.navigationLabel}
        >
          <button
            type="button"
            aria-label={ft.nav.closeMenu}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 cursor-pointer bg-navy-950/60 backdrop-blur-[2px]"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {renderSidebar(true)}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label={ft.nav.openMenu}
                aria-expanded={mobileMenuOpen}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-navy-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <h1 className="truncate text-lg font-bold tracking-tight text-navy-900 sm:text-xl">
                {ft.nav.items[activeSection]}
              </h1>
              <span className="hidden items-center gap-1 rounded-full border border-violet-soft-100 bg-violet-soft-50 px-2.5 py-0.5 text-xs font-medium text-violet-soft-700 sm:inline-flex">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {ft.header.badge}
              </span>
            </div>

            <LanguageSwitcher variant="surface" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* Welcome Header */}
          <section className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-7">
            <div
              className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-violet-soft-600/24 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-progress-500/14 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative z-10 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-progress-300 ring-1 ring-inset ring-white/15">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {ft.header.badge}
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {ft.header.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {ft.header.subtitle}
              </p>
            </div>
          </section>

          {/* Transparent Demo RBAC Notice */}
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-950"
          >
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
              aria-hidden="true"
            />
            <p>
              <strong className="font-semibold">
                {ft.header.rbacNoticeTitle}:
              </strong>{' '}
              {ft.header.rbacNoticeMessage}
            </p>
          </div>

          <ClassSelector
            classes={classes}
            selectedClassId={selectedClassId}
            subjectFilter={subjectFilter}
            topicFilter={topicFilter}
            totalStudents={snapshot.overview.totalStudents}
            totalAttempts={snapshot.overview.totalAttempts}
            onClassChange={handleClassChange}
            onSubjectChange={handleSubjectChange}
            onTopicChange={setTopicFilter}
          />

          {activeSection === 'overview' && (
            <>
              <FacultyOverviewCards overview={snapshot.overview} />
              <LearningGapHeatmap rows={snapshot.heatmapRows} />
              <InterventionRecommendations
                interventions={snapshot.interventions}
              />
              <ClassPerformanceCharts
                subjectPerformance={snapshot.subjectPerformance}
                topicPerformance={snapshot.topicPerformance}
                hasLongitudinalSessions={snapshot.hasLongitudinalSessions}
              />
            </>
          )}

          {activeSection === 'analytics' && (
            <ClassPerformanceCharts
              subjectPerformance={snapshot.subjectPerformance}
              topicPerformance={snapshot.topicPerformance}
              hasLongitudinalSessions={snapshot.hasLongitudinalSessions}
            />
          )}

          {activeSection === 'heatmap' && (
            <LearningGapHeatmap rows={snapshot.heatmapRows} />
          )}

          {activeSection === 'students' && (
            <div className="space-y-6">
              <StudentLearningTable
                summaries={snapshot.studentSummaries}
                selectedStudentId={selectedStudentId}
                onSelectStudent={setSelectedStudentId}
              />
              {selectedStudentSummary && (
                <StudentDetailPanel
                  summary={selectedStudentSummary}
                  onClose={() => setSelectedStudentId(null)}
                />
              )}
            </div>
          )}

          {activeSection === 'interventions' && (
            <InterventionRecommendations
              interventions={snapshot.interventions}
            />
          )}

          {activeSection === 'assessments' && (
            <AssessmentOverviewPanel rows={snapshot.assessments} />
          )}

          {activeSection === 'activity' && (
            <FacultyActivityPanel
              classId={selectedClassId}
              notes={classNotes}
              onAddNote={(note) => updateNotes([note, ...notes])}
              onToggleComplete={(noteId) =>
                updateNotes(
                  notes.map((n) =>
                    n.id === noteId ? { ...n, completed: !n.completed } : n,
                  ),
                )
              }
              onDeleteNote={(noteId) =>
                updateNotes(notes.filter((n) => n.id !== noteId))
              }
            />
          )}
        </main>
      </div>
    </div>
  )
}

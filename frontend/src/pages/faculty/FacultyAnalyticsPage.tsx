import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  LogOut,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ClassPerformanceCharts } from '../../components/faculty/ClassPerformanceCharts'
import { ClassSelector } from '../../components/faculty/ClassSelector'
import { FacultyOverviewCards } from '../../components/faculty/FacultyOverviewCards'
import { LearningGapHeatmap } from '../../components/faculty/LearningGapHeatmap'
import { AnalyticsExportButton } from '../../components/learning-analytics/AnalyticsExportButton'
import { LearningTrendChart } from '../../components/learning-analytics/LearningTrendChart'
import { BrandLogo } from '../../components/ui/BrandLogo'
import { LanguageSwitcher } from '../../components/ui/LanguageSwitcher'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import { LEARNING_ANALYTICS_TRANSLATIONS } from '../../i18n/learningAnalyticsTranslations'
import { PERSISTENT_FACULTY_CLASSES_TRANSLATIONS } from '../../i18n/persistentFacultyClassesTranslations'
import {
  buildFacultyDashboardSnapshot,
  getFacultyDemoClasses,
} from '../../services/facultyService'
import {
  buildFacultyAggregateCsv,
  buildFacultySessionComparison,
  triggerCsvDownload,
} from '../../services/learningAnalyticsService'
import type { SubjectId } from '../../types/assessment'

export function FacultyAnalyticsPage() {
  const { language, t } = useLanguage()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const lat = LEARNING_ANALYTICS_TRANSLATIONS[language]
  const fct = PERSISTENT_FACULTY_CLASSES_TRANSLATIONS[language]
  const classes = useMemo(() => getFacultyDemoClasses(), [])

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const [selectedClassId, setSelectedClassId] = useState(classes[0].id)
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all')
  const [topicFilter, setTopicFilter] = useState<'all' | string>('all')

  const snapshot = useMemo(
    () =>
      buildFacultyDashboardSnapshot(selectedClassId, subjectFilter, topicFilter),
    [selectedClassId, subjectFilter, topicFilter],
  )

  const sessionPoints = useMemo(
    () =>
      buildFacultySessionComparison(
        selectedClassId,
        subjectFilter,
        topicFilter,
      ),
    [selectedClassId, subjectFilter, topicFilter],
  )

  const handleClassChange = (classId: string) => {
    setSelectedClassId(classId)
    setSubjectFilter('all')
    setTopicFilter('all')
  }

  const handleExport = () => {
    const csv = buildFacultyAggregateCsv(selectedClassId, snapshot.heatmapRows)
    triggerCsvDownload(
      `arivubridge-faculty-aggregate-${selectedClassId}.csv`,
      csv,
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/faculty/dashboard"
              className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              <BrandLogo tone="dark" subtitle={lat.faculty.title} />
            </Link>
            <Link
              to="/faculty/dashboard"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-navy-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lat.faculty.backToFaculty}</span>
            </Link>
          </div>
          <div className="flex items-center gap-2.5">
            <LanguageSwitcher variant="surface" />
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.common.signOut}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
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
              {lat.faculty.badge}
            </span>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-progress-300 ring-1 ring-white/15">
                <BarChart3 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {lat.faculty.title}
              </h1>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {lat.faculty.subtitle}
            </p>
          </div>

          <div className="relative z-10 mt-5 border-t border-white/10 pt-4">
            <AnalyticsExportButton
              note={lat.exportCsv.facultyNote}
              onExport={handleExport}
              disabled={snapshot.heatmapRows.length === 0}
            />
          </div>
        </section>

        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-950"
        >
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <p>{lat.faculty.rbacNotice}</p>
        </div>

        <ClassSelector
          classes={classes}
          selectedClassId={selectedClassId}
          subjectFilter={subjectFilter}
          topicFilter={topicFilter}
          totalStudents={snapshot.overview.totalStudents}
          totalAttempts={snapshot.overview.totalAttempts}
          onClassChange={handleClassChange}
          onSubjectChange={(subj) => {
            setSubjectFilter(subj)
            setTopicFilter('all')
          }}
          onTopicChange={setTopicFilter}
        />

        <FacultyOverviewCards overview={snapshot.overview} />

        <ClassPerformanceCharts
          subjectPerformance={snapshot.subjectPerformance}
          topicPerformance={snapshot.topicPerformance}
          hasLongitudinalSessions={snapshot.hasLongitudinalSessions}
        />

        <LearningGapHeatmap rows={snapshot.heatmapRows} />

        <div className="grid gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <LearningTrendChart
              title={lat.faculty.sessionComparisonTitle}
              subtitle={lat.faculty.sessionComparisonSubtitle}
              emptyMessage={lat.faculty.sessionComparisonEmpty}
              points={sessionPoints}
            />
          </div>

          <section className="flex h-full flex-col rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6 xl:col-span-5">
            <h2 className="text-lg font-bold tracking-tight text-navy-900">
              {lat.faculty.patternsTitle}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {lat.faculty.patternsSubtitle}
            </p>

            {snapshot.interventions.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600">
                {lat.faculty.patternsEmpty}
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {snapshot.interventions.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-lg border border-violet-soft-100 bg-violet-soft-50/50 p-3.5 text-xs"
                  >
                    <p className="font-bold text-navy-900">
                      {item.conceptLabel[language]}
                    </p>
                    <p className="mt-0.5 text-slate-600">
                      {item.affectedStudentsCount}/{item.totalClassStudents}{' '}
                      {lat.faculty.affectedLabel}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-auto flex flex-wrap gap-2 pt-5">
              <Link
                to="/faculty/dashboard"
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-royal-700/20 bg-royal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-royal-700"
              >
                <span>{lat.faculty.openFacultyDashboard}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/faculty/classes"
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
              >
                <span>{fct.pageTitle}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

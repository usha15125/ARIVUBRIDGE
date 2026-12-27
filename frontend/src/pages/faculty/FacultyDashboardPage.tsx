import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  Lightbulb,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FacultyCohortTrendsSection } from '../../components/faculty/FacultyCohortTrendsSection'
import { FacultyInterventionNotesSection } from '../../components/faculty/FacultyInterventionNotesSection'
import { BrandLogo } from '../../components/ui/BrandLogo'
import { LanguageSwitcher } from '../../components/ui/LanguageSwitcher'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import { FACULTY_TRANSLATIONS } from '../../i18n/facultyTranslations'
import { PERSISTENT_FACULTY_TRANSLATIONS } from '../../i18n/persistentFacultyTranslations'
import {
  ApiError,
  fetchFacultyDashboard,
  fetchFacultyStudentDetail,
} from '../../services/apiClient'
import type {
  ApiFacultyConceptStatus,
  ApiFacultyDashboardResponse,
  ApiFacultyStudentDetailResponse,
  ApiFacultySupportInsight,
} from '../../types/facultyApi'

const STATUS_STYLE: Record<ApiFacultyConceptStatus, string> = {
  strong_evidence: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  developing: 'border-progress-100 bg-progress-50 text-progress-800',
  needs_more_practice: 'border-amber-200 bg-amber-50 text-amber-900',
  not_assessed: 'border-slate-200 bg-slate-100 text-slate-600',
}

function formatDate(iso: string, lang: 'en' | 'ta' | 'hi'): string {
  const locale = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function FacultyDashboardPage() {
  const { language, t } = useLanguage()
  const { session, user, logout } = useAuth()
  const navigate = useNavigate()
  const ft = FACULTY_TRANSLATIONS[language]
  const pft = PERSISTENT_FACULTY_TRANSLATIONS[language]

  const accessToken = session?.access_token ?? null

  const [selectedClassId, setSelectedClassId] = useState<string>('')
  const [data, setData] = useState<ApiFacultyDashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  // Authorized student detail state
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null)
  const [studentDetail, setStudentDetail] =
    useState<ApiFacultyStudentDetailResponse | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    void fetchFacultyDashboard(
      accessToken,
      selectedClassId || null,
      controller.signal,
    )
      .then((res) => {
        if (controller.signal.aborted) return
        setData(res)
        setLoadError(null)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setLoadError(err instanceof ApiError ? err.message : pft.loadErrorTitle)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [accessToken, selectedClassId, reloadCount, pft.loadErrorTitle])

  const handleClassChange = (nextClassId: string) => {
    setLoading(true)
    setLoadError(null)
    setSelectedStudentId(null)
    setStudentDetail(null)
    setDetailError(null)
    setSelectedClassId(nextClassId)
  }

  const handleRetry = () => {
    setLoading(true)
    setLoadError(null)
    setReloadCount((c) => c + 1)
  }

  const handleOpenStudentDetail = async (studentId: string) => {
    if (!accessToken || !data) return
    const classIdForLookup =
      selectedClassId || (data.classes.length === 1 ? data.classes[0].id : '')
    if (!classIdForLookup) {
      setDetailError(pft.detailPanel.error)
      return
    }
    setSelectedStudentId(studentId)
    setDetailLoading(true)
    setDetailError(null)
    setStudentDetail(null)
    try {
      const detail = await fetchFacultyStudentDetail(
        accessToken,
        classIdForLookup,
        studentId,
      )
      setStudentDetail(detail)
    } catch (err) {
      setDetailError(err instanceof ApiError ? err.message : pft.detailPanel.error)
    } finally {
      setDetailLoading(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const renderInsightText = (insight: ApiFacultySupportInsight): string => {
    switch (insight.kind) {
      case 'no_classes':
        return pft.insightsSection.noClasses
      case 'no_assessments':
        return pft.insightsSection.noAssessments
      case 'prerequisite_review':
        return pft.insightsSection.prerequisiteReview(
          insight.concept_label?.[language] ?? '',
          insight.prerequisite_label?.[language] ?? '',
          insight.affected_students_count,
        )
      default:
        return pft.insightsSection.conceptExplanation(
          insight.concept_label?.[language] ?? '',
          insight.affected_students_count,
        )
    }
  }

  const canInspectStudent = Boolean(
    selectedClassId || (data && data.classes.length === 1),
  )

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Persistent Deep Navy Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-68 lg:shrink-0">
        <div className="flex h-full flex-col bg-navy-900 text-white">
          <div className="border-b border-white/10 px-5 py-5">
            <Link
              to="/"
              className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-progress-300"
            >
              <BrandLogo tone="light" subtitle={ft.nav.brandSubtitle} />
            </Link>
          </div>

          <div className="flex-1 space-y-3 p-4">
            <div className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-progress-300">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{user?.full_name ?? 'Faculty'}</span>
              </div>
              <p className="mt-1 truncate text-[11px] text-slate-300">
                {user?.email ?? ''}
              </p>
            </div>
            <Link
              to="/faculty/classes"
              className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-progress-100 hover:bg-white/12"
            >
              <BookOpen className="h-3.5 w-3.5 text-progress-300" aria-hidden="true" />
              <span>{pft.classesSection.title}</span>
            </Link>
          </div>

          <div className="space-y-2 border-t border-white/10 p-4">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/8 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ft.nav.backToHome}</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex w-full cursor-pointer items-center gap-2 rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-100 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.common.signOut}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <h1 className="truncate text-lg font-bold tracking-tight text-navy-900 sm:text-xl">
                {ft.header.title}
              </h1>
              <span className="hidden items-center gap-1 rounded-full border border-progress-100 bg-progress-50 px-2.5 py-0.5 text-xs font-medium text-progress-700 sm:inline-flex">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                {pft.liveBadge}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <LanguageSwitcher variant="surface" />
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.common.signOut}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* Welcome Header */}
          <section className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-7">
            <div
              className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-violet-soft-600/24 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative z-10 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-progress-300 ring-1 ring-inset ring-white/15">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {pft.liveBadge}
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {ft.header.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {ft.header.subtitle}
              </p>
            </div>
          </section>

          {/* Authorized Data Notice */}
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-progress-100 bg-progress-50/80 px-4 py-3 text-xs leading-relaxed text-slate-700"
          >
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-progress-700"
              aria-hidden="true"
            />
            <p>
              <strong className="font-semibold text-navy-900">
                {pft.liveBannerTitle}:
              </strong>{' '}
              {pft.liveBannerMessage}
            </p>
          </div>

          {/* Loading */}
          {loading && (
            <div
              role="status"
              className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-14 text-center shadow-[var(--shadow-card)]"
            >
              <Loader2 className="h-7 w-7 animate-spin text-royal-600" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-700">{pft.loadingTitle}</p>
            </div>
          )}

          {/* Error */}
          {!loading && loadError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center"
            >
              <AlertCircle className="mx-auto h-7 w-7 text-rose-600" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-rose-950">
                {pft.loadErrorTitle}
              </h3>
              <p className="mt-1 text-xs text-rose-800">{loadError}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{pft.retryButton}</span>
              </button>
            </div>
          )}

          {/* Live Faculty Dashboard */}
          {!loading && !loadError && data && (
            <>
              {/* Overview KPIs */}
              <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
                  <p className="text-xs font-medium text-slate-500">
                    {pft.overview.assignedClasses}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-navy-900">
                    {data.overview.assigned_classes_count}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
                  <p className="text-xs font-medium text-slate-500">
                    {pft.overview.enrolledStudents}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-navy-900">
                    {data.overview.total_enrolled_students}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
                  <p className="text-xs font-medium text-slate-500">
                    {pft.overview.submittedAssessments}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-navy-900">
                    {data.overview.total_submitted_assessments}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
                  <p className="text-xs font-medium text-slate-500">
                    {pft.overview.conceptsAssessed}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-navy-900">
                    {data.overview.concepts_assessed_count}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
                  <p className="text-xs font-medium text-slate-500">
                    {pft.overview.conceptsNeedingAttention}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-amber-700">
                    {data.overview.concepts_requiring_attention_count}
                  </p>
                </div>
              </section>

              {/* Assigned Classes */}
              <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-royal-600" aria-hidden="true" />
                    <h3 className="text-base font-bold text-navy-900">
                      {pft.classesSection.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to="/faculty/classes"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-royal-600 px-3 text-xs font-semibold text-white hover:bg-royal-700"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{pft.classesSection.title}</span>
                    </Link>
                    {data.classes.length > 0 && (
                      <select
                        aria-label={pft.classesSection.title}
                        value={selectedClassId}
                        onChange={(e) => handleClassChange(e.target.value)}
                        className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-navy-900"
                      >
                        <option value="">{pft.classesSection.allClassesOption}</option>
                        {data.classes.map((cls) => (
                          <option key={cls.id} value={cls.id}>
                            {cls.code} — {cls.name[language]}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {data.classes.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center">
                    <GraduationCap
                      className="mx-auto h-8 w-8 text-slate-400"
                      aria-hidden="true"
                    />
                    <h4 className="mt-2 text-sm font-bold text-navy-900">
                      {pft.classesSection.emptyTitle}
                    </h4>
                    <p className="mx-auto mt-1 max-w-lg text-xs text-slate-600">
                      {pft.classesSection.emptyMessage}
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {data.classes.map((cls) => {
                      const active = selectedClassId === cls.id
                      return (
                        <button
                          key={cls.id}
                          type="button"
                          onClick={() => handleClassChange(active ? '' : cls.id)}
                          className={`cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                            active
                              ? 'border-royal-300 bg-royal-50/70'
                              : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
                          }`}
                        >
                          <p className="text-[11px] font-semibold text-royal-700">
                            {cls.code}
                          </p>
                          <h4 className="mt-0.5 text-sm font-bold text-navy-900">
                            {cls.name[language]}
                          </h4>
                          <p className="text-[11px] text-slate-500">
                            {cls.programme[language]}
                          </p>
                          <p className="mt-3 text-[11px] text-slate-600">
                            {cls.enrolled_students_count}{' '}
                            {pft.classesSection.studentsLabel} ·{' '}
                            {cls.submitted_assessments_count}{' '}
                            {pft.classesSection.assessmentsLabel}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                )}
              </section>

              {/* Subject-Wise Evidence */}
              {data.subject_summaries.length > 0 && (
                <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="h-4 w-4 text-royal-600" aria-hidden="true" />
                    <h3 className="text-base font-bold text-navy-900">
                      {pft.subjectsSection.title}
                    </h3>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {pft.subjectsSection.subtitle}
                  </p>
                  <div className="mt-4 grid gap-4 md:grid-cols-3">
                    {data.subject_summaries.map((subj) => (
                      <article
                        key={subj.subject_id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs"
                      >
                        <h4 className="text-sm font-bold text-navy-900">
                          {subj.title[language]}
                        </h4>
                        <p className="mt-2 text-slate-600">
                          {subj.submitted_assessments}{' '}
                          {pft.subjectsSection.assessmentsLabel} ·{' '}
                          {subj.students_assessed}{' '}
                          {pft.subjectsSection.studentsAssessedLabel}
                        </p>
                        <p className="mt-1 font-semibold text-navy-900">
                          {pft.subjectsSection.accuracyLabel}:{' '}
                          {subj.accuracy_percent === null ? (
                            <span className="font-normal text-slate-500">
                              {pft.subjectsSection.notAssessedYet}
                            </span>
                          ) : (
                            `${subj.accuracy_percent}% (${subj.correct_count}/${subj.total_attempts})`
                          )}
                        </p>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* Support Insights */}
              <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-violet-soft-600" aria-hidden="true" />
                    <h3 className="text-base font-bold text-navy-900">
                      {pft.insightsSection.title}
                    </h3>
                  </div>
                  <span className="rounded-full border border-violet-soft-100 bg-violet-soft-50 px-2.5 py-0.5 text-[10px] font-semibold text-violet-soft-800">
                    {pft.insightsSection.ruleBasedBadge}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {pft.insightsSection.subtitle}
                </p>
                <ul className="mt-4 space-y-2.5">
                  {data.support_insights.map((ins) => (
                    <li
                      key={ins.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-xs leading-relaxed text-slate-700"
                    >
                      {renderInsightText(ins)}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Concept-Level Evidence Matrix */}
              <section className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[var(--shadow-card)]">
                <div className="border-b border-slate-200 p-5">
                  <h3 className="text-base font-bold text-navy-900">
                    {pft.conceptsSection.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {pft.conceptsSection.subtitle}
                  </p>
                </div>
                {data.concept_evidence.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-500">
                    {pft.conceptsSection.emptyText}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                          <th className="px-4 py-3">{pft.conceptsSection.conceptCol}</th>
                          <th className="px-3 py-3 text-center">
                            {pft.conceptsSection.statuses.strong_evidence}
                          </th>
                          <th className="px-3 py-3 text-center">
                            {pft.conceptsSection.statuses.developing}
                          </th>
                          <th className="px-3 py-3 text-center">
                            {pft.conceptsSection.statuses.needs_more_practice}
                          </th>
                          <th className="px-3 py-3 text-center">
                            {pft.conceptsSection.statuses.not_assessed}
                          </th>
                          <th className="px-3 py-3 text-right">
                            {pft.conceptsSection.attemptsCol}
                          </th>
                          <th className="px-4 py-3">{pft.conceptsSection.prereqsCol}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.concept_evidence.map((c) => (
                          <tr key={c.concept_id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3 font-semibold text-navy-900">
                              {c.concept_label[language]}
                            </td>
                            <td className="px-3 py-3 text-center font-medium text-emerald-700">
                              {c.strong_evidence_count}
                            </td>
                            <td className="px-3 py-3 text-center font-medium text-progress-700">
                              {c.developing_count}
                            </td>
                            <td className="px-3 py-3 text-center font-medium text-amber-700">
                              {c.needs_more_practice_count}
                            </td>
                            <td className="px-3 py-3 text-center text-slate-500">
                              {c.not_assessed_count}
                            </td>
                            <td className="px-3 py-3 text-right text-slate-700">
                              {c.total_attempts}
                            </td>
                            <td className="px-4 py-3 text-[11px] text-slate-500">
                              {c.prerequisite_ids.length > 0
                                ? c.prerequisite_ids.join(', ')
                                : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Enrolled Students Table */}
              <section className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[var(--shadow-card)]">
                <div className="border-b border-slate-200 p-5">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-royal-600" aria-hidden="true" />
                    <h3 className="text-base font-bold text-navy-900">
                      {pft.studentsSection.title}
                    </h3>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {pft.studentsSection.subtitle}
                  </p>
                </div>

                {data.students.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-500">
                    {pft.studentsSection.emptyText}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                          <th className="px-4 py-3">{pft.studentsSection.nameCol}</th>
                          <th className="px-3 py-3 text-right">
                            {pft.studentsSection.assessmentsCol}
                          </th>
                          <th className="px-3 py-3 text-right">
                            {pft.studentsSection.accuracyCol}
                          </th>
                          <th className="px-3 py-3">{pft.studentsSection.statusesCol}</th>
                          <th className="px-4 py-3 text-right">
                            {pft.studentsSection.actionCol}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.students.map((stu) => (
                          <tr key={stu.student_id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                              <p className="font-semibold text-navy-900">
                                {stu.full_name}
                              </p>
                              <p className="text-[11px] text-slate-500">{stu.email}</p>
                            </td>
                            <td className="px-3 py-3 text-right text-slate-700">
                              {stu.submitted_assessments_count}
                            </td>
                            <td className="px-3 py-3 text-right font-medium text-slate-700">
                              {stu.accuracy_percent === null
                                ? pft.studentsSection.notAssessedYet
                                : `${stu.accuracy_percent}%`}
                            </td>
                            <td className="px-3 py-3 text-[11px] text-slate-600">
                              <span className="text-emerald-700">
                                S:{stu.strong_evidence_count}
                              </span>{' '}
                              ·{' '}
                              <span className="text-progress-700">
                                D:{stu.developing_count}
                              </span>{' '}
                              ·{' '}
                              <span className="text-amber-700">
                                P:{stu.needs_more_practice_count}
                              </span>{' '}
                              ·{' '}
                              <span className="text-slate-500">
                                N:{stu.not_assessed_count}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                disabled={!canInspectStudent}
                                onClick={() => void handleOpenStudentDetail(stu.student_id)}
                                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-royal-700 hover:bg-royal-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {pft.studentsSection.viewDetailButton}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Authorized Student Detail Panel */}
              {selectedStudentId && (
                <section className="rounded-xl border border-royal-200 bg-white p-5 shadow-[var(--shadow-card)]">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <h3 className="text-base font-bold text-navy-900">
                      {pft.detailPanel.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedStudentId(null)
                        setStudentDetail(null)
                        setDetailError(null)
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{pft.detailPanel.closeButton}</span>
                    </button>
                  </div>

                  {detailLoading && (
                    <p className="py-6 text-center text-xs text-slate-600">
                      {pft.detailPanel.loading}
                    </p>
                  )}
                  {detailError && (
                    <p className="py-4 text-center text-xs text-rose-700">
                      {detailError}
                    </p>
                  )}
                  {!detailLoading && !detailError && studentDetail && (
                    <div className="mt-4 space-y-4 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-3.5">
                        <div>
                          <p className="text-sm font-bold text-navy-900">
                            {studentDetail.full_name}
                          </p>
                          <p className="text-slate-600">{studentDetail.email}</p>
                          {(studentDetail.degree || studentDetail.department) && (
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              {pft.detailPanel.academicInfo}:{' '}
                              {[studentDetail.degree, studentDetail.department, studentDetail.semester]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] text-slate-500">
                            {pft.detailPanel.overallAccuracy}
                          </p>
                          <p className="text-lg font-bold text-navy-900">
                            {studentDetail.overall_accuracy_percent === null
                              ? pft.detailPanel.noDataYet
                              : `${studentDetail.overall_accuracy_percent}%`}
                          </p>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-bold text-navy-900">
                          {pft.detailPanel.recentAssessmentsTitle}
                        </h4>
                        {studentDetail.recent_assessments.length === 0 ? (
                          <p className="mt-1 text-slate-500">
                            {pft.detailPanel.noRecentAssessments}
                          </p>
                        ) : (
                          <ul className="mt-2 space-y-1.5">
                            {studentDetail.recent_assessments.map((a) => (
                              <li
                                key={a.session_id}
                                className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2"
                              >
                                <span className="font-medium text-navy-900">
                                  {a.subject_title[language]}
                                </span>
                                <span className="text-slate-600">
                                  {formatDate(a.submitted_at, language)} ·{' '}
                                  <strong>{a.score_percent}%</strong> (
                                  {a.correct_count}/{a.total_questions})
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div>
                        <h4 className="font-bold text-navy-900">
                          {pft.detailPanel.conceptBreakdownTitle}
                        </h4>
                        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {studentDetail.concepts.map((c) => (
                            <div
                              key={c.concept_id}
                              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2"
                            >
                              <span className="truncate font-medium text-navy-900">
                                {c.concept_label[language]}
                              </span>
                              <span
                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[c.status]}`}
                              >
                                {pft.conceptsSection.statuses[c.status]}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Phase 25: Longitudinal Cohort Analytics */}
              {accessToken && (
                <FacultyCohortTrendsSection
                  key={`trends-${selectedClassId || 'all'}`}
                  accessToken={accessToken}
                  classId={selectedClassId}
                />
              )}

              {/* Phase 25: Private Faculty Intervention Notes */}
              {accessToken && (
                <FacultyInterventionNotesSection
                  key={`notes-${selectedClassId || 'all'}`}
                  accessToken={accessToken}
                  classes={data.classes}
                  selectedClassId={selectedClassId}
                  subjects={data.subject_summaries}
                  students={data.students}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}

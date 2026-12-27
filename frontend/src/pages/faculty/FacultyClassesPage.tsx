import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BrandLogo } from '../../components/ui/BrandLogo'
import { LanguageSwitcher } from '../../components/ui/LanguageSwitcher'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import { FACULTY_TRANSLATIONS } from '../../i18n/facultyTranslations'
import { PERSISTENT_FACULTY_CLASSES_TRANSLATIONS } from '../../i18n/persistentFacultyClassesTranslations'
import {
  ApiError,
  createFacultyClass,
  enrollStudentInClass,
  fetchFacultyClassDetail,
  fetchFacultyClasses,
  fetchFacultySubjects,
  removeStudentFromClass,
} from '../../services/apiClient'
import type {
  ApiFacultyClassDetailResponse,
  ApiFacultyClassSummary,
  ApiFacultySubjectOption,
} from '../../types/facultyApi'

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

export function FacultyClassesPage() {
  const { language, t } = useLanguage()
  const { session, user, logout } = useAuth()
  const navigate = useNavigate()
  const ft = FACULTY_TRANSLATIONS[language]
  const fct = PERSISTENT_FACULTY_CLASSES_TRANSLATIONS[language]

  const accessToken = session?.access_token ?? null

  const [subjects, setSubjects] = useState<ApiFacultySubjectOption[]>([])
  const [classes, setClasses] = useState<ApiFacultyClassSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  // Create class form
  const [className, setClassName] = useState('')
  const [classCode, setClassCode] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [academicYear, setAcademicYear] = useState('2026-27')
  const [semester, setSemester] = useState('1')
  const [creating, setCreating] = useState(false)
  const [createSuccess, setCreateSuccess] = useState<string | null>(null)
  const [createError, setCreateError] = useState<string | null>(null)

  // Selected class & enrollment roster
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null)
  const [classDetail, setClassDetail] =
    useState<ApiFacultyClassDetailResponse | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)

  const [enrollEmail, setEnrollEmail] = useState('')
  const [enrolling, setEnrolling] = useState(false)
  const [enrollSuccess, setEnrollSuccess] = useState<string | null>(null)
  const [enrollError, setEnrollError] = useState<string | null>(null)
  const [removingStudentId, setRemovingStudentId] = useState<string | null>(null)

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    void Promise.all([
      fetchFacultySubjects(accessToken, controller.signal),
      fetchFacultyClasses(accessToken, controller.signal),
    ])
      .then(([subjs, clsList]) => {
        if (controller.signal.aborted) return
        setSubjects(subjs)
        setClasses(clsList)
        setSubjectId((prev) => prev || (subjs[0]?.id ?? ''))
        setLoadError(null)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setLoadError(err instanceof ApiError ? err.message : fct.loadError)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [accessToken, reloadCount, fct.loadError])

  useEffect(() => {
    if (!accessToken || !selectedClassId) return
    const controller = new AbortController()
    void fetchFacultyClassDetail(accessToken, selectedClassId, controller.signal)
      .then((detail) => {
        if (controller.signal.aborted) return
        setClassDetail(detail)
        setDetailError(null)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setDetailError(err instanceof ApiError ? err.message : fct.loadError)
      })
      .finally(() => {
        if (!controller.signal.aborted) setDetailLoading(false)
      })
    return () => controller.abort()
  }, [accessToken, selectedClassId, fct.loadError])

  const handleSelectClass = (id: string) => {
    setEnrollSuccess(null)
    setEnrollError(null)
    setDetailError(null)
    setDetailLoading(true)
    setSelectedClassId(id)
  }

  const handleCreateClass = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!accessToken) return
    setCreateSuccess(null)
    setCreateError(null)

    if (className.trim().length < 2) {
      setCreateError(fct.createSection.validationName)
      return
    }
    if (!subjectId) {
      setCreateError(fct.createSection.validationSubject)
      return
    }
    if (!academicYear.trim()) {
      setCreateError(fct.createSection.validationYear)
      return
    }
    if (!semester.trim()) {
      setCreateError(fct.createSection.validationSemester)
      return
    }

    setCreating(true)
    try {
      const created = await createFacultyClass(accessToken, {
        class_name: className.trim(),
        code: classCode.trim() || null,
        subject_id: subjectId,
        academic_year: academicYear.trim(),
        semester: semester.trim(),
      })
      setClasses((prev) => [...prev, created])
      setClassName('')
      setClassCode('')
      setCreateSuccess(fct.createSection.successMessage)
      handleSelectClass(created.id)
    } catch (err) {
      setCreateError(err instanceof ApiError ? err.message : fct.loadError)
    } finally {
      setCreating(false)
    }
  }

  const handleEnroll = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!accessToken || !selectedClassId) return
    setEnrollSuccess(null)
    setEnrollError(null)

    const email = enrollEmail.trim().toLowerCase()
    if (!email || !email.includes('@') || !email.includes('.')) {
      setEnrollError(fct.rosterSection.validationEmail)
      return
    }

    setEnrolling(true)
    try {
      await enrollStudentInClass(accessToken, selectedClassId, email)
      setEnrollEmail('')
      setEnrollSuccess(fct.rosterSection.enrollSuccess)
      const [updatedDetail, updatedList] = await Promise.all([
        fetchFacultyClassDetail(accessToken, selectedClassId),
        fetchFacultyClasses(accessToken),
      ])
      setClassDetail(updatedDetail)
      setClasses(updatedList)
    } catch (err) {
      setEnrollError(err instanceof ApiError ? err.message : fct.loadError)
    } finally {
      setEnrolling(false)
    }
  }

  const handleRemoveEnrollment = async (studentId: string) => {
    if (!accessToken || !selectedClassId) return
    setEnrollSuccess(null)
    setEnrollError(null)
    setRemovingStudentId(studentId)
    try {
      await removeStudentFromClass(accessToken, selectedClassId, studentId)
      setEnrollSuccess(fct.rosterSection.removeSuccess)
      const [updatedDetail, updatedList] = await Promise.all([
        fetchFacultyClassDetail(accessToken, selectedClassId),
        fetchFacultyClasses(accessToken),
      ])
      setClassDetail(updatedDetail)
      setClasses(updatedList)
    } catch (err) {
      setEnrollError(err instanceof ApiError ? err.message : fct.loadError)
    } finally {
      setRemovingStudentId(null)
    }
  }

  const handleRetry = () => {
    setLoading(true)
    setLoadError(null)
    setReloadCount((c) => c + 1)
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-68 lg:shrink-0">
        <div className="flex h-full flex-col bg-navy-900 text-white">
          <div className="border-b border-white/10 px-5 py-5">
            <Link to="/" className="rounded-lg">
              <BrandLogo tone="light" subtitle={ft.nav.brandSubtitle} />
            </Link>
          </div>
          <div className="flex-1 space-y-2 p-4">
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
              to="/faculty/dashboard"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{fct.backToDashboard}</span>
            </Link>
          </div>
          <div className="border-t border-white/10 p-4">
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
              <Link
                to="/faculty/dashboard"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-navy-900 hover:bg-slate-50 lg:hidden"
                aria-label={fct.backToDashboard}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
              <h1 className="truncate text-lg font-bold tracking-tight text-navy-900 sm:text-xl">
                {fct.pageTitle}
              </h1>
              <span className="hidden items-center gap-1 rounded-full border border-progress-100 bg-progress-50 px-2.5 py-0.5 text-xs font-medium text-progress-700 sm:inline-flex">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                {fct.liveBadge}
              </span>
            </div>
            <LanguageSwitcher variant="surface" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <section className="rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)]">
            <h2 className="text-2xl font-bold tracking-tight">{fct.pageTitle}</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              {fct.pageSubtitle}
            </p>
          </section>

          {loading && (
            <div
              role="status"
              className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-14 shadow-[var(--shadow-card)]"
            >
              <Loader2 className="h-7 w-7 animate-spin text-royal-600" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-700">{fct.loading}</p>
            </div>
          )}

          {!loading && loadError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center"
            >
              <AlertCircle className="mx-auto h-7 w-7 text-rose-600" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-rose-900">{loadError}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{fct.retryButton}</span>
              </button>
            </div>
          )}

          {!loading && !loadError && (
            <>
              {/* Create Class Form */}
              <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
                <div className="flex items-center gap-2">
                  <Plus className="h-4 w-4 text-royal-600" aria-hidden="true" />
                  <div>
                    <h3 className="text-base font-bold text-navy-900">
                      {fct.createSection.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {fct.createSection.subtitle}
                    </p>
                  </div>
                </div>

                {createSuccess && (
                  <div
                    role="status"
                    className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    <span>{createSuccess}</span>
                  </div>
                )}
                {createError && (
                  <div
                    role="alert"
                    className="mt-3 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                    <span>{createError}</span>
                  </div>
                )}

                <form
                  onSubmit={(e) => void handleCreateClass(e)}
                  className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
                >
                  <div className="space-y-1 lg:col-span-2">
                    <label htmlFor="cls-name" className="block text-[11px] font-semibold text-slate-600">
                      {fct.createSection.classNameLabel}
                    </label>
                    <input
                      id="cls-name"
                      type="text"
                      value={className}
                      maxLength={160}
                      onChange={(e) => setClassName(e.target.value)}
                      placeholder={fct.createSection.classNamePlaceholder}
                      className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-navy-900 focus:border-royal-600 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="cls-subject" className="block text-[11px] font-semibold text-slate-600">
                      {fct.createSection.subjectLabel}
                    </label>
                    <select
                      id="cls-subject"
                      value={subjectId}
                      onChange={(e) => setSubjectId(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-navy-900"
                    >
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title[language]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="cls-year" className="block text-[11px] font-semibold text-slate-600">
                      {fct.createSection.academicYearLabel}
                    </label>
                    <input
                      id="cls-year"
                      type="text"
                      value={academicYear}
                      maxLength={32}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      placeholder={fct.createSection.academicYearPlaceholder}
                      className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-navy-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="cls-sem" className="block text-[11px] font-semibold text-slate-600">
                      {fct.createSection.semesterLabel}
                    </label>
                    <input
                      id="cls-sem"
                      type="text"
                      value={semester}
                      maxLength={32}
                      onChange={(e) => setSemester(e.target.value)}
                      placeholder={fct.createSection.semesterPlaceholder}
                      className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-navy-900"
                    />
                  </div>
                  <div className="space-y-1 lg:col-span-2">
                    <label htmlFor="cls-code" className="block text-[11px] font-semibold text-slate-600">
                      {fct.createSection.classCodeLabel}
                    </label>
                    <input
                      id="cls-code"
                      type="text"
                      value={classCode}
                      maxLength={64}
                      onChange={(e) => setClassCode(e.target.value)}
                      placeholder={fct.createSection.classCodePlaceholder}
                      className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-navy-900"
                    />
                  </div>
                  <div className="flex items-end lg:col-span-3">
                    <button
                      type="submit"
                      disabled={creating}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-5 text-xs font-semibold text-white hover:bg-royal-700 disabled:opacity-60"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {creating
                          ? fct.createSection.creatingButton
                          : fct.createSection.submitButton}
                      </span>
                    </button>
                  </div>
                </form>
              </section>

              {/* Classes List + Enrollment Roster */}
              <div className="grid gap-6 xl:grid-cols-12">
                {/* Owned Classes */}
                <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] xl:col-span-5">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-royal-600" aria-hidden="true" />
                    <h3 className="text-base font-bold text-navy-900">
                      {fct.classesList.title}
                    </h3>
                  </div>

                  {classes.length === 0 ? (
                    <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center">
                      <p className="text-sm font-bold text-navy-900">
                        {fct.classesList.emptyTitle}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        {fct.classesList.emptyMessage}
                      </p>
                    </div>
                  ) : (
                    <ul className="mt-4 space-y-2.5">
                      {classes.map((cls) => {
                        const isActive = cls.id === selectedClassId
                        return (
                          <li key={cls.id}>
                            <button
                              type="button"
                              onClick={() => handleSelectClass(cls.id)}
                              className={`w-full cursor-pointer rounded-xl border p-3.5 text-left transition-colors ${
                                isActive
                                  ? 'border-royal-300 bg-royal-50/80'
                                  : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-royal-700">
                                  {cls.code}
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  {cls.enrolled_students_count}{' '}
                                  {fct.classesList.studentsLabel}
                                </span>
                              </div>
                              <p className="mt-1 text-sm font-bold text-navy-900">
                                {cls.name[language]}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-600">
                                {cls.subject_title ? cls.subject_title[language] : cls.programme[language]}
                                {cls.academic_year ? ` · ${fct.classesList.yearLabel}: ${cls.academic_year}` : ''}
                                {cls.semester ? ` · ${fct.classesList.semesterLabel}: ${cls.semester}` : ''}
                              </p>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </section>

                {/* Roster & Enrollment Management */}
                <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] xl:col-span-7">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-royal-600" aria-hidden="true" />
                    <h3 className="text-base font-bold text-navy-900">
                      {fct.rosterSection.title}
                    </h3>
                  </div>

                  {!selectedClassId ? (
                    <p className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center text-xs text-slate-500">
                      {fct.rosterSection.selectPrompt}
                    </p>
                  ) : detailLoading ? (
                    <div className="flex items-center justify-center py-10 text-xs text-slate-600">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin text-royal-600" aria-hidden="true" />
                      <span>{fct.loading}</span>
                    </div>
                  ) : detailError ? (
                    <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-xs text-rose-800">
                      {detailError}
                    </p>
                  ) : classDetail ? (
                    <div className="mt-4 space-y-4">
                      <div className="rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs">
                        <strong className="text-navy-900">
                          {classDetail.class_info.code} — {classDetail.class_info.name[language]}
                        </strong>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {fct.rosterSection.removalNote}
                        </p>
                      </div>

                      {enrollSuccess && (
                        <div
                          role="status"
                          className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900"
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                          <span>{enrollSuccess}</span>
                        </div>
                      )}
                      {enrollError && (
                        <div
                          role="alert"
                          className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900"
                        >
                          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                          <span>{enrollError}</span>
                        </div>
                      )}

                      <form
                        onSubmit={(e) => void handleEnroll(e)}
                        className="flex flex-wrap items-end gap-2"
                      >
                        <div className="min-w-[220px] flex-1 space-y-1">
                          <label htmlFor="enroll-email" className="block text-[11px] font-semibold text-slate-600">
                            {fct.rosterSection.enrollTitle}
                          </label>
                          <input
                            id="enroll-email"
                            type="email"
                            value={enrollEmail}
                            onChange={(e) => setEnrollEmail(e.target.value)}
                            placeholder={fct.rosterSection.emailPlaceholder}
                            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-navy-900 focus:border-royal-600 focus:outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={enrolling}
                          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-royal-600 px-4 text-xs font-semibold text-white hover:bg-royal-700 disabled:opacity-60"
                        >
                          <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {enrolling
                              ? fct.rosterSection.enrollingButton
                              : fct.rosterSection.enrollButton}
                          </span>
                        </button>
                      </form>

                      {classDetail.students.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
                          {fct.rosterSection.emptyStudents}
                        </p>
                      ) : (
                        <ul className="space-y-2">
                          {classDetail.students.map((stu) => (
                            <li
                              key={stu.student_id}
                              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-semibold text-navy-900">
                                  {stu.full_name}
                                </p>
                                <p className="truncate text-[11px] text-slate-500">
                                  {stu.email} · {fct.rosterSection.enrolledLabel}:{' '}
                                  {formatDate(stu.enrolled_at, language)}
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={removingStudentId === stu.student_id}
                                onClick={() => void handleRemoveEnrollment(stu.student_id)}
                                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{fct.rosterSection.removeButton}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : null}
                </section>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}

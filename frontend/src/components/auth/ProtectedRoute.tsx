import { ArrowRight, LogOut, RefreshCw, ShieldAlert, UserPlus } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import type { ApplicationRole } from '../../types/auth'
import { RouteLoadingFallback } from '../ui/RouteLoadingFallback'

interface ProtectedRouteProps {
  allowedRoles: ApplicationRole[]
  children: ReactNode
}

export function ProtectedRoute({
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  const {
    status,
    user,
    role,
    errorCode,
    logout,
    refreshUser,
    completeStudentOnboarding,
  } = useAuth()
  const { t } = useLanguage()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-4xl">
          <RouteLoadingFallback />
          <p className="mt-4 text-center text-sm text-slate-600">
            {t.access.verifyingSession}
          </p>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated' || (status !== 'unauthorized' && status !== 'error' && !user)) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (status === 'unauthorized' || status === 'error') {
    const errorMsg = errorCode
      ? t.authErrors[errorCode]
      : t.authErrors.generic_error
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
        <div
          role="alert"
          className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-7 text-center shadow-[var(--shadow-card)]"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-navy-900">
            {t.access.verificationFailedTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {errorMsg}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {errorCode === 'not_provisioned' && (
              <button
                type="button"
                onClick={() => void completeStudentOnboarding()}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>{t.access.completeStudentSetupButton}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void refreshUser()}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                errorCode === 'not_provisioned'
                  ? 'border border-slate-300 bg-white text-navy-900 hover:bg-slate-50'
                  : 'bg-royal-600 text-white hover:bg-royal-700'
              }`}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>{t.access.retryButton}</span>
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{t.common.signOut}</span>
            </button>
          </div>
        </div>
      </main>
    )
  }

  if (!role || !allowedRoles.includes(role)) {
    const homePath = role === 'faculty' ? '/faculty/dashboard' : '/dashboard'
    const homeLabel =
      role === 'faculty'
        ? t.access.goToFacultyDashboard
        : t.access.goToStudentDashboard

    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
        <div
          role="alert"
          className="w-full max-w-md rounded-xl border border-amber-200 bg-white p-7 text-center shadow-[var(--shadow-card)]"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-navy-900">
            {t.access.deniedTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {t.access.deniedMessage}
          </p>
          {role && (
            <p className="mt-3 inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {t.access.currentRoleLabel}: {t.access.roles[role]}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={homePath}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              <span>{homeLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{t.common.signOut}</span>
            </button>
          </div>
        </div>
      </main>
    )
  }

  return <>{children}</>
}

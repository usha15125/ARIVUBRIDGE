import {
  Activity,
  ArrowLeft,
  BarChart3,
  BookOpen,
  Brain,
  ClipboardCheck,
  GitFork,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Settings,
  ShieldCheck,
  User,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import { DASHBOARD_TRANSLATIONS } from '../../i18n/dashboardTranslations'
import type { DashboardSectionId } from '../../types/dashboard'
import { BrandLogo } from '../ui/BrandLogo'
import { LanguageSwitcher } from '../ui/LanguageSwitcher'

interface DashboardLayoutProps {
  activeSection: DashboardSectionId
  children: ReactNode
}

const NAV_ITEMS: Array<{
  id: DashboardSectionId
  path: string
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>
}> = [
  { id: 'overview', path: '/dashboard', icon: LayoutDashboard },
  { id: 'learning', path: '/dashboard/learning', icon: BookOpen },
  { id: 'assessment', path: '/dashboard/assessment', icon: ClipboardCheck },
  { id: 'lgf', path: '/dashboard/lgf', icon: Brain },
  { id: 'knowledge-graph', path: '/dashboard/knowledge-graph', icon: GitFork },
  { id: 'mentor', path: '/dashboard/mentor', icon: MessageSquareText },
  { id: 'academic-monitor', path: '/dashboard/academic-monitor', icon: Activity },
  { id: 'analytics', path: '/dashboard/learning-analytics', icon: BarChart3 },
  { id: 'profile', path: '/dashboard/profile', icon: User },
  { id: 'settings', path: '/dashboard/settings', icon: Settings },
]

export function DashboardLayout({
  activeSection,
  children,
}: DashboardLayoutProps) {
  const { language, t } = useLanguage()
  const { isAuthenticated, user, role, logout } = useAuth()
  const navigate = useNavigate()
  const dt = DASHBOARD_TRANSLATIONS[language]
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isLiveSession = isAuthenticated && user !== null
  const isLiveBackendSection =
    activeSection === 'overview' ||
    activeSection === 'learning' ||
    activeSection === 'assessment' ||
    activeSection === 'profile' ||
    activeSection === 'settings' ||
    activeSection === 'lgf' ||
    activeSection === 'knowledge-graph' ||
    activeSection === 'mentor' ||
    activeSection === 'academic-monitor' ||
    activeSection === 'analytics'
  const showBanner = !isLiveSession || !isLiveBackendSection

  const handleLogout = async () => {
    setMobileMenuOpen(false)
    await logout()
    navigate('/login', { replace: true })
  }

  useEffect(() => {
    if (!mobileMenuOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileMenuOpen])

  const renderSidebarContent = (isDrawer: boolean) => (
    <div className="flex h-full flex-col bg-navy-900 text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-progress-300"
        >
          <BrandLogo tone="light" subtitle={dt.nav.brandSubtitle} />
        </Link>
        {isDrawer && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label={dt.nav.closeMenu}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav
        aria-label={dt.nav.navigationLabel}
        className="flex-1 space-y-1 overflow-y-auto px-3 py-5"
      >
        {NAV_ITEMS.map(({ id, path, icon: Icon }) => {
          const isActive = activeSection === id
          return (
            <Link
              key={id}
              to={path}
              onClick={() => setMobileMenuOpen(false)}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300 ${
                isActive
                  ? 'bg-royal-600/25 font-semibold text-white ring-1 ring-inset ring-royal-500/45'
                  : 'font-medium text-slate-300 hover:bg-white/8 hover:text-white'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 transition-colors ${
                  isActive
                    ? 'text-progress-300'
                    : 'text-slate-400 group-hover:text-progress-300'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{dt.nav.items[id]}</span>
              {isActive && (
                <span
                  className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-progress-300"
                  aria-hidden="true"
                />
              )}
            </Link>
          )
        })}
      </nav>

      <div className="space-y-3 border-t border-white/10 p-4">
        <div className="rounded-lg border border-white/10 bg-white/5 px-3.5 py-3">
          {isLiveSession ? (
            <>
              <div className="flex items-center gap-2 text-xs font-semibold text-progress-300">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {dt.nav.signedInTitle} ·{' '}
                  {role === 'faculty'
                    ? dt.nav.signedInRoleFaculty
                    : dt.nav.signedInRoleStudent}
                </span>
              </div>
              <p className="mt-1 truncate text-[11px] leading-relaxed text-slate-300">
                {user.email}
              </p>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-xs font-semibold text-progress-300">
                <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{dt.nav.demoModeTitle}</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                {dt.nav.demoModeSubtitle}
              </p>
            </>
          )}
        </div>

        {!isLiveSession && (
          <Link
            to="/faculty/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-violet-soft-100 transition-colors hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
          >
            <Users className="h-3.5 w-3.5 text-violet-soft-400" aria-hidden="true" />
            <span>{dt.nav.facultyDemoView}</span>
          </Link>
        )}

        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{dt.nav.backToHome}</span>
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
      {/* Desktop Persistent Deep Navy Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-68 lg:shrink-0">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile & Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={dt.nav.navigationLabel}>
          <button
            type="button"
            aria-label={dt.nav.closeMenu}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 cursor-pointer bg-navy-950/60 backdrop-blur-[2px]"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Utility Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label={dt.nav.openMenu}
                aria-expanded={mobileMenuOpen}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-navy-900 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold tracking-tight text-navy-900 sm:text-xl">
                  {dt.nav.items[activeSection]}
                </h1>
              </div>

              {isLiveSession ? (
                <span className="hidden items-center gap-1.5 rounded-full border border-progress-100 bg-progress-50 px-2.5 py-0.5 text-xs font-medium text-progress-700 sm:inline-flex">
                  <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                  {dt.topBar.liveAccountBadge}
                </span>
              ) : (
                <span className="hidden items-center gap-1.5 rounded-full border border-violet-soft-100 bg-violet-soft-50 px-2.5 py-0.5 text-xs font-medium text-violet-soft-700 sm:inline-flex">
                  <Info className="h-3 w-3 shrink-0" aria-hidden="true" />
                  {dt.topBar.sampleDataBadge}
                </span>
              )}
            </div>

            <LanguageSwitcher variant="surface" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* Transparent Status Notice: Live Session vs Preview Mode */}
          {showBanner && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-progress-100 bg-progress-50/80 px-4 py-3 text-sm text-slate-700"
            >
              {isLiveSession ? (
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-progress-700"
                  aria-hidden="true"
                />
              ) : (
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-progress-700"
                  aria-hidden="true"
                />
              )}
              <p className="leading-relaxed">
                <strong className="font-semibold text-navy-900">
                  {isLiveSession
                    ? activeSection === 'overview'
                      ? dt.topBar.liveProfileBannerTitle
                      : dt.topBar.previewModuleBannerTitle
                    : dt.topBar.sampleBannerTitle}
                  :
                </strong>{' '}
                {isLiveSession
                  ? activeSection === 'overview'
                    ? dt.topBar.liveProfileBannerMessage
                    : dt.topBar.previewModuleBannerMessage
                  : dt.topBar.sampleBannerMessage}
              </p>
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  )
}

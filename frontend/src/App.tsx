import {
  ArrowRight,
  BookOpen,
  Brain,
  Compass,
  Globe,
  GraduationCap,
  LogIn,
  MessageSquareText,
  Users,
} from 'lucide-react'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { LanguageSwitcher } from './components/ui/LanguageSwitcher'
import { RouteLoadingFallback } from './components/ui/RouteLoadingFallback'
import { AuthProvider } from './context/AuthContext'
import { LanguageProvider } from './context/LanguageContext'
import { useLanguage } from './hooks/useLanguage'
import type { LanguageCode } from './types/auth'

const LoginPage = lazy(() =>
  import('./pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const RegisterPage = lazy(() =>
  import('./pages/auth/RegisterPage').then((m) => ({
    default: m.RegisterPage,
  })),
)
const ForgotPasswordPage = lazy(() =>
  import('./pages/auth/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  })),
)
const ResetPasswordPage = lazy(() =>
  import('./pages/auth/ResetPasswordPage').then((m) => ({
    default: m.ResetPasswordPage,
  })),
)
const StudentDashboardPage = lazy(() =>
  import('./pages/student/StudentDashboardPage').then((m) => ({
    default: m.StudentDashboardPage,
  })),
)
const StudentOnboardingPage = lazy(() =>
  import('./pages/student/StudentOnboardingPage').then((m) => ({
    default: m.StudentOnboardingPage,
  })),
)
const FacultyDashboardPage = lazy(() =>
  import('./pages/faculty/FacultyDashboardPage').then((m) => ({
    default: m.FacultyDashboardPage,
  })),
)
const FacultyClassesPage = lazy(() =>
  import('./pages/faculty/FacultyClassesPage').then((m) => ({
    default: m.FacultyClassesPage,
  })),
)
const FacultyAnalyticsPage = lazy(() =>
  import('./pages/faculty/FacultyAnalyticsPage').then((m) => ({
    default: m.FacultyAnalyticsPage,
  })),
)

const plannedModules = [
  {
    title: 'Multilingual Access',
    description: 'Seamless learning support in English, தமிழ் (Tamil), and हिन्दी (Hindi).',
    icon: Globe,
  },
  {
    title: 'Diagnostic Assessment',
    description: 'Adaptive checks designed to understand how each student learns best.',
    icon: Compass,
  },
  {
    title: 'Learning Gap Fingerprint',
    description: 'Clear visual insights into strengths and possible learning difficulties.',
    icon: Brain,
  },
  {
    title: 'AI Faculty Mentor',
    description: 'Personalised, step-by-step guidance tailored to every learner.',
    icon: MessageSquareText,
  },
  {
    title: 'Student Workspace',
    description: 'A calm, accessible dashboard to track progress and recommended lessons.',
    icon: BookOpen,
  },
  {
    title: 'Faculty Dashboard',
    description: 'Educator tools to monitor class needs and support students early.',
    icon: Users,
  },
]

const WELCOME_NAV_COPY: Record<
  LanguageCode,
  {
    loginButton: string
    registerCta: string
    roleHint: string
  }
> = {
  en: {
    loginButton: 'Login',
    registerCta: 'Get Started / Register',
    roleHint: 'Students and faculty members sign in through the same Login page.',
  },
  ta: {
    loginButton: 'உள்நுழைக',
    registerCta: 'தொடங்குங்கள் / பதிவு செய்க',
    roleHint: 'மாணவர்களும் ஆசிரியர்களும் ஒரே உள்நுழைவுப் பக்கத்தின் மூலம் உள்நுழையலாம்.',
  },
  hi: {
    loginButton: 'लॉग इन',
    registerCta: 'शुरू करें / पंजीकरण करें',
    roleHint: 'छात्र और फ़ैकल्टी एक ही लॉग इन पेज से साइन इन कर सकते हैं।',
  },
}

function WelcomePage() {
  const { language } = useLanguage()
  const navCopy = WELCOME_NAV_COPY[language]

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-slate-50 text-slate-900">
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight text-slate-900">
                ARIVUBRIDGE
              </p>
              <p className="text-xs text-slate-500">
                Team Epistara · GHCI 27 · PS2
              </p>
            </div>
          </div>

          <nav
            aria-label="Primary account navigation"
            className="flex flex-wrap items-center gap-2.5 sm:gap-3"
          >
            <LanguageSwitcher variant="surface" />
            <Link
              to="/login"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{navCopy.loginButton}</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <section className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center rounded-full bg-teal-50 px-3.5 py-1 text-sm font-medium text-teal-700 ring-1 ring-inset ring-teal-200">
            Accessible Learning Platform
          </p>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Bridging Learning Gaps with{' '}
            <span className="text-indigo-600">Personalised AI Support</span>
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-600">
            ARIVUBRIDGE is a multilingual, GenAI-powered learning platform that
            identifies possible learning difficulties using a{' '}
            <span className="font-semibold text-slate-800">
              Learning Gap Fingerprint (LGF)
            </span>{' '}
            and delivers tailored assistance for every student.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:w-auto"
            >
              <span>{navCopy.registerCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/login"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-800 shadow-xs transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:w-auto"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{navCopy.loginButton}</span>
            </Link>
          </div>
          <p className="mt-3 text-xs text-slate-500">{navCopy.roleHint}</p>

          <div
            className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
            aria-label="Supported languages"
          >
            {['English', 'தமிழ் (Tamil)', 'हिन्दी (Hindi)'].map((lang) => (
              <span
                key={lang}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 shadow-xs"
              >
                {lang}
              </span>
            ))}
          </div>
        </section>

        <section className="mt-16" aria-labelledby="modules-heading">
          <h2
            id="modules-heading"
            className="text-center text-sm font-semibold tracking-wider text-slate-500 uppercase"
          >
            Planned Platform Modules
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {plannedModules.map(({ title, description, icon: Icon }) => (
              <article
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-6 text-center text-sm text-slate-500">
          ARIVUBRIDGE · Built by Team Epistara for GHCI 27 (PS2 – Accessible Learning)
        </div>
      </footer>
    </div>
  )
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense
            fallback={
              <div className="min-h-screen bg-slate-50 p-6">
                <div className="mx-auto max-w-4xl">
                  <RouteLoadingFallback />
                </div>
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<WelcomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route
                path="/onboarding"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentOnboardingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/assessment/:subjectId"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/:section"
                element={
                  <ProtectedRoute allowedRoles={['student']}>
                    <StudentDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/faculty/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['faculty']}>
                    <FacultyDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/faculty/classes"
                element={
                  <ProtectedRoute allowedRoles={['faculty']}>
                    <FacultyClassesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/faculty/analytics"
                element={
                  <ProtectedRoute allowedRoles={['faculty']}>
                    <FacultyAnalyticsPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<WelcomePage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  )
}

export default App

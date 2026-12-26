import {
  ArrowLeft,
  Brain,
  Globe,
  MessageSquareText,
  Sparkles,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { BrandLogo } from '../ui/BrandLogo'
import { LanguageSwitcher } from '../ui/LanguageSwitcher'

interface AuthLayoutProps {
  mode: 'login' | 'register' | 'forgot-password' | 'reset-password'
  title: string
  subtitle: string
  children: ReactNode
}

function LgfPreviewVisual() {
  const { t } = useLanguage()

  const sampleBars = [
    { label: t.brandPanel.lgfMetrics.comprehension, value: 82, color: 'bg-progress-500' },
    { label: t.brandPanel.lgfMetrics.recall, value: 68, color: 'bg-violet-soft-400' },
    { label: t.brandPanel.lgfMetrics.confidence, value: 75, color: 'bg-royal-500' },
  ]

  return (
    <div className="rounded-xl border border-white/12 bg-white/6 p-5 backdrop-blur-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">
            {t.brandPanel.lgfCardTitle}
          </p>
          <p className="mt-0.5 text-xs text-slate-300">
            {t.brandPanel.lgfCardSubtitle}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-violet-soft-600/25 px-2.5 py-1 text-[11px] font-medium text-violet-soft-100 ring-1 ring-inset ring-violet-soft-400/35">
          <Sparkles className="h-3 w-3 text-violet-soft-400" aria-hidden="true" />
          {t.brandPanel.lgfTag}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-4">
        {/* Clean abstract geometric fingerprint / skill node graphic */}
        <svg
          viewBox="0 0 96 96"
          className="h-20 w-20 shrink-0"
          aria-hidden="true"
        >
          <circle
            cx="48"
            cy="48"
            r="40"
            fill="none"
            stroke="rgba(148, 163, 184, 0.22)"
            strokeWidth="1"
            strokeDasharray="3 4"
          />
          <circle
            cx="48"
            cy="48"
            r="26"
            fill="none"
            stroke="rgba(103, 232, 249, 0.28)"
            strokeWidth="1"
          />
          <polygon
            points="48,14 78,42 66,78 28,74 18,38"
            fill="rgba(124, 58, 237, 0.18)"
            stroke="rgba(167, 139, 250, 0.78)"
            strokeWidth="1.5"
          />
          <line
            x1="48"
            y1="14"
            x2="48"
            y2="48"
            stroke="rgba(6, 182, 212, 0.55)"
            strokeWidth="1"
          />
          <line
            x1="78"
            y1="42"
            x2="48"
            y2="48"
            stroke="rgba(6, 182, 212, 0.55)"
            strokeWidth="1"
          />
          <line
            x1="66"
            y1="78"
            x2="48"
            y2="48"
            stroke="rgba(6, 182, 212, 0.55)"
            strokeWidth="1"
          />
          <circle cx="48" cy="14" r="3.5" fill="#67e8f9" />
          <circle cx="78" cy="42" r="3.5" fill="#a78bfa" />
          <circle cx="66" cy="78" r="3.5" fill="#3b82f6" />
          <circle cx="28" cy="74" r="3" fill="#67e8f9" />
          <circle cx="18" cy="38" r="3" fill="#a78bfa" />
          <circle cx="48" cy="48" r="4" fill="#ffffff" />
        </svg>

        <div className="min-w-0 flex-1 space-y-2.5">
          {sampleBars.map((bar) => (
            <div key={bar.label}>
              <div className="flex items-center justify-between text-xs">
                <span className="truncate text-slate-200">{bar.label}</span>
                <span className="ml-2 font-medium text-progress-300">
                  {bar.value}%
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full ${bar.color}`}
                  style={{ width: `${bar.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function AuthLayout({ mode, title, subtitle, children }: AuthLayoutProps) {
  const { t } = useLanguage()

  const highlightIcons = [Globe, Brain, MessageSquareText]

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-12">
      {/* Desktop Deep Navy Brand Panel */}
      <aside className="relative hidden overflow-hidden bg-navy-900 px-10 py-10 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:px-14">
        {/* Subtle restrained ambient radial accents */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-violet-soft-600/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-progress-500/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <Link
            to="/"
            className="inline-block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-progress-300"
          >
            <BrandLogo tone="light" subtitle={t.common.brandTagline} />
          </Link>

          <div className="mt-12 max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-soft-600/20 px-3 py-1 text-xs font-medium text-violet-soft-100 ring-1 ring-inset ring-violet-soft-400/30">
              <Sparkles className="h-3.5 w-3.5 text-violet-soft-400" aria-hidden="true" />
              {t.brandPanel.badge}
            </span>
            <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white xl:text-[2.1rem]">
              {t.brandPanel.heading}
            </h1>
            <p className="mt-3.5 text-sm leading-relaxed text-slate-300">
              {t.brandPanel.subheading}
            </p>
          </div>

          <div className="mt-8 max-w-md">
            <LgfPreviewVisual />
          </div>

          <ul className="mt-8 max-w-md space-y-3.5">
            {t.brandPanel.highlights.map((item, idx) => {
              const Icon = highlightIcons[idx] ?? Sparkles
              return (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/8 text-progress-300 ring-1 ring-white/12">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {item.title}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {item.description}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <p className="relative z-10 mt-10 border-t border-white/10 pt-5 text-xs text-slate-400">
          {t.brandPanel.footerNote}
        </p>
      </aside>

      {/* Mobile & Tablet Compact Deep Navy Header */}
      <header className="bg-navy-900 px-5 py-4 text-white sm:px-8 lg:hidden">
        <div className="mx-auto flex max-w-lg flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-progress-300"
          >
            <BrandLogo tone="light" subtitle={t.common.brandTagline} />
          </Link>
          <LanguageSwitcher variant="navy" />
        </div>
      </header>

      {/* Clean Light Form Column */}
      <main className="flex flex-col px-5 py-8 sm:px-8 lg:col-span-7 lg:px-12 lg:py-8">
        {/* Top Utility Bar */}
        <div className="mx-auto flex w-full max-w-lg items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md px-1 py-1 text-sm font-medium text-slate-600 transition-colors hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.common.backToHome}</span>
          </Link>
          <div className="hidden lg:block">
            <LanguageSwitcher variant="surface" />
          </div>
        </div>

        {/* Centered Auth Card */}
        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center py-6 lg:py-8">
          <div className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
            {/* Mode Switcher */}
            <nav
              aria-label={t.common.authNavLabel}
              className="grid grid-cols-2 gap-1 rounded-lg border border-slate-200/80 bg-slate-100 p-1"
            >
              <Link
                to="/login"
                aria-current={mode === 'login' ? 'page' : undefined}
                className={`rounded-md px-3 py-2 text-center text-sm transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                  mode === 'login'
                    ? 'bg-white font-semibold text-navy-900 shadow-xs ring-1 ring-slate-200/80'
                    : 'font-medium text-slate-600 hover:bg-white/60 hover:text-navy-900'
                }`}
              >
                {t.common.signInTab}
              </Link>
              <Link
                to="/register"
                aria-current={mode === 'register' ? 'page' : undefined}
                className={`rounded-md px-3 py-2 text-center text-sm transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                  mode === 'register'
                    ? 'bg-white font-semibold text-navy-900 shadow-xs ring-1 ring-slate-200/80'
                    : 'font-medium text-slate-600 hover:bg-white/60 hover:text-navy-900'
                }`}
              >
                {t.common.registerTab}
              </Link>
            </nav>

            <div className="mt-6">
              <h2 className="text-2xl font-bold tracking-tight text-navy-900">
                {title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {subtitle}
              </p>
            </div>

            <div className="mt-6">{children}</div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500 lg:hidden">
            {t.brandPanel.footerNote}
          </p>
        </div>
      </main>
    </div>
  )
}

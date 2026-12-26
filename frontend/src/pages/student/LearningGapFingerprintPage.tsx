import {
  AlertCircle,
  ArrowRight,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  Info,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ConceptMasteryMap } from '../../components/lgf/ConceptMasteryMap'
import { EvidenceDetails } from '../../components/lgf/EvidenceDetails'
import { LearningGapAnalysis } from '../../components/lgf/LearningGapAnalysis'
import { LearningRecommendations } from '../../components/lgf/LearningRecommendations'
import { LgfHistoryPanel } from '../../components/lgf/LgfHistoryPanel'
import { LgfOverviewCards } from '../../components/lgf/LgfOverviewCards'
import { PrerequisiteGapPanel } from '../../components/lgf/PrerequisiteGapPanel'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import { LGF_TRANSLATIONS } from '../../i18n/lgfTranslations'
import { PERSISTENT_LGF_TRANSLATIONS } from '../../i18n/persistentLgfTranslations'
import {
  fetchMyLgfHistory,
  fetchMyLgfProfile,
  refreshMyLgfSnapshots,
} from '../../services/apiClient'
import { mapApiLgfProfileToAnalysis } from '../../services/lgfApiMapper'
import {
  analyzeLgfEvidence,
  SAMPLE_LGF_EVIDENCE,
} from '../../services/lgfService'
import type { ApiLgfHistoryItem, ApiLgfProfileResponse } from '../../types/lgfApi'

type ViewMode = 'live' | 'sample_demo'

export function LearningGapFingerprintPage() {
  const { language } = useLanguage()
  const { session, isAuthenticated } = useAuth()
  const lt = LGF_TRANSLATIONS[language]
  const plt = PERSISTENT_LGF_TRANSLATIONS[language]

  const accessToken = isAuthenticated ? (session?.access_token ?? null) : null
  const [viewMode, setViewMode] = useState<ViewMode>(
    accessToken ? 'live' : 'sample_demo',
  )
  const [liveProfile, setLiveProfile] = useState<ApiLgfProfileResponse | null>(
    null,
  )
  const [historyItems, setHistoryItems] = useState<ApiLgfHistoryItem[]>([])
  const [loading, setLoading] = useState(Boolean(accessToken))
  const [loadError, setLoadError] = useState(false)
  const [reloadCount, setReloadCount] = useState(0)

  const [isRefreshing, setIsRefreshing] = useState(false)
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null)
  const [refreshError, setRefreshError] = useState(false)

  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    void Promise.all([
      fetchMyLgfProfile(accessToken, controller.signal),
      fetchMyLgfHistory(accessToken, undefined, controller.signal),
    ])
      .then(([profileRes, historyRes]) => {
        if (controller.signal.aborted) return
        setLiveProfile(profileRes)
        setHistoryItems(historyRes)
        setLoadError(false)
        setViewMode('live')
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoadError(true)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [accessToken, reloadCount])

  const handleRetryLoad = () => {
    setLoading(true)
    setLoadError(false)
    setRefreshMessage(null)
    setRefreshError(false)
    setReloadCount((c) => c + 1)
  }

  const handleRefreshSnapshots = async () => {
    if (!accessToken || isRefreshing) return
    setIsRefreshing(true)
    setRefreshMessage(null)
    setRefreshError(false)
    try {
      const refreshed = await refreshMyLgfSnapshots(accessToken)
      setLiveProfile(refreshed.profile)
      const updatedHistory = await fetchMyLgfHistory(accessToken)
      setHistoryItems(updatedHistory)
      setRefreshMessage(
        `${plt.refreshSuccessPrefix} ${refreshed.snapshots_created} ${plt.refreshSuccessCreated}, ${refreshed.snapshots_skipped} ${plt.refreshSuccessSkipped}.`,
      )
    } catch {
      setRefreshError(true)
    } finally {
      setIsRefreshing(false)
    }
  }

  const sampleAnalysis = useMemo(
    () => analyzeLgfEvidence(SAMPLE_LGF_EVIDENCE, 'sample_demo'),
    [],
  )

  const activeMode: ViewMode = accessToken ? viewMode : 'sample_demo'
  const isLiveLoading = Boolean(accessToken) && loading

  const activeAnalysis = useMemo(() => {
    if (activeMode === 'sample_demo') {
      return sampleAnalysis
    }
    if (!liveProfile) return null
    return mapApiLgfProfileToAnalysis(liveProfile)
  }, [activeMode, liveProfile, sampleAnalysis])

  return (
    <div className="space-y-6">
      {/* Deep Navy LGF Hero Banner */}
      <section className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-7">
        <div
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-violet-soft-600/24 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-progress-500/16 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-soft-600/25 px-3 py-1 text-xs font-medium text-violet-soft-100 ring-1 ring-inset ring-violet-soft-400/35">
              <Sparkles
                className="h-3.5 w-3.5 text-violet-soft-400"
                aria-hidden="true"
              />
              {lt.header.badge}
            </span>

            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-progress-300 ring-1 ring-white/15">
                <Brain className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {lt.header.title}
              </h2>
            </div>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              {lt.header.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
            {accessToken && activeMode === 'live' && (
              <button
                type="button"
                disabled={isRefreshing || isLiveLoading}
                onClick={() => void handleRefreshSnapshots()}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300 disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>
                  {isRefreshing ? plt.refreshingButton : plt.refreshButton}
                </span>
              </button>
            )}

            <Link
              to="/dashboard/assessment"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-royal-700/20 bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-button)] transition-all duration-200 hover:-translate-y-px hover:bg-royal-700 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
            >
              <span>{lt.header.takeAssessmentButton}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Source Switcher (strictly separates live student evidence from demo preview) */}
        {accessToken && (
          <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              {activeMode === 'live' ? (
                <button
                  type="button"
                  onClick={() => setViewMode('sample_demo')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/20 bg-white/8 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
                >
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{plt.samplePreviewToggle}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setViewMode('live')}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{plt.backToLiveButton}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Refresh Feedback */}
      {refreshMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-progress-100 bg-progress-50 px-4 py-3 text-xs font-medium text-navy-900"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-progress-700"
            aria-hidden="true"
          />
          <span>{refreshMessage}</span>
        </div>
      )}
      {refreshError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <span>{plt.refreshErrorMessage}</span>
        </div>
      )}

      {/* Live Loading State */}
      {activeMode === 'live' && isLiveLoading && (
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white py-14 text-center shadow-[var(--shadow-card)]"
        >
          <Loader2
            className="h-7 w-7 animate-spin text-royal-600"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-slate-700">
            {plt.loadingTitle}
          </p>
        </div>
      )}

      {/* Live Error State */}
      {activeMode === 'live' && !isLiveLoading && loadError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center"
        >
          <AlertCircle
            className="mx-auto h-7 w-7 text-rose-600"
            aria-hidden="true"
          />
          <h3 className="mt-3 text-base font-bold text-rose-950">
            {plt.loadErrorTitle}
          </h3>
          <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-rose-900">
            {plt.loadErrorMessage}
          </p>
          <button
            type="button"
            onClick={handleRetryLoad}
            className="mt-4 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{plt.retryButton}</span>
          </button>
        </div>
      )}

      {/* Honest Empty State for New Students (never shows sample scores as real!) */}
      {activeMode === 'live' &&
        !isLiveLoading &&
        !loadError &&
        liveProfile &&
        !liveProfile.has_real_evidence && (
          <section className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-[var(--shadow-card)]">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
              <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-navy-900">
              {plt.emptyTitle}
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
              {plt.emptyMessage}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/dashboard/assessment"
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
              >
                <span>{plt.emptyActionButton}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => setViewMode('sample_demo')}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
              >
                <span>{plt.samplePreviewToggle}</span>
              </button>
            </div>
          </section>
        )}

      {/* Main Analysis Visualizations (Live Evidence OR Explicitly Labelled Demo Preview) */}
      {activeAnalysis &&
        (activeMode === 'sample_demo' ||
          (!isLiveLoading && !loadError && liveProfile?.has_real_evidence)) && (
          <>
            {/* Transparent Data Source & Methodology Notices */}
            <div
              role="status"
              className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm text-slate-700 ${
                activeAnalysis.isSampleData
                  ? 'border-violet-soft-100 bg-violet-soft-50/80'
                  : 'border-progress-100 bg-progress-50/80'
              }`}
            >
              {activeAnalysis.isSampleData ? (
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-violet-soft-600"
                  aria-hidden="true"
                />
              ) : (
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-progress-700"
                  aria-hidden="true"
                />
              )}
              <div className="space-y-1 text-xs leading-relaxed">
                <p>
                  <strong className="font-semibold text-navy-900">
                    {activeAnalysis.isSampleData
                      ? lt.header.sampleNoticeTitle
                      : plt.liveNoticeTitle}
                    :
                  </strong>{' '}
                  {activeAnalysis.isSampleData
                    ? lt.header.sampleNoticeMessage
                    : plt.liveNoticeMessage}
                </p>
                <p className="text-slate-600">{lt.header.methodologyNote}</p>
              </div>
            </div>

            {/* A. Learning Fingerprint Overview */}
            <LgfOverviewCards metrics={activeAnalysis.metrics} />

            {/* B. Concept Mastery Map */}
            <ConceptMasteryMap concepts={activeAnalysis.concepts} />

            {/* C. Learning Gap Analysis */}
            <LearningGapAnalysis gaps={activeAnalysis.provisionalGaps} />

            {/* D & E. Prerequisite Explanations + Personalised Recommendations */}
            <div className="grid gap-6 xl:grid-cols-12">
              <div className="xl:col-span-7">
                <PrerequisiteGapPanel
                  insights={activeAnalysis.prerequisiteInsights}
                />
              </div>
              <div className="xl:col-span-5">
                <LearningRecommendations
                  recommendations={activeAnalysis.recommendations}
                />
              </div>
            </div>

            {/* F. Snapshot History (live persisted snapshots only) */}
            {activeMode === 'live' && <LgfHistoryPanel items={historyItems} />}

            {/* G. Expandable Evidence Details */}
            <EvidenceDetails concepts={activeAnalysis.concepts} />
          </>
        )}
    </div>
  )
}

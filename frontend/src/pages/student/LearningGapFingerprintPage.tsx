import { ArrowRight, Brain, Info, RotateCcw, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ConceptMasteryMap } from '../../components/lgf/ConceptMasteryMap'
import { EvidenceDetails } from '../../components/lgf/EvidenceDetails'
import { LearningGapAnalysis } from '../../components/lgf/LearningGapAnalysis'
import { LearningRecommendations } from '../../components/lgf/LearningRecommendations'
import { LgfOverviewCards } from '../../components/lgf/LgfOverviewCards'
import { PrerequisiteGapPanel } from '../../components/lgf/PrerequisiteGapPanel'
import { useLanguage } from '../../hooks/useLanguage'
import { LGF_TRANSLATIONS } from '../../i18n/lgfTranslations'
import {
  analyzeLgfEvidence,
  clearSessionAssessmentEvidence,
  loadSessionAssessmentEvidence,
  SAMPLE_LGF_EVIDENCE,
} from '../../services/lgfService'
import type { LgfDataSource } from '../../types/lgf'

export function LearningGapFingerprintPage() {
  const { language } = useLanguage()
  const lt = LGF_TRANSLATIONS[language]

  const [sessionRecords, setSessionRecords] = useState(() =>
    loadSessionAssessmentEvidence(),
  )
  const hasSessionData = sessionRecords.length > 0
  const [selectedSource, setSelectedSource] = useState<LgfDataSource>(
    hasSessionData ? 'session_assessment' : 'sample_demo',
  )

  const effectiveSource: LgfDataSource =
    selectedSource === 'session_assessment' && hasSessionData
      ? 'session_assessment'
      : 'sample_demo'

  const analysis = useMemo(
    () =>
      analyzeLgfEvidence(
        effectiveSource === 'session_assessment'
          ? sessionRecords
          : SAMPLE_LGF_EVIDENCE,
        effectiveSource,
      ),
    [effectiveSource, sessionRecords],
  )

  const handleClearSession = () => {
    clearSessionAssessmentEvidence()
    setSessionRecords([])
    setSelectedSource('sample_demo')
  }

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
            <Link
              to="/dashboard/assessment"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-royal-700/20 bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-button)] transition-all duration-200 hover:-translate-y-px hover:bg-royal-700 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
            >
              <span>{lt.header.takeAssessmentButton}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Explicit Evidence Source Switcher (never mixes sources silently) */}
        <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-300">
              {lt.header.sourceLabel}:
            </span>
            <div
              className="inline-flex rounded-lg bg-white/10 p-1 ring-1 ring-white/15"
              role="group"
              aria-label={lt.header.sourceLabel}
            >
              <button
                type="button"
                onClick={() => setSelectedSource('sample_demo')}
                aria-pressed={effectiveSource === 'sample_demo'}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300 ${
                  effectiveSource === 'sample_demo'
                    ? 'bg-white text-navy-900'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {lt.header.sourceSample}
              </button>
              {hasSessionData && (
                <button
                  type="button"
                  onClick={() => setSelectedSource('session_assessment')}
                  aria-pressed={effectiveSource === 'session_assessment'}
                  className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300 ${
                    effectiveSource === 'session_assessment'
                      ? 'bg-white text-navy-900'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {lt.header.sourceSession} ({sessionRecords.length})
                </button>
              )}
            </div>
          </div>

          {hasSessionData && (
            <button
              type="button"
              onClick={handleClearSession}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/20 bg-white/8 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lt.header.clearSessionButton}</span>
            </button>
          )}
        </div>
      </section>

      {/* Transparent Data Source & Methodology Notices */}
      <div
        role="status"
        className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm text-slate-700 ${
          analysis.isSampleData
            ? 'border-violet-soft-100 bg-violet-soft-50/80'
            : 'border-progress-100 bg-progress-50/80'
        }`}
      >
        <Info
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            analysis.isSampleData
              ? 'text-violet-soft-600'
              : 'text-progress-700'
          }`}
          aria-hidden="true"
        />
        <div className="space-y-1 text-xs leading-relaxed">
          <p>
            <strong className="font-semibold text-navy-900">
              {analysis.isSampleData
                ? lt.header.sampleNoticeTitle
                : lt.header.sessionNoticeTitle}
              :
            </strong>{' '}
            {analysis.isSampleData
              ? lt.header.sampleNoticeMessage
              : lt.header.sessionNoticeMessage}
          </p>
          <p className="text-slate-600">{lt.header.methodologyNote}</p>
        </div>
      </div>

      {/* A. Learning Fingerprint Overview */}
      <LgfOverviewCards metrics={analysis.metrics} />

      {/* B. Concept Mastery Map */}
      <ConceptMasteryMap concepts={analysis.concepts} />

      {/* C. Learning Gap Analysis */}
      <LearningGapAnalysis gaps={analysis.provisionalGaps} />

      {/* D & E. Prerequisite Explanations + Personalised Recommendations */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <PrerequisiteGapPanel insights={analysis.prerequisiteInsights} />
        </div>
        <div className="xl:col-span-5">
          <LearningRecommendations recommendations={analysis.recommendations} />
        </div>
      </div>

      {/* F. Expandable Evidence Details */}
      <EvidenceDetails concepts={analysis.concepts} />
    </div>
  )
}

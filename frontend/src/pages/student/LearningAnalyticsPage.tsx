import { BarChart3, Info, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AnalyticsExportButton } from '../../components/learning-analytics/AnalyticsExportButton'
import { AnalyticsFilters } from '../../components/learning-analytics/AnalyticsFilters'
import { AnalyticsInsights } from '../../components/learning-analytics/AnalyticsInsights'
import { AnalyticsOverviewCards } from '../../components/learning-analytics/AnalyticsOverviewCards'
import { ConceptPerformanceTable } from '../../components/learning-analytics/ConceptPerformanceTable'
import { LearningTrendChart } from '../../components/learning-analytics/LearningTrendChart'
import { LgfDistributionChart } from '../../components/learning-analytics/LgfDistributionChart'
import { SubjectPerformanceCharts } from '../../components/learning-analytics/SubjectPerformanceCharts'
import { useLanguage } from '../../hooks/useLanguage'
import { LEARNING_ANALYTICS_TRANSLATIONS } from '../../i18n/learningAnalyticsTranslations'
import {
  buildStudentAnalyticsCsv,
  buildStudentAnalyticsSnapshot,
  filterEvidenceRecords,
  triggerCsvDownload,
} from '../../services/learningAnalyticsService'
import {
  analyzeLgfEvidence,
  loadSessionAssessmentEvidence,
  SAMPLE_LGF_EVIDENCE,
} from '../../services/lgfService'
import type { AnalyticsFilterState } from '../../types/learningAnalytics'
import type { LgfDataSource } from '../../types/lgf'

const DEFAULT_FILTERS: AnalyticsFilterState = {
  subject: 'all',
  topic: 'all',
  concept: 'all',
  period: 'all',
}

export function LearningAnalyticsPage() {
  const { language } = useLanguage()
  const lat = LEARNING_ANALYTICS_TRANSLATIONS[language]

  const sessionRecords = useMemo(() => loadSessionAssessmentEvidence(), [])
  const [selectedSource, setSelectedSource] = useState<LgfDataSource>(
    sessionRecords.length > 0 ? 'session_assessment' : 'sample_demo',
  )
  const [filters, setFilters] = useState<AnalyticsFilterState>(DEFAULT_FILTERS)

  const rawRecords =
    selectedSource === 'session_assessment'
      ? sessionRecords
      : SAMPLE_LGF_EVIDENCE

  const snapshot = useMemo(
    () => buildStudentAnalyticsSnapshot(rawRecords, selectedSource, filters),
    [rawRecords, selectedSource, filters],
  )

  const filteredConcepts = useMemo(() => {
    const filteredRecords = filterEvidenceRecords(rawRecords, filters)
    const lgf = analyzeLgfEvidence(filteredRecords, selectedSource)
    return lgf.concepts.filter((c) => {
      if (filters.subject !== 'all' && c.subjectId !== filters.subject) {
        return false
      }
      if (filters.topic !== 'all' && c.topicId !== filters.topic) return false
      if (filters.concept !== 'all' && c.conceptId !== filters.concept) {
        return false
      }
      return true
    })
  }, [rawRecords, selectedSource, filters])

  const handleExport = () => {
    const csv = buildStudentAnalyticsCsv(filteredConcepts, selectedSource)
    const suffix =
      selectedSource === 'sample_demo' ? 'sample-demo' : 'session-evidence'
    triggerCsvDownload(`arivubridge-student-analytics-${suffix}.csv`, csv)
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-xl bg-navy-900 p-6 text-white shadow-[var(--shadow-card)] sm:p-7">
        <div
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-violet-soft-600/24 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-progress-500/16 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-soft-600/25 px-3 py-1 text-xs font-medium text-violet-soft-100 ring-1 ring-inset ring-violet-soft-400/35">
            <Sparkles
              className="h-3.5 w-3.5 text-violet-soft-400"
              aria-hidden="true"
            />
            {lat.student.badge}
          </span>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-progress-300 ring-1 ring-white/15">
              <BarChart3 className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {lat.student.title}
            </h2>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
            {lat.student.subtitle}
          </p>
        </div>

        <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-300">
              {lat.student.sourceLabel}:
            </span>
            <div
              className="inline-flex rounded-lg bg-white/10 p-1 ring-1 ring-white/15"
              role="group"
              aria-label={lat.student.sourceLabel}
            >
              <button
                type="button"
                onClick={() => setSelectedSource('sample_demo')}
                aria-pressed={selectedSource === 'sample_demo'}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300 ${
                  selectedSource === 'sample_demo'
                    ? 'bg-white text-navy-900'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {lat.student.sourceSample}
              </button>
              <button
                type="button"
                onClick={() => setSelectedSource('session_assessment')}
                aria-pressed={selectedSource === 'session_assessment'}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-progress-300 ${
                  selectedSource === 'session_assessment'
                    ? 'bg-white text-navy-900'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                {lat.student.sourceSession} ({sessionRecords.length})
              </button>
            </div>
          </div>

          <AnalyticsExportButton
            note={lat.exportCsv.studentNote}
            onExport={handleExport}
            disabled={filteredConcepts.length === 0}
          />
        </div>
      </section>

      {/* Transparent Data Source Notice */}
      <div
        role="status"
        className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-relaxed text-slate-700 ${
          snapshot.isSampleData
            ? 'border-violet-soft-100 bg-violet-soft-50/80'
            : 'border-progress-100 bg-progress-50/80'
        }`}
      >
        <Info
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            snapshot.isSampleData ? 'text-violet-soft-600' : 'text-progress-700'
          }`}
          aria-hidden="true"
        />
        <p>
          {snapshot.isSampleData
            ? lat.student.sampleNotice
            : sessionRecords.length === 0
              ? lat.student.emptySessionNotice
              : lat.student.sessionNotice}
        </p>
      </div>

      <AnalyticsFilters
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      <AnalyticsOverviewCards overview={snapshot.overview} />

      <SubjectPerformanceCharts summaries={snapshot.subjectSummaries} />

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <LearningTrendChart
            points={snapshot.trendPoints}
            reassessedCount={snapshot.reassessedConceptsCount}
          />
        </div>
        <div className="xl:col-span-5">
          <LgfDistributionChart statusCounts={snapshot.statusCounts} />
        </div>
      </div>

      <AnalyticsInsights insights={snapshot.insights} />

      <ConceptPerformanceTable concepts={filteredConcepts} />
    </div>
  )
}

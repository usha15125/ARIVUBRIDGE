import { AlertCircle, Loader2, RefreshCw, TrendingUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { FACULTY_PHASE25_TRANSLATIONS } from '../../i18n/persistentFacultyPhase25Translations'
import { ApiError, fetchFacultyCohortTrends } from '../../services/apiClient'
import type { ApiFacultyCohortTrendsResponse } from '../../types/facultyApi'

interface FacultyCohortTrendsSectionProps {
  accessToken: string
  classId: string
}

function formatDate(iso: string, lang: 'en' | 'ta' | 'hi'): string {
  const locale = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
  }).format(d)
}

export function FacultyCohortTrendsSection({
  accessToken,
  classId,
}: FacultyCohortTrendsSectionProps) {
  const { language } = useLanguage()
  const t = FACULTY_PHASE25_TRANSLATIONS[language].trends

  const [data, setData] = useState<ApiFacultyCohortTrendsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    void fetchFacultyCohortTrends(accessToken, classId || null, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return
        setData(res)
        setError(null)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setError(err instanceof ApiError ? err.message : t.error)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [accessToken, classId, reloadCount, t.error])

  const handleRetry = () => {
    setLoading(true)
    setError(null)
    setReloadCount((c) => c + 1)
  }

  return (
    <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-royal-600" aria-hidden="true" />
          <h3 className="text-base font-bold text-navy-900">{t.title}</h3>
        </div>
        <span className="rounded-full border border-progress-100 bg-progress-50 px-2.5 py-0.5 text-[10px] font-semibold text-progress-800">
          {t.observedBadge}
        </span>
      </div>
      <p className="mt-0.5 text-xs text-slate-500">{t.subtitle}</p>

      {loading && (
        <div className="flex items-center justify-center py-10 text-xs text-slate-600">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-royal-600" aria-hidden="true" />
          <span>{t.loading}</span>
        </div>
      )}

      {!loading && error && (
        <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-center text-xs">
          <AlertCircle className="mx-auto h-5 w-5 text-rose-600" aria-hidden="true" />
          <p className="mt-1 font-medium text-rose-900">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-royal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-royal-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.retry}</span>
          </button>
        </div>
      )}

      {!loading && !error && data && (
        <div className="mt-4 space-y-5">
          {/* Quick Metrics */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs">
              <p className="text-slate-500">{t.distinctDatesLabel}</p>
              <p className="mt-1 text-lg font-bold text-navy-900">
                {data.distinct_dates_count}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs">
              <p className="text-slate-500">{t.activityLabel}</p>
              <p className="mt-1 text-lg font-bold text-navy-900">
                {data.total_submitted_assessments}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs">
              <p className="text-slate-500">{t.overallAccuracyLabel}</p>
              <p className="mt-1 text-lg font-bold text-navy-900">
                {data.overall_accuracy_percent === null
                  ? t.noDataYet
                  : `${data.overall_accuracy_percent}%`}
              </p>
            </div>
          </div>

          {!data.has_sufficient_data ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center">
              <p className="text-sm font-semibold text-navy-900">{t.insufficientTitle}</p>
              <p className="mx-auto mt-1 max-w-lg text-xs leading-relaxed text-slate-600">
                {t.insufficientMessage}
              </p>
              {data.daily_trends.length === 1 && (
                <p className="mt-3 inline-block rounded-full bg-royal-50 px-3 py-1 text-[11px] font-medium text-royal-800">
                  {t.singleDateNote(
                    data.daily_trends[0].submitted_assessments_count,
                    data.daily_trends[0].accuracy_percent,
                  )}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Accessible SVG Cohort Accuracy Line + Activity Bars */}
              <svg
                viewBox="0 0 640 200"
                className="h-48 w-full"
                role="img"
                aria-label={t.chartAriaLabel}
              >
                {[0, 50, 100].map((tick) => {
                  const y = 160 - tick * 1.3
                  return (
                    <g key={tick}>
                      <line x1="42" y1={y} x2="618" y2={y} stroke="#e2e8f0" strokeDasharray="4 4" />
                      <text x="34" y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                        {tick}%
                      </text>
                    </g>
                  )
                })}
                {(() => {
                  const pts = data.daily_trends
                  const maxAssess = Math.max(...pts.map((p) => p.submitted_assessments_count), 1)
                  const coords = pts.map((pt, idx) => {
                    const x = pts.length === 1 ? 330 : 68 + (idx * 524) / (pts.length - 1)
                    const y = 160 - pt.accuracy_percent * 1.3
                    const barH = (pt.submitted_assessments_count / maxAssess) * 44
                    return { x, y, barH, pt }
                  })
                  const lineD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ')
                  return (
                    <>
                      {coords.map(({ x, barH, pt }) => (
                        <rect
                          key={`bar-${pt.date_key}`}
                          x={x - 10}
                          y={160 - barH}
                          width="20"
                          height={barH}
                          rx="3"
                          fill="#cffafe"
                        >
                          <title>
                            {pt.date_key} · {t.activityLabel}: {pt.submitted_assessments_count} · {pt.unique_students_count} {t.studentsLabel}
                          </title>
                        </rect>
                      ))}
                      <path d={lineD} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      {coords.map(({ x, y, pt }) => (
                        <g key={pt.date_key}>
                          <circle cx={x} cy={y} r="5" fill="#0f172a" stroke="#ffffff" strokeWidth="2">
                            <title>
                              {pt.date_key} · {t.accuracyLabel}: {pt.accuracy_percent}% ({pt.correct_count}/{pt.total_attempts})
                            </title>
                          </circle>
                          <text x={x} y="182" textAnchor="middle" fontSize="9" fill="#64748b">
                            {formatDate(pt.date_key, language)}
                          </text>
                        </g>
                      ))}
                    </>
                  )
                })()}
              </svg>

              {/* Concept Evidence Changes */}
              <div>
                <h4 className="text-xs font-bold text-navy-900">{t.conceptChangesTitle}</h4>
                <p className="text-[11px] text-slate-500">{t.conceptChangesSubtitle}</p>
                {data.concept_changes.length === 0 ? (
                  <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
                    {t.noConceptChanges}
                  </p>
                ) : (
                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                          <th className="px-3 py-2">{t.conceptCol}</th>
                          <th className="px-3 py-2 text-right">{t.earlierCol}</th>
                          <th className="px-3 py-2 text-right">{t.latestCol}</th>
                          <th className="px-3 py-2 text-right">{t.changeCol}</th>
                          <th className="px-3 py-2 text-right">{t.attemptsCol}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {data.concept_changes.map((c) => (
                          <tr key={c.concept_id}>
                            <td className="px-3 py-2 font-semibold text-navy-900">
                              {c.concept_label[language]}
                            </td>
                            <td className="px-3 py-2 text-right text-slate-600">
                              {c.earlier_accuracy_percent}% ({formatDate(c.earlier_date, language)})
                            </td>
                            <td className="px-3 py-2 text-right text-slate-700">
                              {c.latest_accuracy_percent}% ({formatDate(c.latest_date, language)})
                            </td>
                            <td
                              className={`px-3 py-2 text-right font-semibold ${
                                c.change_percent > 0
                                  ? 'text-emerald-700'
                                  : c.change_percent < 0
                                    ? 'text-rose-700'
                                    : 'text-slate-600'
                              }`}
                            >
                              {c.change_percent > 0 ? `+${c.change_percent}%` : `${c.change_percent}%`}
                            </td>
                            <td className="px-3 py-2 text-right text-slate-600">{c.total_attempts}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

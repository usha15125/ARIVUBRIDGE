import { Grid, Info, ShieldCheck } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { FACULTY_TRANSLATIONS } from '../../i18n/facultyTranslations'
import type { ClassConceptHeatmapRow } from '../../types/faculty'

interface LearningGapHeatmapProps {
  rows: ClassConceptHeatmapRow[]
}

function heatCellClass(count: number, total: number, kind: 'strong' | 'developing' | 'needs' | 'none'): string {
  if (count === 0 || total === 0) return 'bg-slate-50 text-slate-400 border-slate-200'
  const ratio = count / total
  if (kind === 'strong') {
    return ratio >= 0.4
      ? 'bg-progress-600 text-white border-progress-700'
      : 'bg-progress-100 text-progress-700 border-progress-200'
  }
  if (kind === 'developing') {
    return ratio >= 0.4
      ? 'bg-royal-600 text-white border-royal-700'
      : 'bg-royal-100 text-royal-700 border-royal-200'
  }
  if (kind === 'needs') {
    return ratio >= 0.33
      ? 'bg-violet-soft-600 text-white border-violet-soft-700'
      : 'bg-violet-soft-100 text-violet-soft-700 border-violet-soft-200'
  }
  return 'bg-slate-200/80 text-slate-700 border-slate-300'
}

export function LearningGapHeatmap({ rows }: LearningGapHeatmapProps) {
  const { language } = useLanguage()
  const ft = FACULTY_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="faculty-heatmap-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-progress-300">
            <Grid className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="faculty-heatmap-heading"
              className="text-lg font-bold tracking-tight text-navy-900"
            >
              {ft.heatmap.title}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {ft.heatmap.subtitle}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-progress-100 bg-progress-50 px-2.5 py-0.5 text-xs font-medium text-progress-700">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {ft.heatmap.aggregateBadge}
        </span>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-lg border border-violet-soft-100 bg-violet-soft-50/70 px-3.5 py-2.5 text-xs text-slate-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-soft-600" aria-hidden="true" />
        <p className="leading-relaxed">{ft.heatmap.explanationNote}</p>
      </div>

      {rows.length === 0 ? (
        <p className="mt-5 text-sm text-slate-600">{ft.heatmap.emptyMessage}</p>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[740px] border-separate border-spacing-y-1.5 text-left text-xs">
            <thead>
              <tr className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                <th className="px-3 py-2">{ft.heatmap.conceptCol}</th>
                <th className="px-2 py-2 text-center">
                  {ft.heatmap.statuses.strong_evidence}
                </th>
                <th className="px-2 py-2 text-center">
                  {ft.heatmap.statuses.developing}
                </th>
                <th className="px-2 py-2 text-center">
                  {ft.heatmap.statuses.needs_more_practice}
                </th>
                <th className="px-2 py-2 text-center">
                  {ft.heatmap.statuses.not_assessed}
                </th>
                <th className="px-2 py-2 text-center">
                  {ft.heatmap.sufficientCol}
                </th>
                <th className="px-2 py-2 text-center">
                  {ft.heatmap.insufficientCol}
                </th>
                <th className="px-3 py-2 text-right">
                  {ft.heatmap.accuracyCol}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.conceptId} className="rounded-lg bg-slate-50/70">
                  <td className="rounded-l-lg border-y border-l border-slate-200 px-3 py-3">
                    <p className="font-semibold text-navy-900">
                      {row.conceptLabel[language]}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {row.topicName[language]}
                    </p>
                  </td>
                  <td className="border-y border-slate-200 px-2 py-2 text-center">
                    <span
                      className={`inline-flex h-8 w-12 items-center justify-center rounded-md border font-bold ${heatCellClass(row.strongCount, row.totalStudents, 'strong')}`}
                    >
                      {row.strongCount}
                    </span>
                  </td>
                  <td className="border-y border-slate-200 px-2 py-2 text-center">
                    <span
                      className={`inline-flex h-8 w-12 items-center justify-center rounded-md border font-bold ${heatCellClass(row.developingCount, row.totalStudents, 'developing')}`}
                    >
                      {row.developingCount}
                    </span>
                  </td>
                  <td className="border-y border-slate-200 px-2 py-2 text-center">
                    <span
                      className={`inline-flex h-8 w-12 items-center justify-center rounded-md border font-bold ${heatCellClass(row.needsPracticeCount, row.totalStudents, 'needs')}`}
                    >
                      {row.needsPracticeCount}
                    </span>
                  </td>
                  <td className="border-y border-slate-200 px-2 py-2 text-center">
                    <span
                      className={`inline-flex h-8 w-12 items-center justify-center rounded-md border font-bold ${heatCellClass(row.notAssessedCount, row.totalStudents, 'none')}`}
                    >
                      {row.notAssessedCount}
                    </span>
                  </td>
                  <td className="border-y border-slate-200 px-2 py-2 text-center font-semibold text-navy-900">
                    {row.sufficientEvidenceStudents}
                  </td>
                  <td className="border-y border-slate-200 px-2 py-2 text-center text-slate-600">
                    {row.insufficientEvidenceStudents}
                  </td>
                  <td className="rounded-r-lg border-y border-r border-slate-200 px-3 py-2 text-right font-bold text-navy-900">
                    {row.aggregateAccuracyPercent !== null
                      ? `${row.aggregateAccuracyPercent}%`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

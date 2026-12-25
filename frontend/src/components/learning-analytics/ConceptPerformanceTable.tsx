import { useLanguage } from '../../hooks/useLanguage'
import { LEARNING_ANALYTICS_TRANSLATIONS } from '../../i18n/learningAnalyticsTranslations'
import { getConceptLabelById } from '../../services/lgfService'
import type { ConceptEvidenceProfile, LgfConceptStatus } from '../../types/lgf'

interface ConceptPerformanceTableProps {
  concepts: ConceptEvidenceProfile[]
}

const STATUS_BADGE_MAP: Record<LgfConceptStatus, string> = {
  strong_evidence: 'border-progress-100 bg-progress-50 text-progress-700',
  developing: 'border-royal-100 bg-royal-50 text-royal-700',
  needs_more_practice:
    'border-violet-soft-100 bg-violet-soft-50 text-violet-soft-700',
  not_assessed: 'border-slate-200 bg-slate-100 text-slate-600',
}

export function ConceptPerformanceTable({
  concepts,
}: ConceptPerformanceTableProps) {
  const { language } = useLanguage()
  const lat = LEARNING_ANALYTICS_TRANSLATIONS[language]

  return (
    <section
      aria-labelledby="analytics-table-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div>
        <h2
          id="analytics-table-heading"
          className="text-lg font-bold tracking-tight text-navy-900"
        >
          {lat.table.title}
        </h2>
        <p className="mt-0.5 text-sm text-slate-600">{lat.table.subtitle}</p>
      </div>

      {concepts.length === 0 ? (
        <p className="mt-5 text-sm text-slate-600">{lat.table.emptyMessage}</p>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                <th className="py-2.5 pr-3">{lat.table.conceptCol}</th>
                <th className="px-2 py-2.5 text-center">{lat.table.attemptsCol}</th>
                <th className="px-2 py-2.5 text-center">{lat.table.correctCol}</th>
                <th className="px-2 py-2.5 text-center">{lat.table.incorrectCol}</th>
                <th className="px-2 py-2.5 text-center">{lat.table.accuracyCol}</th>
                <th className="px-2 py-2.5">{lat.table.statusCol}</th>
                <th className="py-2.5 pl-3">{lat.table.prerequisitesCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {concepts.map((c) => (
                <tr key={c.conceptId} className="hover:bg-slate-50">
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-navy-900">
                      {c.conceptLabel[language]}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {c.topicName[language]}
                    </p>
                  </td>
                  <td className="px-2 py-3 text-center font-medium text-navy-900">
                    {c.totalAttempts}
                  </td>
                  <td className="px-2 py-3 text-center text-progress-700 font-medium">
                    {c.correctCount}
                  </td>
                  <td className="px-2 py-3 text-center text-rose-700 font-medium">
                    {c.incorrectCount}
                  </td>
                  <td className="px-2 py-3 text-center font-bold text-navy-900">
                    {c.hasSufficientEvidence && c.accuracyPercent !== null
                      ? `${c.accuracyPercent}%`
                      : '—'}
                  </td>
                  <td className="px-2 py-3">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_BADGE_MAP[c.status]}`}
                    >
                      {lat.distribution.statuses[c.status]}
                    </span>
                  </td>
                  <td className="py-3 pl-3 text-[11px] text-slate-600">
                    {c.prerequisiteConceptIds.length > 0
                      ? c.prerequisiteConceptIds
                          .map((pid) => getConceptLabelById(pid)[language])
                          .join(', ')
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

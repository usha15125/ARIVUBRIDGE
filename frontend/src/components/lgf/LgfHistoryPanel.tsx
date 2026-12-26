import { History } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { LGF_TRANSLATIONS } from '../../i18n/lgfTranslations'
import { PERSISTENT_LGF_TRANSLATIONS } from '../../i18n/persistentLgfTranslations'
import type { LgfConceptStatus } from '../../types/lgf'
import type { ApiLgfHistoryItem } from '../../types/lgfApi'

interface LgfHistoryPanelProps {
  items: ApiLgfHistoryItem[]
}

const STATUS_BADGE_MAP: Record<LgfConceptStatus, string> = {
  strong_evidence: 'border-progress-100 bg-progress-50 text-progress-700',
  developing: 'border-royal-100 bg-royal-50 text-royal-700',
  needs_more_practice:
    'border-violet-soft-100 bg-violet-soft-50 text-violet-soft-700',
  not_assessed: 'border-slate-200 bg-slate-100 text-slate-600',
}

export function LgfHistoryPanel({ items }: LgfHistoryPanelProps) {
  const { language } = useLanguage()
  const lt = LGF_TRANSLATIONS[language]
  const ht = PERSISTENT_LGF_TRANSLATIONS[language].history

  return (
    <section
      aria-labelledby="lgf-history-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-600 ring-1 ring-inset ring-royal-100">
          <History className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="lgf-history-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {ht.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">{ht.subtitle}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-5 text-center text-xs text-slate-600">
          {ht.emptyMessage}
        </p>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
                <th className="px-3 py-2.5">{ht.dateCol}</th>
                <th className="px-3 py-2.5">{ht.conceptCol}</th>
                <th className="px-3 py-2.5">{ht.statusCol}</th>
                <th className="px-3 py-2.5">{ht.attemptsCol}</th>
                <th className="px-3 py-2.5">{ht.accuracyCol}</th>
                <th className="px-3 py-2.5">{ht.confidenceCol}</th>
                <th className="px-3 py-2.5">{ht.stateCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {items.map((item) => (
                <tr key={item.snapshot_id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                    {new Date(item.generated_at).toLocaleString()}
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="font-semibold text-navy-900">
                      {item.concept_label[language]}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {item.topic_name[language]}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${STATUS_BADGE_MAP[item.status]}`}
                    >
                      {lt.statuses[item.status]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">
                    {item.correct_count}/{item.total_attempts}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 font-semibold text-navy-900">
                    {item.accuracy_percent !== null
                      ? `${item.accuracy_percent}%`
                      : ht.noAccuracy}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                    {lt.confidenceLevels[item.confidence]}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        item.is_current
                          ? 'border-progress-100 bg-progress-50 text-progress-700'
                          : 'border-slate-200 bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.is_current ? ht.currentBadge : ht.historicalBadge}
                    </span>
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

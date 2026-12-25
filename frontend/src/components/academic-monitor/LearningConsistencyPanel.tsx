import { CalendarDays, Info } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { ACADEMIC_MONITOR_TRANSLATIONS } from '../../i18n/academicMonitorTranslations'
import type { WeeklyMonitorSummary } from '../../types/academicMonitor'

interface LearningConsistencyPanelProps {
  weeklySummary: WeeklyMonitorSummary
}

export function LearningConsistencyPanel({
  weeklySummary,
}: LearningConsistencyPanelProps) {
  const { language } = useLanguage()
  const mt = ACADEMIC_MONITOR_TRANSLATIONS[language]
  const maxCount = Math.max(
    1,
    ...weeklySummary.dailyDistribution.map((day) => day.count),
  )

  return (
    <section
      aria-labelledby="monitor-consistency-heading"
      className="flex h-full flex-col rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-progress-50 text-progress-700 ring-1 ring-inset ring-progress-100">
          <CalendarDays className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="monitor-consistency-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {mt.consistency.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {mt.consistency.subtitle}
          </p>
        </div>
      </div>

      {!weeklySummary.hasSufficientData ? (
        <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
          <p className="font-semibold text-navy-900">
            {mt.consistency.insufficientTitle}
          </p>
          <p className="mt-1">{mt.consistency.insufficientMessage}</p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between rounded-lg border border-progress-100 bg-progress-50/70 px-4 py-3">
            <span className="text-xs font-medium text-slate-700">
              {mt.consistency.activeDaysLabel}
            </span>
            <span className="text-lg font-bold text-progress-700">
              {weeklySummary.activeDaysCount} / 7
            </span>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold text-slate-700">
              {mt.consistency.weeklyTitle}
            </p>
            <div className="grid grid-cols-7 gap-2">
              {weeklySummary.dailyDistribution.map((day) => {
                const heightPct =
                  day.count > 0 ? Math.max(18, Math.round((day.count / maxCount) * 100)) : 6
                return (
                  <div
                    key={day.dateKey}
                    className="flex flex-col items-center gap-1.5"
                    title={`${day.dateKey}: ${day.count}`}
                  >
                    <span className="text-[11px] font-semibold text-navy-900">
                      {day.count}
                    </span>
                    <div className="flex h-24 w-full items-end justify-center rounded-md bg-slate-100 p-1">
                      <div
                        className={`w-full rounded-sm transition-all duration-300 ${
                          day.count > 0 ? 'bg-royal-600' : 'bg-slate-200'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-500">
                      {day.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      <p className="mt-auto flex items-start gap-1.5 pt-4 text-[11px] text-slate-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{mt.consistency.disclaimer}</span>
      </p>
    </section>
  )
}

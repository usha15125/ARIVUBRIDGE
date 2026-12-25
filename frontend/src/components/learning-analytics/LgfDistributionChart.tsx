import { PieChart } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { LEARNING_ANALYTICS_TRANSLATIONS } from '../../i18n/learningAnalyticsTranslations'
import type { LgfConceptStatus } from '../../types/lgf'

interface LgfDistributionChartProps {
  statusCounts: Record<LgfConceptStatus, number>
}

const SEGMENTS: Array<{
  status: LgfConceptStatus
  color: string
  dot: string
}> = [
  { status: 'strong_evidence', color: '#06b6d4', dot: 'bg-progress-500' },
  { status: 'developing', color: '#2563eb', dot: 'bg-royal-600' },
  { status: 'needs_more_practice', color: '#7c3aed', dot: 'bg-violet-soft-600' },
  { status: 'not_assessed', color: '#cbd5e1', dot: 'bg-slate-300' },
]

export function LgfDistributionChart({
  statusCounts,
}: LgfDistributionChartProps) {
  const { language } = useLanguage()
  const lat = LEARNING_ANALYTICS_TRANSLATIONS[language]

  const total = Object.values(statusCounts).reduce((a, b) => a + b, 0)
  const radius = 56
  const circumference = 2 * Math.PI * radius
  const arcs =
    total > 0
      ? SEGMENTS.reduce<
          Array<{
            status: LgfConceptStatus
            color: string
            dash: number
            offset: number
          }>
        >((acc, segment) => {
          const count = statusCounts[segment.status]
          if (count === 0) return acc
          const dash = (count / total) * circumference
          const prev = acc[acc.length - 1]
          const offset = prev ? prev.offset - prev.dash : 0
          return [...acc, { status: segment.status, color: segment.color, dash, offset }]
        }, [])
      : []

  return (
    <section className="flex h-full flex-col rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-soft-50 text-violet-soft-600 ring-1 ring-inset ring-violet-soft-100">
          <PieChart className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-navy-900">
            {lat.distribution.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {lat.distribution.subtitle}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:justify-around">
        <svg
          viewBox="0 0 150 150"
          className="h-40 w-40 shrink-0"
          role="img"
          aria-label={lat.distribution.title}
        >
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="18"
          />
          {arcs.map(({ status, color, dash, offset }) => (
            <circle
              key={status}
              cx="75"
              cy="75"
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth="18"
              strokeDasharray={`${dash} ${circumference}`}
              strokeDashoffset={offset}
              transform="rotate(-90 75 75)"
            >
              <title>
                {`${lat.distribution.statuses[status]}: ${statusCounts[status]}`}
              </title>
            </circle>
          ))}
          <text
            x="75"
            y="72"
            textAnchor="middle"
            fontSize="24"
            fontWeight="800"
            fill="#0b1f3a"
          >
            {total}
          </text>
          <text
            x="75"
            y="90"
            textAnchor="middle"
            fontSize="10"
            fontWeight="500"
            fill="#64748b"
          >
            {lat.distribution.totalLabel}
          </text>
        </svg>

        <ul className="w-full max-w-xs space-y-2.5 text-xs">
          {SEGMENTS.map(({ status, dot }) => (
            <li
              key={status}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
            >
              <span className="inline-flex items-center gap-2 font-medium text-navy-900">
                <span className={`h-2.5 w-2.5 rounded-full ${dot}`} aria-hidden="true" />
                <span>{lat.distribution.statuses[status]}</span>
              </span>
              <span className="font-bold text-slate-800">
                {statusCounts[status]}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-auto pt-4 text-[11px] text-slate-500">
        {lat.distribution.notAssessedNote}
      </p>
    </section>
  )
}

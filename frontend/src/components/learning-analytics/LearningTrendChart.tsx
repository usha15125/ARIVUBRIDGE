import { TrendingUp } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { LEARNING_ANALYTICS_TRANSLATIONS } from '../../i18n/learningAnalyticsTranslations'
import type { AnalyticsTrendPoint } from '../../types/learningAnalytics'

interface LearningTrendChartProps {
  title?: string
  subtitle?: string
  emptyMessage?: string
  points: AnalyticsTrendPoint[]
  reassessedCount?: number
}

export function LearningTrendChart({
  title,
  subtitle,
  emptyMessage,
  points,
  reassessedCount,
}: LearningTrendChartProps) {
  const { language } = useLanguage()
  const lat = LEARNING_ANALYTICS_TRANSLATIONS[language]

  const hasTrend = points.length >= 2
  const width = 560
  const height = 190
  const padX = 44
  const padY = 24
  const innerW = width - padX * 2
  const innerH = height - padY * 2

  const coords = points.map((pt, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * innerW
    const y = padY + innerH - (pt.accuracyPercent / 100) * innerH
    return { ...pt, x, y }
  })

  const polylinePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ')

  return (
    <section className="flex h-full flex-col rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-progress-50 text-progress-700 ring-1 ring-inset ring-progress-100">
          <TrendingUp className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-navy-900">
            {title ?? lat.trend.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {subtitle ?? lat.trend.subtitle}
          </p>
        </div>
      </div>

      {!hasTrend ? (
        <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-xs leading-relaxed text-slate-600">
          <p className="font-semibold text-navy-900">{lat.trend.emptyTitle}</p>
          <p className="mt-1">{emptyMessage ?? lat.trend.emptyMessage}</p>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto min-w-[420px] w-full"
            role="img"
            aria-label={title ?? lat.trend.title}
          >
            {[0, 25, 50, 75, 100].map((tick) => {
              const y = padY + innerH - (tick / 100) * innerH
              return (
                <g key={tick}>
                  <line
                    x1={padX}
                    y1={y}
                    x2={width - padX}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray={tick === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={padX - 8}
                    y={y + 3}
                    textAnchor="end"
                    fontSize="10"
                    fill="#64748b"
                  >
                    {tick}%
                  </text>
                </g>
              )
            })}

            <polyline
              points={polylinePoints}
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {coords.map((pt) => (
              <g key={pt.dateKey}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="5"
                  fill="#06b6d4"
                  stroke="#ffffff"
                  strokeWidth="2"
                >
                  <title>
                    {`${pt.dateKey}: ${pt.accuracyPercent}% (${pt.correct}/${pt.attempts} ${lat.trend.attemptsLabel})`}
                  </title>
                </circle>
                <text
                  x={pt.x}
                  y={height - 6}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#475569"
                >
                  {pt.dateKey.slice(5)}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}

      {typeof reassessedCount === 'number' && (
        <p className="mt-auto pt-3 text-xs text-slate-500">
          <strong className="text-navy-900">{reassessedCount}</strong>{' '}
          {lat.trend.reassessedNote}
        </p>
      )}
    </section>
  )
}

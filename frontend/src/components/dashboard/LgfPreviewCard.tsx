import { ArrowRight, Brain, Info, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { DASHBOARD_TRANSLATIONS } from '../../i18n/dashboardTranslations'
import type { LgfDimension, LgfSnapshot } from '../../types/dashboard'

interface LgfPreviewCardProps {
  lgf: LgfSnapshot
}

const BAR_COLORS: Record<LgfDimension['accent'], string> = {
  cyan: 'bg-progress-500',
  violet: 'bg-violet-soft-600',
  royal: 'bg-royal-600',
}

const LEVEL_BADGE_CLASSES: Record<LgfDimension['levelKey'], string> = {
  strong: 'bg-progress-50 text-progress-700 border-progress-100',
  steady: 'bg-royal-50 text-royal-700 border-royal-100',
  focus: 'bg-violet-soft-50 text-violet-soft-700 border-violet-soft-100',
}

function buildPolygonPoints(scores: number[], maxRadius = 74): string {
  // 4 axes: top, right, bottom, left around center (100, 100)
  const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI]
  return scores
    .map((score, index) => {
      const r = (Math.max(10, Math.min(100, score)) / 100) * maxRadius
      const x = 100 + r * Math.cos(angles[index])
      const y = 100 + r * Math.sin(angles[index])
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

export function LgfPreviewCard({ lgf }: LgfPreviewCardProps) {
  const { language } = useLanguage()
  const dt = DASHBOARD_TRANSLATIONS[language]

  const scores = lgf.dimensions.map((d) => d.score)
  const dataPolygon = buildPolygonPoints(scores)
  const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI]
  const vertices = scores.map((score, index) => {
    const r = (score / 100) * 74
    return {
      x: 100 + r * Math.cos(angles[index]),
      y: 100 + r * Math.sin(angles[index]),
    }
  })

  return (
    <section
      aria-labelledby="lgf-preview-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-soft-50 text-violet-soft-600 ring-1 ring-inset ring-violet-soft-100">
            <Brain className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="lgf-preview-heading"
                className="text-lg font-bold tracking-tight text-navy-900"
              >
                {dt.lgf.title}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-soft-50 px-2.5 py-0.5 text-xs font-medium text-violet-soft-700 ring-1 ring-inset ring-violet-soft-100">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {dt.lgf.sampleBadge}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-slate-600">{dt.lgf.subtitle}</p>
          </div>
        </div>

        <Link
          to="/dashboard/lgf"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-royal-600 transition-colors hover:border-royal-100 hover:bg-royal-50 hover:text-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
        >
          <span>{dt.lgf.openFullView}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Prominent Sample-Data Disclaimer */}
      <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-violet-soft-100 bg-violet-soft-50/70 px-3.5 py-2.5 text-xs text-slate-700">
        <Info
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-soft-600"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          <strong className="font-semibold text-navy-900">
            {dt.lgf.disclaimerTitle}:
          </strong>{' '}
          {dt.lgf.disclaimerText}
        </p>
      </div>

      <div className="mt-6 grid items-center gap-6 md:grid-cols-12">
        {/* Clean 4-Axis SVG Fingerprint Graphic */}
        <div className="flex flex-col items-center justify-center md:col-span-5">
          <svg
            viewBox="0 0 200 200"
            className="h-48 w-48 sm:h-52 sm:w-52"
            role="img"
            aria-label={`${dt.lgf.title} (${dt.lgf.sampleBadge})`}
          >
            {[0.33, 0.66, 1].map((scale) => (
              <polygon
                key={scale}
                points={buildPolygonPoints(
                  [scale * 100, scale * 100, scale * 100, scale * 100],
                )}
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="1"
                strokeDasharray={scale === 1 ? undefined : '3 3'}
              />
            ))}

            {/* Axes */}
            <line x1="100" y1="26" x2="100" y2="174" stroke="#e2e8f0" strokeWidth="1" />
            <line x1="26" y1="100" x2="174" y2="100" stroke="#e2e8f0" strokeWidth="1" />

            {/* Sample Fingerprint Shape */}
            <polygon
              points={dataPolygon}
              fill="rgba(124, 58, 237, 0.16)"
              stroke="#7c3aed"
              strokeWidth="2"
            />

            {/* Data Vertices */}
            {vertices.map((pt, idx) => (
              <circle
                key={idx}
                cx={pt.x}
                cy={pt.y}
                r="4.5"
                fill={idx % 2 === 0 ? '#06b6d4' : '#7c3aed'}
                stroke="#ffffff"
                strokeWidth="2"
              />
            ))}

            <circle cx="100" cy="100" r="3" fill="#0b1f3a" />
          </svg>

          <p className="mt-2 text-xs text-slate-500">
            <span className="font-medium text-slate-700">
              {dt.lgf.statusLabel}:
            </span>{' '}
            {dt.lgf[lgf.lastUpdatedKey]}
          </p>
        </div>

        {/* 4 Dimension Readouts */}
        <div className="space-y-4 md:col-span-7">
          {lgf.dimensions.map((dimension) => (
            <div key={dimension.id} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-navy-900">
                  {dt.lgf.dimensions[dimension.id]}
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${LEVEL_BADGE_CLASSES[dimension.levelKey]}`}
                  >
                    {dt.lgf.levels[dimension.levelKey]}
                  </span>
                  <span className="w-9 text-right text-sm font-bold text-slate-800">
                    {dimension.score}%
                  </span>
                </div>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-label={`${dt.lgf.dimensions[dimension.id]} (${dt.lgf.sampleBadge})`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={dimension.score}
              >
                <div
                  className={`h-full rounded-full ${BAR_COLORS[dimension.accent]}`}
                  style={{ width: `${dimension.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

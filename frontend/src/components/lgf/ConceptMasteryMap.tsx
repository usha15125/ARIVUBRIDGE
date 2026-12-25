import { Info } from 'lucide-react'
import { useState } from 'react'
import { ASSESSMENT_SUBJECTS } from '../../data/assessmentQuestionBank'
import { useLanguage } from '../../hooks/useLanguage'
import { LGF_TRANSLATIONS } from '../../i18n/lgfTranslations'
import type { SubjectId } from '../../types/assessment'
import type { ConceptEvidenceProfile, LgfConceptStatus } from '../../types/lgf'

interface ConceptMasteryMapProps {
  concepts: ConceptEvidenceProfile[]
}

const STATUS_BADGE_MAP: Record<LgfConceptStatus, string> = {
  strong_evidence: 'border-progress-100 bg-progress-50 text-progress-700',
  developing: 'border-royal-100 bg-royal-50 text-royal-700',
  needs_more_practice:
    'border-violet-soft-100 bg-violet-soft-50 text-violet-soft-700',
  not_assessed: 'border-slate-200 bg-slate-100 text-slate-600',
}

const BAR_COLOR_MAP: Record<LgfConceptStatus, string> = {
  strong_evidence: 'bg-progress-500',
  developing: 'bg-royal-500',
  needs_more_practice: 'bg-violet-soft-600',
  not_assessed: 'bg-slate-200',
}

function buildRadarPolygon(values: number[], radius = 70): string {
  const count = values.length
  if (count < 3) return ''
  return values
    .map((val, idx) => {
      const angle = (Math.PI * 2 * idx) / count - Math.PI / 2
      const r = (Math.max(8, Math.min(100, val)) / 100) * radius
      const x = 110 + r * Math.cos(angle)
      const y = 110 + r * Math.sin(angle)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

export function ConceptMasteryMap({ concepts }: ConceptMasteryMapProps) {
  const { language } = useLanguage()
  const lt = LGF_TRANSLATIONS[language]
  const [selectedSubject, setSelectedSubject] = useState<'all' | SubjectId>(
    'all',
  )

  const filteredConcepts =
    selectedSubject === 'all'
      ? concepts
      : concepts.filter((concept) => concept.subjectId === selectedSubject)

  const radarCandidates = filteredConcepts
    .filter(
      (concept) =>
        concept.hasSufficientEvidence && concept.accuracyPercent !== null,
    )
    .slice(0, 6)

  const subjectLookup = new Map(
    ASSESSMENT_SUBJECTS.map((subject) => [subject.id, subject.title]),
  )

  return (
    <section
      aria-labelledby="concept-mastery-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2
            id="concept-mastery-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {lt.map.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">{lt.map.subtitle}</p>
        </div>

        {/* Subject Filter Tabs */}
        <div
          className="flex flex-wrap gap-1.5 rounded-lg border border-slate-200/80 bg-slate-100 p-1"
          role="group"
          aria-label={lt.map.title}
        >
          <button
            type="button"
            onClick={() => setSelectedSubject('all')}
            aria-pressed={selectedSubject === 'all'}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
              selectedSubject === 'all'
                ? 'bg-white font-semibold text-navy-900 shadow-xs ring-1 ring-slate-200/80'
                : 'font-medium text-slate-600 hover:bg-white/60 hover:text-navy-900'
            }`}
          >
            {lt.map.allSubjects}
          </button>
          {ASSESSMENT_SUBJECTS.map((subject) => {
            const active = selectedSubject === subject.id
            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => setSelectedSubject(subject.id)}
                aria-pressed={active}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                  active
                    ? 'bg-white font-semibold text-navy-900 shadow-xs ring-1 ring-slate-200/80'
                    : 'font-medium text-slate-600 hover:bg-white/60 hover:text-navy-900'
                }`}
              >
                {subject.title[language]}
              </button>
            )
          })}
        </div>
      </div>

      {/* Accuracy vs Mastery Disclaimer */}
      <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        <Info
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500"
          aria-hidden="true"
        />
        <p className="leading-relaxed">{lt.map.accuracyDisclaimer}</p>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-12">
        {/* Sufficient-Evidence Radar Snapshot */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50/60 p-5 xl:col-span-4">
          <p className="text-sm font-semibold text-navy-900">
            {lt.map.radarTitle}
          </p>
          <p className="mt-0.5 text-center text-xs text-slate-500">
            {lt.map.radarSubtitle}
          </p>

          {radarCandidates.length >= 3 ? (
            <>
              <svg
                viewBox="0 0 220 220"
                className="mt-4 h-52 w-52"
                role="img"
                aria-label={lt.map.radarTitle}
              >
                {[0.33, 0.66, 1].map((scale) => (
                  <polygon
                    key={scale}
                    points={buildRadarPolygon(
                      radarCandidates.map(() => scale * 100),
                    )}
                    fill="none"
                    stroke="#cbd5e1"
                    strokeWidth="1"
                    strokeDasharray={scale === 1 ? undefined : '3 3'}
                  />
                ))}

                {radarCandidates.map((concept, idx) => {
                  const angle =
                    (Math.PI * 2 * idx) / radarCandidates.length - Math.PI / 2
                  const x = 110 + 70 * Math.cos(angle)
                  const y = 110 + 70 * Math.sin(angle)
                  return (
                    <line
                      key={concept.conceptId}
                      x1="110"
                      y1="110"
                      x2={x}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeWidth="1"
                    />
                  )
                })}

                <polygon
                  points={buildRadarPolygon(
                    radarCandidates.map((c) => c.accuracyPercent ?? 0),
                  )}
                  fill="rgba(124, 58, 237, 0.18)"
                  stroke="#7c3aed"
                  strokeWidth="2"
                />

                {radarCandidates.map((concept, idx) => {
                  const angle =
                    (Math.PI * 2 * idx) / radarCandidates.length - Math.PI / 2
                  const r = ((concept.accuracyPercent ?? 0) / 100) * 70
                  const x = 110 + r * Math.cos(angle)
                  const y = 110 + r * Math.sin(angle)
                  const lx = 110 + 90 * Math.cos(angle)
                  const ly = 110 + 90 * Math.sin(angle)
                  return (
                    <g key={concept.conceptId}>
                      <circle
                        cx={x}
                        cy={y}
                        r="4"
                        fill={
                          concept.status === 'strong_evidence'
                            ? '#06b6d4'
                            : concept.status === 'needs_more_practice'
                              ? '#7c3aed'
                              : '#2563eb'
                        }
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                      <text
                        x={lx}
                        y={ly}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="fill-slate-600 text-[9px] font-semibold"
                      >
                        {idx + 1}
                      </text>
                    </g>
                  )
                })}
              </svg>

              <ol className="mt-3 w-full space-y-1 text-[11px] text-slate-600">
                {radarCandidates.map((concept, idx) => (
                  <li
                    key={concept.conceptId}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="truncate">
                      <strong className="text-navy-900">{idx + 1}.</strong>{' '}
                      {concept.conceptLabel[language]}
                    </span>
                    <span className="shrink-0 font-semibold text-navy-900">
                      {concept.accuracyPercent}%
                    </span>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <p className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-4 text-center text-xs leading-relaxed text-slate-500">
              {lt.map.radarEmpty}
            </p>
          )}
        </div>

        {/* Concept Performance Bars */}
        <div className="grid gap-3 sm:grid-cols-2 xl:col-span-8">
          {filteredConcepts.map((concept) => (
            <article
              key={concept.conceptId}
              className="flex flex-col rounded-lg border border-slate-200/80 bg-slate-50/60 p-4 transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-navy-900">
                    {concept.conceptLabel[language]}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {subjectLookup.get(concept.subjectId)?.[language]} ·{' '}
                    {concept.topicName[language]}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_BADGE_MAP[concept.status]}`}
                >
                  {lt.statuses[concept.status]}
                </span>
              </div>

              <div className="mt-auto pt-3">
                {concept.accuracyPercent !== null ? (
                  <>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        {concept.correctCount}/{concept.totalAttempts}{' '}
                        {lt.map.attemptsLabel}
                      </span>
                      <span className="font-bold text-navy-900">
                        {concept.accuracyPercent}%
                      </span>
                    </div>
                    <div
                      className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80"
                      role="progressbar"
                      aria-label={concept.conceptLabel[language]}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={concept.accuracyPercent}
                    >
                      <div
                        className={`h-full rounded-full ${BAR_COLOR_MAP[concept.status]}`}
                        style={{ width: `${concept.accuracyPercent}%` }}
                      />
                    </div>
                    {!concept.hasSufficientEvidence && (
                      <p className="mt-1.5 text-[11px] font-medium text-royal-700">
                        {lt.map.insufficientEvidenceNote}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="rounded-md border border-dashed border-slate-300 bg-white px-2.5 py-1.5 text-center text-xs text-slate-500">
                    {lt.map.noAccuracyYet}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

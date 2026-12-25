import { CheckCircle2, ChevronDown, ChevronUp, FileText, XCircle } from 'lucide-react'
import { useState } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { ASSESSMENT_TRANSLATIONS } from '../../i18n/assessmentTranslations'
import { LGF_TRANSLATIONS } from '../../i18n/lgfTranslations'
import type { ConceptEvidenceProfile, LgfConceptStatus } from '../../types/lgf'

interface EvidenceDetailsProps {
  concepts: ConceptEvidenceProfile[]
}

const STATUS_BADGE_MAP: Record<LgfConceptStatus, string> = {
  strong_evidence: 'border-progress-100 bg-progress-50 text-progress-700',
  developing: 'border-royal-100 bg-royal-50 text-royal-700',
  needs_more_practice:
    'border-violet-soft-100 bg-violet-soft-50 text-violet-soft-700',
  not_assessed: 'border-slate-200 bg-slate-100 text-slate-600',
}

export function EvidenceDetails({ concepts }: EvidenceDetailsProps) {
  const { language } = useLanguage()
  const lt = LGF_TRANSLATIONS[language]
  const at = ASSESSMENT_TRANSLATIONS[language]
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const getRuleExplanation = (concept: ConceptEvidenceProfile): string => {
    if (concept.status === 'not_assessed') return lt.evidence.ruleNotAssessed
    if (concept.totalAttempts === 1) return lt.evidence.ruleSingleAttempt
    if (concept.status === 'strong_evidence') return lt.evidence.ruleStrong
    if (concept.status === 'needs_more_practice') {
      return lt.evidence.ruleNeedsPractice
    }
    return lt.evidence.ruleDevelopingMixed
  }

  return (
    <section
      aria-labelledby="lgf-evidence-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-progress-300">
          <FileText className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="lgf-evidence-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {lt.evidence.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">{lt.evidence.subtitle}</p>
        </div>
      </div>

      <div className="mt-5 divide-y divide-slate-200/80 rounded-lg border border-slate-200/90">
        {concepts.map((concept) => {
          const isOpen = expandedId === concept.conceptId
          const panelId = `evidence-panel-${concept.conceptId}`
          return (
            <div key={concept.conceptId}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() =>
                  setExpandedId((prev) =>
                    prev === concept.conceptId ? null : concept.conceptId,
                  )
                }
                className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-royal-600"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-navy-900">
                    {concept.conceptLabel[language]}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {concept.topicName[language]} · {concept.totalAttempts}{' '}
                    {lt.map.attemptsLabel}
                    {concept.accuracyPercent !== null
                      ? ` · ${concept.accuracyPercent}%`
                      : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STATUS_BADGE_MAP[concept.status]}`}
                  >
                    {lt.statuses[concept.status]}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-royal-600">
                    <span className="hidden sm:inline">
                      {isOpen
                        ? lt.evidence.collapseLabel
                        : lt.evidence.expandLabel}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </div>
              </button>

              {isOpen && (
                <div
                  id={panelId}
                  className="border-t border-slate-100 bg-slate-50/70 px-4 py-4"
                >
                  <p className="text-xs leading-relaxed text-slate-700">
                    <strong className="font-semibold text-navy-900">
                      {lt.evidence.classificationRuleLabel}
                    </strong>{' '}
                    {getRuleExplanation(concept)}
                  </p>

                  <p className="mt-3 text-xs font-semibold text-navy-900">
                    {lt.evidence.observedHeading} ({concept.records.length})
                  </p>

                  {concept.records.length === 0 ? (
                    <p className="mt-1.5 text-xs text-slate-500">
                      {lt.evidence.noRecordsMessage}
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {concept.records.map((record, idx) => (
                        <li
                          key={`${record.questionId}-${record.answeredAt}-${idx}`}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                        >
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-600">
                            <span className="font-semibold text-navy-900">
                              {lt.evidence.questionIdLabel}: {record.questionId}
                            </span>
                            <span>
                              {lt.evidence.difficultyLabel}:{' '}
                              {at.quiz.difficulties[record.difficulty]}
                            </span>
                            <span className="text-slate-400">
                              {new Date(record.answeredAt).toLocaleDateString()}
                            </span>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium ${
                              record.isCorrect
                                ? 'border-progress-100 bg-progress-50 text-progress-700'
                                : 'border-rose-200 bg-rose-50 text-rose-700'
                            }`}
                          >
                            {record.isCorrect ? (
                              <CheckCircle2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            ) : (
                              <XCircle
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            )}
                            {record.isCorrect
                              ? lt.evidence.resultCorrect
                              : lt.evidence.resultIncorrect}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

import {
  ArrowRight,
  Brain,
  ClipboardCheck,
  GitFork,
  SlidersHorizontal,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { LANGUAGE_OPTIONS } from '../../i18n/authTranslations'
import { MENTOR_TRANSLATIONS } from '../../i18n/mentorTranslations'
import { PROFILE_TRANSLATIONS } from '../../i18n/profileTranslations'
import type { SubjectId } from '../../types/assessment'
import type { EnrichedGraphNode } from '../../types/knowledgeGraph'
import type { ConceptEvidenceProfile } from '../../types/lgf'
import type { StudentProfile } from '../../types/profile'

interface MentorContextPanelProps {
  selectedSubject: SubjectId
  lgfIsSample: boolean
  recommendedGap: ConceptEvidenceProfile | null
  prerequisites: EnrichedGraphNode[]
  profileDefaults: StudentProfile
  onFocusConcept: (subjectId: SubjectId, conceptId: string) => void
}

export function MentorContextPanel({
  selectedSubject,
  lgfIsSample,
  recommendedGap,
  prerequisites,
  profileDefaults,
  onFocusConcept,
}: MentorContextPanelProps) {
  const { language } = useLanguage()
  const mt = MENTOR_TRANSLATIONS[language]
  const pt = PROFILE_TRANSLATIONS[language]
  const prefLangOption =
    LANGUAGE_OPTIONS.find(
      (opt) => opt.code === profileDefaults.preferences.preferredLanguage,
    ) ?? LANGUAGE_OPTIONS[0]

  return (
    <aside className="space-y-4">
      {/* LGF Contextual Recommendation */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-violet-soft-600" aria-hidden="true" />
            <h3 className="text-sm font-bold text-navy-900">
              {mt.context.lgfTitle}
            </h3>
          </div>
          <span className="rounded-full border border-violet-soft-100 bg-violet-soft-50 px-2 py-0.5 text-[10px] font-semibold text-violet-soft-700">
            {lgfIsSample ? mt.context.lgfSampleTag : mt.context.lgfSessionTag}
          </span>
        </div>

        {recommendedGap ? (
          <div className="mt-3 space-y-2.5 rounded-lg border border-violet-soft-100 bg-violet-soft-50/50 p-3.5">
            <p className="text-sm font-semibold text-navy-900">
              {recommendedGap.conceptLabel[language]}
            </p>
            <p className="text-xs leading-relaxed text-slate-600">
              {mt.context.lgfSuggestText}
            </p>
            <button
              type="button"
              onClick={() =>
                onFocusConcept(
                  recommendedGap.subjectId,
                  recommendedGap.conceptId,
                )
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-violet-soft-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-violet-soft-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
            >
              <span>{mt.context.lgfReviseButton}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            {mt.context.lgfAllStrongText}
          </p>
        )}
      </section>

      {/* Prerequisite Knowledge Graph Links */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-2">
          <GitFork className="h-4 w-4 text-royal-600" aria-hidden="true" />
          <h3 className="text-sm font-bold text-navy-900">
            {mt.context.prereqTitle}
          </h3>
        </div>

        {prerequisites.length > 0 ? (
          <ul className="mt-3 space-y-1.5">
            {prerequisites.map((prereq) => (
              <li key={prereq.id}>
                <button
                  type="button"
                  onClick={() => onFocusConcept(prereq.subjectId, prereq.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-navy-900 transition-colors hover:border-royal-200 hover:bg-royal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
                >
                  <span className="truncate">{prereq.label[language]}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-xs text-slate-500">{mt.context.prereqNone}</p>
        )}

        <Link
          to="/dashboard/knowledge-graph"
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-royal-600 transition-colors hover:text-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
        >
          <span>{mt.context.openGraphLink}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </section>

      {/* Diagnostic Assessment Link */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-2">
          <ClipboardCheck
            className="h-4 w-4 text-progress-700"
            aria-hidden="true"
          />
          <h3 className="text-sm font-bold text-navy-900">
            {mt.context.assessmentTitle}
          </h3>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">
          {mt.context.assessmentDesc}
        </p>
        <Link
          to={`/dashboard/assessment/${selectedSubject}`}
          className="mt-3 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-royal-700/20 bg-royal-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-royal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600"
        >
          <span>{mt.context.openAssessmentLink}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </section>

      {/* Student Profile Preferences (Demo Defaults) */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            className="h-4 w-4 text-slate-600"
            aria-hidden="true"
          />
          <h3 className="text-sm font-bold text-navy-900">
            {mt.context.prefsTitle}
          </h3>
        </div>
        <p className="mt-1 text-[11px] text-slate-500">
          {mt.context.prefsDemoNote}
        </p>

        <dl className="mt-3 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2 rounded-md bg-slate-50 px-3 py-2">
            <dt className="text-slate-500">{mt.context.prefLanguage}</dt>
            <dd className="font-semibold text-navy-900">
              {prefLangOption.nativeLabel}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-md bg-slate-50 px-3 py-2">
            <dt className="text-slate-500">{mt.context.prefStyle}</dt>
            <dd className="font-semibold text-navy-900">
              {
                pt.preferences.explanationStyles[
                  profileDefaults.preferences.explanationStyle
                ].label
              }
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-md bg-slate-50 px-3 py-2">
            <dt className="text-slate-500">{mt.context.prefPace}</dt>
            <dd className="font-semibold text-navy-900">
              {
                pt.preferences.learningPaces[
                  profileDefaults.preferences.learningPace
                ].label
              }
            </dd>
          </div>
        </dl>
      </section>
    </aside>
  )
}

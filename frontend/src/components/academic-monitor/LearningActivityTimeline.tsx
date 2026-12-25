import {
  CheckCircle2,
  ClipboardCheck,
  History,
  RefreshCw,
  Target,
} from 'lucide-react'
import { ASSESSMENT_SUBJECTS } from '../../data/assessmentQuestionBank'
import { useLanguage } from '../../hooks/useLanguage'
import { ACADEMIC_MONITOR_TRANSLATIONS } from '../../i18n/academicMonitorTranslations'
import type {
  AcademicActivityRecord,
  AcademicActivityType,
  MonitorEvidenceSource,
} from '../../types/academicMonitor'

interface LearningActivityTimelineProps {
  activities: AcademicActivityRecord[]
}

const TYPE_ICON_MAP: Record<
  AcademicActivityType,
  { icon: typeof ClipboardCheck; classes: string }
> = {
  assessment_completed: {
    icon: ClipboardCheck,
    classes: 'bg-royal-50 text-royal-600',
  },
  concept_reassessed: {
    icon: RefreshCw,
    classes: 'bg-violet-soft-50 text-violet-soft-600',
  },
  practice_completed: {
    icon: CheckCircle2,
    classes: 'bg-progress-50 text-progress-700',
  },
  goal_created: {
    icon: Target,
    classes: 'bg-slate-100 text-navy-900',
  },
  goal_completed: {
    icon: CheckCircle2,
    classes: 'bg-progress-50 text-progress-700',
  },
}

const SOURCE_BADGE_MAP: Record<MonitorEvidenceSource, string> = {
  sample_demo: 'border-violet-soft-100 bg-violet-soft-50 text-violet-soft-700',
  session_assessment: 'border-progress-100 bg-progress-50 text-progress-700',
  local_goal: 'border-slate-200 bg-slate-100 text-slate-700',
}

export function LearningActivityTimeline({
  activities,
}: LearningActivityTimelineProps) {
  const { language } = useLanguage()
  const mt = ACADEMIC_MONITOR_TRANSLATIONS[language]
  const subjectLookup = new Map(
    ASSESSMENT_SUBJECTS.map((s) => [s.id, s.title]),
  )

  return (
    <section
      aria-labelledby="monitor-timeline-heading"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-progress-300">
          <History className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="monitor-timeline-heading"
            className="text-lg font-bold tracking-tight text-navy-900"
          >
            {mt.timeline.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {mt.timeline.subtitle}
          </p>
        </div>
      </div>

      {activities.length === 0 ? (
        <p className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
          {mt.timeline.emptyMessage}
        </p>
      ) : (
        <ul className="mt-5 max-h-[420px] divide-y divide-slate-100 overflow-y-auto pr-1">
          {activities.slice(0, 12).map((act) => {
            const { icon: Icon, classes } = TYPE_ICON_MAP[act.type]
            const subjectLabel = subjectLookup.get(act.subjectId)?.[language]
            const formattedDate = new Intl.DateTimeFormat(language, {
              dateStyle: 'medium',
              timeStyle: 'short',
            }).format(new Date(act.timestamp))

            return (
              <li
                key={act.id}
                className="flex flex-col gap-2.5 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${classes}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-navy-900">
                      {mt.timeline.types[act.type]}
                      {act.goalTitle ? `: ${act.goalTitle}` : ''}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {subjectLabel}
                      {act.conceptLabel ? ` · ${act.conceptLabel[language]}` : ''}
                      {' · '}
                      <span className="text-slate-500">{formattedDate}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                  {typeof act.isCorrect === 'boolean' && (
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        act.isCorrect
                          ? 'border-progress-100 bg-progress-50 text-progress-700'
                          : 'border-rose-200 bg-rose-50 text-rose-700'
                      }`}
                    >
                      {act.isCorrect
                        ? mt.timeline.correctTag
                        : mt.timeline.incorrectTag}
                    </span>
                  )}
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${SOURCE_BADGE_MAP[act.source]}`}
                  >
                    {mt.timeline.sources[act.source]}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

import {
  BookOpen,
  ClipboardCheck,
  Globe,
  HelpCircle,
  Lightbulb,
  ListOrdered,
} from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { MENTOR_TRANSLATIONS } from '../../i18n/mentorTranslations'
import type { MentorLearningMode } from '../../types/mentor'

interface LearningModeSelectorProps {
  selectedMode: MentorLearningMode
  onSelectMode: (mode: MentorLearningMode) => void
}

const MODE_ORDER: Array<{
  id: MentorLearningMode
  icon: typeof BookOpen
  activeStyle: string
}> = [
  {
    id: 'explain',
    icon: BookOpen,
    activeStyle: 'border-royal-600 bg-royal-50 text-royal-700 ring-1 ring-royal-500/30',
  },
  {
    id: 'step_by_step',
    icon: ListOrdered,
    activeStyle: 'border-progress-600 bg-progress-50 text-progress-700 ring-1 ring-progress-500/30',
  },
  {
    id: 'hint',
    icon: Lightbulb,
    activeStyle: 'border-violet-soft-600 bg-violet-soft-50 text-violet-soft-700 ring-1 ring-violet-soft-400/40',
  },
  {
    id: 'practice',
    icon: ClipboardCheck,
    activeStyle: 'border-royal-600 bg-royal-50 text-royal-700 ring-1 ring-royal-500/30',
  },
  {
    id: 'doubt',
    icon: HelpCircle,
    activeStyle: 'border-navy-700 bg-navy-900/6 text-navy-900 ring-1 ring-navy-700/25',
  },
  {
    id: 'examples',
    icon: Globe,
    activeStyle: 'border-progress-600 bg-progress-50 text-progress-700 ring-1 ring-progress-500/30',
  },
]

export function LearningModeSelector({
  selectedMode,
  onSelectMode,
}: LearningModeSelectorProps) {
  const { language } = useLanguage()
  const mt = MENTOR_TRANSLATIONS[language]

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
        {mt.selectors.modeHeading}
      </p>
      <div
        className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
        role="group"
        aria-label={mt.selectors.modeHeading}
      >
        {MODE_ORDER.map(({ id, icon: Icon, activeStyle }) => {
          const active = selectedMode === id
          const info = mt.modes[id]
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectMode(id)}
              aria-pressed={active}
              className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600 ${
                active
                  ? activeStyle
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-semibold leading-tight">
                  {info.label}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                  {info.description}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

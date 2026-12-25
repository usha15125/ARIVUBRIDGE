import { ChevronDown } from 'lucide-react'
import {
  ASSESSMENT_SUBJECTS,
  ASSESSMENT_TOPICS,
} from '../../data/assessmentQuestionBank'
import { useLanguage } from '../../hooks/useLanguage'
import { FACULTY_TRANSLATIONS } from '../../i18n/facultyTranslations'
import type { SubjectId } from '../../types/assessment'
import type { FacultyClass } from '../../types/faculty'

interface ClassSelectorProps {
  classes: FacultyClass[]
  selectedClassId: string
  subjectFilter: 'all' | SubjectId
  topicFilter: 'all' | string
  totalStudents: number
  totalAttempts: number
  onClassChange: (classId: string) => void
  onSubjectChange: (subject: 'all' | SubjectId) => void
  onTopicChange: (topic: 'all' | string) => void
}

export function ClassSelector({
  classes,
  selectedClassId,
  subjectFilter,
  topicFilter,
  totalStudents,
  totalAttempts,
  onClassChange,
  onSubjectChange,
  onTopicChange,
}: ClassSelectorProps) {
  const { language } = useLanguage()
  const ft = FACULTY_TRANSLATIONS[language]
  const activeClass = classes.find((c) => c.id === selectedClassId) ?? classes[0]

  const classSubjects = ASSESSMENT_SUBJECTS.filter((s) =>
    activeClass.subjectIds.includes(s.id),
  )
  const availableTopics = ASSESSMENT_TOPICS.filter((t) =>
    subjectFilter === 'all'
      ? activeClass.subjectIds.includes(t.subjectId)
      : t.subjectId === subjectFilter,
  )

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)] sm:p-5">
      <div className="grid gap-3 md:grid-cols-12">
        <div className="space-y-1 md:col-span-5">
          <label
            htmlFor="faculty-class-select"
            className="block text-xs font-semibold text-slate-700"
          >
            {ft.selector.classLabel}
          </label>
          <div className="relative">
            <select
              id="faculty-class-select"
              value={selectedClassId}
              onChange={(e) => onClassChange(e.target.value)}
              className="h-10 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-3 pr-8 text-sm font-medium text-navy-900 hover:border-slate-500 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name[language]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="space-y-1 md:col-span-3">
          <label
            htmlFor="faculty-subject-select"
            className="block text-xs font-semibold text-slate-700"
          >
            {ft.selector.subjectLabel}
          </label>
          <div className="relative">
            <select
              id="faculty-subject-select"
              value={subjectFilter}
              onChange={(e) =>
                onSubjectChange(e.target.value as 'all' | SubjectId)
              }
              className="h-10 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-3 pr-8 text-sm font-medium text-navy-900 hover:border-slate-500 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
            >
              <option value="all">{ft.selector.allSubjects}</option>
              {classSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title[language]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="space-y-1 md:col-span-4">
          <label
            htmlFor="faculty-topic-select"
            className="block text-xs font-semibold text-slate-700"
          >
            {ft.selector.topicLabel}
          </label>
          <div className="relative">
            <select
              id="faculty-topic-select"
              value={topicFilter}
              onChange={(e) => onTopicChange(e.target.value)}
              className="h-10 w-full appearance-none rounded-lg border border-slate-400/80 bg-white pl-3 pr-8 text-sm font-medium text-navy-900 hover:border-slate-500 focus:border-royal-600 focus:outline-none focus:ring-2 focus:ring-royal-100"
            >
              <option value="all">{ft.selector.allTopics}</option>
              {availableTopics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name[language]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
        <span>
          <strong className="text-navy-900">{totalStudents}</strong>{' '}
          {ft.selector.demoStudentsMeta}
        </span>
        <span>
          <strong className="text-navy-900">{totalAttempts}</strong>{' '}
          {ft.selector.recordsMeta}
        </span>
        <span className="text-slate-500">{activeClass.programme[language]}</span>
      </div>
    </div>
  )
}

import { Info } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AssessmentResultsView } from '../../components/assessment/AssessmentResultsView'
import { QuestionRunner } from '../../components/assessment/QuestionRunner'
import { SubjectSelectionView } from '../../components/assessment/SubjectSelectionView'
import { TopicSelectionView } from '../../components/assessment/TopicSelectionView'
import { useLanguage } from '../../hooks/useLanguage'
import { ASSESSMENT_TRANSLATIONS } from '../../i18n/assessmentTranslations'
import {
  evaluateAssessment,
  getAssessmentSubjects,
  getQuestionsForSelection,
  getSubjectById,
  getTopicsForSubject,
} from '../../services/assessmentService'
import { saveSessionAssessmentEvidence } from '../../services/lgfService'
import type {
  AssessmentQuestion,
  AssessmentResultSummary,
  SubjectId,
} from '../../types/assessment'

type AssessmentStage = 'subjects' | 'topics' | 'quiz' | 'results'

export function DiagnosticAssessmentPage() {
  const { language } = useLanguage()
  const at = ASSESSMENT_TRANSLATIONS[language]
  const navigate = useNavigate()
  const { subjectId: routeSubjectId } = useParams<{ subjectId?: string }>()

  const subjects = getAssessmentSubjects()
  const routeSubject = getSubjectById(routeSubjectId)

  const [stage, setStage] = useState<AssessmentStage>(
    routeSubject ? 'topics' : 'subjects',
  )
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>(() =>
    routeSubject ? getTopicsForSubject(routeSubject.id).map((t) => t.id) : [],
  )
  const [trackedSubjectId, setTrackedSubjectId] = useState<SubjectId | null>(
    routeSubject?.id ?? null,
  )
  const [activeQuestions, setActiveQuestions] = useState<AssessmentQuestion[]>(
    [],
  )
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [result, setResult] = useState<AssessmentResultSummary | null>(null)

  const activeSubject = routeSubject
  const activeTopics = activeSubject
    ? getTopicsForSubject(activeSubject.id)
    : []

  // Sync topic defaults whenever URL subject changes (e.g., direct link or browser back)
  if ((activeSubject?.id ?? null) !== trackedSubjectId) {
    setTrackedSubjectId(activeSubject?.id ?? null)
    if (activeSubject) {
      setSelectedTopicIds(getTopicsForSubject(activeSubject.id).map((t) => t.id))
      setStage('topics')
    } else {
      setSelectedTopicIds([])
      setStage('subjects')
    }
    setActiveQuestions([])
    setAnswers({})
    setResult(null)
    setCurrentIndex(0)
  }

  const effectiveStage: AssessmentStage = !activeSubject
    ? 'subjects'
    : stage === 'subjects'
      ? 'topics'
      : stage

  const handleSelectSubject = (subjectId: SubjectId) => {
    navigate(`/dashboard/assessment/${subjectId}`)
  }

  const handleBackToSubjects = () => {
    navigate('/dashboard/assessment')
  }

  const handleToggleTopic = (topicId: string) => {
    setSelectedTopicIds((prev) =>
      prev.includes(topicId)
        ? prev.filter((id) => id !== topicId)
        : [...prev, topicId],
    )
  }

  const handleSelectAllTopics = () => {
    if (!activeSubject) return
    setSelectedTopicIds(activeTopics.map((topic) => topic.id))
  }

  const handleClearTopics = () => {
    setSelectedTopicIds([])
  }

  const handleStartQuiz = () => {
    if (!activeSubject || selectedTopicIds.length === 0) return
    const questions = getQuestionsForSelection(
      activeSubject.id,
      selectedTopicIds,
    )
    if (questions.length === 0) return
    setActiveQuestions(questions)
    setAnswers({})
    setCurrentIndex(0)
    setResult(null)
    setStage('quiz')
  }

  const handleSelectAnswer = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }))
  }

  const handleConfirmSubmit = () => {
    if (!activeSubject || activeQuestions.length === 0) return
    const summary = evaluateAssessment(
      activeSubject.id,
      activeQuestions,
      answers,
    )
    saveSessionAssessmentEvidence(summary.evidenceRecords)
    setResult(summary)
    setStage('results')
  }

  const handleRetake = () => {
    if (!activeSubject) return
    const topicIds =
      selectedTopicIds.length > 0
        ? selectedTopicIds
        : activeTopics.map((t) => t.id)
    setSelectedTopicIds(topicIds)
    setActiveQuestions(getQuestionsForSelection(activeSubject.id, topicIds))
    setAnswers({})
    setCurrentIndex(0)
    setResult(null)
    setStage('quiz')
  }

  const stepOrder: AssessmentStage[] = ['subjects', 'topics', 'quiz', 'results']
  const activeStepIndex = stepOrder.indexOf(effectiveStage)

  return (
    <div className="space-y-6">
      {/* Honest Demonstration Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-violet-soft-100 bg-violet-soft-50/70 px-4 py-3 text-sm text-slate-700">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-violet-soft-600"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          <strong className="font-semibold text-navy-900">
            {at.banner.title}:
          </strong>{' '}
          {at.banner.message}
        </p>
      </div>

      {/* 4-Step Flow Indicator */}
      <ol
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        aria-label={at.banner.title}
      >
        {stepOrder.map((stepId, idx) => {
          const isCurrent = idx === activeStepIndex
          const isCompleted = idx < activeStepIndex
          return (
            <li
              key={stepId}
              aria-current={isCurrent ? 'step' : undefined}
              className={`rounded-lg border px-3 py-2 text-center text-xs font-semibold transition-colors ${
                isCurrent
                  ? 'border-royal-600 bg-royal-50 text-royal-700'
                  : isCompleted
                    ? 'border-progress-100 bg-progress-50 text-progress-700'
                    : 'border-slate-200 bg-white text-slate-500'
              }`}
            >
              {at.steps[stepId]}
            </li>
          )
        })}
      </ol>

      {effectiveStage === 'subjects' && (
        <SubjectSelectionView
          subjects={subjects}
          onSelectSubject={handleSelectSubject}
        />
      )}

      {effectiveStage === 'topics' && activeSubject && (
        <TopicSelectionView
          subject={activeSubject}
          topics={activeTopics}
          selectedTopicIds={selectedTopicIds}
          onToggleTopic={handleToggleTopic}
          onSelectAll={handleSelectAllTopics}
          onClearAll={handleClearTopics}
          onBack={handleBackToSubjects}
          onStart={handleStartQuiz}
        />
      )}

      {effectiveStage === 'quiz' &&
        activeSubject &&
        activeQuestions.length > 0 && (
          <QuestionRunner
            subject={activeSubject}
            topics={activeTopics}
            questions={activeQuestions}
            currentIndex={currentIndex}
            answers={answers}
            onSelectAnswer={handleSelectAnswer}
            onNavigate={setCurrentIndex}
            onBackToTopics={() => setStage('topics')}
            onConfirmSubmit={handleConfirmSubmit}
          />
        )}

      {effectiveStage === 'results' && activeSubject && result && (
        <AssessmentResultsView
          subject={activeSubject}
          result={result}
          onRetake={handleRetake}
          onChooseAnotherSubject={handleBackToSubjects}
        />
      )}
    </div>
  )
}

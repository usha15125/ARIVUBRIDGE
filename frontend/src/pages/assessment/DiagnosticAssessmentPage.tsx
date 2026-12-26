import { AlertCircle, Info, Loader2, RefreshCw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AssessmentHistoryPanel } from '../../components/assessment/AssessmentHistoryPanel'
import { AssessmentResultsView } from '../../components/assessment/AssessmentResultsView'
import { QuestionRunner } from '../../components/assessment/QuestionRunner'
import { SubjectSelectionView } from '../../components/assessment/SubjectSelectionView'
import { TopicSelectionView } from '../../components/assessment/TopicSelectionView'
import { useAuth } from '../../hooks/useAuth'
import { useLanguage } from '../../hooks/useLanguage'
import { ASSESSMENT_TRANSLATIONS } from '../../i18n/assessmentTranslations'
import { PERSISTENT_ASSESSMENT_TRANSLATIONS } from '../../i18n/persistentAssessmentTranslations'
import {
  createAssessmentSession,
  fetchAssessmentHistory,
  fetchAssessmentSessionResults,
  fetchAssessmentSubjects,
  fetchAssessmentTopics,
  submitAssessmentSession,
} from '../../services/apiClient'
import {
  mapApiPublicQuestion,
  mapApiResultsToSummary,
  mapApiSubject,
  mapApiTopic,
} from '../../services/assessmentApiMapper'
import type {
  AssessmentQuestion,
  AssessmentResultSummary,
  AssessmentSubject,
  AssessmentTopic,
  SubjectId,
} from '../../types/assessment'
import type { ApiAssessmentHistoryItem } from '../../types/assessmentApi'

type AssessmentStage = 'subjects' | 'topics' | 'quiz' | 'results'

export function DiagnosticAssessmentPage() {
  const { language } = useLanguage()
  const { session } = useAuth()
  const at = ASSESSMENT_TRANSLATIONS[language]
  const pat = PERSISTENT_ASSESSMENT_TRANSLATIONS[language]
  const navigate = useNavigate()
  const { subjectId: routeSubjectId } = useParams<{ subjectId?: string }>()

  const accessToken = session?.access_token ?? null

  const [subjects, setSubjects] = useState<AssessmentSubject[]>([])
  const [questionCounts, setQuestionCounts] = useState<Record<string, number>>({})
  const [topicsBySubject, setTopicsBySubject] = useState<
    Record<string, AssessmentTopic[]>
  >({})
  const [subjectsLoading, setSubjectsLoading] = useState(true)
  const [subjectsError, setSubjectsError] = useState(false)
  const [subjectsReload, setSubjectsReload] = useState(0)

  const [history, setHistory] = useState<ApiAssessmentHistoryItem[]>([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState(false)
  const [historyReload, setHistoryReload] = useState(0)

  const [stage, setStage] = useState<AssessmentStage>('subjects')
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>([])
  const [trackedSubjectId, setTrackedSubjectId] = useState<SubjectId | null>(null)

  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [activeQuestions, setActiveQuestions] = useState<AssessmentQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [result, setResult] = useState<AssessmentResultSummary | null>(null)
  const [resultSubject, setResultSubject] = useState<AssessmentSubject | null>(null)

  const [actionLoading, setActionLoading] = useState<
    'starting' | 'submitting' | 'results' | null
  >(null)
  const [actionError, setActionError] = useState<string | null>(null)

  // Load subjects + topic metadata from FastAPI.
  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    void fetchAssessmentSubjects(accessToken, controller.signal)
      .then(async (apiSubjects) => {
        if (controller.signal.aborted) return
        const mappedSubjects = apiSubjects.map(mapApiSubject)
        const counts: Record<string, number> = {}
        for (const s of apiSubjects) {
          counts[s.id] = s.question_count
        }
        const topicEntries = await Promise.all(
          apiSubjects.map(async (s) => {
            const list = await fetchAssessmentTopics(
              accessToken,
              s.id,
              controller.signal,
            )
            return [s.id, list.map(mapApiTopic)] as const
          }),
        )
        if (controller.signal.aborted) return
        setSubjects(mappedSubjects)
        setQuestionCounts(counts)
        setTopicsBySubject(Object.fromEntries(topicEntries))
        setSubjectsError(false)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setSubjectsError(true)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setSubjectsLoading(false)
        }
      })
    return () => controller.abort()
  }, [accessToken, subjectsReload])

  // Load authenticated student's assessment history from FastAPI.
  useEffect(() => {
    if (!accessToken) return
    const controller = new AbortController()
    void fetchAssessmentHistory(accessToken, controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return
        setHistory(items)
        setHistoryError(false)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setHistoryError(true)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setHistoryLoading(false)
        }
      })
    return () => controller.abort()
  }, [accessToken, historyReload])

  const routeSubject = subjects.find((s) => s.id === routeSubjectId)
  const activeSubject = routeSubject ?? resultSubject ?? undefined
  const activeTopics = routeSubject
    ? topicsBySubject[routeSubject.id] ?? []
    : []

  if ((routeSubject?.id ?? null) !== trackedSubjectId && stage !== 'results') {
    setTrackedSubjectId(routeSubject?.id ?? null)
    if (routeSubject) {
      setSelectedTopicIds(
        (topicsBySubject[routeSubject.id] ?? []).map((t) => t.id),
      )
      setStage('topics')
    } else {
      setSelectedTopicIds([])
      setStage('subjects')
    }
    setActiveSessionId(null)
    setActiveQuestions([])
    setAnswers({})
    setResult(null)
    setCurrentIndex(0)
    setActionError(null)
  }

  const effectiveStage: AssessmentStage =
    stage === 'results' && result
      ? 'results'
      : !routeSubject
        ? 'subjects'
        : stage === 'subjects'
          ? 'topics'
          : stage

  const handleSelectSubject = (subjectId: SubjectId) => {
    setResult(null)
    setResultSubject(null)
    setActionError(null)
    navigate(`/dashboard/assessment/${subjectId}`)
  }

  const handleBackToSubjects = () => {
    setResult(null)
    setResultSubject(null)
    setActiveSessionId(null)
    setActionError(null)
    setStage('subjects')
    navigate('/dashboard/assessment')
  }

  const handleToggleTopic = (topicId: string) => {
    setSelectedTopicIds((prev) =>
      prev.includes(topicId)
        ? prev.filter((id) => id !== topicId)
        : [...prev, topicId],
    )
  }

  const handleStartQuiz = async () => {
    if (!routeSubject || selectedTopicIds.length === 0 || !accessToken) return
    if (actionLoading) return

    setActionLoading('starting')
    setActionError(null)
    try {
      const created = await createAssessmentSession(
        accessToken,
        routeSubject.id,
        selectedTopicIds,
      )
      setActiveSessionId(created.session_id)
      setActiveQuestions(created.questions.map(mapApiPublicQuestion))
      setAnswers({})
      setCurrentIndex(0)
      setResult(null)
      setResultSubject(routeSubject)
      setStage('quiz')
      setHistoryReload((c) => c + 1)
    } catch {
      setActionError(pat.loadErrorTitle)
    } finally {
      setActionLoading(null)
    }
  }

  const handleSelectAnswer = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }))
  }

  const handleConfirmSubmit = async () => {
    if (!activeSessionId || !accessToken || actionLoading) return
    setActionLoading('submitting')
    setActionError(null)
    try {
      const payload: Record<string, string | null> = {}
      for (const q of activeQuestions) {
        payload[q.id] = answers[q.id] ?? null
      }
      const submitted = await submitAssessmentSession(
        accessToken,
        activeSessionId,
        payload,
      )
      setResult(mapApiResultsToSummary(submitted))
      setStage('results')
      setHistoryReload((c) => c + 1)
    } catch {
      setActionError(pat.submitErrorTitle)
    } finally {
      setActionLoading(null)
    }
  }

  const handleViewHistoryResults = async (item: ApiAssessmentHistoryItem) => {
    if (!accessToken || actionLoading) return
    setActionLoading('results')
    setActionError(null)
    try {
      const savedResults = await fetchAssessmentSessionResults(
        accessToken,
        item.session_id,
      )
      const matchedSubject =
        subjects.find((s) => s.id === item.subject_id) ?? null
      setResultSubject(matchedSubject)
      setResult(mapApiResultsToSummary(savedResults))
      setStage('results')
    } catch {
      setActionError(pat.loadErrorTitle)
    } finally {
      setActionLoading(null)
    }
  }

  const handleRetake = () => {
    if (!activeSubject) return
    setResult(null)
    setActiveSessionId(null)
    setStage('topics')
    navigate(`/dashboard/assessment/${activeSubject.id}`)
  }

  const stepOrder: AssessmentStage[] = ['subjects', 'topics', 'quiz', 'results']
  const activeStepIndex = stepOrder.indexOf(effectiveStage)

  return (
    <div className="space-y-6">
      {/* Live Persistence Banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-violet-soft-100 bg-violet-soft-50/70 px-4 py-3 text-sm text-slate-700">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-violet-soft-600"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          <strong className="font-semibold text-navy-900">
            {pat.liveBannerTitle}:
          </strong>{' '}
          {pat.liveBannerMessage}
        </p>
      </div>

      {/* 4-Step Flow Indicator */}
      <ol
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        aria-label={pat.liveBannerTitle}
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

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <p className="font-medium">{actionError}</p>
        </div>
      )}

      {actionLoading && (
        <div className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          <Loader2
            className="h-4 w-4 animate-spin text-royal-600"
            aria-hidden="true"
          />
          <span>
            {actionLoading === 'starting'
              ? pat.startingSession
              : actionLoading === 'submitting'
                ? pat.submittingAnswers
                : pat.loadingResults}
          </span>
        </div>
      )}

      {subjectsLoading && (
        <div className="flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white p-10 text-sm text-slate-600">
          <Loader2
            className="h-4 w-4 animate-spin text-royal-600"
            aria-hidden="true"
          />
          <span>{pat.loadingSubjects}</span>
        </div>
      )}

      {!subjectsLoading && subjectsError && (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <p className="font-semibold">{pat.loadErrorTitle}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubjectsLoading(true)
              setSubjectsError(false)
              setSubjectsReload((c) => c + 1)
            }}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-royal-700"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{pat.retryButton}</span>
          </button>
        </div>
      )}

      {!subjectsLoading && !subjectsError && (
        <>
          {effectiveStage === 'subjects' && (
            <div className="space-y-6">
              <SubjectSelectionView
                subjects={subjects}
                questionCounts={questionCounts}
                topicsBySubject={topicsBySubject}
                onSelectSubject={handleSelectSubject}
              />
              <AssessmentHistoryPanel
                items={history}
                loading={historyLoading}
                error={historyError}
                onRetry={() => {
                  setHistoryLoading(true)
                  setHistoryError(false)
                  setHistoryReload((c) => c + 1)
                }}
                onViewResults={(item) => void handleViewHistoryResults(item)}
              />
            </div>
          )}

          {effectiveStage === 'topics' && routeSubject && (
            <TopicSelectionView
              subject={routeSubject}
              topics={activeTopics}
              selectedTopicIds={selectedTopicIds}
              onToggleTopic={handleToggleTopic}
              onSelectAll={() =>
                setSelectedTopicIds(activeTopics.map((topic) => topic.id))
              }
              onClearAll={() => setSelectedTopicIds([])}
              onBack={handleBackToSubjects}
              onStart={() => void handleStartQuiz()}
            />
          )}

          {effectiveStage === 'quiz' &&
            routeSubject &&
            activeQuestions.length > 0 && (
              <QuestionRunner
                subject={routeSubject}
                topics={activeTopics}
                questions={activeQuestions}
                currentIndex={currentIndex}
                answers={answers}
                onSelectAnswer={handleSelectAnswer}
                onNavigate={setCurrentIndex}
                onBackToTopics={() => setStage('topics')}
                onConfirmSubmit={() => void handleConfirmSubmit()}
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
        </>
      )}
    </div>
  )
}

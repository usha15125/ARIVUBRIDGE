import {
  ASSESSMENT_QUESTIONS,
  ASSESSMENT_SUBJECTS,
  ASSESSMENT_TOPICS,
} from '../data/assessmentQuestionBank'
import type {
  AssessmentEvidenceRecord,
  AssessmentQuestion,
  AssessmentResultSummary,
  AssessmentSubject,
  AssessmentTopic,
  ConceptInsight,
  QuestionReviewItem,
  SubjectId,
  TopicPerformance,
} from '../types/assessment'

const DEMO_STUDENT_ID_PLACEHOLDER = 'demo-student-unauthenticated'

/**
 * Assessment service boundary for Phase 5.
 *
 * Future FastAPI integration points:
 * - GET  `${import.meta.env.VITE_API_BASE_URL}/api/v1/assessments/subjects`
 * - GET  `${import.meta.env.VITE_API_BASE_URL}/api/v1/assessments/{subjectId}/questions`
 * - POST `${import.meta.env.VITE_API_BASE_URL}/api/v1/assessments/submit`
 *        (payload: AssessmentEvidenceRecord[])
 */
export function getAssessmentSubjects(): AssessmentSubject[] {
  return ASSESSMENT_SUBJECTS
}

export function getSubjectById(
  subjectId?: string,
): AssessmentSubject | undefined {
  return ASSESSMENT_SUBJECTS.find((subject) => subject.id === subjectId)
}

export function getTopicsForSubject(subjectId: SubjectId): AssessmentTopic[] {
  return ASSESSMENT_TOPICS.filter((topic) => topic.subjectId === subjectId)
}

export function getQuestionsForSelection(
  subjectId: SubjectId,
  selectedTopicIds: string[],
): AssessmentQuestion[] {
  if (selectedTopicIds.length === 0) {
    return ASSESSMENT_QUESTIONS.filter(
      (question) => question.subjectId === subjectId,
    )
  }
  const topicSet = new Set(selectedTopicIds)
  return ASSESSMENT_QUESTIONS.filter(
    (question) =>
      question.subjectId === subjectId && topicSet.has(question.topicId),
  )
}

export function getQuestionCountForSubject(subjectId: SubjectId): number {
  return ASSESSMENT_QUESTIONS.filter(
    (question) => question.subjectId === subjectId,
  ).length
}

export function evaluateAssessment(
  subjectId: SubjectId,
  questions: AssessmentQuestion[],
  selectedAnswers: Record<string, string>,
): AssessmentResultSummary {
  const completedAt = new Date().toISOString()
  const topicLookup = new Map<string, AssessmentTopic>()
  for (const topic of getTopicsForSubject(subjectId)) {
    topicLookup.set(topic.id, topic)
  }

  let correctCount = 0
  let incorrectCount = 0
  let unansweredCount = 0

  const reviews: QuestionReviewItem[] = []
  const evidenceRecords: AssessmentEvidenceRecord[] = []
  const strengths: ConceptInsight[] = []
  const provisionalGaps: ConceptInsight[] = []
  const topicStats = new Map<
    string,
    { total: number; correct: number; incorrect: number }
  >()

  for (const question of questions) {
    const selectedOptionId = selectedAnswers[question.id] ?? null
    const isCorrect = selectedOptionId === question.correctOptionId

    if (selectedOptionId === null) {
      unansweredCount += 1
      incorrectCount += 1
    } else if (isCorrect) {
      correctCount += 1
    } else {
      incorrectCount += 1
    }

    const currentTopicStat = topicStats.get(question.topicId) ?? {
      total: 0,
      correct: 0,
      incorrect: 0,
    }
    currentTopicStat.total += 1
    if (isCorrect) {
      currentTopicStat.correct += 1
    } else {
      currentTopicStat.incorrect += 1
    }
    topicStats.set(question.topicId, currentTopicStat)

    const topic = topicLookup.get(question.topicId)
    const topicName = topic?.name ?? {
      en: question.topicId,
      ta: question.topicId,
      hi: question.topicId,
    }

    const insight: ConceptInsight = {
      conceptId: question.conceptId,
      conceptLabel: question.conceptLabel,
      topicId: question.topicId,
      topicName,
      difficulty: question.difficulty,
      prerequisiteConceptIds: question.prerequisiteConceptIds,
      status: isCorrect ? 'strength' : 'provisional_gap',
      isProvisional: true,
    }

    if (isCorrect) {
      strengths.push(insight)
    } else {
      provisionalGaps.push(insight)
    }

    reviews.push({
      question,
      selectedOptionId,
      isCorrect,
    })

    evidenceRecords.push({
      studentIdPlaceholder: DEMO_STUDENT_ID_PLACEHOLDER,
      subjectId: question.subjectId,
      topicId: question.topicId,
      conceptId: question.conceptId,
      questionId: question.id,
      selectedOptionId,
      correctOptionId: question.correctOptionId,
      isCorrect,
      difficulty: question.difficulty,
      answeredAt: completedAt,
      prerequisiteConceptIds: [...question.prerequisiteConceptIds],
    })
  }

  const topicPerformance: TopicPerformance[] = Array.from(
    topicStats.entries(),
  ).map(([topicId, stat]) => {
    const topic = topicLookup.get(topicId)
    return {
      topicId,
      topicName: topic?.name ?? { en: topicId, ta: topicId, hi: topicId },
      total: stat.total,
      correct: stat.correct,
      incorrect: stat.incorrect,
      scorePercent:
        stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
    }
  })

  const totalQuestions = questions.length
  const scorePercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0

  return {
    isSampleDemonstration: true,
    isProvisional: true,
    subjectId,
    totalQuestions,
    correctCount,
    incorrectCount,
    unansweredCount,
    scorePercent,
    completedAt,
    topicPerformance,
    strengths,
    provisionalGaps,
    reviews,
    evidenceRecords,
  }
}

import type {
  AnswerOption,
  AssessmentQuestion,
  AssessmentResultSummary,
  AssessmentSubject,
  AssessmentTopic,
  ConceptInsight,
  SubjectId,
} from '../types/assessment'
import type {
  ApiAssessmentQuestionPublic,
  ApiAssessmentSessionResults,
  ApiAssessmentSubject,
  ApiAssessmentTopic,
} from '../types/assessmentApi'

const ACCENT_BY_SUBJECT: Record<SubjectId, AssessmentSubject['accent']> = {
  statistics: 'cyan',
  computer_science: 'royal',
  data_science: 'violet',
}

function toFourOptions(
  raw: Array<{ id: string; label: { en: string; ta: string; hi: string } }>,
): [AnswerOption, AnswerOption, AnswerOption, AnswerOption] {
  const padded = [...raw]
  while (padded.length < 4) {
    padded.push({
      id: `opt-${padded.length}`,
      label: { en: '', ta: '', hi: '' },
    })
  }
  return [padded[0], padded[1], padded[2], padded[3]]
}

export function mapApiSubject(item: ApiAssessmentSubject): AssessmentSubject {
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    availability: 'available',
    accent: ACCENT_BY_SUBJECT[item.id] ?? 'royal',
    estimatedMinutes: item.estimated_minutes,
    topicIds: item.topic_ids,
  }
}

export function mapApiTopic(item: ApiAssessmentTopic): AssessmentTopic {
  return {
    id: item.id,
    subjectId: item.subject_id,
    name: item.name,
    description: item.description,
    conceptIds: item.concept_ids,
  }
}

/**
 * Converts a pre-submission API question into the UI QuestionRunner shape.
 * correctOptionId and explanation remain intentionally blank because the backend
 * never reveals answer keys before submission.
 */
export function mapApiPublicQuestion(
  item: ApiAssessmentQuestionPublic,
): AssessmentQuestion {
  return {
    id: item.id,
    subjectId: item.subject_id,
    topicId: item.topic_id,
    conceptId: item.concept_id,
    conceptLabel: item.concept_label,
    prerequisiteConceptIds: item.prerequisite_concept_ids,
    difficulty: item.difficulty,
    prompt: item.prompt,
    options: toFourOptions(
      item.options.map((o) => ({
        id: o.id,
        label: {
          en: o.label.en ?? '',
          ta: o.label.ta ?? o.label.en ?? '',
          hi: o.label.hi ?? o.label.en ?? '',
        },
      })),
    ),
    correctOptionId: '',
    explanation: { en: '', ta: '', hi: '' },
  }
}

export function mapApiResultsToSummary(
  data: ApiAssessmentSessionResults,
): AssessmentResultSummary {
  const topicNameById = new Map(
    data.topic_performance.map((t) => [t.topic_id, t.topic_name]),
  )

  const strengths: ConceptInsight[] = []
  const provisionalGaps: ConceptInsight[] = []

  const reviews = data.reviews.map((rev) => {
    const insight: ConceptInsight = {
      conceptId: rev.concept_id,
      conceptLabel: rev.concept_label,
      topicId: rev.topic_id,
      topicName: topicNameById.get(rev.topic_id) ?? {
        en: rev.topic_id,
        ta: rev.topic_id,
        hi: rev.topic_id,
      },
      difficulty: rev.difficulty,
      prerequisiteConceptIds: rev.prerequisite_concept_ids,
      status: rev.is_correct ? 'strength' : 'provisional_gap',
      isProvisional: true,
    }
    if (rev.is_correct) {
      strengths.push(insight)
    } else {
      provisionalGaps.push(insight)
    }

    return {
      question: {
        id: rev.question_id,
        subjectId: rev.subject_id,
        topicId: rev.topic_id,
        conceptId: rev.concept_id,
        conceptLabel: rev.concept_label,
        prerequisiteConceptIds: rev.prerequisite_concept_ids,
        difficulty: rev.difficulty,
        prompt: rev.prompt,
        options: toFourOptions(
          rev.options.map((o) => ({
            id: o.id,
            label: {
              en: o.label.en ?? '',
              ta: o.label.ta ?? o.label.en ?? '',
              hi: o.label.hi ?? o.label.en ?? '',
            },
          })),
        ),
        correctOptionId: rev.correct_option_id,
        explanation: rev.explanation,
      },
      selectedOptionId: rev.selected_option_id,
      isCorrect: rev.is_correct,
    }
  })

  return {
    isSampleDemonstration: false,
    isProvisional: true,
    subjectId: data.subject_id,
    totalQuestions: data.total_questions,
    correctCount: data.correct_count,
    incorrectCount: data.incorrect_count,
    unansweredCount: data.unanswered_count,
    scorePercent: Math.round(data.score_percent),
    completedAt: data.submitted_at,
    topicPerformance: data.topic_performance.map((t) => ({
      topicId: t.topic_id,
      topicName: t.topic_name,
      total: t.total,
      correct: t.correct,
      incorrect: t.incorrect,
      scorePercent: Math.round(t.score_percent),
    })),
    strengths,
    provisionalGaps,
    reviews,
    evidenceRecords: data.evidence_records.map((ev) => ({
      studentIdPlaceholder: ev.student_id,
      subjectId: ev.subject_id,
      topicId: ev.topic_id,
      conceptId: ev.concept_id,
      questionId: ev.question_id,
      selectedOptionId: ev.selected_option_id,
      correctOptionId: ev.correct_option_id,
      isCorrect: ev.is_correct,
      difficulty: ev.difficulty,
      answeredAt: ev.answered_at,
      prerequisiteConceptIds: ev.prerequisite_concept_ids,
    })),
  }
}

import {
  ASSESSMENT_QUESTIONS,
  ASSESSMENT_SUBJECTS,
} from '../data/assessmentQuestionBank'
import type { AssessmentEvidenceRecord, SubjectId } from '../types/assessment'
import type {
  AcademicActivityRecord,
  AcademicMonitorSnapshot,
  AttentionIndicator,
  DailyActivityCount,
  LearningGoal,
  MonitorRecommendation,
  SubjectMonitorStats,
} from '../types/academicMonitor'
import type { LgfDataSource } from '../types/lgf'
import {
  analyzeLgfEvidence,
  getConceptLabelById,
  SAMPLE_LGF_EVIDENCE,
} from './lgfService'

const GOALS_STORAGE_KEY = 'arivubridge_learning_goals_v1'
let goalIdCounter = 0

/**
 * Future FastAPI integration endpoints:
 * - GET  `${import.meta.env.VITE_API_BASE_URL}/api/v1/academic-monitor/overview`
 * - GET  `${import.meta.env.VITE_API_BASE_URL}/api/v1/academic-monitor/activities`
 * - GET  `${import.meta.env.VITE_API_BASE_URL}/api/v1/academic-monitor/recommendations`
 * - GET  `${import.meta.env.VITE_API_BASE_URL}/api/v1/academic-monitor/goals`
 * - POST `${import.meta.env.VITE_API_BASE_URL}/api/v1/academic-monitor/goals`
 */

export function createGoalId(): string {
  goalIdCounter += 1
  return `goal-${Date.now()}-${goalIdCounter}`
}

export function loadLearningGoals(): LearningGoal[] {
  try {
    const raw = window.localStorage.getItem(GOALS_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed as LearningGoal[]
  } catch {
    return []
  }
}

export function saveLearningGoals(goals: LearningGoal[]): void {
  try {
    window.localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goals))
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

function buildActivitiesFromEvidence(
  records: AssessmentEvidenceRecord[],
  source: LgfDataSource,
): AcademicActivityRecord[] {
  const sorted = records
    .slice()
    .sort((a, b) => a.answeredAt.localeCompare(b.answeredAt))

  const seenConceptCounts = new Map<string, number>()
  const activities: AcademicActivityRecord[] = []

  for (let i = 0; i < sorted.length; i += 1) {
    const rec = sorted[i]
    const prevCount = seenConceptCounts.get(rec.conceptId) ?? 0
    seenConceptCounts.set(rec.conceptId, prevCount + 1)

    activities.push({
      id: `act-${source}-${rec.questionId}-${i}`,
      type: prevCount > 0 ? 'concept_reassessed' : 'assessment_completed',
      subjectId: rec.subjectId,
      conceptId: rec.conceptId,
      conceptLabel: getConceptLabelById(rec.conceptId),
      relatedAssessmentId: rec.questionId,
      timestamp: rec.answeredAt,
      source,
      isCorrect: rec.isCorrect,
    })
  }

  return activities
}

function buildActivitiesFromGoals(
  goals: LearningGoal[],
): AcademicActivityRecord[] {
  const result: AcademicActivityRecord[] = []
  for (const goal of goals) {
    result.push({
      id: `act-goal-create-${goal.id}`,
      type: 'goal_created',
      subjectId: goal.subjectId,
      conceptId: goal.conceptId,
      conceptLabel: goal.conceptId
        ? getConceptLabelById(goal.conceptId)
        : undefined,
      timestamp: goal.createdAt,
      source: 'local_goal',
      goalTitle: goal.title,
    })
    if (goal.completed && goal.completedAt) {
      result.push({
        id: `act-goal-done-${goal.id}`,
        type: 'goal_completed',
        subjectId: goal.subjectId,
        conceptId: goal.conceptId,
        conceptLabel: goal.conceptId
          ? getConceptLabelById(goal.conceptId)
          : undefined,
        timestamp: goal.completedAt,
        source: 'local_goal',
        goalTitle: goal.title,
      })
    }
  }
  return result
}

function buildSubjectStats(
  evidenceRecords: AssessmentEvidenceRecord[],
): SubjectMonitorStats[] {
  return ASSESSMENT_SUBJECTS.map((subject) => {
    const subjectQuestions = ASSESSMENT_QUESTIONS.filter(
      (q) => q.subjectId === subject.id,
    )
    const subjectRecords = evidenceRecords.filter(
      (r) => r.subjectId === subject.id,
    )
    const conceptAttemptCounts = new Map<string, number>()
    let correctCount = 0

    for (const r of subjectRecords) {
      conceptAttemptCounts.set(
        r.conceptId,
        (conceptAttemptCounts.get(r.conceptId) ?? 0) + 1,
      )
      if (r.isCorrect) correctCount += 1
    }

    const totalAttempts = subjectRecords.length
    const conceptsAssessed = conceptAttemptCounts.size
    const totalConcepts = subjectQuestions.length
    const reassessedConceptsCount = Array.from(
      conceptAttemptCounts.values(),
    ).filter((count) => count >= 2).length

    return {
      subjectId: subject.id,
      title: subject.title,
      totalAttempts,
      correctCount,
      conceptsAssessed,
      totalConcepts,
      evidenceCoveragePercent:
        totalConcepts > 0
          ? Math.round((conceptsAssessed / totalConcepts) * 100)
          : 0,
      accuracyPercent:
        totalAttempts > 0
          ? Math.round((correctCount / totalAttempts) * 100)
          : null,
      reassessedConceptsCount,
    }
  })
}

function buildDailyDistribution(
  activities: AcademicActivityRecord[],
  now: Date,
): { dailyDistribution: DailyActivityCount[]; activeDaysCount: number } {
  const countsByDay = new Map<string, number>()
  const days: DailyActivityCount[] = []

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now)
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - offset)
    const key = d.toISOString().slice(0, 10)
    countsByDay.set(key, 0)
    days.push({
      dateKey: key,
      label: key.slice(5),
      count: 0,
    })
  }

  for (const act of activities) {
    const dayKey = act.timestamp.slice(0, 10)
    if (countsByDay.has(dayKey)) {
      countsByDay.set(dayKey, (countsByDay.get(dayKey) ?? 0) + 1)
    }
  }

  const filled = days.map((d) => ({
    ...d,
    count: countsByDay.get(d.dateKey) ?? 0,
  }))
  const activeDaysCount = filled.filter((d) => d.count > 0).length

  return { dailyDistribution: filled, activeDaysCount }
}

/**
 * Computes the complete Academic Monitor snapshot strictly from the chosen
 * evidence source (NEVER silently mixing sample demo & real session records).
 */
export function buildAcademicMonitorSnapshot(
  source: LgfDataSource,
  sessionRecords: AssessmentEvidenceRecord[],
  localGoals: LearningGoal[],
): AcademicMonitorSnapshot {
  const evidenceRecords =
    source === 'session_assessment' ? sessionRecords : SAMPLE_LGF_EVIDENCE
  const lgf = analyzeLgfEvidence(evidenceRecords, source)

  const evidenceActivities = buildActivitiesFromEvidence(evidenceRecords, source)
  const goalActivities =
    source === 'session_assessment' ? buildActivitiesFromGoals(localGoals) : []

  const timeline = [...evidenceActivities, ...goalActivities].sort((a, b) =>
    b.timestamp.localeCompare(a.timestamp),
  )

  const now = new Date()
  const sevenDaysAgoMs = now.getTime() - 7 * 24 * 60 * 60 * 1000
  const recent7Days = timeline.filter(
    (act) => new Date(act.timestamp).getTime() >= sevenDaysAgoMs,
  )

  const { dailyDistribution, activeDaysCount } = buildDailyDistribution(
    timeline,
    now,
  )

  const uniqueAssessmentSessions = new Set(
    evidenceRecords.map((r) => `${r.subjectId}:${r.answeredAt.slice(0, 16)}`),
  ).size

  const conceptsPractisedIn7Days = new Set(
    recent7Days
      .filter((a) => Boolean(a.conceptId))
      .map((a) => a.conceptId as string),
  ).size

  const completedGoalsCount = localGoals.filter((g) => g.completed).length
  const activeGoalsCount = localGoals.filter((g) => !g.completed).length

  // Build explainable, cautious Early Attention Indicators
  const attentionIndicators: AttentionIndicator[] = []

  for (const gap of lgf.provisionalGaps) {
    attentionIndicators.push({
      id: `ind-gap-${gap.conceptId}`,
      kind: 'repeated_difficulty',
      subjectId: gap.subjectId,
      conceptId: gap.conceptId,
      titleText: gap.conceptLabel,
      observedKey: 'observedRepeated',
      evidenceSummary: `${gap.correctCount}/${gap.totalAttempts} (${gap.accuracyPercent ?? 0}%)`,
      reasonKey: 'reasonRepeated',
      actionPath: `/dashboard/assessment/${gap.subjectId}`,
      actionLabelKey: 'openAssessment',
    })
  }

  for (const prereq of lgf.prerequisiteInsights) {
    if (prereq.linkStatus === 'prerequisite_needs_practice') {
      attentionIndicators.push({
        id: `ind-prereq-${prereq.targetConceptId}-${prereq.prerequisiteId}`,
        kind: 'prerequisite_review',
        subjectId: prereq.targetSubjectId,
        conceptId: prereq.prerequisiteId,
        titleText: prereq.prerequisiteLabel,
        observedKey: 'observedPrereq',
        evidenceSummary: `${prereq.prerequisiteAttempts} (${prereq.prerequisiteAccuracyPercent ?? 0}%)`,
        reasonKey: 'reasonPrereq',
        actionPath: '/dashboard/knowledge-graph',
        actionLabelKey: 'openGraph',
      })
    }
  }

  for (const concept of lgf.concepts) {
    if (concept.status === 'developing' && concept.totalAttempts === 1) {
      attentionIndicators.push({
        id: `ind-low-${concept.conceptId}`,
        kind: 'insufficient_evidence',
        subjectId: concept.subjectId,
        conceptId: concept.conceptId,
        titleText: concept.conceptLabel,
        observedKey: 'observedSingle',
        evidenceSummary: '1 attempt',
        reasonKey: 'reasonSingle',
        actionPath: `/dashboard/assessment/${concept.subjectId}`,
        actionLabelKey: 'openAssessment',
      })
    }
  }

  const todayMs = new Date().setHours(0, 0, 0, 0)
  for (const goal of localGoals) {
    if (goal.completed) continue
    const targetMs = new Date(`${goal.targetDate}T00:00:00`).getTime()
    const daysLeft = Math.ceil((targetMs - todayMs) / (24 * 60 * 60 * 1000))
    if (Number.isFinite(daysLeft) && daysLeft <= 3) {
      attentionIndicators.push({
        id: `ind-goal-${goal.id}`,
        kind: 'goal_deadline_approaching',
        subjectId: goal.subjectId,
        conceptId: goal.conceptId,
        titleText: { en: goal.title, ta: goal.title, hi: goal.title },
        observedKey: 'observedDeadline',
        evidenceSummary: goal.targetDate,
        reasonKey: 'reasonDeadline',
        actionPath: `/dashboard/assessment/${goal.subjectId}`,
        actionLabelKey: 'openAssessment',
      })
    }
  }

  // Rule-based, explainable recommendations
  const recommendations: MonitorRecommendation[] = []
  const subjectTitleLookup = new Map<SubjectId, typeof ASSESSMENT_SUBJECTS[number]['title']>(
    ASSESSMENT_SUBJECTS.map((s) => [s.id, s.title]),
  )

  for (const rec of lgf.recommendations.slice(0, 5)) {
    const subjTitle = subjectTitleLookup.get(rec.subjectId) ?? {
      en: rec.subjectId,
      ta: rec.subjectId,
      hi: rec.subjectId,
    }
    if (rec.kind === 'revise_prerequisite') {
      recommendations.push({
        id: `mrec-${rec.id}`,
        kind: 'revisit_prerequisite',
        subjectId: rec.subjectId,
        conceptId: rec.conceptId,
        subjectLabel: subjTitle,
        conceptLabel: rec.conceptLabel,
        reasonKey: 'whyPrereq',
        actionPath: '/dashboard/knowledge-graph',
        actionLabelKey: 'openGraph',
      })
    } else if (rec.kind === 'practice_concept') {
      recommendations.push({
        id: `mrec-${rec.id}`,
        kind: 'practice_concept',
        subjectId: rec.subjectId,
        conceptId: rec.conceptId,
        subjectLabel: subjTitle,
        conceptLabel: rec.conceptLabel,
        reasonKey: 'whyPractice',
        actionPath: '/dashboard/mentor',
        actionLabelKey: 'openMentor',
      })
    } else if (rec.kind === 'gather_more_evidence') {
      recommendations.push({
        id: `mrec-${rec.id}`,
        kind: 'gather_evidence',
        subjectId: rec.subjectId,
        conceptId: rec.conceptId,
        subjectLabel: subjTitle,
        conceptLabel: rec.conceptLabel,
        reasonKey: 'whyEvidence',
        actionPath: `/dashboard/assessment/${rec.subjectId}`,
        actionLabelKey: 'openAssessment',
      })
    } else {
      recommendations.push({
        id: `mrec-${rec.id}`,
        kind: 'reassess_after_revision',
        subjectId: rec.subjectId,
        conceptId: rec.conceptId,
        subjectLabel: subjTitle,
        conceptLabel: rec.conceptLabel,
        reasonKey: 'whyReassess',
        actionPath: `/dashboard/assessment/${rec.subjectId}`,
        actionLabelKey: 'openAssessment',
      })
    }
  }

  if (activeGoalsCount > 0) {
    const firstActive = localGoals.find((g) => !g.completed)!
    const subjTitle = subjectTitleLookup.get(firstActive.subjectId) ?? {
      en: firstActive.subjectId,
      ta: firstActive.subjectId,
      hi: firstActive.subjectId,
    }
    recommendations.push({
      id: `mrec-goal-${firstActive.id}`,
      kind: 'review_goal',
      subjectId: firstActive.subjectId,
      conceptId: firstActive.conceptId,
      subjectLabel: subjTitle,
      conceptLabel: {
        en: firstActive.title,
        ta: firstActive.title,
        hi: firstActive.title,
      },
      reasonKey: 'whyGoal',
      actionPath: `/dashboard/assessment/${firstActive.subjectId}`,
      actionLabelKey: 'openAssessment',
    })
  }

  return {
    source,
    isSampleData: source === 'sample_demo',
    overview: {
      totalActivities: timeline.length,
      assessmentsCompleted: uniqueAssessmentSessions,
      conceptsAssessed: lgf.metrics.conceptsAssessed,
      activeGoals: activeGoalsCount,
      recentActivity: timeline[0] ?? null,
    },
    timeline,
    subjects: buildSubjectStats(evidenceRecords),
    weeklySummary: {
      hasSufficientData: activeDaysCount >= 2 || recent7Days.length >= 2,
      recordedActivities: recent7Days.length,
      assessmentsCompleted: uniqueAssessmentSessions,
      conceptsPractised: conceptsPractisedIn7Days,
      conceptsNeedingAttention: lgf.metrics.needsPracticeCount,
      completedGoals: completedGoalsCount,
      activeDaysCount,
      dailyDistribution,
    },
    attentionIndicators: attentionIndicators.slice(0, 6),
    recommendations: recommendations.slice(0, 6),
  }
}

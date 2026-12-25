import {
  ASSESSMENT_QUESTIONS,
  ASSESSMENT_SUBJECTS,
  ASSESSMENT_TOPICS,
} from '../data/assessmentQuestionBank'
import {
  FACULTY_DEMO_CLASSES,
  FICTIONAL_DEMO_STUDENTS,
} from '../data/facultyDemoData'
import type { SubjectId } from '../types/assessment'
import type {
  AssessmentOverviewRow,
  ClassConceptHeatmapRow,
  FacultyClass,
  FacultyDashboardSnapshot,
  FacultyInterventionNote,
  FacultyInterventionRecommendation,
  FacultyStudentSummary,
  SubjectClassPerformance,
  TopicClassPerformance,
} from '../types/faculty'
import type { LgfConceptStatus } from '../types/lgf'
import { analyzeLgfEvidence, getConceptLabelById } from './lgfService'

const FACULTY_NOTES_STORAGE_KEY = 'arivubridge_faculty_notes_v1'
let noteIdCounter = 0

/**
 * Future FastAPI endpoints (requires authenticated, role-verified faculty access):
 * - GET `${import.meta.env.VITE_API_BASE_URL}/api/v1/faculty/dashboard`
 * - GET `${import.meta.env.VITE_API_BASE_URL}/api/v1/faculty/classes`
 * - GET `${import.meta.env.VITE_API_BASE_URL}/api/v1/faculty/classes/{classId}/analytics`
 * - GET `${import.meta.env.VITE_API_BASE_URL}/api/v1/faculty/students/{studentId}`
 * - GET `${import.meta.env.VITE_API_BASE_URL}/api/v1/faculty/interventions`
 */

export function getFacultyDemoClasses(): FacultyClass[] {
  return FACULTY_DEMO_CLASSES
}

export function createFacultyNoteId(): string {
  noteIdCounter += 1
  return `fnote-${Date.now()}-${noteIdCounter}`
}

export function loadFacultyNotes(): FacultyInterventionNote[] {
  try {
    const raw = window.localStorage.getItem(FACULTY_NOTES_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed as FacultyInterventionNote[]
  } catch {
    return []
  }
}

export function saveFacultyNotes(notes: FacultyInterventionNote[]): void {
  try {
    window.localStorage.setItem(FACULTY_NOTES_STORAGE_KEY, JSON.stringify(notes))
  } catch {
    // Ignore storage errors
  }
}

export function buildFacultyDashboardSnapshot(
  classId: string,
  subjectFilter: 'all' | SubjectId,
  topicFilter: 'all' | string,
): FacultyDashboardSnapshot {
  const selectedClass =
    FACULTY_DEMO_CLASSES.find((c) => c.id === classId) ?? FACULTY_DEMO_CLASSES[0]
  const classStudents = FICTIONAL_DEMO_STUDENTS.filter(
    (s) => s.classId === selectedClass.id,
  )
  const totalStudents = classStudents.length

  const subjectLookup = new Map(
    ASSESSMENT_SUBJECTS.map((s) => [s.id, s.title]),
  )
  const topicLookup = new Map(ASSESSMENT_TOPICS.map((t) => [t.id, t.name]))

  const allowedSubjects =
    subjectFilter === 'all'
      ? selectedClass.subjectIds
      : selectedClass.subjectIds.filter((s) => s === subjectFilter)

  const filteredQuestions = ASSESSMENT_QUESTIONS.filter(
    (q) =>
      allowedSubjects.includes(q.subjectId) &&
      (topicFilter === 'all' || q.topicId === topicFilter),
  )

  const studentSummaries: FacultyStudentSummary[] = classStudents.map(
    (student) => {
      const relevantRecords = student.evidenceRecords.filter(
        (r) =>
          allowedSubjects.includes(r.subjectId) &&
          (topicFilter === 'all' || r.topicId === topicFilter),
      )
      const lgf = analyzeLgfEvidence(relevantRecords, 'sample_demo')
      const statusCounts: Record<LgfConceptStatus, number> = {
        strong_evidence: 0,
        developing: 0,
        needs_more_practice: 0,
        not_assessed: 0,
      }
      for (const q of filteredQuestions) {
        const match = lgf.concepts.find((c) => c.conceptId === q.conceptId)
        const st = match?.status ?? 'not_assessed'
        statusCounts[st] += 1
      }
      const totalAttempts = relevantRecords.length
      const correctCount = relevantRecords.filter((r) => r.isCorrect).length
      const sortedDates = relevantRecords
        .map((r) => r.answeredAt)
        .sort((a, b) => b.localeCompare(a))

      return {
        student,
        lgf,
        totalAttempts,
        accuracyPercent:
          totalAttempts > 0
            ? Math.round((correctCount / totalAttempts) * 100)
            : null,
        statusCounts,
        lastActivityAt: sortedDates[0] ?? null,
      }
    },
  )

  // Class Concept Heatmap using per-student LGF classifications
  const heatmapRows: ClassConceptHeatmapRow[] = filteredQuestions.map((q) => {
    let strongCount = 0
    let developingCount = 0
    let needsPracticeCount = 0
    let notAssessedCount = 0
    let sufficientEvidenceStudents = 0
    let insufficientEvidenceStudents = 0
    let aggAttempts = 0
    let aggCorrect = 0

    for (const summary of studentSummaries) {
      const concept = summary.lgf.concepts.find(
        (c) => c.conceptId === q.conceptId,
      )
      const status = concept?.status ?? 'not_assessed'
      if (status === 'strong_evidence') strongCount += 1
      else if (status === 'developing') developingCount += 1
      else if (status === 'needs_more_practice') needsPracticeCount += 1
      else notAssessedCount += 1

      if (concept && concept.hasSufficientEvidence) {
        sufficientEvidenceStudents += 1
        aggAttempts += concept.totalAttempts
        aggCorrect += concept.correctCount
      } else {
        insufficientEvidenceStudents += 1
      }
    }

    return {
      conceptId: q.conceptId,
      conceptLabel: q.conceptLabel,
      subjectId: q.subjectId,
      topicId: q.topicId,
      topicName: topicLookup.get(q.topicId) ?? {
        en: q.topicId,
        ta: q.topicId,
        hi: q.topicId,
      },
      totalStudents,
      strongCount,
      developingCount,
      needsPracticeCount,
      notAssessedCount,
      sufficientEvidenceStudents,
      insufficientEvidenceStudents,
      aggregateAccuracyPercent:
        aggAttempts > 0 ? Math.round((aggCorrect / aggAttempts) * 100) : null,
    }
  })

  // Subject-wise Class Performance
  const subjectPerformance: SubjectClassPerformance[] = allowedSubjects.map(
    (subjectId) => {
      const subjQuestions = ASSESSMENT_QUESTIONS.filter(
        (q) => q.subjectId === subjectId,
      )
      const assessedConcepts = new Set<string>()
      let studentCountWithEvidence = 0
      let totalAttempts = 0
      let totalCorrect = 0

      for (const student of classStudents) {
        const recs = student.evidenceRecords.filter(
          (r) => r.subjectId === subjectId,
        )
        if (recs.length > 0) studentCountWithEvidence += 1
        totalAttempts += recs.length
        for (const r of recs) {
          assessedConcepts.add(r.conceptId)
          if (r.isCorrect) totalCorrect += 1
        }
      }

      return {
        subjectId,
        title: subjectLookup.get(subjectId) ?? {
          en: subjectId,
          ta: subjectId,
          hi: subjectId,
        },
        studentCountWithEvidence,
        totalStudents,
        participationPercent:
          totalStudents > 0
            ? Math.round((studentCountWithEvidence / totalStudents) * 100)
            : 0,
        totalAttempts,
        conceptsAssessed: assessedConcepts.size,
        totalConcepts: subjQuestions.length,
        evidenceCoveragePercent:
          subjQuestions.length > 0
            ? Math.round((assessedConcepts.size / subjQuestions.length) * 100)
            : 0,
        accuracyPercent:
          totalAttempts > 0
            ? Math.round((totalCorrect / totalAttempts) * 100)
            : null,
      }
    },
  )

  // Topic-wise Performance
  const topicPerformance: TopicClassPerformance[] = filteredQuestions.map(
    (q) => {
      let totalAttempts = 0
      let correctCount = 0
      for (const student of classStudents) {
        for (const r of student.evidenceRecords) {
          if (r.topicId === q.topicId) {
            totalAttempts += 1
            if (r.isCorrect) correctCount += 1
          }
        }
      }
      return {
        topicId: q.topicId,
        topicName: topicLookup.get(q.topicId) ?? {
          en: q.topicId,
          ta: q.topicId,
          hi: q.topicId,
        },
        subjectId: q.subjectId,
        totalAttempts,
        correctCount,
        accuracyPercent:
          totalAttempts > 0
            ? Math.round((correctCount / totalAttempts) * 100)
            : null,
      }
    },
  )

  // Rule-based Teaching Intervention Recommendations
  const interventions: FacultyInterventionRecommendation[] = []
  const heatmapByConcept = new Map(heatmapRows.map((r) => [r.conceptId, r]))

  for (const row of heatmapRows) {
    if (row.needsPracticeCount >= 2) {
      const q = ASSESSMENT_QUESTIONS.find((item) => item.conceptId === row.conceptId)
      const prereqAlertId = q?.prerequisiteConceptIds.find((pid) => {
        const prereqRow = heatmapByConcept.get(pid)
        return prereqRow && prereqRow.needsPracticeCount >= 1
      })
      interventions.push({
        id: `int-${row.conceptId}`,
        subjectId: row.subjectId,
        conceptId: row.conceptId,
        conceptLabel: row.conceptLabel,
        subjectLabel: subjectLookup.get(row.subjectId) ?? {
          en: row.subjectId,
          ta: row.subjectId,
          hi: row.subjectId,
        },
        affectedStudentsCount: row.needsPracticeCount,
        totalClassStudents: totalStudents,
        evidenceSummary: `${row.needsPracticeCount}/${totalStudents}`,
        suggestionKey: prereqAlertId
          ? 'reviewPrerequisite'
          : row.conceptId === 'stat_prob_complement'
            ? 'revisitProbability'
            : row.conceptId === 'stat_var_sd_relation'
              ? 'guidedExamples'
              : 'additionalPractice',
        hasPrerequisiteAlert: Boolean(prereqAlertId),
        relatedPrerequisiteLabel: prereqAlertId
          ? getConceptLabelById(prereqAlertId)
          : undefined,
      })
    }
  }

  // Assessment Management Overview Rows
  const assessments: AssessmentOverviewRow[] = filteredQuestions.map((q) => {
    let attemptCount = 0
    let correctCount = 0
    let participatingStudents = 0
    for (const student of classStudents) {
      const recs = student.evidenceRecords.filter((r) => r.conceptId === q.conceptId)
      if (recs.length > 0) participatingStudents += 1
      attemptCount += recs.length
      correctCount += recs.filter((r) => r.isCorrect).length
    }
    return {
      questionId: q.id,
      subjectId: q.subjectId,
      subjectLabel: subjectLookup.get(q.subjectId) ?? {
        en: q.subjectId,
        ta: q.subjectId,
        hi: q.subjectId,
      },
      topicId: q.topicId,
      topicLabel: topicLookup.get(q.topicId) ?? {
        en: q.topicId,
        ta: q.topicId,
        hi: q.topicId,
      },
      conceptLabel: q.conceptLabel,
      attemptCount,
      participatingStudents,
      totalStudents,
      participationPercent:
        totalStudents > 0
          ? Math.round((participatingStudents / totalStudents) * 100)
          : 0,
      accuracyPercent:
        attemptCount > 0
          ? Math.round((correctCount / attemptCount) * 100)
          : null,
    }
  })

  const participatingStudents = studentSummaries.filter(
    (s) => s.totalAttempts > 0,
  ).length
  const totalAttempts = studentSummaries.reduce(
    (sum, s) => sum + s.totalAttempts,
    0,
  )
  const conceptsAssessed = heatmapRows.filter(
    (r) => r.strongCount + r.developingCount + r.needsPracticeCount > 0,
  ).length
  const conceptsRequiringAttention = heatmapRows.filter(
    (r) => r.needsPracticeCount >= 2,
  ).length
  const uniqueDates = new Set(
    classStudents.flatMap((s) =>
      s.evidenceRecords.map((r) => r.answeredAt.slice(0, 10)),
    ),
  )

  return {
    isFictionalDemo: true,
    selectedClass,
    overview: {
      totalStudents,
      participatingStudents,
      participationPercent:
        totalStudents > 0
          ? Math.round((participatingStudents / totalStudents) * 100)
          : 0,
      conceptsAssessed,
      totalConcepts: heatmapRows.length,
      conceptsRequiringAttention,
      evidenceCoveragePercent:
        heatmapRows.length > 0
          ? Math.round((conceptsAssessed / heatmapRows.length) * 100)
          : 0,
      totalAttempts,
    },
    hasLongitudinalSessions: uniqueDates.size >= 3,
    subjectPerformance,
    topicPerformance,
    heatmapRows,
    studentSummaries,
    interventions,
    assessments,
  }
}

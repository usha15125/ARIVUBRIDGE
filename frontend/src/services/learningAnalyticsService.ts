import {
  ASSESSMENT_QUESTIONS,
  ASSESSMENT_SUBJECTS,
} from '../data/assessmentQuestionBank'
import { FICTIONAL_DEMO_STUDENTS } from '../data/facultyDemoData'
import type { AssessmentEvidenceRecord, SubjectId } from '../types/assessment'
import type { ClassConceptHeatmapRow } from '../types/faculty'
import type {
  AnalyticsFilterState,
  AnalyticsInsight,
  AnalyticsSubjectSummary,
  AnalyticsTrendPoint,
  FacultySessionComparisonPoint,
  StudentAnalyticsSnapshot,
} from '../types/learningAnalytics'
import type { ConceptEvidenceProfile, LgfConceptStatus, LgfDataSource } from '../types/lgf'
import { analyzeLgfEvidence } from './lgfService'

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function triggerCsvDownload(filename: string, csvContent: string): void {
  const blob = new Blob([`\uFEFF${csvContent}`], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function filterEvidenceRecords(
  records: AssessmentEvidenceRecord[],
  filters: AnalyticsFilterState,
  nowMs = Date.now(),
): AssessmentEvidenceRecord[] {
  const cutoffMs =
    filters.period === '7d'
      ? nowMs - 7 * 24 * 60 * 60 * 1000
      : filters.period === '30d'
        ? nowMs - 30 * 24 * 60 * 60 * 1000
        : null

  return records.filter((rec) => {
    if (filters.subject !== 'all' && rec.subjectId !== filters.subject) {
      return false
    }
    if (filters.topic !== 'all' && rec.topicId !== filters.topic) {
      return false
    }
    if (filters.concept !== 'all' && rec.conceptId !== filters.concept) {
      return false
    }
    if (cutoffMs !== null && new Date(rec.answeredAt).getTime() < cutoffMs) {
      return false
    }
    return true
  })
}

export function computeChronologicalTrend(
  records: AssessmentEvidenceRecord[],
): AnalyticsTrendPoint[] {
  const byDay = new Map<string, { attempts: number; correct: number }>()
  for (const r of records) {
    const key = r.answeredAt.slice(0, 10)
    const entry = byDay.get(key) ?? { attempts: 0, correct: 0 }
    entry.attempts += 1
    if (r.isCorrect) entry.correct += 1
    byDay.set(key, entry)
  }

  return Array.from(byDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateKey, stat]) => ({
      dateKey,
      attempts: stat.attempts,
      correct: stat.correct,
      accuracyPercent: Math.round((stat.correct / stat.attempts) * 100),
    }))
}

export function buildStudentAnalyticsSnapshot(
  rawRecords: AssessmentEvidenceRecord[],
  source: LgfDataSource,
  filters: AnalyticsFilterState,
): StudentAnalyticsSnapshot {
  const filteredRecords = filterEvidenceRecords(rawRecords, filters)
  const lgf = analyzeLgfEvidence(filteredRecords, source)

  const catalogConcepts = lgf.concepts.filter((c) => {
    if (filters.subject !== 'all' && c.subjectId !== filters.subject) return false
    if (filters.topic !== 'all' && c.topicId !== filters.topic) return false
    if (filters.concept !== 'all' && c.conceptId !== filters.concept) return false
    return true
  })

  const statusCounts: Record<LgfConceptStatus, number> = {
    strong_evidence: 0,
    developing: 0,
    needs_more_practice: 0,
    not_assessed: 0,
  }
  let reassessedConceptsCount = 0

  for (const concept of catalogConcepts) {
    statusCounts[concept.status] += 1
    if (concept.totalAttempts >= 2) reassessedConceptsCount += 1
  }

  const totalAttempts = filteredRecords.length
  const correctCount = filteredRecords.filter((r) => r.isCorrect).length
  const incorrectCount = totalAttempts - correctCount
  const totalCatalogConcepts = catalogConcepts.length
  const conceptsAssessed =
    totalCatalogConcepts - statusCounts.not_assessed

  const subjectSummaries: AnalyticsSubjectSummary[] = ASSESSMENT_SUBJECTS.filter(
    (s) => filters.subject === 'all' || s.id === filters.subject,
  ).map((subject) => {
    const subjConcepts = catalogConcepts.filter(
      (c) => c.subjectId === subject.id,
    )
    const subjRecords = filteredRecords.filter(
      (r) => r.subjectId === subject.id,
    )
    const assessedCount = subjConcepts.filter(
      (c) => c.status !== 'not_assessed',
    ).length
    const needsEvidence = subjConcepts.filter(
      (c) => c.totalAttempts < 2,
    ).length
    const corr = subjRecords.filter((r) => r.isCorrect).length

    return {
      subjectId: subject.id,
      title: subject.title,
      totalAttempts: subjRecords.length,
      correctCount: corr,
      incorrectCount: subjRecords.length - corr,
      conceptsAssessed: assessedCount,
      totalConcepts: subjConcepts.length,
      conceptsNeedingEvidence: needsEvidence,
      evidenceCoveragePercent:
        subjConcepts.length > 0
          ? Math.round((assessedCount / subjConcepts.length) * 100)
          : 0,
      accuracyPercent:
        subjRecords.length > 0
          ? Math.round((corr / subjRecords.length) * 100)
          : null,
    }
  })

  const trendPoints = computeChronologicalTrend(filteredRecords)

  // Transparent rule-based insights grounded purely in visible records
  const insights: AnalyticsInsight[] = []
  if (totalAttempts === 0) {
    insights.push({ id: 'ins-empty', kind: 'no_data' })
  } else {
    const sortedSubj = subjectSummaries
      .slice()
      .sort((a, b) => b.totalAttempts - a.totalAttempts)
    if (
      sortedSubj.length >= 2 &&
      sortedSubj[0].totalAttempts > sortedSubj[1].totalAttempts
    ) {
      insights.push({
        id: 'ins-subj-compare',
        kind: 'most_attempts_subject',
        subjectLabel: sortedSubj[0].title,
        secondarySubjectLabel: sortedSubj[sortedSubj.length - 1].title,
        attempts: sortedSubj[0].totalAttempts,
      })
    }

    const firstGap = catalogConcepts.find(
      (c) => c.status === 'needs_more_practice',
    )
    if (firstGap) {
      insights.push({
        id: `ins-gap-${firstGap.conceptId}`,
        kind: 'provisional_gap',
        conceptLabel: firstGap.conceptLabel,
        attempts: firstGap.totalAttempts,
      })
    }

    const singleAttempt = catalogConcepts.find((c) => c.totalAttempts === 1)
    if (singleAttempt) {
      insights.push({
        id: `ins-low-${singleAttempt.conceptId}`,
        kind: 'needs_more_attempts',
        conceptLabel: singleAttempt.conceptLabel,
        attempts: 1,
      })
    }

    const firstStrong = catalogConcepts.find(
      (c) => c.status === 'strong_evidence',
    )
    if (firstStrong) {
      insights.push({
        id: `ins-strong-${firstStrong.conceptId}`,
        kind: 'strong_evidence',
        conceptLabel: firstStrong.conceptLabel,
        attempts: firstStrong.totalAttempts,
      })
    }
  }

  return {
    source,
    isSampleData: source === 'sample_demo',
    overview: {
      totalAttempts,
      conceptsAssessed,
      totalCatalogConcepts,
      correctCount,
      incorrectCount,
      evidenceCoveragePercent:
        totalCatalogConcepts > 0
          ? Math.round((conceptsAssessed / totalCatalogConcepts) * 100)
          : 0,
      accuracyPercent:
        totalAttempts > 0
          ? Math.round((correctCount / totalAttempts) * 100)
          : null,
    },
    statusCounts,
    subjectSummaries,
    trendPoints,
    hasMeaningfulTrend: trendPoints.length >= 2,
    insights,
    reassessedConceptsCount,
  }
}

export function buildFacultySessionComparison(
  classId: string,
  subjectFilter: 'all' | SubjectId,
  topicFilter: 'all' | string,
): FacultySessionComparisonPoint[] {
  const records = FICTIONAL_DEMO_STUDENTS.filter(
    (s) => s.classId === classId,
  ).flatMap((s) =>
    s.evidenceRecords.filter(
      (r) =>
        (subjectFilter === 'all' || r.subjectId === subjectFilter) &&
        (topicFilter === 'all' || r.topicId === topicFilter),
    ),
  )

  return computeChronologicalTrend(records)
}

export function buildStudentAnalyticsCsv(
  concepts: ConceptEvidenceProfile[],
  source: LgfDataSource,
): string {
  const headers = [
    'data_source',
    'concept_id',
    'concept_name',
    'subject_id',
    'topic_id',
    'attempts',
    'correct',
    'incorrect',
    'accuracy_percent',
    'lgf_status',
    'prerequisites',
  ]
  const rows = concepts.map((c) => [
    source === 'sample_demo' ? 'SAMPLE_DEMO_DATA' : 'LOCAL_SESSION_EVIDENCE',
    c.conceptId,
    c.conceptLabel.en,
    c.subjectId,
    c.topicId,
    c.totalAttempts,
    c.correctCount,
    c.incorrectCount,
    c.accuracyPercent === null ? '' : c.accuracyPercent,
    c.status,
    c.prerequisiteConceptIds.join('; '),
  ])
  return [headers, ...rows]
    .map((line) => line.map(escapeCsvCell).join(','))
    .join('\n')
}

export function buildFacultyAggregateCsv(
  classId: string,
  heatmapRows: ClassConceptHeatmapRow[],
): string {
  const headers = [
    'data_source',
    'class_id',
    'concept_id',
    'concept_name',
    'subject_id',
    'topic_id',
    'total_demo_students',
    'strong_evidence_count',
    'developing_count',
    'needs_more_practice_count',
    'not_assessed_count',
    'sufficient_evidence_students',
    'insufficient_evidence_students',
    'aggregate_accuracy_percent',
  ]
  const rows = heatmapRows.map((r) => [
    'FICTIONAL_FACULTY_DEMO_COHORT',
    classId,
    r.conceptId,
    r.conceptLabel.en,
    r.subjectId,
    r.topicId,
    r.totalStudents,
    r.strongCount,
    r.developingCount,
    r.needsPracticeCount,
    r.notAssessedCount,
    r.sufficientEvidenceStudents,
    r.insufficientEvidenceStudents,
    r.aggregateAccuracyPercent === null ? '' : r.aggregateAccuracyPercent,
  ])
  return [headers, ...rows]
    .map((line) => line.map(escapeCsvCell).join(','))
    .join('\n')
}

export function getFilteredCatalogConcepts(filters: AnalyticsFilterState) {
  return ASSESSMENT_QUESTIONS.filter((q) => {
    if (filters.subject !== 'all' && q.subjectId !== filters.subject) return false
    if (filters.topic !== 'all' && q.topicId !== filters.topic) return false
    if (filters.concept !== 'all' && q.conceptId !== filters.concept) return false
    return true
  })
}
